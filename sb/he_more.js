/* ============================================================
   HEBREW: the grammar between the core and B2
   Counting masculine things, the infinitive after want, can and
   have to, comparison, commands, clauses with she-, and "if I had,
   I would". From here on the text is written the way Israelis write
   it, without points and with full spelling; the tables give the
   sound. he_course.js puts the lessons in the path.
   ============================================================ */
var HE_MORE = (function () {
  var LESSONS = [], DRILLS = {};
  function L(id, mode, title, sub, gist, blocks, ask, steps, tip) {
    LESSONS.push({ id: id, mode: mode, pass: 7, of: 10, title: title, sub: sub, gist: gist, blocks: blocks.concat([{ t: "how", drill: title, ask: ask, steps: steps, tip: tip }]) });
  }
  function D(id, name, target, gen) { DRILLS[id] = { name: name, target: target, gen: gen }; }
  function ask(ctx, q, acc, why, o) { return lgAsk("he", ctx, q, acc, why, o); }
  /* every combination of the parts, each part a string or a list of right spellings */
  function combos(parts) { return parts.reduce(function (a, p) { var o = []; a.forEach(function (x) { [].concat(p).forEach(function (y) { o.push(x + (x && y ? " " : "") + y); }); }); return o; }, [""]); }

  /* ---- counting masculine and feminine things ---- */
  var MN = [["שני", "שתי", "two"], ["שלושה", "שלוש", "three"], ["ארבעה", "ארבע", "four"], ["חמישה", "חמש", "five"], ["שישה", "שש", "six"], ["שבעה", "שבע", "seven"], ["שמונה", "שמונה", "eight"], ["תשעה", "תשע", "nine"], ["עשרה", "עשר", "ten"]];
  var MALT = { "שלושה": ["שלשה"], "חמישה": ["חמשה"], "שישה": ["ששה"] };
  var THINGS = [["ספרים", 0, "books", "sfarim"], ["ילדים", 0, "children", "yeladim"], ["ימים", 0, "days", "yamim"], ["כלבים", 0, "dogs", "klavim"], ["שקלים", 0, "shekels", "shkalim"], ["שחקנים", 0, "players", "sachkanim"], ["כיסאות", 0, "chairs", "kis'ot", ["כסאות"]], ["שולחנות", 0, "tables", "shulchanot", ["שלחנות"]],
    ["שעות", 1, "hours", "sha'ot"], ["מכוניות", 1, "cars", "mechoniyot"], ["דקות", 1, "minutes", "dakot"], ["שאלות", 1, "questions", "she'elot"], ["ילדות", 1, "girls", "yeladot"], ["ביצים", 1, "eggs", "beitsim"], ["שנים", 1, "years", "shanim"], ["ערים", 1, "cities", "arim"]];
  D("hecount", "Counting things", 10, function (ctx) {
    var n = lgPick(MN, ctx.rnd), t = lgPick(THINGS, ctx.rnd);
    if (n[2] === "two" && /^(days|hours|years)$/.test(t[2])) n = MN[1];   /* yomayim, sha'atayim and shnatayim have a form of their own */
    var w = n[t[1]], o = n[1 - t[1]];
    return ask(ctx, "Write in Hebrew, with the number as a word: <b>" + n[2] + " " + t[2] + "</b> <small>(" + t[0] + ", " + (t[1] ? "feminine" : "masculine") + ")</small>", combos([[w].concat(MALT[w] || []), [t[0]].concat(t[4] || [])]), [t[1] ? "Feminine noun, short number: " + n[1] + "." : "Masculine noun, number in ־ה: " + n[0] + ".", "It is the reverse of what the ending suggests: the longer form goes with the masculine."], { near: [o + " " + t[0], n[t[1]] + " " + THINGS[(THINGS.indexOf(t) + 1) % 16][0]], target: 10 });
  });
  L("he_count", "hecount", "Counting things", "שלושה ספרים, שלוש שעות", "Hebrew has two sets of numbers. The counting set you know goes with feminine nouns; masculine nouns take a set that ends in -a, the opposite of what you expect.", [
    { t: "p", x: "Abstract counting, phone numbers and the time use the feminine set: achat, shtayim, shalosh. To count things, look at the noun. Feminine nouns keep that set: shalosh sha'ot, three hours. Masculine nouns take the longer one: shlosha sfarim, three books. Go by the gender of the singular, not by the plural ending: shulchan is masculine, so shlosha shulchanot." },
    { t: "tbl", head: ["", "with masculine nouns", "with feminine nouns"], rows: [["1", "ספר אחד (echad)", "שעה אחת (achat)"], ["2", "שני (shnei)", "שתי (shtei)"], ["3", "שלושה (shlosha)", "שלוש (shalosh)"], ["4", "ארבעה (arba'a)", "ארבע (arba)"], ["5", "חמישה (chamisha)", "חמש (chamesh)"], ["6", "שישה (shisha)", "שש (shesh)"], ["7", "שבעה (shiv'a)", "שבע (sheva)"], ["8", "שמונה (shmona)", "שמונה (shmone)"], ["9", "תשעה (tish'a)", "תשע (tesha)"], ["10", "עשרה (asara)", "עשר (eser)"]] },
    { t: "warn", x: "One comes after its noun and all the others before it. Two days, two hours and two years are single words: יומיים (yomayim), שעתיים (sha'atayim), שנתיים (shnatayim)." },
    { t: "key", x: "Masculine noun → number ending in -a (shlosha sfarim). Feminine noun → the counting form (shalosh sha'ot). Two = shnei / shtei. One goes after the noun." }],
    "Write the number and the noun.", ["Is the noun masculine or feminine, in the singular?", "Masculine: the form ending in ה. Feminine: the short counting form.", "Two is שני or שתי."], "Count the players, chairs and hours of your next practice.");

  /* ---- want, can, have to + infinitive ---- */
  var INF = [[["לאכול", "לאכל"], "le'echol", "eat"], [["לשתות"], "lishtot", "drink"], [["ללכת"], "lalechet", "go"], [["לבוא"], "lavo", "come"], [["לראות"], "lir'ot", "see"], [["לישון", "לישן"], "lishon", "sleep"], [["לעשות"], "la'asot", "do"], [["לכתוב", "לכתב"], "lichtov", "write"], [["לקרוא", "לקרא"], "likro", "read"], [["ללמוד", "ללמד"], "lilmod", "study"], [["לעבוד", "לעבד"], "la'avod", "work"], [["לדבר"], "ledaber", "speak"], [["לשחק"], "lesachek", "play"], [["לקנות"], "liknot", "buy"], [["לעזור", "לעזר"], "la'azor", "help"], [["לנוח"], "lanu'ach", "rest"], [["לבשל"], "levashel", "cook"], [["להתאמן"], "lehit'amen", "train"]];
  var WHO = [["אני", "I", 0, 1], ["הוא", "He", 0], ["היא", "She", 1], ["אנחנו", "We", 2, 1], ["הם", "They", 2]];
  var MOD = [[["רוצה", "רוצה", "רוצים", "רוצות"], "want to", "wants to"], [["יכול", "יכולה", "יכולים", "יכולות"], "can", "can"], [["צריך", "צריכה", "צריכים", "צריכות"], "have to", "has to"], [["אוהב", "אוהבת", "אוהבים", "אוהבות"], "like to", "likes to"]];
  D("heinf", "Want, can, have to", 12, function (ctx) {
    var r = ctx.rnd, w = lgPick(WHO, r), m = lgPick(MOD, r), v = lgPick(INF, r), neg = r() < 0.25, s3 = w[1] === "He" || w[1] === "She", o = lgPick(INF.filter(function (x) { return x !== v; }), r);
    var forms = [m[0][w[2]]]; if (w[3]) forms.push(m[0][w[2] + 1]);
    var en = neg ? m[1] === "can" ? "can't" : (s3 ? "doesn't " : "don't ") + m[1] : m[s3 ? 2 : 1];
    return ask(ctx, "Translate: <b>" + w[1] + " " + en + " " + v[2] + ".</b> <small>(" + v[1] + ")</small>", combos([w[0], neg ? "לא" : "", forms, v[0]]), ["The first verb agrees with the subject; the second stays in the infinitive, with ל in front.", m[0].join(" · ")], { near: [w[0] + " " + forms[0] + " " + o[0][0]], target: 13 });
  });
  L("he_inf", "heinf", "Want, can, have to", "אני רוצה לאכול", "Four present-tense verbs plus an infinitive let you say most of what you need in your first year. The infinitive always begins with ל.", [
    { t: "p", x: "Rotse, yachol, tsarich and ohev agree with the subject like any present-tense verb: four forms. The verb after them never changes: le'echol, to eat, whoever is eating. Lo goes before the first verb: ani lo yachol lavo, I can't come." },
    { t: "tbl", head: ["", "m.", "f.", "m. pl.", "f. pl."], rows: [["want", "רוצה (rotse)", "רוצה (rotsa)", "רוצים", "רוצות"], ["can", "יכול (yachol)", "יכולה (yechola)", "יכולים", "יכולות"], ["have to, need", "צריך (tsarich)", "צריכה (tsricha)", "צריכים", "צריכות"], ["like, love", "אוהב (ohev)", "אוהבת (ohevet)", "אוהבים", "אוהבות"]] },
    { t: "tbl", head: ["Infinitive", "Sound", "Meaning"], rows: INF.map(function (x) { return [x[0][0], x[1], x[2]]; }) },
    { t: "rule", x: "with no person: אפשר (efshar) you can, one may · צריך (tsarich) one has to · אסור (asur) it is forbidden\nאפשר לשבת פה? = May I sit here?", note: "Spelling: without points Hebrew writes the o and u sounds with ו, so the pointed לֶאֱכֹל is written לאכול. Both are accepted here." },
    { t: "key", x: "rotse / yachol / tsarich / ohev agree with the person; the verb after them is the infinitive with ל. Lo goes before the first verb. Efshar + infinitive = may I." }],
    "Translate with the right form and the infinitive.", ["Who is it? Choose the m., f. or plural form of the first verb.", "לא, if there is one, goes before it.", "Then the infinitive, beginning with ל."], "Order, ask and refuse with it all day: ani rotse, efshar, ani lo yachol.");

  /* ---- comparison ---- */
  var PE = [["דנה", "Dana", 1], ["יוסי", "Yossi", 0], ["נועה", "Noa", 1], ["אורי", "Uri", 0], ["האח שלי", "my brother", 0], ["האחות שלי", "my sister", 1], ["המאמן", "the coach", 0]];
  var AD = [["גבוה", "גבוהה", "tall", "taller"], ["מהיר", "מהירה", "fast", "faster"], ["חזק", "חזקה", "strong", "stronger"], ["נחמד", "נחמדה", "nice", "nicer"], ["צעיר", "צעירה", "young", "younger"], ["חכם", "חכמה", "smart", "smarter"], ["עייף", "עייפה", "tired", "more tired"], ["רגוע", "רגועה", "calm", "calmer"]];
  D("hecomp", "Comparisons", 13, function (ctx) {
    var r = ctx.rnd, a = lgPick(PE, r), b = lgPick(PE.filter(function (x) { return x !== a; }), r), d = lgPick(AD, r), k = (r() * 4) | 0, j = d[a[2]], js = j === "עייף" ? [j, "עיף"] : j === "עייפה" ? [j, "עיפה"] : [j], acc = [], en;
    js.forEach(function (x) {
      if (k === 0) acc.push(a[0] + " יותר " + x + " מ" + b[0], a[0] + " " + x + " יותר מ" + b[0]);
      else if (k === 1) acc.push(a[0] + " פחות " + x + " מ" + b[0], a[0] + " " + x + " פחות מ" + b[0]);
      else if (k === 2) acc.push(a[0] + " " + x + " כמו " + b[0]);
      else acc.push(a[0] + " הכי " + x + " בקבוצה", a[0] + " ה" + x + " ביותר בקבוצה");
    });
    en = k === 0 ? "is " + d[3] + " than " + b[1] : k === 1 ? "is less " + d[2] + " than " + b[1] : k === 2 ? "is as " + d[2] + " as " + b[1] : "is the most " + d[2] + " on the team";
    return ask(ctx, "Translate: <b>" + lgCap(a[1]) + " " + en + ".</b>", acc.map(function (x) { return x + "."; }), ["יותר … מ (more … than) · פחות … מ (less … than) · כמו (as … as) · הכי (the most). The adjective agrees with the first person: " + d[0] + " / " + d[1] + "."]);
  });
  L("he_comp", "hecomp", "Comparisons", "יותר, פחות, כמו, הכי", "Nothing changes on the adjective. Four small words, yoter, pachot, kmo and hachi, do all the comparing.", [
    { t: "p", x: "Yoter is more and pachot is less, and 'than' is the prefix מ (mi-, me-) on the next word: Dana yoter gvoha mi-Yossi. 'As … as' is simply kmo: Dana gvoha kmo Yossi. For 'the most', everyday Hebrew puts hachi in front: hachi gvoha." },
    { t: "tbl", head: ["Idea", "Hebrew", "Sound"], rows: [["taller than Yossi", "יותר גבוהה מיוסי", "yoter gvoha mi-Yossi"], ["less tired than Uri", "פחות עייפה מאורי", "pachot ayefa me-Uri"], ["as strong as Noa", "חזק כמו נועה", "chazak kmo No'a"], ["the fastest on the team", "הכי מהיר בקבוצה", "hachi mahir ba-kvutsa"], ["better", "יותר טוב", "yoter tov"], ["the best", "הכי טוב", "hachi tov"]] },
    { t: "rule", x: "than me: ממני (mimeni) · than you: ממך (mimcha / mimech) · than him: ממנו (mimenu)\nthan the …: מה־ (me-ha-)", note: "In writing you will also meet ביותר after a definite adjective: הגבוהה ביותר, the tallest." },
    { t: "key", x: "yoter + adjective + מ = more than. pachot = less. kmo = as … as. hachi = the most. The adjective still agrees." }],
    "Translate the comparison.", ["More, less, equal or most?", "Make the adjective agree with the first person.", "Than: put מ on the next word."], "Compare your teammates out loud: mi yoter mahir?");

  /* ---- commands ---- */
  var CM = [["לבוא", "בוא", "בואי", "אל תבוא", "אל תבואי", "come", "bo, bo'i, al tavo"], ["ללכת", "לך", "לכי", "אל תלך", "אל תלכי", "go", "lech, lechi, al telech"], ["לשבת", "שב", "שבי", "אל תשב", "אל תשבי", "sit", "shev, shvi, al teshev"], ["לקום", "קום", "קומי", "אל תקום", "אל תקומי", "get up", "kum, kumi, al takum"], ["לחכות", "חכה", "חכי", "אל תחכה", "אל תחכי", "wait", "chake, chaki, al techake"], ["לדבר", "דבר", "דברי", "אל תדבר", "אל תדברי", "speak", "daber, dabri, al tedaber"],
    ["לעזור", "תעזור", "תעזרי", "אל תעזור", "אל תעזרי", "help", "ta'azor, ta'azri", "עזור", "עזרי"], ["להגיד", "תגיד", "תגידי", "אל תגיד", "אל תגידי", "say", "tagid, tagidi"], ["להסתכל", "תסתכל", "תסתכלי", "אל תסתכל", "אל תסתכלי", "look", "tistakel, tistakli", "הסתכל", "הסתכלי"], ["לאכול", "תאכל", "תאכלי", "אל תאכל", "אל תאכלי", "eat", "tochal, tochli", "אכול", "אכלי"], ["לכתוב", "תכתוב", "תכתבי", "אל תכתוב", "אל תכתבי", "write", "tichtov, tichtevi", "כתוב", "כתבי"], ["לשכוח", "תשכח", "תשכחי", "אל תשכח", "אל תשכחי", "forget", "tishkach, tishkechi", "שכח", "שכחי"]];
  D("hecmd", "Commands", 10, function (ctx) {
    var v = lgPick(CM, ctx.rnd), k = 1 + ((ctx.rnd() * 4) | 0), acc = [v[k]];
    if (k <= 2 && v[6 + k]) acc.push(v[6 + k]);
    if (k <= 2 && ({ "בוא": 1, "לך": 1, "שב": 1, "קום": 1, "חכה": 1, "דבר": 1 })[v[1]]) acc.push(v[k + 2].replace("אל ", ""));   /* the future works as a command for every verb */
    return ask(ctx, "<b class='tw'>" + v[0] + "</b> (" + v[5] + "): tell a <b>" + (k % 2 ? "man" : "woman") + "</b> " + (k > 2 ? "<b>not</b> to do it." : "to do it."), acc, [v[1] + " · " + v[2] + " · " + v[3] + " · " + v[4] + " <small dir='ltr'>(" + v[6] + ")</small>", "Not to do it: אל + the future. In speech the future without אל is also the everyday command."], { near: [v[1], v[2], v[3], v[4]].filter(function (x, i) { return i !== k - 1; }), target: 10 });
  });
  L("he_cmd", "hecmd", "Commands", "בוא, שב, אל תשכח", "A handful of verbs keep a short command form. For the rest, speech uses the future, and 'don't' is always al plus the future.", [
    { t: "p", x: "The short forms you will hear every day are bo, lech, shev, kum, chake, ten and kach. For other verbs Israelis say the future: ta'azor li, help me; tagid li, tell me. A woman gets -i on the end in both. The grammatical imperative (כתוב, עזור) exists for every verb, and you will read it in signs and instructions." },
    { t: "tbl", head: ["Verb", "to a man", "to a woman", "don't (m.)", "Meaning"], rows: CM.map(function (x) { return [x[0], x[1], x[2], x[3], x[5]]; }) },
    { t: "rule", x: "give me: תן לי (ten li) / תני לי (tni li) · take: קח (kach) / קחי (kchi)\ndon't + future: אל תשכח (al tishkach)", note: "Softer: אפשר + infinitive, or אתה יכול …? Add בבקשה at the end." },
    { t: "warn", x: "Lo is not used to forbid one person something: say al tedaber, not lo tedaber. Lo with the future is a prediction, or a commandment: lo tignov, you shall not steal." },
    { t: "key", x: "bo, lech, shev, kum, chake: short commands. Others: the future. A woman: add -i. Don't: al + future." }],
    "Give the command.", ["A man or a woman? A woman's form ends in י.", "To do it: the short form, or the future with ת.", "Not to do it: אל + the future."], "Listen for them at practice in any Israeli series: bo, chake, al tid'ag.");

  /* ---- she- ---- */
  var FR = [[["אני יודע", "אני יודעת"], "I know that"], [["אני חושב", "אני חושבת"], "I think that"], [["הוא אומר"], "He says that"], [["היא שמחה"], "She is happy that"], [["אנחנו מקווים", "אנחנו מקוות"], "We hope that"], [["ברור"], "It is clear that"], [["חבל"], "It's a pity that"]];
  var CL = [["דנה בבית", "Dana is at home"], ["המשחק מחר", "the game is tomorrow"], ["הוא מדבר עברית", "he speaks Hebrew"], ["אין זמן", "there is no time"], ["הם באים מחר", "they are coming tomorrow"], ["יש בעיה", "there is a problem"], ["היא לא פה", "she is not here"], ["החנות סגורה", "the shop is closed"], ["יוסי עובד היום", "Yossi is working today"]];
  var RC = [[["הילד שמשחק הוקי"], "the boy who plays hockey"], [["הספר שאני קורא", "הספר שאני קוראת"], "the book that I am reading"], [["האישה שגרה פה", "האשה שגרה פה"], "the woman who lives here"], [["הסרט שראינו", "הסרט שאנחנו ראינו"], "the film that we saw"], [["החבר שעוזר לי"], "the friend who helps me"], [["המסעדה שאני אוהב", "המסעדה שאני אוהבת"], "the restaurant that I like"], [["השחקן שהבקיע שער"], "the player who scored a goal"], [["האנשים שעובדים פה"], "the people who work here"]];
  D("heshe", "Clauses with she-", 13, function (ctx) {
    var r = ctx.rnd;
    if (r() < 0.3) { var x = lgPick(RC, r); return ask(ctx, "Translate: <b>" + x[1] + "</b>", x[0], ["who, which, that = ש, joined to the next word. The noun it describes takes ה."]); }
    var f = lgPick(FR, r), c = lgPick(CL, r);
    return ask(ctx, "Translate: <b>" + f[1] + " " + c[1] + ".</b>", f[0].map(function (y) { return y + " ש" + c[0] + "."; }), ["that = ש, written as part of the next word: ש" + c[0] + ".", "English may drop 'that'. Hebrew never drops ש."]);
  });
  L("he_she", "heshe", "Joining sentences with she-", "אני יודע שהוא בא", "One letter, ש, does the work of that, who and which. It sticks to the next word and can never be left out.", [
    { t: "p", x: "Ani yode'a she-hu ba: I know that he is coming. Ha-yeled she-mesachek hoki: the boy who plays hockey. The clause after ש keeps normal order. In longer words the same letter hides inside kshe- (when), lifnei she- (before), acharei she- (after), lamrot she- (although) and biglal she- (because)." },
    { t: "tbl", head: ["Hebrew", "Sound", "Meaning"], rows: [["אני חושב שזה טוב", "ani choshev she-ze tov", "I think that it's good"], ["הספר שקניתי", "ha-sefer she-kaniti", "the book I bought"], ["כשהוא בא", "kshe-hu ba", "when he comes"], ["לפני שהלכנו", "lifnei she-halachnu", "before we went"], ["למרות שהפסדנו", "lamrot she-hifsadnu", "although we lost"], ["מה שאתה רוצה", "ma she-ata rotse", "what you want"]] },
    { t: "rule", x: "after a preposition, leave a pronoun behind:\nהחבר שדיברתי איתו = the friend I spoke with (literally 'that I spoke with him')", note: "In formal and Biblical Hebrew the same word is אשר (asher)." },
    { t: "key", x: "ש = that, who, which, attached to the next word, never dropped. kshe- = when, lifnei she- = before, acharei she- = after, lamrot she- = although." }],
    "Join the two parts with ש.", ["Translate the first half.", "Put ש on the first word of the second half.", "Keep the second half in its normal order."], "Turn opinions into sentences: ani choshev she-, nir'e li she-, ani batu'ach she-.");

  /* ---- if I had, I would ---- */
  var HP = [["לי", "הייתי", "I", 0, 1], ["לו", "היה", "he", 0], ["לה", "הייתה", "she", 1], ["לנו", "היינו", "we", 2, 1], ["להם", "היו", "they", 2]];
  var HT = [["זמן", "היה", "time"], ["כסף", "היה", "money"], ["חופש", "היה", "a holiday"], ["כרטיס", "היה", "a ticket"], ["מכונית", "הייתה", "a car"], ["בעיה", "הייתה", "a problem"]];
  var HR = [[["נוסע", "נוסעת", "נוסעים", "נוסעות"], "travel"], [["בא", "באה", "באים", "באות"], "come"], [["נשאר", "נשארת", "נשארים", "נשארות"], "stay"], [["עוזר", "עוזרת", "עוזרים", "עוזרות"], "help"], [["קונה בית", "קונה בית", "קונים בית", "קונות בית"], "buy a house"], [["ישן יותר", "ישנה יותר", "ישנים יותר", "ישנות יותר"], "sleep more"], [["אומר", "אומרת", "אומרים", "אומרות"], "say so"]];
  function haya(x) { return x === "הייתה" ? ["הייתה", "היתה"] : [x]; }
  D("hecond", "If I had, I would", 22, function (ctx) {
    var r = ctx.rnd, p = lgPick(HP, r), t = lgPick(HT, r), v = lgPick(HR, r), forms = [v[0][p[3]]]; if (p[4]) forms.push(v[0][p[3] + 1]);
    var acc = combos([["אם", "אילו", "לו"], haya(t[1]), p[0], t[0], haya(p[1]), forms]);
    return ask(ctx, "Translate: <b>If " + p[2] + " had " + t[2] + ", " + p[2] + " would " + v[1] + ".</b>", acc.map(function (x) { return x + "."; }), ["אם + היה (past) in the first half; היה + the present form in the second.", "The first היה agrees with the thing (" + t[0] + "), the second with the person: " + p[1] + " " + forms[0] + "."], { target: 24 });
  });
  L("he_cond", "hecond", "If I had, I would", "אם היה לי זמן, הייתי נוסע", "Real conditions take im with the future. Imagined ones put haya in both halves.", [
    { t: "p", x: "For a real possibility, both halves are in the future: im yered geshem, nisha'er ba-bayit (if it rains, we'll stay home). For something imagined, use the past of 'to be' in both: im haya li zman, hayiti nose'a. The second half, hayiti with a present form, also means 'I would' on its own, and 'I used to'." },
    { t: "tbl", head: ["Person", "would travel (m.)", "would travel (f.)"], rows: [["I", "הייתי נוסע (hayiti nose'a)", "הייתי נוסעת (hayiti nosa'at)"], ["you", "היית נוסע (hayita)", "היית נוסעת (hayit)"], ["he / she", "היה נוסע (haya)", "הייתה נוסעת (hayta)"], ["we", "היינו נוסעים (hayinu)", "היינו נוסעות"], ["they", "היו נוסעים (hayu)", "היו נוסעות"]] },
    { t: "rule", x: "real: אם + future, future · imagined: אם + היה, היה + present\nI would like: הייתי רוצה (hayiti rotse / rotsa)", note: "אילו and לו are formal words for an imagined 'if'. Hayiti rotse is the polite way to order." },
    { t: "warn", x: "In 'if I had a car', haya agrees with the car, not with you: im hayta li mechonit, because mechonit is feminine." },
    { t: "key", x: "Real: im + future. Imagined: im haya li …, hayiti + present. The first haya agrees with the thing you would have, the second with the person." }],
    "Translate the imagined condition.", ["אם, then היה or הייתה to match the thing.", "לי, לו, לה, לנו or להם for who has it.", "Then היה for the person and the present form of the verb."], "Finish the same line ten ways: im haya li yom chofshi…");

  return { lessons: LESSONS, drills: DRILLS };
})();
if (typeof module !== "undefined") module.exports = { HE_MORE: HE_MORE };
