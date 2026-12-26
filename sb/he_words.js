/* ============================================================
   HEBREW: the modern words from 424 to 1,000
   Twenty more sets, merged into HE_VOCAB. One word a line:
   word with points | sound | meaning | part of speech | forms or notes | example | example in English
   A word's place in its set is its id on the schedule, so add new
   words at the end of a set and never reorder one.
   ============================================================ */

/* the lines of a set as rows: every field trimmed, in the order they are written */
function heRows(text) { return text.trim().split("\n").map(function (l) { return l.split("|").map(function (x) { return x.trim(); }); }); }

var HE_WORDS = [
{ id: "he_v15", title: "Little words: where and which way", sub: "Al, shel, im, leyad, ad", gist: "The prepositions are in nearly every sentence. You have been reading them in the examples; now they go on the schedule.",
  intro: "The four shortest prepositions are glued to the next word: בְּ (in), לְ (to), מִ (from), כְּ (as). The ones here stand alone, and most take the pronoun endings: עָלַי (on me), אִתִּי (with me), לְיָדִי (next to me).", rows: heRows(`
עַל | al | on / about | prep | עָלַי (alai) = on me | הַסֵּפֶר עַל הַשֻּׁלְחָן. | The book is on the table.
שֶׁל | shel | of / belonging to | prep | שֶׁלִּי (sheli) = mine | זֶה הַכֶּלֶב שֶׁל דָּנָה. | This is Dana's dog.
עִם | im | with | prep | אִתִּי (iti) = with me | קָפֶה עִם חָלָב, בְּבַקָּשָׁה. | Coffee with milk, please.
בְּלִי | bli | without | prep |  | תֵּה בְּלִי סֻכָּר. | Tea without sugar.
אֵצֶל | etsel | at (someone's place) | prep | אֶצְלִי (etsli) = at my place | אֲנִי אֵצֶל חָבֵר. | I'm at a friend's.
בֵּין | bein | between | prep |  | הַבַּנְק בֵּין הַמָּלוֹן וְהַכִּכָּר. | The bank is between the hotel and the square.
לְיַד | leyad | next to | prep | לְיָדִי (leyadi) = next to me | אֲנִי גָּר לְיַד הַיָּם. | I live next to the sea.
מוּל | mul | opposite / facing | prep |  | הַמִּסְעָדָה מוּל הַבַּנְק. | The restaurant is opposite the bank.
מִתַּחַת לְ | mitachat le | under | prep |  | הֶחָתוּל מִתַּחַת לַמִּטָּה. | The cat is under the bed.
מֵעַל | me'al | above | prep |  | הַתְּמוּנָה מֵעַל הַמִּטָּה. | The picture is above the bed.
בְּתוֹךְ | betoch | inside / within | prep |  | הַמַּפְתֵּחַ בְּתוֹךְ הַתִּיק. | The key is inside the bag.
מִחוּץ לְ | michuts le | outside of | prep |  | הֵם גָּרִים מִחוּץ לָעִיר. | They live outside the city.
סְבִיב | sviv | around | prep |  | יָשַׁבְנוּ סְבִיב הַשֻּׁלְחָן. | We sat around the table.
מֵאֲחוֹרֵי | me'achorei | behind | prep |  | הַכֶּלֶב מֵאֲחוֹרֵי הַדֶּלֶת. | The dog is behind the door.
עַד | ad | until / up to | prep |  | אֲנִי עוֹבֵד עַד חָמֵשׁ. | I work until five.
מֵאָז | me'az | since | prep | מֵאָז שֶׁ + clause | אֲנִי גָּר כָּאן מֵאָז יָנוּאָר. | I have lived here since January.
לְפִי | lefi | according to | prep |  | לְפִי דָּנָה, אֵין הַיּוֹם שִׁעוּר. | According to Dana, there's no class today.
נֶגֶד | neged | against | prep |  | אֲנַחְנוּ מְשַׂחֲקִים נֶגֶד קְבוּצָה חֲזָקָה. | We're playing against a strong team.
בִּשְׁבִיל | bishvil | for (someone) | prep | בִּשְׁבִילְךָ (bishvilcha) = for you | זֶה בִּשְׁבִיל אִמָּא. | This is for Mum.
כְּמוֹ | kmo | like / as | prep |  | הוּא מְדַבֵּר כְּמוֹ אַבָּא שֶׁלּוֹ. | He talks like his father.
אוֹ | o | or | conj |  | תֵּה אוֹ קָפֶה? | Tea or coffee?
אֲפִלּוּ | afilu | even | adv |  | אֲפִלּוּ סָבְתָא שֶׁלִּי מְשַׂחֶקֶת. | Even my grandmother plays.
כְּדֵי | kedei | in order to | conj | + infinitive | בָּאתִי כְּדֵי לַעֲזֹר. | I came to help.
אֶלָּא | ela | but rather | conj | after a negative: לֹא … אֶלָּא | זֶה לֹא תֵּה אֶלָּא קָפֶה. | It's not tea but coffee.
בִּפְנִים | bifnim | inside (adverb) | adv |  | חַם בִּפְנִים. | It's warm inside.
בַּחוּץ | bachuts | outside (adverb) | adv |  | קַר בַּחוּץ. | It's cold outside.
לְמַעְלָה | lemala | up / upstairs | adv | stress on the middle: leMAla | הַחֶדֶר לְמַעְלָה. | The room is upstairs.
לְמַטָּה | lemata | down / downstairs | adv | stress on the middle: leMAta | הֵם מְחַכִּים לְמַטָּה. | They're waiting downstairs.
קָדִימָה | kadima | forward / come on! | adv | stress on the middle: kaDIma | קָדִימָה, הוֹלְכִים! | Come on, let's go!
`) },
{ id: "he_v16", title: "Little words: who, which, how many", sub: "Mashehu, mishehu, hakol, harbe", gist: "The words that point and count, among the commonest in the language.",
  intro: "Negatives double up: אֲנִי לֹא רוֹאֶה אַף אֶחָד, literally 'I don't see nobody'. הֲכִי goes before the adjective and makes it 'the most': הֲכִי טוֹב, the best.", rows: heRows(`
זֹאת | zot | this (f.) | pron | also זוֹ (zo) | זֹאת אֲחוֹתִי. | This is my sister.
אֵלֶּה | ele | these | pron | also אֵלּוּ (elu) | אֵלֶּה הַחֲבֵרִים שֶׁלִּי. | These are my friends.
הַהוּא | hahu | that (over there) | pron | הַהִיא (hahi) = f. | מִי הָאִישׁ הַהוּא? | Who is that man?
מַשֶּׁהוּ | mashehu | something | pron | stress: MAshehu | אַתָּה רוֹצֶה מַשֶּׁהוּ לִשְׁתּוֹת? | Do you want something to drink?
מִישֶׁהוּ | mishehu | someone | pron | stress: MIshehu; מִישֶׁהִי = f. | מִישֶׁהוּ בַּדֶּלֶת. | Someone is at the door.
שׁוּם דָּבָר | shum davar | nothing | pron | with לֹא or אֵין | אֵין לִי שׁוּם דָּבָר. | I have nothing.
אַף אֶחָד | af echad | nobody | pron | with לֹא | אַף אֶחָד לֹא יוֹדֵעַ. | Nobody knows.
הַכֹּל | hakol | everything | pron |  | הַכֹּל בְּסֵדֶר. | Everything is fine.
כֻּלָּם | kulam | everyone | pron | takes a plural verb | כֻּלָּם כָּאן. | Everyone is here.
כָּל | kol | every / all | pron | כָּל יוֹם = every day, כָּל הַיּוֹם = all day | אֲנִי רָץ כָּל יוֹם. | I run every day.
הַרְבֵּה | harbe | many / a lot of | adv | goes before the noun | יֵשׁ כָּאן הַרְבֵּה אֲנָשִׁים. | There are a lot of people here.
מְעַט | me'at | few / not much | adv | more formal than קְצָת | יֵשׁ לָנוּ מְעַט זְמַן. | We have little time.
כַּמָּה | kama | how much / how many / a few | pron |  | כַּמָּה זֶה עוֹלֶה? | How much does it cost?
אֵיזֶה | eize | which / what kind of | pron | אֵיזוֹ (eizo) = f. | אֵיזֶה סֵפֶר אַתָּה קוֹרֵא? | Which book are you reading?
אַחֵר | acher | other / different | adj | אַחֶרֶת, אֲחֵרִים, אֲחֵרוֹת | אֲנִי רוֹצֶה מָקוֹם אַחֵר. | I want another place.
עוֹד | od | more / another | adv |  | עוֹד קָפֶה, בְּבַקָּשָׁה. | Another coffee, please.
יוֹתֵר | yoter | more (comparing) | adv | after or before the adjective | הַיּוֹם קַר יוֹתֵר. | Today is colder.
פָּחוֹת | pachot | less | adv |  | אֲנִי עוֹבֵד פָּחוֹת עַכְשָׁו. | I work less now.
הֲכִי | hachi | the most | adv |  | זֶה הַסֵּפֶר הֲכִי טוֹב. | It's the best book.
כָּל כָּךְ | kol kach | so / so much | adv |  | זֶה כָּל כָּךְ טָעִים! | It's so tasty!
מַסְפִּיק | maspik | sufficient / enough | adv |  | יֵשׁ מַסְפִּיק אֹכֶל. | There's enough food.
שְׁנֵיהֶם | shneihem | both of them | pron | שְׁנֵינוּ (shneinu) = both of us | שְׁנֵיהֶם סְטוּדֶנְטִים. | Both of them are students.
אוֹתוֹ | oto | him / the same | pron | אוֹתָהּ = her; אוֹתוֹ דָּבָר = the same thing | אֲנִי מַכִּיר אוֹתוֹ. | I know him.
עַצְמִי | atsmi | myself | pron | עַצְמְךָ, עַצְמוֹ, עַצְמָהּ | עָשִׂיתִי אֶת זֶה בְּעַצְמִי. | I did it myself.
לְבַד | levad | alone | adv |  | הִיא גָּרָה לְבַד. | She lives alone.
בְּיַחַד | beyachad | together | adv | also יַחַד (yachad) | אֲנַחְנוּ לוֹמְדִים בְּיַחַד. | We study together.
כָּכָה | kacha | like this | adv | stress on the first: KAcha | עוֹשִׂים אֶת זֶה כָּכָה. | You do it like this.
הִנֵּה | hine | here is | adv |  | הִנֵּה הָאוֹטוֹבּוּס! | Here's the bus!
לְאָן | le'an | to where | adv |  | לְאָן אַתָּה הוֹלֵךְ? | Where are you going?
רֹב | rov | most (of) | n | רֹב הָאֲנָשִׁים = most people | רֹב הַחֲנֻיּוֹת סְגוּרוֹת. | Most of the shops are closed.
`) },
{ id: "he_v17", title: "Thirty more everyday verbs", sub: "Lasim, latset, lehagi'a, lachazor", gist: "After the first thirty verbs, these do most of the work in ordinary talk.",
  intro: "The forms given are the present: he, then she. לַעֲזֹב is to leave a place or a person, לְהַשְׁאִיר is to leave a thing behind, and לָצֵאת is to go out.", rows: heRows(`
לָשִׂים | lasim | to put | verb | שָׂם, שָׂמָה | אֵיפֹה לָשִׂים אֶת הַתִּיק? | Where should I put the bag?
לָצֵאת | latset | to go out | verb | יוֹצֵא, יוֹצֵאת | אֲנִי רוֹצֶה לָצֵאת הָעֶרֶב. | I want to go out tonight.
לְהַגִּיעַ | lehagi'a | to arrive | verb | מַגִּיעַ, מַגִּיעָה | מָתַי הָרַכֶּבֶת מַגִּיעָה? | When does the train arrive?
לַחֲזֹר | lachazor | to return / come back | verb | חוֹזֵר, חוֹזֶרֶת | אֲנִי חוֹזֵר מָחָר. | I'm coming back tomorrow.
לְהַמְשִׁיךְ | lehamshich | to continue | verb | מַמְשִׁיךְ, מַמְשִׁיכָה | אֶפְשָׁר לְהַמְשִׁיךְ? | Can we continue?
לְהִתְקַשֵּׁר | lehitkasher | to phone | verb | מִתְקַשֵּׁר, מִתְקַשֶּׁרֶת; + לְ | אֲנִי צָרִיךְ לְהִתְקַשֵּׁר לְאִמָּא. | I need to call Mum.
לַעֲזֹב | la'azov | to leave (a place, a person) | verb | עוֹזֵב, עוֹזֶבֶת | הִיא רוֹצָה לַעֲזֹב אֶת הָעִיר. | She wants to leave the city.
לְהַשְׁאִיר | lehash'ir | to leave behind | verb | מַשְׁאִיר, מַשְׁאִירָה | אֶפְשָׁר לְהַשְׁאִיר כָּאן תִּיק? | Can I leave a bag here?
לְחַפֵּשׂ | lechapes | to look for | verb | מְחַפֵּשׂ, מְחַפֶּשֶׂת | אֲנִי מְחַפֵּשׂ אֶת הַמַּפְתֵּחַ. | I'm looking for the key.
לְהִסְתַּכֵּל | lehistakel | to look at | verb | מִסְתַּכֵּל, מִסְתַּכֶּלֶת; + עַל | אֲנִי אוֹהֵב לְהִסְתַּכֵּל עַל הַיָּם. | I like looking at the sea.
לְהִכָּנֵס | lehikanes | to enter | verb | נִכְנָס, נִכְנֶסֶת | אֶפְשָׁר לְהִכָּנֵס? | May I come in?
לְהִשְׁתַּמֵּשׁ | lehishtamesh | to use | verb | מִשְׁתַּמֵּשׁ, מִשְׁתַּמֶּשֶׁת; + בְּ | אֶפְשָׁר לְהִשְׁתַּמֵּשׁ בַּטֵּלֵפוֹן? | May I use the phone?
לְשַׁלֵּם | leshalem | to pay | verb | מְשַׁלֵּם, מְשַׁלֶּמֶת | אֲנִי רוֹצֶה לְשַׁלֵּם. | I'd like to pay.
לִמְכֹּר | limkor | to sell | verb | מוֹכֵר, מוֹכֶרֶת | הוּא רוֹצֶה לִמְכֹּר אֶת הַמְּכוֹנִית. | He wants to sell the car.
לִשְׁלֹחַ | lishloach | to send | verb | שׁוֹלֵחַ, שׁוֹלַחַת | אֲנִי צָרִיךְ לִשְׁלֹחַ מִכְתָּב. | I need to send a letter.
לְקַבֵּל | lekabel | to receive / get | verb | מְקַבֵּל, מְקַבֶּלֶת | כֵּיף לְקַבֵּל מַתָּנָה. | It's fun to get a present.
לְהִשָּׁאֵר | lehisha'er | to stay | verb | נִשְׁאָר, נִשְׁאֶרֶת | אֲנִי רוֹצָה לְהִשָּׁאֵר בַּבַּיִת. | I want to stay at home.
לִפֹּל | lipol | to fall | verb | נוֹפֵל, נוֹפֶלֶת | זְהִירוּת, לֹא לִפֹּל! | Careful, don't fall!
לָרוּץ | laruts | to run | verb | רָץ, רָצָה | אֲנִי אוֹהֵב לָרוּץ בַּבֹּקֶר. | I like running in the morning.
לָרֶדֶת | laredet | to go down / get off | verb | יוֹרֵד, יוֹרֶדֶת | אֵיפֹה צָרִיךְ לָרֶדֶת? | Where do I need to get off?
לְהַחֲלִיף | lehachalif | to change / swap | verb | מַחֲלִיף, מַחֲלִיפָה | אֲנִי רוֹצֶה לְהַחֲלִיף חֻלְצָה. | I want to change my shirt.
לִשְׁכֹּחַ | lishkoach | to forget | verb | שׁוֹכֵחַ, שׁוֹכַחַת | אָסוּר לִשְׁכֹּחַ אֶת הַכַּרְטִיס. | You mustn't forget the ticket.
לְהַרְאוֹת | lehar'ot | to show | verb | מַרְאֶה, מַרְאָה | אַתָּה יָכוֹל לְהַרְאוֹת לִי? | Can you show me?
לְנַסּוֹת | lenasot | to try | verb | מְנַסֶּה, מְנַסָּה | אֲנִי רוֹצֶה לְנַסּוֹת. | I want to try.
לִבְחֹר | livchor | to choose | verb | בּוֹחֵר, בּוֹחֶרֶת | קָשֶׁה לִבְחֹר. | It's hard to choose.
לִהְיוֹת | lihyot | to be | verb | no present; past הָיָה, future יִהְיֶה | הִיא רוֹצָה לִהְיוֹת רוֹפְאָה. | She wants to be a doctor.
לְהַפְסִיק | lehafsik | to stop (doing something) | verb | מַפְסִיק, מַפְסִיקָה | אֲנִי רוֹצֶה לְהַפְסִיק עַכְשָׁו. | I want to stop now.
לַעֲבֹר | la'avor | to pass / move (house) | verb | עוֹבֵר, עוֹבֶרֶת | אֲנַחְנוּ רוֹצִים לַעֲבֹר דִּירָה. | We want to move to another flat.
לְהַחֲזִיק | lehachazik | to hold | verb | מַחֲזִיק, מַחֲזִיקָה | אַתָּה יָכוֹל לְהַחֲזִיק אֶת זֶה? | Can you hold this?
לְהַכִּיר | lehakir | to know (a person) / get to know | verb | מַכִּיר, מַכִּירָה | נָעִים לְהַכִּיר. | Nice to meet you.
`) },
{ id: "he_v18", title: "Describing things", sub: "Big, new, cheap, clean, slow", gist: "Adjectives in pairs of opposites, which is the quickest way to keep them.",
  intro: "The adjective follows the noun and copies its gender, number and article: הַבַּיִת הַגָּדוֹל (the big house), עִיר גְּדוֹלָה (a big city). יָשָׁן is old for things, זָקֵן for people.", rows: heRows(`
גָּדוֹל | gadol | big | adj | גְּדוֹלָה, גְּדוֹלִים, גְּדוֹלוֹת | זֶה בַּיִת גָּדוֹל. | It's a big house.
קָטָן | katan | small | adj | קְטַנָּה, קְטַנִּים, קְטַנּוֹת | יֵשׁ לִי חֶדֶר קָטָן. | I have a small room.
חָדָשׁ | chadash | new | adj | חֲדָשָׁה, חֲדָשִׁים, חֲדָשׁוֹת | יֵשׁ לִי מַחְשֵׁב חָדָשׁ. | I have a new computer.
יָשָׁן | yashan | old (thing) | adj | יְשָׁנָה, יְשָׁנִים, יְשָׁנוֹת | זֶה סֵפֶר יָשָׁן. | It's an old book.
רַע | ra | bad | adj | רָעָה, רָעִים, רָעוֹת | זֶה רַעְיוֹן רַע. | It's a bad idea.
אָרֹךְ | aroch | long | adj | אֲרֻכָּה, אֲרֻכִּים, אֲרֻכּוֹת | הָיָה יוֹם אָרֹךְ. | It was a long day.
קָצָר | katsar | short (length) | adj | קְצָרָה, קְצָרִים | הַסֶּרֶט קָצָר. | The film is short.
רָחָב | rachav | wide | adj | רְחָבָה, רְחָבִים | זֶה רְחוֹב רָחָב. | It's a wide street.
צַר | tsar | narrow | adj | צָרָה, צָרִים | הָרְחוֹב צַר מְאוֹד. | The street is very narrow.
שָׁמֵן | shamen | fat | adj | שְׁמֵנָה, שְׁמֵנִים | הֶחָתוּל שָׁמֵן. | The cat is fat.
רָזֶה | raze | thin | adj | רָזָה, רָזִים | אָחִי גָּבוֹהַּ וְרָזֶה. | My brother is tall and thin.
נָקִי | naki | clean | adj | נְקִיָּה, נְקִיִּים | הַמִּטְבָּח נָקִי. | The kitchen is clean.
מְלֻכְלָךְ | meluchlach | dirty | adj | מְלֻכְלֶכֶת, מְלֻכְלָכִים | הַמְּעִיל שֶׁלִּי מְלֻכְלָךְ. | My coat is dirty.
זוֹל | zol | cheap | adj | זוֹלָה, זוֹלִים | הָאֹכֶל כָּאן זוֹל. | The food here is cheap.
יָקָר | yakar | expensive / dear | adj | יְקָרָה, יְקָרִים | זֶה יָקָר מִדַּי. | It's too expensive.
עָשִׁיר | ashir | rich | adj | עֲשִׁירָה, עֲשִׁירִים | הוּא אִישׁ עָשִׁיר. | He's a rich man.
עָנִי | ani | poor | adj | עֲנִיָּה, עֲנִיִּים | הוּא הָיָה יֶלֶד עָנִי. | He was a poor boy.
מָלֵא | male | full | adj | מְלֵאָה, מְלֵאִים | הָאוֹטוֹבּוּס מָלֵא. | The bus is full.
רֵיק | reik | empty | adj | רֵיקָה, רֵיקִים | הַבַּקְבּוּק רֵיק. | The bottle is empty.
פָּתוּחַ | patuach | open | adj | פְּתוּחָה, פְּתוּחִים | הַבַּנְק פָּתוּחַ. | The bank is open.
סָגוּר | sagur | closed | adj | סְגוּרָה, סְגוּרִים | בְּשַׁבָּת הַכֹּל סָגוּר. | Everything is closed on Saturday.
פָּנוּי | panui | free / available | adj | פְּנוּיָה, פְּנוּיִים | הַכִּסֵּא הַזֶּה פָּנוּי? | Is this chair free?
עָסוּק | asuk | busy | adj | עֲסוּקָה, עֲסוּקִים | אֲנִי עָסוּק הַיּוֹם. | I'm busy today.
מָהִיר | mahir | fast | adj | מְהִירָה; מַהֵר (maher) = quickly | הוּא שַׂחְקָן מָהִיר. | He's a fast player.
אִטִּי | iti | slow | adj | אִטִּית; לְאַט (le'at) = slowly | הָאִינְטֶרְנֶט אִטִּי. | The internet is slow.
רַךְ | rach | soft | adj | רַכָּה, רַכִּים | הַלֶּחֶם רַךְ. | The bread is soft.
כָּבֵד | kaved | heavy | adj | כְּבֵדָה, כְּבֵדִים | הַתִּיק כָּבֵד. | The bag is heavy.
מְכֹעָר | mecho'ar | ugly | adj | מְכֹעֶרֶת, מְכֹעָרִים | זֶה בִּנְיָן מְכֹעָר. | It's an ugly building.
שׁוֹנֶה | shone | different | adj | שׁוֹנָה, שׁוֹנִים | כָּל יוֹם שׁוֹנֶה. | Every day is different.
רָגִיל | ragil | usual / ordinary | adj | רְגִילָה; רָגִיל לְ = used to | זֶה הָיָה יוֹם רָגִיל. | It was an ordinary day.
`) },
{ id: "he_v19", title: "The core abstract nouns", sub: "Life, part, place, truth, reason", gist: "Nouns with no picture, which is why they need the schedule more than table and chair do.",
  intro: "Life is always plural in Hebrew: הַחַיִּים יָפִים, 'the lives are beautiful'. אֲנָשִׁים is the plural of אִישׁ, and מָקוֹם is masculine although its plural is מְקוֹמוֹת.", rows: heRows(`
חַיִּים | chayim | life | n | m., always plural | הַחַיִּים קְצָרִים. | Life is short.
מָוֶת | mavet | death | n | m. | הוּא לֹא מְפַחֵד מִמָּוֶת. | He isn't afraid of death.
אֲנָשִׁים | anashim | people | n | m. pl. of אִישׁ | הֵם אֲנָשִׁים טוֹבִים. | They are good people.
בֶּן אָדָם | ben adam | person / human being | n | m., pl. בְּנֵי אָדָם | הוּא בֶּן אָדָם טוֹב. | He's a good person.
חֵלֶק | chelek | part | n | m., pl. חֲלָקִים | זֶה הַחֵלֶק הַטּוֹב. | This is the good part.
מָקוֹם | makom | place | n | m., pl. מְקוֹמוֹת | זֶה מָקוֹם שָׁקֵט. | It's a quiet place.
צַד | tsad | side | n | m., pl. צְדָדִים | הַתַּחֲנָה בַּצַּד הַשֵּׁנִי. | The station is on the other side.
צוּרָה | tsura | shape / form | n | f. | יֵשׁ לָזֶה צוּרָה שֶׁל כּוֹכָב. | It has the shape of a star.
דֻּגְמָה | dugma | example | n | f., pl. דֻּגְמָאוֹת; לְדֻגְמָה = for example | תֵּן לִי דֻּגְמָה. | Give me an example.
רַעְיוֹן | ra'ayon | idea | n | m., pl. רַעְיוֹנוֹת | יֵשׁ לִי רַעְיוֹן! | I have an idea!
אֱמֶת | emet | truth | n | f. | זֹאת הָאֱמֶת. | That's the truth.
שֶׁקֶר | sheker | lie | n | m., pl. שְׁקָרִים | זֶה שֶׁקֶר! | That's a lie!
סִבָּה | siba | reason / cause | n | f. | אֵין לִי סִבָּה. | I don't have a reason.
מִסְפָּר | mispar | number | n | m. | מָה מִסְפַּר הַטֵּלֵפוֹן שֶׁלְּךָ? | What's your phone number?
נְקֻדָּה | nekuda | point / full stop | n | f. | זֹאת נְקֻדָּה חֲשׁוּבָה. | That's an important point.
פַּעַם | pa'am | time (occasion) / once | n | f., pl. פְּעָמִים | זֹאת הַפַּעַם הָרִאשׁוֹנָה. | It's the first time.
מִקְרֶה | mikre | case / event | n | m.; בְּמִקְרֶה = by chance | זֶה מִקְרֶה מוּזָר. | It's a strange case.
עֻבְדָּה | uvda | fact | n | f. | זֹאת עֻבְדָּה. | It's a fact.
סוֹף | sof | end | n | m.; בַּסּוֹף = in the end | הַסּוֹף עָצוּב. | The ending is sad.
הַתְחָלָה | hatchala | beginning | n | f. | בַּהַתְחָלָה לֹא הֵבַנְתִּי. | At first I didn't understand.
אַהֲבָה | ahava | love | n | f. | זֶה סִפּוּר אַהֲבָה. | It's a love story.
גִּיל | gil | age | n | m. | אֲנַחְנוּ בְּאוֹתוֹ גִּיל. | We're the same age.
הֶבְדֵּל | hevdel | difference | n | m. | מָה הַהֶבְדֵּל? | What's the difference?
נִסָּיוֹן | nisayon | experience / attempt | n | m., pl. נִסְיוֹנוֹת | יֵשׁ לָהּ הַרְבֵּה נִסָּיוֹן. | She has a lot of experience.
כְּלָל | klal | rule | n | m.; בִּכְלָל = at all, in general | זֶה כְּלָל קַל. | It's an easy rule.
תְּמוּנָה | tmuna | picture / photo | n | f. | זֹאת תְּמוּנָה יָפָה. | It's a nice picture.
נוֹשֵׂא | nose | topic / subject | n | m. | זֶה נוֹשֵׂא מְעַנְיֵן. | It's an interesting topic.
סוּג | sug | kind / type | n | m. | אֵיזֶה סוּג שֶׁל מוּזִיקָה? | What kind of music?
מַצָּב | matsav | situation / state | n | m.; מָה הַמַּצָּב? = what's up? | הַמַּצָּב קָשֶׁה. | The situation is hard.
כֹּחַ | koach | power / strength | n | m., pl. כֹּחוֹת | אֵין לִי כֹּחַ. | I have no energy.
`) },
{ id: "he_v20", title: "Family and people", sub: "Grandparents, couples, neighbours", gist: "The rest of the family and the people around it, with the verbs of a life.",
  intro: "בַּעַל is a husband and also an owner. In possession Hebrew often uses the ending for family: אָחִי (my brother), אִשְׁתּוֹ (his wife), בַּעֲלָהּ (her husband).", rows: heRows(`
בֵּן | ben | son / boy | n | m., pl. בָּנִים | הַבֵּן שֶׁלִּי בֶּן שְׁנָתַיִם. | My son is two.
בַּת | bat | daughter / girl | n | f., pl. בָּנוֹת | הַבַּת שֶׁלָּהֶם סְטוּדֶנְטִית. | Their daughter is a student.
סַבָּא | saba | grandfather | n | m. | סַבָּא שֶׁלִּי גָּר אִתָּנוּ. | My grandfather lives with us.
סָבְתָא | savta | grandmother | n | f. | הַמָּרָק שֶׁל סָבְתָא טָעִים. | Grandma's soup is tasty.
דּוֹד | dod | uncle | n | m. | הַדּוֹד שֶׁלִּי רוֹפֵא. | My uncle is a doctor.
דּוֹדָה | doda | aunt | n | f. | הַדּוֹדָה שֶׁלִּי גָּרָה בְּחֵיפָה. | My aunt lives in Haifa.
בֶּן דּוֹד | ben dod | cousin (m.) | n | m.; בַּת דּוֹדָה = f. | הוּא בֶּן דּוֹד שֶׁלִּי. | He's my cousin.
אַחְיָן | achyan | nephew | n | m.; אַחְיָנִית = niece | הָאַחְיָן שֶׁלִּי מְשַׂחֵק הוֹקִי. | My nephew plays hockey.
נֶכֶד | neched | grandson | n | m.; נֶכְדָּה = granddaughter | יֵשׁ לָהּ נֶכֶד בְּקָנָדָה. | She has a grandson in Canada.
בַּעַל | ba'al | husband / owner | n | m. | הִיא בָּאָה עִם הַבַּעַל שֶׁלָּהּ. | She came with her husband.
חֲבֵרָה | chavera | friend (f.) / girlfriend | n | f., pl. חֲבֵרוֹת | יֵשׁ לוֹ חֲבֵרָה. | He has a girlfriend.
הוֹרִים | horim | parents | n | m. pl. | הַהוֹרִים שֶׁלִּי בְּטוֹרוֹנְטוֹ. | My parents are in Toronto.
תִּינוֹק | tinok | baby | n | m.; תִּינֹקֶת = f. | הַתִּינוֹק יָשֵׁן. | The baby is sleeping.
מְבֻגָּר | mevugar | adult / elderly | n | m., pl. מְבֻגָּרִים | הוּא כְּבָר מְבֻגָּר. | He's already an adult.
שָׁכֵן | shachen | neighbour | n | m.; שְׁכֵנָה = f. | הַשָּׁכֵן שֶׁלִּי נֶחְמָד. | My neighbour is nice.
אוֹרֵחַ | ore'ach | guest | n | m., pl. אוֹרְחִים | יֵשׁ לָנוּ אוֹרֵחַ מִסְּפָרַד. | We have a guest from Spain.
גֶּבֶר | gever | man (male) | n | m., pl. גְּבָרִים | מִי הַגֶּבֶר הַזֶּה? | Who is this man?
גְּבֶרֶת | gveret | lady / Mrs | n | f. | שָׁלוֹם, גְּבֶרֶת לֵוִי. | Hello, Mrs Levi.
מַר | mar | Mr | n | m.; also 'bitter' | בֹּקֶר טוֹב, מַר כֹּהֵן. | Good morning, Mr Cohen.
זָר | zar | stranger / foreign | n | m., pl. זָרִים | אַל תְּדַבֵּר עִם זָרִים. | Don't talk to strangers.
זוּג | zug | couple / pair | n | m., pl. זוּגוֹת | הֵם זוּג יָפֶה. | They're a beautiful couple.
רַוָּק | ravak | single / bachelor | adj | רַוָּקָה, רַוָּקִים | אָחִי עֲדַיִן רַוָּק. | My brother is still single.
נָשׂוּי | nasui | married | adj | נְשׂוּאָה, נְשׂוּאִים | הוּא נָשׂוּי וְיֵשׁ לוֹ בַּת. | He's married and has a daughter.
גָּרוּשׁ | garush | divorced | adj | גְּרוּשָׁה, גְּרוּשִׁים | הַשָּׁכֵן שֶׁלָּנוּ גָּרוּשׁ. | Our neighbour is divorced.
חֲתֻנָּה | chatuna | wedding | n | f. | הַחֲתֻנָּה בְּיוּנִי. | The wedding is in June.
יוֹם הֻלֶּדֶת | yom huledet | birthday | n | m., pl. יְמֵי הֻלֶּדֶת | הַיּוֹם יוֹם הֻלֶּדֶת שֶׁלִּי. | Today is my birthday.
לְהִוָּלֵד | lehivaled | to be born | verb | past: נוֹלַדְתִּי (noladeti) = I was born | הַתִּינוֹק עוֹמֵד לְהִוָּלֵד. | The baby is about to be born.
לְהִתְחַתֵּן | lehitchaten | to get married | verb | מִתְחַתֵּן, מִתְחַתֶּנֶת | הֵם רוֹצִים לְהִתְחַתֵּן. | They want to get married.
לָמוּת | lamut | to die | verb | מֵת, מֵתָה | אַף אֶחָד לֹא רוֹצֶה לָמוּת. | Nobody wants to die.
`) },
{ id: "he_v21", title: "Colours, order and bigger numbers", sub: "Adom, rishon, shloshim, milyon", gist: "Colours, first to last, and the tens.",
  intro: "Most colours share one pattern: אָדֹם, כָּחֹל, יָרֹק, צָהֹב, with אֲדֻמָּה, כְּחֻלָּה, יְרֻקָּה, צְהֻבָּה in the feminine. The tens are one form for both genders.", rows: heRows(`
צֶבַע | tseva | colour / paint | n | m., pl. צְבָעִים | אֵיזֶה צֶבַע אַתָּה אוֹהֵב? | Which colour do you like?
אָדֹם | adom | red | adj | אֲדֻמָּה, אֲדֻמִּים | יֵשׁ לִי מְעִיל אָדֹם. | I have a red coat.
כָּחֹל | kachol | blue | adj | כְּחֻלָּה, כְּחֻלִּים | הַיָּם כָּחֹל. | The sea is blue.
תְּכֵלֶת | tchelet | light blue | adj | never changes | הַשָּׁמַיִם תְּכֵלֶת. | The sky is light blue.
יָרֹק | yarok | green | adj | יְרֻקָּה, יְרֻקִּים | אֲנִי רוֹצָה תַּפּוּחַ יָרֹק. | I want a green apple.
צָהֹב | tsahov | yellow | adj | צְהֻבָּה, צְהֻבִּים | הַפֶּרַח צָהֹב. | The flower is yellow.
שָׁחֹר | shachor | black | adj | שְׁחֹרָה, שְׁחֹרִים | קָפֶה שָׁחֹר, בְּבַקָּשָׁה. | Black coffee, please.
לָבָן | lavan | white | adj | לְבָנָה, לְבָנִים | הַשֶּׁלֶג לָבָן. | The snow is white.
אָפֹר | afor | grey | adj | אֲפֹרָה, אֲפֹרִים | הֶחָתוּל אָפֹר. | The cat is grey.
חוּם | chum | brown | adj | חוּמָה, חוּמִים | הַסּוּס חוּם. | The horse is brown.
כָּתֹם | katom | orange (colour) | adj | כְּתֻמָּה, כְּתֻמִּים | אֲנִי לוֹבֵשׁ מְעִיל כָּתֹם. | I'm wearing an orange coat.
וָרֹד | varod | pink | adj | וְרֻדָּה, וְרֻדִּים | הַפֶּרַח הַזֶּה וָרֹד. | This flower is pink.
סָגֹל | sagol | purple | adj | סְגֻלָּה, סְגֻלִּים | יֵשׁ לָהּ תִּיק סָגֹל. | She has a purple bag.
רִאשׁוֹן | rishon | first | adj | רִאשׁוֹנָה, רִאשׁוֹנִים | זֶה הַיּוֹם הָרִאשׁוֹן. | This is the first day.
שֵׁנִי | sheni | second | adj | שְׁנִיָּה, שְׁנִיִּים | זֶה הַסֵּפֶר הַשֵּׁנִי. | This is the second book.
שְׁלִישִׁי | shlishi | third | adj | שְׁלִישִׁית | זֶה הַקָּפֶה הַשְּׁלִישִׁי שֶׁלִּי. | This is my third coffee.
רְבִיעִי | revi'i | fourth | adj | רְבִיעִית | אֲנַחְנוּ בַּמָּקוֹם הָרְבִיעִי. | We're in fourth place.
אַחֲרוֹן | acharon | last | adj | אַחֲרוֹנָה, אַחֲרוֹנִים | זֶה הָאוֹטוֹבּוּס הָאַחֲרוֹן. | This is the last bus.
הַבָּא | haba | next | adj | הַבָּאָה, הַבָּאִים | הַמִּשְׂחָק הַבָּא בְּשַׁבָּת. | The next game is on Saturday.
שֶׁעָבַר | she'avar | last (week, year) | adj | שֶׁעָבְרָה (she'avra) = f. | הָיִיתִי שָׁם בַּשָּׁבוּעַ שֶׁעָבַר. | I was there last week.
חֲצִי | chatsi | half | n | m.; שְׁמוֹנֶה וָחֵצִי (vachetsi) = 8:30 | אֲנִי רוֹצֶה חֲצִי תַּפּוּחַ. | I want half an apple.
רֶבַע | reva | quarter | n | m. | חִכִּיתִי רֶבַע שָׁעָה. | I waited a quarter of an hour.
שְׁלוֹשִׁים | shloshim | thirty | num |  | יֵשׁ לִי שְׁלוֹשִׁים דַּקּוֹת. | I have thirty minutes.
אַרְבָּעִים | arba'im | forty | num |  | זֶה עוֹלֶה אַרְבָּעִים שֶׁקֶל. | It costs forty shekels.
חֲמִשִּׁים | chamishim | fifty | num |  | יֵשׁ חֲמִשִּׁים תַּלְמִידִים. | There are fifty pupils.
שִׁשִּׁים | shishim | sixty | num |  | בְּשָׁעָה יֵשׁ שִׁשִּׁים דַּקּוֹת. | There are sixty minutes in an hour.
שִׁבְעִים | shiv'im | seventy | num |  | סַבָּא בֶּן שִׁבְעִים. | Grandpa is seventy.
שְׁמוֹנִים | shmonim | eighty | num |  | חִכִּיתִי שְׁמוֹנִים דַּקּוֹת. | I waited eighty minutes.
תִּשְׁעִים | tish'im | ninety | num |  | הַסֶּרֶט תִּשְׁעִים דַּקּוֹת. | The film is ninety minutes.
מָאתַיִם | matayim | two hundred | num | the dual, like שְׁנָתַיִם | שִׁלַּמְתִּי מָאתַיִם שֶׁקֶל. | I paid two hundred shekels.
מִילְיוֹן | milyon | million | num | m., pl. מִילְיוֹנִים | יֵשׁ בָּעִיר מִילְיוֹן אֲנָשִׁים. | There are a million people in the city.
`) },
{ id: "he_v22", title: "Around the house", sub: "Rooms, furniture, the table", gist: "What you touch every day. Put a word on each thing for a week.",
  intro: "שֵׁרוּתִים is the toilet, and the word to ask for: אֵיפֹה הַשֵּׁרוּתִים? Many devices share the pattern of מַזְלֵג and מַזְגָן, with מַ at the front.", rows: heRows(`
סָלוֹן | salon | living room | n | m. | הֵם יוֹשְׁבִים בַּסָּלוֹן. | They're sitting in the living room.
שֵׁרוּתִים | sherutim | toilet / restroom | n | m. pl. | אֵיפֹה הַשֵּׁרוּתִים? | Where is the restroom?
מִקְלַחַת | miklachat | shower | n | f. | אֲנִי בַּמִּקְלַחַת. | I'm in the shower.
חֲדַר שֵׁנָה | chadar shena | bedroom | n | m., pl. חַדְרֵי שֵׁנָה | בַּדִּירָה יֵשׁ חֲדַר שֵׁנָה גָּדוֹל. | The flat has a big bedroom.
גִּנָּה | gina | garden | n | f. | הַיְּלָדִים בַּגִּנָּה. | The children are in the garden.
מִרְפֶּסֶת | mirpeset | balcony | n | f., pl. מִרְפָּסוֹת | יֵשׁ לָנוּ מִרְפֶּסֶת קְטַנָּה. | We have a small balcony.
מַדְרֵגוֹת | madregot | stairs | n | f. pl.; מַדְרֵגָה = a step | יֵשׁ הַרְבֵּה מַדְרֵגוֹת. | There are a lot of stairs.
מַעֲלִית | ma'alit | lift / elevator | n | f. | הַמַּעֲלִית לֹא עוֹבֶדֶת. | The lift isn't working.
קִיר | kir | wall | n | m., pl. קִירוֹת | הַתְּמוּנָה עַל הַקִּיר. | The picture is on the wall.
רִצְפָּה | ritspa | floor | n | f. | הַכֶּלֶב יָשֵׁן עַל הָרִצְפָּה. | The dog sleeps on the floor.
תִּקְרָה | tikra | ceiling | n | f. | הַתִּקְרָה גְּבוֹהָה. | The ceiling is high.
גַּג | gag | roof | n | m., pl. גַּגּוֹת | הֶחָתוּל עַל הַגַּג. | The cat is on the roof.
מְנוֹרָה | menora | lamp | n | f.; also the Hanukkah lamp | יֵשׁ מְנוֹרָה עַל הַשֻּׁלְחָן. | There's a lamp on the table.
סַפָּה | sapa | sofa | n | f. | הַסַּפָּה רַכָּה. | The sofa is soft.
אָרוֹן | aron | wardrobe / cupboard | n | m., pl. אֲרוֹנוֹת | הַבְּגָדִים בָּאָרוֹן. | The clothes are in the wardrobe.
מְקָרֵר | mekarer | fridge | n | m. | יֵשׁ חָלָב בַּמְּקָרֵר. | There's milk in the fridge.
תַּנּוּר | tanur | oven | n | m. | הָעוֹף בַּתַּנּוּר. | The chicken is in the oven.
מַזְגָן | mazgan | air conditioner | n | m. | חַם, אֵיפֹה הַמַּזְגָן? | It's hot, where's the air conditioner?
צַלַּחַת | tsalachat | plate | n | f., pl. צַלָּחוֹת | הַצַּלַּחַת נְקִיָּה. | The plate is clean.
כּוֹס | kos | glass / cup | n | f., pl. כּוֹסוֹת | כּוֹס מַיִם, בְּבַקָּשָׁה. | A glass of water, please.
סַכִּין | sakin | knife | n | m. / f. | אֲנִי צָרִיךְ סַכִּין. | I need a knife.
מַזְלֵג | mazleg | fork | n | m., pl. מַזְלְגוֹת | אֵין לִי מַזְלֵג. | I don't have a fork.
כַּף | kaf | spoon | n | f., pl. כַּפּוֹת; כַּפִּית = teaspoon | אוֹכְלִים מָרָק עִם כַּף. | You eat soup with a spoon.
בַּקְבּוּק | bakbuk | bottle | n | m. | קָנִיתִי בַּקְבּוּק יַיִן. | I bought a bottle of wine.
מַגֶּבֶת | magevet | towel | n | f., pl. מַגָּבוֹת | הַמַּגֶּבֶת רְטֻבָּה. | The towel is wet.
סַבּוֹן | sabon | soap | n | m. | אֵין סַבּוֹן בַּמִּקְלַחַת. | There's no soap in the shower.
מַרְאָה | mar'a | mirror | n | f., pl. מַרְאוֹת | הִיא מִסְתַּכֶּלֶת בַּמַּרְאָה. | She's looking in the mirror.
זֶבֶל | zevel | rubbish / trash | n | m. | צָרִיךְ לְהוֹרִיד אֶת הַזֶּבֶל. | The rubbish needs taking down.
שְׂמִיכָה | smicha | blanket | n | f. | קַר לִי, יֵשׁ שְׂמִיכָה? | I'm cold, is there a blanket?
כָּרִית | karit | pillow | n | f. | הַכָּרִית רַכָּה מִדַּי. | The pillow is too soft.
`) },
{ id: "he_v23", title: "More food and drink", sub: "The market, falafel, the kitchen", gist: "Enough for the shuk, a whole menu, and the waiter.",
  intro: "The foreign foods keep their own sounds: פָלָאפֶל, חוּמוּס, פִּתָּה. Kosher kitchens never mix meat and milk, so a restaurant is usually בְּשָׂרִי (meat) or חֲלָבִי (dairy).", rows: heRows(`
עַגְבָנִיָּה | agvaniya | tomato | n | f., pl. עַגְבָנִיּוֹת | אֲנִי אוֹכֵל עַגְבָנִיָּה. | I'm eating a tomato.
מְלָפְפוֹן | melafefon | cucumber | n | m. | בַּסָּלָט יֵשׁ מְלָפְפוֹן. | There's cucumber in the salad.
בָּצָל | batsal | onion | n | m., pl. בְּצָלִים | פָלָאפֶל בְּלִי בָּצָל, בְּבַקָּשָׁה. | Falafel without onion, please.
שׁוּם | shum | garlic | n | m. | יֵשׁ שׁוּם בָּרֹטֶב. | There's garlic in the sauce.
גֶּזֶר | gezer | carrot | n | m., pl. גְּזָרִים | הַסּוּס אוֹכֵל גֶּזֶר. | The horse is eating a carrot.
סָלָט | salat | salad | n | m. | סָלָט גָּדוֹל, בְּבַקָּשָׁה. | A big salad, please.
חוּמוּס | chumus | hummus / chickpeas | n | m. | הַחוּמוּס כָּאן הֲכִי טוֹב. | The hummus here is the best.
פָלָאפֶל | falafel | falafel | n | m. | אֲנִי רוֹצֶה פָלָאפֶל בְּפִתָּה. | I want a falafel in pita.
טְחִינָה | tchina | tahini | n | f. | אֲנִי אוֹהֵב טְחִינָה. | I like tahini.
פִּתָּה | pita | pita bread | n | f., pl. פִּתּוֹת | הַפִּתָּה חַמָּה. | The pita is warm.
לִימוֹן | limon | lemon | n | m. | תֵּה עִם לִימוֹן. | Tea with lemon.
תַּפּוּז | tapuz | orange (fruit) | n | m. | אֲנִי אוֹכֵל תַּפּוּז כָּל בֹּקֶר. | I eat an orange every morning.
בָּנָנָה | banana | banana | n | f. | בָּנָנָה לִפְנֵי הָאִמּוּן. | A banana before practice.
עֲנָבִים | anavim | grapes | n | m. pl. | קָנִיתִי עֲנָבִים בַּשּׁוּק. | I bought grapes at the market.
אֲבַטִּיחַ | avatiach | watermelon | n | m. | בַּקַּיִץ אוֹכְלִים אֲבַטִּיחַ. | In summer people eat watermelon.
זַיִת | zayit | olive | n | m., pl. זֵיתִים | יֵשׁ זֵיתִים בַּסָּלָט. | There are olives in the salad.
שֶׁמֶן | shemen | oil | n | m.; שֶׁמֶן זַיִת = olive oil | צָרִיךְ קְצָת שֶׁמֶן. | It needs a little oil.
פִּלְפֵּל | pilpel | pepper | n | m. | מֶלַח וּפִלְפֵּל. | Salt and pepper.
רֹטֶב | rotev | sauce | n | m. | הָרֹטֶב חָרִיף. | The sauce is spicy.
גְּלִידָה | glida | ice cream | n | f. | אַתֶּם רוֹצִים גְּלִידָה? | Do you want ice cream?
עוּגָה | uga | cake | n | f. | יֵשׁ עוּגַת שׁוֹקוֹלָד. | There's chocolate cake.
עוּגִיָּה | ugiya | biscuit / cookie | n | f., pl. עוּגִיּוֹת | קַח עוּגִיָּה. | Have a cookie.
מִיץ | mits | juice | n | m. | מִיץ תַּפּוּזִים, בְּבַקָּשָׁה. | Orange juice, please.
יַיִן | yayin | wine | n | m., pl. יֵינוֹת | כּוֹס יַיִן אָדֹם. | A glass of red wine.
בִּירָה | bira | beer | n | f. | שְׁתֵּי בִּירוֹת, בְּבַקָּשָׁה. | Two beers, please.
מֶלְצַר | meltsar | waiter | n | m.; מֶלְצָרִית = waitress | הַמֶּלְצַר מֵבִיא אֶת הַחֶשְׁבּוֹן. | The waiter is bringing the bill.
לִטְעֹם | lit'om | to taste | verb | טוֹעֵם, טוֹעֶמֶת | אַתָּה חַיָּב לִטְעֹם אֶת זֶה. | You have to taste this.
חָרִיף | charif | spicy | adj | חֲרִיפָה, חֲרִיפִים | זֶה חָרִיף מִדַּי. | It's too spicy.
מָתוֹק | matok | sweet | adj | מְתוּקָה, מְתוּקִים | הַתֵּה מָתוֹק מְאוֹד. | The tea is very sweet.
מָלוּחַ | maluach | salty | adj | מְלוּחָה, מְלוּחִים | הַמָּרָק מָלוּחַ. | The soup is salty.
טָרִי | tari | fresh | adj | טְרִיָּה, טְרִיִּים | הַלֶּחֶם טָרִי. | The bread is fresh.
כָּשֵׁר | kasher | kosher | adj | כְּשֵׁרָה, כְּשֵׁרִים | הָאֹכֶל כָּאן כָּשֵׁר? | Is the food here kosher?
`) },
{ id: "he_v24", title: "The calendar", sub: "Months, holidays, before and after", gist: "The twelve months, the holidays, and the words that put events in order.",
  intro: "Daily life runs on the European months, and the holidays on the Hebrew calendar, which is why their dates move. A holiday begins the evening before: עֶרֶב פֶּסַח.", rows: heRows(`
יָנוּאָר | yanuar | January | n |  | קַר מְאוֹד בְּיָנוּאָר. | It's very cold in January.
פֶבְּרוּאָר | februar | February | n |  | פֶבְּרוּאָר חֹדֶשׁ קָצָר. | February is a short month.
מֶרְץ | merts | March | n | written מרץ or מרס | אֲנִי נוֹסֵעַ בְּמֶרְץ. | I'm travelling in March.
אַפְּרִיל | april | April | n |  | בְּאַפְּרִיל יֵשׁ חֻפְשָׁה. | There's a holiday in April.
מַאי | mai | May | n |  | הַמִּבְחָן בְּמַאי. | The exam is in May.
יוּנִי | yuni | June | n |  | הֵם מִתְחַתְּנִים בְּיוּנִי. | They're getting married in June.
יוּלִי | yuli | July | n |  | בְּיוּלִי חַם מְאוֹד. | It's very hot in July.
אוֹגוּסְט | ogust | August | n |  | בְּאוֹגוּסְט אֵין לִמּוּדִים. | There are no classes in August.
סֶפְּטֶמְבֶּר | september | September | n |  | הַקּוּרְס מַתְחִיל בְּסֶפְּטֶמְבֶּר. | The course starts in September.
אוֹקְטוֹבֶּר | october | October | n |  | הָעוֹנָה מַתְחִילָה בְּאוֹקְטוֹבֶּר. | The season starts in October.
נוֹבֶמְבֶּר | november | November | n |  | הִיא בָּאָה בְּנוֹבֶמְבֶּר. | She came in November.
דֶּצֶמְבֶּר | detsember | December | n |  | בְּדֶצֶמְבֶּר אֲנִי חוֹזֵר הַבַּיְתָה. | I go back home in December.
סוֹף שָׁבוּעַ | sof shavua | weekend | n | m.; Friday and Saturday in Israel | סוֹף שָׁבוּעַ נָעִים! | Have a nice weekend!
תַּאֲרִיךְ | ta'arich | date (calendar) | n | m. | מָה הַתַּאֲרִיךְ הַיּוֹם? | What's the date today?
רֶגַע | rega | moment | n | m., pl. רְגָעִים | רֶגַע, בְּבַקָּשָׁה. | One moment, please.
צָהֳרַיִם | tsohorayim | noon / midday | n | m. pl. | נִפָּגֵשׁ בַּצָּהֳרַיִם. | We'll meet at noon.
חֲצוֹת | chatsot | midnight | n | f. | הַבָּר נִסְגָּר בַּחֲצוֹת. | The bar closes at midnight.
הָעֶרֶב | ha'erev | tonight / this evening | adv |  | מָה אַתָּה עוֹשֶׂה הָעֶרֶב? | What are you doing tonight?
שִׁלְשׁוֹם | shilshom | the day before yesterday | adv |  | הוּא הִגִּיעַ שִׁלְשׁוֹם. | He arrived the day before yesterday.
מָחֳרָתַיִם | mochoratayim | the day after tomorrow | adv |  | הַמִּבְחָן מָחֳרָתַיִם. | The exam is the day after tomorrow.
קֹדֶם | kodem | first of all / earlier | adv |  | קֹדֶם אוֹכְלִים. | First we eat.
אַחַר כָּךְ | achar kach | afterwards | adv |  | אַחַר כָּךְ נֵלֵךְ לַסֶּרֶט. | Afterwards we'll go to the film.
מֻקְדָּם | mukdam | early | adv |  | אֲנִי קָם מֻקְדָּם. | I get up early.
מְאֻחָר | me'uchar | late | adv |  | כְּבָר מְאֻחָר. | It's already late.
חֻפְשָׁה | chufsha | holiday / time off | n | f. | אֲנַחְנוּ בְּחֻפְשָׁה. | We're on holiday.
חַג | chag | religious holiday | n | m., pl. חַגִּים | חַג שָׂמֵחַ! | Happy holiday!
פֶּסַח | pesach | Passover | n | m. | בְּפֶסַח לֹא אוֹכְלִים לֶחֶם. | At Passover one doesn't eat bread.
רֹאשׁ הַשָּׁנָה | rosh hashana | the Jewish New Year | n | m. | בְּרֹאשׁ הַשָּׁנָה אוֹכְלִים תַּפּוּחַ בִּדְבַשׁ. | At Rosh Hashanah people eat apple with honey.
חֲנֻכָּה | chanuka | Hanukkah | n | f. | חֲנֻכָּה בַּחֹרֶף. | Hanukkah is in winter.
מְסִבָּה | mesiba | party | n | f. | יֵשׁ מְסִבָּה בְּשַׁבָּת. | There's a party on Saturday.
מַתָּנָה | matana | present / gift | n | f. | יֵשׁ לִי מַתָּנָה בִּשְׁבִילְךָ. | I have a present for you.
`) },
{ id: "he_v25", title: "The city and the trip", sub: "Airport, market, suitcase, delay", gist: "Everything between the front door and the hotel desk.",
  intro: "Hebrew has separate verbs for going on foot (לָלֶכֶת), by vehicle (לִנְסֹעַ) and by plane (לָטוּס). A traffic jam is פְּקָק, a cork.", rows: heRows(`
בֵּית כְּנֶסֶת | beit kneset | synagogue | n | m., pl. בָּתֵּי כְּנֶסֶת | יֵשׁ בֵּית כְּנֶסֶת בָּרְחוֹב. | There's a synagogue on the street.
מוּזֵיאוֹן | muze'on | museum | n | m. | הַמּוּזֵיאוֹן סָגוּר בְּשַׁבָּת. | The museum is closed on Saturday.
סִפְרִיָּה | sifriya | library | n | f. | אֲנִי לוֹמֵד בַּסִּפְרִיָּה. | I study in the library.
פַּארְק | park | park | n | m. | אֲנַחְנוּ רָצִים בַּפַּארְק. | We run in the park.
גֶּשֶׁר | gesher | bridge | n | m., pl. גְּשָׁרִים | הַגֶּשֶׁר אָרֹךְ. | The bridge is long.
שְׂדֵה תְּעוּפָה | sde te'ufa | airport | n | m. | אֵיךְ מַגִּיעִים לִשְׂדֵה תְּעוּפָה? | How do you get to an airport?
מֶרְכָּז | merkaz | centre | n | m. | הַמָּלוֹן בַּמֶּרְכָּז. | The hotel is in the centre.
שְׁכוּנָה | shchuna | neighbourhood | n | f. | זֹאת שְׁכוּנָה שְׁקֵטָה. | It's a quiet neighbourhood.
שׁוּק | shuk | market | n | m., pl. שְׁוָקִים | אֲנִי קוֹנֶה פֵּרוֹת בַּשּׁוּק. | I buy fruit at the market.
סוּפֶּרְמַרְקֶט | supermarket | supermarket | n | m.; סוּפֶּר for short | הַסּוּפֶּרְמַרְקֶט פָּתוּחַ. | The supermarket is open.
פִּנָּה | pina | corner | n | f. | הַבַּנְק בַּפִּנָּה. | The bank is on the corner.
רַמְזוֹר | ramzor | traffic light | n | m. | הָרַמְזוֹר אָדֹם. | The traffic light is red.
פְּקָק | pkak | traffic jam / cork | n | m., pl. פְּקָקִים | יֵשׁ פְּקָק גָּדוֹל. | There's a big traffic jam.
מוֹנִית | monit | taxi | n | f. | אֲנִי צָרִיךְ מוֹנִית. | I need a taxi.
אֳנִיָּה | oniya | ship | n | f. | הָאֳנִיָּה בַּנָּמֵל. | The ship is in the harbour.
מַשָּׂאִית | masa'it | truck | n | f. | הַמַּשָּׂאִית אִטִּית. | The truck is slow.
דֶּלֶק | delek | fuel / petrol | n | m. | אֵין לָנוּ דֶּלֶק. | We have no petrol.
כְּבִישׁ | kvish | road (paved) | n | m. | זֶה כְּבִישׁ חָדָשׁ. | It's a new road.
מִזְוָדָה | mizvada | suitcase | n | f. | הַמִּזְוָדָה כְּבֵדָה. | The suitcase is heavy.
דַּרְכּוֹן | darkon | passport | n | m. | דַּרְכּוֹן, בְּבַקָּשָׁה. | Passport, please.
טִיסָה | tisa | flight | n | f. | הַטִּיסָה בְּעֶשֶׂר. | The flight is at ten.
יְצִיאָה | yetsi'a | exit | n | f. | אֵיפֹה הַיְּצִיאָה? | Where is the exit?
כְּנִיסָה | knisa | entrance / entry | n | f. | אֲנִי מְחַכֶּה בַּכְּנִיסָה. | I'm waiting at the entrance.
אִחוּר | ichur | delay | n | m.; בְּאִחוּר = late | הָרַכֶּבֶת בְּאִחוּר. | The train is late.
חוֹף | chof | beach / shore | n | m. | הָיִינוּ כָּל הַיּוֹם בַּחוֹף. | We were at the beach all day.
בִּנְיָן | binyan | building / verb pattern | n | m. | הַבִּנְיָן יָשָׁן. | The building is old.
תַּיָּר | tayar | tourist | n | m.; תַּיֶּרֶת = f. | אֲנִי לֹא תַּיָּר. | I'm not a tourist.
לִנְהֹג | linhog | to drive | verb | נוֹהֵג, נוֹהֶגֶת | אֲנִי לֹא יוֹדֵעַ לִנְהֹג. | I can't drive.
לָטוּס | latus | to fly | verb | טָס, טָסָה | הִיא מְפַחֶדֶת לָטוּס. | She's afraid to fly.
לַחֲצוֹת | lachatsot | to cross | verb | חוֹצֶה, חוֹצָה | אָסוּר לַחֲצוֹת כָּאן. | You're not allowed to cross here.
`) },
{ id: "he_v26", title: "Clothes and money", sub: "Sizes, cash, receipts, discounts", gist: "Buying something, paying for it, and taking it back.",
  intro: "לִלְבֹּשׁ is to wear clothes, but shoes, hats and glasses each have their own verb. In a shop, אֶפְשָׁר לִמְדֹּד? is 'may I try it on?'.", rows: heRows(`
שִׂמְלָה | simla | dress | n | f., pl. שְׂמָלוֹת | זֹאת שִׂמְלָה יָפָה. | That's a beautiful dress.
חֲצָאִית | chatsa'it | skirt | n | f., pl. חֲצָאִיּוֹת | קָנִיתִי חֲצָאִית כְּחֻלָּה. | I bought a blue skirt.
גֶּרֶב | gerev | sock | n | m., pl. גַּרְבַּיִם | אֵיפֹה הַגֶּרֶב הַשֵּׁנִי? | Where's the other sock?
סְוֶדֶר | sveder | sweater | n | m. | קַר, קַח סְוֶדֶר. | It's cold, take a sweater.
כּוֹבַע | kova | hat | n | m., pl. כּוֹבָעִים | הַכּוֹבַע שֶׁל הַקְּבוּצָה. | The team's hat.
כְּפָפָה | kfafa | glove | n | f., pl. כְּפָפוֹת | אֵין לִי כְּפָפָה. | I don't have a glove.
צָעִיף | tsa'if | scarf | n | m. | אַתָּה צָרִיךְ צָעִיף. | You need a scarf.
מִשְׁקָפַיִם | mishkafayim | glasses | n | m. pl. | אֲנִי לֹא רוֹאֶה בְּלִי מִשְׁקָפַיִם. | I can't see without glasses.
חֲגוֹרָה | chagora | belt | n | f. | הַחֲגוֹרָה שְׁחֹרָה. | The belt is black.
טַבַּעַת | taba'at | ring | n | f., pl. טַבָּעוֹת | הוּא קָנָה לָהּ טַבַּעַת. | He bought her a ring.
מִדָּה | mida | size (clothes) | n | f. | אֵיזוֹ מִדָּה אַתָּה? | What size are you?
גֹּדֶל | godel | size (in general) | n | m. | הֵם בְּאוֹתוֹ גֹּדֶל. | They're the same size.
כַּרְטִיס אַשְׁרַאי | kartis ashrai | credit card | n | m. | אֶפְשָׁר לְשַׁלֵּם בְּכַרְטִיס אַשְׁרַאי? | Can I pay by credit card?
מְזֻמָּן | mezuman | cash | n | m. | רַק מְזֻמָּן, בְּבַקָּשָׁה. | Cash only, please.
עֹדֶף | odef | change (money back) | n | m. | הִנֵּה הָעֹדֶף שֶׁלְּךָ. | Here is your change.
קַבָּלָה | kabala | receipt / reception | n | f.; also the mystical tradition | אֶפְשָׁר קַבָּלָה? | May I have a receipt?
הֲנָחָה | hanacha | discount / assumption | n | f. | יֵשׁ הֲנָחָה לִסְטוּדֶנְטִים? | Is there a student discount?
מִבְצָע | mivtsa | special offer / operation | n | m. | הַגְּבִינָה בְּמִבְצָע. | The cheese is on offer.
שַׂקִּית | sakit | bag (shopping) | n | f., pl. שַׂקִּיּוֹת | אַתָּה צָרִיךְ שַׂקִּית? | Do you need a bag?
קֻפָּה | kupa | checkout / till | n | f. | מְשַׁלְּמִים בַּקֻּפָּה. | You pay at the checkout.
קֻפְסָה | kufsa | box | n | f., pl. קֻפְסָאוֹת | מָה יֵשׁ בַּקֻּפְסָה? | What's in the box?
שֶׁקֶל | shekel | shekel | n | m., pl. שְׁקָלִים | זֶה עוֹלֶה עֲשָׂרָה שְׁקָלִים. | It costs ten shekels.
מַטְבֵּעַ | matbe'a | coin / currency | n | m., pl. מַטְבְּעוֹת | יֵשׁ לְךָ מַטְבֵּעַ? | Do you have a coin?
חִנָּם | chinam | free (no cost) | adv | also בְּחִנָּם | הַכְּנִיסָה חִנָּם. | Entry is free.
לְבַזְבֵּז | levazbez | to waste / spend | verb | מְבַזְבֵּז, מְבַזְבֶּזֶת | חֲבָל לְבַזְבֵּז כֶּסֶף. | It's a shame to waste money.
לַחְסֹךְ | lachsoch | to save (money, time) | verb | חוֹסֵךְ, חוֹסֶכֶת | אֲנִי רוֹצֶה לַחְסֹךְ כֶּסֶף. | I want to save money.
לְהַלְווֹת | lehalvot | to lend | verb | מַלְוֶה, מַלְוָה | אַתָּה יָכוֹל לְהַלְווֹת לִי כֶּסֶף? | Can you lend me money?
לְהַחֲזִיר | lehachazir | to give back / return | verb | מַחֲזִיר, מַחֲזִירָה | אֲנִי רוֹצֶה לְהַחֲזִיר אֶת הַחֻלְצָה. | I want to return the shirt.
לִלְבֹּשׁ | lilbosh | to wear / put on | verb | לוֹבֵשׁ, לוֹבֶשֶׁת | מָה לִלְבֹּשׁ הַיּוֹם? | What should I wear today?
לִמְדֹּד | limdod | to try on / measure | verb | מוֹדֵד, מוֹדֶדֶת | אֶפְשָׁר לִמְדֹּד אֶת זֶה? | May I try this on?
`) },
{ id: "he_v27", title: "Saying and asking", sub: "Promise, complain, suggest, refuse", gist: "The verbs that report what people say, which is most of what we talk about.",
  intro: "לְהַגִּיד gives the infinitive and the future of 'say', while the present and past come from another root: אוֹמֵר, אָמַרְתִּי. Many of these verbs take a fixed preposition; it is listed with the forms.", rows: heRows(`
לְהַגִּיד | lehagid | to say | verb | present אוֹמֵר, אוֹמֶרֶת; past אָמַר | אֵיךְ לְהַגִּיד אֶת זֶה בְּעִבְרִית? | How do you say this in Hebrew?
לְבַקֵּשׁ | levakesh | to ask for | verb | מְבַקֵּשׁ, מְבַקֶּשֶׁת | אֲנִי רוֹצֶה לְבַקֵּשׁ מַשֶּׁהוּ. | I want to ask for something.
לְהַבְטִיחַ | lehavtiach | to promise | verb | מַבְטִיחַ, מַבְטִיחָה | אֲנִי לֹא יָכוֹל לְהַבְטִיחַ. | I can't promise.
לְשַׁקֵּר | leshaker | to lie (tell lies) | verb | מְשַׁקֵּר, מְשַׁקֶּרֶת | אֲנִי לֹא אוֹהֵב לְשַׁקֵּר. | I don't like lying.
לְהִתְלוֹנֵן | lehitlonen | to complain | verb | מִתְלוֹנֵן, מִתְלוֹנֶנֶת; + עַל | הוּא אוֹהֵב לְהִתְלוֹנֵן. | He likes to complain.
לִצְעֹק | lits'ok | to shout | verb | צוֹעֵק, צוֹעֶקֶת; + עַל | לֹא צָרִיךְ לִצְעֹק. | There's no need to shout.
לְהוֹדוֹת | lehodot | to thank / admit | verb | מוֹדֶה, מוֹדָה; + לְ or בְּ | אֲנִי רוֹצֶה לְהוֹדוֹת לְךָ. | I want to thank you.
לְהַצִּיעַ | lehatsi'a | to suggest / offer | verb | מַצִּיעַ, מַצִּיעָה | אֶפְשָׁר לְהַצִּיעַ מַשֶּׁהוּ? | May I suggest something?
לְהַמְלִיץ | lehamlits | to recommend | verb | מַמְלִיץ, מַמְלִיצָה; + עַל | אֲנִי רוֹצֶה לְהַמְלִיץ עַל סֵפֶר. | I want to recommend a book.
לְהוֹדִיעַ | lehodi'a | to inform / announce | verb | מוֹדִיעַ, מוֹדִיעָה; + לְ | צָרִיךְ לְהוֹדִיעַ לַמְּאַמֵּן. | The coach has to be told.
לֶאֱסֹר | le'esor | to forbid | verb | אוֹסֵר; אָסוּר = forbidden | הֵם רוֹצִים לֶאֱסֹר אֶת זֶה. | They want to forbid it.
אָסוּר | asur | forbidden / not allowed | adj | + infinitive | אָסוּר לְעַשֵּׁן כָּאן. | Smoking is not allowed here.
מֻתָּר | mutar | allowed | adj | + infinitive | מֻתָּר לְצַלֵּם? | Is taking photos allowed?
לְסָרֵב | lesarev | to refuse | verb | מְסָרֵב, מְסָרֶבֶת; + לְ | קָשֶׁה לִי לְסָרֵב. | It's hard for me to refuse.
לְהַכְחִישׁ | lehach'chish | to deny | verb | מַכְחִישׁ, מַכְחִישָׁה | אִי אֶפְשָׁר לְהַכְחִישׁ אֶת זֶה. | It can't be denied.
לְתַרְגֵּם | letargem | to translate | verb | מְתַרְגֵּם, מְתַרְגֶּמֶת | קָשֶׁה לְתַרְגֵּם שִׁיר. | It's hard to translate a poem.
לְהַזְכִּיר | lehazkir | to remind / mention | verb | מַזְכִּיר, מַזְכִּירָה; + לְ | אַתָּה יָכוֹל לְהַזְכִּיר לִי? | Can you remind me?
לְפַטְפֵּט | lefatpet | to chat | verb | מְפַטְפֵּט, מְפַטְפֶּטֶת | הֵם אוֹהֲבִים לְפַטְפֵּט. | They like to chat.
לְהִתְבַּדֵּחַ | lehitbade'ach | to joke | verb | מִתְבַּדֵּחַ, מִתְבַּדַּחַת | הוּא אוֹהֵב לְהִתְבַּדֵּחַ. | He likes to joke.
בְּדִיחָה | bdicha | joke | n | f. | זֹאת בְּדִיחָה טוֹבָה. | That's a good joke.
לְשַׁכְנֵעַ | leshachne'a | to convince | verb | מְשַׁכְנֵעַ, מְשַׁכְנַעַת | קָשֶׁה לְשַׁכְנֵעַ אוֹתוֹ. | It's hard to convince him.
לִשְׁתֹּק | lishtok | to be silent | verb | שׁוֹתֵק, שׁוֹתֶקֶת | לִפְעָמִים טוֹב לִשְׁתֹּק. | Sometimes it's good to be silent.
לְהִתְנַצֵּל | lehitnatsel | to apologise | verb | מִתְנַצֵּל, מִתְנַצֶּלֶת; + עַל | אֲנִי רוֹצֶה לְהִתְנַצֵּל. | I want to apologise.
לְבָרֵךְ | levarech | to bless / congratulate | verb | מְבָרֵךְ, מְבָרֶכֶת | בָּאנוּ לְבָרֵךְ אֶתְכֶם. | We came to congratulate you.
לְהַזְהִיר | lehazhir | to warn | verb | מַזְהִיר, מַזְהִירָה | צָרִיךְ לְהַזְהִיר אוֹתָם. | They need to be warned.
לְתָאֵר | leta'er | to describe | verb | מְתָאֵר, מְתָאֶרֶת | אַתָּה יָכוֹל לְתָאֵר אוֹתוֹ? | Can you describe him?
לְהַשְׁווֹת | lehashvot | to compare | verb | מַשְׁוֶה, מַשְׁוָה | אִי אֶפְשָׁר לְהַשְׁווֹת. | You can't compare.
לְהִתְוַכֵּחַ | lehitvake'ach | to argue | verb | מִתְוַכֵּחַ, מִתְוַכַּחַת | אֲנִי לֹא רוֹצָה לְהִתְוַכֵּחַ. | I don't want to argue.
לִמְסֹר | limsor | to pass on / hand over | verb | מוֹסֵר, מוֹסֶרֶת; also to pass a ball | הוּא צָרִיךְ לִמְסֹר אֶת הַכַּדּוּר. | He needs to pass the ball.
`) },
{ id: "he_v28", title: "Verbs that move and make", sub: "Build, break, throw, jump, sing", gist: "The physical verbs: easy to act out, so act them out.",
  intro: "לְנַגֵּן is to play an instrument and takes בְּ; לְשַׂחֵק is for games. Doors say דְּחֹף (push) and מְשֹׁךְ (pull).", rows: heRows(`
לִבְנוֹת | livnot | to build | verb | בּוֹנֶה, בּוֹנָה | הֵם רוֹצִים לִבְנוֹת בַּיִת. | They want to build a house.
לִשְׁבֹּר | lishbor | to break | verb | שׁוֹבֵר, שׁוֹבֶרֶת | לֹא לִשְׁבֹּר אֶת הַכּוֹס! | Don't break the glass!
לְתַקֵּן | letaken | to fix / correct | verb | מְתַקֵּן, מְתַקֶּנֶת | אַתָּה יָכוֹל לְתַקֵּן אֶת הַמַּחְשֵׁב? | Can you fix the computer?
לַחְתֹּךְ | lachtoch | to cut | verb | חוֹתֵךְ, חוֹתֶכֶת | אֲנִי צָרִיךְ לַחְתֹּךְ אֶת הַלֶּחֶם. | I need to cut the bread.
לִזְרֹק | lizrok | to throw | verb | זוֹרֵק, זוֹרֶקֶת | אָסוּר לִזְרֹק אֲבָנִים. | Throwing stones is forbidden.
לִדְחֹף | lidchof | to push | verb | דּוֹחֵף, דּוֹחֶפֶת | צָרִיךְ לִדְחֹף אֶת הַדֶּלֶת. | You have to push the door.
לִמְשֹׁךְ | limshoch | to pull / attract | verb | מוֹשֵׁךְ, מוֹשֶׁכֶת | צָרִיךְ לִמְשֹׁךְ חָזָק. | You have to pull hard.
לִתְפֹּס | litpos | to catch | verb | תּוֹפֵס, תּוֹפֶסֶת | הוּא רוֹצֶה לִתְפֹּס אֶת הַכַּדּוּר. | He wants to catch the ball.
לִקְפֹּץ | likpots | to jump | verb | קוֹפֵץ, קוֹפֶצֶת | הַיְּלָדִים אוֹהֲבִים לִקְפֹּץ. | The children like to jump.
לִשְׂחוֹת | lischot | to swim | verb | שׂוֹחֶה, שׂוֹחָה | לָמַדְתִּי לִשְׂחוֹת בָּאֲגַם. | I learned to swim in the lake.
לִרְקֹד | lirkod | to dance | verb | רוֹקֵד, רוֹקֶדֶת | אַתְּ רוֹצָה לִרְקֹד? | Do you want to dance?
לָשִׁיר | lashir | to sing | verb | שָׁר, שָׁרָה | הוּא אוֹהֵב לָשִׁיר בַּמִּקְלַחַת. | He likes to sing in the shower.
לִצְחֹק | litschok | to laugh | verb | צוֹחֵק, צוֹחֶקֶת | טוֹב לִצְחֹק. | It's good to laugh.
לִבְכּוֹת | livkot | to cry | verb | בּוֹכֶה, בּוֹכָה | הַתִּינוֹק הִתְחִיל לִבְכּוֹת. | The baby started to cry.
לְחַיֵּךְ | lechayech | to smile | verb | מְחַיֵּךְ, מְחַיֶּכֶת | צָרִיךְ לְחַיֵּךְ בַּתְּמוּנָה. | You have to smile in the picture.
לִנְגֹּעַ | lingo'a | to touch | verb | נוֹגֵעַ, נוֹגַעַת; + בְּ | לֹא לִנְגֹּעַ! | Don't touch!
לְנַגֵּן | lenagen | to play (an instrument) | verb | מְנַגֵּן, מְנַגֶּנֶת; + בְּ | אֲנִי לוֹמֵד לְנַגֵּן בְּגִיטָרָה. | I'm learning to play the guitar.
לְהָרִים | leharim | to lift | verb | מֵרִים, מְרִימָה | אֲנִי לֹא יָכוֹל לְהָרִים אֶת זֶה. | I can't lift this.
לִשְׁמֹר | lishmor | to keep / guard | verb | שׁוֹמֵר, שׁוֹמֶרֶת; + עַל | אַתָּה יָכוֹל לִשְׁמֹר עַל הַתִּיק? | Can you watch the bag?
לְהַחְבִּיא | lehachbi | to hide (something) | verb | מַחְבִּיא, מַחְבִּיאָה | אֵיפֹה לְהַחְבִּיא אֶת הַמַּתָּנָה? | Where should I hide the present?
לְמַלֵּא | lemale | to fill / fill in | verb | מְמַלֵּא, מְמַלֵּאת | צָרִיךְ לְמַלֵּא אֶת הַבַּקְבּוּק. | The bottle needs filling.
לִגְדֹּל | ligdol | to grow | verb | גָּדֵל, גְּדֵלָה | הָעִיר מַמְשִׁיכָה לִגְדֹּל. | The city keeps growing.
לְהַגְדִּיל | lehagdil | to enlarge / increase | verb | מַגְדִּיל, מַגְדִּילָה | אֶפְשָׁר לְהַגְדִּיל אֶת הַתְּמוּנָה. | You can enlarge the picture.
לְחַלֵּק | lechalek | to divide / hand out | verb | מְחַלֵּק, מְחַלֶּקֶת | אֶפְשָׁר לְחַלֵּק אֶת הָעוּגָה. | We can divide the cake.
לְעַרְבֵּב | le'arbev | to mix | verb | מְעַרְבֵּב, מְעַרְבֶּבֶת | צָרִיךְ לְעַרְבֵּב הֵיטֵב. | You need to mix well.
לְצַיֵּר | letsayer | to draw / paint | verb | מְצַיֵּר, מְצַיֶּרֶת | הִיא אוֹהֶבֶת לְצַיֵּר סוּסִים. | She likes to draw horses.
לִשְׂרֹף | lisrof | to burn | verb | שׂוֹרֵף, שׂוֹרֶפֶת | לֹא לִשְׂרֹף אֶת הָאֹכֶל! | Don't burn the food!
לִלְחֹץ | lilchots | to press | verb | לוֹחֵץ, לוֹחֶצֶת; + עַל | צָרִיךְ לִלְחֹץ כָּאן. | You need to press here.
לְהַדְלִיק | lehadlik | to turn on / light | verb | מַדְלִיק, מַדְלִיקָה | אֶפְשָׁר לְהַדְלִיק אֶת הָאוֹר? | Can I turn on the light?
לְכַבּוֹת | lechabot | to turn off | verb | מְכַבֶּה, מְכַבָּה | לֹא לִשְׁכֹּחַ לְכַבּוֹת אֶת הָאוֹר. | Don't forget to turn off the light.
`) },
{ id: "he_v29", title: "More on body and health", sub: "Face, throat, cough, appointment", gist: "The rest of the body, and what to say at a clinic.",
  intro: "Parts of the body that come in pairs are feminine and take the dual ending: כְּתֵפַיִם (shoulders), עֵינַיִם (eyes). Face, like life, is plural: הַפָּנִים שֶׁלּוֹ יָפוֹת.", rows: heRows(`
פָּנִים | panim | face | n | always plural | יֵשׁ לָהּ פָּנִים יָפוֹת. | She has a beautiful face.
צַוָּאר | tsavar | neck | n | m. | כּוֹאֵב לִי הַצַּוָּאר. | My neck hurts.
כָּתֵף | katef | shoulder | n | f., pl. כְּתֵפַיִם | כּוֹאֶבֶת לוֹ הַכָּתֵף. | His shoulder hurts.
אֶצְבַּע | etsba | finger | n | f., pl. אֶצְבָּעוֹת | חָתַכְתִּי אֶצְבַּע. | I cut a finger.
עוֹר | or | skin / leather | n | m. | יֵשׁ לִי עוֹר יָבֵשׁ. | I have dry skin.
דָּם | dam | blood | n | m. | יֵשׁ דָּם עַל הַקֶּרַח. | There's blood on the ice.
עֶצֶם | etsem | bone | n | f., pl. עֲצָמוֹת | הַכֶּלֶב מָצָא עֶצֶם. | The dog found a bone.
שֵׁן | shen | tooth | n | f., pl. שִׁנַּיִם | כּוֹאֶבֶת לִי שֵׁן. | I have a toothache.
לָשׁוֹן | lashon | tongue / language (formal) | n | f. | כּוֹאֶבֶת לִי הַלָּשׁוֹן. | My tongue hurts.
שְׁרִיר | shrir | muscle | n | m. | כּוֹאֵב לִי הַשְּׁרִיר. | My muscle hurts.
גָּרוֹן | garon | throat | n | m. | יֵשׁ לִי כְּאֵב גָּרוֹן. | I have a sore throat.
חָזֶה | chaze | chest | n | m. | כּוֹאֵב לוֹ הֶחָזֶה. | His chest hurts.
מֹחַ | mo'ach | brain | n | m. | הַמֹּחַ צָרִיךְ מְנוּחָה. | The brain needs rest.
שִׁעוּל | shi'ul | cough | n | m.; לְהִשְׁתַּעֵל = to cough | יֵשׁ לִי שִׁעוּל. | I have a cough.
שַׁפַּעַת | shapa'at | flu | n | f. | הִיא בַּמִּטָּה עִם שַׁפַּעַת. | She's in bed with flu.
כְּאֵב | ke'ev | pain | n | m.; כְּאֵב רֹאשׁ = headache | יֵשׁ לִי כְּאֵב רֹאשׁ. | I have a headache.
פֶּצַע | petsa | wound / cut | n | m., pl. פְּצָעִים | זֶה פֶּצַע קָטָן. | It's a small cut.
מַחֲלָה | machala | illness | n | f. | זֹאת מַחֲלָה קָשָׁה. | It's a serious illness.
בְּרִיאוּת | bri'ut | health | n | f.; לַבְּרִיאוּת! = bless you | הַבְּרִיאוּת חֲשׁוּבָה. | Health is important.
מִרְשָׁם | mirsham | prescription | n | m. | צָרִיךְ מִרְשָׁם מֵהָרוֹפֵא. | You need a prescription from the doctor.
כַּדּוּר | kadur | pill / ball | n | m. | קַח כַּדּוּר אֶחָד בַּבֹּקֶר. | Take one pill in the morning.
תּוֹר | tor | appointment / queue / turn | n | m. | יֵשׁ לִי תּוֹר לָרוֹפֵא. | I have a doctor's appointment.
טִפּוּל | tipul | treatment | n | m. | הַטִּפּוּל עוֹזֵר. | The treatment is helping.
נִתּוּחַ | nituach | operation / analysis | n | m. | הַנִּתּוּחַ הִצְלִיחַ. | The operation succeeded.
בְּהֵרָיוֹן | beherayon | pregnant | adj | never changes | אֲחוֹתִי בְּהֵרָיוֹן. | My sister is pregnant.
מִשְׁקָל | mishkal | weight | n | m. | אֲנִי רוֹצֶה לָרֶדֶת בַּמִּשְׁקָל. | I want to lose weight.
לִנְשֹׁם | linshom | to breathe | verb | נוֹשֵׁם, נוֹשֶׁמֶת | קָשֶׁה לִי לִנְשֹׁם. | It's hard for me to breathe.
לְהָזִיעַ | lehazi'a | to sweat | verb | מַזִּיעַ, מַזִּיעָה | הִתְחַלְתִּי לְהָזִיעַ. | I started to sweat.
לְטַפֵּל בְּ | letapel be | to take care of / treat | verb | מְטַפֵּל, מְטַפֶּלֶת | אֲנִי צָרִיךְ לְטַפֵּל בְּאָחִי. | I have to look after my brother.
לְעַשֵּׁן | le'ashen | to smoke | verb | מְעַשֵּׁן, מְעַשֶּׁנֶת | הוּא הִפְסִיק לְעַשֵּׁן. | He stopped smoking.
`) },
{ id: "he_v30", title: "School, work and the screen", sub: "Degree, lecture, contract, password", gist: "The desk half of the day: classes, jobs and the computer.",
  intro: "To pass an exam is לַעֲבֹר מִבְחָן, and to fail is לְהִכָּשֵׁל. The root ל־מ־ד gives לִלְמֹד (learn), לְלַמֵּד (teach), תַּלְמִיד (pupil) and לִמּוּדִים (studies).", rows: heRows(`
תֹּאַר | to'ar | degree / title | n | m.; also 'adjective' | הִיא לוֹמֶדֶת לְתֹאַר רִאשׁוֹן. | She's studying for a first degree.
שִׁעוּר | shi'ur | lesson / class | n | m. | יֵשׁ לִי שִׁעוּר בְּעֶשֶׂר. | I have a class at ten.
כִּתָּה | kita | classroom / class | n | f. | הַכִּתָּה רֵיקָה. | The classroom is empty.
מַרְצֶה | martse | lecturer | n | m.; מַרְצָה = f. | הַמַּרְצֶה מְדַבֵּר מַהֵר. | The lecturer speaks fast.
עִפָּרוֹן | iparon | pencil | n | m., pl. עֶפְרוֹנוֹת | כּוֹתְבִים בְּעִפָּרוֹן. | You write in pencil.
עֵט | et | pen | n | m. | יֵשׁ לְךָ עֵט? | Do you have a pen?
נְיָר | neyar | paper | n | m., pl. נְיָרוֹת | אֲנִי צָרִיךְ נְיָר. | I need paper.
דַּף | daf | page / sheet | n | m., pl. דַּפִּים | בְּאֵיזֶה דַּף אֲנַחְנוּ? | What page are we on?
מַחְבֶּרֶת | machberet | notebook | n | f., pl. מַחְבָּרוֹת | כָּתַבְתִּי בַּמַּחְבֶּרֶת. | I wrote in the notebook.
לְהִכָּשֵׁל | lehikashel | to fail | verb | נִכְשָׁל, נִכְשֶׁלֶת; + בְּ | אֲנִי לֹא רוֹצֶה לְהִכָּשֵׁל. | I don't want to fail.
לְלַמֵּד | lelamed | to teach | verb | מְלַמֵּד, מְלַמֶּדֶת | הִיא רוֹצָה לְלַמֵּד עִבְרִית. | She wants to teach Hebrew.
מֶחְקָר | mechkar | research | n | m. | הַמֶּחְקָר מְעַנְיֵן. | The research is interesting.
מַדָּע | mada | science | n | m. | הוּא אוֹהֵב מַדָּע. | He loves science.
מִקְצוֹעַ | miktso'a | profession / school subject | n | m., pl. מִקְצוֹעוֹת | מָה הַמִּקְצוֹעַ שֶׁלְּךָ? | What's your profession?
עוֹבֵד | oved | employee / worker | n | m.; also 'works' | הוּא עוֹבֵד חָדָשׁ. | He's a new employee.
רֵאָיוֹן | re'ayon | interview | n | m., pl. רֵאָיוֹנוֹת | מָחָר יֵשׁ לִי רֵאָיוֹן. | I have an interview tomorrow.
חוֹזֶה | choze | contract | n | m. | הוּא קִבֵּל חוֹזֶה חָדָשׁ. | He got a new contract.
אַבְטָלָה | avtala | unemployment | n | f. | הָאַבְטָלָה יָרְדָה. | Unemployment fell.
דֹּאַר | do'ar | mail / post | n | m.; אִימֵייל or מֵייל = email | יֵשׁ דֹּאַר בִּשְׁבִילְךָ. | There's mail for you.
הוֹדָעָה | hoda'a | message / announcement | n | f. | קִבַּלְתִּי הוֹדָעָה. | I got a message.
קֹבֶץ | kovets | file | n | m., pl. קְבָצִים | אֲנִי לֹא יָכוֹל לִפְתֹּחַ אֶת הַקֹּבֶץ. | I can't open the file.
מָסָךְ | masach | screen | n | m. | הַמָּסָךְ שָׁבוּר. | The screen is broken.
סִסְמָה | sisma | password / slogan | n | f., pl. סִסְמָאוֹת | שָׁכַחְתִּי אֶת הַסִּסְמָה. | I forgot the password.
רֶשֶׁת | reshet | network / net | n | f., pl. רְשָׁתוֹת | אֵין רֶשֶׁת כָּאן. | There's no signal here.
אֲתָר | atar | site / website | n | m. | זֶה אֲתָר טוֹב. | It's a good website.
הַצְלָחָה | hatslacha | success | n | f. | הַמְּסִבָּה הָיְתָה הַצְלָחָה. | The party was a success.
כִּשָּׁלוֹן | kishalon | failure | n | m., pl. כִּשְׁלוֹנוֹת | זֶה לֹא כִּשָּׁלוֹן. | It's not a failure.
מַאֲמָץ | ma'amats | effort | n | m. | תּוֹדָה עַל הַמַּאֲמָץ. | Thanks for the effort.
מַטָּרָה | matara | goal / target | n | f. | יֵשׁ לִי מַטָּרָה אַחַת. | I have one goal.
עֵסֶק | esek | business | n | m., pl. עֲסָקִים | הִיא פָּתְחָה עֵסֶק. | She opened a business.
`) },
{ id: "he_v31", title: "Law, politics and the news", sub: "Rights, court, border, strike", gist: "What you need to follow the first five minutes of a news broadcast.",
  intro: "מְדִינָה is a state in the political sense; אֶרֶץ is a land, and הָאָרֶץ on its own means Israel. The Knesset is the parliament, and a rosh memshala is its prime minister.", rows: heRows(`
מְדִינָה | medina | state / country | n | f. | קָנָדָה מְדִינָה גְּדוֹלָה. | Canada is a big country.
אֶזְרָח | ezrach | citizen | n | m.; אֶזְרָחִית = f. | הוּא אֶזְרָח קָנָדִי. | He's a Canadian citizen.
זְכוּת | zchut | right (you hold) | n | f., pl. זְכֻיּוֹת | זֹאת זְכוּת, לֹא חוֹבָה. | It's a right, not a duty.
חֹפֶשׁ | chofesh | freedom / vacation | n | m. | הֵם רוֹצִים חֹפֶשׁ. | They want freedom.
שִׁוְיוֹן | shivyon | equality | n | m. | אֲנַחְנוּ רוֹצִים שִׁוְיוֹן. | We want equality.
צֶדֶק | tsedek | justice | n | m. | הִיא מְבַקֶּשֶׁת צֶדֶק. | She's asking for justice.
פֶּשַׁע | pesha | crime | n | m., pl. פְּשָׁעִים | זֶה פֶּשַׁע. | It's a crime.
גַּנָּב | ganav | thief | n | m. | הַשּׁוֹטֵר תָּפַס גַּנָּב. | The police officer caught a thief.
כֶּלֶא | kele | prison | n | m. | הוּא הָיָה שְׁנָתַיִם בַּכֶּלֶא. | He was in prison for two years.
שׁוֹפֵט | shofet | judge / referee | n | m.; שׁוֹפֶטֶת = f. | הַשּׁוֹפֵט הֶחְלִיט. | The judge decided.
עוֹרֵךְ דִּין | orech din | lawyer | n | m.; עוֹרֶכֶת דִּין = f. | אֲנִי צָרִיךְ עוֹרֵךְ דִּין. | I need a lawyer.
עֵד | ed | witness | n | m., pl. עֵדִים | אֵין שׁוּם עֵד. | There is no witness.
נָשִׂיא | nasi | president | n | m. | הַנָּשִׂיא דִּבֵּר אֶתְמוֹל. | The president spoke yesterday.
רֹאשׁ מֶמְשָׁלָה | rosh memshala | prime minister | n | m. | הָיָה כָּאן רֹאשׁ מֶמְשָׁלָה. | A prime minister was here.
שַׂר | sar | minister (government) | n | m.; שָׂרָה = f. | הַשַּׂר לֹא עָנָה. | The minister didn't answer.
מִפְלָגָה | miflaga | political party | n | f. | זֹאת מִפְלָגָה קְטַנָּה. | It's a small party.
צָבָא | tsava | army | n | m., pl. צְבָאוֹת | הִיא הָיְתָה בַּצָּבָא. | She was in the army.
חַיָּל | chayal | soldier | n | m.; חַיֶּלֶת = f. | אָחִי חַיָּל. | My brother is a soldier.
גְּבוּל | gvul | border / limit | n | m., pl. גְּבוּלוֹת | הַגְּבוּל סָגוּר. | The border is closed.
עוֹלֶה | ole | immigrant (to Israel) | n | m.; עוֹלָה = f. | הוּא עוֹלֶה חָדָשׁ. | He's a new immigrant.
אֻכְלוּסִיָּה | uchlusiya | population | n | f. | הָאֻכְלוּסִיָּה גְּדֵלָה. | The population is growing.
עֹנִי | oni | poverty | n | m. | הָעֹנִי הוּא בְּעָיָה גְּדוֹלָה. | Poverty is a big problem.
שְׁבִיתָה | shvita | strike (work) | n | f. | מָחָר יֵשׁ שְׁבִיתָה. | There's a strike tomorrow.
הַפְגָּנָה | hafgana | demonstration | n | f. | הָיְתָה הַפְגָּנָה בַּכִּכָּר. | There was a demonstration in the square.
מַשְׁבֵּר | mashber | crisis | n | m. | הַמְּדִינָה בְּמַשְׁבֵּר. | The country is in crisis.
הֶסְכֵּם | heskem | agreement | n | m. | יֵשׁ הֶסְכֵּם שָׁלוֹם. | There's a peace agreement.
תְּמִיכָה | tmicha | support | n | f. | תּוֹדָה עַל הַתְּמִיכָה. | Thanks for the support.
בִּטָּחוֹן | bitachon | security / confidence | n | m. | יֵשׁ לָהּ הַרְבֵּה בִּטָּחוֹן. | She has a lot of confidence.
סַכָּנָה | sakana | danger | n | f. | אֵין סַכָּנָה. | There's no danger.
עִתּוֹנַאי | itonai | journalist | n | m.; עִתּוֹנָאִית = f. | הָעִתּוֹנַאי שָׁאַל שְׁאֵלָה. | The journalist asked a question.
`) },
{ id: "he_v32", title: "Land, sea and weather", sub: "River, sand, fire, fog, lion", gist: "The words for a walk outside and for the documentary about it.",
  intro: "Many Israeli first names are here: Dov (bear), Ze'ev (wolf), Aryeh (lion), Gal (wave) and Tal (dew).", rows: heRows(`
טֶבַע | teva | nature | n | m. | אֲנִי אוֹהֵב טֶבַע. | I love nature.
אִי | i | island | n | m., pl. אִיִּים | קוּבָּה הִיא אִי. | Cuba is an island.
נָהָר | nahar | river | n | m., pl. נְהָרוֹת | הַנָּהָר רָחָב. | The river is wide.
עֵמֶק | emek | valley | n | m., pl. עֲמָקִים | הַכְּפָר בָּעֵמֶק. | The village is in the valley.
מִדְבָּר | midbar | desert | n | m., pl. מִדְבָּרוֹת | בַּמִּדְבָּר קַר בַּלַּיְלָה. | It's cold in the desert at night.
שָׂדֶה | sade | field | n | m., pl. שָׂדוֹת | הַסּוּסִים בַּשָּׂדֶה. | The horses are in the field.
כְּפָר | kfar | village | n | m., pl. כְּפָרִים | סַבָּא גָּר בִּכְפָר קָטָן. | Grandpa lives in a small village.
דֶּשֶׁא | deshe | grass / lawn | n | m. | הַדֶּשֶׁא רָטֹב. | The grass is wet.
עָלֶה | ale | leaf | n | m., pl. עָלִים | הֶעָלִים נוֹפְלִים בַּסְּתָו. | The leaves fall in autumn.
אֶבֶן | even | stone | n | f., pl. אֲבָנִים | הַבַּיִת מֵאֶבֶן. | The house is made of stone.
חוֹל | chol | sand | n | m. | יֵשׁ חוֹל בַּנַּעֲלַיִם שֶׁלִּי. | There's sand in my shoes.
אֲדָמָה | adama | earth / soil | n | f. | הָאֲדָמָה יְבֵשָׁה. | The soil is dry.
אֲוִיר | avir | air | n | m. | אֲנִי צָרִיךְ אֲוִיר. | I need air.
אֵשׁ | esh | fire | n | f. | יָשַׁבְנוּ לְיַד הָאֵשׁ. | We sat by the fire.
עָשָׁן | ashan | smoke | n | m. | יֵשׁ עָשָׁן בַּמִּטְבָּח. | There's smoke in the kitchen.
יָרֵחַ | yare'ach | moon | n | m. | הַיָּרֵחַ מָלֵא הַלַּיְלָה. | The moon is full tonight.
סְעָרָה | se'ara | storm | n | f. | יֵשׁ סְעָרָה בַּיָּם. | There's a storm at sea.
עֲרָפֶל | arafel | fog | n | m. | לֹא רוֹאִים כְּלוּם בָּעֲרָפֶל. | You can't see anything in the fog.
רְעִידַת אֲדָמָה | re'idat adama | earthquake | n | f. | הָיְתָה רְעִידַת אֲדָמָה. | There was an earthquake.
שְׂרֵפָה | srefa | fire (disaster) | n | f. | הָיְתָה שְׂרֵפָה בַּיַּעַר. | There was a fire in the forest.
גַּל | gal | wave | n | m., pl. גַּלִּים | הַגַּלִּים גְּבוֹהִים הַיּוֹם. | The waves are high today.
דֹּב | dov | bear | n | m., pl. דֻּבִּים | רָאִינוּ דֹּב בַּיַּעַר. | We saw a bear in the forest.
זְאֵב | ze'ev | wolf | n | m., pl. זְאֵבִים | הַזְּאֵב רָעֵב. | The wolf is hungry.
אַרְיֵה | arye | lion | n | m., pl. אֲרָיוֹת | הָאַרְיֵה יָשֵׁן. | The lion is sleeping.
פָּרָה | para | cow | n | f. | הַפָּרָה אוֹכֶלֶת דֶּשֶׁא. | The cow eats grass.
כֶּבֶשׂ | keves | sheep / lamb | n | m.; כִּבְשָׂה = ewe | הַכֶּבֶשׂ לָבָן. | The sheep is white.
חֲמוֹר | chamor | donkey | n | m. | הַחֲמוֹר לֹא רוֹצֶה לָלֶכֶת. | The donkey doesn't want to walk.
אַרְנָב | arnav | rabbit | n | m. | הָאַרְנָב רָץ מַהֵר. | The rabbit runs fast.
זְבוּב | zvuv | fly | n | m. | יֵשׁ זְבוּב בַּמָּרָק שֶׁלִּי. | There's a fly in my soup.
יָבֵשׁ | yavesh | dry | adj | יְבֵשָׁה, יְבֵשִׁים | הָאַקְלִים יָבֵשׁ. | The climate is dry.
רָטֹב | ratov | wet | adj | רְטֻבָּה, רְטֻבִּים | הַמְּעִיל רָטֹב. | The coat is wet.
`) },
{ id: "he_v33", title: "Feelings and character", sub: "Hope, shame, shy, stubborn", gist: "Describe a person past nice and funny, and say how you feel about them.",
  intro: "The ending -ָן turns an action into a character: עַקְשָׁן (stubborn), בַּיְשָׁן (shy), עַצְלָן (lazy). The national anthem is הַתִּקְוָה, 'the hope'.", rows: heRows(`
שִׂמְחָה | simcha | joy / celebration | n | f., pl. שְׂמָחוֹת | אֵיזוֹ שִׂמְחָה! | What a joy!
עֶצֶב | etsev | sadness | n | m. | יֵשׁ עֶצֶב בָּעֵינַיִם שֶׁלָּהּ. | There's sadness in her eyes.
כַּעַס | ka'as | anger | n | m. | הוּא אָמַר אֶת זֶה בְּכַעַס. | He said it in anger.
דְּאָגָה | de'aga | worry | n | f. | אֲנִי מֵבִין אֶת הַדְּאָגָה שֶׁלְּךָ. | I understand your worry.
תִּקְוָה | tikva | hope | n | f. | עֲדַיִן יֵשׁ תִּקְוָה. | There's still hope.
בּוּשָׁה | busha | shame | n | f. | אֵיזוֹ בּוּשָׁה! | What a shame! (disgrace)
קִנְאָה | kin'a | jealousy / envy | n | f. | זֹאת רַק קִנְאָה. | It's only jealousy.
אֵמוּן | emun | trust | n | m. | יֵשׁ בֵּינֵינוּ אֵמוּן. | There is trust between us.
כָּבוֹד | kavod | respect / honour | n | m.; כָּל הַכָּבוֹד! = well done! | כָּל הַכָּבוֹד! | Well done!
חֲבֵרוּת | chaverut | friendship | n | f. | זֹאת חֲבֵרוּת שֶׁל שָׁנִים. | It's a friendship of many years.
חִבּוּק | chibuk | hug | n | m. | תֵּן לִי חִבּוּק. | Give me a hug.
נְשִׁיקָה | neshika | kiss | n | f. | נְשִׁיקָה לְסָבְתָא. | A kiss to Grandma.
הַפְתָּעָה | hafta'a | surprise | n | f. | אֵיזוֹ הַפְתָּעָה! | What a surprise!
חֲלוֹם | chalom | dream | n | m., pl. חֲלוֹמוֹת | זֶה הַחֲלוֹם שֶׁלִּי. | It's my dream.
מַזָּל | mazal | luck | n | m., pl. מַזָּלוֹת | אֵיזֶה מַזָּל! | What luck!
בַּיְשָׁן | baishan | shy | adj | בַּיְשָׁנִית, בַּיְשָׁנִים | הָיִיתִי יֶלֶד בַּיְשָׁן. | I was a shy child.
אַמִּיץ | amits | brave | adj | אַמִּיצָה, אַמִּיצִים | הָיִיתָ אַמִּיץ מְאוֹד. | You were very brave.
עַצְלָן | atslan | lazy | adj | עַצְלָנִית, עַצְלָנִים | בְּשַׁבָּת אֲנִי עַצְלָן. | On Saturday I'm lazy.
חָרוּץ | charuts | hard-working | adj | חֲרוּצָה, חֲרוּצִים | הוּא תַּלְמִיד חָרוּץ. | He's a hard-working pupil.
נָדִיב | nadiv | generous | adj | נְדִיבָה, נְדִיבִים | סַבָּא שֶׁלִּי נָדִיב. | My grandfather is generous.
עַקְשָׁן | akshan | stubborn | adj | עַקְשָׁנִית, עַקְשָׁנִים | אַבָּא עַקְשָׁן כְּמוֹ חֲמוֹר. | Dad is as stubborn as a donkey.
מְנֻמָּס | menumas | polite | adj | מְנֻמֶּסֶת, מְנֻמָּסִים | זֶה יֶלֶד מְנֻמָּס. | He's a polite child.
חָכָם | chacham | clever / wise | adj | חֲכָמָה, חֲכָמִים | הַכֶּלֶב שֶׁלָּנוּ חָכָם. | Our dog is clever.
מַצְחִיק | matschik | funny | adj | מַצְחִיקָה, מַצְחִיקִים | זֶה לֹא מַצְחִיק. | It's not funny.
מֻפְתָּע | mufta | surprised | adj | מֻפְתַּעַת, מֻפְתָּעִים | אֲנִי לֹא מֻפְתָּע. | I'm not surprised.
לִדְאֹג | lid'og | to worry | verb | דּוֹאֵג, דּוֹאֶגֶת; + לְ = take care of | לֹא צָרִיךְ לִדְאֹג. | There's no need to worry.
לְהִתְאַהֵב | lehit'ahev | to fall in love | verb | מִתְאַהֵב, מִתְאַהֶבֶת; + בְּ | קַל לְהִתְאַהֵב בָּעִיר הַזֹּאת. | It's easy to fall in love with this city.
לִסְלֹחַ | lisloach | to forgive | verb | סוֹלֵחַ, סוֹלַחַת; + לְ | אַתְּ יְכוֹלָה לִסְלֹחַ לִי? | Can you forgive me?
לֵהָנוֹת | lehanot | to enjoy | verb | נֶהֱנֶה, נֶהֱנֵית; + מִ | בָּאנוּ לֵהָנוֹת. | We came to enjoy ourselves.
לִסְמֹךְ עַל | lismoch al | to rely on / trust | verb | סוֹמֵךְ, סוֹמֶכֶת | אֶפְשָׁר לִסְמֹךְ עַל דָּנָה. | You can rely on Dana.
`) },
{ id: "he_v34", title: "Making an argument", sub: "Result, advantage, proof, therefore", gist: "The words of an essay, a debate or a serious article. This is where B2 reading lives.",
  intro: "לָשִׂים לֵב, 'to put heart', is to pay attention. לְהַצְלִיחַ with an infinitive is to manage to do something: הִצְלַחְתִּי לְהָבִין, I managed to understand.", rows: heRows(`
תּוֹצָאָה | totsa'a | result / score | n | f. | הַתּוֹצָאָה שָׁלוֹשׁ שְׁתַּיִם. | The score is three two.
יִתְרוֹן | yitron | advantage | n | m., pl. יִתְרוֹנוֹת | זֶה יִתְרוֹן גָּדוֹל. | It's a big advantage.
חִסָּרוֹן | chisaron | disadvantage | n | m., pl. חֶסְרוֹנוֹת | יֵשׁ רַק חִסָּרוֹן אֶחָד. | There's only one disadvantage.
הוֹכָחָה | hochacha | proof | n | f. | אֵין הוֹכָחָה. | There's no proof.
יֶדַע | yeda | knowledge | n | m. | יֵשׁ לוֹ הַרְבֵּה יֶדַע. | He has a lot of knowledge.
יְכֹלֶת | yecholet | ability | n | f., pl. יְכֹלוֹת | יֵשׁ לָהּ יְכֹלֶת לִלְמֹד מַהֵר. | She has the ability to learn fast.
רָמָה | rama | level | n | f. | הָרָמָה גְּבוֹהָה. | The level is high.
צַעַד | tsa'ad | step | n | m., pl. צְעָדִים | זֶה הַצַּעַד הָרִאשׁוֹן. | It's the first step.
הַחְלָטָה | hachlata | decision | n | f. | זֹאת הָיְתָה הַחְלָטָה קָשָׁה. | It was a hard decision.
הִזְדַּמְּנוּת | hizdamnut | opportunity | n | f., pl. הִזְדַּמְּנֻיּוֹת | תֵּן לִי עוֹד הִזְדַּמְּנוּת. | Give me another chance.
אֶפְשָׁרוּת | efsharut | possibility / option | n | f., pl. אֶפְשָׁרֻיּוֹת | זֹאת אֶפְשָׁרוּת טוֹבָה. | It's a good option.
צֹרֶךְ | tsorech | need | n | m., pl. צְרָכִים | אֵין צֹרֶךְ לִצְעֹק. | There's no need to shout.
הַצָּעָה | hatsa'a | proposal / offer | n | f. | יֵשׁ לִי הַצָּעָה. | I have a proposal.
מַסְקָנָה | maskana | conclusion | n | f. | הִגַּעְתִּי לְמַסְקָנָה אַחֶרֶת. | I came to another conclusion.
טַעֲנָה | ta'ana | claim / argument | n | f., pl. טְעָנוֹת | זֹאת טַעֲנָה חֲזָקָה. | It's a strong argument.
הַשְׁפָּעָה | hashpa'a | influence / effect | n | f. | יֵשׁ לָזֶה הַשְׁפָּעָה גְּדוֹלָה. | It has a big effect.
קֶשֶׁר | kesher | connection / contact | n | m., pl. קְשָׁרִים | אֵין קֶשֶׁר בֵּינֵיהֶם. | There's no connection between them.
לִטְעֹן | lit'on | to claim / argue | verb | טוֹעֵן, טוֹעֶנֶת | אֶפְשָׁר לִטְעֹן שֶׁזֶּה נָכוֹן. | One can argue that it's true.
לְהָנִיחַ | lehaniach | to assume | verb | מַנִּיחַ, מַנִּיחָה | אֶפְשָׁר לְהָנִיחַ שֶׁהוּא יוֹדֵעַ. | We can assume he knows.
לָשִׂים לֵב | lasim lev | to pay attention / notice | verb | שָׂם לֵב, שָׂמָה לֵב; + לְ | צָרִיךְ לָשִׂים לֵב לַזְּמַן. | You need to pay attention to the time.
לְהַצְלִיחַ | lehatsliach | to succeed / manage to | verb | מַצְלִיחַ, מַצְלִיחָה | אֲנִי רוֹצָה לְהַצְלִיחַ. | I want to succeed.
לְהִמָּנַע מִ | lehimana mi | to avoid | verb | נִמְנָע, נִמְנַעַת | קָשֶׁה לְהִמָּנַע מִטָּעֻיּוֹת. | It's hard to avoid mistakes.
לְהוֹכִיחַ | lehochiach | to prove | verb | מוֹכִיחַ, מוֹכִיחָה | אִי אֶפְשָׁר לְהוֹכִיחַ אֶת זֶה. | It can't be proved.
תָּלוּי | talui | dependent / hanging | adj | תְּלוּיָה; תָּלוּי בְּ = depends on | זֶה תָּלוּי בְּמֶזֶג הָאֲוִיר. | It depends on the weather.
לְלֹא סָפֵק | lelo safek | without a doubt | phrase |  | זֶה, לְלֹא סָפֵק, הֲכִי טוֹב. | This is, without a doubt, the best.
כְּלוֹמַר | klomar | that is to say | adv |  | מָחֳרָתַיִם, כְּלוֹמַר בְּשַׁבָּת. | The day after tomorrow, that is, on Saturday.
מִצַּד אֶחָד | mitsad echad | on the one hand | phrase | מִצַּד שֵׁנִי = on the other | מִצַּד אֶחָד, זֶה זוֹל. | On the one hand, it's cheap.
לְפִיכָךְ | lefichach | consequently (formal) | adv |  | יֵשׁ סְעָרָה; לְפִיכָךְ אֵין טִיסוֹת. | There's a storm; consequently there are no flights.
בְּסוֹפוֹ שֶׁל דָּבָר | besofo shel davar | in the end / ultimately | phrase |  | בְּסוֹפוֹ שֶׁל דָּבָר, נִצַּחְנוּ. | In the end, we won.
בְּנוֹגֵעַ לְ | benoge'a le | regarding | prep |  | יֵשׁ לִי שְׁאֵלָה בְּנוֹגֵעַ לַמִּבְחָן. | I have a question regarding the exam.
`) }
];
HE_WORDS.forEach(function (s) { HE_VOCAB[s.id] = s.rows; });

if (typeof module !== "undefined") module.exports = { HE_WORDS: HE_WORDS };
