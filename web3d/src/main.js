import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createState, Editor, walkStep, doorAt, nearestOpen, SPAWN } from './rules.js';
import { Slots } from './save.js';
import { toWorld } from './models/world.js';
import { setGlow, Builder } from './models/shapes.js';
import { buildCastleExterior, buildGreatHall } from './models/castle.js';
import { buildCottageExterior, buildCottageRoom, buildGarden } from './models/cottage.js';
import { buildPrincess } from './models/princess.js';
import { itemObject, hangingObject, aimAt, previewObject, pick } from './decorate.js';
import { createHeader, createPanel } from './ui.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage');

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 300);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enablePan = false;
controls.minAzimuthAngle = -0.65;
controls.maxAzimuthAngle = 0.65;
controls.minPolarAngle = 0.45;
controls.maxPolarAngle = 1.2;

const hemisphere = new THREE.HemisphereLight('#ffffff', '#b9a8b8', 1.9);
const sun = new THREE.DirectionalLight('#fff1dc', 1.5);
sun.position.set(8, 20, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 16, bottom: -16, near: 1, far: 60 });
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.03;
scene.add(hemisphere, sun);

const world = new THREE.Group();
const decorations = new THREE.Group();
const overlay = new THREE.Group();
const princess = buildPrincess();
scene.add(world, decorations, overlay, princess.group);

const fireflies = new THREE.Group();
{
  const b = new Builder();
  for (let i = 0; i < 24; i++) b.ball(0.07, '#fff0a8', [((i * 7.3) % 25) - 12, 0.8 + (i % 5) * 0.4, ((i * 3.7) % 12) - 3], { glow: true });
  fireflies.add(b.group);
}
scene.add(fireflies);

let storage;
try {
  storage = window.localStorage;
} catch {
  storage = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
}

const keys = new Set();
const pointer = new THREE.Vector2(9, 9);
const raycaster = new THREE.Raycaster();
let shellWalls = {};
let previewKey = '';
let toastTimer = 0;
let autosave = 0;
let walkTime = 0;

const game = {
  slots: new Slots(storage),
  activeSlot: 0,
  autosaveAllowed: true,
  editor: new Editor(createState()),
  get state() {
    return this.editor.state;
  },
  mode: 'explore',
  tab: 'items',
  page: 0,
  tool: 'place',
  selected: null,
  turn: 0,
  paint: -1,

  notify(message) {
    $('toast').textContent = message;
    $('toast').hidden = false;
    toastTimer = 4.5;
  },

  refresh() {
    // Rebuilding the buttons must not lose the keyboard user's place.
    const focused = document.activeElement?.closest('header, aside') && document.activeElement.title;
    createHeader($('header'), this);
    createPanel($('panel'), this);
    if (focused) document.querySelector(`button[title="${CSS.escape(focused)}"]`)?.focus();
  },

  save() {
    if (!this.autosaveAllowed) return false;
    autosave = 0;
    if (this.slots.write(this.activeSlot, this.editor.snapshot())) return true;
    this.notify("Couldn't save. Please check that this browser allows saving.");
    return false;
  },

  setMode(mode) {
    this.cancelSelection();
    this.mode = mode;
    this.page = 0;
    keys.clear();
    this.refresh();
  },

  setTab(tab) {
    this.cancelSelection();
    this.tab = tab;
    this.page = 0;
    this.refresh();
  },

  setPage(page) {
    this.page = page;
    this.refresh();
  },

  cancelSelection() {
    this.editor.cancel();
    this.selected = null;
    this.tool = 'place';
    this.turn = 0;
    rebuildDecorations();
  },

  cancel() {
    this.cancelSelection();
    this.refresh();
  },

  select(kind, id) {
    this.cancelSelection();
    this.selected = { kind, id };
    this.refresh();
  },

  chooseTool(tool) {
    this.cancelSelection();
    this.tool = tool;
    this.refresh();
  },

  choosePaint(color) {
    this.paint = color;
    this.setTab('items');
  },

  rotate() {
    if (this.selected?.kind !== 'floor') return this.notify('Pick some furniture first, then turn it.');
    this.turn = (this.turn + 1) % 4;
  },

  undo() {
    this.cancelSelection();
    if (this.editor.undo()) {
      this.notify('Last decoration edit undone.');
      this.save();
    } else this.notify('Decorate something first, then undo your last edit.');
    rebuildDecorations();
    this.refresh();
  },

  setStyle(key, value) {
    this.state.house_style[key] = value;
    this.changedStyle();
  },

  setCastle(key, value) {
    this.state.house_style.castle[key] = value;
    this.changedStyle();
  },

  setKind(kind) {
    this.cancelSelection();
    this.state.house_style.kind = kind;
    this.page = 0;
    this.changedStyle();
    this.notify(kind === 'castle' ? 'Your home is a castle now!' : 'Back to your cozy cottage.');
  },

  changedStyle() {
    rebuildWorld();
    this.save();
    this.refresh();
  },

  toggleNight() {
    this.state.night = !this.state.night;
    applyLight();
    this.save();
    this.refresh();
  },

  enter(room) {
    this.cancelSelection();
    this.state.room = room;
    const items = room === 'house' ? this.state.decorations.house : [];
    this.state.player = { ...SPAWN[room] };
    this.state.player = nearestOpen(items, room, this.state.player);
    this.page = 0;
    rebuildWorld();
    resetCamera();
    this.save();
    this.refresh();
  },

  // Replaces the whole home, for loading and new slots.
  show(state) {
    this.selected = null;
    this.tool = 'place';
    this.turn = 0;
    this.paint = -1;
    this.editor.load(state);
    rebuildWorld();
    resetCamera();
    applyLight();
  },

  useSlot(slot) {
    this.activeSlot = slot;
    this.slots.active = slot;
    this.autosaveAllowed = true;
    autosave = 0;
  },

  saveTo(slot) {
    this.cancelSelection();
    if (slot !== this.activeSlot && this.autosaveAllowed && !this.save()) return;
    if (!this.slots.write(slot, this.editor.snapshot())) return this.notify("Couldn't save there.");
    this.useSlot(slot);
    this.notify(`Saved to slot ${slot + 1}.`);
    this.refresh();
  },

  loadSlot(slot) {
    const { status, state } = this.slots.read(slot);
    if (status !== 'ok') return this.notify("That slot couldn't be opened. Your current home is still here.");
    this.cancelSelection();
    // Save the home we are leaving, but don't overwrite the slot we are about to load.
    if (slot !== this.activeSlot && this.autosaveAllowed && !this.save()) return;
    this.useSlot(slot);
    this.show(state);
    this.notify(`Opened slot ${slot + 1}.`);
    this.refresh();
  },

  newSlot(slot) {
    if (this.slots.read(slot).status !== 'empty') return;
    this.cancelSelection();
    if (this.autosaveAllowed && !this.save()) return;
    const state = createState();
    if (!this.slots.write(slot, state)) return this.notify("Couldn't save there.");
    this.useSlot(slot);
    this.show(state);
    this.notify(`A new little home in slot ${slot + 1}!`);
    this.refresh();
  },
};

function rebuildWorld() {
  const { room, house_style: style } = game.state;
  world.clear();
  shellWalls = {};
  if (room === 'house') {
    const shell = style.kind === 'castle' ? buildGreatHall(style.castle, style.floor) : buildCottageRoom(style.floor, style.wall);
    shellWalls = shell.walls;
    world.add(shell.group);
  } else {
    world.add(buildGarden(), style.kind === 'castle' ? buildCastleExterior(style.castle) : buildCottageExterior());
  }
  rebuildDecorations();
}

function rebuildDecorations() {
  decorations.clear();
  overlay.clear();
  previewKey = '';
  const { room, house_style: style } = game.state;
  if (room !== 'house') return;
  game.state.decorations.house.forEach((data, index) => {
    const object = itemObject(data);
    object.userData = { kind: 'floor', index };
    decorations.add(object);
  });
  if (style.kind !== 'castle') return;
  game.state.wall_decorations.forEach((data, index) => {
    const object = hangingObject(data, style.castle);
    object.userData = { kind: 'wall', index, wall: data.wall };
    decorations.add(object);
  });
}

function applyLight() {
  const night = game.state.night;
  scene.background = new THREE.Color(night ? '#2f2c4e' : '#e9e2e8');
  hemisphere.intensity = night ? 0.85 : 1.9;
  hemisphere.color.set(night ? '#aeb4ff' : '#ffffff');
  sun.intensity = night ? 0.45 : 1.5;
  sun.color.set(night ? '#b9c4ff' : '#fff1dc');
  setGlow(night);
}

function resetCamera() {
  const indoors = game.state.room === 'house';
  const [width, height] = indoors ? [27, 17] : [30, 20];
  const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const distance = Math.max(width / 2 / (half * camera.aspect), height / 2 / half) + 5;
  controls.target.set(indoors ? 0 : -0.3, 0.8, indoors ? 0 : -0.6);
  camera.position.set(0, Math.sin(0.82) * distance, Math.cos(0.82) * distance).add(controls.target);
  controls.minDistance = distance * 0.45;
  controls.maxDistance = distance * 1.25;
  controls.update();
}

function resize() {
  const { clientWidth: w, clientHeight: h } = stage;
  if (!w || !h) return;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  resetCamera();
}

function aimRay(event) {
  const bounds = renderer.domElement.getBoundingClientRect();
  pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
}

function decorating() {
  return game.mode === 'decorate' && game.state.room === 'house';
}

function updatePreview() {
  let data = null;
  if (decorating() && game.selected) {
    raycaster.setFromCamera(pointer, camera);
    data = aimAt(raycaster.ray, game.selected, game.turn, game.paint);
  }
  const valid = data ? game.editor.fits(game.selected.kind, data) : false;
  const key = data ? JSON.stringify([data, valid]) : '';
  if (key === previewKey) return;
  previewKey = key;
  overlay.clear();
  if (data) overlay.add(previewObject(game.selected.kind, data, valid, game.state.house_style.castle));
}

function click() {
  if (!decorating()) {
    // Clicking the front door in the garden goes inside.
    if (game.mode !== 'saves' && game.state.room === 'garden') {
      raycaster.setFromCamera(pointer, camera);
      const point = raycaster.intersectObjects(world.children, true)[0]?.point;
      if (point && point.x > -2.3 && point.x < -0.4 && point.y < 2.4 && point.z < -1.4 && point.z > -3) game.enter('house');
    }
    return;
  }
  raycaster.setFromCamera(pointer, camera);
  if (game.selected) {
    const data = aimAt(raycaster.ray, game.selected, game.turn, game.paint);
    if (!data) return;
    const moving = Boolean(game.editor.held);
    if (!game.editor.place(game.selected.kind, data)) return game.notify('Try a clear space. Keep the doorway open!');
    if (moving) {
      game.selected = null;
      game.tool = 'move';
    }
    rebuildDecorations();
    game.save();
    game.refresh();
    return;
  }
  if (game.tool !== 'move' && game.tool !== 'remove') return;
  const found = pick(raycaster, decorations.children);
  if (!found) return;
  if (game.tool === 'remove') {
    game.editor.remove(found.kind, found.index);
    game.notify('Removed. You can always add it again.');
    game.save();
  } else {
    const data = game.editor.pickUp(found.kind, found.index);
    game.selected = { kind: found.kind, id: data.id };
    game.turn = data.turn ?? 0;
    game.paint = data.color;
    game.tool = 'place';
    game.notify('Click a new spot. R turns it; right-click puts it back.');
  }
  rebuildDecorations();
  game.refresh();
}

// A click is a press that doesn't turn into a camera drag.
let press = null;
const canvas = renderer.domElement;
canvas.addEventListener('pointerdown', (event) => {
  aimRay(event);
  document.activeElement?.blur();
  press = event.isPrimary && event.button === 0 ? { x: event.clientX, y: event.clientY } : null;
  if (event.button === 2) game.cancel();
});
canvas.addEventListener('pointermove', aimRay);
canvas.addEventListener('pointerup', (event) => {
  aimRay(event);
  if (press && event.isPrimary && Math.hypot(event.clientX - press.x, event.clientY - press.y) < 8) click();
  press = null;
});
canvas.addEventListener('contextmenu', (event) => event.preventDefault());

const DIRECTIONS = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };

addEventListener('keydown', (event) => {
  if (DIRECTIONS[event.code]) {
    keys.add(event.code);
    event.preventDefault();
  } else if (event.code === 'KeyZ' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    if (game.mode !== 'saves') game.undo();
  } else if (event.ctrlKey || event.metaKey || event.repeat) {
    return;
  } else if (event.code === 'KeyB') game.setMode(game.mode === 'decorate' ? 'explore' : 'decorate');
  else if (event.code === 'KeyR') {
    if (decorating()) game.rotate();
  } else if (event.code === 'Escape') game.setMode('explore');
  else if (event.code === 'F6') {
    event.preventDefault();
    game.setMode(game.mode === 'saves' ? 'explore' : 'saves');
  }
});
addEventListener('keyup', (event) => keys.delete(event.code));
addEventListener('blur', () => keys.clear());
addEventListener('pagehide', () => game.save());

for (const pad of document.querySelectorAll('[data-walk]')) {
  pad.addEventListener('pointerdown', (event) => {
    pad.setPointerCapture(event.pointerId);
    keys.add(pad.dataset.walk);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(type, () => keys.delete(pad.dataset.walk));
}

function walk(delta) {
  const direction = { x: 0, y: 0 };
  for (const code of keys) {
    const step = DIRECTIONS[code];
    if (step) {
      direction.x += step[0];
      direction.y += step[1];
    }
  }
  direction.x = Math.sign(direction.x);
  direction.y = Math.sign(direction.y);
  const moving = Boolean(direction.x || direction.y);
  if (moving) {
    const state = game.state;
    const items = state.room === 'house' ? state.decorations.house : [];
    state.player = walkStep(items, state.room, state.player, direction, delta);
    walkTime += delta * 9;
    princess.group.rotation.y = Math.atan2(direction.x, direction.y);
    // While decorating, walking to the door must not throw away the selection.
    const door = game.mode === 'explore' ? doorAt(state.room, state.player, direction) : null;
    if (door) game.enter(door);
  } else walkTime = 0;
  const pos = toWorld(game.state.player);
  princess.group.position.set(pos.x, Math.abs(Math.sin(walkTime)) * 0.08, pos.z);
  princess.feet.forEach((foot, i) => {
    foot.position.z = 0.05 + Math.sin(walkTime) * (i ? -0.15 : 0.15);
  });
}

let last = performance.now();
function frame(now) {
  const delta = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (game.mode !== 'saves') {
    walk(delta);
    autosave += delta;
    if (autosave >= 15) game.save();
  }
  if (toastTimer > 0 && (toastTimer -= delta) <= 0) $('toast').hidden = true;

  // Hide a side wall, and what hangs on it, when the camera is outside it.
  if (shellWalls.left) {
    shellWalls.left.visible = camera.position.x > -12;
    shellWalls.right.visible = camera.position.x < 12;
    for (const object of decorations.children) {
      if (object.userData.wall) object.visible = shellWalls[object.userData.wall].visible;
    }
  }
  fireflies.visible = game.state.night && game.state.room === 'garden';
  fireflies.position.set(Math.sin(now / 1700) * 0.5, Math.sin(now / 1100) * 0.25, Math.cos(now / 2100) * 0.4);
  updatePreview();
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

function start() {
  game.activeSlot = game.slots.active;
  const { status, state } = game.slots.read(game.activeSlot);
  if (state) game.editor.load(state);
  game.autosaveAllowed = status !== 'corrupt';
  // Claim an empty slot now, so the home on screen is never mistaken for free space.
  if (status === 'empty') game.save();
  rebuildWorld();
  applyLight();
  new ResizeObserver(resize).observe(stage);
  resize();
  if (status === 'corrupt') {
    game.setMode('saves');
    game.notify("This save couldn't be opened. Choose another slot.");
  } else {
    game.refresh();
    game.notify('Welcome, Princess! Your little kingdom is yours to make.');
  }
  requestAnimationFrame(frame);
}

start();
// For browser checks from the console.
window.petal = { game, camera, THREE };
