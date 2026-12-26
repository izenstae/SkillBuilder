/* Prices for the Portfolio page. GET /holdings?s=AAPL,BRK.B,SWPPX  (key)
   The app sends tickers only: never how many shares, what they cost, or an account. Nothing here is stored; a price is kept in
   memory for a minute, so that opening the page on two devices asks once.
   Yahoo, not Finnhub: the free Finnhub plan's 60 calls a minute are nearly spent on /live, and it has no mutual funds. */
const FRESH = 60 * 1000, MOST = 40;   /* a free Worker may make 50 requests a call */
const TICKER = /^[A-Z][A-Z0-9]{0,5}(\.[A-Z]{1,2})?$/;
export const tickers = s => [...new Set(String(s || "").toUpperCase().split(",").filter(t => TICKER.test(t)))].slice(0, MOST);
/* kept: a Map of ticker to { at, q }. A ticker nobody answers for is left out, unless an older price is still here with its own time */
export async function holdings(list, kept, get, now, parsePrice) {
  const ask = list.filter(t => !(kept.has(t) && now - kept.get(t).at < FRESH));
  await Promise.all(ask.map(async t => {
    try {
      const j = JSON.parse(await get("https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(t.replace(".", "-")) + "?range=5d&interval=1d")), r = parsePrice(j), cur = j.chart.result[0].meta.currency;
      if (r && r.v > 0 && (!cur || cur === "USD")) kept.set(t, { at: now, q: { v: r.v, p: r.p, t: r.t } });
    } catch (e) { /* asked again next time */ }
  }));
  const out = {}; list.forEach(t => { if (kept.has(t)) out[t] = kept.get(t).q; });
  while (kept.size > 200) kept.delete(kept.keys().next().value);
  return out;
}
