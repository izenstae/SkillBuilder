/* ============================================================
   NEWS: the numbers and headlines of the day, and what they teach
   Two sources, in one shape. world/latest.json is written when the
   site is published (tools/world.js): US government records, free
   to reprint. The connector in news/ is private to you: WSJ and
   hockey headlines, and market prices. The page works with either.
     { v: 1, at: ms, quotes: [{ id, v, p, d }], curve: { d, y: [[label, percent]] },
       macro: the same as quotes, news: [{ k, t, x, u, s, at }] }
   cal: [{ id, at, out, per, v: [[label, latest, before]] }], the economic calendar.
   v is the value, p the one before it, d the day it is for, h the
   values before it as [day, value], for its own page.
   A part that could not be fetched keeps its last value and its
   own older date, so nothing old is ever shown as new.
   ============================================================ */
var WORLD_KEY = "sb-world-v1", WORLD_URL = "world/latest.json";
/* how each number is named and written. pt: a change in points, not percent */
var WORLD_SERIES = {
  spx: { n: "S&P 500", dp: 0 }, ndq: { n: "Nasdaq", dp: 0, about: "Composite" }, dji: { n: "Dow", dp: 0, about: "30 companies" }, rut: { n: "Russell 2000", dp: 0, about: "smaller companies" }, vix: { n: "VIX", dp: 1, pt: 1, about: "expected stock swings" }, oil: { n: "WTI crude", dp: 2, pre: "$" }, usd: { n: "Dollar index", dp: 1, about: "against six currencies" }, btc: { n: "Bitcoin", dp: 0, pre: "$" }, y10: { n: "10-year yield", dp: 2, suf: "%", pt: 1 },
  spy: { n: "S&P 500 fund", dp: 2, pre: "$", about: "SPY" }, qqq: { n: "Nasdaq 100 fund", dp: 2, pre: "$", about: "QQQ" }, dia: { n: "Dow fund", dp: 2, pre: "$", about: "DIA" }, iwm: { n: "Small-company fund", dp: 2, pre: "$", about: "IWM" }, tlt: { n: "Long Treasury fund", dp: 2, pre: "$", about: "TLT" }, gld: { n: "Gold fund", dp: 2, pre: "$", about: "GLD" }, uso: { n: "Oil fund", dp: 2, pre: "$", about: "USO" }, uup: { n: "Dollar fund", dp: 2, pre: "$", about: "UUP" },
  cpi: { n: "Inflation", dp: 1, suf: "%", pt: 1, about: "CPI, over a year" }, unrate: { n: "Unemployment", dp: 1, suf: "%", pt: 1, about: "of the labor force" }, jobs: { n: "Jobs added", dp: 0, suf: "k", pt: 1, about: "in the month" }, ffr: { n: "Fed funds rate", dp: 2, suf: "%", pt: 1, about: "effective rate" }
};
/* the economic calendar: each release's name, what it is, and where its agency publishes it. When and what come from news/src/econ.js */
var WORLD_EVENTS = {
  cpi: { n: "Consumer prices (CPI)", u: "https://www.bls.gov/cpi/", big: 1, what: "What city households pay for a basket of goods and services. Core leaves out food and energy, whose prices jump around, and shows the trend better." },
  pce: { n: "PCE prices, income and spending", u: "https://www.bea.gov/data/personal-consumption-expenditures-price-index", big: 1, what: "What people earned and spent, and the prices they paid. The Fed's 2% target is for this price index, and core PCE is the figure it watches most." },
  jobs: { n: "Jobs report", u: "https://www.bls.gov/ces/", big: 1, what: "Jobs added by employers outside farming, the unemployment rate and hourly pay. It is the broadest monthly look at the economy and often moves markets most." },
  gdp: { n: "GDP", u: "https://www.bea.gov/data/gdp/gross-domestic-product", big: 1, what: "The value of everything the economy made, after inflation, as a yearly rate. Each quarter is estimated three times as more data arrives." },
  fomc: { n: "Fed rate decision", u: "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm", big: 1, what: "The Fed's committee sets its target range for the overnight rate. The statement comes at 2:00 PM in New York and the press conference half an hour later." },
  retail: { n: "Retail sales", u: "https://www.census.gov/retail/sales.html", big: 1, what: "What shops, websites and restaurants sold, not adjusted for inflation. Consumer spending is about two thirds of GDP." },
  ppi: { n: "Producer prices (PPI)", u: "https://www.bls.gov/ppi/", big: 1, what: "What businesses are paid for what they sell. Some of its parts go straight into the PCE index, so forecasters read it closely." },
  claims: { n: "Jobless claims", u: "https://www.dol.gov/ui/data.pdf", what: "How many people filed for unemployment benefits last week. It is one of the fastest signs of layoffs." },
  jolts: { n: "Job openings (JOLTS)", u: "https://www.bls.gov/jlt/", what: "Open jobs, hires and quits. Many openings for each person out of work means a tight labor market." },
  adp: { n: "ADP private jobs", u: "https://adpemploymentreport.com/", what: "Private jobs counted from ADP's payroll records. It usually comes before the jobs report and often disagrees with it." },
  durable: { n: "Durable goods orders", u: "https://www.census.gov/manufacturing/m3/", what: "New orders for goods made to last three years or more. Aircraft orders make the total swing." },
  industry: { n: "Industrial production", u: "https://www.federalreserve.gov/releases/g17/current/", what: "What factories, mines and utilities made, and how much of their capacity is in use." },
  starts: { n: "Housing starts and permits", u: "https://www.census.gov/construction/nrc/", what: "Homes begun and homes approved. Building reacts early to interest rates." },
  newhomes: { n: "New home sales", u: "https://www.census.gov/construction/nrs/", what: "Newly built homes sold, counted when the contract is signed." },
  existing: { n: "Existing home sales", u: "https://www.nar.realtor/research-and-statistics/housing-statistics/existing-home-sales", what: "Homes resold, counted when the sale closes, so it reflects mortgage rates of a month or two before." },
  prices: { n: "Home prices (Case-Shiller)", u: "https://www.spglobal.com/spdji/en/index-family/indicators/sp-corelogic-case-shiller/", what: "Prices of the same homes sold again, averaged over three months." },
  trade: { n: "Trade balance", u: "https://www.bea.gov/data/intl-trade-investment/international-trade-goods-and-services", what: "Exports minus imports. Below zero is a deficit." },
  building: { n: "Construction spending", u: "https://www.census.gov/construction/c30/c30index.html", what: "What was spent on building, private and public." },
  import: { n: "Import prices", u: "https://www.bls.gov/mxp/", what: "What the US pays for goods from abroad, before tariffs." },
  eci: { n: "Employment cost index", u: "https://www.bls.gov/eci/", what: "Pay and benefits for the same mix of jobs, so it measures wage growth better than average pay." },
  product: { n: "Productivity", u: "https://www.bls.gov/productivity/", what: "Output for each hour worked. When it grows, pay can rise without pushing up prices." },
  mood: { n: "Consumer sentiment", u: "https://www.sca.isr.umich.edu/", what: "The University of Michigan's survey of how people see their finances and the economy, with the inflation they expect." }
};
/* what each number is, for its own page */
var WORLD_ABOUT = {
  spx: "About 500 of the largest US companies, weighted by their market value, so the biggest few move it most. It is the usual yardstick for how US stocks are doing.",
  ndq: "Every company listed on the Nasdaq, about 3,000, weighted by market value. The largest technology companies make up much of it, so it often moves more than the S&P 500.",
  dji: "Thirty large US companies, weighted by the price of one share and not by size, so a company with a high share price counts for more. It is the oldest of the big indexes and the narrowest.",
  rut: "About 2,000 smaller US companies. They borrow more and sell more at home, so the index reacts to US rates and growth.",
  vix: "The size of the swings in the S&P 500 that option prices imply for the next 30 days, as a yearly rate. It rises when investors pay up for protection. It says nothing about direction.",
  oil: "The price of a barrel of West Texas Intermediate, the main US crude, for delivery next month. It feeds into gasoline, freight and air fares, and so into headline inflation.",
  usd: "The dollar against six currencies: the euro, yen, pound, Canadian dollar, Swedish krona and Swiss franc. The euro is more than half of it.",
  btc: "The price of one bitcoin in dollars. It trades every hour of every day, so its last close is only a point on a moving line.",
  y10: "What the US Treasury pays to borrow for ten years. Mortgages and company debt are priced off it, and it holds what investors expect of growth, inflation and the Fed.",
  cpi: "How much more the average city household's basket costs than a year ago, from the consumer price index. The Fed's own target is 2% on a related measure, the PCE index.",
  unrate: "The share of people working or looking for work who have no job. People who have stopped looking are not counted.",
  jobs: "How many more jobs employers outside farming had than the month before. Early figures are revised twice, often by tens of thousands.",
  spy: "A fund that holds the S&P 500. Its price is about a tenth of the index and moves with it all day.", qqq: "A fund that holds the 100 largest companies on the Nasdaq outside finance, so technology leads it.", dia: "A fund that holds the 30 companies of the Dow. Its price is about a hundredth of the index.",
  iwm: "A fund that holds about 2,000 smaller US companies. They borrow more and sell more at home, so it reacts to US rates and growth.", tlt: "A fund that holds Treasury bonds of 20 years and longer. It falls when long rates rise.", gld: "A fund that holds gold bars. Gold pays no interest, so it often falls when real rates rise.",
  uso: "A fund that holds crude oil futures. It follows oil from day to day but drifts away from it over months, as contracts are rolled.", uup: "A fund that rises with the dollar against six other currencies.",
  ffr: "What banks charge each other to borrow overnight. The Fed sets a target range and steers this rate inside it, and other short rates follow."
};
var WORLD_CARD_OF = { spx: "expected", vix: "vix-daily", oil: "oil-cpi", usd: "dollar", y10: "bond-price", cpi: "cpi-level", unrate: "unrate", jobs: "payrolls", ffr: "fedfunds" };
var WORLD_NEWS = { markets: "Markets", economy: "Economy", world: "World", tech: "Technology", hockey: "Hockey" };
function wdNum(x) { return typeof x === "number" && isFinite(x) ? x : null; }
function wdDay(x) { return /^\d{4}-\d\d-\d\d$/.test(x) ? x : ""; }
/* only what the page knows how to show, and only https links: the headlines are other people's words */
function wdNorm(x) {
  if (!x || typeof x !== "object" || !wdNum(x.at)) return null;
  var nums = function (l) { return (Array.isArray(l) ? l : []).filter(function (q) { return q && WORLD_SERIES[q.id] && wdNum(q.v) != null && wdDay(q.d); }).map(function (q) { 
    var h = (Array.isArray(q.h) ? q.h : []).filter(function (x) { return Array.isArray(x) && wdDay(x[0]) && wdNum(x[1]) != null; }).slice(-260).map(function (x) { return [x[0], x[1]]; });
    return { id: q.id, v: q.v, p: wdNum(q.p), d: q.d, t: wdNum(q.t) || 0, live: q.live === true, h: h.length > 2 ? h : null };
  }); };
  var c = x.curve, y = c && wdDay(c.d) && Array.isArray(c.y) ? c.y.filter(function (p) { return Array.isArray(p) && typeof p[0] === "string" && wdNum(p[1]) != null; }).map(function (p) { return [p[0].slice(0, 4), p[1]]; }) : [];
  return { v: 1, at: x.at, quotes: nums(x.quotes), macro: nums(x.macro), curve: y.length > 2 ? { d: c.d, y: y } : null,
    cal: (Array.isArray(x.cal) ? x.cal : []).filter(function (e) { return e && WORLD_EVENTS[e.id] && wdNum(e.at); }).slice(0, 120).map(function (e) { return { id: e.id, at: e.at, out: e.out === true, per: String(e.per || "").slice(0, 30), v: (Array.isArray(e.v) ? e.v : []).filter(Array.isArray).slice(0, 6).map(function (r) { var g = r[3], row = r.slice(0, 3).map(function (t) { return String(t).slice(0, 40); }); if (g && Array.isArray(g.h)) row.push({ f: String(g.f).slice(0, 4), bar: g.bar === true, h: g.h.filter(function (x) { return Array.isArray(x) && wdDay(x[0]) && wdNum(x[1]) != null; }).slice(-60) }); return row; }) }; }).sort(function (a, b) { return a.at - b.at; }),
    keys: { fred: !!(x.keys && x.keys.fred), finnhub: !!(x.keys && x.keys.finnhub) },
    news: (Array.isArray(x.news) ? x.news : []).filter(function (n) { return n && WORLD_NEWS[n.k] && typeof n.t === "string" && n.t && /^https:\/\//.test(n.u); }).slice(0, 40).map(function (n) { return { k: n.k, t: n.t.slice(0, 220), x: String(n.x || "").slice(0, 300), u: n.u, s: String(n.s || "").slice(0, 40), at: wdNum(n.at) || 0 }; }) };
}
/* the public file and the connector's answer as one: the newer of a number both have, every headline, newest first */
/* prices of this moment over the last full answer. Each keeps its past, with the day's last point moved */
function wdLive(W, list) {
  wdNorm({ at: 1, quotes: list }).quotes.forEach(function (n) {
    var q = W.quotes.filter(function (x) { return x.id === n.id; })[0]; if (!q) { W.quotes.push(n); return; }
    if (n.t < q.t) return;
    if (q.h) q.h = q.h.filter(function (x) { return x[0] < n.d; }).concat([[n.d, n.v]]).slice(-260);
    q.p = n.p == null ? q.p : n.p; q.v = n.v; q.d = n.d; q.t = n.t; q.live = n.live;
  });
  return W;
}
/* a release whose hour has come and whose figure has not */
function wdWaiting(W, now) { return !!W && W.cal.some(function (e) { return !e.out && e.v.length && e.at <= now && now - e.at < 3 * 36e5; }); }
function wdJoin(a, b) {
  if (!a || !b) return a || b || null;
  var both = function (p) { var by = {}; a[p].concat(b[p]).forEach(function (q) { if (!by[q.id] || q.d >= by[q.id].d) by[q.id] = q; }); return Object.keys(by).map(function (k) { return by[k]; }); };
  return { v: 1, at: Math.max(a.at, b.at), quotes: both("quotes"), macro: both("macro"), cal: b.cal.length ? b.cal : a.cal, keys: b.keys, curve: !a.curve || b.curve && b.curve.d > a.curve.d ? b.curve : a.curve, news: a.news.concat(b.news).sort(function (x, y) { return y.at - x.at; }) };
}
function wdFmt(id, v) {
  var S = WORLD_SERIES[id], s = Math.abs(v).toFixed(S.dp).split(".");
  s[0] = s[0].replace(/\B(?=(\d{3})+$)/g, ","); s = s.join(".");
  return (v < 0 ? "−" : "") + (S.pre || "") + s + (S.suf || "");
}
/* a release's figure, from the short code the connector sends with it: the same writing as write() in news/src/econ.js */
function wdWrite(v, f) {
  var K = { "%1": [1, 1, "", "%"], k0: [1, 0, "", "k"], t0: [1e3, 0, "", "k"], m1: [1e3, 1, "", "m"], m2: [1e3, 2, "", "m"], u2: [1e6, 2, "", "m"], b1: [1e3, 1, "$", "bn"] }[f] || [1, 1, "", ""], s = Math.abs(v / K[0]).toFixed(K[1]), p = s.split(".");
  p[0] = p[0].replace(/\B(?=(\d{3})+$)/g, ","); return (v < 0 && +s ? "−" : "") + K[2] + p.join(".") + K[3];
}
/* what a line of numbers says, in one sentence: how long since it was this high or low, or how long it has run one way.
   when(day) writes a date */
function wdSays(h, when) {
  var n = h.length - 1, v = h[n][1], i, up = 0, dn = 0; if (n < 5) return "";
  var far = Math.max(5, Math.round(n * .08));   /* a high of a few days says nothing */
  for (i = n - 1; i >= 0 && h[i][1] < v; i--); var hi = i;
  for (i = n - 1; i >= 0 && h[i][1] > v; i--); var lo = i;
  for (i = n; i > 0 && h[i][1] > h[i - 1][1]; i--) up++;
  for (i = n; i > 0 && h[i][1] < h[i - 1][1]; i--) dn++;
  if (hi < 0) return "The highest since at least " + when(h[0][0]) + "."; if (lo < 0) return "The lowest since at least " + when(h[0][0]) + ".";
  if (n - hi > far) return "The highest since " + when(h[hi][0]) + "."; if (n - lo > far) return "The lowest since " + when(h[lo][0]) + ".";
  if (up > 2) return "Up " + up + " readings in a row."; if (dn > 2) return "Down " + dn + " readings in a row.";
  var s = h.map(function (x) { return x[1]; }).sort(function (a, b) { return a - b; }), at = s.filter(function (x) { return x < v; }).length / s.length;
  return at > .75 ? "Near the top of its range since " + when(h[0][0]) + "." : at < .25 ? "Near the bottom of its range since " + when(h[0][0]) + "." : "In the middle of its range since " + when(h[0][0]) + ".";
}
/* round numbers for an axis: two to five of them, never closer than the last digit shown (least) */
function wdTicks(lo, hi, least) {
  if (!(hi > lo)) { hi = lo + 1; } var raw = Math.max((hi - lo) / 4, least || 0), p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), step = [1, 2, 5, 10].map(function (m) { return m * p; }).filter(function (s) { return s >= raw * .99; })[0], out = [];
  for (var t = Math.ceil(lo / step - 1e-9) * step; t <= hi + step * 1e-6; t += step) out.push(+t.toPrecision(10)); return out;
}
/* the change since the value before: "+0.8%" or "+0.05 pts"; dir is 1, 0 or -1 */
function wdChange(q) {
  if (q.p == null) return null;
  var S = WORLD_SERIES[q.id], x = S.pt ? q.v - q.p : q.p ? 100 * (q.v - q.p) / Math.abs(q.p) : 0, dp = S.pt ? S.dp : 1, r = +x.toFixed(dp);
  return { dir: r > 0 ? 1 : r < 0 ? -1 : 0, text: r ? (r > 0 ? "+" : "−") + Math.abs(r).toFixed(dp) + (S.pt ? (q.id === "jobs" ? "k" : " pts") : "%") : "no change" };
}
function wdCurveAt(W, label) { var p = W && W.curve && W.curve.y.filter(function (x) { return x[0] === label; })[0]; return p ? p[1] : null; }
/* the feed is late when it has not been refreshed for a day and a half (the public file is written twice a day) */
function wdLate(W, now) { return !W || now - W.at > 36 * 36e5; }

/* the questions behind the numbers. when(W): is this what today's data shows? Those come first; the rest take turns.
   src: where to read more */
function wdQuote(W, id) { return W ? W.quotes.concat(W.macro).filter(function (q) { return q.id === id; })[0] || null : null; }
var WORLD_CARDS = [
  { id: "curve-up", see: "The 10-year pays more than the 2-year today.", q: "Why do longer bonds usually pay a higher yield than short ones?", a: "Two reasons add up. Investors want extra pay, the term premium, for tying money up and carrying more price risk from rates and inflation. And a long yield reflects the average short rate expected over its life, so expected rate rises lift it too.",
    when: function (W) { var a = wdCurveAt(W, "2y"), b = wdCurveAt(W, "10y"); return a != null && b != null && b > a; } },
  { id: "curve-inv", see: "The 2-year pays more than the 10-year today.", q: "What does an inverted yield curve usually say about what investors expect?", a: "That short-term rates will fall, often because the economy is expected to slow and the Fed to cut. Inversions have come before most US recessions since the 1950s, but the gap has ranged from months to about two years, so it is a poor timer.",
    when: function (W) { var a = wdCurveAt(W, "2y"), b = wdCurveAt(W, "10y"); return a != null && b != null && b < a; } },
  { id: "vix-high", see: "The VIX is above 25 today.", q: "What does the VIX measure, and what does a high reading mean?", a: "The swings in the S&P 500 that option prices imply for the next 30 days, as a yearly rate. A high reading means protection is expensive. It tells you the size of the moves expected, not their direction.",
    when: function (W) { var q = wdQuote(W, "vix"); return !!q && q.v > 25; } },
  { id: "vix-daily", see: "The VIX is quoted as a yearly number.", q: "How do you turn a VIX of 16 into an expected daily move?", a: "Divide by the square root of the trading days in a year, about 252, so by roughly 16. A VIX of 16 implies a one-standard-deviation day of about 1%.",
    when: function (W) { var q = wdQuote(W, "vix"); return !!q && q.v <= 25; } },
  { id: "bond-price", see: "The 10-year yield moved since the day before.", q: "When yields rise, what happens to the price of bonds already issued, and why?", a: "It falls. Their payments are fixed, so the price has to drop until a buyer earns the new, higher yield. The longer the bond's duration, the bigger the drop.",
    when: function (W) { var q = wdQuote(W, "y10"); return !!q && q.p != null && Math.abs(q.v - q.p) >= 0.05; } },
  { id: "oil-cpi", see: "Oil moved more than 3% since the day before.", q: "Why does an oil price jump raise headline inflation more than core inflation?", a: "Headline CPI counts energy directly; core leaves out food and energy. Oil reaches core only indirectly and more slowly, through costs such as freight and air fares.",
    when: function (W) { var q = wdQuote(W, "oil"); return !!q && q.p > 0 && Math.abs(q.v / q.p - 1) > 0.03; } },
  { id: "real-rate", see: "Compare the Fed funds rate with inflation.", q: "What is a real interest rate, and why does it matter more than the nominal one?", a: "Roughly the nominal rate minus expected inflation. It measures what borrowing truly costs in goods, so it is what drives saving, investment and how tight policy is.",
    when: function (W) { return !!wdQuote(W, "ffr") && !!wdQuote(W, "cpi"); } },
  { id: "cpi-level", see: "Inflation is a rate of change.", q: "If inflation falls from 4% to 2%, what happens to prices?", a: "They keep rising, only more slowly. That is disinflation. Prices fall only when inflation is below zero, which is deflation." },
  { id: "unrate", see: "The unemployment rate has two moving parts.", q: "How can the unemployment rate fall in a month when nobody finds a job?", a: "People without work who stop looking leave the labor force, so they no longer count as unemployed. That is why it is read next to the participation rate." },
  { id: "payrolls", see: "Jobs added comes from a survey of employers.", q: "Why can payrolls and the unemployment rate disagree in the same month?", a: "They come from different surveys. Payrolls count jobs at employers; the rate comes from asking households. Someone with two jobs counts twice in the first and once in the second, and both have sampling error." },
  { id: "dollar", see: "The dollar index weighs the dollar against trading partners.", q: "How does a stronger dollar tend to affect US exports and import prices?", a: "Exports cost more for foreign buyers, so they tend to weaken. Imports get cheaper in dollars, which pulls a little on inflation." },
  { id: "expected", see: "Markets often shrug at big news.", q: "Why can a stock fall on good earnings news?", a: "The price already held what investors expected. Only the surprise moves it, so good results that are less good than hoped can push it down." },
  { id: "termsum", see: "A yield is an average of what comes next.", q: "If the one-year rate is 4% and the two-year is 5%, what one-year rate a year from now does that imply, leaving out any term premium?", a: "About 6%. Two years at 5% must match one year at 4% and then the forward rate: 1.05² ÷ 1.04 is about 1.06." },
  { id: "fedfunds", see: "The Fed sets one very short rate.", q: "The Fed moves an overnight rate. How does that reach a 30-year mortgage?", a: "Through expectations. Long rates reflect the short rates expected over their life plus a premium. A cut everyone expected may not move mortgages at all, and they can even rise if investors come to expect more inflation." }
];
function wdCard(id) { return WORLD_CARDS.filter(function (c) { return c.id === id; })[0] || null; }
/* today's question: one the data shows and that is not kept yet, then any not kept, in turns by the day. null once all are kept */
function wdPick(W, kept, key) {
  var open = WORLD_CARDS.filter(function (c) { return !kept[c.id]; }), live = W ? open.filter(function (c) { return c.when && c.when(W); }) : [], rest = open.filter(function (c) { return !c.when; });
  var pool = live.length ? live : rest; if (!pool.length) return null;
  var p = key.split("-"); return pool[Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5) % pool.length];
}

if (typeof module !== "undefined") module.exports = { WORLD_SERIES: WORLD_SERIES, WORLD_CARDS: WORLD_CARDS, WORLD_ABOUT: WORLD_ABOUT, WORLD_CARD_OF: WORLD_CARD_OF, WORLD_NEWS: WORLD_NEWS, wdNorm: wdNorm, wdJoin: wdJoin, wdLive: wdLive, wdWrite: wdWrite, wdSays: wdSays, wdTicks: wdTicks, wdWaiting: wdWaiting, WORLD_EVENTS: WORLD_EVENTS, wdFmt: wdFmt, wdChange: wdChange, wdLate: wdLate, wdPick: wdPick, wdCard: wdCard, wdCurveAt: wdCurveAt };
