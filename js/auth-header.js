import "./account.js";
import { auth, db } from "./firebase-init.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const link = document.getElementById("auth-link");

if (link) {
  let sellerLink = null, run = 0, wasLoggedIn = false;

  onAuthStateChanged(auth, async (user) => {
    const me = ++run;

    // a real sign-out empties the basket so the next person starts fresh
    if (!user && wasLoggedIn && typeof Cart !== "undefined") Cart.clear();
    wasLoggedIn = !!user;
    if (sellerLink) { sellerLink.remove(); sellerLink = null; }

    if (!user) {
      link.textContent = "Login";
      link.href = "login.html";
      return;
    }

    link.textContent = "My Profile";
    link.href = "profile.html";

    // Only accounts that have a document in the "admins" collection see this button
    try {
      const snap = await getDoc(doc(db, "admins", user.uid));
      if (me !== run || !snap.exists()) return;
      sellerLink = document.createElement("a");
      sellerLink.id = "seller-link";
      sellerLink.className = link.className;
      sellerLink.href = "admin.html";
      sellerLink.textContent = "Seller Dashboard";
      link.before(sellerLink);
    } catch (e) { /* not an admin, or offline: no button */ }
  });
}
