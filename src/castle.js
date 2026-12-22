// The castle: what the home can become, and the rules for hanging things on its walls.
import { CASTLE_COUNTS, CATALOG, INDOOR_ITEMS, CASTLE_ITEMS, WALL_ITEMS, WALL_Y } from './data.js';
import { encloses, grow, intersects, rect } from './geometry.js';

const WALL_AREA = rect(84, 150, 780, 68);
// The great hall's two windows and two pillars.
export const WALL_BLOCKED = [rect(182, 150, 52, 68), rect(338, 150, 28, 68), rect(594, 150, 28, 68), rect(726, 150, 52, 68)];

export function validatedCastle(saved, defaults) {
  const result = { ...defaults };
  if (typeof saved !== 'object' || saved === null) return result;
  if (typeof saved.on === 'boolean') result.on = saved.on;
  for (const [key, count] of Object.entries(CASTLE_COUNTS)) {
    if (Number.isInteger(saved[key]) && saved[key] >= 0 && saved[key] < count) result[key] = saved[key];
  }
  return result;
}

// Mixed into Game.
export const castleMethods = {
  isCastleHall(place = this.room) {
    return place === 'house' && this.castle.on;
  },

  // Hangings stay saved in the cottage, they just aren't shown.
  isShown(data) {
    return !CATALOG[data.id].wall || this.castle.on;
  },

  // The decorating pictures offered in this room.
  catalogIds() {
    if (this.room !== 'house') return this.roomItems();
    return this.castle.on ? [...CASTLE_ITEMS, ...INDOOR_ITEMS] : INDOOR_ITEMS;
  },

  hangingIds() {
    return this.isCastleHall() ? WALL_ITEMS : [];
  },

  // `building` is false while loading, when a saved cottage may still hold hangings.
  canHang(data, building, place) {
    if (place !== 'house' || (building && !this.castle.on) || data.y !== WALL_Y || data.turn !== 0) return false;
    const area = grow(this.itemRect(data), -2);
    return encloses(WALL_AREA, area)
      && !WALL_BLOCKED.some((blocked) => intersects(blocked, area))
      && !this.decorations[place].some((other) => CATALOG[other.id].wall && intersects(grow(this.itemRect(other), -2), area));
  },

  toggleCastle() {
    this.cancelPlacement();
    this.castle.on = !this.castle.on;
    this.decorTab = 'items';
    this.catalogPage = 0;
    this.saveGame();
    this.refresh();
    this.notify(this.castle.on ? 'Your home is a castle now! Decorate it any way you like.' : 'Back to your cozy cottage.');
  },

  updateCastle(key, value) {
    this.castle[key] = value;
    this.saveGame();
    this.refresh();
  },
};
