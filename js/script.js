function setupDragCarousel(carousel, track, speed) {
    if (!carousel || !track) return;

    const firstCard = track.firstElementChild;
    const firstCopy = track.querySelector('[aria-hidden="true"]');
    if (!firstCard || !firstCopy) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let setWidth = 0;
    let position = 0;
    let frame = null;
    let previousTime = null;
    let inView = false;
    let hovered = false;
    let pointerId = null;
    let startX = 0;
    let dragStart = 0;
    let dragging = false;

    function moveTo(value) {
        if (setWidth <= 0) return;
        position = ((value % setWidth) + setWidth) % setWidth;
        track.style.transform = `translateX(${-position}px)`;
    }

    function tick(now) {
        if (previousTime !== null) {
            const elapsed = Math.min(now - previousTime, 50);
            moveTo(position + speed * elapsed / 1000);
        }
        previousTime = now;
        frame = requestAnimationFrame(tick);
    }

    function updateAnimation() {
        const visible = inView && !document.hidden;
        const autoplay = visible && setWidth > 0 && !reducedMotion.matches &&
            !hovered && pointerId === null && !carousel.matches(":focus-within");
        track.classList.toggle("is-moving", autoplay || (visible && dragging));

        if (autoplay && frame === null) {
            frame = requestAnimationFrame(tick);
        } else if (!autoplay && frame !== null) {
            cancelAnimationFrame(frame);
            frame = null;
            previousTime = null;
        }
    }

    carousel.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || !event.isPrimary || pointerId !== null) return;
        pointerId = event.pointerId;
        startX = event.clientX;
        dragStart = position;
        carousel.setPointerCapture(pointerId);
        updateAnimation();
    });

    carousel.addEventListener("pointermove", (event) => {
        if (event.pointerId !== pointerId) return;
        const delta = startX - event.clientX;
        if (!dragging) {
            if (Math.abs(delta) < 6) return;
            dragging = true;
            updateAnimation();
        }
        moveTo(dragStart + delta);
    });

    function releasePointer(event) {
        if (event.pointerId !== pointerId) return;
        pointerId = null;
        dragging = false;
        updateAnimation();
    }

    carousel.addEventListener("pointerup", releasePointer);
    carousel.addEventListener("pointercancel", releasePointer);
    carousel.addEventListener("lostpointercapture", releasePointer);

    carousel.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "mouse") return;
        hovered = true;
        updateAnimation();
    });
    carousel.addEventListener("pointerleave", (event) => {
        if (event.pointerType !== "mouse") return;
        hovered = false;
        updateAnimation();
    });

    carousel.addEventListener("focus", updateAnimation);
    carousel.addEventListener("blur", updateAnimation);
    carousel.addEventListener("keydown", (event) => {
        const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!direction) return;
        event.preventDefault();
        const nextOffset = firstCard.nextElementSibling.offsetLeft - firstCard.offsetLeft;
        moveTo(position + nextOffset * direction);
    });

    const visibilityObserver = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        updateAnimation();
    });
    visibilityObserver.observe(carousel);

    const sizeObserver = new ResizeObserver(() => {
        setWidth = firstCopy.offsetLeft - firstCard.offsetLeft;
        moveTo(position);
        updateAnimation();
    });
    sizeObserver.observe(track);

    document.addEventListener("visibilitychange", updateAnimation);
    reducedMotion.addEventListener("change", updateAnimation);
}

document.addEventListener("DOMContentLoaded", () => {
    setupDragCarousel(
        document.querySelector(".hero__carousel"),
        document.querySelector(".hero__track"),
        90,
    );
    setupDragCarousel(
        document.querySelector(".testimonials__carousel"),
        document.querySelector(".testimonials__track"),
        54,
    );
});

    document.addEventListener("DOMContentLoaded", () => {
    const cards = document.querySelectorAll(".social-proof .stat-card");
    if (!cards.length) return;

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
    ).matches;

    function formatNumber(value, format) {
        const rounded = Math.round(value);
        if (format === "comma") {
        return rounded.toLocaleString("en-US");
        }
        return rounded.toString();
    }

    function animateCount(el) {
        const target = parseFloat(el.dataset.target);
        const suffix = el.dataset.suffix || "";
        const format = el.dataset.format || "";

        if (prefersReducedMotion) {
        el.textContent = formatNumber(target, format) + suffix;
        return;
        }

        const duration = 1800;
        const startTime = performance.now();

        function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;
        el.textContent = formatNumber(current, format) + suffix;
        if (progress < 1) {
            requestAnimationFrame(step);
        }
        }

        requestAnimationFrame(step);
    }

    const observer = new IntersectionObserver(
        (entries, obs) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
            const card = entry.target;
            card.classList.add("is-visible");

            const numberEl = card.querySelector(".stat-card__number");
            if (numberEl) animateCount(numberEl);

            obs.unobserve(card); 
            }
        });
        },
        { threshold: 0.4 }, 
    );

    cards.forEach((card) => observer.observe(card));
    });



        document.addEventListener("DOMContentLoaded", () => {
        const stepCards = document.querySelectorAll(".step-card");
        if (!stepCards.length) return;

        const observer = new IntersectionObserver(
            (entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                obs.unobserve(entry.target);
                }
            });
            },
            { threshold: 0.3 },
        );

        stepCards.forEach((card) => observer.observe(card));
        });



    document.addEventListener("DOMContentLoaded", () => {
    const faqItems = document.querySelectorAll(".faq__item");
    if (!faqItems.length) return;

    function closeItem(item) {
        const button = item.querySelector(".faq__question");
        const wrapper = item.querySelector(".faq__answer-wrapper");
        button.setAttribute("aria-expanded", "false");
        wrapper.classList.remove("is-open");
        wrapper.style.maxHeight = "0px";
    }

    function openItem(item) {
        const button = item.querySelector(".faq__question");
        const wrapper = item.querySelector(".faq__answer-wrapper");
        button.setAttribute("aria-expanded", "true");
        wrapper.classList.add("is-open");
        wrapper.style.maxHeight = wrapper.scrollHeight + "px";
    }

    faqItems.forEach((item) => {
        const button = item.querySelector(".faq__question");

        button.addEventListener("click", () => {
        const isOpen = button.getAttribute("aria-expanded") === "true";

        // cierra todas (solo una abierta a la vez)
        faqItems.forEach((otherItem) => closeItem(otherItem));

        if (!isOpen) {
            openItem(item);
        }
        });
    });

    window.addEventListener("resize", () => {
        faqItems.forEach((item) => {
        const wrapper = item.querySelector(".faq__answer-wrapper");
        if (wrapper.classList.contains("is-open")) {
            wrapper.style.maxHeight = wrapper.scrollHeight + "px";
        }
        });
    });
    });



        document.addEventListener("DOMContentLoaded", () => {
        const priceEl = document.querySelector(".offer-card__price-amount");
        const priceWrapper = document.querySelector(".offer-card__price");
        if (!priceEl || !priceWrapper) return;

        const prefersReducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;
        const start = parseFloat(priceEl.dataset.start);
        const end = parseFloat(priceEl.dataset.end);
        let hasAnimated = false;

        function setValue(value) {
            priceEl.textContent = "$" + value.toFixed(2);
        }

    function runCountdown() {
    const duration = 4000;
    const startTime = performance.now();

    function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = start - (start - end) * eased;
        setValue(current);
        if (progress < 1) {
        requestAnimationFrame(step);
        } else {
        setValue(end);
        priceWrapper.classList.add("is-urgent"); 
        }
    }

    requestAnimationFrame(step);
    }
        function trigger() {
            if (hasAnimated) return;
            hasAnimated = true;

            if (prefersReducedMotion) {
            setValue(end);
            return;
            }

            priceEl.classList.add("is-shaking");
            setTimeout(() => {
            priceEl.classList.remove("is-shaking");
            runCountdown();
            }, 1000); 
        }

        const observer = new IntersectionObserver(
            (entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                trigger();
                obs.unobserve(entry.target);
                }
            });
            },
            { threshold: 0.4 },
        );

        observer.observe(priceWrapper);
        });


    document.addEventListener("DOMContentLoaded", () => {
    const revealCards = document.querySelectorAll(
    ".compare-card, .fit-card, .path-card",
    );
    if (!revealCards.length) return;

    const observer = new IntersectionObserver(
        (entries, obs) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
            }
        });
        },
        { threshold: 0.3 },
    );

    revealCards.forEach((card) => observer.observe(card));
    });