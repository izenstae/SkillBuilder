/* The quant course: every lesson has its drill, every drill has its steps, and the answers agree with brute force. */
var vm = require("vm"), fs = require("fs"), path = require("path");
var ctx = { console: console }; vm.createContext(ctx);
["src/ease.js", "sb/lang.js", "sb/core.js", "sb/quant.js", "sb/quant_drills.js", "sb/quant_course.js"].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8").replace(/\nif \(typeof module[\s\S]*$/, ""), ctx, { filename: f }); });
var n = 0, fails = 0;
function ok(c, m) { n++; if (!c) { fails++; if (fails < 30) console.log("  FAIL " + m); } }
var rnd = require("./steady.js").rnd(1711), c = ctx.COURSES.quant, D = ctx.QF_DRILLS;
function near(a, b, t) { return Math.abs(a - b) <= (t || 0.051); }
function plain(q) { return q.question.replace(/<[^>]*>/g, ""); }

/* ---- lessons ---- */
var used = {};
c.lessonList.forEach(function (L) {
  used[L.mode] = 1;
  ok(L.mode === "none" || c.drills[L.mode], L.id + " has its drill");
  ok(L.blocks.filter(function (b) { return b.t === "key"; }).length === 1, L.id + " has one key to remember");
  if (L.mode !== "none") { var h = L.blocks.filter(function (b) { return b.t === "how"; })[0]; ok(h && h.drill === c.drills[L.mode].name, L.id + " explains its drill by name"); }
});
Object.keys(c.lessons).forEach(function (id) { ok(c.lessonById[id], id + " is in the path"); });
Object.keys(D).forEach(function (m) { ok(used[m], m + " has a lesson"); });
c.formulas.forEach(function (f) { ok(c.lessonById[f.lesson], f.id + " points at a lesson"); });
c.glossary.forEach(function (g) { ok(c.lessonById[g[3]], g[0] + " points at a lesson"); });

/* ---- drills: complete, answerable, stepped ---- */
Object.keys(D).forEach(function (m) {
  ok(D[m].family.length >= 6 && D[m].family.filter(function (f) { return f.from === 1; }).length >= 3, m + " has six kinds of question and three for the first step");
  for (var t = 1; t <= 4; t++) for (var k = 0; k < 60; k++) {
    var q = ctx.skQuestion("quant:" + m, { rnd: rnd, tierOf: function () { return t; } }), w = m + " step " + t + ": " + plain(q);
    ok(!/undefined|NaN|Infinity/.test(JSON.stringify([q.question, q.answer, q.options, q.explain, q.hints])), w + " is complete");
    if (q.kind === "choice") ok(new Set(q.options).size === q.options.length && q.options.length >= 2 && q.options.indexOf(q.answer) >= 0, w + " offers different choices with the answer: " + q.options);
    else ok(isFinite(q.answer), w + " has a number");
    ok(ctx.gradeAnswer(q, q.kind === "choice" ? q.answer : String(q.answer), "en").ok, w + " grades its answer right");
    ok(t === 4 ? !q.hints.length : q.hints.length > 0, w + (t === 4 ? " has no help" : " has help"));
  }
});

/* ---- the answers against counting, not against the same formula ---- */
function each(m, i, f) { for (var k = 0; k < 40; k++) { var q = D[m].family[i].gen(rnd); f(q, plain(q), (plain(q).match(/\d+(\.\d+)?/g) || []).map(Number)); } }
var dice = []; for (var a = 1; a <= 6; a++) for (var b = 1; b <= 6; b++) dice.push([a, b]);
function share(f, g) { var all = dice.filter(g || function () { return true; }); return 100 * all.filter(f).length / all.length; }
each("qcount", 0, function (q, t, v) { var s = v[1]; ok(q.answer === dice.filter(function (d) { return d[0] + d[1] === s; }).length, t); });
each("qcount", 3, function (q, t, v) { ok(near(q.answer, share(function (d) { return d[0] >= v[0] && d[1] >= v[1]; })), t); });
each("qcount", 4, function (q, t, v) { ok(near(q.answer, share(function (d) { return Math.max(d[0], d[1]) <= v[0]; })), t); });
each("qcount", 5, function (q, t, v) { ok(near(q.answer, share(function (d) { return Math.max(d[0], d[1]) === v[0]; })), t); });
each("qcond", 3, function (q, t, v) { ok(near(q.answer, share(function (d) { return d[0] === v[1] || d[1] === v[1]; }, function (d) { return d[0] + d[1] === v[0]; })), t + " " + q.answer); });
each("qcomb", 5, function (q, t, v) {   /* every pattern of goals and misses */
  var N = v[0], p = /1\/3/.test(t) ? 1 / 3 : v[1], K = v[v.length - 1], sum = 0;
  for (var x = 0; x < 1 << N; x++) { var h = 0; for (var i = 0; i < N; i++) h += x >> i & 1; if (h === K) sum += Math.pow(p, h) * Math.pow(1 - p, N - h); }
  ok(near(q.answer, 100 * sum), t + " " + q.answer);
});
each("qnot", 4, function (q, t, v) { var N = v[0], same = 0, all = Math.pow(12, N); for (var x = 0; x < all; x++) { var s = {}, y = x, dup = false; for (var i = 0; i < N; i++) { if (s[y % 12]) dup = true; s[y % 12] = 1; y = Math.floor(y / 12); } if (dup) same++; } ok(near(q.answer, 100 * same / all), t); if (N > 3) return; });
each("qstop", 3, function (q, t, v) {   /* the best rule among all "keep from k up" */
  var N = v[1], best = 0; for (var k = 1; k <= N + 1; k++) { var s = 0; for (var f = 1; f <= N; f++) s += f >= k ? f : (N + 1) / 2; best = Math.max(best, s / N); } ok(near(q.answer, best), t);
});
each("qlin", 5, function (q, t, v) { var k = v[0], N = v[1], all = Math.pow(N, k), sum = 0; for (var x = 0; x < all; x++) { var s = {}, y = x; for (var i = 0; i < k; i++) { s[y % N] = 1; y = Math.floor(y / N); } sum += N - Object.keys(s).length; } ok(near(q.answer, sum / all, 0.006), t); });
each("qkelly", 3, function (q, t, v) {   /* the stake with the most growth, found by trying them */
  var B = v[0], p = v[2] / 100, best = -9, at = 0; for (var f = 0; f < 0.99; f += 0.001) { var g = p * Math.log(1 + B * f) + (1 - p) * Math.log(1 - f); if (g > best) { best = g; at = f; } } ok(near(q.answer, 100 * at, 0.15), t + " " + q.answer + " " + at);
});
each("qadverse", 3, function (q, t, v) { var s = 0, m = 0; for (var x = v[0]; x <= v[1]; x++) if (x > v[2]) { s += x; m++; } ok(near(q.answer, s / m), t); });
/* two waits by simulation */
(function () {
  var N = 60000, hh = 0, six = 0; for (var i = 0; i < N; i++) { var run = 0; while (run < 2) { hh++; run = rnd() < 0.5 ? run + 1 : 0; } var seen = {}, k = 0; while (k < 6) { six++; var f = 1 + Math.floor(rnd() * 6); if (!seen[f]) { seen[f] = 1; k++; } } }
  ok(near(hh / N, 6, 0.1), "two heads in a row take six flips: " + hh / N); ok(near(six / N, 14.7, 0.15), "all six faces take 14.7 rolls: " + six / N);
})();
console.log("quant course: " + (n - fails) + "/" + n + " passed");
if (fails) process.exit(1);
