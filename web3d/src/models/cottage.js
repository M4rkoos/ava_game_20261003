// Cottage exterior, cottage room and the garden they stand in.
import * as THREE from 'three';
import { Builder } from './shapes.js';
import { FLOOR_COLORS, WALL_COLORS } from '../catalog.js';
import { HOME_RECT, POND_RECT, BOUNDS } from '../rules.js';
import { toWorldRect } from './world.js';

const shade = (hex, amount) => `#${new THREE.Color(hex).offsetHSL(0, 0, amount).getHexString()}`;

export function buildCottageExterior() {
  const b = new Builder();
  const home = toWorldRect(HOME_RECT);
  const x = (home.x0 + home.x1) / 2;
  const front = home.z1 - 0.6;
  const back = home.z0 + 0.6;
  const z = (front + back) / 2;
  b.box(10.6, 3.4, front - back, '#fff1df', [x, 0, z]);
  // Two sloping roof halves over a gable.
  const slope = Math.atan2(2.6, 3.2);
  for (const side of [-1, 1]) b.box(11.6, 0.3, 4, '#ce8fa1', [x, 4.55, z + side * 1.55], { rx: side * slope });
  b.box(11.7, 0.3, 0.4, '#ab7584', [x, 5.65, z]);
  for (const dx of [-5.25, 5.25]) b.cone(3.2, 2.4, '#fae8d3', [x + dx, 3.4, z], { sides: 4 }).scale.x = 0.04;
  b.box(0.9, 2.2, 0.9, '#d6a995', [x + 3.4, 4.3, z - 1.2]);
  for (const dx of [-3.2, 0.3]) {
    b.flat('arch', 0.75, 0.08, '#d9b09a', [x + dx, 1.6, front + 0.02]);
    b.flat('arch', 0.6, 0.1, '#a4cbd5', [x + dx, 1.62, front + 0.04], { glow: true });
    b.box(0.08, 1.9, 0.04, '#fff0da', [x + dx, 0.8, front + 0.1]);
    b.box(1.7, 0.28, 0.4, '#b78976', [x + dx, 0.35, front + 0.15]);
    for (let i = 0; i < 5; i++) b.ball(0.16, '#e8a4ba', [x + dx - 0.6 + i * 0.3, 0.75, front + 0.2]);
  }
  b.flat('arch', 0.72, 0.1, '#c39285', [-1.35, 1.02, front + 0.03]);
  b.flat('arch', 0.6, 0.14, '#d8afb0', [-1.35, 0.9, front + 0.05]);
  b.ball(0.08, '#bb8c50', [-1.05, 0.95, front + 0.16]);
  b.box(1.7, 0.1, 0.7, '#e6c9ac', [-1.35, 0, home.z1 - 0.3]);
  return b.group;
}

export function buildCottageRoom(floorIndex, wallIndex) {
  const floor = FLOOR_COLORS[floorIndex];
  const wall = WALL_COLORS[wallIndex];
  const trim = '#fff0df';
  const root = new Builder();
  root.box(24.6, 0.3, 14.3, shade(floor, -0.2), [0, -0.33, 0]);
  for (let row = 0; row < 14; row++) {
    const offset = (row % 3) * 1.5;
    for (let start = -12 - offset; start < 12; start += 4.5) {
      const from = Math.max(-12, start);
      const to = Math.min(12, start + 4.5);
      if (to > from) root.box(to - from - 0.04, 0.04, 0.96, (row + Math.round(start)) % 2 ? floor : shade(floor, 0.035), [(from + to) / 2, -0.04, -6.5 + row]);
    }
  }
  root.box(3, 0.02, 1.2, '#d0a89b', [-0.5, 0, 6.4]);

  const walls = {};
  for (const [name, length] of [['back', 24], ['left', 14], ['right', 14]]) {
    const b = new Builder();
    b.box(length + 0.5, 3.3, 0.25, wall, [0, -0.3, -0.14]);
    for (let x = -length / 2 + 0.5; x < length / 2; x += 1) b.box(0.07, 2.7, 0.02, shade(wall, -0.04), [x, 0.15, 0]);
    b.box(length, 0.22, 0.1, trim, [0, 0, 0.02]);
    b.box(length + 0.5, 0.18, 0.4, trim, [0, 3, -0.1]);
    walls[name] = b;
    root.add(b.group);
  }
  walls.back.group.position.set(0, 0, -7);
  walls.left.group.position.set(-12, 0, 0);
  walls.left.group.rotation.y = Math.PI / 2;
  walls.right.group.position.set(12, 0, 0);
  walls.right.group.rotation.y = -Math.PI / 2;

  const back = walls.back;
  for (const x of [-8, 7]) {
    back.box(3, 1.7, 0.1, trim, [x, 0.9, 0.04]);
    back.box(2.6, 1.3, 0.12, '#b3d9df', [x, 1.1, 0.05], { glow: true });
    back.box(0.12, 1.3, 0.14, trim, [x, 1.1, 0.06]);
    back.box(2.6, 0.1, 0.14, trim, [x, 1.75, 0.06]);
    for (const side of [-1, 1]) back.box(0.55, 1.75, 0.08, '#dcaac0', [x + side * 1.35, 0.9, 0.14]);
  }
  back.box(2.6, 1.5, 0.1, '#c7a05f', [-0.5, 1.1, 0.05]);
  back.box(2.3, 1.2, 0.12, '#f9e7ed', [-0.5, 1.25, 0.06]);
  back.flat('crown', 0.45, 0.16, '#d5ae5e', [-0.5, 1.85, 0.08]);
  return { group: root.group, walls: { back: walls.back.group, left: walls.left.group, right: walls.right.group } };
}

export function buildGarden() {
  const b = new Builder();
  const area = toWorldRect(BOUNDS.garden);
  b.box(area.x1 - area.x0 + 1.5, 0.5, area.z1 - area.z0 + 1.5, '#bfd9ae', [(area.x0 + area.x1) / 2, -0.5, (area.z0 + area.z1) / 2]);
  // Paths from the door, matching the Godot garden.
  b.box(2.8, 0.02, 9.2, '#ecdabb', [-0.96, 0, 2.3]);
  b.box(18.8, 0.025, 2, '#ecdabb', [0.03, 0, 2.4]);
  for (let i = 0; i < 9; i++) b.box(1.3, 0.04, 0.45, '#f5e7ce', [-1.4 + (i % 2) * 0.7, 0, -1.2 + i * 0.75]);

  const pond = toWorldRect(POND_RECT);
  const cx = (pond.x0 + pond.x1) / 2;
  const cz = (pond.z0 + pond.z1) / 2;
  b.cyl(3, 3, 0.1, '#a1bd9a', [cx, 0, cz], { sides: 32 });
  b.cyl(2.7, 2.7, 0.12, '#8fc7cd', [cx, 0, cz], { sides: 32 });
  for (const [x, z] of [[1.2, 0.6], [-1.1, -0.8]]) {
    b.cyl(0.55, 0.55, 0.03, '#79aa84', [cx + x, 0.12, cz + z]);
    b.flat('flower', 0.28, 0.1, '#f2b9cc', [cx + x, 0.24, cz + z], { rx: -Math.PI / 2 });
  }
  for (let x = area.x0 + 0.3; x < area.x1; x += 0.94) {
    if (x > -2.6 && x < 0.7) continue;
    b.box(0.28, 0.85, 0.12, '#f7edda', [x, 0, area.z1]);
    b.box(0.94, 0.1, 0.06, '#f7edda', [x + 0.47, 0.45, area.z1]);
  }
  const petals = ['#f0a8c1', '#fff1ce', '#c0a4d7'];
  [[-12.6, -0.6], [-10.5, 5.6], [-7, 0.2], [4.6, -8.4], [4.2, 0], [11.4, 0.6], [11.3, 6.4], [-5.2, 6.6], [5.5, 5.8]].forEach(([x, z], i) => {
    for (let j = 0; j < 4; j++) {
      const px = x + (j % 2) * 0.5;
      const pz = z + Math.floor(j / 2) * 0.45;
      b.cyl(0.03, 0.03, 0.3, '#6c9d78', [px, 0, pz]);
      b.ball(0.17, petals[(i + j) % 3], [px, 0.38, pz], { scale: [1, 0.7, 1] });
    }
  });
  for (const [x, z] of [[-10.5, 1], [8.5, 4.6], [11, -1.6]]) {
    b.cyl(0.2, 0.26, 1.3, '#ae8d72', [x, 0, z]);
    b.ball(1.1, '#ce9fb5', [x - 0.45, 1.9, z]);
    b.ball(1.2, '#e8b7cb', [x + 0.4, 2.2, z]);
    b.ball(0.9, '#dfa7bd', [x, 2.8, z]);
  }
  return b.group;
}
