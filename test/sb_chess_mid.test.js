/* The middlegame drills: every position is legal, every accepted move and line can be played, and the words said about a line are true. */
var vm = require("vm"), fs = require("fs"), path = require("path"), steady = require("./steady.js");
var ctx = { console: console, Math: Math, Date: Date, Int8Array: Int8Array };
vm.createContext(ctx);
["../src/ease.js", "../sb/chess.js", "../sb/lang.js", "../sb/core.js", "../sb/chess_drills.js", "../sb/chess_bank.js", "../sb/chess_more.js", "../sb/chess_mid.js", "../sb/chess_ease.js", "../sb/chess_course.js"].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8").replace(/\nif \(typeof module[\s\S]*$/, ""), ctx, { filename: f });
});
var n = 0, fails = 0;
function ok(c, m) { n++; if (!c) { fails++; console.log("  FAIL " + m); } }
var sansOf = function (s) { return ctx.chLegal(s).map(function (m) { return ctx.chSan(s, m); }); };
/* play a line, returning the moves and the board before each, or null when one is not legal */
function play(fen, line) {
  var s = ctx.chFromFen(fen + " 1"), out = [];
  for (var i = 0; i < line.length; i++) {
    var m = ctx.chLegal(s).filter(function (x) { return ctx.chSan(s, x) === line[i]; })[0];
    if (!m) return null;
    out.push({ s: s, m: m }); s = ctx.chFromFen(ctx.chToFen(s)); ctx.chMake(s, m);
  }
  return { steps: out, end: s };
}
var seen = {};
function sound(e, moves, at) {
  ok(!seen[e[0]], "once only: " + at); seen[e[0]] = 1;
  var s = ctx.chFromFen(e[0] + " 1"), legal = sansOf(s);
  ok(!ctx.chInCheck(s, -s.side), at + " is a legal position");
  ok(moves.length && moves.every(function (x) { return legal.indexOf(x) >= 0; }), at + " accepts legal moves: " + moves);
  return s;
}
var at = function (s, sq) { return s.b[ctx.chIdx(sq)]; }, to = function (san) { return san.replace(/[+#]|=[QRBN]/g, "").slice(-2); };
ctx.CH_DEFLECT.forEach(function (e) {
  var s = sound(e, e[1].split(" "), e[0]), line = e[2].split(" "), P = play(e[0], line);
  ok(line[0] === e[1].split(" ")[0] && P, "the line can be played: " + e[0] + " " + e[2]); if (!P) return;
  ok(at(s, e[3]) * s.side < 0 && ctx.chName(P.steps[1].m.from) === e[3], "the marked defender is the one that moves: " + e[0]);
  ok(at(s, e[4]) * s.side < 0, "what it guards is theirs: " + e[0]);
  ok(e[5] ? /#$/.test(line[2]) : line[2].indexOf("x") > 0 && to(line[2]) === e[4], "then it falls: " + e[0] + " " + e[2]);
});
ctx.CH_ATTACK.forEach(function (e) {
  var s = sound(e, e[1].split(" "), e[0]), line = e[2].split(" "), P = play(e[0], line), k = ctx.chName(ctx.chKingSq(s, -s.side));
  ok(line[0] === e[1].split(" ")[0] && P, "the line can be played: " + e[0] + " " + e[2]);
  ok("de".indexOf(k[0]) < 0 && (s.side > 0 ? k[1] >= 7 : k[1] <= 2), "their king is on its castled side: " + e[0]);
  if (e[3]) ok(line.length === 2 * e[3] - 1 && /#$/.test(line[line.length - 1]), "mate in " + e[3] + " ends in mate: " + e[2]);
});
/* what each plan's moves have to look like */
var fits = {
  file: function (s, m) { return Math.abs(m.piece) === 4 && [1, 2, 3, 4, 5, 6, 7, 8].every(function (r) { return Math.abs(at(s, ctx.chName(m.to)[0] + r)) !== 1; }); },
  seventh: function (s, m) { return Math.abs(m.piece) === 4 && ctx.chName(m.to)[1] === (s.side > 0 ? "7" : "2"); },
  outpost: function (s, m) { return Math.abs(m.piece) === 2; },
  passer: function (s, m) { return Math.abs(m.piece) === 1; },
  king: function (s, m) { return Math.abs(m.piece) === 6; },
  block: function (s, m) { return at(s, ctx.chName(m.to)[0] + (+ctx.chName(m.to)[1] + s.side)) === -s.side; }
};
ctx.CH_PLANS.forEach(function (e) { Object.keys(e[1]).forEach(function (k, i) {
  var mv = e[1][k].split(" "), s = ctx.chFromFen(e[0] + " 1"); if (!i) sound(e, mv, e[0]);
  ok(ctx.CH_PLAN_NAMES[k] && e[2].indexOf(k) < 0, "a plan is good or not, never both: " + k + " " + e[0]);
  mv.forEach(function (x) { var P = play(e[0], [x]); ok(P && fits[k](s, P.steps[0].m), x + " carries out " + k + " in " + e[0]); });
}); });
ok(ctx.CH_DEFLECT.length >= 40 && ctx.CH_ATTACK.length >= 150 && ctx.CH_PLANS.length >= 80, "enough of each");
/* the lessons' own examples */
ok(play("3r2k1/5pp1/3q3p/8/8/3Q3P/5PP1/4R1K1 w - - 0", ["Re8+", "Rxe8", "Qxd6"]) && sansOf(play("3r2k1/5pp1/3q3p/8/8/3Q3P/5PP1/4R1K1 w - - 0", ["Re8+"]).end).sort().reverse().join() === "Rxe8,Qf8", "the deflection example is forced");
ok(play("rnbq1rk1/pp1n1ppp/4p3/2ppP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0", ["Bxh7+", "Kxh7", "Ng5+", "Kg8", "Qh5"]), "the Greek gift can be played");
/* both kinds of plan question, both ways up, with a plan that fits and none beside it that does */
var rnd = steady.rnd(7), kinds = {}, sides = {};
["chdeflect", "chattack", "chplan"].forEach(function (d) { for (var i = 0; i < 160; i++) {
  var q = ctx.CH_DRILLS[d].gen({ rnd: rnd, tier: 1 + i % 4 }), s = ctx.chFromFen(q.board.fen), legal = sansOf(s); kinds[d + q.kind] = 1; sides[d + s.side] = 1;
  ok(!/undefined|NaN/.test([q.question].concat(q.explain, q.options || []).join()), d + " is whole: " + q.explain);
  if (q.kind === "move") ok(q.accept.every(function (x) { return legal.indexOf(x) >= 0; }), d + " accepts legal moves " + q.accept);
  else ok(q.options.length >= 3 && q.options.filter(function (o) { return o === q.answer; }).length === 1, d + " has one right plan");
} });
ok(Object.keys(kinds).length === 4 && Object.keys(sides).length === 6, "every kind of question from both sides: " + Object.keys(kinds));
console.log("chess middlegame: " + (n - fails) + "/" + n + " passed; " + ctx.CH_DEFLECT.length + " deflections, " + ctx.CH_ATTACK.length + " attacks, " + ctx.CH_PLANS.length + " plans");
process.exit(fails ? 1 : 0);
