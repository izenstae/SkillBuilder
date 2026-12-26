/* Calendar links. A calendar's private .ics link cannot be read by a web page directly, so the app sends it here with each
   request and gets the file back. Nothing is kept or logged: not the link, not the events.
   POST /calendar  (key) body: the link. Answers the file, or { error }:
     link     not an https link to a public host     refused  the calendar's own server said no (link turned off or wrong)
     notcal   what came back is not a calendar        big      over 5 MB        sources  its server did not answer */
const MOST = 5 * 1024 * 1024, HOPS = 5;

/* https, a named public host and the usual port: never an address inside a network */
export function calendarUrl(s) {
  let u; try { u = new URL(String(s || "").trim().replace(/^webcals?:/i, "https:")); } catch (e) { return null; }
  const h = u.hostname.toLowerCase().replace(/\.$/, "");
  if (u.protocol !== "https:" || u.port || u.username || u.password || !h.includes(".") || h.includes(":") || /^[\d.]+$/.test(h) || /(^|\.)(localhost|local|internal|lan|home|arpa)$/.test(h)) return null;
  u.hash = ""; return u;
}
export async function calendarText(link, get) {
  const fail = error => ({ error }); let u = calendarUrl(link), r; if (!u) return fail("link");
  try {
    for (let i = 0; ; i++) {
      r = await get(u.href); if (![301, 302, 303, 307, 308].includes(r.status)) break;
      const to = r.headers.get("location"); if (!to || i >= HOPS) return fail("sources");
      u = calendarUrl(new URL(to, u).href); if (!u) return fail("link");
    }
    if ([401, 403, 404, 410].includes(r.status)) return fail("refused");
    if (!r.ok || !r.body) return fail("sources");
    const parts = [], read = r.body.getReader(); let n = 0;
    for (;;) { const { done, value } = await read.read(); if (done) break; n += value.length; if (n > MOST) { read.cancel().catch(() => {}); return fail("big"); } parts.push(value); }
    const text = await new Blob(parts).text();
    return /^\s*BEGIN:VCALENDAR/i.test(text) ? { text } : fail("notcal");
  } catch (e) { return fail("sources"); }
}
export async function calendar(req, head, json) {
  const link = await req.text(); if (link.length > 4000) return json({ error: "link" }, 400);
  const c = await calendarText(link, u => fetch(u, { redirect: "manual", headers: { accept: "text/calendar", "user-agent": "Mozilla/5.0 (compatible; personal calendar reader)" }, signal: AbortSignal.timeout(20000) }));
  return c.error ? json(c, c.error === "link" ? 400 : 502) : new Response(c.text, { headers: { ...head, "content-type": "text/plain; charset=utf-8" } });
}
