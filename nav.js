// Tala ko menu ko lens: active tab ma sarchha. Click/tap le navigate garchha.
export function initNav() {
  const nav = document.querySelector(".nav");
  const lens = nav.querySelector(".lens");
  const tabs = [...nav.querySelectorAll("[data-tab]")];

  const place = () => {
    const tab = tabs.find(t => t.classList.contains("active")) || tabs[0];
    lens.style.width = tab.offsetWidth + "px";
    lens.style.transform = `translateX(${tab.offsetLeft}px)`;
    lens.classList.toggle("visible", tabs.some(t => t.classList.contains("active")));
  };
  document.addEventListener("wm:navigate", place);
  window.addEventListener("resize", place);
  place();
}
