'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const SEED_PATH = path.join(DATA_DIR, 'seed.json');
const DB_PATH = path.join(DATA_DIR, 'db.json');
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function loadDB() {
  if (!fs.existsSync(DB_PATH)) {
    const seed = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));
    const initial = {
      collections: seed.collections || [],
      categories: seed.categories || [],
      promoCodes: seed.promoCodes || [],
      products: seed.products || [],
      users: [],
      orders: [],
      newsletter: []
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function saveDB(db) {
  const tmp = DB_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmp, DB_PATH);
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = String(stored).split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(payload) {
  const data = Buffer.from(JSON.stringify({ ...payload, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function getAuthUser(req, db) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const payload = verifyToken(auth.slice(7).trim());
  if (!payload || !payload.userId) return null;
  return db.users.find((u) => u.id === payload.userId) || null;
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function computeTotals(db, items, promoCode) {
  let subtotal = 0;
  const normalizedItems = [];

  for (const item of items) {
    const product = db.products.find((p) => p.id === item.id);
    if (!product) continue;
    const qty = Math.max(1, Math.min(20, Number(item.qty) || 1));
    const lineTotal = product.price * qty;
    subtotal += lineTotal;
    normalizedItems.push({
      id: product.id,
      name: product.name,
      price: product.price,
      qty,
      variant: String(item.variant || product.variants?.[0] || 'Standard').slice(0, 40),
      img: product.img,
      lineTotal
    });
  }

  let discount = 0;
  let freeShipByPromo = false;
  let appliedPromo = null;

  if (promoCode) {
    const found = db.promoCodes.find((c) => c.code === String(promoCode).trim().toUpperCase());
    if (found && subtotal >= found.minOrder) {
      appliedPromo = found.code;
      if (found.type === 'percent') {
        discount = Math.round((subtotal * found.value) / 100);
      } else if (found.type === 'flat') {
        discount = Math.min(subtotal, found.value);
      } else if (found.type === 'shipping') {
        freeShipByPromo = true;
      }
    }
  }

  const shipping = subtotal === 0 ? 0 : (subtotal >= 999 || freeShipByPromo ? 0 : 99);
  const total = Math.max(0, subtotal - discount + shipping);

  return { items: normalizedItems, subtotal, discount, shipping, total, appliedPromo };
}

async function handleApi(req, res, urlObj) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
    });
    return res.end();
  }

  const db = loadDB();
  const pathname = urlObj.pathname;

  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      service: 'DRIP STREET API',
      version: '2.0.0',
      productsCount: db.products.length,
      collectionsCount: db.collections.length,
      timestamp: new Date().toISOString()
    });
  }

  if (pathname === '/api/storefront' && req.method === 'GET') {
    return sendJson(res, 200, {
      collections: db.collections,
      categories: db.categories,
      promoCodes: db.promoCodes,
      products: db.products
    });
  }

  if (pathname === '/api/collections' && req.method === 'GET') {
    const withCounts = db.collections.map((c) => ({
      ...c,
      count: db.products.filter((p) => p.collection === c.id).length
    }));
    return sendJson(res, 200, { collections: withCounts });
  }

  if (pathname === '/api/categories' && req.method === 'GET') {
    const withCounts = db.categories.map((c) => ({
      ...c,
      count: db.products.filter((p) => p.cat === c.id).length
    }));
    return sendJson(res, 200, { categories: withCounts });
  }

  if (pathname === '/api/products' && req.method === 'GET') {
    const q = (urlObj.searchParams.get('q') || '').trim().toLowerCase();
    const cat = urlObj.searchParams.get('category') || 'All';
    const col = urlObj.searchParams.get('collection') || 'All';
    const deals = urlObj.searchParams.get('deals') === 'true';
    const minPrice = Number(urlObj.searchParams.get('minPrice')) || 0;
    const maxPrice = Number(urlObj.searchParams.get('maxPrice')) || Infinity;
    const sort = urlObj.searchParams.get('sort') || 'featured';

    let list = db.products.filter((p) => {
      if (cat !== 'All' && p.cat !== cat) return false;
      if (col !== 'All' && p.collection !== col) return false;
      if (deals && !p.flashDeal) return false;
      if (p.price < minPrice || p.price > maxPrice) return false;
      if (q) {
        const hay = `${p.name} ${p.cat} ${p.description} ${p.badge || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    else if (sort === 'discount') {
      const disc = (p) => (p.old > p.price ? (p.old - p.price) / p.old : 0);
      list.sort((a, b) => disc(b) - disc(a));
    }

    return sendJson(res, 200, { products: list, total: list.length });
  }

  if (pathname === '/api/products' && req.method === 'POST') {
    const body = await readBody(req);
    const name = String(body.name || '').trim();
    const cat = String(body.cat || 'Fashion').trim();
    const price = Number(body.price);
    const old = Number(body.old) || Math.round(price * 1.3);
    if (!name || !Number.isFinite(price) || price <= 0) {
      return sendJson(res, 400, { error: 'Valid product name and positive price are required.' });
    }
    const product = {
      id: 'p-' + crypto.randomBytes(4).toString('hex'),
      name: name.slice(0, 90),
      cat,
      collection: String(body.collection || 'cyber-night'),
      price: Math.round(price),
      old: Math.max(Math.round(price), Math.round(old)),
      rating: 4.9,
      reviewsCount: 1,
      stock: Math.max(1, Number(body.stock) || 20),
      badge: 'NEW DROP',
      flashDeal: Boolean(body.flashDeal),
      variants: Array.isArray(body.variants) && body.variants.length ? body.variants : ['S', 'M', 'L', 'XL'],
      description: String(body.description || 'Limited-run Drip Street release crafted for everyday comfort and bold styling.').slice(0, 300),
      img: String(body.img || 'assets/drop-cyber.jpg').trim(),
      reviews: []
    };
    db.products.unshift(product);
    saveDB(db);
    return sendJson(res, 201, { product });
  }

  const productMatch = pathname.match(/^\/api\/products\/([^/]+)$/);
  if (productMatch && req.method === 'GET') {
    const product = db.products.find((p) => p.id === productMatch[1]);
    if (!product) return sendJson(res, 404, { error: 'Product not found' });
    return sendJson(res, 200, { product });
  }

  const reviewMatch = pathname.match(/^\/api\/products\/([^/]+)\/reviews$/);
  if (reviewMatch && req.method === 'POST') {
    const product = db.products.find((p) => p.id === reviewMatch[1]);
    if (!product) return sendJson(res, 404, { error: 'Product not found' });
    const body = await readBody(req);
    const author = String(body.author || 'Verified Buyer').trim().slice(0, 40);
    const comment = String(body.comment || '').trim().slice(0, 400);
    const rating = Math.max(1, Math.min(5, Math.round(Number(body.rating) || 5)));
    if (!comment) return sendJson(res, 400, { error: 'Review comment is required.' });
    const review = {
      author,
      rating,
      comment,
      date: new Date().toISOString().slice(0, 10)
    };
    product.reviews = product.reviews || [];
    product.reviews.unshift(review);
    const prevCount = product.reviewsCount || 0;
    product.reviewsCount = prevCount + 1;
    product.rating = Number((((product.rating || 4.8) * prevCount + rating) / product.reviewsCount).toFixed(1));
    saveDB(db);
    return sendJson(res, 201, { review, product });
  }

  if (pathname === '/api/promo/validate' && req.method === 'POST') {
    const body = await readBody(req);
    const code = String(body.code || '').trim().toUpperCase();
    const subtotal = Number(body.subtotal) || 0;
    const found = db.promoCodes.find((c) => c.code === code);
    if (!found) return sendJson(res, 404, { valid: false, error: 'Invalid promo code. Try DRIP10, WELCOME15, FLAT300, or FREESHIP.' });
    if (subtotal < found.minOrder) {
      return sendJson(res, 400, { valid: false, error: `Minimum order ₹${found.minOrder} required for ${found.code}.` });
    }
    return sendJson(res, 200, { valid: true, promo: found });
  }

  if (pathname === '/api/auth/register' && req.method === 'POST') {
    const body = await readBody(req);
    const name = String(body.name || '').trim().slice(0, 60);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!name || !email.includes('@') || password.length < 6) {
      return sendJson(res, 400, { error: 'Enter name, valid email, and password (min 6 chars).' });
    }
    if (db.users.some((u) => u.email === email)) {
      return sendJson(res, 409, { error: 'An account with this email already exists.' });
    }
    const user = {
      id: 'u-' + crypto.randomBytes(5).toString('hex'),
      name,
      email,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString()
    };
    db.users.push(user);
    saveDB(db);
    const token = signToken({ userId: user.id });
    return sendJson(res, 201, {
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  }

  if (pathname === '/api/auth/login' && req.method === 'POST') {
    const body = await readBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return sendJson(res, 401, { error: 'Invalid email or password.' });
    }
    const token = signToken({ userId: user.id });
    return sendJson(res, 200, {
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  }

  if (pathname === '/api/auth/me' && req.method === 'GET') {
    const user = getAuthUser(req, db);
    if (!user) return sendJson(res, 401, { error: 'Unauthorized' });
    return sendJson(res, 200, { user: { id: user.id, name: user.name, email: user.email } });
  }

  if (pathname === '/api/orders' && req.method === 'POST') {
    const body = await readBody(req);
    const items = Array.isArray(body.items) ? body.items : [];
    if (!items.length) return sendJson(res, 400, { error: 'Cart is empty.' });

    const customer = body.customer || {};
    if (!customer.name || !customer.phone || !customer.address) {
      return sendJson(res, 400, { error: 'Name, phone, and shipping address are required.' });
    }

    const summary = computeTotals(db, items, body.promoCode);
    if (!summary.items.length) return sendJson(res, 400, { error: 'No valid products found in cart.' });

    const user = getAuthUser(req, db);
    const order = {
      id: 'DS-' + Math.floor(100000 + Math.random() * 900000),
      userId: user ? user.id : null,
      customer: {
        name: String(customer.name).trim().slice(0, 80),
        email: String(customer.email || user?.email || '').trim().slice(0, 100),
        phone: String(customer.phone).trim().slice(0, 20),
        address: String(customer.address).trim().slice(0, 240),
        city: String(customer.city || '').trim().slice(0, 60),
        pincode: String(customer.pincode || '').trim().slice(0, 12)
      },
      paymentMethod: String(body.paymentMethod || 'UPI').slice(0, 30),
      ...summary,
      status: 'Confirmed',
      createdAt: new Date().toISOString()
    };

    db.orders.unshift(order);
    saveDB(db);
    return sendJson(res, 201, { order });
  }

  if (pathname === '/api/orders' && req.method === 'GET') {
    const user = getAuthUser(req, db);
    const email = (urlObj.searchParams.get('email') || '').trim().toLowerCase();
    const list = db.orders.filter((o) => {
      if (user) return o.userId === user.id || (o.customer?.email || '').toLowerCase() === user.email;
      if (email) return (o.customer?.email || '').toLowerCase() === email;
      return true;
    });
    return sendJson(res, 200, { orders: list.slice(0, 25) });
  }

  if (pathname === '/api/newsletter' && req.method === 'POST') {
    const body = await readBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return sendJson(res, 400, { error: 'Please enter a valid email address.' });
    }
    if (!db.newsletter.includes(email)) {
      db.newsletter.push(email);
      saveDB(db);
    }
    return sendJson(res, 201, { ok: true, message: 'Subscribed! Use code DRIP10 for 10% off.' });
  }

  return sendJson(res, 404, { error: 'API endpoint not found' });
}

function serveStatic(req, res, urlObj) {
  let reqPath = decodeURIComponent(urlObj.pathname);
  if (reqPath === '/') reqPath = '/index.html';

  // Block sensitive internal files from static exposure
  if (reqPath.startsWith('/data/db.json') || reqPath.includes('server.js')) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  const resolved = path.resolve(ROOT_DIR, '.' + reqPath);
  if (!resolved.startsWith(ROOT_DIR + path.sep) && resolved !== ROOT_DIR) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  let target = resolved;
  if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
    target = path.join(ROOT_DIR, 'index.html');
  }

  const ext = path.extname(target).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  fs.readFile(target, (err, content) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not found');
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  try {
    if (urlObj.pathname.startsWith('/api/')) {
      return await handleApi(req, res, urlObj);
    }
    return serveStatic(req, res, urlObj);
  } catch (err) {
    console.error('[DRIP STREET ERROR]', err.message);
    return sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
});

loadDB();
server.listen(PORT, () => {
  console.log(`DRIP STREET running at http://localhost:${PORT}`);
  console.log(`REST API ready at http://localhost:${PORT}/api/health`);
});
