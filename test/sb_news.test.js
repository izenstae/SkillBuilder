/* the news connector (news/): feeds, live prices, the economic calendar, and who may read it */
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log("  FAIL " + m); } }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ": " + JSON.stringify(a) + " is not " + JSON.stringify(b));
(async () => {
  const N = await import("../news/src/index.js"), C = await import("../news/src/econ.js"), HOUR = 36e5;
  const rss = N.parseRss('<item><title><![CDATA[Stocks & <b>bonds</b>]]></title><description>It&#x2019;s up</description><link>http://www.wsj.com/a</link><pubDate>Tue, 05 Jan 2027 10:00:00 GMT</pubDate></item><item><title>No link</title></item>');
  eq([rss.length, rss[0].t, rss[0].x, rss[0].u], [1, "Stocks & bonds", "It’s up", "https://www.wsj.com/a"], "a feed's items, as plain text");
  const T0 = Date.parse("2027-01-05T15:00:00Z") / 1000, chart = v => JSON.stringify({ chart: { result: [{ meta: { regularMarketPrice: v, regularMarketTime: T0, gmtoffset: -18000 }, timestamp: [T0 - 86400, T0], indicators: { quote: [{ close: [v - 1, v] }] } }] } });
  const P = N.parsePrice(JSON.parse(chart(10))); eq([P.v, P.p, P.d, P.h], [10, 9, "2027-01-05", [["2027-01-04", 9], ["2027-01-05", 10]]], "a price, the close before it and its past");
  /* the clock in New York, and the calendar files */
  eq(["2027-01-08", "2027-07-08"].map(d => new Date(C.nyTime(d, "08:30")).toISOString()), ["2027-01-08T13:30:00.000Z", "2027-07-08T12:30:00.000Z"], "New York time, winter and summer");
  eq(C.parseIcs("BEGIN:VEVENT\nDTSTART;TZID=US-Eastern:20270112T083000\nSUMMARY:Consumer Price Index\nEND:VEVENT\nBEGIN:VEVENT\nDTSTART;TZID=US-Eastern:20270112T083000\nSUMMARY:Employment Situation of Veterans\nEND:VEVENT", "bls"), [{ id: "cpi", at: C.nyTime("2027-01-12", "08:30") }], "only the releases it knows");
  eq(C.parseIcs("BEGIN:VEVENT\nSUMMARY:GDP by County and Personal Income by County\\, 2026\nDTSTART:20271201T133000Z\nEND:VEVENT", "bea"), [], "and not their namesakes");
  /* PCE day: coming in the morning, its figures once FRED has them, and not asked for again */
  const at = C.nyTime("2027-01-08", "08:30"); let updated = "2026-12-23 07:46:02-06", calls = 0, val = "2.8";
  const get = async u => {
    calls++;
    if (/bea.gov/.test(u)) return "BEGIN:VEVENT\nSUMMARY:Personal Income and Outlays\\, November\nDTSTART:20270108T133000Z\nEND:VEVENT";
    if (/releases\/dates/.test(u)) return JSON.stringify({ release_dates: [{ release_name: "Personal Income and Outlays", date: "2027-01-09" }, { release_name: "Unemployment Insurance Weekly Claims Report", date: "2027-01-07" }, { release_name: "Coinbase Cryptocurrencies", date: "2027-01-07" }] });
    if (/observations/.test(u)) return JSON.stringify({ observations: [{ date: "2026-11-01", value: val }, { date: "2026-10-01", value: "2.7" }] });
    if (/fred\/series\?/.test(u)) return JSON.stringify({ seriess: [{ last_updated: updated }] });
    throw new Error("down");
  };
  const pce = c => C.shown(c.list).filter(e => e.id === "pce");
  let c = await N.econ(null, get, at - 2 * HOUR, "k"); eq([pce(c).length, pce(c)[0].out, pce(c)[0].v[0].slice(1, 3)], [1, false, ["2.8%", "2.7%"]], "in the morning it is coming, with last time's figure, on the agency's own date"); ok(c.list.some(e => e.id === "claims"), "FRED adds the releases the agencies' files lack");
  c = await N.econ(c, get, at + 60e3, "k"); ok(!pce(c)[0].out, "at its hour, before FRED has it, it is not called out");
  updated = "2027-01-08 07:41:00-06"; val = "2.9"; c = await N.econ(c, get, at + 3 * 60e3, "k"); eq([pce(c)[0].out, pce(c)[0].v[0][1], pce(c)[0].per], [true, "2.9%", "November"], "then the new figure is there");
  calls = 0; c.list = c.list.filter(e => e.id === "pce"); await N.econ(c, get, at + 5 * 60e3, "k"); ok(calls === 0, "and nobody asks again");
  const none = await N.econ(null, get, at - 2 * HOUR, ""); ok(pce(none).length === 1 && !pce(none)[0].v.length, "without a key there are dates only");
  /* late December: BLS's file still ends with the old year */
  const DEC = Date.parse("2026-12-26T15:00:00Z"), ics = (d, name) => "BEGIN:VEVENT\nDTSTART;TZID=US-Eastern:" + d + "\nSUMMARY:" + name + "\nEND:VEVENT", bls = text => async u => { if (/bls.gov/.test(u)) return text; throw new Error("down"); }, days = c => c.list.filter(e => /^(jobs|cpi)$/.test(e.id)).map(e => e.id + " " + C.nyDay(e.at));
  eq(days(await C.schedule(bls(ics("20261210T083000", "Consumer Price Index")), DEC, "")), ["jobs 2027-01-08", "cpi 2027-01-13"], "the coming year's dates stand in");
  eq(days(await C.schedule(bls(ics("20270112T083000", "Consumer Price Index")), DEC, "")), ["cpi 2027-01-12"], "and step aside once the file has them");
  /* live prices */
  const fh = async u => { if (/finnhub/.test(u)) return JSON.stringify({ c: 600.5, pc: 598, t: T0 }); if (/coinbase.*ticker/.test(u)) return JSON.stringify({ price: "90000.1", time: "2027-01-05T15:00:01Z" }); if (/coinbase/.test(u)) return JSON.stringify({ open: "89000" }); if (/yahoo/.test(u)) return chart(20); throw new Error("down"); };
  const L = await N.live(null, fh, T0 * 1000, "key"); eq([L.q.spy.v, L.q.spy.live, L.q.btc.v, L.q.spx.live], [600.5, true, 90000.1, false], "funds and Bitcoin are live, index levels are not called so");
  const L2 = await N.live(L, async () => { throw new Error("down"); }, T0 * 1000 + 15000, "key"); ok(L2.q.spy.v === 600.5 && L2.q.spy.t === L.q.spy.t, "a source that fails keeps its price and its time");
  ok((await N.live(null, fh, T0 * 1000, "")).q.spy.live === false, "without a key Yahoo stands in, and is not called live");
  /* the door */
  const real = globalThis.fetch, KEY = "k".repeat(32), mem = {}; let asked = []; globalThis.fetch = async u => { asked.push(String(u)); return new Response(await (/yahoo|coinbase|finnhub/.test(u) ? fh(u) : /dowjones|espn/.test(u) ? Promise.resolve('<item><title>T</title><link>https://www.wsj.com/a</link></item>') : get(u))); };
  const S = new N.Store({ storage: { get: async k => mem[k], put: async o => { Object.assign(mem, structuredClone(o)); } } }, { APP_URL: "https://izenstae.github.io/SkillBuilder/", APP_KEY: KEY, FRED_KEY: "f" }), ask = (p, k) => S.fetch(new Request("https://x.workers.dev" + p, { headers: k ? { authorization: "Bearer " + k } : {} }));
  eq([(await ask("/latest")).status, (await ask("/live", "wrong")).status, asked.length], [401, 401, 0], "no key, no answer and no fetches");
  let r = await ask("/latest", KEY), body = await r.text(), j = JSON.parse(body); ok(r.status === 200 && r.headers.get("access-control-allow-origin") === "https://izenstae.github.io" && j.news.length === 1 && j.quotes.length === 16 && j.keys.fred && !j.keys.finnhub, "with it, one of each story, the prices and which keys are set"); ok(asked.length <= 48, "within a free account's 50 requests a call: " + asked.length); ok(body.indexOf(KEY) < 0 && body.indexOf("api_key") < 0, "no key in the answer");
  r = await ask("/live", KEY); ok(r.status === 200 && (await r.json()).quotes.some(q => q.id === "btc" && q.live), "live prices"); const was = asked.length; await ask("/live", KEY); ok(asked.length === was, "asked twice in ten seconds, fetched once");
  /* prices for the portfolio: tickers in, prices out, nothing stored */
  const H = await import("../news/src/holdings.js"); eq(H.tickers("msft,BRK.B,,../x,MSFT,A B,SWPPX"), ["MSFT", "BRK.B", "SWPPX"], "tickers only, each once"); eq(H.tickers(Array.from({ length: 60 }, (_, i) => "A" + i).join()).length, 40, "within a free account's requests");
  eq((await ask("/holdings?s=MSFT", "wrong")).status, 401, "no portfolio prices without the key"); asked = []; const kept = JSON.stringify(mem); r = await ask("/holdings?s=MSFT,BRK.B", KEY); j = await r.json(); eq(j.quotes["BRK.B"], { v: 20, p: 19, t: T0 * 1000 }, "a price and the close before it"); ok(asked.length === 2 && asked.some(u => u.includes("BRK-B?")), "asked the way Yahoo writes it"); await ask("/holdings?s=MSFT", KEY); ok(asked.length === 2 && JSON.stringify(mem) === kept, "asked twice in a minute, fetched once, and not stored");
  const held = new Map([["OLD", { at: 0, q: { v: 5, p: 4, t: 1 } }]]); eq(await H.holdings(["OLD", "NONE"], held, async () => { throw new Error("down"); }, 1e9, N.parsePrice), { OLD: { v: 5, p: 4, t: 1 } }, "a source that is down leaves the last price, with its own time");
  globalThis.fetch = real; console.log("sb_news: " + n + " checks, " + fails + " failed"); process.exit(fails ? 1 : 0);
})().catch(e => { console.log("FAIL", e); process.exit(1); });
