/* where each holding is invested: known tickers, words in a name, your own choice, and that nothing is lost or counted twice. Every holding is made up */
const F = require("../sb/folio.js"), W = require("../sb/where.js"), L = require("../sb/life.js"); let n = 0, fails = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("  FAIL " + m); } }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ": " + JSON.stringify(a) + " is not " + JSON.stringify(b)), near = (a, b, m) => ok(Math.abs(a - b) < 1e-6, m + ": " + a + " is not " + b);
/* names as a broker writes them, in capitals and cut short */
Object.entries({
  "us.large": "ISHARES CORE S&P 500 ETF;VANGUARD S&P 500 ETF;SCHWAB 1000 INDEX ETF;SCHWAB US LARGE-CAP ETF;VANGUARD MEGA CAP ETF;SPDR DOW JONES INDL AVRG ETF TR;FIDELITY 500 INDEX FUND;ISHARES RUSSELL 1000 ETF;STATE STREET SPDR PORTFOLIO S&P 500 ETF;JPMORGAN EQUITY PREMIUM INCOME ETF;VANGUARD 500 INDEX ADMIRAL",
  "us.growth": "VANGUARD GROWTH ETF;INVESCO NASDAQ 100 ETF;ISHARES RUSSELL 1000 GROWTH ETF;STATE STREET SPDR PORTFOLIO S&P 500 GROWTH ETF;SCHWAB US LARGE-CAP GROWTH INDEX;JPMORGAN NASDAQ EQUITY PREMIUM INCOME ETF;T ROWE PRICE BLUE CHIP GROWTH",
  "us.value": "SCHWAB US LARGE-CAP VALUE ETF;ISHARES RUSSELL 1000 VALUE ETF;AVANTIS US LARGE CAP VALUE ETF",
  "us.div": "VANGUARD DIVIDEND APPRECIATION ETF;ISHARES CORE HIGH DIVIDEND ETF;ISHARES CORE DIVIDEND GROWTH ETF;PROSHARES S&P 500 DIVIDEND ARISTOCRATS ETF;STATE STREET SPDR S&P DIVIDEND ETF;WISDOMTREE US QUALITY DIVIDEND GROWTH FUND;SCHWAB U.S. DIVIDEND EQUITY ETF;ISHARES CORE DIVIDEND ETF",
  "us.pick": "INVESCO S&P 500 EQUAL WEIGHT ETF;ISHARES MSCI USA QUALITY FACTOR ETF;ISHARES MSCI USA MIN VOL FACTOR ETF;ISHARES MSCI USA MOMENTUM FACTOR ETF;VANECK MORNINGSTAR WIDE MOAT ETF;PACER US CASH COWS 100 ETF;SCHWAB FUNDAMENTAL US LARGE COMPANY ETF",
  "us.mid": "VANGUARD MID-CAP ETF;SCHWAB US MID-CAP ETF;ISHARES RUSSELL MID-CAP ETF;STATE STREET SPDR S&P MIDCAP 400 ETF TRUST;VANGUARD MID CAP VALUE ETF",
  "us.small": "VANGUARD SMALL-CAP ETF;ISHARES CORE S&P SMALL-CAP ETF;AVANTIS US SMALL CAP VALUE ETF;SCHWAB SMALL-CAP INDEX;VANGUARD RUSSELL 2000 ETF;SCHWAB FUNDAMENTAL US SMALL COMPANY ETF;PACER US SMALL CAP CASH COWS 100 ETF;ISHARES MICRO-CAP ETF",
  "all.us": "ISHARES CORE S&P TOTAL US STOCK MARKET ETF;FIDELITY ZERO TOTAL MARKET INDEX FUND;ISHARES RUSSELL 3000 ETF;DIMENSIONAL US CORE EQUITY 2 ETF;AVANTIS US EQUITY ETF",
  "all.sp15": "STATE STREET SPDR PORTFOLIO S&P 1500 COMPOSITE STOCK",
  "intl.dev": "SCHWAB INTERNATIONAL EQUITY ETF;ISHARES CORE MSCI EAFE ETF;ISHARES EAFE VALUE ETF;ISHARES MSCI INTL QUALITY FACTOR ETF;ISHARES MSCI EAFE SMALL-CAP ETF;SCHWAB INTERNATIONAL SMALL-CAP EQUITY ETF;STATE STREET SPDR PORTFOLIO DEVELOPED WORLD EX-US ETF;FIDELITY INTERNATIONAL INDEX FUND;AVANTIS INTERNATIONAL SMALL CAP VALUE ETF;ISHARES CORE MSCI INTERNATIONAL DEVELOPED MARKETS ETF;VANECK MORNINGSTAR INTERNATIONAL MOAT ETF;SCHWAB FUNDAMENTAL INTERNATIONAL EQUITY ETF",
  "all.idiv": "SCHWAB INTERNATIONAL DIVIDEND EQUITY ETF;VANGUARD INTERNATIONAL HIGH DIVIDEND YIELD ETF;ISHARES INTERNATIONAL SELECT DIVIDEND ETF;VANGUARD INTERNATIONAL DIVIDEND APPRECIATION ETF",
  "all.intl": "ISHARES CORE MSCI TOTAL INTERNATIONAL STOCK ETF;FIDELITY ZERO INTERNATIONAL INDEX FUND;FIDELITY TOTAL INTERNATIONAL INDEX FUND",
  "all.world": "VANGUARD TOTAL WORLD STOCK ETF;DIMENSIONAL WORLD EQUITY ETF;ISHARES MSCI WORLD ETF",
  "intl.em": "VANGUARD FTSE EMERGING MARKETS ETF;SCHWAB EMERGING MARKETS EQUITY ETF;AVANTIS EMERGING MARKETS EQUITY ETF;ISHARES MSCI EMERG MKTS ETF;STATE STREET SPDR PORTFOLIO EMERGING MARKETS ETF;SCHWAB FUNDAMENTAL EMERGING MARKETS EQUITY ETF;WISDOMTREE EMERGING MARKETS HIGH DIVIDEND FUND",
  "intl.eu": "VANGUARD FTSE EUROPE ETF;ISHARES MSCI EUROZONE ETF;SPDR EURO STOXX 50 ETF;WISDOMTREE EUROPE HEDGED EQUITY FUND",
  "intl.jp": "WISDOMTREE JAPAN HEDGED EQUITY FUND;JPMORGAN BETABUILDERS JAPAN ETF;FRANKLIN FTSE JAPAN ETF",
  "intl.cn": "ISHARES MSCI CHINA ETF;ISHARES CHINA LARGE-CAP ETF;KRANESHARES CSI CHINA INTERNET ETF;XTRACKERS HARVEST CSI 300 CHINA A-SHARES ETF",
  "intl.ind": "ISHARES MSCI INDIA ETF;WISDOMTREE INDIA EARNINGS FUND",
  "intl.one": "ISHARES MSCI TAIWAN ETF;ISHARES MSCI BRAZIL ETF;ISHARES MSCI CANADA ETF;ISHARES MSCI MEXICO ETF;ISHARES MSCI GERMANY ETF;ISHARES MSCI UNITED KINGDOM ETF;VANGUARD FTSE PACIFIC ETF;ISHARES LATIN AMERICA 40 ETF;GLOBAL X MSCI ARGENTINA ETF;ISHARES MSCI ISRAEL ETF;VANECK VIETNAM ETF;ISHARES MSCI PACIFIC EX JAPAN ETF",
  "ind.tech": "VANGUARD INFORMATION TECHNOLOGY ETF;ISHARES SEMICONDUCTOR ETF;STATE STREET TECHNOLOGY SELECT SECTOR SPDR ETF;ISHARES EXPANDED TECH-SOFTWARE SECTOR ETF;FIDELITY MSCI INFORMATION TECHNOLOGY INDEX ETF;AMPLIFY CYBERSECURITY ETF;FIDELITY SELECT SEMICONDUCTORS",
  "ind.health": "STATE STREET HEALTH CARE SELECT SECTOR SPDR ETF;ISHARES BIOTECHNOLOGY ETF;SPDR S&P BIOTECH ETF;ISHARES US MEDICAL DEVICES ETF",
  "ind.fin": "FINANCIAL SELECT SECTOR SPDR ETF;SPDR S&P REGIONAL BANKING ETF;VANGUARD FINANCIALS ETF",
  "ind.energy": "VANGUARD ENERGY ETF;SPDR S&P OIL & GAS EXPLORATION & PRODUCTION ETF;VANECK OIL SERVICES ETF;ALERIAN MLP ETF",
  "ind.util": "VANGUARD UTILITIES ETF;UTILITIES SELECT SECTOR SPDR ETF",
  "ind.cons": "CONSUMER STAPLES SELECT SECTOR SPDR ETF;VANGUARD CONSUMER DISCRETIONARY ETF;SPDR S&P RETAIL ETF",
  "ind.indu": "INDUSTRIAL SELECT SECTOR SPDR ETF;ISHARES US AEROSPACE & DEFENSE ETF;INVESCO AEROSPACE & DEFENSE ETF;GLOBAL X US INFRASTRUCTURE DEVELOPMENT ETF",
  "ind.comm": "VANGUARD COMMUNICATION SERVICES ETF;COMMUNICATION SERVICES SELECT SECTOR SPDR ETF",
  "ind.mat": "MATERIALS SELECT SECTOR SPDR ETF;GLOBAL X COPPER MINERS ETF;GLOBAL X LITHIUM & BATTERY TECH ETF;VANECK RARE EARTH AND STRATEGIC METALS ETF",
  "ind.theme": "ARK INNOVATION ETF;ISHARES GLOBAL CLEAN ENERGY ETF;INVESCO SOLAR ETF;GLOBAL X ARTIFICIAL INTELLIGENCE & TECHNOLOGY ETF",
  "metal.gold": "SPDR GOLD MINISHARES TRUST;VANECK MERK GOLD TRUST;ABRDN PHYSICAL GOLD SHARES ETF;SPROTT PHYSICAL GOLD TRUST;GRANITESHARES GOLD TRUST;ISHARES GOLD TRUST MICRO;SPROTT PHYSICAL GLD TR",
  "metal.silver": "SPROTT PHYSICAL SILVER TRUST;ABRDN PHYSICAL SILVER SHARES ETF;SPROTT PHYSICAL SLVR",
  "all.gs": "SPROTT PHYSICAL GOLD AND SILVER TRUST",
  "metal.pt": "ABRDN PHYSICAL PALLADIUM SHARES ETF;SPROTT PHYSICAL PLATINUM AND PALLADIUM TRUST",
  "metal.mine": "VANECK JUNIOR GOLD MINERS ETF;GLOBAL X SILVER MINERS ETF;ISHARES MSCI GLOBAL GOLD MINERS ETF;AMPLIFY JUNIOR SILVER MINERS ETF;FIDELITY SELECT GOLD",
  "crypto.btc": "VANECK BITCOIN ETF;BITWISE BITCOIN ETF;ARK 21SHARES BITCOIN ETF;GRAYSCALE BITCOIN TRUST ETF;FRANKLIN BITCOIN ETF;COINSHARES BITCOIN ETF;PROSHARES BITCOIN ETF;WISDOMTREE BITCOIN FUND;INVESCO GALAXY BITCOIN ETF",
  "crypto.eth": "FIDELITY ETHEREUM FUND;GRAYSCALE ETHEREUM TRUST ETF;VANECK ETHEREUM ETF;BITWISE ETHEREUM ETF;PROSHARES ETHER ETF",
  "crypto.mix": "BITWISE 10 CRYPTO INDEX ETF;BITWISE SOLANA STAKING ETF;GRAYSCALE XRP TRUST ETF",
  "crypto.co": "VANECK DIGITAL TRANSFORMATION ETF;BITWISE CRYPTO INDUSTRY INNOVATORS ETF;COINSHARES BITCOIN MINING ETF;GLOBAL X BLOCKCHAIN ETF",
  "bond.bill": "SPDR BLOOMBERG 1-3 MONTH T-BILL ETF;ISHARES SHORT TREASURY BOND ETF;WISDOMTREE FLOATING RATE TREASURY FUND;JPMORGAN ULTRA-SHORT INCOME ETF;VANGUARD 0-3 MONTH TREASURY BILL ETF",
  "bond.treas": "VANGUARD LONG-TERM TREASURY ETF;SCHWAB SHORT-TERM US TREASURY ETF;ISHARES 7-10 YEAR TREASURY BOND ETF;ISHARES US TREASURY BOND ETF",
  "bond.broad": "ISHARES CORE US AGGREGATE BOND ETF;VANGUARD SHORT-TERM BOND ETF;FIDELITY US BOND INDEX FUND;SCHWAB US AGGREGATE BOND INDEX;PIMCO TOTAL RETURN FUND;FIDELITY TOTAL BOND ETF;ISHARES MBS ETF",
  "bond.corp": "VANGUARD INTERMEDIATE-TERM CORPORATE BOND ETF;ISHARES IBOXX $ INVESTMENT GRADE CORPORATE BOND ETF;ISHARES 1-5 YEAR INVESTMENT GRADE CORPORATE BOND ETF",
  "bond.hy": "SPDR BLOOMBERG HIGH YIELD BOND ETF;INVESCO SENIOR LOAN ETF;VANGUARD HIGH YIELD CORPORATE FUND;JANUS HENDERSON AAA CLO ETF",
  "bond.muni": "ISHARES NATIONAL MUNI BOND ETF;SCHWAB MUNICIPAL BOND ETF;SCHWAB TAX FREE BOND FUND",
  "bond.tips": "ISHARES TIPS BOND ETF;VANGUARD SHORT-TERM INFLATION-PROTECTED SECURITIES ETF;SCHWAB TREASURY INFLATION PROTECTED SECURITIES INDEX;ISHARES 0-5 YEAR TIPS BOND ETF",
  "bond.intl": "ISHARES J.P. MORGAN USD EMERGING MARKETS BOND ETF;ISHARES CORE INTERNATIONAL AGGREGATE BOND ETF",
  "re.us": "SCHWAB US REIT ETF;REAL ESTATE SELECT SECTOR SPDR ETF;ISHARES US REAL ESTATE ETF",
  "re.intl": "VANGUARD GLOBAL EX-US REAL ESTATE ETF;ISHARES GLOBAL REIT ETF;SCHWAB GLOBAL REAL ESTATE FUND",
  "com.all": "INVESCO DB COMMODITY INDEX TRACKING FUND;UNITED STATES OIL FUND LP;UNITED STATES NATURAL GAS FUND LP;INVESCO DB AGRICULTURE FUND;ISHARES S&P GSCI COMMODITY INDEXED TRUST",
  "mix.date": "SCHWAB TARGET 2060 INDEX FUND;FIDELITY FREEDOM INDEX 2065 FUND;VANGUARD TARGET RETIREMENT 2060 FUND;T ROWE PRICE RETIREMENT 2060 FUND;ISHARES LIFEPATH TARGET DATE 2065 ETF;AMERICAN FUNDS 2060 TARGET DATE",
  "mix.bal": "SCHWAB BALANCED FUND;VANGUARD WELLINGTON FUND",
  "cash.all": "SCHWAB TREASURY OBLIGATIONS MONEY FUND;SCHWAB PRIME ADVANTAGE MONEY FUND;VANGUARD FEDERAL MONEY MARKET FUND;FIDELITY GOVERNMENT MONEY MARKET",
  "lev.ndx": "PROSHARES ULTRAPRO QQQ;PROSHARES ULTRA QQQ",
  "lev.sp": "DIREXION DAILY S&P 500 BULL 3X SHARES;PROSHARES ULTRA S&P500;PROSHARES ULTRAPRO S&P500",
  "lev.inv": "PROSHARES ULTRAPRO SHORT QQQ;PROSHARES SHORT S&P500;DIREXION DAILY SEMICONDUCTOR BEAR 3X SHARES;PROSHARES ULTRASHORT S&P500",
  "lev.other": "DIREXION DAILY SEMICONDUCTOR BULL 3X SHARES;PROSHARES ULTRA SILVER;2X BITCOIN STRATEGY ETF;MICROSECTORS GOLD MINERS 3X LEVERAGED ETN;GRANITESHARES 2X LONG NVDA DAILY ETF;PROSHARES ULTRA BITCOIN ETF",
  "": "PIMCO INCOME FUND;ACME OPPORTUNITIES FUND;CAPITAL GROUP CORE PLUS"
}).forEach(([to, names]) => names.split(";").forEach(x => eq(W.whWords(x), to, x)));
Object.keys(W.WH_KNOWN).forEach(t => ok(W.whKnows(W.WH_KNOWN[t]) && F.foTicker(t) === t, "a real place for " + t));
Object.keys(W.WH_SPLITS).forEach(k => { const to = W.WH_SPLITS[k].to; near(Object.values(to).reduce((a, b) => a + b, 0), 1, k + " adds up"); ok(Object.keys(to).every(x => W.whKnows(x) && !W.WH_SPLITS[x]), k + " leads to places"); });
W.whChoices().forEach(g => g[1].forEach(x => ok(W.whKnows(x[0]) && x[1] && W.whName(x[0]), "can be chosen: " + x[0]))); ok(!W.whKnows("new.all") && !W.whKnows("us.constructor") && !W.whKnows("constructor") && !W.whKnows(null) && !W.whKnows("us"), "nothing else can");
/* single bonds, by a made-up number and the way they are named: worth what the file says, never asked about as a ticker */
eq(["UST INFL IDX 0.5%01/28INFL INDEX DUE 01/15/28", "US TREASUR NT 4.25%11/34UST NOTE DUE 11/15/34", "US TREASUR BILL26 DUE 12/31/26", "EXAMPLE BANK NA 4.1%27CD FDIC INS DUE 03/01/27", "EXAMPLE CORP 5%30NOTES DUE 02/01/30", "EXAMPLE CNTY GO 3%31 DUE 06/01/31", "SOMETHING ELSE"].map(W.whBond), ["bond.tips", "bond.treas", "bond.bill", "bond.cd", "bond.corp", "bond.muni", ""], "single bonds");
{ const G = F.foParse(['"Positions for account Individual ...987 as of 04:10 PM ET, 2026/12/24"', '"Symbol","Description","Qty (Quantity)","Price","Mkt Val (Market Value)","Cost Basis","Asset Type",', '"912828ZT0","UST INFL IDX 0.5%01/28INFL INDEX DUE 01/15/28","1,000","99.50","$1,300.00","$1,290.00","Fixed Income",', '"GLD","SPDR GOLD SHARES","1","$700.00","$700.00","$600.00","",', '"MSFT","MICROSOFT CORP","1","$500.00","$500.00","$600.00","",', '"Positions Total","","--","--","$2,500.00","$2,490.00","--",'].join("\n")), S = F.foTake({}, G, 1), r = F.foView(S, {}, null, () => true).rows;
  eq([G.accounts[0].total, r[0].v, W.whSort(r[0], {}).to, F.foAsk(S)], [2500, 1300, "bond.tips", ["GLD", "MSFT"]], "an inflation-protected bond is worth its market value"); eq(r.slice(1).map(x => W.whSort(x, {}).to), ["metal.gold", "us.co"], "a file without types still tells a fund from a company"); }
eq([["stock", "ISHARES BITCOIN TRUST"], ["stock", "NORTHERN TRUST CORP"], ["stock", "VANGUARD NEW IDEA"], ["stock", "GOLDMAN SACHS GROUP INC"], ["stock", "CHARLES SCHWAB CORP"]].map(x => W.whSort({ kind: x[0], sym: "ZZZ", name: x[1] }, {}).to), ["crypto.btc", "us.co", "new.all", "us.co", "us.co"], "funds called stocks, and companies that sound like funds");
/* a whole portfolio */
const put = (sym, name, kind, v) => ({ ["a|" + kind + sym]: { id: "a|" + kind + sym, acct: "a", sym, name, kind, q: 1, px: v, day: "2027-01-04", src: "file", at: 1 } });
const holds = Object.assign({}, put("VTI", "VANGUARD TOTAL STOCK MARKET ETF", "fund", 400), put("MSFT", "MICROSOFT CORP", "stock", 100), put("TSM", "TAIWAN SEMICONDUCTOR SPONSORED ADR", "stock", 50), put("GLD", "SPDR GOLD SHARES", "fund", 100), put("BTC", "GRAYSCALE BITCOIN MINI TRUST", "fund", 100), put("ZZFUN", "ACME OPPORTUNITIES FUND", "fund", 50), put("QQQQ", "", "stock", 50), put("AAPL 12/18/2027 250.00 C", "CALL APPLE INC", "other", 20), put("Cash", "", "cash", 30), put("F", "FORD MOTOR CO", "stock", -40),
  { b: { id: "b", acct: "h", sym: "BTC", name: "Bitcoin", kind: "btc", q: 1, src: "hand", at: 1 } }), btc = { v: 100, p: 99, t: 1 };
const rows = () => F.foView(holds, {}, btc, () => true).rows, V = W.whView(rows(), {}), G = id => V.groups.find(g => g.id === id), P = id => G(id.split(".")[0]).places.find(p => p.id === id), sum = (a, k) => a.reduce((x, y) => x + y[k], 0);
near(sum(V.groups, "part"), 100, "every group together is everything"); near(sum(V.groups, "v"), 1000, "in dollars too"); near(V.est, 40, "the share that is an estimate");
near(P("us.large").v, 336, "a total market fund is mostly large companies"); near(G("us").v, 500, "and all of it is US, with the company picked"); eq([G("us").est, W.whView([{ sym: "AOR", kind: "fund", name: "", v: 9, part: 100 }], {}).groups.map(g => g.est)], [false, [true, true, true]], "a group is an estimate only when a fund is partly elsewhere"); near(P("us.co").part, 10, "a company picked");
eq(G("crypto").places.map(p => [p.id, Math.round(p.v)]).sort(), [["crypto.btc", 100], ["crypto.own", 100]], "Bitcoin funds stand next to the Bitcoin itself, and the two called BTC are apart"); near(G("metal").part, 10, "gold"); eq(P("intl.co").items.map(x => x.row.sym), ["TSM"], "a company abroad");
eq([V.groups[V.groups.length - 1].id, P("new.all").items.map(x => x.row.sym).sort(), P("other.opt").items.length], ["new", ["QQQQ", "ZZFUN"], 1], "what is not known says so, last"); ok(!V.groups.some(g => g.places.some(p => p.items.some(x => x.row.sym === "F"))), "sold short is not somewhere invested");
/* your own choice wins, by ticker, and can be taken back */
const mine = { ZZFUN: { id: "ZZFUN", to: "all.world", at: 5 }, GLD: { id: "GLD", to: "gone.place", at: 5 }, BTC: { id: "BTC", to: "crypto.mix", at: 5 }, MSFT: { id: "MSFT", at: 6, del: true } }, X = W.whView(rows(), mine), R = s => X && rows().map(r => (r.where = W.whSort(r, mine), r)).filter(r => r.sym === s);
eq([R("ZZFUN")[0].where.by, R("GLD")[0].where.to, R("MSFT")[0].where.to], ["you", "metal.gold", "us.co"], "yours first; a place that no longer exists and a choice taken back are passed over"); eq([R("BTC").map(r => r.where.to), rows().filter(r => r.kind === "btc").map(r => W.whSort(r, mine).to)], [["crypto.mix"], ["crypto.own"]], "moving the fund does not move the Bitcoin"); near(sum(X.groups, "part"), 100, "still everything"); eq(W.whView([], {}).groups, [], "nothing held");
/* every place that could be chosen on the first day (Dec 26, 2026) is still what it was, whatever the sorting would say now, and after a new file */
"all.us all.ext all.intl all.world all.w80 all.w60 all.w40 all.w20 all.u60 all.gs us.large us.growth us.value us.div us.mid us.small us.co intl.dev intl.em intl.eu intl.jp intl.cn intl.ind intl.one intl.co ind.tech ind.health ind.fin ind.energy ind.util ind.cons ind.indu ind.comm ind.mat ind.theme metal.gold metal.silver metal.pt metal.mix metal.mine crypto.btc crypto.eth crypto.mix crypto.co bond.bill bond.treas bond.broad bond.corp bond.hy bond.muni bond.tips bond.intl re.us re.intl com.all mix.date mix.bal cash.all other.opt other.lev other.all".split(" ").forEach(to => { const c = { GLD: { id: "GLD", to, at: 5 } }, r = { sym: "GLD", kind: "fund", name: "SPDR GOLD SHARES", v: 1, part: 100 }; eq([W.whSort(r, c), W.whView([r], c).groups.length > 0], [{ to, by: "you" }, true], "a choice stays: " + to); });
{ const F1 = d => F.foParse(['"Positions for account Individual ...987 as of 04:10 PM ET, ' + d + '"', '"Symbol","Description","Qty (Quantity)","Price","Mkt Val (Market Value)","Cost Basis","Asset Type",', '"GLD","SPDR GOLD SHARES","1","$700.00","$700.00","$600.00","ETFs & Closed End Funds",'].join("\n"));
  let s = L.lfNorm({ holds: F.foTake({}, F1("2026/12/24"), 10), sorts: { GLD: { id: "GLD", to: "us.small", at: 20 } } }), other = L.lfNorm({ holds: s.holds }); Object.assign(s.holds, F.foTake(s.holds, F1("2027/01/05"), 30)); s = L.lfMerge(other, L.lfMerge(L.lfNorm(JSON.parse(JSON.stringify(s))), other));
  const r = F.foView(s.holds, {}, null, () => true).rows; eq([r.length, W.whSort(r[0], s.sorts)], [1, { to: "us.small", by: "you" }], "a choice outlives a new file and a sync with a device that has none"); }
/* kept with the rest: an older store has none, and the newer choice wins on either device */
eq(L.lfNorm({ v: 1, holds: {} }).sorts, {}, "a store from before"); const a = L.lfNorm({ sorts: { X: { id: "X", to: "us.mid", at: 1 } } }), b = L.lfNorm({ sorts: { X: { id: "X", to: "us.small", at: 2 } } }); eq([L.lfMerge(a, b).sorts.X.to, L.lfMerge(b, a).sorts.X.to], ["us.small", "us.small"], "the newer choice wins");
console.log("sb_where: " + n + " checks, " + fails + " failed"); process.exit(fails ? 1 : 0);
