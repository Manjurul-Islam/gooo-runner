/* Shop */
(async () => {
  const { $, $$, esc } = GR; await GR.ready;
  const products = await GR.products();
  const grid = $('#grid'), chips = $('#chips'), sort = $('#sort');
  if (!products.length) { grid.innerHTML = '<p class="mono" style="color:var(--mute)">Products could not load. Try again in a moment.</p>'; return; }
  const cats = ['All', ...new Set(products.map((p) => p.category))];
  let cat = new URLSearchParams(location.search).get('cat') || 'All'; if (!cats.includes(cat)) cat = 'All';
  chips.innerHTML = cats.map((c) => `<button class="tog" aria-pressed="${c === cat}" data-c="${esc(c)}">${esc(c)} <span style="opacity:.5;margin-left:6px">${c === 'All' ? products.length : products.filter((p) => p.category === c).length}</span></button>`).join('');
  GR.bindQuick(grid, products);
  let first = true;
  function draw() {
    let list = products.filter((p) => cat === 'All' || p.category === cat);
    if (sort.value === 'lo') list.sort((a, b) => a.price - b.price); else if (sort.value === 'hi') list.sort((a, b) => b.price - a.price); else list.sort((a, b) => a.id - b.id);
    $('#count').textContent = `${list.length} product${list.length === 1 ? '' : 's'}`;
    const apply = () => {
      grid.innerHTML = list.map((p) => GR.pcard(p)).join('');
      if (first) GR.revealCards($$('.pcard', grid));
      else $$('.pcard', grid).forEach((c, i) => { c.classList.add('out'); setTimeout(() => c.classList.remove('out'), 30 + i * 45); });
      first = false;
    };
    if (first) apply(); else { $$('.pcard', grid).forEach((c) => c.classList.add('out')); setTimeout(apply, 320); }
  }
  chips.addEventListener('click', (e) => { const b = e.target.closest('.tog'); if (!b) return; cat = b.dataset.c; $$('.tog', chips).forEach((x) => x.setAttribute('aria-pressed', x === b)); history.replaceState(null, '', cat === 'All' ? '/shop' : '/shop?cat=' + cat); draw(); });
  sort.addEventListener('change', draw);
  draw();
})();
