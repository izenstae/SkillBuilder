/* ============================================================
   UI 4c: Canvas. Scores fill themselves in through your own
   connector (news/src/canvas.js), which holds the access token and
   only reads. The token passes through this page once, on its way
   there, and is never kept here. What Canvas says about a course is
   made into parts and scores by sb/grades.js; they are saved, locked
   and synced with the typed ones. The connector's last answer stays
   in this browser, out of the sync and the backup.
   ============================================================ */
var CANVAS_KEY = "sb-canvas-v1", CANVAS = canvasLoad(), canvasBusy = false, canvasTried = 0;
function canvasLoad() { var c = null; try { c = JSON.parse(STORE.get(CANVAS_KEY) || "null"); } catch (e) {} return Object.assign({ at: 0, err: "", host: "", courses: [] }, c && Array.isArray(c.courses) ? c : {}); }
function canvasSave() { try { STORE.set(CANVAS_KEY, JSON.stringify(CANVAS)); } catch (e) {} }
function canvasOn() { return !!newsCfg().url && CANVAS.at > 0; }
function canvasSay(e) {
  return { url: "That is not your school's Canvas address. Open Canvas in a browser, sign in, and copy the address from there.", token: "Canvas did not accept the token. It may have ended, because schools limit how long one lasts. Make a new one and paste it here.",
    sources: "Canvas did not answer. The last scores are still here.", offline: "The connector could not be reached. The last scores are still here.", key: "The connector did not accept its key.", setup: "The connector is missing its APP_KEY.",
    path: "Your connector is from before Canvas was added. Deploy it again." }[e] || "The connector gave an answer the app could not read.";
}
async function canvasAsk(route, body) {
  var c = newsCfg();
  try { var q = await fetch(c.url + route, Object.assign({ headers: { authorization: "Bearer " + c.key }, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" }, body == null ? {} : { method: "POST", body: body })), j = await q.json(); return q.ok ? { j: j } : { err: String(j && j.error || "bad"), why: String(j && j.why || "") }; } catch (e) { return { err: "offline" }; }
}
/* the answer, or null when it is not one */
function canvasTake(j) {
  if (!j || !Array.isArray(j.courses)) return false;
  CANVAS = { at: j.at || Date.now(), err: "", host: String(j.host || ""), courses: j.courses.filter(function (k) { return k && k.id && Array.isArray(k.groups) && k.groups.every(function (g) { return g && Array.isArray(g.scores); }); }) }; canvasSave(); return true;
}
/* write what is new into the store. Returns the number of scores that are new or changed */
function canvasApply() {
  if (lifeHold || !CANVAS.courses.length) return 0;
  var n = 0, any = false, now = Date.now(), put = function (part, id, o) { LIFE[part][id] = Object.assign({ id: id }, LIFE[part][id], o, { at: now }); any = true; };
  gradeClasses().forEach(function (c) {
    var k = grCanvas(c, CANVAS.courses); if (!k) return;
    var r = grPull(LIFE, c, k, function (t) { return t ? dayKey(t) : ""; });
    if (r.parts) put("classes", c.id, { parts: r.parts, auto: true });
    r.put.forEach(function (s) { put("scores", s.id, s); if (!s.del) n++; });
  });
  if (any) lifeSave(); return n;
}
/* every 15 minutes at most, and once a day where Canvas is not set up */
async function canvasFetch(force) {
  var now = Date.now(), c = newsCfg(); if (canvasBusy || !c.url || !c.key || !/^https?:$/.test(location.protocol)) return;
  if (!force && now - canvasTried < (canvasOn() || !canvasTried ? 9e5 : 864e5)) return;
  canvasBusy = true; canvasTried = now; var g = await canvasAsk("/canvas"), was = CANVAS.err, n = 0; canvasBusy = false; if (newsCfg().url !== c.url) return;
  if (g.j && canvasTake(g.j)) n = canvasApply();
  else if (g.err === "none") { if (CANVAS.at) { CANVAS = { at: 0, err: "", host: "", courses: [] }; canvasSave(); } }
  else if (CANVAS.at) { CANVAS.err = g.err || "bad"; canvasSave(); }
  if (n) toast("<b>Canvas:</b> " + plural(n, "new or changed score") + ". <a href='#/school/grades'>See your grades</a>", "");
  if ((n || force || was !== CANVAS.err || gradesOpen()) && (gradesOpen() || view === "home" && n) && !lifeEditing()) lifeRedraw();
}
function canvasWhen() { var m = Math.round((Date.now() - CANVAS.at) / 60000); return m < 2 ? "just now" : m < 60 ? m + " minutes ago" : dayKey(CANVAS.at) === todayKey() ? "today at " + new Date(CANVAS.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : lifeDay(dayKey(CANVAS.at)); }

/* the panel on Grades: connect, or what it is doing */
function drawCanvas(box) {
  var p = el("section", "panel lform cvp"), on = canvasOn(), ask = !on || CANVAS.err === "token"; p.id = "canvas";
  p.innerHTML = '<div class="sech2"><h3>Fill in from Canvas</h3>' + (on ? "<span>checked " + canvasWhen() + "</span>" : "") + "</div>";
  if (!newsCfg().url) { p.appendChild(el("p", "pnote", "Canvas can send your scores and weights here, so you only type what it does not have. It goes through your own connector, the same one that brings the news, because the page itself must never hold the key to your Canvas account.")); var a = el("a", "act go", "Set up the connector"); a.href = "#/world/setup"; a.style.marginTop = "14px"; p.appendChild(a); box.appendChild(p); return; }
  if (on && CANVAS.err) p.appendChild(el("p", "cverr", canvasSay(CANVAS.err))); else if (on) p.appendChild(el("p", "pnote", "Scores and weights come from " + esc(CANVAS.host.replace(/^https:\/\//, "")) + ". The app only reads them. A score you typed yourself is never changed."));
  if (ask) canvasForm(p, on);
  if (on) {
    var used = gradeClasses().map(function (c) { var k = grCanvas(c, CANVAS.courses); return k && k.id; }), more = CANVAS.courses.filter(function (k) { return used.indexOf(k.id) < 0; });
    if (more.length) { p.appendChild(el("h4", "cvh", "Also in Canvas")); more.forEach(function (k) { var r = el("div", "trow", '<span class="tt"><b>' + esc(k.name) + "</b><small>" + (k.now == null ? "No grade there yet" : "Canvas shows " + gradePct(k.now)) + "</small></span>"); r.appendChild(btn("Add", "ghost sm", function () { lifePut("classes", "cv" + k.id, { own: true, name: k.name.slice(0, 60), cv: k.id, parts: grAutoParts(k), auto: k.weighted, goal: GR_GOAL, del: false }); canvasApply(); lifeRedraw(); })); r.lastChild.setAttribute("aria-label", "Add " + k.name); p.appendChild(r); }); }
    var r = el("div", "row"), off = btn("Disconnect", "danger", async function () {
      if (!off.dataset.armed) { off.dataset.armed = "1"; off.textContent = "Scores stay. Click again"; return; }
      var g = await canvasAsk("/canvas/forget", ""); if (g.err) { toast(canvasSay(g.err), ""); return; } CANVAS = { at: 0, err: "", host: "", courses: [] }; canvasSave(); toast("Canvas is disconnected and the connector forgot the token.", ""); lifeRedraw();
    });
    r.style.marginTop = "14px"; r.appendChild(btn("Check now", "", function () { this.disabled = true; this.textContent = "Checking"; canvasFetch(true); })); r.appendChild(off); p.appendChild(r);
  }
  box.appendChild(p);
}
function canvasForm(p, again) {
  var f = el("form"), g = el("div", "grid2"), u = lifeInput("yourschool.instructure.com", CANVAS.host.replace(/^https:\/\//, "")), t = lifeInput("", "", 300), b = btn(again ? "Use the new token" : "Connect", "go", null), note = el("p", "pnote"), r = el("div", "row"), ol = el("ol", "steps");
  if (!again) p.appendChild(el("p", "pnote", "It takes an access token from Canvas. The token opens your whole account, so it goes straight to your own connector and is not kept on this page. Never put it in a chat or an email."));
  ["In Canvas on a computer, open Account, then Settings.", "Under Approved Integrations, choose New Access Token. Write Ascend as the purpose and pick the latest end date it allows. Your school decides how long that is.", "Copy the token and paste it here. Canvas shows it only once."].forEach(function (x) { ol.appendChild(el("li", "", x)); }); f.appendChild(ol);
  u.autocapitalize = "off"; u.spellcheck = false; u.inputMode = "url"; t.type = "password"; t.autocomplete = "new-password"; b.type = "submit"; note.setAttribute("role", "status");
  g.appendChild(lifeField("cvurl", "Your school's Canvas address", u)); g.appendChild(lifeField("cvtoken", "Access token", t)); f.appendChild(g); r.appendChild(b); f.appendChild(r); f.appendChild(note);
  f.onsubmit = async function (e) {
    e.preventDefault(); if (!u.value.trim() || !t.value.trim()) { note.textContent = "Fill in both the address and the token."; (u.value.trim() ? t : u).focus(); return; }
    b.disabled = true; note.textContent = "Asking Canvas."; var x = await canvasAsk("/canvas/setup", JSON.stringify({ url: u.value.trim(), token: t.value.trim() })); b.disabled = false;
    if (!x.j || !canvasTake(x.j)) { note.textContent = canvasSay(x.err); return; }
    t.value = ""; canvasTried = Date.now(); var n = canvasApply(); toast("<b>Canvas is connected.</b> " + (n ? plural(n, "score") + " filled in." : "No graded work there yet for your classes."), "goal"); lifeRedraw();
  };
  p.appendChild(f);
}
/* on a class's page: which Canvas course it is, scores without a place, and Canvas's own weights and number */
function drawCanvasClass(box, c) {
  if (!canvasOn()) return;
  var k = grCanvas(c, CANVAS.courses), p = el("section", "panel lform"), s = lifeSelect([["-", "None"]].concat(CANVAS.courses.map(function (x) { return [x.id, x.name]; })), k ? k.id : "-");
  p.innerHTML = '<div class="sech2"><h3>From Canvas</h3><span>checked ' + canvasWhen() + "</span></div>"; p.appendChild(lifeField("cvcourse", "Course in Canvas", s));
  s.onchange = function () { lifePut("classes", c.id, { cv: s.value, map: {} }); canvasDrop(c.id, s.value); canvasApply(); s.blur(); lifeRedraw(); };
  if (k) {
    var r = grPull(LIFE, c, k, function () { return ""; });
    if (k.now != null) p.appendChild(el("p", "pnote", "Canvas itself shows <b>" + gradePct(k.now) + "</b>. The two can differ, because Canvas " + (k.weighted ? "counts points inside each part" : "has no weights for this course and just adds up points") + (c.auto ? "" : ", while this page follows your syllabus") + "."));
    if (!c.parts.length) p.appendChild(el("p", "pnote", "Canvas has no weights for this course. Add them from the syllabus and the scores fill in."));
    else r.lost.forEach(function (g) {
      var w = lifeSelect([["", "Choose a part"]].concat(c.parts.map(function (x) { return [x.id, x.n]; })).concat([["-", "Does not count"]]), ""); w.onchange = function () { if (!w.value) return; var m = Object.assign({}, c.map); m[g.id] = w.value; lifePut("classes", c.id, { map: m }); canvasApply(); w.blur(); lifeRedraw(); };
      p.appendChild(lifeField("cvg" + g.id, plural(g.count, "score") + " in “" + esc(g.n) + "” " + (g.count === 1 ? "has" : "have") + " no place yet", w));
    });
    var A = grAutoParts(k); if (c.parts.length && !c.auto && A.length) { var b = btn("Use Canvas's weights", "ghost sm", function () { if (!b.dataset.armed) { b.dataset.armed = "1"; b.textContent = "Replace the weights here? Click again"; return; } canvasSwap(c, A); }); p.appendChild(el("p", "pnote", "Weights in Canvas: " + A.map(function (x) { return esc(x.n) + " " + grRound(x.w) + "%"; }).join(" · ") + ".")); p.appendChild(b); }
  }
  box.appendChild(p);
}
/* the scores of a course this class is no longer tied to */
function canvasDrop(id, cv) { var k = CANVAS.courses.filter(function (x) { return x.id === cv; })[0]; if (k) return; Object.keys(LIFE.scores).forEach(function (s) { var x = LIFE.scores[s]; if (x.cv && x.c === id && !x.del) LIFE.scores[s] = Object.assign({}, x, { del: true, at: Date.now() }); }); lifeSave(); }
/* Canvas's parts in place of the ones here. Typed scores move to the part of the same kind; with none, they keep their old part, which stays on the list */
function canvasSwap(c, A) {
  var keep = c.parts.filter(function (p) { var to = grMatch(A, p.n), S = grScores(LIFE, c.id, p.id).filter(function (s) { return !s.cv; }); if (to) S.forEach(function (s) { LIFE.scores[s.id] = Object.assign({}, s, { p: to, at: Date.now() }); }); return !to && S.length; });
  if (keep.length) toast(esc(keep.map(function (p) { return p.n; }).join(", ")) + " stays too, because it has scores you typed.", "");
  lifePut("classes", c.id, { parts: A.concat(keep), auto: !keep.length, map: {}, fin: "" }); canvasApply(); lifeRedraw();
}
