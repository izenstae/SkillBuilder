/* ============================================================
   HEALTH: what WHOOP measured, and what it is good for
   The model, with no screen in it. The store (its own key in the
   browser, never in the sync file or the backup):
     { v, days: { "YYYY-MM-DD": row }, workouts: { id: w }, missing, at, state, deep }
   A row is a day, with what is known of it: rec, hrv, rhr, resp, spo2,
   skin (the morning), slept, need, light, deep, rem, awake (hours),
   eff, bed, wake (minutes into the day), nap, strain, kj.
   Everything is measured against the person's own last four weeks,
   not against other people, and nothing here is a diagnosis.
   ============================================================ */
var HEALTH_KEY = "sb-health-v1", HL_KEEP = 400, HL_FULL = 0.5;   /* days kept; hours under the need that still count as a full night */
/* the lowest and highest a reading can sensibly be: anything else is dropped */
var HL_FIELDS = { rec: [0, 100], hrv: [1, 400], rhr: [20, 150], resp: [4, 40], spo2: [50, 100], skin: [15, 45], slept: [0, 24], need: [0, 24], light: [0, 24], deep: [0, 24], rem: [0, 24], awake: [0, 24], eff: [0, 100], bed: [0, 1439], wake: [0, 1439], nap: [0, 24], strain: [0, 21], kj: [0, 80000] };
/* the morning's signs. bad: which way is the body working harder; least: a change smaller than this is never a sign, however steady the person is */
var HL_VITALS = {
  hrv: { n: "Heart rate variability", unit: "ms", dp: 0, bad: -1, least: 5, what: "How much the time between heartbeats varies while you sleep. It moves a lot from night to night, so one low morning means little. A run of mornings under your usual range often follows hard training, short sleep, alcohol or getting sick." },
  rhr: { n: "Resting heart rate", unit: "bpm", dp: 0, bad: 1, least: 3, what: "Your heart rate during sleep. It tends to fall over months as you get fitter. A few beats above your usual can follow a hard day, a late meal, alcohol, heat or the start of an illness." },
  resp: { n: "Breathing rate", unit: "a minute", dp: 1, bad: 1, least: .7, what: "Breaths a minute while asleep. It is usually the steadiest number here, so a clear rise is worth noticing. It can come with a chest or breathing illness." },
  skin: { n: "Skin temperature", unit: "°C", dp: 1, bad: 1, least: .6, what: "Skin temperature during sleep. The room and the bedding move it, so read it together with the others." },
  spo2: { n: "Blood oxygen", unit: "%", dp: 0, bad: -1, least: 2, what: "The share of your blood carrying oxygen during sleep. A wrist sensor can read low when it sits loose, and altitude lowers it." }
};

function hlObj(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
function hlNew() { return { v: 1, days: {}, workouts: {}, missing: [], at: 0, state: "", deep: 0 }; }
function hlIn(v, r) { return typeof v === "number" && isFinite(v) && v >= r[0] && v <= r[1] ? v : null; }
function hlRow(x) { var o = {}; Object.keys(HL_FIELDS).forEach(function (f) { var v = hlIn(x[f], HL_FIELDS[f]); if (v != null) o[f] = v; }); return o; }
function hlWork(w) {
  if (!hlObj(w) || !/^\d{4}-\d\d-\d\d$/.test(w.d) || !w.id) return null;
  return { id: String(w.id).slice(0, 60), d: w.d, f: hlIn(w.f, [0, 1439]) || 0, min: hlIn(w.min, [0, 1440]) || 0, sport: String(w.sport || "workout").slice(0, 40), strain: hlIn(w.strain, [0, 21]), avg: hlIn(w.avg, [20, 260]), max: hlIn(w.max, [20, 260]), kj: hlIn(w.kj, [0, 80000]), zones: Array.isArray(w.zones) && w.zones.length === 6 ? w.zones.map(function (z) { return hlIn(z, [0, 1440]) || 0; }) : null };
}
/* what is in the browser, whatever state it is in */
function hlNorm(x) {
  var o = Object.assign(hlNew(), hlObj(x) ? x : {}), d = {}, w = {};
  if (hlObj(o.days)) Object.keys(o.days).forEach(function (k) { if (/^\d{4}-\d\d-\d\d$/.test(k) && hlObj(o.days[k])) d[k] = hlRow(o.days[k]); });
  if (hlObj(o.workouts)) Object.keys(o.workouts).forEach(function (k) { var y = hlWork(o.workouts[k]); if (y) w[k] = y; });
  o.days = d; o.workouts = w; if (!Array.isArray(o.missing)) o.missing = []; return o;
}
/* the connector's answer into the store. from: the first day it covers whole; a workout deleted in WHOOP since then goes here too */
function hlTake(H, j, from) {
  if (!hlObj(j) || !Array.isArray(j.days)) return null;
  var o = hlNorm(H), seen = {};
  j.days.forEach(function (x) { if (hlObj(x) && /^\d{4}-\d\d-\d\d$/.test(x.d)) o.days[x.d] = Object.assign({}, o.days[x.d], hlRow(x)); });
  o.missing = (Array.isArray(j.missing) ? j.missing : []).filter(function (s) { return typeof s === "string"; });
  if (o.missing.indexOf("workout") < 0) {
    (Array.isArray(j.workouts) ? j.workouts : []).forEach(function (x) { var w = hlWork(x); if (w) { o.workouts[w.id] = w; seen[w.id] = 1; } });
    Object.keys(o.workouts).forEach(function (id) { if (o.workouts[id].d >= from && !seen[id]) delete o.workouts[id]; });
  }
  var K = Object.keys(o.days).sort(), cut = K.length > HL_KEEP ? K[K.length - HL_KEEP] : ""; if (cut) { K.forEach(function (k) { if (k < cut) delete o.days[k]; }); Object.keys(o.workouts).forEach(function (id) { if (o.workouts[id].d < cut) delete o.workouts[id]; }); }
  return o;
}

/* add n days to a day key, by the calendar */
function hlAdd(key, n) { var p = key.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2] + n, 12); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
/* a reading over the n days up to and including a day: [[day, value]], days without one left out */
function hlPast(D, f, key, n) { var out = []; for (var i = n - 1; i >= 0; i--) { var k = hlAdd(key, -i), v = D[k] && D[k][f]; if (v != null) out.push([k, v]); } return out; }
function hlMean(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null; }
function hlSd(a) { if (a.length < 2) return 0; var m = hlMean(a); return Math.sqrt(a.reduce(function (x, y) { return x + (y - m) * (y - m); }, 0) / (a.length - 1)); }
/* the usual range before a day: the four weeks behind it, once there are ten readings. { m, lo, hi, n } */
function hlUsual(D, f, key) {
  var v = hlPast(D, f, hlAdd(key, -1), 28).map(function (x) { return x[1]; }); if (v.length < 10) return null;
  var m = hlMean(v), w = Math.max(HL_VITALS[f] ? HL_VITALS[f].least : 0, 1.5 * hlSd(v)); return { m: m, lo: m - w, hi: m + w, n: v.length };
}
/* one morning's sign against the usual: { f, v, u, out: -1 under, 0 inside, 1 over, bad } */
function hlSign(D, f, key) { var v = D[key] && D[key][f], u = hlUsual(D, f, key); if (v == null) return null; var out = !u ? 0 : v < u.lo ? -1 : v > u.hi ? 1 : 0; return { f: f, v: v, u: u, out: out, bad: !!out && out === HL_VITALS[f].bad }; }
function hlSigns(D, key) { return Object.keys(HL_VITALS).map(function (f) { return hlSign(D, f, key); }).filter(Boolean); }

function hlFull(r) { return !!r && r.slept != null && r.need != null && r.slept >= r.need - HL_FULL; }
/* sleep over the n nights up to a day: { n, slept, need, gap: hours short a night, full } */
function hlSleep(D, key, n) {
  var R = []; for (var i = 0; i < n; i++) { var r = D[hlAdd(key, -i)]; if (r && r.slept != null && r.need != null) R.push(r); }
  if (!R.length) return null; var of = function (f) { return hlMean(R.map(f)); };
  return { n: R.length, slept: of(function (r) { return r.slept; }), need: of(function (r) { return r.need; }), gap: of(function (r) { return Math.max(0, r.need - r.slept); }), full: R.filter(hlFull).length };
}
/* bed and wake as minutes from the midnight between them: 11 pm is -60 */
function hlBed(r) { return r.bed == null ? null : r.bed >= 720 ? r.bed - 1440 : r.bed; }
function hlWake(r) { var b = hlBed(r); return r.wake == null || b == null ? null : r.wake > b ? r.wake : r.wake + 1440; }
/* how far bedtime and wake time usually stray, in minutes, over two weeks */
function hlSteady(D, key) {
  var b = [], w = []; for (var i = 0; i < 14; i++) { var r = D[hlAdd(key, -i)]; if (r && hlWake(r) != null) { b.push(hlBed(r)); w.push(hlWake(r)); } }
  return b.length < 6 ? null : { n: b.length, bed: hlMean(b), wake: hlMean(w), bedOff: hlSd(b), wakeOff: hlSd(w) };
}
/* the last seven whole days of strain beside the four weeks: { now, usual, up: clearly more than usual, down } */
function hlLoad(D, key) {
  var y = hlAdd(key, -1), v = function (n) { return hlPast(D, "strain", y, n).map(function (x) { return x[1]; }); }, a = v(7), b = v(28); if (a.length < 5 || b.length < 14) return null;
  var now = hlMean(a), u = hlMean(b); return { now: now, usual: u, up: now - u >= 1.5 && now >= u * 1.12, down: u - now >= 1.5 && now <= u * .88 };
}
function hlWorkouts(H, from, to) { return Object.keys(H.workouts).map(function (k) { return H.workouts[k]; }).filter(function (w) { return w.d >= from && w.d <= to; }).sort(function (a, b) { return a.d === b.d ? b.f - a.f : a.d < b.d ? 1 : -1; }); }

function hlH(h) { var m = Math.round(h * 60); return m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + m % 60 + " min" : ""); }
function hlNum(f, v) { var V = HL_VITALS[f]; return v.toFixed(V.dp); }
/* what to do about it, the most useful first, three at most.
   c: { ready: the day's score, bed: planned bedtime in minutes, rest: hours the planner keeps, game: { in: days, n: name } | null, fmt(minutes) } */
function hlAdvice(H, today, c) {
  var D = H.days, out = [], r = D[today] || {}, bad = hlSigns(D, today).filter(function (s) { return s.bad; }), S = hlSleep(D, today, 7), T = hlSteady(D, today), L = hlLoad(D, today), short = S && S.n >= 3 && S.gap >= .6;
  if (bad.length > 1) out.push({ id: "signs", tone: "low", t: "Your body is working harder than usual", why: bad.map(function (s) { return HL_VITALS[s.f].n + " is " + hlNum(s.f, s.v) + ", usually about " + hlNum(s.f, s.u.m); }).join(". ") + ". Hard training, short sleep or getting sick can all do this. If you feel unwell, tell your athletic trainer before practice." });
  if (c.game && c.game.in > 0 && c.game.in < 4) out.push({ id: "game", tone: short ? "mid" : "high", t: (c.game.n || "Game") + (c.game.in === 1 ? " is tomorrow" : " is in " + c.game.in + " days"), why: (c.bed != null ? "Bed by " + c.fmt(c.bed) + " tonight" : "Get a full night tonight") + (short ? ". You have been " + hlH(S.gap) + " short a night this week, and there " + (c.game.in === 1 ? "is one night" : "are " + c.game.in + " nights") + " left to change that." : ", and keep the nights before it as steady as this week.") });
  else if (short) out.push({ id: "short", tone: S.gap >= 1.25 ? "low" : "mid", t: c.bed != null ? "Be in bed by " + c.fmt(c.bed) + " tonight" : "Get a longer night tonight", why: "Over the last " + S.n + " nights you slept " + hlH(S.slept) + " of the " + hlH(S.need) + " you needed, about " + hlH(S.gap) + " short each night." });
  if (c.ready != null && c.ready < 34 && bad.length < 2) out.push({ id: "light", tone: "low", t: "Keep the extras small today", why: "Recovery is " + c.ready + "%. Practice and class stay as they are. The study plan already holds back new lessons, so let the rest go too." });
  if (S && S.n >= 5 && c.rest && S.need >= c.rest + .5) out.push({ id: "rest", tone: "mid", rest: Math.min(10, Math.round(S.need * 2) / 2), t: "Give sleep more room in your plan", why: "The planner keeps " + c.rest + " h a night. WHOOP has put your need at " + hlH(S.need) + " this week." });
  if (L && L.up) out.push({ id: "load", tone: "mid", t: "A heavier week than you are used to", why: "Day strain has averaged " + L.now.toFixed(1) + " against your usual " + L.usual.toFixed(1) + ". Hockey stays. Keep any extra training easy, eat enough, and protect the nights." });
  if (T && Math.max(T.bedOff, T.wakeOff) >= 55) out.push({ id: "steady", tone: "mid", t: "Hold a steadier " + (T.bedOff >= T.wakeOff ? "bedtime" : "wake time"), why: "It strays by about " + hlH(Math.max(T.bedOff, T.wakeOff) / 60) + " from night to night. Pick one time and stay within half an hour of it, weekends too." });
  if (c.ready != null && c.ready >= 67 && bad.length < 2) out.push({ id: "hard", tone: "high", t: "Put your hardest work first today", why: "Recovery is " + c.ready + "%. Use it on the block you would rather put off." });
  if (!out.length && S && S.n >= 3) out.push({ id: "same", tone: "high", t: "Nothing to fix today", why: "Sleep is close to what you need and your morning numbers are in their usual range. Keep doing what you are doing." });
  return out.slice(0, 3);
}

/* does one thing go with another, in this person's own days? Two groups of days, their averages, and how sure:
   "few" under eight days in either, "clear" when the gap is well past what chance swings give, or else "even" */
function hlCompare(a, b) {
  var o = { a: hlMean(a), b: hlMean(b), na: a.length, nb: b.length, say: "few" }; if (a.length < 8 || b.length < 8) return o;
  var se = Math.sqrt(Math.pow(hlSd(a), 2) / a.length + Math.pow(hlSd(b), 2) / b.length); o.say = o.a !== o.b && Math.abs(o.a - o.b) >= 2.6 * se ? "clear" : "even"; return o;
}
/* study: { day: { n: answers, ok: right } }; game(day): was it a game or travel day. Over the last n days */
var HL_MIN_ANSWERS = 15;
function hlPatterns(H, today, study, game, n) {
  var D = H.days, days = []; for (var i = (n || 120) - 1; i >= 0; i--) { var k = hlAdd(today, -i); days.push({ k: k, r: D[k] || {}, y: D[hlAdd(k, -1)] || {}, s: study[k] && study[k].n >= HL_MIN_ANSWERS ? 100 * study[k].ok / study[k].n : null }); }
  var mid = function (a, q) { a = a.slice().sort(function (x, y) { return x - y; }); return a.length ? a[Math.min(a.length - 1, Math.floor(q * a.length))] : null; };
  var beds = mid(days.map(function (d) { return hlBed(d.r); }).filter(function (x) { return x != null; }), .5), hard = mid(days.map(function (d) { return d.y.strain; }).filter(function (x) { return x != null; }), .67);
  var rec = function (d) { return d.r.rec; }, acc = function (d) { return d.s; }, full = function (d) { return d.r.slept == null || d.r.need == null ? null : hlFull(d.r); };
  function row(id, q, na, nb, split, val, unit) { var a = [], b = []; days.forEach(function (d) { var g = split(d), v = val(d); if (g == null || v == null) return; (g ? a : b).push(v); }); return Object.assign({ id: id, q: q, an: na, bn: nb, unit: unit }, hlCompare(a, b)); }
  return [
    row("sleep", "Does a full night bring a better recovery?", "after a full night", "after a short one", full, rec, "% recovery"),
    row("bed", "Does an earlier bedtime help?", "in bed earlier than usual", "in bed later", function (d) { var b = hlBed(d.r); return b == null || beds == null ? null : b < beds; }, rec, "% recovery"),
    row("load", "How do hard days carry over?", "the morning after a hard day", "after other days", function (d) { return d.y.strain == null || hard == null ? null : d.y.strain >= hard; }, rec, "% recovery"),
    row("game", "What does a game or a trip cost?", "the morning after one", "other mornings", function (d) { return d.r.rec == null ? null : !!game(hlAdd(d.k, -1)); }, rec, "% recovery"),
    row("study", "Do you study better after a full night?", "right after a full night", "right after a short one", full, acc, "% of answers right"),
    row("green", "Do you study better well recovered?", "right on green days", "right on other days", function (d) { return d.r.rec == null ? null : d.r.rec >= 67; }, acc, "% of answers right")
  ];
}
/* a week, for the goals and the Sunday reset */
function hlWeek(H, days) {
  var R = days.map(function (k) { return H.days[k]; }).filter(Boolean), of = function (f) { return hlMean(R.map(function (r) { return r[f]; }).filter(function (x) { return x != null; })); }, W = hlWorkouts(H, days[0], days[days.length - 1]);
  return { full: R.filter(hlFull).length, nights: R.filter(function (r) { return r.slept != null; }).length, slept: of("slept"), rec: of("rec"), workouts: W.length, min: W.reduce(function (a, w) { return a + w.min; }, 0) };
}

if (typeof module !== "undefined") module.exports = { HL_VITALS: HL_VITALS, hlNew: hlNew, hlNorm: hlNorm, hlTake: hlTake, hlUsual: hlUsual, hlSigns: hlSigns, hlSleep: hlSleep, hlFull: hlFull, hlBed: hlBed, hlWake: hlWake, hlSteady: hlSteady, hlLoad: hlLoad, hlAdvice: hlAdvice, hlCompare: hlCompare, hlPatterns: hlPatterns, hlWeek: hlWeek, hlAdd: hlAdd, hlPast: hlPast, hlH: hlH, hlWorkouts: hlWorkouts };
