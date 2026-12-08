import "./account.js";
import { auth } from "./firebase-init.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const link = document.getElementById("auth-link");

if (link) {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      link.textContent = "My Profile";
      link.href = "profile.html";
    } else {
      link.textContent = "Login";
      link.href = "login.html";
    }
  });
}
