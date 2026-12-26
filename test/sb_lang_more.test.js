/* The language path from zero: the lessons added between the core and B2, the difficulty steps, and the order things are met in. */
var vm = require("vm"), fs = require("fs"), path = require("path");
var ctx = { console: console };
vm.createContext(ctx);
["src/ease.js", "sb/lang.js", "sb/core.js", "sb/lang_ease.js", "sb/sv_data.js", "sb/sv_read.js", "sb/sv_more.js", "sb/sv_course.js", "sb/he_data.js", "sb/he_data2.js", "sb/he_words.js", "sb/he_read.js", "sb/he_more.js", "sb/he_course.js", "sb/es_data.js", "sb/es_words.js", "sb/es_read.js", "sb/es_more.js", "sb/es_course.js"].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8").replace(/\nif \(typeof module[\s\S]*$/, ""), ctx, { filename: f });
});
var n = 0, fails = 0;
function ok(c, m) { n++; if (!c) { fails++; console.log("  FAIL " + m); } }
var rnd = (function () { var a = 4242; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();   /* mulberry32 */

["sv", "he", "es"].forEach(function (cid) {
  var c = ctx.COURSES[cid], M = ctx[cid.toUpperCase() + "_MORE"], at = {};
  c.lessonList.forEach(function (L, i) { at[L.id] = i; });
  M.lessons.forEach(function (L) { ok(at[L.id] != null, cid + " " + L.id + " is in the path"); ok(c.drills[L.mode], cid + " " + L.id + " has its drill"); });
  /* every lesson written is in the path: nothing is orphaned */
  Object.keys(c.lessons).forEach(function (id) { ok(at[id] != null, cid + " lesson " + id + " is in the path"); });
  /* using the language starts before the themed vocabulary, not after it */
  [cid + "_conv", cid + "_r1", cid + "_dict", cid + "_write"].forEach(function (id) { ok(at[id] > at[cid + "_pres"] && at[id] < at[cid + "_v5"], cid + " " + id + " comes after the present tense and before the themed words"); });
  ok(at[cid + "_r2"] > at[cid + (cid === "es" ? "_pret" : "_past")], cid + " the second reader waits for the past tense it is written in");

  Object.keys(c.drills).forEach(function (m) {
    var id = cid + ":" + m;
    for (var tier = 1; tier <= 4; tier++) for (var k = 0; k < 40; k++) {
      var q = ctx.skQuestion(id, { caps: { tts: k % 2 === 0 }, rnd: rnd, tierOf: function () { return tier; } }), w = id + " step " + tier;
      ok(q.tier === tier && q.answer != null, w + " is asked at its step");
      ok(ctx.gradeAnswer(q, q.answer, cid).ok, w + ": the right answer grades right: " + q.answer);
      if (tier === 4) { ok(q.hints.length === 0, w + " has no help"); continue; }
      ok(q.hints.length && q.hints.every(function (h) { return h.x && h.x.indexOf("undefined") < 0; }), w + " has help");
      ok(q.open === (tier === 1 ? q.hints.length : tier === 2 ? 1 : 0), w + " shows the right amount of it");
      if (q.kind === "choice") {
        ok(q.options.indexOf(q.answer) >= 0 && (tier > 1 || q.options.length <= 3), w + " options: " + q.options.join(" | "));
        if (q.accept) ok(q.options.filter(function (o) { return ctx.lgMatch(o, q.accept, cid); }).length === 1, w + " has one right option: " + q.options.join(" | ") + " for " + q.question);
      }
      var lv = /\((A1|A2|B1|B2)\)<\/small>/.exec(q.question);
      if (lv) ok(["A1", "A2", "B1", "B2"].indexOf(lv[1]) < tier, w + " keeps to its level, got " + lv[1]);
    }
  });
  /* the generated drills cannot be passed by remembering answers */
  M.lessons.forEach(function (L) {
    var seen = {};
    for (var k = 0; k < 600; k++) { var q = c.drills[L.mode].gen({ rnd: rnd, caps: {} }); seen[q.question + q.answer] = 1; if (cid === "sv") (q.accept || [q.answer]).forEach(function (a) { var e = ctx.lgSvOrder(a); ok(!e, "sv " + L.mode + " answer is in Swedish order: " + a); }); }
    ok(Object.keys(seen).length >= 14, cid + " " + L.mode + " has " + Object.keys(seen).length + " questions");
  });
});

/* a thousand words, none taught twice, each new one with a sentence and a place in the path */
var TWICE = ["esperar", "tiempo", "\u05D7\u05D1\u05E8\u05D4", "\u05E9\u05DC\u05D5\u05DD"];   /* two meanings, one lesson each */
["es", "he"].forEach(function (cid) {
  var c = ctx.COURSES[cid], seen = {}, total = 0;
  Object.keys(c.words).filter(function (k) { return k.indexOf(cid + "_v") === 0; }).forEach(function (k) {
    ok(c.stages.some(function (s) { return s.lessons.some(function (L) { return L.id === k; }); }), k + " is in the path");
    c.words[k].forEach(function (it) {
      total++;
      ok(it.w && it.g && it.pos && /[.!?]$/.test(it.ex) && /[.!?)]$/.test(it.exg), it.id + " " + it.w + " has a meaning and a whole example");
      var w = cid === "he" ? it.w : it.w.toLowerCase(), bare = cid === "he" ? ctx.lgStrip(w) : w;
      ok(!seen[w] || TWICE.indexOf(bare) >= 0, it.id + " " + it.w + " is already taught in " + seen[w]);
      seen[w] = it.id;
    });
  });
  ok(total >= 1000, cid + " teaches a thousand words, got " + total);
});

/* articles */
ok(!ctx.lgMatch("ett bil", "en bil", "sv") && ctx.lgMatch("bil", "en bil", "sv") && ctx.lgMatch("en bil", "en bil", "sv") && !ctx.lgMatch("la libro", "el libro", "es"), "a missing article is forgiven, the wrong one is not");
/* sentences checked by hand, so the generators are held to them */
var es = ctx.COURSES.es.drills, he = ctx.COURSES.he.drills, sv = ctx.COURSES.sv.drills;
function finds(d, ans, tries) { for (var i = 0; i < (tries || 6000); i++) { var q = d.gen({ rnd: rnd, caps: {} }); if ((q.accept || [q.answer]).indexOf(ans) >= 0) return true; } return false; }
[["essi", "Si tuviera tiempo, compraría una casa."], ["essi", "Si fuéramos más fuertes, estaríamos felices."], ["essi", "Si pudieses elegir, dirías la verdad."], ["esperi", "Acabamos de comer."], ["escomp", "Mi hermana es la más rápida del equipo."], ["esse", "En Madrid se alquilan bicicletas."], ["esperf", "Ellos no han escrito la carta."], ["esrefl", "nos vamos"]].forEach(function (x) { ok(finds(es[x[0]], x[1], 20000), "es " + x[0] + " can ask for: " + x[1]); });
[["hecount", "שלושה ספרים"], ["hecount", "שלוש שעות"], ["heinf", "היא לא יכולה לבוא"], ["hecomp", "דנה יותר גבוהה מיוסי."], ["heshe", "אני חושב שדנה בבית."], ["hecond", "אם היה לי זמן הייתי נוסעת."], ["hecond", "אם הייתה לנו מכונית היינו באים."]].forEach(function (x) { ok(finds(he[x[0]], x[1], 20000), "he " + x[0] + " can ask for: " + x[1]); });
[["svdefadj", "den röda bilen"], ["svdefadj", "det lilla huset"], ["svdefadj", "de små bilarna"], ["svdefadj", "ett nytt fönster"], ["svcomp", "Anna är längre än Erik."], ["svimp", "skriv inte"], ["svrefl", "hon satte sig"], ["svcond", "Om jag hade tid skulle jag resa mer."]].forEach(function (x) { ok(finds(sv[x[0]], x[1], 20000), "sv " + x[0] + " can ask for: " + x[1]); });
console.log("lang more: " + (n - fails) + "/" + n + " passed");
if (fails) process.exit(1);
