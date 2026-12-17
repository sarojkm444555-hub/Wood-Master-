import { getFirestore, collection, getDocs, doc, getDoc, setDoc, writeBatch } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseApp } from "../auth/auth.js";
import { store } from "../core/store.js";
import { mergeCustomers, mergeMisc } from "./merge.js";

// Cloud: users/<uid>/customers/<id> ra users/<uid>/meta/misc (wood list, notes, rate)
const db = getFirestore(firebaseApp);
let uid = null;
let timer = null;
let hooked = false;

// Login pachhi: cloud ko data ghar ko data sanga milaune
export async function pullAll(userId) {
  uid = userId;
  const snap = await getDocs(collection(db, "users", uid, "customers"));
  const cloudCustomers = snap.docs.map(d => d.data());
  const metaSnap = await getDoc(doc(db, "users", uid, "meta", "misc"));
  const cloudMisc = metaSnap.exists() ? metaSnap.data() : null;

  const licSnap = await getDoc(doc(db, "users", uid, "meta", "license"));
  store.silent(() => {
    // Cloud ma bhayeko license (arko phone ma pani Premium aaos)
    if (licSnap.exists() && licSnap.data().token) store.set("license", licSnap.data().token);
    store.set("customers", mergeCustomers(store.get("customers", []), cloudCustomers));
    const local = { entries: store.get("entries", []), notes: store.get("notes", []), rates: store.get("rates", {}) };
    const m = mergeMisc(local, store.get("miscAt", ""), cloudMisc);
    store.set("entries", m.value.entries);
    store.set("notes", m.value.notes);
    store.set("rates", m.value.rates);
    store.set("miscAt", m.at);
    if (!m.push) store.set("syncedMiscAt", m.at);
    // Cloud ma bhayeko customer pahilai uploaded
    const map = { ...store.get("syncedMap", {}) };
    for (const c of cloudCustomers) map[c.id] = c.updatedAt;
    store.set("syncedMap", map);
  });
  pushAll().catch(e => console.warn("sync push failed", e));
}

// License key cloud ma rakhne (key sign gareko hunale kasaile nakkali banauna sakdaina)
export async function saveLicense(token) {
  if (!uid) return;
  await setDoc(doc(db, "users", uid, "meta", "license"), { token, at: new Date().toISOString() });
}

// Ghar ko naya/badaliyeko data cloud ma pathaune
export async function pushAll() {
  if (!uid) return;
  const map = { ...store.get("syncedMap", {}) };
  const dirty = store.get("customers", []).filter(c => map[c.id] !== c.updatedAt);
  for (let i = 0; i < dirty.length; i += 400) {
    const chunk = dirty.slice(i, i + 400);
    const batch = writeBatch(db);
    chunk.forEach(c => batch.set(doc(db, "users", uid, "customers", c.id), c));
    await batch.commit();
    chunk.forEach(c => { map[c.id] = c.updatedAt; });
  }
  const at = store.get("miscAt", "");
  if (at && at !== store.get("syncedMiscAt", "")) {
    await setDoc(doc(db, "users", uid, "meta", "misc"), {
      entries: store.get("entries", []), notes: store.get("notes", []), rates: store.get("rates", {}), updatedAt: at
    });
    store.silent(() => store.set("syncedMiscAt", at));
  }
  store.silent(() => { store.set("syncedMap", map); store.set("syncAt", new Date().toISOString()); });
}

function schedulePush() {
  clearTimeout(timer);
  timer = setTimeout(() => pushAll().catch(e => console.warn("sync push failed", e)), 1500);
}

// Login pachhi: data badaliyo bhane 1.5 sec pachhi cloud ma jancha
export function startSync(userId) {
  uid = userId;
  if (!hooked) {
    hooked = true;
    store.onWrite(schedulePush);
    window.addEventListener("online", schedulePush);
  }
}

export function stopSync() {
  clearTimeout(timer);
  uid = null;
}

// Logout aghi: baki data pathaune (5 sec sanma)
export async function flush() {
  clearTimeout(timer);
  await Promise.race([pushAll(), new Promise(resolve => setTimeout(resolve, 5000))]);
}
