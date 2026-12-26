/* ============================================================
   UI 4b: Today. The deck (one block of the plan at a time, in its
   track's colour), the day drawn to scale, the plan in order with
   the day's commitments between its blocks, the goal, the tracks,
   and what was studied and what is coming.
   Above it all, the front page: the day's quote, tasks, goals, the
   markets and the news (43_goals.js, 43_world.js).
   ============================================================ */
var deckAt = null, homeStill = false;   /* the block the deck shows (a planMarkKey), null for the next one; true while Today redraws in place */
var PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.8v12.4c0 .8.9 1.2 1.5.8l9.3-6.2c.6-.4.6-1.2 0-1.6L4.5 1C3.9.6 3 1 3 1.8z"/></svg>', TICK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9"/></svg>';
/* the block's own name, without its track in front */
function blockTask(b) { var n = trackName(b.skill), t = blockLabel(b); if (t.indexOf(n + ": ") === 0) t = t.slice(n.length + 2); return t.charAt(0).toUpperCase() + t.slice(1); }
/* draw Today again where it stands: no entrance, no jump to the top */
function homeRedraw() { if (view !== "home") return; var y = window.scrollY; homeStill = true; try { route(); } finally { homeStill = false; } window.scrollTo(0, y); }
/* a handful of paint chips from a ticked block */
function burst(node, color) {
  if (!node.animate || window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var r = node.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (var i = 0; i < 16; i++) (function (i) {
    var p = el("i", "bit"), a = Math.PI * 2 * i / 16, d = 46 + 34 * (i % 3); p.style.cssText = "left:" + (x - 5) + "px;top:" + (y - 5) + "px;background:" + (i % 4 === 3 ? "var(--ink)" : color);
    document.body.appendChild(p);
    p.animate([{ transform: "none", opacity: 1 }, { transform: "translate(" + Math.cos(a) * d + "px," + (Math.sin(a) * d + 30) + "px) rotate(" + (i % 2 ? 260 : -200) + "deg) scale(.4)", opacity: 0 }], { duration: 620 + 60 * (i % 4), easing: "cubic-bezier(.1,.7,.3,1)" }).onfinish = function () { p.remove(); };
  })(i);
}
function markBlock(b, node) { planMark(b); if (!b.done) burst(node, trackColor(b.skill)); if (deckAt === planMarkKey(b)) deckAt = null; setTimeout(homeRedraw, b.done ? 0 : 420); }

/* ---- the deck ---- */
function drawDeck(box, plan, todo, live, down) {
  var d = el("section", "deck"); d.setAttribute("aria-label", "Up next"); box.appendChild(d);
  if (down || !todo.length) {
    paint(d, down ? "school" : "chess"); d.classList.add("in");
    d.innerHTML = '<div class="dglyph" aria-hidden="true"><i>' + (down ? "☾" : "✓") + "</i></div>" +
      (down ? "<h2>Time to wind down</h2><p class=\"dwhy\">" + (!todo.length ? "" : todo.some(function (b) { return b.school && b.kind !== "step"; }) ? "Finish only what is due tomorrow. The rest can wait. " : "What is left can wait for tomorrow. ") + "Sleep is when today's study settles in. Bed by " + plFmt(plan.night.bed) + ".</p>"
        : live.length ? "<h2>Plan done for today</h2><p class=\"dwhy\">Everything the day asked for is finished. Anything more is a bonus; the gap before tomorrow is part of the method.</p>" : "<h2>Nothing scheduled yet</h2><p class=\"dwhy\">Set your week in the Calendar and start a skill from the Skills tab; the plan fills itself from what is due.</p>");
    var r0 = el("div", "row"); if (!down && !live.length) { r0.appendChild(btn("Choose a skill", "go", function () { go("#/skills"); })); r0.appendChild(btn("Set your week", "", function () { go("#/calendar/settings"); })); } d.appendChild(r0);
    return function () {};
  }
  function show(i, dir) {
    var b = todo[i], first = i === 0, name = blockTask(b); deckAt = first ? null : planMarkKey(b);
    paint(d, b.skill);
    d.className = "deck in" + (dir < 0 ? " back" : "") + (name.length > 24 ? " long" : "");
    d.innerHTML = '<div class="dglyph" aria-hidden="true"><i>' + trackGlyph(b.skill) + '</i></div><div class="dtop"><span>' + (first ? "Next: " : "") + esc(trackName(b.skill)) + "</span></div><h2>" + esc(name) + '</h2><p class="dwhy">' + esc(b.why) + (b.at ? " Suggested " + plFmt(b.at.f) + " to " + plFmt(b.at.t) + "." : "") + "</p>";
    var row = el("div", "row"), s = btn(PLAY + "Start, " + b.min + " min", "go", function () { startBlock(b); }), m = btn("Mark done", "", function () { markBlock(b, m); });
    row.appendChild(s); row.appendChild(m);
    if (todo.length > 1) {
      var st = el("div", "dstep"), step = function (n, sign, label) { var x = btn(sign, "", function () { show((i + n + todo.length) % todo.length, n); var again = d.querySelectorAll(".dstep .act")[n < 0 ? 0 : 1]; if (again) again.focus({ preventScroll: true }); }); x.setAttribute("aria-label", label); return x; };
      st.appendChild(step(-1, "←", "Previous block")); st.appendChild(el("span", "", (i + 1) + " of " + todo.length)); st.appendChild(step(1, "→", "Next block")); row.appendChild(st);
    }
    d.appendChild(row);
    document.querySelectorAll(".day .st").forEach(function (x) { x.classList.toggle("sel", x.dataset.k === planMarkKey(b)); });
  }
  var at = 0; todo.forEach(function (b, i) { if (planMarkKey(b) === deckAt) at = i; }); show(at, 1);
  /* a sideways swipe turns the deck */
  var x0 = null, y0 = 0;
  d.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  d.addEventListener("touchend", function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) < 50 || Math.abs(dx) < 2 * Math.abs(dy)) return; var a = d.querySelectorAll(".dstep .act"); if (a.length) a[dx > 0 ? 0 : 1].click(); }, { passive: true });
  return function (b) { var i = todo.indexOf(b); if (i >= 0) show(i, 1); };
}

/* ---- the day, to scale ---- */
function nowMinutes(t) { var d = new Date(t); return d.getHours() * 60 + d.getMinutes(); }
function dayFixed(now) { var d = new Date(now); return plBusy(HUB.plan, d.getDay(), dayKey(now)).slice().sort(function (a, b) { return a.f - b.f; }); }
function drawDayStrip(box, plan, now, fixed, pick) {
  var nt = plan.night || { start: plMins(HUB.plan.wake), bed: plSleepMins(HUB.plan) }, blocks = plan.blocks.filter(function (b) { return b.at && !b.done && !b.deferred; });
  var from = Math.min.apply(null, [nt.start].concat(fixed.filter(function (b) { return b.t > 180; }).map(function (b) { return b.f; }))), to = Math.max.apply(null, [nt.bed + 45].concat(fixed.map(function (b) { return b.t; })));
  from = Math.floor(from / 60) * 60; to = Math.ceil(to / 60) * 60;
  var x = function (m) { return (100 * (Math.max(from, Math.min(to, m)) - from) / (to - from)).toFixed(3) + "%"; }, w = function (a, b) { return "calc(" + (100 * (Math.min(to, b) - Math.max(from, a)) / (to - from)).toFixed(3) + "% - 2px)"; };
  var wrap = el("div", "daywrap"), d = el("div", "day"); wrap.setAttribute("role", "group"); wrap.setAttribute("aria-label", "The day to scale: commitments above, study below");
  var h = '<div class="past"></div>'; for (var m = from + 60; m < to; m += 60) h += '<div class="hr" style="left:' + x(m) + '">' + (m / 60 % 2 ? "" : "<i>" + plFmt(m) + "</i>") + "</div>";
  fixed.forEach(function (b) { if (b.t <= from) return; h += '<div class="fx k-' + esc(b.k) + '" style="left:' + x(b.f) + ";width:" + w(b.f, b.t) + '" title="' + esc(b.n) + ", " + plFmt(b.f) + " to " + plFmt(b.t) + '">' + esc(b.n) + "</div>"; });
  if (nt.bed < to && nt.bed > from) h += '<div class="bed" style="left:' + x(nt.bed) + '" title="Bed by ' + plFmt(nt.bed) + '">Bed</div>';
  d.innerHTML = h + '<div class="now" title="Now"></div>';
  blocks.forEach(function (b, i) {
    var s = el("button", "st", b.at.t - b.at.f >= 24 ? trackGlyph(b.skill) : ""); s.type = "button"; s.dataset.k = planMarkKey(b); paint(s, b.skill); s.style.setProperty("--i", i); s.style.left = x(b.at.f); s.style.width = w(b.at.f, b.at.t);
    s.title = blockLabel(b) + ", " + plFmt(b.at.f) + " to " + plFmt(b.at.t); s.setAttribute("aria-label", s.title); s.onclick = function () { pick(b); }; d.appendChild(s);
  });
  wrap.appendChild(d); box.appendChild(wrap);
  function tick() { var n = nowMinutes(Date.now()); if (n < 180 && to > 1440) n += 1440; var on = n >= from && n <= to; d.querySelector(".now").hidden = !on; d.querySelector(".now").style.left = x(n); d.querySelector(".past").style.width = "calc(" + x(n) + " + 26px)"; return n; }
  var n = tick(), id = setInterval(function () { if (!wrap.isConnected) clearInterval(id); else tick(); }, 30000);
  if (wrap.scrollWidth > wrap.clientWidth) wrap.scrollLeft = parseFloat(x(n)) / 100 * wrap.scrollWidth - 70;
}

/* ---- the plan ---- */
function planRow(b) {
  var a = el("a", "pblock" + (b.done ? " done" : "") + (b.deferred ? " deferred" : "")); a.href = b.href || "#/home"; paint(a, b.skill); if (blockSitting(b)) a.onclick = function (e) { e.preventDefault(); startBlock(b); };
  a.innerHTML = '<span class="pg" aria-hidden="true">' + trackGlyph(b.skill) + '</span><span class="pbt"><span class="tk">' + esc(trackName(b.skill)) + "</span><b>" + esc(blockTask(b)) + '</b><span class="why">' + esc(b.why) + '</span></span><span class="pbat"><b>' + b.min + " min</b><span>" + (b.done ? "" : b.at ? plFmt(b.at.f) + " to " + plFmt(b.at.t) : b.deferred ? "later" : "no window left") + "</span></span>";
  if (!b.done || b.marked) {
    var k = el("button", "pck", "<i>" + TICK + "</i>"); k.type = "button"; k.setAttribute("aria-label", (b.done ? "Undo: " : "Mark done: ") + blockLabel(b)); k.title = b.done ? "Done. Tap to undo" : "Mark done"; k.setAttribute("aria-pressed", !!b.done);
    k.onclick = function (e) { e.preventDefault(); e.stopPropagation(); a.classList.toggle("done", !b.done); markBlock(b, k); }; a.appendChild(k);
  }
  return a;
}
/* the first five rows; the rest on request, and then until the page is left */
var planAll = false;
function drawPlan(box, plan, now, fixed, todo) {
  var h = el("div", "sech2", "<h3>The day, in order</h3><span>" + plural(todo.length, "block") + " left" + (todo.length ? ", " + fmtMin(plan.todo) + (todo.length > 1 && HUB.plan.gap ? " plus " + HUB.plan.gap + " min breaks" : "") : "") + "</span>"); box.appendChild(h);
  if (!plan.blocks.length) { box.appendChild(el("div", "empty", "No blocks today. Either nothing is due and every path is finished, or the calendar has no free time today.")); return; }
  var list = el("div", "plan"), n = nowMinutes(now), ahead = fixed.filter(function (f) { return f.t > n; }), wait = [];
  function fix(f) { list.appendChild(el("div", "pfix k-" + esc(f.k), "<b>" + esc(f.n) + "</b><span>" + plFmt(f.f) + " to " + plFmt(f.t) + "</span>")); }
  plan.blocks.filter(function (b) { return b.done; }).forEach(function (b) { list.appendChild(planRow(b)); });
  plan.blocks.forEach(function (b) {
    if (b.done) return; if (b.deferred) { wait.push(b); return; }
    while (b.at && ahead.length && ahead[0].f <= b.at.f) fix(ahead.shift());
    list.appendChild(planRow(b));
  });
  ahead.forEach(fix); box.appendChild(list);
  if (list.children.length > 6 && !planAll) { list.classList.add("cut"); var more = btn("Show the whole day", "ghost planall", function () { planAll = true; list.classList.remove("cut"); more.remove(); }); box.appendChild(more); }
  if (wait.length) {
    var d = el("details", "later"), sum = {}; wait.forEach(function (b) { sum[b.skill] = 1; });
    d.innerHTML = "<summary>" + plural(wait.length, "block") + " waiting for another day<i aria-hidden=\"true\">" + Object.keys(sum).map(function (k) { return '<u style="--tc:' + trackColor(k) + ";--on:" + trackOn(k) + '">' + trackGlyph(k) + "</u>"; }).join("") + "</i></summary>";
    var l = el("div", "plan"); wait.forEach(function (b) { l.appendChild(planRow(b)); }); d.appendChild(l); d.open = !!homeOpen; d.ontoggle = function () { homeOpen = d.open; }; box.appendChild(d);
  }
}
var homeOpen = false;

/* ---- the goal, and the week behind it ---- */
function drawGoal(box, now) {
  var goal = HUB.gstate.goal, x = gmToday().x || 0, st = gmStreak(plog, now), wk = "";
  for (var i = 6; i >= 0; i--) { var t = now - i * SRS_DAY, v = (plog[dayKey(t)] || {}).x || 0; wk += '<i class="' + (v >= goal ? "met" : "") + (i ? "" : " now") + '" style="--h:' + Math.round(100 * Math.min(1, v / goal)) + '%" title="' + new Date(t).toLocaleDateString(undefined, { weekday: "long" }) + ": " + v + ' XP">' + new Date(t).toLocaleDateString(undefined, { weekday: "narrow" }) + "</i>"; }
  box.appendChild(el("div", "goal", '<div class="goalr">' + gmRing(x / goal, 44) + "<div><b>" + x + "</b>of " + goal + ' XP</div></div><div><h3><a href="#/progress">' + (st.days ? st.days + "-day streak" : x >= goal ? "Goal met" : (goal - x) + " XP to go") + "</a></h3><p>" + (x >= goal ? "Today's goal is done. " : st.days ? (goal - x) + " XP keeps it going. " : "Reach the goal to start a streak. ") + (st.freezes ? plural(st.freezes, "freeze") + " banked." : "") + '</p><div class="wk">' + wk + "</div></div>"));
}

/* ---- every track ---- */
function homeTracks(now) {
  var out = [];
  schOrder(now).forEach(function (sc) { var R = schoolRead(sc), dm = schDemand(sc, R, now), before = schDaysUntil(sc.termStart, now); out.push({ k: "school:" + sc.id, name: sc.code, lv: dm.exam ? dm.exam.label.split("·")[0].trim() + " in " + dm.exam.days + " d" : schDone(sc, now) ? "Finished" : before > 0 ? "Starts in " + before + " d" : "Week " + dm.week, meta: R.native ? courseLessonsPassed(COURSES[sc.native]) + " of " + courseLessonsTotal(COURSES[sc.native]) + " lessons" : R.has ? Math.round(100 * R.mastery) + "% mastered" : "no progress saved yet", due: R.due + R.misses, bar: R.mastery }); });
  var P = pokerRead(); out.push({ k: "poker", name: "Poker", lv: courseLevel("poker").name, meta: P.lessons + " of " + POKER_TOTAL_LESSONS + " lessons", due: P.due, bar: P.lessons / POKER_TOTAL_LESSONS });
  hubSkills().forEach(function (cid) { var c = COURSES[cid], n = courseLessonsPassed(c), all = courseLessonsTotal(c); out.push({ k: cid, name: c.name, lv: courseLevel(cid).name, meta: n + " of " + all + " lessons", due: dueIds(cid).length, bar: n / all }); });
  var ql = qtLevel(HUB.quant); out.push({ k: "quant", name: "Quant", lv: ql.name, meta: qtPlayedToday(HUB.quant, todayKey(), dayKey) ? "played today" : "a 2-minute warm-up", due: 0, bar: ql.score / 100 });
  out.push(pmCardData());
  return out;
}
function drawTiles(box, now) {
  var s = el("section"); s.innerHTML = '<div class="sech2"><h3><a href="#/skills">Skill Builder</a></h3></div>';
  var g = el("div", "tiles");
  homeTracks(now).forEach(function (t) {
    var a = el("a", "tile"); a.href = t.k === "quant" ? "#/quant" : trackHref(t.k); paint(a, t.k); a.title = t.name + ": " + t.lv + ", " + t.meta + (t.due ? ", " + t.due + " due" : "");
    a.innerHTML = '<span class="tg" aria-hidden="true">' + trackGlyph(t.k) + "</span><b>" + esc(t.name) + "</b><small>" + esc(t.lv) + '</small><span class="tb"><i style="width:' + Math.round(100 * Math.min(1, t.bar)) + '%"></i></span>' + (t.due ? '<span class="td">' + t.due + '</span>' : "");
    g.appendChild(a);
  });
  s.appendChild(g); box.appendChild(s);
}

/* ---- stacked columns: [{ by: { track: amount }, label, now, tip }] ---- */
function chartName(k) { var sc = SCHOOL_COURSES.filter(function (x) { return x.native === k || x.id === k; })[0]; return sc ? sc.code : k === "other" ? "Other" : trackName(k); }
function stackChart(cols, count) {
  var mx = 1, seen = {}; cols.forEach(function (c) { c.tot = Object.keys(c.by).reduce(function (a, k) { return a + c.by[k]; }, 0); mx = Math.max(mx, c.tot); Object.keys(c.by).forEach(function (k) { if (c.by[k] > 0) seen[k] = (seen[k] || 0) + c.by[k]; }); });
  var order = Object.keys(seen).sort(function (a, b) { return seen[b] - seen[a]; });
  return '<div class="stk">' + cols.map(function (c) { return '<div title="' + esc(c.tip) + '">' + (count ? "<b>" + c.tot + "</b>" : "") + (c.tot ? order.slice().reverse().map(function (k) { return c.by[k] > 0 ? '<i style="height:' + ((count ? 82 : 100) * c.by[k] / mx).toFixed(1) + "%;--tc:" + trackColor(k) + '"></i>' : ""; }).join("") : "<u></u>") + "</div>"; }).join("") + "</div>" +
    '<div class="stkx">' + cols.map(function (c) { return "<span" + (c.now ? ' class="now"' : "") + ">" + c.label + "</span>"; }).join("") + "</div>" + '<div class="stkkey">' + order.map(function (k) { return '<span><i style="--tc:' + trackColor(k) + '"></i>' + esc(chartName(k)) + "</span>"; }).join("") + "</div>";
}
function drawBehind(box, now) {
  var cols = [], best = 0, P = pokerRead().plog;
  for (var i = 20; i >= 0; i--) {
    var t = now - i * SRS_DAY, k = dayKey(t), d = plog[k], by = {}, sum = 0;
    if (d) { Object.keys(d.by || {}).forEach(function (c) { var m = (d.by[c].s || 0) / 60; if (m > 0) { by[c] = m; sum += m; } }); if (d.s / 60 - sum > 1) by.other = d.s / 60 - sum; }
    if (P[k]) by.poker = (by.poker || 0) + P[k].s / 60;
    var tot = Object.keys(by).reduce(function (a, c) { return a + by[c]; }, 0), dt = new Date(t); if (tot > best) best = tot;
    cols.push({ by: by, now: !i, label: i % 5 ? "" : i ? dt.getMonth() + 1 + "/" + dt.getDate() : "today", tip: dt.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" }) + ": " + Math.round(tot) + " min" });
  }
  var all = Object.keys(plog).reduce(function (a, k) { return a + plog[k].s; }, 0), xp = hubTotalXP();
  box.appendChild(el("div", "panel", '<div class="sech2"><h3>Last three weeks, day by day</h3><span>' + (best ? "best day " + Math.round(best) + " min" : "minutes studied") + "</span></div>" + stackChart(cols) +
    '<div class="stats"><div class="stat"><b>' + fmtDur(all) + '</b><span>all time</span></div><div class="stat"><b>' + xp.toLocaleString() + '</b><span>XP</span></div><div class="stat"><b>' + esc(rankIn(SB_RANKS, xp).name) + '</b><span>rank</span></div></div>'));
}
function drawAhead(box, now) {
  var fc = plForecast(allSkillIds().map(function (id) { return { skill: skInfo(id).course, due: skills[id].due }; }), now, 7, dayKey);
  box.appendChild(el("div", "panel", '<div class="sech2"><h3><a href="#/calendar/forecast">Reviews coming up</a></h3></div>' + stackChart(fc.map(function (r, i) {
    var day = new Date(now + i * SRS_DAY); return { by: r.by, now: !i, label: i ? day.toLocaleDateString(undefined, { weekday: "short" }) : "today", tip: (i ? day.toLocaleDateString(undefined, { weekday: "long" }) : "Today") + ": " + (Object.keys(r.by).map(function (k) { return r.by[k] + " " + chartName(k); }).join(", ") || "none") };
  }), true) + '<p class="pnote">Every skill on the schedule has a due date, so this is exact. New lessons add to it.</p>'));
}

function drawHome(box) {
  var now = Date.now(), hr = new Date(now).getHours(), W = weekPlan(now), plan = W.rows[0].plan;
  planRemember(plan); planLog(W, now);
  if (homeStill) box.classList.add("still");
  var live = plan.blocks.filter(function (b) { return !b.deferred; }), todo = live.filter(function (b) { return !b.done; }), down = windingDown(plan, now), fixed = dayFixed(now);
  drawQuote(box, hr < 5 ? "Late night" : hr < 12 ? "Good morning" : hr < 18 ? "Good afternoon" : "Good evening", new Date(now).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) + (plan.why ? ", " + esc(plan.why) : "") + ". Study: <b>" + planLine(plan).replace(/ · /g, ", ") + "</b>");
  var life = el("div", "hlife"); drawTasks(life, plan); var lr = el("div", "hlr"); drawGoalCard(lr); drawTonight(lr); if (!down) drawReady(lr); life.appendChild(lr); box.appendChild(life);
  drawHomeMarkets(box); drawHomeEcon(box);
  var pick = drawDeck(box, plan, todo, live, down);
  var q = el("div", "quick"), due = dueIds(null);
  if (due.length) { var mins = dueMinutes(due); if (mins > 12) q.appendChild(btn("10 min of reviews", "ghost", function () { startSession("due", null, null, 10); })); q.appendChild(btn("All reviews (" + due.length + ", " + fmtMin(mins) + ")", "ghost", function () { startSession("due", null); })); }
  box.appendChild(q);
  drawDayStrip(box, plan, now, fixed, pick);
  var sel = todo.filter(function (b) { return planMarkKey(b) === deckAt; })[0] || todo[0]; if (sel && !down) box.querySelectorAll(".day .st").forEach(function (x) { x.classList.toggle("sel", x.dataset.k === planMarkKey(sel)); });

  drawHomeNews(box);
  var cols = el("div", "hcols"), main = el("section"), side = el("div", "hside"); cols.appendChild(main); cols.appendChild(side); box.appendChild(cols);
  drawPlan(main, plan, now, fixed, todo);
  drawBacklog(main, W, now);
  main.appendChild(el("p", "pnote wkline", nightLine(plan) + paceLine(plan) + weekLine(W) + reviewLine() + ' <a href="#/calendar/week">See the week</a>'));
  main.appendChild(el("details", "help", "<summary>How today was planned</summary><p class=\"pnote\">" + (plan.over ? "<b>This day asks for about " + fmtMin(plan.over) + " more than your limit</b>, because schoolwork always stays on. " : "") + (plan.waiting >= 5 && !main.querySelector(".backlog") ? "About <b>" + fmtMin(plan.waiting) + "</b> of due reviews wait for another day. " : "") + "Study limit today: <b>" + plan.budget + " min</b> (" + (plan.why || "your normal cap") + ")" + (plan.due ? ", after " + Math.round(plan.due) + " min of assignment work" : "") + (plan.outside ? ". Homework and assignments come on top: " + fmtMin(plan.outside) + " today" : "") + ". Times are learned from how long your own sessions take. Schoolwork goes first, then reviews by how overdue they are, new lessons, reading, and one applied session. The streak counts days you reach your XP goal, and every 7 of them earn a freeze for a missed day. Edit the week, the cap and the priorities in <a href='#/calendar/settings'>Calendar, Settings</a>.</p>"));
  drawGoal(side, now); drawTiles(side, now);
  var foot = el("p", "hfoot"); foot.innerHTML = '<span id="savetag"></span> · <a href="#/sync">Sync, backup and install</a> · <a href="#/method">How this works</a>'; box.appendChild(foot); drawSaveTag();
}

/* the Progress page: today's goal, twelve weeks of study by track, and where the time went */
function drawProgress(box) {
  var now = Date.now(), sun = lfWeek(todayKey()), P = pokerRead().plog, cols = [], sum = {}, xp = hubTotalXP();
  for (var i = 11; i >= 0; i--) {
    var wk = lfAdd(sun, -7 * i), by = {};
    lfWeekDays(wk).forEach(function (k) {
      var d = plog[k], t = 0; if (d) { Object.keys(d.by || {}).forEach(function (c) { var m = (d.by[c].s || 0) / 60; t += m; if (m > 0) by[c] = (by[c] || 0) + m; }); if (d.s / 60 - t > 1) by.other = (by.other || 0) + d.s / 60 - t; }
      if (P[k]) by.poker = (by.poker || 0) + P[k].s / 60;
    });
    var tot = 0; Object.keys(by).forEach(function (c) { tot += by[c]; sum[c] = (sum[c] || 0) + by[c]; });
    cols.push({ by: by, now: !i, label: i ? i % 3 ? "" : worldDate(wk) : "now", tip: "Week of " + worldDate(wk) + ": " + (tot ? fmtMin(Math.round(tot)) : "nothing yet") });
  }
  box.innerHTML = '<div class="crumbs"><a href="#/home">Today</a><span>›</span>Progress</div><div class="vhead"><div><h1>Progress</h1><p>' + xp.toLocaleString() + " XP in all. Rank: " + esc(rankIn(SB_RANKS, xp).name) + ".</p></div></div>";
  var g = el("div", "wcols"), a = el("section", "panel"), side = el("div", "wside");
  a.innerHTML = '<div class="sech2"><h3>Twelve weeks</h3><span>minutes studied</span></div>' + stackChart(cols); drawGoal(side, now);
  var keys = Object.keys(sum).filter(function (c) { return sum[c] >= 1; }).sort(function (x, y) { return sum[y] - sum[x]; }), w = el("section", "panel"); w.innerHTML = '<div class="sech2"><h3>Where it went</h3><span>twelve weeks</span></div>' + (keys.length ? "" : '<p class="pnote">Nothing timed yet. It counts as you study.</p>');
  keys.forEach(function (c) { var r = el(c === "other" ? "div" : "a", "gline", '<span class="gt"><b>' + esc(chartName(c)) + "</b><small>" + fmtMin(Math.round(sum[c])) + '</small><span class="gb"><i style="width:' + Math.round(100 * sum[c] / sum[keys[0]]) + '%"></i></span></span>'); if (c !== "other") r.href = trackHref(c); paint(r, c); w.appendChild(r); });
  side.appendChild(w); var left = el("div", "wside"); left.appendChild(a); drawAhead(left, now); drawBehind(left, now); g.appendChild(left); g.appendChild(side); box.appendChild(g);
  var r2 = el("div", "row"); r2.style.marginTop = "18px"; [["#/calendar/month", "Day by day"], ["#/skills", "Levels and trophies"], ["#/calendar/settings", "Change the daily goal"]].forEach(function (x) { var l = el("a", "act ghost", x[1]); l.href = x[0]; r2.appendChild(l); }); box.appendChild(r2);
}
