function productCard(p) {
  return `
  <article class="card reveal${p.inStock === false ? " soldout" : ""}">
    <a class="card-pic" href="product.html?id=${p.id}">
      <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.remove()">
    </a>
    <div class="card-body">
      <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
      <p>${p.description}</p>
      <div class="card-row">
        <span class="price">${formatPrice(p.price)}</span>
        ${p.inStock === false
          ? '<button class="btn btn-sm" disabled>Sold out</button>'
          : `<button class="btn btn-sm" data-add="${p.id}">Add</button>`}
      </div>
    </div>
  </article>`;
}

function toast(message) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.setAttribute("role", "status");
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add("on");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("on"), 1800);
}

document.addEventListener("click", e => {
  const btn = e.target.closest("[data-add]");
  if (btn) {
    Cart.add(Number(btn.dataset.add));
    toast("Added to your order");
  }
});

function revealOnScroll() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal:not(.in)").forEach(el => io.observe(el));
}