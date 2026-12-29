(() => {
  const PRODUCTS = window.NEXUS_PRODUCTS || [];
  const CATEGORIES = [
    "All",
    "Games",
    "Consoles",
    "Controllers & Peripherals",
    "Audio & Displays",
    "Chairs & Bundles",
  ];
  const PROMOS = {
    NEXUS10: { type: "percent", value: 10, minSubtotal: 0, label: "10% off applied (NEXUS10)" },
    GAMER500: { type: "flat", value: 500, minSubtotal: 3000, label: "₹500 off applied (GAMER500)" },
  };
  const FREE_SHIPPING_THRESHOLD = 2999;
  const SHIPPING_FEE = 149;

  const STORAGE_CART = "nexus_gear_cart_v1";
  const STORAGE_WISH = "nexus_gear_wish_v1";

  const state = {
    category: "All",
    platform: "All",
    sort: "featured",
    query: "",
    wishlistOnly: false,
    promoCode: "",
    cart: loadJson(STORAGE_CART, {}),
    wishlist: new Set(loadJson(STORAGE_WISH, [])),
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_CART, JSON.stringify(state.cart));
      localStorage.setItem(STORAGE_WISH, JSON.stringify([...state.wishlist]));
    } catch {
      // Ignore storage quota issues in restricted browsers.
    }
  }

  function esc(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function formatINR(amount) {
    return "₹" + Math.round(amount).toLocaleString("en-IN");
  }

  function discountPct(product) {
    return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  }

  function productIconSvg(kind) {
    const icons = {
      game: `<svg viewBox="0 0 96 96" fill="none"><rect x="18" y="10" width="60" height="76" rx="8" fill="#0b1020" fill-opacity="0.72" stroke="#ffffff" stroke-opacity="0.65" stroke-width="2.5"/><rect x="24" y="20" width="48" height="44" rx="4" fill="#ffffff" fill-opacity="0.12"/><polygon points="43,32 60,42 43,52" fill="#00e5ff"/><rect x="28" y="71" width="40" height="6" rx="3" fill="#ffffff" fill-opacity="0.5"/></svg>`,
      console: `<svg viewBox="0 0 96 96" fill="none"><rect x="22" y="12" width="32" height="72" rx="6" fill="#0b1020" fill-opacity="0.78" stroke="#ffffff" stroke-opacity="0.65" stroke-width="2.5"/><rect x="60" y="24" width="16" height="60" rx="5" fill="#0b1020" fill-opacity="0.72" stroke="#00e5ff" stroke-width="2.5"/><line x1="38" y1="22" x2="38" y2="54" stroke="#00e5ff" stroke-width="3" stroke-linecap="round"/><circle cx="38" cy="70" r="3" fill="#ffffff" fill-opacity="0.8"/></svg>`,
      controller: `<svg viewBox="0 0 96 96" fill="none"><path d="M22 36c0-8 9-12 26-12s26 4 26 12l8 28c2 8-4 14-11 12-5-1-9-6-12-12H37c-3 6-7 11-12 12-7 2-13-4-11-12l8-28Z" fill="#0b1020" fill-opacity="0.78" stroke="#ffffff" stroke-opacity="0.7" stroke-width="2.5"/><path d="M31 40v14M24 47h14" stroke="#00e5ff" stroke-width="3" stroke-linecap="round"/><circle cx="63" cy="43" r="3" fill="#8b5cf6"/><circle cx="69" cy="49" r="3" fill="#00e5ff"/><circle cx="57" cy="49" r="3" fill="#f43f5e"/><circle cx="63" cy="55" r="3" fill="#10b981"/></svg>`,
      keyboard: `<svg viewBox="0 0 96 96" fill="none"><rect x="8" y="28" width="80" height="40" rx="7" fill="#0b1020" fill-opacity="0.78" stroke="#ffffff" stroke-opacity="0.7" stroke-width="2.5"/><path d="M18 40h8M31 40h8M44 40h8M57 40h8M70 40h8M18 50h10M33 50h10M48 50h10M63 50h15M24 60h48" stroke="#00e5ff" stroke-width="3.5" stroke-linecap="round"/></svg>`,
      mouse: `<svg viewBox="0 0 96 96" fill="none"><rect x="28" y="14" width="40" height="68" rx="20" fill="#0b1020" fill-opacity="0.78" stroke="#ffffff" stroke-opacity="0.7" stroke-width="2.5"/><line x1="48" y1="14" x2="48" y2="42" stroke="#ffffff" stroke-opacity="0.4" stroke-width="2"/><rect x="44" y="24" width="8" height="14" rx="4" fill="#00e5ff"/><path d="M32 62c8 4 24 4 32 0" stroke="#8b5cf6" stroke-width="2.5" stroke-linecap="round"/></svg>`,
      headset: `<svg viewBox="0 0 96 96" fill="none"><path d="M22 54V46a26 26 0 0 1 52 0v8" stroke="#ffffff" stroke-opacity="0.8" stroke-width="4" stroke-linecap="round"/><rect x="14" y="48" width="14" height="24" rx="6" fill="#0b1020" fill-opacity="0.85" stroke="#00e5ff" stroke-width="2.5"/><rect x="68" y="48" width="14" height="24" rx="6" fill="#0b1020" fill-opacity="0.85" stroke="#00e5ff" stroke-width="2.5"/><path d="M74 72c0 8-10 12-22 12" stroke="#8b5cf6" stroke-width="3" stroke-linecap="round"/></svg>`,
      monitor: `<svg viewBox="0 0 96 96" fill="none"><rect x="10" y="18" width="76" height="48" rx="6" fill="#0b1020" fill-opacity="0.82" stroke="#ffffff" stroke-opacity="0.75" stroke-width="2.5"/><path d="M18 54 34 38l12 10 16-18 16 24" stroke="#00e5ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M48 66v14M32 80h32" stroke="#ffffff" stroke-opacity="0.75" stroke-width="3" stroke-linecap="round"/></svg>`,
      mic: `<svg viewBox="0 0 96 96" fill="none"><rect x="34" y="14" width="28" height="44" rx="14" fill="#0b1020" fill-opacity="0.8" stroke="#00e5ff" stroke-width="2.5"/><path d="M24 44a24 24 0 0 0 48 0" stroke="#ffffff" stroke-opacity="0.75" stroke-width="3" stroke-linecap="round"/><path d="M48 68v14M34 82h28" stroke="#ffffff" stroke-opacity="0.75" stroke-width="3" stroke-linecap="round"/></svg>`,
      chair: `<svg viewBox="0 0 96 96" fill="none"><path d="M32 14h32l4 40H28l4-40Z" fill="#0b1020" fill-opacity="0.8" stroke="#ffffff" stroke-opacity="0.75" stroke-width="2.5"/><rect x="24" y="54" width="48" height="11" rx="4" fill="#0b1020" fill-opacity="0.85" stroke="#00e5ff" stroke-width="2.5"/><path d="M48 65v15M32 82l16-6 16 6" stroke="#ffffff" stroke-opacity="0.75" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      bundle: `<svg viewBox="0 0 96 96" fill="none"><rect x="14" y="34" width="68" height="46" rx="7" fill="#0b1020" fill-opacity="0.8" stroke="#ffffff" stroke-opacity="0.75" stroke-width="2.5"/><path d="M14 48h68M48 34v46" stroke="#00e5ff" stroke-width="3"/><path d="M48 34c-6-12-20-12-20-2s14 2 20 2Zm0 0c6-12 20-12 20-2s-14 2-20 2Z" stroke="#8b5cf6" stroke-width="2.8" fill="none"/></svg>`,
    };
    return icons[kind] || icons.game;
  }

  // Elements
  const el = {
    searchInput: document.getElementById("searchInput"),
    categoryPills: document.getElementById("categoryPills"),
    platformSelect: document.getElementById("platformSelect"),
    sortSelect: document.getElementById("sortSelect"),
    productGrid: document.getElementById("productGrid"),
    resultCount: document.getElementById("resultCount"),
    catalogHeading: document.getElementById("catalogHeading"),
    emptyState: document.getElementById("emptyState"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    wishlistToggleBtn: document.getElementById("wishlistToggleBtn"),
    wishlistCount: document.getElementById("wishlistCount"),
    cartOpenBtn: document.getElementById("cartOpenBtn"),
    cartCloseBtn: document.getElementById("cartCloseBtn"),
    cartOverlay: document.getElementById("cartOverlay"),
    cartDrawer: document.getElementById("cartDrawer"),
    cartCount: document.getElementById("cartCount"),
    drawerItemCount: document.getElementById("drawerItemCount"),
    cartItems: document.getElementById("cartItems"),
    cartFooter: document.getElementById("cartFooter"),
    cartSubtotal: document.getElementById("cartSubtotal"),
    discountRow: document.getElementById("discountRow"),
    cartDiscount: document.getElementById("cartDiscount"),
    cartShipping: document.getElementById("cartShipping"),
    cartTotal: document.getElementById("cartTotal"),
    promoInput: document.getElementById("promoInput"),
    applyPromoBtn: document.getElementById("applyPromoBtn"),
    promoMsg: document.getElementById("promoMsg"),
    checkoutBtn: document.getElementById("checkoutBtn"),
    productModal: document.getElementById("productModal"),
    productModalBody: document.getElementById("productModalBody"),
    productModalClose: document.getElementById("productModalClose"),
    checkoutModal: document.getElementById("checkoutModal"),
    checkoutModalClose: document.getElementById("checkoutModalClose"),
    checkoutFormWrap: document.getElementById("checkoutFormWrap"),
    checkoutForm: document.getElementById("checkoutForm"),
    checkoutError: document.getElementById("checkoutError"),
    checkoutTotalLabel: document.getElementById("checkoutTotalLabel"),
    orderSuccess: document.getElementById("orderSuccess"),
    orderIdLabel: document.getElementById("orderIdLabel"),
    continueShoppingBtn: document.getElementById("continueShoppingBtn"),
    dealsJumpBtn: document.getElementById("dealsJumpBtn"),
    toast: document.getElementById("toast"),
  };

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add("hidden"), 2200);
  }

  function renderPills() {
    el.categoryPills.innerHTML = CATEGORIES.map((cat) => {
      const active = state.category === cat && !state.wishlistOnly ? "active" : "";
      const slug = cat.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      return `<button class="pill ${active}" data-cat="${esc(cat)}" data-testid="cat-pill-${slug}">${esc(cat)}</button>`;
    }).join("");
  }

  function getFilteredProducts() {
    const q = state.query.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      if (state.wishlistOnly && !state.wishlist.has(p.id)) return false;
      if (!state.wishlistOnly && state.category !== "All" && p.category !== state.category) return false;
      if (state.platform !== "All" && p.platform !== state.platform) return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.platform} ${p.description} ${p.specs.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    switch (state.sort) {
      case "price-asc":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list = [...list].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
        break;
      case "discount":
        list = [...list].sort((a, b) => discountPct(b) - discountPct(a));
        break;
      default:
        list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return list;
  }

  function renderCatalog() {
    const list = getFilteredProducts();
    el.catalogHeading.textContent = state.wishlistOnly ? "Saved Wishlist" : state.category === "All" ? "All Products" : state.category;
    el.resultCount.textContent = `Showing ${list.length} ${list.length === 1 ? "item" : "items"}`;
    el.wishlistCount.textContent = String(state.wishlist.size);
    el.wishlistToggleBtn.classList.toggle("active", state.wishlistOnly);

    if (list.length === 0) {
      el.productGrid.innerHTML = "";
      el.emptyState.classList.remove("hidden");
      return;
    }

    el.emptyState.classList.add("hidden");
    el.productGrid.innerHTML = list.map((p) => {
      const pct = discountPct(p);
      const wished = state.wishlist.has(p.id);
      return `
        <article class="product-card" data-testid="product-card-${esc(p.id)}">
          <div class="product-art" style="background: ${p.gradient}" data-quickview="${esc(p.id)}">
            <span class="tag-discount">-${pct}%</span>
            <button class="wish-btn ${wished ? "active" : ""}" data-wish="${esc(p.id)}" data-testid="wish-${esc(p.id)}" aria-label="Save ${esc(p.name)}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 21s-7-4.5-9.5-8.5C.5 9 2.5 5 6.5 5c2.2 0 4 1.2 5.5 3 1.5-1.8 3.3-3 5.5-3 4 0 6 4 4 7.5C19 16.5 12 21 12 21z" stroke-linejoin="round"/>
              </svg>
            </button>
            ${productIconSvg(p.icon)}
            <span class="platform-chip">${esc(p.platform)}</span>
          </div>
          <div class="product-body">
            <div class="product-cat">${esc(p.category)}</div>
            <h3 class="product-title" data-quickview="${esc(p.id)}">${esc(p.name)}</h3>
            <div class="product-rating">★ ${p.rating.toFixed(1)} <span>(${p.reviews.toLocaleString("en-IN")})</span></div>
            <p class="product-desc">${esc(p.description)}</p>
            <div class="product-bottom">
              <div class="price-block">
                <strong>${formatINR(p.price)}</strong>
                <del>${formatINR(p.originalPrice)}</del>
              </div>
              <button class="add-btn" data-add="${esc(p.id)}" data-testid="add-to-cart-${esc(p.id)}">+ Add to Cart</button>
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  function calcCart() {
    const items = Object.entries(state.cart)
      .map(([id, qty]) => {
        const product = PRODUCTS.find((p) => p.id === id);
        return product && qty > 0 ? { product, qty } : null;
      })
      .filter(Boolean);

    const count = items.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = items.reduce((sum, i) => sum + i.product.price * i.qty, 0);
    let discount = 0;

    if (state.promoCode && PROMOS[state.promoCode]) {
      const promo = PROMOS[state.promoCode];
      if (subtotal >= promo.minSubtotal) {
        discount = promo.type === "percent" ? (subtotal * promo.value) / 100 : Math.min(promo.value, subtotal);
      }
    }

    const afterDiscount = Math.max(0, subtotal - discount);
    const shipping = count === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = afterDiscount + shipping;

    return { items, count, subtotal, discount, shipping, total };
  }

  function renderCart() {
    const { items, count, subtotal, discount, shipping, total } = calcCart();
    el.cartCount.textContent = String(count);
    el.drawerItemCount.textContent = String(count);

    if (items.length === 0) {
      el.cartItems.innerHTML = `<div class="cart-empty"><p>Your cart is empty.</p><p style="font-size:0.82rem;margin-top:6px;">Add games, consoles, or pro gear to get started.</p></div>`;
      el.cartFooter.classList.add("hidden");
      return;
    }

    el.cartFooter.classList.remove("hidden");
    el.cartItems.innerHTML = items.map(({ product, qty }) => `
      <div class="cart-item" data-testid="cart-item-${esc(product.id)}">
        <div class="cart-thumb" style="background: ${product.gradient}">${productIconSvg(product.icon)}</div>
        <div>
          <div class="cart-item-title">${esc(product.name)}</div>
          <div class="cart-item-price">${formatINR(product.price)} × ${qty} = <strong>${formatINR(product.price * qty)}</strong></div>
          <div class="qty-controls">
            <button class="qty-btn" data-qty-dec="${esc(product.id)}" data-testid="qty-dec-${esc(product.id)}" aria-label="Decrease quantity">−</button>
            <span data-testid="qty-val-${esc(product.id)}">${qty}</span>
            <button class="qty-btn" data-qty-inc="${esc(product.id)}" data-testid="qty-inc-${esc(product.id)}" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button class="remove-btn" data-remove="${esc(product.id)}" data-testid="remove-${esc(product.id)}">Remove</button>
      </div>
    `).join("");

    el.cartSubtotal.textContent = formatINR(subtotal);
    if (discount > 0) {
      el.discountRow.classList.remove("hidden");
      el.cartDiscount.textContent = `-${formatINR(discount)}`;
    } else {
      el.discountRow.classList.add("hidden");
    }
    el.cartShipping.textContent = shipping === 0 ? "Free" : formatINR(shipping);
    el.cartTotal.textContent = formatINR(total);
    el.checkoutTotalLabel.textContent = formatINR(total);
  }

  function addToCart(id, qty = 1) {
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product) return;
    state.cart[id] = (state.cart[id] || 0) + qty;
    saveState();
    renderCart();
    showToast(`Added ${product.name} to cart`);
  }

  function toggleWishlist(id) {
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product) return;
    if (state.wishlist.has(id)) {
      state.wishlist.delete(id);
      showToast(`Removed from wishlist`);
    } else {
      state.wishlist.add(id);
      showToast(`Saved ${product.name} to wishlist`);
    }
    saveState();
    renderCatalog();
  }

  function openCart() {
    el.cartOverlay.classList.remove("hidden");
    el.cartDrawer.classList.add("open");
  }

  function closeCart() {
    el.cartOverlay.classList.add("hidden");
    el.cartDrawer.classList.remove("open");
  }

  function openQuickView(id) {
    const p = PRODUCTS.find((item) => item.id === id);
    if (!p) return;
    const pct = discountPct(p);
    el.productModalBody.innerHTML = `
      <div class="quickview-grid">
        <div class="quickview-art" style="background: ${p.gradient}">${productIconSvg(p.icon)}</div>
        <div>
          <div class="product-cat">${esc(p.category)} • ${esc(p.platform)} • ${esc(p.stock)}</div>
          <h3 style="font-size:1.35rem;margin-bottom:6px;">${esc(p.name)}</h3>
          <div class="product-rating">★ ${p.rating.toFixed(1)} <span>(${p.reviews.toLocaleString("en-IN")} reviews)</span></div>
          <p style="font-size:0.9rem;color:#cbd5e1;">${esc(p.description)}</p>
          <ul class="quickview-specs">${p.specs.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
          <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
            <div>
              <strong style="font-size:1.35rem;">${formatINR(p.price)}</strong>
              <del style="color:#64748b;margin-left:8px;font-size:0.86rem;">${formatINR(p.originalPrice)}</del>
              <span style="color:#10b981;font-weight:700;font-size:0.8rem;margin-left:6px;">${pct}% off</span>
            </div>
            <button class="btn btn-primary" data-modal-add="${esc(p.id)}" data-testid="modal-add-to-cart">+ Add to Cart</button>
          </div>
        </div>
      </div>
    `;
    el.productModal.classList.remove("hidden");
  }

  // Event Wiring
  el.searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    renderCatalog();
  });

  el.platformSelect.addEventListener("change", (e) => {
    state.platform = e.target.value;
    renderCatalog();
  });

  el.sortSelect.addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderCatalog();
  });

  el.categoryPills.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    state.wishlistOnly = false;
    state.category = btn.dataset.cat;
    renderPills();
    renderCatalog();
  });

  document.querySelectorAll("[data-footer-cat]").forEach((link) => {
    link.addEventListener("click", () => {
      state.wishlistOnly = false;
      state.category = link.dataset.footerCat;
      renderPills();
      renderCatalog();
    });
  });

  el.dealsJumpBtn.addEventListener("click", () => {
    state.wishlistOnly = false;
    state.category = "All";
    state.sort = "discount";
    el.sortSelect.value = "discount";
    renderPills();
    renderCatalog();
    document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
  });

  el.resetFiltersBtn.addEventListener("click", () => {
    state.category = "All";
    state.platform = "All";
    state.sort = "featured";
    state.query = "";
    state.wishlistOnly = false;
    el.searchInput.value = "";
    el.platformSelect.value = "All";
    el.sortSelect.value = "featured";
    renderPills();
    renderCatalog();
  });

  el.wishlistToggleBtn.addEventListener("click", () => {
    state.wishlistOnly = !state.wishlistOnly;
    renderPills();
    renderCatalog();
    document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
  });

  el.productGrid.addEventListener("click", (e) => {
    const wishBtn = e.target.closest("[data-wish]");
    if (wishBtn) {
      e.stopPropagation();
      toggleWishlist(wishBtn.dataset.wish);
      return;
    }
    const addBtn = e.target.closest("[data-add]");
    if (addBtn) {
      addToCart(addBtn.dataset.add);
      return;
    }
    const qv = e.target.closest("[data-quickview]");
    if (qv) openQuickView(qv.dataset.quickview);
  });

  el.productModalBody.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-modal-add]");
    if (!btn) return;
    addToCart(btn.dataset.modalAdd);
    el.productModal.classList.add("hidden");
    openCart();
  });

  el.cartOpenBtn.addEventListener("click", openCart);
  el.cartCloseBtn.addEventListener("click", closeCart);
  el.cartOverlay.addEventListener("click", closeCart);

  el.cartItems.addEventListener("click", (e) => {
    const inc = e.target.closest("[data-qty-inc]");
    if (inc) {
      const id = inc.dataset.qtyInc;
      state.cart[id] = (state.cart[id] || 0) + 1;
      saveState();
      renderCart();
      return;
    }
    const dec = e.target.closest("[data-qty-dec]");
    if (dec) {
      const id = dec.dataset.qtyDec;
      if ((state.cart[id] || 0) <= 1) delete state.cart[id];
      else state.cart[id] -= 1;
      saveState();
      renderCart();
      return;
    }
    const rem = e.target.closest("[data-remove]");
    if (rem) {
      delete state.cart[rem.dataset.remove];
      saveState();
      renderCart();
    }
  });

  el.applyPromoBtn.addEventListener("click", () => {
    const code = el.promoInput.value.trim().toUpperCase();
    const { subtotal } = calcCart();
    el.promoMsg.className = "promo-msg";
    if (!code) {
      state.promoCode = "";
      el.promoMsg.textContent = "Enter NEXUS10 or GAMER500.";
      el.promoMsg.classList.add("err");
      renderCart();
      return;
    }
    const promo = PROMOS[code];
    if (!promo) {
      state.promoCode = "";
      el.promoMsg.textContent = "Invalid promo code. Try NEXUS10 or GAMER500.";
      el.promoMsg.classList.add("err");
      renderCart();
      return;
    }
    if (subtotal < promo.minSubtotal) {
      state.promoCode = "";
      el.promoMsg.textContent = `Add ${formatINR(promo.minSubtotal - subtotal)} more to use ${code}.`;
      el.promoMsg.classList.add("err");
      renderCart();
      return;
    }
    state.promoCode = code;
    el.promoMsg.textContent = promo.label;
    el.promoMsg.classList.add("ok");
    renderCart();
  });

  el.checkoutBtn.addEventListener("click", () => {
    if (calcCart().count === 0) return;
    closeCart();
    el.checkoutFormWrap.classList.remove("hidden");
    el.orderSuccess.classList.add("hidden");
    el.checkoutError.classList.add("hidden");
    el.checkoutModal.classList.remove("hidden");
  });

  el.checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("custName").value.trim();
    const email = document.getElementById("custEmail").value.trim();
    const address = document.getElementById("custAddress").value.trim();
    if (!name || !email.includes("@") || !address) {
      el.checkoutError.textContent = "Please enter your name, a valid email address, and shipping address.";
      el.checkoutError.classList.remove("hidden");
      return;
    }
    const orderId = "NG-" + Math.floor(100000 + Math.random() * 900000);
    el.orderIdLabel.textContent = orderId;
    el.checkoutFormWrap.classList.add("hidden");
    el.orderSuccess.classList.remove("hidden");
    state.cart = {};
    state.promoCode = "";
    el.promoInput.value = "";
    el.promoMsg.textContent = "";
    saveState();
    renderCart();
    el.checkoutForm.reset();
  });

  el.productModalClose.addEventListener("click", () => el.productModal.classList.add("hidden"));
  el.checkoutModalClose.addEventListener("click", () => el.checkoutModal.classList.add("hidden"));
  el.continueShoppingBtn.addEventListener("click", () => el.checkoutModal.classList.add("hidden"));

  el.productModal.addEventListener("click", (e) => {
    if (e.target === el.productModal) el.productModal.classList.add("hidden");
  });
  el.checkoutModal.addEventListener("click", (e) => {
    if (e.target === el.checkoutModal) el.checkoutModal.classList.add("hidden");
  });

  // Init
  renderPills();
  renderCatalog();
  renderCart();
})();
