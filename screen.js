import { store } from "../core/store.js";
import { route, refresh } from "../core/router.js";
import { heading, toast } from "../core/ui.js";
import { esc, when, uid } from "../core/format.js";

route("notes", page => {
  const notes = store.get("notes", []);
  page.innerHTML = `
    ${heading("Notes")}
    <form class="card form" id="noteForm" novalidate>
      <label>Customer / Note naam *<input name="title" autocomplete="off"></label>
      <label>Mobile (optional)<input name="phone" type="tel" inputmode="numeric" maxlength="15"></label>
      <label>Notes / Naap<textarea name="body" rows="4"></textarea></label>
      <button class="primary">SAVE NOTE</button>
    </form>
    <div class="stack">${notes.map((n, i) => `
      <article class="card">
        <div class="row"><strong>${esc(n.title)}</strong>
          <button type="button" class="delete" data-index="${i}" aria-label="Delete">×</button></div>
        ${n.phone ? `<small>Mo. ${esc(n.phone)}</small>` : ""}
        <p class="note-body">${esc(n.body || "No details")}</p>
        <small>${esc(when(n.date))}</small>
      </article>`).join("") || `<p class="empty">Abhi koi note chhaina.</p>`}</div>`;

  page.querySelector("#noteForm").onsubmit = e => {
    e.preventDefault();
    const f = e.target.elements;
    const title = f.title.value.trim();
    if (!title) return toast("Note ko naam lekhnuhos");
    const ok = store.set("notes", [{ id: uid(), title, phone: f.phone.value.trim(), body: f.body.value.trim(), date: new Date().toISOString() }, ...notes]);
    if (ok) { refresh(); toast("Note saved"); }
  };
  page.querySelectorAll("[data-index]").forEach(btn => btn.onclick = () => {
    if (!confirm("Ye note delete garne?")) return;
    const all = store.get("notes", []);
    all.splice(Number(btn.dataset.index), 1);
    if (store.set("notes", all)) refresh();
  });
});
