/* ============================================================
   PORTFOLIO: what you hold, read from a Schwab positions file or typed in
   The model, with no screen in it. Holdings live in the store in
   sb/life.js, as holds: { id: { id, acct, sym, name, kind, q, cost, px, day, src, at, del } }
     q the shares (dollars, for cash), cost what all of them cost or null,
     px what one was worth in the file and day the file's day, both only
     for a holding that came from one; src: "file", "hand", or "live" for
     one that keeps itself up to date.
   So they leave the device only locked with the passphrase, or in a
   backup file. An account keeps its name but never its number.
   Prices come from outside: a quote is { v, p, t }, the price, the
   close before it and the moment it is from.
   ============================================================ */
var FOLIO_KINDS = [["stock", "Stocks"], ["fund", "Funds"], ["btc", "Bitcoin"], ["cash", "Cash"], ["other", "Other"]], FOLIO_HAND = "Added by hand", FOLIO_LIVE = "Gemini";

/* rows of a CSV file: quotes, doubled quotes, commas and line breaks inside them */
function foRows(text) {
  var out = [], row = [], cell = "", q = false, s = String(text).replace(/^\uFEFF/, "");
  for (var i = 0; i < s.length; i++) {
    var c = s[i];
    if (q) { if (c !== '"') cell += c; else if (s[i + 1] === '"') { cell += c; i++; } else q = false; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cell.trim()); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && s[i + 1] === "\n") i++; row.push(cell.trim()); out.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell.trim()); out.push(row); }
  return out;
}
/* "$1,234.50", "-$3", "$-3", "(3)"; null for "--", "N/A" and "Incomplete" */
function foNum(s) {
  s = String(s == null ? "" : s).trim(); var neg = /^\(.*\)$/.test(s) || /[-−]/.test(s), n = s.replace(/[$,%+()\s−-]/g, "");
  return /^(\d+\.?\d*|\.\d+)$/.test(n) ? (neg ? -1 : 1) * +n : null;
}
/* the name of an account without its number: "Roth IRA ...123" is "Roth IRA" */
function foAcct(s) { return String(s).replace(/(\.{2,}|…|[xX*]{2,}-?)\s*\d+/g, "").replace(/\b\d{4,}(-\d+)*\b/g, "").replace(/\s+/g, " ").replace(/[\s-]+$/, "").trim().slice(0, 40) || "Schwab"; }
/* a symbol the price services know, or "" */
function foTicker(s) { s = String(s).trim().toUpperCase().replace(/[\/-]/g, "."); return /^[A-Z][A-Z0-9]{0,5}(\.[A-Z]{1,2})?$/.test(s) ? s : ""; }
function foKind(type, sym) { return /cash|money market/i.test(type) || /^cash\b/i.test(sym) ? "cash" : /option|bond|fixed|treasur|\bcd\b|certificate/i.test(type) ? "other" : /etf|fund/i.test(type) ? "fund" : /equity|stock|adr/i.test(type) ? "stock" : foTicker(sym) ? "stock" : "other"; }
/* a positions file from Schwab, for one account or all of them. Columns are found by name, since Schwab moves them around.
   { day, accounts: [{ name, rows, sum, total }] }, or { err } */
function foParse(text) {
  var R = foRows(text), col = null, cur = null, name = "", day = "", accounts = [], used = {};
  var at = function (H, re) { for (var i = 0; i < H.length; i++) if (re.test(H[i])) return i; return -1; };
  R.forEach(function (r) {
    var full = r.filter(Boolean), first = r[0] || ""; if (!full.length) return;
    var t = /^positions for (.*?) as of (.*)$/i.exec(first), d;
    if (t) {
      if ((d = /(\d{4})[\/-](\d\d?)[\/-](\d\d?)/.exec(t[2]))) day = d[1] + "-" + ("0" + d[2]).slice(-2) + "-" + ("0" + d[3]).slice(-2);
      else if ((d = /(\d\d?)\/(\d\d?)\/(\d{4})/.exec(t[2]))) day = d[3] + "-" + ("0" + d[1]).slice(-2) + "-" + ("0" + d[2]).slice(-2);
      name = /^account /i.test(t[1]) ? t[1].slice(8) : ""; col = cur = null; return;
    }
    if (/^symbol$/i.test(first)) {
      col = { d: at(r, /^description/i), q: at(r, /^(qty|quantity)/i), px: at(r, /^price$/i), mv: at(r, /^(mkt val|market value)/i), c: at(r, /^cost basis/i), k: at(r, /^(security|asset) type/i) };
      if (col.q < 0 || col.mv < 0 && col.px < 0) { col = null; return; }
      var n = foAcct(name), base = n, i = 2; while (used[n]) n = base + " " + i++; used[n] = 1;
      cur = { name: n, rows: [], sum: 0, total: null }; accounts.push(cur); return;
    }
    if (full.length === 1) { name = full[0]; col = cur = null; return; }   /* the next account's title */
    if (!cur) return;
    var get = function (k) { return col[k] < 0 ? "" : r[col[k]] || ""; }, mv = foNum(get("mv")), q = foNum(get("q")), px = foNum(get("px"));
    if (/^(account|positions?|grand)? ?totals?$/i.test(first)) { cur.total = mv; return; }
    var kind = foKind(get("k"), first); if (mv == null && q != null && px != null) mv = q * px;
    if (kind === "cash" && (q == null || !foTicker(first))) { if (!mv) return; cur.rows.push({ sym: "Cash", name: "", kind: "cash", q: mv, px: 1, cost: null }); cur.sum += mv; return; }
    if (!first || !q || mv == null) return;
    var had = cur.rows.filter(function (x) { return x.sym === (foTicker(first) || first); })[0], cost = foNum(get("c")); cur.sum += mv;
    if (had) { had.px = (had.px * had.q + mv) / (had.q + q || 1); had.q += q; had.cost = had.cost == null || cost == null ? null : had.cost + cost; return; }
    /* what one is worth by the file's own total: an option is for 100 shares, and a bond is priced per 100 dollars */
    cur.rows.push({ sym: foTicker(first) || first.slice(0, 60), name: get("d").slice(0, 80), kind: px && Math.abs(mv / (q * px) - 1) > .02 && kind !== "cash" ? "other" : kind, q: q, px: mv / q, cost: cost });
  });
  accounts = accounts.filter(function (a) { return a.rows.length; });
  return accounts.length ? { day: day, accounts: accounts } : { err: "none" };
}
function foId(acct, kind, sym) { return acct + "|" + (kind === "btc" ? "bitcoin" : sym); }   /* BTC is also a fund's ticker */
/* the records to save for a file: what is in it, and a marker for what that account no longer holds. An account not in the file is left alone */
function foTake(holds, got, now) {
  var out = {};
  got.accounts.forEach(function (a) {
    Object.keys(holds).forEach(function (id) { var h = holds[id]; if (h.src === "file" && h.acct === a.name && !h.del) out[id] = { id: id, acct: h.acct, src: "file", at: now, del: true }; });
    a.rows.forEach(function (r) { var id = foId(a.name, r.kind, r.sym); out[id] = { id: id, acct: a.name, sym: r.sym, name: r.name, kind: r.kind, q: r.q, cost: r.cost, px: r.px, day: got.day, src: "file", at: now }; });
  });
  return out;
}
/* what an exchange's answer (news/src/gemini.js) changes: { hold: the holding, or null when it is the same, txns: the rewards that are not here yet }.
   A reward's id and time come from the exchange, so every device writes the same entry, and one that was changed or removed here stays that way.
   Only rewards paid after connecting are in the answer; what was there before is not income. One waits until its price is known.
   The cost is known while the amount is exactly what was there at the start plus the rewards; after a purchase or a sale it is not */
function foLive(j, holds, txns, day) {
  var id = foId(FOLIO_LIVE, "btc"), was = holds[id], q = Math.max(0, +j.q.toFixed(8)), sum = +j.q0 || 0, cost = typeof j.c0 === "number" ? j.c0 : null, out = [];
  j.rewards.forEach(function (r) {
    if (!r || !(r.q > 0) || !(r.at > 0)) return; sum += r.q; if (!(r.p > 0)) { cost = null; return; }
    var v = Math.round(r.q * r.p * 100) / 100, k = "gem" + r.id; if (cost != null) cost += v;
    if (!txns[k]) out.push({ id: k, d: day(r.at), n: "Bitcoin card rewards", v: v, a: "", c: "rewards", src: "live", t: r.at, btc: r.q, held: false, at: r.at });
  });
  cost = cost == null || Math.abs(sum - q) > 5e-8 ? null : Math.round(cost * 100) / 100;
  var same = was ? !!was.del === !q && (!q || was.q === q && was.cost === cost) : !q;
  return { hold: same ? null : { id: id, acct: FOLIO_LIVE, sym: "BTC", name: "Bitcoin", kind: "btc", q: q, cost: cost, src: "live", at: Math.max(j.at, was ? (+was.at || 0) + 1 : 0), del: !q }, txns: out };
}
function foList(holds) { return Object.keys(holds || {}).map(function (k) { return holds[k]; }).filter(function (h) { return !h.del && typeof h.q === "number" && isFinite(h.q) && typeof h.sym === "string"; }); }
/* the tickers to ask prices for */
function foAsk(holds) { var s = {}; foList(holds).forEach(function (h) { if (h.kind === "stock" || h.kind === "fund") { var t = foTicker(h.sym); if (t) s[t] = 1; } }); return Object.keys(s).sort(); }
/* everything the page shows. quotes: by ticker; btc: its quote or null; isToday(ms).
   The same thing held in two accounts is one row. A holding without a quote is worth what the file said; one with neither is
   counted in `bare` and left out of the total. The day's change is today's only; when nothing has traded today, the last day's */
function foView(holds, quotes, btc, isToday) {
  var by = {}, V = { rows: [], total: 0, bare: 0, old: 0, day: null, gain: null, kinds: [] };
  foList(holds).forEach(function (h) {
    var k = h.kind === "btc" ? "btc" : h.kind + "|" + h.sym, r = by[k], q = h.kind === "btc" ? btc : h.kind === "stock" || h.kind === "fund" ? quotes[foTicker(h.sym)] : null;
    if (!q || !(q.v > 0)) q = null;
    if (!r) { r = by[k] = { key: k, sym: h.kind === "btc" ? "Bitcoin" : h.sym, name: h.kind === "btc" ? "" : h.name || "", kind: h.kind, q: 0, v: 0, cost: 0, quote: q, day: "", ids: [], accts: [] }; V.rows.push(r); }
    r.q += h.q; r.ids.push(h.id); if (r.accts.indexOf(h.acct) < 0) r.accts.push(h.acct); if (!r.name && h.name && h.kind !== "btc") r.name = h.name;
    var one = q ? q.v : h.px; r.v = r.v == null || one == null ? null : r.v + h.q * one; if (!q && h.day && (!r.day || h.day < r.day)) r.day = h.day;
    r.cost = r.cost == null || h.cost == null ? null : r.cost + h.cost;
  });
  var gv = 0, gc = 0, gn = 0, could = 0, live = V.rows.filter(function (r) { return r.quote && r.quote.p > 0; }), today = live.filter(function (r) { return isToday(r.quote.t); }), use = today.length ? today : live;
  V.rows.forEach(function (r) {
    if (r.v == null) { V.bare++; return; } V.total += r.v; if (r.kind !== "cash") { could++; if (!r.quote) V.old++; }
    r.pct = r.quote && r.quote.p > 0 ? 100 * (r.quote.v / r.quote.p - 1) : null;
    r.gain = r.cost > 0 && r.kind !== "cash" ? r.v - r.cost : null; if (r.gain != null) { gv += r.v; gc += r.cost; gn++; }
  });
  if (use.length) { var ch = use.reduce(function (a, r) { return a + r.q * (r.quote.v - r.quote.p); }, 0), was = V.total - ch; V.day = { v: ch, pct: was > 0 ? 100 * ch / was : null, today: !!today.length, t: Math.max.apply(null, use.map(function (r) { return r.quote.t; })), all: use.length === V.rows.filter(function (r) { return r.kind !== "cash"; }).length }; }
  if (gn) V.gain = { v: gv - gc, pct: 100 * (gv / gc - 1), all: gn === could + V.bare };
  var up = V.rows.reduce(function (a, r) { return a + Math.max(0, r.v || 0); }, 0);
  V.rows.forEach(function (r) { r.part = up && r.v > 0 ? 100 * r.v / up : 0; });
  V.rows.sort(function (a, b) { return (b.v || 0) - (a.v || 0) || (a.key < b.key ? -1 : 1); });
  V.kinds = FOLIO_KINDS.map(function (k) { return { id: k[0], n: k[1], part: V.rows.reduce(function (a, r) { return a + (r.kind === k[0] ? r.part : 0); }, 0) }; }).filter(function (k) { return k.part > 0; });
  return V;
}
function foMoney(v, sign) { var s = Math.abs(v).toFixed(2).split("."); s[0] = s[0].replace(/\B(?=(\d{3})+$)/g, ","); var z = +Math.abs(v).toFixed(2) === 0; return (v < 0 && !z ? "−" : sign && !z ? "+" : "") + "$" + s.join("."); }
function foPct(x, sign) { var a = Math.abs(x), t = a.toFixed(1); if (sign && t === "0.0") return "0.0%"; return (sign ? x < 0 ? "−" : "+" : "") + (!sign && a > 0 && t === "0.0" ? "under 0.1" : t) + "%"; }
function foQty(q) { var s = (+q.toFixed(8)).toString(); if (/e/.test(s)) s = q.toFixed(8).replace(/0+$/, ""); s = s.replace("-", "−").split("."); s[0] = s[0].replace(/\B(?=(\d{3})+$)/g, ","); return s.join("."); }

if (typeof module !== "undefined") module.exports = { foRows: foRows, foNum: foNum, foAcct: foAcct, foTicker: foTicker, foParse: foParse, foTake: foTake, foLive: foLive, foId: foId, foList: foList, foAsk: foAsk, foView: foView, foMoney: foMoney, foPct: foPct, foQty: foQty };
