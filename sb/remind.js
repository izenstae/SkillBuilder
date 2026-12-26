/* ============================================================
   REMINDERS: what your phone is told, and when
   The model, with no screen and no network in it. From the calendar,
   the tasks and the economic calendar it makes the reminders of the
   next days:
     { id, kind, day, at, exp, title, body, go }
   kind: "today" and "eve" (deadlines), "bed" (wind-down), "econ".
   At most `max` a day, the most useful first, in that order. Never
   while you sleep, and never during a class, practice or a game: one
   that would land there comes just before it instead.
   Messages are locked here for each device (rmLock), so nothing the
   connector or a push service sees can be read.
   ============================================================ */
var RM_DAYS = 14, RM_KINDS = ["today", "eve", "bed", "econ"], RM_EVE = 18 * 60, RM_PAD = 768;
function rmFn(name, file) { return typeof globalThis[name] === "function" ? globalThis[name] : require(file)[name]; }
/* the settings, with every gap filled: { due, bed, econ, max } */
function rmSet(x) { x = x && typeof x === "object" ? x : {}; return { due: x.due !== false, bed: x.bed !== false, econ: x.econ !== false, max: Math.max(1, Math.min(6, Math.round(+x.max) || 3)) }; }
/* a minute of a day as a moment. The clock counts, so a day with a clock change stays right */
function rmAt(k, m) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 0, Math.round(m)).getTime(); }
/* the moment nearest before `want` that is free: before whatever is on then, else after it. null when neither is between lo and hi */
function rmSlot(busy, want, lo, hi) {
  var t = Math.min(want, hi), n, b; if (t < lo) t = lo;
  function on(m) { return busy.filter(function (x) { return m > x.f - 5 && m < x.t; })[0]; }
  for (n = 0; n < 20 && (b = on(t)); n++) t = b.f - 10;
  if (t >= lo) return t;
  for (t = Math.max(lo, Math.min(want, hi)), n = 0; n < 20 && (b = on(t)); n++) t = b.t + 5;
  return t <= hi ? t : null;
}
function rmCut(s, n) { s = String(s).replace(/\s+/g, " ").trim(); var c = Array.from(s); return c.length > n ? c.slice(0, n - 1).join("").trim() + "…" : s; }
function rmName(d) { return rmCut(String(d.n).replace(/\s*[-–:(]?\s*(is )?due\)?$/i, "") || d.n, 60); }
/* "Tomorrow: Essay", or "Tomorrow: 3 deadlines" with their names below */
function rmDueText(word, L, fmt) {
  var when = function (d) { return d.ad ? "" : (d.type === "exam" || d.type === "quiz" ? "at " : "due ") + fmt(d.min); };
  if (L.length === 1) return [word + ": " + rmName(L[0]), L[0].ad ? "Due by the end of the day." : when(L[0]).replace(/^./, function (c) { return c.toUpperCase(); }) + "."];
  return [word + ": " + L.length + " deadlines", rmCut(L.map(function (d) { return rmName(d) + (d.ad ? "" : ", " + when(d)); }).join("\n").replace(/\n/g, "; "), 170)];
}
/* o: { S: the planner's settings, todos: open to-dos that are deadlines [{ text, due }], econ: [{ id, at, out, v }], names: { id: { n, big } }, set, now, today }.
   Returns every reminder from `now` on, soonest first. The limit is taken over whole days, so what already went today counts */
function rmPlan(o) {
  var night = rmFn("plNight", "./planner.js"), busyOn = rmFn("plBusy", "./planner.js"), dues = rmFn("plDeadlines", "./planner.js"), add = rmFn("plKeyAdd", "./planner.js"), date = rmFn("plKeyDate", "./planner.js"), fmt = rmFn("plFmt", "./planner.js");
  var S = o.S, set = rmSet(o.set), out = [], by = {}, done = S.dueDone || {};
  if (set.due) {
    dues(S, o.today, RM_DAYS + 2).filter(function (d) { return !done[d.id]; }).concat(o.todos.map(function (t) { return { n: t.text, key: t.due, min: 1439, ad: true, type: "task" }; })).forEach(function (d) { (by[d.key] = by[d.key] || []).push(d); });
    Object.keys(by).forEach(function (k) { by[k].sort(function (a, b) { return a.min - b.min || (a.n < b.n ? -1 : a.n > b.n ? 1 : 0); }); });
  }
  for (var i = 0, k = o.today; i < RM_DAYS; i++, k = add(k, 1)) {
    var wd = date(k).getDay(), nt = night(S, wd, k), busy = busyOn(S, wd, k), next = add(k, 1), day = [], lo = nt.start + 15;
    var put = function (kind, id, t, exp, text, go) { if (t != null) day.push({ id: id, kind: kind, day: k, at: rmAt(k, t), exp: exp, title: text[0], body: text[1], go: go }); };
    var T = by[k] || [], E = by[next] || [];
    if (T.length) {
      /* something with an hour: three hours before, and with time left before the evening ends. All day: in the morning */
      var want = Math.min.apply(null, T.map(function (d) { return d.ad ? lo + 15 : Math.min(d.min - 180, nt.end - 120); })), last = Math.max.apply(null, T.map(function (d) { return d.min; }));
      put("today", "today:" + k, rmSlot(busy, want, lo, Math.max(lo, Math.min(last - 30, nt.end))), rmAt(k, Math.max(lo + 60, last)), rmDueText("Today", T, fmt), "#/tasks");
    }
    if (E.length) put("eve", "eve:" + k, rmSlot(busy, RM_EVE, lo, nt.end - 30), rmAt(k, nt.bed), rmDueText("Tomorrow", E, fmt), "#/tasks");
    if (set.bed && nt.bed > nt.end) {
      var t = nt.end; busy.forEach(function (b) { if (t > b.f - 5 && t < b.t) t = b.t + 5; });
      var first = busyOn(S, date(next).getDay(), next).filter(function (b) { return b.f >= 180; })[0];
      if (t < nt.bed) put("bed", "bed:" + k, t, rmAt(k, nt.bed + 30), ["Time to wind down", "Bed by " + fmt(nt.bed) + "." + (first ? " First tomorrow: " + rmCut(first.n, 50) + " at " + fmt(first.f) + "." : "")], "#/home");
    }
    if (set.econ) {
      var at = {}; o.econ.forEach(function (e) { var N = o.names[e.id]; if (N && N.big && !e.out && e.at >= rmAt(k, 0) && e.at < rmAt(next, 0)) (at[e.at] = at[e.at] || []).push(e); });
      Object.keys(at).forEach(function (a) {
        var L = at[a], d = new Date(+a), m = d.getHours() * 60 + d.getMinutes(), v = L.length === 1 && L[0].v && L[0].v[0]; if (m - 1 < lo) return;   /* out before you are up: the News page has it */
        var s = rmSlot(busy, m - 10, lo, m - 1); if (s == null) return;
        put("econ", "econ:" + a, s, +a, [L.map(function (e) { return o.names[e.id].n; }).join(" and ") + " at " + fmt(m), v ? v[0] + ": " + v[1] + " last time." : "The figures show in Ascend once they are out."], L.length === 1 ? "#/world/e/" + L[0].id : "#/world/calendar");
      });
    }
    day.sort(function (a, b) { return RM_KINDS.indexOf(a.kind) - RM_KINDS.indexOf(b.kind) || a.at - b.at; });
    out = out.concat(day.slice(0, set.max));
  }
  return out.filter(function (r) { return r.at > o.now; }).sort(function (a, b) { return a.at - b.at || (a.id < b.id ? -1 : 1); });
}

/* what a phone is sent: Apple's declarative form, which iOS shows by itself; other browsers read the same text in site/sw.tpl.js */
function rmNote(r, base) { return JSON.stringify({ web_push: 8030, notification: { title: r.title, body: r.body, lang: "en-US", tag: r.id, navigate: base + (r.go || "#/home") } }); }
function rmB64(b) { var s = ""; new Uint8Array(b).forEach(function (x) { s += String.fromCharCode(x); }); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function rmBytes(s) { return Uint8Array.from(atob(String(s).replace(/-/g, "+").replace(/_/g, "/")), function (c) { return c.charCodeAt(0); }); }
function rmJoin() { var n = 0, i, o; for (i = 0; i < arguments.length; i++) n += arguments[i].length; o = new Uint8Array(n); for (n = i = 0; i < arguments.length; i++) { o.set(arguments[i], n); n += arguments[i].length; } return o; }
/* lock one message for one device (RFC 8291). Every message is filled up to the same length, so its size says nothing either.
   fixed: { salt, pair, pad }, for the standard's own example in the tests */
async function rmLock(dev, text, fixed) {
  var E = new TextEncoder(), C = crypto.subtle, ua = rmBytes(dev.p256dh), curve = { name: "ECDH", namedCurve: "P-256" };
  var pair = fixed ? fixed.pair : await C.generateKey(curve, true, ["deriveBits"]), salt = fixed ? fixed.salt : crypto.getRandomValues(new Uint8Array(16)), pub = new Uint8Array(await C.exportKey("raw", pair.publicKey));
  var shared = await C.deriveBits({ name: "ECDH", public: await C.importKey("raw", ua, curve, false, []) }, pair.privateKey, 256);
  async function hkdf(ikm, s, info, n) { return new Uint8Array(await C.deriveBits({ name: "HKDF", hash: "SHA-256", salt: s, info: info }, await C.importKey("raw", ikm, "HKDF", false, ["deriveBits"]), n * 8)); }
  var ikm = await hkdf(shared, rmBytes(dev.auth), rmJoin(E.encode("WebPush: info\0"), ua, pub), 32), cek = await hkdf(ikm, salt, E.encode("Content-Encoding: aes128gcm\0"), 16), nonce = await hkdf(ikm, salt, E.encode("Content-Encoding: nonce\0"), 12);
  var msg = E.encode(text), full = new Uint8Array(fixed ? msg.length + 1 : Math.ceil((msg.length + 1) / RM_PAD) * RM_PAD); full.set(msg); full[msg.length] = 2;
  var box = new Uint8Array(await C.encrypt({ name: "AES-GCM", iv: nonce }, await C.importKey("raw", cek, "AES-GCM", false, ["encrypt"]), full));
  return rmB64(rmJoin(salt, new Uint8Array([0, 0, 16, 0, pub.length]), pub, box));
}

if (typeof module !== "undefined") module.exports = { rmSet: rmSet, rmPlan: rmPlan, rmSlot: rmSlot, rmNote: rmNote, rmLock: rmLock, rmAt: rmAt, rmB64: rmB64, rmBytes: rmBytes };
