// PAGE BADALNA. Har screen route() le darta garchha.
const routes = {};
const ORDER = ["home", "calculator", "history", "notes"];
let lastIndex = -1;

export const route = (name, fn) => { routes[name] = fn; };

// Tab ko naam: kun tab highlight hune
const TAB_OF = { golai: "calculator", chiran: "calculator", customer: "home", baki: "home", more: "more", license: "more", wallpaper: "more" };

export function currentTab(name) {
  return TAB_OF[name] || name;
}

export function render() {
  const [name = "home", ...params] = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
  const screen = routes[name] ? name : "home";
  const root = document.getElementById("screen");
  const page = document.createElement("div");
  page.className = "page";

  const tab = currentTab(screen);
  const index = ORDER.indexOf(tab);
  if (lastIndex !== -1 && index !== -1 && index !== lastIndex) page.classList.add(index > lastIndex ? "from-right" : "from-left");
  if (index !== -1) lastIndex = index;

  root.replaceChildren(page);
  root.scrollTop = 0;
  routes[screen](page, params);
  document.querySelectorAll("[data-tab]").forEach(a => a.classList.toggle("active", a.dataset.tab === tab));
  document.dispatchEvent(new CustomEvent("wm:navigate"));
}

export const refresh = () => render();
window.addEventListener("hashchange", render);
