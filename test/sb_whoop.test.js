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
  let sleeps, recs, cycles, works, granted, asked = [];
  const reset = () => { live = { access: "a0", refresh: "r0" }; refreshes = 0; down = 0; reject = false; overlap = false; inside = 0; seen = []; sleeps = [sleep()]; cycles = []; works = []; granted = undefined; recs = [{ sleep_id: "s1", score_state: "SCORED", score: { recovery_score: 45.4, resting_heart_rate: 50 } }]; };
  const R = (o, s) => new Response(JSON.stringify(o), { status: s || 200 });
  global.fetch = async (u, o) => {
    u = new URL(u); seen.push(u.pathname); if (down) return R({}, down);
    if (u.pathname === "/oauth/oauth2/token") {
      if (inside++) overlap = true; await new Promise(r => setTimeout(r, 5)); inside--;
      const b = o.body; if (b.get("client_secret") !== "shh" || reject) return R({}, 401);
      if (b.get("grant_type") === "authorization_code" ? b.get("code") !== "good" || b.get("redirect_uri") !== "https://c.example.workers.dev/callback" : b.get("refresh_token") !== live.refresh) return R({}, 400);
      refreshes++; live = { access: "a" + refreshes, refresh: "r" + refreshes }; return R({ access_token: live.access, refresh_token: live.refresh, expires_in: 3600, scope: b.get("grant_type") === "authorization_code" ? granted : "offline" });
    }
    if (o.headers.authorization !== "Bearer " + live.access) return R({}, 401);
    if (u.searchParams.get("start")) { asked.push(u.pathname); const L = { "/developer/v2/recovery": recs, "/developer/v2/activity/sleep": sleeps, "/developer/v2/cycle": cycles, "/developer/v2/activity/workout": works }[u.pathname], i = +(u.searchParams.get("nextToken") || 0), lim = +u.searchParams.get("limit"); if (!L || lim > 25) return R({}, 400); return R({ records: L.slice(i, i + lim), next_token: i + lim < L.length ? String(i + lim) : undefined }); }
    if (u.pathname === "/developer/v2/recovery") return R({ records: recs });
    if (u.pathname === "/developer/v2/activity/sleep") return R({ records: sleeps });
    return u.pathname === "/developer/v2/user/access" && o.method === "DELETE" ? new Response(null, { status: 204 }) : R({}, 404);
  };
  const signIn = async (s) => { const st = new URL((await (await call(s, "POST", "/start", KEY)).json()).url); return { st, state: st.searchParams.get("state") }; };

  reset(); let s = make(), r = await call(s, "GET", "/");
  ok(/https:\/\/c\.example\.workers\.dev\/callback/.test(await r.text()), "the front page gives the redirect URL");
  for (const [m, p] of [["POST", "/start"], ["GET", "/day"], ["GET", "/health"], ["POST", "/disconnect"]]) { eq((await call(s, m, p)).status, 401, m + p + " needs the key"); eq((await call(s, m, p, "wrong")).status, 401, m + p + " refuses a wrong key"); }
  eq((await call(make(Object.assign({}, env, { APP_KEY: "" })), "GET", "/day", "")).status, 500, "no key set up never means open to all");
  r = await call(s, "OPTIONS", "/day"); eq(r.headers.get("access-control-allow-origin"), "https://izenstae.github.io", "only the app's page may read answers");
  eq((await (await call(s, "GET", "/day", KEY)).json()).error, "signin", "before the sign-in it asks for one");

  let g = await signIn(s); eq(g.state.length, 8, "a state of eight characters"); eq(g.st.searchParams.get("scope"), "read:recovery read:sleep read:cycles read:workout offline", "asks for the health numbers, and not for the profile");
  eq((await call(s, "GET", "/callback?code=good&state=zzzzzzzz")).status, 400, "a sign-in this app did not start is refused"); ok(!s.m.has("tokens"), "and stores nothing");
  r = await call(s, "GET", "/callback?code=good&state=" + g.state); eq([r.status, r.headers.get("location")], [302, "https://izenstae.github.io/SkillBuilder/#/health/setup"], "the right one returns to the app");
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

  /* the Health pages: a row a day */
  const health = async n => (await call(s, "GET", "/health?days=" + n, KEY)).json();
  sleeps = [sleep({ cycle_id: 7, start: "2027-01-12T04:30:00.000Z" }), sleep({ id: "short", cycle_id: 7, start: "2027-01-12T14:00:00.000Z", end: "2027-01-12T15:00:00.000Z" }), sleep({ id: "nap", nap: true, start: "2027-01-12T20:00:00.000Z", end: "2027-01-12T21:00:00.000Z", score: { stage_summary: { total_light_sleep_time_milli: H / 2 } } }), sleep({ id: "s0", cycle_id: 6, start: "2027-01-11T05:00:00.000Z", end: "2027-01-11T13:00:00.000Z", score_state: "PENDING_SCORE", score: null })];
  recs = [{ sleep_id: "s1", score_state: "SCORED", score: { recovery_score: 45.4, resting_heart_rate: 50, hrv_rmssd_milli: 61.27, spo2_percentage: 96.4, skin_temp_celsius: 33.71 } }];
  cycles = [{ id: 7, start: "2027-01-12T04:30:00.000Z", timezone_offset: "-06:00", score_state: "SCORED", score: { strain: 12.345, kilojoule: 9876.5 } }, { id: 6, start: "2027-01-11T05:00:00.000Z", timezone_offset: "-06:00", score_state: "PENDING_SCORE" }, { id: 5, start: "2027-01-10T04:00:00.000Z", timezone_offset: "-06:00", score_state: "SCORED", score: { strain: 8, kilojoule: 8000 } }];
  works = [{ id: "w1", start: "2027-01-12T22:00:00.000Z", end: "2027-01-12T23:35:00.000Z", timezone_offset: "-06:00", sport_name: "ice_hockey", score_state: "SCORED", score: { strain: 11.04, average_heart_rate: 140, max_heart_rate: 188, kilojoule: 3900.2, zone_durations: { zone_zero_milli: 60000, zone_five_milli: 600000 } } }, { id: "w2", start: "2027-01-13T01:00:00.000Z", end: "2027-01-13T01:30:00.000Z", timezone_offset: "-06:00", sport_name: "walking", score_state: "PENDING_SCORE" }];
  let hl = await health(14), row = k => hl.days.find(x => x.d === k);
  eq(row("2027-01-12"), { d: "2027-01-12", bed: 1350, wake: 420, slept: 6.9, need: 8.7, light: 4, deep: 1.5, rem: 1.4, rec: 45, rhr: 50, hrv: 61.3, spo2: 96.4, skin: 33.7, nap: .5, strain: 12.3, kj: 9877 }, "a day: the night with the recovery, its bedtime where the sleeper was, the nap, the strain");
  eq([row("2027-01-11"), row("2027-01-10")], [{ d: "2027-01-11", bed: 1380, wake: 420 }, { d: "2027-01-10", strain: 8, kj: 8000 }], "a night not scored yet has no numbers, and a day with no night keeps its strain");
  eq(hl.workouts, [{ id: "w1", d: "2027-01-12", f: 960, min: 95, sport: "ice_hockey", strain: 11, avg: 140, max: 188, kj: 3900, zones: [1, 0, 0, 0, 0, 10] }, { id: "w2", d: "2027-01-12", f: 1140, min: 30, sport: "walking", strain: null, avg: null, max: null, kj: null, zones: null }], "workouts, scored or not");
  eq(hl.missing, [], "nothing missing"); ok(!/user_id|email|access|refresh/.test(JSON.stringify(hl)), "no name, no address, no token");
  works = Array.from({ length: 60 }, (_, i) => ({ id: "p" + i, start: "2027-01-12T22:00:00.000Z", end: "2027-01-12T22:30:00.000Z", sport_name: "run", score_state: "PENDING_SCORE" })); eq((await health(90)).workouts.length, 60, "every page is read");
  /* a sign-in from before the new permissions, and one that left a box unticked */
  delete s.m.get("tokens").scope; asked = []; hl = await health(14); eq([hl.missing, hl.workouts.length, row("2027-01-12").rec, asked.some(p => /cycle|workout/.test(p))], [["cycles", "workout"], 0, 45, false], "an older sign-in still gives recovery and sleep, says what is missing, and asks WHOOP for no more");
  s.m.get("tokens").until = 0; hl = await health(14); eq(hl.missing.length, 2, "and a refresh does not change that");
  { const keep = s; s = make(); granted = "offline read:recovery read:sleep read:cycles"; g = await signIn(s); await call(s, "GET", "/callback?code=good&state=" + g.state); s.m.get("tokens").until = 0; hl = await health(3); eq([hl.missing, row("2027-01-12").strain], [["workout"], 12.3], "only what was allowed, also after a refresh"); void keep; }
  sleeps = [sleep()]; works = []; cycles = []; recs = [{ sleep_id: "s1", score_state: "SCORED", score: { recovery_score: 45.4 } }];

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
