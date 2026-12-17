import { CONFIG } from "../core/config.js";
import { store, setMany } from "../core/store.js";
import { dayKey } from "../core/format.js";
import { migrateAll } from "../core/migrate.js";

// Backup: sabai data ek JSON ma (customer, wood, notes, rate)
export function makeBackup() {
  const data = {
    customers: store.get("customers", []),
    entries: store.get("entries", []),
    notes: store.get("notes", []),
    rates: store.get("rates", {})
  };
  return JSON.stringify({ app: "wood-master", version: CONFIG.APP_VERSION, schema: 2, date: new Date().toISOString(), data }, null, 2);
}

function backupFile() {
  return new File([makeBackup()], `wood-master-backup-${dayKey(new Date())}.json`, { type: "application/json" });
}

export function downloadBackup() {
  const file = backupFile();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  store.set("backupAt", new Date().toISOString());
}

// Phone ma: share sheet bata WhatsApp/Drive/Bluetooth. Chaina bhane download.
export async function shareBackup() {
  const file = backupFile();
  store.set("backupAt", new Date().toISOString());
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: "Wood Master backup" }); return "shared"; }
    catch (e) { if (e.name === "AbortError") return "cancelled"; }
  }
  downloadBackup();
  return "downloaded";
}

// Backup padhne. Merge garchha: purano kehi overwrite hudaina.
export function parseBackup(text) {
  const file = JSON.parse(text);
  if (file?.app !== "wood-master" || typeof file.data !== "object" || !file.data) throw new Error("not a backup");
  const m = migrateAll(file.data);
  const localIds = new Set(store.get("customers", []).map(c => c.id));
  const localNotes = new Set(store.get("notes", []).map(n => n.id));
  return {
    m,
    summary: {
      newCustomers: m.customers.filter(c => !localIds.has(c.id)).length,
      sameCustomers: m.customers.filter(c => localIds.has(c.id)).length,
      newNotes: m.notes.filter(n => !localNotes.has(n.id)).length
    }
  };
}

export function applyBackup({ m }) {
  const customers = store.get("customers", []);
  const ids = new Set(customers.map(c => c.id));
  const notes = store.get("notes", []);
  const noteIds = new Set(notes.map(n => n.id));
  const entries = store.get("entries", []);
  const entryIds = new Set(entries.map(e => e.id));
  return setMany([
    ["customers", [...customers, ...m.customers.filter(c => !ids.has(c.id))]],
    ["notes", [...notes, ...m.notes.filter(n => !noteIds.has(n.id))]],
    ["entries", [...entries, ...m.entries.filter(e => !entryIds.has(e.id))]],
    ["rates", { ...m.rates, ...store.get("rates", {}) }]
  ]);
}
