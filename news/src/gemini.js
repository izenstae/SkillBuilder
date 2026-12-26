/* Gemini, the exchange: how much Bitcoin an account holds, and what it was paid in rewards. It only ever reads.
   A key is taken only if Gemini itself says it is an Auditor key and nothing more: that role cannot be combined with another,
   and it cannot trade or withdraw. The key and its secret are kept here, in this connector's own storage. They are never sent
   back to the app, and go to api.gemini.com only.
   POST /gemini/setup  (key) body: {"key", "secret", "cost"}. Checks the key, then keeps it. cost: what the Bitcoin there cost, or null
   POST /gemini/forget (key) forgets the key and everything read with it
   GET  /gemini        (key) { at, since, q0, c0, q, more, rewards: [{ id, at, q, p }] }
     q the Bitcoin there now, q0 and c0 the amount and its cost when it was connected (since), rewards those paid since then, each
     with what one bitcoin was worth in that hour (p, null until known), more: there is another page of them to ask for
   or { error }: none (not set up), format, master, role (it can do more than look), refused, sources (Gemini did not answer).
     With refused and sources comes why: Gemini's own one-word reason, or the number its answer came with */
const HOST = "https://api.gemini.com", FRESH = 5 * 60 * 1000, PAGE = 50, KEEP = 1000, BACK = 3 * 864e5, HOUR = 36e5;
class Stop extends Error { constructor(m, why) { super(m); this.why = why || ""; } }
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))), sats = x => Math.round(x * 1e8) / 1e8;
/* every call carries a number, and a key is made with one of two rules for it: the time in seconds, within 30 of Gemini's clock (what
   Gemini recommends), or any number higher than the last one. Nothing says which rule a key has. Seconds that keep going up suit both;
   when they are refused, the key has seen higher numbers, and milliseconds are higher still. The one that worked is kept with the key */
const last = { s: 0, ms: 0 }, nonce = unit => { const t = unit === "s" ? Math.floor(Date.now() / 1000) : Date.now(); return last[unit] = Math.max(t, Math.min(last[unit] + 1, t + 20)); };

export async function sign(text, secret) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-384" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, "0")).join("");
}
async function ask(path, more, site, get) {
  const unit = site.unit || "s";
  try { return await once(path, more, site, get, unit); } catch (e) {
    if (!(e instanceof Stop) || !/nonce/i.test(e.why)) throw e;
    const other = unit === "s" ? "ms" : "s", r = await once(path, more, site, get, other); site.unit = other; return r;
  }
}
async function once(path, more, site, get, unit) {
  const body = b64(JSON.stringify({ request: path, nonce: nonce(unit), ...more }));
  const r = await get(HOST + path, { method: "POST", redirect: "manual", headers: { "content-type": "text/plain", "cache-control": "no-cache", "x-gemini-apikey": site.key, "x-gemini-payload": body, "x-gemini-signature": await sign(body, site.secret) } });
  if (r.ok) return r.json();
  let why = ""; try { why = String((await r.json()).reason || "").replace(/\W/g, "").slice(0, 40); } catch (e) {}
  /* a refusal that is not in Gemini's own words is something in between, and says nothing about the key */
  throw new Stop(why && r.status !== 429 && r.status < 500 && !/nonce|ratelimit|maintenance/i.test(why) ? "refused" : "sources", why || "HTTP" + r.status);
}
/* only a key that can look and do nothing else: every other permission Gemini lists has to be off, one it adds later included */
export function onlyLooks(r) { return !!r && r.isAuditor === true && Object.keys(r).every(k => k === "isAuditor" || !/^is[A-Z]/.test(k) || r[k] === false); }
export function bitcoin(list) { return sats((Array.isArray(list) ? list : []).filter(b => b && b.currency === "BTC" && +b.amount > 0).reduce((a, b) => a + +b.amount, 0)); }
export function rewardsIn(list) {
  return list.filter(t => t && t.type === "Reward" && t.currency === "BTC" && t.status !== "Pending" && +t.amount > 0 && +t.timestampms > 0 && /^\d+$/.test(String(t.eid))).map(t => ({ id: String(t.eid), at: +t.timestampms, q: +t.amount, p: null }));
}
/* what one bitcoin was worth in the hour of each reward, from Coinbase, which is asked for a stretch of hours and told nothing else */
export async function priced(list, get, now) {
  for (let i = 0; i < 3; i++) {
    const open = list.filter(r => r.p == null && !r.no); if (!open.length) break;
    const from = Math.floor(Math.min(...open.map(r => r.at)) / HOUR) * HOUR, to = Math.min(from + 280 * HOUR, now);
    let by = {};
    try {
      const r = await get("https://api.exchange.coinbase.com/products/BTC-USD/candles?granularity=3600&start=" + new Date(from - HOUR).toISOString() + "&end=" + new Date(to).toISOString(), { headers: { "user-agent": "Ascend-personal-reader/1.0" } });
      if (!r.ok) break; (await r.json()).forEach(c => { if (+c[4] > 0) by[c[0] * 1000] = +c[4]; });
    } catch (e) { break; }
    /* the hour itself, or the one before it when it has only just begun */
    open.filter(r => r.at < from + 280 * HOUR).forEach(r => { const h = Math.floor(r.at / HOUR) * HOUR, p = by[h] || by[h - HOUR]; if (p) r.p = p; else r.no = true; });
  }
  list.forEach(r => { delete r.no; }); return list;
}
/* one look: the balance, and the next page of what came in. Gemini allows one such page every five seconds */
export async function look(site, was, get, now) {
  const q = bitcoin(await ask("/v1/balances", {}, site, get)), from = was ? was.next : site.since;
  const page = await ask("/v2/transfers", { currency: "BTC", timestamp: from, limit_transfers: PAGE }, site, get); if (!Array.isArray(page)) throw new Stop("sources");
  const by = {}; (was ? was.rewards : []).forEach(r => { by[r.id] = { ...r }; }); rewardsIn(page).forEach(r => { if (r.at > site.since && !by[r.id]) by[r.id] = r; });
  const newest = Math.max(from, ...page.map(t => +t.timestampms || 0)), more = page.length >= PAGE && newest > from;
  /* look a few days back each time, for one that was still pending */
  return { at: now, q, more, next: more ? newest : Math.max(site.since, newest - BACK), rewards: await priced(Object.values(by).sort((a, b) => a.at - b.at).slice(-KEEP), get, now) };
}
const pull = (u, o) => fetch(u, { ...o, signal: AbortSignal.timeout(20000) });
const fail = e => e instanceof Stop ? { error: e.message, why: e.why } : { error: "sources", why: String(e && e.name || "").replace(/\W/g, "").slice(0, 40) }, say = (site, s) => ({ at: s.at, since: site.since, q0: site.q0, c0: site.c0, q: s.q, more: s.more, rewards: s.rewards });
export async function gemini(req, route, db, json, get = pull, now = Date.now()) {
  if (route === "POST /gemini/forget") { await db.delete(["gemini:site", "gemini:last"]); return json({ ok: true }); }
  const old = await db.get("gemini:site");
  if (route === "POST /gemini/setup") {
    let b; try { const t = await req.text(); b = t.length < 2000 ? JSON.parse(t) : null; } catch (e) { b = null; }
    const key = String(b && b.key || "").trim(), secret = String(b && b.secret || "").trim();
    if (/^master-/.test(key)) return json({ error: "master" }, 400);
    if (!/^account-\w{8,80}$/.test(key) || !/^[\w+/=-]{16,128}$/.test(secret)) return json({ error: "format" }, 400);
    const site = { key, secret, since: now, q0: 0, c0: b.cost > 0 && isFinite(b.cost) ? +b.cost : null };
    try {
      if (!onlyLooks(await ask("/v1/roles", {}, site, get))) return json({ error: "role" }, 400);
      /* a new key in place of an ended one goes on from where that one stopped */
      if (old) Object.assign(site, { since: old.since, q0: old.q0, c0: old.c0 });
      const s = await look(site, old ? await db.get("gemini:last") : null, get, now); if (!old) site.q0 = s.q;
      await db.put({ "gemini:site": site, "gemini:last": s }); return json(say(site, s));
    } catch (e) { return json(fail(e), 502); }
  }
  if (route !== "GET /gemini") return json({ error: "path" }, 404);
  if (!old) return json({ error: "none" }, 404);
  const unit = old.unit;
  const was = await db.get("gemini:last"); if (was && now - was.at < (was.more ? 5000 : FRESH)) return json(say(old, was));
  try {
    const s = await look(old, was, get, now), still = await db.get("gemini:site");
    if (!still) return json({ error: "none" }, 404);   /* disconnected on another device in the meantime */
    await db.put({ "gemini:last": s, ...(old.unit === unit ? {} : { "gemini:site": { ...still, unit: old.unit } }) }); return json(say(old, s));
  } catch (e) { return json(fail(e), 502); }
}
