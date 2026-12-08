const basketEl = document.getElementById("basket");
const formPanel = document.getElementById("form-panel");
const form = document.getElementById("order-form");

function drawBasket() {
  const lines = Cart.lines();

  if (!lines.length) {
    basketEl.innerHTML = `
      <div class="empty-basket">
        <h2>Your basket is empty</h2>
        <p>Pick something tasty from the menu and it will show up here.</p>
        <a class="btn" href="products.html">Browse the menu</a>
      </div>`;
    formPanel.hidden = true;
    return;
  }

  formPanel.hidden = false;
  basketEl.innerHTML = `
    <h2>Your order</h2>
    ${lines.map(({ product: p, qty }) => `
      <div class="line">
        <div class="line-pic"><img src="${p.image}" alt="" onerror="this.remove()"></div>
        <div>
          <div class="line-name">${p.name}</div>
          <div class="line-unit">${formatPrice(p.price)} each</div>
          <div class="stepper" style="margin-top:6px">
            <button data-dec="${p.id}" aria-label="Decrease ${p.name}">-</button>
            <span>${qty}</span>
            <button data-inc="${p.id}" aria-label="Increase ${p.name}">+</button>
          </div>
        </div>
        <div class="line-end">
          <strong>${formatPrice(p.price * qty)}</strong>
          <button class="link-btn" data-del="${p.id}">Remove</button>
        </div>
      </div>`).join("")}
    <div class="totals"><span>Total</span><span>${formatPrice(Cart.total())}</span></div>
    <p class="fine" style="margin-top:10px">Final price and delivery charges are confirmed on WhatsApp.</p>
    <button class="link-btn" id="clear" style="margin-top:12px">Clear basket</button>`;
}

basketEl.addEventListener("click", e => {
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  const del = e.target.closest("[data-del]");
  if (inc) Cart.add(Number(inc.dataset.inc), 1);
  if (dec) Cart.add(Number(dec.dataset.dec), -1);
  if (del) Cart.remove(Number(del.dataset.del));
  if (e.target.id === "clear" && confirm("Remove everything from your basket?")) Cart.clear();
});

document.addEventListener("cart:change", drawBasket);

/* delivery toggle: address only needed for delivery */
const modeEl = document.getElementById("mode");
const addrWrap = document.getElementById("addr-wrap");
modeEl.addEventListener("change", () => {
  addrWrap.hidden = modeEl.value !== "Delivery";
});

/* earliest date = today */
const dateEl = document.getElementById("date");
dateEl.min = new Date().toISOString().split("T")[0];

/* fill the form from the logged-in customer's saved details */
function prefill() {
  const p = window.Account && window.Account.profile;
  if (!p) return;
  if (!form.name.value && p.name) form.name.value = p.name;
  if (!form.phone.value && p.phone) form.phone.value = p.phone;
  if (!form.address.value && p.address) form.address.value = p.address;
}
if (window.Account && window.Account.ready) prefill();
document.addEventListener("account:ready", prefill);

function setError(field, message) {
  document.getElementById("err-" + field).textContent = message;
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const lines = Cart.lines();
  if (!lines.length) return;

  const name = form.name.value.trim();
  const phone = form.phone.value.trim();
  const mode = form.mode.value;
  const address = form.address.value.trim();
  let ok = true;

  setError("name", ""); setError("phone", ""); setError("address", "");
  if (!name) { setError("name", "Please enter your name."); ok = false; }
  if (phone.replace(/\D/g, "").length < 10) { setError("phone", "Please enter a valid phone number."); ok = false; }
  if (mode === "Delivery" && !address) { setError("address", "Please enter your delivery address."); ok = false; }
  if (!ok) return;

  let msg = `Hello ${CONFIG.brand}, I'd like to place an order.\n\n`;
  lines.forEach(({ product: p, qty }) => {
    msg += `${qty} x ${p.name} - ${formatPrice(p.price * qty)}\n`;
  });
  msg += `\nTotal: ${formatPrice(Cart.total())}\n`;
  msg += `\nName: ${name}\nPhone: ${phone}\n${mode}`;
  if (mode === "Delivery") msg += `\nAddress: ${address}`;
  if (form.date.value) msg += `\nNeeded on: ${form.date.value}`;
  if (form.notes.value.trim()) msg += `\nNotes: ${form.notes.value.trim()}`;
  msg += `\n\nPlease confirm availability and delivery. Thank you!`;

  /* save to the customer's order history (only if logged in) */
  if (window.Account && window.Account.user) {
    window.Account.saveOrder({
      items: lines.map(({ product: p, qty }) => ({ id: p.id, name: p.name, qty, price: p.price })),
      total: Cart.total(),
      mode,
      address: mode === "Delivery" ? address : "",
      name,
      phone,
      neededOn: form.date.value || "",
      notes: form.notes.value.trim()
    }).catch(err => console.error("Could not save order", err));
  }

  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
});

drawBasket();
