// Castle exterior, great hall and wall hangings.
import * as THREE from 'three';
import { Builder, EMBLEM_SHAPES } from './shapes.js';
import { PAINT_COLORS, STONE_COLORS, ROOF_COLORS, FLOOR_COLORS } from '../catalog.js';
import { HOME_RECT, toWorldRect } from './world.js';

const shade = (hex, amount) => `#${new THREE.Color(hex).offsetHSL(0, 0, amount).getHexString()}`;
const emblemOf = (style) => EMBLEM_SHAPES[style.emblem];

function flag(b, style, x, y, z) {
  b.cyl(0.05, 0.05, 1.3, '#9c8a7a', [x, y, z]);
  b.flat('pennant', 0.75, 0.06, PAINT_COLORS[style.flag], [x + 0.05, y + 0.95, z]);
  b.flat(emblemOf(style), 0.17, 0.1, '#fff1c9', [x + 0.4, y + 0.95, z]);
}

function battlements(b, color, from, to, y, z, depth = 0.45) {
  const count = Math.floor((to - from) / 0.9);
  const step = (to - from) / count;
  for (let i = 0; i < count; i++) b.box(step * 0.55, 0.45, depth, color, [from + step * (i + 0.5), y, z]);
}

function tower(b, style, x, z, radius, height) {
  const stone = STONE_COLORS[style.stone];
  b.cyl(radius * 0.9, radius * 0.92, height, stone, [x, 0, z], { sides: 20 });
  b.cyl(radius, radius, 0.3, shade(stone, -0.08), [x, height, z], { sides: 20 });
  b.cone(radius, radius * 2, ROOF_COLORS[style.roof], [x, height + 0.3, z], { sides: 20 });
  for (const y of [height * 0.45, height * 0.75]) b.box(0.16, 0.5, 0.05, '#57506a', [x, y, z + radius * 0.91], { glow: false });
  flag(b, style, x, height + 0.2 + radius * 2, z);
}

export function door(b, style, x, z) {
  const wood = '#9c7258';
  b.flat('arch', 0.78, 0.12, shade(STONE_COLORS[style.stone], -0.18), [x, 1.12, z]);
  if (style.door === 1) {
    b.flat('arch', 0.62, 0.14, '#4f4858', [x, 0.95, z + 0.02]);
    for (let i = -2; i <= 2; i++) b.box(0.07, 1.9, 0.06, '#b9bcc8', [x + i * 0.24, 0.08, z + 0.12]);
    for (const y of [0.45, 1.0, 1.55]) b.box(1.2, 0.07, 0.06, '#b9bcc8', [x, y, z + 0.12]);
    return;
  }
  const color = style.door === 2 ? '#d890ab' : style.door === 3 ? '#8a6aa8' : wood;
  b.flat('arch', 0.62, 0.14, color, [x, 0.95, z + 0.04]);
  if (style.door === 2) b.flat('heart', 0.28, 0.08, '#fff0de', [x, 1.25, z + 0.13]);
  if (style.door === 3) {
    b.box(0.06, 1.95, 0.06, '#e0b862', [x, 0.08, z + 0.12]);
    b.flat('crown', 0.24, 0.08, '#e0b862', [x, 1.55, z + 0.15]);
  }
  if (style.door === 0) for (const dx of [-0.3, 0, 0.3]) b.box(0.03, 1.7, 0.02, shade(wood, -0.12), [x + dx, 0.08, z + 0.12]);
  for (const dx of [-0.14, 0.14]) b.ball(0.07, '#e0b862', [x + dx, 0.95, z + 0.15]);
}

// Fits inside the cottage's garden footprint so garden layouts never collide.
export function buildCastleExterior(style) {
  const b = new Builder();
  const home = toWorldRect(HOME_RECT);
  const stone = STONE_COLORS[style.stone];
  const dark = shade(stone, -0.08);
  const left = home.x0 + 0.9;
  const right = home.x1 - 0.65;
  const front = home.z1 - 0.7;
  const back = home.z0 + 0.9;
  const depth = front - back;
  b.box(right - left, 3, depth, stone, [(left + right) / 2, 0, (front + back) / 2]);
  battlements(b, dark, left, right, 3, front - 0.22);
  battlements(b, dark, left, right, 3, back + 0.22);
  // Keep with its own roof.
  const center = (left + right) / 2;
  b.box(4.6, 2, 2.6, shade(stone, 0.04), [center, 3, (front + back) / 2]);
  b.cone(3.2, 2.2, ROOF_COLORS[style.roof], [center, 5, (front + back) / 2], { sides: 4, ry: Math.PI / 4 }).scale.z = 0.65;
  flag(b, style, center, 7.1, (front + back) / 2);
  for (const x of [center - 1.3, center, center + 1.3]) b.flat('arch', 0.24, 0.06, '#a4cbd5', [x, 4.0, (front + back) / 2 + 1.32], { glow: true });
  for (const x of [center - 3, center - 1, center + 1.4]) b.flat('arch', 0.26, 0.08, '#a4cbd5', [x, 1.7, front + 0.02], { glow: true });
  b.flat('banner', 0.45, 0.06, PAINT_COLORS[style.flag], [center + 2.8, 1.75, front + 0.05]);
  b.flat(emblemOf(style), 0.26, 0.08, '#fff1c9', [center + 2.8, 1.9, front + 0.08]);
  // The gate lines up with the walk-in doorway.
  door(b, style, -1.35, front + 0.06);
  b.box(1.7, 0.1, 0.7, '#d9cdbd', [-1.35, 0, home.z1 - 0.35]);
  tower(b, style, left, back, 0.9, 5);
  tower(b, style, right - 0.2, back, 0.85, 5);
  tower(b, style, left - 0.2, front, 0.7, 4);
  tower(b, style, right, front, 0.65, 4);
  return b.group;
}

// Returns { group, walls }; side walls hide when the camera looks from outside them.
export function buildGreatHall(style, floorIndex) {
  const stone = STONE_COLORS[style.stone];
  const mortar = shade(stone, -0.07);
  const root = new Builder();

  const floorColor = FLOOR_COLORS[floorIndex];
  root.box(24.6, 0.3, 14.3, shade(floorColor, -0.2), [0, -0.33, 0]);
  for (let x = 0; x < 12; x++) {
    for (let z = 0; z < 7; z++) {
      root.box(1.95, 0.04, 1.95, (x + z) % 2 ? floorColor : shade(floorColor, 0.05), [-11 + x * 2, -0.04, -6 + z * 2]);
    }
  }
  root.box(3, 0.02, 1.6, '#b8647c', [-0.5, 0, 6.2]);

  const walls = {};
  for (const [name, length] of [['back', 24], ['left', 14], ['right', 14]]) {
    const wall = new Builder();
    wall.box(length + 0.6, 5, 0.3, stone, [0, -0.3, -0.16]);
    for (let row = 0; row < 5; row++) {
      wall.box(length, 0.04, 0.02, mortar, [0, 0.55 + row * 0.85, 0]);
      for (let x = -length / 2 + (row % 2 ? 1 : 2); x < length / 2; x += 2) wall.box(0.04, 0.85, 0.02, mortar, [x, -0.3 + row * 0.85 + (row ? 0 : 0.02), 0]);
    }
    battlements(wall, shade(stone, -0.08), -length / 2 - 0.3, length / 2 + 0.3, 4.7, -0.16, 0.34);
    walls[name] = wall;
    root.add(wall.group);
  }
  walls.back.group.position.set(0, 0, -7);
  walls.left.group.position.set(-12, 0, 0);
  walls.left.group.rotation.y = Math.PI / 2;
  walls.right.group.position.set(12, 0, 0);
  walls.right.group.rotation.y = -Math.PI / 2;

  // Built-in windows and pillars; their cells are BLOCKED_CELLS in rules.js.
  for (const x of [-8, 8]) stainedGlass(walls.back, x, 2.3, 0.05, '#8fb8d8');
  for (const x of [-4.5, 4.5]) {
    walls.back.box(0.85, 0.3, 0.55, mortar, [x, 0, 0.27]);
    walls.back.cyl(0.3, 0.32, 3.9, shade(stone, 0.06), [x, 0.3, 0.3]);
    walls.back.box(0.85, 0.3, 0.6, mortar, [x, 4.2, 0.3]);
  }
  walls.back.flat(emblemOf(style), 0.65, 0.1, PAINT_COLORS[style.flag], [0, 4.25, 0.06]);
  return { group: root.group, walls: { back: walls.back.group, left: walls.left.group, right: walls.right.group } };
}

function stainedGlass(b, x, y, z, color) {
  b.flat('arch', 0.82, 0.08, '#8d8496', [x, y, z]);
  b.flat('arch', 0.68, 0.1, color, [x, y + 0.02, z + 0.01], { glow: true });
  b.flat('flower', 0.36, 0.12, '#f0b8cc', [x, y + 0.45, z + 0.02], { glow: true });
  b.box(0.06, 2.1, 0.02, '#8d8496', [x, y - 0.93, z + 0.07]);
  b.box(1.36, 0.06, 0.02, '#8d8496', [x, y - 0.25, z + 0.07]);
}

// Origin is on the wall, centered on the hanging's cells, at floor height; faces +Z.
export function buildHanging(id, color, style) {
  const paint = PAINT_COLORS[color >= 0 ? color : style.flag];
  const b = new Builder();
  const gold = '#e0b862';
  switch (id) {
    case 'banner':
      b.box(1.7, 0.12, 0.14, gold, [0, 3.65, 0.08]);
      b.flat('banner', 0.7, 0.07, paint, [0, 2.45, 0.08]);
      b.flat(emblemOf(style), 0.4, 0.1, '#fff1c9', [0, 2.7, 0.1]);
      break;
    case 'tapestry': {
      const cloth = color >= 0 ? paint : '#b8647c';
      b.box(2.9, 0.12, 0.14, gold, [0, 3.55, 0.08]);
      b.box(2.7, 2.3, 0.07, cloth, [0, 1.25, 0.06]);
      b.box(2.35, 1.95, 0.08, '#f2e3c6', [0, 1.43, 0.07]);
      b.box(2.3, 0.65, 0.09, '#a9c49a', [0, 1.45, 0.08]);
      b.box(0.55, 0.75, 0.11, '#cfc8c4', [-0.35, 2.05, 0.08]);
      b.cone(0.4, 0.5, '#ce8fa1', [-0.35, 2.8, 0.1]).scale.z = 0.15;
      b.flat('flower', 0.22, 0.12, '#f6d27c', [0.6, 2.9, 0.09]);
      for (let x = -1.2; x <= 1.2; x += 0.3) b.box(0.08, 0.25, 0.05, gold, [x, 1.0, 0.07]);
      break;
    }
    case 'portrait': {
      b.box(1.65, 2.0, 0.14, gold, [0, 1.5, 0.08]);
      b.box(1.35, 1.7, 0.16, color >= 0 ? paint : '#bcd3e4', [0, 1.65, 0.09]);
      b.ball(0.38, '#f6d5bb', [0, 2.55, 0.18], { scale: [1, 1.1, 0.25] });
      b.flat('crown', 0.26, 0.08, '#f4cd68', [0, 3.05, 0.22]);
      b.cone(0.55, 0.75, '#d979a4', [0, 1.65, 0.19]).scale.z = 0.12;
      for (const x of [-0.13, 0.13]) b.ball(0.045, '#554254', [x, 2.6, 0.29]);
      break;
    }
    case 'torch':
      b.box(0.22, 0.45, 0.12, '#6f6678', [0, 2.0, 0.06]);
      b.cyl(0.11, 0.07, 0.75, '#8a634c', [0, 2.15, 0.28], { rx: 0.3 });
      b.cone(0.22, 0.6, color >= 0 ? paint : '#ffb45c', [0, 2.92, 0.4], { glow: true });
      b.ball(0.16, '#ffe29a', [0, 3.0, 0.4], { glow: true });
      break;
    case 'shield':
      for (const rz of [-0.7, 0.7]) b.box(0.09, 2.1, 0.05, '#b9bcc8', [0, 1.55, 0.05], { rz });
      b.flat('shield', 0.72, 0.1, gold, [0, 2.65, 0.12]);
      b.flat('shield', 0.6, 0.12, paint, [0, 2.66, 0.13]);
      b.flat(emblemOf(style), 0.3, 0.14, '#fff1c9', [0, 2.72, 0.15]);
      break;
    case 'stained':
      stainedGlass(b, 0, 2.3, 0.06, color >= 0 ? paint : '#b6a5d8');
      break;
  }
  return b.group;
}
