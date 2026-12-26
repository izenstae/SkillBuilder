/* ============================================================
   UI 4e: news and markets, on the front page and at #/world: headlines, markets,
   and a page for each number.
   The model is sb/world.js. Both sources are optional: the page
   shows the last copy it has, with its date, and nothing on the
   study plan ever waits for it.
   { pub: the site's public file, priv: the connector's answer } is
   kept in this browser, out of the sync and the backup. The
   connector's address and key can sync, locked (linksOut).
   ============================================================ */
var WORLD = { pub: null, priv: null }, NEWS_KEY = "sb-news-v1", NEWS_DEPLOY = "https://deploy.workers.cloudflare.com/?url=https://github.com/izenstae/SkillBuilder/tree/main/news", worldBusy = false, worldTried = 0, worldKind = "";
(function () { try { var x = JSON.parse(STORE.get(WORLD_KEY) || "null"); if (x) WORLD = { pub: wdNorm(x.pub), priv: wdNorm(x.priv) }; } catch (e) {} })();
function worldNow() { return wdJoin(WORLD.pub, newsCfg().url ? WORLD.priv : null); }
function newsCfg() { var c = null; try { c = JSON.parse(STORE.get(NEWS_KEY) || "null"); } catch (e) {} return c && typeof c === "object" ? c : {}; }
function newsSave(o) { var c = Object.assign(newsCfg(), o); try { STORE.set(NEWS_KEY, JSON.stringify(c)); } catch (e) {} return c; }
function newsKey() { var c = newsCfg(); return c.key || newsSave({ key: Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(24)), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("") }).key; }
function newsSay(s) { return { ok: "Connected.", key: "The connector did not accept the key.", setup: "The connector is missing its APP_KEY.", offline: "The connector could not be reached. Showing the last copy.", sources: "The news sites did not answer. Showing the last copy." }[s] || "The connector gave an answer the app could not read."; }
/* ask both sources. The connector every ten minutes, or every minute while a release is due; the public file every half hour.
   A failure leaves what is there */
var worldPub = 0;
function worldSaveNow() { try { STORE.set(WORLD_KEY, JSON.stringify(WORLD)); } catch (e) {} }
async function worldFetch(force) {
  var now = Date.now(); if (worldBusy || !/^https?:$/.test(location.protocol) || !force && now - worldTried < (wdWaiting(WORLD.priv, now) ? 55000 : 595000)) return;
  worldBusy = true; worldTried = now; var was = JSON.stringify(WORLD), c = newsCfg();
  if (force || now - worldPub > 30 * 60000) { worldPub = now; try { var r = await fetch(WORLD_URL, { cache: "no-store" }); if (r.ok) { var a = wdNorm(await r.json()); if (a && (!WORLD.pub || a.at >= WORLD.pub.at)) WORLD.pub = a; } } catch (e) {} }
  if (c.url && c.key) {
    var g = await newsGet("/latest"), b = g.j ? wdNorm(g.j) : null; var c2 = newsCfg(); if (c2.url === c.url && c2.key === c.key) { newsSave({ state: g.j ? b ? "ok" : "bad" : g.err }); if (b) WORLD.priv = b; if (b && c.state !== "ok") linkSoon(); }
  }
  worldBusy = false; if (typeof remindSoon === "function") remindSoon();
  if (JSON.stringify(WORLD) !== was) worldSaveNow();
  if ((view === "home" || view === "world") && !lifeEditing() && (force || JSON.stringify(WORLD) !== was)) lifeRedraw();
  worldLive();
}
async function newsGet(path) {
  var c = newsCfg();
  try { var q = await fetch(c.url + path, { headers: { authorization: "Bearer " + c.key }, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" }), j = await q.json(); return q.ok ? { j: j } : { err: String(j && j.error || "bad") }; } catch (e) { return { err: "offline" }; }
}
/* prices of this moment, every 15 seconds while they are on screen. Only the tiles change, so nothing on the page jumps */
var liveBusy = false;
async function worldLive() {
  if (liveBusy || !newsCfg().url || !WORLD.priv || document.visibilityState !== "visible" || !document.querySelector("[data-q]")) return;
  liveBusy = true; var g = await newsGet("/live"); liveBusy = false; if (!g.j || !WORLD.priv) return;
  wdLive(WORLD.priv, g.j.quotes); worldSaveNow();
  worldNums(worldNow()).forEach(function (q) { document.querySelectorAll('[data-q="' + q.id + '"]').forEach(function (n) { var t = el("div", "", worldNum(q, n.dataset.long === "1")).firstChild, old = n.querySelector("b").textContent, b = t.querySelector("b"); if (old !== b.textContent) b.className = "tick"; n.innerHTML = t.innerHTML; }); });
}
setInterval(worldLive, 15000);
function worldDate(k) { return plKeyDate(k).toLocaleDateString(undefined, { month: "short", day: "numeric" }); }
/* when a price is from. Only a source that gives trades as they happen is called live */
function worldWhen(q) { return !q.t || dayKey(q.t) !== todayKey() ? worldDate(q.d) : (q.live && Date.now() - q.t < 5 * 60000 ? '<i class="ldot"></i>live ' : "") + worldTime(q.t); }
function worldTime(t) { return new Date(t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }).replace(/\s?([AP])M$/, function (m, a) { return a.toLowerCase() + "m"; }); }
function worldNum(q, long) {
  var S = WORLD_SERIES[q.id], c = wdChange(q);
  return '<a class="wn" href="#/world/n/' + q.id + '" data-q="' + q.id + '"' + (long ? ' data-long="1"' : "") + '><span>' + S.n + "</span><b>" + wdFmt(q.id, q.v) + "</b><small>" + (c ? '<i class="' + (c.dir > 0 ? "up" : c.dir < 0 ? "down" : "") + '">' + (c.dir > 0 ? "▲ " : c.dir < 0 ? "▼ " : "") + c.text + "</i>" : "") + "<em>" + (long && S.about ? S.about + ", " : "") + (WORLD_MONTHLY[q.id] ? plKeyDate(q.d).toLocaleDateString(undefined, { month: "long" }) : worldWhen(q)) + "</em></small></a>";
}
var WORLD_MONTHLY = { cpi: 1, unrate: 1, jobs: 1 }, WORLD_ORDER = ["spx", "ndq", "dji", "rut", "vix", "y10", "btc", "oil", "usd", "ffr", "cpi", "spy", "qqq", "iwm", "dia", "tlt", "gld", "uso", "uup", "unrate", "jobs"];   /* the first six are on the front page: indexes, and never a fund in place of one */
function worldNums(W, n) { var by = {}; W.quotes.concat(W.macro).forEach(function (q) { by[q.id] = q; }); return WORLD_ORDER.filter(function (k) { return by[k]; }).slice(0, n || 99).map(function (k) { return by[k]; }); }
function worldStory(n) { return '<a class="story" href="' + esc(n.u) + '" target="_blank" rel="noopener"><span class="sk k-' + n.k + '">' + WORLD_NEWS[n.k] + "</span><span><b>" + esc(n.t) + "</b>" + (n.x ? "<p>" + esc(n.x) + "</p>" : "") + "<small>" + esc(n.s) + (n.at ? ", " + fmtAgo(n.at) : "") + "</small></span></a>"; }
/* a spread of the day for the front page: the newest of each section first, then the newest of the rest */
function worldTop(W, n) { var seen = {}, a = [], b = []; W.news.forEach(function (x) { (seen[x.k] ? b : a).push(x); seen[x.k] = 1; }); return a.concat(b).slice(0, n); }
function worldAge(W) { return wdLate(W, Date.now()) ? "Saved copy from " + fmtAgo(W.at) : "Updated " + fmtAgo(W.at); }

/* ---- on the front page ---- */
function drawHomeMarkets(box) {
  var W = worldNow(); if (!W) return; var s = el("section", "mband"); s.setAttribute("aria-label", "Markets");
  s.innerHTML = '<div class="sech2"><h3><a href="#/world/markets">Markets</a></h3><span>' + worldAge(W) + '</span></div><div class="wnums">' + worldNums(W, 6).map(function (q) { return worldNum(q); }).join("") + "</div>" + folioLine(); box.appendChild(s);
}
/* the economic calendar: today's releases, each with its hour and then its figures; on a day without any, the next one */
function worldEvents(W, from, to) { return W ? W.cal.filter(function (e) { var k = dayKey(e.at); return k >= from && k <= to; }) : []; }
function worldEvent(e) {
  var E = WORLD_EVENTS[e.id], now = Date.now(), past = e.at <= now, out = e.out || past && !e.v.length, r = el("a", "ev" + (e.out ? " out" : "")); r.href = "#/world/e/" + e.id;
  r.innerHTML = '<span class="et"><b>' + worldTime(e.at) + "</b></span><span class=\"en\"><b>" + esc(E.n) + "</b><small>" + (e.out ? esc(e.per) : out ? "Published. Open it for the source" : past ? "Due out. Checking for the figures" : dayKey(e.at) === todayKey() ? "Coming out later today" : "Coming out") + '</small></span><span class="ef">' + e.v.slice(0, 3).map(function (v) { return "<span><small>" + esc(v[0]) + "</small>" + (e.out ? "<b>" + esc(v[1]) + "</b><small>before: " + esc(v[2]) + "</small>" : "<small>last: " + esc(v[1]) + "</small>") + "</span>"; }).join("") + "</span>"; return r;
}
function drawHomeEcon(box) {
  var W = worldNow(); if (!W || !W.cal.length) return; var t = todayKey(), T = worldEvents(W, t, t), p = el("section", "panel hecon"), next = W.cal.filter(function (e) { return dayKey(e.at) > t; }), n = next.length ? dayKey(next[0].at) : "", show = T.length ? T : next.filter(function (e) { return dayKey(e.at) === n; });
  if (!show.length) return;
  p.innerHTML = '<div class="sech2"><h3><a href="#/world/calendar">Economic calendar</a></h3><span>' + (T.length ? T.every(function (e) { return e.out; }) ? "all of today's are out" : "today" : "nothing today. Next: " + lifeDay(n)) + "</span></div>"; show.forEach(function (e) { p.appendChild(worldEvent(e)); }); box.appendChild(p);
}
function drawEcon(box, W) {
  var t = todayKey(), by = {}; worldEvents(W, lfAdd(t, -7), lfAdd(t, 21)).forEach(function (e) { var k = dayKey(e.at); (by[k] = by[k] || []).push(e); });
  if (!Object.keys(by).length) { box.appendChild(el("div", "empty", "The dates have not arrived on this device yet.")); return; }
  var name = function (k) { var d = lifeDay(k); return (Math.abs((plKeyDate(k) - plKeyDate(t)) / SRS_DAY) < 1.5 ? d.charAt(0).toUpperCase() + d.slice(1) + ", " : "") + plKeyDate(k).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }); };
  var put = function (list, to) { list.forEach(function (k) { var p = el("section", "panel hecon"); p.innerHTML = '<div class="sech2"><h3>' + name(k) + "</h3></div>"; by[k].forEach(function (e) { p.appendChild(worldEvent(e)); }); to.appendChild(p); }); }, K = Object.keys(by).sort();
  put(K.filter(function (k) { return k >= t; }), box); var was = K.filter(function (k) { return k < t; }).reverse();
  if (was.length) { box.appendChild(el("h3", "sech", "The last seven days")); put(was, box); }
  worldKeysNote(box, W);
}
function worldKeysNote(box, W) { box.appendChild(el("p", "pnote", (W.keys.fred ? "Figures: FRED. This product uses the FRED® API but is not endorsed or certified by the Federal Reserve Bank of St. Louis. A new figure shows once FRED has it, soon after the agency publishes it." : 'These are the dates. For the figures as they come out, <a href="#/world/setup">add your free FRED key</a>.') + " Times are your own. Dates: BLS, BEA, the Federal Reserve" + (W.keys.fred ? " and FRED." : "."))); }
/* one release: its figures against the last ones, what it is, and when it comes next */
function drawEvent(box, W, id) {
  var E = WORLD_EVENTS[id], L = W ? W.cal.filter(function (e) { return e.id === id; }) : [], now = Date.now(), out = L.filter(function (e) { return e.out; }).pop(), next = L.filter(function (e) { return !e.out && (e.at > now || e.v.length && now - e.at < SRS_DAY); })[0], f = out || next;
  var when = function (e) { var k = dayKey(e.at); return lifeDay(k) + (Math.abs(e.at - now) > 6 * SRS_DAY || lifeDay(k) === "today" ? "" : ", " + worldDate(k)) + " at " + worldTime(e.at); };
  box.innerHTML = '<div class="crumbs"><a href="#/world/calendar">Economic calendar</a><span>›</span>' + esc(E.n) + '</div><div class="vhead"><div><h1>' + esc(E.n) + "</h1><p>" + [out ? "Out " + when(out) : "", next ? (next.at > now ? "Coming out " : "Due out ") + when(next) : ""].filter(Boolean).join(". ") + ".</p></div></div>";
  if (!out && !next) box.querySelector(".vhead p").textContent = "Not in the next three weeks.";
  var g = el("div", "wcols"), a = el("section", "panel"), side = el("div", "wside");
  a.innerHTML = '<div class="sech2"><h3>' + (out ? "What it said" : "Last time") + "</h3><span>" + (f ? esc(f.per) : "") + "</span></div>" + (f && f.v.length ? '<div class="evfig">' + f.v.map(function (v) { return "<div><span>" + esc(v[0]) + "</span><b>" + esc(v[1]) + "</b><small>before: " + esc(v[2]) + "</small></div>"; }).join("") + "</div>" : '<p class="pnote">' + (W && W.keys.fred ? "No figures here for this one. Its own page has them." : "The figures need your free FRED key, on the Sources page.") + "</p>");
  var l = el("a", "act go", "Open the official page"); l.href = E.u; l.target = "_blank"; l.rel = "noopener"; l.style.marginTop = "16px"; a.appendChild(l);
  side.appendChild(el("section", "panel", '<div class="sech2"><h3>What it is</h3></div><p class="wa">' + esc(E.what) + "</p>")); var k = wdCard({ cpi: "cpi-level", pce: "real-rate", jobs: "payrolls", fomc: "fedfunds", ppi: "oil-cpi" }[id]); if (k) worldAsk(side, k, "");
  g.appendChild(a); g.appendChild(side); box.appendChild(g);
  var rows = f ? f.v.filter(function (v) { return v[3] && v[3].h.length > 3; }) : [], gr = el("div", "wgraphs"), wk = id === "claims", when = function (k) { return wk ? worldDate(k) : plKeyDate(k).toLocaleDateString(undefined, { month: "short", year: "numeric" }); };
  rows.forEach(function (v, i) { var p = el("section", "panel" + (i || rows.length === 1 ? "" : " wide"), '<div class="sech2"><h3>' + esc(v[0]) + "</h3></div>"), aim = id === "pce" && /year/.test(v[0]) ? [2, "2%, the Fed's aim"] : null; p.appendChild(worldChart(v[3].h, { name: v[0], fmt: function (x) { return wdWrite(x, v[3].f); }, when: when, bar: v[3].bar, small: false, wide: rows.length > 1 && !i, card: i > 0, ref: aim, least: { "%1": .1, k0: 1, t0: 1e3, m1: 100, m2: 10, u2: 1e4, b1: 100 }[v[3].f] })); p.appendChild(el("p", "pnote", wdSays(v[3].h, when))); gr.appendChild(p); });
  if (rows.length) { gr.style.marginTop = "18px"; box.appendChild(gr); } if (W) worldKeysNote(box, W);
}
function drawHomeNews(box) {
  var W = worldNow(), p = el("section", "panel hnews"), top = W ? worldTop(W, 4) : [];
  p.innerHTML = '<div class="sech2"><h3><a href="#/world">News</a></h3></div>' + top.map(worldStory).join("");
  if (!top.length) p.appendChild(el("p", "pnote", "No headlines yet."));
  if (!newsCfg().url) p.appendChild(el("p", "pnote", 'For Wall Street Journal and hockey headlines, <a href="#/world/setup">set up your news connector</a>.'));
  box.appendChild(p);
}

/* ---- the page ---- */
function worldCurve(C) {
  var v = C.y.map(function (p) { return p[1]; }), lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), P = C.y.map(function (p, i) { return [30 + i * 540 / (C.y.length - 1), Math.round(150 - 105 * (hi > lo ? (p[1] - lo) / (hi - lo) : 0.5))]; });
  return '<svg class="wcurve" viewBox="0 0 600 200" role="img" aria-label="Treasury yields: ' + C.y.map(function (p) { return p[0] + " " + p[1].toFixed(2) + "%"; }).join(", ") + '"><polyline points="' + P.map(function (p) { return p.join(","); }).join(" ") + '"/>' + P.map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6"/><text class="v" x="' + p[0] + '" y="' + (p[1] - 16) + '">' + C.y[i][1].toFixed(2) + '</text><text x="' + p[0] + '" y="190">' + esc(C.y[i][0]) + "</text>"; }).join("") + "</svg>";
}
/* a number's past, with round numbers up the side and dates along the foot. The pointer or a finger reads any point off it.
   o: { name, fmt(v), when(x), bar: bars from zero, ref: [value, label] for a line to measure against, small } */
function worldChart(h, o) {
  var v = h.map(function (x) { return x[1]; }), n = h.length - 1, lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), first = v[0], pad;
  if (o.bar) { lo = Math.min(0, lo); hi = Math.max(0, hi); } if (o.ref && o.ref[0] > lo - (hi - lo) * .6 && o.ref[0] < hi + (hi - lo) * .6) { lo = Math.min(lo, o.ref[0]); hi = Math.max(hi, o.ref[0]); } else o.ref = null;
  pad = (hi - lo) * .06 || Math.abs(hi) * .01 || 1; if (!o.bar || lo < 0) lo -= pad; if (!o.bar || hi > 0) hi += pad;
  /* drawn at about the size it is shown, so the writing is the same size in every graph */
  var ph = window.innerWidth < 761, W = o.small || o.card ? ph ? 320 : 330 : ph ? 320 : o.wide ? 1100 : 620, H = o.small || o.card ? 170 : ph ? 220 : 300, L = 2, R = W - 58, B = H - 24, T = 12, Y = function (y) { return B - (B - T) * (y - lo) / (hi - lo); }, slot = (R - L) / (o.bar ? n + 1 : Math.max(1, n)), X = function (i) { return o.bar ? L + slot * (i + .5) : L + slot * i; }, pts = h.map(function (x, i) { return X(i).toFixed(1) + " " + Y(x[1]).toFixed(1); });
  var g = wdTicks(lo, hi, o.least).map(function (t) { return '<line class="g' + (t === 0 && o.bar ? " z" : "") + '" x1="' + L + '" x2="' + R + '" y1="' + Y(t).toFixed(1) + '" y2="' + Y(t).toFixed(1) + '"/><text x="' + (R + 8) + '" y="' + (Y(t) + 4.5).toFixed(1) + '">' + o.fmt(t) + "</text>"; }).join("");
  var xs = (n < 2 ? [0, n] : [0, Math.round(n / 2), n]).map(function (i, k, a) { return '<text class="x" text-anchor="' + (k === 0 ? "start" : k === a.length - 1 ? "end" : "middle") + '" x="' + (k === 0 ? L : k === a.length - 1 ? R : X(i)).toFixed(1) + '" y="' + (H - 6) + '">' + o.when(h[i][0]) + "</text>"; }).join("");
  var body = o.bar ? h.map(function (x, i) { var y0 = Y(0), y1 = Y(x[1]); return '<rect class="' + (x[1] < 0 ? "neg" : "") + '" x="' + (X(i) - slot * .38).toFixed(1) + '" width="' + (slot * .76).toFixed(1) + '" y="' + Math.min(y0, y1).toFixed(1) + '" height="' + Math.max(1.5, Math.abs(y0 - y1)).toFixed(1) + '" rx="' + Math.min(4, slot * .2).toFixed(1) + '"/>'; }).join("") : '<path class="fill" d="M' + pts.join("L") + "L" + R + " " + B + "L" + L + " " + B + 'Z"/><path class="ln" d="M' + pts.join("L") + '"/>';
  var ref = o.ref ? '<line class="ref" x1="' + L + '" x2="' + R + '" y1="' + Y(o.ref[0]).toFixed(1) + '" y2="' + Y(o.ref[0]).toFixed(1) + '"/><text class="rl" x="' + (L + 6) + '" y="' + (Y(o.ref[0]) - 7).toFixed(1) + '">' + esc(o.ref[1]) + "</text>" : "";
  var f = el("div", "wline" + (o.small ? " small" : ""), (o.small ? "" : '<p class="wread" aria-hidden="true"></p>') + '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(o.name) + " from " + o.when(h[0][0]) + " to " + o.when(h[n][0]) + ": low " + o.fmt(Math.min.apply(null, v)) + ", high " + o.fmt(Math.max.apply(null, v)) + ", last " + o.fmt(v[n]) + '">' + g + body + ref + xs + (o.small ? "" : '<line class="at" y1="' + T + '" y2="' + B + '"/><circle r="5"/>') + "</svg>");
  if (o.small) return f;
  var s = f.querySelector("svg"), c = s.querySelector("circle"), l = s.querySelector(".at");
  function at(i, hover) { c.setAttribute("cx", X(i)); c.setAttribute("cy", Y(v[i])); l.setAttribute("x1", X(i)); l.setAttribute("x2", X(i)); l.style.opacity = hover ? 1 : 0; f.querySelector(".wread").innerHTML = "<b>" + o.fmt(v[i]) + "</b> " + o.when(h[i][0], true) + (o.since && first && hover ? ", " + (v[i] >= first ? "+" : "−") + Math.abs(100 * (v[i] / first - 1)).toFixed(1) + "% from the start" : ""); }
  s.onpointermove = s.onpointerdown = function (e) { var r = s.getBoundingClientRect(), x = W * (e.clientX - r.left) / r.width - L; at(Math.max(0, Math.min(n, o.bar ? Math.floor(x / slot) : Math.round(x / slot))), true); }; s.onpointerleave = function () { at(n); }; at(n); return f;
}
/* the lines worth measuring against, and which numbers are changes */
var WORLD_REF = { cpi: [2, "2%, the Fed's aim for PCE"], vix: [20, "20, about its long-run average"] }, WORLD_PRICE = { spx: 1, ndq: 1, dji: 1, rut: 1, oil: 1, usd: 1, btc: 1, spy: 1, qqq: 1, dia: 1, iwm: 1, tlt: 1, gld: 1, uso: 1, uup: 1 };
function worldOpts(id, small) { return { name: WORLD_SERIES[id].n, fmt: function (v) { return wdFmt(id, v); }, when: function (k) { return worldMonth(id, k); }, bar: id === "jobs", ref: WORLD_REF[id], since: !!WORLD_PRICE[id], small: small, least: Math.pow(10, -WORLD_SERIES[id].dp) }; }
/* on the Markets page: each number with its graph and one sentence about it */
var WORLD_GROUPS = [["Stocks", ["spx", "ndq", "dji", "rut", "vix", "spy", "qqq", "dia", "iwm"]], ["Rates", ["y10", "ffr", "tlt"]], ["Oil, gold, the dollar and Bitcoin", ["oil", "gld", "btc", "usd", "uso", "uup"]], ["The economy", ["cpi", "unrate", "jobs"]]];
function worldGraphs(box, W) {
  var by = {}; worldNums(W).forEach(function (q) { by[q.id] = q; });
  WORLD_GROUPS.forEach(function (G) {
    var L = G[1].filter(function (k) { return by[k]; }); if (!L.length) return; box.appendChild(el("h3", "sech", G[0])); var g = el("div", "wgraphs");
    L.forEach(function (k) { var q = by[k], h = q.h && WORLD_PRICE[k] ? q.h.slice(-126) : q.h, a = el("a", "panel wg", "<div data-q=\"" + k + '" data-long="1">' + el("div", "", worldNum(q, true)).firstChild.innerHTML + "</div>"); a.href = "#/world/n/" + k; if (h) { a.appendChild(worldChart(h, worldOpts(k, true))); a.appendChild(el("p", "pnote", wdSays(h, function (d) { return worldMonth(k, d); }))); } g.appendChild(a); });
    if (G[0] === "Rates" && W.curve) worldYield(g, W); box.appendChild(g);
  });
}
/* the spans to look at on a number's own page. "Today" is asked for when it is opened */
var worldSpan = "";
function worldSpans(box, id, h) {
  var row = el("div", "chips"), hold = el("div"), say = el("p", "pnote"), price = !WORLD_MONTHLY[id], opts = price ? [["1M", 21], ["3M", 63], ["6M", 126], ["1Y", 260]].filter(function (o, i, a) { return !i || h.length > a[i - 1][1]; }) : []; if (WORLD_PRICE[id] && id !== "usd" && newsCfg().url || id === "vix" && newsCfg().url) opts.unshift(["Today", 0]);
  function draw(k) {
    var n = (opts.filter(function (o) { return o[0] === k; })[0] || ["", 260])[1]; worldSpan = k; Array.prototype.forEach.call(row.children, function (c) { c.setAttribute("aria-pressed", c.textContent === k); });
    if (!n && k === "Today") { hold.innerHTML = '<p class="pnote">Loading today.</p>'; say.textContent = ""; newsGet("/day?id=" + id).then(function (g) { if (!hold.isConnected || worldSpan !== "Today") return; var d = g.j && Array.isArray(g.j.h) ? g.j.h.filter(function (x) { return Array.isArray(x) && wdNum(x[0]) && wdNum(x[1]) != null; }) : []; hold.innerHTML = ""; if (d.length < 3) { hold.appendChild(el("p", "pnote", "Today's prices did not arrive. The other spans still work.")); return; } var o = worldOpts(id); o.when = worldTime; o.ref = null; hold.appendChild(worldChart(d, o)); say.textContent = "Every five minutes of the last trading day, " + new Date(d[0][0]).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) + "."; }); return; }
    var x = h.slice(-n), v = x.map(function (y) { return y[1]; }), a = x[0][1], b = x[x.length - 1][1]; hold.innerHTML = ""; hold.appendChild(worldChart(x, worldOpts(id))); say.textContent = wdSays(x, function (d) { return worldMonth(id, d); });
    var st = [["low", wdFmt(id, Math.min.apply(null, v))], ["high", wdFmt(id, Math.max.apply(null, v))], ["average", wdFmt(id, v.reduce(function (p, q) { return p + q; }, 0) / v.length)]]; if (WORLD_PRICE[id] && a) st.push(["over the span", (b >= a ? "+" : "−") + Math.abs(100 * (b / a - 1)).toFixed(1) + "%"]);
    hold.appendChild(el("div", "stats", st.map(function (s) { return '<div class="stat"><b>' + s[1] + "</b><span>" + s[0] + "</span></div>"; }).join("")));
  }
  opts.forEach(function (o) { var b = el("button", "chip", o[0]); b.type = "button"; b.onclick = function () { draw(o[0]); }; row.appendChild(b); });
  if (opts.length > 1) box.appendChild(row); box.appendChild(hold); box.appendChild(say); draw(opts.some(function (o) { return o[0] === worldSpan; }) ? worldSpan : opts.length ? opts[Math.min(opts.length - 1, opts[0][1] ? 2 : 3)][0] : "");
}
function worldMonth(id, k) { return WORLD_MONTHLY[id] ? plKeyDate(k).toLocaleDateString(undefined, { month: "short", year: "numeric" }) : worldDate(k); }
function drawWorld(box, sub, id) {
  if (sub === "setup") { drawNewsSetup(box); return; }
  var W = worldNow(), c = newsCfg(), mk = sub === "markets";
  if (sub === "n" && WORLD_SERIES[id]) { drawNumber(box, W, id); worldFetch(); return; }
  if (sub === "e" && WORLD_EVENTS[id]) { drawEvent(box, W, id); worldFetch(); return; }
  var ec = sub === "calendar", pf = sub === "portfolio", at = mk ? "/markets" : ec ? "/calendar" : pf ? "/portfolio" : "";
  box.innerHTML = '<div class="vhead"><div><h1>' + (mk ? "Markets" : ec ? "Economic calendar" : pf ? "Portfolio" : "News") + "</h1><p>" + (pf ? "What you hold, at the latest prices. Amounts stay hidden until you ask for them." : W ? worldAge(W) + ". " + (mk ? "Open a number for its past and what it means." : ec ? "Each release changes from its hour to its figures once they are out." : "Stories open on their own site.") : "") + "</p></div></div>";
  var nav = el("nav", "subnav"); nav.setAttribute("aria-label", "News and markets"); nav.innerHTML = [["", "News"], ["/markets", "Markets"], ["/portfolio", "Portfolio"], ["/calendar", "Economic calendar"], ["/setup", "Sources"]].map(function (t) { return '<a href="#/world' + t[0] + '"' + (t[0] === at ? ' aria-current="page"' : "") + ">" + t[1] + "</a>"; }).join(""); box.appendChild(nav);
  if (pf) { drawFolio(box); worldFetch(); return; }
  if (!W) box.appendChild(el("div", "empty", "Nothing has arrived on this device yet. It loads the next time you are online, and stays here for when you are not."));
  else if (ec) drawEcon(box, W);
  else if (mk) {
    worldGraphs(box, W); var g = el("div", "wcols"), l1 = el("div", "wside"), l2 = el("div", "wside"); g.style.marginTop = "18px"; worldLearn(l1, W); worldCards(l2); g.appendChild(l1); g.appendChild(l2); if (l1.children.length + l2.children.length) box.appendChild(g);
    box.appendChild(el("p", "pnote", "Yields: US Treasury. Fed funds rate: New York Fed. Inflation and jobs: Bureau of Labor Statistics." + (WORLD.priv && c.url ? (W.keys.finnhub ? " Funds: Finnhub, live." : ' Funds: Yahoo Finance. <a href="#/world/setup">A free Finnhub key</a> makes them live.') + " Bitcoin: Coinbase, live. Index levels: Yahoo Finance, which can run some minutes behind." : "")));
  } else {
    var n = el("section", "panel hnews"), kinds = Object.keys(WORLD_NEWS).filter(function (k) { return W.news.some(function (x) { return x.k === k; }); });
    if (kinds.indexOf(worldKind) < 0) worldKind = "";
    if (kinds.length > 1) { var ch = el("div", "chips"); [""].concat(kinds).forEach(function (k) { var b = el("button", "chip", k ? WORLD_NEWS[k] : "All"); b.type = "button"; b.setAttribute("aria-pressed", k === worldKind); b.onclick = function () { worldKind = k; lifeRedraw(); }; ch.appendChild(b); }); n.appendChild(ch); }
    n.insertAdjacentHTML("beforeend", W.news.filter(function (x) { return !worldKind || x.k === worldKind; }).map(worldStory).join("") || '<p class="pnote">No headlines yet.</p>'); box.appendChild(n);
  }
  if (!c.url) { var u = el("section", "panel"); u.style.marginTop = "18px"; u.innerHTML = '<div class="sech2"><h3>Add your headlines and prices</h3></div><p class="pnote">Wall Street Journal and hockey headlines, with live fund and Bitcoin prices and the figures of the economic calendar, come through a small private connector you set up once.</p>'; var x = el("a", "act go", "Set it up"); x.href = "#/world/setup"; x.style.marginTop = "12px"; u.appendChild(x); box.appendChild(u); }
  else if (c.state && c.state !== "ok") box.appendChild(el("p", "pnote", newsSay(c.state)));
  worldFetch();
}
function worldYield(box, W) {
  if (!W.curve) return; var a = wdCurveAt(W, "2y"), b = wdCurveAt(W, "10y"), d = a != null && b != null ? Math.round((b - a) * 100) / 100 : null;
  box.appendChild(el("section", "panel", '<div class="sech2"><h3>Yield curve</h3><span>' + worldDate(W.curve.d) + ", percent</span></div>" + worldCurve(W.curve) + (d == null ? "" : '<p class="pnote">' + (d ? "The 10-year pays " + Math.abs(d).toFixed(2) + " points " + (d > 0 ? "more" : "less") + " than the 2-year." : "The 2-year and the 10-year pay the same.") + "</p>")));
}
/* one number: its past, what it is, and the question worth keeping about it */
function drawNumber(box, W, id) {
  var S = WORLD_SERIES[id], q = W && W.quotes.concat(W.macro).filter(function (x) { return x.id === id; })[0], c = q && wdChange(q);
  box.innerHTML = '<div class="crumbs"><a href="#/world/markets">Markets</a><span>›</span>' + esc(S.n) + '</div><div class="vhead"><div><h1>' + (q ? wdFmt(id, q.v) : esc(S.n)) + "</h1><p>" + esc(S.n) + (q ? ", " + worldMonth(id, q.d) + (c ? ". " + c.text + (WORLD_MONTHLY[id] ? " from the month before" : " from the day before") : "") : "") + ".</p></div></div>";
  var g = el("div", "wcols"), a = el("section", "panel"), side = el("div", "wside");
  a.innerHTML = '<div class="sech2"><h3>' + (id === "jobs" ? "Month by month" : "Its past") + "</h3></div>";
  if (q && q.h) worldSpans(a, id, q.h);
  else a.appendChild(el("p", "pnote", q ? "Its earlier values have not arrived yet." : S.n + ' has not arrived on this device. Prices come through <a href="#/world/setup">your connector</a>.'));
  side.appendChild(el("section", "panel", '<div class="sech2"><h3>What it is</h3></div><p class="wa">' + esc(WORLD_ABOUT[id]) + "</p>"));
  var k = wdCard(WORLD_CARD_OF[id]); if (k) worldAsk(side, k, "");
  g.appendChild(a); g.appendChild(side); box.appendChild(g); if (id === "y10" && W) worldYield(side, W);
  var o = el("section", "mband"), rest = W ? worldNums(W).filter(function (x) { return x.id !== id; }) : []; o.style.marginTop = "18px"; o.innerHTML = '<div class="wnums">' + rest.map(function (x) { return worldNum(x); }).join("") + "</div>"; if (rest.length) box.appendChild(o);
}
/* the question behind today's numbers, and the ones kept earlier that are due */
function worldLearn(box, W) {
  var c = wdPick(W, lfList(LIFE, "cards").reduce(function (a, x) { a[x.id] = 1; return a; }, {}), todayKey()); if (c) worldAsk(box, c, c.see);
}
function worldAsk(box, c, see) {
  var kept = LIFE.cards[c.id] && !LIFE.cards[c.id].del, p = el("section", "panel wlearn"); p.innerHTML = '<div class="sech2"><h3>Learn from it</h3></div>' + (see ? '<p class="pnote">' + esc(see) + "</p>" : "") + '<p class="wq">' + esc(c.q) + "</p>";
  var r = el("div", "row"); r.appendChild(btn("Show the answer", "", function () { r.innerHTML = ""; p.insertBefore(el("p", "wa", esc(c.a)), r); if (kept) r.appendChild(el("span", "pnote", "Already in your reviews.")); else r.appendChild(btn("Add to my reviews", "go", function () { lifePut("cards", c.id, { step: 0, due: lfAdd(todayKey(), LIFE_GAPS[0]), del: false }); toast("Kept. It comes back in 2 days.", "goal"); lifeRedraw(); })); })); p.appendChild(r); box.appendChild(p);
}
function worldCards(box) {
  var D = lfCardsDue(LIFE, todayKey()).filter(function (x) { return wdCard(x.id); }); if (!D.length) return;
  var k = D[0], c = wdCard(k.id), p = el("section", "panel wlearn"); p.innerHTML = '<div class="sech2"><h3>Do you still have it?</h3><span>' + plural(D.length, "question") + ' due</span></div><p class="wq">' + esc(c.q) + "</p>";
  var r = el("div", "row"), say = function (got) { return function () { LIFE.cards[k.id] = lfCardAnswer(LIFE.cards[k.id], got, todayKey(), Date.now()); lifeSave(); lifeRedraw(); }; };
  r.appendChild(btn("Show the answer", "go", function () { r.innerHTML = ""; p.insertBefore(el("p", "wa", esc(c.a)), r); r.appendChild(btn("I had it", "go", say(true))); r.appendChild(btn("Not yet", "ghost", say(false))); })); p.appendChild(r); box.appendChild(p);
}
function drawNewsSetup(box) {
  var c = newsCfg(); box.innerHTML = '<div class="crumbs"><a href="#/world">News</a><span>›</span>Your connector</div><div class="vhead"><div><h1>Your news connector</h1><p>The Wall Street Journal lets a personal reader use its feeds, but not a public page like this one. So the headlines go through a small service of your own, in a free Cloudflare account, and only to your devices. Stories open on wsj.com, where you are signed in. It never asks for your WSJ password.</p></div></div>';
  var p = el("div", "panel lform"), note = el("p", "pnote"), copy = function (t, say) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { note.textContent = say; }, function () { note.textContent = "Could not copy. Select the text instead."; }); }; note.setAttribute("role", "status");
  if (c.url) box.querySelector(".vhead p").textContent = newsSay(c.state);
  if (STORE.kind !== "local") { p.appendChild(el("p", "pnote", "This browser is not saving anything, so a connector cannot stay connected here.")); box.appendChild(p); return; }
  if (!c.url) {
    p.appendChild(linkAsk()); var ol = el("ol", "steps"), li = el("li", "", '<a href="' + NEWS_DEPLOY + '" target="_blank" rel="noopener">Deploy the connector</a> to Cloudflare. When it asks for APP_KEY, use this key:'), r0 = el("div", "row"), code = el("code", "", esc(newsKey())); code.style.overflowWrap = "anywhere"; r0.style.margin = "8px 0"; r0.appendChild(code); r0.appendChild(btn("Copy key", "ghost sm", function () { copy(newsKey(), "Copied."); })); li.appendChild(r0); ol.appendChild(li);
    ol.appendChild(el("li", "", 'It also asks for two free keys of your own. <b>FINNHUB_KEY</b> makes fund prices real time: <a href="https://finnhub.io/register" target="_blank" rel="noopener">register at Finnhub</a> and copy the key it shows. <b>FRED_KEY</b> brings the figures of the economic calendar: <a href="https://fredaccount.stlouisfed.org/apikeys" target="_blank" rel="noopener">request one at FRED</a>. Both can be added later in Cloudflare, under the connector\'s Settings, Variables and Secrets.'));
    ol.appendChild(el("li", "", "Paste the address it gives you, which ends in .workers.dev.")); p.appendChild(ol);
  }
  var a = lifeInput("skill-builder-news.you.workers.dev", c.url || ""), k = lifeInput("", newsKey()); a.autocapitalize = k.autocapitalize = "off"; a.spellcheck = k.spellcheck = false; var g = el("div", "grid2"); g.appendChild(lifeField("newsurl", "Connector address", a)); g.appendChild(lifeField("newskey", "Key", k)); p.appendChild(g);
  var r = el("div", "row"); r.appendChild(btn("Save and check", "go", async function () {
    var u = whoopUrl(a.value), key = k.value.trim(); if (!u) { note.textContent = "That address should end in .workers.dev."; return; } if (key.length < 20) { note.textContent = "The key is too short. Copy the whole key."; return; }
    newsSave({ url: u, key: key, state: "", set: linkStamp("news") }); note.textContent = "Checking."; await worldFetch(true); if (newsCfg().state === "ok") go("#/world"); else { var n = document.querySelector(".lform [role=status]"); if (n) n.textContent = newsSay(newsCfg().state); }
  }));
  if (c.url) { r.appendChild(btn("Copy key for another device", "ghost", function () { copy(c.key, "Copied. Enter it there with " + c.url); })); var end = btn("Disconnect", "danger", function () { if (newsCfg().shared && !end.dataset.armed) { end.dataset.armed = "1"; end.textContent = "Every device? Click again"; return; } linkEnd("news"); route(); }); r.appendChild(end); }
  p.appendChild(r); p.appendChild(note); p.appendChild(el("p", "pnote", linkSay("The headlines stay in this browser, and none of it is in the backup file."))); box.appendChild(p);
}
