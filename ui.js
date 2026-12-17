import { esc } from "./format.js";

export const heading = (title, back = "home") =>
  `<div class="heading"><a class="icon-button" href="#/${back}" aria-label="Back">‹</a><h2>${esc(title)}</h2></div>`;

let toastTimer;
export function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
}

// Enter dabaepachhi agadiko box ma; aakhri box ma done()
export function enterFlow(elements, done) {
  elements.forEach((el, i) => el.addEventListener("keydown", e => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (e.repeat) return;
    if (i < elements.length - 1) elements[i + 1].focus();
    else done();
  }));
}
