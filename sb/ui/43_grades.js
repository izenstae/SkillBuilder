/* ============================================================
   UI 4d: grades, at #/school/grades. A card for each class, a page
   with every score and what the final has to be, and the form for
   weights and aims. The rules live in sb/grades.js; the records are
   part of the goals store (43_goals.js), so they are saved, locked
   and synced with it.
   ============================================================ */
function gradesOpen() { return view === "school" && location.hash.indexOf("#/school/grades") === 0; }
function gradeCourse(id) { return SCHOOL_COURSES.concat(SCHOOL_PAST).filter(function (x) { return x.id === id; })[0] || null; }
function gradeClasses() {
  return SCHOOL_COURSES.map(function (sc) { return grClass(LIFE, sc.id, sc); }).concat(lfList(LIFE, "classes").filter(function (c) { return c.own; }).sort(function (a, b) { return a.id < b.id ? -1 : 1; }).map(function (c) { return grClass(LIFE, c.id, null); }));
}
/* tell the planner which courses are below their aim, and by how much more time */
function gradesNeed() {
  var list = [], at = {}, more;
  SCHOOL_COURSES.forEach(function (sc) { if (!sc.native) return; var c = grClass(LIFE, sc.id, sc), st = grStand(LIFE, c); at[sc.id] = "You are at " + gradePct(st.now) + " and aiming for " + gradePct(c.goal) + ", so this course gets more time."; list.push({ id: sc.id, gap: schDone(sc) ? 0 : grGap(c, st) }); });
  more = grMore(list); schNeed = {}; Object.keys(more).forEach(function (id) { schNeed[id] = { min: more[id], why: at[id] }; });
}
function extraTicked(k) { return (LIFE.extra[k.replace(/^school:/, "")] || {}).day === todayKey(); }
function extraTick(k, on) { lifePut("extra", k.replace(/^school:/, ""), { day: on ? todayKey() : "" }); }

function gradePct(x) { return x == null ? "–" : grRound(x) + "%"; }
function gradeAn(l) { return (/^[AF]/.test(l) ? "an " : "a ") + l; }
function gradeFin(c) { return c.parts.filter(function (p) { return p.id === c.fin; })[0]; }
/* "the final" for a part called Final or Final Exam; otherwise its own name */
function gradeFinName(c) { var n = gradeFin(c).n; return /^final( exam)?$/i.test(n) ? "the final" : n; }
/* what the final has to be, in a sentence */
function gradeNeedLine(c, st) {
  if (!c.parts.length) return "Add how the grade is made up, from the syllabus.";
  if (st.all) return "Every part is graded. " + (st.now + .05 >= c.goal ? "You reached your aim of " + gradePct(c.goal) + "." : "Your aim was " + gradePct(c.goal) + ".");
  if (st.now == null) return "Aiming for " + gradePct(c.goal) + ". Add your first score to see where you stand.";
  var x = grNeed(c, st, c.goal), f = gradeFinName(c), most;
  if (x == null) { x = grRest(c, st, c.goal); if (x == null) x = grUp((c.goal - st.now * st.done) / (1 - st.done)); f = "what is left"; }
  if (x <= 0) return "Your aim of " + gradePct(c.goal) + " is safe whatever happens on " + f + ".";
  if (x > 100) { most = f === "what is left" ? null : grWith(c, st, 100); return gradePct(c.goal) + " is out of reach for now: it would take " + x + "% on " + f + "." + (most ? " A perfect score there gives " + gradePct(most.pct) + ", " + gradeAn(most.letter) + "." : ""); }
  return "You need <b>" + x + "%</b> on " + esc(f) + " to finish with " + gradePct(c.goal) + (f !== "what is left" && st.parts.filter(function (p) { return p.pct == null && p.share > 0; }).length > 1 ? ", if the rest stays at your average." : ".");
}
/* one line for the course's card on School */
function gradeLine(sc) {
  var c = grClass(LIFE, sc.id, sc), st = grStand(LIFE, c);
  return st.now != null ? "Grade so far: <b>" + gradePct(st.now) + ", " + gradeFinalLetter(c, st) + "</b>. " + gradeNeedLine(c, st) : c.parts.length ? "Grade: " + c.parts.map(function (p) { return esc(p.n) + " " + grNum(p.w) + "%"; }).join(" · ") + "." : "No grade weights yet.";
}
function gradeFinalLetter(c, st) { var f = st.parts.filter(function (p) { return p.id === c.fin; })[0]; return st.all && f && f.pct != null ? grWith(c, st, f.pct).letter : grLetter(c, st.now); }
/* the whole grade as one bar: a stretch for each part, as wide as its weight and filled as far as its score */
function gradeBar(st) {
  return '<div class="grbar" role="img" aria-label="' + esc(st.parts.map(function (p) { return p.n + ", " + p.w + "% of the grade: " + (p.pct == null ? "not graded yet" : gradePct(p.pct)); }).join(". ")) + '">' + st.parts.filter(function (p) { return p.share > 0; }).map(function (p) { return '<span class="' + (p.pct == null ? "open" : "") + '" style="flex:' + (100 * p.share).toFixed(2) + '" title="' + esc(p.n) + ": " + gradePct(p.pct) + '"><i style="width:' + Math.min(100, p.pct || 0).toFixed(1) + '%"></i></span>'; }).join("") + "</div>";
}
function gradeTop(c, st, tag) {
  return '<div class="grnow"><b>' + (st.now == null ? "–" : grRound(st.now) + "<small>%</small>") + "</b>" + (st.now == null ? "" : "<i>" + gradeFinalLetter(c, st) + "</i>") + "</div>" + gradeBar(st) + "<" + tag + ">" + gradeNeedLine(c, st) + "</" + tag + ">";
}
/* a score, typed the way it is written on the paper */
function gradeForm(c, part) {
  var f = el("form", "gradd"), w = lifeSelect(c.parts.map(function (p) { return [p.id, p.n]; }), part), n = lifeInput("Name (optional)", "", 60), s = lifeInput("18/20 or 92%", "", 20), b = btn("Add score", "go", null), note = el("p", "pnote");
  w.setAttribute("aria-label", "Part of the grade, " + c.code); n.setAttribute("aria-label", "Name of the score, " + c.code); s.setAttribute("aria-label", "Score, " + c.code); s.id = "gs_" + c.id; b.type = "submit"; note.hidden = true; note.setAttribute("role", "alert");
  [w, n, s, b, note].forEach(function (x) { f.appendChild(x); });
  f.onsubmit = function (e) {
    e.preventDefault(); var g = grParse(s.value); if (!g) { note.hidden = false; note.textContent = "Type a score such as 18/20 or 92%."; s.focus(); return; }
    gradeLast[c.id] = w.value; lifePut("scores", lifeId(), { c: c.id, p: w.value, n: n.value.trim(), got: g.got, of: g.of, day: todayKey() });
    toast("<b>" + esc(c.parts.filter(function (p) { return p.id === w.value; })[0].n) + ":</b> " + gradePct(100 * g.got / g.of) + ". " + esc(c.code) + " is at " + gradePct(grStand(LIFE, c).now) + ".", ""); lifeRedraw(s.id);
  };
  return f;
}
var gradeLast = {};   /* the part last added to, per class */
function gradeHref(c, sub) { return "#/school/grades/" + c.id + (sub ? "/" + sub : ""); }

function drawGrades(box, id, sub) {
  canvasFetch();
  var c = id && id !== "new" && grClass(LIFE, id, gradeCourse(id));
  if (id === "new" || c && sub === "edit") { drawGradeForm(box, c || null); return; }
  if (c) { drawGradePage(box, c); return; }
  gradesNeed();
  box.innerHTML = '<div class="vhead"><div><h1>Grades</h1><p>Scores fill in from Canvas, or type them as they come back. See where each class stands and what the final has to be, and the course furthest below your aim gets more study time.</p></div></div>';
  learnTabs(box, "school/grades");
  if (lifeHold) box.appendChild(el("p", "empty", "The saved grades on this device could not be read. Nothing is written over them. <a href='#/sync'>Sync or restore a backup</a>."));
  var grid = el("div", "ggrid"), more = Object.keys(schNeed);
  gradeClasses().forEach(function (c) {
    var st = grStand(LIFE, c), k = el("section", "gbig"); paint(k, "school:" + c.id);
    k.innerHTML = '<div class="gtop"><div class="cg" aria-hidden="true">' + trackGlyph("school:" + c.id) + "</div>" + (c.own ? "" : "<span>" + esc(c.code) + "</span>") + '<h2><a href="' + gradeHref(c) + '">' + esc(c.name) + "</a></h2>" + gradeTop(c, st, "p") + "</div>";
    var b = el("div", "gbody"), r = el("div", "row"), a;
    if (c.parts.length) b.appendChild(gradeForm(c, gradeLast[c.id])); else b.appendChild(el("p", "pnote", "The weights are not known yet. They are on the syllabus."));
    a = el("a", "act sm" + (c.parts.length ? " ghost" : " go"), c.parts.length ? "All scores" : "Add the weights"); a.href = gradeHref(c, c.parts.length ? "" : "edit"); r.appendChild(a);
    if (c.parts.length) { a = el("a", "act ghost sm", "Weights and aim"); a.href = gradeHref(c, "edit"); r.appendChild(a); }
    b.appendChild(r); k.appendChild(b); grid.appendChild(k);
  });
  if (CANVAS.err === "token" && canvasOn()) box.appendChild(el("div", "cverr", canvasSay("token") + ' <a href="#/school/grades" id="cvjump">Go to the box</a>'));
  box.appendChild(grid); var cvs = el("div"); cvs.style.marginTop = "18px"; box.appendChild(cvs); drawCanvas(cvs);
  if ($("cvjump")) $("cvjump").onclick = function (e) { e.preventDefault(); $("canvas").scrollIntoView(); $("cvtoken").focus(); };
  var p = el("section", "panel"), add = el("a", "act", "Add another class"); p.style.marginTop = "18px";
  p.innerHTML = '<div class="sech2"><h3>In your plan</h3></div><p class="pnote">' + (more.length ? more.map(function (id) { return "<b>" + esc(gradeCourse(id).code) + "</b> gets up to " + schNeed[id].min + " more minutes a day until it reaches your aim"; }).join(". ") + ". " : "No course is below your aim, so study time is shared as usual. ") + "A course below its aim gets 15 more minutes a day, or 30 when it is more than three points below. The time comes from your other skills, never from classes, hockey or sleep." + '</p>';
  add.href = "#/school/grades/new"; add.style.marginTop = "14px"; p.appendChild(add); box.appendChild(p);
  if (sync.token || lifeLock.key) drawLock(box);
}

/* one class: every score, and the final tried out */
function drawGradePage(box, c) {
  var st = grStand(LIFE, c), e = el("a", "act", "Weights and aim"), grid = el("div", "wcols"), left = el("div", "wside"), side = el("div", "wside");
  box.innerHTML = '<div class="crumbs"><a href="#/school/grades">Grades</a><span>›</span>' + esc(c.code) + '</div><div class="vhead"><div class="cg" aria-hidden="true">' + trackGlyph("school:" + c.id) + "</div><div><h1>" + esc(c.name) + "</h1>" + gradeTop(c, st, "p") + "</div></div>";
  if (c.parts.length) { var fp = el("section", "panel"); fp.innerHTML = '<div class="sech2"><h3>Add a score</h3></div>'; fp.appendChild(gradeForm(c, gradeLast[c.id])); left.appendChild(fp); }
  st.parts.forEach(function (p) {
    var S = grScores(LIFE, c.id, p.id), s = el("section", "panel"), drop = Math.round(grNum(c.parts.filter(function (x) { return x.id === p.id; })[0].drop));
    s.innerHTML = '<div class="sech2"><h3>' + esc(p.n) + "</h3><span>" + p.w + "% of the grade" + (p.pct == null ? "" : ", at <b>" + gradePct(p.pct) + "</b>") + "</span></div>";
    if (!S.length) s.appendChild(el("p", "pnote", "No scores yet." + (drop ? " The lowest " + (drop === 1 ? "one is" : drop + " are") + " dropped." : "")));
    S.forEach(function (x, i) {
      var name = x.n || p.n + (S.length > 1 ? " " + (i + 1) : ""), out = p.out.indexOf(x.id) >= 0, r = el("div", "trow" + (out ? " grout" : "")); r.appendChild(el("span", "tt", "<b>" + esc(name) + "</b><small>" + (x.of === 100 ? "" : x.got + " of " + x.of + ", ") + (x.cv ? "from Canvas" + (x.day ? ", graded " + lifeDay(x.day) : "") : "added " + lifeDay(x.day)) + (out ? ", dropped as one of the lowest" : "") + "</small>"));
      r.appendChild(el("b", "grs", gradePct(100 * x.got / x.of))); if (!x.cv) r.appendChild(lifeRemove("scores", x.id, name)); s.appendChild(r);
    });
    if (S.some(function (x) { return x.cv; }) && S.some(function (x) { return !x.cv; })) s.appendChild(el("p", "pnote", "Some of these you typed, and some came from Canvas. Remove a typed one that is here twice."));
    left.appendChild(s);
  });
  if (!c.parts.length) left.appendChild(el("div", "empty", "Add the parts of the grade and what each one weighs. They are on the syllabus."));
  if (grOpen(c, st)) gradeTry(side, c, st);
  drawCanvasClass(side, c);
  var k = el("section", "panel"), rest = grRest(c, st, c.goal); k.innerHTML = '<div class="sech2"><h3>How this is worked out</h3></div><p class="pnote">' + (st.sum && Math.abs(st.sum - 100) > .01 ? "<b>The weights add up to " + grRound(st.sum) + "%</b>, so each counts in proportion. " : "") + (c.parts.some(function (p) { return p.pts; }) ? "Each point in a part counts the same, as in Canvas. " : "Each score in a part counts the same. ") + "Parts with no score yet are left out of the grade so far" + (st.now != null && !st.all ? ", which rests on " + Math.round(100 * st.done) + "% of the total" : "") + ", and for the final they are taken at your average so far." + (rest != null ? " Across everything still to come, your aim takes an average of <b>" + (rest > 100 ? "more than 100" : Math.max(0, rest)) + "%</b>." : "") + (c.gate ? " " + gradeAn(c.gate.letter).replace(/^./, function (x) { return x.toUpperCase(); }) + " or higher also needs at least " + gradeAn(c.gate.letter) + " on " + c.gate.parts.map(function (g) { return "the " + g; }).join(" or ") + "." : "") + " Letters use " + (Object.keys(c.cuts || {}).length ? "the cutoffs you entered" : "the usual cutoffs. Your professor's may differ, and you can change them") + ".</p>";
  e.href = gradeHref(c, "edit"); e.style.marginTop = "14px"; k.appendChild(e); side.appendChild(k);
  grid.appendChild(left); grid.appendChild(side); box.appendChild(grid);
}
/* slide the final and watch the grade; below it, what each letter takes */
function gradeTry(box, c, st) {
  var p = el("section", "panel grtry"), need = grNeed(c, st, c.goal), i = el("input"), out = el("div", "grout2"), f = gradeFinName(c), list = el("div", "grlet");
  p.innerHTML = '<div class="sech2"><h3>Try ' + esc(f) + "</h3><span>" + grNum(gradeFin(c).w) + "% of the grade</span></div>"; i.type = "range"; i.min = 0; i.max = 100; i.step = 1; i.value = Math.max(0, Math.min(100, Math.ceil(need))); i.setAttribute("aria-label", "Score on " + f); out.setAttribute("role", "status");
  function show() {
    var w = grWith(c, st, +i.value); i.style.setProperty("--p", i.value + "%"); i.setAttribute("aria-valuetext", i.value + "%, finishing with " + gradePct(w.pct));
    out.innerHTML = "<div><b>" + i.value + "<small>%</small></b><span>on " + esc(f) + "</span></div><i aria-hidden=\"true\">→</i><div><b>" + grRound(w.pct) + "<small>%</small></b><span>" + gradeAn(w.letter) + " in the class</span></div>";
  }
  i.oninput = show; show(); p.appendChild(out); p.appendChild(i);
  grCuts(c).slice(0, 8).forEach(function (x) {
    var n = grNeed(c, st, x[1]), b = el("button", n > 100 ? "far" : n <= 0 ? "safe" : "", "<b>" + x[0] + "</b><span>" + (n > 100 ? "out of reach" : n <= 0 ? "safe" : n + "%") + "</span>"); b.type = "button"; b.disabled = n > 100; b.setAttribute("aria-label", x[0] + ": " + (n > 100 ? "out of reach" : n <= 0 ? "safe already" : "needs " + n + "% on " + f));
    b.onclick = function () { i.value = Math.max(0, Math.ceil(n)); show(); }; list.appendChild(b);
  });
  p.appendChild(el("p", "pnote", "What each letter takes on " + esc(f) + ":")); p.appendChild(list); box.appendChild(p);
}

/* weights, aim and cutoffs. A class of your own can be removed here */
function drawGradeForm(box, c) {
  var isNew = !c, own = isNew || c.own, f = el("form", "panel lform grform"), name = lifeInput("Name of the class", c ? c.name : "", 60), rows = el("div", "grrows"), total = el("p", "pnote"), fin = lifeSelect([["", ""]]), goal = lifeInput("90", c ? String(c.goal) : String(GR_GOAL), 6), note = el("p", "pnote"), cuts = {};
  c = c || { id: "", parts: [{ id: "homework", n: "Homework", w: 30, drop: 0 }, { id: "midterm", n: "Midterm", w: 30, drop: 0 }, { id: "final", n: "Final", w: 40, drop: 0 }], goal: GR_GOAL, cuts: {}, fin: "final" };
  lifeBack(box, isNew ? "Add a class" : "Weights and aim", isNew ? "For a class that has no lessons in the app. It gets a grade here, but no study time of its own in the plan." : esc(c.name) + ". Take the weights from the syllabus.", ["#/school/grades", "Grades"]);
  if (own) f.appendChild(lifeField("grname", "Class", name));
  f.appendChild(el("div", "grrow grhead", "<span>Part of the grade</span><span>Weight</span><span>Lowest dropped</span><span></span>")); f.appendChild(rows); f.lastChild.previousSibling.setAttribute("aria-hidden", "true");
  function num(v, label) { var i = lifeInput("0", v ? String(v) : "", 6); i.inputMode = "decimal"; i.setAttribute("aria-label", label); return i; }
  function val(i) { return Math.max(0, grNum(String(i.value).replace(",", ".").replace("%", ""))); }
  function read() { return [].map.call(rows.children, function (r) { return { id: r.dataset.id, n: r.children[0].value.trim(), w: val(r.children[1]), drop: Math.round(val(r.children[2])) }; }).filter(function (p) { return p.n; }); }
  function sum() {
    var P = read(), t = grRound(P.reduce(function (a, p) { return a + p.w; }, 0)), keep = fin.value || c.fin; total.innerHTML = "Total: <b>" + t + "%</b>" + (t === 100 || !P.length ? "" : ". Most syllabi add up to 100%.");
    fin.innerHTML = ""; P.forEach(function (p) { var o = el("option", "", esc(p.n)); o.value = p.id; fin.appendChild(o); }); fin.value = P.some(function (p) { return p.id === keep; }) ? keep : grFinal(P);
  }
  function row(p) {
    var r = el("div", "grrow"), n = lifeInput("Quizzes", p.n, 50), x = el("button", "tdel", "×"); n.setAttribute("aria-label", "Part of the grade"); r.dataset.id = p.id; x.type = "button"; x.setAttribute("aria-label", "Remove this part"); x.onclick = function () { r.remove(); sum(); };
    [n, num(p.w, "Weight in percent"), num(p.drop, "Lowest scores dropped"), x].forEach(function (y) { r.appendChild(y); }); r.oninput = sum; rows.appendChild(r); return n;
  }
  c.parts.forEach(row); if (!c.parts.length) row({ id: lifeId(), n: "", w: 0, drop: 0 });
  var add = btn("Add a part", "sm", function () { row({ id: lifeId(), n: "", w: 0, drop: 0 }).focus(); }), line = el("div", "row"); line.appendChild(add); line.appendChild(total); f.appendChild(line);
  var two = el("div", "grid2"); two.style.marginTop = "16px"; goal.inputMode = "decimal"; two.appendChild(lifeField("grgoal", "Aim, in percent", goal)); two.appendChild(lifeField("grfin", "The final exam", fin)); f.appendChild(two);
  var d = el("details", "help", "<summary>Letter cutoffs</summary>"), g = el("div", "grcuts"); GR_CUTS.forEach(function (x) { var i = num((c.cuts || {})[x[0]], "Lowest percent for " + x[0]), w = el("label", "", "<span>" + x[0] + "</span>"); i.placeholder = x[1]; w.appendChild(i); g.appendChild(w); cuts[x[0]] = i; }); d.appendChild(g); d.appendChild(el("p", "pnote", "The lowest percent for each letter. Leave a box empty to use the usual cutoff shown in it.")); f.appendChild(d);
  note.setAttribute("role", "alert"); note.hidden = true; f.appendChild(note);
  function say(t) { note.hidden = false; note.textContent = t; }
  var r = el("div", "row"), s = btn(isNew ? "Add class" : "Save", "go", null), no = el("a", "act ghost", "Cancel"), armed = false; s.type = "submit"; no.href = isNew ? "#/school/grades" : gradeHref(c); r.appendChild(s); r.appendChild(no);
  if (own && !isNew) { var del = btn("Remove class", "danger", function () { if (!del.dataset.armed) { del.dataset.armed = "1"; del.textContent = "Its scores go too. Click again"; return; } lifePut("classes", c.id, { del: true }); go("#/school/grades"); }); r.appendChild(del); }
  r.style.marginTop = "16px"; f.appendChild(r); sum();
  f.onsubmit = function (e) {
    e.preventDefault(); var P = read(), aim = val(goal), own2 = {}, last = 101, bad = false;
    if (own && !name.value.trim()) { say("Give the class a name."); name.focus(); return; }
    if (!P.some(function (p) { return p.w > 0; })) { say("Add at least one part with a weight."); return; }
    if (!(aim > 0 && aim <= 100)) { say("The aim is a percent between 1 and 100."); goal.focus(); return; }
    GR_CUTS.forEach(function (x) { var t = cuts[x[0]].value.trim(), v = t ? val(cuts[x[0]]) : x[1]; if (t && v !== x[1]) own2[x[0]] = v; if (v >= last) bad = true; last = v; }); if (bad) { d.open = true; say("Each letter's cutoff has to be lower than the one before it."); return; }
    var lost = isNew ? [] : grScores(LIFE, c.id).filter(function (x) { return !P.some(function (p) { return p.id === x.p; }); });
    if (lost.length && !armed) { armed = true; say(plural(lost.length, "score") + " in a part you removed will go too. Save again to go on."); return; }
    lost.forEach(function (x) { lifePut("scores", x.id, { del: true }); });
    var was = JSON.stringify(c.parts); P = P.map(function (p) { return Object.assign({}, c.parts.filter(function (x) { return x.id === p.id; })[0], p); });
    var id = isNew ? lifeId() : c.id; lifePut("classes", id, Object.assign({ auto: !!c.auto && JSON.stringify(P) === was, parts: P, goal: aim, fin: fin.value, cuts: own2, del: false }, own ? { own: true, name: name.value.trim() } : {})); canvasApply(); go("#/school/grades/" + id);
  };
  box.appendChild(f); if (isNew) name.focus();
}
