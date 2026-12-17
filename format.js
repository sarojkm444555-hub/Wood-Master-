import { CONFIG } from "./config.js";

export const esc = value =>
  String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const round2 = n => Math.round((Number(n) || 0) * 100) / 100;

const moneyFmt = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money = n => `${CONFIG.CURRENCY} ${moneyFmt.format(round2(n))}`;

export const kb = n => Number(n || 0).toFixed(4);

// Khali ya galat input = NaN
export const num = text => (String(text ?? "").trim() === "" ? NaN : Number(text));

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// Local date ko YYYY-MM-DD
export const dayKey = value => {
  const d = new Date(value);
  if (!value || Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const when = value => {
  const d = new Date(value);
  return !value || Number.isNaN(d.getTime()) ? "Time not available" : d.toLocaleString("en-IN");
};

export const shortDate = value => dayKey(value) || "-";
