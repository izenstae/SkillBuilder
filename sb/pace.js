/* ============================================================
   PACE: how long the work really takes
   The estimates used to count each answer once and assume it was
   right. A review is done when a skill has been answered cleanly
   several times in a row, and every miss starts that run again, so
   the honest figure is the expected number of answers at your own
   accuracy, times what one answer costs you (thinking, typing, the
   confidence prompt, reading the working).
   On top of that sits a factor per track, learned from finished
   sessions: actual minutes over estimated minutes, recent sessions
   counting most. HUB.pace holds it: { key: { e, a, n, at } }.
   Pure functions, tested by test/sb_pace.test.js.
   ============================================================ */
var PACE_PRIOR = 1.25;        /* before any session is measured, lean long */
var PACE_PRIOR_MIN = 10;      /* minutes of evidence the starting guess is worth */
var PACE_CARD_MIN = 0.9;      /* a Math 340 card until it is right, before the factor */
var PACE_MAX_ANSWERS = 16;    /* a sitting never spends more than this on one skill */

/* the chance of a clean answer (right and inside the goal), from recent history, pulled toward a cautious start */
function paceClean(s, target, kind) {
  var p0 = kind === "rule" ? 0.8 : 0.65, h = (s && s.hist || []).slice(-10), goal = Math.max(0.6, 1 - 0.06 * (s ? s.box : 0));
  var ok = h.filter(function (x) { return x >= 0 && x <= goal; }).length;
  return Math.max(0.35, Math.min(0.95, (ok + 4 * p0) / (h.length + 4)));
}
/* expected answers until `need` clean ones in a row, with `run` already in hand */
function paceAnswers(p, need, run) {
  run = Math.max(0, Math.min(run || 0, need - 1));
  return Math.min(PACE_MAX_ANSWERS, (Math.pow(p, -need) - Math.pow(p, -run)) / (1 - p));
}
/* minutes to clear one due skill, before the track's factor */
function paceSkill(s, target, kind) {
  target = target || 10;
  var p = paceClean(s, target, kind), box = s ? s.box : 0, n = paceAnswers(p, box === 0 ? 5 : 3, s ? s.run : 0);
  var each = s && s.n ? s.secs / s.n : target * 0.8;
  return n * (each + (kind === "rule" ? 10 : 6) + 15 * (1 - p)) / 60;
}

function paceFactor(P, key) {
  var r = P && P[key], e = r ? +r.e || 0 : 0, a = r ? +r.a || 0 : 0;
  return Math.max(0.5, Math.min(4, (a + PACE_PRIOR_MIN * PACE_PRIOR) / (e + PACE_PRIOR_MIN)));
}
/* one finished piece of work: estimated and actual minutes. Weighted by its size; older work fades */
function paceLearn(P, key, est, act, now) {
  if (!(act >= 0.5) || !(est > 0)) return;
  est = Math.max(0.5, est);
  var r = P[key] || { e: 0, a: 0, n: 0, at: 0 }, w = Math.min(30, est), ratio = Math.max(0.4, Math.min(5, act / est));
  P[key] = { e: r.e * 0.8 + w, a: r.a * 0.8 + w * ratio, n: r.n + 1, at: now };
}
/* two devices: the copy with more sessions behind it, then the later one */
function paceMerge(a, b) {
  var out = {}; a = a || {}; b = b || {};
  Object.keys(a).concat(Object.keys(b)).forEach(function (k) {
    var x = a[k], y = b[k]; if (!x || !y) { out[k] = x || y; return; }
    var d = (y.n - x.n) || (y.at - x.at) || (y.a - x.a) || (y.e - x.e); out[k] = d > 0 ? y : x;
  });
  return out;
}
/* the most pressing items that fit in `mins`: longest overdue first, always at least one */
function paceFit(ids, mins, dueOf, minOf) {
  var out = [], t = 0;
  ids.slice().sort(function (x, y) { return dueOf(x) - dueOf(y); }).some(function (id) { var m = minOf(id); if (out.length && t + m > mins) return true; out.push(id); t += m; return false; });
  return out;
}

if (typeof module !== "undefined") module.exports = { PACE_PRIOR: PACE_PRIOR, PACE_CARD_MIN: PACE_CARD_MIN, paceClean: paceClean, paceAnswers: paceAnswers, paceSkill: paceSkill, paceFactor: paceFactor, paceLearn: paceLearn, paceMerge: paceMerge, paceFit: paceFit };
