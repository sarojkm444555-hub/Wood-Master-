import { route } from "../core/router.js";
import { heading } from "../core/ui.js";
import { money } from "../core/format.js";
import { customers, remainingOf } from "./ledger.js";
import { customerRow } from "./screen.js";

// Home ko "total baki" thichda: baki bhako customer matra
route("baki", page => {
  const list = customers()
    .filter(c => remainingOf(c) > 0)
    .sort((a, b) => remainingOf(b) - remainingOf(a));
  const due = list.reduce((s, c) => s + remainingOf(c), 0);
  page.innerHTML = `
    ${heading("Baki", "home")}
    <div class="card total"><small>Baki bhako customer: ${list.length} janaa</small><strong>${money(due)}</strong></div>
    <div class="stack">${list.map(customerRow).join("") || `<p class="empty">Kunai pani customer ko baki chhaina.</p>`}</div>`;
});
