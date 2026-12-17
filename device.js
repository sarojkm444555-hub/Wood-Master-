import { store } from "../core/store.js";

// Yo browser/phone ko unique ID. Key yahi ID sanga bandhincha.
export function deviceId() {
  let id = store.get("device", null);
  if (!id) {
    const hex = [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
    id = "WM-" + hex.match(/.{4}/g).join("-");
    store.set("device", id);
  }
  return id;
}
