// Local ra cloud data milaune (network chhaina, testable)

// Customer: id anusar. Dubai ma bhaye pachhi update bhayeko jitchha. Customer kahile hatdaina.
export function mergeCustomers(local, cloud) {
  const map = new Map(local.map(c => [c.id, c]));
  for (const c of cloud) {
    const l = map.get(c.id);
    if (!l || String(c.updatedAt || "") > String(l.updatedAt || "")) map.set(c.id, c);
  }
  return [...map.values()].sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
}

const union = (a, b) => {
  const m = new Map(a.map(x => [x.id, x]));
  for (const x of b) if (!m.has(x.id)) m.set(x.id, x);
  return [...m.values()];
};

// Wood list, notes, rate: ek sath. Pachhi update bhayeko jitchha.
// localAt khali = local ma yo device ma kahile edit gareko chhaina (naya install ya purano data apanayeko)
export function mergeMisc(local, localAt, cloud, now = new Date().toISOString()) {
  if (!cloud) return { value: local, at: localAt || now, push: true };
  const c = { entries: cloud.entries || [], notes: cloud.notes || [], rates: cloud.rates || {} };
  if (!localAt) {
    const hasLocal = local.entries.length > 0 || local.notes.length > 0;
    return {
      value: { entries: union(c.entries, local.entries), notes: union(c.notes, local.notes), rates: { ...local.rates, ...c.rates } },
      at: hasLocal ? now : cloud.updatedAt,
      push: hasLocal
    };
  }
  if (String(cloud.updatedAt) > localAt) return { value: c, at: cloud.updatedAt, push: false };
  return { value: local, at: localAt, push: localAt > String(cloud.updatedAt) };
}
