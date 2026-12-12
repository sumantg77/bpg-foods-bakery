import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAfg1F4Vp4bEi5xEpGhR7AyuQZTOrMeEGE",
  authDomain: "bpg-foods-bakery.firebaseapp.com",
  projectId: "bpg-foods-bakery",
  storageBucket: "bpg-foods-bakery.firebasestorage.app",
  messagingSenderId: "1096298915381",
  appId: "1:1096298915381:web:ad77734f709ce6210f337c"
};
// Cloudinary: cloud name + an UNSIGNED upload preset
export const CLOUDINARY = { cloud: "jqdbwmhf", preset: "bpg-foods-bakery" };

const app = initializeApp(firebaseConfig, 'site');
export const auth = getAuth(app);
export const db = getFirestore(app);
