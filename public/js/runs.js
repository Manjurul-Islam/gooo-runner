/* Calendar page */
(async () => {
  const { $, $$, esc } = GR; await GR.ready; await GR.me;
  let runs = await GR.runs, f = 'All';
  const reduce = GR.reduce || !window.gsap;

  $('[data-rc]').textContent = `${runs.length} runs · ${new Set(runs.map((r) => r.city)).size} cities`;
  $('[data-rk]').textContent = `${runs.reduce((s, r) => s + r.distanceKm, 0)} km scheduled`;

  const next = runs[0];
  if (next) {
    $('#nextImg').src = next.image;
    $('#nextCity').textContent = next.city;
    $('#nextDate').textContent = GR.fmtDate(next.startsAt, { weekday: 'short', day: 'numeric', month: 'short' });
    $('#nextT').textContent = `${next.city} · ${GR.runName(next)}`;
    $('#nextMeta').textContent = GR.fmtDate(next.startsAt, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    $('#nextDl').innerHTML = [['Start', GR.fmtTime(next.startsAt)], ['Distance', `${next.distanceKm} km`], ['Meeting point', next.startPlace], ['Pace', next.pace]]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
    $('#nextActs').innerHTML = GR.btn('Run details', GR.runHref(next)) + `<a class="btn btn--ghost" href="${GR.ics(next)}" download="gooo-runner-${esc(next.slug)}.ics">${GR.btnInner('Add to calendar')}</a>`;
    const taken = next.capacity - next.spotsLeft;
    $('#capN').textContent = taken; $('#capT').textContent = next.capacity;
    GR.capBar($('#capBar'), taken, next.capacity);
    GR.countdown($('#cd'), next.startsAt);
  }

  const bands = [['All', () => true], ['Up to 5 km', (r) => r.distanceKm <= 5], ['6 to 10 km', (r) => r.distanceKm > 5 && r.distanceKm <= 10], ['Half · 21 km', (r) => r.distanceKm > 10]];
  const chips = $('#rchips'), list = $('#rlist');
  chips.innerHTML = bands.map(([l]) => `<button class="tog" aria-pressed="${l === f}" data-f="${esc(l)}">${esc(l)} <span style="opacity:.5;margin-left:6px">${runs.filter(bands.find((b) => b[0] === l)[1]).length}</span></button>`).join('');
  function draw(anim) {
    const fn = bands.find((b) => b[0] === f)[1], rs = runs.filter(fn);
    list.innerHTML = rs.length ? rs.map((r) => GR.rrow(r, runs.indexOf(r), true)).join('') : '<p class="mono" style="padding:40px 0;color:var(--mute)">No runs in this range yet.</p>';
    if (anim && !reduce) gsap.from($$('.rrow', list), { y: 24, opacity: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out' });
  }
  chips.addEventListener('click', (e) => { const b = e.target.closest('.tog'); if (!b) return; f = b.dataset.f; $$('.tog', chips).forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(true); });
  list.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-join]'); if (!b) return; e.preventDefault();
    const r = await GR.joinRun(+b.dataset.join, b);
    if (r) { runs[runs.findIndex((x) => x.id === r.id)] = r; draw(); }
  });
  draw(false); GR.revealCards($$('.rrow', list));
})();
