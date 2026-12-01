/* Forecasting & staffing calculations: forecast methods, accuracy, Erlang C and shrinkage. No page code, so it can be tested on its own. */
(function (root) {
  'use strict';

  // ---------- Erlang C ----------
  // a: workload in Erlangs (calls × handle seconds ÷ interval seconds); n: agents on the phones
  // Probability a caller has to wait, from the Erlang B recursion (stable for hundreds of agents)
  function pWait(a, n) {
    if (!(a > 0)) return 0;
    if (n <= a) return 1;
    let b = 1;
    for (let k = 1; k <= n; k++) b = (a * b) / (k + a * b);
    return b / (1 - (a / n) * (1 - b));
  }
  // Share answered within t seconds; aht in seconds
  const serviceLevel = (a, n, aht, t) => (n <= a ? 0 : 1 - pWait(a, n) * Math.exp((-(n - a) * t) / aht));
  // Average wait of all callers, in seconds (ASA)
  const asa = (a, n, aht) => (n <= a ? Infinity : (pWait(a, n) * aht) / (n - a));
  const occupancy = (a, n) => (n > 0 ? Math.min(1, a / n) : 0);
  // Fewest agents that meet the target share (0–1) within t seconds
  function agentsNeeded(a, aht, target, t) {
    let n = Math.max(1, Math.floor(a) + 1);
    while (serviceLevel(a, n, aht, t) < target && n < a * 3 + 50) n++;
    return n;
  }
  // The whole chain from one interval's calls to agents to schedule
  function chain(o) {
    const erl = (o.calls * o.aht) / o.interval, need = agentsNeeded(erl, o.aht, o.target, o.secs);
    return { erl, need, sl: serviceLevel(erl, need, o.aht, o.secs), asa: asa(erl, need, o.aht), occ: occupancy(erl, need), sched: Math.ceil(need / (1 - o.shrink) - 1e-9) };
  }

  // ---------- Forecast methods (daily volume) ----------
  // hist: [{ d: 'YYYY-MM-DD', v: number | null }] every day in order, null when closed; days: dates to forecast, in order, right after hist
  const DAY = 864e5, ts = (s) => Date.parse(s + 'T00:00:00Z'), dow = (s) => new Date(ts(s)).getUTCDay();
  const mean = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
  // the same weekday's open days, most recent first
  const sameDays = (hist, wd) => hist.filter((r) => r.v != null && dow(r.d) === wd).reverse();

  const METHODS = {
    // the baseline every other method should beat
    lastweek(hist, days) { return days.map((d) => { const s = sameDays(hist, dow(d)); return s.length ? s[0].v : null; }); },
    lastmonth(hist, days) { return days.map((d) => mean(sameDays(hist, dow(d)).slice(0, 4).map((r) => r.v))); },
    // same day of the week, 52 weeks earlier, scaled by the growth of the last 8 weeks over the same 8 weeks a year before
    lastyear(hist, days) {
      const at = new Map(hist.map((r, i) => [r.d, i])), last = hist.length - 1;
      let now = 0, then = 0;
      for (let i = last; i > last - 56 && i >= 364; i--) if (hist[i].v != null && hist[i - 364].v != null) { now += hist[i].v; then += hist[i - 364].v; }
      const g = then > 0 ? now / then : 1;
      return days.map((d) => { const i = at.get(new Date(ts(d) - 364 * DAY).toISOString().slice(0, 10)); return i != null && hist[i].v != null ? hist[i].v * g : null; });
    },
    // Holt-Winters exponential smoothing: level, damped trend and a weekly pattern (multiplicative, so closed days stay at zero)
    holtwinters(hist, days) { const m = fitHW(hist); return days.map((d, h) => m.forecast(h + 1, dow(d))); }
  };

  function runHW(ys, al, be, ga, ph) {
    // ys: values in day order (null = closed or missing); weekly pattern indexed by day of the week
    const first = ys.slice(0, 28), lvl0 = mean(first.filter((v) => v != null)) || 1, s = new Array(7).fill(0), cnt = new Array(7).fill(0);
    first.forEach((v, i) => { if (v != null) { s[ys.w[i]] += v / lvl0; cnt[ys.w[i]]++; } });
    for (let k = 0; k < 7; k++) s[k] = cnt[k] ? s[k] / cnt[k] : 0;
    let l = lvl0, b = 0, sse = 0, n = 0;
    for (let i = 0; i < ys.length; i++) {
      const v = ys[i], w = ys.w[i], f = (l + ph * b) * s[w];
      if (v == null || !s[w]) { l = l + ph * b; b = ph * b; continue; }
      if (i >= 28) { sse += (v - f) ** 2; n++; }
      const lp = l;
      l = al * (v / s[w]) + (1 - al) * (l + ph * b);
      b = be * (l - lp) + (1 - be) * ph * b;
      s[w] = ga * (v / l) + (1 - ga) * s[w];
    }
    return { l, b, s, err: n ? sse / n : Infinity, ph };
  }
  function fitHW(hist) {
    const h = hist.slice(-371), ys = h.map((r) => r.v); ys.w = h.map((r) => dow(r.d));
    let best = null;
    for (const al of [0.05, 0.1, 0.2, 0.3, 0.5]) for (const be of [0, 0.02, 0.05]) for (const ga of [0.05, 0.1, 0.2, 0.3]) {
      const r = runHW(ys, al, be, ga, 0.9);
      if (!best || r.err < best.err) best = { ...r, al, be, ga };
    }
    const damp = (k) => { let t = 0, p = 1; for (let j = 1; j <= k; j++) { p *= best.ph; t += p; } return t; };
    return { ...best, forecast: (k, wd) => (best.s[wd] ? (best.l + damp(k) * best.b) * best.s[wd] : null) };
  }

  // ---------- Accuracy (open days with both values) ----------
  function accuracy(act, fc) {
    let abs = 0, tot = 0, sum = 0, pe = 0, n = 0, f = 0;
    act.forEach((a, i) => { const p = fc[i]; if (a == null || p == null || !(a > 0)) return; abs += Math.abs(p - a); tot += a; f += p; pe += Math.abs(p - a) / a; n++; sum += p - a; });
    // MAPE: average of each day's % error. WAPE: total error ÷ total volume. Bias: forecast total vs actual total (+ = over-forecast).
    return n ? { n, mape: (pe / n) * 100, wape: (abs / tot) * 100, bias: ((f - tot) / tot) * 100, month: ((f - tot) / tot) * 100 } : null;
  }

  root.Forecast = { pWait, serviceLevel, asa, occupancy, agentsNeeded, chain, METHODS, fitHW, accuracy, dow };
})(typeof window !== 'undefined' ? window : globalThis);
