/* the portfolio: reading Schwab's file, adding it all up, and what is kept. Every holding here is made up */
const F = require("../sb/folio.js"), L = require("../sb/life.js"); let n = 0, fails = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("  FAIL " + m); } }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ": " + JSON.stringify(a) + " is not " + JSON.stringify(b)), near = (a, b, m) => ok(Math.abs(a - b) < 1e-6, m + ": " + a + " is not " + b);
eq(["$1,234.50", "-$3.10", "$-250.00", "(12)", "+0.4%", "--", "N/A", "Incomplete", "", "0"].map(F.foNum), [1234.5, -3.1, -250, -12, 0.4, null, null, null, null, 0], "numbers the way Schwab writes them");
eq(["Individual ...123", "Roth Contributory IRA ...9876", "Trust XXXX-1234", "1234-5678", "401(k) plan ...22"].map(F.foAcct), ["Individual", "Roth Contributory IRA", "Trust", "Schwab", "401(k) plan"], "an account's name without its number");
eq(["BRK/B", "brk-b", "SWPPX", "AAPL 12/18/2026 250.00 C", "912828ZT0", "<b>"].map(F.foTicker), ["BRK.B", "BRK.B", "SWPPX", "", "", ""], "tickers");
const H = '"Symbol","Description","Qty (Quantity)","Price","Price Chng % (Price Change %)","Price Chng $ (Price Change $)","Mkt Val (Market Value)","Day Chng % (Day Change %)","Day Chng $ (Day Change $)","Cost Basis","Gain % (Gain/Loss %)","Gain $ (Gain/Loss $)","Ratings","Reinvest?","Reinvest Capital Gains?","% of Acct (% of Account)","Security Type"', pad = ',"","","","","","","","","","","","","","","",""';
const row = (s, d, q, p, mv, c, k) => [s, d, q, p, "0.4%", "$1.70", mv, "0.4%", "$20.40", c, "--", "--", "--", "No", "N/A", "10%", k].map(x => '"' + x + '"').join(",");
const one = ['"Positions for account Individual ...987 as of 04:10 PM ET, 2026/12/24"' + pad, '""' + pad, H,
  row("MSFT", "MICROSOFT CORP", "12", "$400.00", "$4,800.00", "$3,600.00", "Equity"), row("BRK/B", "BERKSHIRE HATHAWAY INC, CLASS B", "5", "$500.00", "$2,500.00", "$1,750.00", "Equity"),
  row("SWPPX", "SCHWAB S&P 500 INDEX", "50.5", "$10.00", "$505.00", "Incomplete", "Mutual Fund"), row("BTC", "GRAYSCALE BITCOIN MINI TRUST", "10", "$40.00", "$400.00", "$300.00", "ETFs & Closed End Funds"),
  row("AAPL 12/18/2027 250.00 C", "CALL APPLE INC", "1", "$3.10", "$310.00", "$200.00", "Option"), row("Cash & Cash Investments", "--", "--", "--", "$1,000.00", "--", "Cash and Money Market"), row("Account Total", "--", "--", "--", "$9,515.00", "$5,850.00", "--")].join("\r\n");
const G = F.foParse("\uFEFF" + one), A = G.accounts[0];
eq([G.day, G.accounts.length, A.name, A.rows.map(r => r.sym), A.rows.map(r => r.kind)], ["2026-12-24", 1, "Individual", ["MSFT", "BRK.B", "SWPPX", "BTC", "AAPL 12/18/2027 250.00 C", "Cash"], ["stock", "stock", "fund", "fund", "other", "cash"]], "one account's file");
near(A.sum, A.total, "what was read adds up to the file's own total"); eq([A.rows[2].cost, A.rows[4].px], [null, 310], "a cost Schwab does not know is not made up, and an option is worth its 100 shares");
ok(!/987/.test(JSON.stringify(G)), "the account number is gone");
/* every account, the older column names in another order, a date the other way round, two accounts with one name */
const all = ['"Positions for CUSTACCS as of 04:10 PM ET, 01/15/2027"', "", '"Individual ...111"', '"Symbol","Description","Price","Quantity","Market Value","Cost Basis","Security Type",', '"AMD","ADVANCED MICRO DEVICES","$100.00","8","$800.00","$880.00","Equity",', '"Account Total","--","--","--","$800.00","$880.00","--",', "", '"Individual ...222"', '"Symbol","Description","Price","Quantity","Market Value","Cost Basis","Asset Type"', '"AMD","ADVANCED MICRO DEVICES","$100.00","2","$200.00","$100.00","Equity"', '"SWVXX","SCHWAB VALUE ADVANTAGE MONEY","$1.00","1,500","$1,500.00","--","Money Market Fund"', '"Account Total","--","--","--","$1,900.00","$100.00","--"'].join("\n");
const M = F.foParse(all); eq([M.day, M.accounts.map(a => a.name), M.accounts.map(a => a.rows.length), M.accounts[1].rows[1].kind], ["2027-01-15", ["Individual", "Individual 2"], [1, 2], "cash"], "all accounts in one file");
ok(M.accounts[1].sum !== M.accounts[1].total, "and one that does not add up can be told");
ok([F.foParse(""), F.foParse("Date,Action,Symbol\n1,Buy,X"), F.foParse("<html>"), F.foParse('"Symbol","Description"\n"A","B"')].every(x => x.err), "other files are refused");
/* saving: a newer file replaces its own account only, and Bitcoin added by hand stays */
const id = F.foId("Added by hand", "btc"), hand = { [id]: { id, acct: "Added by hand", sym: "BTC", name: "Bitcoin", kind: "btc", q: 0.1, cost: 5000, src: "hand", at: 1 } };
let S = Object.assign({}, hand, F.foTake({}, G, 10)); eq(F.foList(S).length, 7, "all saved"); ok(F.foId("a", "btc", "BTC") !== F.foId("a", "fund", "BTC"), "Bitcoin and the fund called BTC are two things");
const later = F.foParse(one.split("\r\n").filter(l => !/MSFT/.test(l)).join("\n").replace("2026/12/24", "2027/01/05")); S = Object.assign({}, S, F.foTake(S, later, 20));
eq([F.foList(S).some(h => h.sym === "MSFT"), F.foList(S).length], [false, 6], "sold since: gone with the next file"); S = Object.assign({}, S, F.foTake(S, M, 30)); eq(F.foList(S).filter(h => h.src === "file" && h.acct === "Individual").map(h => h.sym), ["AMD"], "each account is replaced by its own file");
/* across devices: either order gives the same, and what was sold does not come back from an old copy */
const a = L.lfNorm({ holds: Object.assign({}, hand, F.foTake({}, G, 10)) }), b = L.lfNorm({ holds: Object.assign({}, a.holds, F.foTake(a.holds, later, 20)) });
eq(L.lfCanon(L.lfMerge(a, b)), L.lfCanon(L.lfMerge(b, a)), "the merge does not depend on the order"); ok(!F.foList(L.lfMerge(b, a).holds).some(h => h.sym === "MSFT"), "sold stays sold");
ok(L.lfNorm({ v: 1, goals: {} }).holds && !F.foList(L.lfNorm({ v: 1 }).holds).length, "a store from before has an empty portfolio");
/* adding it up */
const now = Date.parse("2027-01-05T15:00:00Z"), old = now - 4 * 864e5, today = t => now - t < 864e5, P = Object.assign({}, hand, F.foTake({}, G, 10));
eq(F.foAsk(P), ["BRK.B", "BTC", "MSFT", "SWPPX"], "prices are asked for tickers only, not options, cash or Bitcoin");
let V = F.foView(P, {}, null, today); eq([V.bare, V.old, V.day], [1, 5, null], "without prices: the file's, and Bitcoin has none"); near(V.total, 9515, "and is left out of the total");
V = F.foView(P, { MSFT: { v: 410, p: 400, t: now }, SWPPX: { v: 11, p: 10, t: old }, "BRK.B": { v: 500, p: 500, t: now } }, { v: 90000, p: 80000, t: now }, today); const by = k => V.rows.find(r => r.sym === k);
near(V.total, 12 * 410 + 2500 + 50.5 * 11 + 400 + 310 + 1000 + 9000, "live prices where there are some, the file's where not"); near(V.day.v, 120 + 1000, "today's change leaves out a price from days ago"); ok(V.day.today && !V.day.all, "and says so");
near(V.day.pct, 100 * 1120 / (V.total - 1120), "as a share of what it was worth before"); near(by("Bitcoin").part, 100 * 9000 / V.total, "a share of the whole"); near(V.kinds.reduce((s, k) => s + k.part, 0), 100, "the mix adds up"); eq(V.rows[0].sym, "Bitcoin", "largest first");
near(V.gain.v, 4920 - 3600 + 2500 - 1750 + 400 - 300 + 310 - 200 + 9000 - 5000, "the gain counts only what has a cost"); ok(!V.gain.all && by("SWPPX").gain === null, "and says that some has none");
V = F.foView(P, { MSFT: { v: 410, p: 400, t: old } }, null, today); ok(!V.day.today && Math.abs(V.day.v - 120) < 1e-6, "on a day nothing traded: the last day's change, as such");
V = F.foView(F.foTake({}, M, 1), {}, null, today); eq([V.rows.find(r => r.sym === "AMD").q, V.rows.find(r => r.sym === "AMD").accts.length], [10, 2], "the same stock in two accounts is one row");
V = F.foView({}, {}, null, today); eq([V.rows.length, V.total, V.day, V.gain], [0, 0, null, null], "nothing held");
eq([F.foMoney(1234567.891), F.foMoney(-3.5, true), F.foMoney(2, true), F.foMoney(-0.001, true), F.foPct(-1.26, true), F.foPct(0.01, true), F.foPct(0.01), F.foQty(0.00000012), F.foQty(1234.5)], ["$1,234,567.89", "−$3.50", "+$2.00", "$0.00", "−1.3%", "0.0%", "under 0.1%", "0.00000012", "1,234.5"], "how it is written");
console.log("sb_folio: " + n + " checks, " + fails + " failed"); process.exit(fails ? 1 : 0);
