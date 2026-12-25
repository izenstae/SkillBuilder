/* ============================================================
   WEEK: the next seven days, planned with the planner Today uses
   Today is the real plan. Each day after it is a rehearsal: the
   reviews that fall due by then (what the day before did not reach
   included), the lessons that come next, the pages, the school work,
   put through the same plPlan against that day's own budget and
   free windows. So the week never promises what Today would refuse.
   What the rehearsal finds changes two things:
     school lessons go to the days with the most room, each still
       finished before its class;
     pages a packed day cannot hold are read ahead, on earlier days
       with study time left over.
   Reviews never move: their day is what makes them work.
   Pure functions, tested by test/sb_week.test.js.
   ============================================================ */
var PL_WEEK = 7;

/* which school lessons this week, and by when: due = whole days until each lesson's class, in path order.
   Everything with a class inside the week, and enough of the rest to stay on pace for the classes after it.
   { count, by: [the last day (0 = today) each may be done on] } */
function plQuota(due, n) {
  var q = 0, by = [];
  due.forEach(function (d, i) { d = Math.max(1, d); q = Math.max(q, d <= n ? i + 1 : Math.ceil((i + 1) * n / d)); by.push(Math.min(n, d) - 1); });
  by = by.slice(0, q);
  for (var i = by.length - 2; i >= 0; i--) by[i] = Math.min(by[i], by[i + 1]);   /* in order, so none waits past the one after it */
  return { count: q, by: by };
}
/* give each lesson the day with the most room left, no later than its day and no more than max a day.
   had: lessons already done today, which take today's places.    rooms: minutes free for them each day. lessons: [{ min, by }] in order. { n: lessons per day, late: how many had no day in time } */
function plSpread(rooms, lessons, max, had) {
  var room = rooms.slice(), n = rooms.map(function (r, i) { return i ? 0 : had || 0; }), late = 0;
  lessons.forEach(function (L) {
    var best = -1;
    for (var d = 0; d <= L.by && d < n.length; d++) if (n[d] < max && (best < 0 || room[d] > room[best])) best = d;
    if (best < 0) { late++; for (d = L.by + 1; d < n.length; d++) if (n[d] < max) { best = d; break; } }
    if (best >= 0) { n[best]++; room[best] -= L.min; }
  });
  return { n: n, late: late };
}

/* the weeks ahead: would the reviews a new lesson brings have somewhere to go?
   Every review already coming, each returning on its own schedule, queues for the minutes a day has for reviews.
   A day or two over is normal after any lesson. A pile that stays is what the pacing prevents. */
var PL_LOOK = 35, PL_PILE = 30, PL_STAYS = 5;   /* days looked at; minutes that count as a pile; days in a row it may last */
/* an item's returns: [[days after it is first done, minutes]] */
function plChain(x) {
  if (x.chain) return x.chain;
  var out = [], at = 0, y = x;
  while (y.next && (y = y.next()) && (at += y.after) <= PL_LOOK) out.push([at, y.min]);
  return x.chain = out;
}
function plQueue(arr, item, day) {
  if (day < arr.length) arr[day] += item.min;
  plChain(item).forEach(function (c) { if (day + c[0] < arr.length) arr[day + c[0]] += c[1]; });
}
/* the first day of a pile that stays, or -1. arr: minutes arriving, room: minutes a day can give them */
function plPile(arr, room) {
  for (var d = 0, left = 0, run = 0; d < arr.length; d++) { left = Math.max(0, left + arr[d] - (room[d] || 0)); run = left > PL_PILE ? run + 1 : 0; if (run >= PL_STAYS) return d - run + 1; }
  return -1;
}
/* for one day of the plan. items: reviews coming ({ day, min, next }, day counted from this one), room: from this day on, lesson(skill): the reviews its next lesson brings */
function plFits(items, room, lesson) {
  var arr = null, F = { full: null };
  function load() { if (!arr) { arr = []; for (var d = 0; d < PL_LOOK; d++) arr.push(0); items().forEach(function (x) { plQueue(arr, x, Math.max(0, x.day)); }); } return arr; }
  function plus(a, id) { lesson(id).forEach(function (x) { plQueue(a, x, 1); }); return a; }
  F.ok = function (id) { var at = plPile(plus(load().slice(), id), room); if (at >= 0 && F.full == null) F.full = at; return at < 0; };
  F.take = function (id) { plus(load(), id); };
  return F;
}

function plLive(b) { return !b.deferred && (!b.done || b.marked); }
/* src: {
     S, key (today),
     today(ahead, aheadFor, fits): today's plan, with plan.demand,
     items: [{ skill, day (0 = today, less = overdue), min, next(): { after (days), min, next } | null }]   every review due in the week
     lessons: { skill: [{ id, title, full, href, items(): [item without a day] }] }                          what comes next in each skill
     base: { skill: the unchanging part of its demand },
     read(i), field(i, plan of the day before): the reading and the field practice of day i, as in plPlan's demand,
     fixed(i, state): school and assignment blocks of day i; state = { due(skill): { n, min }, left(skill): ids of lessons the day before had no window for }
     reviewsOf(skill, lesson id): the reviews a school lesson brings,
     bank: pages already read ahead,
     room: minutes each day from today has for the skills' reviews, school taken out (none: lessons are not checked),
     days: how far to look (a week); quick: one pass, moving no pages } */
function plWeek(src) {
  var S = src.S, n = src.days || PL_WEEK, reads = [], prio = plPriority(S, "polymath");
  for (var r = 0; r < n; r++) reads.push(prio > 0 ? src.read(r) : null);
  function run(ahead, forDay) {
    var S2 = Object.assign({}, S, { lastNew: Object.assign({}, S.lastNew), lastApply: Object.assign({}, S.lastApply) });
    var pool = src.items.filter(function (x) { return plPriority(S, x.skill) > 0; }), queue = {}, rows = [], carry = {}, prev = null;
    Object.keys(src.lessons).forEach(function (k) { queue[k] = src.lessons[k].slice(); });
    function due(skill, i) { return pool.filter(function (x) { return x.skill === skill && x.day <= i; }).sort(function (a, b) { return a.day - b.day; }); }
    function mins(list) { return list.reduce(function (a, x) { return a + x.min; }, 0); }
    function bring(skill, list, day) { list.forEach(function (x) { pool.push({ skill: skill, day: day, min: x.min, next: x.next }); }); }
    function fitsOn(i) {
      return plFits(function () { return pool.filter(function (x) { return src.base[x.skill] && !src.base[x.skill].word; }).map(function (x) { return { day: x.day - i, min: x.min, next: x.next, chain: plChain(x) }; }); }, src.room.slice(i),
        function (id) { var L = (queue[id] || [])[0]; return L && L.items ? L.brings || (L.brings = L.items()) : []; });
    }
    for (var i = 0; i < n; i++) {
      var key = plKeyAdd(src.key, i), wd = plKeyDate(key).getDay(), plan, fits = src.room ? fitsOn(i) : null;
      if (!i) plan = src.today(ahead[0], forDay[0], fits);
      else {
        var D = {};
        Object.keys(src.base).forEach(function (k) {
          var list = due(k, i), L = (queue[k] || [])[0];
          D[k] = Object.assign({}, src.base[k], { due: list.length, dueMin: mins(list), overdue: list.length ? Math.max(0, i - list[0].day) : 0,
            lesson: L ? { id: L.id, title: L.title, full: L.full, href: L.href } : null, reviewed: 0, learned: 0, applied: false });
        });
        if (D.polymath) {
          D.polymath.read = reads[i] ? Object.assign({ left: reads[i].goal, done: 0, ahead: ahead[i], aheadFor: forDay[i] }, reads[i]) : null;
          D.polymath.field = src.field(i, prev);
          if (reads[i] && reads[i].busy) { D.polymath.due = 0; D.polymath.dueMin = 0; }
        }
        plan = plPlan(S2, wd, D, {}, key, { today: src.key, fits: fits, fixed: src.fixed(i, { due: function (k) { var l = due(k, i); return { n: l.length, min: mins(l) }; }, left: function (k) { return carry[k] || []; } }) });
        plan.demand = D;
      }
      plNote(S2, key, plan.blocks.filter(plLive));
      carry = {};
      plan.blocks.forEach(function (b) {
        if (b.kind === "lesson" && b.school && (b.nofit || b.deferred) && !b.done) (carry[b.skill] = carry[b.skill] || []).push(b.id);
        if (!plLive(b) || b.nofit) return;
        if (b.kind === "review") {
          var list = due(b.skill, i), room = b.min + 2, all = mins(list) <= room;
          list.some(function (x, j) {
            if (!all && j && x.min > room) return true;
            room -= x.min; pool.splice(pool.indexOf(x), 1);
            var again = x.next && x.next(); if (again) bring(x.skill, [again], i + again.after);
          });
        } else if (b.kind === "lesson" && b.school) bring(b.skill, src.reviewsOf(b.skill, b.id), i + 1);
        else if (b.kind === "lesson" && (queue[b.skill] || []).length) {
          var L = queue[b.skill][0];
          if (b.min < L.full - 1) queue[b.skill][0] = Object.assign({}, L, { full: L.full - b.min });   /* started: the rest is for another day */
          else { queue[b.skill].shift(); bring(b.skill, L.items ? L.items() : [], i + 1); }
        }
      });
      var pages = (i ? 0 : (((plan.demand || {}).polymath || {}).read || {}).done || 0), idle = 0;
      plan.blocks.forEach(function (b) { if (b.kind === "read" && plLive(b)) pages += b.pages || 0; if (b.kind === "practice" && plLive(b)) idle += b.min; });
      var goal = reads[i] ? (prio > 1 ? reads[i].goal : Math.min(reads[i].goal, reads[i].keep)) : 0;
      if (fits) plan.fullOn = fits.full;
      rows.push({ i: i, key: key, wd: wd, plan: plan, goal: goal, pages: pages, short: Math.max(0, goal - pages), per: reads[i] ? reads[i].per : 0,
        spare: Math.max(0, plan.budget - plan.doneTotal - (plan.todo - plan.outside) + idle), waiting: mins(pool.filter(function (x) { return x.day <= i; })),
        behind: mins(pool.filter(function (x) { return x.day <= i && src.base[x.skill] && !src.base[x.skill].word; })) });   /* of those, the skills' own: what the backlog is */
      prev = plan;
    }
    /* pages read ahead cover later short days, never earlier ones */
    var bank = src.bank || 0;
    rows.forEach(function (x) { bank += Math.max(0, x.pages - x.goal); x.covered = Math.min(bank, x.short); bank -= x.covered; x.short -= x.covered; });
    return rows;
  }
  var none = reads.map(function () { return 0; }), rows = run(none, none.map(function () { return null; }));
  /* pages for the days still short, each from the earlier day with the most time to spare, at most one more goal a day */
  if (src.quick) return { rows: rows, ahead: none };
  var ahead = none.slice(), forDay = none.map(function () { return null; }), spare = rows.map(function (x) { return x.per && prio > 1 && !x.short ? Math.floor(x.spare / x.per + 1e-6) : 0; }), moved = 0;
  rows.forEach(function (x, j) {
    for (var need = x.short; need > 0; need--) {
      var best = -1;
      for (var i = 0; i < j; i++) if (spare[i] > 0 && ahead[i] < rows[i].goal && (best < 0 || spare[i] > spare[best])) best = i;
      if (best < 0) return;
      spare[best]--; ahead[best]++; moved++; if (!forDay[best]) forDay[best] = x.key;
    }
  });
  if (moved) rows = run(ahead, forDay);
  return { rows: rows, ahead: ahead };
}

/* the backlog: reviews due in the skills that today does not reach.
   { on, left (minutes after today), held: [skills whose lessons wait],
     caught: the first row with nothing left over that no new pile follows within the week after, or null } */
function plBacklog(W) {
  var r = W.rows[0], held = r.plan.held || [];
  return { on: held.length > 0 || r.behind >= 15, left: r.behind, held: held, caught: W.rows.filter(function (x, i) { return x.behind < 5 && W.rows.slice(i + 1, i + 7).every(function (y) { return y.behind <= PL_SIT + 8; }); })[0] || null };
}
/* the week in numbers */
function plWeekSum(W) {
  var t = { min: 0, limit: 0, outside: 0, pages: 0, goal: 0, short: 0, lessons: 0, over: [], start: 0, end: 0 };
  W.rows.forEach(function (x) {
    t.min += x.plan.doneTotal + x.plan.todo; t.outside += x.plan.outside; t.limit += x.plan.budget; t.pages += x.pages; t.goal += x.goal; t.short += x.short;
    t.lessons += x.plan.blocks.filter(function (b) { return b.kind === "lesson" && plLive(b) && !b.nofit; }).length;
    if (x.plan.over >= 5) t.over.push(x);
  });
  t.start = W.rows[0].waiting; t.end = W.rows[W.rows.length - 1].waiting;
  return t;
}
/* what does not fit, and what would make it fit: [{ bad, text }], nothing when the week holds it all.
   extra: { late: [{ name, n }] school lessons with no day before class, work: [{ name, min }] assignment time with no room } */
function plWeekNotes(W, extra) {
  var t = plWeekSum(W), out = [], day = function (x) { return x.i === 0 ? "Today" : x.i === 1 ? "Tomorrow" : PL_DAYS[x.wd]; };
  (extra && extra.late || []).forEach(function (l) { out.push({ bad: true, text: l.n + " " + l.name + (l.n === 1 ? " lesson has" : " lessons have") + " no day left before class. Do " + (l.n === 1 ? "it" : "them") + " first." }); });
  (extra && extra.work || []).forEach(function (w) { out.push({ bad: true, text: plHours(Math.round(w.min)) + " of " + w.name + " does not fit before it is due. Free some time, or lower its hours in Forecast." }); });
  if (t.over.length) out.push({ bad: true, text: t.over.map(function (x) { return day(x) + " is " + plHours(x.plan.over) + (/in season/.test(x.plan.why || "") ? " more than the day has free" : " over your limit"); }).join(", ") + ". Schoolwork always stays on, so everything else waits on " + (t.over.length === 1 ? "that day." : "those days.") });
  if (t.short > 0 && t.goal) {
    var per = W.rows.filter(function (x) { return x.per; })[0].per, fit = Math.max(1, Math.floor((t.goal - t.short) / W.rows.length));
    out.push({ bad: t.short > t.goal * 0.1, text: t.short + " of " + t.goal + " pages do not fit. About " + Math.max(5, Math.ceil(t.short * per / W.rows.length / 5) * 5) + " more minutes a day would hold them, or a goal of " + fit + (fit === 1 ? " page a day." : " pages a day.") });
  }
  if (t.end >= 15 && t.end > t.start + 10) out.push({ bad: true, text: "Reviews waiting grow from " + plHours(Math.round(t.start)) + " to " + plHours(Math.round(t.end)) + " by " + PL_DAYS[W.rows[W.rows.length - 1].wd] + ". " + (extra && extra.held ? "More study time, or pausing a skill, would stop that." : "Fewer new lessons a day would stop that.") });
  else if (t.start >= 15) out.push({ bad: false, text: "Reviews waiting go from " + plHours(Math.round(t.start)) + " tonight to " + plHours(Math.round(t.end)) + " by " + PL_DAYS[W.rows[W.rows.length - 1].wd] + "." });
  return out;
}

/* what one day's plan asks for, to compare with what was done. Homework and assignments are left out: nothing times them.
   A project session counts, because ticking it records its minutes */
function plAsk(plan) {
  var by = {}, p = 0, add = function (k, m) { if (m > 0) { by[k] = (by[k] || 0) + m; p += m; } };
  Object.keys(plan.done || {}).forEach(function (k) { if ((plan.demand || {})[k]) add(k, plan.done[k]); });
  plan.blocks.forEach(function (b) { if (plLive(b) && (b.kind === "project" || !plOutside(b))) add(b.skill, b.min); });
  Object.keys(by).forEach(function (k) { by[k] = Math.round(by[k]); });
  return { p: Math.round(p), by: by };
}
/* planned against done, by week (Sunday first), newest first, up to yesterday: today is not over yet.
   log: { day: { p, by } }, did(day): { track: minutes }. Days with no record are left out of both sides.
   { weeks: [{ start, days, plan, real, by: { track: [planned, done] } }], days: the last 14 on record, plan, real: their minutes } */
function plReview(log, did, today, max) {
  var weeks = {}, all = Object.keys(log || {}).filter(function (k) { return k < today && log[k] && log[k].p >= 0; }).sort(), last = { days: 0, plan: 0, real: 0 };
  all.forEach(function (k, i) {
    var start = plKeyAdd(k, -plKeyDate(k).getDay()), w = weeks[start] || (weeks[start] = { start: start, days: 0, plan: 0, real: 0, by: {} }), d = did(k), real = 0;
    Object.keys(log[k].by || {}).forEach(function (t) { (w.by[t] = w.by[t] || [0, 0])[0] += log[k].by[t]; });
    Object.keys(d).forEach(function (t) { if (!(d[t] > 0)) return; real += d[t]; (w.by[t] = w.by[t] || [0, 0])[1] += d[t]; });
    w.days++; w.plan += log[k].p; w.real += real;
    if (i >= all.length - 14) { last.days++; last.plan += log[k].p; last.real += real; }
  });
  last.weeks = Object.keys(weeks).sort().reverse().slice(0, max || 6).map(function (k) { return weeks[k]; });
  return last;
}
/* what to change when the two keep missing each other: needs a week on record. cap: the study limit now. null when they agree */
function plReviewNote(R, cap) {
  if (R.days < 7 || R.plan < 60) return null;
  var r = R.real / R.plan, a = R.plan / R.days, b = R.real / R.days, to = Math.max(15, Math.round(cap * r / 5) * 5);
  if (r >= 0.8 && r <= 1.2) return "The plan and your days agree.";
  var limit = a >= cap * 0.6 && cap && to !== cap ? " A study limit of " + to + " min would plan for the days you have." : "";
  return "A day plans about " + plHours(Math.round(a)) + " and holds about " + plHours(Math.round(b)) + "." + limit;
}

if (typeof module !== "undefined") module.exports = { PL_WEEK: PL_WEEK, plQuota: plQuota, plSpread: plSpread, plFits: plFits, plPile: plPile, plWeek: plWeek, plBacklog: plBacklog, plWeekSum: plWeekSum, plWeekNotes: plWeekNotes, plAsk: plAsk, plReview: plReview, plReviewNote: plReviewNote };
