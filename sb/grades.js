/* ============================================================
   GRADES: where each class stands and what the final has to be
   The rules, with no screen in them. The records live in the goals
   store (sb/life.js), so they leave the device only locked with the
   passphrase, like goals and tasks:
     classes: { id: { id, name, own, parts: [{ id, n, w, drop }], goal, fin, cuts, at, del } }
              id: a course of sb/school.js, or a class added by hand (own)
              w: percent of the grade; drop: how many of the lowest scores do not count
              goal: the percent aimed for; fin: the part a needed score is worked out for
              cuts: { letter: lowest percent }, only where they differ from GR_CUTS
              cv: its course in Canvas ("-" for none), map: { Canvas group: part or "-" } where chosen by hand
              auto: the parts are Canvas's own groups and weights, and follow them. Such a part counts points (pts),
              the way Canvas does, instead of the average of its scores
     scores:  { id: { id, c: class, p: part, n, got, of, day, at, del } }     from Canvas: id "cv" + its assignment, cv: 1
     extra:   { course: { id, day, at } }   the day its extra practice was ticked off by hand
   A class with no record of its own takes its parts from its entry in
   sb/school.js (gradeWeights, gradeGate).
   Percentages are 0 to 100. A part's grade is the average of its
   scores, each counting the same. A part with no score yet stays out
   of the standing, as gradebooks do it.
   ============================================================ */
/* the usual cutoffs. A professor's own go in the class's cuts */
var GR_CUTS = [["A", 93], ["A−", 90], ["B+", 87], ["B", 83], ["B−", 80], ["C+", 77], ["C", 73], ["C−", 70], ["D+", 67], ["D", 63], ["D−", 60]], GR_GOAL = 90;

function grNum(x) { x = +x; return isFinite(x) ? x : 0; }
/* one decimal, the way it is shown, so a letter never disagrees with the number beside it */
function grRound(x) { return Math.round(x * 10 + 1e-7) / 10; }
/* a score that has to be reached is rounded up, so reaching it is enough */
function grUp(x) { return Math.ceil(x * 10 - 1e-7) / 10; }
function grSlug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "part"; }
/* a class as the store or the course's own entry has it. course: its entry in SCHOOL_COURSES, or null */
function grClass(L, id, course) {
  var r = L.classes[id]; if (r && r.del) r = null;
  if (!r && !course) return null;
  var c = Object.assign({ id: id, goal: GR_GOAL, cuts: {}, fin: "" }, r || {});
  if (!Array.isArray(c.parts)) c.parts = (course && course.gradeWeights || []).map(function (w) { return { id: grSlug(w[0]), n: w[0], w: w[1], drop: w[2] || 0 }; });
  c.name = course ? course.name : c.name; c.code = course ? course.code : c.name; c.gate = course && course.gradeGate && c.parts.some(function (p) { return course.gradeGate.parts.indexOf(p.id) >= 0; }) ? course.gradeGate : null;
  if (!c.parts.some(function (p) { return p.id === c.fin; })) c.fin = grFinal(c.parts);
  return c;
}
/* the part that is the final exam: named one, or else the last part */
function grFinal(parts) {
  var f = parts.filter(function (p) { return /\bfinal\b/i.test(p.n); }), e = f.filter(function (p) { return !/project|paper|essay|presentation/i.test(p.n); })[0] || f[0] || parts[parts.length - 1];
  return e ? e.id : "";
}
function grScores(L, id, part) {
  return Object.keys(L.scores).map(function (k) { return L.scores[k]; }).filter(function (s) { return !s.del && s.c === id && (part == null || s.p === part) && grNum(s.of) > 0; })
    .sort(function (a, b) { return a.day === b.day ? (a.id < b.id ? -1 : 1) : a.day < b.day ? -1 : 1; });
}
function grCuts(c) { return GR_CUTS.map(function (x) { var v = (c.cuts || {})[x[0]]; return [x[0], v == null || v === "" ? x[1] : grNum(v)]; }); }
function grLetter(c, pct) { var v = grRound(pct), hit = grCuts(c).filter(function (x) { return v >= x[1]; })[0]; return hit ? hit[0] : "F"; }
/* "18/20", "18 of 20", "92%" or "92": { got, of }, or null when it is not a score. Extra credit can pass 100% */
function grParse(text) {
  var m = /^(\d*[.,]?\d+)\s*(?:(?:\/|of|out of)\s*(\d*[.,]?\d+)|%)?$/i.exec(String(text).trim()); if (!m) return null;
  var got = +m[1].replace(",", "."), of = m[2] == null ? 100 : +m[2].replace(",", ".");
  return of > 0 && got <= 2 * of ? { got: got, of: of } : null;
}

/* a part's percent. Its lowest scores are left out one by one, or, where points count, whichever ones leave the best total */
function grPart(p, S) {
  var k = Math.min(Math.max(0, Math.round(grNum(p.drop))), Math.max(0, S.length - 1)), q = 0, out = [], kept = S, i, v;
  if (!S.length) return { pct: null, out: out };
  for (i = 0; i < 30; i++) {
    var R = S.slice().sort(function (a, b) { return (p.pts ? grNum(a.got) - q * a.of - grNum(b.got) + q * b.of : a.got / a.of - b.got / b.of) || (a.id < b.id ? -1 : 1); }); out = R.slice(0, k); kept = R.slice(k);
    v = p.pts ? kept.reduce(function (a, s) { return a + grNum(s.got); }, 0) / kept.reduce(function (a, s) { return a + s.of; }, 0) : kept.reduce(function (a, s) { return a + grNum(s.got) / s.of; }, 0) / kept.length;
    if (!p.pts || Math.abs(v - q) < 1e-12) break; q = v;
  }
  return { pct: 100 * v, out: out.map(function (s) { return s.id; }) };
}
/* where the class stands.
   { parts: [{ id, n, w, share (of the whole, 0 to 1), pct or null, n scores: count, out: [ids of dropped scores] }],
     now: the percent so far or null, done: the share graded, sum: the weights as typed, all: every part has a score } */
function grStand(L, c) {
  var sum = c.parts.reduce(function (a, p) { return a + Math.max(0, grNum(p.w)); }, 0);
  var parts = c.parts.map(function (p) {
    var S = grScores(L, c.id, p.id), g = grPart(p, S);
    return { id: p.id, n: p.n, w: grNum(p.w), share: sum ? Math.max(0, grNum(p.w)) / sum : 0, count: S.length, out: g.out, pct: g.pct };
  });
  var on = parts.filter(function (p) { return p.pct != null && p.share > 0; }), done = on.reduce(function (a, p) { return a + p.share; }, 0);
  return { parts: parts, sum: sum, done: done, all: on.length > 0 && done > 1 - 1e-9, now: done ? on.reduce(function (a, p) { return a + p.share * p.pct; }, 0) / done : null };
}
/* a rule such as "B− or higher needs a B− on the midterm or the final": { letter, parts }. The lowest score that meets it */
function grGate(c) { return c.gate ? grCuts(c).filter(function (x) { return x[0] === c.gate.letter; })[0][1] : 0; }
function grGateMet(c, st, x) {   /* x: the score on the final, when it is only supposed */
  if (!c.gate) return true;
  return st.parts.some(function (p) { var v = p.id === c.fin && x != null ? x : p.pct == null ? (p.id === c.fin ? null : st.now) : p.pct; return c.gate.parts.indexOf(p.id) >= 0 && v != null && grRound(v) >= grGate(c); });
}
/* the course grade with x on the final and every other part as it stands; a part with nothing in it yet is taken at the standing so far */
function grWith(c, st, x) {
  var pct = st.parts.reduce(function (a, p) { return a + p.share * (p.id === c.fin ? x : p.pct == null ? grNum(st.now) : p.pct); }, 0), letter = grLetter(c, pct);
  if (!grGateMet(c, st, x)) { var i = GR_CUTS.map(function (y) { return y[0]; }), cap = i.indexOf(c.gate.letter) + 1; if (letter !== "F" && i.indexOf(letter) < cap) letter = i[cap]; }
  return { pct: pct, letter: letter };
}
/* the final still ahead, with enough entered to say something about it */
function grOpen(c, st) {
  var f = st.parts.filter(function (p) { return p.id === c.fin; })[0];
  return !!f && f.share > 0 && f.pct == null && (st.now != null || f.share > 1 - 1e-9);
}
/* what the final has to be for `goal` percent: 0 or less when it is safe already, over 100 when it is out of reach; null when there is nothing to say yet */
function grNeed(c, st, goal) {
  if (!grOpen(c, st)) return null;
  var f = st.parts.filter(function (p) { return p.id === c.fin; })[0], x = (goal - (grWith(c, st, 0).pct)) / f.share;
  if (c.gate && goal >= grGate(c) && !grGateMet(c, st, 0)) x = Math.max(x, grGate(c));
  return grUp(x);
}
/* the average needed over everything not graded yet, when that is more than the final alone; null otherwise */
function grRest(c, st, goal) {
  var open = st.parts.filter(function (p) { return p.pct == null && p.share > 0; }); if (st.now == null || open.length < 2) return null;
  return grUp((goal - st.now * st.done) / (1 - st.done));
}
/* points below the aim, by the numbers on the screen; 0 when there is nothing to make up or nothing left to earn it on */
function grGap(c, st) { return st.now == null || st.all ? 0 : Math.max(0, grRound(grNum(c.goal) - grRound(st.now))); }

/* extra minutes a day for the courses below their aim: 15, or 30 for one more than three points below. The furthest below is
   served first, and all of them together get GR_MORE_MAX. list: [{ id, gap }] -> { id: minutes } */
var GR_MORE = 15, GR_FAR = 3, GR_MORE_MAX = 45;
function grMore(list) {
  var out = {}, left = GR_MORE_MAX;
  list.filter(function (x) { return x.gap > 0; }).sort(function (a, b) { return b.gap - a.gap || (a.id < b.id ? -1 : 1); }).forEach(function (x) {
    var m = Math.min(left, x.gap > GR_FAR ? 2 * GR_MORE : GR_MORE); if (m > 0) { out[x.id] = m; left -= m; }
  });
  return out;
}

/* ---- Canvas: the connector's answer (news/src/canvas.js) made into parts and scores ---- */
var GR_KINDS = [/\bfinal project|\bproject/i, /\bfinal/i, /\bmid-?\s?term/i, /\bquiz/i, /\bhomework|\bhw\b|\bassignment|\bproblem set|\bpset/i, /\blab/i, /\bparticipation|\battendance/i, /\bpaper|\bessay/i, /\bpresentation/i, /\breading/i];
function grKind(n) { for (var i = 0; i < GR_KINDS.length; i++) if (GR_KINDS[i].test(n)) return i; return -1; }
/* the part a Canvas name belongs to: the same name, or the only part of the same kind; "" when that is not clear */
function grMatch(parts, name) {
  var same = parts.filter(function (p) { return grSlug(p.n) === grSlug(name); }); if (same.length) return same[0].id;
  var k = grKind(name), like = k < 0 ? [] : parts.filter(function (p) { return grKind(p.n) === k; }); return like.length === 1 ? like[0].id : "";
}
/* where a group's score goes. A group such as "Exams" can hold both the midterm and the final, so then the score's own name decides */
function grPlace(c, g, s) {
  var m = (c.map || {})[g.id]; if (m === "-" || m && c.parts.some(function (p) { return p.id === m; })) return m === "-" ? "" : m;
  if (c.parts.some(function (p) { return p.id === "g" + g.id; })) return "g" + g.id;
  if (s && /^(assignments|exams?|tests?)$/i.test(g.n.trim())) { m = grMatch(c.parts, s.n); if (m) return m; }   /* "Assignments" is the group every Canvas course starts with */
  return grMatch(c.parts, g.n) || (s ? grMatch(c.parts, s.n) : "");
}
/* the Canvas course of a class: the one chosen, or the first with its code, "MATH 250" also written MATH-250-01 */
function grCanvas(c, list) {
  if (c.cv) return list.filter(function (x) { return x.id === c.cv; })[0] || null;
  var m = c.own ? null : /^([a-z]+)\s*(\d+)/i.exec(c.code || ""), re = m && new RegExp("(^|[^a-z])" + m[1] + "[\\s_-]*0*" + m[2] + "(?!\\d)", "i");
  return re && list.filter(function (x) { return re.test(x.code) || re.test(x.name); })[0] || null;
}
function grAutoParts(k) { return k.weighted ? k.groups.filter(function (g) { return g.w > 0; }).map(function (g) { return { id: "g" + g.id, n: g.n, w: g.w, drop: g.drop, pts: 1 }; }) : []; }
/* what has to change for class c to match its Canvas course k: { parts or null, put: [score records], lost: [groups with scores and no place] }.
   Only scores that came from Canvas are ever changed or taken out; one typed by hand is left alone */
function grPull(L, c, k, dayOf) {
  var parts = null, put = [], lost = [], seen = {}, map = {};
  if (c.auto || !c.parts.length) { var P = grAutoParts(k); if (P.length && JSON.stringify(P) !== JSON.stringify(c.parts)) parts = P; if (P.length) { k.groups.forEach(function (g) { if (g.w > 0) map[g.id] = "g" + g.id; }); c = Object.assign({}, c, { parts: P, map: map }); } }
  k.groups.forEach(function (g) {
    var miss = 0;
    g.scores.forEach(function (s) {
      var p = grPlace(c, g, s), id = "cv" + s.id, was = L.scores[id]; if (!p) { if ((c.map || {})[g.id] !== "-" && (!k.weighted || g.w > 0)) miss++; return; }
      seen[id] = 1; var r = { id: id, c: c.id, p: p, n: s.n, got: s.got, of: s.of, day: dayOf(s.at), cv: 1, del: false };
      if (!was || Object.keys(r).some(function (f) { return (was[f] || 0) !== (r[f] || 0); })) put.push(r);
    });
    if (miss) lost.push({ id: g.id, n: g.n, count: miss });
  });
  Object.keys(L.scores).forEach(function (id) { var s = L.scores[id]; if (s.cv && s.c === c.id && !s.del && !seen[id]) put.push({ id: id, del: true }); });
  return { parts: parts, put: put, lost: lost };
}

if (typeof module !== "undefined") module.exports = { grMatch: grMatch, grCanvas: grCanvas, grAutoParts: grAutoParts, grPull: grPull, GR_CUTS: GR_CUTS, GR_MORE_MAX: GR_MORE_MAX, grClass: grClass, grFinal: grFinal, grScores: grScores, grCuts: grCuts, grLetter: grLetter, grParse: grParse, grStand: grStand, grWith: grWith, grOpen: grOpen, grNeed: grNeed, grRest: grRest, grGap: grGap, grGateMet: grGateMet, grMore: grMore, grRound: grRound };
