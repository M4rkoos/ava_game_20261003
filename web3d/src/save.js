// Three save slots in localStorage (or any object with getItem and setItem).
import { ITEMS, HANGINGS, PAINT_COLORS } from './catalog.js';
import { STYLE_LIMITS, CASTLE_LIMITS, createState, canPlace, canHang, canWalk, nearestOpen, makeItem } from './rules.js';

const PREFIX = 'princess_petal_3d';
const FORMAT = 'princess-petal-3d';
export const SLOT_COUNT = 3;

const isIndex = (value, count) => Number.isInteger(value) && value >= 0 && value < count;
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isPaint = (value) => value === -1 || isIndex(value, PAINT_COLORS.length);

export const serialize = (state) => JSON.stringify({ format: FORMAT, version: 1, ...state });

// Returns a clean state, or null when the text is not a save this game can open.
export function parseSave(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isObject(data) || data.format !== FORMAT || data.version !== 1) return null;
  if (!isObject(data.house_style) || !Array.isArray(data.decorations?.house) || !Array.isArray(data.wall_decorations)) return null;

  const state = createState();
  const style = data.house_style;
  if (style.kind === 'castle' || style.kind === 'cottage') state.house_style.kind = style.kind;
  for (const [key, count] of Object.entries(STYLE_LIMITS)) {
    if (isIndex(style[key], count)) state.house_style[key] = style[key];
  }
  for (const [key, count] of Object.entries(CASTLE_LIMITS)) {
    if (isIndex(style.castle?.[key], count)) state.house_style.castle[key] = style.castle[key];
  }

  state.decorations.house = [];
  for (const entry of data.decorations.house) {
    if (!isObject(entry) || !Object.hasOwn(ITEMS, entry.id) || !isIndex(entry.turn, 4) || !isPaint(entry.color)) continue;
    if (!Number.isFinite(entry.x) || !Number.isFinite(entry.y)) continue;
    const clean = makeItem(entry.id, entry.x, entry.y, entry.turn, entry.color);
    if (canPlace(state.decorations.house, clean)) state.decorations.house.push(clean);
  }
  state.wall_decorations = [];
  for (const entry of data.wall_decorations) {
    if (!isObject(entry) || !Object.hasOwn(HANGINGS, entry.id) || !isPaint(entry.color)) continue;
    const clean = { id: entry.id, wall: entry.wall, u: entry.u, color: entry.color };
    if (['back', 'left', 'right'].includes(clean.wall) && canHang(state.wall_decorations, clean)) state.wall_decorations.push(clean);
  }

  state.night = data.night === true;
  if (data.room === 'house' || data.room === 'garden') state.room = data.room;
  const items = state.room === 'house' ? state.decorations.house : [];
  const player = data.player;
  const wanted = Number.isFinite(player?.x) && Number.isFinite(player?.y) ? { x: player.x, y: player.y } : state.player;
  state.player = canWalk(items, state.room, wanted) ? wanted : nearestOpen(items, state.room, wanted);
  return state;
}

export class Slots {
  constructor(storage) {
    this.storage = storage;
  }

  key(slot) {
    return `${PREFIX}_slot_${slot + 1}`;
  }

  // status is 'empty', 'ok' or 'corrupt'.
  read(slot) {
    let text;
    try {
      text = this.storage.getItem(this.key(slot));
    } catch {
      return { status: 'corrupt', state: null };
    }
    if (text === null) return { status: 'empty', state: null };
    const state = parseSave(text);
    return { status: state ? 'ok' : 'corrupt', state };
  }

  write(slot, state) {
    if (!isIndex(slot, SLOT_COUNT)) return false;
    try {
      this.storage.setItem(this.key(slot), serialize(state));
      return true;
    } catch {
      return false;
    }
  }

  get active() {
    try {
      const value = Number(this.storage.getItem(`${PREFIX}_active`));
      return isIndex(value, SLOT_COUNT) ? value : 0;
    } catch {
      return 0;
    }
  }

  set active(slot) {
    try {
      this.storage.setItem(`${PREFIX}_active`, String(slot));
    } catch {
      // The save itself reports storage problems.
    }
  }
}
