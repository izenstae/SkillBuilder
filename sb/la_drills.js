/* ============================================================
   LINEAR ALGEBRA (MATH 250): the drills
   One drill per lesson. Each is a family of questions that differ
   in what you have to recognise: computed problems with fresh
   numbers, "is this true, and why", "which definition is this",
   and "what is wrong with this proof". A drill hands out its whole
   family in random order before repeating any of it.
   Before each question stands [step, hint]: the first difficulty
   step that may ask it, and its help (steppedDrill, in core.js).
   Maths is LaTeX between \( \); the hub typesets it with KaTeX.
   In question and explanation HTML write \lt, never a bare "<".
   ============================================================ */
var LA_DRILLS = (function () {
  var R = String.raw, D = {};

  /* ---- small numbers, vectors, matrices ---- */
  function ri(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
  function nz(r, a, b) { var x; do { x = ri(r, a, b); } while (x === 0); return x; }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  function shuf(r, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function v(a) { return "(" + a.join(", ") + ")"; }
  function m(s) { return "\\(" + s + "\\)"; }
  function mat(A) { return "\\begin{pmatrix}" + A.map(function (row) { return row.join(" & "); }).join(" \\\\ ") + "\\end{pmatrix}"; }
  function add(a, b) { return a.map(function (x, i) { return x + b[i]; }); }
  function scl(c, a) { return a.map(function (x) { return c * x; }); }
  function dot(a, b) { return a.reduce(function (s, x, i) { return s + x * b[i]; }, 0); }
  function mul(A, B) { return A.map(function (row) { return B[0].map(function (_, j) { return row.reduce(function (s, x, k) { return s + x * B[k][j]; }, 0); }); }); }
  function rank(A) {
    A = A.map(function (x) { return x.slice(); }); var rk = 0;
    for (var c = 0; c < A[0].length && rk < A.length; c++) {
      var p = rk; while (p < A.length && Math.abs(A[p][c]) < 1e-9) p++;
      if (p === A.length) continue;
      var t = A[p]; A[p] = A[rk]; A[rk] = t;
      for (var i = rk + 1; i < A.length; i++) { var f = A[i][c] / A[rk][c]; for (var j = c; j < A[0].length; j++) A[i][j] -= f * A[rk][j]; }
      rk++;
    }
    return rk;
  }
  /* "3x - y + 2z" from coefficients */
  function lin(cs, vars) {
    var s = "";
    cs.forEach(function (c, i) { if (!c) return; var a = Math.abs(c); s += (s ? (c < 0 ? " - " : " + ") : (c < 0 ? "-" : "")) + (a === 1 ? "" : a) + vars[i]; });
    return s || "0";
  }
  function par(n) { return n < 0 ? "(" + n + ")" : String(n); }
  /* (z - a) with the sign written out */
  function fac(a, x) { x = x || "z"; return a === 0 ? x : "(" + x + (a > 0 ? " - " + a : " + " + (-a)) + ")"; }
  function distinct(r, n, a, b, no0) { var out = []; while (out.length < n) { var x = ri(r, a, b); if (out.indexOf(x) < 0 && !(no0 && x === 0)) out.push(x); } return out; }

  /* ---- question shapes ---- */
  function choice(r, q, a, wrong, ex) {
    var seen = {}; seen[a] = 1;
    var w = wrong.filter(function (x) { if (seen[x]) return false; seen[x] = 1; return true; }).slice(0, 3);
    return { kind: "choice", question: q, options: shuf(r, [a].concat(w)), answer: a, explain: [].concat(ex) };
  }
  function mc(q, a, wrong, ex) { return function (r) { return choice(r, q, a, wrong, ex); }; }
  function tf(q, truth, ex) { return function () { return { kind: "choice", question: "<b>True or false?</b> " + q, options: ["True", "False"], answer: truth ? "True" : "False", explain: [].concat(ex) }; }; }
  function num(q, a, ex) { return { kind: "num", question: q, answer: a, tol: 1e-9, explain: [].concat(ex) }; }

  function drill(id, name, target, list) { D[id] = steppedDrill(name, target, list); }

  /* ================= stage 0: the language ================= */
  drill("sets", "Reading set notation", 40, [
    [1, R`One side of the symbol is a single thing, the other a collection. Which is which?`],
    mc(R`What does \(v \in V\) say?`, R`\(v\) is an element of \(V\)`, [R`\(v\) is a subset of \(V\)`, R`\(v\) equals \(V\)`, R`\(v\) is not in \(V\)`], R`\(\in\) means "is an element of": \(V\) is the collection, \(v\) is one thing in it.`),
    [1, R`Take one element of \(U\). What does the symbol promise about it?`],
    mc(R`What does \(U \subseteq V\) say?`, R`Every element of \(U\) is an element of \(V\)`, [R`Every element of \(V\) is an element of \(U\)`, R`\(U\) is one of the elements of \(V\)`, R`\(U\) and \(V\) share no elements`], R`Subset is about sets inside sets. To prove it: take any \(u \in U\) and show \(u \in V\).`),
    [2, R`The part before the colon says what kind of thing. The part after it is the test each one must pass.`],
    mc(R`Read this: \(\{(x, y) \in \mathbb{R}^2 : y = 2x\}\).`, R`All pairs of real numbers whose second entry is twice the first`, [R`The single pair \((x, 2x)\)`, R`All pairs of real numbers`, R`The number \(2x\)`], R`Read the colon as "such that". Left of it: what kind of thing. Right of it: the test it must pass.`),
    [1, R`Test each pair: multiply the first entry by the number in the rule. Do you get the second entry?`],
    function (r) { var a = ri(r, 2, 4), x = nz(r, -4, 4), good = [x, a * x]; return choice(r, R`Which of these is in \(\{(x, y) \in \mathbb{R}^2 : y = ` + a + R`x\}\)?`, m(v(good)), [m(v([a * x + 1, x])), m(v([x, a * x + 1])), m(v([x + 1, a * x]))], R`Run the test on each: is the second entry \(` + a + R`\) times the first? For \(` + v(good) + R`\): \(` + (a * x) + " = " + a + R`\cdot ` + par(x) + R`\). Yes.`); },
    [2, R`The symbol \(\subseteq\) lets one set be bigger. What would rule that out?`],
    mc(R`How do you prove two sets are equal, \(A = B\)?`, R`Show \(A \subseteq B\) and \(B \subseteq A\)`, [R`Show they share one element`, R`Show \(A \subseteq B\)`, R`Show they are both nonempty`], R`Two containments. Each one starts "let \(x\) be in the first set" and ends "so \(x\) is in the second".`),
    [3, R`Read left to right. Whatever is named first is fixed before the next thing is chosen.`],
    mc(R`"For every \(v \in V\) there exists \(w \in V\) with \(v + w = 0\)." Who picks first?`, R`\(v\) is given, then you find a \(w\) that may depend on it`, [R`\(w\) is given, then you find \(v\)`, R`One single \(w\) must work for every \(v\)`, R`You may choose both`], R`Order matters. "For every, there exists" lets \(w\) depend on \(v\) (here \(w = -v\)). "There exists \(w\) such that for every \(v\)" would need one \(w\) for all.`),
    [1, R`It stands for the scalars, the numbers you may multiply by.`],
    mc(R`What is \(\mathbb{F}\) in Axler's book?`, R`Either \(\mathbb{R}\) or \(\mathbb{C}\), whichever numbers we are using`, [R`The set of functions`, R`The integers`, R`Some finite set`], R`Writing \(\mathbb{F}\) lets one theorem cover the real and the complex case at once.`),
    [2, R`Count the elements of each set.`],
    tf(R`\(\{0\}\) and \(\varnothing\) are the same set.`, false, R`\(\{0\}\) has one element, namely \(0\). \(\varnothing\) has none. This matters soon: \(\{0\}\) is a vector space and \(\varnothing\) is not.`)
  ]);

  drill("vectors", "Vector arithmetic", 50, [
    [1, R`First entry plus first entry, then second entry plus second entry.`],
    function (r) { var a = [nz(r, -4, 4), nz(r, -4, 4)], b = [nz(r, -4, 4), nz(r, -4, 4)], s = add(a, b); return choice(r, R`Compute \(` + v(a) + " + " + v(b) + R`\).`, m(v(s)), [m(v([s[0], a[1] - b[1]])), m(v([a[0] - b[0], s[1]])), m(v([s[0] + 1, s[1]]))], R`Add slot by slot: \((` + a[0] + " + " + par(b[0]) + ",\\ " + a[1] + " + " + par(b[1]) + R`)\).`); },
    [1, R`The number in front multiplies every entry. You only need the one asked for.`],
    function (r) { var c = nz(r, -3, 4), a = [nz(r, -4, 4), nz(r, -4, 4), nz(r, -4, 4)], d = scl(c, a), k = ri(r, 0, 2); return num(R`Let \(w = ` + c + v(a) + R`\). What is entry number ` + (k + 1) + R` of \(w\)?`, d[k], R`A scalar multiplies every slot: \(w = ` + v(d) + R`\).`); },
    [2, R`Do only the entry asked for: first scalar times that entry of \(v_1\), plus second scalar times that entry of \(v_2\).`],
    function (r) { var a = nz(r, -3, 3), b = nz(r, -3, 3), x = [1, ri(r, 1, 3)], y = [ri(r, 2, 4), -1], w = add(scl(a, x), scl(b, y)), k = ri(r, 0, 1); return num(R`Let \(v_1 = ` + v(x) + R`\) and \(v_2 = ` + v(y) + R`\). What is the ` + ["first", "second"][k] + R` entry of the linear combination \(` + lin([a, b], ["v_1", "v_2"]) + R`\)?`, w[k], [R`Scale first, then add: \(` + v(scl(a, x)) + " + " + v(scl(b, y)) + " = " + v(w) + R`\).`]); },
    [1, R`\(a(1,0)\) fills only the first slot. What fills the second?`],
    function (r) { var a = nz(r, -4, 4), b = nz(r, -4, 4), w = [a, b]; return num(R`Write \(` + v(w) + R`\) as \(a(1,0) + b(0,1)\). What is \(b\)?`, b, R`\((1,0)\) controls the first slot and \((0,1)\) the second, so \(a = ` + a + R`\) and \(b = ` + b + R`\).`); },
    [3, R`Write one equation per slot, then add the two equations so that \(b\) cancels.`],
    function (r) { var a = nz(r, -3, 3), b = nz(r, -3, 3), w = [a + b, a - b]; return num(R`Find the scalars with \(a(1, 1) + b(1, -1) = ` + v(w) + R`\). What is \(a\)?`, a, [R`Slot by slot: \(a + b = ` + w[0] + R`\) and \(a - b = ` + w[1] + R`\).`, R`Add the two equations: \(2a = ` + (2 * a) + R`\), so \(a = ` + a + R`\) (and \(b = ` + b + R`\)).`]); },
    [1, R`Try it with \(v = (1, 0)\).`],
    mc(R`What does \(2v\) look like next to a nonzero \(v \in \mathbb{R}^2\)?`, R`Same direction, twice as long`, [R`Same length, rotated`, R`Opposite direction`, R`Shifted two units right`], R`Scaling by a positive number stretches. A negative scalar also flips the direction.`),
    [2, R`Try \(c = 0\), \(c = 1\), \(c = 2\) and \(c = -1\), and picture where they land.`],
    mc(R`All the multiples \(cv\) of one nonzero vector \(v \in \mathbb{R}^2\) together form…`, R`a line through the origin`, [R`a line that may miss the origin`, R`the whole plane`, R`a ray (half a line)`], R`\(c = 0\) gives the origin, positive \(c\) one side, negative \(c\) the other.`),
    [1, R`Count the slots of each vector.`],
    tf(R`In \(\mathbb{R}^3\), \((1, 2) + (3, 4, 5)\) makes sense.`, false, R`You can only add vectors with the same number of slots. \((1,2)\) lives in \(\mathbb{R}^2\).`)
  ]);

  function sys2(r) { var x = nz(r, -4, 4), y = nz(r, -4, 4), a, b, c, d; do { a = nz(r, 1, 4); b = nz(r, -4, 4); c = nz(r, -4, 4); d = nz(r, -4, 4); } while (a * d - b * c === 0); return { x: x, y: y, a: a, b: b, c: c, d: d, e: a * x + b * y, f: c * x + d * y }; }
  drill("systems", "Solving linear systems", 100, [
    [2, R`Multiply the equations so one unknown has opposite coefficients, then add them. It cancels.`],
    function (r) { var s = sys2(r), w = pick(r, ["x", "y"]); return num(R`Solve \[\begin{aligned} ` + lin([s.a, s.b], ["x", "y"]) + " &= " + s.e + R` \\ ` + lin([s.c, s.d], ["x", "y"]) + " &= " + s.f + R`\end{aligned}\] What is \(` + w + R`\)?`, s[w], [R`Combine the equations so one unknown cancels, solve for the other, then substitute back.`, R`\(x = ` + s.x + R`,\ y = ` + s.y + R`\). Check it in both equations: \(` + s.a + R`\cdot` + par(s.x) + " + " + par(s.b) + R`\cdot` + par(s.y) + " = " + s.e + R`\).`]); },
    [1, R`The last row gives \(z\) at once. Put it in the middle row for \(y\), then both in the top row for \(x\).`],
    function (r) { var z = nz(r, -3, 3), y = nz(r, -3, 3), x = nz(r, -3, 3), a = nz(r, -3, 3), b = nz(r, -3, 3), c = nz(r, -3, 3), d = nz(r, 2, 4); return num(R`This system is already triangular. Solve from the bottom up: \[\begin{aligned} ` + lin([1, a, b], ["x", "y", "z"]) + " &= " + (x + a * y + b * z) + R` \\ ` + lin([1, c], ["y", "z"]) + " &= " + (y + c * z) + R` \\ ` + d + "z &= " + (d * z) + R`\end{aligned}\] What is \(x\)?`, x, [R`Bottom row: \(z = ` + z + R`\). Middle: \(y = ` + y + R`\). Top: \(x = ` + x + R`\).`]); },
    [2, R`The second left side is a multiple of the first. Is the second right side the same multiple?`],
    function (r) { var a = nz(r, 1, 3), b = nz(r, -3, 3), k = nz(r, 2, 4), c = nz(r, -5, 5), same = r() < 0.5, e = k * c + (same ? 0 : nz(r, 1, 3)); return choice(r, R`How many solutions does this have? \[\begin{aligned} ` + lin([a, b], ["x", "y"]) + " &= " + c + R` \\ ` + lin([k * a, k * b], ["x", "y"]) + " &= " + e + R`\end{aligned}\]`, same ? "Infinitely many" : "None", ["Exactly one", "Exactly two", same ? "None" : "Infinitely many"], [R`The second left side is \(` + k + R`\) times the first. So compare right sides: \(` + k + R`\cdot` + par(c) + " = " + (k * c) + R`\), and the second equation says \(` + e + R`\).`, same ? "They agree, so the second equation repeats the first: a whole line of solutions." : R`They disagree, so the system asks for \(0 = ` + (e - k * c) + R`\): no solutions.`]); },
    [1, R`Put 0 in for every unknown. Does each equation hold?`],
    mc(R`A homogeneous system (every right side is 0) always has…`, R`at least the solution where every unknown is 0`, [R`exactly one solution`, R`infinitely many solutions`, R`no solutions`], R`Zeros always work. The interesting question, all term long, is whether anything else does.`),
    [3, R`Each equation can pin down at most one unknown. How many are left over?`],
    mc(R`A homogeneous system has 3 equations and 5 unknowns. What must be true?`, R`It has a nonzero solution`, [R`Its only solution is zero`, R`It has no solutions`, R`It has exactly two solutions`], R`Three equations can pin down at most 3 of the 5 unknowns, so at least 2 are free. Lesson "Null space and range" turns this into a one-line proof.`),
    [1, R`A safe move can be undone. Which of these cannot?`],
    mc(R`Which move can change the solutions of a system?`, R`Multiplying an equation by 0`, [R`Swapping two equations`, R`Adding 3 times one equation to another`, R`Multiplying an equation by 5`], R`The other three can be undone, so they lose nothing. Multiplying by 0 throws an equation away.`)
  ]);

  drill("proof", "What counts as a proof", 50, [
    [1, R`"Every" is a strong claim. How many failures does it take to break it?`],
    mc(R`You want to <b>disprove</b> "every subset of \(\mathbb{R}^2\) containing 0 is closed under addition". What is enough?`, R`One specific subset where it fails`, [R`Several examples where it holds`, R`A proof that it fails for every subset`, R`One example where it holds`], R`"Every" is destroyed by one counterexample. Try \(\{(0,0),(1,0)\}\): \((1,0)+(1,0) = (2,0)\) is not in it.`),
    [1, R`The proof has to cover every \(v\), so the one you start with cannot be special.`],
    mc(R`You want to <b>prove</b> "for all \(v \in V\), …". How does the proof start?`, R`"Let \(v\) be an arbitrary element of \(V\)."`, [R`"For example, let \(v = (1, 2)\)."`, R`"Suppose there is a \(v\) in \(V\) where it fails" and stop there`, R`"Assume the statement is true for all \(v\)."`], R`An arbitrary \(v\), with nothing assumed but membership, stands for all of them. One example proves nothing about the rest.`),
    [2, R`Swap the two parts and negate both.`],
    mc(R`What is the <b>contrapositive</b> of "if \(P\) then \(Q\)"?`, R`If not \(Q\), then not \(P\)`, [R`If \(Q\), then \(P\)`, R`If not \(P\), then not \(Q\)`, R`\(P\) and not \(Q\)`], R`The contrapositive says the same thing as the original, so you may prove whichever is easier. "If \(Q\) then \(P\)" is the converse, a different claim.`),
    [1, R`"If and only if" is two claims in one. What are they?`],
    mc(R`To prove "\(P\) if and only if \(Q\)" you must show…`, R`\(P\) implies \(Q\), and \(Q\) implies \(P\)`, [R`only \(P\) implies \(Q\)`, R`\(P\) and \(Q\) are both true`, R`not \(P\) implies \(Q\)`], R`Two proofs. Label them \((\Rightarrow)\) and \((\Leftarrow)\).`),
    [2, R`You assume the claim is false. When exactly is "if \(P\) then \(Q\)" false?`],
    mc(R`Proof by contradiction of "if \(P\) then \(Q\)" begins by assuming…`, R`\(P\) is true and \(Q\) is false`, [R`\(P\) is false`, R`\(Q\) is true`, R`\(P\) and \(Q\) are both false`], R`Then you derive something impossible, so that combination cannot happen.`),
    [2, R`Suppose there were two of them. What would you want to be true?`],
    mc(R`How do you prove there is <b>only one</b> object with some property?`, R`Take two objects with the property and show they are equal`, [R`Find one and stop`, R`Try many others and see that they fail`, R`Show that no object has it`], R`"Suppose \(a\) and \(b\) both work… so \(a = b\)." You will see this for the zero vector, additive inverses, inverse maps and more.`),
    [3, R`Look at the first thing the proof assumes, and compare it with the claim.`],
    mc(R`What is wrong? <i>"Claim: if \(n^2\) is even then \(n\) is even. Proof: let \(n = 2k\). Then \(n^2 = 4k^2\), which is even."</i>`, R`It proves the converse`, [R`Nothing, it is correct`, R`\(4k^2\) is not always even`, R`It should use \(n = 2k + 1\) and conclude \(n^2\) is even`], R`It assumes \(n\) is even, which was the goal. A correct route: show \(n\) odd makes \(n^2\) odd (the contrapositive).`),
    [3, R`Compare the first line of the proof with the thing being proved.`],
    mc(R`What is wrong? <i>"Claim: \(0v = 0\). Proof: \(0v = 0\), so \(0v + 0v = 0 + 0v\), so \(0v = 0\)."</i>`, R`The first step assumes the claim`, [R`Nothing, it is correct`, R`You cannot add \(0v\) to both sides`, R`It only works for \(v = 0\)`], R`Circular. Start from something known: \(0v = (0+0)v = 0v + 0v\), then subtract \(0v\) from both sides.`),
    [1, R`Try "if it is a square, then it is a rectangle" both ways.`],
    tf(R`If "\(P\) implies \(Q\)" is true, then "\(Q\) implies \(P\)" is true.`, false, R`"If it is a square then it is a rectangle" is true; the converse is not. Using a theorem backwards is the most common proof error.`)
  ]);

  drill("functions", "Injective and surjective", 50, [
    [1, R`Injective is about two inputs that share an output.`],
    mc(R`\(f\) is <b>injective</b> means…`, R`\(f(x) = f(y)\) implies \(x = y\)`, [R`\(x = y\) implies \(f(x) = f(y)\)`, R`every element of the codomain is hit`, R`\(f(x) = 0\) only when \(x = 0\)`], R`Different inputs give different outputs. The second option is true of every function, so it says nothing.`),
    [1, R`Surjective is about the targets: is every element of \(Y\) hit?`],
    mc(R`\(f : X \to Y\) is <b>surjective</b> means…`, R`for every \(y \in Y\) there is an \(x \in X\) with \(f(x) = y\)`, [R`for every \(x \in X\) there is a \(y \in Y\) with \(f(x) = y\)`, R`different inputs give different outputs`, R`\(X\) and \(Y\) have the same size`], R`Every target is hit. The second option is again true of every function.`),
    [2, R`Ask two questions. Do two inputs share an output? Is every real number an output?`],
    mc(R`\(f : \mathbb{R} \to \mathbb{R}\), \(f(x) = x^2\). It is…`, "neither injective nor surjective", ["injective only", "surjective only", "both"], R`\(f(1) = f(-1)\), so not injective; nothing maps to \(-1\), so not surjective.`),
    [2, R`Take any \(y\) and solve \(y = f(x)\) for \(x\). How many answers are there?`],
    function (r) { var a = nz(r, 2, 5), b = nz(r, -5, 5); return choice(r, R`\(f : \mathbb{R} \to \mathbb{R}\), \(f(x) = ` + lin([a], ["x"]) + (b < 0 ? " - " + (-b) : " + " + b) + R`\). It is…`, "both injective and surjective", ["injective only", "surjective only", "neither"], R`Solve \(y = f(x)\): \(x = (y ` + (b < 0 ? "+ " + (-b) : "- " + b) + ")/" + a + R`\). There is always exactly one answer.`); },
    [2, R`Is every real number hit? Do two different pairs give the same output?`],
    mc(R`\(f : \mathbb{R}^2 \to \mathbb{R}\), \(f(x, y) = x\). It is…`, "surjective only", ["injective only", "both", "neither"], R`Every real \(x\) is hit, by \((x, 0)\). But \(f(1, 0) = f(1, 5)\).`),
    [2, R`Can two inputs give the same pair? Is a pair like \((0, 1)\) ever hit?`],
    mc(R`\(f : \mathbb{R} \to \mathbb{R}^2\), \(f(x) = (x, 0)\). It is…`, "injective only", ["surjective only", "both", "neither"], R`If \((x,0) = (y,0)\) then \(x = y\). Nothing maps to \((0, 1)\).`),
    [1, R`Start with the map next to the input: \(f\) first, then \(g\) of the result.`],
    function (r) { var a = ri(r, 2, 4), b = ri(r, 1, 5), x = ri(r, 1, 4); return num(R`\(f(x) = ` + a + R`x\) and \(g(x) = x + ` + b + R`\). What is \((g \circ f)(` + x + R`)\)?`, a * x + b, R`The map written next to the input goes first: \(f(` + x + ") = " + (a * x) + R`\), then \(g\) of that is \(` + (a * x + b) + R`\).`); },
    [1, R`To go backwards from \(y\) you need an \(x\) that exists, and only one of them.`],
    mc(R`A function has an inverse exactly when it is…`, "injective and surjective", ["injective", "surjective", "never zero"], R`Surjective so every \(y\) comes from somewhere, injective so there is no doubt where.`)
  ]);

  drill("complex", "Complex arithmetic", 60, [
    [2, R`Multiply all four pairs, then replace \(i^2\) by \(-1\).`],
    function (r) { var a = nz(r, -4, 4), b = nz(r, -4, 4), c = nz(r, -4, 4), d = nz(r, -4, 4), im = r() < 0.5; return num(R`Compute \((` + cx(a, b) + ")(" + cx(c, d) + R`)\). What is its ` + (im ? "imaginary" : "real") + R` part?`, im ? a * d + b * c : a * c - b * d, [R`Multiply out and use \(i^2 = -1\).`, R`The product is \(` + cx(a * c - b * d, a * d + b * c) + R`\).`]); },
    [1, R`Only the imaginary part changes.`],
    function (r) { var a = nz(r, -5, 5), b = nz(r, -5, 5); return choice(r, R`What is the conjugate \(\overline{` + cx(a, b) + R`}\)?`, m(cx(a, -b)), [m(cx(-a, b)), m(cx(-a, -b)), m(cx(a, b))], R`Flip the sign of the imaginary part only.`); },
    [1, R`\(|a + bi| = \sqrt{a^2 + b^2}\), as in Pythagoras.`],
    function (r) { var t = pick(r, [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]), a = t[0] * pick(r, [1, -1]), b = t[1] * pick(r, [1, -1]); return num(R`What is \(|` + cx(a, b) + R`|\)?`, t[2], R`\(\sqrt{` + par(a) + "^2 + " + par(b) + R`^2} = ` + t[2] + R`\).`); },
    [2, R`\((a + bi)(a - bi)\): the cross terms cancel.`],
    function (r) { var a = nz(r, -4, 4), b = nz(r, -4, 4); return num(R`Let \(z = ` + cx(a, b) + R`\). What is \(z\overline{z}\)?`, a * a + b * b, R`\(z\overline z = a^2 + b^2 = |z|^2\), always real and never negative. Chapter 6 depends on this.`); },
    [1, R`Set \(a + bi = a - bi\). What does that say about \(b\)?`],
    mc(R`Which numbers are equal to their own conjugate?`, "Exactly the real numbers", ["Exactly the imaginary numbers", "Only 0", "All complex numbers"], R`\(a + bi = a - bi\) forces \(b = 0\). In Chapter 7 "self-adjoint" plays this role for operators.`),
    [3, R`Think of \(x^2 + 1 = 0\). Which numbers let you solve it?`],
    mc(R`Why does the book bother with \(\mathbb{C}\)?`, R`Every nonconstant polynomial has a root in \(\mathbb{C}\), which gives operators eigenvalues`, [R`Complex numbers are easier to add`, R`Real vector spaces are not vector spaces`, R`\(\mathbb{R}^n\) only works for small \(n\)`], R`\(x^2 + 1\) has no real root. Over \(\mathbb{C}\) it has two. That one fact makes Chapters 5 and 7 work.`)
  ]);
  function cx(a, b) { if (!b) return String(a); var bi = (Math.abs(b) === 1 ? "" : Math.abs(b)) + "i"; if (!a) return (b < 0 ? "-" : "") + bi; return a + (b < 0 ? " - " : " + ") + bi; }

  /* ================= stage 1: vector spaces ================= */
  drill("vs", "Is it a vector space?", 50, [
    [1, R`Think of what you can do in \(\mathbb{R}^n\) and with polynomials alike.`],
    mc(R`A vector space is a set \(V\) with…`, R`an addition and a scalar multiplication that obey a short list of rules`, [R`arrows that have length and direction`, R`a multiplication of vectors by vectors`, R`a finite list of coordinates`], R`"Vector" just means "element of a vector space". Arrows are one example, polynomials are another.`),
    [1, R`It is the one you can add to any polynomial without changing it.`],
    mc(R`In the space of polynomials, what is the zero vector?`, R`The polynomial that is 0 everywhere`, [R`The number 1`, R`The polynomial \(x\)`, R`There is none`], R`Adding it changes nothing, which is the zero vector's only job.`),
    [1, R`The result must be a function too: say what it does to each input \(x\).`],
    mc(R`\(f\) and \(g\) are functions \(\mathbb{R} \to \mathbb{R}\). What is \(f + g\)?`, R`The function whose value at \(x\) is \(f(x) + g(x)\)`, [R`The function \(f(g(x))\)`, R`The function \(f(x)g(x)\)`, R`A number`], R`Add the outputs at each input. \(\mathbb{R}^n\) is the same idea: slot by slot.`),
    [2, R`For each set, try adding two members. Does the sum stay inside?`],
    mc(R`Which set, with the usual operations, is <b>not</b> a real vector space?`, R`Polynomials of degree exactly 2`, [R`All polynomials`, R`Polynomials of degree at most 2, together with 0`, R`\(\mathbb{R}^5\)`], R`\((x^2 + x) + (-x^2) = x\) has degree 1, so "exactly 2" is not closed under addition. It does not contain 0 either.`),
    [2, R`Which statement checks the conditions: sums, multiples and zero?`],
    mc(R`Solutions of \(y'' + y = 0\) form a vector space. Why?`, R`If \(y\) and \(z\) are solutions, so are \(y + z\) and \(cy\), and \(0\) is a solution`, [R`There are finitely many solutions`, R`Every function is a solution`, R`Because \(\sin\) and \(\cos\) are perpendicular`], R`\((y+z)'' + (y + z) = (y'' + y) + (z'' + z) = 0 + 0\). Same for multiples.`),
    [2, R`It is the step where a sum multiplied by \(v\) is split in two.`],
    mc(R`Which step uses the <b>distributive</b> property? \(0v = (0 + 0)v = 0v + 0v\)`, R`\((0 + 0)v = 0v + 0v\)`, [R`\(0v = (0+0)v\)`, "Both", "Neither"], R`\((a + b)v = av + bv\). The first equality is only \(0 = 0 + 0\) for numbers.`),
    [2, R`Ask of each zero: is it a number or a vector?`],
    tf(R`In \(0v = 0\), the two zeros are the same object.`, false, R`On the left, 0 is a number. On the right, 0 is a vector. Ask what kind of thing each symbol is every time you read a line.`),
    [1, R`Which element must every vector space contain?`],
    tf(R`The empty set is a vector space.`, false, R`A vector space must contain a zero vector.`),
    [3, R`Suppose \(a\) is not 0 and multiply both sides by \(1/a\).`],
    mc(R`If \(av = 0\) with \(a \in \mathbb{F}\), \(v \in V\), then…`, R`\(a = 0\) or \(v = 0\)`, [R`\(v = 0\)`, R`\(a = 0\)`, R`\(a = 0\) and \(v = 0\)`], R`If \(a \ne 0\), multiply by \(1/a\): \(v = \tfrac1a (av) = 0\).`)
  ]);

  drill("sub", "Subspace test", 60, [
    [1, R`Put in \((0, 0, 0)\) first. Does it satisfy the equation?`],
    function (r) { var a = nz(r, -4, 4), b = nz(r, -4, 4), c = pick(r, [0, nz(r, 1, 5)]); return choice(r, R`Is \(\{(x, y, z) \in \mathbb{R}^3 : ` + lin([1, a, b], ["x", "y", "z"]) + " = " + c + R`\}\) a subspace of \(\mathbb{R}^3\)?`, c === 0 ? "Yes" : "No, it does not contain 0", [c === 0 ? "No, it does not contain 0" : "Yes", "No, it contains 0 but is not closed under addition"], c === 0 ? R`\(0\) passes the test. If two vectors each give 0, their sum gives \(0 + 0 = 0\) and a multiple gives \(c \cdot 0 = 0\).` : R`Plug in \((0,0,0)\): the left side is 0, not \(` + c + R`\). Checking 0 first is the fastest way to say no.`); },
    [1, R`Rule out any set that misses \((0,0)\). For the others, try the sum of two members, or \(-1\) times one.`],
    mc(R`Which is a subspace of \(\mathbb{R}^2\)?`, R`\(\{(x, y) : x = 3y\}\)`, [R`\(\{(x, y) : x = 3y + 1\}\)`, R`\(\{(x, y) : xy = 0\}\)`, R`\(\{(x, y) : x \ge 0\}\)`], [R`Lines through the origin pass. \(x = 3y+1\) misses 0.`, R`\(xy = 0\) contains \((1,0)\) and \((0,1)\) but not their sum. \(x \ge 0\) contains \((1,0)\) but not \(-1\cdot(1,0)\).`]),
    [2, R`Take \((1, 0)\) and \((0, 1)\) and add them.`],
    mc(R`\(U = \{(x, y) : xy = 0\}\) (the two axes). Which condition fails?`, "Closed under addition", ["Contains 0", "Closed under scalar multiplication", "None: it is a subspace"], R`\((1,0) + (0,1) = (1,1)\) is not in \(U\). Multiples of a vector on an axis stay on that axis.`),
    [2, R`Take a member and multiply it by \(-1\).`],
    mc(R`\(U = \{(x, y) : x \ge 0,\ y \ge 0\}\). Which condition fails?`, "Closed under scalar multiplication", ["Contains 0", "Closed under addition", "None: it is a subspace"], R`\(-1 \cdot (1, 1) = (-1, -1)\) leaves the quadrant.`),
    [1, R`A subspace has something it must contain and two things you must be able to do without leaving it.`],
    mc(R`What are the three conditions for \(U \subseteq V\) to be a subspace?`, R`\(0 \in U\), closed under addition, closed under scalar multiplication`, [R`\(0 \in U\), closed under addition, and \(U \ne V\)`, R`Nonempty, finite, closed under addition`, R`Contains 1, closed under addition, closed under multiplication of vectors`], R`The other vector space rules are inherited from \(V\) for free.`),
    [2, R`Take two functions in the set and add their values at 3. Is the sum still allowed?`],
    mc(R`Which set of functions \(\mathbb{R} \to \mathbb{R}\) is a subspace?`, R`\(\{f : f(3) = 0\}\)`, [R`\(\{f : f(3) = 1\}\)`, R`\(\{f : f(3) \ge 0\}\)`, R`\(\{f : f(3)^2 = 1\}\)`], R`If \(f(3) = 0\) and \(g(3) = 0\) then \((f+g)(3) = 0\) and \((cf)(3) = 0\).`),
    [2, R`Take \(u\) and \(w\) that are in both. Is \(u + w\) in each of them?`],
    tf(R`The intersection of two subspaces of \(V\) is a subspace of \(V\).`, true, R`If \(u, w\) are in both, then \(u + w\) and \(cu\) are in both, because each subspace is closed.`),
    [2, R`Try the \(x\)-axis and the \(y\)-axis in \(\mathbb{R}^2\).`],
    tf(R`The union of two subspaces of \(V\) is always a subspace of \(V\).`, false, R`The two axes in \(\mathbb{R}^2\). A union works only when one subspace contains the other.`),
    [3, R`To show "closed under addition" you need every pair of elements. What does this proof use?`],
    mc(R`What is wrong? <i>"\(U = \{(x, y) : y = x^2\}\) contains 0. \((1,1) \in U\) and \((0,0) \in U\) and their sum \((1,1)\) is in \(U\). So \(U\) is closed under addition."</i>`, R`It checks one example instead of arbitrary elements`, [R`\((1,1)\) is not in \(U\)`, R`\(0\) is not in \(U\)`, R`Nothing: \(U\) is a subspace`], R`\((1,1) + (1,1) = (2,2)\), and \(2 \ne 2^2\).`)
  ]);

  drill("sum", "Sums of subspaces", 60, [
    [1, R`Pick one vector from each and add. Do that in every possible way.`],
    mc(R`\(U + W\) is…`, R`the set of all \(u + w\) with \(u \in U\) and \(w \in W\)`, [R`the union \(U \cup W\)`, R`the intersection \(U \cap W\)`, R`all pairs \((u, w)\)`], R`It contains the union, and usually much more.`),
    [1, R`Can you write any \((x, y)\) as something on the first axis plus something on the second?`],
    mc(R`\(U\) is the \(x\)-axis and \(W\) is the \(y\)-axis in \(\mathbb{R}^2\). What is \(U + W\)?`, R`All of \(\mathbb{R}^2\)`, ["The two axes", R`\(\{0\}\)`, R`The line \(y = x\)`], R`\((x, y) = (x, 0) + (0, y)\).`),
    [2, R`Which slots can \(U\) fill, and which can \(W\) fill?`],
    mc(R`\(U = \{(x, y, 0)\}\) and \(W = \{(0, y, z)\}\) in \(\mathbb{R}^3\). What is \(U + W\)?`, R`\(\mathbb{R}^3\)`, [R`\(\{(0, y, 0)\}\)`, R`\(\{(x, y, z) : x = z\}\)`, R`\(U \cup W\)`], R`\((a,b,c) = (a,b,0) + (0,0,c)\). \(\{(0,y,0)\}\) is the intersection.`),
    [2, R`To hold every \(u + w\), what must it hold when \(w = 0\)? And when \(u = 0\)?`],
    mc(R`\(U + W\) is the smallest subspace containing…`, R`both \(U\) and \(W\)`, [R`\(U \cap W\)`, "only the zero vector", R`one of \(U\), \(W\)`], R`Any subspace containing both must contain every \(u + w\), because it is closed under addition.`),
    [2, R`Which vector is certain to be in \(W\)?`],
    mc(R`How do you show \(U \subseteq U + W\)?`, R`Write \(u = u + 0\) with \(0 \in W\)`, [R`Write \(u = u + w\) for some nonzero \(w\)`, R`It is not true in general`, R`Use \(U = W\)`], R`The zero vector is in every subspace. This small trick appears constantly.`),
    [1, R`If \(w\) is already in \(U\), where is \(u + w\)?`],
    mc(R`If \(W \subseteq U\), then \(U + W\) is…`, R`\(U\)`, [R`\(W\)`, R`\(V\)`, R`\(\{0\}\)`], R`Every \(u + w\) is already in \(U\).`),
    [1, R`Only \(u\) can supply the first entry, and its two entries are equal. What is left for \(w\)?`],
    function (r) { var a = nz(r, -4, 4), b = nz(r, -4, 4); return num(R`Let \(U = \{(x, x) \}\) and \(W = \{(0, y)\}\) in \(\mathbb{R}^2\). Write \(` + v([a, a + b]) + R` = u + w\). What is the second entry of \(w\)?`, b, [R`\(u\) must supply the first entry, so \(u = ` + v([a, a]) + R`\).`, R`Then \(w = ` + v([a, a + b]) + " - " + v([a, a]) + " = " + v([0, b]) + R`\).`]); },
    [2, R`Try \((1, 1)\) with the two axes.`],
    tf(R`\(U \cup W = U + W\) for all subspaces \(U, W\).`, false, R`\((1,1)\) is in the sum of the two axes but on neither axis.`)
  ]);

  drill("direct", "Is the sum direct?", 60, [
    [1, R`Being direct is about how many ways there are to write a vector as \(u + w\).`],
    mc(R`\(U + W\) is a <b>direct</b> sum when…`, R`each vector in it is \(u + w\) in only one way`, [R`\(U + W = V\)`, R`\(U\) and \(W\) are perpendicular`, R`\(U \cap W = \varnothing\)`], R`Uniqueness is the definition. The intersection can never be empty: 0 is always in it.`),
    [1, R`If a nonzero vector sat in both subspaces, you could move it from one part to the other.`],
    mc(R`For two subspaces, \(U + W\) is direct exactly when…`, R`\(U \cap W = \{0\}\)`, [R`\(U \cap W = \varnothing\)`, R`\(U + W = V\)`, R`\(U \ne W\)`], R`If \(v\) is in both, then \(0 = v + (-v)\) is a second way to write 0 unless \(v = 0\).`),
    [2, R`One vector is enough to test. Which vector is in every subspace?`],
    mc(R`To check that \(V_1 + \cdots + V_m\) is direct, it is enough to check that…`, R`the only way to write 0 is with every piece equal to 0`, [R`each pair satisfies \(V_i \cap V_j = \{0\}\)`, R`the sum is all of \(V\)`, R`every \(V_i\) is nonzero`], R`One vector, 0, settles uniqueness for all of them. Pairwise intersections are not enough for three or more.`),
    [3, R`Try three different lines through 0 in the plane.`],
    tf(R`If \(V_1 \cap V_2 = V_1 \cap V_3 = V_2 \cap V_3 = \{0\}\), then \(V_1 + V_2 + V_3\) is direct.`, false, R`Take three different lines through 0 in \(\mathbb{R}^2\), along \((1,0)\), \((0,1)\), \((1,1)\). Then \((1,0) + (0,1) - (1,1) = 0\).`),
    [1, R`Look for a nonzero vector that is in both.`],
    mc(R`\(U = \{(x, y, 0)\}\), \(W = \{(0, y, z)\}\) in \(\mathbb{R}^3\). Is \(U + W\) direct?`, R`No: both contain \((0, 1, 0)\)`, [R`Yes: the sum is \(\mathbb{R}^3\)`, R`Yes: \(U \ne W\)`, R`No: the sum is not \(\mathbb{R}^3\)`], R`Being everything and being direct are separate questions.`),
    [2, R`You need a line through 0 that is not \(U\) itself.`],
    function (r) { var a = nz(r, -4, 4); return choice(r, R`\(U = \{(x, y) : y = ` + lin([a], ["x"]) + R`\}\). Which \(W\) gives \(\mathbb{R}^2 = U \oplus W\)?`, R`\(\{(0, y)\}\)`, [R`\(\{0\}\)`, R`\(\mathbb{R}^2\)`, R`\(\{(x, y) : ` + lin([2 * a], ["x"]) + R` = 2y\}\)`], R`Another line through 0 works: together they fill the plane and meet only at 0. The last option is \(U\) itself in disguise, \(\{0\}\) adds nothing and \(\mathbb{R}^2\) overlaps \(U\).`); },
    [3, R`Suppose \(f(-x) = f(x)\) and also \(f(-x) = -f(x)\). What is \(f(x)\)?`],
    mc(R`Even functions and odd functions \(\mathbb{R} \to \mathbb{R}\): is their sum direct?`, R`Yes: a function both even and odd is 0`, [R`No: \(f(x) = x\) is both`, R`No: the sum is not everything`, R`Yes: they have no function in common`], R`If \(f(-x) = f(x)\) and \(f(-x) = -f(x)\) then \(f(x) = 0\). They do share one function, the zero function.`),
    [3, R`Take \(U\) as the \(x\)-axis in the plane. How many different lines complete it?`],
    tf(R`\(U \oplus W = U \oplus X\) implies \(W = X\).`, false, R`In \(\mathbb{R}^2\) with \(U\) the \(x\)-axis, \(W\) can be any other line through 0. You cannot cancel subspaces.`)
  ]);

  /* ================= stage 2: finite-dimensional ================= */
  drill("span", "Is it in the span?", 90, [
    [2, R`The first two slots tell you the two scalars. Use them on the third slot.`],
    function (r) { var a = nz(r, -3, 3), b = nz(r, -3, 3), x = [1, 0, ri(r, 1, 3)], y = [0, 1, nz(r, -3, 3)], w = add(scl(a, x), scl(b, y)), t = w[2]; return num(R`For which \(t\) is \(` + "(" + w[0] + ", " + w[1] + ", t)" + R`\) in \(\operatorname{span}(` + v(x) + ", " + v(y) + R`)\)?`, t, [R`The first two slots force the scalars: \(` + a + R`\) and \(` + b + R`\).`, R`Then the third slot must be \(` + a + R`\cdot` + par(x[2]) + " + " + par(b) + R`\cdot` + par(y[2]) + " = " + t + R`\).`]); },
    [1, R`Which number turns the first entry of one vector into the first entry of the other? Does it work for the second entry too?`],
    function (r) { var c = nz(r, 2, 4), x = [nz(r, 1, 3), nz(r, -3, 3)], inn = r() < 0.5, w = inn ? scl(c, x) : add(scl(c, x), [0, 1]); return choice(r, R`Is \(` + v(w) + R`\) in \(\operatorname{span}(` + v(x) + R`)\)?`, inn ? "Yes" : "No", [inn ? "No" : "Yes"], R`The span of one vector is its multiples. The first slot forces the scalar \(` + c + R`\), giving \(` + v(scl(c, x)) + R`\)` + (inn ? ", which matches." : ", which does not match.")); },
    [1, R`"Span" means everything you can build by scaling the vectors and adding.`],
    mc(R`\(\operatorname{span}(v_1, \dots, v_m)\) is…`, R`the set of all linear combinations of \(v_1, \dots, v_m\)`, [R`the list \(v_1, \dots, v_m\)`, R`the number of vectors in the list`, R`the sum \(v_1 + \cdots + v_m\)`], R`A list is finite; its span is a whole subspace, usually infinite.`),
    [2, R`A span is always a subspace. Which is the smallest one?`],
    mc(R`What is the span of the empty list?`, R`\(\{0\}\)`, [R`\(\varnothing\)`, R`\(V\)`, "Undefined"], R`By convention, so that every span is a subspace.`),
    [1, R`Spanning means the vectors reach everything. It says nothing about how many ways.`],
    mc(R`"\(v_1, \dots, v_m\) spans \(V\)" means…`, R`every vector in \(V\) is a linear combination of them`, [R`each is a multiple of the others`, R`no vector in \(V\) is a combination of them`, R`each \(v \in V\) is a combination in exactly one way`], R`The last option adds uniqueness, which makes it a basis.`),
    [2, R`The word "finite" describes a list of vectors, not the space.`],
    mc(R`\(V\) is <b>finite-dimensional</b> when…`, "some finite list spans it", ["it has finitely many vectors", R`it is \(\mathbb{F}^n\)`, "every list in it is finite"], R`\(\mathbb{R}^2\) has infinitely many vectors but two of them span it.`),
    [3, R`Take any finite list of polynomials and look at the highest degree in it.`],
    mc(R`Why is \(\mathcal P(\mathbb{F})\), all polynomials, not finite-dimensional?`, R`A finite list has a highest degree \(m\), so \(z^{m+1}\) is not in its span`, [R`It has infinitely many elements`, R`It has no zero vector`, R`Polynomials cannot be added`], R`Having infinitely many elements is not the reason: so does \(\mathbb{R}\).`),
    [1, R`You are free to use the coefficient 0 on \(w\).`],
    tf(R`If \(v_1, v_2, v_3\) spans \(V\), then so does \(v_1, v_2, v_3, w\) for any \(w \in V\).`, true, R`Use coefficient 0 on \(w\). Adding vectors never shrinks a span.`),
    [2, R`Can you build \(v_1\) out of \(v_1 - v_2\) and \(v_2\)?`],
    tf(R`If \(v_1, v_2\) spans \(V\), then so does \(v_1 - v_2,\ v_2\).`, true, R`\(v_1 = (v_1 - v_2) + v_2\), so the new list can build both old vectors, hence everything they build.`)
  ]);

  drill("indep", "Independent or not?", 90, [
    [2, R`The list is dependent when the third is \(a\) times the first plus \(b\) times the second. Slots 1 and 2 give \(a\) and \(b\).`],
    function (r) { var a = nz(r, -3, 3), b = nz(r, -3, 3), x = [1, ri(r, 0, 2), nz(r, -2, 3)], y = [0, 1, nz(r, -3, 3)], w = add(scl(a, x), scl(b, y)); return num(R`For which \(t\) is the list \(` + v(x) + R`,\ ` + v(y) + R`,\ (` + w[0] + ", " + w[1] + R`, t)\) linearly <b>dependent</b>?`, w[2], [R`The first two are independent, so the list is dependent exactly when the third is \(a\) times the first plus \(b\) times the second.`, R`Slot 1 gives \(a = ` + a + R`\). Slot 2 gives \(b = ` + b + R`\). Slot 3 gives \(t = ` + w[2] + R`\).`]); },
    [1, R`With two vectors, only ask: is one a multiple of the other?`],
    function (r) { var x = [nz(r, 1, 3), nz(r, -3, 3)], dep = r() < 0.5, c = nz(r, 2, 3), y = dep ? scl(-c, x) : [x[0], x[1] + nz(r, 1, 3)]; return choice(r, R`Is the list \(` + v(x) + R`,\ ` + v(y) + R`\) linearly independent?`, dep ? "No" : "Yes", [dep ? "Yes" : "No"], dep ? R`The second is \(` + (-c) + R`\) times the first. For two vectors, dependent means one is a multiple of the other.` : R`Neither is a multiple of the other, so the only combination giving 0 has both scalars 0.`); },
    [2, R`Read the direction carefully. Which way round says something that is not true of every list?`],
    mc(R`\(v_1, \dots, v_m\) is linearly independent means…`, R`\(a_1v_1 + \cdots + a_mv_m = 0\) forces \(a_1 = \cdots = a_m = 0\)`, [R`if \(a_1 = \cdots = a_m = 0\) then \(a_1v_1 + \cdots + a_mv_m = 0\)`, R`none of the vectors is 0`, R`no two of the vectors are equal`], R`The second option is true for every list, so it says nothing. The direction of "forces" is the whole definition.`),
    [2, R`The proof assumes a combination equals 0, then shows what that forces.`],
    mc(R`How does a proof that \(v_1, v_2, v_3\) is independent begin?`, R`"Suppose \(a_1v_1 + a_2v_2 + a_3v_3 = 0\)."`, [R`"Suppose \(a_1 = a_2 = a_3 = 0\)."`, R`"Suppose \(v_1, v_2, v_3\) are not 0."`, R`"Let \(v = a_1v_1 + a_2v_2 + a_3v_3\)."`], R`Then use what you know to show every scalar is 0. Memorise this opening line.`),
    [1, R`Put the scalar 1 in front of the 0 vector and 0 in front of the others.`],
    tf(R`Any list containing the vector 0 is linearly dependent.`, true, R`Put 1 in front of the 0 and 0 in front of the rest: not all scalars are 0, and the sum is 0.`),
    [2, R`Try \((1, 0)\), \((0, 1)\) and \((1, 1)\).`],
    tf(R`If no vector in a list is a multiple of another one in the list, the list is independent.`, false, R`\((1,0), (0,1), (1,1)\): no two are parallel, but the third is the sum of the first two.`),
    [1, R`Compare the number of vectors with the dimension of the space.`],
    function (r) { var n = ri(r, 2, 5), k = n + ri(r, 1, 2); return choice(r, R`You have a list of ` + k + R` vectors in \(\mathbb{F}^{` + n + R`}\). It is…`, "always dependent", ["always independent", "always spanning", "impossible to say anything about"], R`\(\mathbb{F}^{` + n + R`}\) is spanned by ` + n + R` vectors, and an independent list is never longer than a spanning list.`); },
    [3, R`In a dependent list, at least one vector is redundant. What happens to the span without it?`],
    mc(R`The linear dependence lemma: if \(v_1, \dots, v_m\) is dependent, then some \(v_k\)…`, R`is in the span of the ones before it, and removing it leaves the span unchanged`, [R`equals 0`, R`is a multiple of \(v_{k-1}\)`, R`can be removed, and the rest is then independent`], R`After removing one, the rest may still be dependent. Repeat until it is not.`),
    [3, R`Adding \(w\) causes trouble when the list can already build it.`],
    mc(R`\(v_1, \dots, v_m\) is independent and \(w \in V\). When is \(v_1, \dots, v_m, w\) independent?`, R`Exactly when \(w \notin \operatorname{span}(v_1, \dots, v_m)\)`, [R`Always`, R`Exactly when \(w \ne 0\)`, R`Exactly when \(w\) is not one of the \(v_k\)`], R`This is how bases are built: keep adding a vector outside the current span.`)
  ]);

  drill("basis", "Is it a basis?", 70, [
    [1, R`A basis has enough vectors to reach everything, and none to spare.`],
    mc(R`A basis of \(V\) is a list that…`, R`is linearly independent and spans \(V\)`, [R`spans \(V\)`, R`is linearly independent`, R`contains every vector of \(V\)`], R`Spanning gives at least one way to write each vector. Independence gives at most one.`),
    [1, R`Spanning says there is a way. What does independence add?`],
    mc(R`\(v_1, \dots, v_n\) is a basis of \(V\) exactly when every \(v \in V\) can be written \(a_1v_1 + \cdots + a_nv_n\)…`, R`in exactly one way`, [R`in at least one way`, R`with all \(a_k \ne 0\)`, R`in infinitely many ways`], R`The scalars are then the coordinates of \(v\). That is what lets us use columns of numbers later.`),
    [1, R`In \(\mathbb{R}^2\) you need exactly two vectors, and neither may be a multiple of the other.`],
    mc(R`Which is a basis of \(\mathbb{R}^2\)?`, R`\((1, 2),\ (3, 5)\)`, [R`\((1, 2),\ (2, 4)\)`, R`\((1, 2)\)`, R`\((1, 2),\ (3, 5),\ (0, 1)\)`], R`Two vectors, neither a multiple of the other. The others are dependent, too short, and too long.`),
    [1, R`You need one polynomial per power, starting with the constants.`],
    mc(R`What is the standard basis of \(\mathcal P_3(\mathbb{F})\)?`, R`\(1, z, z^2, z^3\)`, [R`\(z, z^2, z^3\)`, R`\(z^3\)`, R`\((1,0,0), (0,1,0), (0,0,1)\)`], R`Four polynomials: the constant counts.`),
    [2, R`The list already reaches everything. What is there too much of?`],
    mc(R`You have a list that spans \(V\) but is dependent. How do you get a basis?`, R`Remove vectors that are in the span of earlier ones`, [R`Add more vectors`, R`Multiply every vector by 0`, R`You cannot`], R`Every spanning list contains a basis.`),
    [2, R`The list has nothing to spare. What is missing?`],
    mc(R`You have an independent list that does not span \(V\) (finite-dimensional). How do you get a basis?`, R`Add vectors outside the current span until it spans`, [R`Remove vectors`, R`Swap in the standard basis`, R`You cannot`], R`Every independent list extends to a basis.`),
    [1, R`The first slot gives \(a\) on its own. Then use the second slot.`],
    function (r) { var a = nz(r, -3, 3), b = nz(r, -3, 3), w = add(scl(a, [1, 1]), scl(b, [0, 1])); return num(R`\((1,1), (0,1)\) is a basis of \(\mathbb{R}^2\). Write \(` + v(w) + R` = a(1,1) + b(0,1)\). What is \(b\)?`, b, R`Slot 1: \(a = ` + a + R`\). Slot 2: \(a + b = ` + w[1] + R`\), so \(b = ` + b + R`\).`); },
    [3, R`\(y\) and \(z\) are free. Set \(y = 1, z = 0\) to get one vector, then \(y = 0, z = 1\).`],
    function (r) { var a = nz(r, -4, 4), b = nz(r, -4, 4); return choice(r, R`Find a basis of \(U = \{(x, y, z) \in \mathbb{R}^3 : x = ` + lin([a, b], ["y", "z"]) + R`\}\).`, m(v([a, 1, 0]) + ",\\ " + v([b, 0, 1])), [m("(1, 0, 0),\\ (0, 1, 0)"), m(v([a, 1, 0])), m(v([1, a, b]))], [R`Free variables: \(y\) and \(z\). Write \((` + lin([a, b], ["y", "z"]) + R`, y, z) = y` + v([a, 1, 0]) + " + z" + v([b, 0, 1]) + R`\).`, "One basis vector per free variable. Set one free variable to 1 and the others to 0."]); },
    [2, R`Can you replace \((1, 0)\) with another vector and still have a basis?`],
    tf(R`A vector space has only one basis.`, false, R`\((1,0),(0,1)\) and \((1,1),(0,1)\) are both bases of \(\mathbb{R}^2\). What every basis shares is its length.`)
  ]);

  drill("dim", "Dimension counts", 80, [
    [2, R`Start with the number of slots and take away one for each separate condition.`],
    function (r) { var n = ri(r, 3, 7), k = ri(r, 1, 2); return num(k === 1 ? R`What is the dimension of \(\{x \in \mathbb{R}^{` + n + R`} : x_1 + x_2 + \cdots + x_{` + n + R`} = 0\}\)?` : R`What is the dimension of \(\{x \in \mathbb{R}^{` + n + R`} : x_1 = x_2 \text{ and } x_3 = 0\}\)?`, n - k, R`Start with \(` + n + R`\) and lose one for each independent condition. There ` + (k === 1 ? "is 1" : "are 2") + R`, so \(` + n + " - " + k + " = " + (n - k) + R`\). Free variables tell the same story.`); },
    [1, R`Count the basis \(1, z, z^2, \dots\), and do not forget the constant 1.`],
    function (r) { var n = ri(r, 2, 8); return num(R`What is \(\dim \mathcal P_{` + n + R`}(\mathbb{F})\)?`, n + 1, R`Basis \(1, z, \dots, z^{` + n + R`}\): count from 0, so \(` + (n + 1) + R`\).`); },
    [1, R`Add the two dimensions, then take away the overlap, which was counted twice.`],
    function (r) { var u = ri(r, 3, 5), w = ri(r, 3, 5), k = ri(r, 0, 2); return num(R`\(\dim U = ` + u + R`\), \(\dim W = ` + w + R`\), \(\dim(U \cap W) = ` + k + R`\). What is \(\dim(U + W)\)?`, u + w - k, R`\(\dim(U + W) = \dim U + \dim W - \dim(U \cap W) = ` + u + " + " + w + " - " + k + R`\). The overlap would be counted twice.`); },
    [3, R`\(\dim(U \cap W) = \dim U + \dim W - \dim(U + W)\). How large can \(\dim(U + W)\) be?`],
    function (r) { var n = ri(r, 5, 9), u = ri(r, Math.ceil(n / 2) + 1, n - 1), w = ri(r, Math.ceil(n / 2) + 1, n - 1); return num(R`\(U\) and \(W\) are subspaces of \(\mathbb{R}^{` + n + R`}\) with \(\dim U = ` + u + R`\) and \(\dim W = ` + w + R`\). What is the <b>smallest</b> possible \(\dim(U \cap W)\)?`, u + w - n, R`\(\dim(U \cap W) = ` + u + " + " + w + R` - \dim(U + W)\), and \(\dim(U + W) \le ` + n + R`\). So it is at least \(` + (u + w - n) + R`\).`); },
    [3, R`The first two are not multiples of each other. Can you build the third from them?`],
    function (r) { var A, k; do { A = [[1, ri(r, -2, 2), ri(r, -2, 2)], [ri(r, -2, 2), 1, ri(r, -2, 2)]]; var a = ri(r, -2, 2), b = ri(r, -2, 2); A.push(r() < 0.6 ? add(scl(a, A[0]), scl(b, A[1])) : [ri(r, -2, 2), ri(r, -2, 2), 1]); k = rank(A); } while (k < 2 || rank(A.slice(0, 2)) < 2 || !A[2].some(Boolean)); return num(R`What is the dimension of \(\operatorname{span}(` + A.map(v).join(R`,\ `) + R`)\)?`, k, k === 3 ? "The three vectors are independent (solve for the scalars and only zeros work), so the dimension is 3." : R`The first two are not multiples of each other, and the third is in their span. The dimension is 2.`); },
    [2, R`With the right number of vectors, one of the two conditions gives you the other.`],
    mc(R`\(\dim V = 4\) and you have 4 independent vectors in \(V\). Do they form a basis?`, R`Yes, automatically`, [R`Only if they also span, which must be checked`, R`No`, R`Only in \(\mathbb{R}^4\)`], R`With the right length you need only one of "independent" and "spans". It halves the work.`),
    [2, R`Take a basis of \(U\). How long is it, compared with a basis of \(V\)?`],
    tf(R`If \(U\) is a subspace of a finite-dimensional \(V\) and \(\dim U = \dim V\), then \(U = V\).`, true, R`A basis of \(U\) is an independent list of length \(\dim V\) in \(V\), so it is a basis of \(V\).`),
    [1, R`The dimension is the length of a basis. What must be true of all bases?`],
    mc(R`Why is "dimension" well defined?`, R`Any two bases of \(V\) have the same length`, [R`Every space has one basis`, R`Every space is \(\mathbb{F}^n\)`, R`Bases are always finite`], R`Each basis is independent and the other spans, so each is no longer than the other.`)
  ]);

  /* ================= stage 3: linear maps ================= */
  drill("maps", "Is it linear?", 70, [
    [1, R`Linear means the map respects two operations: adding and scaling.`],
    mc(R`\(T : V \to W\) is linear means…`, R`\(T(u + v) = Tu + Tv\) and \(T(\lambda v) = \lambda Tv\)`, [R`\(Tv = mv + b\) for some \(m, b\)`, R`\(T(uv) = (Tu)(Tv)\)`, R`\(T(0) = 0\)`], R`\(T0 = 0\) follows from linearity but is not enough.`),
    [1, R`Look for added constants, products of variables and absolute values. Any of these breaks it.`],
    mc(R`Which map \(\mathbb{R}^2 \to \mathbb{R}^2\) is linear?`, R`\(T(x, y) = (2x - y,\ 3y)\)`, [R`\(T(x, y) = (x + 1,\ y)\)`, R`\(T(x, y) = (xy,\ y)\)`, R`\(T(x, y) = (|x|,\ y)\)`], R`Each output slot must be a sum of number times variable. No constants, no products, no absolute values.`),
    [2, R`\((x, y) = x(1,0) + y(0,1)\), so \(T(x, y) = x\,T(1,0) + y\,T(0,1)\).`],
    function (r) { var a = [nz(r, -3, 3), nz(r, -3, 3)], b = [nz(r, -3, 3), nz(r, -3, 3)], x = nz(r, -3, 3), y = nz(r, -3, 3), w = add(scl(x, a), scl(y, b)), k = ri(r, 0, 1); return num(R`\(T : \mathbb{R}^2 \to \mathbb{R}^2\) is linear with \(T(1,0) = ` + v(a) + R`\) and \(T(0,1) = ` + v(b) + R`\). What is the ` + ["first", "second"][k] + R` entry of \(T` + v([x, y]) + R`\)?`, w[k], [R`\(` + v([x, y]) + R` = ` + x + R`(1,0) + ` + par(y) + R`(0,1)\), and \(T\) passes through sums and scalars.`, R`\(` + x + v(a) + " + " + par(y) + v(b) + " = " + v(w) + R`\).`]); },
    [1, R`Pull the sum and the scalars out: \(T(cu + dv) = c\,Tu + d\,Tv\).`],
    function (r) { var a = nz(r, -4, 4), b = nz(r, -4, 4), c = nz(r, 2, 3), d = nz(r, -3, 3); return num(R`\(T : V \to \mathbb{R}\) is linear, \(Tu = ` + a + R`\) and \(Tv = ` + b + R`\). What is \(T(` + lin([c, d], ["u", "v"]) + R`)\)?`, c * a + d * b, R`\(` + c + R`\cdot` + par(a) + " + " + par(d) + R`\cdot` + par(b) + " = " + (c * a + d * b) + R`\). You never need to know what \(u\) and \(v\) are.`); },
    [2, R`Only sums and scalar multiples matter. What are \((p + q)'\) and \((\lambda p)'\)?`],
    mc(R`Differentiation \(Dp = p'\) on polynomials is…`, R`linear`, [R`not linear, because \((pq)' \ne p'q'\)`, R`not linear, because it kills constants`, R`not a function`], R`\((p + q)' = p' + q'\) and \((\lambda p)' = \lambda p'\). Products are not part of the definition.`),
    [2, R`Every \(v\) is a combination of certain vectors. Which values of \(T\) do you need?`],
    mc(R`A linear map \(T : V \to W\) is completely determined by…`, R`its values on a basis of \(V\)`, [R`its value at 0`, R`its value on one nonzero vector`, R`the dimension of \(W\)`], R`And you may choose those values freely: the linear map lemma.`),
    [1, R`Write \(0 = 0 + 0\) and use the rule for sums.`],
    tf(R`Every linear map sends 0 to 0.`, true, R`\(T0 = T(0 + 0) = T0 + T0\); subtract \(T0\).`),
    [3, R`Try "differentiate" and "multiply by \(x\)" in both orders.`],
    tf(R`If \(S, T : V \to V\) are linear, then \(ST = TS\).`, false, R`Let \(D\) differentiate and \(M\) multiply by \(x\). Then \(DM - MD = I\): \((xp)' - xp' = p\).`),
    [2, R`A linear map must give \(T(2v) = 2Tv\). Which option shows that failing?`],
    mc(R`\(T(x, y) = (x^2, y)\). Which step shows it is not linear?`, R`\(T(2, 0) = (4, 0)\) but \(2T(1, 0) = (2, 0)\)`, [R`\(T(0,0) = (0,0)\)`, R`\(T(1, 0) = (1, 0)\)`, R`\(T(0, 2) = 2T(0, 1)\)`], R`One failure of either rule is a complete disproof.`)
  ]);

  drill("null", "Null space and range", 80, [
    [1, R`Null space: the inputs that \(T\) sends to 0.`],
    mc(R`\(\operatorname{null} T\) is…`, R`\(\{v \in V : Tv = 0\}\)`, [R`\(\{Tv : v \in V\}\)`, R`\(\{0\}\) always`, R`the vectors in \(W\) that are not hit`], R`Inputs that get sent to 0. It is a subspace of the domain \(V\). (Many books say "kernel".)`),
    [1, R`The range is made of outputs. Where do the outputs live?`],
    mc(R`\(\operatorname{range} T\) for \(T : V \to W\) is a subspace of…`, R`\(W\)`, [R`\(V\)`, R`\(\operatorname{null} T\)`, "neither"], R`Range: outputs, inside \(W\). Null space: inputs, inside \(V\).`),
    [2, R`If \(Tu = Tv\), then \(T(u - v) = 0\). What do you need in order to conclude \(u = v\)?`],
    mc(R`A linear \(T\) is injective exactly when…`, R`\(\operatorname{null} T = \{0\}\)`, [R`\(\operatorname{range} T = W\)`, R`\(\operatorname{null} T = \varnothing\)`, R`\(T0 = 0\)`], R`If \(Tu = Tv\) then \(T(u - v) = 0\), so \(u - v \in \operatorname{null} T\).`),
    [1, R`Put each vector into the formula. Which gives 0?`],
    function (r) { var a = nz(r, -4, 4), b = nz(r, -4, 4); return choice(r, R`\(T(x, y) = ` + lin([a, b], ["x", "y"]) + R`\) from \(\mathbb{R}^2\) to \(\mathbb{R}\). Which vector is in \(\operatorname{null} T\)?`, m(v([b, -a])), [m(v([a, b])), m(v([b, a])), m(v([1, 0]))], R`\(` + a + R`\cdot` + par(b) + " + " + par(b) + R`\cdot` + par(-a) + R` = 0\).`); },
    [2, R`Which polynomials have derivative 0?`],
    mc(R`\(D : \mathcal P(\mathbb{R}) \to \mathcal P(\mathbb{R})\), \(Dp = p'\). What is \(\operatorname{null} D\)?`, "The constant polynomials", [R`\(\{0\}\)`, "All polynomials", R`Multiples of \(x\)`], R`\(p' = 0\) exactly when \(p\) is constant. So \(D\) is not injective, though it is surjective.`),
    [2, R`Which inputs go to \((0, 0)\)? Which pairs \((x, y)\) can come out?`],
    mc(R`\(T(x, y, z) = (x, y)\). Its null space and range are…`, R`the \(z\)-axis, and all of \(\mathbb{R}^2\)`, [R`\(\{0\}\), and all of \(\mathbb{R}^2\)`, R`the \(xy\)-plane, and the \(z\)-axis`, R`the \(z\)-axis, and \(\{0\}\)`], R`Projection forgets \(z\): what it forgets is the null space.`),
    [2, R`Start with two elements of the null space and end with their sum in it.`],
    mc(R`How does the proof that \(\operatorname{null} T\) is closed under addition go?`, R`If \(Tu = 0\) and \(Tv = 0\) then \(T(u + v) = Tu + Tv = 0\)`, [R`\(T(u + v) = 0\), so \(Tu = 0\) and \(Tv = 0\)`, R`\(u + v = 0\), so \(T(u+v) = 0\)`, R`\(Tu + Tv \ne 0\)`], R`Start with two elements, end with their sum in the set.`),
    [3, R`Take \(Tv\), write \(v\) in terms of the \(v_k\), then use linearity.`],
    tf(R`If \(T : V \to W\) is linear and \(v_1, \dots, v_n\) spans \(V\), then \(Tv_1, \dots, Tv_n\) spans \(\operatorname{range} T\).`, true, R`An element of the range is \(Tv = T(\sum a_kv_k) = \sum a_k Tv_k\).`),
    [3, R`Try the map that sends everything to 0.`],
    tf(R`If \(v_1, \dots, v_n\) is independent, then \(Tv_1, \dots, Tv_n\) is independent.`, false, R`\(T = 0\) sends them all to 0. It is true when \(T\) is injective.`)
  ]);

  drill("ftlm", "Counting with the fundamental theorem", 70, [
    [1, R`\(\dim V = \dim \operatorname{null} T + \dim \operatorname{range} T\). Two of the three are given.`],
    function (r) { var n = ri(r, 4, 9), k = ri(r, 1, n - 1), ask = r() < 0.5; return num(R`\(T : V \to W\) is linear with \(\dim V = ` + n + R`\) and \(\dim \operatorname{` + (ask ? "null" : "range") + R`} T = ` + k + R`\). What is \(\dim \operatorname{` + (ask ? "range" : "null") + R`} T\)?`, n - k, R`\(\dim V = \dim \operatorname{null} T + \dim \operatorname{range} T\), so \(` + n + " - " + k + " = " + (n - k) + R`\).`); },
    [2, R`The range sits inside the target. How big can it be? The rest must be null space.`],
    function (r) { var w = ri(r, 2, 5), n = w + ri(r, 1, 4); return num(R`\(T : \mathbb{F}^{` + n + R`} \to \mathbb{F}^{` + w + R`}\) is linear. What is the <b>smallest</b> possible \(\dim \operatorname{null} T\)?`, n - w, R`The range fits inside \(\mathbb{F}^{` + w + R`}\), so its dimension is at most \(` + w + R`\). The null space has at least \(` + n + " - " + w + R`\).`); },
    [2, R`The range cannot be bigger than the domain, and the null space is at least domain minus target.`],
    function (r) { var n = ri(r, 2, 5), w = n + pick(r, [-1, 1]); return choice(r, R`\(T : \mathbb{F}^{` + n + R`} \to \mathbb{F}^{` + w + R`}\) is linear. What is impossible?`, w > n ? R`\(T\) is surjective` : R`\(T\) is injective`, [w > n ? R`\(T\) is injective` : R`\(T\) is surjective`, R`\(T = 0\)`, R`\(T\) is not injective`], w > n ? "The range has dimension at most " + n + ", too small to fill dimension " + w + "." : R`The null space has dimension at least \(` + n + " - " + w + R` = 1\), so it is not \(\{0\}\).`); },
    [3, R`Is the second output a multiple of the first? That gives \(\dim \operatorname{range}\). Take it from 3.`],
    function (r) { var A, k; do { A = [[1, ri(r, -2, 2), ri(r, -3, 3)], [ri(r, -2, 2), 1, ri(r, -2, 2)]]; if (r() < 0.4) A[1] = scl(nz(r, -2, 3), A[0]); k = rank(A); } while (!k); return num(R`\(T : \mathbb{R}^3 \to \mathbb{R}^2\), \(T(x, y, z) = (` + lin(A[0], ["x", "y", "z"]) + R`,\ ` + lin(A[1], ["x", "y", "z"]) + R`)\). What is \(\dim \operatorname{null} T\)?`, 3 - k, [k === 1 ? R`The second output is a multiple of the first, so the range is a line: dimension 1.` : R`Neither output is a multiple of the other, so the range is all of \(\mathbb{R}^2\): dimension 2.`, R`\(3 - ` + k + " = " + (3 - k) + R`\).`]); },
    [1, R`It splits the dimension of the domain into two parts.`],
    mc(R`The fundamental theorem of linear maps says…`, R`\(\dim V = \dim \operatorname{null} T + \dim \operatorname{range} T\)`, [R`\(\dim W = \dim \operatorname{null} T + \dim \operatorname{range} T\)`, R`\(\dim V = \dim W\)`, R`\(V = \operatorname{null} T \oplus \operatorname{range} T\)`], R`It is about the <b>domain</b>. The last option need not even make sense: the range lives in \(W\).`),
    [2, R`Unknowns are inputs and equations are outputs. Which space is bigger?`],
    mc(R`Five unknowns, three homogeneous linear equations. Why is there a nonzero solution?`, R`It is a map \(\mathbb{F}^5 \to \mathbb{F}^3\), which cannot be injective`, [R`It is a map \(\mathbb{F}^3 \to \mathbb{F}^5\), which cannot be surjective`, R`Because the equations contradict each other`, R`There may not be one`], R`\(\dim \operatorname{null} \ge 5 - 3 = 2\).`),
    [1, R`Build a basis of \(V\) by starting with the part that \(T\) sends to 0.`],
    mc(R`How does the proof of the fundamental theorem start?`, R`Take a basis of \(\operatorname{null} T\) and extend it to a basis of \(V\)`, [R`Take a basis of \(W\)`, R`Assume \(T\) is injective`, R`Write \(T\) as a matrix`], R`The added vectors are then shown to map to a basis of the range.`)
  ]);

  drill("matrix", "The matrix of a map", 80, [
    [1, R`Column 1 is \(T(1, 0)\) and column 2 is \(T(0, 1)\), standing up.`],
    function (r) { var e = distinct(r, 4, -4, 4, true), A = [[e[0], e[1]], [e[2], e[3]]]; var T = [[A[0][0], A[1][0]], [A[0][1], A[1][1]]]; return choice(r, R`\(T(x, y) = (` + lin(A[0], ["x", "y"]) + R`,\ ` + lin(A[1], ["x", "y"]) + R`)\). What is its matrix in the standard bases?`, m(mat(A)), [m(mat(T)), m(mat([A[1], A[0]])), m(mat([[A[0][0], A[0][1]], [A[1][1], A[1][0]]]))], R`Column 1 is \(T(1,0) = ` + v([A[0][0], A[1][0]]) + R`\) and column 2 is \(T(0,1) = ` + v([A[0][1], A[1][1]]) + R`\), standing up.`); },
    [2, R`Each column records where one basis vector of the domain goes.`],
    mc(R`Column \(k\) of \(\mathcal M(T)\) holds…`, R`the coordinates of \(Tv_k\) in the basis of \(W\)`, [R`the coordinates of \(v_k\)`, R`the coordinates of \(Tw_k\)`, R`the \(k\)th basis vector of \(W\)`], R`\(Tv_k = A_{1,k}w_1 + \cdots + A_{m,k}w_m\). One column per input basis vector.`),
    [1, R`One column per input dimension, one row per output dimension.`],
    function (r) { var a = ri(r, 2, 5), b; do { b = ri(r, 2, 5); } while (b === a); return choice(r, R`\(T : \mathbb{F}^{` + a + R`} \to \mathbb{F}^{` + b + R`}\). What size is \(\mathcal M(T)\) (rows by columns)?`, b + "-by-" + a, [a + "-by-" + b, a + "-by-" + a, b + "-by-" + b], R`One column per input dimension (` + a + "), one row per output dimension (" + b + ")."); },
    [1, R`\(Tv_k\) is read down column \(k\): the top number goes with \(w_1\), the bottom one with \(w_2\).`],
    function (r) { var A = [[nz(r, -4, 4), nz(r, -4, 4)], [nz(r, -4, 4), nz(r, -4, 4)]], k = ri(r, 0, 1); return num(R`\(\mathcal M(T) = ` + mat(A) + R`\) in the bases \(v_1, v_2\) and \(w_1, w_2\). In \(Tv_` + (k + 1) + R` = a w_1 + b w_2\), what is \(b\)?`, A[1][k], R`Read down column \(` + (k + 1) + R`\): \(Tv_` + (k + 1) + " = " + lin([A[0][k], A[1][k]], ["w_1", "w_2"]) + R`\).`); },
    [3, R`Column \(j\) belongs to the basis vector \(x^{j-1}\). What is its derivative?`],
    function (r) { var n = ri(r, 2, 4), j = ri(r, 2, n + 1); return num(R`\(D : \mathcal P_{` + n + R`} \to \mathcal P_{` + (n - 1) + R`}\), \(Dp = p'\), in the bases \(1, x, x^2, \dots\). What is the nonzero entry in column \(` + j + R`\)?`, j - 1, R`Column \(` + j + R`\) comes from the basis vector \(x^{` + (j - 1) + R`}\), whose derivative is \(` + (j - 1 === 1 ? "1" : (j - 1) + "x" + (j - 2 > 1 ? "^{" + (j - 2) + "}" : "")) + R`\).`); },
    [2, R`What happens to the columns if you pick different basis vectors?`],
    tf(R`A linear map has only one matrix.`, false, R`The matrix depends on the bases. Choosing bases that make the matrix simple is what Chapters 5 and 7 are about.`),
    [2, R`Count the positions in the matrix: rows times columns.`],
    function (r) { var a = ri(r, 2, 5), b = ri(r, 2, 4); return num(R`What is \(\dim \mathbb{F}^{` + b + "," + a + R`}\), the space of \(` + b + R`\)-by-\(` + a + R`\) matrices?`, a * b, R`One basis matrix per position: \(` + b + R` \cdot ` + a + R`\).`); }
  ]);

  drill("matmul", "Matrix multiplication and rank", 100, [
    [1, R`Take that row of the first matrix and that column of the second. Multiply in pairs and add.`],
    function (r) { var A = [[ri(r, -3, 3), ri(r, -3, 3)], [ri(r, -3, 3), ri(r, -3, 3)]], B = [[ri(r, -3, 3), ri(r, -3, 3)], [ri(r, -3, 3), ri(r, -3, 3)]], C = mul(A, B), i = ri(r, 0, 1), j = ri(r, 0, 1); return num(R`Let \(C = ` + mat(A) + mat(B) + R`\). What is the entry in row ` + (i + 1) + ", column " + (j + 1) + R` of \(C\)?`, C[i][j], [R`Row ` + (i + 1) + " of the first times column " + (j + 1) + R` of the second: \(` + A[i][0] + R`\cdot` + par(B[0][j]) + " + " + par(A[i][1]) + R`\cdot` + par(B[1][j]) + R`\).`, R`\(C = ` + mat(C) + R`\).`]); },
    [1, R`Take that row of the matrix and the column. Multiply in pairs and add.`],
    function (r) { var A = [[ri(r, -3, 3), ri(r, -3, 3)], [ri(r, -3, 3), ri(r, -3, 3)]], x = [nz(r, -3, 3), nz(r, -3, 3)], k = ri(r, 0, 1), w = [dot(A[0], x), dot(A[1], x)]; return num(R`Compute \(` + mat(A) + mat([[x[0]], [x[1]]]) + R`\). What is the ` + ["top", "bottom"][k] + " entry?", w[k], R`As a combination of columns: \(` + x[0] + R`\) times column 1 plus \(` + x[1] + R`\) times column 2, which is \(` + mat([[w[0]], [w[1]]]) + R`\).`); },
    [1, R`Write the sizes side by side. The inner numbers must match, and the outer ones remain.`],
    function (r) { var a = distinct(r, 3, 2, 6); return choice(r, R`\(A\) is \(` + a[0] + R`\)-by-\(` + a[1] + R`\) and \(B\) is \(` + a[1] + R`\)-by-\(` + a[2] + R`\). What size is \(AB\)?`, a[0] + "-by-" + a[2], [a[2] + "-by-" + a[0], a[1] + "-by-" + a[1], "It is not defined"], "The inner sizes must match and disappear; the outer sizes remain."); },
    [2, R`Think of \(S\) after \(T\) as one map. What should its matrix be?`],
    mc(R`Why is matrix multiplication defined the way it is?`, R`So that \(\mathcal M(ST) = \mathcal M(S)\mathcal M(T)\)`, [R`Because it makes \(AB = BA\)`, R`It is a convention with no reason`, R`So that entries multiply slot by slot`], R`Multiplying matrices is composing maps.`),
    [2, R`Is row 2 a multiple of row 1? Then the rank is 1. If not, it is 2.`],
    function (r) { var a = nz(r, 1, 3), b = nz(r, -3, 3), c = nz(r, 2, 3), full = r() < 0.5, A = [[a, b, a + b], full ? [c * a, c * b + 1, c * (a + b)] : [c * a, c * b, c * (a + b)]]; return num(R`What is the rank of \(` + mat(A) + R`\)?`, full ? 2 : 1, full ? "Neither row is a multiple of the other, so the rank is 2." : R`Row 2 is \(` + c + R`\) times row 1, so the row space is a line. The columns agree: all are multiples of one column.`); },
    [2, R`The word "rank" is used without saying row or column.`],
    mc(R`Column rank and row rank of a matrix are…`, "always equal", ["equal only for square matrices", "never equal", "equal only when the matrix is invertible"], R`That is why we can just say "rank".`),
    [3, R`The product \(CR\) builds each column of \(A\) from the columns of \(C\).`],
    mc(R`\(A = CR\) with \(C\) \(m\)-by-\(c\) and \(R\) \(c\)-by-\(n\), where \(c\) is the column rank of \(A\). What are the columns of \(C\)?`, R`A basis of the column space of \(A\)`, [R`The first \(c\) rows of \(A\)`, R`The standard basis`, R`The zero columns of \(A\)`], R`Then \(R\) records how to build each column of \(A\) from them. This is the column–row factorization, and it proves column rank equals row rank.`),
    [3, R`Look for a nonzero matrix whose square is 0.`],
    tf(R`If \(AB = 0\), then \(A = 0\) or \(B = 0\).`, false, R`\(\begin{pmatrix}0&1\\0&0\end{pmatrix}^2 = 0\).`)
  ]);

  drill("inv", "Invertible maps", 70, [
    [1, R`To undo a map, every output must come from somewhere, and from only one input.`],
    mc(R`\(T : V \to W\) is invertible exactly when it is…`, R`injective and surjective`, [R`injective`, R`surjective`, R`not the zero map`], R`In general you need both. When \(\dim V = \dim W\) is finite, either one gives the other.`),
    [1, R`Injective means \(\dim \operatorname{null} T = 0\). What does that make \(\dim \operatorname{range} T\)?`],
    mc(R`\(\dim V = \dim W = n\) and \(T : V \to W\) is injective. Then…`, R`\(T\) is also surjective`, [R`\(T\) may fail to be surjective`, R`\(T\) is not surjective`, R`\(n = 0\)`], R`\(\dim \operatorname{range} T = n - 0 = n = \dim W\), so the range is all of \(W\).`),
    [3, R`In finite dimensions the two go together, so look for an infinite-dimensional space.`],
    mc(R`Which operator is injective but not surjective?`, R`The forward shift \((x_1, x_2, \dots) \mapsto (0, x_1, x_2, \dots)\) on \(\mathbb{F}^\infty\)`, [R`Some operator on \(\mathbb{R}^3\)`, R`Differentiation on \(\mathcal P(\mathbb{R})\)`, R`The identity`], R`This cannot happen in finite dimensions. Differentiation is the reverse: surjective, not injective.`),
    [3, R`For \(\begin{pmatrix}a&b\\c&d\end{pmatrix}\): swap \(a\) and \(d\), flip the signs of \(b\) and \(c\), then divide by \(ad - bc\).`],
    function (r) { var a, b, c, d; do { a = ri(r, -3, 4); b = ri(r, -3, 3); c = ri(r, -3, 3); d = ri(r, -3, 4); } while (Math.abs(a * d - b * c) !== 1); var s = a * d - b * c, I = [[s * d, -s * b], [-s * c, s * a]], i = ri(r, 0, 1), j = ri(r, 0, 1); I = I.map(function (x) { return x.map(function (y) { return y + 0 === 0 ? 0 : y; }); }); return num(R`Find the inverse of \(` + mat([[a, b], [c, d]]) + R`\). What is its row ` + (i + 1) + ", column " + (j + 1) + " entry?", I[i][j], [R`For 2-by-2: \(\begin{pmatrix}a&b\\c&d\end{pmatrix}^{-1} = \frac{1}{ad - bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}\). Here \(ad - bc = ` + s + R`\).`, R`The inverse is \(` + mat(I) + R`\). Multiply to check.`]); },
    [2, R`It fails to be invertible when one row is a multiple of the other. What is the multiple?`],
    function (r) { var a = nz(r, 1, 4), b = nz(r, -4, 4), k = nz(r, 2, 3); return num(R`For which \(t\) is \(` + mat([[a, b], [k * a, "t"]]) + R`\) <b>not</b> invertible?`, k * b, R`Not invertible means dependent rows. Row 2 must be \(` + k + R`\) times row 1, so \(t = ` + (k * b) + R`\).`); },
    [1, R`Undo the last thing first, as with socks and shoes.`],
    mc(R`\((ST)^{-1} =\)`, R`\(T^{-1}S^{-1}\)`, [R`\(S^{-1}T^{-1}\)`, R`\((TS)^{-1}\)`, R`\(S^{-1} + T^{-1}\)`], R`\(ST\) does \(T\) first. To undo, undo \(S\) first: socks and shoes.`),
    [2, R`Take two inverses, and put the identity between them.`],
    mc(R`What does the proof that an inverse is unique look like?`, R`\(S_1 = S_1 I = S_1(TS_2) = (S_1T)S_2 = IS_2 = S_2\)`, [R`\(S_1T = I\), so \(S_1 = I/T\)`, R`\(S_1 = S_2\) because both exist`, R`\(TS_1 = S_2T\)`], R`Two inverses, insert the identity, regroup. You cannot divide by a map.`)
  ]);

  drill("iso", "Isomorphism and dimension", 60, [
    [1, R`Only one number matters when you compare finite-dimensional spaces.`],
    mc(R`Two finite-dimensional spaces over \(\mathbb{F}\) are isomorphic exactly when…`, "they have the same dimension", ["they are equal", "they have the same elements", "they have the same basis"], "So up to renaming, dimension is the only thing that distinguishes them."),
    [2, R`Find the dimension: how many vectors are in a basis?`],
    function (r) { var n = ri(r, 2, 6), p = pick(r, [[R`\mathcal P_{` + n + "}(\\mathbb{F})", n + 1], [R`\mathbb{F}^{2,` + n + "}", 2 * n], [R`\mathcal L(\mathbb{F}^{` + n + R`}, \mathbb{F}^3)`, 3 * n]]); return num(R`\(` + p[0] + R`\) is isomorphic to \(\mathbb{F}^k\) for which \(k\)?`, p[1], "Count a basis. Equal dimensions means isomorphic."); },
    [1, R`These maps match matrices, with one row per dimension of \(W\) and one column per dimension of \(V\).`],
    function (r) { var a = ri(r, 2, 6), b = ri(r, 2, 6); return num(R`\(\dim V = ` + a + R`\), \(\dim W = ` + b + R`\). What is \(\dim \mathcal L(V, W)\)?`, a * b, R`\(\mathcal L(V, W)\) is isomorphic to the \(` + b + R`\)-by-\(` + a + R`\) matrices.`); },
    [1, R`It must respect the operations, and you must be able to undo it.`],
    mc(R`An isomorphism is…`, "an invertible linear map", ["any linear map", "any bijection", "an equality of sets"], R`It must respect \(+\) and scalars as well as being one-to-one and onto.`),
    [2, R`Once a basis is chosen, a vector is described by its coordinates.`],
    mc(R`\(\mathcal M(v)\), the matrix of a vector, is…`, R`the column of coordinates of \(v\) in a chosen basis`, [R`a square matrix`, R`the length of \(v\)`, R`the same in every basis`], R`Then \(\mathcal M(Tv) = \mathcal M(T)\mathcal M(v)\): applying a map becomes multiplying matrices.`),
    [3, R`Translate into the other basis, apply the map there, then translate back.`],
    mc(R`Change of basis: if \(A = \mathcal M(T)\) in one basis and \(B = \mathcal M(T)\) in another, then for some invertible \(C\)…`, R`\(A = C^{-1}BC\)`, [R`\(A = CB\)`, R`\(A = B\)`, R`\(A = B + C\)`], R`Translate in, apply, translate back. \(C = \mathcal M(I)\) from the first basis to the second.`),
    [3, R`Suppose \(Tv = 0\) and apply \(S\) to both sides.`],
    tf(R`\(ST = I\) implies \(TS = I\) for operators \(S, T\) on a finite-dimensional \(V\).`, true, R`\(T\) is injective since \(Tv = 0\) gives \(v = STv = 0\). So \(T\) is invertible and \(S = T^{-1}\).`),
    [2, R`Does \(\mathcal P(\mathbb{F})\) have a finite basis?`],
    tf(R`\(\mathcal P(\mathbb{F})\) is isomorphic to \(\mathbb{F}^n\) for a large enough \(n\).`, false, R`It is infinite-dimensional. An isomorphism would carry a finite spanning list across.`)
  ]);

  drill("quot", "Products and quotients", 70, [
    [1, R`A basis of the product puts each basis vector of one space next to 0 in the other. How many is that?`],
    function (r) { var a = ri(r, 2, 6), b = ri(r, 2, 6); return num(R`\(\dim V_1 = ` + a + R`\), \(\dim V_2 = ` + b + R`\). What is \(\dim (V_1 \times V_2)\)?`, a + b, "Dimensions of a product <b>add</b>. A basis: each basis vector of one, paired with 0 in the other."); },
    [1, R`Dividing out \(U\) takes its dimension away.`],
    function (r) { var n = ri(r, 4, 9), k = ri(r, 1, n - 1); return num(R`\(\dim V = ` + n + R`\) and \(U\) is a subspace with \(\dim U = ` + k + R`\). What is \(\dim V/U\)?`, n - k, R`\(\dim V/U = \dim V - \dim U\): apply the fundamental theorem to \(\pi : V \to V/U\), whose null space is \(U\).`); },
    [2, R`Sliding \(U\) by \(v\) or by \(w\) gives the same set when \(v\) and \(w\) differ by something in \(U\).`],
    mc(R`\(v + U = w + U\) exactly when…`, R`\(v - w \in U\)`, [R`\(v = w\)`, R`\(v + w \in U\)`, R`\(v, w \in U\)`], R`The same translate can have many names. This is the fact you use whenever you check something about \(V/U\).`),
    [1, R`It is \(U\) slid over so that it passes through \((3, 1)\). The slope does not change.`],
    mc(R`\(U = \{(x, 2x)\} \subseteq \mathbb{R}^2\). What does \((3, 1) + U\) look like?`, R`The line of slope 2 through \((3, 1)\)`, [R`The line of slope 2 through 0`, R`The point \((3, 1)\)`, R`The line from 0 to \((3, 1)\)`], R`A translate: \(U\) slid over. \(\mathbb{R}^2/U\) is the set of all lines parallel to \(U\).`),
    [2, R`Subtract the two points. The difference must have the form \((x, 2x)\).`],
    function (r) { var a = nz(r, 1, 4), b = nz(r, -4, 4), k = nz(r, 1, 3); return choice(r, R`\(U = \{(x, 2x)\}\). Which translate equals \(` + v([a, b]) + R` + U\)?`, m(v([a + k, b + 2 * k]) + " + U"), [m(v([a + k, b]) + " + U"), m(v([a, b + 2 * k]) + " + U"), m(v([a + k, b + 2 * k + 1]) + " + U")], R`The difference must be in \(U\): \(` + v([k, 2 * k]) + R`\) is.`); },
    [1, R`Which translate leaves others unchanged when you add it?`],
    mc(R`What is the zero vector of \(V/U\)?`, R`\(0 + U\), which is \(U\) itself`, [R`The number 0`, R`\(\varnothing\)`, R`The vector \(0 \in V\)`], R`Elements of \(V/U\) are sets. The zero element is the set \(U\).`),
    [3, R`One translate can be written with many different \(v\).`],
    mc(R`Why must we check that addition on \(V/U\) is <b>well defined</b>?`, R`\((v + U) + (w + U)\) is computed from the names \(v, w\), and one translate has many names`, [R`Because addition might not be commutative`, R`Because \(V/U\) might be empty`, R`Because \(U\) might not be a subspace`], R`We must get the same answer whichever name we pick.`),
    [3, R`The fundamental theorem gives \(\dim V - \dim \operatorname{null} T\). Which space has that dimension?`],
    mc(R`\(T : V \to W\) linear. Then \(V/\operatorname{null} T\) is isomorphic to…`, R`\(\operatorname{range} T\)`, [R`\(W\)`, R`\(\operatorname{null} T\)`, R`\(V\)`], R`Squash everything \(T\) cannot tell apart, and what remains matches the outputs.`)
  ]);

  /* ================= stage 4: eigenvalues ================= */
  drill("poly", "Polynomials", 60, [
    [1, R`The remainder on division by \(z - c\) is \(p(c)\). Read \(c\) off the divisor and put it in.`],
    function (r) { var c = nz(r, -3, 3), a = nz(r, -3, 3), b = nz(r, -4, 4), p = c * c + a * c + b; return num(R`What is the remainder when \(` + poly([b, a, 1]) + R`\) is divided by \(` + fac(c).replace(/[()]/g, "") + R`\)?`, p, R`The remainder is \(p(` + c + R`)\): \(` + (c * c) + " + " + par(a * c) + " + " + par(b) + " = " + p + R`\).`); },
    [1, R`A zero of \(p\) gives a factor of \(p\).`],
    mc(R`\(p(\lambda) = 0\) exactly when…`, R`\(p(z) = (z - \lambda)q(z)\) for some polynomial \(q\)`, [R`\(p(z) = \lambda q(z)\)`, R`\(p\) has degree \(\lambda\)`, R`\(p(0) = \lambda\)`], "Zeros and linear factors are the same information."),
    [1, R`Each zero uses up one factor of degree 1.`],
    function (r) { var n = ri(r, 3, 9); return num(R`A nonzero polynomial of degree \(` + n + R`\) has at most how many zeros?`, n, R`Each zero uses up a factor of degree 1.`); },
    [2, R`It promises a zero, but in which set of numbers?`],
    mc(R`The fundamental theorem of algebra says every nonconstant polynomial with complex coefficients…`, R`has a zero in \(\mathbb{C}\)`, [R`has a zero in \(\mathbb{R}\)`, R`has exactly one zero`, R`has distinct zeros`], R`So over \(\mathbb{C}\) it factors completely as \(c(z - \lambda_1)\cdots(z - \lambda_m)\), possibly with repeats.`),
    [1, R`With real coefficients, zeros that are not real come in conjugate pairs.`],
    function (r) { var a = nz(r, -4, 4), b = nz(r, 1, 4); return choice(r, R`A polynomial with <b>real</b> coefficients has the zero \(` + cx(a, b) + R`\). What else must be a zero?`, m(cx(a, -b)), [m(cx(-a, b)), m(cx(-a, -b)), m(String(a))], "Non-real zeros of real polynomials come in conjugate pairs."); },
    [2, R`Try \(x^2 + 1\).`],
    tf(R`Every polynomial with real coefficients of degree at least 1 has a real zero.`, false, R`\(x^2 + 1\). Over \(\mathbb{R}\) the unbreakable pieces are linear factors and quadratics with no real zeros.`),
    [2, R`The remainder must have smaller degree than what you divide by.`],
    function (r) { var a = ri(r, 4, 7), b = ri(r, 2, 3); return num(R`Dividing a degree \(` + a + R`\) polynomial \(p\) by a degree \(` + b + R`\) polynomial \(s\) gives \(p = sq + r\). What is the largest possible degree of \(r\)?`, b - 1, R`The remainder always has degree less than \(\deg s = ` + b + R`\).`); }
  ]);
  function poly(c) { var s = ""; for (var i = c.length - 1; i >= 0; i--) { if (!c[i]) continue; var a = Math.abs(c[i]); s += (s ? (c[i] < 0 ? " - " : " + ") : (c[i] < 0 ? "-" : "")) + (a === 1 && i ? "" : a) + (i ? "z" + (i > 1 ? "^" + i : "") : ""); } return s || "0"; }

  /* a 2-by-2 integer matrix with the given eigenvalues, not triangular */
  function eig2(r, p, q) { var S = pick(r, [[[1, 1], [1, 2]], [[2, 1], [1, 1]], [[1, -1], [-1, 2]], [[1, 2], [1, 3]]]), inv = [[S[1][1], -S[0][1]], [-S[1][0], S[0][0]]]; return { A: mul(mul(S, [[p, 0], [0, q]]), inv), v1: [S[0][0], S[1][0]], v2: [S[0][1], S[1][1]] }; }
  drill("eig", "Eigenvalues and invariant subspaces", 90, [
    [1, R`\(v = 0\) solves \(Tv = \lambda v\) for every \(\lambda\), so it has to be ruled out.`],
    mc(R`\(\lambda\) is an eigenvalue of \(T\) when…`, R`there is a <b>nonzero</b> \(v\) with \(Tv = \lambda v\)`.replace(/<\/?b>/g, ""), [R`there is a \(v\) with \(Tv = \lambda v\)`, R`\(Tv = \lambda v\) for every \(v\)`, R`\(T\lambda = 0\)`], R`Without "nonzero" every number would qualify, because \(T0 = \lambda 0\).`),
    [1, R`Multiply the matrix by the vector. What number times the vector is the result?`],
    function (r) { var e = distinct(r, 2, -3, 4), E = eig2(r, e[0], e[1]); return num(R`\(` + mat(E.A) + mat([[E.v1[0]], [E.v1[1]]]) + R` = \lambda ` + mat([[E.v1[0]], [E.v1[1]]]) + R`\). What is \(\lambda\)?`, e[0], R`Multiply out: the result is \(` + mat([[e[0] * E.v1[0]], [e[0] * E.v1[1]]]) + R`\), which is \(` + e[0] + R`\) times the vector.`); },
    [3, R`Solve \((a - \lambda)(d - \lambda) = bc\) for \(\lambda\).`],
    function (r) { var e = distinct(r, 2, -3, 4), E = eig2(r, e[0], e[1]), tr = e[0] + e[1], dt = e[0] * e[1]; return num(R`The operator with matrix \(` + mat(E.A) + R`\) has two eigenvalues. What is the larger one?`, Math.max(e[0], e[1]), [R`\(\lambda\) is an eigenvalue when \(\begin{pmatrix}a - \lambda & b\\ c & d - \lambda\end{pmatrix}\) has dependent rows, that is \((a - \lambda)(d - \lambda) = bc\).`, R`Here that is \(\lambda^2 ` + (tr === 0 ? "" : tr > 0 ? "- " + (tr === 1 ? "" : tr) + "\\lambda " : "+ " + (tr === -1 ? "" : -tr) + "\\lambda ") + (dt === 0 ? "" : dt > 0 ? "+ " + dt : "- " + (-dt)) + R` = 0\), so \(\lambda = ` + e[0] + R`\) or \(` + e[1] + R`\).`]); },
    [1, R`Invariant means \(T\) never takes you out of \(U\).`],
    mc(R`\(U\) is invariant under \(T\) means…`, R`\(u \in U\) implies \(Tu \in U\)`, [R`\(Tu = u\) for all \(u \in U\)`, R`\(Tu = 0\) for all \(u \in U\)`, R`\(T\) is invertible on \(U\)`], R`\(T\) may move vectors around inside \(U\), but not out of it.`),
    [2, R`Rewrite \(Tv = \lambda v\) as \((T - \lambda I)v = 0\) with \(v \ne 0\).`],
    mc(R`\(\lambda\) is an eigenvalue of \(T\) (finite-dimensional) exactly when \(T - \lambda I\) is…`, R`not injective`, [R`injective`, R`the zero operator`, R`surjective`], R`\(Tv = \lambda v\) means \((T - \lambda I)v = 0\). In finite dimensions, not injective, not surjective and not invertible are the same.`),
    [2, R`Picture turning an arrow by 90°. Does any arrow stay on its own line?`],
    mc(R`Rotation by 90° on \(\mathbb{R}^2\), \(T(x, y) = (-y, x)\). Its real eigenvalues are…`, "none", [R`\(1\)`, R`\(0\)`, R`\(1\) and \(-1\)`], R`No nonzero vector keeps its line. Over \(\mathbb{C}\), \(\lambda^2 = -1\) gives \(i\) and \(-i\).`),
    [2, R`Eigenvectors for different eigenvalues are independent. How many independent vectors fit in \(V\)?`],
    function (r) { var n = ri(r, 2, 7); return num(R`\(\dim V = ` + n + R`\). What is the most distinct eigenvalues an operator on \(V\) can have?`, n, "Eigenvectors for distinct eigenvalues are linearly independent, so there are at most dim V of them."); },
    [2, R`Can \(Tv = 0\) for some nonzero \(v\)?`],
    tf(R`0 can be an eigenvalue.`, true, R`It means \(Tv = 0\) for some nonzero \(v\): \(T\) is not injective. The eigen<b>vector</b> cannot be 0; the eigen<b>value</b> can.`),
    [1, R`Compute \(T(5v)\) by pulling out the 5.`],
    tf(R`If \(v\) is an eigenvector of \(T\), so is \(5v\), with the same eigenvalue.`, true, R`\(T(5v) = 5Tv = 5\lambda v = \lambda(5v)\).`)
  ]);

  drill("minpoly", "The minimal polynomial", 80, [
    [1, R`Three requirements: leading coefficient 1, smallest degree, and it turns \(T\) into 0.`],
    mc(R`The minimal polynomial of \(T\) is…`, R`the monic polynomial \(p\) of smallest degree with \(p(T) = 0\)`, [R`the polynomial with the fewest terms`, R`any polynomial with \(p(T) = 0\)`, R`the polynomial \(p\) with \(p(0) = T\)`], R`Monic means the leading coefficient is 1, which makes it unique.`),
    [1, R`Why would anyone want the minimal polynomial? Because of what its zeros tell you about \(T\).`],
    mc(R`The zeros of the minimal polynomial of \(T\) are…`, R`exactly the eigenvalues of \(T\)`, [R`some of the eigenvalues of \(T\), not always all`, R`the eigenvectors of \(T\)`, R`unrelated to eigenvalues`], R`So finding the minimal polynomial finds every eigenvalue.`),
    [1, R`The degree cannot be larger than the dimension.`],
    function (r) { var n = ri(r, 3, 9); return num(R`\(\dim V = ` + n + R`\). What is the largest possible degree of a minimal polynomial of an operator on \(V\)?`, n, R`The degree is at most \(\dim V\).`); },
    [2, R`You need one factor for each different diagonal entry. Is the repeat needed?`],
    function (r) { var a = nz(r, -4, 5), b; do { b = nz(r, -4, 5); } while (b === a); return choice(r, R`\(T\) has matrix \(` + mat([[a, 0, 0], [0, a, 0], [0, 0, b]]) + R`\). What is its minimal polynomial?`, m(fac(a) + fac(b)), [m(fac(a) + "^2" + fac(b)), m(fac(a)), m(fac(a) + fac(b) + "^2")], R`\((T ` + (a > 0 ? "- " + a : "+ " + (-a)) + R`I)(T ` + (b > 0 ? "- " + b : "+ " + (-b)) + R`I)\) kills all three basis vectors. The repeat on the diagonal is not needed twice.`); },
    [3, R`Take the diagonal entry off the diagonal. Is what remains 0? If not, square it.`],
    function (r) { var a = nz(r, -4, 5); return choice(r, R`\(T\) has matrix \(` + mat([[a, 1], [0, a]]) + R`\). What is its minimal polynomial?`, m(fac(a) + "^2"), [m(fac(a)), m(fac(a) + fac(-a)), m("z^2")], R`\(T - ` + par(a) + R`I = \begin{pmatrix}0&1\\0&0\end{pmatrix} \ne 0\), but its square is 0.`); },
    [2, R`Divide \(q\) by the minimal polynomial. The remainder also turns \(T\) into 0.`],
    mc(R`\(q(T) = 0\) exactly when…`, R`\(q\) is a multiple of the minimal polynomial`, [R`\(q\) equals the minimal polynomial`, R`\(q\) has degree \(\dim V\)`, R`\(q\) has no zeros`], R`Divide \(q\) by the minimal polynomial. The remainder also kills \(T\) and has smaller degree, so it is 0.`),
    [2, R`Move everything to one side and factor: \(z^2 - z\).`],
    mc(R`\(T^2 = T\). The eigenvalues of \(T\) can only be…`, R`0 and 1`, [R`1`, R`\(-1\) and \(1\)`, "anything"], R`\(z^2 - z = z(z - 1)\) is a multiple of the minimal polynomial, so zeros of the minimal polynomial are among 0 and 1.`),
    [3, R`The constant term is the value at 0. When is 0 an eigenvalue?`],
    mc(R`\(T\) is invertible exactly when the constant term of its minimal polynomial is…`, R`not 0`, [R`0`, R`1`, "positive"], R`Constant term 0 means \(0\) is a zero, so 0 is an eigenvalue, so \(T\) is not injective.`)
  ]);

  drill("upper", "Upper-triangular matrices", 60, [
    [1, R`For an upper-triangular matrix, read the eigenvalues off the diagonal.`],
    function (r) { var e = distinct(r, 3, -5, 6), k = nz(r, -4, 4); return num(R`What is the <b>largest</b> eigenvalue of the operator with matrix \(` + mat([[e[0], k, ri(r, -4, 4)], [0, e[1], ri(r, -4, 4)], [0, 0, e[2]]]) + R`\)?`, Math.max.apply(null, e), "Upper-triangular: the eigenvalues are exactly the diagonal entries. Nothing to compute."); },
    [2, R`Column \(k\) may use only rows 1 to \(k\).`],
    mc(R`\(\mathcal M(T)\) is upper triangular in the basis \(v_1, \dots, v_n\) exactly when for each \(k\)…`, R`\(Tv_k \in \operatorname{span}(v_1, \dots, v_k)\)`, [R`\(Tv_k = \lambda_k v_k\)`, R`\(Tv_k \in \operatorname{span}(v_k, \dots, v_n)\)`, R`\(Tv_k = 0\)`], R`Column \(k\) has zeros below row \(k\). The second option is a diagonal matrix.`),
    [2, R`Over \(\mathbb{C}\) every polynomial breaks into linear factors.`],
    mc(R`Which operators on a finite-dimensional <b>complex</b> space have an upper-triangular matrix in some basis?`, "All of them", ["Only invertible ones", "Only those with distinct eigenvalues", "None in general"], R`Over \(\mathbb{C}\) the minimal polynomial always factors into linear pieces, which is the condition.`),
    [3, R`The diagonal entries become the zeros, so the polynomial must split into pieces of degree 1.`],
    mc(R`\(T\) has an upper-triangular matrix in some basis exactly when its minimal polynomial…`, R`is a product of linear factors \((z - \lambda_1)\cdots(z - \lambda_m)\)`, [R`has degree \(\dim V\)`, R`has distinct zeros`, R`has no zeros`], "Repeats are allowed here. For diagonal, they are not."),
    [2, R`Think of rotation by 90°. Does it have a real eigenvalue?`],
    tf(R`Every operator on \(\mathbb{R}^2\) has an upper-triangular matrix in some basis.`, false, R`Upper triangular would give a real eigenvalue. Rotation by 90° has none.`),
    [1, R`Is there a 0 on the diagonal?`],
    function (r) { var e = [nz(r, -4, 4), nz(r, -4, 4), nz(r, -4, 4)], z = ri(r, 0, 3); if (z < 3) e[z] = 0; return choice(r, R`Is the operator with matrix \(` + mat([[e[0], 2, 1], [0, e[1], 3], [0, 0, e[2]]]) + R`\) invertible?`, z < 3 ? "No" : "Yes", [z < 3 ? "Yes" : "No"], z < 3 ? "There is a 0 on the diagonal, so 0 is an eigenvalue." : "No 0 on the diagonal, so 0 is not an eigenvalue."); },
    [1, R`Read column 1: what is \(Tv_1\)?`],
    tf(R`If \(\mathcal M(T)\) is upper triangular, then the first basis vector is an eigenvector of \(T\).`, true, R`Column 1 says \(Tv_1 = \lambda_1 v_1\).`)
  ]);

  drill("diag", "Diagonalizable or not", 70, [
    [1, R`In a diagonal matrix, each basis vector is just scaled.`],
    mc(R`\(T\) is diagonalizable exactly when…`, R`\(V\) has a basis of eigenvectors of \(T\)`, [R`\(T\) is invertible`, R`\(T\) has an eigenvalue`, R`\(\mathcal M(T)\) has no zeros`], R`In that basis \(Tv_k = \lambda_kv_k\), so the matrix is diagonal.`),
    [2, R`Read the eigenvalues off the diagonal. Are they different, or the same one twice?`],
    function (r) { var a = nz(r, -4, 5), d = r() < 0.5, b; do { b = nz(r, -4, 5); } while (b === a); return choice(r, R`Is the operator with matrix \(` + mat([[a, 1], [0, d ? b : a]]) + R`\) diagonalizable?`, d ? "Yes" : "No", [d ? "No" : "Yes"], d ? R`Two distinct eigenvalues, \(` + a + R`\) and \(` + b + R`\), in dimension 2: enough eigenvectors for a basis.` : R`The only eigenvalue is \(` + a + R`\), and its eigenvectors are the multiples of \((1, 0)\). One line of them is not a basis.`); },
    [1, R`Eigenvectors for different eigenvalues are independent. How many do you have?`],
    mc(R`\(\dim V = n\) and \(T\) has \(n\) distinct eigenvalues. Then \(T\) is…`, "diagonalizable", ["not diagonalizable", "invertible", "possibly diagonalizable, depending"], R`\(n\) independent eigenvectors form a basis. (It need not be invertible: one eigenvalue may be 0.)`),
    [2, R`Think about the identity operator.`],
    tf(R`If \(T\) is diagonalizable, it has \(\dim V\) distinct eigenvalues.`, false, R`The identity is already diagonal and has one eigenvalue. Distinct is enough but not necessary.`),
    [3, R`Triangular allows repeated factors. Diagonal is stricter.`],
    mc(R`In terms of the minimal polynomial, \(T\) is diagonalizable exactly when it is…`, R`a product of <b>distinct</b> linear factors`.replace(/<\/?b>/g, ""), ["a product of linear factors, repeats allowed", R`of degree \(\dim V\)`, R`\(z^n\)`], R`Compare: upper triangular allows repeats, diagonal does not.`),
    [1, R`Add the dimensions of the eigenspaces and compare with \(\dim V\).`],
    function (r) { var a = ri(r, 1, 3), b = ri(r, 1, 3), n = a + b + ri(r, 0, 1); return choice(r, R`\(\dim V = ` + n + R`\). The only eigenvalues of \(T\) are 2 and 5, with \(\dim E(2, T) = ` + a + R`\) and \(\dim E(5, T) = ` + b + R`\). Is \(T\) diagonalizable?`, a + b === n ? "Yes" : "No", [a + b === n ? "No" : "Yes"], R`Add the eigenspace dimensions: \(` + a + " + " + b + " = " + (a + b) + R`\)` + (a + b === n ? R`, which equals \(\dim V\).` : R`, less than \(\dim V = ` + n + R`\).`)); },
    [2, R`On an eigenvector, applying \(T\) \(k\) times multiplies by \(\lambda^k\).`],
    function (r) { var a = pick(r, [2, 3, -2]), k = ri(r, 2, 4), c = nz(r, 1, 3), d = nz(r, 1, 3); return num(R`\(Tu = ` + a + R`u\) and \(Tv = v\). In \(T^{` + k + R`}(` + lin([c, d], ["u", "v"]) + R`) = \alpha u + \beta v\), what is \(\alpha\)?`, c * Math.pow(a, k), R`On an eigenvector, \(T^k\) multiplies by \(\lambda^k\): \(` + c + R` \cdot ` + par(a) + "^{" + k + "} = " + (c * Math.pow(a, k)) + R`\). This is why diagonalizing makes powers easy.`); },
    [3, R`\(T^2 - I = 0\), so factor \(z^2 - 1\). Is any factor repeated?`],
    mc(R`\(T^2 = I\) on a real or complex space. Is \(T\) diagonalizable?`, R`Yes: \(z^2 - 1 = (z-1)(z+1)\) has distinct factors`, [R`No: \(z^2 - 1\) has degree 2`, R`Only if \(T = I\)`, R`Only over \(\mathbb{C}\)`], R`The minimal polynomial divides \((z-1)(z+1)\), so its factors are distinct and linear.`)
  ]);

  drill("commute", "Commuting operators", 60, [
    [1, R`It means the order does not matter.`],
    mc(R`\(S\) and \(T\) commute means…`, R`\(ST = TS\)`, [R`\(S = T\)`, R`\(ST = I\)`, R`\(ST = 0\)`], R`Order does not matter for these two.`),
    [2, R`Swap the order first: \(T(Sv) = S(Tv)\). Then use \(Tv = \lambda v\).`],
    mc(R`\(ST = TS\) and \(Tv = \lambda v\). What is \(T(Sv)\)?`, R`\(\lambda Sv\)`, [R`\(\lambda v\)`, R`\(S\lambda\)`, R`0`], R`\(TSv = STv = S(\lambda v) = \lambda Sv\). So \(S\) keeps each eigenspace of \(T\) inside itself.`),
    [2, R`Two diagonal matrices can be multiplied in either order.`],
    mc(R`Two diagonalizable operators can be diagonalized by the <b>same</b> basis exactly when…`, R`they commute`, [R`they have the same eigenvalues`, R`they are equal`, R`they are invertible`], R`Diagonal matrices commute, which gives one direction. Invariant eigenspaces give the other.`),
    [3, R`Take an eigenspace of \(T\). What does \(S\) do to it?`],
    mc(R`Commuting operators on a nonzero finite-dimensional <b>complex</b> space always share…`, R`an eigenvector`, [R`all their eigenvalues`, R`a diagonal matrix`, R`nothing in general`], R`Take an eigenspace of \(T\). It is invariant under \(S\), and \(S\) has an eigenvector in it.`),
    [1, R`Multiply two diagonal matrices in both orders.`],
    tf(R`If \(S\) and \(T\) have diagonal matrices in the same basis, then \(ST = TS\).`, true, R`Both products multiply the diagonal entries.`),
    [2, R`\(p(T)\) is built from powers of \(T\). Does \(T\) commute with \(T^2\)?`],
    tf(R`\(T\) commutes with \(p(T)\) for every polynomial \(p\).`, true, R`\(T \cdot T^k = T^{k+1} = T^k \cdot T\), and combinations follow.`),
    [1, R`Apply each operator to \(v\) and add the results.`],
    function (r) { var a = nz(r, -3, 4), b = nz(r, -3, 4); return num(R`\(S\) and \(T\) commute and share the eigenvector \(v\): \(Sv = ` + lin([a], ["v"]) + R`\), \(Tv = ` + lin([b], ["v"]) + R`\). What is the eigenvalue of \(S + T\) at \(v\)?`, a + b, R`\((S + T)v = Sv + Tv = ` + (a + b) + R`v\). Without a shared eigenvector, eigenvalues do not simply add.`); }
  ]);

  /* ================= stage 5: inner products ================= */
  drill("inner", "Inner products and norms", 70, [
    [1, R`Multiply slot by slot, then add.`],
    function (r) { var a = [nz(r, -4, 4), nz(r, -4, 4), nz(r, -4, 4)], b = [nz(r, -4, 4), nz(r, -4, 4), nz(r, -4, 4)]; return num(R`Compute \(\langle ` + v(a) + ",\\ " + v(b) + R` \rangle\) in \(\mathbb{R}^3\).`, dot(a, b), R`Multiply slot by slot and add: \(` + a.map(function (x, i) { return par(x) + R`\cdot` + par(b[i]); }).join(" + ") + " = " + dot(a, b) + R`\).`); },
    [1, R`Square the entries, add them, take the square root.`],
    function (r) { var t = pick(r, [[3, 4, 5], [1, 2, 2, 3], [2, 3, 6, 7], [2, 4, 4, 6], [5, 12, 13]]), n = t[t.length - 1], w = shuf(r, t.slice(0, -1)).map(function (x) { return x * pick(r, [1, -1]); }); return num(R`What is \(\|` + v(w) + R`\|\)?`, n, R`\(\sqrt{\langle v, v\rangle} = \sqrt{` + dot(w, w) + "} = " + n + R`\).`); },
    [2, R`What happens when you swap the two vectors?`],
    mc(R`Which is a rule for an inner product (Axler's order)?`, R`\(\langle u, v\rangle = \overline{\langle v, u\rangle}\)`, [R`\(\langle u, v\rangle = -\langle v, u\rangle\)`, R`\(\langle u, v\rangle \gt 0\) for all \(u, v\)`, R`\(\langle u, v\rangle = \langle u, w\rangle\) implies \(v = w\)`], R`Conjugate symmetry. Over \(\mathbb{R}\) it is plain symmetry.`),
    [2, R`A scalar comes out of the first slot unchanged. The second slot is different.`],
    mc(R`\(\langle u, \lambda v\rangle =\)`, R`\(\overline\lambda\langle u, v\rangle\)`, [R`\(\lambda\langle u, v\rangle\)`, R`\(|\lambda|\langle u, v\rangle\)`, R`\(\lambda^2\langle u, v\rangle\)`], R`Linear in the first slot, conjugate-linear in the second. Over \(\mathbb{R}\) the bar does nothing.`),
    [1, R`Think of length: which vector has length 0?`],
    mc(R`\(\langle v, v\rangle = 0\) exactly when…`, R`\(v = 0\)`, [R`\(\|v\| = 1\)`, "always", "never"], "Definiteness. It turns “show this vector is 0” into “show its norm is 0”."),
    [1, R`The scalar comes out as its absolute value.`],
    function (r) { var c = nz(r, -5, 5), n = ri(r, 2, 6); return num(R`\(\|v\| = ` + n + R`\). What is \(\|` + lin([c], ["v"]) + R`\|\)?`, Math.abs(c) * n, R`\(\|\lambda v\| = |\lambda|\,\|v\|\). Lengths are never negative.`); },
    [2, R`Replace the sum over slots in the dot product by an integral.`],
    mc(R`On continuous real functions on \([-1, 1]\), a standard inner product is…`, R`\(\langle f, g\rangle = \int_{-1}^1 f(x)g(x)\,dx\)`, [R`\(\langle f, g\rangle = f(0) + g(0)\)`, R`\(\langle f, g\rangle = \int_{-1}^1 f(x)\,dx\)`, R`\(\langle f, g\rangle = f(g(0))\)`], R`The dot product with the sum over slots replaced by an integral over \(x\).`),
    [2, R`Try \(v = -u\).`],
    tf(R`\(\|u + v\| = \|u\| + \|v\|\) for all \(u, v\).`, false, R`Only \(\le\), the triangle inequality. Try \(v = -u\).`)
  ]);

  drill("cs", "Orthogonality and Cauchy–Schwarz", 80, [
    [1, R`Orthogonal means the inner product is 0. Write it out and solve for \(t\).`],
    function (r) { var a = nz(r, -4, 4), b = nz(r, -4, 4), c = nz(r, 1, 4); return num(R`For which \(t\) is \((` + [c, a, b].join(", ") + R`)\) orthogonal to \((t, ` + [c, c].join(", ") + R`)\) in \(\mathbb{R}^3\)?`, -(a + b) + 0, R`Set the inner product to 0: \(` + c + "t + " + par(a * c) + " + " + par(b * c) + R` = 0\), so \(t = ` + (-(a + b) + 0) + R`\).`); },
    [3, R`\(c = \langle u, v\rangle \div \|v\|^2\), where \(v\) is the vector next to \(c\).`],
    function (r) { var c = nz(r, -4, 4), w = pick(r, [[1, 0], [0, 1], [1, 1], [1, -1], [1, 2]]), p = [-w[1], w[0]], u = add(scl(c, w), scl(nz(r, -2, 2), p)); return num(R`Write \(u = ` + v(u) + R`\) as \(c\,` + v(w) + R` + (\text{something orthogonal to } ` + v(w) + R`)\). What is \(c\)?`, c, R`\(c = \dfrac{\langle u, v\rangle}{\|v\|^2} = \dfrac{` + dot(u, w) + "}{" + dot(w, w) + "} = " + c + R`\).`); },
    [1, R`They are perpendicular, so use Pythagoras.`],
    function (r) { var t = pick(r, [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]); return num(R`\(u \perp v\), \(\|u\| = ` + t[0] + R`\), \(\|v\| = ` + t[1] + R`\). What is \(\|u + v\|\)?`, t[2], R`Pythagoras: \(\sqrt{` + t[0] + "^2 + " + t[1] + "^2} = " + t[2] + R`\).`); },
    [2, R`It bounds the size of an inner product by the two lengths.`],
    mc(R`The Cauchy–Schwarz inequality says…`, R`\(|\langle u, v\rangle| \le \|u\|\,\|v\|\)`, [R`\(\|u + v\| \le \|u\|\,\|v\|\)`, R`\(\langle u, v\rangle \le \|u\| + \|v\|\)`, R`\(|\langle u, v\rangle| = \|u\|\,\|v\|\)`], R`Equality exactly when one vector is a multiple of the other.`),
    [1, R`The inner product is never larger than the product of the two norms.`],
    function (r) { var a = ri(r, 2, 6), b = ri(r, 2, 6); return num(R`\(\|u\| = ` + a + R`\) and \(\|v\| = ` + b + R`\). What is the largest \(\langle u, v\rangle\) could be?`, a * b, R`Cauchy–Schwarz. It is reached when \(v\) is a positive multiple of \(u\).`); },
    [2, R`It must be orthogonal to itself as well.`],
    mc(R`Which vector is orthogonal to every vector?`, "Only 0", ["None", "Any unit vector", R`\((1, 1, \dots, 1)\)`], R`If \(v\) is orthogonal to everything, it is orthogonal to itself: \(\langle v, v\rangle = 0\), so \(v = 0\). A very useful trick.`),
    [2, R`What is \(\langle u, v\rangle\) when \(u \perp v\)?`],
    mc(R`Pythagoras' proof: \(\|u + v\|^2 = \|u\|^2 + \langle u, v\rangle + \langle v, u\rangle + \|v\|^2\). Where is \(u \perp v\) used?`, "The two middle terms are 0", ["The first equality", R`\(\|u\| = \|v\|\)`, "Nowhere"], R`Expanding \(\langle u + v, u + v\rangle\) is the first move in almost every proof about norms.`)
  ]);

  drill("gs", "Orthonormal bases and Gram–Schmidt", 100, [
    [1, R`The word has two parts: "ortho" for perpendicular, "normal" for length 1.`],
    mc(R`\(e_1, \dots, e_m\) is orthonormal means…`, R`each has norm 1 and different ones are orthogonal`, [R`each has norm 1`, R`different ones are orthogonal`, R`it is the standard basis`], R`In symbols: \(\langle e_j, e_k\rangle\) is 1 if \(j = k\) and 0 otherwise.`),
    [2, R`In an orthonormal basis the coordinate is an inner product: \(a_1 = \langle v, e_1\rangle\).`],
    function (r) { var a = nz(r, -4, 4), b = nz(r, -4, 4), w = [3 * a - 4 * b, 4 * a + 3 * b]; return num(R`\(e_1 = \left(\tfrac35, \tfrac45\right)\), \(e_2 = \left(-\tfrac45, \tfrac35\right)\) is an orthonormal basis of \(\mathbb{R}^2\). Write \(` + v(w) + R` = a_1e_1 + a_2e_2\). What is \(a_1\)?`, 5 * a, [R`No equations to solve: \(a_1 = \langle v, e_1\rangle = \tfrac{3\cdot` + par(w[0]) + R` + 4\cdot` + par(w[1]) + "}{5} = " + (5 * a) + R`\).`]); },
    [2, R`Find \(\langle v_2, e_1\rangle\), then take that many copies of \(e_1\) away from \(v_2\).`],
    function (r) { var c = nz(r, -3, 3), d = nz(r, 1, 3), e1 = pick(r, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]), k = e1.indexOf(1), v2 = [0, 0, 0]; v2[k] = c; v2[(k + 1) % 3] = d; v2[(k + 2) % 3] = nz(r, -3, 3); var f = add(v2, scl(-c, e1)); return choice(r, R`Gram–Schmidt: \(e_1 = ` + v(e1) + R`\), \(v_2 = ` + v(v2) + R`\). What is \(f_2 = v_2 - \langle v_2, e_1\rangle e_1\)?`, m(v(f)), [m(v(v2)), m(v(add(v2, e1))), m(v(scl(c, e1)))], R`\(\langle v_2, e_1\rangle = ` + c + R`\). Subtract that much of \(e_1\); what is left is orthogonal to \(e_1\). Then divide by its norm.`); },
    [1, R`In an orthonormal basis, the norm comes straight from the coefficients: square, add, take the root.`],
    function (r) { var t = pick(r, [[1, 2, 2, 3], [2, 3, 6, 7]]); return num(R`\(v = ` + lin(t.slice(0, 3), ["e_1", "e_2", "e_3"]) + R`\) with \(e_1, e_2, e_3\) orthonormal. What is \(\|v\|\)?`, t[3], R`\(\|a_1e_1 + a_2e_2 + a_3e_3\|^2 = |a_1|^2 + |a_2|^2 + |a_3|^2 = ` + (t[3] * t[3]) + R`\).`); },
    [2, R`It replaces the vectors by better ones without changing what they can build.`],
    mc(R`What does Gram–Schmidt preserve at every step?`, R`\(\operatorname{span}(e_1, \dots, e_k) = \operatorname{span}(v_1, \dots, v_k)\)`, [R`the lengths of the vectors`, R`\(e_k = v_k\)`, "the angles between the vectors"], "Same spans, better vectors."),
    [2, R`Suppose a combination is 0 and take its norm.`],
    tf(R`Every orthonormal list is linearly independent.`, true, R`If \(a_1e_1 + \cdots + a_me_m = 0\), take norms: \(|a_1|^2 + \cdots + |a_m|^2 = 0\), so all are 0.`),
    [1, R`Each coordinate of \(v\) is its inner product with that basis vector.`],
    mc(R`If \(e_1, \dots, e_n\) is an orthonormal basis, then \(v =\)`, R`\(\langle v, e_1\rangle e_1 + \cdots + \langle v, e_n\rangle e_n\)`, [R`\(e_1 + \cdots + e_n\)`, R`\(\|v\|(e_1 + \cdots + e_n)\)`, R`\(\langle e_1, e_n\rangle v\)`], R`Coordinates by inner product. That is the payoff of orthonormal.`),
    [3, R`It turns a linear map to numbers into an inner product with one fixed vector.`],
    mc(R`The Riesz representation theorem: every linear \(\varphi : V \to \mathbb{F}\) (finite-dimensional) is…`, R`\(\varphi(u) = \langle u, v\rangle\) for exactly one \(v \in V\)`, [R`\(\varphi(u) = \|u\|\)`, R`the zero map`, R`\(\varphi(u) = u\)`], R`Every "vectors to numbers" linear map is an inner product with some fixed vector. The adjoint in 7A is built on this.`)
  ]);

  drill("proj", "Projections and best approximation", 90, [
    [1, R`Read \(\perp\) as "perpendicular to all of it".`],
    mc(R`\(U^\perp\) is…`, R`all \(v \in V\) orthogonal to every \(u \in U\)`, [R`all \(v\) not in \(U\)`, R`all \(v\) orthogonal to some \(u \in U\)`, R`\(\{0\}\)`], R`It is a subspace. "Not in \(U\)" is not: it misses 0.`),
    [1, R`\(U\) and \(U^\perp\) together fill \(V\), so their dimensions add to \(\dim V\).`],
    function (r) { var n = ri(r, 4, 9), k = ri(r, 1, n - 1); return num(R`\(\dim V = ` + n + R`\), \(\dim U = ` + k + R`\). What is \(\dim U^\perp\)?`, n - k, R`\(V = U \oplus U^\perp\).`); },
    [3, R`\(P_Uv = \dfrac{\langle v, u\rangle}{\|u\|^2}\,u\), where \(u\) is the vector that spans \(U\).`],
    function (r) { var c = nz(r, -4, 4), d = nz(r, -3, 3), w = pick(r, [[1, 1], [1, 2], [2, 1], [1, -1]]), x = add(scl(c, w), scl(d, [-w[1], w[0]])), k = ri(r, 0, 1); return num(R`\(U = \operatorname{span}(` + v(w) + R`)\) in \(\mathbb{R}^2\). What is the ` + ["first", "second"][k] + R` entry of the projection \(P_U` + v(x) + R`\)?`, c * w[k], [R`\(P_Uv = \dfrac{\langle v, u\rangle}{\|u\|^2}u = \dfrac{` + dot(x, w) + "}{" + dot(w, w) + "}" + v(w) + " = " + v(scl(c, w)) + R`\).`]); },
    [1, R`The nearest point of the plane is straight above or below. What is the height?`],
    function (r) { var a = nz(r, -5, 5), b = nz(r, -5, 5), c = nz(r, -5, 5); return num(R`How far is \(` + v([a, b, c]) + R`\) from the \(xy\)-plane in \(\mathbb{R}^3\)?`, Math.abs(c), R`The nearest point is the projection \(` + v([a, b, 0]) + R`\), and the leftover \(` + v([0, 0, c]) + R`\) has length \(` + Math.abs(c) + R`\).`); },
    [1, R`Drop a perpendicular from \(v\) onto \(U\).`],
    mc(R`The point of \(U\) closest to \(v\) is…`, R`\(P_Uv\), the orthogonal projection`, [R`\(0\)`, R`\(v\) itself`, R`any point of \(U\)`], R`For \(u \in U\): \(\|v - u\|^2 = \|v - P_Uv\|^2 + \|P_Uv - u\|^2\), by Pythagoras.`),
    [3, R`The predictions a line can make form a subspace. Which one is nearest to the data?`],
    mc(R`Fitting a line to data by least squares is…`, R`projecting the data vector onto a subspace`, [R`finding an eigenvalue`, R`inverting a square matrix with no error`, R`choosing two points and joining them`], R`The possible predictions form a subspace. Least squares finds the nearest one.`),
    [2, R`What happens when you project something already in \(U\)?`],
    mc(R`Which is true of \(P = P_U\)?`, R`\(P^2 = P\)`, [R`\(P^2 = I\)`, R`\(P\) is always invertible`, R`\(P^2 = 0\)`], R`Projecting twice does nothing new.`),
    [2, R`Compare the dimensions: take \(\dim U\) from \(\dim V\), twice.`],
    tf(R`\((U^\perp)^\perp = U\) when \(U\) is finite-dimensional.`, true, R`Dimensions match, and \(U \subseteq (U^\perp)^\perp\) straight from the definition.`)
  ]);

  /* ================= stage 6: spectral theorem ================= */
  drill("adj", "The adjoint", 70, [
    [1, R`The adjoint is what \(T\) becomes when you move it to the other side of the inner product.`],
    mc(R`The adjoint \(T^*\) is defined by…`, R`\(\langle Tv, w\rangle = \langle v, T^*w\rangle\) for all \(v, w\)`, [R`\(T^*T = I\)`, R`\(T^*v = \overline{Tv}\)`, R`\(\langle Tv, w\rangle = \langle T^*v, w\rangle\)`], R`Move \(T\) to the other side of the inner product and it becomes \(T^*\).`),
    [1, R`Swap rows and columns.`],
    function (r) { var A = [[nz(r, -4, 4), nz(r, -4, 4)], [nz(r, -4, 4), nz(r, -4, 4)]]; if (A[0][1] === A[1][0]) A[0][1] += A[0][1] === -1 ? 2 : 1; return choice(r, R`\(T\) on \(\mathbb{R}^2\) has matrix \(` + mat(A) + R`\) in the standard basis. What is the matrix of \(T^*\)?`, m(mat([[A[0][0], A[1][0]], [A[0][1], A[1][1]]])), [m(mat(A)), m(mat([[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]])), m(mat([[-A[0][0], -A[1][0]], [-A[0][1], -A[1][1]]]))], "In an orthonormal basis: swap rows and columns, and conjugate each entry (which does nothing to real numbers)."); },
    [2, R`Reflect across the diagonal, then take the conjugate.`],
    function (r) { var a = nz(r, -3, 3), b = nz(r, 1, 4); return choice(r, R`An operator on \(\mathbb{C}^2\) has \(` + cx(a, b) + R`\) in row 1, column 2 (orthonormal basis). What is in row 2, column 1 of the adjoint's matrix?`, m(cx(a, -b)), [m(cx(a, b)), m(cx(-a, b)), m(cx(-a, -b))], "Conjugate transpose: move it across the diagonal and flip the sign of the imaginary part."); },
    [2, R`The order reverses, as it does for inverses.`],
    mc(R`\((ST)^* =\)`, R`\(T^*S^*\)`, [R`\(S^*T^*\)`, R`\(TS\)`, R`\((TS)^*\)`], R`\(\langle STv, w\rangle = \langle Tv, S^*w\rangle = \langle v, T^*S^*w\rangle\). Order reverses, like inverses.`),
    [3, R`\(T^*w = 0\) means \(\langle Tv, w\rangle = 0\) for every \(v\).`],
    mc(R`\(\operatorname{null} T^* =\)`, R`\((\operatorname{range} T)^\perp\)`, [R`\(\operatorname{null} T\)`, R`\(\operatorname{range} T\)`, R`\((\operatorname{null} T)^\perp\)`], R`\(T^*w = 0\) exactly when \(\langle v, T^*w\rangle = \langle Tv, w\rangle = 0\) for all \(v\).`),
    [2, R`The scalar ends up in the second slot. How does it come out of there?`],
    mc(R`\((\lambda T)^* =\)`, R`\(\overline\lambda T^*\)`, [R`\(\lambda T^*\)`, R`\(|\lambda|T^*\)`, R`\(T^*/\lambda\)`], R`The scalar comes out of the second slot conjugated.`),
    [1, R`What happens if you move it across and then back?`],
    tf(R`\((T^*)^* = T\).`, true, R`Move it across and back.`)
  ]);

  drill("sa", "Self-adjoint and normal", 60, [
    [1, R`The word says it: the operator equals its own adjoint.`],
    mc(R`\(T\) is self-adjoint means…`, R`\(T = T^*\)`, [R`\(TT^* = I\)`, R`\(T = -T^*\)`, R`\(T^2 = T\)`], R`\(\langle Tv, w\rangle = \langle v, Tw\rangle\). Think "real number" among operators.`),
    [1, R`Normal is weaker than self-adjoint: \(T\) and \(T^*\) only have to get along.`],
    mc(R`\(T\) is normal means…`, R`\(TT^* = T^*T\)`, [R`\(T = T^*\)`, R`\(TT^* = I\)`, R`\(\|Tv\| = 1\)`], R`Every self-adjoint operator is normal, not the other way round.`),
    [1, R`Compare the two entries off the diagonal.`],
    function (r) { var a = nz(r, -4, 4), b = nz(r, -4, 4), d = nz(r, -4, 4), s = r() < 0.5; return choice(r, R`An operator on \(\mathbb{R}^2\) has matrix \(` + mat([[a, b], [s ? b : b + nz(r, 1, 3), d]]) + R`\) in the standard basis. Is it self-adjoint?`, s ? "Yes" : "No", [s ? "No" : "Yes"], R`Over \(\mathbb{R}\) in an orthonormal basis: self-adjoint means symmetric across the diagonal.`); },
    [2, R`Compute \(\langle Tv, v\rangle\) in two ways, moving \(T\) across.`],
    mc(R`Eigenvalues of a self-adjoint operator are always…`, "real", ["positive", "distinct", R`\(\pm 1\)`], R`\(\lambda\|v\|^2 = \langle Tv, v\rangle = \langle v, Tv\rangle = \overline\lambda\|v\|^2\).`),
    [3, R`For any operator these eigenvectors are independent. Normal gives more.`],
    mc(R`\(T\) is normal, \(Tu = \alpha u\), \(Tv = \beta v\), \(\alpha \ne \beta\). Then…`, R`\(u \perp v\)`, [R`\(u = v\)`, R`\(\|u\| = \|v\|\)`, R`\(\alpha = \overline\beta\)`], R`For a general operator, eigenvectors for distinct eigenvalues are only independent. Normal upgrades that to orthogonal.`),
    [2, R`Find the transpose. Is it the same matrix? Do the two commute?`],
    mc(R`The matrix \(\begin{pmatrix}0&-1\\1&0\end{pmatrix}\) (rotation by 90° on \(\mathbb{R}^2\)) is…`, "normal but not self-adjoint", ["self-adjoint", "neither", "self-adjoint but not normal"], R`\(T^* = -T\), which commutes with \(T\) but is not equal to it.`),
    [3, R`Compare \(\|Tv\|^2 = \langle T^*Tv, v\rangle\) with \(\|T^*v\|^2 = \langle TT^*v, v\rangle\).`],
    mc(R`\(T\) is normal exactly when for every \(v\)…`, R`\(\|Tv\| = \|T^*v\|\)`, [R`\(Tv = T^*v\)`, R`\(\|Tv\| = \|v\|\)`, R`\(\langle Tv, v\rangle = 0\)`], R`\(\|Tv\|^2 = \langle T^*Tv, v\rangle\) and \(\|T^*v\|^2 = \langle TT^*v, v\rangle\).`)
  ]);

  drill("spectral", "The spectral theorem", 80, [
    [2, R`Rotation by 90° is normal but has no real eigenvectors, so over \(\mathbb{R}\) you need more than normal.`],
    mc(R`The <b>real</b> spectral theorem: \(T\) on a real inner product space has an orthonormal basis of eigenvectors exactly when…`, R`\(T\) is self-adjoint`, [R`\(T\) is normal`, R`\(T\) is invertible`, R`\(T\) has \(n\) distinct eigenvalues`], R`Rotation by 90° on \(\mathbb{R}^2\) is normal and has no real eigenvectors.`),
    [2, R`Over \(\mathbb{C}\) the weaker of the two conditions is enough.`],
    mc(R`The <b>complex</b> spectral theorem: \(T\) on a complex inner product space has an orthonormal basis of eigenvectors exactly when…`, R`\(T\) is normal`, [R`\(T\) is self-adjoint`, R`always`, R`\(T\) is invertible`], R`Over \(\mathbb{C}\), normal is enough.`),
    [1, R`Multiply the matrix by the vector and compare with the vector.`],
    function (r) { var a = nz(r, -4, 5), b = nz(r, 1, 4), big = r() < 0.5; return num(R`\(T\) on \(\mathbb{R}^2\) has matrix \(` + mat([[a, b], [b, a]]) + R`\). Its eigenvectors are \((1, 1)\) and \((1, -1)\). What is the eigenvalue for \(` + (big ? "(1, 1)" : "(1, -1)") + R`\)?`, big ? a + b : a - b, R`Apply the matrix: \(` + (big ? v([a + b, a + b]) : v([a - b, b - a])) + R`\). Note that the two eigenvectors are orthogonal, as the theorem promises.`); },
    [1, R`What do you know about eigenvectors of a self-adjoint operator with different eigenvalues?`],
    mc(R`Symmetric real matrix, two eigenvectors with different eigenvalues. Their inner product is…`, "0", ["1", "the product of the eigenvalues", "impossible to say"], "Self-adjoint, so they are orthogonal."),
    [2, R`What does "orthonormal" add to "basis of eigenvectors"?`],
    mc(R`"Orthonormal basis of eigenvectors" is stronger than "diagonalizable" because…`, R`the eigenvectors can also be chosen perpendicular with length 1`, ["the eigenvalues must be distinct", "the matrix must be invertible", "it only works in dimension 2"], R`\(\begin{pmatrix}1&1\\0&2\end{pmatrix}\) is diagonalizable, but its eigenvectors \((1,0)\) and \((1,1)\) are not orthogonal.`),
    [3, R`Write \(Tv\) in the basis, then take the inner product with \(v\). Only matching terms survive.`],
    function (r) { var e = distinct(r, 2, 1, 5), c = nz(r, 1, 3), d = nz(r, 1, 3); return num(R`\(e_1, e_2\) is an orthonormal basis with \(Te_1 = ` + (e[0] === 1 ? "" : e[0]) + R`e_1\), \(Te_2 = ` + (e[1] === 1 ? "" : e[1]) + R`e_2\). For \(v = ` + lin([c, d], ["e_1", "e_2"]) + R`\), what is \(\langle Tv, v\rangle\)?`, e[0] * c * c + e[1] * d * d, R`\(\sum \lambda_k|a_k|^2 = ` + e[0] + R`\cdot` + (c * c) + " + " + e[1] + R`\cdot` + (d * d) + R`\).`); },
    [1, R`A symmetric real matrix is self-adjoint. What does the spectral theorem give?`],
    tf(R`Every symmetric real matrix is diagonalizable.`, true, R`It is the matrix of a self-adjoint operator on \(\mathbb{R}^n\). A remarkable fact: you can see it is symmetric at a glance, and that guarantees \(n\) perpendicular eigenvectors.`),
    [3, R`Over \(\mathbb{C}\) the adjoint does something more than swap rows and columns.`],
    tf(R`Every symmetric <b>complex</b> matrix (equal to its plain transpose) is self-adjoint.`, false, R`Over \(\mathbb{C}\) the adjoint is the <b>conjugate</b> transpose. \(\begin{pmatrix}i\end{pmatrix}\) is symmetric, not self-adjoint.`)
  ]);

  D._tools = { rank: rank, mul: mul, dot: dot };
  Object.defineProperty(D, "_tools", { enumerable: false });
  return D;
})();
if (typeof module !== "undefined") module.exports = { LA_DRILLS: LA_DRILLS };
