/* ============================================================
   UI 4e: search. One icon beside the theme button, or / or Cmd K.
   The list and the ranking are in sb/search.js.
   ============================================================ */
/* the app's own pages: address, name, what it is, other words for it. A view that is not here is still found, by its address */
var FND_PAGES = [
  ["home", "Today", "The front page", "home dashboard front page"], ["tasks", "Tasks", "Everything open, by when", "to-dos todo list ideas"], ["goals", "Goals", "This term's goals and their steps", ""], ["goals/new", "New goal", "Set a goal", "add goal"],
  ["goals/checkin", "Evening check-in", "Three quick lines", "tonight journal"], ["goals/review", "Sunday reset", "Look back and set the week", "weekly review"], ["goals/quotes", "Quotes", "Your lines and the collection", ""],
  ["calendar/week", "Calendar", "The next seven days", "week plan schedule"], ["calendar/forecast", "Forecast", "Assignments, exams and reviews coming up", "deadlines assignments exams due"], ["calendar/month", "Month", "What you did, day by day", "history"], ["calendar/settings", "Week & settings", "Classes, hockey, sleep, limits and calendars", "settings schedule sleep hockey practice import linked calendars apple outlook canvas ics early mornings in season priorities pace"],
  ["world", "News", "Headlines and what they teach", "wsj espn"], ["world/markets", "Markets", "Prices and rates with their graphs", "stocks bonds yields"], ["world/calendar", "Economic calendar", "Releases and their figures", "economy"], ["world/setup", "News connector", "Live prices and headlines", "setup keys"],
  ["finances", "Finances", "Your money, kept like a company's books", "money spending corporate"], ["finances/income", "Income statement", "Income streams, costs and what is left", "revenue expenses profit income job dividends spending"], ["finances/cash", "Cash and cards", "What you can spend, and when cards are due", "credit card due payment bills cash flow subscriptions rewards"], ["finances/balance", "Balance sheet", "What you own, less what you owe", "net worth accounts assets debt loans ratios"], ["finances/budget", "Budget", "What each line gets in a month", "plan forecast"], ["finances/entries", "Entries", "Every dollar in and out, and bank files", "transactions ledger import csv expense"], ["finances/portfolio", "Portfolio", "What you hold and what it is worth", "stocks schwab bitcoin gemini holdings investments"],
  ["skills", "Skill Builder", "Every track and its level", "learn skills trophies"], ["school", "School", "Your courses and key dates", "courses classes"], ["school/grades", "Grades", "Where each course stands, and what the final has to be", "grade scores gpa weights final canvas"], ["quant", "Quant games", "Timed games, no stakes", "mental math"],
  ["polymath", "Polymath", "Reading and depth", "reading pages"], ["polymath/library", "Polymath: Library", "The book you are on, and the queue", "books queue"], ["polymath/fields", "Polymath: Fields", "Deep fields, essays and the map", "essay map"], ["polymath/review", "Polymath: Review", "The quarterly review", ""],
  ["library/all", "Library", "Every reference card", "formulas"], ["library/glossary", "Glossary", "Every term", "definitions"], ["library/reading", "Reading lists", "Books for each skill", ""], ["method", "How this works", "The method and its sources", "the science method"],
  ["c/s63/exam", "Series 63: Exam plan", "The exam date, Knopman hours and scores", "knopman marks nasaa securities exam benchmark"],
  ["progress", "Progress", "Study time and streak", "stats xp streak"], ["reminders", "Reminders", "Nudges on your phone", "notifications alerts"],
  ["health", "Health", "Recovery, sleep and training", "whoop recovery"], ["health/sleep", "Sleep", "Hours, bedtimes and stages", "whoop nights"], ["health/training", "Training", "Strain and workouts", "whoop workouts"], ["health/works", "What works for you", "Your own days compared", "patterns"], ["health/setup", "WHOOP connection", "Permissions and sign-in", "connect whoop"], ["sync", "Sync, backup and install", "Devices, backup file and app install", "settings backup restore export passphrase token"]
];
var fndFixed = null, fndAll = [], fndHits = [], fndPick = 0, fndOpenKind = "", fndGoal = null;

/* lessons, words and pages change only with a new version: listed once, on the first search */
function fndStatic() {
  if (fndFixed) return fndFixed;
  var out = FND_PAGES.map(function (p) { return { kind: "page", title: p[1], sub: p[2], alt: p[3] ? p[3].split(" ").concat(p[3]) : [], href: "#/" + p[0], k: p[0].indexOf("c/") === 0 ? p[0].split("/")[1] : p[0].split("/")[0] === "polymath" || p[0] === "quant" ? p[0].split("/")[0] : "life", icon: p[0].split("/")[0], w: 6 }; });
  VIEWS.forEach(function (v) { if (["c", "poker", "drill", "recovery"].indexOf(v) < 0 && !FND_PAGES.some(function (p) { return p[0].split("/")[0] === v; })) out.push({ kind: "page", title: v.charAt(0).toUpperCase() + v.slice(1), sub: "", href: "#/" + v, k: "life", icon: v, w: 6 }); });
  QT_GAMES.forEach(function (G) { out.push({ kind: "page", title: G.name, sub: "Quant game", href: "#/quant/" + G.id, k: "quant" }); });
  Object.keys(WORLD_SERIES).forEach(function (id) { out.push({ kind: "page", title: WORLD_SERIES[id].n, sub: "Markets", alt: WORLD_SERIES[id].about ? [WORLD_SERIES[id].about] : [], href: "#/world/n/" + id, k: "life", icon: "world" }); });
  Object.keys(WORLD_EVENTS).forEach(function (id) { out.push({ kind: "page", title: WORLD_EVENTS[id].n, sub: "Economic release", href: "#/world/e/" + id, k: "life", icon: "world" }); });
  out = out.concat(fndPoker(POKER_INDEX));
  COURSE_ORDER.forEach(function (cid) { var sc = SCHOOL_COURSES.filter(function (x) { return x.native === cid; })[0]; out = out.concat(fndCourse(COURSES[cid], sc && sc.code)); });
  /* a course page that draws a course app of its own (MATH 340); a finished one ranks last */
  SCHOOL_COURSES.concat(SCHOOL_PAST).forEach(function (sc) {
    if (sc.native) (sc.links || []).filter(function (l) { return l[1].indexOf("apply/") === 0; }).forEach(function (l) { out.push({ kind: "page", title: sc.name + ": " + l[0], sub: sc.code, alt: [sc.code + " " + l[0]], href: schLink(sc, l[1]), k: "school:" + sc.id, w: -2 }); });
    else schoolPages(sc).forEach(function (p) { out.push({ kind: "page", title: sc.name + ": " + p.title, sub: sc.code + (sc.past ? ", finished" : ""), alt: [sc.code + " " + p.title], href: schLink(sc, p.id), k: "school:" + sc.id, w: sc.past ? -14 : -2 }); });
    if (!sc.past) (sc.keyDates || []).forEach(function (d) { out.push({ kind: "date", title: d.label, sub: sc.code, alt: [sc.name + " " + d.label, sc.code + " " + d.label], day: d.date, href: "#/school", seek: d.label, k: "school:" + sc.id }); });
  });
  return (fndFixed = out.map(fndPrep));
}
/* yours, read fresh each time the box opens */
function fndMine() {
  var today = todayKey(), out = LIFE ? fndLife(LIFE, today) : [];
  /* the lines of your books by name. The entries stay out, like the evening check-ins */
  if (LIFE && finAny()) { var FL = fnLines(LIFE.lines); Object.keys(FL).forEach(function (id) { out.push({ kind: "page", title: FL[id].n, sub: "Finances", href: "#/finances/line/" + id, k: "life", icon: "finances" }); }); }
  plDeadlines(HUB.plan, today, 22).forEach(function (d) { var n = d.n.replace(/\s*[-–:(]?\s*(is )?due\)?$/i, ""); out.push({ kind: "date", title: n, sub: d.cal || "From your calendar", day: d.key, href: "#/calendar/forecast", seek: n, k: "school", w: 4 }); });
  if (PM) {
    pmBooks(PM).forEach(function (b) { out.push({ kind: "book", title: b.title, sub: [b.author, b.field].filter(Boolean).join(", "), href: "#/polymath/library", seek: b.title, k: "polymath", w: 2 }); });
    pmFields().forEach(function (f) { out.push({ kind: "page", title: f.name, sub: "Polymath field", href: "#/polymath/fields/" + f.id, k: "polymath" }); });
  }
  return out.map(fndPrep);
}

/* the typed words marked in a line, whatever its accents */
function fndMark(s, toks) {
  return String(s).split(/([\p{L}\p{N}\p{M}'’]+)/u).map(function (x, i) { var f = i % 2 ? fndFold(x) : ""; return f && toks.some(function (t) { return f.indexOf(t) === 0 || t.length > 2 && f.indexOf(t) > 0; }) ? "<mark>" + esc(x) + "</mark>" : esc(x); }).join("");
}
function fndRow(it, i, toks, typed) {
  var a = el("a", "frow" + (it.done ? " done" : "")), why = fndWhy(it, typed), sub = why || it.sub || "", tags = [it.from, it.day ? lifeDay(it.day) : "", it.done ? "done" : ""].filter(Boolean).join(", ");
  a.href = it.href; a.id = "fnd_" + i; a.setAttribute("role", "option"); a.tabIndex = -1; paint(a, it.k);
  a.innerHTML = '<span class="pg" aria-hidden="true">' + (it.k !== "life" ? trackGlyph(it.k) : it.kind === "task" ? TICK : ICON[it.icon] || ICON.home) + '</span><span class="ft"><b' + (it.lang === "he" ? ' class="rtl" lang="he"' : it.lang ? ' lang="' + it.lang + '"' : "") + ">" + fndMark(it.title, toks) + "</b>" + (sub ? "<small>" + (sub.indexOf("\\(") >= 0 ? esc(sub) : fndMark(sub, toks)) + "</small>" : "") + "</span>" + (tags ? "<em>" + esc(tags) + "</em>" : "");
  a.onclick = function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); fndGo(it); };
  a.onpointermove = function () { if (fndPick !== i) fndSelect(i); };
  return a;
}
function fndGo(it) {
  fndGoal = it.seek || null; $("find").close();
  if (location.hash === it.href) route(); else go(it.href);
}
function fndSelect(i, scroll) {
  var rows = $("findlist").querySelectorAll(".frow"), inp = $("findin"); if (!rows.length) { inp.removeAttribute("aria-activedescendant"); return; }
  fndPick = (i + rows.length) % rows.length;
  rows.forEach(function (r, n) { r.setAttribute("aria-selected", n === fndPick); });
  inp.setAttribute("aria-activedescendant", rows[fndPick].id); if (scroll) rows[fndPick].scrollIntoView({ block: "nearest" });
}
function fndDraw() {
  var typed = $("findin").value, box = $("findlist"), say = $("findsay"), toks = fndFold(typed).split(" ").filter(Boolean); box.innerHTML = ""; fndHits = []; box.scrollTop = 0;
  if (!toks.length) {
    say.textContent = "";
    var g = el("div", "ftiles"); g.setAttribute("role", "group"); g.setAttribute("aria-label", "Open a track");
    ["poker"].concat(hubSkills(), ["polymath"], SCHOOL_COURSES.map(function (s) { return "school:" + s.id; })).forEach(function (k) {
      var it = { k: k, href: trackHref(k) }, a = el("a", "frow ftile", '<span aria-hidden="true">' + trackGlyph(k) + "</span><b>" + esc(trackName(k)) + "</b>"), i = fndHits.length;
      a.href = it.href; a.id = "fnd_" + i; a.tabIndex = -1; a.setAttribute("role", "option"); paint(a, k); a.onclick = function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); fndGo(it); }; fndHits.push(it); g.appendChild(a);
    });
    box.appendChild(g); fndPick = -1; $("findin").removeAttribute("aria-activedescendant"); return;
  }
  var R = fndSearch(fndAll, typed, 0);
  if (!R.n) { box.appendChild(el("p", "fnone", "Nothing matches <b>" + esc(typed.trim()) + "</b>. Try fewer words, or the English meaning.")); say.textContent = "No results"; $("findin").removeAttribute("aria-activedescendant"); return; }
  if (R.near) box.appendChild(el("p", "fnone near", "Nothing spelled <b>" + esc(typed.trim()) + "</b>. These are close."));
  R.groups.forEach(function (G) {
    var open = fndOpenKind === G.kind, cap = open ? 60 : R.groups.length === 1 ? 12 : 4, s = el("section", "fgroup"), h = el("h3", "", esc(G.name)); s.setAttribute("role", "group"); s.setAttribute("aria-label", G.name); s.appendChild(h);
    G.items.slice(0, cap).forEach(function (it) { s.appendChild(fndRow(it, fndHits.length, toks, typed)); fndHits.push(it); });
    if (G.of > cap && !open) { var m = btn("Show " + (G.of > 60 ? "60 of " : "all ") + G.of, "ghost sm", function () { fndOpenKind = G.kind; fndDraw(); fndSelect(fndHits.indexOf(G.items[0]), true); $("findin").focus(); }); s.appendChild(m); }
    box.appendChild(s);
  });
  say.textContent = plural(R.n, "result"); fndSelect(0); typeset(box);
}
function fndOpen() {
  var d = $("find"); if (d.open || document.querySelector("dialog[open]") || $("findBtn").hidden) return;
  fndAll = fndMine().concat(fndStatic()); fndOpenKind = ""; $("findin").value = ""; d.showModal(); fndDraw(); $("findin").focus();
}
/* while questions are being asked the answers stay out of reach */
function fndButton() { $("findBtn").hidden = view === "drill" || location.hash.indexOf("/exam") > 0; }
function fndKey(e) {
  if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") { e.preventDefault(); if ($("find").open) $("find").close(); else fndOpen(); return; }
  if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !(e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) && !document.querySelector("dialog[open]") && !$("findBtn").hidden) { e.preventDefault(); fndOpen(); }
}
/* a result inside a long page: bring its row into view and light it up. Called by route() once the page is drawn */
function fndLand(main) {
  var want = fndGoal && fndFold(fndGoal); fndGoal = null; if (!want) return;
  var best = null, all = main.querySelectorAll("td, b, span, small, dt, h2, h3, a");
  for (var i = 0; i < all.length && !best; i++) if (fndFold(all[i].textContent) === want) best = all[i];
  for (i = 0; i < all.length; i++) if (!best || best.partial) { var t = fndFold(all[i].textContent); if (t.indexOf(want + " ") === 0 && (!best || t.length < best.len)) best = { partial: true, len: t.length, node: all[i] }; }
  if (!best) return; if (best.partial) best = best.node;
  var row = best.closest("tr, .fx, .trow, .syrow, .clist > div, .dates > div, .busylist > div, li") || best;
  row.scrollIntoView({ block: "center" }); row.classList.add("fhit"); setTimeout(function () { row.classList.remove("fhit"); }, 2600);
}
(function () {
  var d = $("find"), i = $("findin"), vv = window.visualViewport;
  $("findBtn").onclick = fndOpen; document.addEventListener("keydown", fndKey);
  i.oninput = function () { fndOpenKind = ""; fndDraw(); };
  i.onkeydown = function (e) {
    if (e.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); fndSelect(e.key === "ArrowDown" ? fndPick + 1 : fndPick < 0 ? -1 : fndPick - 1, true); }
    else if (e.key === "Enter") { e.preventDefault(); if (fndHits[fndPick]) fndGo(fndHits[fndPick]); }
  };
  $("findx").onclick = function () { d.close(); }; d.onclick = function (e) { if (e.target === d) d.close(); };
  window.addEventListener("hashchange", function () { if (d.open) d.close(); });
  /* an iPhone's keyboard covers the page rather than shrinking it: the list ends above the keys */
  if (vv) { var fit = function () { d.style.setProperty("--vvh", vv.height + "px"); }; vv.addEventListener("resize", fit); fit(); }
})();
