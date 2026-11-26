const AMUSIC_LINKS = { pc: "", android: "", apple: "", github: "", instagram: "" };
document.getElementById("year").textContent = new Date().getFullYear();
const nav = document.querySelector(".topbar nav");
document.querySelector(".menu-toggle").addEventListener("click", () => nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
const track = document.getElementById("previewTrack"), dots = [...document.querySelectorAll("#slideDots button")];
let slide = 0, timer;
function show(n) { slide = (n + dots.length) % dots.length; track.style.transform = "translateX(-" + slide * 100 + "%)"; dots.forEach((d,i) => d.classList.toggle("active", i === slide)); }
function restart() { clearInterval(timer); timer = setInterval(() => show(slide + 1), 5200); }
document.getElementById("prevSlide").addEventListener("click", () => { show(slide - 1); restart(); });
document.getElementById("nextSlide").addEventListener("click", () => { show(slide + 1); restart(); });
dots.forEach((d,i) => d.addEventListener("click", () => { show(i); restart(); })); restart();
const toast = document.getElementById("toast"); let toastTimer;
function notify(msg) { toast.textContent = msg; toast.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 3200); }
const status = document.getElementById("downloadStatus");
document.querySelectorAll(".download-option").forEach(a => a.addEventListener("click", e => { const key = a.dataset.platform, url = AMUSIC_LINKS[key]; if (!url) { e.preventDefault(); status.textContent = key + " download link is not connected yet."; notify("Add the " + key + " download URL in app.js."); } else { a.href = url; a.target = "_blank"; a.rel = "noopener"; } }));
function external(id,key,label) { const a = document.getElementById(id); if (AMUSIC_LINKS[key]) { a.href = AMUSIC_LINKS[key]; a.target = "_blank"; a.rel = "noopener noreferrer"; } else a.addEventListener("click",e => { e.preventDefault(); notify("Add your " + label + " URL in app.js."); }); }
external("githubLink","github","GitHub repository"); external("instagramLink","instagram","Instagram profile");
const observer = new IntersectionObserver(entries => entries.forEach(e => { if(e.isIntersecting) { e.target.classList.add("visible"); observer.unobserve(e.target); } }), {threshold:.12});
document.querySelectorAll(".feature-card,.section-heading,.download-panel,.contact-section").forEach(el => { el.classList.add("reveal"); observer.observe(el); });