/* ============================================================
   EASIER LANGUAGE DRILLS, and the parts the grammar lessons share
   Every language drill is asked at one of the four steps in
   src/ease.js. The help comes from the lesson itself: the steps in
   its "how" block are the method. On top of that a sentence gets
   its words out of order (dictation: every other word), and a
   single form becomes a choice between forms of the same word.
   Sentences marked with a level stay near the step: A1 on Guided,
   up to A2 on Easy, up to B1 on Medium. Words are not stepped
   here: their question already hardens with the box.
   ============================================================ */

var LG_STEP_LEVELS = [null, ["A1"], ["A1", "A2"], ["A1", "A2", "B1"]];

function lgCue(c, mode) {
  var L = c.lessonList.filter(function (x) { return x.mode === mode; })[0], how = L && L.blocks.filter(function (b) { return b.t === "how"; })[0];
  return how ? how.steps.join(" ") : L ? ruleOf(L) || "" : "";
}
/* the words of a sentence out of order, never in the order they go */
function lgBank(text, lang, rnd) {
  var w = String(lang === "he" ? lgStrip(text) : text).replace(/[.,!?¿¡;:"“”]/g, " ").split(/\s+/).filter(Boolean).map(function (x, i) { return i ? x : x.charAt(0).toLowerCase() + x.slice(1); }), s = w.slice();
  for (var i = 0; i < 6 && s.join(" ") === w.join(" "); i++) lgShuffle(s, rnd);
  return s;
}
function lgGaps(text, lang) { return String(lang === "he" ? lgStrip(text) : text).split(" ").map(function (w, i) { return i % 2 ? "____" : w; }).join(" "); }
function lgBdi(x, lang) { return "<bdi" + (lang === "he" ? " dir='rtl'" : "") + ">" + x + "</bdi>"; }

/* two wrong forms: from the question's own row when it has them, else other answers of the same drill */
function lgNear(q, d, ctx, lang) {
  var acc = q.accept || [q.answer], n = String(q.answer).split(" ").length, out = [];
  var take = function (x) { if (x && out.length < 2 && !lgMatch(x, acc, lang) && !out.some(function (o) { return lgNorm(o, lang) === lgNorm(x, lang); })) out.push(x); };
  lgShuffle((q.near || []).slice(), ctx.rnd).forEach(take);
  for (var i = 0; i < 30 && out.length < 2; i++) { var o = d.gen(ctx); if (o.kind === "text" && String(o.answer).split(" ").length === n) take(o.answer); }
  return out;
}
function lgEased(c, mode, d, tier, ctx) {
  var rnd = (ctx = ctx || {}).rnd || (ctx.rnd = Math.random), q;
  if (tier >= EASE_TOP) { q = d.gen(ctx); q.target = q.target || d.target; q.tier = EASE_TOP; q.hints = []; q.open = 0; return q; }
  for (var i = 0; i < 80; i++) { q = d.gen(ctx); var lv = /\((A1|A2|B1|B2)\)<\/small>/.exec(q.question); if (!lv || LG_STEP_LEVELS[tier].indexOf(lv[1]) >= 0) break; }
  q.target = q.target || d.target;
  var cue = q.cue || lgCue(c, mode);
  q.hints = cue ? [{ x: cue }] : [];
  if (q.kind === "text") {
    var many = String(q.answer).trim().split(/\s+/).length >= 3;
    if (many) q.hints.push({ x: q.hideText ? "Part of it: " + lgBdi(lgGaps(q.answer, c.lang), c.lang) : "The words, out of order: " + lgBank(q.answer, c.lang, rnd).map(function (w) { return lgBdi(w, c.lang); }).join(" · ") });
    else {
      var wrong = tier === 1 && !q.hideText ? lgNear(q, d, ctx, c.lang) : [];
      if (wrong.length === 2) { q.kind = "choice"; q.options = lgShuffle([q.answer].concat(wrong), rnd); }
      else q.hints.push({ x: "It starts with " + lgBdi((c.lang === "he" ? lgStrip(q.answer) : q.answer).charAt(0), c.lang) + "." });
    }
  }
  return easeApply(q, tier, rnd);
}
/* called by registerCourse for a language */
function lgEaseCourse(c) {
  Object.keys(c.drills).forEach(function (m) { var d = c.drills[m]; if (!d.eased) d.eased = function (tier, ctx) { return lgEased(c, m, d, tier, ctx); }; });
}
/* how much a right answer at each step counts toward the CEFR estimate in a dictation or writing session */
var LG_STEP_WORTH = [1, 0.4, 0.6, 0.8, 1];

/* ---- building blocks for the grammar lessons in sv_more.js, he_more.js and es_more.js ---- */
function lgPick(a, rnd) { return a[(rnd() * a.length) | 0]; }
function lgCap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
/* a typed answer. acc: every right answer, the first one shown. o: { near, target, level } */
function lgAsk(lang, ctx, question, acc, why, o) {
  o = o || {};
  acc = lgDistinct([].concat(acc), function (x) { return x; });
  return { kind: "text", question: question + (o.level ? " <small>(" + o.level + ")</small>" : ""), answer: acc[0], accept: acc, near: o.near, target: o.target || 14, lenient: acc[0].split(" ").length >= 3, lang: lang, rtl: LG_LANG[lang].rtl, keyboard: lang,
    explain: ["<b>" + acc[0] + "</b>" + (acc.length > 1 ? " (also: " + acc.slice(1, 4).join(" / ") + ")" : "")].concat(why || []), speakAfter: ctx.caps && ctx.caps.tts ? { text: acc[0], lang: LG_LANG[lang].code } : null };
}
/* the example sentences of a vocabulary, as [sentence, level]: at least three words, at most eleven. A set not listed is A2 */
function lgExamples(vocab, lang, levels) {
  var out = [];
  Object.keys(vocab).forEach(function (k) {
    if (k.indexOf(lang + "_") !== 0) return;
    vocab[k].forEach(function (r) { var ex = r[lang === "he" ? 5 : 4], n = String(ex || "").split(" ").length; if (n >= 3 && n <= 11 && /[.!?]$/.test(ex) && ex.indexOf(" / ") < 0) out.push([ex, levels[k] || "A2"]); });
  });
  return out;
}
/* a choice from hand-written rows [sentence with ___, answer, English, why], the wrong options given */
function lgGapQ(lang, ctx, row, options, target) {
  var full = row[0].replace("___", row[1]);
  return { kind: "choice", question: "<span class='tw'>" + row[0] + "</span> <small>(" + row[2] + ")</small>", options: lgShuffle(options.slice(), ctx.rnd), answer: row[1], target: target || 8, lang: lang, rtl: LG_LANG[lang].rtl,
    explain: ["<b>" + full + "</b>"].concat(row[3] ? [row[3]] : []), speakAfter: ctx.caps && ctx.caps.tts ? { text: full, lang: LG_LANG[lang].code } : null };
}

if (typeof module !== "undefined") module.exports = { lgBank: lgBank, lgGaps: lgGaps, lgEased: lgEased, lgEaseCourse: lgEaseCourse };
