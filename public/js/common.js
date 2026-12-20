/* Gooo Runner · shared shell: header, menu, bag, footer, smooth scroll, reveals, transitions */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (c) => '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 });
  const FREE_OVER = 7500, SHIP = 600;
  const TZ = 'America/Los_Angeles';

  const I = {
    arrow: '<svg class="ic" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 11 11 3M5 3h6v6" stroke="currentColor" stroke-width="1.5"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.6"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19 12H5m5-5-5 5 5 5" stroke="currentColor" stroke-width="1.6"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Zm4 0V7a3 3 0 0 1 6 0v1" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="3.6" stroke="currentColor" stroke-width="1.6"/><path d="M4.5 20c.8-3.8 3.7-5.6 7.5-5.6s6.7 1.8 7.5 5.6" stroke="currentColor" stroke-width="1.6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 9h16M4 15h16" stroke="currentColor" stroke-width="1.6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.6"/></svg>',
    plus: '<svg viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M7 2v10M2 7h10" stroke="currentColor" stroke-width="1.5"/></svg>',
    mark: '<svg viewBox="0 0 23.8 22.84" fill="none" aria-hidden="true"><path d="M16.168 6.93499C17.9698 6.93499 19.4355 5.46924 19.4355 3.66749C19.4355 1.86575 17.9698 0.4 16.168 0.4C14.3664 0.4 12.9006 1.86575 12.9006 3.66749C12.9006 5.46924 14.3664 6.93499 16.168 6.93499ZM16.168 2.07939C17.0437 2.07939 17.7561 2.79181 17.7561 3.66749C17.7561 4.54318 17.0437 5.2556 16.168 5.2556C15.2923 5.2556 14.58 4.54318 14.58 3.66749C14.58 2.79181 15.2923 2.07939 16.168 2.07939Z" fill="currentColor" stroke="currentColor" stroke-width=".8"/><path d="M23.1585 8.41985C22.8329 8.08961 22.3012 8.08553 21.971 8.41122C21.9516 8.43065 19.7138 10.2133 13.0536 7.36675C10.1729 6.13564 7.85669 6.01952 6.16902 7.0214C4.10889 8.24436 3.85638 10.6483 3.84666 10.75C3.80264 11.2098 4.13864 11.6166 4.59819 11.6631C4.62674 11.666 4.65517 11.6674 4.68324 11.6674C5.10752 11.6674 5.47195 11.3454 5.51789 10.9146C5.51969 10.8979 5.71162 9.23616 7.03918 8.45788C8.22339 7.76357 10.075 7.92023 12.3933 8.91107C15.5399 10.2558 17.8548 10.6714 19.5153 10.6713C21.9557 10.6712 22.9815 9.77308 23.1497 9.6073C23.4801 9.28174 23.4839 8.75009 23.1585 8.41985Z" fill="currentColor" stroke="currentColor" stroke-width=".8"/><path d="M12.4874 10.9832C12.1674 10.6488 11.6375 10.6362 11.3021 10.9551C7.28605 14.7723 1.16551 20.5698 0.726106 20.9322C0.363598 21.2123 0.292224 21.7327 0.568123 22.1003C0.733064 22.3202 0.985212 22.4362 1.24048 22.4362C1.41574 22.4362 1.59267 22.3814 1.7437 22.2682C2.12612 21.9812 8.94253 15.5134 11.8523 12.7489L15.8992 16.9798C16.0786 17.1674 16.019 17.3726 15.9849 17.4521C15.951 17.5317 15.844 17.7166 15.5844 17.7166H10.0449C9.58117 17.7166 9.20523 18.0926 9.20523 18.5563C9.20523 19.0201 9.58117 19.396 10.0449 19.396H15.5843C16.4456 19.396 17.1909 18.904 17.5291 18.112C17.8675 17.3199 17.708 16.4414 17.1126 15.8191L12.4874 10.9832Z" fill="currentColor" stroke="currentColor" stroke-width=".8"/></svg>',
  };

  /* missing images become solid blocks */
  document.addEventListener('error', (e) => { if (e.target.tagName === 'IMG') e.target.classList.add('noimg'); }, true);

  /* ---------- API ---------- */
  async function api(path, opts = {}) {
    const init = { method: opts.method || 'GET', headers: {}, credentials: 'same-origin' };
    if (opts.body !== undefined) { init.method = opts.method || 'POST'; init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(opts.body); }
    else if (init.method !== 'GET') { init.headers['Content-Type'] = 'application/json'; init.body = '{}'; }
    const res = await fetch(path, init);
    let data = {};
    try { data = await res.json(); } catch { /* empty */ }
    if (!res.ok) throw Object.assign(new Error(data.error || 'Request failed'), { status: res.status, field: data.field, data });
    return data;
  }

  /* ---------- cart ---------- */
  const listeners = new Set();
  const cart = {
    items: (() => { try { const v = JSON.parse(localStorage.getItem('gr_cart') || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } })(),
    save() { try { localStorage.setItem('gr_cart', JSON.stringify(this.items)); } catch { /* full */ } listeners.forEach((f) => f()); },
    count() { return this.items.reduce((s, i) => s + i.qty, 0); },
    subtotal() { return this.items.reduce((s, i) => s + i.qty * i.price, 0); },
    add(p, size, qty = 1) {
      const it = this.items.find((i) => i.productId === p.id && i.size === size);
      if (it) it.qty = Math.min(10, it.qty + qty);
      else this.items.push({ productId: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, size, qty: Math.min(10, qty) });
      this.save();
    },
    set(productId, size, qty) {
      const it = this.items.find((i) => i.productId === productId && i.size === size);
      if (!it) return;
      if (qty <= 0) this.items = this.items.filter((x) => x !== it); else it.qty = Math.min(10, qty);
      this.save();
    },
    clear() { this.items = []; this.save(); },
  };
  addEventListener('storage', (e) => { if (e.key === 'gr_cart') { try { cart.items = JSON.parse(e.newValue || '[]'); } catch { cart.items = []; } listeners.forEach((f) => f()); } });

  /* ---------- dates ---------- */
  const fmtDate = (iso, o = { day: '2-digit', month: 'short' }) => new Date(iso).toLocaleDateString('en-GB', { ...o, timeZone: TZ });
  const fmtTime = (iso) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: TZ });
  const dotDate = (iso) => fmtDate(iso, { day: '2-digit', month: '2-digit' }).replace('/', '.');
  const daysTo = (iso) => Math.max(0, Math.ceil((new Date(iso) - Date.now()) / 864e5));

  /* ---------- buttons: Lama Lama hover (backdrop swap + mono scramble) ---------- */
  const lbl = (label) => `<span class="bt__tx"><span class="bt__ph">${esc(label)}</span><span class="bt__an"></span></span>`;
  const btnInner = (label, icon = true) => `<span class="bt__bd" aria-hidden="true"></span><span class="bt__bh" aria-hidden="true"></span>`
    + `<span class="bt__in">${lbl(label).replace('<span class="bt__an"></span>', `<span class="bt__an">${esc(label)}</span>`)}${icon ? I.arrow : ''}</span>`
    + `<span class="bt__hv" aria-hidden="true">${lbl(label)}${icon ? I.arrow : ''}</span>`;
  const btn = (label, href, cls = '', attrs = '') => href
    ? `<a class="btn ${cls}" href="${esc(href)}" ${attrs}>${btnInner(label)}</a>`
    : `<button class="btn ${cls}" ${attrs}>${btnInner(label)}</button>`;
  function rollify(root = document) {
    $$('[data-btn]', root).forEach((el) => {
      if (el.dataset.rolled) return; el.dataset.rolled = 1;
      el.innerHTML = btnInner(el.textContent.trim(), el.dataset.btn !== 'noicon');
    });
  }

  /* character scramble, ported from lamalama.com (mono-text-reveal) */
  const GLYPHS = ['#', '#', '#', '#', '#', '$', '*', '@', '(', '0', '%', '1', '>'];
  const now = () => performance.now();
  const p2 = (t) => 1 - (1 - t) * (1 - t), p3 = (t) => 1 - Math.pow(1 - t, 3);
  class Scramble {
    constructor(el, full) {
      this.el = el; this.text = el.previousElementSibling.textContent; this.len = this.text.length;
      this.rand = [...this.text].map((c) => (c === ' ' ? '_' : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
      this.shown = full ? this.len : 0; this.swapped = full ? this.len : 0; this.raf = 0;
    }
    render() { this.el.textContent = this.text.slice(0, this.swapped) + this.rand.slice(this.swapped, Math.max(this.swapped, this.shown)); }
    run(tracks) {
      cancelAnimationFrame(this.raf); const t0 = now();
      const step = () => {
        const t = (now() - t0) / 1000; let live = false;
        tracks.forEach((k) => { const p = Math.min(1, Math.max(0, (t - k.delay) / k.dur)); if (p < 1) live = true; this[k.key] = Math.round(k.from + (k.to - k.from) * k.ease(p)); });
        this.render(); if (live) this.raf = requestAnimationFrame(step);
      };
      step();
    }
    in() { // type random glyphs in, then resolve them into the real letters 0.2s later
      const d = 0.15 + this.len * 0.005; this.shown = 0; this.swapped = 0;
      this.run([{ key: 'shown', from: 0, to: this.len, dur: d, delay: 0, ease: p2 }, { key: 'swapped', from: 0, to: this.len, dur: d, delay: 0.2, ease: p2 }]);
    }
    out() { // letters fall back to glyphs, then the glyphs are erased
      const d = 0.15 + this.shown * 0.005;
      this.run([{ key: 'swapped', from: this.swapped, to: 0, dur: d, delay: 0, ease: p3 }, { key: 'shown', from: this.shown, to: 0, dur: d, delay: 0.1, ease: p3 }]);
    }
  }
  const scr = new WeakMap();
  const getS = (el, full) => { let o = scr.get(el); if (!o || o.text !== el.previousElementSibling.textContent) { o = new Scramble(el, full); scr.set(el, o); } return o; };
  function btnHover() {
    if (!fine) return;
    const set = (b, on) => {
      if (b.classList.contains('is-h') === on) return;
      b.classList.toggle('is-h', on);
      if (reduce) return;
      const base = $('.bt__in .bt__an', b), hov = $('.bt__hv .bt__an', b); if (!base || !hov) return;
      const sb = getS(base, true), sh = getS(hov, false);
      if (on) { sh.in(); sb.out(); } else { sh.out(); sb.in(); }
    };
    document.addEventListener('mouseover', (e) => { const b = e.target.closest && e.target.closest('.btn'); if (b && !b.contains(e.relatedTarget)) set(b, true); });
    document.addEventListener('mouseout', (e) => { const b = e.target.closest && e.target.closest('.btn'); if (b && !b.contains(e.relatedTarget)) set(b, false); });
  }

  const GR = window.GR = { $, $$, esc, money, api, cart, icons: I, reduce, fine, FREE_OVER, SHIP, TZ, user: null, lenis: null, fmtDate, fmtTime, dotDate, daysTo, btn, btnInner, rollify };
  GR.me = api('/api/me').then((d) => (GR.user = d.user)).catch(() => null);
  GR.runs = api('/api/runs').then((d) => d.runs).catch(() => []);
  GR.products = () => (GR._p ||= api('/api/products').then((d) => d.products).catch(() => []));

  const path = location.pathname.replace(/\/+$/, '') || '/';
  const LINKS = [['Calendar', '/runs'], ['Shop', '/shop'], ['About', '/about']];

  /* ---------- shell ---------- */
  function build() {
    const body = document.body;
    body.prepend(Object.assign(document.createElement('a'), { className: 'skip', href: '#main', textContent: 'Skip to content' }));
    const tpl = document.createElement('div');
    tpl.innerHTML = `
    <header class="hdr" id="hdr"><div class="hdr__bar">
      <div class="hgrp hgrp--l"><a class="logo" href="/" aria-label="Gooo Runner home">${I.mark}<b>Gooo Runner</b></a></div>
      <div class="hgrp hgrp--c"><a class="hlogo" href="/" tabindex="-1" aria-hidden="true"><span class="hlogo__in">${I.mark}<b>Gooo Runner</b><i class="hlogo__sep"></i></span></a><nav class="nav mono" aria-label="Primary">
        ${LINKS.map(([t, h]) => `<a href="${h}"${h === path ? ' aria-current="page"' : ''}><span class="tag">${t}</span></a>`).join('')}
        <i class="nav__sep" aria-hidden="true"></i>
        <a class="nav__live" href="/runs" data-next-nav><i class="dot" aria-hidden="true"></i><span>Next run</span><b>--.--</b></a>
      </nav></div>
      <div class="hgrp hgrp--r">
        <a class="hbtn hdr__acct" href="/account" id="acctBtn" aria-label="Account">${I.user}</a>
        <button class="hbtn" id="bagBtn" aria-label="Open bag, 0 items" aria-haspopup="dialog">${I.bag}<span class="bag-n" aria-hidden="true">0</span></button>
        ${btn('Join a run', '/runs', 'hdr-cta btn--sm')}
        <button class="hbtn menu-btn" id="menuBtn" aria-label="Open menu" aria-expanded="false" aria-controls="mnu">${I.menu}</button>
      </div>
    </div></header>
    <div class="mnu" id="mnu" role="dialog" aria-modal="true" aria-label="Menu">
      <ul>${[['Home', '/'], ...LINKS, ['Account', '/account']].map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul>
      <div class="mnu__foot mono"><span data-next-menu>Next run</span><span><i class="dot" aria-hidden="true"></i>San Francisco <span data-clock>--:--</span></span></div>
    </div>
    <div class="scrim" id="scrim"></div>
    <aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="drawerT">
      <div class="drawer__h"><h2 class="label" id="drawerT">Your bag <span id="drawerN" style="color:rgba(249,244,235,.5)"></span></h2><button class="box" id="drawerX" aria-label="Close bag">${I.close}</button></div>
      <div class="drawer__list" id="drawerList"></div>
      <div class="drawer__f" id="drawerF"></div>
    </aside>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>`;
    while (tpl.firstChild) body.appendChild(tpl.firstChild);

    if (!body.hasAttribute('data-nofooter')) {
      const f = document.createElement('footer');
      f.className = 'ftr';
      f.innerHTML = `
      <div class="wrap">
        <div class="grid ftr__cta">
          <p class="label tag">Next run</p>
          <h2 class="d2" data-split>See you at the start line</h2>
          <div class="side" data-reveal>
            <p class="lead" data-next-foot>Runs start at dawn and finish with breakfast. Membership is free.</p>
            <div class="btns">${btn('Join a run', '/runs')}${btn('Create account', '/account', 'btn--ghost')}</div>
          </div>
        </div>
        <div class="ftr__panel" data-reveal>
          <div class="ftr__nl">
            <div><h3>The Sunday letter</h3><p>One email a week with the next route, start time and meeting point.</p></div>
            <form class="nl" id="nl" novalidate>
              <label class="sr-only" for="nlE">Email address</label>
              <input id="nlE" type="email" placeholder="Your email" autocomplete="email" required>
              ${btn('Sign up', '', 'btn--light', 'type="submit"')}
            </form>
            <p class="nl__m mono" id="nlM" role="status"></p>
          </div>
          <div class="ftr__cols">
            <div><p class="label tag">Club</p><ul><li><a href="/about">About</a></li><li><a href="/runs">Calendar</a></li><li><a href="/account">Membership</a></li></ul>
              <address class="small">Marina Green, Marina Blvd<br>San Francisco, CA 94123</address></div>
            <div><p class="label tag">Shop</p><ul><li><a href="/shop">All kit</a></li><li><a href="/shop?cat=Shoes">Shoes</a></li><li><a href="/shop?cat=Apparel">Apparel</a></li><li><a href="/shop?cat=Accessories">Accessories</a></li></ul></div>
            <div><p class="label tag">Follow</p><ul><li><a href="https://www.instagram.com" target="_blank" rel="noopener">Instagram</a></li><li><a href="https://www.strava.com" target="_blank" rel="noopener">Strava</a></li><li><a href="/account">Account</a></li></ul></div>
          </div>
        </div>
        <div class="ftr__legal mono">
          <span>© ${new Date().getFullYear()} Gooo Runner · Photos <a href="https://www.pexels.com" target="_blank" rel="noopener">Pexels</a></span>
          <span><i class="dot" aria-hidden="true"></i>San Francisco <span data-clock>--:--:--</span></span>
          <span><a href="#top" data-top class="totop" aria-label="Back to top"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" stroke="currentColor" stroke-width="1.4"/></svg></a></span>
        </div>
      </div>`;
      body.appendChild(f);
    }
    const main = $('main'); if (main && !main.id) main.id = 'main';
  }

  /* ---------- live data in the shell ---------- */
  function liveBits() {
    GR.runs.then((runs) => {
      const r = runs[0]; if (!r) return;
      $$('[data-next-nav] b').forEach((b) => (b.textContent = dotDate(r.startsAt)));
      $$('[data-next-menu]').forEach((e) => (e.textContent = `Next run · ${r.city} · ${dotDate(r.startsAt)}`));
      $$('[data-next-foot]').forEach((e) => (e.textContent = `Next run: ${r.city}, ${fmtDate(r.startsAt, { weekday: 'short', day: 'numeric', month: 'short' })} at ${fmtTime(r.startsAt)}. Runs finish with breakfast and membership is free.`));
    });
    const tick = () => {
      const d = new Date();
      const hms = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: TZ });
      $$('[data-clock]').forEach((e) => (e.textContent = hms));
    };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- toast ---------- */
  let tt;
  GR.toast = (msg, err) => {
    const t = $('#toast'); t.textContent = msg; t.classList.toggle('err', !!err); t.classList.add('on');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800);
  };

  /* ---------- layers: focus trap ---------- */
  const focusables = (el) => $$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])', el).filter((n) => n.offsetParent !== null);
  let lastFocus = null, openLayer = null;
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openLayer) { openLayer.close(); return; }
    if (e.key !== 'Tab' || !openLayer) return;
    const f = focusables(openLayer.el); if (!f.length) return;
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  const setInert = (on) => $$('main,footer.ftr').forEach((n) => (on ? n.setAttribute('inert', '') : n.removeAttribute('inert')));

  /* ---------- bag ---------- */
  function drawer() {
    const d = $('#drawer'), scrim = $('#scrim'), list = $('#drawerList'), foot = $('#drawerF'), b = $('#bagBtn'), badge = $('.bag-n', b);
    let last = cart.count();
    const layer = { el: d, close: closeBag };
    function render() {
      const n = cart.count();
      badge.textContent = n; badge.classList.toggle('on', n > 0);
      b.setAttribute('aria-label', `Open bag, ${n} item${n === 1 ? '' : 's'}`);
      $('#drawerN').textContent = n ? `(${n})` : '';
      if (n > last) { badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump'); }
      last = n;
      if (!cart.items.length) {
        list.innerHTML = `<div class="empty"><p class="h3" style="color:var(--tx-l)">Your bag is empty</p><p>Shoes, tees and layers we wear to our own runs.</p>${btn('Shop the kit', '/shop', 'btn--light')}</div>`;
        foot.innerHTML = ''; return;
      }
      list.innerHTML = cart.items.map((i) => `
        <article class="line" data-k="${i.productId}|${esc(i.size)}">
          <a href="/product?slug=${encodeURIComponent(i.slug)}"><img class="line__img" src="${esc(i.image)}" alt="" width="72" height="90"></a>
          <div>
            <div class="line__t"><a href="/product?slug=${encodeURIComponent(i.slug)}">${esc(i.name)}</a><span class="mono">${money(i.price * i.qty)}</span></div>
            <p class="line__m mono">Size ${esc(i.size)}</p>
            <div class="line__a">
              <div class="qty" role="group" aria-label="Quantity for ${esc(i.name)}"><button data-d="-1" aria-label="Decrease">−</button><output>${i.qty}</output><button data-d="1" aria-label="Increase">+</button></div>
              <button class="rm" data-rm>Remove</button>
            </div>
          </div>
        </article>`).join('');
      const sub = cart.subtotal(), left = Math.max(0, FREE_OVER - sub);
      foot.innerHTML = `
        <div class="ship" aria-hidden="true"><i style="transform:scaleX(${Math.min(1, sub / FREE_OVER)})"></i></div>
        <p class="mono" style="color:rgba(249,244,235,.6)">${left ? `${money(left)} to free shipping` : 'Free shipping unlocked'}</p>
        <div class="sum-row h4"><span>Subtotal</span><span>${money(sub)}</span></div>
        ${btn('Checkout', '/checkout', 'btn--red btn--block')}`;
    }
    list.addEventListener('click', (e) => {
      const line = e.target.closest('.line'); const bt = e.target.closest('button'); if (!line || !bt) return;
      const [pid, size] = line.dataset.k.split('|'); const it = cart.items.find((i) => i.productId === +pid && i.size === size); if (!it) return;
      if (bt.hasAttribute('data-rm')) cart.set(+pid, size, 0); else cart.set(+pid, size, it.qty + +bt.dataset.d);
    });
    function openBag() {
      if (openLayer) return; lastFocus = document.activeElement; openLayer = layer;
      d.classList.add('on'); scrim.classList.add('on'); setInert(true); GR.lenis && GR.lenis.stop();
      setTimeout(() => $('#drawerX').focus({ preventScroll: true }), 150);
    }
    function closeBag() {
      if (openLayer !== layer) return; openLayer = null;
      d.classList.remove('on'); scrim.classList.remove('on'); setInert(false); GR.lenis && GR.lenis.start();
      lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
    }
    GR.openBag = openBag; GR.closeBag = closeBag;
    b.addEventListener('click', openBag); $('#drawerX').addEventListener('click', closeBag); scrim.addEventListener('click', () => openLayer && openLayer.close());
    d.addEventListener('click', (e) => { if (e.target.closest('a[href]')) closeBag(); });
    listeners.add(render); render();
  }

  /* ---------- mobile menu ---------- */
  function mobileMenu() {
    const m = $('#mnu'), b = $('#menuBtn'); let open = false;
    const layer = { el: m, close: () => set(false) };
    function set(v) {
      if (v === open) return; open = v;
      m.classList.toggle('open', open); b.setAttribute('aria-expanded', open); b.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      b.innerHTML = open ? I.close : I.menu; $('#hdr').classList.remove('is-hidden'); $('#hdr').classList.toggle('menu-open', open);
      openLayer = open ? layer : null; GR.lenis && (open ? GR.lenis.stop() : GR.lenis.start());
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) setTimeout(() => focusables(m)[0] && focusables(m)[0].focus({ preventScroll: true }), 400);
    }
    b.addEventListener('click', () => set(!open));
    m.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    addEventListener('resize', () => { if (open && innerWidth > 1099) set(false); });
  }

  /* ---------- smooth scroll + header ---------- */
  function scroll() {
    const hdr = $('#hdr');
    if (window.Lenis && !reduce) {
      const lenis = GR.lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothTouch: false });
      if (window.gsap) { lenis.on('scroll', () => window.ScrollTrigger && ScrollTrigger.update()); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
      else { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
    }
    /* hysteresis so small direction changes from smooth scrolling never flip the header back and forth */
    let last = scrollY, travel = 0, scrolled = null, hidden = false;
    const solid = document.body.dataset.hdr === 'solid';
    const onScroll = (y) => {
      const s2 = solid || (scrolled ? y > 16 : y > 64);
      if (s2 !== scrolled) { scrolled = s2; hdr.classList.toggle('is-scrolled', s2); }
      const d = y - last; last = y;
      if (Math.abs(d) < 0.5) return;
      travel = (Math.sign(d) === Math.sign(travel)) ? travel + d : d;   // distance moved in the current direction
      let h = hidden;
      if (y < 420 || openLayer) h = false;
      else if (travel > 80) h = true;
      else if (travel < -48) h = false;
      if (h !== hidden) { hidden = h; hdr.classList.toggle('is-hidden', h); }
    };
    onScroll(scrollY);
    if (GR.lenis) GR.lenis.on('scroll', ({ scroll: y }) => onScroll(y)); else addEventListener('scroll', () => onScroll(scrollY), { passive: true });
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]'); if (!a) return;
      if (a.hasAttribute('data-top')) { e.preventDefault(); GR.lenis ? GR.lenis.scrollTo(0, { duration: 1.6 }) : scrollTo({ top: 0, behavior: 'smooth' }); return; }
      const u = new URL(a.href, location.href);
      if (u.origin === location.origin && (u.pathname.replace(/\/+$/, '') || '/') === path && u.search === location.search && u.hash.length > 1) {
        const t = document.getElementById(u.hash.slice(1)); if (!t) return; e.preventDefault();
        GR.lenis ? GR.lenis.scrollTo(t, { offset: -8, duration: 1.4 }) : t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      }
    });
  }

  /* ---------- page transitions ----------
     Cross-document View Transitions do the work where supported (see styles.css @view-transition).
     Elsewhere: fade the page out, then fade the next one in (boot.js sets html.arriving). */
  const XVT = 'onpagereveal' in window;
  function transitions() {
    const root = document.documentElement;
    if (root.classList.contains('arriving')) requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('arriving')));
    if (XVT || reduce) return;
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
      e.preventDefault();
      try { sessionStorage.setItem('gr_nav', '1'); } catch { /* ok */ }
      root.classList.add('leaving');
      setTimeout(() => { location.href = u.href; }, 380);
    });
    addEventListener('pageshow', (e) => { if (e.persisted) root.classList.remove('leaving', 'arriving'); });
  }

  /* ---------- loader: first page view of a session ---------- */
  GR.intro = new Promise((resolveIntro) => { GR._introDone = resolveIntro; });
  function loader() {
    const root = document.documentElement;
    if (!root.classList.contains('is-loading')) { GR._introDone(); return; }
    const el = document.createElement('div');
    el.className = 'ld'; el.setAttribute('aria-hidden', 'true');
    const WORDS = ['San Francisco', 'Santa Monica', 'Santa Cruz', 'San Diego', 'Sacramento'];
    el.innerHTML = `<div class="ld__top mono"><span></span><span>Running club · California</span></div>
      <div class="ld__num"><span class="ld__dg ld__dg--h is-off"><i>${[0, 1].map((n) => `<em>${n}</em>`).join('')}</i></span><span class="ld__dg ld__dg--t is-off"><i>${[...Array(10).keys(), 0].map((n) => `<em>${n}</em>`).join('')}</i></span><span class="ld__dg"><i>${[...Array(10).keys(), 0].map((n) => `<em>${n}</em>`).join('')}</i></span><sup>%</sup></div>
      <div><div class="ld__line"><i></i></div><div class="ld__bot mono"><span>Loading</span><span class="ld__words">${WORDS.map((w, i) => `<span class="${i ? '' : 'on'}">${w}</span>`).join('')}</span></div></div>`;
    document.body.appendChild(el);
    root.classList.add('ld-ready');
    const fill = $('.ld__line i', el), digs = $$('.ld__dg', el), words = $$('.ld__words span', el);
    let wi = 0;
    const wt = setInterval(() => { const pv = wi; words[pv].className = 'was'; wi = (wi + 1) % words.length; words[wi].className = 'on'; setTimeout(() => { if (words[pv].className === 'was') words[pv].className = ''; }, 650); }, 560);
    const media = $('.hero__bg video') || $('main img');
    const mediaReady = new Promise((res) => {
      if (!media) return res();
      const ev = media.tagName === 'VIDEO' ? 'loadeddata' : 'load';
      if (media.tagName === 'VIDEO' ? media.readyState >= 2 : media.complete) return res();
      media.addEventListener(ev, res, { once: true }); media.addEventListener('error', res, { once: true });
    });
    let ready = false;
    Promise.race([Promise.all([document.fonts.ready, mediaReady]), new Promise((res) => setTimeout(res, 3600))]).then(() => (ready = true));
    const MIN = 3400, t0 = performance.now(); let p = 0, done = false, shown = -1;
    /* rolling digits: each column is a strip of numbers moved by transform; leading zeros fold away */
    let lastT = 0;
    const show = (v, force) => {
      const now = performance.now();
      if (!force && (v === shown || now - lastT < 180)) return;
      shown = v; lastT = now;
      const d = v === 100 ? [1, 10, 10] : [0, Math.floor(v / 10), v % 10];   // 100 uses the extra 0 at the end of each strip, so it rolls forward
      digs.forEach((c, i) => {
        c.firstElementChild.style.transform = `translateY(${-d[i]}em)`;
        c.classList.toggle('is-off', (i === 0 && v < 100) || (i === 1 && v < 10));
      });
    };
    const frame = (t) => {
      const e = t - t0, cap = ready ? 1 : Math.min(0.86, e / 4400);
      p += (Math.min(cap, e / MIN) - p) * 0.04;   // eased follow, never a jump
      if (ready && e >= MIN && p > 0.985) p = 1;
      fill.style.transform = `scaleX(${p})`; show(Math.round(p * 100), p === 1);
      if (p < 1) requestAnimationFrame(frame); else setTimeout(finish, 150);
    };
    const finish = () => {
      if (done) return; done = true; clearInterval(wt);
      try { sessionStorage.setItem('gr_seen', '1'); } catch { /* ok */ }
      setTimeout(() => {
        el.classList.add('out'); root.classList.remove('is-loading'); GR._introDone(); GR.lenis && GR.lenis.start();
        setTimeout(() => el.remove(), 1300);
      }, 350);
    };
    GR.lenis && GR.lenis.stop();
    requestAnimationFrame(frame);
    setTimeout(() => { p = 1; show(100, true); finish(); }, 7500);
  }

  /* ---------- per-item SEO for pages filled by script (run, product) ---------- */
  GR.seo = ({ title, desc, path: p, image, ld }) => {
    const set = (sel, attr, val, make) => { let e = $(sel); if (!e && make) { e = make(); document.head.appendChild(e); } if (e) e.setAttribute(attr, val); };
    const abs = (u) => new URL(u, location.origin).href;
    if (title) { document.title = title; set('meta[property="og:title"]', 'content', title); set('meta[name="twitter:title"]', 'content', title); }
    if (desc) { set('meta[name="description"]', 'content', desc); set('meta[property="og:description"]', 'content', desc); set('meta[name="twitter:description"]', 'content', desc); }
    if (p) { const u = abs(p); set('link[rel="canonical"]', 'href', u, () => Object.assign(document.createElement('link'), { rel: 'canonical' })); set('meta[property="og:url"]', 'content', u); }
    if (image) { set('meta[property="og:image"]', 'content', abs(image)); set('meta[name="twitter:image"]', 'content', abs(image)); }
    if (ld) { const sc = document.createElement('script'); sc.type = 'application/ld+json'; sc.textContent = JSON.stringify(ld); document.head.appendChild(sc); }
  };

  /* ---------- bracket labels: wrap the text so it can be centred on the drawn brackets ---------- */
  function tagify(root = document) {
    $$('.tag', root).forEach((t) => {
      if (t.querySelector(':scope > .tag__t')) return;
      const s = document.createElement('span'); s.className = 'tag__t';
      while (t.firstChild) s.appendChild(t.firstChild);
      t.appendChild(s);
    });
  }
  GR.tagify = tagify;

  /* ---------- intro: elements marked [data-intro] rise in once the loader/arrival is done ---------- */
  function intro() {
    const els = $$('[data-intro]');
    if (!window.gsap || reduce) { els.forEach((e) => (e.style.opacity = 1)); return; }
    gsap.fromTo(els, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.07, delay: 0.15, clearProps: 'transform' });
  }

  /* ---------- reveals ---------- */
  const show = (els) => els.forEach((e) => { e.style.opacity = 1; e.style.transform = 'none'; });
  GR.animate = (root = document) => {
    tagify(root);
    const reveals = $$('[data-reveal]', root).filter((e) => !e.dataset.ra);
    reveals.forEach((e) => (e.dataset.ra = 1));
    if (!window.gsap || !window.ScrollTrigger || reduce) { show(reveals); $$('[data-split]', root).forEach((e) => e.classList.add('is-split')); return; }
    reveals.forEach((el) => gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', delay: +(el.dataset.delay || 0), scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
    $$('[data-split]', root).forEach((el) => {
      if (el.dataset.sa || !window.SplitText) return; el.dataset.sa = 1;
      SplitText.create(el, {
        type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'ln',
        onSplit(self) { el.classList.add('is-split'); return gsap.from(self.lines, { yPercent: 108, duration: 1.15, ease: 'power4.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }); },
      });
    });
    $$('[data-words]', root).forEach((el) => {
      if (el.dataset.wa) return; el.dataset.wa = 1;
      const words = [];
      (function wrap(node) {
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach((t) => { if (!t) return; if (/^\s+$/.test(t)) frag.append(t); else { const s = document.createElement('span'); s.textContent = t; s.style.opacity = '.18'; frag.append(s); words.push(s); } });
            n.replaceWith(frag);
          } else if (n.nodeType === 1) wrap(n);
        });
      })(el);
      gsap.to(words, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: 0.6 } });
    });
    $$('[data-speed]', root).forEach((el) => {
      if (el.dataset.pa) return; el.dataset.pa = 1; const s = +el.dataset.speed;
      gsap.fromTo(el, { yPercent: -s }, { yPercent: s, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  };
  GR.revealCards = (els) => {
    els = els.filter((e) => !e.dataset.rc); els.forEach((e) => (e.dataset.rc = 1));
    if (!els.length || !window.gsap || !window.ScrollTrigger || reduce) return;
    gsap.set(els, { opacity: 0, y: 48 });
    ScrollTrigger.batch(els, { start: 'top 94%', once: true, onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.08, overwrite: true, clearProps: 'transform' }) });
  };

  /* ---------- newsletter ---------- */
  function newsletter() {
    const f = $('#nl'); if (!f) return;
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); const m = $('#nlM'), v = $('#nlE').value.trim(), b = $('button', f);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { m.textContent = 'Enter a valid email address'; return; }
      b.classList.add('is-busy');
      try { await api('/api/newsletter', { body: { email: v } }); m.textContent = 'You are on the list.'; $('#nlE').value = ''; }
      catch (er) { m.textContent = er.message; }
      b.classList.remove('is-busy');
    });
  }

  /* ---------- boot ---------- */
  GR.ready = new Promise((resolve) => {
    const go = async () => {
      build(); tagify(); rollify(); btnHover(); drawer(); mobileMenu(); scroll(); transitions(); liveBits(); newsletter();
      if (window.gsap) gsap.registerPlugin(ScrollTrigger, ...(window.SplitText ? [SplitText] : []));
      loader();
      try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]); } catch { /* ok */ }
      GR.me.then((u) => { const a = $('#acctBtn'); if (u && a) { a.setAttribute('aria-label', `Account, ${u.name}`); a.innerHTML = `<span class="acct-i">${esc(u.name.trim()[0].toUpperCase())}</span>`; } });
      resolve();
      await GR.intro;
      intro(); GR.animate();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  });
})();
