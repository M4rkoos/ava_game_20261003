// Points and rectangles. Helpers always return new objects.
export const v = (x, y) => ({ x, y });
export const add = (a, b) => v(a.x + b.x, a.y + b.y);
export const sub = (a, b) => v(a.x - b.x, a.y - b.y);
export const mul = (a, scale) => v(a.x * scale, a.y * scale);
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (value, low, high) => Math.min(Math.max(value, low), high);

export function normalize(a) {
  const length = Math.hypot(a.x, a.y);
  return length ? v(a.x / length, a.y / length) : v(0, 0);
}

export function moveToward(from, to, step) {
  const length = distance(from, to);
  return length <= step ? v(to.x, to.y) : add(from, mul(sub(to, from), step / length));
}

// Exact quarter turns, matching the four ways furniture can face.
export function quarterTurn(a, turns) {
  return [v(a.x, a.y), v(-a.y, a.x), v(-a.x, -a.y), v(a.y, -a.x)][turns % 4];
}

export const rect = (x, y, w, h) => ({ x, y, w, h });
export const rectAt = (corner, size) => rect(corner.x, corner.y, size.x, size.y);
export const grow = (r, by) => rect(r.x - by, r.y - by, r.w + by * 2, r.h + by * 2);
export const hasPoint = (r, p) => p.x >= r.x && p.y >= r.y && p.x < r.x + r.w && p.y < r.y + r.h;
export const intersects = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
export const encloses = (a, b) => b.x >= a.x && b.y >= a.y && b.x + b.w <= a.x + a.w && b.y + b.h <= a.y + a.h;
