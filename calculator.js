import { CONFIG } from "../core/config.js";
import { store } from "../core/store.js";
import { route, refresh } from "../core/router.js";
import { heading, toast, enterFlow } from "../core/ui.js";
import { esc, num, money, kb, uid } from "../core/format.js";
import { FORMULA, payable, measureText } from "../core/formulas.js";
import { openCustomerForm } from "../customer/form.js";

route("calculator", page => {
  page.innerHTML = heading("Wood Calculator") + Object.entries(CONFIG.WOOD).map(([kind, w]) =>
    `<a class="card choice" href="#/${kind}"><strong>${esc(w.label.toUpperCase())}</strong><small>${esc(w.hint)}</small></a>`).join("");
});

for (const kind of Object.keys(CONFIG.WOOD)) {
  route(kind, page => woodScreen(page, kind));
}

function woodScreen(page, kind) {
  const w = CONFIG.WOOD[kind];
  page.innerHTML = `
    ${heading(w.label, "calculator")}
    <label class="rate">Rate per KB (${CONFIG.CURRENCY})
      <input id="rate" type="number" min="0" step="any" inputmode="decimal" value="${store.rate(kind)}"></label>
    <form class="card form" id="measure" novalidate>
      ${w.fields.map(f => `<label>${esc(f.label)}<input name="${f.name}" type="number" min="0" step="any" inputmode="decimal"></label>`).join("")}
      <button class="primary">ADD WOOD</button>
    </form>
    <div id="pending" class="stack"></div>`;

  const form = page.querySelector("#measure");
  const box = page.querySelector("#pending");
  const rateInput = page.querySelector("#rate");

  rateInput.onchange = () => {
    const r = num(rateInput.value);
    if (!(r >= 0 && Number.isFinite(r))) { rateInput.value = store.rate(kind); return toast("Valid rate lekhnuhos"); }
    if (store.setRate(kind, r)) refresh();
  };

  enterFlow([...form.querySelectorAll("input")], () => form.requestSubmit());
  form.onsubmit = e => {
    e.preventDefault();
    const m = {};
    for (const f of w.fields) {
      const v = num(form.querySelector(`[name="${f.name}"]`).value);
      if (f.optional && Number.isNaN(v)) { m[f.name] = 1; continue; }
      if (!(v > 0 && Number.isFinite(v))) return toast("Valid measurement lekhnuhos");
      m[f.name] = v;
    }
    if (m.pieces !== undefined && !Number.isInteger(m.pieces)) return toast("Pieces poora number hunuparchha");
    const entry = { id: uid(), kind, ...m, result: FORMULA[kind](m), date: new Date().toISOString() };
    if (!store.set("entries", [entry, ...store.get("entries", [])])) return;
    form.reset();
    refresh();
    document.querySelector("#measure input")?.focus();
    toast("Wood saved!");
  };

  renderPending(box, kind);
}

function renderPending(box, kind) {
  const rate = store.rate(kind);
  const rows = store.get("entries", []).map((e, index) => ({ e, index })).filter(x => x.e.kind === kind);
  if (!rows.length) { box.innerHTML = `<p class="empty">Wood entry chhaina.</p>`; return; }

  const totalKB = rows.reduce((s, x) => s + Number(x.e.result || 0), 0);
  const calculated = totalKB * rate;
  box.innerHTML = `
    <div class="card">
      ${rows.map((x, i) => `
        <div class="row">
          <div><strong>#${rows.length - i} | ${esc(measureText(x.e))}</strong>
            <small>${kb(x.e.result)} KB × ${rate} = ${money(x.e.result * rate)}</small></div>
          <button type="button" class="delete" data-index="${x.index}" aria-label="Delete">×</button>
        </div>`).join("")}
    </div>
    <div class="card summary">
      <div><span>Total KB</span><strong>${kb(totalKB)}</strong></div>
      <div><span>Calculated Amount</span><strong>${money(calculated)}</strong></div>
      <div><span>Customer Amount</span><strong>${money(payable(calculated))}</strong></div>
    </div>
    <button type="button" class="primary" id="saveCustomer">SAVE CUSTOMER</button>
    <div id="customerBox"></div>`;

  box.querySelectorAll("[data-index]").forEach(btn => btn.onclick = () => {
    if (!confirm("Ye entry delete garne?")) return;
    const all = store.get("entries", []);
    all.splice(Number(btn.dataset.index), 1);
    if (store.set("entries", all)) refresh();
  });
  box.querySelector("#saveCustomer").onclick = () =>
    openCustomerForm(box.querySelector("#customerBox"), kind, refresh);
}
