
"use strict";

/* ==================================================
   PORTFOLIO — MAIN JAVASCRIPT
   ================================================== */

document.addEventListener("DOMContentLoaded", () => {

    initActiveSection();
    initProjectSlideshow();
    initLocalTime();
    initCurrentYear();
    initSkillTabs();
    initCertificateGallery();
});

/* ==================================================
   02. ACTIVE SECTION HIGHLIGHTING
   ================================================== */

function initActiveSection() {

    const links = Array.from(
        document.querySelectorAll(".navigation a[href^='#']")
    );

    const sections = links
        .map(link => document.getElementById(
            link.getAttribute("href").slice(1)
        ))
        .filter(Boolean)
        .sort((a, b) =>
            a.getBoundingClientRect().top -
            b.getBoundingClientRect().top
        );

    if (!sections.length) return;

    function updateActiveSection() {

        let activeSection = "";
        const offset = window.innerHeight * 0.25;

        sections.forEach(section => {

            if (section.getBoundingClientRect().top <= offset) {
                activeSection = section.id;
            }
        });

        const atBottom =
            window.scrollY + window.innerHeight >=
            document.documentElement.scrollHeight - 10;

        if (atBottom) {
            activeSection = sections[sections.length - 1].id;
        }

        links.forEach(link => {

            const isActive =
                link.getAttribute("href") === `#${activeSection}`;

            link.classList.toggle("is-active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    let ticking = false;

    window.addEventListener("scroll", () => {

        if (ticking) return;

        ticking = true;

        requestAnimationFrame(() => {

            updateActiveSection();
            ticking = false;
        });
    }, { passive: true });

    window.addEventListener("resize", updateActiveSection);

    updateActiveSection();
}

/* ==================================================
   03. PROJECT DATA — LEARN IT
   ================================================== */

const learnItSlides = [

    {
        image: "assets/images/learnit/01-hero.webp.png",
        title: "Homepage",
        description: "The landing page introduces the brand and its English learning programmes."
    },

    {
        image: "assets/images/learnit/02-about.webp.png",
        title: "Brand Story",
        description: "An introduction to the organisation, its mission and learning philosophy."
    },

    {
        image: "assets/images/learnit/03-learning-process.webp.png",
        title: "Learning Experience",
        description: "A structured four-step journey from initial assessment to confident communication."
    },

    {
        image: "assets/images/learnit/04-courses.webp.png",
        title: "Course Catalogue",
        description: "An organised collection of English learning programmes for different skill levels."
    },

    {
        image: "assets/images/learnit/05-enrolment.webp.png",
        title: "Enrolment Experience",
        description: "A dedicated call-to-action section encouraging prospective students to get started."
    },

    {
        image: "assets/images/learnit/06-contact.webp.png",
        title: "Contact Interface",
        description: "A centralised contact form for student enquiries and course information."
    },

    {
        image: "assets/images/learnit/07-enquiry.webp.png",
        title: "Quick Enquiry",
        description: "An accessible enquiry interface designed to simplify communication."
    }

];

/* ==================================================
   04. PROJECT SLIDESHOW
   ================================================== */

function initProjectSlideshow() {

    const slideshow = document.querySelector(".project-slideshow");
    const slideImage = document.querySelector("#slide-image");
    const slideTitle = document.querySelector("#slide-title");
    const slideDescription = document.querySelector("#slide-description");
    const slideCounter = document.querySelector("#slide-counter");

    const prevButton = document.querySelector("#prev-slide");
    const nextButton = document.querySelector("#next-slide");

    const thumbnails = document.querySelector("#slide-thumbnails");

    if (
        !slideshow ||
        !slideImage ||
        !slideTitle ||
        !slideDescription ||
        !slideCounter ||
        !prevButton ||
        !nextButton ||
        !thumbnails
    ) return;

    let currentSlide = 0;
    const imagePrefix = document.body.classList.contains("project-page") ? "../" : "";

    /* Generate thumbnails */

    thumbnails.replaceChildren();

    learnItSlides.forEach((slide, index) => {

        const button = document.createElement("button");
        const image = document.createElement("img");

        button.type = "button";
        button.className = "slide-thumbnail";

        button.setAttribute(
            "aria-label",
            `View ${slide.title}`
        );

        image.src = imagePrefix + slide.image;
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";

        button.appendChild(image);

        button.addEventListener("click", () => {
            showSlide(index);
        });

        thumbnails.appendChild(button);
    });

    const thumbnailButtons =
        thumbnails.querySelectorAll(".slide-thumbnail");

    slideCounter.setAttribute("aria-live", "polite");

    /* Display selected slide */

    /* Smooth sample image transitions */

    let slideRequest = 0;
    let imageAnimation;
    let captionAnimation;

    async function showSlide(index) {

        const total = learnItSlides.length;

        // Determine the sliding direction
        const direction = index >= currentSlide ? 1 : -1;
        const changed = index !== currentSlide;

        currentSlide = (index + total) % total;

        const slide = learnItSlides[currentSlide];
        const request = ++slideRequest;

        // Preload image to prevent flickering
        const nextImage = new Image();
        nextImage.src = imagePrefix + slide.image;

        try {
            await nextImage.decode();
        } catch {
            // Continue if preloading fails
        }

        if (request !== slideRequest) return;

        // Cancel previous transitions
        imageAnimation?.cancel();
        captionAnimation?.cancel();

        // Update image and information
        slideImage.src = nextImage.src;
        slideImage.alt = `Learn It website — ${slide.title}`;

        slideTitle.textContent = slide.title;
        slideDescription.textContent = slide.description;

        slideCounter.textContent =
            `${String(currentSlide + 1).padStart(2, "0")} / ` +
            `${String(total).padStart(2, "0")}`;

        thumbnailButtons.forEach((button, buttonIndex) => {

            const isActive = buttonIndex === currentSlide;

            button.classList.toggle("is-active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });

        // Respect reduced-motion preferences
        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (!changed || reduceMotion || typeof slideImage.animate !== "function") return;

        // Image slide and fade
        imageAnimation = slideImage.animate(
            [
                {
                    opacity: 0,
                    transform: `translateX(${direction * 45}px)`
                },
                {
                    opacity: 1,
                    transform: "translateX(0)"
                }
            ],
            {
                duration: 550,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)"
            }
        );

        // Caption fade
        const caption = slideshow.querySelector(".slide-information");

        if (caption) {

            captionAnimation = caption.animate(
                [
                    { opacity: 0, transform: "translateY(8px)" },
                    { opacity: 1, transform: "translateY(0)" }
                ],
                {
                    duration: 450,
                    easing: "ease-out"
                }
            );
        }
    }

    /* Previous and next buttons */

    prevButton.addEventListener("click", () => {
        showSlide(currentSlide - 1);
    });

    nextButton.addEventListener("click", () => {
        showSlide(currentSlide + 1);
    });

    /* Keyboard navigation */

    slideshow.addEventListener("keydown", event => {

        if (event.key === "ArrowLeft") {

            event.preventDefault();
            showSlide(currentSlide - 1);
        }

        if (event.key === "ArrowRight") {

            event.preventDefault();
            showSlide(currentSlide + 1);
        }

        if (event.key === "Home") {

            event.preventDefault();
            showSlide(0);
        }

        if (event.key === "End") {

            event.preventDefault();
            showSlide(learnItSlides.length - 1);
        }
    });

    /* Mobile swipe navigation */

    const stage = slideshow.querySelector(".slideshow-stage");

    let touchStartX = 0;
    let touchStartY = 0;

    if (stage) {

        stage.addEventListener("touchstart", event => {

            touchStartX = event.changedTouches[0].screenX;
            touchStartY = event.changedTouches[0].screenY;
        }, { passive: true });

        stage.addEventListener("touchend", event => {

            const touchEndX = event.changedTouches[0].screenX;
            const touchEndY = event.changedTouches[0].screenY;

            const differenceX = touchStartX - touchEndX;
            const differenceY = touchStartY - touchEndY;

            if (
                Math.abs(differenceX) > 50 &&
                Math.abs(differenceX) > Math.abs(differenceY)
            ) {

                if (differenceX > 0) {
                    showSlide(currentSlide + 1);
                } else {
                    showSlide(currentSlide - 1);
                }
            }
        }, { passive: true });
    }

    /* Image error handling */

    slideImage.addEventListener("error", () => {

        console.warn(
            "Project image not found:",
            slideImage.getAttribute("src")
        );
    });

    /* Initial slide */

    showSlide(0);
}

/* ==================================================
   05. LOCAL TIME — INDIA
   ================================================== */

function initLocalTime() {

    const localTime = document.querySelector("#local-time");

    if (!localTime) return;

    const formatter = new Intl.DateTimeFormat("en-IN", {

        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    });

    function updateTime() {

        const time = formatter.format(new Date());

        localTime.textContent = `${time.toUpperCase()} IST`;
    }

    updateTime();

    setInterval(updateTime, 1000);
}

/* ==================================================
   06. DYNAMIC COPYRIGHT YEAR
   ================================================== */

function initCurrentYear() {

    const currentYear = document.querySelector("#current-year");

    if (currentYear) {

        currentYear.textContent = new Date().getFullYear();
    }
}

/* ==================================================
   07. TECHNICAL TOOLKIT — CATEGORY TABS
   ================================================== */

function initSkillTabs() {

    const toolkit = document.querySelector(".technical-toolkit");

    if (!toolkit) return;

    const tabs = Array.from(
        toolkit.querySelectorAll(".skill-tab")
    );

    const panels = Array.from(
        toolkit.querySelectorAll(".skill-panel")
    );

    if (!tabs.length || !panels.length) return;

    /* Activate selected category */

    function activateTab(selectedTab, moveFocus = false) {

        const targetId = selectedTab.getAttribute("aria-controls");

        const targetPanel = panels.find(panel => {
            return panel.id === targetId;
        });

        if (!targetPanel) return;

        /* Update tab states */

        tabs.forEach(tab => {

            const isActive = tab === selectedTab;

            tab.classList.toggle("is-active", isActive);

            tab.setAttribute(
                "aria-selected",
                String(isActive)
            );

            tab.tabIndex = isActive ? 0 : -1;
        });

        /* Update panel visibility */

        panels.forEach(panel => {

            panel.hidden = panel !== targetPanel;
        });

        /* Keyboard focus */

        if (moveFocus) {
            selectedTab.focus();
        }
    }

    /* Click and keyboard interactions */

    tabs.forEach((tab, index) => {

        tab.addEventListener("click", () => {

            activateTab(tab);
        });

        tab.addEventListener("keydown", event => {

            let nextIndex;

            switch (event.key) {

                case "ArrowRight":
                    nextIndex = (index + 1) % tabs.length;
                    break;

                case "ArrowLeft":
                    nextIndex =
                        (index - 1 + tabs.length) % tabs.length;
                    break;

                case "Home":
                    nextIndex = 0;
                    break;

                case "End":
                    nextIndex = tabs.length - 1;
                    break;

                default:
                    return;
            }

            event.preventDefault();

            activateTab(tabs[nextIndex], true);
        });
    });

    /* Initialize default category */

    const initialTab = tabs.find(tab => {

        return tab.getAttribute("aria-selected") === "true";
    }) || tabs[0];

    activateTab(initialTab);
}

/* =========================================
   CERTIFICATE GALLERY
========================================= */

function initCertificateGallery() {

    let cards = Array.from(
        document.querySelectorAll("[data-certificate-src]")
    );

    const dialog = document.getElementById("certificate-dialog");
    const image = document.getElementById("certificate-image");
    const title = document.getElementById("certificate-title");
    const counter = document.getElementById("certificate-counter");

    const prev = document.getElementById("prev-certificate");
    const next = document.getElementById("next-certificate");
    const close = document.getElementById("certificate-close");

  

    let currentIndex = 0;
    let activeCard;

    function showCertificate(index, direction = 0) {

        currentIndex = (index + cards.length) % cards.length;

        const card = cards[currentIndex];

        image.src = card.dataset.certificateSrc;
        image.alt = card.dataset.certificateTitle;
        title.textContent = card.dataset.certificateTitle;

        counter.textContent = `${currentIndex + 1} / ${cards.length}`;

        /* Image transition */

        image.getAnimations().forEach(animation => animation.cancel());

        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            image.animate([
                {
                    opacity: 0,
                    transform: `translateX(${direction * 25}px)`
                },
                {
                    opacity: 1,
                    transform: "translateX(0)"
                }
            ], {
                duration: 400,
                easing: "ease-out"
            });
        }

    }

    /* Open certificate */

/* Open dynamic certificate */

    document.addEventListener("click", event => {
        const card = event.target.closest(
            "[data-certificate-src]"
        );

        if (!card) return;

        cards = Array.from(
            document.querySelectorAll(
                "[data-certificate-src]"
            )
        );

        const index = cards.indexOf(card);

        if (index === -1) return;

        activeCard = card;

        showCertificate(index);

        dialog.showModal();

        document.body.classList.add("gallery-open");
    });

    /* Previous and next */

    prev.addEventListener("click", () => {
        showCertificate(currentIndex - 1, -1);
    });

    next.addEventListener("click", () => {
        showCertificate(currentIndex + 1, 1);
    });

    /* Keyboard navigation */

    dialog.addEventListener("keydown", event => {

        if (event.key === "ArrowLeft") {
            event.preventDefault();
            prev.click();
        }

        if (event.key === "ArrowRight") {
            event.preventDefault();
            next.click();
        }

    });

    /* Close gallery */

    close.addEventListener("click", () => dialog.close());

    dialog.addEventListener("click", event => {
        if (event.target === dialog && dialog.open) {
            dialog.close();
        }
    });

    dialog.addEventListener("close", () => {

        document.body.classList.remove("gallery-open");
        activeCard?.focus({ preventScroll: true });

    });

}

initCertificateGallery();

/* ==================================================
   END OF MAIN JAVASCRIPT
   ================================================== */
