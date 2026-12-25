/* How long the work takes: the model agrees with a simulated session, and the estimates learn from measured time. */
var P = require("../sb/pace.js"), S = require("../src/srs.js"), PL = require("../sb/planner.js");
var n = 0, fails = 0; function ok(c, m) { n++; if (!c) { fails++; console.log("  FAIL " + m); } }
var seed = 11, rnd = function () { return (seed = (seed * 16807) % 2147483647) / 2147483647; };

/* the expected number of answers, against a simulation of runs */
[[0.65, 3], [0.8, 3], [0.7, 5]].forEach(function (c) {
  var tot = 0, N = 20000; for (var i = 0; i < N; i++) { var run = 0; while (run < c[1]) { tot++; run = rnd() < c[0] ? run + 1 : 0; } }
  ok(Math.abs(tot / N - P.paceAnswers(c[0], c[1], 0)) < 0.25 || P.paceAnswers(c[0], c[1], 0) === 16, "answers at p=" + c[0] + ", need " + c[1] + ": " + (tot / N).toFixed(2) + " vs " + P.paceAnswers(c[0], c[1], 0).toFixed(2));
});
ok(P.paceAnswers(0.7, 3, 2) < P.paceAnswers(0.7, 3, 0), "a run in hand shortens the rest");
var good = Object.assign(S.srsNew(), { box: 2, n: 10, secs: 50, hist: [.4, .4, .4, .4, .4, .4, .4, .4, .4, .4] }), bad = Object.assign(S.srsNew(), { box: 2, n: 10, secs: 50, hist: [-1, .4, -1, -1, .4, -1, .4, -1, -1, .4] });
ok(P.paceSkill(bad, 8, "word") > 2 * P.paceSkill(good, 8, "word"), "a word you keep missing is given more time than one you know");

/* learning: 45 real minutes for every 12 estimated */
var F = {}, f0 = P.paceFactor(F, "sv:review"); ok(f0 === 1.25, "starts a little long: " + f0);
P.paceLearn(F, "sv:review", 12, 45, 1); var f1 = P.paceFactor(F, "sv:review"); ok(f1 > 2 && f1 < 3.75, "one slow session already moves it: " + f1);
for (var i = 0; i < 8; i++) P.paceLearn(F, "sv:review", 12, 45, i + 2); ok(P.paceFactor(F, "sv:review") > 3, "it settles near the measured 3.75: " + P.paceFactor(F, "sv:review"));
for (i = 0; i < 12; i++) P.paceLearn(F, "sv:review", 12, 12, i + 20); ok(P.paceFactor(F, "sv:review") < 1.4, "and comes back down as you speed up");
ok(P.paceFactor(F, "he:review") === 1.25, "one track does not change another");
P.paceLearn(F, "x", 5, 0, 1); ok(!F.x, "nothing measured, nothing learned"); P.paceLearn(F, "x", 1, 900, 1); ok(P.paceFactor(F, "x") <= 4, "one runaway session is bounded");
var A = { a: { e: 1, a: 2, n: 2, at: 5 } }, B = { a: { e: 3, a: 3, n: 3, at: 4 }, b: { e: 1, a: 1, n: 1, at: 1 } };
ok(JSON.stringify(P.paceMerge(A, B).a) === JSON.stringify(P.paceMerge(B, A).a) && P.paceMerge(A, B).a.n === 3 && P.paceMerge(A, B).b, "merge is commutative");
var fit = P.paceFit(["a", "b", "c", "d"], 10, function (x) { return { a: 3, b: 1, c: 2, d: 4 }[x]; }, function () { return 4; }); ok(fit.join("") === "bc", "a 10-minute sitting takes the most overdue that fit: " + fit);
ok(P.paceFit(["a"], 1, function () { return 0; }, function () { return 9; }).length === 1, "never an empty sitting");

/* a missed skill can be finished today and returns tomorrow (it used to stay due until the session cap) */
var t = new Date(2026, 11, 25, 15).getTime(), s = Object.assign(S.srsNew(), { box: 3, due: t - 1e6 });
S.srsRecord(s, false, 3, 8, t); for (i = 0; i < 3; i++) var ev = S.srsRecord(s, true, 3, 8, t + 1000 * i);
ok(ev.held && s.box === 2 && !S.srsIsDue(s, t + 9000), "three clean answers after a miss clear it for today, with no promotion");
ok(S.srsDayKey(s.due) === "2026-12-26" && new Date(s.due).getHours() === 0, "due again at the start of tomorrow");
var top = Object.assign(S.srsNew(), { box: 7, due: t - 1 }); for (i = 0; i < 3; i++) S.srsRecord(top, true, 1, 8, t); ok(top.box === 7 && top.due > t + 170 * S.SRS_DAY, "the top box waits its interval again");

/* the planner tells the truth about a long backlog, and starts a long lesson on a short day */
var C = PL.plDefault(), D = { sv: { name: "Swedish", due: 40, dueMin: 70, overdue: 1, drill: { href: "#" } } };
var b = PL.plPlan(C, 0, D, {}, "2026-12-27").blocks[0]; ok(b.min === 25 && /1\.2 h in all/.test(b.label), "a 70-minute backlog is a 25-minute sitting and says so: " + b.label);
C.cap = 30; D = { sv: { name: "Swedish", due: 0, lesson: { id: "l", title: "Long", full: 50, href: "#" } } };
b = PL.plPlan(C, 0, D, {}, "2026-12-27").blocks[0]; ok(b && b.kind === "lesson" && b.min === 27 && /first 27 of about 50/.test(b.label), "a 50-minute lesson is started in a 30-minute day");
console.log("pace: " + (n - fails) + "/" + n + " passed"); if (fails) process.exit(1);
