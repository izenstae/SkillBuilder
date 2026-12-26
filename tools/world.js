/* The News page's public file. Run by the deploy workflow, twice a day and on every publish:
     node tools/world.js <out.json> [address of the file now on the site]
   Only US government records, which are free to reprint and need no key: Treasury yields, the New York Fed's fed funds rate,
   BLS prices and jobs, Federal Reserve announcements, and the dates of the coming releases. Headlines from newspapers never go in this file; they come through the
   private connector in news/. Each part stands alone: one that fails keeps the last published value, with its own older
   date. It never stops a deploy: with nothing new and nothing old it writes no file, and the page says so. */
const fs = require("fs"), path = require("path");
const { wdNorm } = require("../sb/world.js");

const TREASURY = y => "https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/" + y + "/all?type=daily_treasury_yield_curve&field_tdr_date_value=" + y + "&page&_format=csv";
const EFFR = "https://markets.newyorkfed.org/api/rates/unsecured/effr/last/250.json";
const BLS = "https://api.bls.gov/publicAPI/v1/timeseries/data/";
const FED = "https://www.federalreserve.gov/feeds/press_monetary.xml";
const CURVE = [["3m", "3 Mo"], ["1y", "1 Yr"], ["2y", "2 Yr"], ["5y", "5 Yr"], ["10y", "10 Yr"], ["20y", "20 Yr"], ["30y", "30 Yr"]];

/* the Treasury's table: a date and a column for each maturity. The days that have the whole curve, oldest first */
function parseTreasury(text) {
  const rows = String(text).trim().split(/\r?\n/).map(l => l.split(",").map(c => c.replace(/"/g, "").trim())), head = rows.shift() || [];
  return rows.map(c => { const d = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(c[0] || ""); return d && { d: d[3] + "-" + d[1] + "-" + d[2], y: CURVE.map(([l, n]) => { const v = c[head.indexOf(n)]; return [l, v ? +v : NaN]; }) }; })
    .filter(r => r && r.y.every(p => isFinite(p[1]))).sort((a, b) => a.d < b.d ? -1 : 1);
}
/* a BLS series by month, oldest first; yearly averages (M13) and months never published left out */
function parseBls(text) {
  const s = ((JSON.parse(text).Results || {}).series || [])[0];
  return ((s && s.data) || []).filter(x => /^M(0\d|1[0-2])$/.test(x.period) && x.value !== "" && isFinite(+x.value)).map(x => ({ d: x.year + "-" + x.period.slice(1) + "-01", v: +x.value })).sort((a, b) => a.d < b.d ? -1 : 1);
}
const last2 = (id, r) => ({ id, v: r[r.length - 1].v, p: r.length > 1 ? r[r.length - 2].v : null, d: r[r.length - 1].d, h: r.slice(-260).map(x => [x.d, x.v]) });   /* h: what its own page draws */
/* the index twelve months apart, as a percent. Matched by date, so a missing month leaves a gap and not a wrong year */
function yearOver(rows) {
  const by = {}; rows.forEach(r => { by[r.d] = r.v; });
  return rows.map(r => { const was = by[(+r.d.slice(0, 4) - 1) + r.d.slice(4)]; return was ? { d: r.d, v: Math.round(1000 * (r.v / was - 1)) / 10 } : null; }).filter(Boolean);
}
/* the change from the month before, only where that month exists */
function monthly(rows) {
  const n = d => +d.slice(0, 4) * 12 + +d.slice(5, 7);
  return rows.map((r, i) => i && n(r.d) - n(rows[i - 1].d) === 1 ? { d: r.d, v: Math.round(r.v - rows[i - 1].v) } : null).filter(Boolean);
}
async function get(url) {
  let err;
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (compatible; daily rates page)" }, signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.text();
    } catch (e) { err = e; }
  }
  throw err;
}
async function build(old, load, now, say) {
  const { parseRss } = await import("../news/src/index.js"), { schedule, shown } = await import("../news/src/econ.js");
  let fresh = 0;
  const some = (r, why) => { if (!r.length) throw new Error(why); return r; };
  const part = async (name, fn, was) => { try { const x = await fn(); fresh++; return x; } catch (e) { say("kept the last " + name + ": " + (e && e.message)); return was || null; } };
  const was = (list, id) => ((old || {})[list] || []).filter(q => q.id === id)[0];
  const rows = await part("Treasury yields", async () => {
    const y = new Date(now).getUTCFullYear(); let r = parseTreasury(await load(TREASURY(y)).catch(e => { if (new Date(now).getUTCMonth()) throw e; return ""; }));
    if (r.length < 260) r = parseTreasury(await load(TREASURY(y - 1)).catch(() => "")).concat(r);   /* a year back, for the chart */
    return some(r, "no days");
  });
  const y10 = rows ? last2("y10", rows.map(r => ({ d: r.d, v: r.y[4][1] }))) : was("quotes", "y10");
  const macro = [
    await part("inflation", async () => last2("cpi", some(yearOver(parseBls(await load(BLS + "CUUR0000SA0"))), "no year apart")), was("macro", "cpi")),
    await part("unemployment", async () => last2("unrate", some(parseBls(await load(BLS + "LNS14000000")), "no months")), was("macro", "unrate")),
    await part("jobs", async () => last2("jobs", some(monthly(parseBls(await load(BLS + "CES0000000001"))), "no month before")), was("macro", "jobs")),
    await part("fed funds rate", async () => last2("ffr", some((JSON.parse(await load(EFFR)).refRates || []).filter(x => x.type === "EFFR").map(x => ({ d: x.effectiveDate, v: +x.percentRate })).sort((a, b) => a.d < b.d ? -1 : 1), "no days")), was("macro", "ffr"))
  ];
  const news = await part("Fed announcements", async () => some(parseRss(await load(FED)), "no items").slice(0, 3).map(x => ({ k: "economy", t: x.t, u: x.u, s: "Federal Reserve", at: x.at })), (old || {}).news);
  const cal = await schedule(load, now, "", (old || {}).cal, say); if (cal.ok) fresh++;
  return { fresh, data: wdNorm({ v: 1, cal: shown(cal.list), at: fresh ? now : old ? old.at : 0, quotes: [y10], curve: rows ? rows[rows.length - 1] : old && old.curve, macro, news: news || [] }) };
}

module.exports = { parseTreasury, parseBls, yearOver, monthly, build };
if (require.main === module) (async () => {
  const out = process.argv[2], live = process.argv[3]; let old = null;
  if (live) try { old = wdNorm(JSON.parse(await get(live))); } catch (e) { console.log("no earlier file on the site: " + e.message); }
  const r = await build(old, get, Date.now(), m => console.log(m));
  if (!r.data) { console.log("::warning::nothing could be fetched, so no News file was written"); return; }
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(r.data));
  console.log("news file: " + r.fresh + " of 7 parts fresh. " + JSON.stringify(r.data));
})().catch(e => { console.log("::warning::News file failed: " + (e && e.message)); });
