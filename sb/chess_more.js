/* ============================================================
   CHESS: the steps between the rules and the tactics
   Safe captures: which pieces nobody guards, and whether a run of
   captures on one square comes out ahead. Remove the guard: take the
   piece that protects another one. Answers are counted exactly or
   verified by the engine before a question is asked. The lessons are
   merged into the course by chess_course.js; the words and marks for
   the easier steps are in chess_ease.js.
   ============================================================ */

/* the points the side to move wins by capturing on sq, both sides free to stop; legal moves only, so pins count */
function chdTakes(s, sq) {
  var best = 0, tried = {};
  chLegal(s, true).forEach(function (m) {
    var k = Math.abs(m.piece);
    if (m.to !== sq || tried[k]) return;
    tried[k] = 1;
    best = Math.max(best, chdTakeNet(s, m));
  });
  return best;
}
function chdTakeNet(s, m) { var won = CH_POINTS[Math.abs(m.cap)]; chMake(s, m); var back = chdTakes(s, m.to); chUnmake(s); return won - back; }
/* the captures on that square, cheapest first, for the explanation */
function chdTakeLine(s, m) {
  var out = [], c = chCopy(s);
  while (m && out.length < 12) {
    out.push(chSan(c, m)); chMake(c, m);
    m = chLegal(c, true).filter(function (x) { return x.to === m.to && chdTakeNet(c, x) >= 0; }).sort(function (a, b) { return chdTakeNet(c, b) - chdTakeNet(c, a) || CH_POINTS[Math.abs(a.piece)] - CH_POINTS[Math.abs(b.piece)]; })[0];
  }
  return out;
}
function chdReadable(ctx, rnd) { return typeof chBankPosition === "function" ? chBankPosition(Math.min(3, chdTier(ctx)), rnd) : chRandomPosition(16 + ((rnd() * 24) | 0), rnd); }

/* the pieces of a side that nobody guards; null when a pinned guard would make the answer arguable */
function chdLoose(s, side) {
  var pins = chdPinned(s, side).map(function (p) { return p.sq; }), out = [], unclear = false;
  chPieces(s).forEach(function (p) {
    if (p.side !== side || p.kind === CH_P || p.kind === CH_K) return;
    if (!chAttacked(s, p.sq, side)) out.push(p.sq);
    else if (pins.some(function (q) { return chAttacksFrom(s, q).indexOf(p.sq) >= 0; })) unclear = true;
  });
  return unclear ? null : out;
}

CH_DRILLS.chsafe = { name: "Safe captures", target: 12, gen: function (ctx) {
  var rnd = chdRnd(ctx), tier = chdTier(ctx), t, s;
  if (rnd() < 0.4) for (t = 0; t < 60; t++) {
    s = chdReadable(ctx, rnd);
    var side = rnd() < 0.5 ? 1 : -1, loose = chdLoose(s, side), all = chPieces(s).filter(function (p) { return p.side === side && p.kind > CH_P && p.kind < CH_K; });
    if (!loose || !loose.length || loose.length > 3 || all.length < loose.length + 2) continue;
    var names = loose.map(chName);
    return { kind: "square", question: "Click a <b>" + (side > 0 ? "White" : "Black") + "</b> piece that <b>nobody guards</b> (not a pawn).", answer: names[0], accept: names, target: 10, board: chdPos(s, { flip: false }),
      explain: ["Nothing guards " + loose.map(function (x) { return "the " + CH_NAMES[Math.abs(s.b[x])] + " on <b>" + chName(x) + "</b>"; }).join(" or ") + ".", "Unguarded pieces are where tactics start. Find yours and theirs before every move."] };
  }
  var want = chdPick([1, 0, -1], rnd), found = null, spare = null;
  for (t = 0; t < 80 && !found; t++) {
    s = chdReadable(ctx, rnd);
    if (chInCheck(s)) continue;
    var caps = chLegal(s, true).filter(function (m) { return m.cap && !m.promo && !m.flag && chRank(m.to) > 0 && chRank(m.to) < 7; });
    if (!caps.length) continue;
    var m = chdPick(caps, rnd), net = chdTakeNet(s, m), len = chdTakeLine(s, m).length;
    /* the first steps keep to one capture and at most one recapture; the last wants a longer run */
    if (tier <= 2 && len > 2) continue;
    if (!spare) spare = { s: s, m: m, net: net };
    if (tier >= 4 && len < 2) continue;
    if (Math.sign(net) === want) found = { s: s, m: m, net: net };
  }
  if (!found) found = spare;
  if (!found) { var s0 = chFromFen("4k3/8/3p4/4p3/8/5N2/8/4K3 w - - 0 1"), m0 = chParseSan(s0, "Nxe5"); found = { s: s0, m: m0, net: chdTakeNet(s0, m0) }; }
  var S = found.s, M = found.m, line = chdTakeLine(S, M), at = chName(M.to), n = found.net;
  return { kind: "choice", question: chdSide(S) + " plays <b>" + chSan(S, M) + "</b> (marked). Count only the captures on <b>" + at + "</b>, with either side free to stop. Does " + chdSide(S) + " come out ahead, even or behind?", options: ["Ahead", "Even", "Behind"], answer: n > 0 ? "Ahead" : n < 0 ? "Behind" : "Even", target: 14, board: chdPos(S, { mark: [chName(M.from), at] }),
    explain: ["<b>" + line.join(", ") + "</b>: " + (n ? chdSide(S) + " comes out " + Math.abs(n) + (n > 0 ? " ahead" : " behind") : "an even trade") + (line.length === 1 ? (n > 0 ? ". Taking back would only cost more, or nothing can take back." : ".") : "."), "Pawn 1, knight 3, bishop 3, rook 5, queen 9. Take with the cheapest piece first, and stop when the next capture would lose points."] };
} };

/* a guard to remove. Each position was built around one piece held by a single guard, then kept only if the engine agreed
   (chdTacticAccept): the accepted moves win at least a pawn and a half against the best defence, and nothing else does as well.
   [the position, White to move; the accepted moves, the capture of the guard first; the piece it held; the guard]
   The first 60 have few men on the board. test/sb_chess_drills.test.js checks every one. */
var CH_GUARDS_FEW = 60, CH_GUARDS = [
  ["8/3k4/5PpR/5n2/7r/3B3p/4K3/8 w - -","Bxf5+","h4","f5"],
  ["3k4/5B2/8/1p1n1p2/2b5/8/3PB3/4K3 w - -","Bxc4","d5","c4"],
  ["5k2/8/8/4rN2/2P4p/6b1/1Q1K4/8 w - -","Nxg3","e5","g3"],
  ["1k6/p7/1n5p/2B5/2bR4/8/3K4/8 w - -","Bxb6","c4","b6"],
  ["1k6/8/4p2p/6n1/4N2R/7b/1K6/8 w - -","Nxg5","h3","g5"],
  ["8/p4k2/8/Np6/2np4/8/3bRK2/8 w - -","Nxc4","d2","c4"],
  ["8/k7/8/p4p2/4n3/2b5/2R1K3/7B w - -","Bxe4","c3","e4"],
  ["3k4/3N3p/2Q2p2/4n3/8/5n2/7P/1K6 w - -","Nxe5","f3","e5"],
  ["8/k7/8/8/3P2N1/6p1/2K4n/1R3b2 w - -","Nxh2","f1","h2"],
  ["3k4/8/8/3B4/5Pp1/5b2/7R/1K5n w - -","Bxf3 Rh8+","h1","f3"],
  ["8/5k2/8/8/1b2p2P/3n4/1R6/2N3K1 w - -","Nxd3","b4","d3"],
  ["7k/8/1pP5/2n2P2/1B6/3b4/4B3/4K3 w - -","Bxc5","d3","c5"],
  ["8/4k3/8/8/2b2R2/2p2p2/1nK5/3N4 w - -","Nxb2 Nxc3","c4","b2"],
  ["6k1/8/4N3/6p1/4Pn2/7p/K1Q1b3/8 w - -","Nxf4","e2","f4"],
  ["6k1/3p4/2Q1n3/2q2B2/8/5P2/7K/8 w - -","Bxe6+","c5","e6"],
  ["8/k7/8/4N2R/4p1p1/5n2/2K4b/8 w - -","Nxf3 Rh7+","h2","f3"],
  ["3k4/1p3p2/8/4pb2/3n4/5R2/2N4K/8 w - -","Nxd4","f5","d4"],
  ["8/k7/8/P7/3p4/4n3/4K1Q1/3N1n2 w - -","Nxe3 Qg7+","f1","e3"],
  ["1k2B3/2p2b2/3n4/8/2N5/8/8/2K5 w - -","Nxd6","f7","d6"],
  ["4k3/8/R3b2p/2B1p3/3n4/8/5K2/8 w - -","Bxd4","e6","d4"],
  ["B3k3/b2p4/2n5/8/7P/R7/8/5K2 w - -","Bxc6","a7","c6"],
  ["4k3/6R1/8/3p4/1p2n3/6b1/3NK3/8 w - -","Nxe4","g3","e4"],
  ["k7/8/2p5/3n4/1b3Q2/4N3/2P5/K7 w - -","Nxd5","b4","d5"],
  ["8/2k3p1/6pn/5N2/5Rb1/8/7K/8 w - -","Nxh6 Rc4+","g4","h6"],
  ["8/2k5/4p3/5n2/3N4/5Rb1/1P6/1K6 w - -","Nxf5 Rc3+","g3","f5"],
  ["N7/k1pn3R/1n1p1p2/8/8/8/8/6K1 w - -","Nxb6","d7","b6"],
  ["5k2/8/8/2R1b2p/6n1/6P1/4KN2/8 w - -","Nxg4","e5","g4"],
  ["8/2kp2N1/4b3/8/8/Rn6/3PK3/8 w - -","Nxe6+","b3","e6"],
  ["8/1p1pk3/8/8/3p4/2n5/N1R1bK2/8 w - -","Nxc3","e2","c3"],
  ["8/1k6/3pN3/2n2Q2/8/3q3p/8/K7 w - -","Nxc5+","d3","c5"],
  ["8/k7/7b/5p2/6nR/5B2/K2P4/8 w - -","Bxg4","h6","g4"],
  ["8/2kN2p1/5n2/8/4bR2/5P2/8/3K4 w - -","Nxf6","e4","f6"],
  ["2k3B1/8/2p5/3n4/8/1R2r2p/2K5/8 w - -","Bxd5","e3","d5"],
  ["8/2k5/8/1Q2b3/4p3/2pn4/3P4/1B1K4 w - -","Bxd3","e5","d3"],
  ["8/R1Nk4/2p5/1n6/8/b2p4/3K4/8 w - -","Nxb5+","a3","b5"],
  ["3k2nR/6p1/P4n2/4B3/8/8/3K4/8 w - -","Bxf6+","g8","f6"],
  ["8/6k1/8/4p3/5pb1/4n3/5BR1/6K1 w - -","Bxe3","g4","e3"],
  ["k4r2/4Qp2/6n1/7B/4P3/8/8/3K4 w - -","Bxg6","f8","g6"],
  ["6k1/8/8/3n4/8/PB5p/6b1/K4B2 w - -","Bxg2","d5","g2"],
  ["7k/8/1P1R1P2/2p5/1n6/3b4/N7/K7 w - -","Nxb4 Rd8+","d3","b4"],
  ["k7/4Np2/5Qn1/8/P4b2/8/8/5K2 w - -","Nxg6","f4","g6"],
  ["8/1kB1p3/3n4/1r6/1R1P4/8/K7/8 w - -","Bxd6","b5","d6"],
  ["8/1p2k3/2b5/N7/8/4p3/2R3n1/K7 w - -","Nxc6+","g2","c6"],
  ["8/3k4/8/8/2Rb4/NP1p4/2n5/2K5 w - -","Nxc2","d4","c2"],
  ["2k5/8/4Pp2/4n3/3B4/1Q3b2/8/K7 w - -","Bxe5","f3","e5"],
  ["5k2/8/8/8/P1p5/5bp1/3K3n/5RB1 w - -","Bxh2","f3","h2"],
  ["6k1/8/3Q2b1/2p3p1/3p3n/8/3K2N1/8 w - -","Nxh4","g6","h4"],
  ["7k/8/8/3R2b1/1P3pp1/7n/8/3K2N1 w - -","Nxh3","g5","h3"],
  ["2R5/7k/1pbP4/n7/2N5/8/4K3/8 w - -","Nxa5 Rc7+","c6","a5"],
  ["8/5k2/3n4/p7/1b6/3Q3P/7K/4B3 w - -","Bxb4","d6","b4"],
  ["8/4k3/6B1/p6n/1P3N2/3p4/4bK2/8 w - -","Nxe2 Nxh5","h5","e2"],
  ["4k3/8/3P4/8/p7/1n6/3b4/2NR1K2 w - -","Nxb3","d2","b3"],
  ["4k3/6p1/8/8/2PRb2p/6n1/8/4B1K1 w - -","Bxg3","e4","g3"],
  ["3B4/6k1/2p4p/6n1/4bR2/8/5K2/8 w - -","Bxg5 Bf6+","e4","g5"],
  ["8/5k2/8/2P5/8/1N2p3/1R1n2K1/1b6 w - -","Nxd2","b1","d2"],
  ["7k/8/8/6P1/4p3/3N2pr/5n2/K6R w - -","Nxf2","h3","f2"],
  ["k7/6N1/1p2Rbp1/7n/4P3/8/6K1/8 w - -","Nxh5","f6","h5"],
  ["2k5/8/4p1BQ/3p1n2/8/4rP2/8/3K4 w - -","Bxf5","e3","f5"],
  ["3k4/8/5p2/7N/2R1bp2/6n1/8/K7 w - -","Nxg3 Rd4+","e4","g3"],
  ["2k5/7N/7p/6b1/1P6/4n3/K3R3/8 w - -","Nxg5","e3","g5"],
  ["8/1p1k4/p1n5/r2B4/3P1p2/R7/5P2/6K1 w - -","Bxc6+","a5","c6"],
  ["1b1N4/Bp2k3/2n1P3/2P5/8/6Pp/5P2/5K2 w - -","Nxc6+","b8","c6"],
  ["5k2/8/3p1p1p/4n3/2bR4/3p2Bp/3K4/8 w - -","Bxe5","c4","e5"],
  ["8/5pk1/5N2/3pPp2/6nP/4P3/7b/3K3R w - -","Nxg4","h2","g4"],
  ["3k4/3N4/3p1p2/2P1n2P/6b1/1Pp5/2K5/6R1 w - -","Nxe5","g4","e5"],
  ["8/4k3/3Np2p/P4n2/5P1r/7R/4KP2/8 w - -","Nxf5+","h4","f5"],
  ["2k5/3p1N2/2P4p/6n1/p4P2/5r1R/8/3K4 w - -","Nxg5 cxd7+","f3","g5"],
  ["1k4B1/7p/2p1n3/1P1bp3/8/2N5/6PK/8 w - -","Nxd5","e6","d5"],
  ["7k/1p6/2P1Nn2/2p2R2/2pb3p/8/8/4K3 w - -","Nxd4","f6","d4"],
  ["1k6/8/8/4P3/1p3p2/1b1Rp3/3n3P/1NK5 w - -","Nxd2","b3","d2"],
  ["8/3k4/3pp2p/2n1R3/N1ppr3/P7/2K5/8 w - -","Nxc5+","e4","c5"],
  ["8/2pk4/2pp2B1/3p4/4nP2/8/3bR1K1/8 w - -","Bxe4 Bf5+","d2","e4"],
  ["8/7k/8/P1P2N1b/5pp1/4P1n1/1K6/7R w - -","Nxg3","h5","g3"],
  ["7k/1r6/3pP3/2n4p/1R4p1/8/P7/3K2B1 w - -","Bxc5","b7","c5"],
  ["6k1/8/4p3/4P3/4p2p/3n4/3P2K1/1Bb2R2 w - -","Bxd3","c1","d3"],
  ["3b1N2/3p2k1/2Ppn3/3p4/7B/P5p1/4K3/8 w - -","Nxe6+","d8","e6"],
  ["6k1/8/P6p/p3n3/2pB2P1/3n4/2P2N2/3K4 w - -","Nxd3 cxd3","e5","d3"],
  ["8/2k5/p1p5/1nR1p3/3N2p1/2b2P2/8/1K6 w - -","Nxb5+","c3","b5"],
  ["8/k7/2P1N3/4p1p1/3P1n2/1pP5/1R2b2K/8 w - -","Nxf4","e2","f4"],
  ["6k1/3Q4/N1Pn4/p6P/Pb5P/8/P7/2K5 w - -","Nxb4 Qd8+","d6","b4"],
  ["4k3/1Q2p3/3np3/1b6/4NPP1/1P6/1K6/8 w - -","Nxd6+ Qb8+","b5","d6"],
  ["4r1k1/6p1/5n2/p3Q3/6NP/1p5P/5K2/8 w - -","Nxf6+","e8","f6"],
  ["8/2k4p/p4Q2/P3r3/2P3pN/5n2/5K2/8 w - -","Nxf3","e5","f3"],
  ["4k3/4p3/1p6/5p2/2Np4/4nPP1/1K6/1R1b4 w - -","Nxe3","d1","e3"],
  ["8/3k4/6p1/5p1P/1p2p3/1Rn5/N3P3/1b5K w - -","Nxc3 Nxb4","b1","c3"],
  ["8/1k6/2p2P2/5pP1/6n1/8/4BPRb/5K2 w - -","Bxg4","h2","g4"],
  ["6k1/8/5R2/1P1p1r2/3Pb3/2NP1P2/1P5P/2K5 w - -","Nxe4","f5","e4"],
  ["8/2k5/6R1/3pP1b1/6p1/3p1n2/7P/3B3K w - -","Bxf3 Rg7+","g5","f3"],
  ["4r3/2k3p1/5nP1/p4P2/Q7/2B3p1/4P3/3K4 w - -","Bxf6","e8","f6"],
  ["5B2/k1p5/3b4/p3p3/4P3/n1p5/1P6/R6K w - -","Bxd6","a3","d6"],
  ["8/6k1/7p/4P3/1p3Rp1/7n/1PK2n2/6N1 w - -","Nxh3","f2","h3"],
  ["5N1k/p6p/3Q2np/6P1/5q2/2p4P/6P1/6K1 w - -","Nxg6+","f4","g6"],
  ["7k/p7/8/1pRn2P1/p2N4/1b6/3P4/2K5 w - -","Nxb3","d5","b3"],
  ["k5B1/3p4/P3n3/P1P5/5b2/P4R2/8/4K3 w - -","Bxe6","f4","e6"],
  ["k7/B6p/8/5p2/5pP1/2R1n2P/2b5/4K3 w - -","Bxe3","c2","e3"],
  ["N7/2pk4/1n5p/1P1b4/2BPP3/8/8/4K3 w - -","Nxb6+","d5","b6"],
  ["3k4/8/3b2R1/Np6/2nP4/2P5/2P1P3/3K4 w - -","Nxc4","d6","c4"],
  ["k4b2/p6p/3P2np/8/1p3Q2/3B4/8/1K6 w - -","Bxg6","f8","g6"],
  ["6k1/4p3/PP6/1p6/2n5/rR1B4/1P3P2/1K6 w - -","Bxc4+","a3","c4"],
  ["1rR5/1p1pk3/2np4/1p2N3/2p5/p7/4K3/8 w - -","Nxc6+","b8","c6"],
  ["8/1k4N1/6pr/4pn2/4p3/3P2pR/6K1/8 w - -","Nxf5 Rxh6","h6","f5"],
  ["3k4/8/8/4n2p/2p4P/1p1n4/1BP5/4NK2 w - -","Nxd3 cxd3","e5","d3"],
  ["1k6/6R1/3p1P1p/4n3/1P3Bb1/8/4P3/4K3 w - -","Bxe5","g4","e5"],
  ["3k4/5p2/5p1P/p1P3n1/6BP/5n1N/8/1K6 w - -","Nxg5 hxg5","f3","g5"],
  ["8/2p1k3/3n4/1NR5/P1b5/3p4/6PP/7K w - -","Nxd6 Rxc7+","c4","d6"],
  ["4k3/2p5/r7/2p2pp1/1n6/3NP3/R4PK1/8 w - -","Nxb4","a6","b4"],
  ["8/k4NbQ/1ppp4/4b3/8/PP6/2K5/8 w - -","Nxe5","g7","e5"],
  ["3k4/1p6/p1pN4/1n6/3b1R2/1P6/2P3P1/1K6 w - -","Nxb5","d4","b5"],
  ["8/5k2/2p5/P3B3/4p3/3P1n2/4P2n/3K2N1 w - -","Nxf3 exf3","h2","f3"],
  ["3k1N2/3p4/2p1b3/6P1/5p2/Pr1R4/6PK/8 w - -","Nxe6+","b3","e6"],
  ["8/3k4/r1RpNp2/2n5/8/p6p/P4K1P/8 w - -","Nxc5+","a6","c5"],
  ["8/6k1/2P5/P2R1bP1/7p/6np/8/2K4N w - -","Nxg3","f5","g3"],
  ["8/6pk/4N3/p2ppR2/3n4/p4r2/4P3/1K6 w - -","Nxd4","f3","d4"],
  ["8/2k3p1/p1p5/3n4/2P5/2b1N3/4P2K/2R5 w - -","Nxd5+ cxd5","c3","d5"],
  ["7k/8/3Np3/3p4/Pp2n3/5Rb1/P7/5K2 w - -","Nxe4","g3","e4"],
  ["5k2/8/7p/6pP/2pb2R1/1n2P3/2P1K1P1/N7 w - -","Nxb3","d4","b3"],
  ["1k6/8/1P6/8/2pp4/1PP1n3/3P2N1/K4b1R w - -","Nxe3","f1","e3"],
  ["8/1k4p1/7P/8/8/1b2pN1P/1R1nP3/6K1 w - -","Nxd2 Nd4","b3","d2"],
  ["4k3/4p2R/5n2/pp5b/8/3p3P/1B6/4K3 w - -","Bxf6 Rh8+","h5","f6"],
  ["6k1/3p4/7p/8/5pp1/7n/4Pb2/5QNK w - -","Nxh3","f2","h3"]
];
CH_DRILLS.chguard = { name: "Remove the guard", target: 25, gen: function (ctx) {
  var rnd = chdRnd(ctx), tier = chdTier(ctx), few = tier <= 2, pool = few ? CH_GUARDS.slice(0, CH_GUARDS_FEW) : CH_GUARDS.slice(CH_GUARDS_FEW);
  var e = chdPick(pool, rnd), flip = typeof chMirrorFen === "function" && rnd() < 0.5, turn = function (x) { return flip ? chMirrorSan(x) : x; };
  var S = chFromFen(flip ? chMirrorFen(e[0] + " 0 1") : e[0] + " 0 1"), acc = e[1].split(" ").map(turn), sq = function (x) { return "the " + CH_NAMES[Math.abs(S.b[chIdx(turn(x))])] + " on " + turn(x); };
  return { kind: "move", question: chdSide(S) + " to move. One enemy piece is held by a single guard. <b>Remove the guard</b> and win material.", answer: acc[0], accept: acc, target: 25, board: chdPos(S), elo: few ? 1150 : 1250,
    explain: ["<b>" + acc[0] + "</b> takes " + sq(e[3]) + ", the only piece guarding " + sq(e[2]) + ". If they take back, " + sq(e[2]) + " falls" + (acc.length > 1 ? " (also: " + acc.slice(1).join(", ") + ")" : "") + ".", "When a piece you attack is guarded once, look at the guard: can you take it, chase it, or give it a second job?"] };
} };
var CH_GUARD_FEN = "6k1/5pp1/5n2/3b2B1/8/8/3R4/6K1 w - - 0 1";

/* the lessons, by id; chess_course.js adds them and places them in the path */
var CH_MORE = {
  ch_safe: { id: "ch_safe", mode: "chsafe", pass: 7, of: 10, title: "Loose pieces and safe captures", sub: "Is it guarded? Who comes out ahead?", gist: "Most beginner games are decided by a piece left where it can be taken for nothing. Before every move, look for unguarded pieces, yours and theirs, and count any run of captures to its end.",
    blocks: [
      { t: "p", x: "A piece is guarded when a friend could take back on its square. A piece with no guard is called loose, and it can be taken for free the moment something attacks it. You do not need tactics yet to win games: stop leaving pieces loose, and take the ones your opponent leaves." },
      { t: "board", fen: "4k3/8/3p4/4p3/8/5N2/8/4K3 w - - 0 1", caption: "Nxe5 takes a pawn, but the pawn on d6 takes back: one point won, three lost. The pawn was guarded.", mark: ["f3", "e5"] },
      { t: "rule", x: "count a run of captures on one square:\nwhat you take − what they take back + what you take next …\nstop as soon as the next capture would lose points", note: "Take with your cheapest piece first. A pawn that captures risks one point, a queen risks nine." },
      { t: "ex", title: "Worked example", facts: [["On e5", "a black knight, guarded by a pawn"], ["You attack it with", "a knight and a rook"]], steps: ["Your knight takes the knight: +3.", "Their pawn takes your knight: −3. You are level.", "Your rook takes the pawn: +1, if nothing else guards e5.", "You come out one ahead."], punch: "Two attackers against one guard wins something. One against one is an even trade only when the two pieces are worth the same." },
      { t: "warn", x: "A pinned piece is a poor guard: if it cannot legally move, it cannot take back." },
      { t: "key", x: "Before you move: is the square safe, and what does my move leave unguarded? Before you take: count every capture on that square." },
      { t: "how", drill: "Safe captures", ask: "Find the unguarded piece, or say who comes out ahead.", steps: ["For a loose piece: go piece by piece and ask which friend could take back.", "For a capture: count the attackers and the guards of that square.", "Play it out from the cheapest piece up, adding and subtracting points."], tip: "Do this on every move of every game you play. It is slow for a week and then it is automatic." }
    ] },
  ch_guard: { id: "ch_guard", mode: "chguard", pass: 6, of: 8, title: "Remove the guard", sub: "Win a piece by taking its protector", gist: "A piece held by one guard is only as safe as that guard. Take it, chase it, or give it two jobs, and the piece behind it falls.",
    blocks: [
      { t: "p", x: "You attack a piece, but it is guarded, so taking it loses points. Look at the guard instead. If you can capture the guard, even for an equal trade, your opponent has one move to answer two problems: take back, or save the piece that has just lost its protection. The same idea works by chasing the guard away with a pawn, or by overloading it: one guard cannot hold two things at once." },
      { t: "board", fen: CH_GUARD_FEN, caption: "Rxd5 at once loses points: the knight takes back, five for three. First Bxf6. If the pawn takes back, nothing guards d5 any more and Rxd5 wins a bishop. If the bishop runs, White has already won the knight.", mark: ["d5", "f6"] },
      { t: "rule", x: "attacked piece + one guard → look at the guard\ntake it · chase it · overload it", note: "It combines the count from Safe captures with the forcing-move habit: a capture forces a reply, and the reply costs them a move." },
      { t: "key", x: "Guarded once is hardly guarded. Find the guard, remove it, take the piece." },
      { t: "how", drill: "Remove the guard", ask: "Play the move that removes the guard.", steps: ["Find the enemy piece you already attack but cannot take for free.", "Find the one piece that guards it.", "Can you take that guard? Check what they can take back, then what you win."], tip: "The engine checks every position, and it accepts any other move that wins as much." }
    ] },
  ch_games: { id: "ch_games", mode: "none", title: "Learn from your own games", sub: "The loop: play, review, drill", gist: "Drills teach patterns; games teach you to find them when nobody says there is one. Play slow games, find the first real mistake in each, and drill that mistake.",
    blocks: [
      { t: "p", x: "Start now, not when you feel ready. In a drill you know something is there. In a game you must notice it yourself, with a clock and an opponent. An app cannot give you that by itself, so from here on every week should have both: drills most days, and two or three slow games." },
      { t: "tbl", head: ["Step", "What to do", "Time"], rows: [["Play", "One game with at least ten minutes each, more if you can. Here in Play, or on lichess against people.", "20 to 60 min"], ["Look first", "Before any engine: where did you feel lost, and what did you miss? Write one sentence.", "5 min"], ["Check", "Turn on the engine and find the first move that lost two pawns or more, by either side.", "5 min"], ["Name it", "Loose piece, fork, line tactic, back rank, unguarded piece, or no plan?", "1 min"], ["Drill it", "Open the drill with that name here and do ten.", "5 min"]] },
      { t: "rule", x: "one game → one mistake → one drill", note: "One lesson from each game sticks. A list of twelve does not." },
      { t: "warn", x: "Bullet and blitz are fun, but they mostly rehearse the habits you already have. Learn in slow games." },
      { t: "key", x: "Play slow, review the same day, name the first big mistake, and drill that pattern." }
    ] }
};

if (typeof module !== "undefined") module.exports = { CH_MORE: CH_MORE };
