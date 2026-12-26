/* ============================================================
   WHERE YOU ARE INVESTED: what each holding is really in
   "Fund" says nothing about where the money is, so every holding is sorted by what it owns: US stocks by size, stocks abroad,
   one industry, precious metals, Bitcoin, bonds and so on. In order, the first that knows:
     1. your own choice, kept in the store in sb/life.js as sorts: { ticker: { id, to, at, del } }
     2. the ticker, for widely held funds (WH_KNOWN)
     3. the words in the fund's name, as Schwab's file writes it (whWords)
   and what none of them knows stays "Not sorted yet": it is never guessed into a group.
   A fund that is in several places at once is split between them. The splits are typical index weights, not the fund's own
   books, so whatever is counted that way is marked as an estimate (est). Nothing here asks the network anything.
   ============================================================ */
/* A place that could be chosen once must stay here, or that choice is lost; WH_PAST are no longer offered. */
var WH_PAST = ["crypto.own", "other.lev"];
/* the groups, each with the places in it. A place's id is group.name */
var WH_GROUPS = [
  { id: "us", n: "US stocks", in: { large: "Large companies", growth: "Large companies, growth", value: "Large companies, value", div: "Dividend payers", mid: "Mid-size companies", small: "Small companies", pick: "Chosen for quality, price or steadiness", co: "Companies you picked" } },
  { id: "intl", n: "International stocks", in: { dev: "Developed markets", em: "Emerging markets", eu: "Europe", jp: "Japan", cn: "China", ind: "India", one: "Another country or region", co: "Companies you picked" } },
  { id: "ind", n: "Industry funds", about: "Funds that stay in one part of the market, mostly US companies.", in: { tech: "Technology", health: "Health care", fin: "Financials", energy: "Energy", util: "Utilities", cons: "Consumer", indu: "Industrials and defense", comm: "Media and telecoms", mat: "Materials and mining", theme: "A theme" } },
  { id: "metal", n: "Precious metals", in: { gold: "Gold", silver: "Silver", pt: "Platinum and palladium", mix: "Several metals", mine: "Mining companies" } },
  { id: "crypto", n: "Bitcoin and crypto", in: { own: "Bitcoin you own", btc: "Bitcoin funds", eth: "Ether funds", mix: "Other crypto", co: "Crypto companies" } },
  { id: "bond", n: "Bonds", in: { bill: "Treasury bills and very short", treas: "US Treasuries", broad: "Broad US bonds", corp: "Corporate", hy: "High yield and loans", muni: "Municipal", tips: "Protected from inflation", cd: "Certificates of deposit", intl: "International" } },
  { id: "lev", n: "Leveraged funds", about: "They aim for two or three times a day’s move, or the opposite of it, so they swing your total by more than their share here.", in: { ndx: "Nasdaq-100", sp: "S&P 500", other: "Something else", inv: "Betting on a fall" } },
  { id: "re", n: "Real estate", in: { us: "US real estate", intl: "Real estate abroad" } },
  { id: "com", n: "Commodities", in: { all: "Oil, crops and other raw materials" } },
  { id: "mix", n: "Mixed funds", about: "Each holds stocks and bonds together, in shares its manager sets.", in: { date: "Target-date funds", bal: "Balanced funds" } },
  { id: "cash", n: "Cash", in: { all: "Cash and money market" } },
  { id: "other", n: "Other", in: { opt: "Options", lev: "Leveraged and inverse funds", all: "Something else" } },
  { id: "new", n: "Not sorted yet", in: { all: "Not sorted yet" } }
];
/* funds that are in several places. US by size: the S&P 500 is about 84% of the market and the MidCap 400 about 6% (S&P, Dec 2019; the
   same shares within the S&P 1500 held in 2026). The world: the US is 61% of VT (Oct 2026) and 65% of MSCI ACWI (Nov 2026).
   Abroad: Taiwan, China and India alone are 20% of VXUS (Nov 2026); with the smaller ones, and Korea by MSCI's count, about 30%.
   Dividend funds abroad hold fewer emerging companies: 12% or so of SCHY (Dec 2026), 20% or so of VYMI (Aug 2026). Gold and silver as CEF holds them (Sep 2026) */
var WH_US = { "us.large": .84, "us.mid": .06, "us.small": .1 }, WH_INTL = { "intl.dev": .7, "intl.em": .3 };
function whBlend(parts) { var o = {}; parts.forEach(function (p) { Object.keys(p[1]).forEach(function (k) { o[k] = (o[k] || 0) + p[0] * p[1][k]; }); }); return o; }
var WH_WORLD = whBlend([[.63, WH_US], [.37, WH_INTL]]), WH_BONDS = { "bond.broad": 1 };
var WH_SPLITS = {
  "all.us": { n: "US stocks of every size", to: WH_US }, "all.sp15": { n: "US stocks, the S&P 1500", to: { "us.large": .92, "us.mid": .05, "us.small": .03 } }, "all.intl": { n: "Stocks abroad, developed and emerging", to: WH_INTL }, "all.idiv": { n: "Dividend payers abroad", to: { "intl.dev": .85, "intl.em": .15 } }, "all.world": { n: "The whole world's stocks", to: WH_WORLD },
  "all.ext": { n: "US mid-size and small companies", to: { "us.mid": .375, "us.small": .625 } },
  "all.w80": { n: "80% world stocks, 20% bonds", to: whBlend([[.8, WH_WORLD], [.2, WH_BONDS]]) }, "all.w60": { n: "60% world stocks, 40% bonds", to: whBlend([[.6, WH_WORLD], [.4, WH_BONDS]]) },
  "all.w40": { n: "40% world stocks, 60% bonds", to: whBlend([[.4, WH_WORLD], [.6, WH_BONDS]]) }, "all.w30": { n: "30% world stocks, 70% bonds", to: whBlend([[.3, WH_WORLD], [.7, WH_BONDS]]) }, "all.w20": { n: "20% world stocks, 80% bonds", to: whBlend([[.2, WH_WORLD], [.8, WH_BONDS]]) },
  "all.u60": { n: "60% US stocks, 40% bonds", to: whBlend([[.6, WH_US], [.4, WH_BONDS]]) },
  "all.gs": { n: "Gold and silver", to: { "metal.gold": .62, "metal.silver": .38 } }
};
/* widely held tickers. Mostly for those typed in by hand, which come without a name, and for names that say too little */
var WH_KNOWN = {};
(function () {
  var T = {
    "us.large": "SPY VOO IVV SPLG SPYM SWPPX VFIAX FXAIX SCHX SCHK VV IWB VONE DIA RSP OEF MGC SNXFX FNILX VLCAX ESGV JEPI DYNF", "us.pick": "RSP QUAL USMV MTUM SPLV SPHQ COWZ MOAT FNDX VFMF SPHB VLUE OMFL JQUA PRF QGRO",
    "us.growth": "QQQ QQQM VUG SCHG IWF VONG FCNTX AGTHX TRBCX FBGRX SPYG IVW MGK SWLGX VIGAX FSPGX ONEQ JEPQ QYLD", "us.value": "VTV SCHV IWD VONV SPYV IVE SWLVX VVIAX AVLV DODGX", "us.div": "SCHD VYM VIG DGRO HDV DVY SDY NOBL SPYD VHYAX VDIGX DGRW DIVB DIVO FDVV SPHD RDVY FVD FDL",
    "us.mid": "VO IJH MDY SCHM IWR SPMD IVOO VIMAX FSMDX SWMCX XMHQ", "us.small": "VB IJR IWM SCHA VTWO SPSM VBR VBK AVUV IWN IWO VIOO VSMAX FSSNX SWSSX",
    "intl.dev": "VEA IEFA EFA SCHF SPDW IDEV SWISX FSPSX VTMGX AVDV SCHC EFV EFG IQLT FNDF MOTI AVDE DFAI JIRE IVLU IMTM", "intl.em": "VWO IEMG EEM SCHE SPEM VEMAX FPADX AVEM EMXC DFEM", "intl.eu": "VGK IEUR EZU FEZ HEDJ", "intl.jp": "EWJ DXJ BBJP", "intl.cn": "MCHI FXI KWEB ASHR GXC", "intl.ind": "INDA EPI INDY", "intl.one": "EWY EWT EWZ EWC EWW EWG EWU EWA EWL VPL ILF AAXJ",
    "ind.tech": "VGT XLK FTEC IYW SMH SOXX SOXQ IGV CIBR HACK IXN QTEC", "ind.health": "VHT XLV FHLC IBB XBI IHI", "ind.fin": "VFH XLF FNCL KRE KBE KBWB", "ind.energy": "VDE XLE FENY XOP OIH AMLP", "ind.util": "VPU XLU FUTY", "ind.cons": "VCR XLY VDC XLP FDIS FSTA XRT", "ind.indu": "VIS XLI FIDU ITA XAR PPA PAVE JETS", "ind.comm": "VOX XLC FCOM", "ind.mat": "VAW XLB FMAT COPX URA URNM LIT REMX", "ind.theme": "ARKK ARKG ARKW ARKQ BOTZ ICLN TAN",
    "metal.gold": "GLD IAU GLDM SGOL IAUM BAR AAAU PHYS OUNZ", "metal.silver": "SLV SIVR PSLV", "metal.pt": "PPLT PALL SPPP", "metal.mix": "GLTR DBP", "all.gs": "CEF", "metal.mine": "GDX GDXJ RING SIL SILJ SGDM NEM AEM WPM FNV PAAS KGC AU GFI HL CDE AGI",
    "crypto.btc": "IBIT FBTC GBTC BTC BITB ARKB HODL BTCO EZBC BRRR BTCW BITO", "crypto.eth": "ETHA FETH ETHE ETH ETHW CETH ETHV EZET QETH", "crypto.co": "BLOK BITQ WGMI BKCH DAPP MSTR COIN MARA RIOT CLSK HUT CIFR",
    "intl.co": "SHOP SPOT ASML ENB TD RY BNS BMO CNI CP CNQ SU MELI NU CPNG",
    "bond.bill": "SGOV BIL SHV BILS TBIL USFR TFLO JPST MINT ICSH GBIL CLTL XHLF", "bond.treas": "GOVT IEF TLT SHY VGSH VGIT VGLT SCHO SCHR SCHQ EDV IEI TLH SPTL SPTI SPTS", "bond.broad": "BND AGG SCHZ VBTLX FXNAX SWAGX BSV BIV BLV SPAB IUSB FBND VCRB", "bond.corp": "LQD VCIT VCSH VCLT IGIB IGSB SPIB SCHI", "bond.hy": "HYG JNK USHY SPHY SHYG BKLN SRLN JAAA ANGL", "bond.muni": "MUB VTEB TFI SUB HYD SCMB", "bond.tips": "TIP VTIP SCHP STIP SWRSX VAIPX SPIP LTPZ", "bond.intl": "BNDX IAGG EMB VWOB EMLC",
    "re.us": "VNQ SCHH IYR XLRE USRT FREL VGSLX", "re.intl": "VNQI RWX REET SWASX", "lev.ndx": "TQQQ QLD", "lev.sp": "UPRO SPXL SSO", "lev.inv": "SQQQ SPXU SPXS SDS SH PSQ QID SOXS TZA TBT", "lev.other": "SOXL TNA TECL FAS LABU UDOW TMF NVDL TSLL BITX AGQ UGL NUGT FNGU ETHU",
    "com.all": "DBC PDBC GSG USO BNO UNG DBA CPER BCI COMT FTGC", "mix.bal": "VWELX VWINX FBALX",
    "all.sp15": "SPTM", "all.us": "VTI ITOT SCHB IWV VTHR VTSAX FSKAX FZROX SWTSX DFAC AVUS", "all.ext": "VXF VEXAX FSMAX", "all.intl": "VXUS IXUS VEU ACWX CWI VTIAX FTIHX FZILX VFWAX", "all.idiv": "SCHY VYMI VIGI IDV DWX", "all.world": "VT ACWI VTWAX SPGM AVGE DFAW",
    "all.w80": "AOA VASGX", "all.w60": "AOR VSMGX", "all.w40": "AOM VSCGX", "all.w30": "AOK", "all.w20": "VASIX", "all.u60": "VBIAX VBINX",
    "cash.all": "SWVXX SNSXX SNVXX SNOXX SWGXX SNAXX VMFXX SPAXX FDRXX FZFXX VUSXX SPRXX"
  };
  Object.keys(T).forEach(function (to) { T[to].split(" ").forEach(function (t) { WH_KNOWN[t] = to; }); });
})();

/* what a fund's name says it holds, or "". The order matters: a gold miners fund is not gold, and an international bond fund is bonds.
   The name of the firm goes first, since some firms are called Global or Gold */
/* what brokers cut words down to */
var WH_SHORT = [["EMERG|EMRG|EMRGNG", "EMERGING"], ["GLD", "GOLD"], ["SLVR|SLV", "SILVER"], ["MNRS?|MINR", "MINERS"], ["INTL|INTERNATL|INTERNTL", "INTERNATIONAL"], ["HLTH|HLTHCARE|HEALTHCR", "HEALTH"], ["TECHNOL|TECHNLGY|TECHNLGIES|TECHNOLOG", "TECHNOLOGY"], ["FINL", "FINANCIAL"], ["ENGY|ENRGY", "ENERGY"], ["DIVID|DIVD|DVD", "DIVIDEND"], ["INFL|INFLA|INFLTN", "INFLATION"], ["UST|TREASUR|TREAS|TRSY", "TREASURY"], ["SMALLCAP|SMALLCP|SM CP|SMCP|SML CP", "SMALL CAP"], ["MIDCP|MID CP", "MID CAP"], ["LARGECAP|LRGCP|LG CP", "LARGE CAP"], ["TTL|TOT", "TOTAL"], ["STK", "STOCK"], ["MKT", "MARKET"], ["MKTS", "MARKETS"], ["GRWTH|GRTH", "GROWTH"], ["VAL", "VALUE"], ["RL EST|REAL EST", "REAL ESTATE"], ["SEMICONDUCTR|SEMICNDCTR|SEMICONDUCT", "SEMICONDUCTOR"], ["COMMODTY|COMDTY", "COMMODITY"], ["CORP BD", "CORPORATE BOND"], ["S&P500", "S&P 500"]].map(function (x) { return [new RegExp(" (" + x[0] + ")(?= )", "g"), x[1]]; });
function whWords(name) {
  var s = " " + String(name || "").toUpperCase().replace(/U\.\s?S\.(A\.)?/g, "US").replace(/[^A-Z0-9&]+/g, " ") + " ", is = function (re) { return re.test(s); };
  WH_SHORT.forEach(function (x) { s = s.replace(x[0], " " + x[1] + " "); }); s = s.replace(/\b(GLOBAL X|GOLDMAN SACHS|CREDIT SUISSE|FIRST TRUST|CAPITAL GROUP|PACIFIC FUNDS|US GLOBAL|ARK 21SHARES)\b/g, " ").replace(/\s+/g, " ");
  var bondy = is(/ (BONDS?|BD|BDS|TREASURY|TREASURIES|TREAS|TRSY|TIPS|FIXED INC(OME)?|MUNI(CIPALS?)?|MUN|TAX (FREE|EXEMPT)|AGGREGATE|AGG|MBS|MORTGAGE BACKED|CLO|LOANS?|DURATION|FLOATING|DEBT|CREDIT|CORP(ORATE)?|INFLATION (PROTECTED|INDEXED|LINKED)|T BILL|BILLS?|ULTRA ?SHORT (INCOME|TERM)|TOTAL RETURN) /) || is(/ HIGH (YIELD|YLD|INCOME) /) && !is(/ (DIV|DIVIDENDS?|EQUITY|STOCKS?) /);
  if (is(/ (LEVERAGED|INVERSE|ULTRAPRO|ULTRASHORT|BEAR|BULL|[23]X|DAILY (SHORT|LONG)) /) || is(/ PROSHARES (ULTRA|SHORT) /)) return is(/ (INVERSE|BEAR|ULTRASHORT|SHORT) /) ? "lev.inv" : is(/ (QQQ|NASDAQ) /) ? "lev.ndx" : is(/ S&P 500 /) && !is(/ SECTOR /) ? "lev.sp" : "lev.other";
  if (is(/ (MONEY (MARKET|MKT|FUND)|GOVERNMENT MONEY|PRIME ADVANTAGE|VALUE ADVANTAGE|CASH RESERVES?) /)) return "cash.all";
  if (is(/ (BITCOIN|ETHER|ETHEREUM|CRYPTO|CRYPTOCURRENCY|BLOCKCHAIN|DIGITAL (ASSETS?|TRANSFORMATION)|SOLANA|XRP) /)) return is(/ (MINERS?|MINING|BLOCKCHAIN|COMPANIES|INDUSTRY|INNOVATORS|EQUITY|TRANSFORMATION) /) ? "crypto.co" : is(/ BITCOIN /) && !is(/ ETHER(EUM)? /) ? "crypto.btc" : is(/ ETHER(EUM)? /) && !is(/ BITCOIN /) ? "crypto.eth" : "crypto.mix";
  if (is(/ (GOLD|SILVER|PLATINUM|PALLADIUM|PRECIOUS METALS?) /)) {
    if (is(/ (MINERS?|MINING|MNRS|EXPLORERS|PRODUCERS|EQUITY|COMPANIES|SELECT GOLD) /) || is(/ PRECIOUS METALS? /) && !is(/ (PHYSICAL|BASKET|TR|TRUST|SHARES) /)) return "metal.mine";
    return is(/ GOLD /) && is(/ SILVER /) ? "all.gs" : is(/ PRECIOUS METALS? /) && !is(/ (GOLD|SILVER|PLATINUM|PALLADIUM) /) ? "metal.mix" : is(/ GOLD /) ? "metal.gold" : is(/ SILVER /) ? "metal.silver" : "metal.pt";
  }
  if (is(/ (BALANCED|ALLOCATION|LIFESTRATEGY|WELLINGTON|WELLESLEY|MULTI ASSET) /)) return "mix.bal";
  if (is(/ (TARGET DATE|LIFEPATH|FREEDOM|(TARGET|RETIREMENT|RETIRE|TARGET RETIREMENT|TARGET INDEX)( INDEX| FUND)? 20[2-8]\d|20[2-8]\d (TARGET|RETIREMENT)) /) || is(/ TARGET /) && is(/ 20[2-8]\d /) && !bondy) return "mix.date";
  if (bondy) {
    if (is(/ (INTERNATIONAL|INTL|EMERGING|GLOBAL|WORLD|FOREIGN) /) || is(/ EX US(A)? /)) return "bond.intl";
    if (is(/ (MUNI(CIPALS?)?|MUN|TAX (FREE|EXEMPT)) /)) return "bond.muni"; if (is(/ (TIPS|INFLATION) /)) return "bond.tips";
    if (is(/ (BILLS?|ULTRA ?SHORT|SHORT TREASURY|0 ?1 YEAR|0 3 (MONTH|MNTH|MO)|1 3 (MONTH|MNTH|MO)|FLOATING RATE TREASURY|TREASURY FLOATING) /)) return "bond.bill";
    if (is(/ (HIGH (YIELD|YLD|INCOME)|LOANS?|CLO|FALLEN ANGEL|SENIOR) /)) return "bond.hy"; if (is(/ (TREASURY|TREASURIES|TREAS|TRSY|GOVERNMENT|GOVT) /)) return "bond.treas"; if (is(/ (CORP(ORATE)?|CREDIT) /)) return "bond.corp"; return "bond.broad";
  }
  if (is(/ (REAL ESTATE|REITS?|REALTY) /)) return is(/ (INTERNATIONAL|INTL|GLOBAL|EX US|WORLD) /) ? "re.intl" : "re.us";
  if (is(/ (COMMODIT(Y|IES)|CRUDE|BRENT|OIL FUND|NATURAL GAS FUND|AGRICULTURE FUND|COPPER INDEX) /)) return "com.all";
  if (is(/ (LITHIUM|URANIUM|RARE EARTH) /)) return "ind.mat"; if (is(/ (ROBOTICS?|ARTIFICIAL|AI) /)) return "ind.theme";
  if (is(/ (SEMICONDUCTORS?|TECH|TECHNOLOGY|SOFTWARE|CYBERSECURITY|INTERNET|CLOUD) /) && !is(/ (CHINA|CSI) /)) return "ind.tech"; if (is(/ (HEALTH|HEALTHCARE|BIOTECH|BIOTECHNOLOGY|PHARMA|PHARMACEUTICALS?|MEDICAL|GENOMICS?) /)) return "ind.health";
  if (is(/ (FINANCIALS?|BANKS?|BANKING|INSURANCE) /)) return "ind.fin"; if (is(/ (CLEAN ENERGY|SOLAR|ROBOTICS?|AI|ARTIFICIAL|INNOVATION|FINTECH|CANNABIS|WATER|GAMING|SPACE|AUTONOMOUS|DISRUPTIVE) /)) return "ind.theme";
  if (is(/ (ENERGY|OIL|GAS|MLP|PIPELINE) /)) return "ind.energy"; if (is(/ UTILIT(Y|IES) /)) return "ind.util"; if (is(/ (CONSUMER|RETAIL|STAPLES|DISCRETIONARY) /)) return "ind.cons"; if (is(/ (INDUSTRIALS?|AEROSPACE|DEFENSE|INFRASTRUCTURE|TRANSPORTATION) /)) return "ind.indu";
  if (is(/ (COMMUNICATIONS?|COMMUNICATION SERVICES|MEDIA|TELECOM) /)) return "ind.comm"; if (is(/ (MATERIALS|MINERS|MINING|URANIUM|LITHIUM|COPPER|RARE EARTH|STEEL) /)) return "ind.mat";
  if (is(/ EMERGING /)) return "intl.em"; if (is(/ JAPAN /) && !is(/ EX JAPAN /)) return "intl.jp"; if (is(/ (CHINA|CSI) /) && !is(/ EX CHINA /)) return "intl.cn"; if (is(/ INDIA /)) return "intl.ind"; if (is(/ (EUROPE|EUROPEAN|EUROZONE|EURO) /)) return "intl.eu";
  if (is(/ (KOREA|TAIWAN|BRAZIL|CANADA|MEXICO|GERMANY|UNITED KINGDOM|AUSTRALIA|SWITZERLAND|FRANCE|SPAIN|ITALY|VIETNAM|POLAND|ISRAEL|TURKEY|INDONESIA|SINGAPORE|HONG KONG|SOUTH AFRICA|ARGENTINA|CHILE|GREECE|LATIN AMERICA|PACIFIC|ASIA|AFRICA|FRONTIER) /)) return "intl.one";
  var out = is(/ EX (USA?|UNITED STATES) /);
  if (is(/ (DEVELOPED|EAFE) /) || is(/ WORLD EX /) && !is(/ ALL (COUNTRY )?WORLD /)) return "intl.dev";
  if (out || is(/ TOTAL (INTERNATIONAL|INTL) /)) return "all.intl"; if (is(/ (INTERNATIONAL|FOREIGN|OVERSEAS) /)) return is(/ ZERO /) ? "all.intl" : is(/ DIVIDEND /) ? "all.idiv" : "intl.dev"; if (is(/ (WORLD|ACWI|GLOBAL) /)) return "all.world";
  if (is(/ (MOAT|QUALITY FACTOR|MOMENTUM|MIN VOL|MINIMUM VOLATILITY|LOW VOLATILITY|EQUAL WEIGHT|CASH COWS|FUNDAMENTAL|MULTIFACTOR) /) && !is(/ (SMALL|MID) /)) return "us.pick";
  if (is(/ (SMALL ?CAPS?|SMALL|SM CAP|SMALLCAP|MICRO ?CAP|RUSSELL 2000|S&P 600) /)) return "us.small"; if (is(/ EXTENDED (MARKET|MKT) /)) return "all.ext"; if (is(/ (MID ?CAPS?|MIDCAP|S&P 400) /)) return "us.mid";
  if (is(/ (TOTAL (US )?(STOCK|STK|EQUITY|MARKET|MKT)|BROAD (MARKET|MKT)|RUSSELL 3000|S&P TOTAL|US CORE EQUITY|US EQUITY( MARKET)?) /)) return "all.us"; if (is(/ S&P (COMPOSITE )?1500 /)) return "all.sp15";
  if (is(/ (DIVIDENDS?|DIV) /)) return "us.div"; if (is(/ (GROWTH|GRWTH|GR|NASDAQ|QQQ) /)) return "us.growth"; if (is(/ (VALUE|VAL) /)) return "us.value";
  if (is(/ (S&P 500|LARGE ?CAPS?|LARGECAP|LRG CAP|LG CAP|MEGA ?CAP|DOW JONES|DJIA|500 INDEX|RUSSELL 1000|1000 INDEX|EQUITY PREMIUM INCOME) /)) return "us.large";
  return "";
}
function whPlace(id) { var p = String(id).split("."), g = WH_GROUPS.filter(function (x) { return x.id === p[0]; })[0]; return g && Object.prototype.hasOwnProperty.call(g.in, p[1]) && p[1] ? { g: g, n: g.in[p[1]] } : null; }
function whKnows(id) { return typeof id === "string" && id !== "new.all" && (Object.prototype.hasOwnProperty.call(WH_SPLITS, id) || !!whPlace(id)); }
/* a single bond, by the way Schwab names it: "UST INFL IDX 0.5%01/28INFL INDEX DUE 01/15/28". Anything with a rate and a due date that is not a
   government's, a town's or a bank's certificate is a company's */
function whBond(name) {
  var w = whWords(String(name || "").replace(/([\d%])([A-Za-z])/g, "$1 $2").replace(/([A-Za-z])(\d)/g, "$1 $2")); if (/^bond\.(treas|tips|bill|muni|intl)$/.test(w)) return w; if (!/\bDUE \d\d?\/\d\d?\/\d\d/i.test(name)) return /^bond/.test(w) ? w : "";
  return /\bCD\b|FDIC/i.test(name) ? "bond.cd" : /\b(GO|REV|MUNI?|UTX|SCH DIST|CNTY|TXBL)\b/i.test(name) ? "bond.muni" : "bond.corp";
}
/* a fund that a file calls a stock, as it does when it has no column for the type */
var WH_FUND = /\b(ETF|ETN|FUND|FD|FDS|INDEX|IDX|ISHARES|SPDR|VANGUARD|PROSHARES|VANECK|DIREXION|WISDOMTREE|GRAYSCALE|BITWISE|SPROTT PHYSICAL|KRANESHARES|XTRACKERS|GLOBAL X|MINISHARES)\b|\b(GOLD|SILVER|BITCOIN|ETHEREUM)\b.*\b(TR|TRUST|SHARES)\b|^SCHWAB (US|U\.S\.|INTL|INTERNATIONAL|FUNDAMENTAL|STRATEGIC|TOTAL|S&P|SHORT|LONG|EMERGING)\b/i;
/* where one row of foView belongs: { to: a place or a split, by: "you" | "ticker" | "name" | "kind" | "" } */
function whSort(r, sorts) {
  var mine = (sorts || {})[r.sym], name = r.name || ""; if (r.kind === "btc") return { to: "crypto.own", by: "kind" };
  if (mine && !mine.del && whKnows(mine.to)) return { to: mine.to, by: "you" }; if (r.kind === "cash") return { to: "cash.all", by: "kind" };
  if (r.kind !== "other" && Object.prototype.hasOwnProperty.call(WH_KNOWN, r.sym)) return { to: WH_KNOWN[r.sym], by: "ticker" };
  if (r.kind === "other") { if (/\d\d?\/\d\d?\/\d{2,4}.* [CP]$/.test(r.sym) || /^(CALL|PUT) /i.test(name)) return { to: "other.opt", by: "kind" }; var b = whBond(name); return b ? { to: b, by: "name" } : { to: "new.all", by: "" }; }
  if (r.kind === "stock" && !WH_FUND.test(name)) return !name ? { to: "new.all", by: "" } : /\b(ADR|ADS|SPONSORED)\b/i.test(name) ? { to: "intl.co", by: "name" } : /\b(REIT|REALTY)\b/i.test(name) ? { to: "re.us", by: "name" } : /\b(GOLD|SILVER)\b.*\b(MIN|CORP|INC|LTD|PLC|RESOURCES)/i.test(name) ? { to: "metal.mine", by: "name" } : { to: "us.co", by: "kind" };
  var w = whWords(name); return w ? { to: w, by: "name" } : { to: "new.all", by: "" };
}
function whName(to) { if (Object.prototype.hasOwnProperty.call(WH_SPLITS, to)) return WH_SPLITS[to].n; var p = whPlace(to); if (!p) return ""; return p.g.n === p.n || Object.keys(p.g.in).length === 1 ? p.g.n : p.g.n + ": " + p.n; }
/* everything, by group: [{ id, n, about, part, v, places: [{ id, n, part, v, items: [{ row, part, v, est }] }] }], largest first with what is not
   sorted at the end. A group is an estimate (est) only when a fund in it is partly in another group. rows: foView's, whose `part` is a share of all that is owned. est: the share that rests on a typical split */
function whView(rows, sorts) {
  var by = {}, est = 0, out = [];
  rows.forEach(function (r) {
    r.where = whSort(r, sorts); var sp = WH_SPLITS[r.where.to], to = sp ? sp.to : null; if (!to) { to = {}; to[r.where.to] = 1; }
    var ids = Object.keys(to), inn = {}, top = ids.slice().sort(function (a, b) { return to[b] - to[a]; })[0]; r.group = top.split(".")[0];
    if (!(r.v > 0)) return; if (sp) est += r.part; ids.forEach(function (id) { var g = id.split(".")[0]; inn[g] = (inn[g] || 0) + to[id]; });
    ids.forEach(function (id) { (by[id] = by[id] || []).push({ row: r, part: r.part * to[id], v: r.v * to[id], est: !!sp, out: inn[id.split(".")[0]] < .999 }); });
  });
  var sum = function (L, k) { return L.reduce(function (a, x) { return a + x[k]; }, 0); }, big = function (a, b) { return b.part - a.part; };
  WH_GROUPS.forEach(function (g) {
    var P = Object.keys(g.in).filter(function (k) { return by[g.id + "." + k]; }).map(function (k) { var L = by[g.id + "." + k].sort(big); return { id: g.id + "." + k, n: g.in[k], part: sum(L, "part"), v: sum(L, "v"), items: L }; }).sort(big);
    if (P.length) out.push({ id: g.id, n: g.n, about: g.about || "", part: sum(P, "part"), v: sum(P, "v"), est: P.some(function (p) { return p.items.some(function (x) { return x.out; }); }), places: P });
  });
  return { groups: out.sort(function (a, b) { return (a.id === "new") - (b.id === "new") || big(a, b); }), est: est };
}
/* for the picker: [label, [[id, name]]] */
function whChoices() { return [["In several places", ["all.us", "all.ext", "all.intl", "all.idiv", "all.world", "all.w80", "all.w60", "all.w40", "all.w20", "all.u60", "all.gs"].map(function (k) { return [k, WH_SPLITS[k].n]; })]].concat(WH_GROUPS.filter(function (g) { return g.id !== "new"; }).map(function (g) { return [g.n, Object.keys(g.in).filter(function (k) { return WH_PAST.indexOf(g.id + "." + k) < 0; }).map(function (k) { return [g.id + "." + k, g.in[k]]; })]; })); }

if (typeof module !== "undefined") module.exports = { WH_GROUPS: WH_GROUPS, WH_SPLITS: WH_SPLITS, WH_KNOWN: WH_KNOWN, whWords: whWords, whBond: whBond, whSort: whSort, whKnows: whKnows, whName: whName, whView: whView, whChoices: whChoices };
