// Glass on/off. Purano phone ma OFF bhayera chalaunu sajilo.
export function applyGlass(on) {
  document.documentElement.classList.toggle("no-glass", !on);
}

// Cursor/angula ko thau ma chamak (card ko background)
export function initLight() {
  const move = e => {
    const el = e.target.closest?.(".card, .secondary, .primary, .icon-button, .nav");
    if (!el) return;
    const box = el.getBoundingClientRect();
    el.style.setProperty("--lx", `${e.clientX - box.left}px`);
    el.style.setProperty("--ly", `${e.clientY - box.top}px`);
  };
  document.addEventListener("pointermove", move, { passive: true });
  document.addEventListener("pointerdown", move, { passive: true });
}

// Default: purano/kam RAM bhayeko phone ma glass OFF
export const glassOn = settings =>
  settings.glass ?? !(navigator.deviceMemory && navigator.deviceMemory <= 2);
