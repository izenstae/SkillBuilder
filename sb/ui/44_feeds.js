/* ============================================================
   UI 4f: linked calendars. The links are in LIFE.feeds (locked when
   they sync); what each one last gave is here, in this browser only:
     { id: { name, ev, at: when the events last changed, ok: last good answer, tried, state, chg: { at, list } } }
   A failed check keeps the last copy. The model is sb/feeds.js.
   ============================================================ */
var FEED_KEY = "sb-feeds-v1", FEED_EVERY = 15 * 60000, FEED_MOST = 1000000, FEEDS = {}, feedBusy = false, feedFull = false, feedMemo = { sig: null, out: null };
(function () { try { var x = JSON.parse(STORE.get(FEED_KEY) || "null"); if (hsIsObj(x)) Object.keys(x).forEach(function (k) { if (hsIsObj(x[k])) { x[k].ev = hsArr(x[k].ev).filter(hsIsObj); FEEDS[k] = x[k]; } }); } catch (e) {} })();
/* over a megabyte stays in memory: the events can be fetched again, and must never take the room saved progress needs */
function feedStore() { var s = JSON.stringify(FEEDS); feedFull = s.length > FEED_MOST; try { if (feedFull) STORE.del(FEED_KEY); else STORE.set(FEED_KEY, s); } catch (e) { feedFull = true; try { STORE.del(FEED_KEY); } catch (e2) {} } }
function feedList() { return lfList(LIFE, "feeds").filter(function (f) { return f.url; }).sort(function (a, b) { return a.id < b.id ? -1 : 1; }); }
function feedName(f) { return (FEEDS[f.id] || {}).name || feedHost(f.url) + " calendar"; }
function feedView(stored) {
  var L = feedList(), sig = L.map(function (f) { return [f.id, f.at, (FEEDS[f.id] || {}).at].join(); }).join("|") + "#" + stored.map(function (c) { return [c.name, c.at, c.k].join(); }).join("|");
  if (sig !== feedMemo.sig) feedMemo = { sig: sig, out: feedJoin(stored, L.filter(function (f) { return FEEDS[f.id] && FEEDS[f.id].ok; }).map(function (f) { var c = FEEDS[f.id]; return { id: f.id, name: feedName(f), k: f.k, on: f.on, at: f.id + c.at, ev: c.ev }; })) };
  return feedMemo.out;
}
plFeeds = function (stored) { return feedView(stored).cals; };

function feedSay(s) {
  return { offline: "The connector could not be reached.", key: "The connector did not accept the key.", setup: "The connector is missing its APP_KEY.", path: 'Your connector is from before calendar links. <a href="#/world/setup">Set it up again</a> to update it.',
    link: "That is not a calendar link that can be read.", refused: "The calendar's server refused the link. It may have been turned off or replaced.", notcal: "That link opens something other than a calendar. Copy the ICS link.", big: "That calendar is over 5 MB. Link a smaller one.", sources: "The calendar's server did not answer." }[s] || "The answer could not be read.";
}
async function feedGet(url) {
  var c = newsCfg();
  /* plain text: a connector from before this route then answers "path", where a JSON body would be stopped by the browser */
  try {
    var r = await fetch(c.url + "/calendar", { method: "POST", body: url, headers: { authorization: "Bearer " + c.key }, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" }), t = await r.text();
    if (r.ok) return { text: t }; try { return { err: String(JSON.parse(t).error || "bad") }; } catch (e) { return { err: "bad" }; }
  } catch (e) { return { err: "offline" }; }
}
async function feedFetch(force) {
  var c = newsCfg(), L = feedList(), now = Date.now(), live = {}; L.forEach(function (f) { live[f.id] = 1; });
  var stale = Object.keys(FEEDS).filter(function (k) { return !live[k]; }); if (stale.length && !lifeHold) { stale.forEach(function (k) { delete FEEDS[k]; }); feedStore(); }
  if (feedBusy || !c.url || !c.key || !/^https?:$/.test(location.protocol)) return;
  var ask = L.filter(function (f) { var x = FEEDS[f.id] || {}; return force || f.on !== false && (now - (x.tried || 0) >= FEED_EVERY || now < x.tried); }); if (!ask.length) return;
  feedBusy = true; var news = [], drew = false;
  try {
    for (var i = 0; i < ask.length; i++) {
      var f = ask[i], g = await feedGet(f.url), got = g.text != null ? feedParse(g.text, todayKey()) : null, was = FEEDS[f.id] || { ev: [], at: 0, ok: 0 };
      if (!LIFE.feeds[f.id] || LIFE.feeds[f.id].del) continue;   /* removed meanwhile */
      var x = FEEDS[f.id] = Object.assign({}, was, { tried: Date.now(), state: got ? "ok" : g.err || "bad" });
      if (x.state !== was.state) drew = true;
      if (!got) continue;
      x.ok = Date.now(); x.name = got.name;
      if (was.ok && JSON.stringify(was.ev) === JSON.stringify(got.ev) && was.name === got.name) continue;
      drew = true; x.ev = got.ev; x.at = Math.max(Date.now(), (was.at || 0) + 1);
      if (!was.ok || f.on === false) continue;
      feedCarry(feedMoves(was, got));
      var k = f.k || "other", chg = feedChanges({ name: "", k: k, ev: was.ev }, { name: "", k: k, ev: got.ev }, todayKey(), 14); if (chg.length) { x.chg = { at: Date.now(), list: chg.slice(0, 8), n: chg.length }; news = news.concat(chg); }
    }
  } finally { feedBusy = false; feedStore(); }
  if (news.length) toast("<b>Your calendar changed.</b> " + esc(feedChange(news[0])) + (news.length > 1 ? " And " + (news.length - 1) + " more." : ""), "");
  var a = document.activeElement, typing = a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName) && a.type !== "checkbox" && a.type !== "file";
  if ((view === "home" || view === "calendar") && !typing && (drew || force)) lifeRedraw();
}
function feedCarry(moves) {
  var S = HUB.plan, n = 0;
  moves.forEach(function (m) { [S.dueEst, S.dueDone].forEach(function (o) { if (o && o[m[0]] != null && o[m[1]] == null) { o[m[1]] = o[m[0]]; delete o[m[0]]; n++; } }); });
  /* the time already ticked for it goes along */
  moves.forEach(function (m) {
    var was = "due:" + m[0], now = "due:" + m[1], L = HUB.gstate.planLog || {}, D = HUB.gstate.planDone || {};
    Object.keys(L).forEach(function (k) { var t = (L[k] || {}).t, x = t && t[was + ":assignment"]; if (x && !t[now + ":assignment"]) { t[now + ":assignment"] = Object.assign({}, x, { s: now }); delete t[was + ":assignment"]; n++; } });
    Object.keys(D).forEach(function (k) { if (D[k] && D[k][was + ":assignment"]) { D[k][now + ":assignment"] = true; delete D[k][was + ":assignment"]; n++; } });
  });
  if (n) { S.at = Date.now(); saveSoon(); }
}
function feedDay(k, f) { return (k === todayKey() ? "today" : plKeyDate(k).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })) + (f >= 0 ? " at " + plFmt(f) : ""); }
function feedChange(c) { return c.t === "new" ? c.n + " was added, " + feedDay(c.key, c.f) + "." : c.t === "gone" ? c.n + " is off, " + feedDay(c.key, c.f) + "." : c.n + " moved from " + feedDay(c.was.key, c.was.f) + " to " + feedDay(c.key, c.f) + "."; }
/* a link that has failed for a day is said on the Calendar, since the plan rests on an old copy */
function feedWarn(box) {
  var bad = feedList().filter(function (f) { var x = FEEDS[f.id]; return f.on !== false && x && x.state && x.state !== "ok" && Date.now() - (x.ok || 0) > SRS_DAY; });
  if (bad.length) box.appendChild(el("p", "pnote", "<b>" + esc(bad.map(feedName).join(", ")) + (bad.length > 1 ? " are" : " is") + " not updating.</b> Your plan uses the last copy. <a href=\"#/calendar/settings\">See why</a>"));
}
function drawFeeds(S) {
  var p = el("div", "panel"), L = feedList(), on = !!(newsCfg().url && newsCfg().key), view1 = feedView(S.cals || []); p.id = "feeds"; p.style.marginTop = "16px";
  p.innerHTML = '<div class="ph"><h3>Linked calendars</h3><span>update by themselves</span></div><p class="pnote">Link a calendar once. Ascend checks it every 15 minutes while it is open, and again when you come back to it, so a moved practice or a new deadline reaches your plan. Offline, it uses the last copy.</p>';
  var list = el("div", "busylist callist feedlist");
  L.forEach(function (f) {
    var x = FEEDS[f.id] || {}, cal = view1.cals.filter(function (c) { return c.feed === f.id; })[0], k = f.k || cal && cal.k || "other", row = el("div"), nm = feedName(f);
    var st = !on ? "waiting for your connector" : !x.state ? "checking" : x.state === "ok" ? "checked " + fmtAgo(x.ok) : (x.ok ? "last updated " + fmtAgo(x.ok) : "not read yet");
    row.innerHTML = '<span><span class="dot ' + (k === "class" ? "k-class" : /hockey|game/.test(k) ? "k-hockey" : k === "due" ? "k-school" : "k-other") + '"></span>' + esc(nm) + " <small>" + esc(feedHost(f.url)) + (x.ok ? " · " + plural(x.ev.filter(function (e) { return !e.skip; }).length, "event") : "") + " · " + st + (f.on === false ? " · off" : "") + "</small>" + (on && x.state && x.state !== "ok" ? '<br><small role="alert">' + feedSay(x.state) + (x.ok ? " Your plan uses the last copy." : "") + "</small>" : "") + "</span>";
    var kind = el("select"); kind.style.width = "auto"; kind.setAttribute("aria-label", "What " + nm + " holds"); ICS_KINDS.forEach(function (q) { var o = el("option", "", ICS_KIND_NAMES[q]); o.value = q; if (k === q) o.selected = true; kind.appendChild(o); });
    kind.onchange = function () { lifePut("feeds", f.id, { k: kind.value }); kind.blur(); lifeRedraw(); }; row.appendChild(kind);
    row.appendChild(btn(f.on === false ? "turn on" : "turn off", "ghost sm", function () { lifePut("feeds", f.id, { on: f.on === false }); lifeRedraw(); feedFetch(); }));
    var rm = btn("remove", "ghost sm", function () { if (!rm.dataset.armed) { rm.dataset.armed = "1"; rm.textContent = "remove on every device?"; return; } lifePut("feeds", f.id, { del: true, url: "" }); delete FEEDS[f.id]; feedStore(); lifeRedraw(); }); row.appendChild(rm);
    list.appendChild(row);
  });
  if (L.length) p.appendChild(list);
  var chg = []; L.forEach(function (f) { var c = (FEEDS[f.id] || {}).chg; if (c && Date.now() - c.at < 3 * SRS_DAY) c.list.forEach(function (y) { if (y.key >= todayKey()) chg.push(y); }); });
  if (chg.length) p.appendChild(el("div", "", '<p class="pnote"><b>Changed in the last three days</b></p><ul class="feedchg">' + chg.slice(0, 6).map(function (y) { return "<li>" + esc(feedChange(y)) + "</li>"; }).join("") + "</ul>"));
  if (feedFull) p.appendChild(el("p", "pnote", "These calendars are too large to keep here, so they are fetched again each time Ascend opens and are not there offline."));
  if (STORE.kind !== "local" || lifeHold) { p.appendChild(el("p", "pnote", "This browser cannot save a link right now.")); return p; }
  var form = el("form", "row"), inp = lifeInput("webcal:// or https://", "", 4000), note = el("p", "pnote"); inp.autocapitalize = "off"; inp.spellcheck = false; inp.id = "feedurl"; inp.inputMode = "url"; inp.style.flex = "1 1 220px"; inp.setAttribute("aria-label", "Calendar link"); note.setAttribute("role", "status"); form.style.marginTop = "12px";
  form.onsubmit = async function (e) {
    e.preventDefault(); var u = feedLink(inp.value); if (!u) { note.textContent = "That is not a calendar link. It starts with webcal:// or https://."; return; }
    if (feedList().some(function (f) { return f.url === u; })) { note.textContent = "That calendar is already linked."; return; }
    lifePut("feeds", lifeId(), { url: u, on: true }); inp.value = ""; inp.blur(); lifeRedraw(); await feedFetch();
  };
  var add = btn("Link calendar", "go sm", null); add.type = "submit"; form.appendChild(inp); form.appendChild(add);
  if (L.length && on) { var ck = btn("Check now", "ghost sm", function () { note.textContent = "Checking."; feedFetch(true); }); form.appendChild(ck); }
  p.appendChild(form); p.appendChild(note);
  if (!on) p.appendChild(el("p", "pnote", '<b>One step first:</b> calendars come through your private connector, the same one as the news and prices. <a href="#/world/setup">Set it up</a>, then links start updating here.'));
  p.appendChild(el("details", "feedhow", "<summary>Where to find the link</summary><p class=\"pnote\"><b>Apple Calendar (iCloud):</b> on <a href=\"https://www.icloud.com/calendar\" target=\"_blank\" rel=\"noopener\">icloud.com/calendar</a>, open the info button beside the calendar's name, turn on Public Calendar and copy the link. Do it for each calendar.</p><p class=\"pnote\"><b>Outlook:</b> in <a href=\"https://outlook.office.com/calendar\" target=\"_blank\" rel=\"noopener\">Outlook on the web</a>, open Settings, Calendar, Shared calendars. Under Publish a calendar pick the calendar and the option that shows all details, press Publish and copy the ICS link. A school or work account may not allow this.</p><p class=\"pnote\"><b>Canvas:</b> open Calendar and choose Calendar Feed, at the bottom of the right side. Every assignment in it counts as a deadline.</p><p class=\"pnote\"><b>Google and others:</b> look for a secret address in iCal format, or a calendar feed.</p><p class=\"pnote\">Anyone who has one of these links can read that calendar, so share it with nobody. To cut a link off, turn it off where you made it.</p>"));
  p.appendChild(el("p", "pnote", (lifeState() === "open" ? "Links go to your other devices locked with your passphrase" + (sync.token ? "" : ', once you <a href="#/sync">turn on sync</a>') + "." : 'Links stay on this device. With sync and a passphrase, both on the <a href="#/sync">Sync page</a>, your other devices get them too.') + " The events themselves are never synced, and links are not in the backup file."));
  return p;
}
