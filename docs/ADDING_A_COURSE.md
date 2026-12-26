# Adding coursework and courses

Schoolwork is first in every day's plan. This is how new material gets in, from a single homework set to a whole new course.

## New material for a course that already exists (Math 340)

Math 340 lives whole at `school/math340/` and keeps its own content format: one self-registering file per chapter in `school/math340/data/`, plus one `<script>` tag in `school/math340/index.html`. The ten-minute recipe, with the template for flashcards, problem generators and the "which method?" guide, is in [`school/math340/docs/ADDING_CONTENT.md`](../school/math340/docs/ADDING_CONTENT.md).

The quickest route, as that guide says: give Claude the week's lecture PDF or the homework PDF and ask it to add the chapter (or the homework's problem shapes) following that guide, then run the course's checks:

```sh
cd school/math340 && node tools/check-generators.js 2000 && node tools/check-app.js
```

Then `node build.js` at the root. The build reads the script tags in `school/math340/index.html`, inlines the content and the app into the hub, and regenerates the service worker's file list, so the new chapter is on the course's pages inside the hub, counted in the hub's "cards due", works offline, and syncs. Nothing in the hub needs editing.

## A new course

1. **Make it a folder under `school/`.** Copy `school/math340/` as a starting point (its app is course-agnostic: the manifest in `data/manifest.js` holds the course code, term start, schedule, key dates and grade weights; the chapters are data files). Change `data/manifest.js` to the new course, give it a new storage key in `js/store.js` (`const KEY = "<course>-progress-v1"`), and add its content files.
2. **Register it in the hub.** Add one entry to `SCHOOL_COURSES` in `sb/school.js`: id, code, name, term, `href` (the folder), `storeKey` (the same key as step 1), `termStart`, `keyDates`, `quizDay`, `links` (its pages, `[title, pageId]`), `gradeWeights` (`[name, percent, lowest scores dropped]`; the Grades page starts from them) and `gradeGate` if a letter also needs a minimum on an exam. The planner, the School page, the Calendar's dates and the sync file pick it up from that entry.
3. **Inline it into the hub.** In `build.js`, the Math 340 block reads the course's `index.html`, inlines its `data/` files and then its `js/` files inside a function scope of their own, and registers the app's shell as `SCHOOL_APPS["<id>"] = App`. Duplicate that block for the new course (same scope trick, so two courses' `App`, `Store` and `Practice` never meet) and add the scoped stylesheet the same way (`scopeCss(…, ".m340")` and the `.m340` variable block in `sb/app.tpl.html` serve any course with the Math 340 stylesheet; a course with its own stylesheet gets its own scope class). The hub then draws the course's pages at `#/school/<id>/<page>` under its own header and tabs, from `App.pages` and `App.mount(page, el, { base })`; the app's shell (`js/app.js`) shows the contract: `mount`, `pages`, `link` (every internal link goes through it), `leave`, `inProgress`, `onKey`, `reload`, `typeset`, `weekLabel`. Add the store key to `syncLocal()` / `syncApply()` in `sb/ui/45_more.js` and a merge in `sb/hubsync.js` if its store shape differs from Math 340's.
4. **Build and test.** `node build.js && npm test && node tools/smoke.js`.

There is a lighter path, and it is the one MATH 250 takes: write the course in the hub's own lesson-and-drill format and register it with `registerCourse`. It then gets the hub's reader, checkpoints, placement test, schedule, sync, level page and library for free. `sb/la_drills.js`, `sb/la_course1.js` and `sb/la_course2.js` are the complete example:

- `kind: "school"` puts it under School; `math: true` typesets LaTeX in it: `\( \)` and `\[ \]`, in `String.raw` strings, with `\lt` for `<`. Two extra blocks: `proof` (`{ title, claim, steps: [[line, why]] }`, opened a line at a time) and `fig` (`{ svg, caption }`).
- each lesson carries `due` (the class it prepares for) and `sec` (the reading); `classes` is the syllabus, one row per class `{ date, topic, lessons, hw }`; `boards` are the whiteboard proofs `{ id, title, claim, hints, proof, ask, lesson }`; `syllabus` holds the instructor, times and rules.
- its `SCHOOL_COURSES` entry has `native: "<course id>"` in place of `href` and `storeKey`. The planner then paces the lessons to the class dates (`schPace`), and the School page and Calendar read the same entry.
- a course can start before its syllabus exists, as STAT 455 did (`sb/st_course.js`): leave out `classes` and `boards`, give each lesson a suggested `due`, and set `ranges` (`[[label, first stage, last stage]]`) for its timed sets. Lessons then read "Suggested by". When the syllabus arrives, move the dates and add `classes`.
- software goes in a `{ t: "code", x: "...", caption: "..." }` block.
- a class with nothing to study but hours to protect is a project, not a course: an entry in `SCHOOL_PROJECTS` (`{ id, n, h, from, to }`, `h` hours a week), editable under Calendar, Week & settings. The planner puts the hours into sessions, the longest on the biggest day of the week.
- a calendar file can bring settings along: a line such as `X-SKILLBUILDER-SETUP:season=1 wake=06:00 rest=8.5 big=0` inside its `VCALENDAR` is applied on import (`icsSetup` lists the keys).
- a new MATH 250 problem set: put its numbers in that class's `hw` in `la_course2.js`, then add the shapes it uses, not its numbers, to the matching drill in `la_drills.js` (each with its `[step, hint]` in front: 1 Guided, 2 Easy, 3 Medium is the first difficulty that may ask it) or as a new board.

## Adding a skill track

Any new skill (an instrument, a sport's theory, a programming language) follows the same shape as chess, Swedish, Hebrew and Spanish:

- a data file (vocabulary, tables, puzzles) and a course file that calls `registerCourse({ id, name, kind, path, lessons, drills, formulas, glossary, reading, ranks, apply })`;
- lessons as block arrays (`p`, `rule`, `tbl`, `ex`, `warn`, `key`, `how`, and `board` / `verse` for chess and Hebrew), each with a `mode` naming its drill, a vocabulary set (`words:<id>`), or a fixed `quiz`;
- drills as generators returning `{ kind, question, options/answer/accept, target, explain }`;
- easier steps for each drill. Every drill is asked at Guided, Easy, Medium or Full (`src/ease.js`). A language drill gets its steps by itself: the help is the `steps` list of its lesson's `how` block, and wrong choices come from the question's `near` list (`sb/lang_ease.js`). A chess drill needs a line in `CH_CUES` (`sb/chess_ease.js`) and a poker drill one in `PK_CUES` (`src/drills_ease.js`); where the full question is hard, give the lower steps a gentler one;
- a path that puts each lesson after the ones it uses. Moving a lesson is safe, because progress is stored by lesson id; renaming an id is not;
- a test in `test/` that loads the course and asks every drill a few hundred times (copy `test/sb_lang.test.js`).

Add the files to the `sb` list in `build.js` and the track appears in Skills, the Calendar, the Library and the sync.

## When a course is over

Add `past: true` to its entry in `SCHOOL_COURSES` (`sb/school.js`) and rebuild. It leaves School, the plan, the calendar and the badges. Its saved progress stays in backups and sync, its pages still open at their old address, and removing the line brings it back.

## Lawrence term dates, Winter 2027

From the [academic calendar](https://www.lawrence.edu/calendars-events/academic-calendar), for `termStart`, class calendars and `keyDates`. The course's own syllabus wins where they differ.

- First day of classes: Monday, January 4
- Mid-term reading period, no classes: Thursday, February 11 to Sunday, February 14
- Last day of classes: Friday, March 12
- Reading period: March 13 and 14
- Final exams: Monday, March 15 to Wednesday, March 17
