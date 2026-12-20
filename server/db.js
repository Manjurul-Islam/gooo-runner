'use strict';
// SQLite via Node's built-in node:sqlite (no native deps).
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');

// Vercel functions can only write to /tmp (data resets on cold start; seed data is recreated)
const dir = process.env.VERCEL ? '/tmp' : path.join(__dirname, '..', 'data');
fs.mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(process.env.DB_FILE || path.join(dir, 'gooo.db'));
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

db.exec(`
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  pw_hash TEXT NOT NULL,
  pw_salt TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS sessions(
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS products(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  blurb TEXT NOT NULL,
  description TEXT NOT NULL,
  image TEXT NOT NULL,
  image2 TEXT,
  sizes TEXT NOT NULL,
  badge TEXT,
  stock INTEGER NOT NULL DEFAULT 50,
  specs TEXT NOT NULL DEFAULT '[]'
);
CREATE TABLE IF NOT EXISTS runs(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL,
  title TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  distance_km REAL NOT NULL,
  start_place TEXT NOT NULL,
  pace TEXT NOT NULL,
  capacity INTEGER NOT NULL,
  image TEXT NOT NULL,
  blurb TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS registrations(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  run_id INTEGER NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
  bib INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(user_id, run_id)
);
CREATE TABLE IF NOT EXISTS orders(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  number TEXT NOT NULL UNIQUE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  email TEXT NOT NULL,
  status TEXT NOT NULL,
  payment TEXT NOT NULL,
  subtotal_cents INTEGER NOT NULL,
  discount_cents INTEGER NOT NULL DEFAULT 0,
  shipping_cents INTEGER NOT NULL,
  total_cents INTEGER NOT NULL,
  shipping TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS order_items(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  name TEXT NOT NULL,
  size TEXT NOT NULL,
  qty INTEGER NOT NULL,
  price_cents INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS newsletter(
  email TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`);

const tx = (fn) => {
  db.exec('BEGIN IMMEDIATE');
  try { const r = fn(); db.exec('COMMIT'); return r; }
  catch (e) { db.exec('ROLLBACK'); throw e; }
};

/* ---------- seed ---------- */
const J = JSON.stringify;
const SHOE = ['38', '39', '40', '41', '42', '43', '44', '45'];
const APP = ['XS', 'S', 'M', 'L', 'XL'];
const ONE = ['One size'];

const products = [
  ['pace-racer-01', 'Pace Racer 01', 'Shoes', 14800, 'Carbon-plated road racer in signal red.',
    'Built for the last kilometre. A responsive foam stack, a snug knit upper and a plate that rewards every stride you push. Signal red, because you should be seen at the front.',
    'p-pace-racer.webp', 'c-feet.webp', SHOE, 'New', [['Drop', '6 mm'], ['Weight', '212 g'], ['Use', 'Road / Race']]],
  ['tempo-grey', 'Tempo Grey', 'Shoes', 11200, 'The daily trainer for steady miles.',
    'Cushioned, stable, quietly fast. Tempo Grey is the shoe you reach for on every ordinary morning that turns into a personal best.',
    'p-tempo-grey.webp', 'c-laces.webp', SHOE, null, [['Drop', '8 mm'], ['Weight', '248 g'], ['Use', 'Road / Daily']]],
  ['trail-olive', 'Trail Olive', 'Shoes', 12600, 'Grip and calm for wet, uneven ground.',
    'A lugged outsole and a protective toe cap for the Santa Cruz redwood-trail kind of morning. Dries fast, grips harder.',
    'p-trail-olive.webp', 'c-legs.webp', SHOE, null, [['Drop', '6 mm'], ['Weight', '276 g'], ['Use', 'Trail']]],
  ['night-shadow', 'Night Shadow', 'Shoes', 9800, 'Low-profile lifestyle runner, all black.',
    'The post-run shoe. Featherweight and clean, it goes from the finish line to the street without changing a thing.',
    'p-night-shadow.webp', 'c-feet.webp', SHOE, 'Few left', [['Drop', '4 mm'], ['Weight', '230 g'], ['Use', 'Lifestyle']]],
  ['core-tee', 'Core Run Tee', 'Apparel', 3800, 'Breathable white tee, flat seams.',
    'Light, wicking jersey with flat seams that never chafe. The tee we wear to every community run.',
    'p-core-tee.webp', 'c-start.webp', APP, null, [['Fabric', '92% recycled poly'], ['Fit', 'Regular'], ['Care', 'Cold wash']]],
  ['heat-tee', 'Heat Check Tee', 'Apparel', 4200, 'Black performance tee with a chest badge.',
    'Matte black, reflective chest badge and a cut made for movement. Looks sharp in the pre-run photo.',
    'p-heat-tee.webp', 'c-start.webp', APP, 'New', [['Fabric', '88% poly / 12% elastane'], ['Fit', 'Athletic'], ['Care', 'Cold wash']]],
  ['drift-hoodie', 'Drift Hoodie', 'Apparel', 7400, 'Warm-up hoodie in storm grey.',
    'Brushed-back fleece for the walk to the start line and the cool-down after it. Roomy hood, soft cuffs.',
    'p-drift-hoodie.webp', 'c-road.webp', APP, null, [['Fabric', '80% cotton / 20% poly'], ['Fit', 'Relaxed'], ['Care', 'Warm wash']]],
  ['sun-cap', 'Sunday Bucket Cap', 'Accessories', 2800, 'Soft bucket cap for long slow Sundays.',
    'Packable, sweat-wicking and sun-smart. Fits in a pocket, shades the whole face.',
    'p-sun-cap.webp', 'c-road.webp', ONE, null, [['Fabric', 'Ripstop nylon'], ['UPF', '50+'], ['Fit', 'Adjustable']]],
  ['shadow-tee', 'Shadow Graphic Tee', 'Apparel', 3400, 'Statement tee for the after-party.',
    'Heavy cotton, boxy fit, a graphic that says you showed up. Limited run for the 2026 season.',
    'p-shadow-tee.webp', 'c-start.webp', APP, 'Limited', [['Fabric', '100% cotton'], ['Fit', 'Boxy'], ['Care', 'Cold wash']]],
  ['recovery-kit', 'Sunday Recovery Kit', 'Accessories', 5600, 'Beanie, tee and lazy-day layers, bundled.',
    'Everything for the slow day after a hard run. A curated flat-lay bundle that makes rest feel earned.',
    'p-recovery-kit.webp', 'c-sunrise.webp', ONE, null, [['Contains', '4 pieces'], ['Fit', 'Mixed'], ['Care', 'Per item']]],
];

const runs = [
  ['san-francisco-crissy-field-4k', 'San Francisco', 'Crissy Field 4 K', '2026-12-13T07:30:00-08:00', 4, 'Marina Green', '6:00 / km', 800,
    'card-run.webp', 'Our season opener. A flat, fast out-and-back along Crissy Field with the Golden Gate Bridge ahead of you.'],
  ['santa-monica-beach-10k', 'Santa Monica', 'Beach Path 10 K', '2027-01-17T07:00:00-08:00', 10, 'Santa Monica Pier', '5:45 / km', 500,
    'c-sunrise.webp', 'Salt air and a long flat path. Ten kilometres down the beach to Venice and back, with the Pacific beside you.'],
  ['santa-cruz-redwood-half-21k', 'Santa Cruz', 'Redwood Half 21 K', '2027-02-07T07:30:00-08:00', 21, 'Henry Cowell Redwoods State Park', '6:30 / km', 300,
    'c-silhouette.webp', 'Redwood shade, the San Lorenzo River and a long climb. Our hardest, most beautiful route.'],
  ['san-diego-mission-beach-5k', 'San Diego', 'Mission Beach 5 K', '2027-03-06T07:00:00-08:00', 5, 'Belmont Park, Mission Beach', '5:30 / km', 600,
    'c-road.webp', 'A flat boardwalk beside the ocean, barefoot warm-up optional. A relaxed five with coffee on the sand to follow.'],
  ['sacramento-american-river-8k', 'Sacramento', 'American River 8 K', '2027-03-27T07:00:00-07:00', 8, 'Discovery Park', '5:50 / km', 400,
    'c-track-top.webp', 'From mile zero of the American River Parkway. Flat paved trail, big valley oaks and pancakes at the finish.'],
];

if (db.prepare('SELECT COUNT(*) c FROM products').get().c === 0) {
  const ins = db.prepare(`INSERT INTO products(slug,name,category,price_cents,blurb,description,image,image2,sizes,badge,stock,specs)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`);
  tx(() => products.forEach(p => ins.run(p[0], p[1], p[2], p[3], p[4], p[5], '/img/' + p[6], '/img/' + p[7], J(p[8]), p[9], p[9] === 'Few left' ? 6 : 60, J(p[10].map(([k, v]) => ({ k, v }))))));
}
if (db.prepare('SELECT COUNT(*) c FROM runs').get().c === 0) {
  const ins = db.prepare(`INSERT INTO runs(slug,city,title,starts_at,distance_km,start_place,pace,capacity,image,blurb) VALUES(?,?,?,?,?,?,?,?,?,?)`);
  tx(() => runs.forEach(r => ins.run(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], '/img/' + r[8], r[9])));
}

/* keep existing databases in step with the seed (ids are stable; registrations stay attached) */
{
  const up = db.prepare(`UPDATE runs SET slug=?,city=?,title=?,starts_at=?,distance_km=?,start_place=?,pace=?,image=?,blurb=? WHERE id=? AND slug<>?`);
  runs.forEach((r, i) => up.run(r[0], r[1], r[2], r[3], r[4], r[5], r[6], '/img/' + r[8], r[9], i + 1, r[0]));
  const pu = db.prepare('UPDATE products SET description=? WHERE slug=? AND description<>?');
  products.forEach((p) => pu.run(p[5], p[0], p[5]));
}

module.exports = { db, tx };
