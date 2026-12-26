/* ============================================================
   UI 4b: courses written with LaTeX (kind "school": MATH 250).
   Typesetting, the proof and figure blocks, the syllabus page,
   the whiteboard, the timed set, and the bridge that lets a
   native course report to the School tab and the planner.
   ============================================================ */

/* typeset \( \) and \[ \] under a node. KaTeX loads deferred: a page drawn before it is ready is typeset once it is */
function typeset(node) {
  if (!node || node.textContent.indexOf("\\(") < 0 && node.textContent.indexOf("\\[") < 0) return node;
  if (!window.renderMathInElement) { window.addEventListener("load", function () { if (window.renderMathInElement && node.isConnected) typeset(node); }, { once: true }); return node; }
  window.renderMathInElement(node, { delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }], ignoredClasses: ["katex", "katex-display"], throwOnError: false });
  return node;
}

/* a proof, one line at a time: guess the next line, then uncover it */
function proofBlock(b) {
  var d = el("div", "ex proof"), body = el("div", "exb"), ol = el("ol", "steps"), shown = 0, row = el("div", "row");
  d.appendChild(el("h4", null, "Proof: " + b.title));
  body.appendChild(el("div", "claim", "<b>Claim.</b> " + b.claim)); body.appendChild(ol); body.appendChild(row); d.appendChild(body);
  function step() { var s = b.steps[shown++], li = el("li", null, s[0] + (s[1] ? '<small class="pwhy">' + s[1] + "</small>" : "")); ol.appendChild(li); typeset(li); draw(); }
  function draw() {
    row.innerHTML = "";
    if (shown >= b.steps.length) return;
    row.appendChild(btn(shown ? "Next line" : "Show the first line", "sm", step));
    row.appendChild(btn("Show all", "ghost sm", function () { while (shown < b.steps.length) step(); }));
    row.appendChild(el("span", "pwhy", shown ? (b.steps.length - shown) + " to go. What would you write next?" : plural(b.steps.length, "line") + ". Try the first one yourself."));
  }
  draw(); return d;
}
function codeBlock(b) { var d = el("figure", "rcode"); d.appendChild(el("pre", null, esc(b.x))); d.firstChild.tabIndex = 0; if (b.caption) d.appendChild(el("figcaption", "cap", b.caption)); return d; }
function figBlock(b) { var d = el("figure", "lafig", b.svg); if (b.caption) d.appendChild(el("figcaption", "cap", b.caption)); return d; }

/* ---- the course as the School tab and the planner see it ---- */
function nativeRead(sc) {
  var c = COURSES[sc.native], ids = courseSkillIds(c.id), due = dueIds(c.id), now = Date.now(), key = todayKey();
  var drills = Object.keys(c.drills), sum = drills.reduce(function (a, d) { var s = skills[c.id + ":" + d]; return a + (s ? Math.min(6, s.box) : 0); }, 0);
  var A = (HUB.apply || {}), bd = A[c.id + ":board"] || {}, tm = A[c.id + ":timed"];
  var act = {}; Object.keys(plog).forEach(function (k) { var b = plog[k].by && plog[k].by[c.id]; if (b && b.n) act[k] = b.n; });
  var streak = 0, d = new Date(now); if (!act[key]) d = schAddDays(d, -1);
  while (act[dayKey(schNoon(d))]) { streak++; d = schAddDays(d, -1); }
  var today = c.lessonList.filter(function (L) { var p = progress[c.id + ":" + L.id]; return p && dayKey(p) === key; });
  return { native: true, has: ids.length > 0, due: due.length, dueMin: dueMinutes(due), fresh: 0, misses: 0, total: ids.length, mastered: ids.filter(function (id) { return skills[id].box >= 4; }).length, exams: tm ? tm.n : 0,
    lastExam: tm && tm.last ? { at: tm.last, label: "Timed set", score: tm.best } : null, mastery: sum / (drills.length * 6), minutes: minutesOf(plog, c.id, key), today: act[key] || 0, streak: streak, activity: act, weak: [],
    done: function (lid) { return passed(c.id, lid); }, passedToday: today.length,
    extra: Math.max(0, minutesOf(plog, c.id, key) - (((plog[key] || {}).by || {})[c.id] || {}).r / 60 - today.reduce(function (a, L) { return a + schFull(L); }, 0)) || 0,   /* minutes today beyond the reviews and the lessons passed */
    boards: bd.done || {}, boardLast: bd.last || 0 };
}
function mathLevel(c) {
  var S = c.stages.filter(function (s) { return s.lessons.some(passable); });
  var full = function (s) { return s.lessons.filter(passable).every(function (L) { return passed(c.id, L.id); }); };
  var i = 0; while (i < S.length && full(S[i])) i++;
  var cur = S[Math.min(i, S.length - 1)], ls = cur.lessons.filter(passable), frac = ls.filter(function (L) { return passed(c.id, L.id); }).length / ls.length;
  var drills = Object.keys(c.drills), solid = drills.filter(function (d) { var s = skills[c.id + ":" + d]; return s && s.box >= 3; }).length;
  var boards = c.boards || [], bd = ((HUB.apply || {})[c.id + ":board"] || {}).done || {}, clean = boards.filter(function (b) { return bd[b.id] >= 1; }).length, tm = (HUB.apply || {})[c.id + ":timed"];
  var all = i >= S.length, score = 100 * (0.4 * courseLessonsPassed(c) / courseLessonsTotal(c) + 0.35 * solid / drills.length + (boards.length ? 0.25 * clean / boards.length : 0.25 * (tm ? tm.best : 0)));
  return { name: all ? "Course complete" : "Stage " + cur.n + ": " + cur.title, about: all ? "Every stage passed. Keep the reviews going until the final." : cur.blurb, index: all ? S.length - 1 : i, count: S.length, score: score, toNext: all ? 1 : frac, next: all ? null : S[i + 1] ? { name: S[i + 1].title } : { name: "the end of the course" },
    detail: [["Lessons passed", courseLessonsPassed(c) + " of " + courseLessonsTotal(c)], ["Problem types solid (box 3+)", solid + " of " + drills.length]].concat(boards.length ? [["Proofs given cleanly at the whiteboard", clean + " of " + boards.length]] : [], [["Best timed set", tm ? pct(tm.best) : "–"], ["Hours studied here", (minutesOf(plog, c.id) / 60).toFixed(1)]]) };
}

/* ============================================================ SYLLABUS ============================================================ */
function drawSyllabus(box, c) {
  var sc = SCHOOL_COURSES.filter(function (x) { return x.native === c.id; })[0], now = Date.now(), Y = c.syllabus;
  var nextC = c.classes.filter(function (k) { return schDaysUntil(k.date, now) >= 0; })[0];
  var inDays = function (d) { return d === 0 ? "today" : d === 1 ? "tomorrow" : "in " + d + " days"; };
  var top = el("div", "panel");
  top.innerHTML = '<div class="ph"><h3>' + esc(sc.code) + ', ' + esc(sc.term) + '</h3><span>' + esc(Y.instructor) + '</span></div><div class="clist"><div><span>Class</span><b>' + esc(Y.meets) + '</b></div><div><span>Office hours</span><b>' + esc(Y.office) + '</b></div>' +
    sc.keyDates.map(function (k) { var d = schDaysUntil(k.date, now); return '<div><span>' + esc(k.label) + '</span><b>' + k.date.slice(5) + (d >= 0 ? ", " + inDays(d) : ", past") + '</b></div>'; }).join("") + '<div><span>Grade</span><b>' + sc.gradeWeights.map(function (w) { return esc(w[0]) + " " + w[1] + "%"; }).join(" · ") + '</b></div></div><ul class="synotes">' + Y.notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>";
  box.appendChild(top);
  var p = el("div", "panel"); p.style.marginTop = "16px";
  p.innerHTML = '<div class="ph"><h3>Class by class</h3><span>do the lesson before the class, then read the section</span></div>';
  var list = el("div", "sylist");
  c.classes.forEach(function (k) {
    var d = schDaysUntil(k.date, now), ls = k.lessons.map(function (id) { return c.lessonById[id]; }), need = ls.filter(passable), left = need.filter(function (L) { return !passed(c.id, L.id); }).length;
    var r = el("div", "syrow" + (d < 0 ? " past" : "") + (k === nextC ? " next" : ""));
    r.innerHTML = '<span class="syd">' + schLocalDate(k.date).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) + (k === nextC ? "<small>" + inDays(d) + "</small>" : "") + '</span><span class="syt"><b>' + esc(k.topic) + '</b>' + (k.hw ? '<span class="tag school">homework ' + esc(k.hw) + '</span>' : "") +
      (ls.length ? '<span class="syl">' + ls.map(function (L) { return '<a href="#/c/' + c.id + "/learn/" + L.id + '"' + (passed(c.id, L.id) ? ' class="ok"' : "") + ">" + (passed(c.id, L.id) ? "✓ " : "") + esc(L.title) + "</a>"; }).join("") + "</span>" : "") + '</span><span class="sys">' + (need.length ? (left ? left + " to do" : "ready") : "") + "</span>";
    list.appendChild(r);
  });
  p.appendChild(list);
  p.appendChild(el("p", "pnote", "Dates and topics are from the syllabus. It lists problem sets for §2A and §2B only; later ones are announced in class."));
  box.appendChild(p);
}

/* ============================================================ WHITEBOARD ============================================================ */
/* the proof on the board now: { id, hints, shown, t0 } */
var wb = null;
function drawMathApply(box, c, arg) {
  var sub = arg === "timed" || !c.boards ? "timed" : "board", id = arg === "board" ? curHash.split("/")[5] : null;
  var nav = el("nav", "subnav"); nav.innerHTML = c.apply.map(function (a) { return '<a href="#/c/' + c.id + '/apply/' + a.id + '"' + (sub === a.id ? ' aria-current="page"' : '') + '>' + esc(a.label) + '</a>'; }).join(""); box.appendChild(nav);
  if (sub === "timed") { drawTimedSet(box, c); return; }
  var B = c.boards.filter(function (b) { return b.id === id; })[0];
  if (B) { drawBoardProof(box, c, B); return; }
  wb = null;
  var done = ((HUB.apply || {})[c.id + ":board"] || {}).done || {};
  var intro = el("div", "panel");
  intro.innerHTML = '<div class="ph"><h3>Whiteboard</h3><span>' + c.boards.length + ' proofs to give out loud</span></div><p class="pnote">A quarter of the grade is explaining problems at a whiteboard without notes. Pick a proof, stand up, and write it on paper or a board while talking. Take a hint only when you are stuck. Then compare with the model and grade yourself honestly.</p>' +
    '<details class="help"><summary>Preparing your three homework problems</summary><ol><li><b>Say the claim in your own words</b> and write down what is given and what must be shown.</li><li><b>Write the definitions</b> of every word in it. Most first proofs are the definitions, put in the right order.</li><li><b>Try the smallest case</b> with numbers until you believe the claim.</li><li><b>Write the proof, then close the notebook</b> and give it aloud to an empty room. Where you stall is the part you do not have yet.</li><li><b>Have an answer ready for “why?”</b> at every line. That is the question your group will ask.</li></ol></details>';
  box.appendChild(intro);
  c.stages.forEach(function (S) {
    var bs = c.boards.filter(function (b) { return c.lessonById[b.lesson].layer === S.n; }); if (!bs.length) return;
    box.appendChild(el("h3", "sech", esc(S.title)));
    var g = el("div", "scen");
    bs.forEach(function (b) { var L = c.lessonById[b.lesson], a = el("a"); a.href = "#/c/" + c.id + "/apply/board/" + b.id; a.innerHTML = "<b>" + esc(b.title) + "</b><span>" + b.claim + '</span><div class="sc">' + (done[b.id] == null ? (passed(c.id, L.id) ? "ready to try" : "after the lesson “" + esc(L.title) + "”") : done[b.id] >= 1 ? "✓ given cleanly" : done[b.id] >= 0.6 ? "given with gaps" : "not yet") + "</div>"; g.appendChild(a); });
    box.appendChild(g);
  });
}
function drawBoardProof(box, c, B) {
  if (!wb || wb.id !== B.id) wb = { id: B.id, hints: 0, shown: false, t0: Date.now() };
  var L = c.lessonById[B.lesson], p = el("div", "panel wb");
  p.innerHTML = '<div class="ph"><h3>' + esc(B.title) + '</h3><a href="#/c/' + c.id + "/learn/" + L.id + '">Lesson: ' + esc(L.title) + ' ›</a></div><div class="claim"><b>Show that:</b> ' + B.claim + "</div>";
  if (!wb.shown) p.appendChild(el("p", "pnote", "On paper or a board, out loud, no notes. Say why each line is allowed."));
  if (wb.hints) { var h = el("ol", "steps wbh"); B.hints.slice(0, wb.hints).forEach(function (x) { h.appendChild(el("li", null, x)); }); p.appendChild(h); }
  var row = el("div", "row");
  if (!wb.shown) {
    if (wb.hints < B.hints.length) row.appendChild(btn("Hint " + (wb.hints + 1) + " of " + B.hints.length, "ghost", function () { wb.hints++; route(); }));
    row.appendChild(btn("I am done: show the model proof", "go", function () { wb.shown = true; route(); }));
  } else {
    p.appendChild(el("h4", "sech", "A model proof")); var ol = el("ol", "steps"); B.proof.forEach(function (x) { ol.appendChild(el("li", null, x)); }); p.appendChild(ol);
    p.appendChild(el("div", "punch", "<b>Your group might ask:</b> " + B.ask));
    p.appendChild(el("p", "pnote", "Yours can use other words and another order. It counts if every line follows from a definition, a hypothesis or a result you already have."));
    [["Clean, no hints", 1, "go"], ["Right idea, with gaps", 0.6, "ghost"], ["Not yet", 0.2, "ghost"]].forEach(function (g) {
      if (g[1] === 1 && wb.hints) return;
      row.appendChild(btn(g[0], g[2], function () {
        applyRecord(c.id, "board", g[1], { id: B.id });
        /* done on paper, so by the clock on the wall */
        var secs = (Date.now() - wb.t0) / 1000; logDay(c.id, Math.min(1500, secs), 0, 0);
        if (secs >= 60 && secs <= 2400) paceLearn(HUB.pace, c.id + ":board", 10, secs / 60, Date.now());
        gmGain(c.id, Math.round(15 * g[1]) + 3, "Whiteboard: " + B.title); wb = null; go("#/c/" + c.id + "/apply/board");
      }));
    });
    if (wb.hints) p.appendChild(el("p", "pnote", "You used a hint, so “clean” waits for the next attempt. Try again tomorrow without one."));
  }
  p.appendChild(row); box.appendChild(p);
  var back = el("p", "pnote"); back.innerHTML = '<a href="#/c/' + c.id + '/apply/board">‹ All proofs</a>'; box.appendChild(back);
}

/* ============================================================ TIMED SET ============================================================ */
function drawTimedSet(box, c) {
  var A = (HUB.apply || {})[c.id + ":timed"], p = el("div", "panel"), stage = function (a, b) { return function (L) { return L.layer >= a && L.layer <= b; }; };
  p.innerHTML = '<div class="ph"><h3>Timed set</h3><span>twelve mixed problems</span></div><p class="pnote">Problem types drawn from the whole range and shuffled, so you have to recognise what each one is. ' + (c.boards ? "The exams will mostly ask for proofs, so finish by giving the two proofs below without hints." : "Say why each answer is right before you look at the explanation.") + '</p>' + (A && A.n ? '<p class="pnote">So far: <b>' + plural(A.n, "set") + '</b>, average ' + pct(A.sum / A.n) + ', best ' + pct(A.best) + '.</p>' : "");
  var row = el("div", "row");
  [["What I have passed", function (L) { return passed(c.id, L.id); }]].concat((c.ranges || [["Midterm: stages 1 to 3", 1, 3], ["Final: stages 1 to 6", 1, 6]]).map(function (x) { return [x[0], stage(x[1], x[2])]; })).forEach(function (r, i) {
    var modes = c.lessonList.filter(function (L) { return c.drills[L.mode] && r[1](L); }).map(function (L) { return c.id + ":" + L.mode; });
    if (modes.length < 3) return;
    row.appendChild(btn(r[0], i ? "ghost" : "go", function () { startTimedSet(c, modes); }));
  });
  p.appendChild(row); box.appendChild(p);
  if (!c.boards) return;
  var day = Math.floor(schNoon(new Date()) / SRS_DAY), can = c.boards.filter(function (b) { return passed(c.id, b.lesson); }); if (can.length < 2) can = c.boards;
  var two = [can[day % can.length], can[(day + 1 + (day * 7) % (can.length - 1)) % can.length]];
  var q2 = el("div", "scen"); two.forEach(function (b) { var a = el("a"); a.href = "#/c/" + c.id + "/apply/board/" + b.id; a.innerHTML = "<b>" + esc(b.title) + "</b><span>" + b.claim + '</span><div class="sc">today\'s proof</div>'; q2.appendChild(a); });
  box.appendChild(el("h3", "sech", "Then two proofs")); box.appendChild(q2);
}
function startTimedSet(c, modes) {
  var seq = [], bag = [];
  while (seq.length < 12) { if (!bag.length) bag = modes.slice(); seq.push(bag.splice((Math.random() * bag.length) | 0, 1)[0]); }
  sess = { kind: "apply", applyKind: "timed", course: c.id, pool: seq, seq: seq, ctx: { last: null, retry: [], idle: 1 }, n: 0, ok: 0, secs: 0, cap: 12, from: {} };
  cp = null; goDrill();
}
