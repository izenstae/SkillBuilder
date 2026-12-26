# Ascend

The place to run your day. One front page for tasks, goals, a line to get you going, the markets, the economic calendar and the news. Behind it is **Skill Builder**: poker, chess, languages, quant games and coursework, planned around classes, hockey and sleep. It is one web page with no server, it works offline on a Mac, iPad and iPhone, and it syncs between them.

**Open it:** <https://izenstae.github.io/Ascend/> (the old address, `/SkillBuilder/`, forwards here from the `izenstae.github.io` repository)

![The front page: quote, tasks, goals, markets and the economic calendar](docs/img/home.webp)

*Every screenshot uses made-up tasks, goals, headlines and prices.*

## What is on the front page

Each section's title opens its own page.

- **Quote**: a different one for every day of the year, 366 in all, each looked up in the book or speech it names; add your own and they take every other day.
- **Tasks**: to-dos, the goal steps set for today, and what your calendar says is due. The + button on most screens adds a task, a deadline or an idea; "Essay draft by friday" sets the date itself.
- **Goals**: each counts its own week, from steps you tick off, lessons passed, reading days or study minutes. A step gets a time in the day's plan, in the free hours around classes and hockey.
- **Grades** (Learn, Grades): scores and course weights, where each class stands, what the final has to be for each letter, and up to 30 more minutes a day for a course below your aim, as far as the day has room.
- **Tonight's check-in** and, from Sunday, the **Sunday reset**: look back, update the goals, set the week ahead.
- **Health**: the morning's recovery, sleep and strain from WHOOP, with the one thing most worth doing about it. Its pages show each morning's numbers against your own usual, your nights, your training, and what your own days say works for you. A sleep or training goal counts itself. Health numbers stay in that browser.
- **Markets**: live prices while the page is open. The Markets page has a graph and one plain sentence for every number.
- **Economic calendar**: today's releases with their times, then their figures once they are out, each against the one before and with a graph of its past.
- **Finances**: your money in a company's statements: an income statement by line (your job, dividends, rent, gym, groceries), a balance sheet, a cash flow, a budget and the ratios a lender looks at. Every line opens to who it was and each entry. Bring in the CSV your bank or card gives you, or type entries in. It shows the cash you can really use after cards and bills, and makes each card's due day a deadline. Files are read on your device, and nothing signs in to your bank.
- **Portfolio**, inside Finances: import the positions file you download from Schwab, and add your Bitcoin, or let it follow your account at the exchange Gemini by itself. It shows what it is worth, the day's change and your mix. Amounts stay hidden until you ask, the file is read on your device, and there is no link to your Schwab login.
- **News**: headlines from The Wall Street Journal and ESPN. Stories open on their own sites.
- **Study**: what to do next, the day to scale, and Skill Builder's tracks.

| Markets | One release |
|---|---|
| ![Markets page with a graph for each number](docs/img/markets.webp) | ![PCE page with its figures and graphs](docs/img/release.webp) |
| **Goals** | **Skill Builder** |
| ![Goals page](docs/img/goals.webp) | ![Skill Builder page](docs/img/skills.webp) |

![The front page, the Tasks page and a price on an iPhone](docs/img/phone.webp)

**Search** is the magnifier beside the light and dark switch (or `/`, or Cmd K). It finds any lesson, word, term, reference card, task, goal, date, book or page and opens the page at that row. Accents and Hebrew points can be left out, a word is found by its meaning too, and one wrong letter is forgiven. It works offline, and what you type is not kept or sent.

## Where the news and numbers come from

| | Source | Needs |
|---|---|---|
| Treasury yields, fed funds rate, inflation, unemployment, jobs, Fed announcements, release dates | Treasury, New York Fed, BLS, BEA, Federal Reserve: public records, written to `world/latest.json` by the deploy workflow three times a day (`tools/world.js`) | nothing |
| US fund prices, live | Finnhub | the connector and a free key |
| Bitcoin, live | Coinbase | the connector |
| Index levels, oil, the dollar, a year of history | Yahoo Finance, which has no official free service and can lag or stop | the connector |
| Figures in the economic calendar, with their past | FRED | the connector and a free key |
| Headlines | WSJ and ESPN feeds | the connector |
| Linked calendars | the private .ics link of an iCloud, Outlook, Canvas or other calendar | the connector |
| Bitcoin at Gemini, and the rewards paid into it | Gemini, with a key that can only look | the connector |

The connector is a small private service in your own free Cloudflare account ([`news/`](news/README.md)). Newspaper headlines and keys never go in this public page or repository. A source that fails keeps its last value with its own date, and the study plan never waits for any of them.

## Private things

Goals, tasks, check-ins and grades stay on the device until you choose a passphrase. Then they are locked in the browser (AES-256-GCM, with a key made from the passphrase) before they go into the sync file, a secret GitHub gist. Nobody can recover a lost passphrase, but any device that is still unlocked can change it. Starting again from a locked device sets the old copy aside in the sync file, still locked. A backup file, from Sync, backup and install, is readable, so keep it somewhere private.

Calendar links are kept with the goals: they sync only locked, and are left out of the backup file. The events stay in the browser that fetched them. The connector passes a calendar through and keeps nothing.

Grades can fill in from Canvas. The access token opens the whole Canvas account, so it goes once from the Grades page to your own connector, which keeps it in its own storage, only reads with it, and never sends it back. A score typed by hand is never changed by Canvas.

Bitcoin at Gemini can keep itself up to date the same way. The connector takes only an Auditor key, which cannot trade or withdraw, asks Gemini what the key can do before keeping it, and never sends it back. The balance is one holding; each reward paid after connecting is one entry of income under the exchange's own id, so no device counts it twice.

## Skill Builder

A path from zero to pro for each skill, drills on a spaced-repetition schedule with a speed gate, a simulated setting where the knowledge has to be used, and a level measured from what you actually do. A learning calendar knows your classes and hockey and says what to study today without overloading you, with schoolwork first.

| Track | Learn | Drill | Apply | Level |
|---|---|---|---|---|
| **School: MATH 250** Linear Algebra (Winter 2027, Axler) | 40 lessons, one or more for every section on the syllabus, starting from set notation and what a proof is; proofs that open a line at a time | 35 generators with 276 question shapes, plus a recall card for each definition | 23 proofs to give aloud at a whiteboard, with a hint ladder and a model proof; timed mixed sets for the midterm and final | stages passed, problem types solid, proofs given cleanly |
| **School: MATH 340** Probability (Fall 2026, finished: hidden from School and the plan, still at its old address) | the course's own lecture-built flashcards and method guides, inside the hub | generated problem types, a redo queue | timed quiz, midterm and final rehearsals | per-topic first-try accuracy, timed sittings |
| **Polymath** reading and depth | a main book, a queue, weekend and audio tracks | quick page logging, recall questions from each note at 2 days, a week, a month and three months | a closed-book note finishes each book; two deep fields with a course, milestones and projects | evidence moves a field from Exposed to Producing, never hours; a monthly essay, a field map and a quarterly review connect it all |
| **School: STAT 455** Advanced Statistical Modeling (Winter 2027) | 24 lessons from the catalog description: likelihood, generalized linear models, mixed and hierarchical models, time series, spatial models, and choosing between them, each with the R to run | 23 generators with 173 question shapes | timed mixed sets | stages passed |
| **Poker** (PokerPro, whole, inside the hub) | 46 lessons, from the rules to four CFR solver labs, with value betting, big blind defence and narrowing a range street by street | 40 drill generators | a six-handed table that prices and grades every decision | rating from your last 100 decisions |
| **Chess** | 39 lessons (28 topics and 11 books): rules, material, safe captures, tactics in order of difficulty, learning from your own games, openings, the middlegame (deflection, attacking the castled king, turning a plan into a move), endgames, strategy, calculation, Elo and engine evaluation | 32 generators, one for every concept, on the board and verified by the built-in engine or by exact definition (loose pieces, captures counted to the end, mates, forks, pins and skewers, removing the guard, 355 middlegame positions from engine games and variations on them, each checked by Stockfish 18, back-rank mates, the stalemate trap, best move, the blunder check, pawn structure, outposts, the square rule, the opposition, and 48 Lucena and Philidor positions checked by Stockfish…) | play six engine levels, every move graded; a rated tactics rush | move quality over the last 100 moves, plus a tactics rating that moves like Elo |
| **Swedish** | 77 lessons: sounds, 1,121 words (the small high-frequency words first, then by theme), the grammar core, first conversations and readers from the fourth stage on, tenses, clauses and conditionals, thirteen graded readers from A1 to the opening of Nils Holgersson (three of them to hear first), the C-level programme | per-word schedules that harden from recognition to production, dictation and speech; paradigm drills; grammar drills that generate fresh sentences, so answers cannot be memorised | ten scripted conversations graded turn by turn and checked for word order, dictation, translation, an immersion log | a CEFR estimate (A0–C2) from words known, grammar passed, applied scores and hours |
| **Hebrew** (modern and Biblical) | 79 lessons: the alef-bet and points, 1,026 modern words, the root-and-binyan verb system, commands, comparisons, relative clauses and conditions, ten readers up to unpointed essays, and a Biblical track (90 most-frequent words, the Qal paradigm, parsing, Genesis 1, Psalm 23 and the Shema word by word) | as Swedish, with an on-screen Hebrew keyboard | nine conversations, dictation, translation, the log | CEFR estimate |
| **Spanish** | 76 lessons: sounds and stress, 1,016 words, ser/estar, reflexives, por and para, commands, the verb system to the subjunctive and if-clauses, thirteen readers up to the first page of Don Quijote | as Swedish | ten conversations, dictation, translation, the log | CEFR estimate |
| **Quant** | 23 lessons in six stages: mental arithmetic, probability, Bayes' rule, expected value, betting and market making, up to interview questions | 21 generators, each in four steps | screening-style games in four steps (Guided, Easy, Medium, Full): Zetamac's default arithmetic (a right answer is taken as typed, no Enter) and the Optiver 80 in 8 as applicants report it, plus sequences, estimation, percentages and odds; no stakes, outside the budget | score history, best, median against a fixed target at each step |
| **Series 63** | 18 short lessons on state securities law in the six parts of the exam, written from the public rules, beside a bought Knopman Marks course whose material is not in this repository | 18 generators, each in four steps | an exam plan: the exam date, the course's hours placed in the calendar, quiz and practice exam scores, the weakest of the eight sections; a 60-question practice exam in the exam's proportions | of 100, from lessons and the last two practice exams |

Everything is one page: the Math 340 studio draws inside the hub at `#/school/math340/…` and PokerPro runs inside the hub at `#/poker/…` with the hub's header, tabs and theme, so nothing hands you off to another app. It installs on a Mac, iPad and iPhone, works offline after the first visit, and syncs between devices through one private GitHub gist with a merge that never overwrites.

### Using it

- **The study plan** on Today: the next block fills a banner in its track's colour (flip through the rest with the arrows or a swipe), the day is drawn to scale with classes and hockey above the study blocks, and below is the day's plan in order, built by the planner from what every track needs, placed into the free windows of your calendar. Schoolwork comes first (due flashcards, the redo queue, a timed set the night before a quiz, a full rehearsal in the two weeks before an exam, time reserved before a homework deadline; for MATH 250, enough lessons a day that each is done before its class), then reviews by how overdue they are, then at most two new lessons, each only if the next five weeks can hold the reviews it brings (while any skill has more reviews due than one sitting can finish, new lessons wait, a second sitting takes their place, and the page shows the day you will be caught up; school lessons go on), then Polymath's reading and field practice, then one applied session. The plan is what is left of the day from now: work already done comes off it, breaks between blocks are counted, a block no free window can hold any more moves to later, and the top line says how long is left and when you would finish. Reading is given in pages, as many as fit at your own speed, and never less than the pages that keep the streak. Study in a skill that belongs to a deep field counts as that day's field practice, so it is asked for once. Lengths come from your own timed sessions: reviews, lessons, conversations, dictations, chess games, timed sets, recall, and reading (start the reading clock on Polymath, and logging pages stops it).
- **In season**: a switch in Settings drops the daily limit, so the plan may use all the free time around classes and training, coursework first; sleep, wind-down and recovery stay free
- **Sleep and recovery**: every night keeps its hours of sleep (8.5 to start) and a wind-down before them. An early morning brings bedtime forward, a late game moves the next day's start, and a short night, a game or travel day or a low recovery score makes a small day with nothing new but schoolwork. The recovery score is typed in on Today, or comes from WHOOP through the small connector in `whoop/`, and stays in that browser: never synced, never in the backup file
- **Early mornings**: a start and an end date in Settings. Outside them the day starts at the normal time, and practice, lift or film before it is left out; games and trips stay
- **Calendar**: the next seven days, each put through the same planner as Today (reviews that will fall due, the next lessons, the pages, the school work, against that day's own limit and free windows), with what does not fit and what would make it fit; MATH 250 lessons go to the days with the most room before their class, and pages a packed day cannot hold are read ahead on an earlier day with time left; planned against done for the last six weeks, by track, with the study limit that would match when they keep missing each other; the week with your classes and hockey, study blocks drawn into it, a 14-day forecast of reviews falling due (exact, since every skill has a date), the month's history coloured by track, and the settings: your week, calendars linked by their .ics address, which update by themselves, or imported from .ics files (Apple, Google or Outlook exports; one file or several, one entry per calendar, repeating events included; assignments, papers, quizzes and exams in them get time before they are due, spread by how much free time each day has), the share of each day's free time the skills may take (the budget follows the day), the daily cap (lower on hockey days and heavy days), the sleep cutoff, how many new lessons a day, and each track's priority.
- **Skills**: every track with its level, and trophies.
- **A skill's hub**: Learn (the path, stage by stage, with a placement test that passes whole stages you already know), Practice (today's reviews, free practice on any mix of drills, the skills table and your calibration), Apply (the engine, the conversations, dictation, writing, the log), Level, and Library (reference cards, glossary, reading list).
- **Talking**: the Conversation page of Spanish, Hebrew and Swedish copies a prompt for the Claude app's voice mode, written from your level, the grammar you have passed and the words you are learning now. The talking happens in the Claude app, so the hub needs no AI service or key.
- **Difficulty**: chess drills from the first tactics on, every poker drill, every MATH 250 and STAT 455 drill, and every language drill, are asked at one of four steps: Guided (the method on screen, choices narrowed, clear positions), Easy, Medium (a hint only if you ask) and Full. Three clean answers in a row step up, two misses in three ease off, and you can tap a step yourself. Poker never shows the method before you ask: its hint waits behind a button at every step, free on Guided and Easy. Checkpoints go no higher than Medium; full difficulty comes in reviews, timed sets and placement tests. The step is saved with the skill, so it syncs (`src/ease.js`).
- **School**: each course's due cards, redo queue, mastery, key dates and weakest topics; open the course and its own pages (dashboard, flashcards, practice, exam mode, reference, schedule, progress) draw inside the hub under the hub's header and tabs. MATH 250 is written in the hub's own lesson format, so it opens as Learn, Syllabus (every class with its lessons and homework), Practice, Apply (Whiteboard, Timed set), Level and Library. A finished course drops behind the ones in term.
- **Poker**: PokerPro, whole, under the hub's Poker header and tabs (Home, Learn, Practice, Play, Level, Library). It follows the hub's light or dark theme, the page scrolls as one, and the hub's address follows every page the app moves to, so Back and bookmarks work.
- **Library**: every reference card and glossary term across skills, searchable; the reading lists; and *The method*, the science each rule rests on, with sources.
- **Sync, backup and install**: the token, the devices that have synced, the log, a JSON backup that merges on restore, and the install steps for each device.

### How it makes things stick

The schedule is PokerPro's: every skill sits in one of eight Leitner boxes and climbs only on a day it is due, after clean answers inside a time goal that tightens as the box rises (gaps of 1, 3, 7, 16, 35, 80, 180 days). A miss drops a box and comes back two questions later. Sessions interleave. Recall cards make you say a lesson's rule before revealing it. A confidence prompt after each answer builds a calibration score. XP, a daily goal, a streak with freezes, ranks and trophies reward what builds skill; the levels measure outcomes and can go down.

For the languages, each word is its own skill and the question hardens as it climbs: pick the meaning, pick the word, type it, type it into a sentence, type what you heard, say it. Listening and speaking use the device's own voices and speech recognition when it has them (Safari and Chrome on Apple devices have Swedish, Spanish and Hebrew voices), and fall back to showing text briefly or to honest self-grading. Typed Swedish sentences are checked for the classic word-order mistakes (verb second, where inte goes, BIFF, att after a modal) and the correction is shown; in dictation and translation one typo per sentence is forgiven unless it makes a different real word (har for här). The planner's rules (reviews first, capped new material, a budget from the calendar, nothing after the sleep cutoff) and the sources behind them are on the Library's method page.

On the question of the best way to learn a language without immersion: what people call the CIA method is the Foreign Service Institute's programme, and its contribution here is the hour estimates (Swedish and Spanish about 600–750 hours to professional proficiency, Hebrew about 1,100) and the order: sounds first, then high-frequency words with their sentences, then grammar as patterns you produce, then output with feedback. The level model counts logged immersion hours because past B1 they are the level.

## Layout

```
index.html              the hub, built from sb/ (do not edit; run node build.js); the Math 340 app is inlined into it
sw.js                   the service worker, generated: every file the hub and PokerPro need offline
fonts/                  Archivo (OFL), the one typeface, cached offline with the rest
site/                   the hub's manifest, icon and the service-worker template
poker/                  PokerPro, built from src/, shown inside the hub's frame at #/poker (and still a page of its own)
school/math340/         the MATH 340 Probability Studio: its content and app, inlined into the hub, and its own tests and standalone page
src/                    PokerPro's modules; app.tpl.html has an embedded mode (no header, the hub's theme) for the hub's frame
sb/
  core.js               the course registry and the skill model shared by every track
  lang.js               the language engine: normalisation, graduated word drills, paradigm drills, the conversation grader, the CEFR model
  pace.js               how long work takes: expected answers per review, and a factor learned from your timed sessions
  polymath.js           the Polymath rules: pages, streak, queue, projections, notes, merge (polymath_seed.js is the starting shelf)
  planner.js            the learning calendar: free windows, the daily budget, the plan, the forecast
  week.js               the next seven days: a rehearsal of each with the same planner, and what moves to lighter days
  feeds.js              linked calendars: checking a link, their place beside the imports, what changed
  ics.js                calendar files: the .ics parser and recurrence, busy time and deadlines by date
  life.js               goals, steps, tasks, ideas, check-ins, the Sunday reset, the day's quote, and their merge
  quotes.js             the 366 quotes, by source
  grades.js             scores, weights, what the final has to be, and which course gets more time
  world.js              news, prices, the economic calendar: their shape, wording and graph rules
  search.js             what the search box can find, and how answers are ranked
  school.js             the School track: course registry, the SCHOOL_APPS registry the inlined course apps join, reading a course's saved progress, what it needs today
  hubsync.js            the cross-device merge for hub + PokerPro + Math 340 + Polymath state
  quant.js              the quant games, their four steps, scoring, the plan
  quant_drills.js / quant_course.js   the quant generators and the quant course
  s63_drills.js / s63.js / s63_course.js   the Series 63 questions; the exam plan (hours, scores, weak sections, their merge); the lessons
  chess.js              the chess engine: move generation, FEN, SAN, search, evaluation, grading
  chess_drills.js       chess generators, the Play model, the chess level
  chess_bank.js / chess_ease.js   positions and gentler questions for the first three difficulty steps
  chess_more.js         safe captures and removing the guard: drills, positions, and the lessons chess_course.js merges in
  chess_mid.js          the middlegame: deflection, attacking the king, plans, with their positions and lessons
  chess_course.js       the chess course
  lang_ease.js          the four difficulty steps for every language drill
  sv_data.js / sv_read.js / sv_more.js / sv_course.js, he_data.js / he_data2.js / he_words.js / he_read.js / he_more.js / he_course.js, es_data.js / es_words.js / es_read.js / es_more.js / es_course.js   words; the longer readers and conversations; the later grammar lessons with their drills; the course
  la_drills.js / la_course1.js / la_course2.js   MATH 250 Linear Algebra: generators; lessons up to the midterm; the rest, the whiteboard proofs and the class calendar
  st_drills.js / st_course.js   STAT 455 Advanced Statistical Modeling: generators; lessons and path
  health.js             what WHOOP measured: the usual range, advice, and patterns with study and games
  method.js             the science, with sources
  app.tpl.html          the hub's shell and CSS
  ui/                   the hub's screens, concatenated in order by the build
test/                   PokerPro's tests, and sb_*.test.js for the hub's modules
news/                   the private news and prices connector (a Cloudflare Worker)
whoop/                  the private WHOOP connector (a Cloudflare Worker)
tools/world.js          writes the public numbers and release dates when the site is published
tools/sample.js         made-up data for the smoke test and the screenshots
tools/smoke.js          a headless browser pass over every screen of the built hub (Playwright)
docs/ADDING_A_COURSE.md how new coursework and new skills get in
```

## Build and test

```
node build.js        # src/ -> poker/index.html, sb/ + school/math340 content and app -> index.html, sw.js
npm test             # PokerPro's suites, the hub's suites, and Math 340's checks
npm run serve        # http://localhost:8000
node tools/smoke.js  # the headless pass (needs Playwright with Chromium)
```

`test/run.js` runs the suites side by side and finds every `test/*.test.js` by itself; `node test/run.js sb_chess_drills` runs one. Under it `test/steady.js` fixes the luck and the date, and `tools/smoke.js` does the same in the browser, so a run gives the same result every time. `TEST_SEED`, `TEST_NOW` and `TEST_TICK` change them. A failure prints the values that repeat it. Every night `.github/workflows/explore.yml` runs everything with fresh luck and the real date, and opens an issue if a question turns out wrong.

The hub's suites: `sb_life.test.js` (goals, tasks and their merge), `sb_grades.test.js` (standing, the needed final, extra time in the plan), `sb_canvas.test.js` (scores read from Canvas, where the token may go, and what fills in), `sb_gemini.test.js` (which keys are refused, rewards read once, and what they become in Finances), `sb_world.test.js` (the numbers and the public file), `sb_news.test.js` (the connector), `sb_feeds.test.js` (linked calendars and their connector route), `sb_search.test.js` (everything is found by its own name, accents, typos), `sb_chess.test.js` (perft against the published counts, SAN, mates, grading), `sb_planner.test.js` (windows, budgets, the plan's ordering and caps, the forecast), `sb_week.test.js` (lessons and pages move to days with room and never past a class, reviews stay on theirs, backlogs roll on), `sb_ics.test.js` (.ics parsing, recurrence, moved and cancelled occurrences, deadlines, imported busy time, assignment work and the dynamic budget in the planner), `sb_lang.test.js` (every lesson of every language resolves, every drill and every word at every box produces a gradable question, the level model), `sb_chess_drills.test.js` (every lesson has a board drill, curated puzzles verified by the engine, generated mates really mate, forks really fork, pins are pins and line tactics win material, the structure definitions on known positions, the square rule agrees with a search, a full graded game), `sb_sync.test.js` (the merge is commutative and idempotent, a wipe wins), `sb_s63.test.js` (the Series 63 lessons and questions, the hours up to the exam, scores and weak sections, two devices), `sb_quant.test.js` (every game, Zetamac's exact ranges, the 80 in 8's options).

## Adding content

Math 340 content is added week by week into `school/math340/data/` with no changes to application code ([`school/math340/docs/ADDING_CONTENT.md`](school/math340/docs/ADDING_CONTENT.md)); the build picks it up. New courses and new skill tracks: [`docs/ADDING_A_COURSE.md`](docs/ADDING_A_COURSE.md).

## Deploy

Push to `main`. The workflow builds, runs every test suite, assembles the site (the hub, `poker/`, `school/math340/`) fetches the public numbers, and publishes it to GitHub Pages. It also runs three times a day to refresh those numbers; GitHub pauses that after 60 days without a commit. If a publish fails, an issue assigned to the repository's owner says so, and it closes after the next one that works. The first time, set **Settings → Pages → Source** to **GitHub Actions**.

## License

MIT
