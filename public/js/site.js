/* ONECLICK portfolio: real profiles from /api/businesses, enquiry number from /api/site */
const G = window.ReviewGen;
const CONFIG = { whatsappNumber: "" };
let businesses = [];
let activeCategory = "All";
const SAMPLE = [{ slug: "", sample: true, name: "The Daily Grind Cafe", category: "restaurant", city: "Himatnagar, Gujarat",
  description: "A neighbourhood coffee spot for slow mornings, fresh bakes and good conversations.", featured: true }];

const grid = document.getElementById("business-grid");
const search = document.getElementById("search");
const noResults = document.getElementById("no-results");
const catLabel = c => (G.CATS[c] || G.CATS.generic).short;
const catStyle = c => (G.CATS[c] || G.CATS.generic).style;
const initials = n => String(n || "").split(/\s+/).filter(w => /^[a-z0-9]/i.test(w) && !/^the$/i.test(w)).map(w => w[0]).join("").slice(0, 2).toUpperCase() || "1C";
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function loadBusinesses() {
  try {
    const r = await fetch("/api/businesses");
    businesses = (await r.json()).businesses || [];
  } catch (e) { businesses = []; }
  if (!businesses.length) businesses = SAMPLE;
  buildFilters();
  renderBusinesses();
  const live = businesses.filter(b => !b.sample).length;
  document.getElementById("work-count").textContent = live ? `${String(live).padStart(2, "0")} LIVE PROFILE${live > 1 ? "S" : ""}` : "SAMPLE PROFILE · YOURS COULD BE HERE";
}
async function loadSite() {
  try { const s = await (await fetch("/api/site")).json(); CONFIG.whatsappNumber = s.whatsappNumber || ""; } catch (e) {}
}

function buildFilters() {
  const box = document.getElementById("filters");
  [...new Set(businesses.map(b => b.category))].forEach(c => {
    const btn = document.createElement("button");
    btn.className = "filter"; btn.dataset.filter = c; btn.textContent = catLabel(c);
    box.appendChild(btn);
  });
}

function renderBusinesses() {
  const query = search.value.trim().toLowerCase();
  const shown = businesses.filter(b => (activeCategory === "All" || b.category === activeCategory) &&
    [b.name, catLabel(b.category), b.city, b.description, b.tagline].join(" ").toLowerCase().includes(query));
  grid.innerHTML = shown.map((b, i) => `
    <button class="business-card ${b.featured ? "featured" : ""}" data-i="${businesses.indexOf(b)}" aria-label="Preview ${escapeHTML(b.name)}">
      <div class="card-art ${catStyle(b.category)}"><span class="card-chip">${b.sample ? "SAMPLE PROFILE" : b.featured ? "FEATURED" : "LIVE PROFILE"}</span><span class="card-arrow">↗</span>
        <span class="card-emblem">${b.logoUrl ? `<img src="${escapeHTML(b.logoUrl)}" alt="">` : escapeHTML(initials(b.name))}</span></div>
      <span class="card-category">${escapeHTML(catLabel(b.category).toUpperCase())}</span><h3>${escapeHTML(b.name)}</h3>
      <p>${escapeHTML(b.description || b.tagline || "")}</p>
      <div class="card-meta"><span>${escapeHTML(b.city || "")}</span><b>Preview profile ↗</b></div>
    </button>`).join("");
  noResults.hidden = shown.length !== 0;
  grid.querySelectorAll("[data-i]").forEach(card => card.addEventListener("click", () => openProfile(+card.dataset.i)));
}
search.addEventListener("input", renderBusinesses);
document.getElementById("filters").addEventListener("click", e => {
  const btn = e.target.closest("[data-filter]"); if (!btn) return;
  activeCategory = btn.dataset.filter;
  document.querySelectorAll(".filter").forEach(x => x.classList.toggle("active", x === btn));
  renderBusinesses();
});

function openProfile(i) {
  const b = businesses[i]; if (!b) return;
  const mono = document.getElementById("modal-monogram");
  mono.innerHTML = b.logoUrl ? `<img src="${escapeHTML(b.logoUrl)}" alt="">` : escapeHTML(initials(b.name));
  document.getElementById("modal-name").textContent = b.name;
  document.getElementById("modal-meta").textContent = [catLabel(b.category), b.city].filter(Boolean).join(" · ");
  document.getElementById("modal-description").textContent = b.description || b.tagline || "";
  document.getElementById("modal-note").hidden = !b.sample;
  const actions = b.sample ? [] : [["Open full page", "/" + b.slug], ["Leave a review", "/" + b.slug + "#review"]];
  document.getElementById("modal-actions").innerHTML = actions.map(([label, url]) =>
    `<a href="${escapeHTML(url)}" target="_blank" rel="noopener">${label} ↗</a>`).join("");
  const modal = document.getElementById("profile-modal"); modal.classList.add("open"); modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeProfile() {
  const modal = document.getElementById("profile-modal"); modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
document.querySelectorAll("[data-close]").forEach(x => x.addEventListener("click", closeProfile));
document.addEventListener("keydown", e => { if (e.key === "Escape") closeProfile(); });

document.getElementById("enquiry-form").addEventListener("submit", e => {
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  const text = `Hello ONECLICK! I'd like to know more about a smart QR business page.\nName: ${form.get("name")}\nBusiness: ${form.get("business")}\nCategory: ${form.get("category")}\nNotes: ${form.get("notes") || "—"}`;
  if (!CONFIG.whatsappNumber) { alert("WhatsApp number is not set yet. Please try again later."); return; }
  window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
});
document.getElementById("menu-toggle").addEventListener("click", () => document.getElementById("main-nav").classList.toggle("open"));
document.querySelectorAll("#main-nav a").forEach(a => a.addEventListener("click", () => document.getElementById("main-nav").classList.remove("open")));
loadSite();
loadBusinesses();
