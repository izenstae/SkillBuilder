/* search: every lesson, word, term, task and goal can be found by its name, and the best answer comes first (sb/search.js) */
const vm = require("vm"), fs = require("fs"), path = require("path"), ctx = vm.createContext({ console, Math, Date });
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log("  FAIL " + m); } };
const load = f => vm.runInContext(fs.readFileSync(path.join(__dirname, "../sb", f), "utf8").replace(/\nif \(typeof module[\s\S]*$/, ""), ctx, { filename: f });
/* the modules the hub is built from, in the build's own order, up to the last course */
const files = fs.readFileSync(path.join(__dirname, "../build.js"), "utf8").match(/\["lang\.js"[\s\S]*?\]/)[0].match(/[\w]+\.js/g);
const shared = ["srs.js", "ease.js", "game.js", "level.js", "sync.js"].map(f => "../src/" + f); shared.concat(files, "search.js").forEach(load);
const { fndFold, fndNear, fndWhy, fndMeanings } = ctx;
const list = [].concat(...ctx.COURSE_ORDER.map(id => ctx.fndCourse(ctx.COURSES[id]))).map(ctx.fndPrep);
const first = (q, l) => { const R = ctx.fndSearch(l || list, q, 0); return R.groups[0] ? R.groups[0].items[0] : {}; };
ok(fndFold("  Göra, AÑOS! ") === "gora anos" && fndFold("שָׁלוֹם") === fndFold("שלום") && fndFold("don't") === "dont", "accents, points, case and punctuation do not matter");
ok(["gora", "göra", "GÖRA"].every(q => first(q).title === "göra"), "gora finds göra");
ok(first("shalom").k === "he" && first("שלום").k === "he", "a Hebrew word by its sound or without its points");
ok(Array.from(fndMeanings("to do, to make (a thing)")).includes("make"), "a word answers to each of its meanings");
ok([["tabl", "table"], ["tabel", "table"], ["tible", "table"], ["ttable", "table"], ["table", "table"]].every(x => fndNear(x[0], x[1])) && !fndNear("tab", "table") && !fndNear("elbat", "table"), "one slip apart, no more");
const near = ctx.fndSearch(list, "eigenvlaue", 0); ok(near.near && near.n > 0, "a typo still finds the closest");
ok(ctx.fndSearch(list, "zzqxv", 0).n === 0 && ctx.fndSearch(list, "  !", 0).n === 0, "nonsense finds nothing");
const deep = list.find(x => x.kind === "lesson" && x.plain.length > 400), odd = deep.b.split(" ").find(w => w.length > 7 && !(deep.t + deep.s + deep.a.join(" ")).includes(w)); ok(fndWhy(deep, odd) && fndFold(fndWhy(deep, odd)).includes(odd) && !fndWhy(deep, deep.title), "a match inside a lesson shows the words around it");
/* everything is findable by its own name, and leads to a lesson that exists */
const keys = new Map(); list.forEach(x => { const k = x.kind + "|" + x.t; keys.set(k, (keys.get(k) || 0) + 1); });
const sample = list.filter((x, i) => x.kind !== "word" || i % 9 === 0);
sample.forEach(x => { const R = ctx.fndSearch(list, x.title, 0); ok(R.groups.some(g => g.kind === x.kind && g.items.slice(0, Math.max(4, keys.get(x.kind + "|" + x.t))).includes(x)), x.k + " " + x.kind + " \"" + x.title + "\" is among the first of its kind"); });
list.forEach(x => { const m = x.href.match(/^#\/c\/(\w+)\/learn\/(.+)$/); if (m) ok(ctx.COURSES[m[1]].lessonById[m[2]], x.title + " opens a lesson that exists: " + x.href); });
/* yours */
const L = ctx.lfNorm({ goals: { g: { id: "g", title: "Land an internship", area: "career", at: 1 }, x: { id: "x", title: "Gone", del: true, at: 1 } }, steps: { s: { id: "s", g: "g", text: "Draft the letter", day: "2027-01-05", at: 1 }, y: { id: "y", g: "x", text: "Gone step", day: "2027-01-05", at: 1 } }, todos: { t: { id: "t", text: "Email the registrar", due: "2027-01-06", at: 1 }, i: { id: "i", text: "Podcast on goalies", idea: true, at: 1 }, o: { id: "o", text: "Old errand", done: "2026-11-01", at: 1 }, r: { id: "r", text: "Removed errand", del: true, at: 1 } }, days: { "2027-01-04": { ok: "private words", at: 1 } } });
const mine = ctx.fndLife(L, "2027-01-05").map(ctx.fndPrep), all = mine.concat(list);
ok(first("registrar", all).title === "Email the registrar" && first("internship", all).href === "#/goals/g/g" && first("draft letter", all).seek === "Draft the letter" && first("goalies", all).sub === "Idea", "tasks, goals, steps and ideas are found");
ok(!mine.some(x => /Gone|Old|Removed|private/.test(x.title + x.sub)), "removed items, long-done tasks and check-ins stay out");
const t0 = performance.now(); for (const q of ["e", "to be", "pot odds", "eigenvalue of a map"]) ctx.fndSearch(all, q, 0); const ms = (performance.now() - t0) / 4; ok(ms < 150, "a search takes " + ms.toFixed(0) + " ms");
console.log("search: " + (n - fails) + "/" + n + " passed, " + list.length + " entries, " + ms.toFixed(0) + " ms a search"); process.exit(fails ? 1 : 0);
