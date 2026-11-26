// Official Amusic links supplied by the developer.
const AMUSIC_CONFIG = {
  downloads: { android: "https://github.com/shantiniketanrewasi2011-prog/Amusic.app/releases/download/First_release/Amusic.apk", windows: "", apple: "" },
  github: "https://github.com/shantiniketanrewasi2011-prog/Amusic.app",
  instagram: "", // Add the exact public profile URL when available.
  email: "ayushrajyou87@gmail.com"
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.getElementById("year").textContent = new Date().getFullYear();
const nav = document.getElementById("mainNav");
const menu = document.querySelector(".menu-toggle");
function closeMenu() {
  nav.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
}
menu.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", closeMenu));
document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });

const toast = document.getElementById("toast");
let toastTimer;
function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

// Five-second Android download countdown, shown in the top navigation and flash notice.
const androidUrl = AMUSIC_CONFIG.downloads.android;
const navDownload = document.getElementById("navDownloadCountdown");
const downloadFlash = document.getElementById("downloadFlash");
const downloadFlashText = document.getElementById("downloadFlashText");
const cancelAutoDownload = document.getElementById("cancelAutoDownload");
const androidButton = document.getElementById("androidDownload");
let countdownTimer = null;
let secondsLeft = 10;
let autoDownloadCancelled = false;
let downloadStarted = false;
function updateDownloadCountdown() {
  const message = "Amusic Android APK download begins in " + secondsLeft + " sec";
  if (navDownload) navDownload.innerHTML = message + " <span>↓</span>";
  if (downloadFlashText) downloadFlashText.textContent = message;
  if (androidButton) androidButton.textContent = "Download starts in " + secondsLeft + "…";
}
function startAndroidDownload(force = false) {
  if (!androidUrl || downloadStarted || (autoDownloadCancelled && !force)) return;
  downloadStarted = true;
  if (countdownTimer) clearInterval(countdownTimer);
  if (downloadFlash) downloadFlash.classList.remove("show");
  if (navDownload) navDownload.textContent = "Starting download…";
  if (androidButton) {
    androidButton.disabled = true;
    androidButton.textContent = "Starting download…";
  }
  window.location.assign(androidUrl);
}
function cancelAndroidAutoDownload() {
  if (downloadStarted || autoDownloadCancelled) return;
  autoDownloadCancelled = true;
  if (countdownTimer) clearInterval(countdownTimer);
  if (downloadFlash) downloadFlash.classList.remove("show");
  if (navDownload) navDownload.innerHTML = "Download APK <span>↓</span>";
  if (androidButton) androidButton.textContent = "Download APK ↓";
  notify("Automatic download cancelled. Tap Download APK whenever you're ready.");
}
if (androidUrl) {
  document.querySelectorAll("[data-download='android']").forEach(button => {
    button.removeAttribute("aria-disabled");
    button.addEventListener("click", event => {
      event.preventDefault();
      if (countdownTimer) clearInterval(countdownTimer);
      autoDownloadCancelled = true;
      if (downloadFlash) downloadFlash.classList.remove("show");
      startAndroidDownload(true);
    });
  });
  if (navDownload) navDownload.addEventListener("click", () => {
    startAndroidDownload(true);
  });
  if (cancelAutoDownload) cancelAutoDownload.addEventListener("click", cancelAndroidAutoDownload);
  updateDownloadCountdown();
  if (downloadFlash) downloadFlash.classList.add("show");
  countdownTimer = setInterval(() => {
    secondsLeft -= 1;
    if (secondsLeft > 0) updateDownloadCountdown();
    else startAndroidDownload();
  }, 1000);
} else {
  document.querySelectorAll("[data-download]").forEach(button => {
    button.addEventListener("click", () => notify("This download will open once the official release is verified."));
  });
}

// GitHub actions are derived from the repository URL, never guessed.
const repo = AMUSIC_CONFIG.github.replace(/\/$/, "");
const repoActions = {
  github: repo,
  issues: repo ? repo + "/issues" : "",
  contribute: repo ? repo + "/pulls" : ""
};
document.querySelectorAll("[data-link]").forEach(button => {
  const key = button.dataset.link;
  const url = key === "instagram" ? AMUSIC_CONFIG.instagram : key === "email" ? (AMUSIC_CONFIG.email ? "mailto:" + AMUSIC_CONFIG.email : "") : repoActions[key] || "";
  if (url) {
    button.removeAttribute("aria-disabled");
    button.addEventListener("click", () => window.open(url, "_blank", "noopener,noreferrer"));
  } else {
    button.addEventListener("click", () => notify("This link will be activated when the official URL is added."));
  }
});

// Responsive screenshot carousel; advances left-to-right content (slides move right-to-left).
const viewport = document.querySelector(".shot-viewport");
const track = document.getElementById("shotTrack");
let cards = [...track.querySelectorAll(".shot-card")];
const dotsWrap = document.getElementById("shotDots");
let shotIndex = 0, shotTimer;
function visibleCards() {
  // Show multiple individual iPhone mockups on wide screens, one on phones.
  const cardWidth = 250;
  const gap = 22;
  return Math.max(1, Math.floor((viewport.clientWidth + gap) / (cardWidth + gap)));
}
function maxShotIndex() { return Math.max(0, cards.length - visibleCards()); }
function buildDots() {
  dotsWrap.innerHTML = "";
  for (let i = 0; i <= maxShotIndex(); i++) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", "Show screenshot group " + (i + 1));
    dot.addEventListener("click", () => { goToShot(i); restartShots(); });
    dotsWrap.appendChild(dot);
  }
  updateDots();
}
function updateDots() {
  [...dotsWrap.children].forEach((dot, i) => dot.classList.toggle("active", i === shotIndex));
}
function goToShot(index) {
  shotIndex = Math.max(0, Math.min(index, maxShotIndex()));
  const first = cards[0];
  const step = first.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).gap) || 22);
  track.style.transform = "translateX(-" + (shotIndex * step) + "px)";
  updateDots();
}
function stopShots() { clearInterval(shotTimer); }
function restartShots() {
  stopShots();
  if (prefersReducedMotion || document.hidden) return;
  shotTimer = setInterval(() => goToShot(shotIndex >= maxShotIndex() ? 0 : shotIndex + 1), 1500);
}
document.getElementById("shotPrev").addEventListener("click", () => { goToShot(shotIndex - 1); restartShots(); });
document.getElementById("shotNext").addEventListener("click", () => { goToShot(shotIndex + 1); restartShots(); });
viewport.addEventListener("mouseenter", stopShots);
viewport.addEventListener("mouseleave", restartShots);
viewport.addEventListener("focusin", stopShots);
viewport.addEventListener("focusout", restartShots);
document.addEventListener("visibilitychange", () => { document.hidden ? stopShots() : restartShots(); });

// Swipe support for touch screens.
let touchX = null;
viewport.addEventListener("touchstart", event => { touchX = event.touches[0].clientX; stopShots(); }, { passive: true });
viewport.addEventListener("touchend", event => {
  if (touchX === null) return;
  const dx = event.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 40) goToShot(shotIndex + (dx < 0 ? 1 : -1));
  touchX = null;
  restartShots();
}, { passive: true });

window.addEventListener("resize", () => { buildDots(); goToShot(shotIndex); });

// Wait for gallery images, retain portrait screenshots only, then initialise the carousel.
async function preparePortraitGallery() {
  const allImages = [...track.querySelectorAll(".shot-card img")];
  await Promise.all(allImages.map(async img => {
    try {
      if (img.decode) await img.decode();
      else if (!img.complete) await new Promise(resolve => {
        img.addEventListener("load", resolve, { once: true });
        img.addEventListener("error", resolve, { once: true });
      });
    } catch (_) {}
    img.classList.add("is-loaded");
  }));
  track.querySelectorAll(".shot-card").forEach(card => {
    const img = card.querySelector("img");
    if (!img.naturalWidth || !img.naturalHeight || img.naturalHeight <= img.naturalWidth) card.remove();
  });
  cards = [...track.querySelectorAll(".shot-card")];
  cards.forEach((card, index) => {
    const number = String(index + 1).padStart(2, "0");
    const label = card.querySelector(".shot-caption > span");
    if (label) label.textContent = "SCREEN " + number;
    const img = card.querySelector("img");
    if (img) img.alt = "Amusic portrait app screenshot " + number;
  });
  buildDots();
  goToShot(0);
  restartShots();

  const dialog = document.getElementById("shotDialog");
  const dialogPreview = document.getElementById("dialogPreview");
  const dialogCaption = document.getElementById("dialogCaption");
  cards.forEach(card => {
    const frame = card.querySelector(".shot-frame");
    frame.setAttribute("aria-label", "Enlarge " + card.dataset.shot + " preview");
    frame.addEventListener("click", () => {
      dialogPreview.innerHTML = "";
      const source = frame.querySelector("img");
      const image = document.createElement("img");
      image.src = source.currentSrc || source.src;
      image.alt = source.alt;
      image.decoding = "async";
      dialogPreview.appendChild(image);
      dialogCaption.textContent = card.dataset.shot + " — tap outside or close to return.";
      dialog.showModal();
    });
  });
}
preparePortraitGallery();
const dialog = document.getElementById("shotDialog");
dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });

// Accessible FAQ accordion.
document.querySelectorAll(".faq-item button").forEach(button => {
  button.addEventListener("click", () => {
    const item = button.closest(".faq-item");
    const open = item.classList.toggle("open");
    button.setAttribute("aria-expanded", String(open));
  });
});

// Lightweight scroll reveal, disabled gracefully when reduced motion is preferred.
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  }), { threshold: 0.12 });
  revealItems.forEach(item => observer.observe(item));
} else {
  revealItems.forEach(item => item.classList.add("visible"));
}