const basketEl = document.getElementById("basket");
const formPanel = document.getElementById("form-panel");
const payPanel = document.getElementById("pay-panel");
const form = document.getElementById("order-form");

/* UPI is switched on only after a real UPI ID is set in js/config.js */
const upiOn = !!(CONFIG.upi && CONFIG.upi.id && !/PASTE/i.test(CONFIG.upi.id));
if (!upiOn) {
  const f = document.getElementById("pay-field");
  if (f) f.remove();
}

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
    payPanel.hidden = true;
    return;
  }

  if (payPanel.hidden) formPanel.hidden = false;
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

/* if the basket changes while the payment step is open, the amount is out of date: go back */
document.addEventListener("cart:change", () => {
  if (!payPanel.hidden && !paidShown && Cart.lines().length) {
    backToForm(true);
    toast("Your basket changed. Please check it and continue to payment again.");
  }
  drawBasket();
});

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

/* payment choice changes the button text */
const payEl = document.getElementById("pay");
const submitBtn = document.getElementById("submit-btn");
const formNote = document.getElementById("form-note");
function paymentChoice() { return upiOn && payEl ? payEl.value : "Later"; }
function updateButton() {
  if (!upiOn) return;
  if (paymentChoice() === "UPI") {
    submitBtn.textContent = "Continue to payment";
    formNote.textContent = "Next you can pay by UPI. The page confirms your payment by itself once we receive it.";
  } else {
    submitBtn.textContent = "Send order on WhatsApp";
    formNote.textContent = "You pay when you pick up or receive your order. We confirm availability on WhatsApp.";
  }
}
if (payEl) payEl.addEventListener("change", updateButton);
updateButton();

function setError(field, message) {
  document.getElementById("err-" + field).textContent = message;
}
function setErrorHtml(field, html) {
  document.getElementById("err-" + field).innerHTML = html;
}

function orderData(d, lines) {
  return {
    items: lines.map(({ product: p, qty }) => ({ id: p.id, name: p.name, qty, price: p.price })),
    total: Cart.total(),
    mode: d.mode,
    address: d.mode === "Delivery" ? d.address : "",
    name: d.name,
    phone: d.phone,
    neededOn: d.date || "",
    notes: d.notes || ""
  };
}

/* ---------- build the WhatsApp message (and save the order for pay-later orders) ---------- */
function sendOrder(d, payInfo) {
  const lines = Cart.lines();
  if (!lines.length) return;

  let msg = `Hello ${CONFIG.brand}, I'd like to place an order.\n\n`;
  lines.forEach(({ product: p, qty }) => {
    msg += `${qty} x ${p.name} - ${formatPrice(p.price * qty)}\n`;
  });
  msg += `\nTotal: ${formatPrice(Cart.total())}\n`;
  msg += `\nName: ${d.name}\nPhone: ${d.phone}\n${d.mode}`;
  if (d.mode === "Delivery") msg += `\nAddress: ${d.address}`;
  if (d.mode === "Delivery" && Number((window.SITE_SETTINGS || {}).deliveryCharge) > 0) {
    msg += `\nDelivery charge: ${formatPrice(Number(window.SITE_SETTINGS.deliveryCharge))} (extra)`;
  }
  if (d.date) msg += `\nNeeded on: ${d.date}`;
  if (d.notes) msg += `\nNotes: ${d.notes}`;

  if (payInfo) {
    msg += `\n\nPayment: UPI, Rs. ${payInfo.amount.toFixed(2)} paid`;
    msg += `\nOrder ref: ${payInfo.ref}`;
    msg += payInfo.utr ? `\nUPI transaction ID: ${payInfo.utr}` : `\nUPI transaction ID: I will share the screenshot`;
    msg += `\n\nPlease confirm my payment and order. Thank you!`;
  } else {
    msg += `\n\nPayment: on ${d.mode === "Delivery" ? "delivery" : "pickup"}`;
    msg += `\n\nPlease confirm availability and delivery. Thank you!`;
    if (window.Account && window.Account.user) {
      window.Account.saveOrder({
        ...orderData(d, lines),
        payment: "On " + (d.mode === "Delivery" ? "delivery" : "pickup")
      }).catch(err => console.error("Could not save order", err));
    }
  }

  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");

  /* pay-later order is placed: empty the basket (UPI orders are cleared once the payment is approved) */
  if (!payInfo) {
    Cart.clear();
    toast("Order sent on WhatsApp. Thank you!");
  }
}

/* ---------- UPI payment step ---------- */
let pending = null;      // { d, key, ref, orderId, amount }
let unwatch = null;
let expiryTimer = null;
let paidShown = false;

function upiLink(amount, ref) {
  return "upi://pay?pa=" + CONFIG.upi.id +
    "&pn=" + encodeURIComponent(CONFIG.upi.name || CONFIG.brand) +
    "&am=" + amount.toFixed(2) +
    "&cu=INR" +
    "&tn=" + encodeURIComponent(CONFIG.brand + " order " + ref);
}

function drawQR(text) {
  const box = document.getElementById("pay-qr");
  const wrap = document.getElementById("pay-qr-wrap");
  box.innerHTML = "";
  if (typeof QRCode === "undefined") { wrap.hidden = true; return; }
  wrap.hidden = false;
  new QRCode(box, {
    text, width: 200, height: 200,
    colorDark: "#2a1230", colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.M
  });
}

function setStatus(text, waiting) {
  document.getElementById("pay-status-text").textContent = text;
  document.getElementById("pay-status").classList.toggle("done", !waiting);
}

async function openPayPanel(d) {
  const acc = window.Account;
  setError("pay", "");
  if (!acc || !acc.ready) {
    setError("pay", "Still loading. Please wait a moment and try again.");
    return;
  }
  if (!acc.user) {
    setErrorHtml("pay", 'Please <a href="login.html?next=order.html">log in</a> to pay with UPI, so we can match your payment to you.');
    return;
  }

  const label = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = "Please wait...";
  let info;
  try {
    info = await acc.startUpiPayment(orderData(d, Cart.lines()), Cart.total());
  } catch (e) {
    console.error(e);
    setError("pay", e.message === "busy"
      ? "Many payments are in progress right now. Please try again in a minute."
      : "Could not start the payment. Please check your internet and try again.");
    return;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = label;
  }

  const base = Cart.total();
  pending = { d, key: info.key, ref: info.ref, orderId: info.orderId, amount: info.amount };
  paidShown = false;

  const link = upiLink(info.amount, info.ref);
  document.getElementById("pay-amount").textContent = "\u20B9" + info.amount.toFixed(2);
  document.getElementById("pay-note").textContent =
    "This includes \u20B9" + (info.amount - base).toFixed(2) +
    " so we can match the payment to your order. Please pay exactly this amount.";
  document.getElementById("pay-name").textContent = CONFIG.upi.name || CONFIG.brand;
  document.getElementById("pay-ref").textContent = info.ref;
  document.getElementById("pay-id").textContent = CONFIG.upi.id;
  document.getElementById("pay-app").href = link;
  document.getElementById("utr").value = "";
  setError("utr", "");
  setStatus("Waiting for your payment. This page updates by itself once we receive it.", true);
  drawQR(link);

  formPanel.hidden = true;
  payPanel.hidden = false;
  payPanel.scrollIntoView({ behavior: "smooth", block: "start" });

  /* the tick appears the moment the seller approves this payment */
  unwatch = acc.watchPayment(info.key, (p) => {
    if (!p || !pending || paidShown) return;
    if (p.ref === pending.ref && p.status === "paid") onPaid();
  });
  expiryTimer = setTimeout(() => {
    setStatus("This payment request has expired. If you already paid, send your order on WhatsApp and we will confirm it. Otherwise go back and start again.", false);
  }, 25 * 60 * 1000);
}

function stopWatching() {
  if (unwatch) { unwatch(); unwatch = null; }
  if (expiryTimer) { clearTimeout(expiryTimer); expiryTimer = null; }
}

function onPaid() {
  paidShown = true;
  stopWatching();
  const { amount, ref } = pending;
  pending = null;
  Cart.clear();
  PaySuccess.show({ amount, ref, onDone: () => { location.href = "profile.html"; } });
}

function backToForm(cancel) {
  stopWatching();
  if (pending && cancel && window.Account) window.Account.cancelUpiPayment(pending.key, pending.orderId);
  pending = null;
  payPanel.hidden = true;
  formPanel.hidden = false;
}

document.getElementById("pay-back").addEventListener("click", () => {
  if (confirm("Go back? Only do this if you have NOT paid yet.")) backToForm(true);
});

document.getElementById("pay-copy").addEventListener("click", () => {
  const id = CONFIG.upi.id;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(id).then(() => toast("UPI ID copied"), () => toast(id));
  } else {
    toast(id);
  }
});

document.getElementById("pay-sent").addEventListener("click", () => {
  if (!pending) return;
  const utr = document.getElementById("utr").value.trim();
  setError("utr", "");
  if (utr && !/^[A-Za-z0-9]{8,30}$/.test(utr)) {
    setError("utr", "Please enter the transaction ID exactly as shown in your UPI app, or leave it empty.");
    return;
  }
  if (utr && window.Account) window.Account.savePaymentUtr(pending.key, utr);
  sendOrder(pending.d, { amount: pending.amount, ref: pending.ref, utr });
  setStatus("Order sent on WhatsApp. Waiting for payment confirmation. Please keep this page open.", true);
});

/* ---------- form submit ---------- */
form.addEventListener("submit", e => {
  e.preventDefault();
  if (!Cart.lines().length) return;

  const d = {
    name: form.name.value.trim(),
    phone: form.phone.value.trim(),
    mode: form.mode.value,
    address: form.address.value.trim(),
    date: form.date.value,
    notes: form.notes.value.trim()
  };
  let ok = true;

  setError("name", ""); setError("phone", ""); setError("address", "");
  if (!d.name) { setError("name", "Please enter your name."); ok = false; }
  if (d.phone.replace(/\D/g, "").length < 10) { setError("phone", "Please enter a valid phone number."); ok = false; }
  if (d.mode === "Delivery" && !d.address) { setError("address", "Please enter your delivery address."); ok = false; }
  if (!ok) return;

  const S = window.SITE_SETTINGS || {};
  if (S.shopOpen === false) {
    toast(S.closedMessage || "We are closed right now. Please order again when we reopen.");
    return;
  }
  if (Number(S.minOrder) > 0 && Cart.total() < Number(S.minOrder)) {
    toast("Minimum order is " + formatPrice(Number(S.minOrder)) + ".");
    return;
  }

  if (paymentChoice() === "UPI") {
    if (window.PaySuccess) PaySuccess.prime();   // lets the browser play the success sound later
    openPayPanel(d);
  } else {
    sendOrder(d, null);
  }
});

drawBasket();
document.addEventListener("products:ready", drawBasket);
