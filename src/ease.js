/* ============================================================
   EASE: how hard a drill asks, separate from when it is due
   Every chess and poker drill has four difficulties. It starts
   Guided (help on screen, fewer choices, plain positions), and
   each step up takes some of that away until it is the full
   question. Three clean answers in a row step up; two misses in
   the last three step down. The step is kept in the skill's own
   record (lv, and lr for the recent answers at it), so it syncs
   and backs up with the skill. A record from before this has
   neither: its recent accuracy says where it starts.
   ============================================================ */

var EASE_NAMES = ["", "Guided", "Easy", "Medium", "Full"];
var EASE_ABOUT = ["", "The method is on screen and the choices are narrowed.", "The method is on screen; you find the answer.", "No help unless you ask for a hint.", "The full question, at full speed."];
var EASE_TOP = 4;
var EASE_TIME = [1, 2.5, 1.8, 1.3, 1];      /* more time on the lower steps */

function easeOf(s) {
  if (!s) return 1;
  if (s.lv >= 1 && s.lv <= EASE_TOP) return Math.round(s.lv);
  var h = (s.hist || []).slice(-10), ok = h.filter(function (x) { return x >= 0; }).length;
  if (h.length < 5) return s.box >= 4 ? 3 : s.box >= 2 ? 2 : 1;
  var acc = ok / h.length;
  return acc >= 0.9 ? 4 : acc >= 0.75 ? 3 : acc >= 0.5 ? 2 : 1;
}
function easeSet(s, lv) { s.lv = Math.max(1, Math.min(EASE_TOP, Math.round(lv) || 1)); s.lr = []; return s.lv; }
/* one answer, asked at step `at`, which a checkpoint or a rush can hold off the skill's own step: then only a miss on something easier counts. A right answer that used a hint neither builds the run nor breaks the skill.
   Call it before srsRecord, which adds the answer to the history a first reading uses. */
function easeRecord(s, ok, helped, at) {
  var from = easeOf(s), r = Array.isArray(s.lr) ? s.lr : [];
  s.lv = from;
  if (at && at !== from) {
    if (at > from || ok) return { from: from, to: from };
    easeSet(s, at); s.lr = [0];
    return { from: from, to: at };
  }
  r = r.concat(ok ? (helped ? 0.5 : 1) : 0).slice(-3);
  s.lr = r;
  if (r.length === 3 && r.every(function (x) { return x === 1; })) { if (from < EASE_TOP) easeSet(s, from + 1); }
  else if (r.filter(function (x) { return x === 0; }).length >= 2 && from > 1) easeSet(s, from - 1);
  return { from: from, to: s.lv };
}
/* the line under an answer that moved the step; "" when it did not move */
function easeLine(step, cap) {
  if (!step || step.to === step.from) return "";
  if (step.to < step.from) return "<b>Easing off to " + EASE_NAMES[step.to] + ".</b> The next ones give you more help.";
  if (cap && step.to > cap) return "<b>Three in a row.</b> Full difficulty starts in your reviews.";
  return "<b>Step up to " + EASE_NAMES[step.to] + ".</b> " + EASE_ABOUT[step.to];
}

/* a typed number becomes a choice of three, spaced well past the tolerance; q.pool names the wrong answers when only some numbers make sense */
function easeNumText(x, unit, dp) {
  var t = Math.abs(x).toFixed(dp);
  if (unit === "$") t = "$" + Number(t).toLocaleString("en-US");
  else if (!dp) t = Number(t).toLocaleString("en-US");
  return (x < 0 && Number(Math.abs(x).toFixed(dp)) !== 0 ? "−" : "") + t + (unit === "%" ? "%" : "");
}
function easeChoices(q, rnd) {
  rnd = rnd || Math.random;
  var a = q.answer, whole = Math.abs(a - Math.round(a)) < 1e-9, dp = q.unit === "$" || whole || Math.abs(a) >= 100 ? 0 : Math.abs(a) < 2 && q.unit !== "%" ? 2 : 1;
  var gap = Math.max(4 * (q.tol || 0), Math.abs(a) * 0.3, whole && !q.tol ? 1 : 0, dp === 2 ? 0.12 : dp === 1 ? 0.5 : 1);
  /* below, around or above: the right one is not always in the middle */
  var max = q.unit === "%" ? 100 : q.max || Infinity;
  var at = [[-2, -1], [-1, 1], [1, 2]].filter(function (p) {
    return p.every(function (k) { var v = a + k * gap; return (a < 0 || v >= 0) && v <= max; });
  });
  var p = at.length ? at[(rnd() * at.length) | 0] : [1, 2];
  if (!at.length && max < Infinity) p = a > max / 2 ? [-1, -2] : [1, 2];
  var wrong = p.map(function (k) { return a + k * gap; });
  if (q.pool) { wrong = q.pool.filter(function (v) { return Math.abs(v - a) > (q.tol || 0); }); while (wrong.length > 2) wrong.splice((rnd() * wrong.length) | 0, 1); }
  var vals = [a].concat(wrong).sort(function (x, y) { return x - y; });
  var opts = vals.map(function (v) { return easeNumText(v, q.unit, dp); });
  if (opts[0] === opts[1] || opts[1] === opts[2]) return q;
  q.kind = "choice"; q.options = opts; q.answer = easeNumText(a, q.unit, dp); q.unit = "";
  return q;
}
/* at most three options, the right one among them, in the order they had */
function easeTrim(q, rnd) {
  rnd = rnd || Math.random;
  if (!q.options || q.options.length <= 3) return q;
  var wrong = q.options.filter(function (o) { return o !== q.answer; });
  while (wrong.length > 2) wrong.splice((rnd() * wrong.length) | 0, 1);
  q.options = q.options.filter(function (o) { return o === q.answer || wrong.indexOf(o) >= 0; });
  return q;
}
/* the part every drill shares. q.hints: help in order, each { x: text } or { mark: squares }; the first q.open of them start shown */
function easeApply(q, tier, rnd) {
  q.tier = tier; q.hints = q.hints || [];
  q.open = tier === 1 ? q.hints.length : tier === 2 ? Math.min(1, q.hints.length) : 0;
  if (tier === 1) { if (q.kind === "num" || q.kind === "number") easeChoices(q, rnd); else if (q.kind === "choice") easeTrim(q, rnd); }
  else if (tier < EASE_TOP && (q.kind === "num" || q.kind === "number") && q.tol > 0.5) q.tol = q.tol * (tier === 2 ? 2 : 1.5);
  q.target = Math.round(q.target * EASE_TIME[tier]);
  return q;
}

if (typeof module !== "undefined") module.exports = {
  EASE_NAMES: EASE_NAMES, EASE_TOP: EASE_TOP, easeOf: easeOf, easeSet: easeSet, easeRecord: easeRecord, easeLine: easeLine, easeChoices: easeChoices, easeTrim: easeTrim, easeApply: easeApply
};
