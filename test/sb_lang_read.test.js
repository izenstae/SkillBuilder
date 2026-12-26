/* Readers, listening texts and conversations: each is complete, answerable, graded on what was said, and reaches past B2. */
var vm = require("vm"), fs = require("fs"), path = require("path");
var ctx = { console: console };
vm.createContext(ctx);
["src/ease.js", "sb/lang.js", "sb/core.js", "sb/lang_ease.js", "sb/sv_data.js", "sb/sv_read.js", "sb/sv_more.js", "sb/sv_course.js", "sb/he_data.js", "sb/he_data2.js", "sb/he_words.js", "sb/he_read.js", "sb/he_more.js", "sb/he_course.js", "sb/es_data.js", "sb/es_words.js", "sb/es_read.js", "sb/es_more.js", "sb/es_course.js"].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8").replace(/\nif \(typeof module[\s\S]*$/, ""), ctx, { filename: f });
});
var n = 0, fails = 0;
function ok(c, m) { n++; if (!c) { fails++; console.log("  FAIL " + m); } }

["sv", "he", "es"].forEach(function (cid) {
  var c = ctx.COURSES[cid], ids = {}, places = {};
  c.readings.concat(c.dialogues).forEach(function (x) { ok(!ids[x.id], cid + " " + x.id + " is used once"); ids[x.id] = 1; });
  c.readings.forEach(function (R) {
    var w = R.id + " " + R.title, L = c.lessons[R.id], hay = " " + ctx.lgNorm(R.text.join(" "), cid) + " ";
    ok(L && L.quiz.length === R.qs.length && L.of === R.qs.length && L.pass < L.of, w + " is a lesson with a pass mark below its questions");
    ok(R.qs.length >= 5, w + " has at least five questions: " + R.qs.length);
    var qs = {};
    R.qs.forEach(function (q) {
      ok(!qs[q.q], w + " asks once: " + q.q); qs[q.q] = 1;
      ok(q.options.length === 4 && new Set(q.options).size === 4 && q.options.indexOf(q.answer) >= 0, w + " has four different options with the answer among them: " + q.q);
      places[q.options.indexOf(q.answer)] = 1;
    });
    R.gloss.forEach(function (g) { ok(g[0] && g[1], w + " glosses " + g[0]); });
    if (R.hear) {
      ok(L.blocks.some(function (b) { return b.t === "hear" && b.parts.length === R.text.length; }), w + " can be played part by part");
      ok(!L.blocks.some(function (b) { return b.t === "p" && R.text.indexOf(b.x) >= 0; }) && L.gist.indexOf(R.text[0].slice(0, 20)) < 0, w + " does not show its text before it is heard");
    }
  });
  ok(Object.keys(places).length === 4, cid + " the right answer is not always in the same place");
  ok(c.readings.filter(function (R) { return R.hear; }).length === 3, cid + " has three texts to hear first");
  ["A2", "B1", "B2", "C1"].forEach(function (lv) {
    ok(c.readings.some(function (R) { return R.level.indexOf(lv) >= 0; }), cid + " has a reader at " + lv);
    ok(c.dialogues.some(function (d) { return d.level.indexOf(lv) >= 0; }), cid + " has a conversation at " + lv);
  });
  c.dialogues.forEach(function (d) { d.turns.forEach(function (t, i) {
    if (!t.expect) return;
    ok(ctx.lgTurnOk(t, t.model, cid), d.id + " turn " + i + " accepts its own model answer");
    ok(!ctx.lgTurnOk(t, "banana xyz", cid), d.id + " turn " + i + " does not accept anything at all");
    ok(t.modelg && t.botg && t.hint, d.id + " turn " + i + " has its translations and a hint");
  }); });
});

/* the small drills do not repeat after a handful of questions, and what they build is right */
[["es", "esserestar", 150], ["es", "esgustar", 100], ["he", "hedef", 100], ["he", "hesmichut", 55], ["he", "heet", 28]].forEach(function (d) {
  var seen = {}, a = 99, rnd = function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (var i = 0; i < 1500; i++) {
    var q = ctx.COURSES[d[0]].drills[d[1]].gen({ rnd: rnd, caps: {} });
    seen[q.question] = 1;
    ok(!/undefined|NaN|null/.test(q.question + q.answer + q.explain.join()), d[1] + " is complete: " + q.question + " " + q.answer);
    if (q.kind === "choice") ok(new Set(q.options).size === q.options.length && q.options.length >= 2 && q.options.indexOf(q.answer) >= 0, d[1] + " offers different choices with the answer: " + q.question + " " + q.options);
  }
  ok(Object.keys(seen).length >= d[2], d[1] + " has at least " + d[2] + " questions: " + Object.keys(seen).length);
});
ctx.HE_SMICHUT.rows.forEach(function (r) { ok(ctx.HE_SMICHUT_THE[r[1]] && ctx.lgNorm(ctx.HE_SMICHUT_THE[r[1]], "he") === "ה" + ctx.lgNorm(r[1], "he"), "the article form of " + r[1]); });
ctx.HE_DEF_ADJ.forEach(function (A) { var p = A[0].split("|"), q = A[2].split("|"); ok(p.length === 4 && q.length === 4 && p.every(function (x, i) { return ctx.lgNorm(q[i], "he") === "ה" + ctx.lgNorm(x, "he"); }), "the article forms of " + p[0]); });
ctx.ES_SERESTAR.rows.forEach(function (r) { var m = /^(ser|estar) \((.+)\)$/.exec(r[1]); ok(m && ctx.ES_SE_FORMS[m[1]].indexOf(m[2]) >= 0, "ser/estar form in " + r[0]); });
console.log("lang read: " + (n - fails) + "/" + n + " passed");
if (fails) process.exit(1);
