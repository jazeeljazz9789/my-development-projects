// ==========================================================================
//  SOLD OUT — Admin Panel JavaScript
// ==========================================================================

document.addEventListener('DOMContentLoaded', async () => {
    const sbConfigured = Boolean(window.SoldOutDB && window.SoldOutDB.isConfigured());

    // ======================================================================
    //  Auth Guard (Fail-closed: requires verified Supabase Auth session)
    // ======================================================================
    let user = {};
    if (!sbConfigured) {
        sessionStorage.removeItem('soldOutAdminAuth');
        sessionStorage.removeItem('soldOutAdminUser');
        window.location.href = 'admin-login.html';
        return;
    }
    try {
        const client = window.SoldOutDB.getClient();
        const { data } = await client.auth.getSession();
        if (!data?.session?.user) {
            sessionStorage.removeItem('soldOutAdminAuth');
            sessionStorage.removeItem('soldOutAdminUser');
            window.location.href = 'admin-login.html';
            return;
        }
        user = {
            email: data.session.user.email || '',
            name: 'SOLD OUT Admin',
            role: 'Admin',
            avatar: 'SO'
        };
        sessionStorage.setItem('soldOutAdminAuth', 'true');
        sessionStorage.setItem('soldOutAdminUser', JSON.stringify(user));
    } catch {
        sessionStorage.removeItem('soldOutAdminAuth');
        sessionStorage.removeItem('soldOutAdminUser');
        window.location.href = 'admin-login.html';
        return;
    }

    // Load user info into sidebar
    const sidebarAvatar = document.getElementById('sidebarAvatar');
    const sidebarName = document.getElementById('sidebarName');
    const sidebarRole = document.getElementById('sidebarRole');
    if (user.avatar) sidebarAvatar.textContent = user.avatar;
    if (user.name) sidebarName.textContent = user.name;
    if (user.role) sidebarRole.textContent = user.role;

    // ======================================================================
    //  State & Storage
    // ======================================================================
    const DEFAULT_CATEGORIES = [
        { id: 1, name: 'Sneakers', slug: 'sneakers', desc: 'Step up your game with our premium sneakers.', img: 'SHOES/SNEAKERS.jpeg', status: 'active' },
        { id: 2, name: 'Sports', slug: 'sports', desc: 'High-performance footwear for all your athletic needs.', img: 'SHOES/SPORTS.jpeg', status: 'active' },
        { id: 3, name: 'Casual', slug: 'casual', desc: 'Everyday comfort and style for any occasion.', img: 'SHOES/CASUAL.jpeg', status: 'active' },
        { id: 4, name: 'Formal', slug: 'formal', desc: 'Elegant styles for special occasions and professional settings.', img: 'SHOES/FORMAL.jpeg', status: 'active' },
    ];

    const formatINR = (amount) => new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(Number(amount || 0));

    const DEFAULT_PRODUCTS = [
        { id: 1, name: 'Air Jordan 1 Retro High OG', sku: 'AJ1-RHO-001', category: 'sneakers', price: 14495, stock: 45, status: 'active', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.11.59 PM.jpeg' },
        { id: 2, name: 'Nike Air Max 270', sku: 'NAM-270-002', category: 'sneakers', price: 12995, stock: 32, status: 'active', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM (1).jpeg' },
        { id: 3, name: 'Adidas Ultraboost 1.0', sku: 'ADU-1-003', category: 'sports', price: 15495, stock: 18, status: 'active', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM (2).jpeg' },
        { id: 4, name: 'New Balance 9060', sku: 'NB-9060-004', category: 'casual', price: 12995, stock: 7, status: 'low-stock', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM.jpeg' },
        { id: 5, name: 'Converse Chuck 70 Hi', sku: 'CC-70H-005', category: 'casual', price: 7995, stock: 61, status: 'active', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.11.59 PM.jpeg' },
        { id: 6, name: 'Vans Old Skool', sku: 'VOS-006', category: 'casual', price: 5995, stock: 0, status: 'out-of-stock', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM (1).jpeg' },
        { id: 7, name: 'Nike Dunk Low', sku: 'NDL-007', category: 'sneakers', price: 9495, stock: 24, status: 'active', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM (2).jpeg' },
        { id: 8, name: 'Adidas Samba OG', sku: 'ASO-008', category: 'casual', price: 8495, stock: 53, status: 'active', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM.jpeg' },
        { id: 9, name: 'Puma RS-X', sku: 'PRS-009', category: 'sports', price: 9995, stock: 3, status: 'low-stock', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.11.59 PM.jpeg' },
        { id: 10, name: 'Asics Gel-Kayano 14', sku: 'AGK-010', category: 'sports', price: 12995, stock: 14, status: 'active', img: 'SHOES/product/WhatsApp Image 2026-09-21 at 9.12.00 PM (1).jpeg' },
    ];

    function loadStored(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return fallback.map(item => ({ ...item }));
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : fallback.map(item => ({ ...item }));
        } catch {
            return fallback.map(item => ({ ...item }));
        }
    }

    let categories = loadStored('soldOutCategories', DEFAULT_CATEGORIES);
    let products = loadStored('soldOutProducts', DEFAULT_PRODUCTS);

    function saveState() {
        try {
            localStorage.setItem('soldOutCategories', JSON.stringify(categories));
            localStorage.setItem('soldOutProducts', JSON.stringify(products));
        } catch {
            // Ignore localStorage quota errors when Supabase holds canonical data
            if (!sbConfigured) {
                showToast('Storage quota exceeded when saving changes', 'error');
            }
        }
    }

    if (sbConfigured) {
        const [remoteCats, remoteProducts] = await Promise.all([
            window.SoldOutDB.fetchCategories(),
            window.SoldOutDB.fetchProducts()
        ]);
        if (Array.isArray(remoteCats)) categories = remoteCats;
        if (Array.isArray(remoteProducts)) products = remoteProducts;
        saveState();
    }

    // ======================================================================
    //  Sidebar Navigation
    // ======================================================================
    const navItems = document.querySelectorAll('.nav-item');
    const views = document.querySelectorAll('.admin-view');
    const headerTitle = document.getElementById('headerTitle');
    const headerBreadcrumb = document.getElementById('headerBreadcrumb');

    window.switchView = function (viewName) {
        // Update nav items
        navItems.forEach(item => item.classList.remove('active'));
        const activeNav = document.querySelector(`[data-view="${viewName}"]`);
        if (activeNav) activeNav.classList.add('active');

        // Update views
        views.forEach(view => view.classList.remove('active'));
        const activeView = document.getElementById(`view-${viewName}`);
        if (activeView) {
            activeView.classList.remove('active');
            // Force reflow for animation
            void activeView.offsetWidth;
            activeView.classList.add('active');
        }

        // Update header
        const titles = {
            dashboard: 'Dashboard',
            products: 'Products',
            categories: 'Categories',
            analytics: 'Analytics'
        };
        headerTitle.textContent = titles[viewName] || viewName;
        headerBreadcrumb.textContent = titles[viewName] || viewName;
    };

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const viewName = item.getAttribute('data-view');
            switchView(viewName);
        });
    });

    // ======================================================================
    //  Logout
    // ======================================================================
    document.getElementById('logoutBtn').addEventListener('click', async () => {
        if (sbConfigured) {
            try {
                await window.SoldOutDB.getClient().auth.signOut();
            } catch {
                // Proceed with local session clear
            }
        }
        sessionStorage.removeItem('soldOutAdminAuth');
        sessionStorage.removeItem('soldOutAdminUser');
        window.location.href = 'admin-login.html';
    });

    // ======================================================================
    //  Render: Dashboard Inventory Overview & KPIs
    // ======================================================================
    function renderDashboardProducts() {
        const totalEl = document.getElementById('kpiTotalProducts');
        const stockEl = document.getElementById('kpiTotalStock');
        const lowEl = document.getElementById('kpiLowStock');
        if (totalEl) totalEl.textContent = products.length;
        if (stockEl) stockEl.textContent = products.reduce((sum, p) => sum + p.stock, 0);
        if (lowEl) lowEl.textContent = products.filter(p => p.status === 'low-stock' || p.status === 'out-of-stock').length;

        const tbody = document.getElementById('dashboardProductsBody');
        if (!tbody) return;
        tbody.innerHTML = products.slice(0, 5).map(p => `
            <tr>
                <td>
                    <div class="table-product">
                        <div class="table-product-img">
                            <img src="${escapeHtml(safeImageUrl(p.img))}" alt="${escapeHtml(p.name)}">
                        </div>
                        <div>
                            <div class="table-product-name">${escapeHtml(p.name)}</div>
                            <div class="table-product-sku">${escapeHtml(p.sku)}</div>
                        </div>
                    </div>
                </td>
                <td style="font-weight:600;">${formatINR(p.price)}</td>
                <td>${Number(p.stock) || 0}</td>
                <td><span class="status-badge ${escapeHtml(p.status)}">${escapeHtml(formatStatus(p.status))}</span></td>
            </tr>
        `).join('');
    }

    // ======================================================================
    //  Render: Products
    // ======================================================================
    function renderProducts(filter = '') {
        const tbody = document.getElementById('productsBody');
        const filtered = products.filter(p =>
            p.name.toLowerCase().includes(filter.toLowerCase()) ||
            p.sku.toLowerCase().includes(filter.toLowerCase())
        );

        if (filtered.length === 0) {
            tbody.innerHTML = `
                <tr><td colspan="6">
                    <div class="empty-state">
                        <i class="ph ph-magnifying-glass"></i>
                        <h4>No Products Found</h4>
                        <p>Try a different search term</p>
                    </div>
                </td></tr>`;
            return;
        }

        tbody.innerHTML = filtered.map(p => `
            <tr>
                <td>
                    <div class="table-product">
                        <div class="table-product-img">
                            <img src="${escapeHtml(p.img)}" alt="${escapeHtml(p.name)}">
                        </div>
                        <div>
                            <div class="table-product-name">${escapeHtml(p.name)}</div>
                            <div class="table-product-sku">${escapeHtml(p.sku)}</div>
                        </div>
                    </div>
                </td>
                <td>${escapeHtml(getCategoryName(p.category))}</td>
                <td style="font-weight:600;">${formatINR(p.price)}</td>
                <td>${p.stock}</td>
                <td><span class="status-badge ${p.status}">${formatStatus(p.status)}</span></td>
                <td>
                    <div style="display:flex; gap:4px;">
                        <button class="btn-icon" title="Edit" onclick="openEditProductModal(${p.id})"><i class="ph ph-pencil-simple"></i></button>
                        <button class="btn-icon" title="Delete" onclick="openDeleteModal(${p.id})"><i class="ph ph-trash"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    // Product search
    const productSearch = document.getElementById('productSearch');
    if (productSearch) {
        productSearch.addEventListener('input', (e) => {
            renderProducts(e.target.value);
        });
    }

    // ======================================================================
    //  Render: Categories
    // ======================================================================
    function renderCategories(filter = '') {
        const tbody = document.getElementById('categoriesBody');
        if (!tbody) return;

        const filtered = categories.filter(c =>
            c.name.toLowerCase().includes(filter.toLowerCase()) ||
            c.slug.toLowerCase().includes(filter.toLowerCase())
        );

        if (filtered.length === 0) {
            tbody.innerHTML = `
                <tr><td colspan="5">
                    <div class="empty-state">
                        <i class="ph ph-tag"></i>
                        <h4>No Categories Found</h4>
                        <p>Create a category to organize your storefront</p>
                    </div>
                </td></tr>`;
            return;
        }

        tbody.innerHTML = filtered.map(c => {
            const count = products.filter(p => p.category === c.slug).length;
            return `
            <tr>
                <td>
                    <div class="table-product">
                        <div class="table-product-img">
                            <img src="${escapeHtml(c.img)}" alt="${escapeHtml(c.name)}">
                        </div>
                        <div>
                            <div class="table-product-name">${escapeHtml(c.name)}</div>
                            <div class="table-product-sku">?type=${escapeHtml(c.slug)}</div>
                        </div>
                    </div>
                </td>
                <td style="color: var(--color-grey); max-width: 280px;">${escapeHtml(c.desc || '—')}</td>
                <td style="font-weight:600;">${count}</td>
                <td><span class="status-badge ${c.status}">${formatStatus(c.status)}</span></td>
                <td>
                    <div style="display:flex; gap:4px;">
                        <button class="btn-icon" title="Edit" onclick="openEditCategoryModal(${c.id})"><i class="ph ph-pencil-simple"></i></button>
                        <button class="btn-icon" title="Delete" onclick="openDeleteCategoryModal(${c.id})"><i class="ph ph-trash"></i></button>
                    </div>
                </td>
            </tr>
        `;
        }).join('');
    }

    const categorySearch = document.getElementById('categorySearch');
    if (categorySearch) {
        categorySearch.addEventListener('input', (e) => {
            renderCategories(e.target.value);
        });
    }

    // ======================================================================
    //  Render: Analytics
    // ======================================================================
    function renderAnalytics() {
        // Revenue chart bars
        const chartData = [65, 40, 78, 52, 90, 68, 85];
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const chart = document.getElementById('revenueChart');
        if (chart) {
            chart.innerHTML = chartData.map((val, i) => `
                <div class="bar" style="height: ${val}%" title="${days[i]}: ${formatINR(val * 3800)}"></div>
            `).join('');
        }

        // Top products
        const topProducts = [
            { name: 'Air Jordan 1 Retro High OG', sales: 142, amount: '₹20,58,290' },
            { name: 'Nike Air Max 270', sales: 98, amount: '₹12,73,510' },
            { name: 'Adidas Ultraboost 1.0', sales: 87, amount: '₹13,48,065' },
            { name: 'Nike Dunk Low', sales: 76, amount: '₹7,21,620' },
            { name: 'Adidas Samba OG', sales: 64, amount: '₹5,43,680' },
        ];
        const topList = document.getElementById('topProductsList');
        if (topList) {
            topList.innerHTML = topProducts.map((p, i) => `
                <div class="top-product-item">
                    <div class="top-product-rank">${i + 1}</div>
                    <div class="top-product-info">
                        <div class="name">${p.name}</div>
                        <div class="sales">${p.sales} sales</div>
                    </div>
                    <div class="top-product-amount">${p.amount}</div>
                </div>
            `).join('');
        }

        // Traffic sources
        const traffic = [
            { source: 'Direct', percent: 42 },
            { source: 'Google Search', percent: 28 },
            { source: 'Social Media', percent: 18 },
            { source: 'Email Campaign', percent: 8 },
            { source: 'Referral', percent: 4 },
        ];
        const trafficList = document.getElementById('trafficList');
        if (trafficList) {
            trafficList.innerHTML = traffic.map(t => `
                <div class="traffic-item">
                    <div class="traffic-item-header">
                        <span class="source">${t.source}</span>
                        <span class="percent">${t.percent}%</span>
                    </div>
                    <div class="traffic-bar">
                        <div class="traffic-bar-fill" style="width: ${t.percent}%"></div>
                    </div>
                </div>
            `).join('');
        }
    }

    // ======================================================================
    //  Modals
    // ======================================================================
    const modalOverlay = document.getElementById('modalOverlay');
    const modalContent = document.getElementById('modalContent');

    function openModal(html) {
        modalContent.innerHTML = html;
        modalOverlay.classList.add('active');
    }

    function closeModal() {
        modalOverlay.classList.remove('active');
    }

    // Close on overlay click
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    function buildCategoryOptions(selectedSlug) {
        return categories.map(c =>
            `<option value="${escapeHtml(c.slug)}" ${c.slug === selectedSlug ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
        ).join('');
    }

    function buildImageUploadField({ label, imgInputId, fileInputId, previewId, value }) {
        const safeVal = escapeHtml(value || '');
        return `
            <div class="form-group">
                <label>${escapeHtml(label)}</label>
                <div class="image-upload-row">
                    <div class="image-preview-box">
                        <img src="${safeVal}" alt="Preview" id="${previewId}">
                    </div>
                    <div class="image-upload-controls">
                        <label class="image-file-label" for="${fileInputId}">
                            <i class="ph ph-upload-simple"></i>
                            <span>Upload Image from Device</span>
                        </label>
                        <input type="file" id="${fileInputId}" class="image-file-input" accept="image/*">
                        <input type="text" id="${imgInputId}" value="${safeVal}" placeholder="Or paste image path / URL">
                    </div>
                </div>
            </div>
        `;
    }

    function bindImageUpload(fileInputId, imgInputId, previewId, folder = 'products') {
        const fileInput = document.getElementById(fileInputId);
        const imgInput = document.getElementById(imgInputId);
        const previewImg = document.getElementById(previewId);

        if (imgInput && previewImg) {
            imgInput.addEventListener('input', () => {
                previewImg.src = imgInput.value.trim() || 'SHOES/product/WhatsApp Image 2026-09-21 at 9.11.59 PM.jpeg';
            });
        }

        if (fileInput && imgInput && previewImg) {
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
                if (!allowedMimes.includes(String(file.type || '').toLowerCase())) {
                    showToast('Only JPG, PNG, and WEBP images are allowed', 'error');
                    fileInput.value = '';
                    return;
                }
                const maxBytes = (window.SoldOutDB && window.SoldOutDB.maxUploadBytes) || (5 * 1024 * 1024);
                if (file.size > maxBytes) {
                    showToast('Image must be 5 MB or smaller', 'error');
                    fileInput.value = '';
                    return;
                }
                const reader = new FileReader();
                reader.onload = () => {
                    const dataUrl = String(reader.result || '');
                    const image = new Image();
                    image.onload = () => {
                        const maxDim = 720;
                        let w = image.width;
                        let h = image.height;
                        if (w > maxDim || h > maxDim) {
                            const ratio = Math.min(maxDim / w, maxDim / h);
                            w = Math.round(w * ratio);
                            h = Math.round(h * ratio);
                        }
                        const canvas = document.createElement('canvas');
                        canvas.width = w;
                        canvas.height = h;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(image, 0, 0, w, h);
                        const mime = file.type === 'image/png' || file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
                        const ext = mime === 'image/webp' ? 'webp' : 'jpg';
                        const compressed = canvas.toDataURL(mime, 0.86);
                        previewImg.src = compressed;

                        if (sbConfigured) {
                            imgInput.value = 'Uploading image to Supabase...';
                            imgInput.disabled = true;
                            canvas.toBlob(async (blob) => {
                                try {
                                    const publicUrl = blob ? await window.SoldOutDB.uploadImage(blob, folder, ext) : null;
                                    if (publicUrl) {
                                        imgInput.value = publicUrl;
                                        previewImg.src = publicUrl;
                                        showToast('Image uploaded to Supabase Storage', 'success');
                                    } else {
                                        imgInput.value = compressed;
                                        showToast('Cloud upload failed; kept inline image fallback', 'info');
                                    }
                                } finally {
                                    imgInput.disabled = false;
                                }
                            }, mime, 0.86);
                        } else {
                            imgInput.value = compressed;
                        }
                    };
                    image.onerror = () => {
                        imgInput.value = dataUrl;
                        previewImg.src = dataUrl;
                    };
                    image.src = dataUrl;
                };
                reader.readAsDataURL(file);
            });
        }
    }

    function openProductFormModal(product = null) {
        const isEdit = Boolean(product);
        const defaultImg = 'SHOES/product/WhatsApp Image 2026-09-21 at 9.11.59 PM.jpeg';
        const current = product || { name: '', price: '', stock: '', sku: '', category: categories[0]?.slug || 'sneakers', status: 'active', desc: '', img: defaultImg };
        openModal(`
            <div class="modal-header">
                <h3>${isEdit ? 'Edit Product' : 'Add New Product'}</h3>
                <button class="modal-close" onclick="closeModal()"><i class="ph ph-x"></i></button>
            </div>
            <div class="modal-body">
                ${buildImageUploadField({
            label: 'Product Image',
            imgInputId: 'modalProductImg',
            fileInputId: 'modalProductFile',
            previewId: 'modalProductPreview',
            value: current.img || defaultImg,
        })}
                <div class="form-group">
                    <label>Product Name</label>
                    <input type="text" id="modalProductName" value="${escapeHtml(current.name)}" placeholder="Enter product name">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Price (₹)</label>
                        <input type="number" id="modalProductPrice" value="${current.price}" placeholder="0" step="1">
                    </div>
                    <div class="form-group">
                        <label>Stock</label>
                        <input type="number" id="modalProductStock" value="${current.stock}" placeholder="0">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Category</label>
                        <select id="modalProductCategory">
                            ${buildCategoryOptions(current.category)}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>SKU</label>
                        <input type="text" id="modalProductSku" value="${escapeHtml(current.sku)}" placeholder="e.g. AJ1-RHO-001">
                    </div>
                </div>
                <div class="form-group">
                    <label>Status</label>
                    <select id="modalProductStatus">
                        <option value="active" ${current.status === 'active' ? 'selected' : ''}>Active</option>
                        <option value="draft" ${current.status === 'draft' ? 'selected' : ''}>Draft</option>
                        <option value="low-stock" ${current.status === 'low-stock' ? 'selected' : ''}>Low Stock</option>
                        <option value="out-of-stock" ${current.status === 'out-of-stock' ? 'selected' : ''}>Out of Stock</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Description</label>
                    <textarea id="modalProductDesc" placeholder="Enter product description...">${escapeHtml(current.desc || '')}</textarea>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
                <button class="btn btn-primary" onclick="handleSaveProduct(${isEdit ? product.id : 'null'})">
                    <i class="ph ${isEdit ? 'ph-check' : 'ph-plus'}"></i> ${isEdit ? 'Save Changes' : 'Add Product'}
                </button>
            </div>
        `);

        bindImageUpload('modalProductFile', 'modalProductImg', 'modalProductPreview');
    }

    window.openAddProductModal = () => openProductFormModal(null);

    window.openEditProductModal = function (productId) {
        const product = products.find(p => p.id === productId);
        if (product) openProductFormModal(product);
    };

    window.handleSaveProduct = async function (productId) {
        const name = document.getElementById('modalProductName').value.trim();
        const price = parseFloat(document.getElementById('modalProductPrice').value) || 0;
        const stock = parseInt(document.getElementById('modalProductStock').value, 10) || 0;
        const category = document.getElementById('modalProductCategory').value;
        const sku = document.getElementById('modalProductSku').value.trim();
        const status = document.getElementById('modalProductStatus').value;
        const desc = document.getElementById('modalProductDesc').value.trim();
        const rawImg = document.getElementById('modalProductImg').value.trim();
        if (rawImg === 'Uploading image to Supabase...') {
            showToast('Please wait for the image upload to finish', 'info');
            return;
        }
        const img = safeImageUrl(rawImg, 'SHOES/product/WhatsApp Image 2026-09-21 at 9.11.59 PM.jpeg');

        if (!name || price < 0 || stock < 0) {
            showToast('Please enter a valid product name, price, and stock', 'error');
            return;
        }

        if (productId !== null) {
            const product = products.find(p => p.id === productId);
            if (!product) return;
            const payload = { name, price, stock, category, sku: sku || product.sku, status, desc, img };
            if (sbConfigured) {
                const { data, error } = await window.SoldOutDB.getClient()
                    .from('products')
                    .update(payload)
                    .eq('id', productId)
                    .select()
                    .single();
                if (error) {
                    showToast(`Failed to update product: ${error.message}`, 'error');
                    return;
                }
                Object.assign(product, data || payload);
            } else {
                Object.assign(product, payload);
            }
            showToast(`"${name}" has been updated`, 'success');
        } else {
            const payload = {
                name,
                sku: sku || 'N/A',
                category,
                price,
                stock,
                status,
                desc,
                img
            };
            if (sbConfigured) {
                const { data, error } = await window.SoldOutDB.getClient()
                    .from('products')
                    .insert(payload)
                    .select()
                    .single();
                if (error || !data) {
                    showToast(`Failed to add product: ${error?.message || 'Database error'}`, 'error');
                    return;
                }
                products.push(data);
            } else {
                const nextId = products.reduce((max, p) => Math.max(max, p.id), 0) + 1;
                products.push({ id: nextId, ...payload });
            }
            showToast(`"${name}" has been added successfully`, 'success');
        }

        saveState();
        closeModal();
        renderProducts(productSearch?.value || '');
        renderCategories(categorySearch?.value || '');
        renderDashboardProducts();
    };

    // Delete Product Modal
    window.openDeleteModal = function (productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;

        openModal(`
            <div class="modal-header">
                <h3>Delete Product</h3>
                <button class="modal-close" onclick="closeModal()"><i class="ph ph-x"></i></button>
            </div>
            <div class="modal-body" style="text-align:center; padding:40px 24px;">
                <i class="ph ph-warning-circle" style="font-size:3rem; color:var(--color-danger); margin-bottom:16px; display:block;"></i>
                <h4 style="font-family:var(--font-heading); font-size:1rem; letter-spacing:1px; margin-bottom:8px;">Are you sure?</h4>
                <p style="color:var(--color-grey); font-size:0.88rem;">
                    This will permanently delete <strong style="color:var(--color-text);">"${escapeHtml(product.name)}"</strong>. This action cannot be undone.
                </p>
            </div>
            <div class="modal-footer">
                <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
                <button class="btn btn-danger" onclick="handleDeleteProduct(${product.id})"><i class="ph ph-trash"></i> Delete</button>
            </div>
        `);
    };

    window.handleDeleteProduct = async function (productId) {
        const idx = products.findIndex(p => p.id === productId);
        if (idx !== -1) {
            if (sbConfigured) {
                const { error } = await window.SoldOutDB.getClient()
                    .from('products')
                    .delete()
                    .eq('id', productId);
                if (error) {
                    showToast(`Failed to delete product: ${error.message}`, 'error');
                    return;
                }
            }
            const name = products[idx].name;
            products.splice(idx, 1);
            saveState();
            closeModal();
            renderProducts(productSearch?.value || '');
            renderCategories(categorySearch?.value || '');
            renderDashboardProducts();
            showToast(`"${name}" has been deleted`, 'error');
        }
    };

    // Category Modals
    function openCategoryFormModal(cat = null) {
        const isEdit = Boolean(cat);
        const current = cat || { name: '', slug: '', desc: '', img: 'SHOES/SNEAKERS.jpeg', status: 'active' };
        openModal(`
            <div class="modal-header">
                <h3>${isEdit ? 'Edit Category' : 'Create New Category'}</h3>
                <button class="modal-close" onclick="closeModal()"><i class="ph ph-x"></i></button>
            </div>
            <div class="modal-body">
                <div class="form-row">
                    <div class="form-group">
                        <label>Category Name</label>
                        <input type="text" id="modalCategoryName" value="${escapeHtml(current.name)}" placeholder="e.g. Running, Basketball">
                    </div>
                    <div class="form-group">
                        <label>URL Slug</label>
                        <input type="text" id="modalCategorySlug" value="${escapeHtml(current.slug)}" placeholder="auto-generated">
                    </div>
                </div>
                ${buildImageUploadField({
            label: 'Category Cover Image',
            imgInputId: 'modalCategoryImg',
            fileInputId: 'modalCategoryFile',
            previewId: 'modalCategoryPreview',
            value: current.img,
        })}
                <div class="form-group">
                    <label>Status</label>
                    <select id="modalCategoryStatus">
                        <option value="active" ${current.status === 'active' ? 'selected' : ''}>Active (Visible in Store)</option>
                        <option value="draft" ${current.status === 'draft' ? 'selected' : ''}>Draft (Hidden)</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Description</label>
                    <textarea id="modalCategoryDesc" placeholder="Short description for the category banner...">${escapeHtml(current.desc || '')}</textarea>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
                <button class="btn btn-primary" onclick="handleSaveCategory(${isEdit ? cat.id : 'null'})">
                    <i class="ph ${isEdit ? 'ph-check' : 'ph-plus'}"></i> ${isEdit ? 'Save Changes' : 'Create Category'}
                </button>
            </div>
        `);

        const nameInput = document.getElementById('modalCategoryName');
        const slugInput = document.getElementById('modalCategorySlug');

        if (nameInput && slugInput && !isEdit) {
            nameInput.addEventListener('input', () => {
                if (!slugInput.dataset.touched) {
                    slugInput.value = slugify(nameInput.value);
                }
            });
            slugInput.addEventListener('input', () => {
                slugInput.dataset.touched = slugInput.value.trim() ? '1' : '';
            });
        }

        bindImageUpload('modalCategoryFile', 'modalCategoryImg', 'modalCategoryPreview', 'categories');
    }

    window.openAddCategoryModal = () => openCategoryFormModal(null);

    window.openEditCategoryModal = function (catId) {
        const cat = categories.find(c => c.id === catId);
        if (cat) openCategoryFormModal(cat);
    };

    window.handleSaveCategory = async function (catId) {
        const name = document.getElementById('modalCategoryName').value.trim();
        const rawSlug = document.getElementById('modalCategorySlug').value.trim();
        const slug = slugify(rawSlug || name);
        const rawImg = document.getElementById('modalCategoryImg').value.trim();
        if (rawImg === 'Uploading image to Supabase...') {
            showToast('Please wait for the image upload to finish', 'info');
            return;
        }
        const img = rawImg || 'SHOES/SNEAKERS.jpeg';
        const status = document.getElementById('modalCategoryStatus').value;
        const desc = document.getElementById('modalCategoryDesc').value.trim();

        if (!name || !slug) {
            showToast('Please enter a category name', 'error');
            return;
        }

        const duplicate = categories.find(c => c.slug === slug && c.id !== catId);
        if (duplicate) {
            showToast(`A category with slug "${slug}" already exists`, 'error');
            return;
        }

        if (catId !== null) {
            const cat = categories.find(c => c.id === catId);
            if (!cat) return;
            const oldSlug = cat.slug;
            const payload = { name, slug, img, status, desc };
            if (sbConfigured) {
                const { data, error } = await window.SoldOutDB.getClient()
                    .from('categories')
                    .update(payload)
                    .eq('id', catId)
                    .select()
                    .single();
                if (error) {
                    showToast(`Failed to update category: ${error.message}`, 'error');
                    return;
                }
                if (oldSlug !== slug) {
                    await window.SoldOutDB.getClient()
                        .from('products')
                        .update({ category: slug })
                        .eq('category', oldSlug);
                }
                Object.assign(cat, data || payload);
            } else {
                Object.assign(cat, payload);
            }
            if (oldSlug !== slug) {
                products.forEach(p => { if (p.category === oldSlug) p.category = slug; });
            }
            showToast(`Category "${name}" updated`, 'success');
        } else {
            const payload = { name, slug, desc, img, status };
            if (sbConfigured) {
                const { data, error } = await window.SoldOutDB.getClient()
                    .from('categories')
                    .insert(payload)
                    .select()
                    .single();
                if (error || !data) {
                    showToast(`Failed to create category: ${error?.message || 'Database error'}`, 'error');
                    return;
                }
                categories.push(data);
            } else {
                const nextId = categories.reduce((max, c) => Math.max(max, c.id), 0) + 1;
                categories.push({ id: nextId, ...payload });
            }
            showToast(`Category "${name}" created`, 'success');
        }

        saveState();
        closeModal();
        renderCategories(categorySearch?.value || '');
        renderProducts(productSearch?.value || '');
    };

    window.openDeleteCategoryModal = function (catId) {
        const cat = categories.find(c => c.id === catId);
        if (!cat) return;

        openModal(`
            <div class="modal-header">
                <h3>Delete Category</h3>
                <button class="modal-close" onclick="closeModal()"><i class="ph ph-x"></i></button>
            </div>
            <div class="modal-body" style="text-align:center; padding:40px 24px;">
                <i class="ph ph-warning-circle" style="font-size:3rem; color:var(--color-danger); margin-bottom:16px; display:block;"></i>
                <h4 style="font-family:var(--font-heading); font-size:1rem; letter-spacing:1px; margin-bottom:8px;">Are you sure?</h4>
                <p style="color:var(--color-grey); font-size:0.88rem;">
                    This will remove category <strong style="color:var(--color-text);">"${escapeHtml(cat.name)}"</strong>.
                </p>
            </div>
            <div class="modal-footer">
                <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
                <button class="btn btn-danger" onclick="handleDeleteCategory(${cat.id})"><i class="ph ph-trash"></i> Delete</button>
            </div>
        `);
    };

    window.handleDeleteCategory = async function (catId) {
        const idx = categories.findIndex(c => c.id === catId);
        if (idx !== -1) {
            if (sbConfigured) {
                const { error } = await window.SoldOutDB.getClient()
                    .from('categories')
                    .delete()
                    .eq('id', catId);
                if (error) {
                    showToast(`Failed to delete category: ${error.message}`, 'error');
                    return;
                }
            }
            const name = categories[idx].name;
            categories.splice(idx, 1);
            saveState();
            closeModal();
            renderCategories(categorySearch?.value || '');
            showToast(`Category "${name}" deleted`, 'error');
        }
    };

    // Expose closeModal globally
    window.closeModal = closeModal;

    // ======================================================================
    //  Toasts
    // ======================================================================
    function showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const icons = {
            success: 'ph-check-circle',
            error: 'ph-x-circle',
            info: 'ph-info'
        };

        toast.innerHTML = `
            <i class="ph ${icons[type] || icons.info}" style="font-size:1.2rem;"></i>
            <span>${escapeHtml(message)}</span>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(40px)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // ======================================================================
    //  Helpers
    // ======================================================================
    function capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    function formatStatus(status) {
        return status.split('-').map(s => capitalize(s)).join(' ');
    }

    function slugify(str) {
        return String(str)
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    function getCategoryName(slug) {
        const found = categories.find(c => c.slug === slug);
        return found ? found.name : (slug ? capitalize(slug) : 'Uncategorized');
    }

    function safeImageUrl(rawUrl, fallback = 'SHOES/product/WhatsApp Image 2026-09-21 at 9.11.59 PM.jpeg') {
        if (window.SoldOutDB && typeof window.SoldOutDB.sanitizeImageUrl === 'function') {
            return window.SoldOutDB.sanitizeImageUrl(rawUrl, fallback);
        }
        const val = String(rawUrl || '').trim();
        if (!val) return fallback;
        if (/^https?:\/\//i.test(val) || /^data:image\/(png|jpeg|webp);base64,/i.test(val)) return val;
        if (/^[a-z0-9_./%() -]+$/i.test(val) && !val.includes('..') && !/^[a-z]+:/i.test(val)) return val;
        return fallback;
    }

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    // ======================================================================
    //  Initial Render
    // ======================================================================
    renderDashboardProducts();
    renderProducts();
    renderCategories();
    renderAnalytics();
});
