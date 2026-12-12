// Loads the owner's dashboard settings and photos into the public pages.
// Text/logo/link: data-brand="businessName|tagline|about|upiId|logoUrl|whatsapp"
// Gallery page: element #gallery  |  Home page photo strip: element with data-gallery-peek
import { db } from "./firebase-init.js";
import { doc, getDoc, collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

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
  document.dispatchEvent(new Event("site:ready"));
  if (settings.brandColor) document.documentElement.style.setProperty("--brand", settings.brandColor);

  const gallery = document.getElementById("gallery"), peek = document.querySelector("[data-gallery-peek]");
  if (gallery || peek) {
    const snap = await getDocs(query(collection(db, "gallery"), orderBy("createdAt", "desc")));
    const photos = snap.docs.map(d => d.data());
    if (photos.length) {
      if (gallery) {
        gallery.innerHTML = "";
        const lb = document.getElementById("lightbox");
        photos.forEach(p => {
          const img = new Image();
          img.src = p.url; img.alt = p.caption || "Gallery photo"; img.loading = "lazy"; img.tabIndex = 0;
          const open = () => { if (!lb) return; lb.querySelector("#lb-img").src = p.url; lb.querySelector("#lb-cap").textContent = p.caption || ""; lb.showModal(); };
          img.onclick = open; img.onkeydown = e => { if (e.key === "Enter") open(); };
          gallery.append(img);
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
