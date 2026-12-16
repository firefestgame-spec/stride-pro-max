/**
 * STRIDE PRO MAX — order server
 * ------------------------------------------------------------
 * Zero dependencies. Run:  node server/server.js
 * Then open:               http://localhost:3000
 * Order dashboard:         http://localhost:3000/admin
 *
 * Orders arrive from the website as JSON, are written to
 * data/orders.json and show up on the dashboard instantly.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = path.join(__dirname, '..', 'site');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const LOG_FILE = path.join(DATA_DIR, 'orders.log');

/* change this before going live */
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'stride-admin-2026';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

function ensureData() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(ORDERS_FILE)) fs.writeFileSync(ORDERS_FILE, '[]', 'utf8');
}

function readOrders() {
  ensureData();
  try {
    const list = JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8'));
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function writeOrders(list) {
  ensureData();
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(list, null, 2), 'utf8');
}

function send(res, code, body, type) {
  res.writeHead(code, {
    'Content-Type': type || 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Token',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function json(res, code, obj) {
  send(res, code, JSON.stringify(obj));
}

function readBody(req, limit) {
  return new Promise(function (resolve, reject) {
    let size = 0;
    const chunks = [];
    req.on('data', function (c) {
      size += c.length;
      if (size > (limit || 65536)) { reject(new Error('body too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', function () {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch (e) { reject(new Error('invalid json')); }
    });
    req.on('error', reject);
  });
}

function newOrderId() {
  const d = new Date();
  const p = (n) => (n < 10 ? '0' : '') + n;
  const stamp = String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate());
  const rnd = Math.random().toString(36).toUpperCase().slice(2, 5);
  return 'SPM-' + stamp + '-' + rnd;
}

function clean(v, max) {
  return String(v == null ? '' : v).trim().slice(0, max || 240);
}

function normaliseOrder(body) {
  const c = body.customer || {};
  const customer = {
    name: clean(c.name, 80),
    phone: clean(c.phone, 40),
    country: clean(c.country, 60),
    city: clean(c.city, 60),
    address: clean(c.address, 240),
    notes: clean(c.notes, 400)
  };
  if (!customer.name || !customer.phone || !customer.address) return null;

  const items = (Array.isArray(body.items) ? body.items : []).slice(0, 40).map(function (it) {
    return {
      name: clean(it.name, 120),
      sku: clean(it.sku, 40),
      price: Math.max(0, Number(it.price) || 0),
      qty: Math.max(1, Math.min(5000, parseInt(it.qty, 10) || 1))
    };
  }).filter(function (it) { return it.name; });
  if (!items.length) return null;

  const qty = items.reduce(function (n, it) { return n + it.qty; }, 0);
  const sub = items.reduce(function (n, it) { return n + it.price * it.qty; }, 0);
  const pct = qty >= 50 ? 30 : qty >= 25 ? 20 : qty >= 10 ? 10 : 0;
  const off = Math.round(sub * pct / 100);

  const currency = ['PKR', 'USD', 'SAR'].indexOf(body.currency) >= 0 ? body.currency : 'PKR';
  const RATE = { PKR: 1, USD: 1 / 280, SAR: 1 / 74.7 };
  function shownAmt(v, cur) {
    if (cur === 'USD') return Math.round(v * RATE.USD * 100) / 100;
    if (cur === 'SAR') return Math.round(v * RATE.SAR);
    return Math.round(v);
  }
  const shownIn = body.shown && typeof body.shown === 'object' ? body.shown : {};
  const shownCur = ['PKR', 'USD', 'SAR'].indexOf(shownIn.cur) >= 0 ? shownIn.cur : currency;
  const num = function (v, fallback) {
    const n = Number(v);
    return isFinite(n) && n >= 0 ? n : fallback;
  };
  const shown = {
    cur: shownCur,
    sub: num(shownIn.sub, shownAmt(sub, shownCur)),
    off: num(shownIn.off, shownAmt(off, shownCur)),
    total: num(shownIn.total, shownAmt(sub - off, shownCur))
  };

  return {
    id: clean(body.id, 32) || newOrderId(),
    createdAt: new Date().toISOString(),
    status: 'new',
    source: clean(body.source, 40) || 'website',
    currency: currency,
    shown: shown,
    qty: qty,
    sub: sub,
    pct: pct,
    off: off,
    total: sub - off,
    customer: customer,
    items: items
  };
}

function serveStatic(req, res, pathname) {
  let rel = pathname === '/' ? '/index.html' : pathname;
  if (rel === '/admin' || rel === '/admin/') rel = '/admin.html';
  const file = path.join(ROOT, path.normalize(rel).replace(/^(\.\.[\/\\])+/, ''));
  if (!file.startsWith(ROOT)) return send(res, 403, 'Forbidden', 'text/plain');
  fs.readFile(file, function (err, data) {
    if (err) {
      send(res, 404, 'Not found: ' + rel, 'text/plain; charset=utf-8');
      return;
    }
    send(res, 200, data, MIME[path.extname(file).toLowerCase()] || 'application/octet-stream');
  });
}

const server = http.createServer(function (req, res) {
  const parsed = url.parse(req.url, true);
  const pathname = decodeURIComponent(parsed.pathname);
  const token = req.headers['x-admin-token'] || parsed.query.token || '';

  if (req.method === 'OPTIONS') return send(res, 204, '');

  if (pathname === '/api/ping') return json(res, 200, { ok: true, service: 'stride-orders', time: Date.now() });

  if (pathname === '/api/order' && req.method === 'POST') {
    readBody(req).then(function (body) {
      const order = normaliseOrder(body);
      if (!order) return json(res, 400, { ok: false, error: 'Missing name, phone, address or items' });

      const list = readOrders();
      if (list.some(function (o) { return o.id === order.id; })) {
        return json(res, 200, { ok: true, id: order.id, duplicate: true });
      }
      list.unshift(order);
      writeOrders(list.slice(0, 2000));
      fs.appendFileSync(LOG_FILE, JSON.stringify({ id: order.id, at: order.createdAt, total: order.total, qty: order.qty, customer: order.customer }) + '\n');

      console.log('\n=== NEW ORDER ' + order.id + ' ===');
      console.log('  ' + order.customer.name + ' · ' + order.customer.phone + ' · ' + order.customer.city + ', ' + order.customer.country);
      console.log('  ' + order.qty + ' pcs · total ' + (order.shown ? order.shown.cur + ' ' + order.shown.total : order.currency + ' ' + order.total) + ' (base PKR ' + order.total + ')');
      order.items.forEach(function (it) { console.log('   - ' + it.qty + ' × ' + it.name); });
      console.log('  dashboard: http://localhost:' + PORT + '/admin\n');

      json(res, 200, { ok: true, id: order.id });
    }).catch(function (e) {
      json(res, 400, { ok: false, error: e.message });
    });
    return;
  }

  if (pathname === '/api/track' && req.method === 'GET') {
    const id = String(parsed.query.id || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 40);
    if (!id) return json(res, 400, { ok: false, error: 'id required' });
    const o = readOrders().filter(function (x) { return x.id === id; })[0];
    if (!o) return json(res, 200, { ok: true, order: null });
    return json(res, 200, {
      ok: true,
      order: {
        id: o.id,
        status: o.status,
        qty: o.qty,
        total: o.total,
        currency: o.currency,
        shown: o.shown,
        createdAt: o.createdAt,
        city: o.customer && o.customer.city,
        country: o.customer && o.customer.country,
        firstName: o.customer && String(o.customer.name || '').split(' ')[0]
      }
    });
  }

  if (pathname === '/api/orders' && req.method === 'GET') {
    if (token !== ADMIN_TOKEN) return json(res, 401, { ok: false, error: 'bad token' });
    const list = readOrders();
    return json(res, 200, {
      ok: true,
      count: list.length,
      newCount: list.filter(function (o) { return o.status === 'new'; }).length,
      orders: list
    });
  }

  if (pathname === '/api/status' && req.method === 'POST') {
    if (token !== ADMIN_TOKEN) return json(res, 401, { ok: false, error: 'bad token' });
    readBody(req).then(function (body) {
      const allowed = ['new', 'confirmed', 'production', 'shipped', 'delivered', 'cancelled'];
      if (allowed.indexOf(body.status) < 0) return json(res, 400, { ok: false, error: 'bad status' });
      const list = readOrders();
      const o = list.filter(function (x) { return x.id === body.id; })[0];
      if (!o) return json(res, 404, { ok: false, error: 'not found' });
      o.status = body.status;
      o.updatedAt = new Date().toISOString();
      writeOrders(list);
      json(res, 200, { ok: true, id: o.id, status: o.status });
    }).catch(function (e) { json(res, 400, { ok: false, error: e.message }); });
    return;
  }

  if (pathname.indexOf('/api/') === 0) return json(res, 404, { ok: false, error: 'unknown endpoint' });

  serveStatic(req, res, pathname);
});

ensureData();
server.listen(PORT, HOST, function () {
  console.log('');
  console.log('  STRIDE PRO MAX — order server running');
  console.log('  Listening : ' + HOST + ':' + PORT);
  console.log('  Site      : http://localhost:' + PORT);
  console.log('  Dashboard : http://localhost:' + PORT + '/admin');
  console.log('  Token     : ' + ADMIN_TOKEN);
  console.log('  Orders    : ' + ORDERS_FILE);
  console.log('');
});
