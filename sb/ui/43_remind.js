/* ============================================================
   UI 4g: reminders on your phone, at #/reminders.
   What to say and when is sb/remind.js; this file signs a device up,
   locks each reminder for every device that wants them, and hands
   the lot to your news connector (news/src/push.js), which sends each
   at its time. The connector sees times and scrambled text.
   The choices (HUB.plan.remind) sync with the week; which devices are
   signed up is known to the connector alone.
   ============================================================ */
var RM_KEY = "sb-remind-v1", RM = { got: null, err: "", busy: false, again: false, timer: 0, since: Date.now(), asked: 0 };   /* got: the connector's last answer */
function remindCfg() { var c = null; try { c = JSON.parse(STORE.get(RM_KEY) || "null"); } catch (e) {} return c && typeof c === "object" ? c : {}; }
function remindSave(o) { try { STORE.set(RM_KEY, JSON.stringify(Object.assign(remindCfg(), o))); } catch (e) {} }
function remindSet(o) { HUB.plan.remind = Object.assign(rmSet(HUB.plan.remind), o); HUB.plan.at = Date.now(); saveSoon(); }
function remindList() {
  var W = worldNow(), today = todayKey();
  return rmPlan({ S: HUB.plan, todos: lfList(LIFE, "todos").filter(function (t) { return t.by && t.due >= today && !t.done && !t.idea; }), econ: W ? W.cal : [], names: WORLD_EVENTS, set: HUB.plan.remind, now: Date.now(), today: today });
}
async function remindCall(path, body) {
  var c = newsCfg(), o = { headers: { authorization: "Bearer " + c.key }, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" };
  if (body) { o.method = "POST"; o.headers["content-type"] = "application/json"; o.body = JSON.stringify(body); }
  try { var q = await fetch(c.url + path, o), j = await q.json(); return q.ok ? { j: j } : { err: String(j && j.error || "bad"), status: j && j.status }; } catch (e) { return { err: navigator.onLine === false ? "offline" : "reach" }; }
}
function remindSay(e) { return { path: "Your connector is from before reminders existed. Deploy it again with the same key, then save its new address.", key: "The connector did not accept the key.", setup: "The connector is missing its APP_KEY.", offline: "You are offline. Reminders already set still come.", reach: "The connector could not be reached. If it is older than reminders, deploy it again with the same key.", gone: "This device is no longer signed up. Turn reminders on again.", devices: "Ten devices are signed up already. Remove one first.", push: "The phone's notification service did not take the message. Try again in a minute." }[e] || "The connector gave an answer the app could not read."; }
async function remindAsk() {
  var c = newsCfg(); if (!c.url || !c.key) { RM.got = null; RM.err = ""; return null; }
  var g = await remindCall("/push"); RM.asked = Date.now(); if (newsCfg().url !== c.url) return null;
  if (g.j && typeof g.j.key === "string" && Array.isArray(g.j.devices)) { RM.got = g.j; RM.err = ""; } else { RM.err = g.err || "bad"; if (RM.err !== "offline" && RM.err !== "reach") RM.got = null; }
  return RM.err ? null : RM.got;
}

/* ---- handing over the plan ---- */
function remindSoon() { if (!newsCfg().url) return; clearTimeout(RM.timer); RM.timer = setTimeout(remindSend, 1500); }
/* may this device speak for the rest? One that syncs waits for its first sync, so an old copy never replaces a newer plan.
   One that is not signed up itself, or cannot open the synced tasks, leaves it to those that can */
function remindMay(G) {
  var mine = G.devices.some(function (d) { return d.id === remindCfg().id; }), synced = !!sync.token && sync.auto, open = synced && lifeState() === "open";
  if (synced && !(sync.at >= RM.since)) return false;
  return open || mine && !(synced && G.full && Date.now() - G.at < 3 * SRS_DAY);
}
async function remindSend(force) {
  force = force === true; clearTimeout(RM.timer); if (!newsCfg().url || saveHold || lifeHold || !window.crypto || !crypto.subtle) return false;
  if (RM.busy) { RM.again = true; return false; }
  var c = remindCfg(), L = remindList(), max = rmSet(HUB.plan.remind).max, sig = hsCanon([newsCfg().url, max, L]);
  /* nothing new since the last time: left alone, but for a check four times a day */
  if (!force && c.sig === sig && Date.now() - (c.at || 0) < 6 * 36e5) return true;
  RM.busy = true; var ok = false;
  try {
    var G = await remindAsk();
    if (G && G.devices.length && remindMay(G)) {
      var base = location.origin + location.pathname, items = [];
      for (var i = 0; i < L.length; i++) { var to = {}; for (var j = 0; j < G.devices.length; j++) to[G.devices[j].id] = await rmLock(G.devices[j], rmNote(L[i], base)); items.push({ id: L[i].id, day: L[i].day, at: L[i].at, exp: L[i].exp, to: to }); }
      var r = await remindCall("/push/plan", { max: max, full: !!sync.token && lifeState() === "open", items: items }); ok = !!r.j; if (r.err) RM.err = r.err; else remindSave({ sig: sig, at: Date.now() });
    } else if (G && !G.devices.length) remindSave({ sig: sig, at: Date.now() });
  } catch (e) { RM.err = "bad"; }
  RM.busy = false; if (RM.again) { RM.again = false; remindSoon(); }
  return ok;
}
document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") remindSoon(); });
setInterval(remindSoon, 10 * 60000); setTimeout(remindSoon, 4000);

/* ---- this device ---- */
function remindApple() { return /iPhone|iPad/.test(guessDevice()); }
function remindInstalled() { return navigator.standalone === true || !!(window.matchMedia && window.matchMedia("(display-mode: standalone)").matches); }
/* what stands in the way here: "" when a tap on the button is enough */
function remindBlock() {
  if (remindApple() && !remindInstalled()) return "install";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "none";
  return Notification.permission === "denied" ? "denied" : "";
}
/* the phone asks for permission straight from the tap, so nothing slow may come before subscribe() */
async function remindOn(note) {
  var G = RM.got, reg = await navigator.serviceWorker.getRegistration(); if (!G) return;
  if (!reg) { note.textContent = "The app is still being set up on this device. Close it, open it again and retry."; return; }
  note.textContent = "One moment.";
  try {
    var old = await reg.pushManager.getSubscription(), k = old && old.options && old.options.applicationServerKey;
    if (old && (!k || rmB64(k) !== G.key)) { await old.unsubscribe(); old = null; }   /* signed up with an earlier connector */
    var s = old || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: rmBytes(G.key) });
    var r = await remindCall("/push/on", { sub: s.toJSON(), name: sync.device.name || guessDevice() }); if (r.err) { note.textContent = remindSay(r.err); return; }
    remindSave({ id: r.j.id, sig: "" }); await remindSend(true); await remindAsk(); toast("<b>Reminders are on.</b> Send yourself a test to see one.", "goal"); if (view === "reminders") route();
  } catch (e) { if (Notification.permission === "denied" && view === "reminders") { route(); return; } note.textContent = Notification.permission === "default" ? "No answer to the permission question yet. Tap the button again." : "This device could not sign up: " + e.message; }
}
async function remindOff(id, note) {
  var r = await remindCall("/push/off", { id: id }); if (r.err) { note.textContent = remindSay(r.err) + " Nothing was changed."; return; }
  if (id === remindCfg().id) { remindSave({ id: "" }); try { var reg = await navigator.serviceWorker.getRegistration(), s = reg && await reg.pushManager.getSubscription(); if (s) await s.unsubscribe(); } catch (e) {} }
  await remindAsk(); if (view === "reminders") route();
}
async function remindTest(note) {
  var d = RM.got && RM.got.devices.filter(function (x) { return x.id === remindCfg().id; })[0]; if (!d) return; note.textContent = "Sending.";
  var r = await remindCall("/push/test", { id: d.id, body: await rmLock(d, rmNote({ id: "test", title: "This is a reminder from Ascend", body: "Deadlines, wind-down and big releases will look like this.", go: "#/reminders" }, location.origin + location.pathname)) });
  note.textContent = r.err ? remindSay(r.err) + (r.status ? " It answered with code " + (+r.status || 0) + "." : "") : "Sent. It should arrive within a few seconds. If it does not, check Settings, Notifications, Ascend, and any Focus that is on.";
}

/* ---- the page ---- */
var BELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10z"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/></svg>';
var RM_TRACK = { today: "es", eve: "he", bed: "math250", econ: "poker" }, RM_GLYPH = { today: "!", eve: "→", bed: "☾", econ: "$" };
function remindWhen(t) { var k = dayKey(t), d = lifeDay(k); return d.charAt(0).toUpperCase() + d.slice(1) + ", " + worldTime(t); }
function drawReminders(box) {
  var c = newsCfg(), G = RM.got, mine = !!G && G.devices.some(function (d) { return d.id === remindCfg().id; }), L = remindList(), set = rmSet(HUB.plan.remind), why = remindBlock(), note = el("p", "rmnote"); note.setAttribute("role", "status");
  box.innerHTML = '<div class="crumbs"><a href="#/home">Today</a><span>›</span>Reminders</div>';
  var h = el("section", "rmhero" + (mine ? " on" : "")); if (mine) paint(h, "chess"); else { h.style.setProperty("--tc", "var(--k-life)"); h.style.setProperty("--on", "var(--o-life)"); } box.appendChild(h);
  h.innerHTML = '<div class="rmbell" aria-hidden="true">' + BELL + '</div><h1>' + (mine ? "Reminders are on" : "Reminders on your phone") + "</h1><p></p>"; var p = h.querySelector("p"), row = el("div", "row");
  function steps(list) { var o = el("ol", "steps"); list.forEach(function (x) { o.appendChild(el("li", "", x)); }); h.appendChild(o); }
  var say = "Deadlines, your wind-down time and the big economic releases, at most " + set.max + " a day and never while you sleep, train or sit in class.";
  if (STORE.kind !== "local") p.textContent = "This browser is not saving anything, so it cannot sign up. Open Ascend in a normal window.";
  else if (!c.url) {
    /* usually set up already, on another device: its address comes with sync and the passphrase */
    var lk = lifeState(), have = "Your news connector sends them. "; p.textContent = have + (lk === "locked" ? "It is set up on another device: enter your passphrase once here and it connects by itself."
      : !sync.token ? "If it is already set up on another device, turn on sync here with the same token, then enter your passphrase. It connects by itself."
      : lk === "open" ? "Its address has not reached this device yet. Open Ascend on the device where your news works and press Sync now there, then here."
      : "To bring it here from another device, choose a passphrase there and sync, then enter the same passphrase here.");
    if (sync.token && lk === "open") row.appendChild(btn("Sync now", "go", async function () { note.textContent = "Syncing."; await syncNow("by hand"); if (view !== "reminders") return; if (newsCfg().url) route(); else note.textContent = sync.state === "error" ? "Sync failed: " + sync.msg : "Synced, but the address is not there yet."; }));
    else { var l = el("a", "act go", lk === "locked" ? "Enter your passphrase" : !sync.token ? "Turn on sync" : "Open the sync page"); l.href = "#/sync"; row.appendChild(l); }
    if (lk !== "locked") { var a = el("a", "act", "I have no connector yet"); a.href = "#/world/setup"; row.appendChild(a); }
  }
  else if (mine) {
    p.textContent = L.length ? "Next: " + remindWhen(L[0].at) + ". " + L[0].title + "." : "Nothing to remind you of in the next two weeks.";
    row.appendChild(btn("Send a test", "go", function () { remindTest(note); })); row.appendChild(btn("Turn off here", "", function () { remindOff(remindCfg().id, note); }));
  }
  else if (RM.err) { p.textContent = remindSay(RM.err); if (RM.err === "path" || RM.err === "reach") { var x = el("a", "act go", "Deploy it again"); x.href = NEWS_DEPLOY; x.target = "_blank"; x.rel = "noopener"; row.appendChild(x); } var y = el("a", "act", "Connector settings"); y.href = "#/world/setup"; row.appendChild(y); row.appendChild(btn("Try again", "", remindFresh)); }
  else if (why === "install") { p.textContent = say + " On an " + guessDevice() + ", notifications only work in the app on your Home Screen:"; steps(["In Safari, tap Share, then Add to Home Screen.", "Open Ascend from its new icon. It keeps its own storage, so connect sync there first if you have not.", "Come back to this page there and turn reminders on."]); }
  else if (why === "denied") { p.textContent = "Notifications are blocked for Ascend on this device."; steps([remindApple() ? "Open Settings, Notifications, Ascend and allow them." : "Allow notifications for this site in the browser's settings.", "Come back here and turn reminders on."]); }
  else if (why) p.textContent = "This browser cannot receive reminders. On a Mac, use Safari or Chrome. On an iPhone, use the app on your Home Screen, with iOS 16.4 or later.";
  else if (!G) p.textContent = "Asking your connector.";
  else { p.textContent = say; row.appendChild(btn("Turn on for this " + (/^(iPhone|iPad|Mac)$/.test(guessDevice()) ? guessDevice() : "device"), "go", function () { remindOn(note); })); }
  if (row.children.length) h.appendChild(row); h.appendChild(note);

  var g = el("div", "wcols"), s = el("section", "panel"), n = el("section", "panel");
  s.innerHTML = '<div class="sech2"><h3>What to send</h3></div>';
  [["due", "Deadlines", "The evening before, and again on the day. From your calendar, and tasks you marked as a deadline.", "today"], ["bed", "Wind-down", "When to stop, from your bedtime and what is on in the morning.", "bed"], ["econ", "Big economic releases", "Ten minutes before CPI, jobs, GDP, the Fed and the like.", "econ"]].forEach(function (t) {
    var b = el("button", "rmsw", '<span class="pg" aria-hidden="true">' + RM_GLYPH[t[3]] + "</span><span><b>" + t[1] + "</b><small>" + t[2] + '</small></span><i class="sw" aria-hidden="true"></i>'); b.type = "button"; b.id = "rm_" + t[0]; paint(b, RM_TRACK[t[3]]); b.setAttribute("role", "switch"); b.setAttribute("aria-checked", set[t[0]]); b.setAttribute("aria-label", t[1]);
    b.onclick = function () { var o = {}; o[t[0]] = !set[t[0]]; remindSet(o); lifeRedraw("rm_" + t[0]); }; s.appendChild(b);
  });
  s.appendChild(el("p", "f rmmax", "At most, in one day")); var ch = el("div", "chips"); ch.setAttribute("role", "group"); ch.setAttribute("aria-label", "At most, in one day");
  [1, 2, 3, 4, 5].forEach(function (m) { var b = el("button", "chip", String(m)); b.type = "button"; b.id = "rm_max" + m; b.setAttribute("aria-pressed", set.max === m); b.onclick = function () { remindSet({ max: m }); lifeRedraw("rm_max" + m); }; ch.appendChild(b); }); s.appendChild(ch);
  s.appendChild(el("p", "pnote", "On a full day, deadlines go first, then wind-down, then releases."));
  n.innerHTML = '<div class="sech2"><h3>Coming up</h3><span>' + (L.length ? "the next few" : "") + "</span></div>";
  L.slice(0, 6).forEach(function (r, i) { var a = el("a", "rmsg", '<span class="pg" aria-hidden="true">' + RM_GLYPH[r.kind] + "</span><span><small>" + remindWhen(r.at) + "</small><b>" + esc(r.title) + "</b><em>" + esc(r.body) + "</em></span>"); a.href = r.go; a.style.setProperty("--i", i); paint(a, RM_TRACK[r.kind]); n.appendChild(a); });
  if (!L.length) n.appendChild(el("p", "pnote", set.due || set.bed || set.econ ? "Nothing in the next two weeks." : "Everything is switched off."));
  g.appendChild(n); g.appendChild(s); box.appendChild(g);

  if (G && G.devices.length) {
    var d = el("section", "panel"); d.style.marginTop = "18px"; d.innerHTML = '<div class="sech2"><h3>Devices that get them</h3></div>';
    G.devices.forEach(function (v) { var r = el("div", "trow", '<span class="tt"><b>' + esc(v.name) + (v.id === remindCfg().id ? " (this one)" : "") + "</b><small>" + (v.err ? "The last one was refused (" + (+v.err || 0) + "). Turn it off and on again there" : v.last ? "Last one " + fmtAgo(v.last) : "None sent yet") + "</small></span>"); r.appendChild(btn("Turn off", "ghost sm", function () { remindOff(v.id, note); })); d.appendChild(r); });
    if (G.until && L.length) d.appendChild(el("p", "pnote", "Set until " + remindWhen(G.until) + ". Opening Ascend on any synced device sets the days after that.")); box.appendChild(d);
  }
  box.appendChild(el("p", "pnote", "Each reminder is locked on this device before it leaves. Your connector sees when to send one and what kind it is, but not what it says, and Apple's notification service cannot read it either." + (sync.token ? sync.auto && lifeState() !== "open" ? ' Tasks added on another device are only included once you <a href="#/goals">enter your passphrase</a> on both.' : "" : ' <a href="#/sync">Turn on sync</a> so a deadline added on another device counts too.')));
  if (c.url && Date.now() - RM.asked > 60000) { RM.asked = Date.now(); remindFresh(); }
}
async function remindFresh() { await remindAsk(); if (view === "reminders" && !(document.activeElement && document.activeElement.id.indexOf("rm_") === 0)) route(); }
/* the way in from Tasks and Sync, on a device that could get reminders and does not yet */
function remindMine() { var id = remindCfg().id; return !!id && !!newsCfg().url && (!RM.got || RM.got.devices.some(function (d) { return d.id === id; })); }
function drawRemindCta(box) {
  if (STORE.kind !== "local" || remindMine() || remindBlock() === "none") return;
  var g = guessDevice(), a = el("a", "rmcta", '<span class="rmbell" aria-hidden="true">' + BELL + "</span><span><b>Get notifications on this " + (/^(iPhone|iPad|Mac)$/.test(g) ? g : "device") + '</b><small>Deadlines, wind-down and big economic releases.</small></span><i class="act">Set up</i>');
  a.href = "#/reminders"; a.style.setProperty("--tc", "var(--k-life)"); a.style.setProperty("--on", "var(--o-life)"); box.appendChild(a);
}
function drawRemindLink() { var p = el("section", "panel"); p.style.marginTop = "16px"; p.innerHTML = '<div class="ph"><h3>Reminders</h3></div><p class="pnote">Deadlines, wind-down and big economic releases on your phone, with a daily limit.</p>'; var a = el("a", "act sm", "Open reminders"); a.href = "#/reminders"; a.style.marginTop = "12px"; p.appendChild(a); return p; }
