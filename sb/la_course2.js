/* ============================================================
   LINEAR ALGEBRA (MATH 250): lessons, part 2, and the course
   Stages 4 to 6: polynomials and eigenvalues, inner products, the
   spectral theorem. Then the whiteboard proofs, the syllabus, the
   reference cards and the registration.
   ============================================================ */
(function () {
  var R = LA_R, P = laP, W = laW, Def = laDef, Ex = laEx, Tbl = laTbl, Pf = laPf, Fig = laFig;
  var BLUE = "var(--blue)", RED = "var(--red)", GREEN = "var(--green)";

  /* ================= stage 4 ================= */
  laAdd("poly", "2027-02-10", "Chapter 4", "Polynomials", "The facts Chapter 5 will borrow", R`A short chapter with no vector spaces in it. You need three facts: zeros give factors, division leaves a small remainder, and over \(\mathbb{C}\) everything factors completely.`, [
    Def(R`<b>Division algorithm.</b> For polynomials \(p\) and \(s \ne 0\) there are unique \(q, r\) with \[p = sq + r, \qquad \deg r \lt \deg s\]`, "Just like whole numbers: 17 = 5·3 + 2, with a remainder smaller than 5."),
    Def(R`<b>Zeros are factors.</b> \(p(\lambda) = 0 \iff p(z) = (z - \lambda)q(z)\) for some polynomial \(q\).`, "So a nonzero polynomial of degree m has at most m zeros."),
    Pf("Zeros give factors", R`If \(p(\lambda) = 0\), then \(z - \lambda\) divides \(p(z)\).`, [
      [R`Divide: \(p(z) = (z - \lambda)q(z) + r\), where \(r\) is a constant.`, "The remainder has degree less than 1."],
      [R`Put \(z = \lambda\): \(0 = p(\lambda) = 0\cdot q(\lambda) + r\).`, "Choose the input that kills the unknown part."],
      [R`So \(r = 0\).`, "Done. The same line shows the remainder is always p(λ)."]
    ]),
    Def(R`<b>Fundamental theorem of algebra.</b> Every nonconstant polynomial with complex coefficients has a zero in \(\mathbb{C}\). So it factors as \[p(z) = c(z - \lambda_1)\cdots(z - \lambda_m)\]`, "The λ's may repeat. The book includes a proof; what you use later is the statement."),
    Ex("Real versus complex", [
      R`\(x^3 - x^2 + x - 1 = (x - 1)(x^2 + 1)\) over \(\mathbb{R}\), and \(x^2 + 1\) cannot be broken further.`,
      R`Over \(\mathbb{C}\): \((x - 1)(x - i)(x + i)\).`
    ], "Non-real zeros of a real polynomial come in conjugate pairs. Over ℝ, the unbreakable pieces have degree 1 or 2.")
  ], R`\(p(\lambda) = 0\) exactly when \(z - \lambda\) is a factor of \(p\). Over \(\mathbb{C}\), every nonconstant polynomial factors completely into linear pieces.`, [
    R`Remainder on dividing by \(z - \lambda\): just compute \(p(\lambda)\).`,
    "Ask whether you are over ℝ or ℂ before saying something factors."
  ]);

  laAdd("eig", "2027-02-15", "§5A", "Eigenvalues and invariant subspaces", "Directions an operator does not turn", R`An operator is a linear map from a space to itself. An eigenvector is a nonzero vector that only gets scaled. Find enough of them and the operator becomes easy to understand.`, [
    P(R`An <b>operator</b> on \(V\) is a linear map \(T : V \to V\). Because input and output live in the same space, you can compare them, and apply \(T\) again: \(T^2 = TT\). To understand \(T\), look for smaller pieces of \(V\) that \(T\) keeps to themselves.`),
    Def(R`A subspace \(U\) is <b>invariant</b> under \(T\) if \(u \in U\) implies \(Tu \in U\).`, "Vectors may move inside U, but they never leave it."),
    Def(R`\(\lambda \in \mathbb{F}\) is an <b>eigenvalue</b> of \(T\) if there is \(v \ne 0\) with \[Tv = \lambda v\] Such a \(v\) is an <b>eigenvector</b>.`, "This is the smallest invariant subspace that matters: the line through v."),
    Fig({ alt: "Eigenvectors keep their direction", lines: [[0, 0, 1, 1, GREEN], [0, 0, 1, -1, BLUE]], arrows: [[3, 3, "T(1,1)", GREEN], [1, 1, "", GREEN], [1, -1, "T(1,−1)", BLUE], [1, 0, "", RED], [2, 1, "T(1,0)", RED]], caption: "T(x, y) = (2x + y, x + 2y). (1, 1) is stretched by 3 and (1, −1) stays put, so both are eigenvectors. (1, 0) is turned to (2, 1), so it is not." }),
    Ex("Finding eigenvalues of a 2-by-2 matrix", [
      R`\(T(x, y) = (2x + y,\ x + 2y)\). We want a nonzero \((x, y)\) with \(2x + y = \lambda x\) and \(x + 2y = \lambda y\).`,
      R`So \((2 - \lambda)x + y = 0\) and \(x + (2 - \lambda)y = 0\).`,
      R`From the first, \(y = -(2 - \lambda)x\). Put it in the second: \((1 - (2 - \lambda)^2)x = 0\).`,
      R`If \(x = 0\) then \(y = 0\), not allowed. So \((2 - \lambda)^2 = 1\): \(\lambda = 1\) or \(\lambda = 3\).`,
      R`\(\lambda = 3\): \(y = x\), eigenvector \((1, 1)\). \(\lambda = 1\): \(y = -x\), eigenvector \((1, -1)\).`
    ], "Axler postpones determinants to the last chapter. Solve the equations directly, or use the minimal polynomial from the next lesson."),
    Def(R`For \(V\) finite-dimensional, these say the same thing:<br>• \(\lambda\) is an eigenvalue of \(T\)<br>• \(T - \lambda I\) is not injective<br>• \(T - \lambda I\) is not surjective<br>• \(T - \lambda I\) is not invertible`, R`\(Tv = \lambda v\) means \((T - \lambda I)v = 0\). Then use the lesson on invertible maps.`),
    Pf("Different eigenvalues, independent eigenvectors (two of them)", R`If \(Tu = \alpha u\), \(Tv = \beta v\), \(\alpha \ne \beta\), and \(u, v \ne 0\), then \(u, v\) is linearly independent.`, [
      [R`Suppose \(au + bv = 0\).`, "The opening line."],
      [R`Apply \(T - \beta I\): \(a(\alpha - \beta)u + b(\beta - \beta)v = 0\).`, "This operator kills v and only scales u."],
      [R`So \(a(\alpha - \beta)u = 0\). Since \(\alpha \ne \beta\) and \(u \ne 0\), \(a = 0\).`, "A scalar times a vector is 0 only if one of them is 0."],
      [R`Then \(bv = 0\) with \(v \ne 0\), so \(b = 0\).`, "The general case repeats this idea."]
    ]),
    W("An eigenvector is never 0. An eigenvalue may be 0, and that means T is not injective.")
  ], R`\(\lambda\) is an eigenvalue of \(T\) if \(Tv = \lambda v\) for some \(v \ne 0\). Equivalently (finite-dimensional), \(T - \lambda I\) is not invertible. Eigenvectors for distinct eigenvalues are independent.`, [
    "Given v: compute Tv and see what multiple it is.",
    R`Given the matrix: write \(Tv = \lambda v\) as equations and ask when there is a nonzero solution.`
  ]);

  laAdd("minpoly", "2027-02-17", "§5B", "The minimal polynomial", "One polynomial that knows every eigenvalue", R`You can put an operator into a polynomial. The smallest polynomial that turns \(T\) into 0 has the eigenvalues of \(T\) as its zeros, and it exists for every operator on a finite-dimensional space.`, [
    Def(R`If \(p(z) = a_0 + a_1z + \cdots + a_mz^m\), then \[p(T) = a_0I + a_1T + \cdots + a_mT^m\]`, "The constant term gets an I, because the result must be an operator."),
    Ex("Plug in an operator", [
      R`\(T(x, y) = (2x + y,\ x + 2y)\). Then \(T^2(x, y) = (5x + 4y,\ 4x + 5y)\).`,
      R`\(T^2 - 4T + 3I\) sends \((x, y)\) to \((5x + 4y - 8x - 4y + 3x,\ 4x + 5y - 4x - 8y + 3y) = (0, 0)\).`,
      R`So \(p(z) = z^2 - 4z + 3 = (z - 1)(z - 3)\) satisfies \(p(T) = 0\).`,
      R`Its zeros, 1 and 3, are the eigenvalues we found last time.`
    ], "That is not a coincidence."),
    Def(R`The <b>minimal polynomial</b> of \(T\) is the unique monic polynomial \(p\) of smallest degree with \(p(T) = 0\). Its degree is at most \(\dim V\).`, "Monic: leading coefficient 1."),
    Def(R`<b>1.</b> The zeros of the minimal polynomial are exactly the eigenvalues of \(T\).<br><b>2.</b> \(q(T) = 0\) if and only if \(q\) is a multiple of the minimal polynomial.`, ""),
    Pf("Every eigenvalue is a zero", R`If \(\lambda\) is an eigenvalue of \(T\) and \(p\) is the minimal polynomial, then \(p(\lambda) = 0\).`, [
      [R`Take \(v \ne 0\) with \(Tv = \lambda v\).`, "Definition of eigenvalue."],
      [R`Then \(T^kv = \lambda^kv\) for every \(k\), so \(p(T)v = p(\lambda)v\).`, "Apply T repeatedly, then combine."],
      [R`But \(p(T) = 0\), so \(p(\lambda)v = 0\).`, "p is the minimal polynomial."],
      [R`Since \(v \ne 0\), \(p(\lambda) = 0\).`, "Done."]
    ]),
    Def(R`Every operator on a nonzero finite-dimensional <b>complex</b> vector space has an eigenvalue.`, "The minimal polynomial is nonconstant, so by the fundamental theorem of algebra it has a zero. This is where ℂ pays off."),
    Ex("How to find it", [
      R`Pick a vector \(v\) and compute \(v, Tv, T^2v, \dots\) until one is a combination of the earlier ones.`,
      R`That relation gives a polynomial \(q\) with \(q(T)v = 0\).`,
      R`If \(\deg q = \dim V\), then \(q\) (made monic) is the minimal polynomial. If not, try another \(v\) or check \(q(T)\) on a basis.`
    ])
  ], R`The minimal polynomial of \(T\) is the monic polynomial of least degree with \(p(T) = 0\). Its zeros are exactly the eigenvalues, and \(q(T) = 0\) exactly when it divides \(q\).`, [
    R`Given an equation like \(T^2 = T\): move everything to one side, factor, and the eigenvalues must be among the zeros.`,
    "For a diagonal matrix: one factor per distinct diagonal entry."
  ]);

  laAdd("upper", "2027-02-19", "§5C", "Upper-triangular matrices", "Eigenvalues you can read off", "A good basis makes a matrix simple. The first goal is zeros below the diagonal. Then the eigenvalues are sitting on the diagonal.", [
    Def(R`\[\begin{pmatrix}\lambda_1 & & * \\ & \ddots & \\ 0 & & \lambda_n\end{pmatrix}\]`, "Upper triangular: everything below the diagonal is 0. The star means “anything”."),
    Def(R`For a basis \(v_1, \dots, v_n\), these say the same thing:<br>• \(\mathcal M(T)\) is upper triangular<br>• \(Tv_k \in \operatorname{span}(v_1, \dots, v_k)\) for each \(k\)<br>• \(\operatorname{span}(v_1, \dots, v_k)\) is invariant under \(T\) for each \(k\)`, "Read column k: only the first k rows may be nonzero."),
    Def(R`If \(\mathcal M(T)\) is upper triangular, the eigenvalues of \(T\) are exactly its diagonal entries.`, ""),
    Ex("Reading it off", [
      R`\(\begin{pmatrix}2&7&1\\0&5&3\\0&0&5\end{pmatrix}\) has eigenvalues 2 and 5.`,
      R`So \(T\) is invertible, since 0 is not on the diagonal.`,
      R`\(e_1 = (1,0,0)\) is an eigenvector: column 1 says \(Te_1 = 2e_1\).`
    ]),
    Def(R`\(T\) has an upper-triangular matrix in some basis \(\iff\) its minimal polynomial is \((z - \lambda_1)\cdots(z - \lambda_m)\) for some \(\lambda_1, \dots, \lambda_m \in \mathbb{F}\).`, "Repeats allowed. Over ℂ this always holds, so every operator on a finite-dimensional complex space can be made upper triangular."),
    W(R`Over \(\mathbb{R}\) it can fail. Rotation by 90° has minimal polynomial \(z^2 + 1\), which has no real factors.`)
  ], R`If \(\mathcal M(T)\) is upper triangular, its diagonal entries are the eigenvalues. Over \(\mathbb{C}\), every operator on a finite-dimensional space has an upper-triangular matrix in some basis.`, [
    "Read the diagonal.",
    "For “can it be made upper triangular”: does the minimal polynomial split into linear factors?"
  ]);

  laAdd("diag", "2027-02-22", "§5D", "Diagonalizable operators", "The best possible basis", "If there is a basis made of eigenvectors, the matrix is diagonal, and everything about the operator is visible. Not every operator allows it.", [
    Def(R`\(T\) is <b>diagonalizable</b> if it has a diagonal matrix in some basis. The <b>eigenspace</b> is \[E(\lambda, T) = \operatorname{null}(T - \lambda I) = \{v : Tv = \lambda v\}\]`, "The eigenspace contains all eigenvectors for λ, together with 0."),
    Def(R`With \(\lambda_1, \dots, \lambda_m\) the distinct eigenvalues of \(T\), these are equivalent:<br>• \(T\) is diagonalizable<br>• \(V\) has a basis of eigenvectors of \(T\)<br>• \(V = E(\lambda_1, T) \oplus \cdots \oplus E(\lambda_m, T)\)<br>• \(\dim V = \dim E(\lambda_1, T) + \cdots + \dim E(\lambda_m, T)\)`, "The last one is the practical test: add up the eigenspace dimensions."),
    Ex("One that works, one that does not", [
      R`\(A = \begin{pmatrix}3&1\\0&5\end{pmatrix}\): eigenvalues 3 and 5, distinct, dimension 2. Diagonalizable.`,
      R`\(B = \begin{pmatrix}3&1\\0&3\end{pmatrix}\): only eigenvalue 3. Solve \((B - 3I)v = 0\): \(y = 0\), so \(E(3, B)\) is the span of \((1, 0)\), dimension 1.`,
      R`\(1 \lt 2\), so \(B\) is not diagonalizable.`
    ], "A repeated diagonal entry is a warning, not a verdict. The identity repeats and is already diagonal."),
    Def(R`<b>Enough distinct eigenvalues:</b> \(\dim V\) distinct eigenvalues \(\implies\) diagonalizable.<br><b>Exact test:</b> diagonalizable \(\iff\) the minimal polynomial is \((z - \lambda_1)\cdots(z - \lambda_m)\) with <b>distinct</b> \(\lambda\)'s.`, "The first is only one-way."),
    Ex("Why anyone wants this: powers", [
      R`\(T(x, y) = (2x + y,\ x + 2y)\). Find \(T^{10}(2, 0)\).`,
      R`Write in eigenvectors: \((2, 0) = (1, 1) + (1, -1)\).`,
      R`\(T^{10}(1,1) = 3^{10}(1,1)\) and \(T^{10}(1,-1) = (1,-1)\).`,
      R`Answer: \((3^{10} + 1,\ 3^{10} - 1) = (59050, 59048)\).`
    ], "On eigenvectors, powers of T are powers of numbers. The same idea solves recurrences such as the Fibonacci numbers.")
  ], R`\(T\) is diagonalizable exactly when \(V\) has a basis of eigenvectors, exactly when its minimal polynomial is a product of distinct linear factors. \(\dim V\) distinct eigenvalues is enough.`, [
    "Distinct eigenvalues, as many as the dimension? Yes, at once.",
    "Otherwise add up the dimensions of the eigenspaces."
  ]);

  laAdd("commute", "2027-02-24", "§5E", "Commuting operators", "Sharing a good basis", R`When \(ST = TS\), the two operators respect each other's eigenspaces. That lets one basis serve both.`, [
    Def(R`\(S\) and \(T\) <b>commute</b> if \(ST = TS\).`, R`Rare for two random operators. But \(T\) always commutes with \(T^2\), with \(I\), and with every \(p(T)\).`),
    Pf("The key fact", R`If \(ST = TS\), then \(E(\lambda, S)\) is invariant under \(T\).`, [
      [R`Let \(v \in E(\lambda, S)\), so \(Sv = \lambda v\).`, "Invariant: take a vector in it."],
      [R`\(S(Tv) = T(Sv) = T(\lambda v) = \lambda Tv\).`, "Commute, then linearity."],
      [R`So \(Tv \in E(\lambda, S)\).`, "That is the membership test. Done."]
    ]),
    Def(R`Two diagonalizable operators have diagonal matrices in the <b>same</b> basis \(\iff\) they commute.`, ""),
    Def(R`On a nonzero finite-dimensional <b>complex</b> space, commuting operators have a common eigenvector, and there is one basis in which both are upper triangular.`, "Restrict T to an eigenspace of S. It is an operator on a complex space, so it has an eigenvector there."),
    Ex("What it gives you", [
      R`If \(Sv = 2v\) and \(Tv = 5v\) for the same \(v\), then \((S + T)v = 7v\) and \(STv = 10v\).`,
      "Without a shared eigenvector, you cannot add or multiply eigenvalues."
    ])
  ], R`If \(ST = TS\), eigenspaces of \(S\) are invariant under \(T\). Diagonalizable operators are diagonal in one common basis exactly when they commute.`, [
    R`Whenever you see \(ST = TS\) and \(Sv = \lambda v\), apply \(T\) to both sides.`
  ]);

  LA_LESSONS.la_rev5 = { id: "la_rev5", mode: "mixed", pass: 9, of: 12, due: "2027-02-26", sec: "Chapter 5 review notes", title: "Chapter 5 review", sub: "How the pieces fit", gist: "One table organises the chapter: what the minimal polynomial looks like decides how simple the matrix can be made.",
    blocks: [
      Tbl(["Minimal polynomial", "Best matrix in some basis", "Example"], [
        ["any (over ℝ it may have no linear factors)", "no guarantee", R`rotation by 90°: \(z^2 + 1\)`],
        ["linear factors, repeats allowed", "upper triangular", R`\(\begin{pmatrix}3&1\\0&3\end{pmatrix}\): \((z - 3)^2\)`],
        ["distinct linear factors", "diagonal", R`\(\begin{pmatrix}3&0\\0&5\end{pmatrix}\): \((z-3)(z-5)\)`]
      ], "Over ℂ, every operator is at least in the second row."),
      Tbl(["Asked to…", "Do this"], [
        [R`show \(\lambda\) is an eigenvalue`, R`exhibit \(v \ne 0\) with \(Tv = \lambda v\), or show \(T - \lambda I\) is not injective`],
        ["find all eigenvalues", "triangular: read the diagonal. Otherwise solve, or find the minimal polynomial"],
        [R`use an equation such as \(T^2 = 3T\)`, R`the minimal polynomial divides \(z^2 - 3z\)`],
        ["decide diagonalizable", "count distinct eigenvalues, else add eigenspace dimensions"],
        [R`compute \(T^{20}v\)`, "write v in eigenvectors"]
      ]),
      P("The instructor will hand out separate review notes for this chapter. Work through those first; use this checkpoint afterwards to see what is still shaky.")
    ] };

  /* ================= stage 5 ================= */
  laAdd("inner", "2027-03-01", "§6A", "Inner products and norms", "Length and angle, by rules", "Vector spaces so far have had no lengths or angles. An inner product adds them, again through a short list of rules.", [
    P(R`In \(\mathbb{R}^n\) the dot product is \(x \cdot y = x_1y_1 + \cdots + x_ny_n\), and \(x \cdot x\) is the squared length. As with vector spaces, we keep the rules it obeys and forget the formula.`),
    Def(R`An <b>inner product</b> assigns to each pair \(u, v\) a number \(\langle u, v\rangle \in \mathbb{F}\) with<br>1. \(\langle v, v\rangle \ge 0\)<br>2. \(\langle v, v\rangle = 0\) exactly when \(v = 0\)<br>3. \(\langle u + v, w\rangle = \langle u, w\rangle + \langle v, w\rangle\)<br>4. \(\langle \lambda u, v\rangle = \lambda\langle u, v\rangle\)<br>5. \(\langle u, v\rangle = \overline{\langle v, u\rangle}\)`, "The bar matters only over ℂ. It is what keeps ⟨v, v⟩ real."),
    Tbl(["Space", "Inner product"], [
      [R`\(\mathbb{R}^n\)`, R`\(x_1y_1 + \cdots + x_ny_n\)`],
      [R`\(\mathbb{C}^n\)`, R`\(x_1\overline{y_1} + \cdots + x_n\overline{y_n}\)`],
      [R`continuous functions on \([-1, 1]\)`, R`\(\int_{-1}^{1} f(x)g(x)\,dx\)`]
    ]),
    Def(R`<b>Norm:</b> \(\|v\| = \sqrt{\langle v, v\rangle}\), and \(\|\lambda v\| = |\lambda|\,\|v\|\).`, "In ℝⁿ this is ordinary length."),
    P(R`From rules 4 and 5, a scalar in the <b>second</b> slot comes out conjugated: \(\langle u, \lambda v\rangle = \overline\lambda\langle u, v\rangle\).`),
    Ex("The move behind almost every proof here", [
      R`Expand a squared norm: \(\|u + v\|^2 = \langle u + v,\ u + v\rangle\)`,
      R`\(= \|u\|^2 + \langle u, v\rangle + \langle v, u\rangle + \|v\|^2\).`,
      R`Over \(\mathbb{R}\): \(\|u\|^2 + 2\langle u, v\rangle + \|v\|^2\). It looks like \((a + b)^2\) because the same rules are at work.`
    ], "Always square norms before working with them. The square root only gets in the way.")
  ], R`An inner product is positive, definite, linear in the first slot, and conjugate symmetric: \(\langle u, v\rangle = \overline{\langle v, u\rangle}\). The norm is \(\|v\| = \sqrt{\langle v, v\rangle}\).`, [
    "Compute slot by slot.",
    "Scalars leave the first slot unchanged and the second slot conjugated."
  ]);

  laAdd("cs", "2027-03-01", "§6A", "Orthogonality and Cauchy–Schwarz", "Right angles do all the work", "Two vectors are orthogonal when their inner product is 0. From that one idea come Pythagoras, projection onto a line, and the most used inequality in mathematics.", [
    Def(R`\(u \perp v\) (<b>orthogonal</b>) means \(\langle u, v\rangle = 0\). Then \[\|u + v\|^2 = \|u\|^2 + \|v\|^2\]`, "Pythagoras: expand, and the middle terms are 0."),
    Def(R`<b>Orthogonal decomposition.</b> For \(v \ne 0\), \[u = cv + w, \qquad c = \frac{\langle u, v\rangle}{\|v\|^2}, \qquad w \perp v\]`, "cv is the shadow of u on the line through v. w is what is left."),
    Fig({ alt: "Splitting u into a part along v and a part perpendicular to it", lines: [[0, 0, 2, 1, BLUE]], arrows: [[3, 4, "u", GREEN], [4, 2, "cv", BLUE], [3, 4, "w", RED, 4, 2]], caption: "u = (3, 4), v = (2, 1). c = (6 + 4)/5 = 2, so cv = (4, 2) and w = (−1, 2), which is perpendicular to v." }),
    P(R`Where does \(c\) come from? We want \(u - cv\) orthogonal to \(v\): \(0 = \langle u - cv, v\rangle = \langle u, v\rangle - c\|v\|^2\). Solve for \(c\).`),
    Pf("Cauchy–Schwarz", R`\(|\langle u, v\rangle| \le \|u\|\,\|v\|\).`, [
      [R`If \(v = 0\), both sides are 0. Suppose \(v \ne 0\).`, "Clear the special case so we can divide."],
      [R`Write \(u = cv + w\) with \(c = \langle u, v\rangle/\|v\|^2\) and \(w \perp v\).`, "Orthogonal decomposition."],
      [R`By Pythagoras, \(\|u\|^2 = |c|^2\|v\|^2 + \|w\|^2 \ge |c|^2\|v\|^2\).`, "A leg is no longer than the hypotenuse."],
      [R`\(|c|^2\|v\|^2 = \dfrac{|\langle u, v\rangle|^2}{\|v\|^2}\).`, "Substitute c."],
      [R`Multiply by \(\|v\|^2\) and take square roots.`, "Equality happens exactly when w = 0, that is, when u is a multiple of v."]
    ]),
    Def(R`<b>Triangle inequality:</b> \(\|u + v\| \le \|u\| + \|v\|\).`, "Expand ‖u + v‖² and use Cauchy–Schwarz on the middle terms.")
  ], R`\(u \perp v\) means \(\langle u, v\rangle = 0\). Cauchy–Schwarz: \(|\langle u, v\rangle| \le \|u\|\,\|v\|\), with equality exactly when one is a multiple of the other.`, [
    R`For "make it orthogonal": set the inner product equal to 0 and solve.`,
    R`For the part along \(v\): \(c = \langle u, v\rangle/\|v\|^2\).`
  ]);

  laAdd("gs", "2027-03-03", "§6B", "Orthonormal bases and Gram–Schmidt", "Bases where coordinates are free", "With an orthonormal basis, you find coordinates by taking inner products instead of solving equations. Gram–Schmidt builds one from any basis.", [
    Def(R`\(e_1, \dots, e_m\) is <b>orthonormal</b> if \(\|e_k\| = 1\) and \(\langle e_j, e_k\rangle = 0\) for \(j \ne k\).`, "Perpendicular to one another, each of length 1. Such a list is automatically independent."),
    Def(R`If \(e_1, \dots, e_n\) is an orthonormal basis, \[v = \langle v, e_1\rangle e_1 + \cdots + \langle v, e_n\rangle e_n \qquad \|v\|^2 = |\langle v, e_1\rangle|^2 + \cdots + |\langle v, e_n\rangle|^2\]`, "No system to solve."),
    Def(R`<b>Gram–Schmidt.</b> Start with independent \(v_1, \dots, v_m\). Let \(f_1 = v_1\), and for \(k \ge 2\) \[f_k = v_k - \frac{\langle v_k, f_1\rangle}{\|f_1\|^2}f_1 - \cdots - \frac{\langle v_k, f_{k-1}\rangle}{\|f_{k-1}\|^2}f_{k-1}\] Then \(e_k = f_k/\|f_k\|\).`, "From each vector, subtract its shadow on the ones before. Normalize at the end."),
    Ex("By hand", [
      R`\(v_1 = (1, 1, 0)\), \(v_2 = (1, 0, 1)\).`,
      R`\(f_1 = (1, 1, 0)\), with \(\|f_1\|^2 = 2\).`,
      R`\(\langle v_2, f_1\rangle = 1\), so \(f_2 = (1, 0, 1) - \tfrac12(1, 1, 0) = (\tfrac12, -\tfrac12, 1)\).`,
      R`Check: \(\langle f_2, f_1\rangle = \tfrac12 - \tfrac12 + 0 = 0\).`,
      R`\(\|f_2\|^2 = \tfrac14 + \tfrac14 + 1 = \tfrac32\). So \(e_1 = \tfrac{1}{\sqrt2}(1,1,0)\) and \(e_2 = \sqrt{\tfrac23}\,(\tfrac12, -\tfrac12, 1)\).`
    ], "Check orthogonality before you normalize. It catches nearly every slip."),
    Def(R`<b>Riesz representation theorem.</b> \(V\) finite-dimensional, \(\varphi : V \to \mathbb{F}\) linear. There is exactly one \(v \in V\) with \(\varphi(u) = \langle u, v\rangle\) for all \(u\).`, "A linear map into the scalars is always “inner product with a fixed vector”."),
    P(R`Two consequences: every finite-dimensional inner product space has an orthonormal basis, and if \(T\) has an upper-triangular matrix in some basis, it has one in some <b>orthonormal</b> basis (Schur's theorem, over \(\mathbb{C}\)). The second will be used to prove the spectral theorem.`)
  ], R`Orthonormal: length 1, mutually orthogonal. In an orthonormal basis \(v = \sum \langle v, e_k\rangle e_k\). Gram–Schmidt: subtract the shadows on the earlier vectors, then divide by the norm.`, [
    "Coordinates: take the inner product with each basis vector.",
    "Gram–Schmidt: subtract, check it is orthogonal, normalize."
  ]);

  laAdd("proj", "2027-03-05", "§6C", "Orthogonal complements and projections", "The closest point", "How close can you get to a vector while staying inside a subspace? Drop a perpendicular. This is least squares, and it is why statistics runs on linear algebra.", [
    Def(R`\[U^\perp = \{v \in V : \langle v, u\rangle = 0 \text{ for every } u \in U\}\]`, "The orthogonal complement. It is always a subspace."),
    Def(R`If \(U\) is finite-dimensional, \(V = U \oplus U^\perp\). So \(\dim U^\perp = \dim V - \dim U\) (when \(V\) is finite-dimensional) and \((U^\perp)^\perp = U\).`, ""),
    Def(R`Write \(v = u + w\) with \(u \in U\), \(w \in U^\perp\). The <b>orthogonal projection</b> is \(P_Uv = u\). With an orthonormal basis of \(U\): \[P_Uv = \langle v, e_1\rangle e_1 + \cdots + \langle v, e_m\rangle e_m\]`, R`Also \(P_U^2 = P_U\), \(\operatorname{range}P_U = U\), \(\operatorname{null}P_U = U^\perp\).`),
    Pf("The projection is the closest point", R`For every \(u \in U\), \(\|v - P_Uv\| \le \|v - u\|\).`, [
      [R`\(v - u = (v - P_Uv) + (P_Uv - u)\).`, "Insert the projection: subtract it and add it back."],
      [R`The first piece is in \(U^\perp\) and the second is in \(U\).`, "Definition of projection; U is a subspace."],
      [R`So \(\|v - u\|^2 = \|v - P_Uv\|^2 + \|P_Uv - u\|^2 \ge \|v - P_Uv\|^2\).`, "Pythagoras. Equality only when u is the projection."]
    ]),
    Ex("Least squares in one picture", [
      R`Three data points \((1, 1), (2, 2), (3, 2)\). Best line \(y = a + bx\)?`,
      R`Predictions form \(a(1,1,1) + b(1,2,3)\): a 2-dimensional subspace \(U\) of \(\mathbb{R}^3\).`,
      R`Project \(y = (1, 2, 2)\) onto \(U\). An orthogonal basis of \(U\) is \((1,1,1), (-1,0,1)\).`,
      R`\(P_Uy = \tfrac53(1,1,1) + \tfrac12(-1,0,1) = (\tfrac76, \tfrac{10}6, \tfrac{13}6)\).`,
      R`The slope is \(\tfrac12\), and the line is \(y = \tfrac23 + \tfrac12x\).`
    ], "Your data is one point in ℝ³. The best fit is its shadow on the plane of possible predictions."),
    W(R`\(U^\perp\) is not "everything outside \(U\)". Most vectors are in neither.`)
  ], R`\(V = U \oplus U^\perp\). \(P_Uv = \sum \langle v, e_k\rangle e_k\) over an orthonormal basis of \(U\), and it is the point of \(U\) closest to \(v\).`, [
    R`One vector \(u\): \(P_Uv = \dfrac{\langle v, u\rangle}{\|u\|^2}u\).`,
    "“Closest”, “best approximation” and “minimize” all mean: project."
  ]);

  LA_LESSONS.la_rev6 = { id: "la_rev6", mode: "mixed", pass: 9, of: 12, due: "2027-03-08", sec: "Chapter 6 review notes", title: "Chapter 6 review", sub: "Inner products on one page", gist: "Nearly everything in Chapter 6 is one move: split a vector into a piece in a subspace and a piece perpendicular to it, then use Pythagoras.",
    blocks: [
      Tbl(["You want", "Use"], [
        [R`show \(v = 0\)`, R`show \(\langle v, v\rangle = 0\), or that \(v\) is orthogonal to everything`],
        ["coordinates", R`an orthonormal basis: \(\langle v, e_k\rangle\)`],
        ["an orthonormal basis", "Gram–Schmidt"],
        ["an upper bound on an inner product", "Cauchy–Schwarz"],
        ["the closest point, a best fit, a minimum distance", R`\(P_Uv\)`],
        [R`\(\dim U^\perp\)`, R`\(\dim V - \dim U\)`],
        [R`a statement about \(\|u + v\|\)`, R`square it and expand`]
      ]),
      Ex("Say each of these without looking", [
        "The five rules of an inner product.",
        "The proof of Pythagoras, in one line.",
        R`Where the coefficient \(\langle u, v\rangle/\|v\|^2\) comes from.`,
        "The proof of Cauchy–Schwarz.",
        "Why the projection is the closest point."
      ]),
      P("As with Chapter 5, the instructor's review notes come first. This checkpoint mixes the whole chapter.")
    ] };

  /* ================= stage 6 ================= */
  laAdd("adj", "2027-03-10", "§7A", "The adjoint", "Moving an operator across the inner product", R`Each linear map \(T\) between inner product spaces has a partner \(T^*\) that does the same job from the other slot. In coordinates it is the conjugate transpose.`, [
    Def(R`For \(T \in \mathcal L(V, W)\), the <b>adjoint</b> \(T^* : W \to V\) is the map with \[\langle Tv, w\rangle = \langle v, T^*w\rangle \quad \text{for all } v \in V,\ w \in W\]`, "It exists and is unique by the Riesz representation theorem. V and W are finite-dimensional from here on."),
    Ex("Finding one", [
      R`\(T : \mathbb{R}^3 \to \mathbb{R}^2\), \(T(x_1, x_2, x_3) = (x_2 + 3x_3,\ 2x_1)\).`,
      R`\(\langle Tx, (y_1, y_2)\rangle = x_2y_1 + 3x_3y_1 + 2x_1y_2\).`,
      R`Collect by \(x\)'s: \(x_1(2y_2) + x_2(y_1) + x_3(3y_1)\).`,
      R`So \(T^*(y_1, y_2) = (2y_2,\ y_1,\ 3y_1)\).`
    ], "Write the inner product, regroup by the input's slots, read off the answer."),
    Def(R`In <b>orthonormal</b> bases, \(\mathcal M(T^*)\) is the conjugate transpose of \(\mathcal M(T)\).`, "Swap rows with columns and conjugate every entry. With a basis that is not orthonormal this fails."),
    Tbl(["Rule", ""], [
      [R`\((S + T)^* = S^* + T^*\)`, ""],
      [R`\((\lambda T)^* = \overline\lambda T^*\)`, "conjugate, because it is leaving the second slot"],
      [R`\((T^*)^* = T\)`, ""],
      [R`\((ST)^* = T^*S^*\)`, "order reverses"],
      [R`\(\operatorname{null}T^* = (\operatorname{range}T)^\perp\)`, "what the adjoint kills is what T cannot get near"]
    ]),
    Pf("The null space of the adjoint", R`\(\operatorname{null} T^* = (\operatorname{range} T)^\perp\).`, [
      [R`\(w \in \operatorname{null}T^*\) means \(T^*w = 0\).`, "Definition."],
      [R`That holds exactly when \(\langle v, T^*w\rangle = 0\) for all \(v\).`, "Only 0 is orthogonal to everything."],
      [R`That is \(\langle Tv, w\rangle = 0\) for all \(v\).`, "Definition of the adjoint."],
      [R`That is \(w \in (\operatorname{range}T)^\perp\).`, "Each step was “exactly when”, so both directions are done."]
    ])
  ], R`\(\langle Tv, w\rangle = \langle v, T^*w\rangle\) for all \(v, w\). In orthonormal bases, \(T^*\) has the conjugate transpose matrix.`, [
    "With a matrix: transpose, then conjugate.",
    "Without: move T across the inner product and regroup."
  ]);

  laAdd("sa", "2027-03-10", "§7A", "Self-adjoint and normal operators", "The well-behaved ones", R`An operator equal to its own adjoint behaves like a real number. One that merely commutes with its adjoint is called normal, and still has perpendicular eigenvectors.`, [
    Def(R`<b>Self-adjoint:</b> \(T = T^*\), that is \(\langle Tv, w\rangle = \langle v, Tw\rangle\).<br><b>Normal:</b> \(TT^* = T^*T\).`, "Self-adjoint implies normal. In an orthonormal basis over ℝ, self-adjoint means a symmetric matrix."),
    Tbl(["Matrix (standard basis)", "Self-adjoint?", "Normal?"], [
      [R`\(\begin{pmatrix}2&1\\1&3\end{pmatrix}\)`, "yes", "yes"],
      [R`\(\begin{pmatrix}0&-1\\1&0\end{pmatrix}\)`, "no", "yes"],
      [R`\(\begin{pmatrix}1&1\\0&2\end{pmatrix}\)`, "no", "no"],
      [R`\(\begin{pmatrix}2&1+i\\1-i&3\end{pmatrix}\)`, "yes", "yes"]
    ]),
    Pf("Real eigenvalues", "Every eigenvalue of a self-adjoint operator is real.", [
      [R`Let \(Tv = \lambda v\) with \(v \ne 0\).`, "Definition of eigenvalue."],
      [R`\(\lambda\|v\|^2 = \langle \lambda v, v\rangle = \langle Tv, v\rangle\)`, "λ leaves the first slot unchanged."],
      [R`\(= \langle v, Tv\rangle = \langle v, \lambda v\rangle = \overline\lambda\|v\|^2\).`, "Self-adjoint; λ leaves the second slot conjugated."],
      [R`Since \(\|v\|^2 \ne 0\), \(\lambda = \overline\lambda\).`, "So λ is real."]
    ]),
    Pf("Perpendicular eigenvectors (self-adjoint case)", R`If \(T = T^*\), \(Tu = \alpha u\), \(Tv = \beta v\) and \(\alpha \ne \beta\), then \(u \perp v\).`, [
      [R`\(\alpha\langle u, v\rangle = \langle Tu, v\rangle = \langle u, Tv\rangle\)`, "Self-adjoint."],
      [R`\(= \langle u, \beta v\rangle = \beta\langle u, v\rangle\).`, "β is real, so the bar does nothing."],
      [R`So \((\alpha - \beta)\langle u, v\rangle = 0\), and \(\alpha \ne \beta\).`, R`Hence \(\langle u, v\rangle = 0\). For normal operators the same result holds, using \(T^*v = \overline\beta v\).`]
    ]),
    Def(R`\(T\) is normal \(\iff \|Tv\| = \|T^*v\|\) for every \(v\).`, "")
  ], R`Self-adjoint: \(T = T^*\); its eigenvalues are real. Normal: \(TT^* = T^*T\). For both, eigenvectors with different eigenvalues are orthogonal.`, [
    "Over ℝ, look for symmetry across the diagonal. Over ℂ, for conjugate symmetry.",
    R`For normal, multiply out \(TT^*\) and \(T^*T\).`
  ]);

  laAdd("spectral", "2027-03-12", "§7B", "The spectral theorem", "Where the whole course was heading", "Which operators have an orthonormal basis of eigenvectors? Over ℝ, exactly the self-adjoint ones. Over ℂ, exactly the normal ones.", [
    Def(R`<b>Real spectral theorem.</b> On a finite-dimensional real inner product space: \(T\) is self-adjoint \(\iff\) \(V\) has an orthonormal basis of eigenvectors of \(T\).<br><b>Complex spectral theorem.</b> On a finite-dimensional complex inner product space: \(T\) is normal \(\iff\) \(V\) has an orthonormal basis of eigenvectors of \(T\).`, "Orthonormal gives easy coordinates. Eigenvectors give a diagonal matrix. These operators have both at once."),
    Ex("See it happen", [
      R`\(A = \begin{pmatrix}2&1\\1&2\end{pmatrix}\) is symmetric, so self-adjoint.`,
      R`Eigenvalue 3 with \((1, 1)\), and eigenvalue 1 with \((1, -1)\).`,
      R`\(\langle(1,1),(1,-1)\rangle = 0\): perpendicular, as promised.`,
      R`Normalize: \(e_1 = \tfrac1{\sqrt2}(1,1)\), \(e_2 = \tfrac1{\sqrt2}(1,-1)\). In this basis \(T\) is \(\begin{pmatrix}3&0\\0&1\end{pmatrix}\).`
    ], "A symmetric matrix just stretches space along perpendicular axes."),
    Pf("The easy direction", R`If \(V\) (real) has an orthonormal basis of eigenvectors of \(T\), then \(T\) is self-adjoint.`, [
      [R`In that basis \(\mathcal M(T)\) is diagonal with real entries.`, "Basis of eigenvectors."],
      [R`Its transpose is itself.`, "A diagonal matrix is symmetric."],
      [R`Since the basis is orthonormal, \(\mathcal M(T^*) = \mathcal M(T)\), so \(T^* = T\).`, "The transpose rule needs orthonormal."]
    ]),
    P(R`<b>The idea of the hard direction, over \(\mathbb{C}\).</b> By Schur's theorem \(T\) has an upper-triangular matrix in some orthonormal basis. Since \(T\) is normal, \(\|Te_1\| = \|T^*e_1\|\). The left side is the length of column 1, just \(|\lambda_1|\). The right side is the length of row 1. So the rest of row 1 must be 0. Repeat with \(e_2\), \(e_3\), and so on, and the matrix turns out to be diagonal.`),
    P(R`<b>Over \(\mathbb{R}\)</b>, one shows that the minimal polynomial of a self-adjoint operator splits into real linear factors. Then the same argument runs.`),
    Tbl(["Course idea", "Where it appears here"], [
      ["Basis (2B)", "the eigenvectors form one"],
      ["Matrix of a map (3C)", "it becomes diagonal"],
      ["Eigenvalues (5A)", "the diagonal entries"],
      ["Orthonormal (6B)", "coordinates by inner products"],
      ["Adjoint (7A)", "the condition you can check at a glance"]
    ], "If you can explain this table, you are ready for the final.")
  ], R`Real: \(T\) has an orthonormal basis of eigenvectors exactly when \(T\) is self-adjoint. Complex: exactly when \(T\) is normal.`, [
    "First ask: real or complex?",
    "Symmetric real matrix: real eigenvalues, perpendicular eigenvectors, always diagonalizable."
  ]);

  LA_LESSONS.la_final = { id: "la_final", mode: "mixed", pass: 9, of: 12, due: "2027-03-12", sec: "Before the final", title: "Final review", sub: "The whole course as one story", gist: "The final is Tuesday, March 16, 3:00 to 5:30 pm, four days after the last class.",
    blocks: [
      Ex("The story", [
        "A vector space is anywhere you can add and scale.",
        "A basis turns its vectors into lists of numbers, and dimension counts how many numbers.",
        "Linear maps respect adding and scaling. What goes in is either lost (null space) or comes out (range).",
        "A basis on each side turns a map into a matrix. A better basis gives a better matrix.",
        "Eigenvectors are the best basis, when there are enough of them. The minimal polynomial tells you.",
        "An inner product adds length and angle, and with it orthonormal bases and projections.",
        "The spectral theorem says exactly which operators have a basis that is best in both senses."
      ]),
      Tbl(["Theorem", "Know the statement", "Know the proof"], [
        ["Fundamental theorem of linear maps", "yes", "yes"],
        [R`Injective iff \(\operatorname{null}T = \{0\}\)`, "yes", "yes"],
        ["Isomorphic iff same dimension", "yes", "yes"],
        ["Eigenvectors for distinct eigenvalues are independent", "yes", "yes"],
        ["Zeros of the minimal polynomial are the eigenvalues", "yes", "yes"],
        ["Cauchy–Schwarz", "yes", "yes"],
        ["Projection is the closest point", "yes", "yes"],
        ["Self-adjoint has real eigenvalues", "yes", "yes"],
        ["Spectral theorem", "yes", "the idea"]
      ], "My suggestion of what matters most, not an official list. Ask in class what the final will emphasise."),
      P("All of these proofs are on Apply › Whiteboard. If you can do them there without hints, you can do them in the exam.")
    ] };

  /* ================= the path ================= */
  var PATH = [
    { title: "Before class starts", sub: "by Jan 4", blurb: "Notation, vectors, systems, what a proof is, functions. Everything the book assumes.", ids: ["la_start", "la_sets", "la_vectors", "la_systems", "la_proof", "la_functions", "la_complex"] },
    { title: "Vector spaces and subspaces", sub: "week 1", blurb: "The definition, the subspace test, sums and direct sums.", ids: ["la_vs", "la_sub", "la_sum", "la_direct"] },
    { title: "Bases and dimension", sub: "week 2", blurb: "Span, independence, bases, and counting with dimension.", ids: ["la_span", "la_indep", "la_basis", "la_dim"] },
    { title: "Linear maps", sub: "weeks 3–5", blurb: "Null space and range, matrices, invertibility, quotients. Ends at the midterm.", ids: ["la_maps", "la_null", "la_ftlm", "la_matrix", "la_matmul", "la_inv", "la_iso", "la_quot", "la_mid"] },
    { title: "Eigenvalues", sub: "weeks 6–8", blurb: "Polynomials, eigenvectors, the minimal polynomial, triangular and diagonal matrices.", ids: ["la_poly", "la_eig", "la_minpoly", "la_upper", "la_diag", "la_commute", "la_rev5"] },
    { title: "Inner products", sub: "weeks 9–10", blurb: "Length, angle, orthonormal bases, projections and best fit.", ids: ["la_inner", "la_cs", "la_gs", "la_proj", "la_rev6"] },
    { title: "The spectral theorem", sub: "week 10", blurb: "Adjoints, self-adjoint and normal operators, and the theorem that ties the course together.", ids: ["la_adj", "la_sa", "la_spectral", "la_final"] }
  ];

  /* ================= whiteboard: proofs to give out loud =================
     claim, a ladder of hints, the model proof, and the question a listener would ask */
  var BOARDS = [
    { id: "zerov", title: "Zero times a vector", claim: R`In any vector space, \(0v = 0\) for every \(v\).`, hints: [R`Which rule links scalars with vector addition?`, R`Write \(0 = 0 + 0\) in the scalar slot.`], proof: [R`\(0v = (0 + 0)v = 0v + 0v\) by the distributive property.`, R`Add the additive inverse of \(0v\) to both sides: \(0 = 0v\).`], ask: "Which of the two zeros is a number, and which is a vector?" },
    { id: "inter", title: "Intersections are subspaces", claim: R`If \(U\) and \(W\) are subspaces of \(V\), so is \(U \cap W\).`, hints: ["Three conditions. Start with 0.", R`Take \(x, y \in U \cap W\). What do you know about each, in \(U\)? In \(W\)?`], proof: [R`\(0 \in U\) and \(0 \in W\), so \(0 \in U \cap W\).`, R`Let \(x, y \in U \cap W\). Then \(x, y \in U\), so \(x + y \in U\). Likewise \(x + y \in W\). So \(x + y \in U \cap W\).`, R`For \(a \in \mathbb{F}\), \(ax \in U\) and \(ax \in W\), so \(ax \in U \cap W\).`], ask: "Why does the same argument fail for the union?" },
    { id: "direct2", title: "Direct sum of two subspaces", claim: R`\(U + W\) is direct if and only if \(U \cap W = \{0\}\).`, hints: ["Two directions. Say which one you are doing.", R`(⇒) If \(v\) is in both, write 0 as \(v + (-v)\).`, R`(⇐) If \(u + w = 0\), where does \(u = -w\) live?`], proof: [R`(⇒) Let \(v \in U \cap W\). Then \(0 = v + (-v)\) with \(v \in U\), \(-v \in W\). Also \(0 = 0 + 0\). By uniqueness, \(v = 0\).`, R`(⇐) Suppose \(u + w = 0\). Then \(u = -w \in W\), so \(u \in U \cap W = \{0\}\). So \(u = 0\) and \(w = 0\). The only way to write 0 is \(0 + 0\), so the sum is direct.`], ask: "Why is it enough to look at the ways of writing 0?" },
    { id: "deplemma", title: "In a dependent list, some vector is redundant", claim: R`If \(v_1, \dots, v_m\) is linearly dependent, then some \(v_k\) is in \(\operatorname{span}(v_1, \dots, v_{k-1})\).`, hints: ["Write down what dependent means: a relation in which not all scalars are 0.", R`Look at the last scalar that is not 0. Call it \(a_k\).`], proof: [R`There are scalars, not all 0, with \(a_1v_1 + \cdots + a_mv_m = 0\).`, R`Let \(k\) be the largest index with \(a_k \ne 0\). Then \(a_1v_1 + \cdots + a_kv_k = 0\).`, R`Since \(a_k \ne 0\), we can solve: \(v_k = -\tfrac{a_1}{a_k}v_1 - \cdots - \tfrac{a_{k-1}}{a_k}v_{k-1}\), which is in \(\operatorname{span}(v_1, \dots, v_{k-1})\).`, R`If \(k = 1\), this says \(v_1 = 0\), which is in \(\operatorname{span}() = \{0\}\).`], ask: "Why take the largest index, and not just any scalar that is not 0?" },
    { id: "newspan", title: "A new spanning list", claim: R`If \(v_1, v_2, v_3\) spans \(V\), then \(v_1,\ v_1 + v_2,\ v_1 + v_2 + v_3\) spans \(V\).`, hints: ["Build the old vectors out of the new ones.", R`Name the new ones \(w_1, w_2, w_3\). What is \(w_2 - w_1\)?`], proof: [R`Let \(w_1 = v_1\), \(w_2 = v_1 + v_2\), \(w_3 = v_1 + v_2 + v_3\).`, R`Then \(v_1 = w_1\), \(v_2 = w_2 - w_1\), \(v_3 = w_3 - w_2\).`, R`Let \(v \in V\). Then \(v = a_1v_1 + a_2v_2 + a_3v_3\) for some scalars. Substituting, \(v\) is a combination of \(w_1, w_2, w_3\).`], ask: "Would independence carry over in the same way?" },
    { id: "unique", title: "Unique coordinates in a basis", claim: R`If \(v_1, \dots, v_n\) is a basis of \(V\), each \(v \in V\) is \(a_1v_1 + \cdots + a_nv_n\) for exactly one choice of scalars.`, hints: ["“Exactly one” is two claims: at least one, at most one.", "For at most one, take two and subtract."], proof: [R`At least one: the list spans \(V\).`, R`At most one: suppose \(\sum a_kv_k = \sum b_kv_k\). Subtract: \(\sum (a_k - b_k)v_k = 0\).`, R`By independence, \(a_k = b_k\) for each \(k\).`], ask: "Which half fails if the list is spanning but dependent?" },
    { id: "planes", title: "Subspaces forced to meet", claim: R`If \(U, W\) are subspaces of \(\mathbb{R}^9\) with \(\dim U = \dim W = 5\), then \(U \cap W \ne \{0\}\).`, hints: ["Which formula contains the dimension of an intersection?", R`How big can \(\dim(U + W)\) be?`], proof: [R`\(\dim(U + W) = 5 + 5 - \dim(U \cap W)\).`, R`\(U + W\) is a subspace of \(\mathbb{R}^9\), so \(\dim(U + W) \le 9\).`, R`So \(\dim(U \cap W) \ge 1\), and \(U \cap W \ne \{0\}\).`], ask: R`Could two such subspaces of \(\mathbb{R}^{10}\) meet only at 0?` },
    { id: "injnull", title: "Injective means trivial null space", claim: R`A linear map \(T\) is injective if and only if \(\operatorname{null}T = \{0\}\).`, hints: [R`(⇒) Every linear map sends 0 to 0.`, R`(⇐) Suppose \(Tu = Tv\) and use linearity on \(u - v\).`], proof: [R`(⇒) Let \(v \in \operatorname{null}T\). Then \(Tv = 0 = T0\), and injectivity gives \(v = 0\).`, R`(⇐) Suppose \(Tu = Tv\). Then \(T(u - v) = 0\), so \(u - v \in \operatorname{null}T = \{0\}\), so \(u = v\).`], ask: R`Where does this fail for a function that is not linear, like \(x^2\)?` },
    { id: "indepimg", title: "Injective maps keep independence", claim: R`If \(T\) is injective and \(v_1, \dots, v_n\) is independent, then \(Tv_1, \dots, Tv_n\) is independent.`, hints: ["Write the opening line for the list you want to show is independent.", R`Pull \(T\) out of the sum.`], proof: [R`Suppose \(a_1Tv_1 + \cdots + a_nTv_n = 0\).`, R`By linearity, \(T(a_1v_1 + \cdots + a_nv_n) = 0\).`, R`\(T\) is injective, so \(a_1v_1 + \cdots + a_nv_n = 0\).`, R`The \(v\)'s are independent, so every \(a_k = 0\).`], ask: "Give an example where T is not injective and the conclusion fails." },
    { id: "ftlm", title: "The fundamental theorem of linear maps", claim: R`\(\dim V = \dim\operatorname{null}T + \dim\operatorname{range}T\) when \(V\) is finite-dimensional.`, hints: [R`Take a basis of \(\operatorname{null}T\) and extend it to \(V\).`, R`Show the images of the added vectors span the range.`, R`Then show those images are independent.`], proof: [R`Let \(u_1, \dots, u_m\) be a basis of \(\operatorname{null}T\), extended to a basis \(u_1, \dots, u_m, v_1, \dots, v_n\) of \(V\). We show \(Tv_1, \dots, Tv_n\) is a basis of \(\operatorname{range}T\).`, R`Spans: any \(v = \sum a_ju_j + \sum b_kv_k\) has \(Tv = \sum b_kTv_k\).`, R`Independent: if \(\sum c_kTv_k = 0\), then \(\sum c_kv_k \in \operatorname{null}T\), so \(\sum c_kv_k = \sum d_ju_j\). The full list is a basis, so every \(c_k = 0\).`, R`So \(\dim V = m + n = \dim\operatorname{null}T + \dim\operatorname{range}T\).`], ask: "Where did we use that V is finite-dimensional?" },
    { id: "leftinv", title: "One-sided inverses are enough", claim: R`If \(V\) is finite-dimensional and \(S, T \in \mathcal L(V)\) with \(ST = I\), then \(TS = I\).`, hints: [R`Show \(T\) is injective. Suppose \(Tv = 0\).`, R`On a finite-dimensional space, an injective operator is invertible.`], proof: [R`If \(Tv = 0\), then \(v = STv = 0\). So \(T\) is injective, hence invertible, since \(V\) is finite-dimensional.`, R`Multiply \(ST = I\) on the right by \(T^{-1}\): \(S = T^{-1}\).`, R`So \(TS = TT^{-1} = I\).`], ask: R`What goes wrong with shifts on \(\mathbb{F}^\infty\)?` },
    { id: "isodim", title: "Isomorphic means same dimension", claim: R`Finite-dimensional \(V, W\) are isomorphic if and only if \(\dim V = \dim W\).`, hints: ["(⇒) Fundamental theorem.", "(⇐) Send a basis to a basis."], proof: [R`(⇒) If \(T : V \to W\) is an isomorphism, \(\operatorname{null}T = \{0\}\) and \(\operatorname{range}T = W\), so \(\dim V = 0 + \dim W\).`, R`(⇐) Take bases \(v_1, \dots, v_n\) and \(w_1, \dots, w_n\), and the linear \(T\) with \(Tv_k = w_k\).`, R`\(T\) is surjective because the \(w\)'s span \(W\), and injective because they are independent.`], ask: "Why does such a T exist?" },
    { id: "quotwd", title: "When two translates are equal", claim: R`For a subspace \(U\) of \(V\): \(v + U = w + U\) if and only if \(v - w \in U\).`, hints: [R`(⇒) \(v = v + 0\) is in \(v + U\).`, R`(⇐) Write \(v + u = w + ((v - w) + u)\).`], proof: [R`(⇒) \(v = v + 0 \in v + U = w + U\), so \(v = w + u\) for some \(u \in U\). So \(v - w = u \in U\).`, R`(⇐) If \(v - w \in U\), then for \(u \in U\), \(v + u = w + ((v - w) + u) \in w + U\). So \(v + U \subseteq w + U\).`, R`Since \(w - v \in U\) too, the same argument gives the other containment.`], ask: "Draw this for a line in the plane." },
    { id: "eigind", title: "Eigenvectors for distinct eigenvalues", claim: R`If \(v_1, \dots, v_m\) are eigenvectors of \(T\) with distinct eigenvalues, they are linearly independent.`, hints: ["Suppose not, and take the shortest dependent list of this kind.", R`Apply \(T - \lambda_m I\) to the relation.`], proof: [R`Suppose the claim is false. Take the smallest \(m\) for which some such list is dependent. Then \(a_1v_1 + \cdots + a_mv_m = 0\), with every \(a_k \ne 0\), since otherwise a shorter list would do. Also \(m \ge 2\), because \(v_1 \ne 0\).`, R`Apply \(T - \lambda_mI\): \(a_1(\lambda_1 - \lambda_m)v_1 + \cdots + a_{m-1}(\lambda_{m-1} - \lambda_m)v_{m-1} = 0\).`, R`None of these scalars is 0, so \(v_1, \dots, v_{m-1}\) is dependent. That contradicts the choice of \(m\).`], ask: "Do the case m = 2 with no contradiction, just directly." },
    { id: "minzero", title: "Eigenvalues are zeros", claim: R`The zeros of the minimal polynomial \(p\) of \(T\) are exactly the eigenvalues of \(T\).`, hints: [R`If \(Tv = \lambda v\), what is \(p(T)v\)?`, R`If \(p(\lambda) = 0\), factor \(p(z) = (z - \lambda)q(z)\). Can \(q(T)\) be 0?`], proof: [R`Suppose \(Tv = \lambda v\), \(v \ne 0\). Then \(0 = p(T)v = p(\lambda)v\), so \(p(\lambda) = 0\).`, R`Conversely, suppose \(p(\lambda) = 0\), so \(p(z) = (z - \lambda)q(z)\) with \(\deg q \lt \deg p\) and \(q\) monic.`, R`By minimality \(q(T) \ne 0\), so there is \(v\) with \(q(T)v \ne 0\).`, R`\((T - \lambda I)(q(T)v) = p(T)v = 0\), so \(q(T)v\) is an eigenvector with eigenvalue \(\lambda\).`], ask: "Why does this give every complex operator an eigenvalue?" },
    { id: "involution", title: "An operator that squares to the identity", claim: R`If \(T^2 = I\), then the only possible eigenvalues of \(T\) are \(1\) and \(-1\), and \(V = \operatorname{null}(T - I) \oplus \operatorname{null}(T + I)\).`, hints: [R`Apply \(T\) twice to an eigenvector.`, R`Write \(v = \tfrac12(v + Tv) + \tfrac12(v - Tv)\).`], proof: [R`If \(Tv = \lambda v\) with \(v \ne 0\), then \(v = T^2v = \lambda^2v\), so \(\lambda^2 = 1\).`, R`For any \(v\): \(T(v + Tv) = Tv + v\) and \(T(v - Tv) = -(v - Tv)\). So \(v = \tfrac12(v + Tv) + \tfrac12(v - Tv)\) is in the sum.`, R`If \(v\) is in both null spaces, \(v = Tv = -v\), so \(v = 0\). The sum is direct.`], ask: "What does this say about even and odd functions?" },
    { id: "commeig", title: "Commuting preserves eigenspaces", claim: R`If \(ST = TS\), then every eigenspace \(E(\lambda, S)\) is invariant under \(T\).`, hints: [R`Take \(v\) with \(Sv = \lambda v\) and test \(Tv\).`], proof: [R`Let \(Sv = \lambda v\).`, R`\(S(Tv) = T(Sv) = T(\lambda v) = \lambda(Tv)\), so \(Tv \in E(\lambda, S)\).`], ask: R`Suppose \(\dim E(\lambda, S) = 1\). What does this tell you about \(v\) and \(T\)?` },
    { id: "pyth", title: "Pythagoras, and its converse over ℝ", claim: R`If \(u \perp v\) then \(\|u + v\|^2 = \|u\|^2 + \|v\|^2\). In a real space, the converse holds too.`, hints: [R`Expand \(\langle u + v, u + v\rangle\).`, R`Over \(\mathbb{R}\), \(\langle u, v\rangle = \langle v, u\rangle\).`], proof: [R`\(\|u + v\|^2 = \|u\|^2 + \langle u, v\rangle + \langle v, u\rangle + \|v\|^2\).`, R`If \(u \perp v\), both middle terms are 0.`, R`In a real space the middle terms add to \(2\langle u, v\rangle\). If the equation holds, that is 0, so \(u \perp v\).`], ask: "Why can the converse fail over ℂ?" },
    { id: "cs", title: "Cauchy–Schwarz", claim: R`\(|\langle u, v\rangle| \le \|u\|\,\|v\|\).`, hints: [R`Handle \(v = 0\) first.`, R`Write \(u = cv + w\) with \(w \perp v\).`, "Pythagoras, then drop a term that is at least 0."], proof: [R`If \(v = 0\), both sides are 0. Otherwise let \(c = \langle u, v\rangle/\|v\|^2\) and \(w = u - cv\). Then \(\langle w, v\rangle = \langle u, v\rangle - c\|v\|^2 = 0\).`, R`By Pythagoras \(\|u\|^2 = |c|^2\|v\|^2 + \|w\|^2 \ge \dfrac{|\langle u, v\rangle|^2}{\|v\|^2}\).`, R`Multiply by \(\|v\|^2\) and take square roots.`], ask: "When is it an equality?" },
    { id: "closest", title: "The projection is closest", claim: R`If \(U\) is a finite-dimensional subspace, then \(\|v - P_Uv\| \le \|v - u\|\) for every \(u \in U\).`, hints: [R`Insert \(P_Uv\) into \(v - u\).`, "Which subspace is each piece in?"], proof: [R`\(v - u = (v - P_Uv) + (P_Uv - u)\), with the first in \(U^\perp\) and the second in \(U\).`, R`By Pythagoras \(\|v - u\|^2 = \|v - P_Uv\|^2 + \|P_Uv - u\|^2 \ge \|v - P_Uv\|^2\).`], ask: "Is the closest point unique? Which line of the proof tells you?" },
    { id: "realeig", title: "Self-adjoint, real eigenvalues", claim: "Every eigenvalue of a self-adjoint operator is real.", hints: [R`Compute \(\langle Tv, v\rangle\) in two ways.`], proof: [R`Let \(Tv = \lambda v\), \(v \ne 0\).`, R`\(\lambda\|v\|^2 = \langle Tv, v\rangle = \langle v, Tv\rangle = \overline\lambda\|v\|^2\).`, R`Since \(\|v\| \ne 0\), \(\lambda = \overline\lambda\).`], ask: "Which slot conjugates, and where did that matter?" },
    { id: "nulladj", title: "Null space of the adjoint", claim: R`\(\operatorname{null}T^* = (\operatorname{range}T)^\perp\).`, hints: ["Write a chain of “if and only if” steps.", R`\(x = 0\) exactly when \(\langle v, x\rangle = 0\) for all \(v\).`], proof: [R`\(w \in \operatorname{null}T^* \iff T^*w = 0 \iff \langle v, T^*w\rangle = 0\) for all \(v\)`, R`\(\iff \langle Tv, w\rangle = 0\) for all \(v \iff w \in (\operatorname{range}T)^\perp\).`], ask: R`Use this to say when \(T\) is surjective, in terms of \(T^*\).` },
    { id: "perpeig", title: "Self-adjoint, perpendicular eigenvectors", claim: R`If \(T = T^*\), eigenvectors for distinct eigenvalues are orthogonal.`, hints: [R`Compute \(\langle Tu, v\rangle\) in two ways.`, "The eigenvalues are real. Use it."], proof: [R`Let \(Tu = \alpha u\), \(Tv = \beta v\), \(\alpha \ne \beta\). Both are real.`, R`\(\alpha\langle u, v\rangle = \langle Tu, v\rangle = \langle u, Tv\rangle = \beta\langle u, v\rangle\).`, R`So \((\alpha - \beta)\langle u, v\rangle = 0\), hence \(\langle u, v\rangle = 0\).`], ask: "Compare with what is true for a general operator." }
  ];

  /* the pages of the 4th edition each lesson prepares, up to where the exercises start */
  var PAGES = { vs: "12–16", sub: "18–19", sum: "19–21", direct: "21–24", span: "28–31", indep: "31–36", basis: "39–42", dim: "44–47", maps: "52–57", "null": "59–62", ftlm: "62–65", matrix: "69–72", matmul: "72–78", inv: "82–86", iso: "86–92", quot: "96–102",
    poly: "119–128", eig: "133–138", minpoly: "143–149", upper: "154–159", diag: "163–171", commute: "175–179", inner: "182–187", cs: "187–190", gs: "197–206", proj: "211–219", adj: "228–232", sa: "233–238", spectral: "243–247" };
  Object.keys(PAGES).forEach(function (id) { LA_LESSONS["la_" + id].pages = PAGES[id]; });

  /* the lesson that makes each proof possible */
  var NEEDS = { zerov: "vs", inter: "sub", direct2: "direct", deplemma: "indep", newspan: "span", unique: "basis", planes: "dim", injnull: "null", indepimg: "null", ftlm: "ftlm", leftinv: "inv", isodim: "iso", quotwd: "quot", eigind: "eig", minzero: "minpoly", involution: "minpoly", commeig: "commute", pyth: "cs", cs: "cs", closest: "proj", realeig: "sa", nulladj: "adj", perpeig: "sa" };
  BOARDS.forEach(function (b) { b.lesson = "la_" + NEEDS[b.id]; });

  /* ================= the syllabus ================= */
  /* one row per class: date, topic, lessons here, homework if the syllabus names it */
  var CLASSES = [
    ["2027-01-04", "First class, no assigned reading", ["la_start", "la_sets", "la_vectors", "la_systems", "la_proof", "la_functions", "la_complex"]],
    ["2027-01-06", "Notes 1: Vector spaces are everywhere", ["la_vs", "la_sub"]],
    ["2027-01-08", "Notes 2: Sums and direct sums", ["la_sum", "la_direct"]],
    ["2027-01-11", "§2A Span and linear independence", ["la_span", "la_indep"], "2A #1, 4, 5, 13"],
    ["2027-01-13", "§2B Bases", ["la_basis"], "2B #3, 6, 7, 10"],
    ["2027-01-15", "§2C Dimension", ["la_dim"]],
    ["2027-01-18", "No class", []],
    ["2027-01-20", "§3A Vector space of linear maps", ["la_maps"]],
    ["2027-01-22", "§3B Null spaces and ranges", ["la_null", "la_ftlm"]],
    ["2027-01-25", "§3C Matrices", ["la_matrix"]],
    ["2027-01-27", "§3C, continued", ["la_matmul"]],
    ["2027-01-29", "§3D Invertibility and isomorphisms", ["la_inv"]],
    ["2027-02-01", "§3D, continued", ["la_iso"]],
    ["2027-02-03", "§3E Products and quotients", ["la_quot"]],
    ["2027-02-05", "Practice midterm (ungraded)", ["la_mid"]],
    ["2027-02-08", "Midterm, during class", []],
    ["2027-02-10", "Chapter 4 Polynomials", ["la_poly"]],
    ["2027-02-12", "No class", []],
    ["2027-02-15", "§5A Invariant subspaces", ["la_eig"]],
    ["2027-02-17", "§5B The minimal polynomial", ["la_minpoly"]],
    ["2027-02-19", "§5C Upper-triangular matrices", ["la_upper"]],
    ["2027-02-22", "§5D Diagonalizable operators", ["la_diag"]],
    ["2027-02-24", "§5E Commuting operators", ["la_commute"]],
    ["2027-02-26", "Chapter 5 review notes", ["la_rev5"]],
    ["2027-03-01", "§6A Inner products and norms", ["la_inner", "la_cs"]],
    ["2027-03-03", "§6B Orthonormal bases", ["la_gs"]],
    ["2027-03-05", "§6C Orthogonal complements and minimization", ["la_proj"]],
    ["2027-03-08", "Chapter 6 review notes", ["la_rev6"]],
    ["2027-03-10", "§7A Self-adjoint and normal operators", ["la_adj", "la_sa"]],
    ["2027-03-12", "§7B The spectral theorem", ["la_spectral", "la_final"]],
    ["2027-03-16", "Final exam, Tuesday 3:00–5:30 pm", []]
  ].map(function (c) { return { date: c[0], topic: c[1], lessons: c[2], hw: c[3] || "" }; });

  /* ================= reference ================= */
  function fx(id, topic, lesson, name, f, note, anchors) { return { id: "la_f_" + id, topic: topic, lesson: "la_" + lesson, name: name, f: f, note: note || "", anchors: anchors || [] }; }
  var FORMULAS = [
    fx("sub", "Vector spaces", "sub", "Subspace test", R`\(0 \in U\), closed under \(+\), closed under scalars`, "One failure, with numbers, disproves it."),
    fx("direct", "Vector spaces", "direct", "Direct sum of two", R`\(U + W\) direct \(\iff U \cap W = \{0\}\)`, "For three or more, use uniqueness of writing 0."),
    fx("indep", "Bases and dimension", "indep", "Linear independence", R`\(a_1v_1 + \cdots + a_mv_m = 0 \implies a_1 = \cdots = a_m = 0\)`),
    fx("len", "Bases and dimension", "indep", "Length inequality", R`length of independent list \(\le\) length of spanning list`),
    fx("dimsum", "Bases and dimension", "dim", "Dimension of a sum", R`\(\dim(U + W) = \dim U + \dim W - \dim(U \cap W)\)`),
    fx("ftlm", "Linear maps", "ftlm", "Fundamental theorem of linear maps", R`\(\dim V = \dim\operatorname{null}T + \dim\operatorname{range}T\)`, "V is the domain."),
    fx("inj", "Linear maps", "null", "Injectivity", R`\(T\) injective \(\iff \operatorname{null}T = \{0\}\)`),
    fx("inv", "Linear maps", "inv", "Equal finite dimensions", R`injective \(\iff\) surjective \(\iff\) invertible`),
    fx("mat", "Linear maps", "matrix", "Matrix of a map", R`\(Tv_k = A_{1,k}w_1 + \cdots + A_{m,k}w_m\)`, "Column k holds Tvₖ."),
    fx("mul", "Linear maps", "matmul", "Matrix product", R`\((AB)_{j,k} = \sum_r A_{j,r}B_{r,k}\)`),
    fx("lvw", "Linear maps", "iso", "Space of linear maps", R`\(\dim\mathcal L(V, W) = (\dim V)(\dim W)\)`),
    fx("quot", "Linear maps", "quot", "Quotients", R`\(\dim V/U = \dim V - \dim U\)`, "Products add: dim(V × W) = dim V + dim W."),
    fx("eig", "Eigenvalues", "eig", "Eigenvalue", R`\(Tv = \lambda v,\ v \ne 0 \iff T - \lambda I\) not injective`),
    fx("min", "Eigenvalues", "minpoly", "Minimal polynomial", R`zeros \(=\) eigenvalues; \(\deg \le \dim V\)`),
    fx("diag", "Eigenvalues", "diag", "Diagonalizable", R`\(\iff\) minimal polynomial has distinct linear factors`, "Upper triangular: linear factors, repeats allowed."),
    fx("cs", "Inner products", "cs", "Cauchy–Schwarz", R`\(|\langle u, v\rangle| \le \|u\|\,\|v\|\)`),
    fx("coord", "Inner products", "gs", "Orthonormal coordinates", R`\(v = \sum_k \langle v, e_k\rangle e_k\)`),
    fx("proj", "Inner products", "proj", "Projection", R`\(P_Uv = \sum_k \langle v, e_k\rangle e_k\), over an orthonormal basis of \(U\)`, "The closest point of U to v."),
    fx("adj", "Spectral theorem", "adj", "Adjoint", R`\(\langle Tv, w\rangle = \langle v, T^*w\rangle\)`, "Conjugate transpose, in orthonormal bases."),
    fx("spec", "Spectral theorem", "spectral", "Spectral theorem", R`orthonormal eigenbasis \(\iff\) self-adjoint (over \(\mathbb{R}\)), normal (over \(\mathbb{C}\))`)
  ];

  /* plain text: glossary entries show in a tooltip */
  var GLOSSARY = [
    ["scalar", ["scalars"], "A number, from ℝ or ℂ. It scales vectors.", "la_vectors"],
    ["linear combination", ["linear combinations"], "Scale some vectors, then add them up.", "la_vectors"],
    ["homogeneous", [], "Every right side is 0.", "la_systems"],
    ["free variable", ["free variables"], "An unknown that nothing pins down; it can be anything.", "la_systems"],
    ["contrapositive", [], "“If not Q then not P”: says the same as “if P then Q”.", "la_proof"],
    ["converse", [], "“If Q then P”: a different claim from “if P then Q”.", "la_proof"],
    ["arbitrary", [], "Any one at all, with nothing extra assumed about it.", "la_proof"],
    ["injective", ["injectivity", "one-to-one"], "Different inputs give different outputs.", "la_functions"],
    ["surjective", ["onto"], "Every element of the codomain is an output.", "la_functions"],
    ["codomain", [], "The set where outputs are declared to live. The range may be smaller.", "la_functions"],
    ["conjugate", ["conjugated"], "a + bi becomes a − bi.", "la_complex"],
    ["vector space", ["vector spaces"], "A set where you can add and scale, with the usual rules.", "la_vs"],
    ["subspace", ["subspaces"], "A subset that is a vector space itself: contains 0, closed under adding and scaling.", "la_sub"],
    ["direct sum", ["direct sums"], "A sum of subspaces where each vector splits into pieces in only one way.", "la_direct"],
    ["span", ["spans"], "All linear combinations of a list. A list spans V if that is all of V.", "la_span"],
    ["finite-dimensional", [], "Spanned by some finite list.", "la_span"],
    ["linearly independent", ["independent"], "The only combination equal to 0 is the one with all scalars 0.", "la_indep"],
    ["basis", ["bases"], "An independent list that spans.", "la_basis"],
    ["dimension", ["dimensions"], "The length of any basis.", "la_dim"],
    ["linear map", ["linear maps"], "A function with T(u + v) = Tu + Tv and T(λv) = λTv.", "la_maps"],
    ["null space", ["kernel"], "The vectors that T sends to 0.", "la_null"],
    ["rank", [], "The dimension of the span of the columns (or rows) of a matrix.", "la_matmul"],
    ["invertible", [], "Has an inverse; the same as injective and surjective.", "la_inv"],
    ["isomorphic", ["isomorphism"], "Connected by an invertible linear map: the same space up to renaming.", "la_iso"],
    ["translate of U", [], "v + U: the subspace U slid over by v.", "la_quot"],
    ["operator", ["operators"], "A linear map from a space to itself.", "la_eig"],
    ["invariant", [], "T sends the subspace into itself.", "la_eig"],
    ["eigenvalue", ["eigenvalues"], "A number λ with Tv = λv for some nonzero v.", "la_eig"],
    ["eigenvector", ["eigenvectors"], "A nonzero vector that T only scales.", "la_eig"],
    ["monic", [], "Leading coefficient 1.", "la_minpoly"],
    ["minimal polynomial", [], "The monic polynomial of least degree that turns T into 0.", "la_minpoly"],
    ["upper triangular", ["upper-triangular"], "Zeros everywhere below the diagonal.", "la_upper"],
    ["eigenspace", ["eigenspaces"], "All eigenvectors for one λ, together with 0.", "la_diag"],
    ["diagonalizable", [], "Has a basis of eigenvectors.", "la_diag"],
    ["orthogonal", [], "Inner product 0: perpendicular.", "la_cs"],
    ["orthonormal", [], "Mutually orthogonal, each of length 1.", "la_gs"],
    ["adjoint", [], "The map T* with ⟨Tv, w⟩ = ⟨v, T*w⟩.", "la_adj"],
    ["self-adjoint", [], "Equal to its own adjoint.", "la_sa"],
    ["normal operator", ["normal operators"], "Commutes with its adjoint.", "la_sa"]
  ];

  registerCourse({
    id: "math250", name: "Linear Algebra", kind: "school", math: true, lang: "en", glyph: "λ", color: "var(--purple)",
    tagline: "From zero to the spectral theorem, one lesson ahead of each class.",
    blurb: "MATH 250, Winter 2027. Starts from no linear algebra and no proof experience. Do each lesson before its class, then read the section in Axler.",
    lessons: LA_LESSONS, path: PATH, drills: LA_DRILLS, formulas: FORMULAS, glossary: GLOSSARY, boards: BOARDS, classes: CLASSES,
    syllabus: { instructor: "Alex Heaton", meets: "Mon, Wed, Fri 3:10–4:20 pm, West Hall 226", office: "Tue, Thu 2:30–3:30 pm",
      notes: ["To earn a B− or higher you need at least a B− on the midterm or the final, in addition to the overall grade.", "Reading quizzes open most classes. Completing one on time usually earns full credit; the three lowest are dropped. An unexcused absence earns a zero.", "For each problem set, prepare exactly three of the assigned problems to explain at the whiteboard without notes.", "Missing five or fewer classes does not directly affect the grade. Six caps it at B−.", "The final is Tuesday, March 16, 3:00–5:30 pm, from the registrar's Winter 2027 schedule for MWF 3:10 classes. To ask for another time, contact the instructor by Friday of week 9 (March 5). Later problem sets are announced in class: they are not on the syllabus."] },
    reading: [
      { g: "The course book", items: [
        ["Axler, Linear Algebra Done Right, 4th edition", "The required text, free from the author.", "https://linear.axler.net/LADR4e.pdf"],
        ["The same book as web pages", "The accessible HTML edition.", "https://linear.axler.net/index.html"]] },
      { g: "When a page will not make sense", items: [
        ["3Blue1Brown, Essence of Linear Algebra", "Short videos with moving pictures. Watch the matching one before reading Chapters 2, 3 and 5.", "https://www.3blue1brown.com/topics/linear-algebra"],
        ["Hammack, Book of Proof", "A free, gentle book on sets, logic and proof writing. Chapters 1, 2 and 4 to 6 cover what Axler assumes.", "https://richardhammack.github.io/BookOfProof/"]] }
    ],
    ranks: [{ xp: 0, name: "Newcomer" }, { xp: 300, name: "Note taker" }, { xp: 900, name: "Proof reader" }, { xp: 2000, name: "Proof writer" }, { xp: 4000, name: "Spectral" }],
    apply: [{ id: "board", label: "Whiteboard", min: 15 }, { id: "timed", label: "Timed set", min: 20 }]
  });
})();
