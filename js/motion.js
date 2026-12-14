"use strict";

/* ==================================================
   01. Navigation, page loading and scroll reveals
   ================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const menu = document.querySelector("#menu-drawer");
    const toggle = document.querySelector(".menu-toggle");
    const header = document.querySelector(".header");
    const hero = document.querySelector(".hero");
    const backToTop = document.querySelector(".back-to-top");
    const curtain = document.querySelector(".page-curtain");
    const greeting = curtain?.querySelector(".curtain-text");
    const sectionCurtain = document.querySelector(".section-transition");
    const transitionTitle = sectionCurtain?.querySelector(".transition-title");

    let lastFocused = null;
    let closing = false;
    let navigating = false;
    let sectionTransitionRunning = false;

    root.classList.add("js-enabled");

    // Lenis is optional: native scrolling works without the CDN.
    let lenis = null;
    if (!reduce.matches && typeof Lenis !== "undefined") {
        try {
            lenis = new Lenis({
                autoRaf: true,
                lerp: 0.08,
                smoothWheel: true,
                wheelMultiplier: 1,
                syncTouch: false,
                anchors: true,
                prevent: node => sectionTransitionRunning || (node instanceof Element && !!node.closest("dialog"))
            });
        } catch (error) {
            console.warn("Smooth-scroll enhancement unavailable", error);
        }
    }

    // Keep the floating navigation and Back to Top in sync with scrolling.
    function updateMenu() {
        toggle?.classList.toggle("is-visible", window.scrollY > (header?.offsetHeight || 80));
        if (backToTop) {
            backToTop.hidden = hero
                ? hero.getBoundingClientRect().bottom > 100
                : window.scrollY < 100;
        }
    }

    updateMenu();
    window.addEventListener("scroll", updateMenu, { passive: true });
    window.addEventListener("resize", updateMenu, { passive: true });

    // Both the desktop navigation and the drawer use this same controller.
    const sectionNames = {
        home: "Home",
        about: "About",
        skills: "Expertise",
        experience: "Approach",
        work: "Work",
        credentials: "Credentials",
        contact: "Contact"
    };

    function findSection(hash) {
        if (!hash || hash === "#") return null;
        try {
            return document.getElementById(decodeURIComponent(hash.slice(1)));
        } catch {
            return null;
        }
    }

    function jumpToSection(target, hash) {
        if (location.hash !== hash) {
            try {
                history.pushState(null, "", hash);
            } catch {
                // The section still works when local-file history is restricted.
            }
        }

        if (lenis && !reduce.matches) {
            lenis.scrollTo(target, { immediate: true, force: true });
        } else {
            target.scrollIntoView({ behavior: "instant", block: "start" });
        }

        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
        updateMenu();
    }

    async function navigateSection(hash) {
        const target = findSection(hash);
        if (!target || sectionTransitionRunning || navigating) return;

        if (reduce.matches || !sectionCurtain || !transitionTitle ||
            typeof sectionCurtain.animate !== "function") {
            jumpToSection(target, hash);
            return;
        }

        sectionTransitionRunning = true;
        transitionTitle.textContent = sectionNames[target.id] || target.id;
        sectionCurtain.classList.add("is-active");
        root.classList.add("section-transition-running");
        lenis?.stop();

        const easing = "cubic-bezier(0.76, 0, 0.24, 1)";
        let entered = false;

        try {
            await sectionCurtain.animate(
                [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }],
                { duration: 450, easing, fill: "forwards" }
            ).finished;

            lenis?.start();
            jumpToSection(target, hash);
            entered = true;

            await new Promise(resolve => window.setTimeout(resolve, 100));

            await sectionCurtain.animate(
                [{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }],
                { duration: 550, easing, fill: "forwards" }
            ).finished;
        } catch {
            if (!entered) {
                lenis?.start();
                jumpToSection(target, hash);
            }
        } finally {
            sectionCurtain.getAnimations().forEach(animation => animation.cancel());
            sectionCurtain.classList.remove("is-active");
            root.classList.remove("section-transition-running");
            lenis?.start();
            sectionTransitionRunning = false;
        }
    }

    function normalClick(event, link) {
        return !event.defaultPrevented && event.button === 0 &&
            !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey &&
            !link.target && !link.hasAttribute("download");
    }

    document.querySelectorAll(".header .navigation a[href^='#'], .header .brand[href^='#']")
        .forEach(link => {
            link.addEventListener("click", event => {
                if (!normalClick(event, link) || !findSection(link.hash)) return;
                event.preventDefault();
                event.stopPropagation();
                navigateSection(link.hash);
            });
        });

    // Navigation drawer: close first, then cover the screen and navigate.
    if (menu && toggle && typeof menu.showModal === "function") {
        function openMenu() {
            if (menu.open || closing || sectionTransitionRunning) return;
            lastFocused = document.activeElement;
            lenis?.stop();
            menu.showModal();
            document.body.classList.add("menu-open");
            toggle.setAttribute("aria-expanded", "true");
            menu.querySelector(".drawer-close")?.focus({ preventScroll: true });
        }

        function closeMenu(restoreFocus = true, afterClose) {
            if (!menu.open || closing) return;
            closing = true;

            const finish = () => {
                menu.close();
                menu.classList.remove("is-closing");
                document.body.classList.remove("menu-open");
                toggle.setAttribute("aria-expanded", "false");
                closing = false;
                lenis?.start();
                if (restoreFocus) lastFocused?.focus({ preventScroll: true });
                afterClose?.();
            };

            if (reduce.matches) finish();
            else {
                menu.classList.add("is-closing");
                window.setTimeout(finish, 280);
            }
        }

        toggle.addEventListener("click", openMenu);
        menu.querySelector(".drawer-close")?.addEventListener("click", () => closeMenu());
        menu.addEventListener("cancel", event => {
            event.preventDefault();
            closeMenu();
        });

        menu.addEventListener("click", event => {
            const rect = menu.getBoundingClientRect();
            if (event.target === menu && (event.clientX < rect.left || event.clientX > rect.right ||
                event.clientY < rect.top || event.clientY > rect.bottom)) closeMenu();
        });

        // Social links are outside nav, so they keep their normal new-tab behavior.
        menu.querySelectorAll("nav a").forEach(link => {
            link.addEventListener("click", event => {
                if (!normalClick(event, link)) return;
                const dest = new URL(link.href);
                if (dest.origin === location.origin && dest.pathname === location.pathname && dest.hash) {
                    if (!findSection(dest.hash)) return;
                    event.preventDefault();
                    event.stopPropagation();
                    closeMenu(false, () => navigateSection(dest.hash));
                } else if (dest.origin === location.origin) {
                    event.preventDefault();
                    event.stopPropagation();
                    closeMenu(false, () => navigatePage(link));
                }
            });
        });
    } else {
        toggle?.remove();
        root.classList.remove("js-enabled");
    }

    // First-load greeting; independent of same-page navigation.
    if (curtain && greeting && !reduce.matches) {
        const firstVisit = !document.body.classList.contains("project-page") && !location.hash;
        const duration = firstVisit ? 950 : 350;
        curtain.classList.add("is-loading");
        greeting.textContent = firstVisit ? "Namaskaram." :
            (document.body.classList.contains("project-page") ? "Learn It." : "Welcome back.");
        if (firstVisit) window.setTimeout(() => { greeting.textContent = "Welcome."; }, 440);
        window.setTimeout(() => {
            curtain.classList.add("is-leaving");
            hero?.classList.add("hero-intro");
            window.setTimeout(() => { curtain.className = "page-curtain"; }, 630);
        }, duration);
    }

    // Preserve the transition for actual page changes.
    function navigatePage(link) {
        if (navigating || sectionTransitionRunning) return;
        if (reduce.matches || !curtain || !greeting) {
            location.href = link.href;
            return;
        }
        navigating = true;
        greeting.textContent = link.textContent.toLowerCase().includes("case study") ? "Learn It." : "Portfolio.";
        curtain.className = "page-curtain is-exiting";
        window.setTimeout(() => { location.href = link.href; }, 360);
    }

    document.addEventListener("click", event => {
        const link = event.target.closest("a[href]");
        if (!link || !normalClick(event, link)) return;
        const dest = new URL(link.href);
        if (dest.origin === location.origin && dest.protocol === location.protocol &&
            dest.pathname !== location.pathname && /\.html$/.test(dest.pathname)) {
            event.preventDefault();
            navigatePage(link);
        }
    });

    window.addEventListener("pageshow", event => {
        if (!event.persisted) return;
        navigating = false;
        if (curtain) curtain.className = "page-curtain";
    });

    // One scroll observer for all sections, avoiding nested duplicate reveals.
    if (!reduce.matches && "IntersectionObserver" in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-revealed");
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.05 });

        const selectors = [
            ".section-label", ".section-heading", ".section-title",
            ".about-grid", ".about-disciplines", ".technical-toolkit",
            ".approach-item", ".work-section-label", ".work-item",
            ".credentials-heading", ".credential-education", ".certificate-card",
            ".contact-heading", ".contact-description", ".contact-links", ".footer-item"
        ].join(", ");

        document.querySelectorAll("main > section, .footer").forEach(section => {
            if (section.id === "home") return;
            const elements = [...section.querySelectorAll(selectors)]
                .filter(element => !element.closest("dialog"));
            const targets = elements.filter(element =>
                !elements.some(parent => parent !== element && parent.contains(element))
            );
            targets.forEach((element, index) => {
                if (element.getBoundingClientRect().top < innerHeight) return;
                element.style.setProperty("--reveal-delay", `${Math.min(index, 4) * 80}ms`);
                element.classList.add("motion-reveal");
                observer.observe(element);
            });
        });
    }
});

/* ==================================================
   NAVBAR — MAGNETIC LINKS
================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const links = document.querySelectorAll(".navigation a");

    const canHover = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    links.forEach(link => {

        link.addEventListener("pointermove", event => {

            if (!canHover.matches || reducedMotion.matches) return;

            const rect = link.getBoundingClientRect();

            const x = event.clientX - rect.left - rect.width / 2;
            const y = event.clientY - rect.top - rect.height / 2;

            link.style.setProperty("--magnetic-x", `${x * 0.35}px`);
            link.style.setProperty("--magnetic-y", `${y * 0.35}px`);
        });

        function resetPosition() {

            link.style.setProperty("--magnetic-x", "0px");
            link.style.setProperty("--magnetic-y", "0px");
        }

        link.addEventListener("pointerleave", resetPosition);
        link.addEventListener("pointercancel", resetPosition);
        link.addEventListener("blur", resetPosition);
    });
});

/* =========================================
   WORK — IMAGE GALLERY
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* Open Image Lightbox */

    const previousFocus = new WeakMap();

    document.querySelectorAll("[data-open-gallery]")
        .forEach(button => {

            button.addEventListener("click", () => {

                const gallery = document.getElementById(
                    button.dataset.openGallery
                );

                if (!gallery || gallery.open) return;

                previousFocus.set(gallery, button);

                gallery.showModal();

                document.body.classList.add("gallery-open");

                gallery.querySelector("[data-close-gallery]")
                    ?.focus({ preventScroll: true });
            });
        });

    /* Close Image Lightbox */

    document.querySelectorAll(".gallery-lightbox")
        .forEach(gallery => {

            gallery.querySelector("[data-close-gallery]")
                ?.addEventListener("click", () => {

                    gallery.close();
                });

            /* Click Outside Image Area */

            gallery.addEventListener("click", event => {

                if (event.target === gallery) {
                    gallery.close();
                }
            });

            /* Keyboard Image Navigation */

            gallery.addEventListener("keydown", event => {

                if (
                    event.target.closest(".project-slideshow")
                ) return;

                if (event.key === "ArrowLeft") {

                    event.preventDefault();

                    gallery.querySelector("#prev-slide")
                        ?.click();
                }

                if (event.key === "ArrowRight") {

                    event.preventDefault();

                    gallery.querySelector("#next-slide")
                        ?.click();
                }
            });

            /* Restore Page Scroll */

            gallery.addEventListener("close", () => {

                document.body.classList.remove("gallery-open");

                previousFocus.get(gallery)?.focus({
                    preventScroll: true
                });
            });
        });
});

/* =========================================
   WORK — SMOOTH ACCORDION ANIMATION
========================================= */

    function initProjectAnimations() {
        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        document.querySelectorAll("details.work-item")
            .forEach(item => {
                if (item.dataset.animationReady) return;

                const summary = item.querySelector(".work-row");
                const content = item.querySelector(".work-expanded");

                if (!summary || !content) return;

                item.dataset.animationReady = "true";

                const wrapper = document.createElement("div");

                wrapper.className = "work-expand-shell";

                content.before(wrapper);
                wrapper.appendChild(content);

                let isAnimating = false;

                summary.addEventListener("click", event => {
                    if (
                        reducedMotion.matches ||
                        typeof wrapper.animate !== "function"
                    ) return;

                    event.preventDefault();

                    if (isAnimating) return;

                    isAnimating = true;

                    const isOpening = !item.open;

                    item.classList.add("is-animating");

                    let startHeight;
                    let endHeight;

                    if (isOpening) {
                        item.open = true;
                        startHeight = 0;
                        endHeight = wrapper.scrollHeight;
                    } else {
                        item.classList.add("is-collapsing");
                        startHeight = wrapper.offsetHeight;
                        endHeight = 0;
                    }

                    const animation = wrapper.animate(
                        [
                            {
                                height: `${startHeight}px`,
                                opacity: isOpening ? 0 : 1
                            },
                            {
                                height: `${endHeight}px`,
                                opacity: isOpening ? 1 : 0
                            }
                        ],
                        {
                            duration: 500,
                            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                            fill: "both"
                        }
                    );

                    animation.onfinish = () => {
                        item.open = isOpening;

                        animation.cancel();

                        item.classList.remove(
                            "is-animating",
                            "is-collapsing"
                        );

                        isAnimating = false;
                    };
                });
            });
    }

    document.addEventListener(
        "DOMContentLoaded",
        initProjectAnimations
    );

    document.addEventListener(
        "portfolio:projects-rendered",
        initProjectAnimations
    );
