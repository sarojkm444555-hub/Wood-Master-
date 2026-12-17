import { store } from "../core/store.js";
import { CONFIG } from "../core/config.js";
import { toast } from "../core/ui.js";
import { verifyLicense } from "./verify.js";

const DAY = 86400000;
let state = null;
let account = null;   // login gareko Google email (lowercase)
export const accountEmail = () => account;

const MESSAGES = {
  FORMAT: "Key ko format galat chha.",
  SIG: "Key galat chha (sign match hudaina).",
  ACCOUNT: "Yo key arko Google email ko ho. Key banaune bela diyeko email le login gara.",
  UPDATE: "Yo browser purano chha. Chrome/Safari/Firefox update garnuhos.",
  NOKEY: "App ma public key set gareko chhaina (developer le setup garnu parne).",
  EXPIRED: "Key ko muddat sakiyo.",
  CLOCK: "Device ko samay milena. Samay sahi garera app khol.",
};
export const licenseMessage = code => MESSAGES[code] || "Key verify bhayena.";

// App khuldaa ek patak. Premium, trial, expiry, clock tamper sabai yahi ma.
export async function refreshLicense(email = account) {
  account = email ? String(email).trim().toLowerCase() : null;
  const now = Date.now();
  const lastSeen = Date.parse(store.get("lastSeen", "")) || 0;
  const tampered = lastSeen > 0 && now < lastSeen - CONFIG.CLOCK_TOLERANCE_MS;
  if (!tampered) store.set("lastSeen", new Date(Math.max(now, lastSeen)).toISOString());

  let trialStart = store.get("trialStart", null);
  if (!trialStart) {
    trialStart = new Date(now).toISOString();
    store.set("trialStart", trialStart);
  }
  const trialEnd = Date.parse(trialStart) + CONFIG.TRIAL_DAYS * DAY;

  let license = null;
  let licenseError = null;
  const token = account ? store.get("license", null) : null;
  if (token) {
    try {
      license = await verifyLicense(token, account);
    } catch (e) {
      licenseError = e.message;
    }
  }
  const licenseEnd = license ? endOfDay(license.e) : 0;
  const licenseActive = licenseEnd > now;

  let mode = "normal";
  if (!tampered && licenseActive) mode = "premium";
  else if (!tampered && now <= trialEnd) mode = "trial";
  else if (license && !licenseActive) mode = "expired";

  state = {
    mode,
    tampered,
    premium: !tampered && (mode === "premium" || mode === "trial"),
    plan: license?.p || null,
    until: licenseActive ? new Date(licenseEnd) : null,
    trialEnd: new Date(trialEnd),
    licenseError,
    daysLeft: licenseActive ? Math.ceil((licenseEnd - now) / DAY) : 0
  };
  return state;
}

export const status = () => state;
export const isPremium = () => Boolean(state?.premium);

// Premium chaina bhane message dekhaune; true bhaye agadi jaana milchha
export function needPremium(feature) {
  if (isPremium()) return true;
  toast(`${feature} Premium ma matra chha.`);
  location.hash = "#/license";
  return false;
}

// Key activate: verify garera matra save garchha
export async function activate(token) {
  if (!account) throw new Error("Pahile login garnuhos.");
  const payload = await verifyLicense(String(token || "").trim(), account).catch(e => {
    throw new Error(licenseMessage(e.message));
  });
  if (endOfDay(payload.e) <= Date.now()) throw new Error(licenseMessage("EXPIRED"));
  if (!store.set("license", String(token).trim())) throw new Error("Save bhayena.");
  import("../sync/sync.js").then(s => s.saveLicense(String(token).trim())).catch(() => {});   // cloud ma: naya phone ma pani Premium aaucha
  await refreshLicense();
  return payload;
}

function endOfDay(isoDate) {
  const [y, m, d] = String(isoDate).split("-").map(Number);
  return new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
}
