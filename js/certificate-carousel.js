/* Credential cards: horizontal scrolling, navigation and visible range.
   The existing certificate lightbox is handled separately by main.js. */
(() => {
    "use strict";

    const track = document.querySelector("#certificate-carousel");
    const section = track?.closest(".certificate-section");
    const controls = section?.querySelector(".certificate-carousel-controls");
    const previous = controls?.querySelector("[data-certificate-prev]");
    const next = controls?.querySelector("[data-certificate-next]");
    const count = controls?.querySelector(".certificate-carousel-count");
    let cards = Array.from(track?.querySelectorAll(".certificate-card") || []);


    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tolerance = 2;
    const format = value => String(value).padStart(2, "0");
    const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth);
    const cardPosition = card => card.getBoundingClientRect().left
        - cards[0].getBoundingClientRect().left;

    // Update the visible card range and disable arrows at each end.
    function updateControls() {
        const start = track.scrollLeft;
        const end = start + track.clientWidth;
        const visible = cards.map((card, index) => {
            const left = cardPosition(card);
            const right = left + card.getBoundingClientRect().width;
            const overlap = Math.min(right, end) - Math.max(left, start);
            return overlap >= card.getBoundingClientRect().width / 2 ? index + 1 : 0;
        }).filter(Boolean);

        if (visible.length) {
            const first = format(visible[0]);
            const last = format(visible[visible.length - 1]);
            const label = (first === last ? first : first + "–" + last)
                + " / " + format(cards.length);
            if (count.textContent !== label) count.textContent = label;
        }

        const hasOverflow = maxScroll() > tolerance;
        controls.hidden = !hasOverflow;
        previous.disabled = start <= tolerance;
        next.disabled = start >= maxScroll() - tolerance;
    }

    // Move to the previous or next card, without changing page scroll position.
    function move(direction) {
        const start = track.scrollLeft;
        const positions = cards.map(card => Math.min(cardPosition(card), maxScroll()));
        const targets = positions.filter(position => direction > 0
            ? position > start + tolerance
            : position < start - tolerance);
        const target = direction > 0 ? targets[0] : targets[targets.length - 1];

        if (target === undefined) return;
        track.scrollTo({
            left: target,
            behavior: reducedMotion.matches ? "instant" : "smooth"
        });
    }

    previous.addEventListener("click", () => move(-1));
    next.addEventListener("click", () => move(1));
    track.addEventListener("scroll", updateControls, { passive: true });

    // Recalculate when mobile orientation or screen width changes.
    if ("ResizeObserver" in window) {
        new ResizeObserver(updateControls).observe(track);
    } else {
        window.addEventListener("resize", updateControls, { passive: true });
    }

    track.classList.add("is-carousel-ready");
    updateControls();

    document.addEventListener(
    "portfolio:certificates-rendered",
    () => {
        cards = Array.from(
            track.querySelectorAll(".certificate-card")
        );

        track.scrollLeft = 0;

        count.textContent = "00 / 00";

        updateControls();
    }
);

})();
