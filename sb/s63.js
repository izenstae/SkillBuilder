/* ============================================================
   SERIES 63, THE PLAN: the exam date, the hours the bought prep
   course still needs, its scores, and what is weak.
   State (HUB.s63), all of it synced:
     set:    { date, booked, by, start, hours, passed, items, at }   the newest copy wins
     read:   { sectionId: { v, at } }                a section watched and read
     scores: { id: { d, s, n, ok, src, by, at } }    s: a section or "all", src: "km" (Knopman) or "own"
     hours:  { id: { d, min, at } }                  time logged by hand, beside the sessions ticked in the plan
   A removed entry stays as { del: 1, at }, so it cannot come back from another device.
   The hours become a project in the planner (plExtra in planner.js), so they follow
   schoolwork and never land on a game or travel day.
   Pure functions; the page is ui/46_s63.js.
   ============================================================ */
var NF_PASS = 43 / 60, NF_AIM = 0.8, NF_REVIEW_DAYS = 14, NF_RETAKE_DAYS = 30, NF_WEEK_MAX = 10;
/* what the $200 package lists on knopman.com, December 2026. It can be corrected on the page */
var NF_ITEMS = ["Video lectures", "Textbook", "Question bank", "Flashcards", "Benchmark exams", "Faculty support"];
/* the order to study in: who registers, then securities and the Administrator, then the two big sections closest to the exam */
var NF_ORDER = ["bd", "ag", "ia", "iar", "sec", "rem", "com", "eth"];

function nfIsObj(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
function nfDefault() { return { date: "2027-02-26", booked: false, by: "2027-03-09", start: "2026-12-28", hours: 35, passed: "", items: NF_ITEMS.slice(), at: 0 }; }
function nfDate(x) { return typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x) && !isNaN(new Date(x + "T12:00:00")); }
function nfNorm(x) {
  x = nfIsObj(x) ? x : {};
  var D = nfDefault(), s = nfIsObj(x.set) ? x.set : {}, set = Object.assign({}, D, s);
  ["date", "by", "start"].forEach(function (k) { if (!nfDate(set[k])) set[k] = D[k]; });
  if (!nfDate(set.passed)) set.passed = "";
  set.booked = !!set.booked; set.hours = isFinite(+set.hours) && s.hours != null ? Math.max(1, Math.min(200, +set.hours)) : D.hours;
  set.items = Array.isArray(set.items) ? set.items.filter(function (i) { return typeof i === "string" && i; }).slice(0, 20) : D.items; set.at = isFinite(+set.at) ? +set.at : 0;
  function map(m, good) { var o = {}; if (nfIsObj(m)) Object.keys(m).forEach(function (k) { var v = m[k]; if (nfIsObj(v) && (v.del || good(v))) o[k] = v; }); return o; }
  return { set: set, read: map(x.read, function () { return true; }), scores: map(x.scores, function (v) { return nfDate(v.d) && +v.n > 0 && +v.ok >= 0 && +v.ok <= +v.n && typeof v.s === "string"; }), hours: map(x.hours, function (v) { return nfDate(v.d) && +v.min > 0; }) };
}
function nfCanon(x) { return nfIsObj(x) ? "{" + Object.keys(x).sort().map(function (k) { return k + ":" + nfCanon(x[k]); }).join() + "}" : JSON.stringify(x); }
/* two devices: the newest copy of each entry, whichever order they meet in */
function nfMerge(a, b) {
  if (!nfIsObj(a) && !nfIsObj(b)) return null;
  if (!nfIsObj(a)) return nfNorm(b); if (!nfIsObj(b)) return nfNorm(a);
  a = nfNorm(a); b = nfNorm(b);
  function newer(x, y) { if (!x) return y; if (!y) return x; var p = +x.at || 0, q = +y.at || 0; return p !== q ? (q > p ? y : x) : nfCanon(y) > nfCanon(x) ? y : x; }
  function both(x, y) { var o = {}; Object.keys(x).concat(Object.keys(y)).forEach(function (k) { o[k] = newer(x[k], y[k]); }); return o; }
  return { set: newer(a.set, b.set), read: both(a.read, b.read), scores: both(a.scores, b.scores), hours: both(a.hours, b.hours) };
}
function nfKeyAdd(k, n) { var d = new Date(k + "T12:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function nfDays(a, b) { return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5); }
function nfLive(m) { return Object.keys(m).filter(function (k) { return !m[k].del; }).map(function (k) { return Object.assign({ id: k }, m[k]); }).sort(function (x, y) { return x.d < y.d ? -1 : x.d > y.d ? 1 : (x.at || 0) - (y.at || 0); }); }
function nfRead(st, id) { return !!(st.read[id] && st.read[id].v); }
/* minutes per day logged by hand */
function nfLogged(st) { var o = {}; nfLive(st.hours).forEach(function (h) { o[h.d] = (o[h.d] || 0) + +h.min; }); return o; }
/* worked: { day: minutes }, everything done so far. The pace is set once a week, from what was left on its Sunday, so a session done today does not move the rest of the week */
function nfPlan(st, worked, today) {
  var S = st.set, sun = nfKeyAdd(today, -new Date(today + "T12:00:00").getDay()), from = S.start > sun ? S.start : sun, to = nfKeyAdd(S.date, -1), all = 0, before = 0;
  Object.keys(worked || {}).forEach(function (k) { all += worked[k]; if (k < from) before += worked[k]; });
  var left = Math.max(0, S.hours * 60 - before), days = nfDays(from, to) + 1, over = !!S.passed || today >= S.date;
  var h = over || days < 1 ? 0 : left / 60 / (days / 7), week = Math.min(NF_WEEK_MAX, Math.ceil(h * 2 - 0.05) / 2);
  return { done: all, left: Math.max(0, S.hours * 60 - all), week: week, tight: h > NF_WEEK_MAX, days: nfDays(today, S.date), over: over,
    project: over || !week ? null : { id: "s63", n: "Series 63", h: week, from: S.start, to: to } };
}
/* the last day a first try can fall on and still leave time for one retake before `by` */
function nfRetakeBy(st) { return nfKeyAdd(st.set.by, -1 - NF_RETAKE_DAYS); }
/* each section: read or not, the share right over its last three Knopman quizzes, and over this app's own questions. own: { drillId: { ok, n } } */
function nfSections(st, own) {
  var Q = nfLive(st.scores);
  return NF_SECTIONS.map(function (s) {
    var km = Q.filter(function (x) { return x.s === s.id && x.src !== "own"; }).slice(-3), ok = 0, n = 0, o = 0, m = 0;
    km.forEach(function (x) { ok += +x.ok; n += +x.n; });
    s.drills.forEach(function (d) { var r = (own || {})[d]; if (r) { o += r.ok; m += r.n; } });
    Q.filter(function (x) { return x.src === "own" && nfIsObj(x.by) && Array.isArray(x.by[s.id]); }).slice(-1).forEach(function (x) { o += +x.by[s.id][0] || 0; m += +x.by[s.id][1] || 0; });
    var tot = n + m;
    return { id: s.id, name: s.name, n: s.n, read: nfRead(st, s.id), km: n ? ok / n : null, own: m ? o / m : null, seen: tot, score: tot ? (ok + o) / tot : null };
  });
}
/* the weakest first: what more points are to be had there, by the section's weight. Ten answers are needed to judge one */
function nfWeak(rows) { return rows.filter(function (r) { return r.seen >= 10 && r.score < NF_AIM; }).sort(function (a, b) { return b.n * (NF_AIM - b.score) - a.n * (NF_AIM - a.score) || (a.id < b.id ? -1 : 1); }); }
function nfExams(st) { return nfLive(st.scores).filter(function (x) { return x.s === "all"; }); }
/* ready: the last two whole exams at 80% or better */
function nfReady(st) { var E = nfExams(st).slice(-2).map(function (x) { return x.ok / x.n; }); return { n: nfExams(st).length, last: E.length ? E[E.length - 1] : null, avg: E.length ? E.reduce(function (a, b) { return a + b; }, 0) / E.length : null, ok: E.length === 2 && E.every(function (x) { return x >= NF_AIM; }) }; }
/* what the next session is for */
function nfNext(st, rows, today) {
  var left = nfDays(today, st.set.date), un = NF_ORDER.filter(function (id) { return !nfRead(st, id); }), weak = nfWeak(rows), R = nfReady(st);
  function nm(id) { return NF_SECTIONS.filter(function (s) { return s.id === id; })[0].name; }
  if (st.set.passed) return { kind: "done", label: "Passed", why: "Nothing left to do." };
  if (un.length && left > NF_REVIEW_DAYS) return { kind: "read", s: un[0], label: nm(un[0]), why: "Watch and read this section in Knopman, then take its quiz in the question bank." };
  var today2 = nfExams(st).filter(function (x) { return x.d === today; }).length, last = nfExams(st).slice(-1)[0];
  if (weak.length && last && (today2 || nfDays(last.d, today) <= 2)) return { kind: "weak", s: weak[0].id, label: "fix " + weak[0].name.toLowerCase(), why: "Your weakest section for its size. Go over its notes, then a quiz on it alone." };
  if (R.ok) return { kind: "final", label: "final benchmark exam", why: "Two exams in a row at 80% or better. Take Knopman's final benchmark, then only light review." };
  return { kind: "exam", label: "practice exam", why: "A full practice exam in Knopman, timed. Go through every miss before you stop." + (un.length ? " Still unread: " + un.map(nm).join(", ") + "." : "") };
}
/* a set of n questions in the exam's proportions: [{ s: section, d: drill }], rnd as in Math.random */
function nfDraw(n, rnd) {
  var tot = 60, want = NF_SECTIONS.map(function (s) { return { s: s, x: n * s.n / tot }; }), out = [], got = 0;
  want.forEach(function (w) { w.k = Math.floor(w.x); got += w.k; });
  want.slice().sort(function (a, b) { return (b.x - b.k) - (a.x - a.k); }).slice(0, n - got).forEach(function (w) { w.k++; });
  want.forEach(function (w) { var at = Math.floor(rnd() * w.s.drills.length); for (var i = 0; i < w.k; i++) out.push({ s: w.s.id, d: w.s.drills[(at + i) % w.s.drills.length] }); });
  for (var i = out.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = out[i]; out[i] = out[j]; out[j] = t; }
  return out;
}
var NF_LEVELS = [{ min: 0, name: "Starting", about: "Reading and first quizzes" }, { min: 30, name: "Learning", about: "Lessons passed, first practice exams" }, { min: 60, name: "Close", about: "Practice exams near the passing score" }, { min: 90, name: "Exam ready", about: "Two exams in a row around 80%" }];
/* of 100: lessons passed here 30, the last two whole exams against 80% are 70 */
function nfLevel(st, passed, total) {
  var R = nfReady(st), sc = 30 * (total ? passed / total : 0) + 70 * Math.min(1, (R.avg || 0) / NF_AIM), i = 0;
  if (st.set.passed) return { name: "Passed", about: "You passed the Series 63.", index: NF_LEVELS.length - 1, count: NF_LEVELS.length, score: 100, toNext: 1, detail: [["Lessons passed", passed + " of " + total], ["Practice exams", R.n]] };
  NF_LEVELS.forEach(function (l, k) { if (sc >= l.min) i = k; });
  var nx = NF_LEVELS[i + 1] || null;
  return { name: NF_LEVELS[i].name, about: NF_LEVELS[i].about, index: i, count: NF_LEVELS.length, score: sc, toNext: nx ? (sc - NF_LEVELS[i].min) / (nx.min - NF_LEVELS[i].min) : 1, next: nx,
    detail: [["Lessons passed", passed + " of " + total], ["Practice exams", R.n], ["Last two exams", R.avg == null ? "–" : Math.round(100 * R.avg) + "%"]] };
}
if (typeof module !== "undefined") { if (typeof NF_SECTIONS === "undefined") { global.steppedDrill = global.steppedDrill || function (n) { return { name: n }; }; global.NF_SECTIONS = require("./s63_drills.js").NF_SECTIONS; }
  module.exports = { nfDefault: nfDefault, nfNorm: nfNorm, nfMerge: nfMerge, nfPlan: nfPlan, nfRetakeBy: nfRetakeBy, nfSections: nfSections, nfWeak: nfWeak, nfReady: nfReady, nfNext: nfNext, nfDraw: nfDraw, nfLevel: nfLevel, nfLogged: nfLogged, nfKeyAdd: nfKeyAdd }; }
