document.getElementById("cats").innerHTML = CATEGORIES
  .map(c => `<a class="cat" href="products.html?cat=${encodeURIComponent(c)}">${c}</a>`)
  .join("");

document.getElementById("featured").innerHTML =
  PRODUCTS.slice(0, 4).map(productCard).join("");

revealOnScroll();