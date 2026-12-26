/* ============================================================
   UI 5b: open conversation in the Claude app's voice mode.
   The hub writes the prompt from the level, the words on the
   schedule and the grammar passed; the talking happens in the
   Claude app, so nothing here calls a service or needs a key.
   The vt* functions are pure (test/sb_voice.test.js).
   ============================================================ */
/* subjects by the lowest level (index in LG_CEFR) that can hold them; the first is always offered */
var VT_TOPICS = [
  [0, "Just talk", "Whatever comes up. Ask about my day and follow my answers."],
  [0, "Meeting someone", "We have just met. We say hello, swap names, and ask where the other is from and how they are."],
  [0, "Ordering at a café", "You work at a café. I order something to drink and eat, ask the price and pay."],
  [1, "My day", "Ask what I do on a normal day, from waking up to going to bed."],
  [1, "Family and friends", "Ask about the people in my life and what they are like."],
  [1, "Finding the way", "I am lost in your city. I ask you how to get somewhere, and you give directions."],
  [2, "Last weekend", "Ask what I did last weekend, then tell me about yours."],
  [2, "Hockey", "I play hockey. Ask about my team, practice and the last game."],
  [2, "Something went wrong", "You work at a hotel. There is a problem with my room, and we sort it out."],
  [3, "Tell me a story", "Get me to tell one good story from my life, in detail. Ask what happened next and how it felt."],
  [3, "Plans after college", "Ask what I want to do after college, and why."],
  [4, "Change my mind", "Pick a question people disagree on. Take the other side and make me defend mine."],
  [4, "Job interview", "Interview me for a job I would like. Ask follow-up questions when I am vague."],
  [5, "A hard idea", "Ask me to explain an idea I know well, then press me on the weak points."]
];
/* how to talk at each level, in the order of LG_CEFR */
var VT_LEVEL = [
  "I am a complete beginner. Speak mostly English. Give me one short {L} phrase at a time, say what it means, and have me say it back or answer with it.",
  "Use very short, simple {L} sentences, one idea each, in the present tense. If I am lost, say it again more simply, then give the English.",
  "Use short, everyday {L} sentences. Keep to common words. Use English only when I am stuck.",
  "Speak natural but clear {L}. Explain a new word in easier {L} first, and use English only if that fails.",
  "Speak normal {L} as you would to a friend, with idioms. No English unless I ask for it.",
  "Speak as you would to an educated native speaker, with idiom, nuance and humour. No English.",
  "Speak exactly as you would to a native speaker. No English. Hold me to a native standard."
];
var VT_KIND = { es: "Latin American Spanish", he: "modern Israeli Hebrew", sv: "standard Swedish" };

/* the subjects worth offering at a level: the open one, then the five hardest it can hold, easiest first */
function vtTopics(idx) {
  var fit = VT_TOPICS.slice(1).filter(function (t) { return t[0] <= idx; });
  return [VT_TOPICS[0]].concat(fit.slice(-5));
}
/* the words being learned now: on the schedule and not yet solid (box 3 or lower), due and recently seen first, a different dozen each time from
   the nearest thirty; then words further along. Nothing on the schedule yet: the first words of the course, marked new.
   Biblical words stay out of a modern conversation. */
function vtWords(c, skills, now, rnd) {
  var all = [], N = 12;
  c.lessonList.forEach(function (L) { if (L.id.indexOf("bh_") !== 0) (c.words[L.id] || []).forEach(function (it) { all.push(it); }); });
  var on = all.filter(function (it) { return skills[it.id]; });
  if (!on.length) return { fresh: true, known: 0, list: all.slice(0, 8) };
  var known = on.filter(function (it) { return skills[it.id].box >= 3; }).length;
  var near = function (it) { var s = skills[it.id]; return (s.box <= 3 ? 0 : 10 + s.box) + (now >= s.due ? 0 : 1); };
  on.sort(function (a, b) { return near(a) - near(b) || (skills[b.id].last || 0) - (skills[a.id].last || 0); });
  var low = on.filter(function (it) { return skills[it.id].box <= 3; }), list = lgShuffle(low.slice(0, 30), rnd).slice(0, N);
  return { fresh: false, known: known, list: list.concat(on.slice(low.length, low.length + N - list.length)) };
}
/* the grammar lessons passed (the latest eight) and the next three to come; the opening stage is sounds and letters, not grammar */
function vtGrammar(c, progress) {
  var g = c.lessonList.filter(function (L) { return L.layer > 0 && passable(L) && !L.vocab && L.mode !== "quiz" && L.id.indexOf("bh_") !== 0 && !/_(dict|write|num)$/.test(L.id); });
  var has = function (L) { return !!progress[c.id + ":" + L.id]; };
  return { done: g.filter(has).slice(-8).map(function (L) { return L.title; }), next: g.filter(function (L) { return !has(L); }).slice(0, 3).map(function (L) { return L.title; }) };
}
/* Hebrew keeps its points: without them the short spelling of lilmod, to learn, reads as lelamed, to teach */
function vtWordLine(it) { return it.lang === "he" ? it.w + (it.t ? " [" + it.t + "]" : "") + " = " + it.g : it.w + " = " + it.g; }
/* x: { level: { name, index }, words: vtWords(), grammar: vtGrammar(), topic: a row of VT_TOPICS } */
function vtPrompt(c, x) {
  var L = c.name, i = Math.min(x.level.index, VT_LEVEL.length - 1), W = x.words, G = x.grammar, out = [];
  out.push("Be my " + L + " conversation partner. We will talk out loud in voice mode, in " + (VT_KIND[c.lang] || L) + ".");
  out.push("MY LEVEL\nAbout " + x.level.name + (W.fresh ? "." : ", with about " + W.known + " words I know well.") + " " + VT_LEVEL[i].replace(/\{L\}/g, L) +
    (G.done.length ? "\nGrammar I have studied: " + G.done.join("; ") + "." : "") +
    (G.next.length && i < 4 ? "\nNot studied yet, so avoid it where you can: " + G.next.join("; ") + "." : ""));
  out.push("TODAY\n" + x.topic[2]);
  out.push((W.fresh ? "WORDS TO TEACH ME\nI have not learned these yet. Bring them in one at a time:\n" : "WORDS I AM LEARNING\nWork these in naturally, and ask things that make me say them. Do not read out the list:\n") + W.list.map(function (it) { return "- " + vtWordLine(it); }).join("\n"));
  out.push("HOW TO TALK\n- One or two sentences at a time, then one question. I should do most of the talking.\n- Plain speech only: no lists, headings or symbols.\n- When I make a mistake, say the right version in a few words and carry on. Let small slips go.\n- If I say \"slower\", \"again\" or \"in English\", do that.\n- If I go quiet or get stuck, offer two short answers I could give.\n- Keep going until I say \"stop\".");
  out.push("WHEN I SAY STOP\nIn English, tell me one thing I did well, my three most useful corrections, and which of the words above I never used.");
  out.push("Answer this message with only a short greeting and your first question, so I can switch to voice.");
  return out.join("\n\n");
}

/* ---- the card on the Conversation page ---- */
var vtNow = null;   /* { course, day, topic, words }: the page and the copied prompt show the same words */
function drawVoiceTalk(box, c) {
  if (!vtNow || vtNow.course !== c.id || vtNow.day !== todayKey()) vtNow = { course: c.id, day: todayKey(), topic: 0, words: vtWords(c, skills, Date.now()) };
  var lv = courseLevel(c.id), T = vtTopics(lv.index), p = el("section", "vtalk flood"), W = vtNow.words;
  p.setAttribute("aria-label", "Talk with Claude");
  if (!T[vtNow.topic]) vtNow.topic = 0;
  p.innerHTML = '<div class="vtwave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><h2>Talk it out loud</h2><p>An open conversation in the Claude app\'s voice mode. Copy a prompt made for your level, ' + esc(lv.name) + ', and ' + (W.fresh ? "your first words" : "the words you are learning now") + '.</p>';
  var chips = el("div", "chips"), pre = el("pre", "vtpre"), det = el("details", "vtsee"), note = el("p", "vtnote"), words = el("p", "vtwords");
  chips.setAttribute("role", "group"); chips.setAttribute("aria-label", "What to talk about"); note.setAttribute("role", "status");
  pre.dir = "auto"; pre.tabIndex = 0;
  function text() { return vtPrompt(c, { level: lv, words: vtNow.words, grammar: vtGrammar(c, progress), topic: T[vtNow.topic] }); }
  function show() {
    pre.textContent = text(); go1.textContent = "Copy the prompt"; note.textContent = "";
    Array.prototype.forEach.call(chips.children, function (b, i) { b.setAttribute("aria-pressed", i === vtNow.topic); });
    words.innerHTML = "<small>Words it will bring in</small>" + vtNow.words.list.map(function (it) { return '<span title="' + esc(it.g) + '"><bdi>' + esc(it.w) + "</bdi></span>"; }).join("");
  }
  T.forEach(function (t, i) { var b = btn(esc(t[1]), "vtchip", function () { vtNow.topic = i; show(); }); chips.appendChild(b); });
  var go1 = btn("Copy the prompt", "go", function () {
    var done = function () { go1.textContent = "Copied ✓"; note.textContent = "Now open Claude, paste it and send."; };
    var fail = function () { det.open = true; var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); note.textContent = "This browser would not copy it. The prompt is selected below, so copy it from there."; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text()).then(done, fail); else fail();
  });
  var row = el("div", "row"), open = el("a", "act", "Open Claude"); open.href = "https://claude.ai/new"; open.target = "_blank"; open.rel = "noopener";
  row.appendChild(go1); row.appendChild(open);
  if (!W.fresh) row.appendChild(btn("Other words", "", function () { vtNow.words = vtWords(c, skills, Date.now()); show(); }));
  det.innerHTML = "<summary>See the prompt</summary>"; det.appendChild(pre);
  var how = el("details", "vtsee", "<summary>How to start</summary><ol><li>Copy the prompt, open Claude, paste it into a new chat and send it.</li><li>Tap the sound wave next to the message box and answer out loud.</li><li>The first time, set the spoken language to " + esc(c.name) + ". On a phone it is in Settings, Voice and dictation. On a computer it is in Settings, Capabilities, Voice.</li><li>Say “stop” for your corrections, then add the minutes to your <a href=\"#/c/" + c.id + "/apply/log\">immersion log</a> so they count toward your level.</li></ol>");
  [chips, words, row, note, how, det].forEach(function (n) { p.appendChild(n); });
  show(); box.appendChild(p);
}
