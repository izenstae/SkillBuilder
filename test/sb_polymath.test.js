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

/* no em-dashes on any screen of the track */
["../sb/polymath.js", "../sb/polymath_seed.js", "../sb/ui/43_polymath.js", "../sb/pace.js"].forEach(function (x) { ok(!/\u2014|&mdash;|\\u2014/.test(fs.readFileSync(path.join(__dirname, x), "utf8")), "no em-dash in " + x); });
console.log("polymath: " + (n - fails) + "/" + n + " passed"); if (fails) process.exit(1);
