/* ============================================================
   UI 9: Series 63. The exam plan (the date, the bought course's
   hours, scores, sections) and the exam-shaped practice sets.
   The model is sb/s63.js; the hours reach the calendar as a
   project (plExtra in sb/planner.js).
   ============================================================ */
function nfWorked() { return plWorked.s63 || {}; }
function nfOwn() {
  var o = {}; NF_SECTIONS.forEach(function (s) { s.drills.forEach(function (d) { var k = skills["s63:" + d]; if (!k) return; var r = srsRecent(k, 10); if (r.n) o[d] = { ok: Math.round(r.acc * r.n), n: r.n }; }); });
  return o;
}
function nfRows() { return nfSections(HUB.s63, nfOwn()); }
function nfNow() { return nfPlan(HUB.s63, nfWorked(), todayKey()); }
/* drawn again where the reader was, on the same control */
function nfSave() {
  var y = window.scrollY, id = (document.activeElement || {}).id;
  projectWorked(); saveSoon(); route(); window.scrollTo(0, y);
  if (id && $(id)) $(id).focus({ preventScroll: true });
}
function nfSet(k, v) { HUB.s63.set[k] = v; HUB.s63.set.at = Date.now(); nfSave(); }
function nfId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function nfDay(k, long) { return plKeyDate(k).toLocaleDateString(undefined, long ? { weekday: "long", month: "long", day: "numeric" } : { weekday: "short", month: "short", day: "numeric" }); }
function nfPc(x) { return x == null ? "–" : Math.round(100 * x) + "%"; }

/* a labelled field */
function nfField(id, label, node, css) { var w = el("div", "field"); w.style.cssText = "margin:0;" + (css || ""); w.innerHTML = '<label class="f" for="' + id + '">' + label + "</label>"; node.id = id; w.appendChild(node); return w; }
function nfInput(type, v, o) { var i = el("input"); i.type = type; if (v != null) i.value = v; Object.keys(o || {}).forEach(function (k) { i[k] = o[k]; }); return i; }

function drawExamPlan(box) {
  projectWorked(); var st = HUB.s63, S = st.set, today = todayKey(), P = nfNow(), rows = nfRows(), nx = nfNext(st, rows, today), R = nfReady(st);
  drawExamHead(box, st, P, nx, R, today);
  var g = el("div", "grid2 nfgrid"); g.appendChild(nfHoursPanel(P, today)); g.appendChild(nfScorePanel(st, R, today)); box.appendChild(g);
  box.appendChild(nfSectionPanel(st, rows));
  var g2 = el("div", "grid2 nfgrid"); g2.appendChild(nfDatePanel(st, today)); g2.appendChild(nfItemsPanel(S)); box.appendChild(g2);
}
function drawExamHead(box, st, P, nx, R, today) {
  var S = st.set, h = el("div", "nfhead flood"), total = Math.max(1, nfDays(S.start, S.date)), at = Math.max(0, Math.min(100, 100 * nfDays(S.start, today) / total)), rev = Math.max(0, 100 * (total - NF_REVIEW_DAYS) / total);
  if (S.passed) { h.innerHTML = '<div class="nfbig"><b>✓</b><span>passed ' + esc(nfDay(S.passed)) + '</span></div><div class="nfwhat"><h2>You passed the Series 63</h2><p>Its sessions are out of your plan. The lessons stay here for review.</p></div>'; box.appendChild(h); return; }
  var gone = P.days < 0;
  h.innerHTML = '<div class="nfbig"><b>' + (gone ? "?" : P.days) + "</b><span>" + (gone ? "the date has passed" : (P.days === 1 ? "day" : "days") + " to " + esc(nfDay(S.date))) + (S.booked ? ", booked" : ", not booked yet") + '</span></div><div class="nfwhat"><h2>' + (gone ? "How did it go?" : P.days === 0 ? "Exam day" : "Next: " + esc(nx.label)) + "</h2><p>" + (gone ? "Mark it passed below, or set the date of the next try. A retake takes 30 days." : P.days === 0 ? "65 questions in 75 minutes. Answer every one: a guess costs nothing." : esc(nx.why)) + "</p></div>" +
    (gone ? "" : '<div class="nftrack" role="img" aria-label="Reading until two weeks before the exam, then practice exams"><i class="nfdone" style="width:' + at.toFixed(1) + '%"></i><i class="nfturn" style="left:' + rev.toFixed(1) + '%"></i><i class="nfme" style="left:' + at.toFixed(1) + '%"></i></div><div class="nfends"><span>Watch, read and quiz each section</span><span>Practice exams</span></div>');
  box.appendChild(h);
}
function nfHoursPanel(P, today) {
  var p = el("div", "panel"), S = HUB.s63.set, W = plProjectWeek(HUB.plan, P.project && P.project.from > today ? P.project.from : today, today).filter(function (x) { return x.id === "s63"; })[0], pctDone = Math.min(100, 100 * P.done / (S.hours * 60));
  var days = W ? Object.keys(W.days).sort().filter(function (k) { return !(k === today && nfWorked()[k] > 0); }) : [];
  p.innerHTML = '<div class="ph"><h3>Knopman hours</h3><span>' + plHours(Math.round(P.done)) + " of " + S.hours + ' h</span></div><div class="pbar"><span style="width:' + pctDone.toFixed(0) + '%"></span></div>' +
    (P.over ? "" : '<p class="pnote">' + (P.week ? "<b>" + P.week + " hours a week</b> gets you there in time. The sessions are in your calendar, after schoolwork and never on a game or travel day." : "The hours are done. What is left is practice exams and rest.") + (P.tight ? " That is the most it will plan: at this pace the hours will not all fit, so move the date or lower the hours." : "") + "</p>") +
    (days.length ? '<div class="clist">' + days.map(function (k) { return "<div><span>" + (k === today ? "Today" : esc(nfDay(k, true))) + "</span><b>" + fmtMin(W.days[k]) + "</b></div>"; }).join("") + "</div>" : "") + (W && W.short >= 15 ? '<p class="pnote">' + plHours(Math.round(W.short)) + " of this week's hours have no free time.</p>" : "");
  var f = el("div", "row nfform"), m = nfInput("number", "", { min: 5, max: 600, step: 5, placeholder: "min" }), d = nfInput("date", today, { max: today });
  f.appendChild(nfField("nf_min", "Minutes", m, "width:92px")); f.appendChild(nfField("nf_day", "Day", d, "width:150px"));
  f.appendChild(btn("Log time", "go sm", function () { var v = Math.round(+m.value); if (!(v > 0) || !d.value) { m.focus(); return; } HUB.s63.hours[nfId()] = { d: d.value, min: Math.min(600, v), at: Date.now() }; nfSave(); }));
  p.appendChild(el("p", "pnote", "A session ticked off in today's plan counts by itself. Log only what you did on top of that.")); p.appendChild(f);
  var L = nfLive(HUB.s63.hours).slice(-4).reverse();
  if (L.length) { var l = el("div", "clist"); L.forEach(function (x) { l.appendChild(nfGone("<span>" + esc(nfDay(x.d)) + "</span>", x.min + " min", "Remove " + x.min + " minutes on " + nfDay(x.d), function () { HUB.s63.hours[x.id] = { del: 1, at: Date.now() }; nfSave(); })); }); p.appendChild(l); }
  return p;
}
/* a row with something to take away again */
function nfGone(left, right, label, fn) { var r = el("div"); r.innerHTML = left; var b = el("b", "", right + " "), x = btn("×", "ghost sm", fn); x.setAttribute("aria-label", label); b.appendChild(x); r.appendChild(b); return r; }
function nfScorePanel(st, R, today) {
  var p = el("div", "panel"), E = nfExams(st);
  p.innerHTML = '<div class="ph"><h3>Scores</h3><span>pass at 72%, aim for 80%</span></div>' + (E.length ? '<div class="nfbars" role="img" aria-label="Practice exams: ' + E.slice(-10).map(function (x) { return nfPc(x.ok / x.n); }).join(", ") + '">' + E.slice(-10).map(function (x) { var v = x.ok / x.n; return '<div title="' + esc(nfDay(x.d)) + ", " + (x.src === "own" ? "Ascend" : "Knopman") + '"><b>' + nfPc(v) + '</b><i class="' + (v >= NF_AIM ? "hi" : v >= NF_PASS ? "mid" : "lo") + '" style="height:' + Math.max(4, 100 * v).toFixed(0) + '%"></i></div>'; }).join("") + "</div>" : "") +
    '<p class="pnote">' + (R.ok ? "<b>Two exams in a row at 80% or better.</b> You are ready." : E.length ? "Two whole exams in a row at 80% or better means you are ready." : "Add each Knopman quiz and practice exam here. They decide which section your next session is for.") + "</p>";
  var f = el("div", "row nfform"), s = el("select"), ok = nfInput("number", "", { min: 0, max: 200, placeholder: "e.g. 47" }), n = nfInput("number", "", { min: 1, max: 200, placeholder: "60" }), d = nfInput("date", today, { max: today });
  [["all", "Whole practice exam"]].concat(NF_SECTIONS.map(function (x) { return [x.id, x.name]; })).forEach(function (x) { var o = el("option", "", esc(x[1])); o.value = x[0]; s.appendChild(o); });
  f.appendChild(nfField("nf_what", "What", s, "flex:1 1 210px")); f.appendChild(nfField("nf_ok", "Right", ok, "width:88px")); f.appendChild(nfField("nf_n", "Questions", n, "width:92px")); f.appendChild(nfField("nf_d", "Day", d, "width:150px"));
  f.appendChild(btn("Add score", "go sm", function () {
    var a = Math.round(+ok.value), b = Math.round(+n.value || 60);
    if (ok.value === "" || !(a >= 0) || !(b > 0) || a > b || !d.value) { toast("Right answers cannot be more than the questions.", ""); ok.focus(); return; }
    st.scores[nfId()] = { d: d.value, s: s.value, ok: a, n: b, src: "km", at: Date.now() }; gmGain("s63", 5, "Score added"); nfSave();
  }));
  p.appendChild(f);
  var L = nfLive(st.scores).slice(-5).reverse();
  if (L.length) { var l = el("div", "clist"); L.forEach(function (x) { var nm = x.s === "all" ? "Whole exam" : (NF_SECTIONS.filter(function (y) { return y.id === x.s; })[0] || { name: "Quiz" }).name; l.appendChild(nfGone("<span>" + esc(nm) + "<small>" + esc(nfDay(x.d)) + (x.src === "own" ? ", in Ascend" : ", Knopman") + "</small></span>", x.ok + " of " + x.n, "Remove the score of " + nfDay(x.d), function () { st.scores[x.id] = { del: 1, at: Date.now() }; nfSave(); })); }); p.appendChild(l); }
  return p;
}
function nfSectionPanel(st, rows) {
  var p = el("div", "panel nfsecs"), weak = nfWeak(rows).map(function (r) { return r.id; });
  p.innerHTML = '<div class="ph"><h3>The eight sections</h3><span>largest first, with its questions out of 60</span></div><p class="pnote">Tick a section once you have watched and read it in Knopman. A section is judged after ten answers.</p>';
  rows.forEach(function (r) {
    var d = el("div", "nfsec" + (r.read ? " on" : "")), id = "nf_r_" + r.id;
    d.innerHTML = '<input type="checkbox" id="' + id + '"' + (r.read ? " checked" : "") + '><label for="' + id + '"><b>' + esc(r.name) + "</b><small>" + r.n + " questions · Knopman " + nfPc(r.km) + " · Ascend " + nfPc(r.own) + (weak.indexOf(r.id) >= 0 ? ' · <em>weak</em>' : "") + '</small><span class="nfbar"><i class="' + (r.score == null ? "" : r.score >= NF_AIM ? "hi" : r.score >= NF_PASS ? "mid" : "lo") + '" style="width:' + (r.score == null ? 0 : 100 * r.score).toFixed(0) + '%"></i></span></label>';
    d.querySelector("input").onchange = function () { st.read[r.id] = { v: this.checked ? 1 : 0, at: Date.now() }; nfSave(); };
    var b = btn("Practise", "ghost sm", function () { startNf("sec", 10, r.id); }); b.setAttribute("aria-label", "Practise " + r.name); d.appendChild(b);
    p.appendChild(d);
  });
  return p;
}
function nfDatePanel(st, today) {
  var p = el("div", "panel"), S = st.set, safe = nfRetakeBy(st), late = S.date > safe, f = el("div", "row nfform");
  p.innerHTML = '<div class="ph"><h3>The exam</h3><span>change anything here</span></div>';
  function put(id, label, type, key, css, o) { var i = nfInput(type, S[key], o); i.onchange = function () { var v = type === "number" ? +i.value : i.value; if (!v) { i.value = S[key]; return; } nfSet(key, type === "number" ? Math.max(1, Math.min(200, v)) : v); }; f.appendChild(nfField(id, label, i, css)); }
  put("nf_date", "Exam date", "date", "date", "width:160px"); put("nf_by", "Must be done before", "date", "by", "width:160px"); put("nf_start", "Start studying", "date", "start", "width:160px"); put("nf_hours", "Hours it needs", "number", "hours", "width:110px", { min: 1, max: 200 });
  p.appendChild(f);
  var c = el("label", "nfcheck"), k = nfInput("checkbox"); k.id = "nf_booked"; k.checked = S.booked; k.onchange = function () { nfSet("booked", k.checked); }; c.appendChild(k); c.appendChild(document.createTextNode(" It is booked")); p.appendChild(c);
  p.appendChild(el("p", "pnote", (S.date >= S.by ? "<b>This date is not before " + esc(nfDay(S.by)) + ".</b> " : "") + (late ? "If you fail, the next try has to wait 30 days. To leave room for one before " + esc(nfDay(S.by)) + ", sit by <b>" + esc(nfDay(safe)) + "</b>." : "A first try on this date leaves room for one retake before " + esc(nfDay(S.by)) + ".") + ' Knopman recommends 30 to 40 hours. If a firm has not enrolled you, you enroll with <a href="https://www.finra.org/registration-exams-ce/qualification-exams/series63" target="_blank" rel="noopener">FINRA</a>: $147, and then 120 days to sit it.'));
  p.appendChild(btn(S.passed ? "Not passed after all" : "I passed", S.passed ? "ghost sm" : "sm", function () { if (!S.passed) { gmGain("s63", 100, "Series 63 passed"); nfSet("passed", today); } else nfSet("passed", ""); }));
  return p;
}
function nfItemsPanel(S) {
  var p = el("div", "panel"), l = el("div", "clist"), f = el("div", "row nfform"), i = nfInput("text", "", { placeholder: "e.g. Class recording", maxLength: 80 });
  p.innerHTML = '<div class="ph"><h3>Your Knopman package</h3><a href="https://knopman.com/series-63" target="_blank" rel="noopener">Open Knopman ›</a></div><p class="pnote">What the $200 package lists on their site. Correct it if yours is different. Where Ascend and Knopman differ on a rule, go with Knopman.</p>';
  S.items.forEach(function (x, k) { l.appendChild(nfGone("<span>" + esc(x) + "</span>", "", "Remove " + x, function () { nfSet("items", S.items.filter(function (_, j) { return j !== k; })); })); });
  p.appendChild(l);
  var add = function () { if (!i.value.trim()) { i.focus(); return; } nfSet("items", S.items.concat([i.value.trim()])); };
  i.onkeydown = function (e) { if (e.key === "Enter") add(); };
  f.appendChild(nfField("nf_item", "Something else it includes", i, "flex:1 1 180px")); f.appendChild(btn("Add", "ghost sm", add)); p.appendChild(f);
  return p;
}

/* ---- the sets: a whole exam, fifteen mixed, or one section ---- */
function startNf(kind, n, sec) {
  var set = sec ? NF_SECTIONS.filter(function (s) { return s.id === sec; }).map(function (s) { return Array.apply(null, Array(n)).map(function (_, i) { return { s: sec, d: s.drills[i % s.drills.length] }; }); })[0] : nfDraw(n, Math.random), seq = set.map(function (x) { return "s63:" + x.d; });
  clockTouch(); CLOCK.s.sess = 0;
  sess = { kind: "apply", applyKind: kind, course: "s63", pool: seq, seq: seq, secOf: set.map(function (x) { return x.s; }), by: {}, ctx: { last: null, retry: [], idle: 1 }, n: 0, ok: 0, secs: 0, cap: n, limit: kind === "mock" ? 75 : 0, from: {} };
  cp = null; goDrill();
}
/* each answer of a set, by section; a whole exam finished is a score like Knopman's */
function nfAnswered(ok) { if (!sess || !sess.secOf) return; var s = sess.secOf[sess.n - 1], b = sess.by[s] || (sess.by[s] = [0, 0]); b[1]++; if (ok) b[0]++; }
function nfSetEnd(S) { if (S.applyKind === "mock" && S.n >= S.cap) HUB.s63.scores[nfId()] = { d: todayKey(), s: "all", ok: S.ok, n: S.n, src: "own", by: S.by, at: Date.now() }; }
function drawNfApply(box) {
  var A = HUB.apply || {}, g = el("div", "scen");
  [["mix", 15, "15 mixed questions", "In the exam's proportions, each explained as you answer. About 15 minutes."], ["mock", 60, "Practice exam", "60 questions in the exam's proportions, 75 minutes, 43 to pass. The score goes on your exam plan when you finish it."]].forEach(function (x) {
    var a = el("a"), r = A["s63:" + x[0]]; a.href = "#/c/s63/apply"; a.innerHTML = "<b>" + x[2] + "</b><span>" + x[3] + '</span><div class="sc">' + (r && r.n ? plural(r.n, "time") + ", average " + pct(r.sum / r.n) + ", best " + pct(r.best) : "not yet tried") + "</div>"; a.onclick = function (e) { e.preventDefault(); startNf(x[0], x[1]); }; g.appendChild(a);
  });
  box.appendChild(g);
  box.appendChild(el("p", "pnote", "These questions are Ascend's own, written from the public rules, so they are extra practice. Knopman's practice and benchmark exams are the better guide to your real score. One section at a time: use Practise on the <a href=\"#/c/s63/exam\">exam plan</a>."));
}
