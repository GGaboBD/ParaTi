(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Scroll Reveal (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     2. Interactive Birthday Candle & Warm Confetti Burst
     ------------------------------------------------------------------------ */
  const candleBtn = document.getElementById("candle-btn");
  const flameGroup = document.getElementById("flame-group");
  const candleGlow = document.getElementById("candle-glow");
  const smokeGroup = document.getElementById("smoke-group");
  const candleAction = document.getElementById("candle-action");
  const wishMessage = document.getElementById("wish-message");
  const confettiCanvas = document.getElementById("confetti-canvas");

  let isCandleLit = true;

  function launchWarmConfetti() {
    if (prefersReducedMotion || !confettiCanvas) return;
    const ctx = confettiCanvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    confettiCanvas.width = window.innerWidth * dpr;
    confettiCanvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ["#8C3B32", "#C99752", "#5C6B57", "#E6B89C", "#D4A373"];
    const rect = candleBtn.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + 36;

    const particles = Array.from({ length: 54 }, () => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 4 + Math.random() * 6.5;
      return {
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 4 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.18,
        alpha: 1,
      };
    });

    let frameId;
    function tick() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = false;

      for (const p of particles) {
        p.vy += 0.16; // gentle gravity
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;
        p.alpha -= 0.0085;

        if (p.alpha > 0.02 && p.y < window.innerHeight + 20) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
          ctx.restore();
        }
      }

      if (alive) {
        frameId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        cancelAnimationFrame(frameId);
      }
    }

    frameId = requestAnimationFrame(tick);
  }

  candleBtn.addEventListener("click", () => {
    isCandleLit = !isCandleLit;

    if (!isCandleLit) {
      flameGroup.classList.add("is-out");
      candleGlow.classList.add("is-out");
      smokeGroup.classList.remove("is-active");
      void smokeGroup.offsetWidth; // restart smoke animation
      smokeGroup.classList.add("is-active");
      candleAction.textContent = "Volver a encender la velita";
      candleBtn.setAttribute("aria-label", "Volver a encender la velita");
      wishMessage.classList.add("is-visible");
      launchWarmConfetti();
    } else {
      flameGroup.classList.remove("is-out");
      candleGlow.classList.remove("is-out");
      smokeGroup.classList.remove("is-active");
      candleAction.textContent = "Toca para soplar la velita";
      candleBtn.setAttribute("aria-label", "Soplar la velita de cumpleaños");
      wishMessage.classList.remove("is-visible");
    }
  });

  /* ------------------------------------------------------------------------
     3. Interactive Love Notes Deck
     ------------------------------------------------------------------------ */
  const notes = [
    "Por tu paciencia infinita y la forma tan bonita en que siempre encuentras una solución para todo.",
    "Por hacer que cada reunión, desayuno o salida sencilla se sienta como un momento especial.",
    "Por tu sonrisa cálida que ilumina la casa incluso en los días más ocupados.",
    "Por enseñarnos con el ejemplo a ser fuertes, amables y a cuidar siempre de los nuestros.",
    "Porque sin importar cuántos años pasen, seguirás siendo nuestra persona favorita."
  ];

  let noteIndex = 0;
  const noteCard = document.getElementById("note-card");
  const noteNumber = document.getElementById("note-number");
  const noteText = document.getElementById("note-text");

  noteCard.addEventListener("click", () => {
    noteIndex = (noteIndex + 1) % notes.length;
    noteCard.classList.add("is-switching");

    window.setTimeout(() => {
      noteNumber.textContent = `${String(noteIndex + 1).padStart(2, "0")} / ${String(notes.length).padStart(2, "0")}`;
      noteText.textContent = notes[noteIndex];
      noteCard.classList.remove("is-switching");
    }, prefersReducedMotion ? 0 : 160);
  });

  /* ------------------------------------------------------------------------
     4. Accessible Photo Lightbox
     ------------------------------------------------------------------------ */
  const photoCards = Array.from(document.querySelectorAll(".photo-card"));
  const lightbox = document.getElementById("lightbox");
  const lightboxBackdrop = document.getElementById("lightbox-backdrop");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTag = document.getElementById("lightbox-tag");
  const lightboxCaption = document.getElementById("lightbox-caption");

  const photos = photoCards.map((card) => {
    const img = card.querySelector("img");
    const tag = card.querySelector(".photo-tag");
    const caption = card.querySelector(".photo-caption");
    return {
      src: img.getAttribute("src"),
      alt: img.getAttribute("alt"),
      tag: tag ? tag.textContent : "",
      caption: caption ? caption.textContent : "",
      trigger: card.querySelector(".photo-trigger"),
    };
  });

  let activePhotoIndex = 0;
  let lastFocusedEl = null;

  function renderLightbox(index) {
    activePhotoIndex = (index + photos.length) % photos.length;
    const item = photos[activePhotoIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxTag.textContent = item.tag;
    lightboxCaption.textContent = item.caption;
  }

  function openLightbox(index) {
    lastFocusedEl = document.activeElement;
    renderLightbox(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      lightbox.classList.add("is-open");
      lightboxClose.focus();
    });
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
    window.setTimeout(() => {
      lightbox.hidden = true;
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    }, prefersReducedMotion ? 0 : 240);
  }

  photoCards.forEach((card, index) => {
    card.querySelector(".photo-trigger").addEventListener("click", () => {
      openLightbox(index);
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxBackdrop.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => renderLightbox(activePhotoIndex - 1));
  lightboxNext.addEventListener("click", () => renderLightbox(activePhotoIndex + 1));

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") renderLightbox(activePhotoIndex - 1);
    if (event.key === "ArrowRight") renderLightbox(activePhotoIndex + 1);
  });

  // Touch swipe support in lightbox for mobile phones
  let touchStartX = 0;
  lightbox.addEventListener(
    "touchstart",
    (event) => {
      if (event.touches.length === 1) {
        touchStartX = event.touches[0].clientX;
      }
    },
    { passive: true }
  );

  lightbox.addEventListener(
    "touchend",
    (event) => {
      if (lightbox.hidden || event.changedTouches.length !== 1) return;
      const deltaX = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 48) {
        renderLightbox(deltaX < 0 ? activePhotoIndex + 1 : activePhotoIndex - 1);
      }
    },
    { passive: true }
  );
})();
