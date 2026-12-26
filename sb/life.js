/* ============================================================
   LIFE: goals, their steps, to-dos and the evening check-in
   The model, with no screen in it. The store (its own key in the
   browser, its own part of the sync file):
     { v, goals: { id: { id, title, area, kind, ref, n, ord, on, done, at, del } },
          steps: { id: { id, g, text, min, day, done, at, del } },
          todos: { id: { id, text, due, by, idea, done, at, del } },   by: due is a deadline; idea: kept, not to do
          cards: { id: { id, step, due, at, del } },     questions kept from the News page
          quotes:{ id: { id, text, by, at, del } },      lines of your own for the front page
          days:  { "YYYY-MM-DD": { at, ok, slip, next } },   an evening's check-in
          feeds: { id: { id, url, k, on, at, del } },    linked calendars (sb/feeds.js). The url is a secret
          weeks: { "YYYY-MM-DD": { k, at } },            the Sunday reset, for the week starting that day
          links: { news | whoop: { id, url, key, at, del } },     where your connectors are. Only ever filled in the locked sync
                                                                 copy; on a device they are in the connectors' own settings
          classes, scores, extra,                        grades: see sb/grades.js
          holds: { id: holding } }                       your portfolio, described in sb/folio.js
          sorts: { ticker: { id, to, at, del } },        where you say a holding belongs: see sb/where.js
          txns, accts, lines, payees, budget, books      your finances: see sb/finance.js
   Every record carries `at`, the time it was last edited; the newer
   one wins in a merge, and a removed record stays as a marker.
   This store leaves the device only locked with the person's
   passphrase (sb/ui/43_goals.js), or in a backup file they ask for.
   Weeks run Sunday to Saturday, like the planner's.
   ============================================================ */
var LIFE_KEY = "sb-life-v1", LIFE_PARTS = ["goals", "steps", "todos", "cards", "quotes", "days", "weeks", "links", "feeds", "classes", "scores", "extra", "holds", "txns", "accts", "lines", "payees", "budget", "books", "sorts"], LIFE_DONE_KEEP = 300;
var LIFE_AREAS = [["learning", "Learning", "✶"], ["career", "Career", "↗"], ["body", "Body and hockey", "◐"], ["life", "Life", "☼"]];
var LIFE_KINDS = [["steps", "Steps I tick off"], ["course", "Lessons in a course"], ["read", "Days I reach my reading goal"], ["study", "Study minutes"], ["sleep", "Full nights of sleep (WHOOP)"], ["train", "Workouts (WHOOP)"]];
/* a question kept from the news comes back after 2 days, then a week, a month and three months, like Polymath's */
var LIFE_GAPS = [2, 7, 30, 90];

function lfObj(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
function lfNum(x) { x = +x; return isFinite(x) ? x : 0; }
function lfNew() { return { v: 1, goals: {}, steps: {}, todos: {}, cards: {}, quotes: {}, days: {}, weeks: {}, links: {}, feeds: {}, classes: {}, scores: {}, extra: {}, holds: {}, txns: {}, accts: {}, lines: {}, payees: {}, budget: {}, books: {}, sorts: {} }; }
function lfCanon(x) {
  if (x === null || typeof x !== "object") return JSON.stringify(x);
  if (Array.isArray(x)) return "[" + x.map(lfCanon).join(",") + "]";
  return "{" + Object.keys(x).filter(function (k) { return x[k] !== undefined; }).sort().map(function (k) { return JSON.stringify(k) + ":" + lfCanon(x[k]); }).join(",") + "}";
}
/* unknown keys ride along, so an older device never drops what a newer one saved */
function lfNorm(x) {
  var out = Object.assign(lfNew(), lfObj(x) ? x : {});
  LIFE_PARTS.forEach(function (p) { var m = {}; if (lfObj(out[p])) Object.keys(out[p]).forEach(function (k) { if (lfObj(out[p][k])) m[k] = out[p][k]; }); out[p] = m; });
  return out;
}
/* the newer record; of two saved at the same moment, a fixed order */
function lfNewer(a, b) {
  if (!a) return b; if (!b) return a;
  if (lfNum(a.at) !== lfNum(b.at)) return lfNum(a.at) > lfNum(b.at) ? a : b;
  return lfCanon(a) >= lfCanon(b) ? a : b;
}
function lfMerge(a, b) {
  if (!lfObj(a)) return lfObj(b) ? lfNorm(b) : null; if (!lfObj(b)) return lfNorm(a);
  a = lfNorm(a); b = lfNorm(b);
  var m = lfCanon(a) >= lfCanon(b) ? Object.assign({}, b, a) : Object.assign({}, a, b);
  LIFE_PARTS.forEach(function (p) { var o = {}; Object.keys(a[p]).concat(Object.keys(b[p])).forEach(function (k) { o[k] = lfNewer(a[p][k], b[p][k]); }); m[p] = o; });
  /* finished to-dos: the newest few hundred are plenty */
  var old = Object.keys(m.todos).filter(function (k) { return m.todos[k].done || m.todos[k].del; }).sort(function (x, y) { return lfNum(m.todos[y].at) - lfNum(m.todos[x].at) || (x < y ? -1 : 1); });
  old.slice(LIFE_DONE_KEEP).forEach(function (k) { delete m.todos[k]; });
  return m;
}

function lfList(L, part) { return Object.keys(L[part]).map(function (k) { return L[part][k]; }).filter(function (x) { return !x.del; }); }
function lfGoals(L, done) { return lfList(L, "goals").filter(function (g) { return !!g.done === !!done; }).sort(function (a, b) { return lfNum(a.ord) - lfNum(b.ord) || (a.id < b.id ? -1 : 1); }); }
function lfSteps(L, gid) { return lfList(L, "steps").filter(function (s) { return (!gid || s.g === gid) && L.goals[s.g] && !L.goals[s.g].del; }).sort(function (a, b) { return a.day === b.day ? (a.id < b.id ? -1 : 1) : a.day < b.day ? -1 : 1; }); }
/* add n days to a day key, by the calendar */
function lfAdd(key, n) { var p = key.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2] + n, 12); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function lfWeek(key) { var p = key.split("-"); return lfAdd(key, -new Date(+p[0], +p[1] - 1, +p[2], 12).getDay()); }
function lfWeekDays(sun) { var out = []; for (var i = 0; i < 7; i++) out.push(lfAdd(sun, i)); return out; }

/* the steps on one day, with minutes, for the planner. A step not done by its day rolls on to today, and what was done today stays in view */
function lfStepsOn(L, key, today) {
  return lfSteps(L).filter(function (s) {
    if (!(s.min > 0) || L.goals[s.g].done) return false;
    if (s.done) return key === today && s.done === today;
    return key === today ? s.day <= today : s.day === key;
  });
}
/* where a goal stands in the week starting `sun`. facts: { lessons(ref), read, study(ref), nights, workouts } counted by the hub for that week.
   { n: done, of: target, word } */
function lfWeekOf(L, g, sun, facts) {
  if (g.kind === "course") return { n: facts.lessons(g.ref), of: Math.max(1, lfNum(g.n)), word: "lessons" };
  if (g.kind === "read") return { n: facts.read, of: Math.min(7, Math.max(1, lfNum(g.n))), word: "days" };
  if (g.kind === "sleep") return { n: facts.nights, of: Math.min(7, Math.max(1, lfNum(g.n))), word: "nights" };
  if (g.kind === "train") return { n: facts.workouts, of: Math.max(1, lfNum(g.n)), word: "workouts" };
  if (g.kind === "study") return { n: Math.round(facts.study(g.ref)), of: Math.max(1, lfNum(g.n)), word: "min" };
  var end = lfAdd(sun, 6), all = lfSteps(L, g.id).filter(function (s) { return s.done ? s.done >= sun && s.done <= end : s.day <= end; });
  return { n: all.filter(function (s) { return s.done; }).length, of: all.length, word: "steps" };
}
/* the open step that comes first */
function lfNext(L, gid) { return lfSteps(L, gid).filter(function (s) { return !s.done; })[0] || null; }

/* to-dos: what is late or due today first, then dated, then the rest in the order added; done ones only on the day they were done */
function lfTodos(L, today) {
  return lfList(L, "todos").filter(function (t) { return !t.idea && (!t.done || t.done === today); }).sort(function (a, b) {
    return !!a.done - !!b.done || (a.due || "9") .localeCompare(b.due || "9") || (a.id < b.id ? -1 : 1);
  });
}
/* "Essay by friday": a day at the end of what was typed is when it is due. { text, due, by } */
function lfWords(text, today) {
  var m = /^(.+?)[\s,]+(?:(by|due|on)\s+)?(today|tonight|tomorrow|(?:sun|mon|tues|wednes|thurs|fri|satur)day)[.!]?$/i.exec(text.trim()); if (!m) return { text: text.trim(), due: null, by: false };
  var w = m[3].toLowerCase(), d = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"].indexOf(w), n = w === "tomorrow" ? 1 : d < 0 ? 0 : (d - lfWeekday(today) + 7) % 7 || 7;
  return { text: m[1], due: lfAdd(today, n), by: !!m[2] && m[2].toLowerCase() !== "on" };
}
function lfWeekday(key) { var p = key.split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 12).getDay(); }
function lfLeft(L, today) { return lfTodos(L, today).filter(function (t) { return !t.done && t.due && t.due <= today; }).length; }

/* check-ins in a row, up to today or yesterday */
function lfStreak(L, today) { var k = L.days[today] ? today : lfAdd(today, -1), n = 0; while (L.days[k]) { n++; k = lfAdd(k, -1); } return n; }
/* the week to look back on is the last whole one. It is asked for from Sunday to Tuesday, and stays open on its page after that */
function lfReview(L, today) {
  var sun = lfWeek(today), last = lfAdd(sun, -7), first = lfGoals(L).some(function (g) { return g.on && g.on < sun; });
  return { week: last, done: !!L.weeks[last], ask: first && !L.weeks[last] && today <= lfAdd(sun, 2) };
}

/* questions kept from the News page */
function lfCardsDue(L, today) { return lfList(L, "cards").filter(function (c) { return c.due <= today; }).sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : a.id < b.id ? -1 : 1; }); }
function lfCardAnswer(c, got, today, now) {
  var step = got ? Math.min(LIFE_GAPS.length - 1, lfNum(c.step) + 1) : 0;
  return Object.assign({}, c, { step: step, due: lfAdd(today, got ? LIFE_GAPS[step] : 1), at: now });
}

/* ---- a line for the front page: yours and these take turns, one a day. Each is checked against the work it names ---- */
var LIFE_QUOTES = [
  ["If there is no struggle there is no progress.", "Frederick Douglass, West India Emancipation speech, 1857"],
  ["To strive, to seek, to find, and not to yield.", "Alfred, Lord Tennyson, Ulysses"],
  ["Great works are performed, not by strength, but perseverance.", "Samuel Johnson, Rasselas"],
  ["Ah, but a man's reach should exceed his grasp, or what's a heaven for?", "Robert Browning, Andrea del Sarto"],
  ["Our doubts are traitors, and make us lose the good we oft might win, by fearing to attempt.", "William Shakespeare, Measure for Measure"],
  ["If you can fill the unforgiving minute with sixty seconds' worth of distance run, yours is the Earth and everything that's in it.", "Rudyard Kipling, If"],
  ["We never know how high we are till we are called to rise.", "Emily Dickinson"],
  ["Lost time is never found again.", "Benjamin Franklin, Poor Richard's Almanack"],
  ["The art of being wise is the art of knowing what to overlook.", "William James, The Principles of Psychology"],
  ["If one advances confidently in the direction of his dreams, and endeavors to live the life which he has imagined, he will meet with a success unexpected in common hours.", "Henry David Thoreau, Walden"],
  ["Nothing great was ever achieved without enthusiasm.", "Ralph Waldo Emerson, Circles"],
  ["It is not that we have a short space of time, but that we waste much of it.", "Seneca, On the Shortness of Life"],
  ["First say to yourself what you would be; and then do what you have to do.", "Epictetus, Discourses"],
  ["Do not act as if thou wert going to live ten thousand years.", "Marcus Aurelius, Meditations"],
  ["Let us, then, be up and doing, with a heart for any fate.", "Henry Wadsworth Longfellow, A Psalm of Life"],
  ["I am the master of my fate, I am the captain of my soul.", "William Ernest Henley, Invictus"]
];
function lfQuote(L, today, skip) {
  var own = lfList(L, "quotes").sort(function (a, b) { return a.id < b.id ? -1 : 1; }).map(function (q) { return [q.text, q.by || "", q.id]; }), p = today.split("-"), n = Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5) + (skip || 0);
  /* with lines of your own, every other day is one of yours */
  if (own.length && n % 2) return own[Math.floor(n / 2) % own.length];
  return LIFE_QUOTES[(own.length ? n / 2 : n) % LIFE_QUOTES.length];
}

if (typeof module !== "undefined") module.exports = { LIFE_GAPS: LIFE_GAPS, lfNew: lfNew, lfNorm: lfNorm, lfMerge: lfMerge, lfCanon: lfCanon, lfGoals: lfGoals, lfSteps: lfSteps, lfAdd: lfAdd, lfWeek: lfWeek, lfWeekDays: lfWeekDays, lfStepsOn: lfStepsOn, lfWeekOf: lfWeekOf, lfNext: lfNext, lfTodos: lfTodos, lfLeft: lfLeft, lfWords: lfWords, lfStreak: lfStreak, lfReview: lfReview, lfCardsDue: lfCardsDue, lfQuote: lfQuote, LIFE_QUOTES: LIFE_QUOTES, lfCardAnswer: lfCardAnswer };
