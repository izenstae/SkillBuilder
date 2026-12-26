/* ============================================================
   UI 4h: Bitcoin that keeps itself up to date, from the exchange Gemini,
   through your own connector (news/src/gemini.js), which holds the key
   and only reads. The key passes through this page once, on its way
   there, and is never kept here. What comes back is one holding and one
   entry for each reward, worked out by foLive in sb/folio.js and kept
   in the same locked store as everything else in Finances.
   ============================================================ */
var GEM_KEY = "sb-gemini-v1", GEM = gemLoad(), gemBusy = false, gemTried = 0, gemAgain = null;
function gemLoad() { var g = null; try { g = JSON.parse(STORE.get(GEM_KEY) || "null"); } catch (e) {} return Object.assign({ at: 0, err: "" }, lfObj(g) ? g : {}); }
function gemSave(o) { GEM = Object.assign({ at: 0, err: "" }, o); try { STORE.set(GEM_KEY, JSON.stringify(GEM)); } catch (e) {} }
function gemOn() { return !!newsCfg().url && GEM.at > 0; }
function gemHeld() { var h = LIFE.holds[foId(FOLIO_LIVE, "btc")]; return h && !h.del ? h : null; }
function gemSay(e) {
  return { format: "That does not look like a Gemini key. The key starts with account- and the secret is the second, longer code.", master: "That key opens every account you have at Gemini. Make one for a single account, usually called Primary; it starts with account-.",
    role: "That key can do more than look, so it was not kept. Delete it at Gemini and make one with only the Auditor role.", refused: "Gemini did not accept the key. It may have been deleted, or be limited to trusted IP addresses. Make a new one and paste it here.",
    sources: "Gemini did not answer. What was read last is still here.", offline: "The connector could not be reached. What was read last is still here.", key: "The connector did not accept its key.", setup: "The connector is missing its APP_KEY.",
    path: "Your connector is from before Gemini was added. It has to be updated first." }[e] || "The connector gave an answer the app could not read.";
}
/* write what is new. Returns how many rewards were added, or -1 when that was not an answer */
function gemTake(j) {
  if (!lfObj(j) || !(j.at > 0) || typeof j.q !== "number" || !isFinite(j.q) || !Array.isArray(j.rewards)) return -1;
  gemSave({ at: j.at }); if (lifeHold) return 0;
  var r = foLive(j, LIFE.holds, LIFE.txns, dayKey); if (r.hold) LIFE.holds[r.hold.id] = r.hold; r.txns.forEach(function (t) { LIFE.txns[t.id] = t; });
  if (r.hold || r.txns.length) { lifeSave(); folioTried = 0; }
  clearTimeout(gemAgain); if (j.more) gemAgain = setTimeout(function () { gemFetch(true); }, 6000);
  return r.txns.length;
}
/* every 15 minutes at most, and once a day where it is not set up, so that another device's connection is found */
async function gemFetch(force) {
  var now = Date.now(), c = newsCfg(); if (gemBusy || !c.url || !c.key || !/^https?:$/.test(location.protocol)) return;
  if (!force && now - gemTried < (gemOn() || !gemTried ? 9e5 : 864e5)) return;
  gemBusy = true; gemTried = now; var was = JSON.stringify([GEM.at > 0, GEM.err, gemHeld()]), g = await canvasAsk("/gemini"), n = 0; gemBusy = false; if (newsCfg().url !== c.url) return;
  if (g.j) { n = gemTake(g.j); if (n < 0 && GEM.at) gemSave({ at: GEM.at, err: "bad" }); } else if (g.err === "none") { if (GEM.at) gemSave({}); } else if (GEM.at) gemSave({ at: GEM.at, err: g.err || "bad" });
  if (n > 0) toast("<b>Bitcoin rewards:</b> " + n + " new. <a href='#/finances/line/rewards'>See them</a>", "");
  if ((n > 0 || force || was !== JSON.stringify([GEM.at > 0, GEM.err, gemHeld()])) && view === "finances" && !folioFile && !finFile && !lifeEditing()) lifeRedraw();
}
function gemWhen() { var m = Math.round((Date.now() - GEM.at) / 60000); return m < 2 ? "just now" : m < 60 ? m + " minutes ago" : dayKey(GEM.at) === todayKey() ? "today at " + new Date(GEM.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : lifeDay(dayKey(GEM.at)); }
function gemMonth() { var m = todayKey().slice(0, 7); return fnList(LIFE.txns).filter(function (t) { return t.src === "live" && t.d.slice(0, 7) === m; }); }

/* the panel in Portfolio: connect, or what it is doing */
function drawGemini(box) {
  var on = gemOn(), p = finPanel("Bitcoin at Gemini", on ? "checked " + gemWhen() : ""); p.id = "gemini"; box.appendChild(p);
  if (!newsCfg().url) { p.appendChild(el("p", "pnote", "Your Bitcoin and its rewards can keep themselves up to date. It goes through your own connector, the same one that brings the news, because this page must never hold the key to an account.")); p.appendChild(finLink("#/world/setup", "Set up the connector", "go")); return; }
  if (on) {
    var M = gemMonth(), h = gemHeld(), q = M.reduce(function (a, t) { return a + lfNum(t.btc); }, 0);
    if (GEM.err) p.appendChild(el("p", "cverr", gemSay(GEM.err)));
    p.appendChild(el("p", "pnote", h ? "Your balance and every new reward come in by themselves when Ascend is open. " + (M.length ? "This month: " + plural(M.length, "reward") + (folioShow ? ", " + foQty(q) + " BTC" : "") + "." : "No rewards yet this month.") : "There is no Bitcoin in that account yet. It shows here as soon as there is."));
  }
  if (!on || GEM.err === "refused") gemForm(p, on);
  if (!on) return;
  var r = el("div", "row"), off = btn("Disconnect", "danger", async function () {
    if (!off.dataset.armed) { off.dataset.armed = "1"; off.textContent = "Your Bitcoin stays. Click again"; return; }
    off.disabled = true; if (await gemEnd()) { toast("Gemini is disconnected and the connector forgot the key. You can delete the key at Gemini too.", ""); lifeRedraw(); } else off.disabled = false;
  });
  r.style.marginTop = "14px"; r.appendChild(btn("Check now", "", function () { this.disabled = true; this.textContent = "Checking"; gemFetch(true); })); r.appendChild(off); p.appendChild(r);
}
/* forget the key; the Bitcoin becomes an amount kept by hand again */
async function gemEnd() {
  var g = await canvasAsk("/gemini/forget", ""); if (g.err) { toast(gemSay(g.err), ""); return false; }
  clearTimeout(gemAgain); gemSave({}); gemTried = Date.now(); var h = gemHeld(); if (!h || lifeHold) return true;
  var id = foId(FOLIO_HAND, "btc"), was = LIFE.holds[id], had = was && !was.del, now = Date.now();
  LIFE.holds[id] = { id: id, acct: FOLIO_HAND, sym: "BTC", name: "Bitcoin", kind: "btc", q: +((had ? was.q : 0) + h.q).toFixed(8), cost: h.cost == null || had && was.cost == null ? null : h.cost + (had ? was.cost : 0), src: "hand", at: now };
  LIFE.holds[h.id] = Object.assign({}, h, { del: true, at: now }); lifeSave(); return true;
}
function gemForm(p, again) {
  var f = el("form"), g = el("div", "grid2"), k = lifeInput("account-", "", 120), s = lifeInput("", "", 160), c = lifeInput("Optional", "", 24), b = btn(again ? "Use the new key" : "Connect", "go", null), note = el("p", "pnote"), r = el("div", "row"), ol = el("ol", "steps"), hand = LIFE.holds[foId(FOLIO_HAND, "btc")], had = !again && hand && !hand.del;
  if (!again) p.appendChild(el("p", "pnote", "If your Bitcoin is at Gemini, it can keep itself up to date, card rewards included. It takes a key that can only look: it cannot trade or take anything out, and any other kind is refused. The key goes straight to your own connector and is not kept on this page. Never put it in a chat or an email."));
  ["On a computer, sign in at <a href='https://exchange.gemini.com/settings/api' target='_blank' rel='noopener noreferrer'>exchange.gemini.com</a> and open Settings, then API.", "Create a new API key for one account, usually called Primary.", "Choose the <b>Auditor</b> role and nothing else. For IP addresses choose Unrestricted, because your connector has no fixed one.", "Copy the key and the secret, and paste both here. Gemini shows the secret only once."].forEach(function (x) { ol.appendChild(el("li", "", x)); }); f.appendChild(ol);
  k.autocapitalize = "off"; k.spellcheck = false; s.type = "password"; s.autocomplete = "new-password"; c.inputMode = "decimal"; b.type = "submit"; note.setAttribute("role", "status");
  g.appendChild(lifeField("gemkey", "API key", k)); g.appendChild(lifeField("gemsecret", "API secret", s)); f.appendChild(g);
  if (had) { var t = el("label", "fcheck", '<input type="checkbox" id="gemsame" checked> The Bitcoin I typed in is this same Bitcoin, so count it once'); f.appendChild(t); }
  else if (!again) f.appendChild(lifeField("gemcost", "What your Bitcoin there cost in all, in dollars", c));
  r.style.marginTop = "14px"; r.appendChild(b); f.appendChild(r); f.appendChild(note);
  f.onsubmit = async function (e) {
    e.preventDefault(); if (!k.value.trim() || !s.value.trim()) { note.textContent = "Fill in both the key and the secret."; (k.value.trim() ? s : k).focus(); return; }
    var same = had && $("gemsame").checked, cost = same ? hand.cost : foNum(c.value); if (c.value.trim() && !(cost > 0)) { note.textContent = "Enter the cost as a number, or leave it empty."; c.focus(); return; }
    if (lifeHold) { lifeSave(); return; } b.disabled = true; note.textContent = "Asking Gemini."; gemTried = Date.now();
    var x = await canvasAsk("/gemini/setup", JSON.stringify({ key: k.value.trim(), secret: s.value.trim(), cost: cost > 0 ? cost : null })); b.disabled = false;
    if (!x.j || gemTake(x.j) < 0) { note.textContent = x.err === "offline" || x.err === "sources" ? (x.err === "offline" ? "The connector could not be reached. Try again." : "Gemini did not answer. Try again in a minute.") : gemSay(x.err); if (x.why && /^\w{1,40}$/.test(x.why)) note.textContent += " Its reason: " + x.why + "."; if (x.err === "role" || x.err === "master") s.value = ""; return; }
    k.value = s.value = ""; var none = !gemHeld(); if (same && !none) gemReplace();
    toast("<b>Gemini is connected.</b> " + (none ? "There is no Bitcoin in that account" + (had ? ", so what you typed stays." : " yet.") : "Your Bitcoin now updates by itself."), "goal"); if (document.activeElement) document.activeElement.blur(); lifeRedraw();
  };
  p.appendChild(f);
}
/* the amount typed by hand gives way. Rewards typed earlier stay as income, but removing one no longer takes Bitcoin off an amount that is gone */
function gemReplace() {
  var now = Date.now(), id = foId(FOLIO_HAND, "btc"); if (LIFE.holds[id]) LIFE.holds[id] = Object.assign({}, LIFE.holds[id], { del: true, at: now });
  Object.keys(LIFE.txns).forEach(function (k) { var t = LIFE.txns[k]; if (t.btc && t.held && !t.del) LIFE.txns[k] = Object.assign({}, t, { held: false, at: now }); }); lifeSave();
}
