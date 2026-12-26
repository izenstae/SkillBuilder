/* Series 63: the lessons and questions are complete, the plan spreads the hours up to the exam, and two devices agree on the scores. */
var vm = require("vm"), fs = require("fs"), path = require("path");
var ctx = { console: console }; vm.createContext(ctx);
["src/ease.js", "sb/lang.js", "sb/core.js", "sb/s63_drills.js", "sb/s63.js", "sb/s63_course.js"].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8").replace(/\nif \(typeof module[\s\S]*$/, ""), ctx, { filename: f }); });
var X = require("../sb/s63.js"), P = require("../sb/planner.js"), H = require("../sb/hubsync.js");
var n = 0, fails = 0;
function ok(c, m) { n++; if (!c) { fails++; if (fails < 30) console.log("  FAIL " + m); } }
function same(a, b) { return JSON.stringify(sorted(a)) === JSON.stringify(sorted(b)); }
function sorted(x) { return x && typeof x === "object" && !Array.isArray(x) ? Object.keys(x).sort().reduce(function (o, k) { o[k] = sorted(x[k]); return o; }, {}) : x; }
var rnd = require("./steady.js").rnd(63), c = ctx.COURSES.s63, D = ctx.NF_DRILLS, SEC = ctx.NF_SECTIONS;

/* ---- lessons, drills and sections fit together ---- */
var used = {}, inSec = {};
c.lessonList.forEach(function (L) {
  used[L.mode] = 1; ok(D[L.mode], L.id + " has its drill");
  ok(L.blocks.filter(function (b) { return b.t === "key"; }).length === 1, L.id + " has one key to remember");
  ok(L.blocks.filter(function (b) { return b.t === "how"; })[0].drill === D[L.mode].name, L.id + " explains its drill by name");
});
SEC.forEach(function (s) { s.drills.forEach(function (d) { ok(D[d] && !inSec[d], s.id + ": " + d + " exists and is in one section"); inSec[d] = 1; }); });
Object.keys(c.lessons).forEach(function (id) { ok(c.lessonById[id], id + " is in the path"); });
Object.keys(D).forEach(function (d) { ok(used[d], d + " has a lesson"); ok(inSec[d], d + " has a section"); });
c.formulas.forEach(function (f) { ok(c.lessonById[f.lesson], f.id + " points at a lesson"); });
c.glossary.forEach(function (g) { ok(c.lessonById[g[3]], g[0] + " points at a lesson"); });
ok(SEC.reduce(function (a, s) { return a + s.n; }, 0) === 60, "the sections add up to the 60 scored questions");
Object.keys(D).forEach(function (m) {
  ok(D[m].family.length >= 6 && D[m].family.filter(function (f) { return f.from === 1; }).length >= 3, m + " has six kinds of question and three for the first step");
  for (var t = 1; t <= 4; t++) for (var k = 0; k < 80; k++) {
    var q = ctx.skQuestion("s63:" + m, { rnd: rnd, tierOf: function () { return t; } }), w = m + " step " + t + ": " + q.question;
    ok(!/undefined|NaN/.test(JSON.stringify([q.question, q.answer, q.options, q.explain, q.hints])) && q.explain[0].length > 10, w + " is complete");
    ok(new Set(q.options).size === q.options.length && q.options.length >= 2 && q.options.indexOf(q.answer) >= 0, w + " offers different choices with the answer: " + q.options);
    ok(ctx.gradeAnswer(q, q.answer, "en").ok, w + " grades its answer right");
  }
});

/* ---- a set in the exam's proportions ---- */
[60, 15].forEach(function (k) { var S = X.nfDraw(k, rnd), by = {}; S.forEach(function (x) { by[x.s] = (by[x.s] || 0) + 1; }); ok(S.length === k, k + " questions"); SEC.forEach(function (s) { ok(Math.abs((by[s.id] || 0) - k * s.n / 60) < 1, k + " questions: " + s.id + " has its share, " + by[s.id]); }); });

/* ---- the hours ---- */
var st = X.nfNorm(null), day = "2027-01-06", pl = X.nfPlan(st, {}, day);
ok(pl.project && pl.project.to === "2027-02-25" && pl.days === 51 && pl.week >= 4 && pl.week <= 6, "35 hours to the end of February: " + pl.week + " a week");
ok(X.nfPlan(st, { "2027-01-04": 120 }, day).week === pl.week, "a session done this week does not move this week's pace");
ok(X.nfPlan(st, { "2027-01-04": 600 }, "2027-01-12").week < X.nfPlan(st, {}, "2027-01-12").week, "but the next week needs less");
ok(X.nfPlan(st, { "2027-01-04": 2100 }, "2027-01-12").project === null, "all hours done: nothing to plan");
var sooner = X.nfNorm({ set: { date: "2027-02-05", at: 5 } }); ok(X.nfPlan(sooner, {}, day).week > pl.week, "an earlier exam means more hours a week");
ok(X.nfPlan(X.nfNorm({ set: { date: "2027-01-10", at: 5 } }), {}, day).tight, "too little time is said, not planned");
ok(!X.nfPlan(st, {}, "2027-02-26").project && !X.nfPlan(X.nfNorm({ set: { passed: "2027-01-05" } }), {}, day).project, "nothing on exam day, or once passed");
ok(X.nfRetakeBy(st) === "2027-02-06", "the last first try that leaves room for a retake before March 9: " + X.nfRetakeBy(st));
/* the hours follow the whole plan: every week together covers what was left */
var tot = 0; for (var w = "2027-01-03"; w < "2027-02-26"; w = X.nfKeyAdd(w, 7)) { var pj = X.nfPlan(st, tot ? { "2027-01-03": tot } : {}, w < "2027-01-03" ? "2027-01-03" : w).project; if (pj) { P.plExtra.length = 0; P.plExtra.push(pj); tot += P.plProjectWeek(P.plDefault(), w, w)[0].goal; } }
ok(tot >= 35 * 60 && tot < 41 * 60, "week by week it comes to the hours asked for: " + tot / 60);

/* ---- in the planner ---- */
var S = P.plDefault(); S.week[2] = [{ n: "Practice", k: "hockey", f: "15:00", t: "18:00" }]; S.projects = [{ id: "senior", n: "Senior project", h: 6, from: "2027-01-04", to: "2027-03-12" }];
P.plExtra.length = 0; var alone = P.plProjectWeek(S, "2027-01-10", "2027-01-10");
P.plExtra.push(X.nfPlan(st, {}, "2027-01-10").project); var both = P.plProjectWeek(S, "2027-01-10", "2027-01-10");
ok(both.length === 2 && both[1].id === "s63" && same(alone[0], both[0]), "the senior project keeps its sessions, and the exam's come after them");
ok(Object.keys(both[1].days).length >= 2 && !both[1].short, "the exam's hours are placed");
S.week[both[1].days && P.plKeyDate(Object.keys(both[1].days)[0]).getDay()] = [{ n: "Game", k: "game", f: "19:00", t: "22:00" }]; var g = P.plProjectWeek(S, "2027-01-10", "2027-01-10")[1];
Object.keys(g.days).forEach(function (k) { ok(!(S.week[P.plKeyDate(k).getDay()] || []).some(function (b) { return b.k === "game"; }), "never on a game day: " + k); });
P.plExtra.length = 0; ok(!S.projects.some(function (p) { return p.id === "s63"; }), "and it is never saved among the projects");

/* ---- scores, what is weak, what is next ---- */
function sc(id, d, s, a, b, x) { var o = {}; o[id] = Object.assign({ d: d, s: s, ok: a, n: b, src: "km", at: 1 }, x); return o; }
ok(X.nfNext(st, X.nfSections(st, {}), day).s === "bd", "reading comes first");
var read = {}; SEC.forEach(function (s) { read[s.id] = { v: 1, at: 1 }; });
var t2 = X.nfNorm({ read: read, scores: Object.assign(sc("a", "2027-02-01", "eth", 12, 20), sc("b", "2027-02-01", "iar", 5, 10), sc("c", "2027-02-02", "bd", 19, 20)) }), rows = X.nfSections(t2, { nfbd: { ok: 9, n: 10 } });
ok(X.nfWeak(rows).map(function (r) { return r.id; }).join() === "eth,iar", "the big section counts for more than a small one that is worse");
ok(X.nfNext(t2, rows, "2027-02-03").kind === "exam", "all read: a practice exam");
t2.scores.e = { d: "2027-02-03", s: "all", ok: 40, n: 60, src: "km", at: 2 }; ok(X.nfNext(t2, rows, "2027-02-04").s === "eth", "after an exam, the weakest section"); ok(X.nfNext(t2, rows, "2027-02-06").kind === "exam", "then another exam");
t2.scores.f = { d: "2027-02-06", s: "all", ok: 49, n: 60, src: "km", at: 3 }; ok(!X.nfReady(t2).ok, "one good exam is not enough"); t2.scores.g = { d: "2027-02-08", s: "all", ok: 50, n: 60, src: "own", at: 4 }; ok(X.nfReady(t2).ok, "two in a row at 80% are");
ok(X.nfNext(st, X.nfSections(st, {}), "2027-02-20").kind === "exam", "two weeks out it is practice exams, read or not");
ok(X.nfLevel(t2, 18, 18).name === "Exam ready" && X.nfLevel(st, 0, 18).name === "Starting", "the level follows the exams");

/* ---- two devices ---- */
var a = { set: Object.assign(X.nfDefault(), { date: "2027-02-20", at: 9 }), read: { eth: { v: 1, at: 3 } }, scores: Object.assign(sc("x", "2027-01-20", "all", 40, 60), sc("y", "2027-01-21", "bd", 8, 10)), hours: { h: { d: "2027-01-05", min: 40, at: 2 } } };
var b = { set: Object.assign(X.nfDefault(), { booked: true, at: 4 }), read: { eth: { v: 0, at: 5 }, bd: { v: 1, at: 1 } }, scores: { x: { del: 1, at: 7 } }, hours: {} };
var m = X.nfMerge(a, b);
ok(same(m, X.nfMerge(b, a)) && same(m, X.nfMerge(m, a)) && same(m, X.nfMerge(m, b)), "the order of merging does not matter, nor doing it twice");
ok(m.set.date === "2027-02-20" && m.read.eth.v === 0 && m.read.bd.v === 1 && m.scores.x.del && m.scores.y.ok === 8 && m.hours.h.min === 40, "the newest of each entry stays, and a removed score stays removed");
ok(same(X.nfMerge(X.nfNorm(null), a).set, a.set), "a device that never opened it does not undo the date");
var ha = Object.assign(H.hsEmptyHub(), { s63: a }), hb = Object.assign(H.hsEmptyHub(), { s63: b });
ok(same(H.hsMergeHub(ha, hb).s63, m) && same(H.hsMergeHub(hb, ha).s63, m), "through the hub's own merge"); ok(same(H.hsMergeHub(ha, H.hsEmptyHub()).s63, X.nfNorm(a)), "a hub saved before it existed takes nothing away");
[null, 5, "x", [], { set: 3, read: [], scores: { a: null, b: { d: "soon", n: 0 } }, hours: { c: { d: "2027-01-01", min: "x" } } }].forEach(function (bad) { var z = X.nfNorm(bad); ok(z.set.date === "2027-02-26" && !Object.keys(z.scores).length && !Object.keys(z.hours).length, "a broken copy is read as empty: " + JSON.stringify(bad)); ok(same(X.nfMerge(bad, a), X.nfNorm(a)), "and does not hurt a good one"); });
console.log("series 63: " + (n - fails) + "/" + n + " passed");
if (fails) process.exit(1);
