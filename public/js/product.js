/* Product detail */
(async () => {
  const { $, $$, esc, api, money, btn } = GR; await GR.ready;
  const slug = new URLSearchParams(location.search).get('slug');
  const root = $('#pdp');
  let data;
  try { data = await api('/api/products/' + encodeURIComponent(slug || '')); }
  catch { root.innerHTML = `<div class="done" style="grid-column:1/-1;padding:80px 0"><h1 class="d2">Not found</h1><p>We could not find that product.</p>${btn('Back to shop', '/shop')}</div>`; return; }
  const p = data.product;
  GR.seo({
    title: `${p.name} · ${p.category} · Gooo Runner shop`, desc: `${p.blurb} ${money(p.price)}. Sizes ${p.sizes.join(', ')}. Free shipping over $75.`,
    path: `/product?slug=${p.slug}`, image: p.image,
    ld: { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.description || p.blurb, category: p.category,
      image: [p.image, p.image2].filter(Boolean).map((u) => new URL(u, location.origin).href), sku: p.slug, brand: { '@type': 'Brand', name: 'Gooo Runner' },
      offers: { '@type': 'Offer', price: (p.price / 100).toFixed(2), priceCurrency: 'USD', url: location.href, itemCondition: 'https://schema.org/NewCondition',
        availability: p.inStock === false ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock' } },
  });
  let size = p.sizes.length === 1 ? p.sizes[0] : null, qty = 1;
  const imgs = [p.image, p.image2].filter(Boolean);
  root.innerHTML = `
    <div class="pdp__g">${imgs.map((s, i) => `<figure><img src="${esc(s)}" alt="${esc(p.name)}${i ? ', detail' : ''}" width="1000" height="1250" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></figure>`).join('')}</div>
    <div class="pdp__i">
      <nav class="crumbs mono" aria-label="Breadcrumb"><a href="/shop">Shop</a><span>/</span><a href="/shop?cat=${encodeURIComponent(p.category)}">${esc(p.category)}</a></nav>
      <div style="display:grid;gap:20px">
        ${p.badge ? `<span class="chip ${p.badge === 'New' ? 'chip--red' : ''}" style="justify-self:start">${esc(p.badge)}</span>` : ''}
        <h1>${esc(p.name)}</h1>
        <p class="pdp__price">${money(p.price)}<small>USD</small></p>
      </div>
      <p class="pdp__d">${esc(p.description)}</p>
      <div id="sizes"><p class="label" style="margin-bottom:12px;color:var(--mute)">Size <span id="sizeErr" class="err" role="alert" style="display:inline"></span></p>
        <div class="sizes" role="radiogroup" aria-label="Size">${p.sizes.map((s) => `<button class="size" role="radio" aria-checked="${s === size}" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>
      <div class="pdp__buy">
        <div class="qty" role="group" aria-label="Quantity"><button data-d="-1" aria-label="Decrease">−</button><output id="q">1</output><button data-d="1" aria-label="Increase">+</button></div>
        ${btn(p.inStock ? 'Add to bag' : 'Sold out', '', 'btn--red', `id="add" ${p.inStock ? '' : 'disabled'}`)}
      </div>
      ${p.stock <= 8 && p.inStock ? `<p class="mono" style="color:#c23a3d">Only ${p.stock} left</p>` : ''}
      <dl class="specs mono">${p.specs.map((s) => `<div><dt>${esc(s.k)}</dt><dd>${esc(s.v)}</dd></div>`).join('')}</dl>
      <ul class="perks small"><li>Free shipping over ${money(GR.FREE_OVER)}</li><li>30-day returns</li><li>Code GOOO10 takes 10% off at checkout</li></ul>
    </div>`;
  const sz = $('#sizes');
  sz.addEventListener('click', (e) => { const b = e.target.closest('.size'); if (!b) return; size = b.dataset.s; $$('.size', sz).forEach((x) => x.setAttribute('aria-checked', x === b)); $('#sizeErr').textContent = ''; });
  sz.addEventListener('keydown', (e) => { if (!/Arrow/.test(e.key)) return; const bs = $$('.size', sz); let i = bs.indexOf(document.activeElement); if (i < 0) return; i = (i + (/Right|Down/.test(e.key) ? 1 : -1) + bs.length) % bs.length; bs[i].focus(); bs[i].click(); e.preventDefault(); });
  $('.qty', root).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; qty = Math.min(10, Math.max(1, qty + +b.dataset.d)); $('#q').textContent = qty; });
  $('#add').addEventListener('click', () => {
    if (!size) { $('#sizeErr').textContent = '· Choose a size'; $$('.size', sz).forEach((s) => { s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); }); return; }
    GR.cart.add(p, size, qty); GR.toast(`${p.name} added to bag`); setTimeout(GR.openBag, 350);
  });
  if (window.gsap && !GR.reduce) {
    gsap.from('.pdp__g figure', { y: 40, opacity: 0, duration: 1.1, stagger: 0.1, ease: 'power3.out' });
    gsap.from('.pdp__i > *', { y: 24, opacity: 0, duration: 1, stagger: 0.06, ease: 'power3.out', delay: 0.15 });
  }
  if (data.related.length) { $('#relS').hidden = false; $('#rel').innerHTML = data.related.slice(0, 4).map((x) => GR.pcard(x)).join(''); GR.bindQuick($('#rel'), data.related); GR.rollify($('#relS')); GR.revealCards($$('#rel .pcard')); }
  if (window.ScrollTrigger) ScrollTrigger.refresh();
})();
