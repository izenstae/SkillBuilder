/* ============================================================
   UI 3: the chess board, Play against the engine, tactics rush
   ============================================================ */
/* the solid glyph for either colour (the outline ones read as a different shape, not a different side); \uFE0E asks for
   text rather than emoji presentation, which iOS would otherwise use for the pawn */
function chGlyph(p) { return CH_UNI[-Math.abs(p)] + "\uFE0E"; }
function boardWidget(fen, opts) {
  opts = opts || {};
  var s = chFromFen(fen), box = el("div", "board" + (opts.size ? " " + opts.size : "") + (opts.coords === false ? " nocoords" : ""));
  var flip = !!opts.flip, sel = null, legal = [], marks = opts.mark || [], last = opts.last || [];
  var kingInCheck = chInCheck(s) ? chKingSq(s, s.side) : -1;
  function render() {
    box.innerHTML = "";
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
      var rank = flip ? r : 7 - r, file = flip ? 7 - f : f, sq = chSq(file, rank), p = s.b[sq], name = chName(sq);
      var d = el("div", "sq " + ((rank + file) % 2 ? "l" : "d"));
      d.dataset.sq = name;
      if (p) d.appendChild(el("span", "p" + (p > 0 ? " w" : ""), chGlyph(p)));
      if (marks.indexOf(name) >= 0) d.classList.add("mark"); if (last.indexOf(name) >= 0) d.classList.add("last");
      if (sel === sq) d.classList.add("sel");
      if (legal.some(function (m) { return m.to === sq; })) { d.classList.add("hint"); if (s.b[sq]) d.classList.add("cap"); }
      if (sq === kingInCheck) d.classList.add("check");
      if (file === (flip ? 7 : 0)) d.appendChild(el("span", "co", String(rank + 1)));
      if (rank === (flip ? 7 : 0)) d.appendChild(el("span", "cf", CH_FILES[file]));
      box.appendChild(d);
    }
  }
  /* a pawn reaching the last rank: four buttons, queen on Enter or after ten seconds */
  var picker = null;
  function closePicker() { if (!picker) return; clearTimeout(picker.timer); document.removeEventListener("keydown", picker.key, true); picker.el.remove(); picker = null; }
  function askPromotion(from, to, done) {
    closePicker();
    var side = s.side, wrap = el("div", "promo"), kinds = [CH_Q, CH_R, CH_B, CH_N];
    wrap.style.cssText = "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;gap:6px;padding:8px;background:var(--panel,#fff);border:1px solid var(--line,#999);border-radius:8px;box-shadow:0 4px 18px rgba(0,0,0,.25);z-index:5";
    kinds.forEach(function (k) { var b = el("button", "chip"); b.appendChild(el("span", "p" + (side > 0 ? " w" : ""), chGlyph(k * side))); b.type = "button"; b.title = CH_NAMES[k]; b.style.fontSize = "28px"; b.onclick = function (e) { e.stopPropagation(); pick(k); }; wrap.appendChild(b); });
    function pick(k) { closePicker(); var m = chFindMove(s, from, to, k); if (m) done(m); else render(); }
    picker = { el: wrap, timer: setTimeout(function () { pick(CH_Q); }, 10000), key: function (e) {
      var k = { q: CH_Q, r: CH_R, b: CH_B, n: CH_N, Enter: CH_Q }[e.key]; if (!k) return;
      e.preventDefault(); e.stopPropagation(); pick(k);
    } };
    document.addEventListener("keydown", picker.key, true);
    box.style.position = "relative"; box.appendChild(wrap); wrap.querySelector("button").focus();
  }
  box.onclick = function (e) {
    if (!opts.interactive || picker) return;
    var t = e.target.closest(".sq"); if (!t) return;
    var sq = chIdx(t.dataset.sq);
    if (opts.onSquare) { opts.onSquare(t.dataset.sq); return; }
    if (!opts.onMove) return;
    var p = s.b[sq];
    if (sel != null) {
      var promos = legal.filter(function (x) { return x.from === sel && x.to === sq && x.promo; });
      if (promos.length > 1 && !opts.promo) { var from = sel; sel = null; legal = []; render(); askPromotion(from, sq, function (pm) { opts.onMove(pm, s); render(); }); return; }
      var m = chFindMove(s, sel, sq, opts.promo || CH_Q);
      if (m) { sel = null; legal = []; opts.onMove(m, s); render(); return; }
    }
    if (p && (p > 0) === (s.side > 0)) { sel = sq; legal = chLegal(s).filter(function (m) { return m.from === sq; }); }
    else { sel = null; legal = []; }
    render();
  };
  box.set = function (newFen, o) { closePicker(); s = chFromFen(newFen); sel = null; legal = []; if (o && o.last) last = o.last; if (o && o.mark) marks = o.mark; kingInCheck = chInCheck(s) ? chKingSq(s, s.side) : -1; render(); };
  box.flipped = flip;
  box.setFlip = function (f) { closePicker(); flip = !!f; box.flipped = flip; sel = null; legal = []; render(); };
  render();
  return box;
}

/* ---- Play ---- */
var game = null, gameBoard = null, gameThinking = false, gameTimer = 0;
function drawPlay(host) {
  host.innerHTML = "";
  var c = COURSES.chess;
  if (!game) {
    var p = el("div", "panel");
    p.innerHTML = '<div class="ph"><h3>New game</h3><span>every move graded against the engine</span></div>' +
      '<p class="pnote">Pick a level and a colour. After each of your moves the engine says whether it was Best, Good, an Inaccuracy, a Mistake or a Blunder, and what it would have played; the game feeds your chess level. Start at level 1 and move up when you win two in a row.</p>';
    var lv = el("div", "chips"); lv.style.margin = "12px 0";
    var chosen = { level: HUB.gstate.chessLevel || 1, color: 1 };
    CH_LEVELS_ENGINE.forEach(function (L) { var b = el("button", "chip" + (chosen.level === L.n ? " on" : ""), L.n + " · " + esc(L.name) + " <small>~" + L.elo + "</small>"); b.type = "button"; b.title = L.about; b.onclick = function () { chosen.level = L.n; lv.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); }; lv.appendChild(b); });
    p.appendChild(lv);
    var col = el("div", "chips"); ["White", "Black"].forEach(function (nm, i) { var b = el("button", "chip" + (i === 0 ? " on" : ""), nm); b.type = "button"; b.onclick = function () { chosen.color = i === 0 ? 1 : -1; col.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); }; col.appendChild(b); });
    p.appendChild(col);
    var row = el("div", "row"); row.style.marginTop = "14px";
    row.appendChild(btn("Start the game", "go", function () { HUB.gstate.chessLevel = chosen.level; clockTouch(); CLOCK.s.game = 0; game = chPlayNew(chosen.level, chosen.color); saveSoon(); drawPlay(host); showBoard(); }));
    p.appendChild(row);
    host.appendChild(p);
    var S = HUB.chess ? chlSummary(HUB.chess) : null;
    if (S && S.games) {
      var h = el("div", "panel"); h.style.marginTop = "16px";
      h.innerHTML = '<div class="ph"><h3>Recent games</h3><a href="#/c/chess/level">Your level ›</a></div><div class="clist">' + HUB.chess.games.slice(0, 8).map(function (g) { var gr = g.grades || {}; return '<div><span>' + (g.result === "win" ? "Won" : g.result === "loss" ? "Lost" : "Drew") + ' vs level ' + esc(Number(g.level)) + ' as ' + (g.color > 0 ? "White" : "Black") + '<small>' + esc(Number(g.n)) + ' moves · accuracy ' + (g.acc != null ? esc(Number(g.acc)) + "%" : "–") + ' · ' + fmtAgo(g.t) + '</small></span><b>' + Object.keys(gr).map(function (k) { return Number(gr[k]) ? esc(Number(gr[k])) + " " + esc(String(k).toLowerCase()) : ""; }).filter(Boolean).join(", ") + '</b></div>'; }).join("") + '</div>';
      host.appendChild(h);
    }
    return;
  }
  var grid = el("div", "playgrid"), left = el("div"), right = el("div");
  gameBoard = boardWidget(chToFen(game.s), { flip: game.color < 0, interactive: true, onMove: function (m) { heroPlays(m); } });
  left.appendChild(gameBoard);
  var fb = el("div", "panel tight"); fb.id = "pFeed"; fb.style.marginTop = "12px"; left.appendChild(fb);
  var side = el("div", "panel"); side.id = "pSide"; right.appendChild(side);
  var mv = el("div", "panel"); mv.id = "pMoves"; mv.style.marginTop = "12px"; right.appendChild(mv);
  grid.appendChild(left); grid.appendChild(right); host.appendChild(grid);
  drawPlaySide(); drawPlayFeed(null);
  if (!game.over && game.s.side !== game.color) engineTurn();
}
/* on a phone the board starts below the fold: bring it up under the top bar */
function showBoard() {
  var r = gameBoard.getBoundingClientRect(), nav = $("nav").getBoundingClientRect(), end = nav.top > innerHeight / 2 ? nav.top : innerHeight, top = document.querySelector(".top"), bar = getComputedStyle(top).position === "sticky" ? top.offsetHeight : 0;
  if (r.top < bar || r.bottom > end) window.scrollTo(0, window.scrollY + r.top - bar - 10);
}
function heroPlays(m) {
  if (!game || game.over || gameThinking || game.s.side !== game.color) return;
  var j = chHeroMove(game, m, 4);
  gameBoard.set(chToFen(game.s), { last: [chName(m.from), chName(m.to)] });
  drawPlayFeed(j); drawPlaySide();
  if (game.over) { finishGame(); return; }
  engineTurn();
}
function engineTurn() {
  /* one reply at a time: a redraw while the engine thinks restarts its turn, where a second timer would play the hero's move */
  clearTimeout(gameTimer); gameThinking = true;
  gameTimer = setTimeout(function () {
    gameThinking = false;
    if (!game || game.over || game.s.side === game.color) return;
    var mv = chEngineMove(game);
    if (mv) gameBoard.set(chToFen(game.s), { last: [chName(mv.from), chName(mv.to)] });
    drawPlaySide();
    if (game.over) finishGame();
  }, 250);
}
function drawPlayFeed(j) {
  var f = $("pFeed"); if (!f) return;
  if (!j) { f.innerHTML = '<div class="ph"><h3>Coach</h3><span>' + (game.s.side === game.color ? "your move" : "engine thinking") + '</span></div><p class="pnote">' + (game.moves.length ? "Play on." : "Checks, captures, threats, for both sides, before every move.") + '</p>'; return; }
  f.innerHTML = '<div class="ph"><h3>Coach</h3><span class="tag ' + (j.grade === "Best" ? "green" : j.grade === "Good" ? "" : j.grade === "Inaccuracy" ? "gold" : "red") + '">' + j.grade + '</span></div>' +
    '<p class="pnote">' + (j.grade === "Best" ? "That is the engine's choice too." : "The engine prefers <b>" + esc(j.bestSan) + "</b>" + (j.loss ? ": your move gives up about " + (j.loss / 100).toFixed(1) + " pawns (" + Math.round(j.drop * 100) + " points of winning chance)." : ".")) + '</p>';
}
function drawPlaySide() {
  var s = $("pSide"), m = $("pMoves"); if (!s || !game) return;
  var acc = chAccuracy(game), L = CH_LEVELS_ENGINE[game.level - 1], st = chStatus(game.s, game.keys);
  s.innerHTML = '<div class="ph"><h3>Game</h3><span>level ' + game.level + ' · ' + esc(L.name) + '</span></div>' +
    '<div class="stats"><div class="stat"><b>' + game.n + '</b><span>your moves</span></div><div class="stat"><b class="' + (acc && acc.accuracy >= 85 ? "hi" : acc && acc.accuracy >= 65 ? "mid" : "lo") + '">' + (acc ? Math.round(acc.accuracy) + "%" : "–") + '</b><span>accuracy</span></div><div class="stat"><b>' + (acc ? Math.round(acc.acpl) : "–") + '</b><span>avg cp loss</span></div></div>' +
    '<div class="gradebar">' + ["Best", "Good", "Inaccuracy", "Mistake", "Blunder"].map(function (k) { return '<i class="' + k + '" style="flex:' + (game.grades[k] || 0) + '" title="' + k + ': ' + game.grades[k] + '"></i>'; }).join("") + '</div>' +
    '<p class="pnote">' + (game.over ? "Game over: " + (game.result === "win" ? "you won" : game.result === "loss" ? "you lost" : "a draw") + " (" + game.over + ")." : st === "check" ? "Check!" : (game.s.side === game.color ? "Your move." : "Engine to move.")) + '</p>';
  var row = el("div", "row"); row.style.marginTop = "8px";
  if (!game.over) row.appendChild(btn("Resign", "ghost sm", function () { game.over = "resigned"; game.result = "loss"; finishGame(); }));
  else row.appendChild(btn("New game", "go sm", function () { game = null; drawPlay($("applyHost")); }));
  row.appendChild(btn("Flip board", "ghost sm", function () { if (gameBoard) gameBoard.setFlip(!gameBoard.flipped); }));
  s.appendChild(row);
  var ms = game.moves, html = "";
  for (var i = 0; i < ms.length; i += 2) { html += '<span class="mn">' + (i / 2 + 1) + '.</span>' + mvHtml(ms[i]) + (ms[i + 1] ? mvHtml(ms[i + 1]) : ""); }
  m.innerHTML = '<div class="ph"><h3>Moves</h3><span>your moves coloured by grade</span></div><div class="moves">' + (html || "<span class='mn'>no moves yet</span>") + '</div>';
  m.querySelector(".moves").scrollTop = 1e6;
}
function mvHtml(m) { return '<span class="mv ' + (m.grade || "") + '" title="' + (m.grade ? m.grade + (m.best && m.grade !== "Best" ? ", best " + m.best : "") : "") + '">' + esc(m.san) + '</span>'; }
function finishGame() {
  if (!game) return;
  HUB.chess = HUB.chess || chlNew();
  chlAddGame(HUB.chess, game, Date.now());
  var acc = chAccuracy(game), xp = Math.round((acc ? acc.accuracy : 50) / 5) + (game.result === "win" ? 30 : game.result === "draw" ? 10 : 0);
  gmGain("chess", xp, game.result === "win" ? "Won the game" : game.result === "draw" ? "A draw" : "Game played");
  /* a game cut short says nothing about how long a game takes */
  var secs = clockApply("chess", "play", "game", game.n >= 10 ? applyBase("chess", "play") : 0);
  logDay("chess", secs || Math.max(60, game.n * 20), 0, 0);
  if (game.n >= 5) applyRecord("chess", "play", acc ? acc.accuracy / 100 : 0.5);
  saveSoon(); gmCheckTrophies(); drawPlaySide();
  toast("<b>Game over.</b> " + (game.result === "win" ? "You won." : game.result === "loss" ? "You lost." : "A draw.") + " Accuracy " + (acc ? Math.round(acc.accuracy) + "%" : "–") + ". Your level is updated.", "goal");
}

/* ---- tactics rush: ten rated puzzles, the tactics rating moves ---- */
function startRush() {
  var pool = ["chess:chmate1", "chess:chfork", "chess:chline", "chess:chbest", "chess:chbackrank", "chess:chmate2", "chess:chfork", "chess:chline", "chess:chmate1", "chess:chbest"];
  sess = { kind: "rush", course: "chess", pool: pool, ctx: { last: null, retry: [], idle: 1 }, n: 0, ok: 0, secs: 0, cap: 10, from: {}, seq: pool.slice() };
  cp = null; location.hash = "#/drill";
}
