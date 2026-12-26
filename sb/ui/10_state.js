/* ============================================================
   UI 1: state, storage, speech, XP and the bridges
   One saved object (HUB) holds everything the hub learns about
   you; PokerPro and Math 340 keep their own keys in the same
   browser storage and the hub reads them to build the day.
   ============================================================ */
function $(id) { return document.getElementById(id); }
function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function btn(label, cls, fn) { var b = el("button", "act" + (cls ? " " + cls : ""), label); b.type = "button"; b.onclick = fn; return b; }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function fmtDur(secs) { return secs > 0 && secs < 60 ? "<1m" : secs < 3600 ? Math.round(secs / 60) + "m" : (secs / 3600).toFixed(1) + "h"; }
function fmtIn(ms) { var h = ms / 36e5; return h < 1 ? Math.max(1, Math.round(ms / 6e4)) + " min" : h < 36 ? Math.round(h) + " h" : Math.round(h / 24) + " d"; }
function fmtAgo(t) { if (!t) return "never"; var m = (Date.now() - t) / 6e4; return m < 1 ? "just now" : m < 60 ? Math.round(m) + " min ago" : m < 1440 ? Math.round(m / 60) + " h ago" : Math.round(m / 1440) + " d ago"; }
function dayKey(t) { return srsDayKey(t == null ? Date.now() : t); }
function todayKey() { return dayKey(Date.now()); }
function plural(n, one, many) { return n + " " + (n === 1 ? one : (many || one + "s")); }
function pct(x) { return Math.round(100 * x) + "%"; }

/* ---- storage: localStorage, probed ---- */
var STORE = (function () {
  try { var p = "__probe" + Math.random(); localStorage.setItem(p, "1"); localStorage.removeItem(p);
    return { kind: "local", get: function (k) { return localStorage.getItem(k); }, set: function (k, v) { localStorage.setItem(k, v); }, del: function (k) { localStorage.removeItem(k); } }; } catch (e) {}
  var mem = {};
  return { kind: "none", get: function (k) { return mem[k] == null ? null : mem[k]; }, set: function (k, v) { mem[k] = v; }, del: function (k) { delete mem[k]; } };
})();
/* the sync token and the passphrase's key: without them this device is signed out the next time it opens. If the storage is full,
   what can be fetched again makes room; if that is not enough, the bar under the masthead says so */
var storeLost = false;
function storeKeep(k, v) {
  var was = storeLost;
  try { STORE.set(k, v); storeLost = false; }
  catch (e) { try { [WORLD_KEY, FEED_KEY, FOLIO_KEY].forEach(function (c) { STORE.del(c); }); STORE.set(k, v); storeLost = false; } catch (e2) { storeLost = true; } }
  if (storeLost !== was) drawSaveTag();
}
/* ask the browser not to clear this site's storage by itself */
function storeAsk() { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {} }
var HUB_KEY = "sb-hub-v1", SYNC_CFG_KEY = "sb-sync-v1";
var POKER_KEYS = { course: "poker-course-v1", game: "poker-game-v1", sim: "poker-sim-v1" };

/* ---- the hub state ---- */
var HUB = null;
var saveState = "off", saveTimer = 0;
/* saveHold: the saved copy could not be read, so nothing is written over it until the user acts
   (a sync merge or a restore through syncApply, or Start fresh on the Sync page) */
var saveHold = false;
function gstateDefault() { return { goal: 60, goalAt: 0, seen: {}, conf: true, sweeps: 0, convs: 0, planStreak: 0, planLast: "" }; }
/* the one place a saved hub (or nothing) becomes the live HUB with every default filled in */
function hubHydrate(st) {
  st = st && typeof st === "object" ? st : {};
  HUB = Object.assign(hsEmptyHub(), st);
  HUB.gstate = Object.assign(gstateDefault(), st.gstate || {});
  HUB.plan = Object.assign(plDefault(), st.plan || {});
  if ((st.plan || {}).big === undefined) HUB.plan.big = 0;
  if (!Array.isArray((st.plan || {}).projects)) HUB.plan.projects = JSON.parse(JSON.stringify(SCHOOL_PROJECTS));
  if (!hsIsObj((st.plan || {}).early)) HUB.plan.early = Object.assign({}, PL_EARLY);   /* a week saved before early mornings had dates */
  readyLoad();
  HUB.plan.week = Object.assign(plDefault().week, (st.plan || {}).week || {});
  HUB.plan.priority = Object.assign(plDefault().priority, (st.plan || {}).priority || {});
  HUB.pace = Object.assign({}, st.pace || {});
  HUB.quant = Object.assign(qtNew(), st.quant || {});
  HUB.s63 = nfNorm(st.s63);
  rebind();
  ensureLessonSkills();
  return HUB;
}
/* a passed lesson whose drills changed (a new drill replacing a recall card or a quiz) gets the new skills on its schedule, due now */
function ensureLessonSkills() {
  if (typeof COURSES === "undefined") return;
  var now = Date.now();
  Object.keys(COURSES).forEach(function (cid) {
    var c = COURSES[cid]; if (!c.lessonList) return;
    c.lessonList.forEach(function (L) {
      if (!progress[cid + ":" + L.id]) return;
      lessonSkillIds(c, L).forEach(function (id) { if (skills[id]) return; var s = skillOf(id); srsGraduate(s, now); s.due = now; });
    });
  });
}
hubHydrate(null);
function hubLoad() {
  var raw = null;
  try { raw = STORE.get(HUB_KEY); } catch (e) { saveState = "error"; return; }
  if (!raw) { saveState = STORE.kind === "none" ? "off" : "on"; return; }
  try {
    var st = JSON.parse(raw);
    if (!st || typeof st !== "object") throw new Error("not a hub");
    hubHydrate(st);
    saveState = "on";
  } catch (e) {
    /* keep the unreadable blob (only the latest) next to the key and refuse to overwrite it */
    try { STORE.set(HUB_KEY + ".corrupt", raw); } catch (e2) {}
    saveState = "error"; saveHold = true;
  }
}
function hubSnapshot() { return JSON.parse(JSON.stringify(HUB)); }
function saveRelease() { saveHold = false; }
function saveNow() {
  if (saveHold) { saveState = "error"; drawSaveTag(); return; }
  try { STORE.set(HUB_KEY, JSON.stringify(HUB)); saveState = STORE.kind === "none" ? "off" : "on"; } catch (e) { saveState = "error"; }
  drawSaveTag();
}
function saveSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(function () { saveTimer = 0; saveNow(); if (typeof syncSoon === "function") syncSoon(); if (typeof remindSoon === "function") remindSoon(); }, 400);
}
window.addEventListener("pagehide", function () { if (saveTimer) { clearTimeout(saveTimer); saveTimer = 0; saveNow(); } if (typeof syncFlush === "function") syncFlush(); });
function drawSaveTag() {
  var msg = storeLost ? "this device is out of storage, so it will forget your sync token or passphrase when it closes" : saveHold ? "the saved copy on this device could not be read; nothing is being saved until you sync, restore or start fresh" : saveState === "error" ? "save failed" : saveState !== "on" ? "not saved in this window" : (typeof sync !== "undefined" && sync.token) ? (sync.state === "error" ? "saved here, sync failed" : "saved and synced") : "saved to this device";
  var t = $("savetag"); if (t) t.innerHTML = "<i>" + esc(msg) + "</i>";
  /* the bar under the masthead shows on every screen, but only when something is wrong */
  var bar = $("saveBar"); if (!bar) return;
  var bad = storeLost || saveHold || saveState !== "on";
  bar.hidden = !bad;
  if (bad) bar.innerHTML = esc(msg) + ' · <a href="#/sync">Sync, backup and install ›</a>';
}

/* ---- skills on the schedule ---- */
var skills = HUB.skills, progress = HUB.progress, plog = HUB.plog;
function rebind() { skills = HUB.skills; progress = HUB.progress; plog = HUB.plog; }
/* `at` marks when the record was made, so a skill re-earned after its stage was reset outlives the reset on sync */
function skillOf(id) { if (!skills[id]) { skills[id] = srsNew(); skills[id].at = Date.now(); } return skills[id]; }
function passed(cid, lid) { return !!progress[cid + ":" + lid]; }
function courseSkillIds(cid) { return Object.keys(skills).filter(function (id) { var i = skInfo(id); return i && i.course === cid; }); }
function allSkillIds() { return Object.keys(skills).filter(isSkillId); }
function dueIds(cid) { return srsDueList(cid ? courseSkillIds(cid) : allSkillIds(), skills, Date.now()); }
/* minutes to clear these skills: the raw model (sb/pace.js), then each track's own measured factor */
function rawMinutes(id) { var i = skInfo(id); return paceSkill(skills[id], i ? i.target : 10, i && i.kind); }
function skillMinutes(id) { return rawMinutes(id) * paceFactor(HUB.pace, (skInfo(id) || {}).course + ":review"); }
function dueMinutes(ids) { return ids.reduce(function (a, id) { return a + skillMinutes(id); }, 0); }
function lessonTime(L) { return Math.max(3, Math.round(lessonFull(L) * paceFactor(HUB.pace, L.course + ":lesson"))); }
function fmtMin(m) { m = Math.max(1, Math.round(m)); return m < 90 ? m + " min" : (Math.round(m / 6) / 10) + " h"; }

/* ---- the study clock: active seconds in a review session or a lesson, from touches, keys and scrolling.
   A pause counts for at most two minutes, and nothing counts while the page is hidden. ---- */
var CLOCK = { last: 0, key: null, s: {}, logged: {} }, POKER_CLOCKS = { practice: "poker", learn: "pokerlearn", play: "pokerplay" };
function clockKey() {
  if (typeof sess !== "undefined" && sess) return "sess";
  if (typeof cp !== "undefined" && cp) return cp.placement ? null : cp.course + ":" + cp.id;
  if (typeof view !== "undefined" && view === "poker") { var pk = /^#\/poker\/(practice|learn|play)/.exec(curHash); return pk ? POKER_CLOCKS[pk[1]] : null; }
  if (typeof view !== "undefined" && view === "polymath") return curHash.indexOf("#/polymath/today/recall") === 0 ? "recall" : null;
  if (typeof view !== "undefined" && view === "c" && typeof conv !== "undefined" && conv && conv.i < conv.d.turns.length && curHash.indexOf("#/c/" + conv.course + "/apply") === 0) return "conv";
  if (typeof view !== "undefined" && view === "c" && typeof game !== "undefined" && game && !game.over && /^#\/c\/chess\/apply(\/play)?$/.test(curHash)) return "game";
  var p = typeof view !== "undefined" && view === "c" ? curHash.split("/") : [];
  return p[3] === "learn" && p[4] ? p[2] + ":" + p[4] : null;
}
function clockTouch() {
  var now = Date.now();
  if (CLOCK.key && CLOCK.last) CLOCK.s[CLOCK.key] = (CLOCK.s[CLOCK.key] || 0) + Math.min(120, (now - CLOCK.last) / 1000);
  CLOCK.last = now; CLOCK.key = clockKey();
}
["pointerdown", "keydown", "scroll"].forEach(function (e) { window.addEventListener(e, clockTouch, { capture: true, passive: true }); });
document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") { clockTouch(); CLOCK.last = 0; } else CLOCK.last = Date.now(); });
/* a review session over: what it cleared, against the minutes it took, shared out over the tracks it touched */
function rawByCourse(ids) { var by = {}; ids.forEach(function (id) { var c = skInfo(id).course; by[c] = (by[c] || 0) + rawMinutes(id); }); return by; }
function clockSession(S) {
  clockTouch();
  var act = (CLOCK.s.sess || 0) / 60; CLOCK.s.sess = 0;
  /* time between the answers (reading, thinking past the limit) belongs to the day too */
  if (S.course && S.n && act * 60 > S.secs) logDay(S.course, act * 60 - S.secs, 0, 0);
  /* a dictation, a writing session, a timed set or a tactics rush: its length is learned like a review's */
  var ap = S.kind === "rush" ? "rush" : S.kind === "apply" ? S.applyKind : null;
  if (ap && S.cap && S.n >= S.cap * 0.75) { paceLearn(HUB.pace, S.course + ":" + ap, applyBase(S.course, ap) * S.n / S.cap, act, Date.now()); saveSoon(); }
  if (S.kind !== "due" || S.n < 5 || !S.raw) return;
  var left = rawByCourse(srsDueList(S.pool, skills, Date.now())), done = {}, tot = 0;
  Object.keys(S.raw).forEach(function (c) { var d = Math.max(0, S.raw[c] - (left[c] || 0)); if (d) { done[c] = d; tot += d; } });
  Object.keys(done).forEach(function (c) { paceLearn(HUB.pace, c + ":review", done[c], act * done[c] / tot, Date.now()); });
  saveSoon();
}
/* PokerPro keeps its own store, so its reviews are measured from outside: what was due when practice opened, what is left when it closes */
var pokerClock = null;
function clockPoker() {
  clockPokerApply();
  var on = clockKey() === "poker";
  if (on && !pokerClock) { pokerClock = { raw: pokerRead().rawMin }; CLOCK.s.poker = 0; }
  else if (!on && pokerClock) {
    var was = pokerClock.raw, act = (CLOCK.s.poker || 0) / 60; pokerClock = null;
    /* PokerPro saves a moment after the last answer, so read its store once that save is in */
    setTimeout(function () { var done = was - pokerRead().rawMin; if (done > 0.5) { paceLearn(HUB.pace, "poker:review", done, act, Date.now()); saveSoon(); } }, 1500);
  }
}
/* its lessons and its table: a lesson's length is learned when one is passed, and ten minutes at the table is the day's session */
var pokerSeen = null;
function clockPokerApply() {
  var k = clockKey();
  if ((CLOCK.s.pokerplay || 0) >= 600) { CLOCK.s.pokerplay = 0; applyRecord("poker", "play", 1); }
  if (k === "pokerlearn") { if (pokerSeen == null) pokerSeen = pokerRead().lessons; return; }
  if (pokerSeen == null) return;
  setTimeout(function () {
    if (pokerSeen == null) return;
    var d = pokerRead().lessons - pokerSeen, act = (CLOCK.s.pokerlearn || 0) / 60; if (d <= 0) return;   /* not passed yet: the minutes so far are kept for when it is */
    pokerSeen = null; CLOCK.s.pokerlearn = 0; applyRecord("poker", "lesson", 1);
    if (d <= 3) paceLearn(HUB.pace, "poker:lesson", POKER_LESSON_MIN * d, act, Date.now());
    saveSoon();
  }, 1500);
}
function clockLesson(c, L) {
  clockTouch();
  var k = c.id + ":" + L.id, act = CLOCK.s[k] || 0; paceLearn(HUB.pace, c.id + ":lesson", lessonFull(L), act / 60, Date.now());
  if (act > (CLOCK.logged[k] || 0)) logDay(c.id, act - (CLOCK.logged[k] || 0), 0, 0);   /* the answers logged themselves; the reading did not */
  CLOCK.s[k] = 0; CLOCK.logged[k] = 0;
}
/* a conversation or a game is over: the seconds it took, and its length learned (est: minutes expected of this much of it) */
function clockApply(cid, kind, key, est) {
  clockTouch(); var s = CLOCK.s[key] || 0; CLOCK.s[key] = 0;
  if (est) { paceLearn(HUB.pace, cid + ":" + kind, est, s / 60, Date.now()); saveSoon(); }
  return s;
}
/* minutes of an applied session: the course's own figure, then what yours have taken */
var POKER_LESSON_MIN = 18;
function applyBase(cid, kind) { if (kind === "timed") return 25; var a = ((COURSES[cid] || {}).apply || []).filter(function (x) { return x.id === kind; })[0]; return a && a.min || 15; }
function applyTime(cid, kind) { return Math.max(3, Math.round(applyBase(cid, kind) * paceFactor(HUB.pace, cid + ":" + kind))); }
/* the day (key) an applied session of a track was last finished; a lesson in PokerPro is kept the same way */
function appliedOn(cid, key, lesson) { var A = HUB.apply || {}; return Object.keys(A).some(function (k) { return k.indexOf(cid + ":") === 0 && (k === cid + ":lesson") === !!lesson && A[k].last && dayKey(A[k].last) === key; }); }
/* Math 340's flashcards report each card here: seconds on it, and whether it is now right */
var cardAcc = { s: 0, n: 0 };
function hubCardTime(secs, cleared) {
  cardAcc.s += Math.min(180, secs); if (cleared) cardAcc.n++;
  if (cardAcc.n >= 5) { paceLearn(HUB.pace, "math340:card", cardAcc.n * PACE_CARD_MIN, cardAcc.s / 60, Date.now()); cardAcc = { s: 0, n: 0 }; saveSoon(); }
}
function overdueDays(ids) { var now = Date.now(); return ids.reduce(function (a, id) { return Math.max(a, skills[id] && skills[id].due ? (now - skills[id].due) / SRS_DAY : 0); }, 0); }
function nextLesson(c) { return c.lessonList.filter(function (L) { return passable(L) && !passed(c.id, L.id); })[0] || null; }
/* The schedule starts again from the day this version first opens, instead of from the backlog that had built up by December 26, 2026.
   It runs once: with a restart on record it only moves stray old dates (PokerPro saving from another tab) onto that restart.
   Levels, boxes, XP and streaks are not touched. A backlog that builds up later is shown as it is. */
var RESTART_BEFORE = Date.UTC(2026, 11, 27), RESTART_LATE = 7, RESTART_SIT = 25;
function restartSchedule() {
  if (saveHold) return 0;
  var r = hsRestart(HUB.restart), pk = null, now = Date.now();
  try { pk = JSON.parse(STORE.get(POKER_KEYS.course) || "null"); } catch (e) {}
  var psk = pk && pk.skills && typeof pk.skills === "object" ? pk.skills : {};
  if (!r) {
    var d = new Date(now), day = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    var old = function (s) { return s && s.due > 0 && s.due < RESTART_BEFORE && day - s.due >= RESTART_LATE * SRS_DAY; };
    if (!allSkillIds().some(function (id) { return old(skills[id]); }) && !Object.keys(psk).some(function (id) { return old(psk[id]); })) return 0;
    /* one sitting of the backlog a day, over two weeks at most */
    r = { at: now, day: day, days: Math.max(1, Math.min(14, Math.ceil((dueMinutes(dueIds()) + pokerRead().dueMin) / RESTART_SIT))) };
    HUB.restart = r;
    toast("<b>Your schedule starts today.</b> " + (r.days > 1 ? "Old reviews are spread over the next " + r.days + " days." : "Old reviews are due today.") + " Levels, XP and streak are unchanged.", "goal");
  }
  var n = hsApplyRestart(skills, r), p = hsApplyRestart(psk, r);
  if (p) { try { STORE.set(POKER_KEYS.course, JSON.stringify(pk)); } catch (e) {} }
  if (n || p) saveSoon();
  return n + p;
}
/* un-pass a stage's lessons and drop their skills; the stamps in HUB.resets make the reset hold through sync */
function resetStage(c, S) {
  var now = Date.now(), n = 0;
  S.lessons.filter(passable).forEach(function (L) {
    var k = c.id + ":" + L.id;
    if (progress[k]) n++;
    delete progress[k]; HUB.resets["p:" + k] = now;
    lessonSkillIds(c, L).forEach(function (id) { delete skills[id]; HUB.resets["s:" + id] = now; });
  });
  saveSoon();
  return n;
}
function stageDone(c, S) { return S.lessons.filter(function (L) { return passed(c.id, L.id); }).length; }
function lessonDue(c, L) { var now = Date.now(); return lessonSkillIds(c, L).some(function (id) { return skills[id] && now >= skills[id].due; }); }
function courseLessonsPassed(c) { return c.lessonList.filter(function (L) { return passable(L) && passed(c.id, L.id); }).length; }
function courseLessonsTotal(c) { return c.lessonList.filter(passable).length; }

/* ---- the day log: seconds, answers and XP, overall and per course ---- */
function logDay(cid, secs, n, ok) {
  var k = todayKey(), d = plog[k] || (plog[k] = { s: 0, n: 0, ok: 0, x: 0, by: {} });
  d.s += secs; d.n += n; d.ok += ok;
  if (cid) { d.by = d.by || {}; var b = d.by[cid] || (d.by[cid] = { s: 0, n: 0, ok: 0, x: 0 }); b.s += secs; b.n += n; b.ok += ok; if (typeof sess !== "undefined" && sess && sess.kind === "due") b.r = (b.r || 0) + secs; }
  if (typeof cp !== "undefined" && cp && !cp.placement) { var lk = cp.course + ":" + cp.id; CLOCK.logged[lk] = (CLOCK.logged[lk] || 0) + secs; }
  if (typeof sess !== "undefined" && sess) sess.secs += secs;
}
function gmToday() { var k = todayKey(); return plog[k] || (plog[k] = { s: 0, n: 0, ok: 0, x: 0, by: {} }); }
function gmGain(cid, x, why) {
  if (!x) return;
  var d = gmToday(); d.x = (d.x || 0) + x;
  if (cid) { d.by = d.by || {}; var b = d.by[cid] || (d.by[cid] = { s: 0, n: 0, ok: 0, x: 0 }); b.x += x; }
  if (why) toast("<b>+" + x + " XP</b> " + why, "xp");
  gmGoalCheck(); drawGamePill(); saveSoon();
}
function gmAnswer(cid, mode, wasDue, ok, fast, recall, promoted) {
  var d = gmToday(); d.r = d.r || {};
  var due = wasDue && (d.r[mode] || 0) < 6;
  if (due) d.r[mode] = (d.r[mode] || 0) + 1;
  var x = gmAnswerXP({ due: due, ok: ok, fast: fast, recall: recall, promoted: promoted, cramToday: d.c || 0 });
  if (!due) d.c = (d.c || 0) + 1;
  gmGain(cid, x, null);
  return x;
}
function gmGoalCheck() {
  var d = gmToday();
  if (d.g || (d.x || 0) < HUB.gstate.goal) return;
  d.g = true; d.x += GM_XP_GOAL;
  toast("<b>Daily goal hit.</b> +" + GM_XP_GOAL + " XP. " + (gmStreak(plog, Date.now()).days) + "-day streak.", "goal");
  gmCheckTrophies();
}
function hubTotalXP() { return gmTotal(plog); }
/* the style is prefixed: a bare "goal" or "trophy" also names a page element, whose colours the message would take */
function toast(html, cls) {
  var box = $("toasts"), t = el("div", "toast" + (cls ? " t-" + cls : ""), html);
  box.appendChild(t);
  /* a run of trophies must not cover the page, and must not push out a notice such as the schedule restart */
  var extra = box.querySelectorAll(".toast.t-trophy,.toast.t-xp,.toast.t-rank"); for (var i = 0; i < extra.length - 3; i++) extra[i].remove();
  setTimeout(function () { t.classList.add("out"); setTimeout(function () { t.remove(); }, 450); }, cls === "xp" ? 1600 : 4200);
}
function gmRing(frac, size) {
  size = size || 22; var r = (size - 4) / 2, c = 2 * Math.PI * r;
  return '<svg class="gring" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '"><circle class="bg" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '"/><circle class="fg' + (frac >= 1 ? " done" : "") + '" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-dasharray="' + (c * Math.min(1, frac)).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/></svg>';
}
function drawGamePill() {
  var p = $("gPill"); if (!p) return;
  var d = gmToday(), st = gmStreak(plog, Date.now());
  p.innerHTML = gmRing((d.x || 0) / HUB.gstate.goal) + '<span class="gx">' + (d.x || 0) + ' / ' + HUB.gstate.goal + ' XP</span><span class="gs' + (st.todayMet ? " lit" : "") + '">🔥 ' + st.days + '</span>';
  p.title = (d.x || 0) + " of " + HUB.gstate.goal + " XP today · " + st.days + "-day streak" + (st.freezes ? " · " + st.freezes + " freeze" + (st.freezes > 1 ? "s" : "") : "");
}

/* ---- trophies ---- */
function trophySummary() {
  var boxes = allSkillIds().map(function (id) { return skills[id].box; });
  var words = 0;
  COURSE_ORDER.forEach(function (cid) { var c = COURSES[cid]; if (c.kind !== "lang") return; Object.keys(c.words).forEach(function (lid) { c.words[lid].forEach(function (it) { var s = skills[it.id]; if (s && s.box >= 3) words++; }); }); });
  var started = COURSE_ORDER.filter(function (cid) { return courseLessonsPassed(COURSES[cid]) > 0; }).length + (pokerRead().lessons > 0 ? 1 : 0);
  var ch = HUB.chess ? chlSummary(HUB.chess) : null;
  var A = HUB.apply || {};
  var convs = Object.keys(A).filter(function (k) { return /:conv$/.test(k) && A[k].best >= 0.8; }).length;
  return { lessons: Object.keys(progress).length + pokerRead().lessons, coursesStarted: started, bestStreak: gmStreak(plog, Date.now()).best,
    atLeast3: boxes.filter(function (b) { return b >= 3; }).length, atLeast6: boxes.filter(function (b) { return b >= 6; }).length, wordsKnown: words,
    answers: Object.keys(plog).reduce(function (a, k) { return a + (plog[k].n || 0); }, 0), planStreak: HUB.gstate.planStreak || 0,
    chessWins: ch ? ch.wins : 0, chessPuzzle: ch ? ch.puzzle : 0, convs: convs, genesis: passed("he", "bh_gen1") ? 1 : 0, sweeps: HUB.gstate.sweeps || 0, schoolClear: HUB.gstate.schoolClear || 0 };
}
function gmCheckTrophies() {
  var T = sbTrophies(trophySummary()), seen = HUB.gstate.seen || (HUB.gstate.seen = {}), fresh = [];
  T.forEach(function (t) { if (t.got && !seen[t.id]) { seen[t.id] = Date.now(); fresh.push(t); } });
  if (!HUB.gstate.primed) { HUB.gstate.primed = true; saveSoon(); return; }
  fresh.forEach(function (t) { toast('<span class="ttro">🏆</span><b>' + t.name + '</b> ' + t.about, "trophy"); });
  if (fresh.length) saveSoon();
}

/* ---- speech: can this device speak and listen in a language? ---- */
var SPEECH = { voices: [], ready: false };
function speechInit() {
  if (!("speechSynthesis" in window)) return;
  var load = function () { SPEECH.voices = speechSynthesis.getVoices() || []; SPEECH.ready = true; };
  load(); if (speechSynthesis.onvoiceschanged !== undefined) speechSynthesis.onvoiceschanged = load;
}
function voiceFor(code) {
  var lang = code.split("-")[0];
  var exact = SPEECH.voices.filter(function (v) { return v.lang && v.lang.toLowerCase().replace("_", "-") === code.toLowerCase(); });
  var any = SPEECH.voices.filter(function (v) { return v.lang && v.lang.toLowerCase().indexOf(lang) === 0; });
  var list = exact.length ? exact : any;
  list.sort(function (a, b) { return (b.localService ? 1 : 0) - (a.localService ? 1 : 0); });
  return list[0] || null;
}
function capsFor(lang) {
  var code = (LG_LANG[lang] || {}).code || "en-US";
  return { tts: !!voiceFor(code), asr: !!(window.SpeechRecognition || window.webkitSpeechRecognition) && navigator.onLine !== false };
}
function speak(text, code, rate) {
  if (!("speechSynthesis" in window)) return false;
  try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(lgStrip(text)); var v = voiceFor(code); if (v) u.voice = v; u.lang = code; u.rate = rate || 0.9; speechSynthesis.speak(u); return !!v; } catch (e) { return false; }
}
function listen(code, onResult, onErr) {
  var R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R) { onErr("no recognition"); return null; }
  try {
    var r = new R(); r.lang = code; r.interimResults = false; r.maxAlternatives = 3;
    r.onresult = function (e) { var alts = []; for (var i = 0; i < e.results[0].length; i++) alts.push(e.results[0][i].transcript); onResult(alts); };
    r.onerror = function (e) { onErr(e.error || "error"); }; r.onend = function () {};
    r.start(); return r;
  } catch (e) { onErr("error"); return null; }
}

/* ---- PokerPro's saved progress, read from the same browser storage ---- */
var POKER_TOTAL_LESSONS = 42;
function pokerRead() {
  var out = { has: false, lessons: 0, due: 0, dueMin: 0, rawMin: 0, overdue: 0, skills: 0, auto: 0, xp: 0, minutesToday: 0, level: null, streak: 0, hands: 0, quality: null, nextTitle: "", plog: {} };
  try {
    var raw = STORE.get(POKER_KEYS.course); if (!raw) return out;
    var st = JSON.parse(raw); out.has = true;
    out.lessons = Object.keys(st.progress || {}).length;
    var sk = st.skills || {}, now = Date.now(), ids = Object.keys(sk);
    out.skills = ids.length;
    var due = ids.filter(function (id) { return now >= (sk[id].due || 0); });
    out.due = due.length;
    out.rawMin = due.reduce(function (a, id) { var s = sk[id]; return a + paceSkill(s, 15, id.indexOf("rule:") === 0 ? "rule" : "drill"); }, 0);
    out.dueMin = out.rawMin * paceFactor(HUB.pace, "poker:review");
    out.overdue = due.reduce(function (a, id) { return Math.max(a, sk[id].due ? (now - sk[id].due) / SRS_DAY : 0); }, 0);
    out.auto = ids.filter(function (id) { return sk[id].box >= 6; }).length;
    out.plog = st.plog || {};
    out.xp = gmTotal(out.plog);
    var tk = out.plog[todayKey()]; out.minutesToday = tk ? tk.s / 60 : 0;
    out.streak = gmStreak(out.plog, now).days;
    var sim = STORE.get(POKER_KEYS.sim);
    if (sim) { var S = JSON.parse(sim); if (S.level) { var L = lvSummary(S.level); out.level = L; } if (S.career) { out.hands = S.career.hands || 0; out.quality = S.career.decisions ? S.career.quality : null; } }
  } catch (e) {}
  return out;
}
function pokerRaw() {
  var out = {};
  try { out.course = JSON.parse(STORE.get(POKER_KEYS.course) || "null"); } catch (e) { out.course = null; }
  try { out.game = JSON.parse(STORE.get(POKER_KEYS.game) || "null"); } catch (e) { out.game = null; }
  try { out.sim = JSON.parse(STORE.get(POKER_KEYS.sim) || "null"); } catch (e) { out.sim = null; }
  return out;
}

/* ---- Math 340 and any other school course ---- */
function schoolRead(course) {
  if (course.native) return nativeRead(course);
  var units = (course.id === "math340" && typeof MATH340 !== "undefined") ? MATH340.units : null;
  var R = schRead(course, STORE.get(course.storeKey), Date.now(), units);
  if (course.id === "math340" && typeof MATH340 !== "undefined") { course.keyDates = MATH340.keyDates; course.termStart = MATH340.course.termStart; }
  return R;
}

/* ---- the level of each track, in one shape: { name, about, index, count, score, toNext, detail } ---- */
function courseLevel(cid) {
  var c = COURSES[cid];
  if (cid === "poker") {
    var P = pokerRead(), lv = P.level;
    if (lv && lv.placed) return { name: lv.level.name, about: lv.level.about, index: lv.level.index, count: LV_LEVELS.length, score: lv.rating, toNext: lv.level.toNext, detail: [["Rating at the table", Math.round(lv.rating)], ["Decisions rated", lv.n], ["Lessons passed", P.lessons + " of " + POKER_TOTAL_LESSONS], ["Skills automatic", P.auto]] };
    return { name: P.lessons ? "Not yet placed" : "Beginner", about: P.lessons ? (lv ? lv.left : 20) + " more graded decisions at the table place you." : "Start with the first lesson, or take PokerPro's placement test.", index: 0, count: LV_LEVELS.length, score: 0, toNext: 0, detail: [["Lessons passed", P.lessons + " of " + POKER_TOTAL_LESSONS]] };
  }
  if (c.kind === "school") return mathLevel(c);
  if (c.kind === "quant") { var Q = qtLevel(HUB.quant); Q.detail = Q.detail.concat([["Lessons passed", courseLessonsPassed(c) + " of " + courseLessonsTotal(c)]]); return Q; }
  if (c.kind === "cert") return nfLevel(HUB.s63, courseLessonsPassed(c), courseLessonsTotal(c));
  if (c.kind === "lang") return langLevel(c, { skills: skills, progress: progress, plog: plog, applyScores: applyScores(cid), hours: loggedHours(cid) });
  if (c.kind === "chess") {
    var S = HUB.chess ? chlSummary(HUB.chess) : null, lessons = courseLessonsPassed(c);
    if (S && S.placed) return { name: S.level.name, about: S.level.about, index: S.level.index, count: CHL_LEVELS.length, score: S.rating, toNext: S.level.toNext, detail: [["Move quality (last 100)", Math.round(S.rating)], ["Average centipawn loss", S.acpl != null ? Math.round(S.acpl) : "–"], ["Tactics rating", S.puzzle + " over " + S.puzzles + " puzzles"], ["Games", S.games + ", " + S.wins + " won"], ["Highest level beaten", S.bestLevelBeaten || "–"], ["Lessons passed", lessons + " of " + courseLessonsTotal(c)]] };
    return { name: "Not yet placed", about: (S ? S.left : 20) + " more graded moves against the engine place you. The tactics rating starts at 1000.", index: 0, count: CHL_LEVELS.length, score: 0, toNext: 0, detail: [["Tactics rating", (S ? S.puzzle : 1000) + " over " + (S ? S.puzzles : 0) + " puzzles"], ["Lessons passed", lessons + " of " + courseLessonsTotal(c)]] };
  }
  return { name: "–", about: "", index: 0, count: 1, score: 0, toNext: 0, detail: [] };
}
function applyScores(cid) {
  var A = HUB.apply || {}, out = {};
  ["conv", "read", "listen", "write"].forEach(function (k) { var x = A[cid + ":" + k]; out[k] = x && x.n ? x.sum / x.n : null; });
  return out;
}
function applyRecord(cid, kind, score, extra) {
  var A = HUB.apply || (HUB.apply = {}), k = cid + ":" + kind, x = A[k] || (A[k] = { n: 0, sum: 0, best: 0, last: 0, done: {} });
  x.n++; x.sum += score; x.best = Math.max(x.best, score); x.last = Date.now();
  if (extra && extra.id) x.done[extra.id] = Math.max(x.done[extra.id] || 0, score);
  saveSoon();
}
function loggedHours(cid) { return (HUB.logs || []).filter(function (l) { return l.c === cid; }).reduce(function (a, l) { return a + (l.min || 0); }, 0) / 60; }

/* lessons passed on a day. A placement test passes a whole stage in one moment: that is not a day's new material */
function learnedOn(c, key) {
  var at = {}; c.lessonList.forEach(function (L) { var t = progress[c.id + ":" + L.id]; if (t > 1 && dayKey(t) === key) at[t] = (at[t] || 0) + 1; });
  return Object.keys(at).filter(function (t) { return at[t] === 1; }).length;
}
/* ---- what every track needs today, for the planner ---- */
function buildDemand() {
  projectWorked(); gradesNeed();
  var D = {}, now = Date.now(), key = todayKey(), by = (plog[key] || {}).by || {};
  hubSkills().forEach(function (cid) {
    if (cid === "s63" && HUB.s63.set.passed) return;   /* passed: nothing more to plan */
    var c = COURSES[cid], due = dueIds(cid), nx = nextLesson(c), lv = courseLevel(cid);
    var ap = c.apply && c.apply[0];
    D[cid] = { name: c.name, due: due.length, dueMin: dueMinutes(due), overdue: overdueDays(due), level: lv.index,
      lesson: nx ? { id: nx.id, title: nx.title, full: lessonTime(nx), href: "#/c/" + cid + "/learn/" + nx.id } : null,
      drill: { href: "#/c/" + cid + "/practice", label: "Practice" },
      apply: ap ? { href: "#/c/" + cid + "/apply", label: c.name + ": " + ap.label, min: applyTime(cid, ap.id) } : null,
      reviewed: ((by[cid] || {}).r || 0) / 60, applied: appliedOn(cid, key), learned: learnedOn(c, key) };
  });
  var P = pokerRead();
  D.poker = { name: "Poker", due: P.due, dueMin: P.dueMin, overdue: P.overdue, level: P.level && P.level.placed ? P.level.level.index : 0,
    lesson: P.lessons < POKER_TOTAL_LESSONS ? { id: "next", title: "Next poker lesson", full: Math.round(POKER_LESSON_MIN * paceFactor(HUB.pace, "poker:lesson")), href: "#/poker/learn" } : null,
    drill: { href: "#/poker/practice/review", label: "Reviews" }, apply: { href: "#/poker/play", label: "Poker: play graded hands", min: 15 },
    reviewed: P.minutesToday, mixed: true, applied: appliedOn("poker", key), learned: appliedOn("poker", key, true) ? 1 : 0 };
  if (typeof PM !== "undefined" && PM) D.polymath = pmDemand(key);
  schOrder(now).forEach(function (sc) {
    var R = schQuota(sc, schoolRead(sc), now), dm = schDemand(sc, R, now);
    D["school:" + sc.id] = { name: sc.code, school: true, due: R.due + R.misses, dueMin: dm.items.filter(function (i) { return i.kind === "review"; }).reduce(function (a, i) { return a + i.min; }, 0), overdue: 0, level: 0, lesson: null, drill: { href: schLink(sc, "practice"), label: "Practice" }, apply: null, items: dm.items, meta: dm };
  });
  return D;
}
/* school items as plan blocks. sat: minutes of today's review sitting already done */
function schoolBlocks(k, name, items, sat, examDone, native) {
  return items.map(function (it) {
    var b = { skill: k, kind: it.kind, min: it.min, label: name + ": " + it.label, href: it.href, why: it.why, id: it.id, school: true };
    if (it.soft) { b.soft = true; if (extraTicked(k)) b.done = b.marked = true; }
    if (it.kind === "review" && it.total) {   /* one sitting a day, counting what is already done of it */
      var one = native ? schSit() : PL_SIT; if (sat && one - sat < 8) { b.done = true; b.min = sat; } else b.min = Math.max(3, Math.min(one - sat, it.total));
      b.total = it.total;
    }
    if (it.kind === "apply" && examDone && (!native || it.id === "timed")) b.done = true;
    return b;
  });
}
/* assignments and exams from the imported calendars: one day's share of their work, reserved on top of the skills' budget (which already shrank for it) */
function assignBlocks(S, dk, today) {
  return plDueWork(S, dk, today).map(function (d) {
    return { skill: "due:" + d.id, kind: "assignment", min: d.min, label: d.n.replace(/\s*[-–:(]?\s*(is )?due\)?$/i, "") + " · " + dueWhen(d, today), href: "#/calendar/forecast", school: true,
      why: (d.type === "exam" || d.type === "quiz" ? "Study for it: " : "Work on it: ") + "about " + plHours(d.est) + " in all" + (d.done ? ", " + plHours(Math.round(d.done)) + " done, the rest" : ",") + " spread over " + plural(d.left, "day") + (d.left > 1 ? " left" : "") + " by how much free time each has. Mark it finished in Calendar › Forecast." };
  });
}
/* a project's session for the day. Ticking it adds its minutes to the week's hours */
function projectBlocks(S, dk, today) {
  return plProjectWork(S, dk, today).map(function (p) {
    if (p.id === "s63") { var nx = nfNext(HUB.s63, nfRows(), dk); return { skill: "project:s63", kind: "project", id: "session", min: p.min, label: "Series 63: " + nx.label, href: "#/c/s63/exam", school: true, why: nx.why + " " + plHours(p.goal) + " this week" + (p.done ? ", " + plHours(p.done) + " done" : "") + "." }; }
    return { skill: "project:" + p.id, kind: "project", id: "session", min: p.min, label: p.n + ": work session", href: "#/school", school: true,
      why: plHours(p.goal) + " this week" + (p.done ? ", " + plHours(p.done) + " done so far" : "") + ". Mark it done to add it to the week." };
  });
}
/* minutes ticked per project and per deadline, by day, for the planner */
function projectWorked() {
  var L = HUB.gstate.planLog || {}, out = {}, due = {};
  Object.keys(L).forEach(function (k) { var t = (L[k] || {}).t || {}; Object.keys(t).forEach(function (f) { var x = t[f]; if (!x || !x.s) return; if (x.s.indexOf("due:") === 0) { var u = due[x.s.slice(4)] || (due[x.s.slice(4)] = {}); u[k] = (u[k] || 0) + (+x.m || 0); } else if (x.s.indexOf("project:") === 0) { var id = x.s.slice(8), o = out[id] || (out[id] = {}); o[k] = (o[k] || 0) + (+x.m || 0); } }); });
  var log = nfLogged(HUB.s63); if (Object.keys(log).length) { out.s63 = out.s63 || {}; Object.keys(log).forEach(function (k) { out.s63[k] = (out.s63[k] || 0) + log[k]; }); }
  plWorked = out; plDueWorked = due;
  var x = nfPlan(HUB.s63, out.s63, todayKey()).project; plExtra.length = 0; if (x && HUB.plan.priority.s63 !== 0) plExtra.push(x);   /* paused in the settings: its hours too */
}
/* today's plan: school blocks come first and are built from the course's own list, not the generic rule. Everything is what is
   left of the day from now, and a block that is finished shows as done. The week (sb/week.js) may ask for pages ahead */
function planBuild(now, D, ahead, aheadFor, whole, fits) {   /* whole: the day from its start, whatever the time */
  var S = HUB.plan, d = new Date(now), key = dayKey(now), by = (plog[key] || {}).by || {};
  var done = {}; Object.keys(by).forEach(function (c) { done[c] = by[c].s / 60; });
  done.poker = pokerRead().minutesToday;
  if (D.polymath) { done.polymath = D.polymath.minutes; if (D.polymath.read) { D.polymath.read.ahead = ahead || 0; D.polymath.read.aheadFor = aheadFor; } }
  /* minutes given to school courses today come out of the same budget */
  var spent = 0, general = {}, school = [];
  Object.keys(D).forEach(function (k) {
    if (!D[k].school) { general[k] = D[k]; return; }
    var sc = SCHOOL_COURSES.filter(function (x) { return "school:" + x.id === k; })[0], R = schoolRead(sc), mins = R.native ? R.minutes : (R.today || 0) * schCardMin(), sat = Math.round(R.native ? ((by[sc.native] || {}).r || 0) / 60 : mins);
    spent += mins; done[k] = mins; if (R.native) delete done[sc.native];
    var pr = S.priority[k] == null ? 4 : S.priority[k]; if (!pr) return;
    school = school.concat(schoolBlocks(k, D[k].name, D[k].items, sat, R.lastExam && dayKey(R.lastExam.at) === key, R.native));
  });
  var marks = (HUB.gstate.planDone && HUB.gstate.planDone[key]) || {};
  var plan = plPlan(S, d.getDay(), general, done, key, { fixed: assignBlocks(S, key, key).concat(projectBlocks(S, key, key), school, stepBlocks(key, key)), spent: spent, fits: fits, from: whole ? 0 : d.getHours() * 60 + d.getMinutes(), marked: function (b) { return !!marks[planMarkKey(b)]; } });
  plan.demand = D; plan.done = done;
  plan.blocks.forEach(function (b, i) { b.i = i; });
  return plan;
}
function planToday(now) { return weekPlan(now).rows[0].plan; }
/* the plan in one line: what is done, what is left with its breaks, and when that ends */
function planLine(plan) {
  var n = plan.blocks.filter(function (b) { return !b.deferred && !b.done; }).length;
  return (plan.doneTotal >= 1 ? fmtMin(plan.doneTotal) + " done · " : "") + (n ? fmtMin(plan.todo) + " left" + (plan.ends != null ? ", finished by " + plFmt(plan.ends) : "") : "nothing left");
}
/* "due today 11:59pm", "due tomorrow", "due Fri 2pm" */
function dueWhen(d, today) {
  var days = Math.round((plKeyDate(d.key) - plKeyDate(today)) / SRS_DAY), when = days <= 0 ? "today" : days === 1 ? "tomorrow" : days < 7 ? PL_DAYS[plKeyDate(d.key).getDay()] : plKeyDate(d.key).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  var t = d.ad ? "" : " " + plFmt(d.due != null ? d.due : d.min);
  return "due " + when + t;
}
/* a school course can have several lessons in one day, each marked on its own */
function planMarkKey(b) { return b.skill + ":" + b.kind + (b.again ? ":again" : "") + (b.school && b.id ? ":" + b.id : ""); }
function planMark(b) {
  if (b.kind === "step") { lifeStepTick(b.id); return; }   /* a goal's step keeps its own tick */
  if (b.soft) { extraTick(b.skill, !b.done); return; }   /* that a course gets extra practice says something about its grade, so its tick stays with the grades */
  var key = todayKey(), PD = HUB.gstate.planDone || (HUB.gstate.planDone = {}), m = PD[key] || (PD[key] = {});
  m[planMarkKey(b)] = !m[planMarkKey(b)];
  var L = (HUB.gstate.planLog || {})[key];   /* a block ticked by hand counts as its minutes done */
  if (L && (b.kind === "project" || b.kind === "assignment" || !plOutside(b))) { L.t = L.t || {}; if (m[planMarkKey(b)]) L.t[planMarkKey(b)] = { s: b.skill, m: b.min, k: didKind(b.skill, b.kind), w: Math.round((didLogged(key)[b.skill + "|" + didKind(b.skill, b.kind)] || 0) * 10) / 10 }; else delete L.t[planMarkKey(b)]; }
  Object.keys(PD).forEach(function (k) { if (k < dayKey(Date.now() - 7 * SRS_DAY)) delete PD[k]; });
  saveSoon();
}
function planRemember(plan) {
  var key = todayKey();
  if (HUB.gstate.planLast !== key) { HUB.gstate.planLast = key; plNote(HUB.plan, key, plan.blocks.filter(function (b) { return !b.deferred; })); saveSoon(); }
}
