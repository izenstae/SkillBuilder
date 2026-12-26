const { wdWrite } = require("../sb/world.js");
/* Made-up news, prices, goals, tasks and health, for the smoke test and the screenshots in the README. Nothing here is real data. */
const day = (now, n) => { const d = new Date(now); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const at = (now, n, h, m) => { const d = new Date(now); d.setDate(d.getDate() + n); d.setHours(h, m, 0, 0); return d.getTime(); };
/* a steady walk, the same on every run */
function walk(now, last, step) { const h = []; let v = last; for (let i = 0; i < 250; i++) { h.unshift([day(now, -i), Math.round(v * 100) / 100]); v += step * (Math.sin(i * 1.7) + Math.cos(i * .53) - .12); } return h; }
/* full: with what the connector adds. out: the day's release is published */
function sampleWorld(now, full, out) {
  const q = (id, v, step, live) => { const h = walk(now, v, step); return { id, v, p: h[248][1], d: day(now, 0), t: now - 40000, live: !!live, h }; };
  const mon = (id, v, p) => ({ id, v, p, d: day(now, -40).slice(0, 8) + "01", h: Array.from({ length: 24 }, (_, i) => [day(now, -40 - 30 * (23 - i)).slice(0, 8) + "01", Math.round((v + Math.sin(i) * Math.abs(v) * .06 * (23 - i) / 12) * 10) / 10]) });
  const news = [["markets", "Sample headline: stocks end the week near a record", "A made-up summary line, the way the feed gives one."], ["economy", "Sample headline: hiring cools as firms hold on to staff", "A made-up summary line about the economy."], ["world", "Sample headline: trade talks resume after a long pause", "A made-up summary line about the world."], ["tech", "Sample headline: chip maker plans a new plant", "A made-up summary line about technology."], ["hockey", "Sample headline: overtime winner ends a long streak", "A made-up summary line about hockey."], ["markets", "Sample headline: bond yields slip before the data", "A made-up summary line about bonds."]]
    .map((n, i) => ({ k: n[0], t: n[1], x: n[2], u: "https://example.com/" + i, s: "Sample", at: now - (i + 1) * 37 * 60000 }));
  const y = [["3m", 3.71], ["1y", 3.62], ["2y", 3.55], ["5y", 3.74], ["10y", 4.16], ["20y", 4.72], ["30y", 4.79]];
  const F = (l, v, f, bar, amp) => { const h = Array.from({ length: 36 }, (_, i) => [day(now, -40 - 30 * (35 - i)).slice(0, 8) + "01", Math.round((v + (Math.sin(i * .9) + Math.cos(i * .37) * 1.6) * amp * (i < 35 ? 1 : 0)) * 100) / 100]); return [l, wdWrite(h[35][1], f), wdWrite(h[34][1], f), { f, bar: !!bar, h }]; };
  const pce = o => ({ id: "pce", at: at(now, 0, 0, 0) + (o ? 1 : 864e5 - 6e4), out: !!o, per: o ? "November" : "October", v: [F("Prices, over a year", o ? 2.8 : 2.7, "%1", 0, .25), F("Core, over a year", 2.8, "%1", 0, .2), F("Core, in the month", .2, "%1", 1, .06), F("Spending, in the month", .4, "%1", 1, .15), F("Income, in the month", .3, "%1", 1, .12)] });
  return { v: 1, at: now, quotes: [q("y10", 4.16, .02)].concat(full ? [q("spx", 6931.05, 18), q("ndq", 23610.4, 90), q("dji", 48710.9, 160), q("rut", 2534.3, 11), q("spy", 690.31, 1.8, true), q("qqq", 623.9, 2.2, true), q("iwm", 251.4, 1, true), q("btc", 88412, 700, true), q("vix", 14.2, .3), q("oil", 58.35, .5)] : []), curve: { d: day(now, -1), y },
    macro: [mon("cpi", 2.7, 3), mon("unrate", 4.6, 4.4), mon("jobs", 64, -105), q("ffr", 3.63, 0)], news: full ? news : news.slice(1, 2),
    cal: [pce(out), { id: "claims", at: at(now, -2, 7, 30), out: true, per: "week to Dec 19", v: [["New claims", "214k", "224k"], ["Still claiming", "1,923k", "1,885k"]] }, { id: "jobs", at: at(now, 3, 7, 30), out: false, per: "November", v: [F("Jobs added", 64, "k0", 1, 60), F("Unemployment", 4.6, "%1", 0, .12), F("Hourly pay, in the month", .1, "%1", 1, .08)] }, { id: "cpi", at: at(now, 6, 7, 30), out: false, per: "November", v: [["Prices, over a year", "2.7%", "3.0%"]] }, { id: "fomc", at: at(now, 12, 13, 0), out: false, per: "", v: [] }], keys: { fred: !!full, finnhub: !!full } };
}
function sampleLife(now) {
  const D = n => day(now, n), G = (id, title, area, kind, ref, n) => ({ id, title, area, kind, ref, n, on: D(-60), done: "", at: now, ord: 1 }), S = (id, g, text, min, d, done) => ({ id, g, text, min, day: d, done: done || "", at: now }), T = (id, text, due, done) => ({ id, text, due, done: done || "", at: now });
  const by = l => l.reduce((a, x) => { a[x.id] = x; return a; }, {}), days = {}; for (let i = 1; i < 15; i++) if (i !== 9) days[D(-i)] = { at: now };
  const past = []; for (let i = 0; i < 16; i++) if (i % 5) past.push(S("p" + i, "g2", "Sample step " + (i + 1), 30, D(-3 * i - 2), D(-3 * i - 2)));
  return { goals: by([G("g1", "Speak Swedish at dinner", "learning", "course", "sv", 3), G("g2", "Land a summer internship", "career", "steps", "", 0), G("g3", "Read five days a week", "learning", "read", "", 5), G("g4", "Cook at home more", "life", "steps", "", 0)]),
    steps: by(past.concat([S("s1", "g2", "Draft the cover letter", 45, D(0)), S("s2", "g2", "Ask Sam for a reference", 15, D(2)), S("s3", "g4", "Plan three dinners", 15, D(0), D(0))])),
    todos: by([T("t1", "Return the library books", D(0)), T("t2", "Book the dentist", ""), T("t3", "Buy a gift for Mom", D(2)), T("t4", "Pay the phone bill", D(0), D(0))]), days };
}
/* a positions file the way Schwab writes one */
function sampleSchwab() {
  const row = a => a.map(x => '"' + x + '"').join(","), r = (s, d, q, p, c, k) => row([s, d, q, "$" + p.toFixed(2), "$" + (q * p).toFixed(2), c == null ? "Incomplete" : "$" + c.toFixed(2), k]);
  return [row(["Positions for account Individual ...987 as of 04:10 PM ET, 2026/12/24"]), "", row(["Symbol", "Description", "Qty (Quantity)", "Price", "Mkt Val (Market Value)", "Cost Basis", "Security Type"]),
    r("MSFT", "MICROSOFT CORP", 8, 500, 3100, "Equity"), r("SCHB", "SCHWAB US BROAD MARKET ETF", 220, 27.5, 5200, "ETFs & Closed End Funds"), r("SWISX", "SCHWAB INTERNATIONAL INDEX", 70.25, 26.4, null, "Mutual Fund"), row(["Cash & Cash Investments", "--", "--", "--", "$640.18", "--", "Cash and Money Market"]), row(["Account Total", "--", "--", "--", "$" + (4000 + 6050 + 70.25 * 26.4 + 640.18).toFixed(2), "--", "--"])].join("\r\n");
}
/* five months of made-up money, saved the way the app saves it: pay every two weeks, rent, two cards, a loan and a budget */
function sampleMoney(now) {
  const { fnLines, fnGuess, fnAdd } = require("../sb/finance.js"), L = fnLines({}), t0 = day(now, 0), txns = {}, by = l => l.reduce((a, x) => { a[x.id] = Object.assign({ at: now }, x); return a; }, {}); let n = 0;
  const put = (d, a, name, v, c) => { if (d > t0) return; const id = "f" + (n++).toString(36); txns[id] = { id, d, n: name, v: Math.round(v * 100) / 100, a, c: c === undefined ? fnGuess(name, "", v, a === "checking" ? "cash" : "card", {}, L) : c, src: "file", at: now }; };
  for (let m = 4; m >= 0; m--) {
    const d0 = new Date(now), k = (x => day(x, 0).slice(0, 8))(new Date(d0.getFullYear(), d0.getMonth() - m, 1, 12)), D = x => k + String(x).padStart(2, "0"), w = i => Math.sin(m * 2.3 + i * 1.7);
    put(D(1), "checking", "OAK STREET APARTMENTS RENT", -640); put(D(3), "cash-card", "PLANET FITNESS", -24.99); put(D(6), "cash-card", "SPOTIFY USA", -11.99); put(D(9), "checking", "VERIZON WIRELESS AUTOPAY", -48); put(D(15), "checking", "STUDENT LN PMT", -85); put(D(20), "checking", "MONTHLY MAINTENANCE FEE", -5);
    [2, 8, 14, 19, 25].forEach(i => put(D(i), "cash-card", i % 2 ? "TRADER JOE'S" : "FESTIVAL FOODS", -46 - 16 * w(i))); [4, 7, 11, 13, 18, 21, 23, 26].forEach(i => put(D(i), "bitcoin-card", ["BLUE CAFE", "PIZZA CORNER", "TACO HOUSE"][i % 3], -14 - 6 * w(i))); [5, 16, 24].forEach(i => put(D(i), "bitcoin-card", "KWIK TRIP", -31 - 7 * w(i)));
    put(D(12), "bitcoin-card", "CITY CINEMA", -26 - 8 * w(1)); put(D(17), "cash-card", "AMAZON MARKETPLACE", -58 - 30 * w(2)); put(D(22), "bitcoin-card", "CAMPUS HOCKEY TICKETS", -18); put(D(10), "checking", "ONLINE CREDIT CARD BILL PAYMENT", -260); put(D(10), "cash-card", "PAYMENT - THANK YOU", 260); put(D(12), "checking", "CREDIT CARD PAYMENT", -210); put(D(12), "bitcoin-card", "PAYMENT THANK YOU", 210);
    put(D(5), "checking", "SCHWAB BROKERAGE MONEYLINK", -100); put(D(28), "checking", "DIVIDEND SCHB", 21.4 + 3 * w(3)); put(D(28), "checking", "INTEREST EARNED", 1.12); if (m < 2) put(D(18), "checking", "ZELLE FROM RIVER", 35, ""); put(D(16), "bitcoin-card", "NORTHSIDE HOLDINGS", -22, "");
  }
  for (let i = 0; i < 11; i++) put(fnAdd(t0, -3 - 14 * i), "checking", "CAMPUS REC PAYROLL", 612);
  return { txns, accts: by([{ id: "checking", n: "Everyday checking", k: "cash", bal: 2140.55, day: fnAdd(t0, -1), t: now }, { id: "savings", n: "Savings", k: "save", bal: 3200, day: fnAdd(t0, -1), t: now }, { id: "cash-card", n: "Cash rewards card", k: "card", bal: 312.4, day: fnAdd(t0, -1), t: now, dd: +fnAdd(t0, 5).slice(8) }, { id: "bitcoin-card", n: "Bitcoin card", k: "card", bal: 188.1, day: fnAdd(t0, -1), t: now, dd: +fnAdd(t0, 12).slice(8) }, { id: "loan", n: "Student loan", k: "loan", bal: 6400, day: fnAdd(t0, -1), t: now }]),
    budget: by([["job", 1224], ["div", 20], ["rent", 640], ["groc", 220], ["trans", 100], ["util", 50], ["eat", 90], ["gym", 45], ["fun", 40], ["subs", 12], ["shop", 60], ["fees", 5]].map(x => ({ id: x[0], v: x[1] }))),
    books: [5, 4, 3, 2, 1].reduce((a, i) => { const d = new Date(now), k = day(new Date(d.getFullYear(), d.getMonth() - i, 28, 12), 0); a[k.slice(0, 7)] = { day: k, cash: 5200 - 260 * i, inv: 15000 - 420 * i + 90 * (i % 2), own: 0, owed: 6900 - 30 * i, at: now }; return a; }, {}) };
}
/* a checking account's file as a large bank gives it: a summary first, then the entries */
function sampleBank() {
  return ["Description,,Summary Amt.", 'Beginning balance as of 12/01/2026,,"1,000.00"', 'Total credits,,"612.00"', 'Total debits,,"-735.40"', 'Ending balance as of 12/22/2026,,"876.60"', "", "Date,Description,Amount,Running Bal.", '12/01/2026,"Beginning balance as of 12/01/2026",,"1,000.00"', '12/01/2026,"OAK STREET APARTMENTS RENT","-640.00","360.00"',
    '12/11/2026,"CAMPUS REC DES:PAYROLL ID:123456789 INDN:SAMPLE PERSON CO ID:987654321 PPD","612.00","972.00"', '12/14/2026,"KWIK TRIP 12/12 PURCHASE APPLETON WI","-31.40","940.60"', '12/20/2026,"NORTHSIDE HOLDINGS 12/19 PURCHASE","-24.00","916.60"', '12/22/2026,"Online Banking payment to CRD 1234 Confirmation# 5556667778","-40.00","876.60"'].join("\r\n");
}
/* four months of made-up mornings, the shape the WHOOP connector answers in. rough: a bad last week and a poor morning today */
function sampleHealth(now, rough) {
  const days = [], workouts = [], r = (x, d) => Math.round(x * 10 ** d) / 10 ** d, wob = (i, a, b) => (Math.sin(i * a) + Math.cos(i * b)) / 2; let was = 10;
  for (let i = 89; i >= 0; i--) {
    const wd = new Date(at(now, -i, 12, 0)).getDay(), hard = wd === 2 || wd === 4 || wd === 5, bad = rough && i < 6, need = r(8.3 + .3 * wob(i, 1.3, .4), 2), slept = r(need - .55 + 1.1 * wob(i, 2.1, .9) - (bad ? 1.3 : 0), 2), strain = r((hard ? 15.6 : 9.4) + 2.4 * wob(i, 1.9, .7), 1);
    const rec = Math.max(4, Math.min(98, Math.round(64 + 17 * (slept - need + .5) - (was > 14 ? 11 : 0) + 11 * wob(i, 2.7, 1.1) - (bad ? 12 : 0)))); was = strain;
    const bed = Math.round(1395 + 50 * wob(i, 2.4, .8) + (bad ? 40 : 0)) % 1440, wake = Math.round((bed >= 720 ? bed - 1440 : bed) + (slept + .7) * 60);
    days.push({ d: day(now, -i), rec, hrv: r(71 + (rec - 60) * .5 + 3 * wob(i, .9, 2), 1), rhr: r(51 - (rec - 60) * .09 + wob(i, 1.1, 2.2), 1), resp: r(14.6 + .2 * wob(i, 1.7, .5) + (rough && !i ? 1.3 : 0), 1), spo2: r(96.4 + .5 * wob(i, 1.2, .3), 1), skin: r(33.6 + .25 * wob(i, .8, 1.9), 1), slept, need, deep: r(slept * .2, 2), rem: r(slept * .24, 2), light: r(slept - r(slept * .2, 2) - r(slept * .24, 2), 2), awake: .7, eff: 92, bed, wake, strain: i ? strain : 4.2, kj: 9000 + Math.round(strain * 420) });
    if (hard) workouts.push({ id: "w" + i, d: day(now, -i), f: 16 * 60, min: 95, sport: wd === 5 ? "ice_hockey" : "hockey practice", strain: r(strain - 2, 1), avg: 141, max: 189, kj: 3900, zones: [4, 12, 20, 27, 24, 8] });
    if (wd === 1 || wd === 4) workouts.push({ id: "l" + i, d: day(now, -i), f: 7 * 60 + 15, min: 55, sport: "weightlifting", strain: 8.4, avg: 112, max: 161, kj: 1500, zones: [6, 22, 17, 8, 2, 0] });
  }
  return { v: 1, at: now, days, workouts, missing: [] };
}
module.exports = { sampleWorld, sampleLife, sampleSchwab, sampleMoney, sampleBank, sampleHealth };
