/* ============================================================
   SEARCH: one list of everything in the app, and how it is ranked
   The model, with no screen in it (sb/ui/46_search.js draws it).
   An entry:
     { kind, title, sub, alt: [other names], body, href, k, seek, w }
   k is the track whose colour it wears; seek, the words to scroll to
   on the page it opens; w, a small push up or down in the ranking.
   Accents, Hebrew points and punctuation are ignored, so "gora"
   finds göra and "shalom" finds שָׁלוֹם. Nothing typed here is kept.
   ============================================================ */
var FND_KINDS = [["task", "Tasks"], ["goal", "Goals"], ["date", "Dates"], ["page", "Pages"], ["word", "Words"], ["lesson", "Lessons"], ["term", "Terms"], ["card", "Reference cards"], ["book", "Books"]];
var FND_FINALS = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };

function fndFold(s) {
  return String(s == null ? "" : s).normalize("NFD").replace(/\p{M}|['’‘`״׳]/gu, "").toLowerCase().replace(/[ךםןףץ]/g, function (c) { return FND_FINALS[c]; }).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
/* a lesson's own markup, down to its words */
function fndText(s) {
  return String(s == null ? "" : s).replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}
function fndPrep(it) {
  it.t = fndFold(it.title); it.a = (it.alt || []).map(fndFold).filter(Boolean); it.s = fndFold(it.sub); it.plain = it.body ? fndText(it.body) : ""; it.b = fndFold(it.plain);
  it.raw = [it.title].concat(it.alt || []).map(function (x) { return String(x).normalize("NFC").toLowerCase(); });
  return it;
}
function fndAt(text, x) { return (" " + text).indexOf(" " + x) >= 0; }   /* x starts a word of text */

/* how well an entry answers what was typed; 0 is not at all. q is folded, toks are its words */
function fndScore(it, q, toks, raw) {
  var s = 0, any = function (f) { return it.a.some(f); };
  if (it.t === q) s = 100;
  else if (any(function (a) { return a === q; })) s = 90;
  else if ((it.t + " ").indexOf(q + " ") === 0) s = 80;
  else if (it.t.indexOf(q) === 0) s = 74;
  else if (fndAt(it.t, q)) s = 64;
  else if (any(function (a) { return a.indexOf(q) === 0; })) s = 56;
  else if (any(function (a) { return fndAt(a, q); })) s = 48;
  else if (q.length > 2 && it.t.replace(/ /g, "").indexOf(q.replace(/ /g, "")) === 0) s = 46;   /* 3bet for 3-bet */
  else {
    var sum = 0;
    for (var i = 0; i < toks.length; i++) {
      var x = toks[i], p = fndAt(it.t, x) ? 40 : any(function (a) { return fndAt(a, x); }) ? 34 : x.length > 2 && it.t.indexOf(x) >= 0 ? 24 : fndAt(it.s, x) ? 18 : x.length > 2 && fndAt(it.b, x) ? 8 : 0;
      if (!p) return 0;
      sum += p;
    }
    s = sum / toks.length;
  }
  if (raw && it.raw.indexOf(raw) >= 0) s += 6;   /* the accents were right too: år before ar */
  return Math.max(1, s + (it.w || 0) - Math.min(4, it.t.length / 25));
}
/* one slip of the finger apart: a letter wrong, missing, extra or swapped */
function fndNear(a, b) {
  if (a === b) return true;
  var d = a.length - b.length, i = 0, j = 0; if (d > 1 || d < -1) return false;
  while (i < a.length && a[i] === b[i]) i++;
  while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  var x = a.slice(i, a.length - j), y = b.slice(i, b.length - j);
  return x.length <= 1 && y.length <= 1 || x.length === 2 && y.length === 2 && x[0] === y[1] && x[1] === y[0];
}
/* { groups: [{ kind, name, items, of }], n, near }: grouped by kind, the kind with the best answer first.
   near: nothing matched as typed, so these are one letter off */
function fndSearch(list, typed, per) {
  var q = fndFold(typed), toks = q.split(" ").filter(Boolean), raw = String(typed || "").trim().normalize("NFC").toLowerCase(), hits = [], near = false;
  if (!q) return { groups: [], n: 0, near: false };
  list.forEach(function (it, i) { var s = fndScore(it, q, toks, raw); if (s) hits.push({ it: it, s: s, i: i }); });
  if (!hits.length && toks.some(function (x) { return x.length > 3; })) {
    near = true;
    list.forEach(function (it, i) {
      var words = (it.t + " " + it.a.join(" ")).split(" ");
      if (toks.every(function (x) { return words.some(function (w) { return x.length > 3 ? fndNear(x, w) : w === x; }); })) hits.push({ it: it, s: 20 - Math.min(9, words.length), i: i });
    });
  }
  hits.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
  var by = {}, order = [];
  hits.forEach(function (h) { var g = by[h.it.kind]; if (!g) { g = by[h.it.kind] = { kind: h.it.kind, name: (FND_KINDS.filter(function (k) { return k[0] === h.it.kind; })[0] || ["", h.it.kind])[1], items: [], of: 0, best: h.s }; order.push(g); } g.of++; if (!per || g.items.length < per) g.items.push(h.it); });
  var rank = function (g) { return FND_KINDS.map(function (k) { return k[0]; }).indexOf(g.kind); };
  order.sort(function (a, b) { return Math.round(b.best / 5) - Math.round(a.best / 5) || rank(a) - rank(b); });
  return { groups: order, n: hits.length, near: near && hits.length > 0 };
}
/* the words around a match deep in a lesson, so the row shows why it is there; "" when the title or its line already does */
function fndWhy(it, typed) {
  var toks = fndFold(typed).split(" ").filter(Boolean), miss = toks.filter(function (x) { return it.t.indexOf(x) < 0 && it.s.indexOf(x) < 0 && !it.a.some(function (a) { return fndAt(a, x); }); })[0];
  if (!miss || !it.plain) return "";
  var words = it.plain.split(" "), at = -1;
  for (var i = 0; i < words.length && at < 0; i++) if (fndAt(fndFold(words[i]), miss)) at = i;
  if (at < 0) return "";
  var from = Math.max(0, at - 6);
  return (from ? "… " : "") + words.slice(from, at + 10).join(" ") + (at + 10 < words.length ? " …" : "");
}

/* ---- what there is to find ---- */
function fndBlocks(L) {
  return (L.blocks || []).map(function (b) { return [b.x, b.note, b.caption, b.punch, b.title, b.claim].concat(b.steps || [], (b.rows || []).map(function (r) { return r.join(" "); })).filter(function (x) { return typeof x === "string"; }).join(" "); }).join(" ");
}
/* a registered course: lessons, words, glossary, reference cards, reading list, classes and tabs */
function fndCourse(c, code) {
  var out = [], at = "#/c/" + c.id, names = [c.name].concat(code ? [code] : []), says = code || c.name;
  var put = function (o) { o.k = c.id; out.push(o); };
  put({ kind: "page", title: c.name, sub: code ? code + ", its lessons in order" : c.tagline || "Its lessons in order", alt: code ? [code] : [], href: at, w: 8 });
  var tabs = [["practice", "Practice", "Reviews due and free practice"], ["apply", c.kind === "quant" ? "Games" : "Apply", "Use it in a real setting"], ["level", "Level", "Where you stand"], ["library/cards", "Reference cards", ""], ["library/glossary", "Glossary", ""], ["library/reading", "Reading list", ""]];
  if (c.classes) tabs.unshift(["syllabus", "Syllabus", "Every class with its lessons and homework"]);
  tabs.forEach(function (t) { put({ kind: "page", title: c.name + ": " + t[1], sub: t[2] || says, alt: names.map(function (n) { return n + " " + t[1]; }), href: at + "/" + t[0], w: -2 }); });
  c.stages.forEach(function (S) { S.lessons.forEach(function (L) { put({ kind: "lesson", title: L.title, sub: says + ", stage " + S.n + ". " + (L.gist || ""), alt: [L.sub, L.sec].filter(Boolean), body: fndBlocks(L), href: at + "/learn/" + L.id }); }); });
  Object.keys(c.words || {}).forEach(function (lid) {
    c.words[lid].forEach(function (x) { put({ kind: "word", title: x.w, lang: c.lang, sub: x.g, alt: fndMeanings(x.g).concat([x.t, x.f].filter(Boolean)), body: [x.ex, x.exg].filter(Boolean).join(" "), from: c.name, href: at + "/learn/" + lid, seek: x.w }); });
  });
  (c.glossary || []).forEach(function (g) { put({ kind: "term", title: g[0], sub: g[2], alt: g[1] || [], from: says, href: at + "/library/glossary", seek: g[0] }); });
  (c.formulas || []).forEach(function (f) { put({ kind: "card", title: f.name, sub: says + ", " + f.topic, body: [f.f, f.note].filter(Boolean).join(" "), href: at + "/library/cards", seek: f.name }); });
  (c.reading || []).forEach(function (g) { g.items.forEach(function (it) { put({ kind: "book", title: it[0], sub: says + " reading list. " + it[1], href: at + "/library/reading", seek: it[0] }); }); });
  (c.classes || []).forEach(function (k) { put({ kind: "date", title: k.topic, sub: says + " class", day: k.date, alt: k.hw ? ["homework " + k.hw] : [], href: at + "/syllabus", seek: k.topic, w: -4 }); });
  return out;
}
/* "to do, to make" answers to each of its meanings, with or without the "to" */
function fndMeanings(g) {
  var out = [String(g)];
  String(g).replace(/\([^)]*\)/g, "").split(/[,;\/]/).forEach(function (m) { m = m.trim(); if (!m) return; out.push(m); var bare = m.replace(/^(to|a|an|the) /i, ""); if (bare !== m) out.push(bare); });
  return out;
}
/* PokerPro lives in its own page, so the build writes its list (build.js) */
function fndPoker(P) {
  var tabs = [["learn", "Learn"], ["practice", "Practice"], ["play", "Play"], ["level", "Level"], ["library/formulas", "Formulas"], ["library/glossary", "Glossary"], ["library/reading", "Reading list"]], put = function (o) { o.k = "poker"; return o; };
  return [put({ kind: "page", title: "Poker", sub: "Lessons, drills and a graded table", alt: ["PokerPro"], href: "#/poker", w: 8 })]
    .concat(tabs.map(function (t) { return put({ kind: "page", title: "Poker: " + t[1], sub: "Poker", alt: ["Poker " + t[1]], href: "#/poker/" + t[0], w: -2 }); }),
      P.lessons.map(function (L) { return put({ kind: "lesson", title: L[1], sub: "Poker, " + L[4] + ". " + L[3], alt: [L[2]], href: "#/poker/learn/" + L[0] }); }),
      P.terms.map(function (g) { return put({ kind: "term", title: g[0], sub: g[2], alt: g[1], from: "Poker", href: g[3] ? "#/poker/learn/" + g[3] : "#/poker/library/glossary" }); }),
      P.cards.map(function (f) { return put({ kind: "card", title: f[0], sub: "Poker, " + f[1], body: f[2], href: "#/poker/learn/" + f[3] }); }));
}
/* goals, steps, tasks and ideas: what the Goals and Tasks pages show, so a result always leads to its row */
function fndLife(L, today) {
  var out = [], from = lfAdd(today, -13);
  lfList(L, "goals").forEach(function (g) { out.push({ kind: "goal", title: g.title, sub: g.done ? "Reached" : (LIFE_AREAS.filter(function (a) { return a[0] === g.area; })[0] || ["", "Goal"])[1], k: "goal:" + g.id, href: "#/goals/g/" + g.id, w: g.done ? -6 : 6 }); });
  lfSteps(L).forEach(function (s) { out.push({ kind: "task", title: s.text, sub: "Step for " + L.goals[s.g].title, day: s.done ? "" : s.day, done: !!s.done, k: "goal:" + s.g, href: "#/goals/g/" + s.g, seek: s.text, w: s.done ? -6 : 4 }); });
  lfList(L, "todos").forEach(function (t) { if (t.done && t.done < from) return; out.push({ kind: "task", title: t.text, sub: t.idea ? "Idea" : t.done ? "" : "Task", day: t.done || t.idea ? "" : t.due || "", done: !!t.done, k: "life", href: "#/tasks", seek: t.text, w: t.done ? -6 : 6 }); });
  return out;
}

if (typeof module !== "undefined") module.exports = { fndFold: fndFold, fndText: fndText, fndPrep: fndPrep, fndNear: fndNear, fndSearch: fndSearch, fndWhy: fndWhy, fndCourse: fndCourse, fndMeanings: fndMeanings, fndPoker: fndPoker, fndLife: fndLife };
