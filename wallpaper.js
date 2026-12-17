import { store } from "../core/store.js";
import { route } from "../core/router.js";
import { heading, toast } from "../core/ui.js";
import { esc } from "../core/format.js";
import { needPremium } from "../license/state.js";

export const PRESETS = {
  forest: ["Forest Green", "#163f31", "#081b16"],
  gold: ["Golden Wood", "#80602e", "#17170f"],
  night: ["Midnight", "#283848", "#101820"],
  earth: ["Earth Brown", "#76553b", "#292016"],
  ocean: ["Deep Ocean", "#075985", "#082f49"],
  rose: ["Rose", "#9f456a", "#39152c"]
};

export function applyWallpaper(value) {
  const preset = PRESETS[value];
  if (preset) document.body.style.background = `linear-gradient(135deg, ${preset[1]}, ${preset[2]}) fixed`;
  else if (/^data:image\/(jpeg|png);base64,/.test(value || "")) document.body.style.background = `linear-gradient(#0008, #0008), url("${value}") center / cover fixed`;
}

// Photo ko chhoto garna (storage bachaaun)
function shrink(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1080 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("bad image")); };
    img.src = url;
  });
}

route("wallpaper", page => {
  if (!needPremium("Wallpaper")) return;
  page.innerHTML = `
    ${heading("Wallpaper", "more")}
    <div class="tiles">
      ${Object.entries(PRESETS).map(([id, [name, a, b]]) =>
        `<button type="button" class="swatch" data-id="${id}" style="background:linear-gradient(135deg,${a},${b})">${esc(name)}</button>`).join("")}
    </div>
    <label class="card">Aafno photo lagaunuhos<input type="file" accept="image/*" id="photo"></label>`;

  const use = value => {
    const settings = store.get("settings", {});
    if (!store.set("settings", { ...settings, wallpaper: value })) return;
    applyWallpaper(value);
    toast("Wallpaper applied!");
  };
  page.querySelectorAll("[data-id]").forEach(b => b.onclick = () => use(b.dataset.id));
  page.querySelector("#photo").onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    try { use(await shrink(file)); }
    catch { toast("Ye photo khulena"); }
  };
});
