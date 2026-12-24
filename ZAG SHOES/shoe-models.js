document.addEventListener('DOMContentLoaded', () => {
    const formatINR = (amount) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);

    const HERO_SHOES = [
        {
            id: 'hero-white',
            name: 'Sold Out Air Classic 90',
            tagline: 'Crisp triple-white leather and breathable mesh over a signature visible Air heel unit.',
            price: 10495,
            image: 'SHOES/models/airmax-white.png',
            colorway: 'Triple White',
            swatchHex: '#F5F5F4',
            accent: 'white',
            subcategory: 'Casual Shoes',
            transparent: true,
        },
        {
            id: 'hero-red',
            name: 'Sold Out Air Pulse 270 Crimson',
            tagline: 'Engineered crimson knit paired with a 270-degree translucent Air heel cushion.',
            price: 12995,
            image: 'SHOES/models/airmax-red.png',
            colorway: 'University Red / White',
            swatchHex: '#DC2626',
            accent: 'red',
            subcategory: 'Sports Shoes',
            transparent: true,
        },
        {
            id: 'hero-blue',
            name: 'Sold Out Air Pulse 270 Cobalt',
            tagline: 'Bold cobalt mesh upper built for responsive daily cushioning and clean street contrast.',
            price: 12995,
            image: 'SHOES/models/airmax-blue.png',
            colorway: 'Cobalt Blue / White',
            swatchHex: '#2563EB',
            accent: 'blue',
            subcategory: 'Sports Shoes',
            transparent: true,
        },
        {
            id: 'hero-black',
            name: 'Sold Out Air Pulse 270 Noir',
            tagline: 'Stealth triple-black knit and smoked Air heel pod for effortless all-black styling.',
            price: 13495,
            image: 'SHOES/models/airmax-black.png',
            colorway: 'Triple Black / Anthracite',
            swatchHex: '#171717',
            accent: 'black',
            subcategory: 'Sports Shoes',
            transparent: true,
        },
    ];

    // DOM references
    const heroStage = document.getElementById('heroStage');
    const heroShoeName = document.getElementById('heroShoeName');
    const heroShoeTagline = document.getElementById('heroShoeTagline');
    const heroShoePrice = document.getElementById('heroShoePrice');
    const heroWatermark = document.getElementById('heroWatermark');
    const heroShoeImg = document.getElementById('heroShoeImg');
    const heroSwatchDot = document.getElementById('heroSwatchDot');
    const heroColorway = document.getElementById('heroColorway');
    const heroSubcategory = document.getElementById('heroSubcategory');
    const heroShopBtn = document.getElementById('heroShopBtn');
    const modelCardsTrack = document.getElementById('modelCardsTrack');
    const nextModelBtn = document.getElementById('nextModelBtn');
    const mobilePrevBtn = document.getElementById('mobilePrevBtn');
    const mobileNextBtn = document.getElementById('mobileNextBtn');
    const toggleFloatBtn = document.getElementById('toggleFloatBtn');

    const qvDialog = document.getElementById('quickViewDialog');
    const qvImage = document.getElementById('qvImage');
    const qvCategory = document.getElementById('qvCategory');
    const qvTitle = document.getElementById('qvTitle');
    const qvPrice = document.getElementById('qvPrice');
    const qvDesc = document.getElementById('qvDesc');
    const qvCloseBtn = document.getElementById('qvCloseBtn');
    const qvAddBtn = document.getElementById('qvAddBtn');
    const qvSizes = document.getElementById('qvSizes');
    const cartBadge = document.getElementById('cartBadge');

    let activeHeroIndex = 0;
    let cartCount = parseInt(cartBadge?.textContent || '0', 10) || 0;

    // Allow linking to ?accent=red or ?model=1
    const params = new URLSearchParams(window.location.search);
    const paramModel = parseInt(params.get('model'), 10);
    const paramAccent = params.get('accent');
    if (!Number.isNaN(paramModel) && paramModel >= 0 && paramModel < HERO_SHOES.length) {
        activeHeroIndex = paramModel;
    } else if (paramAccent) {
        const idx = HERO_SHOES.findIndex((s) => s.accent === paramAccent.toLowerCase());
        if (idx !== -1) activeHeroIndex = idx;
    }

    function incrementBag() {
        cartCount += 1;
        if (cartBadge) {
            cartBadge.textContent = String(cartCount);
            cartBadge.style.transform = 'scale(1.25)';
            setTimeout(() => {
                cartBadge.style.transform = 'scale(1)';
            }, 200);
        }
    }

    function renderHero() {
        const activeShoe = HERO_SHOES[activeHeroIndex];

        heroStage.classList.remove('slide-red', 'slide-blue', 'slide-black');
        if (activeShoe.accent === 'red') heroStage.classList.add('slide-red');
        else if (activeShoe.accent === 'blue') heroStage.classList.add('slide-blue');
        else if (activeShoe.accent === 'black') heroStage.classList.add('slide-black');

        heroShoeName.textContent = activeShoe.name;
        heroShoeTagline.textContent = activeShoe.tagline;
        heroShoePrice.textContent = formatINR(activeShoe.price);
        heroWatermark.textContent = activeShoe.name;
        heroSwatchDot.style.backgroundColor = activeShoe.swatchHex;
        heroColorway.textContent = activeShoe.colorway;
        heroSubcategory.textContent = activeShoe.subcategory;

        // Restart subtle entrance animation on model switch
        heroShoeImg.src = activeShoe.image;
        heroShoeImg.alt = activeShoe.name;
        heroShoeImg.style.animation = 'none';
        void heroShoeImg.offsetWidth;
        heroShoeImg.style.animation = '';

        // Update stacked deck card positions
        const cards = modelCardsTrack.querySelectorAll('.model-switch-card');
        const total = cards.length;
        cards.forEach((card, idx) => {
            const isActive = idx === activeHeroIndex;
            const deckPos = (idx - activeHeroIndex + total) % total;
            card.setAttribute('data-deck-pos', String(deckPos));
            card.classList.toggle('active', isActive);
            card.setAttribute('aria-selected', String(isActive));
        });
    }

    function buildSwitcherCards() {
        modelCardsTrack.innerHTML = HERO_SHOES.map((shoe, idx) => {
            const editionLabel =
                shoe.accent === 'red'
                    ? 'Red Edition'
                    : shoe.accent === 'blue'
                    ? 'Blue Edition'
                    : shoe.accent === 'black'
                    ? 'Black Edition'
                    : 'White Edition';
            const isActive = idx === activeHeroIndex;
            return `
                <button
                    type="button"
                    role="tab"
                    aria-selected="${isActive}"
                    class="model-switch-card ${isActive ? 'active' : ''}"
                    data-index="${idx}"
                >
                    <img src="${shoe.image}" alt="${shoe.name}" class="model-switch-thumb">
                    <div class="model-switch-meta">
                        <span class="model-switch-name">${shoe.name}</span>
                        <span class="model-switch-price">${formatINR(shoe.price)}</span>
                        <span class="model-switch-color">
                            <span class="swatch-dot" style="background-color: ${shoe.swatchHex};"></span>
                            ${editionLabel}
                        </span>
                    </div>
                </button>
            `;
        }).join('');

        modelCardsTrack.querySelectorAll('.model-switch-card').forEach((btn) => {
            btn.addEventListener('click', () => {
                const clickedIdx = Number(btn.dataset.index);
                if (clickedIdx === activeHeroIndex) {
                    advanceDeckNext();
                } else {
                    activeHeroIndex = clickedIdx;
                    renderHero();
                }
            });
        });
    }

    let currentQuickViewShoe = null;
    let isFlippingDeck = false;

    function advanceDeckNext() {
        if (isFlippingDeck) return;
        const frontCard = modelCardsTrack?.querySelector('.model-switch-card[data-deck-pos="0"]');
        if (!frontCard) {
            activeHeroIndex = (activeHeroIndex + 1) % HERO_SHOES.length;
            renderHero();
            return;
        }
        isFlippingDeck = true;
        frontCard.classList.add('is-sending-back');
        setTimeout(() => {
            activeHeroIndex = (activeHeroIndex + 1) % HERO_SHOES.length;
            frontCard.classList.remove('is-sending-back');
            renderHero();
            isFlippingDeck = false;
        }, 230);
    }

    function stepDeckPrev() {
        if (isFlippingDeck) return;
        activeHeroIndex = (activeHeroIndex - 1 + HERO_SHOES.length) % HERO_SHOES.length;
        renderHero();
    }

    function openQuickView(product) {
        if (!qvDialog) return;
        currentQuickViewShoe = product;
        qvImage.src = product.image;
        qvImage.alt = product.name;
        qvCategory.textContent = `${product.subcategory} · ${product.colorway}`;
        qvTitle.textContent = product.name;
        qvPrice.textContent = product.displayPrice || formatINR(product.price);
        qvDesc.textContent = product.description || product.tagline || '';
        qvDialog.showModal();
    }

    // Deck navigation buttons (right arrow on desktop; left + right below deck on mobile)
    nextModelBtn?.addEventListener('click', advanceDeckNext);
    mobileNextBtn?.addEventListener('click', advanceDeckNext);
    mobilePrevBtn?.addEventListener('click', stepDeckPrev);

    heroShopBtn?.addEventListener('click', () => {
        openQuickView(HERO_SHOES[activeHeroIndex]);
    });

    toggleFloatBtn?.addEventListener('click', () => {
        const paused = heroStage.classList.toggle('is-paused');
        const icon = toggleFloatBtn.querySelector('i');
        if (icon) {
            icon.className = paused ? 'ph ph-play' : 'ph ph-pause';
        }
        toggleFloatBtn.setAttribute('aria-label', paused ? 'Play shoe animation' : 'Pause shoe animation');
        toggleFloatBtn.title = paused ? 'Play animation' : 'Pause animation';
    });

    // Dialog controls & closedby="any" fallback for Safari
    qvCloseBtn?.addEventListener('click', () => qvDialog.close('close'));
    qvAddBtn?.addEventListener('click', () => {
        const selectedSize = qvSizes?.querySelector('.qv-size-btn[aria-pressed="true"]')?.textContent?.trim() || 'UK 8';
        if (currentQuickViewShoe && typeof window.soldOutAddToBag === 'function') {
            window.soldOutAddToBag({
                name: currentQuickViewShoe.name,
                price: currentQuickViewShoe.price,
                size: selectedSize,
                img: currentQuickViewShoe.image,
            });
        } else {
            incrementBag();
        }
        qvDialog.close('added');
    });

    qvSizes?.querySelectorAll('.qv-size-btn').forEach((sizeBtn) => {
        sizeBtn.addEventListener('click', () => {
            qvSizes.querySelectorAll('.qv-size-btn').forEach((b) =>
                b.setAttribute('aria-pressed', String(b === sizeBtn))
            );
        });
    });

    if (qvDialog) {
        qvDialog.addEventListener('close', () => {
            qvDialog.returnValue = '';
        });

        if (!('closedBy' in HTMLDialogElement.prototype)) {
            const outside = (e) => {
                const r = qvDialog.getBoundingClientRect();
                return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
            };
            let pressedOutside = false;
            qvDialog.addEventListener('pointerdown', (e) => {
                pressedOutside = outside(e);
            });
            qvDialog.addEventListener('pointerup', (e) => {
                if (pressedOutside && outside(e)) qvDialog.close('dismiss');
            });
        }
    }

    // Initialize
    buildSwitcherCards();
    renderHero();
});
