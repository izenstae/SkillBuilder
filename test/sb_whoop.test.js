/* The WHOOP connector, against a stand-in for WHOOP: who may ask, the sign-in, one refresh at a time, and what comes back. */
const path = require("path"), { pathToFileURL } = require("url");
let n = 0, fails = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("  FAIL " + m); } }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + " (got " + JSON.stringify(a) + ", want " + JSON.stringify(b) + ")");
(async () => {
  const { Store } = await import(pathToFileURL(path.join(__dirname, "../whoop/src/index.js")).href);
  const KEY = "k".repeat(32), env = { APP_URL: "https://izenstae.github.io/SkillBuilder/", APP_KEY: KEY, WHOOP_CLIENT_ID: "cid", WHOOP_CLIENT_SECRET: "shh" };
  const make = (e) => { const m = new Map(); const s = new Store({ storage: { get: async k => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); }, delete: async k => m.delete(k) } }, e || env); s.m = m; return s; };
  const call = (s, method, p, key) => s.fetch(new Request("https://c.example.workers.dev" + p, { method, headers: key ? { authorization: "Bearer " + key } : {} }));
  /* the stand-in: a refresh token works once */
  let live, refreshes, down, reject, overlap, inside, seen;
  const H = 3600000, sleep = (o) => Object.assign({ id: "s1", nap: false, end: "2027-01-12T13:00:00.000Z", timezone_offset: "-06:00", score_state: "SCORED", score: { stage_summary: { total_light_sleep_time_milli: 4 * H, total_slow_wave_sleep_time_milli: 1.5 * H, total_rem_sleep_time_milli: 1.4 * H, total_in_bed_time_milli: 9 * H }, sleep_needed: { baseline_milli: 7.6 * H, need_from_sleep_debt_milli: 0.6 * H, need_from_recent_strain_milli: 0.7 * H, need_from_recent_nap_milli: -0.2 * H } } }, o);
  let sleeps, recs;
  const reset = () => { live = { access: "a0", refresh: "r0" }; refreshes = 0; down = 0; reject = false; overlap = false; inside = 0; seen = []; sleeps = [sleep()]; recs = [{ sleep_id: "s1", score_state: "SCORED", score: { recovery_score: 45.4, resting_heart_rate: 50 } }]; };
  const R = (o, s) => new Response(JSON.stringify(o), { status: s || 200 });
  global.fetch = async (u, o) => {
    u = new URL(u); seen.push(u.pathname); if (down) return R({}, down);
    if (u.pathname === "/oauth/oauth2/token") {
      if (inside++) overlap = true; await new Promise(r => setTimeout(r, 5)); inside--;
      const b = o.body; if (b.get("client_secret") !== "shh" || reject) return R({}, 401);
      if (b.get("grant_type") === "authorization_code" ? b.get("code") !== "good" || b.get("redirect_uri") !== "https://c.example.workers.dev/callback" : b.get("refresh_token") !== live.refresh) return R({}, 400);
      refreshes++; live = { access: "a" + refreshes, refresh: "r" + refreshes }; return R({ access_token: live.access, refresh_token: live.refresh, expires_in: 3600 });
    }
    if (o.headers.authorization !== "Bearer " + live.access) return R({}, 401);
    if (u.pathname === "/developer/v2/recovery") return R({ records: recs });
    if (u.pathname === "/developer/v2/activity/sleep") return R({ records: sleeps });
    return u.pathname === "/developer/v2/user/access" && o.method === "DELETE" ? new Response(null, { status: 204 }) : R({}, 404);
  };
  const signIn = async (s) => { const st = new URL((await (await call(s, "POST", "/start", KEY)).json()).url); return { st, state: st.searchParams.get("state") }; };

  reset(); let s = make(), r = await call(s, "GET", "/");
  ok(/https:\/\/c\.example\.workers\.dev\/callback/.test(await r.text()), "the front page gives the redirect URL");
  for (const [m, p] of [["POST", "/start"], ["GET", "/day"], ["POST", "/disconnect"]]) { eq((await call(s, m, p)).status, 401, m + p + " needs the key"); eq((await call(s, m, p, "wrong")).status, 401, m + p + " refuses a wrong key"); }
  eq((await call(make(Object.assign({}, env, { APP_KEY: "" })), "GET", "/day", "")).status, 500, "no key set up never means open to all");
  r = await call(s, "OPTIONS", "/day"); eq(r.headers.get("access-control-allow-origin"), "https://izenstae.github.io", "only the app's page may read answers");
  eq((await (await call(s, "GET", "/day", KEY)).json()).error, "signin", "before the sign-in it asks for one");

  let g = await signIn(s); eq(g.state.length, 8, "a state of eight characters"); eq(g.st.searchParams.get("scope"), "read:recovery read:sleep offline", "asks for recovery and sleep only");
  eq((await call(s, "GET", "/callback?code=good&state=zzzzzzzz")).status, 400, "a sign-in this app did not start is refused"); ok(!s.m.has("tokens"), "and stores nothing");
  r = await call(s, "GET", "/callback?code=good&state=" + g.state); eq([r.status, r.headers.get("location")], [302, "https://izenstae.github.io/SkillBuilder/#/calendar/settings"], "the right one returns to the app");
  eq((await call(s, "GET", "/callback?code=good&state=" + g.state)).status, 400, "and works once");
  s = make(); g = await signIn(s); s.m.get("state").until = 0; eq((await call(s, "GET", "/callback?code=good&state=" + g.state)).status, 400, "an old sign-in has expired");
  s = make(); g = await signIn(s); eq((await call(s, "GET", "/callback?code=bad&state=" + g.state)).status, 502, "a refused code says so");

  s = make(); g = await signIn(s); await call(s, "GET", "/callback?code=good&state=" + g.state);
  const day = async () => (await call(s, "GET", "/day", KEY)).json();
  eq(await day(), { day: "2027-01-12", recovery: 45, slept: 6.9, need: 8.7 }, "the score, the hours slept and needed, and nothing else");
  sleeps = [sleep({ id: "nap", nap: true, end: "2027-01-12T21:00:00.000Z" }), sleep()]; eq((await day()).recovery, 45, "a nap is passed over");
  sleeps = [sleep({ id: "s2", end: "2027-01-13T05:30:00.000Z", score_state: "PENDING_SCORE", score: null })]; eq(await day(), { day: "2027-01-12", recovery: null }, "a night not scored yet gives no score, on the sleeper's own date");
  sleeps = [sleep({ end: "2027-01-12T20:00:00.000Z", timezone_offset: "+09:00" })]; eq((await day()).day, "2027-01-13", "east of London too");
  sleeps = []; eq(await day(), { day: null }, "no sleep yet"); sleeps = [sleep()];

  s.m.get("tokens").until = 0; const was = refreshes, many = await Promise.all([1, 2, 3, 4, 5].map(day));
  ok(many.every(x => x.recovery === 45) && refreshes === was + 1 && !overlap, "five devices at once share one refresh");
  live.access = "gone"; eq((await day()).recovery, 45, "an access token that ended early is refreshed");
  down = 503; eq((await day()).error, "whoop", "WHOOP down is not a sign-out"); down = 429; eq((await day()).error, "wait", "too many calls"); down = 0;
  s.m.get("tokens").until = 0; down = 500; await day(); down = 0; eq((await day()).recovery, 45, "a refresh that met an outage can be tried again");
  s.m.get("tokens").until = 0; reject = true; eq((await day()).error, "signin", "access ended at WHOOP asks for a new sign-in"); ok(!s.m.has("tokens"), "and drops the dead tokens"); reject = false;
  s = make(); g = await signIn(s); await call(s, "GET", "/callback?code=good&state=" + g.state); seen = [];
  eq((await call(s, "POST", "/disconnect", KEY)).status, 200, "disconnects"); ok(!s.m.has("tokens") && seen.includes("/developer/v2/user/access"), "here and at WHOOP");
  console.log("whoop: " + (n - fails) + "/" + n + " passed"); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
