/* ============================================================
   FINANCES: your money, kept the way a company keeps its books
   The model, with no screen in it. Everything lives in the store in
   sb/life.js, so it leaves the device only locked with the passphrase
   or in a backup file:
     txns:   { id: { id, d, n, v, a, c, g, rest, src, t, at, del } }   an entry: its day, who, dollars (+ in, - out), account, line,
                                                              "file" or "hand", and for one typed in, when. g: the app picked its
                                                              line; rest: it was put with everything else in one go
     accts:  { id: { id, n, k, bal, day, t, dd, at, del } }   an account: its kind, what was in it (or owed on it) at the end of a day,
                                                              and for a card or a loan, the day of the month it is due
     lines:  { id: { id, n, s, at, del } }                    a line renamed or added; the built-in ones are FN_LINES
     payees: { key: { id, c, at } }                           the line you chose for a store or a person
     budget: { line: { id, v, next: { v, from }, at } }       what a line gets in a month, and what it changes to from a later one;
                                                              _own: { from } is the day you begin to pay your own bills
     books:  { "YYYY-MM": { cash, inv, own, owed, at } }      the balance sheet as last seen in that month
   The statements: revenue, less essentials, is gross profit; less
   running costs, operating profit; less interest, fees and taxes, net
   income. Money moved to investments, borrowed, paid back or moved
   between your own accounts is in none of them, only in the cash flow.
   A charge on a card counts on its day; paying the card is money
   moved between your own accounts, so nothing counts twice. An entry
   with btc was paid in Bitcoin: income that never was cash.
   ============================================================ */
var FN_SECS = [["rev", "Revenue"], ["need", "Essentials"], ["want", "Running costs"], ["below", "Interest, fees and taxes"], ["flow", "Neither income nor spending"]];
/* id, name, section, words that point to it in a bank's own category or in what an entry says */
var FN_LINES = [
  ["job", "Job", "rev", /payroll|paycheck|direct dep|salary|\bwages?\b|adp\b|gusto|student empl/], ["div", "Dividends", "rev", /dividend|\bdiv\b|cap(ital)? gain/], ["int", "Interest earned", "rev", /interest/], ["rewards", "Card rewards", "rev", /cash ?back|reward/], ["family", "Family", "rev", /allowance|from (mom|dad)/], ["aid", "Scholarships and aid", "rev", /scholarship|financial aid|stipend|grant|bursar.*refund/], ["other", "Other income", "rev", /tax ref|irs treas/],
  ["rent", "Rent and housing", "need", /\brent\b|landlord|apartment|property m|\bhousing|\bhome\b(?! depot)|mortgage/], ["groc", "Groceries", "need", /grocer|supermarket|aldi\b|trader joe|whole foods|kroger|pick n save|festival foods|woodman|safeway|publix|meijer|wegmans|costco|instacart/], ["trans", "Gas and transport", "need", /\bgas\b|gasoline|fuel|shell\b|exxon|bp\b|kwik trip|speedway|uber(?! ?eats)|lyft|parking|transit|automotive|auto & transport|\btoll/], ["util", "Phone and utilities", "need", /utilit|verizon|t-?mobile|at&t|comcast|xfinity|spectrum|electric|internet|water bill|phone/], ["school", "Tuition and books", "need", /tuition|bookstore|chegg|textbook|education|university|college/], ["health", "Health", "need", /pharmac|walgreens|cvs\b|doctor|dental|clinic|medical|health|optical/],
  ["eat", "Eating out", "want", /restaurant|dining|food & drink|doordash|uber ?eats|grubhub|starbucks|dunkin|coffee|cafe|mcdonald|chipotle|pizza|taco|burger|grill|lunch|dinner|breakfast/], ["gym", "Gym and hockey", "want", /\bgym\b|fitness|planet fit|hockey|\brink\b|ice arena|sporting goods|ymca/], ["fun", "Entertainment", "want", /entertainment|movie|cinema|theat|ticketmaster|stubhub|concert|steam\b|playstation|xbox|\bbar\b|liquor/], ["subs", "Subscriptions", "want", /subscription|netflix|spotify|hulu|disney ?\+|disney plus|youtube|apple\.com\/bill|icloud|openai|anthropic|claude|patreon|prime video|membership/], ["shop", "Shopping", "want", /shopping|merchandise|amazon|amzn|target\b|walmart|best buy|clothing|nike|department store|home depot/], ["travel", "Travel", "want", /travel|airline|airfare|hotel|airbnb|delta air|united air|american air|southwest|lodging/], ["gifts", "Gifts and giving", "want", /\bgift|donation|charity/], ["misc", "Everything else", "want", null],
  ["fees", "Interest and fees", "below", /\bfees?\b|interest charge|overdraft|service charge/], ["tax", "Taxes", "below", /\bi\.?r\.?s\.?\b|\btax(es)?\b|dept of revenue|turbotax/],
  ["invest", "Moved to investments", "flow", /schwab|robinhood|coinbase|fidelity|vanguard|e\*?trade|moneylink|gemini (trust|exchange)/], ["borrow", "Money borrowed", "flow", /loan (disb|proceeds)/], ["repay", "Debt paid back", "flow", /loan p|student ln|nelnet|navient|mohela|aidvantage/], ["move", "Between my own accounts", "flow", /transfer|payment.{0,5}thank you|auto ?pay|online payment|epay|e-?payment/]
];
var FN_CARD = /credit card (bill |auto ?)?p(ay|mt)|crcardpmt|card(member)? (payment|serv)|payment to crd|american express|\bamex\b|payments and credits|payment.{0,5}thank you/;   /* paying a card */
/* the same, on money leaving a bank account, where a bank often writes no more than who issued the card */
var FN_CC = /credit ?(card|crd)|\bcc (e-?|auto ?)?(p[ay]*mts?|pay)|\bto crd\b|(visa|mastercard) (online|web|auto|e)[ -]?p(ay|mt|ymt)|\bgemini\b.*\bcard\b|\bgemini\b(?!.*(trust|exchange)).*(pay|pmt|pymt|ach)|\bwebbank\b|apple ?card|(capital one|discover|barclays|barclaycard|synchrony|citi)\b.*(pay|pmt|pymt)/, FN_NOT_CC = /\bgift|birthday|greeting|mortgage|\bloan|auto fin|\bfee\b|interest|purchase/;
var FN_KINDS = [["cash", "Checking or cash"], ["save", "Savings"], ["card", "Credit card"], ["loan", "Loan"], ["invest", "Brokerage (its worth is in Portfolio)"], ["own", "Something else I own"]];
var FN_NONE = "none";   /* the line of an entry that has none */

/* ---- lines ---- */
function fnLines(lines) {
  var by = {}; lines = lines || {};
  FN_LINES.forEach(function (l) { var o = lines[l[0]]; by[l[0]] = { id: l[0], n: o && !o.del && o.n || l[1], s: l[2], own: false }; });
  Object.keys(lines).sort().forEach(function (k) { var o = lines[k]; if (!by[k] && !o.del && o.n && FN_SECS.some(function (s) { return s[0] === o.s; })) by[k] = { id: k, n: o.n, s: o.s, own: true }; });
  return by;
}
function fnBySec(L, s) { return Object.keys(L).map(function (k) { return L[k]; }).filter(function (l) { return l.s === s; }); }
function fnRound(v) { return Math.round(v * 100) / 100; }

/* ---- who an entry is with ---- */
/* what the bank wrote, without the long numbers in it, and without your own name: "ACME DES:PAYROLL ID:123 INDN:YOU" is "ACME PAYROLL" */
function fnClean(s) { return String(s == null ? "" : s).replace(/\s(ID|INDN|CO ID|Conf(irmation)?):?\s?#?:.*$/, "").replace(/\sConfirmation#.*$/i, "").replace(/\bDES:\s*/g, "").replace(/\s\d\d\/\d\d (MOBILE )?PURCHASE\b/, "").replace(/(\.{2,}|…|[xX*]{2,}-?)\s*\d+/g, "").replace(/\b(CRD|CHK|SAV|card|acct|account|ending in)\s*#?\d{3,4}\b/gi, "$1").replace(/#?\b\d[\d-]{4,}\b/g, "").replace(/\s+/g, " ").trim().slice(0, 70); }
var FN_P2P = /\b(zelle|venmo|cash app|paypal|apple cash)\b/;
/* one key for every visit to the same place: "SQ *BLUE CAFE 0042 APPLETON" and "BLUE CAFE" are both "blue cafe" */
function fnPayee(n) {
  /* a payment's own code and what it was for are not part of who sent it. Not taken off in fnClean: an entry's id comes from its name */
  var s = String(n).toLowerCase().replace(/[;,]?\s*conf(irmation)?\s?#\s*\w+;?/, " ").replace(/\s+for ".*$/, "").trim().replace(/^((pos|debit|card|purchase|checkcard|visa|recurring|ach|withdrawal|deposit|authorized on|\d\d\/\d\d)\s+)+/, "").replace(/^(sq|tst|py|sp|paypal|in)\s?\*\s?/, "").replace(/['’]/g, ""), who = FN_P2P.test(s);
  var w = s.replace(/[^\p{L}\p{N}& ]+/gu, " ").split(" ").filter(function (x) { return x && !/\d/.test(x) && !/^(the|store|inc|llc|co|com|www|usa?)$/.test(x); });
  return w.slice(0, who || w[0] === "online" ? 5 : w[1] === "of" || w[0] === "payment" ? 4 : 2).join(" ") || s.trim().slice(0, 30) || "unnamed";
}
function fnTitle(key) { return key.replace(/(^|[ &-])(\p{L})/gu, function (m, a, b) { return a + b.toUpperCase(); }); }
function fnPaysCard(s) { s = s.toLowerCase(); return (FN_CARD.test(s) || FN_CC.test(s)) && !FN_NOT_CC.test(s); }
/* the line an entry most likely belongs to, or "". What you chose for that payee comes first */
function fnGuess(n, hint, v, kind, payees, L) {
  var p = payees && payees[fnPayee(n)], s = (String(hint || "") + " | " + n).toLowerCase(), h = String(hint || "").toLowerCase(); if (p && !p.del && L[p.c]) return p.c;
  var hit = function (id, t) { var l = FN_LINES.filter(function (x) { return x[0] === id; })[0]; return l[3].test(t); }, inSec = function (secs, t) { var l = FN_LINES.filter(function (x) { return x[3] && secs.indexOf(x[2]) >= 0 && x[3].test(t); })[0]; return l ? l[0] : ""; };
  if (kind === "invest") return hit("div", s) ? "div" : /interest/.test(s) && v > 0 ? "int" : /\bfee\b|adr mgmt|margin int/.test(s) && v < 0 ? "fees" : /tax/.test(s) && v < 0 ? "tax" : "move";
  if (FN_P2P.test(s) && !/transfer to bank|cash ?out|paypal \*/.test(s)) return v > 0 && /from (mom|dad|mama|papa|grandma|grandpa)\b/.test(s) ? "family" : "";
  if (kind === "card" && v > 0) { if (hit("rewards", s)) return "rewards"; if (/payment|auto ?pay|thank you/.test(s)) return "move"; }
  if (kind !== "card" && (v < 0 ? fnPaysCard(s) : FN_CARD.test(s))) return "move";
  if (hit("repay", s) && v < 0) return "repay"; if (hit("borrow", s) && v > 0) return "borrow";
  if (v > 0 && kind !== "card") { var r = inSec(["rev"], s); if (r) return r; }
  if (hit("invest", s)) return "invest";
  if (hit("move", s)) return !/transfer/.test(s) && (fnStore(n) || inSec(["need", "want"], n.toLowerCase())) || "move";   /* "Verizon autopay" is the phone */
  if (v < 0 && /\buber ?eats\b/.test(s)) return "eat";
  if (v < 0 && hit("fees", s)) return "fees"; if (v < 0 && hit("tax", s)) return "tax";
  /* the name says more than the bank's own category does. Money back from a store goes on the store's line */
  var low = n.toLowerCase(), known = fnStore(n) || (FN_FOOD.test(fnPlain(n)) ? "eat" : ""); if (v > 0 && kind !== "card") return fnStore(n);
  return known || inSec(["need", "want"], low) || (h ? inSec(["need", "want"], h) : "") || fnClue(n);
}

/* ---- stores ----
   Names of large chains and services, by line, and words that give a small place away. Matched on this device, against a name without
   its punctuation. All general knowledge: nothing here comes from anyone's entries */
var FN_STORES = [
  ["eat", "mcdonalds|burger king|wendys|taco bell|taco johns|chipotle|culvers|subway|jimmy johns|jersey mikes|panera|starbucks|dunkin|chick fil a|popeyes|kfc|arbys|sonic drive|dairy queen|dq grill|five guys|shake shack|noodles co|noodles and co|qdoba|moes southwest|panda express|papa johns|papa murphys|dominos|pizza hut|little caesars|toppers|raising canes|canes chicken|wingstop|buffalo wild wings|bww|applebees|chilis|olive garden|texas roadhouse|outback steak|red lobster|red robin|ihop|dennys|perkins|waffle house|cracker barrel|cheesecake factory|pf changs|portillos|potbelly|firehouse subs|which wich|sweetgreen|cava|freddys|in n out|whataburger|steak n shake|white castle|cousins subs|milios|caribou coffee|colectivo|dutch bros|tim hortons|peets|scooters coffee|krispy kreme|einstein bros|insomnia cookies|crumbl|jamba|smoothie king|tropical smoothie|cold stone|baskin robbins|ben & jerrys|auntie annes|cinnabon|jack in the box|carls jr|hardees|zaxbys|bojangles|del taco|el pollo loco|bonefish|carrabbas|benihana|nandos|pret a manger|blue bottle|philz|doordash|dd doordash|uber eats|ubereats|uber eats help|grubhub|postmates|seamless|toasttab|ezcater|aramark|sodexo|bon appetit|compass group|canteen|vending|chartwells"],
  ["trans", "costco gas|sams fuel|shell|shell oil|shell service|exxon|exxonmobil|mobil|bp|chevron|texaco|kwik trip|kwik star|speedway|caseys|marathon petro|marathon|citgo|sunoco|phillips 66|conoco|valero|arco|sinclair|holiday station|holiday stations|circle k|wawa|sheetz|quiktrip|quik trip|racetrac|loves travel|pilot travel|pilot flying|flying j|cenex|murphy usa|murphy express|maverik|7 eleven|uber trip|uber|lyft|amtrak|greyhound|megabus|flixbus|metra|ventra|cta|mta|nyct|bart|wmata|septa|mbta|ez ?pass|e z ?pass|i pass|tollway|parkmobile|parkwhiz|spothero|paybyphone|passport parking|jiffy lube|valvoline|autozone|oreilly auto|advance auto|napa auto|discount tire|firestone|midas|pep boys|dmv|geico|progressive ins|state farm|allstate|zipcar|lime ride|bird ride|chargepoint|electrify america|supercharger"],
  ["groc", "aldi|trader joes?|whole foods|wholefds|kroger|pick n save|metro market|festival foods|woodmans|safeway|publix|meijer|wegmans|costco|costco whse|sams ?club|instacart|piggly wiggly|hy vee|hyvee|jewel osco|jewel|albertsons|food lion|giant eagle|giant food|stop & shop|shoprite|sprouts|winco|heb|h e b|ralphs|vons|fred meyer|king soopers|frys food|harris teeter|marianos|food 4 less|save a lot|save mart|cub foods|lunds|schnucks|dierbergs|winn dixie|market basket|price chopper|hannaford|smiths food|ingles|lidl|fresh thyme|natural grocers|gopuff|h mart|99 ranch|patel brothers|weee|hellofresh|blue apron|factor75"],
  ["util", "verizon|vzw|vzwrlss|t ?mobile|at&t|at & t|att|comcast|xfinity|spectrum|cox comm|centurylink|frontier comm|mint mobile|google fi|cricket wireless|us cellular|uscellular|boost mobile|visible|we energies|con ed|con edison|pg&e|duke energy|xcel energy|alliant energy|national grid|starlink"],
  ["health", "cvs|cvs pharmacy|walgreens|rite aid|quest diagnostics|labcorp|goodrx|warby parker|lenscrafters|zocdoc|talkspace|betterhelp|athletico|aspen dental|gnc|vitamin shoppe|kaiser|one medical|1 800 contacts"],
  ["school", "chegg|bkstr|follett|pearson|mcgraw hill|cengage|wiley|coursera|udemy|quizlet|lsac|ets gre|gre registration|parchment|finra|kaplan|princeton review|cashnet|collegeboard|college board|common app|papercut"],
  ["gym", "planet fit|planet fitness|anytime fit|anytime fitness|la fitness|life time|lifetime fitness|crunch fit|crunch fitness|orangetheory|crossfit|equinox|ymca|golds gym|blink fitness|pure hockey|hockeymonkey|hockey monkey|total hockey|play it again|dicks sporting|scheels|academy sports|bauer hockey|usa hockey|rogue fitness|myprotein|optimum nutrition|classpass"],
  ["subs", "netflix|spotify|hulu|disney ?plus|hbo max|hbomax|help max|peacock|paramount|paramnt|youtube|youtubepremium|apple com bill|icloud|openai|chatgpt|anthropic|claude ai|patreon|prime video|amazon prime|amzn prime|kindle|audible|espn|sling tv|fubo|adobe|microsoft 365|microsoft|msbill|google one|google storage|google workspace|google play|google|dropbox|notion labs|notion|canva|grammarly|github|nytimes|new york times|ny times|wsj|wall street journal|d j wsj|dow jones|dj barrons|economist|bloomberg|substack|linkedin|duolingo|whoop|strava|headspace|calm com|expressvpn|nordvpn|squarespace|godaddy|namecheap|crunchyroll|siriusxm|sirius|tinder|hinge|bumble|chess com|walmart plus|discord|zoom us"],
  ["fun", "amc|regal|marcus theat\\w*|cinemark|fandango|alamo drafthouse|ticketmaster|stubhub|seatgeek|live nation|axs|eventbrite|vivid seats|gametime|dice fm|topgolf|dave & busters|bowlero|steam|steamgames|steam purchase|playstation|psn|xbox|nintendo|epic games|riot|blizzard|roblox|twitch|twitchinter|draftkings|fanduel|prizepicks|betmgm|caesars|pokerstars|clubwpt|global poker|kalshi|polymarket|total wine|binnys|six flags|disneyland|universal studios|partiful|posh"],
  ["travel", "delta|delta air|united|american air|aa com|southwest|southwes|jetblue|spirit air|spirit airl|frontier air|frontier airlines|alaska air|sun country|allegiant|lufthansa|british airways|air canada|ryanair|norwegian air|icelandair|marriott|hilton|hampton inn|hyatt|holiday inn|best western|comfort inn|fairfield inn|courtyard|sheraton|westin|la quinta|super 8|motel 6|red roof|airbnb|vrbo|booking com|expedia|priceline|kayak|hopper|hotels com|hertz|avis|budget rent|enterprise rent|national car|alamo rent|turo|tsa precheck|global entry|hudson news|hudsonnews|hostelworld|tripadvisor|viator"],
  ["shop", "amazon|amzn|amazon mktpl\\w*|amzn mktp|target|walmart|wal mart|wm supercenter|best buy|bestbuycom|ebay|etsy|temu|shein|aliexpress|kohls|macys|nordstrom|tj ?maxx|t j maxx|marshalls|ross|ross stores|burlington|old navy|gap|banana republic|j ?crew|h&m|h & m|zara|uniqlo|nike|adidas|under armour|lululemon|foot locker|finish line|stockx|goat|american eagle|aeo|abercrombie|hollister|urban outfitters|pacsun|vans|patagonia|north face|rei|ikea|home depot|lowes|menards|ace hardware|harbor freight|homegoods|wayfair|crate & barrel|williams sonoma|apple store|apple com us|gamestop|micro center|newegg|b&h photo|dollar tree|dollar general|dollar gen|family dollar|five below|big lots|michaels|hobby lobby|joann|barnes & noble|barnes noble|half price books|goodwill|savers|platos closet|sephora|ulta|bath & body|fleet farm|farm & fleet|tractor supply|staples|office depot|officemax|ups store|usps|fedex|great clips|sport clips|supercuts|mens wearhouse|jos a bank|brooks brothers|bonobos|petsmart|petco|chewy|poshmark|depop|grailed|vistaprint|tiktok shop"],
  ["gifts", "gofundme|red cross|unicef|st jude|salvation army|1 800 flowers|hallmark|ftd|proflowers"],
  ["misc", "bkofamerica atm|atm withdrwl|atm withdrawal|cash withdrawal|coinstar"]
].map(function (s) { return [s[0], new RegExp("(^| )(" + s[1] + ")( |$)")]; });
/* food first: "College Ave Pizza" is a pizza */
var FN_FOOD = /\b(grill|grille|kitchen|cafe|caffe|coffee|espresso|roasters|bakery|bakehouse|bagels?|donuts?|doughnuts?|deli|delicatessen|diner|bistro|restaurant|ristorante|trattoria|osteria|pizz\w*|taqueria|tacos?|burritos?|cantina|sushi|ramen|noodles?|pho|thai|teriyaki|hibachi|bbq|barbe[cq]ue|smokehouse|steakhouse|chophouse|burgers?|sandwich\w*|subs|gelato|yogurt|ice cream|custard|creamery|smoothies?|juice|boba|bubble tea|eatery|gyros?|curry|buffet|catering|snacks?|concessions?|dining|brunch|pancake|falafel|shawarma|poke|dumplings?)\b/;
var FN_CLUES = [
  ["trans", /\b(fuel|petro\w*|gas|c store|convenience|parking|garage|auto (repair|parts|body)|tires?|car ?wash|taxi|cab|scooter)\b/], ["groc", /\b(grocer\w*|supermarket|foods|food mart|mart|market|butcher|produce|co op|farmers)\b/],
  ["health", /\b(pharmacy|dental|dentist|dds|orthodon\w*|medical|clinic|hospital|chiro\w*|physical therapy|optic\w*|eye ?care|vision|dermat\w*|urgent care|counseling)\b/], ["gym", /\b(fitness|athletics?|yoga|pilates|skat(e|ing)|hockey|sports)\b/],
  ["travel", /\b(inn|hotel|hotels|resort|lodge|airport|airlines?|airways|car rental|hostel|suites)\b/], ["fun", /\b(tavern|pub|saloon|brew\w*|taproom|tap house|lounge|winery|vineyards?|wine|spirits|liquors?|beer|golf|ski|bowling|lanes|arcade|museum|zoo|aquarium|stadium|theat\w*|music|festival|tickets?|games?|casino|poker|nightclub|club)\b/],
  ["shop", /\b(boutique|clothing|clothiers|apparel|outfitters|shoes?|jewel\w*|hardware|thrift|books?|bookstore|salon|barber\w*|hair|nails|spa|tailor|cleaners|laundr\w*|outlet|gift shop|electronics|furniture|store|shop)\b/], ["gifts", /\b(florist|flowers|foundation|church|charit\w*)\b/], ["subs", /\b(subscr\w*|software|hosting|premium)\b/]
];
function fnPlain(n) { return String(n).toLowerCase().replace(/['’]/g, "").replace(/[^\p{L}\p{N}&]+/gu, " ").trim(); }
/* the line of a store that is known by name, or "" */
function fnStore(n) {
  var s = fnPlain(n), at = 1e9, hit = ""; if (/^(tst|toast)\b/.test(s)) return "eat"; s = s.replace(/^((pos|debit|card|purchase|checkcard|visa|recurring|sq|sp|py|paypal|in) )+/, "");
  /* the name that comes first in what the bank wrote, and the longest of those: "Costco Gas" before "Costco" */
  var len = 0; FN_STORES.forEach(function (x) { var m = x[1].exec(s); if (!m) return; var i = m.index + m[1].length; if (i < at || i === at && m[2].length > len) { at = i; len = m[2].length; hit = x[0]; } }); return hit;
}
function fnClue(n) { var s = fnPlain(n), c = FN_CLUES.filter(function (x) { return x[1].test(s); })[0]; return c ? c[0] : ""; }

/* ---- days and spans ---- */
function fnKey(y, m, d) { var x = new Date(y, m, d, 12); return x.getFullYear() + "-" + ("0" + (x.getMonth() + 1)).slice(-2) + "-" + ("0" + x.getDate()).slice(-2); }
function fnAdd(k, n) { var p = k.split("-"); return fnKey(+p[0], +p[1] - 1, +p[2] + n); }
function fnDiff(a, b) { var p = a.split("-"), q = b.split("-"); return Math.round((Date.UTC(+q[0], +q[1] - 1, +q[2]) - Date.UTC(+p[0], +p[1] - 1, +p[2])) / 864e5); }
/* a month, quarter or year, n of them back from the one today is in: { from, to, now, pfrom, pto }.
   While it is running, it is set against as many days of the one before */
function fnSpan(kind, n, today) {
  var p = today.split("-"), y = +p[0], len = kind === "y" ? 12 : kind === "q" ? 3 : 1, m = Math.floor((+p[1] - 1) / len) * len + n * len;
  var S = { from: fnKey(y, m, 1), to: fnKey(y, m + len, 0), pfrom: fnKey(y, m - len, 1), pto: fnKey(y, m, 0) }; S.now = S.from <= today && today <= S.to;
  if (S.now) { var c = fnAdd(S.pfrom, fnDiff(S.from, today)); if (c < S.pto && today < S.to) S.pto = c; }
  return S;
}
function fnList(txns) { return Object.keys(txns || {}).map(function (k) { return txns[k]; }).filter(function (t) { return !t.del && typeof t.v === "number" && isFinite(t.v) && /^\d{4}-\d\d-\d\d$/.test(t.d); }).sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : a.id < b.id ? -1 : 1; }); }
function fnIn(T, from, to) { return T.filter(function (t) { return t.d >= from && t.d <= to; }); }
function fnLineOf(t, L) { return L[t.c] ? t.c : FN_NONE; }

/* ---- the income statement of some entries, and the cash flow under it ----
   { rev, need, gross, want, op, below, net, secs: { sec: [{ id, n, v, k }] }, none: how many have no line, invest, fin, cash }
   Costs are positive numbers. An entry without a line counts by its sign: as revenue, or as a running cost */
function fnState(T, L) {
  var S = { rev: 0, need: 0, want: 0, below: 0, invest: 0, fin: 0, none: 0, n: T.length, secs: { rev: [], need: [], want: [], below: [], flow: [] } }, by = {};
  T.forEach(function (t) {
    var id = fnLineOf(t, L), l = L[id], s = l ? l.s : t.v > 0 ? "rev" : "want", v = s === "rev" || s === "flow" ? t.v : -t.v, k = s + ":" + id, r = by[k];
    if (!l) S.none++; if (!r) { r = by[k] = { id: id, n: l ? l.n : "Not sorted yet", v: 0, k: 0 }; S.secs[s].push(r); }
    r.v += v; r.k++; if (t.btc && s === "rev") S.invest -= t.v;
    if (s === "flow") { if (id === "invest") S.invest += v; else if (id !== "move") S.fin += v; } else S[s] += v;
  });
  Object.keys(S.secs).forEach(function (s) { S.secs[s].forEach(function (r) { r.v = fnRound(r.v); }); S.secs[s].sort(function (a, b) { return b.v - a.v || (a.id < b.id ? -1 : 1); }); });
  ["rev", "need", "want", "below", "invest", "fin"].forEach(function (k) { S[k] = fnRound(S[k]); });
  S.gross = fnRound(S.rev - S.need); S.op = fnRound(S.gross - S.want); S.net = fnRound(S.op - S.below); S.cost = fnRound(S.need + S.want + S.below); S.cash = fnRound(S.net + S.invest + S.fin); return S;
}
/* the last n months, oldest first: { k: first day, S: its statement } */
function fnMonths(T, L, today, n) { var out = [], p = today.split("-"); for (var i = n - 1; i >= 0; i--) { var a = fnKey(+p[0], +p[1] - 1 - i, 1), b = fnKey(+p[0], +p[1] - i, 0); out.push({ k: a, S: fnState(fnIn(T, a, b), L) }); } return out; }
/* what a set of entries is made of, by payee, the largest first */
function fnWho(T) {
  var by = {}; T.forEach(function (t) { var k = fnPayee(t.n), r = by[k] || (by[k] = { key: k, n: fnTitle(k), v: 0, k: 0, last: "" }); r.v += t.v; r.k++; if (t.d > r.last) r.last = t.d; });
  return Object.keys(by).map(function (k) { by[k].v = fnRound(by[k].v); return by[k]; }).sort(function (a, b) { return Math.abs(b.v) - Math.abs(a.v) || (a.key < b.key ? -1 : 1); });
}
/* the last whole months there is a full record of, up to three */
function fnFull(T, today) {
  if (!T.length) return []; var first = T[T.length - 1].d, p = today.split("-"), out = [];
  for (var i = 1; i <= 3; i++) { var a = fnKey(+p[0], +p[1] - 1 - i, 1); if (fnAdd(a, 6) < first) break; out.push([a, fnKey(+p[0], +p[1] - i, 0)]); } return out;
}
/* a usual month: { cost, rev, n months, by: { line: amount } }, or null */
function fnUsual(T, L, today) {
  var M = fnFull(T, today); if (!M.length) return null; var S = fnState(fnIn(T, M[M.length - 1][0], M[0][1]), L), by = {}, n = M.length;
  ["rev", "need", "want", "below"].forEach(function (s) { S.secs[s].forEach(function (r) { if (r.id !== FN_NONE) by[r.id] = r.v / n; }); }); return { cost: S.cost / n, rev: S.rev / n, n: n, by: by };
}

/* ---- the balance sheet ---- */
/* an account now: what was in it, and every entry since. A card or a loan is what is owed. null when no balance is known */
function fnBal(a, T) {
  if (a.bal == null || !isFinite(a.bal)) return null; var owe = a.k === "card" || a.k === "loan";
  return fnRound(T.reduce(function (s, t) { return t.a === a.id && (t.d > a.day || t.d === a.day && t.src === "hand" && t.t > a.t) ? s + (owe ? -t.v : t.v) : s; }, a.bal));
}
/* inv: what the portfolio is worth, or null. { cash, inv, own, card, loan, assets, owed, equity, rows, bare } */
function fnSheet(accts, T, inv) {
  var B = { cash: 0, inv: inv || 0, own: 0, card: 0, loan: 0, rows: [], bare: 0 };
  fnAccts(accts).forEach(function (a) { if (a.k === "invest") return; var v = fnBal(a, T); B.rows.push({ a: a, v: v }); if (v == null) { B.bare++; return; } B[a.k === "save" ? "cash" : a.k] += v; });
  B.any = inv != null || B.rows.length > B.bare; B.assets = fnRound(B.cash + B.inv + B.own); B.owed = fnRound(B.card + B.loan); B.equity = fnRound(B.assets - B.owed); return B;
}
function fnAccts(accts) { return Object.keys(accts || {}).map(function (k) { return accts[k]; }).filter(function (a) { return !a.del && a.n; }).sort(function (a, b) { return a.n < b.n ? -1 : a.n > b.n ? 1 : a.id < b.id ? -1 : 1; }); }
/* the id of a new account comes from its name, so the same one set up on two devices is one account */
function fnAcctId(accts, n) { var b = n.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "account", id = b, i = 2; while (accts[id] && !accts[id].del) id = b + "-" + i++; return id; }

/* ---- the budget ---- */
/* a line's amount for a month, or null */
function fnPlan(b, k) { if (!b || b.del) return null; var v = b.next && k >= b.next.from ? b.next.v : b.v; return v > 0 ? v : null; }
/* the next n months by the plan alone: { any, rows: [{ k, rev, cost, net, end }] }, end being the cash there would be */
function fnAhead(budget, L, today, cash, n) {
  var out = [], p = today.split("-"), any = false; for (var i = 1; i <= n; i++) {
    var k = fnKey(+p[0], +p[1] - 1 + i, 1), r = 0, c = 0; Object.keys(L).forEach(function (id) { var v = fnPlan((budget || {})[id], k); if (v == null || L[id].s === "flow") return; any = true; if (L[id].s === "rev") r += v; else c += v; });
    cash = cash == null ? null : cash + r - c; out.push({ k: k, rev: r, cost: c, net: r - c, end: cash }); }
  return { any: any, rows: out };
}
/* this month by line: { rows: [{ id, n, s, plan, v, proj, over }], plan, v, proj, rev, revPlan, day, days }.
   proj: where the month ends at this pace, for a line that is spent bit by bit */
function fnBudget(budget, T, L, today) {
  var P = fnSpan("m", 0, today), M = fnIn(T, P.from, today), S = fnState(M, L), day = fnDiff(P.from, today) + 1, days = fnDiff(P.from, P.to) + 1, got = {}, B = { rows: [], plan: 0, v: 0, proj: 0, rev: S.rev, revPlan: 0, day: day, days: days };
  ["rev", "need", "want", "below"].forEach(function (s) { S.secs[s].forEach(function (r) { if (s !== "rev" || r.id !== FN_NONE) got[r.id] = r; }); });
  Object.keys(L).concat(got[FN_NONE] ? [FN_NONE] : []).forEach(function (id) {
    var l = L[id] || { n: "Not sorted yet", s: "want" }, b = budget && budget[id], plan = fnPlan(b, P.from), g = got[id]; if (l.s === "flow" || plan == null && !g) return;
    var v = g ? g.v : 0; if (l.s === "rev") { B.revPlan += plan || 0; B.rows.push({ id: id, n: l.n, s: l.s, plan: plan, v: v }); return; }
    var proj = g && g.k >= 3 && day >= 7 ? Math.max(v, v / day * days) : v; B.rows.push({ id: id, n: l.n, s: l.s, plan: plan, v: v, proj: fnRound(proj), over: plan != null && v > plan + .005 });
    if (plan != null) { B.plan += plan; B.v += v; B.proj += proj; } else B.loose = (B.loose || 0) + v;
  });
  return B;
}

/* the day you begin to pay your own way, if it is still to come: budget._own = { from }. "" once it has, or when nothing was said */
function fnStart(budget, today) { var b = (budget || {})._own; return b && !b.del && b.from > today ? b.from : ""; }

/* ---- what comes back every month ---- */
function fnNextMonth(k) { var p = k.split("-"), last = +fnKey(+p[0], +p[1] + 1, 0).slice(8); return fnKey(+p[0], +p[1], Math.min(+p[2], last)); }
function fnRepeats(T, L, today) {
  var by = {}, out = []; T.forEach(function (t) { var l = L[t.c]; if (t.v < 0 && (!l || l.s !== "flow" || l.id === "repay")) (by[fnPayee(t.n)] = by[fnPayee(t.n)] || []).push(t); });
  Object.keys(by).forEach(function (k) {
    var X = by[k].slice(0, 4), a = X[0], ok = X.length > 1; if (fnDiff(a.d, today) > 40) return;
    for (var i = 1; i < X.length && ok; i++) { var g = fnDiff(X[i].d, X[i - 1].d); ok = g >= 25 && g <= 36 && Math.abs(X[i].v / a.v - 1) <= (X.length > 2 ? .25 : .005); }
    if (ok) out.push({ key: k, n: fnTitle(k), v: -a.v, c: fnLineOf(a, L), last: a.d, next: fnNextMonth(a.d) });
  });
  return out.sort(function (a, b) { return a.next < b.next ? -1 : a.next > b.next ? 1 : b.v - a.v; });
}

/* the next time your main income comes in, from how it has come in before: every week, two weeks or month. { d, v, n }, or null */
function fnPayday(T, L, today) {
  var by = {}, best = null; T.forEach(function (t) { if (t.v > 0 && !t.btc && L[t.c] && L[t.c].s === "rev" && t.c !== "rewards" && t.c !== "int") (by[fnPayee(t.n)] = by[fnPayee(t.n)] || []).push(t); });
  Object.keys(by).forEach(function (k) {
    var X = by[k].filter(function (t, i, a) { return !i || a[i - 1].d !== t.d; }).slice(0, 4); if (X.length < 2) return; var G = X.slice(1).map(function (t, i) { return fnDiff(t.d, X[i].d); });
    var step = [[6, 8, 7], [13, 16, 14], [25, 36, 0]].filter(function (s) { return G.every(function (g) { return g >= s[0] && g <= s[1]; }); })[0]; if (!step || fnDiff(X[0].d, today) > (step[2] || 31) + 7) return;
    var d = step[2] ? fnAdd(X[0].d, step[2]) : fnNextMonth(X[0].d); if (d < today) d = today; if (!best || X[0].v > best.v) best = { d: d, v: X[0].v, n: fnTitle(k) };
  });
  return best;
}
/* the next day a card or a loan is due, on or after a day; a due day of 31 is the last of a short month */
function fnDue(dd, from) { var p = from.split("-"); for (var i = 0; i < 2; i++) { var y = +p[0], m = +p[1] - 1 + i, k = fnKey(y, m, Math.min(dd, +fnKey(y, m + 1, 0).slice(8))); if (k >= from) return k; } return from; }
/* was something paid on a card after its statement came? That is at least 21 days before it is due (Regulation Z), so an older payment was for the one before. A late one still counts, until the next statement */
function fnPaid(T, a, due) { return T.some(function (t) { return t.a === a.id && t.v > 0 && t.c === "move" && t.d > fnAdd(due, -21) && t.d <= fnAdd(due, 9); }); }
/* a card paid from the bank is in both files: money out of one, the same amount into the other, within days.
   { fix: ids that have no line yet, or only look like an investment, and are one side of such a payment;
     alone: payments to a card whose own side is not here, so what it bought is not either } */
function fnPairs(T, accts) {
  var k = {}, used = {}, O = { fix: [], alone: [] }; fnAccts(accts).forEach(function (a) { k[a.id] = a.k; }); var bank = function (t) { return k[t.a] === "cash" || k[t.a] === "save"; };
  var out = T.filter(function (t) { return bank(t) && t.v < 0 && (!t.c || t.c === "move" || t.c === "invest" && /gemini/i.test(t.n)) && !FN_P2P.test(t.n.toLowerCase()); }).map(function (t) { return { t: t, pay: fnPaysCard(t.n) }; });
  T.filter(function (t) { return k[t.a] === "card" && t.v > 0 && (!t.c || t.c === "move"); }).reverse().forEach(function (i) {
    var m = out.filter(function (o) { return !used[o.t.id] && Math.abs(o.t.v + i.v) < .005 && Math.abs(fnDiff(o.t.d, i.d)) <= 6 && (i.c === "move" || o.pay); })
      .sort(function (a, b) { var r = function (o) { return o.pay ? 0 : o.t.c === "move" ? 2 : 1; }; return r(a) - r(b) || Math.abs(fnDiff(a.t.d, i.d)) - Math.abs(fnDiff(b.t.d, i.d)) || (a.t.id < b.t.id ? -1 : 1); })[0];
    if (!m) return; used[m.t.id] = 1; if (m.t.c !== "move") O.fix.push(m.t.id); if (i.c !== "move") O.fix.push(i.id);
  });
  O.alone = out.filter(function (o) { return o.pay && !used[o.t.id]; }).map(function (o) { return o.t; }); return O;
}
/* transfers into the bank that came from no account here: they count as your own money, but may be from family */
function fnLoose(T, accts, payees) {
  var k = {}; fnAccts(accts).forEach(function (a) { k[a.id] = a.k; }); var bank = function (t) { return k[t.a] === "cash" || k[t.a] === "save"; };
  return T.filter(function (t) { return bank(t) && t.v > 0 && t.c === "move" && !FN_CARD.test(t.n.toLowerCase()) && fnGuessed(t, payees) && !T.some(function (o) { return o.a !== t.a && k[o.a] && Math.abs(o.v + t.v) < .005 && Math.abs(fnDiff(o.d, t.d)) <= 6; }); });
}
/* is there an income of your own to measure costs against? Not before you start, nor while next to nothing but family money comes in */
function fnFamily(S) { return ((S.secs ? S.secs.rev : []).filter(function (r) { return r.id === "family"; })[0] || { v: 0 }).v; }
function fnEarly(start, S, U) { var now = S.rev - fnFamily(S); return !!start || (U ? U.rev - (U.by && U.by.family || 0) < U.cost / 4 && now < S.cost / 4 : now < S.cost / 4); }
/* cash you can use: what is in the bank, less what the cards are owed, less what comes back before money next comes in
   (or in the next 30 days). { cash, card, bills, list, free, till, pay, day: the oldest balance in it }, or null without a bank balance */
function fnFree(B, reps, pay, today) {
  var bank = B.rows.filter(function (r) { return r.v != null && (r.a.k === "cash" || r.a.k === "save"); }); if (!bank.length) return null;
  var till = pay ? pay.d : fnAdd(today, 30), L = reps.filter(function (r) { return r.next >= today && r.next < till; }), bills = L.reduce(function (a, r) { return a + r.v; }, 0);
  return { cash: fnRound(B.cash), card: fnRound(B.card), bills: fnRound(bills), list: L, free: fnRound(B.cash - B.card - bills), till: till, pay: pay, day: bank.map(function (r) { return r.a.day; }).sort()[0] };
}

/* ---- the ratios a lender or a board would ask for. Each is null until it can be known ---- */
function fnRatios(S, B, U) {
  return { margin: S.rev > 0 ? 100 * S.net / S.rev : null, fixed: S.rev > 0 ? 100 * S.need / S.rev : null, runway: B.any && U && U.cost > 0 && B.rows.some(function (r) { return r.v != null && (r.a.k === "cash" || r.a.k === "save"); }) ? Math.max(0, B.cash - B.card) / U.cost : null, quick: B.card > 0 ? B.cash / B.card : null, debt: B.assets > 0 ? 100 * B.owed / B.assets : null };
}
/* what to do about it, the most pressing first: [{ id, tone, ... }]. The words are the screen's */
function fnAdvice(c) {
  var out = [], S = c.S, B = c.B, G = c.G, R = c.R, over = G.rows.filter(function (r) { return r.over; }).sort(function (a, b) { return (b.v - b.plan) - (a.v - a.plan); })[0], soon = G.rows.filter(function (r) { return r.plan && !r.over && r.proj > r.plan * 1.1; }).sort(function (a, b) { return (b.proj - b.plan) - (a.proj - a.plan); })[0];
  if (B.card > 0 && B.card > B.cash && B.rows.some(function (r) { return r.v != null && r.a.k !== "card" && r.a.k !== "loan"; })) out.push({ id: "card", tone: "low" });
  if (over) out.push({ id: "over", tone: "low", r: over });
  if (S.n && S.net < 0 && !c.later) out.push({ id: "loss", tone: "low" });
  if (c.blind) out.push({ id: "blind", tone: "mid" });
  if (c.none > 0) out.push({ id: "sort", tone: "mid", n: c.none });
  if (R.runway != null && R.runway < 3 && S.net >= 0 && !c.later) out.push({ id: "runway", tone: "mid", v: R.runway });
  if (soon) out.push({ id: "pace", tone: "mid", r: soon });
  if (!G.plan && c.U) out.push({ id: "budget", tone: "mid" });
  if (S.net > 0 && (R.runway == null || R.runway >= 3 || c.later) && S.invest === 0) out.push({ id: "surplus", tone: "high" });
  if (!out.length && S.n) out.push({ id: "steady", tone: "high" });
  return out.slice(0, 3);
}

/* ============================================================ A BANK'S FILE ============================================================ */
/* "12/24/2026", "2026-12-24", "12/24/26", "Dec 24, 2026", "12/24/2026 as of 12/22/2026"; dm: the day comes first */
function fnDate(s, dm) {
  s = String(s).trim(); var m = /^(\d{4})[-\/.](\d\d?)[-\/.](\d\d?)/.exec(s), y, a, b;
  if (m) { y = +m[1]; a = +m[2]; b = +m[3]; }
  else if ((m = /^(\d\d?)[-\/.](\d\d?)[-\/.](\d{4}|\d\d)(?!\d)/.exec(s))) { y = +m[3]; if (y < 100) y += 2000; a = +m[dm ? 2 : 1]; b = +m[dm ? 1 : 2]; }
  else if ((m = /^([a-z]{3})[a-z]*\.? (\d\d?),? (\d{4})/i.exec(s))) { y = +m[3]; a = "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(m[1].toLowerCase()) / 3 + 1; b = +m[2]; }
  else return ""; if (a !== Math.floor(a) || a < 1 || a > 12 || b < 1 || y < 1990 || y > 2100) return ""; var k = fnKey(y, a - 1, b); return +k.slice(5, 7) === a ? k : "";
}
var FN_COLS = { d: [/^(transaction|trans\.?|trade) date/i, /^date/i, /date/i], n: [/^description/i, /^(payee|merchant|name|vendor)/i, /description|details|memo|narrative/i], v: [/^amount/i, /amount(?!.*balance)/i, /^value$/i], out: [/debit|withdrawal|money out|paid out|spent/i], in: [/credit|deposit|money in|paid in|received/i], b: [/balance|running bal/i], k: [/^(category|action)$/i, /category/i], t: [/^(transaction )?type$|debit\/credit|credit\/debit/i], s: [/^status$/i], x: [/^symbol$/i] };
/* a file as rows, with the columns it seems to have: { rows, head, cols: { d, n, v, out, in, b, k, t, s, x }, kind }, or { err } */
function fnOpen(text) {
  var R = foRows(text).filter(function (r) { return r.some(Boolean); }), head = -1, C = null;
  var find = function (r, f) { for (var j = 0; j < FN_COLS[f].length; j++) for (var i = 0; i < r.length; i++) if (r[i].length < 45 && FN_COLS[f][j].test(r[i])) return i; return -1; };
  for (var i = 0; i < Math.min(30, R.length) && head < 0; i++) { var c = {}; Object.keys(FN_COLS).forEach(function (f) { c[f] = find(R[i], f); }); if (c.d >= 0 && !fnDate(R[i][c.d]) && (c.v >= 0 || c.out >= 0 || c.in >= 0)) { head = i; C = c; } }
  if (C) { if (C.v >= 0) C.out = C.in = -1; else if (C.out === C.in) { C.v = C.out; C.out = C.in = -1; } if (C.t === C.v) C.t = -1; if (C.n === C.k) C.k = -1; return { rows: R.slice(head + 1), names: R[head], cols: C, kind: C.x >= 0 && C.k >= 0 ? "invest" : C.b < 0 && (R[head].some(function (x) { return /post|card/i.test(x); }) || C.k >= 0) ? "card" : "cash" }; }
  /* no titles: a column of dates, one of amounts, and the wordiest */
  var w = R.reduce(function (a, r) { return Math.max(a, r.length); }, 0), share = function (i, f) { return R.filter(function (r) { return f(r[i] || ""); }).length / (R.length || 1); }, d = -1, v = -1, n = -1, best = 0;
  for (i = 0; i < w; i++) { if (d < 0 && share(i, fnDate) > .8) d = i; else if (v < 0 && share(i, function (x) { return /\d/.test(x) && foNum(x) != null; }) > .8 && share(i, function (x) { return /\.\d\d\b/.test(x); }) > .4) v = i; else { var len = R.reduce(function (a, r) { return a + (/[a-z]{3}/i.test(r[i] || "") ? r[i].length : 0); }, 0); if (len > best) { best = len; n = i; } } }
  if (!R.length || w < 2 || d < 0 && v < 0) return { err: "none" };
  var names = []; for (i = 0; i < w; i++) names.push("Column " + (i + 1)); return { rows: R, names: names, cols: { d: d, n: n, v: v, out: -1, in: -1, b: -1, k: -1, t: -1, s: -1, x: -1 }, kind: "cash", bare: true };
}
/* entries copied off a page or a statement, where there is no file: a date, a name and an amount, on one line or on lines of their own */
function fnPaste(text, today) {
  var rows = [], d = "", n = "", y = +today.slice(0, 4), D = /^((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? \d\d?(?:, ?\d{4})?|\d{4}-\d\d-\d\d|\d\d?\/\d\d?(?:\/(?:\d{4}|\d\d))?)(?=\s|,|$)/i;
  var day = function (s) { s = s.replace(/,(?=\d)/, ", "); var k = fnDate(s); if (k) return k; var m = s.indexOf("/") > 0, f = function (yy) { return fnDate(s + (m ? "/" : ", ") + yy); }; k = f(y); return k > fnAdd(today, 1) ? f(y - 1) : k; };
  String(text).split(/[\n\t]+/).forEach(function (l) {
    l = l.replace(/\s+/g, " ").trim(); if (!l) return; var m, k;
    for (var i = 0; i < 2 && (m = D.exec(l)) && (k = day(m[1])); i++) { if (!i) d = k; l = l.slice(m[0].length).replace(/^[\s,]+/, ""); }
    var a = /[-−+(]?\s?\$\s?-?[\d,]*\.\d\d\)?/.exec(l) || /[-−+(]?[\d,]*\d\.\d\d\)?(?=\s*(?:cr)?$)/i.exec(l), name = (a ? l.slice(0, a.index) : l).trim();
    if (/[a-z]{2}/i.test(name)) n = name; if (a && d && n) { rows.push([d, n, a[0].replace(/\s/g, "")]); n = ""; }
  });
  return rows.length ? { rows: rows, names: ["Date", "Name", "Amount"], cols: { d: 0, n: 1, v: 2, out: -1, in: -1, b: -1, k: -1, t: -1, s: -1, x: -1 }, kind: "card" } : { err: "none" };
}
/* the entries of an opened file: { list: [{ d, n, v, hint }], skip: rows without a day or an amount, wait: pending ones, bal, day }.
   flip: money out is a positive number there; null to work it out from the kind of account */
function fnRead(F, kind, flip) {
  var C = F.cols, get = function (r, k) { return C[k] < 0 ? "" : r[C[k]] || ""; }, dm = F.rows.some(function (r) { return /^(1[3-9]|2\d|3[01])[\/.-]\d\d?[\/.-]/.test(get(r, "d")); }), O = { list: [], skip: 0, wait: 0, bal: null, day: "", flip: false };
  var one = C.v >= 0, words = one && C.t >= 0 && !F.rows.some(function (r) { return foNum(get(r, "v")) < 0; }) && F.rows.some(function (r) { return /^(debit|credit|dr|cr|withdrawal|deposit)\b/i.test(get(r, "t")); });
  F.rows.forEach(function (r) {
    if (/pending/i.test(get(r, "s"))) { O.wait++; return; }
    var d = fnDate(get(r, "d"), dm), v, x = get(r, "x"), n = fnClean(get(r, "n"));
    if (one) { v = foNum(get(r, "v")); if (words && v != null && /^(debit|dr|withdrawal)\b/i.test(get(r, "t"))) v = -v; }
    else { var o = foNum(get(r, "out")), i = foNum(get(r, "in")); v = o == null && i == null ? null : Math.abs(i || 0) - Math.abs(o || 0); }
    if (!d || !v) { if (!/^(beginning|ending|opening|closing) balance/i.test(n)) O.skip++; return; }
    O.list.push({ d: d, n: (x && n.toUpperCase().indexOf(x.toUpperCase()) !== 0 ? x + " " : "") + n || "No description", v: fnRound(v), hint: get(r, "k"), b: foNum(get(r, "b")) });
  });
  if (one && !words) { if (flip == null) { var buy = O.list.filter(function (t) { return !/payment|autopay|thank you|refund|credit/i.test(t.n); }); flip = kind === "card" && buy.filter(function (t) { return t.v > 0; }).length > buy.length / 2; } if (flip) O.list.forEach(function (t) { t.v = -t.v; }); O.flip = flip; }
  /* the balance at the newest day: of its first row if the file runs newest first, its last if not */
  if (O.list.length && C.b >= 0 && (kind === "cash" || kind === "save")) { var A = O.list, down = A[0].d >= A[A.length - 1].d, e = down ? A[0] : A[A.length - 1]; if (e.b != null) { O.bal = e.b; O.day = e.d; } }
  return O;
}
function fnHash(s) { var a = 0xdeadbeef, b = 0x41c6ce57; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); }
/* what a file adds to an account: { add: records, had: already here, met: ones that replace what you typed in }.
   An entry's id comes from what it says, so the same file twice, or two that overlap, adds nothing twice */
function fnTake(txns, O, acct, kind, payees, L, now) {
  var seen = {}, out = { add: {}, n: 0, had: 0, met: 0 }, hand = fnList(txns).filter(function (t) { return t.src === "hand" && (!t.a || t.a === acct); }), used = {};
  O.list.forEach(function (t) {
    var s = [acct, t.d, t.v.toFixed(2), t.n.toLowerCase()].join("|"), i = seen[s] = (seen[s] || 0) + 1, id = "f" + fnHash(s + "|" + i); if (txns[id] && !(txns[id].del && txns[id].all)) { out.had++; var y = txns[id], z = !y.del && !L[y.c] && fnGuess(t.n, t.hint, t.v, kind, payees, L); if (z) out.add[id] = Object.assign({}, y, { c: z, g: 1, at: now }); return; }   /* all: it went with its account, so the file can bring it back */
    var m = hand.filter(function (h) { return !used[h.id] && Math.abs(h.v - t.v) < .005 && Math.abs(fnDiff(h.d, t.d)) <= 4; })[0], kept = m && L[m.c], p = payees && payees[fnPayee(t.n)], c = kept ? m.c : fnGuess(t.n, t.hint, t.v, kind, payees, L);
    if (m) { used[m.id] = 1; out.met++; out.add[m.id] = { id: m.id, at: now, del: true }; }
    out.add[id] = { id: id, d: t.d, n: t.n, v: t.v, a: acct, c: c, g: c && !kept && !(p && !p.del && p.c === c) ? 1 : 0, src: "file", at: now }; out.n++;
  });
  return out;
}
/* was this entry's line picked by the app? One saved before that was noted counts if its store was never given a line by you */
function fnGuessed(t, payees) { var p; return t.src === "file" && !!t.c && !t.rest && (t.g != null ? !!t.g : !((p = payees[fnPayee(t.n)]) && !p.del && p.c === t.c)); }
/* "12.50 lunch", "$40 gas", "+200 from grandma": { v, n }, or null */
function fnQuick(s) { var m = /^\s*([+-]?)\s*\$?\s*(\d[\d,]*(?:\.\d{1,2})?|\.\d{1,2})\s+(\S.*)$/.exec(s), v = m && foNum(m[2]); return v > 0 ? { v: m[1] === "+" ? v : -v, n: m[3].trim().slice(0, 70) } : null; }

if (typeof module !== "undefined") {
  if (typeof foRows === "undefined") { var foRows = require("./folio.js").foRows, foNum = require("./folio.js").foNum; }
  module.exports = { FN_LINES: FN_LINES, fnLines: fnLines, fnClean: fnClean, fnPayee: fnPayee, fnGuess: fnGuess, fnSpan: fnSpan, fnAdd: fnAdd, fnList: fnList, fnIn: fnIn, fnState: fnState, fnMonths: fnMonths, fnWho: fnWho, fnFull: fnFull, fnUsual: fnUsual, fnBal: fnBal, fnSheet: fnSheet, fnAcctId: fnAcctId, fnBudget: fnBudget, fnRepeats: fnRepeats, fnPlan: fnPlan, fnAhead: fnAhead, fnPayday: fnPayday, fnDue: fnDue, fnPaid: fnPaid, fnFree: fnFree, fnPaste: fnPaste, FN_CARD: FN_CARD, fnNextMonth: fnNextMonth, fnRatios: fnRatios, fnAdvice: fnAdvice, fnDate: fnDate, fnOpen: fnOpen, fnRead: fnRead, fnTake: fnTake, fnPairs: fnPairs, fnStore: fnStore, fnGuessed: fnGuessed, fnStart: fnStart, fnLoose: fnLoose, fnEarly: fnEarly, fnFamily: fnFamily, fnPaysCard: fnPaysCard, fnQuick: fnQuick, fnRound: fnRound, fnAccts: fnAccts, FN_NONE: FN_NONE };
}
