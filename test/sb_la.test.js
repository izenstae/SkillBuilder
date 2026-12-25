/* MATH 250: every lesson resolves and is complete, every drill asks gradable questions, the LaTeX is balanced and compiles,
   the syllabus covers the path, and the planner's pacing gets every lesson done before its class. */
process.env.TZ = "America/Chicago";
var vm = require("vm"), fs = require("fs"), path = require("path");
var katex = require("../school/math340/lib/katex/katex.min.js");
var ctx = { console: console, Math: Math, Date: Date, String: String, Object: Object, Array: Array, RegExp: RegExp, JSON: JSON, Number: Number, parseFloat: parseFloat, parseInt: parseInt, isFinite: isFinite, Error: Error, Intl: Intl };
vm.createContext(ctx);
["lang.js", "core.js", "school.js", "la_drills.js", "la_course1.js", "la_course2.js"].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../sb", f), "utf8").replace(/\nif \(typeof module[\s\S]*$/, ""), ctx, { filename: f });
});
var n = 0, fails = 0;
function ok(c, m) { n++; if (!c) { fails++; if (fails < 40) console.log("  FAIL " + m); } }
var rnd = (function () { var s = 4242; return function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; })();
/* every \( \) and \[ \] in a string compiles; nothing outside them looks like stray LaTeX */
var seen = {};
function tex(s, where) {
  s = String(s); if (seen[s]) return; seen[s] = 1;
  var t = s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  var rest = t.replace(/\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g, function (_, a, b) {
    try { katex.renderToString(a || b, { throwOnError: true, displayMode: !a, strict: false }); ok(true); } catch (e) { ok(false, where + ": " + e.message + " in " + (a || b)); }
    return "";
  });
  ok(!/\\[a-zA-Z([\])]|[_^]\{/.test(rest), where + ": LaTeX outside delimiters: " + rest.slice(0, 160));
  ok(!/undefined|NaN/.test(rest), where + ": undefined or NaN");
}
var c = ctx.COURSES.math250;
ok(c && c.stages.length === 7, "registered with seven stages");
var used = {};
c.lessonList.forEach(function (L) {
  ok(L.blocks.length >= 3 && L.gist && L.sub && L.title && /^2027-\d\d-\d\d$/.test(L.due) && L.sec, "lesson " + L.id + " is complete");
  [L.title, L.sub, L.gist].forEach(function (t) { tex(t, L.id); });
  L.blocks.forEach(function (b) {
    ok(["p", "rule", "tbl", "ex", "warn", "key", "how", "proof", "fig"].indexOf(b.t) >= 0, L.id + " block type " + b.t);
    [b.x, b.note, b.title, b.claim, b.punch, b.caption].concat(b.head || []).forEach(function (t) { if (t) tex(t, L.id); });
    (b.steps || []).forEach(function (s) { (Array.isArray(s) ? s : [s]).forEach(function (t) { tex(t, L.id); }); });
    (b.rows || []).forEach(function (r) { ok(r.length === b.head.length, L.id + " table row width: " + r[0]); r.forEach(function (t) { tex(t, L.id); }); });
  });
  if (!ctx.passable(L)) return;
  if (L.mode !== "mixed") { used[L.mode] = 1; ok(c.drills[L.mode], L.id + " names a drill"); ok(ctx.ruleOf(L), L.id + " has a key block"); ok(L.blocks.some(function (b) { return b.t === "how"; }), L.id + " says how to attack the drill"); }
  var ids = ctx.lessonSkillIds(c, L); ids.forEach(function (id) { ok(ctx.skInfo(id), "skill resolves: " + id); });
  ok(L.mode === "mixed" || ids.length === 2, L.id + " schedules its drill and its rule");
  for (var k = 0; k < 20; k++) { var q = ctx.cpQuestion(c, L, { rnd: rnd }); ok(q && ctx.gradeAnswer(q, q.answer, "en").ok, L.id + " checkpoint question"); }
});
var variants = 0;
Object.keys(c.drills).forEach(function (id) {
  var D = c.drills[id]; variants += D.variants; ok(used[id], "drill " + id + " has a lesson");
  for (var i = 0; i < 400; i++) {
    var q = ctx.skQuestion("math250:" + id, { rnd: rnd, box: i % 8 });
    ok(q.kind === "choice" || q.kind === "num", id + " kind " + q.kind);
    if (q.kind === "choice") { ok(q.options.filter(function (o) { return o === q.answer; }).length === 1 && q.options.length >= 2 && new Set(q.options).size === q.options.length, id + " options: " + JSON.stringify(q.options) + " / " + q.answer); q.options.forEach(function (o) { tex(o, id); }); }
    else ok(Number.isInteger(q.answer), id + " whole-number answer " + q.answer);
    ok(ctx.gradeAnswer(q, q.kind === "num" ? String(q.answer) : q.answer, "en").ok, id + " grades its own answer");
    ok(q.explain && q.explain.length, id + " explains"); tex(q.question, id); q.explain.forEach(function (t) { tex(t, id); });
  }
});
/* whiteboard proofs, cards, glossary */
var bi = {}; c.boards.forEach(function (b) { ok(!bi[b.id], "board id once: " + b.id); bi[b.id] = 1; ok(c.lessonById[b.lesson] && b.hints.length && b.proof.length && b.ask, "board " + b.id); [b.title, b.claim, b.ask].concat(b.hints, b.proof).forEach(function (t) { tex(t, "board " + b.id); }); });
c.formulas.forEach(function (f) { ok(c.lessonById[f.lesson], "card lesson " + f.id); tex(f.f, f.id); tex(f.note, f.id); });
c.glossary.forEach(function (g) { ok(c.lessonById[g[3]], "glossary lesson " + g[0]); ok(g[2].indexOf("\\") < 0, "glossary is plain text: " + g[0]); });
/* the syllabus: every lesson hangs on one class, on its own due date, and the path is in class order */
var on = {}; c.classes.forEach(function (k) { if (/^Final exam/.test(k.topic)) ok(k.date === "2027-03-16" && ctx.schLocalDate(k.date).getDay() === 2, "the final is Tuesday, March 16"); else ok([1, 3, 5].indexOf(ctx.schLocalDate(k.date).getDay()) >= 0, k.date + " is a Mon, Wed or Fri"); k.lessons.forEach(function (id) { ok(c.lessonById[id] && c.lessonById[id].due === k.date, id + " is due " + k.date); on[id] = 1; }); });
c.lessonList.forEach(function (L, i) { ok(on[L.id], L.id + " is on the syllabus"); ok(!i || c.lessonList[i - 1].due <= L.due, L.id + " in date order"); });
/* the planner: from any start before class, doing just what the plan asks finishes each lesson no later than the day before its class, never more than 3 a day */
var sc = ctx.SCHOOL_COURSES.filter(function (x) { return x.id === "math250"; })[0];
function run(start) {
  var done = {}, late = 0, most = 0;
  for (var d = ctx.schLocalDate(start), i = 0; i < 90; i++, d = ctx.schAddDays(d, 1)) {
    var now = ctx.schNoon(d), today = 0;
    for (var g = 0; g < 9; g++) {
      var R = { due: 0, misses: 0, done: function (id) { return !!done[id]; }, passedToday: today, boards: {}, boardLast: now };
      var les = ctx.schDemand(sc, R, now).items.filter(function (x) { return x.kind === "lesson"; });
      if (!les.length) break;
      done[les[0].id] = 1; today++; if (ctx.schDaysUntil(c.lessonById[les[0].id].due, now) < 1) late++;
    }
    most = Math.max(most, today);
  }
  return { late: late, most: most, left: c.lessonList.filter(function (L) { return ctx.passable(L) && !done[L.id]; }).length };
}
["2026-12-25", "2026-12-30", "2027-01-01"].forEach(function (s) { var r = run(s); ok(r.late === 0 && r.left === 0 && r.most <= 3, "pacing from " + s + ": " + JSON.stringify(r)); });
var noon = function (iso) { return ctx.schNoon(ctx.schLocalDate(iso)); }, none = { due: 0, done: function () { return false; }, passedToday: 0, boards: {}, boardLast: 0 }, all = { due: 0, done: function () { return true; }, passedToday: 0, boards: {}, boardLast: 0 };
ok(ctx.schNextQuiz(sc, noon("2027-01-09")).topic.indexOf("§2A") === 0, "the next reading quiz is on the next class's reading");
ok(ctx.schDemand(sc, all, noon("2027-02-01")).items.some(function (x) { return /Midterm in 7 days/.test(x.label); }), "a midterm rehearsal in the last two weeks");
ok(ctx.schDemand(sc, all, noon("2027-01-15")).items.some(function (x) { return x.id === "board"; }), "a whiteboard proof when one is ready");
ok(!ctx.schDemand(sc, none, noon("2027-01-15")).items.some(function (x) { return x.id === "board"; }), "no whiteboard proof before its lesson");
ok(ctx.schOrder(noon("2026-12-25")).length === 1 && ctx.schOrder(noon("2026-12-25"))[0].id === "math250", "Linear Algebra is the one current course");
console.log("linear algebra: " + (n - fails) + "/" + n + " passed (" + c.lessonList.length + " lessons, " + Object.keys(c.drills).length + " drills, " + variants + " question shapes, " + c.boards.length + " proofs, " + c.formulas.length + " cards, " + c.glossary.length + " glossary)");
process.exit(fails ? 1 : 0);
