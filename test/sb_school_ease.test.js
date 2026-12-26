/* MATH 250 and STAT 455 at each difficulty step: every question has a step and a hint, the lower steps ask only what they may,
   narrow the choices and keep the right answer, and Full is the question as written. */
var vm = require("vm"), fs = require("fs"), path = require("path");
var katex = require("../school/math340/lib/katex/katex.min.js");
var ctx = { console: console, Math: Math, Date: Date, String: String, Object: Object, Array: Array, RegExp: RegExp, JSON: JSON, Number: Number, parseFloat: parseFloat, parseInt: parseInt, isFinite: isFinite, Error: Error, Intl: Intl, Infinity: Infinity };
vm.createContext(ctx);
["../src/ease.js", "../sb/lang.js", "../sb/core.js", "../sb/school.js", "../sb/la_drills.js", "../sb/la_course1.js", "../sb/la_course2.js", "../sb/st_drills.js", "../sb/st_course.js"].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8").replace(/\nif \(typeof module[\s\S]*$/, ""), ctx, { filename: f });
});
var n = 0, fails = 0;
function ok(c, m) { n++; if (!c) { fails++; if (fails < 40) console.log("  FAIL " + m); } }
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
var rnd = mulberry32(250), value = function (o) { return parseFloat(o.replace("−", "-").replace(/,/g, "")); };
function tex(s, at) {
  var rest = s.replace(/\\\(([\s\S]*?)\\\)/g, function (_, a) { try { katex.renderToString(a, { throwOnError: true, strict: false }); ok(true); } catch (e) { ok(false, at + ": " + e.message); } return ""; });
  ok(!/\\|[_^]\{|<[^b/]/.test(rest), at + ": stray LaTeX or markup in " + s);
}
ok(ctx.EASE_FULL === ctx.EASE_TOP, "both files agree on the top step");
var count = 0;
["math250", "stat455"].forEach(function (cid) {
  var c = ctx.COURSES[cid];
  Object.keys(c.drills).forEach(function (id) {
    var D = c.drills[id], at0 = cid + ":" + id, hints = {};
    ok(D.eased && D.family.length === D.variants, at0 + " has steps");
    ok(D.family.filter(function (f) { return f.from === 1; }).length >= 3, at0 + " has three or more questions for Guided");
    D.family.forEach(function (f) { count++; ok([1, 2, 3].indexOf(f.from) >= 0 && f.hint.length > 12 && f.hint.length < 240 && !hints[f.hint], at0 + " step and its own hint: " + f.hint); hints[f.hint] = f.from; tex(f.hint, at0); });
    for (var tier = 1; tier <= 4; tier++) for (var i = 0, prev = null; i < 80; i++) {
      var q = ctx.skQuestion(at0, { rnd: rnd, tierOf: function () { return tier; } }), at = at0 + " at step " + tier + ": " + q.question;
      ok(q.tier === tier && q.explain.length, at);
      if (q.kind === "choice") {
        ok(q.options.filter(function (o) { return o === q.answer; }).length === 1 && new Set(q.options).size === q.options.length && q.options.length >= 2 && (tier > 1 || q.options.length <= 3), at + " options " + q.options + " hold " + q.answer);
        ok(ctx.gradeAnswer(q, q.answer).ok, at + " grades its answer");
        if (q.max) q.options.forEach(function (o) { ok(value(o) >= 0 && value(o) <= q.max || value(q.answer) < 0, at + " offers only possible values: " + q.options); });
      } else ok(q.kind === "num" && tier > 1 && ctx.gradeAnswer(q, String(q.answer)).ok, at + " is typed and gradable");
      if (tier === 4) { ok(!q.hints.length && q.target === D.target, at + " is the full question"); continue; }
      ok(q.hints.length === 1 && hints[q.hints[0].x] <= tier, at + " belongs on this step");
      ok(q.open === (tier < 3 ? 1 : 0), at + " shows help on the first two steps only");
      ok(q.target > D.target, at + " gives more time");
      ok(q.hints[0].x !== prev, at + " does not come twice running"); prev = q.hints[0].x;
    }
    /* a number turned into choices still says the number it was */
    D.family.filter(function (f) { return f.from === 1; }).forEach(function (f) { for (var k = 0; k < 40; k++) {
      var q = f.gen(rnd); if (q.kind !== "num") return;
      var a = q.answer; ctx.easeApply(Object.assign(q, f.extra), 1, rnd);
      ok(q.kind === "choice" && q.options.length === 3 && Math.abs(value(q.answer) - a) <= 0.0051, at0 + " " + a + " became " + q.answer + " of " + q.options);
    } });
  });
  /* checkpoints work from the first step, and a caller that names no step gets the full question */
  c.lessonList.filter(ctx.passable).forEach(function (L) { var q = ctx.cpQuestion(c, L, { rnd: rnd, tierOf: function () { return 1; } }, []); ok(q.tier === 1 && ctx.gradeAnswer(q, q.answer).ok, "checkpoint " + L.id + " at the first step"); });
  var plain = ctx.skQuestion(cid + ":" + Object.keys(c.drills)[0], { rnd: rnd }); ok(plain.tier === undefined && !plain.hints, "no step named, no help added");
});
console.log("school ease: " + (n - fails) + "/" + n + " passed (" + count + " questions with a step and a hint)");
process.exit(fails ? 1 : 0);
