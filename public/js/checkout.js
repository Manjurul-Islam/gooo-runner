/* Checkout */
(async () => {
  const { $, $$, esc, api, money, cart, btn } = GR; await GR.ready; await GR.me;
  const root = $('#coRoot'); let coupon = '', quote = null;
  const gate = () => {
    if (!cart.items.length) { root.innerHTML = `<div class="done"><h2 class="d2">Your bag is empty</h2><p>Nothing to check out yet.</p>${btn('Shop the kit', '/shop')}</div>`; return false; }
    if (!GR.user) { root.innerHTML = `<div class="done"><h2 class="d2">Sign in to continue</h2><p>A free account lets us track your order. It takes under a minute.</p>${btn('Sign in or join', '/account?next=/checkout', 'btn--red')}</div>`; return false; }
    return true;
  };
  async function price() {
    try { quote = await api('/api/cart/price', { body: { items: cart.items, coupon } }); } catch (e) { quote = null; $('#cerr') && ($('#cerr').textContent = e.message); }
    drawSum();
  }
  function drawSum() {
    const s = $('#sum'); if (!s) return;
    const q = quote || { subtotal: cart.subtotal(), discount: 0, shipping: 0, total: cart.subtotal() };
    s.innerHTML = `<h2>Order summary</h2>
      ${cart.items.map((i) => `<div class="line"><img class="line__img" src="${esc(i.image)}" alt="" width="72" height="90"><div><div class="line__t"><span>${esc(i.name)}</span><span class="mono">${money(i.price * i.qty)}</span></div><p class="line__m mono">Size ${esc(i.size)} · Qty ${i.qty}</p></div></div>`).join('')}
      <form class="coupon" id="cf"><label class="sr-only" for="cc">Discount code</label><input class="in" id="cc" placeholder="Discount code" value="${esc(coupon)}" autocomplete="off">${btn('Apply', '', 'btn--ghost', 'type="submit"')}</form>
      <p class="err" id="cerr" role="status">${quote && quote.couponApplied ? '<span style="color:var(--tx-d)">Code applied · 10% off</span>' : ''}</p>
      <div class="sum-row mono"><span>Subtotal</span><span>${money(q.subtotal)}</span></div>
      ${q.discount ? `<div class="sum-row mono"><span>Discount</span><span>−${money(q.discount)}</span></div>` : ''}
      <div class="sum-row mono"><span>Shipping</span><span>${q.shipping ? money(q.shipping) : 'Free'}</span></div>
      <div class="sum-row total"><span>Total</span><span>${money(q.total)}</span></div>`;
    $('#cf').addEventListener('submit', (e) => { e.preventDefault(); coupon = $('#cc').value.trim(); price().then(() => { if (coupon && !(quote && quote.couponApplied)) $('#cerr').textContent = 'That code is not valid'; }); });
  }
  function render() {
    if (!gate()) return;
    const u = GR.user;
    root.innerHTML = `<div class="co">
      <form class="f" id="cof" novalidate>
        <h2>Delivery</h2>
        <div class="fld"><label for="name">Full name</label><input class="in" id="name" name="name" autocomplete="name" value="${esc(u.name)}" required></div>
        <div class="row2"><div class="fld"><label for="phone">Phone</label><input class="in" id="phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required></div>
        <div class="fld"><label for="email">Email</label><input class="in" id="email" value="${esc(u.email)}" disabled></div></div>
        <div class="fld"><label for="address">Address</label><input class="in" id="address" name="address" autocomplete="street-address" required></div>
        <div class="row2"><div class="fld"><label for="city">City</label><input class="in" id="city" name="city" autocomplete="address-level2" required></div>
        <div class="fld"><label for="postcode">Postcode</label><input class="in" id="postcode" name="postcode" autocomplete="postal-code" inputmode="numeric"></div></div>
        <h2>Payment</h2>
        <div class="pay" role="radiogroup" aria-label="Payment method">
          <label><input type="radio" name="payment" value="demo" checked><span><b>Card (demo)</b><small class="mono">No real charge. This is a demo store.</small></span></label>
          <label><input type="radio" name="payment" value="cod"><span><b>Cash on delivery</b><small class="mono">Pay when it arrives</small></span></label>
        </div>
        <p class="err" id="ferr" role="alert"></p>
        ${btn('Place order', '', 'btn--red btn--block', 'type="submit" id="place"')}
      </form>
      <aside class="sum" id="sum" aria-label="Order summary"></aside></div>`;
    drawSum(); price();
    $('#cof').addEventListener('submit', async (e) => {
      e.preventDefault(); const f = e.target, err = $('#ferr'); err.textContent = '';
      $$('.in', f).forEach((i) => i.removeAttribute('aria-invalid'));
      const v = (n) => f.elements[n].value.trim();
      for (const [n, l] of [['name', 'your name'], ['phone', 'a phone number'], ['address', 'an address'], ['city', 'a city']]) if (v(n).length < 2) { f.elements[n].setAttribute('aria-invalid', 'true'); f.elements[n].focus(); err.textContent = `Enter ${l}`; return; }
      const b = $('#place'); b.classList.add('is-busy');
      try {
        const d = await api('/api/orders', { body: { items: cart.items, coupon, payment: f.elements.payment.value, shipping: { name: v('name'), phone: v('phone'), address: v('address'), city: v('city'), postcode: v('postcode') } } });
        cart.clear();
        root.innerHTML = `<div class="done"><p class="label tag">Order confirmed</p><h2 class="d2">Thank you, ${esc(u.name.split(' ')[0])}</h2>
          <p class="lead">Order <b>${esc(d.order.number)}</b> · ${money(d.order.total)}. You can follow it from your account page.</p>
          <div class="btns">${btn('View orders', '/account')}${btn('Keep shopping', '/shop', 'btn--ghost')}</div></div>`;
        GR.lenis ? GR.lenis.scrollTo(0, { immediate: true }) : scrollTo(0, 0);
      } catch (er) { err.textContent = er.message; b.classList.remove('is-busy'); if (er.status === 401) setTimeout(() => (location.href = '/account?next=/checkout'), 1200); }
    });
  }
  render();
})();
