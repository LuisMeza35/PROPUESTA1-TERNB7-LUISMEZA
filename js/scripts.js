const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector(".mobile-menu");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
        const isOpen = mobileMenu.classList.toggle("is-open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mobileMenu.addEventListener("click", (event) => {
        if (event.target.tagName === "A") {
            mobileMenu.classList.remove("is-open");
            menuToggle.setAttribute("aria-expanded", "false");
        }
    });
}

const header = document.querySelector(".site-header, #mainNav");
const revealItems = document.querySelectorAll(
    ".section-heading, .feature-card, .color-comparison, .editorial-copy, .benefit-item, .timeline-step, .editorial-item, .implementation-card, .quote-card, .review-form, #frase h2, #features .text-center"
);
const parallaxItems = document.querySelectorAll(
    ".product-image, .bike-stage img, .editorial-image img, .card-image, .masthead img, #features img"
);
const timeline = document.querySelector(".timeline");
const timelineSteps = document.querySelectorAll(".timeline-step");
const colorComparison = document.querySelector(".color-comparison");
const colorBike = document.querySelector("#color-bike");
const swatches = document.querySelectorAll(".swatch");
const editorialCarousel = document.querySelector(".editorial-grid");
const carouselButtons = document.querySelectorAll(".carousel-arrow");

revealItems.forEach((item) => item.classList.add("reveal"));

if (reduceMotion) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    timelineSteps.forEach((step) => step.classList.add("is-active"));
} else {
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    revealObserver.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.16,
            rootMargin: "0px 0px -8% 0px",
        }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
}

function updateHeaderState() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
}

function updateParallax() {
    if (reduceMotion) return;

    const viewportCenter = window.innerHeight / 2;

    parallaxItems.forEach((item) => {
        const rect = item.getBoundingClientRect();
        const itemCenter = rect.top + rect.height / 2;
        const offset = Math.max(-18, Math.min(18, (viewportCenter - itemCenter) * 0.035));
        item.style.setProperty("--parallax-y", `${offset.toFixed(2)}px`);
    });
}

function updateTimeline() {
    if (!timeline) return;

    const rect = timeline.getBoundingClientRect();
    const total = rect.height + window.innerHeight;
    const visible = window.innerHeight - rect.top;
    const progress = Math.max(0, Math.min(1, visible / total));

    timeline.style.setProperty("--timeline-progress", progress.toFixed(3));

    timelineSteps.forEach((step, index) => {
        const threshold = (index + 1) / timelineSteps.length;
        step.classList.toggle("is-active", progress >= threshold - 0.18);
    });
}

let ticking = false;

function onScroll() {
    if (ticking) return;

    window.requestAnimationFrame(() => {
        updateHeaderState();
        updateParallax();
        updateTimeline();
        ticking = false;
    });

    ticking = true;
}

swatches.forEach((swatch) => {
    swatch.addEventListener("click", () => {
        swatches.forEach((item) => item.classList.remove("active"));
        swatch.classList.add("active");

        if (colorBike && swatch.dataset.image) {
            colorBike.src = swatch.dataset.image;
            colorBike.alt = swatch.dataset.label || colorBike.alt;
        }

        if (colorComparison && swatch.dataset.color) {
            colorComparison.style.setProperty("--active-color", swatch.dataset.color);
        }

        if (!colorComparison || reduceMotion) return;

        colorComparison.classList.add("is-changing");
        window.setTimeout(() => {
            colorComparison.classList.remove("is-changing");
        }, 600);
    });
});

carouselButtons.forEach((button) => {
    button.addEventListener("click", () => {
        if (!editorialCarousel) return;

        const direction = Number(button.dataset.carouselDir || 1);
        const card = editorialCarousel.querySelector(".editorial-item");
        const distance = card ? card.getBoundingClientRect().width + 24 : 420;

        editorialCarousel.scrollBy({
            left: direction * distance,
            behavior: reduceMotion ? "auto" : "smooth",
        });
    });
});

updateHeaderState();
updateParallax();
updateTimeline();
if (colorComparison) {
    const activeSwatch = document.querySelector(".swatch.active");
    if (activeSwatch?.dataset.color) {
        colorComparison.style.setProperty("--active-color", activeSwatch.dataset.color);
    }
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
