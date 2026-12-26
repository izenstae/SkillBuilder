/* ============================================================
   UI 4c: goals, tasks, ideas, the evening check-in and the Sunday
   reset, at #/goals/<page> and #/tasks. The rules live in sb/life.js;
   this file draws them and saves what changes.
   The sync file is only unlisted, so none of this goes into it as it
   is. With a passphrase the whole store is locked here first (AES-GCM,
   the key made from the passphrase by PBKDF2); without one it stays on
   this device. The key is kept in LIFE_LOCK, in this browser only.
   ============================================================ */
var LIFE = null, lifeHold = false, lifeSkip = 0, LIFE_LOCK = "sb-life-lock-v1", lifeLock = { key: null, seen: null, over: 0 };   /* key: { s, raw }; seen: the lock on the synced copy; over: a lock to replace; own: this device could read what that lock holds; prev: the key before this one */
function lifeLoad() {
  var raw = null; lifeHold = false;
  try { raw = STORE.get(LIFE_KEY); LIFE = raw ? lfNorm(JSON.parse(raw)) : lfNew(); LIFE.links = {}; }
  catch (e) { try { STORE.set(LIFE_KEY + ".corrupt", raw); } catch (e2) {} LIFE = lfNew(); lifeHold = true; }   /* never write over a copy that could not be read */
  try { var p = JSON.parse(STORE.get(LIFE_LOCK) || "null"); if (p) lifeLock = { key: p.key || null, seen: p.seen || null, over: p.over || 0, own: !!p.own, prev: p.prev || null }; } catch (e) {}
}
/* links: with the connectors' addresses and keys, only for a copy that is about to be locked. A backup file gets none */
function lifeSnapshot(links) { if (!LIFE || lifeHold) return null; var x = JSON.parse(JSON.stringify(LIFE)); x.links = links ? linksOut() : {}; return x; }
/* another tab may have saved since this one loaded: merge with what is stored rather than overwrite it */
function lifeSave() {
  if (lifeHold) { toast("<b>Not saved.</b> The saved goals on this device could not be read. Sync or restore a backup first.", ""); return; }
  try { var raw = STORE.get(LIFE_KEY); if (raw) LIFE = lfMerge(JSON.parse(raw), LIFE); LIFE.links = {}; } catch (e) {}
  try { STORE.set(LIFE_KEY, JSON.stringify(LIFE)); } catch (e) { saveState = "error"; drawSaveTag(); return; }
  if (lifeLock.key) { lifeReady(); if (typeof syncSoon === "function") syncSoon(); }
  if (typeof remindSoon === "function") remindSoon();
}
function lifeLockSave() { storeKeep(LIFE_LOCK, JSON.stringify(lifeLock)); }
function lifeApplySync(x) { if (!x) return; LIFE = lfNorm(x); linksTake(LIFE.links); LIFE.links = {}; lifeHold = false; try { STORE.set(LIFE_KEY, JSON.stringify(LIFE)); } catch (e) { saveState = "error"; } }
lifeLoad();
window.addEventListener("storage", function (e) {
  if (!e.newValue) return;
  try { if (e.key === LIFE_KEY) LIFE = lfMerge(JSON.parse(e.newValue), LIFE); else if (e.key === LIFE_LOCK) lifeLock = JSON.parse(e.newValue); else return; } catch (x) { return; }
  if ((view === "home" || view === "goals" || view === "tasks" || view === "finances" || gradesOpen()) && !lifeEditing()) lifeRedraw();
});
/* someone is typing: a sync that lands now must not redraw the form away */
function lifeEditing() { var a = document.activeElement; return (gradesOpen() || view === "goals" || view === "home" || view === "world" || view === "tasks" || view === "sync" || view === "calendar" || view === "finances") && !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== "checkbox" && (view === "goals" || view === "finances" || gradesOpen() || !!a.value); }
function lifeRedraw(focus) { if (view === "home") homeRedraw(); else { var y = window.scrollY; route(); if (view === "finances") $("main").classList.add("still"); window.scrollTo(0, y); } var f = focus && $(focus); if (f) f.focus({ preventScroll: true }); }
function lifeId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function lifePut(part, id, o) { LIFE[part][id] = Object.assign({ id: id }, LIFE[part][id], o, { at: Date.now() }); lifeSave(); return LIFE[part][id]; }

/* ---- a goal's colour, sign and count ---- */
function lifeArea(id) { return LIFE_AREAS.filter(function (a) { return a[0] === id; })[0] || LIFE_AREAS[3]; }
function lifeSlug(id) { var g = LIFE.goals[id] || {}; if (g.kind === "read") return "polymath"; if (g.ref && TRACKS.indexOf(g.ref) >= 0) return g.ref; return { learning: "sv", career: "poker", body: "he", life: "life" }[g.area] || "life"; }
function lifeGlyph(id) { var g = LIFE.goals[id] || {}; return g.kind === "read" ? "✶" : g.ref && TRACKS.indexOf(g.ref) >= 0 ? trackGlyph(g.ref) : lifeArea(g.area)[2]; }
function lifeFacts(sun) {
  var days = lfWeekDays(sun), P = pokerRead().plog || {}, pages = pmPagesByDay(PM), body = hlWeek(healthAll(), days);
  return {
    nights: body.full, workouts: body.workouts, body: body,
    lessons: function (cid) { return Object.keys(progress).filter(function (k) { return k.indexOf(cid + ":") === 0 && progress[k] > 1 && days.indexOf(dayKey(progress[k])) >= 0; }).length; },
    read: days.filter(function (k) { return (pages[k] || 0) >= Math.max(1, pmGoalOn(PM, k)); }).length,
    pages: days.reduce(function (a, k) { return a + (pages[k] || 0); }, 0),
    study: function (ref) { return days.reduce(function (a, k) { var d = plog[k] || {}, pk = (P[k] || {}).s || 0; return a + (ref === "poker" ? pk : ref ? ((d.by || {})[ref] || {}).s || 0 : (d.s || 0) + pk) / 60; }, 0); }
  };
}
function lifeOver(g) { var c = g.kind === "course" && COURSES[g.ref]; return c ? { n: courseLessonsPassed(c), of: courseLessonsTotal(c) } : null; }
function lifeCount(w) { return w.of === 1 && /s$/.test(w.word) ? w.n + " of 1 " + w.word.slice(0, -1) : w.of ? w.n + " of " + w.of + (w.word === "min" ? " min" : " " + w.word) : "no steps yet"; }

/* ---- steps, in the plan and out of it ---- */
function stepBlocks(dk, today) {
  return lfStepsOn(LIFE, dk, today).map(function (s) {
    return { skill: "goal:" + s.g, kind: "step", id: s.id, min: s.min, label: s.text, href: "#/goals", school: true, done: !!s.done, marked: !!s.done, why: "A step toward " + LIFE.goals[s.g].title + "." + (!s.done && s.day < today ? " It was for " + lifeDay(s.day) + "." : "") };
  });
}
function lifeStepTick(id) { var s = LIFE.steps[id]; if (s) lifePut("steps", id, { done: s.done ? "" : todayKey() }); }
function lifeDay(k) { var n = Math.round((plKeyDate(k) - plKeyDate(todayKey())) / SRS_DAY); return n === 0 ? "today" : n === 1 ? "tomorrow" : n === -1 ? "yesterday" : n > 0 && n < 7 ? PL_DAYS[plKeyDate(k).getDay()] : plKeyDate(k).toLocaleDateString(undefined, { month: "short", day: "numeric" }); }
/* the day of the next seven with the most free time once its other steps are in it; never a game day while another is open */
function lifeBestDay() {
  var t = todayKey(), best = null, late = new Date().getHours() >= 18 ? 1 : 0;
  for (var i = late; i < 7; i++) {
    var k = lfAdd(t, i), wd = plKeyDate(k).getDay(), m = plFreeMinutes(HUB.plan, wd, k) - lfStepsOn(LIFE, k, t).reduce(function (a, s) { return a + (s.done ? 0 : s.min * 3); }, 0) - (plGameDay(HUB.plan, wd, k) ? 1440 : 0);
    if (!best || m > best.m) best = { k: k, m: m };
  }
  return best.k;
}

/* ---- small pieces ---- */
function lifeTick(on, label, fn) { var k = el("button", "pck", "<i>" + TICK + "</i>"); k.type = "button"; k.setAttribute("aria-label", (on ? "Undo: " : "Mark done: ") + label); k.setAttribute("aria-pressed", !!on); k.onclick = function (e) { e.preventDefault(); e.stopPropagation(); if (!on) burst(k, "var(--green)"); fn(); }; return k; }
function lifeField(id, label, node) { var w = el("div", "field"), l = el("label", "f", label); l.htmlFor = id; node.id = id; w.appendChild(l); w.appendChild(node); return w; }
function lifeInput(ph, val, max) { var i = el("input"); i.type = "text"; i.placeholder = ph || ""; i.value = val || ""; i.maxLength = max || 200; i.autocomplete = "off"; return i; }
function lifeSelect(opts, val) { var s = el("select"); opts.forEach(function (o) { var x = el("option", "", esc(o[1])); x.value = o[0]; s.appendChild(x); }); s.value = val == null ? opts[0][0] : val; if (s.selectedIndex < 0) s.selectedIndex = 0; return s; }
/* one more step for a goal: what, how long, which day */
function lifeStepForm(g, after) {
  var f = el("form", "lstep"), t = lifeInput("Next step", "", 160), best = lifeBestDay(), days = []; t.setAttribute("aria-label", "Next step for " + g.title);
  for (var i = 0; i < 7; i++) { var k = lfAdd(todayKey(), i), n = lifeDay(k); days.push([k, n.charAt(0).toUpperCase() + n.slice(1) + (k === best ? ", most free time" : "")]); }
  var m = lifeSelect([["30", "30 min"], ["15", "15 min"], ["45", "45 min"], ["60", "1 hour"], ["90", "1.5 hours"], ["0", "No set time"]]), d = lifeSelect(days, best); m.setAttribute("aria-label", "How long"); d.setAttribute("aria-label", "Which day");
  var b = btn("Add step", "", null); b.type = "submit"; [t, m, d, b].forEach(function (x) { f.appendChild(x); });
  f.onsubmit = function (e) { e.preventDefault(); var x = t.value.trim(); if (!x) { t.focus(); return; } lifePut("steps", lifeId(), { g: g.id, text: x, min: +m.value, day: d.value, done: "" }); t.value = ""; (after || lifeRedraw)(); };
  return f;
}
function lifeStepRow(s) {
  var r = el("div", "trow" + (s.done ? " done" : "")); r.appendChild(lifeTick(s.done, s.text, function () { lifeStepTick(s.id); setTimeout(lifeRedraw, s.done ? 0 : 420); }));
  r.appendChild(el("span", "tt", "<b>" + esc(s.text) + "</b><small>" + (s.done ? "Done " + lifeDay(s.done) : (s.day < todayKey() ? "Was for " : "") + lifeDay(s.day)) + (s.min ? ", " + s.min + " min" : "") + "</small>"));
  r.appendChild(lifeRemove("steps", s.id, s.text)); return r;
}
function lifeRemove(part, id, label) { var x = el("button", "tdel", "×"); x.type = "button"; x.setAttribute("aria-label", "Remove: " + label); x.onclick = function () { lifePut(part, id, { del: true }); lifeRedraw(); }; return x; }

/* ============================================================ THE FRONT PAGE'S PIECES ============================================================ */
function drawQuote(box, hello, line) {
  var q = lfQuote(LIFE, todayKey(), lifeSkip), s = el("section", "qband"); s.setAttribute("aria-label", "Today");
  s.innerHTML = "<div class=\"hgreet\"><h1>" + hello + "</h1><p>" + line + '</p></div><figure><blockquote>' + esc(q[0]) + "</blockquote>" + (q[1] ? "<figcaption>" + esc(q[1]) + "</figcaption>" : "") + "</figure>";
  var r = el("div", "row"); r.appendChild(btn("Another", "sm", function () { lifeSkip++; homeRedraw(); })); var a = el("a", "act sm", "All quotes"); a.href = "#/goals/quotes"; r.appendChild(a); s.appendChild(r); box.appendChild(s);
}
/* everything to do today that is not study: to-dos, goal steps, and what the calendar says is due */
function drawTasks(box, plan) {
  /* what is for later waits on the Tasks page; a deadline shows three days ahead */
  var today = todayKey(), all = lfTodos(LIFE, today), T = all.filter(function (t) { return !t.due || t.due <= lfAdd(today, t.by ? 3 : 1); }), S = lfSteps(LIFE).filter(function (s) { return !LIFE.goals[s.g].done && (s.done ? s.done === today : s.day <= today); });
  var due = plDueAll(HUB.plan, today).filter(function (d) { return d.key <= lfAdd(today, 1); });
  var p = el("section", "panel tasks"), left = T.filter(function (t) { return !t.done && (!t.due || t.due <= today); }).length + S.filter(function (s) { return !s.done; }).length;
  p.innerHTML = '<div class="sech2"><h3><a href="#/tasks">Tasks</a></h3><span>' + (left ? left + " to do" : T.length + S.length ? "all done" : "") + "</span></div>";
  p.appendChild(lifeAddTask());
  var list = el("div", "tlist");
  due.forEach(function (d) { list.appendChild(lifeDueRow(d)); });
  S.filter(function (s) { return !s.done; }).forEach(function (s) { list.appendChild(lifeTaskStep(s)); });
  T.forEach(function (t) { list.appendChild(lifeTodoRow(t)); });
  S.filter(function (s) { return s.done; }).forEach(function (s) { list.appendChild(lifeTaskStep(s)); });
  if (!list.children.length) list.appendChild(el("p", "pnote", "Nothing here yet. Add what you need to get done, from errands to emails. Study has its own plan below."));
  while (list.children.length > 8) { list.removeChild(list.lastChild); var cut = true; }
  p.appendChild(list); var later = all.length - T.length; if (cut || later) p.appendChild(el("p", "pnote", '<a href="#/tasks">' + (cut ? "See all tasks" : plural(later, "more task") + " for later") + "</a>")); box.appendChild(p);
}
function lifeAddTask() {
  var today = todayKey();
  var f = el("form", "tadd"), i = lifeInput("Add a task", "", 200), w = lifeSelect([["", "Any day"], [today, "Today"], [lfAdd(today, 1), "Tomorrow"]].concat([2, 3, 4, 5, 6, 7].map(function (n) { var k = lfAdd(today, n); return [k, plKeyDate(k).toLocaleDateString(undefined, { weekday: "long" })]; })), today), b = btn("Add", "go", null);
  i.id = "taskin"; i.setAttribute("aria-label", "Add a task"); w.setAttribute("aria-label", "When"); b.type = "submit"; f.appendChild(i); f.appendChild(w); f.appendChild(b);
  f.onsubmit = function (e) { e.preventDefault(); var x = i.value.trim(); if (!x) { i.focus(); return; } i.value = ""; var q = lfWords(x, today); lifePut("todos", lifeId(), { text: q.text, due: q.due || w.value, by: q.by, done: "" }); lifeRedraw("taskin"); };
  return f;
}
function lifeTodoRow(t) {
  var today = todayKey(), r = el("div", "trow" + (t.done ? " done" : "") + (t.due && t.due < today && !t.done ? " late" : ""));
  r.appendChild(lifeTick(t.done, t.text, function () { lifePut("todos", t.id, { done: t.done ? "" : today }); setTimeout(lifeRedraw, t.done ? 0 : 420); }));
  r.appendChild(el("span", "tt", "<b>" + esc(t.text) + "</b>" + (t.done ? t.done !== today ? "<small>Done " + lifeDay(t.done) + "</small>" : "" : t.due && (t.by || t.due !== today) ? "<small>" + (t.by ? (t.due < today ? "Was due " : "Due ") : t.due < today ? "Was for " : "For ") + lifeDay(t.due) + "</small>" : ""))); r.appendChild(lifeRemove("todos", t.id, t.text)); return r;
}
/* the Tasks page: everything open, by when, and what got done lately */
function drawTaskPage(box) {
  var today = todayKey(), all = lfList(LIFE, "todos"), ideas = all.filter(function (t) { return t.idea; }), open = all.filter(function (t) { return !t.done && !t.idea; }), steps = lfSteps(LIFE).filter(function (s) { return !LIFE.goals[s.g].done; });
  var due = plDueAll(HUB.plan, today).filter(function (d) { return d.key <= lfAdd(today, 14); });
  box.innerHTML = '<div class="crumbs"><a href="#/home">Today</a><span>›</span>Tasks</div><div class="vhead"><div><h1>Tasks</h1><p>' + (open.length ? plural(open.length, "task") + " open." : "Nothing open.") + " Goal steps and what your calendar says is due are here too." + (remindMine() ? ' <a href="#/reminders">Reminder settings</a>.' : "") + "</p></div></div>"; drawRemindCta(box);
  var add = el("section", "panel"); add.appendChild(lifeAddTask()); add.firstChild.style.marginBottom = 0; box.appendChild(add);
  var g = el("div", "tcols");
  function sec(name, pick) {
    var rows = due.filter(function (d) { return pick(d.key); }).map(lifeDueRow).concat(steps.filter(function (s) { return !s.done && pick(s.day); }).map(lifeTaskStep), open.filter(function (t) { return pick(t.due || ""); }).sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : a.id < b.id ? -1 : 1; }).map(lifeTodoRow));
    if (!rows.length) return; var p = el("section", "panel"); p.innerHTML = '<div class="sech2"><h3>' + name + "</h3><span>" + rows.length + "</span></div>"; rows.forEach(function (r) { p.appendChild(r); }); g.appendChild(p);
  }
  sec("From before", function (k) { return k && k < today; }); sec("Today", function (k) { return k === today; }); sec("The next seven days", function (k) { return k > today && k <= lfAdd(today, 7); }); sec("Later", function (k) { return k > lfAdd(today, 7); }); sec("Any day", function (k) { return !k; });
  if (!g.children.length) g.appendChild(el("div", "empty", "All clear. Add what you need to get done above."));
  box.appendChild(g);
  if (ideas.length) { var ip = el("section", "panel"); ip.style.marginBottom = "18px"; ip.innerHTML = '<div class="sech2"><h3>Ideas</h3><span>' + ideas.length + "</span></div>"; ideas.sort(function (a, b) { return b.at - a.at; }).forEach(function (t) { var r = el("div", "trow"); r.appendChild(el("span", "tt", "<b>" + esc(t.text) + "</b>")); r.appendChild(btn("Make it a task", "ghost sm", function () { lifePut("todos", t.id, { idea: false, due: "" }); lifeRedraw(); })); r.appendChild(lifeRemove("todos", t.id, t.text)); ip.appendChild(r); }); box.appendChild(ip); }
  var from = lfAdd(today, -13), was = all.filter(function (t) { return t.done >= from; }).map(function (t) { return [t.done, lifeTodoRow, t]; }).concat(steps.filter(function (s) { return s.done >= from; }).map(function (s) { return [s.done, lifeTaskStep, s]; })).sort(function (a, b) { return a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0; });
  if (was.length) { var d = el("section", "panel"); d.style.marginTop = "18px"; d.innerHTML = '<div class="sech2"><h3>Done in the last two weeks</h3><span>' + was.length + "</span></div>"; was.slice(0, 40).forEach(function (x) { d.appendChild(x[1](x[2])); }); box.appendChild(d); }
}
function lifeDueRow(d) { var a = el("a", "trow", '<span class="pck"><i class="cal"></i></span><span class="tt"><b>' + esc(d.n) + "</b><small>" + dueWhen({ key: d.key, ad: d.ad, due: d.min }, todayKey()) + ", from your calendar</small></span>"); a.href = "#/calendar/forecast"; return a; }
function lifeTaskStep(s) { var r = lifeStepRow(s), t = r.querySelector("small"); t.textContent = LIFE.goals[s.g].title + (s.min ? ", " + s.min + " min" : ""); r.removeChild(r.querySelector(".tdel")); return r; }
function drawGoalCard(box) {
  var G = lfGoals(LIFE), p = el("section", "panel gcard"), sun = lfWeek(todayKey()), F = G.length ? lifeFacts(sun) : null, R = lfReview(LIFE, todayKey());
  p.innerHTML = '<div class="sech2"><h3><a href="#/goals">Goals this week</a></h3></div>';
  if (!G.length) { p.appendChild(el("p", "pnote", "Pick two or three things this term is for. The app can count some of them itself: lessons, reading days, study time.")); var a = el("a", "act go", "Set your first goal"); a.href = "#/goals/new"; a.style.marginTop = "14px"; p.appendChild(a); }
  G.slice(0, 5).forEach(function (g) {
    var w = lfWeekOf(LIFE, g, sun, F), a = el("a", "gline"); a.href = "#/goals/g/" + g.id; paint(a, "goal:" + g.id);
    a.innerHTML = '<span class="pg" aria-hidden="true">' + lifeGlyph(g.id) + '</span><span class="gt"><b>' + esc(g.title) + "</b><small>" + lifeCount(w) + '</small><span class="gb"><i style="width:' + Math.round(100 * Math.min(1, w.of ? w.n / w.of : 0)) + '%"></i></span></span>'; p.appendChild(a);
  });
  if (R.ask) { var r = el("a", "act go", "Sunday reset, about ten minutes"); r.href = "#/goals/review"; r.style.marginTop = "14px"; p.appendChild(r); }
  box.appendChild(p);
}
/* the evening check-in, and in the morning the one thing you set yourself */
function drawTonight(box) {
  var today = todayKey(), hr = new Date().getHours(), did = LIFE.days[today], last = LIFE.days[lfAdd(today, -1)] || {}, n = lfStreak(LIFE, today), s = el("section", "panel tonight");
  var h = did ? "Checked in" : hr < 15 && last.next ? "Your one thing today" : "Tonight's check-in";
  s.innerHTML = '<h3><a href="#/goals/checkin">' + h + "</a></h3><p>" + (did ? (n > 1 ? n + " evenings in a row." : "See you tomorrow evening.") : hr < 15 && last.next ? esc(last.next) : "Three quick lines: what went well, what slipped, and the one thing for tomorrow.") + "</p>";
  var a = el("a", "act", did ? "Read or change it" : "Check in"); a.href = "#/goals/checkin"; s.appendChild(a); box.appendChild(s);
}

/* ============================================================ GOALS ============================================================ */
function drawGoals(box, parts) {
  var p = parts[0];
  if (p === "new" || p === "edit" && LIFE.goals[parts[1]]) { drawGoalForm(box, p === "edit" ? LIFE.goals[parts[1]] : null, parts[1]); return; }
  if (p === "g" && LIFE.goals[parts[1]] && !LIFE.goals[parts[1]].del) { drawGoalPage(box, LIFE.goals[parts[1]]); return; }
  if (p === "checkin") { drawCheckin(box); return; }
  if (p === "review") { drawReset(box); return; }
  if (p === "quotes") { drawQuotes(box); return; }
  var G = lfGoals(LIFE), sun = lfWeek(todayKey()), F = lifeFacts(sun), done = lfGoals(LIFE, true);
  box.innerHTML = '<div class="vhead"><div><h1>Goals</h1><p>A few for the term. Give each a next step, and the step gets time in your plan around classes, hockey and sleep.</p></div></div>';
  if (lifeHold) box.appendChild(el("p", "empty", "The saved goals on this device could not be read. Nothing is written over them. <a href='#/sync'>Sync or restore a backup</a>."));
  var top = el("div", "row"); top.style.marginBottom = "20px"; [["#/goals/new", "New goal", "go"], ["#/goals/checkin", "Evening check-in", ""], ["#/goals/review", "Sunday reset", ""], ["#/goals/quotes", "Quotes", "ghost"]].forEach(function (x) { var a = el("a", "act " + x[2], x[1]); a.href = x[0]; top.appendChild(a); }); box.appendChild(top);
  if (!G.length) box.appendChild(el("div", "empty", "No goals yet. Two or three is plenty: one for school, one for you, one for what comes next."));
  var grid = el("div", "ggrid");
  G.forEach(function (g) {
    var w = lfWeekOf(LIFE, g, sun, F), o = lifeOver(g), c = el("section", "gbig"), steps = lfSteps(LIFE, g.id).filter(function (s) { return !s.done || s.done >= sun; }); paint(c, "goal:" + g.id);
    c.innerHTML = '<div class="gtop"><div class="cg" aria-hidden="true">' + lifeGlyph(g.id) + "</div><span>" + esc(lifeArea(g.area)[1]) + "</span><h2><a href=\"#/goals/g/" + g.id + "\">" + esc(g.title) + '</a></h2><div class="gb"><i style="width:' + Math.round(100 * Math.min(1, o ? o.n / Math.max(1, o.of) : w.of ? w.n / w.of : 0)) + '%"></i></div><b>' + (o ? o.n + " of " + o.of + " lessons in all. " : "") + "This week: " + lifeCount(w) + "</b></div>";
    var b = el("div", "gbody"); steps.forEach(function (s) { b.appendChild(lifeStepRow(s)); }); b.appendChild(lifeStepForm(g));
    var r = el("div", "row"), e = el("a", "act ghost sm", "Change"); e.href = "#/goals/edit/" + g.id; r.appendChild(e); r.appendChild(btn("Goal reached", "ghost sm", function () { lifePut("goals", g.id, { done: todayKey() }); toast("<b>Goal reached:</b> " + esc(g.title), "goal"); lifeRedraw(); })); b.appendChild(r);
    c.appendChild(b); grid.appendChild(c);
  });
  box.appendChild(grid); if (sync.token || lifeLock.key) drawLock(box);
  if (done.length) { var dn = el("div", "panel"); dn.style.marginTop = "18px"; dn.innerHTML = '<div class="sech2"><h3>Reached</h3></div>'; done.forEach(function (g) { var r = el("div", "trow done"); r.appendChild(lifeTick(true, g.title, function () { lifePut("goals", g.id, { done: "" }); lifeRedraw(); })); r.appendChild(el("span", "tt", "<b>" + esc(g.title) + "</b><small>" + lifeDay(g.done) + "</small>")); dn.appendChild(r); }); box.appendChild(dn); }
}
function lifeBack(box, h, p, from) { from = from || ["#/goals", "Goals"]; box.innerHTML = '<div class="crumbs"><a href="' + from[0] + '">' + from[1] + '</a><span>›</span>' + h + '</div><div class="vhead"><div><h1>' + h + "</h1>" + (p ? "<p>" + p + "</p>" : "") + "</div></div>"; }
/* one goal: its last eight weeks, every step, and what feeds it */
function drawGoalPage(box, g) {
  var today = todayKey(), sun = lfWeek(today), o = lifeOver(g), wk = [], all = lfSteps(LIFE, g.id), w = lfWeekOf(LIFE, g, sun, lifeFacts(sun));
  paint(box, "goal:" + g.id); box.classList.add("tinted");
  box.innerHTML = '<div class="crumbs"><a href="#/goals">Goals</a><span>›</span>' + esc(g.title) + '</div><div class="vhead"><div class="cg" aria-hidden="true">' + lifeGlyph(g.id) + "</div><div><h1>" + esc(g.title) + "</h1><p>" + esc(lifeArea(g.area)[1]) + ". " + (g.done ? "Reached " + lifeDay(g.done) + "." : "This week: " + lifeCount(w) + ".") + (o ? " " + o.n + " of " + o.of + " lessons in all." : "") + "</p></div></div>";
  for (var i = 7; i >= 0; i--) { var k = lfAdd(sun, -7 * i); if (g.on && lfAdd(k, 6) < g.on) continue; var x = i ? lfWeekOf(LIFE, g, k, lifeFacts(k)) : w; wk.push({ k: k, n: x.n, of: x.of, word: x.word }); }
  var mx = Math.max.apply(null, wk.map(function (x) { return Math.max(x.n, x.of, 1); })), grid = el("div", "wcols"), a = el("section", "panel"), b = el("section", "panel");
  a.innerHTML = '<div class="sech2"><h3>Week by week</h3><span>' + wk[wk.length - 1].word + '</span></div><div class="gweeks">' + wk.map(function (x) { return '<div title="Week of ' + worldDate(x.k) + ": " + x.n + (x.of ? " of " + x.of : "") + '"><b>' + x.n + '</b><span><i class="' + (x.of && x.n >= x.of ? "met" : "") + '" style="height:' + Math.round(100 * x.n / mx) + '%"></i></span><small>' + worldDate(x.k) + "</small></div>"; }).join("") + "</div>";
  var src = g.kind === "course" ? trackHref(g.ref) : g.kind === "read" ? "#/polymath" : g.kind === "sleep" ? "#/health/sleep" : g.kind === "train" ? "#/health/training" : g.kind === "study" && g.ref ? trackHref(g.ref) : ""; if (src) { var go1 = el("a", "act go", "Open " + (g.kind === "read" ? "Polymath" : g.kind === "sleep" || g.kind === "train" ? "Health" : trackName(g.ref))); go1.href = src; go1.style.marginTop = "16px"; a.appendChild(go1); }
  b.innerHTML = '<div class="sech2"><h3>Steps</h3><span>' + (all.length ? all.filter(function (s) { return s.done; }).length + " of " + all.length + " done" : "") + "</span></div>";
  if (!g.done) b.appendChild(lifeStepForm(g)); all.filter(function (s) { return !s.done; }).concat(all.filter(function (s) { return s.done; }).reverse()).forEach(function (s) { b.appendChild(lifeStepRow(s)); });
  grid.appendChild(a); grid.appendChild(b); box.appendChild(grid);
  var r = el("div", "row"), e = el("a", "act ghost", "Change goal"); r.style.marginTop = "18px"; e.href = "#/goals/edit/" + g.id; r.appendChild(e); r.appendChild(btn(g.done ? "Open it again" : "Goal reached", "ghost", function () { lifePut("goals", g.id, { done: g.done ? "" : today }); lifeRedraw(); })); box.appendChild(r);
}
/* first: a kind to start from, on a new goal */
function drawGoalForm(box, g, first) {
  lifeBack(box, g ? "Change goal" : "New goal", "");
  var f = el("form", "panel lform"), title = lifeInput("What do you want to have done or become?", g && g.title, 90), area = lifeSelect(LIFE_AREAS, g ? g.area : "learning"), kind = lifeSelect(LIFE_KINDS, g ? g.kind : first || "steps");
  if (!g && (kind.value === "sleep" || kind.value === "train")) { area.value = "body"; title.value = kind.value === "sleep" ? "Sleep enough to play and study well" : ""; }
  var course = lifeSelect(COURSE_ORDER.map(function (c) { return [c, COURSES[c].name]; }), g && g.kind === "course" ? g.ref : null), track = lifeSelect([["", "Everything"], ["poker", "Poker"]].concat(COURSE_ORDER.map(function (c) { return [c, COURSES[c].name]; })), g && g.kind === "study" ? g.ref : "");
  var n = el("input"); n.type = "number"; n.min = 1; n.max = 3000; n.value = g && g.n || 3;
  f.appendChild(lifeField("gtitle", "Goal", title)); var two = el("div", "grid2"); two.appendChild(lifeField("garea", "Part of life", area)); two.appendChild(lifeField("gkind", "How to count it", kind)); f.appendChild(two);
  var x = el("div", "grid2"), fc = lifeField("gcourse", "Course", course), ft = lifeField("gtrack", "Studying", track), fn = lifeField("gn", "", n); [fc, ft, fn].forEach(function (y) { x.appendChild(y); }); f.appendChild(x);
  function show(first) { var k = kind.value; fc.hidden = k !== "course"; ft.hidden = k !== "study"; fn.hidden = k === "steps"; fn.querySelector("label").textContent = { course: "Lessons a week", read: "Days a week", study: "Minutes a week", sleep: "Nights a week", train: "Workouts a week" }[k] || ""; n.max = k === "read" || k === "sleep" ? 7 : k === "course" ? 40 : 3000; if (!first) n.value = { course: 3, read: 5, study: 300, sleep: 5, train: 4 }[k] || 1; }
  kind.onchange = function () { show(); }; show(!!g);
  var r = el("div", "row"), s = btn(g ? "Save" : "Add goal", "go", null); s.type = "submit"; r.appendChild(s); var c = el("a", "act ghost", "Cancel"); c.href = "#/goals"; r.appendChild(c);
  if (g) { var d = btn("Remove goal", "danger", function () { if (!d.dataset.armed) { d.dataset.armed = "1"; d.textContent = "Its steps go too. Click again"; return; } lifePut("goals", g.id, { del: true }); go("#/goals"); }); r.appendChild(d); }
  f.appendChild(r);
  f.onsubmit = function (e) {
    e.preventDefault(); var t = title.value.trim(), k = kind.value; if (!t) { title.focus(); return; }
    lifePut("goals", g ? g.id : lifeId(), Object.assign({ title: t, area: area.value, kind: k, ref: k === "course" ? course.value : k === "study" ? track.value : "", n: k === "steps" ? 0 : Math.max(1, Math.min(+n.max, Math.round(+n.value) || 1)) }, g ? {} : { on: todayKey(), ord: Date.now(), done: "" })); go("#/goals");
  };
  box.appendChild(f); if (!g) title.focus();
}
function drawQuotes(box) {
  lifeBack(box, "Quotes", "Add the lines that get you going: a coach's, a teammate's, your own. With any here, every other day on the front page is one of yours.", ["#/home", "Today"]);
  var now = lfQuote(LIFE, todayKey(), lifeSkip); box.appendChild(el("figure", "qnow", "<blockquote>" + esc(now[0]) + "</blockquote>" + (now[1] ? "<figcaption>" + esc(now[1]) + "</figcaption>" : "")));
  var f = el("form", "panel lform"), t = lifeInput("The words", "", 280), by = lifeInput("Who said it (optional)", "", 80), b = btn("Add", "go", null); b.type = "submit"; f.appendChild(lifeField("qtext", "Quote", t)); f.appendChild(lifeField("qby", "From", by)); f.appendChild(b);
  f.onsubmit = function (e) { e.preventDefault(); if (!t.value.trim()) return; lifePut("quotes", lifeId(), { text: t.value.trim(), by: by.value.trim() }); lifeRedraw("qtext"); }; box.appendChild(f);
  var L = lfList(LIFE, "quotes"); if (L.length) { var p = el("div", "panel"); p.style.marginTop = "16px"; L.forEach(function (q) { var r = el("div", "trow"); r.appendChild(el("span", "tt", "<b>" + esc(q.text) + "</b><small>" + esc(q.by) + "</small>")); r.appendChild(lifeRemove("quotes", q.id, q.text)); p.appendChild(r); }); box.appendChild(p); }
  var c = el("section", "panel"), find = lifeInput("An author or a word", "", 60), n = el("span"), list = el("div", "qlist"), head = el("div", "sech2", "<h3>The collection</h3>");
  c.style.marginTop = "18px"; find.type = "search"; head.appendChild(n); c.appendChild(head); c.appendChild(lifeField("qfind", "Find a quote", find)); list.style.marginTop = "10px"; c.appendChild(list); box.appendChild(c);
  find.oninput = function () {
    var w = find.value.trim().toLowerCase(), hit = LIFE_QUOTES.filter(function (q) { return !w || (q[0] + " " + q[1]).toLowerCase().indexOf(w) >= 0; });
    n.textContent = w ? hit.length + " of " + LIFE_QUOTES.length : LIFE_QUOTES.length + ", one for each day of the year";
    list.innerHTML = hit.length ? hit.map(function (q) { return "<figure><blockquote>" + esc(q[0]) + "</blockquote><figcaption>" + esc(q[1]) + "</figcaption></figure>"; }).join("") : "<p>No quote has that in it.</p>";
  };
  find.oninput();
}

/* ============================================================ CHECK-IN ============================================================ */
var LIFE_ASK = [["ok", "What went well?"], ["slip", "What slipped?"], ["next", "The one thing for tomorrow"]];
function drawCheckin(box) {
  var key = todayKey(), old = LIFE.days[key] || {}, f = el("form", "panel lform"), a = {};
  lifeBack(box, "Evening check-in", "A line each is enough.");
  LIFE_ASK.forEach(function (q) { var t = el("textarea"); t.rows = 2; t.maxLength = 1000; t.value = old[q[0]] || ""; a[q[0]] = t; f.appendChild(lifeField("ci_" + q[0], q[1], t)); });
  var r = el("div", "row"), s = btn("Save", "go", null); s.type = "submit"; r.appendChild(s); f.appendChild(r);
  f.onsubmit = function (e) {
    e.preventDefault(); var now = Date.now(), d = { at: now }; LIFE_ASK.forEach(function (q) { d[q[0]] = a[q[0]].value.trim(); });
    if (!d.ok && !d.slip && !d.next) { a.ok.focus(); return; }
    LIFE.days[key] = d; lifeSave(); toast("<b>Checked in.</b> Good night.", "goal"); go("#/home");
  };
  box.appendChild(f);
  drawCheckins(box);
}
function drawCheckins(box) {
  var today = todayKey(), p = el("div", "panel"), dots = "", have = Object.keys(LIFE.days).filter(function (k) { var d = LIFE.days[k]; return d.ok || d.slip || d.next; }).sort().reverse(), n = lfStreak(LIFE, today); p.style.marginTop = "18px";
  for (var i = 20; i >= 0; i--) { var k = lfAdd(today, -i); dots += '<i class="' + (LIFE.days[k] ? "on" : "") + '" title="' + lifeDay(k) + (LIFE.days[k] ? ": checked in" : "") + '"></i>'; }
  p.innerHTML = '<div class="sech2"><h3>Evenings</h3><span>' + (n ? plural(n, "evening") + " in a row" : "last three weeks") + '</span></div><div class="cdots" aria-hidden="true">' + dots + "</div>";
  have.slice(0, 14).forEach(function (k) { var d = LIFE.days[k]; p.appendChild(el("details", "help", "<summary>" + esc(lifeDay(k).replace(/^./, function (c) { return c.toUpperCase(); })) + "</summary>" + LIFE_ASK.map(function (q) { return d[q[0]] ? '<p class="pnote"><b>' + q[1] + "</b><br>" + esc(d[q[0]]) + "</p>" : ""; }).join(""))); });
  box.appendChild(p);
}
/* the passphrase, on the Goals and Sync pages. Nothing can recover it */
function lifeState() { var k = lifeLock.key, s = lifeLock.seen; return s && s.at !== lifeLock.over && (!k || k.s !== s.at) ? "locked" : k ? "open" : "none"; }
function drawLock(box) {
  var p = el("section", "panel"), st = lifeState(), f = el("form", "row lockf"), i = el("input"), note = el("p", "pnote"), there = st === "locked", b = btn(there ? "Unlock" : "Lock and sync", "go", null); p.id = "lifelock"; p.style.marginTop = "18px"; note.setAttribute("role", "status");
  p.innerHTML = '<div class="sech2"><h3>Private when it syncs</h3></div>'; box.appendChild(p);
  if (st === "open") { p.appendChild(el("p", "pnote", "Goals, tasks, check-ins, grades, finances, your portfolio and your news and WHOOP connections are locked with your passphrase before they leave this device, so the sync file shows only scrambled text. Enter the same passphrase once on each device and the rest connects by itself. Anyone with both your sync token and your passphrase could do the same, so keep them private." + (sync.token ? "" : ' <a href="#/sync">Turn on sync</a> to use it.'))); lockOld(p); lockChange(p); return; }
  if (!window.crypto || !crypto.subtle) { p.appendChild(el("p", "pnote", "This browser cannot lock them, so goals, tasks, check-ins, grades, finances and your portfolio stay on this device.")); return; }
  p.appendChild(el("p", "pnote", there ? (lifeLock.key ? "<b>The passphrase was changed on another device.</b> Everything on this device is still here. Enter the new passphrase, and the two are merged." : "Your goals, tasks, check-ins, grades, finances, portfolio and connections from another device are here, locked. Enter the passphrase you chose there. Until then, what you add here stays on this device.") : "Goals, tasks, check-ins, grades, finances and your portfolio stay on this device until you choose a passphrase of at least 10 characters. Then they sync, locked, and so do your news and WHOOP connections, so you set those up only once. Keep it somewhere safe: a lost passphrase cannot be recovered, only changed on a device that is still unlocked."));
  i.type = "password"; i.autocomplete = there ? "current-password" : "new-password"; i.placeholder = "Passphrase"; i.setAttribute("aria-label", "Passphrase for goals and tasks"); b.type = "submit"; f.appendChild(i); f.appendChild(b); p.appendChild(f); p.appendChild(note);
  if (there) lockLost(p, f);
  else if (lifeLock.over && lifeLock.seen) p.appendChild(btn("I found the old passphrase", "ghost sm", function () { lifeLock.over = 0; lifeLockSave(); lifeRedraw(); }));
  f.onsubmit = async function (e) {
    e.preventDefault(); if (!there && i.value.length < 10) { note.textContent = "Use at least 10 characters."; return; }
    b.disabled = true; note.textContent = "One moment.";
    try {
      if (!there && sync.token) { await syncNow("before locking"); if (lifeState() === "locked") { lifeRedraw(); return; }   /* another device may have locked it already */
        if (sync.state === "error") { note.textContent = "Sync has to work first, to see if another device already chose one: " + sync.msg + "."; b.disabled = false; return; } }
      if (there ? await lifeUnlock(i.value) : await lifeLockNew(i.value)) { i.value = ""; i.blur(); if (sync.token) await syncNow("after the passphrase"); lifeRedraw(); return; } note.textContent = "That is not the passphrase.";
    } catch (x) { note.textContent = "This browser could not do it: " + x.message; }
    b.disabled = false;
  };
}
/* what this device holds, in words */
function lifeHas() {
  var out = [["goals", "goal"], ["todos", "task"], ["txns", "money entry", "money entries"], ["holds", "holding"], ["scores", "grade"], ["days", "check-in"]].map(function (x) { var n = lfList(LIFE, x[0]).length; return n ? plural(n, x[1], x[2]) : ""; }).filter(Boolean);
  return out.length ? out.join(", ") : "none of your goals, finances, holdings or connections";
}
/* a lost passphrase. A device that is unlocked can change it with nothing lost, so that comes first; replacing the synced copy from here is the last resort */
function lockLost(p, f) {
  var o = btn("I lost it", "ghost sm", function () {
    o.remove(); var d = el("div", "lost"), kb = function (n) { return Math.max(1, Math.round(n / 1024)) + " KB"; }, there = sync.held && sync.held.box ? sync.held.box.x.length * 3 / 4 : 0, here = JSON.stringify(LIFE).length, less = there && here < there / 2; d.setAttribute("role", "status"); d.style.marginTop = "12px";
    d.appendChild(el("p", "warn", "<b>Use a device that still shows your goals and finances, such as your Mac.</b> Open Ascend there, go to its Sync page and press <b>Change passphrase</b>. Then enter the new one here. Nothing is lost that way."));
    d.appendChild(el("p", "pnote", "If no device shows them any more, you can start again from this one. It has " + lifeHas() + "." + (less ? " <b>The synced copy holds much more: about " + kb(there) + ", against " + kb(here) + " here.</b>" : "") + " The locked copy is set aside, and only the old passphrase opens it."));
    var x = btn("Start again from this device", "danger sm", function () { if (!x.dataset.armed) { x.dataset.armed = "1"; x.textContent = less ? "This device has far less. Replace the synced copy anyway?" : "Replace the synced copy with this device's?"; return; } lifeLock.over = lifeLock.seen.at; lifeLock.own = false; if (lifeLock.key) lifeLock.prev = lifeLock.key; lifeLock.key = null; lifeLockSave(); lifeRedraw(); }), r = el("div", "row");
    r.appendChild(x); r.appendChild(btn("Cancel", "ghost sm", function () { d.remove(); p.appendChild(o); f.querySelector("input").focus(); })); d.appendChild(r); p.appendChild(d);
  });
  p.appendChild(o);
}
/* on an unlocked device: a new passphrase over the same data. It syncs first, so what other devices sent is in it */
function lockChange(p) {
  var o = btn("Change passphrase", "ghost sm", function () {
    o.remove(); var f = el("form", "row lockf"), i = el("input"), b = btn("Change it", "go", null), note = el("p", "pnote", "Your other devices keep what they have, and ask for the new passphrase once."); i.type = "password"; i.autocomplete = "new-password"; i.placeholder = "New passphrase"; i.setAttribute("aria-label", "New passphrase"); b.type = "submit"; note.setAttribute("role", "status");
    f.appendChild(i); f.appendChild(b); p.appendChild(f); p.appendChild(note); i.focus();
    f.onsubmit = async function (e) {
      e.preventDefault(); if (i.value.length < 10) { note.textContent = "Use at least 10 characters."; return; } b.disabled = true; note.textContent = "One moment.";
      try {
        if (sync.token) { await syncNow("before a new passphrase"); if (sync.state === "error") { note.textContent = "Sync has to work first: " + sync.msg + "."; b.disabled = false; return; } if (lifeState() !== "open") { lifeRedraw(); return; } }
        var was = lifeLock.key; await lifeLockNew(i.value); lifeLock.prev = was; lifeLock.over = was.s; lifeLock.own = true; lifeLockSave();
        i.value = ""; i.blur(); if (sync.token) await syncNow("after the new passphrase"); toast("<b>Passphrase changed.</b> Enter it once on each other device.", "goal"); lifeRedraw(); return;
      } catch (x) { note.textContent = "This browser could not do it: " + x.message; } b.disabled = false;
    };
  });
  p.appendChild(o);
}
/* the copy set aside when a device started again without the passphrase: it rides in the sync file as lifeOld, still locked */
var lifeOldDone = 0;
function lockOld(p) {
  var old = sync.token && sync.remote && sync.remote.lifeOld; if (!old || !old.lock || !old.box || old.lock.at === lifeOldDone) return;
  var f = el("form", "row lockf"), i = el("input"), b = btn("Bring it back", "go", null), note = el("p", "pnote"); i.type = "password"; i.autocomplete = "off"; i.placeholder = "Old passphrase"; i.setAttribute("aria-label", "Old passphrase"); b.type = "submit"; note.setAttribute("role", "status");
  p.appendChild(el("p", "pnote", "<b>An older copy is set aside.</b> It was locked with your earlier passphrase when a device started again. If you find that passphrase, enter it to add what the copy holds. A device that was unlocked with it does this by itself once it has the new one.")); f.appendChild(i); f.appendChild(b); p.appendChild(f); p.appendChild(note);
  f.onsubmit = async function (e) {
    e.preventDefault(); b.disabled = true; note.textContent = "One moment."; var x = null;
    try { x = await lifeOpenOld(old, await lifeDerive(i.value, old.lock.salt)); } catch (y) {}
    if (!x) { note.textContent = "That is not the old passphrase."; b.disabled = false; return; }
    lifeApplySync(lfMerge(lifeSnapshot(true), x)); lifeOldDone = old.lock.at; i.value = ""; i.blur(); await lifeReady(); await syncNow("an older copy brought back"); toast("<b>Brought back.</b> It is merged with what was here.", "goal"); lifeRedraw();
  };
}
async function lifeOpenOld(old, raw) { try { return lfNorm(JSON.parse(await lifeUnseal(raw, "life", old.box))); } catch (e) { return null; } }
/* what the sync file sets aside after this merge. `boxed` is the copy that was there. Two resets in a row must not push out the fuller one */
function lifeAside(boxed, old) {
  if (old && old.lock && old.lock.at === lifeOldDone) old = null;
  if (!boxed || !boxed.box || !boxed.lock || !lifeLock.key || lifeLock.own || lifeLock.over !== boxed.lock.at) return old || null;
  return old && old.box && String(old.box.x).length > String(boxed.box.x).length ? old : boxed;
}
function b64(buf) { var s = ""; new Uint8Array(buf).forEach(function (x) { s += String.fromCharCode(x); }); return btoa(s); }
function unb64(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
async function lifeDerive(pass, salt) { var k = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]); return b64(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: unb64(salt), iterations: 600000 }, k, 256)); }
/* `about` ties a locked text to its use, so one cannot be passed off as another */
async function lifeSeal(raw, about, text) { var iv = crypto.getRandomValues(new Uint8Array(12)), k = await crypto.subtle.importKey("raw", unb64(raw), "AES-GCM", false, ["encrypt"]); return { iv: b64(iv), x: b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv, additionalData: new TextEncoder().encode(about) }, k, new TextEncoder().encode(text))) }; }
async function lifeUnseal(raw, about, c) { var k = await crypto.subtle.importKey("raw", unb64(raw), "AES-GCM", false, ["decrypt"]); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(c.iv), additionalData: new TextEncoder().encode(about) }, k, unb64(c.x))); }
async function lifeLockNew(pass) {
  var salt = b64(crypto.getRandomValues(new Uint8Array(16))), raw = await lifeDerive(pass, salt), at = Date.now();
  lifeLock.key = { s: at, raw: raw, lock: { at: at, salt: salt, check: await lifeSeal(raw, "check", "ascend") } }; lifeLockSave(); return true;
}
async function lifeUnlock(pass) {
  var L = lifeLock.seen, raw = await lifeDerive(pass, L.salt); try { if (await lifeUnseal(raw, "check", L.check) !== "ascend") return false; } catch (e) { return false; }
  if (lifeLock.key) lifeLock.prev = lifeLock.key; lifeLock.key = { s: L.at, raw: raw, lock: L }; lifeLock.over = 0; lifeLock.own = false; lifeLockSave(); return true;
}
/* what the sync file holds: { v, lock: { at, salt, check }, box: { iv, x } }. Kept ready, because a page that is closing cannot wait for the lock */
var lifeBox = null;
async function lifeReady() { var L = lifeSnapshot(true), k = lifeLock.key; if (!L || !k) return null; var c = lfCanon(L), b = await lifeSeal(k.raw, "life", JSON.stringify(L)); if (lifeLock.key === k) lifeBox = { c: c, out: { v: 1, lock: k.lock, box: b } }; return { v: 1, lock: k.lock, box: b }; }
/* open the synced copy: { life } when it can be read, { held: true } when it stays as it is */
async function lifeFrom(x) {
  if (!x || !x.box || !x.lock) return { life: null };
  if (!lifeLock.seen || lifeLock.seen.at !== x.lock.at) { lifeLock.seen = x.lock; lifeLockSave(); }
  if (lifeLock.over === x.lock.at) return { life: null, held: !lifeLock.key };
  if (!lifeLock.key || lifeLock.key.s !== x.lock.at) return { held: true };
  try { return { life: lfNorm(JSON.parse(await lifeUnseal(lifeLock.key.raw, "life", x.box))) }; } catch (e) { return { held: true }; }
}
/* and what goes back: the same box when nothing changed, so that two devices do not take turns rewriting it */
async function lifeTo(x, op, merged) { if (op.held || !lifeLock.key) return x || null; if (op.life && lfCanon(op.life) === lfCanon(merged)) return x; var out = await lifeReady(); if (out) { lifeLock.seen = out.lock; lifeLockSave(); } return out || x || null; }

/* ---- the news and WHOOP connections, inside the locked copy, so that a new device needs only the sync token and the passphrase ----
   A connector's settings hold what this device uses ({ url, key }, `set`: when it was entered) and `shared`, the synced record as last
   seen. Only a connection that has worked here is shared. The later one wins; one from before there was a stamp counts as the oldest */
var LINKS = { news: { get: function () { return newsCfg(); }, put: function (o) { newsSave(o); }, ok: ["ok"] }, whoop: { get: function () { return whoopCfg(); }, put: function (o) { whoopSave(o); }, ok: ["ok", "wait", "signin"] } };
function linksOut() {
  var out = {};
  Object.keys(LINKS).forEach(function (id) { var c = LINKS[id].get(), s = c.shared, at = c.set || 1; if (c.url && c.key && LINKS[id].ok.indexOf(c.state) >= 0 && (!s || at > s.at)) s = { id: id, url: c.url, key: c.key, at: at }; if (s) out[id] = s; });
  return out;
}
/* what the merge settled on. A connection entered here since then stays, and is shared once it has worked */
function linksTake(got) {
  Object.keys(LINKS).forEach(function (id) {
    var r = got && got[id], L = LINKS[id], c = L.get(); if (!r || !r.del && (whoopUrl(r.url) !== r.url || typeof r.key !== "string" || r.key.length < 20)) return;
    if (lfCanon(c.shared) !== lfCanon(r)) L.put({ shared: r });
    if (c.url ? r.at < (c.set || 1) : r.del) return;
    if (r.del) linkDrop(id);
    else if (c.url !== r.url || c.key !== r.key) { L.put({ url: r.url, key: r.key, set: r.at, state: "", at: 0, day: "" }); if (id === "news") { worldTried = 0; setTimeout(function () { worldFetch(true); }, 0); } else setTimeout(function () { whoopFetch(); }, 0); }
    else if (c.set !== r.at) L.put({ set: r.at });
  });
}
/* a connection entered by hand: later than any that came before it */
function linkStamp(id) { return Math.max(Date.now(), ((LINKS[id].get().shared || {}).at || 0) + 1); }
function linkSoon() { if (lifeLock.key) { lifeReady(); syncSoon(); } }
function linkDrop(id) { LINKS[id].put(id === "news" ? { url: "", state: "", set: 0 } : { url: "", state: "", set: 0, day: "", slept: null, need: null }); if (id === "news") { WORLD.priv = null; worldSaveNow(); } }
/* disconnected by hand: on every device, if it was shared */
function linkEnd(id) { var s = LINKS[id].get().shared, at = linkStamp(id); linkDrop(id); if (s) { LINKS[id].put({ shared: { id: id, at: at, del: 1 } }); linkSoon(); } }
/* under each connector's settings */
function linkSay(what) { return (lifeState() === "open" ? "The address and the key also go to your other devices, locked with your passphrase" + (sync.token ? "" : ', once you <a href="#/sync">turn on sync</a>') + "." : 'The address and the key stay in this browser. With sync and a passphrase, both on the <a href="#/sync">Sync page</a>, your other devices connect by themselves.') + " " + what; }
function linkAsk() { return el("p", "pnote", '<b>Already set up on another device?</b> On the <a href="#/sync">Sync page</a>, ' + (sync.token ? "" : "connect with the same token and ") + (lifeState() === "open" ? "press Sync now" : "enter the same passphrase") + ". It then connects by itself."); }

/* ============================================================ THE SUNDAY RESET ============================================================ */
function drawReset(box) {
  var today = todayKey(), R = lfReview(LIFE, today), days = lfWeekDays(R.week), F = lifeFacts(R.week), G = lfGoals(LIFE);
  var span = function (k) { return plKeyDate(k).toLocaleDateString(undefined, { month: "short", day: "numeric" }); };
  lifeBack(box, "Sunday reset", "About ten minutes. Look back at " + span(days[0]) + " to " + span(days[6]) + ", update your goals, and set the week ahead.");
  var less = Object.keys(progress).filter(function (k) { return progress[k] > 1 && days.indexOf(dayKey(progress[k])) >= 0; }).length, games = days.filter(function (k) { return plBusy(HUB.plan, plKeyDate(k).getDay(), k).some(function (b) { return b.k === "game"; }); }).length;
  var st = [[fmtMin(F.study("")), "studied"], [F.pages, "pages read"], [less, "lessons passed"], [lfSteps(LIFE).filter(function (s) { return s.done && days.indexOf(s.done) >= 0; }).length, "goal steps done"], [days.filter(function (k) { return LIFE.days[k]; }).length + " of 7", "check-ins"]]; if (games) st.push([games, games === 1 ? "game day" : "game days"]);
  if (F.body.slept != null) st.push([hlH(F.body.slept), "slept a night"]); if (F.body.rec != null) st.push([Math.round(F.body.rec) + "%", "average recovery"]);
  if (!F.study("")) st[0][0] = "0 min";
  var p = el("div", "panel"); p.innerHTML = '<div class="sech2"><h3>1. Look back</h3></div><div class="stats">' + st.map(function (x) { return '<div class="stat"><b>' + x[0] + "</b><span>" + x[1] + "</span></div>"; }).join("") + "</div>"; box.appendChild(p);
  box.appendChild(el("h3", "sech", "2. Update your goals"));
  G.forEach(function (g) {
    var w = lfWeekOf(LIFE, g, R.week, F), c = el("section", "gbig"); c.style.marginTop = "16px"; paint(c, "goal:" + g.id);
    c.innerHTML = '<div class="gtop slim"><h2>' + esc(g.title) + "</h2><b>" + (g.on > days[6] ? "New this week" : "Last week: " + lifeCount(w)) + "</b></div>";
    var b = el("div", "gbody"); lfSteps(LIFE, g.id).filter(function (s) { return !s.done; }).forEach(function (s) { b.appendChild(lifeStepRow(s)); }); b.appendChild(lifeStepForm(g));
    var r = el("div", "row"), e = el("a", "act ghost sm", "Change"); e.href = "#/goals/edit/" + g.id; r.appendChild(e); r.appendChild(btn("Goal reached", "ghost sm", function () { lifePut("goals", g.id, { done: today }); lifeRedraw(); })); r.appendChild(btn("Drop it", "ghost sm", function () { lifePut("goals", g.id, { del: true }); toast("Dropped: " + esc(g.title), ""); lifeRedraw(); })); b.appendChild(r); c.appendChild(b); box.appendChild(c);
  });
  if (!G.length) box.appendChild(el("p", "pnote", 'No goals to review. <a href="#/goals/new">Set one</a>.'));
  box.appendChild(el("h3", "sech", "3. Set the week ahead")); var a = el("section", "panel"), due = plDueAll(HUB.plan, today), next = lfWeekDays(lfAdd(R.week, 7)).filter(function (k) { return k >= today; }), open = lfTodos(LIFE, today); a.appendChild(lifeAddTask());
  next.forEach(function (k) {
    var wd = plKeyDate(k).getDay(), on = plBusy(HUB.plan, wd, k).filter(function (b) { return b.k !== "class"; }).map(function (b) { return b.n; }), todo = lfStepsOn(LIFE, k, today).filter(function (s) { return !s.done; }).map(function (s) { return s.text; }).concat(open.filter(function (t) { return !t.done && t.due === k; }).map(function (t) { return t.text; })), dl = due.filter(function (d) { return d.key === k; }).map(function (d) { return d.n + " due"; });
    a.appendChild(el("div", "wkday", "<b>" + plKeyDate(k).toLocaleDateString(undefined, { weekday: "long" }) + "</b><span>" + (esc(dl.concat(todo).join(", ")) || "Nothing set") + (on.length ? "<small>" + esc(on.filter(function (x, i) { return on.indexOf(x) === i; }).join(", ")) + "</small>" : "") + "</span><em>" + (plFreeMinutes(HUB.plan, wd, k) ? fmtMin(plFreeMinutes(HUB.plan, wd, k)) + " free" : "no free time") + "</em>"));
  }); box.appendChild(a);
  var r2 = el("div", "row"); r2.style.marginTop = "18px"; r2.appendChild(btn("Download a backup", "ghost", saveBackup)); r2.appendChild(btn(R.done ? "Done" : "Finish the reset", "go", function () { LIFE.weeks[R.week] = { k: today, at: Date.now() }; lifeSave(); toast("<b>Week set.</b> The steps are in your plan.", "goal"); go("#/home"); })); box.appendChild(r2);
}

/* ============================================================ CAPTURE ============================================================
   One button on every screen, by the thumb on a phone. Type, press Enter, back to what you were doing. */
var capKind = "today";
function drawCapture() {
  var b = $("capture"), d = $("capsheet"); if (!b) return; b.hidden = view === "drill" || view === "poker" || location.hash.indexOf("/exam") > 0 || location.hash.indexOf("/apply") > 0;
  if (d.dataset.built) return; d.dataset.built = "1";
  d.innerHTML = '<form method="dialog"><label class="f" for="capin">What is on your mind?</label><input id="capin" type="text" maxlength="200" autocomplete="off" enterkeyhint="done" placeholder="Essay draft by friday"><div class="chips" role="group" aria-label="What it is"></div><label class="capday" hidden>Due <input id="capdate" type="date"></label><div class="row"><button class="act go" type="submit">Save</button><button class="act ghost" type="button">Cancel</button></div></form>';
  var i = d.querySelector("#capin"), day = d.querySelector("#capdate"), chips = d.querySelector(".chips"), said = null;
  function show() { [["today", "Today"], ["any", "Any day"], ["due", "Deadline"], ["idea", "Idea"], ["spend", "Money"]].forEach(function (k, n) { var c = chips.children[n]; if (!c) { c = el("button", "chip", k[1]); c.type = "button"; c.onclick = function () { capKind = k[0]; said = null; show(); (k[0] === "due" ? day : i).focus(); }; chips.appendChild(c); } c.setAttribute("aria-pressed", capKind === k[0]); }); d.querySelector(".capday").hidden = capKind !== "due"; }
  i.oninput = function () { if (/^\s*[+-]?\s*\$\s*[\d.]/.test(i.value)) { if (capKind !== "spend") { capKind = "spend"; said = null; show(); } return; } if (capKind === "idea" || capKind === "spend") return; var q = lfWords(i.value, todayKey()); if (q.due) { said = q; if (q.by) { capKind = "due"; day.value = q.due; } else capKind = q.due === todayKey() ? "today" : "due"; day.value = q.due; show(); } else if (said) { said = null; capKind = "today"; show(); } };
  b.onclick = function () { capKind = "today"; said = null; i.value = ""; day.min = todayKey(); day.value = lfAdd(todayKey(), 1); show(); d.showModal(); i.focus(); };
  d.querySelector(".ghost").onclick = function () { d.close(); }; d.onclick = function (e) { if (e.target === d) d.close(); };
  d.querySelector("form").onsubmit = function (e) {
    e.preventDefault(); var x = said ? said.text : i.value.trim(); if (!x) { i.focus(); return; }
    if (capKind === "spend") { var m = fnQuick(x); if (!m) { toast("Start with the amount: 12.50 lunch. Put a + in front of money coming in.", ""); i.focus(); return; } finAdd(m.v, m.n, "", todayKey(), ""); d.close(); if (view === "home" || view === "finances") lifeRedraw(); return; }
    var due = capKind === "today" ? todayKey() : capKind === "due" ? day.value : ""; if (capKind === "due" && !due) { day.focus(); return; }
    lifePut("todos", lifeId(), { text: x, due: due, by: capKind === "due" && !(said && !said.by), idea: capKind === "idea", done: "" }); d.close();
    toast(capKind === "idea" ? "<b>Idea kept.</b> It is on the Tasks page." : "<b>Added</b> for " + (due ? lifeDay(due) : "any day") + ".", ""); if (view === "home" || view === "tasks") lifeRedraw();
  };
}
