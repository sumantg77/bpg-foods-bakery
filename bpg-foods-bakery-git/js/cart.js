const Cart = {
  KEY: "bpg_cart",

  get() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || {}; }
    catch (e) { return {}; }
  },
  save(cart) {
    try { localStorage.setItem(this.KEY, JSON.stringify(cart)); } catch (e) {}
    document.dispatchEvent(new Event("cart:change"));
  },
  add(id, qty = 1) {
    const cart = this.get();
    cart[id] = (cart[id] || 0) + qty;
    if (cart[id] <= 0) delete cart[id];
    this.save(cart);
  },
  remove(id) {
    const cart = this.get();
    delete cart[id];
    this.save(cart);
  },
  clear() { this.save({}); },
  lines() {
    const cart = this.get();
    return Object.keys(cart)
      .map(id => ({ product: PRODUCTS.find(p => p.id == id), qty: cart[id] }))
      .filter(l => l.product);
  },
  count() { return this.lines().reduce((n, l) => n + l.qty, 0); },
  total() { return this.lines().reduce((s, l) => s + l.product.price * l.qty, 0); }
};

function formatPrice(n) {
  return CONFIG.currency + n.toLocaleString("en-IN");
}