// FORMULA: hisaab yahi file ma matra.
export const FORMULA = {
  golai: m => (m.length * m.thickness * m.thickness) / 2304,
  chiran: m => (m.length * m.thickness * m.width * (m.pieces || 1)) / 144
};

// Customer le tirnu parne rakam: agla poora rupaiya
export const payable = amount => (amount > 0 ? Math.ceil(amount - 1e-9) : 0);

export const measureText = e =>
  e.kind === "chiran"
    ? [e.length, e.thickness, e.width, e.pieces ?? 1].join(" × ")
    : [e.length, e.thickness, e.thickness].join(" × ");
