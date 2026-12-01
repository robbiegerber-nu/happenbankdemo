/* Happen Bank Contact Center demo — shared header, disclaimer, footer, theme, formatting and status rules.
   Every dashboard loads this file so the rules in the wiki's Dashboard Style Guide live in one place. */
(function () {
  'use strict';

  const DISCLAIMER = 'Demonstration only. All data is simulated and does not reflect real customers, employees or performance. Not affiliated with or endorsed by Happen Bank.';
  const WIKI = 'https://github.com/robbiegerber-nu/happenbankdemo/wiki';

  // Site navigation. href = null means the dashboard is planned but not built yet.
  const NAV = [
    { group: 'Overview', items: [{ name: 'Executive scorecard', href: 'executive.html', id: 'executive' }, { name: 'Ask the data', href: 'chat.html', id: 'chat' }] },
    { group: 'Operations', items: [
      { name: 'Service & access', href: 'service.html', id: 'service' }, { name: 'Workforce management', href: 'workforce.html', id: 'workforce' }, { name: 'Agent & team coaching', href: 'coaching.html', id: 'coaching' }] },
    { group: 'Analysis', items: [{ name: 'Performance driver explorer', href: 'drivers.html', id: 'drivers' }, { name: 'Process stability monitor', href: 'stability.html', id: 'stability' }] },
    { group: 'Customers', items: [
      { name: 'Customer experience', href: 'cx.html', id: 'cx' }, { name: 'Customer & persona insights', href: 'personas.html', id: 'personas' },
      { name: 'Product launch impact', href: 'launch.html', id: 'launch' }, { name: 'Self-service & channel shift', href: 'selfservice.html', id: 'selfservice' }] },
    { group: 'Data', items: [{ name: 'Forecasting & staffing', href: 'forecast.html', id: 'forecast' }, { name: 'Data quality', href: 'quality.html', id: 'quality' }] }
  ];

  // ---------- Theme ----------
  const THEME_KEY = 'happen-demo-theme';
  function storedTheme() { try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; } }
  function applyTheme(t) { if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t); }
  applyTheme(storedTheme());
  function currentTheme() {
    const t = document.documentElement.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function toggleTheme() {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* private mode: theme just isn't remembered */ }
    document.dispatchEvent(new CustomEvent('themechange'));
    updateThemeBtn();
  }
  function updateThemeBtn() {
    const b = document.getElementById('theme-btn');
    if (!b) return;
    const dark = currentTheme() === 'dark';
    b.textContent = dark ? '☀' : '☾';
    b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    b.title = b.getAttribute('aria-label');
  }

  // ---------- Formatting (Style Guide: Numbers and formatting) ----------
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MINUS = '−';
  const round = (v, d) => { const f = Math.pow(10, d); return Math.round((v + Number.EPSILON) * f) / f; };  // half up
  const sign = (v) => (v > 0 ? '+' : v < 0 ? MINUS : '');
  const withCommas = (v) => Math.round(v).toLocaleString('en-US');
  function shortNum(v) {
    const a = Math.abs(v);
    if (a < 1000) return String(Math.round(v));
    const [div, suf] = a >= 1e9 ? [1e9, 'B'] : a >= 1e6 ? [1e6, 'M'] : [1e3, 'K'];
    const x = a / div;
    const s = x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2);
    return (v < 0 ? MINUS : '') + parseFloat(s) + suf;
  }
  function secs(v) {           // durations: "6m 12s"; waits under 2 minutes: "28 s"
    const s = Math.round(v);
    const m = Math.floor(Math.abs(s) / 60), r = Math.abs(s) % 60;
    return (s < 0 ? MINUS : '') + m + 'm ' + String(r).padStart(2, '0') + 's';
  }
  const fmt = {
    month(m) { const [y, mo] = m.split('-'); return MONTHS[+mo - 1] + ' ' + y; },
    monthShort(m) { return MONTHS[+m.split('-')[1] - 1]; },
    date(iso) { const [y, mo, d] = iso.slice(0, 10).split('-'); return MONTHS[+mo - 1] + ' ' + (+d) + ', ' + y; },
    dateShort(iso) { const [, mo, d] = iso.slice(0, 10).split('-'); return MONTHS[+mo - 1] + ' ' + (+d); },
    // Chart axis marks only (Style Guide): shortest numeric form, always with the year. Text elsewhere spells the month out.
    axisDay(iso) { const [y, mo, d] = iso.slice(0, 10).split('-'); return `${+mo}/${+d}/${y.slice(2)}`; },
    axisMonth(m) { const [y, mo] = m.split('-'); return `${+mo}/${y.slice(2)}`; },
    time(isoTs) { const [h, m] = isoTs.slice(11, 16).split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; },
    count: withCommas, shortNum,
    // Display value for each KPI format. `full` = tables and tooltips.
    value(v, f, full) {
      if (v == null || isNaN(v)) return '–';
      switch (f) {
        case 'pct': return round(v, 1).toFixed(1) + '%';
        case 'signedpct': { const r = round(v, 1); return sign(r) + Math.abs(r).toFixed(1) + '%'; }
        case 'nps': { const r = Math.round(v); return sign(r) + Math.abs(r); }
        case 'rate': return round(v, 1).toFixed(1);
        case 'rate2': return round(v, 2).toFixed(2);
        case 'wait': return Math.round(v) < 120 ? Math.round(v) + ' s' : secs(v);
        case 'duration': return secs(v);
        case 'count': return full ? withCommas(v) : shortNum(v);
        default: return String(v);
      }
    },
    // The value the status is decided on: exactly what is displayed (Style Guide: status uses the displayed value).
    displayed(v, f) {
      switch (f) {
        case 'rate2': return round(v, 2);
        case 'pct': case 'signedpct': case 'rate': return round(v, 1);
        case 'nps': case 'wait': case 'duration': case 'count': return Math.round(v);
        default: return v;
      }
    },
    // Change between two values, in the KPI's own unit.
    change(cur, prev, f) {
      if (cur == null || prev == null) return null;
      const a = fmt.displayed(cur, f), b = fmt.displayed(prev, f);
      let d, text;
      switch (f) {
        case 'pct': case 'signedpct': d = round(a - b, 1); text = Math.abs(d).toFixed(1) + (Math.abs(d) === 1 ? ' pt' : ' pts'); break;
        case 'nps': d = a - b; text = Math.abs(d) + (Math.abs(d) === 1 ? ' pt' : ' pts'); break;
        case 'rate2': d = round(a - b, 2); text = Math.abs(d).toFixed(2); break;
        case 'rate': d = round(a - b, 1); text = Math.abs(d).toFixed(1); break;
        case 'wait': d = a - b; text = Math.abs(d) < 120 ? Math.abs(d) + ' s' : secs(Math.abs(d)); break;
        case 'duration': d = a - b; text = Math.abs(d) < 60 ? Math.abs(d) + ' s' : secs(Math.abs(d)); break;
        case 'count': d = b ? round((a - b) / b * 100, 1) : 0; text = Math.abs(d).toFixed(1) + '%'; break;
        default: d = a - b; text = String(Math.abs(d));
      }
      return { delta: d, text: (d > 0 ? '+' : d < 0 ? MINUS : '') + text, flat: d === 0 };
    }
  };

  // ---------- Status (Style Guide: watch bands, status uses the displayed value) ----------
  function statusOf(kpi, v) {
    if (v == null || kpi.target == null) return 'none';
    const x = fmt.displayed(v, kpi.format);
    if (kpi.better === 'higher') return x >= kpi.target ? 'good' : x >= kpi.watch ? 'watch' : 'off';
    if (kpi.better === 'lower') return x <= kpi.target ? 'good' : x <= kpi.watch ? 'watch' : 'off';
    if (kpi.better === 'range') {
      const [lo, hi] = kpi.target, [wlo, whi] = kpi.watch;
      if (x >= lo && x <= hi) return 'good';
      if (x >= wlo && x <= whi) return 'watch';
      return 'off';
    }
    return 'none';
  }
  const STATUS_WORD = { good: 'On target', watch: 'Watch', off: 'Off target', none: 'No target' };
  // Was a change good or bad for this KPI? Arrow colors follow this, never the raw direction.
  function changeQuality(kpi, cur, prev, chg) {
    if (!chg || chg.flat) return 'flat';
    if (kpi.better === 'higher') return chg.delta > 0 ? 'better' : 'worse';
    if (kpi.better === 'lower') return chg.delta < 0 ? 'better' : 'worse';
    if (kpi.better === 'range') {
      const dist = (v) => { const x = fmt.displayed(v, kpi.format); return x < kpi.target[0] ? kpi.target[0] - x : x > kpi.target[1] ? x - kpi.target[1] : 0; };
      const a = dist(cur), b = dist(prev);
      return a < b ? 'better' : a > b ? 'worse' : 'neutral';
    }
    return 'neutral';
  }

  const QUALITY_WORD = { better: 'Improved', worse: 'Slipped' };
  // Result first, then the amount: "Improved" above "▲ +4.0 pts vs prior month". No word when the change is neutral.
  const changeMark = (q, text) => (QUALITY_WORD[q] ? `<b class="res">${QUALITY_WORD[q]}</b> <span class="amt">${text}</span>` : text);

  // ---------- Header, disclaimer, footer ----------
  function el(tag, attrs, html) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  function renderChrome(pageId) {
    const header = el('header', { class: 'site-header' });
    const nav = NAV.map((g) => {
      const cur = g.items.some((i) => i.id === pageId);
      const items = g.items.map((i) => i.href
        ? `<a href="${i.href}"${i.id === pageId ? ' aria-current="page"' : ''}>${esc(i.name)}</a>`
        : `<span aria-disabled="true">${esc(i.name)} <small>Planned</small></span>`).join('');
      return `<details><summary${cur ? ' class="current"' : ''}>${esc(g.group)}</summary><div class="menu">${items}</div></details>`;
    }).join('');
    header.innerHTML = `<div class="wrap">
        <a class="wordmark" href="index.html"><b>Happen Bank Contact Center</b><span class="demo-tag">Demo</span></a>
        <button class="icon-btn menu-btn" id="menu-btn" aria-expanded="false" aria-controls="site-nav" aria-label="Menu">☰</button>
        <nav class="site-nav" id="site-nav" aria-label="Dashboards">${nav}</nav>
        <div class="header-tools">
          <a class="fresh-badge" id="fresh-badge" href="quality.html">Checking data…</a>
          <button class="icon-btn" id="theme-btn" type="button"></button>
        </div></div>`;
    const disc = el('div', { class: 'disclaimer', role: 'region', 'aria-label': 'Demonstration notice' }, `<div class="wrap"><b>Demonstration only.</b> ${esc(DISCLAIMER.replace('Demonstration only. ', ''))}</div>`);
    const strip = el('div', { class: 'gradient-strip', 'aria-hidden': 'true' });
    const skip = el('a', { class: 'skip', href: '#main' }, 'Skip to content');
    document.body.prepend(skip, header, disc, strip);
    const main = document.getElementById('main');
    if (main) { main.setAttribute('tabindex', '-1'); skip.addEventListener('click', (e) => { e.preventDefault(); main.focus(); main.scrollIntoView(); }); }

    const footer = el('footer', { class: 'site-footer' }, `<div class="wrap">
      <div><b>Demonstration only.</b> ${esc(DISCLAIMER.replace('Demonstration only. ', ''))}</div>
      <div>Definitions: <a href="${WIKI}/Data-Dictionary-KPI-Definitions" target="_blank" rel="noopener">KPI definitions</a> ·
        <a href="${WIKI}/Dashboard-Style-Guide" target="_blank" rel="noopener">Dashboard style guide</a> ·
        <a href="https://github.com/robbiegerber-nu/happenbankdemo" target="_blank" rel="noopener">Source</a></div>
      <div id="footer-generated"></div></div>`);
    document.body.append(footer);

    document.getElementById('theme-btn').addEventListener('click', toggleTheme);
    updateThemeBtn();
    const mb = document.getElementById('menu-btn'), sn = document.getElementById('site-nav');
    mb.addEventListener('click', () => { const o = sn.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
    // Close other nav menus when one opens, and all on outside click or Esc
    const dets = [...header.querySelectorAll('details')];
    dets.forEach((d) => d.addEventListener('toggle', () => { if (d.open) dets.forEach((o) => { if (o !== d) o.open = false; }); }));
    document.addEventListener('click', (e) => { if (!header.contains(e.target)) dets.forEach((d) => (d.open = false)); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') dets.forEach((d) => { if (d.open) { const inside = d.contains(document.activeElement); d.open = false; if (inside) d.querySelector('summary').focus(); } }); });

    loadFreshness();
    watchScrollers();
  }

  // Tables that scroll can be reached with the keyboard and have a name; tables that fit are left out of the tab order.
  // Areas with their own tabindex in the page are not touched, and charts with focusable points do not need it.
  function watchScrollers() {
    const sel = '.tbl, .tbl-wrap, .scroll, .x', main = document.getElementById('main'); if (!main) return;
    const name = (e) => {
      const sec = e.closest('section'), h = sec && sec.querySelector('h2, h3'), cap = e.querySelector('caption'), th = e.querySelector('th');
      const first = (n) => [...n.childNodes].map((x) => (x.nodeType === 3 ? x.textContent : x.nodeType === 1 && !x.matches('button, .info') ? x.textContent : '')).join('').trim();
      const base = cap ? cap.textContent.trim() : h ? first(h) : '', col = th ? first(th) : '';
      return [base || 'Table', col].filter(Boolean).join(': by ');
    };
    const check = () => main.querySelectorAll(sel).forEach((e) => {
      if (e.hasAttribute('tabindex') && !e.dataset.scroller) return;
      const on = (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) && (!e.matches('.x') || !e.querySelector('a[href], button, [tabindex]'));
      if (on) { e.dataset.scroller = '1'; e.tabIndex = 0; e.setAttribute('role', 'region'); e.setAttribute('aria-label', name(e)); }
      else if (e.dataset.scroller && e !== document.activeElement) { delete e.dataset.scroller; ['tabindex', 'role', 'aria-label'].forEach((a) => e.removeAttribute(a)); }
    });
    let due = 0; const soon = () => { clearTimeout(due); due = setTimeout(check, 150); };
    new MutationObserver(soon).observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open', 'class'] });
    window.addEventListener('resize', soon); soon();
  }

  // Data-freshness badge: this page's own data date, with the Data Quality Dashboard's latest result.
  // When the latest load failed its checks, the dashboards keep their last good data, so the two dates can differ.
  let quality = null, pageDate = null;
  function loadFreshness() {
    fetch('data/summary.json', { cache: 'no-cache' }).then((r) => r.json()).then((s) => { quality = s; drawBadge(); }).catch(() => { quality = false; drawBadge(); });
  }
  function setDataThrough(iso) { pageDate = iso; drawBadge(); }
  function drawBadge() {
    const b = document.getElementById('fresh-badge');
    if (!b) return;
    const o = quality && quality.overall, latest = quality && quality.period && quality.period.end, date = pageDate || latest;
    if (!date) { if (quality === false) b.textContent = 'Data quality'; return; }
    let word = '', cls = 'none', title = 'Open the Data Quality Dashboard.';
    if (o) {
      const n = (x, t) => x + (x === 1 ? ' check ' : ' checks ') + t;
      if (pageDate && latest > pageDate) { cls = 'watch'; word = `newer data to ${fmt.date(latest)} not shown yet`; title = `The latest load runs through ${fmt.date(latest)}: ${o.failed > 0 ? n(o.failed, 'failing') : 'the dashboards have not been refreshed'}. This page shows the last refreshed data. ` + title; }
      else if (pageDate && latest < pageDate) { cls = 'watch'; word = `checked through ${fmt.date(latest)}`; }
      else { word = o.failed > 0 ? n(o.failed, 'failing') : o.warned > 0 ? n(o.warned, 'to watch') : 'all checks passing'; cls = o.failed > 0 ? 'off' : o.warned > 0 ? 'watch' : 'good'; title = `Data quality: ${o.passed} of ${o.checks} checks passed. ` + title; }
    }
    b.innerHTML = `<span class="status ${cls}" aria-hidden="true" style="padding:0 4px"></span><span>Data through ${esc(fmt.date(date))}</span>${word ? `<span class="long"> · ${esc(word)}</span>` : ''}`;
    b.title = title;
    b.setAttribute('aria-label', `Data through ${fmt.date(date)}${word ? ', ' + word : ''}. ${title}`);
  }

  // ---------- KPI definition popover (Style Guide: KPI definitions) ----------
  let openPop = null;
  function closePopover() { if (openPop) { openPop.pop.remove(); openPop.btn.setAttribute('aria-expanded', 'false'); openPop.btn.focus(); openPop = null; } }
  // Watch and Off target ranges for the info popover, with exact edges. Status is judged on the shown value (statusOf),
  // so a phone service level of 79.9% is Watch and 80.0% is On target: "77.0–79.9%", "Below 77.0%".
  function bands(kpi) {
    if (kpi.target == null || kpi.watch == null) return {};
    const f = kpi.format, step = { pct: 0.1, signedpct: 0.1, rate: 0.1, rate2: 0.01 }[f] || 1, v = (x) => fmt.value(Math.round(x / step) * step, f);
    const range = (a, b) => { const A = v(a), B = v(b), unit = (t) => (t.match(/[^\d.]+$/) || [''])[0];
      return a >= 0 && !/^[+−-]/.test(A) && unit(A) === unit(B) ? A.slice(0, A.length - unit(A).length) + '–' + B : `${A} to ${B}`; };
    if (kpi.better === 'range') {
      const [lo, hi] = kpi.target, [wlo, whi] = kpi.watch;
      return { watch: `${range(wlo, lo - step)} or ${range(hi + step, whi)}`, off: `Below ${v(wlo)} or over ${v(whi)}` };
    }
    return kpi.better === 'higher' ? { watch: range(kpi.watch, kpi.target - step), off: `Below ${v(kpi.watch)}` }
      : { watch: range(kpi.target + step, kpi.watch), off: `Over ${v(kpi.watch)}` };
  }
  function infoButton(kpi) {
    const b = el('button', { class: 'info-btn', type: 'button', 'aria-label': 'About ' + kpi.name, 'aria-expanded': 'false' }, 'ⓘ');
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const wasThis = openPop && openPop.btn === b;
      closePopover();
      if (wasThis) return;
      const tgt = kpi.target == null ? 'No target' : kpi.targetLabel.charAt(0).toUpperCase() + kpi.targetLabel.slice(1);   // every popover line starts with a capital or a number
      const { watch, off } = bands(kpi);
      const pop = el('div', { class: 'popover', role: 'dialog', 'aria-label': kpi.name }, `
        <h4>${esc(kpi.name)}</h4><div>${esc(kpi.definition)}</div>
        <dl><dt>Formula</dt><dd>${esc(kpi.formula)}</dd><dt>Target</dt><dd>${esc(tgt)}</dd>
        ${watch ? `<dt>Watch</dt><dd>${esc(watch)}</dd><dt>Off target</dt><dd>${esc(off)}</dd>` : ''}
        ${kpi.exclusions ? `<dt>Excludes</dt><dd>${esc(kpi.exclusions.replace(/^Excludes /, ''))}</dd>` : ''}</dl>
        <a href="${WIKI}/Data-Dictionary-KPI-Definitions#${kpi.wiki}" target="_blank" rel="noopener">Full definition ↗</a>`);
      document.body.append(pop);
      const r = b.getBoundingClientRect();
      const left = Math.min(Math.max(16, r.left + window.scrollX - 12), window.scrollX + document.documentElement.clientWidth - pop.offsetWidth - 16);
      pop.style.left = left + 'px';
      pop.style.top = (r.bottom + window.scrollY + 8) + 'px';
      b.setAttribute('aria-expanded', 'true');
      openPop = { pop, btn: b };
      pop.addEventListener('click', (ev) => ev.stopPropagation());
      // move into the popover so its link is the next Tab stop; tabbing out closes it and returns to the button
      pop.tabIndex = -1; pop.focus({ preventScroll: true });
      pop.addEventListener('focusout', (ev) => { if (openPop && openPop.pop === pop && ev.relatedTarget && !pop.contains(ev.relatedTarget)) closePopover(); });
    });
    return b;
  }
  document.addEventListener('click', () => { if (openPop) { openPop.pop.remove(); openPop.btn.setAttribute('aria-expanded', 'false'); openPop = null; } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePopover(); });

  // ---------- Focus across redraws ----------
  // Elements carry data-k; after a redraw the same element gets focus back, or a fallback if it is gone.
  function focusKey() { const a = document.activeElement; return a && a.closest('#main') && a !== document.getElementById('main') ? a.dataset.k || (a.id ? '#' + a.id : 'gone') : null; }
  function restoreFocus(key, fallback) {
    if (!key || (document.activeElement && document.activeElement !== document.body)) return;
    const e = key[0] === '#' ? document.getElementById(key.slice(1)) : [...document.querySelectorAll('[data-k]')].find((x) => x.dataset.k === key);
    const t = e || (fallback && document.querySelector(fallback));
    if (t) t.focus({ preventScroll: true });
  }

  // ---------- Tooltip ----------
  // stays while the pointer is over it, and Esc dismisses it
  let tip = null, tipTimer = 0;
  function showTip(html, x, y) {
    clearTimeout(tipTimer);
    if (!tip) {
      tip = el('div', { class: 'tooltip', role: 'tooltip' }); document.body.append(tip);
      tip.addEventListener('mouseenter', () => clearTimeout(tipTimer));
      tip.addEventListener('mouseleave', hideTip);
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') tip.style.display = 'none'; });
    }
    tip.innerHTML = html; tip.style.display = 'block';
    const w = tip.offsetWidth, h = tip.offsetHeight, vw = document.documentElement.clientWidth;
    let left = x + 14, top = y - h - 12;
    if (left + w > vw - 8) left = x - w - 14;
    if (top < 8) top = y + 16;
    tip.style.left = Math.max(8, left) + 'px'; tip.style.top = top + 'px';
  }
  function hideTip() { clearTimeout(tipTimer); tipTimer = setTimeout(() => { if (tip) tip.style.display = 'none'; }, 150); }

  // ---------- CSV and links (Style Guide: Export and sharing) ----------
  function downloadCsv(name, through, filters, header, rows) {
    const q = (v) => { const s = v == null ? '' : String(v); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const text = ['# ' + DISCLAIMER, '# ' + filters.replace(/[\r\n]+/g, ' '), header.map(q).join(','), ...rows.map((r) => r.map(q).join(','))].join('\r\n');
    const a = el('a', { download: `happen-demo_${name}_${through}.csv`, href: URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' })) });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function copyLink(b) {
    const done = (t) => { b.textContent = t; setTimeout(() => (b.textContent = 'Copy link'), 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(() => done('Link copied'), () => done('Copy failed'));
    else done('Copy failed');
  }

  // Every value axis starts at zero (Style Guide), so a small change never looks large. Measures that can go below zero
  // (NPS, forecast error) extend below it, and zero stays on the axis. Percentages stop at 100.
  function zeroAxis(vals, format) {
    const v = vals.filter((q) => q != null && Number.isFinite(q)), signed = format === 'nps' || format === 'signedpct', lo = signed ? Math.min(0, ...v) : 0, hi = Math.max(0, ...v), pad = (hi - lo || 1) * .08;
    return [lo < 0 ? lo - pad : 0, hi > 0 || lo === 0 ? (format === 'pct' ? Math.max(hi, Math.min(100, hi + pad)) : hi + pad) : 0];
  }

  // Axis of a trend drawn as lines: zoomed to its values, unless the reader asks for a full scale (zero) or the zoomed scale would
  // reach zero or nearly so. The range is never under 5% of the typical value (or too small for its labels), so noise doesn't fill the chart. An end that stops
  // short of zero falls on a round step, so it has its own axis label. Returns { a, b, edge }; edge is the value the zoomed scale
  // stops at, or null where there is nothing to choose.
  function trendAxis(vals, format, zero, n = 5) {
    const full = zeroAxis(vals, format), none = { a: full[0], b: full[1], edge: null }, v = vals.filter((q) => q != null && Number.isFinite(q));
    if (!v.length) return none;
    let lo = Math.min(...v), hi = Math.max(...v); if (lo <= 0 && hi >= 0) return none;
    const abs = v.map(Math.abs).sort((p, q) => p - q), need = Math.max(hi - lo, abs[abs.length >> 1] * .05, n * (format === 'duration' || format === 'wait' ? 1 : .1)), pad = (need - (hi - lo)) / 2 + need * .12, neg = hi < 0;
    lo -= pad; hi += pad; if (format === 'pct' && hi > 100) hi = Math.max(100, ...v);
    if (neg ? hi >= 0 : lo <= 0) return none;
    // round the end nearer zero to a step; trim the padding at the other end when that keeps the steps fine
    const least = Math.min(...v), most = Math.max(...v); let edge = neg ? hi : lo;
    for (let i = 0; i < 6; i++) {
      const st = tickStep((neg ? edge - lo : hi - edge) / n, format), e = neg ? Math.ceil(hi / st - 1e-9) * st : Math.floor(lo / st + 1e-9) * st, cap = st * n * .9999;
      if (neg && e - lo > cap && e - least <= cap) lo = e - cap; else if (!neg && hi - e > cap && most - e <= cap) hi = e + cap;
      if (Math.abs(e - edge) < 1e-9) break; edge = e;
    }
    edge = +edge.toFixed(8);
    if (Math.abs(edge) < Math.abs(neg ? lo : hi) * .2) return none;
    return zero ? { ...none, edge } : { a: neg ? lo : edge, b: neg ? edge : hi, edge };
  }
  // The line above a trend that says its scale doesn't start at zero, with the button that switches. Returns its text, for the chart's
  // spoken name. o: { edge, zero, show: value → text, set: (zero) → redraw (none: no button), many: one line for charts with different scales }
  function axisNote(host, o) {
    host.hidden = o.edge == null; host.innerHTML = ''; if (host.hidden) return '';
    const named = o.set && !o.many, at = named && o.show(o.edge), nil = named && o.show(0);
    const text = o.zero ? [o.many ? 'Full scales, starting at zero.' : 'Full scale, starting at zero.', 'Small changes may be hard to see.'] : ['Zoomed in to show detail.', o.many ? 'Not all of these scales start at zero, so changes look bigger than they would on a full scale.' : !named ? 'This scale doesn’t start at zero, so changes look bigger than they would on a full scale.' : o.edge < 0 ? `This scale stops at ${at}, not ${nil}, so changes look bigger than they would on a full scale.` : `This scale starts at ${at}, not ${nil}, so changes look bigger than they would on a full scale.`];
    host.innerHTML = `<span><b>${esc(text[0])}</b> ${esc(text[1])}</span>${o.set ? ` <button type="button" class="link-btn">${o.zero ? 'Zoom in' : 'Start at zero'}</button>` : ''}`;
    if (o.set) host.querySelector('button').addEventListener('click', () => { o.set(!o.zero); const q = host.querySelector('button'); if (q) q.focus({ preventScroll: true }); });
    return text.join(' ');
  }

  // Axis steps: round numbers, and whole minutes or seconds for times
  function tickStep(raw, format) {
    if (!(raw > 0)) return 1;
    if ((format === 'duration' || format === 'wait') && raw >= 1) return [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1200, 1800, 3600, 7200, 14400].find((q) => q >= raw) || 86400;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    return (mag >= 10 ? [1, 2, 2.5, 5, 10] : [1, 2, 5, 10]).map((q) => q * mag).find((q) => q >= raw * .9999);
  }
  function ticks(a, b, n, format) { const st = tickStep((b - a) / n, format), o = []; for (let v = Math.ceil(a / st - 1e-9) * st; v <= b + 1e-9; v += st) o.push(+v.toFixed(8) || 0); return o; }
  // Line path that breaks wherever a period is missing, so a gap never looks measured. pts: { k: whole period number, x, y }
  function linePath(pts) { return pts.map((p, i) => `${i && Math.round(p.k - pts[i - 1].k) === 1 ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(''); }
  // Change in a total per calendar day, for periods of different length. Null when the lengths match.
  function perDay(v, days, was, wasDays) { if (v == null || !was || !days || !wasDays || days === wasDays) return null; const d = round((v / days / (was / wasDays) - 1) * 100, 1); return (d > 0 ? '+' : d < 0 ? MINUS : '') + Math.abs(d).toFixed(1) + '% a day'; }
  const monthDays = (m) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).getUTCDate();
  // Key to the numbered event markers, shown under the chart. list: [{ n, e }]
  function eventKey(host, list) {
    if (!list.length) return;
    const p = el('p', { class: 'evkey' }); p.innerHTML = '<b>Events</b> ' + list.map(({ n, e }) => `<span><i>${n}</i> ${esc(e.name)}, ${fmt.dateShort(e.start)}</span>`).join(' '); host.append(p);
  }

  // The months a 13-month trend shows. It ends at the latest month whenever the chosen month is in that window, so choosing
  // a month never hides the later ones; for an older month, up to 6 later months stay in view.
  function monthWindow(chosen, latest, months) {
    const at = months.indexOf(chosen), top = months.indexOf(latest), end = top - at <= 12 ? top : Math.min(top, Math.max(at + 6, 12));
    return months.slice(Math.max(0, end - 12), end + 1);
  }

  // "Sort by" lists. opts: { key: [label, value to rank by (largest first), true where a row has too few to rank] }; the first is the default.
  // Fills the list, sorts rows in place (too few to rank last, ties by the default order) and returns the text that names the order.
  function sortList(sel, key, opts, rows) {
    const ks = Object.keys(opts), k = opts[key] ? key : ks[0], html = ks.map((q) => `<option value="${q}">${esc(opts[q][0])}</option>`).join('');
    if (sel.dataset.o !== html) { sel.innerHTML = html; sel.dataset.o = html; }
    sel.value = k;
    const [label, by, few = () => false] = opts[k], tie = opts[ks[0]][1];
    rows.sort((a, b) => few(a) - few(b) || (few(a) ? 0 : by(b) - by(a)) || tie(b) - tie(a));
    return 'sorted by ' + label.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
  }


  // ---------- Complete periods (Style Guide): 1 week = Sunday to Saturday, or 1 or 3 calendar months ----------
  // Only complete periods are offered. Period keys stay '7', '30', '90' so older links keep working.
  const PDAY = 864e5, isoD = (t) => new Date(t).toISOString().slice(0, 10), tsD = (s) => Date.parse(s.slice(0, 10) + 'T00:00:00Z');
  const addM = (m, k) => isoD(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + k, 1)).slice(0, 7);
  const lastSat = (through) => { const t = tsD(through), d = new Date(t).getUTCDay(); return d === 6 ? t : t - (d + 1) * PDAY; };
  const lastFullMonth = (through) => (new Date(tsD(through) + PDAY).getUTCDate() === 1 ? through.slice(0, 7) : addM(through.slice(0, 7), -1));
  const weekName = (sat) => { const a = isoD(sat - 6 * PDAY), b = isoD(sat); return a.slice(0, 7) === b.slice(0, 7) ? `${fmt.dateShort(a)}–${+b.slice(8)}, ${b.slice(0, 4)}` : a.slice(0, 4) === b.slice(0, 4) ? `${fmt.dateShort(a)} – ${fmt.dateShort(b)}, ${b.slice(0, 4)}` : `${fmt.date(a)} – ${fmt.date(b)}`; };
  const monthsName = (a, b) => (a === b ? fmt.month(b) : a.slice(0, 4) === b.slice(0, 4) ? `${fmt.monthShort(a)} – ${fmt.month(b)}` : `${fmt.month(a)} – ${fmt.month(b)}`);
  const period = {
    lastSat, lastFullMonth, weekName,
    isWeek: (k) => k === '7',
    // a link may name the newest complete period by its date; the menus call it 'latest'
    norm: (k, v, through) => (v && v === (k === '7' ? isoD(lastSat(through)) : lastFullMonth(through)) ? 'latest' : v),
    prior: (k) => (k === '7' ? 'the previous week' : k === '30' ? 'the previous month' : 'the previous 3 months'),
    // "compared to the previous month, Sep 2026 (Sep 1–30)": names the earlier period and its dates
    compare(k, s0, e0) {
      if (k === '7') return `compared to the previous week, ${weekName(e0)}`;
      const a = isoD(s0), b = isoD(e0), days = a.slice(0, 7) === b.slice(0, 7) ? `${fmt.dateShort(a)}–${+b.slice(8)}` : `${fmt.dateShort(a)} – ${fmt.dateShort(b)}`;
      return `compared to the previous ${k === '30' ? 'month' : '3 months'}, ${monthsName(a.slice(0, 7), b.slice(0, 7))} (${days})`;
    },
    vs: (k) => (k === '7' ? 'vs prior week' : k === '30' ? 'vs prior month' : 'vs prior 3 months'),
    // [[value, label]] newest first; the first is 'latest', the newest complete period. Weeks: the last 52.
    options(k, through, first) {
      const out = [], f = first.slice(0, 10);
      if (k === '7') { for (let t = lastSat(through), i = 0; i < 52 && isoD(t - 6 * PDAY) >= f; i++, t -= 7 * PDAY) out.push([i ? isoD(t) : 'latest', weekName(t) + (i ? '' : ' (latest)')]); return out; }
      const n = k === '30' ? 1 : 3;
      for (let m = lastFullMonth(through); addM(m, 1 - n) >= f.slice(0, 7); m = addM(m, -1)) out.push([out.length ? m : 'latest', monthsName(addM(m, 1 - n), m) + (out.length ? '' : ' (latest)')]);
      return out;
    },
    // { s, e } the chosen period; { s0, e0 } the same length just before it; cmp when that earlier period is in the data
    window(k, end, through, first) {
      const f = tsD(first);
      if (k === '7') { const e = end === 'latest' ? lastSat(through) : tsD(end), s = e - 6 * PDAY; return { s, e, s0: s - 7 * PDAY, e0: s - PDAY, cmp: s - 7 * PDAY >= f }; }
      const n = k === '30' ? 1 : 3, m = end === 'latest' ? lastFullMonth(through) : end.slice(0, 7), a = addM(m, 1 - n), s = tsD(a + '-01');
      return { s, e: tsD(addM(m, 1) + '-01') - PDAY, s0: tsD(addM(a, -n) + '-01'), e0: s - PDAY, cmp: tsD(addM(a, -n) + '-01') >= f };
    },
    // keep the reader's place when the length changes: a month becomes its last week; a week becomes the month its Saturday is in
    convert(from, to, end, through) {
      if (!end || end === 'latest' || (from === '7') === (to === '7')) return end || 'latest';
      if (to === '7') { const e = tsD(addM(end.slice(0, 7), 1) + '-01') - PDAY, d = new Date(e).getUTCDay(), sat = d === 6 ? e : e - (d + 1) * PDAY; return sat >= lastSat(through) ? 'latest' : isoD(sat); }
      const m = end.slice(0, 7); return m >= lastFullMonth(through) ? 'latest' : m;
    } };
  // ---------- Picked date (Style Guide: picking a date on a chart) ----------
  // A day or month clicked on a chart filters the whole page. It gets one blue chip in the sticky filter bar, with a
  // line saying where × goes back to, so it stays in view while scrolling. pick = { label, hint, clear } or null.
  const WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayName = (d) => `${WEEKDAY[new Date(d + 'T00:00:00Z').getUTCDay()]}, ${fmt.date(d)}`;   // "Thursday, Oct 8, 2026"
  // key names the chip ("date" by default, "team" …), so a page can show several, each with its own line; they keep the order first shown.
  // "Queue picked: Cards" or "2 queues picked: Cards, Loans"
  const pickLabel = (name, plural, vals) => (vals.length === 1 ? `${name} picked: ${vals[0]}` : `${vals.length} ${plural} picked: ${vals.join(', ')}`);
  // a click anywhere on a row of a .pickrows table acts as a click on the row's own button
  const rowButton = (e, sel) => e.target.closest(sel) || (e.target.closest('.pickrows tbody tr') && !e.target.closest('button, a, input, select') ? e.target.closest('tr').querySelector(sel) : null);
  function pickChip(pick, key = 'date') {
    const bar = document.querySelector('.filter-bar .wrap'); if (!bar) return;
    let b = bar.querySelector(`.chip.pick[data-pick="${key}"]`), h = bar.querySelector(`.pickhint[data-pick="${key}"]`);
    if (!b) {
      b = el('button', { class: 'chip pick', type: 'button', 'data-pick': key }); h = el('span', { class: 'pickhint', 'data-pick': key });
      const sp = bar.querySelector('.spacer'); bar.insertBefore(b, sp); bar.insertBefore(h, sp);
      b.addEventListener('click', () => { if (b.clear) b.clear(); });
    }
    b.hidden = h.hidden = !pick; if (!pick) return;
    b.textContent = pick.label + ' ×'; b.setAttribute('aria-label', pick.aria || `${pick.label}. The whole page shows it. Remove: ${pick.hint.replace(/^Click × to /, '')}`); h.textContent = pick.hint; b.clear = pick.clear;
  }
  // ---------- Low volume (Style Guide) ----------
  // A value below its KPI's minimum sample is shown in gray with "(low volume)"; hover or keyboard focus gives the count.
  function lowNote(n, min, unit) {
    if (n == null || min == null) return 'Based on less data than is needed to rate it, so this can swing widely.';
    return unit ? `Based on ${fmt.count(n)} ${unit}; ${fmt.count(min)} are needed to rate it, so this can swing widely.` : `Based on ${fmt.count(n)} of the ${fmt.count(min)} needed to rate it, so this can swing widely.`;
  }
  // html: the value (or a word); note: from lowNote; bare: the html already says "low volume"
  function lowVol(html, note, bare) { return `<span class="lowv" tabindex="0" data-tip="${esc(note || lowNote())}">${html}${bare ? '' : ' (low volume)'}</span>`; }
  for (const [on, off] of [['mouseover', 'mouseout'], ['focusin', 'focusout']]) {
    document.addEventListener(on, (e) => { const t = e.target.closest && e.target.closest('.lowv[data-tip]'); if (!t) return; const r = t.getBoundingClientRect(); showTip(esc(t.dataset.tip), r.left + r.width / 2, r.bottom + 4); });
    document.addEventListener(off, (e) => { if (e.target.closest && e.target.closest('.lowv[data-tip]')) hideTip(); });
  }
  window.Site = { lowVol, lowNote, pickChip, pickLabel, rowButton, dayName, period, sortList, monthWindow, ticks, tickStep, linePath, perDay, monthDays, eventKey, zeroAxis, trendAxis, axisNote, setDataThrough, focusKey, restoreFocus, changeMark, downloadCsv, copyLink, renderChrome, fmt, statusOf, STATUS_WORD, changeQuality, infoButton, showTip, hideTip, esc, el, DISCLAIMER, WIKI, currentTheme };
})();
