import { CONFIG } from "../core/config.js";
import { money, kb, shortDate } from "../core/format.js";
import { measureText } from "../core/formulas.js";
import { remainingOf } from "../baki/ledger.js";

const FONT = `"Nirmala UI", "Noto Sans Devanagari", "Segoe UI", Arial, sans-serif`;

const label = t => ({ payment: "Payment", "payment-deleted": "Payment hataiyo", waive: "Maaf", "undo-waive": "Maaf wapas", adjust: "Baki sachyaiyo" }[t] || t);

// Customer ko hisab PNG ma (poore history sahit)
export async function customerImage(c) {
  const left = remainingOf(c);
  const rows = [
    ["h", c.name],
    ["s", c.mobile ? `Mo. ${c.mobile}   ·   ${shortDate(c.createdAt)}` : shortDate(c.createdAt)],
    ["sep"],
    ["t", "Wood"],
    ...c.entries.map((e, i) => ["r", `#${i + 1}  ${CONFIG.WOOD[c.kind]?.label || ""}  ${measureText(e)}`, `${kb(e.result)} KB × ${c.rate} = ${money(e.result * c.rate)}`]),
    ["sep"],
    ["r", "Total KB", kb(c.totalKB)],
    ["r", "Kul rakam", money(c.total)],
    ["r", "Diyeko", money(c.paid)],
    ...(c.waived > 0 ? [["r", "Maaf", money(c.waived)]] : []),
    ["b", "Baki", money(left)],
    ["sep"],
    ["t", "Itihas"],
    ...[...c.events].sort((a, b) => new Date(a.date) - new Date(b.date)).map(e =>
      ["r", `${shortDate(e.date)}  ${label(e.type)}`, money(e.amount)])
  ];

  const W = 1080, PAD = 60, LH = 52;
  const height = PAD * 2 + rows.reduce((h, r) => h + (r[0] === "sep" ? 28 : r[0] === "h" ? 90 : LH), 0);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0d241d";
  ctx.fillRect(0, 0, W, height);

  let y = PAD;
  for (const r of rows) {
    if (r[0] === "h") { ctx.fillStyle = "#f4e1b2"; ctx.font = `700 56px ${FONT}`; ctx.fillText(r[1], PAD, y + 52); y += 90; }
    else if (r[0] === "s") { ctx.fillStyle = "#c3cfc7"; ctx.font = `400 34px ${FONT}`; ctx.fillText(r[1], PAD, y + 30); y += LH; }
    else if (r[0] === "sep") { ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.beginPath(); ctx.moveTo(PAD, y + 12); ctx.lineTo(W - PAD, y + 12); ctx.stroke(); y += 28; }
    else if (r[0] === "t") { ctx.fillStyle = "#e3c488"; ctx.font = `700 36px ${FONT}`; ctx.fillText(r[1], PAD, y + 34); y += LH; }
    else if (r[0] === "r") {
      ctx.fillStyle = "#f5f1e8"; ctx.font = `400 34px ${FONT}`; ctx.textAlign = "left"; ctx.fillText(r[1], PAD, y + 34);
      if (r[2]) { ctx.textAlign = "right"; ctx.fillText(r[2], W - PAD, y + 34); ctx.textAlign = "left"; }
      y += LH;
    }
    else if (r[0] === "b") {
      ctx.fillStyle = left > 0 ? "#ff9b94" : "#a6e3b0"; ctx.font = `800 44px ${FONT}`; ctx.fillText(r[1], PAD, y + 40);
      ctx.textAlign = "right"; ctx.fillText(r[2], W - PAD, y + 40); ctx.textAlign = "left"; y += 64;
    }
  }
  return new Promise(resolve => canvas.toBlob(resolve, "image/png"));
}

// PNG bata File banaune (pahile nai banaera rakhne)
export function makePhotoFile(c) {
  return customerImage(c).then(blob => new File([blob], `hisab-${c.id}.png`, { type: "image/png" }));
}

// Click bhitraine turunta share khol: await garey phone le rokchha
export function sharePhoto(file, title) {
  if (navigator.canShare?.({ files: [file] })) {
    return navigator.share({ files: [file], title }).then(() => "shared", e => (e.name === "AbortError" ? "cancelled" : "failed"));
  }
  return Promise.resolve("unsupported");
}

// Share support chhaina bhane download
export function downloadPhoto(file) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
