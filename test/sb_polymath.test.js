/* Polymath: the streak, missed days, time zones and clock changes, the queue, finishing a book, and saved data. */
var M = require("../sb/polymath.js"), seed = require("../sb/polymath_seed.js").pmSeed, fs = require("fs"), path = require("path"), cp = require("child_process");
var n = 0, fails = 0; function ok(c, m) { n++; if (!c) { fails++; console.log("  FAIL " + m); } }
function eq(a, b, m) { ok(a === b, m + " (got " + a + ", want " + b + ")"); }
var id = 0; function read(P, k, pages, b) { var e = { id: "e" + ++id, t: id, k: k, kind: "read", b: b || "mastery", n: pages, at: id }; P.log[e.id] = e; return e; }
function st(days, today) { return M.pmStreak(days, 2, today); }

/* streak */
eq(st({}, "2026-12-25").days, 0, "no reading, no streak");
eq(st({ "2026-12-23": 20, "2026-12-24": 2, "2026-12-25": 3 }, "2026-12-25").days, 3, "two pages keeps the day");
eq(st({ "2026-12-23": 20, "2026-12-24": 1, "2026-12-25": 3 }, "2026-12-25").days, 2, "one page is a missed day, forgiven");
var f = st({ "2026-12-22": 5, "2026-12-23": 5 }, "2026-12-25"); ok(f.days === 2 && f.forgiven, "yesterday missed, today still open: alive");
eq(st({ "2026-12-22": 5, "2026-12-23": 5 }, "2026-12-26").days, 0, "two missed in a row break it");
eq(st({ "2026-12-22": 5, "2026-12-23": 5, "2026-12-26": 5 }, "2026-12-26").days, 1, "after a break it starts at one");
eq(st({ "2026-12-22": 5, "2026-12-23": 5, "2026-12-26": 5 }, "2026-12-26").best, 2, "the best run is remembered");
eq(st({ "2026-12-20": 5, "2026-12-22": 5, "2026-12-24": 5 }, "2026-12-25").days, 3, "single misses are each forgiven");
eq(st({ "2026-12-24": 5 }, "2026-12-25").days, 1, "today not read yet does not break it"); ok(!st({ "2026-12-24": 5 }, "2026-12-25").forgiven, "nothing to forgive when yesterday was read");
eq(st({ "2026-12-31": 5, "2027-01-01": 5 }, "2027-01-01").days, 2, "across the new year"); eq(st({ "2028-02-28": 5, "2028-02-29": 5, "2028-03-01": 5 }, "2028-03-01").days, 3, "across a leap day");
eq(st({ "2026-12-24": 5, "2026-12-26": 9 }, "2026-12-25").days, 1, "a day ahead (after flying west) is not counted early");

/* the same calendar in every zone, through both clock changes */
["America/Chicago", "America/New_York", "Europe/Stockholm", "Asia/Jerusalem", "Pacific/Auckland", "Pacific/Honolulu", "America/Santiago", "UTC"].forEach(function (tz) {
  var out = cp.execFileSync(process.execPath, ["-e", "const M=require(process.argv[1]);let k='2026-01-01',n=0,days={};while(k<'2027-01-01'){days[k]=2;k=M.pmStep(k,1);n++}console.log(n,Object.keys(days).length,M.pmStreak(days,2,'2026-12-31').days,M.pmStep('2026-03-09',-1),M.pmStep('2026-10-31',1))", require.resolve("../sb/polymath.js")], { env: Object.assign({}, process.env, { TZ: tz }), encoding: "utf8" }).trim();
  eq(out, "365 365 365 2026-03-08 2026-11-01", tz + ": every day of the year counts once");
});

/* goals and Busy Mode */
var P = seed(); eq(M.pmGoalOn(P, "2026-12-25"), 20, "20 pages now"); eq(M.pmGoalOn(P, "2027-01-03"), 20, "through January 3"); eq(M.pmGoalOn(P, "2027-01-04"), 10, "10 from January 4");
P.days["2026-12-25"] = { busy: true, at: 1 }; var d = M.pmDay(P, "2026-12-25"); ok(d.goal === 2 && d.deepNeed === 0, "Busy Mode is the minimum, no practice"); eq(M.pmDay(P, "2026-12-26").goal, 20, "and only for its day");
read(P, "2026-12-25", 2); ok(M.pmDay(P, "2026-12-25").done, "two pages finish a busy day");
var e2 = read(P, "2026-12-25", 10); e2.del = true; eq(M.pmDay(P, "2026-12-25").read, 2, "undo takes the pages back"); eq(M.pmPos(P, P.books.mastery), 2, "and the place in the book");
read(P, "2026-12-25", 1, "torah"); eq(M.pmDay(P, "2026-12-25").read, 2, "a weekend portion is not a page"); eq(M.pmPos(P, P.books.torah), 28, "but it moves its own book");

/* the seed */
P = seed(); eq(M.pmActive(P).id, "mastery", "Mastery is active"); eq(M.pmQueue(P).length, 13, "thirteen queued");
eq(M.pmQueue(P).map(function (b) { return b.id; }).join(), "sixeasy,ivan,atomic,structures,plato,nietzsche,silk,copland,vital,gombrich,leonardo,middlemarch,geb", "in the order asked for");
eq(M.pmClashes(P).length, 0, "Plato then Nietzsche does not warn"); eq(M.pmQueue(P).filter(function (b) { return !(b.pages > 0); }).length, 0, "every book has a length");
eq(M.pmPart(P, P.books.nietzsche).title, "Genealogy of Morals", "Genealogy first"); read(P, "2026-12-25", 163, "nietzsche"); eq(M.pmPart(P, P.books.nietzsche).title, "Beyond Good and Evil", "then Beyond Good and Evil");
ok(P.books.nietzsche.parts.reduce(function (a, x) { return a + x.pages; }, 0) === P.books.nietzsche.pages, "its parts add up");

/* the queue */
P = seed(); M.pmMove(P, "silk", 2, 5); eq(M.pmQueue(P)[2].id, "silk", "moved up"); var cl = M.pmClashes(P); ok(cl.length === 1 && cl[0].b.id === "atomic", "two histories in a row warn");
M.pmMove(P, "nietzsche", 0, 6); M.pmMove(P, "plato", 1, 7); ok(M.pmClashes(P).some(function (c) { return c.b.id === "plato"; }), "the exemption is for that order only");
ok(!M.pmMove(P, "nietzsche", -4, 8) && M.pmQueue(P).length === 13, "off the end does nothing");
P = seed(); read(P, "2026-12-25", 40); M.pmActivate(P, "vital", 9); ok(M.pmActive(P).id === "vital" && M.pmBooks(P, "active").filter(function (b) { return b.track === "main"; }).length === 1 && M.pmQueue(P)[0].id === "mastery" && M.pmPos(P, P.books.mastery) === 40, "one active book; the other waits at the front with its page");

/* projected finishes */
P = seed(); var pr = M.pmProject(P, "2026-12-25"); eq(pr.mastery, "2027-01-20", "368 pages: ten days at 20, then 10 a day"); eq(pr.sixeasy, "2027-02-07", "the next book follows on");
read(P, "2026-12-25", 25); eq(M.pmProject(P, "2026-12-25").mastery, "2027-01-20", "reading ahead today counts, with no more expected today"); P = seed(); P.books.sixeasy.pages = 0; ok(!M.pmProject(P, "2026-12-25").ivan, "no date past a book of unknown length");
P = seed(); for (var i = 0; i < 6; i++) read(P, M.pmStep("2026-12-19", i), 7); eq(M.pmPace(P, "2026-12-24"), null, "no pace before a week"); read(P, "2026-12-25", 7); eq(M.pmPace(P, "2026-12-25"), 7, "then the real one"); eq(M.pmPace(P, "2026-12-26"), 7, "today unread does not lower it");

/* finishing */
P = seed(); eq(M.pmFinish(P, "mastery", ["a", "b", "  ", "d"], 10, "2026-12-25"), null, "a blank answer does not finish a book"); eq(P.books.mastery.status, "active", "it stays open");
read(P, "2026-12-25", 368); eq(P.books.mastery.status, "active", "reading every page does not finish it either");
var R = M.pmFinish(P, "mastery", ["a", "b", "c", "d"], 10, "2026-12-25"); ok(P.books.mastery.status === "finished" && R.next.id === "sixeasy" && M.pmActive(P).id === "sixeasy", "four answers do, and the next book opens");
eq(P.notes.mastery.draft, false, "the note is no longer a draft"); M.pmFinish(P, "mastery", ["a2", "b", "c", "d"], 20, "2026-12-26"); ok(P.notes.mastery.a[0] === "a2" && P.books.mastery.finished === "2026-12-25" && M.pmActive(P).id === "sixeasy", "editing the note later changes only the note");

/* saved data */
var A = seed(), B = seed(); read(A, "2026-12-25", 10); read(B, "2026-12-25", 5); A.set = Object.assign({}, A.set, { cue: "after lunch", at: 50 }); B.books.geb.pages = 777; B.books.geb.at = 40; A.notes.ivan = { b: "ivan", a: ["x"], draft: true, at: 3 }; M.pmActivate(A, "ivan", 60); M.pmActivate(B, "vital", 70);
var AB = M.pmMerge(A, B), BA = M.pmMerge(B, A); eq(M.pmCanon(AB), M.pmCanon(BA), "merge is commutative"); eq(M.pmCanon(M.pmMerge(AB, A)), M.pmCanon(AB), "and idempotent"); eq(M.pmCanon(M.pmMerge(AB, B)), M.pmCanon(AB), "both ways");
eq(M.pmPagesByDay(AB)["2026-12-25"], 15, "pages from both devices add up"); ok(AB.set.cue === "after lunch" && AB.books.geb.pages === 777, "newer settings and edits win over the seed"); eq(M.pmBooks(AB, "active").filter(function (b) { return b.track === "main"; }).map(function (b) { return b.id; }).join(), "vital", "two active books become one, the later choice");
var gone = JSON.parse(JSON.stringify(AB)); Object.keys(gone.log)[0] && (gone.log[Object.keys(gone.log)[0]].del = true, gone.log[Object.keys(gone.log)[0]].at = 9e9); ok(M.pmLog(M.pmMerge(gone, AB)).length === 1, "an undone entry stays undone");
var W = seed(); W.epoch = 99; eq(M.pmLog(M.pmMerge(AB, W)).length, 0, "a reset wins"); eq(M.pmCanon(M.pmMerge(null, A)), M.pmCanon(M.pmNorm(A)), "one side empty"); eq(M.pmMerge(null, null), null, "both empty");
eq(M.pmCanon(M.pmNorm(JSON.parse(JSON.stringify(A)))), M.pmCanon(M.pmNorm(A)), "a save and a load change nothing");
[{}, { books: null, log: [1], days: "x", set: { goals: [] } }, { log: { a: { k: "nonsense", n: "x" } }, books: { b: { pages: "many" } } }, []].forEach(function (bad, i) { try { var N = M.pmNorm(bad); M.pmDay(N, "2026-12-25"); M.pmProject(N, "2026-12-25"); M.pmStreak(M.pmPagesByDay(N), 2, "2026-12-25"); ok(true, ""); } catch (e) { ok(false, "damaged data " + i + ": " + e.message); } });

/* recall: 2 days, a week, a month, three months */
function fin(P, id, day) { return M.pmFinish(P, id, ["main", "disagree", "gain", "connect"], 1000, day); }
var rn = 0; function rev(P, c, k, r, t) { var x = { id: "r" + ++rn, c: c, k: k, t: t || rn, r: r, at: rn }; P.revs[x.id] = x; return x; }
P = seed(); fin(P, "mastery", "2026-12-25"); eq(M.pmBookCards(P, "mastery").length, 4, "a finished note gives four questions"); eq(M.pmAnswer(P, P.cards["mastery:0"]), "main", "answered by the note");
eq(M.pmRecall(P, "2026-12-26").due.length, 0, "not the next day"); eq(M.pmRecall(P, "2026-12-26").next, "2026-12-27", "says when"); eq(M.pmRecall(P, "2026-12-27").due.length, 4, "two days later, all four");
var C0 = "mastery:0", due = function () { return M.pmSchedule(P)[C0].due; };
rev(P, C0, "2026-12-27", "got"); eq(due(), "2027-01-03", "got it: a week"); eq(M.pmRecall(P, "2026-12-27").due.length, 3, "and it leaves today's list");
rev(P, C0, "2027-01-03", "got"); eq(due(), "2027-02-02", "then a month"); rev(P, C0, "2027-02-02", "got"); eq(due(), "2027-05-03", "then three months"); rev(P, C0, "2027-05-03", "got"); eq(due(), "2027-08-01", "and every three months after");
rev(P, C0, "2027-08-10", "partly"); eq(due(), "2027-11-08", "partly, nine days late: the same wait, from the day it was answered"); var miss = rev(P, C0, "2027-11-08", "missed"); eq(due(), "2027-11-10", "missed: back to two days"); rev(P, C0, "2027-11-10", "got"); eq(due(), "2027-11-17", "and up the ladder again");
miss.del = true; ok(due() > "2027-12-01", "an undone answer is as if never given");
P = seed(); fin(P, "mastery", "2026-12-25"); rev(P, C0, "2026-12-27", "got", 5); rev(P, C0, "2026-12-27", "got", 6); eq(due(), "2027-01-03", "answered on two devices the same day, it moves one step"); eq(M.pmAccuracy(P, "2026-12-01", "2026-12-31").n, 2, "both count for accuracy");
rev(P, "mastery:1", "2026-12-27", "partly"); rev(P, "mastery:2", "2026-12-27", "missed"); eq(M.pmAccuracy(P, "2026-12-27", "2026-12-27").pct, 63, "two right, a half and a miss"); eq(M.pmAccuracy(P, "2025-01-01", "2025-02-01").pct, null, "no answers, no score");
fin(P, "mastery", "2027-01-20"); eq(M.pmBookCards(P, "mastery").length, 4, "editing the note makes no second set"); eq(due(), "2027-01-03", "or a new schedule");
P.notes.mastery.gaps = "why ten years"; ok(M.pmGapCard(P, "mastery", 5, "2026-12-26") && /why ten years/.test(P.cards["mastery:gap"].q), "a gap becomes the fifth question"); eq(M.pmGapCard(P, "mastery", 6, "2026-12-26"), null, "once");
["mastery:0", "mastery:1", "mastery:2", "mastery:3", "mastery:gap"].forEach(function (k) { P.cards[k].del = true; }); eq(M.pmMakeCards(P, "2027-01-01"), 0, "removed questions are not made again");
P = seed(); P.notes.mastery = { b: "mastery", a: ["x", "", "", ""], draft: true, at: 1 }; eq(M.pmMakeCards(P, "2026-12-25"), 0, "a draft asks nothing"); P.notes.mastery.draft = false; P.books.mastery.finished = "2026-12-20"; eq(M.pmMakeCards(P, "2026-12-26"), 4, "a note from before this version gets its questions"); eq(P.cards[C0].k, "2026-12-20", "dated from when the book was finished");
P.books.mastery.del = true; eq(M.pmRecall(P, "2027-01-20").due.length, 0, "a removed book asks nothing");
["Asia/Jerusalem", "Pacific/Auckland", "America/Chicago", "Europe/Stockholm"].forEach(function (tz) { eq(cp.execFileSync(process.execPath, ["-e", "const M=require(process.argv[1]);const P=M.pmEmpty();P.cards.c={id:'c',b:'b',q:'q',k:'2027-03-10',ord:0,at:0};P.revs.a={id:'a',c:'c',k:'2027-03-12',t:1,r:'got',at:1};P.revs.b={id:'b',c:'c',k:'2027-03-19',t:2,r:'got',at:1};P.revs.d={id:'d',c:'c',k:'2027-10-20',t:3,r:'missed',at:1};P.revs.e={id:'e',c:'c',k:'2027-10-31',t:4,r:'got',at:1};console.log(M.pmSchedule(P).c.due, M.pmWeekend('2027-03-13').join(), M.pmWeekend('2027-03-14').join(), M.pmWeekend('2027-03-15'))", require.resolve("../sb/polymath.js")], { env: Object.assign({}, process.env, { TZ: tz }), encoding: "utf8" }).trim(), "2027-11-07 2027-03-13,2027-03-14 2027-03-13,2027-03-14 null", tz + ": recall and weekends across clock changes"); });

/* deep fields: evidence moves a level, time never does */
var wn = 0; function piece(P, f, kind, more) { var w = Object.assign({ id: "w" + ++wn, f: f, type: "piece", kind: kind, title: "t", what: "shows it", k: "2027-01-" + ("0" + wn).slice(-2), ord: wn, at: wn }, more || {}); P.work[w.id] = w; return w; }
P = seed(); P.log.big = { id: "big", t: 1, k: "2026-12-25", kind: "deep", f: "phys", n: 60000, at: 1 }; ok(M.pmLevel(P, "phys").name === "Exposed" && !M.pmLevel(P, "phys").ready, "a thousand hours alone do not move a level"); eq(M.pmAdvance(P, "phys", 1), null, "and cannot be made to");
P.work.m = { id: "m", f: "phys", type: "mile", title: "x", what: "y", k: "2027-01-01", at: 1 }; ok(!M.pmLevel(P, "phys").ready, "nor does a milestone"); piece(P, "phys", "essay", { what: " " }); piece(P, "phys", "essay", { k: null }); ok(!M.pmLevel(P, "phys").ready, "nor work unfinished or undescribed");
var first = piece(P, "phys", "sketch"); eq(M.pmAdvance(P, "phys", 50), "Conversant", "one piece: Conversant"); eq(M.pmLevel(P, "phys").lv, 1, "held"); eq(M.pmAdvance(P, "phys", 51), null, "the same piece does not count twice");
piece(P, "phys", "explanation"); piece(P, "phys", "sketch"); ok(!M.pmLevel(P, "phys").ready && !M.pmLevel(P, "phys").keyMet, "two light pieces are not enough for Practicing"); piece(P, "phys", "problems"); eq(M.pmAdvance(P, "phys", 52), "Practicing", "with a problem set they are"); eq(M.pmLevel(P, "phys").free.length, 1, "the spare one carries over");
var es = piece(P, "phys", "essay"); ok(!M.pmLevel(P, "phys").ready, "Producing needs a reader"); es.seen = "A friend"; eq(M.pmAdvance(P, "phys", 53), "Producing", "then it is Producing"); eq(M.pmLevel(P, "phys").next, null, "the top"); eq(M.pmLevel(P, "nordic").lv, 0, "the other field has not moved"); first.del = true; eq(M.pmLevel(P, "phys").lv, 0, "removing the evidence lowers the level");

/* two at most */
P = seed(); P.fields.mus = { id: "mus", name: "Music", kind: "rest", ord: 4, at: 1 }; ok(!M.pmFieldOn(P, "mus", true, 5) && M.pmDeep(P).length === 2, "a third deep field is refused"); ok(!M.pmFieldOn(P, "home", true, 5), "the home base is never one"); ok(M.pmFieldOn(P, "nordic", false, 6) && M.pmFieldOn(P, "mus", true, 7), "pause one and it fits");
A = JSON.parse(JSON.stringify(P)); B = JSON.parse(JSON.stringify(P)); M.pmFieldOn(B, "mus", false, 8); M.pmFieldOn(B, "nordic", true, 9); M.pmFieldOn(A, "phys", false, 8); A.fields.chem = { id: "chem", name: "Chemistry", kind: "deep", on: 10, ord: 5, at: 10 }; A.fields.mus.at = 20;
fin(A, "mastery", "2026-12-25"); fin(B, "mastery", "2026-12-25"); rev(A, C0, "2026-12-27", "missed", 1); rev(B, C0, "2026-12-27", "got", 2); piece(A, "phys", "essay");
AB = M.pmMerge(A, B); BA = M.pmMerge(B, A); eq(M.pmDeep(AB).length, 2, "three active after a sync become two"); eq(M.pmCanon(AB), M.pmCanon(BA), "recall and fields merge the same both ways"); eq(M.pmCanon(M.pmMerge(AB, A)), M.pmCanon(AB), "and again changes nothing"); eq(M.pmCanon(M.pmMerge(AB, B)), M.pmCanon(AB), "from either side");
eq(M.pmBookCards(AB, "mastery").length, 4, "one set of questions, not two"); eq(M.pmSchedule(AB)[C0].due, "2026-12-29", "the first answer of the day decides"); eq(M.pmWork(AB, "phys", "piece").length, 1, "work arrives");
var old = seed(); ["cards", "revs", "work"].forEach(function (k) { delete old[k]; }); delete old.set.blockMin; old = M.pmNorm(old); ok(old.set.blockMin === 60 && M.pmRecall(old, "2026-12-25").due.length === 0 && M.pmLevel(old, "phys").lv === 0, "data saved by phase 1 opens");
var junk = M.pmNorm({ cards: { a: { b: 1 }, b: { k: "2026-12-25" } }, revs: { x: { r: "great", k: "2026-12-25" }, y: 3 }, work: { w: { k: "soon", what: 4 } }, fields: { f: {} } }); M.pmRecall(junk, "2027-01-01"); M.pmLevel(junk, "f"); ok(Object.keys(junk.revs).length === 0 && junk.work.w.k === null, "damaged recall and field data is harmless");

/* the map: nodes grow with evidence, lines need a real connection */
function N(P, k) { return M.pmNodes(P).filter(function (x) { return x.key === k; })[0]; }
P = seed(); eq(M.pmNodeKey(P, "read:physics"), "phys", "Physics books belong to Physics and Engineering"); eq(M.pmNodeKey(P, "read:engineering"), "phys", "Engineering too"); eq(M.pmNodeKey(P, "read:music"), "read:music", "Music stands alone"); eq(M.pmNodeKey(P, "nowhere"), null, "an unknown key is nothing");
eq(M.pmLinks(P).length, 0, "no lines to begin with"); ok(M.pmNodes(P).every(function (x) { return x.score === 0; }), "and no node has grown");
read(P, "2026-12-25", 300); P.log.h = { id: "h", t: 1, k: "2026-12-25", kind: "deep", f: "phys", n: 5000, at: 1 }; ok(N(P, "read:psychology").score === 0 && N(P, "phys").score === 0, "pages and hours do not make a node grow");
M.pmFinish(P, "mastery", ["a", "b", "c", "It connects to how music is practised, and to history."], 5, "2026-12-25"); var L = M.pmLinks(P); ok(L.length === 1 && L[0].a === "read:psychology" && L[0].b === "read:music", "a note's line goes to the first field it names"); eq(N(P, "read:psychology").score, 1, "and the note is evidence");
P.notes.mastery.to = "read:history"; eq(M.pmLinks(P)[0].b, "read:history", "a chosen field wins"); P.notes.mastery.to = ""; eq(M.pmLinks(P).length, 0, "choosing none draws none"); P.notes.mastery.to = "read:psychology"; eq(M.pmLinks(P).length, 0, "a field is not linked to itself"); delete P.notes.mastery.to;
eq(M.pmDetect(P, "a heart full of nothing in particular", null), null, "art inside heart is not Art"); eq(M.pmDetect(P, "Engineering, mostly", null), "phys", "part of a deep field's name counts"); eq(M.pmDetect(P, "(c++) [x] $", null), null, "odd text is safe"); P.books.geb.field = "C++ (code)"; eq(M.pmDetect(P, "like C++ (code) does", null), "read:c++ (code)", "odd field names too");
P.notes.mastery.draft = true; eq(M.pmLinks(P).length, 0, "a draft draws nothing");

/* essays */
var words = function (n) { return new Array(n + 1).join("word "); };
P = seed(); fin(P, "mastery", "2026-12-25"); var pr1 = M.pmPairs(P, "2026-12"); ok(pr1.length > 3 && pr1[0].a.key !== pr1[0].b.key, "there is a pairing to suggest"); ok(pr1[0].a.key === "read:psychology" || pr1[0].b.key === "read:psychology", "it draws on the field with a note"); ok([pr1[0].a.kind, pr1[0].b.kind].indexOf("deep") >= 0, "and on a deep field"); eq(M.pmPairs(P, "2026-12").map(function (x) { return x.a.key + x.b.key; }).join(), pr1.map(function (x) { return x.a.key + x.b.key; }).join(), "the same all month");
var E = P.essays.e = { id: "e", m: "2026-12", f: [pr1[0].a.key, pr1[0].b.key], title: "T", body: words(149), url: "", k: null, at: 1 }; ok(!M.pmEssayDone(P, "e", "2026-12-26", 2) && !E.k && M.pmLinks(P).length === 0, "149 words is still a draft"); E.body = words(150); E.f = ["phys", "read:physics"]; ok(!M.pmEssayDone(P, "e", "2026-12-26", 2), "two names for one field do not count as two"); E.f = ["phys", "read:psychology"]; ok(M.pmEssayDone(P, "e", "2026-12-26", 2) && M.pmLinks(P)[0].type === "essay", "150 across two fields draws the line");
eq(M.pmWork(P, "phys", "piece").length, 1, "it is evidence for the deep field"); ok(M.pmLevel(P, "phys").ready, "so it can move a level"); eq(N(P, "phys").pieces, 0, "and is not counted twice on the map"); ok(!M.pmPairs(P, "2026-12").some(function (x) { return [x.a.key, x.b.key].sort().join() === "phys,read:psychology"; }), "that pair is not suggested again");
E.f = ["nordic", "read:psychology"]; M.pmEssayDone(P, "e", "2027-01-05", 3); ok(M.pmWork(P, "phys").length === 0 && M.pmWork(P, "nordic").length === 1 && E.k === "2026-12-26", "changing its fields moves the evidence, not the date"); E.del = true; M.pmEssayWork(P, E, 4); ok(M.pmWork(P, "nordic").length === 0 && M.pmLinks(P).length === 0, "removing it removes both");
eq(M.pmEssayMissing(P, { f: ["phys", "read:music"], title: "T", body: words(20), url: "https://x.org" }), null, "a link with a short summary is enough"); ok(M.pmEssayMissing(P, { f: ["phys", "read:music"], title: "T", body: "", url: "https://x.org" }), "a bare link is not");

/* the quarter */
eq(["2026-12-31", "2027-01-01", "2027-03-31", "2028-02-29", "2027-09-30"].map(function (k) { return M.pmQuarter(k).id; }).join(), "2026-Q4,2027-Q1,2027-Q1,2028-Q1,2027-Q3", "quarters"); eq(M.pmQuarter("2027-02-10").to, "2027-03-31", "ends on its last day"); eq(M.pmQuarter("2026-11-01").from + M.pmQuarter("2026-11-01").to, "2026-10-012026-12-31", "the last one too"); eq(M.pmQuarterOf(2027, -1).id, "2026-Q4", "back across a year");
P = seed(); read(P, "2026-12-31", 30); read(P, "2027-01-01", 7); fin(P, "mastery", "2026-12-31"); rev(P, "mastery:0", "2027-01-02", "got"); rev(P, "mastery:1", "2027-01-02", "missed"); piece(P, "read:music", "sketch", { k: "2027-01-03" });
var Q4 = M.pmQuarterStats(P, M.pmQuarter("2026-12-31")), Q1 = M.pmQuarterStats(P, M.pmQuarter("2027-01-01")); ok(Q4.pages === 30 && Q1.pages === 7 && Q4.notes === 1 && Q1.notes === 0, "midnight on New Year's Eve divides them"); ok(Q1.recall.pct === 50 && Q1.stuck.length === 1 && Q1.slipped.length === 1 && Q1.made === 1, "recall and outputs by quarter");
ok(Q4.neglected.some(function (x) { return x.key === "phys"; }) && !Q4.neglected.some(function (x) { return x.key === "read:psychology"; }), "a deep field left alone is quiet, the one read is not"); ok(!Q4.neglected.some(function (x) { return x.key === "read:art"; }), "a field still in the queue is not neglected"); ok(!M.pmQuarterStats(P, M.pmQuarter("2026-12-31"), { nordic: 30 }).neglected.some(function (x) { return x.key === "nordic"; }), "time in the Swedish track counts as activity");
eq(M.pmReviewDue(P, "2026-12-24").open, false, "not yet"); ok(M.pmReviewDue(P, "2026-12-25").open && M.pmReviewDue(P, "2026-12-25").q.id === "2026-Q4", "open for the last week"); eq(M.pmReviewDue(P, "2027-01-21").q.id, "2026-Q4", "and three weeks after"); eq(M.pmReviewDue(P, "2027-01-22").q.id, "2027-Q1", "then it moves on"); P.reviews["2026-Q4"] = { stuck: "a", didnt: "b", change: "c", k: "2027-01-02", at: 5 }; eq(M.pmReviewDue(P, "2027-01-05").q.id, "2027-Q1", "or once it is written"); eq(M.pmReviewDue(seed(), "2027-01-05").q.id, "2027-Q1", "an empty quarter asks for nothing");
A = JSON.parse(JSON.stringify(P)); B = JSON.parse(JSON.stringify(P)); A.essays.z = { id: "z", m: "2027-01", f: ["phys", "read:music"], title: "Z", body: words(160), url: "", k: null, at: 9 }; M.pmEssayDone(A, "z", "2027-01-06", 10); B.reviews["2026-Q4"].change = "new"; B.reviews["2026-Q4"].at = 11; AB = M.pmMerge(A, B); eq(M.pmCanon(AB), M.pmCanon(M.pmMerge(B, A)), "essays and reviews merge the same both ways"); ok(AB.reviews["2026-Q4"].change === "new" && M.pmLinks(AB).length === 1, "and both arrive"); eq(M.pmCanon(M.pmMerge(AB, A)), M.pmCanon(AB), "once");
junk = M.pmNorm({ essays: { a: { f: "x", k: "now" }, b: 4 }, reviews: { "2026-Q9": {}, "2026-Q4": { stuck: 5 } }, notes: { q: { draft: false, a: null } }, books: { z: { field: 7 } } }); M.pmNodes(junk); M.pmLinks(junk); M.pmPairs(junk, "2026-12"); M.pmQuarterStats(junk, M.pmQuarter("2026-12-01")); ok(Object.keys(junk.reviews).length === 1 && junk.essays.a.k === null, "damaged essays and reviews are harmless");

/* reading speed: a guess until sittings are timed, then yours */
P = seed(); eq(M.pmReadPace(P).per, 2, "two minutes a page before anything is timed"); eq(M.pmReadPace(P).n, 0, "nothing timed");
read(P, "2026-12-20", 20); eq(M.pmReadPace(P).per, 2, "untimed pages teach nothing");
function sitting(day, pages, min, b) { var e = read(P, day, pages, b); e.t = Date.parse(day + "T12:00:00Z"); e.m = min; return e; }
sitting("2026-12-21", 20, 60); var p1 = M.pmReadPace(P, "mastery").per; ok(p1 > 2.5 && p1 < 3, "one sitting at three minutes a page moves it most of the way: " + p1);
["22", "23", "24"].forEach(function (d) { sitting("2026-12-" + d, 20, 60); }); ok(Math.abs(M.pmReadPace(P, "mastery").per - 3) < 0.2, "four settle it: " + M.pmReadPace(P, "mastery").per);
ok(M.pmReadPace(P, "geb").per < M.pmReadPace(P, "mastery").per, "another book leans on it less");
var more = read(P, "2026-12-24", 10); more.t = Date.parse("2026-12-24T12:01:00Z"); eq(M.pmSittings(P).pop().n, 30, "two taps after one sitting are one sitting");
var far = read(P, "2026-12-24", 10); far.t = Date.parse("2026-12-24T13:00:00Z"); eq(M.pmSittings(P).pop().n, 30, "pages an hour later are not");
sitting("2026-12-25", 2, 170); eq(M.pmSittings(P).filter(function (x) { return x.k === "2026-12-25"; }).length, 0, "a clock left running is not a sitting");
eq(M.pmDayMinutes(P, "2026-12-21", 3), 60, "timed minutes count as they were"); eq(M.pmDayMinutes(P, "2026-12-20", 3), 60, "untimed pages at your pace"); eq(M.pmDayMinutes(P, "2026-12-24", 3), 90, "a mixed day adds both");
P.log.d1 = { id: "d1", t: 1, k: "2026-12-19", kind: "deep", f: "phys", n: 15, at: 1 }; rev(P, "mastery:0", "2026-12-19", "got"); eq(M.pmDayMinutes(P, "2026-12-19", 3), 16.5, "practice and recall count too");
eq(M.pmReadPace(M.pmMerge(P, seed()), "mastery").per, M.pmReadPace(P, "mastery").per, "the pace travels with the log through sync");

/* no em-dashes on any screen of the track */
["../sb/polymath.js", "../sb/polymath_seed.js", "../sb/ui/43_polymath.js", "../sb/pace.js"].forEach(function (x) { ok(!/\u2014|&mdash;|\\u2014/.test(fs.readFileSync(path.join(__dirname, x), "utf8")), "no em-dash in " + x); });
/* the page is one script: a second function of the same name would silently replace the first */
var seen = {}, twice = []; ["../sb", "../sb/ui"].forEach(function (d) { fs.readdirSync(path.join(__dirname, d)).filter(function (f) { return /\.js$/.test(f); }).forEach(function (f) { (fs.readFileSync(path.join(__dirname, d, f), "utf8").match(/^function [A-Za-z0-9_$]+/gm) || []).forEach(function (x) { if (seen[x]) twice.push(x + " in " + seen[x] + " and " + f); seen[x] = f; }); }); });
eq(twice.join("; "), "", "no function is defined twice across the hub's files");
console.log("polymath: " + (n - fails) + "/" + n + " passed"); if (fails) process.exit(1);
