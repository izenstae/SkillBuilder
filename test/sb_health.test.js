/* health: what the connector sends, the usual range, the advice and the patterns: sb/health.js */
const H = require("../sb/health.js"), { sampleHealth } = require("../tools/sample.js"); let n = 0, fails = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("  FAIL " + m); } }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ": " + JSON.stringify(a) + " is not " + JSON.stringify(b));
const T = "2027-01-20", back = i => H.hlAdd(T, -i), ctx = o => Object.assign({ ready: null, bed: 1350, rest: 8.5, game: null, fmt: m => "t" + m }, o);
const store = f => { const s = H.hlNew(); for (let i = 0; i < 60; i++) s.days[back(i)] = f(i); return s; };
const calm = i => ({ rec: 60, hrv: 70 + i % 5, rhr: 50 + i % 2, resp: 14.5, slept: 8.4, need: 8.5, bed: 1380, wake: 460, strain: 11 });
/* storing */
eq(Object.keys(H.hlNorm("x").days).length + Object.keys(H.hlNorm({ days: [1], workouts: 4, missing: "a" }).workouts).length, 0, "a broken store reads as an empty one");
eq(H.hlTake(H.hlNew(), { error: "x" }, T), null, "an answer with no days changes nothing");
let s = H.hlTake(H.hlNew(), { days: [{ d: T, rec: 200, hrv: "60", slept: 7, evil: "<b>" }, { d: "__proto__", rec: 5 }], workouts: [{ id: "a", d: T, min: 30, sport: "run" }, { d: T }], missing: ["cycles"] }, back(5));
eq([s.days, Object.keys(s.workouts)], [{ [T]: { slept: 7 } }, ["a"]], "only sensible readings are kept");
s = H.hlTake(s, { days: [{ d: T, strain: 9 }], workouts: [], missing: ["workout"] }, back(5)); eq([s.days[T], Object.keys(s.workouts).length], [{ slept: 7, strain: 9 }, 1], "a later answer adds to the day, and a permission taken away removes nothing");
s = H.hlTake(s, { days: [], workouts: [], missing: [] }, back(5)); eq(Object.keys(s.workouts).length, 0, "a workout deleted in WHOOP goes");
s = store(calm); for (let i = 60; i < 500; i++) s.days[back(i)] = { rec: 1 }; eq(Object.keys(H.hlTake(s, { days: [], missing: [] }, T).days).length, 400, "the oldest days make room"); ok(H.hlTake(s, { days: [], missing: [] }, T).days[T], "never the newest");
/* the usual */
s = store(calm); ok(!H.hlSigns(s.days, T).some(x => x.out), "a usual morning has no signs"); s.days[T] = Object.assign(calm(0), { rhr: 58, hrv: 45, resp: 14.7 });
eq(H.hlSigns(s.days, T).filter(x => x.bad).map(x => x.f), ["hrv", "rhr"], "far from the usual is a sign, a hair on a steady number is not"); s.days[T].hrv = 110; eq(H.hlSigns(s.days, T).filter(x => x.bad).map(x => x.f), ["rhr"], "a high HRV is not a bad one");
eq(H.hlUsual({ [back(1)]: { hrv: 50 }, [back(2)]: { hrv: 60 } }, "hrv", T), null, "two mornings are not a usual");
/* sleep and the clock */
eq([H.hlBed({ bed: 1380 }), H.hlBed({ bed: 45 }), H.hlWake({ bed: 1380, wake: 460 }), H.hlWake({ bed: 45, wake: 460 })], [-60, 45, 460, 460], "bedtimes either side of midnight sit side by side");
const st = H.hlSteady(store(i => Object.assign(calm(i), { bed: i % 2 ? 1430 : 10 })).days, T); ok(st.bedOff < 12 && Math.abs(st.bed) < 1, "11:50 pm and 12:10 am are 20 minutes apart, not a day");
ok(H.hlFull({ slept: 8, need: 8.5 }) && !H.hlFull({ slept: 7.9, need: 8.5 }) && !H.hlFull({ slept: 8 }), "a full night"); eq(H.hlSleep({}, T, 7), null, "no nights, no average"); eq(H.hlH(1.999), "2 h", "hours never read 60 minutes");
/* advice */
const ids = (S, c) => H.hlAdvice(S, T, ctx(c)).map(a => a.id); s = store(calm);
eq(ids(s), ["same"], "a good week needs nothing"); eq(ids(H.hlNew()), [], "and no data, no advice"); eq(ids(s, { ready: 80 }), ["hard"], "a green day gets the hard work"); eq(ids(s, { ready: 20 }), ["light"], "a red one gets less");
const short = store(i => Object.assign(calm(i), i < 7 ? { slept: 7 } : {})); eq(ids(short)[0], "short", "short nights ask for an earlier bed"); ok(/t1350/.test(H.hlAdvice(short, T, ctx())[0].t), "at the planned time");
ok(/2 nights left/.test(H.hlAdvice(short, T, ctx({ game: { in: 2, n: "vs Ripon" } }))[0].why) && !ids(short, { game: { in: 2, n: "x" } }).includes("short"), "before a game the nights left are counted, once"); ok(/1 night left|one night left/.test(H.hlAdvice(short, T, ctx({ game: { in: 1, n: "x" } }))[0].why), "one night is one");
s = store(calm); Object.assign(s.days[T], { rhr: 60, hrv: 40 }); eq(ids(s, { ready: 20 })[0], "signs", "two signs come first"); ok(!ids(s, { ready: 80 }).includes("hard"), "and call off the big day");
ok(ids(store(i => Object.assign(calm(i), { need: 9.2, slept: 9.1 })), {}).includes("rest"), "a need above the plan asks for more room"); ok(!ids(store(i => Object.assign(calm(i), { need: 9.2, slept: 9.1 })), { rest: 0 }).includes("rest"), "not when sleep planning is off");
ok(ids(store(i => Object.assign(calm(i), { strain: i < 8 ? 15 : 9 }))).includes("load"), "a heavy week"); ok(ids(store(i => Object.assign(calm(i), { bed: i % 2 ? 1320 : 60 }))).includes("steady"), "a wandering bedtime"); ok(H.hlAdvice(short, T, ctx({ ready: 10, game: { in: 1, n: "x" }, rest: 6 })).length === 3, "three at most");
/* patterns: found when they are there, and not when they are not */
const full = i => i % 2 === 0, S2 = store(i => Object.assign(calm(i), { slept: full(i) ? 8.6 : 6.5, rec: (full(i) ? 75 : 50) + i % 7 })), study = {}; for (let i = 0; i < 60; i++) study[back(i)] = { n: i < 50 ? 40 : 5, ok: i < 50 ? 30 + i % 3 : 0 };
let P = H.hlPatterns(S2, T, study, k => k === back(9)), by = k => P.find(p => p.id === k);
ok(by("sleep").say === "clear" && by("sleep").a > by("sleep").b + 20, "a real difference is found"); eq(by("study").say, "even", "no difference is called none"); eq([by("game").say, by("game").na], ["few", 1], "one game is too few to say"); eq(by("study").na + by("study").nb, 50, "a handful of answers is not a study day");
eq(H.hlCompare(Array(9).fill(5), Array(9).fill(5)).say, "even", "equal is equal"); let seed = 7, luck = 0; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 400; i++) if (H.hlCompare(Array.from({ length: 20 }, rnd), Array.from({ length: 20 }, rnd)).say === "clear") luck++; ok(luck < 14, "chance alone is rarely called clear: " + luck + " of 400");
/* a week */
s = store(calm); s.workouts.a = { id: "a", d: back(1), f: 0, min: 60 }; s.workouts.b = { id: "b", d: back(9), f: 0, min: 60 }; const W = H.hlWeek(s, [6, 5, 4, 3, 2, 1, 0].map(back)); eq([W.full, W.nights, W.workouts, W.min, W.rec], [7, 7, 1, 60, 60], "a week counts its nights and its workouts");
/* the sample is a likely one */
const now = new Date(2027, 0, 20, 9).getTime(), A = H.hlTake(H.hlNew(), sampleHealth(now), back(89)), B = H.hlTake(H.hlNew(), sampleHealth(now, true), back(89)); ok(Object.keys(A.days).length === 90 && H.hlAdvice(A, T, ctx()).length > 0 && H.hlAdvice(B, T, ctx()).some(a => a.id === "short" || a.id === "signs"), "the sample draws both kinds of week");
console.log("sb_health: " + n + " checks, " + fails + " failed"); process.exit(fails ? 1 : 0);
