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
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const IS_PROD = process.env.NODE_ENV === 'production';
const ROOT = path.join(__dirname, '..', 'site');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const LOG_FILE = path.join(DATA_DIR, 'orders.log');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');
const SUBS_FILE = path.join(DATA_DIR, 'subscribers.json');

/* change this before going live */
if (IS_PROD && !process.env.ADMIN_TOKEN) {
  console.error('\n  FATAL: ADMIN_TOKEN environment variable is required in production.');
  console.error('  Set a long random value (e.g. output of: node -e "console.log(require(\'crypto\').randomBytes(24).toString(\'hex\'))")\n');
  process.exit(1);
}
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'stride-admin-2026';

function tokenOk(given) {
  if (typeof given !== 'string' || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(ADMIN_TOKEN);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/* ------------------------------------------------------------
   ORDER NOTIFICATIONS (all optional, set via environment)
   - Telegram : TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID
   - WhatsApp : CALLMEBOT_PHONE (+92...) + CALLMEBOT_APIKEY
   - Discord  : DISCORD_WEBHOOK_URL
   - Webhook  : NOTIFY_WEBHOOK_URL (Zapier / Make / custom)
   - Ntfy     : NTFY_TOPIC (free phone push, no account - ntfy.sh/<topic>)
   ------------------------------------------------------------ */
function notifyChannels() {
  const out = [];
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) out.push('telegram');
  if (process.env.CALLMEBOT_PHONE && process.env.CALLMEBOT_APIKEY) out.push('whatsapp');
  if (process.env.DISCORD_WEBHOOK_URL) out.push('discord');
  if (process.env.NOTIFY_WEBHOOK_URL) out.push('webhook');
  if (process.env.NTFY_TOPIC) out.push('ntfy');
  return out;
}

function orderNotificationText(order) {
  const c = order.customer || {};
  const shown = order.shown || {};
  const total = shown.total != null ? (shown.cur || order.currency) + ' ' + shown.total : 'PKR ' + order.total;
  const lines = [
    'NEW ORDER — Stride Pro Max',
    'Order: ' + order.id,
    'Customer: ' + (c.name || ''),
    'Phone: ' + (c.phone || ''),
    'Deliver to: ' + [c.address, c.city, c.country].filter(Boolean).join(', '),
    'Items: ' + order.qty + ' pcs' + (order.pct ? ' (' + order.pct + '% bulk discount)' : ''),
    'Total: ' + total + ' (base PKR ' + order.total + ')'
  ];
  (order.items || []).forEach(function (it) { lines.push('  • ' + it.qty + ' x ' + it.name); });
  if (c.notes) lines.push('Notes: ' + c.notes);
  return lines.join('\n');
}

function postJSON(urlStr, payload) {
  return fetch(urlStr, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000)
  }).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return { ok: true, status: r.status };
  });
}

function sendNotifications(order) {
  return sendTextNotifications(orderNotificationText(order));
}

function sendTextNotifications(text) {
  if (typeof fetch !== 'function') return Promise.resolve({ configured: [], results: [{ channel: 'system', ok: false, error: 'Node 18+ required for fetch' }] });
  const jobs = [];
  const channels = notifyChannels();

  if (channels.indexOf('telegram') >= 0) {
    const tgUrl = 'https://api.telegram.org/bot' + process.env.TELEGRAM_BOT_TOKEN + '/sendMessage';
    jobs.push(postJSON(tgUrl, { chat_id: process.env.TELEGRAM_CHAT_ID, text: text, disable_web_page_preview: true })
      .then(function (r) { return { channel: 'telegram', ok: true, status: r.status }; },
            function (e) { return { channel: 'telegram', ok: false, error: e.message }; }));
  }
  if (channels.indexOf('whatsapp') >= 0) {
    const waUrl = 'https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(process.env.CALLMEBOT_PHONE) +
      '&text=' + encodeURIComponent(text) + '&apikey=' + encodeURIComponent(process.env.CALLMEBOT_APIKEY);
    jobs.push(fetch(waUrl, { signal: AbortSignal.timeout(10000) })
      .then(function (r) { return { channel: 'whatsapp', ok: r.ok, status: r.status }; },
            function (e) { return { channel: 'whatsapp', ok: false, error: e.message }; }));
  }
  if (channels.indexOf('discord') >= 0) {
    jobs.push(postJSON(process.env.DISCORD_WEBHOOK_URL, { content: text.slice(0, 1900) })
      .then(function (r) { return { channel: 'discord', ok: true, status: r.status }; },
            function (e) { return { channel: 'discord', ok: false, error: e.message }; }));
  }
  if (channels.indexOf('webhook') >= 0) {
    jobs.push(postJSON(process.env.NOTIFY_WEBHOOK_URL, { event: 'order.created', text: text, order: order })
      .then(function (r) { return { channel: 'webhook', ok: true, status: r.status }; },
            function (e) { return { channel: 'webhook', ok: false, error: e.message }; }));
  }
  if (channels.indexOf('ntfy') >= 0) {
    const topic = String(process.env.NTFY_TOPIC).replace(/[^A-Za-z0-9_-]/g, '');
    jobs.push(fetch('https://ntfy.sh/' + topic, {
      method: 'POST',
      headers: {
        'Title': 'Stride Pro Max',
        'Tags': 'bell',
        'Priority': 'high',
        'Content-Type': 'text/plain; charset=utf-8'
      },
      body: text.slice(0, 3500),
      signal: AbortSignal.timeout(10000)
    }).then(function (r) { return { channel: 'ntfy', ok: r.ok, status: r.status }; },
            function (e) { return { channel: 'ntfy', ok: false, error: e.message }; }));
  }
  return Promise.all(jobs).then(function (results) {
    results.forEach(function (r) {
      if (r.ok) console.log('  [notify] ' + r.channel + ' sent');
      else console.log('  [notify] ' + r.channel + ' FAILED: ' + r.error);
    });
    return { configured: channels, results: results };
  });
}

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
  [ORDERS_FILE, INQUIRIES_FILE, SUBS_FILE].forEach(function (f) {
    if (!fs.existsSync(f)) fs.writeFileSync(f, '[]', 'utf8');
  });
}

function readList(file) {
  ensureData();
  try {
    const list = JSON.parse(fs.readFileSync(file, 'utf8'));
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function writeList(file, list) {
  ensureData();
  fs.writeFileSync(file, JSON.stringify(list, null, 2), 'utf8');
}

function readOrders() { return readList(ORDERS_FILE); }
function writeOrders(list) { writeList(ORDERS_FILE, list); }

function send(res, code, body, type) {
  res.writeHead(code, {
    'Content-Type': type || 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Token',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
  });
  res.end(body);
}

/* small in-memory rate limiter (per IP + route) */
const rateBuckets = new Map();
function clientIP(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || (req.socket && req.socket.remoteAddress) || 'unknown';
}
function rateLimit(req, key, limit, windowMs) {
  const now = Date.now();
  const id = key + '|' + clientIP(req);
  let b = rateBuckets.get(id);
  if (!b || now > b.reset) { b = { count: 0, reset: now + windowMs }; rateBuckets.set(id, b); }
  b.count++;
  if (rateBuckets.size > 4000) {
    for (const pair of rateBuckets) { if (now > pair[1].reset) rateBuckets.delete(pair[0]); }
  }
  return b.count <= limit;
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
  let parsed;
  try { parsed = new URL(req.url, 'http://' + (req.headers.host || 'localhost')); }
  catch (e) { return json(res, 400, { ok: false, error: 'bad url' }); }
  let pathname;
  try { pathname = decodeURIComponent(parsed.pathname); }
  catch (e) { pathname = parsed.pathname; }
  const token = req.headers['x-admin-token'] || parsed.searchParams.get('token') || '';

  if (req.headers['x-forwarded-proto'] === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  if (req.method === 'OPTIONS') return send(res, 204, '');

  if (pathname === '/api/ping') return json(res, 200, { ok: true, service: 'stride-orders', time: Date.now() });

  if (pathname === '/api/order' && req.method === 'POST') {
    if (!rateLimit(req, 'order', 30, 10 * 60 * 1000)) {
      return json(res, 429, { ok: false, error: 'Too many orders from this connection. Please try again in a few minutes.' });
    }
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

      sendNotifications(order).catch(function (e) { console.log('  [notify] error: ' + e.message); });
      json(res, 200, { ok: true, id: order.id });
    }).catch(function (e) {
      json(res, 400, { ok: false, error: e.message });
    });
    return;
  }

  if (pathname === '/api/track' && req.method === 'GET') {
    if (!rateLimit(req, 'track', 90, 60 * 1000)) return json(res, 429, { ok: false, error: 'Too many lookups. Try again shortly.' });
    const id = String(parsed.searchParams.get('id') || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 40);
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
    if (!rateLimit(req, 'admin', 240, 60 * 1000)) return json(res, 429, { ok: false, error: 'Too many requests.' });
    if (!tokenOk(token)) return json(res, 401, { ok: false, error: 'bad token' });
    const list = readOrders();
    return json(res, 200, {
      ok: true,
      count: list.length,
      newCount: list.filter(function (o) { return o.status === 'new'; }).length,
      orders: list
    });
  }

  if (pathname === '/api/status' && req.method === 'POST') {
    if (!rateLimit(req, 'admin', 240, 60 * 1000)) return json(res, 429, { ok: false, error: 'Too many requests.' });
    if (!tokenOk(token)) return json(res, 401, { ok: false, error: 'bad token' });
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

  if (pathname === '/api/notify-test' && req.method === 'POST') {
    if (!rateLimit(req, 'notify', 12, 60 * 1000)) return json(res, 429, { ok: false, error: 'Too many tests. Try again in a minute.' });
    if (!tokenOk(token)) return json(res, 401, { ok: false, error: 'bad token' });
    const channels = notifyChannels();
    if (!channels.length) {
      return json(res, 200, { ok: false, configured: [], error: 'No notification channel configured. Set TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID (or CALLMEBOT_* / DISCORD_WEBHOOK_URL) and restart the server.' });
    }
    const demo = {
      id: 'SPM-TEST-000',
      createdAt: new Date().toISOString(),
      status: 'new', currency: 'PKR',
      shown: { cur: 'PKR', total: 5400 },
      qty: 12, pct: 10, total: 5400,
      customer: { name: 'Test Customer', phone: '+92 300 0000000', country: 'Pakistan', city: 'Lahore', address: 'Test address — notification check', notes: 'This is a test notification from your dashboard.' },
      items: [{ name: 'Blaze Panel Tee', sku: 'SPM-SHI-1101', price: 500, qty: 12 }]
    };
    sendNotifications(demo).then(function (r) {
      const allOk = r.results.length > 0 && r.results.every(function (x) { return x.ok; });
      json(res, 200, { ok: allOk, configured: r.configured, results: r.results });
    }).catch(function (e) { json(res, 500, { ok: false, error: e.message }); });
    return;
  }

  /* ---- quote requests (contact form) ---- */
  if (pathname === '/api/quote' && req.method === 'POST') {
    if (!rateLimit(req, 'quote', 10, 10 * 60 * 1000)) {
      return json(res, 429, { ok: false, error: 'Too many requests from this connection. Please try again in a few minutes.' });
    }
    readBody(req).then(function (body) {
      const name = clean(body.name, 80);
      const phone = clean(body.phone, 40);
      const details = clean(body.details, 1500);
      const email = clean(body.email, 120);
      if (!name || !phone || !details) return json(res, 400, { ok: false, error: 'Name, phone and details are required' });
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(res, 400, { ok: false, error: 'Please enter a valid email address' });

      const quote = {
        id: 'SPM-Q-' + newOrderId().slice(4),
        createdAt: new Date().toISOString(),
        status: 'new',
        name: name,
        phone: phone,
        email: email,
        quantity: clean(body.quantity, 40),
        sport: clean(body.sport, 120),
        details: details
      };
      const list = readList(INQUIRIES_FILE);
      list.unshift(quote);
      writeList(INQUIRIES_FILE, list.slice(0, 2000));

      console.log('\n=== NEW QUOTE ' + quote.id + ' ===');
      console.log('  ' + quote.name + ' · ' + quote.phone + (quote.email ? ' · ' + quote.email : ''));
      console.log('  Qty: ' + (quote.quantity || '-') + ' · Sport/team: ' + (quote.sport || '-'));
      console.log('  ' + quote.details.replace(/\s+/g, ' ').slice(0, 300));

      const lines = [
        'NEW QUOTE REQUEST — Stride Pro Max',
        'Ref: ' + quote.id,
        'Name: ' + quote.name,
        'Phone: ' + quote.phone,
        quote.email ? 'Email: ' + quote.email : '',
        quote.quantity ? 'Quantity: ' + quote.quantity : '',
        quote.sport ? 'Sport / team: ' + quote.sport : '',
        'Details: ' + quote.details
      ].filter(Boolean).join('\n');
      sendTextNotifications(lines).catch(function (e) { console.log('  [notify] error: ' + e.message); });
      json(res, 200, { ok: true, id: quote.id });
    }).catch(function (e) {
      json(res, 400, { ok: false, error: e.message });
    });
    return;
  }

  /* ---- newsletter subscribe ---- */
  if (pathname === '/api/subscribe' && req.method === 'POST') {
    if (!rateLimit(req, 'sub', 6, 10 * 60 * 1000)) {
      return json(res, 429, { ok: false, error: 'Too many requests. Please try again in a few minutes.' });
    }
    readBody(req).then(function (body) {
      const email = clean(body.email, 160).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(res, 400, { ok: false, error: 'Please enter a valid email address' });
      const list = readList(SUBS_FILE);
      if (list.some(function (s) { return s.email === email; })) {
        return json(res, 200, { ok: true, subscribed: true, duplicate: true });
      }
      list.unshift({ email: email, createdAt: new Date().toISOString() });
      writeList(SUBS_FILE, list.slice(0, 5000));
      console.log('\n=== NEW SUBSCRIBER ===\n  ' + email);
      json(res, 200, { ok: true, subscribed: true });
    }).catch(function (e) {
      json(res, 400, { ok: false, error: e.message });
    });
    return;
  }

  /* ---- admin: inquiries + subscribers ---- */
  if (pathname === '/api/inquiries' && req.method === 'GET') {
    if (!rateLimit(req, 'admin', 240, 60 * 1000)) return json(res, 429, { ok: false, error: 'Too many requests.' });
    if (!tokenOk(token)) return json(res, 401, { ok: false, error: 'bad token' });
    const quotes = readList(INQUIRIES_FILE);
    const subscribers = readList(SUBS_FILE);
    return json(res, 200, {
      ok: true,
      count: quotes.length,
      newCount: quotes.filter(function (q) { return q.status === 'new'; }).length,
      quotes: quotes,
      subscribers: subscribers
    });
  }

  if (pathname === '/api/inquiry-status' && req.method === 'POST') {
    if (!rateLimit(req, 'admin', 240, 60 * 1000)) return json(res, 429, { ok: false, error: 'Too many requests.' });
    if (!tokenOk(token)) return json(res, 401, { ok: false, error: 'bad token' });
    readBody(req).then(function (body) {
      const allowed = ['new', 'contacted', 'quoted', 'closed'];
      if (allowed.indexOf(body.status) < 0) return json(res, 400, { ok: false, error: 'bad status' });
      const list = readList(INQUIRIES_FILE);
      const q = list.filter(function (x) { return x.id === body.id; })[0];
      if (!q) return json(res, 404, { ok: false, error: 'not found' });
      q.status = body.status;
      q.updatedAt = new Date().toISOString();
      writeList(INQUIRIES_FILE, list);
      json(res, 200, { ok: true, id: q.id, status: q.status });
    }).catch(function (e) { json(res, 400, { ok: false, error: e.message }); });
    return;
  }

  if (pathname.indexOf('/api/') === 0) return json(res, 404, { ok: false, error: 'unknown endpoint' });

  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed', 'text/plain; charset=utf-8');
  serveStatic(req, res, pathname);
});

process.on('uncaughtException', function (e) { console.error('[uncaught]', e && e.stack || e); });
process.on('unhandledRejection', function (e) { console.error('[unhandled]', e && e.stack || e); });

ensureData();
server.listen(PORT, HOST, function () {
  console.log('');
  console.log('  STRIDE PRO MAX — order server running');
  console.log('  Listening : ' + HOST + ':' + PORT);
  console.log('  Site      : http://localhost:' + PORT);
  console.log('  Dashboard : http://localhost:' + PORT + '/admin');
  console.log('  Token     : ' + ADMIN_TOKEN);
  console.log('  Orders    : ' + ORDERS_FILE);
  const nc = notifyChannels();
  console.log('  Notify    : ' + (nc.length ? nc.join(', ') : 'none yet (dashboard alerts still active; add Telegram/WhatsApp env for phone push)'));
  console.log('');
});
