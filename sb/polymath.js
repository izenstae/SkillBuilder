/* ============================================================
   POLYMATH: the reading track, its rules and its data
   Depth in a few distant fields, a sample of many others, and the
   connections between them. This file is the model, with no screen
   in it: what a day asks for, the streak, the queue, the projected
   finishes, what makes a book complete, and the merge for sync.
   The store (its own key in the browser, its own part of the sync
   file):
     { v, epoch, set: { goals, min, cue, deepMin, at },
       books: { id: { id, title, author, field, track, status, unit, pages, start, ord, … at } },
       log:   { id: { id, t, k, kind: "read" | "deep", b | f, n, at, del } },
       days:  { "YYYY-MM-DD": { busy, at } },
       notes: { bookId: { b, a: [four answers], t, who, gaps, ex, draft, at } },
       fields: { id: { id, name, kind: "deep" | "home", link, ord, at } } }
   Every record carries `at`, the time it was last edited; the newer
   one wins in a merge. A removed record stays as a marker (`del`),
   so another device cannot bring it back.
   Days are local calendar days, fixed when the entry is made, so a
   flight or a clock change never moves pages from one day to another.
   ============================================================ */

var PM_KEY = "sb-polymath-v1";
var PM_TRACKS = [["main", "Main"], ["weekend", "Weekend"], ["audio", "Audio"]];
var PM_UNITS = { pages: ["page", "pages"], portions: ["portion", "portions"], minutes: ["minute", "minutes"] };
var PM_QUESTIONS = ["What is the main argument?", "Where do I disagree?", "What does the author gain, or leave out?", "What does it connect to in another field?"];
var PM_DAY = /^\d{4}-\d\d-\d\d$/;

function pmObj(x) { return x && typeof x === "object" && !Array.isArray(x) ? x : {}; }
function pmNum(x, d) { x = +x; return isFinite(x) ? x : d || 0; }
function pmSetDefault() { return { goals: [{ until: "2027-01-03", pages: 20 }, { until: null, pages: 10 }], min: 2, cue: "after coffee", deepMin: 15, at: 0 }; }
function pmEmpty() { return { v: 1, epoch: 0, set: pmSetDefault(), books: {}, log: {}, days: {}, notes: {}, fields: {} }; }
/* coerce anything (an old copy, a damaged file) to the shape the screens expect; unknown keys ride along */
function pmNorm(x) {
  var P = Object.assign(pmEmpty(), pmObj(x));
  P.epoch = pmNum(P.epoch);
  P.set = Object.assign(pmSetDefault(), pmObj(P.set));
  if (!Array.isArray(P.set.goals) || !P.set.goals.length) P.set.goals = pmSetDefault().goals;
  ["books", "log", "days", "notes", "fields"].forEach(function (part) {
    var out = {}, src = pmObj(P[part]);
    Object.keys(src).forEach(function (k) { var r = src[k]; if (r && typeof r === "object" && !Array.isArray(r)) out[k] = Object.assign({}, r, { at: pmNum(r.at) }); });
    P[part] = out;
  });
  Object.keys(P.log).forEach(function (k) { var e = P.log[k]; e.n = pmNum(e.n); if (!PM_DAY.test(e.k)) delete P.log[k]; });
  Object.keys(P.books).forEach(function (k) { var b = P.books[k]; b.id = k; b.pages = Math.max(0, pmNum(b.pages)); b.start = Math.max(0, pmNum(b.start)); b.ord = pmNum(b.ord); if (!PM_UNITS[b.unit]) b.unit = "pages"; });
  Object.keys(P.notes).forEach(function (k) { var a = P.notes[k].a; P.notes[k].a = [0, 1, 2, 3].map(function (i) { return Array.isArray(a) && a[i] != null ? String(a[i]) : ""; }); });
  return P;
}
/* key order never decides which copy wins */
function pmCanon(x) {
  if (x === null || typeof x !== "object") return JSON.stringify(x) || "";
  if (Array.isArray(x)) return "[" + x.map(pmCanon).join(",") + "]";
  return "{" + Object.keys(x).sort().map(function (k) { return k + ":" + pmCanon(x[k]); }).join(",") + "}";
}
function pmNewer(x, y) { if (!x || !y) return x || y; if (x.at !== y.at) return y.at > x.at ? y : x; return pmCanon(y) > pmCanon(x) ? y : x; }
function pmMerge(a, b) {
  if (!a || typeof a !== "object") return b && typeof b === "object" ? pmNorm(b) : null;
  if (!b || typeof b !== "object") return pmNorm(a);
  a = pmNorm(a); b = pmNorm(b);
  if (a.epoch !== b.epoch) return JSON.parse(JSON.stringify(a.epoch > b.epoch ? a : b));
  var m = pmCanon(a) > pmCanon(b) ? Object.assign({}, b, a) : Object.assign({}, a, b);
  m.set = pmNewer(a.set, b.set);
  ["books", "log", "days", "notes", "fields"].forEach(function (part) {
    m[part] = {};
    Object.keys(a[part]).concat(Object.keys(b[part])).forEach(function (k) { m[part][k] = pmNewer(a[part][k], b[part][k]); });
  });
  /* two devices may each have made a book active: keep the later choice, the other goes back to the front of the queue */
  var act = pmBooks(m, "active").filter(function (x) { return x.track === "main"; }).sort(function (x, y) { return y.at - x.at || (x.id < y.id ? -1 : 1); });
  act.slice(1).forEach(function (x) { m.books[x.id] = Object.assign({}, x, { status: "queued" }); });
  return JSON.parse(JSON.stringify(m));
}

/* ---- days ---- */
function pmStep(key, n) { var p = key.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2] + n, 12); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function pmLog(P) { return Object.keys(P.log).map(function (k) { return P.log[k]; }).filter(function (e) { return !e.del; }).sort(function (x, y) { return x.t - y.t || (x.id < y.id ? -1 : 1); }); }
/* pages of the main book per day; weekend portions and audio have their own units and never count as pages */
function pmPagesByDay(P) {
  var out = {};
  pmLog(P).forEach(function (e) { var b = P.books[e.b]; if (e.kind !== "read" || (e.track || b && b.track) !== "main") return; out[e.k] = (out[e.k] || 0) + e.n; });
  Object.keys(out).forEach(function (k) { out[k] = Math.max(0, out[k]); });
  return out;
}
function pmDeepOn(P, key) { return pmLog(P).filter(function (e) { return e.kind === "deep" && e.k === key; }).reduce(function (a, e) { return a + e.n; }, 0); }
function pmBusy(P, key) { return !!(P.days[key] && P.days[key].busy); }
/* the plain goal for a date, before Busy Mode: the first goal whose last day has not passed */
function pmGoalOn(P, key) {
  var g = P.set.goals.slice().sort(function (x, y) { return !x.until ? 1 : !y.until ? -1 : x.until < y.until ? -1 : 1; });
  for (var i = 0; i < g.length; i++) if (!g[i].until || key <= g[i].until) return Math.max(1, pmNum(g[i].pages, 10));
  return Math.max(1, pmNum(g[g.length - 1].pages, 10));
}
/* what one day asks for and what it has */
function pmDay(P, key) {
  var read = pmPagesByDay(P)[key] || 0, busy = pmBusy(P, key), min = Math.max(1, pmNum(P.set.min, 2)), goal = busy ? min : pmGoalOn(P, key), need = busy ? 0 : Math.max(0, pmNum(P.set.deepMin)), deep = pmDeepOn(P, key);
  return { key: key, read: read, goal: goal, min: min, busy: busy, deep: deep, deepNeed: need, kept: read >= min, goalMet: read >= goal, done: read >= goal && deep >= need };
}
/* The streak: days with at least the minimum, in a row. One missed day is forgiven: it adds nothing and breaks
   nothing. Two missed days together break it. Today is never a miss while it is still today. */
function pmStreak(byDay, min, today) {
  var met = Object.keys(byDay).filter(function (k) { return PM_DAY.test(k) && k <= today && byDay[k] >= min; }).sort();
  var out = { days: 0, best: 0, today: (byDay[today] || 0) >= min, forgiven: false };
  if (!met.length) return out;
  var run = 0, gap = 0;
  for (var k = met[0]; k <= today; k = pmStep(k, 1)) {
    if ((byDay[k] || 0) >= min) { run++; gap = 0; if (run > out.best) out.best = run; }
    else if (k !== today) { gap++; if (gap >= 2) run = 0; }
  }
  out.days = run; out.forgiven = run > 0 && gap === 1 && !out.today;   /* yesterday was missed: today keeps it */
  return out;
}

/* ---- books ---- */
function pmBooks(P, status) { return Object.keys(P.books).map(function (k) { return P.books[k]; }).filter(function (b) { return !b.del && (!status || b.status === status); }).sort(function (a, b) { return a.ord - b.ord || (a.id < b.id ? -1 : 1); }); }
function pmActive(P) { return pmBooks(P, "active").filter(function (b) { return b.track === "main"; })[0] || null; }
function pmQueue(P) { return pmBooks(P, "queued").filter(function (b) { return b.track === "main"; }); }
function pmPos(P, b) { return Math.max(0, pmLog(P).reduce(function (a, e) { return e.kind === "read" && e.b === b.id ? a + e.n : a; }, b.start)); }
function pmLeft(P, b) { return Math.max(0, b.pages - pmPos(P, b)); }
/* in a book of several parts (two works in one volume), the part you are in and how far into it */
function pmPart(P, b) {
  if (!Array.isArray(b.parts) || !b.parts.length) return null;
  var pos = pmPos(P, b), seen = 0;
  for (var i = 0; i < b.parts.length; i++) { var n = pmNum(b.parts[i].pages); if (pos < seen + n || i === b.parts.length - 1) return { title: b.parts[i].title, at: pos - seen, of: n }; seen += n; }
}
/* put a queued book at place i, renumbering only what moved */
function pmMove(P, id, i, now) {
  var q = pmQueue(P), from = q.map(function (b) { return b.id; }).indexOf(id); if (from < 0) return false;
  i = Math.max(0, Math.min(q.length - 1, i)); if (i === from) return false;
  var ords = q.map(function (b, j) { return j; }); q.splice(i, 0, q.splice(from, 1)[0]);
  q.forEach(function (b, j) { var o = ords[j] + 1; if (b.ord !== o) { b.ord = o; b.at = now; } });
  return true;
}
/* one active main book: the one reading now goes back to the front of the queue, its page kept */
function pmActivate(P, id, now) {
  var b = P.books[id]; if (!b) return;
  var cur = pmActive(P);
  if (cur && cur.id !== id) { cur.status = "queued"; cur.ord = Math.min.apply(null, pmQueue(P).map(function (x) { return x.ord; }).concat([1])) - 1; cur.at = now; }
  b.status = "active"; b.at = now + 1;
}
/* neighbours in reading order that share a field, unless the pair is marked as meant */
function pmClashes(P) {
  var act = pmActive(P), line = (act ? [act] : []).concat(pmQueue(P)), out = [];
  var norm = function (s) { return String(s || "").trim().toLowerCase(); };
  for (var i = 1; i < line.length; i++) {
    var a = line[i - 1], b = line[i];
    if (norm(a.field) && norm(a.field) === norm(b.field) && b.pairOk !== a.id) out.push({ a: a, b: b, field: a.field });
  }
  return out;
}
/* the day each book should end, reading in order at the goal for each date (or at a steady pace).
   { bookId: "YYYY-MM-DD" }; a book with no page count stops the projection, since nothing after it can be dated */
function pmProject(P, today, pace) {
  var act = pmActive(P), line = (act ? [act] : []).concat(pmQueue(P)), out = {}, k = today, used = pmPagesByDay(P)[today] || 0;
  var room = function (d) { return pace || pmGoalOn(P, d); }, left = Math.max(0, (pace || (pmBusy(P, today) ? P.set.min : pmGoalOn(P, today))) - used), guard = 0;
  for (var i = 0; i < line.length; i++) {
    if (!line[i].pages) break;
    var need = pmLeft(P, line[i]);
    while (need > left && guard++ < 20000) { need -= left; k = pmStep(k, 1); left = room(k); }
    if (need > left) break;
    left -= need; out[line[i].id] = k;
  }
  return out;
}
/* pages a day over the last 14 days, once there is a week of history; today counts only if it has pages */
function pmPace(P, today) {
  var by = pmPagesByDay(P), keys = Object.keys(by).filter(function (k) { return by[k] > 0 && k <= today; }).sort(); if (!keys.length) return null;
  var end = by[today] ? today : pmStep(today, -1), from = pmStep(end, -13); if (keys[0] > from) from = keys[0];
  var n = 0, sum = 0; for (var k = from; k <= end; k = pmStep(k, 1)) { n++; sum += by[k] || 0; }
  return n >= 7 ? sum / n : null;
}
/* weekend and audio books go by their own rhythm: units a week */
function pmSideFinish(P, b, today) { return b.pages && b.perWeek > 0 ? pmStep(today, Math.ceil(pmLeft(P, b) / b.perWeek * 7)) : null; }

/* ---- finishing ---- */
function pmNoteReady(a) { return PM_QUESTIONS.every(function (_, i) { return String(a && a[i] || "").trim().length > 0; }); }
function pmWords(a) { return (a || []).join(" ").split(/\s+/).filter(Boolean).length; }
/* the only way a book becomes finished: all four questions answered. The first queued book then becomes the active one */
function pmFinish(P, id, answers, now, today) {
  var b = P.books[id]; if (!b || !pmNoteReady(answers)) return null;
  var old = P.notes[id] || {}, was = b.status;
  P.notes[id] = Object.assign({}, old, { b: id, a: answers.map(String), t: old.t || now, draft: false, at: now });
  if (was === "finished" || was === "before") return { next: null };
  b.status = "finished"; b.finished = today; b.at = now;
  var nx = null;
  if (was === "active" && b.track === "main" && !pmActive(P)) { nx = pmQueue(P)[0] || null; if (nx) { nx.status = "active"; nx.at = now; } }
  return { next: nx };
}

if (typeof module !== "undefined") module.exports = { PM_KEY: PM_KEY, PM_QUESTIONS: PM_QUESTIONS, PM_UNITS: PM_UNITS, pmEmpty: pmEmpty, pmNorm: pmNorm, pmMerge: pmMerge, pmCanon: pmCanon, pmStep: pmStep, pmLog: pmLog, pmPagesByDay: pmPagesByDay, pmDeepOn: pmDeepOn, pmGoalOn: pmGoalOn, pmDay: pmDay, pmStreak: pmStreak, pmBooks: pmBooks, pmActive: pmActive, pmQueue: pmQueue, pmPos: pmPos, pmLeft: pmLeft, pmPart: pmPart, pmMove: pmMove, pmActivate: pmActivate, pmClashes: pmClashes, pmProject: pmProject, pmPace: pmPace, pmSideFinish: pmSideFinish, pmNoteReady: pmNoteReady, pmWords: pmWords, pmFinish: pmFinish };
