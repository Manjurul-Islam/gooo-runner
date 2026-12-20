/* Run detail page */
(async () => {
  const { $, $$, esc, btn } = GR; await GR.ready; await GR.me;
  const hasG = !!(window.gsap && window.ScrollTrigger) && !GR.reduce;
  const slug = new URLSearchParams(location.search).get('slug');
  const runs = await GR.runs;
  let r = runs.find((x) => x.slug === slug);
  if (!r) {
    $('#main').innerHTML = `<section class="nf wrap"><div class="grid"><p class="label tag">Calendar</p><h1 class="d1">Run not found</h1><div class="side"><p>This run is not on the calendar. It may have finished or moved.</p>${btn('Full calendar', '/runs')}</div></div></section>`;
    GR.tagify(); return;
  }
  const idx = runs.indexOf(r);
  GR.seo({
    title: `${r.city} ${r.distanceKm} km run, ${GR.fmtDate(r.startsAt, { day: 'numeric', month: 'short', year: 'numeric' })} · Gooo Runner`,
    desc: `${GR.runName(r)} in ${r.city}: ${r.distanceKm} km from ${r.startPlace}, start ${GR.fmtTime(r.startsAt)}. Free for members. ${r.spotsLeft} bibs left.`,
    path: `/run?slug=${r.slug}`, image: r.image,
    ld: { '@context': 'https://schema.org', '@type': 'SportsEvent', name: `${r.city} · ${r.title}`, startDate: r.startsAt, sport: 'Running',
      eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      image: new URL(r.image, location.origin).href, description: r.blurb, maximumAttendeeCapacity: r.capacity,
      location: { '@type': 'Place', name: r.startPlace, address: { '@type': 'PostalAddress', addressLocality: r.city, addressRegion: 'CA', addressCountry: 'US' } },
      organizer: { '@type': 'SportsOrganization', name: 'Gooo Runner', url: location.origin + '/' },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', url: location.href, availability: r.spotsLeft > 0 ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut' } },
  });
  const s = new Date(r.startsAt);
  const at = (min) => new Date(s.getTime() + min * 6e4).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: GR.TZ });
  const dayShort = GR.fmtDate(r.startsAt, { weekday: 'short', day: '2-digit', month: 'short' });

  /* hero */
  $('#rImg').src = r.image;
  $('#rKick').innerHTML = `<span class="tag__t">Run ${String(idx + 1).padStart(2, '0')} · ${esc(r.city)}</span>`;
  $('#rCity').textContent = r.city;
  $('#rSub').textContent = `${GR.runName(r)}. ${r.distanceKm} km from ${r.startPlace}.`;
  $('#rBar').innerHTML = [['Date', dayShort], ['Start', GR.fmtTime(r.startsAt)], ['Distance', `${r.distanceKm} km`], ['Pace', r.pace], ['Bibs left', `${r.spotsLeft}`]]
    .map(([k, v], i) => `<div class="${i === 3 ? 'hide-m' : ''}${i === 4 ? ' end' : ''}"><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  const line = $('#rCity');
  if (hasG) {
    gsap.set(line, { yPercent: 105 });
    GR.intro.then(() => {
      gsap.fromTo('.rh__bg', { scale: 1.12 }, { scale: 1, duration: 2.4, ease: 'expo.out' });
      gsap.to(line, { yPercent: 0, duration: 1.3, ease: 'power4.out', delay: 0.1 });
    });
    gsap.to('.rh__bg', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.rh', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo('.rh__in', { opacity: 1 }, { opacity: 0, y: -40, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.rh', start: '35% top', end: '80% top', scrub: true } });
  }

  /* overview, figure */
  $('#rBlurb').textContent = r.blurb;
  const imgs = GR.runImgs(r);
  $('#rFig').src = imgs[1]; $('#rFigCap').textContent = `${r.city} · club photo`;

  /* schedule from the start time */
  $('#rSched').innerHTML = [
    [-40, 'Bib pickup', `At ${esc(r.startPlace)}. Your bib number is on your account page.`],
    [-20, 'Warm-up', 'Mobility and a few easy strides together.'],
    [-5, 'Pace groups', `Line up behind your pacer. The main group runs about ${esc(r.pace)}.`],
    [0, 'Start', 'The first wave leaves on the minute. Groups follow in waves, fastest first.'],
    [Math.round(r.distanceKm * 7.5) + 10, 'Breakfast', 'At the finish, for every runner and walker.'],
  ].map(([m, t, d]) => `<li class="${m === 0 ? 'is-start' : ''}" data-reveal><time>${at(m)}</time><div><b>${t}</b><p>${d}</p></div></li>`).join('');

  /* registration panel */
  const panel = () => {
    $('#rDl').innerHTML = [['Date', dayShort], ['Start', GR.fmtTime(r.startsAt)], ['Meeting point', r.startPlace], ['Distance', `${r.distanceKm} km`]]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
    const taken = r.capacity - r.spotsLeft;
    $('#capN').textContent = taken; $('#capT').textContent = r.capacity;
    GR.capBar($('#capBar'), taken, r.capacity);
    $('#rActs').innerHTML = (r.myBib ? `<span class="btn is-off" style="opacity:1">${GR.btnInner(`Your bib #${r.myBib}`, false)}</span>`
      : r.spotsLeft <= 0 ? `<span class="btn is-off">${GR.btnInner('Full', false)}</span>` : btn('Join the run', '', '', `data-join="${r.id}"`))
      + `<a class="btn btn--ghost" href="${GR.ics(r)}" download="gooo-runner-${esc(r.slug)}.ics">${GR.btnInner('Add to calendar')}</a>`;
  };
  panel();
  GR.countdown($('#cd'), r.startsAt);

  /* FAQ */
  const faq = [
    ['Is it free?', 'Yes. Runs are free for members, and membership is free. Create an account, then claim a bib for this run.'],
    ['Can I walk?', 'Yes. Walkers have their own group, run the full route and finish at the same breakfast.'],
    ['What if I am slower than the groups?', 'A sweeper runs at the back of every group and stays with the last runner to the finish.'],
    ['Can I cancel my bib?', 'Bibs cannot be released online yet. If you cannot make it, tell the crew at the next run you attend.'],
  ];
  $('#faq').innerHTML = faq.map(([q, a], i) => `<div class="faq__i"><button class="faq__q" aria-expanded="false" aria-controls="fa${i}" id="fq${i}">${q}<span class="pm">( + )</span></button><div class="faq__a" id="fa${i}" role="region" aria-labelledby="fq${i}"><div><p>${a}</p></div></div></div>`).join('');
  $('#faq').addEventListener('click', (e) => {
    const b = e.target.closest('.faq__q'); if (!b) return;
    const it = b.parentElement, open = !it.classList.contains('open');
    $$('.faq__i', $('#faq')).forEach((x) => { x.classList.remove('open'); $('.faq__q', x).setAttribute('aria-expanded', 'false'); $('.pm', x).textContent = '( + )'; });
    if (open) { it.classList.add('open'); b.setAttribute('aria-expanded', 'true'); $('.pm', b).textContent = '( - )'; }
  });

  /* gear + other runs */
  const products = await GR.products();
  $('#rGear').innerHTML = products.slice(0, 4).map((p) => GR.pcard(p)).join('');
  GR.bindQuick($('#rGear'), products); GR.revealCards($$('#rGear .pcard'));
  $('#rMore').innerHTML = runs.filter((x) => x.id !== r.id).map((x) => GR.rrow(x, runs.indexOf(x))).join('');
  GR.revealCards($$('#rMore .rrow'));

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-join]'); if (!b) return; e.preventDefault();
    const nr = await GR.joinRun(+b.dataset.join, b);
    if (nr) { r = nr; panel(); }
  });
  GR.tagify(); GR.animate();
  if (window.ScrollTrigger) ScrollTrigger.refresh();
})();
