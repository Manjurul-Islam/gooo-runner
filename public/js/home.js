/* Home page */
(async () => {
  const { $, $$, esc, money, reduce, icons: I } = GR;
  await GR.ready;
  const hasG = !!(window.gsap && window.ScrollTrigger) && !reduce;
  const [runs, products] = await Promise.all([GR.runs, GR.products()]);

  /* ---------- hero: video + intro ---------- */
  const v = $('#heroV'), vt = $('#vtog');
  const setPaused = (p) => { vt.classList.toggle('paused', p); vt.setAttribute('aria-pressed', p); $('span', vt).textContent = p ? 'Play video' : 'Pause video'; };
  if (v) {
    if (reduce) { v.pause(); v.removeAttribute('autoplay'); setPaused(true); }
    v.play && v.play().catch(() => setPaused(true));
    vt.addEventListener('click', () => { if (v.paused) { v.play(); setPaused(false); } else { v.pause(); setPaused(true); } });
    // stop decoding when the hero is off screen
    new IntersectionObserver(([e]) => { if (vt.classList.contains('paused')) return; e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }).observe(v);
  }
  const lines = $$('.hero__h .mask>span');
  if (hasG) {
    lines.forEach((l) => (l.style.translate = 'none')); gsap.set(lines, { y: 0, yPercent: 110 });
    GR.intro.then(() => gsap.timeline({ defaults: { ease: 'power4.out' } })
      .fromTo('.hero__bg', { scale: 1.12 }, { scale: 1, duration: 2.4, ease: 'expo.out' }, 0)
      .to(lines, { yPercent: 0, duration: 1.3, stagger: 0.1 }, 0.1));
    gsap.to('.hero__bg', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo('.hero__in', { opacity: 1 }, { opacity: 0, y: -40, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: '30% top', end: '75% top', scrub: true } });
  } else lines.forEach((l) => (l.style.translate = 'none'));

  /* ---------- next run panel + snapshot ---------- */
  const next = runs[0];
  if (next) {
    $('[data-np-date]').textContent = GR.dotDate(next.startsAt);
    $('[data-np-title]').textContent = GR.runName(next);
    $('[data-np-meta]').textContent = `${next.city} · ${next.distanceKm} km · ${GR.fmtTime(next.startsAt)}`;
    $('[data-np-img]').src = next.image;
    $('#npanel').href = GR.runHref(next);

    $('[data-s-place]').textContent = `${next.city} · ${next.startPlace}`;
    $('[data-s-date]').textContent = GR.fmtDate(next.startsAt, { weekday: 'long', day: 'numeric', month: 'long' });
    $('[data-s-time]').textContent = GR.fmtTime(next.startsAt);
    $('[data-s-dist]').textContent = `${next.distanceKm} km`;
    $('[data-s-pace]').textContent = next.pace;
    $('[data-s-left]').textContent = `${next.spotsLeft} of ${next.capacity}`;
    $('[data-s-link]').href = GR.runHref(next);
    const daysEl = $('[data-s-days]'), days = GR.daysTo(next.startsAt);
    daysEl.textContent = String(days).padStart(2, '0');
    if (hasG) {
      const o = { v: 0 };
      gsap.to(o, { v: days, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: daysEl, start: 'top 90%', once: true }, onUpdate: () => (daysEl.textContent = String(Math.round(o.v)).padStart(2, '0')) });
    }
  }

  /* ---------- facts derived from the calendar ---------- */
  if (runs.length) {
    const km = runs.map((r) => r.distanceKm), t = runs.map((r) => GR.fmtTime(r.startsAt)).sort();
    $('[data-dist]').textContent = `${Math.min(...km)} to ${Math.max(...km)} km`;
    $('[data-starts]').textContent = `${t[0]} to ${t[t.length - 1]}`;
    $('[data-runs-count]').textContent = `${new Set(runs.map((r) => r.city)).size} cities · ${runs.length} runs`;
  }

  /* ---------- run rows ---------- */
  const rows = $('#homeRows');
  rows.innerHTML = runs.length ? runs.map((r, i) => GR.rrow(r, i)).join('') : '<p class="mono" style="padding:40px 0;color:var(--mute)">The calendar could not load. Try again in a moment.</p>';
  GR.revealCards($$('.rrow', rows));

  /* ---------- floating field (Wolverine) ---------- */
  const field = $('#field'), imgsBox = $('#fieldImgs');
  const SRC = ['c-feet', 'p-pace-racer', 'c-road', 'p-drift-hoodie', 'c-sunrise', 'p-trail-olive', 'c-stairs', 'card-run', 'p-sun-cap', 'c-legs', 'p-tempo-grey', 'c-silhouette', 'p-heat-tee', 'c-track-top', 'c-laces', 'p-night-shadow'];
  // [left %, top %, width vw, depth]
  const POS = [[4, 8, 9, 1.2], [70, 4, 7, .8], [44, 14, 6, 1.5], [86, 22, 8, 1], [20, 30, 7, .9], [58, 36, 10, 1.3], [2, 50, 6, .7], [80, 56, 6.5, 1.4],
    [34, 60, 8, 1], [64, 70, 7, .8], [10, 78, 10, 1.2], [90, 82, 7, 1], [48, 90, 6, 1.4], [24, 98, 8, .9], [72, 104, 9, 1.1], [2, 110, 7, 1.3]];
  imgsBox.innerHTML = SRC.map((s, i) => {
    const [l, t, w] = POS[i];
    const ratio = s.startsWith('p-') ? 1.25 : (i % 3 === 0 ? .72 : 1.18);
    return `<figure class="field__img" style="left:${l}%;top:${t}%;width:calc(var(--fw) * ${w});aspect-ratio:1/${ratio}"><img src="/img/${s}.webp" alt="" loading="lazy"></figure>`;
  }).join('');
  if (hasG) {
    $$('.field__img', imgsBox).forEach((el, i) => {
      const d = POS[i][3];
      gsap.fromTo(el, { y: () => innerHeight * 0.55 * d }, { y: () => -innerHeight * 0.95 * d, ease: 'none', scrollTrigger: { trigger: field, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
      gsap.from(el, { opacity: 0, scale: 0.85, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 98%', once: true } });
    });
    if (matchMedia('(hover:none)').matches) {
      field.classList.add('field--mask');
      const head = $('.field__h', field);
      const figs = $$('.field__img', imgsBox).map((f) => {
        const ink = document.createElement('p'); ink.className = 'field__h field__ink'; ink.setAttribute('aria-hidden', 'true');
        ink.innerHTML = head.innerHTML; f.appendChild(ink); return [f, ink];
      });
      let live = false;
      const sync = () => {
        if (!live) return;
        const h = head.getBoundingClientRect();
        figs.forEach(([f, ink]) => {
          const r = f.getBoundingClientRect();
          if (r.bottom < h.top || r.top > h.bottom || r.right < h.left || r.left > h.right) { ink.style.visibility = 'hidden'; return; }
          ink.style.visibility = ''; ink.style.width = h.width + 'px';
          ink.style.transform = `translate3d(${h.left - r.left}px,${h.top - r.top}px,0)`;
          const src = $$('span', head), dst = $$('span', ink);   // copy the reveal state of each line
          src.forEach((s, i) => { dst[i].style.transform = s.style.transform; dst[i].style.opacity = s.style.opacity; });
        });
      };
      ScrollTrigger.create({ trigger: field, start: 'top bottom', end: 'bottom top', onToggle: (st) => { live = st.isActive; sync(); } });
      gsap.ticker.add(sync);
    }
    gsap.from('.field__t .field__h span', { yPercent: 40, opacity: 0, duration: 1.2, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: field, start: 'top 55%', once: true } });
    gsap.from('.field__p', { y: 24, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: field, start: 'top 40%', once: true } });
  }

  /* ---------- run day: the stage nearest the middle of the screen drives photo, counter and axis ---------- */
  {
    const stages = $$('.rday__s'), imgs = $$('.rday__media img'), ticks = $$('.rday__ticks li'), fill = $('#rdFill'), num = $('#rdN');
    let cur = 0;
    const set = (i) => {
      if (i === cur) return; cur = i;
      stages.forEach((s, k) => s.classList.toggle('is-on', k === i));
      imgs.forEach((m, k) => m.classList.toggle('is-on', k === i));
      ticks.forEach((t, k) => t.classList.toggle('is-on', k <= i));
      num.textContent = String(i + 1).padStart(2, '0');
    };
    if (hasG) {
      stages.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 55%', end: 'bottom 55%', onToggle: (st) => st.isActive && set(i) }));
      const stick = $('.rday__stick');
      ScrollTrigger.create({ trigger: '.rday__r', start: 'top 55%', invalidateOnRefresh: true, scrub: 0.5,
        end: () => `bottom ${parseFloat(getComputedStyle(stick).top) + stick.offsetHeight}px`,   // full exactly when the sticky column lands on the last line
        onUpdate: (st) => (fill.style.transform = `scaleX(${st.progress.toFixed(4)})`) });
    } else { fill.style.transform = 'scaleX(1)'; }
    /* real times from the next run */
    GR.runs.then((runs) => {
      const n = runs[0]; if (!n) return;
      const s = new Date(n.startsAt), t = (m) => new Date(s.getTime() + m * 6e4).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: GR.TZ });
      const fin = Math.round(n.distanceKm * 7) ;
      $$('[data-rd-range]').forEach((e) => (e.textContent = `${t(-40)} – ${t(0)}`));
      $$('[data-rd-fin]').forEach((e) => (e.textContent = `From ${t(fin)}`));
      const a = $('[data-rd-t="-40"]'); if (a) a.textContent = `Start ${t(0)}`;
      const f = $('[data-rd-t="fin"]'); if (f) f.textContent = `Finish ${t(fin)}`;
    });
  }

  /* ---------- kit ---------- */
  if (products.length) {
    const feat = products[0];
    $('#kitFeat').innerHTML = GR.pcard(feat, true);
    const row = products.filter((p) => p.id !== feat.id).slice(0, 4);
    $('#kitRow').innerHTML = row.map((p) => GR.pcard(p)).join('');
    GR.bindQuick($('#kitFeat'), products); GR.bindQuick($('#kitRow'), products);
    GR.revealCards($$('#kitRow .pcard'));
  }
  // category carousel
  const CATS = [['Shoes', 'Shop shoes'], ['Apparel', 'Shop apparel'], ['Accessories', 'Shop accessories']];
  const catImgs = $$('.cat__imgs img'), word = $('#catW'), cb = $('#catBtn');
  $('#catPrev').innerHTML = I.left; $('#catNext').innerHTML = I.right;
  let ci = 0, busy = false;
  const chars = (t) => [...t].map((c) => `<i class="ch">${c === ' ' ? '&nbsp;' : c}</i>`).join('');
  if (hasG) {
    $('#cat').classList.add('cat--g');
    word.innerHTML = chars(word.textContent);
    catImgs.forEach((im, k) => gsap.set(im, { autoAlpha: k === 0 ? 1 : 0, zIndex: k === 0 ? 1 : 0 }));
  }
  /* direction-aware change: the new photo wipes in from the side of the arrow pressed while the old one
     drifts the other way; letters leave and arrive in the same direction, staggered */
  const setCat = (n, dir = n > ci ? 1 : -1) => {
    if (busy) return; busy = true;
    const prev = ci; ci = (n + CATS.length) % CATS.length;
    $('#catN').textContent = `0${ci + 1} / 0${CATS.length}`;
    cb.href = `/shop?cat=${CATS[ci][0]}`; cb.innerHTML = GR.btnInner(CATS[ci][1]);
    if (!hasG) { catImgs.forEach((im, k) => im.classList.toggle('on', k === ci)); word.textContent = CATS[ci][0]; busy = false; return; }
    const oldI = catImgs[prev], newI = catImgs[ci];
    const from = dir > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)';
    gsap.set(newI, { zIndex: 2, autoAlpha: 1, clipPath: from, xPercent: 14 * dir, scale: 1.12 });
    gsap.set(oldI, { zIndex: 1 });
    const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' }, onComplete: () => {
      gsap.set(oldI, { autoAlpha: 0, zIndex: 0, xPercent: 0 }); gsap.set(newI, { zIndex: 1, clearProps: 'clipPath' }); busy = false;
    } });
    tl.to(newI, { clipPath: 'inset(0% 0% 0% 0%)', xPercent: 0, duration: 1.2 }, 0)
      .to(newI, { scale: 1, duration: 1.6, ease: 'expo.out' }, 0.2)
      .to(oldI, { xPercent: -10 * dir, duration: 1.2 }, 0)
      .to($$('.ch', word), { yPercent: -110 * dir, duration: 0.5, ease: 'power3.in', stagger: dir < 0 ? { each: 0.025, from: 'end' } : 0.025 }, 0)
      .add(() => {
        word.innerHTML = chars(CATS[ci][0]);
        gsap.fromTo($$('.ch', word), { yPercent: 110 * dir }, { yPercent: 0, duration: 0.8, ease: 'power4.out', stagger: dir < 0 ? { each: 0.03, from: 'end' } : 0.03 });
      }, 0.6);
  };
  $('#catPrev').addEventListener('click', () => setCat(ci - 1, -1));
  $('#catNext').addEventListener('click', () => setCat(ci + 1, 1));
  $('#cat').addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') setCat(ci + 1, 1); if (e.key === 'ArrowLeft') setCat(ci - 1, -1); });

  if (window.ScrollTrigger) { ScrollTrigger.refresh(); addEventListener('load', () => ScrollTrigger.refresh()); }
})();
