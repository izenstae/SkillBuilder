/* STAT 455: every lesson resolves and is complete, every drill asks gradable questions, the LaTeX compiles, and the
   suggested pace runs from the first class to the last without a syllabus. */
process.env.TZ = "America/Chicago";
var vm = require("vm"), fs = require("fs"), path = require("path");
var katex = require("../school/math340/lib/katex/katex.min.js");
var ctx = { console: console, Math: Math, Date: Date, String: String, Object: Object, Array: Array, RegExp: RegExp, JSON: JSON, Number: Number, parseFloat: parseFloat, parseInt: parseInt, isFinite: isFinite, Error: Error, Intl: Intl };
vm.createContext(ctx);
["lang.js", "core.js", "school.js", "la_drills.js", "la_course1.js", "la_course2.js", "st_drills.js", "st_course.js"].forEach(function (f) {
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
var c = ctx.COURSES.stat455;
ok(c && c.stages.length === 6, "registered with six stages");
var used = {};
c.lessonList.forEach(function (L) {
  ok(L.blocks.length >= 3 && L.gist && L.sub && L.title && /^2027-\d\d-\d\d$/.test(L.due) && L.sec, "lesson " + L.id + " is complete");
  [L.title, L.sub, L.gist].forEach(function (t) { tex(t, L.id); });
  L.blocks.forEach(function (b) {
    ok(["p", "rule", "tbl", "ex", "warn", "key", "how", "code", "fig"].indexOf(b.t) >= 0, L.id + " block type " + b.t);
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
    var q = ctx.skQuestion("stat455:" + id, { rnd: rnd, box: i % 8 });
    ok(q.kind === "choice" || q.kind === "num", id + " kind " + q.kind);
    if (q.kind === "choice") { ok(q.options.filter(function (o) { return o === q.answer; }).length === 1 && q.options.length >= 2 && new Set(q.options).size === q.options.length, id + " options: " + JSON.stringify(q.options) + " / " + q.answer); q.options.forEach(function (o) { tex(o, id); }); }
    else ok(isFinite(q.answer) && Math.abs(q.answer * 1000 - Math.round(q.answer * 1000)) < 1e-6, id + " answer has at most three decimals: " + q.answer);
    ok(ctx.gradeAnswer(q, q.kind === "num" ? String(q.answer) : q.answer, "en").ok, id + " grades its own answer");
    ok(q.explain && q.explain.length, id + " explains"); tex(q.question, id); q.explain.forEach(function (t) { tex(t, id); });
  }
});
/* cards, glossary, pictures */
c.formulas.forEach(function (f) { ok(c.lessonById[f.lesson], "card lesson " + f.id); tex(f.f, f.id); tex(f.note, f.id); });
c.glossary.forEach(function (g) { ok(c.lessonById[g[3]], "glossary lesson " + g[0]); ok(g[2].indexOf("\\") < 0, "glossary is plain text: " + g[0]); });
ok(!c.boards && !c.classes, "no whiteboard and no invented syllabus");
c.lessonList.forEach(function (L, i) { ok(L.due >= "2027-01-04" && L.due <= "2027-03-12" && [1, 3, 5].indexOf(ctx.schLocalDate(L.due).getDay()) >= 0 && ["2027-01-18", "2027-02-12"].indexOf(L.due) < 0, L.id + " falls on a class day"); ok(!i || c.lessonList[i - 1].due <= L.due, L.id + " in date order"); L.blocks.forEach(function (b) { if (b.t === "fig") ok(/^<svg/.test(b.svg || "") && !/NaN|undefined/.test(b.svg), L.id + " picture draws"); }); });
var sc = ctx.SCHOOL_COURSES.filter(function (x) { return x.id === "stat455"; })[0], noon = function (iso) { return ctx.schNoon(ctx.schLocalDate(iso)); };
var R0 = { due: 3, dueMin: 9, done: function () { return false; }, passedToday: 0, boards: {}, boardLast: 0 }, D0 = ctx.schDemand(sc, R0, noon("2027-01-02"));
ok(D0.items.some(function (x) { return x.kind === "lesson" && /Suggested pace/.test(x.why); }) && !D0.quiz && !D0.exam, "lessons are offered as a suggested pace, with no made-up quiz or exam");
ok(D0.items.every(function (x) { return !/reading quiz|proof/i.test(x.why + x.label); }), "nothing borrowed from Linear Algebra");
console.log("statistical modeling: " + (n - fails) + "/" + n + " passed (" + c.lessonList.length + " lessons, " + Object.keys(c.drills).length + " drills, " + variants + " question shapes, " + c.formulas.length + " cards, " + c.glossary.length + " glossary)");
process.exit(fails ? 1 : 0);
