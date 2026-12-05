/* Shared renderers: product card, run row, joining a run */
(() => {
  const { esc, money, icons: I, btn } = GR;

  /* product card */
  GR.pcard = (p, feat = false) => {
    const one = p.sizes.length === 1, out = !p.inStock;
    const href = `/product?slug=${encodeURIComponent(p.slug)}`;
    return `
    <article class="pcard${feat ? ' pcard--feat' : ''}" data-id="${p.id}">
      <a class="stretch" href="${href}" aria-label="${esc(p.name)}, ${money(p.price)}"></a>
      <div class="pcard__m">
        <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" width="800" height="1000">
        ${p.image2 ? `<img src="${esc(p.image2)}" alt="" loading="lazy" width="800" height="1000">` : ''}
        ${out ? '<span class="chip pcard__tag">Sold out</span>' : p.badge ? `<span class="chip ${p.badge === 'New' ? 'chip--red' : ''} pcard__tag">${esc(p.badge)}</span>` : ''}
        ${out ? '' : one
          ? `<button class="pcard__add" data-quick="${p.id}" aria-label="Add ${esc(p.name)} to bag">${I.plus}<span>Add to bag</span></button>`
          : `<a class="pcard__add" href="${href}" tabindex="-1" aria-hidden="true">${I.plus}<span>Choose size</span></a>`}
      </div>
      <div class="pcard__i"><h3>${esc(p.name)}</h3><span class="price" aria-label="Price ${money(p.price)}">${money(p.price)}</span><p class="mono">${esc(p.category)}${p.sizes.length > 1 ? ` · ${p.sizes.length} sizes` : ''}</p></div>
    </article>`;
  };
  GR.bindQuick = (root, products) => {
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-quick]'); if (!b) return;
      const p = products.find((x) => x.id === +b.dataset.quick); if (!p) return;
      GR.cart.add(p, p.sizes[0], 1); GR.toast(`${p.name} added to bag`);
    });
  };

  /* run thumbnails: the run photo + two club photos, fixed per run */
  const POOL = ['/img/c-feet.webp', '/img/c-laces.webp', '/img/c-legs.webp', '/img/c-stairs.webp', '/img/c-silhouette.webp', '/img/c-road.webp', '/img/c-sunrise.webp', '/img/c-track-top.webp', '/img/card-run.webp'];
  GR.runImgs = (r) => {
    const rest = POOL.filter((s) => s !== r.image);
    const k = (r.id * 3) % rest.length;
    return [r.image, rest[k], rest[(k + 4) % rest.length]];
  };
  GR.runHref = (r) => `/run?slug=${encodeURIComponent(r.slug)}`;
  GR.runName = (r) => r.title.replace(/\s*\d+\s*K(\.M)?$/i, '').trim();

  /* run row (Lama Lama work list) */
  GR.rrow = (r, i, withAct = false) => {
    const day = GR.fmtDate(r.startsAt, { weekday: 'short', day: '2-digit', month: 'short' });
    const act = !withAct ? '' : r.myBib
      ? `<span class="rrow__act mono bibtag">Bib #${r.myBib}</span>`
      : r.spotsLeft <= 0 ? '<span class="rrow__act mono" style="color:var(--mute)">Full</span>'
        : `<div class="rrow__act">${btn('Join', '', 'btn--sm', `data-join="${r.id}"`)}</div>`;
    return `
    <article class="rrow${withAct ? ' rrow--act' : ''}" data-id="${r.id}">
      <a class="rrow__a" href="${GR.runHref(r)}" aria-label="${esc(r.city)}, ${esc(r.title)}, ${day}"></a>
      <div class="rrow__city"><span class="n">${String(i + 1).padStart(2, '0')}</span><h3 class="h3">${esc(r.city)}</h3></div>
      <p class="rrow__tags mono"><span>${r.distanceKm} km</span><i class="sep" aria-hidden="true"></i><span>${day}</span><i class="sep" aria-hidden="true"></i><span>${esc(r.pace)}</span></p>
      <span class="rrow__plus mono">( + )</span>
      <div class="rrow__meta mono"><span>${esc(GR.runName(r))}</span><span>${esc(r.startPlace)} · ${GR.fmtTime(r.startsAt)}</span></div>
      <div class="rrow__media">${GR.runImgs(r).map((s) => `<span class="thumb"><img src="${esc(s)}" alt="" loading="lazy" width="200" height="200"></span>`).join('')}</div>
      ${act}
    </article>`;
  };

  GR.joinRun = async (id, b) => {
    await GR.me;
    if (!GR.user) { GR.toast('Sign in to claim a bib'); setTimeout(() => { location.href = '/account?next=' + encodeURIComponent(location.pathname + location.search); }, 900); return null; }
    b.classList.add('is-busy');
    try {
      const d = await GR.api(`/api/runs/${id}/join`, { method: 'POST' });
      GR.toast(d.already ? `Already registered. Bib #${d.run.myBib}` : `You are in. Bib #${d.run.myBib}`);
      return d.run;
    } catch (e) { GR.toast(e.message, true); b.classList.remove('is-busy'); return null; }
  };

  /* rolling-digit countdown: each digit is a 0-9(+0) column moved by transform, so nothing jumps */
  GR.countdown = (cd, iso) => {
    const units = [['Days', 'd'], ['Hours', 'h'], ['Min', 'm'], ['Sec', 's']];
    const col = () => `<span class="dg"><i>${[...Array(10).keys(), 0].map((n) => `<em>${n}</em>`).join('')}</i></span>`;
    cd.innerHTML = units.map(([l, k]) => `<div><b data-u="${k}" aria-hidden="true">${col()}${col()}</b><span>${l}</span></div>`).join('') + '<p class="sr-only"></p>';
    const sr = cd.querySelector('.sr-only');
    const cols = Object.fromEntries(units.map(([, k]) => [k, [...cd.querySelectorAll(`[data-u="${k}"] .dg i`)]]));
    const put = (k, v) => {
      const s = String(Math.min(99, v)).padStart(2, '0');
      cols[k].forEach((c, i) => {
        const n = +s[i];
        if (c._n === 0 && n === 9) { c.style.transition = 'none'; c.style.transform = 'translateY(-10em)'; void c.offsetHeight; c.style.transition = ''; }
        c._n = n; c.style.transform = `translateY(${-n}em)`;
      });
    };
    let lastMin = -1;
    const tick = () => {
      let ms = Math.max(0, new Date(iso) - Date.now());
      const d = Math.floor(ms / 864e5); ms %= 864e5; const h = Math.floor(ms / 36e5); ms %= 36e5; const m = Math.floor(ms / 6e4); const s = Math.floor((ms % 6e4) / 1e3);
      put('d', d); put('h', h); put('m', m); put('s', s);
      if (m !== lastMin) { lastMin = m; sr.textContent = `${d} days, ${h} hours and ${m} minutes until the start`; }
    };
    tick(); return setInterval(tick, 1000);
  };
  GR.capBar = (bar, taken, cap) => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { bar.style.transform = `scaleX(${taken / cap})`; o.disconnect(); } }, { threshold: 0.5 }).observe(bar);

  /* .ics file so a run can go straight into a calendar */
  GR.ics = (r) => {
    const s = new Date(r.startsAt), e = new Date(s.getTime() + 2 * 36e5);
    const f = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Gooo Runner//EN', 'BEGIN:VEVENT', `UID:${r.slug}@gooorunner`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(s)}`, `DTEND:${f(e)}`,
      `SUMMARY:Gooo Runner · ${r.title}`, `LOCATION:${r.startPlace}, ${r.city}`, `DESCRIPTION:Arrive 40 minutes early to collect your bib.`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
  };
})();
