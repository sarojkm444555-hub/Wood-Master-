import { store } from "../core/store.js";
import { round2, uid } from "../core/format.js";

// Baki = total − paid − maaf. Sadhai yahi tarika, kahi arko ṭhaau ma hisaab chhaina.
export const remainingOf = c => Math.max(0, round2(c.total - c.paid - c.waived));
export const customers = () => store.get("customers", []);

const event = (type, amount, extra = {}) => ({ id: uid(), type, amount: round2(amount), date: new Date().toISOString(), ...extra });

// Ek customer badlaune ek mātra raasta. Galti bhaye string error farkaaincha.
function update(id, change) {
  const list = customers();
  const i = list.findIndex(c => c.id === id);
  if (i === -1) return { ok: false, msg: "Customer bhetiyena" };
  const next = change(list[i]);
  if (typeof next === "string") return { ok: false, msg: next };
  list[i] = { ...next, updatedAt: new Date().toISOString() };
  return store.set("customers", list) ? { ok: true } : { ok: false, msg: "" };
}

export const pay = (id, amount) => update(id, c => {
  const a = round2(amount);
  if (!(a > 0)) return "Payment rakam valid chaina";
  if (a > remainingOf(c)) return "Baki bhanda badi payment chhaina";
  return { ...c, paid: round2(c.paid + a), events: [event("payment", a), ...c.events] };
});

export const deletePayment = (id, eventId) => update(id, c => {
  const p = c.events.find(x => x.id === eventId && x.type === "payment");
  if (!p) return "Payment bhetiyena";
  return {
    ...c,
    paid: round2(c.paid - p.amount),
    events: [event("payment-deleted", p.amount, { ref: p.date }), ...c.events.filter(x => x.id !== eventId)]
  };
});

export const waive = id => update(id, c => {
  const left = remainingOf(c);
  if (left <= 0) return "Baki chhaina";
  return { ...c, waived: round2(c.waived + left), events: [event("waive", left), ...c.events] };
});

export const undoWaive = id => update(id, c => {
  if (!(c.waived > 0)) return "Maaf chhaina";
  return { ...c, waived: 0, events: [event("undo-waive", c.waived), ...c.events] };
});

// Baki sachyaune: kul pani milaaincha, ki bhane Summary sadhai mildo chha
export const adjust = (id, value) => update(id, c => {
  const next = round2(value);
  if (!(next >= 0)) return "Valid rakam lekhnuhos";
  const from = remainingOf(c);
  return {
    ...c,
    total: round2(c.paid + c.waived + next),
    events: [event("adjust", next, { from }), ...c.events]
  };
});

export const updateInfo = (id, { name, mobile }) => update(id, c => {
  if (!name.trim()) return "Naam lekhnuhos";
  if (!/^\d{10}$/.test(mobile)) return "10 digit mobile number lekhnuhos";
  return { ...c, name: name.trim(), mobile };
});

export const deleteCustomer = id => {
  const list = customers().filter(c => c.id !== id);
  return store.set("customers", list);
};

export const lastActivity = c =>
  [c.createdAt, ...c.events.map(e => e.date)].filter(Boolean).sort().pop();
