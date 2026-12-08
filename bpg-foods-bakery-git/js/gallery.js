const PHOTOS = [
  { src: "images/gallery-1.jpg", caption: "Chocolate truffle cake" },
  { src: "images/gallery-2.jpg", caption: "Fresh croissants" },
  { src: "images/gallery-3.jpg", caption: "Sourdough loaves" },
  { src: "images/gallery-4.jpg", caption: "Choco chip cookies" },
  { src: "images/gallery-5.jpg", caption: "Birthday cake" },
  { src: "images/gallery-6.jpg", caption: "Pastry counter" }
];

const galleryEl = document.getElementById("gallery");
const box = document.getElementById("lightbox");

galleryEl.innerHTML = PHOTOS.map((p, i) => `
  <button class="shot" data-i="${i}" aria-label="Open photo: ${p.caption}">
    <img src="${p.src}" alt="${p.caption}" loading="lazy" onerror="this.remove()">
    <span>${p.caption}</span>
  </button>`).join("");

galleryEl.addEventListener("click", e => {
  const shot = e.target.closest("[data-i]");
  if (!shot) return;
  const p = PHOTOS[shot.dataset.i];
  document.getElementById("lb-img").src = p.src;
  document.getElementById("lb-img").alt = p.caption;
  document.getElementById("lb-cap").textContent = p.caption;
  box.showModal();
});

document.getElementById("lb-close").onclick = () => box.close();
box.addEventListener("click", e => { if (e.target === box) box.close(); });