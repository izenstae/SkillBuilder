const { wdWrite } = require("../sb/world.js");
/* Made-up news, prices, goals and tasks, for the smoke test and the screenshots in the README. Nothing here is real data. */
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
module.exports = { sampleWorld, sampleLife, sampleSchwab };
