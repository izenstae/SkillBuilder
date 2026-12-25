/* ============================================================
   ADVANCED STATISTICAL MODELING (STAT 455): the lessons
   Written from the catalog description (generalized linear models,
   mixed effects, hierarchical models, spatial models, time series),
   before any syllabus. `due` is a suggested pace, two or three
   lessons a week. When the syllabus arrives, move the dates, add
   `classes`, and key each `sec` to the reading.
   Uses the block shorthands of la_course1.js.
   ============================================================ */
(function () {
  var R = String.raw, P = laP, W = laW, Def = laDef, Ex = laEx, Tbl = laTbl, L = {};
  function Code(x, caption) { return { t: "code", x: x, caption: caption }; }
  function add(id, due, sec, title, sub, gist, blocks, key, how) {
    L["st_" + id] = { id: "st_" + id, mode: id, pass: 6, of: 8, due: due, sec: sec, title: title, sub: sub, gist: gist, blocks: blocks.concat([{ t: "key", x: key }, { t: "how", drill: ST_DRILLS[id].name, steps: how }]) };
  }
  /* a small plot. curves: [function, colour, dashed], points: [x, y, colour], x and y ranges, axis names, labels: [x, y, text, colour] */
  function Plot(o) {
    var w = 460, h = 240, p = 34, X = function (x) { return p + (w - p - 14) * (x - o.x[0]) / (o.x[1] - o.x[0]); }, Y = function (y) { return h - p - (h - p - 14) * (y - o.y[0]) / (o.y[1] - o.y[0]); }, s = "";
    s += '<path d="M' + p + ' 14V' + (h - p) + 'H' + (w - 14) + '" fill="none" stroke="var(--ink3)" stroke-width="1.4"/>';
    (o.curves || []).forEach(function (c) { var d = ""; for (var i = 0; i <= 80; i++) { var x = o.x[0] + (o.x[1] - o.x[0]) * i / 80; d += (i ? "L" : "M") + X(x).toFixed(1) + " " + Y(c[0](x)).toFixed(1); } s += '<path d="' + d + '" fill="none" stroke="' + c[1] + '" stroke-width="2.2"' + (c[2] ? ' stroke-dasharray="6 5"' : "") + "/>"; });
    (o.path || []).forEach(function (c) { s += '<path d="' + c[0].map(function (y, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(y).toFixed(1); }).join("") + '" fill="none" stroke="' + c[1] + '" stroke-width="1.8"/>'; });
    (o.points || []).forEach(function (q) { s += '<circle cx="' + X(q[0]).toFixed(1) + '" cy="' + Y(q[1]).toFixed(1) + '" r="3.6" fill="' + q[2] + '"/>'; });
    (o.labels || []).forEach(function (q) { s += '<text x="' + X(q[0]).toFixed(1) + '" y="' + Y(q[1]).toFixed(1) + '" font-size="13" fill="' + (q[3] || "var(--ink2)") + '">' + q[2] + "</text>"; });
    s += '<text x="' + (w - 16) + '" y="' + (h - 12) + '" font-size="12" text-anchor="end" fill="var(--ink2)">' + o.xn + '</text><text x="' + p + '" y="10" font-size="12" fill="var(--ink2)">' + o.yn + "</text>";
    return { t: "fig", svg: '<svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + o.alt + '">' + s + "</svg>", caption: o.caption };
  }
  var BLUE = "var(--blue)", RED = "var(--red)", GREEN = "var(--green)", PURPLE = "var(--purple)";

  /* ================= stage 0 ================= */
  L.st_start = { id: "st_start", mode: "none", due: "2027-01-04", sec: "Catalog description", title: "Start here: the one idea in this course", sub: "And what this path is based on", gist: "Ordinary regression assumes a normal response and independent rows. This course is what you do when either one is false.",
    blocks: [
      P("In STAT 255 a model had two quiet assumptions. The response was roughly normal with constant spread, and every row was a fresh, independent piece of information. Real data break both all the time."),
      Tbl(["What breaks", "Example", "What to use", "Stage"], [
        ["The response is not normal", "yes/no, counts", "Generalized linear models", "1"],
        ["Rows come in groups", "many shots by each player, pupils in schools", "Mixed and hierarchical models", "2"],
        ["Rows are ordered in time", "monthly sales", "Time series models", "3"],
        ["Rows sit on a map", "wells, counties", "Spatial models", "4"]
      ], "Every topic in the catalog description is on this list."),
      P("The last three are one idea. Rows that are close, in a group, in time or in space, resemble each other. So 1,000 rows can hold the information of 100. A model that ignores this gives answers that look far more certain than they are."),
      W("There is no syllabus yet. These lessons are built from the catalog description, which says the topics <b>might</b> include these five. The dates are a suggested pace. When the real order arrives, follow that, and use the lessons as they come up."),
      P("The description says the course uses statistical software but not which. The code here is R, the usual choice for these models. If your class uses something else, the ideas and the output read the same way.")
    ] };

  add("lm", "2027-01-04", "Review of STAT 255", "Regression, read carefully", "Slopes, groups, interactions, assumptions", "Every model in this course has a linear regression inside it. Being quick at reading one pays off in all of them.", [
    Def(R`\[y_i = \beta_0 + \beta_1x_{i1} + \cdots + \beta_px_{ip} + e_i, \qquad e_i \sim N(0, \sigma^2) \text{ independent}\]`, "The first part is the mean. The second part says how rows vary around it. This course changes both."),
    Tbl(["Term", "How to read its coefficient"], [
      ["A number, such as hours", "Change in the predicted response for one more unit, comparing cases with the same values of everything else"],
      ["A 0/1 variable", "Difference between group 1 and group 0"],
      [R`An interaction \(x \cdot d\)`, R`How much the slope of \(x\) differs between the two groups`],
      ["The intercept", "The prediction when every predictor is 0, which may not be a real case"]
    ]),
    Ex("An interaction, by hand", [
      R`\(\hat y = 10 + 3x + 4d + 2xd\), where \(d\) is 0 or 1.`,
      R`Group 0: put \(d = 0\). \(\hat y = 10 + 3x\).`,
      R`Group 1: put \(d = 1\). \(\hat y = 14 + 5x\).`,
      "Two lines, with different heights and different slopes."
    ], "With an interaction in the model, there is no single “effect of x”. It depends on the group."),
    P("Four assumptions, in order of how much trouble they cause: the rows are <b>independent</b>, the mean has the <b>right shape</b>, the <b>spread is constant</b>, and the errors are <b>normal</b>. Normality matters least in a large sample. Independence matters most, and no residual histogram will show you it failed. You learn it from how the data were collected."),
    Code("fit <- lm(score ~ hours * group, data = d)\nsummary(fit)     # coefficients and standard errors\nplot(fit, 1)     # residuals against fitted: look for curves and fans", "hours * group is short for hours + group + hours:group.")
  ], "A coefficient compares cases that differ by one unit in that predictor and share the others. Independence of the rows is the assumption that matters most.", ["Substitute 0 and 1 for a group variable and write out one line for each group.", "For an assumption question, first ask what one row is and which rows are related."]);

  add("lik", "2027-01-06", "Foundations", "Likelihood, deviance and AIC", "How these models are fitted and compared", "Least squares only works for the normal case. Maximum likelihood works for all of them, so it is the engine of the whole course.", [
    P(R`Fix the data and ask: for which parameter value were these data most likely? The <b>likelihood</b> \(L(\theta)\) is the probability of the data, seen as a function of \(\theta\). The value that makes it largest is the <b>maximum likelihood estimate</b>.`),
    Ex("Seven heads in ten tosses", [
      R`\(L(p) = p^7(1-p)^3\).`,
      R`Try some values: \(L(0.5) \approx 0.00098\), \(L(0.7) \approx 0.00222\), \(L(0.9) \approx 0.00048\).`,
      R`The peak is at \(\hat p = 7/10\), as you would guess.`
    ], "The method that gives the obvious answer here also works when nothing is obvious."),
    Plot({ alt: "The likelihood of seven heads in ten tosses peaks at 0.7", x: [0, 1], y: [0, 0.0025], xn: "p", yn: "L(p)", curves: [[function (p) { return Math.pow(p, 7) * Math.pow(1 - p, 3); }, BLUE]], points: [[0.7, 0.00222, RED]], labels: [[0.74, 0.00226, "0.7", RED]], caption: "The likelihood is not a probability distribution for p. Only comparisons between its values matter." }),
    P(R`In practice you use the log, \(\ell = \log L\). It has its peak in the same place, and it turns products into sums. Log-likelihoods are usually negative. Closer to 0 is better.`),
    Def(R`<b>Likelihood ratio test.</b> For a small model inside a large one, \[2(\ell_{\text{large}} - \ell_{\text{small}}) \approx \chi^2 \text{ with } df = \text{number of extra parameters}\]`, "The larger model always fits at least as well. The test asks whether it fits better by more than chance would give."),
    Def(R`\[\text{AIC} = 2k - 2\ell\] with \(k\) the number of parameters. Lower is better.`, "It works for models that are not nested, as long as they describe exactly the same responses."),
    W("<b>Deviance</b> is twice the gap in log-likelihood between a model and one that fits every point perfectly. In a normal regression it is the residual sum of squares, so read it as “how much is left unexplained”.")
  ], R`Maximum likelihood picks the parameter value that makes the data most probable. Compare nested models with \(2(\ell_{\text{large}} - \ell_{\text{small}})\) against \(\chi^2\), and any models of the same responses with \(\text{AIC} = 2k - 2\ell\), lower being better.`, ["Write down the two log-likelihoods, subtract, then double.", "For AIC, count the parameters first, and watch the sign: subtracting a negative adds."]);

  add("dist", "2027-01-08", "Foundations", "Choosing a distribution", "What kind of number is the response?", "Look at what values the response can take. That narrows the choice to one or two distributions.", [
    Tbl(["The response is…", "Start with", "Its variance"], [
      ["yes or no", "Bernoulli", R`\(p(1-p)\)`],
      [R`successes out of \(n\)`, "Binomial", R`\(np(1-p)\)`],
      ["a count with no fixed limit", "Poisson", R`\(\mu\), equal to the mean`],
      ["a count that varies more than that", "Negative binomial", R`\(\mu + \mu^2/\theta\)`],
      ["positive and skewed, like cost or waiting time", "Gamma", R`proportional to \(\mu^2\)`],
      ["continuous and symmetric", "Normal", R`\(\sigma^2\), unrelated to the mean`]
    ]),
    P(R`The last column is the important one. In every row but the last, the variance <b>depends on the mean</b>. That is why such data fan out in an ordinary residual plot, and why a normal model gets the uncertainty wrong even when it gets the mean right.`),
    Ex("Shots and goals", [
      "“Did this shot go in?” One yes/no outcome a row: Bernoulli.",
      "“How many of this player's 80 shots went in?” Successes out of a known number: binomial.",
      "“How many goals were scored in the game?” A count with no fixed number of trials: Poisson."
    ], "The same sport, three distributions. It depends on what one row is."),
    W("Do not pick the distribution from a histogram of the raw response. The choice is about the response <b>given the predictors</b>. Two groups with different means make a two-humped histogram even when each group is perfectly normal.")
  ], "Yes/no: Bernoulli. Successes out of n: binomial. Open-ended count: Poisson, or negative binomial if it varies more. Positive and skewed: gamma. Symmetric: normal.", ["Ask what values are possible: only 0 and 1, whole numbers up to n, whole numbers without limit, or any positive number.", "A count “out of” something is binomial. A count “per” something is Poisson."]);

  /* ================= stage 1 ================= */
  add("glm", "2027-01-11", "Generalized linear models", "The three parts of a GLM", "Distribution, linear predictor, link", "A generalized linear model keeps the regression sum you know and changes what it is attached to.", [
    Def(R`<b>1. Distribution:</b> how \(Y\) varies around its mean \(\mu\). <br><b>2. Linear predictor:</b> \(\eta = \beta_0 + \beta_1x_1 + \cdots\) <br><b>3. Link:</b> a function \(g\) with \(g(\mu) = \eta\).`, "Ordinary regression is the case normal, with g doing nothing."),
    P(R`Why is a link needed? The sum \(\eta\) can be any number, from very negative to very positive. A probability must lie between 0 and 1, and an expected count must be positive. The link stretches the legal range of the mean onto the whole number line, so no value of \(\eta\) can give an impossible prediction.`),
    Tbl(["Response", "Usual link", "Undo it to get the mean", "In R"], [
      ["Normal", R`identity: \(\mu = \eta\)`, R`\(\mu = \eta\)`, "<code>gaussian</code>"],
      ["Yes/no, binomial", R`logit: \(\log\frac{p}{1-p} = \eta\)`, R`\(p = \frac{1}{1 + e^{-\eta}}\)`, "<code>binomial</code>"],
      ["Count", R`log: \(\log\mu = \eta\)`, R`\(\mu = e^{\eta}\)`, "<code>poisson</code>"]
    ]),
    Code("fit <- glm(goals ~ shots, family = poisson, data = d)\npredict(fit)                      # on the link scale: eta\npredict(fit, type = \"response\")   # on the scale of the mean", "Forgetting type = \"response\" is the most common slip with GLMs in R."),
    W(R`A log link is not the same as taking the log of the data. The GLM models \(\log E(Y)\). Regression on \(\log Y\) models \(E(\log Y)\). They are different numbers, and the second fails as soon as one count is 0.`)
  ], R`A GLM has a distribution for the response, a linear predictor \(\eta = \beta_0 + \beta_1x_1 + \cdots\), and a link with \(g(\mu) = \eta\). Coefficients live on the link scale.`, ["Find the link first, then undo it to get back to the mean.", "Logit is undone by the S-curve, log by the exponential."]);

  add("odds", "2027-01-13", "Generalized linear models", "Probability, odds and log odds", "Three ways to write the same thing", "Logistic regression speaks in log odds. Get fluent at moving between the three scales and its output stops being mysterious.", [
    Def(R`\[\text{odds} = \frac{p}{1-p}, \qquad \text{log odds} = \log\frac{p}{1-p}\]`, "Odds of 3 mean “3 to 1”: three successes for every failure."),
    Tbl(["Probability", "Odds", "Log odds"], [
      ["0.1", "1/9, about 0.11", "about −2.2"],
      ["0.25", "1/3", "about −1.1"],
      ["0.5", "1", "0"],
      ["0.75", "3", "about 1.1"],
      ["0.9", "9", "about 2.2"]
    ], "Log odds are symmetric around 0. Swapping success and failure only flips the sign."),
    Ex("An odds ratio from a table", [
      "Treated: 30 recovered, 10 did not. Odds 30/10 = 3.",
      "Control: 15 recovered, 20 did not. Odds 15/20 = 0.75.",
      "Odds ratio: 3 / 0.75 = 4.",
      "Probabilities: 0.75 against about 0.43, a ratio of only 1.75."
    ], "“4 times the odds” is not “4 times as likely”. Newspapers mix these up constantly."),
    P(R`When an outcome is rare, \(1 - p\) is close to 1, so odds and probability are nearly equal, and so are the two ratios. When it is common, the odds ratio is always further from 1 than the probability ratio.`)
  ], R`\(\text{odds} = p/(1-p)\) and \(p = \text{odds}/(1 + \text{odds})\). Log odds of 0 mean \(p = 0.5\). An odds ratio is not a ratio of probabilities.`, ["For odds to probability, think “3 to 1 is 3 out of 4”.", "Cross-multiply a 2-by-2 table: ad over bc."]);

  add("logistic", "2027-01-15", "Generalized linear models", "Logistic regression", "Modelling yes or no", "The log odds are a straight line. So the probability is an S-curve, and each coefficient multiplies the odds.", [
    Def(R`\[\log\frac{p_i}{1 - p_i} = \beta_0 + \beta_1x_i \quad\Longleftrightarrow\quad p_i = \frac{1}{1 + e^{-(\beta_0 + \beta_1x_i)}}\]`),
    Plot({ alt: "An S-shaped logistic curve from 0 to 1", x: [-5, 5], y: [0, 1], xn: "linear predictor", yn: "probability", curves: [[function (x) { return 1 / (1 + Math.exp(-x)); }, BLUE], [function () { return 0.5; }, "var(--rule)", 1]], points: [[0, 0.5, RED], [1, 0.731, RED], [2, 0.881, RED], [-1, 0.269, RED], [-2, 0.119, RED]], labels: [[1.2, 0.69, "0.73", RED], [2.2, 0.83, "0.88", RED]], caption: "Steep in the middle, flat at the ends. The same step in log odds moves the probability a lot near 0.5 and barely at all near 1." }),
    Ex("Reading a fit", [
      R`Pass or fail on hours studied: \(\text{logit}(\hat p) = -3 + 0.7\,\text{hours}\).`,
      R`One more hour adds 0.7 to the log odds. It multiplies the odds by \(e^{0.7} \approx 2\).`,
      R`Three more hours multiply the odds by \(2^3 = 8\), not by 6.`,
      R`At 5 hours the log odds are \(-3 + 3.5 = 0.5\), so \(\hat p = 1/(1 + e^{-0.5}) \approx 0.62\).`
    ], "Effects add in log odds and multiply in odds. In probability they do neither."),
    P(R`<b>Divide by 4.</b> The curve is steepest at \(p = 0.5\), where its slope is \(\beta_1/4\). So \(\beta_1 = 0.7\) means at most about 17 or 18 percentage points for one more hour. This is a quick way to turn a coefficient into something you can picture.`),
    Code("fit <- glm(pass ~ hours, family = binomial, data = d)\nexp(coef(fit))       # odds ratios\nexp(confint(fit))    # their 95% intervals: does each one include 1?"),
    W("If one predictor splits the yes and no cases perfectly, the estimate runs off to infinity. R warns about fitted probabilities of 0 or 1, and the standard errors are enormous. The coefficient is not huge evidence. It has no finite estimate.")
  ], R`One more unit of \(x\) multiplies the odds by \(e^{\beta_1}\). \(k\) units multiply them by \(e^{k\beta_1}\). The largest change in probability per unit is about \(\beta_1/4\).`, ["Compute the log odds first, then turn them into a probability.", "Anchor points: log odds 0, 1, 2 give 0.50, 0.73, 0.88. Flip them for negatives."]);

  add("pois", "2027-01-20", "Generalized linear models", "Poisson regression and rates", "Counts, ratios and exposure", "The log of the expected count is a straight line. Each coefficient multiplies the count, and an offset turns counts into rates.", [
    Def(R`\[Y_i \sim \text{Poisson}(\mu_i), \qquad \log\mu_i = \beta_0 + \beta_1x_i\] so \(\mu_i = e^{\beta_0}\,(e^{\beta_1})^{x_i}\).`, R`\(e^{\beta_1}\) is the <b>rate ratio</b>: 1.25 means 25% more for each extra unit, 0.8 means 20% fewer.`),
    P("Counts are only comparable when the chance to collect them was equal. Ten accidents in a year and four in a month are not “more” and “fewer” in any useful sense. What you want to model is the <b>rate</b>, count divided by exposure."),
    Ex("Where the offset comes from", [
      R`Model the rate: \(\log(\mu/t) = \beta_0 + \beta_1x\), with \(t\) the exposure.`,
      R`Split the log: \(\log\mu - \log t = \beta_0 + \beta_1x\).`,
      R`Move it over: \(\log\mu = \log t + \beta_0 + \beta_1x\).`,
      R`So \(\log t\) enters as a term whose coefficient is fixed at 1. That is an <b>offset</b>.`
    ], "Doubling the exposure doubles the expected count, which is exactly what you would want."),
    Code("glm(goals ~ position + offset(log(minutes)), family = poisson, data = d)", "Always the log of the exposure, because the model lives on the log scale."),
    W("A coefficient of 0 does not mean an expected count of 0. It means a rate ratio of 1: no difference.")
  ], R`One more unit of \(x\) multiplies the expected count by \(e^{\beta_1}\). For unequal exposure, add <code>offset(log(exposure))</code> and you are modelling a rate.`, ["Turn a rate ratio into a percent by comparing it with 1.", "Rate times exposure gives a count. Count over exposure gives a rate."]);

  add("over", "2027-01-22", "Generalized linear models", "Overdispersion", "When counts vary more than the model allows", "A Poisson has one number for both its mean and its variance. Real counts are rarely that tidy, and the price of ignoring it is false certainty.", [
    P(R`Two teams average 3 goals. One scores 3, 2, 4, 3. The other scores 0, 8, 1, 3. The means match, but the second varies far more than a Poisson with mean 3 would. That is <b>overdispersion</b>, and it is the normal state of real count data.`),
    Def(R`<b>Check:</b> \[\hat\phi = \frac{\text{Pearson } X^2}{\text{residual df}}\] About 1 is fine. Well above 1 is overdispersion.`, "Pearson X² adds up the squared residuals, each divided by the variance the model expects."),
    P(R`What goes wrong: the estimated means are still reasonable, but the standard errors are too small by a factor of about \(\sqrt{\hat\phi}\). With \(\hat\phi = 4\) they are half of what they should be, and chance patterns start to look significant.`),
    Tbl(["Look for, in this order", "Then do"], [
      ["A missing predictor, or a missing offset", "Add it"],
      ["Several rows from the same person or place", "A mixed model (stage 2)"],
      ["Variation that is simply larger", R`Negative binomial, with variance \(\mu + \mu^2/\theta\), or quasi-Poisson, which multiplies standard errors by \(\sqrt{\hat\phi}\)`],
      ["Far too many zeros, for a reason you can name", "A zero-inflated model"]
    ]),
    Code("library(MASS)\nfit <- glm(y ~ x, family = poisson, data = d)\nsum(residuals(fit, type = \"pearson\")^2) / df.residual(fit)   # the dispersion\nfit2 <- glm.nb(y ~ x, data = d)                              # negative binomial"),
    W("The check needs counts, or successes out of several trials. For single yes/no outcomes the variance is fixed by the mean, so there is nothing to detect.")
  ], R`Overdispersion: \(X^2/df\) well above 1. The estimates survive, but the standard errors are too small by \(\sqrt{\hat\phi}\). Look for something missing first, then use a negative binomial or quasi-Poisson.`, ["Divide the Pearson statistic by the residual degrees of freedom.", "Standard errors scale with the square root of the dispersion."]);

  add("compare", "2027-01-25", "Generalized linear models", "Comparing models honestly", "Deviance tests, AIC and what a p-value cannot say", "More parameters always fit better. The question is whether they fit better enough, and whether you chose them before or after looking.", [
    Ex("A drop-in-deviance test", [
      "Model A: residual deviance 142 on 96 df. Model B adds two terms: 131 on 94 df.",
      R`Drop in deviance: \(142 - 131 = 11\), for 2 extra parameters.`,
      R`The 5% cutoff for \(\chi^2\) with 2 df is 5.99, and \(11 \gt 5.99\).`,
      "The two terms together improve the fit by more than chance would."
    ], "Cutoffs worth knowing: 3.84 for 1 df, 5.99 for 2, 7.81 for 3."),
    Code("anova(fitA, fitB, test = \"Chisq\")   # nested models\nAIC(fitA, fitB)                     # nested or not, on the same rows"),
    Tbl(["Use", "When", "It answers"], [
      ["Likelihood ratio test", "One model is inside the other", "Is there evidence for the extra terms?"],
      ["AIC", "Any models of the same responses", "Which should predict new data better?"],
      ["Held-out data", "You have enough of it", "Which did predict new data better?"]
    ]),
    P("<b>Nested</b> means you can turn the large model into the small one by setting coefficients to 0. Swapping one predictor for another is not nesting."),
    W("A large p-value is not proof of no effect. It says these data do not show one. Read the interval: if it still contains effects you would care about, the data have not settled the question."),
    P("Trying forty predictors and keeping the significant ones will give you about two by luck alone. Then the p-values in the final table are no longer honest. Decide the main comparison before you look, and say what else you tried.")
  ], R`For nested models, compare the drop in deviance with \(\chi^2\) on the number of added parameters: 3.84, 5.99, 7.81 for 1, 2, 3. For others on the same data, compare AIC. No evidence of an effect is not evidence of no effect.`, ["Check nesting first: can setting coefficients to 0 turn one model into the other?", "Count the added parameters, then compare with the matching cutoff."]);

  /* ================= stage 2 ================= */
  add("groups", "2027-01-27", "Mixed effects", "Why groups matter", "Correlated rows and the information they hide", "A thousand rows from ten people are not a thousand people. This lesson measures how much less they are worth.", [
    P("Measure one person's reaction time 100 times and you learn a great deal about that person and very little about people. If you put 100 rows from each of ten people into a regression, it thinks it has 1,000 independent facts. For questions about people in general it has something closer to ten."),
    Def(R`<b>Intraclass correlation.</b> \[\rho = \frac{\sigma_b^2}{\sigma_b^2 + \sigma^2}\] with \(\sigma_b^2\) the variance between groups and \(\sigma^2\) within them.`, "It is the share of all variation that lies between groups. It is also the correlation between two rows from the same group."),
    Def(R`<b>Design effect.</b> With \(m\) rows in each group, \[1 + (m - 1)\rho\] Divide the number of rows by it to get the effective sample size for a mean.`),
    Ex("A small correlation, a large effect", [
      R`Forty classrooms of 21 pupils: 840 rows, with \(\rho = 0.1\).`,
      R`Design effect: \(1 + 20 \cdot 0.1 = 3\).`,
      R`Effective sample size: \(840/3 = 280\).`,
      R`The honest standard error is \(\sqrt 3 \approx 1.7\) times the one ordinary regression prints.`
    ], "An intraclass correlation of 0.1 sounds harmless. With groups of 21 it costs two thirds of the data."),
    W("Ask what was <b>assigned</b>. If a program was given to schools, the evidence about it comes from the number of schools, however many pupils were tested. Counting pupils is called pseudoreplication, and it is one of the most common mistakes in published research.")
  ], R`\(\rho = \sigma_b^2/(\sigma_b^2 + \sigma^2)\). The design effect is \(1 + (m-1)\rho\), and the effective sample size is \(n\) divided by it. Ignoring groups makes standard errors for group-level predictors too small.`, ["Put the between-group variance on top.", "For “how many units”, count what the treatment was assigned to."]);

  add("ri", "2027-01-29", "Mixed effects", "Random intercepts", "One line per group, all parallel", "Give each group its own starting height, and describe the heights with a single number: how much they vary.", [
    Def(R`\[y_{ij} = \beta_0 + b_j + \beta_1x_{ij} + e_{ij}, \qquad b_j \sim N(0, \sigma_b^2), \quad e_{ij} \sim N(0, \sigma^2)\]`, R`Row \(i\) in group \(j\). \(\beta_0\) and \(\beta_1\) are <b>fixed effects</b>, the same for everyone. \(b_j\) is a <b>random effect</b>, group \(j\)'s own shift. A model with both is called <b>mixed</b>.`),
    Plot({ alt: "Three parallel lines around an average line", x: [0, 10], y: [0, 12], xn: "x", yn: "y", curves: [[function (x) { return 3 + 0.5 * x; }, "var(--ink)", 1], [function (x) { return 6 + 0.5 * x; }, BLUE], [function (x) { return 3.8 + 0.5 * x; }, GREEN], [function (x) { return 1 + 0.5 * x; }, RED]], labels: [[8, 11, "group 1", BLUE], [8, 8.6, "group 2", GREEN], [8, 4.2, "group 3", RED]], caption: "Dashed: the average line. Each group is shifted up or down by its own amount, and all share one slope." }),
    P(R`Why not simply add a dummy variable for each group? You can, but with 45 groups that spends 44 parameters, says nothing about a new group, and leaves no room for predictors that only vary between groups. The random intercept spends <b>one</b> parameter, \(\sigma_b^2\), and learns what groups in general are like.`),
    Code("library(lme4)\nfit <- lmer(y ~ x + (1 | player), data = d)\nsummary(fit)   # fixed effects, plus the two variances\nranef(fit)     # each player's estimated shift", "Read (1 | player) as “an intercept, varying by player”."),
    Tbl(["Treat it as random when…", "Treat it as fixed when…"], [
      ["the groups are a sample from many", "these exact levels are the question"],
      ["there are at least five or six of them", "there are only two or three"],
      ["you care about how much groups vary", "you care about how A differs from B"]
    ]),
    W("The shared variance is what makes rows in a group correlated. Two rows from one player share the same \\(b_j\\), and their correlation is the intraclass correlation from the last lesson.")
  ], R`\(y_{ij} = \beta_0 + b_j + \beta_1x_{ij} + e_{ij}\) with \(b_j \sim N(0, \sigma_b^2)\). Parallel lines, one extra variance, written <code>(1 | group)</code> in R.`, ["A group's prediction is the average line plus its own shift.", "Count one variance for the random intercept, however many groups there are."]);

  add("rs", "2027-02-01", "Mixed effects", "Random slopes", "When the effect itself differs", "Some people improve quickly and some slowly. A random slope lets the effect vary by group and estimates by how much.", [
    Def(R`\[y_{ij} = (\beta_0 + b_{0j}) + (\beta_1 + b_{1j})x_{ij} + e_{ij}\]`, R`\(\beta_1\) is the average slope. \(b_{1j}\) is how far group \(j\)'s slope is from it.`),
    Plot({ alt: "Three lines with different slopes", x: [0, 10], y: [0, 12], xn: "weeks", yn: "score", curves: [[function (x) { return 3 + 0.55 * x; }, "var(--ink)", 1], [function (x) { return 5 + 0.2 * x; }, BLUE], [function (x) { return 3 + 0.5 * x; }, GREEN], [function (x) { return 1 + 0.95 * x; }, RED]], caption: "Here the group that starts highest climbs slowest: a negative correlation between intercepts and slopes." }),
    P("The random part now has three numbers: how much intercepts vary, how much slopes vary, and how the two are correlated. A negative correlation says that groups starting high tend to gain less."),
    Ex("How different are the groups?", [
      "The average slope is 5 points a week. Slopes have standard deviation 2.",
      R`About 95% of groups have a slope between \(5 - 2\cdot2 = 1\) and \(5 + 2\cdot2 = 9\).`,
      "So nearly everyone improves, but some nine times as fast as others."
    ], "This range describes groups. It is not the confidence interval for the average slope, which is usually much narrower."),
    Code("lmer(score ~ week + (1 + week | subject), data = d)    # correlated intercept and slope\nlmer(score ~ week + (1 + week || subject), data = d)   # the same, without the correlation"),
    W("If the effect of interest varies within subjects, include its random slope. Leaving it out treats real differences between people as noise and makes the average effect look more certain than it is. If R answers “singular fit”, the data cannot support all three numbers, and dropping the correlation is the usual first step.")
  ], R`Group \(j\)'s slope is \(\beta_1 + b_{1j}\). Write <code>(1 + x | group)</code>. The random part has two variances and a correlation, and about 95% of slopes lie within two standard deviations of the average.`, ["Add the group's deviation to the average slope.", "For a range of groups use the standard deviation of the slopes, not the standard error."]);

  add("shrink", "2027-02-03", "Mixed effects", "Partial pooling", "Why small groups lean on the rest", "A mixed model does not take a small group's average at face value. It moves it toward the overall mean, by exactly as much as the evidence is thin.", [
    Tbl(["Approach", "What it does", "What goes wrong"], [
      ["Complete pooling", "One estimate for everybody", "Real differences vanish"],
      ["No pooling", "Each group on its own", "Tiny groups give wild estimates"],
      ["Partial pooling", "A compromise, set by the data", "A little bias, much less noise"]
    ]),
    Def(R`For a group with \(n\) rows and mean \(\bar y_j\), \[\hat\mu_j = w\,\bar y_j + (1 - w)\,\hat\mu, \qquad w = \frac{n}{n + \sigma^2/\sigma_b^2}\]`, R`\(w\) is how far the model trusts the group's own data. More rows, or groups that truly differ a lot, push it toward 1.`),
    Ex("A hot start", [
      R`The league average is 50. A player averages 70 over 4 games. Within-player variance is 4 times the between-player variance.`,
      R`\(w = 4/(4 + 4) = 0.5\).`,
      R`Estimate: \(0.5\cdot70 + 0.5\cdot50 = 60\).`,
      R`After 36 games at the same average, \(w = 36/40 = 0.9\), and the estimate is 68.`
    ], "The player has not changed. The evidence has."),
    P("This is also called <b>shrinkage</b>, or <b>borrowing strength</b>. The rankings at both ends of any league table are full of small groups, because small samples produce extreme averages. Partial pooling is the cure."),
    W(R`If the model estimates \(\sigma_b^2\) as 0, every group collapses onto the overall mean. If \(\sigma_b^2\) is huge, nobody is pooled. The data decide where between the two you land.`)
  ], R`Each group's estimate is \(w\) times its own mean plus \(1 - w\) times the overall mean, with \(w = n/(n + \sigma^2/\sigma_b^2)\). Small groups shrink the most.`, ["Compute the ratio of the variances first, within over between.", "Check your answer lies between the group's mean and the overall mean."]);

  add("nested", "2027-02-05", "Hierarchical models", "Levels, nested and crossed", "Pupils in classes in schools", "Groups can sit inside groups, or cut across each other. Getting this right is mostly a matter of drawing the design before writing any code.", [
    Def("<b>Nested:</b> each lower unit belongs to exactly one higher unit. Pupils in classes, classes in schools.<br><b>Crossed:</b> units of one kind meet units of the other. Every student answers every item.", "Test: can one unit appear with several of the other? If yes, they are crossed."),
    Ex("Three levels, written out", [
      R`Pupil \(i\) in class \(j\) in school \(k\): \[y_{ijk} = \beta_0 + s_k + c_{jk} + e_{ijk}\]`,
      R`Suppose the variances are 1 between schools, 3 between classes, and 6 between pupils.`,
      R`Total: 10. So 10% of the variation is between schools, 30% between classes in a school, and 60% between pupils in a class.`
    ], "Here, which class a pupil is in matters more than which school."),
    P("A <b>hierarchical</b> (or <b>multilevel</b>) model is this same mixed model, seen from the levels. Every predictor lives at one level. A pupil's age is level 1, a teacher's experience is level 2, a school's budget is level 3. The number of units at that level is what you have to learn from."),
    Code("lmer(score ~ 1 + (1 | school/class), data = d)            # nested\nlmer(score ~ 1 + (1 | student) + (1 | item), data = d)     # crossed", "school/class expands to (1 | school) + (1 | school:class)."),
    W("If every school numbers its classes 1, 2, 3, then <code>(1 | class)</code> merges class 1 of every school into one. Use the slash, or give every class a unique name."),
    P("One predictor can mean two things. Within a school, richer pupils may score higher. Between schools, richer schools may score higher by a different amount. Include the school average and the pupil's distance from it, and each gets its own slope.")
  ], "Nested: each lower unit has one parent, <code>(1 | school/class)</code>. Crossed: units meet several of the other kind, <code>(1 | student) + (1 | item)</code>. Each predictor has a level, and the number of units there is your sample size for it.", ["Ask whether one unit can appear with several of the other.", "For a variance share, add all the variances first."]);

  add("infer", "2027-02-10", "Hierarchical models", "Testing mixed models, and GLMMs", "REML, boundaries, and non-normal responses", "Mixed models bring a few traps to testing. Then they combine with everything from stage 1.", [
    Tbl(["You are comparing…", "Fit with", "Why"], [
      ["different fixed effects", "ML", "REML likelihoods are not comparable across different fixed effects"],
      ["different random effects, same fixed effects", "REML or ML", "the fixed part is the same"],
      ["nothing, only reporting the final model", "REML", "ML makes variances too small in small samples"]
    ], "REML is restricted maximum likelihood. It corrects variances the way dividing by n − 1 does."),
    P(R`<b>Testing a variance.</b> The null hypothesis \(\sigma_b^2 = 0\) sits on the edge of what is possible, because a variance cannot be negative. The usual \(\chi^2\) p-value is then too large. For one variance, halve it.`),
    P("<b>Testing a slope.</b> <code>lmer</code> prints t values without p-values on purpose, since the right degrees of freedom are not obvious. With many groups, beyond 2 in size is a fair guide. The <code>lmerTest</code> package adds an approximation."),
    Def(R`<b>Generalized linear mixed model (GLMM).</b> A GLM with random effects in its linear predictor: \[\text{logit}(p_{ij}) = \beta_0 + b_j + \beta_1x_{ij}\]`, "Yes/no or count responses, with grouped rows."),
    Code("glmer(hit ~ distance + (1 | player), family = binomial, data = d)\nglmer(count ~ dose + (1 | patient), family = poisson, data = d)"),
    W("In a logistic GLMM, an odds ratio compares <b>the same person</b> with and without the change. The population-average odds ratio is closer to 1, because averaging many S-curves flattens them. In a linear mixed model the two agree, so this is new."),
    P("Keep the grouping that the design created, even if its variance is not significant. How the data were collected is a fact, not a hypothesis.")
  ], "Compare fixed effects with ML and report with REML. A test that a variance is 0 gives a p-value that is too large. A GLMM is a GLM with random effects, and its logistic odds ratios are for the same person.", ["First ask which part differs, the fixed or the random.", "For a GLMM: the response picks the family, the repeated rows pick the random effect."]);

  /* ================= stage 3 ================= */
  add("acf", "2027-02-15", "Time series", "Autocorrelation and stationarity", "How much the past says about now", "In a time series the rows have an order, and neighbours resemble each other. The autocorrelation function draws that resemblance.", [
    Def(R`<b>Autocorrelation at lag \(k\)</b>, \(\rho_k\): the correlation between \(y_t\) and \(y_{t-k}\).`, "Slide a copy of the series k steps along and correlate it with the original. The ACF plots this for every lag."),
    Def(R`<b>Stationary</b>: the mean is constant, the variance is constant, and \(\rho_k\) depends on the lag \(k\) only, not on when you look.`, "The series may swing wildly. What must not change is the pattern of its swings."),
    Tbl(["What the ACF looks like", "What it suggests"], [
      [R`Everything inside \(\pm 2/\sqrt n\)`, "White noise: nothing left to predict"],
      ["A slow, steady descent from near 1", "A trend or a random walk: not stationary"],
      ["Spikes at 12, 24, 36 in monthly data", "A yearly season"],
      ["A quick fade over a few lags", "Autoregression (next lesson)"],
      ["One or two spikes, then nothing", "A moving average"]
    ]),
    Ex("Reading the dashed lines", [
      R`With \(n = 100\), the bounds are \(\pm 2/\sqrt{100} = \pm 0.2\).`,
      "White noise still puts about 1 lag in 20 outside them.",
      "So one small spike at lag 17 means nothing. A large one at lag 1 or 12 does."
    ], "Look at the pattern, and at lags that have a reason."),
    Code("y <- ts(d$sales, frequency = 12, start = c(2015, 1))\nplot(y)     # always first\nacf(y)\npacf(y)"),
    P("Positive autocorrelation means each new value partly repeats the last. As with groups, a long series can hold much less information than its length suggests.")
  ], R`\(\rho_k\) is the correlation between a series and itself \(k\) steps earlier. White noise stays within \(\pm 2/\sqrt n\). A slow decay means the series is not stationary, and spikes at the season's lag mean a season.`, ["Bounds: take the square root of n, then divide 2 by it.", "Slow decay, sudden cut-off, or seasonal spikes: name the shape first."]);

  add("ar", "2027-02-17", "Time series", "Autoregression", "Today is a fraction of yesterday", "The simplest useful time series model regresses the series on its own past. Its forecasts drift back to the mean.", [
    Def(R`<b>AR(1):</b> \[y_t - \mu = \phi(y_{t-1} - \mu) + e_t\] with \(e_t\) white noise and \(|\phi| \lt 1\).`, R`\(\phi\) is the share of yesterday's distance from the mean that survives to today.`),
    { t: "fig", svg: null },
    Ex("Forecasting", [
      R`\(\mu = 50\), \(\phi = 0.8\), and today is 70, which is 20 above the mean.`,
      R`Tomorrow: \(50 + 0.8\cdot20 = 66\).`,
      R`The day after: \(50 + 0.8^2\cdot20 = 62.8\).`,
      R`In general, \(h\) steps ahead: \(\mu + \phi^h(y_t - \mu)\). Far ahead, it is just \(\mu\).`
    ], "The model never predicts another surprise. It predicts that the last one fades."),
    Tbl(["Fact about AR(1)", "Formula"], [
      ["Autocorrelation at lag k", R`\(\phi^k\)`],
      ["Variance of the series", R`\(\sigma^2/(1 - \phi^2)\)`],
      ["Stationary when", R`\(|\phi| \lt 1\)`]
    ]),
    P(R`An <b>AR(p)</b> uses the last \(p\) values. To choose \(p\), look at the <b>partial</b> autocorrelation, which is the correlation at lag \(k\) after the shorter lags have had their say. For an AR(p) it cuts off after lag \(p\).`),
    Code("fit <- arima(y, order = c(1, 0, 0))\npredict(fit, n.ahead = 6)   # forecasts and their standard errors"),
    W(R`R's <code>arima()</code> labels the <b>mean</b> \(\mu\) as “intercept”. It is not the \(c\) in \(y_t = c + \phi y_{t-1} + e_t\), which equals \(\mu(1 - \phi)\).`)
  ], R`AR(1): \(y_t - \mu = \phi(y_{t-1} - \mu) + e_t\). The forecast \(h\) steps ahead is \(\mu + \phi^h(y_t - \mu)\), the autocorrelation is \(\phi^k\), and it is stationary when \(|\phi| \lt 1\).`, ["Work with the distance from the mean, shrink it, then add the mean back.", "PACF cuts off: AR. ACF cuts off: MA."]);

  add("arima", "2027-02-19", "Time series", "Differencing and ARIMA", "Making a series stationary, then modelling it", "Many series wander or climb. Model the changes instead of the values, and the tools of the last lesson work again.", [
    Def(R`<b>Random walk:</b> \(y_t = y_{t-1} + e_t\). An AR(1) with \(\phi = 1\).`, "It has no mean to return to. Its best forecast is wherever it is now, with uncertainty that grows without limit."),
    Ex("Differencing", [
      "Series: 10, 13, 12, 17.",
      R`First differences: \(13 - 10 = 3\), \(12 - 13 = -1\), \(17 - 12 = 5\).`,
      R`For a random walk these are just the \(e_t\): white noise.`,
      "A straight-line trend also disappears, leaving a constant."
    ], "One difference is usually enough. For a season, subtract the value one season back: lag 12 for monthly data."),
    Def(R`<b>MA(1):</b> \(y_t = \mu + e_t + \theta e_{t-1}\).`, "Today carries today's shock and part of yesterday's. Older shocks are forgotten completely, so the ACF is 0 beyond lag 1."),
    Tbl(["ARIMA(p, d, q)", "Counts"], [
      ["p", "autoregressive terms: how many past values"],
      ["d", "how many times the series is differenced"],
      ["q", "moving average terms: how many past shocks"]
    ], "ARIMA(0, 1, 0) is a random walk. ARIMA(1, 0, 0) is an AR(1)."),
    Ex("A routine that works", [
      "Plot the series. If the spread grows with the level, take logs.",
      "Difference until the ACF fades quickly, seasonally first if there is a season.",
      "Choose p and q from the PACF and ACF, or compare a few by AIC.",
      "Check that the residuals look like white noise.",
      "Forecast, and show the intervals."
    ]),
    Code("fit <- arima(y, order = c(1, 1, 0))\ntsdiag(fit)               # are the residuals white noise?\npredict(fit, n.ahead = 12)"),
    W("AIC cannot compare models with different numbers of differences, because they are fitted to different responses. Choose d first, by looking.")
  ], "Difference until the series is stationary, then fit AR and MA terms. ARIMA(p, d, q): p past values, d differences, q past shocks. A random walk's forecast is its last value, and the variance of the error grows with each step.", ["Each difference is a value minus the one before it.", "Order p, d, q: past values, differences, past shocks."]);

  add("tsreg", "2027-02-22", "Time series", "Regression with time in it", "Correlated errors, spurious fits, fair tests", "You often want to explain a series with predictors, not only forecast it. The regression is familiar. The standard errors are the trap.", [
    P("Regress monthly sales on advertising and look at the residuals in time order. If a high one tends to follow a high one, the errors are autocorrelated. The slope is still centred in the right place, provided the predictor is unrelated to the errors. Its standard error is too small."),
    Def(R`For the mean of an AR(1) series, \(n\) values are worth about \[n\,\frac{1 - \phi}{1 + \phi}\] independent ones.`, R`With \(\phi = 0.5\) you keep a third. With \(\phi = 0.9\), about a twentieth.`),
    Def(R`<b>Durbin–Watson</b> \(\approx 2(1 - r_1)\), with \(r_1\) the lag-1 autocorrelation of the residuals.`, "About 2 is good. Well below 2 means positive autocorrelation."),
    Code("library(nlme)\nfit <- gls(sales ~ ads + month, data = d, correlation = corAR1())\nsummary(fit)   # honest standard errors, and an estimate of phi", "Before this, check whether a trend or season is simply missing from the mean."),
    W(R`<b>Spurious regression.</b> Regress one random walk on another that has nothing to do with it, and you will often see a high \(R^2\) and a tiny p-value. Two wandering series share stretches of rising and falling by luck. If both series wander, difference them and look again.`),
    Ex("A fair test of a forecast", [
      "Fit on the years up to 2023.",
      "Forecast 2024 without looking at it.",
      "Compare the errors with those of a simple rule, such as “same as last year”.",
      "If the simple rule wins, use the simple rule."
    ], "Never hold out random rows from a time series. The model would see both neighbours of every value it has to guess.")
  ], R`Autocorrelated errors leave the slope unbiased and make its standard error too small. Model them, for example with <code>corAR1()</code>. Two unrelated random walks can look strongly related, and forecasts must be tested on later data.`, [R`For the effective size, compute \((1-\phi)/(1+\phi)\) first.`, "If both series wander, suspect a spurious fit."]);

  /* ================= stage 4 ================= */
  add("spat", "2027-02-26", "Spatial models", "Neighbours on a map", "Kinds of spatial data, and Moran's I", "Everything from time series returns with two changes: there are two dimensions, and no direction called “past”.", [
    Tbl(["Kind of data", "What you have", "Example", "Typical question"], [
      ["Areal", "one value for each region", "county unemployment", "Are neighbouring regions alike?"],
      ["Geostatistical", "a quantity that exists everywhere, measured at some sites", "rainfall at stations", "What is it between the sites?"],
      ["Point pattern", "the locations themselves", "trees in a forest", "Do they cluster?"]
    ]),
    P(R`For areal data you first say who is whose neighbour. On a grid, <b>rook</b> neighbours share a side, up to 4 of them, and <b>queen</b> neighbours share a side or a corner, up to 8. Weights \(w_{ij}\) record this. <b>Row-standardised</b> weights add to 1 for each region, so its <b>spatial lag</b> is the average of its neighbours.`),
    Def(R`<b>Moran's I</b> \[I = \frac{n}{\sum_{i,j} w_{ij}} \cdot \frac{\sum_{i,j} w_{ij}(y_i - \bar y)(y_j - \bar y)}{\sum_i (y_i - \bar y)^2}\]`, R`It asks whether neighbours are on the same side of the mean. Above 0: alike. Below 0: a checkerboard. With no pattern, its expected value is \(-1/(n-1)\), just under 0.`),
    Ex("A spatial lag", [
      "A region has four neighbours, with values 4, 6, 7 and 3.",
      R`Each weight is \(1/4\).`,
      R`Its spatial lag is \((4 + 6 + 7 + 3)/4 = 5\).`
    ], "Plot every region's value against its spatial lag. With row-standardised weights, the slope of that plot is Moran's I."),
    Code("library(spdep)\nnb <- poly2nb(map)           # who borders whom\nw  <- nb2listw(nb)           # row-standardised weights\nmoran.test(map$rate, w)"),
    W("Spatial patterns in a response are often explained by a predictor that has a pattern of its own, such as income or altitude. Test the <b>residuals</b> of a sensible regression before reaching for a spatial model.")
  ], "Areal, geostatistical and point pattern data ask different questions. Moran's I above 0 means neighbours are alike. The spatial lag, with row-standardised weights, is the average of the neighbours.", ["Regions, sites or events: decide the kind of data first.", "Rook shares sides. Queen adds corners."]);

  add("vario", "2027-03-01", "Spatial models", "The variogram", "How alike are places, at each distance?", "The variogram is the ACF turned upside down: it plots how different two sites are against how far apart they are.", [
    Def(R`<b>Semivariance</b> at distance \(d\): \[\gamma(d) = \tfrac12\,E\big[(Z(s) - Z(s + d))^2\big]\]`, "Half the average squared difference between sites that far apart. Low means alike."),
    Plot({ alt: "A variogram rising from the nugget to the sill", x: [0, 100], y: [0, 12], xn: "distance", yn: "semivariance", curves: [[function (d) { return 2 + 8 * (1 - Math.exp(-d / 20)); }, BLUE], [function () { return 10; }, "var(--ink3)", 1]], points: [[5, 3.6, RED], [15, 6.4, RED], [25, 7.5, RED], [35, 8.9, RED], [50, 9.1, RED], [65, 10.1, RED], [80, 9.6, RED], [95, 10.2, RED]], labels: [[2, 0.7, "nugget: 2"], [66, 11, "sill: 10"], [45, 7.2, "range: about 60"]], caption: "Dots: averages from the data. Curve: a fitted exponential model." }),
    Tbl(["Part", "Where", "Meaning"], [
      ["Nugget", "the height near distance 0", "measurement error, and variation too fine to see"],
      ["Sill", "the height where it levels off", "the variance of the quantity"],
      ["Range", "the distance where it levels off", "beyond it, sites tell you nothing about each other"]
    ]),
    Def(R`\[C(d) = \text{sill} - \gamma(d)\] For an exponential model without a nugget, \(C(d) = \sigma^2e^{-d/r}\).`, R`It never quite reaches 0. At \(d = 3r\) the correlation is about 0.05, and that is called the <b>practical range</b>.`),
    Code("library(gstat)\nv <- variogram(log(zinc) ~ 1, data = sites)     # the dots\nm <- fit.variogram(v, vgm(1, \"Exp\", 300, 1))   # the curve\nplot(v, m)", "vgm() takes starting guesses in this order: sill, model, range, nugget. Its range is r, not the practical range."),
    W("A variogram that never levels off usually means there is a trend across the map. Model the trend in the mean, then draw the variogram of the residuals. Also note that the far right of the plot rests on few pairs, so do not chase its wiggles.")
  ], R`\(\gamma(d)\) is half the average squared difference at distance \(d\). Nugget: height near 0. Sill: where it levels off. Range: how far that takes. \(C(d) = \text{sill} - \gamma(d)\).`, ["Low semivariance means high similarity.", "Covariance and semivariance add up to the sill."]);

  add("krig", "2027-03-03", "Spatial models", "Kriging and spatial regression", "Predicting between sites, and honest slopes", "Kriging predicts a value where you did not measure, and tells you how unsure it is. The same correlation model fixes the standard errors of a regression.", [
    Def(R`<b>Ordinary kriging:</b> \[\hat Z(s_0) = \sum_i w_iZ(s_i), \qquad \sum_i w_i = 1\]`, "A weighted average of the measured sites. The weights come from the variogram and give the smallest expected squared error among all unbiased averages of this kind."),
    P("Two things set it apart from a simple average by distance. Sites in a <b>cluster share</b> their weight, because they repeat each other. And every prediction comes with a <b>standard error</b>, small near the sites and large far from them."),
    Ex("Using the weights", [
      "Three sites have values 10, 20 and 40, with weights 0.6, 0.3 and 0.1.",
      R`Prediction: \(0.6\cdot10 + 0.3\cdot20 + 0.1\cdot40 = 6 + 6 + 4 = 16\).`,
      "The weights add to 1, as they must."
    ], "The software finds the weights. You choose the variogram, and that choice is the modelling."),
    P("With no nugget, kriging at a measured site returns the measurement itself. With a nugget, it treats part of the measurement as noise and smooths."),
    Tbl(["Your data and question", "Model"], [
      ["Points, and you want a map", "Kriging"],
      ["Points, and you want a slope", "Regression with spatially correlated errors"],
      ["Regions with neighbours", "CAR or SAR model, where each region leans on its neighbours"]
    ]),
    Code("library(gstat)\nk <- krige(log(zinc) ~ 1, sites, grid, model = m)   # predictions and variances\n\nlibrary(nlme)\ngls(yield ~ nitrogen, data = d, correlation = corExp(form = ~ east + north))"),
    W("To check a spatial model, leave out whole <b>blocks</b> of the map. Leaving out random single points flatters it, because each one has a near-copy next door.")
  ], "Kriging predicts with a weighted average whose weights add to 1 and come from the variogram. Clusters share their weight, and uncertainty grows with distance from the sites. For regions use CAR or SAR models, and for slopes use spatially correlated errors.", ["Multiply each value by its weight and add.", "Points and a map: kriging. Regions: CAR or SAR. A slope: correlated errors."]);

  /* ================= stage 5 ================= */
  add("choose", "2027-03-08", "The whole course", "Which model is this?", "Two questions that sort everything", "Every model in this course answers two questions: what kind of number is the response, and which rows belong together?", [
    Ex("The two questions", [
      "<b>What is one row, and which rows are related?</b> Not related, in groups, in time order, or on a map.",
      "<b>What values can the response take?</b> Yes/no, a count, or something continuous.",
      "The first answer gives the structure. The second gives the distribution."
    ], "Answer them in words before you open R."),
    Tbl(["", "Continuous", "Yes/no", "Count"], [
      ["Independent rows", "linear regression", "logistic regression", "Poisson or negative binomial"],
      ["Rows in groups", "linear mixed model", "logistic GLMM", "Poisson GLMM"],
      ["Rows in time", "ARIMA, or regression with AR errors", "GLMM or GLM with lagged terms", "GLM with lagged terms"],
      ["Rows on a map", "kriging, spatial errors", "spatial GLMM", "spatial GLMM"]
    ], "The off-centre cells are combinations of ideas you already have."),
    Ex("From a problem to a model", [
      "“Did a sleep program reduce injuries? Twenty teams, half in the program, 15 players each, injuries counted over a season with different minutes played.”",
      "One row is a player. Players are grouped in teams, so a random intercept for team.",
      "Injuries are a count: Poisson or negative binomial, with an offset for minutes.",
      "The program was assigned to teams, so the evidence about it comes from 20 units, not 300.",
      "<code>glmer(injuries ~ program + offset(log(minutes)) + (1 | team), family = poisson)</code>"
    ], "Structure, distribution, exposure, and what was assigned. Four sentences, and the code writes itself."),
    Tbl(["Plot the residuals against…", "A pattern means"], [
      ["fitted values", "wrong shape, or wrong distribution"],
      ["group", "a missing random effect"],
      ["time", "autocorrelation, trend or season"],
      ["the map", "spatial correlation"]
    ]),
    P("To report a model, say what one row is, how rows are related, the model in one sentence, the main effect with its interval in units a reader understands, and what you checked. That order works for homework, a project and a paper.")
  ], "Ask what one row is and which rows are related: that gives the structure. Ask what values the response can take: that gives the distribution. Then check the residuals for whatever is left.", ["Look for repeated units first: each player, each school, each month.", "Then look at the response: yes/no, count or continuous."]);

  /* an AR(1) path with fixed shocks, so the picture is the same every time */
  (function () {
    function path(phi) { var y = [0], s = 7; for (var i = 1; i < 90; i++) { s = (s * 16807) % 2147483647; var u = s / 2147483647; s = (s * 16807) % 2147483647; y.push(phi * y[i - 1] + (u + s / 2147483647 - 1) * 2); } return y; }
    var bs = L.st_ar.blocks, i = bs.map(function (b) { return b.t === "fig" && !b.svg; }).indexOf(true);
    bs[i] = Plot({ alt: "A smooth wandering series and a jagged one", x: [0, 89], y: [-6, 12], xn: "time", yn: "", path: [[path(0.9).map(function (v) { return v + 6; }), BLUE], [path(0).map(function (v) { return v - 3; }), RED]], labels: [[62, 11, "φ = 0.9", BLUE], [62, -5.6, "φ = 0", RED]], caption: "The same shocks, two memories. With φ = 0.9 a surprise lingers for weeks. With φ = 0 it is gone the next day." });
  })();

  var PATH = [
    { title: "Before the new models", sub: "week 1", blurb: "Reading a regression, likelihood, and choosing a distribution.", ids: ["st_start", "st_lm", "st_lik", "st_dist"] },
    { title: "Generalized linear models", sub: "weeks 2–4", blurb: "Yes/no outcomes and counts, overdispersion, and comparing models.", ids: ["st_glm", "st_odds", "st_logistic", "st_pois", "st_over", "st_compare"] },
    { title: "Mixed and hierarchical models", sub: "weeks 4–6", blurb: "Grouped rows: random intercepts and slopes, partial pooling, levels.", ids: ["st_groups", "st_ri", "st_rs", "st_shrink", "st_nested", "st_infer"] },
    { title: "Time series", sub: "weeks 7–8", blurb: "Autocorrelation, AR and ARIMA models, forecasting, and regression over time.", ids: ["st_acf", "st_ar", "st_arima", "st_tsreg"] },
    { title: "Spatial models", sub: "weeks 8–9", blurb: "Neighbours, variograms, kriging, and regression on a map.", ids: ["st_spat", "st_vario", "st_krig"] },
    { title: "Choosing a model", sub: "week 10", blurb: "Two questions that tell you which model a problem needs.", ids: ["st_choose"] }
  ];
  function fx(id, topic, lesson, name, f, note) { return { id: "st_f_" + id, topic: topic, lesson: "st_" + lesson, name: name, f: f, note: note || "", anchors: [] }; }
  var FORMULAS = [
    fx("lrt", "Likelihood", "lik", "Likelihood ratio test", R`\(2(\ell_{\text{large}} - \ell_{\text{small}}) \approx \chi^2_{\text{extra parameters}}\)`, "Nested models only."),
    fx("aic", "Likelihood", "lik", "AIC", R`\(2k - 2\ell\)`, "Lower is better, on the same responses."),
    fx("logit", "GLMs", "logistic", "Logistic regression", R`\(\log\frac{p}{1-p} = \beta_0 + \beta_1x\)`, "Undo it with 1/(1 + e to the minus η)."),
    fx("or", "GLMs", "logistic", "Odds ratio", R`\(e^{\beta_1}\) per unit, \(e^{k\beta_1}\) for \(k\) units`, "1 means no association."),
    fx("pois", "GLMs", "pois", "Poisson regression", R`\(\log\mu = \log(\text{exposure}) + \beta_0 + \beta_1x\)`, "The exponential of a coefficient is a rate ratio."),
    fx("disp", "GLMs", "over", "Dispersion", R`\(\hat\phi = X^2/df\)`, "Standard errors grow by its square root."),
    fx("nb", "GLMs", "over", "Negative binomial variance", R`\(\mu + \mu^2/\theta\)`),
    fx("chi", "GLMs", "compare", "5% cutoffs of chi-square", R`\(3.84,\ 5.99,\ 7.81\) for 1, 2, 3 df`),
    fx("icc", "Mixed models", "groups", "Intraclass correlation", R`\(\rho = \dfrac{\sigma_b^2}{\sigma_b^2 + \sigma^2}\)`),
    fx("deff", "Mixed models", "groups", "Design effect", R`\(1 + (m-1)\rho\)`, "Rows divided by this is the effective sample size."),
    fx("ri", "Mixed models", "ri", "Random intercept", R`\(y_{ij} = \beta_0 + b_j + \beta_1x_{ij} + e_{ij}\)`, "In R: (1 | group)."),
    fx("rs", "Mixed models", "rs", "Random slope", R`\(y_{ij} = (\beta_0 + b_{0j}) + (\beta_1 + b_{1j})x_{ij} + e_{ij}\)`, "In R: (1 + x | group)."),
    fx("pool", "Mixed models", "shrink", "Partial pooling weight", R`\(w = \dfrac{n}{n + \sigma^2/\sigma_b^2}\)`),
    fx("acf", "Time series", "acf", "White noise bounds", R`\(\pm 2/\sqrt n\)`),
    fx("ar", "Time series", "ar", "AR(1) forecast", R`\(\mu + \phi^h(y_t - \mu)\)`),
    fx("arv", "Time series", "ar", "AR(1) variance", R`\(\sigma^2/(1 - \phi^2)\)`),
    fx("ess", "Time series", "tsreg", "Effective length", R`\(n\,\dfrac{1-\phi}{1+\phi}\)`, "For the mean of an AR(1)."),
    fx("moran", "Spatial", "spat", "Moran's I with no pattern", R`\(-1/(n-1)\)`, "Above it: neighbours are alike."),
    fx("cov", "Spatial", "vario", "Covariance and variogram", R`\(C(d) = \text{sill} - \gamma(d)\)`),
    fx("krig", "Spatial", "krig", "Ordinary kriging", R`\(\hat Z(s_0) = \sum w_iZ(s_i),\ \sum w_i = 1\)`)
  ];
  var GLOSSARY = [
    ["interaction", ["interactions"], "The effect of one predictor depends on the value of another.", "st_lm"],
    ["likelihood", [], "The probability of the data, seen as a function of the parameters.", "st_lik"],
    ["deviance", [], "Twice the gap in log-likelihood to a model that fits perfectly. Smaller is a closer fit.", "st_lik"],
    ["AIC", [], "Fit with a charge of two points per parameter. Lower is better.", "st_lik"],
    ["link function", ["link"], "Connects the mean of the response to the linear predictor.", "st_glm"],
    ["linear predictor", [], "The regression sum, on the link scale.", "st_glm"],
    ["odds ratio", ["odds ratios"], "One group's odds divided by another's. Not a ratio of probabilities.", "st_odds"],
    ["rate ratio", [], "How many times higher one expected count or rate is than another.", "st_pois"],
    ["offset", [], "A term with its coefficient fixed at 1, used for the log of the exposure.", "st_pois"],
    ["overdispersion", ["overdispersed"], "More variation than the model's distribution allows.", "st_over"],
    ["nested models", [], "One model is the other with some coefficients set to 0.", "st_compare"],
    ["intraclass correlation", [], "The share of the variance that lies between groups.", "st_groups"],
    ["design effect", [], "How many times larger the variance of a mean is because rows are grouped.", "st_groups"],
    ["pseudoreplication", [], "Counting related rows as if they were independent units.", "st_groups"],
    ["random effect", ["random effects"], "A group's own deviation, treated as a draw from a distribution.", "st_ri"],
    ["fixed effect", ["fixed effects"], "A coefficient that is the same for everyone.", "st_ri"],
    ["partial pooling", ["shrinkage"], "Group estimates pulled toward the overall mean, small groups the most.", "st_shrink"],
    ["crossed", [], "Units of one kind meet several units of the other.", "st_nested"],
    ["REML", [], "Restricted maximum likelihood: corrects variances that ML makes too small.", "st_infer"],
    ["GLMM", [], "A generalized linear model with random effects.", "st_infer"],
    ["autocorrelation", ["autocorrelated"], "Correlation between a series and its own past.", "st_acf"],
    ["stationary", ["stationarity"], "Constant mean and variance, with autocorrelation that depends only on the lag.", "st_acf"],
    ["white noise", [], "Constant mean and variance, and no autocorrelation at all.", "st_acf"],
    ["random walk", ["random walks"], "Each value is the last one plus a fresh shock.", "st_arima"],
    ["spurious regression", [], "A strong-looking fit between unrelated series that both wander.", "st_tsreg"],
    ["spatial lag", [], "The weighted average of a region's neighbours.", "st_spat"],
    ["variogram", ["variograms"], "How different two sites are, plotted against their distance.", "st_vario"],
    ["kriging", [], "Predicting between sites with weights taken from the variogram.", "st_krig"]
  ];

  registerCourse({
    id: "stat455", name: "Advanced Statistical Modeling", kind: "school", math: true, lang: "en", glyph: "σ", color: "var(--blue)",
    tagline: "What to do when the response is not normal, or the rows are not independent.",
    blurb: "STAT 455, Winter 2027. Built from the catalog description: generalized linear models, mixed and hierarchical models, time series and spatial models. The order and dates will change once the syllabus arrives.",
    lessons: L, path: PATH, drills: ST_DRILLS, formulas: FORMULAS, glossary: GLOSSARY,
    ranges: [["Generalized linear models", 0, 1], ["Everything", 0, 5]],
    reading: [
      { g: "Free books that match these topics", items: [
        ["Roback and Legler, Beyond Multiple Linear Regression", "Generalized linear models and multilevel models in R, written for undergraduates.", "https://bookdown.org/roback/bookdown-BeyondMLR/"],
        ["Hyndman and Athanasopoulos, Forecasting: Principles and Practice", "Time series and ARIMA, with R throughout.", "https://otexts.com/fpp3/"]] }
    ],
    ranks: [{ xp: 0, name: "Newcomer" }, { xp: 300, name: "Line fitter" }, { xp: 900, name: "Modeller" }, { xp: 2000, name: "Skeptic" }, { xp: 4000, name: "Statistician" }],
    apply: [{ id: "timed", label: "Timed set", min: 20 }]
  });
})();
