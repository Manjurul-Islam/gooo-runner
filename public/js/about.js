/* About: one photo with parallax */
(async () => {
  const { $, $$ } = GR; await GR.ready;
  const hasG = !!(window.gsap && window.ScrollTrigger) && !GR.reduce;
  const runs = await GR.runs;
  const seen = new Set(), firsts = runs.filter((r) => (seen.has(r.city) ? false : seen.add(r.city)));
  $$('[data-ac]').forEach((e) => (e.textContent = `${firsts.length} cities`));
  $('#aRows').innerHTML = firsts.map((r) => GR.rrow(r, runs.indexOf(r))).join('');
  GR.revealCards($$('#aRows .rrow'));
  if (!hasG) { $('#phFrame').style.clipPath = 'none'; return; }

  const mx = () => getComputedStyle(document.documentElement).getPropertyValue('--mx').trim() || '40px';
  /* frame widens from the page margins to full bleed as it scrolls into view */
  gsap.fromTo('#phFrame', { clipPath: () => `inset(0px ${mx()} 0px ${mx()})` }, {
    clipPath: 'inset(0px 0px 0px 0px)', ease: 'none',
    scrollTrigger: { trigger: '#ph', start: 'top 85%', end: 'top 10%', scrub: true, invalidateOnRefresh: true },
  });
  /* the image moves slower than the page and settles from a slight zoom */
  gsap.fromTo('#phImg', { yPercent: -10, scale: 1.12 }, {
    yPercent: 10, scale: 1, ease: 'none',
    scrollTrigger: { trigger: '#ph', start: 'top bottom', end: 'bottom top', scrub: true },
  });
  ScrollTrigger.refresh();
})();
