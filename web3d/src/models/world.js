// Conversion between Godot pixels and three.js units, shared by all scene code.
import { GRID, HOME_RECT } from '../rules.js';

export { HOME_RECT };
export const toWorld = (p) => ({ x: (p.x - 480) / GRID, z: (p.y - 440) / GRID });
export const toPixels = (p) => ({ x: p.x * GRID + 480, y: p.z * GRID + 440 });
export const toWorldRect = (r) => {
  const a = toWorld(r);
  const b = toWorld({ x: r.x + r.w, y: r.y + r.h });
  return { x0: a.x, z0: a.z, x1: b.x, z1: b.z };
};
