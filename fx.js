/* ==========================================================================
   Apex Football Academy - Interactive UI/UX & GSAP 3.15.1 Motion (fx.js)
   ========================================================================== */
(function () {
    'use strict';

    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (!window.gsap) return;

    const gsap = window.gsap;
    const hasScrollTrigger = Boolean(window.ScrollTrigger);
    if (hasScrollTrigger) {
        gsap.registerPlugin(window.ScrollTrigger);
    }

    function init() {
        highlightActiveNav();
        setupClickRipplesAndBurst();
        setupAddToCartFly();

        const mm = gsap.matchMedia();

        // Reduced motion: ensure everything is visible and static
        mm.add('(prefers-reduced-motion: reduce)', () => {
            gsap.set('.hero-badge, .hero-title, .hero-description, .hero-actions, .stat-card', {
                clearProps: 'transform,opacity,filter'
            });
        });

        // Full motion experience
        mm.add('(prefers-reduced-motion: no-preference)', () => {
            const ctx = gsap.context(() => {
                setupScrollProgressBar();
                setupHeroEntrance();
                setupScrollCounters();
                setupCardStaggers();
            });
            return () => ctx.revert();
        });

        // Desktop fine-pointer interactions
        mm.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
            const teardownCursor = setupCustomCursor();
            const teardownMagnetic = setupMagneticButtons();
            const teardownTilt = setupCardTiltAndSpotlight();
            const teardownHeroParallax = setupHeroMouseParallax();

            return () => {
                if (teardownCursor) teardownCursor();
                if (teardownMagnetic) teardownMagnetic();
                if (teardownTilt) teardownTilt();
                if (teardownHeroParallax) teardownHeroParallax();
            };
        });

        if (hasScrollTrigger) {
            window.addEventListener('load', () => window.ScrollTrigger.refresh(), { once: true });
        }
    }

    /* ----------------------------------------------------------------------
       1. Active Navigation Link Indicator
       ---------------------------------------------------------------------- */
    function highlightActiveNav() {
        const path = window.location.pathname.split('/').pop() || 'index.html';
        const links = document.querySelectorAll('.nav-link');
        links.forEach((link) => {
            const href = link.getAttribute('href') || '';
            const hrefBase = href.split('#')[0];
            if (!href.startsWith('#') && hrefBase === path && !href.includes('#')) {
                link.classList.add('fx-active');
            }
        });
    }

    /* ----------------------------------------------------------------------
       2. Top Scroll Progress Bar
       ---------------------------------------------------------------------- */
    function setupScrollProgressBar() {
        if (!hasScrollTrigger) return;
        let wrapper = document.querySelector('.fx-scroll-progress');
        if (!wrapper) {
            wrapper = document.createElement('div');
            wrapper.className = 'fx-scroll-progress';
            wrapper.setAttribute('aria-hidden', 'true');
            const bar = document.createElement('div');
            bar.className = 'fx-scroll-progress-bar';
            wrapper.appendChild(bar);
            document.body.appendChild(wrapper);
        }
        const bar = wrapper.querySelector('.fx-scroll-progress-bar');
        gsap.to(bar, {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
                trigger: document.documentElement,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.15
            }
        });
    }

    /* ----------------------------------------------------------------------
       3. Choreographed Hero Entrance Timeline
       ---------------------------------------------------------------------- */
    function setupHeroEntrance() {
        const hero = document.querySelector('.hero');
        if (!hero) return;

        const items = [
            hero.querySelector('.hero-badge'),
            hero.querySelector('.hero-title'),
            hero.querySelector('.hero-description'),
            hero.querySelector('.hero-actions')
        ].filter(Boolean);

        if (!items.length) return;

        gsap.set(items, { opacity: 0, y: 28 });
        gsap.to(items, {
            opacity: 1,
            y: 0,
            duration: 0.78,
            stagger: 0.11,
            ease: 'power3.out',
            delay: 0.1,
            clearProps: 'transform,opacity'
        });
    }

    /* ----------------------------------------------------------------------
       4. Smooth Stat Counter Roll-Up on Scroll
       ---------------------------------------------------------------------- */
    function setupScrollCounters() {
        if (!hasScrollTrigger) return;
        const counters = document.querySelectorAll('.stat-number, .metric-value, [data-count]');
        counters.forEach((el) => {
            const raw = (el.dataset.count || el.textContent || '').trim();
            const match = raw.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/);
            if (!match) return;

            const prefix = match[1];
            const numericStr = match[2].replace(/,/g, '');
            const target = parseFloat(numericStr);
            const suffix = match[3];
            if (!Number.isFinite(target) || target === 0) return;

            const hasComma = match[2].includes(',');
            const decimals = numericStr.includes('.') ? numericStr.split('.')[1].length : 0;
            const state = { val: 0 };

            gsap.to(state, {
                val: target,
                duration: 1.4,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: el,
                    start: 'top 88%',
                    once: true
                },
                onUpdate: () => {
                    let formatted = decimals > 0
                        ? state.val.toFixed(decimals)
                        : Math.round(state.val).toString();
                    if (hasComma) {
                        formatted = Number(formatted).toLocaleString('en-US', {
                            minimumFractionDigits: decimals,
                            maximumFractionDigits: decimals
                        });
                    }
                    el.textContent = prefix + formatted + suffix;
                }
            });
        });
    }

    /* ----------------------------------------------------------------------
       5. ScrollTrigger Staggered Card Reveals
       ---------------------------------------------------------------------- */
    function setupCardStaggers() {
        if (!hasScrollTrigger) return;
        const gridSelectors = [
            '.programs-grid',
            '.coaches-grid',
            '.products-grid',
            '.testimonials-grid',
            '.leagues-grid',
            '.locations-grid',
            '.stats-grid',
            '.philosophy-grid'
        ];

        gridSelectors.forEach((sel) => {
            document.querySelectorAll(sel).forEach((grid) => {
                const cards = Array.from(grid.children).filter(
                    (c) => !c.classList.contains('animate-on-scroll')
                );
                if (!cards.length) return;
                gsap.from(cards, {
                    y: 26,
                    opacity: 0,
                    duration: 0.65,
                    stagger: 0.08,
                    ease: 'power2.out',
                    clearProps: 'transform,opacity',
                    scrollTrigger: {
                        trigger: grid,
                        start: 'top 85%',
                        once: true
                    }
                });
            });
        });
    }

    /* ----------------------------------------------------------------------
       6. Custom Dual-Layer Cursor (gsap.quickTo)
       ---------------------------------------------------------------------- */
    function setupCustomCursor() {
        const dot = document.createElement('div');
        dot.className = 'fx-cursor-dot';
        dot.setAttribute('aria-hidden', 'true');

        const ring = document.createElement('div');
        ring.className = 'fx-cursor-ring';
        ring.setAttribute('aria-hidden', 'true');

        const label = document.createElement('span');
        label.className = 'fx-cursor-label';
        ring.appendChild(label);

        document.body.appendChild(dot);
        document.body.appendChild(ring);
        document.body.classList.add('fx-cursor-enabled');

        const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3.out' });
        const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3.out' });
        const ringX = gsap.quickTo(ring, 'x', { duration: 0.28, ease: 'power3.out' });
        const ringY = gsap.quickTo(ring, 'y', { duration: 0.28, ease: 'power3.out' });

        let visible = false;

        function onMove(e) {
            if (!visible) {
                visible = true;
                document.body.classList.add('fx-cursor-visible');
            }
            dotX(e.clientX);
            dotY(e.clientY);
            ringX(e.clientX);
            ringY(e.clientY);
        }

        function onLeave() {
            visible = false;
            document.body.classList.remove('fx-cursor-visible');
        }

        function onDown() {
            ring.classList.add('is-down');
        }

        function onUp() {
            ring.classList.remove('is-down');
        }

        function onOver(e) {
            const target = e.target;
            if (!target || !target.closest) return;

            const productCard = target.closest('.product-card');
            const viewCard = target.closest('.program-card, .coach-card, .league-card, .location-card');
            const interactive = target.closest('a, button, [role="button"], .faq-question');

            if (productCard && !target.closest('button')) {
                label.textContent = 'ADD';
                ring.classList.add('is-label');
                ring.classList.remove('is-hover');
                dot.classList.add('is-label');
            } else if (viewCard && !target.closest('button, a')) {
                label.textContent = 'VIEW';
                ring.classList.add('is-label');
                ring.classList.remove('is-hover');
                dot.classList.add('is-label');
            } else if (interactive) {
                ring.classList.add('is-hover');
                ring.classList.remove('is-label');
                dot.classList.remove('is-label');
            } else {
                ring.classList.remove('is-hover', 'is-label');
                dot.classList.remove('is-label');
            }
        }

        window.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('pointerleave', onLeave);
        window.addEventListener('pointerdown', onDown, { passive: true });
        window.addEventListener('pointerup', onUp, { passive: true });
        document.addEventListener('pointerover', onOver, { passive: true });

        return () => {
            window.removeEventListener('pointermove', onMove);
            document.removeEventListener('pointerleave', onLeave);
            window.removeEventListener('pointerdown', onDown);
            window.removeEventListener('pointerup', onUp);
            document.removeEventListener('pointerover', onOver);
            document.body.classList.remove('fx-cursor-enabled', 'fx-cursor-visible');
            dot.remove();
            ring.remove();
        };
    }

    /* ----------------------------------------------------------------------
       7. Magnetic Buttons
       ---------------------------------------------------------------------- */
    function setupMagneticButtons() {
        const buttons = document.querySelectorAll('.btn-primary, .btn-secondary, .nav-cta, .nav-cart-btn');
        const cleanups = [];

        buttons.forEach((btn) => {
            const strength = btn.classList.contains('nav-cart-btn') ? 0.35 : 0.22;

            function onMove(e) {
                const rect = btn.getBoundingClientRect();
                const relX = e.clientX - (rect.left + rect.width / 2);
                const relY = e.clientY - (rect.top + rect.height / 2);
                gsap.to(btn, {
                    x: relX * strength,
                    y: relY * strength,
                    duration: 0.28,
                    ease: 'power2.out'
                });
            }

            function onLeave() {
                gsap.to(btn, {
                    x: 0,
                    y: 0,
                    duration: 0.5,
                    ease: 'elastic.out(1, 0.45)'
                });
            }

            btn.addEventListener('pointermove', onMove);
            btn.addEventListener('pointerleave', onLeave);
            cleanups.push(() => {
                btn.removeEventListener('pointermove', onMove);
                btn.removeEventListener('pointerleave', onLeave);
                gsap.set(btn, { clearProps: 'x,y' });
            });
        });

        return () => cleanups.forEach((fn) => fn());
    }

    /* ----------------------------------------------------------------------
       8. 3D Tilt + Dynamic Spotlight Glow on Cards
       ---------------------------------------------------------------------- */
    function setupCardTiltAndSpotlight() {
        const selector = [
            '.program-card',
            '.coach-card',
            '.product-card',
            '.league-card',
            '.location-card',
            '.testimonial-card',
            '.stat-card',
            '.philosophy-card',
            '.pricing-card'
        ].join(', ');

        const cards = document.querySelectorAll(selector);
        const cleanups = [];

        cards.forEach((card) => {
            card.classList.add('fx-tilt-card');

            function onMove(e) {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const px = x / rect.width;
                const py = y / rect.height;

                card.style.setProperty('--fx-spot-x', x + 'px');
                card.style.setProperty('--fx-spot-y', y + 'px');

                const rotateY = (px - 0.5) * 9;
                const rotateX = (0.5 - py) * 9;

                gsap.to(card, {
                    rotateX,
                    rotateY,
                    transformPerspective: 850,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            }

            function onLeave() {
                gsap.to(card, {
                    rotateX: 0,
                    rotateY: 0,
                    duration: 0.55,
                    ease: 'power3.out'
                });
            }

            card.addEventListener('pointermove', onMove);
            card.addEventListener('pointerleave', onLeave);
            cleanups.push(() => {
                card.removeEventListener('pointermove', onMove);
                card.removeEventListener('pointerleave', onLeave);
                card.classList.remove('fx-tilt-card');
                gsap.set(card, { clearProps: 'rotateX,rotateY,transformPerspective' });
            });
        });

        return () => cleanups.forEach((fn) => fn());
    }

    /* ----------------------------------------------------------------------
       9. Hero Mouse Parallax
       ---------------------------------------------------------------------- */
    function setupHeroMouseParallax() {
        const hero = document.querySelector('.hero');
        const content = hero ? hero.querySelector('.hero-content-container') : null;
        if (!hero || !content) return null;

        const moveX = gsap.quickTo(content, 'x', { duration: 0.65, ease: 'power2.out' });
        const moveY = gsap.quickTo(content, 'y', { duration: 0.65, ease: 'power2.out' });

        function onMove(e) {
            const dx = (e.clientX / window.innerWidth - 0.5) * 18;
            const dy = (e.clientY / window.innerHeight - 0.5) * 12;
            moveX(dx);
            moveY(dy);
        }

        function onLeave() {
            moveX(0);
            moveY(0);
        }

        hero.addEventListener('pointermove', onMove, { passive: true });
        hero.addEventListener('pointerleave', onLeave);

        return () => {
            hero.removeEventListener('pointermove', onMove);
            hero.removeEventListener('pointerleave', onLeave);
            gsap.set(content, { clearProps: 'x,y' });
        };
    }

    /* ----------------------------------------------------------------------
       10. Click Ripples, Global Click Burst & Tap Compression
       ---------------------------------------------------------------------- */
    function setupClickRipplesAndBurst() {
        document.addEventListener('pointerdown', (e) => {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

            // Subtle global burst ring
            const burst = document.createElement('span');
            burst.className = 'fx-click-burst';
            burst.style.left = e.clientX + 'px';
            burst.style.top = e.clientY + 'px';
            document.body.appendChild(burst);
            burst.addEventListener('animationend', () => burst.remove(), { once: true });

            // Inner button ripple + tactile press
            const btn = e.target && e.target.closest ? e.target.closest('.btn, .nav-cta, .filter-btn, .add-to-cart-btn') : null;
            if (!btn) return;

            btn.classList.add('fx-ripple-host');
            const rect = btn.getBoundingClientRect();
            const ripple = document.createElement('span');
            ripple.className = 'fx-ripple';
            const size = Math.max(rect.width, rect.height) * 0.85;
            ripple.style.width = size + 'px';
            ripple.style.height = size + 'px';
            ripple.style.left = (e.clientX - rect.left) + 'px';
            ripple.style.top = (e.clientY - rect.top) + 'px';
            btn.appendChild(ripple);
            ripple.addEventListener('animationend', () => ripple.remove(), { once: true });

            gsap.fromTo(
                btn,
                { scale: 0.96 },
                { scale: 1, duration: 0.35, ease: 'back.out(2.2)', overwrite: 'auto' }
            );
        }, { passive: true });
    }

    /* ----------------------------------------------------------------------
       11. Add-to-Cart Fly Animation & Cart Bounce
       ---------------------------------------------------------------------- */
    function setupAddToCartFly() {
        document.addEventListener('click', (e) => {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            const addBtn = e.target && e.target.closest
                ? e.target.closest('.add-to-cart-btn, [data-add-to-cart]')
                : null;
            const cartBtn = document.getElementById('cartBtn');
            if (!addBtn || !cartBtn) return;

            const start = addBtn.getBoundingClientRect();
            const end = cartBtn.getBoundingClientRect();

            const dot = document.createElement('div');
            dot.className = 'fx-fly-dot';
            dot.textContent = '+';
            dot.style.left = (start.left + start.width / 2 - 9) + 'px';
            dot.style.top = (start.top + start.height / 2 - 9) + 'px';
            document.body.appendChild(dot);

            gsap.to(dot, {
                x: (end.left + end.width / 2) - (start.left + start.width / 2),
                y: (end.top + end.height / 2) - (start.top + start.height / 2),
                scale: 0.4,
                opacity: 0.25,
                duration: 0.65,
                ease: 'power2.inOut',
                onComplete: () => {
                    dot.remove();
                    gsap.fromTo(
                        cartBtn,
                        { scale: 1 },
                        { scale: 1.24, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out' }
                    );
                }
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
