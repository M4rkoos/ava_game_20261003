// One builder per floor item. 1 unit = 32 Godot px; the front faces +Z; y = 0 is the floor.
import { Builder } from './shapes.js';
import { PAINT_COLORS } from '../catalog.js';

const WOOD = '#ae8569';
const LIGHT_WOOD = '#e0bd94';
const GOLD = '#e0b862';
const CREAM = '#fff0de';
const METAL = '#b9bcc8';

function legs(b, w, d, h, color = WOOD, radius = 0.07) {
  for (const x of [-w, w]) for (const z of [-d, d]) b.cyl(radius, radius, h, color, [x, 0, z]);
}

function flame(b, x, y, z, size = 0.1) {
  b.ball(size, '#ffc766', [x, y + size, z], { glow: true, scale: [1, 1.8, 1] });
}

function rugLayers(b, name, size, colors) {
  colors.forEach((color, i) => {
    b.flat(name, size * (1 - i * 0.22), 0.03, color, [0, 0.02 + i * 0.015, 0], { t: true, rx: -Math.PI / 2 });
  });
}

function bedBase(b, w, d, quilt) {
  b.box(w, 0.4, d, WOOD, [0, 0.15, 0]);
  legs(b, w / 2 - 0.15, d / 2 - 0.15, 0.15);
  b.box(w - 0.2, 0.3, d - 0.2, CREAM, [0, 0.55, 0]);
  b.box(w - 0.16, 0.14, d * 0.6, quilt, [0, 0.82, d * 0.18], { t: true });
  for (const x of [-w * 0.22, w * 0.22]) b.box(w * 0.34, 0.18, 0.55, '#fffaf1', [x, 0.85, -d / 2 + 0.55]);
}

const MODELS = {
  sofa(b) {
    legs(b, 1.3, 0.55, 0.15);
    b.box(2.9, 0.4, 1.35, '#b97194', [0, 0.15, 0], { t: true });
    b.box(2.9, 1.0, 0.35, '#d88fac', [0, 0.5, -0.5], { t: true });
    for (const x of [-0.62, 0.62]) b.box(1.18, 0.25, 1.0, '#edb2c7', [x, 0.55, 0.12], { t: true });
    for (const x of [-1.36, 1.36]) b.box(0.28, 0.5, 1.35, '#d992b0', [x, 0.5, 0], { t: true });
    b.box(0.55, 0.45, 0.2, '#f9dace', [-0.8, 0.8, -0.24]);
    b.box(0.55, 0.45, 0.2, '#bfa4ce', [0.8, 0.8, -0.24]);
  },
  bed(b) {
    bedBase(b, 2.35, 3.35, '#bda7d5');
    b.box(2.45, 1.5, 0.18, '#d1ad7a', [0, 0.15, -1.62]);
    b.box(2.45, 0.9, 0.15, '#d1ad7a', [0, 0.15, 1.64]);
    b.ball(0.16, GOLD, [0, 1.78, -1.62]);
  },
  table(b) {
    b.cyl(0.14, 0.3, 0.8, WOOD, [0, 0, 0]);
    b.cyl(0.95, 0.95, 0.14, '#deb592', [0, 0.8, 0], { t: true });
    b.cyl(0.55, 0.55, 0.02, '#fcf0da', [0, 0.94, 0]);
    b.ball(0.2, '#d8a4bb', [0, 1.13, -0.1], { t: true });
    for (const x of [-0.45, 0.45]) b.cyl(0.14, 0.1, 0.18, '#cfb6c8', [x, 0.95, 0.2], { t: true });
  },
  chair(b) {
    legs(b, 0.45, 0.45, 0.5);
    b.box(1.15, 0.22, 1.15, '#c2b0d6', [0, 0.5, 0], { t: true });
    b.box(1.15, 1.05, 0.2, '#a997c3', [0, 0.7, -0.48], { t: true });
    b.ball(0.1, '#e9daef', [0, 1.45, -0.36]);
  },
  rug(b) {
    [[1.72, '#c99aa9'], [1.5, '#edc5cf'], [1.25, '#dba8bb'], [1.0, '#edc5cf']].forEach(([r, color], i) => {
      b.cyl(r, r, 0.03, color, [0, i * 0.012, 0], { t: true, sides: 36 }).scale.z = 0.7;
    });
    b.flat('flower', 0.45, 0.03, '#f7e4dc', [0, 0.07, 0], { rx: -Math.PI / 2 });
  },
  shelf(b) {
    b.box(2.45, 2.2, 0.2, '#80685d', [0, 0, -0.45]);
    for (const x of [-1.2, 1.2]) b.box(0.14, 2.2, 1.0, WOOD, [x, 0, -0.05]);
    for (const y of [0.05, 0.75, 1.45, 2.15]) b.box(2.5, 0.12, 1.05, '#c69d7b', [0, y, -0.05], { t: true });
    const books = ['#cba0b6', '#a3bda8', '#d8be85', '#a9a5cc'];
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 8; i++) {
        b.box(0.2, 0.5 - (i % 3) * 0.06, 0.55, books[(i + row) % 4], [-0.95 + i * 0.27, 0.17 + row * 0.7, -0.05]);
      }
    }
  },
  lamp(b) {
    b.cyl(0.25, 0.35, 0.1, '#bca071', [0, 0, 0]);
    b.cyl(0.06, 0.06, 1.7, '#bca071', [0, 0.1, 0]);
    b.cyl(0.3, 0.45, 0.55, '#f3dca4', [0, 1.6, 0], { t: true, glow: true });
    b.ball(0.08, GOLD, [0, 2.2, 0]);
  },
  fireplace(b) {
    b.box(2.45, 1.7, 0.7, '#d4b8ad', [0, 0, -0.3], { t: true });
    b.flat('arch', 0.55, 0.05, '#57474f', [0, 0.78, 0.07]);
    for (let i = 0; i < 3; i++) b.cone(0.2, 0.55 + (i % 2) * 0.25, '#f2a55f', [-0.3 + i * 0.3, 0.05, 0.14], { glow: true });
    b.box(2.6, 0.16, 1.0, '#edcfc0', [0, 1.7, -0.2], { t: true });
    b.box(2.3, 0.08, 0.6, '#b9a39a', [0, 0, 0.3]);
    b.flat('flower', 0.22, 0.1, '#dea2bd', [0.75, 2.08, -0.2]);
  },
  plant(b) {
    b.cyl(0.4, 0.28, 0.55, '#c78f7c', [0, 0, 0], { t: true });
    b.cyl(0.06, 0.06, 0.9, '#719778', [0, 0.5, 0]);
    for (let i = 0; i < 6; i++) {
      const angle = i * 2.1;
      b.ball(0.28, i % 2 ? '#83ac84' : '#98b991', [Math.cos(angle) * 0.25, 0.75 + i * 0.14, Math.sin(angle) * 0.25], { scale: [1, 0.6, 1] });
    }
  },
  vanity(b) {
    legs(b, 1.1, 0.5, 0.6, '#b58a64');
    b.box(2.45, 0.4, 1.25, '#d7a5ba', [0, 0.6, 0], { t: true });
    b.box(2.0, 0.08, 0.05, '#f1cfda', [0, 0.76, 0.63]);
    const mirror = b.cyl(0.75, 0.75, 0.14, '#d7b47c', [0, 1.05, -0.45], { rx: Math.PI / 2 });
    mirror.position.y = 1.75;
    const glass = b.cyl(0.6, 0.6, 0.02, '#c4e3e7', [0, 1.75, -0.37], { rx: Math.PI / 2 });
    glass.position.y = 1.75;
    b.cyl(0.14, 0.14, 0.25, '#bca5d3', [0.8, 1.0, 0.1]);
  },
  wardrobe(b) {
    b.box(2.4, 2.7, 1.2, '#c59bad', [0, 0.1, -0.08], { t: true });
    legs(b, 1.05, 0.45, 0.1);
    for (const x of [-0.57, 0.57]) b.box(1.05, 2.35, 0.08, '#edc6d2', [x, 0.28, 0.54], { t: true });
    for (const x of [-0.14, 0.14]) b.ball(0.08, '#c1a064', [x, 1.45, 0.62]);
    b.flat('crown', 0.3, 0.12, GOLD, [0, 3.0, 0.4]);
  },
  desk(b) {
    legs(b, 1.3, 0.55, 0.85);
    b.box(2.95, 0.16, 1.4, '#eed2ab', [0, 0.85, 0], { t: true });
    b.box(0.8, 0.03, 0.6, '#fff4de', [-0.15, 1.01, 0.1], { ry: 0.15 });
    b.cyl(0.14, 0.14, 0.2, '#a9a5cc', [0.8, 1.01, -0.3]);
    b.cyl(0.02, 0.02, 0.6, '#90728f', [0.8, 1.15, -0.3], { rz: -0.4 });
  },
  piano(b) {
    b.box(2.95, 1.7, 0.8, '#8c778f', [0, 0, -0.45], { t: true });
    b.box(2.95, 0.3, 0.8, '#8c778f', [0, 0.65, 0.3], { t: true });
    b.box(2.7, 0.06, 0.45, '#fff2df', [0, 0.95, 0.45]);
    for (let i = 0; i < 11; i++) if (i % 3 !== 0) b.box(0.11, 0.06, 0.26, '#65586e', [-1.22 + i * 0.245, 1.01, 0.35]);
    legs(b, 1.35, 0.6, 0.65, '#8c778f');
    b.box(0.8, 0.45, 0.04, '#fff4df', [0, 1.15, -0.02]);
  },
  aquarium(b) {
    b.box(2.4, 0.7, 1.2, '#b48fa3', [0, 0, 0], { t: true });
    b.box(2.3, 0.12, 1.1, '#e3d8ad', [0, 0.7, 0]);
    // The glass is only a frame so the fish stay visible.
    for (const x of [-1.15, 1.15]) for (const z of [-0.55, 0.55]) b.box(0.08, 1.1, 0.08, '#b48fa3', [x, 0.7, z], { t: true });
    b.box(2.3, 0.9, 0.06, '#a2d9df', [0, 0.82, -0.55]);
    b.box(2.4, 0.12, 1.2, '#b48fa3', [0, 1.8, 0], { t: true });
    for (const [x, y] of [[-0.45, 1.45], [0.55, 1.15]]) {
      b.ball(0.2, '#efb176', [x, y, 0], { scale: [1.4, 0.8, 0.6] });
      b.cone(0.16, 0.3, '#efb176', [x - 0.38, y - 0.15, 0], { rz: -Math.PI / 2 });
    }
    for (const x of [-0.9, 0.9]) b.cone(0.14, 0.7, '#74ad95', [x, 0.8, -0.2]);
  },
  toybox(b) {
    b.box(1.95, 0.75, 1.2, '#b399c6', [0, 0, 0], { t: true });
    b.box(2.0, 0.18, 1.22, '#d1bae0', [0, 0.75, 0], { t: true });
    b.flat('star', 0.28, 0.06, '#f1d38f', [0, 0.4, 0.62]);
    b.ball(0.28, '#e8b0b4', [-0.5, 1.2, 0]);
    b.box(0.45, 0.45, 0.45, '#a1bba7', [0.45, 0.93, 0], { ry: 0.5 });
  },
  teddy(b) {
    const fur = '#d7b795';
    b.ball(0.45, fur, [0, 0.55, 0], { t: true, scale: [1, 1.15, 0.9] });
    b.ball(0.4, fur, [0, 1.3, 0], { t: true });
    for (const x of [-0.3, 0.3]) {
      b.ball(0.16, fur, [x, 1.65, 0], { t: true });
      b.ball(0.18, fur, [x * 1.7, 0.7, 0.1], { t: true });
      b.ball(0.22, fur, [x * 1.3, 0.22, 0.3], { t: true });
      b.ball(0.05, '#5f4c45', [x * 0.5, 1.37, 0.37]);
    }
    b.ball(0.16, '#f0d9b9', [0, 1.18, 0.34]);
    b.flat('heart', 0.16, 0.08, '#d990ac', [0, 0.65, 0.43]);
  },
  catbed(b) {
    b.cyl(0.95, 0.9, 0.22, '#ba97ba', [0, 0, 0], { t: true }).scale.z = 0.72;
    b.ring(0.82, 0.14, '#eed4dd', [0, 0.25, 0], { t: true, rx: Math.PI / 2 }).scale.y = 0.72;
    const fur = '#dcb98e';
    b.ball(0.45, fur, [0.15, 0.42, 0], { scale: [1.2, 0.65, 0.9] });
    b.ball(0.28, fur, [-0.38, 0.52, 0.2]);
    for (const x of [-0.53, -0.23]) b.cone(0.1, 0.22, fur, [x, 0.7, 0.2]);
    b.ball(0.04, '#be8b91', [-0.38, 0.48, 0.49]);
  },
  heart_rug(b) {
    rugLayers(b, 'heart', 1.15, ['#d696b1', '#f3cfdd']);
  },
  star_rug(b) {
    rugLayers(b, 'star', 1.45, ['#c0a4d5', '#f0debd']);
  },
  cloud_rug(b) {
    for (const [x, z, r] of [[-1.05, 0.15, 0.62], [-0.3, -0.15, 0.82], [0.55, -0.05, 0.75], [1.15, 0.2, 0.55], [0.1, 0.3, 0.65]]) {
      b.cyl(r, r, 0.035 + r * 0.01, '#e8edf9', [x, 0, z], { t: true, sides: 28 });
    }
  },
  stool(b) {
    legs(b, 0.35, 0.35, 0.6, '#a68c6e');
    b.cyl(0.58, 0.58, 0.2, '#9bbcb9', [0, 0.6, 0], { t: true });
  },
  dining_table(b) {
    legs(b, 1.55, 0.75, 0.85);
    b.box(3.45, 0.14, 1.95, '#eed2ab', [0, 0.85, 0], { t: true });
    for (const x of [-1, 1]) {
      b.cyl(0.42, 0.42, 0.04, '#fff2e1', [x, 0.99, 0]);
      b.cyl(0.28, 0.28, 0.02, '#dbc7d6', [x, 1.03, 0], { t: true });
      b.box(0.05, 0.03, 0.7, METAL, [x - 0.6, 0.99, 0]);
    }
    b.cyl(0.14, 0.1, 0.35, '#b6a0d3', [0, 0.99, 0], { t: true });
    b.flat('flower', 0.28, 0.12, '#e4a5c0', [0, 1.55, 0]);
  },
  cupcake_cart(b) {
    for (const x of [-0.9, 0.9]) for (const z of [-0.6, 0.6]) b.ring(0.22, 0.07, '#a88c99', [x, 0.29, z]);
    b.box(2.35, 0.75, 1.3, '#dd9fb7', [0, 0.4, 0], { t: true });
    b.box(2.45, 0.1, 1.4, '#f2ced8', [0, 1.15, 0], { t: true });
    for (let i = 0; i < 4; i++) {
      const x = -0.75 + i * 0.5;
      b.cyl(0.2, 0.14, 0.24, '#bf9cb4', [x, 1.25, 0]);
      b.ball(0.21, i % 2 ? '#fff0d8' : '#dabade', [x, 1.56, 0]);
      b.ball(0.07, '#e69baf', [x, 1.8, 0]);
    }
  },
  mirror(b) {
    b.cyl(0.55, 0.65, 0.12, '#b59a74', [0, 0, 0]).scale.z = 0.7;
    b.cyl(0.07, 0.07, 0.6, '#b59a74', [0, 0.1, 0]);
    b.ball(0.65, '#d6b982', [0, 1.55, 0], { t: true, scale: [1, 1.5, 0.12] });
    b.ball(0.52, '#bedde3', [0, 1.55, 0.05], { scale: [1, 1.5, 0.1] });
  },
  easel(b) {
    for (const x of [-0.45, 0.45]) b.box(0.1, 2.3, 0.1, '#b89a77', [x * 0.9, 0, 0.1], { rz: x * 0.35 });
    b.box(0.1, 2.2, 0.1, '#b89a77', [0, 0, -0.45], { rx: 0.3 });
    b.box(1.45, 1.15, 0.08, '#e9efdf', [0, 0.85, 0.22]);
    b.cyl(0.17, 0.17, 0.02, '#f2d394', [0.3, 1.6, 0.28], { rx: Math.PI / 2 });
    b.cone(0.42, 0.6, '#95b6a4', [-0.2, 0.95, 0.28]).scale.z = 0.1;
    b.box(1.55, 0.1, 0.3, '#b89a77', [0, 0.75, 0.25], { t: true });
  },
  harp(b) {
    b.box(1.35, 0.18, 0.6, '#c0a16b', [0, 0, 0]);
    b.cyl(0.1, 0.1, 2.3, '#d9bb7c', [-0.55, 0.15, 0], { t: true });
    b.cyl(0.08, 0.08, 1.9, '#d9bb7c', [0.55, 0.15, 0], { t: true });
    b.box(1.25, 0.14, 0.14, '#d9bb7c', [0, 2.15, 0], { t: true, rz: -0.34 });
    for (let i = 0; i < 6; i++) b.cyl(0.012, 0.012, 2.1 - i * 0.07, '#fff3d6', [-0.37 + i * 0.15, 0.15, 0], { sides: 5 });
  },
  globe(b) {
    b.cyl(0.35, 0.45, 0.12, '#b19877', [0, 0, 0]);
    b.cyl(0.07, 0.07, 0.6, '#b19877', [0, 0.1, 0]);
    b.ball(0.55, '#a3cbdc', [0, 1.2, 0], { t: true });
    for (const [x, y, z] of [[-0.25, 1.45, 0.4], [0.3, 1.1, 0.4], [-0.1, 0.95, -0.45]]) b.ball(0.22, '#95b79c', [x, y, z], { scale: [1.2, 1, 0.7] });
    b.ring(0.63, 0.04, '#c6ab7f', [0, 1.2, 0], { rz: -Math.PI / 2, arc: Math.PI * 1.2 });
  },
  basket(b) {
    b.cyl(0.62, 0.48, 0.55, '#ceb38b', [0, 0, 0], { t: true });
    ['#c49abb', '#a0bdb6', '#e6c89b'].forEach((color, i) => b.ball(0.27, color, [-0.3 + i * 0.3, 0.63, (i % 2) * 0.2]));
    b.ring(0.6, 0.05, '#b19a76', [0, 0.55, 0], { arc: Math.PI });
  },
  bathtub(b) {
    for (const x of [-1.1, 1.1]) for (const z of [-0.5, 0.5]) b.ball(0.18, '#c4a776', [x, 0.18, z]);
    b.cyl(1.7, 1.45, 0.75, '#fff4e9', [0, 0.2, 0], { t: true, sides: 28 }).scale.z = 0.55;
    b.cyl(1.5, 1.5, 0.03, '#b8dce5', [0, 0.95, 0], { sides: 28 }).scale.z = 0.55;
    for (const [x, z] of [[-0.6, -0.2], [0.15, -0.45], [0.75, 0.05], [-0.25, 0.3], [-1.0, 0.15]]) b.ball(0.24, '#f4fbfc', [x, 1.02, z]);
    b.cyl(0.07, 0.07, 0.7, '#bfa576', [-1.5, 0.9, -0.3]);
    b.box(0.45, 0.1, 0.1, '#bfa576', [-1.3, 1.55, -0.3]);
  },
  screen(b) {
    for (let i = 0; i < 3; i++) {
      const x = -0.97 + i * 0.97;
      const ry = i === 1 ? -0.25 : 0.25;
      b.box(0.98, 2.4, 0.1, '#bda072', [x, 0.1, 0], { ry });
      b.box(0.78, 2.15, 0.14, '#bca9d2', [x, 0.22, 0], { ry, t: true });
      b.flat('flower', 0.24, 0.18, '#e5d2e9', [x, 1.55, 0], { ry });
    }
  },
  crystal(b) {
    b.cyl(0.65, 0.72, 0.15, '#8f86a8', [0, 0, 0]).scale.z = 0.75;
    [[-0.4, 0.8], [0, 1.45], [0.4, 1.0]].forEach(([x, h], i) => {
      const color = i === 1 ? '#d9c8ea' : '#b6a0d3';
      b.cyl(0.22, 0.22, h, color, [x, 0.12, 0], { t: true, glow: true, sides: 6 });
      b.cone(0.22, 0.35, color, [x, 0.12 + h, 0], { t: true, glow: true, sides: 6 });
    });
  },
  chandelier(b) {
    b.cyl(0.4, 0.55, 0.12, '#c5a779', [0, 0, 0]).scale.z = 0.75;
    b.cyl(0.06, 0.06, 1.55, '#c5a779', [0, 0.1, 0]);
    b.box(1.25, 0.07, 0.07, '#c5a779', [0, 1.05, 0]);
    for (const x of [-0.6, 0, 0.6]) {
      const y = x === 0 ? 1.65 : 1.1;
      b.cyl(0.09, 0.09, 0.4, '#f6e0b4', [x, y, 0], { t: true });
      flame(b, x, y + 0.4, 0);
    }
  },
  throne(b) {
    b.box(1.95, 0.2, 1.45, '#cfc8c4', [0, 0, 0]);
    b.box(1.5, 0.55, 1.15, GOLD, [0, 0.2, -0.05]);
    b.box(1.2, 0.2, 0.95, '#b8546c', [0, 0.75, 0.05], { t: true });
    b.box(1.5, 2.1, 0.25, GOLD, [0, 0.7, -0.55]);
    b.box(1.1, 1.6, 0.08, '#b8546c', [0, 0.95, -0.42], { t: true });
    for (const x of [-0.72, 0.72]) {
      b.box(0.22, 0.45, 1.05, GOLD, [x, 0.75, 0]);
      b.ball(0.16, GOLD, [x, 1.28, 0.5]);
      b.ball(0.18, GOLD, [x, 2.9, -0.55]);
    }
    b.flat('crown', 0.36, 0.2, '#f2d183', [0, 3.05, -0.55]);
  },
  armor(b) {
    b.cyl(0.55, 0.6, 0.15, '#8f8a94', [0, 0, 0]);
    for (const x of [-0.2, 0.2]) b.cyl(0.14, 0.12, 0.85, METAL, [x, 0.15, 0]);
    b.cyl(0.42, 0.28, 0.85, METAL, [0, 1.0, 0]);
    for (const x of [-0.45, 0.45]) {
      b.ball(0.2, METAL, [x, 1.75, 0]);
      b.cyl(0.1, 0.09, 0.75, METAL, [x, 0.98, 0]);
    }
    b.ball(0.3, METAL, [0, 2.15, 0]);
    b.box(0.36, 0.07, 0.08, '#4f4858', [0, 2.13, 0.27]);
    b.ball(0.18, '#c4647c', [0, 2.55, -0.05], { t: true, scale: [0.6, 1.3, 1] });
    b.cyl(0.035, 0.035, 2.4, WOOD, [0.58, 0.15, 0.2]);
    b.cone(0.11, 0.35, METAL, [0.58, 2.55, 0.2]);
    b.flat('shield', 0.3, 0.1, '#8294bd', [-0.35, 1.25, 0.42], { t: true });
  },
  candelabra(b) {
    b.cyl(0.3, 0.42, 0.12, GOLD, [0, 0, 0], { t: true });
    b.cyl(0.05, 0.05, 1.8, GOLD, [0, 0.1, 0], { t: true });
    b.ring(0.36, 0.035, GOLD, [0, 1.75, 0], { t: true, arc: Math.PI, rz: Math.PI });
    for (const x of [-0.36, 0, 0.36]) {
      const y = x === 0 ? 1.9 : 1.75;
      b.cyl(0.07, 0.07, 0.35, CREAM, [x, y, 0]);
      flame(b, x, y + 0.35, 0, 0.08);
    }
  },
  treasure(b) {
    b.box(1.85, 0.7, 1.05, '#9c7258', [0, 0, 0], { t: true });
    b.box(1.85, 0.16, 1.05, '#8a634c', [0, 1.0, -0.6], { rx: -1.15, t: true });
    for (const x of [-0.65, 0.65]) b.box(0.16, 0.74, 1.09, GOLD, [x, 0, 0]);
    for (let i = 0; i < 14; i++) b.ball(0.16, i % 5 === 0 ? '#e58ab0' : '#f4cd68', [-0.7 + (i % 7) * 0.23, 0.74 + (i % 3) * 0.05, -0.18 + Math.floor(i / 7) * 0.35]);
    b.flat('heart', 0.14, 0.08, GOLD, [0, 0.4, 0.55]);
  },
  dragon(b) {
    b.box(1.85, 0.4, 1.85, '#bcb4bc', [0, 0, 0]);
    const skin = '#8fae98';
    b.ball(0.55, skin, [0, 0.95, -0.1], { t: true, scale: [1, 1.1, 1.15] });
    b.ball(0.32, '#d9d3a8', [0, 0.88, 0.32], { scale: [1, 1.2, 0.7] });
    b.cyl(0.2, 0.28, 0.65, skin, [0, 1.25, 0.2], { t: true, rx: 0.3 });
    b.ball(0.36, skin, [0, 2.05, 0.45], { t: true });
    b.ball(0.22, skin, [0, 1.95, 0.75], { t: true });
    for (const x of [-0.17, 0.17]) {
      b.ball(0.065, '#4f4858', [x, 2.15, 0.76]);
      b.cone(0.09, 0.35, '#e6ce9d', [x, 2.3, 0.3], { rz: -x });
      b.flat('pennant', 0.75, 0.08, '#a9c6ad', [x * 2.6, 1.45, -0.3], { t: true, ry: x > 0 ? 0 : Math.PI, rz: 0.35 });
    }
    b.cone(0.25, 1.0, skin, [0.45, 0.55, -0.55], { t: true, rz: -1.35 });
  },
  fourposter(b) {
    bedBase(b, 3.3, 3.85, '#b8647c');
    for (const x of [-1.6, 1.6]) {
      for (const z of [-1.86, 1.86]) {
        b.cyl(0.09, 0.09, 2.9, '#9c7258', [x, 0, z]);
        b.ball(0.15, GOLD, [x, 2.98, z]);
      }
      b.box(0.22, 2.2, 0.55, '#cf8ea6', [x, 0.6, -1.55], { t: true });
      b.box(0.1, 0.3, 3.8, '#cf8ea6', [x, 2.55, 0], { t: true });
    }
    for (const z of [-1.86, 1.86]) b.box(3.3, 0.3, 0.1, '#cf8ea6', [0, 2.55, z], { t: true });
    b.box(3.2, 1.5, 0.15, '#9c7258', [0, 0.3, -1.84]);
  },
  banquet(b) {
    legs(b, 2.25, 0.7, 0.85, '#8a634c', 0.12);
    b.box(4.95, 0.18, 1.95, '#b98d6a', [0, 0.85, 0]);
    b.box(4.0, 0.04, 0.8, '#b8647c', [0, 1.03, 0], { t: true });
    for (const x of [-1.8, -0.6, 0.6, 1.8]) for (const z of [-0.65, 0.65]) b.cyl(0.24, 0.24, 0.04, '#fff2e1', [x, 1.03, z]);
    for (const x of [-1.2, 1.2]) {
      b.cyl(0.05, 0.15, 0.4, GOLD, [x, 1.07, 0]);
      b.cyl(0.05, 0.05, 0.25, CREAM, [x, 1.47, 0]);
      flame(b, x, 1.72, 0, 0.07);
    }
    b.ball(0.38, '#c99a62', [0, 1.3, 0], { scale: [1.3, 0.7, 0.9] });
    for (const x of [-0.25, 0.1, 0.32]) b.ball(0.13, '#d86f7c', [x, 1.56, 0]);
  },
};

export const MODEL_IDS = Object.keys(MODELS);

// color is a PAINT_COLORS index, or -1 for the original look.
export function buildItem(id, color = -1) {
  const builder = new Builder(color >= 0 ? PAINT_COLORS[color] : null);
  MODELS[id](builder);
  return builder.group;
}
