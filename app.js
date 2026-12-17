import { store } from "./core/store.js";
import { loadAll } from "./core/migrate.js";
import { render } from "./core/router.js";
import { refreshLicense, isPremium } from "./license/state.js";
import { checkPin, hasPin } from "./license/pin.js";
import { applyWallpaper } from "./more/wallpaper.js";
import { applyGlass, initLight, glassOn } from "./effects/glass.js";
import { initNav } from "./effects/nav.js";

// Sabai screen ko registration (side effect)
import "./home/screen.js";
import "./calculator/calculator.js";
import "./baki/screen.js";
import "./detail/screen.js";
import "./baki/due.js";
import "./notes/screen.js";
import "./more/screen.js";
import "./more/wallpaper.js";
import "./license/screen.js";

const LOCK_AFTER_MS = 30000;
let hiddenAt = 0;

function lockIfNeeded() {
  if (isPremium() && hasPin()) document.getElementById("lock").classList.add("show");
}

function bindLock() {
  const lock = document.getElementById("lock");
  const input = document.getElementById("lockPin");
  lock.querySelector("form").onsubmit = async e => {
    e.preventDefault();
    if (await checkPin(input.value)) { lock.classList.remove("show"); input.value = ""; }
    else { input.value = ""; input.placeholder = "Galat PIN"; }
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt > LOCK_AFTER_MS) lockIfNeeded();
  });
}

function applyUserSettings() {
  const settings = store.get("settings", {});
  applyWallpaper(isPremium() ? settings.wallpaper || "forest" : "forest");
  applyGlass(isPremium() && glassOn(settings));
}

let enteredUid = null;
let started = false;

// Login bhayepachhi: yo account ko data load, cloud sanga mila, app dekhau
async function enter(user, sync) {
  if (enteredUid === user.uid) return;
  enteredUid = user.uid;
  store.setUser(user.uid);
  store.silent(() => { store.adoptLegacy(); loadAll(); });
  try {
    await Promise.race([sync.pullAll(user.uid), new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 8000))]);
  } catch (e) {
    console.warn("cloud sync skipped:", e.message);   // offline: ghar ko data le chalchha
  }
  sync.startSync(user.uid);
  await refreshLicense(user.email);   // Premium: yo Google email ko key anusar
  applyUserSettings();
  render();
  if (!started) { started = true; initNav(); }
  lockIfNeeded();
}

// Logout: screen khali, data nadekhaune
function leave(sync) {
  enteredUid = null;
  sync.stopSync();
  store.setUser(null);
  refreshLicense(null);
  document.getElementById("screen").replaceChildren();
  document.getElementById("lock").classList.remove("show");
}

function showOffline() {
  document.body.insertAdjacentHTML("beforeend",
    '<div class="lock show"><div class="lock-box"><p class="eyebrow">WOOD MASTER</p><p class="muted">App खोल्न internet चाहिन्छ। Connection जाँचेर फेरि खोल्नुहोस्।</p></div></div>');
}

(async function start() {
  await refreshLicense();
  initLight();
  bindLock();
  let auth, sync;
  try {
    [auth, sync] = await Promise.all([import("./auth/auth.js"), import("./sync/sync.js")]);
  } catch {
    showOffline();
    return;
  }
  auth.onUser(user => {
    if (user) enter(user, sync).then(auth.hideLogin);
    else { leave(sync); auth.showLogin(); }
  });
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js");
})();
