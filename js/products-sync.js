/* Loads the products you manage in the dashboard and swaps them into the site. Falls back to js/products.js if there are none. */
import { db } from "./firebase-init.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

try {
  const snap = await getDocs(collection(db, "products"));
  const list = snap.docs.map(d => d.data())
    .filter(p => p && p.name && Number.isFinite(Number(p.id)))
    .map(p => ({
      id: Number(p.id), name: String(p.name), category: String(p.category || "Other"),
      price: Number(p.price) || 0, image: p.image || "", description: p.description || "",
      inStock: p.inStock !== false, featured: !!p.featured
    }))
    .sort((a, b) => a.id - b.id);
  if (list.length) {
    PRODUCTS.splice(0, PRODUCTS.length, ...list);
    const found = [...new Set(list.map(p => p.category))];
    const ordered = [...CATEGORIES.filter(c => found.includes(c)), ...found.filter(c => !CATEGORIES.includes(c))];
    CATEGORIES.splice(0, CATEGORIES.length, ...ordered);
    document.dispatchEvent(new Event("products:ready"));
  }
} catch (e) { console.warn("Using the built-in menu", e); }
