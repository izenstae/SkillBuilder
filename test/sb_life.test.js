/* goals, steps, tasks, check-ins and quotes: sb/life.js */
const L = require("../sb/life.js"); let n = 0, fails = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("  FAIL " + m); } }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ": " + JSON.stringify(a) + " is not " + JSON.stringify(b));
const store = o => L.lfNorm(Object.assign(L.lfNew(), o));
eq([L.lfAdd("2027-02-28", 1), L.lfAdd("2027-03-14", 1), L.lfAdd("2027-01-01", -1)], ["2027-03-01", "2027-03-15", "2026-12-31"], "days add up over months, a clock change and a year");
eq([L.lfWeek("2027-01-06"), L.lfWeek("2027-01-03")], ["2027-01-03", "2027-01-03"], "weeks start on Sunday");
const goals = { g: { id: "g", title: "G", area: "career", kind: "steps", ref: "", n: 0, on: "2026-12-01", done: "", at: 5 } };
const A = store({ goals, steps: { a: { id: "a", g: "g", text: "one", min: 30, day: "2027-01-04", done: "", at: 1 }, b: { id: "b", g: "g", text: "two", min: 30, day: "2027-01-07", done: "", at: 1 } } });
const B = store({ goals, steps: { a: { id: "a", g: "g", text: "one", min: 30, day: "2027-01-04", done: "2027-01-05", at: 9 } }, todos: { t: { id: "t", text: "x", due: "", done: "", at: 3 } } });
/* two devices end up the same whichever syncs first, and nothing is lost */
eq(L.lfCanon(L.lfMerge(A, B)), L.lfCanon(L.lfMerge(B, A)), "the merge does not depend on the order");
const M = L.lfMerge(A, B); eq(L.lfCanon(L.lfMerge(M, M)), L.lfCanon(M), "or on repeating it");
ok(M.steps.a.done === "2027-01-05" && M.steps.b && M.todos.t, "the newer change wins and both sides' items stay");
eq(L.lfCanon(L.lfMerge(null, A)), L.lfCanon(A), "a device without the store changes nothing");
const gone = store({ goals: { g: Object.assign({}, goals.g, { del: true, at: 20 }) } }), D = L.lfMerge(M, gone);
ok(!L.lfGoals(D).length && !L.lfSteps(D).length && L.lfGoals(L.lfMerge(D, A)).length === 0, "a removed goal stays removed when an old copy syncs, and takes its steps out of sight");
/* steps in the plan */
eq(L.lfStepsOn(A, "2027-01-06", "2027-01-06").map(s => s.id), ["a"], "a step not done rolls on to today");
eq(L.lfStepsOn(A, "2027-01-07", "2027-01-06").map(s => s.id), ["b"], "a coming one waits for its day");
eq(L.lfStepsOn(M, "2027-01-05", "2027-01-05").map(s => s.id), ["a"], "one done today stays in view");
const W = L.lfWeekOf(M, M.goals.g, "2027-01-03", {}); eq([W.n, W.of], [1, 2], "a goal's week counts its steps");
eq(L.lfWeekOf(M, { kind: "course", ref: "sv", n: 3 }, "2027-01-03", { lessons: () => 2 }), { n: 2, of: 3, word: "lessons" }, "a course goal counts lessons passed");
/* check-ins, the review, quotes */
eq([L.lfStreak(store({ days: { "2027-01-04": { at: 1 }, "2027-01-05": { at: 1 } } }), "2027-01-06"), L.lfStreak(store({}), "2027-01-06")], [2, 0], "evenings in a row, with tonight still open");
eq([L.lfReview(A, "2027-01-03").ask, L.lfReview(A, "2027-01-07").ask, L.lfReview(store({ goals, weeks: { "2026-12-27": { k: "2027-01-03", at: 1 } } }), "2027-01-03").ask], [true, false, false], "the review is asked for from Sunday, once");
ok(L.LIFE_QUOTES.length === 366 && L.LIFE_QUOTES.every(q => q[0] && q[1] && q[0].length <= 180), "366 quotes, and every one says who said it");
const yearOf = (y, len) => Array.from({ length: len }, (_, i) => L.lfQuote(store({}), L.lfAdd(y + "-01-01", i), 0));
const leap = yearOf(2028, 366), plain = yearOf(2027, 365);
eq([new Set(leap.map(q => q[0])).size, new Set(plain.map(q => q[0])).size], [366, 365], "a different quote every day of the year, leap day too");
eq(new Set(Array.from({ length: 366 }, (_, i) => L.lfQuote(store({}), "2027-01-04", i)[0])).size, 366, "Another walks the whole collection");
{ const last = {}; let near = 999; leap.concat(leap).forEach((q, i) => { const who = q[1].split(",")[0]; if (who in last) near = Math.min(near, i - last[who]); last[who] = i; }); ok(near >= 12, "one author's lines are days apart: " + near); }
ok(L.lfQuote(A, "2027-01-04", 0)[0] === L.lfQuote(A, "2027-01-04", 0)[0] && L.lfQuote(A, "2027-01-04", 0)[0] !== L.lfQuote(A, "2027-01-05", 0)[0], "one quote a day");
const Q = store({ quotes: { q: { id: "q", text: "Mine", by: "", at: 1 } } }), two = [L.lfQuote(Q, "2027-01-04", 0)[0], L.lfQuote(Q, "2027-01-05", 0)[0]]; ok(two.filter(x => x === "Mine").length === 1 && two.every(Boolean), "your own take every other day");
ok(L.lfNorm({ goals: 3, steps: null, todos: [1] }).goals && Object.keys(L.lfNorm({ goals: 3 }).goals).length === 0, "a broken store reads as an empty one");
/* what is typed */
eq([L.lfWords("Essay draft by friday", "2027-01-06"), L.lfWords("Call Sam tomorrow", "2027-01-06"), L.lfWords("Today", "2027-01-06"), L.lfWords("Read The Friday Book", "2027-01-06"), L.lfWords("Skate on wednesday", "2027-01-06")], [{ text: "Essay draft", due: "2027-01-08", by: true }, { text: "Call Sam", due: "2027-01-07", by: false }, { text: "Today", due: null, by: false }, { text: "Read The Friday Book", due: null, by: false }, { text: "Skate", due: "2027-01-13", by: false }], "a day at the end is when it is due");
ok(!L.lfTodos(store({ todos: { i: { id: "i", text: "x", idea: true, due: "", done: "", at: 1 } } }), "2027-01-06").length, "an idea is not a task");
console.log("sb_life: " + n + " checks, " + fails + " failed"); process.exit(fails ? 1 : 0);
