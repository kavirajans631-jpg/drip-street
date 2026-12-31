/* DRIP STREET Storefront Application Controller */
(function () {
  'use strict';

  const ICONS = {
    shirt: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>',
    footprints: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/></svg>',
    headphones: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>',
    watch: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="6"/><polyline points="12 10 12 12 13 13"/><path d="m16.13 7.66-.81-4.05a2 2 0 0 0-2-1.61h-2.68a2 2 0 0 0-2 1.61l-.78 4.05"/><path d="m7.88 16.36.8 4a2 2 0 0 0 2 1.61h2.72a2 2 0 0 0 2-1.61l.81-4.05"/></svg>',
    sparkles: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg>',
    lamp: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2h8l4 10H4L8 2Z"/><path d="M12 12v6"/><path d="M8 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H8Z"/></svg>',
    bag: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    glasses: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="15" r="4"/><circle cx="18" cy="15" r="4"/><path d="M14 15a2 2 0 0 0-2-2 2 2 0 0 0-2 2"/><path d="M2.5 13 5 7c.7-1.3 1.4-2 3-2"/><path d="M21.5 13 19 7c-.7-1.3-1.5-2-3-2"/></svg>',
    heart: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
    heartOutline: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>'
  };

  const state = {
    collections: [],
    categories: [],
    products: [],
    promoCodes: [],
    cart: loadJSON('ds_cart', []),
    wishlist: loadJSON('ds_wish', []),
    activeCategory: 'All',
    activeCollection: 'All',
    searchQuery: '',
    maxPrice: 0,
    sortBy: 'featured',
    appliedPromo: null,
    user: null,
    authTab: 'login'
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore
    }
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatINR(num) {
    return '₹' + Number(num || 0).toLocaleString('en-IN');
  }

  function discountPct(p) {
    if (!p.old || p.old <= p.price) return 0;
    return Math.round(((p.old - p.price) / p.old) * 100);
  }

  function fallbackImg(title) {
    const label = encodeURIComponent(String(title || 'DRIP STREET').slice(0, 22));
    return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='450' viewBox='0 0 600 450'><rect width='600' height='450' fill='%23161020'/><text x='50%25' y='50%25' fill='%23d97aff' font-family='sans-serif' font-size='26' font-weight='bold' text-anchor='middle' dominant-baseline='middle'>${label}</text></svg>`;
  }

  function toast(message, isError = false) {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' error' : '');
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  function getFilteredProducts() {
    const q = state.searchQuery.trim().toLowerCase();
    const list = state.products.filter((p) => {
      if (state.activeCategory !== 'All' && p.cat !== state.activeCategory) return false;
      if (state.activeCollection !== 'All' && p.collection !== state.activeCollection) return false;
      if (state.maxPrice > 0 && p.price > state.maxPrice) return false;
      if (q) {
        const hay = `${p.name} ${p.cat} ${p.description || ''} ${p.badge || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (state.sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (state.sortBy === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else if (state.sortBy === 'discount') list.sort((a, b) => discountPct(b) - discountPct(a));

    return list;
  }

  function renderCollections() {
    const grid = document.getElementById('collectionsGrid');
    grid.innerHTML = state.collections.map((c) => {
      const count = state.products.filter((p) => p.collection === c.id).length;
      return `
        <button class="collection-card" data-select-col="${esc(c.id)}">
          <img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy" />
          <div class="collection-overlay">
            <span class="collection-tag">${esc(c.tag)}</span>
            <h3>${esc(c.name)}</h3>
            <p>${esc(c.description)}</p>
            <span class="collection-meta">${count} Items &nbsp;&rarr;</span>
          </div>
        </button>`;
    }).join('');
  }

  function renderCategories() {
    const grid = document.getElementById('categoriesGrid');
    document.getElementById('categoryMeta').textContent = `${state.categories.length} Departments`;
    grid.innerHTML = state.categories.map((c) => {
      const count = state.products.filter((p) => p.cat === c.id).length;
      const active = state.activeCategory === c.id ? ' active' : '';
      return `
        <button class="category-card${active}" data-select-cat="${esc(c.id)}">
          <div class="category-icon">${ICONS[c.icon] || ICONS.sparkles}</div>
          <div>
            <h3>${esc(c.label)}</h3>
            <p>${esc(c.subtitle)}</p>
          </div>
          <span class="category-count">${count}</span>
        </button>`;
    }).join('');
  }

  function renderFilterPills() {
    const wrap = document.getElementById('filterPills');
    const pills = ['All', ...state.categories.map((c) => c.id)];
    wrap.innerHTML = pills.map((id) => {
      const label = id === 'All' ? 'All' : (state.categories.find((c) => c.id === id)?.label || id);
      const active = state.activeCategory === id ? ' active' : '';
      return `<button class="pill${active}" data-select-cat="${esc(id)}">${esc(label)}</button>`;
    }).join('');

    document.querySelectorAll('[data-nav-cat]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.navCat === state.activeCategory);
    });
  }

  function productCardHTML(p) {
    const wished = state.wishlist.includes(p.id);
    const pct = discountPct(p);
    const safeFb = fallbackImg(p.name).replace(/"/g, '&quot;');
    return `
      <article class="product-card">
        <div class="product-media" data-quick-view="${esc(p.id)}">
          <img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" onerror="this.onerror=null;this.src=&quot;${safeFb}&quot;" />
          <div class="product-badges">
            ${p.badge ? `<span class="tag">${esc(p.badge)}</span>` : ''}
            ${pct > 0 ? `<span class="tag tag-discount">-${pct}%</span>` : ''}
          </div>
          <button class="wish-toggle${wished ? ' active' : ''}" data-wish="${esc(p.id)}" aria-label="${wished ? 'Remove from wishlist' : 'Add to wishlist'}">
            ${wished ? ICONS.heart : ICONS.heartOutline}
          </button>
        </div>
        <div class="product-body">
          <span class="product-cat">${esc(p.cat)}</span>
          <h3 class="product-title" data-quick-view="${esc(p.id)}">${esc(p.name)}</h3>
          <div class="product-rating">
            <span class="star-fill">★</span>
            <strong>${esc(p.rating)}</strong>
            <span>(${Number(p.reviewsCount || 0).toLocaleString('en-IN')})</span>
          </div>
          <div class="product-price-row">
            <span class="price-now">${formatINR(p.price)}</span>
            ${p.old > p.price ? `<span class="price-old">${formatINR(p.old)}</span>` : ''}
            ${pct > 0 ? `<span class="price-off">${pct}% off</span>` : ''}
          </div>
          <div class="product-actions">
            <button class="btn btn-primary" data-add-cart="${esc(p.id)}">Add to Cart</button>
            <button class="quick-btn" data-quick-view="${esc(p.id)}">View</button>
          </div>
        </div>
      </article>`;
  }

  function renderDeals() {
    const deals = state.products.filter((p) => p.flashDeal).slice(0, 4);
    document.getElementById('dealsGrid').innerHTML = deals.map(productCardHTML).join('');
  }

  function renderProducts() {
    const list = getFilteredProducts();
    const grid = document.getElementById('productsGrid');
    const heading = document.getElementById('catalogHeading');
    const hasFilter = state.activeCategory !== 'All' || state.activeCollection !== 'All' || state.searchQuery || state.maxPrice > 0;

    if (state.activeCollection !== 'All') {
      const col = state.collections.find((c) => c.id === state.activeCollection);
      heading.textContent = col ? col.name : 'Collection';
    } else if (state.activeCategory !== 'All') {
      heading.textContent = state.activeCategory;
    } else if (state.searchQuery) {
      heading.textContent = `Results for "${state.searchQuery}"`;
    } else {
      heading.textContent = 'Trending Products';
    }

    document.getElementById('resultCount').textContent = `${list.length} item${list.length === 1 ? '' : 's'}`;
    document.getElementById('clearFiltersBtn').hidden = !hasFilter;

    if (!list.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>No matching drops found</h3>
          <p>Try clearing your filters or searching a different keyword.</p>
          <button class="btn btn-primary btn-sm" id="emptyResetBtn">Reset Filters</button>
        </div>`;
      const btn = document.getElementById('emptyResetBtn');
      if (btn) btn.addEventListener('click', resetFilters);
      return;
    }

    grid.innerHTML = list.map(productCardHTML).join('');
  }

  function calcCartTotals() {
    let subtotal = 0;
    const enriched = state.cart
      .map((item) => {
        const product = state.products.find((p) => p.id === item.id);
        if (!product) return null;
        const lineTotal = product.price * item.qty;
        subtotal += lineTotal;
        return { ...item, product, lineTotal };
      })
      .filter(Boolean);

    let discount = 0;
    let freeShipPromo = false;
    if (state.appliedPromo && subtotal >= (state.appliedPromo.minOrder || 0)) {
      if (state.appliedPromo.type === 'percent') {
        discount = Math.round((subtotal * state.appliedPromo.value) / 100);
      } else if (state.appliedPromo.type === 'flat') {
        discount = Math.min(subtotal, state.appliedPromo.value);
      } else if (state.appliedPromo.type === 'shipping') {
        freeShipPromo = true;
      }
    }

    const shipping = subtotal === 0 ? 0 : (subtotal >= 999 || freeShipPromo ? 0 : 99);
    const total = Math.max(0, subtotal - discount + shipping);
    return { enriched, subtotal, discount, shipping, total };
  }

  function updateBadges() {
    const qty = state.cart.reduce((s, i) => s + i.qty, 0);
    document.getElementById('cartCount').textContent = qty;
    document.getElementById('cartDrawerCount').textContent = `(${qty})`;
    document.getElementById('wishCount').textContent = state.wishlist.length;
    document.getElementById('wishDrawerCount').textContent = `(${state.wishlist.length})`;
    document.getElementById('accountLabel').textContent = state.user ? state.user.name.split(' ')[0] : 'Sign In';
  }

  function renderCart() {
    const { enriched, subtotal, discount, shipping, total } = calcCartTotals();
    const wrap = document.getElementById('cartItems');

    // Free shipping progress bar
    const remain = Math.max(0, 999 - subtotal);
    const pct = Math.min(100, Math.round((subtotal / 999) * 100));
    document.getElementById('freeShipBar').style.width = `${pct}%`;
    document.getElementById('freeShipText').innerHTML = subtotal === 0
      ? 'Add <strong>₹999</strong> worth of items for FREE delivery!'
      : remain === 0
        ? '🎉 You unlocked <strong>FREE Express Shipping!</strong>'
        : `Add <strong>${formatINR(remain)}</strong> more for FREE shipping!`;

    if (!enriched.length) {
      wrap.innerHTML = `
        <div class="empty-state" style="padding:38px 16px">
          <h3>Your cart is empty</h3>
          <p>Add some streetwear drops, sneakers, or tech gear to get started.</p>
        </div>`;
    } else {
      wrap.innerHTML = enriched.map(({ id, qty, variant, product, lineTotal }) => `
        <div class="drawer-item">
          <img src="${esc(product.img)}" alt="${esc(product.name)}" />
          <div class="drawer-item-info">
            <h4>${esc(product.name)}</h4>
            <p class="drawer-item-meta">${esc(variant)} · ${formatINR(product.price)}</p>
            <div class="drawer-item-row">
              <div class="qty-control">
                <button data-qty-dec="${esc(id)}" data-qty-var="${esc(variant)}" aria-label="Decrease quantity">−</button>
                <span>${qty}</span>
                <button data-qty-inc="${esc(id)}" data-qty-var="${esc(variant)}" aria-label="Increase quantity">+</button>
              </div>
              <strong>${formatINR(lineTotal)}</strong>
              <button class="remove-btn" data-remove-cart="${esc(id)}" data-remove-var="${esc(variant)}">Remove</button>
            </div>
          </div>
        </div>`).join('');
    }

    document.getElementById('cartSubtotal').textContent = formatINR(subtotal);
    const discRow = document.getElementById('cartDiscountRow');
    discRow.hidden = discount <= 0;
    document.getElementById('cartDiscount').textContent = `-${formatINR(discount)}`;
    document.getElementById('cartShipping').textContent = shipping === 0 && subtotal > 0 ? 'FREE' : formatINR(shipping);
    document.getElementById('cartTotal').textContent = formatINR(total);
    document.getElementById('coPayable').textContent = formatINR(total);

    const promoMsg = document.getElementById('promoMessage');
    if (state.appliedPromo && subtotal >= state.appliedPromo.minOrder) {
      promoMsg.hidden = false;
      promoMsg.textContent = `Applied ${state.appliedPromo.code}: ${state.appliedPromo.description}`;
    } else {
      promoMsg.hidden = true;
    }

    document.getElementById('checkoutBtn').disabled = enriched.length === 0;
    updateBadges();
  }

  function renderWishlist() {
    const wrap = document.getElementById('wishlistItems');
    const items = state.wishlist
      .map((id) => state.products.find((p) => p.id === id))
      .filter(Boolean);

    if (!items.length) {
      wrap.innerHTML = `
        <div class="empty-state" style="padding:38px 16px">
          <h3>No saved favorites yet</h3>
          <p>Tap the heart icon on any product to save it here.</p>
        </div>`;
      updateBadges();
      return;
    }

    wrap.innerHTML = items.map((p) => `
      <div class="drawer-item">
        <img src="${esc(p.img)}" alt="${esc(p.name)}" />
        <div class="drawer-item-info">
          <h4>${esc(p.name)}</h4>
          <p class="drawer-item-meta">${formatINR(p.price)} · ${esc(p.cat)}</p>
          <div class="drawer-item-row">
            <button class="btn btn-primary btn-sm" data-move-cart="${esc(p.id)}">Move to Cart</button>
            <button class="remove-btn" data-wish="${esc(p.id)}">Remove</button>
          </div>
        </div>
      </div>`).join('');
    updateBadges();
  }

  function addToCart(productId, variant) {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;
    const chosen = variant || (product.variants && product.variants[0]) || 'Standard';
    const existing = state.cart.find((i) => i.id === productId && i.variant === chosen);
    if (existing) existing.qty = Math.min(20, existing.qty + 1);
    else state.cart.push({ id: productId, variant: chosen, qty: 1 });
    saveJSON('ds_cart', state.cart);
    renderCart();
    toast(`Added ${product.name} (${chosen}) to cart`);
  }

  function toggleWish(productId) {
    const idx = state.wishlist.indexOf(productId);
    if (idx >= 0) {
      state.wishlist.splice(idx, 1);
      toast('Removed from wishlist');
    } else {
      state.wishlist.push(productId);
      toast('Saved to wishlist');
    }
    saveJSON('ds_wish', state.wishlist);
    renderDeals();
    renderProducts();
    renderWishlist();
  }

  function closeAllOverlays() {
    document.getElementById('backdrop').hidden = true;
    ['cartDrawer', 'wishlistDrawer', 'productModal', 'checkoutModal', 'accountModal', 'sellModal'].forEach((id) => {
      document.getElementById(id).hidden = true;
    });
  }

  function openOverlay(id) {
    closeAllOverlays();
    document.getElementById('backdrop').hidden = false;
    document.getElementById(id).hidden = false;
  }

  function openQuickView(productId) {
    const p = state.products.find((x) => x.id === productId);
    if (!p) return;
    let selectedVariant = (p.variants && p.variants[0]) || 'Standard';
    const pct = discountPct(p);
    const body = document.getElementById('productModalBody');

    const renderBody = () => {
      const reviews = p.reviews || [];
      body.innerHTML = `
        <div class="pm-grid">
          <img class="pm-img" src="${esc(p.img)}" alt="${esc(p.name)}" />
          <div class="pm-info">
            <span class="product-cat">${esc(p.cat)} · ${esc(p.badge || 'IN STOCK')}</span>
            <h2 id="pmTitle">${esc(p.name)}</h2>
            <div class="product-rating">
              <span class="star-fill">★★★★★</span>
              <strong>${esc(p.rating)}</strong>
              <span>(${Number(p.reviewsCount || 0).toLocaleString('en-IN')} reviews) · ${p.stock || 20} in stock</span>
            </div>
            <div class="product-price-row">
              <span class="price-now" style="font-size:1.5rem">${formatINR(p.price)}</span>
              ${p.old > p.price ? `<span class="price-old">${formatINR(p.old)}</span>` : ''}
              ${pct > 0 ? `<span class="price-off">${pct}% OFF</span>` : ''}
            </div>
            <p class="pm-desc">${esc(p.description)}</p>
            <p class="muted-meta" style="font-weight:600">Select Option / Size:</p>
            <div class="variant-group">
              ${(p.variants || ['Standard']).map((v) =>
                `<button class="variant-pill${v === selectedVariant ? ' active' : ''}" data-pick-var="${esc(v)}">${esc(v)}</button>`
              ).join('')}
            </div>
            <div style="display:flex;gap:10px">
              <button class="btn btn-primary" style="flex:1" id="pmAddBtn">Add to Cart — ${formatINR(p.price)}</button>
              <button class="btn btn-outline" data-wish="${esc(p.id)}">${state.wishlist.includes(p.id) ? 'Saved ♥' : 'Save ♡'}</button>
            </div>
          </div>
        </div>
        <div class="reviews-box">
          <h3>Customer Reviews (${reviews.length})</h3>
          <form id="reviewForm" class="form-stack" style="margin:12px 0 16px">
            <div class="form-row-2">
              <input type="text" id="revAuthor" placeholder="Your name" value="${esc(state.user?.name || '')}" style="background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:9px 12px" />
              <select id="revRating" style="background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:9px 12px">
                <option value="5">★★★★★ (5/5)</option>
                <option value="4">★★★★ (4/5)</option>
                <option value="3">★★★ (3/5)</option>
              </select>
            </div>
            <div style="display:flex;gap:8px">
              <input type="text" id="revComment" required placeholder="Share your experience with this product..." style="flex:1;background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:9px 12px" />
              <button type="submit" class="btn btn-outline btn-sm">Post</button>
            </div>
          </form>
          ${reviews.length
            ? reviews.map((r) => `
              <div class="review-item">
                <header><strong>${esc(r.author)}</strong><span class="star-fill">${'★'.repeat(r.rating)}</span></header>
                <p>${esc(r.comment)}</p>
                <small class="muted-meta">${esc(r.date)}</small>
              </div>`).join('')
            : '<p class="muted-meta">No reviews yet. Be the first to review this drop!</p>'}
        </div>`;

      body.querySelectorAll('[data-pick-var]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedVariant = btn.dataset.pickVar;
          renderBody();
        });
      });

      document.getElementById('pmAddBtn').addEventListener('click', () => {
        addToCart(p.id, selectedVariant);
        openOverlay('cartDrawer');
      });

      document.getElementById('reviewForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const author = document.getElementById('revAuthor').value.trim() || 'Verified Buyer';
        const rating = Number(document.getElementById('revRating').value);
        const comment = document.getElementById('revComment').value.trim();
        if (!comment) return;
        try {
          const res = await DripAPI.addReview(p.id, { author, rating, comment });
          p.reviews = [res.review, ...(p.reviews || [])];
          p.reviewsCount = (p.reviewsCount || 0) + 1;
          toast('Review posted! Thank you.');
          renderProducts();
          renderBody();
        } catch (err) {
          toast(err.message, true);
        }
      });
    };

    renderBody();
    openOverlay('productModal');
  }

  async function renderAccountModal() {
    const body = document.getElementById('accountModalBody');
    if (state.user) {
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;padding:14px;background:var(--surface);border-radius:12px;border:1px solid var(--border)">
          <div>
            <strong>${esc(state.user.name)}</strong>
            <div class="muted-meta">${esc(state.user.email)}</div>
          </div>
          <button class="btn btn-outline btn-sm" id="logoutBtn">Log Out</button>
        </div>
        <h3>Recent Orders</h3>
        <div id="ordersList"><p class="muted-meta" style="margin-top:8px">Loading orders...</p></div>`;

      document.getElementById('logoutBtn').addEventListener('click', () => {
        DripAPI.logout();
        state.user = null;
        updateBadges();
        toast('Signed out');
        renderAccountModal();
      });

      try {
        const { orders } = await DripAPI.getOrders();
        const list = document.getElementById('ordersList');
        if (!orders.length) {
          list.innerHTML = '<p class="muted-meta" style="margin-top:8px">No orders placed yet. Grab your first drop!</p>';
        } else {
          list.innerHTML = orders.map((o) => `
            <div class="order-card">
              <div class="order-card-head">
                <strong>Order ${esc(o.id)}</strong>
                <span class="status-pill">${esc(o.status || 'Confirmed')}</span>
              </div>
              <div class="muted-meta">${(o.items || []).length} item(s) · ${esc(o.paymentMethod || 'UPI')} · <strong>${formatINR(o.total)}</strong></div>
            </div>`).join('');
        }
      } catch (err) {
        document.getElementById('ordersList').innerHTML = `<p class="muted-meta">${esc(err.message)}</p>`;
      }
      return;
    }

    body.innerHTML = `
      <div class="auth-tabs">
        <button class="pill${state.authTab === 'login' ? ' active' : ''}" id="tabLogin">Sign In</button>
        <button class="pill${state.authTab === 'register' ? ' active' : ''}" id="tabRegister">Create Account</button>
      </div>
      <form id="authForm" class="form-stack">
        ${state.authTab === 'register' ? `
          <label class="field">
            <span>Full Name *</span>
            <input type="text" id="authName" required placeholder="Karthik Raj" />
          </label>` : ''}
        <label class="field">
          <span>Email *</span>
          <input type="email" id="authEmail" required placeholder="you@example.com" />
        </label>
        <label class="field">
          <span>Password *</span>
          <input type="password" id="authPass" required minlength="6" placeholder="Min 6 characters" />
        </label>
        <button type="submit" class="btn btn-primary btn-block">${state.authTab === 'login' ? 'Sign In' : 'Create Account'}</button>
      </form>`;

    document.getElementById('tabLogin').addEventListener('click', () => { state.authTab = 'login'; renderAccountModal(); });
    document.getElementById('tabRegister').addEventListener('click', () => { state.authTab = 'register'; renderAccountModal(); });
    document.getElementById('authForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('authEmail').value.trim();
      const pass = document.getElementById('authPass').value;
      try {
        const res = state.authTab === 'login'
          ? await DripAPI.login(email, pass)
          : await DripAPI.register(document.getElementById('authName').value.trim(), email, pass);
        state.user = res.user;
        updateBadges();
        toast(`Welcome, ${res.user.name}!`);
        renderAccountModal();
      } catch (err) {
        toast(err.message, true);
      }
    });
  }

  function resetFilters() {
    state.activeCategory = 'All';
    state.activeCollection = 'All';
    state.searchQuery = '';
    state.maxPrice = 0;
    state.sortBy = 'featured';
    document.getElementById('searchInput').value = '';
    document.getElementById('searchClear').hidden = true;
    document.getElementById('priceFilter').value = '0';
    document.getElementById('sortSelect').value = 'featured';
    renderCategories();
    renderFilterPills();
    renderProducts();
  }

  function startCountdown() {
    let remaining = 8 * 3600 + 42 * 60 + 19;
    const h = document.getElementById('cdHours');
    const m = document.getElementById('cdMins');
    const s = document.getElementById('cdSecs');
    setInterval(() => {
      remaining = remaining > 0 ? remaining - 1 : 12 * 3600;
      const hrs = Math.floor(remaining / 3600);
      const mins = Math.floor((remaining % 3600) / 60);
      const secs = remaining % 60;
      h.textContent = String(hrs).padStart(2, '0');
      m.textContent = String(mins).padStart(2, '0');
      s.textContent = String(secs).padStart(2, '0');
    }, 1000);
  }

  function bindEvents() {
    document.getElementById('promoClose').addEventListener('click', () => {
      document.getElementById('promoBar').hidden = true;
    });

    const searchInput = document.getElementById('searchInput');
    const searchClear = document.getElementById('searchClear');
    searchInput.addEventListener('input', () => {
      state.searchQuery = searchInput.value;
      searchClear.hidden = !state.searchQuery;
      renderProducts();
    });
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      state.searchQuery = '';
      searchClear.hidden = true;
      renderProducts();
    });

    document.getElementById('priceFilter').addEventListener('change', (e) => {
      state.maxPrice = Number(e.target.value) || 0;
      renderProducts();
    });
    document.getElementById('sortSelect').addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderProducts();
    });
    document.getElementById('clearFiltersBtn').addEventListener('click', resetFilters);
    document.getElementById('resetCollectionBtn').addEventListener('click', () => {
      state.activeCollection = 'All';
      state.activeCategory = 'All';
      renderCategories();
      renderFilterPills();
      renderProducts();
      document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
    });

    document.getElementById('cartBtn').addEventListener('click', () => { renderCart(); openOverlay('cartDrawer'); });
    document.getElementById('wishlistBtn').addEventListener('click', () => { renderWishlist(); openOverlay('wishlistDrawer'); });
    document.getElementById('accountBtn').addEventListener('click', () => { renderAccountModal(); openOverlay('accountModal'); });
    document.getElementById('openSellBtn').addEventListener('click', () => openOverlay('sellModal'));
    document.getElementById('checkoutBtn').addEventListener('click', () => {
      const { total } = calcCartTotals();
      document.getElementById('coPayable').textContent = formatINR(total);
      document.getElementById('checkoutForm').hidden = false;
      document.getElementById('checkoutConfirm').hidden = true;
      if (state.user) {
        document.getElementById('coName').value = state.user.name || '';
        document.getElementById('coEmail').value = state.user.email || '';
      }
      openOverlay('checkoutModal');
    });

    document.getElementById('backdrop').addEventListener('click', closeAllOverlays);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllOverlays();
    });

    // Global delegated clicks
    document.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('[data-close-all]');
      if (closeBtn) return closeAllOverlays();

      const catBtn = e.target.closest('[data-select-cat], [data-nav-cat], [data-footer-cat]');
      if (catBtn) {
        const cat = catBtn.dataset.selectCat || catBtn.dataset.navCat || catBtn.dataset.footerCat;
        state.activeCategory = cat;
        state.activeCollection = 'All';
        renderCategories();
        renderFilterPills();
        renderProducts();
        document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
        return;
      }

      const colBtn = e.target.closest('[data-select-col], [data-footer-col]');
      if (colBtn) {
        state.activeCollection = colBtn.dataset.selectCol || colBtn.dataset.footerCol;
        state.activeCategory = 'All';
        renderCategories();
        renderFilterPills();
        renderProducts();
        document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
        return;
      }

      const wishBtn = e.target.closest('[data-wish]');
      if (wishBtn) {
        e.stopPropagation();
        toggleWish(wishBtn.dataset.wish);
        return;
      }

      const addBtn = e.target.closest('[data-add-cart]');
      if (addBtn) {
        e.stopPropagation();
        addToCart(addBtn.dataset.addCart);
        return;
      }

      const moveBtn = e.target.closest('[data-move-cart]');
      if (moveBtn) {
        addToCart(moveBtn.dataset.moveCart);
        const idx = state.wishlist.indexOf(moveBtn.dataset.moveCart);
        if (idx >= 0) state.wishlist.splice(idx, 1);
        saveJSON('ds_wish', state.wishlist);
        renderWishlist();
        renderDeals();
        renderProducts();
        return;
      }

      const incBtn = e.target.closest('[data-qty-inc]');
      if (incBtn) {
        const item = state.cart.find((i) => i.id === incBtn.dataset.qtyInc && i.variant === incBtn.dataset.qtyVar);
        if (item) item.qty = Math.min(20, item.qty + 1);
        saveJSON('ds_cart', state.cart);
        renderCart();
        return;
      }

      const decBtn = e.target.closest('[data-qty-dec]');
      if (decBtn) {
        const idx = state.cart.findIndex((i) => i.id === decBtn.dataset.qtyDec && i.variant === decBtn.dataset.qtyVar);
        if (idx >= 0) {
          state.cart[idx].qty--;
          if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
        }
        saveJSON('ds_cart', state.cart);
        renderCart();
        return;
      }

      const remBtn = e.target.closest('[data-remove-cart]');
      if (remBtn) {
        state.cart = state.cart.filter((i) => !(i.id === remBtn.dataset.removeCart && i.variant === remBtn.dataset.removeVar));
        saveJSON('ds_cart', state.cart);
        renderCart();
        return;
      }

      const qvBtn = e.target.closest('[data-quick-view]');
      if (qvBtn) {
        openQuickView(qvBtn.dataset.quickView);
      }
    });

    // Promo code form
    document.getElementById('promoForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = document.getElementById('promoInput').value.trim();
      if (!code) return;
      const { subtotal } = calcCartTotals();
      try {
        const res = await DripAPI.validatePromo(code, subtotal);
        state.appliedPromo = res.promo;
        renderCart();
        toast(`Promo ${res.promo.code} applied!`);
      } catch (err) {
        state.appliedPromo = null;
        renderCart();
        toast(err.message, true);
      }
    });

    // Checkout form
    document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const summary = calcCartTotals();
      if (!summary.enriched.length) return;
      const paymentMethod = document.querySelector('input[name="payment"]:checked')?.value || 'UPI';
      const payload = {
        customer: {
          name: document.getElementById('coName').value.trim(),
          phone: document.getElementById('coPhone').value.trim(),
          email: document.getElementById('coEmail').value.trim(),
          address: document.getElementById('coAddress').value.trim(),
          city: document.getElementById('coCity').value.trim(),
          pincode: document.getElementById('coPincode').value.trim()
        },
        paymentMethod,
        promoCode: state.appliedPromo?.code || null,
        items: state.cart,
        subtotal: summary.subtotal,
        discount: summary.discount,
        shipping: summary.shipping,
        total: summary.total
      };
      try {
        const { order } = await DripAPI.placeOrder(payload);
        state.cart = [];
        state.appliedPromo = null;
        saveJSON('ds_cart', state.cart);
        renderCart();
        e.target.reset();
        document.getElementById('checkoutForm').hidden = true;
        document.getElementById('checkoutConfirm').hidden = false;
        document.getElementById('checkoutConfirmText').innerHTML = `Order ID <strong>${esc(order.id)}</strong> · Paid via ${esc(paymentMethod)} · Total <strong>${formatINR(order.total)}</strong>`;
        toast(`Order ${order.id} placed successfully!`);
      } catch (err) {
        toast(err.message, true);
      }
    });

    // Seller Add Product form
    document.getElementById('sellForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('sellName').value.trim(),
        cat: document.getElementById('sellCat').value,
        collection: document.getElementById('sellCol').value,
        price: Number(document.getElementById('sellPrice').value),
        old: Number(document.getElementById('sellOld').value) || undefined,
        img: document.getElementById('sellImg').value.trim() || 'assets/drop-cyber.jpg',
        description: document.getElementById('sellDesc').value.trim()
      };
      try {
        const { product } = await DripAPI.addProduct(payload);
        state.products.unshift(product);
        renderCollections();
        renderCategories();
        renderProducts();
        e.target.reset();
        closeAllOverlays();
        toast(`Published "${product.name}"!`);
      } catch (err) {
        toast(err.message, true);
      }
    });

    // Newsletter form
    document.getElementById('newsletterForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('newsletterEmail').value.trim();
      try {
        const res = await DripAPI.subscribeNewsletter(email);
        e.target.reset();
        toast(res.message || 'Subscribed!');
      } catch (err) {
        toast(err.message, true);
      }
    });
  }

  async function bootstrap() {
    const mode = await DripAPI.init();
    const badge = document.getElementById('backendStatus');
    if (mode === 'api') {
      badge.textContent = 'LIVE API';
      badge.title = 'Connected to Node.js REST API backend';
    } else {
      badge.textContent = 'DEMO MODE';
      badge.classList.add('static-mode');
      badge.title = 'Running statically with localStorage persistence (GitHub Pages compatible)';
    }

    state.user = DripAPI.getSavedUser();
    const data = await DripAPI.getStorefront();
    state.collections = data.collections || [];
    state.categories = data.categories || [];
    state.products = data.products || [];
    state.promoCodes = data.promoCodes || [];

    renderCollections();
    renderCategories();
    renderFilterPills();
    renderDeals();
    renderProducts();
    renderCart();
    renderWishlist();
    bindEvents();
    startCountdown();
  }

  bootstrap().catch((err) => {
    console.error('DRIP STREET init error:', err);
    toast('Failed to load storefront data', true);
  });
})();
