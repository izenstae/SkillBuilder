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
       fields: { id: { id, name, kind: "deep" | "home" | "rest", link, course: { title, url, note }, on, ord, at } },
       cards:  { id: { id, b, i, q, a, ord, k, at, del } }   a recall question; a null answer reads the note's answer i
       revs:   { id: { id, c, k, t, r: "got" | "partly" | "missed", at, del } }   when a question is due is worked out from these
       work:   { id: { id, f, type: "mile" | "piece", kind, title, k, what, url, seen, up, ord, at, del } },
       essays: { id: { id, m: "YYYY-MM", f: [field, field], title, body, url, k, at, del } },
       reviews: { "2026-Q4": { stuck, didnt, change, k, at } } }
   Every record carries `at`, the time it was last edited; the newer
   one wins in a merge. A removed record stays as a marker (`del`),
   so another device cannot bring it back.
   Days are local calendar days, fixed when the entry is made, so a
   flight or a clock change never moves pages from one day to another.
   ============================================================ */

var PM_KEY = "sb-polymath-v1";
var PM_TRACKS = [["main", "Main"], ["weekend", "Weekend"], ["audio", "Audio"]];
var PM_PARTS = ["books", "log", "days", "notes", "fields", "cards", "revs", "work", "essays", "reviews"];
var PM_UNITS = { pages: ["page", "pages"], portions: ["portion", "portions"], minutes: ["minute", "minutes"] };
var PM_QUESTIONS = ["What is the main argument?", "Where do I disagree?", "What does the author gain, or leave out?", "What does it connect to in another field?"];
var PM_DAY = /^\d{4}-\d\d-\d\d$/;

function pmObj(x) { return x && typeof x === "object" && !Array.isArray(x) ? x : {}; }
function pmNum(x, d) { x = +x; return isFinite(x) ? x : d || 0; }
function pmSetDefault() { return { goals: [{ until: "2027-01-03", pages: 20 }, { until: null, pages: 10 }], min: 2, cue: "after coffee", deepMin: 15, blockMin: 60, at: 0 }; }
function pmEmpty() { return { v: 1, epoch: 0, set: pmSetDefault(), books: {}, log: {}, days: {}, notes: {}, fields: {}, cards: {}, revs: {}, work: {}, essays: {}, reviews: {} }; }
/* coerce anything (an old copy, a damaged file) to the shape the screens expect; unknown keys ride along */
function pmNorm(x) {
  var P = Object.assign(pmEmpty(), pmObj(x));
  P.epoch = pmNum(P.epoch);
  P.set = Object.assign(pmSetDefault(), pmObj(P.set));
  if (!Array.isArray(P.set.goals) || !P.set.goals.length) P.set.goals = pmSetDefault().goals;
  PM_PARTS.forEach(function (part) {
    var out = {}, src = pmObj(P[part]);
    Object.keys(src).forEach(function (k) { var r = src[k]; if (r && typeof r === "object" && !Array.isArray(r)) out[k] = Object.assign({}, r, { at: pmNum(r.at) }); });
    P[part] = out;
  });
  Object.keys(P.log).forEach(function (k) { var e = P.log[k]; e.n = pmNum(e.n); if (!PM_DAY.test(e.k)) delete P.log[k]; });
  Object.keys(P.books).forEach(function (k) { var b = P.books[k]; b.id = k; b.pages = Math.max(0, pmNum(b.pages)); b.start = Math.max(0, pmNum(b.start)); b.ord = pmNum(b.ord); if (!PM_UNITS[b.unit]) b.unit = "pages"; });
  Object.keys(P.notes).forEach(function (k) { var a = P.notes[k].a; P.notes[k].a = [0, 1, 2, 3].map(function (i) { return Array.isArray(a) && a[i] != null ? String(a[i]) : ""; }); });
  Object.keys(P.fields).forEach(function (k) { var f = P.fields[k]; f.id = k; f.name = String(f.name || "Field"); f.on = pmNum(f.on); f.ord = pmNum(f.ord); });
  Object.keys(P.cards).forEach(function (k) { var c = P.cards[k]; c.id = k; c.q = String(c.q || ""); c.ord = pmNum(c.ord); if (!PM_DAY.test(c.k)) delete P.cards[k]; });
  Object.keys(P.revs).forEach(function (k) { var r = P.revs[k]; r.id = k; r.t = pmNum(r.t); if (!PM_DAY.test(r.k) || PM_RATE.indexOf(r.r) < 0) delete P.revs[k]; });
  Object.keys(P.work).forEach(function (k) { var w = P.work[k]; w.id = k; w.title = String(w.title || ""); w.what = String(w.what || ""); w.ord = pmNum(w.ord); w.up = pmNum(w.up); if (w.k && !PM_DAY.test(w.k)) w.k = null; });
  Object.keys(P.essays).forEach(function (k) { var e = P.essays[k]; e.id = k; ["title", "body", "url"].forEach(function (x) { e[x] = String(e[x] || ""); }); e.f = [0, 1].map(function (i) { return Array.isArray(e.f) && e.f[i] ? String(e.f[i]) : ""; }); if (e.k && !PM_DAY.test(e.k)) e.k = null; });
  Object.keys(P.reviews).forEach(function (k) { var r = P.reviews[k]; if (!/^\d{4}-Q[1-4]$/.test(k)) { delete P.reviews[k]; return; } ["stuck", "didnt", "change"].forEach(function (x) { r[x] = String(r[x] || ""); }); if (r.k && !PM_DAY.test(r.k)) r.k = null; });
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
  PM_PARTS.forEach(function (part) {
    m[part] = {};
    Object.keys(a[part]).concat(Object.keys(b[part])).forEach(function (k) { m[part][k] = pmNewer(a[part][k], b[part][k]); });
  });
  /* two devices may each have made a book active: keep the later choice, the other goes back to the front of the queue */
  var act = pmBooks(m, "active").filter(function (x) { return x.track === "main"; }).sort(function (x, y) { return y.at - x.at || (x.id < y.id ? -1 : 1); });
  act.slice(1).forEach(function (x) { m.books[x.id] = Object.assign({}, x, { status: "queued" }); });
  /* two deep fields at most: the two started last stay active, any other is paused with everything in it kept */
  pmDeep(m).sort(function (x, y) { return y.on - x.on || x.ord - y.ord || (x.id < y.id ? -1 : 1); }).slice(PM_DEEP_MAX).forEach(function (x) { m.fields[x.id] = Object.assign({}, x, { kind: "rest" }); });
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
/* Minutes a page, from reading you timed: the clock's minutes sit on the entry that stopped it (m), and pages of the same
   book logged within five minutes after it belong to the same sitting. The last eight sittings count, newer ones more,
   another book's less than half; a typical 2 minutes a page is worth ten pages of evidence until then. */
var PM_PER_PAGE = 2, PM_TIMER_MAX = 180;
function pmSittings(P) {
  var out = [], cur = null;
  pmLog(P).forEach(function (e) {
    if (e.kind !== "read" || (P.books[e.b] || {}).unit === "minutes") return;
    if (e.m > 0) { cur = { b: e.b, k: e.k, t: e.t, m: e.m, n: e.n }; out.push(cur); }
    else if (cur && cur.b === e.b && e.t - cur.t < 3e5) cur.n += e.n;
  });
  return out.filter(function (s) { var r = s.m / s.n; return s.n > 0 && s.m <= PM_TIMER_MAX && r >= 0.3 && r <= 10; });
}
function pmReadPace(P, book) {
  var S = pmSittings(P).reverse().slice(0, 8), m = 10 * PM_PER_PAGE, n = 10;
  S.forEach(function (s, i) { var w = Math.pow(0.85, i) * (!book || s.b === book ? 1 : 0.4); m += s.m * w; n += s.n * w; });
  return { per: m / n, n: pmSittings(P).length };
}
/* minutes given to the track on a day: reading (timed, or pages at your pace), logged practice, and recall */
var PM_RECALL_MIN = 1.5;
function pmDayMinutes(P, key, per, each) {
  var S = pmSittings(P).filter(function (s) { return s.k === key; }), timed = S.reduce(function (a, s) { return a + s.n; }, 0);
  return S.reduce(function (a, s) { return a + s.m; }, 0) + Math.max(0, (pmPagesByDay(P)[key] || 0) - timed) * per + pmDeepOn(P, key) +
    pmRevs(P).filter(function (r) { return r.k === key; }).reduce(function (a, r) { return a + (r.m > 0 ? r.m : each || PM_RECALL_MIN); }, 0);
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
/* pages ahead: what the last six days read over their goals. A short day uses some up; being behind never carries over */
function pmBank(P, today) {
  var by = pmPagesByDay(P), bank = 0;
  for (var i = 6; i > 0; i--) { var k = pmStep(today, -i); bank = Math.max(0, bank + (by[k] || 0) - (pmBusy(P, k) ? Math.max(1, pmNum(P.set.min, 2)) : pmGoalOn(P, k))); }
  return bank;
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
  if (was === "finished" || was === "before") { pmMakeCards(P, today); return { next: null }; }
  b.status = "finished"; b.finished = today; b.at = now;
  var nx = null;
  if (was === "active" && b.track === "main" && !pmActive(P)) { nx = pmQueue(P)[0] || null; if (nx) { nx.status = "active"; nx.at = now; } }
  pmMakeCards(P, today);
  return { next: nx };
}

/* ---- recall ----
   Each finished note gives four or five questions. They come back 2 days after the note, then a week, a month and
   three months after each answer that went well. The schedule is worked out from the answers themselves, so two
   devices that both recorded some agree once they sync. */
var PM_LADDER = [2, 7, 30, 90], PM_RATE = ["got", "partly", "missed"], PM_CARDS_MIN = 3, PM_CARDS_MAX = 5;
function pmBookCards(P, id) { return Object.keys(P.cards).map(function (k) { return P.cards[k]; }).filter(function (c) { return c.b === id && !c.del; }).sort(function (a, b) { return a.ord - b.ord || (a.id < b.id ? -1 : 1); }); }
/* write the questions for every finished note that has never had any. Fixed ids, and at: 0, so two devices make the same ones and any edit wins */
function pmMakeCards(P, today) {
  var had = {}, made = 0; Object.keys(P.cards).forEach(function (k) { had[P.cards[k].b] = 1; });
  Object.keys(P.notes).forEach(function (id) {
    var n = P.notes[id], b = P.books[id]; if (had[id] || n.draft !== false || !b || b.del) return;
    var who = b.author || "the author";
    ["What is the main argument of " + b.title + "?", "Where did you disagree with " + who + ", and why?", "What does " + who + " gain in " + b.title + ", or leave out?", "What does " + b.title + " connect to in another field, and how?"].forEach(function (q, i) {
      var c = { id: id + ":" + i, b: id, i: i, q: q, a: null, ord: i, k: PM_DAY.test(b.finished) ? b.finished : today, at: 0 }; P.cards[c.id] = c; made++;
    });
  });
  return made;
}
/* what could not be explained is the best question of all: one more card, if there is room */
function pmGapCard(P, id, now, today) {
  var n = P.notes[id], gap = String(n && n.gaps || "").trim(), key = id + ":gap"; if (!gap || P.cards[key] || pmBookCards(P, id).length >= PM_CARDS_MAX) return null;
  return P.cards[key] = { id: key, b: id, i: null, q: "You got stuck explaining this. Explain it now: " + (gap.length > 200 ? gap.slice(0, 197) + "..." : gap), a: "", ord: 9, k: today, at: now };
}
function pmAnswer(P, c) { var n = P.notes[c.b]; return c.a != null ? String(c.a) : n && c.i != null ? n.a[c.i] || "" : ""; }
function pmRevs(P) { return Object.keys(P.revs).map(function (k) { return P.revs[k]; }).filter(function (r) { return !r.del; }).sort(function (a, b) { return a.k < b.k ? -1 : a.k > b.k ? 1 : a.t - b.t || (a.id < b.id ? -1 : 1); }); }
/* Got it: the next wait. Partly: the same wait again. Missed: back to 2 days. An answer given before the question
   was due (the same card done on two devices that day) counts for accuracy but does not move the schedule twice */
function pmSchedule(P) {
  var S = {}; Object.keys(P.cards).forEach(function (k) { var c = P.cards[k]; if (!c.del) S[k] = { step: 0, due: pmStep(c.k, PM_LADDER[0]), n: 0, last: null }; });
  pmRevs(P).forEach(function (r) {
    var s = S[r.c]; if (!s) return; s.n++; if (r.k < s.due) return;
    s.step = r.r === "got" ? Math.min(PM_LADDER.length - 1, s.step + 1) : r.r === "missed" ? 0 : s.step;
    s.last = r.r; s.due = pmStep(r.k, PM_LADDER[s.step]);
  });
  return S;
}
/* due questions, the longest overdue first; next is the first day with any after today */
function pmRecall(P, today) {
  var S = pmSchedule(P), due = [], next = null;
  Object.keys(S).forEach(function (k) { var c = P.cards[k], b = P.books[c.b]; if (!b || b.del || !c.q.trim()) return; if (S[k].due <= today) due.push(c); else if (!next || S[k].due < next) next = S[k].due; });
  due.sort(function (a, b) { return S[a.id].due < S[b.id].due ? -1 : S[a.id].due > S[b.id].due ? 1 : a.b < b.b ? -1 : a.b > b.b ? 1 : a.ord - b.ord; });
  return { due: due, next: next, all: S };
}
/* accuracy over a stretch of days: a part answer is half */
function pmAccuracy(P, from, to) { var R = pmRevs(P).filter(function (r) { return r.k >= from && r.k <= to && P.cards[r.c] && !(P.books[P.cards[r.c].b] || {}).del; }); return { n: R.length, pct: R.length ? Math.round(100 * R.reduce(function (a, r) { return a + (r.r === "got" ? 1 : r.r === "partly" ? 0.5 : 0); }, 0) / R.length) : null }; }

/* ---- deep fields and what they produce ----
   A level is moved by finished pieces of work, never by time. Each piece counts toward one level only. */
var PM_DEEP_MAX = 2, PM_LEVELS = ["Exposed", "Conversant", "Practicing", "Producing"];
var PM_KINDS = [["explanation", "Explanation"], ["problems", "Problem set"], ["essay", "Essay"], ["sketch", "Sketch"], ["model", "Model"], ["build", "Build"]];
var PM_NEEDS = [null,
  { n: 1, say: "one finished piece of any kind", key: function () { return true; }, must: "" },
  { n: 2, say: "two more pieces, one of them a problem set, essay, model or build", key: function (w) { return ["problems", "essay", "model", "build"].indexOf(w.kind) >= 0; }, must: "a problem set, essay, model or build" },
  { n: 2, say: "two more pieces, one of them an essay, model or build that someone else has read, seen or used", key: function (w) { return ["essay", "model", "build"].indexOf(w.kind) >= 0 && !!String(w.seen || "").trim(); }, must: "an essay, model or build that someone else has read, seen or used" }];
function pmDeep(P) { return Object.keys(P.fields).map(function (k) { return P.fields[k]; }).filter(function (f) { return !f.del && f.kind === "deep"; }); }
function pmWork(P, f, type) { return Object.keys(P.work).map(function (k) { return P.work[k]; }).filter(function (w) { return !w.del && w.f === f && (!type || w.type === type); }).sort(function (a, b) { return a.ord - b.ord || (a.id < b.id ? -1 : 1); }); }
/* finished, with a line on what it was: only then is it evidence */
function pmIsDone(w) { return w.type === "piece" && !!w.k && !!w.what.trim(); }
/* the level held up by the pieces assigned to it, and what the next one still needs */
function pmLevel(P, f) {
  var done = pmWork(P, f, "piece").filter(pmIsDone), lv = 0;
  while (lv < 3) { var N = PM_NEEDS[lv + 1], at = done.filter(function (w) { return w.up === lv + 1; }); if (at.length < N.n || !at.some(N.key)) break; lv++; }
  var free = done.filter(function (w) { return !w.up || w.up > lv; }), nx = PM_NEEDS[lv + 1] || null;
  return { lv: lv, name: PM_LEVELS[lv], free: free, next: nx ? PM_LEVELS[lv + 1] : null, need: nx, have: nx ? Math.min(nx.n, free.length) : 0, keyMet: nx ? free.some(nx.key) : true, ready: !!nx && free.length >= nx.n && free.some(nx.key) };
}
/* move up one level: the piece that meets the rule, then the oldest others. What is left over counts toward the next */
function pmAdvance(P, f, now) {
  var L = pmLevel(P, f); if (!L.ready) return null;
  var by = L.free.slice().sort(function (a, b) { return a.k < b.k ? -1 : a.k > b.k ? 1 : a.id < b.id ? -1 : 1; }), first = by.filter(L.need.key)[0];
  [first].concat(by.filter(function (w) { return w !== first; })).slice(0, L.need.n).forEach(function (w) { w.up = L.lv + 1; w.at = now; });
  return PM_LEVELS[L.lv + 1];
}
/* start or pause a deep field; a third is refused until one is paused */
function pmFieldOn(P, id, on, now) {
  var f = P.fields[id]; if (!f || f.kind === "home") return false;
  if (on && f.kind !== "deep" && pmDeep(P).length >= PM_DEEP_MAX) return false;
  if (on && f.kind !== "deep") f.on = now; f.kind = on ? "deep" : "rest"; f.at = now; return true;
}
/* outputs are kept per field: a deep field by its id, a field that is only read by its name */
function pmReadKey(name) { return "read:" + String(name || "").trim().toLowerCase(); }
/* the Saturday and Sunday of a weekend day, or null on a weekday */
function pmWeekend(key) { var p = key.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2], 12).getDay(); return d === 6 ? [key, pmStep(key, 1)] : d === 0 ? [pmStep(key, -1), key] : null; }

/* ---- the map: fields, and what really connects them ----
   A field you read in and a deep field that covers it (Physics, in Physics and Engineering) are one node. */
function pmSplit(name) { return String(name || "").toLowerCase().split(/\s*(?:,|&|\band\b)\s*/).filter(Boolean); }
function pmFieldList(P) { return Object.keys(P.fields).map(function (k) { return P.fields[k]; }).filter(function (f) { return !f.del; }).sort(function (a, b) { return a.ord - b.ord || (a.id < b.id ? -1 : 1); }); }
/* any key (a field id, or read:name) to the node it belongs to now */
function pmNodeKey(P, key) {
  if (P.fields[key]) return P.fields[key].del ? null : key;
  if (String(key).indexOf("read:") !== 0 || key.length < 6) return null;
  var n = key.slice(5), f = pmFieldList(P).filter(function (x) { return x.name.trim().toLowerCase() === n || pmSplit(x.name).indexOf(n) >= 0; })[0];
  return f ? f.id : key;
}
/* the field an answer names, or null. The field the book is in never counts */
function pmDetect(P, text, own) {
  var best = null, t = String(text || "").toLowerCase(), names = [];
  pmFieldList(P).forEach(function (f) { names.push([f.name.toLowerCase(), f.id]); pmSplit(f.name).forEach(function (x) { names.push([x, f.id]); }); });
  pmBooks(P).forEach(function (b) { if (b.field) names.push([b.field.trim().toLowerCase(), pmReadKey(b.field)]); });
  names.forEach(function (x) {
    var key = pmNodeKey(P, x[1]); if (!key || key === own || x[0].length < 3) return;
    var m = new RegExp("(^|[^a-z0-9])" + x[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![a-z0-9])").exec(t);
    if (m && (!best || m.index < best.i || m.index === best.i && x[0].length > best.n)) best = { i: m.index, n: x[0].length, key: key };
  });
  return best && best.key;
}
/* where a note points: the field chosen for it (an empty choice means none), or else the one its last answer names */
function pmNoteTo(P, n) { var b = P.books[n.b], own = b ? pmNodeKey(P, pmReadKey(b.field)) : null; if (n.to != null) { var k = pmNodeKey(P, n.to); return k === own ? null : k; } return pmDetect(P, n.a[3], own); }
function pmNotes(P) { return Object.keys(P.notes).map(function (k) { return Object.assign({ b: k }, P.notes[k]); }).filter(function (n) { return n.draft === false && P.books[n.b] && !P.books[n.b].del; }); }
function pmEssays(P, done) { return Object.keys(P.essays).map(function (k) { return P.essays[k]; }).filter(function (e) { return !e.del && (done == null || !!e.k === done); }).sort(function (a, b) { return a.m < b.m ? 1 : a.m > b.m ? -1 : a.id < b.id ? 1 : -1; }); }
function pmLinks(P) {
  var out = [];
  pmEssays(P, true).forEach(function (e) { var a = pmNodeKey(P, e.f[0]), b = pmNodeKey(P, e.f[1]); if (a && b && a !== b) out.push({ a: a, b: b, type: "essay", title: e.title, id: e.id }); });
  pmNotes(P).forEach(function (n) { var b = P.books[n.b], a = pmNodeKey(P, pmReadKey(b.field)), to = pmNoteTo(P, n); if (a && to && a !== to) out.push({ a: a, b: to, type: "note", title: b.title, id: n.b }); });
  return out;
}
/* every field with what it holds. The score is evidence only: notes, finished work, essays and levels. Pages and hours add nothing */
function pmNodes(P) {
  var N = {}, order = 0;
  function node(key, name, kind) { return N[key] || (N[key] = { key: key, name: name, kind: kind, ord: order++, begun: false, books: 0, notes: 0, pieces: 0, essays: 0, lv: 0, score: 0 }); }
  pmFieldList(P).forEach(function (f) { var x = node(f.id, f.name, f.kind); x.begun = f.kind !== "rest"; if (f.kind !== "home") x.lv = pmLevel(P, f.id).lv; });
  pmBooks(P).forEach(function (b) { var k = pmNodeKey(P, pmReadKey(b.field)); if (!b.field || !k) return; var x = node(k, b.field, "read"); x.books++; if (b.status !== "queued" || pmPos(P, b) > b.start) x.begun = true; });
  pmNotes(P).forEach(function (n) { var x = N[pmNodeKey(P, pmReadKey(P.books[n.b].field))]; if (x) x.notes++; });
  Object.keys(P.work).forEach(function (id) { var w = P.work[id]; if (w.del || w.essay || !pmIsDone(w)) return; var k = pmNodeKey(P, w.f); if (!k) return; var x = node(k, w.fname || k.slice(5), "read"); x.pieces++; x.begun = true; });
  pmEssays(P, true).forEach(function (e) { e.f.forEach(function (key, i) { var k = pmNodeKey(P, key); if (k && (!i || k !== pmNodeKey(P, e.f[0]))) node(k, k.slice(5), "read").essays++; }); });
  return Object.keys(N).map(function (k) { var x = N[k]; x.score = x.notes + 2 * x.pieces + 2 * x.essays + 3 * x.lv; if (x.score) x.begun = true; return x; }).filter(function (x) { return x.kind !== "rest" || x.begun; }).sort(function (a, b) { return a.ord - b.ord; });
}

/* ---- the monthly essay ---- */
var PM_ESSAY_WORDS = 150;
function pmPair(a, b) { return a < b ? a + "|" + b : b + "|" + a; }
/* pairs worth an essay, best first: fields with notes to draw on, one of them deep, something recent, never a pair already written about.
   The order holds for the whole month, so the suggestion does not change under you */
function pmPairs(P, month) {
  var N = pmNodes(P).filter(function (x) { return x.begun; }), done = {}, near = {}, out = [];
  pmLinks(P).forEach(function (l) { (l.type === "essay" ? done : near)[pmPair(l.a, l.b)] = 1; });
  var recent = {}, act = pmActivity(P, pmStep(month + "-01", -60), month + "-31"); Object.keys(act).forEach(function (k) { recent[k] = 1; });
  var hash = function (s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; };
  for (var i = 0; i < N.length; i++) for (var j = i + 1; j < N.length; j++) {
    var a = N[i], b = N[j], p = pmPair(a.key, b.key); if (done[p]) continue;
    var deep = (a.kind === "deep") + (b.kind === "deep");
    out.push({ a: a, b: b, s: 4 * ((a.notes + a.pieces > 0) + (b.notes + b.pieces > 0)) + (deep === 1 ? 2 : deep ? 1 : 0) + !!recent[a.key] + !!recent[b.key] - (near[p] ? 1 : 0), h: hash(p + month) });
  }
  return out.sort(function (x, y) { return y.s - x.s || x.h - y.h || (pmPair(x.a.key, x.b.key) < pmPair(y.a.key, y.b.key) ? -1 : 1); });
}
/* finished when it names two different fields and has a real body, here or behind a link with a short summary */
function pmEssayMissing(P, e) {
  var a = pmNodeKey(P, e.f[0]), b = pmNodeKey(P, e.f[1]), n = pmWords([e.body]);
  if (!a || !b || a === b) return "Choose two different fields."; if (!e.title.trim()) return "Give it a title.";
  if (e.url.trim() ? n < 20 : n < PM_ESSAY_WORDS) return e.url.trim() ? "Add a summary of at least 20 words here." : "At least " + PM_ESSAY_WORDS + " words, or a link to it with a short summary.";
  return null;
}
/* the essay is also evidence for each deep field in it */
function pmEssayDone(P, id, today, now) {
  var e = P.essays[id]; if (!e || pmEssayMissing(P, e)) return false;
  e.k = e.k || today; e.at = now; pmEssayWork(P, e, now); return true;
}
function pmEssayWork(P, e, now) {
  var keys = e.del || !e.k ? [] : e.f.map(function (k) { return pmNodeKey(P, k); }).filter(function (k) { return P.fields[k] && P.fields[k].kind !== "home"; });
  Object.keys(P.work).forEach(function (k) { var w = P.work[k]; if (w.essay === e.id && !w.del && keys.indexOf(w.f) < 0) { w.del = true; w.at = now; } });
  keys.forEach(function (k) { var id = e.id + ":" + k, old = P.work[id] || {}; P.work[id] = Object.assign({ up: 0, seen: "", ord: now }, old, { id: id, essay: e.id, f: k, type: "piece", kind: "essay", title: e.title, what: old.what || "An essay linking two fields.", url: "#/polymath/fields/essay/" + e.id, k: e.k, del: false, at: now }); });
}

/* ---- the quarter ---- */
function pmQuarter(key) { var y = +key.slice(0, 4), q = Math.floor((+key.slice(5, 7) - 1) / 3); return pmQuarterOf(y, q); }
function pmQuarterOf(y, q) { while (q < 0) { q += 4; y--; } while (q > 3) { q -= 4; y++; } var m = q * 3 + 1, two = function (n) { return ("0" + n).slice(-2); }; return { id: y + "-Q" + (q + 1), y: y, q: q, from: y + "-" + two(m) + "-01", to: pmStep((q === 3 ? y + 1 : y) + "-" + two(q === 3 ? 1 : m + 3) + "-01", -1) }; }
/* what each field had in a stretch of days. extra: minutes from linked tracks, by field id */
function pmActivity(P, from, to, extra) {
  var A = {}, inside = function (k) { return !!k && k >= from && k <= to; };
  function at(key) { var k = pmNodeKey(P, key); return k ? A[k] || (A[k] = { pages: 0, units: 0, min: 0, notes: 0, pieces: 0, essays: 0 }) : {}; }
  pmLog(P).forEach(function (e) { if (!inside(e.k)) return; if (e.kind === "deep") { if (e.n) at(e.f).min += e.n; return; } var b = P.books[e.b]; if (!b || !e.n) return; var x = at(pmReadKey(b.field)); x.units += e.n; if (b.unit === "pages") x.pages += e.n; });
  Object.keys(extra || {}).forEach(function (f) { if (extra[f] > 0) at(f).min += extra[f]; });
  pmNotes(P).forEach(function (n) { var b = P.books[n.b]; if (inside(b.finished)) at(pmReadKey(b.field)).notes++; });
  Object.keys(P.work).forEach(function (id) { var w = P.work[id]; if (!w.del && !w.essay && pmIsDone(w) && inside(w.k)) at(w.f).pieces++; });
  pmEssays(P, true).forEach(function (e) { if (inside(e.k)) { at(e.f[0]).essays++; at(e.f[1]).essays++; } });
  return A;
}
function pmQuarterStats(P, Q, extra) {
  var A = pmActivity(P, Q.from, Q.to, extra), by = pmPagesByDay(P), out = { pages: 0, days: 0, notes: 0, made: 0, essays: 0, min: 0, recall: pmAccuracy(P, Q.from, Q.to), neglected: [], stuck: [], slipped: [], any: false }, min = Math.max(1, pmNum(P.set.min, 2));
  Object.keys(by).forEach(function (k) { if (k >= Q.from && k <= Q.to) { out.pages += by[k]; if (by[k] >= min) out.days++; } });
  Object.keys(A).forEach(function (k) { out.notes += A[k].notes; out.made += A[k].pieces; out.min += A[k].min; });
  out.essays = pmEssays(P, true).filter(function (e) { return e.k >= Q.from && e.k <= Q.to; }).length;
  pmNodes(P).forEach(function (x) { var a = A[x.key]; if (!x.begun || x.kind === "home") return; if (!a || !(a.units > 0 || a.min > 0 || a.notes || a.pieces || a.essays)) out.neglected.push(x); });
  /* questions answered in the quarter, by how the last answer went */
  var last = {}; pmRevs(P).forEach(function (r) { var c = P.cards[r.c]; if (r.k >= Q.from && r.k <= Q.to && c && !c.del && P.books[c.b] && !P.books[c.b].del) { var x = last[r.c] || (last[r.c] = { c: c, n: 0, miss: 0 }); x.n++; if (r.r === "missed") x.miss++; x.r = r.r; } });
  Object.keys(last).sort().forEach(function (k) { var x = last[k]; (x.r === "got" ? out.stuck : out.slipped).push(x); });
  out.stuck.sort(function (a, b) { return a.miss - b.miss || b.n - a.n; }); out.slipped.sort(function (a, b) { return b.miss - a.miss || b.n - a.n; });
  out.any = !!(out.pages || out.notes || out.made || out.essays || out.min || out.recall.n);
  return out;
}
/* the quarter to review: the last one for its first three weeks after it ends, if it had anything in it and is not reviewed; else this one.
   open is true when it is time to write: the last week of a quarter, or a finished one still waiting */
function pmReviewDue(P, today) {
  var Q = pmQuarter(today), L = pmQuarterOf(Q.y, Q.q - 1), done = function (q) { return !!(P.reviews[q.id] && P.reviews[q.id].k); };
  if (today <= pmStep(Q.from, 20) && !done(L) && pmQuarterStats(P, L).any) return { q: L, open: true };
  return { q: Q, open: today >= pmStep(Q.to, -6) && !done(Q) && pmQuarterStats(P, Q).any };
}

if (typeof module !== "undefined") module.exports = { pmBank: pmBank, pmReadPace: pmReadPace, pmSittings: pmSittings, pmDayMinutes: pmDayMinutes, pmNodeKey: pmNodeKey, pmDetect: pmDetect, pmNoteTo: pmNoteTo, pmLinks: pmLinks, pmNodes: pmNodes, pmPairs: pmPairs, pmEssays: pmEssays, pmEssayMissing: pmEssayMissing, pmEssayDone: pmEssayDone, pmEssayWork: pmEssayWork, pmQuarter: pmQuarter, pmQuarterOf: pmQuarterOf, pmActivity: pmActivity, pmQuarterStats: pmQuarterStats, pmReviewDue: pmReviewDue, pmReadKey: pmReadKey, pmMakeCards: pmMakeCards, pmGapCard: pmGapCard, pmBookCards: pmBookCards, pmAnswer: pmAnswer, pmSchedule: pmSchedule, pmRecall: pmRecall, pmAccuracy: pmAccuracy, pmDeep: pmDeep, pmWork: pmWork, pmIsDone: pmIsDone, pmLevel: pmLevel, pmAdvance: pmAdvance, pmFieldOn: pmFieldOn, pmWeekend: pmWeekend, PM_KEY: PM_KEY, PM_QUESTIONS: PM_QUESTIONS, PM_UNITS: PM_UNITS, pmEmpty: pmEmpty, pmNorm: pmNorm, pmMerge: pmMerge, pmCanon: pmCanon, pmStep: pmStep, pmLog: pmLog, pmPagesByDay: pmPagesByDay, pmDeepOn: pmDeepOn, pmGoalOn: pmGoalOn, pmDay: pmDay, pmStreak: pmStreak, pmBooks: pmBooks, pmActive: pmActive, pmQueue: pmQueue, pmPos: pmPos, pmLeft: pmLeft, pmPart: pmPart, pmMove: pmMove, pmActivate: pmActivate, pmClashes: pmClashes, pmProject: pmProject, pmPace: pmPace, pmSideFinish: pmSideFinish, pmNoteReady: pmNoteReady, pmWords: pmWords, pmFinish: pmFinish };
