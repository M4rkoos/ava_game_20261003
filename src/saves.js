// Three kingdoms in browser storage, plus careful reading of older or damaged saves.
import {
  ACCESSORIES, CATALOG, COLLAR_STYLES, DEFAULT_OUTFIT, DEFAULT_PET, DRESS_COLORS, DRESS_STYLES, FLOOR_COLORS, HAIRSTYLES, HAIR_COLORS, PET_COLORS, PET_NAME_LIMIT, PET_PATTERNS, PET_TYPES, ROOMS, SKIN_COLORS, VILLAGER_NAMES, WALL_COLORS,
} from './data.js';
import { validatedCastle } from './castle.js';
import { v } from './geometry.js';
import { STEPS_DECK } from './pool.js';

const SAVE_PREFIX = 'princess_petal_slot_';
const ACTIVE_SLOT = 'princess_petal_active_slot';
export const SAVE_VERSION = 3;
export const SLOT_COUNT = 3;

export const OUTFIT_COUNTS = { dress: DRESS_COLORS.length, hair: HAIR_COLORS.length, skin: SKIN_COLORS.length, hairstyle: HAIRSTYLES.length, dress_style: DRESS_STYLES.length, accessory: ACCESSORIES.length };
export const PET_COUNTS = { type: PET_TYPES.length, color: PET_COLORS.length, pattern: PET_PATTERNS.length, collar_color: DRESS_COLORS.length, collar_style: COLLAR_STYLES.length };

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const validIndex = (value, count) => Number.isInteger(value) && value >= 0 && value < count;
const clone = (value) => structuredClone(value);

export function cleanName(value, fallback = 'Petal') {
  const visible = Array.from(value).filter((character) => {
    const code = character.codePointAt(0);
    return code >= 32 && code !== 127 && code !== 0x2028 && code !== 0x2029;
  }).join('').trim();
  return Array.from(visible).slice(0, PET_NAME_LIMIT).join('') || fallback;
}

export function validatedOutfit(saved, defaults = DEFAULT_OUTFIT) {
  const result = { ...defaults };
  if (!isObject(saved)) return result;
  for (const [key, count] of Object.entries(OUTFIT_COUNTS)) {
    if (validIndex(saved[key], count)) result[key] = saved[key];
  }
  if (typeof saved.crown === 'boolean') {
    result.crown = saved.crown;
    if (!('accessory' in saved)) result.accessory = saved.crown ? 1 : 0;
  }
  return result;
}

export function validatedPet(saved, defaults = DEFAULT_PET) {
  const result = { ...defaults };
  if (!isObject(saved)) return result;
  for (const [key, count] of Object.entries(PET_COUNTS)) {
    if (validIndex(saved[key], count)) result[key] = saved[key];
  }
  if (typeof saved.enabled === 'boolean') result.enabled = saved.enabled;
  if (typeof saved.name === 'string') result.name = cleanName(saved.name);
  return result;
}

function parseSave(raw) {
  try {
    const data = JSON.parse(raw);
    return isObject(data) && validIndex(data.version, SAVE_VERSION + 1) && data.version >= 1 ? data : null;
  } catch {
    return null;
  }
}

function isKingdom(data) {
  return Boolean(data) && isObject(data.outfit) && isObject(data.house_style) && isObject(data.decorations)
    && Array.isArray(data.decorations.house) && Array.isArray(data.decorations.garden)
    && (!('community' in data.decorations) || Array.isArray(data.decorations.community));
}

function applyStyle(target, saved) {
  if (!isObject(saved)) return;
  if (validIndex(saved.floor, FLOOR_COLORS.length)) target.floor = saved.floor;
  if (validIndex(saved.wall, WALL_COLORS.length)) target.wall = saved.wall;
}

// Mixed into Game. `this.storage` is localStorage, or a stand-in for tests.
export const saveMethods = {
  slotKey(slot) {
    return `${SAVE_PREFIX}${slot + 1}`;
  },

  slotExists(slot) {
    return this.storage.getItem(this.slotKey(slot)) !== null;
  },

  readSlot(slot) {
    return parseSave(this.storage.getItem(this.slotKey(slot)));
  },

  writeSlot(slot, data) {
    try {
      this.storage.setItem(this.slotKey(slot), JSON.stringify(data));
      return true;
    } catch {
      this.notify("Couldn't save. This browser's storage is full or turned off. Your previous save is still safe.");
      return false;
    }
  },

  setupSaveSlots() {
    const saved = Number(this.storage.getItem(ACTIVE_SLOT) ?? 0);
    this.activeSlot = validIndex(saved, SLOT_COUNT) && this.slotExists(saved) ? saved : 0;
  },

  rememberSlot() {
    try {
      this.storage.setItem(ACTIVE_SLOT, String(this.activeSlot));
    } catch {
      // The kingdom itself is saved; the next visit just opens another slot first.
    }
    this.autosaveTimer = 0;
  },

  saveSnapshot() {
    const decorations = clone(this.decorations);
    if (this.heldOriginal) decorations[this.room].push({ ...this.heldOriginal });
    return clone({
      version: SAVE_VERSION, princess_name: this.princessName, outfit: this.outfit, villagers: this.villagerProfiles, house_style: this.houseStyle,
      community_style: this.communityStyle, castle: this.castle, decorations, night: this.night, pet: this.pet, room: this.room, player: this.swim ? STEPS_DECK : this.playerPos,
    });
  },

  saveGame() {
    return this.autosaveAllowed && this.writeSlot(this.activeSlot, this.saveSnapshot());
  },

  saveToSlot(slot) {
    if (!validIndex(slot, SLOT_COUNT)) return false;
    this.cancelPlacement();
    if (slot !== this.activeSlot && this.autosaveAllowed && !this.saveGame()) return false;
    if (!this.writeSlot(slot, this.saveSnapshot())) return false;
    this.activeSlot = slot;
    this.autosaveAllowed = true;
    this.rememberSlot();
    this.refresh();
    this.notify(`Saved to slot ${slot + 1}.`);
    return true;
  },

  loadSlot(slot) {
    if (!validIndex(slot, SLOT_COUNT)) return false;
    const data = this.readSlot(slot);
    if (!isKingdom(data)) {
      this.notify("That slot couldn't be opened. Your current kingdom is still here.");
      return false;
    }
    this.cancelPlacement();
    // Save the outgoing kingdom, but don't overwrite the same slot before loading it.
    if (slot !== this.activeSlot && this.autosaveAllowed && !this.saveGame()) return false;
    this.resetKingdom();
    this.activeSlot = slot;
    this.loadGame(data);
    this.autosaveAllowed = true;
    this.finishLoading();
    this.notify(`Opened slot ${slot + 1}.`);
    return true;
  },

  newSlot(slot) {
    if (!validIndex(slot, SLOT_COUNT) || this.slotExists(slot)) return false;
    this.cancelPlacement();
    if (this.autosaveAllowed && !this.saveGame()) return false;
    // Keep the outgoing kingdom so a failed first write can restore it.
    const previous = this.saveSnapshot();
    this.resetKingdom();
    if (!this.writeSlot(slot, this.saveSnapshot())) {
      this.loadGame(previous);
      this.finishLoading();
      return false;
    }
    this.activeSlot = slot;
    this.autosaveAllowed = true;
    this.finishLoading();
    this.notify(`A new little kingdom in slot ${slot + 1}!`);
    return true;
  },

  // Bring a save file from another computer, or an older edition of the game, into a slot.
  importSave(slot, text) {
    const data = parseSave(text);
    if (!validIndex(slot, SLOT_COUNT) || !isKingdom(data)) {
      this.notify("That file isn't a Princess Petal kingdom. Nothing was changed.");
      return false;
    }
    return this.writeSlot(slot, data) && this.loadSlot(slot);
  },

  finishLoading() {
    this.seedVisitors();
    if (!this.canWalk(this.playerPos)) this.playerPos = this.nearestOpenPoint(this.playerPos, this.room);
    this.resetPetPosition();
    this.rememberSlot();
    // Loading while in dress-up or pet menus should not immediately change the loaded state.
    this.setMode('saves');
  },

  loadGame(data = this.readSlot(this.activeSlot)) {
    if (!data) return false;
    this.outfit = validatedOutfit(data.outfit, this.outfit);
    if (typeof data.princess_name === 'string') this.princessName = cleanName(data.princess_name, 'Princess Petal');
    if (Array.isArray(data.villagers)) {
      this.villagerProfiles.forEach((profile, index) => {
        const saved = data.villagers[index];
        if (!isObject(saved)) return;
        profile.look = validatedOutfit(saved.look, profile.look);
        if (typeof saved.name === 'string') profile.name = cleanName(saved.name, VILLAGER_NAMES[index]);
      });
    }
    this.pet = validatedPet(data.pet, this.pet);
    applyStyle(this.houseStyle, data.house_style);
    applyStyle(this.communityStyle, data.community_style);
    this.castle = validatedCastle(data.castle, this.castle);
    if (typeof data.night === 'boolean') this.night = data.night;
    for (const place of ROOMS) {
      const saved = data.decorations?.[place];
      if (Array.isArray(saved)) this.loadDecorations(place, saved);
    }
    // Upgrade older centers once; furniture removed from a newer save stays removed.
    if (data.version < 3) {
      this.addMissingItem('icecream_cart', v(144, 432));
      this.addMissingItem('styling_station', v(592, 272));
    }
    if (data.version === 1) this.addMissingItem('drink_station', v(704, 544));
    if (ROOMS.includes(data.room)) this.room = data.room;
    const { player } = data;
    if (isObject(player) && Number.isFinite(player.x) && Number.isFinite(player.y) && this.canWalk(player)) this.playerPos = v(player.x, player.y);
    if (!this.canWalk(this.playerPos)) this.playerPos = this.entrance(this.room);
    for (const guest of this.visitors) guest.look = { ...this.villagerProfiles[guest.profile].look };
    this.navigationDirty = true;
    return true;
  },

  loadDecorations(place, saved) {
    const allowed = this.roomItems(place);
    this.decorations[place] = [];
    const displaced = [];
    for (const entry of saved) {
      if (!isObject(entry) || !allowed.includes(entry.id) || !CATALOG[entry.id] || !validIndex(entry.turn, 4)) continue;
      if (!Number.isFinite(entry.x) || !Number.isFinite(entry.y)) continue;
      const paint = entry.color ?? -1;
      if (paint !== -1 && !validIndex(paint, DRESS_COLORS.length)) continue;
      const clean = this.item(entry.id, entry.x, entry.y, entry.turn, paint);
      if (this.canPlace(clean, false, place)) this.decorations[place].push(clean);
      else if (this.blocksNewDoorway(clean, place)) displaced.push(clean);
    }
    // Found new spots last, so they never take a place another saved item needs.
    for (const item of displaced) this.moveNearby(item, place);
  },

  moveNearby(item, place) {
    const { x: left, y: top, w, h } = this.roomBounds(place);
    const spots = [];
    for (let y = top + 16; y < top + h; y += 32) {
      for (let x = left + 16; x < left + w; x += 32) spots.push(v(x, y));
    }
    spots.sort((a, b) => Math.hypot(a.x - item.x, a.y - item.y) - Math.hypot(b.x - item.x, b.y - item.y));
    const spot = spots.find((point) => this.canPlace({ ...item, x: point.x, y: point.y }, false, place));
    if (spot) this.decorations[place].push({ ...item, x: spot.x, y: spot.y });
  },

  addMissingItem(id, favorite) {
    const items = this.decorations.community;
    if (items.some((entry) => entry.id === id)) return;
    const candidates = [favorite];
    for (let y = 240; y < 592; y += 32) {
      for (let x = 144; x < 816; x += 32) candidates.push(v(x, y));
    }
    for (const spot of candidates) {
      const data = this.item(id, spot.x, spot.y);
      if (this.canPlace(data, false, 'community')) {
        items.push(data);
        return;
      }
    }
  },
};
