// Checks the rules of the game without a browser: node --test
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { CATALOG, COMMUNITY_ITEMS, DEFAULT_OUTFIT, DRESS_COLORS, GAME_ITEMS, INDOOR_ITEMS, OUTDOOR_ITEMS, PET_TYPES, PLAYGROUND_ITEMS, ROOMS, SEATS } from '../src/data.js';
import { Game } from '../src/game.js';
import { distance, hasPoint, v } from '../src/geometry.js';
import { cleanName } from '../src/saves.js';

const RIGHT = v(1, 0);
const UP = v(0, -1);
const DOWN = v(0, 1);

class MemoryStorage {
  constructor() {
    this.items = new Map();
    this.full = false;
  }

  getItem(key) {
    return this.items.get(key) ?? null;
  }

  setItem(key, value) {
    if (this.full) throw new Error('Storage is full');
    this.items.set(key, String(value));
  }
}

let storage;
let ui;
let game;

function newGame() {
  const created = new Game(storage, ui);
  created.start();
  return created;
}

const writeRaw = (slot, value) => storage.setItem(game.slotKey(slot), typeof value === 'string' ? value : JSON.stringify(value));
const has = (place, id, x, y) => game.decorations[place].some((data) => data.id === id && (x === undefined || (data.x === x && data.y === y)));
const without = (place, id) => game.decorations[place].filter((data) => data.id !== id);

function runUntil(done, steps = 250, delta = 0.05) {
  for (let step = 0; step < steps && !done(); step++) game.updateVisitors(delta);
  assert.ok(done(), 'The villager should have finished in time.');
}

beforeEach(() => {
  storage = new MemoryStorage();
  ui = { typing: false, isTyping: () => ui.typing, messages: [], notify: (message) => ui.messages.push(message) };
  game = newGame();
});

test('walls, water, and doorways keep their space', () => {
  assert.ok(game.canWalk(game.playerPos), 'The princess must spawn in an open space.');
  assert.ok(!game.canWalk(v(250, 280)), 'The cottage walls must block walking.');
  assert.ok(!game.canWalk(v(780, 220)), 'The pond must block walking.');
  assert.deepEqual(game.snapToGrid(v(321, 359)), v(336, 368));
  assert.ok(!game.canPlace(game.item('tree', 800, 176)), 'Trees cannot grow in the pond.');
  assert.ok(!game.canPlace(game.item('tree', 560, 176)), 'Tall trees must remain inside the canvas.');
  assert.ok(!game.canPlace(game.item('bench', 448, 400)), 'The garden doorway must remain clear.');
  assert.ok(!game.canPlace(game.item('bench', 16, 512)), 'Objects cannot be placed beyond the world.');
  assert.ok(!game.canPlace(game.item('flowers', 880, 512)), 'Keep the community walkway exit clear.');
  assert.ok(game.canPlace(game.item('fountain', 624, 560)));
  game.switchRoom();
  assert.equal(game.room, 'house');
  assert.ok(game.canWalk(game.playerPos));
  assert.ok(!game.canPlace(game.item('bed', 464, 624)), 'The exit must remain clear.');
  assert.ok(!game.canPlace(game.item('chair', 464, 304)), 'Solid furniture must not overlap.');
  assert.ok(game.canPlace(game.item('rug', 464, 304)), 'Rugs can go underneath furniture.');
  const { w, h } = game.itemRect(game.item('bed', 336, 432, 1));
  assert.deepEqual([w, h], [112, 80]);
});

test('the catalog is complete', () => {
  assert.equal(Object.keys(CATALOG).length, 93);
  assert.deepEqual([INDOOR_ITEMS, OUTDOOR_ITEMS, COMMUNITY_ITEMS, PLAYGROUND_ITEMS].map((list) => list.length), [32, 32, 45, 36]);
  for (const place of ROOMS) for (const id of game.roomItems(place)) assert.ok(CATALOG[id], id);
  assert.ok(COMMUNITY_ITEMS.indexOf('bench') < 9, 'Benches should be easy to find on the first page.');
});

test('decorations can be moved, rotated, added, removed, and undone', () => {
  game.switchRoom('house');
  game.setMode('decorate');
  const count = game.decorations.house.length;
  game.chooseTool('move');
  game.editAt(v(752, 288));
  assert.equal(game.heldOriginal.id, 'bed');
  assert.equal(game.decorations.house.length, count - 1);
  assert.ok(game.saveGame());
  assert.equal(game.readSlot(0).decorations.house.length, count, 'A held object must not vanish from the save.');
  game.cancelPlacement();
  assert.equal(game.decorations.house.length, count, 'Cancel must put a picked-up item back.');
  game.chooseTool('move');
  game.editAt(v(752, 288));
  game.rotateSelection();
  game.editAt(v(336, 464));
  assert.equal(game.heldOriginal, null);
  assert.equal(game.selected, '');
  assert.deepEqual(game.decorations.house.at(-1), game.item('bed', 336, 464, 1));
  game.undoEdit();
  game.selectItem('chair');
  game.editAt(v(595, 499));
  assert.deepEqual(game.decorations.house.at(-1), game.item('chair', 592, 496));
  game.undoEdit();
  assert.equal(game.decorations.house.length, count);
  game.chooseTool('remove');
  game.editAt(v(752, 288));
  assert.equal(game.decorations.house.length, count - 1);
  game.undoEdit();
  assert.equal(game.decorations.house.length, count);
});

test('the community center is editable and has its own palette', () => {
  game.switchRoom('community');
  assert.ok(!game.canPlace(game.item('pool_table', 464, 624)), "The shared building's exit must stay open.");
  const cottage = { ...game.houseStyle };
  game.updateStyle('floor', 7);
  assert.equal(game.communityStyle.floor, 7);
  assert.deepEqual(game.houseStyle, cottage);
  game.visitors = [];
  game.setMode('decorate');
  game.selectItem('bench');
  game.editAt(v(656, 592));
  assert.ok(has('community', 'bench', 656, 592));
  game.chooseTool('move');
  game.editAt(v(304, 352));
  assert.equal(game.heldOriginal.id, 'pingpong');
  game.editAt(v(272, 624));
  assert.ok(has('community', 'pingpong', 272, 624));
  game.chooseTool('remove');
  game.editAt(v(784, 304));
  assert.ok(!has('community', 'pinball'));
  game.undoEdit();
  assert.ok(has('community', 'pinball'));
});

test('walking through doors and gates changes rooms', () => {
  const walk = (room, pos, direction, delta, expected) => {
    game.switchRoom(room);
    game.playerPos = pos;
    game.movePrincess(direction, delta);
    assert.equal(game.room, expected);
    assert.ok(game.canWalk(game.playerPos));
  };
  walk('garden', v(872, 512), RIGHT, 0.05, 'community');
  walk('community', v(464, 632), DOWN, 0.08, 'playground');
  walk('playground', v(464, 200), UP, 0.1, 'community');
  walk('house', v(464, 632), DOWN, 0.08, 'garden');
  walk('garden', v(448, 424), UP, 0.08, 'house');
  game.switchRoom('community');
  game.switchRoom('garden');
  assert.deepEqual(game.playerPos, v(872, 512));
  game.pressKey('KeyE');
  assert.equal(game.room, 'community');
  game.switchRoom('playground');
  assert.ok(game.canPlace(game.item('slide', 464, 400)));
  assert.ok(!game.canPlace(game.item('bench', 464, 168)), 'The playground gate back up must stay clear.');
});

test('keys walk the princess, except while typing or in the save menu', () => {
  game.playerPos = v(448, 480);
  game.keys.add('ArrowRight');
  game.process(0.05);
  assert.ok(game.playerPos.x > 448);
  assert.equal(game.playerPos.y, 480);
  const pos = game.playerPos;
  ui.typing = true;
  game.process(0.05);
  assert.deepEqual(game.playerPos, pos);
  ui.typing = false;
  game.setMode('saves');
  const saved = game.readSlot(0);
  game.process(20);
  assert.deepEqual(game.playerPos, pos);
  assert.deepEqual(game.readSlot(0), saved, 'The save menu must pause movement and autosaving.');
});

test('everything survives saving and loading', () => {
  game.room = 'house';
  // A saved object at the princess's current position must load, not silently disappear.
  game.decorations.house.push(game.item('chair', 528, 560), game.item('aquarium', 592, 464, 1, 8));
  game.playerPos = v(528, 560);
  game.outfit = { dress: 11, hair: 10, skin: 7, hairstyle: 9, crown: false, dress_style: 8, accessory: 7 };
  game.houseStyle = { floor: 7, wall: 6 };
  game.night = true;
  const expected = game.saveSnapshot();
  assert.ok(game.saveGame());
  game = newGame();
  assert.deepEqual(game.decorations, expected.decorations);
  assert.deepEqual(game.outfit, expected.outfit);
  assert.deepEqual(game.houseStyle, expected.house_style);
  assert.ok(game.night);
  assert.equal(game.room, 'house');
});

test('damaged saves are ignored safely', () => {
  game.outfit.dress = 4;
  writeRaw(0, { version: 1, outfit: { dress: 900, hair: 'bad' }, decorations: { house: [null, { id: 'unknown', x: 300, y: 300, turn: 0 }, { id: 'toString', x: 300, y: 300, turn: 0 }, { id: 'bed', x: 'bad', y: 300, turn: 0 }] } });
  assert.ok(game.loadGame());
  assert.equal(game.outfit.dress, 4);
  assert.deepEqual(game.decorations.house, []);
  writeRaw(0, 'not valid JSON');
  assert.ok(!game.loadGame());
  assert.equal(game.outfit.dress, 4);
  // Starting on a broken save must not overwrite it.
  game = newGame();
  assert.equal(game.mode, 'saves');
  assert.ok(!game.saveGame());
  assert.equal(storage.getItem(game.slotKey(0)), 'not valid JSON');
  const pet = { ...game.pet };
  game.loadGame({ version: 1, pet: { type: 999, color: -1, pattern: 'bad', collar_color: 1000, collar_style: false, enabled: 'yes', name: 55 } });
  assert.deepEqual(game.pet, pet);
  game.loadGame({ version: 3, villagers: [{ name: '\n\t', look: { skin: 999, hair: 'bad' } }, false] });
  assert.equal(game.villagerProfiles.length, 10);
  assert.equal(game.villagerProfiles[0].name, 'Poppy');
  assert.equal(game.villagerProfiles[0].look.skin, 0);
});

test('older saves gain new furniture once, and deleted furniture stays deleted', () => {
  game.loadGame({ version: 1, outfit: { dress: 2, hair: 1, skin: 0, hairstyle: 2, crown: false }, decorations: { house: [{ id: 'sofa', x: 464, y: 304, turn: 0 }] } });
  assert.equal(game.outfit.accessory, 0);
  assert.deepEqual(game.decorations.house, [game.item('sofa', 464, 304)]);
  assert.equal(game.decorations.community.length, 18);
  assert.ok(!game.pet.enabled);
  for (const [id, version] of [['drink_station', 1], ['styling_station', 2], ['icecream_cart', 2]]) {
    game.seedDefaults();
    const older = game.saveSnapshot();
    older.version = version;
    older.decorations.community = without('community', id);
    game.loadGame(older);
    assert.ok(has('community', id), `${id} should be added to older centers.`);
    const newer = game.saveSnapshot();
    newer.decorations.community = without('community', id);
    game.loadGame(newer);
    assert.ok(!has('community', id), `${id} should stay deleted.`);
  }
});

test('three kingdoms stay independent', () => {
  game.setMode('explore');
  game.switchRoom('house');
  game.playerPos = v(600, 480);
  game.outfit.dress = 4;
  Object.assign(game.pet, { name: 'Micah', enabled: true });
  game.updatePrincessName('Ava');
  game.chooseVillager(0);
  game.updateVillagerName('Flower Friend');
  game.updateVillagerLook('dress', 9);
  assert.ok(game.saveToSlot(0));
  const one = game.readSlot(0);
  assert.ok(game.saveToSlot(1));
  game.outfit.dress = 8;
  game.pet.name = 'Luna';
  game.decorations.community = without('community', 'pingpong');
  game.updatePrincessName('Nova');
  assert.ok(game.saveGame());
  assert.deepEqual(game.readSlot(0), one, 'Autosaving slot two must not change slot one.');
  const two = game.readSlot(1);
  assert.ok(game.newSlot(2));
  assert.equal(game.activeSlot, 2);
  assert.deepEqual(game.outfit, DEFAULT_OUTFIT);
  assert.equal(game.princessName, 'Princess Petal');
  assert.equal(game.villagerProfiles[0].name, 'Poppy');
  assert.ok(has('community', 'pingpong'));
  assert.deepEqual([game.readSlot(0), game.readSlot(1)], [one, two]);
  assert.ok(!game.newSlot(0), 'New must never erase an occupied slot.');
  assert.ok(game.loadSlot(0));
  assert.deepEqual([game.pet.name, game.outfit.dress, game.princessName, game.room], ['Micah', 4, 'Ava', 'house']);
  assert.deepEqual(game.playerPos, v(600, 480));
  assert.equal(game.villagerProfiles[0].name, 'Flower Friend');
  assert.equal(game.visitors[0].look.dress, 9);
  game.outfit.dress = 11;
  assert.ok(game.loadSlot(0));
  assert.equal(game.outfit.dress, 4, 'Loading the current slot must not overwrite it before restoring it.');
  assert.ok(game.loadSlot(1));
  assert.equal(game.princessName, 'Nova');
  assert.ok(!has('community', 'pingpong'));
  const live = game.saveSnapshot();
  writeRaw(2, 'not JSON');
  assert.ok(!game.loadSlot(2) && !game.loadSlot(-1) && !game.saveToSlot(3));
  assert.equal(game.activeSlot, 1);
  assert.deepEqual(game.saveSnapshot(), live);
  game = newGame();
  assert.equal(game.activeSlot, 1, 'Startup remembers the last slot.');
  assert.equal(game.princessName, 'Nova');
});

test('full storage never loses the current kingdom', () => {
  game.updatePrincessName('Ava');
  const saved = game.readSlot(0);
  storage.full = true;
  game.updatePrincessName('Zoe');
  assert.match(ui.messages.at(-1), /Couldn't save/);
  assert.deepEqual(game.readSlot(0), saved);
  assert.ok(!game.newSlot(1));
  assert.equal(game.princessName, 'Zoe');
  assert.equal(game.activeSlot, 0);
});

test('a save file can be brought into a slot', () => {
  game.updatePrincessName('Ava');
  const file = JSON.stringify(game.saveSnapshot());
  game.updatePrincessName('Zoe');
  assert.ok(!game.importSave(1, '{"version": 3}'));
  assert.ok(!game.importSave(1, 'nonsense'));
  assert.ok(!game.slotExists(1));
  assert.ok(game.importSave(1, file));
  assert.equal(game.activeSlot, 1);
  assert.equal(game.princessName, 'Ava');
  assert.equal(game.readSlot(0).princess_name, 'Zoe');
  assert.ok(game.importSave(0, file), 'An occupied slot can be replaced.');
  assert.equal(game.readSlot(0).princess_name, 'Ava');
});

test('names are tidied', () => {
  assert.equal(cleanName('  Mochi ✨\n\t  '), 'Mochi ✨');
  assert.equal(cleanName('\n\t'), 'Petal');
  assert.equal(cleanName('abcdefghijklmnopqrstuvwxyz').length, 24);
});

test('pets can be chosen, called, and customized', () => {
  game.choosePetOption('type', PET_TYPES.length - 1);
  assert.ok(game.pet.enabled, 'Choosing an animal picture should adopt it.');
  assert.equal(game.pet.color, PET_TYPES.at(-1).color);
  game.choosePetOption('color', 9);
  game.choosePetName('Blossom');
  const chosen = { ...game.pet };
  game.choosePetOption('enabled', false);
  const resting = game.petPos;
  game.updatePet(1);
  assert.deepEqual(game.petPos, resting);
  game.setMode('pet');
  assert.deepEqual(game.pet, chosen, 'Opening the pet picker must bring back the chosen pet unchanged.');
  game.callPet();
  assert.deepEqual(game.pet, chosen, 'Calling a pet twice must not hide it.');
  assert.ok(distance(game.petPos, game.playerPos) < 60);
  assert.deepEqual(game.readSlot(0).pet, chosen);
});

test('pets follow around solid objects', () => {
  game.pet.enabled = true;
  for (const [place, player, pet] of [['garden', v(648, 520), v(264, 520)], ['house', v(592, 304), v(336, 304)]]) {
    game.switchRoom(place);
    game.playerPos = player;
    game.petPos = pet;
    for (let step = 0; step < 240; step++) {
      game.updatePet(1 / 30);
      assert.ok(game.canWalk(game.petPos), 'Pets must not walk through furniture or the pond.');
    }
    assert.ok(distance(game.petPos, game.playerPos) <= 44, 'The pet should catch up with the princess.');
  }
  game.switchRoom('garden');
  game.visitors = [];
  game.petPos = v(632, 552);
  assert.ok(game.canPlace(game.item('fountain', 624, 560), false));
  assert.ok(!game.canPlace(game.item('fountain', 624, 560)), 'Furniture cannot be placed on your pet.');
});

test('ten villagers can be restyled without interrupting them', () => {
  for (let index = 0; index < 10; index++) {
    game.openVillagerStyling();
    game.chooseVillager(index);
    const { activity } = game.visitors[index];
    game.updateVillagerLook('dress', index % DRESS_COLORS.length);
    game.updateVillagerName(`Friend ${index + 1}`);
    assert.equal(game.visitors[index].look.dress, index % DRESS_COLORS.length);
    assert.equal(game.visitors[index].activity, activity);
    assert.equal(game.villagerProfiles[index].name, `Friend ${index + 1}`);
  }
  game.setMode('explore');
  game.switchRoom('community');
  const desk = game.decorations.community.find((data) => data.id === 'styling_station');
  game.playerPos = v(desk.x, desk.y + 56);
  game.pressKey('KeyE');
  assert.equal(game.mode, 'villagers');
  assert.equal(game.villagerTab, 'roster');
});

test('villagers walk, and pause to say hello', () => {
  const starts = game.visitors.map((guest) => guest.pos);
  for (let step = 0; step < 240; step++) {
    game.updateVisitors(1 / 30);
    for (const guest of game.visitors) assert.ok(game.canWalk(guest.pos, guest.room), 'Visitors must walk around walls and furniture.');
  }
  assert.ok(game.visitors.filter((guest, index) => distance(guest.pos, starts[index]) > 20).length >= 4);
  const [guest] = game.visitors;
  guest.wave = 1;
  const { pos } = guest;
  game.updateVisitors(0.1);
  assert.deepEqual(guest.pos, pos);
  assert.ok(guest.wave > 0);
});

test('villagers sit, play every game, and enjoy every treat without sharing seats', () => {
  const seen = { games: new Set(), cups: new Set(), cones: new Set(), activities: new Set() };
  for (let step = 0; step < 6000; step++) {
    game.updateVisitors(0.1);
    const reserved = new Set();
    for (const guest of game.visitors) {
      const items = game.decorations[guest.room];
      assert.ok(game.canWalk(guest.pos, guest.room));
      seen.activities.add(guest.activity);
      if (guest.seat) {
        const claim = `${game.gameKey(guest.seat, guest.room)}:${guest.seatIndex}`;
        assert.ok(!reserved.has(claim), 'Two villagers cannot reserve the same seat.');
        reserved.add(claim);
      }
      if (guest.activity === 'serving') assert.ok(guest.target.id === 'drink_station' && guest.seat);
      if (guest.activity === 'bathing') assert.equal(guest.target.id, 'bathtub');
      if (guest.activity === 'drinking') {
        assert.ok(guest.cup >= 0 && items.includes(guest.seat), 'A drinker must be seated on real furniture.');
        seen.cups.add(guest.cup);
      }
      if (guest.activity === 'eating') {
        assert.ok(guest.icecream >= 0 && items.includes(guest.seat));
        seen.cones.add(guest.icecream);
      }
      if (guest.activity === 'playing') {
        assert.ok(items.includes(guest.target));
        seen.games.add(guest.target.id);
      }
    }
  }
  for (const activity of ['sitting', 'serving', 'drinking', 'bathing', 'eating']) assert.ok(seen.activities.has(activity), activity);
  assert.deepEqual([seen.cups.size, seen.cones.size, seen.games.size], [5, 5, GAME_ITEMS.length]);
});

test('machines only move while someone plays', () => {
  game.room = 'community';
  for (const guest of game.visitors) guest.wait = 100;
  const pong = game.decorations.community.find((data) => data.id === 'pingpong');
  const player = game.visitors[6];
  game.updateVisitors(0.2);
  assert.equal(game.gameAnimation(pong), 0);
  assert.ok(game.startGuestRoute(player, pong, 'play'));
  runUntil(() => player.activity === 'playing');
  game.updateVisitors(0.2);
  assert.ok(game.gameIsPlaying(pong) && game.gameAnimation(pong) > 0);
  game.decorations.community = without('community', 'pingpong');
  game.navigationDirty = true;
  game.updateVisitors(0.1);
  assert.notEqual(player.activity, 'playing');
  assert.ok(!game.gameIsPlaying(pong), 'Deleting a game ends its activity immediately.');
});

for (const id of Object.keys(SEATS)) {
  test(`villagers can use a rotated ${id}`, () => {
    const place = OUTDOOR_ITEMS.includes(id) ? 'garden' : 'house';
    const seat = game.item(id, 592, 496, 1);
    game.decorations[place] = [seat];
    game.rebuildNavigation();
    for (const guest of game.visitors) guest.wait = 100;
    const sitter = game.visitors[place === 'garden' ? 0 : 4];
    assert.ok(game.chooseGuestTask(sitter, 'sit'));
    runUntil(() => sitter.activity === 'sitting');
    assert.equal(sitter.seat, seat);
    assert.ok(hasPoint(game.itemRect(seat), game.guestDrawPosition(sitter)));
    if (id === 'swing') {
      const before = game.guestDrawPosition(sitter);
      game.updateVisitors(0.2);
      assert.notDeepEqual(game.guestDrawPosition(sitter), before, 'A seated villager should swing back and forth.');
      game.clearGuestActivity(sitter);
      sitter.wait = 100;
      const stopped = game.swingOffset(seat, place);
      game.updateVisitors(0.2);
      assert.deepEqual(game.swingOffset(seat, place), stopped, 'An empty swing must stop moving.');
      return;
    }
    game.decorations[place] = [];
    game.navigationDirty = true;
    game.updateVisitors(0.1);
    assert.notEqual(sitter.activity, 'sitting', 'Deleting a seat must stand its occupant up.');
  });
}

test('baths, fences, and missing seats are handled', () => {
  for (const guest of game.visitors) guest.wait = 100;
  const bather = game.visitors[4];
  const tub = game.decorations.house.find((data) => data.id === 'bathtub');
  assert.ok(game.startGuestRoute(bather, tub, 'bath'));
  runUntil(() => bather.activity === 'bathing');
  assert.deepEqual(game.guestDrawPosition(bather), v(tub.x, tub.y));
  game.decorations.house = without('house', 'bathtub');
  game.navigationDirty = true;
  game.updateVisitors(0.1);
  assert.notEqual(bather.activity, 'bathing');
  const swing = game.item('swing', 656, 624);
  game.decorations.garden = [swing];
  game.decorations.community = [game.item('drink_station', 592, 432)];
  game.rebuildNavigation();
  assert.ok(game.startGuestRoute(game.visitors[0], swing, 'sit'), 'Swings against a fence need a side approach.');
  assert.ok(!game.chooseGuestTask(game.visitors[6], 'fetch'), 'Nobody drinks standing up.');
  assert.ok(!game.chooseGuestTask(game.visitors[6], 'icecream'));
});

/* ---------- Bluebell Park and the community pool ---------- */

const LEFT = v(-1, 0);
const STILL = v(0, 0);

// Holds a direction until something happens, moving everyone as the game would.
function hold(direction, done, seconds = 12) {
  for (let step = 0; step < seconds * 20 && !done(); step++) {
    game.movePrincess(direction, 0.05);
    game.updatePlay(0.05);
  }
  assert.ok(done(), 'Should have arrived in time.');
}

function visit(room, pos) {
  game.switchRoom(room);
  if (pos) game.playerPos = v(pos.x, pos.y);
}

test('gates and doors lead to the park and the pool and back', () => {
  visit('playground', v(464, 632));
  hold(DOWN, () => game.room === 'park2');
  hold(UP, () => game.room === 'playground');
  assert.ok(game.playerPos.y > 600, 'She comes back through the gate she used.');
  visit('community', v(824, 376));
  hold(RIGHT, () => game.room === 'pool');
  hold(LEFT, () => game.room === 'community');
  assert.ok(game.playerPos.x > 780);
  assert.ok(game.canWalk(game.playerPos));
});

test('every default decoration fits, and nothing covers play equipment or new doorways', () => {
  const defaults = structuredClone(game.decorations);
  game.visitors = [];
  game.friends = [];
  for (const [place, items] of Object.entries(defaults)) {
    game.decorations[place] = [];
    for (const item of items) {
      assert.ok(game.canPlace(item, false, place), `${place} ${item.id}`);
      game.decorations[place].push(item);
    }
  }
  assert.ok(!game.canPlace(game.item('flowers', 208, 304), false, 'park2'), 'Swings');
  assert.ok(!game.canPlace(game.item('flowers', 688, 400), false, 'park2'), 'Tower');
  assert.ok(!game.canPlace(game.item('flowers', 464, 176), false, 'park2'), 'Gate');
  assert.ok(!game.canPlace(game.item('flowers', 464, 432), false, 'pool'), 'Water');
  assert.ok(!game.canPlace(game.item('flowers', 80, 240), false, 'pool'), 'Pool gate');
  assert.ok(!game.canPlace(game.item('flowers', 464, 656), false, 'playground'), 'Park gate');
  assert.ok(!game.canPlace(game.item('flowers', 848, 368), false, 'community'), 'Pool door');
});

test('an older save keeps every decoration, moving any that block a new doorway', () => {
  const old = game.saveSnapshot();
  delete old.decorations.park2;
  delete old.decorations.pool;
  old.decorations.playground = [game.item('flowers', 464, 656), game.item('bench', 144, 432)];
  old.decorations.community = [game.item('chair', 848, 368)];
  writeRaw(0, old);
  game = newGame();
  assert.equal(game.decorations.playground.length, 2);
  assert.equal(game.decorations.community.filter((data) => data.id === 'chair').length, 1);
  assert.ok(!has('playground', 'flowers', 464, 656) && !has('community', 'chair', 848, 368));
  assert.ok(game.decorations.park2.length && game.decorations.pool.length);
});

test('a save without the new places does not keep another slot\'s decorations', () => {
  const old = game.saveSnapshot();
  delete old.decorations.pool;
  writeRaw(1, old);
  game.decorations.pool = [];
  assert.ok(game.loadSlot(1));
  assert.ok(game.decorations.pool.length);
});

test('the swing and small slide end somewhere she can walk', () => {
  visit('park2', v(186, 380));
  game.useNearby();
  assert.equal(game.ride.kind, 'swing');
  game.setMode('decorate');
  assert.equal(game.mode, 'explore', 'No decorating from a swing.');
  game.movePrincess(LEFT, 0.05);
  assert.equal(game.ride, null);
  assert.ok(game.canWalk(game.playerPos));
  game.playerPos = v(164, 562);
  game.useNearby();
  hold(LEFT, () => game.ride === null);
  assert.ok(game.canWalk(game.playerPos));
});

test('she climbs the tower, comes back down, and rides the big slide', () => {
  visit('park2', v(690, 660));
  game.movePrincess(UP, 0.05);
  assert.equal(game.ride.kind, 'tower');
  hold(UP, () => game.ride.pos.y < 560);
  hold(DOWN, () => game.ride === null);
  assert.ok(game.canWalk(game.playerPos));
  game.climbTower();
  // Just holding the up arrow takes her to the top and straight down the slide.
  hold(UP, () => game.ride.kind === 'bigslide');
  hold(STILL, () => game.ride === null);
  assert.ok(game.canWalk(game.playerPos));
});

test('she rides a rainbow slide from beside it, however it is turned', () => {
  for (let turn = 0; turn < 4; turn++) {
    visit('playground', v(464, 200));
    game.decorations.playground = [game.item('slide', 320, 352, turn)];
    game.navigationDirty = true;
    game.playerPos = v(320, 420);
    game.useNearby();
    assert.equal(game.ride.kind, 'rainbowslide');
    hold(STILL, () => game.ride === null);
    assert.ok(game.canWalk(game.playerPos));
  }
});

test('the park and pool slides start from around the slide, not only the ladder', () => {
  for (const [room, spot, kind] of [['park2', v(352, 566), 'smallslide'], ['pool', v(720, 280), 'waterslide']]) {
    visit(room, spot);
    assert.ok(game.canWalk(spot));
    game.useNearby();
    assert.equal(game.ride.kind, kind);
    game.ride = null;
  }
});

test('tic-tac-toe blocks spin, and all eight lines sparkle', () => {
  const toys = game.parkToys;
  for (const expected of ['X', 'O', '']) {
    game.playGame('tictactoe', 4);
    assert.equal(toys.tictactoe[4], expected);
  }
  for (const line of [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]) {
    toys.tictactoe.fill('');
    for (const cell of line) game.playGame('tictactoe', cell);
    assert.deepEqual(toys.winning, [line]);
  }
});

test('friends use the park without sharing a swing', () => {
  visit('park2');
  const used = new Set();
  for (let step = 0; step < 2400; step++) {
    game.updatePlay(0.05);
    const swings = game.friends.filter((friend) => friend.ride?.kind === 'swing').map((friend) => friend.ride.index);
    assert.equal(new Set(swings).size, swings.length);
    for (const friend of game.friends) if (friend.ride) used.add(friend.ride.kind);
  }
  assert.deepEqual([...used].sort(), ['climb', 'smallslide', 'swing']);
});

test('she swims the pool, stays inside it, and gets out with her outfit unchanged', () => {
  const outfit = { ...game.outfit };
  visit('pool', v(208, 430));
  game.movePrincess(RIGHT, 0.05);
  assert.ok(game.swim);
  for (const direction of [UP, RIGHT, DOWN]) {
    for (let step = 0; step < 120; step++) game.movePrincess(direction, 0.05);
    assert.ok(game.swim, 'The sides of the pool are walls.');
    assert.ok(hasPoint({ x: 232, y: 300, w: 521, h: 251 }, game.playerPos));
  }
  game.playerPos = v(400, 430);
  hold(LEFT, () => game.swim === null);
  assert.ok(game.canWalk(game.playerPos));
  assert.deepEqual(game.outfit, outfit);
});

test('the water slide ends in the water, and the toys respond', () => {
  visit('pool', v(822, 318));
  game.useNearby();
  assert.equal(game.ride.kind, 'waterslide');
  hold(STILL, () => game.swim !== null);
  assert.equal(game.ride, null);
  game.playerPos = v(game.poolToys.float.x, game.poolToys.float.y);
  game.useNearby();
  assert.ok(game.swim.floating);
  game.movePrincess(LEFT, 0.05);
  assert.ok(!game.swim.floating);
  for (const ring of game.poolToys.rings) {
    game.playerPos = v(ring.pos.x, ring.pos.y);
    game.updatePlay(0.05);
  }
  assert.ok(game.poolToys.sparkle > 0);
  const before = game.poolToys.ball.pos;
  game.playerPos = v(before.x - 10, before.y);
  for (let step = 0; step < 4; step++) game.updatePlay(0.05);
  assert.notDeepEqual(game.poolToys.ball.pos, before);
});

test('leaving or loading mid-ride or mid-swim leaves her safely on land', () => {
  visit('pool', v(208, 430));
  game.useNearby();
  assert.ok(game.saveGame());
  game = newGame();
  assert.equal(game.swim, null);
  assert.equal(game.room, 'pool');
  assert.ok(game.canWalk(game.playerPos));
  game.playerPos = v(208, 430);
  game.useNearby();
  game.switchRoom('garden');
  assert.ok(!game.isBusy() && game.canWalk(game.playerPos));
  visit('park2', v(690, 660));
  game.climbTower();
  hold(UP, () => game.ride.pos.y < 450);
  assert.ok(game.saveGame());
  assert.ok(game.loadSlot(0));
  assert.equal(game.ride, null);
  assert.ok(game.canWalk(game.playerPos));
});
