// Configure only verified release and profile URLs here.
const AMUSIC_CONFIG = {
  downloads: { android: "", windows: "", apple: "" },
  github: "",       // e.g. https://github.com/owner/repository
  instagram: "",    // developer's public Instagram profile
  email: ""
};

document.getElementById("year").textContent = new Date().getFullYear();
const nav = document.getElementById("mainNav");
const menu = document.querySelector(".menu-toggle");
menu.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  nav.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
}));

const toast = document.getElementById("toast");
let toastTimer;
function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

// Verified download links only: missing links remain disabled.
document.querySelectorAll("[data-download]").forEach(button => {
  const key = button.dataset.download;
  const url = AMUSIC_CONFIG.downloads[key];
  if (url) {
    button.disabled = false;
    button.textContent = "Download " + (key === "windows" ? "PC Version" : key === "android" ? "Android APK" : "Apple Version") + " ↓";
    button.addEventListener("click", () => window.open(url, "_blank", "noopener,noreferrer"));
  }
});

// GitHub actions are derived from the repository URL, never guessed.
const repo = AMUSIC_CONFIG.github.replace(/\/$/, "");
const repoActions = {
  github: repo,
  issues: repo ? repo + "/issues" : "",
  contribute: repo ? repo + "/blob/main/CONTRIBUTING.md" : ""
};
document.querySelectorAll("[data-link]").forEach(button => {
  const key = button.dataset.link;
  const url = key === "instagram" ? AMUSIC_CONFIG.instagram : key === "email" ? (AMUSIC_CONFIG.email ? "mailto:" + AMUSIC_CONFIG.email : "") : repoActions[key] || "";
  if (url) {
    button.disabled = false;
    button.addEventListener("click", () => window.open(url, "_blank", "noopener,noreferrer"));
  } else {
    button.addEventListener("click", () => notify("This link will be activated when the official URL is added."));
  }
});

// Responsive screenshot carousel; advances left-to-right content (slides move right-to-left).
const viewport = document.querySelector(".shot-viewport");
const track = document.getElementById("shotTrack");
const cards = [...track.querySelectorAll(".shot-card")];
const dotsWrap = document.getElementById("shotDots");
let shotIndex = 0, shotTimer;
function visibleCards() {
  if (!cards.length) return 1;
  return Math.max(1, Math.floor((viewport.clientWidth + 18) / (cards[0].getBoundingClientRect().width + 18)));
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
  const step = first.getBoundingClientRect().width + 18;
  track.style.transform = "translateX(-" + (shotIndex * step) + "px)";
  updateDots();
}
function restartShots() {
  clearInterval(shotTimer);
  shotTimer = setInterval(() => goToShot(shotIndex >= maxShotIndex() ? 0 : shotIndex + 1), 4300);
}
document.getElementById("shotPrev").addEventListener("click", () => { goToShot(shotIndex - 1); restartShots(); });
document.getElementById("shotNext").addEventListener("click", () => { goToShot(shotIndex + 1); restartShots(); });
viewport.addEventListener("mouseenter", () => clearInterval(shotTimer));
viewport.addEventListener("mouseleave", restartShots);
window.addEventListener("resize", () => { buildDots(); goToShot(shotIndex); });
buildDots(); goToShot(0); restartShots();

// Screenshot preview dialog enlarges the clearly marked placeholder until real captures are supplied.
const dialog = document.getElementById("shotDialog");
const dialogPreview = document.getElementById("dialogPreview");
const dialogCaption = document.getElementById("dialogCaption");
cards.forEach(card => {
  card.querySelector(".shot-frame").addEventListener("click", () => {
    dialogPreview.innerHTML = "";
    const clone = card.querySelector(".shot-frame").cloneNode(true);
    clone.removeAttribute("type");
    clone.style.cursor = "default";
    dialogPreview.appendChild(clone);
    dialogCaption.textContent = card.dataset.shot + " — illustrative placeholder, not a real Amusic screenshot.";
    dialog.showModal();
  });
});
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
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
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