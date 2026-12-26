/* ============================================================
   EASIER CHESS DRILLS
   Each drill from the first tactics on, asked at one of the four
   steps in src/ease.js. The lower steps use positions from natural
   games (chess_bank.js) or with few pieces, ask the plainer half of
   what the drill covers, and show help: what to look for in words,
   then marks on the board. Step 4 is the drill exactly as it was.
   ============================================================ */

/* the same position from the other side: ranks mirrored, colours swapped, so every move and verdict carries over */
function chMirrorFen(fen) {
  var p = fen.split(" ");
  var swap = function (t) { return t.replace(/[a-zA-Z]/g, function (c) { return c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase(); }); };
  p[0] = swap(p[0].split("/").reverse().join("/"));
  p[1] = p[1] === "w" ? "b" : "w";
  if (p[2] && p[2] !== "-") { var c = swap(p[2]); p[2] = ["K", "Q", "k", "q"].filter(function (x) { return c.indexOf(x) >= 0; }).join(""); }
  if (p[3] && p[3] !== "-") p[3] = chMirrorSan(p[3]);
  return p.join(" ");
}
function chMirrorSan(san) { return san.replace(/[1-8]/g, function (d) { return 9 - d; }); }
/* one entry of the bank, half the time from the other side */
function chBankItem(kinds, rnd, test) {
  var pool = CH_BANK.filter(function (e) { return kinds.indexOf(e.k) >= 0 && (!test || test(e)); }), e = chdPick(pool, rnd);
  if (rnd() < 0.5) return Object.assign({}, e, { f: e.f + " 0 1" });
  return { k: e.k, f: chMirrorFen(e.f) + " 0 1", a: e.a.map(chMirrorSan), c: (e.c || []).map(chMirrorSan), t: e.t && chMirrorSan(e.t), by: e.by && chMirrorSan(e.by), pv: e.pv && chMirrorSan(e.pv) };
}
/* a position to read; the first step keeps to the emptier boards */
var CH_BANK_FEW = null;
function chBankPosition(tier, rnd) {
  if (!CH_BANK_FEW) CH_BANK_FEW = CH_BANK.filter(function (e) { return e.f.split(" ")[0].replace(/[^a-zA-Z]/g, "").length <= 22; });
  var e = chdPick(tier === 1 && CH_BANK_FEW.length > 30 ? CH_BANK_FEW : CH_BANK, rnd), f = e.f + " 0 1";
  return chFromFen(rnd() < 0.5 ? f : chMirrorFen(f));
}

var CH_CUES = {
  chfork: "Try each knight jump. From where it lands, does it hit two of these at once: king, queen, rook?",
  chsafe: "For each piece ask: who could take back on that square? Then count the points, one capture at a time.",
  chguard: "Which enemy piece do you already attack? Which single piece protects it? Take that protector.",
  chdeflect: "Find the piece that is holding things together. Which check or capture must that very piece answer?",
  chattack: "Look at the squares beside their king. Try every check there, then every capture, even ones that cost a piece.",
  chplan: "Find what the plan is about: the file, the square, the pawn or the king. Then ask if the first step is safe.",
  chline: "Find the enemy king, then look along its files, ranks and diagonals. What else stands on that line?",
  chmate1: "Look only at checks. For each one: can the king step away, can anything block, can anything capture?",
  chmate2: "Start with checks, then moves that take the king's last squares. After each, picture every reply.",
  chbest: "Go in order: checks, then captures, then threats. What is undefended, theirs and yours?",
  chblunder: "Picture the move played. What can they take or check now? What did your piece stop guarding?",
  chdevelop: "Knights and bishops off the back rank, a d- or e-pawn forward, or castle. Check nothing hangs.",
  chopen: "Look at the last move. The move that gives an opening its name is usually the final one.",
  chbasicmate: "Two questions. Is the king attacked now? Does it have any square to go to?",
  chsquare: "Draw a square from the pawn to its queening square. King inside it, or able to step in when it moves first: it catches the pawn.",
  chopp: "Kings facing, exactly one square between them.",
  chrookend: "Where is the defending king? In front of the pawn it is a draw; cut off from it, usually a win.",
  chpawns: "Go file by file, a to h, and look only at the pawns.",
  chpiece: "Look at the pawns first. They decide which files, squares and diagonals are open.",
  chelo: "Expected score = 1 ÷ (1 + 10^(gap ÷ 400)), gap = their rating − yours. Points gained = 20 × (result − expected score).",
  chwp: "Even is 50%. +1 is about 59%, +2 about 68%, +3 about 75%, +5 about 86%. Minus scores mirror them.",
  chbackrank: "The king is shut in by its own pawns. Which rook or queen can reach the back rank?",
  chnimzo: "A blockade is the square right in front of the pawn. A chain's base is its rearmost pawn.",
  chimbalance: "Compare one thing at a time, White's count then Black's.",
  chcct: "Take your pieces one at a time and count for each."
};

/* what the lower steps ask in place of the drill's own question; null passes on to the drill, which reads ctx.tier itself */
var CH_EASY = {
  chmate1: function (ctx, tier, rnd) {
    if (tier === 3) return null;
    var e = rnd() < 0.5 ? { f: chdPick(CH_MATE1, rnd) } : { f: [chBankItem(["mate1"], rnd).f, "", ""] };
    var s = chFromFen(e.f[0]), sans = chMatingMoves(s).map(function (m) { return chSan(s, m); });
    return { kind: "move", question: chdSide(s) + " to move. <b>Mate in one.</b>", answer: sans[0], accept: sans, target: 15, board: chdPos(s), elo: 1000,
      explain: ["<b>" + sans[0] + "</b>" + (sans.length > 1 ? " (also " + sans.slice(1).join(", ") + ")" : "") + "." + (e.f[2] ? " " + e.f[2] : ""), "Mate in one: look at every check first. A checking move that leaves the king no square, no block and no capture is the answer."] };
  },
  chmate2: function (ctx, tier, rnd) {
    if (tier === 3) return null;
    var bank = CH_BANK.some(function (e) { return e.k === "mate2"; }) && rnd() < 0.4, it = bank ? chBankItem(["mate2"], rnd) : null, c = bank ? null : chdPick(CH_MATE2, rnd);
    var s = chFromFen(bank ? it.f : c[0]), sans = chdMate2Firsts(s);
    var first = bank || sans.indexOf(c[1]) < 0 ? sans[0] : c[1];
    return { kind: "move", question: chdSide(s) + " to move. <b>Mate in two.</b> Play the first move.", answer: first, accept: sans, target: 40, board: chdPos(s), elo: 1400,
      explain: ["<b>" + first + "</b>" + (sans.length > 1 ? " (also " + sans.filter(function (x) { return x !== first; }).join(", ") + ")" : "") + "." + (bank ? " Every reply allows mate next move." : " " + c[2]), "Mate in two: find a first move after which every reply allows mate in one. Go through all their replies, not only the obvious one."] };
  },
  chfork: function (ctx, tier, rnd) {
    if (tier === 3) return null;
    var s = null, F = [];
    for (var t = 0; t < 12 && !F.length; t++) { var b = chdBuildFork(rnd); if (b) { s = b.s; F = chdSoundForks(s, b.forks); } }
    if (!F.length) return null;
    var sans = F.map(function (f) { return chSan(s, f.m); });
    return { kind: "move", question: chdSide(s) + " to move. Find the <b>knight fork</b>: one move that attacks two valuable pieces at once.", answer: sans[0], accept: sans, target: 12, board: chdPos(s), elo: 1100,
      explain: ["<b>" + sans[0] + "</b> attacks " + F[0].hit.map(function (p) { return "the " + CH_NAMES[Math.abs(p)]; }).join(" and ") + " at once.", "One piece moves per turn, so whatever is saved, the other is lost."] };
  },
  /* the best move, in the order it is learned: take what is free, save what is attacked, then find the two-move tactic */
  chbest: function (ctx, tier, rnd) {
    var e = tier === 3 ? chBankItem(["fork", "tactic", "free"], rnd) : chBankItem(["free", "save"], rnd), s = chFromFen(e.f), m = chParseSan(s, e.a[0]), more = e.a.length > 1 ? " (also " + e.a.slice(1, 6).join(", ") + ")" : "";
    var base = { kind: "move", answer: e.a[0], accept: e.a, target: 30, board: chdPos(s), elo: 1300 };
    if (e.k === "free") return Object.assign(base, {
      question: chdSide(s) + " to move. " + (tier === 3 ? "<b>Find the best move.</b>" : "Something can be <b>taken for free</b>, or for less than it is worth. Take it."),
      marks: [chName(m.to)], cue: "Go through your captures one by one. For each: what do you win, and can they take back?",
      explain: ["<b>" + e.a[0] + "</b>" + more + " wins the " + CH_NAMES[Math.abs(m.cap) || CH_P] + " on " + chName(m.to) + ". Checked by Stockfish: every move not accepted is at least two pawns worse.", "Before anything clever, look for what is already hanging. At club level this decides more games than any combination."] });
    if (e.k === "save") {
      var piece = CH_NAMES[Math.abs(s.b[chIdx(e.t)])], by = CH_NAMES[Math.abs(s.b[chIdx(e.by)])];
      return Object.assign(base, {
        question: chdSide(s) + " to move. " + (tier === 1 ? "They are about to take your <b>" + piece + " on " + e.t + "</b>. Deal with it." : "They are <b>threatening to win a piece</b>. Find the threat and deal with it."),
        marks: [e.t, e.by], cue: "Imagine you pass. What would they take? Then move it, guard it, block, or take the attacker.",
        explain: ["The " + by + " on " + e.by + " threatens the " + piece + " on " + e.t + ". <b>" + e.a[0] + "</b>" + more + " deals with it. Checked by Stockfish: the moves not accepted are clearly worse.", "Ask what their last move threatens before you look for your own ideas."] });
    }
    return Object.assign(base, {
      question: chdSide(s) + " to move. <b>Find the move that wins material.</b>", cue: "Look for one move that makes two threats, or a check that wins something next move.",
      explain: ["<b>" + e.a[0] + "</b>" + more + (e.pv ? ". The main line: " + e.pv + "." : "."), "Checks, captures, threats, in that order. A tactic is two threats and one move to answer them."] });
  },
  chblunder: function (ctx, tier, rnd) {
    var bad = rnd() < 0.5;
    for (var t = 0; t < 40; t++) {
      var e = chBankItem(tier === 3 ? ["quiet", "start", "save", "free", "fork"] : ["quiet", "start", "save"], rnd, function (x) { return x.c && x.c.length; }), s = chFromFen(e.f), san = chdPick(bad ? e.c : e.a, rnd), m = chParseSan(s, san);
      if (!m) continue;
      chMake(s, m); var r = chLegal(s).length ? chSearch(s, 3, 20000).move : null, reply = r ? chSan(s, r) : ""; chUnmake(s);
      /* on the first two steps the punishment is one move away: they simply take something */
      if (bad && tier <= 2 && !(r && r.cap)) continue;
      return { kind: "choice", question: chdSide(s) + " to move. You are about to play <b>" + san + "</b> (marked). Is it <b>safe</b>, or a <b>blunder</b> that loses material?", options: ["Safe", "Blunder"], answer: bad ? "Blunder" : "Safe", target: 25, board: chdPos(s, { mark: [chName(m.from), chName(m.to)] }), sub: "chblunder",
        explain: [bad ? "<b>Blunder.</b> " + (reply ? "They answer <b>" + reply + "</b>. " : "") + "Stockfish rates it at least two pawns worse than " + e.a[0] + "." : "<b>Safe.</b> Stockfish rates it among the best moves here.", "Before you touch a piece: what are their checks, captures and threats after my move?"] };
    }
    return null;
  }
};

/* the marks the first step puts on the board, and the words that go with them */
function chdMarksFor(q, mode, rnd) {
  var s = q.board && chFromFen(q.board.fen);
  if (q.marks) return { mark: q.marks, x: "The marked square" + (q.marks.length > 1 ? "s are" : " is") + " where to look." };
  if (!s) return null;
  if (mode === "chsquare") {
    var pw = chdPawns(s, 1)[0], bk = chKingSq(s, -1), pf = chFile(pw), low = chRank(pw) === 1 ? 2 : chRank(pw), n = 7 - low, d = chFile(bk) < pf ? -1 : 1, out = [];
    for (var i = 0; i <= n; i++) for (var r = low; r <= 7; r++) if (pf + d * i >= 0 && pf + d * i <= 7) out.push(chName(chSq(pf + d * i, r)));
    return { mark: out, x: "The square is drawn for you." };
  }
  if (mode === "chrookend" && q.kind === "choice") { var side = chdPawns(s, 1).length ? 1 : -1; return { mark: [chName(chKingSq(s, -side))], x: "The defending king is marked." }; }
  if (mode === "chcct") {
    var caps = /captures/.test(q.question), from = {};
    chLegal(s).forEach(function (m) { var hit = !!m.cap; if (!caps) { chMake(s, m); hit = chInCheck(s); chUnmake(s); } if (hit) from[chName(m.from)] = 1; });
    return Object.keys(from).length ? { mark: Object.keys(from), x: "The marked pieces are the ones that can do it." } : { mark: [], x: "Here the count is zero." };
  }
  if (q.kind === "move") { var mv = chParseSan(s, q.answer); return mv ? { mark: [chName(mv.from)], x: "The marked piece is the one to move." } : null; }
  if (q.kind === "square" && !(q.board.mark || []).length) {
    /* the right square and two like it: the same kind of man, or for the opposition the king's other squares */
    var at = chIdx(q.answer), like = mode === "chopp" ? chLegal(s).map(function (m) { return m.to; }) : chdSquares().filter(function (x) { return s.b[x] === s.b[at] && (s.b[at] || chRank(x) === chRank(at)); });
    var wrong = lgShuffle(like.map(chName).filter(function (x) { return q.accept.indexOf(x) < 0; }), rnd).slice(0, 2);
    return { mark: lgShuffle([q.answer].concat(wrong), rnd), x: wrong.length ? "It is one of the marked squares." : "It is the marked square." };
  }
  return null;
}
function chdSquares() { var out = []; for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) out.push(chSq(f, r)); return out; }

function chEaseRaw(mode, ctx) {
  return (CH_EASY[mode] && CH_EASY[mode](ctx, chdTier(ctx), chdRnd(ctx))) || CH_DRILLS[mode].gen(ctx);
}
var CH_EASE_ELO = [0, 350, 250, 100, 0];
function chEased(mode, tier, ctx) {
  var rnd = chdRnd(ctx), q;
  if (tier >= EASE_TOP) { q = CH_DRILLS[mode].gen(ctx); q.tier = EASE_TOP; q.hints = []; q.open = 0; return q; }
  ctx = Object.assign({}, ctx, { tier: tier });
  q = chEaseRaw(mode, ctx);
  var m = q.sub || mode, cue = q.cue || CH_CUES[m], marks = chdMarksFor(q, m, rnd);
  q.hints = (cue ? [{ x: cue }] : []).concat(marks ? [marks] : []);
  if (q.elo) q.elo -= CH_EASE_ELO[tier];
  return easeApply(q, tier, rnd);
}
Object.keys(CH_CUES).concat("chtactics", "chendgame").forEach(function (mode) { CH_DRILLS[mode].eased = function (tier, ctx) { return chEased(mode, tier, ctx); }; });

if (typeof module !== "undefined") module.exports = { chMirrorFen: chMirrorFen, chMirrorSan: chMirrorSan, chEased: chEased, CH_CUES: CH_CUES };
