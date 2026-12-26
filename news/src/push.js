/* Reminders on your phone. The app works out what to remind you of and when, and locks each message for each of your devices
   before it comes here (the Web Push standard's own encryption, RFC 8291). So this service holds times and scrambled text: it
   cannot read a reminder, and neither can Apple's or Google's push service, which passes it on.

   GET  /push       (key) the public key a device signs up with, the devices, and how far ahead reminders are set
   POST /push/on    (key) { sub, name }        this device wants reminders
   POST /push/off   (key) { id }               and now it does not
   POST /push/plan  (key) { max, full, items: [{ id, day, at, exp, to: { device: message } }] }   everything still to come, in place of the last plan
   POST /push/test  (key) { id, body }         one message now, outside the daily limit

   The limit is kept here too: at most `max` a day, and one with the same id is never sent twice, however often the plan is
   replaced. Everything lives in the connector's Durable Object, whose one alarm is set for the next reminder. */

const DAY = 864e5, MAX_ITEMS = 200, MAX_SUBS = 10, MAX_BYTES = 1500000, TRIES = 4;
/* only the browsers' own push services */
const SERVICES = /^https:\/\/([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)\//;
const enc = s => new TextEncoder().encode(s);
export const b64u = b => btoa(Array.from(new Uint8Array(b), x => String.fromCharCode(x)).join("")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const unb64u = s => Uint8Array.from(atob(String(s).replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const num = x => typeof x === "number" && isFinite(x), str = (x, n) => typeof x === "string" && x.length > 0 && x.length <= n;

export class Push {
  constructor(db, env) { this.db = db; this.env = env; this.s = null; }
  /* read once, then changed in memory without a pause in between, so a plan arriving while the alarm is sending loses nothing */
  async load() {
    if (!this.s) this.s = (async () => ({ keys: await this.db.get("push:keys"), subs: await this.db.get("push:subs") || {}, plan: await this.db.get("push:plan") || { at: 0, max: 3, full: false, items: [] }, sent: await this.db.get("push:sent") || {} }))().catch(e => { this.s = null; throw e; });
    return this.s;
  }
  save(s, ...parts) { return this.db.put(Object.fromEntries(parts.map(p => ["push:" + p, s[p]]))); }
  /* the connector's own signing keys, made the first time they are needed */
  async keys(s) {
    if (s.keys) return s.keys;
    this.making = this.making || (async () => {
      const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
      s.keys = { pub: b64u(await crypto.subtle.exportKey("raw", k.publicKey)), jwk: await crypto.subtle.exportKey("jwk", k.privateKey), jwt: {} }; await this.save(s, "keys");
    })();
    await this.making; return s.keys;
  }
  /* who is sending, signed, for one push service. Kept for half a day: Apple asks senders not to renew it more than hourly */
  async token(s, origin, now) {
    const k = await this.keys(s), had = k.jwt[origin]; if (had && had.exp - now > 36e5) return had.t;
    const exp = now + DAY / 2, head = b64u(enc(JSON.stringify({ typ: "JWT", alg: "ES256" }))) + "." + b64u(enc(JSON.stringify({ aud: origin, exp: Math.floor(exp / 1000), sub: this.env.APP_URL })));
    const key = await crypto.subtle.importKey("jwk", k.jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]), t = head + "." + b64u(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc(head)));
    k.jwt[origin] = { t, exp }; await this.save(s, "keys"); return t;
  }
  /* one message to one device: "ok", "gone" (the device signed out), "later" (worth another try) or "no" */
  async send(s, id, body, ttl, now) {
    const d = s.subs[id]; if (!d) return "gone"; let r;
    try {
      const t = await this.token(s, new URL(d.url).origin, now);
      r = await fetch(d.url, { method: "POST", redirect: "manual", signal: AbortSignal.timeout(15000), body: unb64u(body), headers: { "authorization": "vapid t=" + t + ", k=" + s.keys.pub, "content-encoding": "aes128gcm", "content-type": "application/octet-stream", "ttl": String(Math.max(60, Math.round(ttl / 1000))), "urgency": "high" } });
    } catch (e) { return "later"; }
    if (r.body) r.body.cancel().catch(() => {});
    if (s.subs[id] !== d) return r.ok ? "ok" : "gone";
    if (r.ok) { d.last = now; d.err = 0; return "ok"; }
    if (r.status === 404 || r.status === 410) { delete s.subs[id]; return "gone"; }
    d.err = r.status; return r.status === 429 || r.status >= 500 ? "later" : "no";
  }
  /* wake for the next reminder */
  async wake(s) { const next = s.plan.items.reduce((a, i) => Math.min(a, i.next || i.at), Infinity); if (next < Infinity) await this.db.setAlarm(Math.max(next, Date.now() + 1000)); else await this.db.deleteAlarm(); }
  async tick(now) {
    const s = await this.load();
    for (;;) {
      const i = s.plan.items.findIndex(x => (x.next || x.at) <= now + 5000); if (i < 0) break;
      const it = s.plan.items.splice(i, 1)[0], n = Object.values(s.sent).filter(x => x.day === it.day).length;
      if (now >= it.exp || !it.tries && (s.sent[it.id] || n >= s.plan.max)) continue;
      s.sent[it.id] = { day: it.day, at: now };   /* noted before it goes: a crash may lose one, but never repeats one */
      await this.save(s, "sent", "plan");
      const got = await Promise.all(Object.keys(it.to).map(async id => [id, await this.send(s, id, it.to[id], it.exp - now, now)])), again = got.filter(g => g[1] === "later").map(g => g[0]), tries = (it.tries || 0) + 1, next = now + tries * tries * 60000;
      /* a service that is down is asked again, for the devices it missed */
      if (again.length && tries < TRIES && next < it.exp) s.plan.items.push({ ...it, tries, next, to: Object.fromEntries(again.map(id => [id, it.to[id]])) });
      else if (!got.some(g => g[1] === "ok") && !it.tries) delete s.sent[it.id];   /* it reached nobody, so it does not use up the day */
    }
    Object.keys(s.sent).forEach(k => { if (now - s.sent[k].at > 4 * DAY) delete s.sent[k]; });
    await this.save(s, "subs", "plan", "sent"); await this.wake(s);
  }
  async fetch(route, req, json) {
    const s = await this.load(), now = Date.now();
    if (route === "GET /push") {
      const k = await this.keys(s), I = s.plan.items;
      return json({ key: k.pub, devices: Object.entries(s.subs).map(([id, d]) => ({ id, name: d.name, p256dh: d.p256dh, auth: d.auth, last: d.last || 0, err: d.err || 0 })), at: s.plan.at, full: s.plan.full, left: I.length, until: I.reduce((a, i) => Math.max(a, i.at), 0) });
    }
    if (!/^POST \/push\/(on|off|plan|test)$/.test(route)) return json({ error: "path" }, 404);
    let b; try { const t = await req.text(); if (t.length > MAX_BYTES) return json({ error: "big" }, 413); b = JSON.parse(t); } catch (e) { b = null; }
    if (!b || typeof b !== "object") return json({ error: "body" }, 400);
    if (route === "POST /push/on") {
      const u = b.sub && b.sub.endpoint, k = b.sub && b.sub.keys || {}; if (!str(u, 1000) || !SERVICES.test(u) || !str(k.p256dh, 100) || !str(k.auth, 40)) return json({ error: "body" }, 400);
      const id = b64u(await crypto.subtle.digest("SHA-256", enc(u))).slice(0, 16); if (!s.subs[id] && Object.keys(s.subs).length >= MAX_SUBS) return json({ error: "devices" }, 409);
      s.subs[id] = { ...s.subs[id], url: u, p256dh: k.p256dh, auth: k.auth, name: str(b.name, 60) ? b.name : "Device", err: 0 }; await this.save(s, "subs"); return json({ id });
    }
    if (route === "POST /push/off") { delete s.subs[b.id]; await this.save(s, "subs"); return json({ ok: true }); }
    if (route === "POST /push/test") {
      if (!Object.hasOwn(s.subs, b.id) || !str(b.body, 6000)) return json({ error: "gone" }, 404);
      const got = await this.send(s, b.id, b.body, 6e5, now); await this.save(s, "subs"); return got === "ok" ? json({ ok: true }) : json({ error: got === "gone" ? "gone" : "push", status: s.subs[b.id] && s.subs[b.id].err || 0 }, 502);
    }
    const good = Array.isArray(b.items) && b.items.length <= MAX_ITEMS && b.items.every(i => i && str(i.id, 60) && str(i.day, 10) && num(i.at) && num(i.exp) && i.to && typeof i.to === "object" && Object.values(i.to).every(x => str(x, 6000)));
    if (!good) return json({ error: "body" }, 400);
    /* one being tried again stays; the rest is replaced */
    const trying = s.plan.items.filter(i => i.tries);
    s.plan = { at: now, max: Math.max(1, Math.min(8, Math.round(+b.max) || 3)), full: !!b.full, items: trying.concat(b.items.filter(i => i.exp > now && i.at > now - 6e4 && !s.sent[i.id]).map(i => ({ id: i.id, day: i.day, at: i.at, exp: i.exp, to: i.to }))) };
    await this.save(s, "plan"); await this.wake(s); return json({ ok: true, left: s.plan.items.length });
  }
}
