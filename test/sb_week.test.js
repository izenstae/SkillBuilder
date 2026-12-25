/* The week ahead: lessons and pages move to the days with room, reviews stay on theirs, and the rehearsal agrees with the planner. */
process.env.TZ = "America/Chicago";
var P = require("../sb/planner.js"), fs = require("fs"), path = require("path"), vm = require("vm");
var withSleep = P.plDefault; P = Object.assign({}, P, { plDefault: function () { var S = withSleep(); S.rest = 0; return S; } });   /* these cases set their own days; sleep is checked on its own */
var ctx = Object.assign({ console: console, module: undefined }, P); vm.createContext(ctx);
["../sb/ics.js", "../sb/planner.js", "../sb/week.js"].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8").replace(/\nif \(typeof module[\s\S]*$/, ""), ctx, { filename: f }); });
var n = 0, fails = 0; function ok(c, m) { n++; if (!c) { fails++; console.log("  FAIL " + m); } }
function eq(a, b, m) { ok(a === b, m + " (got " + a + ", want " + b + ")"); }
var J = JSON.stringify;

/* which lessons, by when */
eq(J(ctx.plQuota([1, 3, 3, 20], 7)), J({ count: 3, by: [0, 2, 2] }), "classes inside the week set the days");
eq(ctx.plQuota([14, 14, 14, 14], 7).count, 2, "half of what is due in two weeks"); eq(ctx.plQuota([], 7).count, 0, "nothing to do");
eq(J(ctx.plQuota([5, 2], 7).by), "[1,1]", "a lesson never waits past the one after it"); eq(ctx.plQuota([-2], 7).by[0], 0, "a late lesson is for today");
/* spread */
eq(J(ctx.plSpread([60, 10, 60], [{ min: 20, by: 2 }, { min: 20, by: 2 }, { min: 20, by: 2 }], 3).n), "[2,0,1]", "the packed day gets none");
eq(J(ctx.plSpread([5, 100], [{ min: 20, by: 0 }, { min: 20, by: 1 }], 3)), J({ n: [1, 1], late: 0 }), "a class tomorrow keeps its lesson today");
eq(J(ctx.plSpread([99, 99], [0, 0, 0, 0].map(function () { return { min: 5, by: 0 }; }), 3)), J({ n: [3, 1], late: 1 }), "a fourth lesson for today is late and said so");
eq(J(ctx.plSpread([60, 50], [{ min: 20, by: 1 }], 3, 1).n), "[2,0]", "lessons done today keep their places");
/* a whole term, doing only what each day asks: never late, whatever the days are like */
function term(room) {
  var due = [], day = 10; for (var i = 0; i < 39; i++) { due.push(day); if (i % 2) day += 2; } var at = 0, late = 0, most = 0;
  for (var d = 0; d < 80; d++) { var q = ctx.plQuota(due.slice(at).map(function (x) { return x - d; }), 7), R = [0, 1, 2, 3, 4, 5, 6].map(function (k) { return room(d + k); }), c = ctx.plSpread(R, q.by.map(function (by) { return { min: 20, by: by }; }), 3).n[0]; for (var k = 0; k < c; k++) { if (due[at] - d < 1) late++; at++; } most = Math.max(most, c); }
  return [late, 39 - at, most <= 3];
}
eq(J(term(function () { return 60; })), "[0,0,true]", "a steady term"); eq(J(term(function (d) { return d % 7 < 5 ? 5 : 90; })), "[0,0,true]", "a term with room only at weekends"); eq(J(term(function (d) { return (d * 37) % 61; })), "[0,0,true]", "an uneven term");

/* the rehearsal */
function item(skill, day, min, back) { return { skill: skill, day: day, min: min, next: back ? function () { return { after: back, min: min, next: null }; } : null }; }
function src(S, x) {
  x = x || {}; var key = "2027-01-04";   /* a Monday */
  var read = x.read || function () { return { goal: 20, keep: 2, per: 2, title: "Mastery", href: "#pm" }; }, field = function () { return { left: 0, by: [], label: "", href: "" }; };
  var base = { sv: { name: "Swedish", drill: { href: "#d" }, apply: null, level: 0 }, polymath: { name: "Polymath", drill: null, apply: null, level: 0 } }, items = x.items || [], lessons = { sv: x.lessons || [] };
  return { S: S, key: key, items: items, lessons: lessons, base: base, read: read, field: field, bank: x.bank || 0, fixed: x.fixed || function () { return []; }, reviewsOf: function () { return x.brings || []; },
    today: function (ahead, aheadFor) {
      var due = items.filter(function (i) { return i.skill === "sv" && i.day <= 0; }), L = lessons.sv[0], r = read(0);
      var D = { sv: Object.assign({}, base.sv, { due: due.length, dueMin: due.reduce(function (a, i) { return a + i.min; }, 0), overdue: 0, lesson: L || null }), polymath: Object.assign({}, base.polymath, { due: 0, read: Object.assign({ left: Math.max(0, r.goal - (x.got || 0)), done: x.got || 0, ahead: ahead, aheadFor: aheadFor }, r), field: field() }) };
      var p = ctx.plPlan(S, 1, D, { polymath: (x.got || 0) * 2 }, key, { fixed: x.fixed ? x.fixed(0, { left: function () { return []; }, due: function () { return { n: 0, min: 0 }; } }) : [] }); p.demand = D; return p;
    } };
}
var S = P.plDefault(); S.week[4] = [{ n: "Work", k: "work", f: "07:00", t: "22:20" }];   /* Thursday: 25 minutes free */
var W = ctx.plWeek(src(S)); eq(W.rows.length, 7, "seven days"); eq(W.rows[0].key + " " + W.rows[6].key, "2027-01-04 2027-01-10", "from today");
var thu = W.rows[3]; ok(thu.goal === 20 && thu.pages < 20 && thu.short === 0 && thu.covered === 20 - thu.pages, "Thursday's missing pages are read before it: " + J([thu.pages, thu.covered, W.ahead]));
ok(W.rows[4].pages === 20 && W.ahead[3] + W.ahead[4] + W.ahead[5] + W.ahead[6] === 0, "and never after it"); ok(W.rows.every(function (x) { return x.plan.used <= x.plan.budget; }), "no day goes over its limit for them");
ok(/ahead, because Thursday is short/.test(W.rows.filter(function (x) { return x.pages > 20; })[0].plan.blocks.filter(function (b) { return b.kind === "read"; })[0].why), "and the day says why");
eq(ctx.plWeekNotes(W).length, 0, "a week that holds everything has nothing to say");
var W2 = ctx.plWeek(src(S, { bank: 18 })); eq(W2.ahead.reduce(function (a, b) { return a + b; }, 0) + 18 >= 20 - thu.pages, true, "pages ahead already count"); ok(W2.ahead[0] + W2.ahead[1] + W2.ahead[2] < W.ahead[0] + W.ahead[1] + W.ahead[2], "so fewer are asked for");
var W3 = ctx.plWeek(src(S, { got: 40 })); eq(W3.ahead[0], 0, "forty read today: nothing more is asked of today"); eq(W3.rows[3].short, 0, "and Thursday is covered");
var full = P.plDefault(); full.cap = 30; var W4 = ctx.plWeek(src(full)), t4 = ctx.plWeekSum(W4); eq(W4.ahead.join(""), "0000000", "with no room anywhere nothing moves"); eq(t4.short, 7 * 5, "the shortfall is counted"); ok(/35 of 140 pages do not fit. About 10 more minutes a day would hold them, or a goal of 15 pages a day/.test(ctx.plWeekNotes(W4)[0].text), ctx.plWeekNotes(W4)[0].text);
var light = P.plDefault(); light.priority.polymath = 1; light.week[4] = S.week[4]; eq(ctx.plWeekSum(ctx.plWeek(src(light))).short, 0, "a light track asks only for its minimum"); light.priority.polymath = 0; eq(ctx.plWeekSum(ctx.plWeek(src(light))).goal, 0, "a paused one for nothing");
var busy = ctx.plWeek(src(P.plDefault(), { read: function (i) { return { goal: i === 2 ? 2 : 20, keep: 2, busy: i === 2, per: 2, title: "M", href: "#" }; } })); eq(busy.rows[2].pages, 2, "a Busy Mode day is two pages");

/* reviews: what a day cannot reach rolls on, cleared ones come back, lessons bring theirs the next day */
var many = []; for (var i = 0; i < 40; i++) many.push(item("sv", 0, 2, 0)); var R = ctx.plWeek(src(P.plDefault(), { items: many })), wait = R.rows.map(function (x) { return x.waiting; });
ok(wait[0] >= 24 && wait[0] <= 40, "two sittings off an 80-minute backlog: " + wait); ok(wait.every(function (w, k) { return !k || w <= wait[k - 1]; }) && wait[3] === 0, "cleared in days"); ok(ctx.plWeekNotes(R).some(function (x) { return !x.bad && /Reviews waiting go from/.test(x.text); }), "and said");
var back = ctx.plWeek(src(P.plDefault(), { items: [item("sv", 1, 10, 3)] })); eq(back.rows.map(function (x) { return x.plan.demand.sv.due; }).join(""), "0100100", "a cleared review comes back on its interval, and none is moved");
var les = [{ id: "a", title: "A", full: 12, href: "#a", items: function () { return [{ min: 9, next: null }]; } }, { id: "b", title: "B", full: 12, href: "#b" }], LW = ctx.plWeek(src(P.plDefault(), { lessons: les })), names = LW.rows.map(function (x) { return x.plan.blocks.filter(function (b) { return b.kind === "lesson"; }).map(function (b) { return b.id; }).join(); });
eq(names.join("|"), "a|b|||||", "each lesson once, in order"); eq(LW.rows[1].plan.demand.sv.due, 1, "and its reviews the next day");
var long = P.plDefault(); long.cap = 30; var LL = ctx.plWeek(src(long, { lessons: [{ id: "x", title: "Long", full: 50, href: "#x" }] })); ok(LL.rows[0].plan.blocks.some(function (b) { return b.id === "x" && /first/.test(b.label); }) && LL.rows[1].plan.demand.sv.lesson.full < 50, "a long lesson carries on where it stopped");

/* school: over the limit is said, and a lesson with no window is asked for again */
var asked = []; var SW = ctx.plWeek(src(P.plDefault(), { fixed: function (i, st) { asked.push(st.left("school:m").join()); return i === 1 ? [{ skill: "school:m", kind: "apply", min: 90, label: "Mock", school: true }] : []; } }));
eq(SW.rows[1].plan.over, 34, "thirty over, and the two pages that keep the streak on top"); ok(/Tomorrow is 34 min over your limit. Schoolwork always stays on/.test(ctx.plWeekNotes(SW)[0].text), ctx.plWeekNotes(SW)[0].text);
var none = P.plDefault(); none.week[2] = [{ n: "x", k: "work", f: "07:00", t: "22:55" }]; asked = []; ctx.plWeek(src(none, { fixed: function (i, st) { asked.push(st.left("school:m").join()); return i === 1 ? [{ skill: "school:m", kind: "lesson", id: "L1", min: 20, label: "L", school: true }] : []; } }));
eq(asked[2], "L1", "a lesson no window could hold is handed to the next day");
ok(/2 MATH 250 lessons have no day left/.test(ctx.plWeekNotes(W, { late: [{ name: "MATH 250", n: 2 }], work: [{ name: "Essay", min: 90 }] })[0].text) && /1.5 h of Essay does not fit/.test(ctx.plWeekNotes(W, { work: [{ name: "Essay", min: 90 }] })[0].text), "late lessons and work with no room");
/* the backlog: lessons wait until it is cleared, and the day it is */
var pile = function (m) { var a = []; for (var i = 0; i < m / 5; i++) a.push(item("sv", -2, 5, 0)); return a; }, two = [{ id: "a", title: "A", full: 12, href: "#a" }, { id: "b", title: "B", full: 12, href: "#b" }];
var firstLesson = function (W) { for (var i = 0; i < W.rows.length; i++) if (W.rows[i].plan.blocks.some(function (b) { return b.kind === "lesson"; })) return i; return -1; };
var BW = ctx.plWeek(src(P.plDefault(), { items: pile(150), lessons: two })), BB = ctx.plBacklog(BW);
ok(BB.on && BB.held.join() === "sv", "a pile is a backlog"); ok(BB.caught && BB.caught.i > 1 && BW.rows[BB.caught.i - 1].behind >= 5, "with a day it is cleared: " + BW.rows.map(function (x) { return x.behind; }));
ok(firstLesson(BW) > 1 && BW.rows[firstLesson(BW) - 1].behind <= 33, "no new lesson until a sitting can finish what is due (day " + firstLesson(BW) + ")");
var row = function (b) { return { behind: b, plan: { held: ["sv"] } }; }; eq(ctx.plBacklog({ rows: [50, 20, 0, 109, 60, 20, 3, 10, 0].map(row) }).caught.behind, 3, "a clear day with a new pile behind it is not caught up");
var memo = P.plDefault(); P.plNote(memo, "2027-01-04", BW.rows[0].plan.blocks); eq(memo.lastNew.sv, "2027-01-04", "a second sitting is remembered, so the day is the same when reopened");
var off = P.plDefault(); off.hold = false; var OW = ctx.plWeek(src(off, { items: pile(150), lessons: two })); eq(firstLesson(OW), 0, "switched off, lessons go on"); ok(!ctx.plBacklog(OW).caught || ctx.plBacklog(OW).caught.i > BB.caught.i, "and it is cleared later");
ok(!ctx.plBacklog(W).on, "no backlog, nothing said"); var ps = P.plDefault(); ps.priority.sv = 0; ok(!ctx.plBacklog(ctx.plWeek(src(ps, { items: pile(150) }))).on, "a paused skill's reviews are not a backlog"); eq(ctx.plBacklog(ctx.plWeek(src(P.plDefault(), { items: pile(600) }))).caught, null, "ten hours is not cleared in a week");
var far = src(P.plDefault(), { items: pile(600) }); far.days = 56; far.quick = true; var FW = ctx.plWeek(far); ok(FW.rows.length === 56 && ctx.plBacklog(FW).caught.i > 7, "looking further finds the day: " + ctx.plBacklog(FW).caught.i);
/* planned against done */
var ask = ctx.plAsk({ demand: { sv: {}, poker: {} }, done: { sv: 10.4, quant: 50 }, blocks: [{ skill: "sv", kind: "review", min: 15 }, { skill: "sv", kind: "review", min: 9, done: true }, { skill: "poker", kind: "lesson", min: 20, deferred: true }, { skill: "due:x", kind: "assignment", min: 60 }] });
eq(J(ask), J({ p: 25, by: { sv: 25 } }), "a day asks for what is done and what is still to do, no homework, nothing put off");
var lg = { "2026-10-30": { p: 60, by: { sv: 60 } }, "2026-10-31": { p: 60, by: { sv: 40, he: 20 }, e: 1 }, "2026-11-01": { p: 30, by: { sv: 30 } }, "2026-11-02": { p: 90, by: { sv: 90 } } }, dd = { "2026-10-29": { sv: 500 }, "2026-10-30": { sv: 30 }, "2026-11-01": { sv: 20, poker: 15 }, "2026-11-02": { sv: 9 } };
var RV = ctx.plReview(lg, function (k) { return dd[k] || {}; }, "2026-11-02", 6);
eq(RV.weeks.map(function (w) { return [w.start, w.days, w.plan, w.real].join(":"); }).join(" "), "2026-11-01:1:30:35 2026-10-25:2:120:30", "weeks from Sunday, over a clock change, today and unrecorded days left out"); eq(J(RV.weeks[1].by), J({ sv: [100, 30], he: [20, 0] }), "by track, a missed day included");
eq(ctx.plReview({}, function () { return {}; }, "2026-11-02").weeks.length, 0, "nothing on record yet"); eq(ctx.plReviewNote(RV, 60), null, "three days say nothing about a habit");
ok(/plans about 1.7 h and holds about 50 min. A study limit of 60 min/.test(ctx.plReviewNote({ days: 14, plan: 1400, real: 700 }, 120)), ctx.plReviewNote({ days: 14, plan: 1400, real: 700 }, 120)); eq(ctx.plReviewNote({ days: 14, plan: 1400, real: 1300 }, 120), "The plan and your days agree.", "close enough is agreement"); ok(!/limit/.test(ctx.plReviewNote({ days: 14, plan: 420, real: 100 }, 120)), "no limit is named when the limit is not what holds the day");
/* pacing: a lesson waits when the reviews it brings have nowhere to go */
var fill = function (n, v) { var a = []; for (var i = 0; i < n; i++) a.push(v); return a; };
eq(ctx.plPile([100].concat(fill(20, 0)), fill(21, 40)), -1, "a pile cleared in two days is not one"); eq(ctx.plPile(fill(21, 50), fill(21, 40)), 3, "ten minutes too many a day is a pile from the fourth day"); eq(ctx.plPile(fill(21, 0), fill(21, 0)), -1, "no time and no reviews is no pile");
var bring = function () { return [item("sv", 1, 30, 7)]; };
var F1 = ctx.plFits(function () { return []; }, fill(35, 20), bring), got = 0; while (got < 20 && F1.ok("sv")) { F1.take("sv"); got++; } ok(got >= 1 && got < 6, "lessons are taken until the days are full: " + got); ok(F1.full != null && F1.full <= 14, "and it says from when: day " + F1.full);
ok(!ctx.plFits(function () { return [item("sv", 14, 400, 0)]; }, fill(35, 20), bring).ok("sv"), "a wave two weeks off is seen today"); ok(ctx.plFits(function () { return []; }, fill(35, 20), function () { return []; }).ok("poker"), "a lesson that brings nothing always fits");
var heavy = function () { return [0, 1, 2, 3].map(function () { return { min: 12, next: function () { return { after: 3, min: 12, next: function () { return { after: 7, min: 12, next: null }; } }; } }; }); }, many2 = []; for (var h = 0; h < 40; h++) many2.push({ id: "L" + h, title: "L" + h, full: 10, href: "#", items: heavy });
var peak = function (room) { var set = P.plDefault(); set.hold = !!room; var x = src(set, { lessons: many2.map(function (l) { return Object.assign({}, l); }) }); x.days = 42; x.quick = true; x.room = room; var W = ctx.plWeek(x); return [Math.max.apply(null, W.rows.map(function (r) { return r.behind; })), W.rows.reduce(function (a, r) { return a + r.plan.newN; }, 0), W]; }, pOff = peak(null), pOn = peak(fill(77, 20));
ok(pOn[0] < pOff[0] && pOn[0] <= 100 && pOn[1] >= 5, "six weeks paced: at worst " + pOn[0] + " min waiting with " + pOn[1] + " lessons, unpaced " + pOff[0] + " with " + pOff[1]); ok(pOn[2].rows.some(function (r) { return r.plan.full.length && r.plan.fullOn != null; }), "a day that waits knows why");
["../sb/week.js", "../sb/ui/44_week.js"].forEach(function (f) { ok(!/\u2014|&mdash;/.test(fs.readFileSync(path.join(__dirname, f), "utf8")), "no em-dash in " + f); });
eq(ctx.plReviewNote({ days: 7, plan: 700, real: 350 }, 0).indexOf("study limit"), -1, "in season the week in review suggests no limit");
console.log("week: " + (n - fails) + "/" + n + " passed"); if (fails) process.exit(1);
