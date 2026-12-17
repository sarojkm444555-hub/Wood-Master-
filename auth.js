import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { CONFIG } from "../core/config.js";
import { esc } from "../core/format.js";

// Firebase: config core/config.js ma. Pahilo patak online bhayera login garnu parchha.
const app = initializeApp(CONFIG.FIREBASE);
const auth = getAuth(app);
export const firebaseApp = app;
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

export const currentUser = () => auth.currentUser;

// Login/logout huda callback chalchha. Offline ma pahile login bhayeko session pani aaucha.
export function onUser(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function loginWithGoogle() {
  try {
    await signInWithPopup(auth, provider);
  } catch (e) {
    // Popup block bhayo bhane page nai Google ma jaancha, pachhi farkancha
    if (e.code === "auth/popup-blocked") return signInWithRedirect(auth, provider);
    throw e;
  }
}

// Login nabhaeko ko sahi karan dekhaune (sabai lai "internet" bhannu galat thiyo)
function loginProblem(e) {
  const code = e?.code || "";
  const text = {
    "auth/popup-closed-by-user": "Login cancel bhayo. Fari GOOGLE LE LOGIN thichnuhos.",
    "auth/cancelled-popup-request": "Login cancel bhayo. Fari GOOGLE LE LOGIN thichnuhos.",
    "auth/network-request-failed": "Internet chhaina ya kamjor chha. Jaanch garera fari prayas garnuhos.",
    "auth/unauthorized-domain": "Yo website Firebase ma allow gareko chhaina (developer le Authorized domains ma thapnu parne).",
    "auth/operation-not-supported-in-this-environment": "Yo browser ma login chaldaina. Chrome ma yo link kholnuhos (WhatsApp/Facebook bhitra ko browser hoina).",
    "auth/web-storage-unsupported": "Browser ko storage block chha. Incognito/Private mode band gari ya Chrome ma kholnuhos.",
    "auth/too-many-requests": "Dherai prayas bhayo. Kehi bela pachhi fari prayas garnuhos."
  }[code];
  return text || `Login bhayena${code ? ` (${code})` : ""}. Chrome ma kholera fari prayas garnuhos.`;
}

export async function logout() {
  await signOut(auth);
}

// Login screen: login nabhaei app mathi aaucha
export function showLogin(message = "") {
  let el = document.getElementById("login");
  if (!el) {
    el = document.createElement("div");
    el.id = "login";
    el.className = "lock show";
    document.body.append(el);
  }
  el.innerHTML = `
    <div class="lock-box">
      <p class="eyebrow">WOOD MASTER</p>
      <h2>Login गर्नुहोस्</h2>
      <p class="muted">App चलाउन Google account ले login गर्नुपर्छ।</p>
      <button type="button" class="primary" id="googleLogin">GOOGLE LE LOGIN</button>
      <p class="due" id="loginMsg">${esc(message)}</p>
    </div>`;
  el.querySelector("#googleLogin").onclick = async () => {
    try {
      await loginWithGoogle();
    } catch (e) {
      el.querySelector("#loginMsg").textContent = loginProblem(e);
    }
  };
}

export function hideLogin() {
  document.getElementById("login")?.remove();
}
