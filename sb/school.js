/* ============================================================
   SCHOOL: your courses, prioritised
   A school course is either a full app of its own in a subfolder
   (Math 340 Probability Studio lives at school/math340/ and keeps
   its own flashcards, generated problems, exam mode and schedule)
   or a native course in the hub's own lesson-and-drill format.
   Either way it registers here with its term dates, its key dates
   and a reader for its saved progress, and the planner puts it at
   the front of every day. Add a course by adding one entry to
   SCHOOL_COURSES (see docs/ADDING_A_COURSE.md).

   A course app is not a link out of the hub: the build inlines its
   views and it registers itself in SCHOOL_APPS under the course id,
   so its pages draw inside the hub at #/school/<id>/<page>. The
   course's own index.html still works on its own for the tests and
   as an installable app of its own.
   ============================================================ */

/* course id -> the course app's shell: { pages: [{ id, title }], mount(page, el, { base }), leave(), inProgress(), onKey(e, el), typeset(el) } */
var SCHOOL_APPS = {};
/* the hub route of a course page */
function schLink(course, page) { return course.native ? "#/c/" + course.native + "/" + page : "#/school/" + course.id + "/" + page; }

var SCHOOL_COURSES = [
  {
    past: true,            /* the class is over (final: Nov 23, 2026). Remove this line to bring it back */
    id: "math340", code: "MATH 340", name: "Probability", term: "Fall 2026", school: "Lawrence University",
    href: "school/math340/", color: "#6A4FB6", glyph: "P",
    blurb: "Spaced-repetition flashcards, 204 generated problem types, timed quiz and exam rehearsals, a formula-sheet builder and a progress dashboard, built from each week's lecture.",
    textbook: "Blitzstein & Hwang, Introduction to Probability (2nd ed.)",
    storeKey: "math340-progress-v1",
    /* the course's own manifest is inlined by the build (MATH340); these are fallbacks if it is not */
    termStart: "2026-09-14",
    keyDates: [
      { date: "2026-09-25", label: "Homework 1 due (5:00 pm)", kind: "hw" }, { date: "2026-10-02", label: "Homework 2 due", kind: "hw" },
      { date: "2026-10-21", label: "Midterm Exam · 1:50–3:00 pm", kind: "exam" }, { date: "2026-11-13", label: "Last day to request final-exam change", kind: "info" },
      { date: "2026-11-23", label: "Final Exam · 11:30 am–2:00 pm (cumulative)", kind: "exam" }
    ],
    quizDay: 3,            /* Wednesday */
    /* the app's pages, in the order the hub's course tabs show them; SCHOOL_APPS[id].pages (if the app is inlined) is the authority */
    links: [["Dashboard", "dashboard"], ["Flashcards", "flashcards"], ["Practice", "practice"], ["Exam mode", "exam"], ["Reference", "reference"], ["Schedule", "schedule"], ["Progress", "progress"]],
    gradeWeights: [["Participation", 5], ["Homework", 15], ["Quizzes", 25], ["Midterm", 20], ["Final Exam", 25], ["Final Project", 10]]
  },
  {
    /* a native course: its lessons, drills and class calendar are the registered course `native` (sb/la_course1.js, la_course2.js) */
    id: "math250", native: "math250", code: "MATH 250", name: "Linear Algebra", term: "Winter 2027", school: "Lawrence University",
    color: "var(--purple)", glyph: "λ",
    blurb: "A lesson for every section on the syllabus, starting from no linear algebra and no proofs, with generated problems, whiteboard proofs and a plan paced to each class.",
    textbook: "Axler, Linear Algebra Done Right (4th ed.)",
    termStart: "2027-01-04",
    keyDates: [
      { date: "2027-01-04", label: "First class · 3:10–4:20 pm", kind: "info" },
      { date: "2027-02-05", label: "Practice midterm (ungraded)", kind: "info" },
      { date: "2027-02-08", label: "Midterm · in class, 3:10–4:20 pm", kind: "exam" },
      { date: "2027-03-12", label: "Last class", kind: "info" },
      { date: "2027-03-16", label: "Final Exam · 3:00–5:30 pm", kind: "exam" }
    ],
    links: [["Learn", "learn"], ["Syllabus", "syllabus"], ["Practice", "practice"], ["Whiteboard", "apply/board"], ["Timed set", "apply/timed"], ["Level", "level"], ["Library", "library"]],
    gradeWeights: [["Midterm", 25], ["Final", 25], ["Reading quizzes", 25, 3], ["Homework presentations", 25]],   /* name, percent, lowest scores dropped */
    gradeGate: { letter: "B−", parts: ["midterm", "final"] }   /* that letter or higher also needs it on one of these */
  },
  {
    /* native, from the catalog description: no syllabus yet, so lesson dates are a suggested pace (no `classes` in the course) */
    id: "stat455", native: "stat455", code: "STAT 455", name: "Advanced Statistical Modeling", term: "Winter 2027", school: "Lawrence University",
    color: "var(--blue)", glyph: "σ",
    blurb: "Generalized linear models, mixed and hierarchical models, time series and spatial models, starting from ordinary regression. Built from the catalog description, so the order and dates will change once the syllabus arrives.",
    termStart: "2027-01-04",
    keyDates: [
      { date: "2027-01-04", label: "First class · 9:50–11:00 am", kind: "info" },
      { date: "2027-03-12", label: "Last class", kind: "info" },
      { date: "2027-03-17", label: "Last day of final exams", kind: "info" }
    ],
    links: [["Learn", "learn"], ["Practice", "practice"], ["Timed set", "apply/timed"], ["Level", "level"], ["Library", "library"]]
  }
];
/* a course marked past leaves School, the plan, the calendar and the badges. Its pages still open at their old
   address and its saved progress stays in backups and sync, so nothing is lost */
var SCHOOL_PAST = SCHOOL_COURSES.filter(function (c) { return c.past; });
SCHOOL_COURSES = SCHOOL_COURSES.filter(function (c) { return !c.past; });
/* work with a weekly goal and nothing to study: the planner blocks its hours (plProjectWeek in sb/planner.js).
   These are the starting values. The hours, the dates and the list itself are settings, in Calendar > Week & settings */
var SCHOOL_PROJECTS = [
  { id: "senior", n: "Senior project (ECON 602 + STAT 698)", h: 6, from: "2027-01-04", to: "2027-03-12" }
];
/* the class calendar of a native course */
function schClasses(course) { var c = course.native && typeof COURSES !== "undefined" ? COURSES[course.native] : null; return c && c.classes || []; }
/* over: past its last known date, the final. A finished course goes behind the ones in term,
   and of those the one that needs the most extra time comes first */
function schDone(course, now) {
  var last = (course.keyDates || []).reduce(function (a, k) { return k.date > a ? k.date : a; }, course.termStart);
  return schDaysUntil(last, now) < 0;
}
var schNeed = {};   /* course id -> { min: extra minutes a day, why }, for a course below the grade aimed for; set by the hub from the grades on this device */
function schOrder(now) {
  var d = function (c) { return schDone(c, now) ? 1 : 0; };
  var n = function (c) { return schNeed[c.id] ? schNeed[c.id].min : 0; };
  return SCHOOL_COURSES.slice().sort(function (a, b) { return d(a) - d(b) || n(b) - n(a); });
}
/* "week 3 quiz · topic", or for a native course the reading its quiz is on */
function schQuizName(course, qz) { return course.native ? "Reading quiz likely: " + qz.topic : "Week " + qz.week + " quiz" + (qz.topic ? " · " + qz.topic : ""); }

/* the Leitner ladder the Math 340 store uses, so the hub can count what is due without loading the app */
var SCH_INTERVALS = [0, 0, 1, 2, 4, 9, 21];

/* calendar arithmetic on local days. Dates are compared at local noon, so a DST change
   (an hour more or less in the day) never shifts a date across midnight or miscounts days. */
function schLocalDate(iso) { var p = String(iso).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }           /* local midnight of "YYYY-MM-DD" */
function schNoon(d) { d = d instanceof Date ? d : new Date(d); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).getTime(); }
function schDayDiff(a, b) { return Math.round((schNoon(a) - schNoon(b)) / 864e5); }                              /* whole local days from b to a */
function schAddDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
/* whole days from today until the date: 0 on the day itself, 1 the day before, -1 the day after (overdue) */
function schDaysUntil(iso, now) {
  return schDayDiff(schLocalDate(iso), now == null ? Date.now() : now);
}
function schWeekOf(course, now) {
  var wk = Math.floor(schDayDiff(now == null ? Date.now() : now, schLocalDate(course.termStart)) / 7) + 1;
  return Math.min(Math.max(wk, 0), 11);
}
/* the next quiz: weekly on quizDay from week 2, per the syllabus, unless the manifest says otherwise */
function schNextQuiz(course, now) {
  now = now || Date.now();
  if (course.native) {
    /* most classes with a reading open with a short quiz on it */
    var k = schClasses(course).filter(function (x) { return /^(§|Notes|Chapter)/.test(x.topic) && schDaysUntil(x.date, now) >= 0; })[0];
    return k ? { week: schWeekOf(course, schLocalDate(k.date)), topic: k.topic, days: schDaysUntil(k.date, now), date: schLocalDate(k.date) } : null;
  }
  var sched = (typeof MATH340 !== "undefined" && course.id === "math340" && MATH340.schedule) || null;
  var start = schLocalDate(course.termStart), today = new Date(now); today.setHours(0, 0, 0, 0);
  for (var w = 1; w <= 10; w++) {
    var row = sched ? sched.filter(function (r) { return r.week === w; })[0] : { week: w, quiz: w >= 2 && w !== 6 && w !== 10, topic: "" };
    if (!row || !row.quiz) continue;
    var day = schAddDays(start, (w - 1) * 7 + (course.quizDay == null ? 2 : course.quizDay - 1)), days = schDayDiff(day, today);
    if (days >= 0) return { week: w, topic: row.topic || "", days: days, date: day };
  }
  return null;
}
/* read a course's saved state from storage: due cards, misses, activity, mastery */
function schRead(course, raw, now, units) {
  now = now || Date.now();
  var st = null;
  try { st = raw ? JSON.parse(raw) : null; } catch (e) { st = null; }
  var out = { has: !!st, due: 0, fresh: 0, total: 0, mastered: 0, misses: 0, exams: 0, today: 0, streak: 0, lastExam: null, mastery: 0, weak: [] };
  var decks = units ? units.filter(function (u) { return u.flashcards && u.flashcards.length; }) : null;
  /* no saved store yet: every card is unseen, and unseen cards are ready to study, as the course's own pages count them */
  if (!st) { if (decks) decks.forEach(function (u) { out.total += u.flashcards.length; }); out.fresh = out.due = out.total; return out; }
  var cards = st.cards || {}, seen = Object.keys(cards);
  if (decks) {
    var boxSum = 0;
    decks.forEach(function (u) { u.flashcards.forEach(function (card) {
      out.total++;
      var c = cards[card.id];
      if (c && c.seen > 0) { boxSum += c.box; if (c.box >= 4) out.mastered++; if (c.due <= now) out.due++; }
      else { out.fresh++; out.due++; }
    }); });
    out.mastery = out.total ? boxSum / (out.total * 6) : 0;
  } else {
    seen.forEach(function (id) { var c = cards[id]; out.total++; if (c.due <= now) out.due++; if (c.box >= 4) out.mastered++; });
  }
  out.misses = (st.misses || []).length;
  out.exams = (st.exams || []).length;
  if (out.exams) { var ex = st.exams[st.exams.length - 1]; out.lastExam = { at: ex.at, label: ex.label, score: ex.n ? ex.correct / ex.n : 0 }; }
  var act = st.activity || {}, d = new Date(now), key = function (dt) { return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0"); };
  out.today = act[key(d)] || 0;
  if (!act[key(d)]) d.setDate(d.getDate() - 1);
  while (act[key(d)]) { out.streak++; d.setDate(d.getDate() - 1); }
  out.activity = act;
  /* weakest topics, from the practice stats (the store's own weakness model, reproduced) */
  var pr = st.practice || {};
  out.weak = Object.keys(pr).map(function (gid) {
    var p = pr[gid]; if (!p.attempts) return null;
    var num = 0, den = 0; (p.recent || []).forEach(function (r, i) { num += r * (i + 1); den += i + 1; });
    var recent = den ? num / den : p.correct / p.attempts, overall = p.correct / p.attempts, acc = 0.7 * recent + 0.3 * overall;
    var conf = Math.min(p.attempts, 8) / 8, adj = acc * conf + 0.5 * (1 - conf);
    return { id: gid, weakness: Math.min(1, Math.max(0.05, 1 - adj)), attempts: p.attempts, correct: p.correct };
  }).filter(Boolean).filter(function (x) { return x.attempts >= 3; }).sort(function (a, b) { return b.weakness - a.weakness; }).slice(0, 3);
  return out;
}
/* how many lessons today keeps every class ahead of you covered: for each class date, the lessons still to do by then over
   the days left, and the largest of those. Counted from the start of the day, so passing one does not add another. */
var SCH_MAX_LESSONS = 3;
function schPace(lessons, passedToday, now) {
  var need = 0;
  lessons.forEach(function (L, i) { need = Math.max(need, Math.ceil((i + 1 + passedToday) / Math.max(1, schDaysUntil(L.due, now)))); });
  return Math.max(0, Math.min(SCH_MAX_LESSONS, need) - passedToday);
}
/* minutes one due flashcard takes until it is right, misses included, at the pace the hub has measured */
function schCardMin() { return typeof paceFactor === "function" ? PACE_CARD_MIN * paceFactor(typeof HUB !== "undefined" && HUB ? HUB.pace : null, "math340:card") : 1.1; }
function schInAll(min) { return min > 27 ? " · about " + (min >= 60 ? Math.round(min / 6) / 10 + " h" : Math.round(min) + " min") + " in all" : ""; }
/* a session of fixed content (a timed set, a proof at the board), at the pace measured for its kind */
function schApply(min, key) { return typeof HUB !== "undefined" && HUB ? Math.round(min * paceFactor(HUB.pace, key)) : min; }
function schFull(L) { return Math.max(5, Math.round(lessonFull(L) * (typeof HUB !== "undefined" && HUB ? paceFactor(HUB.pace, L.course + ":lesson") : 1.25))); }
/* minutes of reviews one course may ask of a day: a sitting, or two in season */
function schSit() { return typeof HUB !== "undefined" && HUB && HUB.plan && HUB.plan.season ? 50 : 25; }
function schNativeItems(course, R, now, exam) {
  var c = COURSES[course.native], items = [];
  if (R.due) items.push({ kind: "review", min: Math.max(5, Math.min(schSit(), Math.round(R.dueMin || R.due * 0.5))), total: Math.round(R.dueMin || R.due * 0.5), label: "Review " + R.due + " skill" + (R.due === 1 ? "" : "s") + schInAll(R.dueMin || R.due * 0.5), href: schLink(course, "practice"), why: schClasses(course).length ? "Due today. Definitions and problem types you can recall without looking are what the reading quiz asks for." : "Due today. Recalling it now is what makes it last." });
  var todo = c.lessonList.filter(function (L) { return passable(L) && L.due && !R.done(L.id); });
  todo.slice(0, R.quota != null ? R.quota : schPace(todo, R.passedToday, now)).forEach(function (L) {
    var d = schDaysUntil(L.due, now), free = !schClasses(course).length;   /* no syllabus yet: the dates are a suggested pace */
    items.push({ kind: "lesson", id: L.id, min: schFull(L), label: L.title, href: schLink(course, "learn/" + L.id), why: free ? "Suggested pace until the syllabus arrives (" + L.sec + ")." + (d < 0 ? " Later lessons lean on it." : " One at a time keeps you ahead.") : d < 0 ? "Behind: this was for " + L.due.slice(5) + " (" + L.sec + "). Later lessons lean on it." : d <= 1 ? "For class " + (d ? "tomorrow" : "today") + " (" + L.sec + "). Then read the section." : (L.sec === "Before class" ? "Background the book assumes" : L.sec) + ", for class in " + d + " days. One at a time keeps you ahead." });
  });
  if (exam && exam.days <= 14) items.push({ kind: "apply", id: "timed", min: schApply(exam.days <= 3 ? 40 : 25, course.native + ":timed"), label: exam.label.split("·")[0].trim() + (exam.days ? " in " + exam.days + " day" + (exam.days === 1 ? "" : "s") : " today") + ": timed set", href: schLink(course, "apply/timed"), why: "Twelve mixed problems" + (c.boards ? ", then two proofs without hints." : ", with the topic hidden.") });
  /* a proof out loud every other day, on something already learned */
  var bd = (c.boards || []).filter(function (b) { return R.done(b.lesson) && !(R.boards[b.id] >= 1); })[0];
  if (bd && schDayDiff(now, R.boardLast) >= 2) items.push({ kind: "apply", id: "board", min: schApply(10, course.native + ":board"), label: "Whiteboard: " + bd.title, href: schLink(course, "apply/board/" + bd.id), why: "Give this proof out loud with no notes, as in the homework presentations." });
  /* below the grade aimed for: more time, as far as the day has room (soft, see plPlan). R.extra: minutes of it done today */
  var more = schNeed[course.id], left = more && !schDone(course, now) ? Math.round(more.min - (R.extra || 0)) : 0;
  if (left >= 5) items.push({ kind: "apply", id: "more", soft: true, min: left, label: "Extra practice", href: schLink(course, "practice"), why: more.why });
  return items;
}
/* what the course needs today, for the planner and the Home page */
function schDemand(course, R, now) {
  now = now || Date.now();
  var items = [], exam = null, hw = null;
  (course.keyDates || []).forEach(function (k) {
    var d = schDaysUntil(k.date, now);
    if (d < 0) return;                       /* -1 is the day after: past, not "today" */
    if (k.kind === "exam" && (!exam || d < exam.days)) exam = { days: d, label: k.label, date: k.date };
    if (k.kind === "hw" && (!hw || d < hw.days)) hw = { days: d, label: k.label, date: k.date };
  });
  var quiz = schNextQuiz(course, now);
  if (course.native) return { items: schNativeItems(course, R, now, exam), exam: exam, hw: hw, quiz: quiz, week: schWeekOf(course, now) };
  if (R.due) items.push({ kind: "review", min: Math.max(5, Math.min(25, Math.round(R.due * schCardMin()))), total: Math.round(R.due * schCardMin()), label: "Review " + R.due + " flashcard" + (R.due === 1 ? "" : "s") + schInAll(R.due * schCardMin()), href: schLink(course, "flashcards"), why: R.fresh ? R.fresh + " never seen, the rest due today." : "Due today by the Leitner boxes." });
  if (R.misses) items.push({ kind: "review", min: Math.max(5, Math.min(30, R.misses * 6)), label: "Redo " + R.misses + " missed problem" + (R.misses === 1 ? "" : "s"), href: schLink(course, "practice"), why: "A miss redone is worth more than a fresh problem you would have got right." });
  if (quiz && quiz.days <= 2) items.push({ kind: "apply", min: 20, label: "Quiz " + (quiz.days === 0 ? "today" : quiz.days === 1 ? "tomorrow" : "in " + quiz.days + " days") + ": sit a timed set", href: schLink(course, "exam"), why: "Five problems, 15 minutes, no hints: the conditions the quiz is graded under." });
  if (exam && exam.days <= 14) items.push({ kind: "apply", min: exam.days <= 3 ? 45 : 30, label: exam.label.split("·")[0].trim() + " in " + exam.days + " day" + (exam.days === 1 ? "" : "s") + ": full rehearsal", href: schLink(course, "exam"), why: "Sit it under the clock, then drill what it finds. Build the formula sheet on the Reference page." });
  if (hw && hw.days <= 3) items.push({ kind: "homework", min: hw.days === 0 ? 60 : 45, label: hw.label + (hw.days === 0 ? " today" : " in " + hw.days + " day" + (hw.days === 1 ? "" : "s")), href: schLink(course, "schedule"), why: "Homework is 15% of the grade and the quiz draws on it. Reserve the time." });
  if (R.weak && R.weak.length) items.push({ kind: "practice", min: 12, label: "Drill your weakest topic", href: schLink(course, "practice"), why: "Target my weak spots draws from the topics you miss most." });
  if (!items.length) items.push({ kind: "practice", min: 12, label: "Mixed practice session", href: schLink(course, "practice"), why: "Nothing due: interleaved problems with the topic hidden are the best use of ten minutes." });
  return { items: items, exam: exam, hw: hw, quiz: quiz, week: schWeekOf(course, now) };
}

if (typeof module !== "undefined") module.exports = { schNeed: schNeed, SCHOOL_COURSES: SCHOOL_COURSES, SCHOOL_PAST: SCHOOL_PAST, SCHOOL_PROJECTS: SCHOOL_PROJECTS, SCHOOL_APPS: SCHOOL_APPS, schLink: schLink, SCH_INTERVALS: SCH_INTERVALS, schDone: schDone, schOrder: schOrder, schPace: schPace, schQuizName: schQuizName, schLocalDate: schLocalDate, schDayDiff: schDayDiff, schDaysUntil: schDaysUntil, schWeekOf: schWeekOf, schNextQuiz: schNextQuiz, schRead: schRead, schDemand: schDemand };
