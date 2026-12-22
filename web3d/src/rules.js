// Game rules in Godot pixel coordinates. No three.js, so Node can test them.
import { ITEMS, HANGINGS, DOORS, EMBLEMS, FLOOR_COLORS, WALL_COLORS, PAINT_COLORS, STONE_COLORS, ROOF_COLORS } from './catalog.js';

export const GRID = 32;
export const SPEED = 185;

export const rect = (x, y, w, h) => ({ x, y, w, h });
export const grow = (r, n) => rect(r.x - n, r.y - n, r.w + n * 2, r.h + n * 2);
// Same edge behavior as Godot's Rect2.
export const hasPoint = (r, p) => p.x >= r.x && p.y >= r.y && p.x < r.x + r.w && p.y < r.y + r.h;
export const intersects = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
export const encloses = (a, b) => b.x >= a.x && b.y >= a.y && b.x + b.w <= a.x + a.w && b.y + b.h <= a.y + a.h;

export const BOUNDS = { house: rect(96, 216, 768, 448), garden: rect(48, 144, 848, 544) };
export const HOME_RECT = rect(112, 165, 384, 218);
export const POND_RECT = rect(704, 144, 192, 192);
export const OBSTACLES = { house: [], garden: [HOME_RECT, POND_RECT] };
export const KEEP_CLEAR = { house: [rect(416, 600, 96, 64)], garden: [rect(400, 376, 96, 64)] };
export const SPAWN = { house: { x: 464, y: 632 }, garden: { x: 448, y: 416 } };

export const WALL_LENGTH = { back: 24, left: 14, right: 14 };
// Cells taken by the built-in windows (3-4, 19-20) and pillars (7, 16).
export const BLOCKED_CELLS = { back: [3, 4, 7, 16, 19, 20], left: [], right: [] };

export const STYLE_LIMITS = { floor: FLOOR_COLORS.length, wall: WALL_COLORS.length };
export const CASTLE_LIMITS = { stone: STONE_COLORS.length, roof: ROOF_COLORS.length, flag: PAINT_COLORS.length, emblem: EMBLEMS.length, door: DOORS.length };

export const snap = (p) => ({ x: Math.floor(p.x / GRID) * GRID + GRID / 2, y: Math.floor(p.y / GRID) * GRID + GRID / 2 });
export const makeItem = (id, x, y, turn = 0, color = -1) => ({ id, x, y, turn, color });

export function itemRect(data) {
  let [w, h] = ITEMS[data.id].size;
  if (data.turn % 2 === 1) [w, h] = [h, w];
  return rect(data.x - w / 2, data.y - h / 2, w, h);
}

export function canPlace(items, data, place = 'house', player = null) {
  const area = grow(itemRect(data), -2);
  if (!encloses(BOUNDS[place], area)) return false;
  if (OBSTACLES[place].some((o) => intersects(o, area))) return false;
  // Keep the doorway clear so decorating never locks the princess inside.
  if (KEEP_CLEAR[place].some((d) => intersects(area, d))) return false;
  if (!ITEMS[data.id].solid) return true;
  if (player && hasPoint(grow(area, 14), player)) return false;
  return !items.some((other) => ITEMS[other.id].solid && intersects(grow(itemRect(other), -2), area));
}

export function canWalk(items, place, pos) {
  if (!hasPoint(grow(BOUNDS[place], -12), pos)) return false;
  if (OBSTACLES[place].some((o) => hasPoint(grow(o, 12), pos))) return false;
  return !items.some((data) => ITEMS[data.id].solid && hasPoint(grow(itemRect(data), 10), pos));
}

export function canHang(hangings, data) {
  const width = HANGINGS[data.id]?.width;
  const length = WALL_LENGTH[data.wall];
  if (!width || !length || !Number.isInteger(data.u) || data.u < 0 || data.u + width > length) return false;
  if (BLOCKED_CELLS[data.wall].some((cell) => cell >= data.u && cell < data.u + width)) return false;
  return !hangings.some((o) => o.wall === data.wall && data.u < o.u + HANGINGS[o.id].width && o.u < data.u + width);
}

export function nearestOpen(items, place, pos) {
  let best = SPAWN[place];
  let distance = Infinity;
  const bounds = BOUNDS[place];
  for (let x = bounds.x + 8; x < bounds.x + bounds.w; x += 16) {
    for (let y = bounds.y + 8; y < bounds.y + bounds.h; y += 16) {
      const d = (x - pos.x) ** 2 + (y - pos.y) ** 2;
      if (d < distance && canWalk(items, place, { x, y })) {
        best = { x, y };
        distance = d;
      }
    }
  }
  return { ...best };
}

// One walking step; each axis is tried separately so she slides along furniture.
export function walkStep(items, place, pos, direction, delta) {
  const length = Math.hypot(direction.x, direction.y);
  if (!length) return pos;
  const step = (SPEED * delta) / length;
  let result = pos;
  let next = { x: result.x + direction.x * step, y: result.y };
  if (canWalk(items, place, next)) result = next;
  next = { x: result.x, y: result.y + direction.y * step };
  if (canWalk(items, place, next)) result = next;
  return result;
}

// The room a walking princess is stepping into, or null.
export function doorAt(place, pos, direction) {
  if (place === 'garden' && direction.y < 0 && hasPoint(rect(404, 376, 76, 40), pos)) return 'house';
  if (place === 'house' && direction.y > 0 && pos.y > 640 && Math.abs(pos.x - 464) < 44) return 'garden';
  return null;
}

export function createState() {
  return {
    house_style: { kind: 'cottage', floor: 0, wall: 0, castle: { stone: 0, roof: 0, flag: 0, emblem: 0, door: 0 } },
    decorations: {
      house: [makeItem('rug', 464, 432), makeItem('sofa', 464, 304), makeItem('table', 464, 432), makeItem('bed', 752, 288), makeItem('shelf', 240, 240), makeItem('plant', 816, 592), makeItem('lamp', 656, 240), makeItem('bathtub', 256, 560)],
    },
    wall_decorations: [],
    night: false,
    room: 'garden',
    player: { ...SPAWN.garden },
  };
}

const clone = (value) => JSON.parse(JSON.stringify(value));

// Holds the decoration being moved and the one-step undo.
export class Editor {
  constructor(state) {
    this.load(state);
  }

  load(state) {
    this.state = state;
    this.held = null;
    this.previous = null;
  }

  list(kind) {
    return kind === 'wall' ? this.state.wall_decorations : this.state.decorations.house;
  }

  remember() {
    this.previous = clone({ house: this.state.decorations.house, wall: this.state.wall_decorations });
  }

  fits(kind, data) {
    return kind === 'wall'
      ? canHang(this.list('wall'), data)
      : canPlace(this.list('floor'), data, 'house', this.state.room === 'house' ? this.state.player : null);
  }

  place(kind, data) {
    if (!this.fits(kind, data)) return false;
    // A move was already remembered when the item was picked up.
    if (!this.held) this.remember();
    this.list(kind).push({ ...data });
    this.held = null;
    return true;
  }

  pickUp(kind, index) {
    this.cancel();
    if (!this.list(kind)[index]) return null;
    this.remember();
    const [data] = this.list(kind).splice(index, 1);
    this.held = { kind, data };
    return data;
  }

  remove(kind, index) {
    this.cancel();
    if (!this.list(kind)[index]) return false;
    this.remember();
    this.list(kind).splice(index, 1);
    return true;
  }

  cancel() {
    if (!this.held) return;
    this.list(this.held.kind).push(this.held.data);
    this.held = null;
  }

  undo() {
    this.cancel();
    if (!this.previous) return false;
    this.state.decorations.house = this.previous.house;
    this.state.wall_decorations = this.previous.wall;
    this.previous = null;
    const { player, room } = this.state;
    if (room === 'house' && !canWalk(this.list('floor'), room, player)) this.state.player = nearestOpen(this.list('floor'), room, player);
    return true;
  }

  // What to save: a held item stays in the kingdom.
  snapshot() {
    const copy = clone(this.state);
    if (this.held) {
      const list = this.held.kind === 'wall' ? copy.wall_decorations : copy.decorations.house;
      list.push({ ...this.held.data });
    }
    return copy;
  }
}
