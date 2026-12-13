// Loads the owner's dashboard settings and photos into the public pages.
// Text/logo/link: data-brand="businessName|tagline|about|upiId|logoUrl|whatsapp"
// Gallery page: element #gallery  |  Home page photo strip: element with data-gallery-peek
import { db } from "./firebase-init.js";
import { doc, getDoc, collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

function brighten(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex); if (!m) return hex;
  let [r, g, b] = [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16));
  while (0.2126 * r + 0.7152 * g + 0.0722 * b < 128 && r + g + b < 760) { r += (255 - r) * 0.1; g += (255 - g) * 0.1; b += (255 - b) * 0.1; }
  return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
}

export let settings = {};
try {
  settings = (await getDoc(doc(db, "site", "settings"))).data() || {};
  window.SITE_SETTINGS = settings;
  if (typeof CONFIG !== "undefined") {   // keep order/contact pages in sync
    if (settings.businessName) CONFIG.brand = settings.businessName;
    if (settings.tagline) CONFIG.tagline = settings.tagline;
    if (settings.whatsapp) CONFIG.whatsapp = settings.whatsapp.replace(/\D/g, "");
    if (settings.upiId) CONFIG.upi = { ...CONFIG.upi, id: settings.upiId, name: settings.businessName || CONFIG.upi.name };
  }
  document.querySelectorAll("[data-brand]").forEach(el => {
    const k = el.dataset.brand, v = settings[k];
    if (!v) return;
    if (k === "logoUrl") el.src = v;
    else if (k === "whatsapp") el.href = "https://wa.me/" + v.replace(/\D/g, "");
    else el.textContent = v;
  });
  // announcement and closed banners above the header
  const header = document.getElementById("site-header");
  const banner = (text, cls) => {
    const b = document.createElement("div");
    b.className = "announce " + cls; b.setAttribute("role", "status"); b.textContent = text;
    (header ? header.before(b) : document.body.prepend(b));
  };
  if (settings.shopOpen === false) banner(settings.closedMessage || "We are closed right now. You can browse the menu, orders reopen when we do.", "closed");
  else if (settings.announcement) banner(settings.announcement, "");
  if (Array.isArray(settings.hours) && settings.hours.length) {
    if (typeof CONFIG !== "undefined") CONFIG.hours = settings.hours;
    const h = document.querySelector("[data-hours]");
    if (h) h.innerHTML = settings.hours.map(x => `${x.days}: ${x.time}`).map(t => t.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]))).join("<br>");
  }
  document.dispatchEvent(new Event("site:ready"));
  if (settings.brandColor) {
    let c = settings.brandColor;
    if (document.documentElement.classList.contains("dark")) c = brighten(c);  // keep text readable on dark
    document.documentElement.style.setProperty("--brand", c);
  }

  const gallery = document.getElementById("gallery"), peek = document.querySelector("[data-gallery-peek]");
  if (gallery || peek) {
    const snap = await getDocs(query(collection(db, "gallery"), orderBy("createdAt", "desc")));
    const photos = snap.docs.map(d => d.data());
    if (photos.length) {
      if (gallery) {
        gallery.innerHTML = "";
        const lb = document.getElementById("lightbox");
        photos.forEach(p => {
          const b = document.createElement("button"), img = new Image();
          b.className = "shot"; b.type = "button";
          b.setAttribute("aria-label", "Open photo: " + (p.caption || "photo"));
          img.src = p.url; img.alt = p.caption || "Gallery photo"; img.loading = "lazy";
          b.append(img);
          if (p.caption) { const cap = document.createElement("span"); cap.textContent = p.caption; b.append(cap); }
          b.onclick = () => { if (!lb) return; lb.querySelector("#lb-img").src = p.url; lb.querySelector("#lb-cap").textContent = p.caption || ""; lb.showModal(); };
          gallery.append(b);
        });
      }
      if (peek) {
        peek.innerHTML = "";
        photos.slice(0, 3).forEach(p => {
          const a = document.createElement("a"), img = new Image();
          a.href = "gallery.html"; img.src = p.url; img.alt = p.caption || "From our kitchen";
          a.append(img); peek.append(a);
        });
      }
    }
  }
} catch (e) { console.warn("Site settings not loaded", e); }
