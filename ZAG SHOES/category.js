document.addEventListener('DOMContentLoaded', async () => {
    const escapeAttr = (str) => String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    // 1. Get the category type from the URL
    const params = new URLSearchParams(window.location.search);
    const categoryType = params.get('type');

    const titleElement = document.getElementById('category-title');
    const descElement = document.getElementById('category-desc');
    const gridElement = document.getElementById('dynamic-product-grid');
    const resultsCountEl = document.getElementById('resultsCount');
    const filterActiveBadge = document.getElementById('filterActiveBadge');
    const openFilterBtn = document.getElementById('openFilterBtn');
    const filterDialog = document.getElementById('filterDialog');
    const closeFilterBtn = document.getElementById('closeFilterBtn');
    const clearFilterBtn = document.getElementById('clearFilterBtn');
    const applyFilterBtn = document.getElementById('applyFilterBtn');
    const filterJustIn = document.getElementById('filterJustIn');
    const filterLast30 = document.getElementById('filterLast30');
    const filterCategoryList = document.getElementById('filterCategoryList');

    const filterState = {
        sortBy: 'featured',
        categories: new Set(),
        sizes: new Set(),
        justInOnly: false,
        last30Days: false,
        colors: new Set(),
    };
    let initializedCategoryFromUrl = false;
    let availableCategoryMap = new Map();
    let allCollectionProducts = [];
    let currentCollectionTitle = 'ALL PRODUCTS';

    function parsePriceNumber(val) {
        if (typeof val === 'number' && Number.isFinite(val)) return val;
        const n = parseFloat(String(val ?? '').replace(/[^0-9.]/g, ''));
        return Number.isFinite(n) ? n : 0;
    }

    function inferColorFamilies(colors) {
        const list = Array.isArray(colors) && colors.length ? colors : ['#111', '#fff'];
        const families = new Set();
        list.forEach((raw) => {
            const c = String(raw || '').toLowerCase();
            if (c.includes('#fff') || c.includes('#f4f4f4') || c.includes('#eee')) families.add('white');
            else if (c.includes('#000') || c.includes('#111') || c.includes('#222') || c.includes('#333')) families.add('black');
            else if (c.includes('#e53935') || c.includes('red') || c.includes('ff0000')) families.add('red');
            else if (c.includes('0047ab') || c.includes('0d47a1') || c.includes('blue')) families.add('blue');
            else if (c.includes('888') || c.includes('555') || c.includes('777') || c.includes('grey')) families.add('grey');
            else if (c.includes('4a3018') || c.includes('8b4513') || c.includes('3e2723') || c.includes('5d4037') || c.includes('ff8c00')) families.add('brown');
        });
        if (families.size === 0) families.add('black');
        return families;
    }

    const formatINR = (amount) => new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(Number(amount || 0));

    // 2. Define Mock Database
    const productDB = {
        'sneakers': {
            title: 'SNEAKERS',
            desc: 'Step up your game with our premium sneakers.',
            products: [
                { name: 'Air Jordan 1 High', price: '₹14,495', img: 'SHOES/air_jordan_no_bg.png', colors: ['#111', '#888'] },
                { name: 'Nike Dunk Low', price: '₹9,495', img: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#000', '#fff'] },
                { name: 'Yeezy Boost 350', price: '₹19,495', img: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#f4f4f4'] },
                { name: 'New Balance 550', price: '₹9,495', img: 'https://images.unsplash.com/photo-1539185441755-769473a23570?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#fff', '#222'] },
                { name: 'Adidas Forum Low', price: '₹8,495', img: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#fff', '#0047AB'] },
                { name: 'Puma RS-X', price: '₹9,995', img: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#000', '#fff', '#e53935'] },
                { name: 'Converse Chuck 70', price: '₹7,495', img: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#000'] },
                { name: 'Vans Old Skool', price: '₹5,995', img: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#111'] }
            ]
        },
        'sports': {
            title: 'SPORTS SHOES',
            desc: 'High-performance footwear for all your athletic needs.',
            products: [
                { name: 'Nike Air Zoom Pegasus', price: '₹10,995', img: 'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#000', '#fff'] },
                { name: 'Adidas Ultraboost 22', price: '₹15,995', img: 'https://images.unsplash.com/photo-1584735174965-48c48d7edce7?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#111', '#555'] },
                { name: 'Under Armour HOVR', price: '₹12,995', img: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#ff8c00', '#fff'] },
                { name: 'Puma Velocity Nitro', price: '₹9,995', img: 'https://images.unsplash.com/photo-1552346154-21d32810baa3?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#222', '#111'] },
                { name: 'Asics Gel-Nimbus', price: '₹13,495', img: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#fff', '#000'] }
            ]
        },
        'casual': {
            title: 'CASUAL',
            desc: 'Everyday comfort and style for any occasion.',
            products: [
                { name: 'Common Projects Achilles', price: '₹34,995', img: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#fff'] },
                { name: 'Vans Slip-On', price: '₹5,495', img: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#111', '#fff'] },
                { name: 'Nike Blazer Mid', price: '₹8,995', img: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#fff', '#000'] },
                { name: 'Adidas Stan Smith', price: '₹8,495', img: 'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#fff', '#0047AB'] },
                { name: 'Reebok Club C 85', price: '₹7,495', img: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#fff'] }
            ]
        },
        'formal': {
            title: 'FORMAL SHOES',
            desc: 'Elegant styles for special occasions and professional settings.',
            products: [
                { name: 'Classic Oxford', price: '₹12,995', img: 'https://images.unsplash.com/photo-1614252339474-124b89c368d4?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#000', '#4a3018'] },
                { name: 'Leather Derby', price: '₹11,495', img: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614c3a?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#000', '#8b4513'] },
                { name: 'Penny Loafer', price: '₹9,995', img: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#000', '#8b4513'] },
                { name: 'Monk Strap', price: '₹13,495', img: 'https://images.unsplash.com/photo-1611100516144-884639908354?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#4a3018'] },
                { name: 'Chelsea Boot', price: '₹15,495', img: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', colors: ['#000', '#4a3018'] }
            ]
        }
    };

    // 3. Render category products from storage or Supabase
    function loadLocalArray(key) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key) || '[]');
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function renderCategoryView(storedCategories, storedProducts) {
        const normalizedType = (categoryType || 'all').toLowerCase();
        const customCat = Array.isArray(storedCategories)
            ? storedCategories.find(c => c.slug === normalizedType && c.status !== 'draft')
            : null;
        const baseData = productDB[normalizedType];

        const virtualCollections = {
            'all': {
                title: 'ALL FOOTWEAR',
                desc: 'Browse the complete SOLD OUT collection across Sneakers, Sports, Casual, and Formal.',
            },
            'new-in': {
                title: 'NEW IN — LATEST DROPS',
                desc: 'Fresh arrivals and newly released pairs just added to the store.',
            },
            'sale': {
                title: 'FEATURED VALUE DROPS',
                desc: 'Everyday rotation pairs and fan-favorite silhouettes.',
            },
        };

        const isVirtual = Boolean(virtualCollections[normalizedType]);

        if (!isVirtual && !baseData && !customCat) {
            titleElement.textContent = "ALL PRODUCTS";
            descElement.textContent = "Explore our entire range of premium footwear.";
            gridElement.innerHTML = "<p>Please select a category from the home page.</p>";
            return;
        }

        // Build complete category map (built-in + active custom Supabase/admin categories)
        const catMap = new Map();
        Object.entries(productDB).forEach(([slug, meta]) => {
            catMap.set(slug, { slug, title: meta.title, desc: meta.desc });
        });
        if (Array.isArray(storedCategories)) {
            storedCategories
                .filter(c => c.status !== 'draft' && c.slug)
                .forEach(c => {
                    catMap.set(c.slug, {
                        slug: c.slug,
                        title: c.name.toUpperCase(),
                        label: c.name,
                        desc: c.desc || `Explore our ${c.name} collection.`,
                    });
                });
        }
        availableCategoryMap = catMap;

        // Pre-select the URL category on initial load so clicking "Sneakers" starts filtered to Sneakers
        // while still letting the user toggle/add other categories inside the Filter panel
        if (!initializedCategoryFromUrl) {
            initializedCategoryFromUrl = true;
            if (!isVirtual && (baseData || customCat)) {
                filterState.categories.add(normalizedType);
            }
        }

        // Render dynamic Category checkboxes inside the Filter modal
        if (filterCategoryList) {
            filterCategoryList.innerHTML = [...catMap.values()].map(cat => {
                const label = cat.label || (cat.slug.charAt(0).toUpperCase() + cat.slug.slice(1));
                const checked = filterState.categories.has(cat.slug) ? 'checked' : '';
                return `
                    <label class="fd-check-row">
                        <input type="checkbox" class="fd-cat-checkbox" value="${escapeAttr(cat.slug)}" ${checked}>
                        <span class="fd-check-box"><i class="ph ph-check" aria-hidden="true"></i></span>
                        <span>${escapeAttr(label)}</span>
                    </label>
                `;
            }).join('');

            filterCategoryList.querySelectorAll('.fd-cat-checkbox').forEach((cb) => {
                cb.addEventListener('change', () => {
                    if (cb.checked) filterState.categories.add(cb.value);
                    else filterState.categories.delete(cb.value);
                    renderFilteredProducts();
                });
            });
        }

        // Build full pool of products across all categories so multi-category filtering works live
        let baseProducts = [];
        Object.entries(productDB).forEach(([catSlug, catGroup]) => {
            const subText = `${catSlug.charAt(0).toUpperCase()}${catSlug.slice(1)} Shoes`;
            catGroup.products.forEach(item => {
                if (!baseProducts.some(existing => existing.name.toLowerCase() === item.name.toLowerCase())) {
                    baseProducts.push({ ...item, category: catSlug, subtitle: item.subtitle || subText });
                }
            });
        });

        if (Array.isArray(storedProducts)) {
            const seenNames = new Set(baseProducts.map(p => p.name.toLowerCase()));
            const activeStored = storedProducts.filter(p => p.status !== 'draft');
            const customOnes = activeStored
                .filter(p => !seenNames.has(p.name.toLowerCase()))
                .reverse()
                .map(p => {
                    const slug = String(p.category || 'sneakers').toLowerCase();
                    const catEntry = catMap.get(slug);
                    const subLabel = catEntry?.label ? `${catEntry.label} Shoes` : `${slug.charAt(0).toUpperCase()}${slug.slice(1)} Shoes`;
                    return {
                        id: p.id,
                        name: p.name,
                        category: slug,
                        isCustom: true,
                        price: formatINR(p.price),
                        img: p.img || 'SHOES/SNEAKERS.jpeg',
                        desc: p.desc || '',
                        subtitle: subLabel,
                        badge: p.status === 'out-of-stock' ? 'Out of Stock' : 'Just In',
                        colors: ['#111', '#888'],
                    };
                });
            baseProducts = [...customOnes, ...baseProducts];
        }

        const virtualMeta = virtualCollections[normalizedType];
        const data = {
            title: customCat ? customCat.name.toUpperCase() : (virtualMeta ? virtualMeta.title : baseData.title),
            desc: customCat?.desc || virtualMeta?.desc || baseData?.desc || 'Explore our curated collection.',
            products: baseProducts.map((item, idx) => ({
                ...item,
                _order: idx,
                _isNew: Boolean(item.isCustom) || idx < 6,
                _recent30: Boolean(item.isCustom) || idx % 2 === 0,
                _sizes: Array.isArray(item.sizes) ? item.sizes : ['6', '7', '8', '9', '10', '11'],
                _colorFamilies: inferColorFamilies(item.colors),
                badge: item.badge || (idx % 3 === 0 || item.isCustom ? 'Just In' : ''),
            })),
        };
        titleElement.textContent = data.title;
        descElement.textContent = data.desc;
        currentCollectionTitle = data.title;
        allCollectionProducts = data.products;
        renderFilteredProducts();
    }

    function countActiveFilters() {
        let count = 0;
        if (filterState.sortBy !== 'featured') count += 1;
        if (filterState.categories.size > 0) count += filterState.categories.size;
        if (filterState.sizes.size > 0) count += filterState.sizes.size;
        if (filterState.justInOnly) count += 1;
        if (filterState.last30Days) count += 1;
        if (filterState.colors.size > 0) count += filterState.colors.size;
        return count;
    }

    function getFilteredProducts() {
        let list = allCollectionProducts.filter((product) => {
            if (filterState.categories.size > 0 && !filterState.categories.has(String(product.category || '').toLowerCase())) {
                return false;
            }
            if (filterState.justInOnly && product.badge !== 'Just In') return false;
            if (filterState.last30Days && !product._recent30) return false;
            if (filterState.sizes.size > 0) {
                const hasSize = [...filterState.sizes].some((s) => product._sizes.includes(s));
                if (!hasSize) return false;
            }
            if (filterState.colors.size > 0) {
                const hasColor = [...filterState.colors].some((c) => product._colorFamilies.has(c));
                if (!hasColor) return false;
            }
            return true;
        });

        if (filterState.sortBy === 'price-desc') {
            list = [...list].sort((a, b) => parsePriceNumber(b.price) - parsePriceNumber(a.price));
        } else if (filterState.sortBy === 'price-asc') {
            list = [...list].sort((a, b) => parsePriceNumber(a.price) - parsePriceNumber(b.price));
        } else if (filterState.sortBy === 'newest') {
            list = [...list].sort((a, b) => Number(b._isNew) - Number(a._isNew) || a._order - b._order);
        }
        return list;
    }

    function updateCollectionHeading() {
        if (filterState.categories.size === 1) {
            const singleSlug = [...filterState.categories][0];
            const meta = availableCategoryMap.get(singleSlug);
            if (meta) {
                currentCollectionTitle = meta.title;
                if (titleElement) titleElement.textContent = meta.title;
                if (descElement) descElement.textContent = meta.desc;
            }
        } else if (filterState.categories.size > 1) {
            currentCollectionTitle = 'SELECTED FOOTWEAR';
            if (titleElement) titleElement.textContent = 'SELECTED FOOTWEAR';
            if (descElement) descElement.textContent = 'Showing products across your selected categories.';
        } else {
            const urlType = (categoryType || 'all').toLowerCase();
            if (urlType === 'new-in') {
                currentCollectionTitle = 'NEW IN — LATEST DROPS';
                if (titleElement) titleElement.textContent = currentCollectionTitle;
                if (descElement) descElement.textContent = 'Fresh arrivals and newly released pairs just added to the store.';
            } else if (urlType === 'sale') {
                currentCollectionTitle = 'FEATURED VALUE DROPS';
                if (titleElement) titleElement.textContent = currentCollectionTitle;
                if (descElement) descElement.textContent = 'Everyday rotation pairs and fan-favorite silhouettes.';
            } else {
                currentCollectionTitle = 'ALL FOOTWEAR';
                if (titleElement) titleElement.textContent = 'ALL FOOTWEAR';
                if (descElement) descElement.textContent = 'Browse the complete SOLD OUT collection across Sneakers, Sports, Casual, and Formal.';
            }
        }
    }

    function updateFilterBadges(filteredCount) {
        if (resultsCountEl) {
            resultsCountEl.textContent = `${filteredCount} Result${filteredCount === 1 ? '' : 's'}`;
        }
        const activeCount = countActiveFilters();
        if (filterActiveBadge) {
            filterActiveBadge.textContent = String(activeCount);
            filterActiveBadge.hidden = activeCount === 0;
        }
        if (clearFilterBtn) {
            clearFilterBtn.textContent = activeCount > 0 ? `Clear (${activeCount})` : 'Clear';
        }
        if (applyFilterBtn) {
            applyFilterBtn.textContent = `View (${filteredCount})`;
        }
    }

    function renderFilteredProducts() {
        updateCollectionHeading();
        const filtered = getFilteredProducts();
        updateFilterBadges(filtered.length);

        if (filtered.length === 0) {
            gridElement.innerHTML = "<p>No products match the selected filters. Try clearing one or more filters.</p>";
            return;
        }

        gridElement.dataset.categoryTitle = currentCollectionTitle;
        window.__soldOutCategoryProducts = filtered;

        let gridHTML = '';
        filtered.forEach((product, idx) => {
            const subtitleText = product.subtitle || `${currentCollectionTitle.charAt(0)}${currentCollectionTitle.slice(1).toLowerCase()}`;
            if (typeof window.renderSoldOutProductCard === 'function') {
                gridHTML += window.renderSoldOutProductCard({ ...product, subtitle: subtitleText }, `data-product-index="${idx}" style="cursor: pointer;"`);
            }
        });

        gridElement.innerHTML = gridHTML;
        if (typeof window.syncSoldOutWishlistHearts === 'function') {
            window.syncSoldOutWishlistHearts();
        }
    }

    // Filter Dialog Interactions
    openFilterBtn?.addEventListener('click', () => {
        if (!filterDialog) return;
        updateFilterBadges(getFilteredProducts().length);
        filterDialog.showModal();
    });

    closeFilterBtn?.addEventListener('click', () => filterDialog?.close('close'));
    applyFilterBtn?.addEventListener('click', () => {
        renderFilteredProducts();
        filterDialog?.close('apply');
    });

    filterDialog?.querySelectorAll('input[name="sortBy"]').forEach((radio) => {
        radio.addEventListener('change', () => {
            filterState.sortBy = radio.value;
            renderFilteredProducts();
        });
    });

    filterDialog?.querySelectorAll('.fd-size-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const size = btn.dataset.size;
            if (filterState.sizes.has(size)) {
                filterState.sizes.delete(size);
                btn.classList.remove('active');
            } else {
                filterState.sizes.add(size);
                btn.classList.add('active');
            }
            renderFilteredProducts();
        });
    });

    filterJustIn?.addEventListener('change', () => {
        filterState.justInOnly = Boolean(filterJustIn.checked);
        renderFilteredProducts();
    });

    filterLast30?.addEventListener('change', () => {
        filterState.last30Days = Boolean(filterLast30.checked);
        renderFilteredProducts();
    });

    filterDialog?.querySelectorAll('.fd-color-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const color = btn.dataset.color;
            if (filterState.colors.has(color)) {
                filterState.colors.delete(color);
                btn.classList.remove('active');
            } else {
                filterState.colors.add(color);
                btn.classList.add('active');
            }
            renderFilteredProducts();
        });
    });

    clearFilterBtn?.addEventListener('click', () => {
        filterState.sortBy = 'featured';
        filterState.categories.clear();
        filterState.sizes.clear();
        filterState.justInOnly = false;
        filterState.last30Days = false;
        filterState.colors.clear();

        const defaultRadio = filterDialog?.querySelector('input[name="sortBy"][value="featured"]');
        if (defaultRadio) defaultRadio.checked = true;
        filterCategoryList?.querySelectorAll('.fd-cat-checkbox').forEach((cb) => { cb.checked = false; });
        if (filterJustIn) filterJustIn.checked = false;
        if (filterLast30) filterLast30.checked = false;
        filterDialog?.querySelectorAll('.fd-size-btn.active, .fd-color-btn.active').forEach((el) => el.classList.remove('active'));
        renderFilteredProducts();
    });

    if (filterDialog && !('closedBy' in HTMLDialogElement.prototype)) {
        const outside = (e) => {
            const r = filterDialog.getBoundingClientRect();
            return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        let pressedOutside = false;
        filterDialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
        filterDialog.addEventListener('pointerup', (e) => {
            if (pressedOutside && outside(e)) filterDialog.close('dismiss');
        });
    }

    // Delegated card click -> open full Product Details (size/cart/wishlist handled cleanly)
    gridElement.addEventListener('click', (e) => {
        if (e.target.closest('.wishlist-btn') || e.target.closest('.card-size-btn') || e.target.closest('.card-add-btn') || e.target.closest('.card-size-guide')) return;

        const card = e.target.closest('.product-card');
        if (card) {
            e.preventDefault();
            const idx = Number(card.getAttribute('data-product-index'));
            const item = (window.__soldOutCategoryProducts || [])[idx];
            if (item && typeof window.openSoldOutQuickView === 'function') {
                window.openSoldOutQuickView({
                    ...item,
                    categoryLabel: gridElement.dataset.categoryTitle || 'Category',
                });
            }
        }
    });

    renderCategoryView(loadLocalArray('soldOutCategories'), loadLocalArray('soldOutProducts'));

    if (window.SoldOutDB && window.SoldOutDB.isConfigured()) {
        const refreshFromCloud = async () => {
            const [remoteCats, remoteProds] = await Promise.all([
                window.SoldOutDB.fetchCategories(),
                window.SoldOutDB.fetchProducts()
            ]);
            if (Array.isArray(remoteCats)) {
                try { localStorage.setItem('soldOutCategories', JSON.stringify(remoteCats)); } catch {}
            }
            if (Array.isArray(remoteProds)) {
                try { localStorage.setItem('soldOutProducts', JSON.stringify(remoteProds)); } catch {}
            }
            renderCategoryView(
                Array.isArray(remoteCats) ? remoteCats : loadLocalArray('soldOutCategories'),
                Array.isArray(remoteProds) ? remoteProds : loadLocalArray('soldOutProducts')
            );
        };
        await refreshFromCloud();
        window.SoldOutDB.subscribeStoreUpdates(refreshFromCloud);
    }
});
