/* ============================================================
   UI 4f: the portfolio, at #/finances/portfolio. The rules are in sb/folio.js.
   Dollar amounts and share counts are left out of the page until they
   are asked for, and go again on leaving Finances or switching away. Percentages
   always show. The last prices are kept in FOLIO_KEY, in this browser only.
   Only tickers are sent anywhere, and only to your own connector. Without
   one, Bitcoin's price comes straight from Coinbase, which is asked for the
   price and told nothing else.
   ============================================================ */
var FOLIO_KEY = "sb-folio-v1", FOLIO = { q: {}, btc: null, state: "" }, folioShow = false, folioFile = null, folioTried = 0, folioBusy = false, folioOpen = "", folioGroup = "";
(function () { try { var x = JSON.parse(STORE.get(FOLIO_KEY) || "null"); if (lfObj(x)) FOLIO = { q: lfObj(x.q) ? x.q : {}, btc: lfObj(x.btc) ? x.btc : null, state: String(x.state || "") }; } catch (e) {} })();
function folioOn() { return view === "finances" && location.hash.indexOf("#/finances/portfolio") === 0; }
function folioBtc() { var W = newsCfg().url && WORLD.priv, q = W && W.quotes.filter(function (x) { return x.id === "btc"; })[0], c = FOLIO.btc; q = q && q.t ? { v: q.v, p: q.p, t: q.t } : null; return !q ? c : !c || q.t >= c.t ? q : c; }
function folioView() { return foView(LIFE.holds, FOLIO.q, folioBtc(), function (t) { return dayKey(t) === todayKey(); }); }
function folioQuote(q) { return lfObj(q) && q.v > 0 && isFinite(q.v) && q.t > 0 ? { v: +q.v, p: q.p > 0 ? +q.p : null, t: +q.t } : null; }
async function folioFetch(force) {
  var now = Date.now(), L = foList(LIFE.holds); if (folioBusy || !L.length || !/^https?:$/.test(location.protocol) || document.visibilityState !== "visible" || !force && now - folioTried < 55000) return;
  folioBusy = true; folioTried = now; var ask = foAsk(LIFE.holds), c = newsCfg(), was = JSON.stringify(FOLIO);
  try {
    if (c.url && c.key && ask.length) {
      var st = "ok", got = {};
      for (var i = 0; i < ask.length; i += 40) { var g = await newsGet("/holdings?s=" + encodeURIComponent(ask.slice(i, i + 40).join(","))); if (g.j && lfObj(g.j.quotes)) Object.assign(got, g.j.quotes); else st = g.err || "bad"; }
      FOLIO.state = st; Object.keys(got).forEach(function (k) { var q = folioQuote(got[k]); if (q) FOLIO.q[k] = q; });
    }
    Object.keys(FOLIO.q).forEach(function (k) { if (ask.indexOf(k) < 0) delete FOLIO.q[k]; });
    if (L.some(function (h) { return h.kind === "btc"; })) {
      if (!c.url || !WORLD.priv) await folioCoinbase(now); else worldFetch();
    } else FOLIO.btc = null;
  } catch (e) {}
  folioBusy = false; if (JSON.stringify(FOLIO) !== was) try { STORE.set(FOLIO_KEY, JSON.stringify(FOLIO)); } catch (e) {}
  var a = document.activeElement; if (!(a && a.tagName === "SELECT" && $("folio") && $("folio").contains(a))) folioDraw();   /* never under an open list */
}
/* the price now, and yesterday's for the change */
async function folioCoinbase(now) {
  var ask = async function (q) { var r = await fetch("https://api.coinbase.com/v2/prices/BTC-USD/spot" + q, { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" }), j = await r.json(); return +j.data.amount; };
  try { var v = await ask(""), p = null; try { p = await ask("?date=" + new Date(now - 864e5).toISOString().slice(0, 10)); } catch (e) {} var q = folioQuote({ v: v, p: p, t: now }); if (q) FOLIO.btc = q; } catch (e) {}
}
setInterval(function () { if (folioOn()) folioFetch(); }, 60000);
window.addEventListener("hashchange", function () { if (location.hash.indexOf("#/finances") !== 0) folioShow = false; if (location.hash.indexOf("#/finances/portfolio") !== 0) { folioFile = null; folioOpen = folioGroup = ""; } });
document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden" && folioShow) { folioShow = false; if (view === "finances" && !folioOn()) lifeRedraw(); else folioDraw(); } else if (folioOn()) folioFetch(); });

function folioAmt(v, sign) { return folioShow ? foMoney(v, sign) : '<span class="fhid" role="img" aria-label="amount hidden">••••</span>'; }
function folioDir(x) { return x > 0.0499 ? '<i class="fup" aria-hidden="true">▲</i> ' : x < -0.0499 ? '<i class="fdn" aria-hidden="true">▼</i> ' : ""; }
function folioWhen(t) { return dayKey(t) === todayKey() ? worldTime(t) : worldDate(dayKey(t)); }
/* on the front page, once there is something to show: the day's change, never an amount */
function folioLine() { var V = folioView(); if (!V.rows.length) return ""; return '<a class="fline" href="#/finances/portfolio"><b>Your portfolio</b><span>' + (V.day && V.day.pct != null ? folioDir(V.day.pct) + foPct(V.day.pct, true) + (V.day.today ? " today" : " on " + worldDate(dayKey(V.day.t))) : "Open") + "</span></a>"; }

function drawFolio(box) {
  var body = el("div"), L = foList(LIFE.holds); body.id = "folio"; box.appendChild(body); folioDraw();
  var g = el("div", "wcols"); g.style.marginTop = "18px"; if (!L.length) g.classList.add("fnew"); folioImport(g); var s = el("div", "wside"); drawGemini(s); folioHand(s); g.appendChild(s); box.appendChild(g); folioPrivacy(box, L.length); folioFetch(); gemFetch();
}
/* the part that prices change; the forms below it stay as they are */
function folioDraw() {
  var body = $("folio"); if (!body || !folioOn()) return; var V = folioView(), at = document.activeElement && body.contains(document.activeElement) && document.activeElement.id; body.innerHTML = "";
  if (!V.rows.length) return;
  var top = el("section", "ftop"); top.setAttribute("aria-label", "What it is worth");
  top.innerHTML = "<div><span>Worth now</span><b>" + folioAmt(V.total) + "</b><small>" + (V.day ? folioDir(V.day.pct) + (V.day.pct == null ? "" : foPct(V.day.pct, true) + " ") + (V.day.today ? "today" : "on " + worldDate(dayKey(V.day.t))) + (folioShow ? ", " + foMoney(V.day.v, true) : "") : "No price change to show yet") + "</small></div>" + (V.gain ? "<div><span>" + (V.gain.all ? "Since you bought" : "Since you bought, where the cost is known") + "</span><b>" + folioDir(V.gain.pct) + foPct(V.gain.pct, true) + "</b><small>" + folioAmt(V.gain.v, true) + (V.gain.v < 0 ? " loss" : " gain") + "</small></div>" : "");
  var b = btn(folioShow ? "Hide amounts" : "Show amounts", "", function () { folioShow = !folioShow; folioDraw(); }); b.id = "folioshow"; b.setAttribute("aria-pressed", folioShow); top.appendChild(b); body.appendChild(top);
  var say = []; if (V.bare) say.push(plural(V.bare, "holding") + " without a price " + (V.bare === 1 ? "is" : "are") + " not in the total."); if (V.old) say.push(plural(V.old, "holding") + " " + (V.old === 1 ? "is" : "are") + " at the price in your file.");
  if (say.length) body.appendChild(el("p", "pnote", say.join(" ") + (V.old && !newsCfg().url ? ' <a href="#/world/setup">Your news connector</a> keeps stocks and funds up to date.' : FOLIO.state === "path" ? " Your connector is an older version: update it in Cloudflare for these prices." : V.old && FOLIO.state && FOLIO.state !== "ok" ? " " + newsSay(FOLIO.state) : "")));
  folioWhere(body, V);
  var p = el("section", "panel"); p.style.marginTop = "18px"; p.innerHTML = '<div class="sech2"><h3>Holdings</h3><span>' + V.rows.length + "</span></div>";
  V.rows.forEach(function (r, i) {
    var row = el("div", "fhold" + (folioOpen === r.key ? " on" : "")), h = el("button", "fhead"); h.type = "button"; h.id = "fh" + i; h.setAttribute("aria-expanded", folioOpen === r.key);
    h.innerHTML = "<span><b>" + esc(r.sym) + "</b><small>" + esc(r.name) + "</small>" + (r.kind === "cash" ? "" : '<small class="fin">' + esc(whName(r.where.to)) + "</small>") + '</span><span class="fpart"><i><u class="g-' + r.group + '" style="width:' + r.part.toFixed(1) + '%"></u></i><small>' + (r.v < 0 ? "sold short" : foPct(r.part)) + '</small></span><span class="fval"><b>' + (r.v == null ? "No price" : folioAmt(r.v)) + "</b><small>" + (r.pct != null ? folioDir(r.pct) + foPct(r.pct, true) + (dayKey(r.quote.t) === todayKey() ? " today" : ", " + worldDate(dayKey(r.quote.t))) : r.kind === "cash" ? "" : r.quote ? folioWhen(r.quote.t) : r.day ? "price from " + worldDate(r.day) : "") + "</small></span>";
    h.onclick = function () { folioOpen = folioOpen === r.key ? "" : r.key; folioDraw(); }; row.appendChild(h);
    if (folioOpen === r.key) {
      var bond = r.kind === "other" && /^bond/.test(r.where.to), d = el("div", "fmore"), S = r.kind === "cash" ? [] : [[r.kind === "btc" ? "Bitcoin" : bond ? "Face value" : "Shares", folioShow ? foQty(r.q) : folioAmt(0)], ["Price", r.quote ? foMoney(r.quote.v) : r.v != null && r.q ? foMoney(r.v / r.q) : "None yet"], ["Cost", r.cost == null || !r.cost ? "Not known" : folioAmt(r.cost)]]; if (bond) S.splice(1, 1); if (r.gain != null) S.push([r.gain < 0 ? "Loss" : "Gain", foPct(100 * r.gain / r.cost, true)]);
      d.innerHTML = (S.length ? '<div class="stats">' + S.map(function (s) { return '<div class="stat"><b>' + s[1] + "</b><span>" + s[0] + "</span></div>"; }).join("") + "</div>" : "") + '<p class="pnote">In ' + esc(folioIn(r)) + (r.quote ? ". Price from " + folioWhen(r.quote.t) : "") + ".</p>";
      if (r.kind !== "cash" && r.kind !== "btc") d.appendChild(folioPick(r, "fw" + i));
      var hand = r.ids.filter(function (id) { return LIFE.holds[id].src === "hand"; });
      if (hand.length) { var x = btn("Remove what I added", "danger sm", function () { if (!x.dataset.armed) { x.dataset.armed = "1"; x.textContent = "Sure? Click again"; return; } hand.forEach(function (id) { LIFE.holds[id] = Object.assign({}, LIFE.holds[id], { del: true, at: Date.now() }); }); lifeSave(); folioOpen = ""; lifeRedraw(); }); x.style.marginTop = "10px"; d.appendChild(x); }
      else if (r.ids.every(function (id) { return LIFE.holds[id].src === "live"; })) d.appendChild(el("p", "pnote", "It keeps itself up to date from Gemini."));
      else d.appendChild(el("p", "pnote", "It came from your Schwab file. Import a newer one to change it."));
      row.appendChild(d);
    }
    p.appendChild(row);
  });
  body.appendChild(p); if (at && $(at)) $(at).focus({ preventScroll: true });
}

/* the accounts one holding is in, and how much of it each has. A bond's price is for 100 dollars of it, so its worth is always the file's own */
function folioIn(r) {
  var n = {}; r.ids.forEach(function (id) { var h = LIFE.holds[id]; n[h.acct] = (n[h.acct] || 0) + h.q; });
  return r.accts.map(function (a) { return a.replace(FOLIO_HAND, "what you added by hand") + (r.accts.length > 1 && r.q > 0 && n[a] > 0 ? " (" + foPct(100 * n[a] / r.q) + (folioShow && r.v != null ? ", " + foMoney(r.v * n[a] / r.q) : "") + ")" : ""); }).join(" and ");
}

/* ---- where it is all invested: the groups, what is in each, and the holdings behind it (sb/where.js) ---- */
function folioWhere(body, V) {
  var W = whView(V.rows, LIFE.sorts), p = el("section", "panel fwhere"), bar = el("div", "fomix"), pct = function (x) { return (x.items ? x.items.some(function (i) { return i.est; }) : x.est) ? "about " + foPct(x.part) : foPct(x.part); };
  p.innerHTML = '<div class="sech2"><h3>Where you’re invested</h3></div>'; bar.setAttribute("aria-hidden", "true"); if (!W.groups.length) return;
  var flip = function (id) { folioGroup = folioGroup === id ? "" : id; folioDraw(); };
  W.groups.forEach(function (g) { var s = el("i", "g-" + g.id + (folioGroup && folioGroup !== g.id ? " dim" : ""), g.part >= 9 ? "<b>" + Math.round(g.part) + "%</b>" : ""); s.style.flexGrow = g.part.toFixed(2); s.title = g.n + ", " + foPct(g.part); s.onclick = function () { flip(g.id); }; bar.appendChild(s); }); p.appendChild(bar);
  W.groups.forEach(function (g) {
    var ask = g.id === "new", on = ask || folioGroup === g.id, row = el("div", "fgrp" + (on ? " on" : "")), h = el(ask ? "div" : "button", "fghead"); h.id = "fg-" + g.id; if (!ask) { h.type = "button"; h.setAttribute("aria-expanded", on); h.onclick = function () { flip(g.id); }; }
    h.innerHTML = '<i class="g-' + g.id + '"></i><span><b>' + g.n + "</b><small>" + (ask ? "Say where these belong. It is remembered." : g.places.length > 1 || g.places[0].n !== g.n ? g.places.map(function (x) { return x.n; }).join(", ") : plural(g.places[0].items.length, "holding")) + '</small></span><span class="fgpart"><b>' + pct(g) + "</b>" + (folioShow ? "<small>" + foMoney(g.v) + "</small>" : "") + "</span>"; row.appendChild(h);
    if (on) {
      var d = el("div", "fgmore"); if (g.about) d.appendChild(el("p", "pnote", g.about));
      g.places.forEach(function (x, n) {
        if (ask) { x.items.forEach(function (it, m) { d.appendChild(folioPick(it.row, "fn" + m, true)); }); return; }
        d.appendChild(el("div", "fplace", "<div><b>" + x.n + "</b><b>" + pct(x) + '</b></div><div class="fpbar"><u class="g-' + g.id + '" style="width:' + (100 * x.part / g.part).toFixed(1) + '%"></u></div><ul>' + x.items.map(function (it) { return "<li><b>" + esc(it.row.kind === "btc" ? "Bitcoin" : it.row.sym) + "</b> " + (it.est ? "about " : "") + foPct(it.part) + (folioShow ? ", " + foMoney(it.v) : "") + "</li>"; }).join("") + "</ul>"));
      });
      row.appendChild(d);
    }
    p.appendChild(row);
  });
  p.appendChild(el("p", "pnote fgnote", "Percentages are shares of everything here." + (W.est > .05 ? " " + (W.est > 99.95 ? "All of it" : foPct(W.est)) + " is in funds that own several of these at once. Those are split by how such funds are usually weighted, so “about” means close, not exact." : "") + " If something is in the wrong place, open it under Holdings and move it.")); body.appendChild(p);
}
/* where one holding belongs, to be changed. Kept by ticker, so the next file from Schwab does not undo it */
function folioPick(r, id, bare) {
  var mine = LIFE.sorts[r.sym], own = r.where.by === "you", s = el("select"), auto = whSort(r, {}), add = function (box, v, n) { var o = el("option", "", esc(n)); o.value = v; box.appendChild(o); };
  if (r.where.to === "new.all") add(s, "", "Choose where it belongs"); whChoices().forEach(function (g) { var b = el("optgroup"); b.label = g[0]; g[1].forEach(function (x) { add(b, x[0], x[1]); }); s.appendChild(b); }); if (r.where.to !== "new.all" && !Array.prototype.some.call(s.options, function (o) { return o.value === r.where.to; })) s.insertBefore(new Option(whName(r.where.to), r.where.to), s.firstChild); s.value = r.where.to === "new.all" ? "" : r.where.to;
  s.onchange = function () { if (!s.value) return; var to = s.value; s.blur(); LIFE.sorts[r.sym] = { id: r.sym, to: to, at: Math.max(Date.now(), (mine && mine.at || 0) + 1) }; lifeSave(); toast("<b>" + esc(r.sym) + "</b> is now in " + esc(whName(to)) + ".", "goal"); folioDraw(); };
  var w = lifeField(id, bare ? esc(r.sym) + (r.name ? " <small>" + esc(r.name) + "</small>" : "") : "Where it is invested", s); w.className = "field fpick"; if (bare) return w;
  w.appendChild(el("p", "pnote", own ? "You chose this." : r.where.by === "ticker" ? "Known from its ticker." : r.where.by === "name" ? "Worked out from its name." : r.where.by === "kind" ? "A single company, taken to be a US one." : "Not known from its ticker or name."));
  if (own && auto.to !== r.where.to) { var x = btn(auto.to === "new.all" ? "Undo my choice" : "Back to " + whName(auto.to), "ghost sm", function () { LIFE.sorts[r.sym] = { id: r.sym, at: Math.max(Date.now(), mine.at + 1), del: true }; lifeSave(); folioDraw(); }); w.appendChild(x); }
  return w;
}

/* ---- the file: read here, looked over, then saved ---- */
function folioImport(box) {
  var p = el("section", "panel"), had = foList(LIFE.holds).some(function (h) { return h.src === "file"; }); p.id = "folioimport"; p.innerHTML = '<div class="sech2"><h3>' + (had ? "Update from Schwab" : "Bring in your Schwab holdings") + "</h3></div>"; box.appendChild(p);
  if (folioFile) { folioCheck(p); return; }
  p.appendChild(el("ol", "steps", "<li>On schwab.com, open Accounts, then Positions.</li><li>Press Export, at the top right, and keep the CSV file.</li><li>Choose that file here. It is read on this device and is not uploaded.</li>"));
  var i = el("input"), note = el("p", "pnote"), r = el("div", "row"); i.type = "file"; i.accept = ".csv,text/csv,text/plain"; i.hidden = true; i.id = "foliofile"; note.setAttribute("role", "status"); r.style.marginTop = "14px";
  i.onchange = function () {
    var f = i.files[0]; if (!f) return; if (f.size > 3e6) { note.textContent = "That file is too large to be a positions file."; return; }
    f.text().then(function (t) { var g = foParse(t); i.value = ""; if (g.err) { note.textContent = "No holdings found in that file. Use the CSV from Schwab's Positions page, not the history or a statement."; return; } folioFile = g; folioSwap(); }, function () { note.textContent = "That file could not be read."; });
  };
  r.appendChild(btn("Choose the file", "go", function () { i.click(); })); r.appendChild(i); p.appendChild(r); p.appendChild(note);
}
function folioSwap() { var old = $("folioimport"); if (!old) return; var t = el("div"); folioImport(t); old.replaceWith(t.firstChild); var h = document.querySelector("#folioimport h3"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
function folioCheck(p) {
  var g = folioFile, names = [], held = foList(LIFE.holds).filter(function (h) { return h.src === "file"; });
  if (g.day) p.appendChild(el("p", "pnote", "From " + plKeyDate(g.day).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }) + ". Look it over, then save."));
  g.accounts.forEach(function (a, n) {
    var was = held.filter(function (h) { return h.acct === a.name; }), has = {}, now = {}, d = el("div", "facct"), i = lifeInput("Account name", a.name, 40); a.rows.forEach(function (r) { now[r.sym] = 1; }); was.forEach(function (h) { has[h.sym] = 1; });
    var add = a.rows.filter(function (r) { return !has[r.sym]; }), gone = was.filter(function (h) { return !now[h.sym]; }), off = a.total != null && Math.abs(a.sum - a.total) > Math.max(1, Math.abs(a.total) * .005), older = was.some(function (h) { return g.day && h.day > g.day; });
    d.appendChild(lifeField("facct" + n, "Account", i)); names.push(i);
    i.onchange = function () { var v = foAcct(i.value); if (g.accounts.some(function (b) { return b !== a && b.name === v; })) { toast("Another account in this file has that name.", ""); i.value = a.name; return; } if (v !== a.name) { a.name = v; folioSwap(); } };
    d.appendChild(el("p", "pnote", "<b>" + plural(a.rows.length, "holding") + ":</b> " + esc(a.rows.map(function (r) { return r.sym; }).join(", ")) + "."));
    if (was.length && (add.length || gone.length)) d.appendChild(el("p", "pnote", (add.length ? "New: " + esc(add.map(function (r) { return r.sym; }).join(", ")) + ". " : "") + (gone.length ? "No longer there: " + esc(gone.map(function (h) { return h.sym; }).join(", ")) + "." : "")));
    if (off) d.appendChild(el("p", "pnote", "<b>Check this one.</b> What was read does not add up to the total in the file, so something may be missing."));
    if (older) d.appendChild(el("p", "pnote", "<b>This file is older</b> than what you have saved for this account."));
    p.appendChild(d);
  });
  var r = el("div", "row"); r.style.marginTop = "14px";
  r.appendChild(btn("Save holdings", "go", function () {
    if (lifeHold) { lifeSave(); return; } names.forEach(function (i) { if (document.activeElement === i) i.blur(); });
    if (folioFile !== g) return; Object.assign(LIFE.holds, foTake(LIFE.holds, g, Date.now())); lifeSave(); folioFile = null; folioTried = 0; toast("<b>Saved.</b> You can delete the file from your downloads.", "goal"); lifeRedraw(); window.scrollTo(0, 0);
  }));
  r.appendChild(btn("Cancel", "ghost", function () { folioFile = null; folioSwap(); })); p.appendChild(r);
}

/* ---- Bitcoin, and anything held elsewhere ---- */
function folioHand(box) {
  var p = el("section", "panel"), btc = LIFE.holds[foId(FOLIO_HAND, "btc")], has = btc && !btc.del, live = !!gemHeld(), f = el("form", "fform"), num = function (ph) { var i = lifeInput(ph, "", 24); i.inputMode = "decimal"; return i; };
  var q = num(has ? "New amount" : "0.05"), c = num("Optional"), note = el("p", "pnote"), b = btn(has ? "Update Bitcoin" : "Add Bitcoin", "go", null); b.type = "submit"; note.setAttribute("role", "status");
  p.innerHTML = '<div class="sech2"><h3>' + (live ? "Bitcoin somewhere else" : "Bitcoin") + "</h3></div>" + (live ? '<p class="pnote">Only for Bitcoin that is not at Gemini. It is added to what is there.</p>' : ""); f.appendChild(lifeField("fbtc", "How much you have, in BTC", q)); f.appendChild(lifeField("fbtcc", "What it cost in all, in dollars", c)); f.appendChild(b); p.appendChild(f); p.appendChild(note);
  f.onsubmit = function (e) {
    e.preventDefault(); var n = foNum(q.value), k = foNum(c.value); if (!(n > 0)) { note.textContent = "Enter the amount as a number, such as 0.05."; q.focus(); return; } if (n > 21e6) { note.textContent = "That is more Bitcoin than will ever exist. Enter BTC, not dollars or satoshis."; q.focus(); return; } if (c.value.trim() && !(k > 0)) { note.textContent = "Enter the cost as a number, or leave it empty."; c.focus(); return; }
    folioPut("btc", "BTC", "Bitcoin", n, k == null && has ? btc.cost : k); 
  };
  var d = el("details", "help"), s = el("summary", "", "Add another stock or fund by hand"), f2 = el("form", "fform"), t = lifeInput("VTI", "", 10), q2 = num("10"), c2 = num("Optional"), n2 = el("p", "pnote"), b2 = btn("Add", "go", null); b2.type = "submit"; n2.setAttribute("role", "status"); t.autocapitalize = "characters"; t.spellcheck = false; d.appendChild(s);
  f2.appendChild(lifeField("ftick", "Ticker", t)); f2.appendChild(lifeField("fqty", "Shares", q2)); f2.appendChild(lifeField("fcost", "What they cost in all, in dollars", c2)); f2.appendChild(b2); d.appendChild(f2); d.appendChild(n2); p.appendChild(d);
  f2.onsubmit = function (e) { e.preventDefault(); var y = foTicker(t.value), n = foNum(q2.value), k = foNum(c2.value); if (!y) { n2.textContent = "Enter a US ticker, such as VTI or BRK.B."; t.focus(); return; } if (!(n > 0)) { n2.textContent = "Enter how many shares, as a number."; q2.focus(); return; } if (c2.value.trim() && !(k > 0)) { n2.textContent = "Enter the cost as a number, or leave it empty."; c2.focus(); return; } folioPut("stock", y, "", n, k); };
  box.appendChild(p);
}
function folioPut(kind, sym, name, q, cost) {
  var id = foId(FOLIO_HAND, kind, sym); LIFE.holds[id] = { id: id, acct: FOLIO_HAND, sym: sym, name: name, kind: kind, q: q, cost: cost, src: "hand", at: Date.now() }; lifeSave(); folioTried = 0;
  toast("<b>Saved:</b> " + esc(kind === "btc" ? "Bitcoin" : sym) + ".", "goal"); if (document.activeElement) document.activeElement.blur(); lifeRedraw(); window.scrollTo(0, 0);
}
function folioPrivacy(box, any) {
  var open = lifeState() === "open", p = el("section", "panel"); p.style.marginTop = "18px";
  p.innerHTML = '<div class="sech2"><h3>Who can see this</h3></div><p class="pnote">Only you. Your holdings are never part of the public site, and nothing here can sign in to Schwab, place a trade or move Bitcoin. Account numbers are dropped when the file is read. ' + (open ? (sync.token ? "Your other devices get them locked with your passphrase." : 'They stay on this device until you <a href="#/sync">turn on sync</a>, and then travel locked with your passphrase.') : 'They stay on this device. To have them on your others, <a href="#/sync">turn on sync and choose a passphrase</a>: they then travel locked.') + " A backup file you download holds them unlocked, so keep it private.</p>" + '<p class="pnote">Prices: Yahoo Finance through your connector, which can run some minutes behind, and Coinbase for Bitcoin. They are sent your tickers, never your amounts.</p>';
  if (any) { var x = btn("Remove all holdings", "danger sm", async function () { if (!x.dataset.armed) { x.dataset.armed = "1"; x.textContent = "Remove them on every device? Click again"; return; } if (gemOn() && !await gemEnd()) return; var now = Date.now(); foList(LIFE.holds).forEach(function (h) { LIFE.holds[h.id] = { id: h.id, acct: h.acct, src: h.src, at: now, del: true }; }); Object.keys(LIFE.sorts).forEach(function (k) { LIFE.sorts[k] = { id: k, at: now, del: true }; }); lifeSave(); FOLIO = { q: {}, btc: null, state: "" }; try { STORE.set(FOLIO_KEY, JSON.stringify(FOLIO)); } catch (e) {} lifeRedraw(); }); x.style.marginTop = "14px"; p.appendChild(x); }
  box.appendChild(p);
}
