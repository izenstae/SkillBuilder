/* ============================================================
   ADVANCED STATISTICAL MODELING (STAT 455): the drills
   One drill per lesson. Each is a family of questions that differ
   in what you have to recognise: small computations with fresh
   numbers, reading a coefficient or a line of R, "which model is
   this", and "is this true". Numbers are chosen so every answer
   can be found by hand. A drill hands out its whole family in
   random order before repeating any of it.
   Before each question stands [step, hint]: the first difficulty
   step that may ask it, and its help (steppedDrill, in core.js).
   In question and explanation HTML write \lt, never a bare "<".
   ============================================================ */
var ST_DRILLS = (function () {
  var R = String.raw, D = {};
  function ri(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  function shuf(r, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rd(x, d) { var k = Math.pow(10, d == null ? 2 : d); return Math.round((x + (x < 0 ? -1e-9 : 1e-9)) * k) / k; }
  function sg(x) { return (x < 0 ? "- " : "+ ") + Math.abs(x); }
  function choice(r, q, a, wrong, ex) {
    var seen = {}; seen[a] = 1;
    var w = wrong.filter(function (x) { if (seen[x]) return false; seen[x] = 1; return true; }).slice(0, 3);
    return { kind: "choice", question: q, options: shuf(r, [a].concat(w)), answer: a, explain: [].concat(ex) };
  }
  function mc(q, a, wrong, ex) { return function (r) { return choice(r, q, a, wrong, ex); }; }
  function tf(q, truth, ex) { return function () { return { kind: "choice", question: "<b>True or false?</b> " + q, options: ["True", "False"], answer: truth ? "True" : "False", explain: [].concat(ex) }; }; }
  function num(q, a, ex, tol) { return { kind: "num", question: q, answer: a, tol: tol || 1e-9, explain: [].concat(ex) }; }
  /* the same question over a list of cases: [case, answer, why], the other answers as options */
  function cases(q, list, extra) {
    var all = list.map(function (c) { return c[1]; }).concat(extra || []).filter(function (x, i, a) { return a.indexOf(x) === i; });
    return function (r) { var c = pick(r, list); return choice(r, q + " " + c[0], c[1], shuf(r, all.filter(function (x) { return x !== c[1]; })), c[2]); };
  }
  function drill(id, name, target, list) { D[id] = steppedDrill(name, target, list); }

  /* ================= stage 0: what the course builds on ================= */
  drill("lm", "Reading a regression", 45, [
    [1, R`Put the value of \(x\) into the line: intercept plus slope times \(x\).`],
    function (r) { var a = ri(r, 10, 40), b = ri(r, 2, 6), x = ri(r, 2, 9); return num(R`A fitted line is \(\hat y = ` + a + " + " + b + R`x\). What does it predict at \(x = ` + x + R`\)?`, a + b * x, R`\(` + a + " + " + b + R`\cdot ` + x + " = " + (a + b * x) + R`\).`); },
    [1, R`The slope is the change for one more unit. How many more units are there?`],
    function (r) { var b = ri(r, 2, 7), k = ri(r, 2, 6); return num(R`The slope on hours of practice is ` + b + R`, with age held constant. How much higher is the predicted score for someone with ` + k + R` more hours and the same age?`, b * k, R`A slope is the change per one unit: \(` + b + R`\cdot ` + k + " = " + (b * k) + R`\).`); },
    [2, R`"Holding the others constant" means you compare cases that differ only in \(x_1\).`],
    mc(R`In \(\hat y = b_0 + b_1x_1 + b_2x_2\), what does \(b_1\) tell you?`, R`The predicted change in \(y\) for one more unit of \(x_1\), comparing cases with the same \(x_2\)`, [R`The predicted value of \(y\) when \(x_1 = 1\)`, R`The correlation between \(x_1\) and \(y\)`, R`The change in \(y\) that \(x_1\) causes`], R`"Holding \(x_2\) constant" means comparing cases that share the same \(x_2\). It is a comparison, and only a good design turns it into a cause.`),
    [1, R`Put \(d = 1\) into the equation.`],
    function (r) { var a = ri(r, 20, 50), g = ri(r, 3, 9); return num(R`\(\hat y = ` + a + " + " + g + R`\,d\), where \(d = 1\) for the treated group and \(d = 0\) for the control group. What is the predicted mean of the treated group?`, a + g, R`Put \(d = 1\): \(` + a + " + " + g + R`\). The coefficient of a 0/1 variable is the difference between the two groups.`); },
    [2, R`Put \(d = 1\) into the equation, then collect everything that multiplies \(x\).`],
    function (r) { var b = ri(r, 2, 6), i = pick(r, [-1, 1]) * ri(r, 1, 3); if (b + i === 0) i++; return num(R`\(\hat y = 10 + ` + b + R`x + 4d ` + sg(i) + R`\,xd\), with \(d\) equal to 0 or 1. What is the slope of \(x\) in the group with \(d = 1\)?`, b + i, R`Set \(d = 1\) and collect the \(x\) terms: \(` + b + " " + sg(i) + " = " + (b + i) + R`\). An interaction lets the slope differ by group.`); },
    [2, R`Are 10 rows from the same player 10 separate pieces of information?`],
    mc(R`Thirty players are each measured 10 times and all 300 rows go into one ordinary regression. Which assumption fails?`, "The errors are independent", ["The errors have mean zero", "The relationship is linear", "The predictors are normal"], "Rows from one player resemble each other. Most of this course is about modelling that instead of ignoring it."),
    [1, R`Compare the spread on the left with the spread on the right.`],
    mc("A residual plot fans out: small spread on the left, large spread on the right. What does it show?", "The variance is not constant", ["The relationship is curved", "The errors are independent", "The slope is zero"], "Constant variance would give a band of even width. Counts and positive amounts often fan out like this, and a generalized linear model handles it directly."),
    [3, R`Which part of the model does the normality assumption describe?`],
    tf("Linear regression requires the predictors to be normally distributed.", false, "It assumes nothing about the distribution of the predictors. The normality assumption is about the errors, and it matters least of the four in a large sample.")
  ]);

  drill("lik", "Likelihood, deviance and AIC", 50, [
    [1, R`The estimate is the share of successes you saw.`, { max: 1 }],
    function (r) { var n = pick(r, [10, 20]), k = ri(r, 2, n - 2); return num("A coin lands heads " + k + " times in " + n + R` tosses. What is the maximum likelihood estimate of \(p\)?`, k / n, R`For independent yes/no trials the likelihood \(p^{k}(1-p)^{n-k}\) peaks at \(k/n = ` + k + "/" + n + " = " + (k / n) + R`\).`, 0.006); },
    [3, R`For each \(p\), multiply \(p\) once per success and \(1 - p\) once per failure. Which product is larger?`],
    function (r) { var s = ri(r, 1, 4), f = ri(r, 1, 4), L = function (p) { return Math.pow(p, s) * Math.pow(1 - p, f); }, a, b; do { a = pick(r, [0.2, 0.3, 0.4, 0.5]); b = pick(r, [0.6, 0.7, 0.8]); } while (Math.abs(L(a) - L(b)) < 1e-4); var A = R`\(p = ` + a + R`\)`, B = R`\(p = ` + b + R`\)`, w = L(a) > L(b); return choice(r, "You see " + s + (s === 1 ? " success" : " successes") + " and " + f + (f === 1 ? " failure" : " failures") + ". Which value makes these data more likely?", w ? A : B, [w ? B : A], R`Compare \(p^{` + s + R`}(1-p)^{` + f + R`}\): \(` + rd(L(a), 4) + R`\) at \(` + a + R`\) and \(` + rd(L(b), 4) + R`\) at \(` + b + R`\).`); },
    [1, R`\(\text{AIC} = 2k - 2\ell\). Watch the signs: \(\ell\) is negative.`],
    function (r) { var k = ri(r, 2, 6), l = -ri(r, 50, 150); return num(R`A model has \(k = ` + k + R`\) parameters and maximised log-likelihood \(\ell = ` + l + R`\). What is its AIC?`, 2 * k - 2 * l, R`\(\text{AIC} = 2k - 2\ell = ` + (2 * k) + " + " + (-2 * l) + " = " + (2 * k - 2 * l) + R`\).`); },
    [2, R`Take the difference between the two log-likelihoods and double it.`],
    function (r) { var a = -ri(r, 60, 120), d = ri(r, 2, 9); return num(R`The small model has log-likelihood \(` + a + R`\) and the larger one, which contains it, has \(` + (a + d) + R`\). What is the likelihood ratio statistic?`, 2 * d, R`Twice the gain in log-likelihood: \(2(` + (a + d) + " - (" + a + ")) = " + (2 * d) + R`\).`); },
    [1, R`How many extra parameters does the larger model have?`],
    function (r) { var p = ri(r, 2, 4), q = p + ri(r, 1, 3); return num("A model with " + p + " parameters is nested in one with " + q + ". How many degrees of freedom does the likelihood ratio test have?", q - p, "The number of extra parameters: " + q + " minus " + p + "."); },
    [2, R`What does a log do to a product?`],
    mc("Why work with the log of the likelihood?", "Products of many small numbers become sums, and the maximum stays in the same place", ["It makes the data normal", "It changes which parameter value wins", "It removes the need for a model"], "The log is increasing, so the peak does not move. Sums are easier to differentiate and do not underflow on a computer."),
    [1, R`A lower AIC is better.`],
    mc("Two models of the same data have AIC 412 and 405. What does AIC prefer?", "The model with 405", ["The model with 412", "Neither, because AIC needs a p-value", "Whichever has more parameters"], "Lower is better. AIC rewards fit and charges two points for each parameter."),
    [2, R`Are the two models fitted to the same rows?`],
    tf(R`You can use AIC to compare a model of \(y\) on 200 rows with a model of \(y\) on the 180 rows without missing values.`, false, "AIC only compares models fitted to exactly the same responses. Drop the incomplete rows first, then fit both models on the same 180.")
  ]);

  var DISTS = [
    ["whether each patient recovered (yes or no)", "Bernoulli", "One yes/no outcome per row."],
    ["how many of 20 seeds in each tray sprouted", "Binomial", "A count out of a known number of trials."],
    ["the number of emails that arrive in an hour", "Poisson", "A count with no fixed upper limit."],
    ["insurance claim sizes: positive, continuous and strongly right-skewed", "Gamma", "Positive and skewed, with a spread that grows with the mean."],
    ["the heights of adults of one sex", "Normal", "Continuous and roughly symmetric."],
    ["shots saved out of shots faced, one row per goalie", "Binomial", "Saves are successes and shots faced is the number of trials."],
    ["the number of goals a team scores in a game", "Poisson", "A count of events, with no fixed number of trials."],
    ["whether each loan was repaid", "Bernoulli", "One yes/no outcome per row."]
  ];
  drill("dist", "Pick the distribution", 30, [
    [1, R`What kind of number is it: yes or no, a count out of a known total, a count with no limit, or a measurement?`],
    cases("Which distribution is the natural first choice for", DISTS),
    [2, R`Ask two things. Is it a count or a measurement? If it is a count, is there a known maximum?`],
    cases("Which distribution would you try first for", DISTS),
    [1, R`A Poisson distribution has only one parameter, and it does two jobs.`],
    function (r) { var m = ri(r, 3, 12); return num("A Poisson count has mean " + m + ". What is its variance?", m, "For a Poisson the variance equals the mean. Real counts often vary more than that, which is the subject of a later lesson."); },
    [2, R`The variance is \(np(1 - p)\).`],
    function (r) { var c = pick(r, [[100, 0.2], [100, 0.5], [50, 0.2], [100, 0.1], [25, 0.2], [200, 0.5]]), v = rd(c[0] * c[1] * (1 - c[1])); return num(R`\(Y \sim \text{Binomial}(n = ` + c[0] + ", p = " + c[1] + R`)\). What is the variance of \(Y\)?`, v, R`\(np(1-p) = ` + c[0] + R`\cdot ` + c[1] + R`\cdot ` + rd(1 - c[1]) + " = " + v + R`\).`); },
    [2, R`A Poisson needs variance equal to the mean. Here the variance is far larger.`],
    mc("A count has mean 4 and variance 19 within every group you can define. Which distribution fits better than a Poisson?", "Negative binomial", ["Normal", "Bernoulli", "Uniform"], "It is a count distribution with an extra parameter that lets the variance exceed the mean."),
    [1, R`What values can a straight line reach? What values can a probability take?`],
    mc("Why is a normal model a poor choice for a yes/no outcome?", "Its predictions can fall outside 0 to 1, and its variance does not depend on the mean", ["Yes/no data cannot be modelled", "The sample is always too small", "The mean of a yes/no variable does not exist"], R`A yes/no variable has variance \(p(1-p)\), so spread and mean are tied together.`),
    [3, R`A histogram mixes cases with different predictor values.`],
    tf("The distribution you choose is for the response given the predictors, not for the raw histogram of the response.", true, "A histogram mixes groups with different means, so it can look odd even when the model is right. Judge the residuals instead.")
  ]);

  /* ================= stage 1: generalized linear models ================= */
  drill("glm", "The three parts of a GLM", 35, [
    [1, R`Look at the line: does it name a distribution, add up predictors, or transform the mean?`],
    cases("Name the part of a GLM:", [
      [R`\(Y_i \sim \text{Poisson}(\mu_i)\)`, "The distribution", "It says how the response varies around its mean."],
      [R`\(\eta_i = \beta_0 + \beta_1x_i\)`, "The linear predictor", "The familiar regression sum, written on the link scale."],
      [R`\(\log(\mu_i) = \eta_i\)`, "The link function", "It connects the mean to the linear predictor."]
    ], ["The residual"]),
    [1, R`Which transformation takes the allowed values of the mean to the whole number line?`],
    cases("What is the usual link for", [["a yes/no response?", "Logit", "It maps a probability to the whole number line."], ["a Poisson count?", "Log", "It keeps every predicted mean positive."], ["a normal response?", "Identity", "The mean is the linear predictor itself, which is ordinary regression."]], ["Square"]),
    [3, R`One takes the log of the mean, the other the mean of the logs.`],
    tf(R`A Poisson GLM with a log link is the same as ordinary regression on \(\log(y)\).`, false, R`The GLM takes the log of the <b>mean</b>, \(\log E(Y)\). Regression on \(\log y\) models the mean of the logs, which is a different quantity and breaks when \(y = 0\).`),
    [2, R`What values can \(e^{\eta}\) take?`],
    mc("Why use a log link for a mean that must be positive?", R`Undoing it gives \(\mu = e^{\eta}\), which is positive for every \(\eta\)`, ["It makes the data symmetric", "It makes the variance constant", "It keeps the mean below 1"], R`The linear predictor can be any number. The inverse link turns it into a legal mean.`),
    [1, R`The family should match the kind of response: a count or yes/no.`],
    function (r) { var c = pick(r, [["count of visits", "poisson"], ["yes/no outcome", "binomial"]]), o = { poisson: "glm(y ~ x, family = poisson)", binomial: "glm(y ~ x, family = binomial)" }; return choice(r, "Which R call fits a GLM to a " + c[0] + "?", "<code>" + o[c[1]] + "</code>", ["<code>" + o[c[1] === "poisson" ? "binomial" : "poisson"] + "</code>", "<code>lm(y ~ x)</code>", "<code>lm(log(y) ~ x)</code>"], "The family names the distribution, and R uses that family's usual link unless you say otherwise."); },
    [2, R`Undo the log: the mean is \(e\) to the power of the linear predictor. Recall that \(e^{0.69} \approx 2\) and \(e^{2.3} \approx 10\).`],
    function (r) { var e = pick(r, [[0, 1], [0.69, 2], [1.1, 3], [1.61, 5], [2.3, 10]]); return num(R`With a log link, the linear predictor equals \(` + e[0] + R`\). What is the predicted mean, to the nearest whole number?`, e[1], R`Undo the link: \(\mu = e^{` + e[0] + R`} \approx ` + e[1] + R`\).`, 0.05); },
    [2, R`There is no closed formula, so the software improves a guess step by step. What does it maximise?`],
    mc("How are the coefficients of a GLM estimated?", "By maximum likelihood, with an iterative algorithm", ["By averaging the residuals", "By least squares on the raw response", "By hand from a table"], "There is usually no closed formula, so the software improves a guess step by step. A warning that it did not converge means the numbers should not be trusted."),
    [1, R`Which distribution and which link give ordinary regression?`],
    tf("Ordinary linear regression is a special case of a GLM.", true, "Normal distribution, identity link. Least squares and maximum likelihood then give the same coefficients.")
  ]);

  drill("odds", "Probability, odds and log odds", 35, [
    [1, R`Odds are the chance it happens divided by the chance it does not: \(p \div (1 - p)\).`],
    function (r) { var c = pick(r, [[0.5, 1], [0.75, 3], [0.8, 4], [0.9, 9], [0.2, 0.25]]); return num("The probability is " + c[0] + ". What are the odds?", c[1], R`\(\dfrac{p}{1-p} = \dfrac{` + c[0] + "}{" + rd(1 - c[0]) + "} = " + c[1] + R`\).`, 0.006); },
    [1, R`Go back with odds \(\div\) (1 + odds).`, { max: 1 }],
    function (r) { var o = pick(r, [[1, 0.5], [3, 0.75], [4, 0.8], [9, 0.9], [0.25, 0.2]]); return num("The odds are " + o[0] + ". What is the probability?", o[1], R`\(p = \dfrac{\text{odds}}{1 + \text{odds}} = \dfrac{` + o[0] + "}{" + (1 + o[0]) + "} = " + o[1] + R`\).`, 0.006); },
    [2, R`Undo the log first: \(e^0 = 1\), so the odds are 1 to 1.`],
    mc("The log odds are 0. What is the probability?", "0.5", ["0", "1", "It cannot be known"], R`\(e^0 = 1\), so the odds are 1 to 1.`),
    [1, R`Log odds of 0 match a probability of 0.5. Which side are you on?`],
    function (r) { var neg = r() < 0.5; return choice(r, "The log odds are " + (neg ? "negative" : "positive") + ". What do you know about the probability?", neg ? "It is below 0.5" : "It is above 0.5", [neg ? "It is above 0.5" : "It is below 0.5", "It is negative", "Nothing"], "Log odds are 0 at a probability of one half, positive above it and negative below it."); },
    [2, R`Find the odds in each group, recovered \(\div\) not recovered. Then divide treated by control.`],
    function (r) { var c = pick(r, [[20, 10, 10, 15], [30, 10, 15, 20], [40, 20, 10, 20], [24, 8, 12, 12]]), or = c[0] * c[3] / (c[1] * c[2]); return num("Treated: " + c[0] + " recovered, " + c[1] + " did not. Control: " + c[2] + " recovered, " + c[3] + " did not. What is the odds ratio, treated against control?", or, [R`Odds for the treated: \(` + c[0] + "/" + c[1] + R`\). Odds for the controls: \(` + c[2] + "/" + c[3] + R`\).`, R`Their ratio is \(\dfrac{` + c[0] + R`\cdot ` + c[3] + "}{" + c[1] + R`\cdot ` + c[2] + "} = " + or + R`\).`], 0.006); },
    [3, R`Work out both sets of odds: 0.5 gives 1, and 0.8 gives 4. What was multiplied by 4?`],
    mc("One group has probability 0.5 and the other 0.8. The odds ratio is 4. Which sentence is right?", "The second group's odds are 4 times as high", ["The second group is 4 times as likely", "The probability rises by 4 points", "The second group's probability is 0.5 times 4"], "The probability is only 1.6 times as high. Odds ratios and probability ratios are close only when the outcome is rare."),
    [1, R`What are the odds when the probability is 0.9?`],
    tf("Odds can be greater than 1.", true, "Odds run from 0 to infinity. A probability of 0.9 gives odds of 9.")
  ]);

  var ORS = [[0.69, 2], [1.1, 3], [1.39, 4], [1.61, 5]];
  drill("logistic", "Reading a logistic regression", 45, [
    [1, R`Raise \(e\) to the coefficient to get the odds ratio. Recall that \(e^{0.69} \approx 2\) and \(e^{1.1} \approx 3\).`],
    function (r) { var c = pick(r, ORS); return num(R`A logistic regression gives \(\hat\beta_1 = ` + c[0] + R`\). One more unit of \(x\) multiplies the odds by about what whole number?`, c[1], R`\(e^{` + c[0] + R`} \approx ` + c[1] + R`\).`, 0.05); },
    [2, R`Each unit multiplies the odds again, so multiply the ratio by itself once per unit.`],
    function (r) { var o = pick(r, [2, 3]), k = ri(r, 2, 3); return num("The odds ratio for one more unit is " + o + ". What is the odds ratio for " + k + " more units?", Math.pow(o, k), R`Effects add on the log scale, so they multiply on the odds scale: \(` + o + "^" + k + " = " + Math.pow(o, k) + R`\).`); },
    [3, R`Work out the log odds first. Then 0 is a probability of 0.5, 1 is about 0.73 and 2 about 0.88. Minus signs mirror them.`],
    function (r) { var a = -ri(r, 1, 4), b = ri(r, 1, 2), t = pick(r, [-2, -1, 0, 1, 2]), x = (t - a) / b; while (x !== Math.floor(x)) { t = pick(r, [-2, -1, 0, 1, 2]); x = (t - a) / b; } var P = { "-2": "0.12", "-1": "0.27", "0": "0.50", "1": "0.73", "2": "0.88" }; return choice(r, R`\(\text{logit}(\hat p) = ` + a + " + " + (b === 1 ? "" : b) + R`x\). What is \(\hat p\) at \(x = ` + x + R`\)?`, P[t], shuf(r, Object.keys(P).map(function (k) { return P[k]; }).filter(function (v) { return v !== P[t]; })), [R`The log odds are \(` + a + " + " + (b === 1 ? "" : b + R`\cdot `) + x + " = " + t + R`\).`, R`\(\hat p = \dfrac{1}{1 + e^{` + (-t) + R`}} \approx ` + P[t] + R`\). Worth memorising: log odds of 1 is about 0.73, and 2 is about 0.88.`]); },
    [2, R`The coefficient adds to the log odds. What does that do to the odds?`],
    mc(R`\(\hat\beta_1 = 0.4\) on hours of sleep in a logistic regression. Which reading is right?`, R`Each extra hour multiplies the odds by \(e^{0.4}\), about 1.5`, ["Each extra hour adds 0.4 to the probability", "Each extra hour multiplies the probability by 1.5", "Each extra hour adds 0.4 to the odds"], "The coefficient is a change in log odds. Exponentiate it to get an odds ratio."),
    [1, R`Divide the slope by 4.`],
    function (r) { var b = pick(r, [0.4, 0.8, 1.2, 1.6, 2]); return num(R`A logistic slope is ` + b + R`. By the divide-by-4 rule, what is the largest change in probability one unit of \(x\) can make, roughly?`, b / 4, R`The curve is steepest at \(p = 0.5\), where its slope is \(\beta/4 = ` + (b / 4) + R`\).`, 0.006); },
    [1, R`An odds ratio of 1 means no association. Is 1 inside the interval?`],
    mc("The 95% interval for an odds ratio is 0.8 to 1.9. What can you say?", "The data are compatible with no association", ["The association is positive", "The odds are 1.9 times higher", "The model did not converge"], "An odds ratio of 1 means no association, and 1 is inside the interval. On the log odds scale the same check uses 0."),
    [2, R`The curve is S-shaped: steep in the middle, flat at the ends.`],
    tf("In a logistic regression, one more unit of x changes the probability by the same amount wherever you start.", false, "The change is constant in log odds. In probability it is large near 0.5 and small near 0 and 1."),
    [3, R`A steeper curve always fits these data a little better. Where does that stop?`],
    mc("One predictor separates the yes cases from the no cases perfectly. What happens to its logistic coefficient?", "The estimate runs off toward infinity with a huge standard error", ["It equals 1", "It equals 0", "It becomes exact"], "A steeper curve always fits better, so there is no maximum. Look for enormous coefficients and warnings about fitted probabilities of 0 or 1.")
  ]);

  drill("pois", "Counts and rates", 45, [
    [1, R`Raise \(e\) to the coefficient. Recall that \(e^{0.69} \approx 2\) and \(e^{1.1} \approx 3\).`],
    function (r) { var c = pick(r, [[0.69, 2], [1.1, 3], [1.39, 4]]); return num(R`A Poisson regression with a log link gives \(\hat\beta_1 = ` + c[0] + R`\). One more unit of \(x\) multiplies the expected count by about what whole number?`, c[1], R`\(e^{` + c[0] + R`} \approx ` + c[1] + R`\). This is a rate ratio.`, 0.05); },
    [1, R`Compare the ratio with 1. How far above or below is it?`],
    function (r) { var p = pick(r, [5, 10, 20, 25, 40]), up = r() < 0.6; return num("The rate ratio is " + rd(1 + (up ? p : -p) / 100) + ". By what percent does the expected count " + (up ? "rise" : "fall") + " per unit?", p, "Compare the ratio with 1: " + rd(1 + (up ? p : -p) / 100) + " is " + p + "% " + (up ? "above" : "below") + " 1."); },
    [1, R`Expected count is rate times time.`],
    function (r) { var rt = ri(r, 2, 6), h = ri(r, 3, 9); return num("Events happen at a rate of " + rt + " per hour. What count do you expect in " + h + " hours?", rt * h, "Expected count is rate times exposure."); },
    [1, R`Rate is count divided by time.`],
    function (r) { var h = ri(r, 4, 9), rt = ri(r, 2, 6); return num("A site has " + rt * h + " accidents in " + h + " months. What is its rate per month?", rt, "Rate is count divided by exposure. Compare sites by rate, not by count."); },
    [2, R`You want to model shots per minute while the response stays a count.`],
    mc("Players took part for different numbers of minutes, and you model their shots. How do you account for the minutes?", "<code>offset(log(minutes))</code> in the formula", ["Drop players with few minutes", "Use minutes as the response", "Nothing, the Poisson does it"], R`\(\log(\mu/\text{minutes}) = \eta\) is the same as \(\log\mu = \eta + \log(\text{minutes})\). The offset is a term whose coefficient is fixed at 1.`),
    [2, R`The model is a straight line for \(\log \mu\). What does a sum become when you undo the log?`],
    mc("Why does a Poisson model's effect multiply the mean instead of adding to it?", "The predictors add on the log scale", ["Counts cannot be added", "The variance equals the mean", "The offset is a product"], R`\(\log\mu = \beta_0 + \beta_1x\) means \(\mu = e^{\beta_0}\cdot(e^{\beta_1})^x\).`),
    [2, R`Start at the count for \(x = 0\) and double it once for each unit.`],
    function (r) { var b = pick(r, [2, 3, 5]), m = ri(r, 1, 2); return num("At x = 0 the expected count is " + b + " and the rate ratio per unit is 2. What is the expected count at x = " + (m + 1) + "?", b * Math.pow(2, m + 1), R`\(` + b + R`\cdot 2^{` + (m + 1) + "} = " + b * Math.pow(2, m + 1) + R`\).`); },
    [2, R`What is \(e^0\)?`],
    tf("A coefficient of 0 in a Poisson regression means the expected count is 0.", false, R`\(e^0 = 1\): the predictor multiplies the expected count by 1, so it makes no difference.`)
  ]);

  drill("over", "Overdispersion", 45, [
    [1, R`Divide the Pearson statistic by the degrees of freedom.`],
    function (r) { var df = pick(r, [40, 50, 80, 100]), f = pick(r, [1, 2, 3, 4]); return num(R`A Poisson model has Pearson statistic ` + df * f + " on " + df + " residual degrees of freedom. What is the estimated dispersion?", f, R`\(\hat\phi = ` + df * f + "/" + df + " = " + f + R`\). ` + (f === 1 ? "That is what a Poisson expects." : "Well above 1: the counts vary more than a Poisson allows.")); },
    [2, R`The model thinks the counts are less noisy than they are. What does that do to its certainty?`],
    mc("What goes wrong if you ignore overdispersion in a Poisson model?", "Standard errors are too small, so p-values are too small", ["The coefficients change sign", "The predictions become negative", "Standard errors are too large"], "The model believes the data are less noisy than they are. The estimated means are usually fine, but the certainty is not."),
    [2, R`Multiply the standard error by the square root of the dispersion.`],
    function (r) { var f = pick(r, [4, 9]), s = pick(r, [0.1, 0.2, 0.05]); return num(R`The dispersion is ` + f + " and the Poisson standard error is " + s + ". What is the quasi-Poisson standard error?", rd(s * Math.sqrt(f), 3), R`Multiply by \(\sqrt{` + f + "} = " + Math.sqrt(f) + R`\).`, 0.002); },
    [1, R`Put the numbers in: the mean, plus the mean squared divided by \(\theta\).`],
    function (r) { var m = pick(r, [2, 4, 6, 10]), t = pick(r, [1, 2]); return num(R`A negative binomial has mean \(\mu = ` + m + R`\) and \(\theta = ` + t + R`\). What is its variance, \(\mu + \mu^2/\theta\)?`, m + m * m / t, R`\(` + m + " + " + m * m + "/" + t + " = " + (m + m * m / t) + R`\). A Poisson with this mean would have variance ` + m + "."); },
    [1, R`Look for a count model that allows the variance to exceed the mean.`],
    mc("Which change is a reasonable response to an overdispersed count?", "Fit a negative binomial model", ["Take only the large counts", "Switch to a normal model without looking", "Delete the outliers until it fits"], "First check for a missing predictor, a missing offset or grouping in the data. If the extra variation remains, use a negative binomial or quasi-Poisson model."),
    [2, R`Some players could not have been injured at all. Which model gives those zeros a part of their own?`],
    mc("Counts of injuries: 70% of players have 0, far more than even a negative binomial predicts, because many never played. What fits this story?", "A zero-inflated model", ["A gamma model", "A model without an intercept", "A linear model"], "One part models who could have had an injury at all, the other the count for those who could."),
    [3, R`With one trial per row, can the variance be anything other than \(p(1 - p)\)?`],
    tf("For single yes/no outcomes, comparing residual deviance with its degrees of freedom is a good test for overdispersion.", false, R`With one trial per row the variance is fixed at \(p(1-p)\), so there is nothing to detect. The check works for counts and for grouped binomial data.`),
    [3, R`Let \(\theta\) grow in \(\mu + \mu^2/\theta\). What is left?`],
    mc(R`As the negative binomial's \(\theta\) grows very large, it approaches`, "a Poisson", ["a normal with variance 1", "a Bernoulli", "a uniform"], R`\(\mu^2/\theta \to 0\), which leaves variance \(\mu\).`)
  ]);

  var CUT = { 1: 3.84, 2: 5.99, 3: 7.81 };
  drill("compare", "Comparing models", 45, [
    [1, R`Subtract the larger model's deviance from the smaller model's.`],
    function (r) { var a = ri(r, 110, 180), d = ri(r, 4, 20); return num("Residual deviance is " + a + " for the small model and " + (a - d) + " for the larger one. What is the drop-in-deviance statistic?", d, "Subtract. In a GLM with known dispersion this is the likelihood ratio statistic."); },
    [1, R`Is the drop larger or smaller than the cutoff?`],
    function (r) { var k = ri(r, 1, 3), big = r() < 0.5, d = rd(CUT[k] + (big ? 1 : -1) * (1 + r() * 2), 1), A = "Yes, the added terms improve the fit", B = "No, the improvement is within what chance produces"; return choice(r, "Adding " + k + (k === 1 ? " parameter" : " parameters") + " drops the deviance by " + d + ". The 5% cutoff for " + k + " df is " + CUT[k] + ". Is there evidence for the larger model?", big ? A : B, [big ? B : A], "Compare the drop with the cutoff: " + d + (big ? " is above " : " is below ") + CUT[k] + "."); },
    [1, R`The lowest AIC is preferred.`],
    function (r) { var v = shuf(r, [ri(r, 200, 205), ri(r, 210, 215), ri(r, 220, 225)]), n = ["A", "B", "C"], i = v.indexOf(Math.min.apply(null, v)); return choice(r, "AIC on the same data: A " + v[0] + ", B " + v[1] + ", C " + v[2] + ". Which does AIC prefer?", n[i], n.filter(function (_, j) { return j !== i; }), "The smallest AIC. A gap of 2 or less is close to a tie, and these gaps are larger."); },
    [2, R`Nested means you can get one model from the other by setting a coefficient to 0.`],
    mc("Which pair is nested, so a likelihood ratio test applies?", R`<code>y ~ x</code> and <code>y ~ x + z</code>`, [R`<code>y ~ x</code> and <code>y ~ z</code>`, R`<code>y ~ x</code> and <code>log(y) ~ x</code>`, R`<code>y ~ x + w</code> and <code>y ~ x + z</code>`], "Setting the coefficient of z to 0 turns the larger model into the smaller. In the other pairs neither model contains the other."),
    [2, R`"Null" means a model with no predictors in it.`],
    mc("What is the null deviance in R's output?", "The deviance of a model with only an intercept", ["The deviance of a perfect model", "The deviance after removing outliers", "The expected deviance if the model is true"], "Comparing it with the residual deviance shows how much the predictors explain together."),
    [2, R`Not finding something is different from showing that it is not there.`],
    tf("A p-value of 0.4 for an added term shows that the term has no effect.", false, "It shows these data do not detect one. Look at the interval: if it includes effects that would matter, the question is still open."),
    [3, R`At a 5% level, how many of 40 useless predictors would look significant by chance?`],
    mc("You try 40 predictors and keep the 2 with small p-values. What should you worry about?", "Two small p-values out of 40 is what chance alone gives", ["Nothing, small p-values are proof", "The deviance is now negative", "The model needs more predictors"], "At a 5% level, 40 useless predictors give about 2 false finds. Choose the model from the question, or check it on data it has not seen.")
  ]);

  /* ================= stage 2: grouped data ================= */
  function icc(r) { return pick(r, [[1, 4], [1, 3], [2, 3], [1, 1], [4, 6], [3, 7], [1, 9]]); }
  drill("groups", "Why groups matter", 45, [
    [1, R`Between-group variance divided by the total of the two variances.`, { max: 1 }],
    function (r) { var c = icc(r), v = rd(c[0] / (c[0] + c[1])); return num(R`Variance between groups is ` + c[0] + " and variance within groups is " + c[1] + ". What is the intraclass correlation, to two decimals?", v, R`\(\dfrac{\sigma_b^2}{\sigma_b^2 + \sigma^2} = \dfrac{` + c[0] + "}{" + (c[0] + c[1]) + "} = " + v + R`\).`, 0.011); },
    [2, R`\(1 + (m - 1) \times \text{ICC}\), where \(m\) is the size of a group.`],
    function (r) { var c = pick(r, [[11, 0.1], [21, 0.1], [6, 0.2], [11, 0.2], [11, 0.5], [21, 0.05]]), v = rd(1 + (c[0] - 1) * c[1]); return num("Each group has " + c[0] + " observations and the ICC is " + c[1] + ". What is the design effect?", v, R`\(1 + (m - 1)\rho = 1 + ` + (c[0] - 1) + R`\cdot ` + c[1] + " = " + v + R`\).`, 0.011); },
    [1, R`Divide the number of rows by the design effect.`],
    function (r) { var d = pick(r, [2, 3, 4, 5]), n = pick(r, [60, 120, 300, 600]); return num("There are " + n + " rows in groups, with a design effect of " + d + ". About how many independent observations is that worth, for estimating a mean?", n / d, R`\(` + n + "/" + d + " = " + n / d + R`\). This is the effective sample size.`); },
    [2, R`What was given the program: students or schools?`],
    mc("Six schools get a new program, six do not, and 50 students are tested in each. How many units were assigned to a program?", "12", ["600", "50", "300"], "The program was given to schools, so the evidence about it comes from 12 schools. Treating 600 students as independent is called pseudoreplication."),
    [2, R`The model counts every row as new information. Is it?`],
    mc("You ignore grouping while studying a predictor that only varies between groups. What usually happens to its standard error?", "It is too small", ["It is too large", "It is exactly right", "It becomes zero"], "The model believes it has far more independent information than it does."),
    [1, R`Does anything tie some of the rows together: the same person, room or field?`],
    cases("Are the rows likely to be independent?", [
      ["One blood pressure reading from each of 200 unrelated people.", "Yes, reasonably", "One row a person, and no shared group you know of."],
      ["Five blood pressure readings from each of 40 people.", "No, grouped by person", "Readings from one person resemble each other."],
      ["Test scores of pupils from 20 classrooms.", "No, grouped by classroom", "Pupils in one room share a teacher."],
      ["Yields of 8 plots in each of 10 fields.", "No, grouped by field", "Plots in one field share soil and weather."]
    ]),
    [2, R`The ICC is the share of the variance that lies between groups. Here it is 0.`],
    tf("An intraclass correlation of 0 means two rows from the same group are no more alike than two rows from different groups.", true, "All the variance is within groups, so the grouping carries no information.")
  ]);

  drill("ri", "Random intercepts", 45, [
    [1, R`Add the player's own shift to the intercept, then add slope times \(x\).`],
    function (r) { var a = ri(r, 40, 60), u = pick(r, [-1, 1]) * ri(r, 2, 8), b = ri(r, 2, 5), x = ri(r, 2, 6); return num(R`\(\hat y_{ij} = ` + a + " + b_j + " + b + R`x\), and player \(j\) has \(b_j = ` + u + R`\). What is this player's prediction at \(x = ` + x + R`\)?`, a + u + b * x, R`\(` + a + " " + sg(u) + " + " + b + R`\cdot ` + x + " = " + (a + u + b * x) + R`\). The player's own shift moves the whole line up or down.`); },
    [2, R`The \(b_j\) are treated as a sample from a distribution, not as separate parameters.`],
    mc(R`In \(y_{ij} = \beta_0 + b_j + \beta_1x_{ij} + e_{ij}\), what does the model assume about \(b_j\)?`, R`The \(b_j\) are draws from a normal distribution with mean 0`, [R`Every \(b_j\) equals 0`, R`Each \(b_j\) is a free parameter, as with dummy variables`, R`The \(b_j\) sum to 1`], R`Only the variance \(\sigma_b^2\) of that distribution is estimated as a parameter. That is what lets groups share information.`),
    [2, R`The model does not estimate one parameter per player. It estimates how spread out the players are.`],
    function (r) { var g = pick(r, [12, 30, 45, 80]); return num("A random intercept is added for " + g + " players. How many variance parameters does that add to the model?", 1, R`One: \(\sigma_b^2\), the spread of the players' intercepts. Dummy variables would have cost ` + (g - 1) + " parameters."); },
    [1, R`Inside the bar, a 1 stands for the intercept. Then say "by" and name the group.`],
    mc("Which formula fits a random intercept for each player?", "<code>lmer(y ~ x + (1 | player))</code>", ["<code>lmer(y ~ x + (x | player))</code>", "<code>lm(y ~ x + player)</code>", "<code>lm(y ~ x)</code>"], "Read the bar as “by”: the 1 is an intercept, varying by player."),
    [1, R`Add the two variances.`],
    function (r) { var c = icc(r); return num(R`\(\sigma_b^2 = ` + c[0] + R`\) and \(\sigma^2 = ` + c[1] + R`\). What is the total variance of one observation around the fixed part of the model?`, c[0] + c[1], R`The group's shift and the observation's own error are independent, so their variances add.`); },
    [1, R`Are the levels a sample from many, or are these exact levels the question?`],
    cases("Fixed or random effect?", [
      ["Forty hospitals sampled from many, and the interest is in hospitals in general.", "Random", "The levels are a sample from a larger population."],
      ["Drug A against drug B, the comparison the study was built for.", "Fixed", "These two levels are the question itself."],
      ["The person each repeated measurement came from.", "Random", "People are a sample, and there are many of them."],
      ["A two-level factor you want the exact difference for.", "Fixed", "With two levels there is almost nothing to estimate a variance from."]
    ]),
    [2, R`Only the intercept is random. What does that change about a line?`],
    tf("A random intercept model gives every group its own slope.", false, "The lines are parallel. Only their heights differ. Letting the slopes differ takes a random slope.")
  ]);

  drill("rs", "Random slopes", 45, [
    [1, R`Add the group's own deviation to the average slope.`],
    function (r) { var b = ri(r, 3, 8), u = pick(r, [-1, 1]) * ri(r, 1, 2); return num(R`The average slope is ` + b + R` and group \(j\) has a random slope deviation of \(` + u + R`\). What is group \(j\)'s slope?`, b + u, R`\(` + b + " " + sg(u) + " = " + (b + u) + R`\).`); },
    [1, R`Go 2 standard deviations up or down from the mean slope.`],
    function (r) { var s = ri(r, 1, 3), b = 2 * s + ri(r, 1, 6), hi = r() < 0.5; return num("Slopes vary between groups with mean " + b + " and standard deviation " + s + ". About 95% of groups have a slope between two values. What is the " + (hi ? "upper" : "lower") + " one? Use 2 standard deviations.", hi ? b + 2 * s : b - 2 * s, R`\(` + b + (hi ? " + " : " - ") + R`2\cdot ` + s + " = " + (hi ? b + 2 * s : b - 2 * s) + R`\). This is a range for groups, not a confidence interval for the average.`); },
    [2, R`Everything that varies by subject goes inside the bar. You want two things there.`],
    mc("Which formula lets both the intercept and the slope of x vary by subject?", "<code>lmer(y ~ x + (1 + x | subject))</code>", ["<code>lmer(y ~ x + (1 | subject))</code>", "<code>lm(y ~ x * subject)</code>", "<code>lmer(y ~ (1 | x))</code>"], "Inside the bar goes everything that varies by subject."),
    [2, R`Negative correlation: a high value of one goes with a low value of the other.`],
    mc("Random intercepts and slopes of time are negatively correlated. What does that say?", "Groups that start higher tend to grow more slowly", ["All groups decline", "Groups that start higher grow faster", "The model failed"], "A high intercept goes with a low slope, so the lines tend to draw together over time."),
    [3, R`Count the variances first, then the way the two can vary together.`],
    function () { return num(R`A model has a random intercept and a random slope that may be correlated. How many variance and covariance parameters is that, not counting the residual variance?`, 3, "Two variances and one covariance between them."); },
    [3, R`"On the boundary" means an estimate sits at the edge of what is allowed. What is the edge for a variance? For a correlation?`],
    mc("R reports “boundary (singular) fit”. What is the usual meaning?", "A variance is estimated at 0 or a correlation at 1 or -1: the data cannot support that random effect", ["The data contain an error", "The fixed effects are zero", "The sample is too large"], "Simplify the random part, usually by dropping the correlation or the random slope, unless the design demands it."),
    [3, R`Differences between subjects are being treated as plain noise.`],
    mc("The effect of a treatment truly differs between subjects, but you fit only a random intercept. What is the risk?", "The treatment's standard error is too small", ["The treatment effect becomes 0", "The intercept cannot be estimated", "There is no risk"], "The model reads differences between subjects' responses as plain noise and becomes overconfident about the average effect."),
    [1, R`The group deviations have mean 0. What is left on average?`],
    tf("With a random slope, the fixed slope is the average slope across groups.", true, "Each group's slope is that average plus its own deviation, and the deviations have mean 0.")
  ]);

  drill("shrink", "Partial pooling", 50, [
    [2, R`Work out \(\sigma^2/\sigma_b^2\) first. Then it is \(n\) divided by \(n\) plus that.`, { max: 1 }],
    function (r) { var c = pick(r, [[4, 4, 1], [12, 4, 1], [9, 1, 1], [4, 1, 1], [3, 9, 3], [16, 4, 1]]), w = rd(c[0] / (c[0] + c[1] / c[2])); return num("A group has " + c[0] + " observations. The within-group variance is " + c[1] + " and the between-group variance is " + c[2] + R`. What weight does the group's own mean get, \(\dfrac{n}{n + \sigma^2/\sigma_b^2}\)?`, w, R`\(\dfrac{` + c[0] + "}{" + c[0] + " + " + c[1] / c[2] + "} = " + w + R`\). The rest of the weight goes to the overall mean.`, 0.011); },
    [2, R`Weight times the group's mean, plus the rest of the weight times the overall mean.`],
    function (r) { var w = pick(r, [0.25, 0.5, 0.75, 0.8]), m = 50, d = pick(r, [-20, 20, 40]), e = rd(m + w * d); return num("The overall mean is " + m + ", a group's own mean is " + (m + d) + ", and the group's weight is " + w + ". What is the partially pooled estimate?", e, R`\(` + w + R`\cdot ` + (m + d) + " + " + rd(1 - w) + R`\cdot ` + m + " = " + e + R`\).`, 0.011); },
    [1, R`Which group has the least evidence of its own?`],
    function (r) { var n = shuf(r, [ri(r, 2, 5), ri(r, 15, 30), ri(r, 60, 90)]), L = ["A", "B", "C"], i = n.indexOf(Math.min.apply(null, n)); return choice(r, "Groups A, B and C have " + n.join(", ") + " observations. Whose estimate is pulled hardest toward the overall mean?", L[i], L.filter(function (_, j) { return j !== i; }), "The smallest group has the least evidence of its own, so it borrows the most."); },
    [1, R`Does it ignore the groups, keep them fully apart, or do something in between?`],
    cases("Which kind of pooling is this?", [
      ["One regression for everybody, ignoring the groups.", "Complete pooling", "All the groups are treated as one."],
      ["A separate estimate for each group, using only its own data.", "No pooling", "Small groups give wild estimates."],
      ["A random intercept model.", "Partial pooling", "Each group is a compromise between its own data and the rest."]
    ]),
    [2, R`If groups hardly differ, what is the best guess for each of them?`],
    mc(R`The between-group variance \(\sigma_b^2\) is estimated as nearly 0. Where do the group estimates go?`, "All of them to the overall mean", ["To each group's own mean", "To zero", "They cannot be computed"], "If groups barely differ, an extreme group mean is probably noise. A very large between-group variance does the opposite."),
    [1, R`How much can you learn from four shots?`],
    mc("A player scores on 3 of 4 shots in the first week. Why is a mixed model's estimate for the season far below 75%?", "Four shots say little, so the estimate leans on what players do in general", ["The model punishes good players", "The model dropped the player", "The response must be normal"], "This is the same idea as regression to the mean."),
    [3, R`Shrinking adds a little bias and removes a lot of noise.`],
    tf("Partial pooling gives group estimates that are closer to the truth on average than the raw group means, when there are several groups.", true, "Each estimate is slightly biased toward the centre and much less noisy, and the trade usually wins.")
  ]);

  drill("nested", "Nested, crossed and levels", 40, [
    [1, R`Does each unit belong to just one group, or does it meet all of them?`],
    cases("Nested or crossed?", [
      ["Pupils in classrooms, each pupil in one classroom.", "Nested", "Each pupil belongs to exactly one classroom."],
      ["Every student answers every one of 30 test items.", "Crossed", "Each student meets each item, so neither sits inside the other."],
      ["Patients within clinics, each patient at one clinic.", "Nested", "One clinic a patient."],
      ["Four judges all score the same 25 skaters.", "Crossed", "Every judge scores every skater."],
      ["Leaves on plants, plants in pots.", "Nested", "A leaf has one plant, and a plant one pot."]
    ]),
    [1, R`Ask where it can change: from test to test, from student to student, or only from school to school?`],
    cases("Repeated tests (level 1) on students (level 2) in schools (level 3). At which level is", [
      ["the date of the test?", "Level 1", "It changes from test to test within a student."],
      ["the student's year of birth?", "Level 2", "It is fixed for a student and differs between students."],
      ["whether the school is public?", "Level 3", "It is the same for every student in the school."]
    ]),
    [2, R`The slash means "and, within that". Which grouping is the outer one?`],
    mc("Classrooms are nested in schools. Which random part is right?", "<code>(1 | school/class)</code>", ["<code>(1 | school) + (1 | student)</code>", "<code>(school | class)</code>", "<code>(1 | school * student)</code>"], "The slash expands to a school effect plus a class-within-school effect. It also keeps class 1 of one school apart from class 1 of another."),
    [2, R`Neither grouping sits inside the other, so each needs a term of its own.`],
    mc("Every student answers every item. Which random part is right?", "<code>(1 | student) + (1 | item)</code>", ["<code>(1 | student/item)</code>", "<code>(student | item)</code>", "<code>(1 | student)</code> alone"], "Two separate groupings, each with its own variance."),
    [2, R`Add the three variances. Then divide the one you want by the total and multiply by 100.`],
    function (r) { var c = pick(r, [[1, 3, 6], [2, 3, 5], [1, 2, 7], [2, 2, 4], [3, 3, 6]]), t = c[0] + c[1] + c[2], i = ri(r, 0, 1), v = rd(100 * c[i] / t, 1); return num("Variance is " + c[0] + " between schools, " + c[1] + " between classes within schools, and " + c[2] + " between students within classes. What percent of the total lies " + ["between schools", "between classes within schools"][i] + "?", v, R`\(` + c[i] + "/" + t + " = " + v + R`\%\).`, 0.6); },
    [3, R`Split income into two parts: where the student stands within the school, and the school's own level.`],
    mc("Richer <b>students</b> score higher within a school, and richer <b>schools</b> score higher too. How do you keep the two effects apart?", "Include the student's income relative to the school average, and the school average", ["Include student income only", "Drop the schools with high income", "Use the logarithm of the score"], "A predictor can work differently within and between groups. Splitting it into the two parts lets each have its own slope."),
    [1, R`Does R know that class 1 in one school is not class 1 in another?`],
    tf("If classes are numbered 1, 2, 3 in every school, <code>(1 | class)</code> alone treats class 1 of every school as the same class.", true, "The label repeats, so R merges them. Use <code>school/class</code> or give each class a unique name.")
  ]);

  drill("infer", "Testing mixed models, and GLMMs", 45, [
    [2, R`REML likelihoods depend on which fixed effects are in the model.`],
    mc("You compare two mixed models with different <b>fixed</b> effects by likelihood. Which fit do you use?", "ML", ["REML", "Either one", "Least squares"], "REML likelihoods depend on the fixed effects in the model, so they cannot be compared across different ones. R's <code>anova()</code> refits with ML for you."),
    [2, R`Think of dividing by \(n\) or by \(n - 1\).`],
    mc("Why is REML the default for reporting variances?", "ML tends to estimate variances too small in small samples", ["REML is faster", "ML cannot estimate variances", "REML gives smaller p-values"], R`It is the same correction as dividing by \(n - 1\) instead of \(n\).`),
    [3, R`Can a variance go below 0? The test assumes there is room on both sides.`],
    mc("You test whether a random intercept's variance is 0 with an ordinary likelihood ratio test. What is wrong with the p-value?", "It is too large, because 0 is on the edge of the allowed values", ["It is too small, because variances are squared", "Nothing", "It can be negative"], "A variance cannot go below 0. For one variance, halving the p-value is the usual correction."),
    [1, R`Divide the estimate by its standard error.`],
    function (r) { var s = pick(r, [0.5, 0.2, 0.4, 2]), t = ri(r, 1, 5); return num("A fixed effect is " + rd(s * t) + " with standard error " + s + ". What is its t value?", t, R`Estimate over standard error. As a rough guide, a value beyond 2 is notable.`); },
    [1, R`Two questions: what kind of response is it, and is each person measured more than once?`],
    cases("Which model and family fit?", [
      ["Pass or fail on 12 attempts by each of 50 people.", "Binomial GLMM", "A yes/no response with repeated rows a person."],
      ["Number of seizures a month, for 6 months, for each of 80 patients.", "Poisson GLMM", "A count, repeated within patients."],
      ["Reaction time in seconds, 40 trials for each of 25 people, roughly normal after a log.", "Linear mixed model", "A continuous response with repeated rows a person."],
      ["Whether each of 500 unrelated voters turned out.", "Logistic regression", "A yes/no response with one row a person needs no random effect."]
    ]),
    [3, R`The random intercept belongs to one person. Who is held fixed in the comparison?`],
    mc("A logistic GLMM gives an odds ratio of 3 for a treatment, with a random intercept for each person. What is it a comparison of?", "The same person, or people with equal random effects, with and without treatment", ["The population's average probabilities", "Two random strangers", "The variance of two groups"], "It is conditional on the person. The odds ratio averaged over the population is closer to 1."),
    [3, R`Averaging many S-curves gives a flatter curve.`],
    tf("In a logistic GLMM, conditional effects are at least as far from zero as the matching population-average effects.", true, "Averaging many S-curves with different centres gives a flatter curve. In a linear mixed model the two agree."),
    [1, R`Is the grouping there because of a test, or because of how the data were collected?`],
    tf("If the random intercept's variance is far from zero but its p-value is 0.08, the grouping in the design should be dropped.", false, "Repeated rows are grouped by design, whatever the test says. Keep the structure the data were collected with.")
  ]);

  /* ================= stage 3: time series ================= */
  drill("acf", "Autocorrelation and stationarity", 40, [
    [1, R`The last few values have no partner that many steps later.`],
    function (r) { var n = pick(r, [50, 100, 120]), k = ri(r, 1, 6); return num("A series has " + n + " values. How many pairs go into its lag-" + k + " autocorrelation?", n - k, R`Each value is paired with the one ` + k + " steps later, and the last " + k + " have no partner."); },
    [2, R`Take the square root of the length, then divide 2 by it.`],
    function (r) { var c = pick(r, [[25, 0.4], [100, 0.2], [400, 0.1], [64, 0.25]]); return num(R`For white noise of length ` + c[0] + R`, sample autocorrelations mostly fall within \(\pm 2/\sqrt n\). What is that bound?`, c[1], R`\(2/\sqrt{` + c[0] + "} = 2/" + Math.sqrt(c[0]) + " = " + c[1] + R`\). These are the dashed lines on R's plot.`, 0.003); },
    [2, R`What has to stay the same over time: the values, or the pattern behind them?`],
    mc("What does it mean for a series to be (weakly) stationary?", "Its mean and variance are constant, and autocorrelation depends only on the lag", ["It never changes", "Its values are independent", "It has no noise"], "It can move a lot. What stays fixed is the pattern of the movement."),
    [1, R`Look at how the bars behave: none stand out, they fade slowly, or they come back at a fixed gap?`],
    cases("What does this autocorrelation plot suggest?", [
      ["Every bar after lag 0 is inside the dashed lines.", "White noise", "Nothing left to predict from the past."],
      ["Bars start near 1 and come down very slowly over many lags.", "A trend or a random walk", "Slow decay is the usual sign of a series that is not stationary."],
      ["Monthly data with tall bars at lags 12, 24 and 36.", "A yearly season", "Each month resembles the same month in other years."]
    ], ["A yes/no response"]),
    [1, R`How many observations make up one full cycle?`],
    function (r) { var c = pick(r, [["daily data with a weekly pattern", 7], ["monthly data with a yearly pattern", 12], ["quarterly data with a yearly pattern", 4], ["hourly data with a daily pattern", 24]]); return num("At which lag should the first seasonal spike appear in " + c[0] + "?", c[1], "One full season back."); },
    [2, R`Neighbouring values repeat each other. Does that leave more information or less?`],
    mc("A series has strong positive autocorrelation. Compared with independent data of the same length, its mean is known", "less precisely", ["more precisely", "equally precisely", "exactly"], "Neighbouring values repeat much of the same information, so there are fewer independent facts."),
    [2, R`White noise is the plainest series there is. What stays constant in it?`],
    tf("White noise can have a non-constant variance.", false, "White noise has constant mean, constant variance and no autocorrelation.")
  ]);

  drill("ar", "Autoregression", 50, [
    [1, R`Start at the mean, then add \(\phi\) times today's distance from it.`],
    function (r) { var m = pick(r, [10, 20, 50]), p = pick(r, [0.5, 0.8, 0.2]), d = pick(r, [-10, 10, 20]), e = rd(m + p * d); return num(R`\(y_t - ` + m + " = " + p + "(y_{t-1} - " + m + R`) + e_t\). Today's value is ` + (m + d) + ". What is the forecast for tomorrow?", e, R`\(` + m + " + " + p + R`\cdot (` + d + ") = " + e + R`\). The forecast moves part of the way back to the mean.`, 0.011); },
    [2, R`Each step ahead multiplies the distance from the mean by \(\phi\).`],
    function (r) { var d = pick(r, [8, 16, 40]), h = ri(r, 2, 3), e = 100 + d * Math.pow(0.5, h); return num(R`An AR(1) has mean 100 and \(\phi = 0.5\). Today's value is ` + (100 + d) + ". What is the forecast " + h + " steps ahead?", e, R`The distance from the mean shrinks by \(\phi\) each step: \(100 + ` + d + R`\cdot 0.5^{` + h + "} = " + e + R`\).`, 0.011); },
    [1, R`The autocorrelation at lag \(k\) is \(\phi\) multiplied by itself \(k\) times.`, { max: 1 }],
    function (r) { var p = pick(r, [0.5, 0.8, 0.9, -0.5]), k = ri(r, 2, 3), v = rd(Math.pow(p, k), 3); return num(R`An AR(1) has \(\phi = ` + p + R`\). What is its autocorrelation at lag ` + k + "?", v, R`\(\phi^k = (` + p + ")^" + k + " = " + v + R`\).`, 0.006); },
    [1, R`A stationary AR(1) needs \(\phi\) strictly between \(-1\) and 1.`],
    mc(R`Which value of \(\phi\) gives a stationary AR(1)?`, R`\(\phi = -0.7\)`, [R`\(\phi = 1\)`, R`\(\phi = 1.2\)`, R`\(\phi = -1.5\)`], R`Stationarity needs \(|\phi| \lt 1\). At 1 it is a random walk, and beyond that it explodes.`),
    [3, R`For an AR model, count the lags before the partial autocorrelation cuts off.`],
    mc("The partial autocorrelations are large at lags 1 and 2 and near 0 after that, while the autocorrelations fade gradually. Which model does this suggest?", "AR(2)", ["MA(2)", "White noise", "AR(12)"], "For an AR(p) the partial autocorrelation cuts off after lag p. For an MA(q) it is the plain autocorrelation that cuts off."),
    [3, R`Divide the error variance by \(1 - \phi^2\).`],
    function (r) { var c = pick(r, [[0.5, 3, 4], [0.6, 16, 25], [0.8, 9, 25], [0.5, 6, 8]]); return num(R`An AR(1) has \(\phi = ` + c[0] + R`\) and error variance ` + c[1] + ". What is the variance of the series?", c[2], R`\(\dfrac{\sigma^2}{1 - \phi^2} = \dfrac{` + c[1] + "}{" + rd(1 - c[0] * c[0]) + "} = " + c[2] + R`\).`, 0.011); },
    [2, R`If today is above the mean, where does a negative \(\phi\) put tomorrow?`],
    mc(R`An AR(1) with \(\phi = -0.8\) looks like`, "a zigzag, high then low", ["long smooth swings", "a straight line", "a yearly season"], "A value above the mean tends to be followed by one below it."),
    [2, R`What happens to \(\phi^h\) as \(h\) grows?`],
    tf("Far enough ahead, a stationary AR(1) forecasts its long-run mean.", true, R`\(\phi^h\) goes to 0, so today's value stops mattering.`)
  ]);

  drill("arima", "Differencing and ARIMA", 45, [
    [1, R`A difference is a value minus the one before it. The first difference uses the second value.`],
    function (r) { var s = [ri(r, 5, 15)], i; for (i = 0; i < 4; i++) s.push(s[i] + ri(r, -4, 6)); var k = ri(r, 1, 4); return num("The series is " + s.join(", ") + ". After taking first differences, what is value number " + k + "?", s[k] - s[k - 1], R`\(` + s[k] + " - " + s[k - 1] + " = " + (s[k] - s[k - 1]) + R`\). The differenced series is one value shorter.`); },
    [1, R`Each step is as likely up as down, so what is the best guess?`],
    function (r) { var v = ri(r, 30, 90), h = ri(r, 2, 9); return num("A random walk without drift stands at " + v + ". What is its forecast " + h + " steps ahead?", v, "The steps ahead have mean 0, so the best guess is the last value. Only the uncertainty grows."); },
    [2, R`The steps are independent, so their variances add, one for each step ahead.`],
    function (r) { var s = ri(r, 1, 4), h = ri(r, 3, 9); return num("A random walk's steps have variance " + s + ". What is the variance of its forecast error " + h + " steps ahead?", s * h, R`Independent steps add their variances: \(` + h + R`\cdot ` + s + R`\).`); },
    [1, R`The order is (p, d, q): autoregressive, differences, moving average.`],
    function (r) { var o = [ri(r, 0, 3), ri(r, 1, 2), ri(r, 0, 3)], k = ri(r, 0, 2); return num("In ARIMA(" + o.join(", ") + "), how many " + ["autoregressive terms are there", "times is the series differenced", "moving average terms are there"][k] + "?", o[k], "The order is always (p, d, q): autoregressive terms, differences, moving average terms."); },
    [2, R`An MA(q) remembers exactly q past shocks. Where does the plot cut off?`],
    function (r) { var q = ri(r, 1, 3); return num("The autocorrelations are clear up to lag " + q + " and then cut off to about 0, while the partial autocorrelations fade. Which q would you try in an MA(q)?", q, "An MA(q) remembers exactly q past shocks, so its autocorrelation is 0 beyond lag q."); },
    [2, R`"Moving average" here is about shocks, not values.`],
    mc("An MA(1) model says today's value depends on", "today's shock and yesterday's shock", ["the average of all past values", "yesterday's value only", "a fixed trend"], R`\(y_t = \mu + e_t + \theta e_{t-1}\). An AR(1) uses yesterday's <b>value</b>, which carries every earlier shock with it.`),
    [2, R`Which earlier value should look most like this December?`],
    mc("Monthly sales rise steadily and peak every December. Which differencing removes the yearly pattern?", "Each month minus the same month last year", ["Each month minus the month before", "Each month minus the overall mean", "Each month minus January"], "That is a seasonal difference at lag 12. It also takes out a steady trend."),
    [3, R`Write a random walk as "today = yesterday + shock" and compare it with an AR(1).`],
    tf(R`A random walk is an AR(1) with \(\phi = 1\).`, true, "That is why it is not stationary, and why one difference turns it into white noise.")
  ]);

  drill("tsreg", "Regression with time in it", 45, [
    [2, R`Work out the fraction \((1 - \phi) \div (1 + \phi)\) first, then multiply by the length.`],
    function (r) { var c = pick(r, [[300, 0.5, 100], [900, 0.8, 100], [120, 0.5, 40], [190, 0.9, 10], [150, 0.2, 100]]); return num(R`An AR(1) series has ` + c[0] + R` values and \(\phi = ` + c[1] + R`\). For estimating its mean, about how many independent values is that worth? Use \(n\,\dfrac{1-\phi}{1+\phi}\).`, c[2], R`\(` + c[0] + R`\cdot \dfrac{` + rd(1 - c[1]) + "}{" + (1 + c[1]) + R`} = ` + c[2] + R`\).`, 0.6); },
    [1, R`Put the autocorrelation in: 1 minus it, then double.`],
    function (r) { var c = pick(r, [0, 0.25, 0.5, 0.75]); return num("The residuals have lag-1 autocorrelation " + c + R`. About what is the Durbin–Watson statistic, \(2(1 - r_1)\)?`, 2 * (1 - c), "A value near 2 means no lag-1 autocorrelation, and values well below 2 mean it is positive.", 0.006); },
    [2, R`The residuals repeat each other, so there is less information than the software thinks.`],
    mc("You regress a series on time and the residuals are positively autocorrelated. What is wrong with the usual output?", "The standard errors are too small", ["The slope is always too large", "The residuals do not sum to 0", "Nothing"], "The slope is still a fair estimate. The certainty is overstated."),
    [1, R`The pattern in the errors is real. Which option deals with it instead of hiding it?`],
    mc("Which is a sound response to autocorrelated residuals?", "Model the errors, for example as AR(1)", ["Shuffle the rows", "Remove every second row and ignore it", "Add more decimals"], "In R, <code>gls(y ~ x, correlation = corAR1())</code> from <code>nlme</code>, or <code>arima()</code> with <code>xreg</code>. First check that no trend, season or predictor is missing."),
    [3, R`Two wandering series often drift together for a while, for no reason.`],
    mc("Two unrelated random walks are regressed on each other. What often happens?", R`A high \(R^2\) and a tiny p-value`, ["A slope of exactly 0", "The software refuses", "Residuals that look like white noise"], "This is spurious regression. Wandering series often drift together for a while. Difference them first, then look again."),
    [1, R`In real use you only know the past. Copy that.`],
    mc("How should you test a forecasting model?", "Fit on the earlier part and forecast the later part", ["Pick test rows at random", "Test on the rows used to fit", "Compare the coefficients with 1"], "Random test rows let the model see the future of the values it must predict."),
    [3, R`Two separate questions: is the estimate centred correctly, and is its standard error right?`],
    tf("If the predictors are unrelated to the errors, autocorrelated errors leave the least squares slope unbiased.", true, "The estimate is centred in the right place. It is the standard error, and so every test and interval, that is wrong.")
  ]);

  /* ================= stage 4: spatial models ================= */
  drill("spat", "Neighbours and spatial autocorrelation", 40, [
    [1, R`Is there one value per region, measurements at chosen points of something that is everywhere, or are the locations the data?`],
    cases("Which kind of spatial data is this?", [
      ["Unemployment rate for each county.", "Areal", "One value for each region, with neighbours defined by shared borders."],
      ["Soil lead measured at 80 chosen locations.", "Geostatistical", "A quantity that exists everywhere, measured at some points."],
      ["The locations of every tree in a forest plot.", "Point pattern", "The locations themselves are the data."],
      ["Rainfall at 60 weather stations.", "Geostatistical", "Rain falls everywhere, and the stations sample it."],
      ["The addresses of reported burglaries.", "Point pattern", "The question is where events happen."]
    ]),
    [1, R`Rook neighbours share a side. Queen neighbours share a side or a corner. Sketch the cell.`],
    function (r) { var c = pick(r, [["corner", 2, 3], ["edge (not a corner)", 3, 5], ["interior", 4, 8]]), q = r() < 0.5; return num("On a large square grid, how many " + (q ? "queen" : "rook") + " neighbours does a cell in the " + c[0] + " have?", q ? c[2] : c[1], q ? "Queen neighbours share a side or a corner." : "Rook neighbours share a side."); },
    [1, R`The weights in a row are equal and add to 1.`, { max: 1 }],
    function (r) { var k = pick(r, [2, 4, 5]); return num("A region has " + k + " neighbours and the weights are row-standardised. What weight does each neighbour get?", 1 / k, "The weights in a row add to 1, shared equally.", 0.006); },
    [2, R`With these weights the spatial lag is the average of the neighbours.`],
    function (r) { var a = [ri(r, 2, 9), ri(r, 2, 9), ri(r, 2, 9)], s = a[0] + a[1] + a[2], d = 4 - s % 4, x = d + 4; return num("A region's four neighbours have values " + a.concat(x).join(", ") + ". What is its spatial lag with row-standardised weights?", (s + x) / 4, "The average of the neighbours: " + (s + x) + "/4."); },
    [1, R`Moran's I reads like a correlation between a region and its neighbours.`],
    cases("What does this say about the map?", [
      ["Moran's I is well above 0.", "Neighbours are alike", "High next to high, low next to low."],
      ["Moran's I is well below 0.", "Neighbours are unlike", "A checkerboard pattern."],
      ["Moran's I is about 0 with many regions.", "No spatial pattern", "Values look shuffled over the map."]
    ]),
    [2, R`Nearby residuals repeat each other. What does that do to the certainty?`],
    mc("Regression residuals show strong positive spatial autocorrelation. What follows?", "The standard errors are probably too small", ["The regression is fine", "The response must be a count", "The map is upside down"], "Nearby residuals repeat each other, so there is less information than the row count suggests. Look for a missing predictor with a spatial pattern first."),
    [3, R`The expected value is \(-1/(n - 1)\).`],
    tf("With no spatial autocorrelation, the expected value of Moran's I is exactly 0.", false, R`It is \(-1/(n-1)\), slightly below 0, which is negligible for many regions.`)
  ]);

  drill("vario", "Reading a variogram", 45, [
    [1, R`Square the difference between the two values, then halve it.`],
    function (r) { var a = ri(r, 5, 15), d = pick(r, [2, 4, 6]); return num("Two sites have values " + a + " and " + (a + d) + ". What does this one pair contribute to the semivariance, half the squared difference?", d * d / 2, R`\(\tfrac12(` + d + ")^2 = " + d * d / 2 + R`\).`); },
    [1, R`Picture the curve: it starts at some height, rises, then levels off.`],
    cases("Which part of a variogram is", [
      ["the height at distance almost 0?", "Nugget", "Measurement error, plus variation at distances too small to see."],
      ["the height where it levels off?", "Sill", "The variance of sites that are far apart."],
      ["the distance where it levels off?", "Range", "Beyond it, sites tell you nothing about each other."]
    ], ["Lag"]),
    [2, R`The covariance is the sill minus the semivariance.`],
    function (r) { var s = ri(r, 10, 20), g = ri(r, 2, 9); return num(R`The sill is ` + s + " and the semivariance at some distance is " + g + ". What is the covariance between sites that far apart?", s - g, R`\(C(d) = \text{sill} - \gamma(d) = ` + s + " - " + g + R`\). A low variogram means a high covariance.`); },
    [2, R`You need \(d\) divided by the number in the exponent to equal 3.`],
    function (r) { var p = pick(r, [10, 20, 50, 100]); return num(R`Correlation falls as \(e^{-d/` + p + R`}\) with distance in km. At what distance is it about 0.05? Use \(e^{-3} \approx 0.05\).`, 3 * p, R`Set \(d/` + p + R` = 3\). This is called the practical range.`); },
    [1, R`Flat means that close pairs differ as much as distant ones.`],
    mc("The variogram is flat from the smallest distance on. What does that say?", "No spatial correlation at the distances you measured", ["Very strong spatial correlation", "A trend across the map", "The range is infinite"], "Close pairs differ as much as distant ones."),
    [2, R`Distant sites keep getting more different. What on a map does that?`],
    mc("The variogram keeps rising and never levels off. What is a likely cause?", "A trend across the region that should be modelled first", ["Too little nugget", "No spatial structure", "All values are equal"], "Put the trend in the mean, for example with coordinates or elevation, then look at the variogram of the residuals."),
    [2, R`"Iso" means the same. The same in every what?`],
    tf("Isotropic means the correlation depends on distance but not on direction.", true, "Wind, rivers and slopes often break this, and then the range differs by direction.")
  ]);

  drill("krig", "Kriging and spatial regression", 45, [
    [1, R`Multiply each value by its weight and add.`],
    function (r) { var w = pick(r, [[0.5, 0.3, 0.2], [0.6, 0.3, 0.1], [0.7, 0.2, 0.1], [0.4, 0.4, 0.2]]), z = [10 * ri(r, 1, 5), 10 * ri(r, 1, 5), 10 * ri(r, 1, 5)], e = rd(w[0] * z[0] + w[1] * z[1] + w[2] * z[2]); return num("Three sites have values " + z.join(", ") + " and kriging weights " + w.join(", ") + ". What is the prediction?", e, R`\(` + w.map(function (x, i) { return x + R`\cdot ` + z[i]; }).join(" + ") + " = " + e + R`\).`, 0.011); },
    [1, R`The weights add up to 1.`, { max: 1 }],
    function (r) { var a = pick(r, [0.5, 0.4, 0.6]), b = pick(r, [0.1, 0.2, 0.3]); return num("Ordinary kriging uses three sites. Two of the weights are " + a + " and " + b + ". What is the third?", rd(1 - a - b), "The weights add to 1, which keeps the prediction unbiased when the mean is unknown.", 0.006); },
    [2, R`Two sites side by side tell you almost the same thing twice.`],
    mc("Two sites sit right next to each other, and a third is alone at the same distance on the other side. How does kriging weigh them?", "The pair shares its weight, so the lone site counts for more than either", ["All three equally", "The pair counts double", "The lone site is ignored"], "The pair carries nearly the same information twice. An average by distance alone would miss this."),
    [1, R`Where do you have the least information?`],
    mc("Where is the kriging standard error largest?", "Far from every measured site", ["At the measured sites", "In the exact middle of the map", "Where the values are highest"], "It depends on where you measured, not on the values you found."),
    [2, R`With no nugget the surface has to pass through the data.`],
    tf("With no nugget, kriging at a measured site returns the measured value exactly.", true, "The surface passes through the data. With a nugget it smooths instead."),
    [2, R`Is the data at points or in regions? Do you want a map, or a slope?`],
    cases("Which model suits this problem?", [
      ["Predict soil moisture at unmeasured points from 90 probes.", "Kriging", "Point measurements of a quantity that exists everywhere."],
      ["Relate disease rates in counties to income, with neighbouring counties alike.", "A CAR or SAR model", "Areal data, where the correlation runs through a list of neighbours."],
      ["Relate yield to fertiliser on plots with known coordinates, treating location as a nuisance.", "Regression with spatially correlated errors", "The slope is the interest, and the correlation is there to get its standard error right."]
    ]),
    [3, R`In a dense cluster, how far is a left-out point from its nearest neighbour?`],
    mc("A spatial model is judged by leaving out random single points in a dense cluster. Why does it look too good?", "Each left-out point has a near-copy next to it", ["The points are too far apart", "The nugget is too large", "Random points are always biased"], "Leave out whole blocks of the map to see how it predicts in a new place.")
  ]);

  /* ================= stage 5: choosing ================= */
  var MODELS = ["Linear regression", "Logistic regression", "Poisson or negative binomial regression", "Linear mixed model", "Logistic mixed model", "ARIMA or regression with AR errors", "Spatial model"];
  function pickModel(list) { return cases("Which model would you reach for first?", list, MODELS); }
  drill("choose", "Which model is this?", 35, [
    [1, R`What kind of response is it, and does each person appear once or many times?`],
    pickModel([["One yes/no outcome from each of 900 unrelated people, with three predictors.", "Logistic regression", "Yes/no response, independent rows."], ["Whether each of 400 unrelated applicants was admitted, from their grades.", "Logistic regression", "Yes/no response, one row an applicant."]]),
    [2, R`The response is a number of things that happened. Is there more than one row per unit?`],
    pickModel([["Number of calls to a help desk per shift, with shift length and weekday, one row a shift.", "Poisson or negative binomial regression", "A count, with shift length as an offset."], ["Species counted on each of 70 islands, with the island's area.", "Poisson or negative binomial regression", "A count, with one row an island."]]),
    [1, R`The response is a measurement. Do some rows belong to the same person or school?`],
    pickModel([["Jump height of 30 athletes, measured weekly for 10 weeks.", "Linear mixed model", "Continuous response, repeated within athletes."], ["Exam score of 1,200 pupils in 40 schools.", "Linear mixed model", "Continuous response, pupils grouped in schools."]]),
    [2, R`The response is yes or no. How many rows does each person have?`],
    pickModel([["Hit or miss on 50 shots by each of 25 players.", "Logistic mixed model", "Yes/no response, repeated within players."], ["Whether each daily dose was taken, 60 days for each of 45 patients.", "Logistic mixed model", "Yes/no response, repeated within patients."]]),
    [2, R`It is one long series. What do neighbouring rows share?`],
    pickModel([["One city's monthly electricity use for 12 years, to forecast next year.", "ARIMA or regression with AR errors", "One long series, correlated in time."], ["Weekly sales of one store against its advertising, 200 weeks.", "ARIMA or regression with AR errors", "One long series, with a predictor and correlated errors."]]),
    [1, R`What does each row come with besides its value, and what are nearby rows like?`],
    pickModel([["Nitrate in 150 wells with coordinates, to map the level between them.", "Spatial model", "Nearby wells are alike, and prediction between sites is the goal."], ["Asthma rates in 300 neighbouring districts.", "Spatial model", "Areal data, with neighbours alike."]]),
    [1, R`The response is a measurement and the rows are unrelated. Do you need anything extra?`],
    pickModel([["House price for 500 unrelated sales far apart, with size and age.", "Linear regression", "Continuous response and rows with no known grouping."]]),
    [1, R`Before you pick a model, you need to know what the data are.`],
    mc("What is the first question to ask of a new data set?", "What is one row, and which rows belong together?", ["Which model has the lowest AIC?", "Is the p-value below 0.05?", "Is the response normal?"], "The unit and the grouping decide the structure. The type of response then decides the distribution."),
    [3, R`A fitted model can still miss something. Where would you see it?`],
    mc("You have the grouping and the response type settled. What comes next?", "Fit it, then check residuals for whatever structure is left", ["Report the smallest p-value", "Add every interaction", "Remove the random effects"], "Plot residuals against fitted values, against time, on the map and by group. Each pattern points to a missing piece.")
  ]);
  return D;
})();
if (typeof module !== "undefined") module.exports = { ST_DRILLS: ST_DRILLS };
