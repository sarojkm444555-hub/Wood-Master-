import { toast } from "./ui.js";
import { CONFIG } from "./config.js";

// Device ko key (sabai account ko lagi eutai): device ID, trial, clock. License chai account anusar.
const DEVICE_PREFIX = "wm_";
const DEVICE_KEYS = new Set(["device", "trialStart", "lastSeen", "adopted"]);
// Baaki sabai data account (Google uid) anusar alag: wm_u_<uid>_customers jasto
const LEGACY_KEYS = ["customers", "entries", "notes", "rates", "settings", "schema", "backupAt", "bakiRecords", "golaiRate", "chiranRate", "wallpaper", "glass"];
// Cloud ma jane data
const SYNCED_KEYS = new Set(["customers", "entries", "notes", "rates"]);
const MISC_KEYS = new Set(["entries", "notes", "rates"]);

let userPrefix = "wm_anon_";
let silent = false;
const hooks = [];

const nameOf = key => (DEVICE_KEYS.has(key) ? DEVICE_PREFIX : userPrefix) + key;

// Data badaliyepachhi: misc ko samaya yaad gar, sync ko hook chalau
function touched(keys) {
  if (silent) return;
  const synced = keys.filter(k => SYNCED_KEYS.has(k));
  if (!synced.length) return;
  if (synced.some(k => MISC_KEYS.has(k))) {
    try { localStorage.setItem(userPrefix + "miscAt", JSON.stringify(new Date().toISOString())); } catch { /* storage bharyo */ }
  }
  hooks.forEach(h => h(synced));
}

export const store = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(nameOf(key));
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },

  // true = saved, false = saved bhayena (message dekhincha)
  set(key, value) {
    try {
      localStorage.setItem(nameOf(key), JSON.stringify(value));
      touched([key]);
      return true;
    } catch {
      toast("SAVE NAHI HUA! Storage bharyo ya browser le block gareko.");
      return false;
    }
  },

  remove(key) {
    localStorage.removeItem(nameOf(key));
  },

  rate(kind) {
    const r = Number(this.get("rates", {})[kind]);
    return Number.isFinite(r) && r >= 0 ? r : CONFIG.DEFAULT_RATE;
  },

  setRate(kind, value) {
    return this.set("rates", { ...this.get("rates", {}), [kind]: value });
  },

  sizeKB() {
    let bytes = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith(DEVICE_PREFIX)) bytes += (localStorage.getItem(k) || "").length * 2;
    }
    return Math.round(bytes / 1024);
  },

  // Login pachhi: yo account ko data matra dekhincha. uid chhaina bhane khali.
  setUser(uid) {
    userPrefix = uid ? `wm_u_${uid}_` : "wm_anon_";
  },

  // Login aghi ko purano data (account bina) pahilo login garne account ko huncha. Ek patak matra.
  adoptLegacy() {
    if (localStorage.getItem(DEVICE_PREFIX + "adopted")) return;
    for (const k of LEGACY_KEYS) {
      const raw = localStorage.getItem(DEVICE_PREFIX + k);
      if (raw === null) continue;
      if (localStorage.getItem(userPrefix + k) === null) localStorage.setItem(userPrefix + k, raw);
      localStorage.removeItem(DEVICE_PREFIX + k);
    }
    localStorage.setItem(DEVICE_PREFIX + "adopted", "1");
  },

  // Yo bhitra ko lekhai cloud ma pathaudaina (migration, cloud bata aayeko data)
  silent(fn) {
    silent = true;
    try { return fn(); } finally { silent = false; }
  },

  onWrite(fn) {
    hooks.push(fn);
  }
};

// Dherai key ek saath: ek fail bhaye sabai purano ma farkaune
export function setMany(pairs) {
  const before = pairs.map(([k]) => [k, localStorage.getItem(nameOf(k))]);
  try {
    for (const [k, v] of pairs) localStorage.setItem(nameOf(k), JSON.stringify(v));
    touched(pairs.map(([k]) => k));
    return true;
  } catch {
    before.forEach(([k, v]) => {
      if (v === null) localStorage.removeItem(nameOf(k));
      else localStorage.setItem(nameOf(k), v);
    });
    toast("SAVE NAHI HUA! Storage bharyo. Kehi change gariyeko chhaina.");
    return false;
  }
}
