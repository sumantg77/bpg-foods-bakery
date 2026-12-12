/* Scroll reveal, tilt, hero parallax and progress bar. Runs only when <html> has class "dark". */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("dark")) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const bar = document.createElement("div");
  bar.className = "fx-bar";
  document.body.append(bar);
  const onScroll = () => {
    const h = root.scrollHeight - innerHeight;
    bar.style.setProperty("--p", h > 0 ? Math.min(1, scrollY / h) : 0);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (reduce) return;

  // scroll reveal for marketing content (cards already fade in through ui.js)
  const SEL = ".section-head,.section h2,.cat,.value,.shot,.peek a,.quote,.points div,.about-pic,.detail-pic,.page-head .container>*,.cta-band>*";
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("fx-in"); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  const seen = new WeakSet();
  const scan = () => document.querySelectorAll(SEL).forEach(el => {
    if (seen.has(el) || el.closest(".reveal")) return;
    seen.add(el);
    el.style.setProperty("--d", Math.min([...el.parentElement.children].indexOf(el), 8) * 0.07 + "s");
    el.classList.add("fx");
    io.observe(el);
  });
  let queued = false;
  new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; scan(); }); } })
    .observe(document.body, { childList: true, subtree: true });
  scan();

  // 3D tilt on cards, parallax on the hero emblem (mouse devices only)
  if (matchMedia("(hover: hover)").matches) {
    const TILT = ".card,.quote,.value";
    const tilt = (el, x, y, a, b) => {
      el.style.setProperty("--rx", (-y * a).toFixed(2) + "deg");
      el.style.setProperty("--ry", (x * b).toFixed(2) + "deg");
    };
    document.addEventListener("pointermove", e => {
      const c = e.target.closest && e.target.closest(TILT);
      if (c) {
        const r = c.getBoundingClientRect();
        tilt(c, (e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5, 10, 12);
      }
      const hero = document.querySelector(".hero"), img = document.querySelector(".hero-img");
      if (hero && img && hero.contains(e.target)) {
        tilt(img, e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5, 12, 16);
      }
    });
    document.addEventListener("pointerout", e => {
      const c = e.target.closest && e.target.closest(TILT);
      if (c && !c.contains(e.relatedTarget)) tilt(c, 0, 0, 0, 0);
      if (!e.relatedTarget) { const img = document.querySelector(".hero-img"); if (img) tilt(img, 0, 0, 0, 0); }
    });
  }
})();
