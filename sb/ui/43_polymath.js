/* ============================================================
   UI 4d: Polymath, the reading track, at #/polymath/<tab>
   Today (one phone screen, one tap to log), Library (the queue and
   the finish-a-book flow), Fields and Review. The rules live in
   sb/polymath.js; this file draws them and saves what changes.
   ============================================================ */
var PM = null, pmHold = false, pmDraftTimer = 0;
var PM_TABS = [["today", "Today"], ["library", "Library"], ["fields", "Fields"], ["review", "Review"]];
function pmLoad() {
  var raw = null; pmHold = false;
  try { raw = STORE.get(PM_KEY); } catch (e) {}
  if (!raw) { PM = pmSeed(); return; }
  try { var st = JSON.parse(raw); if (!st || typeof st !== "object" || !st.books) throw new Error("not a shelf"); PM = pmNorm(st); }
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
function pmApplySync(x) { if (!x) return; PM = pmNorm(x); pmHold = false; try { STORE.set(PM_KEY, JSON.stringify(PM)); } catch (e) { saveState = "error"; } }
pmLoad();
window.addEventListener("storage", function (e) { if (e.key !== PM_KEY || !e.newValue) return; try { PM = pmMerge(JSON.parse(e.newValue), PM); } catch (x) { return; } if (view === "polymath" && !pmEditing()) pmRedraw(); });
window.addEventListener("pagehide", function () { if (pmDraftTimer) { clearTimeout(pmDraftTimer); pmDraftTimer = 0; pmSave(); } });

/* someone is typing here: a sync that lands now must not redraw the form away */
function pmEditing() { var a = document.activeElement; return view === "polymath" && !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); }
function pmRedraw(focus) { var y = window.scrollY; route(); window.scrollTo(0, y); var f = focus && $(focus); if (f) f.focus({ preventScroll: true }); }
function pmDone(focus) { pmSave(); pmRedraw(focus); }
function pmId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function pmUnits(b, n) { var u = PM_UNITS[b.unit] || PM_UNITS.pages; return n + " " + (n === 1 ? u[0] : u[1]); }
function pmAmount(b, n) { return b.unit === "minutes" ? fmtDur(n * 60) : pmUnits(b, n); }
function pmDate(k) { if (!k) return ""; var d = plKeyDate(k), o = { month: "short", day: "numeric" }; if (d.getFullYear() !== new Date().getFullYear()) o.year = "numeric"; return d.toLocaleDateString(undefined, o); }
function pmAdd(kind, ref, n) { var now = Date.now(), e = { id: pmId(), t: now, k: todayKey(), kind: kind, n: n, at: now }; if (kind === "read") { e.b = ref; e.track = PM.books[ref].track; } else e.f = ref; PM.log[e.id] = e; return e; }
function pmRemove(e) { e = PM.log[e.id] || e; e.del = true; e.at = Date.now(); }
/* 15 minutes of field practice: what was logged here, plus time in a skill track a field is linked to (Swedish) */
function pmLinked(k) { var by = (plog[k] || {}).by || {}; return Object.keys(PM.fields).reduce(function (a, id) { var f = PM.fields[id]; return a + (!f.del && f.kind === "deep" && f.link && by[f.link] ? by[f.link].s / 60 : 0); }, 0); }
function pmFields(kind) { return Object.keys(PM.fields).map(function (k) { return PM.fields[k]; }).filter(function (f) { return !f.del && (!kind || f.kind === kind); }).sort(function (a, b) { return a.ord - b.ord; }); }
function pmStreakNow() { return pmStreak(pmPagesByDay(PM), PM.set.min, todayKey()); }
function pmOwed() { return pmBooks(PM, "finished").filter(function (b) { return PM.notes[b.id] && !PM.notes[b.id].ex; }); }
function pmCardData() {
  var D = pmDay(PM, todayKey()), b = pmActive(PM), s = pmStreakNow();
  return { k: "polymath", glyph: "✶", name: "Polymath", lv: b ? b.title : "No book open", meta: D.read + " of " + D.goal + " pages today · " + s.days + "-day streak", due: 0, bar: D.read / D.goal, color: "var(--gold)" };
}

function drawPolymath(box, parts) {
  var tab = PM_TABS.some(function (t) { return t[0] === parts[0]; }) ? parts[0] : "today", s = pmStreakNow();
  box.appendChild(el("div", "pmhead", '<h1>Polymath</h1><span>' + (s.days ? s.days + "-day streak" : "Streak starts at " + plural(PM.set.min, "page")) + '</span>'));
  var nav = el("nav", "subnav pmnav"); nav.setAttribute("aria-label", "Polymath"); nav.innerHTML = PM_TABS.map(function (t) { return '<a href="#/polymath/' + t[0] + '"' + (tab === t[0] ? ' aria-current="page"' : "") + ">" + t[1] + "</a>"; }).join(""); box.appendChild(nav);
  if (pmHold) box.appendChild(el("div", "warn", "The saved copy of this track could not be read, so nothing here is being saved. It is kept in this browser. Restore a backup or sync on the <a href='#/sync'>Sync page</a> to carry on."));
  var body = el("div", "pm"); box.appendChild(body);
  var b = PM.books[parts[2]]; if (b && b.del) b = null;
  if (tab === "today") parts[1] === "settings" ? pmDrawSettings(body) : pmDrawToday(body, s);
  else if (tab === "library" && parts[1] === "book") pmDrawEdit(body, b);
  else if (tab === "library" && parts[1] === "finish" && b) pmDrawFinish(body, b);
  else if (tab === "library" && parts[1] === "explain" && b && PM.notes[b.id]) pmDrawExplain(body, b);
  else if (tab === "library") pmDrawLibrary(body);
  else if (tab === "fields") pmDrawFields(body);
  else pmDrawReview(body);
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
  if (last) { st.textContent = (last.n >= 0 ? "Logged " + pmUnits(b, last.n) : "Moved back " + pmUnits(b, -last.n)) + " at " + new Date(last.t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) + ". "; var u = el("button", "pmlink", "Undo"); u.type = "button"; u.onclick = function () { pmRemove(last); pmDone(prefix + "pos"); }; st.appendChild(u); }
  w.appendChild(st);
  return w;
}
function pmDrawToday(box, s) {
  var k = todayKey(), D = pmDay(PM, k), b = pmActive(PM), deep = D.deep + pmLinked(k);
  var p = el("section", "panel pmcard");
  if (b) {
    var pos = pmPos(PM, b), part = pmPart(PM, b), fin = pmProject(PM, k)[b.id], end = b.pages && pos >= b.pages;
    p.innerHTML = '<div class="pmkick"><span class="kick">' + esc(b.field || "Main book") + '</span><span>' + esc(PM.set.cue) + '</span></div><h2>' + esc(b.title) + '</h2><p class="pmsub">' + (part ? esc(part.title) + ", " + part.at + " of " + part.of + " · " : "") + (b.pages ? pos + " of " + pmUnits(b, b.pages) : pmUnits(b, pos)) + (fin && !end ? " · done about " + pmDate(fin) : "") + '</p><div class="pbar"><span style="width:' + (b.pages ? Math.min(100, 100 * pos / b.pages) : 0) + '%"></span></div>' +
      '<div class="pmcount"><b>' + D.read + '</b><span>of ' + plural(D.goal, "page") + ' today</span><em>' + (D.goalMet ? "Goal met" : D.kept ? "Streak kept" : s.forgiven ? "Yesterday is forgiven. " + plural(D.min, "page") + " keeps the streak." : plural(D.min, "page") + " keeps the streak") + '</em></div>';
    p.appendChild(pmLogger(b, [2, 5, 10, 20], "pmt"));
    if (end) p.appendChild(btn("Finish this book: write the note", "go", function () { go("#/polymath/library/finish/" + b.id); }));
  } else {
    p.innerHTML = '<div class="empty">No main book open. Choose the next one and it appears here with its log buttons.</div>';
    p.appendChild(btn("Choose a book", "go", function () { go("#/polymath/library"); }));
  }
  box.appendChild(p);
  if (!D.busy) {
    var d = el("section", "panel tight pmdeep"), fs = pmFields("deep"), sel = el("select"); sel.id = "pmfield"; sel.setAttribute("aria-label", "Field practised");
    var lastDeep = pmLog(PM).filter(function (e) { return e.kind === "deep"; }).pop();
    fs.forEach(function (f) { var o = el("option", null, esc(f.name)); o.value = f.id; sel.appendChild(o); });
    /* the two fields take turns: the one not practised last is offered first */
    var turn = pmDrawToday.pick || (lastDeep && lastDeep.k === k ? lastDeep.f : (fs.filter(function (f) { return !lastDeep || f.id !== lastDeep.f; })[0] || {}).id); if (turn) sel.value = turn;
    sel.onchange = function () { pmDrawToday.pick = sel.value; };
    d.innerHTML = '<div class="pmkick"><span class="kick">Deep field</span><span>' + Math.round(deep) + " of " + D.deepNeed + ' min' + (deep >= D.deepNeed ? ", done" : "") + '</span></div>';
    var r = el("div", "row");
    if (fs.length) { r.appendChild(sel); [5, 15].forEach(function (n) { var x = btn("+" + n + " min", "ghost", function () { pmAdd("deep", sel.value, n); pmDone("pmdeep" + n); }); x.id = "pmdeep" + n; r.appendChild(x); }); }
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
  var F = { cue: pmField("Habit cue", "text", S.cue, "pmcue", "When you will read, tied to something you already do."), p0: pmField("Pages a day now", "number", g0.pages, "pmg0"), until: pmField("Through", "date", g0.until || "", "pmuntil"), p1: pmField("Pages a day after that", "number", g1.pages, "pmg1"), min: pmField("Minimum that keeps the streak", "number", S.min, "pmmin"), deep: pmField("Deep field practice, minutes a day", "number", S.deepMin, "pmdeepmin") };
  var g = el("div", "grid2"); Object.keys(F).forEach(function (k) { if (F[k].input.type === "number") { F[k].input.min = k === "deep" ? 0 : 1; F[k].input.inputMode = "numeric"; } g.appendChild(F[k]); }); p.appendChild(g);
  var r = el("div", "row"), sv = btn("Save", "go"); sv.type = "submit"; r.appendChild(sv); r.appendChild(btn("Cancel", "ghost", function () { go("#/polymath/today"); })); p.appendChild(r);
  p.onsubmit = function (e) {
    e.preventDefault();
    var n = function (f, d, lo) { var v = Math.round(+f.input.value); return f.input.value !== "" && v >= lo ? v : d; }, u = F.until.input.value, a = n(F.p0, g0.pages, 1), c = n(F.p1, g1.pages, 1);
    PM.set = Object.assign({}, S, { cue: F.cue.input.value.trim() || S.cue, goals: u ? [{ until: u, pages: a }, { until: null, pages: c }] : [{ until: null, pages: a }], min: n(F.min, S.min, 1), deepMin: n(F.deep, S.deepMin, 0), at: Date.now() });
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
  var cl = el("div", "clist"); done.forEach(function (b) { var n = PM.notes[b.id], has = n && !n.draft; cl.innerHTML += "<div><span>" + esc(b.title) + "<small>" + [b.author, b.field, b.finished ? pmDate(b.finished) : ""].filter(Boolean).map(esc).join(" · ") + (has ? "" : " · no note yet") + '</small></span><b><a href="#/polymath/library/finish/' + esc(b.id) + '">' + (has ? "Note" : "Write the note") + "</a></b></div>"; });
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
  function draft() { pmDraftTimer = 0; if (b.status === "finished" || PM.notes[b.id] && PM.notes[b.id].draft === false) return; PM.notes[b.id] = Object.assign({}, PM.notes[b.id], { b: b.id, a: a, draft: true, at: Date.now() }); pmSave(); b = PM.books[b.id]; }
  p.oninput = function () { read(); clearTimeout(pmDraftTimer); pmDraftTimer = setTimeout(draft, 600); }; read();
  p.appendChild(wc); p.appendChild(er);
  var r = el("div", "row"), sv = btn(was ? "Save changes" : "Finish the book", "go"); sv.type = "submit"; r.appendChild(sv); r.appendChild(btn("Back to Library", "ghost", function () { if (pmDraftTimer) { clearTimeout(pmDraftTimer); draft(); } go("#/polymath/library"); })); p.appendChild(r);
  p.onsubmit = function (e) {
    e.preventDefault(); read(); clearTimeout(pmDraftTimer); pmDraftTimer = 0;
    if (!pmNoteReady(a)) { draft(); var i = a.findIndex(function (x) { return !x.trim(); }); er.textContent = "Still open: " + PM_QUESTIONS[i]; fs[i].input.focus(); return; }
    var first = !old || old.draft !== false, R = pmFinish(PM, b.id, a, Date.now(), todayKey()); pmSave();
    if (first) gmGain("polymath", 20, null);
    if (R && R.next) toast("Next up: <b>" + esc(R.next.title) + "</b>.", "");
    go(PM.notes[b.id].ex ? "#/polymath/library" : "#/polymath/library/explain/" + b.id);
  };
  box.appendChild(p);
}
function pmDrawExplain(box, b) {
  var n = PM.notes[b.id], p = el("form", "panel pmnote"); p.noValidate = true;
  p.innerHTML = '<div class="ph"><h3>Explain it</h3></div><h2>' + esc(b.title) + '</h2><p class="pnote">Tell someone the main argument in a few minutes, with no notes. Where you stall is what you have not understood yet.</p>';
  var w = pmField("Who did you explain it to?", "text", n.who, "pmwho"), g = pmField("What couldn't you explain?", "area", n.gaps, "pmgaps", "Leave it empty if nothing stopped you."); g.input.rows = 5; p.appendChild(w); p.appendChild(g);
  var er = el("p", "pmstat"); er.setAttribute("role", "alert"); p.appendChild(er);
  var r = el("div", "row"), sv = btn("Save", "go"); sv.type = "submit"; r.appendChild(sv); r.appendChild(btn("Later", "ghost", function () { go("#/polymath/library"); })); p.appendChild(r);
  p.onsubmit = function (e) { e.preventDefault(); if (!w.input.value.trim()) { er.textContent = "Say who you explained it to, or choose Later."; w.input.focus(); return; } var first = !n.ex; PM.notes[b.id] = Object.assign({}, PM.notes[b.id], { who: w.input.value.trim(), gaps: g.input.value.trim(), ex: true, at: Date.now() }); pmSave(); if (first) gmGain("polymath", 10, null); go("#/polymath/library"); };
  box.appendChild(p);
}

/* ============================================================ FIELDS, REVIEW: what Phase 1 already records ============================================================ */
function pmDrawFields(box) {
  var k = todayKey(), wk = pmStep(k, -6), log = pmLog(PM), p = el("section", "panel"); p.innerHTML = '<div class="ph"><h3>Deep fields</h3><span>two at most</span></div>';
  pmFields().forEach(function (f) {
    var m = log.filter(function (e) { return e.kind === "deep" && e.f === f.id && e.k >= wk; }).reduce(function (a, e) { return a + e.n; }, 0);
    if (f.link) for (var d = wk; d <= k; d = pmStep(d, 1)) m += (((plog[d] || {}).by || {})[f.link] || { s: 0 }).s / 60;
    var w = pmField(f.kind === "home" ? "Home base" : "Deep field", "text", f.name, "pmf" + f.id, f.kind === "home" ? "Where you already work. It does not take one of the two places." : Math.round(m) + " min in the last 7 days" + (f.link && COURSES[f.link] ? ", including the " + COURSES[f.link].name + " track" : "") + ".");
    w.input.onchange = function () { var v = w.input.value.trim(); if (!v) { w.input.value = f.name; return; } PM.fields[f.id] = Object.assign({}, f, { name: v, at: Date.now() }); pmSave(); }; p.appendChild(w);
  });
  p.appendChild(el("p", "pnote", "Courses, milestones, projects and levels arrive in the next phase.")); box.appendChild(p);
  var by = {}; pmBooks(PM).forEach(function (b) { if (!b.field) return; var x = by[b.field] || (by[b.field] = { pages: 0, notes: 0, books: 0 }); x.books++; if (b.unit === "pages") x.pages += log.reduce(function (a, e) { return e.kind === "read" && e.b === b.id ? a + e.n : a; }, 0); if (PM.notes[b.id] && !PM.notes[b.id].draft) x.notes++; });
  var q = el("section", "panel"); q.innerHTML = '<div class="ph"><h3>Fields on your shelf</h3></div><div class="clist">' + Object.keys(by).sort(function (a, b) { return by[b].notes - by[a].notes || by[b].pages - by[a].pages || (a < b ? -1 : 1); }).map(function (f) { return "<div><span>" + esc(f) + "<small>" + plural(by[f].books, "book") + "</small></span><b>" + plural(by[f].notes, "note") + " · " + plural(by[f].pages, "page") + "</b></div>"; }).join("") + "</div>"; box.appendChild(q);
}
function pmDrawReview(box) {
  var k = todayKey(), by = pmPagesByDay(PM), sum = function (n) { var t = 0, from = pmStep(k, 1 - n); Object.keys(by).forEach(function (d) { if (d >= from && d <= k) t += by[d]; }); return t; }, s = pmStreakNow(), notes = Object.keys(PM.notes).map(function (i) { return PM.notes[i]; }).filter(function (n) { return !n.draft && PM.books[n.b] && !PM.books[n.b].del; });
  var p = el("section", "panel"); p.innerHTML = '<div class="ph"><h3>So far</h3></div><div class="stats"><div class="stat"><b>' + sum(7) + '</b><span>pages, 7 days</span></div><div class="stat"><b>' + sum(90) + '</b><span>pages, 90 days</span></div><div class="stat"><b>' + notes.length + '</b><span>notes</span></div><div class="stat"><b>' + s.best + '</b><span>best streak</span></div></div>'; box.appendChild(p);
  var gaps = notes.filter(function (n) { return n.gaps; }), g = el("section", "panel"); g.innerHTML = '<div class="ph"><h3>What I could not explain</h3></div>';
  g.appendChild(gaps.length ? el("div", "clist", gaps.map(function (n) { return "<div><span>" + esc(PM.books[n.b].title) + '<small class="pmpre">' + esc(n.gaps) + "</small></span></div>"; }).join("")) : el("div", "empty", "Gaps show up here after you finish a book and explain it to someone.")); box.appendChild(g);
  box.appendChild(el("p", "pnote", "Recall questions come next, and the quarterly review after that."));
}
