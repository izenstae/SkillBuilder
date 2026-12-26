/* ============================================================
   UI 4f: Health, at #/health/<page>, and its card on the front page.
   The rules live in sb/health.js; the numbers come through the WHOOP
   connector (44_week.js has its settings and the morning's score).
   Health data stays in this browser: HEALTH_KEY is in neither the
   sync file nor the backup. Another device fills its own from WHOOP.
   ============================================================ */
var HEALTH = hlNew(), healthBusy = false;
(function () { try { HEALTH = hlNorm(JSON.parse(STORE.get(HEALTH_KEY) || "null")); } catch (e) {} })();
function healthSave() { try { STORE.set(HEALTH_KEY, JSON.stringify(HEALTH)); } catch (e) {} }
/* ask at most every 20 minutes; the first time, and after a new permission, for three months at once */
async function healthFetch(force) {
  var c = whoopCfg(), now = Date.now(), wait = HEALTH.state === "old" ? 6 * 3600000 : HEALTH.state === "ok" ? 20 * 60000 : 5 * 60000;
  if (!c.url || !c.key || healthBusy || c.state === "off" || !force && now - HEALTH.at < wait && now >= HEALTH.at) return;
  var n = HEALTH.deep ? Math.min(90, Math.max(4, Math.ceil((now - HEALTH.deep) / SRS_DAY) + 3)) : 90, before = HEALTH.missing;
  healthBusy = true; var j = await whoopCall("GET", "/health?days=" + n); healthBusy = false;
  if (whoopCfg().url !== c.url || whoopCfg().key !== c.key) return;   /* disconnected meanwhile */
  try { var kept = JSON.parse(STORE.get(HEALTH_KEY) || "null"); if (kept && kept.at > HEALTH.at) HEALTH = hlNorm(kept); } catch (e) {}   /* another tab was here */
  var H = j.error ? null : hlTake(HEALTH, j, lfAdd(todayKey(), -(n - 1))), more = false;
  if (H) { more = !!HEALTH.deep && before.some(function (s) { return H.missing.indexOf(s) < 0; }); HEALTH = H; HEALTH.deep = more ? 0 : now; HEALTH.state = "ok"; }
  else HEALTH.state = j.error === "path" ? "old" : j.error || "whoop";   /* "old": a connector from before this page */
  HEALTH.at = now; healthSave();
  if (more) return healthFetch(true);
  if (view === "home" && !lifeEditing()) homeRedraw(); else if ((view === "health" || view === "recovery") && !healthTyping()) { var y = window.scrollY; route(); window.scrollTo(0, y); }
}
function healthTyping() { var a = document.activeElement; return !!a && a.tagName === "INPUT"; }
/* everything known here: WHOOP's rows, the scores typed in, and the nights kept before there were rows */
function healthAll() {
  var c = whoopCfg(), hist = c.hist && typeof c.hist === "object" ? c.hist : {}, D = {};
  Object.keys(HEALTH.days).forEach(function (k) { D[k] = Object.assign({}, HEALTH.days[k]); });
  Object.keys(hist).forEach(function (k) { var h = hist[k] || [], r = D[k] = D[k] || {}; if (r.slept == null && h[0] != null) r.slept = h[0]; if (r.need == null && h[1] != null) r.need = h[1]; });
  Object.keys(plReady).forEach(function (k) { (D[k] = D[k] || {}).rec = plReady[k]; });
  return Object.assign({}, HEALTH, { days: D });
}
function healthBand(v) { return v == null ? "" : v < 34 ? "low" : v < 67 ? "mid" : "high"; }
function healthGame(k) { return plGameDay(HUB.plan, plKeyDate(k).getDay(), k); }
function healthCtx() {
  var t = todayKey(), wd = plKeyDate(t).getDay(), g = null;
  for (var i = 1; i < 4 && !g; i++) { var k = lfAdd(t, i), b = plBusy(HUB.plan, plKeyDate(k).getDay(), k).filter(plIsGame)[0]; if (b) g = { in: i, n: b.n }; }
  return { ready: plReady[t], bed: HUB.plan.rest === 0 ? null : plNight(HUB.plan, wd, t).bed, rest: HUB.plan.rest === 0 ? 0 : HUB.plan.rest == null ? 8.5 : HUB.plan.rest, game: g, fmt: plFmt };
}
function healthStudy() { var out = {}; Object.keys(plog).forEach(function (k) { out[k] = { n: plog[k].n || 0, ok: plog[k].ok || 0 }; }); return out; }

/* ---- pieces ---- */
function healthDial(frac, big, small, label) {
  var c = 2 * Math.PI * 42, f = frac == null ? 0 : Math.max(0, Math.min(1, frac));
  return '<div class="hdial"><div><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bg" cx="50" cy="50" r="42"/>' + (f ? '<circle class="fg" cx="50" cy="50" r="42" stroke-dasharray="' + (c * f).toFixed(1) + " " + c.toFixed(1) + '" style="--c:' + (c * f).toFixed(1) + '" transform="rotate(-90 50 50)"/>' : "") + "</svg><b>" + big + (small ? "<small>" + small + "</small>" : "") + "</b></div><span>" + label + "</span></div>";
}
function healthDials(r) {
  return '<div class="hdials">' + healthDial(r.rec == null ? null : r.rec / 100, r.rec == null ? "–" : r.rec + "%", "", "Recovery") + healthDial(r.slept != null && r.need ? r.slept / r.need : null, r.slept == null ? "–" : healthClock(r.slept), r.need ? "of " + healthClock(r.need) : "", "Sleep") + healthDial(r.strain == null ? null : r.strain / 21, r.strain == null ? "–" : r.strain.toFixed(1), "", "Strain so far") + "</div>";
}
function healthClock(h) { var m = Math.round(h * 60); return Math.floor(m / 60) + ":" + ("0" + m % 60).slice(-2); }
function healthDate(k) { return plKeyDate(k).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); }
/* one bar a day. The pointer, a finger or the arrow keys read any day off it; the last one is read when nothing is pointed at.
   o: { name, max, val(row), cls(row), tip(row), mark(row): a line across the bar, parts(row): [[class, amount]] stacked from the foot } */
function healthBars(keys, D, o) {
  var f = el("div", "hbars"), read = el("p", "wread"), g = el("div", "hb"), has = keys.map(function (k) { return o.val(D[k] || {}) != null; }), last = has.lastIndexOf(true);
  keys.forEach(function (k) {
    var r = D[k] || {}, v = o.val(r), p = function (x) { return (100 * Math.min(1, x / o.max)).toFixed(1) + "%"; }, c = el("div");
    c.innerHTML = (v == null ? "" : o.parts ? o.parts(r).filter(function (x) { return x[1] > 0; }).map(function (x) { return '<i class="' + x[0] + '" style="height:' + p(x[1]) + '"></i>'; }).join("") : '<i class="' + o.cls(r) + '" style="height:' + p(v) + '"></i>') + (o.mark && o.mark(r) != null ? '<u style="bottom:' + p(o.mark(r)) + '"></u>' : ""); g.appendChild(c);
  });
  function at(i) { Array.prototype.forEach.call(g.children, function (c, n) { c.classList.toggle("on", n === i && i !== last); }); read.innerHTML = i < 0 ? "Nothing recorded yet." : (has[i] ? o.tip(D[keys[i]]) : "<b>Nothing recorded</b>") + " " + (keys[i] === todayKey() ? "today" : healthDate(keys[i])); }
  g.tabIndex = 0; g.setAttribute("role", "img"); g.setAttribute("aria-label", o.name + ", " + keys.length + " days. " + (last < 0 ? "" : el("p", "", o.tip(D[keys[last]])).textContent + " " + healthDate(keys[last])));
  var cur = last; g.onpointermove = g.onpointerdown = function (e) { var b = g.getBoundingClientRect(); cur = Math.max(0, Math.min(keys.length - 1, Math.floor(keys.length * (e.clientX - b.left) / b.width))); at(cur); }; g.onpointerleave = g.onblur = function () { cur = last; at(cur); };
  g.onkeydown = function (e) { var d = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0; if (!d) return; e.preventDefault(); cur = Math.max(0, Math.min(keys.length - 1, cur + d)); at(cur); };
  at(last); f.appendChild(read); f.appendChild(g); f.appendChild(el("div", "wx", "<span>" + worldDate(keys[0]) + "</span><span>today</span>")); return f;
}
function healthPanel(title, side, node, note) { var p = el("section", "panel hpan", '<div class="sech2"><h3>' + title + "</h3>" + (side ? "<span>" + side + "</span>" : "") + "</div>"); if (node) p.appendChild(node); if (note) p.appendChild(el("p", "pnote", note)); return p; }
function healthKeys(n) { var t = todayKey(), a = []; for (var i = n - 1; i >= 0; i--) a.push(lfAdd(t, -i)); return a; }
function healthStats(list) { return '<div class="stats">' + list.filter(Boolean).map(function (x) { return '<div class="stat"><b>' + x[0] + "</b><span>" + x[1] + "</span></div>"; }).join("") + "</div>"; }
/* the same numbers as a table, for whoever would rather read them */
function healthTable(keys, D, cols) {
  var rows = keys.slice().reverse().filter(function (k) { return D[k] && cols.some(function (c) { return c[1](D[k]) != null; }); }); if (!rows.length) return el("span");
  return el("details", "help htab", "<summary>See the numbers</summary><div class=\"tbl-scroll\"><table class=\"tbl\"><thead><tr><th>Day</th>" + cols.map(function (c) { return "<th>" + c[0] + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (k) { return "<tr><td>" + healthDate(k) + "</td>" + cols.map(function (c) { var v = c[1](D[k]); return "<td>" + (v == null ? "" : v) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>");
}
function healthAdviceList(box, A) {
  var L = el("div", "hadv"); A.forEach(function (a) {
    var c = el("section", a.tone, "<h3>" + esc(a.t) + "</h3><p>" + esc(a.why) + "</p>");
    if (a.rest) c.appendChild(btn("Plan for " + a.rest + " h", "", function () { HUB.plan.rest = a.rest; HUB.plan.at = Date.now(); saveSoon(); toast("<b>The plan now keeps " + a.rest + " h a night.</b> Study moved to fit.", "goal"); route(); }));
    if (a.id === "short" && !lfGoals(LIFE).some(function (g) { return g.kind === "sleep"; })) { var l = el("a", "act", "Make it a goal"); l.href = "#/goals/new/sleep"; c.appendChild(l); }
    if (a.id === "hard") { var h = el("a", "act", "See today's plan"); h.href = "#/home"; c.appendChild(h); }
    L.appendChild(c);
  }); box.appendChild(L);
}

/* ---- the front page ---- */
function drawHealthCard(box) {
  var t = todayKey(), H = healthAll(), r = H.days[t] || {}, A = Object.keys(H.days).length ? hlAdvice(H, t, healthCtx()) : [], p = el("section", "hcard " + healthBand(r.rec));
  p.innerHTML = '<h3><a href="#/health">Health</a></h3>' + (r.rec == null && r.slept == null ? "" : healthDials(r)); drawReady(p);
  if (A[0]) p.appendChild(el("p", "hone", "<b>" + esc(A[0].t) + ".</b> " + esc(A[0].why))); box.appendChild(p);
}

/* ---- the pages ---- */
var HEALTH_PAGES = [["", "Today"], ["sleep", "Sleep"], ["training", "Training"], ["works", "What works"], ["setup", "Connection"]];
function drawHealth(box, sub, id) {
  if (!HEALTH_PAGES.some(function (x) { return x[0] === sub; }) && !(sub === "n" && HL_VITALS[id])) sub = "";
  var t = todayKey(), H = healthAll(), D = H.days, r = D[t] || {}, band = healthBand(r.rec), any = Object.keys(D).some(function (k) { return Object.keys(D[k]).length; });
  if (sub === "n") { drawVital(box, H, id); healthFetch(); return; }
  var S = hlSleep(D, t, 7), L = hlLoad(D, t), head = {
    "": [r.rec == null ? "Health" : band === "low" ? "Go easy today" : band === "mid" ? "A steady day" : "Ready for a big day", r.rec == null ? any ? "No recovery score yet today." : "Your recovery, sleep and training, and what to do about them." : "Recovery " + r.rec + "%: " + readySay(r.rec) + "."],
    sleep: ["Sleep", S ? "Over the last " + plural(S.n, "night") + " you slept " + hlH(S.slept) + " of the " + hlH(S.need) + " you needed." : "How much, how steady, and how deep."],
    training: ["Training", L ? "Day strain averaged " + L.now.toFixed(1) + " this past week. Your usual is " + L.usual.toFixed(1) + "." : "Strain and workouts, beside your usual."],
    works: ["What works for you", "Your own days, compared with each other: sleep, training and games against recovery and study."],
    setup: ["Connection", "Where the numbers come from, and who can see them: only you."]
  }[sub];
  box.innerHTML = '<div class="vhead hhead ' + (sub ? "" : band) + '"><div><h1>' + head[0] + "</h1><p>" + head[1] + "</p></div>" + (!sub && any ? healthDials(r) : "") + "</div>";
  var nav = el("nav", "subnav"); nav.setAttribute("aria-label", "Health"); nav.innerHTML = HEALTH_PAGES.map(function (x) { return '<a href="#/health' + (x[0] ? "/" + x[0] : "") + '"' + (x[0] === sub ? ' aria-current="page"' : "") + ">" + x[1] + "</a>"; }).join(""); box.appendChild(nav);
  if (sub === "setup") { drawHealthSetup(box); return; }
  if (sub !== "works") healthAsk(box);
  if (sub === "sleep") drawHealthSleep(box, H); else if (sub === "training") drawHealthTraining(box, H); else if (sub === "works") drawHealthWorks(box, H); else drawHealthToday(box, H, any);
  if (H.at && any && H.state && H.state !== "ok" && H.state !== "old") box.appendChild(el("p", "pnote", whoopSay({ state: H.state }) + " Showing what is saved here."));
  healthFetch();
}
/* one step between here and the full page, if there is one */
function healthAsk(box) {
  var c = whoopCfg(), on = c.url && c.state !== "off", t = !on ? ["Connect WHOOP to fill this in", "Until then, the recovery score you type in on Today is kept here.", "Connect WHOOP"] : c.state === "signin" || HEALTH.state === "signin" ? ["WHOOP needs you to sign in again", "Your saved numbers stay.", "Sign in"] : HEALTH.state === "old" ? ["Your connector is from before this page", "Recovery and sleep hours still arrive. The rest needs its newer version.", "See how"] : HEALTH.missing.length ? ["Let Health see your training", "This sign-in covers recovery and sleep. Strain, workouts and heart rate zones need two more permissions.", "Two steps"] : null;
  if (!t) return; var p = el("section", "hask", "<div><b>" + t[0] + "</b><p>" + t[1] + "</p></div>"), a = el("a", "act go", t[2]); a.href = "#/health/setup"; p.appendChild(a); box.appendChild(p);
}
function drawHealthToday(box, H, any) {
  var t = todayKey(), D = H.days, A = any ? hlAdvice(H, t, healthCtx()) : [], keys = healthKeys(30);
  if (plReady[t] == null && !(D[t] && D[t].rec != null)) { var q = el("section", "panel hpan"); drawReady(q); box.appendChild(q); }
  if (A.length) { box.appendChild(el("h3", "sech", "What to do with it")); healthAdviceList(box, A); }
  if (!any) { box.appendChild(el("div", "empty", "Nothing recorded yet.")); return; }
  var day = [t, lfAdd(t, -1)].filter(function (k) { return D[k] && Object.keys(HL_VITALS).some(function (f) { return D[k][f] != null; }); })[0];
  if (day) {
    box.appendChild(el("h3", "sech", day === t ? "This morning, against your usual" : "Yesterday morning, against your usual")); var g = el("div", "wgraphs");
    hlSigns(D, day).forEach(function (s) {
      var V = HL_VITALS[s.f], a = el("a", "panel wg hsign" + (s.bad ? " bad" : "")), h = hlPast(D, s.f, t, 30); a.href = "#/health/n/" + s.f;
      a.innerHTML = "<div><span>" + V.n + "</span><b>" + hlNum(s.f, s.v) + " <small>" + V.unit + "</small></b><em>" + (!s.u ? "Your usual shows after ten mornings" : s.out ? (s.out > 0 ? "Above" : "Below") + " your usual " + hlNum(s.f, s.u.lo) + " to " + hlNum(s.f, s.u.hi) : "Inside your usual " + hlNum(s.f, s.u.lo) + " to " + hlNum(s.f, s.u.hi)) + "</em></div>";
      if (h.length > 2) a.appendChild(worldChart(h, healthOpts(s.f, s.u, true))); g.appendChild(a);
    }); box.appendChild(g);
  }
  if (keys.some(function (k) { return D[k] && D[k].rec != null; })) {
    var R = hlPast(D, "rec", t, 30), m = R.reduce(function (a, x) { return a + x[1]; }, 0) / R.length, p = healthPanel("Recovery", "last 30 days", healthBars(keys, D, { name: "Recovery", max: 100, val: function (r) { return r.rec; }, cls: function (r) { return healthBand(r.rec); }, tip: function (r) { return "<b>" + r.rec + "%</b>"; } }), "Average " + Math.round(m) + "% over " + plural(R.length, "day") + ". Under 34% is red and 67% or more is green, as in WHOOP. A red morning makes a small study day with nothing new but schoolwork.");
    p.appendChild(healthTable(keys, D, [["Recovery", function (r) { return r.rec == null ? null : r.rec + "%"; }]].concat(Object.keys(HL_VITALS).map(function (f) { return [HL_VITALS[f].n, function (r) { return r[f] == null ? null : hlNum(f, r[f]); }]; })))); box.appendChild(p);
  }
}
function healthOpts(f, u, small) { return { name: HL_VITALS[f].n, fmt: function (v) { return hlNum(f, v); }, when: worldDate, small: small, ref: u ? [u.m, "your usual, " + hlNum(f, u.m)] : null, least: HL_VITALS[f].dp ? .1 : 1 }; }
/* one sign: its past, and what moves it */
function drawVital(box, H, f) {
  var t = todayKey(), V = HL_VITALS[f], h = hlPast(H.days, f, t, 90), last = h[h.length - 1], u = last && hlUsual(H.days, f, last[0]), side = el("div", "wside"), g = el("div", "wcols");
  box.innerHTML = '<div class="crumbs"><a href="#/health">Health</a><span>›</span>' + V.n + '</div><div class="vhead hhead"><div><h1>' + (last ? hlNum(f, last[1]) + " " + V.unit : V.n) + "</h1><p>" + V.n + (last ? ", " + (last[0] === t ? "this morning" : healthDate(last[0])) : "") + "." + (u ? " Your usual is " + hlNum(f, u.lo) + " to " + hlNum(f, u.hi) + "." : "") + "</p></div></div>";
  var p = healthPanel("Its past", h.length > 2 ? "last " + Math.round((plKeyDate(t) - plKeyDate(h[0][0])) / SRS_DAY + 1) + " days" : "", h.length > 2 ? worldChart(h, healthOpts(f, u)) : null, h.length > 2 ? "" : "Not enough mornings yet for a graph.");
  if (h.length) p.appendChild(healthTable(h.map(function (x) { return x[0]; }), H.days, [[V.n + ", " + V.unit, function (r) { return r[f] == null ? null : hlNum(f, r[f]); }]]));
  side.appendChild(el("section", "panel", '<div class="sech2"><h3>What it is</h3></div><p class="wa">' + V.what + '</p><p class="pnote">Your usual is the middle of your own last four weeks. This is not a medical reading. If something feels wrong, talk to your athletic trainer or a doctor.</p>'));
  g.appendChild(p); g.appendChild(side); box.appendChild(g);
}
function drawHealthSleep(box, H) {
  var t = todayKey(), D = H.days, keys = healthKeys(30), S = hlSleep(D, t, 7), T = hlSteady(D, t), n14 = healthKeys(14).filter(function (k) { return D[k] && hlWake(D[k]) != null; }), st = keys.filter(function (k) { return D[k] && D[k].deep != null && D[k].light != null; });
  if (!keys.some(function (k) { return D[k] && D[k].slept != null; })) { box.appendChild(el("div", "empty", "No nights recorded yet.")); return; }
  var nap = hlPast(D, "nap", t, 7);
  if (S) box.appendChild(healthPanel("This past week", "", el("div", "", healthStats([[S.full + " of " + S.n, "full nights"], [hlH(S.gap), "short, on average"], T && [plFmt(Math.round(T.bed / 5) * 5), "usual bedtime"], T && [plFmt(Math.round(T.wake / 5) * 5), "usual wake time"], T && ["± " + hlH(T.bedOff / 60), "bedtime strays by"], nap.length && [plural(nap.length, "nap"), "this week"]])), "A full night is within half an hour of what WHOOP says you needed."));
  var p = healthPanel("Hours", "last 30 nights", healthBars(keys, D, { name: "Sleep", max: 11, val: function (r) { return r.slept; }, cls: function (r) { return r.need != null && r.slept < r.need - 1 ? "low" : hlFull(r) || r.need == null ? "high" : "mid"; }, mark: function (r) { return r.slept == null ? null : r.need; }, tip: function (r) { return "<b>" + hlH(r.slept) + "</b> " + (r.need ? "of " + hlH(r.need) + " needed," : ""); } }), '<span class="hkey"><span><i class="high"></i>full night</span><span><i class="mid"></i>up to an hour short</span><span><i class="low"></i>more than an hour short</span><span><u></u>what you needed</span></span>');
  p.appendChild(healthTable(keys, D, [["Slept", function (r) { return r.slept == null ? null : hlH(r.slept); }], ["Needed", function (r) { return r.need == null ? null : hlH(r.need); }], ["Bed", function (r) { return r.bed == null ? null : plFmt(r.bed); }], ["Up", function (r) { return r.wake == null ? null : plFmt(r.wake); }], ["Deep", function (r) { return r.deep == null ? null : hlH(r.deep); }], ["REM", function (r) { return r.rem == null ? null : hlH(r.rem); }], ["Light", function (r) { return r.light == null ? null : hlH(r.light); }], ["Awake", function (r) { return r.awake == null ? null : hlH(r.awake); }]])); box.appendChild(p);
  if (n14.length > 2) box.appendChild(healthPanel("When you sleep", "last 14 nights", healthNights(healthKeys(14), D, T), T ? "Bedtime strays by about " + hlH(T.bedOff / 60) + " and wake time by " + hlH(T.wakeOff / 60) + ". The dashed lines are your averages." : ""));
  if (st.length) box.appendChild(healthPanel("What the nights were made of", "last 30 nights", healthBars(keys, D, { name: "Sleep stages", max: 11, val: function (r) { return r.deep == null || r.light == null ? null : r.slept; }, parts: function (r) { return [["sdeep", r.deep], ["srem", r.rem], ["slight", r.light]]; }, tip: function (r) { return "<b>" + hlH(r.deep) + "</b> deep, <b>" + hlH(r.rem || 0) + "</b> REM, <b>" + hlH(r.light) + "</b> light,"; } }), '<span class="hkey"><span><i class="sdeep"></i>deep</span><span><i class="srem"></i>REM</span><span><i class="slight"></i>light</span></span> A wrist strap estimates the stages, so trust the total more than the split.'));
}
/* each night from bed to waking, on a clock that runs down the side */
function healthNights(keys, D, T) {
  var R = keys.map(function (k) { return D[k] && hlWake(D[k]) != null ? [hlBed(D[k]), hlWake(D[k])] : null; }), ok = R.filter(Boolean), lo = Math.floor(Math.min.apply(null, ok.map(function (x) { return x[0]; })) / 60) * 60, hi = Math.ceil(Math.max.apply(null, ok.map(function (x) { return x[1]; })) / 60) * 60, y = function (m) { return (100 * (m - lo) / (hi - lo)).toFixed(2) + "%"; };
  var step = hi - lo > 720 ? 180 : 120, h = ""; for (var m = Math.ceil(lo / step) * step; m <= hi; m += step) h += '<s style="top:' + y(m) + '"><em>' + plFmt(m) + "</em></s>";
  if (T) h += '<s class="avg" style="top:' + y(T.bed) + '"></s><s class="avg" style="top:' + y(T.wake) + '"></s>';
  return el("div", "hnights", h + '<div class="hn">' + R.map(function (x, i) { return "<div>" + (x ? '<i style="top:' + y(x[0]) + ";height:" + (100 * (x[1] - x[0]) / (hi - lo)).toFixed(2) + '%" title="' + healthDate(keys[i]) + ": " + plFmt(x[0]) + " to " + plFmt(x[1]) + '"></i>' : "") + "<small>" + plKeyDate(keys[i]).toLocaleDateString(undefined, { weekday: "narrow" }) + "</small></div>"; }).join("") + "</div>");
}
function drawHealthTraining(box, H) {
  var t = todayKey(), D = H.days, keys = healthKeys(30), L = hlLoad(D, t), wk = hlWorkouts(H, lfAdd(t, -6), t), all = hlWorkouts(H, lfAdd(t, -29), t);
  if (!all.length && !keys.some(function (k) { return D[k] && D[k].strain != null; })) { box.appendChild(el("div", "empty", "No strain or workouts here yet.")); return; }
  if (keys.some(function (k) { return D[k] && D[k].strain != null; })) {
    var p = healthPanel("Day strain", "last 30 days", healthBars(keys, D, { name: "Day strain", max: 21, val: function (r) { return r.strain; }, cls: function () { return "load"; }, tip: function (r) { return "<b>" + r.strain.toFixed(1) + "</b> of 21"; } }), (L ? "This past week averaged " + L.now.toFixed(1) + " against your usual " + L.usual.toFixed(1) + (L.up ? ": clearly heavier. Protect the nights and keep extra work easy." : L.down ? ": lighter, a good time to recover or add a little." : ": about the same.") + " " : "") + "WHOOP's scale gets steeper toward 21, so going from 15 to 16 takes far more than from 5 to 6.");
    p.appendChild(healthTable(keys, D, [["Strain", function (r) { return r.strain == null ? null : r.strain.toFixed(1); }], ["Energy, kcal", function (r) { return r.kj == null ? null : Math.round(r.kj / 4.184).toLocaleString(); }]])); box.appendChild(p);
  }
  if (wk.length) {
    var Z = [0, 0, 0, 0, 0, 0], tot = 0; wk.forEach(function (w) { (w.zones || []).forEach(function (m, i) { Z[i] += m; tot += m; }); });
    var z = el("div", "", healthStats([[wk.length, wk.length === 1 ? "workout" : "workouts"], [hlH(wk.reduce(function (a, w) { return a + w.min; }, 0) / 60), "in all"], tot && [hlH((Z[4] + Z[5]) / 60), "in the two hardest zones"]]) + (tot ? '<div class="hzones">' + ["Rest", "Warm-up", "Easy", "Steady", "Hard", "All out"].map(function (n, i) { return "<div><span>" + n + '</span><span class="hz"><i style="width:' + (100 * Z[i] / Math.max.apply(null, Z)).toFixed(1) + '%"></i></span><b>' + (Z[i] ? hlH(Z[i] / 60) : "0 min") + "</b></div>"; }).join("") + "</div>" : ""));
    box.appendChild(healthPanel("The past seven days", "time in each heart rate zone", z));
  }
  if (all.length) { var l = el("div", "hwork"); all.slice(0, 20).forEach(function (w) { l.appendChild(el("div", "", "<span><b>" + esc(healthSport(w.sport)) + "</b><small>" + (w.d === t ? "Today" : healthDate(w.d)) + " at " + plFmt(w.f) + ", " + hlH(w.min / 60) + (w.avg ? ", average " + w.avg + " bpm" : "") + "</small></span><em>" + (w.strain == null ? "not scored" : w.strain.toFixed(1) + "<small>strain</small>") + "</em>")); }); box.appendChild(healthPanel("Workouts", all.length > 20 ? "the latest 20 of " + all.length + " in 30 days" : plural(all.length, "workout") + " in 30 days", l)); }
}
function healthSport(s) { s = s.replace(/[-_]+/g, " ").trim() || "workout"; return s.charAt(0).toUpperCase() + s.slice(1); }
function drawHealthWorks(box, H) {
  var P = hlPatterns(H, todayKey(), healthStudy(), healthGame), g = el("div", "hworks"), rank = { clear: 0, even: 1, few: 2 };
  P.map(function (p, i) { return [p, i]; }).sort(function (a, b) { return rank[a[0].say] - rank[b[0].say] || a[1] - b[1]; }).forEach(function (x) {
    var p = x[0], c = el("section", "panel " + p.say), bar = function (v, n, name, top) { return '<div class="hw' + (top ? " more" : "") + '"><b>' + Math.round(v) + '%</b><span class="hz"><i style="width:' + Math.round(v) + '%"></i></span><small>' + name + ", " + plural(n, "day") + "</small></div>"; };
    c.innerHTML = "<h3>" + p.q + "</h3><p>" + (p.say === "few" ? "Not enough days yet. It needs eight of each kind, and has " + p.na + " and " + p.nb + "." : p.say === "even" ? "No clear difference so far." : healthSays(p)) + "</p>" + (p.say === "few" ? "" : bar(p.a, p.na, p.an, p.a > p.b) + bar(p.b, p.nb, p.bn, p.b > p.a) + '<p class="hwu">' + p.unit.replace(/^% /, "Average % ") + "</p>"); g.appendChild(c);
  });
  box.appendChild(g); box.appendChild(el("p", "pnote", "From your last four months of days in this browser. \"Clear\" means the gap is well past what luck usually gives. It shows what goes together, not what causes it, and WHOOP counts sleep in its recovery score. Study days count from " + HL_MIN_ANSWERS + " answers."));
}
function healthSays(p) {
  var d = Math.max(1, Math.round(Math.abs(p.a - p.b))), up = p.a > p.b, say = { sleep: ["A full night is worth about " + d + " points of recovery to you.", "Oddly, your short nights come with " + d + " points more recovery."], bed: ["Earlier nights come with " + d + " points more recovery.", "Later nights come with " + d + " points more recovery."], load: ["You bounce back: " + d + " points more after hard days.", "A hard day costs you about " + d + " points the next morning. Plan the lighter things there."], game: ["Mornings after a game or a trip run " + d + " points higher.", "A game or a trip costs about " + d + " points the next morning. Keep that morning light."], study: ["You get " + d + " more answers in a hundred right after a full night.", "You get " + d + " more in a hundred right after a short night."], green: ["On green days you get " + d + " more answers in a hundred right. Save new lessons for them.", "You get " + d + " fewer in a hundred right on green days."] }[p.id];
  return up ? say[0] : say[1];
}
function drawHealthSetup(box) {
  var c = whoopCfg(), on = c.url && c.state !== "off", old = HEALTH.state === "old", less = HEALTH.missing.length;
  if (on && (old || less)) {
    var p = healthPanel("Let Health see everything", "about three minutes"), o = el("ol", "steps"), dash = '<a href="https://developer-dashboard.whoop.com" target="_blank" rel="noopener">WHOOP developer dashboard</a>', note = el("p", "pnote"); note.setAttribute("role", "status");
    if (old) o.appendChild(el("li", "", 'Update the connector. In <a href="https://dash.cloudflare.com" target="_blank" rel="noopener">Cloudflare</a>, open it under Workers and look at Deployments. If it is linked to the SkillBuilder repository, retry the latest build there. If not, <a href="' + WHOOP_DEPLOY + '" target="_blank" rel="noopener">deploy it again</a> with the same client ID, client secret and key, then enter its new address below.'));
    o.appendChild(el("li", "", "In the " + dash + ", edit your app and tick <b>read:cycles</b> and <b>read:workout</b>. Leave the others ticked."));
    var li = el("li", "", "Sign in to WHOOP again and allow them. Everything already here stays."); if (!old) { var r = el("div", "row"); r.style.marginTop = "10px"; r.appendChild(btn("Sign in to WHOOP", "go sm", function () { whoopSignIn(note); })); li.appendChild(r); } o.appendChild(li);
    p.appendChild(o); p.appendChild(note); if (old) { var k = el("div", "row"); k.appendChild(btn("Check again", "ghost sm", function () { healthFetch(true); })); p.appendChild(k); } box.appendChild(p);
  }
  box.appendChild(drawWhoop());
  var q = healthPanel("Private", "", null, "Heart rate, sleep and workouts go from WHOOP through your own connector to this browser and stop there. They are not in the sync, not in the backup file, and not on the public page. A device you connect gets its own copy from WHOOP. A health goal's title syncs with your other goals, locked."); q.style.marginTop = "16px";
  if (Object.keys(HEALTH.days).length) { var x = btn("Remove health data from this device", "danger sm", function () { if (!x.dataset.armed) { x.dataset.armed = "1"; x.textContent = "WHOOP keeps its own copy. Click again to remove"; return; } HEALTH = hlNew(); healthSave(); whoopSave({ hist: {} }); toast("Removed from this device.", ""); route(); }), rr = el("div", "row"); rr.style.marginTop = "12px"; rr.appendChild(x); q.appendChild(rr); }
  box.appendChild(q);
}
