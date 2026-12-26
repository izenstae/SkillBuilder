/* The difficulty steps: where an old record starts, how it climbs and eases off, and every poker drill at every step. */
const fs = require("fs");
const src = ["engine.js", "range.js", "drills.js", "drills2.js", "srs.js", "ease.js", "drills_ease.js"].map(f =>
  fs.readFileSync(__dirname + "/../src/" + f, "utf8").replace(/\nif \(typeof module[\s\S]*$/, "")).join("\n");
eval(src);
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };

/* where a skill starts */
ok(easeOf(undefined) === 1 && easeOf(srsNew()) === 1, "a new skill starts guided");
const old = (hits, misses, box) => Object.assign(srsNew(), { box: box || 0, n: hits + misses, hist: Array(misses).fill(-1).concat(Array(hits).fill(0.5)) });
ok(easeOf(old(10, 0, 3)) === 4, "a record from before, all right, stays at full difficulty");
ok(easeOf(old(8, 2)) === 3 && easeOf(old(5, 5)) === 2 && easeOf(old(3, 7)) === 1, "a record from before starts by its accuracy");
ok(easeOf({ box: 5, hist: [] }) === 3, "a record without a history starts by its box");

/* climbing and easing off */
let s = old(9, 1, 4); const before = JSON.stringify([s.box, s.due, s.n, s.ok, s.hist]);
easeRecord(s, true, false, 4); ok(JSON.stringify([s.box, s.due, s.n, s.ok, s.hist]) === before, "the step never touches the schedule");
s = srsNew(); let r;
for (let i = 0; i < 3; i++) r = easeRecord(s, true, false, 1);
ok(r.from === 1 && r.to === 2 && s.lv === 2, "three clean answers step up");
easeRecord(s, true, false, 2); easeRecord(s, true, true, 2); r = easeRecord(s, true, false, 2);
ok(r.to === 2, "a hinted answer does not build the run");
easeRecord(s, true, false, 2); r = easeRecord(s, true, false, 2); ok(r.to === 3, "and three clean ones after it do");
r = easeRecord(s, false, false, 3); ok(r.to === 3, "one miss stays"); easeRecord(s, true, false, 3); r = easeRecord(s, false, false, 3);
ok(r.to === 2, "two misses in the last three ease off");
s = srsNew(); for (let i = 0; i < 6; i++) r = easeRecord(s, false, false, 1); ok(r.to === 1 && s.lv === 1, "it never goes below guided");
s = srsNew(); easeSet(s, 4); for (let i = 0; i < 6; i++) r = easeRecord(s, true, false, 4); ok(s.lv === 4, "or above full");
s = srsNew(); easeSet(s, 4); r = easeRecord(s, true, false, 3); ok(r.from === r.to && s.lv === 4, "right answers in a capped checkpoint leave the step alone");
r = easeRecord(s, false, false, 3); ok(r.to === 3 && s.lv === 3, "a miss on something easier eases off");
s = srsNew(); easeSet(s, 1); r = easeRecord(s, true, false, 2); ok(s.lv === 1, "a rush does not raise the step");
ok(easeLine({ from: 1, to: 2 }).indexOf("Easy") > 0 && easeLine({ from: 2, to: 2 }) === "" && easeLine({ from: 3, to: 4 }, 3).indexOf("reviews") > 0, "the line says what changed");
ok(JSON.stringify(s) === JSON.stringify(JSON.parse(JSON.stringify(s))), "the record survives storage");

/* every drill at every step */
const MODES = Object.keys(GENS), pots = POTS, fracs = FRACS;
MODES.forEach(m => ok(!!PK_CUES[m], m + " has a cue"));
ok(Object.keys(PK_CUES).every(m => GENS[m]), "every cue belongs to a drill");
for (const m of MODES) for (let tier = 1; tier <= 4; tier++) {
  const bad = {}; let close = 0, thr = 0;
  for (let i = 0; i < 150; i++) {
    const q = easeDrill(m, tier);
    if (q.tier !== tier || q.mode !== m) bad.tier = q.tier;
    if (q.kind === "choice") {
      if (q.options.filter(o => o === q.answer).length !== 1) bad.answer = q.answer + " in " + q.options;
      if (new Set(q.options).size !== q.options.length) bad.dupe = q.options.join(" / ");
      if (q.options.some(o => /NaN|undefined|Infinity/.test(o))) bad.nan = q.options.join(" / ");
      if (tier === 1 && q.options.length > 3) bad.long = q.options.length;
      if (tier === 1 && !/\d/.test(q.answer) && q.bar && q.bar.tick != null && PK_PLAIN[m] === pkClear) { thr++; if (Math.abs(q.bar.fill - q.bar.tick) < 12) close++; }
    } else if (tier === 1) bad.typed = q.question;
    else if (!(q.tol > 0) || !isFinite(q.answer)) bad.num = q.answer + " ± " + q.tol;
    if (tier < 4 && !(q.hints.length && q.open === 0)) bad.hint = q.open;      /* there, and never shown before it is asked for */
    if (tier === 4 && q.hints.length) bad.hint = "at full";
    if (!(q.target > 0)) bad.target = q.target;
  }
  ok(!Object.keys(bad).length, m + " at step " + tier + ": " + JSON.stringify(bad));
  ok(close <= thr * 0.05, m + " at step 1 asks clear decisions (" + close + " close of " + thr + ")");
}
ok(POTS === pots && FRACS === fracs && DRILL_TIER === 4, "the full-size pots and bets are put back");
let edge = 0; for (let i = 0; i < 300; i++) { const q = easeDrill("rfi", 1), g = q.grid; if (g && q.answer === q.options[0] && !rangeClasses(RFI.UTG)[g.hand] && !rangeClasses(RFI.BTN)[g.hand]) edge++; } ok(!edge, "guided opening hands are clear ones");

/* a typed number as three choices: the wrong ones are out of tolerance and possible */
let near = 0, odd = 0, mid = 0, N = 0;
for (let i = 0; i < 3000; i++) { const a = +(Math.random() * 100).toFixed(1), q = easeChoices({ kind: "number", unit: "%", answer: a, tol: 3 }); if (q.kind !== "choice") continue; N++; const v = q.options.map(o => parseFloat(o)); if (v.some((x, k) => q.options[k] !== q.answer && Math.abs(x - a) <= 6)) near++; if (v.some(x => x < 0 || x > 100)) odd++; if (q.options[1] === q.answer) mid++; }
ok(N > 2900 && !near && !odd, "choices are spread and stay a percentage (" + [N, near, odd] + ")"); ok(mid < N * 0.5, "the answer is not always the middle one (" + mid + ")");
console.log("ease: " + pass + "/" + (pass + fail) + " passed"); process.exit(fail ? 1 : 0);
