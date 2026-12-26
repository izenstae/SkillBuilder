/* ============================================================
   FEEDS: calendars linked by their .ics address
   A link is a secret: whoever has it can read the calendar. So the
   links live with the goals and tasks (sb/life.js, part "feeds"),
   which leave a device only locked with the passphrase. The events
   stay in the browser that fetched them (sb/ui/44_feeds.js).
   Here: checking a link, turning a fetched file into one calendar,
   setting it beside the imported ones, and what changed.
   Pure functions, over sb/ics.js.
   ============================================================ */
var fdIcs = typeof icsParse === "function" ? { parse: icsParse, busy: icsBusy, due: icsDeadlines, add: icsAddDays, guess: icsGuessKind } :
  (function (I) { return { parse: I.icsParse, busy: I.icsBusy, due: I.icsDeadlines, add: I.icsAddDays, guess: I.icsGuessKind }; })(require("./ics.js"));
var FEED_BACK = 7, FEED_AHEAD = 300;   /* days kept each way. The file is read again all the time, so the far future can wait */

/* a pasted link as an https address, or "". Outlook gives two links, and the page's becomes the file's */
function feedLink(s) {
  var u; try { u = new URL(String(s || "").trim().replace(/^webcals?:/i, "https:")); } catch (e) { return ""; }
  if (u.protocol !== "https:" || u.username || u.password || u.hostname.indexOf(".") < 0) return "";
  if (/(^|\.)outlook\.|(^|\.)office(365)?\.com$/i.test(u.hostname)) u.pathname = u.pathname.replace(/\/calendar\.html$/i, "/calendar.ics");
  u.hash = ""; return u.href;
}
/* the service behind a link, to tell links apart without showing them */
function feedHost(url) {
  var h = ""; try { h = new URL(url).hostname; } catch (e) {}
  return /(^|\.)icloud\.com$/.test(h) ? "iCloud" : /outlook|office/.test(h) ? "Outlook" : /(^|\.)google\.com$/.test(h) ? "Google" : /instructure\.com$/.test(h) ? "Canvas" : h;
}
/* a fetched file as one calendar { name, ev }, or null when it is not whole: a cut-off answer must not empty the week */
function feedParse(text, today) {
  if (!/^\s*BEGIN:VCALENDAR/i.test(text) || !/END:VCALENDAR\s*$/i.test(text)) return null;
  var P = fdIcs.parse(text, "", fdIcs.add(today, -FEED_BACK)), far = fdIcs.add(today, FEED_AHEAD), ev = [];
  P.forEach(function (c) { c.ev.forEach(function (e) { if (e.key <= far || e.rid) ev.push(e); }); });
  return { name: (P[0] && P[0].name !== "Calendar" ? P[0].name : "").slice(0, 80), ev: ev };
}
/* the calendars the planner sees. An imported copy of a linked calendar steps aside, by name or by sharing half its events, and
   comes back if the link is removed. The link takes over its kind until one is picked. linked: [{ name, k, on, at, ev, id }] */
function feedJoin(stored, linked) {
  var twin = {}, out = linked.map(function (l) {
    var ids = {}, k = l.k; l.ev.forEach(function (e) { if (e.uid) ids[e.uid] = 1; });
    stored.forEach(function (c, i) {
      var u = {}, n = 0, hit = 0; (c.ev || []).forEach(function (e) { if (e.uid && !u[e.uid]) { u[e.uid] = 1; n++; if (ids[e.uid]) hit++; } });
      if (String(c.name).trim().toLowerCase() !== l.name.trim().toLowerCase() && !(hit && hit * 2 >= n)) return;
      twin[i] = l.name; k = k || c.k;
    });
    return { name: l.name, k: k || fdIcs.guess(l.name), on: l.on !== false, at: l.at, ev: l.ev, feed: l.id };
  });
  return { cals: out.concat(stored.filter(function (c, i) { return !twin[i]; })), twin: twin };
}
/* what moved between two copies, over the next `days` days: [{ t: "new" | "gone" | "moved", n, key, f, was: { key, f } }] */
function feedChanges(was, now, from, days) {
  var list = function (cal) {
    var o = []; for (var i = 0, k = from; i < days; i++, k = fdIcs.add(k, 1)) fdIcs.busy([cal], k).forEach(function (b) { if (b.f || b.t < 1440) o.push({ n: b.n, key: k, f: b.f, t: b.t }); });
    var has = {}; o.forEach(function (x) { has[x.n + "|" + x.key] = 1; });
    /* deadlines take no time, so they are not in the busy list */
    fdIcs.due([cal], from, days).forEach(function (d) { if (!has[d.n + "|" + d.key]) o.push({ n: d.n, key: d.key, f: d.ad ? -1 : d.min, t: -1 }); }); return o;
  };
  var sig = function (x) { return [x.n, x.key, x.f, x.t].join("|"); }, a = list(was), b = list(now), A = {}, B = {}, out = [];
  a.forEach(function (x) { A[sig(x)] = 1; }); b.forEach(function (x) { B[sig(x)] = 1; });
  var gone = a.filter(function (x) { return !B[sig(x)]; }), fresh = b.filter(function (x) { return !A[sig(x)]; });
  fresh.forEach(function (x) {
    /* the same name gone from the nearest day is where it moved from */
    var at = -1, best = 1e9; gone.forEach(function (g, i) { var d = Math.abs((Date.parse(g.key) - Date.parse(x.key)) / 6e4 + g.f - x.f); if (g.n === x.n && d < best) { best = d; at = i; } });
    if (at < 0) { out.push({ t: "new", n: x.n, key: x.key, f: x.f }); return; }
    var g = gone.splice(at, 1)[0]; out.push({ t: "moved", n: x.n, key: x.key, f: x.f, was: { key: g.key, f: g.f } });
  });
  gone.forEach(function (g) { out.push({ t: "gone", n: g.n, key: g.key, f: g.f }); });
  return out.sort(function (x, y) { return x.key < y.key ? -1 : x.key > y.key ? 1 : x.f - y.f; });
}
/* an assignment that moved to another day keeps its hours and its "finished": [[old id, new id]], as icsDeadlines names them */
function feedMoves(was, now) {
  var old = {}, out = [], seen = {}, one = function (e) { return e.uid && !e.r && !e.rid; };
  was.ev.forEach(function (e) { if (one(e)) old[e.uid] = e.key; });
  now.ev.forEach(function (e) { if (one(e) && !seen[e.uid] && old[e.uid] && old[e.uid] !== e.key) { seen[e.uid] = 1; out.push([e.uid + "@" + old[e.uid], e.uid + "@" + e.key]); } });
  return out;
}

if (typeof module !== "undefined") module.exports = { feedLink: feedLink, feedHost: feedHost, feedParse: feedParse, feedJoin: feedJoin, feedChanges: feedChanges, feedMoves: feedMoves };
