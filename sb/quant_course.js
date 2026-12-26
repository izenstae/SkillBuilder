/* ============================================================
   QUANT, THE COURSE: lessons, path, cards and glossary
   From fast arithmetic to making a market, for someone who has
   never seen probability used for money. The drills are in
   quant_drills.js; the timed games (quant.js) are the Apply tab.
   ============================================================ */
(function () {
  var L = {};
  function add(o) { L[o.id] = o; }
  function p(x) { return { t: "p", x: x }; }
  function rule(x, note) { return { t: "rule", x: x, note: note }; }
  function key(x) { return { t: "key", x: x }; }
  function warn(x) { return { t: "warn", x: x }; }
  function tbl(head, rows) { return { t: "tbl", head: head, rows: rows }; }
  function ex(title, facts, steps, punch) { return { t: "ex", title: title, facts: facts, steps: steps, punch: punch }; }
  function how(drill, ask, steps, tip) { return { t: "how", drill: drill, ask: ask, steps: steps, tip: tip }; }
  function lesson(id, mode, title, sub, gist, blocks) { add({ id: id, mode: mode, pass: 8, of: 10, title: title, sub: sub, gist: gist, blocks: blocks }); }

  /* ---- stage 0: arithmetic ---- */
  lesson("qf_add", "qadd", "Adding and subtracting in your head", "Left to right, and counting up", "School teaches you to add from the right, on paper. In your head it is faster from the left, and subtraction is faster as addition.", [
    p("Work from the big digits down. For 47 + 38, say 77, then 85. You hold one running number instead of a column of digits and carries, and the first thing you say is already nearly right."),
    p("Turn subtraction round. For 83 − 47, ask what takes 47 to 83: 3 to reach 50, then 33 more, so 36. There is nothing to borrow."),
    rule("47 + 38:  47 → 77 → 85\n83 − 47:  47 → 50 is 3, 50 → 83 is 33: 36\n56 + 39:  56 + 40 − 1 = 95", "When a number ends in 7, 8 or 9, add the round number above it and give back the difference."),
    ex("Three digits", [["Work out", "364 + 278"], ["Then", "642 − 278"]], ["364 + 200 = 564.", "+ 70 = 634.", "+ 8 = 642.", "For 642 − 278: 22 to reach 300, then 342 more, so 364."], "Say the totals, not the steps: 564, 634, 642."),
    key("Add from the left and say the running total. Subtract by counting up from the smaller number through the next round one."),
    how("Adding and subtracting", "Type the answer.", ["Adding: tens first, then ones.", "Subtracting: count up to the next ten, then the rest.", "Ends in 7, 8 or 9: round up, then give back."], "Being right matters first. Speed comes by itself after a few hundred, and the Arithmetic game measures it.")
  ]);
  lesson("qf_mul", "qmul", "Multiplying and dividing in your head", "Split, round, and use squares", "Every product you meet can be split into two easy ones. A few shortcuts handle the rest.", [
    p("To multiply, split one factor: 7 × 86 is 7 × 80 plus 7 × 6, so 560 + 42 = 602. If a factor is close to a round number, round it and correct: 19 × 14 is 20 × 14 minus 14."),
    rule("split:  7 × 86 = 560 + 42 = 602\nround:  19 × 14 = 280 − 14 = 266\nsquares:  48 × 52 = 50² − 2² = 2496\n× 5 is half of × 10 · × 25 is a quarter of × 100", "The square trick works when two numbers sit the same distance either side of a round one."),
    p("To divide, build up to the number: for 252 ÷ 7, 7 × 30 = 210 leaves 42, which is 7 × 6, so 36. With decimals, move both points the same way until the divisor is whole: 0.078 ÷ 0.006 is 78 ÷ 6 = 13."),
    warn("If your tables up to 12 × 12 are not instant, start there. Everything here leans on them."),
    key("Split a factor into tens and ones, or round it and correct. Same distance from a round number: square it and take off the distance squared."),
    how("Multiplying and dividing", "Type the answer.", ["Is a factor near a round number? Round and correct.", "Are both the same distance from one? Use the squares.", "Otherwise split into tens and ones."], "Check the last digit: 7 × 86 must end in the 2 of 7 × 6.")
  ]);
  lesson("qf_pct", "qpct", "Fractions, decimals and percentages", "One number, three costumes", "One eighth, 0.125 and 12.5% are the same number. Knowing the common ones by heart saves more time than any trick.", [
    tbl(["Fraction", "Percent", "Fraction", "Percent"], [["1/2", "50", "1/3", "33.3"], ["1/4", "25", "1/6", "16.7"], ["1/5", "20", "1/7", "14.3"], ["1/8", "12.5", "1/9", "11.1"], ["1/10", "10", "1/11", "9.1"], ["1/16", "6.25", "1/12", "8.3"]]),
    p("Two facts do most of the work. First, a% of b is the same as b% of a, so 16% of 25 is 25% of 16, which is 4. Second, percentage changes multiply. A rise of 20% is × 1.2 and a fall of 20% is × 0.8, and together × 0.96: you have lost 4%."),
    rule("change = (new − old) ÷ old\nbefore a cut of p%:  price ÷ (1 − p/100)\ntwo changes:  multiply the factors", "To undo a 20% cut you divide by 0.8, which is a rise of 25%."),
    warn("“From 40% to 50%” is a rise of 10 percentage points and of 25 percent. Say which you mean."),
    key("a% of b = b% of a. Changes multiply: + p% is × (1 + p/100). Divide by the starting value, never by the final one."),
    how("Fractions and percentages", "Type the number.", ["10% first, then build from it.", "For a change: difference ÷ start.", "For “what was it before”: divide by what is left."], "Learn the table cold. It turns up in every probability question that follows.")
  ]);
  lesson("qf_est", "qest", "Estimating", "Close enough, fast", "Traders and interviewers both ask for a good number now, not a perfect one later.", [
    p("Round to one or two figures, and round in opposite directions when you multiply: 63 × 78 is about 60 × 80 = 4,800, and the true value is 4,914. When you divide, round both the same way."),
    rule("√n: find the squares on either side and go part of the way\n√70: 64 and 81, so 8 + 6/17 ≈ 8.35\ndoubling time ≈ 72 ÷ rate in percent\n2¹⁰ ≈ 1,000", "These four cover most of what is asked."),
    p("For a question with no given numbers, a Fermi question, break it into factors you can guess, and guess each to within a factor of two. High and low guesses tend to cancel."),
    ex("How many piano tuners in a city of 3 million?", [["Households", "about 1.2 million"], ["With a piano", "1 in 20"], ["Tunings", "one a year"]], ["60,000 pianos, so 60,000 tunings a year.", "A tuner does 4 a day, 250 days a year: 1,000.", "So about 60 tuners."], "Say the factors out loud. The interviewer grades those, not the 60."),
    key("Round in opposite directions to multiply, in the same direction to divide. 72 ÷ rate = years to double. 2¹⁰ ≈ 1,000."),
    how("Estimating", "Get within the stated range.", ["Round to one or two figures.", "Do the easy sum.", "Ask if the true answer is above or below, and nudge."], "Then play the Estimation game, which wants 3%.")
  ]);

  /* ---- stage 1: probability ---- */
  lesson("qf_count", "qcount", "Counting outcomes", "Favourable over possible", "When every outcome is equally likely, a probability is a count divided by a count. Most mistakes are in the counting.", [
    p("Two dice give 6 × 6 = 36 equally likely outcomes. A sum of 7 can be made six ways (1+6, 2+5, 3+4 and the same reversed), so its chance is 6/36 = 1/6. A sum of 12 has one way. The sums themselves are not equally likely, and treating them as if they were is the classic error."),
    tbl(["Sum", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"], [["Ways", "1", "2", "3", "4", "5", "6", "5", "4", "3", "2", "1"]]),
    rule("P = favourable ÷ possible, if all are equally likely\nA and B, independent:  multiply\nA or B:  add, then take away what you counted twice", "A spade or an ace: 13 + 4 − 1 = 16 cards."),
    p("For the larger of two dice, count “at most”. Both are at most 4 in 4 × 4 = 16 ways. Both are at most 3 in 9 ways. So the larger is exactly 4 in 16 − 9 = 7 ways."),
    key("List what is equally likely, then count. And: multiply if independent. Or: add, minus the overlap. Two dice: 7 has six ways, 2 and 12 have one."),
    how("Counting outcomes", "Give the count or the chance in percent.", ["What are the equally likely outcomes? How many?", "Count the ones you want, each once.", "Divide, and turn it into a percent."], "36 is about 2.8% each: five ways is 14%, six ways is 17%.")
  ]);
  lesson("qf_comb", "qcomb", "Choosing", "Orders, pairs and C(n, k)", "How many ways can it happen? Counting without listing is one formula and one question: does the order matter?", [
    p("In a line, order matters: n people can stand in n! = n × (n − 1) × … × 1 orders. In a team it does not. Picking 2 from n gives n × (n − 1) ordered picks, and each pair was counted twice, so n(n − 1)/2."),
    rule("order matters:  n! for all of them\norder does not:  C(n, k) = n! ÷ (k! (n − k)!)\nC(n, 2) = n(n − 1)/2 · C(n, k) = C(n, n − k)", "C(10, 8) looks long. It is C(10, 2) = 45."),
    ex("Exactly 2 heads in 4 flips", [["Sequences", "2⁴ = 16"], ["With 2 heads", "C(4, 2) = 6"]], ["Choose which 2 of the 4 flips are heads: 6 ways.", "Each sequence has chance 1/16.", "6/16 = 37.5%."], "With an uneven chance p, each sequence has chance p² (1 − p)², and there are still 6 of them."),
    key("Order matters: factorials. Order does not: C(n, k), and C(n, 2) = n(n − 1)/2. Exactly k successes: C(n, k) × pᵏ × (1 − p)ⁿ⁻ᵏ."),
    how("Choosing", "Count, or give the chance in percent.", ["Does the order matter?", "Choose the places for the successes.", "Multiply by the chance of one such sequence."], "Two groups: multiply the ways to choose from each.")
  ]);
  lesson("qf_not", "qnot", "At least one", "Count the opposite", "“At least one” has many cases. “None” has one. Work out none and subtract.", [
    p("What is the chance of at least one six in four rolls? Not 4/6. Adding counts the rolls with two sixes twice. No six at all is 5/6 each time, so (5/6)⁴ = 48%, and at least one is 52%."),
    rule("P(at least one) = 1 − P(none)\nindependent:  1 − (1 − p)ⁿ", "The same move answers “do any two share”: one minus the chance that all are different."),
    ex("Birthdays", [["People", "23"], ["Question", "do any two share a birthday?"]], ["The second misses the first with chance 364/365, the third misses both with 363/365, and so on.", "All 23 different: about 49%.", "So a shared birthday is a little more likely than not."], "There are 253 pairs among 23 people. That is why it is so soon."),
    key("At least one = 1 − none. For n independent tries: 1 − (1 − p)ⁿ."),
    how("At least one", "Give the chance in percent.", ["Say the opposite in words: none, or all different.", "Multiply the chances of missing.", "Subtract from 100%."], "If p is small, 1 − (1 − p)ⁿ is close to n × p. It is always a little less.")
  ]);
  lesson("qf_cond", "qcond", "Conditional probability", "What the news rules out", "New information removes some outcomes. What is left becomes the whole world, and you count again.", [
    p("A die shows at least 4. What is the chance of a six? The news leaves 4, 5 and 6, so 1/3. P(A given B) means: of the times B happens, how often does A happen too?"),
    rule("P(A given B) = P(A and B) ÷ P(B)\nP(A and B) = P(A) × P(B given A)\nP(A) = sum over the cases of P(case) × P(A in that case)", "The last line, splitting into cases, solves most two-stage problems."),
    p("Drawing without putting back is conditional at every step. From 5 red and 3 blue, two reds have chance 5/8 × 4/7 = 36%, not (5/8)² = 39%."),
    warn("How you learned something matters. “At least one of the two is a girl” leaves BG, GB, GG: chance 1/3 for two girls. “The older one is a girl” leaves GB and GG: 1/2."),
    key("Given B: throw away everything outside B and recount. Without putting back: multiply, with one fewer each time. Two stages: split into cases and add."),
    how("Conditional probability", "Give the chance in percent.", ["Write down what is still possible.", "Are those outcomes equally likely? Then count.", "Otherwise split into cases, multiply along each, and add."], "If your answer did not change, ask whether the news really said nothing. Sometimes it did not.")
  ]);
  lesson("qf_bayes", "qbayes", "Bayes' rule", "Turning evidence round", "You know how likely the evidence is under each story. Bayes tells you how likely each story is, given the evidence.", [
    p("A condition affects 1 person in 100. A test finds 90% of cases and gives a false alarm to 5% of healthy people. You test positive. Picture 1,000 people: 10 have it and 9 of them test positive; 990 do not, and about 50 of them test positive. So of 59 positives, 9 are real: 15%."),
    rule("odds after = odds before × likelihood ratio\nlikelihood ratio = P(evidence if true) ÷ P(evidence if false)", "Here: 1 to 99, times 90/5 = 18, gives 18 to 99, which is 15%."),
    ex("A suspicious coin", [["Coins", "one fair, one two-headed"], ["You see", "three heads in a row"]], ["Odds before: 1 to 1.", "Three heads: certain with the fake, 1/8 with the fair one. Ratio 8.", "Odds after: 8 to 1, so 8/9 = 89% fake."], "Each further head doubles the odds."),
    warn("A strong test for a rare thing still gives mostly false alarms. Always ask how common it was to begin with."),
    key("Odds after = odds before × (how likely the evidence is if true ÷ if false). When in doubt, imagine 1,000 people and count."),
    how("Bayes' rule", "Give the updated chance in percent.", ["Take 1,000 cases and split them by the starting chance.", "In each group, how many show the evidence?", "Your story's count over the total."], "The same rule sets a market maker's price after a trade, later in this course.")
  ]);

  /* ---- stage 2: expected value ---- */
  lesson("qf_ev", "qev", "Expected value", "What it is worth on average", "The average result if you could repeat a gamble for ever. It is the fair price, and the first thing a trader works out.", [
    p("Multiply each payoff by its chance and add. A ticket that pays $50 with chance 20% is worth $10. Pay less and you gain on average; pay more and you lose. Nobody receives $10 on any single ticket: it describes the long run."),
    rule("EV = Σ chance × payoff\nprofit on average = EV − price\nbreak-even chance = price ÷ payoff", "A die averages 3.5, the middle of 1 and 6."),
    ex("A die game", [["You roll", "one die"], ["It pays", "its face in dollars, but nothing on a 1"]], ["The faces that pay: 2 + 3 + 4 + 5 + 6 = 20.", "20 ÷ 6 = $3.33.", "At $3 it is a good game, at $3.50 a bad one."], "Always turn the question into: what would I pay for this?"),
    warn("Expected value ignores risk. How much to stake on a good bet is a separate question, in the next stage."),
    key("EV = each payoff × its chance, added up. That is the fair price. Your edge is EV minus what you pay."),
    how("Expected value", "Give the value, price or chance.", ["List the outcomes with their chances. Do they add to 1?", "Multiply and add.", "Subtract the price if they ask for profit."], "Poker's pot odds are the break-even line of this lesson.")
  ]);
  lesson("qf_lin", "qlin", "Adding expectations", "The fact that needs no independence", "The expected value of a sum is the sum of the expected values, always. Hard counting problems fall apart when you use it.", [
    p("Ten dice total 35 on average, because each gives 3.5. No list of sums is needed. What makes this so strong is that it holds even when the parts affect each other."),
    p("So break a count into yes/no questions, one for each person, pair or place, and add up their chances. Thirty people take a hat at random. How many get their own on average? Each does with chance 1/30, and there are 30 of them, so 1. It does not matter that their luck is tangled together."),
    rule("E[X + Y] = E[X] + E[Y], always\nexpected count = sum of the chances of each one", "Products are different: E[XY] = E[X] × E[Y] needs independence."),
    key("Expected totals add, dependent or not. To count something on average, ask the chance for each one and add."),
    how("Adding expectations", "Give the expected number.", ["What are you counting?", "Break it into single yes/no pieces.", "Find the chance of one piece and add over all of them."], "If the question says “expected number of”, try this first.")
  ]);
  lesson("qf_wait", "qwait", "Waiting times", "One over p", "If something happens with chance p at each try, it takes 1/p tries on average. Harder waits are built from that.", [
    p("A six takes 6 rolls on average, an ace 13 draws if you put the card back. The dice do not remember: after ten misses the expected wait is still 6."),
    rule("average wait = 1 ÷ p\nseveral successes: add the waits\nall n kinds:  n/n + n/(n − 1) + … + n/1", "To see all six faces of a die takes 6/6 + 6/5 + 6/4 + 6/3 + 6/2 + 6/1 = 14.7 rolls."),
    ex("Two heads in a row", [["Call the average wait", "E"]], ["Tail first (1/2): one flip wasted, start again: E + 1.", "Head then tail (1/4): two wasted: E + 2.", "Two heads (1/4): done in 2.", "E = (E + 1)/2 + (E + 2)/4 + 2/4, so E = 6."], "Head then tail takes only 4: after a head, another head does not throw you back to the start."),
    key("Average wait = 1/p, and it starts afresh every time. For patterns: write what each first step leads to and solve for E."),
    how("Waiting times", "Give the average number of tries.", ["What is the chance at one try? Turn it upside down.", "Several stages: add the waits.", "A pattern: set up an equation from the first flips."], "This is the interview question, in a dozen disguises.")
  ]);
  lesson("qf_stop", "qstop", "When to stop", "Work backwards", "You may take what you have or try again. Compare it with what trying again is worth, starting from the end.", [
    p("One die pays its face, and you may reroll once. The second roll is worth 3.5, so keep 4, 5 and 6 and reroll the rest. Half the time you keep an average of 5, half the time you get 3.5: the game is worth 4.25."),
    p("Now allow three rolls. After the first you still hold a two-roll game worth 4.25, so a 4 is no longer good enough. Keep only 5 and 6, and the value rises to 4.67. Each level hands its value to the one before."),
    rule("keep it if it beats the value of going on\nstart at the last step, where nothing is left to decide", "The same reasoning prices an option you may exercise early."),
    ex("Push your luck", [["Each roll", "wins $5, but on a 1 you lose all"], ["You hold", "$20"]], ["Going on gains 5/6 × 5 = $4.17.", "It risks 1/6 × 20 = $3.33.", "Go on. At $25 the two are equal, and above that you stop."], "The more you hold, the more you have to lose."),
    key("Solve from the end. Stop when what you hold beats the value of going on."),
    how("When to stop", "Give the value, or the point where you stop.", ["What is the last chance worth?", "One step earlier: keep what beats that.", "Average the kept values and the value of going on."], "Two rolls: 4.25. Three rolls: 4.67. Worth remembering.")
  ]);
  lesson("qf_var", "qvar", "Variance", "How far from average", "Two bets with the same expected value can feel nothing alike. Variance measures how far results spread.", [
    p("Variance is the average squared distance from the mean, and its square root, the standard deviation, is in the same units as the result. For independent results the variances add. Standard deviations do not: spreads of 3 and 4 make 5."),
    rule("Var(X + Y) = Var(X) + Var(Y), if independent\nn bets:  profit × n, spread × √n\nn yes/no tries:  √(n p (1 − p))", "A die has variance 35/12, about 2.9, and a standard deviation of 1.7."),
    p("That is why an edge needs volume. One bet with an edge of $1 and a spread of $20 is noise. After 400 of them you expect $400 with a spread of 20 × 20 = $400. After 10,000 it is $10,000 against $2,000."),
    ex("Is the coin fair?", [["Flips", "400"], ["Heads", "230"]], ["Average 200, spread √400 ÷ 2 = 10.", "230 is 3 standard deviations up.", "By luck a coin does that about once in 700 tries."], "Beyond 2 is unusual, beyond 3 is a reason to look."),
    key("Independent variances add. n bets: n times the profit, √n times the spread. Fair coin, n flips: spread √n ÷ 2."),
    how("Variance", "Give the variance or the standard deviation.", ["Which do they ask for? One is the square of the other.", "Add variances, never standard deviations.", "Total of n: multiply the spread by √n."], "Doubling the stake doubles the spread. Two separate bets only multiply it by 1.4.")
  ]);

  /* ---- stage 3: betting ---- */
  lesson("qf_odds", "qodds", "Odds, price and edge", "A price is a probability", "Every price on an uncertain thing states a chance. Turn it into one, compare it with yours, and trade the difference.", [
    tbl(["Written as", "Means", "Chance"], [["3 to 1 against", "win 3 for each 1 staked", "1/4 = 25%"], ["Decimal 4.0", "get back 4 for each 1", "1/4 = 25%"], ["25 cents", "a contract that pays $1", "25%"]]),
    p("If you believe the chance is 35% and the contract costs 25 cents, it is worth 35 cents to you, and your edge is 10 cents. If you believe 15%, you sell it. The price does not have to be wrong by much, but your number has to be better than the market's, and usually it is not."),
    rule("implied chance = 1 ÷ decimal odds\nedge = your chance × payoff − price", "A bookmaker's chances add to more than 100%. The excess is their margin: 1.91 on both sides implies 52.4% twice, 4.7 points over."),
    warn("Before you trust your number over the price, ask what the people on the other side might know."),
    key("Price in cents = chance in percent. Edge = your chance × payoff − price. Buy when it is above zero, sell when it is below."),
    how("Odds, price and edge", "Convert, or say what you would do.", ["Turn the price into a chance.", "Compare it with the true or believed one.", "Multiply the gap by the size."], "At decimal odds 1.91 you must win 52.4% of the time just to break even.")
  ]);
  lesson("qf_arb", "qarb", "Arbitrage", "Money without a forecast", "When prices disagree with each other, you can lock in a profit and not care what happens.", [
    p("YES at 46 cents and NO at 51 cents cost 97 together, and one of them always pays 100. Buy both and you make 3 whatever happens. You needed no opinion about the event, only to notice that the prices do not fit."),
    rule("things that must pay the same must cost the same\nif A cannot happen without B, B is worth at least as much as A", "Winning the final needs reaching it, so “reaches” can never be cheaper than “wins”."),
    ex("Two bookmakers", [["Side one", "2.10 at the first"], ["Side two", "2.05 at the second"]], ["Implied: 47.6% + 48.8% = 96.4%, less than 100.", "Stake in the ratio 1/2.10 to 1/2.05: $49.40 and $50.60.", "Either way about $103.70 comes back for $100."], "Below 100 across the best prices: arbitrage. Above it: somebody's margin."),
    warn("Real ones are small and brief, and fees, limits or one side failing to trade can turn them into a loss. Check that both sides are really there."),
    key("Arbitrage wins or breaks even in every outcome. Add the best prices of all outcomes: below 100, buy them all."),
    how("Arbitrage", "Find the sure profit, or say there is none.", ["List every outcome.", "What do you pay, and what comes back in each?", "If the least that comes back is more than you paid, take it."], "“Very likely to win” is an edge, not an arbitrage.")
  ]);
  lesson("qf_kelly", "qkelly", "How much to bet", "Kelly, and why less is fine", "A good bet at the wrong size still ruins you. Kelly gives the size that grows a bankroll fastest.", [
    p("Money compounds, so what matters over many bets is the product of the results, not the sum. Lose 50% and you need to gain 100% to be back. The Kelly share is the stake that makes the long-run growth largest."),
    rule("at even money:  2p − 1\nat b to 1:  (p × b − (1 − p)) ÷ b", "Win 55% at even money: bet 10%. Win 40% at 2 to 1: (0.8 − 0.6) ÷ 2 = 10%."),
    tbl(["You bet", "Long-run growth", "Swings"], [["Half Kelly", "three quarters of the best", "half as large"], ["Kelly", "the best possible", "large: a halving is likely at some point"], ["Twice Kelly", "about zero", "very large"], ["Everything", "ruin", "certain"]]),
    p("You never know p exactly. If you think you win 55% and really win 52%, full Kelly is two and a half times too much. That is why careful players bet half or less."),
    key("Kelly at even money = 2p − 1 of the bankroll. No edge, no bet. Half Kelly keeps three quarters of the growth with half the swings."),
    how("How much to bet", "Give the share of the bankroll.", ["Is there an edge at all? If not, 0.", "Even money: 2p − 1.", "Otherwise: expected profit per dollar ÷ the net odds."], "The bankroll rules in Poker come from the same mathematics.")
  ]);

  /* ---- stage 4: market making ---- */
  lesson("qf_quote", "qquote", "Bid, ask and edge", "Two prices, not one", "A market maker offers to buy at one price and to sell at a slightly higher one, and earns the gap when people trade both ways.", [
    p("“48 at 52” means: I buy at 48, I sell at 52. The 48 is the bid, the 52 is the ask or offer, 4 is the width or spread, and 50 is the mid. If you want to trade now, you get the worse side: you buy at 52 and sell at 48."),
    rule("you, trading now:  buy at the ask, sell at the bid\nthe maker:  the other side of both\nmaker's edge per trade = half the width, if fair value is in the middle", "Sell at 52 something worth 50, and you made 2 on average."),
    ex("Should you trade?", [["Market", "48 at 52"], ["You think it is worth", "55"]], ["Buying costs 52.", "It is worth 55 to you.", "Edge: 3 a unit. Buy."], "If you had said 51, neither side is good: buying at 52 loses 1 and selling at 48 loses 3."),
    key("Bid: where they buy. Ask: where they sell. Buy only if fair value is above the ask, sell only if it is below the bid."),
    how("Bid, ask and edge", "Say the price, the trade or the profit.", ["Which side are you: the maker or the one who trades now?", "Buying now is at the ask, selling now at the bid.", "Profit = value − price if you bought, price − value if you sold."], "Say it aloud as they do in interviews: 48 at 52, ten up means ten units on each side.")
  ]);
  lesson("qf_make", "qmake", "Make me a market", "Fair value first, then width", "“Make me a market on the total of three dice.” The interviewer wants a bid and an ask, and to see how you got them.", [
    p("First the expected value: 3 × 3.5 = 10.5. That is your middle. Then the width: how unsure are you, and how much might the other side know? For three dice nobody knows more than you, so 10 at 11 is fine. For the number of windows in a building, go wide."),
    rule("middle = expected value, with everything you can see\nwidth grows with your uncertainty and with what others may know", "Whatever you can see, count exactly. Average only the rest."),
    ex("Some dice are shown", [["Dice", "4, of which you see a 6 and a 5"]], ["Seen: 11.", "Two to come: 7.", "Fair value 18, so perhaps 17.5 at 18.5."], "New information moves the middle at once. Before you saw any it was 14."),
    p("Be ready to trade on your own numbers. If you say 10 at 11 and they buy at 11, you have sold. If that worries you, the market was too tight or in the wrong place."),
    key("Middle = expected value given what you see. Then step out equally on both sides: a little if you are sure, far if you are not."),
    how("Make a market", "Give the middle, the bid or the whole market.", ["Add what is known.", "Add the average of what is not.", "Go half the width down for the bid and up for the ask."], "A die: 3.5. A card, ace 1 to king 13: 7. A coin: a half. Those three build most of the games.")
  ]);
  lesson("qf_adverse", "qadverse", "What a trade tells you", "Adverse selection", "If someone is eager to buy at your price, ask why. The trades you get are not a fair sample.", [
    p("You quote 48 at 52 and somebody buys. They might simply want it. Or they know it is worth 60. You cannot tell, but on average buyers know something, so your fair value should go up a little after a buy and down after a sale. Leave the price alone and those who know better will keep buying until it hurts."),
    ex("Bayes at work", [["Value", "0 or 100, equally likely"], ["Traders", "40% know it, 60% guess"], ["What happens", "someone buys"]], ["If it is worth 100: a buy has chance 0.4 + 0.3 = 0.7.", "If it is worth 0: only the guessers buy, 0.3.", "Odds 7 to 3, so it is now worth 70."], "So your first ask has to be 70 to break even, and your bid 30. That spread comes from information alone."),
    rule("after a buy:  up · after a sale:  down\nmore informed traders:  wider", "Winning an auction carries the same message: everyone else thought it was worth less."),
    key("A trade is evidence. Move your price toward the side that traded, and quote wider when others may know more than you."),
    how("What a trade tells you", "Say where the price goes, or its new value.", ["Who would make this trade? In which cases?", "Weight the cases by how likely the trade was in each.", "That average is your new fair value."], "It is the Bayes lesson, with money on it.")
  ]);
  lesson("qf_inv", "qinv", "Inventory and hedging", "Do not marry the position", "A market maker wants the spread, not a bet on the price. When a position builds up, lean your quotes or hedge it.", [
    p("After ten sales in a row you are short ten. Your edge is locked in only if the price stays, and the position is now a bet you did not choose. So you skew: raise both prices a little. Your bid becomes attractive to sellers and your ask less attractive to buyers, and the position shrinks."),
    rule("long too much:  lower both prices\nshort too much:  raise both prices\nprofit = position × change in price", "You give up a little edge to carry less risk."),
    p("Or hedge: take the opposite position in something that moves with it. If an option moves half as much as its share, a delta of 0.5, then 200 options are balanced by selling 100 shares. Small moves cancel, and the edge you traded for is what remains."),
    warn("A hedge is as good as the link between the two things. When it breaks, you have two problems instead of one."),
    key("Too long: lower both quotes. Too short: raise both. Hedge with the opposite position in something that moves the same way."),
    how("Inventory and hedging", "Say how the quotes move, or give the number.", ["Are you long or short?", "Which trade do you want next? Make it more attractive.", "To hedge: units × how much each one moves."], "In an interview game, say your position out loud after every trade. Losing track of it is the usual way to lose.")
  ]);

  /* ---- stage 5: the screen ---- */
  add({ id: "qf_screen", mode: "none", title: "The tests and the interview", sub: "What they ask, and how to train for it", gist: "Most trading firms start with a timed arithmetic or sequence test, then move to probability questions and a market-making game.",
    blocks: [
      tbl(["Round", "What it looks like", "Train it with"], [["Online test", "Arithmetic at speed, number sequences, sometimes both", "The games, at your step, once a day"], ["Phone", "Two or three probability or expected value questions, answered aloud", "Probability and Expected value here, out loud"], ["On site", "Make me a market, betting games with dice and cards, harder puzzles", "Betting and pricing, Market making"]]),
      p("Formats differ between firms and change from year to year, and firms do not publish pass marks. Read what the firm itself sends you before you believe a forum, this page included."),
      p("Think aloud. State the simple version first, give an estimate, then work it out. A wrong answer with clear steps can be corrected with a hint. A silent wrong answer cannot."),
      { t: "ex", title: "An answer that works", facts: [["They ask", "I roll two dice and pay you the larger one. What would you pay?"]], steps: ["“It is above 3.5 and below 6. I would guess about 4.5.”", "“The larger is exactly k in 2k − 1 of 36 ways.”", "“So 1 + 6 + 15 + 28 + 45 + 66 = 161, over 36, about 4.47.”"], punch: "The estimate came first, the count checked it, and every step could be followed." },
      { t: "warn", x: "If you do not know, say what you would need to know. Bluffing a probability in front of traders ends badly." },
      key("Estimate first, then count, and say every step out loud.")
    ] });
  add({ id: "qf_path", mode: "none", title: "The way on", sub: "From here to expert", gist: "What this course covers, what it does not, and where to take each part next.",
    blocks: [
      tbl(["Next", "Why", "Where"], [["Every drill here at Full", "They are the vocabulary for everything else", "Practice"], ["Games at Full, five runs at the target", "Speed only counts at the real settings", "Apply"], ["Calculus-based probability", "Densities, joint distributions, limit theorems", "Blitzstein and Hwang; the Harvard Stat 110 lectures are free"], ["Hard puzzles", "Interview rounds go well past this course", "Zhou's green book; Mosteller's fifty problems"], ["Regression and time series", "The daily tools of a quantitative researcher", "STAT 455 in School"], ["Code", "Simulating a game checks your answer and is asked for", "Python: estimate each answer here by simulation"]]),
      p("A good habit: whenever a drill surprises you, simulate it. Ten lines of Python and 100,000 trials settle any argument about probability, and writing them teaches you what the question really says."),
      key("Full step here, targets in the games, then a real probability book with its exercises, and simulate whatever you do not believe.")
    ] });

  var PATH = [
    { title: "Arithmetic", sub: "By method, then by speed", blurb: "Adding from the left, splitting products, the fractions worth knowing by heart, and estimating. The games turn it into speed.", ids: ["qf_add", "qf_mul", "qf_pct", "qf_est"] },
    { title: "Probability", sub: "Counting to Bayes", blurb: "Equally likely outcomes, choosing, at least one, what news does to a chance, and turning evidence round.", ids: ["qf_count", "qf_comb", "qf_not", "qf_cond", "qf_bayes"] },
    { title: "Expected value", sub: "What it is worth", blurb: "Averages as fair prices, why they always add, waiting times, when to stop, and how far results spread.", ids: ["qf_ev", "qf_lin", "qf_wait", "qf_stop", "qf_var"] },
    { title: "Betting and pricing", sub: "Edge and size", blurb: "Prices as probabilities, profits that need no forecast, and how much of your bankroll a good bet deserves.", ids: ["qf_odds", "qf_arb", "qf_kelly"] },
    { title: "Market making", sub: "Two prices", blurb: "Bid and ask, making a market on anything, what a trade tells you about your price, and handling the position you end up with.", ids: ["qf_quote", "qf_make", "qf_adverse", "qf_inv"] },
    { title: "The way in", sub: "Tests, interviews, and beyond", blurb: "How firms test, how to answer out loud, and what to study after this.", ids: ["qf_screen", "qf_path"] }
  ];
  var FORMULAS = [
    { id: "qf_bayes_f", name: "Bayes in odds", topic: "Probability", lesson: "qf_bayes", f: "odds after = odds before × P(evidence if true) ÷ P(evidence if false)", anchors: [["1 to 99, ratio 18", "18 to 99, 15%"]] },
    { id: "qf_least_f", name: "At least one", topic: "Probability", lesson: "qf_not", f: "1 − (1 − p)ⁿ", anchors: [["a six in 4 rolls", "52%"]] },
    { id: "qf_comb_f", name: "Exactly k of n", topic: "Probability", lesson: "qf_comb", f: "C(n, k) × pᵏ × (1 − p)ⁿ⁻ᵏ", anchors: [["2 heads in 4", "37.5%"]] },
    { id: "qf_wait_f", name: "Average wait", topic: "Expected value", lesson: "qf_wait", f: "1 ÷ p", anchors: [["a six", "6"], ["two heads in a row", "6 flips"]] },
    { id: "qf_ev_f", name: "Break-even chance", topic: "Expected value", lesson: "qf_ev", f: "price ÷ payoff", anchors: [["$20 to win $100", "20%"]] },
    { id: "qf_var_f", name: "Spread of n bets", topic: "Expected value", lesson: "qf_var", f: "spread of one × √n", anchors: [["400 coin flips", "10 heads"]] },
    { id: "qf_kelly_f", name: "Kelly", topic: "Betting", lesson: "qf_kelly", f: "(p × b − (1 − p)) ÷ b", anchors: [["55% at even money", "10%"]] },
    { id: "qf_72_f", name: "Rule of 72", topic: "Arithmetic", lesson: "qf_est", f: "years to double ≈ 72 ÷ rate", anchors: [["6%", "12 years"]] }
  ];
  var GLOSSARY = [
    ["expected value", ["EV"], "The average result over many repeats: each payoff times its chance, added up.", "qf_ev"],
    ["conditional probability", [], "The chance of one thing given that another has happened.", "qf_cond"],
    ["likelihood ratio", [], "How much more likely the evidence is if a story is true than if it is false.", "qf_bayes"],
    ["standard deviation", ["standard deviations"], "The usual distance from the average; the square root of the variance.", "qf_var"],
    ["edge", [], "Your average profit on a trade: what it is worth minus what you pay.", "qf_odds"],
    ["arbitrage", [], "A set of trades that cannot lose in any outcome and wins in at least one.", "qf_arb"],
    ["Kelly", [], "The share of a bankroll that makes it grow fastest in the long run.", "qf_kelly"],
    ["bid", [], "The price at which a market maker buys.", "qf_quote"],
    ["ask", ["offer"], "The price at which a market maker sells.", "qf_quote"],
    ["fair value", [], "What something is worth on average, given all you know.", "qf_make"],
    ["adverse selection", [], "Trading mostly with people who know your price is wrong.", "qf_adverse"],
    ["skew", ["skewing"], "Moving both quotes to attract the trade that shrinks your position.", "qf_inv"],
    ["delta", [], "How much an option moves when its share moves by 1.", "qf_inv"]
  ];
  registerCourse({
    id: "quant", name: "Quant", kind: "quant", lang: "en", glyph: "Σ",
    tagline: "Fast arithmetic, probability, expected value and market making, with the timed games firms screen with.",
    blurb: "From adding in your head to making a market. Lessons on arithmetic, probability, expected value, betting and market making, each with a drill that starts guided, and the timed games to turn it into speed.",
    lessons: L, path: PATH, drills: QF_DRILLS, formulas: FORMULAS, glossary: GLOSSARY,
    ranges: [["Arithmetic", 0, 0], ["Probability and expected value", 1, 2], ["Betting and market making", 3, 4], ["Everything", 0, 5]],
    reading: [
      { g: "Free", items: [
        ["Blitzstein, Statistics 110", "The whole Harvard probability course: lectures, problems and solutions. The best next step after stage 2.", "https://projects.iq.harvard.edu/stat110"],
        ["Zetamac, Arithmetic Game", "The original of the arithmetic game, with the same default settings.", "https://arithmetic.zetamac.com/"]] },
      { g: "Books", items: [
        ["Zhou, A Practical Guide to Quantitative Finance Interviews", "The “green book”: brainteasers, probability and expected value at interview level."],
        ["Mosteller, Fifty Challenging Problems in Probability", "Short, classic and with full solutions. Many interview questions started here."],
        ["Blitzstein and Hwang, Introduction to Probability", "The textbook behind Stat 110. Do the exercises."],
        ["Poundstone, Fortune's Formula", "The story of Kelly, Shannon and Thorp. Read it for how bet sizing was learned the hard way."]] }
    ],
    ranks: [{ xp: 0, name: "Newcomer" }, { xp: 300, name: "Counter" }, { xp: 900, name: "Pricer" }, { xp: 2000, name: "Market maker" }, { xp: 4000, name: "Trader" }]
  });
})();
