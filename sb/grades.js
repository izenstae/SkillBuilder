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
     scores:  { id: { id, c: class, p: part, n, got, of, day, at, del } }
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

/* where the class stands.
   { parts: [{ id, n, w, share (of the whole, 0 to 1), pct or null, n scores: count, out: [ids of dropped scores] }],
     now: the percent so far or null, done: the share graded, sum: the weights as typed, all: every part has a score } */
function grStand(L, c) {
  var sum = c.parts.reduce(function (a, p) { return a + Math.max(0, grNum(p.w)); }, 0);
  var parts = c.parts.map(function (p) {
    var S = grScores(L, c.id, p.id).map(function (s) { return { id: s.id, pct: 100 * grNum(s.got) / s.of }; }).sort(function (a, b) { return a.pct - b.pct || (a.id < b.id ? -1 : 1); });
    var out = S.slice(0, Math.min(Math.max(0, Math.round(grNum(p.drop))), Math.max(0, S.length - 1))), kept = S.slice(out.length);
    return { id: p.id, n: p.n, w: grNum(p.w), share: sum ? Math.max(0, grNum(p.w)) / sum : 0, count: S.length, out: out.map(function (s) { return s.id; }),
      pct: kept.length ? kept.reduce(function (a, s) { return a + s.pct; }, 0) / kept.length : null };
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

if (typeof module !== "undefined") module.exports = { GR_CUTS: GR_CUTS, GR_MORE_MAX: GR_MORE_MAX, grClass: grClass, grFinal: grFinal, grScores: grScores, grCuts: grCuts, grLetter: grLetter, grParse: grParse, grStand: grStand, grWith: grWith, grOpen: grOpen, grNeed: grNeed, grRest: grRest, grGap: grGap, grGateMet: grGateMet, grMore: grMore, grRound: grRound };
