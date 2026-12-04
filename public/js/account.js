/* Account: sign in / create account, then bibs + orders */
(async () => {
  const { $, $$, esc, api, money, btn } = GR; await GR.ready; await GR.me;
  const root = $('#accRoot');
  const next = (() => { const n = new URLSearchParams(location.search).get('next'); return n && /^\/[a-z]/i.test(n) ? n : null; })();

  function authView() {
    root.innerHTML = `<div class="auth">
      <div class="auth__side">
        <h2 class="h3">What an account is for</h2>
        <ul>
          <li><span class="n">01</span><span>Claim a free bib for any run on the calendar</span></li>
          <li><span class="n">02</span><span>Keep your bib numbers in one place</span></li>
          <li><span class="n">03</span><span>Check out and track kit orders</span></li>
        </ul>
      </div>
      <div class="auth__card">
        <div class="tabs" role="tablist" aria-label="Account">
          <button class="tog" role="tab" id="t-in" aria-selected="true" aria-pressed="true" aria-controls="p-in">Sign in</button>
          <button class="tog" role="tab" id="t-up" aria-selected="false" aria-pressed="false" aria-controls="p-up" tabindex="-1">Create account</button>
        </div>
        <form class="f" id="p-in" role="tabpanel" aria-labelledby="t-in" novalidate>
          <div class="fld"><label for="li-e">Email</label><input class="in" id="li-e" type="email" autocomplete="email" required></div>
          <div class="fld"><label for="li-p">Password</label><input class="in" id="li-p" type="password" autocomplete="current-password" required></div>
          <p class="err" role="alert"></p>${btn('Sign in', '', 'btn--block', 'type="submit"')}</form>
        <form class="f" id="p-up" role="tabpanel" aria-labelledby="t-up" hidden novalidate>
          <div class="fld"><label for="su-n">Full name</label><input class="in" id="su-n" autocomplete="name" required></div>
          <div class="fld"><label for="su-e">Email</label><input class="in" id="su-e" type="email" autocomplete="email" required></div>
          <div class="fld"><label for="su-p">Password · 8 characters or more</label><input class="in" id="su-p" type="password" autocomplete="new-password" minlength="8" required></div>
          <p class="err" role="alert"></p>${btn('Create account', '', 'btn--red btn--block', 'type="submit"')}</form>
      </div></div>`;
    const tabs = $$('[role=tab]', root);
    const sel = (b) => tabs.forEach((t) => { const on = t === b; t.setAttribute('aria-selected', on); t.setAttribute('aria-pressed', on); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; });
    tabs.forEach((t) => t.addEventListener('click', () => sel(t)));
    $('.tabs', root).addEventListener('keydown', (e) => { if (/Arrow/.test(e.key)) { const t = tabs[tabs[0].getAttribute('aria-selected') === 'true' ? 1 : 0]; sel(t); t.focus(); } });
    const submit = (form, url, getBody) => form.addEventListener('submit', async (e) => {
      e.preventDefault(); const err = $('.err', form), b = $('button[type=submit]', form); err.textContent = ''; $$('.in', form).forEach((i) => i.removeAttribute('aria-invalid')); b.classList.add('is-busy');
      try { await api(url, { body: getBody() }); location.href = next || '/account'; }
      catch (er) { err.textContent = er.message; const f = er.field && { name: 'su-n', email: 'su-e', password: 'su-p' }[er.field]; if (f && form.id === 'p-up') $('#' + f).setAttribute('aria-invalid', 'true'); b.classList.remove('is-busy'); }
    });
    submit($('#p-in'), '/api/auth/login', () => ({ email: $('#li-e').value, password: $('#li-p').value }));
    submit($('#p-up'), '/api/auth/register', () => ({ name: $('#su-n').value, email: $('#su-e').value, password: $('#su-p').value }));
  }

  async function dash() {
    const first = GR.user.name.split(' ')[0];
    $('#accH').textContent = `Hi, ${first}`;
    $('#accSub').textContent = 'Your bibs and orders.';
    const d = await api('/api/account');
    root.innerHTML = `<div class="acc">
      <div class="acc__p"><p class="label tag" style="color:var(--mute)">Profile</p><p class="h3">${esc(d.user.name)}</p><p class="mono mute">${esc(d.user.email)}</p>${btn('Sign out', '', 'btn--ghost', 'id="out"')}</div>
      <div class="acc__m">
        <section aria-labelledby="mr"><h2 class="h3" id="mr">My bibs</h2>
          ${d.runs.length ? `<div class="rows">${d.runs.map((r) => `<article class="rrow" style="min-height:96px"><a class="rrow__a" href="${GR.runHref(r)}" aria-label="${esc(r.city)}, ${esc(r.title)}"></a>
            <div class="rrow__city" style="grid-column:1/5"><h3 class="h4">${esc(r.city)} · ${esc(GR.runName(r))}</h3></div>
            <div class="rrow__meta mono" style="grid-column:5/10"><span>${GR.fmtDate(r.startsAt, { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })} · ${GR.fmtTime(r.startsAt)}</span><span>${esc(r.startPlace)}</span></div>
            <span class="bib" style="grid-column:10/13;justify-self:end" aria-label="Bib number ${r.myBib}">#${r.myBib}</span></article>`).join('')}</div>`
          : `<div class="done"><p>No bibs yet. Pick a run and claim one.</p>${btn('See the calendar', '/runs', 'btn--red')}</div>`}</section>
        <section aria-labelledby="mo"><h2 class="h3" id="mo">Orders</h2>
          ${d.orders.length ? d.orders.map((o) => `<div class="ord"><div class="ord__h"><b class="mono">${esc(o.number)}</b><span class="chip ${o.status === 'paid' ? 'chip--red' : ''}">${esc(o.status)}</span><span class="mono">${money(o.total)}</span></div><ul class="mono">${o.items.map((i) => `<li>${i.qty} × ${esc(i.name)} · ${esc(i.size)}</li>`).join('')}</ul></div>`).join('')
          : `<div class="done"><p>No orders yet.</p>${btn('Shop the kit', '/shop')}</div>`}</section>
      </div></div>`;
    $('#out').addEventListener('click', async () => { await api('/api/auth/logout', { method: 'POST' }); location.href = '/'; });
  }
  if (GR.user) dash().catch(() => authView()); else authView();
})();
