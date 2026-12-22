import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, HANGINGS, CASTLE_ITEMS } from '../src/catalog.js';
import { createState, Editor, makeItem, snap, itemRect, canPlace, canWalk, canHang, walkStep, doorAt, nearestOpen, SPAWN, HOME_RECT } from '../src/rules.js';
import { Slots, parseSave, serialize } from '../src/save.js';

const memory = () => {
  const values = new Map();
  return { getItem: (k) => values.get(k) ?? null, setItem: (k, v) => values.set(k, String(v)), values };
};
const indoors = () => {
  const state = createState();
  state.room = 'house';
  state.player = { ...SPAWN.house };
  return state;
};

test('snapping and rotated footprints match the Godot rules', () => {
  assert.deepEqual(snap({ x: 321, y: 359 }), { x: 336, y: 368 });
  const bed = itemRect(makeItem('bed', 336, 432, 1));
  assert.deepEqual([bed.w, bed.h], [112, 80]);
});

test('placement respects the doorway, bounds, overlap and rugs', () => {
  const items = createState().decorations.house;
  assert.equal(canPlace(items, makeItem('bed', 464, 624)), false);
  assert.equal(canPlace(items, makeItem('chair', 464, 304)), false);
  assert.equal(canPlace(items, makeItem('rug', 464, 304)), true);
  assert.equal(canPlace(items, makeItem('chair', 16, 512)), false);
  assert.equal(canPlace([], makeItem('chair', 336, 368), 'house', { x: 336, y: 368 }), false);
  assert.equal(canPlace([], makeItem('chair', 250, 272), 'garden'), false, 'the home footprint is blocked');
});

test('the starter layout is valid', () => {
  const placed = [];
  for (const data of createState().decorations.house) {
    assert.ok(canPlace(placed, data), data.id);
    placed.push(data);
  }
});

test('every catalog item fits somewhere in an empty hall', () => {
  for (const id of Object.keys(ITEMS)) assert.ok(canPlace([], makeItem(id, 336, 368)), id);
  assert.equal(Object.keys(ITEMS).length, 39);
  assert.ok(CASTLE_ITEMS.every((id) => ITEMS[id]));
});

test('walking is blocked by the home, pond and solid furniture', () => {
  assert.equal(canWalk([], 'garden', { x: 250, y: 280 }), false);
  assert.equal(canWalk([], 'garden', { x: 780, y: 220 }), false);
  assert.equal(canWalk([], 'garden', SPAWN.garden), true);
  const chair = [makeItem('chair', 336, 368)];
  const next = walkStep(chair, 'house', { x: 290, y: 368 }, { x: 1, y: 0 }, 0.2);
  assert.equal(next.x, 290);
  assert.ok(canWalk(chair, 'house', nearestOpen(chair, 'house', { x: 336, y: 368 })));
});

test('doors lead between the garden and the house', () => {
  assert.equal(doorAt('garden', { x: 448, y: 396 }, { x: 0, y: -1 }), 'house');
  assert.equal(doorAt('house', { x: 464, y: 645 }, { x: 0, y: 1 }), 'garden');
  assert.equal(doorAt('house', { x: 464, y: 400 }, { x: 0, y: 1 }), null);
  assert.ok(HOME_RECT.y + HOME_RECT.h < 396);
});

test('wall hangings avoid each other, windows, pillars and wall ends', () => {
  const banner = { id: 'banner', wall: 'back', u: 0, color: -1 };
  assert.ok(canHang([], banner));
  assert.equal(canHang([banner], { ...banner, u: 1 }), false);
  assert.ok(canHang([banner], { ...banner, wall: 'left' }));
  assert.equal(canHang([], { ...banner, u: 3 }), false, 'window');
  assert.equal(canHang([], { ...banner, u: 6 }), false, 'pillar');
  assert.equal(canHang([], { ...banner, u: 23 }), false, 'past the end');
  assert.equal(canHang([], { ...banner, wall: 'front' }), false);
  for (const id of Object.keys(HANGINGS)) assert.ok(canHang([], { id, wall: 'right', u: 0, color: -1 }), id);
});

test('moving, cancelling, removing and undo', () => {
  const editor = new Editor(indoors());
  const count = editor.list('floor').length;
  const bed = editor.list('floor').findIndex((d) => d.id === 'bed');
  assert.equal(editor.pickUp('floor', bed).id, 'bed');
  assert.equal(editor.snapshot().decorations.house.length, count, 'a held item is still saved');
  editor.cancel();
  assert.equal(editor.list('floor').length, count);

  const held = editor.pickUp('floor', editor.list('floor').findIndex((d) => d.id === 'bed'));
  assert.ok(editor.place('floor', { ...held, x: 336, y: 464, turn: 1 }));
  assert.ok(editor.undo());
  assert.ok(editor.list('floor').some((d) => d.id === 'bed' && d.x === 752));

  assert.ok(editor.remove('floor', 0));
  assert.equal(editor.list('floor').length, count - 1);
  assert.ok(editor.undo());
  assert.equal(editor.list('floor').length, count);
  assert.equal(editor.undo(), false);

  assert.ok(editor.place('wall', { id: 'torch', wall: 'back', u: 0, color: -1 }));
  assert.ok(editor.undo());
  assert.equal(editor.list('wall').length, 0);
});

test('undo never leaves the princess inside furniture', () => {
  const editor = new Editor(indoors());
  editor.state.decorations.house = [makeItem('chair', 336, 368)];
  editor.remove('floor', 0);
  editor.state.player = { x: 336, y: 368 };
  editor.undo();
  assert.ok(canWalk(editor.list('floor'), 'house', editor.state.player));
});

test('switching between cottage and castle keeps every decoration', () => {
  const state = indoors();
  state.wall_decorations.push({ id: 'banner', wall: 'back', u: 0, color: 2 });
  state.house_style.kind = 'castle';
  const castle = parseSave(serialize(state));
  castle.house_style.kind = 'cottage';
  const cottage = parseSave(serialize(castle));
  assert.deepEqual(cottage.decorations, state.decorations);
  assert.deepEqual(cottage.wall_decorations, state.wall_decorations);
});

test('saves round-trip and drop only the invalid parts', () => {
  const state = indoors();
  state.house_style = { kind: 'castle', floor: 2, wall: 1, castle: { stone: 1, roof: 2, flag: 4, emblem: 1, door: 3 } };
  state.night = true;
  assert.deepEqual(parseSave(serialize(state)), state);

  const data = JSON.parse(serialize(state));
  data.house_style.castle.roof = 99;
  data.decorations.house.push(null, { id: 'constructor', x: 1, y: 1, turn: 0, color: -1 }, { id: 'chair', x: 'no', y: 1, turn: 0, color: -1 });
  data.wall_decorations.push({ id: 'banner', wall: '__proto__', u: 0, color: -1 });
  data.player = { x: -500, y: 1 };
  const loaded = parseSave(JSON.stringify(data));
  assert.equal(loaded.house_style.castle.roof, 0);
  assert.deepEqual(loaded.decorations, state.decorations);
  assert.equal(loaded.wall_decorations.length, 0);
  assert.ok(canWalk(loaded.decorations.house, 'house', loaded.player));
});

test('unreadable saves are reported and storage failures are not fatal', () => {
  const storage = memory();
  const slots = new Slots(storage);
  assert.equal(slots.read(0).status, 'empty');
  assert.ok(slots.write(0, createState()));
  assert.equal(slots.read(0).status, 'ok');
  for (const text of ['{', 'null', '[]', '{"format":"princess-petal-3d","version":2}']) {
    storage.values.set(slots.key(1), text);
    assert.equal(slots.read(1).status, 'corrupt', text);
  }
  slots.active = 2;
  assert.equal(slots.active, 2);
  assert.equal(slots.write(3, createState()), false);
  const broken = new Slots({ getItem: () => { throw new Error(); }, setItem: () => { throw new Error(); } });
  assert.equal(broken.read(0).status, 'corrupt');
  assert.equal(broken.write(0, createState()), false);
  assert.equal(broken.active, 0);
});
