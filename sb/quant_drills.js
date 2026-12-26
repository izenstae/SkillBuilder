/* ============================================================
   QUANT, THE COURSE: the drills
   One drill per lesson: arithmetic by method, probability, expected
   value, betting, and market making. Each is a family of questions
   with fresh numbers, and every answer is computed, never typed in.
   Before each question stands [step, hint]: the first difficulty
   step that may ask it, and its help (steppedDrill, in core.js).
   The timed games are in quant.js and keep their own scores.
   ============================================================ */
var QF_DRILLS = (function () {
  var D = {};
  function ri(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  function rd(x, d) { var k = Math.pow(10, d == null ? 2 : d); return Math.round((x + (x < 0 ? -1e-9 : 1e-9)) * k) / k; }
  function C(n, k) { var x = 1; for (var i = 0; i < k; i++) x = x * (n - i) / (i + 1); return Math.round(x); }
  function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
  function fr(n, d) { var g = gcd(n, d); return d / g === 1 ? String(n / g) : n / g + "/" + d / g; }
  function money(x) { return (x < 0 ? "−$" : "$") + String(Math.abs(rd(x, 2))); }
  function neg(x) { return String(x).replace("-", "−"); }
  function num(q, a, ex, tol, unit) { var o = { kind: "num", question: q, answer: a, tol: tol || 1e-9, explain: [].concat(ex) }; if (unit) o.unit = unit; return o; }
  function pc(q, p, ex) { return num(q + " <small>(as a percent, to within half a point)</small>", rd(100 * p, 1), ex, 0.5, "%"); }
  function choice(r, q, a, wrong, ex) {
    var seen = {}; seen[a] = 1;
    return { kind: "choice", question: q, options: lgShuffle([a].concat(wrong.filter(function (x) { if (seen[x]) return false; seen[x] = 1; return true; }).slice(0, 3)), r), answer: a, explain: [].concat(ex) };
  }
  function mc(q, a, wrong, ex) { return function (r) { return choice(r, q, a, wrong, ex); }; }
  function tf(q, truth, ex) { return function () { return { kind: "choice", question: "<b>True or false?</b> " + q, options: ["True", "False"], answer: truth ? "True" : "False", explain: [].concat(ex) }; }; }
  function drill(id, name, target, list) { D[id] = steppedDrill(name, target, list); }

  /* ================= arithmetic, by method ================= */
  drill("qadd", "Adding and subtracting", 8, [
    [1, "Tens first, then ones. Say the running total, not the digits."],
    function (r) { var a = ri(r, 12, 60), b = ri(r, 11, 39); return num(a + " + " + b, a + b, a + " + " + (b - b % 10) + " = " + (a + b - b % 10) + ", then + " + b % 10 + " = " + (a + b) + "."); },
    [1, "Count up from the smaller number to the next ten, then the rest of the way."],
    function (r) { var a = ri(r, 13, 48), d = ri(r, 12, 45), t = Math.ceil(a / 10) * 10; return num((a + d) + " − " + a, d, "Count up: " + a + " to " + t + " is " + (t - a) + ", to " + (a + d) + " is " + (a + d - t) + " more. Together " + d + "."); },
    [1, "One number is just under a round one. Add the round one and give back the difference."],
    function (r) { var a = ri(r, 24, 88), k = pick(r, [1, 2, 3]), b = pick(r, [30, 40, 50, 60, 70]) - k; return num(a + " + " + b, a + b, "Add " + (b + k) + " and take " + k + " back: " + (a + b + k) + " − " + k + " = " + (a + b) + "."); },
    [2, "Hundreds, then tens, then ones."],
    function (r) { var a = ri(r, 120, 780), b = ri(r, 110, 690); return num(a + " + " + b, a + b, a + " + " + (b - b % 100) + " = " + (a + b - b % 100) + ", + " + (b % 100 - b % 10) + " = " + (a + b - b % 10) + ", + " + b % 10 + " = " + (a + b) + "."); },
    [2, "Count up to the next hundred, then the rest."],
    function (r) { var a = ri(r, 113, 489), d = ri(r, 105, 460), t = Math.ceil(a / 100) * 100; return num((a + d) + " − " + a, d, d >= t - a ? "Count up: " + a + " to " + t + " is " + (t - a) + ", then " + (a + d - t) + " more. Together " + d + "." : (a + d) + " − " + a + " = " + d + "."); },
    [3, "Line up the decimal points: whole numbers first, then the hundredths."],
    function (r) { var a = ri(r, 1105, 7895), b = ri(r, 1105, 4895); return num(rd(a / 100) + " + " + rd(b / 100), rd((a + b) / 100), "In hundredths, " + a + " + " + b + " = " + (a + b) + ", which is " + rd((a + b) / 100) + "."); }
  ]);
  drill("qmul", "Multiplying and dividing", 12, [
    [1, "Split the two-digit number: tens times the factor, ones times the factor, add."],
    function (r) { var a = ri(r, 3, 9), b = ri(r, 12, 49), t = b - b % 10; return num(a + " × " + b, a * b, a + " × " + t + " = " + a * t + ", " + a + " × " + b % 10 + " = " + a * (b % 10) + ". Together " + a * b + "."); },
    [1, "Times 5 is half of times 10. Times 25 is a quarter of times 100."],
    function (r) { var five = r() < 0.5, b = five ? 2 * ri(r, 12, 48) : 4 * ri(r, 4, 24); return num((five ? 5 : 25) + " × " + b, (five ? 5 : 25) * b, five ? "Half of " + b * 10 + " is " + b * 5 + "." : "A quarter of " + b * 100 + " is " + b * 25 + "."); },
    [1, "Which multiple of the divisor is just below? Take it away and divide what is left."],
    function (r) { var a = ri(r, 3, 9), b = ri(r, 12, 39), t = b - b % 10; return num(a * b + " ÷ " + a, b, a + " × " + t + " = " + a * t + ", leaving " + (a * b - a * t) + ", which is " + a + " × " + b % 10 + ". So " + b + "."); },
    [2, "Both numbers sit the same distance from a round one: the round one squared, minus that distance squared."],
    function (r) { var m = pick(r, [20, 30, 40, 50, 60, 70]), d = ri(r, 1, 6); return num((m - d) + " × " + (m + d), m * m - d * d, m + "² − " + d + "² = " + m * m + " − " + d * d + " = " + (m * m - d * d) + "."); },
    [2, "To multiply by 11, write the sum of the digits between them, and carry if it reaches ten."],
    function (r) { var b = ri(r, 12, 98); return num("11 × " + b, 11 * b, "10 × " + b + " + " + b + " = " + 11 * b + "."); },
    [2, "Round one factor to a friendly number, then correct for what you added."],
    function (r) { var a = pick(r, [19, 29, 39, 49, 21, 31, 41, 51]), b = ri(r, 6, 24), n = Math.round(a / 10) * 10; return num(a + " × " + b, a * b, n + " × " + b + " = " + n * b + (a < n ? ", minus " : ", plus ") + b + " = " + a * b + "."); },
    [3, "Split the smaller factor into tens and ones, and keep the first product in your head."],
    function (r) { var a = ri(r, 23, 89), b = ri(r, 13, 29), t = b - b % 10; return num(a + " × " + b, a * b, a + " × " + t + " = " + a * t + ", " + a + " × " + b % 10 + " = " + a * (b % 10) + ". Together " + a * b + "."); },
    [3, "Move both points the same way until the divisor is whole."],
    function (r) { var z = ri(r, 4, 19), y = pick(r, [3, 4, 6, 7, 8, 12]), k = pick(r, [100, 1000]); return num(rd(z * y / k, 4) + " ÷ " + rd(y / k, 4), z, "Move both points: " + z * y + " ÷ " + y + " = " + z + "."); }
  ]);
  var FP = [["1/2", 50], ["1/4", 25], ["3/4", 75], ["1/5", 20], ["2/5", 40], ["3/5", 60], ["1/8", 12.5], ["3/8", 37.5], ["5/8", 62.5], ["7/8", 87.5], ["1/3", 33.3], ["2/3", 66.7], ["1/6", 16.7], ["5/6", 83.3], ["1/9", 11.1], ["1/7", 14.3], ["1/12", 8.3], ["1/11", 9.1]];
  drill("qpct", "Fractions and percentages", 12, [
    [1, "Learn these by heart. Start from 1/2 = 50, 1/4 = 25, 1/8 = 12.5, 1/3 = 33.3."],
    function (r) { var f = pick(r, FP); return num(f[0] + " as a percent? <small>(to within half a point)</small>", f[1], f[0] + " = " + f[1] + "%.", 0.5, "%"); },
    [1, "10% is the number with its point moved one place. Build the rest from it."],
    function (r) { var p = pick(r, [5, 15, 20, 30, 40]), n = 20 * ri(r, 3, 24); return num(p + "% of " + n, p * n / 100, "10% is " + n / 10 + ", so " + p + "% is " + p * n / 100 + "."); },
    [1, "a% of b is the same as b% of a. Turn it round if that is easier."],
    function (r) { var b = pick(r, [50, 25, 20, 75]), a = 4 * ri(r, 3, 22); return num(a + "% of " + b, a * b / 100, "The same as " + b + "% of " + a + ", which is " + a * b / 100 + "."); },
    [2, "Change divided by where it started, never by where it ended."],
    function (r) { var f = pick(r, [40, 50, 80, 120, 200, 250]), k = pick(r, [-50, -25, -20, -10, 10, 20, 25, 30, 50]), t = f * (100 + k) / 100; return num("A price goes from " + f + " to " + t + ". Percent change?", k, "(" + t + " − " + f + ") ÷ " + f + " = " + neg(k) + "%.", 0.5, "%"); },
    [2, "After a cut of p%, what is left is (100 − p)% of the original. Divide by it."],
    function (r) { var o = pick(r, [40, 60, 80, 120, 150, 200, 240]), p = pick(r, [10, 20, 25, 40, 50]), a = o * (100 - p) / 100; return num("After a " + p + "% cut it costs " + a + ". What did it cost before?", o, a + " ÷ " + (100 - p) / 100 + " = " + o + ". Adding " + p + "% back would give " + rd(a * (100 + p) / 100) + ", which is wrong."); },
    [3, "Multiply the factors: up 20% is × 1.2, down 20% is × 0.8."],
    function (r) { var p = pick(r, [10, 20, 30, 40, 50]), a = rd(-p * p / 100, 1); return num("A stock rises " + p + "% and then falls " + p + "%. Overall percent change?", a, (1 + p / 100) + " × " + rd(1 - p / 100) + " = " + rd(1 - p * p / 10000, 4) + ", so " + neg(a) + "%. Up and down by the same percent always loses.", 0.05, "%"); }
  ]);
  drill("qest", "Estimating", 15, [
    [1, "Round both to one or two figures. If one goes up, let the other go down."],
    function (r) { var a = ri(r, 21, 98), b = ri(r, 21, 98); return num(a + " × " + b + " ≈ ? <small>(within 10%)</small>", a * b, "Rounded: " + Math.round(a / 10) * 10 + " × " + Math.round(b / 10) * 10 + " = " + Math.round(a / 10) * Math.round(b / 10) * 100 + ". Exact: " + a * b + ".", a * b * 0.1); },
    [1, "Which two squares is it between? Go the matching share of the way."],
    function (r) { var k = ri(r, 5, 19), n = k * k + ri(r, 1, 2 * k), v = Math.sqrt(n); return num("√" + n + " ≈ ? <small>(within 0.3)</small>", rd(v), k + "² = " + k * k + " and " + (k + 1) + "² = " + (k + 1) * (k + 1) + ". Going " + (n - k * k) + " of the " + (2 * k + 1) + " steps gives about " + rd(k + (n - k * k) / (2 * k + 1), 1) + "; exact " + rd(v) + ".", 0.3); },
    [1, "Replace the divisor with a number that goes in nicely."],
    function (r) { var b = ri(r, 12, 48), a = ri(r, 1000, 9000); return num(a + " ÷ " + b + " ≈ ? <small>(within 10%)</small>", rd(a / b, 1), "Exact: " + rd(a / b, 1) + ". Rounding both numbers the same way keeps the ratio close.", a / b * 0.1); },
    [2, "Money doubles in about 72 ÷ rate years."],
    function (r) { var p = pick(r, [2, 3, 4, 6, 8, 9, 12]); return num("At " + p + "% a year, about how many years until money doubles? <small>(within 1)</small>", 72 / p, "The rule of 72: 72 ÷ " + p + " = " + 72 / p + ". Exact: " + rd(Math.log(2) / Math.log(1 + p / 100), 1) + ".", 1); },
    [2, "Round to a few powers of ten, multiply, then ask if the size is sensible."],
    function (r) { var c = pick(r, [["seconds are in a day", 86400, "60 × 60 × 24, about 25 × 3600 = 90,000."], ["hours are in a year", 8760, "24 × 365, about 25 × 350 = 8,750."], ["minutes are in a week", 10080, "60 × 24 × 7, about 1,440 × 7."], ["weeks are in 20 years", 1043, "52 × 20 = 1,040."], ["heartbeats are in a day at 70 a minute", 100800, "70 × 1,440."], ["seconds are in a year", 31536000, "86,400 × 365, about 3 × 10⁷. Worth remembering."]]); return num("About how many " + c[0] + "? <small>(within 15%)</small>", c[1], c[2] + " Exact: " + c[1].toLocaleString("en-US") + ".", c[1] * 0.15); },
    [3, "2¹⁰ is about a thousand, so every ten doublings add three zeros."],
    function (r) { var k = ri(r, 11, 24); return num("2<sup>" + k + "</sup> ≈ ? <small>(within 10%)</small>", Math.pow(2, k), "2<sup>10</sup> ≈ 1,000, so 2<sup>" + k + "</sup> ≈ " + (k >= 20 ? Math.pow(2, k - 20) + " million" : Math.pow(2, k - 10) + " thousand") + ". Exact: " + Math.pow(2, k).toLocaleString("en-US") + ".", Math.pow(2, k) * 0.1); }
  ]);

  /* ================= probability ================= */
  drill("qcount", "Counting outcomes", 20, [
    [1, "Two dice have 36 equally likely outcomes. List the pairs that make the sum."],
    function (r) { var s = ri(r, 2, 12), w = 6 - Math.abs(7 - s); return num("Two dice. How many of the 36 outcomes add to <b>" + s + "</b>?", w, "The ways climb from 1 at a sum of 2 to 6 at a sum of 7 and fall back to 1 at 12. For " + s + ": " + w + "."); },
    [1, "Favourable faces over six."],
    function (r) { var k = ri(r, 2, 6); return pc("One die. Chance of <b>" + k + " or more</b>?", (7 - k) / 6, (7 - k) + " of 6 faces: " + fr(7 - k, 6) + " = " + rd(100 * (7 - k) / 6, 1) + "%."); },
    [1, "Count the cards. Watch for a card counted twice."],
    function (r) { var c = pick(r, [["an ace", 4, "Four aces."], ["a heart", 13, "Thirteen hearts."], ["a king or a queen", 8, "Four of each."], ["a face card", 12, "J, Q, K in four suits."], ["a spade or an ace", 16, "13 spades and the 3 aces that are not spades."], ["a red card or a king", 28, "26 red cards and the 2 black kings."]]); return pc("One card from a full deck. Chance of <b>" + c[0] + "</b>?", c[1] / 52, c[2] + " " + c[1] + " ÷ 52 = " + rd(100 * c[1] / 52, 1) + "%."); },
    [2, "Independent events: multiply."],
    function (r) { var a = ri(r, 2, 6), b = ri(r, 2, 6); return pc("One die twice. Chance the first is at least " + a + " <b>and</b> the second at least " + b + "?", (7 - a) * (7 - b) / 36, (7 - a) + "/6 × " + (7 - b) + "/6 = " + rd(100 * (7 - a) * (7 - b) / 36, 1) + "%."); },
    [2, "The larger of two is at most k only when both are at most k."],
    function (r) { var k = ri(r, 2, 5); return pc("Two dice. Chance the <b>larger</b> one is at most " + k + "?", k * k / 36, "Both must be at most " + k + ": (" + k + "/6)² = " + rd(100 * k * k / 36, 1) + "%."); },
    [3, "At most k, take away at most k − 1."],
    function (r) { var k = ri(r, 2, 6); return pc("Two dice. Chance the larger one is <b>exactly</b> " + k + "?", (2 * k - 1) / 36, "At most " + k + " happens " + k * k + " ways, at most " + (k - 1) + " happens " + (k - 1) * (k - 1) + ". The difference is " + (2 * k - 1) + " of 36."); }
  ]);
  drill("qcomb", "Choosing", 20, [
    [1, "Order does not matter: n × (n − 1) ÷ 2 pairs."],
    function (r) { var n = ri(r, 4, 14); return num("In how many ways can you choose <b>2</b> people from " + n + "?", C(n, 2), n + " × " + (n - 1) + " ÷ 2 = " + C(n, 2) + "."); },
    [1, "Everyone in a different place: multiply down."],
    function (r) { var n = ri(r, 3, 6), f = 1; for (var i = 2; i <= n; i++) f *= i; return num("In how many orders can " + n + " people stand in a line?", f, n + "! = " + f + "."); },
    [1, "Choose which of the flips are heads, out of 2ⁿ sequences."],
    function (r) { var n = ri(r, 3, 5), k = ri(r, 1, n - 1); return pc(n + " fair coins. Chance of exactly <b>" + k + "</b> heads?", C(n, k) / Math.pow(2, n), "C(" + n + "," + k + ") ÷ 2<sup>" + n + "</sup> = " + C(n, k) + " ÷ " + Math.pow(2, n) + "."); },
    [2, "Choosing k to take is the same as choosing the rest to leave."],
    function (r) { var n = ri(r, 6, 12), k = pick(r, [3, n - 2, n - 1]); return num("C(" + n + ", " + k + ") = ?", C(n, k), "C(" + n + "," + k + ") = C(" + n + "," + (n - k) + ") = " + C(n, k) + "."); },
    [2, "Ways to choose each kind, multiplied, over all the ways."],
    function (r) { var a = ri(r, 3, 6), b = ri(r, 3, 6); return pc("A team of 2 is drawn from " + a + " juniors and " + b + " seniors. Chance of <b>one of each</b>?", a * b / C(a + b, 2), a + " × " + b + " = " + a * b + " mixed pairs of C(" + (a + b) + ",2) = " + C(a + b, 2) + "."); },
    [3, "Choose the k successes, then multiply their chances and the misses' chances."],
    function (r) { var n = ri(r, 3, 6), k = ri(r, 1, 2), p = pick(r, [0.2, 0.25, 0.4, 1 / 3]), v = C(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k), ps = p === 1 / 3 ? "1/3" : String(p); return pc("Each of " + n + " shots scores with chance " + ps + ". Chance of exactly " + k + " goal" + (k > 1 ? "s" : "") + "?", v, "C(" + n + "," + k + ") × " + ps + "<sup>" + k + "</sup> × " + (p === 1 / 3 ? "(2/3)" : rd(1 - p)) + "<sup>" + (n - k) + "</sup> = " + rd(100 * v, 1) + "%."); }
  ]);
  drill("qnot", "At least one", 20, [
    [1, "Find the chance of none, and take it from 1."],
    function (r) { var n = ri(r, 2, 5); return pc(n + " fair coins. Chance of <b>at least one</b> head?", 1 - Math.pow(0.5, n), "No heads: 1/" + Math.pow(2, n) + ". So 1 − 1/" + Math.pow(2, n) + "."); },
    [1, "No six on one die: 5/6. No six on all of them: multiply."],
    function (r) { var n = ri(r, 2, 6); return pc("Roll a die " + n + " times. Chance of <b>at least one six</b>?", 1 - Math.pow(5 / 6, n), "1 − (5/6)<sup>" + n + "</sup> = " + rd(100 * (1 - Math.pow(5 / 6, n)), 1) + "%. Not " + n + "/6: that counts double sixes twice."); },
    [1, "Is it easier to count the event or its opposite?"],
    mc("You want the chance that at least one of 10 parts is faulty. What is the quick way?", "1 − the chance that none is faulty", ["Add up the chances of 1, 2, …, 10 faulty parts", "10 × the chance that one is faulty", "The chance that all are faulty"], "None faulty is one case; at least one is ten."),
    [2, "All of them must fail for none to work."],
    function (r) { var p = pick(r, [0.6, 0.7, 0.8, 0.9]), n = ri(r, 2, 3); return pc(n + " alarms each go off with chance " + p + ", independently. Chance that at least one does?", 1 - Math.pow(1 - p, n), "All fail: " + rd(1 - p) + "<sup>" + n + "</sup> = " + rd(Math.pow(1 - p, n), 4) + "."); },
    [2, "Second person misses the first birthday, third misses both, and so on."],
    function (r) { var n = ri(r, 3, 5), v = 1; for (var i = 0; i < n; i++) v *= (12 - i) / 12; return pc(n + " people, every birth month equally likely. Chance that <b>at least two share</b> a month?", 1 - v, "All different: " + Array.apply(null, Array(n)).map(function (_, i) { return (12 - i) + "/12"; }).join(" × ") + " = " + rd(100 * v, 1) + "%. Take it from 100%."); },
    [3, "Set 1 − (miss)ⁿ to a half, and count how many multiplications it takes."],
    function (r) { var c = pick(r, [["a six with one die", 5 / 6, 4], ["a double six with two dice", 35 / 36, 25], ["a head with a coin", 1 / 2, 1], ["an ace, drawing one card and putting it back each time", 12 / 13, 9], ["a five or a six with one die", 2 / 3, 2]]); return num("How many tries until the chance of at least one success passes (or reaches) 50%, for " + c[0] + "?", c[2], "The miss chance is " + rd(c[1], 3) + ", and " + rd(c[1], 3) + "<sup>" + c[2] + "</sup> = " + rd(Math.pow(c[1], c[2]), 3) + " is the first at or below a half."); }
  ]);
  drill("qcond", "Conditional probability", 25, [
    [1, "Cross out the outcomes the news rules out, then count again."],
    function (r) { var k = ri(r, 2, 5), n = 7 - k; return pc("A die was rolled and it shows <b>" + k + " or more</b>. Chance it is a six?", 1 / n, "The faces " + k + " to 6 are left, " + n + " of them, equally likely."); },
    [1, "One card is gone. How many are left, and how many of the kind you want?"],
    function (r) { var a = ri(r, 3, 7), b = ri(r, 2, 6); return pc("A bag has " + a + " red and " + b + " blue balls. You draw a red one and keep it. Chance the next is red?", (a - 1) / (a + b - 1), "Now " + (a - 1) + " red of " + (a + b - 1) + "."); },
    [1, "P(A and B) = P(A) × P(B given A)."],
    function (r) { var a = ri(r, 3, 7), b = ri(r, 2, 6), n = a + b; return pc(a + " red and " + b + " blue balls, two drawn without putting back. Chance <b>both are red</b>?", a * (a - 1) / (n * (n - 1)), a + "/" + n + " × " + (a - 1) + "/" + (n - 1) + "."); },
    [2, "List the pairs with the given sum. Those are now all the outcomes there are."],
    function (r) { var s = pick(r, [5, 6, 7, 8, 9]), ways = 6 - Math.abs(7 - s), k = pick(r, [4, 5]); if (s - k < 1 || s - k > 6) k = 4; var h = s === 2 * k ? 1 : 2; return pc("Two dice add to <b>" + s + "</b>. Chance that one of them is a <b>" + k + "</b>?", h / ways, ways + " pairs add to " + s + ", and " + h + " of them " + (h > 1 ? "have" : "has") + " a " + k + "."); },
    [2, "Four equally likely families: BB, BG, GB, GG. Which does the news remove?"],
    function (r) { return r() < 0.5 ? pc("A family has two children and <b>at least one</b> is a girl. Chance both are girls? <small>(each child a girl with chance 1/2)</small>", 1 / 3, "BG, GB, GG are left, and one of the three is two girls.") : pc("A family has two children and the <b>older</b> is a girl. Chance both are girls? <small>(each child a girl with chance 1/2)</small>", 1 / 2, "GB and GG are left. News about one named child says nothing about the other."); },
    [3, "Split by case: chance of the case × chance of winning in it, and add."],
    function (r) { var a = pick(r, [0.3, 0.4, 0.6, 0.7]), x = pick(r, [0.8, 0.7, 0.6]), y = pick(r, [0.2, 0.3, 0.4]), v = a * x + (1 - a) * y; return pc("A team plays at home with chance " + a + ". It wins " + x * 100 + "% of home games and " + y * 100 + "% away. Chance it wins?", v, a + " × " + x + " + " + rd(1 - a) + " × " + y + " = " + rd(v, 3) + "."); }
  ]);
  drill("qbayes", "Bayes' rule", 40, [
    [1, "Imagine 1,000 people and count: how many have it and test positive, how many do not and test positive?"],
    function (r) { var p = pick(r, [1, 2, 5, 10]), s = pick(r, [90, 80, 100]), f = pick(r, [5, 10, 20]), t = 10 * p * s / 100, w = (1000 - 10 * p) * f / 100; return pc(p + "% of people have a condition. The test finds " + s + "% of them, and is wrongly positive for " + f + "% of the healthy. You test positive. Chance you have it?", t / (t + w), "Of 1,000 people, " + 10 * p + " have it and " + rd(t, 1) + " of them test positive. Of the " + (1000 - 10 * p) + " healthy, " + rd(w, 1) + " test positive. " + rd(t, 1) + " ÷ " + rd(t + w, 1) + "."); },
    [1, "Weight each explanation by how well it predicts what you saw."],
    function (r) { var n = ri(r, 1, 4), k = Math.pow(2, n); return pc("One of two coins is picked at random: one is fair, the other has <b>two heads</b>. It lands heads " + (n === 1 ? "once" : n + " times in a row") + ". Chance it is the two-headed one?", k / (k + 1), "The two-headed coin does this for sure, the fair one with chance 1/" + k + ". So 1 ÷ (1 + 1/" + k + ") = " + k + "/" + (k + 1) + "."); },
    [1, "If the condition is rare, most positives come from the large healthy group."],
    mc("A disease affects 1 person in 1,000. A test is 99% right for everyone. You test positive. How worried should you be?", "Not very: about 9% likely", ["Very: 99% likely", "About 50% likely", "It cannot be worked out"], "Of 100,000 people, 100 have it and 99 test positive; 999 of the healthy test positive too. 99 ÷ 1,098 ≈ 9%."),
    [2, "Odds after = odds before × how much likelier the evidence is under one story."],
    function (r) { var a = ri(r, 1, 3), b = ri(r, 2, 5), L = ri(r, 2, 6); return pc("Before the news, the odds that a rumour is true are " + a + " to " + b + ". The news is " + L + " times as likely if it is true. Chance it is true now?", a * L / (a * L + b), "Odds become " + a * L + " to " + b + ", which is " + a * L + " ÷ " + (a * L + b) + "."); },
    [2, "Each box is picked equally often. Which one shows gold more often?"],
    function (r) { var a = ri(r, 2, 5), b = 6 - a > 0 ? ri(r, 1, 5) : 1; return pc("Box A holds " + a + " gold coins of 6, box B holds " + b + " of 6. You pick a box at random and draw gold. Chance it was box A?", a / (a + b), "Equal starting chances, so compare how often each shows gold: " + a + " against " + b + "."); },
    [3, "The host's door depends on where the prize is. That is what carries the information."],
    mc("Three doors, one prize. You pick door 1. The host, who knows, opens an empty door and offers a switch. What wins more often?", "Switching wins 2/3", ["It makes no difference, 1/2 each", "Staying wins 2/3", "Switching wins 1/3"], "Your door keeps its 1/3. The host never opens the prize, so the other 2/3 all sits on the last door.")
  ]);

  /* ================= expected value ================= */
  drill("qev", "Expected value", 20, [
    [1, "Each payoff times its chance, all added."],
    function (r) { var w = 10 * ri(r, 2, 12), p = pick(r, [10, 20, 25, 30, 40, 50]), c = ri(r, 2, 20); return num("Pay " + money(c) + " to win " + money(w) + " with chance " + p + "%. Expected profit, in dollars?", rd(w * p / 100 - c), p / 100 + " × " + w + " − " + c + " = " + neg(rd(w * p / 100 - c)) + ".", 0.01); },
    [1, "The average of the faces: halfway between the lowest and the highest."],
    function (r) { var n = pick(r, [4, 6, 8, 10, 12, 20]); return num("A fair die with faces 1 to " + n + ". Expected roll?", (n + 1) / 2, "(1 + " + n + ") ÷ 2 = " + (n + 1) / 2 + "."); },
    [1, "The fair price is the expected payoff."],
    function (r) { var k = ri(r, 1, 4); return num("A die pays you its face in dollars, but nothing on " + (k === 1 ? "a 1" : "1 to " + k) + ". What is the fair price?", rd((21 - k * (k + 1) / 2) / 6), "The faces that pay add to " + (21 - k * (k + 1) / 2) + ". Divide by 6: " + rd((21 - k * (k + 1) / 2) / 6) + ".", 0.01); },
    [2, "Break-even chance = cost ÷ payoff."],
    function (r) { var w = 20 * ri(r, 2, 10), p = pick(r, [10, 20, 25, 40, 50, 60, 75]); return num("A ticket costs " + money(w * p / 100) + " and pays " + money(w) + " if you win. How often must it win to break even?", p, w * p / 100 + " ÷ " + w + " = " + p + "%.", 0.5, "%"); },
    [2, "A certain amount and a gamble are compared by their expected values first."],
    function (r) { var a = 10 * ri(r, 3, 9), w = 100 * ri(r, 1, 3), p = pick(r, [20, 30, 40, 50, 60]), e = w * p / 100; if (e === a) a += 5; return choice(r, "Take " + money(a) + " for sure, or " + money(w) + " with chance " + p + "%? By expected value alone:", e > a ? "The gamble" : "The sure amount", [e > a ? "The sure amount" : "The gamble", "They are equal"], "The gamble is worth " + money(e) + " on average, against " + money(a) + "."); },
    [3, "Value the last draw first, then ask what you would do before it."],
    function (r) { var a = ri(r, 2, 5), b = ri(r, 2, 5), n = a + b; return num("Draw two balls without putting back from " + a + " red and " + b + " blue. Each red pays $" + 6 + ". Expected total, in dollars?", rd(12 * a / n), "Each draw is red with chance " + a + "/" + n + ", the second one too, before you know the first. 2 × " + a + "/" + n + " × 6 = " + rd(12 * a / n) + ".", 0.01); }
  ]);
  drill("qlin", "Adding expectations", 25, [
    [1, "The expected sum is the sum of the expectations."],
    function (r) { var n = ri(r, 2, 12); return num("Roll " + n + " ordinary dice. Expected total?", 3.5 * n, n + " × 3.5 = " + 3.5 * n + "."); },
    [1, "Expected number = number of tries × chance of each."],
    function (r) { var n = 6 * ri(r, 2, 10); return num("Roll a die " + n + " times. Expected number of sixes?", n / 6, n + " × 1/6 = " + n / 6 + "."); },
    [1, "Does adding averages need independence?"],
    tf("The expected value of a sum equals the sum of the expected values even when the parts depend on each other.", true, "That is linearity, and it is why it is the most useful fact in this course. Products are different: those need independence."),
    [2, "Give each person a yes/no. What is the chance for one of them?"],
    function (r) { var n = ri(r, 5, 40); return num(n + " people throw their hats in a box and each takes one at random. Expected number who get <b>their own</b>?", 1, "Each does with chance 1/" + n + ", and there are " + n + " of them: 1, whatever the number."); },
    [2, "Count neighbouring pairs, and the chance that one pair differs."],
    function (r) { var n = 2 * ri(r, 3, 15) + 1; return num("Flip a fair coin " + n + " times. Expected number of <b>changes</b> (a flip different from the one before)?", (n - 1) / 2, (n - 1) + " neighbouring pairs, each different with chance 1/2."); },
    [3, "For each box: the chance it stays empty. Then add over the boxes."],
    function (r) { var n = ri(r, 3, 6), k = ri(r, 2, 5), v = n * Math.pow((n - 1) / n, k); return num(k + " balls are dropped at random into " + n + " boxes. Expected number of <b>empty</b> boxes? <small>(within 0.05)</small>", rd(v), "Each box is missed by every ball with chance (" + (n - 1) + "/" + n + ")<sup>" + k + "</sup>. Times " + n + " = " + rd(v) + ".", 0.05); }
  ]);
  drill("qwait", "Waiting times", 25, [
    [1, "If each try works with chance p, you wait 1 ÷ p tries on average."],
    function (r) { var c = pick(r, [["a six with one die", 6], ["a head with a coin", 2], ["an ace, one card at a time, putting it back", 13], ["a double six with two dice", 36], ["a double with two dice", 6], ["a heart, putting the card back each time", 4], ["a sum of 7 with two dice", 6]]); return num("On average, how many tries until " + c[0] + "?", c[1], "The chance is 1/" + c[1] + ", so " + c[1] + " tries."); },
    [1, "Turn the chance upside down."],
    function (r) { var p = pick(r, [5, 10, 20, 25, 40, 50, 80]); return num("A trade fills with chance " + p + "% each minute. Expected minutes until it fills?", 100 / p, "1 ÷ " + p / 100 + " = " + 100 / p + "."); },
    [1, "Do the dice remember?"],
    tf("You have rolled ten times without a six. The expected number of further rolls until a six is now less than 6.", false, "Each roll is new, so the wait starts again: still 6."),
    [2, "Wait for the first, then for the second: add the two waits."],
    function (r) { var k = ri(r, 2, 5); return num("Expected number of rolls until you have seen " + k + " sixes in all?", 6 * k, k + " waits of 6 each."); },
    [2, "Once you hold some kinds, a new one comes with chance (kinds missing) ÷ (all kinds)."],
    function (r) { var n = pick(r, [2, 3, 4, 6]), v = 0; for (var i = 1; i <= n; i++) v += n / i; return num("Cards come in " + n + " kinds, equally likely. Expected packs of one card until you have <b>all " + n + "</b>? <small>(within 0.1)</small>", rd(v), Array.apply(null, Array(n)).map(function (_, i) { return i ? n + "/" + (n - i) : "1"; }).join(" + ") + " = " + rd(v) + ".", 0.1); },
    [3, "Let E be the wait. Write what the first flips lead to, and solve."],
    mc("Expected number of fair coin flips until <b>two heads in a row</b>?", "6", ["4", "8", "5"], "E = 1/2 (E + 1) + 1/4 (E + 2) + 1/4 × 2: a tail costs one flip, a head then a tail costs two, two heads finish. That gives E = 6. For head then tail it is 4.")
  ]);
  /* the value of an n-sided die with k rolls, stopping when you like */
  function reroll(n, k) { var v = (n + 1) / 2; for (var j = 1; j < k; j++) { var s = 0; for (var f = 1; f <= n; f++) s += Math.max(f, v); v = s / n; } return v; }
  drill("qstop", "When to stop", 35, [
    [1, "Keep a roll only if it beats what a fresh roll is worth."],
    function (r) { var n = pick(r, [6, 8, 10, 12, 20]), least = Math.floor((n + 1) / 2) + 1; return num("A die with faces 1 to " + n + " pays its face in dollars. You may roll again once. What is the <b>lowest</b> face you should keep?", least, "A new roll is worth " + (n + 1) / 2 + ", so keep " + least + " and up."); },
    [1, "What is a second roll worth on average?"],
    function (r) { var f = ri(r, 1, 6); return choice(r, "One ordinary die, paid by its face, one reroll allowed. You rolled a <b>" + f + "</b>. What now?", f > 3 ? "Keep it" : "Roll again", [f > 3 ? "Roll again" : "Keep it", "It makes no difference"], "A fresh roll is worth 3.5. " + f + " is " + (f > 3 ? "more" : "less") + "."); },
    [1, "Work from the end: what is the last chance worth?"],
    mc("Why do you solve a stopping problem from the last step backwards?", "At the last step there is nothing left to decide, so its value is known", ["Because the last step matters most", "Because the first roll is random", "Because money later is worth less"], "The value of the last step becomes the number to beat one step earlier."),
    [2, "Half the time you keep a good roll, the rest you take 3.5. Average the two."],
    function (r) { var n = pick(r, [4, 6, 8, 10]), v = reroll(n, 2); return num("A die with faces 1 to " + n + " pays its face; you may reroll <b>once</b>. What is the game worth with best play? <small>(within 0.03)</small>", rd(v), "Keep faces above " + (n + 1) / 2 + ", otherwise take the fresh roll worth " + (n + 1) / 2 + ". The average is " + rd(v) + ".", 0.03); },
    [2, "With three rolls the first must beat the two-roll game, which is worth 4.25."],
    mc("Up to three rolls of an ordinary die, paid by the last one. Which first rolls do you keep?", "5 and 6", ["4, 5 and 6", "Only 6", "3 and up"], "Two rolls are worth 4.25, so a 4 is not enough. The three-roll game is worth 4.67."),
    [3, "The chance of the next step paying, against losing what you already hold."],
    function (r) { var p = pick(r, [[1, 6], [1, 4], [1, 10], [1, 5]]), g = ri(r, 2, 10), lim = g * (p[1] - 1); return num("Each roll wins you $" + g + ", but with chance " + p[0] + "/" + p[1] + " you lose <b>everything you hold</b> instead and stop. At what total, in dollars, are you indifferent between rolling and stopping?", lim, "Rolling at total T gains " + (p[1] - 1) + "/" + p[1] + " × " + g + " and loses 1/" + p[1] + " × T. They are equal at T = " + g + " × " + (p[1] - 1) + " = " + lim + ". Below it roll, above it stop."); }
  ]);
  drill("qvar", "Variance", 30, [
    [1, "The standard deviation is the square root of the variance."],
    function (r) { var s = ri(r, 2, 15); return num("A result has variance " + s * s + ". Its standard deviation?", s, "√" + s * s + " = " + s + "."); },
    [1, "Independent results: variances add. Standard deviations do not."],
    function (r) { var c = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]); return num("Two independent bets have standard deviations " + c[0] + " and " + c[1] + ". Standard deviation of the total?", c[2], "√(" + c[0] * c[0] + " + " + c[1] * c[1] + ") = " + c[2] + ", not " + (c[0] + c[1]) + "."); },
    [1, "A hundred times the bets gives ten times the spread."],
    function (r) { var n = pick(r, [4, 9, 16, 25, 100]), s = ri(r, 2, 12); return num("One bet has a standard deviation of $" + s + ". For the total of " + n + " independent ones, in dollars?", s * Math.sqrt(n), s + " × √" + n + " = " + s * Math.sqrt(n) + ". The expected profit grows " + n + " times, the spread only " + Math.sqrt(n) + " times."); },
    [2, "Double the stake: the spread doubles and the variance is four times as large."],
    function (r) { var k = ri(r, 2, 5), v = ri(r, 2, 12); return num("A bet has variance " + v + ". You multiply the stake by " + k + ". New variance?", k * k * v, k + "² × " + v + " = " + k * k * v + "."); },
    [2, "For n yes/no tries: the variance is n × p × (1 − p)."],
    function (r) { var c = pick(r, [[100, 0.5, 5], [400, 0.5, 10], [100, 0.2, 4], [100, 0.1, 3], [900, 0.5, 15], [25, 0.2, 2]]); return num(c[0] + " tries, each a success with chance " + c[1] + ". Standard deviation of the number of successes?", c[2], "√(" + c[0] + " × " + c[1] + " × " + rd(1 - c[1]) + ") = " + c[2] + "."); },
    [3, "How many standard deviations from the average? Two is unusual, three is rare."],
    function (r) { var c = pick(r, [[100, 5], [400, 10], [900, 15], [2500, 25]]), z = ri(r, 1, 4); return num("A fair coin gives " + (c[0] / 2 + z * c[1]) + " heads in " + c[0] + " flips. How many standard deviations above the average is that?", z, "The average is " + c[0] / 2 + " and the standard deviation √" + c[0] + " ÷ 2 = " + c[1] + ". So " + z + (z >= 3 ? ": doubt the coin." : z === 2 ? ": about one time in forty." : ": quite ordinary.")); }
  ]);

  /* ================= betting ================= */
  drill("qodds", "Odds, price and edge", 20, [
    [1, "Odds of a to b against mean b chances in a + b."],
    function (r) { var a = ri(r, 1, 9), b = pick(r, [1, 1, 1, 2]); if (a === b) a++; return pc("Odds of <b>" + a + " to " + b + " against</b>. What chance is that?", b / (a + b), b + " ÷ (" + a + " + " + b + ")."); },
    [1, "Decimal odds are what one dollar becomes. Turn them upside down."],
    function (r) { var d = pick(r, [1.25, 1.5, 2, 2.5, 3, 4, 5, 8, 10]); return pc("Decimal odds of <b>" + d + "</b>. What chance do they imply?", 1 / d, "1 ÷ " + d + " = " + rd(100 / d, 1) + "%."); },
    [1, "In a yes/no market the price in cents is the chance in percent."],
    function (r) { var p = 5 * ri(r, 3, 17), y = p + pick(r, [-10, -5, 5, 10]); return choice(r, "A contract pays $1 if it rains. It trades at <b>" + p + " cents</b> and you believe the chance is <b>" + y + "%</b>. What do you do?", y > p ? "Buy" : "Sell", [y > p ? "Sell" : "Buy", "Nothing: it is fair"], "It is worth " + y + " cents to you, " + Math.abs(y - p) + (y > p ? " more" : " less") + " than the price."); },
    [2, "Edge = your chance × payoff − price."],
    function (r) { var p = 5 * ri(r, 4, 15), y = p + ri(r, 2, 12), n = 10 * ri(r, 2, 20); return num("You buy " + n + " contracts that pay $1 at " + p + " cents, and the true chance is " + y + "%. Expected profit in dollars?", rd(n * (y - p) / 100), n + " × (" + y + " − " + p + ") cents = " + money(n * (y - p) / 100) + ".", 0.01); },
    [2, "Profit if right × chance, minus stake × chance of being wrong."],
    function (r) { var d = pick(r, [1.5, 2, 2.5, 3, 4]), p = pick(r, [30, 40, 50, 60, 70]), e = rd(100 * (p / 100 * d - 1)); return num("You bet $100 at decimal odds " + d + ". You win " + p + "% of the time. Expected profit in dollars?", e, p / 100 + " × " + 100 * d + " − 100 = " + neg(e) + ".", 0.01); },
    [3, "Add up what the two prices imply. Whatever is over 100% is the bookmaker's."],
    function (r) { var a = pick(r, [1.8, 1.9, 1.91, 1.95]), v = rd(100 * (2 / a - 1), 1); return num("Both sides of a coin toss are offered at decimal odds " + a + ". By how many points do the implied chances add to more than 100?", v, "2 × " + rd(100 / a, 1) + " = " + rd(200 / a, 1) + ", so " + v + " points over.", 0.2); }
  ]);
  drill("qarb", "Arbitrage", 30, [
    [1, "One of the two must happen, so together they must pay $1."],
    function (r) { var y = ri(r, 35, 60), s = pick(r, [-6, -4, -3, 3, 4, 6]), n = 100 - y + s; return choice(r, "YES costs " + y + " cents and NO costs " + n + " cents. Exactly one pays $1. Is there a free profit in <b>buying both</b>?", s < 0 ? "Yes, " + -s + " cents a pair" : "No, it costs " + s + " cents a pair", [s < 0 ? "No, it costs " + -s + " cents a pair" : "Yes, " + s + " cents a pair", "It depends on who wins"], "Both cost " + (y + n) + " cents and pay 100 whatever happens."); },
    [1, "What do you pay in all, and what is certain to come back?"],
    function (r) { var a = ri(r, 25, 40), b = ri(r, 25, 35), c = ri(r, 15, 100 - a - b - 2); return num("Three teams, one winner. Contracts paying $1 cost " + a + ", " + b + " and " + c + " cents. Sure profit in cents from buying all three?", 100 - a - b - c, "They cost " + (a + b + c) + " together and exactly one pays 100."); },
    [1, "Is the profit there in every outcome?"],
    mc("What makes a trade an arbitrage?", "It cannot lose in any outcome, and wins in at least one", ["Its expected value is positive", "It wins most of the time", "Its price is below your own estimate"], "Positive expected value is an edge. Arbitrage does not need a forecast at all."),
    [2, "Buy where it is cheap, sell where it is dear, and take off the costs."],
    function (r) { var a = ri(r, 40, 90), d = ri(r, 3, 9), f = ri(r, 1, 2); return num("The same share is offered at $" + a + " in one place and bid at $" + (a + d) + " in another. Each trade costs $" + f + ". Profit per share, in dollars?", d - 2 * f, (a + d) + " − " + a + " − 2 × " + f + " = " + neg(d - 2 * f) + ". Two trades, so the cost is paid twice."); },
    [2, "If A happens, B must have happened too. Which one can never be worth more?"],
    function (r) { var a = ri(r, 40, 60), d = ri(r, 3, 12); return choice(r, "“Wins the final” trades at " + a + " cents and “reaches the final”, for the same team, at " + (a - d) + ". What is the free trade?", "Buy “reaches”, sell “wins”", ["Buy “wins”, sell “reaches”", "Buy both", "None: they are different events"], "Winning needs reaching, so “reaches” is worth at least as much. You collect " + d + " cents now, and “reaches” pays whenever “wins” does."); },
    [3, "Split the money so that every outcome pays the same."],
    function (r) { var a = pick(r, [2.2, 2.5, 3]), b = pick(r, [2, 2.2, 2.5]), s = 100 * (1 / a) / (1 / a + 1 / b); return num("One bookmaker offers " + a + " on one side, another offers " + b + " on the other. Of $100 in all, how many dollars go on the <b>first</b> side for the same payout either way? <small>(within 0.5)</small>", rd(s), "Stakes in the ratio 1/" + a + " to 1/" + b + ". " + rd(s) + " × " + a + " = " + rd(s * a) + " whichever side wins.", 0.5); }
  ]);
  drill("qkelly", "How much to bet", 30, [
    [1, "At even money: twice your chance, minus one."],
    function (r) { var p = 5 * ri(r, 11, 16); return num("Even money, and you win " + p + "% of the time. What share of your bankroll does Kelly say to bet?", 2 * p - 100, "2 × " + p + "% − 100% = " + (2 * p - 100) + "%.", 0.5, "%"); },
    [1, "No edge, no bet."],
    function (r) { var p = 5 * ri(r, 6, 10); return num("Even money, and you win " + p + "% of the time. What percent of your bankroll should you bet?", 0, "At " + p + "% there is no edge at even money" + (p < 50 ? ", and the formula goes below zero" : "") + ". Do not bet.", 0.01, "%"); },
    [1, "A run of losses at a big share of the bankroll is hard to climb out of."],
    mc("Why not bet everything on a favourable bet every time?", "One loss ends the game, and over many rounds a loss is certain to come", ["The expected value becomes negative", "The odds change with the stake", "Favourable bets do not exist"], "Betting all of it has the highest expected value each round and leaves you broke almost surely. Growth, not expected value, decides how much."),
    [2, "Edge ÷ odds: (chance × net payoff − chance of losing) ÷ net payoff."],
    function (r) { var b = pick(r, [2, 3, 4]), p = pick(r, [40, 50, 60]), k = (p / 100 * b - (1 - p / 100)) / b; return num("A bet pays " + b + " to 1 and wins " + p + "% of the time. Kelly share of the bankroll? <small>(within half a point)</small>", rd(100 * k, 1), "(" + p / 100 + " × " + b + " − " + rd(1 - p / 100) + ") ÷ " + b + " = " + rd(k, 3) + ".", 0.5, "%"); },
    [2, "Multiply the factors, do not add the percents."],
    function (r) { var p = pick(r, [10, 20, 30, 40, 50]); return num("You lose " + p + "% of your bankroll. What percent gain brings you back? <small>(within half a point)</small>", rd(100 * (100 / (100 - p) - 1), 1), "100 ÷ " + (100 - p) + " = " + rd(100 / (100 - p), 3) + ".", 0.5, "%"); },
    [3, "Your estimate of the edge is itself uncertain."],
    mc("Why do many professionals bet half of what Kelly says?", "Three quarters of the growth for half the swings, and it forgives an edge you overestimated", ["It doubles the growth", "Kelly is only right for casinos", "It removes the risk"], "Betting too much hurts more than betting too little: at twice Kelly the long-run growth falls to about zero.")
  ]);

  /* ================= market making ================= */
  drill("qquote", "Bid, ask and edge", 20, [
    [1, "You buy at the ask and sell at the bid. The maker does the opposite."],
    function (r) { var b = ri(r, 20, 90), w = ri(r, 1, 5), buy = r() < 0.5; return num("The market is <b>" + b + " at " + (b + w) + "</b>. You want to " + (buy ? "buy" : "sell") + " right now. What price do you get?", buy ? b + w : b, buy ? "You buy from the maker's offer, " + (b + w) + "." : "You sell to the maker's bid, " + b + "."); },
    [1, "Halfway between the bid and the ask."],
    function (r) { var b = ri(r, 20, 90), w = 2 * ri(r, 1, 5); return num("A market is " + b + " at " + (b + w) + ". What is the mid?", b + w / 2, "(" + b + " + " + (b + w) + ") ÷ 2 = " + (b + w / 2) + "."); },
    [1, "Compare your fair value with the price you would actually get."],
    function (r) { var b = ri(r, 20, 80), w = ri(r, 2, 6), k = pick(r, [-1, 0, 1]), f = k < 0 ? b - ri(r, 1, 6) : k > 0 ? b + w + ri(r, 1, 6) : b + w / 2, ans = k > 0 ? "Buy at " + (b + w) : k < 0 ? "Sell at " + b : "Do nothing"; return choice(r, "The market is " + b + " at " + (b + w) + ". You think it is worth <b>" + f + "</b>. What do you do?", ans, ["Buy at " + (b + w), "Sell at " + b, "Do nothing"], k ? "Your edge is " + (k > 0 ? f - b - w : b - f) + " a unit." : "Fair value is inside the market, so either trade loses on average."); },
    [2, "Half the width each time, if fair value stays in the middle."],
    function (r) { var f = ri(r, 30, 90), h = ri(r, 1, 4), n = ri(r, 3, 20); return num("Fair value is " + f + " and you quote " + (f - h) + " at " + (f + h) + ". " + n + " people buy from you and " + n + " sell to you, one unit each. Your profit?", 2 * h * n, n + " round trips of " + 2 * h + " each."); },
    [2, "You sold at your ask. What was it worth?"],
    function (r) { var f = ri(r, 30, 90), h = ri(r, 1, 5), n = ri(r, 2, 10), m = ri(r, 1, 9) * (r() < 0.5 ? 1 : -1); return num("You quote " + (f - h) + " at " + (f + h) + " and sell " + n + ". The thing turns out to be worth " + (f + m) + ". Your profit?", n * (h - m), n + " × (" + (f + h) + " − " + (f + m) + ") = " + neg(n * (h - m)) + "."); },
    [3, "Best bid is the highest, best ask the lowest."],
    function (r) { var f = ri(r, 40, 80), a = ri(r, 1, 3), b = ri(r, 4, 7), c = ri(r, 1, 3), d = ri(r, 4, 7); return num("One maker shows " + (f - a) + " at " + (f + b) + ", another " + (f - d) + " at " + (f + c) + ". How wide is the best market you can trade against?", a + c, "Best bid " + (f - a) + ", best ask " + (f + c) + "."); }
  ]);
  drill("qmake", "Make a market", 35, [
    [1, "First the expected value. Then an equal step down and up."],
    function (r) { var n = ri(r, 2, 6), w = 2 * ri(r, 1, 2), f = 3.5 * n; return choice(r, "Make a market, " + w + " wide, on the total of <b>" + n + " dice</b>.", (f - w / 2) + " at " + (f + w / 2), [(f) + " at " + (f + w), (f - w) + " at " + f, (f - w / 2 + 2) + " at " + (f + w / 2 + 2)], "The expected total is " + f + ". Go " + w / 2 + " each side."); },
    [1, "What is it worth on average? That is the middle of your market."],
    function (r) { var n = pick(r, [10, 20, 30, 40]), h = ri(r, 1, 3); return num("You make a market on the number of heads in " + n + " fair flips, " + 2 * h + " wide. What is your <b>bid</b>?", n / 2 - h, "Fair is " + n / 2 + ", so " + (n / 2 - h) + " at " + (n / 2 + h) + "."); },
    [1, "The less you know, the further away you want to trade."],
    mc("Which of these deserves the <b>widest</b> market?", "The number of windows in a building you have never seen", ["The total of two dice", "The number of heads in ten flips", "The number of cards in a shuffled full deck"], "Width pays you for what you do not know. For the deck you could quote 52 at 52."),
    [2, "Average card value with ace 1, jack 11, queen 12, king 13 is 7."],
    function (r) { var n = ri(r, 2, 5), v = ri(r, 1, 13), m = rd(v + (n - 1) * (364 - v) / 51, 1); return num("Cards count 1 (ace) to 13 (king). " + n + " cards are dealt and you see one of them, a <b>" + v + "</b>. Middle of your market on the total? <small>(within 0.3)</small>", m, v + " plus " + (n - 1) + " × " + rd((364 - v) / 51, 2) + " for the unseen, about 7 each. " + m + ".", 0.3); },
    [2, "Fix the part you know. Average the part you do not."],
    function (r) { var n = ri(r, 3, 6), k = ri(r, 1, n - 1), s = 0, a = []; for (var i = 0; i < k; i++) { var x = ri(r, 1, 6); a.push(x); s += x; } return num(n + " dice are rolled. You see " + a.join(", ") + ". Middle of your market on the total?", s + 3.5 * (n - k), s + " so far, and " + (n - k) + " × 3.5 to come."); },
    [3, "Add the variances: 35/12 for each die, about 2.9."],
    function (r) { var n = pick(r, [3, 12, 27, 48]), v = Math.sqrt(n * 35 / 12); return num("Standard deviation of the total of " + n + " dice, to judge how wide to go? <small>(within 0.3)</small>", rd(v, 1), "√(" + n + " × 2.92) = " + rd(v, 1) + ". The average is " + 3.5 * n + ".", 0.3); }
  ]);
  drill("qadverse", "What a trade tells you", 35, [
    [1, "They wanted to buy at your price. What might they know?"],
    function (r) { var b = r() < 0.5, k = ri(r, 2, 5); return choice(r, "You quote 48 at 52 and someone who may know more than you " + (b ? "buys" : "sells") + " " + k + " times in a row. Where should your next market go?", b ? "Higher" : "Lower", [b ? "Lower" : "Higher", "The same place"], "Each " + (b ? "buy" : "sale") + " is evidence that fair value is " + (b ? "above" : "below") + " your " + (b ? "ask" : "bid") + "."); },
    [1, "Who is glad to trade with you when your price is wrong?"],
    mc("What is <b>adverse selection</b>?", "The people most eager to trade with you are the ones who know your price is wrong", ["Choosing the worst of several markets", "Losing money to fees", "Trading too rarely"], "You win a little from people who do not know, and lose more to people who do."),
    [1, "If half the traders know the truth, you lose on their half."],
    mc("Traders turn out to know more than you thought. What do you do with your market?", "Make it wider", ["Make it tighter", "Quote more size", "Keep it: the average is unchanged"], "A wider market pays you more from the uninformed, to cover what you lose to the informed."),
    [2, "Average over the values that would make them buy."],
    function (r) { var a = pick(r, [10, 20, 30]), h = pick(r, [2, 3, 4]), hi = a + 10, ask = a + 5 + h; return num("The value is equally likely to be any <b>whole number from " + a + " to " + hi + "</b>. A trader who knows it buys from you at " + ask + ", so the value is above " + ask + ". What is it worth on average now?", (ask + 1 + hi) / 2, "Only " + (ask + 1) + " to " + hi + " are left: the middle is " + (ask + 1 + hi) / 2 + ". You sold it for " + ask + "."); },
    [2, "Weight each kind of trader by how often they come."],
    function (r) { var p = pick(r, [10, 20, 25, 40]), w = ri(r, 1, 3), l = w + ri(r, 2, 8), e = rd(((100 - p) * w - p * l) / 100); return num(p + "% of your customers are informed and cost you " + l + " a trade; the rest earn you " + w + ". Average profit per trade?", e, rd(1 - p / 100) + " × " + w + " − " + p / 100 + " × " + l + " = " + neg(e) + ".", 0.01); },
    [3, "Bayes: high and low start equal. Who buys when it is high, who when it is low?"],
    function (r) { var p = pick(r, [20, 40, 50, 60]), h = (100 + p) / 2; return num("A share is worth 0 or 100, equally likely. " + p + "% of traders know which; the rest buy or sell at random. Someone <b>buys</b>. What is it worth now?", h, "When it is worth 100 a buy comes with chance " + p / 100 + " + " + rd(1 - p / 100) + "/2 = " + h / 100 + ", when 0 with chance " + rd(1 - h / 100) + ". So " + h + ". That is where your ask has to be to break even.", 0.5); }
  ]);
  drill("qinv", "Inventory and hedging", 30, [
    [1, "You hold too much. Do you want to buy or sell next?"],
    function (r) { var L = r() < 0.5; return choice(r, "You make markets around a fair value of 50 and are now " + (L ? "<b>long</b>, holding far more than you want" : "<b>short</b>, having sold far more than you own") + ". How do you move your quotes?", L ? "Lower both, to sell sooner" : "Raise both, to buy sooner", [L ? "Raise both, to buy sooner" : "Lower both, to sell sooner", "Widen both by the same amount and wait"], "Moving both prices makes the side you need more attractive. It is called skewing."); },
    [1, "Units held × the change in price."],
    function (r) { var n = 10 * ri(r, 1, 20), m = ri(r, 1, 9) * (r() < 0.5 ? 1 : -1), L = r() < 0.5; return num("You are " + (L ? "long" : "short") + " " + n + " and the price " + (m > 0 ? "rises" : "falls") + " by " + Math.abs(m) + ". Your profit?", (L ? 1 : -1) * n * m, (L ? "" : "−") + n + " × " + neg(m) + " = " + neg((L ? 1 : -1) * n * m) + "."); },
    [1, "What do you lose if the price runs away from you?"],
    mc("Your edge per trade is small and positive. Why not let your position grow without limit?", "One large move against a big position can cost more than all the edge you earned", ["The edge turns negative with size", "Position limits are only a legal rule", "Big positions pay more fees"], "The edge comes in slowly. The risk of the position is there all at once."),
    [2, "Sell enough of the related thing to cancel the move."],
    function (r) { var d = pick(r, [0.25, 0.4, 0.5, 0.6, 0.75]), n = 100 * ri(r, 1, 8); return num("You hold " + n + " options that each move <b>" + d + "</b> for a move of 1 in the share. How many shares do you sell so that small moves cancel?", n * d, n + " × " + d + " = " + n * d + ". The " + d + " is called delta."); },
    [2, "Two positions in things that move together: subtract."],
    function (r) { var a = 10 * ri(r, 5, 20), b = 10 * ri(r, 1, 4); return num("You are long " + a + " of a fund and short " + b + " of another fund that tracks exactly the same index at the same price. What is your net position?", a - b, a + " − " + b + " = " + (a - b) + " long. The rest is hedged."); },
    [3, "Total cost ÷ total units."],
    function (r) { var p = ri(r, 40, 60), n = 10 * ri(r, 1, 5), m = 10 * ri(r, 1, 5), q = p + 2 * ri(r, 1, 4), v = (n * p + m * q) / (n + m); return num("You buy " + n + " at " + p + " and " + m + " at " + q + ". At what price do you break even on the lot? <small>(within 0.05)</small>", rd(v), "(" + n * p + " + " + m * q + ") ÷ " + (n + m) + " = " + rd(v) + ".", 0.05); }
  ]);

  return D;
})();

if (typeof module !== "undefined") module.exports = { QF_DRILLS: QF_DRILLS };
