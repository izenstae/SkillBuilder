/* The WHOOP connector: a small private service (Cloudflare Worker) between Ascend and WHOOP.
   WHOOP's sign-in needs a secret, and a public web page cannot keep one, so the secret and the WHOOP
   tokens live here. The app gets back the numbers its Health pages show, never a name, an email or a token.

   GET  /            says it is running, and which redirect URL to give WHOOP
   POST /start       (key) the WHOOP sign-in page to open
   GET  /callback    WHOOP comes back here; only a sign-in begun with /start is accepted
   GET  /day         (key) the latest recovery and the sleep behind it
   GET  /health      (key) ?days=1..90: recovery, sleep, strain and workouts, a row for each day. `missing` names
                     what this sign-in may not read, so one from before a permission was added keeps working
   POST /disconnect  (key) ends the access at WHOOP and forgets the tokens

   Every call but the first and WHOOP's own needs the APP_KEY secret as a Bearer token.
   One Durable Object holds the tokens: a WHOOP refresh token works once, so refreshes must never run side by side. */

const WHOOP = "https://api.prod.whoop.com", SCOPES = "read:recovery read:sleep read:cycles read:workout offline", STATE_MS = 10 * 60 * 1000;

export default {
  async fetch(req, env) {
    return env.STORE.get(env.STORE.idFromName("me")).fetch(req);
  }
};

const enc = new TextEncoder();
/* same time whether the first letter or the last is wrong */
async function same(a, b) {
  const [x, y] = await Promise.all([a, b].map(v => crypto.subtle.digest("SHA-256", enc.encode(v))));
  const p = new Uint8Array(x), q = new Uint8Array(y);
  let d = 0;
  for (let i = 0; i < p.length; i++) d |= p[i] ^ q[i];
  return d === 0;
}
/* WHOOP asks for a state of eight characters */
function newState() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789"; let s = "";
  while (s.length < 8) { const n = crypto.getRandomValues(new Uint8Array(1))[0]; if (n < 220) s += abc[n % 55]; }
  return s;
}
class Fail extends Error { constructor(code, status) { super(code); this.code = code; this.status = status; } }

/* a moment where the sleeper was: its day, and minutes into that day */
function local(iso, zone, shift) {
  const m = /^([+-])(\d\d):?(\d\d)$/.exec(zone || ""), off = m ? (m[1] === "-" ? -1 : 1) * (+m[2] * 60 + +m[3]) : 0, d = new Date(Date.parse(iso) + (off + (shift || 0)) * 60000);
  return { day: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
}
/* WHOOP's records as one row a day, on the day the sleep ended. A WHOOP cycle runs from one night to the next, so its
   strain goes to the day it was awake for. What is not scored yet is left out rather than sent as zero */
export function healthOf(recs, slps, cycs, wrks, missing) {
  const days = {}, cycleDay = {}, held = {}, scored = x => x.score_state === "SCORED" && x.score, r1 = x => typeof x === "number" ? Math.round(x * 10) / 10 : null, h = ms => typeof ms === "number" ? Math.round(ms / 36000) / 100 : null;
  const row = k => days[k] = days[k] || { d: k }, put = (k, o) => { const w = row(k); Object.keys(o).forEach(f => { if (o[f] != null) w[f] = o[f]; }); };
  const recOf = {}; recs.forEach(r => { recOf[r.sleep_id] = r; });
  slps.filter(s => !s.nap).forEach(s => {
    const e = local(s.end, s.timezone_offset), len = Date.parse(s.end) - Date.parse(s.start || s.end); if (s.cycle_id != null) cycleDay[s.cycle_id] = e.day;
    /* two sleeps ending on one day: the one with the recovery, or else the longer */
    const rank = (recOf[s.id] ? 1e12 : 0) + len; if (held[e.day] && held[e.day].rank >= rank) return; held[e.day] = { rank, s, wake: e.min };
  });
  Object.keys(held).forEach(k => {
    const s = held[k].s, x = scored(s), r = recOf[s.id], y = r && scored(r); row(k);
    if (s.start) put(k, { bed: local(s.start, s.timezone_offset).min, wake: held[k].wake });
    if (x) {
      const g = x.stage_summary || {}, n = x.sleep_needed || {}, sum = a => a.some(v => typeof v === "number") ? a.reduce((p, v) => p + (v || 0), 0) : null;
      put(k, { slept: h(sum([g.total_light_sleep_time_milli, g.total_slow_wave_sleep_time_milli, g.total_rem_sleep_time_milli])), need: h(sum([n.baseline_milli, n.need_from_sleep_debt_milli, n.need_from_recent_strain_milli, n.need_from_recent_nap_milli])), light: h(g.total_light_sleep_time_milli), deep: h(g.total_slow_wave_sleep_time_milli), rem: h(g.total_rem_sleep_time_milli), awake: h(g.total_awake_time_milli), eff: r1(x.sleep_efficiency_percentage), resp: r1(x.respiratory_rate) });
    }
    if (y) put(k, { rec: Math.round(y.recovery_score), rhr: r1(y.resting_heart_rate), hrv: r1(y.hrv_rmssd_milli), spo2: r1(y.spo2_percentage), skin: r1(y.skin_temp_celsius) });
  });
  slps.filter(s => s.nap && scored(s)).forEach(s => { const g = s.score.stage_summary || {}, k = local(s.end, s.timezone_offset).day; put(k, { nap: r1((row(k).nap || 0) + ((g.total_light_sleep_time_milli || 0) + (g.total_slow_wave_sleep_time_milli || 0) + (g.total_rem_sleep_time_milli || 0)) / 36e5) }); });
  /* a night with no sleep recorded: a cycle that began in the evening is the next day's */
  cycs.forEach(c => { const x = scored(c); if (x) put(cycleDay[c.id] || local(c.start, c.timezone_offset, 360).day, { strain: r1(x.strain), kj: Math.round(x.kilojoule || 0) || null }); });
  const workouts = wrks.map(w => {
    const a = local(w.start, w.timezone_offset), x = scored(w), z = x && (x.zone_durations || x.zone_duration) || {}, min = v => Math.round((v || 0) / 60000);
    return { id: String(w.id), d: a.day, f: a.min, min: min(Date.parse(w.end) - Date.parse(w.start)), sport: String(w.sport_name || "workout").slice(0, 40), strain: x ? r1(x.strain) : null, avg: x ? x.average_heart_rate || null : null, max: x ? x.max_heart_rate || null : null, kj: x ? Math.round(x.kilojoule || 0) || null : null, zones: x ? [z.zone_zero_milli, z.zone_one_milli, z.zone_two_milli, z.zone_three_milli, z.zone_four_milli, z.zone_five_milli].map(min) : null };
  });
  return { v: 1, at: Date.now(), days: Object.keys(days).sort().map(k => days[k]), workouts, missing };
}

export class Store {
  constructor(ctx, env) { this.db = ctx.storage; this.env = env; this.busy = Promise.resolve(); }

  async fetch(req) {
    const url = new URL(req.url), env = this.env, origin = new URL(env.APP_URL).origin;
    const head = { "cache-control": "no-store", "access-control-allow-origin": origin, "vary": "Origin", "x-content-type-options": "nosniff" };
    const json = (o, status) => new Response(JSON.stringify(o), { status: status || 200, headers: { ...head, "content-type": "application/json" } });
    const page = (text, status) => new Response(text + "\n", { status: status || 200, headers: { ...head, "content-type": "text/plain; charset=utf-8" } });
    const back = url.origin + "/callback", route = req.method + " " + url.pathname;

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...head, "access-control-allow-methods": "GET, POST", "access-control-allow-headers": "authorization", "access-control-max-age": "86400" } });
    if (route === "GET /") return page("The WHOOP connector is running.\n\nRedirect URL for your WHOOP app:\n" + back);
    if (route === "GET /callback") {
      const want = await this.db.get("state"), got = url.searchParams.get("state") || "", code = url.searchParams.get("code");
      if (!want || !got || Date.now() > want.until || !(await same(got, want.s))) return page("This sign-in has expired. Go back to Ascend and choose Sign in to WHOOP again.", 400);
      await this.db.delete("state");
      if (!code) return page("WHOOP did not give access. In your app at developer-dashboard.whoop.com, tick read:recovery, read:sleep, read:cycles and read:workout, then go back to Ascend and sign in again.", 400);
      try { await this.alone(() => this.grant({ grant_type: "authorization_code", code, redirect_uri: back })); }
      catch (e) { return page("WHOOP refused the sign-in. Check the client ID, the client secret and the redirect URL, then try again from Ascend.", 502); }
      return new Response(null, { status: 302, headers: { ...head, location: env.APP_URL + "#/health/setup" } });
    }

    const key = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
    if (!env.APP_KEY || env.APP_KEY.length < 20) return json({ error: "setup" }, 500);
    if (!(await same(key, env.APP_KEY))) return json({ error: "key" }, 401);
    try {
      if (route === "POST /start") {
        if (!env.WHOOP_CLIENT_ID || !env.WHOOP_CLIENT_SECRET) throw new Fail("setup", 500);
        const s = newState(); await this.db.put("state", { s, until: Date.now() + STATE_MS });
        return json({ url: WHOOP + "/oauth/oauth2/auth?" + new URLSearchParams({ response_type: "code", client_id: env.WHOOP_CLIENT_ID, redirect_uri: back, scope: SCOPES, state: s }) });
      }
      if (route === "GET /day") return json(await this.day());
      if (route === "GET /health") return json(await this.health(Math.max(1, Math.min(90, Math.round(+url.searchParams.get("days")) || 14))));
      if (route === "POST /disconnect") {
        await this.alone(async () => {
          try { const t = await this.token(); await fetch(WHOOP + "/developer/v2/user/access", { method: "DELETE", headers: { authorization: "Bearer " + t } }); } catch (e) { /* forgotten here either way */ }
          await this.db.delete("tokens");
        });
        return json({ ok: true });
      }
      return json({ error: "path" }, 404);
    } catch (e) {
      return e instanceof Fail ? json({ error: e.code }, e.status) : json({ error: "whoop" }, 502);
    }
  }

  /* one at a time, in order */
  alone(fn) { const run = this.busy.then(fn, fn); this.busy = run.catch(() => {}); return run; }

  async grant(body) {
    const r = await fetch(WHOOP + "/oauth/oauth2/token", { method: "POST", body: new URLSearchParams({ ...body, client_id: this.env.WHOOP_CLIENT_ID, client_secret: this.env.WHOOP_CLIENT_SECRET }) });
    if (!r.ok) throw new Fail(r.status === 400 || r.status === 401 ? "signin" : "whoop", r.status === 400 || r.status === 401 ? 409 : 502);
    const t = await r.json();
    /* what the person allowed is said at the sign-in; a refresh does not change it */
    const was = body.code ? null : await this.db.get("tokens"), scope = body.code ? t.scope || SCOPES : was && was.scope;
    await this.db.put("tokens", { access: t.access_token, refresh: t.refresh_token || body.refresh_token, until: Date.now() + (t.expires_in || 3600) * 1000, scope });
    return t.access_token;
  }
  /* a working access token; call inside alone() */
  async token(stale) {
    const t = await this.db.get("tokens");
    if (!t) throw new Fail("signin", 409);
    if (t.access !== stale && t.until - Date.now() > 60000) return t.access;
    try { return await this.grant({ grant_type: "refresh_token", refresh_token: t.refresh, scope: "offline" }); }
    catch (e) { if (e.code === "signin") await this.db.delete("tokens"); throw e; }
  }
  async read(path) {
    let t = await this.alone(() => this.token());
    const ask = () => fetch(WHOOP + "/developer/v2" + path, { headers: { authorization: "Bearer " + t } });
    let r = await ask();
    if (r.status === 401) { const old = t; t = await this.alone(() => this.token(old)); r = await ask(); }
    if (!r.ok) throw new Fail(r.status === 429 ? "wait" : r.status === 401 ? "signin" : "whoop", r.status === 429 ? 429 : r.status === 401 ? 409 : 502);
    return r.json();
  }
  /* every record since a moment, a page of 25 at a time */
  async all(path, since) {
    const out = []; let next = "";
    for (let i = 0; i < 9; i++) {
      const j = await this.read(path + "?" + new URLSearchParams({ limit: "25", start: new Date(since).toISOString(), ...(next ? { nextToken: next } : {}) }));
      out.push(...(j.records || [])); next = j.next_token; if (!next) break;
    }
    return out;
  }
  async health(days) {
    const t = await this.db.get("tokens"); if (!t) throw new Fail("signin", 409);
    const may = (t.scope || "read:recovery read:sleep").split(/\s+/), missing = ["cycles", "workout"].filter(s => !may.includes("read:" + s)), has = s => !missing.includes(s);
    const since = Date.now() - (days + 1) * 864e5;
    const [recs, slps, cycs, wrks] = await Promise.all([this.all("/recovery", since), this.all("/activity/sleep", since), has("cycles") ? this.all("/cycle", since) : [], has("workout") ? this.all("/activity/workout", since) : []]);
    return healthOf(recs, slps, cycs, wrks, missing);
  }
  /* the newest recovery, on the day its sleep ended where the sleeper was */
  async day() {
    const [rec, slp] = await Promise.all([this.read("/recovery?limit=5"), this.read("/activity/sleep?limit=10")]);
    const sleeps = (slp.records || []).filter(s => !s.nap), last = sleeps[0];
    if (!last) return { day: null };
    const r = (rec.records || []).find(x => x.sleep_id === last.id), sc = last.score, h = ms => Math.round(ms / 360000) / 10;
    const out = { day: local(last.end, last.timezone_offset).day, recovery: r && r.score_state === "SCORED" && r.score ? Math.round(r.score.recovery_score) : null };
    if (last.score_state === "SCORED" && sc && sc.stage_summary && sc.sleep_needed) {
      const g = sc.stage_summary, n = sc.sleep_needed;
      out.slept = h(g.total_light_sleep_time_milli + g.total_slow_wave_sleep_time_milli + g.total_rem_sleep_time_milli);
      out.need = h(n.baseline_milli + n.need_from_sleep_debt_milli + n.need_from_recent_strain_milli + n.need_from_recent_nap_milli);
    }
    return out;
  }
}
