import { CONFIG } from "../core/config.js";
import { store, setMany } from "../core/store.js";
import { money, num, round2, uid, kb } from "../core/format.js";
import { payable } from "../core/formulas.js";
import { toast, enterFlow } from "../core/ui.js";
import { isPremium, needPremium } from "../license/state.js";

// Wood list bata customer save: naam, mobile, paid (khali = 0), maaf
export function openCustomerForm(box, kind, afterSave) {
  const entries = store.get("entries", []).filter(e => e.kind === kind);
  const totalKB = entries.reduce((s, e) => s + Number(e.result || 0), 0);

  box.innerHTML = `
    <form class="card form" novalidate>
      <p class="eyebrow">CUSTOMER DETAILS</p>
      <input name="customer" autocomplete="off" placeholder="Customer Name *" aria-label="Customer Name">
      <input name="mobile" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="10" autocomplete="off" placeholder="Mobile Number * (10 digit)" aria-label="Mobile Number">
      <input name="paid" type="number" min="0" step="any" inputmode="decimal" placeholder="Paid Amount (${CONFIG.CURRENCY}) - khali = 0" aria-label="Paid Amount">
      <div class="summary">
        <div><span>Total KB</span><strong>${kb(totalKB)}</strong></div>
        <div><span>Customer Payable</span><strong data-out="payable"></strong></div>
        <div><span>Remaining Baki</span><strong data-out="remaining"></strong></div>
      </div>
      <label class="check"><input name="waive" type="checkbox"> MAAF BAKI (bachi rakam maaf)</label>
      <button class="primary" type="submit">SAVE</button>
      <button class="secondary" type="button" data-cancel>CANCEL</button>
    </form>`;

  const form = box.querySelector("form");
  const f = form.elements;
  const calc = () => {
    const total = payable(totalKB * store.rate(kind));
    const paid = f.paid.value.trim() === "" ? 0 : num(f.paid.value);
    const left = Math.max(0, round2(total - (paid >= 0 ? paid : 0)));
    form.querySelector('[data-out="payable"]').textContent = money(total);
    form.querySelector('[data-out="remaining"]').textContent = money(f.waive.checked ? 0 : left);
  };
  form.addEventListener("input", calc);
  f.customer.addEventListener("blur", () => {
    f.customer.value = f.customer.value.replace(/(^|\s)\S/g, c => c.toUpperCase());
  });
  f.mobile.addEventListener("input", () => { f.mobile.value = f.mobile.value.replace(/\D/g, ""); });
  enterFlow([f.customer, f.mobile, f.paid], () => f.waive.focus());
  form.querySelector("[data-cancel]").onclick = () => box.replaceChildren();
  form.onsubmit = e => {
    e.preventDefault();
    saveCustomer(form, { kind, entries, totalKB }, afterSave);
  };
  calc();
  f.customer.focus();
}

function saveCustomer(form, { kind, entries, totalKB }, afterSave) {
  const f = form.elements;
  const name = f.customer.value.trim();
  const mobile = f.mobile.value.trim();
  const rate = store.rate(kind);
  const paidRaw = f.paid.value.trim() === "" ? 0 : num(f.paid.value);

  if (!name) return toast("Customer ko naam lekhnuhos");
  if (!/^\d{10}$/.test(mobile)) return toast("10 digit mobile number lekhnuhos");
  if (!(paidRaw >= 0 && Number.isFinite(paidRaw))) return toast("Valid paid rakam lekhnuhos");
  if (!entries.length) return toast("Wood entry chhaina");

  const total = payable(totalKB * rate);
  const paid = round2(paidRaw);
  if (paid > total) return toast("Paid, payable bhanda badi chha");

  const customers = store.get("customers", []);
  if (!isPremium() && customers.length >= CONFIG.NORMAL_CUSTOMER_LIMIT) {
    return needPremium(`Normal mode ma ${CONFIG.NORMAL_CUSTOMER_LIMIT} customer matra. Thap customer`);
  }

  const left = round2(total - paid);
  const waive = f.waive.checked && left > 0;
  if (waive && !confirm(`${money(left)} baki maaf garnu hunchha?`)) return;

  const now = new Date().toISOString();
  const events = [];
  if (paid > 0) events.push({ id: uid(), type: "payment", amount: paid, date: now });
  if (waive) events.push({ id: uid(), type: "waive", amount: left, date: now });

  const customer = {
    id: uid(), name, mobile, kind, rate,
    totalKB: Number(totalKB), total, paid,
    waived: waive ? left : 0,
    entries, events,
    createdAt: now, updatedAt: now, schema: 2
  };
  const pending = store.get("entries", []).filter(e => e.kind !== kind);
  if (!setMany([["customers", [customer, ...customers]], ["entries", pending]])) return;
  afterSave();
  toast("Customer saved!");
}
