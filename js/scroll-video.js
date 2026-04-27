const body = document.body;
const letterIntro = document.getElementById("letter-intro");
const letterOpenButton = document.getElementById("letter-open-button");
const heroStage = document.getElementById("hero-stage");
const heroVideo = document.getElementById("hero-video");
const heroNote = document.getElementById("hero-note");
const heroProgressBar = document.getElementById("hero-progress-bar");
const countdownNodes = {
  days: document.querySelector('[data-unit="days"]'),
  hours: document.querySelector('[data-unit="hours"]'),
  minutes: document.querySelector('[data-unit="minutes"]'),
  seconds: document.querySelector('[data-unit="seconds"]')
};
const weddingDate = new Date("2026-09-13T17:30:00-03:00");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const coarsePointer = window.matchMedia("(pointer: coarse)");
const compactScreen = window.matchMedia("(max-width: 820px)");
const isiOS = /iPad|iPhone|iPod/.test(window.navigator.userAgent);

let rafId = 0;
let targetTime = 0;
let videoDuration = 0;
let isDesktopScrollMode = false;
let isFallbackScrollMode = false;
let fallbackMessage = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";
let introStartTimer = 0;
let introBahiaTimer = 0;
let introHeroTimer = 0;
let introFinishTimer = 0;
let introStarted = false;
let introCompleted = false;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function setHeroProgress(progress) {
  const normalized = clamp(progress, 0, 1);
  body.style.setProperty("--hero-progress", normalized.toFixed(4));
  heroProgressBar.style.width = `${normalized * 100}%`;
}

function finishLetterIntro() {
  if (!letterIntro || introCompleted) {
    return;
  }

  introCompleted = true;
  body.classList.remove("is-intro-active", "is-letter-opening", "is-bahia-revealed", "is-hero-transitioning");
  body.classList.add("is-letter-complete");
  letterIntro.setAttribute("aria-hidden", "true");

  introFinishTimer = window.setTimeout(() => {
    letterIntro.hidden = true;
  }, 900);
}

function startLetterIntro() {
  if (!letterIntro || introStarted) {
    return;
  }

  if (introStartTimer) {
    window.clearTimeout(introStartTimer);
  }

  if (introBahiaTimer) {
    window.clearTimeout(introBahiaTimer);
  }

  if (introHeroTimer) {
    window.clearTimeout(introHeroTimer);
  }

  introStarted = true;
  body.classList.add("is-intro-active", "is-letter-opening");

  if (letterOpenButton) {
    letterOpenButton.disabled = true;
  }

  if (prefersReducedMotion.matches) {
    introFinishTimer = window.setTimeout(finishLetterIntro, 520);
    return;
  }

  const compactIntro = compactScreen.matches || coarsePointer.matches || isiOS;
  const bahiaDelay = compactIntro ? 620 : 940;
  const heroDelay = compactIntro ? 2260 : 3480;
  const finishDelay = compactIntro ? 3200 : 4800;

  introBahiaTimer = window.setTimeout(() => {
    body.classList.add("is-bahia-revealed");
  }, bahiaDelay);

  introHeroTimer = window.setTimeout(() => {
    body.classList.add("is-hero-transitioning");
  }, heroDelay);

  introFinishTimer = window.setTimeout(finishLetterIntro, finishDelay);
}

function setupLetterIntro() {
  if (!letterIntro) {
    return;
  }

  body.classList.add("has-letter-intro");
  body.classList.add("is-intro-active");
  letterIntro.hidden = false;

  if (letterOpenButton) {
    letterOpenButton.addEventListener("click", startLetterIntro);
  }

  introStartTimer = window.setTimeout(startLetterIntro, 450);
}

function useVideoFallback(message) {
  const canUseScrollFallback = !prefersReducedMotion.matches && !coarsePointer.matches && !compactScreen.matches && !isiOS;

  fallbackMessage = message;
  isDesktopScrollMode = false;
  isFallbackScrollMode = canUseScrollFallback;
  body.classList.add("is-video-fallback");
  body.classList.toggle("is-mobile-hero", !canUseScrollFallback);
  heroStage.style.height = canUseScrollFallback ? "260vh" : "auto";
  heroNote.textContent = message;
  setHeroProgress(0);
  updateScrollVideo();
}

function enableMobileHero() {
  isFallbackScrollMode = false;
  body.classList.add("is-mobile-hero");
  body.classList.remove("is-locking-scroll");
  heroStage.style.height = "auto";
  heroNote.textContent = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";

  if (heroVideo) {
    heroVideo.loop = true;
    heroVideo.muted = true;
    heroVideo.play().catch(() => {
      useVideoFallback("Lorem ipsum dolor sit amet, consectetur adipiscing elit.");
    });
  }
}

function applyVideoTime() {
  rafId = 0;

  if (!heroVideo || !videoDuration) {
    return;
  }

  const nextTime = clamp(targetTime, 0, videoDuration);

  if (Math.abs(heroVideo.currentTime - nextTime) > 0.025) {
    heroVideo.currentTime = nextTime;
  }
}

function updateScrollVideo() {
  if ((!isDesktopScrollMode && !isFallbackScrollMode) || !heroStage) {
    return;
  }

  const stageTop = heroStage.offsetTop;
  const maxScroll = Math.max(heroStage.offsetHeight - window.innerHeight, 1);
  const rawProgress = (window.scrollY - stageTop) / maxScroll;
  const progress = clamp(rawProgress, 0, 1);

  setHeroProgress(progress);
  heroNote.textContent = progress >= 0.995
    ? "Agora continue rolando para ver os detalhes do casamento em Salvador."
    : isDesktopScrollMode
      ? "Role para conduzir o filme do nosso dia em Salvador."
      : fallbackMessage;

  if (!isDesktopScrollMode || !videoDuration || !heroVideo) {
    return;
  }

  targetTime = progress * videoDuration;

  if (!rafId) {
    rafId = window.requestAnimationFrame(applyVideoTime);
  }
}

function refreshHeroHeight() {
  if (!heroStage) {
    return;
  }

  if (isFallbackScrollMode) {
    heroStage.style.height = "260vh";
    return;
  }

  if (!isDesktopScrollMode || !videoDuration) {
    heroStage.style.height = compactScreen.matches ? "auto" : "100vh";
    return;
  }

  const scrollDistance = Math.max(window.innerHeight * 4.2, Math.round(videoDuration * 950));
  heroStage.style.height = `${window.innerHeight + scrollDistance}px`;
}

function activateDesktopScrollVideo() {
  if (!heroVideo || !heroStage) {
    return;
  }

  isFallbackScrollMode = false;
  body.classList.remove("is-mobile-hero");
  body.classList.remove("is-video-fallback");
  body.classList.add("is-locking-scroll");
  isDesktopScrollMode = true;
  heroVideo.pause();
  refreshHeroHeight();
  updateScrollVideo();
}

function decideHeroMode() {
  const shouldFallbackToMobile = prefersReducedMotion.matches || coarsePointer.matches || compactScreen.matches || isiOS;

  if (shouldFallbackToMobile) {
    isDesktopScrollMode = false;
    enableMobileHero();
    return;
  }

  if (heroVideo && videoDuration) {
    activateDesktopScrollVideo();
  }
}

function setupVideo() {
  if (!heroVideo) {
    return;
  }

  heroVideo.pause();

  const metadataHandler = () => {
    videoDuration = Number.isFinite(heroVideo.duration) ? heroVideo.duration : 0;

    if (!videoDuration) {
      useVideoFallback("Lorem ipsum dolor sit amet, consectetur adipiscing elit.");
      return;
    }

    decideHeroMode();
  };

  heroVideo.addEventListener("loadedmetadata", metadataHandler, { once: true });
  heroVideo.addEventListener("error", () => {
    useVideoFallback("Lorem ipsum dolor sit amet, consectetur adipiscing elit.");
  });

  if (heroVideo.readyState >= 1) {
    metadataHandler();
  }
}

function setupCountdown() {
  const tick = () => {
    const difference = weddingDate.getTime() - Date.now();

    if (difference <= 0) {
      countdownNodes.days.textContent = "00";
      countdownNodes.hours.textContent = "00";
      countdownNodes.minutes.textContent = "00";
      countdownNodes.seconds.textContent = "00";
      return;
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((difference / (1000 * 60)) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    countdownNodes.days.textContent = String(days).padStart(2, "0");
    countdownNodes.hours.textContent = String(hours).padStart(2, "0");
    countdownNodes.minutes.textContent = String(minutes).padStart(2, "0");
    countdownNodes.seconds.textContent = String(seconds).padStart(2, "0");
  };

  tick();
  window.setInterval(tick, 1000);
}

function setupGallery() {
  const galleryItems = document.querySelectorAll(".gallery-item");
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  if (!lightbox || !lightboxImage || !lightboxCaption || !lightboxClose) {
    return;
  }

  const closeLightbox = () => {
    lightbox.hidden = true;
    body.style.overflow = "";
  };

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => {
      lightboxImage.src = item.dataset.image || "";
      lightboxImage.alt = item.querySelector("img")?.alt || "Lorem ipsum dolor sit amet";
      lightboxCaption.textContent = item.dataset.caption || "";
      lightbox.hidden = false;
      body.style.overflow = "hidden";
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !lightbox.hidden) {
      closeLightbox();
    }
  });
}

function setupForm() {
  const form = document.getElementById("rsvp-form");
  const feedback = document.getElementById("form-feedback");

  if (!form || !feedback) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const guestName = formData.get("name");
    feedback.textContent = `${guestName}, lorem ipsum dolor sit amet, consectetur adipiscing elit.`;
    form.reset();
  });
}

function setupScrollReveals() {
  const revealTargets = document.querySelectorAll(
    ".section-heading, .story-layout, .gallery-grid, .details-layout, .countdown-grid, .rsvp-layout, .gift-links, .site-footer"
  );

  if (!revealTargets.length) {
    return;
  }

  revealTargets.forEach((target, index) => {
    target.classList.add("reveal-in");
    target.style.transitionDelay = `${(index % 4) * 90}ms`;
  });

  if (prefersReducedMotion.matches || typeof window.IntersectionObserver !== "function") {
    revealTargets.forEach((target) => target.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.16,
      rootMargin: "0px 0px -10% 0px"
    }
  );

  revealTargets.forEach((target) => observer.observe(target));
}

setupVideo();
setupLetterIntro();
setupCountdown();
setupGallery();
setupForm();
setupScrollReveals();

window.addEventListener("scroll", updateScrollVideo, { passive: true });
window.addEventListener("resize", () => {
  decideHeroMode();
  refreshHeroHeight();
  updateScrollVideo();
});

[prefersReducedMotion, coarsePointer, compactScreen].forEach((mediaQuery) => {
  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", () => {
      decideHeroMode();
      refreshHeroHeight();
      updateScrollVideo();
    });
  }
});
