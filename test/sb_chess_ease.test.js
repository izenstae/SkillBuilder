/* Chess drills at each difficulty: the bank is legal and its verdicts stand, every drill asks a sound question at every step, and the mirror keeps moves true. */
var vm = require("vm"), fs = require("fs"), path = require("path");
var ctx = { console: console, Math: Math, Date: Date, String: String, Object: Object, Array: Array, RegExp: RegExp, JSON: JSON, Number: Number, parseFloat: parseFloat, parseInt: parseInt, isFinite: isFinite, Error: Error, Int8Array: Int8Array, Infinity: Infinity };
vm.createContext(ctx);
["../src/ease.js", "../sb/chess.js", "../sb/lang.js", "../sb/core.js", "../sb/chess_drills.js", "../sb/chess_bank.js", "../sb/chess_ease.js", "../sb/chess_course.js"].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8").replace(/\nif \(typeof module[\s\S]*$/, ""), ctx, { filename: f });
});
var n = 0, fails = 0, t0 = Date.now();
function ok(c, m) { n++; if (!c) { fails++; console.log("  FAIL " + m); } }
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
var rnd = mulberry32(99);
var sansOf = function (s) { return ctx.chLegal(s).map(function (m) { return ctx.chSan(s, m); }); };

/* the bank, both ways up */
var kinds = {}, seen = {};
ctx.CH_BANK.forEach(function (e) {
  kinds[e.k] = (kinds[e.k] || 0) + 1; ok(!seen[e.f], "once only: " + e.f); seen[e.f] = 1;
  [[e.f, function (x) { return x; }], [ctx.chMirrorFen(e.f), ctx.chMirrorSan]].forEach(function (w) {
    var s = ctx.chFromFen(w[0] + " 0 1"), legal = sansOf(s), at = e.k + " " + w[0];
    ok(!ctx.chInCheck(s, -s.side), at + " is legal");
    ok(e.a.length && e.a.every(function (x) { return legal.indexOf(w[1](x)) >= 0; }), at + " accepts legal moves: " + e.a.map(w[1]));
    ok((e.c || []).every(function (x) { return legal.indexOf(w[1](x)) >= 0 && e.a.indexOf(x) < 0; }), at + " warns of legal moves");
    if (e.k === "save") { var t = s.b[ctx.chIdx(w[1](e.t))], b = s.b[ctx.chIdx(w[1](e.by))]; ok(t * s.side > 0 && b * s.side < 0 && Math.abs(t) > 1, at + ": the piece attacked is ours, the attacker theirs"); }
    if (e.k === "mate1") ok(ctx.chMatingMoves(s).length === e.a.length, at + " is mate in one");
    if (e.k === "mate2") ok(!ctx.chMatingMoves(s).length && ctx.chdMate2Firsts(s).length > 0, at + " is mate in two");
  });
});
ok(["free", "save", "quiet", "fork", "tactic", "mate1", "mate2"].every(function (k) { return kinds[k] >= 5; }) && kinds.free >= 30 && kinds.save >= 15, "enough of each: " + JSON.stringify(kinds));

/* every drill at every step */
var modes = Object.keys(ctx.CH_DRILLS).filter(function (m) { return ctx.CH_DRILLS[m].eased; }), slow = 0, slowest = "";
ok(modes.length === 22 && !ctx.CH_DRILLS.chnot.eased, "the drills from the first tactics on have steps (" + modes.length + ")");
modes.forEach(function (m) { for (var tier = 1; tier <= 4; tier++) for (var i = 0; i < (tier === 4 ? 1 : 12); i++) {
  var t1 = Date.now(), q = ctx.skQuestion("chess:" + m, { rnd: rnd, caps: {}, tierOf: function () { return tier; } }), d = Date.now() - t1, at = m + " at step " + tier;
  if (d > slow && tier < 4) { slow = d; slowest = at; }
  ok(q.tier === tier && q.explain.length && !/undefined|NaN/.test(JSON.stringify([q.question, q.explain, q.options, q.hints])), at + " is whole: " + q.question);
  if (q.kind === "choice") ok(q.options.filter(function (o) { return o === q.answer; }).length === 1 && (tier > 1 || q.options.length <= 3), at + " options " + q.options + " hold " + q.answer);
  if (q.kind === "num") ok(tier > 1 && ctx.gradeAnswer(q, String(q.answer)).ok, at + " number is typed and gradable");
  if (q.kind === "move") { var s = ctx.chFromFen(q.board.fen), legal = sansOf(s); ok(q.accept.indexOf(q.answer) >= 0 && q.accept.every(function (x) { return legal.indexOf(x) >= 0; }), at + " accepts legal moves: " + q.accept + " in " + q.board.fen); }
  if (q.kind === "square") ok(q.accept.indexOf(q.answer) >= 0, at + " accepts " + q.answer);
  if (tier === 1) { ok(q.open === q.hints.length && q.hints.length > 0, at + " shows its help"); q.hints.forEach(function (h) { (h.mark || []).forEach(function (x) { ok(/^[a-h][1-8]$/.test(x), at + " marks " + x); }); }); }
  if (tier === 1 && q.kind === "square" && !(q.board.mark || []).length) ok(q.hints.some(function (h) { return h.mark && h.mark.indexOf(q.answer) >= 0; }), at + " marks the answer among the candidates");
  if (tier === 3) ok(q.open === 0, at + " keeps its help behind the button");
  if (tier === 4) ok(!q.hints.length, at + " has no help");
} });
ok(slow < 3000, "an easier question is quick to build (" + slow + "ms, " + slowest + ")");
/* the drawn square agrees with the rule */
for (var k = 0; k < 60; k++) { var qs = ctx.CH_DRILLS.chsquare.eased(1, { rnd: rnd }), S = ctx.chFromFen(qs.board.fen), box = qs.hints[1].mark, king = ctx.chKingSq(S, -1), inside = box.indexOf(ctx.chName(king)) >= 0;
  var step = S.side < 0 && ctx.CH_KING.some(function (d) { return ctx.chOnBoard(king + d) && box.indexOf(ctx.chName(king + d)) >= 0; }); ok((inside || step) === /^Yes/.test(qs.answer), "the drawn square gives the answer: " + qs.board.fen + " " + qs.answer); }
/* a caller that names no step gets the full question, untouched */
var plain = ctx.skQuestion("chess:chbest", { rnd: rnd, caps: {} }); ok(plain.tier === undefined && !plain.hints, "no step named, no help added");
var c = ctx.COURSES.chess; c.lessonList.filter(ctx.passable).forEach(function (L) { var q = ctx.cpQuestion(c, L, { rnd: rnd, caps: {}, tierOf: function () { return 1; } }, []); ok(!!q.answer || q.answer === 0, "checkpoint " + L.id + " at the first step"); });
console.log("chess ease: " + (n - fails) + "/" + n + " passed in " + ((Date.now() - t0) / 1000).toFixed(1) + "s; bank " + JSON.stringify(kinds) + "; slowest " + slow + "ms " + slowest);
process.exit(fails ? 1 : 0);
