/* linked calendars: the link, the fetched file, its place beside the imports, what changed (sb/feeds.js), and the connector's route (news/src/calendar.js) */
process.env.TZ = "America/Chicago";
const F = require("../sb/feeds.js"), I = require("../sb/ics.js"), P = require("../sb/planner.js"), L = require("../sb/life.js");
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log("  FAIL " + m); } }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ": " + JSON.stringify(a) + " is not " + JSON.stringify(b));
const cal = (name, ev) => "BEGIN:VCALENDAR\r\n" + (name ? "X-WR-CALNAME:" + name + "\r\n" : "") + ev.map(e => "BEGIN:VEVENT\r\n" + e.join("\r\n") + "\r\nEND:VEVENT\r\n").join("") + "END:VCALENDAR\r\n", T = "2027-01-05";
const at = (text, key) => I.icsBusy([{ name: "x", k: "other", on: true, ev: F.feedParse(text, T).ev }], key).map(b => b.n + " " + P.plFmt24(b.f));

/* links */
eq(["webcal://p1-caldav.icloud.com/published/2/abc", " https://outlook.office365.com/owa/calendar/a@b.edu/c/calendar.html ", "http://x.com/a.ics", "javascript:alert(1)", "https://u:p@x.com/a.ics", "hello", ""].map(F.feedLink),
  ["https://p1-caldav.icloud.com/published/2/abc", "https://outlook.office365.com/owa/calendar/a@b.edu/c/calendar.ics", "", "", "", "", ""], "only https links, and Outlook's page link becomes the file's");
eq(["https://p1-caldav.icloud.com/x", "https://outlook.live.com/x", "https://lawrence.instructure.com/x", "https://eviloutlook.example/icloud.com"].map(F.feedHost).slice(0, 3), ["iCloud", "Outlook", "Canvas"], "a link is named by its service");

/* the file */
const pr = (h, key) => ["UID:pr", "SUMMARY:Practice", "DTSTART;TZID=Central Standard Time:" + (key || "20270106") + "T" + h + "0000", "DURATION:PT2H"];
eq([F.feedParse("<html></html>", T), F.feedParse(cal("A", [pr("16")]).slice(0, -20), T)], [null, null], "a page, or a file cut short, is no calendar");
eq([F.feedParse(cal("", []), T), F.feedParse(cal("Team", [pr("16")]), T).name], [{ name: "", ev: [] }, "Team"], "an empty calendar is one");
eq(F.feedParse(cal("A", [pr("16", "20261230"), pr("16", "20261220"), pr("16", "20290101")]), T).ev.map(e => e.key), ["2026-12-30"], "last week stays, long ago and far ahead go");
/* zones: Outlook's Windows names, and events written somewhere else */
eq(at(cal("", [pr("16")]), "2027-01-06"), ["Practice 16:00"], "Central time by its Windows name");
eq(at(cal("", [["SUMMARY:Call", "DTSTART;TZID=Eastern Standard Time:20270106T160000", "DURATION:PT1H"], ["SUMMARY:Utc", "DTSTART;TZID=UTC:20270107T030000", "DURATION:PT1H"], ["SUMMARY:Odd", "DTSTART;TZID=Made Up:20270106T090000", "DURATION:PT1H"]]), "2027-01-06"), ["Odd 09:00", "Call 15:00", "Utc 21:00"], "other zones become local time, an unknown one is taken as local");
const wk = cal("", [["UID:w", "SUMMARY:Lift", "DTSTART;TZID=UTC:20270107T010000", "DURATION:PT1H", "RRULE:FREQ=WEEKLY;BYDAY=TH", "EXDATE;TZID=UTC:20270114T010000"]]);
eq(["2027-01-06", "2027-01-07", "2027-01-13", "2027-01-20"].map(k => at(wk, k).length), [1, 0, 0, 1], "a weekly event that falls on the day before here repeats on that day");
eq(at(cal("", [["SUMMARY:Summer", "DTSTART;TZID=Eastern Standard Time:20270706T160000", "DURATION:PT1H"]]), "2027-07-06"), ["Summer 15:00"], "and in summer time");

/* Canvas: an assignment is a deadline whatever it is called; the course's own events are not */
const cv = F.feedParse(cal("Evan Calendar (Canvas)", [["UID:event-assignment-77", "SUMMARY:Chapter 4 response [ECON 300]", "DTSTART;VALUE=DATE;VALUE=DATE:20270108"], ["UID:event-assignment-78", "SUMMARY:Reflection [ECON 300]", "DTSTART:20270109T030000Z", "DTEND:20270109T030000Z"], ["UID:event-calendar-event-9", "SUMMARY:Guest lecture [ECON 300]", "DTSTART:20270108T160000Z", "DTEND:20270108T170000Z"]]), T);
const cj = F.feedJoin([], [{ id: "c", name: cv.name, ev: cv.ev, at: 1 }]).cals;
eq(I.icsDeadlines(cj, T, 14).map(d => [d.id, d.type]), [["event-assignment-78@2027-01-08", "homework"], ["event-assignment-77@2027-01-08", "homework"]], "Canvas assignments"); eq(I.icsBusy(cj, "2027-01-08").map(b => b.n), ["Guest lecture [ECON 300]"], "and only the lecture is busy time");

/* beside the imports */
const imp = [{ name: "team", k: "hockey", on: true, at: 1, ev: [] }, { name: "Export", k: "class", on: true, at: 1, ev: [{ n: "a", uid: "u1", key: T, min: 540, dur: 60 }, { n: "b", uid: "zz", key: T, min: 600, dur: 60 }] }, { name: "Work", k: "work", on: true, at: 1, ev: [{ n: "c", uid: "q", key: T, min: 0, dur: 60 }] }], keep = JSON.stringify(imp);
let J = F.feedJoin(imp, [{ id: "f1", name: "Team", on: true, at: 5, ev: [] }, { id: "f2", name: "Uni", on: false, at: 5, ev: [{ n: "a", uid: "u1", key: T, min: 540, dur: 60 }] }]);
eq(J.cals.map(c => [c.name, c.k, c.on]), [["Team", "hockey", true], ["Uni", "class", false], ["Work", "work", true]], "imports of a linked calendar step aside and lend their kind"); eq(J.twin, { 0: "Team", 1: "Uni" }, "and are named"); ok(JSON.stringify(imp) === keep, "nothing stored is changed");
eq(F.feedJoin(imp, []).cals.length, 3, "without links the imports stand");
eq(F.feedJoin([], [{ name: "S", ev: [], k: "due" }]).cals[0].k, "due", "a picked kind wins");
const S = P.plDefault(); S.cals = [imp[2]]; eq(P.plCals(S), [imp[2]], "the planner alone sees the imports");

/* what changed */
const C = (ev, k) => ({ name: "x", k: k || "other", ev: F.feedParse(cal("", ev), T).ev }), due = d => ["UID:e", "SUMMARY:Essay due", "DTSTART;VALUE=DATE:" + d];
eq(F.feedChanges(C([pr("16")]), C([pr("18")]), T, 14), [{ t: "moved", n: "Practice", key: "2027-01-06", f: 1080, was: { key: "2027-01-06", f: 960 } }], "a moved practice");
eq(F.feedChanges(C([pr("16")]), C([due("20270108")]), T, 14).map(c => [c.t, c.n, c.key, c.f]), [["gone", "Practice", "2027-01-06", 960], ["new", "Essay due", "2027-01-08", -1]], "one off, one new");
eq(F.feedChanges(C([due("20270108")], "due"), C([due("20270110")], "due"), T, 14).map(c => [c.t, c.was.key, c.key]), [["moved", "2027-01-08", "2027-01-10"]], "a deadline in a Deadlines calendar");
eq([F.feedChanges(C([pr("16")]), C([pr("16")]), T, 14), F.feedChanges(C([]), C([pr("16", "20270301")]), T, 14)], [[], []], "no change, or one far off, says nothing");
eq(F.feedMoves(C([due("20270108"), pr("16")]), C([due("20270110"), pr("18")])), [["e@2027-01-08", "e@2027-01-10"]], "a moved deadline keeps its record");
ok(I.icsDeadlines([C([due("20270110")])], T, 14)[0].id === "e@2027-01-10", "under the name the planner uses");

/* the links in the goals store: saved copies from before have none, a removal beats an older link */
eq(L.lfNorm({ v: 1, goals: {} }).feeds, {}, "a store from before links");
const a = L.lfNorm({ feeds: { f: { id: "f", url: "https://x.y/z", at: 1 } } }), b = L.lfNorm({ feeds: { f: { id: "f", url: "", del: true, at: 2 } } });
ok(L.lfMerge(a, b).feeds.f.del && L.lfMerge(b, a).feeds.f.del && !L.lfMerge(a, b).feeds.f.url, "removed on one device, removed on all");

(async () => {
  const W = await import("../news/src/calendar.js"), N = await import("../news/src/index.js"), text = cal("A", [pr("16")]);
  eq(["webcal://a.com/x", "http://a.com", "https://localhost/x", "https://127.0.0.1/x", "https://2130706433/x", "https://[::1]/x", "https://a.internal/x", "https://a.com:8443/x", "https://u:p@a.com/", "ftp://a.com", "x"].map(u => !!W.calendarUrl(u)), [true].concat(Array(10).fill(false)), "public https hosts only");
  const res = (b, s, h) => new Response(b, { status: s || 200, headers: h || {} }), run = async (link, f) => { const r = await W.calendarText(link, f); return r.error || "text"; };
  eq(await run("https://a.com/x", async () => res(text)), "text", "a calendar"); eq(await run("https://a.com/x", async () => res("<html>")), "notcal", "a page"); eq(await run("https://a.com/x", async () => res("", 404)), "refused", "a link turned off"); eq(await run("https://a.com/x", async () => res("", 500)), "sources", "a server in trouble"); eq(await run("https://a.com/x", async () => { throw new Error("down"); }), "sources", "no answer"); eq(await run("https://a.com/x", async () => res("BEGIN:VCALENDAR" + "x".repeat(5.3e6))), "big", "too big");
  eq(await run("https://a.com/x", async u => /a\.com/.test(u) ? res(null, 302, { location: "https://b.com/y" }) : res(text)), "text", "a redirect is followed"); let seen = []; eq(await run("https://a.com/x", async u => { seen.push(u); return res(null, 302, { location: "http://169.254.169.254/" }); }), "link", "but not into a network"); eq(seen.length, 1, "which is never asked"); eq(await run("https://a.com/x", async () => res(null, 302, { location: "/x" })), "sources", "nor for ever");
  /* the door */
  const real = globalThis.fetch, KEY = "k".repeat(32), mem = {}, asked = []; globalThis.fetch = async u => { asked.push(String(u)); return res(text); };
  const store = new N.Store({ storage: { get: async k => mem[k], put: async o => { Object.assign(mem, o); } } }, { APP_URL: "https://izenstae.github.io/SkillBuilder/", APP_KEY: KEY }), ask = (k, body, m) => store.fetch(new Request("https://x.workers.dev/calendar", { method: m || "POST", body, headers: { authorization: "Bearer " + k } }));
  eq([(await ask("wrong", "https://a.com/x")).status, asked.length], [401, 0], "no key, no fetch"); eq((await ask(KEY, undefined, "GET")).status, 404, "a link never goes in an address");
  const r = await ask(KEY, "webcal://a.com/x"); eq([r.status, r.headers.get("access-control-allow-origin"), /^text\/plain/.test(r.headers.get("content-type")), await r.text() === text], [200, "https://izenstae.github.io", true, true], "with it, the file"); eq([asked, Object.keys(mem)], [["https://a.com/x"], []], "and nothing is kept");
  eq((await ask(KEY, "file:///etc/passwd")).status, 400, "a bad link"); globalThis.fetch = real;
  console.log("sb_feeds: " + n + " checks, " + fails + " failed"); process.exit(fails ? 1 : 0);
})().catch(e => { console.log("FAIL", e); process.exit(1); });
