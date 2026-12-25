/**
 * Mel Creatives — Portfolio Interactions & Case Study Viewer
 * Author: Mel Joseph Tatud
 */
(() => {
    'use strict';

    document.addEventListener('DOMContentLoaded', () => {
        document.documentElement.classList.remove('no-js');

        // Dynamic Copyright Year
        const currentYearEl = document.getElementById('current-year');
        if (currentYearEl) {
            currentYearEl.textContent = new Date().getFullYear();
        }

        /* ==========================================================================
           Toast Helper
           ========================================================================== */
        const toastEl = document.getElementById('toast');
        let toastTimer = null;

        function showToast(message) {
            if (!toastEl) return;
            toastEl.textContent = message;
            toastEl.classList.add('is-visible');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => {
                toastEl.classList.remove('is-visible');
            }, 2600);
        }

        /* ==========================================================================
           1. Brand Palette Theme Toggle (White Palette <-> Dark Gray Palette)
           ========================================================================== */
        const themeToggle = document.getElementById('theme-toggle');
        const root = document.documentElement;

        function syncThemeLabel() {
            if (!themeToggle) return;
            const current = root.getAttribute('data-theme') || 'light';
            const next = current === 'dark' ? 'light' : 'dark';
            themeToggle.setAttribute(
                'aria-label',
                next === 'dark' ? 'Switch to Dark Gray brand mode' : 'Switch to Pure White brand mode'
            );
        }

        syncThemeLabel();

        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                const current = root.getAttribute('data-theme') || 'light';
                const next = current === 'dark' ? 'light' : 'dark';
                root.setAttribute('data-theme', next);
                try {
                    localStorage.setItem('mc-theme', next);
                } catch (e) {}
                syncThemeLabel();
                showToast(next === 'dark' ? 'Dark Gray Brand Mode' : 'Pure White Brand Mode');
            });
        }

        /* ==========================================================================
           2. Sticky Header State & Active Nav Scroll Spy
           ========================================================================== */
        const header = document.getElementById('header');
        const heroSection = document.getElementById('hero');

        function updateHeaderState() {
            if (!header) return;
            const threshold = heroSection ? Math.max(heroSection.offsetHeight - 120, 80) : 80;
            header.classList.toggle('is-scrolled', window.scrollY > threshold);
        }

        updateHeaderState();
        window.addEventListener('scroll', updateHeaderState, { passive: true });
        window.addEventListener('resize', updateHeaderState, { passive: true });

        const navLinks = document.querySelectorAll('.nav-menu .nav-link');
        const observedSections = document.querySelectorAll('main section[id]');

        if ('IntersectionObserver' in window && observedSections.length && navLinks.length) {
            const spy = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;
                        const id = entry.target.getAttribute('id');
                        navLinks.forEach((link) => {
                            const matches = link.getAttribute('href') === `#${id}`;
                            link.classList.toggle('is-active', matches);
                        });
                    });
                },
                { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
            );
            observedSections.forEach((sec) => spy.observe(sec));
        }

        /* ==========================================================================
           3. Mobile Navigation Drawer
           ========================================================================== */
        const mobileToggle = document.querySelector('.mobile-toggle');
        const navMenu = document.querySelector('.nav-menu');

        function closeMobileMenu() {
            if (!navMenu || !mobileToggle) return;
            navMenu.classList.remove('active');
            mobileToggle.setAttribute('aria-expanded', 'false');
            if (!overlay || !overlay.classList.contains('active')) {
                document.body.style.overflow = '';
            }
        }

        function toggleMobileMenu() {
            if (!navMenu || !mobileToggle) return;
            const isOpen = navMenu.classList.toggle('active');
            mobileToggle.setAttribute('aria-expanded', String(isOpen));
            document.body.style.overflow = isOpen ? 'hidden' : '';
        }

        if (mobileToggle) {
            mobileToggle.addEventListener('click', toggleMobileMenu);
        }

        navLinks.forEach((link) => {
            link.addEventListener('click', closeMobileMenu);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navMenu && navMenu.classList.contains('active')) {
                closeMobileMenu();
                if (mobileToggle) mobileToggle.focus();
            }
        });

        /* ==========================================================================
           4. Portfolio Category Filtering
           ========================================================================== */
        const portfolioGrid = document.getElementById('portfolio-grid');
        const filterButtons = document.querySelectorAll('.filter-btn');
        const projectCards = Array.from(document.querySelectorAll('#portfolio-grid .project-card'));

        function getVisibleCards() {
            return projectCards.filter((card) => !card.classList.contains('is-hidden'));
        }

        filterButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const filter = btn.getAttribute('data-filter') || 'all';

                filterButtons.forEach((b) => {
                    const isActive = b === btn;
                    b.classList.toggle('active', isActive);
                    b.setAttribute('aria-selected', String(isActive));
                });

                if (portfolioGrid) {
                    portfolioGrid.classList.toggle('is-filtered', filter !== 'all');
                }

                projectCards.forEach((card) => {
                    const key = card.getAttribute('data-category-key') || '';
                    const shouldShow = filter === 'all' || key === filter;
                    card.classList.toggle('is-hidden', !shouldShow);
                    if (shouldShow) {
                        card.style.opacity = '';
                        card.style.visibility = '';
                        card.style.transform = '';
                    }
                });

                if (typeof window.ScrollTrigger !== 'undefined') {
                    window.ScrollTrigger.refresh();
                }
            });
        });

        /* ==========================================================================
           5. Upgraded Case Study Lightbox Modal
           ========================================================================== */
        const overlay = document.getElementById('project-overlay');
        const overlayBackdrop = document.querySelector('.project-overlay-backdrop');
        const overlayBody = document.getElementById('overlay-body');
        const overlayContent = document.getElementById('overlay-content');
        const overlayTitle = document.getElementById('overlay-title');
        const overlayCategory = document.getElementById('overlay-category');
        const overlayYear = document.getElementById('overlay-year');
        const headerCounter = document.getElementById('header-counter');
        const currentIndexSpan = document.getElementById('current-index');
        const totalProjectsSpan = document.getElementById('total-projects');
        const overlayClose = document.getElementById('overlay-close');
        const overlayPrev = document.getElementById('overlay-prev');
        const overlayNext = document.getElementById('overlay-next');
        const overlayZoom = document.getElementById('overlay-zoom');

        let activeList = [];
        let currentIndex = 0;
        let lastFocusedElement = null;

        function cardToData(card) {
            const img = card.querySelector('img');
            return {
                title: card.getAttribute('data-title') || 'Project',
                category: card.getAttribute('data-category') || 'Design',
                year: card.getAttribute('data-year') || '2025',
                description: card.getAttribute('data-description') || '',
                image: card.getAttribute('data-full-image') || (img ? img.getAttribute('src') : ''),
                alt: img ? img.getAttribute('alt') : 'Project case study preview'
            };
        }

        function renderProject(index) {
            if (!activeList.length) return;
            currentIndex = (index + activeList.length) % activeList.length;
            const project = activeList[currentIndex];

            if (overlayTitle) overlayTitle.textContent = project.title;
            if (overlayCategory) overlayCategory.textContent = project.category;
            if (overlayYear) overlayYear.textContent = project.year;
            if (currentIndexSpan) currentIndexSpan.textContent = String(currentIndex + 1);
            if (totalProjectsSpan) totalProjectsSpan.textContent = String(activeList.length);
            if (headerCounter) headerCounter.textContent = `${currentIndex + 1} / ${activeList.length}`;

            if (overlayContent) {
                overlayContent.innerHTML = '';

                if (project.description) {
                    const brief = document.createElement('p');
                    brief.className = 'overlay-brief';
                    brief.textContent = project.description;
                    overlayContent.appendChild(brief);
                }

                const hint = document.createElement('p');
                hint.className = 'overlay-scroll-hint';
                hint.textContent = 'Scroll down to explore the full high-resolution presentation';
                overlayContent.appendChild(hint);

                const stage = document.createElement('div');
                stage.className = 'overlay-stage';

                const img = document.createElement('img');
                img.src = project.image;
                img.alt = `${project.title} — full case study presentation`;
                img.className = 'overlay-slide';
                img.decoding = 'async';

                stage.appendChild(img);
                overlayContent.appendChild(stage);
            }

            if (overlayBody) {
                overlayBody.scrollTop = 0;
            }
        }

        function openOverlayForCard(card) {
            if (!overlay) return;
            const visible = getVisibleCards();
            activeList = visible.map(cardToData);
            const idx = visible.indexOf(card);
            if (idx === -1) return;

            lastFocusedElement = document.activeElement;
            if (overlayContent) overlayContent.classList.remove('is-expanded');
            if (overlayZoom) {
                overlayZoom.setAttribute('aria-pressed', 'false');
                overlayZoom.textContent = 'Expand View';
            }

            renderProject(idx);

            overlay.classList.add('active');
            overlay.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';

            if (overlayClose) {
                setTimeout(() => overlayClose.focus(), 40);
            }
        }

        function closeOverlay() {
            if (!overlay || !overlay.classList.contains('active')) return;
            overlay.classList.remove('active');
            overlay.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';

            if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
                lastFocusedElement.focus();
            }
        }

        projectCards.forEach((card) => {
            card.addEventListener('click', () => openOverlayForCard(card));
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openOverlayForCard(card);
                }
            });
        });

        if (overlayClose) overlayClose.addEventListener('click', closeOverlay);
        if (overlayBackdrop) overlayBackdrop.addEventListener('click', closeOverlay);
        if (overlayPrev) overlayPrev.addEventListener('click', () => renderProject(currentIndex - 1));
        if (overlayNext) overlayNext.addEventListener('click', () => renderProject(currentIndex + 1));

        if (overlayZoom && overlayContent) {
            overlayZoom.addEventListener('click', () => {
                const isExpanded = overlayContent.classList.toggle('is-expanded');
                overlayZoom.setAttribute('aria-pressed', String(isExpanded));
                overlayZoom.textContent = isExpanded ? 'Standard Width' : 'Expand View';
            });
        }

        document.addEventListener('keydown', (e) => {
            if (!overlay || !overlay.classList.contains('active')) return;

            if (e.key === 'Escape') {
                closeOverlay();
            } else if (e.key === 'ArrowRight') {
                renderProject(currentIndex + 1);
            } else if (e.key === 'ArrowLeft') {
                renderProject(currentIndex - 1);
            } else if (e.key === 'Tab') {
                const focusable = overlay.querySelectorAll(
                    'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
                );
                if (!focusable.length) return;
                const first = focusable[0];
                const last = focusable[focusable.length - 1];

                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        });

        /* ==========================================================================
           6. One-Click Copy Email Action
           ========================================================================== */
        const copyEmailBtn = document.getElementById('copy-email-btn');
        const copyEmailLabel = document.getElementById('copy-email-label');

        if (copyEmailBtn) {
            copyEmailBtn.addEventListener('click', async () => {
                const email = copyEmailBtn.getAttribute('data-email') || 'melcreatives39@gmail.com';
                let copied = false;

                if (navigator.clipboard && navigator.clipboard.writeText) {
                    try {
                        await navigator.clipboard.writeText(email);
                        copied = true;
                    } catch (e) {}
                }

                if (!copied) {
                    const helper = document.createElement('textarea');
                    helper.value = email;
                    helper.setAttribute('readonly', '');
                    helper.style.position = 'fixed';
                    helper.style.opacity = '0';
                    document.body.appendChild(helper);
                    helper.select();
                    try {
                        copied = document.execCommand('copy');
                    } catch (e) {}
                    document.body.removeChild(helper);
                }

                if (copied) {
                    showToast(`Copied ${email} to clipboard`);
                    if (copyEmailLabel) {
                        const original = copyEmailLabel.textContent;
                        copyEmailLabel.textContent = 'Copied to clipboard!';
                        setTimeout(() => {
                            copyEmailLabel.textContent = original;
                        }, 2000);
                    }
                } else {
                    window.location.href = `mailto:${email}`;
                }
            });
        }

        /* ==========================================================================
           7. Smooth Anchor Scroll
           ========================================================================== */
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                if (!href || href === '#') return;
                const target = document.querySelector(href);
                if (!target) return;

                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });

        /* ==========================================================================
           8. GSAP Scroll Animations (Reduced-Motion Safe)
           ========================================================================== */
        if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
            window.gsap.registerPlugin(window.ScrollTrigger);
            const mm = window.gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                window.gsap.set('.fade-up', { y: 28, autoAlpha: 0 });
                window.gsap.set('.fade-in', { autoAlpha: 0 });

                window.ScrollTrigger.batch('.fade-up', {
                    start: 'top 88%',
                    once: true,
                    onEnter: (els) =>
                        window.gsap.to(els, {
                            y: 0,
                            autoAlpha: 1,
                            duration: 0.7,
                            ease: 'power3.out',
                            stagger: 0.08,
                            overwrite: true
                        })
                });

                window.ScrollTrigger.batch('.fade-in', {
                    start: 'top 92%',
                    once: true,
                    onEnter: (els) =>
                        window.gsap.to(els, {
                            autoAlpha: 1,
                            duration: 0.75,
                            ease: 'power2.out',
                            stagger: 0.08,
                            overwrite: true
                        })
                });
            });

            mm.add('(prefers-reduced-motion: reduce)', () => {
                window.gsap.set('.fade-up, .fade-in', { clearProps: 'all', autoAlpha: 1 });
            });

            window.addEventListener('load', () => window.ScrollTrigger.refresh());
            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(() => window.ScrollTrigger.refresh());
            }
        }
    });
})();
