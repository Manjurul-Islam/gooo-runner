'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { db, tx } = require('./db');

const PORT = Number(process.env.PORT || 8866);
const PUB = path.join(__dirname, '..', 'public');
const SESSION_DAYS = 30;
const COOKIE = 'gooo_sid';

/* ---------------- helpers ---------------- */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.txt': 'text/plain; charset=utf-8',
};
const send = (res, code, body, headers = {}) => {
  const isObj = typeof body === 'object' && !Buffer.isBuffer(body);
  res.writeHead(code, {
    'Content-Type': isObj ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store', ...headers,
  });
  // photos are served as WebP (JPEG originals kept as files); rewrite paths stored in the database
  res.end(isObj ? JSON.stringify(body).replace(/(\/img\/[\w-]+)\.jpg/g, '$1.webp') : body);
};
const fail = (res, code, message, extra = {}) => send(res, code, { error: message, ...extra });
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const emailOk = (e) => typeof e === 'string' && e.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const clean = (s, max = 120) => (typeof s === 'string' ? s.trim().replace(/[\u0000-\u001f<>]/g, '').slice(0, max) : '');

function readBody(req, limit = 100_000) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(Object.assign(new Error('too large'), { code: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(Object.assign(new Error('bad json'), { code: 400 })); }
    });
    req.on('error', reject);
  });
}

function parseCookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach((p) => { const i = p.indexOf('='); if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); });
  return out;
}

/* ---------------- auth ---------------- */
function hashPassword(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return { salt, hash: crypto.scryptSync(pw, salt, 64).toString('hex') };
}
function verifyPassword(pw, salt, hash) {
  const a = Buffer.from(crypto.scryptSync(pw, salt, 64).toString('hex'));
  const b = Buffer.from(hash);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function startSession(res, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const exp = Date.now() + SESSION_DAYS * 864e5;
  db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').run(sha(token), userId, exp);
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${secure}`;
}
function currentUser(req) {
  const t = parseCookies(req)[COOKIE];
  if (!t) return null;
  const row = db.prepare(`SELECT u.id,u.name,u.email,s.expires_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=?`).get(sha(t));
  if (!row) return null;
  if (row.expires_at < Date.now()) { db.prepare('DELETE FROM sessions WHERE token_hash=?').run(sha(t)); return null; }
  return { id: row.id, name: row.name, email: row.email };
}

const hits = new Map(); // naive rate limiter
function limited(key, max, windowMs) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(key, arr);
  return arr.length > max;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some((t) => now - t < 3600e3)) hits.delete(k); db.prepare('DELETE FROM sessions WHERE expires_at<?').run(now); }, 600e3).unref();

/* ---------------- serializers ---------------- */
const product = (r) => ({
  id: r.id, slug: r.slug, name: r.name, category: r.category, price: r.price_cents, blurb: r.blurb, description: r.description,
  image: r.image, image2: r.image2, sizes: JSON.parse(r.sizes), badge: r.badge, inStock: r.stock > 0, stock: r.stock, specs: JSON.parse(r.specs),
});
const BASE = [0.71, 0.58, 0.83, 0.49, 0.37];
function run(r, userId) {
  const real = db.prepare('SELECT COUNT(*) c FROM registrations WHERE run_id=?').get(r.id).c;
  const taken = Math.min(r.capacity, Math.floor(r.capacity * (BASE[(r.id - 1) % BASE.length])) + real);
  const mine = userId ? db.prepare('SELECT bib FROM registrations WHERE run_id=? AND user_id=?').get(r.id, userId) : null;
  return {
    id: r.id, slug: r.slug, city: r.city, title: r.title, startsAt: r.starts_at, distanceKm: r.distance_km, startPlace: r.start_place,
    pace: r.pace, capacity: r.capacity, taken, spotsLeft: r.capacity - taken, image: r.image, blurb: r.blurb, myBib: mine ? mine.bib : null,
  };
}

/* ---------------- API ---------------- */
const SHIP_FREE_OVER = 7500, SHIP_FLAT = 600;
const COUPONS = { GOOO10: 0.10 };

const routes = [];
const route = (method, pattern, handler) => routes.push({ method, re: new RegExp('^' + pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), handler });

route('GET', '/api/me', (ctx) => send(ctx.res, 200, { user: ctx.user }));

route('POST', '/api/auth/register', async (ctx) => {
  const { name, email, password } = ctx.body;
  if (limited('reg:' + ctx.ip, 8, 3600e3)) return fail(ctx.res, 429, 'Too many attempts. Try again later.');
  const n = clean(name, 60), e = clean(email).toLowerCase();
  if (n.length < 2) return fail(ctx.res, 422, 'Please enter your name.', { field: 'name' });
  if (!emailOk(e)) return fail(ctx.res, 422, 'Enter a valid email address.', { field: 'email' });
  if (typeof password !== 'string' || password.length < 8 || password.length > 100) return fail(ctx.res, 422, 'Password must be at least 8 characters.', { field: 'password' });
  if (db.prepare('SELECT 1 FROM users WHERE email=?').get(e)) return fail(ctx.res, 409, 'An account with this email already exists.', { field: 'email' });
  const { salt, hash } = hashPassword(password);
  const id = Number(db.prepare('INSERT INTO users(name,email,pw_hash,pw_salt) VALUES(?,?,?,?)').run(n, e, hash, salt).lastInsertRowid);
  send(ctx.res, 201, { user: { id, name: n, email: e } }, { 'Set-Cookie': startSession(ctx.res, id) });
});

route('POST', '/api/auth/login', async (ctx) => {
  const e = clean(ctx.body.email).toLowerCase(), pw = ctx.body.password;
  if (limited('login:' + ctx.ip, 15, 600e3) || limited('login:' + e, 8, 600e3)) return fail(ctx.res, 429, 'Too many attempts. Wait a few minutes.');
  const u = typeof pw === 'string' && e ? db.prepare('SELECT * FROM users WHERE email=?').get(e) : null;
  // always run scrypt so response time doesn't reveal whether the email exists
  const ok = u ? verifyPassword(pw, u.pw_salt, u.pw_hash) : (hashPassword(String(pw || ''), '00'.repeat(16)), false);
  if (!ok) return fail(ctx.res, 401, 'Email or password is incorrect.');
  send(ctx.res, 200, { user: { id: u.id, name: u.name, email: u.email } }, { 'Set-Cookie': startSession(ctx.res, u.id) });
});

route('POST', '/api/auth/logout', (ctx) => {
  const t = parseCookies(ctx.req)[COOKIE];
  if (t) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(sha(t));
  send(ctx.res, 200, { ok: true }, { 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0` });
});

route('GET', '/api/products', (ctx) => {
  const rows = db.prepare('SELECT * FROM products ORDER BY id').all().map(product);
  send(ctx.res, 200, { products: rows });
});
route('GET', '/api/products/:slug', (ctx) => {
  const r = db.prepare('SELECT * FROM products WHERE slug=?').get(ctx.params.slug);
  if (!r) return fail(ctx.res, 404, 'Product not found.');
  const related = db.prepare('SELECT * FROM products WHERE slug<>? AND category=? ORDER BY id LIMIT 3').all(r.slug, r.category).map(product);
  send(ctx.res, 200, { product: product(r), related });
});

route('GET', '/api/runs', (ctx) => {
  const rows = db.prepare('SELECT * FROM runs ORDER BY starts_at').all().map((r) => run(r, ctx.user && ctx.user.id));
  send(ctx.res, 200, { runs: rows });
});
route('POST', '/api/runs/:id/join', (ctx) => {
  if (!ctx.user) return fail(ctx.res, 401, 'Sign in to join a run.');
  const r = db.prepare('SELECT * FROM runs WHERE id=?').get(Number(ctx.params.id));
  if (!r) return fail(ctx.res, 404, 'Run not found.');
  const data = tx(() => {
    const cur = run(r, ctx.user.id);
    if (cur.myBib) return { already: true, run: cur };
    if (cur.spotsLeft <= 0) return { full: true };
    const bib = 1000 + cur.taken + 1;
    db.prepare('INSERT INTO registrations(user_id,run_id,bib) VALUES(?,?,?)').run(ctx.user.id, r.id, bib);
    return { run: run(r, ctx.user.id) };
  });
  if (data.full) return fail(ctx.res, 409, 'This run is full.');
  send(ctx.res, data.already ? 200 : 201, data);
});

route('POST', '/api/newsletter', (ctx) => {
  const e = clean(ctx.body.email).toLowerCase();
  if (limited('nl:' + ctx.ip, 10, 3600e3)) return fail(ctx.res, 429, 'Too many attempts.');
  if (!emailOk(e)) return fail(ctx.res, 422, 'Enter a valid email address.');
  db.prepare('INSERT OR IGNORE INTO newsletter(email) VALUES(?)').run(e);
  send(ctx.res, 201, { ok: true });
});

function priceCart(items, coupon) {
  if (!Array.isArray(items) || !items.length || items.length > 30) throw Object.assign(new Error('Your bag is empty.'), { code: 422 });
  const lines = [];
  for (const it of items) {
    const qty = Number(it.qty), pid = Number(it.productId);
    if (!Number.isInteger(qty) || qty < 1 || qty > 10 || !Number.isInteger(pid)) throw Object.assign(new Error('Invalid cart item.'), { code: 422 });
    const p = db.prepare('SELECT * FROM products WHERE id=?').get(pid);
    if (!p) throw Object.assign(new Error('An item is no longer available.'), { code: 422 });
    const sizes = JSON.parse(p.sizes);
    const size = sizes.includes(it.size) ? it.size : null;
    if (!size) throw Object.assign(new Error(`Pick a valid size for ${p.name}.`), { code: 422 });
    lines.push({ p, size, qty });
  }
  const subtotal = lines.reduce((s, l) => s + l.p.price_cents * l.qty, 0);
  const rate = COUPONS[String(coupon || '').trim().toUpperCase()] || 0;
  const discount = Math.round(subtotal * rate);
  const shipping = subtotal - discount >= SHIP_FREE_OVER ? 0 : SHIP_FLAT;
  return { lines, subtotal, discount, shipping, total: subtotal - discount + shipping, couponApplied: rate > 0 };
}

route('POST', '/api/cart/price', (ctx) => {
  try {
    const c = priceCart(ctx.body.items, ctx.body.coupon);
    send(ctx.res, 200, { subtotal: c.subtotal, discount: c.discount, shipping: c.shipping, total: c.total, couponApplied: c.couponApplied, freeShippingOver: SHIP_FREE_OVER });
  } catch (e) { fail(ctx.res, e.code || 500, e.message); }
});

route('POST', '/api/orders', (ctx) => {
  if (!ctx.user) return fail(ctx.res, 401, 'Sign in to place an order.');
  const s = ctx.body.shipping || {};
  const ship = { name: clean(s.name, 80), phone: clean(s.phone, 30), address: clean(s.address, 160), city: clean(s.city, 60), postcode: clean(s.postcode, 16) };
  for (const [k, label] of [['name', 'full name'], ['phone', 'phone number'], ['address', 'address'], ['city', 'city']])
    if (ship[k].length < 2) return fail(ctx.res, 422, `Please enter your ${label}.`, { field: k });
  const payment = ctx.body.payment === 'cod' ? 'cod' : 'demo';
  try {
    const order = tx(() => {
      const c = priceCart(ctx.body.items, ctx.body.coupon);
      for (const l of c.lines) if (l.p.stock < l.qty) throw Object.assign(new Error(`${l.p.name} is low on stock (${l.p.stock} left).`), { code: 409 });
      const number = 'GR-' + crypto.randomBytes(3).toString('hex').toUpperCase();
      const oid = Number(db.prepare(`INSERT INTO orders(number,user_id,email,status,payment,subtotal_cents,discount_cents,shipping_cents,total_cents,shipping)
        VALUES(?,?,?,?,?,?,?,?,?,?)`).run(number, ctx.user.id, ctx.user.email, payment === 'cod' ? 'confirmed' : 'paid', payment, c.subtotal, c.discount, c.shipping, c.total, JSON.stringify(ship)).lastInsertRowid);
      const ins = db.prepare('INSERT INTO order_items(order_id,product_id,name,size,qty,price_cents) VALUES(?,?,?,?,?,?)');
      for (const l of c.lines) {
        ins.run(oid, l.p.id, l.p.name, l.size, l.qty, l.p.price_cents);
        db.prepare('UPDATE products SET stock=stock-? WHERE id=?').run(l.qty, l.p.id);
      }
      return { number, total: c.total, subtotal: c.subtotal, discount: c.discount, shipping: c.shipping };
    });
    send(ctx.res, 201, { order });
  } catch (e) { fail(ctx.res, e.code || 500, e.message); }
});

route('GET', '/api/account', (ctx) => {
  if (!ctx.user) return fail(ctx.res, 401, 'Not signed in.');
  const orders = db.prepare('SELECT * FROM orders WHERE user_id=? ORDER BY id DESC LIMIT 50').all(ctx.user.id).map((o) => ({
    number: o.number, status: o.status, total: o.total_cents, createdAt: o.created_at,
    items: db.prepare('SELECT name,size,qty,price_cents FROM order_items WHERE order_id=?').all(o.id).map((i) => ({ name: i.name, size: i.size, qty: i.qty, price: i.price_cents })),
  }));
  const regs = db.prepare(`SELECT r.* FROM registrations g JOIN runs r ON r.id=g.run_id WHERE g.user_id=? ORDER BY r.starts_at`).all(ctx.user.id).map((r) => run(r, ctx.user.id));
  send(ctx.res, 200, { user: ctx.user, orders, runs: regs });
});

/* ---------------- static ---------------- */
const SEC = {
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; media-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self' 'sha256-yx/3KDQxtte9pcPuo4pcavCq2Q9bcD5sU2Xi5jFV+ZM='; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
};
const PAGES = { '/': 'index.html', '/shop': 'shop.html', '/product': 'product.html', '/checkout': 'checkout.html', '/account': 'account.html', '/runs': 'runs.html', '/run': 'run.html', '/about': 'about.html' };

function serveStatic(req, res, urlPath) {
  let rel = PAGES[urlPath] || decodeURIComponent(urlPath).replace(/^\/+/, '');
  const file = path.normalize(path.join(PUB, rel));
  if (!file.startsWith(PUB + path.sep) && file !== PUB) return send(res, 403, 'Forbidden');
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      return fs.readFile(path.join(PUB, '404.html'), (e2, buf) => { res.writeHead(404, { 'Content-Type': MIME['.html'], ...SEC }); res.end(e2 ? 'Not found' : buf); });
    }
    const ext = path.extname(file).toLowerCase();
    const immutable = /^\/(img|fonts|vendor|video)\//.test('/' + path.relative(PUB, file).replace(/\\/g, '/'));
    const etag = `"${st.size}-${Math.floor(st.mtimeMs)}"`;
    const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', ETag: etag, 'Cache-Control': immutable && process.env.NODE_ENV === 'production' ? 'public, max-age=86400' : 'no-cache', ...SEC };
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, headers); return res.end(); }
    // byte ranges: Safari will not play <video> without them
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (range && (range[1] || range[2])) {
      let start = range[1] ? +range[1] : st.size - +range[2];
      let end = range[1] && range[2] ? Math.min(+range[2], st.size - 1) : st.size - 1;
      if (start < 0) start = 0;
      if (start > end || start >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}`, ...SEC }); return res.end(); }
      res.writeHead(206, { ...headers, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
      if (req.method === 'HEAD') return res.end();
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, { ...headers, 'Accept-Ranges': 'bytes', 'Content-Length': st.size });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}

async function handler(req, res) {
  try {
    const url = new URL(req.url, 'http://x');
    const p = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : '/';
    if (p.startsWith('/api/')) {
      const method = req.method;
      // CSRF: state-changing requests must be same-origin JSON
      if (method !== 'GET') {
        const origin = req.headers.origin;
        if (origin && new URL(origin).host !== req.headers.host) return fail(res, 403, 'Cross-origin request blocked.');
        if (!String(req.headers['content-type'] || '').startsWith('application/json')) return fail(res, 415, 'JSON required.');
      }
      for (const r of routes) {
        if (r.method !== method) continue;
        const m = r.re.exec(p);
        if (!m) continue;
        const ctx = { req, res, params: m.groups || {}, user: currentUser(req), ip: (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress, body: {} };
        if (method !== 'GET') ctx.body = await readBody(req);
        return await r.handler(ctx);
      }
      return fail(res, 404, 'Unknown endpoint.');
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
    serveStatic(req, res, p);
  } catch (e) {
    if (e.code === 413 || e.code === 400) return fail(res, e.code, e.message);
    console.error(e);
    if (!res.headersSent) fail(res, 500, 'Something went wrong.');
  }
}
module.exports = { handler };
if (require.main === module) {
  http.createServer(handler).listen(PORT, '127.0.0.1', () => console.log(`Gooo Runner → http://127.0.0.1:${PORT}`));
}
