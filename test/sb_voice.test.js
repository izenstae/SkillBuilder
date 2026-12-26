/* The voice mode prompt: the right words, grammar and manner for the learner, in all three languages. */
var vm = require("vm"), fs = require("fs"), path = require("path");
var ctx = { console: console };
vm.createContext(ctx);
/* the course files in the order build.js loads them, so a new one joins by itself */
var build = fs.readFileSync(path.join(__dirname, "..", "build.js"), "utf8"), langs = build.match(/"(sv|he|es)_\w+\.js"/g).map(function (f) { return "sb/" + JSON.parse(f); });
["src/ease.js", "sb/lang.js", "sb/core.js", "sb/lang_ease.js"].concat(langs, "sb/ui/51_voice.js").forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8").replace(/\nif \(typeof module[\s\S]*$/, ""), ctx, { filename: f });
});
var n = 0, fails = 0;
function ok(c, m) { n++; if (!c) { fails++; console.log("  FAIL " + m); } }
var NOW = 1.8e12, DAY = 864e5, LV = ctx.LG_CEFR;
function level(i) { return { name: LV[i].name, index: i }; }
function prompt(c, i, skills, progress, t) { return ctx.vtPrompt(c, { level: level(i), words: ctx.vtWords(c, skills, NOW), grammar: ctx.vtGrammar(c, progress), topic: t || ctx.VT_TOPICS[0] }); }

ok(ctx.VT_LEVEL.length === LV.length, "a way of talking for every level");
LV.forEach(function (_, i) { var t = ctx.vtTopics(i); ok(t[0] === ctx.VT_TOPICS[0] && t.length >= 3 && t.length <= 6 && t.every(function (x) { return x[0] <= i; }), LV[i].name + " has subjects it can hold"); });

["sv", "he", "es"].forEach(function (cid) {
  var c = ctx.COURSES[cid], sets = c.lessonList.filter(function (L) { return c.words[L.id] && L.id.indexOf("bh_") !== 0; }).map(function (L) { return c.words[L.id]; });
  /* nothing learned yet */
  var W0 = ctx.vtWords(c, {}, NOW), p0 = prompt(c, 0, {}, {});
  ok(W0.fresh && W0.list.length === 8 && /WORDS TO TEACH ME/.test(p0) && /complete beginner/.test(p0) && !/Grammar I have studied/.test(p0), cid + " a beginner is taught the first words");
  /* some learned: learning words before solid ones, automatic ones left out while there are enough */
  var sk = {}, prog = {};
  sets[0].slice(0, 15).forEach(function (it) { sk[it.id] = { box: 6, due: NOW + 80 * DAY, last: NOW - DAY }; });
  sets[1].slice(0, 15).forEach(function (it, i) { sk[it.id] = { box: 1 + i % 3, due: NOW - DAY, last: NOW - DAY }; });
  var W = ctx.vtWords(c, sk, NOW), ids = {};
  W.list.forEach(function (it) { ids[it.id] = 1; });
  ok(!W.fresh && W.list.length === 12 && Object.keys(ids).length === 12 && W.list.every(function (it) { return sk[it.id].box <= 3; }), cid + " takes the words being learned");
  ok(W.known === 20, cid + " counts the words known: " + W.known);
  /* only two in progress: filled with the least settled of the rest */
  var few = {}; sets[0].slice(0, 15).forEach(function (it, i) { few[it.id] = { box: i < 2 ? 1 : i < 12 ? 4 : 7, due: NOW + DAY, last: 0 }; });
  var F = ctx.vtWords(c, few, NOW).list;
  ok(F.length === 12 && F.every(function (it) { return few[it.id].box < 7; }), cid + " fills up with the least settled words");
  /* grammar */
  var gram = ctx.vtGrammar(c, {}).next; ok(gram.length === 3, cid + " knows what comes next");
  c.lessonList.filter(function (L) { return L.layer <= 2; }).forEach(function (L) { prog[c.id + ":" + L.id] = 1; });
  var G = ctx.vtGrammar(c, prog); ok(G.done.length >= 4 && G.done.length <= 8 && G.next.length === 3 && !G.next.some(function (t) { return G.done.indexOf(t) >= 0; }), cid + " splits the grammar at where you are: " + G.done.join(" | ") + " // " + G.next.join(" | "));
  LV.forEach(function (_, i) {
    ctx.vtTopics(i).forEach(function (t) {
      var p = prompt(c, i, sk, prog, t);
      ok(p.indexOf(c.name) > 0 && p.indexOf("About " + LV[i].name) > 0 && p.indexOf(t[2]) > 0 && !/undefined|NaN|\{L\}|<\/?[a-z]/.test(p) && p.length < 4000, cid + " " + LV[i].name + " " + t[1] + " reads cleanly, " + p.length + " characters");
    });
  });
  /* every word can stand in a prompt */
  c.lessonList.forEach(function (L) { (c.words[L.id] || []).forEach(function (it) { var w = ctx.vtWordLine(it); ok(!/undefined|<|&\w+;|= $/.test(w), cid + " word line " + w); }); });
});
ok(ctx.vtWordLine({ lang: "he", w: "לִלְמֹד", t: "lilmod", g: "to learn" }) === "לִלְמֹד [lilmod] = to learn", "Hebrew keeps its points");
/* Biblical words never come up */
var he = ctx.COURSES.he, bh = {}; (he.words.bh_v1 || []).forEach(function (it) { bh[it.id] = { box: 1, due: 0, last: NOW }; });
ok(Object.keys(bh).length > 0 && ctx.vtWords(he, bh, NOW).list.every(function (it) { return it.lesson.indexOf("bh_") !== 0; }), "Biblical words stay out of modern talk");
console.log(n + " checks, " + fails + " failed (voice prompt)");
process.exit(fails ? 1 : 0);
