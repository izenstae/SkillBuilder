/* The two service workers against stand-in caches: the newest page when the site answers, the saved copy when it is
   offline, and the saved copy too when the address answers with an error page (the site is down, or was renamed). */
const fs = require("fs"), path = require("path"), vm = require("vm");
let n = 0, fails = 0;
const eq = (a, b, m) => { n++; if (a !== b) { fails++; console.log("  FAIL " + m + " (got " + a + ", want " + b + ")"); } };
const HOME = "https://site.example/App/";
function worker(file, scope) {
  const on = {}, stores = {}, abs = u => new URL(typeof u === "string" ? u : u.url, scope).href;
  const open = k => { const m = stores[k] = stores[k] || new Map(); return { put: async (u, r) => { m.set(abs(u), r); }, add: async () => {}, addAll: async () => {} }; };
  const caches = { open: async k => open(k), keys: async () => Object.keys(stores), delete: async k => delete stores[k],
    match: async u => { for (const k of Object.keys(stores)) if (stores[k].has(abs(u))) return stores[k].get(abs(u)).clone(); } };
  const w = { net: null };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", file), "utf8"), { caches, URL, Promise, fetch: r => w.net(r), self: { location: new URL("sw.js", scope), addEventListener: (k, f) => { on[k] = f; } } });
  w.ask = async u => { let p; on.fetch({ request: { method: "GET", mode: "navigate", url: u }, respondWith: x => { p = x; } }); const r = await p; await new Promise(z => setTimeout(z, 0)); return r ? r.status + " " + await r.text() : "nothing"; };
  return w;
}
(async () => {
  for (const [file, scope] of [["sw.js", HOME], ["poker/sw.js", HOME + "poker/"]]) {
    const w = worker(file, scope), at = file === "sw.js" ? scope : scope + "index.html";
    const say = (t, s) => async () => new Response(t, { status: s || 200 });
    w.net = say("gone", 404); eq(await w.ask(at), "404 gone", file + ": with nothing saved an error page is shown as it is");
    w.net = say("v1"); eq(await w.ask(at), "200 v1", file + ": the site's own page");
    w.net = say("v2"); eq(await w.ask(at), "200 v2", file + ": the newest page while online");
    w.net = async () => { throw new Error("offline"); }; eq(await w.ask(at), "200 v2", file + ": the saved copy offline");
    for (const s of [404, 503]) { w.net = say("gone", s); eq(await w.ask(at), "200 v2", file + ": the saved copy when the address answers " + s); }
    w.net = say("v3"); eq(await w.ask(at), "200 v3", file + ": and the site again once it is back");
  }
  console.log(fails ? fails + " of " + n + " failed" : "all " + n + " passed"); process.exit(fails ? 1 : 0);
})();
