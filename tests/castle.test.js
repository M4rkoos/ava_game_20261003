// The castle's rules, checked without a browser.
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { CASTLE_ITEMS, CATALOG, INDOOR_ITEMS, WALL_ITEMS, WALL_Y } from '../src/data.js';
import { Game } from '../src/game.js';
import { v } from '../src/geometry.js';

let storage;
let game;

beforeEach(() => {
  const items = new Map();
  storage = { getItem: (key) => items.get(key) ?? null, setItem: (key, value) => items.set(key, String(value)) };
  game = new Game(storage);
  game.start();
});

const hang = (id, x) => game.item(id, x, WALL_Y);
const place = (id, pos) => {
  game.selectItem(id);
  game.editAt(pos);
  game.cancelPlacement();
};
const has = (id) => game.decorations.house.some((data) => data.id === id);
const enterCastle = () => {
  game.toggleCastle();
  game.switchRoom('house');
  game.setMode('decorate');
};

test('the home turns into a castle and back without losing decorations', () => {
  enterCastle();
  assert.equal(game.roomName(), 'PETAL CASTLE');
  place('throne', v(464, 368));
  place('banner', v(112, 180));
  const furnished = structuredClone(game.decorations.house);
  game.toggleCastle();
  assert.equal(game.roomName(), 'PETAL COTTAGE');
  assert.deepEqual(game.decorations.house, furnished);
  assert.deepEqual(game.catalogIds(), INDOOR_ITEMS);
  assert.deepEqual(game.hangingIds(), []);
});

test('the castle offers its own furniture and hangings', () => {
  enterCastle();
  assert.deepEqual(game.catalogIds(), [...CASTLE_ITEMS, ...INDOOR_ITEMS]);
  assert.deepEqual(game.hangingIds(), WALL_ITEMS);
  game.decorations.house = [];
  for (const id of CASTLE_ITEMS) assert.ok(game.canPlace(game.item(id, 464, 368)), id);
  for (const id of WALL_ITEMS) assert.ok(CATALOG[id].wall && game.canPlace(hang(id, 464)), id);
});

test('hangings stay on the back wall, clear of windows, pillars and each other', () => {
  enterCastle();
  assert.ok(game.canPlace(hang('banner', 112)));
  assert.equal(game.canPlace(hang('banner', 208)), false, 'window');
  assert.equal(game.canPlace(hang('banner', 368)), false, 'pillar');
  assert.equal(game.canPlace(game.item('banner', 464, 432)), false, 'floor');
  place('banner', v(112, 180));
  assert.equal(game.canPlace(hang('torch', 112)), false, 'overlap');
  game.selectItem('torch');
  game.editAt(v(464, 500));
  assert.equal(has('torch'), false, 'clicking the floor hangs nothing');
});

test('the widest hanging fits in every stretch between windows and pillars', () => {
  enterCastle();
  for (const x of [288, 480, 672]) place('tapestry', v(x, 180));
  assert.equal(game.decorations.house.filter((data) => data.id === 'tapestry').length, 3);
});

test('a hanging can be moved, removed and undone, but not while hidden', () => {
  enterCastle();
  place('shield', v(464, 180));
  game.chooseTool('move');
  game.editAt(v(464, 180));
  game.editAt(v(528, 180));
  assert.ok(game.decorations.house.some((data) => data.id === 'shield' && data.x === 528));
  game.chooseTool('remove');
  game.editAt(v(528, 180));
  assert.equal(has('shield'), false);
  game.undoEdit();
  assert.ok(has('shield'));
  game.toggleCastle();
  game.chooseTool('remove');
  game.editAt(v(528, 180));
  assert.ok(has('shield'), 'a cottage click cannot remove what it does not show');
});

test('the castle and its decorations are saved, even while it is a cottage', () => {
  enterCastle();
  place('portrait', v(464, 180));
  place('throne', v(464, 368));
  game.updateCastle('roof', 3);
  game.updateCastle('door', 2);
  game.toggleCastle();
  game.saveGame();
  const loaded = new Game(storage);
  loaded.start();
  assert.equal(loaded.castle.on, false);
  assert.equal(loaded.castle.roof, 3);
  assert.equal(loaded.castle.door, 2);
  assert.ok(loaded.decorations.house.some((data) => data.id === 'portrait'));
  assert.ok(loaded.decorations.house.some((data) => data.id === 'throne'));
});

test('older and damaged saves fall back to a cottage', () => {
  const data = game.saveSnapshot();
  delete data.castle;
  game.resetKingdom();
  game.loadGame(data);
  assert.equal(game.castle.on, false);
  game.loadGame({ ...data, castle: { on: 'yes', stone: 99, roof: -1, flag: 2 } });
  assert.deepEqual(game.castle, { on: false, stone: 0, roof: 0, flag: 2, emblem: 0, door: 0 });
});
