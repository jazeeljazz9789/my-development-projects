document.addEventListener('DOMContentLoaded', async () => {
    const formatINR = (amount) => new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(Number(amount || 0));

    const escapeAttr = (str) => String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const categoryGrid = document.querySelector('.category-grid');
    const bestSellersGrid = document.querySelector('.best-sellers .product-grid');
    const newArrivalsGrid = document.getElementById('newArrivalsGrid');
    const carouselState = { currentIndex: 0 };
    let renderedProducts = [];
    let renderedNewArrivals = [];

    function renderCategories(storedCats) {
        if (!categoryGrid || !Array.isArray(storedCats) || storedCats.length === 0) return;
        const activeCats = storedCats.filter(c => c.status !== 'draft');
        if (activeCats.length === 0) return;
        categoryGrid.innerHTML = activeCats.map(c => `
            <a href="category.html?type=${encodeURIComponent(c.slug)}" class="category-card">
                <img src="${escapeAttr(c.img || 'SHOES/SNEAKERS.jpeg')}" alt="${escapeAttr(c.name)}">
                <div class="category-overlay">
                    <h3>${escapeAttr(c.name.toUpperCase())}</h3>
                    <span>SHOP NOW</span>
                </div>
            </a>
        `).join('');
    }

    const bsSliderTrack = document.getElementById('bsSliderTrack');
    const bsSliderDots = document.getElementById('bsSliderDots');
    const bsSliderThumb = document.getElementById('bsSliderThumb');

    function syncBestSellersSlider(cards, customRatio = null) {
        if (!bsSliderDots || !bsSliderThumb || cards.length === 0) return;

        if (bsSliderDots.children.length !== cards.length) {
            bsSliderDots.innerHTML = Array.from({ length: cards.length }, (_, idx) =>
                `<button type="button" class="bs-slider-dot" data-slide-index="${idx}" aria-label="View product ${idx + 1}"></button>`
            ).join('');
            bsSliderThumb.setAttribute('aria-valuemax', String(Math.max(0, cards.length - 1)));
        }

        const dots = bsSliderDots.querySelectorAll('.bs-slider-dot');
        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === carouselState.currentIndex);
        });

        const maxIdx = Math.max(1, cards.length - 1);
        const ratio = customRatio !== null
            ? Math.max(0, Math.min(1, customRatio))
            : (cards.length <= 1 ? 0.5 : carouselState.currentIndex / maxIdx);

        bsSliderThumb.style.left = `calc(21.5px + (100% - 43px) * ${ratio})`;
        bsSliderThumb.setAttribute('aria-valuenow', String(carouselState.currentIndex));
    }

    function updateCarousel(customRatio = null) {
        const cards = document.querySelectorAll('.best-sellers .product-grid .product-card');
        if (cards.length === 0) return;
        if (carouselState.currentIndex >= cards.length) {
            carouselState.currentIndex = Math.max(0, cards.length - 1);
        }
        cards.forEach((card, index) => {
            const offset = index - carouselState.currentIndex;
            const absOffset = Math.abs(offset);
            const translateX = offset * 180;
            const translateZ = absOffset === 0 ? 0 : -200 - (absOffset * 100);
            const scale = absOffset === 0 ? 1 : Math.max(0.6, 1 - (absOffset * 0.15));
            const rotateY = offset === 0 ? 0 : (offset > 0 ? -15 : 15);
            card.style.transform = `translateX(${translateX}px) translateZ(${translateZ}px) scale(${scale}) rotateY(${rotateY}deg)`;
            card.style.zIndex = 10 - absOffset;
            card.style.opacity = absOffset > 3 ? 0 : 1 - (absOffset * 0.2);
        });
        syncBestSellersSlider(cards, customRatio);
        const prevBtn = document.querySelector('.left-arrow');
        const nextBtn = document.querySelector('.right-arrow');
        if (prevBtn) prevBtn.disabled = carouselState.currentIndex <= 0;
        if (nextBtn) nextBtn.disabled = carouselState.currentIndex >= cards.length - 1;
    }

    window.renderSoldOutProductCard = function(p, attrStr = '') {
        const subText = p.subtitle || (p.category ? `${p.category.charAt(0).toUpperCase()}${p.category.slice(1)} Shoes` : "Men's Sneakers");
        const priceDisplay = typeof p.price === 'string' && p.price.trim().startsWith('₹') ? p.price : formatINR(p.price);
        const swatches = (Array.isArray(p.colors) && p.colors.length ? p.colors : ['#111111', '#4B5563', '#D97706', '#E5E7EB'])
            .slice(0, 4)
            .map((hex) => `<span class="card-swatch-dot" style="background-color:${escapeAttr(hex)};"></span>`)
            .join('');
        const sizesHtml = ['40', '41', '42', '43', '44'].map((sz) =>
            `<button type="button" class="card-size-btn${sz === '42' ? ' active' : ''}" data-card-size="EU ${sz}">${sz}</button>`
        ).join('');

        return `
            <div class="product-card" ${attrStr}>
                <div class="product-img">
                    <button type="button" class="wishlist-btn" aria-label="Save ${escapeAttr(p.name)}"><i class="ph ph-heart"></i></button>
                    <div class="card-swatches">${swatches}</div>
                    <img src="${escapeAttr(p.img || p.image || 'SHOES/product/WhatsApp Image 2026-09-21 at 9.11.59 PM.jpeg')}" alt="${escapeAttr(p.name)}">
                </div>
                <div class="product-info">
                    <div class="card-title-row">
                        <h4 class="product-name">${escapeAttr(p.name)}</h4>
                        <p class="product-price">${escapeAttr(priceDisplay)}</p>
                    </div>
                    <p class="product-subtitle">${escapeAttr(subText)}</p>
                    <div class="card-size-header">
                        <span class="card-size-label">Select Size</span>
                        <button type="button" class="card-size-guide" data-info="size-guide"><i class="ph ph-ruler" aria-hidden="true"></i> Size Guide</button>
                    </div>
                    <div class="card-sizes">${sizesHtml}</div>
                    <button type="button" class="card-add-btn">
                        <i class="ph ph-shopping-bag" aria-hidden="true"></i>
                        <span>Add to cart</span>
                    </button>
                </div>
            </div>
        `;
    };

    function renderBestSellers(storedProducts) {
        if (!bestSellersGrid || !Array.isArray(storedProducts) || storedProducts.length === 0) return false;
        const visibleProducts = storedProducts.filter(p => p.status !== 'draft');
        const customOnes = visibleProducts.filter(p => Number(p.id) > 10).reverse();
        const defaultOnes = visibleProducts.filter(p => Number(p.id) <= 10);
        const ordered = [...customOnes, ...defaultOnes];
        if (ordered.length === 0) return false;

        bestSellersGrid.innerHTML = ordered.map((p, idx) => window.renderSoldOutProductCard(p, `data-product-index="${idx}"`)).join('');

        renderedProducts = ordered;
        carouselState.currentIndex = customOnes.length > 0 ? 0 : Math.floor(ordered.length / 2);
        updateCarousel();
        return customOnes.length > 0;
    }

    function renderNewArrivals(storedProducts) {
        if (!newArrivalsGrid || !Array.isArray(storedProducts) || storedProducts.length === 0) return;
        const visibleProducts = storedProducts.filter(p => p.status !== 'draft');
        if (visibleProducts.length === 0) return;

        const flaggedNew = visibleProducts.filter(
            p => String(p.badge || '').toLowerCase().includes('new') || Number(p.id) > 10
        ).reverse();
        const pool = flaggedNew.length >= 4
            ? flaggedNew.slice(0, 4)
            : [...flaggedNew, ...visibleProducts.filter(p => !flaggedNew.includes(p))].slice(0, 4);

        renderedNewArrivals = pool;
        newArrivalsGrid.innerHTML = pool
            .map((p, idx) => window.renderSoldOutProductCard({ ...p, subtitle: `New Arrival · ${p.category || 'Sneakers'}` }, `data-na-index="${idx}"`))
            .join('');
        syncWishlistHearts();
    }

    // Render cached localStorage data first for instant paint
    try {
        renderCategories(JSON.parse(localStorage.getItem('soldOutCategories') || 'null'));
    } catch {
        // Keep default static categories on parse failure
    }
    let hasCustomProducts = false;
    try {
        const cachedProds = JSON.parse(localStorage.getItem('soldOutProducts') || 'null');
        hasCustomProducts = renderBestSellers(cachedProds);
        renderNewArrivals(cachedProds);
    } catch {
        // Keep default static products on parse failure
    }
    if (!hasCustomProducts) {
        const cards = document.querySelectorAll('.best-sellers .product-grid .product-card');
        carouselState.currentIndex = Math.floor(cards.length / 2);
    }

    // Mobile Menu Toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileNav = document.querySelector('.mobile-nav');

    if (mobileMenuBtn && mobileNav) {
        const closeMobileNav = () => {
            mobileNav.classList.remove('active');
            const icon = mobileMenuBtn.querySelector('i');
            if (icon) {
                icon.classList.remove('ph-x');
                icon.classList.add('ph-list');
            }
        };

        mobileMenuBtn.addEventListener('click', () => {
            mobileNav.classList.toggle('active');
            // Toggle icon between list and x
            const icon = mobileMenuBtn.querySelector('i');
            if (mobileNav.classList.contains('active')) {
                icon.classList.remove('ph-list');
                icon.classList.add('ph-x');
            } else {
                icon.classList.remove('ph-x');
                icon.classList.add('ph-list');
            }
        });

        mobileNav.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMobileNav);
        });
    }

    // Wishlist Toggle (delegated so dynamically synced cards also work)
    // Wishlist Toggle & Persistence (delegated across all storefront pages)
    const WISHLIST_KEY = 'soldOutWishlist';
    const BAG_KEY = 'soldOutBag';

    function parsePriceNum(val) {
        if (typeof val === 'number' && Number.isFinite(val)) return val;
        const cleaned = String(val ?? '').replace(/[^0-9.]/g, '');
        const num = parseFloat(cleaned);
        return Number.isFinite(num) ? num : 0;
    }

    function showStoreToast(message) {
        let toast = document.querySelector('.store-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'store-toast';
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.add('visible');
        clearTimeout(showStoreToast._timer);
        showStoreToast._timer = setTimeout(() => {
            toast.classList.remove('visible');
        }, 2600);
    }

    function loadJSON(key) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key) || '[]');
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function saveJSON(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // Ignore storage quota errors
        }
    }

    function syncWishlistHearts() {
        const saved = loadJSON(WISHLIST_KEY);
        const names = new Set(saved.map((item) => String(item.name || '').toLowerCase()));
        document.querySelectorAll('.product-card').forEach((card) => {
            const name = card.querySelector('.product-name')?.textContent?.trim().toLowerCase();
            const icon = card.querySelector('.wishlist-btn i');
            if (!icon || !name) return;
            const active = names.has(name);
            icon.classList.toggle('ph-heart-fill', active);
            icon.classList.toggle('ph-heart', !active);
            icon.style.color = active ? '#e53935' : '';
        });
    }
    window.syncSoldOutWishlistHearts = syncWishlistHearts;

    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.wishlist-btn');
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();

        const card = btn.closest('.product-card');
        const name = card?.querySelector('.product-name')?.textContent?.trim() || 'Sneaker';
        const price = card?.querySelector('.product-price')?.textContent?.trim() || formatINR(0);
        const img = card?.querySelector('.product-img img')?.getAttribute('src') || 'SHOES/SNEAKERS.jpeg';

        const list = loadJSON(WISHLIST_KEY);
        const existingIdx = list.findIndex((item) => String(item.name || '').toLowerCase() === name.toLowerCase());
        if (existingIdx !== -1) {
            list.splice(existingIdx, 1);
            showStoreToast(`Removed "${name}" from Wishlist`);
        } else {
            list.unshift({ name, price, img });
            showStoreToast(`Saved "${name}" to Wishlist`);
        }
        saveJSON(WISHLIST_KEY, list);
        syncWishlistHearts();
    });

    // Persistent Bag & WhatsApp Order Checkout
    function updateAllBagBadges() {
        const bag = loadJSON(BAG_KEY);
        const totalQty = bag.reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
        document.querySelectorAll('.cart-badge').forEach((badge) => {
            badge.textContent = String(totalQty);
            badge.style.transform = 'scale(1.2)';
            setTimeout(() => {
                badge.style.transform = 'scale(1)';
            }, 200);
        });
    }

    window.soldOutAddToBag = function(item) {
        const bag = loadJSON(BAG_KEY);
        const size = item.size || 'UK 8';
        const priceNum = parsePriceNum(item.price);
        const idx = bag.findIndex(
            (b) => String(b.name).toLowerCase() === String(item.name).toLowerCase() && b.size === size
        );
        if (idx !== -1) {
            bag[idx].qty = (Number(bag[idx].qty) || 1) + 1;
        } else {
            bag.push({
                name: item.name || 'Sneaker',
                price: priceNum,
                size,
                qty: 1,
                img: item.img || 'SHOES/SNEAKERS.jpeg',
            });
        }
        saveJSON(BAG_KEY, bag);
        updateAllBagBadges();
        showStoreToast(`Added "${item.name}" (${size}) to Bag`);
    };

    // Route storefront product clicks to dedicated Full Product Details page (product.html)
    window.openSoldOutQuickView = function(product) {
        if (!product) return;
        const rawPrice = product.displayPrice || product.price;
        const priceText = typeof rawPrice === 'number' || (typeof rawPrice === 'string' && rawPrice.trim() && !rawPrice.trim().startsWith('₹'))
            ? formatINR(rawPrice)
            : (rawPrice || formatINR(0));

        try {
            sessionStorage.setItem('soldOutSelectedProduct', JSON.stringify({ ...product, priceText }));
        } catch {
            // Ignore sessionStorage errors and rely on URL query
        }

        const qs = new URLSearchParams();
        if (product.id !== undefined && product.id !== null) qs.set('id', String(product.id));
        if (product.name) qs.set('name', String(product.name));
        window.location.href = `product.html?${qs.toString()}`;
    };

    if (bestSellersGrid) {
        bestSellersGrid.addEventListener('click', (e) => {
            if (e.target.closest('.wishlist-btn') || e.target.closest('.card-size-btn') || e.target.closest('.card-add-btn') || e.target.closest('.card-size-guide')) return;
            const card = e.target.closest('.product-card');
            if (!card) return;
            e.preventDefault();
            const idxAttr = card.getAttribute('data-product-index');
            const stored = idxAttr !== null ? renderedProducts[Number(idxAttr)] : null;
            if (stored) {
                window.openSoldOutQuickView(stored);
                return;
            }
            const name = card.querySelector('.product-name')?.textContent?.trim() || 'Sneaker';
            const price = card.querySelector('.product-price')?.textContent?.trim() || '';
            const img = card.querySelector('.product-img img')?.getAttribute('src') || '';
            window.openSoldOutQuickView({ name, price, img, categoryLabel: 'Best Seller' });
        });
    }

    if (newArrivalsGrid) {
        newArrivalsGrid.addEventListener('click', (e) => {
            if (e.target.closest('.wishlist-btn') || e.target.closest('.card-size-btn') || e.target.closest('.card-add-btn') || e.target.closest('.card-size-guide')) return;
            const card = e.target.closest('.product-card');
            if (!card) return;
            e.preventDefault();
            const idxAttr = card.getAttribute('data-na-index');
            const stored = idxAttr !== null ? renderedNewArrivals[Number(idxAttr)] : null;
            if (stored) {
                window.openSoldOutQuickView(stored);
                return;
            }
            const name = card.querySelector('.product-name')?.textContent?.trim() || 'Sneaker';
            const price = card.querySelector('.product-price')?.textContent?.trim() || '';
            const img = card.querySelector('.product-img img')?.getAttribute('src') || '';
            window.openSoldOutQuickView({ name, price, img, categoryLabel: 'New Arrival' });
        });
    }

    // Inline card size selector & Add to Cart handler (shared across all product cards)
    document.addEventListener('click', (e) => {
        const sizeBtn = e.target.closest('.card-size-btn');
        if (sizeBtn) {
            e.preventDefault();
            e.stopPropagation();
            const group = sizeBtn.closest('.card-sizes');
            group?.querySelectorAll('.card-size-btn').forEach((b) => b.classList.remove('active'));
            sizeBtn.classList.add('active');
            return;
        }

        const addBtn = e.target.closest('.card-add-btn');
        if (addBtn) {
            e.preventDefault();
            e.stopPropagation();
            const card = addBtn.closest('.product-card');
            if (!card) return;
            const name = card.querySelector('.product-name')?.textContent?.trim() || 'Sneaker';
            const price = card.querySelector('.product-price')?.textContent?.trim() || '0';
            const img = card.querySelector('.product-img img')?.getAttribute('src') || 'SHOES/SNEAKERS.jpeg';
            const size = card.querySelector('.card-size-btn.active')?.getAttribute('data-card-size') || 'EU 42';
            window.soldOutAddToBag({ name, price, size, img });
        }
    });

    // Shared Store Utility Dialog (Bag + WhatsApp Checkout, Search, Wishlist, Footer Info)
    function ensureStoreModal() {
        let modal = document.getElementById('storeUtilityModal');
        if (modal) return modal;

        modal = document.createElement('dialog');
        modal.className = 'store-modal';
        modal.id = 'storeUtilityModal';
        modal.setAttribute('closedby', 'any');
        modal.innerHTML = `
            <div class="sm-header">
                <h2 class="sm-title" id="smTitle">SOLD OUT</h2>
                <button type="button" class="sm-close" id="smCloseBtn" aria-label="Close">
                    <i class="ph ph-x" aria-hidden="true"></i>
                </button>
            </div>
            <div class="sm-body" id="smBody"></div>
        `;
        document.body.appendChild(modal);

        modal.querySelector('#smCloseBtn')?.addEventListener('click', () => modal.close('close'));
        if (!('closedBy' in HTMLDialogElement.prototype)) {
            const outside = (e) => {
                const r = modal.getBoundingClientRect();
                return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
            };
            let pressedOutside = false;
            modal.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
            modal.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e)) modal.close('dismiss'); });
        }
        return modal;
    }

    function openBagModal() {
        const modal = ensureStoreModal();
        const titleEl = modal.querySelector('#smTitle');
        const bodyEl = modal.querySelector('#smBody');
        titleEl.textContent = 'Your Shopping Bag';

        function renderBagBody() {
            const bag = loadJSON(BAG_KEY);
            if (bag.length === 0) {
                bodyEl.innerHTML = `
                    <div class="sm-empty">
                        <i class="ph ph-shopping-bag"></i>
                        <p>Your bag is currently empty.</p>
                        <a href="category.html?type=all" class="btn btn-dark" style="margin-top:16px;">Browse Footwear</a>
                    </div>
                `;
                return;
            }

            const subtotal = bag.reduce((sum, item) => sum + parsePriceNum(item.price) * (Number(item.qty) || 1), 0);
            const freeShipRemaining = Math.max(0, 2999 - subtotal);

            bodyEl.innerHTML = `
                <div class="bag-shipping-note">
                    ${freeShipRemaining === 0
                        ? '<strong>Free Shipping unlocked!</strong> Your order qualifies for free delivery across India.'
                        : `Add <strong>${formatINR(freeShipRemaining)}</strong> more for Free Shipping.`
                    }
                </div>
                <div class="bag-items">
                    ${bag.map((item, idx) => `
                        <div class="bag-item">
                            <img src="${escapeAttr(item.img)}" alt="${escapeAttr(item.name)}">
                            <div>
                                <div class="bag-item-title">${escapeAttr(item.name)}</div>
                                <div class="bag-item-meta">Size: ${escapeAttr(item.size)} · ${formatINR(item.price)}</div>
                                <div class="bag-qty">
                                    <button type="button" data-bag-dec="${idx}" aria-label="Decrease quantity">-</button>
                                    <span>${Number(item.qty) || 1}</span>
                                    <button type="button" data-bag-inc="${idx}" aria-label="Increase quantity">+</button>
                                </div>
                            </div>
                            <div class="bag-item-right">
                                <strong>${formatINR(parsePriceNum(item.price) * (Number(item.qty) || 1))}</strong>
                                <button type="button" class="bag-remove" data-bag-remove="${idx}">Remove</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="bag-summary-row">
                    <span>Total</span>
                    <span>${formatINR(subtotal)}</span>
                </div>
                <div class="bag-checkout-fields">
                    <input type="text" class="sm-input" id="waCustomerName" placeholder="Your Full Name">
                    <input type="tel" class="sm-input" id="waCustomerPhone" placeholder="Mobile / WhatsApp Number">
                    <input type="text" class="sm-input full" id="waCustomerAddress" placeholder="Delivery City & Full Address">
                </div>
                <button type="button" class="sm-whatsapp-btn" id="waOrderBtn">
                    <i class="ph ph-whatsapp-logo" style="font-size:1.25rem;"></i>
                    <span>Order on WhatsApp</span>
                </button>
            `;

            bodyEl.querySelectorAll('[data-bag-dec]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const idx = Number(btn.getAttribute('data-bag-dec'));
                    const current = loadJSON(BAG_KEY);
                    if (current[idx]) {
                        if ((Number(current[idx].qty) || 1) > 1) current[idx].qty -= 1;
                        else current.splice(idx, 1);
                        saveJSON(BAG_KEY, current);
                        updateAllBagBadges();
                        renderBagBody();
                    }
                });
            });

            bodyEl.querySelectorAll('[data-bag-inc]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const idx = Number(btn.getAttribute('data-bag-inc'));
                    const current = loadJSON(BAG_KEY);
                    if (current[idx]) {
                        current[idx].qty = (Number(current[idx].qty) || 1) + 1;
                        saveJSON(BAG_KEY, current);
                        updateAllBagBadges();
                        renderBagBody();
                    }
                });
            });

            bodyEl.querySelectorAll('[data-bag-remove]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const idx = Number(btn.getAttribute('data-bag-remove'));
                    const current = loadJSON(BAG_KEY);
                    current.splice(idx, 1);
                    saveJSON(BAG_KEY, current);
                    updateAllBagBadges();
                    renderBagBody();
                });
            });

            bodyEl.querySelector('#waOrderBtn')?.addEventListener('click', () => {
                const current = loadJSON(BAG_KEY);
                const cName = bodyEl.querySelector('#waCustomerName')?.value.trim() || 'Customer';
                const cPhone = bodyEl.querySelector('#waCustomerPhone')?.value.trim() || 'Not provided';
                const cAddr = bodyEl.querySelector('#waCustomerAddress')?.value.trim() || 'Will confirm on chat';
                const lines = current.map((item, i) =>
                    `${i + 1}. ${item.name} (${item.size}) x${item.qty} - ${formatINR(parsePriceNum(item.price) * (Number(item.qty) || 1))}`
                );
                const message = [
                    'Hello SOLD OUT! I would like to place an order:',
                    '',
                    ...lines,
                    '',
                    `Total: ${formatINR(subtotal)}`,
                    `Name: ${cName}`,
                    `Phone: ${cPhone}`,
                    `Delivery Address: ${cAddr}`
                ].join('\n');
                const storeNumber = (window.SoldOutDB && window.SoldOutDB.whatsappNumber) || '';
                const waUrl = storeNumber
                    ? `https://wa.me/${storeNumber}?text=${encodeURIComponent(message)}`
                    : `https://wa.me/?text=${encodeURIComponent(message)}`;
                window.open(waUrl, '_blank', 'noopener,noreferrer');
            });
        }

        renderBagBody();
        if (!modal.open) modal.showModal();
    }

    function openWishlistModal() {
        const modal = ensureStoreModal();
        const titleEl = modal.querySelector('#smTitle');
        const bodyEl = modal.querySelector('#smBody');
        titleEl.textContent = 'Saved Wishlist';

        function renderWishBody() {
            const list = loadJSON(WISHLIST_KEY);
            if (list.length === 0) {
                bodyEl.innerHTML = `
                    <div class="sm-empty">
                        <i class="ph ph-heart"></i>
                        <p>You haven't saved any sneakers yet.</p>
                    </div>
                `;
                return;
            }
            bodyEl.innerHTML = `
                <div class="search-results">
                    ${list.map((item, idx) => `
                        <div class="search-result-item">
                            <img src="${escapeAttr(item.img)}" alt="${escapeAttr(item.name)}">
                            <div>
                                <div class="bag-item-title">${escapeAttr(item.name)}</div>
                                <div class="bag-item-meta">${escapeAttr(item.price)}</div>
                            </div>
                            <div style="display:flex; gap:6px;">
                                <button type="button" class="btn btn-dark" style="padding:7px 12px; font-size:0.75rem;" data-wish-view="${idx}">View</button>
                                <button type="button" class="bag-remove" data-wish-del="${idx}">Remove</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
            bodyEl.querySelectorAll('[data-wish-view]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const item = loadJSON(WISHLIST_KEY)[Number(btn.getAttribute('data-wish-view'))];
                    modal.close();
                    if (item) window.openSoldOutQuickView(item);
                });
            });
            bodyEl.querySelectorAll('[data-wish-del]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const current = loadJSON(WISHLIST_KEY);
                    current.splice(Number(btn.getAttribute('data-wish-del')), 1);
                    saveJSON(WISHLIST_KEY, current);
                    syncWishlistHearts();
                    renderWishBody();
                });
            });
        }

        renderWishBody();
        if (!modal.open) modal.showModal();
    }

    function openSearchModal() {
        const modal = ensureStoreModal();
        const titleEl = modal.querySelector('#smTitle');
        const bodyEl = modal.querySelector('#smBody');
        titleEl.textContent = 'Search Sneakers';

        const defaultCatalog = [
            { name: 'Sold Out Air Classic 90', price: 10495, img: 'SHOES/models/airmax-white.png', category: 'Casual Shoes' },
            { name: 'Sold Out Air Pulse 270 Crimson', price: 12995, img: 'SHOES/models/airmax-red.png', category: 'Sports Shoes' },
            { name: 'Sold Out Air Pulse 270 Cobalt', price: 12995, img: 'SHOES/models/airmax-blue.png', category: 'Sports Shoes' },
            { name: 'Sold Out Air Pulse 270 Noir', price: 13495, img: 'SHOES/models/airmax-black.png', category: 'Sports Shoes' },
            { name: 'Air Jordan 1 Retro High OG', price: 14495, img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.11.59 PM.jpeg', category: 'Sneakers' },
            { name: 'Nike Air Max 270', price: 12995, img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM (1).jpeg', category: 'Sneakers' },
            { name: 'Adidas Ultraboost 1.0', price: 15495, img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM (2).jpeg', category: 'Sports' },
            { name: 'New Balance 9060', price: 12995, img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM.jpeg', category: 'Casual' },
            { name: 'Converse Chuck 70 Hi', price: 7995, img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.11.59 PM.jpeg', category: 'Casual' },
            { name: 'Vans Old Skool', price: 5995, img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM (1).jpeg', category: 'Casual' },
            { name: 'Nike Dunk Low', price: 9495, img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM (2).jpeg', category: 'Sneakers' },
            { name: 'Adidas Samba OG', price: 8495, img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM.jpeg', category: 'Casual' },
        ];

        const storedProducts = loadJSON('soldOutProducts').filter((p) => p.status !== 'draft');
        const seen = new Set();
        const catalog = [...storedProducts, ...defaultCatalog].filter((p) => {
            const key = String(p.name || '').toLowerCase();
            if (!key || seen.has(key)) return false;
            seen.add(key);
            return true;
        });

        bodyEl.innerHTML = `
            <input type="search" class="sm-input" id="smSearchInput" placeholder="Search by shoe name or category (e.g. Jordan, Sports)...">
            <div class="search-results" id="smSearchResults"></div>
        `;

        const searchInput = bodyEl.querySelector('#smSearchInput');
        const resultsEl = bodyEl.querySelector('#smSearchResults');

        function renderResults(query) {
            const q = String(query || '').trim().toLowerCase();
            const matches = q
                ? catalog.filter((p) =>
                    String(p.name || '').toLowerCase().includes(q) ||
                    String(p.category || '').toLowerCase().includes(q)
                )
                : catalog.slice(0, 6);

            if (matches.length === 0) {
                resultsEl.innerHTML = `<div class="sm-empty"><p>No matching sneakers found.</p></div>`;
                return;
            }
            resultsEl.innerHTML = matches.map((p, idx) => `
                <button type="button" class="search-result-item" data-search-idx="${idx}">
                    <img src="${escapeAttr(p.img || 'SHOES/SNEAKERS.jpeg')}" alt="${escapeAttr(p.name)}">
                    <div>
                        <div class="bag-item-title">${escapeAttr(p.name)}</div>
                        <div class="bag-item-meta">${escapeAttr(String(p.category || 'Footwear').toUpperCase())}</div>
                    </div>
                    <strong>${formatINR(parsePriceNum(p.price))}</strong>
                </button>
            `).join('');

            resultsEl.querySelectorAll('[data-search-idx]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const item = matches[Number(btn.getAttribute('data-search-idx'))];
                    modal.close();
                    if (item) window.openSoldOutQuickView(item);
                });
            });
        }

        renderResults('');
        searchInput?.addEventListener('input', (e) => renderResults(e.target.value));
        if (!modal.open) modal.showModal();
        searchInput?.focus();
    }

    function openInfoModal(infoKey) {
        const INFO_COPY = {
            contact: { title: 'Contact Us', html: '<p>Need sizing help or an order update? Message us anytime directly from your <strong>Shopping Bag -> Order on WhatsApp</strong>, or subscribe below for new drop alerts.</p>' },
            shipping: { title: 'Shipping & Delivery', html: '<p><strong>Free Delivery across India</strong> on orders above <strong>₹2,999</strong>. Standard dispatch takes 24 hours with 2–5 business days delivery across metro and tier-2 cities.</p>' },
            returns: { title: 'Returns & Exchanges', html: '<p>Enjoy <strong>30-day hassle-free exchanges & returns</strong> on unworn footwear in original box packaging. Reach out via WhatsApp with your order details to initiate pickup.</p>' },
            'size-guide': { title: 'UK Footwear Size Guide', html: '<p><strong>UK 7</strong> = EU 41 (25.5 cm)<br><strong>UK 8</strong> = EU 42 (26.5 cm)<br><strong>UK 9</strong> = EU 43 (27.5 cm)<br><strong>UK 10</strong> = EU 44 (28.5 cm)<br><strong>UK 11</strong> = EU 45 (29.5 cm)</p>' },
            track: { title: 'Track Your Order', html: '<p>All SOLD OUT orders are confirmed and tracked live via <strong>WhatsApp</strong>. Reply to your order confirmation chat anytime for your live courier tracking link.</p>' },
            faq: { title: 'Frequently Asked Questions', html: '<p><strong>How do I place an order?</strong><br>Open any sneaker -> select your UK size -> Add to Bag -> tap <strong>Order on WhatsApp</strong>.<br><br><strong>Are all pairs authentic?</strong><br>Yes — every pair is quality-checked prior to dispatch.</p>' },
            about: { title: 'About SOLD OUT', html: '<p><strong>SOLD OUT</strong> curates everyday classics, performance runners, and statement silhouettes built around comfort, clean design, and fast doorstep delivery across India.</p>' },
            stores: { title: 'Our Store & Drops', html: '<p>Browse our full live catalog online 24/7 across <a href="category.html?type=all" style="text-decoration:underline;">Categories</a> and <a href="shoe-models.html" style="text-decoration:underline;">Interactive Shoe Models</a>.</p>' },
            payment: { title: 'Payment Options', html: '<p>We support <strong>UPI (GPay / PhonePe / Paytm)</strong>, Cards, NetBanking, and Cash on Delivery confirmed seamlessly via WhatsApp checkout.</p>' },
        };
        const entry = INFO_COPY[infoKey] || INFO_COPY.faq;
        const modal = ensureStoreModal();
        modal.querySelector('#smTitle').textContent = entry.title;
        modal.querySelector('#smBody').innerHTML = `<div class="info-content">${entry.html}</div>`;
        if (!modal.open) modal.showModal();
    }

    document.addEventListener('click', (e) => {
        const actionEl = e.target.closest('[data-action]');
        if (actionEl) {
            e.preventDefault();
            const action = actionEl.getAttribute('data-action');
            if (action === 'cart') openBagModal();
            else if (action === 'search') openSearchModal();
            else if (action === 'wishlist') openWishlistModal();
            return;
        }
        const infoEl = e.target.closest('[data-info]');
        if (infoEl) {
            e.preventDefault();
            e.stopPropagation();
            openInfoModal(infoEl.getAttribute('data-info'));
        }
    });

    updateAllBagBadges();
    syncWishlistHearts();

    // Newsletter form submission
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = newsletterForm.querySelector('input[type="email"]');
            const email = input?.value.trim();
            if (email) {
                const subs = loadJSON('soldOutNewsletter');
                if (!subs.includes(email)) subs.push(email);
                saveJSON('soldOutNewsletter', subs);
                showStoreToast(`Subscribed! Welcome to the SOLD OUT Club (${email})`);
                input.value = '';
            }
        });
    }

    // 3D Coverflow Carousel
    const leftArrow = document.querySelector('.left-arrow');
    const rightArrow = document.querySelector('.right-arrow');

    if (bestSellersGrid) {
        if (leftArrow) {
            leftArrow.addEventListener('click', () => {
                if (carouselState.currentIndex > 0) {
                    carouselState.currentIndex--;
                    updateCarousel();
                }
            });
        }

        if (rightArrow) {
            rightArrow.addEventListener('click', () => {
                const cards = document.querySelectorAll('.best-sellers .product-grid .product-card');
                if (carouselState.currentIndex < cards.length - 1) {
                    carouselState.currentIndex++;
                    updateCarousel();
                }
            });
        }

        if (bsSliderTrack && bsSliderThumb) {
            let isDraggingSlider = false;

            const getRatioFromClientX = (clientX) => {
                const rect = bsSliderTrack.getBoundingClientRect();
                const edgePad = 21.5;
                const usableWidth = Math.max(1, rect.width - edgePad * 2);
                return Math.max(0, Math.min(1, (clientX - rect.left - edgePad) / usableWidth));
            };

            const applySliderPointer = (clientX, snapToDot) => {
                const cards = document.querySelectorAll('.best-sellers .product-grid .product-card');
                if (cards.length === 0) return;
                const ratio = getRatioFromClientX(clientX);
                const nextIndex = cards.length <= 1 ? 0 : Math.round(ratio * (cards.length - 1));
                carouselState.currentIndex = nextIndex;
                updateCarousel(snapToDot ? null : ratio);
            };

            bsSliderTrack.addEventListener('pointerdown', (e) => {
                isDraggingSlider = true;
                bsSliderThumb.classList.add('dragging');
                if (bsSliderTrack.setPointerCapture) {
                    try { bsSliderTrack.setPointerCapture(e.pointerId); } catch {}
                }
                applySliderPointer(e.clientX, false);
            });

            bsSliderTrack.addEventListener('pointermove', (e) => {
                if (!isDraggingSlider) return;
                applySliderPointer(e.clientX, false);
            });

            const finishSliderDrag = (e) => {
                if (!isDraggingSlider) return;
                isDraggingSlider = false;
                bsSliderThumb.classList.remove('dragging');
                applySliderPointer(e.clientX, true);
            };

            bsSliderTrack.addEventListener('pointerup', finishSliderDrag);
            bsSliderTrack.addEventListener('pointercancel', finishSliderDrag);

            bsSliderThumb.addEventListener('keydown', (e) => {
                const cards = document.querySelectorAll('.best-sellers .product-grid .product-card');
                if (e.key === 'ArrowLeft' && carouselState.currentIndex > 0) {
                    e.preventDefault();
                    carouselState.currentIndex--;
                    updateCarousel();
                } else if (e.key === 'ArrowRight' && carouselState.currentIndex < cards.length - 1) {
                    e.preventDefault();
                    carouselState.currentIndex++;
                    updateCarousel();
                }
            });
        }

        updateCarousel();
    }

    // Load live Supabase catalog & subscribe to real-time updates across devices
    if (window.SoldOutDB && window.SoldOutDB.isConfigured()) {
        const refreshFromCloud = async () => {
            const [remoteCats, remoteProds] = await Promise.all([
                window.SoldOutDB.fetchCategories(),
                window.SoldOutDB.fetchProducts()
            ]);
            if (Array.isArray(remoteCats)) {
                try { localStorage.setItem('soldOutCategories', JSON.stringify(remoteCats)); } catch {}
                renderCategories(remoteCats);
            }
            if (Array.isArray(remoteProds)) {
                try { localStorage.setItem('soldOutProducts', JSON.stringify(remoteProds)); } catch {}
                renderBestSellers(remoteProds);
                renderNewArrivals(remoteProds);
                syncWishlistHearts();
            }
        };
        await refreshFromCloud();
        window.SoldOutDB.subscribeStoreUpdates(refreshFromCloud);
    }
});
