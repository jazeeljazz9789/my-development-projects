document.addEventListener('DOMContentLoaded', () => {
    // Scroll Reveal Animations
    const revealItems = document.querySelectorAll('.reveal');

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
        );

        revealItems.forEach((el) => observer.observe(el));
    } else {
        revealItems.forEach((el) => el.classList.add('is-visible'));
    }

    // Top Back Button
    const backBtn = document.getElementById('aboutBackBtn');
    backBtn?.addEventListener('click', (e) => {
        if (window.history.length > 1 && document.referrer && document.referrer.startsWith(window.location.origin)) {
            e.preventDefault();
            window.history.back();
        }
    });

    // =========================================================================
    // VengeanceUI-style Interactive Particles (HTML5 Canvas + Vanilla JS)
    // =========================================================================
    const PARTICLE_CONFIG = {
        imageSrc: 'SOLD OUT Graffiti Shoe Store Logo.png',
        desktopRadius: 88,       // Gentle cursor proximity radius (desktop)
        mobileRadius: 68,        // Gentle touch proximity radius (mobile)
        forceIntensity: 2.35,    // Soft, gradual scattering strength
        baseReturnEase: 0.032,   // Slow, smooth restoration toward home
        baseFriction: 0.915,     // Silky inertia and damping
    };

    const section = document.getElementById('particleShowcase');
    const stage = document.getElementById('particleStage');
    const canvas = document.getElementById('particleCanvas');
    const fallbackImg = document.getElementById('particleFallback');

    if (!section || !stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let particles = [];
    let cssWidth = 0;
    let cssHeight = 0;
    let dpr = 1;
    let rafId = null;
    let isInView = false;
    let hasAssembledOnce = false;
    let sourceImage = null;
    let resizeTimer = null;
    let frameTime = 0;

    const pointer = {
        x: -9999,
        y: -9999,
        active: false,
    };

    function getSampleStep(width) {
        if (width >= 1020) return 3;
        if (width >= 680) return 3;
        return 2;
    }

    function getInteractionRadius() {
        return cssWidth < 680
            ? PARTICLE_CONFIG.mobileRadius
            : PARTICLE_CONFIG.desktopRadius;
    }

    function showFallbackImage() {
        canvas.hidden = true;
        if (fallbackImg) fallbackImg.hidden = false;
    }

    function buildParticlesFromImage(img, scatter) {
        const rect = stage.getBoundingClientRect();
        cssWidth = Math.max(1, Math.round(rect.width));
        cssHeight = Math.max(1, Math.round(rect.height));
        dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.round(cssWidth * dpr);
        canvas.height = Math.round(cssHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const offscreen = document.createElement('canvas');
        offscreen.width = cssWidth;
        offscreen.height = cssHeight;
        const offCtx = offscreen.getContext('2d');
        if (!offCtx) return;

        // "contain" framing preserves full wide transparent logo proportions
        const isMobile = cssWidth < 680;
        const padX = isMobile ? cssWidth * 0.01 : cssWidth * 0.03;
        const padY = isMobile ? cssHeight * 0.02 : cssHeight * 0.04;
        const availW = Math.max(1, cssWidth - padX * 2);
        const availH = Math.max(1, cssHeight - padY * 2);
        const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
        const availRatio = availW / availH;
        let drawW = availW;
        let drawH = availH;

        if (imgRatio > availRatio) {
            drawH = availW / imgRatio;
        } else {
            drawW = availH * imgRatio;
        }
        const drawX = (cssWidth - drawW) / 2;
        const drawY = (cssHeight - drawH) / 2;

        offCtx.clearRect(0, 0, cssWidth, cssHeight);
        offCtx.drawImage(img, drawX, drawY, drawW, drawH);

        let imageData;
        try {
            imageData = offCtx.getImageData(0, 0, cssWidth, cssHeight).data;
        } catch {
            showFallbackImage();
            return;
        }

        const step = getSampleStep(cssWidth);
        const nextParticles = [];
        const baseDotSize = isMobile ? 1.65 : Math.max(1.5, step * 0.72);

        for (let y = 0; y < cssHeight; y += step) {
            for (let x = 0; x < cssWidth; x += step) {
                // Pick the brightest opaque pixel in each cell so thin white outlines ("SHOE STORE") never drop out
                let bestR = 0;
                let bestG = 0;
                let bestB = 0;
                let bestA = 0;
                let bestScore = -1;
                let bestLum = 0;
                let bestSat = 0;

                const maxY = Math.min(cssHeight, y + step);
                const maxX = Math.min(cssWidth, x + step);

                for (let sy = y; sy < maxY; sy++) {
                    for (let sx = x; sx < maxX; sx++) {
                        const idx = (sy * cssWidth + sx) * 4;
                        const a = imageData[idx + 3];
                        if (a < 28) continue;
                        const r = imageData[idx];
                        const g = imageData[idx + 1];
                        const b = imageData[idx + 2];
                        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                        const maxCh = Math.max(r, g, b);
                        const minCh = Math.min(r, g, b);
                        const sat = maxCh === 0 ? 0 : (maxCh - minCh) / maxCh;
                        const score = lum + sat * 40;
                        if (score > bestScore) {
                            bestScore = score;
                            bestR = r;
                            bestG = g;
                            bestB = b;
                            bestA = a;
                            bestLum = lum;
                            bestSat = sat;
                        }
                    }
                }

                // Skip transparent areas and invisible pure-black interior fill on black bg
                if (bestA < 28 || (bestLum < 26 && bestSat < 0.16)) continue;

                const alpha = (bestA / 255).toFixed(2);
                const startAngle = Math.random() * Math.PI * 2;
                const scatterDist = scatter && !prefersReducedMotion
                    ? (0.18 + Math.random() * 0.65) * Math.max(cssWidth * 0.28, cssHeight * 0.55)
                    : 0;

                // Individual organic physics parameters (avoids uniform circular rings)
                const driftAngle = (Math.random() - 0.5) * 2.15;
                const cosDrift = Math.cos(driftAngle);
                const sinDrift = Math.sin(driftAngle);
                const speedScale = 0.48 + Math.random() * 0.98;
                const returnEase = PARTICLE_CONFIG.baseReturnEase * (0.68 + Math.random() * 0.78);
                const friction = Math.min(0.95, Math.max(0.86, PARTICLE_CONFIG.baseFriction + (Math.random() - 0.5) * 0.045));
                const size = baseDotSize * (0.88 + Math.random() * 0.24);

                nextParticles.push({
                    x: x + Math.cos(startAngle) * scatterDist,
                    y: y + Math.sin(startAngle) * scatterDist,
                    ox: x,
                    oy: y,
                    vx: 0,
                    vy: 0,
                    cosDrift,
                    sinDrift,
                    speedScale,
                    returnEase,
                    friction,
                    randPhase: Math.random() * Math.PI * 2,
                    randDirX: (Math.random() - 0.5) * 2,
                    randDirY: (Math.random() - 0.5) * 2,
                    color: `rgba(${bestR},${bestG},${bestB},${alpha})`,
                    size,
                });
            }
        }

        particles = nextParticles;
        renderFrame();
    }

    function renderFrame() {
        ctx.clearRect(0, 0, cssWidth, cssHeight);
        frameTime += 0.03;

        const radius = getInteractionRadius();
        const radiusSq = radius * radius;
        const force = PARTICLE_CONFIG.forceIntensity;
        const px = pointer.x;
        const py = pointer.y;
        const active = pointer.active && !prefersReducedMotion;

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];

            if (!prefersReducedMotion) {
                if (active) {
                    const dx = p.x - px;
                    const dy = p.y - py;
                    const distSq = dx * dx + dy * dy;

                    if (distSq > 0.001 && distSq < radiusSq) {
                        const dist = Math.sqrt(distSq);
                        const falloff = (radius - dist) / radius;
                        const smoothFalloff = falloff * falloff;

                        // Normalized base vector rotated by each particle's unique drift angle
                        const nx = dx / dist;
                        const ny = dy / dist;
                        const rx = nx * p.cosDrift - ny * p.sinDrift;
                        const ry = nx * p.sinDrift + ny * p.cosDrift;

                        // Blend rotated direction with subtle independent random scatter
                        const push = smoothFalloff * force * p.speedScale;
                        const swirl = Math.sin(frameTime + p.randPhase) * 0.25;
                        p.vx += (rx * 0.72 + p.randDirX * 0.28 + swirl * 0.15) * push;
                        p.vy += (ry * 0.72 + p.randDirY * 0.28 + Math.cos(frameTime + p.randPhase) * 0.04) * push;
                    }
                }

                // Smooth staggered attraction back to the exact original pixel position
                p.vx += (p.ox - p.x) * p.returnEase;
                p.vy += (p.oy - p.y) * p.returnEase;

                p.vx *= p.friction;
                p.vy *= p.friction;

                p.x += p.vx;
                p.y += p.vy;
            } else {
                p.x = p.ox;
                p.y = p.oy;
            }

            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
        }
    }

    function startLoop() {
        if (rafId !== null || document.hidden || !isInView || !particles.length) return;
        const tick = () => {
            if (!isInView || document.hidden) {
                rafId = null;
                return;
            }
            renderFrame();
            rafId = window.requestAnimationFrame(tick);
        };
        rafId = window.requestAnimationFrame(tick);
    }

    function stopLoop() {
        if (rafId !== null) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function updatePointerFromClient(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        pointer.x = clientX - rect.left;
        pointer.y = clientY - rect.top;
        pointer.active = true;
    }

    function clearPointer() {
        pointer.active = false;
        pointer.x = -9999;
        pointer.y = -9999;
    }

    canvas.addEventListener('pointermove', (e) => {
        updatePointerFromClient(e.clientX, e.clientY);
    });

    canvas.addEventListener('pointerdown', (e) => {
        updatePointerFromClient(e.clientX, e.clientY);
    });

    canvas.addEventListener('pointerleave', clearPointer);
    canvas.addEventListener('pointercancel', clearPointer);

    canvas.addEventListener('touchstart', (e) => {
        if (e.touches.length > 0) {
            updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
        }
    }, { passive: true });

    canvas.addEventListener('touchmove', (e) => {
        if (e.touches.length > 0) {
            updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
        }
    }, { passive: true });

    canvas.addEventListener('touchend', clearPointer, { passive: true });
    canvas.addEventListener('touchcancel', clearPointer, { passive: true });

    const onVisibilityChange = () => {
        if (document.hidden) stopLoop();
        else if (isInView) startLoop();
    };

    const onResize = () => {
        if (!sourceImage) return;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            buildParticlesFromImage(sourceImage, false);
            if (isInView) startLoop();
        }, 180);
    };

    const onUnload = () => {
        stopLoop();
        clearTimeout(resizeTimer);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        window.removeEventListener('resize', onResize);
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', onResize);
    window.addEventListener('pagehide', onUnload);

    // Load source image
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
        sourceImage = img;
        buildParticlesFromImage(img, !hasAssembledOnce);
        hasAssembledOnce = true;
        if (isInView) startLoop();
    };
    img.onerror = () => {
        showFallbackImage();
    };
    img.src = PARTICLE_CONFIG.imageSrc;

    // Only animate while section is visible (triggers fluid formation on scroll-in)
    if ('IntersectionObserver' in window) {
        const stageObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    isInView = entry.isIntersecting;
                    if (isInView) {
                        if (sourceImage && !hasAssembledOnce) {
                            buildParticlesFromImage(sourceImage, true);
                            hasAssembledOnce = true;
                        }
                        startLoop();
                    } else {
                        stopLoop();
                        clearPointer();
                    }
                });
            },
            { threshold: 0.1 }
        );
        stageObserver.observe(section);
    } else {
        isInView = true;
        startLoop();
    }
});
