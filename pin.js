import { store } from "../core/store.js";

// PIN lock: SHA-256 (salt sanga). Premium ko feature.
async function hash(pin, salt) {
  const data = new TextEncoder().encode(salt + ":" + pin);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

export const hasPin = () => Boolean(store.get("settings", {}).pin);

export async function setPin(pin) {
  const salt = [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, "0")).join("");
  const settings = store.get("settings", {});
  return store.set("settings", { ...settings, pin: { salt, hash: await hash(pin, salt) } });
}

export function clearPin() {
  const settings = store.get("settings", {});
  delete settings.pin;
  return store.set("settings", settings);
}

export async function checkPin(pin) {
  const saved = store.get("settings", {}).pin;
  if (!saved) return true;
  return (await hash(pin, saved.salt)) === saved.hash;
}
