/* DRIP STREET Hybrid API Client
 * Uses live Node.js REST API (/api/*) when available,
 * and seamlessly falls back to data/seed.json + localStorage on static hosts (GitHub Pages).
 */
(function (global) {
  'use strict';

  const LS = {
    token: 'ds_token',
    user: 'ds_user',
    customProducts: 'ds_custom_products',
    reviews: 'ds_local_reviews',
    orders: 'ds_local_orders',
    users: 'ds_local_users',
    newsletter: 'ds_local_newsletter'
  };

  let mode = 'checking'; // 'api' | 'static'
  let seedCache = null;

  function readLS(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeLS(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore quota errors
    }
  }

  function authHeaders() {
    const token = localStorage.getItem(LS.token);
    return token ? { Authorization: 'Bearer ' + token } : {};
  }

  async function request(path, options = {}) {
    const res = await fetch(path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
        ...(options.headers || {})
      }
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }

  async function loadSeed() {
    if (seedCache) return seedCache;
    const res = await fetch('data/seed.json');
    if (!res.ok) throw new Error('Unable to load product catalog');
    seedCache = await res.json();
    return seedCache;
  }

  function mergeLocalProductsAndReviews(baseProducts) {
    const custom = readLS(LS.customProducts, []);
    const reviewsMap = readLS(LS.reviews, {});
    return [...custom, ...baseProducts].map((p) => {
      const extra = reviewsMap[p.id] || [];
      if (!extra.length) return p;
      const mergedReviews = [...extra, ...(p.reviews || [])];
      const baseCount = p.reviewsCount || 0;
      const baseSum = (p.rating || 4.8) * baseCount;
      const extraSum = extra.reduce((s, r) => s + r.rating, 0);
      const count = baseCount + extra.length;
      return {
        ...p,
        reviews: mergedReviews,
        reviewsCount: count,
        rating: Number(((baseSum + extraSum) / Math.max(1, count)).toFixed(1))
      };
    });
  }

  async function init() {
    // Detect live Node.js API only on localhost/same-origin dynamic servers (never fail loudly on GitHub Pages)
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 1200);
      const res = await fetch('/api/health', { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const json = await res.json();
        if (json && json.ok) {
          mode = 'api';
          return mode;
        }
      }
    } catch {
      // Fall back to static mode
    }
    mode = 'static';
    return mode;
  }

  async function getStorefront() {
    if (mode === 'api') {
      return request('/api/storefront');
    }
    const seed = await loadSeed();
    return {
      collections: seed.collections || [],
      categories: seed.categories || [],
      promoCodes: seed.promoCodes || [],
      products: mergeLocalProductsAndReviews(seed.products || [])
    };
  }

  async function validatePromo(code, subtotal) {
    if (mode === 'api') {
      return request('/api/promo/validate', {
        method: 'POST',
        body: JSON.stringify({ code, subtotal })
      });
    }
    const seed = await loadSeed();
    const upper = String(code || '').trim().toUpperCase();
    const found = (seed.promoCodes || []).find((c) => c.code === upper);
    if (!found) throw new Error('Invalid code. Try DRIP10, WELCOME15, FLAT300, or FREESHIP.');
    if (subtotal < found.minOrder) throw new Error(`Minimum order ₹${found.minOrder} required for ${found.code}.`);
    return { valid: true, promo: found };
  }

  async function addProduct(payload) {
    if (mode === 'api') {
      return request('/api/products', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    }
    const price = Number(payload.price);
    const product = {
      id: 'local-' + Date.now(),
      name: String(payload.name || '').trim(),
      cat: payload.cat || 'Fashion',
      collection: payload.collection || 'cyber-night',
      price: Math.round(price),
      old: Math.max(Math.round(price), Math.round(Number(payload.old) || price * 1.3)),
      rating: 4.9,
      reviewsCount: 1,
      stock: 20,
      badge: 'NEW DROP',
      flashDeal: false,
      variants: ['S', 'M', 'L', 'XL'],
      description: String(payload.description || 'New limited-run Drip Street release.').trim(),
      img: String(payload.img || 'assets/drop-cyber.jpg').trim(),
      reviews: []
    };
    const custom = readLS(LS.customProducts, []);
    custom.unshift(product);
    writeLS(LS.customProducts, custom);
    return { product };
  }

  async function addReview(productId, payload) {
    if (mode === 'api') {
      return request(`/api/products/${encodeURIComponent(productId)}/reviews`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    }
    const review = {
      author: String(payload.author || 'Verified Buyer').trim().slice(0, 40),
      rating: Math.max(1, Math.min(5, Math.round(Number(payload.rating) || 5))),
      comment: String(payload.comment || '').trim().slice(0, 400),
      date: new Date().toISOString().slice(0, 10)
    };
    const map = readLS(LS.reviews, {});
    map[productId] = [review, ...(map[productId] || [])];
    writeLS(LS.reviews, map);
    return { review };
  }

  async function register(name, email, password) {
    if (mode === 'api') {
      const data = await request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });
      localStorage.setItem(LS.token, data.token);
      writeLS(LS.user, data.user);
      return data;
    }
    const users = readLS(LS.users, []);
    const cleanEmail = String(email).trim().toLowerCase();
    if (users.some((u) => u.email === cleanEmail)) {
      throw new Error('An account with this email already exists.');
    }
    const user = { id: 'u-' + Date.now(), name: name.trim(), email: cleanEmail };
    users.push({ ...user, password });
    writeLS(LS.users, users);
    localStorage.setItem(LS.token, 'local-' + user.id);
    writeLS(LS.user, user);
    return { token: 'local-' + user.id, user };
  }

  async function login(email, password) {
    if (mode === 'api') {
      const data = await request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      localStorage.setItem(LS.token, data.token);
      writeLS(LS.user, data.user);
      return data;
    }
    const users = readLS(LS.users, []);
    const cleanEmail = String(email).trim().toLowerCase();
    const match = users.find((u) => u.email === cleanEmail && u.password === password);
    if (!match) throw new Error('Invalid email or password (register first on static demo).');
    const user = { id: match.id, name: match.name, email: match.email };
    localStorage.setItem(LS.token, 'local-' + user.id);
    writeLS(LS.user, user);
    return { token: 'local-' + user.id, user };
  }

  function logout() {
    localStorage.removeItem(LS.token);
    localStorage.removeItem(LS.user);
  }

  function getSavedUser() {
    return readLS(LS.user, null);
  }

  async function placeOrder(payload) {
    if (mode === 'api') {
      return request('/api/orders', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    }
    const order = {
      id: 'DS-' + Math.floor(100000 + Math.random() * 900000),
      ...payload,
      status: 'Confirmed',
      createdAt: new Date().toISOString()
    };
    const orders = readLS(LS.orders, []);
    orders.unshift(order);
    writeLS(LS.orders, orders);
    return { order };
  }

  async function getOrders() {
    if (mode === 'api') {
      return request('/api/orders');
    }
    return { orders: readLS(LS.orders, []) };
  }

  async function subscribeNewsletter(email) {
    if (mode === 'api') {
      return request('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email })
      });
    }
    const list = readLS(LS.newsletter, []);
    if (!list.includes(email)) {
      list.push(email);
      writeLS(LS.newsletter, list);
    }
    return { ok: true, message: 'Subscribed! Use code DRIP10 for 10% off.' };
  }

  global.DripAPI = {
    init,
    getMode: () => mode,
    getStorefront,
    validatePromo,
    addProduct,
    addReview,
    register,
    login,
    logout,
    getSavedUser,
    placeOrder,
    getOrders,
    subscribeNewsletter
  };
})(window);
