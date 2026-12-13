function drawHome() {
  document.getElementById("cats").innerHTML = CATEGORIES
    .map(c => `<a class="cat" href="products.html?cat=${encodeURIComponent(c)}">${c}</a>`)
    .join("");

  const flagged = PRODUCTS.filter(p => p.featured);
  document.getElementById("featured").innerHTML =
    (flagged.length ? flagged : PRODUCTS).slice(0, 4).map(productCard).join("");

  revealOnScroll();
}
drawHome();
document.addEventListener("products:ready", drawHome);
