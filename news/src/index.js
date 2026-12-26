/* The news connector: your own feed reader (a Cloudflare Worker) for Ascend.
   The Wall Street Journal's feeds are for a reader, not for reprinting, and a public web page is reprinting. So the headlines
   come here, behind a key, and go to your own devices only. A story opens on wsj.com, where you are signed in; this service
   never sees that sign-in. Market prices come the same way.

   GET /        says it is running
   GET /latest  (key) headlines, prices with a year behind them, and the economic calendar
   GET /live    (key) the prices of this moment, at most ten seconds old
   GET /day?id=spy  (key) one price through its last trading day
   POST /calendar  (key) a linked calendar's file (calendar.js)
   GET /holdings?s=AAPL,BRK.B  (key) prices for the Portfolio page
   /push...     (key) reminders on your phone, in push.js
   GET /canvas  (key) your scores in Canvas, once POST /canvas/setup has its address and token (canvas.js)
   GET /gemini  (key) your Bitcoin at Gemini and the rewards paid into it, once POST /gemini/setup has a view-only key (gemini.js)

   Two free keys of your own switch on the rest: FINNHUB_KEY for US prices in real time, FRED_KEY for the figures in the
   economic calendar. Without them, prices are Yahoo's, which can lag, and the calendar has dates only.
   One Durable Object keeps the last good copy. A source that fails keeps what it last gave, with its own older date. */
import { calendar } from "./calendar.js";
import { canvas } from "./canvas.js";
import { gemini } from "./gemini.js";
import { schedule, figures, shown, nyDay } from "./econ.js";
import { holdings, tickers } from "./holdings.js";
import { Push } from "./push.js";

const DJ = "https://feeds.content.dowjones.io/public/rss/";
export const FEEDS = [
  { k: "markets", s: "WSJ", id: "wsj-markets", u: DJ + "RSSMarketsMain", n: 8 },
  { k: "economy", s: "WSJ", id: "wsj-economy", u: DJ + "socialeconomyfeed", n: 6 },
  { k: "world", s: "WSJ", id: "wsj-world", u: DJ + "RSSWorldNews", n: 6 },
  { k: "tech", s: "WSJ", id: "wsj-tech", u: DJ + "RSSWSJD", n: 5 },
  { k: "hockey", s: "ESPN", id: "espn-nhl", u: "https://www.espn.com/espn/rss/nhl/news", n: 5 }
];
export const PRICES = { spx: "^GSPC", ndq: "^IXIC", dji: "^DJI", rut: "^RUT", vix: "^VIX", oil: "CL=F", usd: "DX-Y.NYB", btc: "BTC-USD", spy: "SPY", qqq: "QQQ", dia: "DIA", iwm: "IWM", tlt: "TLT", gld: "GLD", uso: "USO", uup: "UUP" };
/* the funds Finnhub gives in real time. Its free plan allows 60 calls a minute; eight every ten seconds stay under that */
const FUNDS = ["spy", "qqq", "dia", "iwm", "tlt", "gld", "uso", "uup"], INDEXES = ["spx", "ndq", "dji", "rut", "vix", "oil", "usd"];
const FRESH = 30 * 60 * 1000, OLD = 7 * 864e5, LIVE = 10 * 1000, YAHOO = 60 * 1000;
const chart = (id, range) => "https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(PRICES[id]) + "?range=" + range + "&interval=1d";

function plain(s) {
  const one = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]*>/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => { try { return e[0] === "#" ? String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1)) : one[e] || m; } catch (x) { return ""; } }).replace(/\s+/g, " ").trim();
}
/* title, summary, link and date of each item, the newest first */
export function parseRss(xml) {
  return [...String(xml).matchAll(/<item[\s>]([\s\S]*?)<\/item>/g)].map(m => {
    const tag = n => { const x = new RegExp("<" + n + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + n + ">").exec(m[1]); return x ? plain(x[1]) : ""; };
    return { t: tag("title"), x: tag("description").slice(0, 300), u: tag("link").replace(/^http:/, "https:"), at: Date.parse(tag("pubDate")) || 0 };
  }).filter(x => x.t && /^https:\/\//.test(x.u)).sort((a, b) => b.at - a.at);
}
/* the last price, the close before it, the day it is for where it trades, and a year of closes */
export function parsePrice(j) {
  const r = j && j.chart && j.chart.result && j.chart.result[0], m = r && r.meta, v = m && m.regularMarketPrice;
  if (typeof v !== "number" || !m.regularMarketTime) return null;
  const day = t => new Date((t + (m.gmtoffset || 0)) * 1000).toISOString().slice(0, 10), d = day(m.regularMarketTime), c = (((r.indicators || {}).quote || [])[0] || {}).close || [];
  const h = (r.timestamp || []).map((t, i) => [day(t), c[i]]).filter(x => typeof x[1] === "number" && x[0] < d).slice(-259).map(x => [x[0], +x[1].toFixed(2)]);
  return { v, p: h.length ? h[h.length - 1][1] : null, d, t: m.regularMarketTime * 1000, h: h.concat([[d, v]]) };
}
/* every five minutes of the last trading day, as [moment, price] */
export function parseDay(j) { const r = j.chart.result[0], c = r.indicators.quote[0].close; return (r.timestamp || []).map((t, i) => [t * 1000, c[i]]).filter(x => typeof x[1] === "number").map(x => [x[0], +x[1].toFixed(2)]); }
export async function gather(old, get, now) {
  const news = {}, was = old || { news: {}, quotes: {} }, quotes = {}; let fresh = 0;
  await Promise.all(FEEDS.map(async f => {
    try { const r = parseRss(await get(f.u)).filter(x => !x.at || now - x.at < OLD); if (!r.length) throw 0; news[f.id] = r.slice(0, f.n).map(x => ({ k: f.k, s: f.s, ...x })); fresh++; }
    catch (e) { if (was.news[f.id]) news[f.id] = was.news[f.id]; }
  }).concat(Object.keys(PRICES).map(async id => {
    try { const q = parsePrice(JSON.parse(await get(chart(id, "1y")))); if (!q) throw 0; quotes[id] = { id, ...q }; fresh++; }
    catch (e) { if (was.quotes[id]) quotes[id] = was.quotes[id]; }
  })));
  return { at: fresh ? now : old ? old.at : 0, tried: now, news, quotes };
}
/* the prices of this moment. was: the last round, kept for whatever does not answer; Yahoo is asked once a minute at most */
export async function live(was, get, now, key) {
  const q = { ...(was ? was.q : {}) }, y = !was || now - was.y >= YAHOO, put = (id, x) => { if (x && typeof x.v === "number" && x.v > 0 && x.t) q[id] = { id, v: x.v, p: x.p || null, d: nyDay(x.t), t: x.t, live: !!x.live }; };
  const yahoo = async id => { const r = parsePrice(JSON.parse(await get(chart(id, "5d")))); if (r) put(id, r); };
  const jobs = [async () => { const [a, b] = await Promise.all(["ticker", "stats"].map(async w => JSON.parse(await get("https://api.exchange.coinbase.com/products/BTC-USD/" + w)))); put("btc", { v: +a.price, p: +b.open, t: Date.parse(a.time), live: true }); }];
  if (key) FUNDS.forEach(id => jobs.push(async () => { const r = JSON.parse(await get("https://finnhub.io/api/v1/quote?symbol=" + PRICES[id] + "&token=" + key)); put(id, { v: r.c, p: r.pc, t: r.t * 1000, live: true }); }));
  if (y) (key ? INDEXES : INDEXES.concat(FUNDS)).forEach(id => jobs.push(() => yahoo(id)));
  await Promise.all(jobs.map(j => j().catch(() => {})));
  return { at: now, y: y ? now : was.y, q };
}
/* the calendar: dates twice a day, figures as they come out */
export async function econ(old, get, now, key) {
  let c = old || { at: 0, list: [] };
  if (now - c.at > 12 * 36e5) { const had = c.list, s = await schedule(get, now, key, had); c = { at: s.ok ? now : now - 11 * 36e5, list: s.list.map(e => ({ ...had.find(x => x.id === e.id && nyDay(x.at) === nyDay(e.at)), ...e })) }; }
  if (key) await figures(c.list, get, now, key, 22);
  return c;
}
/* one story can sit in two feeds: the first keeps it */
export function answer(s) {
  const seen = {};
  return { v: 1, at: s.at, quotes: Object.values(s.quotes), macro: [], curve: null, cal: shown(s.cal ? s.cal.list : []), keys: s.keys,
    news: FEEDS.flatMap(f => s.news[f.id] || []).filter(n => { const u = n.u.split("?")[0]; return seen[u] ? false : (seen[u] = true); }) };
}

export default { async fetch(req, env) { return env.STORE.get(env.STORE.idFromName("me")).fetch(req); } };

/* same time whether the first letter or the last is wrong */
async function same(a, b) {
  const [x, y] = await Promise.all([a, b].map(v => crypto.subtle.digest("SHA-256", new TextEncoder().encode(v))));
  const p = new Uint8Array(x), q = new Uint8Array(y); let d = 0;
  for (let i = 0; i < p.length; i++) d |= p[i] ^ q[i];
  return d === 0;
}
async function load(url) {
  const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (compatible; personal feed reader)" }, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.text();
}
export class Store {
  constructor(ctx, env) { this.db = ctx.storage; this.env = env; this.run = this.ask = this.now = null; this.push = new Push(ctx.storage, env); this.held = new Map(); }
  alarm() { return this.push.tick(Date.now()); }
  async fetch(req) {
    const url = new URL(req.url), route = req.method + " " + url.pathname;
    const head = { "cache-control": "no-store", "access-control-allow-origin": new URL(this.env.APP_URL).origin, "vary": "Origin", "x-content-type-options": "nosniff" };
    const json = (o, status) => new Response(JSON.stringify(o), { status: status || 200, headers: { ...head, "content-type": "application/json" } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...head, "access-control-allow-methods": "GET, POST", "access-control-allow-headers": "authorization, content-type", "access-control-max-age": "86400" } });
    if (route === "GET /") return new Response("The Ascend news connector is running.\n", { headers: { ...head, "content-type": "text/plain; charset=utf-8" } });
    const key = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
    if (!this.env.APP_KEY || this.env.APP_KEY.length < 20) return json({ error: "setup" }, 500);
    if (!(await same(key, this.env.APP_KEY))) return json({ error: "key" }, 401);
    if (route === "POST /calendar") return calendar(req, head, json);
    if (/^\/push(\/|$)/.test(url.pathname)) return this.push.fetch(route, req, json);
    if (url.pathname.startsWith("/canvas")) return canvas(req, route, this.db, json);
    if (url.pathname.startsWith("/gemini")) return gemini(req, route, this.db, json);
    if (route === "GET /live") {
      if (!this.now || Date.now() - this.now.at >= LIVE) { this.ask = this.ask || live(this.now, load, Date.now(), this.env.FINNHUB_KEY).then(n => { this.now = n; }).finally(() => { this.ask = null; }); await this.ask; }
      return json({ at: this.now.at, quotes: Object.values(this.now.q) });
    }
    if (route === "GET /day") {
      const id = url.searchParams.get("id"); if (!Object.hasOwn(PRICES, id)) return json({ error: "path" }, 404);
      try { return json({ id, h: parseDay(JSON.parse(await load("https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(PRICES[id]) + "?range=1d&interval=5m"))) }); } catch (e) { return json({ error: "sources" }, 502); }
    }
    if (route === "GET /holdings") return json({ quotes: await holdings(tickers(url.searchParams.get("s")), this.held, load, Date.now(), parsePrice) });
    if (route !== "GET /latest") return json({ error: "path" }, 404);
    /* two devices asking at once share one round of fetches */
    this.run = this.run || this.latest().finally(() => { this.run = null; });
    const s = await this.run;
    return s.at || s.cal.list.length ? json(answer(s)) : json({ error: "sources" }, 502);
  }
  async latest() {
    const now = Date.now(), was = await this.db.get("last"), cal = await this.db.get("cal"), key = this.env.FRED_KEY || "";
    const s = !was || now - was.tried > FRESH ? await gather(was, load, now) : was, next = await econ(cal && cal.key === !!key ? cal : null, load, now, key);
    next.key = !!key; await this.db.put({ last: s, cal: next });
    return { ...s, at: Math.max(s.at, next.at && key ? now : 0), cal: next, keys: { fred: !!key, finnhub: !!this.env.FINNHUB_KEY } };
  }
}
