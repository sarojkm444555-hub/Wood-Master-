import { store, setMany } from "./store.js";
import { CONFIG } from "./config.js";
import { round2, uid } from "./format.js";

const SCHEMA = 2;

// Purano (v1) customer record lai naya ma badalne. Baki = total − paid − maaf, sadhai.
export function migrateCustomer(raw) {
  if (raw.schema === SCHEMA) return raw;
  const kind = /chiran/i.test(raw.type || "") || raw.kind === "chiran" ? "chiran" : "golai";
  const paid = round2(raw.paidAmount ?? raw.paid ?? 0);
  const waived = round2(raw.waivedAmount ?? raw.waived ?? 0);
  const legacyLeft = raw.status === "waived" ? 0 : round2(raw.remainingAmount ?? raw.remaining ?? raw.baki ?? 0);
  const remaining = Math.max(0, legacyLeft);
  const entries = (raw.entries || []).map(e => ({
    id: e.id ?? uid(), kind,
    length: e.length, thickness: e.thickness, width: e.width, pieces: e.pieces ?? 1,
    result: Number(e.result || 0), date: e.date || raw.date
  }));
  const events = [
    ...(raw.paymentHistory || []).map(h => ({ id: uid(), type: "payment", amount: round2(h.amount), date: h.date })),
    ...(raw.waiverHistory || []).map(h => ({ id: uid(), type: "waive", amount: round2(h.amount), date: h.date })),
    ...(raw.bakiHistory || []).map(h => ({ id: uid(), type: "adjust", amount: round2(h.newAmount), from: round2(h.oldAmount), date: h.date }))
  ];
  return {
    id: String(raw.id ?? uid()),
    name: String(raw.customerName || raw.name || "Customer").trim(),
    mobile: String(raw.mobile || raw.phone || ""),
    kind,
    rate: round2(raw.rate ?? CONFIG.DEFAULT_RATE),
    totalKB: Number(raw.totalKB || entries.reduce((s, e) => s + e.result, 0)),
    total: round2(paid + waived + remaining),   // purano data ko galti yahi sudharincha
    paid, waived, entries, events,
    createdAt: raw.date || new Date().toISOString(),
    updatedAt: raw.date || new Date().toISOString(),
    schema: SCHEMA
  };
}

// Purano ya naya data object -> sabai list
export function migrateAll(data) {
  const seen = new Set();
  const customers = [...(data.customers || []), ...(data.bakiRecords || [])].map(raw => {
    const c = migrateCustomer(raw);
    if (seen.has(c.id)) c.id = uid();
    seen.add(c.id);
    return c;
  });
  const entries = (data.entries || []).map(e => ({
    id: e.id ?? uid(),
    kind: /chiran/i.test(e.type || "") || e.kind === "chiran" ? "chiran" : "golai",
    length: e.length, thickness: e.thickness, width: e.width, pieces: e.pieces ?? 1,
    result: Number(e.result || 0), date: e.date || new Date().toISOString()
  }));
  const notes = (data.notes || []).map(n => ({
    id: String(n.id ?? uid()), title: n.title || "", phone: n.phone || "", body: n.body || "", date: n.date || new Date().toISOString()
  }));
  const rates = {
    golai: Number(data.rates?.golai ?? data.golaiRate ?? CONFIG.DEFAULT_RATE),
    chiran: Number(data.rates?.chiran ?? data.chiranRate ?? CONFIG.DEFAULT_RATE)
  };
  return { customers, entries, notes, rates };
}

// App khuldaa ek patak: purano data bhae naya ma badalne
export function loadAll() {
  if (store.get("schema", 0) !== SCHEMA) {
    const legacy = {
      customers: store.get("customers", []),
      bakiRecords: store.get("bakiRecords", []),
      entries: store.get("entries", []),
      notes: store.get("notes", []),
      golaiRate: store.get("golaiRate", null),
      chiranRate: store.get("chiranRate", null)
    };
    const m = migrateAll(legacy);
    const settings = store.get("settings", {});
    const legacyWall = store.get("wallpaper", null);
    const legacyGlass = store.get("glass", null);
    setMany([
      ["customers", m.customers], ["entries", m.entries], ["notes", m.notes], ["rates", m.rates],
      ["settings", { ...settings, wallpaper: settings.wallpaper ?? legacyWall ?? "forest", glass: settings.glass ?? legacyGlass ?? undefined }],
      ["schema", SCHEMA]
    ]);
    ["bakiRecords", "golaiRate", "chiranRate", "wallpaper", "glass"].forEach(k => store.remove(k));
  }
  return {
    customers: store.get("customers", []),
    entries: store.get("entries", []),
    notes: store.get("notes", []),
    rates: store.get("rates", {})
  };
}
