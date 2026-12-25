/* ============================================================
   POLYMATH SEED: the starting shelf
   Page counts were looked up in December 2026 for the edition named
   in `ed`; publishers count front matter and index, so the last
   numbered page is usually a little lower. `check` marks a count that
   could not be confirmed (sources disagree, or none gives it), and the
   Library says so until the reader edits it. Every record starts with
   at: 0, so anything edited on any device wins over the seed.
   ============================================================ */
function pmSeed() {
  var P = pmEmpty(), n = 0;
  function add(id, title, author, field, pages, ed, more) { P.books[id] = Object.assign({ id: id, title: title, author: author, field: field, track: "main", status: "queued", unit: "pages", pages: pages, start: 0, ord: 0, ed: ed, at: 0 }, more || {}); if (P.books[id].status === "queued") P.books[id].ord = ++n; }
  add("techrep", "The Technological Republic", "Alexander Karp", "Politics", 320, "Crown Currency hardcover", { status: "before" });
  add("mastery", "Mastery", "Robert Greene", "Psychology", 368, "Penguin paperback", { status: "active" });
  add("sixeasy", "Six Easy Pieces", "Richard Feynman", "Physics", 176, "Basic Books paperback, 4th ed.");
  add("ivan", "The Death of Ivan Ilyich", "Leo Tolstoy", "Literature", 64, "Vintage Classics, standalone");
  add("atomic", "The Making of the Atomic Bomb", "Richard Rhodes", "History", 896, "Simon & Schuster, 25th anniversary", { check: "Listings give 896 or 838 pages for the same edition." });
  add("structures", "Structures", "J. E. Gordon", "Engineering", 424, "Da Capo paperback");
  add("plato", "Five Dialogues", "Plato", "Philosophy", 156, "Hackett, 2nd ed.", { check: "Listings give 156 or 168 pages." });
  add("nietzsche", "Basic Writings of Nietzsche", "Friedrich Nietzsche", "Philosophy", 420, "Modern Library, Kaufmann", { pairOk: "plato", parts: [{ title: "Genealogy of Morals", pages: 163 }, { title: "Beyond Good and Evil", pages: 257 }], check: "The whole volume is 896 pages. The length of these two works is an estimate; set it from your copy's contents page." });
  add("silk", "The Silk Roads", "Peter Frankopan", "History", 672, "Vintage paperback", { check: "Most listings give 672 pages, some 736." });
  add("copland", "What to Listen for in Music", "Aaron Copland", "Music", 304, "Signet Classics");
  add("vital", "The Vital Question", "Nick Lane", "Biology", 368, "Norton paperback");
  add("gombrich", "The Story of Art", "E. H. Gombrich", "Art", 688, "Phaidon, 16th ed.");
  add("leonardo", "Leonardo da Vinci", "Walter Isaacson", "Biography", 624, "Simon & Schuster paperback");
  add("middlemarch", "Middlemarch", "George Eliot", "Literature", 880, "Penguin Classics");
  add("geb", "Gödel, Escher, Bach", "Douglas Hofstadter", "Logic and mind", 824, "Basic Books, 20th anniversary", { check: "The publisher gives 824 pages, other listings 777." });
  add("torah", "The Five Books of Moses", "", "Religion", 54, "54 weekly portions", { track: "weekend", status: "active", unit: "portions", start: 27, perWeek: 1, check: "Set to portion 27 of 54, from your \"about halfway\"." });
  add("wealth", "The Wealth of Nations", "Adam Smith", "Economics", 2203, "Audiobook read by Gildart Jackson, 36 h 43 min", { track: "audio", status: "active", unit: "minutes", perWeek: 120, check: "Running times differ by narrator, from about 37 to 42 hours." });
  P.fields = {
    phys: { id: "phys", name: "Physics and Engineering", kind: "deep", ord: 1, at: 0 },
    nordic: { id: "nordic", name: "Swedish and Nordic Culture", kind: "deep", link: "sv", ord: 2, at: 0 },
    home: { id: "home", name: "Finance and Math", kind: "home", ord: 3, at: 0 }
  };
  return P;
}

if (typeof module !== "undefined") { var pmEmpty = require("./polymath.js").pmEmpty; module.exports = { pmSeed: pmSeed }; }
