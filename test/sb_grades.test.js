/* grades: standing, dropped scores, what the final has to be, and the planner's extra time: sb/grades.js */
const G = require("../sb/grades.js"), L = require("../sb/life.js"), S = require("../sb/school.js"), P = require("../sb/planner.js"); let n = 0, fails = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("  FAIL " + m); } }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ": " + JSON.stringify(a) + " is not " + JSON.stringify(b));
let k = 0; const store = (scores, classes) => L.lfNorm(Object.assign(L.lfNew(), { classes: classes || {}, scores: Object.fromEntries(scores.map(s => { const id = "s" + (100 + k++); return [id, { id, c: s[0], p: s[1], n: "", got: s[2], of: s[3], day: "2027-01-1" + (k % 9), at: 1 }]; })) }));
const sc = S.SCHOOL_COURSES.find(c => c.id === "math250"), at = (scores, rec) => { const D = store(scores, rec); const c = G.grClass(D, "math250", sc); return [c, G.grStand(D, c)]; }, M = (p, got, of) => ["math250", p, got, of];
/* what is typed */
eq(["18/20", "18 of 20", "92%", "92.5", " 9,5 / 10 ", "21/20"].map(G.grParse), [{ got: 18, of: 20 }, { got: 18, of: 20 }, { got: 92, of: 100 }, { got: 92.5, of: 100 }, { got: 9.5, of: 10 }, { got: 21, of: 20 }], "scores as they are written");
eq(["", "A", "18/0", "-5", "50/20", "1/2/3"].map(G.grParse), [null, null, null, null, null, null], "anything else is refused");
/* the class as the syllabus has it */
let [c, st] = at([]); eq([c.parts.map(p => [p.id, p.w, p.drop]), c.fin, c.goal, st.now, st.sum], [[["midterm", 25, 0], ["final", 25, 0], ["reading-quizzes", 25, 3], ["homework-presentations", 25, 0]], "final", 90, null, 100], "MATH 250's weights come from its entry");
eq([G.grNeed(c, st, 90), G.grGap(c, st)], [null, 0], "with no scores nothing is said and no time is added");
eq(G.grFinal([{ id: "a", n: "Final Exam" }, { id: "b", n: "Final Project" }]), "a", "the exam is the final, not the project");
/* standing */
[c, st] = at([M("midterm", 80, 100), M("homework-presentations", 18, 20)]); eq([G.grRound(st.now), st.done, st.all], [85, .5, false], "only graded parts count so far");
[c, st] = at([10, 4, 9, 5, 6].map(x => M("reading-quizzes", x, 10))); eq([st.parts[2].pct, st.parts[2].out.length], [95, 3], "the three lowest quizzes are dropped");
[c, st] = at([M("reading-quizzes", 6, 10), M("reading-quizzes", 8, 10)]); eq(st.parts[2].pct, 80, "but one score always counts");
/* the final */
[c, st] = at([M("midterm", 80, 100), M("reading-quizzes", 10, 10), M("homework-presentations", 90, 100)]);
eq(G.grNeed(c, st, 90), 90, "80, 100 and 90 leave 90 for the final"); eq([G.grWith(c, st, 90).pct, G.grWith(c, st, 90).letter], [90, "A−"], "and it gives exactly that");
eq(G.grNeed(c, st, 60), -30, "safe already"); ok(G.grNeed(c, st, 93) > 100, "out of reach"); eq(G.grRest(c, st, 90), null, "with only the final left there is one number");
for (let i = 0; i < 200; i++) { const r = () => 40 + Math.random() * 60; [c, st] = at([M("midterm", 80 + Math.random() * 20, 100), M("reading-quizzes", r(), 100), M("homework-presentations", r(), 100)]); const goal = 60 + Math.random() * 35, x = G.grNeed(c, st, goal); if (G.grWith(c, st, x).pct < goal - 1e-6 || G.grWith(c, st, x - .11).pct >= goal) { ok(false, "the needed score is the lowest that is enough"); break; } if (i === 199) ok(true, ""); }
/* the syllabus's rule: a B− or higher needs one on the midterm or the final */
[c, st] = at([M("midterm", 60, 100), M("reading-quizzes", 100, 100), M("homework-presentations", 100, 100)]);
eq([G.grNeed(c, st, 80), G.grWith(c, st, 70), G.grWith(c, st, 80).letter], [80, { pct: 82.5, letter: "C+" }, "B"], "after a low midterm the final has to be a B− itself");
[c, st] = at([M("reading-quizzes", 9, 10)]); eq([G.grRest(c, st, 90), G.grNeed(c, st, 90)], [90, 90], "early on, the rest is taken at the average so far");
/* letters, cutoffs, odd weights */
eq([89.96, 89.94, 59, 101].map(x => G.grLetter({ cuts: {} }, x)), ["A−", "B+", "F", "A"], "letters go by the number shown"); eq(G.grLetter({ cuts: { A: 90, "A−": 87 } }, 91), "A", "a professor's own cutoffs");
const own = { x: { id: "x", own: true, name: "Econ", parts: [{ id: "p", n: "Paper", w: 30 }, { id: "f", n: "Final", w: 60 }], goal: 85, cuts: {}, fin: "f", at: 1 } }, D2 = store([["x", "p", 70, 100]], own), c2 = G.grClass(D2, "x", null), s2 = G.grStand(D2, c2);
eq([s2.sum, G.grNeed(c2, s2, 85), c2.gate], [90, 92.5, null], "weights that miss 100 count in proportion"); eq(G.grClass(D2, "nope", null), null, "no such class");
/* removed scores stay removed, and two devices agree */
const A = store([M("midterm", 80, 100)]), id = Object.keys(A.scores)[0], B = L.lfNorm(JSON.parse(JSON.stringify(A))); B.scores[id].del = true; B.scores[id].at = 5; const Mg = L.lfMerge(A, B);
eq([L.lfCanon(Mg) === L.lfCanon(L.lfMerge(B, A)), G.grScores(Mg, "math250").length], [true, 0], "a removed score stays removed in either order");
const old = JSON.parse(JSON.stringify(A)); delete old.scores; delete old.classes; delete old.extra; eq(Object.keys(L.lfMerge(old, A).scores), [id], "a copy saved before there were grades takes nothing away");
/* more time for the course that needs it */
eq([G.grMore([{ id: "a", gap: 2 }, { id: "b", gap: 8 }]), G.grMore([{ id: "a", gap: 5 }, { id: "b", gap: 8 }]), G.grMore([{ id: "a", gap: 0 }])], [{ b: 30, a: 15 }, { b: 30, a: 15 }, {}], "15 or 30 minutes, the furthest below first, 45 in all");
const now = new Date(2027, 0, 20, 9).getTime(), ids = () => S.schOrder(now).map(x => x.id); eq(ids(), ["math250", "stat455"], "the usual order"); S.schNeed.stat455 = { min: 30, why: "" }; eq(ids(), ["stat455", "math250"], "the course that needs time goes first"); delete S.schNeed.stat455;
const free = Object.assign(P.plDefault(), { cap: 90, share: 0, rest: 0 }), day = "2027-01-20", soft = () => ({ skill: "school:m", kind: "apply", id: "more", school: true, soft: true, min: 30, label: "x", why: "" }), firm = m => ({ skill: "school:m", kind: "lesson", id: "l", school: true, min: m, label: "l", why: "" });
const plan = (fixed, S2, more) => P.plPlan(Object.assign({}, free, S2), 3, {}, {}, day, Object.assign({ fixed }, more)), get = p => p.blocks.find(b => b.soft);
eq([get(plan([soft()])).min, get(plan([soft(), firm(50)])).min], [30, 20], "extra practice takes at most half of what school leaves");
ok(get(plan([soft(), firm(85)])).deferred && !plan([soft(), firm(85)]).over, "and never pushes a full day over its limit");
ok(get(plan([soft()], { week: Object.assign({}, free.week, { 3: [{ n: "Game vs Ripon", k: "game", f: "19:00", t: "21:00" }] }) })).deferred, "none on a game day");
ok(plan([soft(), firm(40)]).blocks[0].kind === "lesson", "lessons get their place in the day first");
console.log("sb_grades: " + n + " checks, " + fails + " failed"); process.exit(fails ? 1 : 0);
