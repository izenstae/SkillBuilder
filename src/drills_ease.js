/* ============================================================
   EASIER POKER DRILLS
   easeDrill(mode, tier) asks a drill at one of the four steps in
   ease.js. The lower steps use round pots, half-pot and pot bets
   and clear decisions, and keep the method in words (PK_CUES)
   behind a button: nothing is shown before it is asked for. On
   the first two steps asking is free.
   Step 4 is the generator exactly as it always was.
   ============================================================ */

var PK_CUES = {
  rules: "A minimum raise adds the size of the last raise again. For the pot, add every dollar in, blinds included. After the flop, the first live seat left of the button acts first.",
  ladder: "Low to high: high card, one pair, two pair, three of a kind, straight, flush, full house, four of a kind, straight flush.",
  read: "Look for five of one suit, then five in a row, then cards that share a rank.",
  who: "Work out each player's best five cards first. If both have the same kind of hand, compare the highest cards.",
  position: "Before the flop: UTG, HJ, CO, BTN, SB, BB. After it: SB, BB, UTG, HJ, CO, BTN. The fewer players left behind you, the more hands you can open.",
  prob: "One card to come: about 2% per out. Two cards to come: about 4% per out. For a starting hand, count its combos out of 1,326.",
  potodds: "Your call ÷ the pot after you call. The pot after you call is the pot + his bet + your call.",
  outs: "One card to come: outs × 2. Two cards to come: outs × 4.",
  allin: "The price is your call ÷ the pot after you call. Count your outs, × 2 for one card or × 4 for two, and call if that beats the price.",
  ev: "Multiply each result by how often it happens, then add them up. For a call: equity × final pot − your call.",
  bluff: "Folds needed = your bet ÷ (pot + your bet).",
  implied: "Your call × (chance you miss ÷ chance you hit), minus what is already in the pot.",
  pfeq: "Bigger pair against smaller pair: about 80%. Pair against two higher cards: about 55%. Sharing a card with the worse kicker: about 25 to 30%.",
  rfi: "Early seats open few hands, the button opens most. Every pair and every suited ace opens from any seat.",
  threebet: "Bluffing: your raise ÷ (your raise + the pot already there). Calling: what you add ÷ the pot after you call.",
  defend: "You add the raise minus your blind. The pot after you call is twice the raise plus the small blind. Out of position you keep only part of your equity.",
  spr: "Stack left after the preflop bets ÷ the pot on the flop.",
  combos: "A pair is 6 combos, a suited hand 4, an offsuit hand 12. Cards you can see take some away.",
  blocker: "He needs the ace and one more card of the suit. If you hold the ace, he has none. If not, count the other cards of the suit you cannot see.",
  beat: "Go through his range one hand at a time. Before removal a pair is 6 combos and any two different ranks 16. Add up the ones ahead of you.",
  narrow: "Multiply each kind of hand by how often it takes that action. Then divide the kind you want by everything left.",
  value: "Forget the hands that fold. Among the hands that call, are there more worse ones or more better ones?",
  indiff: "Bluffs in a betting range: bet ÷ (pot + 2 × bet). Calls against a bet: pot ÷ (pot + bet).",
  alpha: "Bet ÷ (pot + 2 × bet).",
  mdf: "Pot ÷ (pot + bet).",
  ratio: "Value combos × bet ÷ (pot + bet).",
  akq: "X bluffs with bet ÷ (pot + bet) of the queens. Y calls with (pot − bet) ÷ (pot + bet) of the kings.",
  eqr: "What you really win is equity × the share you realise. Compare that with the price, or divide the price by the share.",
  cbet: "Folds needed = bet ÷ (pot + bet). EV = folds × pot − calls × bet.",
  geo: "One street: stack ÷ pot. Two streets: square root of (1 + 2 × stack ÷ pot), minus 1, then halve it.",
  multi: "Work out bet ÷ (pot + 2 × bet) for each street, with the pot as 1. Then turn share + (1 − turn share) × river share.",
  jam: "Folds × the pot already there + calls × (equity × final pot − what you add). Above zero, shove.",
  icm: "Your chance of first is your share of the chips. Big stacks are worth less than their chip share, short stacks more.",
  tstat: "Winrate ÷ (std deviation ÷ √(hands ÷ 100)).",
  sample: "100 × (2 × std deviation ÷ winrate)².",
  ror: "e to the power of −2 × winrate × bankroll ÷ std deviation².",
  kelly: "Variance ÷ edge.",
  bayes: "Take your own two cards out of his range first. Then the combos of that hand ÷ all the combos left.",
  update: "(Baseline × prior strength + folds seen) ÷ (prior strength + chances seen).",
  deviate: "He bluffs more often than the break-even rate: call. Less often: fold."
};

/* which draws are easy enough for the lower steps; a drill not listed takes any */
var PK_PLAIN = {
  allin: pkClear, cbet: pkClear, eqr: pkClear, defend: pkClear, value: pkClear, deviate: pkClear,
  bluff: function (q) { return !/equity/i.test(JSON.stringify(q.lines)); },
  ev: function (q, tier) { return tier === 2 || q.target < 25; },
  combos: function (q, tier) { return tier === 2 || q.target === 5; },
  jam: function (q) { return q.gap >= 0.8; },
  geo: function (q, tier) { return q.lines[2][1] === "river only" || (tier === 2 && q.lines[2][1] === "turn and river"); }
};
/* what the steps mean here, where help waits for a tap; read by the buttons and the step-up line */
EASE_ABOUT[1] = "The choices are narrowed, and a hint is free if you ask for one.";
EASE_ABOUT[2] = "You find the answer. A hint is still free if you ask for one.";
EASE_ABOUT[3] = "Harder spots, and an answer that used a hint does not build the run.";
function pkClear(q, tier) { return q.kind !== "choice" || !q.bar || q.bar.tick == null || Math.abs(q.bar.fill - q.bar.tick) >= (tier === 1 ? 12 : 7); }

var DRILL_TIER = EASE_TOP;            /* read by the generators that pick their own examples (opening ranges) */
var PK_POTS = [20, 40, 60, 80, 100, 200], PK_FRACS = [0.5, 1];
function easeDrill(mode, tier) {
  if (!(tier >= 1 && tier < EASE_TOP)) { var full = GENS[mode](); full.tier = EASE_TOP; full.open = 0; full.hints = []; return full; }
  var pots = POTS, fracs = FRACS, q = null;
  DRILL_TIER = tier;
  if (tier <= 2) { POTS = PK_POTS; FRACS = PK_FRACS; }
  try {
    for (var i = 0; i < 40; i++) { q = GENS[mode](); if (tier > 2 || !PK_PLAIN[mode] || PK_PLAIN[mode](q, tier)) break; }
  } finally { POTS = pots; FRACS = fracs; DRILL_TIER = EASE_TOP; }
  if (PK_CUES[mode]) q.hints = [{ x: PK_CUES[mode] }];
  if (mode === "combos") q.pool = [3, 4, 6, 9, 12, 16];      /* the counts a hand can have */
  easeApply(q, tier); q.open = 0;
  return q;
}
