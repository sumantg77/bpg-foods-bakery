function initProduct() {
const id = Number(new URLSearchParams(location.search).get("id"));
const product = PRODUCTS.find(p => p.id === id);
const root = document.getElementById("detail");

if (!product) {
  root.innerHTML = `
    <div class="not-found">
      <h2>We couldn't find that product</h2>
      <p>It may have been removed or the link is wrong.</p>
      <a class="btn" href="products.html">Back to the menu</a>
    </div>`;
} else {
  document.title = product.name + " | " + CONFIG.brand;
  let qty = 1;

  const enquiry = encodeURIComponent(
    `Hello ${CONFIG.brand}, I'd like to ask about the ${product.name} (${formatPrice(product.price)}).`
  );

  root.innerHTML = `
    <p class="crumbs"><a href="index.html">Home</a> / <a href="products.html">Products</a> / ${product.name}</p>
    <div class="detail">
      <div class="detail-pic">
        <img src="${product.image}" alt="${product.name}" onerror="this.remove()">
      </div>
      <div class="detail-info">
        <span class="tag">${product.category}</span>
        <h1>${product.name}</h1>
        <p class="detail-price">${formatPrice(product.price)}</p>
        <p>${product.description}</p>
        <div class="detail-actions">
          <div class="stepper" aria-label="Quantity">
            <button id="minus" aria-label="Decrease quantity">-</button>
            <span id="qty" aria-live="polite">1</span>
            <button id="plus" aria-label="Increase quantity">+</button>
          </div>
          <button class="btn" id="add"${product.inStock === false ? " disabled" : ""}>${product.inStock === false ? "Sold out" : "Add to order"}</button>
          <button class="btn btn-outline" id="fav" type="button">&#9825; Save</button>
        </div>
        <a class="btn btn-outline" target="_blank" rel="noopener"
           href="https://wa.me/${CONFIG.whatsapp}?text=${enquiry}">Ask on WhatsApp</a>
        <p class="notes">Prices are indicative. We confirm availability and delivery on WhatsApp.</p>
      </div>
    </div>`;

  const qtyEl = document.getElementById("qty");
  document.getElementById("minus").onclick = () => { qty = Math.max(1, qty - 1); qtyEl.textContent = qty; };
  document.getElementById("plus").onclick = () => { qty = Math.min(20, qty + 1); qtyEl.textContent = qty; };
  document.getElementById("add").onclick = () => {
    Cart.add(product.id, qty);
    toast(qty + " added to your order");
  };

  /* favourites (needs a logged-in customer) */
  const favBtn = document.getElementById("fav");
  function drawFav() {
    const on = window.Account && window.Account.isFav(product.id);
    favBtn.innerHTML = on ? "&#9829; Saved" : "&#9825; Save";
  }
  favBtn.onclick = async () => {
    if (!window.Account || !window.Account.user) {
      toast("Please log in to save favourites");
      setTimeout(() => { location.href = "login.html"; }, 1200);
      return;
    }
    await window.Account.toggleFav(product.id);
    drawFav();
  };
  document.addEventListener("account:ready", drawFav);
  drawFav();

  const related = PRODUCTS.filter(p => p.category === product.category && p.id !== product.id);
  const more = related.length ? related : PRODUCTS.filter(p => p.id !== product.id);
  document.getElementById("related").innerHTML =
    `<div class="container"><h2>You may also like</h2>
     <div class="grid">${more.slice(0, 4).map(productCard).join("")}</div></div>`;
  revealOnScroll();
}
}
initProduct();
document.addEventListener("products:ready", initProduct);
