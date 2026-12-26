/* The economic calendar: which US figures come out, when, and what they said.
   Dates come from the agencies' own calendar files (BLS, BEA) and, for the rest, from FRED's release dates. Figures come from
   FRED's free API, which needs a key, and FRED carries a new one soon after its agency publishes it. Nobody gives away the
   forecasts, so each figure is set against the one before it. tools/world.js uses the schedule half without a key. */

export const BLS_ICS = "https://www.bls.gov/schedule/news_release/bls.ics";
export const BEA_ICS = "https://www.bea.gov/news/schedule/ics/online-calendar-subscription.ics";
const FRED = "https://api.stlouisfed.org/fred/", DAY = 864e5;
/* the second day of each meeting, from federalreserve.gov/monetarypolicy/fomccalendars.htm, read Dec 2026 */
const FOMC = ["2027-01-27", "2027-03-17", "2027-04-28", "2027-06-09", "2027-07-28", "2027-09-15", "2027-10-27", "2027-11-17"];
/* BLS adds a year to its calendar file late, so these, from bls.gov/schedule/2027 read Dec 26, 2026, stand in until it does */
const BLS_NEXT = { jolts: ["01-05", "02-02", "03-09", "03-30"], jobs: ["01-08", "02-05", "03-05", "04-02"], cpi: ["01-13", "02-11", "03-10", "04-13"], ppi: ["01-14", "02-12", "03-12", "04-14"], import: ["01-15", "02-17", "03-17", "04-16"], eci: ["01-29", "04-30"], product: ["02-04", "03-04"] };

/* id, the agency's file it is in, its name there and at FRED, the usual hour in New York, how often (m, q, w),
   and the figures: [label, FRED series, units, how it is written]. Units: lin the level, chg the change, pch the percent change,
   pc1 the percent change over a year, pca the yearly rate */
const E = (id, src, re, t, every, figs) => ({ id, src, re, t, every, figs });
export const EVENTS = [
  E("cpi", "bls", /^Consumer Price Index/, "08:30", "m", [["Prices, over a year", "CPIAUCNS", "pc1", "%1"], ["Prices, in the month", "CPIAUCSL", "pch", "%1"], ["Core, over a year", "CPILFENS", "pc1", "%1"], ["Core, in the month", "CPILFESL", "pch", "%1"]]),
  E("pce", "bea", /^Personal Income and Outlays/, "08:30", "m", [["Prices, over a year", "PCEPI", "pc1", "%1"], ["Core, over a year", "PCEPILFE", "pc1", "%1"], ["Core, in the month", "PCEPILFE", "pch", "%1"], ["Spending, in the month", "PCE", "pch", "%1"], ["Income, in the month", "PI", "pch", "%1"]]),
  E("jobs", "bls", /^(The )?Employment Situation(?! of)/, "08:30", "m", [["Jobs added", "PAYEMS", "chg", "k0"], ["Unemployment", "UNRATE", "lin", "%1"], ["Hourly pay, in the month", "CES0500000003", "pch", "%1"]]),
  E("gdp", "bea", /^(GDP|Gross Domestic Product)(?! by )/, "08:30", "q", [["Growth, yearly rate", "A191RL1Q225SBEA", "lin", "%1"]]),
  E("ppi", "bls", /^Producer Price Index/, "08:30", "m", [["Prices, in the month", "PPIFIS", "pch", "%1"], ["Core, in the month", "PPIFES", "pch", "%1"]]),
  E("claims", "", /^Unemployment Insurance Weekly Claims/, "08:30", "w", [["New claims", "ICSA", "lin", "t0"], ["Still claiming", "CCSA", "lin", "t0"]]),
  E("retail", "", /^Advance Monthly Sales for Retail/, "08:30", "m", [["Sales, in the month", "RSAFS", "pch", "%1"], ["Without cars", "RSFSXMV", "pch", "%1"]]),
  E("fomc", "fed", null, "14:00", "m", []),
  E("jolts", "bls", /^Job Openings and Labor Turnover/, "10:00", "m", [["Job openings", "JTSJOL", "lin", "m1"]]),
  E("adp", "", /^ADP National Employment/, "08:15", "m", [["Private jobs added", "ADPMNUSNERSA", "chg", "t0"]]),
  E("durable", "", /^Manufacturer'?s'? Shipments, Inventories,? and Orders/, "08:30", "m", [["Orders, in the month", "DGORDER", "pch", "%1"]]),
  E("industry", "", /^G\.17 Industrial Production/, "09:15", "m", [["Output, in the month", "INDPRO", "pch", "%1"], ["Capacity in use", "TCU", "lin", "%1"]]),
  E("starts", "", /^New Residential Construction/, "08:30", "m", [["Homes started, yearly rate", "HOUST", "lin", "m2"], ["Permits, yearly rate", "PERMIT", "lin", "m2"]]),
  E("newhomes", "", /^New Residential Sales/, "10:00", "m", [["New homes sold, yearly rate", "HSN1F", "lin", "k0"]]),
  E("existing", "", /^Existing Home Sales/, "10:00", "m", [["Homes sold, yearly rate", "EXHOSLUSM495S", "lin", "u2"]]),
  E("prices", "", /Case-Shiller/, "09:00", "m", [["Home prices, over a year", "CSUSHPINSA", "pc1", "%1"]]),
  E("trade", "bea", /^(U\.S\. )?International Trade(?! in Services)/, "08:30", "m", [["Trade balance", "BOPGSTB", "lin", "b1"]]),
  E("building", "", /^Construction Spending/, "10:00", "m", [["Spending, in the month", "TTLCONS", "pch", "%1"]]),
  E("import", "bls", /^U\.S\. Import and Export Price/, "08:30", "m", [["Import prices, in the month", "IR", "pch", "%1"]]),
  E("eci", "bls", /^Employment Cost Index/, "08:30", "q", [["Pay and benefits, in the quarter", "ECIALLCIV", "pch", "%1"]]),
  E("product", "bls", /^Productivity and Costs/, "08:30", "q", [["Output per hour, yearly rate", "OPHNFB", "pca", "%1"]]),
  /* FRED holds this one back a month at its owner's request, so only the time is given */
  E("mood", "", /^Surveys of Consumers/, "10:00", "m", [])
];

/* a change from one period to the next reads best as bars around zero; a level or a yearly rate as a line */
const BARS = ["chg", "pch", "pca"];
/* a clock time in New York as a moment, summer and winter */
const NY = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
const nyParts = ms => { const o = {}; NY.formatToParts(ms).forEach(p => { o[p.type] = p.value; }); return o; };
export function nyDay(ms) { const o = nyParts(ms); return o.year + "-" + o.month + "-" + o.day; }
export function nyTime(day, hm) {
  const want = Date.parse(day + "T" + hm + ":00Z"), o = nyParts(want + 5 * 36e5), got = Date.parse(o.year + "-" + o.month + "-" + o.day + "T" + o.hour + ":" + o.minute + ":00Z");
  return want + 5 * 36e5 + (want - got);
}
/* the releases we know in an agency's calendar file */
export function parseIcs(text, src) {
  const out = [];
  for (const m of String(text).replace(/\r?\n[ \t]/g, "").matchAll(/BEGIN:VEVENT([\s\S]*?)END:VEVENT/g)) {
    const name = (/^SUMMARY[^:\n]*:(.*)$/m.exec(m[1]) || ["", ""])[1].replace(/\\(.)/g, "$1").trim(), t = /^DTSTART[^:\n]*:(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)\d\d(Z?))?/m.exec(m[1]), e = EVENTS.find(x => x.src === src && x.re && x.re.test(name));
    if (!e || !t) continue;
    const day = t[1] + "-" + t[2] + "-" + t[3];
    out.push({ id: e.id, at: !t[4] ? nyTime(day, e.t) : t[6] ? Date.parse(day + "T" + t[4] + ":" + t[5] + ":00Z") : nyTime(day, t[4] + ":" + t[5]) });
  }
  return out;
}
export const fomcDates = () => FOMC.map(d => ({ id: "fomc", at: nyTime(d, "14:00") }));
export const blsNext = () => EVENTS.flatMap(e => (BLS_NEXT[e.id] || []).map(d => ({ id: e.id, at: nyTime("2027-" + d, e.t) })));
/* one of each a day, in the window, in order */
export function windowed(list, now) {
  const seen = {};
  return list.filter(e => e.at > now - 8 * DAY && e.at < now + 21 * DAY).sort((a, b) => a.at - b.at || EVENTS.findIndex(x => x.id === a.id) - EVENTS.findIndex(x => x.id === b.id)).filter(e => { const k = e.id + nyDay(e.at); return seen[k] ? false : (seen[k] = true); });
}
/* the coming releases. Without a FRED key: BLS, BEA and the Fed. A file that fails keeps its old dates */
export async function schedule(get, now, key, old, say) {
  const parts = [["bls", async () => parseIcs(await get(BLS_ICS), "bls")], ["bea", async () => parseIcs(await get(BEA_ICS), "bea")]], got = {}, list = fomcDates();
  if (key) parts.push(["fred", async () => {
    const from = nyDay(now - 8 * DAY), to = nyDay(now + 21 * DAY), j = JSON.parse(await get(FRED + "releases/dates?file_type=json&include_release_dates_with_no_data=true&sort_order=asc&limit=1000&realtime_start=" + from + "&realtime_end=" + to + "&api_key=" + key));
    return (j.release_dates || []).map(r => { const e = EVENTS.find(x => x.re && x.re.test(r.release_name)); return e && { id: e.id, at: nyTime(r.date, e.t) }; }).filter(Boolean);
  }]);
  await Promise.all(parts.map(async ([name, fn]) => { try { const r = windowed(await fn(), now); if (!r.length) throw new Error("no dates"); got[name] = r; } catch (e) { if (say) say("no " + name + " calendar: " + (e && e.message)); } }));
  ["bls", "bea"].forEach(n => { if (got[n]) list.push(...got[n]); });
  if (!got.bls && !got.fred) list.push(...blsNext());
  /* FRED fills in what the agencies' files do not cover, and stands in for a file that failed */
  (got.fred || []).forEach(e => { const src = EVENTS.find(x => x.id === e.id).src; if (!got[src]) list.push(e); });
  (old || []).forEach(e => { const src = EVENTS.find(x => x.id === e.id).src; if (!got[src] && !got.fred) list.push({ id: e.id, at: e.at }); });
  return { ok: Object.keys(got).length > 0, list: windowed(list, now) };
}

export function write(v, f) {
  if (f === "k0") return sign(v, 0, "", "k"); if (f === "t0") return sign(v / 1e3, 0, "", "k"); if (f === "m1") return sign(v / 1e3, 1, "", "m"); if (f === "m2") return sign(v / 1e3, 2, "", "m");
  if (f === "u2") return sign(v / 1e6, 2, "", "m"); if (f === "b1") return sign(v / 1e3, 1, "$", "bn"); return sign(v, 1, "", "%");
}
function sign(v, dp, pre, suf) { const s = Math.abs(v).toFixed(dp).replace(/\B(?<!\.\d*)(?=(\d{3})+(?!\d))/g, ","); return (v < 0 && +Math.abs(v).toFixed(dp) ? "−" : "") + pre + s + suf; }
function period(d, every) {
  const t = new Date(d + "T12:00:00Z"), f = o => t.toLocaleDateString("en-US", { timeZone: "UTC", ...o });
  return every === "q" ? "Q" + (Math.floor(t.getUTCMonth() / 3) + 1) + " " + t.getUTCFullYear() : every === "w" ? "week to " + f({ month: "short", day: "numeric" }) : f({ month: "long" });
}
/* should this one be asked about now? Often in the two hours after its time, once a day before it, never again once it is out */
function wants(e, now) {
  if (e.out || !EVENTS.find(x => x.id === e.id).figs.length) return false;
  if (e.at <= now) return now - (e.try || 0) >= (now - e.at < 2 * 36e5 ? 6e4 : 30 * 6e4);
  return e.at < now + 8 * DAY && now - (e.try || 0) > DAY;
}
/* fill in the figures, at most `room` requests a round: what has just come out first, then the last figures of what is next */
export async function figures(list, get, now, key, room) {
  const todo = list.filter(e => wants(e, now)).sort((a, b) => (b.at <= now) - (a.at <= now) || (a.at <= now ? b.at - a.at : a.at - b.at));
  for (const e of todo) {
    const S = EVENTS.find(x => x.id === e.id); if (room < S.figs.length + 1) break; room -= S.figs.length + 1; e.try = now;
    try {
      const [meta, ...obs] = await Promise.all([get(FRED + "series?file_type=json&series_id=" + S.figs[0][1] + "&api_key=" + key)].concat(S.figs.map(f => get(FRED + "series/observations?file_type=json&sort_order=desc&limit=" + (S.every === "w" ? 53 : S.every === "q" ? 21 : 37) + "&units=" + f[2] + "&series_id=" + f[1] + "&api_key=" + key))).map(p => p.then(JSON.parse)));
      const rows = obs.map(o => (o.observations || []).filter(x => x.value !== "." && isFinite(+x.value))); if (rows.some(r => r.length < 2)) continue;
      /* out means FRED took the series in on the day of the release or after it */
      const out = e.at <= now && String(meta.seriess[0].last_updated).slice(0, 10) >= nyDay(e.at);
      e.out = out; e.per = period(rows[0][0].date, S.every); e.v = S.figs.map((f, i) => [f[0], write(+rows[i][0].value, f[3]), write(+rows[i][1].value, f[3]), { f: f[3], bar: BARS.includes(f[2]) || f[1] === "A191RL1Q225SBEA", h: rows[i].map(x => [x.date, +(+x.value).toFixed(4)]).reverse() }]);
    } catch (x) { /* asked again next round */ }
  }
  return list;
}
/* what the page needs. v: [label, latest, the one before, { f how it is written, bar changes are drawn as bars, h its past }]; when out is false the latest is still the last release's */
export const shown = list => list.map(e => ({ id: e.id, at: e.at, out: !!e.out, per: e.per || "", v: e.v || [] }));
