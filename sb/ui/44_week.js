/* ============================================================
   UI 4e: the week ahead. Gathers what each of the next seven days
   will ask for, hands it to sb/week.js, and draws the result on
   Calendar › This week and in one line on Today.
   ============================================================ */
/* whole days from today to a moment: 0 today, negative overdue */
function weekDay(t, key) { return Math.round((plKeyDate(dayKey(t)) - plKeyDate(key)) / SRS_DAY); }
/* one review, and when it would come back once cleared: a box up, on that box's interval */
function weekItem(s, target, kind, f, days) {
  return { min: paceSkill(s, target, kind) * f, next: function () {
    var box = Math.min(SRS_DAYS.length - 1, (s.box || 0) + 1); if (SRS_DAYS[box] >= days) return null;
    var up = Object.assign({}, s, { box: box, run: 0 }), again = weekItem(up, target, kind, f, days); again.after = SRS_DAYS[box]; return again;
  } };
}
/* every review falling due in the week, by track; a school course's under its own name in the plan */
function weekItems(key, days) {
  days = days || PL_WEEK;
  var out = [], native = {}; SCHOOL_COURSES.forEach(function (sc) { if (sc.native) native[sc.native] = "school:" + sc.id; });
  function add(skill, s, target, kind, f) { var d = weekDay(s.due || 0, key); if (d >= days) return; var x = weekItem(s, target, kind, f, days); x.skill = skill; x.day = Math.max(-60, d); out.push(x); }
  allSkillIds().forEach(function (id) { var i = skInfo(id); add(native[i.course] || i.course, skills[id], i.target, i.kind, paceFactor(HUB.pace, i.course + ":review")); });
  try { var sk = (JSON.parse(STORE.get(POKER_KEYS.course) || "null") || {}).skills || {}, pf = paceFactor(HUB.pace, "poker:review"); Object.keys(sk).forEach(function (id) { add("poker", sk[id], 15, id.indexOf("rule:") === 0 ? "rule" : "drill", pf); }); } catch (e) {}
  var R = pmRecall(PM, key).all, each = pmRecallEach();
  Object.keys(R).forEach(function (k) { var c = PM.cards[k], b = PM.books[c.b]; if (!b || b.del || !c.q.trim()) return; var d = Math.round((plKeyDate(R[k].due) - plKeyDate(key)) / SRS_DAY); if (d < days) out.push({ skill: "polymath", day: d, min: each, next: null }); });
  return out;
}
/* the reviews a lesson puts on the schedule for the next day */
function lessonItems(c, L, days) {
  var f = paceFactor(HUB.pace, c.id + ":review");
  return lessonSkillIds(c, L).filter(function (id) { return !skills[id]; }).map(function (id) { var s = srsNew(), i = skInfo(id) || {}; srsGraduate(s, Date.now()); return weekItem(s, i.target || 10, i.kind, f, days); });
}
/* how many lessons of a school course today, with the week's lessons on the days that have room for them.
   Counted from the start of the day, so passing one does not add another. Courses take turns in the plan's order: each sees
   the days the ones before it have filled, so several classes spread over the week and do not meet on one day */
var schWeek = {};
function schQuota(sc, R, now) {
  if (!R.native) return R;
  var S = HUB.plan, key = dayKey(now), c = COURSES[sc.native], id = "school:" + sc.id, p = Math.min(SCH_MAX_LESSONS, R.passedToday), d0 = new Date(now), nowMin = d0.getHours() * 60 + d0.getMinutes();
  var todo = c.lessonList.filter(function (L) { return passable(L) && L.due && !R.done(L.id); }), mine = weekItems(key).filter(function (x) { return x.skill === id; }), rooms = [], sits = [];
  var before = [], all = schOrder(now); all = all.slice(0, Math.max(0, all.map(function (x) { return x.id; }).indexOf(sc.id)));
  all.forEach(function (x) { if (!x.native || plPriority(S, "school:" + x.id) === 0) return; if (!schWeek[x.id] || schWeek[x.id].key !== key) schQuota(x, schoolRead(x), now); before.push(schWeek[x.id].min); });
  for (var i = 0; i < PL_WEEK; i++) {
    var k = plKeyAdd(key, i), wd = plKeyDate(k).getDay(), rev = mine.filter(function (x) { return i ? x.day === i : x.day <= 0; }).reduce(function (a, x) { return a + x.min; }, 0) + (i ? 0 : (((plog[key] || {}).by || {})[c.id] || {}).r / 60 || 0);
    var sit = Math.min(schSit(), rev), room = plBudget(S, wd, k, key).minutes - sit - before.reduce(function (a, m) { return a + m[i]; }, 0);
    sits.push(sit);
    if (plBig(S, wd) && !plGameDay(S, wd, k)) room *= 2;   /* a lesson that could go on any day goes on the big one */
    if (!i) room = Math.min(room, plFree(S, wd, k).reduce(function (a, w) { return a + Math.max(0, w.t - Math.max(w.f, nowMin)); }, 0));   /* late in the evening there is only the evening */
    rooms.push(room);
  }
  var due = todo.map(function (L) { return schDaysUntil(L.due, now); }), first = due.length ? Math.max(1, due[0]) : 1;
  for (i = 0; i < p; i++) due.unshift(first);
  var q = plQuota(due, PL_WEEK), plan = plSpread(rooms, q.by.slice(p).map(function (by, j) { return { by: by, min: schFull(todo[j]) }; }), SCH_MAX_LESSONS, p);
  R.quota = Math.max(0, plan.n[0] - p);
  var at = 0; schWeek[sc.id] = { key: key, n: plan.n, late: plan.late, min: plan.n.map(function (n, d) { var m = sits[d]; for (var j = d ? 0 : p; j < n && at < todo.length; j++) m += schFull(todo[at++]); return m; }) };
  return R;
}
/* minutes each day has for the skills' reviews: its limit less school's lessons and reviews, and of the rest a share,
   since lessons, reading and use need theirs. School lessons past this week are counted the day before their class */
var ROOM_SHARE = 0.6;
function weekRoom(key, days, items, now) {
  var S = HUB.plan, sch = [], rev = [], out = [];
  for (var i = 0; i < days; i++) { sch.push(0); rev.push(0); }
  SCHOOL_COURSES.forEach(function (sc) {
    var c = sc.native && COURSES[sc.native], n = ((schWeek[sc.id] || {}).n || []).slice(), id = "school:" + sc.id; if (!c || plPriority(S, id) === 0) return;
    items.forEach(function (x) { if (x.skill === id) plQueue(rev, x, Math.max(0, x.day)); });
    if (schNeed[sc.id]) for (var j = 0; j < days && !schDone(sc, schNoon(plKeyDate(plKeyAdd(key, j)))); j++) sch[j] += schNeed[sc.id].min;
    n[0] = Math.max(0, (n[0] || 0) - c.lessonList.filter(function (L) { var p = progress[c.id + ":" + L.id]; return p && dayKey(p) === key; }).length);
    c.lessonList.filter(function (L) { return passable(L) && L.due && !passed(c.id, L.id); }).forEach(function (L) {
      var d = 0; while (d < PL_WEEK && !(n[d] > 0)) d++;
      if (d < PL_WEEK) n[d]--; else d = Math.max(PL_WEEK, schDaysUntil(L.due, now) - 1);
      if (d >= days) return;
      sch[d] += schFull(L); lessonItems(c, L, PL_LOOK).forEach(function (x) { plQueue(rev, x, d + 1); });
    });
  });
  for (var left = 0, d = 0; d < days; d++) {
    var k = plKeyAdd(key, d), sit = Math.min(PL_SIT, left + rev[d]); left = Math.max(0, left + rev[d] - sit);
    out.push(ROOM_SHARE * Math.max(0, plBudget(S, plKeyDate(k).getDay(), k, key).minutes - sch[d] - sit));
  }
  return out;
}
/* the seven days. Today's is the real plan. far: look that many days on in one quick pass, for the backlog. No skill takes a new lesson in it, so what it finds is
   the end of this pile and not the start of the next */
function weekPlan(now, far, lessonsToo) {   /* lessonsToo: far, but with new lessons as well, to see how the pacing holds */
  now = now || Date.now();
  var days = far || PL_WEEK, look = days + PL_LOOK, more = !far || lessonsToo;
  var S = HUB.plan, key = dayKey(now), D = buildDemand(), base = {}, lessons = {}, courses = {}, todayFits = null;
  Object.keys(D).forEach(function (k) { if (D[k].school) return; base[k] = { name: D[k].name, drill: D[k].drill, apply: D[k].apply, level: D[k].level, word: D[k].word, dueHref: D[k].dueHref }; });
  if (more) hubSkills().forEach(function (cid) {
    var c = COURSES[cid];
    lessons[cid] = c.lessonList.filter(function (L) { return passable(L) && !passed(cid, L.id); }).slice(0, days).map(function (L) { return { id: L.id, title: L.title, full: lessonTime(L), href: "#/c/" + cid + "/learn/" + L.id, items: function () { return lessonItems(c, L, look); } }; });
  });
  if (D.poker.lesson && more) { lessons.poker = []; for (var i = Math.min(days, POKER_TOTAL_LESSONS - pokerRead().lessons); i > 0; i--) lessons.poker.push(D.poker.lesson); }
  schOrder(now).forEach(function (sc) {
    var c = sc.native && COURSES[sc.native]; courses["school:" + sc.id] = { sc: sc, c: c, R: schoolRead(sc), done: {}, board: 0 };
  });
  var items = weekItems(key, look);
  var W = plWeek({ S: S, key: key, days: days, quick: !!far, items: items, room: more && S.hold !== false ? weekRoom(key, look, items, now) : null, lessons: lessons, base: base, bank: Math.max(0, pmBank(PM, key)),
    today: function (ahead, forDay, fits) { todayFits = fits; Object.keys(courses).forEach(function (k) { courses[k].done = {}; courses[k].board = 0; }); var p = planBuild(now, D, ahead, forDay, false, fits); weekTook(courses, p.blocks, now); return p; },
    read: function (i) { return pmReadOn(plKeyAdd(key, i)); },
    field: function (i, prev) { var F = pmPractice(plKeyAdd(key, i)), k = plKeyDate(plKeyAdd(key, i)).getDay(); return k ? F : pmPractice(plKeyAdd(key, i), prev.blocks.filter(function (b) { return plLive(b) && (b.kind === "field" || F.by.indexOf(b.skill) >= 0); }).reduce(function (a, b) { return a + b.min; }, 0)); },
    reviewsOf: function (k, id) { var x = courses[k]; return x && x.c && x.c.lessonById[id] ? lessonItems(x.c, x.c.lessonById[id], look) : []; },
    fixed: function (i, st) {
      var dk = plKeyAdd(key, i), t = schNoon(plKeyDate(dk)), out = assignBlocks(S, dk, key).concat(projectBlocks(S, dk, key));
      Object.keys(courses).forEach(function (k) {
        var x = courses[k]; if ((S.priority[k] == null ? 4 : S.priority[k]) === 0) return;
        var due = st.due(k), again = st.left(k); again.forEach(function (id) { delete x.done[id]; });
        var R = x.c ? Object.assign({}, x.R, { due: due.n, dueMin: due.min, passedToday: 0, extra: 0, lastExam: null, quota: Math.min(SCH_MAX_LESSONS, ((schWeek[x.sc.id] || {}).n || [])[i % PL_WEEK] + again.length || 0), boardLast: x.board || x.R.boardLast, done: function (id) { return x.done[id] || x.R.done(id); } })
          : { due: 0, misses: 0, weak: [] };
        var b = schoolBlocks(k, x.sc.code, schDemand(x.sc, R, t).items, 0, false, !!x.c); if (!x.c) b = b.filter(function (y) { return y.kind !== "practice"; });
        weekTook(courses, b, t); out = out.concat(b);
      });
      return out.concat(stepBlocks(dk, key));
    } });
  W.key = key; W.fits = todayFits && { ok: function (id) { return P0.full.indexOf(id) < 0; }, take: function () {} }; var P0 = W.rows[0].plan; W.held = W.rows[0].plan.held.length > 0; W.late = SCHOOL_COURSES.filter(function (sc) { return schWeek[sc.id] && schWeek[sc.id].late; }).map(function (sc) { return { name: sc.code, n: schWeek[sc.id].late }; });
  /* assignment work with no free time before it is due */
  W.work = plDueAll(S, key).map(function (d) { return { name: d.n, min: d.est - d.days.reduce(function (a, x) { return a + x.min; }, 0) }; }).filter(function (d) { return d.min >= 15; });
  return W;
}
/* lessons and proofs a day takes, so the next day starts after them */
function weekTook(courses, blocks, t) { blocks.forEach(function (b) { var x = courses[b.skill]; if (!x || b.nofit) return; if (b.kind === "lesson" && b.id) x.done[b.id] = 1; if (b.id === "board") x.board = t; }); }

/* the backlog, looking eight weeks on, since a day with nothing left can have a pile right behind it.
   When that is not enough: the study limit that would do it, if half an hour or an hour more does. Kept until the plan or the pile changes */
var BACK_DAYS = 56, backMemo = {};
function backlog(W, now) {
  var B = plBacklog(W), S = HUB.plan; if (!B.on) return B;
  var id = [W.key, Math.round(B.left), B.held.join(), W.rows[0].plan.budget, W.rows[0].plan.left, S.at, S.cap, S.share, S.hold, S.newPerDay, S.season].join("|");
  if (backMemo.id !== id) {
    var F = weekPlan(now, BACK_DAYS), m = backMemo = { id: id, caught: plBacklog(F).caught, rows: F.rows.map(function (x) { return x.behind; }), more: null };
    if (!m.caught && !S.season) [30, 60].some(function (x) {
      HUB.plan = Object.assign({}, S, { cap: (S.cap || 60) + x });
      try { var c = plBacklog(weekPlan(now, BACK_DAYS)).caught; } finally { HUB.plan = S; }
      if (c) m.more = { cap: (S.cap || 60) + x, caught: c };
      return !!c;
    });
  }
  B.caught = backMemo.caught; B.rows = backMemo.rows; B.more = backMemo.more;
  return B;
}

/* ---- drawing it ---- */
/* a later day's blocks as stretches of study: blocks a break apart are one */
function weekSpans(plan) {
  var out = [], gap = (HUB.plan.gap == null ? 5 : +HUB.plan.gap || 0) + 1;
  plan.blocks.forEach(function (b) { if (!b.at) return; var x = out[out.length - 1]; if (!x || b.at.f - x.t > gap) out.push(x = { f: b.at.f, t: b.at.t, min: 0, names: [] }); x.t = b.at.t; x.min += b.min; x.names.push(blockLabel(b)); });
  return out;
}
function weekDayName(x) { return x.i === 0 ? "Today" : x.i === 1 ? "Tomorrow" : PL_DAYS[x.wd]; }
/* one line for Today: the first thing that does not fit, or that it all does */
function weekLine(W) {
  var bad = plWeekNotes(W, W).filter(function (x) { return x.bad; });
  return "<b>Next seven days:</b> " + (bad.length ? esc(bad[0].text) + (bad.length > 1 ? " " + plural(bad.length - 1, "more thing") + " to look at." : "") : W.held ? "everything fits except the reviews you are catching up on." : "everything fits.");
}
/* what a day holds, in a few words */
function weekGist(x) {
  var B = x.plan.blocks.filter(function (b) { return plLive(b) && !b.nofit; }), out = [], by = {}, name = { review: "reviews", lesson: "lesson", field: "field practice", apply: "applied session", practice: "free practice", homework: "homework", assignment: "assignments", project: "project session", step: "goal steps" };
  B.forEach(function (b) { by[b.kind] = (by[b.kind] || 0) + 1; });
  if (by.assignment || by.homework) out.push(by.assignment ? "assignments" : "homework");
  if (by.project) out.push(name.project);
  if (by.review) out.push("reviews");
  if (by.lesson) out.push(plural(by.lesson, "lesson"));
  if (x.pages) out.push(plural(x.pages, "page") + (x.pages > x.goal && x.goal ? " (" + (x.pages - x.goal) + " ahead)" : ""));
  ["field", "apply", "practice"].forEach(function (k) { if (by[k]) out.push(name[k]); });
  var no = x.plan.blocks.filter(function (b) { return b.nofit; }).length;
  return (out.length ? out.join(", ") : "nothing planned") + (x.short ? ". " + plural(x.short, "page") + " short" : x.covered ? ". " + plural(x.covered, "page") + " read ahead of it" : "") + (no ? ". " + plural(no, "school block") + " with no free window" : "");
}
function drawWeekAhead(box, W) {
  var t = plWeekSum(W), notes = plWeekNotes(W, W), B = backlog(W, Date.now()), p = el("div", "panel"); p.id = "weekahead"; p.style.marginBottom = "16px";
  if (B.on) notes.push({ bad: false, text: (B.held.length ? "New lessons outside school wait while " + B.held.map(trackName).join(", ") + (B.held.length > 1 ? " catch up. " : " catches up. ") : "") + (B.caught ? "Caught up " + backWhen(B.caught) + "." : "Not caught up within eight weeks at this pace. Today shows what would help.") });
  p.innerHTML = '<div class="ph"><h3>The next seven days</h3><span>' + fmtMin(t.min) + " in all" + (t.goal ? " · " + t.pages + " of " + t.goal + " pages" : "") + (t.lessons ? " · " + plural(t.lessons, "lesson") : "") + "</span></div>";
  p.appendChild(el("ul", "wnotes", notes.length ? notes.map(function (x) { return "<li" + (x.bad ? ' class="bad"' : "") + ">" + esc(x.text) + "</li>"; }).join("") : "<li>Everything fits.</li>"));
  var top = Math.max.apply(null, W.rows.map(function (x) { return Math.max(x.plan.budget, x.plan.doneTotal + x.plan.todo); }).concat([1]));
  W.rows.forEach(function (x) {
    var d = el("details", "wday" + (x.plan.over >= 5 ? " over" : "")), all = x.plan.doneTotal + x.plan.todo, date = plKeyDate(x.key), B = x.plan.blocks.filter(function (b) { return !b.deferred; });
    d.dataset.key = x.key;
    d.innerHTML = "<summary><b>" + (x.i < 2 ? weekDayName(x) : PL_DAYS_SHORT[x.wd] + " " + date.getDate()) + '</b><span class="wbar"><i style="width:' + Math.round(100 * all / top) + '%"></i></span><span class="wt">' + (all >= 1 ? fmtMin(all) : "0 min") + "</span><small>" + esc(weekGist(x)) + (x.plan.over >= 5 ? " · " + fmtMin(x.plan.over) + (HUB.plan.season ? " more than the day has free" : " over your limit") : "") + '</small></summary><div class="clist">' +
      (B.length ? B.map(function (b) { return "<div><span>" + (b.at ? plFmt(b.at.f) + "–" + plFmt(b.at.t) + " · " : "") + esc(blockLabel(b)) + (b.done ? " · done" : "") + "</span><b>" + b.min + " min</b></div>"; }).join("") : "<div><span>No study blocks. The day has room for " + x.plan.budget + " min" + (x.plan.why ? " (" + esc(x.plan.why) + ")" : "") + ".</span></div>") + "</div>";
    p.appendChild(d);
  });
  p.appendChild(el("p", "pnote", "Later days are worked out from what falls due, your calendar and your own pace, and they change as you study. MATH 250 lessons go to the days with the most room, always before their class. Reviews stay on the day they are due. Pages a packed day cannot hold are read ahead when an earlier day has time left."));
  box.appendChild(p);
}
/* catching up: what is left over, which lessons wait, and the day it is cleared. Nothing when there is no backlog */
function backWhen(c) { return c.i === 0 ? "today" : c.i === 1 ? "tomorrow" : "about " + PL_DAYS_SHORT[c.wd] + ", " + plKeyDate(c.key).toLocaleDateString(undefined, { month: "short", day: "numeric" }); }
function drawBacklog(box, W, now) {
  var B = backlog(W, now); if (!B.on) return;
  var c = B.caught, when = c ? backWhen(c) : "", names = B.held.map(trackName), said = names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names[names.length - 1] : names[0];
  var d = el("div", "backlog"), rows = B.rows.slice(0, c ? c.i + 1 : B.rows.length), top = Math.max.apply(null, rows.concat([1]));
  d.innerHTML = '<div class="ph"><h3>Catching up</h3><span>' + (c ? "caught up " + esc(when) : "not within eight weeks") + "</span></div>" +
    (rows.length > 2 ? '<div class="tspark" role="img" aria-label="Reviews left over at the end of each day, from ' + fmtMin(rows[0]) + " tonight" + (c ? " to none " + esc(when) : " to " + fmtMin(rows[rows.length - 1]) + " in eight weeks") + '">' + rows.map(function (x) { return '<i class="on" style="height:' + Math.round(100 * x / top) + '%"></i>'; }).join("") + '</div><div class="tsparkcap"><span>tonight</span><span>' + (c ? esc(when.replace("about ", "")) : "in 8 weeks") + "</span></div>" : "") +
    '<p class="pnote">' + (B.left >= 5 ? "About <b>" + fmtMin(B.left) + "</b> of reviews will be left after today. " : "Today's sittings clear what is due. ") +
    (said ? "New lessons wait while " + esc(said) + (names.length > 1 ? " catch" : " catches") + " up, and a second sitting takes their place when there is room. School lessons go on. " : "") +
    (c ? "The date assumes you do each day's plan, and it moves as you go." : B.more ? "A study limit of <b>" + B.more.cap + " min</b> a day would have you caught up " + esc(backWhen(B.more.caught)) + "." : "What comes back keeps up with what you clear. Extra review sessions on free days would shorten it.") + ' <a href="#/calendar/settings">Settings</a></p>';
  box.appendChild(d);
}

/* ---- planned and done ---- */
/* keep what the day asks for the first time it is opened, and an estimate for the days after it in case they are not */
function planLog(W, now) {
  var key = W.key, L = HUB.gstate.planLog || (HUB.gstate.planLog = {});
  if (L[key] && !L[key].e) return;
  var P = W.rows[0].plan, full = planBuild(now, P.demand, W.ahead[0], ((P.demand.polymath || {}).read || {}).aheadFor, true, W.fits);
  W.rows.forEach(function (x) { L[x.key] = Object.assign(plAsk(x.i ? x.plan : full), { at: now }, x.i ? { e: 1 } : {}); });
  Object.keys(L).sort().slice(0, -HS_PLOG_DAYS).forEach(function (k) { delete L[k]; });
  saveSoon();
}
/* minutes logged on a day, by "track|kind of work": o is everything a track does not tell apart */
function didKind(s, kind) { return s === "polymath" ? (kind === "field" ? "field" : "o") : s !== "poker" && kind === "review" ? "review" : "o"; }
function didLogged(k, per, each, pk) {
  var out = {}, by = (plog[k] || {}).by || {}, add = function (s, m) { if (m > 0) out[s] = (out[s] || 0) + m; }, b = per ? null : pmActive(PM);
  per = per || (b ? pmReadPace(PM, b.id).per : PM_PER_PAGE); each = each || pmRecallEach(); pk = pk || pokerRead().plog;
  Object.keys(by).forEach(function (c) {
    if (!COURSES[c]) return;
    var sc = SCHOOL_COURSES.filter(function (x) { return x.native === c; })[0], s = sc ? "school:" + sc.id : c, r = Math.min(by[c].r || 0, by[c].s || 0) / 60;
    add(s + "|review", r); add(s + "|o", by[c].s / 60 - r);
  });
  if (pk[k]) add("poker|o", pk[k].s / 60);
  add("polymath|field", pmDeepOn(PM, k)); add("polymath|o", pmDayMinutes(PM, k, per, each) - pmDeepOn(PM, k));
  return out;
}
/* minutes done on a day, by track: what was logged, and blocks ticked by hand. Time logged after a tick, in the same
   kind of work, is taken to be that block's own, so ticking a block and logging it counts once */
function dayDid() {
  var pk = pokerRead().plog, each = pmRecallEach(), b = pmActive(PM), per = b ? pmReadPace(PM, b.id).per : PM_PER_PAGE;
  return function (k) {
    var out = {}, log = didLogged(k, per, each, pk), t = ((HUB.gstate.planLog || {})[k] || {}).t || {}, tick = {};
    Object.keys(t).forEach(function (f) { var x = t[f]; if (!x || !x.s) return; var id = x.s + "|" + (x.k || "o"), y = tick[id] || (tick[id] = { m: 0, w: Infinity }); y.m += +x.m || 0; y.w = Math.min(y.w, +x.w || 0); });
    Object.keys(tick).forEach(function (id) { log[id] = Math.max(log[id] || 0, tick[id].w + tick[id].m); });
    Object.keys(log).forEach(function (id) { var s = id.split("|")[0]; if (log[id] > 0) out[s] = (out[s] || 0) + log[id]; });
    return out;
  };
}
function weekReview() { return plReview(HUB.gstate.planLog, dayDid(), todayKey(), 6); }
function weekName(w, short) {
  var gap = Math.round((plKeyDate(todayKey()) - plKeyDate(w.start)) / SRS_DAY) - new Date(Date.now()).getDay();
  return gap === 0 ? "This week" : gap === 7 ? "Last week" : (short ? "" : "Week of ") + plKeyDate(w.start).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
/* for Today: the latest week, once a day of it is over */
function reviewLine() {
  var w = weekReview().weeks[0]; if (!w || w.plan < 1 || !/week/.test(weekName(w, true))) return "";
  return " <b>" + weekName(w) + (weekName(w) === "This week" ? " so far" : "") + ":</b> " + (w.real >= 1 ? fmtMin(w.real) : "0 min") + " done of " + fmtMin(w.plan) + " planned.";
}
function drawReview(box) {
  var R = weekReview(), p = el("div", "panel"), W = R.weeks, zero = function (m) { return m >= 1 ? fmtMin(m) : "0 min"; }; p.id = "planreview"; p.style.marginBottom = "16px";
  p.innerHTML = '<div class="ph"><h3>Planned and done</h3><span>' + (W.length ? "through yesterday" : "starts today") + "</span></div>";
  if (!W.length) { p.appendChild(el("p", "pnote", "From today the app keeps what each day planned. Tomorrow this shows it beside the time you gave it, week by week.")); box.appendChild(p); return; }
  var note = plReviewNote(R, HUB.plan.season ? 0 : HUB.plan.cap || 60); if (note) p.appendChild(el("ul", "wnotes", "<li>" + esc(note) + "</li>"));
  var bar = function (plan, real, top) { return '<span class="wbar pva" aria-hidden="true"><i style="width:' + Math.round(100 * real / top) + '%"></i><u style="left:calc(' + Math.min(100, Math.round(100 * plan / top)) + '% - 1px)"></u></span>'; };
  var top = Math.max.apply(null, W.map(function (w) { return Math.max(w.plan, w.real); }).concat([1]));
  W.forEach(function (w, i) {
    var d = el("details", "wday"), ks = Object.keys(w.by).filter(function (k) { return w.by[k][0] >= 1 || w.by[k][1] >= 1; }).sort(function (a, b) { return w.by[b][0] - w.by[a][0]; }), most = Math.max.apply(null, ks.map(function (k) { return Math.max(w.by[k][0], w.by[k][1]); }).concat([1]));
    if (!i) d.open = true;
    d.innerHTML = "<summary><b>" + weekName(w, true) + "</b>" + bar(w.plan, w.real, top) + '<span class="wt">' + zero(w.real) + "</span><small>" + zero(w.real) + " done of " + zero(w.plan) + " planned, " + plural(w.days, "day") + '</small></summary><div style="padding-bottom:10px">' +
      ks.map(function (k) { return '<div class="wrev"><span>' + esc(trackName(k)) + "</span>" + bar(w.by[k][0], w.by[k][1], most) + '<span class="wt">' + zero(w.by[k][1]) + " of " + zero(w.by[k][0]) + "</span></div>"; }).join("") + "</div>";
    p.appendChild(d);
  });
  p.appendChild(el("p", "pnote", "The bar is time done and the line is what was planned. Done counts study here, Polymath logs and blocks you ticked. Homework and assignments are left out of both, because nothing times them. A day you did not open uses the estimate from the last day you did."));
  box.appendChild(p);
}

/* why there is no new lesson today, when it is the weeks ahead and not a pile that says no */
function paceLine(plan) {
  if (plan.newN || !plan.full.length || plan.held.length || plan.fullOn == null) return "";
  var d = plan.fullOn, when = d < 2 ? "the next days" : "the days from " + plKeyDate(plKeyAdd(todayKey(), d)).toLocaleDateString(undefined, { month: "long", day: "numeric" });
  return "<b>No new lesson today:</b> " + when + " are already full of reviews" + (SCHOOL_COURSES.length ? " and schoolwork" : "") + ". ";
}

/* ---- sleep and recovery ---- */
/* the morning's recovery score. Health data: it stays in this browser, out of the sync and the backup file */
var READY_KEY = "sb-ready-v1";
function readyLoad() { var r = {}; try { r = JSON.parse(STORE.get(READY_KEY) || "{}") || {}; } catch (e) {} Object.keys(plReady).forEach(function (k) { delete plReady[k]; }); Object.keys(r).forEach(function (k) { if (r[k] >= 0 && r[k] <= 100 && r[k] !== null) plReady[k] = +r[k]; }); }
function readySet(key, v) { if (v == null) delete plReady[key]; else plReady[key] = v; Object.keys(plReady).sort().slice(0, -30).forEach(function (k) { delete plReady[k]; }); STORE.set(READY_KEY, JSON.stringify(plReady)); }
function readySay(v) { return v < 34 ? "a light day: short reviews and school only" : v < 67 ? "the usual plan" : "the full plan"; }
/* under the plan's headline: enter it, or see what it did */
/* the Recovery page: up to thirty days kept in this browser, never synced and never in the backup */
function drawRecovery(box) {
  var today = todayKey(), v = plReady[today], c = whoopCfg(), H = c.hist && typeof c.hist === "object" ? c.hist : {}, days = [], nt = c.day === today && c.slept != null, sum = 0, n = 0, sl = 0, sn = 0, got = false;
  for (var i = 29; i >= 0; i--) { var k = lfAdd(today, -i), h = H[k] || []; days.push({ k: k, r: plReady[k], s: h[0], need: h[1] }); if (plReady[k] != null) { sum += plReady[k]; n++; got = true; } if (h[0] != null) { sl += h[0]; sn++; got = true; } }
  box.innerHTML = '<div class="crumbs"><a href="#/home">Today</a><span>›</span>Recovery and sleep</div><div class="vhead"><div><h1>' + (v == null ? "Recovery and sleep" : "Recovery " + v + "%") + "</h1><p>" + (v == null ? "No score yet today." : readySay(v).replace(/^./, function (x) { return x.toUpperCase(); }) + ".") + (nt ? " Slept " + c.slept + " of the " + c.need + " hours you needed." : "") + "</p></div></div>";
  if (v == null) { var q = el("div", "panel"); q.style.marginBottom = "18px"; drawReady(q); box.appendChild(q); }
  var bars = function (name, val, max, cls, tip) { return '<section class="panel" style="margin-bottom:18px"><div class="sech2"><h3>' + name + '</h3><span>last 30 days</span></div><div class="rbars">' + days.map(function (d, i) { var x = val(d); return '<div title="' + plKeyDate(d.k).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) + ": " + (x == null ? "nothing recorded" : tip(d)) + '">' + (x == null ? "" : '<i class="' + cls(d) + '" style="height:' + Math.round(100 * Math.min(1, x / max)) + '%"></i>') + (d.need && name === "Sleep" ? '<u style="bottom:' + Math.round(100 * Math.min(1, d.need / max)) + '%"></u>' : "") + "</div>"; }).join("") + '</div><div class="wx"><span>' + plKeyDate(days[0].k).toLocaleDateString(undefined, { month: "short", day: "numeric" }) + "</span><span>today</span></div></section>"; };
  if (n) box.insertAdjacentHTML("beforeend", bars("Recovery", function (d) { return d.r; }, 100, function (d) { return d.r < 34 ? "low" : d.r < 67 ? "mid" : "high"; }, function (d) { return d.r + "%"; }) );
  if (sn) box.insertAdjacentHTML("beforeend", bars("Sleep", function (d) { return d.s; }, 11, function (d) { return d.need && d.s < d.need - 1 ? "low" : "high"; }, function (d) { return d.s + " h" + (d.need ? " of " + d.need + " needed" : ""); }) + '<p class="pnote">The line over each night is the sleep WHOOP said you needed.</p>');
  if (!got) box.appendChild(el("div", "empty", "Nothing recorded yet. It fills in a day at a time from here."));
  else box.appendChild(el("p", "pnote", (n ? "Average recovery: " + Math.round(sum / n) + "% over " + plural(n, "day") + ". " : "") + (sn ? "Average sleep: " + (Math.round(10 * sl / sn) / 10) + " h over " + plural(sn, "night") + "." : "")));
  box.appendChild(el("p", "pnote", 'A low score makes a small day with nothing new but schoolwork. These numbers stay in this browser: they are not synced and not in the backup. <a href="#/calendar/settings">WHOOP settings</a>'));
}
function drawReady(box) {
  var key = todayKey(), v = plReady[key], d = el("div", "ready");
  if (v != null) { var W = whoopCfg(), night = W.day === key && W.slept != null ? " Slept " + W.slept + " h of " + W.need + " needed." : ""; d.innerHTML = '<span><a href="#/recovery">Recovery <b>' + v + "%</b></a>: " + readySay(v) + "." + night + "</span>"; d.appendChild(btn("Change", "ghost sm", function () { readySet(key, null); route(); })); box.appendChild(d); return; }
  var f = el("form", "ready"); f.style.marginTop = "0"; f.innerHTML = '<label for="readyin">WHOOP recovery today, %</label><input id="readyin" type="number" inputmode="numeric" min="0" max="100" step="1" required>';
  var b = btn("Save", "ghost sm", function () {}); b.type = "submit"; b.onclick = null; f.appendChild(b);
  f.onsubmit = function (e) { e.preventDefault(); var n = Math.round(+f.querySelector("input").value); if (!(n >= 0 && n <= 100)) return; readySet(key, n); route(); };
  if (whoopCfg().url && whoopCfg().state !== "off") d.appendChild(el("span", "pnote", whoopSay(whoopCfg())));
  d.appendChild(f); box.appendChild(d);
}
/* tonight, in a line */
function nightLine(plan) {
  if (HUB.plan.rest === 0 || !plan.night) return "";
  var n = plan.night;
  return "<b>Tonight:</b> study ends by " + plFmt(n.end) + ", bed by " + plFmt(n.bed) + " for " + (HUB.plan.rest == null ? 8.5 : HUB.plan.rest) + " h of sleep." + (n.short ? " Last night was about " + n.short + " h short, so today is smaller." : n.late ? " Last night ran late, so today starts at " + plFmt(n.start) + "." : "") + " ";
}
/* past the end of the study day */
function windingDown(plan, now) { var d = new Date(now), m = d.getHours() * 60 + d.getMinutes(); return HUB.plan.rest !== 0 && !!plan.night && m >= plan.night.end; }

/* ---- WHOOP, through the connector in whoop/ (a Cloudflare Worker of your own) ----
   { url, key, state, at, day, slept, need }: kept in this browser, out of the backup file. Only url and key can sync, locked (linksOut) */
var WHOOP_KEY = "sb-whoop-v1", WHOOP_DEPLOY = "https://deploy.workers.cloudflare.com/?url=https://github.com/izenstae/SkillBuilder/tree/main/whoop";
var whoopBusy = false;
function whoopCfg() { var c = null; try { c = JSON.parse(STORE.get(WHOOP_KEY) || "null"); } catch (e) {} return c && typeof c === "object" ? c : {}; }
function whoopSave(o) { var c = Object.assign(whoopCfg(), o); STORE.set(WHOOP_KEY, JSON.stringify(c)); return c; }
function whoopKey() { var c = whoopCfg(); if (c.key) return c.key; var a = crypto.getRandomValues(new Uint8Array(24)); return whoopSave({ key: Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("") }).key; }
/* the connector's address, or "" when it is not one: the key goes nowhere else */
function whoopUrl(s) { var m = /^(?:https:\/\/)?([a-z0-9-]+(?:\.[a-z0-9-]+)*\.workers\.dev)(?:\/.*)?$/i.exec(String(s || "").trim()); return m ? "https://" + m[1].toLowerCase() : ""; }
function whoopSay(c) {
  return { ok: "Connected.", wait: "WHOOP has not scored last night yet. It fills in by itself.", signin: "WHOOP needs you to sign in. That is in Calendar, Week & settings.", key: "The connector did not accept the key.", setup: "The connector is missing its key or its WHOOP client ID and secret.", offline: "The connector could not be reached. You can type the score in.", whoop: "WHOOP did not answer. You can type the score in." }[c.state] || "Not signed in yet.";
}
async function whoopCall(method, path) {
  var c = whoopCfg(), r, j;
  try { r = await fetch(c.url + path, { method: method, headers: { authorization: "Bearer " + c.key }, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" }); j = await r.json(); } catch (e) { return { error: "offline" }; }
  return j && typeof j === "object" ? (r.ok ? j : { error: String(j.error || "whoop") }) : { error: "whoop" };
}
/* this morning's score, once it is there. A score typed in stands */
async function whoopFetch(force) {
  var c = whoopCfg(), key = todayKey(), now = Date.now();
  if (!c.url || !c.key || whoopBusy || (c.state === "off" && !force) || (!force && (c.day === key || now - (c.at || 0) < 5 * 60000 && now >= (c.at || 0)))) return;
  whoopBusy = true;
  var j = await whoopCall("GET", "/day"); whoopBusy = false;
  if (whoopCfg().url !== c.url || whoopCfg().key !== c.key) return;   /* disconnected meanwhile */
  var got = j.day === todayKey() && typeof j.recovery === "number" && j.recovery >= 0 && j.recovery <= 100, h = function (x) { return typeof x === "number" && isFinite(x) ? x : null; };
  /* the nights go into this browser's own record, for the Recovery page */
  if (got) { var hist = c.hist && typeof c.hist === "object" ? c.hist : {}; hist[j.day] = [h(j.slept), h(j.need)]; Object.keys(hist).sort().slice(0, -30).forEach(function (k) { delete hist[k]; }); whoopSave({ state: "ok", at: now, day: j.day, slept: h(j.slept), need: h(j.need), hist: hist }); }
  else whoopSave({ state: j.error === "wait" ? "whoop" : j.error || "wait", at: now });
  if (LINKS.whoop.ok.indexOf(c.state) < 0 && LINKS.whoop.ok.indexOf(whoopCfg().state) >= 0) linkSoon();
  if (got && plReady[j.day] == null) readySet(j.day, Math.round(j.recovery));
  if (document.activeElement && /^(readyin|whoopurl|whoopkey)$/.test(document.activeElement.id) && document.activeElement.value) return;   /* mid-typing */
  if (view === "home" && lifeEditing()) return;
  if (view === "home" || force) route();
}
async function whoopSignIn(note) {
  var j = await whoopCall("POST", "/start"), u = "";
  try { u = new URL(j.url); } catch (e) {}
  if (!u || u.origin !== "https://api.prod.whoop.com") { note.textContent = whoopSay({ state: j.error || "whoop" }); return; }
  whoopSave({ state: "new", at: 0 }); location.href = u.href;
}
function drawWhoop() {
  var p = el("div", "panel"), c = whoopCfg(); p.id = "whoop"; p.style.marginTop = "16px";
  p.innerHTML = '<div class="ph"><h3>WHOOP</h3><span>recovery and sleep, each morning</span></div>';
  var note = el("p", "pnote"); note.setAttribute("role", "status");
  var out = function (t) { return '<a href="' + t[0] + '" target="_blank" rel="noopener">' + t[1] + "</a>"; };
  var copy = function (text, label) { var r = el("div", "row"), k = el("code", "", esc(text)); k.style.overflowWrap = "anywhere"; r.style.margin = "8px 0"; r.appendChild(k); r.appendChild(btn(label, "ghost sm", function () { (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { note.textContent = "Copied."; }, function () { note.textContent = "Could not copy. Select the text instead."; }); })); return r; };
  var field = function (id, label, val, ph) { var w = el("div", "field"); w.innerHTML = '<label class="f" for="' + id + '">' + label + '</label><input id="' + id + '" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + ph + '">'; w.querySelector("input").value = val; return w; };
  if (!c.url || c.state === "off") {
    if (STORE.kind !== "local") { p.appendChild(el("p", "pnote", "This browser is not saving anything, so WHOOP cannot stay connected here.")); return p; }
    p.appendChild(el("p", "pnote", "WHOOP only signs in through a private service, so this uses a small one in your own free Cloudflare account. Until then, type the score in on Today.")); p.appendChild(linkAsk());
    var ol = el("ol", "steps");
    ol.appendChild(el("li", "", "In the " + out(["https://developer-dashboard.whoop.com", "WHOOP developer dashboard"]) + ", create an app with read:recovery and read:sleep. For the redirect URL use this page for now:"));
    ol.lastChild.appendChild(copy(/^https?:$/.test(location.protocol) ? location.origin + location.pathname : "https://izenstae.github.io/SkillBuilder/", "Copy address"));
    ol.appendChild(el("li", "", out([WHOOP_DEPLOY, "Deploy the connector"]) + " to Cloudflare. It asks for the client ID and secret from step 1, and for this key as APP_KEY:"));
    ol.lastChild.appendChild(copy(whoopKey(), "Copy key"));
    ol.appendChild(el("li", "", "Enter the connector's address, which ends in .workers.dev."));
    p.appendChild(ol);
    var g = el("div", "grid2"), a = field("whoopurl", "Connector address", c.url || "", "skill-builder-whoop.you.workers.dev"), k = field("whoopkey", "Key", whoopKey(), ""); g.appendChild(a); g.appendChild(k); p.appendChild(g);
    var r = el("div", "row"); r.appendChild(btn("Save", "go sm", function () {
      var u = whoopUrl(a.querySelector("input").value), key = k.querySelector("input").value.trim();
      if (!u) { note.textContent = "That address should end in .workers.dev."; return; }
      if (key.length < 20) { note.textContent = "The key is too short. Copy the whole key."; return; }
      whoopSave({ url: u, key: key, state: "new", at: 0, day: "", set: linkStamp("whoop") }); whoopFetch(true);
    })); p.appendChild(r);
  } else {
    p.appendChild(el("p", "", (c.state === "signin" ? "Not signed in yet." : whoopSay(c)) + (c.state === "ok" && c.at ? " Last score " + fmtAgo(c.at) + "." : "")));
    if (c.state !== "ok" && c.state !== "wait") { p.appendChild(el("p", "pnote", "In your app on the " + out(["https://developer-dashboard.whoop.com", "WHOOP developer dashboard"]) + ", the redirect URL must be exactly:")); p.appendChild(copy(c.url + "/callback", "Copy redirect URL")); }
    var q = el("div", "row"), signed = c.state === "ok" || c.state === "wait"; if (!signed) q.appendChild(btn("Sign in to WHOOP", "go sm", function () { whoopSignIn(note); }));
    q.appendChild(btn("Check now", "ghost sm", function () { whoopFetch(true); }));
    q.appendChild(btn("Copy key for another device", "ghost sm", function () { (navigator.clipboard ? navigator.clipboard.writeText(c.key) : Promise.reject()).then(function () { note.textContent = "Copied. Enter it there with " + c.url; }, function () { note.textContent = "Could not copy."; }); }));
    q.appendChild(btn("Change address or key", "ghost sm", function () { whoopSave({ state: "off" }); route(); }));
    var end = btn("Disconnect WHOOP", "danger sm", async function () {
      if (!end.dataset.armed) { end.dataset.armed = "1"; end.textContent = "Every device? Click again"; return; }
      var j = await whoopCall("POST", "/disconnect"); if (j.error) { note.textContent = whoopSay({ state: j.error }) + " Nothing was disconnected. You can also remove the app's access in the WHOOP app."; return; }
      linkEnd("whoop"); route();
    }); q.appendChild(end); p.appendChild(q);
  }
  p.appendChild(note);
  p.appendChild(el("p", "pnote", linkSay("Your scores stay in this browser, and none of it is in the backup file.")));
  return p;
}
