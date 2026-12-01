/** Pure grid clustering used by the map. Kept free of React so it can be unit-tested. */
export interface Pt { id: string; x: number; y: number }
export interface Cluster<T extends Pt> { key: string; x: number; y: number; items: T[] }

/**
 * 1) bucket points into grid cells, 2) merge any clusters whose centres are closer than 0.8 × cell, so bubbles never overlap
 * across cell borders. Item counts are always preserved.
 */
export function clusterPoints<T extends Pt>(points: T[], cell: number): Cluster<T>[] {
  if (cell <= 0) return points.map((p) => ({ key: p.id, x: p.x, y: p.y, items: [p] }));
  const grid = new Map<string, T[]>();
  for (const p of points) { const k = `${Math.floor(p.x / cell)}:${Math.floor(p.y / cell)}`; const a = grid.get(k); if (a) a.push(p); else grid.set(k, [p]); }
  let cl: Cluster<T>[] = [...grid.entries()].map(([key, items]) => ({ key, items, x: mean(items.map((p) => p.x)), y: mean(items.map((p) => p.y)) }));
  const min2 = (cell * 0.8) ** 2;
  for (let changed = true, guard = 0; changed && guard < 50; guard++) {
    changed = false;
    outer: for (let i = 0; i < cl.length; i++) for (let j = i + 1; j < cl.length; j++) {
      const dx = cl[i].x - cl[j].x, dy = cl[i].y - cl[j].y;
      if (dx * dx + dy * dy < min2) {
        const items = [...cl[i].items, ...cl[j].items];
        const w = (c: Cluster<T>) => c.items.length, tw = w(cl[i]) + w(cl[j]);
        cl = cl.filter((_, k) => k !== i && k !== j).concat({ key: `${cl[i].key}+${cl[j].key}`, items, x: (cl[i].x * w(cl[i]) + cl[j].x * w(cl[j])) / tw, y: (cl[i].y * w(cl[i]) + cl[j].y * w(cl[j])) / tw });
        changed = true; break outer;
      }
    }
  }
  return cl;
}
const mean = (a: number[]) => a.reduce((s, n) => s + n, 0) / a.length;
