/* ============================================================
   UI 4d: Polymath, the reading track, at #/polymath/<tab>
   Today (one phone screen, one tap to log), Library (the queue and
   the finish-a-book flow), Fields and Review. The rules live in
   sb/polymath.js; this file draws them and saves what changes.
   ============================================================ */
var PM = null, pmHold = false, pmDraftTimer = 0, pmDraftFn = null;
var PM_TABS = [["today", "Today"], ["library", "Library"], ["fields", "Fields"], ["review", "Review"]];
function pmLoad() {
  var raw = null; pmHold = false;
  try { raw = STORE.get(PM_KEY); } catch (e) {}
  if (!raw) { PM = pmSeed(); return; }
  try { var st = JSON.parse(raw); if (!st || typeof st !== "object" || !st.books) throw new Error("not a shelf"); PM = pmNorm(st); pmMakeCards(PM, todayKey()); }
  catch (e) { try { STORE.set(PM_KEY + ".corrupt", raw); } catch (e2) {} PM = pmSeed(); pmHold = true; }   /* never write over a copy that could not be read */
}
function pmSnapshot() { return PM && !pmHold ? JSON.parse(JSON.stringify(PM)) : null; }
/* another tab may have saved since this one loaded: merge with what is stored rather than overwrite it */
function pmSave() {
  if (pmHold) return;
  try { var raw = STORE.get(PM_KEY), st = raw ? JSON.parse(raw) : null; if (st) PM = pmMerge(st, PM); } catch (e) {}
  try { STORE.set(PM_KEY, JSON.stringify(PM)); } catch (e) { saveState = "error"; drawSaveTag(); return; }
  if (typeof syncSoon === "function") syncSoon();
}
function pmApplySync(x) { if (!x) return; PM = pmNorm(x); pmMakeCards(PM, todayKey()); pmHold = false; try { STORE.set(PM_KEY, JSON.stringify(PM)); } catch (e) { saveState = "error"; } }
pmLoad();
window.addEventListener("storage", function (e) { if (e.key !== PM_KEY || !e.newValue) return; try { PM = pmMerge(JSON.parse(e.newValue), PM); } catch (x) { return; } if (view === "polymath" && !pmEditing()) pmRedraw(); });
/* drafts save as you type; leaving the page, or the tab, writes what is still waiting */
function pmDraft(fn) { clearTimeout(pmDraftTimer); pmDraftFn = fn; pmDraftTimer = setTimeout(pmFlush, 600); }
function pmFlush() { clearTimeout(pmDraftTimer); pmDraftTimer = 0; var f = pmDraftFn; pmDraftFn = null; if (f) f(); }
function pmNoDraft() { clearTimeout(pmDraftTimer); pmDraftTimer = 0; pmDraftFn = null; }
window.addEventListener("pagehide", pmFlush);

/* someone is typing here: a sync that lands now must not redraw the form away */
function pmEditing() { var a = document.activeElement; return view === "polymath" && !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); }
function pmRedraw(focus) { var y = window.scrollY; route(); window.scrollTo(0, y); var f = focus && $(focus); if (f) f.focus({ preventScroll: true }); }
function pmDone(focus) { pmSave(); pmRedraw(focus); }
function pmId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function pmUnits(b, n) { var u = PM_UNITS[b.unit] || PM_UNITS.pages; return n + " " + (n === 1 ? u[0] : u[1]); }
function pmAmount(b, n) { return b.unit === "minutes" ? fmtDur(n * 60) : pmUnits(b, n); }
function pmDate(k) { if (!k) return ""; var d = plKeyDate(k), o = { month: "short", day: "numeric" }; if (d.getFullYear() !== new Date().getFullYear()) o.year = "numeric"; return d.toLocaleDateString(undefined, o); }
function pmAdd(kind, ref, n) { var now = Date.now(), e = { id: pmId(), t: now, k: todayKey(), kind: kind, n: n, at: now }; if (kind === "read") { e.b = ref; e.track = PM.books[ref].track; var m = pmTimed(ref, n, now); if (m) e.m = m; } else e.f = ref; PM.log[e.id] = e; return e; }
/* the reading clock: started by hand or by the plan's Start button, stopped by logging pages. Kept in this browser, so closing
   the tab to read on paper does not lose it. A time that cannot be a sitting (forgotten overnight, stopped at once) is dropped */
var PM_TIMER = "sb-polymath-timer";
function pmTimer(id) { try { var t = JSON.parse(STORE.get(PM_TIMER) || "null"); return t && t.b === id && Date.now() - t.t < PM_TIMER_MAX * 6e4 ? t : null; } catch (e) { return null; } }
function pmTimerSet(id) { try { STORE.set(PM_TIMER, id ? JSON.stringify({ b: id, t: Date.now() }) : "null"); } catch (e) {} }
function pmTimed(id, n, now) { var t = pmTimer(id); if (!t || !(n > 0)) return 0; pmTimerSet(null); var m = (now - t.t) / 6e4; return m / n >= 0.3 && m / n <= 10 ? Math.round(m * 10) / 10 : 0; }
/* what the day still asks of this track, for the planner: pages at your own pace, questions due, and practice in a deep field.
   Study in a skill a field is linked to (Swedish) already counts as practice, so the planner is told which skills those are */
function pmRecallEach() { return PM_RECALL_MIN * paceFactor(HUB.pace, "polymath:recall"); }
function pmReadOn(k) { var b = pmActive(PM), D = pmDay(PM, k); return b ? { goal: D.goal, keep: D.min, busy: D.busy, per: pmReadPace(PM, b.id).per, title: b.title, href: "#/polymath/today" } : null; }
function pmPractice(k, planned) {
  var D = pmDay(PM, k), we = PM.set.blockMin > 0 ? pmWeekend(k) : null, fs = pmFields("deep"), left = 0;
  if (!D.busy && fs.length) {
    if (we) { var got = (planned || 0) + we.reduce(function (a, x) { return a + pmDeepOn(PM, x) + pmLinked(x); }, 0); left = (k === we[0] ? Math.ceil(PM.set.blockMin / 2) : PM.set.blockMin) - got; }   /* the weekend block, half of it on each day */
    else left = D.deepNeed - D.deep - pmLinked(k);
  }
  return { left: Math.max(0, Math.round(left)), by: fs.map(function (f) { return f.link; }).filter(Boolean), label: (we ? "Weekend block: " : "Practice: ") + fs.map(function (f) { return f.name; }).join(" or "), href: "#/polymath/today" };
}
function pmDemand(k) {
  var D = pmDay(PM, k), b = pmActive(PM), per = pmReadPace(PM, b && b.id).per, R = pmRecall(PM, k), due = D.busy ? [] : R.due;
  return { name: "Polymath", due: due.length, dueMin: due.length * pmRecallEach(), word: "recall question", dueHref: "#/polymath/today/recall",
    overdue: due.reduce(function (a, c) { return Math.max(a, Math.round((plKeyDate(k) - plKeyDate(R.all[c.id].due)) / SRS_DAY)); }, 0),
    lesson: null, drill: null, apply: null, level: 0, minutes: pmDayMinutes(PM, k, per, pmRecallEach()),
    read: b ? { left: Math.max(0, D.goal - D.read), keep: Math.max(0, D.min - D.read), goal: D.goal, done: D.read, per: per, title: b.title, href: "#/polymath/today", bank: pmBank(PM, k) } : null,
    field: pmPractice(k) };
}
function pmRemove(e) { e = PM.log[e.id] || e; e.del = true; e.at = Date.now(); }
/* 15 minutes of field practice: what was logged here, plus time in a skill track a field is linked to (Swedish) */
function pmLinked(k) { var by = (plog[k] || {}).by || {}; return Object.keys(PM.fields).reduce(function (a, id) { var f = PM.fields[id]; return a + (!f.del && f.kind === "deep" && f.link && by[f.link] ? by[f.link].s / 60 : 0); }, 0); }
function pmFields(kind) { return Object.keys(PM.fields).map(function (k) { return PM.fields[k]; }).filter(function (f) { return !f.del && (!kind || f.kind === kind); }).sort(function (a, b) { return a.ord - b.ord; }); }
function pmStreakNow() { return pmStreak(pmPagesByDay(PM), PM.set.min, todayKey()); }
function pmOwed() { return pmBooks(PM, "finished").filter(function (b) { return PM.notes[b.id] && !PM.notes[b.id].ex; }); }
function pmCardData() {
  var D = pmDay(PM, todayKey()), b = pmActive(PM), s = pmStreakNow(), n = D.busy ? 0 : pmRecall(PM, todayKey()).due.length;
  return { k: "polymath", glyph: "✶", name: "Polymath", lv: b ? b.title : "No book open", meta: D.read + " of " + D.goal + " pages today · " + s.days + "-day streak" + (n ? " · " + n + " to recall" : ""), due: n, bar: D.read / D.goal, color: "var(--gold)" };
}

function drawPolymath(box, parts) {
  var tab = PM_TABS.some(function (t) { return t[0] === parts[0]; }) ? parts[0] : "today", s = pmStreakNow();
  box.appendChild(el("div", "pmhead", '<h1>Polymath</h1><span>' + (s.days ? s.days + "-day streak" : "Streak starts at " + plural(PM.set.min, "page")) + '</span>'));
  var nav = el("nav", "subnav pmnav"); nav.setAttribute("aria-label", "Polymath"); nav.innerHTML = PM_TABS.map(function (t) { var dot = t[0] === "review" && pmReviewDue(PM, todayKey()).open ? "Quarterly review open" : t[0] === "fields" && pmEssayOpen() ? "Monthly essay open" : ""; return '<a href="#/polymath/' + t[0] + '"' + (tab === t[0] ? ' aria-current="page"' : "") + ">" + t[1] + (dot ? '<i class="pmdot" role="img" aria-label="' + dot + '" title="' + dot + '"></i>' : "") + "</a>"; }).join(""); box.appendChild(nav);
  if (pmHold) box.appendChild(el("div", "warn", "The saved copy of this track could not be read, so nothing here is being saved. It is kept in this browser. Restore a backup or sync on the <a href='#/sync'>Sync page</a> to carry on."));
  var body = el("div", "pm"); box.appendChild(body);
  var b = PM.books[parts[2]]; if (b && b.del) b = null;
  if (tab === "today") parts[1] === "settings" ? pmDrawSettings(body) : parts[1] === "recall" ? pmDrawRecall(body) : pmDrawToday(body, s);
  else if (tab === "library" && parts[1] === "book") pmDrawEdit(body, b);
  else if (tab === "library" && parts[1] === "finish" && b) pmDrawFinish(body, b);
  else if (tab === "library" && parts[1] === "explain" && b && PM.notes[b.id]) pmDrawExplain(body, b);
  else if (tab === "library" && parts[1] === "questions" && b && PM.notes[b.id] && !PM.notes[b.id].draft) pmDrawQuestions(body, b);
  else if (tab === "library") pmDrawLibrary(body);
  else if (tab === "fields" && parts[1] === "essay") pmDrawEssay(body, parts[2] || "new");
  else if (tab === "fields" && parts[1] === "make") pmDrawPiece(body, decodeURIComponent(parts[2] || ""), parts[3]);
  else if (tab === "fields" && PM.fields[parts[1]] && !PM.fields[parts[1]].del) pmDrawField(body, PM.fields[parts[1]]);
  else if (tab === "fields") pmDrawFields(body);
  else pmDrawReview(body, parts[1]);
}

/* ============================================================ TODAY ============================================================ */
/* the buttons that log a book: a tap adds, the field sets where you are */
function pmLogger(b, steps, prefix) {
  var w = el("div", "pmlog"), r = el("div", "row pmsteps"), pos = pmPos(PM, b);
  steps.forEach(function (n) { var id = prefix + "add" + n, x = btn("+" + (b.unit === "minutes" ? n + " min" : n), "ghost", function () { pmAdd("read", b.id, n); pmDone(id); }); x.id = id; x.setAttribute("aria-label", "Add " + pmUnits(b, n) + " of " + b.title); r.appendChild(x); });
  w.appendChild(r);
  var f = el("form", "pmset"), lab = el("label", null, b.parts ? "Pages read so far" : b.unit === "pages" ? "I'm on page" : b.unit === "portions" ? "Portions done" : "Minutes heard"), i = el("input");
  i.type = "number"; i.inputMode = "numeric"; i.min = 0; i.step = 1; if (b.pages) i.max = b.pages; i.placeholder = pos; i.id = prefix + "pos"; lab.htmlFor = i.id;
  f.noValidate = true; f.appendChild(lab); f.appendChild(i); var go = btn("Set", "", null); go.type = "submit"; f.appendChild(go);
  f.onsubmit = function (e) { e.preventDefault(); var v = i.value.trim() === "" ? NaN : Math.round(+i.value); if (!(v >= 0)) { i.focus(); return; } if (b.pages && v > b.pages) { st.textContent = "This book is set to " + pmUnits(b, b.pages) + ". Change that under Edit if your copy is longer."; return; } if (v !== pos) pmAdd("read", b.id, v - pos); pmDone(prefix + "pos"); };
  w.appendChild(f);
  var st = el("p", "pmstat"); st.setAttribute("role", "status");
  var last = pmLog(PM).filter(function (e) { return e.kind === "read" && e.b === b.id && e.k === todayKey(); }).pop();
  var tm = prefix === "pmt" ? pmTimer(b.id) : null;
  if (tm) st.textContent = "Reading since " + new Date(tm.t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) + ". ";
  else if (last) { st.textContent = (last.n >= 0 ? pmUnits(b, last.n) + (last.m ? " in " + Math.max(1, Math.round(last.m)) + " min" : "") : "Moved back " + pmUnits(b, -last.n)) + (last.m ? "" : " at " + new Date(last.t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })) + ". "; var u = el("button", "pmlink", "Undo"); u.type = "button"; u.onclick = function () { pmRemove(last); pmDone(prefix + "pos"); }; st.appendChild(u); }
  if (prefix === "pmt") { var x = el("button", "pmlink", tm ? "Cancel" : last ? "Time more" : "Time my reading"); x.type = "button"; x.id = "pmtime"; x.onclick = function () { pmTimerSet(tm ? null : b.id); if (!tm) toast("Reading clock on. Logging your pages stops it.", ""); pmRedraw("pmtime"); }; if (last && !tm) st.appendChild(document.createTextNode(" ")); st.appendChild(x); }
  w.appendChild(st);
  return w;
}
function pmDrawToday(box, s) {
  var k = todayKey(), D = pmDay(PM, k), b = pmActive(PM), deep = D.deep + pmLinked(k);
  var p = el("section", "panel pmcard");
  if (b) {
    var pos = pmPos(PM, b), part = pmPart(PM, b), fin = pmProject(PM, k)[b.id], end = b.pages && pos >= b.pages;
    p.innerHTML = '<div class="pmkick"><span class="kick">' + esc(b.field || "Main book") + '</span><span>' + esc(PM.set.cue) + '</span></div><h2>' + esc(b.title) + '</h2><p class="pmsub">' + (part ? esc(part.title) + ", " + part.at + " of " + part.of + " · " : "") + (b.pages ? pos + " of " + pmUnits(b, b.pages) : pmUnits(b, pos)) + (fin && !end ? " · done about " + pmDate(fin) : "") + '</p><div class="pbar"><span style="width:' + (b.pages ? Math.min(100, 100 * pos / b.pages) : 0) + '%"></span></div>' +
      '<div class="pmcount"><b>' + D.read + '</b><span>of ' + plural(D.goal, "page") + '</span><em>' + (D.goalMet ? "Goal met" : D.kept ? "Streak kept" : s.forgiven ? "Miss forgiven. Read " + D.min + "." : plural(D.min, "page") + " keeps the streak") + '</em></div>';
    p.appendChild(pmLogger(b, [2, 5, 10, 20], "pmt"));
    if (end) p.appendChild(btn("Finish this book: write the note", "go", function () { go("#/polymath/library/finish/" + b.id); }));
  } else {
    p.innerHTML = '<div class="empty">No main book open. Choose the next one and it appears here with its log buttons.</div>';
    p.appendChild(btn("Choose a book", "go", function () { go("#/polymath/library"); }));
  }
  box.appendChild(p);
  if (!D.busy) {
    var due = pmRecall(PM, k).due.length;
    if (due) { var rc = btn("Recall " + plural(due, "question"), "go", function () { go("#/polymath/today/recall"); }); rc.id = "pmrecall"; box.appendChild(rc); }
    /* on a weekend the daily practice becomes one longer block, on either day or split over both */
    var we = PM.set.blockMin > 0 ? pmWeekend(k) : null, step = we ? [15, 30, 60] : [5, 15];
    if (we) deep = we.reduce(function (a, x) { return a + pmDeepOn(PM, x) + pmLinked(x); }, 0);
    var need = we ? PM.set.blockMin : D.deepNeed;
    var d = el("section", "panel tight pmdeep"), fs = pmFields("deep"), sel = el("select"); sel.id = "pmfield"; sel.setAttribute("aria-label", "Field practised");
    var lastDeep = pmLog(PM).filter(function (e) { return e.kind === "deep"; }).pop();
    fs.forEach(function (f) { var o = el("option", null, esc(f.name)); o.value = f.id; sel.appendChild(o); });
    /* the two fields take turns: the one not practised last is offered first */
    var turn = pmDrawToday.pick || (lastDeep && lastDeep.k === k ? lastDeep.f : (fs.filter(function (f) { return !lastDeep || f.id !== lastDeep.f; })[0] || {}).id); if (turn) sel.value = turn;
    sel.onchange = function () { pmDrawToday.pick = sel.value; };
    d.innerHTML = '<div class="pmkick"><span class="kick">' + (we ? "Weekend block" : "Deep field") + '</span><span>' + Math.round(deep) + " of " + need + (we ? " to " + 2 * need : "") + ' min' + (deep >= need ? ", done" : "") + '</span></div>';
    var r = el("div", "row");
    if (fs.length) { r.appendChild(sel); step.forEach(function (n) { var x = btn("+" + n + (we ? "" : " min"), "ghost", function () { pmAdd("deep", sel.value, n); pmDone("pmdeep" + n); }); x.id = "pmdeep" + n; x.setAttribute("aria-label", "Add " + n + " minutes of practice"); r.appendChild(x); }); }
    var today = pmLog(PM).filter(function (e) { return e.kind === "deep" && e.k === k; }).pop();
    if (today) { var u = el("button", "pmlink", "Undo"); u.type = "button"; u.setAttribute("aria-label", "Undo the last practice entry"); u.onclick = function () { pmRemove(today); pmDone("pmfield"); }; r.appendChild(u); }
    d.appendChild(r); box.appendChild(d);
  }
  var ft = el("div", "pmfoot"), bz = btn(D.busy ? "Busy Mode: on" : "Busy Mode", D.busy ? "" : "ghost", function () { PM.days[k] = { busy: !D.busy, at: Date.now() }; pmDone("pmbusy"); });
  bz.id = "pmbusy"; bz.setAttribute("aria-pressed", D.busy ? "true" : "false"); ft.appendChild(bz);
  ft.appendChild(el("span", null, D.busy ? plural(D.min, "page") + " is the whole day. Back to normal tomorrow." : "Cuts today to " + plural(D.min, "page") + "."));
  ft.appendChild(el("a", null, "Goal and cue")).href = "#/polymath/today/settings"; box.appendChild(ft);
}
function pmField(label, type, value, id, note) {
  var w = el("div", "field"), l = el("label", "f", esc(label)), i = el(type === "area" ? "textarea" : "input"); if (type !== "area") i.type = type; i.value = value == null ? "" : value; i.id = id; l.htmlFor = id; w.appendChild(l); w.appendChild(i);
  if (note) { var h = el("p", "hint", note); h.id = id + "h"; h.style.marginTop = "4px"; i.setAttribute("aria-describedby", h.id); w.appendChild(h); }
  w.input = i; return w;
}
function pmDrawSettings(box) {
  var S = PM.set, g0 = S.goals[0], g1 = S.goals[1] || { until: null, pages: g0.pages }, p = el("form", "panel"); p.noValidate = true;
  p.innerHTML = '<div class="ph"><h3>Goal and cue</h3></div>';
  var F = { cue: pmField("Habit cue", "text", S.cue, "pmcue", "When you will read, tied to something you already do."), p0: pmField("Pages a day now", "number", g0.pages, "pmg0"), until: pmField("Through", "date", g0.until || "", "pmuntil"), p1: pmField("Pages a day after that", "number", g1.pages, "pmg1"), min: pmField("Minimum that keeps the streak", "number", S.min, "pmmin"), deep: pmField("Deep field practice, minutes a day", "number", S.deepMin, "pmdeepmin"), block: pmField("Weekend block, minutes", "number", S.blockMin, "pmblock", "One block across Saturday and Sunday, up to twice this long. 0 keeps the daily practice instead.") };
  var g = el("div", "grid2"); Object.keys(F).forEach(function (k) { if (F[k].input.type === "number") { F[k].input.min = k === "deep" || k === "block" ? 0 : 1; F[k].input.inputMode = "numeric"; } g.appendChild(F[k]); }); p.appendChild(g);
  var r = el("div", "row"), sv = btn("Save", "go"); sv.type = "submit"; r.appendChild(sv); r.appendChild(btn("Cancel", "ghost", function () { go("#/polymath/today"); })); p.appendChild(r);
  p.onsubmit = function (e) {
    e.preventDefault();
    var n = function (f, d, lo) { var v = Math.round(+f.input.value); return f.input.value !== "" && v >= lo ? v : d; }, u = F.until.input.value, a = n(F.p0, g0.pages, 1), c = n(F.p1, g1.pages, 1);
    PM.set = Object.assign({}, S, { cue: F.cue.input.value.trim() || S.cue, goals: u ? [{ until: u, pages: a }, { until: null, pages: c }] : [{ until: null, pages: a }], min: n(F.min, S.min, 1), deepMin: n(F.deep, S.deepMin, 0), blockMin: n(F.block, S.blockMin, 0), at: Date.now() });
    pmSave(); go("#/polymath/today");
  };
  box.appendChild(p);
  var x = btn("Reset Polymath to the starting shelf", "danger sm", function () { if (!x.dataset.armed) { x.dataset.armed = "1"; x.textContent = "Sure? Pages, notes and edits are removed"; setTimeout(function () { delete x.dataset.armed; x.textContent = "Reset Polymath to the starting shelf"; }, 4000); return; } PM = pmSeed(); PM.epoch = Date.now(); pmHold = false; pmSave(); go("#/polymath/today"); }); x.style.marginTop = "18px"; box.appendChild(x);
}

/* ============================================================ LIBRARY ============================================================ */
function pmBookMeta(b, fin) {
  var pos = pmPos(PM, b);
  return [b.author, b.field, b.pages ? (pos ? pmAmount(b, pos) + " of " : "") + pmAmount(b, b.pages) : "length not set", fin ? "done about " + pmDate(fin) : ""].filter(Boolean).map(esc).join(" · ");
}
function pmCheck(b) { return b.check ? '<small class="pmcheck"><b>Not verified.</b> ' + esc(b.check) + "</small>" : ""; }
function pmEditLink(b) { return '<a href="#/polymath/library/book/' + esc(b.id) + '" aria-label="Edit ' + esc(b.title) + '">Edit</a>'; }
function pmDrawLibrary(box) {
  var k = todayKey(), act = pmActive(PM), q = pmQueue(PM), proj = pmProject(PM, k), pace = pmPace(PM, k), clash = pmClashes(PM);
  var owed = pmOwed();
  owed.forEach(function (b) { var o = el("div", "placebox", "<b>Explain " + esc(b.title) + " to someone</b><span>Then log what you could not explain. That is the part to go back to.</span>"); o.appendChild(btn("Log it", "ghost", function () { go("#/polymath/library/explain/" + b.id); })); box.appendChild(o); });
  var A = el("section", "panel"); A.innerHTML = '<div class="ph"><h3>Reading now</h3>' + (act ? pmEditLink(act) : "") + "</div>";
  if (act) { A.appendChild(el("div", "pmbook", "<b>" + esc(act.title) + "</b><span>" + pmBookMeta(act, proj[act.id]) + "</span>" + pmCheck(act))); A.appendChild(pmLogger(act, [2, 5, 10, 20], "pml")); A.appendChild(btn("Finish this book", "ghost", function () { go("#/polymath/library/finish/" + act.id); })); }
  else A.appendChild(el("div", "empty", q.length ? "No main book open. Pick one from the queue below." : "No main book open and nothing queued. Add a book to begin."));
  box.appendChild(A);

  var Q = el("section", "panel"); Q.innerHTML = '<div class="ph"><h3>Queue</h3><span>' + plural(q.length, "book") + "</span></div>";
  if (q.length) {
    var last = proj[q[q.length - 1].id], alt = pace ? pmProject(PM, k, pace)[q[q.length - 1].id] : null;
    if (last) Q.appendChild(el("p", "pnote", "At your goal the queue ends about <b>" + pmDate(last) + "</b>." + (alt ? " At your real pace of " + (Math.round(pace * 10) / 10) + " pages a day over the last two weeks, about <b>" + pmDate(alt) + "</b>." : "")));
    var ol = el("ol", "pmqueue"); ol.id = "pmqueue";
    q.forEach(function (b, i) {
      var c = clash.filter(function (x) { return x.b.id === b.id; })[0];
      var li = el("li"); li.dataset.id = b.id;
      li.innerHTML = '<span class="pmgrip" aria-hidden="true" title="Drag to reorder">' + (i + 1) + '</span><div class="pmbook"><b>' + esc(b.title) + "</b><span>" + pmBookMeta(b, proj[b.id]) + "</span>" + (b.parts ? "<span>" + b.parts.map(function (x) { return esc(x.title); }).join(", then ") + "</span>" : "") + pmCheck(b) + "</div>";
      if (c) { var w = el("div", "pmwarn", "<span>" + esc(c.a.title) + " and this one are both " + esc(c.field.toLowerCase()) + ". Moving one mixes the fields.</span>"); w.appendChild(btn("It is on purpose", "ghost sm", function () { var y = PM.books[b.id]; y.pairOk = c.a.id; y.at = Date.now(); pmDone("pmup" + b.id); })); li.querySelector(".pmbook").appendChild(w); }
      var r = el("div", "pmacts"), up = btn("↑", "ghost sm", function () { pmMove(PM, b.id, i - 1, Date.now()); pmDone("pmup" + b.id); }), dn = btn("↓", "ghost sm", function () { pmMove(PM, b.id, i + 1, Date.now()); pmDone("pmdn" + b.id); }), st = btn("Read now", "ghost sm", function () { pmActivate(PM, b.id, Date.now()); pmDone(); });
      up.id = "pmup" + b.id; dn.id = "pmdn" + b.id; up.disabled = !i; dn.disabled = i === q.length - 1; up.setAttribute("aria-label", "Move " + b.title + " up"); dn.setAttribute("aria-label", "Move " + b.title + " down"); st.setAttribute("aria-label", "Read " + b.title + " now");
      r.appendChild(up); r.appendChild(dn); r.appendChild(st); r.insertAdjacentHTML("beforeend", pmEditLink(b)); li.appendChild(r); ol.appendChild(li);
    });
    pmDrag(ol); Q.appendChild(ol);
  } else Q.appendChild(el("div", "empty", "The queue is empty. Add the next book, ideally from a field you have not touched lately."));
  Q.appendChild(btn("Add a book", "ghost", function () { go("#/polymath/library/book/new"); })); box.appendChild(Q);

  var side = pmBooks(PM).filter(function (b) { return b.track !== "main" && b.status !== "finished" && b.status !== "before"; }), W = el("section", "panel"); W.innerHTML = '<div class="ph"><h3>Weekend and audio</h3><span>separate from your page goal</span></div>';
  side.forEach(function (b) {
    var d = el("div", "pmside", '<div class="pmkick"><span class="kick">' + (b.track === "audio" ? "Audio" : "Weekend") + "</span>" + pmEditLink(b) + '</div><div class="pmbook"><b>' + esc(b.title) + "</b><span>" + pmBookMeta(b, pmSideFinish(PM, b, k)) + "</span>" + pmCheck(b) + "</div>");
    d.appendChild(pmLogger(b, b.unit === "minutes" ? [15, 30, 60] : b.unit === "portions" ? [1] : [5, 10, 20], "pms" + b.id)); d.appendChild(btn("Finish this book", "ghost sm", function () { go("#/polymath/library/finish/" + b.id); })); W.appendChild(d);
  });
  if (!side.length) W.appendChild(el("div", "empty", "Nothing on the weekend or audio tracks. Add a book and choose its track."));
  box.appendChild(W);

  var done = pmBooks(PM, "finished").concat(pmBooks(PM, "before")), Z = el("section", "panel"); Z.innerHTML = '<div class="ph"><h3>Finished</h3><span>' + plural(done.length, "book") + "</span></div>";
  var cl = el("div", "clist"); done.forEach(function (b) { var n = PM.notes[b.id], has = n && !n.draft; cl.innerHTML += "<div><span>" + esc(b.title) + "<small>" + [b.author, b.field, b.finished ? pmDate(b.finished) : ""].filter(Boolean).map(esc).join(" · ") + (has ? "" : " · no note yet") + '</small></span><b><a href="#/polymath/library/finish/' + esc(b.id) + '">' + (has ? "Note" : "Write the note") + "</a>" + (has ? ' · <a href="#/polymath/library/questions/' + esc(b.id) + '">Questions</a>' : "") + "</b></div>"; });
  Z.appendChild(done.length ? cl : el("div", "empty", "A book lands here once its one-page note is written.")); box.appendChild(Z);
}
/* drag by the number, with a mouse or a finger; the arrows do the same from the keyboard */
function pmDrag(ol) {
  ol.querySelectorAll(".pmgrip").forEach(function (g) {
    var li = g.parentNode;
    /* listen on the document: moving the row in the page drops any pointer capture it holds */
    g.onpointerdown = function (e) {
      if (e.button) return; e.preventDefault(); li.classList.add("drag");
      var move = function (e) {
        if (e.clientY < 90) window.scrollBy(0, -12); else if (e.clientY > window.innerHeight - 110) window.scrollBy(0, 12);
        var after = [].slice.call(ol.children).filter(function (x) { if (x === li) return false; var r = x.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; })[0] || null;
        if (li.nextSibling !== after) ol.insertBefore(li, after);
      };
      var stop = function (keep) { document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", cancel); if (keep) { pmMove(PM, li.dataset.id, [].indexOf.call(ol.children, li), Date.now()); pmDone(); } else pmRedraw(); };
      var up = function () { stop(true); }, cancel = function () { stop(false); };
      document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", cancel);
    };
  });
}
function pmDrawEdit(box, b) {
  var isNew = !b, now = Date.now(), x = b || { title: "", author: "", field: "", track: "main", unit: "pages", pages: "", start: 0 }, p = el("form", "panel"); p.noValidate = true;
  p.innerHTML = '<div class="ph"><h3>' + (isNew ? "Add a book" : "Edit book") + "</h3></div>";
  var F = { title: pmField("Title", "text", x.title, "pmbt"), author: pmField("Author", "text", x.author, "pmba"), field: pmField("Field", "text", x.field, "pmbf"), pages: pmField("Length", "number", x.pages || "", "pmbp", x.check ? "Not verified. " + esc(x.check) + " Saving marks it as checked." : x.ed ? esc(x.ed) : "The last numbered page you will read.") };
  F.pages.input.min = 0; F.pages.input.inputMode = "numeric";
  var dl = el("datalist"); dl.id = "pmfl"; Object.keys(pmBooks(PM).reduce(function (a, y) { if (y.field) a[y.field] = 1; return a; }, {})).sort().forEach(function (f) { var o = el("option"); o.value = f; dl.appendChild(o); }); F.field.input.setAttribute("list", "pmfl"); p.appendChild(dl);
  function pick(label, opts, val, id) { var w = el("div", "field"), l = el("label", "f", label), s = el("select"); s.id = id; l.htmlFor = id; opts.forEach(function (o) { var y = el("option", null, o[1]); y.value = o[0]; s.appendChild(y); }); s.value = val; w.appendChild(l); w.appendChild(s); w.input = s; return w; }
  F.track = pick("Track", PM_TRACKS, x.track, "pmbk"); F.unit = pick("Measured in", Object.keys(PM_UNITS).map(function (u) { return [u, u]; }), x.unit, "pmbu"); F.week = pmField("Weekend or audio: how much a week", "number", x.perWeek || "", "pmbw");
  var g = el("div", "grid2"); Object.keys(F).forEach(function (k) { g.appendChild(F[k]); }); p.appendChild(g);
  var parts = (x.parts || []).map(function (pt, i) { var f = pmField("Pages in " + pt.title, "number", pt.pages, "pmpt" + i); p.appendChild(f); return f; });
  if (parts.length) F.pages.input.disabled = true;
  var er = el("p", "pmstat"); er.setAttribute("role", "alert"); p.appendChild(er);
  var r = el("div", "row"), sv = btn(isNew ? "Add to the queue" : "Save", "go"); sv.type = "submit"; r.appendChild(sv); r.appendChild(btn("Cancel", "ghost", function () { go("#/polymath/library"); }));
  if (!isNew) { var rm = btn("Remove book", "danger", function () { if (!rm.dataset.armed) { rm.dataset.armed = "1"; rm.textContent = "Sure? Remove it"; setTimeout(function () { delete rm.dataset.armed; rm.textContent = "Remove book"; }, 3000); return; } var y = PM.books[b.id]; y.del = true; y.at = Date.now(); pmSave(); go("#/polymath/library"); }); r.appendChild(rm); }
  p.appendChild(r);
  p.onsubmit = function (e) {
    e.preventDefault(); if (!F.title.input.value.trim()) { er.textContent = "A title is needed."; F.title.input.focus(); return; }
    var t = F.track.input.value, y = isNew ? { id: "b" + pmId(), status: "queued", start: 0, ord: 1 + pmQueue(PM).reduce(function (a, z) { return Math.max(a, z.ord); }, 0) } : PM.books[b.id] || b;
    /* moved to another track: weekend and audio books are simply open; into the main track, it joins the end of the queue */
    if (t !== "main" && y.status === "queued") y.status = "active"; else if (!isNew && t === "main" && b.track !== "main" && b.status === "active") { y.status = "queued"; y.ord = 1 + pmQueue(PM).reduce(function (a, z) { return Math.max(a, z.ord); }, 0); }
    if (parts.length) { y.parts = x.parts.map(function (pt, i) { return { title: pt.title, pages: Math.max(0, Math.round(+parts[i].input.value) || 0) }; }); }
    Object.assign(y, { title: F.title.input.value.trim(), author: F.author.input.value.trim(), field: F.field.input.value.trim(), track: t, unit: F.unit.input.value, pages: parts.length ? y.parts.reduce(function (a, z) { return a + z.pages; }, 0) : Math.max(0, Math.round(+F.pages.input.value) || 0), perWeek: Math.max(0, +F.week.input.value || 0), at: Date.now() });
    delete y.check; PM.books[y.id] = y; pmSave(); go("#/polymath/library");
  };
  box.appendChild(p);
}

/* ============================================================ FINISH A BOOK ============================================================ */
function pmDrawFinish(box, b) {
  var old = PM.notes[b.id], a = old ? old.a.slice() : ["", "", "", ""], was = b.status === "finished", p = el("form", "panel pmnote"); p.noValidate = true;
  p.innerHTML = '<div class="ph"><h3>' + (was ? "Your note" : "Finish the book") + "</h3></div><h2>" + esc(b.title) + '</h2><p class="pnote">Close the book first, and write from memory. About one page. ' + (was ? "" : "The book counts as finished once all four are answered. Your draft saves as you type.") + "</p>";
  var fs = PM_QUESTIONS.map(function (q, i) { var f = pmField(q, "area", a[i], "pmq" + i); f.input.rows = 4; p.appendChild(f); return f; });
  var wc = el("p", "pmstat"), er = el("p", "pmstat"); er.setAttribute("role", "alert");
  function read() { a = fs.map(function (f) { return f.input.value; }); var n = pmWords(a); wc.textContent = plural(n, "word") + (n < 250 ? ". A page is about 250." : ". That is a full page."); }
  function draft() { if (b.status === "finished" || PM.notes[b.id] && PM.notes[b.id].draft === false) return; PM.notes[b.id] = Object.assign({}, PM.notes[b.id], { b: b.id, a: a, draft: true, at: Date.now() }); pmSave(); b = PM.books[b.id]; }
  p.oninput = function () { read(); pmDraft(draft); }; read();
  /* the line this note draws on the field map: read from the last answer until a field is chosen */
  var own = pmNodeKey(PM, pmReadKey(b.field)), cf = pmPick("Field it connects to, for the map", pmNodeOpts(own, "No field yet"), "pmto"), touched = !!old && old.to != null; cf.input.value = old && old.to != null ? pmNodeKey(PM, old.to) || "" : pmDetect(PM, a[3], own) || "";
  cf.input.onchange = function () { touched = true; }; fs[3].input.addEventListener("input", function () { if (!touched) cf.input.value = pmDetect(PM, fs[3].input.value, own) || ""; }); p.appendChild(cf);
  p.appendChild(wc); p.appendChild(er);
  var r = el("div", "row"), sv = btn(was ? "Save changes" : "Finish the book", "go"); sv.type = "submit"; r.appendChild(sv); r.appendChild(btn("Back to Library", "ghost", function () { pmFlush(); go("#/polymath/library"); })); p.appendChild(r);
  p.onsubmit = function (e) {
    e.preventDefault(); read(); pmNoDraft();
    if (!pmNoteReady(a)) { draft(); var i = a.findIndex(function (x) { return !x.trim(); }); er.textContent = "Still open: " + PM_QUESTIONS[i]; fs[i].input.focus(); return; }
    var first = !old || old.draft !== false, R = pmFinish(PM, b.id, a, Date.now(), todayKey()); if (touched) PM.notes[b.id].to = cf.input.value; pmSave();
    if (first) gmGain("polymath", 20, null);
    if (R && R.next) toast("Next up: <b>" + esc(R.next.title) + "</b>.", "");
    go(!first ? "#/polymath/library" : PM.notes[b.id].ex ? "#/polymath/library/questions/" + b.id : "#/polymath/library/explain/" + b.id);
  };
  box.appendChild(p);
}
function pmPick(label, opts, id) { var w = el("div", "field"), l = el("label", "f", label), s = el("select"); s.id = id; l.htmlFor = id; opts.forEach(function (o) { var y = el("option", null, esc(o[1])); y.value = o[0]; s.appendChild(y); }); w.appendChild(l); w.appendChild(s); w.input = s; return w; }
function pmNodeOpts(except, none) { return (none ? [["", none]] : []).concat(pmNodes(PM).filter(function (n) { return n.key !== except; }).map(function (n) { return [n.key, n.name]; }).sort(function (a, b) { return a[1] < b[1] ? -1 : 1; })); }
function pmDrawExplain(box, b) {
  var n = PM.notes[b.id], p = el("form", "panel pmnote"); p.noValidate = true;
  p.innerHTML = '<div class="ph"><h3>Explain it</h3></div><h2>' + esc(b.title) + '</h2><p class="pnote">Tell someone the main argument in a few minutes, with no notes. Where you stall is what you have not understood yet.</p>';
  var w = pmField("Who did you explain it to?", "text", n.who, "pmwho"), g = pmField("What couldn't you explain?", "area", n.gaps, "pmgaps", "Leave it empty if nothing stopped you."); g.input.rows = 5; p.appendChild(w); p.appendChild(g);
  var er = el("p", "pmstat"); er.setAttribute("role", "alert"); p.appendChild(er);
  var r = el("div", "row"), sv = btn("Save", "go"); sv.type = "submit"; r.appendChild(sv); r.appendChild(btn("Later", "ghost", function () { go("#/polymath/library/questions/" + b.id); })); p.appendChild(r);
  p.onsubmit = function (e) { e.preventDefault(); if (!w.input.value.trim()) { er.textContent = "Say who you explained it to, or choose Later."; w.input.focus(); return; } var first = !n.ex; PM.notes[b.id] = Object.assign({}, PM.notes[b.id], { who: w.input.value.trim(), gaps: g.input.value.trim(), ex: true, at: Date.now() }); pmGapCard(PM, b.id, Date.now(), todayKey()); pmSave(); if (first) gmGain("polymath", 10, null); go("#/polymath/library/questions/" + b.id); };
  box.appendChild(p);
}

/* ============================================================ RECALL ============================================================ */
function pmDrawQuestions(box, b) {
  var cards = pmBookCards(PM, b.id), S = pmSchedule(PM), n = PM.notes[b.id], k = todayKey(), p = el("form", "panel pmnote"); p.noValidate = true;
  p.innerHTML = '<div class="ph"><h3>Recall questions</h3><span>' + cards.length + " of " + PM_CARDS_MAX + "</span></div><h2>" + esc(b.title) + '</h2><p class="pnote">Rewrite these so each one asks for something exact from your note. They come back after 2 days, then a week, a month and three months as you get them right.</p>';
  var rows = cards.map(function (c, i) {
    var w = el("fieldset", "pmq"), lg = el("legend", null, "Question " + (i + 1)); w.appendChild(lg);
    var q = pmField("Ask", "area", c.q, "pmcq" + i), a = pmField("Check against", "area", pmAnswer(PM, c), "pmca" + i, S[c.id].due <= k ? "Due now." : "Next on " + pmDate(S[c.id].due) + "."); q.input.rows = 2; a.input.rows = 3; w.appendChild(q); w.appendChild(a);
    if (cards.length > PM_CARDS_MIN) { var x = btn("Remove question " + (i + 1), "ghost sm", function () { keep(); var y = PM.cards[c.id]; y.del = true; y.at = Date.now(); pmDone(); }); w.appendChild(x); }
    p.appendChild(w); return { c: c, q: q.input, a: a.input };
  });
  /* only what changed is written, and an answer left alone keeps following the note */
  function keep() { rows.forEach(function (r) { var c = PM.cards[r.c.id]; if (!c) return; var q = r.q.value.trim(), a = r.a.value, ch = false; if (q && q !== c.q) { c.q = q; ch = true; } if (a !== pmAnswer(PM, c)) { c.a = a; ch = true; } if (ch) c.at = Date.now(); }); }
  var r = el("div", "row"), sv = btn("Save questions", "go"); sv.type = "submit"; r.appendChild(sv);
  if (cards.length < PM_CARDS_MAX) r.appendChild(btn("Add a question", "ghost", function () { keep(); var id = "c" + pmId(); PM.cards[id] = { id: id, b: b.id, i: null, q: "", a: "", ord: 1 + cards.reduce(function (m, c) { return Math.max(m, c.ord); }, 0), k: k, at: Date.now() }; pmDone("pmcq" + cards.length); }));
  p.appendChild(r); p.appendChild(el("p", "pmstat", cards.length <= PM_CARDS_MIN ? "Three is the fewest a note keeps." : "A question left blank is never asked."));
  p.onchange = function () { keep(); pmSave(); };
  p.onsubmit = function (e) { e.preventDefault(); keep(); pmSave(); go("#/polymath/library"); };
  box.appendChild(p);
}
var pmR = { id: null, shown: false, typed: "", last: null, done: 0 };
function pmShow() { var t = $("pmtyped"); if (t) pmR.typed = t.value; pmR.shown = true; pmRedraw("pmgot"); }
var pmRecallAcc = { s: 0, n: 0 };
function pmRate(r) {
  var id = pmId(), now = Date.now(); PM.revs[id] = { id: id, c: pmR.id, k: todayKey(), t: now, r: r, at: now };
  clockTouch(); var secs = CLOCK.s.recall || 0; CLOCK.s.recall = 0; if (secs >= 5) PM.revs[id].m = Math.round(secs / 6) / 10; pmRecallAcc.s += secs; pmRecallAcc.n++;
  if (pmRecallAcc.n >= 4) { paceLearn(HUB.pace, "polymath:recall", pmRecallAcc.n * PM_RECALL_MIN, pmRecallAcc.s / 60, now); pmRecallAcc = { s: 0, n: 0 }; saveSoon(); }
  gmGain("polymath", 3, null); pmR = { id: null, shown: false, typed: "", last: id, done: pmR.done + 1 }; pmDone("pmtyped");
}
function pmDrawRecall(box) {
  var k = todayKey(), R = pmRecall(PM, k), c = R.due.filter(function (x) { return x.id === pmR.id; })[0] || R.due[0], p = el("section", "panel pmnote");
  if (c && c.id !== pmR.id) pmR = { id: c.id, shown: false, typed: "", last: pmR.last, done: pmR.done };
  var undo = null, lr = pmR.last && PM.revs[pmR.last]; if (lr && !lr.del && lr.k === k) { undo = btn("Undo last answer", "ghost sm", function () { var x = PM.revs[lr.id] || lr; x.del = true; x.at = Date.now(); pmR = { id: x.c, shown: false, typed: "", last: null, done: Math.max(0, pmR.done - 1) }; pmDone("pmtyped"); }); }
  if (!c) {
    p.innerHTML = '<div class="ph"><h3>Recall</h3></div><div class="empty">' + (R.next ? "Nothing to recall today. The next question comes back on " + pmDate(R.next) + "." : "Questions appear here two days after you finish a book and write its note.") + "</div>";
    var rr = el("div", "row"); rr.appendChild(btn("Back to Today", "go", function () { go("#/polymath/today"); })); if (undo) rr.appendChild(undo); p.appendChild(rr); box.appendChild(p); return;
  }
  var b = PM.books[c.b];
  p.innerHTML = '<div class="ph"><h3>Recall</h3><span>' + R.due.length + ' left</span></div><p class="pmsub">' + esc(b.title) + "</p><h2>" + esc(c.q) + "</h2>";
  if (!pmR.shown) {
    var f = pmField("Answer from memory, out loud or here", "area", pmR.typed, "pmtyped"); f.input.rows = 4; f.input.oninput = function () { pmR.typed = f.input.value; }; p.appendChild(f);
    var r1 = el("div", "row"), sh = btn("Show my note", "go", pmShow); sh.id = "pmshow"; r1.appendChild(sh); if (undo) r1.appendChild(undo); p.appendChild(r1);
  } else {
    if (pmR.typed.trim()) p.appendChild(el("div", "pmans", "<b>You said</b><div class=\"pmpre\">" + esc(pmR.typed) + "</div>"));
    var a = pmAnswer(PM, c); p.appendChild(el("div", "pmans", "<b>Your note</b><div class=\"pmpre\">" + (a.trim() ? esc(a) : "No answer saved for this one yet. Check the book, then add it under Questions in the Library.") + "</div>"));
    var S = R.all[c.id], wait = function (r) { return ["2 days", "1 week", "1 month", "3 months"][r === "got" ? Math.min(3, S.step + 1) : r === "missed" ? 0 : S.step]; }, r2 = el("div", "row pmrate");
    [["got", "Got it"], ["partly", "Partly"], ["missed", "Missed"]].forEach(function (o, i) { var x = btn("", i ? "ghost" : "go", function () { pmRate(o[0]); }); x.innerHTML = o[1] + "<small>" + wait(o[0]) + "</small>"; x.id = "pm" + o[0]; x.setAttribute("aria-label", o[1] + ", ask again in " + wait(o[0])); r2.appendChild(x); });
    p.appendChild(r2); p.appendChild(el("p", "pmstat", "Keys 1, 2 and 3 work too."));
  }
  box.appendChild(p);
}
document.addEventListener("keydown", function (e) {
  if (view !== "polymath" || !pmR.id || !pmR.shown || e.ctrlKey || e.metaKey || e.altKey || !$("pmgot") || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  var r = PM_RATE["123".indexOf(e.key)]; if (r) { e.preventDefault(); pmRate(r); }
});

/* ============================================================ FIELDS ============================================================ */
/* a first course and first steps to edit, offered only while a field is empty */
var PM_START = {
  phys: { title: "MIT 8.01SC Classical Mechanics", url: "https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/", miles: ["Week 1: kinematics, with its problem set", "Week 2: Newton's laws, with its problem set", "Explain why a beam bends, using Structures", "Energy and momentum: solve one problem both ways", "Build or model one thing and predict when it fails"] },
  nordic: { title: "The Swedish track in this app", url: "#/c/sv", miles: ["Read one graded Swedish text aloud without stopping", "Tell the story of one Nordic country in five minutes", "Read one short work by a Nordic author", "Hold a ten-minute conversation in Swedish", "Write one page in Swedish and have it corrected"] }
};
var PM_IDEAS = { physics: "Explain one everyday effect with a drawing and no equations.", literature: "Rewrite one scene from another character's side.", history: "Draw a one-page timeline with three turning points.", engineering: "Build a paper bridge and predict what it will hold.", philosophy: "Write the strongest case against your own view.", music: "Map the form of one piece you like, minute by minute.", biology: "Sketch how one cell makes its energy.", art: "Copy one painting's composition as simple shapes.", biography: "Explain one habit of theirs and try it for a week.", "logic and mind": "Make a small puzzle that refers to itself.", politics: "Write one page for and one page against its main claim.", psychology: "Test one of its claims on yourself for a week.", religion: "Explain one portion to someone who has not read it.", economics: "Model one trade with real numbers." };
function pmMinutes(f, days) {
  var k = todayKey(), from = days ? pmStep(k, 1 - days) : "", m = pmLog(PM).reduce(function (a, e) { return e.kind === "deep" && e.f === f.id && e.k >= from ? a + e.n : a; }, 0);
  if (f.link) Object.keys(plog).forEach(function (d) { var x = ((plog[d] || {}).by || {})[f.link]; if (x && d >= from && d <= k) m += x.s / 60; });
  return Math.round(m);
}
function pmKind(k) { return (PM_KINDS.filter(function (x) { return x[0] === k; })[0] || PM_KINDS[0])[1]; }
function pmUrl(u) { u = String(u || "").trim(); return /^(https?:\/\/|#\/)/i.test(u) ? u : /^[\w-]+(\.[\w-]+)+(\/|$)/.test(u) ? "https://" + u : ""; }
function pmLink(u, t) { u = pmUrl(u); return u ? '<a href="' + esc(u) + '"' + (u[0] === "#" ? "" : ' target="_blank" rel="noopener"') + ">" + esc(t) + "</a>" : esc(t); }
function pmStrip(L) { return '<ol class="pmlv" aria-label="Level: ' + L.name + '">' + PM_LEVELS.map(function (n, i) { return "<li" + (i <= L.lv ? ' class="on"' : "") + (i === L.lv ? ' aria-current="step"' : "") + ">" + n + "</li>"; }).join("") + "</ol>"; }
function pmPieceRow(w) { return "<div><span>" + pmLink(w.url, w.title) + "<small>" + pmKind(w.kind) + (w.k ? " · " + pmDate(w.k) : " · in progress") + (w.up ? " · counted for " + PM_LEVELS[w.up] : "") + (w.what ? "<br>" + esc(w.what) : "") + '</small></span><b><a href="#/polymath/fields/make/' + encodeURIComponent(w.f) + "/" + esc(w.id) + '" aria-label="Edit ' + esc(w.title) + '">' + (w.k ? "Edit" : "Finish") + "</a></b></div>"; }
function pmMakeLink(key) { return "#/polymath/fields/make/" + encodeURIComponent(key); }

/* ---- the field map ---- */
var pmSel = null;
/* n points spaced evenly along an ellipse, clockwise from the top */
function pmRing(n, cx, cy, rx, ry) {
  var S = 720, pts = [], len = [0], i; for (i = 0; i <= S; i++) { var t = 2 * Math.PI * i / S - Math.PI / 2; pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); }
  var out = [], j = 0; for (i = 0; i < n; i++) { var want = len[S] * i / n; while (len[j] < want) j++; out.push(pts[j]); } return out;
}
function pmLines(name) { var out = [""]; String(name).split(/\s+/).forEach(function (w) { var l = out[out.length - 1]; if (l && (l + " " + w).length > 13) out.push(w); else out[out.length - 1] = l ? l + " " + w : w; }); if (out.length > 3) out = out.slice(0, 2).concat(out[2] + "..."); return out; }
function pmMapSvg(N, links, sel) {
  var inner = N.filter(function (n) { return n.kind !== "read"; }), outer = N.filter(function (n) { return n.kind === "read"; }), H = 480 + Math.max(0, outer.length - 14) * 26, cx = 180, cy = H / 2 - 8, at = {};
  pmRing(outer.length, cx, cy, 132, H / 2 - 42).forEach(function (p, i) { at[outer[i].key] = p; });
  var ip = inner.length === 1 ? [[cx, cy]] : inner.length === 3 ? [[cx - 50, cy - 62], [cx + 46, cy - 2], [cx - 42, cy + 72]] : pmRing(inner.length, cx, cy, 52, 88); inner.forEach(function (n, i) { at[n.key] = ip[i]; });
  var rad = function (n) { return n.score ? Math.min(26, 6 + 3.6 * Math.sqrt(n.score)) : n.kind === "read" ? 4.5 : 6; }, by = {};
  links.forEach(function (l) { if (!at[l.a] || !at[l.b]) return; var k = pmPair(l.a, l.b), x = by[k] || (by[k] = { a: l.a, b: l.b, essay: 0, note: 0 }); x[l.type]++; });
  var near = {}; if (sel) Object.keys(by).forEach(function (k) { if (by[k].a === sel || by[k].b === sel) { near[by[k].a] = near[by[k].b] = 1; } });
  var s = Object.keys(by).sort().map(function (k) {
    var x = by[k], p = at[x.a], q = at[x.b], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, c = [mx + (cx - mx) * 0.3, my + (cy - my) * 0.3];
    return '<path class="' + (x.essay ? "es" : "nt") + (sel && x.a !== sel && x.b !== sel ? " dim" : "") + '" style="stroke-width:' + (x.essay ? Math.min(5, 1.8 + x.essay) : 1.4) + '" d="M' + [p[0], p[1]].map(pmR1).join(" ") + " Q" + c.map(pmR1).join(" ") + " " + q.map(pmR1).join(" ") + '"/>';
  }).join("");
  s += inner.concat(outer).map(function (n) {
    var p = at[n.key], r = rad(n), L = pmLines(n.name), say = n.name + ": " + (n.score ? pmHolds(n).join(", ") : n.begun ? "begun, no evidence yet" : "not begun");
    return '<g class="nd ' + n.kind + (n.score ? " has" : "") + (n.key === sel ? " sel" : "") + (sel && n.key !== sel && !near[n.key] ? " dim" : "") + '" tabindex="0" role="button" aria-pressed="' + (n.key === sel) + '" data-k="' + esc(n.key) + '" aria-label="' + esc(say) + '"><circle class="hit" cx="' + pmR1(p[0]) + '" cy="' + pmR1(p[1] + 6) + '" r="' + Math.max(24, r + 4) + '"/><circle class="dot" cx="' + pmR1(p[0]) + '" cy="' + pmR1(p[1]) + '" r="' + pmR1(r) + '"/><text x="' + pmR1(p[0]) + '" y="' + pmR1(p[1] + r + 12) + '">' + L.map(function (t, i) { return '<tspan x="' + pmR1(p[0]) + '"' + (i ? ' dy="12"' : "") + ">" + esc(t) + "</tspan>"; }).join("") + "</text></g>";
  }).join("");
  return '<svg class="pmmap" viewBox="24 14 312 ' + (H - 14) + '" role="group" aria-label="Field map">' + s + "</svg>";
}
function pmR1(x) { return Math.round(x * 10) / 10; }
function pmHolds(n) { return [n.lv ? PM_LEVELS[n.lv] : "", n.notes ? plural(n.notes, "note") : "", n.pieces ? plural(n.pieces, "finished piece") : "", n.essays ? plural(n.essays, "essay") : ""].filter(Boolean); }
function pmDrawMap(box) {
  var N = pmNodes(PM), links = pmLinks(PM), M = el("section", "panel pmmapp"), sel = N.filter(function (n) { return n.key === pmSel; })[0]; if (!sel) pmSel = null;
  M.innerHTML = '<div class="ph"><h3>Field map</h3><span>' + plural(links.length, "connection") + "</span></div>" + pmMapSvg(N, links, pmSel) + '<p class="pmkey"><span><i class="es"></i>essay</span><span><i class="nt"></i>note</span><span>bigger means more evidence</span></p>';
  var d = el("div", "pmmapd"); d.setAttribute("aria-live", "polite");
  if (sel) {
    var name = {}; N.forEach(function (n) { name[n.key] = n.name; }); var mine = links.filter(function (l) { return l.a === sel.key || l.b === sel.key; });
    d.innerHTML = "<b>" + esc(sel.name) + "</b><span>" + (sel.score ? pmHolds(sel).join(" · ") : sel.begun ? "Begun. A finished note or piece of work makes it grow." : "Waiting in the queue.") + "</span>" + (mine.length ? '<div class="clist">' + mine.map(function (l) { return "<div><span>" + esc(name[l.a === sel.key ? l.b : l.a]) + "<small>" + (l.type === "essay" ? "Essay: " : "Note on ") + '<a href="#/polymath/' + (l.type === "essay" ? "fields/essay/" : "library/finish/") + esc(l.id) + '">' + esc(l.title) + "</a></small></span></div>"; }).join("") + "</div>" : "") + (sel.kind !== "read" ? '<a class="pmopen" href="#/polymath/fields/' + esc(sel.key) + '">Open this field</a>' : "");
  } else d.innerHTML = "<span>" + (links.length ? "Choose a field to see what it holds and where it leads." : "Lines appear when a note or an essay connects two fields.") + "</span>";
  M.appendChild(d); box.appendChild(M);
  M.querySelectorAll("g.nd").forEach(function (g) {
    var pick = function () { var k = g.getAttribute("data-k"), top = window.scrollY; pmSel = pmSel === k ? null : k; var nw = el("div"); pmDrawMap(nw); var m2 = nw.firstChild; M.replaceWith(m2); window.scrollTo(0, top); [].slice.call(m2.querySelectorAll("g.nd")).some(function (x) { if (x.getAttribute("data-k") === k) { x.focus({ preventScroll: true }); return true; } }); };
    g.addEventListener("click", pick); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
  });
}
/* ---- the monthly essay ---- */
function pmMonthName(m) { var d = plKeyDate(m + "-01"), o = { month: "long" }; if (d.getFullYear() !== new Date().getFullYear()) o.year = "numeric"; return d.toLocaleDateString(undefined, o); }
function pmMonthEssay() { var m = todayKey().slice(0, 7), all = pmEssays(PM); return all.filter(function (e) { return e.k && e.k.slice(0, 7) === m; })[0] || all.filter(function (e) { return !e.k; })[0] || null; }
/* shown as a dot on the tab in the last week of a month whose essay is not written, once there is a note to draw on */
function pmEssayOpen() { var k = todayKey(), e = pmMonthEssay(); return pmStep(k, 7).slice(0, 7) !== k.slice(0, 7) && !(e && e.k) && pmNodes(PM).some(function (n) { return n.score > 0; }); }
var pmSkip = 0;
var PM_PROMPTS = ["Where do {a} and {b} explain the same thing in different words?", "What does {a} take for granted that {b} would question?", "Which idea from {a} would change how {b} is done?", "What problem do {a} and {b} share, and who handles it better?"];
function pmPrompt(a, b) { var n = 0, s = a + b; for (var i = 0; i < s.length; i++) n += s.charCodeAt(i); return PM_PROMPTS[n % PM_PROMPTS.length].replace("{a}", a).replace("{b}", b); }
function pmDrawEssayCard(box) {
  var k = todayKey(), m = k.slice(0, 7), e = pmMonthEssay(), past = pmEssays(PM, true), E = el("section", "panel"), pairs = pmPairs(PM, m); E.innerHTML = '<div class="ph"><h3>Monthly essay</h3><span>' + pmMonthName(m) + "</span></div>";
  if (e && e.k) E.appendChild(el("p", "pnote", "Written this month: <b>" + esc(e.title) + "</b>. A second one is welcome, never needed.")).style.marginBottom = "12px";
  if (e && !e.k) { E.appendChild(el("div", "pmbook", "<b>" + esc(e.title || "Untitled draft") + "</b><span>" + plural(pmWords([e.body]), "word") + " so far</span>")); var ct = btn("Carry on writing", "go", function () { go("#/polymath/fields/essay/" + e.id); }); ct.style.marginTop = "10px"; E.appendChild(ct); }
  else if (pairs.length) {
    var p = pairs[pmSkip % pairs.length]; E.appendChild(el("div", "pmbook", "<b>" + esc(p.a.name) + " and " + esc(p.b.name) + "</b><span>" + esc(pmPrompt(p.a.name, p.b.name)) + "</span>"));
    var r = el("div", "row"); r.style.marginTop = "10px"; var w = btn("Write about these", e ? "ghost" : "go", function () { pmNew = [p.a.key, p.b.key]; go("#/polymath/fields/essay/new"); }); w.id = "pmwrite"; r.appendChild(w);
    if (pairs.length > 1) { var an = btn("Another pair", "ghost", function () { pmSkip++; pmRedraw("pmanother"); }); an.id = "pmanother"; r.appendChild(an); } E.appendChild(r);
  } else E.appendChild(el("div", "empty", "Start a second field and a pairing shows up here."));
  if (past.length) E.appendChild(el("div", "clist", past.map(function (x) { return "<div><span>" + esc(x.title) + "<small>" + pmDate(x.k) + '</small></span><b><a href="#/polymath/fields/essay/' + esc(x.id) + '" aria-label="Open ' + esc(x.title) + '">Open</a></b></div>'; }).join("")));
  box.appendChild(E);
}
var pmNew = null;
function pmDrawEssay(box, id) {
  var old = PM.essays[id]; if (old && old.del) old = null; if (!old && id !== "new") { go("#/polymath/fields"); return; }
  var opts = pmNodeOpts(null, "Choose a field"), e = old || { f: pmNew || ["", ""], title: "", body: "", url: "", k: null }, eid = old ? id : "e" + pmId(), p = el("form", "panel pmnote"); p.noValidate = true;
  p.innerHTML = '<div class="ph"><h3>' + (e.k ? "Your essay" : "Monthly essay") + "</h3></div>";
  var A = pmPick("First field", opts, "pmea"), B = pmPick("Second field", opts, "pmeb"), T = pmField("Title", "text", e.title, "pmet"), Y = pmField("Essay", "area", e.body, "pmey", "About a page. " + PM_ESSAY_WORDS + " words draws the line on your map."), U = pmField("Written somewhere else? Link to it", "text", e.url, "pmeu", "Then a summary of 20 words above is enough.");
  A.input.value = pmNodeKey(PM, e.f[0]) || ""; B.input.value = pmNodeKey(PM, e.f[1]) || ""; Y.input.rows = 14; var g = el("div", "grid2"); g.appendChild(A); g.appendChild(B); p.appendChild(g);
  var ask = el("p", "pnote"), mat = el("details", "pmdet"); p.appendChild(ask); p.appendChild(mat); [T, Y, U].forEach(function (x) { p.appendChild(x); });
  function name(k) { var o = opts.filter(function (x) { return x[0] === k; })[0]; return o && k ? o[1] : ""; }
  function pairUp() {
    var a = name(A.input.value), b = name(B.input.value); ask.textContent = a && b && a !== b ? pmPrompt(a, b) : "Choose two fields that do not usually meet.";
    var ns = pmNotes(PM).filter(function (n) { var k = pmNodeKey(PM, pmReadKey(PM.books[n.b].field)); return k && (k === A.input.value || k === B.input.value); }); mat.hidden = !ns.length;
    mat.innerHTML = "<summary>What your notes say (" + ns.length + ")</summary>" + ns.map(function (n) { return '<div class="pmans"><b>' + esc(PM.books[n.b].title) + '</b><div class="pmpre">' + esc(n.a[0]) + "\n" + esc(n.a[3]) + "</div></div>"; }).join("");
  }
  pairUp(); A.input.onchange = B.input.onchange = pairUp;
  var wc = el("p", "pmstat"), er = el("p", "pmstat"); er.setAttribute("role", "alert"); p.appendChild(wc); p.appendChild(er);
  function read() { return { f: [A.input.value, B.input.value], title: T.input.value.trim(), body: Y.input.value, url: U.input.value.trim() }; }
  function count() { wc.textContent = plural(pmWords([Y.input.value]), "word") + (e.k ? "" : ". Your draft saves as you type."); } count();
  /* a finished essay changes only when saved; a draft is kept as it is typed */
  function write() { PM.essays[eid] = Object.assign({ id: eid, m: todayKey().slice(0, 7), k: null }, PM.essays[eid], read(), { at: Date.now() }); }
  function draft() { if (e.k || PM.essays[eid] && (PM.essays[eid].k || PM.essays[eid].del)) return; var x = read(); if (!x.title && !x.body.trim() && !x.url) return; write(); pmSave(); }
  p.oninput = function () { count(); pmDraft(draft); };
  var r = el("div", "row"), sv = btn(e.k ? "Save changes" : "Finish the essay", "go"); sv.type = "submit"; r.appendChild(sv); r.appendChild(btn("Back to Fields", "ghost", function () { pmFlush(); go("#/polymath/fields"); }));
  if (old) { var rm = btn("Remove", "danger", function () { if (!rm.dataset.armed) { rm.dataset.armed = "1"; rm.textContent = e.k ? "Sure? Its line goes too" : "Sure? Remove it"; setTimeout(function () { delete rm.dataset.armed; rm.textContent = "Remove"; }, 3000); return; } pmNoDraft(); var x = PM.essays[eid]; x.del = true; x.at = Date.now(); pmEssayWork(PM, x, Date.now()); pmSave(); go("#/polymath/fields"); }); r.appendChild(rm); }
  p.appendChild(r);
  p.onsubmit = function (ev) {
    ev.preventDefault(); pmNoDraft(); var miss = pmEssayMissing(PM, read()); if (miss) { draft(); er.textContent = miss; (/field/.test(miss) ? B : /title/.test(miss) ? T : Y).input.focus(); return; }
    write(); var x = PM.essays[eid], first = !x.paid; x.paid = true; pmEssayDone(PM, eid, todayKey(), Date.now()); pmSave(); if (first) gmGain("polymath", 30, null); pmNew = null; pmSkip = 0; pmSel = pmNodeKey(PM, x.f[0]); go("#/polymath/fields");
  };
  box.appendChild(p);
}

function pmDrawFields(box) {
  pmDrawMap(box); pmDrawEssayCard(box);
  pmFields("deep").forEach(function (f) {
    var L = pmLevel(PM, f.id), ms = pmWork(PM, f.id, "mile"), nx = ms.filter(function (m) { return !m.k; })[0], a = el("section", "panel");
    a.innerHTML = '<div class="ph"><h3>Deep field</h3><span>' + pmMinutes(f, 7) + ' min in 7 days</span></div><h2 class="pmh2"><a href="#/polymath/fields/' + esc(f.id) + '">' + esc(f.name) + "</a></h2>" + pmStrip(L) + '<p class="pnote">' + (L.ready ? "Ready to move up to " + L.next + "." : L.next ? "For " + L.next + ": " + L.need.say + "." : "The top level. Keep producing.") + (nx ? "<br>Next milestone: " + esc(nx.title) : "") + "</p>";
    a.appendChild(btn("Open", "ghost", function () { go("#/polymath/fields/" + f.id); })).setAttribute("aria-label", "Open " + f.name); box.appendChild(a);
  });
  if (!pmFields("deep").length) box.appendChild(el("div", "empty", "No deep field is active. Open one below, or add one."));
  var O = el("section", "panel"), cl = el("div", "clist"); O.innerHTML = '<div class="ph"><h3>Home base and paused</h3></div>';
  pmFields().filter(function (f) { return f.kind !== "deep"; }).forEach(function (f) { cl.innerHTML += '<div><span>' + esc(f.name) + "<small>" + (f.kind === "home" ? "Home base. It takes neither of the two places." : "Paused at " + pmLevel(PM, f.id).name) + '</small></span><b><a href="#/polymath/fields/' + esc(f.id) + '">Open</a></b></div>'; });
  O.appendChild(cl);
  var fm = el("form", "pmset"), i = el("input"); i.type = "text"; i.id = "pmnewf"; i.placeholder = "Name of a new field"; i.setAttribute("aria-label", "Name of a new field"); fm.appendChild(i); var ab = btn("Add", ""); ab.type = "submit"; fm.appendChild(ab);
  fm.onsubmit = function (e) { e.preventDefault(); var v = i.value.trim(); if (!v) { i.focus(); return; } var id = "f" + pmId(), now = Date.now(), room = pmDeep(PM).length < PM_DEEP_MAX; PM.fields[id] = { id: id, name: v, kind: room ? "deep" : "rest", on: room ? now : 0, ord: 1 + pmFields().reduce(function (a, f) { return Math.max(a, f.ord); }, 0), at: now }; pmSave(); go("#/polymath/fields/" + id); };
  O.appendChild(fm); if (pmDeep(PM).length >= PM_DEEP_MAX) O.appendChild(el("p", "pmstat", "Two deep fields are active, so a new one starts paused.")); box.appendChild(O);

  /* one small output for every field you read in */
  var by = {}; pmBooks(PM).forEach(function (b) { if (!b.field) return; var key = pmReadKey(b.field), x = by[key] || (by[key] = { name: b.field, begun: false }); if (b.status !== "queued" || pmPos(PM, b) > b.start) x.begun = true; });
  Object.keys(PM.work).forEach(function (id) { var w = PM.work[id]; if (!w.del && w.f.indexOf("read:") === 0) (by[w.f] || (by[w.f] = { name: w.fname || w.f.slice(5) })).begun = true; });
  var Q = el("section", "panel"), keys = Object.keys(by).filter(function (x) { return by[x].begun; }).sort(), later = Object.keys(by).length - keys.length; Q.innerHTML = '<div class="ph"><h3>Make something</h3><span>one small output per field</span></div>';
  var ql = el("div", "clist"); keys.forEach(function (key) {
    var ws = pmWork(PM, key, "piece"); ql.innerHTML += ws.length ? ws.map(function (w) { return pmPieceRow(w).replace("<small>", "<small>" + esc(by[key].name) + " · "); }).join("") : "<div><span>" + esc(by[key].name) + "<small>" + esc(PM_IDEAS[key.slice(5)] || "Explain one idea from it on a single page.") + '</small></span><b><a href="' + pmMakeLink(key) + '" aria-label="Make something for ' + esc(by[key].name) + '">Make</a></b></div>';
  });
  Q.appendChild(ql); if (later) Q.appendChild(el("p", "pmstat", plural(later, "more field") + " will show up as you open the books.")); box.appendChild(Q);
}
function pmDrawField(box, f) {
  var L = pmLevel(PM, f.id), home = f.kind === "home", up = function (x) { PM.fields[f.id] = Object.assign({}, PM.fields[f.id], x, { at: Date.now() }); };
  box.appendChild(el("p", "crumbs", '<a href="#/polymath/fields">Fields</a><span>›</span>' + esc(f.name)));
  var A = el("section", "panel"); A.innerHTML = '<div class="ph"><h3>' + (home ? "Home base" : f.kind === "deep" ? "Deep field" : "Paused") + "</h3><span>" + pmMinutes(f, 0) + ' min in all</span></div><h2 class="pmh2">' + esc(f.name) + "</h2>";
  if (!home) {
    A.innerHTML += pmStrip(L) + '<p class="pnote">' + (L.next ? "<b>" + L.next + "</b> needs " + L.need.say + ". You have " + L.have + " of " + L.need.n + (L.have >= L.need.n && !L.keyMet ? ", but none is " + L.need.must : "") + ". Time does not count." : "The top level, held up by the work below.") + "</p>";
    if (L.ready) { var mv = btn("Move up to " + L.next, "go", function () { pmAdvance(PM, f.id, Date.now()); pmDone(); }); mv.id = "pmup"; A.appendChild(mv); }
  }
  box.appendChild(A);

  var C = el("section", "panel"), co = f.course || {}, st = PM_START[f.id]; C.innerHTML = '<div class="ph"><h3>Course</h3></div>';
  if (co.title) C.innerHTML += '<p class="pmbook"><b>' + pmLink(co.url, co.title) + "</b>" + (co.note ? "<span>" + esc(co.note) + "</span>" : "") + "</p>";
  else { C.appendChild(el("p", "pnote", "Follow one course from start to finish, so the depth has an order." + (st ? " A place to start: <b>" + esc(st.title) + "</b>." : ""))); if (st) { var us = btn("Use it, with five first milestones", "go", function () { var now = Date.now(); up({ course: { title: st.title, url: st.url, note: "" } }); if (!pmWork(PM, f.id, "mile").length) st.miles.forEach(function (t, i) { var id = f.id + ":m" + i; PM.work[id] = { id: id, f: f.id, type: "mile", title: t, k: null, ord: i + 1, at: now }; }); pmDone(); }); us.id = "pmstart"; C.appendChild(us); } }
  var det = el("details", "pmdet"), fc = el("form"); det.appendChild(el("summary", null, co.title ? "Edit course" : "Enter my own")); fc.noValidate = true;
  var c1 = pmField("Course, textbook or teacher", "text", co.title, "pmct"), c2 = pmField("Link", "text", co.url, "pmcu"), c3 = pmField("Where you are in it", "text", co.note, "pmcn"); [c1, c2, c3].forEach(function (x) { fc.appendChild(x); }); var cs = btn("Save course", ""); cs.type = "submit"; fc.appendChild(cs);
  fc.onsubmit = function (e) { e.preventDefault(); up({ course: { title: c1.input.value.trim(), url: c2.input.value.trim(), note: c3.input.value.trim() } }); pmDone(); }; det.appendChild(fc); C.appendChild(det); box.appendChild(C);

  var M = el("section", "panel"), ms = pmWork(PM, f.id, "mile"), ul = el("ul", "pmmiles"); M.innerHTML = '<div class="ph"><h3>Milestones</h3><span>' + ms.filter(function (m) { return m.k; }).length + " of " + ms.length + "</span></div>";
  ms.forEach(function (m, i) {
    var li = el("li"), lb = el("label"), cb = el("input"); cb.type = "checkbox"; cb.id = "pmm" + i; cb.checked = !!m.k; cb.onchange = function () { PM.work[m.id] = Object.assign({}, PM.work[m.id], { k: cb.checked ? todayKey() : null, at: Date.now() }); pmDone("pmm" + i); };
    lb.appendChild(cb); lb.appendChild(el("span", null, esc(m.title) + (m.k ? "<small>" + pmDate(m.k) + "</small>" : ""))); li.appendChild(lb);
    var rm = btn("Remove", "ghost sm", function () { PM.work[m.id] = Object.assign({}, PM.work[m.id], { del: true, at: Date.now() }); pmDone("pmnewm"); }); rm.setAttribute("aria-label", "Remove " + m.title); li.appendChild(rm); ul.appendChild(li);
  });
  M.appendChild(ms.length ? ul : el("div", "empty", "No milestones yet. Write the next thing you should be able to do."));
  var mf = el("form", "pmset"), mi = el("input"); mi.type = "text"; mi.id = "pmnewm"; mi.placeholder = "Next milestone"; mi.setAttribute("aria-label", "New milestone"); mf.appendChild(mi); var ma = btn("Add", ""); ma.type = "submit"; mf.appendChild(ma);
  mf.onsubmit = function (e) { e.preventDefault(); var v = mi.value.trim(); if (!v) return; var id = "w" + pmId(); PM.work[id] = { id: id, f: f.id, type: "mile", title: v, k: null, ord: 1 + ms.reduce(function (a, m) { return Math.max(a, m.ord); }, 0), at: Date.now() }; mi.value = ""; pmDone("pmnewm"); }; M.appendChild(mf); box.appendChild(M);

  var W = el("section", "panel"), ws = pmWork(PM, f.id, "piece"); W.innerHTML = '<div class="ph"><h3>Projects and evidence</h3><span>' + ws.filter(pmIsDone).length + " finished</span></div>";
  W.appendChild(ws.length ? el("div", "clist", ws.map(pmPieceRow).join("")) : el("div", "empty", "Nothing here yet. A problem set, essay, sketch, model, build or explanation all count. Past work does too."));
  W.appendChild(btn("Add a project or finished work", "ghost", function () { go(pmMakeLink(f.id)); })); box.appendChild(W);

  if (!home) {
    var G = el("section", "panel"), log = pmLog(PM).filter(function (e) { return e.kind === "deep" && e.f === f.id; }).reverse(); G.innerHTML = '<div class="ph"><h3>Practice log</h3><span>' + pmMinutes(f, 7) + " min in 7 days</span></div>";
    var gf = el("form", "pmlogf"); gf.noValidate = true; var g1 = pmField("Minutes", "number", "", "pmgm"), g2 = pmField("What you did", "text", "", "pmgw"), g3 = pmField("Day", "date", todayKey(), "pmgd"); g1.input.min = 1; g1.input.inputMode = "numeric"; g3.input.max = todayKey(); [g1, g2, g3].forEach(function (x) { gf.appendChild(x); }); var gs = btn("Log practice", ""); gs.type = "submit"; gf.appendChild(gs);
    gf.onsubmit = function (e) { e.preventDefault(); var n = Math.round(+g1.input.value); if (!(n > 0 && n <= 1440)) { g1.input.focus(); return; } var x = pmAdd("deep", f.id, n); x.what = g2.input.value.trim(); if (PM_DAY.test(g3.input.value) && g3.input.value <= todayKey()) x.k = g3.input.value; pmDone("pmgm"); }; G.appendChild(gf);
    if (log.length) { var gl = el("div", "clist"); log.slice(0, 12).forEach(function (x) { var d = el("div", null, "<span>" + esc(x.what || "Practice") + "<small>" + pmDate(x.k) + " · " + x.n + " min</small></span>"), rb = el("b"), u = btn("Remove", "ghost sm", function () { pmRemove(x); pmDone("pmgm"); }); u.setAttribute("aria-label", "Remove " + x.n + " minutes on " + pmDate(x.k)); rb.appendChild(u); d.appendChild(rb); gl.appendChild(d); }); G.appendChild(gl); }
    if (f.link && COURSES[f.link]) G.appendChild(el("p", "pmstat", "Time in the " + esc(COURSES[f.link].name) + " track is added on its own.")); box.appendChild(G);
  }

  var Z = el("section", "panel"), nf = pmField("Name", "text", f.name, "pmfn"); Z.innerHTML = '<div class="ph"><h3>This field</h3></div>'; Z.appendChild(nf); nf.input.onchange = function () { var v = nf.input.value.trim(); if (!v) { nf.input.value = f.name; return; } up({ name: v }); pmDone("pmfn"); };
  if (!home) {
    var zr = el("div", "row"), full = f.kind !== "deep" && pmDeep(PM).length >= PM_DEEP_MAX, tg = btn(f.kind === "deep" ? "Pause this field" : "Make it a deep field", "ghost", function () { pmFieldOn(PM, f.id, f.kind !== "deep", Date.now()); pmDone("pmtoggle"); }); tg.id = "pmtoggle"; tg.disabled = full; zr.appendChild(tg);
    var dl = btn("Remove field", "danger sm", function () { if (!dl.dataset.armed) { dl.dataset.armed = "1"; dl.textContent = "Sure? Remove it"; setTimeout(function () { delete dl.dataset.armed; dl.textContent = "Remove field"; }, 3000); return; } up({ del: true }); pmSave(); go("#/polymath/fields"); }); if (f.kind !== "deep") zr.appendChild(dl);
    Z.appendChild(zr); Z.appendChild(el("p", "pmstat", full ? "Two deep fields are active. Pause one of them first." : f.kind === "deep" ? "Pausing keeps the level, the log and the work." : "Paused. Everything in it is kept."));
  }
  box.appendChild(Z);
}
/* a project, or a finished piece of work, for a deep field or a field you only read in */
function pmDrawPiece(box, key, id) {
  var w = id && PM.work[id]; if (w && w.del) w = null; var f = PM.fields[key], rk = key.indexOf("read:") === 0;
  if (!f && !rk) { go("#/polymath/fields"); return; }
  var bk = rk && pmBooks(PM).filter(function (b) { return pmReadKey(b.field) === key; })[0], name = f ? f.name : bk ? bk.field : w && w.fname || key.slice(5), back = f ? "#/polymath/fields/" + key : "#/polymath/fields", p = el("form", "panel pmnote"); p.noValidate = true;
  p.innerHTML = '<div class="ph"><h3>' + (w ? "Your work" : "Make something") + "</h3></div><h2>" + esc(name) + '</h2><p class="pnote">' + (rk ? esc(PM_IDEAS[key.slice(5)] || "Explain one idea from it on a single page.") + " Small is the point." : "Save it now as a project and finish it later, or add work that is already done.") + "</p>";
  var t = pmField("Title", "text", w && w.title, "pmwt"), kd = el("div", "field"), kl = el("label", "f", "What it is"), ks = el("select"); ks.id = "pmwk"; kl.htmlFor = "pmwk"; PM_KINDS.forEach(function (o) { var y = el("option", null, o[1]); y.value = o[0]; ks.appendChild(y); }); ks.value = w ? w.kind : "explanation"; kd.appendChild(kl); kd.appendChild(ks);
  var wh = pmField("What does it show you can do?", "area", w && w.what, "pmww", "Needed to finish it. A sentence or two."), u = pmField("Link to it", "text", w && w.url, "pmwu", "Optional."), sn = pmField("Who has read, seen or used it?", "text", w && w.seen, "pmws", "Optional. Producing asks for one piece someone else has seen."); wh.input.rows = 3;
  p.appendChild(t); p.appendChild(kd); p.appendChild(wh); p.appendChild(u); if (!rk) p.appendChild(sn);
  var er = el("p", "pmstat"); er.setAttribute("role", "alert"); p.appendChild(er);
  function save(done) {
    if (!t.input.value.trim()) { er.textContent = "Give it a title."; t.input.focus(); return; }
    if (done && !wh.input.value.trim()) { er.textContent = "Say what it shows you can do, then it counts as finished."; wh.input.focus(); return; }
    var cur = w ? PM.work[w.id] || w : { id: "w" + pmId(), f: key, type: "piece", ord: Date.now(), k: null }, first = done && !cur.paid;
    PM.work[cur.id] = Object.assign({}, cur, { title: t.input.value.trim(), kind: ks.value, what: wh.input.value.trim(), url: u.input.value.trim(), seen: sn.input.value.trim(), fname: name, k: done ? cur.k || todayKey() : null, paid: cur.paid || done, at: Date.now() });
    pmSave(); if (first) gmGain("polymath", 25, null); go(back);
  }
  var r = el("div", "row"), fin = btn(w && w.k ? "Save changes" : "Finished", "go"); fin.type = "submit"; r.appendChild(fin); if (!(w && w.k)) r.appendChild(btn("Save as in progress", "ghost", function () { save(false); })); r.appendChild(btn("Cancel", "ghost", function () { go(back); }));
  if (w) { var rm = btn("Remove", "danger", function () { if (!rm.dataset.armed) { rm.dataset.armed = "1"; rm.textContent = w.up ? "Sure? The level may drop" : "Sure? Remove it"; setTimeout(function () { delete rm.dataset.armed; rm.textContent = "Remove"; }, 3000); return; } PM.work[w.id] = Object.assign({}, PM.work[w.id], { del: true, at: Date.now() }); pmSave(); go(back); }); r.appendChild(rm); }
  p.appendChild(r); p.onsubmit = function (e) { e.preventDefault(); save(true); }; box.appendChild(p);
}

/* ============================================================ REVIEW: the quarter ============================================================ */
function pmExtra(Q) { var out = {}; pmFields("deep").forEach(function (f) { if (f.link) Object.keys(plog).forEach(function (d) { var x = ((plog[d] || {}).by || {})[f.link]; if (x && d >= Q.from && d <= Q.to) out[f.id] = (out[f.id] || 0) + x.s / 60; }); }); return out; }
function pmQName(Q) { return ["January to March", "April to June", "July to September", "October to December"][Q.q] + " " + Q.y; }
function pmDrawReview(box, qid) {
  var k = todayKey(), now = pmQuarter(k), due = pmReviewDue(PM, k), m = /^(\d{4})-Q([1-4])$/.exec(qid || ""), Q = m ? pmQuarterOf(+m[1], m[2] - 1) : due.q; if (Q.from > now.from) Q = now;
  var L = pmQuarterOf(Q.y, Q.q - 1), S = pmQuarterStats(PM, Q, pmExtra(Q)), B = pmQuarterStats(PM, L, pmExtra(L)), cur = Q.id === now.id;
  var h = el("div", "pmqnav"), older = el("a", null, "Earlier"), later = el("a", null, "Later"); older.href = "#/polymath/review/" + L.id; later.href = "#/polymath/review/" + pmQuarterOf(Q.y, Q.q + 1).id; h.appendChild(B.any ? older : el("span")); h.appendChild(el("h2", null, pmQName(Q))); h.appendChild(cur ? el("span") : later); box.appendChild(h);
  var st = function (v, was, label) { return '<div class="stat"><b>' + v + "</b><span>" + label + (B.any ? "<br>before: " + was : "") + "</span></div>"; }, ac = function (x) { return x.recall.n ? x.recall.pct + "%" : "–"; };
  var p = el("section", "panel"); p.innerHTML = '<div class="ph"><h3>' + (cur ? "This quarter so far" : "The quarter") + "</h3><span>" + plural(S.days, "reading day") + '</span></div><div class="stats">' + st(S.pages, B.pages, "pages") + st(S.notes, B.notes, "notes") + st(ac(S), ac(B), "recall") + st(S.made + S.essays, B.made + B.essays, "outputs") + st(Math.round(S.min), Math.round(B.min), "practice min") + st(pmStreakNow().best, pmStreakNow().best, "best streak").replace(/<br>before: \d+/, "") + "</div>" + (S.any ? "" : '<div class="empty">Nothing recorded in this quarter yet. It fills in as you read, recall and make things.</div>'); box.appendChild(p);
  var qs = function (list) { return '<div class="clist">' + list.slice(0, 5).map(function (x) { return "<div><span>" + esc(x.c.q) + "<small>" + esc(PM.books[x.c.b].title) + "</small></span></div>"; }).join("") + "</div>"; };
  if (S.recall.n) { var c = el("section", "panel"); c.innerHTML = '<div class="ph"><h3>What recall shows</h3><span>' + plural(S.recall.n, "answer") + "</span></div>" + (S.stuck.length ? '<p class="pmsub">Stuck, by the last answer</p>' + qs(S.stuck) : "") + (S.slipped.length ? '<p class="pmsub" style="margin-top:12px">Slipped</p>' + qs(S.slipped) : ""); box.appendChild(c); }
  if (S.neglected.length && S.any) { var n = el("section", "panel"); n.innerHTML = '<div class="ph"><h3>Quiet fields</h3><span>nothing this quarter</span></div><p class="pnote">' + S.neglected.map(function (x) { return esc(x.name) + (x.kind === "deep" ? " (deep)" : ""); }).join(", ") + ". Pick one to return to, or let them rest on purpose.</p>"; box.appendChild(n); }

  var R = PM.reviews[Q.id] || {}, prev = PM.reviews[L.id], w = el("form", "panel pmnote"); w.noValidate = true;
  w.innerHTML = '<div class="ph"><h3>Quarterly review</h3><span>' + (R.k ? "saved " + pmDate(R.k) : cur && !due.open ? "opens " + pmDate(pmStep(Q.to, -6)) : "") + "</span></div>" + (prev && prev.change.trim() ? '<div class="pmans"><b>Last time you wanted to change</b><div class="pmpre">' + esc(prev.change) + "</div></div>" : "") + (cur && !due.open && !R.k ? '<p class="pnote">You can start early. What you write is kept as a draft.</p>' : "");
  var F = { stuck: pmField("What stuck?", "area", R.stuck, "pmrs"), didnt: pmField("What didn't?", "area", R.didnt, "pmrd"), change: pmField("What will you change?", "area", R.change, "pmrc", "One thing is enough. It is shown at the top of the next review.") }; Object.keys(F).forEach(function (x) { F[x].input.rows = 3; w.appendChild(F[x]); });
  var er = el("p", "pmstat"); er.setAttribute("role", "alert"); w.appendChild(er);
  /* always later than the copy it replaces: saving writes the draft and then the finished review, and in the same millisecond the merge could keep the draft */
  function put(x) { var was = PM.reviews[Q.id] || {}; PM.reviews[Q.id] = Object.assign({ k: null }, was, { stuck: F.stuck.input.value, didnt: F.didnt.input.value, change: F.change.input.value, at: Math.max(Date.now(), (was.at || 0) + 1) }, x); pmSave(); }
  w.oninput = function () { pmDraft(put); };
  var sv = btn(R.k ? "Save changes" : "Save review", "go"); sv.type = "submit"; w.appendChild(sv);
  w.onsubmit = function (e) { e.preventDefault(); pmNoDraft(); var bad = Object.keys(F).filter(function (x) { return !F[x].input.value.trim(); })[0]; put(); if (bad) { er.textContent = "One line for each is enough. Your draft is kept."; F[bad].input.focus(); return; } var first = !PM.reviews[Q.id].paid; put({ k: PM.reviews[Q.id].k || k, paid: true }); if (first) gmGain("polymath", 20, null); toast("Review saved.", ""); pmRedraw(); };
  box.appendChild(w);

  var gaps = pmNotes(PM).filter(function (n) { return n.gaps; }), g = el("section", "panel"); g.innerHTML = '<div class="ph"><h3>What I could not explain</h3></div>';
  g.appendChild(gaps.length ? el("div", "clist", gaps.map(function (n) { return "<div><span>" + esc(PM.books[n.b].title) + '<small class="pmpre">' + esc(n.gaps) + "</small></span></div>"; }).join("")) : el("div", "empty", "Gaps show up here after you finish a book and explain it to someone.")); box.appendChild(g);
}
