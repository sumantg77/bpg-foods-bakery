import { auth, db } from "./firebase-init.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc, getDoc, setDoc, addDoc, collection, query, orderBy, limit, getDocs, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const Account = {
  user: null,
  profile: {},
  ready: false,

  async saveProfile(data) {
    if (!this.user) return;
    Object.assign(this.profile, data);
    await setDoc(doc(db, "users", this.user.uid), data, { merge: true });
  },

  isFav(id) {
    return (this.profile.favourites || []).includes(Number(id));
  },

  async toggleFav(id) {
    if (!this.user) return;
    id = Number(id);
    const favs = new Set(this.profile.favourites || []);
    if (favs.has(id)) favs.delete(id); else favs.add(id);
    this.profile.favourites = [...favs];
    await setDoc(doc(db, "users", this.user.uid),
      { favourites: this.profile.favourites }, { merge: true });
  },

  async saveOrder(order) {
    if (!this.user) return;
    await addDoc(collection(db, "users", this.user.uid, "orders"),
      { ...order, createdAt: serverTimestamp() });
  },

  async getOrders() {
    if (!this.user) return [];
    const q = query(
      collection(db, "users", this.user.uid, "orders"),
      orderBy("createdAt", "desc"), limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => d.data());
  }
};

window.Account = Account;

onAuthStateChanged(auth, async (user) => {
  Account.user = user;
  Account.profile = {};
  if (user) {
    try {
      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) Account.profile = snap.data();
    } catch (e) { console.error("Could not load profile", e); }
  }
  Account.ready = true;
  document.dispatchEvent(new Event("account:ready"));
});

export default Account;
