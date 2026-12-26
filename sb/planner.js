/* ============================================================
   PLANNER: the learning calendar
   Takes your week (classes, hockey, anything fixed), a daily
   study cap, and what each skill needs today (reviews due, the
   next lesson, a practice session), and lays out a day that fits
   the free windows without overloading you.
   The order inside a day follows the evidence on learning:
     1. reviews first: retrieval on the due day is what makes a
        skill permanent, and it is cheapest while you are fresh
     2. new material capped: at most a couple of new lessons a
        day across every skill, never two in one skill, because
        new items are what overload the schedule a week later
     3. interleaving: the skills alternate rather than stack
     4. an applied session (a game, a conversation) to turn
        knowledge into use, once the reviews are done
     5. sleep first: the evening stops a wind-down before bed, bed is a
        full night before the morning, and a late game moves the next
        day's start. A short night, a game or a trip makes a small day
   Reading (Polymath) shares the same budget: its daily minimum is
   always kept, the rest of the goal takes the room its priority
   gives it, and what is left over goes back to it.
   The plan is always what is LEFT of the day: work already done
   comes off the budget and off its own block, and a block only
   stays on today if a free window still holds it.
   The budget follows the day: a share of the free time left after
   classes, hockey and everything else on the calendar, and after
   the work for assignments and exams coming due, never more than
   the cap.
   Pure functions: the Calendar screen calls them, the tests call
   them with hand-made weeks.
   ============================================================ */

var PL_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
var PL_DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var PL_KINDS = { class: "Class", hockey: "Hockey", game: "Game or travel", work: "Work", other: "Busy" };
/* every track the planner knows, with its starting priority (3 focus, 2 normal, 1 light, 0 paused);
   a track missing from a saved priority map counts as 2, the same as the settings page shows it */
var PL_TRACKS = [["poker", 2], ["chess", 2], ["sv", 3], ["he", 3], ["es", 3], ["polymath", 2], ["quant", 1], ["s63", 2]];
var PL_PRIORITY_DEFAULT = 2;

function plDefault() {
  var pr = {};
  PL_TRACKS.forEach(function (t) { pr[t[0]] = t[1]; });
  return {
    cap: 60, hockeyCap: 40, heavyCap: 45,   /* minutes a day at most: any day, a hockey day, a day with 5+ busy hours */
    season: false,                           /* in season: no daily limit, the day is its free time */
    share: 15,                               /* percent of the day's free time (after assignments) the skills may take */
    minBlock: 8, buffer: 15,                 /* smallest study block; minutes lost around every commitment */
    wake: "07:00", sleep: "23:00",           /* up by, and the latest bedtime */
    rest: 8.5, wind: 45, recover: 45,        /* hours of sleep a night (0 turns it off); minutes before bed, and after training, with nothing planned */
    gameCap: 25,                             /* minutes on a game or travel day */
    gap: 5,                                  /* a break between one block and the next */
    newPerDay: 2, applyMin: 15,
    hold: true,                              /* new lessons wait while any skill's reviews are piled up */
    week: { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] },
    priority: pr,
    lastNew: {}, lastApply: {},
    big: null,                               /* the day of the week that takes the most, 0 (Sunday) to 6 */
    projects: [],                            /* work with a weekly goal and no deadline of its own: [{ id, n, h (hours a week), from, to }] */
    dueEst: {}, dueDone: {}                  /* per deadline id: minutes of work it needs (when changed), finished */
  };
}
function plPriority(S, id) { var p = S && S.priority ? S.priority[id] : null; return p == null ? PL_PRIORITY_DEFAULT : (+p || 0); }

function plMins(hhmm) { var p = String(hhmm || "0:0").split(":"); return (+p[0]) * 60 + (+p[1] || 0); }
function plFmt(m) {
  m = ((m % 1440) + 1440) % 1440;
  var h = Math.floor(m / 60), mm = m % 60, ap = h < 12 ? "am" : "pm", h12 = h % 12 || 12;
  return h12 + (mm ? ":" + (mm < 10 ? "0" : "") + mm : "") + ap;
}
function plFmt24(m) { var h = Math.floor(m / 60), mm = m % 60; return (h < 10 ? "0" : "") + h + ":" + (mm < 10 ? "0" : "") + mm; }

/* early mornings run between two dates: S.early = { from, to, wake }, day keys, both included, either left blank for no limit.
   Outside them the day starts at `wake` at the earliest, and hockey before that hour (practice, lift, film; not a game or a trip) is not on.
   Without S.early, or without a day, every week is the same */
var PL_EARLY = { from: "2027-01-04", to: "2027-02-13", wake: "07:00" };   /* the first practice after the break to the last scheduled game */
function plEarlyOff(S, dk) { var e = S.early; return !!(e && dk && (e.from && dk < e.from || e.to && dk > e.to)); }
function plWake(S, dk) { var w = plMins(S.wake); return plEarlyOff(S, dk) ? Math.max(w, plMins(S.early.wake || PL_EARLY.wake)) : w; }
function plEarlyKeep(S, dk) {
  if (!plEarlyOff(S, dk)) return function () { return true; };
  var from = plMins(S.early.wake || PL_EARLY.wake);
  return function (b) { return b.f >= from || plIsGame(b) || !(b.k === "hockey" || b.k === "other" && /\b(practice|lift|film|skate|hockey)\b/i.test(b.n)); };
}

/* the calendars the plan works around: the imported ones, and the linked ones the hub adds (sb/feeds.js) */
var plFeeds = null;
function plCals(S) { return plFeeds ? plFeeds(S.cals || []) : S.cals || []; }
/* events from those calendars (sb/ics.js) on a given day; none without a day or without calendars */
function plImported(S, dk) {
  if (!dk || !plCals(S).length) return [];
  var day = typeof icsDay === "function" ? icsDay : typeof require === "function" ? require("./ics.js").icsDay : null;
  return day ? day(plCals(S), dk).filter(plEarlyKeep(S, dk)) : [];
}
/* the fixed blocks of a weekday as minutes, unsorted. A block whose end is before its start crosses
   midnight (22:00-02:00): it is kept whole with t past 1440 and flagged, so callers can split it.
   With a day key, early hockey is left out when early mornings are off that day. */
function plBusyRaw(S, wd, dk) {
  return ((S.week && S.week[wd]) || []).map(function (b) {
    var f = plMins(b.f), t = plMins(b.t), cross = t < f;
    return { n: b.n || PL_KINDS[b.k] || "Busy", k: b.k || "other", f: f, t: cross ? t + 1440 : t, cross: cross };
  }).filter(function (b) { return b.t > b.f; }).filter(plEarlyKeep(S, dk));
}
/* the fixed blocks of a weekday, sorted, clipped to the day: a midnight-crossing block is
   both its evening part (until 24:00) and its early-morning part (from 00:00).
   With a day key ("2026-10-07") also that date's imported events (already clipped to the day). */
function plBusy(S, wd, dk) {
  var out = [];
  plBusyRaw(S, wd, dk).forEach(function (b) {
    if (!b.cross) { out.push({ n: b.n, k: b.k, f: b.f, t: b.t }); return; }
    out.push({ n: b.n, k: b.k, f: b.f, t: 1440 });
    if (b.t > 1440) out.push({ n: b.n, k: b.k, f: 0, t: b.t - 1440 });
  });
  plImported(S, dk).forEach(function (b) { if (b.t > b.f) out.push({ n: b.n, k: b.k, f: b.f, t: b.t, cal: b.cal }); });
  return out.sort(function (a, b) { return a.f - b.f; });
}
function plHas(S, wd, kind, dk) { return plBusy(S, wd, dk).some(function (b) { return b.k === kind; }); }
/* busy minutes, counting overlaps once (a class in the week and the same class imported) */
function plBusyMinutes(S, wd, dk) {
  var tot = 0, end = -1;
  plBusy(S, wd, dk).forEach(function (b) { if (b.t > end) { tot += b.t - Math.max(b.f, end); end = b.t; } });
  return tot;
}

/* the sleep cutoff as minutes after the start of the day: one at or before the wake time ("00:30") is after midnight */
function plSleepMins(S) { var wake = plMins(S.wake), sleep = plMins(S.sleep); return sleep <= wake ? sleep + 1440 : sleep; }

/* a game or a trip: marked as one, or named as one */
function plIsGame(b) {
  return b.k === "game" || b.k === "hockey" && /@|\b(game|vs|versus|tournament|playoffs?|scrimmage|away)\b/i.test(b.n) || b.k !== "class" && b.k !== "work" && /\b(travel|team bus|bus (to|from|leaves|departs)|flight|road trip|away game)\b/i.test(b.n);
}
function plGameDay(S, wd, dk) { return plBusy(S, wd, dk).some(plIsGame); }
/* the night before a day and the night after it.
   Up at the usual time, or PL_UP before an earlier commitment. In bed a full night before that, never later than the latest bedtime.
   A commitment that ends late moves bed, and with it the next morning, unless something is on that morning: then the night is short.
   { start: nothing planned before, bed, end: nothing planned after, short: hours missing from the night before (0 = a full one), late: that night ran late } */
var PL_UP = 45;
function plNight(S, wd, dk) {
  var wake = plWake(S, dk), latest = plSleepMins(S), need = (S.rest == null ? 8.5 : +S.rest || 0) * 60, wind = S.wind == null ? 45 : Math.max(0, +S.wind || 0);
  if (!need) return { start: wake, bed: latest, end: latest, short: 0, late: false };
  function list(o) { return plBusy(S, (wd + o + 7) % 7, dk ? plKeyAdd(dk, o) : null); }
  function first(L) { return L.reduce(function (a, b) { return b.f >= 180 ? Math.min(a, b.f) : a; }, Infinity); }
  function up(L, o) { return Math.min(plWake(S, dk ? plKeyAdd(dk, o) : null), first(L) - PL_UP); }
  function last(o, L, next) {   /* when the evening's last commitment ends, past midnight if it does */
    var t = L.reduce(function (a, b) { return b.f >= 180 ? Math.max(a, b.t) : a; }, 0);
    plBusyRaw(S, (wd + o + 7) % 7, dk ? plKeyAdd(dk, o) : null).forEach(function (b) { t = Math.max(t, b.t); });
    if (t >= 1440) plImported(S, dk ? plKeyAdd(dk, o + 1) : null).forEach(function (b) { if (b.f === 0) t = Math.max(t, 1440 + b.t); });
    return t;
  }
  function bedOn(next, o) { return Math.min(latest, up(next, o) + 1440 - need); }
  var A = list(-1), D = list(0), N = list(1), planned = bedOn(D, 0), went = Math.max(planned, last(-1, A) + (S.buffer || 0) + wind) - 1440;
  var must = first(D) - PL_UP, full = went + need, start = Math.max(wake, Math.min(full, Math.max(wake, must)));
  var short = full - Math.min(Math.max(full, up(D, 0)), must), bed = bedOn(N, 1);
  return { start: Math.round(start), bed: Math.round(bed), end: Math.round(bed - wind), short: short >= 30 ? Math.round(short / 6) / 10 : 0, late: went + 1440 > planned };
}

/* free windows between getting up and winding down, with a buffer around every commitment and longer after training.
   Minutes run past 1440 when the cutoff is after midnight; plFmt wraps them. */
function plFree(S, wd, dk) {
  var nt = plNight(S, wd, dk), wake = nt.start, sleep = nt.end, buf = S.buffer || 0;
  var busy = [];
  function after(b) { return b.k === "hockey" || b.k === "game" ? Math.max(buf, S.rest === 0 ? 0 : S.recover == null ? 45 : +S.recover || 0) : buf; }
  plBusyRaw(S, wd, dk).forEach(function (b) {
    busy.push({ f: b.f, t: b.t, a: after(b) });                                  /* whole, running past midnight if it does */
    if (b.cross && b.t > 1440) busy.push({ f: 0, t: b.t - 1440, a: after(b) });  /* and its early-morning part on this day */
  });
  plImported(S, dk).forEach(function (b) { busy.push({ f: b.f, t: b.t, a: after(b) }); });
  busy.sort(function (a, b) { return a.f - b.f; });
  var out = [], cur = wake;
  busy.forEach(function (b) {
    var f = Math.max(wake, b.f - buf), t = Math.min(sleep, b.t + b.a);
    if (f > cur) out.push({ f: cur, t: f });
    if (t > cur) cur = t;
  });
  if (sleep > cur) out.push({ f: cur, t: sleep });
  /* up early for training: the time before it is for getting there, not for study */
  var one = plBusy(S, wd, dk).filter(function (b) { return b.t > wake; })[0];
  if (one && (one.k === "hockey" || one.k === "game") && one.f >= wake && one.f - wake <= 120) out = out.filter(function (w) { return w.f >= one.f; });
  return out.filter(function (w) { return w.t - w.f >= (S.minBlock || 8); });
}
function plFreeMinutes(S, wd, dk) { return plFree(S, wd, dk).reduce(function (a, w) { return a + (w.t - w.f); }, 0); }

/* deadlines from imported calendars (sb/ics.js), n days from a day key */
function plDeadlines(S, from, days) {
  if (!from || !plCals(S).length) return [];
  var due = typeof icsDue === "function" ? icsDue : typeof require === "function" ? require("./ics.js").icsDue : null;
  return due ? due(plCals(S), from, days) : [];
}
function plKeyDate(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
function plKeyAdd(k, n) { var d = plKeyDate(k); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + (d.getMonth() < 9 ? "0" : "") + (d.getMonth() + 1) + "-" + (d.getDate() < 10 ? "0" : "") + d.getDate(); }
/* every open deadline within reach and the days its work is spread over, from today:
   from its lead (a week for an exam or a paper, four days for homework) up to the day before it is due,
   or the day itself when it is due in the afternoon or evening (or all day). Each day takes a share
   in proportion to its free time, so a packed day carries less of it.
   plDueWorked: { deadlineId: { day: minutes ticked } }, set by the hub. What earlier days did comes off the estimate, so the work
   is asked for once; today's own ticks do not, so today's share stays put. est: all of it, done: before today */
var plDueWorked = {};
function plDueAll(S, today) {
  var out = [], est = S.dueEst || {}, done = S.dueDone || {};
  plDeadlines(S, today, 22).forEach(function (d) {
    if (done[d.id]) return;
    var mins = est[d.id] != null ? +est[d.id] : d.est;
    var last = d.ad || d.min >= 720 ? d.key : plKeyAdd(d.key, -1);
    var first = plKeyAdd(d.key, -d.lead); if (first < today) first = today;
    var did = plDueWorked[d.id] || {}, before = 0; Object.keys(did).forEach(function (k) { if (k < today) before += did[k]; });
    var need = Math.max(0, mins - before);
    if (last < first || mins <= 0) return;   /* with its hours done it stays on the list, asking for nothing, until it is marked finished */
    var days = [], tot = 0;
    for (var k = first; k <= last; k = plKeyAdd(k, 1)) { var f = plFreeMinutes(S, plKeyDate(k).getDay(), k); days.push({ key: k, free: f }); tot += f; }
    var left = need;
    days.forEach(function (x, i) {
      var m = i === days.length - 1 ? left : Math.min(left, Math.round(need * (tot ? x.free / tot : 1 / days.length) / 5) * 5);
      x.min = Math.max(0, Math.min(m, x.free)); left -= x.min;
    });
    out.push({ id: d.id, n: d.n, cal: d.cal, key: d.key, min: d.min, ad: d.ad, type: d.type, est: mins, done: before, days: days });
  });
  return out;
}
/* the assignment work that falls on one day: [{ id, n, cal, key, min (today's share), due (its due time), est, left (days) }] */
function plDueWork(S, dk, today) {
  if (!dk || !plCals(S).length) return [];
  today = today || dk;
  if (dk < today) return [];
  var out = [];
  plDueAll(S, today).forEach(function (d) {
    d.days.forEach(function (x, i) { if (x.key === dk && x.min > 0) out.push({ id: d.id, n: d.n, cal: d.cal, key: d.key, due: d.min, ad: d.ad, type: d.type, est: d.est, done: d.done, min: x.min, left: d.days.length - i }); });
  });
  return out;
}

/* a project with a weekly goal: S.projects = [{ id, n, h (hours a week), from, to }].
   A week runs Sunday to Saturday. What is left of its goal goes into a few long sessions on the days with the most free time,
   the big day first and with a double share, never on a game or travel day, and never over PL_PROJ_SHARE of a day. A missed session moves to the days left.
   plWorked: { projectId: { day: minutes ticked } }, set by the hub. Today's own ticks do not shrink today's session, so it stays put.
   from: the first day that can still hold work (the real today). [{ id, n, min, goal, done, days: { day: min }, short }] for the week of dk */
var plWorked = {};
var plExtra = [];   /* projects worked out from something else (the Series 63 hours, sb/s63.js), set by the hub and never saved. They take what the saved ones leave */
/* the day of the week that takes the most: S.big = 0 to 6, or null for none. It gets the longest project session, school lessons
   that could go on any day, one more new lesson and half a goal more reading. Its night is as protected as any other */
function plBig(S, wd) { return S.big != null && S.big !== "" && +S.big === wd; }
var PL_PROJ_MIN = 45, PL_PROJ_LEAST = 20, PL_PROJ_SIT = 90, PL_PROJ_MAX = 180, PL_PROJ_SHARE = 0.6;
function plProjectWeek(S, dk, today) {
  var P = (S.projects || []).concat(plExtra);
  if (!dk || !P.length) return [];
  var sun = plKeyAdd(dk, -plKeyDate(dk).getDay()), week = [], room = null, k, i;
  for (i = 0; i < 7; i++) week.push(plKeyAdd(sun, i));
  today = today || dk;
  function share(k) { return plBig(S, plKeyDate(k).getDay()) ? 2 : 1; }
  function sum(ks) { return ks.reduce(function (a, k) { return a + share(k); }, 0); }
  return P.filter(function (p) { return p.h > 0; }).map(function (p) {
    var on = week.filter(function (k) { return (!p.from || k >= p.from) && (!p.to || k <= p.to); }), did = plWorked[p.id] || {}, before = 0, all = 0;
    if (!on.length) return null;
    week.forEach(function (k) { var m = did[k] || 0; all += m; if (k < today) before += m; });
    var goal = Math.round(p.h * 60 * on.length / 7 / 5) * 5, need = goal - before, out = { id: p.id, n: p.n, goal: goal, done: all, days: {}, short: 0 };
    if (need < 15) return out;
    if (!room) {
      var due = {}; plDueAll(S, today).forEach(function (d) { d.days.forEach(function (x) { due[x.key] = (due[x.key] || 0) + x.min; }); });
      room = {};
      week.forEach(function (k) {
        var wd = plKeyDate(k).getDay(), low = plReady[k] != null && plReady[k] < 34, wins = k < today || low || plGameDay(S, wd, k) ? [] : plFree(S, wd, k);
        var free = wins.reduce(function (a, w) { return a + w.t - w.f; }, 0) - (due[k] || 0), long = wins.reduce(function (a, w) { return Math.max(a, w.t - w.f); }, 0);
        room[k] = { free: free, cap: Math.floor(Math.max(0, Math.min(PL_PROJ_MAX, free * PL_PROJ_SHARE, long)) / 5) * 5 };
      });
    }
    var best = on.filter(function (k) { return room[k].cap >= Math.min(PL_PROJ_MIN, need); }).sort(function (a, b) { return share(b) - share(a) || room[b].free - room[a].free || (a < b ? -1 : 1); });
    for (var n = 1; n <= best.length; n++) {
      if (n < best.length && sum(best.slice(0, n)) < Math.round(need / PL_PROJ_SIT)) continue;
      var left = need, days = {}, pick = best.slice(0, n).sort(function (a, b) { return room[a].cap - room[b].cap; });
      pick.forEach(function (k, j) { var m = Math.min(room[k].cap, left, Math.ceil(left * share(k) / sum(pick.slice(j)) / 5) * 5); days[k] = m; left -= m; });
      out.days = days; out.short = left;
      if (left < 5) break;
    }
    if (!best.length) out.short = need;
    Object.keys(out.days).forEach(function (k) { room[k].cap -= out.days[k]; room[k].free -= out.days[k]; });
    return out;
  }).filter(Boolean);
}
/* the project sessions of one day: [{ id, n, min, goal, done }] */
function plProjectWork(S, dk, today) {
  if (!dk || today && dk < today) return [];
  return plProjectWeek(S, dk, today || dk).filter(function (p) { return p.days[dk] > 0; }).map(function (p) { return { id: p.id, n: p.n, min: p.days[dk], goal: p.goal, done: p.done }; });
}

/* how much study the day can take: a share of the free time left after assignment work, never more than the cap,
   lowered on a hockey day or a heavy day. today: the real today, so later days' assignment work is spread from it.
   more: other reserved work that day (homework from a school course) */
var plReady = {};   /* { day: recovery score }, set by the hub from this device alone */
function plBudget(S, wd, dk, today, more) {
  var cap = S.cap || 60, why = "";
  var light = plGameDay(S, wd, dk), night = plNight(S, wd, dk);
  if (light) { cap = Math.min(cap, S.gameCap == null ? 25 : S.gameCap); why = "game or travel day"; }
  else if (plHas(S, wd, "hockey", dk)) { cap = Math.min(cap, S.hockeyCap || cap); why = "hockey day"; }
  else if (plBusyMinutes(S, wd, dk) >= 300) { cap = Math.min(cap, S.heavyCap || cap); why = "heavy day"; }
  /* a recovery score for the day (WHOOP's 0 to 100, bands as WHOOP draws them): red makes a small day, green outranks a night that only looked short */
  var ready = dk && plReady[dk];
  if (ready != null && ready < 34) { light = true; cap = Math.min(cap, S.gameCap == null ? 25 : S.gameCap); why = (why ? why + ", " : "") + "low recovery"; }
  else if (night.short && !(ready >= 67)) { cap = Math.min(cap, S.hockeyCap || cap); why = (why ? why + ", " : "") + "short night"; }
  var free = plFreeMinutes(S, wd, dk), due = plDueWork(S, dk, today).reduce(function (a, d) { return a + d.min; }, more || 0), proj = plProjectWork(S, dk, today).reduce(function (a, p) { return a + p.min; }, 0), avail = Math.max(0, free - due - proj);
  var share = S.share == null ? 15 : +S.share;
  if (S.season) { cap = avail; why = [light ? (plGameDay(S, wd, dk) ? "game or travel day" : "low recovery") : "", "in season"].filter(Boolean).join(", "); }
  else if (share > 0) {
    var dyn = Math.round(avail * share / 100 / 5) * 5;
    if (dyn < cap) { cap = dyn; why = (why ? why + ", " : "") + (due || proj ? [due ? Math.round(due) + " min of assignments" : "", proj ? proj + " min of project work" : ""].filter(Boolean).join(", ") : "busy day") + ": " + share + "% of " + plHours(avail) + " free"; }
  }
  if (avail < cap) { cap = avail; why = why ? why + ", little free time" : "little free time"; }
  return { minutes: Math.max(0, cap), why: why, free: free, due: due, project: proj, light: light, night: night };
}
function plHours(m) { return m >= 60 ? (Math.round(m / 6) / 10) + " h" : m + " min"; }

/* put blocks into the free windows: each takes the earliest window that holds it whole, with a break after it.
   Sets b.at, or null when no window is left for it. from: minutes into the day, nothing goes before it */
function plPlace(S, wins, blocks, from) {
  var gap = S.gap == null ? 5 : Math.max(0, +S.gap || 0);
  var room = wins.map(function (w) { return { f: Math.max(w.f, from || 0), t: w.t }; }).filter(function (w) { return w.t > w.f; });
  function put(b) {
    b.at = null;
    for (var i = 0; i < room.length; i++) if (room[i].t - room[i].f >= b.min) { b.at = { f: room[i].f, t: room[i].f + b.min }; room[i].f = b.at.t + gap; return true; }
    return false;
  }
  blocks.forEach(function (b) {
    if (b.deferred || b.done) { b.at = null; return; }
    if (put(b)) return;
    /* a sitting of reading or reviews can be shorter: as much as the longest window left holds */
    var most = room.reduce(function (a, w) { return Math.max(a, w.t - w.f); }, 0);
    if (b.shrink && b.shrink(most)) put(b);
  });
}
/* Lay out what is left of one day.
   demand: { skillId: { name, due, dueMin, overdue (days), lesson: {id, title, min (reading) or full (everything), href} | null,
                        drill: {href, label} | null, apply: {href, label, min} | null, level,
                        reviewed: minutes of reviews done today, learned: lessons passed today, mixed: reviewed counts other work too, applied: an applied session done today,
                        read:  { left, keep, goal, done (pages), per (minutes a page), title, href,         reading (Polymath)
                                 ahead, aheadFor, bank }                                    pages to read ahead if there is room, the short day they are for, pages ahead already
                        field: { left (minutes), by: [skills whose study counts toward it], label, href } } }
   done: { skillId: minutes already studied today }  (they come off the budget)
   dayKey: "2026-10-06" (for the rotation memory in S.lastNew / S.lastApply, and that date's imported events)
   opts: { fixed: blocks that are on the day whatever the budget says (school, assignments; one marked soft only takes room that is left), spent: minutes of school work done today,
           from: minutes into the day it is now, marked: function (block), today: the real today when dayKey is a later day,
           fits: { ok(skill), take(skill) } whether the weeks ahead can hold the reviews its next lesson brings (sb/week.js) } */
var PL_SIT = 25;   /* minutes of reviews in one skill in one day; the rest of a backlog waits */
/* reviews in this skill have piled up: more than today's sitting can finish, counting what it has done already.
   A few minutes over is not a pile. Recall questions (word) bring no lessons, so they never hold anything.
   mixed: its minutes today are not all reviews, so they count for one sitting at most */
function plHeld(S, D, small) {
  if (S.hold === false || D.word || D.school || !(D.due > 0)) return false;
  var sat = D.reviewed || 0;
  return (D.dueMin || D.due * 0.5) + (D.mixed ? Math.min(PL_SIT, sat) : sat) > PL_SIT + small;
}
var PL_LIGHT = 12;  /* the sitting on a game or travel day */
function plOutside(b) { return b.kind === "homework" || b.kind === "assignment" || b.kind === "project" || b.kind === "step"; }   /* reserved on top of the budget */
function plPlan(S, wd, demand, done, dayKey, opts) {
  demand = demand || {}; done = done || {}; opts = opts || {};
  var fixed = opts.fixed || [], marked = opts.marked || function () { return false; };
  fixed.forEach(function (b) { if (!b.done && marked(b)) b.done = b.marked = true; });
  function live(b) { return !b.deferred && !b.done; }
  function sum(list) { return list.reduce(function (a, b) { return a + b.min; }, 0); }
  var B = plBudget(S, wd, dayKey, opts.today, sum(fixed.filter(function (b) { return (b.kind === "homework" || b.kind === "step") && !b.done; }))), budget = B.minutes, small = S.minBlock || 8;
  /* extra practice in a course below its grade (soft): half of what school and today's study leave of the limit at most, none on a game or travel day */
  var firm = (opts.spent || 0) + sum(fixed.filter(function (b) { return !plOutside(b) && (b.marked || live(b) && !b.soft); })) + Object.keys(done).reduce(function (a, id) { return a + (demand[id] && plPriority(S, id) > 0 ? done[id] || 0 : 0); }, 0);
  /* the windows go to what has a date first, then school, then project hours, which can move to another day of the week, then the extras */
  var turn = function (b) { return b.soft ? 4 : b.kind === "step" ? 3 : b.kind === "project" ? 2 : b.kind === "assignment" ? 0 : 1; };
  fixed = fixed.map(function (b, i) { return [b, i]; }).sort(function (x, y) { return turn(x[0]) - turn(y[0]) || x[1] - y[1]; }).map(function (x) { return x[0]; });
  /* a project session takes what the longest window left holds; the rest of its hours go to the days after */
  fixed.forEach(function (b) { if (b.kind === "project") b.shrink = function (most) { if (most < PL_PROJ_LEAST) return false; b.min = Math.floor(most / 5) * 5; return true; }; });
  fixed.forEach(function (b) {
    if (!b.soft || !live(b)) return;
    var m = Math.min(b.min, Math.floor((budget - firm) / 2));
    if (B.light || m < small) { b.deferred = true; b.why = B.light ? "Not on a light day." : "The day is full without it."; } else { b.min = m; firm += m; }
  });
  /* a block ticked by hand still took its time; one finished in the app is already in the minutes done */
  var taken = (opts.spent || 0) + sum(fixed.filter(function (b) { return !plOutside(b) && (live(b) || b.marked); }));
  var pr = function (id) { return plPriority(S, id); };   /* a track missing from the map is normal (2), not paused */
  var ids = Object.keys(demand).filter(function (id) { return pr(id) > 0; });
  var used = 0, blocks = [], waiting = 0, mine = Math.max(0, budget - taken), reserve = Math.round(mine * 0.1);
  var doneTotal = Object.keys(done).filter(function (id) { return demand[id]; }).reduce(function (a, id) { return a + (done[id] || 0); }, 0);
  var left = Math.max(0, mine - doneTotal);
  function add(b) { blocks.push(b); if (live(b)) used += b.min; return b; }

  /* reading: the pages that keep the habit are held back before anything else is handed out */
  var rid = ids.filter(function (id) { return demand[id].read; })[0], R = rid ? demand[rid].read : null;
  function readMin(p) { return p ? Math.max(1, Math.round(p * R.per)) : 0; }
  function pagesIn(m) { return Math.max(0, Math.floor(m / R.per + 1e-6)); }
  var hold = R ? readMin(R.keep) : 0;

  /* 1. reviews, most pressing first: how overdue (in days, capped at 5), then priority, then how many are due.
        Overdue first because every extra day past the due date lowers the chance the item is still there;
        the README promises this order. */
  var rev = ids.filter(function (id) { return demand[id].due > 0; }).sort(function (a, b) {
    var A = demand[a], Bb = demand[b];
    var oa = Math.min(5, A.overdue || 0), ob = Math.min(5, Bb.overdue || 0);
    if (ob !== oa) return ob - oa;
    if (pr(b) !== pr(a)) return pr(b) - pr(a);
    return (Bb.due || 0) - (A.due || 0);
  });
  var held = ids.filter(function (id) { return plHeld(S, demand[id], small); }), firstSit = {};
  rev.forEach(function (id) {
    var D = demand[id], what = D.word || "review", low = D.word ? 1 : small, total = Math.max(low, Math.round(D.dueMin || D.due * 0.5)), sat = Math.round(D.reviewed || 0), sit = (B.light ? PL_LIGHT : PL_SIT) - sat, room = left - hold - used;
    var href = D.drill ? D.drill.href : D.dueHref || "", many = D.due + " " + what + (D.due === 1 ? "" : "s");
    if (sat && sit < small) { waiting += total; firstSit[id] = 0; add({ skill: id, kind: "review", min: sat, label: many + " left", href: href, done: true, why: "Today's sitting is done. The rest take about " + plHours(total) + ", and they stick better spread over days." }); return; }
    var m = Math.min(sit, total);
    if (m > room && room >= low) m = Math.floor(room);
    var b = { skill: id, kind: "review", min: m, href: href, total: total };
    var name = function () { b.label = many + " due" + (total > b.min + 2 ? " · about " + plHours(total) + " in all" : ""); };   /* a block is one sitting; the label owns up to the rest */
    b.shrink = function (most) { if (most < low) return false; b.min = Math.floor(most); name(); return true; };
    if (m > room) { b.deferred = true; b.why = "Over today's budget: tomorrow it costs about the same, so it waits rather than crowding today."; }
    else b.why = D.overdue >= 1 ? "Overdue by " + Math.round(D.overdue) + (D.overdue >= 2 ? " days" : " day") + ": every extra day lowers the chance you still have it." : "Due today: a review on its due day is what moves a skill up.";
    name(); add(b); if (!b.deferred && b.min >= Math.min(sit, total)) firstSit[id] = b.min;
  });

  /* 2. reading: the whole goal first at priority 3, half of the room at 2, the minimum at 1. Lessons may push it back down */
  var rb = null, pages = 0;
  if (R && R.left > 0) {
    var free = Math.max(0, left - used), rp = pr(rid);
    pages = Math.min(R.left, Math.max(R.keep, rp >= 3 && !B.light ? pagesIn(free) : rp === 1 || B.light ? 0 : pagesIn(free / 2)));
  }
  function readUsed() { return R ? readMin(pages) : 0; }

  /* 3. new lessons: a couple a day at most, one per skill. What was picked this morning stays picked; then priority, then who waited longest */
  var newCands = ids.filter(function (id) { return held.indexOf(id) >= 0 || demand[id].lesson && !demand[id].pause && !demand[id].learned; }).sort(function (a, b) {
    var la = (S.lastNew && S.lastNew[a]) || "", lb = (S.lastNew && S.lastNew[b]) || "";
    if ((la === dayKey) !== (lb === dayKey)) return la === dayKey ? -1 : 1;
    if (pr(a) !== pr(b)) return pr(b) - pr(a);
    return la < lb ? -1 : la > lb ? 1 : 0;
  });
  var newN = ids.reduce(function (a, id) { return a + (demand[id].learned || 0); }, 0), maxNew = (S.newPerDay == null ? 2 : +S.newPerDay) + (+S.newPerDay !== 0 && plBig(S, wd) ? 1 : 0), slots = newN, full = [];
  /* the week after a pile is cleared starts again with one lesson a day */
  if (S.hold !== false && S.lastHold && S.lastHold < dayKey && plKeyAdd(S.lastHold, 7) >= dayKey) maxNew = Math.min(maxNew, 1);
  newCands.forEach(function (id) {
    if (B.light) return;   /* nothing new on a game or travel day */
    if (held.indexOf(id) >= 0) {   /* its lesson waits, and the lesson's place goes to a second sitting of its reviews, later in the day */
      if (slots >= Math.max(1, maxNew) || firstSit[id] == null) return;
      var H = demand[id], sat = Math.round(H.reviewed || 0), rest = Math.round(H.dueMin || H.due * 0.5) - firstSit[id], cap = firstSit[id] ? PL_SIT : 2 * PL_SIT - sat;
      if (cap < small) { slots++; return; }   /* had both already */
      var again = Math.min(cap, rest, Math.floor(left - reserve - used - readUsed()));
      if (again < small) return;
      slots++;
      add({ skill: id, kind: "review", again: true, min: again, href: H.drill ? H.drill.href : "", label: "Second sitting of reviews", shrink: function (most) { if (most < small) return false; this.min = Math.floor(most); return true; },
        why: "In place of a new lesson, until a day's sitting is enough to finish what is due." });
      return;
    }
    if (held.length || slots >= maxNew) return;   /* one pile holds every skill's lessons: a lesson anywhere brings an hour or so of reviews later, to the same days */
    if (opts.fits && S.hold !== false && !opts.fits.ok(id)) { full.push(id); return; }
    var L = demand[id].lesson, m = Math.max(small, L.full || (L.min || 5) + 5), part = "", room = left - reserve - used - readUsed();
    if (m > room && !newN && R && pr(rid) < 3) {   /* the day's first lesson can take room back from reading, down to its minimum */
      var least = readUsed() + room - readMin(R.keep), take = least >= m ? m : room < 15 && least >= 15 ? 15 : 0, short = pagesIn(readUsed() + room - take);   /* all of it, or enough to start it */
      if (take) { pages = Math.max(R.keep, Math.min(pages, short)); room = left - reserve - used - readUsed(); }
    }
    if (m > room) {
      /* a lesson longer than the day can hold is started rather than skipped every busy day */
      if (newN || !L.full || room < 15 || m <= mine - reserve - hold) return;
      part = " (first " + Math.floor(room) + " of about " + m + " min)"; m = Math.floor(room);
    }
    newN++; slots++; if (opts.fits) opts.fits.take(id);
    add({ skill: id, kind: "lesson", min: m, label: L.title + part, href: L.href, id: L.id,
      why: demand[id].due > 0 ? "After the reviews: new material lands better once the old is refreshed." : "Nothing due here, so the time goes to the next lesson." });
  });

  /* 4. an applied session: the skill whose turn it is, if there is room. One a day */
  function applySession() {
    var had = ids.filter(function (id) { return demand[id].applied; })[0];
    if (had) { var H = demand[had].apply; if (H) add({ skill: had, kind: "apply", min: H.min || 15, label: H.label, href: H.href, done: true, why: "Done for today." }); return; }
    var cands = ids.filter(function (id) { return demand[id].apply; }).sort(function (a, b) {
      var la = (S.lastApply && S.lastApply[a]) || "", lb = (S.lastApply && S.lastApply[b]) || "";
      if ((la === dayKey) !== (lb === dayKey)) return la === dayKey ? -1 : 1;
      if (la !== lb) return la < lb ? -1 : 1;
      return pr(b) - pr(a);
    });
    for (var i = 0; i < cands.length; i++) {
      var A = demand[cands[i]].apply, m = Math.max(small, A.min || S.applyMin || 15);
      if (used + readUsed() + m > left) continue;
      add({ skill: cands[i], kind: "apply", min: m, label: A.label, href: A.href, why: "Use it: knowledge becomes skill only when it is applied under a little pressure." });
      return;
    }
  }
  if (!B.light) applySession();

  /* 5. field practice: study already planned in a skill that belongs to the field counts, so it is never asked for twice */
  var F = rid && demand[rid].field;
  if (F && F.left > 0 && !B.light) {
    var linked = blocks.filter(function (b) { return live(b) && (F.by || []).indexOf(b.skill) >= 0; }), rest = Math.round(F.left - sum(linked));
    if (linked.length) linked[0].why += " It also counts as today's field practice.";
    if (rest >= Math.min(5, F.left)) {   /* a minute or two over is covered */
      var fm = Math.min(rest, Math.floor(left - used - readUsed())), late = fm < Math.min(small, rest);
      add({ skill: rid, kind: "field", min: late ? rest : fm, label: F.label, href: F.href, deferred: late, why: late ? "No room in today's budget." : "One small piece of work in one of your two fields." });
    }
  }

  /* 6. what is left goes back to reading, up to the goal, then ahead for a day this week that cannot hold its pages */
  var extra = R && pr(rid) > 1 && !B.light ? Math.max(R.ahead || 0, plBig(S, wd) ? Math.ceil(R.goal * 1.5) - Math.max(R.goal, R.done || 0) : 0) : 0;
  if (extra && R.left <= 0) pages = Math.min(extra, pagesIn(left - used));
  if (R && (R.left > 0 || pages > 0)) {
    if (pr(rid) > 1 && !B.light) pages = Math.min(R.left + extra, Math.max(pages, pagesIn(left - used)));
    rb = { skill: rid, kind: "read", href: R.href, deferred: !pages };
    var say = function () {
      var n = rb.pages, more = R.done > 0 ? " more" : "";
      rb.min = readMin(n); rb.label = (R.title ? R.title + ", " : "") + n + more + (n === 1 ? " page" : " pages");
      rb.why = B.light && !rb.deferred && n < R.left ? "Just enough to keep the streak on a light day." : rb.deferred ? "Your streak is safe for today. The rest of the goal does not fit the budget." : n > R.left ? (R.left > 0 ? "The whole goal, and " : "") + (n - R.left) + (n - R.left === 1 ? " page" : " pages") + " ahead" + (R.aheadFor ? ", because " + PL_DAYS[plKeyDate(R.aheadFor).getDay()] + " is short." : ".")
        : n < R.left ? "The goal is " + R.goal + ", and " + (R.done + n) + " fit today." + (R.bank > 0 ? " You are " + R.bank + " ahead already." : "") + (R.keep ? " " + R.keep + (R.keep === 1 ? " keeps" : " keep") + " the streak." : "") : "That is the whole goal for today.";
    };
    rb.pages = pages || R.left; say();
    rb.shrink = function (most) { var n = Math.min(rb.pages, pagesIn(most)); if (n < 1) return false; rb.pages = n; say(); return true; };
    add(rb);
  } else if (R && R.done > 0) add({ skill: rid, kind: "read", min: readMin(R.done), label: R.done + (R.done === 1 ? " page" : " pages") + " read", href: R.href, done: true, why: "Goal met." });

  /* 7. room left and nothing new to take: free practice on the weakest skill */
  if (left - used >= small && !newN && !held.length && !B.light) {
    var weak = ids.filter(function (id) { return demand[id].drill; }).sort(function (a, b) { return (demand[a].level || 0) - (demand[b].level || 0); })[0];
    if (weak) add({ skill: weak, kind: "practice", min: Math.min(15, Math.floor(left - used)), label: "Free practice: " + demand[weak].name, href: demand[weak].drill.href, why: "Extra practice keeps the weakest skill warm. It pays less than a due review, but it is never wasted." });
  }

  /* reviews ahead of lessons ahead of reading and use */
  var order = { review: 0, lesson: 1, read: 2, field: 3, apply: 4, practice: 5 };
  blocks.forEach(function (b, i) { b.n = i; if (!b.done && !b.deferred && marked(b)) b.done = b.marked = true; });
  blocks.sort(function (a, b) { return (a.again ? 2.5 : order[a.kind]) - (b.again ? 2.5 : order[b.kind]) || a.n - b.n; });
  blocks = fixed.concat(blocks);

  /* into the free windows. A block no window can hold any more is not for today */
  plPlace(S, plFree(S, wd, dayKey), blocks, opts.from);
  blocks.forEach(function (b) {
    if (!live(b) || b.at) return;
    if (fixed.indexOf(b) >= 0 && !b.soft) { b.nofit = true; return; }
    b.deferred = true; b.why = "No free window left today holds it.";
  });
  blocks.forEach(function (b) { if (b.kind === "review" && b.total && !b.done) waiting += b.deferred ? b.total : b.total - b.min; if (b.again && live(b)) waiting = Math.max(0, waiting - b.min); delete b.n; delete b.shrink; });
  var rank = function (b) { return b.done ? 0 : b.deferred ? 3 : b.at ? 1 : 2; };
  blocks = blocks.map(function (b, i) { return [b, i]; }).sort(function (x, y) { return rank(x[0]) - rank(y[0]) || (x[0].at && y[0].at ? x[0].at.f - y[0].at.f : 0) || x[1] - y[1]; }).map(function (x) { return x[0]; });
  var todo = blocks.filter(live), own = todo.filter(function (b) { return fixed.indexOf(b) < 0; }), at = todo.filter(function (b) { return b.at; });
  var inside = sum(todo.filter(function (b) { return !plOutside(b); }));
  return { budget: budget, left: left, used: sum(own), free: B.free, due: B.due, why: B.why, blocks: blocks, newN: newN, light: B.light, night: B.night, held: held, full: full,   /* full: skills whose next lesson waits because the weeks ahead are full */
    doneTotal: doneTotal + (opts.spent || 0),                 /* minutes done today */
    todo: sum(todo),                                          /* minutes still to do, homework and assignments included */
    outside: sum(todo.filter(plOutside)),                     /* of those, the ones on top of the budget */
    ends: at.length ? Math.max.apply(null, at.map(function (b) { return b.at.t; })) : null,   /* when it would all be done, breaks included */
    over: Math.max(0, Math.round(doneTotal + (opts.spent || 0) + inside - budget)),
    waiting: Math.round(waiting) };                           /* minutes of due reviews left for another day */
}

/* which skills studied today, to remember the rotation */
function plNote(S, dayKey, blocks) {
  S.lastNew = S.lastNew || {}; S.lastApply = S.lastApply || {};
  blocks.forEach(function (b) {
    if (b.kind === "lesson" || b.again) S.lastNew[b.skill] = dayKey;
    if (b.again) S.lastHold = dayKey;
    if (b.kind === "apply") S.lastApply[b.skill] = dayKey;
  });
}

/* reviews falling due per day for the next n days: items = [{ skill, due }] (ms).
   Steps by local calendar day (noon-anchored, like gmNextDay), not by 24 hours, so a DST
   change inside the range never repeats or skips a day key. */
function plForecast(items, now, days, dayKeyFn) {
  var out = [], d0 = new Date(now);
  for (var d = 0; d < days; d++) {
    var t0 = d === 0 ? now : new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + d, 12).getTime(), key = dayKeyFn(t0), row = { key: key, total: 0, by: {} };
    items.forEach(function (it) {
      var dueDay = dayKeyFn(Math.max(it.due, now));           /* overdue counts today */
      if (dueDay === key) { row.total++; row.by[it.skill] = (row.by[it.skill] || 0) + 1; }
    });
    out.push(row);
  }
  return out;
}

/* a readable summary of a week template, for the settings page */
function plWeekLines(S) {
  return PL_DAYS.map(function (name, wd) {
    var busy = plBusy(S, wd);
    return { wd: wd, name: name, busy: busy, free: plFree(S, wd), budget: plBudget(S, wd) };
  });
}

if (typeof module !== "undefined") module.exports = { plDueWorked: plDueWorked, plCals: plCals, plProjectWeek: plProjectWeek, plProjectWork: plProjectWork, plWorked: plWorked, plExtra: plExtra, plBig: plBig,
  PL_EARLY: PL_EARLY, plEarlyOff: plEarlyOff, plWake: plWake, plNight: plNight, plIsGame: plIsGame, plGameDay: plGameDay, plReady: plReady,
  PL_DAYS: PL_DAYS, PL_DAYS_SHORT: PL_DAYS_SHORT, PL_KINDS: PL_KINDS, PL_TRACKS: PL_TRACKS, plDefault: plDefault, plPriority: plPriority, plMins: plMins, plFmt: plFmt, plFmt24: plFmt24,
  plBusy: plBusy, plBusyRaw: plBusyRaw, plSleepMins: plSleepMins, plHas: plHas, plFree: plFree, plFreeMinutes: plFreeMinutes, plBudget: plBudget, plPlan: plPlan, plPlace: plPlace, plNote: plNote, plForecast: plForecast, plWeekLines: plWeekLines,
  plBusyMinutes: plBusyMinutes, plDeadlines: plDeadlines, plDueAll: plDueAll, plDueWork: plDueWork, plKeyAdd: plKeyAdd, plKeyDate: plKeyDate, plHours: plHours
};
