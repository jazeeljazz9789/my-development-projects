// ==========================================================================
//  SOLD OUT — Full Product Details Page
// ==========================================================================
document.addEventListener('DOMContentLoaded', async () => {
    const formatINR = (amount) => new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(Number(amount || 0));

    function parsePriceNum(val) {
        if (typeof val === 'number' && Number.isFinite(val)) return val;
        const n = parseFloat(String(val ?? '').replace(/[^0-9.]/g, ''));
        return Number.isFinite(n) ? n : 0;
    }

    function escapeAttr(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    const BUILTIN_FALLBACKS = [
        { name: 'Air Jordan 1 Retro High OG', price: 14495, category: 'sneakers', sku: 'AJ1-RHO-001', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.11.59 PM.jpeg', colors: ['#111', '#888'], desc: 'Iconic high-top silhouette crafted with supple leather overlays and responsive encapsulated Air cushioning.' },
        { name: 'Air Jordan 1 High', price: 14495, category: 'sneakers', img: 'SHOES/air_jordan_no_bg.png', colors: ['#111', '#888'], desc: 'Signature court-inspired sneaker built with structured ankle support and all-day outsole grip.' },
        { name: 'Nike Air Max 270', price: 12995, category: 'sneakers', sku: 'NAM-270-002', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM (1).jpeg', colors: ['#333', '#0d47a1'], desc: 'Plush 270-degree visible Air heel unit paired with lightweight engineered knit upper.' },
        { name: 'Adidas Ultraboost 1.0', price: 15495, category: 'sports', sku: 'ADU-1-003', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM (2).jpeg', colors: ['#000', '#fff'], desc: 'High-energy return midsole with adaptive knit upper for daily road runs and street comfort.' },
        { name: 'New Balance 9060', price: 12995, category: 'casual', sku: 'NB-9060-004', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM.jpeg', colors: ['#3e2723', '#5d4037'], desc: 'Futuristic sculpted pod midsole blended with heritage layered mesh and suede.' },
        { name: 'Converse Chuck 70 Hi', price: 7995, category: 'casual', sku: 'CC-70H-005', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.11.59 PM.jpeg', colors: ['#000', '#f5f5dc'], desc: 'Heavyweight canvas high-top with elevated glossy foxing and OrthoLite cushioning.' },
        { name: 'Vans Old Skool', price: 5995, category: 'casual', sku: 'VOS-006', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM (1).jpeg', colors: ['#111', '#777'], desc: 'Low-top skate icon featuring reinforced toe caps and signature waffle rubber grip.' },
        { name: 'Nike Dunk Low', price: 9495, category: 'sneakers', sku: 'NDL-007', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM (2).jpeg', colors: ['#eee', '#000'], desc: 'Crisp low-cut basketball heritage sneaker with padded collar and clean colour-blocked leather.' },
        { name: 'Adidas Samba OG', price: 8495, category: 'casual', sku: 'ASO-008', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM.jpeg', colors: ['#fff', '#111'], desc: 'Timeless indoor terrace silhouette featuring a soft leather upper, suede T-toe, and gum outsole.' },
        { name: 'Puma RS-X', price: 9995, category: 'sports', sku: 'PRS-009', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.11.59 PM.jpeg', colors: ['#e53935', '#000'], desc: 'Bold chunky runner silhouette with Running System cushioning for daily street impact.' },
        { name: 'Asics Gel-Kayano 14', price: 12995, category: 'sports', sku: 'AGK-010', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM (1).jpeg', colors: ['#888', '#0047AB'], desc: 'Late-2000s performance runner reissued with layered synthetic leather and GEL heel absorption.' },
    ];

    const params = new URLSearchParams(window.location.search);
    const paramName = (params.get('name') || '').trim();
    const paramId = (params.get('id') || '').trim();

    function loadStoredList(key) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key) || '[]');
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function getSessionSelected() {
        try {
            return JSON.parse(sessionStorage.getItem('soldOutSelectedProduct') || 'null');
        } catch {
            return null;
        }
    }

    let storedProducts = loadStoredList('soldOutProducts');
    if (window.SoldOutDB && window.SoldOutDB.isConfigured()) {
        const remote = await window.SoldOutDB.fetchProducts();
        if (Array.isArray(remote)) {
            storedProducts = remote;
            try { localStorage.setItem('soldOutProducts', JSON.stringify(remote)); } catch {}
        }
    }

    const sessionProduct = getSessionSelected();
    const combinedPool = [];
    const seenNames = new Set();
    [...storedProducts, ...BUILTIN_FALLBACKS].forEach((p) => {
        const key = String(p.name || '').toLowerCase();
        if (key && !seenNames.has(key)) {
            seenNames.add(key);
            combinedPool.push(p);
        }
    });

    let activeProduct = null;
    if (paramId) {
        activeProduct = combinedPool.find((p) => String(p.id) === paramId) || null;
    }
    if (!activeProduct && paramName) {
        activeProduct = combinedPool.find((p) => String(p.name || '').toLowerCase() === paramName.toLowerCase()) || null;
    }
    if (!activeProduct && sessionProduct && (!paramName || String(sessionProduct.name || '').toLowerCase() === paramName.toLowerCase())) {
        activeProduct = sessionProduct;
    }
    if (!activeProduct) {
        activeProduct = combinedPool[0];
    }

    // Merge rich stored metadata if sessionProduct came from a category card
    if (activeProduct && sessionProduct && String(sessionProduct.name || '').toLowerCase() === String(activeProduct.name || '').toLowerCase()) {
        activeProduct = { ...activeProduct, ...sessionProduct, desc: activeProduct.desc || sessionProduct.desc || sessionProduct.description };
    }

    // Render Product Details
    const pdpBreadcrumbCat = document.getElementById('pdpBreadcrumbCat');
    const pdpBreadcrumbName = document.getElementById('pdpBreadcrumbName');
    const pdpBackLink = document.getElementById('pdpBackLink');
    const pdpBadge = document.getElementById('pdpBadge');
    const pdpMainImg = document.getElementById('pdpMainImg');
    const pdpCategory = document.getElementById('pdpCategory');
    const pdpTitle = document.getElementById('pdpTitle');
    const pdpPrice = document.getElementById('pdpPrice');
    const pdpDesc = document.getElementById('pdpDesc');
    const pdpMetaList = document.getElementById('pdpMetaList');
    const pdpSwatchesWrap = document.getElementById('pdpSwatchesWrap');
    const pdpSwatches = document.getElementById('pdpSwatches');
    const pdpSizeGrid = document.getElementById('pdpSizeGrid');
    const pdpAddBagBtn = document.getElementById('pdpAddBagBtn');
    const pdpWhatsAppBtn = document.getElementById('pdpWhatsAppBtn');
    const pdpWishlistBtn = document.getElementById('pdpWishlistBtn');
    const pdpWishLabel = document.getElementById('pdpWishLabel');
    const relatedGrid = document.getElementById('dynamic-product-grid');

    const rawCategorySlug = activeProduct.category ? String(activeProduct.category).toLowerCase() : 'all';
    const categoryText = activeProduct.categoryLabel || activeProduct.subtitle || (activeProduct.category ? `${activeProduct.category.charAt(0).toUpperCase()}${activeProduct.category.slice(1)} Shoes` : "Men's Footwear");
    const priceNum = parsePriceNum(activeProduct.displayPrice || activeProduct.price);
    const formattedPrice = formatINR(priceNum);
    const imageSrc = activeProduct.image || activeProduct.img || 'SHOES/product/WhatsApp Image 2026-09-21 at 9.11.59 PM.jpeg';

    document.title = `${activeProduct.name} | SOLD OUT`;
    if (pdpBreadcrumbCat) {
        pdpBreadcrumbCat.textContent = categoryText;
        pdpBreadcrumbCat.href = `category.html?type=${encodeURIComponent(rawCategorySlug === 'all' ? 'all' : rawCategorySlug)}`;
    }
    if (pdpBackLink) {
        pdpBackLink.href = `category.html?type=${encodeURIComponent(rawCategorySlug === 'all' ? 'all' : rawCategorySlug)}`;
    }
    if (pdpBreadcrumbName) pdpBreadcrumbName.textContent = activeProduct.name;
    if (pdpMainImg) {
        pdpMainImg.src = imageSrc;
        pdpMainImg.alt = activeProduct.name;
    }
    if (pdpBadge) {
        pdpBadge.textContent = activeProduct.status === 'out-of-stock' ? 'Out of Stock' : (activeProduct.badge || 'Just In');
    }
    if (pdpCategory) pdpCategory.textContent = categoryText;
    if (pdpTitle) pdpTitle.textContent = activeProduct.name;
    if (pdpPrice) pdpPrice.textContent = formattedPrice;
    if (pdpDesc) {
        pdpDesc.textContent = activeProduct.desc || activeProduct.description || 'Engineered for everyday comfort and bold street appeal. Crafted with breathable upper panels, responsive midsole cushioning, and a high-traction rubber outsole.';
    }

    if (pdpMetaList) {
        const sku = activeProduct.sku || 'SO-DROP-2026';
        const stockText = activeProduct.status === 'out-of-stock'
            ? 'Currently Out of Stock'
            : (activeProduct.stock ? `In Stock (${activeProduct.stock} pairs ready to ship)` : 'In Stock · Ready to Ship');
        pdpMetaList.innerHTML = `
            <li><strong>Collection:</strong> ${escapeAttr(categoryText)}</li>
            <li><strong>Style Code:</strong> ${escapeAttr(sku)}</li>
            <li><strong>Availability:</strong> ${escapeAttr(stockText)}</li>
        `;
    }

    if (Array.isArray(activeProduct.colors) && activeProduct.colors.length > 0 && pdpSwatches && pdpSwatchesWrap) {
        pdpSwatchesWrap.hidden = false;
        pdpSwatches.innerHTML = activeProduct.colors.map((c, idx) => `
            <span class="pdp-swatch-dot ${idx === 0 ? 'active' : ''}" style="background-color: ${escapeAttr(c)};"></span>
        `).join('');
    }

    // UK Size Picker
    pdpSizeGrid?.querySelectorAll('.pdp-size-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            pdpSizeGrid.querySelectorAll('.pdp-size-btn').forEach((b) =>
                b.setAttribute('aria-pressed', String(b === btn))
            );
        });
    });

    function getSelectedSize() {
        return pdpSizeGrid?.querySelector('.pdp-size-btn[aria-pressed="true"]')?.dataset.size || 'UK 8';
    }

    // Add to Bag
    pdpAddBagBtn?.addEventListener('click', () => {
        if (typeof window.soldOutAddToBag === 'function') {
            window.soldOutAddToBag({
                name: activeProduct.name,
                price: priceNum,
                size: getSelectedSize(),
                img: imageSrc,
            });
        }
    });

    // Instant Order on WhatsApp
    pdpWhatsAppBtn?.addEventListener('click', () => {
        const size = getSelectedSize();
        const message = [
            'Hello SOLD OUT! I want to order this shoe:',
            '',
            `Product: ${activeProduct.name}`,
            `Size: ${size}`,
            `Price: ${formattedPrice}`,
            '',
            'Please let me know availability and payment steps.'
        ].join('\n');
        const storeNum = (window.SoldOutDB && window.SoldOutDB.whatsappNumber) || '';
        const url = storeNum
            ? `https://wa.me/${storeNum}?text=${encodeURIComponent(message)}`
            : `https://wa.me/?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
    });

    // Wishlist button sync on PDP
    function syncPdpWishlistBtn() {
        try {
            const list = JSON.parse(localStorage.getItem('soldOutWishlist') || '[]');
            const isSaved = Array.isArray(list) && list.some((i) => String(i.name || '').toLowerCase() === String(activeProduct.name || '').toLowerCase());
            const icon = pdpWishlistBtn?.querySelector('i');
            if (icon) {
                icon.classList.toggle('ph-heart-fill', isSaved);
                icon.classList.toggle('ph-heart', !isSaved);
                icon.style.color = isSaved ? '#e53935' : '';
            }
            if (pdpWishLabel) pdpWishLabel.textContent = isSaved ? 'Favourited' : 'Favourite';
        } catch {}
    }

    pdpWishlistBtn?.addEventListener('click', () => {
        try {
            const list = JSON.parse(localStorage.getItem('soldOutWishlist') || '[]');
            const safeList = Array.isArray(list) ? list : [];
            const idx = safeList.findIndex((i) => String(i.name || '').toLowerCase() === String(activeProduct.name || '').toLowerCase());
            if (idx !== -1) safeList.splice(idx, 1);
            else safeList.unshift({ name: activeProduct.name, price: formattedPrice, img: imageSrc });
            localStorage.setItem('soldOutWishlist', JSON.stringify(safeList));
            syncPdpWishlistBtn();
            if (typeof window.syncSoldOutWishlistHearts === 'function') window.syncSoldOutWishlistHearts();
        } catch {}
    });
    syncPdpWishlistBtn();

    // Render Related Products ("You Might Also Like")
    if (relatedGrid) {
        const related = combinedPool
            .filter((p) => String(p.name || '').toLowerCase() !== String(activeProduct.name || '').toLowerCase() && p.status !== 'draft')
            .slice(0, 4);

        relatedGrid.innerHTML = related.map((p, idx) => {
            const pSub = p.category ? `${p.category.charAt(0).toUpperCase()}${p.category.slice(1)} Shoes` : "Men's Shoes";
            return typeof window.renderSoldOutProductCard === 'function'
                ? window.renderSoldOutProductCard({ ...p, subtitle: pSub }, `data-related-index="${idx}" style="cursor:pointer;"`)
                : '';
        }).join('');

        relatedGrid.addEventListener('click', (e) => {
            if (e.target.closest('.wishlist-btn') || e.target.closest('.card-size-btn') || e.target.closest('.card-add-btn') || e.target.closest('.card-size-guide')) return;
            const card = e.target.closest('.product-card');
            if (!card) return;
            const item = related[Number(card.getAttribute('data-related-index'))];
            if (item && typeof window.openSoldOutQuickView === 'function') {
                window.openSoldOutQuickView(item);
            }
        });

        if (typeof window.syncSoldOutWishlistHearts === 'function') {
            window.syncSoldOutWishlistHearts();
        }
    }
});
