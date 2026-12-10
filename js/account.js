import { auth, db } from "./firebase-init.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc, getDoc, setDoc, addDoc, collection, query, orderBy, limit, getDocs,
  serverTimestamp, writeBatch, updateDoc, onSnapshot, Timestamp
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
  },

  /* ---------- UPI payments with a unique amount ----------
     The payable amount is the bill plus 1 to 99 paise. That amount (in paise)
     is the id of the document in "payments", so two waiting payments can never
     share an amount, and the seller can tell exactly whose payment it is. */
  async startUpiPayment(order, baseTotal) {
    if (!this.user) throw new Error("not-logged-in");
    const uid = this.user.uid;
    const orderDoc = doc(collection(db, "users", uid, "orders"));
    const ref = "BPG" + String(Math.floor(10000 + Math.random() * 90000));
    const base = Math.round(baseTotal * 100);

    for (let i = 0; i < 15; i++) {
      const paise = 1 + Math.floor(Math.random() * 99);
      const cents = base + paise;
      const key = String(cents);
      const amount = cents / 100;

      const batch = writeBatch(db);
      batch.set(orderDoc, {
        ...order,
        payment: "UPI (waiting for payment)",
        payAmount: amount, paymentKey: key, orderRef: ref,
        createdAt: serverTimestamp()
      });
      batch.set(doc(db, "payments", key), {
        uid, orderId: orderDoc.id, ref, amount, baseTotal,
        status: "pending",
        name: order.name, phone: order.phone, mode: order.mode,
        itemsText: order.items.map(i => i.qty + " x " + i.name).join(", "),
        notes: order.notes || "", neededOn: order.neededOn || "",
        utr: "",
        createdAt: serverTimestamp(),
        expiresAt: Timestamp.fromMillis(Date.now() + 25 * 60 * 1000)
      });
      try {
        await batch.commit();
        return { key, amount, ref, orderId: orderDoc.id };
      } catch (e) {
        if (e.code === "permission-denied") continue;   // amount already in use: try another
        throw e;
      }
    }
    throw new Error("busy");
  },

  watchPayment(key, callback) {
    return onSnapshot(doc(db, "payments", key),
      (snap) => callback(snap.exists() ? snap.data() : null),
      (err) => console.error("watchPayment", err));
  },

  async savePaymentUtr(key, utr) {
    try { await updateDoc(doc(db, "payments", key), { utr }); }
    catch (e) { console.error("Could not save transaction id", e); }
  },

  async cancelUpiPayment(key, orderId) {
    if (!this.user) return;
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, "payments", key), { status: "cancelled" });
      if (orderId) batch.update(doc(db, "users", this.user.uid, "orders", orderId),
        { payment: "UPI (not paid)" });
      await batch.commit();
    } catch (e) { console.error("Could not cancel payment", e); }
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
