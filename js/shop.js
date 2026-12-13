const state = { category: "All", term: "" };

const params = new URLSearchParams(location.search);
const startCat = params.get("cat");
if (CATEGORIES.includes(startCat)) state.category = startCat;

const chipsEl = document.getElementById("chips");
const gridEl = document.getElementById("grid");
const countEl = document.getElementById("count");
const searchEl = document.getElementById("search");

function drawChips() {
  chipsEl.innerHTML = ["All", ...CATEGORIES].map(c =>
    `<button class="chip" data-cat="${c}" aria-pressed="${c === state.category}">${c}</button>`
  ).join("");
}

function drawProducts() {
  const term = state.term.toLowerCase();
  const list = PRODUCTS.filter(p =>
    (state.category === "All" || p.category === state.category) &&
    (p.name + " " + p.description + " " + p.category).toLowerCase().includes(term)
  );

  countEl.textContent = list.length === 1 ? "1 product" : list.length + " products";
  gridEl.innerHTML = list.length
    ? list.map(productCard).join("")
    : `<p class="empty">No products match your search. Try another word or choose All.</p>`;
  revealOnScroll();
}

chipsEl.addEventListener("click", e => {
  const btn = e.target.closest("[data-cat]");
  if (!btn) return;
  state.category = btn.dataset.cat;
  drawChips();
  drawProducts();
});

searchEl.addEventListener("input", e => {
  state.term = e.target.value.trim();
  drawProducts();
});

drawChips();
drawProducts();

document.addEventListener("products:ready", () => {
  if (state.category === "All" && CATEGORIES.includes(startCat)) state.category = startCat;
  if (state.category !== "All" && !CATEGORIES.includes(state.category)) state.category = "All";
  drawChips();
  drawProducts();
});
