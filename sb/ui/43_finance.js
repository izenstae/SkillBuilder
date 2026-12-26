/* ============================================================
   UI 4g: Finances, at #/finances/<page>: your money in a company's
   statements. The rules are in sb/finance.js; Portfolio (43_folio.js)
   is one of its pages. Every line opens to who it was, and every one
   of those to its entries.
   Dollar amounts are left out of the page until they are asked for
   (folioShow, shared with Portfolio), and go again on leaving.
   Percentages always show. Files are read here and sent nowhere.
   ============================================================ */
var finP = { k: "m", n: 0 }, finFile = null, finOpenRow = "", finFind = "", finMore = 60, finEdit = "", finUndo = null, finSkip = 0;
var FIN_PAGES = [["", "Overview"], ["income", "Income statement"], ["cash", "Cash and cards"], ["balance", "Balance sheet"], ["budget", "Budget"], ["entries", "Entries"], ["portfolio", "Portfolio"]];
var FIN_COL = { rev: "f-cash", need: "f-stock", want: "f-fund", below: "f-other", flow: "f-btc" };
window.addEventListener("hashchange", function () { if (location.hash.indexOf("#/finances") !== 0) { finFile = null; finOpenRow = finFind = finEdit = ""; finUndo = null; finSkip = 0; finMore = 60; finP = { k: "m", n: 0 }; } });

/* ---- everything the pages draw from, worked out once a draw ---- */
function finCtx() {
  var t = todayKey(), L = fnLines(LIFE.lines), T = fnList(LIFE.txns), V = foList(LIFE.holds).length ? folioView() : null, B = fnSheet(LIFE.accts, T, V ? V.total : null), U = fnUsual(T, L, t), reps = fnRepeats(T, L, t), pay = fnPayday(T, L, t);
  return { start: fnStart(LIFE.budget, t), t: t, L: L, T: T, V: V, B: B, U: U, reps: reps, pay: pay, free: fnFree(B, reps, pay, t), G: fnBudget(LIFE.budget, T, L, t) };
}
function finAny() { return fnList(LIFE.txns).length > 0 || fnAccts(LIFE.accts).length > 0; }
function finPct(x) { return x > 0 && x < .5 ? "under 1%" : Math.round(x) + "%"; }
/* to the dollar, where cents would only be in the way */
function finWhole(v, sign) { return folioAmt(Math.round(v), sign).replace(/\.00$/, ""); }
function finUp(now, was) { if (!(was > 0) || !(now >= 0)) return now > 0 && !was ? "new" : ""; var p = Math.round(100 * (now / was - 1)); return p === 0 ? "same" : (p > 0 ? "▲ " : "▼ ") + (Math.abs(p) > 999 ? "over 999" : Math.abs(p)) + "%"; }
function finMonth(k, long) { return plKeyDate(k).toLocaleDateString(undefined, long ? { month: "long", year: "numeric" } : { month: "short" }); }
function finMon(k) { return plKeyDate(k).toLocaleDateString(undefined, { month: "short", year: "numeric" }); }
function finSpanName(S) { var y = S.from.slice(0, 4); return finP.k === "y" ? y : finP.k === "q" ? "Q" + (Math.floor((+S.from.slice(5, 7) - 1) / 3) + 1) + " " + y : finMonth(S.from, true); }
function finLast(k) { var d = lifeDay(k); return d === "today" || d === "yesterday" || d === "tomorrow" ? d : worldDate(k); }
function finSaveAll(part, recs) { var now = Date.now(); recs.forEach(function (r) { LIFE[part][r.id] = Object.assign({}, LIFE[part][r.id], r, { at: now }); }); lifeSave(); }

/* each month's balance sheet is kept as it was last seen, for its history. Once a day is enough */
function finBook(X) {
  if (lifeHold || !X.B.any || X.V && X.V.bare) return; var k = X.t.slice(0, 7), was = LIFE.books[k]; if (was && was.day === X.t) return;
  LIFE.books[k] = { day: X.t, cash: fnRound(X.B.cash), inv: fnRound(X.B.inv), own: fnRound(X.B.own), owed: X.B.owed, at: Date.now() }; lifeSave();
}
/* entries saved without a line get one when the app has learned their store since, and a card payment is money between your own accounts. A line you chose is left alone */
function finPair() {
  if (!LIFE || lifeHold) return; var T = fnList(LIFE.txns), L = fnLines(LIFE.lines), chose = function (t) { var p = LIFE.payees[fnPayee(t.n)]; return p && !p.del && L[p.c]; }, ids = {}, k = {}, g; fnAccts(LIFE.accts).forEach(function (a) { k[a.id] = a.k; });
  T.forEach(function (t) { if (!L[t.c] && t.src === "file" && k[t.a] && (g = fnGuess(t.n, "", t.v, k[t.a], LIFE.payees, L))) ids[t.id] = g; });
  fnPairs(T.map(function (t) { return ids[t.id] ? Object.assign({}, t, { c: ids[t.id] }) : t; }), LIFE.accts).fix.forEach(function (id) { if (!chose(LIFE.txns[id])) ids[id] = "move"; });
  var list = Object.keys(ids); if (list.length) finSaveAll("txns", list.map(function (id) { return { id: id, c: ids[id], g: chose(LIFE.txns[id]) ? 0 : 1 }; }));
}
/* a card's or a loan's next payment is a real deadline on the Tasks page, so it reaches the front page and the phone's reminders.
   Its id comes from the account and the day, and its time is the oldest there is, so one ticked on another device stays ticked */
function finBills() {
  if (!LIFE || lifeHold) return; var t = todayKey(), T = fnList(LIFE.txns), did = false, live = {};
  fnAccts(LIFE.accts).forEach(function (a) {
    if (a.k !== "card" && a.k !== "loan" || !a.dd) return; var k = fnDue(a.dd, t), id = "pay:" + a.id + ":" + k; live[a.id] = a.dd;
    if (!LIFE.todos[id] && !(fnBal(a, T) === 0 && a.k === "card")) { LIFE.todos[id] = { id: id, text: "Pay the " + a.n + (/card|loan/i.test(a.n) ? "" : a.k === "card" ? " card" : " loan"), due: k, by: true, done: "", at: 1 }; did = true; }
  });
  Object.keys(LIFE.todos).forEach(function (id) {
    if (id.indexOf("pay:") !== 0) return; var o = LIFE.todos[id], p = id.split(":"), a = LIFE.accts[p[1]]; if (o.done || o.del) return;
    if (!live[p[1]] || fnDue(live[p[1]], p[2]) !== p[2]) { LIFE.todos[id] = Object.assign({}, o, { del: true, at: Date.now() }); did = true; }
    else if (fnPaid(T, a, p[2])) { LIFE.todos[id] = Object.assign({}, o, { done: t, at: Date.now() }); did = true; }
  });
  if (did) lifeSave();
}
function finPays() { return lfList(LIFE, "todos").filter(function (o) { return o.id.indexOf("pay:") === 0; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; }); }

/* ---- the page ---- */
function drawFinances(box, sub, id, who) {
  finPair();
  if (sub === "line" && (fnLines(LIFE.lines)[id] || id === FN_NONE)) { drawFinLine(box, id, who); finPrices(); return; }
  if (!FIN_PAGES.some(function (x) { return x[0] === sub; })) sub = "";
  finBills(); var X = finCtx(), any = finAny(); finBook(X);
  /* a new month has nothing in it yet: look at the one before until it does */
  var S0 = fnSpan("m", 0, X.t), back = !fnIn(X.T, S0.from, X.t).length && X.T.length ? -1 : 0, sp = fnSpan("m", back, X.t), M = fnState(fnIn(X.T, sp.from, sp.to), X.L), when = finMonth(sp.from) + (back ? "" : " so far");
  var early = M.n > 0 && fnEarly(X.start, M, X.U), left = fnIn(X.T, sp.from, sp.to).filter(function (t) { return fnLineOf(t, X.L) === FN_NONE; }), open = left.length && left.reduce(function (a, t) { return a + Math.abs(t.v); }, 0) > .15 * (M.rev + M.cost), prov = left.length ? " " + plural(left.length, "entry", "entries") + (left.length === 1 ? " has" : " have") + " no line yet, so this can still change." : "";
  var tone = !sub && M.n && !early && !open ? M.net < 0 ? "low" : "high" : "", before = early ? fnState(fnIn(X.T, sp.pfrom, sp.pto), X.L).cost : 0, vs = finUp(M.cost, before), head = {
    "": [!any ? "Finances" : !M.n ? "Your books are open" : early ? "Your spending" : open ? "Still sorting" : M.net > 0 ? "In the black" : M.net < 0 ? "In the red" : "Breaking even", !any ? "Your money, kept the way a company keeps its books: where it comes from, where it goes, and what is left." : !M.n ? "Bring in a bank file to see where the money goes." : early ? when + ": " + folioAmt(M.cost) + " spent" + (!before ? "." : vs === "same" ? ", the same as in " + finMonth(sp.pfrom) + "." : ", " + vs.replace("▲ ", "up ").replace("▼ ", "down ") + " on " + (back ? "" : "the same days of ") + finMonth(sp.pfrom) + ".") + (fnFamily(M) > 0 ? " Family sent " + folioAmt(fnFamily(M)) + "." : "") + (X.start ? " There is no paycheck to set it against until " + finLast(X.start) + "." : "") + prov : when + ": " + (M.rev > 0 ? M.net >= 0 ? "you kept " + finPct(100 * M.net / M.rev) + " of what came in." : "you spent " + finPct(100 * M.cost / M.rev) + " of what came in." : "money out, and none in yet.") + prov],
    income: ["Income statement", "What came in, what each part of life cost, and what was left. Open any line to see who it was."],
    cash: ["Cash and cards", "What you can spend, what the cards are owed, and when each one is due."],
    balance: ["Balance sheet", "Everything you own, less everything you owe."],
    budget: ["Budget", X.G.plan ? "Day " + X.G.day + " of " + X.G.days + ". " + finPct(100 * X.G.v / X.G.plan) + " of the month's budget is used." : "What each line gets in a month, against what it took."],
    entries: ["Entries", X.T.length ? plural(X.T.length, "entry", "entries") + ", back to " + plKeyDate(X.T[X.T.length - 1].d).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) + "." : "Every dollar in and out. Bring in a file, or type one."],
    portfolio: ["Portfolio", "What you hold, at the latest prices. Amounts stay hidden until you ask for them."]
  }[sub];
  box.innerHTML = '<div class="vhead hhead ' + tone + '"><div><h1>' + head[0] + "</h1><p>" + head[1] + "</p></div></div>";
  if (sub !== "portfolio" && any) box.firstChild.appendChild(finEye());
  var nav = el("nav", "subnav"); nav.setAttribute("aria-label", "Finances"); nav.innerHTML = FIN_PAGES.map(function (x) { return '<a href="#/finances' + (x[0] ? "/" + x[0] : "") + '"' + (x[0] === sub ? ' aria-current="page"' : "") + ">" + x[1] + "</a>"; }).join(""); box.appendChild(nav);
  if (lifeHold) box.appendChild(el("p", "empty", "The saved finances on this device could not be read. Nothing is written over them. <a href='#/sync'>Sync or restore a backup</a>."));
  if (sub === "portfolio") { drawFolio(box); worldFetch(); return; }
  if (sub === "income") drawFinIncome(box, X); else if (sub === "cash") drawFinCash(box, X); else if (sub === "balance") drawFinBalance(box, X); else if (sub === "budget") drawFinBudget(box, X); else if (sub === "entries") drawFinEntries(box, X); else drawFinHome(box, X, M, sp, back, any, early);
  finPrices();
}
/* the portfolio's prices move the balance sheet: draw again once they change */
function finPrices() { var was = JSON.stringify([FOLIO.q, FOLIO.btc]); folioFetch().then(function () { if (view === "finances" && !folioOn() && !lifeEditing() && !finFile && JSON.stringify([FOLIO.q, FOLIO.btc]) !== was) lifeRedraw(); }); }
function finEye() { var b = btn(folioShow ? "Hide amounts" : "Show amounts", "", function () { folioShow = !folioShow; lifeRedraw("folioshow"); }); b.id = "folioshow"; b.classList.add("feye"); b.setAttribute("aria-pressed", folioShow); return b; }
function finPanel(title, side, note) { var p = el("section", "panel fpan", '<div class="sech2"><h3>' + title + "</h3>" + (side ? "<span>" + side + "</span>" : "") + "</div>"); if (note) p.appendChild(el("p", "pnote", note)); return p; }
function finLink(href, text, cls) { var a = el("a", "act " + (cls || ""), text); a.href = href; return a; }
/* a list of lines or payees, each with its share as a bar: [{ href, n, v, sub }] of a whole */
function finShares(list, whole, col) {
  var d = el("div", "fshares"), top = Math.max.apply(null, list.map(function (r) { return Math.abs(r.v); }).concat(.01));
  list.forEach(function (r) { var a = el(r.href ? "a" : "div", "fshare", "<span><b>" + esc(r.n) + "</b><small>" + (r.sub || "") + '</small></span><span class="fsb"><i class="' + (r.col || col) + '" style="width:' + (100 * Math.max(0, r.v) / top).toFixed(1) + '%"></i></span><span class="fsv"><b>' + (whole > 0 ? finPct(100 * r.v / whole) : "") + "</b><small>" + folioAmt(r.v) + "</small></span>"); if (r.href) a.href = r.href; d.appendChild(a); }); return d;
}
/* months side by side: money in and money out, or one line alone. The pointer, a finger or the arrow keys read a month off it */
function finBars(M, name, get, say, cls) {
  var V = M.map(function (m) { return get(m.S || m); }), max = Math.max.apply(null, [].concat.apply([], V).concat(.01)), f = el("div", "fbars"), read = el("p", "wread"), g = el("div", "fb"), last = M.length - 1, cur = last;
  V.forEach(function (v, i) { g.appendChild(el("div", "", '<span>' + v.map(function (x, j) { return '<i class="' + cls[j] + '" style="height:' + (100 * Math.max(0, x) / max).toFixed(1) + '%"></i>'; }).join("") + "</span><small>" + (M.length > 8 && i % 2 !== last % 2 ? "" : finMonth(M[i].k)) + "</small>")); });
  function at(i) { cur = i; Array.prototype.forEach.call(g.children, function (c, n) { c.classList.toggle("on", n === i); }); read.innerHTML = say(M[i].S || M[i]) + " " + finMonth(M[i].k, true) + (i === last ? " so far" : ""); }
  g.tabIndex = 0; g.setAttribute("role", "img"); at(last); g.setAttribute("aria-label", name + ", " + M.length + " months. " + read.textContent.replace(/••••/g, "amount hidden"));
  g.onpointermove = g.onpointerdown = function (e) { var b = g.getBoundingClientRect(); at(Math.max(0, Math.min(last, Math.floor(M.length * (e.clientX - b.left) / b.width)))); }; g.onpointerleave = g.onblur = function () { at(last); };
  g.onkeydown = function (e) { var d = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0; if (!d) return; e.preventDefault(); at(Math.max(0, Math.min(last, cur + d))); };
  f.appendChild(read); f.appendChild(g); return f;
}
function finSpanBar(box, X) {
  var S = fnSpan(finP.k, finP.n, X.t), d = el("div", "fspan"), c = el("div", "chips"), oldest = X.T.length ? X.T[X.T.length - 1].d : X.t;
  [["m", "Month"], ["q", "Quarter"], ["y", "Year"]].forEach(function (k) { var b = el("button", "chip", k[1]); b.type = "button"; b.id = "fsp" + k[0]; b.setAttribute("aria-pressed", finP.k === k[0]); b.onclick = function () { finP = { k: k[0], n: 0 }; lifeRedraw(b.id); }; c.appendChild(b); });
  var step = function (t, label, n, off) { var b = el("button", "fstep", t); b.type = "button"; b.id = n < 0 ? "fsprev" : "fsnext"; b.setAttribute("aria-label", label); b.disabled = off; b.onclick = function () { finP.n += n; lifeRedraw(b.id); }; return b; };
  var w = el("div", "fwhen"); w.appendChild(step("‹", "Earlier", -1, S.from <= oldest)); w.appendChild(el("b", "", finSpanName(S) + (S.now ? " so far" : ""))); w.appendChild(step("›", "Later", 1, finP.n >= 0)); d.appendChild(w); d.appendChild(c); box.appendChild(d); return S;
}
function finVs(S) { return S.now && S.pto < fnAdd(S.from, -1) ? "the same days of the " + { m: "month", q: "quarter", y: "year" }[finP.k] + " before" : "the " + { m: "month", q: "quarter", y: "year" }[finP.k] + " before"; }

/* ============================================================ OVERVIEW ============================================================ */
function drawFinHome(box, X, M, sp, back, any, early) {
  if (!any) { drawFinStart(box); return; }
  var R = fnRatios(M, X.B, X.U), k = el("div", "fkpis"), tile = function (cls, href, name, big, sub) { var a = el("a", "fkpi " + cls, "<span>" + name + "</span><b>" + big + "</b><small>" + sub + "</small>"); a.href = href; k.appendChild(a); };
  tile("k1", "#/finances/cash", "Cash you can use", X.free ? finWhole(X.free.free) : "–", X.free ? "after cards and bills, until " + finLast(X.free.till) : "Add your bank balance to see it");
  if (early) tile("k2", "#/finances/income", "Spent", finWhole(M.cost), finMonth(sp.from) + (back ? "" : " so far") + ", in " + plural(M.n, "entry", "entries")); else tile("k2", "#/finances/income", "Net income", finWhole(M.net, true), finMonth(sp.from) + (back ? "" : " so far") + (R.margin == null ? "" : ", " + (R.margin < 0 ? "−" : "") + finPct(Math.abs(R.margin)) + " of revenue"));
  tile("k3", "#/finances/balance", "Net worth", X.B.any ? finWhole(X.B.equity) : "–", X.B.any ? R.debt ? finPct(R.debt) + " of what you own is owed" : "what you own, with nothing owed" : "Add what you own and owe");
  if (X.start) tile("k4", "#/finances/budget", "On your own", finLast(X.start), plural(fnDiff(X.t, X.start), "day") + " until the bills and the pay are yours"); else if (early && !(LIFE.budget._own && !LIFE.budget._own.del)) tile("k4", "#/finances/budget", "On your own", "When?", "Set the day you begin to pay your own bills"); else tile("k4", "#/finances/balance", "Runway", R.runway == null ? "–" : R.runway > 60 ? "5 years +" : R.runway.toFixed(1) + (R.runway.toFixed(1) === "1.0" ? " month" : " months"), R.runway == null ? "Needs a balance and a full month" : "how long your cash covers a usual month");
  box.appendChild(k);
  var A = fnAdvice({ later: early, S: M, B: X.B, G: X.G, R: R, U: X.U, none: X.T.filter(function (t) { return fnLineOf(t, X.L) === FN_NONE; }).length, blind: finBlind(X) }).filter(function (a) { return !(early && a.id === "surplus"); });
  if (A.length) { var L = el("div", "hadv"); A.forEach(function (a) { var w = finSay(a, X), s = el("section", a.tone, "<h3>" + w[0] + "</h3><p>" + w[1] + "</p>"); if (w[2]) s.appendChild(finLink(w[2], w[3])); L.appendChild(s); }); box.appendChild(L); }
  if (M.n) {
    var was = fnState(fnIn(X.T, sp.pfrom, sp.pto), X.L), g = el("div", "fcols"), up = function (s, r) { var o = was.secs[s].filter(function (x) { return x.id === r.id; })[0], w = was.n ? finUp(r.v, o ? o.v : 0) : ""; return w && w !== "same" && w !== "new" ? w + " on " + finMonth(sp.pfrom) : w === "new" ? "none in " + finMonth(sp.pfrom) : ""; };
    var rows = function (secs) { return [].concat.apply([], secs.map(function (s) { return M.secs[s].map(function (r) { return { href: "#/finances/line/" + r.id, n: r.n, v: r.v, sub: up(s, r), col: FIN_COL[s] }; }); })).sort(function (a, b) { return b.v - a.v; }); };
    var inn = finPanel("Income streams", folioAmt(M.rev)), out = finPanel("Where it went", folioAmt(M.cost)), i = rows(["rev"]), o = rows(["need", "want", "below"]);
    inn.appendChild(i.length ? finShares(i, M.rev, "f-cash") : el("p", "pnote", "Nothing came in yet.")); out.appendChild(o.length ? finShares(o, M.cost, "f-fund") : el("p", "pnote", "Nothing spent yet."));
    if (o.length) out.appendChild(el("p", "pnote", '<span class="hkey"><span><i class="f-stock"></i>Essentials</span><span><i class="f-fund"></i>Running costs</span>' + (M.secs.below.length ? '<span><i class="f-other"></i>Interest, fees and taxes</span>' : "") + "</span>")); var right = el("div", "wside"); right.appendChild(inn); g.appendChild(out); g.appendChild(right); box.appendChild(g);
    var ms = fnMonths(X.T, X.L, X.t, 12), first = ms.findIndex(function (m) { return m.S.n; }); ms = ms.slice(Math.max(0, Math.min(first, 9)));
    var p = finPanel("Month by month", '<span class="hkey"><span><i class="f-cash"></i>in</span><span><i class="f-fund"></i>out</span></span>'); p.appendChild(finBars(ms, "Money in and out", function (S) { return [S.rev, S.cost]; }, function (S) { return "<b>" + folioAmt(S.rev) + "</b> in, <b>" + folioAmt(S.cost) + "</b> out" + (S.rev > S.cost / 4 ? ", " + (S.net >= 0 ? "kept " + finPct(100 * S.net / S.rev) : "spent " + finPct(100 * S.cost / S.rev)) : "") + ","; }, ["f-cash", "f-fund"])); right.appendChild(p);
  }
  var r = el("div", "row"); r.appendChild(finLink("#/finances/entries", "Add or import entries", "go")); r.appendChild(finLink("#/finances/budget", X.G.plan ? "Budget" : "Set a budget", "ghost")); box.appendChild(r);
}
/* a card was paid from the bank over a week ago and its own side never came, so what it was spent on is missing */
function finBlind(X) { var from = fnAdd(X.t, -62), to = fnAdd(X.t, -7); return fnPairs(X.T, LIFE.accts).alone.some(function (t) { return t.d >= from && t.d <= to; }); }
function finSay(a, X) {
  var r = a.r, line = r && "#/finances/line/" + r.id;
  return {
    card: ["Your cards are owed more than your bank holds", "Pay these before anything new goes on a card. Interest on a card costs more than almost anything you could earn elsewhere.", "#/finances/cash", "See the cards"],
    over: r && [esc(r.n) + " is over budget", "It has used " + finPct(100 * r.v / r.plan) + " of its month with " + plural(X.G.days - X.G.day, "day") + " to go. Take it from another line, or raise the budget if this is what it really costs.", line, "See what it was"],
    loss: ["More went out than came in", "A company can run at a loss for a while if it planned to. If this month was not planned, the largest running cost is the place to look.", "#/finances/income", "Find where"],
    blind: ["A card's spending is missing", "Your bank shows a card being paid, but that card's own entries are not here. The payment is not counted as a cost, so bring the card's entries in to see what it bought.", "#/finances/entries", "Add the card"],
    sort: [a.n === 1 ? "One entry has no line" : a.n + " entries have no line", "They are grouped by store, the largest first. One tap settles every visit, and the small ones can go in one go.", "#/finances/entries", "Sort them"],
    runway: ["Build the reserve first", "Your cash covers " + (a.v || 0).toFixed(1) + " months of your usual spending. Three to six is the common advice before putting more into investments.", "#/finances/cash", "See your cash"],
    pace: r && [esc(r.n) + " is running ahead", "At this pace it ends the month at " + finPct(100 * r.proj / r.plan) + " of its budget.", line, "See what it was"],
    budget: ["Give every line a budget", "There is a full month to go by now, so it can be filled in from what you usually spend.", "#/finances/budget", "Set the budget"],
    surplus: ["There is money left to put to work", "This month is in profit and your reserve is in place. Decide where the rest goes: savings, debt or investments.", "#/finances/cash", "See your cash"],
    steady: ["Nothing needs you", "Costs are inside the plan. Look again when the next file is in."]
  }[a.id];
}
function drawFinStart(box) {
  var g = el("div", "wcols"); finImport(g); var s = el("div", "wside"), p = finPanel("What you get");
  p.appendChild(el("ul", "fgets", "<li><b>Income statement</b>Income streams such as your job and dividends, then every cost: rent, gym, groceries, entertainment.</li><li><b>Cash and cards</b>What you can really spend, and a deadline for each card before it is due.</li><li><b>Balance sheet</b>What you own, less what you owe, with your portfolio in it.</li><li><b>Budget</b>A plan for each line, and a warning before it runs over.</li>")); s.appendChild(p);
  var q = finPanel("Prefer to type?", "", "Add an entry by hand, or start from your balances."), r = el("div", "row"); r.style.marginTop = "12px"; r.appendChild(finLink("#/finances/entries", "Type an entry", "ghost")); r.appendChild(finLink("#/finances/balance", "Add a balance", "ghost")); q.appendChild(r); s.appendChild(q); g.appendChild(s); box.appendChild(g); finPrivacy(box, false);
}

/* ============================================================ INCOME STATEMENT ============================================================ */
function drawFinIncome(box, X) {
  var S = finSpanBar(box, X), A = fnState(fnIn(X.T, S.from, S.to), X.L), P = fnState(fnIn(X.T, S.pfrom, S.pto), X.L);
  if (!A.n) { box.appendChild(el("div", "empty", X.T.length ? "Nothing in this " + { m: "month", q: "quarter", y: "year" }[finP.k] + "." : 'No entries yet. <a href="#/finances/entries">Bring in a bank file</a> or type one.')); return; }
  var lo = Math.min(0, A.gross, A.op, A.net), hi = Math.max(A.rev, A.gross, A.op, A.net, .01), at = function (a, b) { a = Math.max(lo, Math.min(hi, a)); b = Math.max(lo, Math.min(hi, b)); return "left:" + (100 * (Math.min(a, b) - lo) / (hi - lo)).toFixed(2) + "%;width:" + Math.max(.6, 100 * Math.abs(b - a) / (hi - lo)).toFixed(2) + "%"; };
  var p = el("section", "panel fstate"), pct = function (v) { return A.rev > A.cost / 4 ? (v < 0 ? "−" : "") + finPct(100 * Math.abs(v) / A.rev) : ""; };
  p.innerHTML = '<div class="frow0" aria-hidden="true"><span></span><span></span><span>Amount</span><span>Of revenue</span><span>Change</span></div>';
  var row = function (cls, n, v, was, bar, href, note) { var r = el(href ? "a" : "div", "frow1 " + cls, "<span class=\"fn\"><b>" + n + "</b>" + (note ? "<small>" + note + "</small>" : "") + '</span><span class="fw">' + (bar || "") + '</span><span class="fa">' + folioAmt(v) + '</span><span class="fp">' + pct(v) + '</span><span class="fd">' + (P.n ? finUp(v, was) : "") + "</span>"); if (href) r.href = href; p.appendChild(r); };
  var sec = function (s, name, a, b, note) { if (!A.secs[s].length) return; row("sec", name, A[s], P[s], '<i class="' + FIN_COL[s] + '" style="' + at(a, b) + '"></i>', "", note); A.secs[s].forEach(function (r) { var o = P.secs[s].filter(function (x) { return x.id === r.id; })[0]; row("item", esc(r.n), r.v, o ? o.v : 0, '<i class="soft ' + FIN_COL[s] + '" style="' + at(0, Math.max(0, r.v)) + '"></i>', "#/finances/line/" + r.id); }); };
  var res = function (name, v, was, note, big) { row("res" + (big ? " net" : ""), name, v, was, '<i class="' + (v < 0 ? "neg" : "ink") + '" style="' + at(0, v) + '"></i>', "", note); };
  sec("rev", "Revenue", 0, A.rev); if (!A.secs.rev.length) row("sec", "Revenue", 0, P.rev);
  sec("need", "Essentials", A.gross, A.rev, "what it takes to run your life"); res("Gross profit", A.gross, P.gross, "left after essentials");
  sec("want", "Running costs", A.op, A.gross, "what you choose to spend"); res("Operating profit", A.op, P.op, "left from day to day");
  sec("below", "Interest, fees and taxes", A.net, A.op); res("Net income", A.net, P.net, A.net < 0 ? fnEarly(X.start, A, X.U) ? "what your cash or your family covered" : "you spent more than came in" : "yours to keep, save or invest", true);
  box.appendChild(p); box.appendChild(el("p", "pnote", (P.n ? "Change is against " + finVs(S) + ". " : "") + "Charges on a card count once, on the day you made them. Paying the card from your bank, moving money between your accounts and moving it into investments are not costs: they are in the <a href=\"#/finances/cash\">cash flow</a>."));
  if (A.secs.flow.length) { var f = finPanel("Moved, not spent"); f.style.marginTop = "18px"; f.appendChild(finShares(A.secs.flow.map(function (r) { return { href: "#/finances/line/" + r.id, n: r.n, v: Math.abs(r.v), sub: r.id === "move" && Math.abs(r.v) > 1 ? "one side of these is in an account that is not here" : plural(r.k, "time") }; }).sort(function (a, b) { return b.v - a.v; }), 0, "f-btc")); box.appendChild(f); }
  box.appendChild(finLines(X));
}
/* renaming and adding lines */
function finLines(X) {
  var d = el("details", "panel help flines"), L = X.L; d.appendChild(el("summary", "", "Rename or add lines")); d.style.marginTop = "18px"; if (finEdit === "lines") d.open = true; d.ontoggle = function () { finEdit = d.open ? "lines" : ""; };
  FN_SECS.slice(0, 4).forEach(function (s) {
    d.appendChild(el("h4", "", s[1])); var w = el("div", "flnames");
    fnBySec(L, s[0]).forEach(function (l) { var i = lifeInput(l.n, l.n, 40), c = el("div", "fline1"); i.setAttribute("aria-label", "Name of " + l.n); i.onchange = function () { var v = i.value.trim(); if (!v) { i.value = l.n; return; } lifePut("lines", l.id, { n: v, s: l.s, del: false }); toast("<b>Renamed</b> to " + esc(v) + ".", "goal"); }; c.appendChild(i); if (l.own) c.appendChild(finSure("×", "tdel", "Its entries go back to Not sorted. Press again", function () { lifePut("lines", l.id, { del: true }); lifeRedraw(); }, "Remove " + l.n)); w.appendChild(c); });
    var f = el("form", "fline1"), n = lifeInput(s[0] === "rev" ? "Another income stream" : "Another line", "", 40), b = btn("Add", "sm", null); n.id = "fnew" + s[0]; n.setAttribute("aria-label", "Add a line to " + s[1]); b.type = "submit"; f.appendChild(n); f.appendChild(b); f.onsubmit = function (e) { e.preventDefault(); var v = n.value.trim(); if (!v) { n.focus(); return; } if (Object.keys(L).some(function (k) { return L[k].n.toLowerCase() === v.toLowerCase(); })) { toast("There is a line with that name already.", ""); return; } lifePut("lines", "l" + lifeId(), { n: v, s: s[0] }); lifeRedraw("fnew" + s[0]); }; w.appendChild(f); d.appendChild(w);
  }); return d;
}
/* a button that asks once before it does it */
function finSure(label, cls, ask, fn, aria) { var x = el("button", cls, label); x.type = "button"; if (aria) x.setAttribute("aria-label", aria); x.onclick = function () { if (!x.dataset.armed) { x.dataset.armed = "1"; if (cls === "tdel") { x.classList.add("armed"); x.setAttribute("aria-label", ask); toast(ask + ".", ""); } else x.textContent = ask; return; } fn(); }; return x; }

/* one line, or one payee in it: its months, who it went to, and every entry */
function drawFinLine(box, id, who) {
  var X = finCtx(), l = X.L[id] || { id: FN_NONE, n: "Not sorted yet", s: "want" }, flow = l.s === "flow", sg = l.s === "rev" || flow ? 1 : -1, all = X.T.filter(function (t) { return fnLineOf(t, X.L) === id; }), key = ""; try { key = who ? decodeURIComponent(who) : ""; } catch (e) {}
  if (key) all = all.filter(function (t) { return fnPayee(t.n) === key; }); var name = key ? fnTitle(key) : l.n, plan = !key && fnPlan(LIFE.budget[id], X.t), sum = function (T) { return fnRound(T.reduce(function (a, t) { return a + (id === FN_NONE ? Math.abs(t.v) : sg * t.v); }, 0)); };
  box.innerHTML = '<div class="crumbs"><a href="#/finances">Finances</a><span>›</span><a href="#/finances/income">Income statement</a><span>›</span>' + (key ? '<a href="#/finances/line/' + id + '">' + esc(l.n) + "</a><span>›</span>" : "") + esc(name) + '</div><div class="vhead hhead"><div><h1>' + esc(name) + "</h1><p></p></div></div>"; box.querySelector(".hhead").appendChild(finEye());
  if (!all.length) { box.querySelector(".vhead p").textContent = "No entries here."; return; }
  var ms = [], M = fnMonths([], X.L, X.t, 12); M.forEach(function (m, i) { var to = i < 11 ? fnAdd(M[i + 1].k, -1) : X.t, T = fnIn(all, m.k, to); ms.push({ k: m.k, v: sum(T), n: T.length }); }); ms = ms.slice(Math.max(0, Math.min(9, M.findIndex(function (m) { return m.k.slice(0, 7) >= X.T[X.T.length - 1].d.slice(0, 7); }))));
  var full = fnFull(X.T, X.t), us = full.length ? sum(fnIn(all, full[full.length - 1][0], full[0][1])) / full.length : null;
  box.querySelector(".vhead p").innerHTML = (us == null ? plural(all.length, "entry", "entries") + " so far." : "A usual month: " + folioAmt(us) + (X.U && !flow && (sg > 0 ? X.U.rev : X.U.cost) > 0 && id !== FN_NONE ? ", " + finPct(100 * us / (sg > 0 ? X.U.rev : X.U.cost)) + " of what " + (sg > 0 ? "comes in" : "you spend") : "") + ".") + (plan ? " Budget: " + folioAmt(plan) + "." : "");
  var col = FIN_COL[l.s], b = finPanel("Month by month"); b.appendChild(finBars(ms, name, function (m) { return [Math.abs(m.v)]; }, function (m) { return "<b>" + folioAmt(m.v) + "</b> in " + plural(m.n, "entry", "entries") + ","; }, [col])); box.appendChild(b);
  var S = finSpanBar(box, X), T = fnIn(all, S.from, S.to), tot = sum(T);
  if (!T.length) box.appendChild(el("div", "empty", "Nothing in " + finSpanName(S) + ". Step back, or look at the year.")); else {
    if (!key) { var W = fnWho(T), w = finPanel(sg > 0 ? "Where it came from" : "Where it went", plural(W.length, l.s === "rev" ? "source" : "place")); w.appendChild(finShares(W.slice(0, 25).map(function (r) { return { href: "#/finances/line/" + id + "/" + encodeURIComponent(r.key), n: r.n, v: id === FN_NONE || flow ? Math.abs(r.v) : sg * r.v, sub: plural(r.k, "time") + ", last " + finLast(r.last) }; }), id === FN_NONE ? T.reduce(function (a, t) { return a + Math.abs(t.v); }, 0) : Math.abs(tot), col)); box.appendChild(w); }
    var e = finPanel("Entries", folioAmt(tot) + " in " + finSpanName(S)); finRows(e, T, X); box.appendChild(e);
  }
}

/* ============================================================ CASH AND CARDS ============================================================ */
function drawFinCash(box, X) {
  var F = X.free, cards = X.B.rows.filter(function (r) { return r.a.k === "card" || r.a.k === "loan"; }), g = el("div", "wcols"), left = el("div", "wside"), side = el("div", "wside");
  if (F) {
    var h = el("section", "ffree", "<span>Cash you can use</span><b>" + folioAmt(F.free) + "</b><small>" + (F.pay ? "until money next comes in, around " + finLast(F.till) : "for the next 30 days") + "</small>"), base = Math.max(F.cash, F.card + F.bills, .01), bar = function (v, c) { return v > 0 ? '<i class="' + c + '" style="flex-grow:' + (v / base).toFixed(4) + '"></i>' : ""; };
    h.appendChild(el("div", "ffbar", bar(F.card, "a") + bar(F.bills, "b") + bar(Math.max(0, F.free), "c"))).setAttribute("aria-hidden", "true");
    h.appendChild(el("dl", "", "<div><dt>In the bank, from " + finLast(F.day) + "</dt><dd>" + folioAmt(F.cash) + '</dd></div><div><dt><i class="a"></i>Owed on cards</dt><dd>' + folioAmt(-F.card) + '</dd></div><div><dt><i class="b"></i>Due before then</dt><dd>' + folioAmt(-F.bills) + '</dd></div><div><dt><i class="c"></i>Free to use</dt><dd>' + folioAmt(F.free) + "</dd></div>"));
    var stale = fnDiff(F.day, X.t); if (stale > 10) h.appendChild(el("p", "", "That bank balance is " + stale + " days old. A newer file or balance makes this true again.")); left.appendChild(h);
  } else { var n = finPanel("Cash you can use", "", "Add what your bank account holds, and this shows what is left after your cards and the bills that are coming."); n.appendChild(finLink("#/finances/balance", "Add your bank balance", "go")); left.appendChild(n); }
  var c = finPanel("Cards and loans", cards.length ? folioAmt(X.B.owed) + " owed" : ""), pays = finPays(); if (!cards.length) c.appendChild(el("p", "pnote", "Add each card with the day it is due. You then get a deadline on your Tasks page and, if reminders are on, on your phone."));
  cards.forEach(function (r) {
    var a = r.a, P = pays.filter(function (o) { return o.id.split(":")[1] === a.id && !(o.done && o.due < X.t); })[0], d = el("div", "fcard"), late = P && !P.done && P.due < X.t;
    d.innerHTML = "<div><b>" + esc(a.n) + '</b><small class="' + (late ? "late" : "") + '">' + (P ? P.done ? "Payment made for " + finLast(P.due) : (late ? "Was due " : "Due ") + finLast(P.due) : a.dd ? "Nothing to pay before " + finLast(fnDue(a.dd, X.t)) : "No due day set") + '</small></div><em>' + (r.v == null ? "no balance" : folioAmt(r.v)) + "</em>";
    if (P) { var tk = lifeTick(P.done, P.text, function () { lifePut("todos", P.id, { done: P.done ? "" : todayKey() }); setTimeout(lifeRedraw, P.done ? 0 : 420); }); d.insertBefore(tk, d.firstChild); if (P.done) d.classList.add("done"); }
    var s = lifeSelect([["", "Due day"]].concat(Array.from({ length: 31 }, function (_, i) { return [String(i + 1), "Due on the " + finNth(i + 1)]; })), a.dd ? String(a.dd) : ""); s.id = "fdd" + a.id; s.setAttribute("aria-label", "Day of the month " + a.n + " is due"); s.onchange = function () { lifePut("accts", a.id, { dd: +s.value || 0 }); s.blur(); finBills(); lifeRedraw(s.id); }; d.appendChild(s); c.appendChild(d);
  });
  c.appendChild(finLink("#/finances/balance", cards.length ? "Update a balance or add a card" : "Add a card", cards.length ? "ghost sm" : "go")); left.appendChild(c); g.appendChild(left);
  var b = finPanel("Comes back every month", X.reps.length ? folioAmt(X.reps.reduce(function (a, r) { return a + r.v; }, 0)) : ""); if (!X.reps.length) b.appendChild(el("p", "pnote", "Rent, subscriptions and other bills show here once they have come twice, a month apart."));
  X.reps.forEach(function (r) { var a = el("a", "frep", "<span><b>" + esc(r.n) + "</b><small>" + (r.next < X.t ? "expected " : "next ") + finLast(r.next) + "</small></span><em>" + folioAmt(r.v) + "</em>"); a.href = "#/finances/line/" + r.c + "/" + encodeURIComponent(r.key); b.appendChild(a); }); side.appendChild(b); finRewards(side, X); g.appendChild(side); box.appendChild(g);
  if (!X.T.length) return; box.appendChild(el("h3", "sech", "Cash flow statement")); var S = finSpanBar(box, X), A = fnState(fnIn(X.T, S.from, S.to), X.L), p = el("section", "panel"), t = el("div", "fflow");
  [["Operating", "what living and earning left", A.net], ["Investing", "moved into investments, or back", A.invest], ["Financing", "borrowed, less debt paid back", A.fin], ["Change in cash", "", A.cash]].forEach(function (r, i) { t.appendChild(el("div", i === 3 ? "tot" : "", "<span><b>" + r[0] + "</b><small>" + r[1] + "</small></span><em>" + (r[2] > 0 ? '<i class="fup" aria-hidden="true">▲</i> ' : r[2] < 0 ? '<i class="fdn" aria-hidden="true">▼</i> ' : "") + folioAmt(r[2], true) + "</em>")); });
  p.appendChild(t); p.appendChild(el("p", "pnote", "Cash here is your bank accounts less what the cards are owed, so a card charge counts when you make it and paying the card changes nothing.")); box.appendChild(p);
}
function finNth(n) { return n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"); }
/* rewards paid in Bitcoin: income in dollars, that went straight into the portfolio */
function finRewards(box, X) {
  if (gemOn()) { var M = gemMonth(), g = finPanel("Bitcoin rewards", M.length ? folioAmt(M.reduce(function (a, t) { return a + t.v; }, 0)) + " this month" : "", GEM.err ? esc(gemSay(GEM.err)) : "These come in by themselves from Gemini, at what they were worth when you got them. They count as income and as an investment, not as cash."); g.appendChild(finLink(GEM.err ? "#/finances/portfolio" : "#/finances/line/rewards", GEM.err ? "Fix the connection" : "See each one", "ghost sm")); box.appendChild(g); return; }
  var p = finPanel("Bitcoin rewards", "", "For a card that pays you in Bitcoin, not dollars. It counts as income at what it was worth, and as an investment, not as cash."), f = el("form", "fform"), q = lifeInput("0.0001", "", 20), v = lifeInput("Filled in from the price", "", 16), n = el("p", "pnote"), b = btn("Add rewards", "", null), had = el("label", "fcheck", '<input type="checkbox" id="fbhad"> My Bitcoin total in Portfolio already includes it'), px = (folioBtc() || {}).v;
  q.inputMode = v.inputMode = "decimal"; b.type = "submit"; n.setAttribute("role", "status"); q.oninput = function () { var x = foNum(q.value); if (x > 0 && px && !v.dataset.own) v.value = (x * px).toFixed(2); }; v.oninput = function () { v.dataset.own = v.value ? "1" : ""; };
  f.appendChild(lifeField("fbq", "Bitcoin earned", q)); f.appendChild(lifeField("fbv", "Worth, in dollars", v)); p.appendChild(f); p.appendChild(had); f.id = "fbform"; p.appendChild(b); b.setAttribute("form", "fbform"); p.appendChild(n); p.appendChild(el("p", "pnote", "Rewards that land at Gemini can <a href='#/finances/portfolio'>come in by themselves</a>."));
  f.onsubmit = function (e) {
    e.preventDefault(); var x = foNum(q.value), d = foNum(v.value); if (!(x > 0) || x > 100) { n.textContent = "Enter the Bitcoin you earned, such as 0.0001."; q.focus(); return; } if (!(d > 0)) { n.textContent = "Enter what it was worth in dollars."; v.focus(); return; }
    var add = !$("fbhad").checked, id = lifeId(), now = Date.now(); LIFE.txns[id] = { id: id, d: todayKey(), n: "Bitcoin card rewards", v: fnRound(d), a: "", c: "rewards", src: "hand", t: now, btc: x, held: add, at: now }; if (add) finBtc(x, d); lifeSave(); toast("<b>Rewards added.</b>" + (add ? " Your Bitcoin in Portfolio went up too." : ""), "goal"); document.activeElement.blur(); lifeRedraw();
  }; box.appendChild(p);
}
function finBtc(q, cost) { var id = foId(FOLIO_HAND, "btc"), h = LIFE.holds[id], on = h && !h.del, n = +((on ? h.q : 0) + q).toFixed(8); LIFE.holds[id] = { id: id, acct: FOLIO_HAND, sym: "BTC", name: "Bitcoin", kind: "btc", q: Math.max(0, n), cost: on && h.cost == null ? null : Math.max(0, (on ? h.cost : 0) + cost), src: "hand", at: Date.now(), del: n <= 0 }; }

/* ============================================================ BALANCE SHEET ============================================================ */
function drawFinBalance(box, X) {
  var B = X.B, g = el("div", "wcols"), left = el("div", "wside"), side = el("div", "wside");
  if (B.any) {
    var p = finPanel("What you own, and who has a claim on it"), top = Math.max(B.assets, B.owed, .01), col = function (name, tot, parts) { return "<div><div class=\"fstack\" style=\"height:" + (100 * Math.max(.02, parts.reduce(function (a, x) { return a + Math.max(0, x[1]); }, 0) / top)).toFixed(1) + '%">' + parts.filter(function (x) { return x[1] > 0; }).map(function (x) { return '<i class="' + x[2] + '" style="flex-grow:' + (x[1] / top).toFixed(4) + '"></i>'; }).join("") + "</div><b>" + name + "</b><small>" + folioAmt(tot) + "</small></div>"; };
    var A = [["Cash", B.cash, "f-cash", "#/finances/cash"], ["Investments", B.inv, "f-stock", "#/finances/portfolio"], ["Other things you own", B.own, "f-other"]], D = [["Cards", B.card, "f-fund", "#/finances/cash"], ["Loans", B.loan, "f-btc", "#/finances/cash"], ["Net worth", B.equity, "fink"]];
    p.appendChild(el("div", "ftwo", '<div class="fcolumns" aria-hidden="true">' + col("Owned", B.assets, A) + col("Claims", B.assets, D) + "</div>" + '<div class="fclaims">' + [["You own", B.assets, A], ["Claimed by", null, D]].map(function (s) { return "<h4>" + s[0] + "<span>" + (s[1] == null ? "" : folioAmt(s[1])) + "</span></h4>" + s[2].filter(function (x) { return x[1] || x[0] === "Net worth"; }).map(function (x) { var t = '<i class="' + x[2] + '"></i><span>' + x[0] + "</span><em>" + (B.assets > 0 ? finPct(100 * Math.abs(x[1]) / B.assets) + " · " : "") + folioAmt(x[1]) + "</em>"; return x[3] ? '<a href="' + x[3] + '">' + t + "</a>" : "<div>" + t + "</div>"; }).join(""); }).join("") + "</div>"));
    if (B.equity < 0) p.appendChild(el("p", "pnote", "You owe more than you own. That is common with student loans: watch that the gap gets smaller.")); if (B.bare) p.appendChild(el("p", "pnote", plural(B.bare, "account") + " without a balance " + (B.bare === 1 ? "is" : "are") + " left out.")); if (X.V && X.V.bare) p.appendChild(el("p", "pnote", plural(X.V.bare, "holding") + " without a price " + (X.V.bare === 1 ? "is" : "are") + " left out."));
    left.appendChild(p); var K = Object.keys(LIFE.books).filter(function (k) { return !LIFE.books[k].del; }).sort(), h = K.map(function (k) { var b = LIFE.books[k]; return [k + "-01", fnRound(lfNum(b.cash) + lfNum(b.inv) + lfNum(b.own) - lfNum(b.owed))]; });
    if (h.length > 1) { var q = finPanel("Net worth over time", "month by month"); h[h.length - 1][1] = B.equity; q.appendChild(worldChart(h, { name: "Net worth", fmt: function (v) { return folioShow ? foMoney(v).replace(/\.\d\d$/, "") : "••••"; }, when: finMon, least: 1 })); finBridge(q, X, K, h); left.appendChild(q); }
  }
  left.appendChild(finAccts(X)); g.appendChild(left);
  var S = X.U ? fnState(fnIn(X.T, fnFull(X.T, X.t).slice(-1)[0][0], fnFull(X.T, X.t)[0][1]), X.L) : fnState(fnIn(X.T, fnSpan("m", 0, X.t).from, X.t), X.L), R = fnRatios(S, B, X.U), r = finPanel("The ratios a lender asks for", X.U ? "usual month" : "this month"), one = function (n, v, say) { return "<div><b>" + (v == null ? "–" : v) + "</b><span><strong>" + n + "</strong>" + say + "</span></div>"; }, sg = function (x) { return x == null ? null : (x < 0 ? "−" : "") + finPct(Math.abs(x)); };
  var early = fnEarly(X.start, S, X.U); r.appendChild(el("div", "fratios", (early ? "" : one("Profit margin", sg(R.margin), "The part of your income you keep. A person calls it a savings rate; 20% is a common aim.") + one("Fixed costs", sg(R.fixed), "The part of income that goes to essentials. Under half leaves room to move.")) + (early ? "" : one("Runway", R.runway == null ? null : R.runway > 60 ? "60+" : R.runway.toFixed(1), "Months your cash would cover if nothing came in. Three to six is the common advice.")) + one("Current ratio", R.quick == null ? null : R.quick.toFixed(1), "Cash for each dollar the cards are owed. Under 1 means you cannot clear them today.") + one("Debt to assets", sg(R.debt), "How much of what you own is owed to someone else."))); if (early) r.appendChild(el("p", "pnote", "Margin, fixed costs and runway begin once you have a paycheck and pay your own bills" + (X.start ? ", on " + finLast(X.start) : "") + ".")); side.appendChild(r); g.appendChild(side); box.appendChild(g);
}
/* why net worth moved since last month: earned, or everything else */
function finBridge(p, X, K, h) {
  var a = LIFE.books[K[K.length - 2]], from = a.day, d = h[h.length - 1][1] - h[h.length - 2][1], e = fnState(fnIn(X.T, fnAdd(from, 1), X.t), X.L).net, rest = fnRound(d - e);
  p.appendChild(el("p", "pnote", "Since " + worldDate(from) + ": " + folioAmt(d, true) + ". You " + (e < 0 ? "spent more than you earned by " : "kept ") + folioAmt(Math.abs(e)) + "; the other " + folioAmt(rest, true) + " is prices moving and anything that is not in your entries."));
}
function finAccts(X) {
  var p = finPanel("Accounts", X.B.rows.length ? "" : "", X.B.rows.length || fnAccts(LIFE.accts).length ? "" : "Your bank account, cards and loans. Your investments come from Portfolio by themselves.");
  fnAccts(LIFE.accts).forEach(function (a) {
    var v = fnBal(a, X.T), k = FN_KINDS.filter(function (x) { return x[0] === a.k; })[0], on = finEdit === "a:" + a.id, d = el("div", "facc"), h = el("button", "fhead2", "<span><b>" + esc(a.n) + "</b><small>" + k[1].replace(/ \(.*/, "") + (a.bal == null ? "" : ", balance from " + finLast(a.day)) + "</small></span><em>" + (a.k === "invest" ? "in Portfolio" : v == null ? "no balance" : folioAmt(v)) + "</em>"); h.type = "button"; h.id = "fac" + a.id; h.setAttribute("aria-expanded", on); h.onclick = function () { finEdit = on ? "" : "a:" + a.id; if (!on) folioShow = true; lifeRedraw(h.id); }; d.appendChild(h); if (on) d.appendChild(finAcctForm(a, v)); p.appendChild(d);
  });
  if (finEdit === "a:new") p.appendChild(finAcctForm(null)); else { var b = btn("Add an account", fnAccts(LIFE.accts).length ? "ghost" : "go", function () { finEdit = "a:new"; folioShow = true; lifeRedraw("fan"); }); b.style.marginTop = "14px"; p.appendChild(b); } return p;
}
function finAcctForm(a, v) {
  var f = el("form", "fform"), n = lifeInput("Everyday checking", a ? a.n : "", 40), k = lifeSelect(FN_KINDS, a ? a.k : "cash"), b = lifeInput("0.00", a && v != null ? v.toFixed(2) : "", 16), dd = lifeSelect([["", "Not set"]].concat(Array.from({ length: 31 }, function (_, i) { return [String(i + 1), "The " + finNth(i + 1)]; })), a && a.dd ? String(a.dd) : ""), s = btn("Save", "go", null), note = el("p", "pnote"), fb = lifeField("fab", "", b), fd = lifeField("fad", "Payment due each month on", dd); b.inputMode = "decimal"; s.type = "submit"; note.setAttribute("role", "status");
  var show = function () { fb.hidden = k.value === "invest"; fb.querySelector("label").textContent = k.value === "card" || k.value === "loan" ? "Owed on it now" : k.value === "own" ? "What it is worth" : "In it now"; fd.hidden = k.value !== "card" && k.value !== "loan"; }; k.onchange = show;
  f.appendChild(lifeField("fan", "Name", n)); f.appendChild(lifeField("fak", "What it is", k)); f.appendChild(fb); f.appendChild(fd); show(); var r = el("div", "row"); r.appendChild(s); r.appendChild(btn("Cancel", "ghost", function () { finEdit = ""; lifeRedraw(); }));
  if (a) r.appendChild(finSure("Remove", "act danger", "Its entries go too. Press again", function () { finSaveAll("txns", fnList(LIFE.txns).filter(function (t) { return t.a === a.id; }).map(function (t) { return { id: t.id, del: true, all: true }; })); lifePut("accts", a.id, { del: true }); finEdit = ""; finBills(); lifeRedraw(); })); r.className = "row fwide"; f.appendChild(r); note.className = "pnote fwide"; f.appendChild(note);
  f.onsubmit = function (e) {
    e.preventDefault(); var nm = foAcct(n.value.trim()), x = foNum(b.value); if (!n.value.trim()) { n.focus(); return; } if (fnAccts(LIFE.accts).some(function (o) { return o.n.toLowerCase() === nm.toLowerCase() && (!a || o.id !== a.id); })) { note.textContent = "Another account has that name."; n.focus(); return; } if (b.value.trim() && x == null) { note.textContent = "Enter the balance as a number, such as 250.00."; b.focus(); return; }
    var o = { n: nm, k: k.value, dd: fd.hidden ? 0 : +dd.value || 0, del: false }; if (k.value === "invest" || x == null) { if (!a || x == null) o.bal = null; } else if (!a || v == null || Math.abs(x - v) > .004 || k.value !== a.k) { o.bal = x; o.day = todayKey(); o.t = Date.now(); }
    lifePut("accts", a ? a.id : fnAcctId(LIFE.accts, nm), o); finEdit = ""; finBills(); toast("<b>Saved:</b> " + esc(nm) + ".", "goal"); document.activeElement.blur(); lifeRedraw();
  }; return f;
}

/* ============================================================ BUDGET ============================================================ */
function drawFinBudget(box, X) {
  var G = X.G, on = finEdit === "budget" || !G.plan && !G.revPlan && finEdit !== "nobudget" && !X.T.length;
  if (on) { finBudgetForm(box, X); return; }
  finOwn(box, X); var costs = G.rows.filter(function (r) { return r.s !== "rev"; }), revs = G.rows.filter(function (r) { return r.s === "rev"; }), day = 100 * G.day / G.days;
  if (G.plan) {
    var h = el("section", "fpace" + (G.proj > G.plan * 1.02 ? " low" : ""), "<div><span>Used</span><b>" + finPct(100 * G.v / G.plan) + "</b><small>" + folioAmt(G.v) + " of " + folioAmt(G.plan) + "</small></div><div><span>Of the month gone</span><b>" + finPct(day) + "</b><small>day " + G.day + " of " + G.days + "</small></div><div><span>Heading for</span><b>" + finPct(100 * G.proj / G.plan) + "</b><small>" + (G.proj > G.plan ? "over by " + folioAmt(G.proj - G.plan) : folioAmt(G.plan - G.proj) + " to spare") + "</small></div>"); box.appendChild(h);
  }
  var put = function (name, list, side) {
    if (!list.length) return; var p = finPanel(name, side); list.sort(function (a, b) { return (b.plan != null) - (a.plan != null) || (b.plan || b.v) - (a.plan || a.v); }).forEach(function (r) {
      var rev = r.s === "rev", pc = r.plan ? 100 * r.v / r.plan : null, a = el("a", "fbud" + (r.over ? " over" : ""), "<span><b>" + esc(r.n) + "</b><small>" + (r.plan == null ? "no budget" : rev ? r.v >= r.plan ? "all in" : folioAmt(r.plan - r.v) + " to come" : r.over ? "over by " + folioAmt(r.v - r.plan) : folioAmt(r.plan - r.v) + " left" + (r.proj > r.plan * 1.1 ? ", heading for " + finPct(100 * r.proj / r.plan) : "")) + '</small></span><span class="fbb">' + (pc == null ? "" : '<i class="' + FIN_COL[r.s] + '" style="width:' + Math.max(0, Math.min(100, pc)).toFixed(1) + '%"></i>' + (rev ? "" : '<u style="left:' + day.toFixed(1) + '%"></u>')) + '</span><span class="fsv"><b>' + (pc == null ? "" : finPct(pc)) + "</b><small>" + folioAmt(r.v) + (r.plan == null ? "" : " of " + folioAmt(r.plan)) + "</small></span>"); a.href = "#/finances/line/" + r.id; p.appendChild(a);
    }); if (name === "Costs" && G.plan) p.appendChild(el("p", "pnote", "The mark on each bar is today. A bar past it is ahead of the month.")); box.appendChild(p);
  };
  put("Costs", costs, G.loose ? folioAmt(G.loose) + " outside the budget" : ""); put("Revenue", revs, ""); if (!G.rows.length) box.appendChild(el("div", "empty", "No budget and nothing spent this month."));
  var r = el("div", "row"); r.appendChild(btn(G.plan || G.revPlan ? "Change the budget" : "Set the budget", "go", function () { finEdit = "budget"; folioShow = true; lifeRedraw(); window.scrollTo(0, 0); })); box.appendChild(r);
  var bank = X.B.rows.some(function (x) { return x.v != null && (x.a.k === "cash" || x.a.k === "save"); }), H = fnAhead(LIFE.budget, X.L, X.t, bank ? X.B.cash - X.B.card : null, 12);
  if (H.any) {
    var p = finPanel("The year ahead", "if the budget holds"); p.style.marginTop = "18px"; if (bank && folioShow) p.appendChild(worldChart(H.rows.map(function (x) { return [x.k, x.end]; }), { name: "Cash at the end of each month", fmt: function (v) { return foMoney(v).replace(/\.\d\d$/, ""); }, when: finMon, least: 1, wide: true }));
    p.appendChild(el("div", "tbl-scroll", '<table class="tbl fahead"><thead><tr><th>Month</th><th>In</th><th>Out</th><th>Left</th>' + (bank ? "<th>Cash then</th>" : "") + "</tr></thead><tbody>" + H.rows.map(function (x) { return "<tr><td>" + finMon(x.k) + "</td><td>" + finWhole(x.rev) + "</td><td>" + finWhole(x.cost) + "</td><td>" + finWhole(x.net, true) + "</td>" + (bank ? "<td>" + finWhole(x.end) + "</td>" : "") + "</tr>"; }).join("") + "</tbody></table>"));
    var low = bank && H.rows.filter(function (x) { return x.end < 0; })[0]; if (low) p.appendChild(el("p", "pnote", "<b>Cash runs out in " + finMonth(low.k, true) + "</b> on this plan.")); p.appendChild(el("p", "pnote", "A new job or a new rent? In the budget, give that line the month it changes.")); box.appendChild(p);
  }
}
/* who pays the bills, and from when. Until that day nothing is measured against a paycheck, and the bills in the plan wait for it */
function finOwn(box, X) {
  var o = LIFE.budget._own, set = o && !o.del, on = finEdit === "own"; if (set && !X.start && !on) return; var p = finPanel(X.start && !on ? "On your own from " + finLast(X.start) : "Do you pay your own bills?", "", X.start && !on ? "Give your rent, bills and new pay a line in the budget with the month they begin. Until then they are not expected." : "If someone else does for now, say when that changes. Nothing is measured against a paycheck before that day.");
  if (X.start && !on) { var r0 = el("div", "row"); r0.appendChild(btn("Plan that month", "go", function () { finEdit = "budget"; folioShow = true; lifeRedraw(); window.scrollTo(0, 0); })); r0.appendChild(btn("Change the day", "ghost", function () { finEdit = "own"; lifeRedraw("fown"); })); r0.style.marginTop = "14px"; p.appendChild(r0); }
  else {
    var f = el("form", "fform"), d = el("input"), b = btn("Save the day", "go", null), y = btn("I pay them now", "ghost", function () { finEdit = "nobudget"; lifePut("budget", "_own", { from: X.t, del: false }); lifeRedraw(); }), r = el("div", "row fwide"); d.type = "date"; d.min = fnAdd(X.t, 1); d.value = X.start || ""; b.type = "submit"; f.appendChild(lifeField("fown", "I begin on", d)); r.appendChild(b); r.appendChild(y); f.appendChild(r);
    f.onsubmit = function (e) { e.preventDefault(); if (!/^\d{4}-\d\d-\d\d$/.test(d.value) || d.value <= X.t) { d.focus(); toast("Pick a day after today.", ""); return; } finEdit = "nobudget"; lifePut("budget", "_own", { from: d.value, del: false }); toast("<b>Saved.</b> Your own bills begin " + finLast(d.value) + ".", "goal"); document.activeElement.blur(); lifeRedraw(); }; p.appendChild(f);
  } p.style.marginBottom = "18px"; box.appendChild(p);
}
function finBudgetForm(box, X) {
  var f = el("form", "panel fbform"), inp = {}, U = X.U, t = X.t, months = []; for (var i = 1; i <= 14; i++) { var k = fnKey(+t.slice(0, 4), +t.slice(5, 7) - 1 + i, 1); months.push([k, finMonth(k, true)]); } var from = X.start && months.some(function (m) { return m[0] === X.start.slice(0, 7) + "-01"; }) ? X.start.slice(0, 7) + "-01" : "";
  f.innerHTML = '<div class="sech2"><h3>What each line gets in a month</h3></div><p class="pnote">Leave a line empty to only watch it. For a yearly cost, such as a card\'s fee, put in a twelfth.</p>' + (from ? '<p class="pnote"><b>From ' + finMonth(from, true) + ' you pay your own way.</b> Put the new pay, rent and bills in the second box of their line.</p>' : "");
  if (U) { var fill = btn("Fill the empty ones from " + (U.n === 1 ? "last month" : "my last " + U.n + " months"), "sm", function () { Object.keys(inp).forEach(function (id) { if (!inp[id].v.value.trim() && U.by[id] > 0) inp[id].v.value = Math.max(5, Math.round(U.by[id] / 5) * 5); }); add(); }); f.appendChild(fill); }
  FN_SECS.slice(0, 4).forEach(function (s) {
    f.appendChild(el("h4", "", s[1]));
    fnBySec(X.L, s[0]).forEach(function (l) {
      var b = LIFE.budget[l.id], cur = fnPlan(b, t), nx = b && !b.del && b.next && b.next.from > t ? b.next : null, v = lifeInput(U && U.by[l.id] > 0 ? "usually " + Math.round(U.by[l.id]) : "", cur == null ? "" : String(cur), 12), nv = lifeInput("New amount", nx ? String(nx.v) : "", 12), nf = lifeSelect(months, nx ? nx.from : from || months[0][0]), r = el("div", "fbrow"), m = el("div", "fbnext"), tg = el("button", "fblink", "Changes later"); v.id = "fb_" + l.id; v.inputMode = nv.inputMode = "decimal"; nv.setAttribute("aria-label", "New amount for " + l.n); nf.setAttribute("aria-label", "From which month for " + l.n); v.oninput = nv.oninput = add; tg.type = "button"; var opened = !!nx || !!from && (l.id === "job" || l.s === "need"); m.hidden = !opened; tg.hidden = opened; tg.setAttribute("aria-label", "Changes later: " + l.n); tg.onclick = function () { m.hidden = false; tg.hidden = true; nv.focus(); };
      var lb = el("label", "", esc(l.n)); lb.htmlFor = v.id; r.appendChild(lb); r.appendChild(v); r.appendChild(tg); m.appendChild(nv); m.appendChild(el("span", "", "from")); m.appendChild(nf); r.appendChild(m); f.appendChild(r); nf.onchange = add; inp[l.id] = { v: v, nv: nv, nf: nf, l: l };
    });
  });
  var tot = el("p", "fbtot"), note = el("p", "pnote"), row = el("div", "row"), ok = btn("Save the budget", "go", null); tot.setAttribute("role", "status"); note.setAttribute("role", "status"); ok.type = "submit"; row.appendChild(ok); row.appendChild(btn("Cancel", "ghost", function () { finEdit = "nobudget"; lifeRedraw(); }));
  function add() { var r = 0, c = 0; Object.keys(inp).forEach(function (id) { var v = foNum(inp[id].v.value) || 0; if (inp[id].l.s === "rev") r += v; else c += v; }); tot.innerHTML = "In <b>" + foMoney(r) + "</b>, out <b>" + foMoney(c) + "</b>, " + (r - c < 0 ? "short by" : "left") + " <b>" + foMoney(Math.abs(r - c)) + "</b> a month" + (from ? later() : ""); }
  function later() { var r = 0, c = 0; Object.keys(inp).forEach(function (id) { var I = inp[id], v = foNum(I.v.value) || 0; if (I.nv.value.trim() && !I.nv.parentNode.hidden && I.nf.value <= from) v = foNum(I.nv.value) || 0; if (I.l.s === "rev") r += v; else c += v; }); return "<br>From " + finMon(from) + ": in <b>" + foMoney(r) + "</b>, out <b>" + foMoney(c) + "</b>"; }
  add(); f.appendChild(tot); f.appendChild(row); f.appendChild(note);
  f.onsubmit = function (e) {
    e.preventDefault(); var out = [], bad = null; Object.keys(inp).forEach(function (id) {
      var I = inp[id], v = foNum(I.v.value), n = foNum(I.nv.value); if (I.v.value.trim() && !(v >= 0)) bad = bad || I.v; if (I.nv.value.trim() && !(n >= 0)) bad = bad || I.nv;
      var nx = I.nv.value.trim() && !I.nv.parentNode.hidden ? { v: n, from: I.nf.value } : null, was = LIFE.budget[id]; if (!v && !nx) { if (was && !was.del) out.push({ id: id, v: 0, next: null, del: true }); return; } out.push({ id: id, v: v || 0, next: nx, del: false });
    }); if (bad) { note.textContent = "Enter each amount as a number."; bad.focus(); return; }
    finSaveAll("budget", out); finEdit = "nobudget"; toast("<b>Budget saved.</b>", "goal"); document.activeElement.blur(); lifeRedraw(); window.scrollTo(0, 0);
  }; box.appendChild(f);
}

/* ============================================================ ENTRIES ============================================================ */
function finPick(X, val, none) { var s = el("select"); if (none) s.appendChild(new Option(none, "")); FN_SECS.forEach(function (c) { var g = document.createElement("optgroup"); g.label = c[1]; fnBySec(X.L, c[0]).forEach(function (l) { g.appendChild(new Option(l.n, l.id)); }); s.appendChild(g); }); s.value = val || ""; return s; }
/* a line for an entry: remembered for its payee, and given to that payee's other entries on the same line, unless only this one is meant */
function finSort(t, c, only) {
  var key = fnPayee(t.n), payWas = LIFE.payees[key], was = t.c || "", L = fnLines(LIFE.lines), list = only ? [t] : fnList(LIFE.txns).filter(function (x) { return fnPayee(x.n) === key && (L[x.c] ? x.c : "") === (L[was] ? was : ""); });
  if (!only) LIFE.payees[key] = { id: key, c: c, at: Date.now() }; finUndo = { say: fnTitle(key), key: only ? "" : key, had: only ? null : payWas, list: list.map(function (x) { return { id: x.id, c: x.c || "", g: x.g == null ? null : x.g, rest: x.rest || 0 }; }) };
  finSaveAll("txns", list.map(function (x) { return { id: x.id, c: c, g: 0, rest: 0 }; })); Array.prototype.forEach.call(document.querySelectorAll("#toasts .t-goal"), function (n) { n.remove(); }); toast("<b>" + esc(fnTitle(key)) + "</b> is now " + esc(L[c].n) + (list.length > 1 ? ", " + list.length + " entries" : "") + ".", "goal");
}
function finRows(p, T, X) {
  var month = "", names = {}; fnAccts(LIFE.accts).forEach(function (a) { names[a.id] = a.n; });
  T.slice(0, finMore).forEach(function (t) {
    var m = t.d.slice(0, 7); if (m !== month) { month = m; p.appendChild(el("h4", "fmon", finMonth(m + "-01", true))); }
    var on = finOpenRow === t.id, l = X.L[t.c], d = el("div", "fent" + (on ? " on" : "")), h = el("button", "", '<span class="fday">' + plKeyDate(t.d).toLocaleDateString(undefined, { day: "numeric" }) + "<small>" + plKeyDate(t.d).toLocaleDateString(undefined, { weekday: "short" }) + "</small></span><span><b>" + esc(t.n) + '</b><small><i class="' + (l ? FIN_COL[l.s] : "none") + '"></i>' + (l ? esc(l.n) + (l.id !== "move" && fnGuessed(t, LIFE.payees) ? ", guessed" : "") : "Not sorted yet") + "</small></span><em" + (t.v > 0 ? ' class="in"' : "") + ">" + folioAmt(t.v, true) + "</em>"); h.type = "button"; h.id = "fe" + t.id; h.setAttribute("aria-expanded", on); h.onclick = function () { finOpenRow = on ? "" : t.id; lifeRedraw(h.id); }; d.appendChild(h);
    if (on) {
      var e = el("div", "fedit"), s = finPick(X, l ? t.c : "", l ? "" : "Pick a line"), o = el("label", "fcheck", '<input type="checkbox" id="fonly"> Only this one'), r = el("div", "row"); s.onchange = function () { if (!s.value) return; finSort(t, s.value, $("fonly").checked); s.blur(); lifeRedraw(h.id); };
      e.appendChild(lifeField("fline", "Line", s)); e.appendChild(o); e.appendChild(el("p", "pnote", (names[t.a] ? "In " + esc(names[t.a]) + ". " : "") + (t.src === "file" ? "From a file." : t.src === "live" ? "From Gemini." : "Typed in.") + (t.btc ? " Paid as " + foQty(t.btc) + " Bitcoin." : "")));
      r.appendChild(finSure("Remove", "act danger sm", "Remove it? Press again", function () { if (t.btc && t.held) finBtc(-t.btc, -t.v); lifePut("txns", t.id, { del: true }); finOpenRow = ""; lifeRedraw(); })); e.appendChild(r); d.appendChild(e);
    } p.appendChild(d);
  });
  if (T.length > finMore) { var b = btn("Show more", "ghost", function () { finMore += 100; lifeRedraw(); }); b.style.marginTop = "14px"; p.appendChild(b); }
}
/* stores without a line, the largest first: one tap on a line settles every visit, and what is small can go in one go */
var FIN_QUICK = { out: ["eat", "groc", "shop", "fun", "trans"], in: ["family", "job", "other", "move"] }, FIN_FRIEND = [["family", ""], ["misc", "Paid me back"], ["job", ""], ["other", ""]];
function finNeeds(box, X, none) {
  var sent = function (t) { return t.v > 0 && FN_P2P.test(t.n.toLowerCase()); }, S = fnWho(none.filter(sent)), all = none; none = none.filter(function (t) { return !sent(t); });
  var loose = fnLoose(X.T, LIFE.accts, LIFE.payees), W = fnWho(none), Z = fnWho(loose), rest = X.T.filter(function (t) { return t.rest; }); if (!W.length && !Z.length && !S.length && !rest.length && !finUndo) return;
  var whole = W.reduce(function (a, w) { return a + Math.abs(w.v); }, 0) || 1, n = 8, at = finSkip < W.length ? finSkip : 0, show = W.slice(at, at + n), p = finPanel(S.length ? "Who sent you money?" : W.length ? "Needs a line" : Z.length ? "Whose money was this?" : "All sorted", S.length ? plural(S.length, "sender") : W.length ? plural(W.length, "place") : "", S.length ? "One choice for each sender. Money from family is income. A friend who paid you back lowers what you spent." : W.length ? "Largest first. One tap settles every visit to a place, now and in later files." + (W.length > n ? " These " + show.length + " hold " + finPct(100 * show.reduce(function (a, w) { return a + Math.abs(w.v); }, 0) / whole) + " of the money that is not sorted." : "") : ""); p.classList.add("fsortp"); p.style.marginBottom = "18px"; p.id = "fneeds";
  if (finUndo) { var u = btn("Undo: " + finUndo.say, "ghost sm", finBack); u.id = "fundo"; u.style.marginTop = "10px"; p.appendChild(u); }
  var row = function (w, t, i, quick) {
    var r = el("div", "fsrt", "<span><b>" + esc(w.n) + "</b><small>" + (fnTitle(fnPlain(t.n)) === w.n ? "" : esc(t.n) + "<br>") + plural(w.k, "time") + ", " + folioAmt(w.v, true) + "</small></span>"), c = el("div", "chips"), s = finPick(X, "", "Another line"), pick = function (id) { finSort(t, id); lifeRedraw(document.querySelector("#fsort" + i) ? "fsort" + i : "fundo"); }; s.id = "fsort" + i; s.setAttribute("aria-label", "Line for " + w.n);
    (quick || FIN_QUICK[w.v > 0 ? "in" : "out"].map(function (id) { return [id, ""]; })).forEach(function (q) { var id = q[0], say = q[1] || X.L[id].n, b = el("button", "chip", esc(say)); b.type = "button"; b.setAttribute("aria-label", w.n + ": " + say); b.onclick = function () { pick(id); }; c.appendChild(b); }); s.onchange = function () { if (s.value) { s.blur(); pick(s.value); } }; c.appendChild(s); r.appendChild(c); p.appendChild(r);
  };
  S.slice(0, 12).forEach(function (w, i) { row(w, all.filter(function (x) { return sent(x) && fnPayee(x.n) === w.key; })[0], "s" + i, FIN_FRIEND); });
  if (S.length && W.length) { p.appendChild(el("h4", "fmon", "Needs a line")); p.appendChild(el("p", "pnote", plural(W.length, "place") + ", largest first. One tap settles every visit, now and in later files.")); }
  show.forEach(function (w, i) { row(w, none.filter(function (x) { return fnPayee(x.n) === w.key; })[0], i); });
  if (W.length) {
    var b = el("div", "row"), T = none; b.style.marginTop = "14px"; if (W.length > n) b.appendChild(btn(at + n < W.length ? "Skip these" : "Back to the largest", "ghost", function () { finSkip = at + n < W.length ? at + n : 0; lifeRedraw("fneeds"); }));
    b.appendChild(finSure("Put all " + (W.length === 1 ? "of it" : W.length) + " in " + esc(X.L.misc.n), "act", plural(T.length, "entry", "entries") + " at once? Press again", function () { finSaveAll("txns", T.map(function (t) { return { id: t.id, c: t.v < 0 ? "misc" : "other", rest: 1 }; })); finUndo = null; finSkip = 0; toast("<b>" + plural(T.length, "entry", "entries") + " sorted.</b> You can take that back here.", "goal"); lifeRedraw("frest"); })); p.appendChild(b);
    p.appendChild(el("p", "pnote", "Once the large ones are done, the last button puts the small ones away: money out in " + esc(X.L.misc.n) + ", money in in " + esc(X.L.other.n) + "."));
    var P = W.filter(function (w) { return !FN_P2P.test(w.key); }).map(function (w) { return w.n; }); if (P.length > 8) { var d = el("details", "help"), ta = el("textarea"), cp = btn("Copy the names", "sm", function () { ta.select(); (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).then(function () { cp.textContent = "Copied"; }, function () { cp.textContent = "Press copy on your keyboard"; }); }); d.appendChild(el("summary", "", "See only the names")); d.appendChild(el("p", "pnote", "No amounts, dates or people you paid. Read it over before you give it to anyone.")); ta.readOnly = true; ta.rows = 6; ta.value = P.join("\n"); ta.setAttribute("aria-label", "Names without a line"); ta.style.margin = "10px 0"; d.appendChild(ta); d.appendChild(cp); p.appendChild(d); }
  }
  if (Z.length) { if (W.length) p.appendChild(el("h4", "fmon", "Whose money was this?")); p.appendChild(el("p", "pnote", "These transfers came from an account that is not here. They count as your own money moving, not as income. If they are from family, say so.")); Z.slice(0, 6).forEach(function (w, i) { row(w, loose.filter(function (x) { return fnPayee(x.n) === w.key; })[0], "z" + i); }); }
  if (rest.length) { var q = btn("Take back the " + plural(rest.length, "entry", "entries") + " sorted in one go", "ghost sm", function () { finSaveAll("txns", rest.map(function (t) { return { id: t.id, c: "", rest: 0 }; })); lifeRedraw("fneeds"); }); q.id = "frest"; q.style.marginTop = "14px"; p.appendChild(q); }
  box.appendChild(p);
}
/* the last choice, taken back */
function finBack() { var u = finUndo; if (!u) return; finUndo = null; finSaveAll("txns", u.list); if (u.key) { LIFE.payees[u.key] = u.had ? Object.assign({}, u.had, { at: Date.now() }) : { id: u.key, del: true, at: Date.now() }; lifeSave(); } lifeRedraw("fsort0"); }
/* what the app sorted by itself, by store, to look over. Changing one is remembered like any other choice */
function finGuesses(box, X) {
  var G = X.T.filter(function (t) { return X.L[t.c] && t.c !== "move" && fnGuessed(t, LIFE.payees); }); if (!G.length) return; var W = fnWho(G), d = el("details", "panel help fguess"), top = W.slice(0, finMore > 60 ? 400 : 25); d.style.marginTop = "18px"; d.open = finEdit === "guess"; d.ontoggle = function () { if (d.open) finEdit = "guess"; else if (finEdit === "guess") finEdit = ""; };
  d.appendChild(el("summary", "", "Check what was sorted for you: " + plural(G.length, "entry", "entries") + ", " + plural(W.length, "place"))); d.appendChild(el("p", "pnote", "Largest first. Change a line here and every visit follows. A line you picked yourself is never in this list."));
  top.forEach(function (w, i) { var t = G.filter(function (x) { return fnPayee(x.n) === w.key; })[0], r = el("div", "fsrt", "<span><b>" + esc(w.n) + "</b><small>" + plural(w.k, "time") + ", " + folioAmt(w.v, true) + "</small></span>"), s = finPick(X, t.c); s.id = "fgs" + i; s.setAttribute("aria-label", "Line for " + w.n); s.onchange = function () { finSort(t, s.value); s.blur(); lifeRedraw("fgs" + i); }; r.appendChild(s); d.appendChild(r); });
  var b = el("div", "row"); b.style.marginTop = "14px"; b.appendChild(btn("These are right", "", function () { var k = {}; top.forEach(function (w) { k[w.key] = 1; }); finSaveAll("txns", G.filter(function (t) { return k[fnPayee(t.n)]; }).map(function (t) { return { id: t.id, g: 0 }; })); toast("<b>Checked.</b>", "goal"); lifeRedraw(); })); if (W.length > top.length) b.appendChild(btn("Show all " + W.length, "ghost", function () { finMore = 160; lifeRedraw(); })); d.appendChild(b); box.appendChild(d);
}
function drawFinEntries(box, X) {
  var g = el("div", "wcols"), left = el("div", "wside"), side = el("div", "wside"), none = X.T.filter(function (t) { return fnLineOf(t, X.L) === FN_NONE; });
  if (finFile) { finImport(left); g.appendChild(left); g.classList.add("fone"); box.appendChild(g); return; }
  finNeeds(box, X, none); finTyped(left, X); finImport(side); g.appendChild(left); g.appendChild(side); box.appendChild(g);
  finGuesses(box, X);
  if (X.T.length) {
    var e = finPanel("All entries"), q = lifeInput("Find a store, a line or an amount", finFind, 40), hold = el("div"); q.id = "ffind"; q.setAttribute("aria-label", "Find entries"); e.style.marginTop = "18px";
    var list = function () { var w = finFind.toLowerCase().trim(); hold.innerHTML = ""; var T = !w ? X.T : X.T.filter(function (t) { return t.n.toLowerCase().indexOf(w) >= 0 || (X.L[t.c] ? X.L[t.c].n : "not sorted yet").toLowerCase().indexOf(w) >= 0 || Math.abs(t.v).toFixed(2).indexOf(w.replace(/[$,]/g, "")) === 0; }); if (T.length) finRows(hold, T, X); else hold.appendChild(el("p", "pnote", "Nothing matches that.")); };
    q.oninput = function () { finFind = q.value; finMore = 60; list(); }; e.appendChild(q); e.appendChild(hold); list(); box.appendChild(e);
  }
  finPrivacy(box, X.T.length || fnAccts(LIFE.accts).length);
}
function finTyped(box, X) {
  var p = finPanel("Type one in"), f = el("form", "fform"), v = lifeInput("12.50", "", 14), n = lifeInput("Lunch with Sam", "", 70), c = finPick(X, "", "Choose for me"), d = el("input"), a = lifeSelect([["", "Cash, or no account"]].concat(fnAccts(LIFE.accts).filter(function (x) { return x.k !== "own"; }).map(function (x) { return [x.id, x.n]; })), ""), b = btn("Add", "go", null), note = el("p", "pnote fwide", "For money coming in, pick an income line or put a + in front."); v.inputMode = "text"; d.type = "date"; d.value = X.t; d.max = fnAdd(X.t, 1); b.type = "submit"; note.setAttribute("role", "status");
  [["fev", "Amount", v], ["fen", "What it was", n], ["fec", "Line", c], ["fed", "Day", d], ["fea", "Account", a]].forEach(function (x) { f.appendChild(lifeField(x[0], x[1], x[2])); }); f.appendChild(b); f.appendChild(note); p.appendChild(f); box.appendChild(p);
  f.onsubmit = function (e) {
    e.preventDefault(); var x = foNum(v.value), nm = fnClean(n.value), l = X.L[c.value]; if (!x) { note.textContent = "Enter the amount as a number, such as 12.50."; v.focus(); return; } if (!nm) nm = l ? l.n : ""; if (!nm) { n.focus(); return; } if (!/^\d{4}-/.test(d.value)) { d.focus(); return; }
    finAdd(/^\s*\+/.test(v.value) || x > 0 && l && (l.s === "rev" || l.id === "borrow") ? Math.abs(x) : -Math.abs(x), nm, c.value, d.value, a.value); lifeRedraw("fev");
  };
}
function finAdd(x, n, c, d, a) {
  var L = fnLines(LIFE.lines), A = LIFE.accts[a], id = lifeId(), g = c || fnGuess(n, "", x, A ? A.k : "cash", LIFE.payees, L); if (c && (!LIFE.payees[fnPayee(n)] || LIFE.payees[fnPayee(n)].del)) LIFE.payees[fnPayee(n)] = { id: fnPayee(n), c: c, at: Date.now() };
  LIFE.txns[id] = { id: id, d: d, n: n, v: fnRound(x), a: a || "", c: g, src: "hand", t: Date.now(), at: Date.now() }; lifeSave(); toast("<b>Added</b> to " + (L[g] ? esc(L[g].n) : "Entries, without a line yet") + ".", "goal");
}

/* ---- a bank's file, or what was copied off a page: read here, looked over, then saved ---- */
function finImport(box) {
  var p = finPanel(finFile ? "Look it over" : "Bring in your bank or card"); p.id = "finimport"; box.appendChild(p); if (finFile) { finCheck(p); return; }
  p.appendChild(el("ol", "steps", "<li>On the bank's website, open the account and download its activity as a <b>CSV</b>. Some banks call it the Microsoft Excel format.</li><li>Choose the file here. Do each account and each card on its own.</li><li>Look it over and save. The same file twice adds nothing twice.</li>"));
  var i = el("input"), note = el("p", "pnote"), r = el("div", "row"), open = function (F) { if (F.err) { note.textContent = "No entries found in that. It needs a date, a name and an amount for each."; return; } finFile = { F: F, acct: "", name: "", kind: F.kind, flip: null }; var A = fnAccts(LIFE.accts).filter(function (a) { return a.k === F.kind; }); if (A.length) finFile.acct = A[0].id; if (view === "finances" && location.hash !== "#/finances/entries") go("#/finances/entries"); else lifeRedraw(); window.scrollTo(0, 0); }; i.type = "file"; i.id = "finfile"; i.accept = ".csv,text/csv,text/plain"; i.hidden = true; note.setAttribute("role", "status"); r.style.marginTop = "14px";
  i.onchange = function () { var f = i.files[0]; if (!f) return; if (f.size > 5e6) { note.textContent = "That file is too large to be an account's activity."; return; } f.text().then(function (t) { i.value = ""; open(fnOpen(t)); }, function () { note.textContent = "That file could not be read."; }); };
  r.appendChild(btn("Choose the file", "go", function () { i.click(); })); r.appendChild(i); p.appendChild(r); p.appendChild(note);
  var d = el("details", "help"), t = el("textarea"), b = btn("Read it", "", function () { open(fnPaste(t.value, todayKey())); }); d.appendChild(el("summary", "", "No file to download? Paste instead")); d.appendChild(el("p", "pnote", "For a card without a CSV, copy its transactions off the website or a statement and paste them here. Each needs a date, a name and an amount.")); t.rows = 5; t.id = "finpaste"; t.setAttribute("aria-label", "Transactions to read"); t.placeholder = "Dec 20  Blue Cafe  $5.40"; t.style.margin = "10px 0"; d.appendChild(t); d.appendChild(b); p.appendChild(d);
}
function finCheck(p) {
  var W = finFile, F = W.F, L = fnLines(LIFE.lines), A = fnAccts(LIFE.accts).filter(function (a) { return a.k !== "own" && a.k !== "loan"; }), have = LIFE.accts[W.acct], kind = have && !have.del ? have.k : W.kind, need = F.cols.d < 0 || F.cols.n < 0 || F.cols.v < 0 && F.cols.out < 0 && F.cols.in < 0, O = need ? { list: [], skip: 0, wait: 0 } : fnRead(F, kind, W.flip), K = fnTake(LIFE.txns, O, W.acct || "new", kind, LIFE.payees, L, Date.now()), again = function (id) { lifeRedraw(id); };
  var top = el("div", "fform"), a = lifeSelect(A.map(function (x) { return [x.id, x.n]; }).concat([["", "A new account"]]), W.acct); a.onchange = function () { W.acct = a.value; W.flip = null; a.blur(); again("fia"); }; top.appendChild(lifeField("fia", "Which account is this?", a));
  if (!W.acct) { var n = lifeInput("Everyday checking", W.name, 40), k = lifeSelect(FN_KINDS.filter(function (x) { return x[0] !== "own" && x[0] !== "loan"; }), W.kind); n.oninput = function () { W.name = n.value; }; k.onchange = function () { W.kind = k.value; W.flip = null; k.blur(); again("fik"); }; top.appendChild(lifeField("fin", "Its name", n)); top.appendChild(lifeField("fik", "What it is", k)); } p.appendChild(top);
  if (O.list.length) {
    var T = O.list, inn = T.filter(function (t) { return t.v > 0; }), out = T.filter(function (t) { return t.v < 0; }), days = T.map(function (t) { return t.d; }).sort(), sum = function (x) { return foMoney(Math.abs(x.reduce(function (s, t) { return s + t.v; }, 0))); };
    var none = Object.keys(K.add).filter(function (id) { return !K.add[id].del && !K.add[id].c; }).length; p.appendChild(el("p", "pnote", "<b>" + K.n + " new</b>, from " + worldDate(days[0]) + " to " + worldDate(days[days.length - 1]) + "." + (K.had ? " " + K.had + " already here." : "") + (K.met ? " " + K.met + " match what you typed in, and take its place." : "") + (none ? " " + none + " will need a line from you." : "") + (O.wait ? " " + O.wait + " still pending, left for the next file." : "") + (O.skip ? " " + plural(O.skip, "row") + " without a day or an amount left out." : "")));
    p.appendChild(el("div", "fsum", "<div><b>" + sum(inn) + "</b><span>" + plural(inn.length, "entry", "entries") + " in</span></div><div><b>" + sum(out) + "</b><span>" + plural(out.length, "entry", "entries") + " out</span></div>"));
    p.appendChild(el("div", "tbl-scroll", '<table class="tbl"><thead><tr><th>Day</th><th>What</th><th>Line</th><th>Amount</th></tr></thead><tbody>' + T.slice(0, 8).map(function (t) { var c = L[fnGuess(t.n, t.hint, t.v, kind, LIFE.payees, L)]; return "<tr><td>" + worldDate(t.d) + "</td><td>" + esc(t.n) + "</td><td>" + (c ? esc(c.n) : "–") + "</td><td>" + foMoney(t.v, true) + "</td></tr>"; }).join("") + "</tbody></table>"));
    if (O.bal != null) p.appendChild(el("p", "pnote", "The file also gives the balance: <b>" + foMoney(O.bal) + "</b> on " + worldDate(O.day) + ". It is saved with the account."));
  } else p.appendChild(el("p", "pnote", need ? "Tell it which column is which." : "Nothing could be read with these columns."));
  var c = el("details", "help"), g = el("div", "fform"); c.appendChild(el("summary", "", "Something looks wrong?")); c.open = need || !O.list.length || !!W.cols; c.ontoggle = function () { W.cols = c.open; };
  if (F.cols.v >= 0) c.appendChild(btn("Swap money in and out", "ghost sm", function () { W.flip = !O.flip; W.cols = true; again(); })); [["d", "Date"], ["n", "Name"], ["v", "Amount"], ["out", "Money out"], ["in", "Money in"]].forEach(function (x) { var s = lifeSelect([["-1", "None"]].concat(F.names.map(function (n, i) { var e = F.rows[0] && F.rows[0][i]; return [String(i), (n || "Column " + (i + 1)) + (F.bare && e ? ": " + e.slice(0, 24) : "")]; })), String(F.cols[x[0]])); s.onchange = function () { F.cols[x[0]] = +s.value; if (x[0] === "v" && +s.value >= 0) F.cols.out = F.cols.in = -1; if ((x[0] === "out" || x[0] === "in") && +s.value >= 0) F.cols.v = -1; W.flip = null; W.cols = true; s.blur(); again("fic" + x[0]); }; g.appendChild(lifeField("fic" + x[0], x[1], s)); }); g.style.marginTop = "12px"; c.appendChild(g); p.appendChild(c);
  var note = el("p", "pnote"), r = el("div", "row"); r.style.marginTop = "14px"; note.setAttribute("role", "status"); r.appendChild(btn("Save " + (K.n === 1 ? "1 entry" : K.n + " entries"), "go", function () {
    if (lifeHold) { lifeSave(); return; } var id = W.acct, now = Date.now(); if (!O.list.length) { note.textContent = "There is nothing to save yet."; return; }
    if (!id) { if (!W.name.trim()) { note.textContent = "Give the account a name first."; $("fin").focus(); return; } var nm = foAcct(W.name.trim()); if (A.some(function (x) { return x.n.toLowerCase() === nm.toLowerCase(); })) { note.textContent = "You have an account with that name. Pick it above."; $("fia").focus(); return; } id = fnAcctId(LIFE.accts, nm); LIFE.accts[id] = { id: id, n: nm, k: W.kind, bal: null, at: now }; }
    K = fnTake(LIFE.txns, O, id, kind, LIFE.payees, L, now); Object.assign(LIFE.txns, K.add); var a = LIFE.accts[id]; if (O.bal != null && (a.bal == null || !(a.day > O.day))) LIFE.accts[id] = Object.assign({}, a, { bal: O.bal, day: O.day, t: now, at: now });
    lifeSave(); finFile = null; finPair(); finBills(); toast("<b>" + (K.n === 1 ? "1 entry" : K.n + " entries") + " saved.</b> You can delete the file from your downloads.", "goal"); if (fnList(K.add).some(function (t) { return !L[LIFE.txns[t.id].c]; })) lifeRedraw(); else go("#/finances"); window.scrollTo(0, 0);
  })); r.appendChild(btn("Cancel", "ghost", function () { finFile = null; lifeRedraw(); })); p.appendChild(r); p.appendChild(note);
}
function finPrivacy(box, any) {
  var open = lifeState() === "open", p = finPanel("Who can see this"); p.style.marginTop = "18px";
  p.appendChild(el("p", "pnote", "Only you. The public site holds the app and none of your numbers. Files are read on this device and sent nowhere, long numbers in them are dropped, and nothing here can sign in to your bank. " + (open && sync.token ? "Your other devices get this locked with your passphrase." : 'It stays on this device until you <a href="#/sync">turn on sync and choose a passphrase</a>, and then travels locked.') + " A backup file you download is readable by whoever has it, so keep it private."));
  if (any) { var x = finSure("Remove all finances", "act danger sm", "Entries, accounts, budget, on every device? Press again", function () { var now = Date.now(); ["txns", "accts", "lines", "payees", "budget"].forEach(function (k) { Object.keys(LIFE[k]).forEach(function (id) { LIFE[k][id] = { id: id, at: now, del: true, all: true }; }); }); Object.keys(LIFE.books).forEach(function (k) { LIFE.books[k] = { at: now, del: true }; }); lifeSave(); finBills(); lifeRedraw(); }); x.style.marginTop = "14px"; p.appendChild(x); }
  box.appendChild(p);
}

/* ============================================================ ELSEWHERE ============================================================ */
/* on the front page, once there is something to show: never an amount */
function drawFinCard(box) {
  finPair(); finBills(); var any = finAny(), line = folioLine(); if (!any && !line) return; var p = el("section", "hcard fcardh"), X = any ? finCtx() : null, say = [];
  if (X && X.T.length) { var sp = fnSpan("m", 0, X.t), M = fnState(fnIn(X.T, sp.from, X.t), X.L); if (fnEarly(X.start, M, X.U) && M.n) { var o = fnState(fnIn(X.T, sp.pfrom, sp.pto), X.L).cost, w = finUp(M.cost, o); say.push(!o ? "This month's spending is in." : w === "same" ? "Spending is the same as this time last month." : "Spending is <b>" + w.replace("▲ ", "").replace("▼ ", "") + "</b> " + (M.cost > o ? "above" : "below") + " the same days of last month."); } else if (M.rev > 0) say.push(M.net >= 0 ? "You kept <b>" + finPct(100 * M.net / M.rev) + "</b> of what came in this month." : "You spent <b>" + finPct(100 * M.cost / M.rev) + "</b> of what came in this month."); if (X.G.plan) say.push("<b>" + finPct(100 * X.G.v / X.G.plan) + "</b> of the budget is used, on day " + X.G.day + " of " + X.G.days + "."); if (!say.length) say.push("Bring in this month's files to see where it stands."); }
  p.innerHTML = '<h3><a href="#/finances">Finances</a></h3>' + (say.length ? "<p>" + say.join(" ") + "</p>" : "") + line; box.appendChild(p);
}
/* on the calendar's forecast: what is due to a card or a loan */
function finForecast(box) { finBills(); var P = finPays().filter(function (o) { return !o.done && o.due <= fnAdd(todayKey(), 31); }); if (!P.length) return; var p = finPanel("Card and loan payments", '<a href="#/finances/cash">Cash and cards</a>'); p.style.marginTop = "16px"; P.forEach(function (o) { p.appendChild(lifeTodoRow(o)); }); box.appendChild(p); }
