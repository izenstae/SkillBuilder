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
   Counted from the start of the day, so passing one does not add another */
var schWeek = {};
function schQuota(sc, R, now) {
  if (!R.native) return R;
  var S = HUB.plan, key = dayKey(now), c = COURSES[sc.native], id = "school:" + sc.id, p = Math.min(SCH_MAX_LESSONS, R.passedToday), d0 = new Date(now), nowMin = d0.getHours() * 60 + d0.getMinutes();
  var todo = c.lessonList.filter(function (L) { return passable(L) && L.due && !R.done(L.id); }), mine = weekItems(key).filter(function (x) { return x.skill === id; }), rooms = [];
  for (var i = 0; i < PL_WEEK; i++) {
    var k = plKeyAdd(key, i), wd = plKeyDate(k).getDay(), rev = mine.filter(function (x) { return i ? x.day === i : x.day <= 0; }).reduce(function (a, x) { return a + x.min; }, 0) + (i ? 0 : (((plog[key] || {}).by || {})[c.id] || {}).r / 60 || 0);
    var room = plBudget(S, wd, k, key).minutes - Math.min(PL_SIT, rev);
    if (!i) room = Math.min(room, plFree(S, wd, k).reduce(function (a, w) { return a + Math.max(0, w.t - Math.max(w.f, nowMin)); }, 0));   /* late in the evening there is only the evening */
    rooms.push(room);
  }
  var due = todo.map(function (L) { return schDaysUntil(L.due, now); }), first = due.length ? Math.max(1, due[0]) : 1;
  for (i = 0; i < p; i++) due.unshift(first);
  var q = plQuota(due, PL_WEEK), plan = plSpread(rooms, q.by.slice(p).map(function (by, j) { return { by: by, min: schFull(todo[j]) }; }), SCH_MAX_LESSONS, p);
  R.quota = Math.max(0, plan.n[0] - p);
  schWeek[sc.id] = { n: plan.n, late: plan.late };
  return R;
}
/* the seven days. Today's is the real plan. far: look that many days on in one quick pass, for the backlog. No skill takes a new lesson in it, so what it finds is
   the end of this pile and not the start of the next */
function weekPlan(now, far) {
  now = now || Date.now();
  var days = far || PL_WEEK;
  var S = HUB.plan, key = dayKey(now), D = buildDemand(), base = {}, lessons = {}, courses = {};
  Object.keys(D).forEach(function (k) { if (D[k].school) return; base[k] = { name: D[k].name, drill: D[k].drill, apply: D[k].apply, level: D[k].level, word: D[k].word, dueHref: D[k].dueHref }; });
  if (!far) hubSkills().forEach(function (cid) {
    var c = COURSES[cid];
    lessons[cid] = c.lessonList.filter(function (L) { return passable(L) && !passed(cid, L.id); }).slice(0, days).map(function (L) { return { id: L.id, title: L.title, full: lessonTime(L), href: "#/c/" + cid + "/learn/" + L.id, items: function () { return lessonItems(c, L, days); } }; });
  });
  if (D.poker.lesson && !far) { lessons.poker = []; for (var i = Math.min(days, POKER_TOTAL_LESSONS - pokerRead().lessons); i > 0; i--) lessons.poker.push(D.poker.lesson); }
  schOrder(now).forEach(function (sc) {
    var c = sc.native && COURSES[sc.native]; courses["school:" + sc.id] = { sc: sc, c: c, R: schoolRead(sc), done: {}, board: 0 };
  });
  var W = plWeek({ S: S, key: key, days: days, quick: !!far, items: weekItems(key, days), lessons: lessons, base: base, bank: Math.max(0, pmBank(PM, key)),
    today: function (ahead, forDay) { Object.keys(courses).forEach(function (k) { courses[k].done = {}; courses[k].board = 0; }); var p = planBuild(now, D, ahead, forDay); weekTook(courses, p.blocks, now); return p; },
    read: function (i) { return pmReadOn(plKeyAdd(key, i)); },
    field: function (i, prev) { var F = pmPractice(plKeyAdd(key, i)), k = plKeyDate(plKeyAdd(key, i)).getDay(); return k ? F : pmPractice(plKeyAdd(key, i), prev.blocks.filter(function (b) { return plLive(b) && (b.kind === "field" || F.by.indexOf(b.skill) >= 0); }).reduce(function (a, b) { return a + b.min; }, 0)); },
    reviewsOf: function (k, id) { var x = courses[k]; return x && x.c && x.c.lessonById[id] ? lessonItems(x.c, x.c.lessonById[id], days) : []; },
    fixed: function (i, st) {
      var dk = plKeyAdd(key, i), t = schNoon(plKeyDate(dk)), out = assignBlocks(S, dk, key);
      Object.keys(courses).forEach(function (k) {
        var x = courses[k]; if ((S.priority[k] == null ? 4 : S.priority[k]) === 0) return;
        var due = st.due(k), again = st.left(k); again.forEach(function (id) { delete x.done[id]; });
        var R = x.c ? Object.assign({}, x.R, { due: due.n, dueMin: due.min, passedToday: 0, lastExam: null, quota: Math.min(SCH_MAX_LESSONS, ((schWeek[x.sc.id] || {}).n || [])[i % PL_WEEK] + again.length || 0), boardLast: x.board || x.R.boardLast, done: function (id) { return x.done[id] || x.R.done(id); } })
          : { due: 0, misses: 0, weak: [] };
        var b = schoolBlocks(k, x.sc.code, schDemand(x.sc, R, t).items, 0, false, !!x.c); if (!x.c) b = b.filter(function (y) { return y.kind !== "practice"; });
        weekTook(courses, b, t); out = out.concat(b);
      });
      return out;
    } });
  W.key = key; W.held = W.rows[0].plan.held.length > 0; W.late = SCHOOL_COURSES.filter(function (sc) { return schWeek[sc.id] && schWeek[sc.id].late; }).map(function (sc) { return { name: sc.code, n: schWeek[sc.id].late }; });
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
  var id = [W.key, Math.round(B.left), B.held.join(), W.rows[0].plan.budget, W.rows[0].plan.left, S.at, S.cap, S.share, S.hold, S.newPerDay].join("|");
  if (backMemo.id !== id) {
    var F = weekPlan(now, BACK_DAYS), m = backMemo = { id: id, caught: plBacklog(F).caught, rows: F.rows.map(function (x) { return x.behind; }), more: null };
    if (!m.caught) [30, 60].some(function (x) {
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
  var B = x.plan.blocks.filter(function (b) { return plLive(b) && !b.nofit; }), out = [], by = {}, name = { review: "reviews", lesson: "lesson", field: "field practice", apply: "applied session", practice: "free practice", homework: "homework", assignment: "assignments" };
  B.forEach(function (b) { by[b.kind] = (by[b.kind] || 0) + 1; });
  if (by.assignment || by.homework) out.push(by.assignment ? "assignments" : "homework");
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
    d.innerHTML = "<summary><b>" + (x.i < 2 ? weekDayName(x) : PL_DAYS_SHORT[x.wd] + " " + date.getDate()) + '</b><span class="wbar"><i style="width:' + Math.round(100 * all / top) + '%"></i></span><span class="wt">' + (all >= 1 ? fmtMin(all) : "0 min") + "</span><small>" + esc(weekGist(x)) + (x.plan.over >= 5 ? " · " + fmtMin(x.plan.over) + " over your limit" : "") + '</small></summary><div class="clist">' +
      (B.length ? B.map(function (b) { return "<div><span>" + (b.at ? plFmt(b.at.f) + "–" + plFmt(b.at.t) + " · " : "") + esc(blockLabel(b)) + (b.done ? " · done" : "") + "</span><b>" + b.min + " min</b></div>"; }).join("") : "<div><span>No study blocks. The limit is " + x.plan.budget + " min" + (x.plan.why ? " (" + esc(x.plan.why) + ")" : "") + ".</span></div>") + "</div>";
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
  var P = W.rows[0].plan, full = planBuild(now, P.demand, W.ahead[0], ((P.demand.polymath || {}).read || {}).aheadFor, true);
  W.rows.forEach(function (x) { L[x.key] = Object.assign(plAsk(x.i ? x.plan : full), { at: now }, x.i ? { e: 1 } : {}); });
  Object.keys(L).sort().slice(0, -HS_PLOG_DAYS).forEach(function (k) { delete L[k]; });
  saveSoon();
}
/* minutes done on a day, by track: the study clocks, and blocks ticked by hand */
function dayDid() {
  var native = {}, pk = pokerRead().plog, each = pmRecallEach(), b = pmActive(PM), per = b ? pmReadPace(PM, b.id).per : PM_PER_PAGE;
  SCHOOL_COURSES.forEach(function (sc) { if (sc.native) native[sc.native] = "school:" + sc.id; });
  return function (k) {
    var out = {}, by = (plog[k] || {}).by || {}, t = ((HUB.gstate.planLog || {})[k] || {}).t || {}, add = function (s, m) { if (m > 0) out[s] = (out[s] || 0) + m; };
    Object.keys(by).forEach(function (c) { if (COURSES[c]) add(native[c] || c, by[c].s / 60); });
    if (pk[k]) add("poker", pk[k].s / 60);
    add("polymath", pmDayMinutes(PM, k, per, each));
    Object.keys(t).forEach(function (f) { if (t[f] && t[f].s) add(t[f].s, +t[f].m || 0); });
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
  var note = plReviewNote(R, HUB.plan.cap || 60); if (note) p.appendChild(el("ul", "wnotes", "<li>" + esc(note) + "</li>"));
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
