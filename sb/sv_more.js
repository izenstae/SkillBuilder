/* ============================================================
   SWEDISH: the grammar between the core and B2
   Double definiteness, comparison, commands, reflexives, particle
   verbs, "if I had, I would" and relative clauses. Each drill
   builds its sentences from parts where it can. sv_course.js puts
   the lessons in the path.
   ============================================================ */
var SV_MORE = (function () {
  var LESSONS = [], DRILLS = {};
  function L(id, mode, title, sub, gist, blocks, ask, steps, tip) {
    LESSONS.push({ id: id, mode: mode, pass: 7, of: 10, title: title, sub: sub, gist: gist, blocks: blocks.concat([{ t: "how", drill: title, ask: ask, steps: steps, tip: tip }]) });
  }
  function D(id, name, target, gen) { DRILLS[id] = { name: name, target: target, gen: gen }; }
  function ask(ctx, q, acc, why, o) { return lgAsk("sv", ctx, q, acc, why, o); }

  /* ---- a red car, the red car, the red cars ---- */
  var N = [["bil", "bilen", "bilarna", "car"], ["bok", "boken", "böckerna", "book"], ["tröja", "tröjan", "tröjorna", "sweater"], ["hund", "hunden", "hundarna", "dog"], ["dörr", "dörren", "dörrarna", "door"], ["stad", "staden", "städerna", "city", 0, "cities"],
    ["hus", "huset", "husen", "house", 1], ["rum", "rummet", "rummen", "room", 1], ["fönster", "fönstret", "fönstren", "window", 1], ["äpple", "äpplet", "äpplena", "apple", 1], ["bord", "bordet", "borden", "table", 1]];
  var A = [["stor", "stort", "stora", "big"], ["ny", "nytt", "nya", "new"], ["röd", "rött", "röda", "red"], ["gammal", "gammalt", "gamla", "old"], ["dyr", "dyrt", "dyra", "expensive"], ["vacker", "vackert", "vackra", "beautiful"], ["svart", "svart", "svarta", "black"], ["billig", "billigt", "billiga", "cheap"], ["liten", "litet", "lilla", "small", "små"]];
  D("svdefadj", "The red car", 12, function (ctx) {
    var r = ctx.rnd, n = lgPick(N, r), a = lgPick(A, r), k = (r() * 5) | 0, ett = !!n[4];
    var en = k === 0 ? (/^[aeiou]/.test(a[3]) ? "an " : "a ") + a[3] + " " + n[3] : "the " + a[3] + " " + (k < 3 ? n[3] : n[5] || n[3] + "s");
    var sv = k === 0 ? (ett ? "ett " + a[1] : "en " + a[0]) + " " + n[0] : k < 3 ? (ett ? "det " : "den ") + a[2] + " " + n[1] : "de " + (a[4] || a[2]) + " " + n[2];
    return ask(ctx, "Translate: <b>" + en + "</b> <small>(" + a[0] + ", " + (ett ? "ett " : "en ") + n[0] + ")</small>", sv, [k === 0 ? "Indefinite: the adjective matches en or ett, and the noun stays bare." : "Definite: den / det / de in front, -a on the adjective, and the ending on the noun as well."]);
  });
  L("sv_defadj", "svdefadj", "The red car: definite twice", "den röda bilen", "With an adjective, Swedish says 'the' twice: once in front and once on the end of the noun.", [
    { t: "p", x: "Bilen already means the car. Put an adjective in front and you also need den, det or de: den röda bilen, det stora huset, de nya böckerna. The adjective takes -a in every definite phrase, singular and plural." },
    { t: "tbl", head: ["", "a red …", "the red …", "the red …s"], rows: [["en bil", "en röd bil", "den röda bilen", "de röda bilarna"], ["ett hus", "ett rött hus", "det röda huset", "de röda husen"], ["liten", "en liten bil", "den lilla bilen", "de små bilarna"]] },
    { t: "warn", x: "After a possessive or a genitive the noun goes back to its bare form, but the adjective keeps -a: min röda bil, Annas stora hus." },
    { t: "key", x: "den / det / de + adjective in -a + noun with its ending: den röda bilen, det stora huset, de nya böckerna. Min röda bil has no ending. Liten → lilla, små." }],
    "Translate a, the or the plural.", ["A or the? With a: en or ett, and the adjective matches.", "The: den for en-words, det for ett-words, de for plurals.", "Then -a on the adjective and the ending on the noun."], "Describe what is on your desk: den svarta datorn, det tomma glaset.");

  /* ---- comparison ---- */
  var C = [["lång", "längre", "längst", "tall", "taller", "tallest"], ["snabb", "snabbare", "snabbast", "fast", "faster", "fastest"], ["stark", "starkare", "starkast", "strong", "stronger", "strongest"], ["snäll", "snällare", "snällast", "kind", "kinder", "kindest"], ["gammal", "äldre", "äldst", "old", "older", "oldest"], ["ung", "yngre", "yngst", "young", "younger", "youngest"], ["trött", "tröttare", "tröttast", "tired", "more tired", "most tired"], ["glad", "gladare", "gladast", "happy", "happier", "happiest"]];
  var IRR = [["stor", "större", "störst", "big"], ["liten", "mindre", "minst", "small"], ["bra", "bättre", "bäst", "good"], ["dålig", "sämre", "sämst", "bad"], ["många", "fler", "flest", "many"], ["mycket", "mer", "mest", "much"], ["hög", "högre", "högst", "high"], ["låg", "lägre", "lägst", "low"], ["tung", "tyngre", "tyngst", "heavy"], ["gammal", "äldre", "äldst", "old"], ["ung", "yngre", "yngst", "young"], ["lång", "längre", "längst", "long, tall"], ["kort", "kortare", "kortast", "short"], ["vacker", "vackrare", "vackrast", "beautiful"], ["enkel", "enklare", "enklast", "simple"], ["billig", "billigare", "billigast", "cheap"]];
  var P = [["Anna", "Anna"], ["Erik", "Erik"], ["min bror", "my brother"], ["min syster", "my sister"], ["tränaren", "the coach"], ["Sara", "Sara"]];
  D("svcomp", "Comparisons", 11, function (ctx) {
    var r = ctx.rnd;
    if (r() < 0.45) { var t = lgPick(IRR, r), i = r() < 0.5 ? 1 : 2; return ask(ctx, "<b class='tw'>" + t[0] + "</b> (" + t[3] + "): give the <b>" + (i === 1 ? "comparative (-er)" : "superlative (-est)") + "</b>.", i === 1 && t[1] === "mer" ? ["mer", "mera"] : i === 1 && t[1] === "fler" ? ["fler", "flera"] : t[i], [t.slice(0, 3).join(", ")], { near: [t[3 - i], t[0]], target: 8 }); }
    var a = lgPick(P, r), b = lgPick(P.filter(function (x) { return x !== a; }), r), c = lgPick(C, r), k = (r() * 4) | 0;
    var en = [a[1] + " is " + c[4] + " than " + b[1], a[1] + " is as " + c[3] + " as " + b[1], a[1] + " is not as " + c[3] + " as " + b[1], a[1] + " is the " + c[5] + " on the team"][k];
    var sv = [["är " + c[1] + " än " + b[0]], ["är lika " + c[0] + " som " + b[0]], ["är inte lika " + c[0] + " som " + b[0], "är inte så " + c[0] + " som " + b[0]], ["är " + c[2] + " i laget"]][k];
    return ask(ctx, "Translate: <b>" + lgCap(en) + ".</b>", sv.map(function (x) { return lgCap(a[0]) + " " + x + "."; }), [c.slice(0, 3).join(", ") + ". än = than · lika … som = as … as"]);
  });
  L("sv_comp", "svcomp", "Comparisons", "större än, lika stor som, störst", "Most adjectives add -are and -ast. A short list of common ones changes the vowel, and these are the ones you use every day.", [
    { t: "p", x: "Snabb, snabbare, snabbast. The comparative never changes for en, ett or plural, and 'than' is än. For 'as … as' use lika … som. The superlative after 'the' takes the double definite: den snabbaste bilen, den största staden." },
    { t: "tbl", head: ["Base", "Comparative", "Superlative", "Meaning"], rows: IRR.map(function (x) { return x.slice(); }) },
    { t: "rule", x: "-are, -ast: snabb, snabbare, snabbast\n-re, -st with a new vowel: stor, större, störst · lång, längre, längst\nlong adjectives and participles: mer / mest intresserad", note: "-el, -en and -er drop their e: enkel, enklare; vacker, vackrare. Fler is for things you can count, mer for the rest." },
    { t: "key", x: "-are / -ast, än for than, lika … som for as … as. Learn större, mindre, bättre, sämre, äldre, yngre, längre, fler, mer." }],
    "Give the form, or translate the comparison.", ["More: -are, or the irregular form, then än.", "Equal: lika + the base form + som.", "Most: -ast or the irregular -st."], "Compare two teammates in five sentences.");

  /* ---- commands ---- */
  var I = [["tala", "tala", "talar", "speak"], ["vänta", "vänta", "väntar", "wait"], ["öppna", "öppna", "öppnar", "open"], ["lyssna", "lyssna", "lyssnar", "listen"], ["titta", "titta", "tittar", "look"], ["ringa", "ring", "ringer", "call"], ["köpa", "köp", "köper", "buy"], ["läsa", "läs", "läser", "read"], ["stänga", "stäng", "stänger", "close"], ["hjälpa", "hjälp", "hjälper", "help"],
    ["skriva", "skriv", "skriver", "write"], ["komma", "kom", "kommer", "come"], ["springa", "spring", "springer", "run"], ["äta", "ät", "äter", "eat"], ["dricka", "drick", "dricker", "drink"], ["sitta", "sitt", "sitter", "sit"], ["sova", "sov", "sover", "sleep"], ["göra", "gör", "gör", "do"], ["gå", "gå", "går", "go, walk"], ["ta", "ta", "tar", "take"], ["glömma", "glöm", "glömmer", "forget"], ["vara", "var", "är", "be"]];
  D("svimp", "Commands", 8, function (ctx) {
    var v = lgPick(I, ctx.rnd), neg = ctx.rnd() < 0.35, near = [v[0], v[2], v[0] + "r", v[0].replace(/a$/, "")].filter(function (x) { return x !== v[1]; });
    return ask(ctx, "<b class='tw'>" + v[0] + "</b> (" + v[3] + "): tell someone " + (neg ? "<b>not</b> to do it." : "to do it."), neg ? v[1] + " inte" : v[1], ["Present in -ar: the command is the infinitive (tala!). Present in -er: drop the -er (skriv!). One syllable: no change (gå!).", "Not to do it: inte comes after: " + lgCap(v[1]) + " inte!"], { near: near.map(function (x) { return neg ? x + " inte" : x; }), target: 8 });
  });
  L("sv_imp", "svimp", "Commands and polite requests", "Kom! Vänta! Kan du …?", "The command is the bare stem of the verb. In everyday Swedish a question with kan or skulle does the same job more softly.", [
    { t: "p", x: "Look at the present tense. If it ends in -ar, the command keeps the -a: talar, tala! If it ends in -er, drop the ending: skriver, skriv! kommer, kom! Short verbs do not change: går, gå! There is one form, for one person or many, and inte follows it: Spring inte!" },
    { t: "tbl", head: ["Infinitive", "Present", "Command"], rows: I.slice(0, 16).map(function (x) { return [x[0], x[2], lgCap(x[1]) + "!"]; }) },
    { t: "rule", x: "softer: Kan du öppna fönstret? · Skulle du kunna hjälpa mig? · Hjälp mig, är du snäll.", note: "Swedish has no word for 'please' that fits everywhere. Tack at the end does it when you order: En kaffe, tack." },
    { t: "key", x: "-ar verbs: tala! -er verbs: drop -er, skriv! Short verbs: gå! Not: Spring inte! Softer: Kan du …? Skulle du kunna …?" }],
    "Give the command.", ["What is the present tense?", "-ar: use the infinitive. -er: use the stem alone. One syllable: use it as it is.", "For 'don't', add inte after it."], "Coach yourself in Swedish at practice: kom igen, spring, skjut, vila.");

  /* ---- reflexives ---- */
  var R = [["sätta sig", "sätter", "satte", "sit down", "sat down"], ["lägga sig", "lägger", "lade", "go to bed", "went to bed", "la"], ["känna sig", "känner", "kände", "feel", "felt"], ["lära sig", "lär", "lärde", "learn", "learned"], ["skynda sig", "skyndar", "skyndade", "hurry", "hurried"], ["tvätta sig", "tvättar", "tvättade", "wash", "washed"], ["gifta sig", "gifter", "gifte", "get married", "got married"], ["bestämma sig", "bestämmer", "bestämde", "decide", "decided"], ["röra sig", "rör", "rörde", "move", "moved"], ["ställa sig", "ställer", "ställde", "stand up, place oneself", "stood up"]];
  var RP = [["jag", "mig"], ["du", "dig"], ["han", "sig"], ["hon", "sig"], ["vi", "oss"], ["ni", "er"], ["de", "sig"]];
  D("svrefl", "Reflexive verbs", 9, function (ctx) {
    var v = lgPick(R, ctx.rnd), i = (ctx.rnd() * 7) | 0, past = ctx.rnd() < 0.4, p = RP[i], f = past ? v[2] : v[1], acc = [p[0] + " " + f + " " + p[1]];
    if (past && v[5]) acc.push(p[0] + " " + v[5] + " " + p[1]);
    if (/^[mds]ig$/.test(p[1])) acc = acc.concat(acc.map(function (x) { return x.replace(/mig$/, "mej").replace(/dig$/, "dej").replace(/sig$/, "sej"); }));
    return ask(ctx, "<b class='tw'>" + v[0] + "</b> (" + v[3] + "): say it for <b>" + p[0] + "</b> in the <b>" + (past ? "past" : "present") + "</b>, three words.", acc, ["jag mig · du dig · han, hon, de sig · vi oss · ni er", v[0] + ": " + v[1] + ", " + v[2]], { target: 9 });
  });
  L("sv_refl", "svrefl", "Reflexive verbs", "sätta sig, känna sig, lära sig", "Some verbs carry a pronoun that points back at the subject. It is the ordinary object pronoun, except for sig in the third person.", [
    { t: "p", x: "Jag sätter mig, du sätter dig, hon sätter sig, vi sätter oss, ni sätter er, de sätter sig. English often has no pronoun at all: jag känner mig trött is 'I feel tired', and hon lär sig svenska is 'she is learning Swedish'." },
    { t: "tbl", head: ["Verb", "Present", "Past", "Meaning"], rows: R.map(function (x) { return x.slice(0, 4); }) },
    { t: "rule", x: "main clause: verb, then pronoun, then inte: Jag känner mig inte trött.\nafter a fronted word: Idag känner jag mig trött.", note: "Mig, dig and sig are pronounced mej, dej and sej, and people write them that way in messages." },
    { t: "warn", x: "Sitta is to be sitting, sätta sig is to sit down. The same pairs: ligga and lägga sig, stå and ställa sig." },
    { t: "key", x: "mig dig sig oss er sig, right after the verb. Sig for han, hon, de. Sätta sig = sit down, känna sig = feel, lära sig = learn, lägga sig = go to bed." }],
    "Give subject, verb and pronoun.", ["Present or past form of the verb?", "Match the pronoun to the subject: mig, dig, sig, oss, er, sig.", "The pronoun follows the verb."], "Tell your evening: jag tvättar mig, jag lägger mig, jag känner mig trött.");

  /* ---- particle verbs ---- */
  var PV = [["Jag tycker ___ kaffe.", "om", "I like coffee.", "tycka om = like, with the stress on om. Tycka att is to have an opinion."], ["Hon ser ___ emot resan.", "fram", "She is looking forward to the trip.", "se fram emot = look forward to"], ["Jag håller ___ dig.", "med", "I agree with you.", "hålla med = agree"], ["Känner du ___ honom?", "igen", "Do you recognise him?", "känna igen = recognise"], ["Vi måste ge oss ___ nu.", "av", "We have to set off now.", "ge sig av = set off"],
    ["Han tog ___ sig jackan.", "av", "He took off his jacket.", "ta av sig = take off"], ["Hon tog ___ sig skorna.", "på", "She put on her shoes.", "ta på sig = put on"], ["De ställde ___ matchen.", "in", "They cancelled the game.", "ställa in = cancel"], ["Vi skjuter ___ mötet till fredag.", "upp", "We are postponing the meeting to Friday.", "skjuta upp = postpone"], ["Slå ___ ljuset, är du snäll.", "på", "Turn on the light, please.", "slå på = turn on"],
    ["Kan du stänga ___ datorn?", "av", "Can you turn off the computer?", "stänga av = turn off"], ["Jag gick ___ klockan sex.", "upp", "I got up at six.", "gå upp = get up"], ["Kom ___!", "igen", "Come on!", "kom igen = come on; komma tillbaka is to come back"], ["Jag kommer inte ___ hans namn.", "ihåg", "I don't remember his name.", "komma ihåg = remember"], ["Hon slutade röka och gav aldrig ___.", "upp", "She quit smoking and never gave up.", "ge upp = give up"], ["Vi hälsar ___ mormor på söndag.", "på", "We are visiting Grandma on Sunday.", "hälsa på, stress on på = visit"],
    ["Fyll ___ blanketten här.", "i", "Fill in the form here.", "fylla i = fill in"], ["Pengarna tog ___.", "slut", "The money ran out.", "ta slut = run out"], ["Det beror ___ vädret.", "på", "It depends on the weather.", "bero på = depend on"], ["Han växte ___ i Malmö.", "upp", "He grew up in Malmö.", "växa upp = grow up"], ["Jag letar ___ mina nycklar.", "efter", "I'm looking for my keys.", "leta efter = look for"], ["Vad tänker du ___?", "på", "What are you thinking about?", "tänka på = think about"]];
  var PO = ["om", "med", "av", "på", "in", "upp", "igen", "i", "efter", "fram"];
  D("svpart", "Particle verbs", 9, function (ctx) {
    var r = lgPick(PV, ctx.rnd), clash = { av: ["på"], på: ["av", "i", "efter"], upp: ["in"], "in": ["upp"], efter: ["på"], fram: [], med: ["på", "om", "i"], om: ["med"], i: ["in"] }[r[1]] || [];
    return lgGapQ("sv", ctx, r, [r[1]].concat(lgShuffle(PO.filter(function (x) { return x !== r[1] && clash.indexOf(x) < 0; }), ctx.rnd).slice(0, 3)), 9);
  });
  L("sv_part", "svpart", "Particle verbs", "tycka om, känna igen, ställa in", "A small stressed word after the verb makes a new verb. They are everywhere in spoken Swedish and you cannot guess them from the parts.", [
    { t: "p", x: "Compare hälsa på någon with stress on hälsa (greet someone) and with stress on på (visit someone). A particle carries the stress and changes the meaning; an ordinary preposition does neither. Learn each pair as one word with its stress." },
    { t: "tbl", head: ["Sentence", "Verb"], rows: PV.map(function (x) { return [x[0].replace("___", x[1]), x[3]]; }) },
    { t: "rule", x: "verb (subject) (inte) particle object: Känner du inte igen honom?", note: "Unlike English, the object comes after the particle, even a pronoun: jag känner igen honom, never 'känner honom igen'. The reflexive sig is the exception to watch: ta av sig jackan." },
    { t: "key", x: "The particle is stressed and comes before the object: känna igen honom, ställa in matchen, slå på ljuset. Learn verb + particle as one word." }],
    "Which little word completes the verb?", ["Read the English for the whole meaning.", "Say the verb with each option, with the stress on the little word.", "Pick the pair you have heard as one word."], "Collect them from songs and series; write each with its sentence.");

  /* ---- if I had, I would ---- */
  var S = [["jag", "I"], ["du", "you"], ["hon", "she"], ["han", "he"], ["vi", "we"], ["de", "they"]];
  var IFS = [["hade tid", "had time"], ["bodde i Sverige", "lived in Sweden"], ["hade en bil", "had a car"], ["kunde välja", "could choose"], ["visste svaret", "knew the answer"], ["vann på lotto", "won the lottery"], ["var hemma", "was at home"]];
  var THEN = [["resa mer", "travel more"], ["köpa ett hus", "buy a house"], ["sova mer", "sleep more"], ["säga sanningen", "tell the truth"], ["läsa fler böcker", "read more books"], ["laga mat", "cook"], ["träna varje dag", "train every day"]];
  D("svcond", "If I had, I would", 20, function (ctx) {
    var r = ctx.rnd, s = lgPick(S, r), a = lgPick(IFS, r), b = lgPick(THEN, r), ce = a[1].replace(/^was /, /^(I|he|she)$/.test(s[1]) ? "was " : "were ");
    var om = "om " + s[0] + " " + a[0], sk = "skulle " + s[0] + " " + b[0];
    if (r() < 0.35) {
      var right = lgCap(om) + " " + sk + ".";
      return { kind: "choice", question: "Which is correct? <small>(If " + s[1] + " " + ce + ", " + s[1] + " would " + b[1] + ".)</small>", options: lgShuffle([right, lgCap(om) + " " + s[0] + " skulle " + b[0] + ".", "Om " + s[0] + " skulle " + a[0] + " " + sk + "."], r), answer: right, target: 14, lang: "sv", explain: ["<b>" + right + "</b>", "The verb after om is in the past. The clause in front counts as position one, so skulle comes next and then the subject."], speakAfter: ctx.caps && ctx.caps.tts ? { text: right, lang: "sv-SE" } : null };
    }
    return ask(ctx, "Translate: <b>If " + s[1] + " " + ce + ", " + s[1] + " would " + b[1] + ".</b>", [lgCap(om) + " " + sk + ".", lgCap(om) + " så " + sk + ".", lgCap(s[0]) + " skulle " + b[0] + " " + om + "."], ["om + past, then skulle + infinitive. After the om-clause the verb comes before the subject."], { target: 20 });
  });
  L("sv_cond", "svcond", "If I had, I would", "Om jag hade tid skulle jag …", "Imagined conditions use the ordinary past tense after om and skulle in the other half, almost word for word like English.", [
    { t: "p", x: "Real: Om det regnar stannar vi hemma. Imagined: Om jag hade tid skulle jag resa. Too late: Om jag hade vetat det skulle jag ha kommit. The om-clause is a subordinate clause, so BIFF applies inside it, and when it stands first the main verb follows straight after it." },
    { t: "tbl", head: ["Kind", "After om", "Other half", "Example"], rows: [["real", "present", "present or ska", "Om du vill kan vi gå."], ["imagined", "past", "skulle + infinitive", "Om jag vann skulle jag sluta jobba."], ["too late", "hade + supine", "skulle ha + supine", "Om vi hade tränat mer skulle vi ha vunnit."]] },
    { t: "rule", x: "without om, the verb goes first: Hade jag tid skulle jag resa.\npolite: Jag skulle vilja ha en kaffe. = I would like a coffee.", note: "Vore is the old subjunctive of vara and is still used: om jag vore du = if I were you." },
    { t: "key", x: "Om + past, skulle + infinitive. Om first → skulle before the subject. Too late: om … hade -t, skulle … ha -t. Skulle vilja ha = would like." }],
    "Translate or choose the right order.", ["After om: the past tense, never skulle.", "Then skulle straight away, then the subject.", "Then the infinitive, without att."], "Finish the same line ten ways: om jag vore tränare…");

  /* ---- relatives ---- */
  var RL = [["Mannen ___ bor här är läkare.", "som", "The man who lives here is a doctor.", "Who, which, that: som."], ["Boken ___ jag läser är bra.", "som", "The book I'm reading is good.", "Som can be dropped here, because jag is the subject, but it is never wrong."], ["Flickan ___ pappa är tränare spelar bäst.", "vars", "The girl whose dad is a coach plays best.", "Whose: vars."], ["Staden ___ jag föddes är liten.", "där", "The town where I was born is small.", "A place you are in: där."],
    ["Jag förstår inte ___ du säger.", "vad", "I don't understand what you are saying.", "'What' inside another sentence: vad (or det som)."], ["Laget ___ vann är från Luleå.", "som", "The team that won is from Luleå.", "Som is the subject here, so it must stay."], ["Kaféet ___ vi träffades har stängt.", "där", "The café where we met has closed.", "Where: där."], ["Hon frågade ___ jag kom från.", "var", "She asked where I came from.", "An indirect question: var, with ordinary clause order."],
    ["Jag vet inte ___ som ringde.", "vem", "I don't know who called.", "When the question word is the subject, add som: vem som ringde."], ["En författare ___ böcker jag gillar kommer hit.", "vars", "An author whose books I like is coming here.", "Whose: vars."], ["Det är hon ___ är kapten.", "som", "She is the one who is captain.", "Det är … som picks someone out."], ["Vet du ___ tåget går?", "när", "Do you know when the train leaves?", "An indirect question: när, then subject, then verb."],
    ["Huset ___ de bor är gammalt.", "där", "The house where they live is old.", "Where: där."], ["Allt ___ du behöver finns här.", "som", "Everything you need is here.", "Allt som."], ["Jag undrar ___ hon inte svarar.", "varför", "I wonder why she isn't answering.", "Indirect question, and BIFF: inte before the verb."], ["Vännen ___ jag bor med är från Umeå.", "som", "The friend I live with is from Umeå.", "The preposition goes to the end of the clause: som jag bor med."]];
  D("svsom", "Som, vars, där", 8, function (ctx) { var r = lgPick(RL, ctx.rnd); return lgGapQ("sv", ctx, r, [r[1]].concat(lgShuffle(["som", "vars", "där", "vad", "när"].filter(function (x) { return x !== r[1] && !(x === "där" && r[1] === "var") && !(x === "vad" && r[1] === "varför"); }), ctx.rnd).slice(0, 3)), 8); });
  L("sv_som", "svsom", "Joining sentences: som, vars, där", "Relative clauses and indirect questions", "Som does the work of who, which and that. With vars, där and the question words you can hang any clause on any noun.", [
    { t: "p", x: "Som never changes. When it is the subject of its clause it must stay: mannen som bor här. When the clause has its own subject you may drop it: boken (som) jag läser. Prepositions go to the end: vännen som jag bor med. Inside all these clauses BIFF holds: en film som jag inte har sett." },
    { t: "tbl", head: ["Word", "Meaning", "Example"], rows: [["som", "who, which, that", "laget som vann"], ["vars", "whose", "flickan vars pappa är tränare"], ["där / dit", "where / to where", "staden där jag bor, staden dit vi åkte"], ["det som, vad", "what, the thing that", "Jag gör vad jag vill."], ["vem som, vad som", "who, what, as the subject of an indirect question", "Jag vet inte vem som ringde."]] },
    { t: "warn", x: "An indirect question has clause order, not question order: Vet du när tåget går? and not 'när går tåget' after vet du." },
    { t: "key", x: "Som = who, which, that; droppable unless it is the subject. Vars = whose. Där = where. Indirect questions: subject before verb, and vem som when 'who' is the subject." }],
    "Which word joins the sentence?", ["A person or thing right before the gap, and no owning: som.", "The next noun belongs to it: vars. A place: där.", "After vet, frågar, undrar: a question word."], "Describe five people with one som-clause each.");

  return { lessons: LESSONS, drills: DRILLS };
})();
if (typeof module !== "undefined") module.exports = { SV_MORE: SV_MORE };
