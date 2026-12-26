/* Headless smoke test of the built hub with Playwright and the preinstalled Chromium:
   every route draws without a console error, a drill answers end to end, a checkpoint passes,
   the planner draws a day, the quant game runs, Math 340 runs inside the hub, PokerPro runs inside the hub's frame. */
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), PORT = +(process.env.PORT || 8765);
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
/* the hub's manifest and icons live in site/ and are copied to the root by the deploy; serve them from there */
const { sampleWorld, sampleLife, sampleSchwab, sampleMoney, sampleBank, sampleHealth } = require("./sample.js");   /* made-up news, prices, goals, tasks, holdings and health */
/* the moment every page starts at, and the one the sample data is made for: never this machine's own clock */
const SEED = +(process.env.TEST_SEED || 0), NOW = +(process.env.TEST_NOW || Date.UTC(2026, 11, 26, 16));
const server = http.createServer((q, s) => { let u = decodeURIComponent(q.url.split("?")[0]); if (u === "/world/latest.json") { s.writeHead(200, { "content-type": "application/json" }); s.end(JSON.stringify(sampleWorld(NOW))); return; } if (u.endsWith("/")) u += "index.html"; if (/^\/(manifest\.webmanifest|icon\.svg|icon-(180|512)\.png)$/.test(u)) u = "/site" + u; const fp = path.join(root, u); fs.readFile(fp, (e, b) => { if (e) { s.statusCode = 404; s.end("nf"); return; } s.setHeader("content-type", types[path.extname(fp)] || "application/octet-stream"); s.end(b); }); });
(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
  /* every page starts at the same moment with the same luck, as test/steady.js does for the suites; the nightly run changes both */
  const steady = async ctx => {
    await ctx.clock.install({ time: NOW });
    await ctx.addInitScript(a => { Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, (1 + Math.imul(SEED, 0x9E3779B1)) | 0);
  };
  const open = async opts => { const c = await browser.newContext(opts); await steady(c); return c.newPage(); };
  const page = await open({ viewport: { width: 1100, height: 900 } });
  const errors = [];
  page.on("pageerror", e => errors.push("pageerror: " + e.message));
  const cspHits = [];
  page.on("console", m => { if (/Content Security Policy/.test(m.text())) cspHits.push(m.text()); else if (m.type() === "error") errors.push("console: " + m.text()); });
  page.on("response", r => { if (r.status() === 404) errors.push("404: " + r.url()); });
  const base = "http://localhost:" + PORT + "/";
  let fails = 0, n = 0;
  const ok = (c, m) => { n++; if (!c) { fails++; console.log("  FAIL " + m); } };
  const go = async (hash) => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForTimeout(120); };
  const text = async () => (await page.textContent("#main")) || "";

  await page.goto(base + "#/home", { waitUntil: "load" });
  await page.waitForTimeout(300);
  ok((await text()).indexOf("Today") >= 0 || (await text()).indexOf("plan") >= 0, "home draws");
  const routes = ["#/calendar/week", "#/calendar/forecast", "#/calendar/month", "#/calendar/settings", "#/skills", "#/c/s63", "#/c/s63/learn", "#/c/s63/practice", "#/c/s63/apply", "#/c/s63/level", "#/c/s63/library", "#/c/s63/library/glossary", "#/school", "#/quant", "#/c/quant", "#/c/quant/practice", "#/c/quant/level", "#/c/quant/library", "#/c/quant/learn/qf_bayes",
    "#/school/math340", "#/school/math340/flashcards", "#/school/math340/practice", "#/school/math340/exam", "#/school/math340/reference", "#/school/math340/schedule", "#/school/math340/progress", "#/library/all", "#/library/glossary", "#/library/reading", "#/library/method", "#/sync", "#/method",
    "#/c/chess", "#/c/chess/practice", "#/c/chess/apply", "#/c/chess/apply/rush", "#/c/chess/level", "#/c/chess/library", "#/c/chess/library/glossary", "#/c/chess/library/reading",
    "#/c/sv", "#/c/sv/practice", "#/c/sv/apply", "#/c/sv/apply/listen", "#/c/sv/apply/write", "#/c/sv/apply/log", "#/c/sv/level", "#/c/sv/library",
    "#/c/stat455", "#/c/stat455/learn/st_logistic", "#/c/stat455/practice", "#/c/stat455/apply/timed", "#/c/stat455/level", "#/c/stat455/library", "#/c/stat455/library/glossary",
    "#/c/math250", "#/c/math250/syllabus", "#/c/math250/practice", "#/c/math250/apply/board", "#/c/math250/apply/timed", "#/c/math250/level", "#/c/math250/library", "#/c/math250/library/glossary",
    "#/c/he", "#/c/he/apply", "#/c/he/level", "#/c/es", "#/c/es/apply", "#/c/es/level"];
  for (const r of routes) { await go(r); const t = await text(); ok(t.length > 50 && t.indexOf("Something went wrong") < 0, "route " + r + " draws (" + t.slice(0, 60).replace(/\s+/g, " ") + ")"); }
  /* the front page and the pages behind it */
  await page.evaluate(() => { location.hash = "#/home"; }); await page.waitForTimeout(200); await page.evaluate(() => worldFetch(true)); await page.waitForTimeout(200);
  ok(await page.evaluate(() => ["#/tasks", "#/goals", "#/goals/checkin", "#/goals/quotes", "#/world", "#/world/markets", "#/world/calendar", "#/progress", "#/skills"].every(h => document.querySelector('.v-home a[href="' + h + '"]'))), "every part of the front page leads to its own page");
  await page.fill("#taskin", "Email the <b>registrar</b>"); await page.keyboard.press("Enter"); await page.waitForTimeout(80);
  ok(await page.evaluate(() => document.querySelector(".tasks .trow b").textContent === "Email the <b>registrar</b>" && document.activeElement.id === "taskin" && Object.keys(JSON.parse(localStorage.getItem("sb-life-v1")).todos).length === 1), "a task is added, saved and shown as typed");
  await page.click(".tasks .pck"); await page.waitForTimeout(550); ok(await page.evaluate(() => !!document.querySelector(".tasks .trow.done")), "and ticked off");
  await go("#/goals/new"); await page.fill("#gtitle", "Land an internship"); await page.selectOption("#garea", "career"); await page.click(".lform [type=submit]"); await page.waitForTimeout(120);
  await page.click(".gtop h2 a"); await page.waitForTimeout(120); ok(/Week by week/.test(await text()), "a goal has its page");
  await page.fill(".lstep input", "Draft the cover letter"); await page.selectOption(".lstep select >> nth=1", { index: 0 }); await page.click(".lstep button"); await page.waitForTimeout(120); await go("#/home");
  ok(await page.evaluate(() => /Draft the cover letter/.test(document.querySelector(".tasks").textContent) && weekPlan(Date.now()).rows[0].plan.blocks.some(b => b.kind === "step")), "its step for today is a task and a block in the plan");
  await go("#/goals/checkin"); await page.fill("#ci_ok", "secret words"); await page.fill("#ci_next", "Email first"); await page.click(".lform [type=submit]"); await page.waitForTimeout(120);
  ok(await page.evaluate(() => Object.values(LIFE.days)[0].ok === "secret words" && !syncOut(false).life), "a check-in is saved, and without a passphrase nothing of it goes to the sync");
  /* a synced file that cannot be read is never taken for an empty one and written over; a full storage keeps the token and says so if it cannot */
  const gist = await page.evaluate(async () => {
    const real = [window.fetch, sync.token, sync.gist, sync.login, STORE.set, STORE.del, lifeLock], bad = [], ck = (c, m) => { if (!c) bad.push(m); }, big = JSON.stringify(Object.assign(hsEmpty(), { later: "kept" }));
    let file = {}, raw = null, wrote = []; sync.token = "t"; sync.gist = "g"; sync.login = "me";
    window.fetch = async (u, o) => { if (/^https:\/\/raw/.test(u)) { if (!raw) throw new TypeError("Load failed"); return raw; } if (o && o.method === "PATCH") wrote.push(JSON.parse(JSON.parse(o.body).files[HS_FILE].content)); return new Response(JSON.stringify({ files: { [HS_FILE]: file } }), { status: 200 }); };
    const cut = { content: big.slice(0, 20), truncated: true, raw_url: "https://raw.example/x" };
    for (const [m, f, r] of [["the long file never came", cut, null], ["an error page came for it", cut, new Response("slow down", { status: 429 })], ["it is cut short", { content: big.slice(0, 20) }, null], ["it is not a store", { content: "null" }, null]]) {
      file = f; raw = r; await syncNow("test"); ck(!wrote.length && sync.state === "error" && /nothing was changed/.test(sync.msg), m); wrote = [];
    }
    lifeLock = { key: null, seen: null, over: 0 }; const box = document.createElement("div"); document.body.appendChild(box); drawLock(box); box.querySelector("input").value = "a long passphrase"; await box.querySelector("form").onsubmit({ preventDefault() {} }); ck(!lifeLock.key && /Sync has to work first/.test(box.textContent), "no second passphrase while the file is unreadable"); box.remove(); lifeLock = real[6];
    file = cut; raw = new Response(big, { status: 200 }); await syncNow("test"); ck(sync.state === "on" && wrote.length === 1 && wrote[0].later === "kept", "a long file is read whole and merged");
    let room = false; STORE.del = () => { room = true; }; STORE.set = (k, v) => { if (!room) throw new Error("full"); real[4](k, v); };
    syncSaveCfg(); ck(room && !storeLost && JSON.parse(STORE.get(SYNC_CFG_KEY)).token === "t", "room is made for the token");
    STORE.set = () => { throw new Error("full"); }; syncSaveCfg(); ck(storeLost && !document.querySelector("#saveBar").hidden && /forget your sync token/.test(document.querySelector("#saveBar").textContent), "it says when the token cannot be kept");
    window.fetch = real[0]; sync.token = real[1]; sync.gist = real[2]; sync.login = real[3]; STORE.set = real[4]; STORE.del = real[5]; clearTimeout(sync.timer); sync.state = "off"; sync.msg = ""; sync.remote = null; sync.held = null; sync.dirty = false; syncSaveCfg(); drawSyncPill(); ck(!storeLost, "and stops saying it");
    return bad.join("; ");
  });
  ok(!gist, "sync never writes over a file it could not read, and keeps its token: " + gist);
  /* a lost passphrase: a phone with nothing on it cannot quietly replace a fuller copy, and the way back works */
  const lost = await page.evaluate(async () => {
    const real = [hubReadGist, hubWriteGist, sync.token, sync.gist, sync.login, lifeLock, LIFE, STORE.get(LIFE_KEY)], bad = [], ck = (c, m) => { if (!c) bad.push(m); }, D = {}; let file = null, at = "";
    hubReadGist = async () => hsNorm(JSON.parse(file || "{}")); hubWriteGist = async (t, g, st) => { file = JSON.stringify(st); }; sync.token = "t"; sync.gist = "g"; sync.login = "me";
    const be = n => { if (at) D[at] = [lifeLock, LIFE, lifeOldDone, sync.remote]; at = n; [lifeLock, LIFE, lifeOldDone, sync.remote] = D[n] || [{ key: null, seen: null, over: 0 }, lfNew(), 0, null]; STORE.set(LIFE_KEY, JSON.stringify(LIFE)); lifeBox = null; };
    const box = () => { const x = document.createElement("div"); document.body.appendChild(x); drawLock(x); x.b = r => [...x.querySelectorAll("button")].find(b => r.test(b.textContent)); return x; };
    const say = async (x, w) => { const f = x.querySelector("form"); f.querySelector("input").value = w; await f.onsubmit({ preventDefault() {} }); }, enter = async w => { const x = box(); await say(x, w); x.remove(); }, n = () => lfList(LIFE, "txns").length, aside = () => !!JSON.parse(file).lifeOld;
    const reset = async w => { await syncNow("test"); const x = box(); x.b(/I lost it/).click(); const t = x.textContent; x.b(/Start again/).click(); ck(lifeState() === "locked", "one press does nothing"); x.b(/far less|Replace the synced/).click(); x.remove(); await enter(w); return t; };
    be("mac"); for (let i = 0; i < 60; i++) LIFE.txns["t" + i] = { id: "t" + i, n: "Store", v: -i, d: "2026-01-02", at: 5 }; STORE.set(LIFE_KEY, JSON.stringify(LIFE)); await enter("first passphrase");
    be("phone"); const t = await reset("second passphrase"); ck(/still shows your goals and finances/.test(t) && /holds much more/.test(t), "the warning"); ck(aside() && n() === 0, "the fuller copy is set aside");
    be("mac"); await syncNow("test"); ck(lifeState() === "locked" && n() === 60, "the Mac keeps its own"); await enter("second passphrase"); await syncNow("test"); ck(!aside(), "and tidies up");
    be("phone"); await syncNow("test"); ck(n() === 60, "the phone has it back");
    be("mac"); const c = box(); c.b(/Change passphrase/).click(); await say(c, "third passphrase"); c.remove(); ck(lifeState() === "open" && !aside() && n() === 60, "a changed passphrase");
    be("phone"); await syncNow("test"); ck(lifeState() === "locked", "asks for the new one"); await enter("third passphrase"); ck(lifeState() === "open" && n() === 60, "and opens with it");
    be("new"); await reset("fourth passphrase"); be("new2"); await reset("fifth passphrase"); ck(aside(), "two resets keep the fuller copy"); await enter("not the old one"); ck(n() === 0 && aside(), "a wrong old passphrase"); await enter("third passphrase"); ck(n() === 60 && !aside() && lifeState() === "open", "the old passphrase brings it back");
    hubReadGist = real[0]; hubWriteGist = real[1]; sync.token = real[2]; sync.gist = real[3]; sync.login = real[4]; lifeLock = real[5]; LIFE = real[6]; if (real[7]) STORE.set(LIFE_KEY, real[7]); else STORE.del(LIFE_KEY); STORE.del(LIFE_LOCK); lifeBox = null; lifeOldDone = 0; clearTimeout(sync.timer); sync.state = "off"; sync.remote = null; sync.held = null; sync.dirty = false; syncSaveCfg(); drawSyncPill();
    return bad.join("; ");
  });
  ok(!lost, "a lost passphrase never costs the fuller copy: " + lost);
  /* two devices and a stand-in for the gist: locked in the file, opened by the passphrase only, merged both ways */
  ok(await page.evaluate(async () => {
    const files = { file: null }, real = [hubReadGist, hubWriteGist, sync.token, sync.gist, sync.login]; hubReadGist = async () => hsNorm(JSON.parse(files.file || "{}")); hubWriteGist = async (t, g, st) => { files.file = JSON.stringify(st); }; sync.token = "t"; sync.gist = "g"; sync.login = "me"; const why = [], ck = (c, m) => { if (!c) why.push(m); };
    await syncNow("test"); ck(files.file.indexOf("secret words") < 0 && files.file.indexOf("internship") < 0 && !JSON.parse(files.file).life, "nothing before the passphrase");
    await lifeLockNew("correct horse battery"); await syncNow("test"); const one = files.file; ck(JSON.parse(one).life.box && one.indexOf("secret words") < 0 && one.indexOf("internship") < 0 && one.indexOf(lifeLock.key.raw) < 0, "locked in the file");
    await syncNow("test"); ck(JSON.stringify(JSON.parse(files.file).life) === JSON.stringify(JSON.parse(one).life), "not rewritten when nothing changed");
    const mine = [LIFE, lifeLock]; LIFE = lfNew(); lifeLock = { key: null, seen: null, over: 0 }; STORE.set(LIFE_KEY, JSON.stringify(LIFE)); lifePut("todos", "ph", { text: "From the phone", due: "", done: "" });
    await syncNow("test"); ck(lifeState() === "locked" && JSON.stringify(JSON.parse(files.file).life) === JSON.stringify(JSON.parse(one).life) && LIFE.todos.ph && !Object.keys(LIFE.goals).length, "a new device leaves it alone until it is unlocked");
    ck(!(await lifeUnlock("wrong words here")), "a wrong passphrase"); ck(await lifeUnlock("correct horse battery"), "the right one"); await syncNow("test");
    ck(Object.values(LIFE.goals)[0].title === "Land an internship" && Object.values(LIFE.days)[0].ok === "secret words" && LIFE.todos.ph, "both devices' items are here"); const back = await lifeFrom(JSON.parse(files.file).life); ck(back.life && back.life.todos.ph, "and in the file");
    lifeLock = { key: null, seen: null, over: 0 }; localStorage.removeItem("sb-life-lock-v1"); hubReadGist = real[0]; hubWriteGist = real[1]; sync.token = real[2]; sync.gist = real[3]; sync.login = real[4]; sync.state = "off"; sync.remote = null; clearTimeout(sync.timer); syncSaveCfg(); window.__why = why; return !why.length;
  }), "goals sync locked: " + await page.evaluate(() => (window.__why || []).join("; ")));
  /* capture, from any screen */
  await go("#/skills"); await page.click("#capture"); await page.fill("#capin", "Essay draft by tomorrow"); await page.keyboard.press("Enter"); await page.waitForTimeout(80);
  await page.click("#capture"); await page.fill("#capin", "A podcast on goalies"); await page.click("#capsheet .chip >> text=Idea"); await page.click("#capsheet .go"); await page.waitForTimeout(80);
  ok(await page.evaluate(() => { const T = Object.values(LIFE.todos), a = T.find(t => t.text === "Essay draft"), b = T.find(t => t.idea); return a && a.by && a.due === lfAdd(todayKey(), 1) && b && b.text === "A podcast on goalies" && !document.getElementById("capsheet").open && location.hash === "#/skills"; }), "a deadline and an idea are captured without leaving the page");
  ok(await page.evaluate(() => { const m = hsMergeAll(syncLocal(), Object.assign(hsEmpty(), { life: { goals: { z: { id: "z", title: "From the phone", area: "life", kind: "steps", ref: "", n: 0, on: "", done: "", at: 1 } } } })); return Object.keys(m.life.goals).length === 2; }), "goals from two devices merge");
  /* search, by mouse and by keys */
  await page.click("#findBtn"); ok(await page.evaluate(() => document.activeElement.id === "findin" && document.querySelectorAll(".ftile").length >= 9), "the search box opens ready to type, with the tracks below");
  await page.fill("#findin", "essay draft"); ok(await page.evaluate(() => /Essay draft/.test(document.querySelector('.frow[aria-selected="true"]').textContent)), "a task is found"); await page.keyboard.press("Enter"); await page.waitForTimeout(150);
  ok(await page.evaluate(() => location.hash === "#/tasks" && !document.getElementById("find").open && /Essay draft/.test(document.querySelector(".fhit").textContent)), "Enter opens its page at its row");
  await page.keyboard.press("/"); await page.fill("#findin", "gora"); await page.click(".frow >> nth=0"); await page.waitForTimeout(200); ok(await page.evaluate(() => /^#\/c\/sv\/learn\//.test(location.hash) && /göra/.test(document.querySelector(".fhit").textContent)), "a word without its accents opens its lesson at the word");
  await page.keyboard.press("Control+k"); await page.fill("#findin", "pot odds"); ok(await page.evaluate(() => { const h = [...document.querySelectorAll(".frow")].map(a => a.getAttribute("href")); return h.includes("#/poker/learn/price"); }), "poker's lessons are found too");
  await page.fill("#findin", "<img src=x>"); ok(await page.evaluate(() => !document.querySelector("#findlist img") && !!document.querySelector(".fnone")), "what is typed is shown as text"); await page.keyboard.press("Escape"); ok(await page.evaluate(() => !document.getElementById("find").open), "Escape closes it");
  ok((await page.evaluate(() => fndStatic().filter(x => x.kind === "page" && x.href.indexOf("#/poker") < 0).map(x => { history.replaceState(null, "", x.href); route(); const t = document.getElementById("main").textContent; return t.length < 40 || /went wrong|No such/.test(t) ? x.href : ""; }).filter(Boolean))).join(" ") === "", "every page search lists opens");
  for (const r of ["#/tasks", "#/goals", "#/goals/checkin", "#/goals/review", "#/goals/quotes", "#/goals/new", "#/world", "#/world/markets", "#/world/calendar", "#/world/setup", "#/world/n/y10", "#/world/n/spy", "#/world/e/pce", "#/world/e/fomc", "#/progress", "#/recovery", "#/health", "#/health/sleep", "#/health/training", "#/health/works", "#/health/setup", "#/goals/new/sleep"]) { await go(r); const t = await text(); ok(t.length > 60 && !/Something went wrong|undefined|NaN/.test(t) && await page.evaluate(() => !!document.querySelector("#main .vhead h1")), "page " + r); }
  /* grades: typed in, worked out, kept out of the open sync, and more time in the plan for the course that is behind */
  await go("#/school/grades"); ok(await page.evaluate(() => document.querySelectorAll(".gbig").length === 2 && /weights are not known/.test(document.getElementById("main").textContent)), "a card for each course, and one asks for its weights");
  await page.fill("#gs_math250", "lots"); await page.keyboard.press("Enter"); ok(await page.evaluate(() => !Object.keys(LIFE.scores).length && !document.querySelector(".gradd [role=alert]").hidden), "something that is no score is refused");
  await page.fill("#gs_math250", "16/20"); await page.keyboard.press("Enter"); await page.waitForTimeout(80);
  ok(await page.evaluate(() => /80%/.test(document.querySelector(".gbig .grnow").textContent) && /need 100%|need 10[0-9.]+%|out of reach|You need/.test(document.querySelector(".gbig .gtop p").textContent) && document.activeElement.id === "gs_math250" && !syncOut(false).life && Object.values(syncLocal().life.scores)[0].got === 16), "a score is saved and counted, in the backup and not in the open sync");
  ok(await page.evaluate(() => { const x = planToday().blocks.find(b => b.soft), hub = () => JSON.stringify(hubSnapshot()); if (!x || x.skill !== "school:math250" || schNeed.math250.min !== 30) return false; planMark(x); const y = planToday().blocks.find(b => b.soft), quiet = hub().indexOf(":more") < 0; planMark(y); return y.done && quiet && !planToday().blocks.find(b => b.soft).done; }), "ten points below the aim, the course gets extra practice, and its tick stays with the grades");
  await go("#/school/grades/math250"); await page.evaluate(() => { const i = document.querySelector(".grtry input"); i.value = 100; i.oninput(); }); ok(/85%/.test(await page.textContent(".grout2")), "the final can be tried out");
  await go("#/school/grades/new"); await page.fill("#grname", "Econ <b>300</b>"); await page.click(".lform [type=submit]"); await page.waitForTimeout(100); ok(await page.evaluate(() => document.querySelector("#main h1").textContent === "Econ <b>300</b>"), "a class of your own is added and shown as typed");
  await page.evaluate(() => { location.hash += "/edit"; }); await page.waitForTimeout(120); await page.click(".grrow:nth-child(1) .tdel"); ok(/70%/.test(await page.textContent(".lform .row .pnote")), "the weights are added up as they change");
  for (const r of ["#/school/grades", "#/school/grades/math250", "#/school/grades/math250/edit", "#/school/grades/stat455", "#/school/grades/stat455/edit", "#/school/grades/new", "#/school"]) { await go(r); await page.setViewportSize({ width: 390, height: 844 }); ok(await page.evaluate(() => document.documentElement.scrollWidth <= 391 && !/undefined|NaN|Something went wrong/.test(document.getElementById("main").textContent)), "page " + r + ", on a phone too"); await page.setViewportSize({ width: 1100, height: 900 }); }
  /* a stand-in connector: the news, a release that turns from coming to out, a live price */
  await page.evaluate(() => { const real = window.fetch; window.__fake = null; window.fetch = (u, o) => { const p = String(u); if (p.indexOf("https://t.workers.dev") !== 0) return real(u, o); if (!o || o.headers.authorization !== "Bearer " + "k".repeat(32)) return Promise.resolve(new Response('{"error":"key"}', { status: 401 })); return Promise.resolve(new Response(JSON.stringify(window.__fake(p)))); }; newsSave({ url: "https://t.workers.dev", key: "k".repeat(32) }); });
  await page.evaluate(w => { window.__w = w; window.__fake = p => /live$/.test(p) ? { at: Date.now(), quotes: [{ id: "spx", v: 7777.77, p: 7700, d: todayKey(), t: Date.now(), live: false }, { id: "spy", v: 777.77, p: 770, d: todayKey(), t: Date.now(), live: true }] } : window.__w; }, sampleWorld(NOW, true, false));
  await go("#/home"); await page.evaluate(() => worldFetch(true)); await page.waitForTimeout(250);
  ok(await page.evaluate(() => /7,778/.test(document.querySelector('[data-q="spx"]').textContent) && /\d:\d\d/.test(document.querySelector('[data-q="spx"] em').textContent) && !/live/.test(document.querySelector('[data-q="spx"]').textContent) && document.querySelectorAll(".hnews .story").length === 4), "index levels with their time, not called live, and headlines on the front page"); ok(await page.evaluate(() => [...document.querySelectorAll(".mband [data-q]")].map(a => a.dataset.q).join() === "spx,ndq,dji,rut,vix,y10"), "the front page shows indexes, not funds");
  ok(await page.evaluate(() => /PCE/.test(document.querySelector(".hecon").textContent) && !document.querySelector(".ev.out")), "the day's release is announced");
  await page.evaluate(w => { window.__w = w; }, sampleWorld(NOW, true, true)); await page.evaluate(() => worldFetch(true)); await page.waitForTimeout(250);
  ok(await page.evaluate(() => /2\.8%/.test(document.querySelector(".ev.out").textContent)), "and shows its figures once it is out");
  ok(await page.evaluate(() => { const P = WORLD.priv, q = P.quotes; P.quotes = q.filter(x => !/^(ndq|dji|rut)$/.test(x.id)); const ids = worldNums(worldNow(), 6).map(x => x.id); P.quotes = q; return ids.every(i => !/^(spy|qqq|dia|iwm|tlt|gld|uso|uup)$/.test(i)); }), "nor with a connector from before the three indexes");
  await go("#/world/markets"); await page.evaluate(() => worldLive()); await page.waitForTimeout(200); ok(await page.evaluate(() => /777\.77/.test(document.querySelector('[data-q="spy"]').textContent) && /live/.test(document.querySelector('[data-q="spy"]').textContent)), "the funds stay on Markets, live"); ok(await page.evaluate(() => document.querySelectorAll(".wg").length >= 10 && [...document.querySelectorAll(".wg")].every(a => a.querySelector("svg .ln, svg rect") && a.querySelector(".pnote").textContent)), "every number on Markets has its graph and a sentence");
  await go("#/world/e/pce"); ok(await page.evaluate(() => document.querySelectorAll(".wgraphs svg").length === 5 && !!document.querySelector(".wgraphs .ref")), "a release has a graph for each figure, against the Fed's aim"); ok(!(await page.evaluate(() => /NaN|undefined/.test(document.getElementById("main").innerHTML))), "and no broken points");
  /* the connections travel in the locked copy: a new device needs the token and the passphrase, and nothing else */
  await go("#/skills"); ok(await page.evaluate(async () => {
    const files = { file: null }, real = [hubReadGist, hubWriteGist, sync.token, sync.gist, sync.login, window.fetch], NK = "n".repeat(32), WK = "w".repeat(32), why = [], ck = (c, m) => { if (!c) why.push(m); }, rest = () => new Promise(r => setTimeout(r, 60)), file = () => JSON.parse(files.file).life, inside = async () => (await lifeFrom(file())).life.links;
    hubReadGist = async () => hsNorm(JSON.parse(files.file || "{}")); hubWriteGist = async (t, g, st) => { files.file = JSON.stringify(st); }; sync.token = "t"; sync.gist = "g"; sync.login = "me";
    let newsKeyNow = NK; window.fetch = (u, o) => { u = String(u); const k = o && o.headers && o.headers.authorization, a = (x, s) => Promise.resolve(new Response(JSON.stringify(x), { status: s || 200 })); if (u.indexOf("https://n.workers.dev") === 0) return k === "Bearer " + newsKeyNow ? a(window.__w) : a({ error: "key" }, 401); if (u.indexOf("https://w.workers.dev") === 0) return k === "Bearer " + WK ? a({ day: todayKey(), recovery: 61, slept: 7.1, need: 8.2 }) : a({ error: "key" }, 401); return real[5](u, o); };
    const now = () => ({ L: LIFE, k: lifeLock, n: STORE.get(NEWS_KEY), w: STORE.get(WHOOP_KEY) }), be = d => { LIFE = d ? d.L : lfNew(); lifeLock = d ? d.k : { key: null, seen: null, over: 0 }; lifeBox = null; STORE.set(LIFE_KEY, JSON.stringify(LIFE)); STORE.set(NEWS_KEY, d ? d.n : "{}"); STORE.set(WHOOP_KEY, d ? d.w : "{}"); worldBusy = false; };
    /* the Mac, set up by hand before any of this: no stamps */
    be({ L: lfNew(), k: { key: null, seen: null, over: 0 }, n: JSON.stringify({ url: "https://n.workers.dev", key: NK, state: "ok" }), w: JSON.stringify({ url: "https://w.workers.dev", key: WK, state: "ok", day: todayKey(), slept: 7.1, need: 8.2 }) });
    await syncNow("test"); ck(!file() && files.file.indexOf("workers.dev") < 0, "nothing goes without a passphrase");
    await lifeLockNew("correct horse battery"); await syncNow("test"); const t = files.file; ck(t.indexOf("workers.dev") < 0 && t.indexOf(NK) < 0 && t.indexOf(WK) < 0, "nothing readable in the file"); let I = await inside(); ck(I.news.key === NK && I.whoop.key === WK && !/slept|61/.test(JSON.stringify(I)), "both connections and no scores are in the locked part"); ck(newsCfg().state === "ok" && whoopCfg().day === todayKey(), "the Mac's own connections are left as they were");
    ck(JSON.stringify(syncLocal()).indexOf("workers.dev") < 0 && STORE.get(LIFE_KEY).indexOf("workers.dev") < 0, "a backup has no address"); await syncNow("test"); ck(JSON.stringify(file()) === JSON.stringify(JSON.parse(t).life), "not rewritten when nothing changed"); const mac = now();
    /* a new phone */
    be(null); newsKey(); whoopKey(); await syncNow("test"); ck(!newsCfg().url && !whoopCfg().url, "the token alone connects nothing"); await lifeUnlock("correct horse battery"); await syncNow("test"); await rest(); ck(newsCfg().url === "https://n.workers.dev" && newsCfg().state === "ok" && WORLD.priv, "the phone has the news"); ck(whoopCfg().key === WK && whoopCfg().state === "ok" && plReady[todayKey()] === 61, "and WHOOP"); const phone = now();
    /* an iPad set up by hand with the same connector and never locked, then unlocked */
    be({ L: lfNew(), k: { key: null, seen: null, over: 0 }, n: mac.n.replace(/,"shared.*$/, "}"), w: "{}" }); await syncNow("test"); await lifeUnlock("correct horse battery"); await syncNow("test"); await rest(); ck(newsCfg().state === "ok" && whoopCfg().state === "ok", "one set up by hand keeps its connection and gains the other");
    /* a key typed wrong on the phone stays there; the right new one reaches the Mac */
    be(phone); newsSave({ key: "x".repeat(32), state: "", set: linkStamp("news") }); worldBusy = false; await worldFetch(true); await syncNow("test"); ck(newsCfg().key[0] === "x" && (await inside()).news.key === NK, "a connection that does not work is not shared");
    newsKeyNow = "z".repeat(32); newsSave({ key: newsKeyNow, state: "", set: linkStamp("news") }); worldBusy = false; await worldFetch(true); await syncNow("test"); const phone2 = now(); be(mac); await syncNow("test"); await rest(); ck(newsCfg().key === newsKeyNow && newsCfg().state === "ok", "a changed key reaches the other device"); const mac2 = now();
    /* disconnected on one, gone on the other, and back again when set up anew */
    be(phone2); linkEnd("news"); await syncNow("test"); be(mac2); await syncNow("test"); await rest(); ck(!newsCfg().url && !WORLD.priv && whoopCfg().url, "disconnecting reaches the other device, and only that one connection");
    newsSave({ url: "https://n.workers.dev", key: newsKeyNow, state: "", set: linkStamp("news") }); worldBusy = false; await worldFetch(true); await syncNow("test"); I = await inside(); ck(newsCfg().state === "ok" && !I.news.del, "and it can be connected again");
    be(null); localStorage.removeItem("sb-life-lock-v1"); STORE.set(WHOOP_KEY, "{}"); readySet(todayKey(), null); hubReadGist = real[0]; hubWriteGist = real[1]; sync.token = real[2]; sync.gist = real[3]; sync.login = real[4]; window.fetch = real[5]; sync.state = "off"; sync.remote = null; clearTimeout(sync.timer); syncSaveCfg(); newsSave({ url: "https://t.workers.dev", key: "k".repeat(32) }); await worldFetch(true); window.__why = why; return !why.length;
  }), "connections sync locked: " + await page.evaluate(() => (window.__why || []).join("; ")));
  /* Canvas through the stand-in connector: connect, scores with a place, one without, a course added, an ended token, disconnect */
  await page.evaluate(() => { newsSave({ url: "", key: "" }); LIFE = lfNew(); STORE.set(LIFE_KEY, JSON.stringify(LIFE)); }); await go("#/school/grades"); ok(await page.evaluate(() => /Set up the connector/.test(document.getElementById("canvas").textContent)), "Canvas asks for the connector first");
  await page.evaluate(() => { const g = (id, n, w, scores) => ({ id, n, w, drop: 0, scores }), s = (id, n, got, of) => ({ id, n, got, of, at: Date.now() - 864e5 }); newsSave({ url: "https://t.workers.dev", key: "k".repeat(32) });
    window.__cv = { at: Date.now(), host: "https://school.instructure.com", courses: [{ id: "11", code: "MATH-250-01", name: "Calculus III", now: 88.4, weighted: true, groups: [g("1", "Quizzes", 25, [s("a", "Quiz <b>1</b>", 9, 10)]), g("2", "Midterm Exam", 25, [s("b", "Midterm", 80, 100)]), g("3", "Extras", 50, [s("c", "Puzzle", 1, 2)])] }, { id: "12", code: "ECON 300", name: "Econ <i>300</i>", now: 91, weighted: true, groups: [g("4", "Papers", 40, [s("d", "Paper", 45, 50)]), g("5", "Final", 60, [])] }] };
    window.__posts = []; window.__cvset = false; const real = window.fetch; window.__real = real; window.fetch = (u, o) => { const p = String(u).replace("https://t.workers.dev", ""); if (!/^\/canvas/.test(p)) return real(u, o); if (o.method === "POST") { window.__posts.push([p, o.body, Object.keys(o.headers).join()]); window.__cvset = p !== "/canvas/forget"; } const err = window.__cverr || (!window.__cvset && p === "/canvas" ? "none" : ""); return Promise.resolve(new Response(JSON.stringify(err ? { error: err } : p === "/canvas/forget" ? { ok: true } : window.__cv), { status: err ? 502 : 200 })); }; });
  await go("#/school"); await go("#/school/grades"); await page.waitForTimeout(100); await page.fill("#cvurl", "school.instructure.com"); await page.fill("#cvtoken", "secret-token-" + "x".repeat(20)); await page.click("#canvas [type=submit]"); await page.waitForTimeout(200);
  ok(await page.evaluate(() => window.__posts.length === 1 && window.__posts[0][2] === "authorization" && LIFE.scores.cva.p === "reading-quizzes" && LIFE.scores.cvb.p === "midterm" && !LIFE.scores.cvc && /85%/.test(document.querySelector(".gbig").textContent.replace(/\s/g, ""))), "Canvas is connected and the scores fill in");
  ok(await page.evaluate(() => Object.keys(localStorage).every(k => localStorage[k].indexOf("secret-token") < 0) && document.documentElement.outerHTML.indexOf("secret-token") < 0 && JSON.stringify(hubSnapshot()).indexOf("Quiz <b>1") < 0), "the token is kept nowhere, and grades stay out of the open sync");
  await page.click('#canvas button:has-text("Add")'); await page.waitForTimeout(100); ok(await page.evaluate(() => LIFE.classes.cv12.auto && document.querySelectorAll(".gbig").length === 3 && /Econ <i>300<\/i>/.test(document.getElementById("main").textContent)), "another Canvas course is added with its weights, its name as text");
  await go("#/school/grades/math250"); ok(await page.evaluate(() => /no place yet/.test(document.getElementById("main").textContent) && document.querySelectorAll(".trow .tdel").length === 0), "a group without a place is asked about"); await page.selectOption("#cvg3", "homework-presentations"); await page.waitForTimeout(100); ok(await page.evaluate(() => LIFE.scores.cvc.p === "homework-presentations" && !document.getElementById("cvg3")), "and goes where it is sent");
  await page.click("text=Use Canvas's weights"); await page.click("text=Replace the weights here"); await page.waitForTimeout(100); ok(await page.evaluate(() => LIFE.classes.math250.auto && LIFE.classes.math250.parts.length === 3 && LIFE.scores.cvc.p === "g3"), "Canvas's own weights can take over");
  await page.evaluate(() => { window.__cverr = "token"; return canvasFetch(true); }); await go("#/school/grades"); ok(await page.evaluate(() => /Make a new one/.test(document.querySelector(".cverr").textContent) && !!document.getElementById("cvtoken") && !!LIFE.scores.cva && !LIFE.scores.cva.del), "an ended token says so, and the scores stay");
  for (const r of ["#/school/grades", "#/school/grades/math250", "#/school/grades/cv12"]) { await go(r); await page.setViewportSize({ width: 390, height: 844 }); ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "with Canvas, fits a phone: " + r); await page.setViewportSize({ width: 1100, height: 900 }); }
  await page.evaluate(() => { window.__cverr = ""; return canvasFetch(true); }); await go("#/school/grades"); await page.click('#canvas button:has-text("Disconnect")'); await page.click("text=Scores stay. Click again"); await page.waitForTimeout(150); ok(await page.evaluate(() => !canvasOn() && window.__posts[1][0] === "/canvas/forget" && !LIFE.scores.cva.del), "disconnecting forgets the token and keeps the scores");
  await page.evaluate(() => { window.fetch = window.__real; });
  /* phone width: nothing wider than the screen */
  await page.setViewportSize({ width: 390, height: 844 });
  for (const r of ["#/home", "#/tasks", "#/goals", "#/goals/checkin", "#/world", "#/world/markets", "#/world/calendar", "#/world/setup", "#/world/n/y10", "#/world/e/pce", "#/finances", "#/finances/entries", "#/progress", "#/recovery", "#/health/setup", "#/goals/review", "#/skills", "#/c/s63/exam", "#/c/s63/apply", "#/school", "#/library/all", "#/calendar/week", "#/sync"]) { await go(r); ok(await page.evaluate(() => document.documentElement.scrollWidth <= 391), "fits a phone: " + r); }
  await page.setViewportSize({ width: 1100, height: 900 });
  /* the portfolio: a made-up Schwab file is read, looked over and saved; amounts wait to be asked for */
  await go("#/world/portfolio"); ok(await page.evaluate(() => location.hash === "#/finances/portfolio" && !document.querySelector(".ftop") && !!document.getElementById("foliofile")), "an empty portfolio asks for the file");
  await page.setInputFiles("#foliofile", { name: "notes.csv", mimeType: "text/csv", buffer: Buffer.from("a,b\n1,2") }); await page.waitForTimeout(100); ok(/No holdings found/.test(await text()), "another file is refused");
  await page.setInputFiles("#foliofile", { name: "positions.csv", mimeType: "text/csv", buffer: Buffer.from(sampleSchwab()) }); await page.waitForTimeout(100);
  ok(await page.evaluate(() => /MSFT, SCHB/.test(document.getElementById("folioimport").textContent) && document.getElementById("facct0").value === "Individual" && !foList(LIFE.holds).length), "a file is shown before anything is saved");
  const asked = []; await page.exposeFunction("__asked", u => asked.push(u)); await page.evaluate(() => { const was = window.__fake; window.__fake = p => { window.__asked(p); return p.includes("/holdings") ? { quotes: { MSFT: { v: 505, p: 500, t: Date.now() }, SCHB: { v: 27, p: 27.5, t: Date.now() } } } : was(p); }; });
  await page.click("#folioimport .act.go"); await page.waitForTimeout(250); await page.fill("#fbtc", "0.05"); await page.fill("#fbtcc", "3000"); await page.click(".fform .act.go"); await page.waitForTimeout(250);
  ok(await page.evaluate(() => { const t = document.getElementById("folio").textContent; return document.querySelectorAll(".fhold").length === 5 && /••••/.test(t) && !/\$|NaN|undefined/.test(t) && /% today/.test(t) && !/12345|987/.test(localStorage.getItem("sb-life-v1")); }), "saved, with its change today, no dollar amount on the page, and no account number kept");
  ok(asked.some(u => /\/holdings\?s=MSFT%2CSCHB%2CSWISX$/.test(u)) && !asked.some(u => /0\.05|3000/.test(u)), "only tickers are asked about");
  await page.click("#folioshow"); ok(await page.evaluate(() => /Worth now\$[\d,]+\.\d\d/.test(document.querySelector(".ftop").textContent)), "amounts show when asked for");
  await page.click(".fhead"); ok(await page.evaluate(() => !!document.querySelector(".fmore .stat") && document.activeElement.className === "fhead"), "a holding opens, and the keyboard stays on it");
  await page.click("#folioshow"); ok(await page.evaluate(() => { const t = document.querySelector(".fwhere").textContent; return /US stocks/.test(t) && /International stocks/.test(t) && /Bitcoin and crypto/.test(t) && /about/.test(t) && !/\$/.test(t); }), "it says where the money is invested, without amounts");
  await page.click("#fg-us"); ok(await page.evaluate(() => /Large companies/.test(document.querySelector(".fgmore").textContent) && /SCHB about/.test(document.querySelector(".fgmore").textContent) && document.activeElement.id === "fg-us"), "a group opens to what is in it");
  await page.evaluate(() => { folioPut("stock", "ZZTOP", "", 3, 90); }); await page.waitForTimeout(100); await page.selectOption("#fn0", "metal.gold").catch(() => {}); ok(await page.evaluate(() => !document.getElementById("fn0")), "a holding without a price is not asked about");
  await page.evaluate(() => { FOLIO.q.ZZTOP = { v: 30, p: 30, t: Date.now() }; folioDraw(); }); await page.selectOption("#fn0", "metal.gold"); await page.waitForTimeout(100); ok(await page.evaluate(() => LIFE.sorts.ZZTOP.to === "metal.gold" && !document.getElementById("fg-new") && /Gold/.test(document.getElementById("fg-metal").textContent)), "an unknown one is asked about, and goes where it is sent");
  await page.click('.fhead:has-text("ZZTOP")'); await page.click('button:has-text("Undo my choice")'); await page.waitForTimeout(100); ok(await page.evaluate(() => !!document.getElementById("fn0") && LIFE.sorts.ZZTOP.del), "and the choice can be undone"); await page.click('button:has-text("Remove what I added")'); await page.click('button:has-text("Sure? Click again")'); await page.waitForTimeout(100);
  await go("#/home"); ok(await page.evaluate(() => /% today/.test(document.querySelector(".fline").textContent) && !/\$/.test(document.querySelector(".fline").textContent)), "the front page has the day's change and no amount");
  await go("#/finances/portfolio"); ok(await page.evaluate(() => !folioShow && /••••/.test(document.querySelector(".ftop").textContent)), "and amounts are hidden again on coming back");
  ok(await page.evaluate(() => !syncOut(false).life || !JSON.stringify(syncOut(false).life).includes("MSFT")), "nothing readable goes to the sync");
  await page.setViewportSize({ width: 390, height: 844 }); await go("#/home"); await go("#/finances/portfolio"); ok(await page.evaluate(() => document.documentElement.scrollWidth <= 391), "the portfolio fits a phone"); await page.setViewportSize({ width: 1100, height: 900 });
  /* Bitcoin at Gemini through the stand-in connector: a refused key, connect in place of the typed amount, a reward, an ended key, disconnect */
  await page.evaluate(() => { const real = window.fetch, R = window.__gm = { posts: [], set: false, err: "", j: { at: Date.now(), since: Date.now(), q0: .05, c0: 3000, q: .05, more: false, rewards: [] }, real };
    window.fetch = (u, o) => { const p = String(u).replace("https://t.workers.dev", ""); if (!/^\/gemini/.test(p)) return real(u, o); if (p !== "/gemini") { R.posts.push([p, o.body]); if (!R.err) R.set = p === "/gemini/setup"; } const err = R.err || (!R.set && p === "/gemini" ? "none" : ""); return Promise.resolve(new Response(JSON.stringify(err ? { error: err } : p === "/gemini/forget" ? { ok: true } : Object.assign({}, R.j, { at: Date.now() })), { status: err ? 502 : 200 })); };
    LIFE.txns.old = { id: "old", d: todayKey(), n: "Bitcoin card rewards", v: 5, a: "", c: "rewards", src: "hand", t: 1, btc: .00005, held: true, at: 1 }; });
  const gem = async () => { await page.fill("#gemkey", "account-" + "K".repeat(20)); await page.fill("#gemsecret", "hidden-secret-" + "x".repeat(20)); await page.click("#gemini [type=submit]"); await page.waitForTimeout(200); };
  await page.evaluate(() => { window.__gm.err = "role"; }); await gem(); ok(await page.evaluate(() => /can do more than look/.test(document.getElementById("gemini").textContent) && !gemOn() && LIFE.holds["Added by hand|bitcoin"].q === .05), "a key that can trade is refused, and nothing changes");
  await page.evaluate(() => { window.__gm.err = ""; }); await gem(); ok(await page.evaluate(() => { const b = foList(LIFE.holds).filter(h => h.kind === "btc"); return b.length === 1 && b[0].src === "live" && b[0].q === .05 && b[0].cost === 3000 && LIFE.txns.old.held === false && JSON.parse(window.__gm.posts[1][1]).cost === 3000 && /somewhere else/.test(document.getElementById("main").textContent); }), "connected: the same Bitcoin counts once");
  ok(await page.evaluate(() => Object.keys(localStorage).every(k => localStorage[k].indexOf("hidden-secret") < 0 && localStorage[k].indexOf("KKKKK") < 0) && document.documentElement.outerHTML.indexOf("hidden-secret") < 0), "the key is kept nowhere on the page");
  await page.evaluate(() => { Object.assign(window.__gm.j, { q: .0501, rewards: [{ id: "77", at: Date.now(), q: .0001, p: 90000 }] }); return gemFetch(true); }); await page.waitForTimeout(100); ok(await page.evaluate(() => LIFE.txns.gem77.v === 9 && gemHeld().q === .0501 && gemHeld().cost === 3009 && /1 reward\b/.test(document.getElementById("gemini").textContent) && !/\$|0\.0001/.test(document.getElementById("gemini").textContent)), "a reward comes in, with its amount hidden");
  await go("#/finances/cash"); ok(await page.evaluate(() => /by themselves from Gemini/.test(document.getElementById("main").textContent) && !document.getElementById("fbform")), "nothing left to type for rewards"); await go("#/finances/line/rewards"); ok(/Bitcoin Card Rewards|Bitcoin card rewards/.test(await text()), "each reward is on its line");
  await go("#/finances/portfolio"); await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => { window.__gm.err = "refused"; return gemFetch(true); }); await page.waitForTimeout(100); ok(await page.evaluate(() => /did not accept the key/.test(document.querySelector("#gemini .cverr").textContent) && !!document.getElementById("gemsecret") && gemHeld().q === .0501 && document.documentElement.scrollWidth <= 391), "an ended key says so, and the Bitcoin stays"); await page.setViewportSize({ width: 1100, height: 900 });
  await page.evaluate(() => { window.__gm.err = ""; return gemFetch(true); }); await page.click('#gemini button:has-text("Disconnect")'); await page.click("text=Your Bitcoin stays. Click again"); await page.waitForTimeout(150); ok(await page.evaluate(() => { const b = foList(LIFE.holds).filter(h => h.kind === "btc"); return !gemOn() && b.length === 1 && b[0].src === "hand" && b[0].q === .0501 && window.__gm.posts.slice(-1)[0][0] === "/gemini/forget"; }), "disconnecting forgets the key and keeps the Bitcoin");
  await page.evaluate(() => { window.fetch = window.__gm.real; });
  await page.evaluate(() => { newsSave({ url: "" }); LIFE = lfNew(); STORE.set(LIFE_KEY, JSON.stringify(LIFE)); });
  /* finances: a made-up bank file is read, looked over, saved and sorted; a card gets a deadline; amounts wait to be asked for */
  await go("#/finances"); await page.setInputFiles("#finfile", { name: "x.csv", mimeType: "text/csv", buffer: Buffer.from("a,b\nc,d") }); await page.waitForTimeout(100); ok(/No entries found/.test(await text()), "a file without entries is refused");
  await page.setInputFiles("#finfile", { name: "stmt.csv", mimeType: "text/csv", buffer: Buffer.from(sampleBank()) }); await page.waitForTimeout(150); ok(await page.evaluate(() => /5 new/.test(document.getElementById("finimport").textContent) && !fnList(LIFE.txns).length), "a bank's file is shown before anything is saved");
  await page.fill("#fin", "Test checking"); await page.click("#finimport .act.go"); await page.waitForTimeout(150); ok(await page.evaluate(() => fnList(LIFE.txns).length === 5 && fnAccts(LIFE.accts)[0].bal === 876.6 && !/SAMPLE PERSON|123456789|5556667778/.test(localStorage.getItem("sb-life-v1"))), "saved with its balance, and no name or number");
  await page.selectOption("#fsort0", "shop"); await page.waitForTimeout(120); ok(await page.evaluate(() => LIFE.payees["northside holdings"].c === "shop" && !document.getElementById("fsort0")), "a store gets a line, and it is remembered");
  await page.click("#fundo"); await page.waitForTimeout(120); ok(await page.evaluate(() => LIFE.payees["northside holdings"].del && !!document.getElementById("fsort0")), "and can be taken back"); await page.click('#fneeds .chip:has-text("Shopping")'); await page.waitForTimeout(120); ok(await page.evaluate(() => LIFE.payees["northside holdings"].c === "shop"), "one tap picks a line");
  /* many without a line: the rest goes in one go and comes back, a choice of one's own stays, and a store learned since is sorted by itself */
  await page.evaluate(() => { for (let i = 0; i < 40; i++) LIFE.txns["m" + i] = { id: "m" + i, d: todayKey(), n: ["XQ ORBIT", "VANTA QUILL", "MCDONALDS F1", "PELICAN RIVER"][i % 4], v: -5 - i, a: "test-checking", c: i === 0 ? "gifts" : "", src: "file", at: 1 }; lifeSave(); }); await go("#/home"); await go("#/finances/entries");
  ok(await page.evaluate(() => LIFE.txns.m2.c === "eat" && LIFE.txns.m2.g === 1 && LIFE.txns.m0.c === "gifts" && document.querySelectorAll("#fneeds .fsrt").length === 3 && /guessed/.test(document.getElementById("main").textContent)), "known stores are sorted and say so; the rest is grouped");
  await page.click('button:has-text("in Everything else")'); await page.click("text=at once? Press again"); await page.waitForTimeout(120); ok(await page.evaluate(() => LIFE.txns.m1.c === "misc" && LIFE.txns.m0.c === "gifts" && !document.getElementById("fsort0")), "the small ones go in one tap"); await page.click("#frest"); await page.waitForTimeout(120); ok(await page.evaluate(() => LIFE.txns.m1.c === "" && LIFE.txns.m0.c === "gifts" && !!document.getElementById("fsort0")), "and come back in one");
  await page.evaluate(() => { [["z1", "Zelle payment from RIVER STONE Conf# abcdef", 300], ["z2", 'Zelle payment from RIVER STONE for "books"; Conf# a1b2', 200], ["z3", "Zelle payment from ASH FIELD Conf# qqqqqq", 20]].forEach(x => { LIFE.txns[x[0]] = { id: x[0], d: todayKey(), n: x[1], v: x[2], a: "test-checking", c: "", src: "file", at: 1 }; }); lifeSave(); }); await go("#/home"); await go("#/finances/entries");
  ok(await page.evaluate(() => /2 senders/.test(document.getElementById("fneeds").textContent) && LIFE.txns.z1.c === ""), "senders are asked about, not assumed"); await page.click('#fneeds .chip:has-text("Family")'); await page.waitForTimeout(120); await page.click('#fneeds .chip:has-text("Paid me back")'); await page.waitForTimeout(120);
  ok(await page.evaluate(() => { const T = LIFE.txns, r = T.z1.c === "family" && T.z2.c === "family" && T.z3.c === "misc"; ["z1", "z2", "z3"].forEach(k => delete T[k]); lifeSave(); return r; }), "one choice for each sender");
  /* no paycheck yet: spending, not a loss */
  await page.evaluate(() => { window.__t = LIFE.txns; LIFE.txns = Object.fromEntries(Object.entries(LIFE.txns).filter(x => x[1].v < 0)); }); await go("#/finances"); ok(await page.evaluate(() => document.querySelector("h1").textContent === "Your spending" && !/In the red|Runway/.test(document.getElementById("main").textContent)), "without an income there is no loss to report");
  await go("#/finances/budget"); await page.fill("#fown", "2027-07-06"); await page.click('button:has-text("Save the day")'); await page.waitForTimeout(120); await go("#/finances"); ok(/On your own/.test(await text()) && /192 days/.test(await text()) || !!process.env.TEST_NOW, "the day the bills begin"); await go("#/finances/budget"); await page.click('button:has-text("Plan that month")'); await page.waitForTimeout(120); ok(/pay your own way/.test(await text()), "and the budget starts them then"); await page.evaluate(() => { LIFE.txns = window.__t; for (let i = 0; i < 40; i++) delete LIFE.txns["m" + i]; delete LIFE.budget._own; finEdit = ""; lifeSave(); }); await go("#/finances/entries");
  await page.fill("#fev", "12.50"); await page.fill("#fen", "Pizza Corner"); await page.click('.fform .act.go:has-text("Add")'); await page.waitForTimeout(120); ok(await page.evaluate(() => fnList(LIFE.txns).some(t => t.v === -12.5 && t.c === "eat")), "one typed in finds its line");
  for (const r of ["", "/income", "/cash", "/balance", "/budget", "/entries", "/line/rent", "/line/rent/" + encodeURIComponent("oak street")]) { await go("#/home"); await go("#/finances" + r); ok(await page.evaluate(() => { const t = document.getElementById("main").textContent; return /••••/.test(t) && !/\$\d|NaN|undefined|went wrong/.test(t); }), "no dollar amount until it is asked for: #/finances" + r); }
  await page.click(".feye"); await page.waitForTimeout(100); ok(await page.evaluate(() => /\$640\.00/.test(document.getElementById("main").textContent)), "and there when asked for");
  await page.evaluate(m => { Object.assign(LIFE, m); lifeSave(); }, sampleMoney(NOW)); await go("#/finances/cash");
  ok(await page.evaluate(() => { const o = finPays(); return o.length === 2 && o.every(x => !x.done && x.due > todayKey()) && /Cash rewards card/.test(o[0].text); }), "each card has its deadline, and an older payment does not tick it");
  await page.selectOption("#fdd" + "cash-card", "28"); await page.waitForTimeout(120); ok(await page.evaluate(() => { const o = finPays().filter(x => /cash-card/.test(x.id)); return o.length === 1 && o[0].due.slice(8) === "28"; }), "a new due day moves the deadline");
  await go("#/tasks"); ok(/Pay the Cash rewards card/.test(await text()), "the deadline is on Tasks"); await go("#/calendar/forecast"); ok(/Card and loan payments/.test(await text()), "and in the calendar's forecast");
  await page.evaluate(() => { const t = todayKey(); LIFE.txns.zz = { id: "zz", d: t, n: "PAYMENT THANK YOU", v: 100, a: "cash-card", c: "move", src: "file", at: Date.now() }; lifeSave(); finBills(); }); ok(await page.evaluate(() => finPays().some(x => /cash-card/.test(x.id) && x.done)), "paying ticks it");
  /* paid from checking and received on the card: once saved without a line, both become money moved, and the month's cost stays */
  { const cost = () => page.evaluate(() => { const t = todayKey(); return fnState(fnIn(fnList(LIFE.txns), t.slice(0, 8) + "01", t), fnLines(LIFE.lines)).cost; }), before = await cost();
    await page.evaluate(() => { const d = todayKey(), put = (id, n, v, a) => { LIFE.txns[id] = { id, d, n, v, a, c: "", src: "file", at: 1 }; }; put("p1", "GEMINI CC PAYMENT", -77.7, "checking"); put("p2", "XQ SERVICES", -61.3, "checking"); put("p3", "PAYMENT RECEIVED", 61.3, "bitcoin-card"); lifeSave(); }); const mid = await cost(); await go("#/finances/income"); ok(mid > before + 100 && await cost() === before && await page.evaluate(() => ["p1", "p2", "p3"].every(k => LIFE.txns[k].c === "move")), "paying a card from checking is not a second charge");
    await page.evaluate(() => { ["p1", "p2", "p3"].forEach(k => delete LIFE.txns[k]); lifeSave(); }); }
  await go("#/finances/budget"); await page.click('button:has-text("Change the budget")'); await page.waitForTimeout(100); await page.fill("#fb_eat", "120"); await page.click('button:has-text("Save the budget")'); await page.waitForTimeout(150); ok(await page.evaluate(() => LIFE.budget.eat.v === 120 && LIFE.budget.rent.v === 640), "the budget is saved");
  await go("#/home"); ok(await page.evaluate(() => { const c = document.querySelector(".fcardh"); return c && /of the budget/.test(c.textContent) && !/\$/.test(c.textContent); }), "the front page has a line about it, and no amount");
  ok(await page.evaluate(() => !syncOut(false).life || !/PAYROLL|checking/.test(JSON.stringify(syncOut(false).life))), "no entry goes to the sync readable");
  await page.setViewportSize({ width: 390, height: 844 }); for (const r of ["", "/income", "/cash", "/balance", "/budget", "/entries", "/portfolio", "/line/groc"]) { await go("#/finances" + r); await page.evaluate(() => { folioShow = true; lifeRedraw(); }); await page.waitForTimeout(60); ok(await page.evaluate(() => document.documentElement.scrollWidth <= 391), "fits a phone: #/finances" + r); } await page.setViewportSize({ width: 1100, height: 900 });
  for (const r of ["", "/income", "/cash", "/portfolio"]) { await go("#/finances" + r); await page.reload({ waitUntil: "load" }); await page.waitForTimeout(250); ok(await page.evaluate(() => !!document.querySelector(".subnav") && !/went wrong/.test(document.getElementById("main").textContent) && !folioShow), "opened straight at its address: #/finances" + r); }
  await go("#/finances/entries"); await page.click("text=Remove all finances"); await page.click("text=Press again"); await page.waitForTimeout(150); ok(await page.evaluate(() => !finAny() && !finPays().filter(x => !x.done).length), "everything can be removed"); await go("#/home");
  await page.evaluate(() => { newsSave({ url: "" }); LIFE = lfNew(); STORE.set(LIFE_KEY, JSON.stringify(LIFE)); });
  /* Series 63: the date moves the hours, scores name the weak section, a practice exam is kept, passing ends the plan */
  await page.evaluate(() => { HUB.s63 = nfNorm(null); }); await go("#/c/s63");
  { const fill = async (id, v) => { await page.fill(id, v); await page.dispatchEvent(id, "change"); await page.waitForTimeout(60); }, D = n => page.evaluate(n => lfAdd(todayKey(), n), n);
    await fill("#nf_start", await D(0)); await fill("#nf_date", await D(60)); const far = await page.evaluate(() => nfNow().week); await fill("#nf_date", await D(35)); const near = await page.evaluate(() => nfNow().week);
    ok(near > far && far > 0 && /35/.test(await page.textContent(".nfbig")), "an earlier exam asks for more hours a week: " + far + ", " + near);
    ok(await page.evaluate(() => plExtra.length === 1 && !HUB.plan.projects.some(p => p.id === "s63") && [0, 1, 2, 3, 4, 5, 6].some(i => projectBlocks(HUB.plan, lfAdd(todayKey(), i), todayKey()).some(b => b.skill === "project:s63" && /Series 63/.test(trackName(b.skill)) && b.href === "#/c/s63/exam"))), "its sessions are in the calendar, and not saved as a project");
    ok(await page.evaluate(() => fndStatic().some(x => x.href === "#/c/s63/exam" && x.k === "s63")), "search lists the exam plan");
    await page.fill("#nf_ok", "61"); await page.click('.nfform button:text("Add score")'); ok(await page.evaluate(() => !nfLive(HUB.s63.scores).length), "more right than asked is refused");
    await page.selectOption("#nf_what", "eth"); await page.fill("#nf_ok", "9"); await page.fill("#nf_n", "20"); await page.click('.nfform button:text("Add score")'); await page.waitForTimeout(60);
    ok(await page.evaluate(() => document.querySelector(".nfsec em") && document.querySelector(".nfsec em").closest(".nfsec").textContent.indexOf("Ethical") >= 0), "a low quiz marks its section weak");
    await page.evaluate(() => window.scrollTo(0, 500)); await page.click("#nf_r_bd"); await page.waitForTimeout(80); ok(await page.evaluate(() => HUB.s63.read.bd.v === 1 && window.scrollY > 100 && document.activeElement.id === "nf_r_bd"), "ticking a section leaves the page where it was");
    await page.fill("#nf_item", "<b>Recorded class</b>"); await page.keyboard.press("Enter"); await page.waitForTimeout(60); ok(await page.evaluate(() => /<b>Recorded class<\/b>/.test(document.querySelector("#main").textContent)), "the package can be corrected, shown as typed");
    await page.fill("#nf_min", "45"); await page.click('.nfform button:text("Log time")'); await page.waitForTimeout(60); ok(await page.evaluate(() => nfNow().done === 45), "time logged by hand counts");
    await go("#/c/s63/apply"); await page.click('.scen a:has-text("Practice exam")'); await page.waitForTimeout(150);
    const kept = await page.evaluate(() => { const c0 = HUB.gstate.conf; HUB.gstate.conf = false; let k = 0; while (sess && !sessOver() && k++ < 70) { submit(q.answer); if (!sessOver()) next(); } const n = sess.n, by = sess.by; endSession(); HUB.gstate.conf = c0; const E = nfExams(HUB.s63); return { n, eth: by.eth, com: by.com, last: E[E.length - 1] }; });
    ok(kept.n === 60 && kept.eth[1] === 15 && kept.com[1] === 12 && kept.last && kept.last.ok === 60 && kept.last.src === "own", "a whole practice exam, in proportion, goes on the plan: " + JSON.stringify(kept).slice(0, 160));
    await go("#/c/s63"); await page.click('button:text-is("I passed")'); await page.waitForTimeout(80); ok(await page.evaluate(() => { const w = weekPlan(Date.now()); return !plExtra.length && !w.rows.some(r => r.plan.blocks.some(b => /s63/.test(b.skill))); }), "once passed it is out of the plan");
    await page.evaluate(() => { HUB.s63 = nfNorm(null); projectWorked(); saveNow(); }); }
  /* every lesson of every course renders */
  const lessons = await page.evaluate(() => COURSE_ORDER.flatMap(cid => COURSES[cid].lessonList.map(L => "#/c/" + cid + "/learn/" + L.id)));
  for (const r of lessons) { await go(r); const t = await text(); ok(t.indexOf("Something went wrong") < 0 && t.length > 200, "lesson " + r); }
  ok(errors.length === 0, "no console errors so far: " + errors.slice(0, 5).join(" | "));

  /* a checkpoint, answered with the right answers, passes and schedules skills */
  await go("#/c/chess/learn/ch_value");
  await page.click("text=Start checkpoint");
  await page.waitForTimeout(200);
  for (let i = 0; i < 40; i++) {
    const state = await page.evaluate(() => ({ cp: !!cp, answered, kind: q && q.kind, ans: q && q.answer, done: !document.querySelector(".cpdone").hidden }));
    if (state.done) break;
    if (!state.cp) break;
    if (state.answered) { await page.evaluate(() => advance()); await page.waitForTimeout(80); continue; }
    await page.evaluate(() => submit(q.answer));
    await page.waitForTimeout(80);
    const conf = await page.evaluate(() => !!(q && q.confPending)); if (conf) { await page.evaluate(() => pickConfidence("s")); await page.waitForTimeout(50); }
  }
  const passedCp = await page.evaluate(() => !!progress["chess:ch_value"] && !!skills["chess:chvalue"]);
  ok(passedCp, "checkpoint passed and the drill joined the schedule");
  /* a failed checkpoint, then Try again: the result panel is already at #/drill, so it must redraw the table itself */
  await go("#/c/chess/learn/ch_value"); await page.click("text=Retake checkpoint"); await page.waitForTimeout(200);
  for (let i = 0; i < 40; i++) { const st = await page.evaluate(() => ({ cp: !!cp, answered, done: !document.querySelector(".cpdone").hidden })); if (st.done || !st.cp) break; if (st.answered) { await page.evaluate(() => advance()); await page.waitForTimeout(60); continue; } await page.evaluate(() => submit(q.kind === "choice" ? (q.options.filter(o => o !== q.answer)[0] || "zzz") : "zzz")); await page.waitForTimeout(60); if (await page.evaluate(() => !!(q && q.confPending))) await page.evaluate(() => pickConfidence("s")); }
  ok(await page.evaluate(() => !document.querySelector(".cpdone").hidden && !!document.querySelector(".cpdone h3.fail")), "a checkpoint answered wrong fails");
  await page.click("text=Try again"); await page.waitForTimeout(200);
  ok(await page.evaluate(() => location.hash === "#/drill" && !document.querySelector(".table").hidden && document.querySelector(".cpdone").hidden && !!q && !!cp), "Try again shows the table again and hides the result");
  /* Enter on a focused option answers with that option */
  for (let i = 0; i < 10 && !(await page.evaluate(() => q && q.kind === "choice" && !answered)); i++) await page.evaluate(() => { answered = false; cp.marks = []; cp.asked = []; next(); });
  if (await page.evaluate(() => q && q.kind === "choice")) {
    const picked = await page.evaluate(() => { const bs = document.querySelectorAll("#controls .opts button"); const b = bs[bs.length - 1]; b.focus(); return b.textContent.replace(/\d$/, ""); });
    await page.keyboard.press("Enter"); await page.waitForTimeout(80);
    ok(await page.evaluate(p => answered && (q.confPending ? q.confPending.said === p : true), picked), "Enter on a focused choice button answers with it");
    if (await page.evaluate(() => !!q.confPending)) { await page.evaluate(() => { document.querySelectorAll("#reveal .confq button")[1].focus(); }); await page.keyboard.press("Enter"); await page.waitForTimeout(80); ok(await page.evaluate(() => q.conf === "f" && !q.confPending), "Enter on a focused confidence button picks it"); }
  } else ok(false, "no choice question reached for the Enter check");
  await page.evaluate(() => { cp = null; sess = null; });
  /* difficulty: a new drill opens guided, a tap changes it, a hint opens, three right step up, and a record from before keeps its schedule */
  const drillOne = async (m) => { await page.evaluate(m => { cp = null; sess = null; freeSel.course = "chess"; freeSel.modes = { [m]: 1 }; goDrill(); }, m); await page.waitForTimeout(150); };
  await go("#/c/chess/practice"); await page.evaluate(() => window.scrollTo(0, 300)); await drillOne("chbest"); ok(await page.evaluate(() => window.scrollY === 0), "a drill opens at the top of the page");
  ok(await page.evaluate(() => q.tier === 1 && !document.getElementById("ease").hidden && document.querySelector(".ease .on").textContent === "Guided" && !document.querySelector(".easehint") && document.querySelectorAll("#stage .sq.mark").length > 0), "a new drill opens guided, with its help showing");
  await page.click('.ease button[data-ease="3"]'); await page.waitForTimeout(150);
  ok(await page.evaluate(() => q.tier === 3 && q.skill === "chess:chbest" && !skills["chess:chbest"] && !!document.querySelector(".easehint")), "a tap asks the same drill at Medium and makes no record by itself");
  await page.click(".easehint"); ok(await page.evaluate(() => q.asked === 1 && document.querySelectorAll("#help p").length === 1), "a hint opens");
  await page.evaluate(() => { submit(q.answer); if (q.confPending) pickConfidence("f"); });
  ok(await page.evaluate(() => q.res.ev === "slow" && skills["chess:chbest"].lv === 3 && skills["chess:chbest"].run === 0), "a hinted answer is right but does not build the run");
  await page.click('.ease button[data-ease="1"]'); await page.waitForTimeout(100);
  for (let i = 0; i < 3; i++) { await page.evaluate(() => { submit(q.answer); if (q.confPending) pickConfidence("f"); }); if (i < 2) { await page.evaluate(() => advance()); await page.waitForTimeout(60); } }
  ok(await page.evaluate(() => skills["chess:chbest"].lv === 2 && !!document.querySelector("#reveal .easeline.up")), "three right in a row step up to Easy");
  const oldRec = { box: 4, due: Date.now() + 9e8, run: 1, n: 30, ok: 28, lapses: 1, last: Date.now() - 1e6, secs: 200, hist: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5] };
  await page.evaluate(r => { skills["chess:chfork"] = Object.assign({}, r); }, oldRec); await drillOne("chfork");
  ok(await page.evaluate(r => { const s = skills["chess:chfork"]; return q.tier === 4 && s.box === r.box && s.due === r.due && s.n === r.n; }, oldRec), "a well-known drill from before opens at full difficulty with its schedule untouched");
  await page.evaluate(() => { delete skills["chess:chfork"]; delete skills["chess:chbest"]; });
  /* the school drills have the same steps, their hints are typeset, and a timed set asks at full difficulty */
  await page.evaluate(() => { cp = null; sess = null; freeSel.course = "math250"; freeSel.modes = { ftlm: 1 }; goDrill(); }); await page.waitForTimeout(150);
  for (let i = 0; i < 12 && !(await page.evaluate(() => /\\\(/.test(q.hints[0].x))); i++) await page.evaluate(() => next());
  ok(await page.evaluate(() => q.tier === 1 && q.kind === "choice" && q.options.length <= 3 && !!document.querySelector("#help .katex") && document.getElementById("help").textContent.indexOf("\\(") < 0), "a MATH 250 drill opens guided, with its hint typeset");
  await page.click('.ease button[data-ease="3"]'); await page.waitForTimeout(100);
  for (let i = 0; i < 12 && !(await page.evaluate(() => /\\\(/.test(q.hints[0].x))); i++) { await page.evaluate(() => { askAgain = q.skill; next(); }); }
  await page.click(".easehint"); ok(await page.evaluate(() => q.tier === 3 && !!document.querySelector("#help .katex")), "a hint opened by hand is typeset too");
  await page.evaluate(() => { easeWant = {}; startTimedSet(COURSES.stat455, ["stat455:lm", "stat455:odds", "stat455:glm"]); }); await page.waitForTimeout(150);
  ok(await page.evaluate(() => q.tier === 4 && !q.hints.length && document.querySelector(".ease button").disabled), "a timed set asks at full difficulty");
  await page.evaluate(() => { sess = null; });
  await drillOne("chvalue"); ok(await page.evaluate(() => document.getElementById("ease").hidden), "a drill without steps shows no control");
  /* a vocabulary checkpoint in Hebrew */
  await go("#/c/he/learn/he_v1"); await page.click("text=Start checkpoint"); await page.waitForTimeout(200);
  for (let i = 0; i < 40; i++) { const st = await page.evaluate(() => ({ cp: !!cp, answered, done: !document.querySelector(".cpdone").hidden })); if (st.done || !st.cp) break; if (st.answered) { await page.evaluate(() => advance()); await page.waitForTimeout(60); continue; } await page.evaluate(() => submit(q.answer)); await page.waitForTimeout(60); if (await page.evaluate(() => !!(q && q.confPending))) await page.evaluate(() => pickConfidence("f")); }
  ok(await page.evaluate(() => !!progress["he:he_v1"] && Object.keys(skills).filter(k => k.indexOf("he:w:he_v1:") === 0).length === 30), "Hebrew vocabulary checkpoint graduates 30 words");
  /* make them due and run a review session */
  await page.evaluate(() => { Object.keys(skills).forEach(k => { skills[k].due = 0; }); saveNow(); });
  await go("#/home"); const home = await text(); ok(home.indexOf("review") >= 0, "home shows reviews due");
  await page.evaluate(() => startSession("due", null)); await page.waitForTimeout(200);
  let answered = 0;
  for (let i = 0; i < 8; i++) { const st = await page.evaluate(() => ({ s: !!sess, answered, kind: q && q.kind })); if (!st.s) break; if (st.answered) { await page.evaluate(() => advance()); await page.waitForTimeout(60); continue; } if (st.kind === "recall") { await page.evaluate(() => { showRule(); submit("had"); }); } else if (st.kind === "speak") { await page.evaluate(() => submit(q.answer, true)); } else await page.evaluate(() => submit(q.answer)); answered++; await page.waitForTimeout(60); if (await page.evaluate(() => !!(q && q.confPending))) await page.evaluate(() => pickConfidence("s")); }
  ok(answered >= 4, "review session answered " + answered + " questions");
  ok(await page.evaluate(() => gmToday().x > 0), "XP paid");
  /* placement in Spanish passes stage 0 with right answers */
  await page.evaluate(() => startPlacement("es", 0)); await page.waitForTimeout(200);
  for (let i = 0; i < 14; i++) { const st = await page.evaluate(() => ({ cp: !!cp, answered, done: !document.querySelector(".cpdone").hidden })); if (st.done || !st.cp) break; if (st.answered) { await page.evaluate(() => advance()); await page.waitForTimeout(60); continue; } await page.evaluate(() => submit(q.answer)); await page.waitForTimeout(60); if (await page.evaluate(() => !!(q && q.confPending))) await page.evaluate(() => pickConfidence("s")); }
  ok(await page.evaluate(() => !!progress["es:es_sounds"] && !!progress["es:es_stress"]), "placement passed stage 0 of Spanish");
  /* the quant game runs: Zetamac takes a right answer as it is typed, no Enter */
  await go("#/c/quant/apply"); ok((await text()).indexOf("Guided") >= 0, "a game never played starts at the Guided step");
  await go("#/quant/sprint"); await page.click("text=Start"); await page.waitForTimeout(100);
  ok(await page.evaluate(() => qrun.step === 1 && document.getElementById("qtip").textContent.length > 5), "the Guided step shows the method");
  await page.evaluate(() => { qrun = null; qstep.sprint = 4; qstep.optiver = 4; route(); }); await page.click("text=Start");
  await page.waitForTimeout(100);
  await page.evaluate(() => { for (let i = 0; i < 5; i++) { const inp = document.getElementById("qinp"); inp.value = String(qrun.q.a); inp.dispatchEvent(new Event("input")); } qrun.end = Date.now() - 1; });
  await page.waitForTimeout(300);
  ok(await page.evaluate(() => HUB.quant.runs.length === 1 && HUB.quant.runs[0].score === 5), "quant run recorded with score 5, no Enter pressed");
  /* the Optiver 80 in 8: keys pick an option, +1 right, -1 wrong */
  await go("#/quant/optiver"); await page.click("text=Start");
  await page.waitForTimeout(100);
  for (let i = 0; i < 3; i++) { const ci = await page.evaluate(() => qrun.q.ci); await page.keyboard.press(String(ci + 1)); }
  { const wrong = await page.evaluate(() => (qrun.q.ci + 1) % 4); await page.keyboard.press(String(wrong + 1)); }
  ok(await page.evaluate(() => qrun.n === 4 && qrun.score === 2), "Optiver: three right and one wrong score 2");
  await page.evaluate(() => { qrun.end = Date.now() - 1; }); await page.waitForTimeout(300);
  ok(await page.evaluate(() => HUB.quant.runs.length === 2 && HUB.quant.runs[1].g === "optiver"), "Optiver run recorded");
  /* play: one engine move */
  await go("#/c/chess/apply"); await page.click("text=Start the game"); await page.waitForTimeout(200);
  await page.evaluate(() => { const m = chLegal(game.s)[0]; heroPlays(m); }); await page.waitForTimeout(800);
  ok(await page.evaluate(() => game.moves.length >= 2 && game.moves[0].grade), "play: hero move graded and engine replied");
  /* the squares a piece can go to are marked without moving or resizing them */
  const hintSq = await page.evaluate(() => { const box = () => [...document.querySelectorAll("#applyHost .sq")].map(d => { const r = d.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(); }), before = box(); document.querySelector('#applyHost .sq[data-sq="' + chName(chLegal(game.s)[0].from) + '"]').click(); return { same: box().join("|") === before.join("|"), n: document.querySelectorAll("#applyHost .sq.hint").length }; });
  ok(hintSq.n > 0 && hintSq.same, "play: marking a piece's moves leaves every square in place");
  /* a message is styled as a message, not as the page element that shares its name */
  ok(await page.evaluate(() => ["", "goal", "trophy"].every(c => { toast("t", c); const t = document.getElementById("toasts").lastChild, a = t.getAnimations(); a.forEach(x => x.finish()); const s = getComputedStyle(t), ok = s.opacity === "1" && s.display === "block" && s.backgroundColor !== getComputedStyle(document.querySelector(".panel")).backgroundColor; t.remove(); return ok; })), "goal and trophy messages are solid and readable");
  ok(await page.evaluate(() => { const b = document.getElementById("toasts"); b.innerHTML = ""; toast("keep"); for (let i = 0; i < 6; i++) toast("t" + i, "trophy"); const n = b.children.length, first = b.firstChild.textContent; b.innerHTML = ""; return n === 4 && first === "keep"; }), "a run of trophies keeps three, and leaves a plain notice alone");
  /* a phone on its side: the whole board fits between the edges of the screen */
  await page.setViewportSize({ width: 734, height: 343 }); await page.waitForTimeout(80);
  ok(await page.evaluate(() => { window.scrollTo(0, 1e4); showBoard(); const b = gameBoard.getBoundingClientRect(), n = document.getElementById("nav").getBoundingClientRect(); return b.top >= 0 && b.bottom <= n.top && b.width > 200; }), "play: the whole board fits on a phone held sideways");
  await page.setViewportSize({ width: 1100, height: 900 });
  /* a redraw while the engine thinks must not let it move twice */
  const plies = await page.evaluate(() => { const n = game.moves.length; heroPlays(chLegal(game.s)[0]); drawPlay($("applyHost")); return n; }); await page.waitForTimeout(1200);
  ok(await page.evaluate(n => game.over || (game.moves.length === n + 2 && game.s.side === game.color), plies), "play: a redraw mid-think gets one engine reply");
  /* calendar settings: add a class and a hockey block, the plan respects them */
  await page.evaluate(() => { HUB.plan.week[new Date().getDay()] = [{ n: "Hockey", k: "hockey", f: "19:00", t: "21:00" }]; saveNow(); });
  await go("#/calendar/week"); ok((await text()).indexOf("Hockey") >= 0 && (await text()).indexOf("hockey day") >= 0, "calendar shows hockey and the lower cap");
  await go("#/calendar/settings"); ok(await page.evaluate(() => { const i = document.getElementById("early_to"); if (document.getElementById("early_from").value !== "2027-01-04" || i.value !== "2027-02-13") return false; i.value = "2027-02-20"; i.onchange(); const ok = HUB.plan.early.to === "2027-02-20" && HUB.plan.early.from === "2027-01-04"; i.value = "2027-02-13"; i.onchange(); return ok; }), "early mornings have a start and an end date in settings");
  /* the voice mode prompt: each language has its own, the copied text is the text shown, and a browser that refuses to copy selects it */
  for (const [id, name] of [["sv", "Swedish"], ["he", "Hebrew"], ["es", "Spanish"]]) {
    await go("#/c/" + id + "/apply/conv");
    await page.evaluate(() => { Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: t => { window.__clip = t; return Promise.resolve(); } } }); });
    await page.click(".vtchip >> nth=1"); await page.click(".vtalk .act.go"); await page.waitForTimeout(40);
    ok(await page.evaluate(n => window.__clip === document.querySelector(".vtpre").textContent && window.__clip.indexOf("Be my " + n + " conversation partner") === 0 && window.__clip.indexOf(vtTopics(courseLevel(vtNow.course).index)[1][2]) > 0 && /Copied/.test(document.querySelector(".vtalk .go").textContent), name), name + ": the voice mode prompt copies");
  }
  await page.evaluate(() => { Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject() } }); }); await page.click(".vtalk .act.go"); await page.waitForTimeout(40);
  ok(await page.evaluate(() => String(getSelection()).indexOf("Be my Spanish") >= 0), "and is selected when the browser will not copy");
  /* conversation: one turn */
  await go("#/c/sv/apply"); await page.click("text=Hello, who are you?"); await page.waitForTimeout(150);
  await page.fill("input[type=text]", "Jag heter Erik"); await page.keyboard.press("Enter"); await page.waitForTimeout(150);
  ok((await text()).indexOf("does the job") >= 0, "conversation grades a turn");
  /* MATH 250: KaTeX typesets the hub's own lessons, proofs open a line at a time, the whiteboard and the timed set record, the School tab leads to it */
  await go("#/school/math250"); await page.waitForTimeout(150);
  ok(await page.evaluate(() => location.hash === "#/c/math250/learn" && document.getElementById("nav_skills").getAttribute("aria-current") === "page"), "the School address of a native course opens it, under Learn");
  /* a course without a syllabus or a whiteboard, a project, and a calendar file that brings settings */
  await go("#/c/stat455/learn/st_logistic"); ok(/Suggested by/.test(await text()) && await page.evaluate(() => !!document.querySelector(".rcode pre") && !!document.querySelector(".lafig svg") && !document.querySelector(".katex-error")), "a statistics lesson shows its code, its picture and a suggested pace");
  await go("#/c/stat455/apply/timed"); ok(/Generalized linear models/.test(await text()) && !/Midterm/.test(await text()), "its timed sets are its own");
  await page.evaluate(() => { window.__plan = JSON.stringify(HUB.plan); HUB.plan.projects = [{ id: "p", n: "Thesis", h: 5, from: "2020-01-01", to: "2090-01-01" }]; });
  await go("#/school"); ok(/Thesis/.test(await text()) && /Goal for the week/i.test(await text()) && !/undefined|NaN/.test(await text()), "a project has its card on School");
  await go("#/calendar/settings"); ok(await page.evaluate(() => !!document.getElementById("bigday") && Array.from(document.querySelectorAll("input")).some(i => i.value === "Thesis")), "and its row in settings, next to the biggest day");
  await page.setInputFiles('input[type="file"]', { name: "t.ics", mimeType: "text/calendar", buffer: Buffer.from("BEGIN:VCALENDAR\r\nX-WR-CALNAME:Term\r\nX-SKILLBUILDER-SETUP:season=1 wake=05:30\r\nBEGIN:VEVENT\r\nUID:a\r\nDTSTART:20990105T090000\r\nDTEND:20990105T100000\r\nSUMMARY:Class\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n") }); await page.waitForTimeout(200);
  ok(await page.evaluate(() => HUB.plan.season === true && HUB.plan.wake === "05:30" && HUB.plan.cals.some(c => c.name === "Term") && /no daily limit/.test(document.body.innerText)), "one import sets the calendar and the week's settings, and says so");
  await page.evaluate(() => { HUB.plan = JSON.parse(window.__plan); });
  /* linked calendars: the connector is played by the test. A moved practice reaches the plan, a failure keeps the last copy, and the link stays private */
  ok(await page.evaluate(async () => {
    const real = window.fetch, plan0 = JSON.stringify(HUB.plan), news0 = localStorage.getItem(NEWS_KEY), url = "https://p1-caldav.icloud.com/published/2/SECRETLINK", bad = [], ck = (c, m) => { if (!c) bad.push(m); };
    const day = todayKey().replace(/-/g, ""), ics = (h, more) => "BEGIN:VCALENDAR\r\nX-WR-CALNAME:Team\r\nX-SKILLBUILDER-SETUP:season=1 wake=04:00\r\nBEGIN:VEVENT\r\nUID:pr\r\nSUMMARY:Hockey practice <b>x</b>\r\nDTSTART:" + day + "T" + h + "0000\r\nDURATION:PT1H\r\nEND:VEVENT\r\n" + (more || "") + "END:VCALENDAR\r\n";
    let answer = () => new Response(ics("16")), sent = []; window.fetch = (u, o) => { if (String(u) !== "https://t.workers.dev/calendar") return real(u, o); sent.push([o.method, o.body, o.headers.authorization, Object.keys(o.headers).length]); return Promise.resolve(answer()); };
    const busy = () => plImported(HUB.plan, todayKey()).filter(b => b.cal === "Team").map(b => b.f / 60).join();
    HUB.plan.cals = [{ name: "Team", k: "hockey", on: true, at: 1, ev: [{ n: "Old practice", uid: "pr", key: todayKey(), min: 600, dur: 60 }] }]; const imported = JSON.stringify(HUB.plan.cals);
    newsSave({ url: "https://t.workers.dev", key: "k".repeat(32) }); const wake = HUB.plan.wake, season = HUB.plan.season;
    location.hash = "#/calendar/settings"; await new Promise(r => setTimeout(r, 150));
    const type = async v => { document.getElementById("feedurl").value = v; document.querySelector("#feeds form").requestSubmit(); await new Promise(r => setTimeout(r, 150)); };
    await type("not a link"); ck(/not a calendar link/.test(document.getElementById("feeds").textContent) && !sent.length, "refuses what is no link");
    ck(busy() === "10", "the imported copy counts until then");
    await type(url.replace("https", "webcal")); ck(JSON.stringify(sent) === JSON.stringify([["POST", url, "Bearer " + "k".repeat(32), 1]]), "asks the connector: " + JSON.stringify(sent));
    ck(busy() === "16", "the link replaces the import: " + busy()); ck(JSON.stringify(HUB.plan.cals) === imported, "and leaves it saved"); ck(HUB.plan.wake === wake && HUB.plan.season === season, "a linked file cannot change settings");
    const t = document.getElementById("feeds"); ck(/iCloud/.test(t.textContent) && t.textContent.indexOf("SECRETLINK") < 0 && /not used while Team is linked/.test(document.body.textContent), "shown without the link");
    answer = () => new Response(ics("18", "BEGIN:VEVENT\r\nUID:h\r\nSUMMARY:Essay due\r\nDTSTART;VALUE=DATE:" + day + "\r\nEND:VEVENT\r\n")); await feedFetch(true); ck(busy() === "18", "a moved practice"); ck(/moved from today at 4/.test(document.getElementById("feeds").textContent) && !document.querySelector("#feeds li b"), "is said, as text"); ck(plDeadlines(HUB.plan, todayKey(), 3).some(d => d.n === "Essay due"), "a new deadline arrives");
    for (const [r, say] of [[() => new Response("<html>sign in</html>"), /could not be read/], [() => new Response(ics("20").slice(0, -30)), /could not be read/], [() => new Response('{"error":"path"}', { status: 404 }), /before calendar links/], [() => new Response('{"error":"refused"}', { status: 502 }), /refused the link/], [() => { throw 0; }, /could not be reached/]]) { answer = r; await feedFetch(true); ck(busy() === "18" && say.test(document.getElementById("feeds").textContent), "a failure keeps the last copy: " + say); }
    const n = sent.length; await feedFetch(); ck(sent.length === n, "not asked again within 15 minutes");
    saveNow(); const hub = JSON.stringify(syncOut(false)), back = backupData(), all = JSON.stringify(back); ck(hub.indexOf("SECRETLINK") < 0 && hub.indexOf("Essay due") < 0, "nothing in the readable sync"); ck(all.indexOf("SECRETLINK") < 0 && all.indexOf("Essay due") < 0, "nor in the backup");
    syncApply(hsMergeAll(syncLocal(), hsNorm(JSON.parse(all)))); ck(feedList().length === 1, "restoring a backup keeps the link");
    const id = feedList()[0].id; lifePut("feeds", id, { del: true, url: "" }); await feedFetch(); ck(busy() === "10" && localStorage.getItem("sb-life-v1").indexOf("SECRETLINK") < 0 && localStorage.getItem("sb-feeds-v1").indexOf("Hockey") < 0, "removed: the link and its events are gone, the import is back");
    window.fetch = real; HUB.plan = JSON.parse(plan0); news0 == null ? localStorage.removeItem(NEWS_KEY) : localStorage.setItem(NEWS_KEY, news0); saveNow(); if (bad.length) console.log("linked calendars: " + bad.join("; ")); window.__bad = bad; return !bad.length;
  }), "linked calendars: " + await page.evaluate(() => (window.__bad || []).join("; ")));
  /* the backup, by the real buttons: the file arrives whole, the page says so, and it can be put back */
  await go("#/sync");
  {
    const button = t => page.locator("#main").getByRole("button", { name: t, exact: true });
    const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 5000 }).catch(() => null), button("Download backup").click()]);
    const file = dl && await dl.path(), saved = file ? fs.readFileSync(file, "utf8") : "";
    ok(dl && /^ascend-backup-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()), "Download backup saves a file");
    ok(saved && await page.evaluate(t => hsCanon(JSON.parse(t)) === hsCanon(JSON.parse(JSON.stringify(backupData()))), saved), "the backup holds everything");
    ok(await page.evaluate(() => /sent to your Downloads folder/.test(document.getElementById("bksay").textContent)), "the page says where the backup went");
    const [pick] = await Promise.all([page.waitForEvent("filechooser", { timeout: 5000 }).catch(() => null), button("Restore from file").click()]);
    if (pick) await pick.setFiles({ name: "b.json", mimeType: "application/json", buffer: Buffer.from(saved || "{}") });
    ok(pick && await page.waitForFunction(() => /Restored\./.test(document.getElementById("toasts").textContent), null, { timeout: 5000 }).then(() => true, () => false), "Restore from file reads it back");
    ok(await page.evaluate(async () => {
      const dev = guessDevice, had = ["share", "canShare"].map(k => Object.getOwnPropertyDescriptor(navigator, k)), says = () => document.getElementById("bksay").textContent; let got = null, fail = null;
      const put = (k, v) => Object.defineProperty(navigator, k, { value: v, configurable: true });
      guessDevice = () => "iPhone"; put("canShare", () => true); put("share", d => { got = d.files[0].name; return fail ? Promise.reject(fail) : Promise.resolve(); });
      await saveBackup(); const good = /^ascend-backup-/.test(got) && /handed over/.test(says());
      fail = new DOMException("closed", "AbortError"); await saveBackup(); const shut = /Not saved/.test(says());
      guessDevice = dev; ["share", "canShare"].forEach((k, i) => { delete navigator[k]; if (had[i]) Object.defineProperty(navigator, k, had[i]); }); backupSaid = null;
      return good && shut;
    }), "an iPhone saves through the share sheet, and closing it says not saved");
  }
  await go("#/c/math250/learn/la_ftlm"); await page.waitForTimeout(150);
  ok(await page.evaluate(() => document.querySelectorAll("#main .katex").length > 10 && !document.querySelector("#main .katex-error") && document.querySelector("#main").innerText.indexOf("\\(") < 0), "a lesson is typeset with no LaTeX left over");
  await page.click("text=Show the first line"); ok(await page.evaluate(() => document.querySelectorAll(".proof")[0].querySelectorAll("li").length === 1), "a proof opens one line at a time");
  await go("#/c/math250/apply/board/cs"); await page.click("text=Hint 1"); await page.waitForTimeout(60);
  ok(await page.evaluate(() => document.querySelectorAll(".wbh li").length === 1), "a hint shows");
  await page.click("text=show the model proof"); await page.waitForTimeout(60); await page.click("text=Right idea"); await page.waitForTimeout(80);
  ok(await page.evaluate(() => HUB.apply["math250:board"].done.cs === 0.6 && location.hash === "#/c/math250/apply/board"), "the proof is graded and saved");
  await go("#/c/math250/apply/timed"); await page.click("text=Midterm: stages 1 to 3"); await page.waitForTimeout(150);
  for (let i = 0; i < 40; i++) { const st = await page.evaluate(() => ({ s: !!sess, answered })); if (!st.s) break; if (st.answered) { await page.evaluate(() => advance()); await page.waitForTimeout(40); continue; } await page.evaluate(() => submit(String(q.answer))); await page.waitForTimeout(40); if (await page.evaluate(() => !!(q && q.confPending))) await page.evaluate(() => pickConfidence("s")); }
  ok(await page.evaluate(() => HUB.apply["math250:timed"] && HUB.apply["math250:timed"].best === 1), "a timed set of twelve records its score");
  /* Math 340 inside the hub: its links point back into the hub, KaTeX typesets, a cram session runs on the keyboard, the exam clock stops on leaving */
  await go("#/school/math340"); await page.waitForTimeout(200);
  ok(await page.evaluate(() => [...document.querySelectorAll("#schoolApp a[href^='#/']")].every(a => a.getAttribute("href").indexOf("#/school/math340/") === 0)), "the course dashboard's links stay in the hub");
  await go("#/school/math340/reference"); await page.waitForTimeout(300);
  ok(await page.evaluate(() => document.querySelectorAll("#schoolApp .katex").length > 20), "the reference page is typeset by KaTeX inside the hub");
  await go("#/school/math340/flashcards"); await page.click("text=Cram all decks"); await page.waitForTimeout(150);
  ok(await page.evaluate(() => !!document.querySelector("#schoolApp #fcCard")), "a cram session shows a card");
  await page.keyboard.press("Space"); await page.waitForTimeout(80);
  ok(await page.evaluate(() => !!document.querySelector("#schoolApp #fcGot")), "space reveals the card");
  await page.keyboard.press("2"); await page.waitForTimeout(80);
  ok(await page.evaluate(() => { const st = JSON.parse(localStorage.getItem("math340-progress-v1") || "{}"); return st.cards && Object.keys(st.cards).length === 1 && document.querySelector("#schoolApp .fc-progress").textContent.indexOf("1 ✓") >= 0; }), "2 grades it and the course store saved it");
  await page.click("#pnav, nav.subnav >> text=Flashcards").catch(() => {}); await page.waitForTimeout(120);
  ok(await page.evaluate(() => !!document.querySelector("#schoolApp #fcAll")), "the tab you are on redraws the page out of the session");
  await go("#/school/math340/exam"); await page.click("text=Wednesday quiz"); await page.waitForTimeout(200);
  ok(await page.evaluate(() => SCHOOL_APPS.math340.inProgress() && !!document.querySelector("#schoolApp .exam-clock")), "a quiz sitting is in progress with its clock");
  await go("#/home"); { const t = await text(); ok(t.indexOf("MATH 250") >= 0 && t.indexOf("MATH 340") < 0, "Today draws after the course page, without the finished course"); }
  await go("#/school/math340/exam"); await page.waitForTimeout(150);
  ok(await page.evaluate(() => !!document.querySelector("#schoolApp .exam-clock")), "coming back resumes the sitting, as the app does on its own");
  await page.evaluate(() => SCHOOL_APPS.math340.leave());
  /* PokerPro inside the hub: the hub's header and tabs, the app in its frame with no header of its own, the hub's hash following the app */
  await go("#/poker/learn"); await page.waitForTimeout(900);
  const pokerFrameOf = () => page.frames().find(f => f !== page.mainFrame() && f.url().indexOf("/poker/") >= 0);
  const pf = pokerFrameOf();
  ok(!!pf, "PokerPro's frame loaded");
  ok(pf && (await pf.textContent("body")).indexOf("PokerPro") >= 0 && await pf.evaluate(() => document.documentElement.classList.contains("embedded") && getComputedStyle(document.querySelector(".top")).display === "none"), "the frame is in embedded mode without its own header");
  ok(await page.evaluate(() => document.querySelector("#pnav a[aria-current=page]").textContent === "Learn" && document.querySelector("#phead h1").textContent === "Poker"), "the hub draws Poker's header and the Learn tab");
  ok(await page.evaluate(() => parseInt(document.getElementById("pframe").style.height) > 400), "the frame took its content's height: " + await page.evaluate(() => document.getElementById("pframe").style.height));
  await pf.evaluate(() => { location.hash = "#/level"; }); await page.waitForTimeout(300);
  ok(await page.evaluate(() => location.hash === "#/poker/level" && document.querySelector("#pnav a[aria-current=page]").textContent === "Level"), "the app moving to Level moved the hub's hash and tab: " + await page.evaluate(() => location.hash));
  await page.click("#pnav >> text=Practice"); await page.waitForTimeout(300);
  ok(pokerFrameOf() === pf && /^#\/practice/.test(await pf.evaluate(() => location.hash)), "the hub's tab steered the same frame, no reload");
  await page.click("#themeBtn"); await page.waitForTimeout(150);
  ok(await pf.evaluate(() => document.documentElement.classList.contains("light")) === await page.evaluate(() => themeNow() === "light"), "the frame follows the hub's theme");
  await page.click("#themeBtn");
  /* a poker drill keeps its hint until it is asked for, and the page stays with the question from one hand to the next */
  await pf.evaluate(() => { location.hash = "#/practice/drill"; }); await page.waitForTimeout(300);
  await pf.evaluate(() => { ORDER.forEach(m => { active[m] = m === "who" ? 1 : 0; }); easeWant.who = 1; next(); }); await page.waitForTimeout(100);
  ok(await pf.evaluate(() => q.tier === 1 && !document.querySelectorAll("#help p").length && !!document.querySelector("#help .easehint")), "a guided poker question shows no hint before it is asked for");
  ok(await pf.evaluate(() => { const h = [...document.querySelectorAll("#controls .act")].map(b => b.offsetHeight + ":" + b.offsetTop); return h.length === 3 && new Set(h).size === 1; }), "its answers line up");
  await pf.click("#help .easehint"); ok(await pf.evaluate(() => document.querySelectorAll("#help p").length === 1), "a tap shows the hint");
  await pf.evaluate(() => submit(q.answer)); ok(await pf.evaluate(() => q.helped === false && skills.who.lr[0] === 1), "a hint is free on the guided step");
  const seen = sel => page.evaluate(s => { const f = document.getElementById("pframe"), r = f.contentDocument.querySelector(s).getBoundingClientRect(), t = f.getBoundingClientRect().top + r.top; return t >= 0 && t < innerHeight - 40; }, sel);
  await page.waitForTimeout(100); ok(await seen("#reveal .confq"), "how sure were you is in view");
  await pf.evaluate(() => pickConfidence("f")); await page.waitForTimeout(100); ok(await seen("#reveal .verdict"), "the verdict is in view");
  const tall = await page.evaluate(() => document.getElementById("pframe").offsetHeight);
  await pf.evaluate(() => advance()); await page.waitForTimeout(150); ok(await seen("#stage"), "the next hand's cards are in view");
  ok(await page.evaluate(() => document.getElementById("pframe").offsetHeight) < tall, "the frame shrinks back when the answer closes");
  /* the standalone apps still load on their own */
  await page.goto(base + "poker/#/home", { waitUntil: "load" }); await page.waitForTimeout(400);
  ok((await page.textContent("body")).indexOf("PokerPro") >= 0 && await page.evaluate(() => !document.documentElement.classList.contains("embedded")), "PokerPro loads on its own, with its header");
  await page.goto(base + "school/math340/#/dashboard", { waitUntil: "load" }); await page.waitForTimeout(600);
  ok((await page.textContent("body")).indexOf("Probability Studio") >= 0, "Math 340 loads on its own");
  ok(errors.length === 0, "no console errors at all: " + errors.slice(0, 6).join(" | "));
  /* a timed review session teaches the estimate, and a missed card can still be cleared today */
  await page.goto(base + "#/home", { waitUntil: "load" }); await page.waitForTimeout(300);
  { const r = await page.evaluate(() => {
      const ids = Object.keys(skills).filter(k => k.indexOf("he:w:") === 0).slice(0, 4); HUB.gstate.conf = false; HUB.pace = {};
      ids.forEach(k => { skills[k].due = 1; skills[k].box = 1; skills[k].run = 0; });
      const before = dueMinutes(ids); startSession("due", "he", ids); return { before, ids }; });
    await page.waitForTimeout(150); let missed = false, k = 0;
    for (; k < 60; k++) { const st = await page.evaluate(() => ({ s: !!sess, a: answered, over: !sess || sessOver() })); if (!st.s) break; if (st.a) { await page.evaluate(() => { CLOCK.last -= 30000; clockTouch(); advance(); }); await page.waitForTimeout(20); continue; } await page.evaluate(m => submit(m ? "zzz" : q.answer, true), !missed); missed = true; await page.waitForTimeout(20); }
    ok(await page.evaluate(ids => !sess && dueIds("he").filter(i => ids.indexOf(i) >= 0).length === 0, r.ids), "a session with a miss in it reaches All clear");
    ok(await page.evaluate(() => HUB.pace["he:review"] && HUB.pace["he:review"].n === 1 && paceFactor(HUB.pace, "he:review") !== 1.25), "and its time moved the Hebrew estimate");
    await go("#/calendar/settings"); ok((await text()).indexOf("Hebrew reviews") >= 0, "the measured pace shows in the settings"); }
  await go("#/school"); ok((await text()).indexOf("Probability") < 0 && (await text()).indexOf("Linear Algebra") >= 0, "the finished course is gone from School");
  /* Polymath at phone size: Today fits one screen, one tap logs, a note finishes a book, a reload keeps it all */
  for (const size of [{ width: 390, height: 844 }, { width: 375, height: 667 }]) {
    await page.setViewportSize(size); await go("#/polymath/today");
    const fit = await page.evaluate(() => ({ bottom: Math.round(document.querySelector(".pmfoot").getBoundingClientRect().bottom), nav: Math.round(document.getElementById("nav").getBoundingClientRect().top), wide: document.documentElement.scrollWidth - window.innerWidth }));
    ok(fit.bottom <= fit.nav && fit.wide <= 0, "Polymath Today fits " + size.width + "x" + size.height + ": ends at " + fit.bottom + ", tabs at " + fit.nav + ", overflow " + fit.wide);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click("#pmtadd10"); await page.fill("#pmtpos", "12"); await page.keyboard.press("Enter"); await page.waitForTimeout(60);
  ok(await page.evaluate(() => pmDay(PM, todayKey()).read === 12 && document.activeElement.id === "pmtpos"), "a tap adds 10, setting page 12 adds the other 2, and focus stays put");
  await page.click(".pmcard >> text=Undo"); ok(await page.evaluate(() => pmDay(PM, todayKey()).read === 10), "undo takes back the last entry");
  await page.click("#pmbusy"); ok(await page.evaluate(() => pmDay(PM, todayKey()).goal === 2 && !document.querySelector(".pmdeep")), "Busy Mode cuts the day"); await page.click("#pmbusy");
  await page.click("#pmdeep15"); ok(await page.evaluate(() => pmDeepOn(PM, todayKey()) === 15), "practice logged");
  await go("#/polymath/library"); await page.focus("#pmdnsixeasy"); await page.keyboard.press("Enter"); await page.waitForTimeout(60);
  ok(await page.evaluate(() => pmQueue(PM)[1].id === "sixeasy" && document.activeElement.id === "pmdnsixeasy"), "the queue reorders from the keyboard and keeps focus");
  { const g = await page.locator("#pmqueue li").nth(1).locator(".pmgrip"); await g.scrollIntoViewIfNeeded(); const top = await page.locator("#pmqueue li").nth(0).boundingBox(), at = await g.boundingBox(); await page.mouse.move(at.x + 10, at.y + 10); await page.mouse.down(); await page.mouse.move(at.x + 10, top.y + 4, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(60); }
  ok(await page.evaluate(() => pmQueue(PM)[0].id === "sixeasy"), "and by dragging");
  ok((await text()).indexOf("are both") < 0, "the seeded order has no field warning"); await page.click("#pmdnplato"); await page.waitForTimeout(60); ok((await text()).indexOf("are both philosophy") >= 0, "swapping Nietzsche and Plato warns"); await page.click("#pmupplato"); await page.waitForTimeout(60);
  await go("#/polymath/library/finish/mastery"); await page.fill("#pmq0", "Mastery is made."); await page.click("text=Finish the book >> nth=-1"); ok(await page.evaluate(() => PM.books.mastery.status === "active" && document.activeElement.id === "pmq1"), "three blanks do not finish a book");
  await page.waitForTimeout(700); await page.reload({ waitUntil: "load" }); await page.waitForTimeout(300); ok(await page.evaluate(() => document.getElementById("pmq0").value === "Mastery is made."), "the draft survives a reload");
  for (const i of [1, 2, 3]) await page.fill("#pmq" + i, "Answer <b>" + i + "</b>"); await page.click("button[type=submit]"); await page.waitForTimeout(100);
  ok(await page.evaluate(() => PM.books.mastery.status === "finished" && pmActive(PM).id === "sixeasy" && location.hash === "#/polymath/library/explain/mastery"), "the note finishes the book, opens the next and asks for the explanation");
  await page.fill("#pmwho", "A friend"); await page.fill("#pmgaps", "Why apprenticeships take ten years"); await page.click("button[type=submit]"); await go("#/polymath/review"); ok((await text()).indexOf("ten years") >= 0, "what was not explained is on the Review tab");
  /* phase 2: questions from the note, recall, deep fields and their evidence */
  ok(await page.evaluate(() => pmBookCards(PM, "mastery").length === 5 && /ten years/.test(pmBookCards(PM, "mastery")[4].q)), "the note became four questions, and the gap a fifth");
  await go("#/polymath/library/questions/mastery"); await page.fill("#pmcq0", "How does Greene say mastery is reached?"); await page.click("text=Remove question 2"); await page.waitForTimeout(60); await page.click("text=Save questions");
  ok(await page.evaluate(() => { const c = pmBookCards(PM, "mastery"); return c.length === 4 && c[0].q === "How does Greene say mastery is reached?" && c[0].a === null; }), "questions can be edited and removed");
  await page.evaluate(() => { Object.keys(PM.cards).forEach(k => { PM.cards[k].k = pmStep(todayKey(), -2); PM.cards[k].at = Date.now(); }); pmSave(); });
  for (const size of [{ width: 390, height: 844 }, { width: 375, height: 667 }]) for (const we of [false, true]) {
    await page.setViewportSize(size); await page.evaluate(w => { window._we = window._we || pmWeekend; pmWeekend = w ? k => [k, pmStep(k, 1)] : () => null; }, we);
    /* a wide font too: a line that only just fits here wraps on a machine with other fonts */
    for (const font of ["", '"DejaVu Sans"']) for (const read of ["now", "none", "missed"]) {
    await page.evaluate(f => { f ? document.documentElement.style.setProperty("--sans", f) : document.documentElement.style.removeProperty("--sans"); }, font);
    await page.evaluate(r => { window._pd = window._pd || pmPagesByDay; const t = todayKey(); pmPagesByDay = r === "now" ? window._pd : () => r === "none" ? {} : { [pmStep(t, -2)]: 5 }; }, read); await go("#/polymath/fields"); await go("#/polymath/today");
    const fit = await page.evaluate(() => ({ b: Math.round(document.querySelector(".pmfoot").getBoundingClientRect().bottom), n: Math.round(document.getElementById("nav").getBoundingClientRect().top), w: document.documentElement.scrollWidth - window.innerWidth, r: !!document.getElementById("pmrecall"), k: document.querySelector(".pmdeep .kick").textContent }));
    ok(fit.r && fit.b <= fit.n && fit.w <= 0 && fit.k === (we ? "Weekend block" : "Deep field"), "Today with recall due fits " + size.width + "x" + size.height + (we ? " on a weekend" : "") + ", " + read + (font ? ", wide font" : "") + ": " + JSON.stringify(fit));
    }
  }
  await page.evaluate(() => { pmWeekend = window._we; pmPagesByDay = window._pd; document.documentElement.style.removeProperty("--sans"); }); await page.setViewportSize({ width: 390, height: 844 });
  /* the reading clock, in its two longest lines */
  await page.setViewportSize({ width: 375, height: 667 }); await page.evaluate(() => document.documentElement.style.setProperty("--sans", '"DejaVu Sans"'));
  const foot = () => page.evaluate(() => Math.round(document.querySelector(".pmfoot").getBoundingClientRect().bottom - document.getElementById("nav").getBoundingClientRect().top));
  await go("#/polymath/today"); await page.click("#pmtime"); ok(await page.evaluate(() => !!pmTimer(pmActive(PM).id)) && (await text()).indexOf("Reading since") >= 0, "the reading clock starts"); ok(await foot() <= 0, "and its line fits a small phone: " + await foot());
  await page.evaluate(() => STORE.set(PM_TIMER, JSON.stringify({ b: pmActive(PM).id, t: Date.now() - 60 * 6e4 }))); await go("#/polymath/fields"); await go("#/polymath/today"); await page.click("#pmtadd20"); await page.waitForTimeout(60);
  ok(await page.evaluate(() => !pmTimer(pmActive(PM).id) && pmSittings(PM).length === 1 && pmReadPace(PM, pmActive(PM).id).per > 2.5) && (await text()).indexOf("20 pages in 60 min") >= 0, "twenty pages in an hour teach it three minutes a page"); ok(await foot() <= 0, "and that line fits: " + await foot());
  await page.click(".pmcard >> text=Undo"); ok(await page.evaluate(() => pmReadPace(PM).per === 2), "undoing the pages undoes the lesson");
  await page.click("#pmtadd20"); await page.waitForTimeout(60); ok(await foot() <= 0, "an untimed entry fits too: " + await foot()); await page.click(".pmcard >> text=Undo");
  await page.evaluate(() => document.documentElement.style.removeProperty("--sans")); await page.setViewportSize({ width: 390, height: 844 });
  await page.click("#pmrecall"); await page.waitForTimeout(80); await page.fill("#pmtyped", "Ten years of practice"); await page.click("#pmshow"); await page.waitForTimeout(60);
  ok((await text()).indexOf("Ten years of practice") >= 0 && (await text()).indexOf("Mastery is made.") >= 0, "your answer is shown beside the note");
  await page.keyboard.press("1"); await page.waitForTimeout(60); ok(await page.evaluate(() => pmRecall(PM, todayKey()).due.length === 3 && pmSchedule(PM)["mastery:0"].due === pmStep(todayKey(), 7) && document.activeElement.id === "pmtyped"), "Got it by key: back in a week, next question ready");
  await page.click("text=Undo last answer"); await page.waitForTimeout(60); ok(await page.evaluate(() => pmRecall(PM, todayKey()).due.length === 4), "undo brings it back");
  for (const r of ["pmgot", "pmpartly", "pmmissed", "pmgot"]) { await page.click("#pmshow"); await page.waitForTimeout(40); await page.click("#" + r); await page.waitForTimeout(40); }
  ok((await text()).indexOf("Nothing to recall today") >= 0 && await page.evaluate(() => pmAccuracy(PM, todayKey(), todayKey()).pct === 63), "the round ends calmly and is scored");
  await go("#/polymath/fields/phys"); await page.click("#pmstart"); await page.waitForTimeout(60); await page.click("#pmm0"); await page.waitForTimeout(60);
  ok(await page.evaluate(() => PM.fields.phys.course.url.indexOf("ocw.mit.edu") > 0 && pmWork(PM, "phys", "mile").length === 5 && !!pmWork(PM, "phys", "mile")[0].k && !document.getElementById("pmup")), "a course and milestones; a milestone alone does not offer a level");
  await page.click("text=Add a project or finished work"); await page.waitForTimeout(60); await page.fill("#pmwt", "Problem set 1"); await page.selectOption("#pmwk", "problems"); await page.click("button[type=submit]"); ok((await text()).indexOf("Say what it shows") >= 0, "work without a word on what it shows is not finished");
  await page.fill("#pmww", "Solved all five without the key"); await page.fill("#pmwu", "javascript:alert(1)"); await page.click("button[type=submit]"); await page.waitForTimeout(80); ok(await page.evaluate(() => !document.querySelector("#main a[href^='javascript']")), "a script link is never a link");
  await page.click("#pmup"); await page.waitForTimeout(60); ok(await page.evaluate(() => pmLevel(PM, "phys").name === "Conversant"), "evidence moves the level");
  await page.fill("#pmgm", "45"); await page.fill("#pmgw", "Projectiles"); await page.click("text=Log practice"); await page.waitForTimeout(60); ok((await text()).indexOf("Projectiles") >= 0, "the practice log keeps what you did");
  await go("#/polymath/fields"); await page.fill("#pmnewf", "Chemistry"); await page.click("#main form button[type=submit]"); await page.waitForTimeout(80); ok(await page.evaluate(() => document.getElementById("pmtoggle").disabled && pmDeep(PM).length === 2), "a third field starts paused");
  await go("#/polymath/fields"); await page.click("text=Make >> nth=-1"); await page.waitForTimeout(60); await page.fill("#pmwt", "One page"); await page.fill("#pmww", "The argument in my words"); await page.click("button[type=submit]"); await page.waitForTimeout(60); ok((await text()).indexOf("One page") >= 0, "a small output is kept for a field you read in");
  /* phase 3: the map, the essay, the quarter */
  { const m = await page.evaluate(() => { const T = [...document.querySelectorAll(".pmmap text")].map(t => ({ n: t.textContent, b: t.getBoundingClientRect() })), s = document.querySelector(".pmmap").getBoundingClientRect(), hit = []; T.forEach((x, i) => T.slice(i + 1).forEach(y => { if (x.b.left < y.b.right && y.b.left < x.b.right && x.b.top < y.b.bottom && y.b.top < x.b.bottom) hit.push(x.n + "/" + y.n); })); return { n: T.length, hit, out: T.filter(x => x.b.left < 24 || x.b.right > innerWidth - 24).map(x => x.n), px: 11.5 * s.width / 312 }; });
    ok(m.n > 12 && !m.hit.length && !m.out.length && m.px > 10.5, "the map's labels are legible, apart and on the page: " + JSON.stringify(m)); }
  await page.focus("g[data-k=phys]"); await page.keyboard.press("Enter"); await page.waitForTimeout(60); ok(await page.evaluate(() => document.activeElement.getAttribute("data-k") === "phys" && /Conversant/.test(document.querySelector(".pmmapd").textContent)), "the map works from the keyboard"); await page.click("g[data-k=phys] .hit"); await page.waitForTimeout(60); ok(await page.evaluate(() => pmSel === null), "and lets go on a second press");
  { const a = await page.textContent("#main .pmbook b"); await page.click("#pmanother"); await page.waitForTimeout(60); ok(a !== await page.textContent("#main .pmbook b"), "another pairing on request"); }
  await page.click("#pmwrite"); await page.waitForTimeout(60); ok(await page.evaluate(() => $("pmea").value && $("pmeb").value && $("pmea").value !== $("pmeb").value), "the essay opens with its two fields"); await page.selectOption("#pmea", "phys"); await page.selectOption("#pmeb", "read:psychology"); await page.fill("#pmet", "Practice and force"); await page.fill("#pmey", "Too short"); await page.click("button[type=submit]"); ok((await text()).indexOf("At least 150 words") >= 0, "a short essay stays a draft"); await go("#/polymath/fields"); ok((await text()).indexOf("Practice and force") >= 0, "and the draft is kept"); await page.click("text=Carry on writing"); await page.waitForTimeout(60);
  await page.fill("#pmey", "word ".repeat(160)); await page.click("button[type=submit]"); await page.waitForTimeout(80); ok(await page.evaluate(() => pmLinks(PM).some(l => l.type === "essay") && !!document.querySelector(".pmmap path.es") && pmWork(PM, "phys", "piece").some(w => w.essay)), "a finished essay draws its line and counts as evidence");
  await go("#/polymath/library/finish/mastery"); await page.selectOption("#pmto", "read:history"); await page.click("button[type=submit]"); await page.waitForTimeout(60); ok(await page.evaluate(() => pmLinks(PM).some(l => l.type === "note" && l.b === "read:history")), "a note's connection can be chosen");
  await go("#/polymath/review"); await page.fill("#pmrs", "The idea of apprenticeship"); await page.click("button[type=submit]"); await page.waitForTimeout(60); ok((await text()).indexOf("One line for each") >= 0, "the review asks for all three"); await page.fill("#pmrd", "Dates"); await page.fill("#pmrc", "Read earlier in the day"); await page.evaluate(() => { const real = Date.now, t = real(); Date.now = () => t; document.querySelector("button[type=submit]").click(); Date.now = real; }); await page.waitForTimeout(80); await page.reload({ waitUntil: "load" }); await page.waitForTimeout(300); ok(await page.evaluate(() => { const r = PM.reviews[pmReviewDue(PM, todayKey()).q.id] || PM.reviews[Object.keys(PM.reviews)[0]]; return r && !!r.k && r.change === "Read earlier in the day"; }), "and is saved");
  await go("#/polymath/library/book/new"); await page.fill("#pmbt", "<img src=x onerror=alert(1)>"); await page.fill("#pmbf", "Physics"); await page.click("button[type=submit]"); await page.waitForTimeout(80); ok(await page.evaluate(() => pmQueue(PM).length === 13 && !document.querySelector("#main img")), "a book is added, its title shown as text");
  ok(await page.evaluate(() => { const L = syncLocal(); PM = pmSeed(); syncApply(hsMergeAll(syncLocal(), hsNorm(JSON.parse(JSON.stringify(L))))); return PM.books.mastery.status === "finished" && pmDay(PM, todayKey()).read === 10; }), "a backup restores Polymath");
  for (const r of ["today", "today/settings", "library", "library/book/geb", "library/finish/mastery", "library/explain/mastery", "library/questions/mastery", "today/recall", "fields", "fields/phys", "fields/nordic", "fields/home", "fields/make/phys", "fields/make/read%3Amusic", "fields/essay/new", "review", "review/2025-Q4", "review/junk"]) { await go("#/polymath/" + r); const t = await page.evaluate(() => ({ t: document.getElementById("main").innerText, w: document.documentElement.scrollWidth - window.innerWidth, skills: document.getElementById("nav_skills").getAttribute("aria-current") })); ok(t.t.indexOf("Something went wrong") < 0 && t.t.indexOf("\u2014") < 0 && t.w <= 0 && t.skills === "page", "polymath/" + r + " draws under Skills with no em-dash and no overflow (" + t.w + ")"); }
  await go("#/skills"); ok((await text()).indexOf("Polymath") >= 0, "Polymath is on the Skills page");
  ok(errors.length === 0, "no console errors in Polymath: " + errors.slice(0, 4).join(" | "));
  /* a phone-width pass */
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(base + "#/home", { waitUntil: "load" }); await page.waitForTimeout(300);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
  ok(!wide, "no horizontal overflow at phone width");
  for (const r of ["#/quant", "#/c/chess/apply", "#/library/all", "#/calendar/week", "#/school/math340/practice", "#/poker"]) { await go(r); await page.waitForTimeout(100); const w = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]); ok(w[0] <= w[1] + 2, "no horizontal overflow at 390px on " + r + " (" + w.join("/") + ")"); }
  /* the daily plan, at two in the afternoon and again late in the evening. These scenarios are written for the week of the usual
     date, before the term: once classes are on the plan the same numbers no longer apply, so another TEST_NOW leaves them out */
  if (!process.env.TEST_NOW) { const at = h => { const d = new Date(NOW); d.setHours(h, 0, 0, 0); return d; };
    await page.clock.setFixedTime(at(14)); await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => { HUB.plan = plDefault(); HUB.pace = {}; HUB.apply = {}; HUB.gstate.planDone = {}; HUB.gstate.planLast = ""; delete plog[todayKey()]; PM = pmSeed(); pmWeekend = () => null; saveNow(); STORE.set(PM_KEY, JSON.stringify(PM)); });
    const plan = () => page.evaluate(() => { const p = planToday(); return { todo: p.todo, left: p.left, used: p.used, budget: p.budget, ends: p.ends, over: p.over, done: p.doneTotal, b: p.blocks.map(b => ({ s: b.skill, k: b.kind, m: b.min, at: b.at, d: !!b.done, w: !!b.deferred, l: b.label, p: b.pages })) }; });
    await go("#/skills"); await go("#/home"); const a = await plan(), t = await text(), live = a.b.filter(b => !b.d && !b.w);
    ok(a.todo === live.reduce((x, b) => x + b.m, 0) && live.every(b => b.at && b.at.f >= 840), "the plan's total is the sum of its blocks, all from now on");
    ok(a.used <= a.budget && live.some(b => b.s === "polymath" && b.k === "read" && b.m === Math.round(b.p * 2)), "Polymath reading is on the plan inside the budget: " + JSON.stringify(live.map(b => [b.s, b.k, b.m])));
    ok(/left, finished by/.test(t) && t.indexOf("Polymath") >= 0, "Today says how long is left and when it ends");
    await go("#/skills"); await go("#/home"); ok(JSON.stringify((await plan()).b) === JSON.stringify(a.b), "opening Today again shows the same plan");
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "the plan fits a phone");
    await page.click('.pblock[href="#/polymath/today"]'); await page.waitForTimeout(80); await page.click("#pmtadd20"); await page.waitForTimeout(60); await go("#/home"); const r = await plan();
    ok(r.b.some(b => b.k === "read" && b.d) && Math.round(r.done - a.done) === 40, "twenty pages logged tick the reading off and count forty minutes: " + r.done);
    /* a conversation is timed, start to finish */
    await go("#/c/sv/apply/conv"); await page.click(".scen a"); await page.waitForTimeout(60);
    for (let i = 0; i < 40 && await page.evaluate(() => conv.i < conv.d.turns.length); i++) { await page.evaluate(() => { CLOCK.last -= 60000; }); await page.fill(".convin input", "ja tack"); await page.click(".convin >> text=Send"); await page.waitForTimeout(30); }
    const cv = await page.evaluate(() => ({ p: HUB.pace["sv:conv"], n: conv.d.turns.length, s: plog[todayKey()].by.sv.s / 60 }));
    ok(cv.p && cv.p.n === 1 && Math.abs(cv.s - cv.n) < 0.5, "a conversation logs the minutes it took and moves its estimate: " + JSON.stringify(cv));
    /* and so is a game */
    await page.evaluate(() => { conv = null; }); await go("#/c/chess/apply/play"); await page.click("text=Start the game"); await page.waitForTimeout(60);
    await page.evaluate(() => { clockTouch(); CLOCK.s.game = 1500; game.n = 25; game.over = "resigned"; game.result = "loss"; finishGame(); });
    ok(await page.evaluate(() => HUB.pace["chess:play"].n === 1 && applyTime("chess", "play") > 19 && Math.abs(plog[todayKey()].by.chess.s - 1500) < 5), "a 25-minute game logs 25 minutes and lengthens the next");
    await go("#/home"); ok((await plan()).b.filter(b => b.k === "apply" && !b.d).length === 0, "one applied session a day is enough");
    await go("#/calendar/settings"); const set = await text(); ok(set.indexOf("min a page") >= 0 && set.indexOf("conversations") >= 0 && set.indexOf("Break between blocks") >= 0 && set.indexOf("Polymath") >= 0, "the settings show the measured paces, the break and Polymath's priority");
    /* the week ahead: agrees with Today, and moves work off a packed day */
    await page.evaluate(() => { const d = (new Date().getDay() + 2) % 7; HUB.plan = plDefault(); HUB.plan.cap = 200; HUB.plan.heavyCap = 200; HUB.plan.share = 0; HUB.plan.priority = { poker: 0, chess: 0, sv: 0, he: 0, es: 0, polymath: 2 }; HUB.plan.week[d] = [{ n: "Work", k: "work", f: "07:00", t: "22:25" }]; PM = pmSeed(); STORE.set(PM_KEY, JSON.stringify(PM)); });
    const wk = await page.evaluate(() => { const W = weekPlan(), sh = p => p.blocks.map(b => [b.skill, b.kind, b.min]); return { same: JSON.stringify(sh(W.rows[0].plan)) === JSON.stringify(sh(planToday())), r: W.rows.map(x => [x.pages, x.goal, x.covered, x.short, x.plan.blocks.filter(b => b.kind === "lesson" && b.school && !b.nofit).length]), late: W.late.length }; });
    ok(wk.same, "the week's first day is today's plan");
    ok(wk.r[2][0] < wk.r[2][1] && wk.r[2][2] > 0 && wk.r[2][3] === 0 && wk.r[0][0] + wk.r[1][0] > wk.r[0][1] + wk.r[1][1], "a packed day's pages are read before it: " + JSON.stringify(wk.r));
    ok(wk.r[2][4] === 0 && wk.late === 0, "and no lesson is put on it");
    await go("#/calendar/week"); ok((await page.$$(".wday")).length === 7 && (await text()).indexOf("read ahead of it") >= 0, "the calendar shows the seven days");
    await page.click(".wday:nth-of-type(2) summary"); ok(await page.evaluate(() => document.querySelectorAll(".wday")[1].open && document.documentElement.scrollWidth <= window.innerWidth), "a day opens, inside a phone's width");
    ok(!/undefined|NaN/.test(await text()), "and nothing is missing from it");
    await go("#/home"); ok((await text()).indexOf("Next seven days:") >= 0, "Today says how the week looks");
    /* planned against done: kept at the first opening of a day, the same after study, compared from the next day */
    await page.evaluate(() => { HUB.gstate.planLog = {}; }); await go("#/calendar/week"); ok((await text()).indexOf("From today the app keeps") >= 0, "planned and done says when it starts");
    /* an assignment's ticked share is remembered, comes off the days after it, and follows a deadline that moves */
    ok(await page.evaluate(() => {
      const S = HUB.plan, was = S.cals, k = todayKey(), day = n => plKeyAdd(k, n).replace(/-/g, ""), c = icsParse("BEGIN:VCALENDAR\nX-WR-CALNAME:Due\nBEGIN:VEVENT\nUID:zz\nSUMMARY:Homework 9 due\nDTSTART;VALUE=DATE:" + day(3) + "\nEND:VEVENT\nEND:VCALENDAR", "x", k);
      c[0].k = "due"; c[0].on = true; c[0].at = Date.now(); S.cals = (was || []).concat(c); planLog(weekPlan(), Date.now());
      const id = "zz@" + plKeyAdd(k, 3), hw = () => planBuild(Date.now(), buildDemand(), 0, null, true).blocks.find(b => b.skill === "due:" + id), b = hw(); if (!b) { S.cals = was; return false; }
      planMark(b); projectWorked(); const m = b.min, d = plDueAll(S, plKeyAdd(k, 1)).find(x => x.id === id), left = d.days.reduce((a, x) => a + x.min, 0), stays = hw(), quiet = !Object.keys(dayDid()(k)).some(x => x.indexOf("due:") === 0);
      feedCarry([[id, "zz@later"]]); projectWorked(); const moved = plDueWorked["zz@later"] && plDueWorked["zz@later"][k] === m && !plDueWorked[id];
      delete HUB.gstate.planLog[k].t["due:zz@later:assignment"]; delete HUB.gstate.planDone[k]["due:zz@later:assignment"]; S.cals = was; projectWorked();
      return d.done === m && left === 90 - m && stays.done && stays.min === m && quiet && moved;
    }), "homework ticked today is not asked for again tomorrow");
    const pr = await page.evaluate(() => { const k = todayKey(), L = HUB.gstate.planLog, a = JSON.stringify(L[k]); planLog(weekPlan(), Date.now()); return { p: L[k].p, e: !!L[k].e, n: Object.keys(L).length, est: Object.keys(L).filter(x => L[x].e).length, same: JSON.stringify(L[k]) === a }; });
    ok(pr.p > 0 && !pr.e && pr.n === 7 && pr.est === 6 && pr.same, "a day's plan is kept once, with estimates for the six after: " + JSON.stringify(pr));
    const tk = await page.evaluate(() => { const k = todayKey(), b = planToday().blocks.filter(b => !b.done && !b.deferred)[0], was = dayDid()(k)[b.skill] || 0; planMark(b); const on = dayDid()(k)[b.skill] || 0; planMark(b); return [Math.round(on - was), b.min, Math.round((dayDid()(k)[b.skill] || 0) - was)]; }); ok(tk[0] === tk[1] && tk[2] === 0, "a ticked block counts as done, unticked it does not: " + tk);
    const dbl = await page.evaluate(() => { const k = todayKey(), L = HUB.gstate.planLog[k], keep = L.t, by = (plog[k] = plog[k] || { s: 0, n: 0, ok: 0, x: 0, by: {} }).by, was = by.sv; const o = [], D = () => Math.round(dayDid()(k).sv || 0);
      by.sv = { s: 600, n: 1, ok: 1, x: 0, r: 600 }; L.t = { "sv:review": { s: "sv", m: 25, k: "review", w: 10 } }; o.push(D()); by.sv.s = by.sv.r = 1500; o.push(D()); by.sv.s = by.sv.r = 2400; o.push(D()); by.sv.s += 900; o.push(D()); L.t = keep; if (was) by.sv = was; else delete by.sv; return o.join(); });
    ok(dbl === "35,35,40,55", "a block ticked and then logged counts once, other work on top: " + dbl);
    await page.evaluate(() => { const L = HUB.gstate.planLog; for (let i = 1; i <= 20; i++) { const k = plKeyAdd(todayKey(), -i); L[k] = { p: 90, by: { sv: 60, polymath: 30 }, at: 1 }; plog[k] = { s: 2700, n: 1, ok: 1, x: 0, by: { sv: { s: 2700, n: 1, ok: 1, x: 0 } } }; } });
    await go("#/home"); await go("#/calendar/week"); const rv = await page.evaluate(() => { const p = document.getElementById("planreview"); return { t: p.innerText, rows: p.querySelectorAll("details").length, open: p.querySelectorAll("details[open] .wrev").length, fits: document.documentElement.scrollWidth <= window.innerWidth }; });
    ok(rv.rows >= 3 && rv.open >= 2 && /done of/.test(rv.t) && rv.fits && !/undefined|NaN/.test(rv.t), "weeks side by side with their tracks: " + rv.rows + " " + rv.open); ok(/A day plans about/.test(rv.t), "and what to change when they differ");
    await go("#/home"); ok(/(This week so far|Last week):.* done of .* planned/.test(await text()), "one line on Today");
    /* pacing: with the weeks ahead full a lesson waits and Today says why; school courses share the week */
    const pc = await page.evaluate(() => { const c = COURSES.sv, keepS = JSON.stringify(skills), pl = HUB.plan; HUB.plan = plDefault(); HUB.plan.cap = 240; HUB.plan.share = 0; Object.keys(skills).forEach(k => delete skills[k]); const keepP = JSON.stringify(progress); Object.keys(progress).forEach(k => { progress[k] = 1; }); ["poker", "chess"].forEach(k => { HUB.plan.priority[k] = 0; });
      const free = weekPlan().rows[0].plan; c.lessonList.filter(passable).slice(0, 14).forEach(L => lessonSkillIds(c, L).forEach((id, j) => { const s = skillOf(id); srsGraduate(s, Date.now()); s.due = Date.now() + (8 + j % 5) * 864e5; }));
      const p = weekPlan().rows[0].plan, o = { free: free.newN, now: p.newN, full: p.full.length, line: paceLine(p) }; HUB.plan.hold = false; o.off = weekPlan().rows[0].plan.newN; Object.keys(skills).forEach(k => delete skills[k]); Object.assign(skills, JSON.parse(keepS)); Object.assign(progress, JSON.parse(keepP)); HUB.plan = pl; return o; });
    ok(pc.free > 0 && pc.now === 0 && pc.full > 0 && /No new lesson today:.*full/.test(pc.line) && pc.off > 0, "a lesson waits for the weeks ahead: " + JSON.stringify(pc));
    const four = await page.evaluate(() => { const m = SCHOOL_COURSES.filter(x => x.native)[0], pl = HUB.plan, add = ["t1", "t2", "t3"]; HUB.plan = plDefault(); HUB.plan.cap = 180; HUB.plan.share = 0; schWeek = {};
      const one = (weekPlan(), schWeek[m.id].n.slice()); add.forEach(id => { COURSES[id] = Object.assign({}, COURSES[m.native], { id: id }); SCHOOL_COURSES.push(Object.assign({}, m, { id: id, native: id, code: id })); }); schWeek = {};
      const W = weekPlan(), days = [0, 1, 2, 3, 4, 5, 6].map(d => [m.id].concat(add).reduce((a, id) => a + schWeek[id].n[d], 0)); const o = { one: one, days: days, rows: W.rows.length }; add.forEach(id => { delete COURSES[id]; SCHOOL_COURSES.pop(); }); schWeek = {}; HUB.plan = pl; return o; });
    ok(four.rows === 7 && Math.max(...four.days) - Math.min(...four.days) <= 3 && four.days.reduce((a, b) => a + b, 0) >= four.one.reduce((a, b) => a + b, 0) * 2, "four classes spread over the week: " + JSON.stringify(four));
    /* a pile of reviews: lessons wait, a second sitting takes their place, and the day it is cleared is shown */
    ok(!(await page.$(".backlog")), "no backlog, no panel"); await page.clock.setFixedTime(at(9));
    await page.evaluate(() => { const c = COURSES.sv; HUB.plan = plDefault(); HUB.plan.cap = 120; HUB.plan.share = 0; ["he", "es", "chess", "poker", "s63"].forEach(k => { HUB.plan.priority[k] = 0; }); const by = (plog[todayKey()] || {}).by || {}; if (by.sv) by.sv.r = 0; HUB.gstate.planDone = {}; c.lessonList.filter(passable).slice(0, 4).forEach(L => { progress["sv:" + L.id] = progress["sv:" + L.id] || { t: Date.now() - 9 * 864e5 }; lessonSkillIds(c, L).forEach((id, j) => { const s = skillOf(id); srsGraduate(s, Date.now()); s.due = Date.now() - (j % 6) * 864e5; }); }); });
    await go("#/calendar/week"); await go("#/home");
    const bl = await page.evaluate(() => { const p = planToday(), B = backlog(weekPlan(), Date.now()); return { held: p.held.join(), les: p.blocks.filter(b => b.kind === "lesson" && !b.school).length, again: p.blocks.filter(b => b.again && b.at).length, caught: !!B.caught, same: JSON.stringify(p.blocks.map(b => [b.skill, b.kind, b.min])) === JSON.stringify(planToday().blocks.map(b => [b.skill, b.kind, b.min])), fits: document.documentElement.scrollWidth <= window.innerWidth }; });
    ok(bl.held.indexOf("sv") >= 0 && bl.les === 0 && bl.again > 0, "new lessons wait and a second sitting takes their place: " + JSON.stringify(bl)); ok(bl.same && bl.fits, "the same plan when asked twice, inside the screen");
    ok(bl.caught && /Catching up/i.test(await text()) && /caught up (tomorrow|about)/.test(await text()), "with the day it is cleared");
    await page.evaluate(() => { const b = [...document.querySelectorAll(".pblock")].filter(a => /Second sitting/.test(a.textContent))[0]; b.querySelector("button").click(); }); ok(await page.evaluate(() => { const p = planToday(); return p.blocks.some(b => b.again && b.done) && p.blocks.some(b => b.kind === "review" && !b.again && !b.done); }), "ticking the second sitting leaves the first");
    await page.evaluate(() => { const b = planToday().blocks.filter(b => b.kind === "review" && b.skill === "sv" && !b.done)[0]; startBlock(b); }); ok(await page.evaluate(() => typeof sess !== "undefined" && !!sess), "a sitting starts a session"); await page.evaluate(() => { sess = null; });
    await page.clock.setFixedTime(at(23)); await go("#/home"); const z = await plan(); ok(z.used === 0 && z.ends === null && z.b.every(b => !b.at), "at eleven no skill asks for more: " + JSON.stringify(z.b.map(b => [b.s, b.k, b.d, b.w])));
    ok(errors.length === 0, "no console errors in the plan: " + errors.slice(0, 4).join(" | ")); }
  /* sleep and recovery, on a phone, in a page of its own */
  { const ph = await open({ viewport: { width: 390, height: 844 } }); ph.on("pageerror", e => errors.push("sleep: " + e.message));
    await ph.clock.setFixedTime(new Date(2027, 0, 12, 10, 0)); await ph.goto(base + "#/home", { waitUntil: "load" }); await ph.waitForTimeout(300);
    const hero = () => ph.textContent("#main"), redraw = () => ph.evaluate(() => route());
    await ph.evaluate(() => { HUB.plan = plDefault(); HUB.plan.week[1] = [{ n: "Hockey", k: "hockey", f: "19:00", t: "23:30" }]; route(); });
    ok(/bed by 10:30pm for 8.5 h/.test(await hero()) && /ran late, so today starts at 9am/.test(await hero()), "Today gives tonight's bedtime and why the morning moved");
    await ph.fill("#readyin", "20"); await ph.click(".ready button"); ok(/Recovery 20%: a light day/.test(await hero()), "a low score makes a light day");
    ok(await ph.evaluate(() => planToday().light && !planToday().blocks.some(b => b.kind === "lesson" && !b.school)), "with nothing new in it");
    ok(await ph.evaluate(() => { saveNow(); return JSON.stringify(syncLocal()).indexOf("sb-ready") < 0 && !JSON.stringify(Object.keys(HUB.plan)).match(/ready/); }), "the score stays out of the sync and the backup");
    await ph.reload({ waitUntil: "load" }); await ph.waitForTimeout(300); ok(/Recovery 20%/.test(await hero()), "and is there after a reload");
    await ph.click(".ready button"); ok(await ph.isVisible("#readyin"), "and can be changed");
    ok(await ph.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "nothing runs off a phone screen");
    await ph.clock.setFixedTime(new Date(2027, 0, 12, 22, 0)); await redraw(); ok(/Time to wind down/.test(await hero()) && !(await ph.$("#readyin")), "in the evening Today says to wind down");
    await ph.evaluate(() => { location.hash = "#/calendar/week"; }); await ph.waitForTimeout(200); ok(await ph.evaluate(() => document.querySelectorAll(".evt.rest").length >= 14), "the week shows sleep and wind-down");
    await ph.evaluate(() => { HUB.plan.rest = 0; route(); }); ok(await ph.evaluate(() => !document.querySelector(".evt.rest")), "and neither when it is turned off");
    await ph.evaluate(() => { HUB.plan.rest = 8.5; location.hash = "#/calendar/settings"; }); await ph.waitForSelector("#season"); await ph.selectOption("#season", "1"); await ph.waitForTimeout(100);
    ok(await ph.evaluate(() => HUB.plan.season === true && !/Cap on hockey days/.test(document.querySelector("#main").textContent) && weekPlan().rows.every(x => x.plan.over === 0 && !/limit/.test(weekGist(x)))), "in season there is no daily limit, and the limit settings step aside");
    await ph.selectOption("#season", "0"); await ph.waitForTimeout(100); ok(/Cap on hockey days/.test(await hero()), "and they come back after");
    /* WHOOP, with the connector played by the test */
    let day = { status: 409, body: { error: "signin" } }, keys = [], hr = null, asks = [];
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization" };
    await ph.route("https://c.me.workers.dev/**", r => { if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors }); const u = r.request().url(); if (/\/health/.test(u)) { asks.push(new URL(u).searchParams.get("days")); return r.fulfill(hr ? { status: 200, headers: cors, json: hr } : { status: 404, headers: cors, json: { error: "path" } }); } keys.push(r.request().headers().authorization);
      return r.fulfill(/start$/.test(u) ? { status: 200, headers: cors, json: { url: "https://evil.example/oauth" } } : /disconnect$/.test(u) ? { status: 200, headers: cors, json: { ok: true } } : { status: day.status, headers: cors, json: day.body }); });
    await ph.clock.setFixedTime(new Date(2027, 0, 13, 9, 0)); await ph.evaluate(() => { HUB.plan.rest = 8.5; location.hash = "#/calendar/settings"; }); await ph.waitForSelector("#whoopurl");
    const wt = () => ph.textContent("#whoop"), press = async n => { await ph.click("#whoop button:text-is('" + n + "')"); await ph.waitForTimeout(250); };
    await ph.fill("#whoopurl", "https://evil.example/x.workers.dev"); await press("Save"); ok(/should end in/.test(await wt()) && !keys.length, "the key is sent only to a connector address");
    await ph.fill("#whoopurl", "C.me.workers.dev/"); await press("Save"); ok(/Not signed in yet/.test(await wt()) && /c\.me\.workers\.dev\/callback/.test(await wt()), "a new connector asks for the sign-in and gives the redirect URL");
    ok(/^Bearer [0-9a-f]{48}$/.test(keys[0]), "with the key the page made"); await press("Sign in to WHOOP"); ok(ph.url().startsWith(base), "only WHOOP's own sign-in page is opened");
    day = { status: 200, body: { day: "2027-01-13", recovery: null } }; await press("Check now"); ok(/not scored last night yet/.test(await wt()), "a night not scored yet says so");
    ok(await ph.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "the WHOOP panel fits a phone");
    day.body = { day: "2027-01-13", recovery: 28, slept: 5.9, need: 8.7 }; await ph.clock.setFixedTime(new Date(2027, 0, 13, 9, 10)); await ph.evaluate(() => { location.hash = "#/home"; }); await ph.waitForTimeout(150); await ph.evaluate(() => whoopFetch()); await ph.waitForTimeout(250);
    ok(/Recovery 28%: a light day/.test(await hero()) && /Slept 5.9 h of 8.7 needed/.test(await hero()) && await ph.evaluate(() => planToday().light), "the score arrives on Today and shapes the day");
    const asked = keys.length; await ph.evaluate(() => whoopFetch()); ok(keys.length === asked, "and is not asked for again that day");
    ok(await ph.evaluate(() => { const s = JSON.stringify(syncLocal()); return s.indexOf("workers.dev") < 0 && s.indexOf(whoopCfg().key) < 0; }), "address and key stay out of the sync and the backup");
    await ph.clock.setFixedTime(new Date(2027, 0, 14, 9, 0)); await ph.evaluate(() => { readySet(todayKey(), 70); }); day.body = { day: "2027-01-14", recovery: 12 }; await ph.evaluate(() => whoopFetch()); await ph.waitForTimeout(200); ok(await ph.evaluate(() => plReady[todayKey()] === 70), "a score typed in stands");
    await ph.clock.setFixedTime(new Date(2027, 0, 15, 9, 0)); day.body = { day: "2027-01-14", recovery: 12 }; await ph.evaluate(() => whoopFetch()); await ph.waitForTimeout(200); ok(await ph.evaluate(() => plReady[todayKey()] == null) && /not scored last night yet/.test(await hero()) && !!(await ph.$("#readyin")), "yesterday's score is not used for today");
    /* Health: an older connector, then the new one without the new permissions, then with them */
    await ph.evaluate(() => healthFetch(true)); await ph.evaluate(() => { location.hash = "#/health"; }); await ph.waitForTimeout(200);
    ok(await ph.evaluate(() => HEALTH.state === "old") && /from before this page/.test(await hero()) && /Recovery/.test(await hero()), "an older connector keeps working and Health says how to update it");
    const now = new Date(2027, 0, 15, 9, 0).getTime(), full = sampleHealth(now), some = Object.assign({}, full, { missing: ["cycles", "workout"], workouts: [], days: full.days.map(x => { const y = Object.assign({}, x); delete y.strain; delete y.kj; return y; }) });
    hr = some; asks.length = 0; await ph.evaluate(() => healthFetch(true)); await ph.waitForTimeout(150); ok(asks[0] === "90" && /two more permissions/.test(await hero()) && /against your usual/.test(await hero()), "the first answer covers three months, and names what is not allowed yet");
    hr = full; asks.length = 0; await ph.evaluate(() => healthFetch(true)); await ph.waitForTimeout(200); ok(asks.join() === "4,90" && !/more permissions/.test(await hero()), "a new permission brings its three months too: " + asks.join());
    const n0 = asks.length; await ph.evaluate(() => healthFetch()); ok(asks.length === n0, "and it is not asked for again at once");
    for (const r of ["", "/sleep", "/training", "/works", "/setup", "/n/hrv", "/n/resp"]) { await ph.evaluate(h => { location.hash = "#/health" + h; }, r); await ph.waitForTimeout(150); const t = await hero(); ok(t.length > 80 && !/NaN|undefined|Something went wrong|Infinity/.test(await ph.evaluate(() => document.getElementById("main").innerHTML)) && await ph.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Health" + r + " draws and fits a phone"); }
    await ph.evaluate(() => { location.hash = "#/health/sleep"; }); await ph.waitForTimeout(150); ok(await ph.evaluate(() => { const g = document.querySelector(".hb"), was = document.querySelector(".hbars .wread").textContent; g.focus(); g.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft" })); return document.querySelector(".hbars .wread").textContent !== was && document.querySelectorAll(".hnights i").length === 14; }), "a bar can be read with the keyboard, and the nights are drawn");
    ok(await ph.evaluate(() => { const s = JSON.stringify(syncLocal()) + JSON.stringify(syncOut(true)); return !/"hrv"|ice_hockey|sb-health/.test(s) && /"hrv"/.test(localStorage.getItem("sb-health-v1")); }), "health numbers stay out of the sync and the backup");
    ok(await ph.evaluate(() => { lifePut("goals", "hs", { title: "Sleep", area: "body", kind: "sleep", ref: "", n: 5, on: todayKey(), done: "", ord: 1 }); lifePut("goals", "ht", { title: "Train", area: "body", kind: "train", ref: "", n: 4, on: todayKey(), done: "", ord: 2 }); const F = lifeFacts(lfWeek(todayKey())); location.hash = "#/goals"; return F.nights + F.workouts > 0; }), "and count toward goals"); await ph.waitForTimeout(150); ok(/of 5 nights/.test(await hero()) && /of 4 workouts/.test(await hero()), "each in its own words"); await ph.evaluate(() => { ["hs", "ht"].forEach(i => lifePut("goals", i, { del: true })); });
    hr = Object.assign({}, sampleHealth(now, true)); await ph.evaluate(() => { readySet(todayKey(), null); return healthFetch(true); }); await ph.evaluate(() => { location.hash = "#/health"; }); await ph.waitForTimeout(150); ok(/in bed by|sleep more room|working harder/.test(await hero()), "a rough week says what to do");
    await ph.evaluate(() => { const b = document.querySelector(".hadv button"); if (b) b.click(); }); ok(await ph.evaluate(() => HUB.plan.rest >= 8), "and the plan can give sleep more room");
    await ph.evaluate(() => { location.hash = "#/home"; }); await ph.waitForTimeout(200); ok(await ph.evaluate(() => !!document.querySelector(".hcard .hdials") && document.documentElement.scrollWidth <= innerWidth), "the front page has the morning's numbers");
    await ph.reload({ waitUntil: "load" }); await ph.waitForTimeout(300); ok(await ph.evaluate(() => Object.keys(HEALTH.days).length === 90), "and they are there after a reload, offline too");
    await ph.evaluate(() => { location.hash = "#/calendar/settings"; }); await ph.waitForSelector("#whoop"); await press("Disconnect WHOOP"); await press("Every device? Click again"); ok(!!(await ph.$("#whoopurl")), "and it disconnects");
    await ph.close(); }
  /* reminders, on a phone, with the connector and the phone's push service played by the test */
  { const c3 = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1" }), kp = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]), pubk = Buffer.from(await crypto.subtle.exportKey("raw", kp.publicKey)).toString("base64url");
    await steady(c3); await c3.addInitScript(k => { window.__home = sessionStorage.home === "1"; Object.defineProperty(navigator, "standalone", { get: () => window.__home }); const S = { endpoint: "https://web.push.apple.com/x", options: {}, toJSON: () => ({ endpoint: "https://web.push.apple.com/x", keys: { p256dh: k, auth: "BTBZMqHH6r4Tts7J_aSIgg" } }), unsubscribe: async () => true }; ServiceWorkerContainer.prototype.getRegistration = async () => ({ pushManager: { getSubscription: async () => null, subscribe: async o => { window.__sub = o; return S; } } }); Object.defineProperty(Notification, "permission", { get: () => window.__perm || "default" }); }, pubk);
    const p3 = await c3.newPage(), cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, content-type", "access-control-allow-methods": "GET, POST" }; p3.on("pageerror", e => errors.push("reminders: " + e.message));
    let old = true, devs = [], plans = [], tests = 0, refuse = 0; const cta = async h => { await p3.goto(base + h); await p3.waitForTimeout(400); return p3.locator("#main .rmcta").count(); };
    await c3.route("https://r.me.workers.dev/**", r => { const q = r.request(), u = new URL(q.url()).pathname, J = (j, s) => r.fulfill({ status: s || 200, headers: cors, json: j }); if (q.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors }); if (!/^\/push/.test(u)) return J({ error: "sources" }, 502); if (old) return J({ error: "path" }, 404);
      if (u === "/push") return J({ key: pubk, devices: devs, at: 0, full: false, left: 0, until: 0 }); const b = JSON.parse(q.postData()); if (u === "/push/on") { devs = [{ id: "dev1", name: b.name, p256dh: b.sub.keys.p256dh, auth: b.sub.keys.auth, last: 0, err: 0 }]; return J({ id: "dev1" }); } if (u === "/push/off") devs = []; if (u === "/push/plan") plans.push(b); if (u === "/push/test") { if (refuse) return J({ error: "push", status: refuse }, 502); tests++; } return J({ ok: true }); });
    const t3 = () => p3.textContent("#main"), tap = async n => { await p3.click("#main button:text-is('" + n + "')"); await p3.waitForTimeout(900); };
    await p3.goto(base + "#/reminders"); await p3.waitForTimeout(400); ok(/Turn on sync/.test(await t3()) && /no connector yet/.test(await t3()) && /Time to wind down/.test(await t3()), "without a connector, reminders say what is missing and what is coming");
    const lk3 = await p3.evaluate(() => { const was = lifeLock, tok = sync.token, say = () => { route(); const h = document.querySelector("#main .rmhero"); return h.textContent + "|" + [...h.querySelectorAll("a")].map(a => a.getAttribute("href")).join(); }; sync.token = "t"; const a = say(); lifeLock = { key: null, seen: { at: 5 }, over: 0 }; const b = say(); lifeLock = { key: { s: 5 }, seen: { at: 5 }, over: 0 }; const c = say(); lifeLock = was; sync.token = tok; return [a, b, c]; });
    ok(/Open the sync page/.test(lk3[0]) && /Enter your passphrase.*\|#\/sync$/.test(lk3[1]) && /Sync now/.test(lk3[2]), "a device whose connector is set up elsewhere is sent to sync and the passphrase, not to a new setup: " + lk3.join(" / ").slice(0, 300));
    await p3.evaluate(() => { newsSave({ url: "https://r.me.workers.dev", key: "k".repeat(32) }); lifePut("todos", "essay", { text: "Secret essay", due: lfAdd(todayKey(), 2), by: true, done: "" }); RM.asked = 0; route(); }); await p3.waitForTimeout(400); ok(/from before reminders existed/.test(await t3()), "an older connector is named as one");
    old = false; await tap("Try again"); ok(/Add to Home Screen/.test(await t3()) && !/Turn on for this/.test(await t3()), "an iPhone in Safari is told to add the app first");
    await p3.evaluate(() => { sessionStorage.home = "1"; }); await p3.reload(); await p3.waitForTimeout(700); ok(await cta("#/sync") === 1 && await cta("#/tasks") === 1 && /notifications on this iPhone/.test(await p3.textContent("#main .rmcta")), "Tasks and Sync offer notifications while they are off");
    await p3.click("#main .rmcta"); await p3.waitForTimeout(700); await tap("Turn on for this iPhone");
    ok(/Reminders are on/.test(await t3()) && await p3.evaluate(k => rmB64(window.__sub.applicationServerKey) === k && window.__sub.userVisibleOnly, pubk), "on the Home Screen one tap turns them on");
    const sent = JSON.stringify(plans[plans.length - 1] || {}); ok(/"eve:/.test(sent) && plans[plans.length - 1].items.every(i => i.to.dev1.length > 500) && !/essay/i.test(sent), "the plan goes out with its words locked");
    await tap("Send a test"); ok(tests === 1 && /Sent\./.test(await t3()), "a test can be sent"); refuse = 403; await tap("Send a test"); ok(/code 403/.test(await t3()) && !/Sent\./.test(await t3()), "a refused test says so, with the code"); refuse = 0;
    ok(await cta("#/sync") === 0 && await cta("#/tasks") === 0 && /Reminder settings/.test(await t3()), "the offer goes once they are on"); await p3.goto(base + "#/reminders"); await p3.waitForTimeout(500);
    let had = plans.length; await p3.click("#rm_bed"); await p3.waitForTimeout(3200); ok(plans.length === had + 1 && !/"bed:/.test(JSON.stringify(plans[had])) && await p3.evaluate(() => HUB.plan.remind.bed === false && document.activeElement.id === "rm_bed"), "a kind switched off is out of the next plan");
    had = plans.length; await p3.evaluate(() => remindSend()); await p3.waitForTimeout(300); ok(plans.length === had, "nothing new, nothing sent");
    await p3.evaluate(() => { sync.token = "t"; sync.at = 0; lifePut("todos", "late", { text: "x", due: lfAdd(todayKey(), 4), by: true, done: "" }); return remindSend(); }); ok(plans.length === had, "a device that has not synced yet does not replace the plan"); await p3.evaluate(() => { sync.token = ""; });
    ok(await p3.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "the page fits a phone"); await p3.evaluate(() => { window.__perm = "denied"; }); await tap("Turn off here"); ok(/are blocked/.test(await t3()) && !devs.length, "it turns off, and a blocked phone is told where to allow it");
    await c3.close(); }
  ok(cspHits.length === 0, "no Content-Security-Policy violations: " + cspHits.slice(0, 3).join(" | "));
  console.log("smoke: " + (n - fails) + "/" + n + " passed" + (errors.length ? "\n" + errors.join("\n") : ""));
  /* months of overdue reviews, saved before the restart: the schedule starts today, once, and nothing earned is lost */
  { const p2 = await open({ viewport: { width: 1100, height: 900 } }), ctx2 = p2.context(); p2.on("pageerror", e => errors.push("restart: " + e.message));
    await p2.clock.setFixedTime(new Date(2026, 11, 26, 9)); await p2.goto(base + "#/home"); 
    const read = () => p2.evaluate(() => ({ r: HUB.restart, late: Math.max(overdueDays(allSkillIds()), pokerRead().overdue), box: skills["chess:chvalue"] && skills["chess:chvalue"].box, xp: hubTotalXP(), lessons: Object.keys(progress).length, poker: pokerRead().skills, text: document.body.innerText }));
    await p2.evaluate(() => { const old = Date.now() - 91 * 864e5, sk = { box: 3, due: old, run: 0, n: 9, ok: 8, lapses: 0, last: old - 7 * 864e5, secs: 90, hist: [] };
      COURSES.he.lessonList.concat(COURSES.chess.lessonList).slice(0, 12).forEach(L => { progress[L.course + ":" + L.id] = old; lessonSkillIds(COURSES[L.course], L).forEach(id => { skills[id] = Object.assign({}, sk); }); });
      skills["chess:chvalue"] = Object.assign({}, sk); plog[dayKey(old)] = { s: 600, n: 9, ok: 8, x: 120, by: {} };
      STORE.set(POKER_KEYS.course, JSON.stringify({ progress: { price: 1 }, skills: { potodds: Object.assign({}, sk) }, plog: {} })); saveNow(); });
    const before = await p2.evaluate(() => Object.keys(progress).length);
    await p2.reload(); await p2.waitForTimeout(700); const a = await read();
    ok(a.r && a.late < 1 && !/Overdue by/.test(a.text) && /schedule starts today/.test(a.text), "a 91-day backlog restarts today: " + JSON.stringify(a.r) + " late " + a.late);
    ok(a.box === 3 && a.xp === 120 && a.lessons === before && a.poker === 1, "boxes, XP and lessons are kept");
    await p2.clock.setFixedTime(new Date(2027, 0, 20, 9)); await p2.reload(); await p2.waitForTimeout(700); const b = await read();
    ok(b.r.at === a.r.at && b.late > 5 && !/schedule starts today/.test(b.text), "it runs once: a later backlog is shown as it is");
    await ctx2.close(); }
  if (fails) console.log("To repeat it: TEST_SEED=" + SEED + (process.env.TEST_NOW ? " TEST_NOW=" + NOW : "") + " node tools/smoke.js");
  await browser.close(); server.close();
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); server.close(); process.exit(1); });
