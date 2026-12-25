/* ============================================================
   LINEAR ALGEBRA (MATH 250): lessons, part 1
   Stages 0 to 3: the language of proofs, vector spaces, bases and
   dimension, linear maps. Everything up to the midterm.
   Written for someone who has never written a proof. Every lesson
   carries `due`, the class it prepares you for, and `sec`, the
   reading it goes with; the planner paces the path from them.
   ============================================================ */
var LA_LESSONS = {}, LA_R = String.raw;
/* block shorthands, shared with part 2 */
function laP(x) { return { t: "p", x: x }; }
function laW(x) { return { t: "warn", x: x }; }
function laDef(x, note) { return { t: "rule", x: x, note: note }; }
function laEx(title, steps, punch) { return { t: "ex", title: title, steps: steps, punch: punch }; }
function laTbl(head, rows, caption) { return { t: "tbl", head: head, rows: rows, caption: caption }; }
/* a proof revealed one line at a time: [what you write, why you may write it] */
function laPf(title, claim, steps) { return { t: "proof", title: title, claim: claim, steps: steps }; }
/* a small plane: arrows [x, y, label, colour, fromX, fromY], lines through 0 [dx, dy, colour], extra lines [x, y, dx, dy, colour] */
function laFig(o) {
  var u = 24, N = 5, H = 4, X = function (x) { return (N + x) * u; }, Y = function (y) { return (H - y) * u; }, s = "", i;
  for (i = -N; i <= N; i++) s += '<line x1="' + X(i) + '" x2="' + X(i) + '" y1="0" y2="' + 2 * H * u + '" stroke="var(--rule)" stroke-width="' + (i ? 0.6 : 1.6) + '"/>';
  for (i = -H; i <= H; i++) s += '<line y1="' + Y(i) + '" y2="' + Y(i) + '" x1="0" x2="' + 2 * N * u + '" stroke="var(--rule)" stroke-width="' + (i ? 0.6 : 1.6) + '"/>';
  (o.lines || []).forEach(function (l) { s += '<line x1="' + X(l[0] - 12 * l[2]) + '" y1="' + Y(l[1] - 12 * l[3]) + '" x2="' + X(l[0] + 12 * l[2]) + '" y2="' + Y(l[1] + 12 * l[3]) + '" stroke="' + l[4] + '" stroke-width="2" opacity=".55"' + (l[5] ? ' stroke-dasharray="5 4"' : "") + '/>'; });
  (o.arrows || []).forEach(function (a) {
    var x0 = a[4] || 0, y0 = a[5] || 0, dx = (a[0] - x0) * u, dy = -(a[1] - y0) * u, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, ex = X(a[0]), ey = Y(a[1]);
    s += '<line x1="' + X(x0) + '" y1="' + Y(y0) + '" x2="' + (ex - 7 * ux) + '" y2="' + (ey - 7 * uy) + '" stroke="' + a[3] + '" stroke-width="2.4"/><path d="M' + ex + " " + ey + "L" + (ex - 9 * ux - 4.5 * uy) + " " + (ey - 9 * uy + 4.5 * ux) + "L" + (ex - 9 * ux + 4.5 * uy) + " " + (ey - 9 * uy - 4.5 * ux) + 'Z" fill="' + a[3] + '"/>';
    if (a[2]) {
      /* a label that would run off the edge is pulled in and lifted above the arrowhead */
      var lx = ex + 8 * ux + (ux < -0.3 ? -14 : 3), ly = ey + 10 * uy + 4, max = 2 * N * u - 7.9 * a[2].length - 4;
      if (lx > max) { lx = max; ly = ey - 12; }
      s += '<text x="' + lx + '" y="' + ly + '" font-size="13" fill="' + a[3] + '">' + a[2] + '</text>';
    }
  });
  return { t: "fig", svg: '<svg viewBox="0 0 ' + 2 * N * u + " " + 2 * H * u + '" role="img" aria-label="' + o.alt + '">' + s + "</svg>", caption: o.caption };
}
/* id, class date it is due for, reading, title, subtitle, gist, blocks, the thing to memorise, how to attack the drill */
function laAdd(id, due, sec, title, sub, gist, blocks, key, how) {
  var L = { id: "la_" + id, mode: id, pass: 6, of: 8, due: due, sec: sec, title: title, sub: sub, gist: gist, blocks: blocks.slice() };
  if (key) L.blocks.push({ t: "key", x: key });
  if (how) L.blocks.push({ t: "how", drill: LA_DRILLS[id] ? LA_DRILLS[id].name : "", steps: how });
  LA_LESSONS[L.id] = L;
  return L;
}

(function () {
  var R = LA_R, P = laP, W = laW, Def = laDef, Ex = laEx, Tbl = laTbl, Pf = laPf, Fig = laFig;
  var BLUE = "var(--blue)", RED = "var(--red)", GREEN = "var(--green)";

  /* ================= stage 0 ================= */
  LA_LESSONS.la_start = { id: "la_start", mode: "none", due: "2027-01-04", sec: "Syllabus", title: "Start here: what this course is", sub: "And how to survive it from zero", gist: "This is a proof course about vector spaces, not a course about crunching matrices. It assumes no linear algebra. It does move fast, so use the days before January 4.",
    blocks: [
      P(R`Most first courses in linear algebra teach you to push numbers around in grids. This one, and Axler's book, ask a different question: <b>why</b> do those methods work, and what else do they work for? You will meet a handful of definitions, and then prove things about them. The arithmetic stays small. The thinking is the hard part, and it is a new kind of thinking for almost everyone in the room.`),
      P(R`Nothing here needs calculus beyond "the derivative of \(x^2\) is \(2x\)", which appears in examples. What you do need is comfort with sets, functions and the way proofs are written. The book assumes it. Stage 0 of this path teaches it.`),
      Tbl(["Graded part", "Weight", "What it tests", "What to use here"], [
        ["Reading quizzes", "25%", "Recall of the reading, at the start of most classes. Usually completion; occasionally graded for accuracy. Three lowest dropped.", "The lesson for that class, then its recall card in reviews"],
        ["Homework presentations", "25%", "Explaining three problems per set at a whiteboard without notes", "Apply › Whiteboard"],
        ["Midterm, Mon Feb 8", "25%", "The schedule reaches §3E by then", "Stage 3's review, Apply › Timed set"],
        ["Final, Tue Mar 16, 3:00 pm", "25%", "The course", "The last review, Apply › Timed set"]
      ], "To earn a B− or higher you need at least a B− on the midterm or the final, as well as the overall grade."),
      Ex("How to do one class", [
        "<b>Two days before:</b> do the lesson here first. It gives you the idea in plain words and one or two examples.",
        "<b>Then read the section</b> in the book (or the instructor's notes for the first two). Read with a pencil. A page can take 20 minutes, and that is normal.",
        "<b>At every definition, stop</b> and make one example that fits and one that fails.",
        "<b>At every proof,</b> cover it, try the first line yourself, then uncover one line at a time and say why each is allowed.",
        "<b>Before homework is presented,</b> explain your three problems out loud to an empty room, with no notes. Where you stall is what to fix."
      ]),
      W("Being stuck for 30 minutes on one problem is the ordinary experience of this course, not a sign you are behind. Office hours are Tuesday and Thursday, 2:30–3:30. Going in week 1 with “here is where I got stuck” is exactly what they are for."),
      P("This path has a lesson for every section on the syllabus. The first two classes use the instructor's own notes, which this app has not seen, so those lessons teach the standard material on the same topics. Where the notes differ, follow the notes.")
    ] };

  laAdd("sets", "2027-01-04", "Before class", "Reading the notation", "Sets, elements, for all, there exists", "Half of what makes the book look hard is notation. There are about ten symbols, and each one is short for a plain English phrase.", [
    P(R`A <b>set</b> is a collection of things. The things are its <b>elements</b>. \(\{1, 2, 3\}\) is a set with three elements. \(\mathbb{R}\) is the set of all real numbers: every number on the number line.`),
    Tbl(["You see", "You say", "Example"], [
      [R`\(x \in A\)`, R`\(x\) is in \(A\)`, R`\(2 \in \{1,2,3\}\)`],
      [R`\(x \notin A\)`, R`\(x\) is not in \(A\)`, R`\(5 \notin \{1,2,3\}\)`],
      [R`\(A \subseteq B\)`, R`every element of \(A\) is in \(B\)`, R`\(\{1,2\} \subseteq \{1,2,3\}\)`],
      [R`\(\{x \in A : \dots\}\)`, R`the \(x\) in \(A\) such that…`, R`\(\{x \in \mathbb{R} : x \gt 0\}\)`],
      [R`\(A \cap B\)`, "in both", R`\(\{1,2\} \cap \{2,3\} = \{2\}\)`],
      [R`\(A \cup B\)`, "in at least one", R`\(\{1,2\} \cup \{2,3\} = \{1,2,3\}\)`],
      [R`\(\varnothing\)`, "the empty set", "no elements at all"],
      [R`\(\mathbb{R}^2\)`, "all pairs of real numbers", R`\((3, -1) \in \mathbb{R}^2\)`],
      [R`\(\mathbb{C}\)`, "the complex numbers", R`\(2 + 3i\)`],
      [R`\(\mathbb{F}\)`, R`\(\mathbb{R}\) or \(\mathbb{C}\), either one`, "Axler's shorthand"]
    ]),
    Ex(R`Reading \(\{(x, y) \in \mathbb{R}^2 : y = 2x\}\)`, [
      R`Left of the colon: the things are pairs \((x, y)\) of real numbers.`,
      R`Right of the colon: the test a pair must pass, \(y = 2x\).`,
      R`\((3, 6)\) passes, since \(6 = 2 \cdot 3\). \((3, 5)\) fails.`,
      R`So the set is a line through the origin. A picture and a set-builder line are two descriptions of one thing.`
    ], "Left of the colon: what kind of thing. Right of the colon: the test."),
    P(R`Two phrases do most of the work in every definition. <b>For every</b> \(v \in V\) means the claim must hold whatever \(v\) someone hands you. <b>There exists</b> \(v \in V\) means you only have to produce one. Their order matters. "For every lock there is a key that opens it" is ordinary. "There is a key that opens every lock" is a master key.`),
    Pf("Your first proof", R`Let \(A = \{(x, y) \in \mathbb{R}^2 : y = 2x\}\) and \(B = \{(t, 2t) : t \in \mathbb{R}\}\). Then \(A = B\).`, [
      [R`Let \((x, y) \in A\).`, R`To show \(A \subseteq B\), start with any element of \(A\).`],
      [R`Then \(y = 2x\), so \((x, y) = (x, 2x)\).`, R`That is what being in \(A\) tells us.`],
      [R`This has the form \((t, 2t)\) with \(t = x\), so \((x, y) \in B\).`, R`That is the test for \(B\). So \(A \subseteq B\).`],
      [R`Now let \((t, 2t) \in B\).`, R`Second half: \(B \subseteq A\).`],
      [R`Its second entry is twice its first, so it is in \(A\). Hence \(A = B\).`, "Both containments hold."]
    ]),
    W(R`\(\in\) and \(\subseteq\) are different. \(2 \in \{1, 2\}\), while \(\{2\} \subseteq \{1, 2\}\). An element goes left of \(\in\), a set goes left of \(\subseteq\).`)
  ], R`To show \(A \subseteq B\): let \(x \in A\) be arbitrary and show \(x \in B\). To show \(A = B\): show \(A \subseteq B\) and \(B \subseteq A\).`, [
    "Translate the symbols into a full English sentence before looking at the options.",
    "For “which is in the set”, run the test on each option.",
    "For “for every / there exists”, ask who picks first."
  ]);

  laAdd("vectors", "2027-01-04", "Axler 1A, background", R`Vectors in ℝⁿ`, "Add, scale, combine", R`A vector in ℝⁿ is a list of n numbers. You can do two things with vectors: add them and multiply them by a number. The whole course grows out of those two operations.`, [
    P(R`\(\mathbb{R}^2\) is the set of pairs \((x, y)\), \(\mathbb{R}^3\) the set of triples, and \(\mathbb{R}^n\) the set of lists of \(n\) numbers. Picture \((3, 1)\) as an arrow from the origin: 3 right, 1 up.`),
    Def(R`\[(x_1, \dots, x_n) + (y_1, \dots, y_n) = (x_1 + y_1, \dots, x_n + y_n)\] \[c\,(x_1, \dots, x_n) = (cx_1, \dots, cx_n)\]`, "Both work slot by slot. The number c is called a scalar, because it scales the arrow."),
    Fig({ alt: "Vector addition tip to tail", arrows: [[3, 1, "u", BLUE], [1, 2, "v", RED], [4, 3, "u + v", GREEN], [4, 3, "", RED, 3, 1]], caption: "u = (3, 1), v = (1, 2). Walk along u, then along v: you arrive at u + v = (4, 3)." }),
    Ex("A linear combination", [
      R`Take \(v_1 = (1, 2)\) and \(v_2 = (3, -1)\). Compute \(2v_1 - v_2\).`,
      R`Scale: \(2v_1 = (2, 4)\) and \(-v_2 = (-3, 1)\).`,
      R`Add: \((2 - 3,\ 4 + 1) = (-1, 5)\).`
    ], R`"Scale some vectors, then add" is called a linear combination. It is the most important phrase in the course.`),
    Ex("Going backwards", [
      R`Can \((5, 3)\) be written as \(a(1, 1) + b(1, -1)\)?`,
      R`Slot by slot: \(a + b = 5\) and \(a - b = 3\).`,
      R`Add the equations: \(2a = 8\), so \(a = 4\) and \(b = 1\).`,
      R`Check: \(4(1,1) + 1(1,-1) = (5, 3)\).`
    ], "“Is this vector a combination of those?” always turns into a system of equations. The next lesson solves them."),
    W(R`There is no rule here for multiplying two vectors to get a vector. If you find yourself writing \(uv\), stop.`)
  ], R`A <b>linear combination</b> of \(v_1, \dots, v_m\) is any vector \(a_1v_1 + \cdots + a_mv_m\), where the \(a\)'s are scalars.`, [
    "Scale first, then add, one slot at a time.",
    "To find unknown scalars, write one equation per slot."
  ]);

  laAdd("systems", "2027-01-04", "Before class", "Solving linear systems", "Elimination, and counting solutions", "Every concrete question in the course ends in a small system of linear equations. Get these automatic now and you can keep your attention on the ideas later.", [
    P("A linear equation has unknowns multiplied by numbers and added up: no products of unknowns, no squares. A system is several at once, and a solution must satisfy all of them."),
    Ex("Elimination", [
      R`Solve \(x + 2y = 7\) and \(3x - y = 7\).`,
      R`Subtract 3 times the first from the second to remove \(x\): \(-7y = -14\).`,
      R`So \(y = 2\). Put it back in the first: \(x = 7 - 4 = 3\).`,
      R`Check in <b>both</b>: \(3 + 4 = 7\) and \(9 - 2 = 7\).`
    ], "Remove one unknown, solve, substitute back, check."),
    P(R`You may swap equations, multiply one by a <b>nonzero</b> number, or add a multiple of one to another. Each can be undone, so none of them changes the solutions.`),
    Ex("When there are free variables", [
      R`Solve \(x + y + z = 0\) and \(y - z = 0\).`,
      R`The second says \(y = z\). The first then says \(x = -2z\).`,
      R`Nothing pins down \(z\), so it is <b>free</b>. Call it \(t\).`,
      R`Solutions: \((-2t, t, t) = t(-2, 1, 1)\) for any \(t\). A line through the origin.`
    ], "Free variables count how big the solution set is. This becomes “dimension”."),
    Tbl(["Elimination ends with", "Number of solutions"], [
      ["every unknown pinned down", "exactly one"],
      ["a free variable and no contradiction", "infinitely many"],
      [R`an impossible line such as \(0 = 3\)`, "none"]
    ], "One, none, or infinitely many. Never exactly two."),
    P(R`A system whose right sides are all 0 is <b>homogeneous</b>. Setting everything to 0 always solves it. When there are more unknowns than equations, some variable stays free, so there are other solutions too.`)
  ], "A homogeneous system always has the zero solution. With more unknowns than equations, it also has a nonzero one.", [
    "Eliminate one unknown, solve, substitute back, and check in every equation.",
    "If the left sides are multiples of each other, compare the right sides."
  ]);

  laAdd("proof", "2027-01-04", "Before class", "What a proof is", "Openings, counterexamples and common mistakes", "A proof is an explanation, in complete sentences, that leaves no gap for a doubtful reader. The first line is nearly always decided by the shape of the claim.", [
    P("You write a proof the way you would convince a careful friend: say what you are assuming, take small steps, and give a reason for each. The best news for a beginner is that the opening line is mechanical. Look at the shape of the statement, and copy the matching opening."),
    Tbl(["The claim looks like", "Open with", "You are done when"], [
      [R`For every \(v \in V\), …`, R`"Let \(v \in V\)." (any one, nothing else assumed)`, R`the claim holds for that \(v\)`],
      ["If P, then Q", "“Suppose P.”", "you reach Q"],
      ["P if and only if Q", "Two proofs: suppose P, reach Q. Then suppose Q, reach P.", "both are done"],
      [R`There exists \(v\) with …`, "Produce one, and check it", "the check passes"],
      ["There is only one …", "“Suppose a and b both work.”", R`you reach \(a = b\)`],
      [R`\(A \subseteq B\)`, R`"Let \(x \in A\)."`, R`you reach \(x \in B\)`],
      ["Every … does …, and you think it is false", "Give one specific example", "the example breaks the claim"]
    ]),
    Pf("A direct proof", "If m and n are even integers, then m + n is even.", [
      [R`Suppose \(m\) and \(n\) are even.`, "“If P then Q”: assume P."],
      [R`Then \(m = 2a\) and \(n = 2b\) for some integers \(a, b\).`, "Unpack the definition of even. Most proofs begin by unpacking definitions."],
      [R`So \(m + n = 2a + 2b = 2(a + b)\).`, "Algebra, aimed at the form “2 times an integer”."],
      [R`Since \(a + b\) is an integer, \(m + n\) is even.`, "The definition of even, now used in the other direction."]
    ]),
    P(R`Two indirect methods. The <b>contrapositive</b> of "if P then Q" is "if not Q then not P". It says the same thing, so you can prove it instead. <b>Contradiction</b>: assume P is true and Q is false, and reach something impossible.`),
    Pf("A proof by contrapositive", R`If \(n^2\) is even, then \(n\) is even.`, [
      [R`We show: if \(n\) is odd, then \(n^2\) is odd.`, "The contrapositive. Starting from n² is awkward; starting from n is easy."],
      [R`Suppose \(n = 2k + 1\).`, "Definition of odd."],
      [R`Then \(n^2 = 4k^2 + 4k + 1 = 2(2k^2 + 2k) + 1\), which is odd.`, "Aim at the form “2 times an integer, plus 1”."]
    ]),
    Tbl(["Mistake", "What it looks like"], [
      ["Checking an example", "“For instance v = (1, 2) works.” That shows it can happen, not that it always does."],
      ["Proving the converse", "Asked for “P implies Q”, you assumed Q."],
      ["Assuming the goal", "The first line is what you were asked to prove."],
      ["A symbol from nowhere", R`Using \(a\) without saying "let \(a\) be…" or "for some \(a\)".`]
    ], "Identifying gaps like these in a proposed proof is one of the course's stated goals."),
  ], "For “for all”: let one be arbitrary. For “if P then Q”: suppose P. For “only one”: suppose two. To disprove “every”: one counterexample.", [
    "Name the shape of the claim first, then pick the opening.",
    "For “what is wrong with this proof”, read the first line: is it something you are allowed to assume?"
  ]);

  laAdd("functions", "2027-01-04", "Before class", "Functions: one-to-one and onto", "Injective, surjective, inverse", "A linear map is a function with extra rules, so you need the function words first. Two of them, injective and surjective, are used every week.", [
    P(R`\(f : X \to Y\) means: \(f\) takes each element \(x\) of \(X\) (the <b>domain</b>) and gives back exactly one element \(f(x)\) of \(Y\) (the <b>codomain</b>). The outputs that really occur form the <b>range</b>. The range may be smaller than \(Y\).`),
    Def(R`<b>Injective</b> (one-to-one): \(f(x) = f(y)\) implies \(x = y\).<br><b>Surjective</b> (onto): for every \(y \in Y\) there is an \(x \in X\) with \(f(x) = y\).`, "Injective: no two inputs collide. Surjective: nothing in Y is missed."),
    Tbl(["Function", "Injective?", "Surjective?"], [
      [R`\(\mathbb{R} \to \mathbb{R}\), \(x \mapsto 2x + 1\)`, "yes", "yes"],
      [R`\(\mathbb{R} \to \mathbb{R}\), \(x \mapsto x^2\)`, R`no: \(1\) and \(-1\) collide`, R`no: \(-1\) is missed`],
      [R`\(\mathbb{R}^2 \to \mathbb{R}\), \((x, y) \mapsto x\)`, R`no: \((1,0)\) and \((1,5)\) collide`, "yes"],
      [R`\(\mathbb{R} \to \mathbb{R}^2\), \(x \mapsto (x, 0)\)`, "yes", R`no: \((0,1)\) is missed`]
    ]),
    Pf("The standard shape of both proofs", R`\(f : \mathbb{R} \to \mathbb{R}\), \(f(x) = 2x + 1\) is injective and surjective.`, [
      [R`Suppose \(f(x) = f(y)\).`, "Injective proofs always open like this."],
      [R`Then \(2x + 1 = 2y + 1\), so \(x = y\). So \(f\) is injective.`, "Reach x = y."],
      [R`Now let \(y \in \mathbb{R}\).`, "Surjective proofs always open with an arbitrary target."],
      [R`Put \(x = (y - 1)/2\). Then \(f(x) = y\). So \(f\) is surjective.`, "Produce the input. You find it on scratch paper by solving f(x) = y."]
    ]),
    P(R`<b>Composition</b> \(g \circ f\) means do \(f\), then \(g\): \((g \circ f)(x) = g(f(x))\). Read it right to left. In this course it is written \(gf\), like a product. A function that is both injective and surjective has an <b>inverse</b>, which undoes it.`),
    W("“Not injective” does not mean “surjective”. They answer different questions, and all four combinations happen.")
  ], R`Injective: \(f(x) = f(y)\) implies \(x = y\). Surjective: every \(y\) in the codomain is \(f(x)\) for some \(x\) in the domain.`, [
    "For injective, look for two inputs with the same output.",
    "For surjective, look for a target nothing reaches. Check the codomain: it is part of the question."
  ]);

  laAdd("complex", "2027-01-04", "Axler 1A, background", "Complex numbers", "Just enough", R`The book proves things for \(\mathbb{R}\) and \(\mathbb{C}\) at the same time. You need to add, multiply, conjugate and take absolute values. Nothing more.`, [
    P(R`A complex number is \(a + bi\) with \(a, b\) real and \(i^2 = -1\). Add them part by part. Multiply by expanding brackets and replacing \(i^2\) with \(-1\).`),
    Ex("Multiply", [
      R`\((2 + 3i)(1 - 4i) = 2 - 8i + 3i - 12i^2\)`,
      R`\(-12i^2 = 12\), so this is \(14 - 5i\).`
    ]),
    Def(R`<b>Conjugate:</b> \(\overline{a + bi} = a - bi\). <b>Absolute value:</b> \(|a + bi| = \sqrt{a^2 + b^2}\). \[z\overline z = |z|^2\]`, "The product of a number with its conjugate is real and never negative. That is why conjugates appear in Chapter 6."),
    P(R`Why bother? The polynomial \(x^2 + 1\) has no real roots, but over \(\mathbb{C}\) it has two, \(i\) and \(-i\). In fact every nonconstant polynomial has a root in \(\mathbb{C}\). In February, that fact will produce eigenvalues.`),
    P(R`When a page says \(\mathbb{F}\), read "real numbers" the first time through. Go back and ask what changes for \(\mathbb{C}\) on the second reading. Usually nothing does.`)
  ], R`\(i^2 = -1\). \(\overline{a + bi} = a - bi\). \(z\overline z = |z|^2 = a^2 + b^2\). \(\mathbb{F}\) means \(\mathbb{R}\) or \(\mathbb{C}\).`, [
    R`Expand all four terms, then replace \(i^2\) by \(-1\).`,
    "Conjugating changes only the sign of the imaginary part."
  ]);

  /* ================= stage 1 ================= */
  laAdd("vs", "2027-01-06", "Notes 1 (Axler 1B)", "Vector spaces are everywhere", "The definition, and why it is so general", R`A vector space is any set where you can add and scale and the usual rules hold. Lists of numbers qualify. So do polynomials, functions and solutions of differential equations.`, [
    P(R`In \(\mathbb{R}^n\) you add and scale. But you can also add two polynomials, or multiply a polynomial by 3. You can add two functions. Each time the same rules hold. So mathematicians wrote down the rules once, and gave the name <b>vector space</b> to anything that obeys them. Prove something from the rules, and you have proved it for all of these at once.`),
    Def(R`A <b>vector space</b> over \(\mathbb{F}\) is a set \(V\) with an addition (\(u + v \in V\)) and a scalar multiplication (\(av \in V\)) such that, for all \(u, v, w \in V\) and \(a, b \in \mathbb{F}\):<br>
      1. \(u + v = v + u\)<br>2. \((u + v) + w = u + (v + w)\) and \((ab)v = a(bv)\)<br>3. there is \(0 \in V\) with \(v + 0 = v\)<br>4. for each \(v\) there is \(w \in V\) with \(v + w = 0\)<br>5. \(1v = v\)<br>6. \(a(u + v) = au + av\) and \((a + b)v = av + bv\)`, "Read it as: adding and scaling behave the way you expect. The elements of V are called vectors, whatever they are."),
    Tbl(["Vector space", "A vector in it", "Its zero vector"], [
      [R`\(\mathbb{R}^3\)`, R`\((1, -2, 5)\)`, R`\((0, 0, 0)\)`],
      [R`\(\mathcal P(\mathbb{R})\), polynomials`, R`\(3x^2 - x + 1\)`, "the polynomial 0"],
      [R`\(\mathcal P_m(\mathbb{R})\), degree at most \(m\)`, R`\(4 + x\)`, "the polynomial 0"],
      [R`functions \(\mathbb{R} \to \mathbb{R}\)`, R`\(\sin\)`, "the function that is always 0"],
      [R`solutions of \(y'' = -y\)`, R`\(2\cos x - \sin x\)`, "the function 0"],
      [R`\(\mathbb{F}^\infty\), infinite lists`, R`\((1, 2, 3, \dots)\)`, R`\((0, 0, 0, \dots)\)`]
    ]),
    P(R`Now the first proofs. They look silly: surely \(0v = 0\)? The point is that \(V\) could be anything, so "surely" is not available. You have six rules and nothing else.`),
    Pf(R`Zero times a vector`, R`\(0v = 0\) for every \(v \in V\).`, [
      [R`Let \(v \in V\).`, "The claim is “for every v”."],
      [R`\(0v = (0 + 0)v\)`, R`\(0 = 0 + 0\) for numbers.`],
      [R`\(\phantom{0v} = 0v + 0v\)`, "Distributive property. It is the only rule linking scalars and vector addition, so it had to be used."],
      [R`Add the additive inverse of \(0v\) to both sides: \(0 = 0v\).`, "Rule 4 says the inverse exists."]
    ]),
    W(R`In that line, the \(0\) in \(0v\) is a <b>number</b> and the \(0\) on the other side is a <b>vector</b>. The book uses one symbol for both. Ask which is which every time.`),
    P(R`Other quick consequences, each proved the same way: the zero vector is unique, additive inverses are unique, \(a0 = 0\), and \((-1)v = -v\).`)
  ], R`A vector space is a set with addition and scalar multiplication satisfying: commutativity, associativity, a zero vector, additive inverses, \(1v = v\), and the distributive properties.`, [
    "Ask of each set: can I add two and stay inside? Can I scale and stay inside? Is 0 there?",
    "In a proof, name the rule used in each equality."
  ]);

  laAdd("sub", "2027-01-06", "Notes 1 (Axler 1C)", "Subspaces", "A three-line test", "A subspace is a vector space sitting inside a bigger one. You check three things, not all six rules. This is the first kind of proof you will be asked to write alone.", [
    P(R`Take a plane through the origin in \(\mathbb{R}^3\). Add two vectors in it and you stay in it. Scale one and you stay in it. So the plane is a vector space of its own. A plane that <b>misses</b> the origin is not: it does not even contain 0.`),
    Def(R`\(U \subseteq V\) is a <b>subspace</b> of \(V\) exactly when<br>1. \(0 \in U\)<br>2. \(u, w \in U\) implies \(u + w \in U\)<br>3. \(a \in \mathbb{F}\), \(u \in U\) implies \(au \in U\)`, "The other rules hold automatically because they hold in all of V."),
    Fig({ alt: "A line through the origin and a parallel line", lines: [[0, 0, 2, 1, GREEN], [0, 2, 2, 1, RED, 1]], arrows: [[2, 1, "u", GREEN], [4, 2, "2u", GREEN]], caption: "Green, through 0: a subspace. Red, dashed: the same slope but it misses 0, so not a subspace." }),
    Pf("Model proof: copy this layout", R`\(U = \{(x, y, z) \in \mathbb{R}^3 : x + 2y - z = 0\}\) is a subspace of \(\mathbb{R}^3\).`, [
      [R`\(0 + 2\cdot0 - 0 = 0\), so \((0,0,0) \in U\).`, "Condition 1. Always check this first."],
      [R`Let \(u = (x, y, z) \in U\) and \(w = (x', y', z') \in U\).`, "Condition 2 starts with two arbitrary elements."],
      [R`So \(x + 2y - z = 0\) and \(x' + 2y' - z' = 0\).`, "What membership tells us."],
      [R`\(u + w = (x + x', y + y', z + z')\), and \((x + x') + 2(y + y') - (z + z') = (x + 2y - z) + (x' + 2y' - z') = 0 + 0 = 0\).`, "Run the test on the sum, and regroup so the two known zeros appear."],
      [R`So \(u + w \in U\).`, "Condition 2 done."],
      [R`Let \(a \in \mathbb{R}\). Then \(ax + 2(ay) - az = a(x + 2y - z) = a\cdot 0 = 0\), so \(au \in U\).`, "Condition 3. All three hold, so U is a subspace."]
    ]),
    Tbl(["Not a subspace", "What fails"], [
      [R`\(\{(x, y) : x + y = 1\}\)`, R`\(0\) is missing`],
      [R`\(\{(x, y) : x \ge 0\}\)`, R`scaling by \(-1\)`],
      [R`\(\{(x, y) : xy = 0\}\)`, R`addition: \((1,0) + (0,1)\)`]
    ], "To show something is not a subspace, one specific failure is enough. Give actual numbers."),
    P(R`The subspaces of \(\mathbb{R}^2\) are \(\{0\}\), the lines through 0, and \(\mathbb{R}^2\). In \(\mathbb{R}^3\), add the planes through 0. Subspaces of function spaces cannot be drawn, but the same three lines check them: \(\{f : f(3) = 0\}\) is one.`)
  ], R`\(U \subseteq V\) is a subspace when \(0 \in U\), \(U\) is closed under addition, and \(U\) is closed under scalar multiplication.`, [
    "Try 0 first. A nonzero constant in the condition usually kills it at once.",
    "Then look for squares, products, inequalities and absolute values: these break closure.",
    "Conditions of the form “linear expression = 0” give subspaces."
  ]);

  laAdd("sum", "2027-01-08", "Notes 2 (Axler 1C)", "Sums of subspaces", "Combining two subspaces into one", "The union of two subspaces is usually not a subspace. The sum is the repair: everything you can reach by adding one vector from each.", [
    P(R`Take the two axes in \(\mathbb{R}^2\). Each is a subspace. Their union is not, because \((1,0) + (0,1) = (1,1)\) is on neither. If you want a subspace containing both, you must include all such sums. That is the definition.`),
    Def(R`\[U + W = \{u + w : u \in U,\ w \in W\}\]`, "For more subspaces: all sums with one vector from each."),
    Tbl([R`In \(\mathbb{R}^3\)`, R`\(U + W\)`], [
      [R`two different lines through 0`, "the plane containing them"],
      [R`a plane through 0 and a line through 0 not in it`, R`all of \(\mathbb{R}^3\)`],
      [R`two different planes through 0`, R`all of \(\mathbb{R}^3\)`],
      [R`\(U\) and a subspace of \(U\)`, R`\(U\)`]
    ]),
    Pf("The sum is the smallest", R`\(U + W\) is a subspace, and any subspace \(X\) that contains both \(U\) and \(W\) contains \(U + W\).`, [
      [R`\(0 = 0 + 0 \in U + W\).`, "0 is in U and in W."],
      [R`Let \(u_1 + w_1\) and \(u_2 + w_2\) be in \(U + W\). Their sum is \((u_1 + u_2) + (w_1 + w_2)\).`, "Regroup: U-parts together, W-parts together."],
      [R`Here \(u_1 + u_2 \in U\) and \(w_1 + w_2 \in W\), so the sum is in \(U + W\). Likewise \(a(u + w) = au + aw \in U + W\).`, "U and W are closed. So U + W is a subspace."],
      [R`Now let \(X\) be a subspace containing \(U\) and \(W\), and let \(u + w \in U + W\).`, "Second claim."],
      [R`Then \(u \in X\) and \(w \in X\), so \(u + w \in X\).`, "X is closed under addition. Hence U + W ⊆ X."]
    ]),
    Ex("Working out a sum", [
      R`\(U = \{(x, x, 0)\}\) and \(W = \{(0, y, z)\}\) in \(\mathbb{R}^3\).`,
      R`A typical sum is \((x,\ x + y,\ z)\).`,
      R`Can it be any \((a, b, c)\)? Take \(x = a\), \(y = b - a\), \(z = c\). Yes.`,
      R`So \(U + W = \mathbb{R}^3\).`
    ], "Write a typical element, then ask what it can be."),
    W(R`Use different letters for the two subspaces' variables. Writing both as \((x, \dots)\) secretly forces them to be linked.`)
  ], R`\(U + W = \{u + w : u \in U, w \in W\}\). It is the smallest subspace containing both \(U\) and \(W\).`, [
    "Write a typical element of each with different letters, and add.",
    R`To show \(u \in U + W\), write \(u = u + 0\).`
  ]);

  laAdd("direct", "2027-01-08", "Notes 2 (Axler 1C)", "Direct sums", "When the pieces are unique", "A sum is direct when each vector splits into pieces in only one way. For two subspaces that comes down to one question: do they share anything besides 0?", [
    P(R`Every \((x, y) \in \mathbb{R}^2\) is (something on the \(x\)-axis) + (something on the \(y\)-axis), and there is only one way to do it: \((x, 0) + (0, y)\). That uniqueness is what "direct" means. It lets you study a big space by studying its pieces separately.`),
    Def(R`\(V_1 + \cdots + V_m\) is a <b>direct sum</b>, written \(V_1 \oplus \cdots \oplus V_m\), if each element can be written \(v_1 + \cdots + v_m\) (with \(v_k \in V_k\)) in only one way.`, ""),
    Def(R`<b>Test for any number:</b> direct exactly when the only way to write 0 is \(0 + \cdots + 0\).<br><b>Test for two:</b> \(U + W\) is direct exactly when \(U \cap W = \{0\}\).`, "You check one vector, 0, rather than all of them."),
    Pf("The test for two subspaces", R`\(U + W\) is a direct sum if and only if \(U \cap W = \{0\}\).`, [
      [R`(⇒) Suppose \(U + W\) is direct, and let \(v \in U \cap W\).`, "If and only if: two proofs. We want v = 0."],
      [R`Then \(0 = v + (-v)\) with \(v \in U\) and \(-v \in W\).`, "v is in both, so −v is in W."],
      [R`Also \(0 = 0 + 0\). There is only one way to write 0, so \(v = 0\).`, "That is what direct gives us."],
      [R`(⇐) Suppose \(U \cap W = \{0\}\), and suppose \(u + w = 0\) with \(u \in U\), \(w \in W\).`, "By the general test, we need u = w = 0."],
      [R`Then \(u = -w \in W\). So \(u \in U \cap W = \{0\}\), so \(u = 0\), and then \(w = 0\).`, "u is in both subspaces. Done."]
    ]),
    Ex("Three subspaces: the trap", [
      R`Let \(V_1, V_2, V_3\) be the lines in \(\mathbb{R}^2\) through \((1,0)\), \((0,1)\) and \((1,1)\).`,
      R`Any two meet only at 0.`,
      R`But \((1,0) + (0,1) + (-1,-1) = 0\) writes 0 with nonzero pieces.`,
      "So the sum is not direct."
    ], "Pairwise intersections being {0} is not enough for three or more."),
    W(R`"Direct" and "equals \(V\)" are separate. \(V = U \oplus W\) claims both: the sum is everything, and it is direct. Prove both.`)
  ], R`A sum is direct when each vector in it is a sum of pieces in only one way. For two subspaces: \(U + W\) is direct exactly when \(U \cap W = \{0\}\).`, [
    "Two subspaces: find the intersection.",
    "Three or more: try to write 0 with nonzero pieces."
  ]);

  /* ================= stage 2 ================= */
  laAdd("span", "2027-01-11", "§2A", "Span", "Everything you can build from a list", "The span of a list is the set of all its linear combinations. It answers: starting from these vectors, where can I get to?", [
    Def(R`\[\operatorname{span}(v_1, \dots, v_m) = \{a_1v_1 + \cdots + a_mv_m : a_1, \dots, a_m \in \mathbb{F}\}\]`, "The span of the empty list is {0}. If span(v₁, …, vₘ) = V, we say the list spans V."),
    Fig({ alt: "Span of two vectors", lines: [[0, 0, 2, 1, BLUE], [0, 0, -1, 2, RED]], arrows: [[2, 1, "v₁", BLUE], [-1, 2, "v₂", RED], [1, 3, "v₁+v₂", GREEN]], caption: "The span of v₁ alone is the blue line. The span of v₁ and v₂ together is the whole plane." }),
    Ex(R`Is \((7, 5, 1)\) in \(\operatorname{span}((1, 1, 1), (2, 1, -1))\)?`, [
      R`We need \(a(1,1,1) + b(2,1,-1) = (7,5,1)\).`,
      R`Slots: \(a + 2b = 7\), \(a + b = 5\), \(a - b = 1\).`,
      R`First two: \(b = 2\), \(a = 3\).`,
      R`The third must agree: \(3 - 2 = 1\). It does, so yes.`
    ], "Use some equations to find the scalars and check the rest. If one disagrees, the answer is no."),
    Pf("A list and its span", R`\(\operatorname{span}(v_1, \dots, v_m)\) is the smallest subspace of \(V\) containing \(v_1, \dots, v_m\).`, [
      [R`It is a subspace: \(0 = 0v_1 + \cdots + 0v_m\), and sums and multiples of combinations are combinations.`, "Collect the coefficients of each vₖ."],
      [R`It contains each \(v_k\).`, "Coefficient 1 on vₖ and 0 on the others."],
      [R`Let \(X\) be a subspace containing every \(v_k\).`, "To show “smallest”, show it is inside every other candidate."],
      [R`Then \(X\) contains every \(a_1v_1 + \cdots + a_mv_m\), so \(\operatorname{span}(v_1, \dots, v_m) \subseteq X\).`, "X is closed under scaling and adding."]
    ]),
    P(R`\(V\) is <b>finite-dimensional</b> if some finite list spans it. \(\mathbb{F}^n\) is: use \((1,0,\dots,0), \dots, (0,\dots,0,1)\). \(\mathcal P(\mathbb{F})\), all polynomials, is not. A finite list has a highest degree \(m\), so nothing in its span has degree \(m + 1\).`),
    Ex("Showing a new list spans", [
      R`Suppose \(v_1, v_2\) spans \(V\). Show that \(v_1 + v_2,\ v_2\) spans \(V\).`,
      R`It is enough to build the old vectors from the new ones.`,
      R`\(v_1 = (v_1 + v_2) - v_2\), and \(v_2 = v_2\).`,
      R`So any \(a v_1 + b v_2\) equals \(a(v_1 + v_2) + (b - a)v_2\).`
    ], "Build the old list from the new list. Many exercises in this section have exactly this shape.")
  ], R`\(\operatorname{span}(v_1, \dots, v_m)\) is the set of all linear combinations \(a_1v_1 + \cdots + a_mv_m\). The list <b>spans</b> \(V\) when its span is \(V\).`, [
    "Set the combination equal to the target, one equation per slot.",
    "Solve with as few equations as you can, then check the others."
  ]);

  laAdd("indep", "2027-01-11", "§2A", "Linear independence", "No vector is wasted", "A list is independent when no vector in it can be built from the others. The formal definition says it in a way that is easy to use in proofs, and easy to get backwards.", [
    P(R`Compare \((1,0), (0,1)\) with \((1,0), (0,1), (1,1)\). Both span the plane. In the second list, the third vector adds nothing because it is already the sum of the first two. That list is <b>dependent</b>.`),
    Def(R`\(v_1, \dots, v_m\) is <b>linearly independent</b> if the only scalars with \[a_1v_1 + \cdots + a_mv_m = 0\] are \(a_1 = \cdots = a_m = 0\).`, "Dependent: some choice of scalars, not all 0, gives 0."),
    W(R`Watch the direction. "If all \(a_k = 0\) then the sum is 0" is true of every list on earth. Independence says the reverse: <b>if the sum is 0, then</b> all \(a_k = 0\).`),
    Ex("Testing numbers", [
      R`Is \((1, 2, 1), (2, 1, 0), (0, 3, 2)\) independent?`,
      R`Suppose \(a(1,2,1) + b(2,1,0) + c(0,3,2) = 0\).`,
      R`Slots: \(a + 2b = 0\), \(2a + b + 3c = 0\), \(a + 2c = 0\).`,
      R`So \(b = -a/2\) and \(c = -a/2\). The middle one: \(2a - \tfrac a2 - \tfrac{3a}2 = 0\). True for every \(a\).`,
      R`Take \(a = 2\): \(2(1,2,1) - (2,1,0) - (0,3,2) = 0\). Dependent.`
    ], "Only zeros work: independent. Anything else works: dependent, and you have the relation in hand."),
    Pf("A proof about unknown vectors", R`If \(v_1, v_2\) is linearly independent, then so is \(v_1 + v_2,\ v_1 - v_2\).`, [
      [R`Suppose \(a(v_1 + v_2) + b(v_1 - v_2) = 0\).`, "The opening line of every independence proof."],
      [R`Then \((a + b)v_1 + (a - b)v_2 = 0\).`, "Regroup in terms of the vectors you know something about."],
      [R`Since \(v_1, v_2\) is independent, \(a + b = 0\) and \(a - b = 0\).`, "Use the hypothesis."],
      [R`Adding, \(2a = 0\), so \(a = 0\), and then \(b = 0\).`, "All scalars are 0, which is what we had to show."]
    ]),
    Def(R`<b>Linear dependence lemma.</b> If \(v_1, \dots, v_m\) is dependent, then some \(v_k\) is in \(\operatorname{span}(v_1, \dots, v_{k-1})\), and removing it does not change the span.`, "Proof idea: take the last vₖ whose scalar is not 0, and solve for it."),
    Def(R`In a finite-dimensional space, the length of every independent list is \(\le\) the length of every spanning list.`, "The most useful inequality of the first half of the course. Four vectors in ℝ³ are always dependent."),
    Tbl(["List", "Independent exactly when"], [
      [R`\(v\)`, R`\(v \ne 0\)`],
      [R`\(v, w\)`, "neither is a multiple of the other"],
      [R`a list containing 0`, "never"],
      ["the empty list", "always, by convention"]
    ])
  ], R`\(v_1, \dots, v_m\) is linearly independent when \(a_1v_1 + \cdots + a_mv_m = 0\) forces \(a_1 = \cdots = a_m = 0\).`, [
    "Write the combination equal to 0 and solve.",
    R`More vectors than \(n\) in \(\mathbb{F}^n\): dependent, no computation needed.`
  ]);

  laAdd("basis", "2027-01-13", "§2B", "Bases", "Exactly enough vectors", "A basis spans, with nothing wasted. Once you pick one, every vector becomes a unique list of numbers.", [
    Def(R`A <b>basis</b> of \(V\) is a list that is linearly independent and spans \(V\).`, ""),
    Def(R`\(v_1, \dots, v_n\) is a basis of \(V\) exactly when each \(v \in V\) can be written \[v = a_1v_1 + \cdots + a_nv_n\] in exactly one way.`, "Spanning says at least one way. Independence says at most one."),
    Pf("Why independence gives “only one way”", R`If \(v_1, \dots, v_n\) is independent, then no \(v\) can be written as a combination of it in two ways.`, [
      [R`Suppose \(v = a_1v_1 + \cdots + a_nv_n\) and \(v = b_1v_1 + \cdots + b_nv_n\).`, "Uniqueness: suppose two."],
      [R`Subtract: \(0 = (a_1 - b_1)v_1 + \cdots + (a_n - b_n)v_n\).`, "Subtracting makes a combination equal to 0, where independence applies."],
      [R`By independence each \(a_k - b_k = 0\), so \(a_k = b_k\).`, "The two ways were the same."]
    ]),
    Ex("Finding a basis of a subspace", [
      R`\(U = \{(x, y, z) \in \mathbb{R}^3 : x = 2y - 5z\}\).`,
      R`A typical element is \((2y - 5z,\ y,\ z)\).`,
      R`Split by letter: \(y(2, 1, 0) + z(-5, 0, 1)\).`,
      R`So \((2,1,0), (-5,0,1)\) spans \(U\). It is independent because neither is a multiple of the other.`
    ], "Solve for one variable, split by the free ones, and read off the vectors."),
    Tbl(["Space", "Standard basis"], [
      [R`\(\mathbb{F}^3\)`, R`\((1,0,0), (0,1,0), (0,0,1)\)`],
      [R`\(\mathcal P_m(\mathbb{F})\)`, R`\(1, z, z^2, \dots, z^m\)`],
      [R`\(\{0\}\)`, "the empty list"]
    ]),
    Def(R`Every spanning list can be <b>cut down</b> to a basis. Every independent list in a finite-dimensional space can be <b>extended</b> to a basis.`, "Cut down by removing vectors in the span of earlier ones. Extend by adding vectors outside the current span."),
    P(R`One consequence is worth remembering. If \(U\) is a subspace of a finite-dimensional \(V\), there is a subspace \(W\) with \(V = U \oplus W\). Take a basis of \(U\), extend it to a basis of \(V\), and let \(W\) be the span of the vectors you added.`),
    W("A basis is a list, so it has an order, and the space itself does not come with one. ℝ² has infinitely many bases.")
  ], R`A basis of \(V\) is a linearly independent list that spans \(V\). Equivalently, every \(v \in V\) is a combination of it in exactly one way.`, [
    "Check both halves. Too short cannot span, too long cannot be independent.",
    "For a subspace given by equations: one basis vector per free variable."
  ]);

  laAdd("dim", "2027-01-15", "§2C", "Dimension", "Counting instead of computing", "All bases of a space have the same length, and that length is its dimension. From here on, many proofs are just counting.", [
    Def(R`\(\dim V\) is the length of any basis of \(V\).`, "This makes sense because any two bases have the same length."),
    Pf("Any two bases have the same length", R`If \(B_1\) and \(B_2\) are bases of a finite-dimensional \(V\), they have the same length.`, [
      [R`\(B_1\) is independent and \(B_2\) spans, so \(\text{length } B_1 \le \text{length } B_2\).`, "Independent lists are never longer than spanning lists."],
      [R`Swap the roles: \(\text{length } B_2 \le \text{length } B_1\).`, "Each basis is both independent and spanning."],
      ["So the lengths are equal.", "Two inequalities in opposite directions: a standard way to prove equality."]
    ]),
    Tbl(["Space", "Dimension"], [
      [R`\(\mathbb{F}^n\)`, R`\(n\)`],
      [R`\(\mathcal P_m(\mathbb{F})\)`, R`\(m + 1\) (count the constant)`],
      [R`\(\{(x, y, z) : x + y + z = 0\}\)`, "2"],
      [R`\(\{0\}\)`, "0"]
    ]),
    Def(R`If \(\dim V = n\) and a list has length \(n\), then <b>independent</b> alone makes it a basis, and <b>spanning</b> alone makes it a basis.`, "Right length plus one property gives the other for free."),
    Def(R`\[\dim(U + W) = \dim U + \dim W - \dim(U \cap W)\]`, "Like counting two overlapping groups of people: subtract the overlap once."),
    Ex("Two planes in space must meet in a line", [
      R`Let \(U, W\) be 2-dimensional subspaces of \(\mathbb{R}^3\).`,
      R`\(U + W \subseteq \mathbb{R}^3\), so \(\dim(U + W) \le 3\).`,
      R`So \(\dim(U \cap W) = 2 + 2 - \dim(U + W) \ge 1\).`,
      "They share at least a line."
    ], "No equations, no coordinates. This is what the theory buys you."),
    Pf("Same dimension forces equality", R`If \(U\) is a subspace of a finite-dimensional \(V\) and \(\dim U = \dim V\), then \(U = V\).`, [
      [R`Let \(u_1, \dots, u_n\) be a basis of \(U\), so \(n = \dim U = \dim V\).`, "To use a dimension, take a basis."],
      [R`It is an independent list in \(V\) of length \(\dim V\), so it is a basis of \(V\).`, "Right length plus independent."],
      [R`So \(V = \operatorname{span}(u_1, \dots, u_n) = U\).`, "The list spans both."]
    ])
  ], R`\(\dim V\) is the length of any basis. A list of length \(\dim V\) that is independent, or that spans, is a basis. \(\dim(U + W) = \dim U + \dim W - \dim(U \cap W)\).`, [
    "Count free variables, or count a basis.",
    R`For sums and intersections, write the formula and use \(\dim(U + W) \le \dim V\).`
  ]);

  /* ================= stage 3 ================= */
  laAdd("maps", "2027-01-20", "§3A", "Linear maps", "Functions that respect adding and scaling", "The second half of the subject's name. A linear map is a function between vector spaces that does not care whether you combine first or map first.", [
    Def(R`\(T : V \to W\) is <b>linear</b> if for all \(u, v \in V\) and \(\lambda \in \mathbb{F}\) \[T(u + v) = Tu + Tv \qquad T(\lambda v) = \lambda(Tv)\]`, R`We write \(Tv\) for \(T(v)\). The set of all linear maps from \(V\) to \(W\) is \(\mathcal L(V, W)\).`),
    Tbl(["Linear", "Not linear, and why"], [
      [R`\(T(x, y) = (2x - y,\ 3y)\)`, R`\(T(x, y) = (x + 1, y)\): \(T0 \ne 0\)`],
      [R`\(Dp = p'\), differentiation`, R`\(T(x) = x^2\): \(T(2) = 4\), \(2T(1) = 2\)`],
      [R`\(Tp = \int_0^1 p\)`, R`\(T(x, y) = xy\)`],
      [R`\((x_1, x_2, x_3, \dots) \mapsto (x_2, x_3, \dots)\)`, R`\(T(x) = |x|\)`]
    ]),
    Pf("Checking linearity", R`\(T : \mathcal P(\mathbb{R}) \to \mathbb{R}\), \(Tp = p(3)\) is linear.`, [
      [R`Let \(p, q \in \mathcal P(\mathbb{R})\) and \(\lambda \in \mathbb{R}\).`, "Arbitrary elements of the domain. Here the vectors are polynomials."],
      [R`\(T(p + q) = (p + q)(3) = p(3) + q(3) = Tp + Tq\).`, "By the definition of adding functions."],
      [R`\(T(\lambda p) = (\lambda p)(3) = \lambda\,p(3) = \lambda Tp\).`, "Both rules hold."]
    ]),
    Def(R`<b>Linear map lemma.</b> If \(v_1, \dots, v_n\) is a basis of \(V\) and \(w_1, \dots, w_n\) are <b>any</b> vectors in \(W\), there is exactly one linear \(T\) with \(Tv_k = w_k\) for every \(k\).`, "You choose where the basis goes. Everything else is then forced."),
    Ex("Everything else is forced", [
      R`\(T : \mathbb{R}^2 \to \mathbb{R}^2\) is linear with \(T(1,0) = (2, 1)\) and \(T(0,1) = (-1, 3)\).`,
      R`\((4, 5) = 4(1,0) + 5(0,1)\).`,
      R`So \(T(4,5) = 4(2,1) + 5(-1,3) = (3, 19)\).`
    ], "Write the input in the basis, then push T through."),
    P(R`Linear maps can be added and scaled, so \(\mathcal L(V, W)\) is itself a vector space. They can also be composed: \(ST\) means do \(T\), then \(S\). This product is associative and distributive, but usually \(ST \ne TS\).`),
    W(R`In calculus class, \(f(x) = mx + b\) is called linear. Here it is linear only if \(b = 0\).`)
  ], R`\(T : V \to W\) is linear when \(T(u + v) = Tu + Tv\) and \(T(\lambda v) = \lambda Tv\). A linear map is determined by what it does to a basis, and you can choose that freely.`, [
    R`Check \(T0 = 0\) first. Then look for products, squares and constants.`,
    "To compute, write the input as a combination of vectors whose images you know."
  ]);

  laAdd("null", "2027-01-22", "§3B", "Null space and range", "What is lost and what is reached", R`Every linear map comes with two subspaces. The null space is what gets sent to 0. The range is what gets hit. They measure injective and surjective.`, [
    Def(R`\[\operatorname{null} T = \{v \in V : Tv = 0\} \subseteq V \qquad \operatorname{range} T = \{Tv : v \in V\} \subseteq W\]`, "The null space lives in the domain, the range in the codomain. Both are subspaces."),
    Ex("Find both", [
      R`\(T : \mathbb{R}^3 \to \mathbb{R}^2\), \(T(x, y, z) = (x + y,\ 2z)\).`,
      R`Null space: solve \(x + y = 0\), \(2z = 0\). So \((x, -x, 0)\), the span of \((1, -1, 0)\).`,
      R`Range: can \((x + y, 2z)\) be any \((a, b)\)? Take \(x = a\), \(y = 0\), \(z = b/2\). Yes, all of \(\mathbb{R}^2\).`
    ], "Null space: solve Tv = 0. Range: describe the outputs."),
    Pf("The single most used fact about linear maps", R`\(T\) is injective if and only if \(\operatorname{null} T = \{0\}\).`, [
      [R`(⇒) Suppose \(T\) is injective and \(v \in \operatorname{null} T\).`, "We want v = 0."],
      [R`Then \(Tv = 0 = T0\), so \(v = 0\).`, "Every linear map sends 0 to 0; injective means equal outputs come from equal inputs."],
      [R`(⇐) Suppose \(\operatorname{null} T = \{0\}\) and \(Tu = Tv\).`, "The opening of an injectivity proof. We want u = v."],
      [R`Then \(T(u - v) = Tu - Tv = 0\), so \(u - v \in \operatorname{null} T = \{0\}\).`, "Linearity turns “two outputs agree” into “one output is 0”."],
      [R`So \(u = v\).`, "Done."]
    ]),
    P(R`For an ordinary function you must compare every pair of inputs to check injectivity. For a linear map you check one question: does anything other than 0 go to 0?`),
    Tbl(["Map", "Null space", "Range"], [
      [R`\(0 : V \to W\)`, R`\(V\)`, R`\(\{0\}\)`],
      [R`\(I : V \to V\)`, R`\(\{0\}\)`, R`\(V\)`],
      [R`\(D\) on \(\mathcal P(\mathbb{R})\)`, "constants", R`\(\mathcal P(\mathbb{R})\)`],
      [R`\((x, y, z) \mapsto (x, y)\)`, R`the \(z\)-axis`, R`\(\mathbb{R}^2\)`]
    ]),
    W(R`\(\operatorname{null} T\) is never empty. It always contains 0. "Trivial null space" means \(\{0\}\), not \(\varnothing\).`)
  ], R`\(\operatorname{null} T = \{v : Tv = 0\}\) and \(\operatorname{range} T = \{Tv : v \in V\}\). \(T\) is injective exactly when \(\operatorname{null} T = \{0\}\).`, [
    R`Null space: set every output to 0 and solve.`,
    "Keep track of which space each lives in."
  ]);

  laAdd("ftlm", "2027-01-22", "§3B", "The fundamental theorem of linear maps", "What goes in is either lost or comes out", "Dimension in = dimension lost + dimension reached. This one equation settles questions about systems, injectivity and surjectivity without computing anything.", [
    Def(R`If \(V\) is finite-dimensional and \(T \in \mathcal L(V, W)\), then \[\dim V = \dim \operatorname{null} T + \dim \operatorname{range} T\]`, "Some books call this rank–nullity."),
    Pf("The proof, worth knowing by heart", R`\(\dim V = \dim\operatorname{null}T + \dim\operatorname{range}T\).`, [
      [R`Let \(u_1, \dots, u_m\) be a basis of \(\operatorname{null} T\). Extend it to a basis \(u_1, \dots, u_m, v_1, \dots, v_n\) of \(V\).`, R`So \(\dim V = m + n\) and \(\dim\operatorname{null}T = m\). It remains to show \(\dim\operatorname{range}T = n\).`],
      [R`Claim: \(Tv_1, \dots, Tv_n\) spans \(\operatorname{range} T\).`, "We want to show it is a basis of the range."],
      [R`Let \(v = a_1u_1 + \cdots + a_mu_m + b_1v_1 + \cdots + b_nv_n\). Apply \(T\): \(Tv = b_1Tv_1 + \cdots + b_nTv_n\).`, R`Every \(Tu_k = 0\), so those terms vanish.`],
      [R`Claim: \(Tv_1, \dots, Tv_n\) is independent. Suppose \(c_1Tv_1 + \cdots + c_nTv_n = 0\).`, "The opening line of an independence proof."],
      [R`Then \(T(c_1v_1 + \cdots + c_nv_n) = 0\), so \(c_1v_1 + \cdots + c_nv_n \in \operatorname{null} T\).`, "Linearity."],
      [R`So it equals \(d_1u_1 + \cdots + d_mu_m\) for some \(d\)'s. Since the \(u\)'s and \(v\)'s together are independent, all the \(c\)'s are 0.`, "Move everything to one side. Done: the range has a basis of length n."]
    ]),
    Def(R`If \(\dim V \gt \dim W\), no linear map \(V \to W\) is injective.<br>If \(\dim V \lt \dim W\), no linear map \(V \to W\) is surjective.`, "You cannot fit a big space into a small one without collisions, or cover a big one from a small one."),
    Pf("Lesson 0 revisited", "A homogeneous system with more unknowns than equations has a nonzero solution.", [
      [R`With \(n\) unknowns and \(m\) equations, let \(T : \mathbb{F}^n \to \mathbb{F}^m\) send the unknowns to the list of left sides.`, "T is linear, and solutions are exactly null T."],
      [R`Since \(n \gt m\), \(T\) is not injective.`, "The result above."],
      [R`So \(\operatorname{null} T \ne \{0\}\).`, "A nonzero vector there is a nonzero solution."]
    ]),
    Ex("Using it", [
      R`\(T : \mathbb{R}^5 \to \mathbb{R}^2\) has \(\operatorname{null} T\) of dimension 3. Is \(T\) surjective?`,
      R`\(\dim\operatorname{range} T = 5 - 3 = 2 = \dim \mathbb{R}^2\).`,
      R`A subspace of \(\mathbb{R}^2\) of dimension 2 is \(\mathbb{R}^2\). Yes.`
    ])
  ], R`\(\dim V = \dim \operatorname{null} T + \dim \operatorname{range} T\), where \(V\) is the <b>domain</b>.`, [
    "Write the equation, fill in what you know.",
    R`Remember \(\dim\operatorname{range} T \le \dim W\) and that all three numbers are at least 0.`
  ]);

  laAdd("matrix", "2027-01-25", "§3C", "The matrix of a linear map", "A map written down as numbers", "Pick a basis on each side. Then a linear map is recorded by a grid of numbers, one column per basis vector of the domain.", [
    P(R`A linear map is determined by where it sends a basis. Each of those images has coordinates in the basis of \(W\). Stack the coordinates in columns, and you have the matrix. That is all a matrix is.`),
    Def(R`Let \(v_1, \dots, v_n\) be a basis of \(V\) and \(w_1, \dots, w_m\) a basis of \(W\). The matrix \(\mathcal M(T)\) has entries \(A_{j,k}\) defined by \[Tv_k = A_{1,k}w_1 + \cdots + A_{m,k}w_m\]`, R`Column k = coordinates of Tvₖ. Row first, column second: \(A_{j,k}\) is in row j, column k.`),
    Ex("Standard bases", [
      R`\(T : \mathbb{R}^2 \to \mathbb{R}^3\), \(T(x, y) = (x + 3y,\ 2x + 5y,\ 7x + 9y)\).`,
      R`\(T(1, 0) = (1, 2, 7)\) is column 1.`,
      R`\(T(0, 1) = (3, 5, 9)\) is column 2.`,
      R`\(\mathcal M(T) = \begin{pmatrix} 1 & 3 \\ 2 & 5 \\ 7 & 9 \end{pmatrix}\), a 3-by-2 matrix.`
    ], "Inputs label columns, outputs label rows."),
    Ex("Differentiation as a matrix", [
      R`\(D : \mathcal P_3 \to \mathcal P_2\) with bases \(1, x, x^2, x^3\) and \(1, x, x^2\).`,
      R`\(D1 = 0\), \(Dx = 1\), \(Dx^2 = 2x\), \(Dx^3 = 3x^2\).`,
      R`\(\mathcal M(D) = \begin{pmatrix} 0&1&0&0 \\ 0&0&2&0 \\ 0&0&0&3 \end{pmatrix}\).`
    ], "Even calculus becomes a grid of numbers once bases are chosen."),
    P(R`Matrices of the same size can be added and scaled entry by entry, and \(\mathcal M(S + T) = \mathcal M(S) + \mathcal M(T)\). The space of \(m\)-by-\(n\) matrices is called \(\mathbb{F}^{m,n}\) and has dimension \(mn\).`),
    W("Change the bases and the matrix changes. The map does not. The matrix is a description of the map in a chosen language.")
  ], R`Column \(k\) of \(\mathcal M(T)\) holds the coordinates of \(Tv_k\) in the basis \(w_1, \dots, w_m\): \(Tv_k = A_{1,k}w_1 + \cdots + A_{m,k}w_m\).`, [
    "Feed in the basis vectors one at a time and write each result as a column.",
    "The size is (dim of codomain)-by-(dim of domain)."
  ]);

  laAdd("matmul", "2027-01-27", "§3C, continued", "Matrix multiplication and rank", "Why the strange rule is the right one", "Matrix multiplication looks arbitrary until you see that it is built to match “do T, then S”.", [
    Def(R`If \(A\) is \(m\)-by-\(n\) and \(B\) is \(n\)-by-\(p\), then \(AB\) is \(m\)-by-\(p\) with \[(AB)_{j,k} = \sum_{r=1}^{n} A_{j,r}B_{r,k}\]`, "Row j of A times column k of B: multiply matching entries and add."),
    Ex("One product, slowly", [
      R`\(\begin{pmatrix}1&2\\3&4\end{pmatrix}\begin{pmatrix}5&6\\7&8\end{pmatrix}\)`,
      R`Row 1, column 1: \(1\cdot5 + 2\cdot7 = 19\). Row 1, column 2: \(1\cdot6 + 2\cdot8 = 22\).`,
      R`Row 2: \(3\cdot5 + 4\cdot7 = 43\) and \(3\cdot6 + 4\cdot8 = 50\).`,
      R`The product is \(\begin{pmatrix}19&22\\43&50\end{pmatrix}\).`
    ]),
    P(R`<b>Where the rule comes from.</b> Column \(k\) of \(\mathcal M(ST)\) holds the coordinates of \(S(Tu_k)\). Write \(Tu_k = \sum_r B_{r,k}v_r\), apply \(S\), and use \(Sv_r = \sum_j A_{j,r}w_j\). The coefficient of \(w_j\) comes out as \(\sum_r A_{j,r}B_{r,k}\). So the rule is exactly what makes \(\mathcal M(ST) = \mathcal M(S)\mathcal M(T)\) true.`),
    P(R`<b>A better way to see \(Ax\).</b> A matrix times a column is a linear combination of the matrix's columns: \[\begin{pmatrix}1&2\\3&4\end{pmatrix}\begin{pmatrix}5\\6\end{pmatrix} = 5\begin{pmatrix}1\\3\end{pmatrix} + 6\begin{pmatrix}2\\4\end{pmatrix} = \begin{pmatrix}17\\39\end{pmatrix}\] In the same way, column \(k\) of \(AB\) is \(A\) times column \(k\) of \(B\).`),
    Def(R`<b>Column rank</b>: dimension of the span of the columns. <b>Row rank</b>: dimension of the span of the rows. They are always equal, and the common value is the <b>rank</b>.`, "The proof uses the column–row factorization A = CR: C holds a basis of the column space, R records how each column of A is built from it."),
    Ex("Rank by looking", [
      R`\(\begin{pmatrix}4&7&1&8\\3&5&2&9\end{pmatrix}\)`,
      "Neither row is a multiple of the other, so the row rank is 2.",
      R`The columns live in \(\mathbb{F}^2\), so the column rank is at most 2, and the first two are independent. It is 2 as well.`
    ]),
    W(R`\(AB\) and \(BA\) are usually different, and one may exist without the other. Also, \(AB = 0\) does not force \(A = 0\) or \(B = 0\). You cannot cancel.`)
  ], R`\((AB)_{j,k} = \sum_r A_{j,r}B_{r,k}\), chosen so that \(\mathcal M(ST) = \mathcal M(S)\mathcal M(T)\). Column rank equals row rank.`, [
    "Row of the first, column of the second.",
    "For rank, look for rows or columns that are combinations of others."
  ]);

  laAdd("inv", "2027-01-29", "§3D", "Invertible linear maps", "Undoing a map", "A map is invertible when something undoes it. That is the same as injective and surjective. In finite dimensions, with equal sizes, one of the two is enough.", [
    Def(R`\(T \in \mathcal L(V, W)\) is <b>invertible</b> if there is \(S \in \mathcal L(W, V)\) with \(ST = I\) on \(V\) and \(TS = I\) on \(W\). Then \(S = T^{-1}\).`, "I is the identity map: Iv = v."),
    Pf("There is only one inverse", R`If \(S_1\) and \(S_2\) are both inverses of \(T\), then \(S_1 = S_2\).`, [
      [R`\(S_1 = S_1I\)`, "The identity changes nothing."],
      [R`\(\phantom{S_1} = S_1(TS_2)\)`, R`\(TS_2 = I\).`],
      [R`\(\phantom{S_1} = (S_1T)S_2 = IS_2 = S_2\)`, R`Regroup, and use \(S_1T = I\).`]
    ]),
    Def(R`\(T\) is invertible \(\iff\) \(T\) is injective and surjective.`, "The inverse function of a linear map is automatically linear."),
    Def(R`If \(V\) and \(W\) are finite-dimensional and \(\dim V = \dim W\), then \[T \text{ invertible} \iff T \text{ injective} \iff T \text{ surjective}\]`, "This is the workhorse. It turns a hard existence question into an easy null space question."),
    Pf("Why one is enough", R`If \(\dim V = \dim W\) is finite and \(T\) is injective, then \(T\) is surjective.`, [
      [R`\(\operatorname{null} T = \{0\}\), so \(\dim\operatorname{null} T = 0\).`, "Injective."],
      [R`\(\dim\operatorname{range} T = \dim V - 0 = \dim W\).`, "The fundamental theorem."],
      [R`\(\operatorname{range} T\) is a subspace of \(W\) with the same dimension, so it is \(W\).`, "From the lesson on dimension."]
    ]),
    Ex("Existence without finding it", [
      R`Claim: for each polynomial \(q\) there is a polynomial \(p\) with \(((x^2 + 5x + 7)p)'' = q\).`,
      R`Let \(m = \deg q\), and define \(T\) on \(\mathcal P_m(\mathbb{R})\) by \(Tp = ((x^2 + 5x + 7)p)''\). The degree goes up 2 and down 2, so \(T\) maps \(\mathcal P_m\) to itself.`,
      R`If \(Tp = 0\) then \((x^2 + 5x + 7)p\) has degree at most 1, which forces \(p = 0\). So \(T\) is injective.`,
      R`So \(T\) is surjective, and \(q\) is hit.`
    ], "We proved a solution exists and never wrote it down. This example is in Axler."),
    W(R`In infinite dimensions this fails. The shift \((x_1, x_2, \dots) \mapsto (0, x_1, x_2, \dots)\) is injective but misses \((1, 0, 0, \dots)\).`)
  ], R`Invertible means injective and surjective. When \(\dim V = \dim W\) is finite, injective alone or surjective alone is enough.`, [
    "Check the dimensions first. If they are equal and finite, test the null space only.",
    "To invert a product, reverse the order."
  ]);

  laAdd("iso", "2027-02-01", "§3D, continued", "Isomorphic spaces", "The same space with different names", R`Two spaces are isomorphic if an invertible linear map connects them. For finite-dimensional spaces this happens exactly when the dimensions agree. So every \(n\)-dimensional space is \(\mathbb{F}^n\) in disguise.`, [
    Def(R`An <b>isomorphism</b> is an invertible linear map. \(V\) and \(W\) are <b>isomorphic</b> if there is one between them.`, ""),
    Pf("Dimension is all that matters", R`Finite-dimensional \(V\) and \(W\) over \(\mathbb{F}\) are isomorphic if and only if \(\dim V = \dim W\).`, [
      [R`(⇒) Let \(T : V \to W\) be an isomorphism. Then \(\operatorname{null} T = \{0\}\) and \(\operatorname{range} T = W\).`, "Injective and surjective."],
      [R`So \(\dim V = 0 + \dim W\).`, "The fundamental theorem."],
      [R`(⇐) Suppose both have dimension \(n\), with bases \(v_1, \dots, v_n\) and \(w_1, \dots, w_n\).`, "To use a dimension, take a basis."],
      [R`Let \(T\) be the linear map with \(Tv_k = w_k\).`, "The linear map lemma provides it."],
      [R`\(T(\sum a_kv_k) = \sum a_kw_k\). It is surjective because the \(w\)'s span, and injective because they are independent.`, "So T is an isomorphism."]
    ]),
    Ex("Same space, three costumes", [
      R`\((a, b, c, d) \in \mathbb{R}^4\)`,
      R`\(a + bx + cx^2 + dx^3 \in \mathcal P_3(\mathbb{R})\)`,
      R`\(\begin{pmatrix}a&b\\c&d\end{pmatrix} \in \mathbb{R}^{2,2}\)`,
      "All have dimension 4. Adding and scaling do the same thing to a, b, c, d in each."
    ]),
    Def(R`\(\mathcal M : \mathcal L(V, W) \to \mathbb{F}^{m,n}\) is an isomorphism, so \[\dim \mathcal L(V, W) = (\dim V)(\dim W)\]`, "With bases fixed, linear maps and matrices are the same thing."),
    P(R`The <b>matrix of a vector</b> \(v = b_1v_1 + \cdots + b_nv_n\) is the column of its coordinates \(b_1, \dots, b_n\). Then \(\mathcal M(Tv) = \mathcal M(T)\mathcal M(v)\): applying a map is multiplying by its matrix.`),
    Def(R`<b>Change of basis.</b> Let \(A = \mathcal M(T)\) using basis \(u\)'s, \(B = \mathcal M(T)\) using basis \(v\)'s, and let the columns of \(C\) be the \(u\)'s written in the \(v\)'s. Then \[A = C^{-1}BC\]`, "Read right to left: translate from u's to v's, apply T there, translate back.")
  ], R`Finite-dimensional spaces are isomorphic exactly when their dimensions are equal. \(\dim \mathcal L(V, W) = (\dim V)(\dim W)\).`, [
    "Count both dimensions and compare.",
    "To build an isomorphism, send a basis to a basis."
  ]);

  laAdd("quot", "2027-02-03", "§3E", "Products and quotients", "Pairing spaces up, and collapsing part of one", "Products glue spaces side by side, and dimensions add. Quotients collapse a subspace to a point, and dimensions subtract. Quotients are the most abstract idea before the midterm, so take it in two sittings.", [
    Def(R`\[V_1 \times \cdots \times V_m = \{(v_1, \dots, v_m) : v_k \in V_k\} \qquad \dim = \dim V_1 + \cdots + \dim V_m\]`, "Lists with one entry from each space, added slot by slot. The dimensions add. They do not multiply."),
    P(R`Now quotients. Let \(U\) be a subspace of \(V\). For \(v \in V\), the <b>translate</b> \(v + U\) is the set \(\{v + u : u \in U\}\): the subspace \(U\) slid over by \(v\).`),
    Fig({ alt: "Three parallel lines, translates of U", lines: [[0, 0, 1, 2, GREEN], [2, 0, 1, 2, BLUE], [-2, 0, 1, 2, RED]], arrows: [[2, 0, "v", BLUE], [3, 2, "w", BLUE]], caption: "U is the green line. The blue line is v + U, and it is also w + U, because v and w differ by a vector in U." }),
    Def(R`\(V/U\) is the set of all translates of \(U\), with \[(v + U) + (w + U) = (v + w) + U \qquad \lambda(v + U) = (\lambda v) + U\]`, "Each element of V/U is itself a whole set of vectors."),
    Def(R`\[v + U = w + U \iff v - w \in U\]`, "Two names for the same translate. You will use this every time you touch a quotient."),
    P(R`Think of \(V/U\) as \(V\) seen by someone who cannot detect differences in the \(U\) direction. In the picture, all that person can tell is which of the parallel lines a vector is on. That is one number, and \(\dim(\mathbb{R}^2/U) = 2 - 1 = 1\).`),
    Pf("Addition is well defined", R`If \(v + U = v' + U\) and \(w + U = w' + U\), then \((v + w) + U = (v' + w') + U\).`, [
      [R`By hypothesis \(v - v' \in U\) and \(w - w' \in U\).`, "The test for equal translates."],
      [R`So \((v + w) - (v' + w') = (v - v') + (w - w') \in U\).`, "U is closed under addition."],
      [R`So \((v + w) + U = (v' + w') + U\).`, "The same test, used in the other direction. The sum does not depend on the names."]
    ]),
    Def(R`\[\dim V/U = \dim V - \dim U \qquad V/(\operatorname{null} T) \cong \operatorname{range} T\]`, R`The first comes from the fundamental theorem applied to the quotient map \(\pi(v) = v + U\), whose null space is \(U\).`)
  ], R`\(v + U = w + U\) exactly when \(v - w \in U\). \(\dim(V \times W) = \dim V + \dim W\). \(\dim V/U = \dim V - \dim U\).`, [
    "Product: add. Quotient: subtract.",
    "To compare translates, subtract the vectors and test membership in U."
  ]);

  LA_LESSONS.la_mid = { id: "la_mid", mode: "mixed", pass: 9, of: 12, due: "2027-02-05", sec: "Practice midterm", title: "Midterm review", sub: "Chapters 1–3 on one page", gist: "The practice midterm is Friday February 5 and the midterm is Monday February 8, during class. Use this page to find gaps, not to read passively.",
    blocks: [
      P("Cover the right column. For each row, say the definition out loud, then uncover. Any row you cannot say is what to study tonight."),
      Tbl(["Say it", "Check"], [
        ["Subspace", R`\(0 \in U\); closed under \(+\); closed under scalars`],
        ["Direct sum", R`unique pieces; for two, \(U \cap W = \{0\}\)`],
        ["Span", "all linear combinations"],
        ["Independent", R`\(\sum a_kv_k = 0\) forces every \(a_k = 0\)`],
        ["Basis", "independent and spans; unique coordinates"],
        ["Dimension", "length of any basis"],
        ["Linear map", R`\(T(u + v) = Tu + Tv\), \(T(\lambda v) = \lambda Tv\)`],
        [R`\(\operatorname{null} T\), \(\operatorname{range} T\)`, R`\(\{v : Tv = 0\} \subseteq V\); \(\{Tv\} \subseteq W\)`],
        ["Invertible", R`\(ST = I\) and \(TS = I\); injective and surjective`],
        [R`\(\mathcal M(T)\)`, R`column \(k\) = coordinates of \(Tv_k\)`],
        [R`\(V/U\)`, R`translates \(v + U\); equal when \(v - w \in U\)`]
      ]),
      Tbl(["Proofs to be able to write from memory", "First move"], [
        [R`A given set is a subspace`, "check 0, then two arbitrary elements"],
        [R`\(U + W\) direct iff \(U \cap W = \{0\}\)`, R`\(0 = v + (-v)\)`],
        [R`\(T\) injective iff \(\operatorname{null} T = \{0\}\)`, R`\(T(u - v) = 0\)`],
        ["The fundamental theorem of linear maps", R`extend a basis of \(\operatorname{null} T\)`],
        ["Same dimension implies isomorphic", "send a basis to a basis"],
        ["A new list is independent or spans", "set the combination to 0, or build the old list from the new"]
      ]),
      Ex("The weekend before", [
        "Friday: sit the practice midterm in class as if it counted. Mark every hesitation.",
        "Saturday: for each hesitation, reread that lesson and redo its proofs on paper.",
        "Sunday: Apply › Whiteboard for the six proofs above, then one timed set.",
        "Monday: read only the key boxes. The exam is during class at 3:10."
      ])
    ] };
})();

if (typeof module !== "undefined") module.exports = { LA_LESSONS: LA_LESSONS };
