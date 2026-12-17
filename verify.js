import { CONFIG } from "../core/config.js";

const b64uToBytes = s => {
  let t = s.replace(/-/g, "+").replace(/_/g, "/");
  while (t.length % 4) t += "=";
  return Uint8Array.from(atob(t), c => c.charCodeAt(0));
};

// Token: WM1.<payload base64url>.<signature base64url>
// Payload: {"a": Google email (lowercase), "p": plan, "e": "YYYY-MM-DD" (aakhri din)}
// Error ko code: FORMAT, SIG, ACCOUNT, UPDATE, NOKEY
export async function verifyLicense(token, email) {
  if (!CONFIG.PUBLIC_KEY || CONFIG.PUBLIC_KEY.startsWith("REPLACE")) throw new Error("NOKEY");
  const parts = String(token || "").trim().split(".");
  if (parts.length !== 3 || parts[0] !== "WM1") throw new Error("FORMAT");
  if (!crypto?.subtle) throw new Error("UPDATE");

  let key;
  try {
    key = await crypto.subtle.importKey("raw", b64uToBytes(CONFIG.PUBLIC_KEY), { name: "Ed25519" }, false, ["verify"]);
  } catch {
    throw new Error("UPDATE");
  }
  const body = b64uToBytes(parts[1]);
  const ok = await crypto.subtle.verify("Ed25519", key, b64uToBytes(parts[2]), body);
  if (!ok) throw new Error("SIG");

  const payload = JSON.parse(new TextDecoder().decode(body));
  if (!email || payload.a !== String(email).trim().toLowerCase()) throw new Error("ACCOUNT");
  return payload;
}
