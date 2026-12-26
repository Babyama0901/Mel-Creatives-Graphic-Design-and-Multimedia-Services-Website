/**
 * Mel Creatives — Graphic Design & Multimedia Portfolio
 * Author: Mel Joseph Tatud
 */
(() => {
    'use strict';

    document.addEventListener('DOMContentLoaded', () => {
        // Remove .no-js class if present
        document.documentElement.classList.remove('no-js');

        // Dynamic Copyright Year
        const currentYearEl = document.getElementById('current-year');
        if (currentYearEl) {
            currentYearEl.textContent = new Date().getFullYear();
        }

        /* ==========================================================================
           1. Floating Navbar (Sliding Active Pill & Scroll Spy)
           ========================================================================== */
        const floatingHeader = document.getElementById('header');
        const floatingItems = Array.from(document.querySelectorAll('.floating-navbar-item'));
        const floatingIndicator = document.getElementById('floating-nav-indicator');
        const floatingSectionIds = floatingItems
            .map((el) => el.getAttribute('data-nav-section'))
            .filter((id) => id && document.getElementById(id));

        function positionFloatingIndicator(activeEl) {
            if (!floatingIndicator || !activeEl) return;
            const left = activeEl.offsetLeft;
            const width = activeEl.offsetWidth;
            floatingIndicator.style.width = `${width}px`;
            floatingIndicator.style.transform = `translate3d(${left}px, 0, 0)`;
            floatingIndicator.classList.add('is-ready');
        }

        function setActiveFloatingNav(sectionId) {
            let activeEl = null;
            floatingItems.forEach((item) => {
                const isActive = item.getAttribute('data-nav-section') === sectionId;
                item.classList.toggle('is-active', isActive);
                if (isActive) {
                    item.setAttribute('aria-current', 'page');
                    activeEl = item;
                } else {
                    item.removeAttribute('aria-current');
                }
            });
            if (activeEl) positionFloatingIndicator(activeEl);
        }

        function syncFloatingNavOnScroll() {
            if (floatingHeader) {
                floatingHeader.classList.toggle('is-scrolled', window.scrollY > 32);
            }
            if (!floatingSectionIds.length) return;

            // Match FloatingNavbar findLast(node.offsetTop - 96 <= scrollY) logic
            const scrollPos = window.scrollY + 120;
            let currentId = floatingSectionIds[0];
            for (const id of floatingSectionIds) {
                const node = document.getElementById(id);
                if (node && node.offsetTop <= scrollPos) {
                    currentId = id;
                }
            }
            // If scrolled to the very bottom, activate Contact
            if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
                currentId = floatingSectionIds[floatingSectionIds.length - 1];
            }
            setActiveFloatingNav(currentId);
        }

        floatingItems.forEach((item) => {
            item.addEventListener('click', () => {
                const id = item.getAttribute('data-nav-section');
                if (id) setActiveFloatingNav(id);
            });
        });

        if (floatingItems.length) {
            syncFloatingNavOnScroll();
            window.addEventListener('scroll', syncFloatingNavOnScroll, { passive: true });
            window.addEventListener('resize', () => {
                const current = document.querySelector('.floating-navbar-item.is-active') || floatingItems[0];
                positionFloatingIndicator(current);
            }, { passive: true });
            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(() => {
                    const current = document.querySelector('.floating-navbar-item.is-active') || floatingItems[0];
                    positionFloatingIndicator(current);
                });
            }
        }

        /* ==========================================================================
           2. Scroll Animations (GSAP with matchMedia + Fallback)
           ========================================================================== */
        if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
            window.gsap.registerPlugin(window.ScrollTrigger);
            const mm = window.gsap.matchMedia();

            // Motion allowed
            mm.add('(prefers-reduced-motion: no-preference)', () => {
                window.gsap.set('.fade-up', { y: 35, autoAlpha: 0 });
                window.gsap.set('.fade-in', { autoAlpha: 0 });

                window.ScrollTrigger.batch('.fade-up', {
                    start: 'top 85%',
                    once: true,
                    onEnter: els => window.gsap.to(els, {
                        y: 0,
                        autoAlpha: 1,
                        duration: 0.8,
                        ease: 'power3.out',
                        stagger: 0.12,
                        overwrite: true
                    })
                });

                window.ScrollTrigger.batch('.fade-in', {
                    start: 'top 90%',
                    once: true,
                    onEnter: els => window.gsap.to(els, {
                        autoAlpha: 1,
                        duration: 0.9,
                        ease: 'power2.out',
                        stagger: 0.1,
                        overwrite: true
                    })
                });
            });

            // Reduced motion
            mm.add('(prefers-reduced-motion: reduce)', () => {
                window.gsap.set('.fade-up, .fade-in', { clearProps: 'all', autoAlpha: 1 });
            });

            window.addEventListener('load', () => window.ScrollTrigger.refresh());
            if (document.fonts) {
                document.fonts.ready.then(() => window.ScrollTrigger.refresh());
            }
        } else {
            // IntersectionObserver Fallback
            const observerOptions = {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            };

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('in-view');
                        observer.unobserve(entry.target);
                    }
                });
            }, observerOptions);

            document.querySelectorAll('.fade-in, .fade-up').forEach(el => observer.observe(el));
        }

        /* ==========================================================================
           3. Smooth Scroll for Anchor Links (with scroll-margin-top offset)
           ========================================================================== */
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                if (!href || href === '#') return;

                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                    if (target.tabIndex < 0 && target !== document.body) {
                        target.setAttribute('tabindex', '-1');
                    }
                    target.focus({ preventScroll: true });
                }
            });
        });

        /* ==========================================================================
           4. Accessible FAQ Accordion
           ========================================================================== */
        const accordionItems = document.querySelectorAll('.accordion-item');

        accordionItems.forEach(item => {
            const header = item.querySelector('.accordion-header');
            if (!header) return;

            header.addEventListener('click', () => {
                const isActive = item.classList.contains('active');

                // Close all accordion items
                accordionItems.forEach(accItem => {
                    accItem.classList.remove('active');
                    const btn = accItem.querySelector('.accordion-header');
                    const icon = accItem.querySelector('.accordion-icon');
                    if (btn) btn.setAttribute('aria-expanded', 'false');
                    if (icon) icon.textContent = '+';
                });

                // Toggle selected
                if (!isActive) {
                    item.classList.add('active');
                    header.setAttribute('aria-expanded', 'true');
                    const icon = item.querySelector('.accordion-icon');
                    if (icon) icon.textContent = '×';
                }
            });
        });

        /* ==========================================================================
           5. Project Overlay Dialog (Modal)
           ========================================================================== */
        const overlay = document.getElementById('project-overlay');
        const overlayTitle = document.getElementById('overlay-title');
        const overlayCategory = document.getElementById('overlay-category');
        const overlayYear = document.getElementById('overlay-year');
        const overlayClose = document.getElementById('overlay-close');
        const overlayPrev = document.getElementById('overlay-prev');
        const overlayNext = document.getElementById('overlay-next');
        const currentIndexSpan = document.getElementById('current-index');
        const totalProjectsSpan = document.getElementById('total-projects');
        const headerCounter = document.getElementById('header-counter');
        const overlayContainer = document.querySelector('.overlay-content-container');

        let projects = [];
        let currentProjectIndex = 0;
        let lastFocusedElement = null;

        const projectImageMap = {
            "West Esports": "Projects/updated/west-esports/cover.jpg",
            "Martial Mayhem": "Projects/updated/martial-mayhem/cover.jpg",
            "Alima Artists' Group": "Projects/updated/alima-artists/cover.jpg",
            "T-shirt Design": "Projects/updated/tshirt-designs/cover.jpg",
            "Mel Creatives": "Projects/updated/mel-creatives/cover.jpg",
            "Editorial Spread": "Projects/updated/editorial-spread/cover.jpg"
        };

        // Collect Featured projects
        document.querySelectorAll('.work-item').forEach(item => {
            const img = item.querySelector('img');
            const title = item.getAttribute('data-title') || (img ? img.alt : 'Project');
            const category = item.getAttribute('data-category') || 'Featured Project';
            const year = item.getAttribute('data-year') || '2025';
            const description = item.getAttribute('data-description') || '';
            const image = projectImageMap[title] || (img ? img.src : '');

            projects.push({ title, category, year, description, image, triggerEl: item });

            const idx = projects.length - 1;
            item.addEventListener('click', () => openOverlay(idx));
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openOverlay(idx);
                }
            });
        });

        // Collect Recent projects (HoverExpand horizontal gallery, excluding placeholders)
        const hoverExpandItems = Array.from(
            document.querySelectorAll('.hover-expand .project-card:not([data-placeholder="true"])')
        );

        function setActiveHoverExpand(target) {
            hoverExpandItems.forEach(el => {
                const isTarget = el === target;
                el.classList.toggle('is-active', isTarget);
                el.setAttribute('aria-expanded', String(isTarget));
            });
        }

        const recentCards = hoverExpandItems.length
            ? hoverExpandItems
            : Array.from(document.querySelectorAll('.project-card:not([data-placeholder="true"])'));

        recentCards.forEach(item => {
            const title = item.getAttribute('data-title') || item.querySelector('.project-title')?.innerText || 'Project';
            const category = item.getAttribute('data-category') || item.querySelector('.project-category')?.innerText || 'Design';
            const year = item.getAttribute('data-year') || item.querySelector('.project-date')?.innerText || '2025';
            const description = item.getAttribute('data-description') || '';
            const img = item.querySelector('img');
            const image = projectImageMap[title] || (img ? img.src : '');

            projects.push({ title, category, year, description, image, triggerEl: item });

            const idx = projects.length - 1;

            if (item.classList.contains('hover-expand-item')) {
                item.addEventListener('mouseenter', () => setActiveHoverExpand(item));
                item.addEventListener('focus', () => setActiveHoverExpand(item));
            }

            item.addEventListener('click', (e) => {
                // On touch/narrow screens, first tap expands a collapsed panel; tapping an active panel opens the case study
                if (item.classList.contains('hover-expand-item') && !item.classList.contains('is-active')) {
                    e.preventDefault();
                    setActiveHoverExpand(item);
                    return;
                }
                openOverlay(idx);
            });

            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (item.classList.contains('hover-expand-item') && !item.classList.contains('is-active')) {
                        setActiveHoverExpand(item);
                    } else {
                        openOverlay(idx);
                    }
                }
            });
        });

        // Initialize counters
        if (totalProjectsSpan) totalProjectsSpan.textContent = projects.length;
        if (headerCounter) headerCounter.textContent = `1 / ${projects.length}`;

        function openOverlay(index) {
            if (!overlay || index < 0 || index >= projects.length) return;

            lastFocusedElement = document.activeElement;
            currentProjectIndex = index;
            const project = projects[index];

            if (overlayTitle) overlayTitle.textContent = project.title;
            if (overlayCategory) overlayCategory.textContent = project.category;
            if (overlayYear) overlayYear.textContent = project.year;

            if (overlayContainer) {
                overlayContainer.innerHTML = '';

                if (project.title === 'Websites') {
                    const libraryGrid = document.createElement('div');
                    libraryGrid.className = 'library-grid';

                    const websites = [
                        {
                            title: 'Pag-Ambit Interactive Web Comic Book',
                            image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?fm=jpg&q=60&w=800',
                            link: 'https://babyama0901.github.io/Pag-Ambit-Interactive-Web-Comic-Book/'
                        },
                        {
                            title: 'Team Lykaions Digital Portfolio',
                            image: 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?fm=jpg&q=60&w=800',
                            link: 'https://babyama0901.github.io/Team-Lykaions---Digital-Portfolio-2025---BSEMC-4A/'
                        }
                    ];

                    websites.forEach(site => {
                        const item = document.createElement('div');
                        item.className = 'library-item';
                        item.innerHTML = `
                            <div class="library-preview">
                                <img src="${site.image}" alt="${site.title}" width="400" height="225" loading="lazy">
                            </div>
                            <div class="library-info">
                                <h3>${site.title}</h3>
                                <a href="${site.link}" class="library-link" target="_blank" rel="noopener noreferrer">View Website ↗</a>
                            </div>
                        `;
                        libraryGrid.appendChild(item);
                    });

                    overlayContainer.appendChild(libraryGrid);
                } else if (project.title === 'UI/UX Designs') {
                    const libraryGrid = document.createElement('div');
                    libraryGrid.className = 'library-grid';

                    const uiuxDesigns = [
                        {
                            title: 'Hardpoint App',
                            year: '2024',
                            tags: 'Mobile Application',
                            image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?fm=jpg&q=60&w=800',
                            link: 'https://www.figma.com/design/BWyl7jjKEvgWmSIcKNxrWM/EMC-204---Hardpoint-App---Tatud---Garcia?m=auto&t=QrjUIZikJ1oWFETj-6'
                        },
                        {
                            title: 'Traffic Management Section',
                            year: '2024',
                            tags: 'Website Portfolio',
                            image: 'https://images.unsplash.com/photo-1507238692062-5a042e9e18b4?fm=jpg&q=60&w=800',
                            link: 'https://www.figma.com/design/kRNfOmbywp8w67q1ux997u/TRAFFIC-MANAGEMENT-SECTION?node-id=1-2&t=Co9cJQGwpzxVTvyD-1'
                        },
                        {
                            title: 'Mel Creatives',
                            year: '2025',
                            tags: 'Website Portfolio',
                            image: 'https://images.unsplash.com/photo-1555421689-d68471e189f2?fm=jpg&q=60&w=800',
                            link: 'https://www.figma.com/site/0H35jaLN0YuwsnYk9RoXVb/Mel-Creatives?node-id=0-1&t=3MIPr3MYnQvurHQx-1'
                        }
                    ];

                    uiuxDesigns.forEach(design => {
                        const item = document.createElement('div');
                        item.className = 'library-item';
                        item.innerHTML = `
                            <div class="library-preview">
                                <img src="${design.image}" alt="${design.title}" width="400" height="225" loading="lazy">
                            </div>
                            <div class="library-info">
                                <h3>${design.title}</h3>
                                <p class="library-meta">${design.year} • ${design.tags}</p>
                                <a href="${design.link}" class="library-link" target="_blank" rel="noopener noreferrer">View Figma Project ↗</a>
                            </div>
                        `;
                        libraryGrid.appendChild(item);
                    });

                    overlayContainer.appendChild(libraryGrid);
                } else {
                    const wrapper = document.createElement('div');
                    wrapper.className = 'overlay-image-wrapper';

                    if (project.description) {
                        const desc = document.createElement('p');
                        desc.className = 'overlay-description';
                        desc.textContent = project.description;
                        wrapper.appendChild(desc);
                    }

                    const skeleton = document.createElement('div');
                    skeleton.className = 'skeleton-card';
                    skeleton.setAttribute('aria-hidden', 'true');
                    skeleton.innerHTML = `
                        <div class="skeleton-card-head">
                            <span class="skeleton skeleton-avatar"></span>
                            <div class="skeleton-card-lines">
                                <span class="skeleton skeleton-line skeleton-line--full"></span>
                                <span class="skeleton skeleton-line skeleton-line--short"></span>
                            </div>
                        </div>
                        <span class="skeleton skeleton-block"></span>
                    `;
                    wrapper.appendChild(skeleton);

                    const img = document.createElement('img');
                    img.src = project.image;
                    img.alt = `${project.title} detailed preview`;
                    img.className = 'overlay-slide';
                    img.style.display = 'none';

                    const revealSlide = () => {
                        skeleton.classList.add('is-hidden');
                        img.style.display = 'block';
                    };
                    img.addEventListener('load', revealSlide, { once: true });
                    img.addEventListener('error', revealSlide, { once: true });

                    wrapper.appendChild(img);
                    overlayContainer.appendChild(wrapper);
                    if (img.complete && img.naturalWidth > 0) {
                        revealSlide();
                    }
                }
            }

            if (currentIndexSpan) currentIndexSpan.textContent = currentProjectIndex + 1;
            if (headerCounter) headerCounter.textContent = `${currentProjectIndex + 1} / ${projects.length}`;

            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';

            // Focus close button for accessibility
            if (overlayClose) {
                setTimeout(() => overlayClose.focus(), 50);
            }
        }

        function closeOverlay() {
            if (!overlay) return;
            overlay.classList.remove('active');
            document.body.style.overflow = '';

            // Return focus to triggering element
            if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
                lastFocusedElement.focus();
            }
        }

        function showNextProject() {
            let nextIndex = currentProjectIndex + 1;
            if (nextIndex >= projects.length) nextIndex = 0;
            openOverlay(nextIndex);
        }

        function showPrevProject() {
            let prevIndex = currentProjectIndex - 1;
            if (prevIndex < 0) prevIndex = projects.length - 1;
            openOverlay(prevIndex);
        }

        if (overlayClose) overlayClose.addEventListener('click', closeOverlay);
        if (overlayNext) overlayNext.addEventListener('click', showNextProject);
        if (overlayPrev) overlayPrev.addEventListener('click', showPrevProject);

        // Overlay keyboard trapping and navigation
        document.addEventListener('keydown', (e) => {
            if (!overlay || !overlay.classList.contains('active')) return;

            if (e.key === 'Escape') {
                closeOverlay();
            } else if (e.key === 'ArrowRight') {
                showNextProject();
            } else if (e.key === 'ArrowLeft') {
                showPrevProject();
            } else if (e.key === 'Tab') {
                // Focus trap inside active overlay dialog
                const focusable = overlay.querySelectorAll(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                );
                if (!focusable || focusable.length === 0) return;

                const firstEl = focusable[0];
                const lastEl = focusable[focusable.length - 1];

                if (e.shiftKey && document.activeElement === firstEl) {
                    e.preventDefault();
                    lastEl.focus();
                } else if (!e.shiftKey && document.activeElement === lastEl) {
                    e.preventDefault();
                    firstEl.focus();
                }
            }
        });

        // Close on clicking overlay background glass
        const overlayGlass = document.querySelector('.project-overlay-glass');
        if (overlayGlass) {
            overlayGlass.addEventListener('click', closeOverlay);
        }

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

        /* ==========================================================================
           6. Scroll Index Rail (Craftwork Precision Ruler)
           ========================================================================== */
        const railTrack = document.getElementById('rail-track');
        const railThumb = document.getElementById('rail-progress-thumb');
        const railSections = [
            { id: 'hero', label: 'Overview' },
            { id: 'projects', label: 'Featured' },
            { id: 'about', label: 'About Mel' },
            { id: 'recent-projects', label: 'Projects' },
            { id: 'contact', label: 'Contact' }
        ].filter((s) => document.getElementById(s.id));

        if (railTrack && railSections.length > 0) {
            const MINOR_BETWEEN = 4;
            const rows = [];
            const majorRows = [];

            railSections.forEach((sec, idx) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'rail-row rail-row--major';
                btn.setAttribute('data-section', sec.id);
                btn.setAttribute('aria-label', `Jump to ${sec.label}`);
                btn.innerHTML = `<span class="rail-tick" aria-hidden="true"></span><span class="rail-label">${sec.label}</span>`;
                btn.addEventListener('click', () => {
                    const target = document.getElementById(sec.id);
                    if (target) {
                        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
                    }
                });
                railTrack.appendChild(btn);
                rows.push(btn);
                majorRows.push({ id: sec.id, el: btn });

                if (idx < railSections.length - 1) {
                    for (let m = 0; m < MINOR_BETWEEN; m++) {
                        const minor = document.createElement('div');
                        minor.className = 'rail-row rail-row--minor';
                        minor.setAttribute('aria-hidden', 'true');
                        minor.innerHTML = '<span class="rail-tick"></span>';
                        railTrack.appendChild(minor);
                        rows.push(minor);
                    }
                }
            });

            function updateRailScroll() {
                const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
                const progress = Math.min(1, Math.max(0, window.scrollY / docHeight));
                if (railThumb) {
                    const maxY = Math.max(0, railTrack.clientHeight - 8);
                    railThumb.style.transform = `translateY(${(progress * maxY).toFixed(1)}px)`;
                }

                // Determine active section
                let activeId = railSections[0].id;
                const triggerY = window.scrollY + window.innerHeight * 0.35;
                for (const sec of railSections) {
                    const node = document.getElementById(sec.id);
                    if (node && node.offsetTop <= triggerY) {
                        activeId = sec.id;
                    }
                }
                majorRows.forEach(({ id, el }) => {
                    const active = id === activeId;
                    el.classList.toggle('is-active', active);
                    el.setAttribute('aria-current', active ? 'true' : 'false');
                });
            }

            updateRailScroll();
            window.addEventListener('scroll', updateRailScroll, { passive: true });
            window.addEventListener('resize', updateRailScroll, { passive: true });

            if (!prefersReducedMotion && supportsHover) {
                const RADIUS = 54;
                const MAX_SCALE = 2.6;

                railTrack.addEventListener('mousemove', (e) => {
                    const trackRect = railTrack.getBoundingClientRect();
                    const hoverY = e.clientY - trackRect.top;

                    rows.forEach((row) => {
                        const rowCenter = row.offsetTop + row.offsetHeight / 2;
                        const dist = Math.abs(hoverY - rowCenter);
                        const influence = Math.max(0, 1 - dist / RADIUS);
                        const smooth = influence * influence * (3 - 2 * influence);
                        const scale = 1 + smooth * (MAX_SCALE - 1);
                        row.style.setProperty('--tick-scale', scale.toFixed(3));
                        row.style.setProperty('--label-shift', `${(smooth * 10).toFixed(1)}px`);
                        row.classList.toggle('is-near', smooth > 0.35);
                    });
                });

                railTrack.addEventListener('mouseleave', () => {
                    rows.forEach((row) => {
                        row.style.setProperty('--tick-scale', '1');
                        row.style.setProperty('--label-shift', '0px');
                        row.classList.remove('is-near');
                    });
                });
            }
        }

        /* ==========================================================================
           7. Spotlight Cursor (Ambient Halo + Card Surface Glow)
           ========================================================================== */
        const spotlightCursor = document.getElementById('spotlight-cursor');
        const spotlightCards = document.querySelectorAll('[data-spotlight]');

        if (supportsHover && !prefersReducedMotion) {
            if (spotlightCursor) {
                let targetX = -9999;
                let targetY = -9999;
                let curX = -9999;
                let curY = -9999;
                let rafId = 0;

                const animateCursor = () => {
                    curX += (targetX - curX) * 0.16;
                    curY += (targetY - curY) * 0.16;
                    spotlightCursor.style.transform = `translate3d(${(curX - 240).toFixed(1)}px, ${(curY - 240).toFixed(1)}px, 0)`;
                    if (Math.abs(targetX - curX) > 0.5 || Math.abs(targetY - curY) > 0.5) {
                        rafId = requestAnimationFrame(animateCursor);
                    } else {
                        rafId = 0;
                    }
                };

                window.addEventListener('pointermove', (e) => {
                    if (curX === -9999) {
                        curX = e.clientX;
                        curY = e.clientY;
                    }
                    targetX = e.clientX;
                    targetY = e.clientY;
                    spotlightCursor.classList.add('is-visible');
                    if (!rafId) rafId = requestAnimationFrame(animateCursor);
                }, { passive: true });

                document.addEventListener('mouseleave', () => {
                    spotlightCursor.classList.remove('is-visible');
                });
            }

            spotlightCards.forEach((card) => {
                card.addEventListener('pointermove', (e) => {
                    const rect = card.getBoundingClientRect();
                    card.style.setProperty('--spot-x', `${(e.clientX - rect.left).toFixed(1)}px`);
                    card.style.setProperty('--spot-y', `${(e.clientY - rect.top).toFixed(1)}px`);
                    card.style.setProperty('--spot-opacity', '1');
                }, { passive: true });

                card.addEventListener('pointerleave', () => {
                    card.style.setProperty('--spot-opacity', '0');
                });
            });
        }

        /* ==========================================================================
           8. ScrollReveal Motion Component (Home -> Contact + Project Bento Grid)
           ========================================================================== */
        document.documentElement.classList.add('js-scroll-reveal');

        function initScrollReveal(nodes, rootEl = null) {
            if (!nodes.length) return null;

            nodes.forEach((el) => {
                const delay = parseInt(el.getAttribute('data-reveal-delay') || '0', 10);
                el.style.setProperty('--reveal-delay', `${Number.isFinite(delay) ? delay : 0}ms`);
            });

            if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
                nodes.forEach((el) => el.classList.add('is-revealed'));
                return null;
            }

            const io = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-revealed');
                        io.unobserve(entry.target);
                    }
                });
            }, {
                root: rootEl,
                threshold: 0.12,
                rootMargin: '0px 0px -36px 0px'
            });

            nodes.forEach((el) => io.observe(el));
            return io;
        }

        const pageRevealNodes = Array.from(document.querySelectorAll('main [data-scroll-reveal]'));
        initScrollReveal(pageRevealNodes, null);

        /* ==========================================================================
           9. Contact-01 Form & Copy Email
           ========================================================================== */
        let allowProgrammaticCopy = false;

        const copyEmailBtn = document.getElementById('copy-email-btn');
        if (copyEmailBtn) {
            copyEmailBtn.addEventListener('click', async () => {
                const email = copyEmailBtn.getAttribute('data-email') || 'melcreatives.design@gmail.com';
                let copied = false;
                allowProgrammaticCopy = true;
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    try {
                        await navigator.clipboard.writeText(email);
                        copied = true;
                    } catch (err) {}
                }
                if (!copied) {
                    const ta = document.createElement('textarea');
                    ta.value = email;
                    ta.setAttribute('readonly', '');
                    ta.style.position = 'fixed';
                    ta.style.opacity = '0';
                    document.body.appendChild(ta);
                    ta.select();
                    try { copied = document.execCommand('copy'); } catch (err) {}
                    document.body.removeChild(ta);
                }
                setTimeout(() => { allowProgrammaticCopy = false; }, 100);
                if (copied) {
                    const prev = copyEmailBtn.textContent;
                    copyEmailBtn.textContent = 'Copied!';
                    setTimeout(() => { copyEmailBtn.textContent = prev; }, 1800);
                }
            });
        }

        const inquiryForm = document.getElementById('contact-inquiry-form');
        const inquiryStatus = document.getElementById('contact-form-status');
        if (inquiryForm) {
            inquiryForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = (document.getElementById('inquiry-name')?.value || '').trim();
                const email = (document.getElementById('inquiry-email')?.value || '').trim();
                const type = (document.getElementById('inquiry-type')?.value || 'Project Inquiry').trim();
                const message = (document.getElementById('inquiry-message')?.value || '').trim();

                if (!name || !email || !message) {
                    if (inquiryStatus) {
                        inquiryStatus.textContent = 'Please fill in your name, email, and project details.';
                        inquiryStatus.classList.add('is-error');
                    }
                    return;
                }

                if (inquiryStatus) {
                    inquiryStatus.classList.remove('is-error');
                    inquiryStatus.textContent = 'Opening your email app with your prepared inquiry...';
                }

                const subject = encodeURIComponent(`[Portfolio Inquiry] ${type} — ${name}`);
                const body = encodeURIComponent(
                    `Hi Mel,\n\nName: ${name}\nEmail: ${email}\nProject Type: ${type}\n\nProject Details:\n${message}\n`
                );
                window.location.href = `mailto:melcreatives.design@gmail.com?subject=${subject}&body=${body}`;
            });
        }

        /* ==========================================================================
           10. Skeleton Media Shimmer Completion
           ========================================================================== */
        document.querySelectorAll('.media-skeleton').forEach((box) => {
            const img = box.querySelector('img');
            if (!img) return;
            if (img.complete && img.naturalWidth > 0) {
                box.classList.add('is-loaded');
            } else {
                const done = () => box.classList.add('is-loaded');
                img.addEventListener('load', done, { once: true });
                img.addEventListener('error', done, { once: true });
            }
        });

        /* ==========================================================================
           11. Animated Bento Grid Filters
           ========================================================================== */
        const bentoGrid = document.getElementById('projects-bento-grid');
        const bentoFilterBtns = Array.from(document.querySelectorAll('.bento-filter-btn'));
        const bentoSlots = Array.from(document.querySelectorAll('.bento-slot'));

        if (bentoGrid && bentoFilterBtns.length && bentoSlots.length) {
            bentoFilterBtns.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const filter = btn.getAttribute('data-filter') || 'all';

                    bentoFilterBtns.forEach((b) => {
                        const active = b === btn;
                        b.classList.toggle('is-active', active);
                        b.setAttribute('aria-selected', String(active));
                    });

                    bentoGrid.classList.toggle('is-filtered', filter !== 'all');

                    bentoSlots.forEach((slot) => {
                        const group = slot.getAttribute('data-bento-group');
                        const show = filter === 'all' || group === filter;
                        slot.classList.toggle('is-hidden', !show);
                        if (show) {
                            slot.classList.add('is-revealed');
                            slot.classList.remove('is-pop-in');
                            void slot.offsetWidth;
                            slot.classList.add('is-pop-in');
                        }
                    });
                });
            });
        }

        /* ==========================================================================
           12. Craftwork Title Carry -> Per-Project Bento Grid -> Fullscreen Paginated Lightbox
           ========================================================================== */
        const tcCards = Array.from(document.querySelectorAll('.tc-card'));
        const tcWipe = document.getElementById('tc-wipe');
        const tcFlyingTitle = document.getElementById('tc-flying-title');
        const tcArticle = document.getElementById('tc-article');
        const tcArticleScroll = document.getElementById('tc-article-scroll');
        const tcArticleBack = document.getElementById('tc-article-back');
        const tcArticleBackBottom = document.getElementById('tc-article-back-bottom');
        const tcArticleKicker = document.getElementById('tc-article-kicker');
        const tcArticleTitle = document.getElementById('tc-article-title');
        const tcArticleDek = document.getElementById('tc-article-dek');
        const tcArticleSkeleton = document.getElementById('tc-article-skeleton');
        const tcProjectBento = document.getElementById('tc-project-bento');
        const tcZoomOverlay = document.getElementById('tc-zoom-overlay');
        const tcZoomClose = document.getElementById('tc-zoom-close');
        const tcZoomFrame = document.getElementById('tc-zoom-frame');
        const tcFluidSkeleton = document.getElementById('tc-fluid-skeleton');
        const tcZoomImg = document.getElementById('tc-zoom-img');
        const tcZoomPrev = document.getElementById('tc-zoom-prev');
        const tcZoomNext = document.getElementById('tc-zoom-next');
        const tcZoomTitle = document.getElementById('tc-zoom-title');
        const tcZoomCounter = document.getElementById('tc-zoom-counter');
        const tcZoomPagination = document.getElementById('tc-zoom-pagination');

        let tcBusy = false;
        let tcReturnEl = null;
        let tcZoomReturnEl = null;
        let tcCurrentSlides = [];
        let tcCurrentPage = 1;
        let tcCurrentTitle = '';
        let tcCurrentBaseKicker = '';
        let tcZoomRenderToken = 0;
        let tcLastPillRect = null;
        let tcBentoRevealObserver = null;

        function buildSlideRange(folder, count) {
            return Array.from({ length: count }, (_, i) => {
                const num = String(i + 1).padStart(2, '0');
                return `Projects/updated/${folder}/${num}.jpg`;
            });
        }

        const tcGalleryMap = {
            'west-esports': buildSlideRange('west-esports', 17),
            'martial-mayhem': buildSlideRange('martial-mayhem', 25),
            'alima-artists': buildSlideRange('alima-artists', 35),
            'tshirt-design': buildSlideRange('tshirt-designs', 6),
            'mel-creatives': buildSlideRange('mel-creatives', 35),
            'editorial-spread': buildSlideRange('editorial-spread', 3)
        };

        // Artwork-derived adaptive project themes (applied to wipe, Bento view, and fullscreen viewer)
        const tcProjectThemes = {
            'west-esports': {
                bg: '#090803',
                header: '#171306',
                surface: '#131008',
                accent: '#facc15',
                accentRgb: '250, 204, 21',
                accent2Rgb: '217, 119, 6'
            },
            'martial-mayhem': {
                bg: '#080905',
                header: '#14160a',
                surface: '#11130a',
                accent: '#e5e81d',
                accentRgb: '229, 232, 29',
                accent2Rgb: '132, 204, 22'
            },
            'alima-artists': {
                bg: '#0b0604',
                header: '#1c1008',
                surface: '#160e09',
                accent: '#ff7315',
                accentRgb: '255, 115, 21',
                accent2Rgb: '234, 88, 12'
            },
            'mel-creatives': {
                bg: '#040a10',
                header: '#071824',
                surface: '#08141f',
                accent: '#00f5ff',
                accentRgb: '0, 245, 255',
                accent2Rgb: '56, 189, 248'
            },
            'tshirt-design': {
                bg: '#090610',
                header: '#160d24',
                surface: '#120b1d',
                accent: '#c084fc',
                accentRgb: '192, 132, 252',
                accent2Rgb: '168, 85, 247'
            },
            'editorial-spread': {
                bg: '#0b0614',
                header: '#1c0d30',
                surface: '#150b24',
                accent: '#d8b4fe',
                accentRgb: '168, 85, 247',
                accent2Rgb: '250, 204, 21'
            }
        };

        function applyProjectTheme(storyId) {
            const theme = tcProjectThemes[storyId] || tcProjectThemes['mel-creatives'];
            const targets = [tcArticle, tcZoomOverlay, tcWipe];
            targets.forEach((el) => {
                if (!el) return;
                el.style.setProperty('--tc-theme-bg', theme.bg);
                el.style.setProperty('--tc-theme-header', theme.header);
                el.style.setProperty('--tc-theme-surface', theme.surface);
                el.style.setProperty('--tc-theme-accent', theme.accent);
                el.style.setProperty('--tc-theme-accent-rgb', theme.accentRgb);
                el.style.setProperty('--tc-theme-accent-2-rgb', theme.accent2Rgb);
            });
        }

        /**
         * Computes clean 12-column Bento span pattern so every row balances to 12 columns
         * with zero orphan gaps regardless of slide count (3, 6, 17, 25, 35, etc.)
         */
        function getBentoSpans(total) {
            if (total <= 1) return [12];
            if (total === 2) return [6, 6];
            if (total === 3) return [12, 6, 6];
            if (total === 4) return [7, 5, 5, 7];
            if (total === 6) return [7, 5, 5, 7, 6, 6];

            const spans = [];
            let rem = total;
            let cycle = 0;
            while (rem > 0) {
                if (rem === 1) {
                    spans.push(12);
                    rem -= 1;
                } else if (rem === 2) {
                    spans.push(cycle % 2 === 0 ? 7 : 6, cycle % 2 === 0 ? 5 : 6);
                    rem -= 2;
                } else if (rem === 3) {
                    spans.push(4, 4, 4);
                    rem -= 3;
                } else if (rem === 4) {
                    spans.push(7, 5, 6, 6);
                    rem -= 4;
                } else {
                    // Alternate asymmetric 2-up rows and crisp 3-up rows
                    const mode = cycle % 3;
                    if (mode === 0) {
                        spans.push(7, 5);
                        rem -= 2;
                    } else if (mode === 1) {
                        spans.push(4, 4, 4);
                        rem -= 3;
                    } else {
                        spans.push(5, 7);
                        rem -= 2;
                    }
                }
                cycle++;
            }
            return spans;
        }

        /**
         * Generates compact page tokens for the Fullscreen Pagination component
         * e.g. [1, 2, 3, 'ellipsis', 34, 35] or [1, 'ellipsis', 4, 5, 6, 'ellipsis', 35]
         */
        function getPaginationItems(page, totalPages) {
            if (totalPages <= 7) {
                return Array.from({ length: totalPages }, (_, i) => i + 1);
            }
            if (page <= 3) {
                return [1, 2, 3, 4, 'ellipsis', totalPages - 1, totalPages];
            }
            if (page >= totalPages - 2) {
                return [1, 2, 'ellipsis', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
            }
            return [1, 'ellipsis', page - 1, page, page + 1, 'ellipsis', totalPages];
        }

        function prefetchSlide(index) {
            if (index >= 0 && index < tcCurrentSlides.length) {
                const pre = new Image();
                pre.src = tcCurrentSlides[index];
            }
        }

        function triggerArrowNudge(btn) {
            if (!btn || prefersReducedMotion) return;
            btn.classList.remove('is-nudged');
            void btn.offsetWidth;
            btn.classList.add('is-nudged');
            setTimeout(() => btn.classList.remove('is-nudged'), 360);
        }

        function renderZoomPagination(page, totalPages) {
            if (!tcZoomPagination) return;

            // Capture current active pill geometry before rebuild for smooth sliding transition
            const oldActive = tcZoomPagination.querySelector('.u-page-btn.is-active');
            if (oldActive) {
                tcLastPillRect = { left: oldActive.offsetLeft, width: oldActive.offsetWidth };
            }

            tcZoomPagination.innerHTML = '';

            if (totalPages <= 1) {
                tcZoomPagination.style.display = 'none';
                return;
            }
            tcZoomPagination.style.display = 'flex';

            const prevBtn = document.createElement('button');
            prevBtn.type = 'button';
            prevBtn.className = 'u-pagination-nav u-pagination-nav--prev';
            prevBtn.disabled = page <= 1;
            prevBtn.setAttribute('aria-label', 'Previous image');
            prevBtn.innerHTML = '<svg class="u-nav-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg><span class="u-nav-label">Previous</span>';
            prevBtn.addEventListener('click', () => {
                triggerArrowNudge(prevBtn);
                setZoomPage(page - 1);
            });
            tcZoomPagination.appendChild(prevBtn);

            const list = document.createElement('div');
            list.className = 'u-pagination-pages';

            const pill = document.createElement('span');
            pill.className = 'u-pagination-pill';
            pill.setAttribute('aria-hidden', 'true');
            list.appendChild(pill);

            let newActiveBtn = null;
            const items = getPaginationItems(page, totalPages);
            items.forEach((item) => {
                if (item === 'ellipsis') {
                    const dots = document.createElement('span');
                    dots.className = 'u-pagination-ellipsis';
                    dots.setAttribute('aria-hidden', 'true');
                    dots.textContent = '…';
                    list.appendChild(dots);
                } else {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'u-page-btn' + (item === page ? ' is-active' : '');
                    btn.textContent = String(item);
                    btn.setAttribute('aria-label', `Page ${item}`);
                    if (item === page) {
                        btn.setAttribute('aria-current', 'page');
                        newActiveBtn = btn;
                    }
                    btn.addEventListener('click', () => setZoomPage(item));
                    list.appendChild(btn);
                }
            });
            tcZoomPagination.appendChild(list);

            const mobileStatus = document.createElement('span');
            mobileStatus.className = 'u-pagination-mobile is-pop';
            mobileStatus.textContent = `Page ${page} of ${totalPages}`;
            tcZoomPagination.appendChild(mobileStatus);

            const nextBtn = document.createElement('button');
            nextBtn.type = 'button';
            nextBtn.className = 'u-pagination-nav u-pagination-nav--next';
            nextBtn.disabled = page >= totalPages;
            nextBtn.setAttribute('aria-label', 'Next image');
            nextBtn.innerHTML = '<span class="u-nav-label">Next</span><svg class="u-nav-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
            nextBtn.addEventListener('click', () => {
                triggerArrowNudge(nextBtn);
                setZoomPage(page + 1);
            });
            tcZoomPagination.appendChild(nextBtn);

            // Animate sliding active indicator pill from old button to new button
            if (newActiveBtn) {
                const targetLeft = newActiveBtn.offsetLeft;
                const targetWidth = newActiveBtn.offsetWidth;
                if (tcLastPillRect && !prefersReducedMotion) {
                    pill.style.transition = 'none';
                    pill.style.width = `${tcLastPillRect.width}px`;
                    pill.style.transform = `translate3d(${tcLastPillRect.left}px, 0, 0)`;
                    pill.classList.add('is-ready');
                    void pill.offsetWidth;
                    pill.style.transition = '';
                    pill.style.width = `${targetWidth}px`;
                    pill.style.transform = `translate3d(${targetLeft}px, 0, 0)`;
                } else {
                    pill.style.transition = 'none';
                    pill.style.width = `${targetWidth}px`;
                    pill.style.transform = `translate3d(${targetLeft}px, 0, 0)`;
                    pill.classList.add('is-ready');
                }
                tcLastPillRect = { left: targetLeft, width: targetWidth };
            }
        }

        function setZoomPage(nextPage) {
            const total = tcCurrentSlides.length;
            if (!total) return;
            const clamped = Math.min(total, Math.max(1, nextPage));
            tcCurrentPage = clamped;

            const src = tcCurrentSlides[clamped - 1];
            const padCur = String(clamped).padStart(2, '0');
            const padTot = String(total).padStart(2, '0');

            if (tcZoomTitle) tcZoomTitle.textContent = tcCurrentTitle;
            if (tcZoomCounter) {
                tcZoomCounter.textContent = `${padCur} / ${padTot}`;
                tcZoomCounter.classList.remove('is-pop');
                void tcZoomCounter.offsetWidth;
                tcZoomCounter.classList.add('is-pop');
            }
            if (tcZoomPrev) tcZoomPrev.disabled = clamped <= 1;
            if (tcZoomNext) tcZoomNext.disabled = clamped >= total;

            renderZoomPagination(clamped, total);

            if (tcZoomImg && tcZoomFrame) {
                const token = ++tcZoomRenderToken;
                if (tcFluidSkeleton) tcFluidSkeleton.classList.remove('is-hidden');
                tcZoomImg.classList.remove('is-fade-in');
                tcZoomImg.classList.add('is-loading');

                const reveal = () => {
                    if (token !== tcZoomRenderToken) return;
                    if (tcFluidSkeleton) tcFluidSkeleton.classList.add('is-hidden');
                    tcZoomImg.classList.remove('is-loading');
                    void tcZoomImg.offsetWidth;
                    tcZoomImg.classList.add('is-fade-in');
                };

                tcZoomImg.onload = reveal;
                tcZoomImg.onerror = reveal;
                tcZoomImg.alt = `${tcCurrentTitle} — fullscreen visual ${clamped} of ${total}`;
                tcZoomImg.src = src;

                if (tcZoomImg.complete && tcZoomImg.naturalWidth > 0) {
                    reveal();
                }
            }

            prefetchSlide(clamped);
            prefetchSlide(clamped - 2);
        }

        function openZoomOverlay(pageNumber, triggerEl) {
            if (!tcZoomOverlay || !tcCurrentSlides.length) return;
            tcZoomReturnEl = triggerEl || document.activeElement;
            tcLastPillRect = null;
            tcZoomOverlay.classList.add('is-open');
            tcZoomOverlay.setAttribute('aria-hidden', 'false');
            setZoomPage(pageNumber || 1);
            if (tcZoomClose) tcZoomClose.focus();
        }

        function closeZoomOverlay() {
            if (!tcZoomOverlay) return;
            tcZoomOverlay.classList.remove('is-open');
            tcZoomOverlay.setAttribute('aria-hidden', 'true');
            tcLastPillRect = null;
            if (tcZoomReturnEl && typeof tcZoomReturnEl.focus === 'function') {
                tcZoomReturnEl.focus();
            }
        }

        function populateTcArticle(card) {
            const storyId = card.getAttribute('data-story-id') || '';
            applyProjectTheme(storyId);
            tcCurrentTitle = card.getAttribute('data-title') || 'Project';
            tcCurrentBaseKicker = card.getAttribute('data-kicker') || '';
            const dek = card.getAttribute('data-description') || '';
            const fullSrc = card.getAttribute('data-full-image') || card.querySelector('img')?.getAttribute('src') || '';
            tcCurrentSlides = tcGalleryMap[storyId] || (fullSrc ? [fullSrc] : []);
            const isLandscapeDeck = storyId === 'alima-artists' || storyId === 'mel-creatives';

            if (tcArticleKicker) {
                tcArticleKicker.textContent = tcCurrentSlides.length > 1
                    ? `${tcCurrentBaseKicker} · ${tcCurrentSlides.length} Visuals`
                    : tcCurrentBaseKicker;
            }
            if (tcArticleTitle) tcArticleTitle.textContent = tcCurrentTitle;
            if (tcArticleDek) tcArticleDek.textContent = dek;
            if (tcArticleScroll) tcArticleScroll.scrollTop = 0;

            if (tcArticleSkeleton) tcArticleSkeleton.classList.remove('is-hidden');

            if (tcProjectBento) {
                if (tcBentoRevealObserver) {
                    tcBentoRevealObserver.disconnect();
                    tcBentoRevealObserver = null;
                }
                tcProjectBento.innerHTML = '';
                tcProjectBento.classList.toggle('is-landscape-deck', isLandscapeDeck);
                const spans = getBentoSpans(tcCurrentSlides.length);
                let topSkeletonDismissed = false;

                const dismissTopSkeleton = () => {
                    if (topSkeletonDismissed) return;
                    topSkeletonDismissed = true;
                    if (tcArticleSkeleton) tcArticleSkeleton.classList.add('is-hidden');
                };

                const bentoSlotsCreated = [];
                tcCurrentSlides.forEach((src, index) => {
                    const span = spans[index] || 6;
                    const pageNum = index + 1;

                    const li = document.createElement('li');
                    li.className = `tc-bento-slot tc-bento-span-${span}`;
                    li.setAttribute('data-scroll-reveal', 'scale');
                    li.setAttribute('data-reveal-delay', String((index % 3) * 75));

                    const tile = document.createElement('button');
                    tile.type = 'button';
                    tile.className = 'tc-bento-tile media-skeleton';
                    tile.setAttribute('aria-label', `Open ${tcCurrentTitle} image ${pageNum} of ${tcCurrentSlides.length} in fullscreen`);

                    const img = document.createElement('img');
                    img.src = src;
                    img.alt = `${tcCurrentTitle} — visual ${pageNum} of ${tcCurrentSlides.length}`;
                    img.className = 'tc-bento-img';
                    img.draggable = false;
                    img.decoding = 'async';
                    img.loading = index < 4 ? 'eager' : 'lazy';

                    const reveal = () => {
                        tile.classList.add('is-loaded');
                        if (index === 0) dismissTopSkeleton();
                        requestAnimationFrame(() => img.classList.add('is-revealed'));
                    };
                    img.addEventListener('load', reveal, { once: true });
                    img.addEventListener('error', reveal, { once: true });

                    tile.appendChild(img);
                    tile.addEventListener('click', () => openZoomOverlay(pageNum, tile));

                    li.appendChild(tile);
                    tcProjectBento.appendChild(li);
                    bentoSlotsCreated.push(li);

                    if (img.complete && img.naturalWidth > 0) {
                        reveal();
                    }
                });

                if (tcCurrentSlides.length === 0) {
                    dismissTopSkeleton();
                }

                tcProjectBento._revealNodes = bentoSlotsCreated;
            }
        }

        function activateProjectBentoReveal() {
            if (!tcProjectBento || !tcProjectBento._revealNodes) return;
            if (tcBentoRevealObserver) {
                tcBentoRevealObserver.disconnect();
                tcBentoRevealObserver = null;
            }
            tcBentoRevealObserver = initScrollReveal(tcProjectBento._revealNodes, tcArticleScroll);
        }

        function openTitleCarry(card) {
            if (!tcArticle || tcBusy) return;
            tcBusy = true;
            tcReturnEl = card;

            const sourceTitle = card.querySelector('.tc-card-title');
            populateTcArticle(card);

            if (prefersReducedMotion || !tcWipe || !tcFlyingTitle || !sourceTitle || !tcArticleTitle) {
                tcArticle.classList.add('is-open');
                tcArticle.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
                activateProjectBentoReveal();
                tcBusy = false;
                if (tcArticleBack) setTimeout(() => tcArticleBack.focus(), 30);
                return;
            }

            // Capture starting title geometry & font size
            const startRect = sourceTitle.getBoundingClientRect();
            const startStyle = window.getComputedStyle(sourceTitle);
            const startSize = parseFloat(startStyle.fontSize) || 28;

            card.classList.add('is-transitioning');
            sourceTitle.classList.add('is-hidden-for-flight');

            // Prepare flying title at starting position
            tcFlyingTitle.textContent = sourceTitle.textContent;
            tcFlyingTitle.style.transition = 'none';
            tcFlyingTitle.style.fontSize = `${startSize}px`;
            tcFlyingTitle.style.maxWidth = startStyle.maxWidth;
            tcFlyingTitle.style.transform = `translate3d(${startRect.left}px, ${startRect.top}px, 0) scale(1)`;
            tcFlyingTitle.style.opacity = '1';

            // 1. Sweep wipe panel up to cover viewport
            tcWipe.style.transition = 'none';
            tcWipe.style.transform = 'translateY(102%)';
            void tcWipe.offsetHeight;
            tcWipe.style.transition = 'transform 0.36s cubic-bezier(0.76, 0, 0.24, 1)';
            tcWipe.style.transform = 'translateY(0%)';

            setTimeout(() => {
                // 2. Mount full-screen article underneath wipe & measure destination title
                tcArticleTitle.classList.add('is-waiting');
                tcArticle.classList.add('is-open');
                tcArticle.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
                activateProjectBentoReveal();

                requestAnimationFrame(() => {
                    const endRect = tcArticleTitle.getBoundingClientRect();
                    const endSize = parseFloat(window.getComputedStyle(tcArticleTitle).fontSize) || 64;
                    const scale = endSize / startSize;

                    // 3. Fly title to destination while wipe leaves off the top
                    tcFlyingTitle.style.transition = 'transform 0.62s cubic-bezier(0.22, 1, 0.36, 1)';
                    tcFlyingTitle.style.transform = `translate3d(${endRect.left}px, ${endRect.top}px, 0) scale(${scale.toFixed(4)})`;

                    tcWipe.style.transition = 'transform 0.56s cubic-bezier(0.76, 0, 0.24, 1)';
                    tcWipe.style.transform = 'translateY(-102%)';

                    setTimeout(() => {
                        tcArticleTitle.classList.remove('is-waiting');
                        tcFlyingTitle.style.opacity = '0';
                        card.classList.remove('is-transitioning');
                        sourceTitle.classList.remove('is-hidden-for-flight');
                        tcBusy = false;
                        if (tcArticleBack) tcArticleBack.focus();
                    }, 640);
                });
            }, 340);
        }

        function closeTitleCarry() {
            if (!tcArticle || !tcArticle.classList.contains('is-open') || tcBusy) return;
            tcBusy = true;

            if (prefersReducedMotion || !tcWipe) {
                tcArticle.classList.remove('is-open');
                tcArticle.setAttribute('aria-hidden', 'true');
                document.body.style.overflow = '';
                tcBusy = false;
                if (tcReturnEl && typeof tcReturnEl.focus === 'function') tcReturnEl.focus();
                return;
            }

            tcWipe.style.transition = 'none';
            tcWipe.style.transform = 'translateY(-102%)';
            void tcWipe.offsetHeight;
            tcWipe.style.transition = 'transform 0.32s cubic-bezier(0.76, 0, 0.24, 1)';
            tcWipe.style.transform = 'translateY(0%)';

            setTimeout(() => {
                tcArticle.classList.remove('is-open');
                tcArticle.setAttribute('aria-hidden', 'true');
                document.body.style.overflow = '';

                tcWipe.style.transition = 'transform 0.42s cubic-bezier(0.76, 0, 0.24, 1)';
                tcWipe.style.transform = 'translateY(102%)';

                setTimeout(() => {
                    tcBusy = false;
                    if (tcReturnEl && typeof tcReturnEl.focus === 'function') tcReturnEl.focus();
                }, 430);
            }, 310);
        }

        tcCards.forEach((card) => {
            card.addEventListener('click', () => openTitleCarry(card));
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openTitleCarry(card);
                }
            });
        });

        if (tcArticleBack) {
            tcArticleBack.addEventListener('click', closeTitleCarry);
        }
        if (tcArticleBackBottom) {
            tcArticleBackBottom.addEventListener('click', closeTitleCarry);
        }

        if (tcZoomClose) tcZoomClose.addEventListener('click', closeZoomOverlay);
        if (tcZoomPrev) {
            tcZoomPrev.addEventListener('click', () => {
                triggerArrowNudge(tcZoomPrev);
                setZoomPage(tcCurrentPage - 1);
            });
        }
        if (tcZoomNext) {
            tcZoomNext.addEventListener('click', () => {
                triggerArrowNudge(tcZoomNext);
                setZoomPage(tcCurrentPage + 1);
            });
        }
        if (tcZoomOverlay) {
            tcZoomOverlay.addEventListener('click', (e) => {
                if (e.target === tcZoomOverlay || e.target === tcZoomFrame) closeZoomOverlay();
            });
        }

        document.addEventListener('keydown', (e) => {
            if (copyrightModal && copyrightModal.classList.contains('active')) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    closeCopyrightWarning();
                }
                return;
            }
            const zoomOpen = tcZoomOverlay && tcZoomOverlay.classList.contains('is-open');
            const articleOpen = tcArticle && tcArticle.classList.contains('is-open');
            if (!articleOpen) return;

            if (e.key === 'Escape') {
                if (zoomOpen) closeZoomOverlay();
                else closeTitleCarry();
            } else if (zoomOpen && e.key === 'ArrowRight') {
                if (tcCurrentPage < tcCurrentSlides.length) {
                    e.preventDefault();
                    setZoomPage(tcCurrentPage + 1);
                }
            } else if (zoomOpen && e.key === 'ArrowLeft') {
                if (tcCurrentPage > 1) {
                    e.preventDefault();
                    setZoomPage(tcCurrentPage - 1);
                }
            }
        });

        /* ==========================================================================
           13. Copyright & Image Asset Protection Warning Modal
           (Right-click, drag, copy, save/inspect shortcuts, long-press, & extension deterrents)
           ========================================================================== */
        const copyrightModal = document.getElementById('copyright-modal');
        const copyrightReason = document.getElementById('copyright-modal-reason');
        const copyrightOkBtn = document.getElementById('copyright-ok-btn');
        const copyrightCloseBtn = document.getElementById('copyright-modal-close');
        const copyrightContactBtn = document.getElementById('copyright-contact-btn');
        let copyrightReturnFocus = null;
        let lastWarningTs = 0;

        function isEditableTarget(el) {
            if (!el || !(el instanceof Element)) return false;
            return Boolean(el.closest('input, textarea, select, [contenteditable="true"]'));
        }

        function showCopyrightWarning(reasonText) {
            if (!copyrightModal) return;
            const now = Date.now();
            if (copyrightModal.classList.contains('active') && now - lastWarningTs < 400) return;
            lastWarningTs = now;

            if (copyrightReason && reasonText) {
                copyrightReason.textContent = reasonText;
            }
            if (!copyrightModal.classList.contains('active')) {
                copyrightReturnFocus = document.activeElement;
            }
            copyrightModal.classList.add('active');
            copyrightModal.setAttribute('aria-hidden', 'false');
            if (copyrightOkBtn) {
                setTimeout(() => copyrightOkBtn.focus(), 40);
            }
        }

        function closeCopyrightWarning() {
            if (!copyrightModal || !copyrightModal.classList.contains('active')) return;
            copyrightModal.classList.remove('active');
            copyrightModal.setAttribute('aria-hidden', 'true');
            if (copyrightReturnFocus && typeof copyrightReturnFocus.focus === 'function') {
                copyrightReturnFocus.focus();
            }
        }

        if (copyrightOkBtn) copyrightOkBtn.addEventListener('click', closeCopyrightWarning);
        if (copyrightCloseBtn) copyrightCloseBtn.addEventListener('click', closeCopyrightWarning);
        if (copyrightModal) {
            copyrightModal.addEventListener('click', (e) => {
                if (e.target === copyrightModal) closeCopyrightWarning();
            });
        }
        if (copyrightContactBtn) {
            copyrightContactBtn.addEventListener('click', () => {
                closeCopyrightWarning();
                if (tcZoomOverlay && tcZoomOverlay.classList.contains('is-open')) closeZoomOverlay();
                if (tcArticle && tcArticle.classList.contains('is-open')) closeTitleCarry();
            });
        }

        // Prevent dragging any image across the page & dynamically added gallery slides
        document.querySelectorAll('img').forEach((img) => img.setAttribute('draggable', 'false'));

        // 1. Block right-click (contextmenu) outside editable form fields
        document.addEventListener('contextmenu', (e) => {
            if (isEditableTarget(e.target)) return;
            e.preventDefault();
            showCopyrightWarning('Right-clicking and saving portfolio images is disabled.');
        });

        // 2. Block dragging images or project cards
        document.addEventListener('dragstart', (e) => {
            if (isEditableTarget(e.target)) return;
            const target = e.target instanceof Element ? e.target : null;
            if (target && target.closest('img, .bento-card, .tc-bento-tile, .tc-zoom-frame, .profile-image-container')) {
                e.preventDefault();
                showCopyrightWarning('Dragging or extracting portfolio images is disabled.');
            }
        });

        // 3. Block copying portfolio content/images outside form inputs (allows Copy Email button)
        document.addEventListener('copy', (e) => {
            if (allowProgrammaticCopy || isEditableTarget(e.target)) return;
            e.preventDefault();
            showCopyrightWarning('Copying portfolio images and artwork is disabled.');
        });

        // 4. Block Save Page, View Source, Print, and Inspect shortcuts
        document.addEventListener('keydown', (e) => {
            const key = (e.key || '').toLowerCase();
            const mod = e.ctrlKey || e.metaKey;

            if (key === 'f12') {
                e.preventDefault();
                showCopyrightWarning('Inspecting or extracting source image files is restricted.');
                return;
            }
            if (mod && key === 's') {
                e.preventDefault();
                showCopyrightWarning('Saving this portfolio page and its image assets is disabled.');
                return;
            }
            if (mod && key === 'u') {
                e.preventDefault();
                showCopyrightWarning('Viewing page source to extract portfolio assets is restricted.');
                return;
            }
            if (mod && key === 'p') {
                e.preventDefault();
                showCopyrightWarning('Printing or exporting portfolio artwork is disabled.');
                return;
            }
            if (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) {
                e.preventDefault();
                showCopyrightWarning('Inspecting or extracting portfolio artwork is restricted.');
                return;
            }
            if (mod && key === 'c' && !isEditableTarget(e.target) && !allowProgrammaticCopy) {
                e.preventDefault();
                showCopyrightWarning('Copying portfolio images and artwork is disabled.');
            }
        });

        // 5. Mobile long-press save-image deterrent on portfolio image surfaces
        let longPressTimer = 0;
        let touchMoved = false;
        const clearLongPress = () => {
            if (longPressTimer) {
                clearTimeout(longPressTimer);
                longPressTimer = 0;
            }
        };

        document.addEventListener('touchstart', (e) => {
            const target = e.target instanceof Element ? e.target : null;
            if (!target || isEditableTarget(target)) return;
            if (!target.closest('.bento-card, .tc-bento-tile, .tc-zoom-frame, .profile-image-container, img')) return;
            touchMoved = false;
            clearLongPress();
            longPressTimer = setTimeout(() => {
                if (!touchMoved) {
                    showCopyrightWarning('Saving or downloading portfolio images via long-press is disabled.');
                }
            }, 600);
        }, { passive: true });

        document.addEventListener('touchmove', () => {
            touchMoved = true;
            clearLongPress();
        }, { passive: true });
        document.addEventListener('touchend', clearLongPress, { passive: true });
        document.addEventListener('touchcancel', clearLongPress, { passive: true });

        // 6. Print event deterrent
        window.addEventListener('beforeprint', () => {
            showCopyrightWarning('Printing or exporting portfolio images without permission is prohibited.');
        });

        // 7. Browser Image-Downloader Extension & Automated Scraper Deterrent
        const SUSPECT_EXT_RE = /(image[-_ ]?downloader|fatkun|imageye|imageassistant|img[-_ ]?dl|batch[-_ ]?download|bulk[-_ ]?image|save[-_ ]?all[-_ ]?images)/i;
        const ASSET_HREF_RE = /(projects\/|about-mel\.jpg|stock%20images\/|stock images\/|logo\.png)/i;

        if (typeof MutationObserver !== 'undefined') {
            const extObserver = new MutationObserver((mutations) => {
                for (const m of mutations) {
                    for (const node of m.addedNodes) {
                        if (!(node instanceof Element)) continue;
                        // Allow our own CV download link
                        if (node.tagName === 'A' && node.hasAttribute('download')) {
                            const href = node.getAttribute('href') || '';
                            if (href.includes('Mel_Joseph_Tatud_CV.pdf')) continue;
                            if (ASSET_HREF_RE.test(href) || href.startsWith('blob:') || href.startsWith('data:image/')) {
                                node.removeAttribute('download');
                                node.remove();
                                showCopyrightWarning('Automated image downloading via extensions or scripts is prohibited.');
                                return;
                            }
                        }
                        const idCls = `${node.id || ''} ${typeof node.className === 'string' ? node.className : ''}`;
                        if (SUSPECT_EXT_RE.test(idCls)) {
                            showCopyrightWarning('Image downloader extensions and scraping tools are not permitted on this portfolio.');
                            return;
                        }
                    }
                }
            });
            extObserver.observe(document.documentElement, { childList: true, subtree: true });
        }

        // Styled console copyright notice for anyone opening DevTools
        try {
            console.log(
                '%cMel Creatives — Protected Portfolio',
                'color:#00ffff;font-size:16px;font-weight:700;padding:4px 0;'
            );
            console.log(
                '%cAll images and designs are © Mel Joseph Tatud. Downloading, copying, or scraping portfolio assets without permission is prohibited. Licensing: melcreatives.design@gmail.com',
                'color:#cbd5e1;font-size:12px;'
            );
        } catch (err) {}
    });
})();
