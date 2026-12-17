import { CONFIG } from "../core/config.js";
import { money, kb, when, shortDate } from "../core/format.js";
import { measureText } from "../core/formulas.js";
import { remainingOf } from "../baki/ledger.js";

const EVENT_LABEL = {
  payment: "Payment mila",
  "payment-deleted": "Payment hataiyo",
  waive: "Maaf",
  "undo-waive": "Maaf wapas",
  adjust: "Baki sachyaiyo"
};

// Customer ko poorai hisaab: rate, wood, payment, maaf, history sabai
export function customerText(c) {
  const left = remainingOf(c);
  const wood = c.entries.map((e, i) =>
    `#${i + 1} ${CONFIG.WOOD[c.kind]?.label || ""} ${measureText(e)} = ${kb(e.result)} KB × ${c.rate} = ${money(e.result * c.rate)}`);
  const history = [...c.events].sort((a, b) => new Date(a.date) - new Date(b.date)).map(e => {
    const extra = e.type === "adjust" ? ` (${money(e.from)} → ${money(e.amount)})` : "";
    return `• ${shortDate(e.date)}  ${EVENT_LABEL[e.type] || e.type}: ${money(e.amount)}${extra}`;
  });
  return [
    `*${c.name}*`,
    c.mobile ? `Mo. ${c.mobile}` : "",
    `Date: ${shortDate(c.createdAt)}`,
    "",
    "*Wood*",
    ...wood,
    "",
    `Total KB: ${kb(c.totalKB)}`,
    `Rate: ${c.rate} per KB`,
    `Kul rakam: ${money(c.total)}`,
    `Diyeko: ${money(c.paid)}`,
    c.waived > 0 ? `Maaf: ${money(c.waived)}` : "",
    `*Baki: ${money(left)}*`,
    "",
    history.length ? "*Payment/Baki itihas*" : "",
    ...history,
    "",
    `— ${CONFIG.APP_NAME || "Wood Master"}`
  ].filter((line, i, arr) => !(line === "" && arr[i - 1] === "")).join("\n");
}

// Share sheet kholne; chhaina bhane clipboard
export async function shareText(c) {
  const text = customerText(c);
  if (navigator.share) {
    try { await navigator.share({ title: c.name, text }); return "shared"; }
    catch (e) { if (e.name === "AbortError") return "cancelled"; }
  }
  try { await navigator.clipboard.writeText(text); return "copied"; }
  catch { return "failed"; }
}
