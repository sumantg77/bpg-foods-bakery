import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ====== PASTE YOUR FIREBASE CONFIG HERE ======
// Copy the same values you used in your firebase-test/index.html
const firebaseConfig = {
  apiKey: "AIzaSyAfg1F4Vp4bEi5xEpGhR7AyuQZTOrMeEGE",
  authDomain: "bpg-foods-bakery.firebaseapp.com",
  projectId: "bpg-foods-bakery",
  storageBucket: "bpg-foods-bakery.firebasestorage.app",
  messagingSenderId: "1096298915381",
  appId: "1:1096298915381:web:ad77734f709ce6210f337c"
};
// =============================================

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
