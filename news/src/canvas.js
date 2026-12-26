/* Canvas: your courses, how each weights its grade, and your scores. It only ever reads.
   The access token opens the whole Canvas account, so it is kept here, in this connector's own storage, and is never sent
   back to the app. It goes to the school's address it was entered with and nowhere else. Schools limit how long one lasts,
   so an ended token is told apart from everything else that can go wrong.
   POST /canvas/setup  (key) body: {"url": the school's Canvas address, "token"}. Tries it, then keeps it
   POST /canvas/forget (key) forgets both, and the copy of the grades
   GET  /canvas        (key) { at, host, courses: [{ id, code, name, now, weighted, groups: [{ id, n, w, drop, scores: [{ id, n, got, of, at }] }] }] }
   or { error }: none (not set up), url, token (refused or ended), sources (Canvas did not answer) */
import { calendarUrl } from "./calendar.js";
const FRESH = 15 * 60 * 1000, PAGES = 3, COURSES = 12, UA = "Ascend-personal-grade-reader/1.0";
class Stop extends Error {}

/* the site itself, from whatever page of it was pasted */
export function canvasHost(s) { const u = calendarUrl(/^https?:/i.test(String(s).trim()) ? s : "https://" + String(s).trim()); return u ? u.origin : null; }
const num = x => typeof x === "number" && isFinite(x) ? x : null;
/* one list, page after page. The next page has to be on the same site, or the token would leave it */
async function list(host, path, token, get) {
  const out = []; let u = host + "/api/v1/" + path;
  for (let i = 0; u && i < PAGES; i++) {
    const r = await get(u, { redirect: "manual", headers: { authorization: "Bearer " + token, accept: "application/json", "user-agent": UA } });
    if (r.status === 401) throw new Stop("token");
    if (r.status >= 300 && r.status < 400) throw new Stop("url");   /* the site moved, and the token does not follow it */
    if (!r.ok) throw new Stop(r.status === 403 || r.status === 404 ? "refused" : "sources");
    const j = await r.json(); if (!Array.isArray(j)) throw new Stop("sources"); out.push(...j);
    const m = /<([^>]+)>;\s*rel="next"/.exec(r.headers.get("link") || ""); u = m && new URL(m[1]).origin === host ? m[1] : null;
  }
  return out;
}
/* what counts: graded, shown to the student, worth points, and not excused or left out of the final grade */
export function readGroup(g) {
  const R = g.rules || {}, scores = (g.assignments || []).map(a => { const s = a.submission || {}, got = num(s.score), of = num(a.points_possible);
    return got == null || !(of > 0) || s.excused || s.workflow_state !== "graded" || a.omit_from_final_grade || a.grading_type === "not_graded" ? null : { id: String(a.id), n: String(a.name || "").slice(0, 80), got, of, at: Date.parse(s.graded_at || "") || 0 }; }).filter(Boolean);
  return { id: String(g.id), n: String(g.name || "").slice(0, 60), w: num(g.group_weight) || 0, drop: num(R.drop_lowest) || 0, scores };
}
export async function gradesFrom(host, token, get, now) {
  const all = (await list(host, "courses?enrollment_state=active&enrollment_type=student&include[]=total_scores&per_page=100", token, get)).filter(c => c && c.id && c.name && !c.access_restricted_by_date).slice(0, COURSES);
  const courses = (await Promise.all(all.map(async c => {
    try {
      const e = (c.enrollments || [])[0] || {}, groups = await list(host, "courses/" + encodeURIComponent(c.id) + "/assignment_groups?include[]=assignments&include[]=submission&per_page=100", token, get);
      return { id: String(c.id), code: String(c.course_code || ""), name: String(c.name), now: num(e.computed_current_score), weighted: !!c.apply_assignment_group_weights, groups: groups.map(readGroup) };
    } catch (e) { if (e.message === "refused") return null; throw e; }   /* a course that hides its assignments is left out, not a reason to lose the rest */
  }))).filter(Boolean);
  return { at: now, host, courses };
}
const pull = (u, o) => fetch(u, { ...o, signal: AbortSignal.timeout(20000) });
const why = e => e instanceof Stop ? e.message === "refused" ? "sources" : e.message : "sources";
export async function canvas(req, route, db, json, get = pull, now = Date.now()) {
  if (route === "POST /canvas/forget") { await db.delete(["canvas:site", "canvas:last"]); return json({ ok: true }); }
  if (route === "POST /canvas/setup") {
    let b; try { const t = await req.text(); b = t.length < 4000 ? JSON.parse(t) : null; } catch (e) { b = null; }
    const host = b && canvasHost(b.url || ""), token = b && typeof b.token === "string" ? b.token.trim() : ""; if (!host) return json({ error: "url" }, 400); if (!/^[\w~.-]{20,300}$/.test(token)) return json({ error: "token" }, 400);
    try { const last = await gradesFrom(host, token, get, now); await db.put({ "canvas:site": { host, token }, "canvas:last": last }); return json(last); } catch (e) { return json({ error: why(e) }, 502); }
  }
  if (route !== "GET /canvas") return json({ error: "path" }, 404);
  const site = await db.get("canvas:site"), last = await db.get("canvas:last"); if (!site) return json({ error: "none" }, 404);
  if (last && now - last.at < FRESH) return json(last);
  try { const next = await gradesFrom(site.host, site.token, get, now); await db.put({ "canvas:last": next }); return json(next); } catch (e) { return json({ error: why(e) }, 502); }
}
