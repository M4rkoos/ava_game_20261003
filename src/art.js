// Every drawing in the game, built from the small shape helpers in gfx.js.
// Coordinates are in stage pixels; items are drawn around their own center.
import {
  CATALOG, CUP_COLORS, DRESS_COLORS, FLOOR_COLORS, GAME_ITEMS, HAIR_COLORS, ICECREAM_COLORS, PET_COLORS, PET_TYPES, SKIN_COLORS, WALL_COLORS,
} from './data.js';
import { add, clamp, mul, normalize, rect, rectAt, sub, v } from './geometry.js';
import {
  arc, box, circle, darken, ellipse, fillRect, flower, itemTint, lighten, line, poly, resetTransform, setTint, setTransform, strokeRect, text, textWidth,
} from './gfx.js';
import { drawCastleExterior, drawCastleIcon, drawCastleItem } from './castleArt.js';

const TAU = Math.PI * 2;
// Not offered in Dress up; she wears it at the pool.
export const SWIMSUIT = 9;
const now = () => performance.now();
let game = null;
let drawingPicture = false;

export function bindGame(value) {
  game = value;
}

// Picture buttons show machines and swings at rest.
export function setDrawingPicture(value) {
  drawingPicture = value;
}

export function drawGarden() {
  box(rect(24, 116, 904, 596), 'afd1a6', 20);
  box(rect(40, 132, 872, 564), 'bfd9ae', 16);
  // Deterministic grass details: drawing doesn't change the random seed or saved world.
  for (let i = 0; i < 155; i++) {
    const x = 58.0 + i * 117.7 % 838.0;
    const y = 155.0 + i * 73.3 % 519.0;
    line(v(x - 3, y), v(x, y - 4), 'a7c79b', 1);
    line(v(x, y - 4), v(x + 3, y), 'a7c79b', 1);
  }
  box(rect(404, 365, 89, 296), 'ecdabb', 28);
  box(rect(180, 485, 602, 65), 'ecdabb', 30);
  box(rect(768, 488, 160, 60), 'ecdabb', 12);
  for (let i = 0; i < 5; i++) {
    box(rect(782 + i * 29, 502 + i % 2 * 12, 24, 15), 'f5e7ce', 5);
  }
  for (const y of [482, 552]) {
    box(rect(875, y, 10, 26), 'f6ebd9', 4);
    circle(v(880, y), 7, 'd9a7c3');
  }
  box(rect(854, 438, 71, 36), 'f8efdd', 7, 'baa386');
  setTransform(v(874, 455), 0, 0.43);
  drawUiIcon('community');
  resetTransform();
  poly([v(897, 447), v(913, 456), v(897, 465)], 'a18aa7');
  for (let i = 0; i < 10; i++) {
    box(rect(418 + i % 2 * 20, 406 + i * 23, 44, 15), 'f5e7ce', 6);
  }
  for (let i = 0; i < 11; i++) {
    ellipse(v(213 + i * 48, 516 + Math.sin(i * 2.0) * 10), v(14, 7), 'f5e7ce');
  }
  // Pond with ripples and lily pads.
  box(rect(700, 148, 203, 190), 'a1bd9a', 63);
  box(rect(711, 155, 180, 171), '8fc7cd', 57);
  box(rect(722, 166, 158, 145), 'a7d7d9', 49);
  for (let i = 0; i < 6; i++) {
    const y = 188.0 + i * 21;
    line(v(751 + Math.sin(i * 1.9) * 12, y), v(820 + Math.sin(i * 1.9) * 12, y), 'cce8e2', 2);
  }
  ellipse(v(845, 262), v(19, 10), '79aa84');
  flower(v(845, 257), 'f2b9cc', 8);
  ellipse(v(748, 214), v(13, 8), '79aa84');
  if (game.castle.on) drawCastleExterior(game.castle);
  else drawCottage();
  drawGardenFence();
}

function drawCottage() {
  // Cottage: chunky shapes, soft shadow, and a scalloped rose roof.
  ellipse(v(309, 377), v(209, 23), 'a6bf97');
  box(rect(136, 228, 340, 147), 'fae8d3', 7, 'cfa786');
  box(rect(149, 239, 314, 125), 'fff1df', 5);
  box(rect(405, 171, 30, 66), 'd6a995', 3);
  box(rect(402, 169, 36, 12), 'f3d1bd', 3);
  poly([v(112, 244), v(195, 156), v(416, 156), v(499, 244)], 'ab7584');
  poly([v(122, 232), v(200, 157), v(411, 157), v(488, 232)], 'ce8fa1');
  for (let row = 0; row < 4; row++) {
    const start = 181 - row * 17;
    const end = 433 + row * 17;
    for (let x = start; x < end; x += 30) {
      line(v(x, 170 + row * 18), v(x + 13, 180 + row * 18), 'e5afbc', 2);
    }
  }
  box(rect(112, 232, 387, 14), 'edb4bf', 5);
  for (const x of [173, 309]) {
    box(rect(x, 269, 65, 59), 'd9b09a', 16);
    box(rect(x + 5, 274, 55, 49), 'a4cbd5', 13);
    line(v(x + 32, 276), v(x + 32, 324), 'fff0da', 4);
    line(v(x + 5, 299), v(x + 59, 299), 'fff0da', 4);
    box(rect(x - 5, 326, 75, 15), 'b78976', 3);
    for (let i = 0; i < 5; i++) {
      flower(v(x + i * 13 + 6, 326), 'e8a4ba', 6);
    }
  }
  box(rect(410, 283, 63, 94), 'c39285', 24);
  box(rect(417, 290, 49, 86), 'd8afb0', 20);
  box(rect(426, 316, 30, 34), 'e9cad0', 5);
  circle(v(455, 354), 3, 'bb8c50');
  box(rect(402, 374, 80, 12), 'e6c9ac', 4);
  text(v(239, 365), 'PETAL COTTAGE', 12, 'ad817e');
}

function drawGardenFence() {
  // Low picket fence around the garden edge.
  for (let x = 58; x < 900; x += 30) {
    if (x > 403 && x < 505) {
      continue;
    }
    box(rect(x, 669, 9, 27), 'f7edda', 3);
    poly([v(x, 671), v(x + 4.5, 665), v(x + 9, 671)], 'f7edda');
    line(v(x, 681), v(x + 30, 681), 'f7edda', 4);
  }
  for (const pos of [v(73, 162), v(637, 176), v(852, 397), v(850, 624), v(322, 629)]) {
    flower(pos, 'fff1c9', 4);
    flower(add(pos, v(11, 8)), 'f4c6d4', 3);
  }
  box(rect(752, 578, 124, 44), 'bda784', 6);
  box(rect(765, 588, 98, 24), 'f8e9cf', 5);
  text(v(781, 605), 'BLOOM & BE', 11, '9f856d');
  line(v(778, 622), v(778, 642), 'a88f71', 4);
  line(v(852, 622), v(852, 642), 'a88f71', 4);
}

export function drawPlayground() {
  box(rect(24, 116, 904, 596), 'afd1a6', 20);
  box(rect(40, 132, 872, 564), 'bfd9ae', 16);
  for (let i = 0; i < 120; i++) {
    const x = 58.0 + i * 117.7 % 838.0;
    const y = 155.0 + i * 73.3 % 519.0;
    line(v(x - 3, y), v(x, y - 4), 'a7c79b', 1);
    line(v(x, y - 4), v(x + 3, y), 'a7c79b', 1);
  }
  // Sand patch and the gate path up into the community center above.
  box(rect(120, 420, 700, 230), 'eed9b0', 18);
  box(rect(440, 132, 48, 80), 'ecdabb', 10);
  box(rect(420, 132, 88, 22), 'f8efdd', 7, 'baa386');
  text(v(434, 148), 'UP', 11, '9f856d');
  for (let x = 58; x < 900; x += 30) {
    if (x > 403 && x < 505) {
      continue;
    }
    box(rect(x, 669, 9, 27), 'f7edda', 3);
    poly([v(x, 671), v(x + 4.5, 665), v(x + 9, 671)], 'f7edda');
    line(v(x, 681), v(x + 30, 681), 'f7edda', 4);
  }
  box(rect(440, 640, 48, 56), 'ecdabb', 10);
  box(rect(392, 646, 144, 22), 'f8efdd', 7, 'baa386');
  text(v(424, 662), 'BLUEBELL', 11, '9f856d');
  box(rect(752, 578, 124, 44), 'bda784', 6);
  box(rect(765, 588, 98, 24), 'f8e9cf', 5);
  text(v(771, 605), 'PLAYGROUND', 11, '9f856d');
  line(v(778, 622), v(778, 642), 'a88f71', 4);
  line(v(852, 622), v(852, 642), 'a88f71', 4);
}

export function drawHouse() {
  box(rect(24, 116, 904, 596), 'cbb7c8', 20);
  const style = game.currentStyle();
  const shared = game.room === 'community';
  const wall = WALL_COLORS[style.wall];
  const floorColor = FLOOR_COLORS[style.floor];
  box(rect(70, 144, 810, 550), 'a994a9', 12);
  box(rect(80, 144, 790, 91), wall, 8);
  for (let x = 99; x < 870; x += 28) {
    line(v(x, 149), v(x, 223), darken(wall, 0.04), 2);
    flower(v(x + 9, 184), 'ffffff55', 3);
  }
  box(rect(88, 212, 780, 462), floorColor, 3);
  for (let row = 0; row < 14; row++) {
    const y = 218.0 + row * 32;
    line(v(90, y + 29), v(866, y + 29), darken(floorColor, 0.1), 1);
    for (let column = 0; column < 6; column++) {
      const x = 94.0 + column * 144 + (row % 2 ? 72 : 0);
      if (x < 865) {
        line(v(x, y), v(x, y + 28), darken(floorColor, 0.1), 1);
        line(v(x + 12, y + 8), v(Math.min(x + 84, 864), y + 8), lighten(floorColor, 0.05), 1);
      }
    }
  }
  box(rect(84, 210, 788, 10), 'fff0df', 2);
  box(rect(78, 218, 12, 455), 'fff0df', 2);
  box(rect(866, 218, 12, 455), 'fff0df', 2);
  box(rect(78, 669, 800, 14), 'fff0df', 3);
  box(rect(417, 666, 94, 20), 'cbb7c8', 4);
  box(rect(429, 654, 70, 22), 'd0a89b', 6);
  text(v(441, 669), 'GARDEN', 10, 'fff3e0');
  if (shared) {
    box(rect(862, 326, 24, 100), '79c4d8', 6);
    box(rect(866, 334, 16, 84), 'c5eaf2', 5);
    box(rect(820, 306, 58, 22), 'fff4df', 6, '92afa9');
    text(v(833, 322), 'POOL', 11, '5f7d96');
  }
  // Two windows and a little royal portrait.
  for (const x of [172, 665]) {
    box(rect(x, 154, 98, 54), 'fff0df', 12);
    box(rect(x + 7, 160, 84, 42), 'b3d9df', 8);
    line(v(x + 49, 160), v(x + 49, 203), 'fff0df', 4);
    line(v(x + 8, 183), v(x + 90, 183), 'fff0df', 3);
    poly([v(x, 156), v(x + 27, 156), v(x + 17, 198), v(x, 207)], 'dcaac0');
    poly([v(x + 72, 156), v(x + 98, 156), v(x + 98, 207), v(x + 80, 198)], 'dcaac0');
  }
  if (shared) {
    box(rect(318, 151, 294, 53), '92afa9', 7);
    box(rect(324, 157, 282, 41), 'fff4df', 4);
    text(v(350, 184), 'COMMUNITY CENTER', 20, '7b7d95');
    for (let i = 0; i < 9; i++) {
      const x = 334 + i * 32;
      poly([v(x, 207), v(x + 24, 207), v(x + 12, 221)], ['d6a6bf', 'b3accf', 'a4c3b2', 'e2c892'][i % 4]);
    }
  } else {
    box(rect(421, 156, 86, 48), 'c7a05f', 6);
    box(rect(427, 162, 74, 36), 'f9e7ed', 3);
    poly([v(446, 174), v(453, 181), v(464, 167), v(475, 181), v(482, 174), v(478, 190), v(450, 190)], 'd5ae5e');
    circle(v(464, 181), 3, 'd17d9f');
    ellipse(v(555, 189), v(11, 11), 'f5e2c9');
    line(v(555, 189), v(555, 181), 'a89383', 2);
    line(v(555, 189), v(561, 189), 'a89383', 2);
  }
}

export function drawGrid() {
  const bounds = game.roomBounds();
  const gridColor = '#ffffff23';
  for (let x = bounds.x; x < bounds.x + bounds.w + 1; x += 32) {
    line(v(x, bounds.y), v(x, bounds.y + bounds.h), gridColor, 1);
  }
  for (let y = bounds.y; y < bounds.y + bounds.h + 1; y += 32) {
    line(v(bounds.x, y), v(bounds.x + bounds.w, y), gridColor, 1);
  }
  for (const doorway of game.protectedPaths()) {
    fillRect(doorway, '#fff1d528');
  }
}

export function drawItem(data) {
  setTransform(v(data.x, data.y), data.turn * Math.PI * 0.5);
  setTint(data.color ?? -1);
  const id = data.id;
  const playTime = GAME_ITEMS.includes(id) && !drawingPicture ? game.gameAnimation(data) : 0.0;
  if (CATALOG[id].solid) {
    const size = CATALOG[id].size;
    ellipse(v(3, size.y * 0.3), v(size.x * 0.53, size.y * 0.3), '#685e6630');
  }
  switch (id) {
    case 'pingpong':
      for (const x of [-48, 48]) {
        line(v(x, 18), v(x, 46), '9b9aa7', 5);
      }
      box(rect(-66, -42, 132, 82), '8a9aa5', 5);
      box(rect(-62, -38, 124, 72), '88b5b0', 3);
      strokeRect(rect(-58, -34, 116, 64), 'e6f4e7', 2);
      line(v(-58, -2), v(58, -2), 'e6f4e7', 2);
      box(rect(-3, -45, 6, 81), 'cedddd', 2);
      for (let y = -43; y < 36; y += 7) {
        line(v(-3, y), v(3, y), '809caa', 1);
      }
      circle(v(-38, -16), 10, 'd493b6');
      line(v(-39, -8), v(-46, 8), 'c5a47f', 4);
      circle(v(35, 11), 10, 'b5a3cf');
      line(v(35, 20), v(44, 31), 'c5a47f', 4);
      circle(v(Math.sin(playTime * 4) * 45, -16 + Math.cos(playTime * 3) * 14), 4, 'fff7e8');
      break;
    case 'pool_table':
      for (const x of [-53, 53]) {
        line(v(x, 13), v(x, 47), 'a18973', 7);
      }
      box(rect(-74, -43, 148, 86), 'a98c76', 12);
      box(rect(-65, -34, 130, 66), '85b5a3', 6);
      for (const x of [-64, 0, 64]) {
        for (const y of [-32, 31]) {
          circle(v(x, y), 6, '6c6175');
        }
      }
      for (let i = 0; i < 6; i++) {
        const x = 15 + i % 3 * 9;
        const y = -10 + Math.floor(i / 3) * 10;
        circle(v(x, y), 4, ['e9bc73', 'c4a1cd', 'd88ba9', '9dbbdb', 'fff3dd', '6c6175'][i]);
      }
      circle(v(-28 + Math.sin(playTime * 2.2) * 25, 7 + Math.sin(playTime * 1.3) * 15), 4, 'fff8e9');
      line(v(-48 + Math.sin(playTime * 3) * 4, 23), v(20, -23), 'e6c597', 3);
      break;
    case 'pinball':
      for (const x of [-15, 15]) {
        line(v(x, 19), v(x, 38), 'a197ad', 4);
      }
      box(rect(-26, -73, 52, 34), '927caa', 7);
      box(rect(-20, -68, 40, 23), 'eed4e2', 4);
      text(v(-17, -51), 'PINBALL', 8, '967299');
      box(rect(-25, -42, 50, 65), 'ad93bf', 5);
      box(rect(-20, -37, 40, 51), 'e4d5f0', 4);
      for (const p of [v(-9, -25), v(10, -21), v(0, -9)]) {
        circle(p, 6, 'd9a0b9');
        circle(p, 3, 'f4d18e');
      }
      line(v(-13, 8), v(-3, 11 - Math.sin(playTime * 8) * 6), 'e3b873', 4);
      line(v(13, 8), v(3, 11 - Math.cos(playTime * 8) * 6), 'e3b873', 4);
      star(v(0, -55), 5, 'f5d996');
      circle(v(Math.sin(playTime * 5) * 13, -15 + Math.cos(playTime * 4) * 17), 3, 'fff7e6');
      break;
    case 'drink_station':
      box(rect(-49, -12, 98, 36), 'a5bec6', 6);
      box(rect(-52, -22, 104, 12), 'ebd7bd', 4);
      for (let i = 0; i < 3; i++) {
        const x = -31 + i * 31;
        box(rect(x - 9, -61, 18, 36), 'cfdee3', 5);
        box(rect(x - 6, -55, 12, 25), ['dfb0c7', 'eacb8a', 'bba6da'][i], 3);
        line(v(x, -30), v(x, -23), '9aaaba', 3);
      }
      for (let i = 0; i < 5; i++) {
        drawCup(v(-38 + i * 19, -4), i, 0.85);
      }
      box(rect(-43, 15, 86, 7), 'c6d9dc', 3);
      break;
    case 'snack_counter':
      box(rect(-56, -20, 112, 44), 'b1beb8', 5);
      box(rect(-60, -28, 120, 12), 'e8d5b9', 4);
      for (const x of [-38, -12, 14, 40]) {
        box(rect(x - 5, -40, 10, 13), 'deb1c5', 3);
        circle(v(x, -40), 5, 'fff1de');
      }
      box(rect(-20, -9, 40, 20), 'edf1df', 3);
      flower(v(0, 1), 'd8abc5', 6);
      break;
    case 'jukebox':
      box(rect(-25, -71, 50, 99), 'bd9eb9', 24);
      box(rect(-19, -65, 38, 86), 'e9c88e', 19);
      box(rect(-13, -56, 26, 43), 'b5c8dc', 13);
      circle(v(0, -32), 9, 'f6ead4');
      circle(v(0, -32), 4, 'b599bd');
      box(rect(-15, -5, 30, 24), 'a294a9', 6);
      for (let y = 0; y < 18; y += 5) {
        line(v(-11, y), v(11, y), 'd6bfd6', 2);
      }
      break;
    case 'bulletin':
      for (const x of [-28, 28]) {
        line(v(x, -6), v(x, 21), 'ae9277', 5);
      }
      box(rect(-42, -60, 84, 55), 'ae9277', 4);
      box(rect(-37, -55, 74, 45), 'dec5a1', 3);
      for (let i = 0; i < 4; i++) {
        const x = -29 + i % 2 * 33;
        const y = -48 + Math.floor(i / 2) * 20;
        box(rect(x, y, 26, 17), ['f2e8cd', 'd8e8dd', 'e7d8ee', 'f1d6dd'][i], 1);
        circle(v(x + 13, y + 2), 2, 'b291a7');
      }
      break;
    case 'game_rug':
      box(rect(-64, -48, 128, 96), 'bfaacf', 12);
      box(rect(-58, -42, 116, 84), 'e6d8ed', 9);
      for (const x of [-25, 25]) {
        box(rect(x - 15, -18, 30, 30), 'fff0d6', 5);
        for (const p of [v(x - 7, -11), v(x + 7, 5), v(x, -3)]) {
          circle(p, 3, 'b399bf');
        }
      }
      break;
    case 'dartboard':
      for (const x of [-17, 17]) {
        line(v(x, 20), v(0, -39), 'ac947a', 4);
      }
      circle(v(0, -32), 25, 'a993b3');
      circle(v(0, -32), 20, 'dfcadf');
      circle(v(0, -32), 13, 'a9c1b6');
      circle(v(0, -32), 6, 'edc795');
      line(v(7, -38), v(19, -48), 'ab7f9d', 3);
      break;
    case 'balloons':
      ellipse(v(0, 15), v(14, 7), 'c2b392');
      for (let i = 0; i < 3; i++) {
        const p = v(-17 + i * 17, -41 - i % 2 * 20);
        line(v(0, 13), add(p, v(0, 13)), 'd1bea5', 1);
        ellipse(p, v(13, 17), ['dca7c0', 'b4a3d2', '9dc4b5'][i]);
      }
      break;
    case 'sofa':
      box(rect(-46, -30, 92, 49), 'b97194', 10);
      box(rect(-40, -31, 80, 26), 'd88fac', 10);
      box(rect(-37, -4, 74, 23), 'edb2c7', 6);
      line(v(0, -3), v(0, 17), 'd28eab', 2);
      box(rect(-49, -13, 14, 35), 'd992b0', 6);
      box(rect(35, -13, 14, 35), 'd992b0', 6);
      box(rect(-31, -18, 19, 20), 'f9dace', 5);
      box(rect(13, -18, 19, 20), 'bfa4ce', 5);
      line(v(-37, 22), v(-37, 28), 'a87e60', 4);
      line(v(37, 22), v(37, 28), 'a87e60', 4);
      break;
    case 'bed':
      box(rect(-42, -61, 84, 121), 'b79165', 8);
      box(rect(-44, -64, 88, 22), 'd1ad7a', 12);
      box(rect(-36, -45, 72, 99), 'fff0de', 7);
      box(rect(-32, -39, 29, 22), 'fffaf1', 6);
      box(rect(3, -39, 29, 22), 'fffaf1', 6);
      box(rect(-36, -9, 72, 63), 'bda7d5', 5);
      box(rect(-36, -9, 72, 15), 'd8c7e6', 3);
      for (const pos of [v(-16, 22), v(17, 34), v(-9, 46)]) {
        flower(pos, 'e8dcef', 5);
      }
      circle(v(0, -54), 4, 'f5d78e');
      break;
    case 'table':
      circle(v(0, 5), 33, 'b88d72');
      circle(v(0, 0), 32, 'deb592');
      circle(v(0, 0), 27, 'efceb0');
      ellipse(v(0, 3), v(22, 15), 'fcf0da');
      circle(v(-9, 4), 5, 'cfb6c8');
      circle(v(-9, 3), 3, 'a07663');
      circle(v(12, 4), 5, 'cfb6c8');
      circle(v(12, 3), 3, 'a07663');
      ellipse(v(1, -7), v(7, 8), 'd8a4bb');
      circle(v(1, -15), 3, 'edd7df');
      line(v(7, -8), v(12, -5), 'd8a4bb', 3);
      break;
    case 'chair':
      box(rect(-21, -26, 42, 46), 'ae8569', 8);
      box(rect(-18, -27, 36, 23), 'a997c3', 9);
      box(rect(-17, -4, 34, 23), 'c2b0d6', 6);
      circle(v(0, -17), 2, 'e9daef');
      line(v(-14, 20), v(-14, 27), 'ae8569', 3);
      line(v(14, 20), v(14, 27), 'ae8569', 3);
      break;
    case 'shelf':
      box(rect(-42, -49, 84, 66), 'ac856b', 5);
      box(rect(-36, -43, 72, 54), '80685d', 2);
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 7; i++) {
          const hex = ['cba0b6', 'a3bda8', 'd8be85', 'a9a5cc'][i % 4];
          box(rect(-31 + i * 9, -39 + row * 27, 7, 19 - i % 3 * 2), hex, 1);
          line(v(-30 + i * 9, -34 + row * 27), v(-26 + i * 9, -34 + row * 27), 'efdfc7', 1);
        }
      }
      box(rect(-40, -18, 80, 5), 'c69d7b', 1);
      box(rect(-43, 10, 86, 8), 'c69d7b', 2);
      break;
    case 'plant':
      poly([v(-14, 0), v(14, 0), v(10, 22), v(-10, 22)], 'c78f7c');
      box(rect(-17, -3, 34, 9), 'e3b199', 3);
      line(v(0, 0), v(0, -35), '719778', 3);
      for (let i = 0; i < 4; i++) {
        const side = i % 2 ? 1 : -1;
        ellipse(v(side * 9, -9 - i * 8), v(11, 6), i % 2 ? '83ac84' : '98b991');
      }
      break;
    case 'rug':
    case 'heart_rug':
    case 'star_rug':
    case 'cloud_rug':
      if (id === 'heart_rug') {
        heart(v(0, -8), 40, 'd696b1');
        heart(v(0, -8), 33, 'f3cfdd');
      } else if (id === 'star_rug') {
        star(v(0, 0), 43, 'c0a4d5');
        star(v(0, 0), 35, 'f0debd');
      } else if (id === 'cloud_rug') {
        box(rect(-52, -8, 104, 28), 'd7dcf0', 14);
        for (let i = 0; i < 4; i++) {
          circle(v(-33 + i * 22, -8), i % 2 ? 21 : 17, 'e8edf9');
        }
      } else {
        ellipse(v(0, 0), v(56, 40), 'c99aa9');
        ellipse(v(0, 0), v(51, 35), 'edc5cf');
        ellipse(v(0, 0), v(44, 29), 'dba8bb');
        ellipse(v(0, 0), v(39, 24), 'edc5cf');
        flower(v(0, 0), 'f7e4dc', 16);
      }
      break;
    case 'lamp':
      ellipse(v(0, 12), v(16, 8), 'bca071');
      line(v(0, 9), v(0, -32), 'bca071', 4);
      poly([v(-13, -42), v(13, -42), v(22, -18), v(-22, -18)], 'f3dca4');
      line(v(-22, -18), v(22, -18), 'd6b574', 3);
      circle(v(0, -44), 3, 'c5a16c');
      break;
    case 'flowers':
    case 'sunflowers':
    case 'lavender':
    case 'tulips':
    case 'daisies':
      ellipse(v(0, 0), v(32, 15), '96b889');
      for (let i = 0; i < 7; i++) {
        const pos = v(-24 + i * 8, Math.sin(i * 2.4) * 7);
        line(add(pos, v(0, 6)), sub(pos, v(0, 5)), '6c9d78', 2);
        switch (id) {
          case 'sunflowers':
            line(pos, sub(pos, v(0, 20)), '6c9d78', 2);
            flower(sub(pos, v(0, 20)), 'f5cb66', 9);
            circle(sub(pos, v(0, 20)), 4, '986e51');
            break;
          case 'lavender':
            for (let j = 0; j < 4; j++) {
              ellipse(sub(pos, v(0, 5 + j * 4)), v(3, 3), 'b196cf');
            }
            break;
          case 'tulips':
            poly([add(pos, v(-5, -14)), add(pos, v(-3, -8)), add(pos, v(0, -14)), add(pos, v(3, -8)), add(pos, v(5, -14)), add(pos, v(4, -3)), add(pos, v(-4, -3))], 'ed9abb');
            break;
          case 'daisies':
            flower(sub(pos, v(0, 5)), 'fff8e8', 7);
            break;
          default:
            flower(sub(pos, v(0, 5)), ['f0a8c1', 'fff1ce', 'c0a4d7'][i % 3], 6);
            break;
        }
      }
      break;
    case 'tree':
    case 'appletree':
    case 'pinetree':
    case 'palm':
      box(rect(-7, -18, 14, 45), 'ae8d72', 4);
      line(v(0, 0), v(-18, -23), 'ae8d72', 6);
      line(v(0, -5), v(19, -31), 'ae8d72', 6);
      if (id === 'pinetree') {
        for (let i = 0; i < 3; i++) {
          poly([v(0, -92 + i * 23), v(-22 - i * 9, -49 + i * 23), v(22 + i * 9, -49 + i * 23)], i % 2 ? '7ea38c' : '94b39b');
        }
      } else if (id === 'palm') {
        for (const side of [-1, 1]) {
          for (let i = 0; i < 3; i++) {
            poly([v(0, -67), v(side * (44 - i * 8), -78 + i * 18), v(side * (30 - i * 5), -54 + i * 17)], i % 2 ? '7bac89' : '96bc8c');
          }
        }
        circle(v(-6, -53), 6, 'b18b65');
        circle(v(6, -50), 6, 'b18b65');
      } else {
        circle(v(-22, -40), 25, id === 'appletree' ? '89ad87' : 'ce9fb5');
        circle(v(20, -44), 28, id === 'appletree' ? '9dbb92' : 'dfa7bd');
        circle(v(-4, -62), 30, id === 'appletree' ? 'b0c99c' : 'e8b7cb');
        circle(v(0, -36), 28, id === 'appletree' ? '9dbb92' : 'e6b0c6');
        for (const pos of [v(-21, -50), v(8, -68), v(28, -38), v(-4, -29)]) {
          if (id === 'appletree') {
            circle(pos, 6, 'e59191');
            line(sub(pos, v(0, 5)), sub(pos, v(0, 9)), '8d785f', 2);
          } else {
            flower(pos, 'fbe1e4', 6);
          }
        }
      }
      break;
    case 'bench':
      box(rect(-47, -25, 94, 24), 'b49475', 5);
      line(v(-44, -18), v(44, -18), 'e2c8a4', 6);
      line(v(-44, -8), v(44, -8), 'e2c8a4', 6);
      box(rect(-48, 0, 96, 20), 'd6b593', 4);
      line(v(-44, 9), v(44, 9), 'b49475', 2);
      line(v(-35, 18), v(-35, 27), '8a7c6d', 4);
      line(v(35, 18), v(35, 27), '8a7c6d', 4);
      break;
    case 'fountain':
      ellipse(v(0, 11), v(41, 30), 'a699ae');
      ellipse(v(0, 4), v(39, 28), 'd4cbd5');
      ellipse(v(0, 2), v(31, 21), '99cbd2');
      ellipse(v(0, 2), v(24, 15), 'b9e0e0');
      box(rect(-7, -31, 14, 35), 'b1a4bc', 4);
      ellipse(v(0, -25), v(22, 11), 'e1d8df');
      ellipse(v(0, -28), v(17, 7), 'a8d3d8');
      line(v(0, -29), v(0, -46), 'd5eef0', 3);
      circle(v(0, -48), 4, 'e4f5ed');
      line(v(-16, -26), v(-20, 0), 'd5eef0', 2);
      line(v(16, -26), v(20, 0), 'd5eef0', 2);
      break;
    case 'lantern':
      ellipse(v(0, 12), v(11, 6), '8e7e7e');
      line(v(0, 12), v(0, -29), '8e7e7e', 4);
      box(rect(-11, -39, 22, 23), 'b19779', 4);
      box(rect(-7, -35, 14, 16), 'ffe4a5', 3);
      poly([v(-14, -39), v(0, -49), v(14, -39)], '8e7e7e');
      circle(v(0, -49), 2, '8e7e7e');
      break;
    case 'mushrooms':
      for (let i = 0; i < 3; i++) {
        const pos = v(-16 + i * 16, i % 2 ? 5 : 0);
        box(rectAt(sub(pos, v(3, 4)), v(6, 13)), 'f4e6d3', 3);
        ellipse(sub(pos, v(0, 5)), v(11, 8), i % 2 ? 'ca8c9a' : 'be8faa');
        circle(sub(pos, v(4, 8)), 2, 'f9e7dc');
        circle(add(pos, v(4, -4)), 2, 'f9e7dc');
      }
      break;
    case 'hedge':
      circle(v(-13, -8), 21, '769c7c');
      circle(v(13, -8), 21, '769c7c');
      poly([v(-30, -2), v(30, -2), v(0, 28)], '769c7c');
      circle(v(-12, -10), 17, '8cb08a');
      circle(v(12, -10), 17, '8cb08a');
      poly([v(-26, -4), v(26, -4), v(0, 21)], '8cb08a');
      flower(v(-13, -7), 'f1d7d9', 4);
      flower(v(10, 4), 'f1d7d9', 4);
      break;
    case 'stones':
      for (let i = 0; i < 3; i++) {
        const pos = v(-22 + i * 22, i % 2 ? 3 : -3);
        ellipse(pos, v(11, 9), 'b3b5ad');
        ellipse(sub(pos, v(0, 2)), v(10, 7), 'd8d6c7');
      }
      break;
    case 'vanity':
    case 'styling_station':
      box(rect(-42, -10, 84, 32), 'd7a5ba', 6);
      box(rect(-37, -5, 74, 10), 'f1cfda', 4);
      ellipse(v(0, -37), v(25, 31), 'd7b47c');
      ellipse(v(0, -37), v(20, 26), 'c4e3e7');
      line(v(-10, -45), v(8, -60), 'eff9f5', 3);
      for (const x of [-24, 24]) {
        circle(v(x, 13), 2, 'b58a64');
        line(v(x, 22), v(x, 30), 'b58a64', 4);
      }
      circle(v(26, -9), 5, 'bca5d3');
      if (id === 'styling_station') {
        for (let i = 0; i < 3; i++) {
          circle(v(-18 + i * 18, 10), 6, ['e5baa0', 'c68b65', '956246'][i]);
          circle(v(-20 + i * 18, 9), 1, '795b72');
          circle(v(-16 + i * 18, 9), 1, '795b72');
        }
      }
      break;
    case 'wardrobe':
      box(rect(-41, -65, 82, 88), 'c59bad', 8);
      for (const x of [-34, 3]) {
        box(rect(x, -57, 31, 71), 'edc6d2', 6);
        line(v(x + 7, -50), v(x + 24, -50), 'd7a7bb', 2);
      }
      circle(v(-7, -13), 3, 'c1a064');
      circle(v(7, -13), 3, 'c1a064');
      poly([v(-11, -36), v(0, -45), v(11, -36)], 'd5b16d');
      break;
    case 'desk':
    case 'dining_table': {
      const width = id === 'dining_table' ? 54 : 46;
      for (const x of [-width + 8, width - 8]) {
        line(v(x, 0), v(x, 30), 'ac8466', 5);
      }
      box(rect(-width, -26, width * 2, 48), 'd3ad85', 8);
      box(rect(-width + 4, -23, width * 2 - 8, 39), 'eed2ab', 6);
      if (id === 'desk') {
        box(rect(-18, -16, 31, 25), 'fff4de', 2);
        for (let i = 0; i < 3; i++) {
          line(v(-13, -10 + i * 5), v(5, -10 + i * 5), 'c6b3aa', 1);
        }
        line(v(19, 3), v(30, -20), '90728f', 3);
      } else {
        for (const x of [-30, 30]) {
          circle(v(x, -3), 13, 'fff2e1');
          circle(v(x, -3), 9, 'dbc7d6');
          line(v(x - 18, -12), v(x - 18, 9), 'a89b92', 2);
        }
        flower(v(0, -8), 'e4a5c0', 8);
      }
      break;
    }
    case 'piano':
      box(rect(-48, -48, 96, 70), '8c778f', 6);
      box(rect(-41, -42, 82, 29), 'ad94b4', 4);
      box(rect(-45, -9, 90, 23), 'fff2df', 2);
      for (let i = 0; i < 12; i++) {
        line(v(-43 + i * 7.5, -7), v(-43 + i * 7.5, 12), 'b0a2a1', 1);
        if (i % 3 !== 0) {
          box(rect(-40 + i * 7.5, -9, 4, 13), '65586e', 1);
        }
      }
      box(rect(-15, -37, 30, 20), 'fff4df', 2);
      text(v(-10, -21), '♪', 16, '8c778f');
      break;
    case 'fireplace':
      box(rect(-41, -50, 82, 74), 'd4b8ad', 5);
      box(rect(-28, -28, 56, 48), '87747a', 20);
      for (let i = 0; i < 3; i++) {
        poly([v(-23 + i * 13, 15), v(-13 + i * 13, -18 - i % 2 * 9), v(-3 + i * 13, 15)], 'e8ab6b');
      }
      box(rect(-45, -53, 90, 10), 'edcfc0', 3);
      flower(v(24, -59), 'dea2bd', 7);
      break;
    case 'aquarium':
      box(rect(-42, -43, 84, 59), 'b48fa3', 5);
      box(rect(-36, -37, 72, 44), 'a2d9df', 3);
      box(rect(-36, 0, 72, 8), 'e3d8ad', 2);
      for (const x of [-27, 24]) {
        line(v(x, 1), v(x + 3, -16), '74ad95', 4);
      }
      for (const pos of [v(-13, -23), v(17, -14)]) {
        ellipse(pos, v(9, 5), 'efb176');
        poly([add(pos, v(-6, 0)), add(pos, v(-15, -6)), add(pos, v(-15, 6))], 'efb176');
        circle(add(pos, v(5, -1)), 1, '6b6179');
      }
      for (let i = 0; i < 3; i++) {
        circle(v(27, -20 - i * 6), 2, 'e5f4ed');
      }
      break;
    case 'toybox':
      box(rect(-32, -19, 64, 39), 'b399c6', 7);
      box(rect(-35, -25, 70, 12), 'd1bae0', 5);
      star(v(0, 1), 11, 'f1d38f');
      circle(v(-17, -29), 9, 'e8b0b4');
      box(rect(8, -39, 16, 15), 'a1bba7', 3);
      break;
    case 'teddy':
      circle(v(-12, -31), 7, 'bf9b7d');
      circle(v(12, -31), 7, 'bf9b7d');
      ellipse(v(0, 1), v(17, 19), 'd7b795');
      circle(v(0, -22), 18, 'd7b795');
      ellipse(v(0, -15), v(9, 6), 'f0d9b9');
      for (const side of [-1, 1]) {
        circle(v(side * 7, -24), 2, '765f57');
        circle(v(side * 16, -1), 7, 'bf9b7d');
        circle(v(side * 11, 15), 8, 'bf9b7d');
      }
      circle(v(0, -17), 3, '765f57');
      heart(v(0, -1), 8, 'd990ac');
      break;
    case 'catbed':
      ellipse(v(0, 7), v(32, 22), 'ba97ba');
      ellipse(v(0, 4), v(27, 17), 'eed4dd');
      ellipse(v(5, -2), v(18, 11), 'dcb98e');
      circle(v(-11, -7), 10, 'dcb98e');
      poly([v(-20, -8), v(-18, -22), v(-9, -14)], 'dcb98e');
      poly([v(-11, -14), v(-2, -22), v(-1, -7)], 'dcb98e');
      line(v(-17, -7), v(-13, -5), '8c7265', 1);
      line(v(-8, -5), v(-4, -7), '8c7265', 1);
      circle(v(-10, -2), 2, 'be8b91');
      break;
    case 'stool':
      for (const x of [-13, 13]) {
        line(v(x, 0), v(x, 21), 'a68c6e', 4);
      }
      ellipse(v(0, -3), v(21, 17), 'a68c6e');
      ellipse(v(0, -7), v(20, 14), '9bbcb9');
      circle(v(0, 0), 2, 'dce7d9');
      break;
    case 'cupcake_cart':
    case 'icecream_cart':
      for (const x of [-28, 28]) {
        circle(v(x, 23), 9, 'a88c99');
        circle(v(x, 23), 4, 'efcbbd');
      }
      box(rect(-40, -15, 80, 33), 'dd9fb7', 5);
      box(rect(-44, -20, 88, 9), 'f2ced8', 3);
      for (let i = 0; i < 4; i++) {
        const x = -27 + i * 18;
        if (id === 'icecream_cart') {
          drawIcecream(v(x, -28), i, 0.8);
        } else {
          poly([v(x - 6, -20), v(x + 6, -20), v(x + 4, -11), v(x - 4, -11)], 'bf9cb4');
          circle(v(x, -24), 7, i % 2 ? 'fff0d8' : 'dabade');
          circle(v(x, -31), 2, 'e69baf');
        }
      }
      break;
    case 'mirror':
      ellipse(v(0, 0), v(21, 9), 'b59a74');
      line(v(0, 0), v(0, -35), 'b59a74', 5);
      ellipse(v(0, -39), v(23, 34), 'd6b982');
      ellipse(v(0, -39), v(18, 28), 'bedde3');
      line(v(-10, -43), v(6, -58), 'eff9f2', 3);
      break;
    case 'easel':
      for (const side of [-1, 1]) {
        line(v(side * 22, 23), v(0, -68), 'b89a77', 5);
      }
      box(rect(-26, -57, 52, 53), 'b89a77', 2);
      box(rect(-22, -53, 44, 45), 'e9efdf', 1);
      circle(v(10, -43), 6, 'f2d394');
      poly([v(-22, -10), v(-9, -36), v(7, -14), v(17, -29), v(22, -10)], '95b6a4');
      line(v(-28, 0), v(28, 0), 'b89a77', 5);
      break;
    case 'harp':
      line(v(-23, 21), v(23, 21), 'c0a16b', 5);
      line(v(-18, 21), v(-18, -61), 'd9bb7c', 7);
      line(v(18, 21), v(19, -44), 'd9bb7c', 5);
      line(v(-18, -61), v(19, -44), 'd9bb7c', 7);
      for (let i = 0; i < 6; i++) {
        line(v(-12 + i * 5, -56 + i * 2), v(-12 + i * 5, 18), 'eddbb4', 1);
      }
      break;
    case 'globe':
      ellipse(v(0, 12), v(18, 8), 'b19877');
      line(v(0, 12), v(0, -18), 'b19877', 4);
      circle(v(0, -24), 22, 'a3cbdc');
      poly([v(-14, -36), v(-2, -41), v(2, -32), v(-8, -22), v(-11, -14)], '95b79c');
      poly([v(6, -25), v(19, -22), v(10, -7), v(4, -13)], '95b79c');
      arc(v(0, -24), 25, -Math.PI * 0.6, Math.PI * 0.6, 'c6ab7f', 3);
      break;
    case 'basket':
      arc(v(0, -9), 18, Math.PI, TAU, 'b19a76', 4);
      box(rect(-24, -6, 48, 28), 'ceb38b', 7);
      for (let i = 0; i < 4; i++) {
        line(v(-21, 1 + i * 5), v(21, 1 + i * 5), 'ae9875', 1);
      }
      for (let i = 0; i < 3; i++) {
        circle(v(-13 + i * 13, -6), 9, ['c49abb', 'a0bdb6', 'e6c89b'][i]);
      }
      break;
    case 'bathtub':
      for (const x of [-36, 36]) {
        circle(v(x, 23), 7, 'c4a776');
      }
      ellipse(v(0, 0), v(56, 30), 'd3c1d2');
      ellipse(v(0, -7), v(53, 26), 'fff4e9');
      ellipse(v(0, -8), v(44, 18), 'b8dce5');
      for (const pos of [v(-20, -12), v(5, -19), v(24, -9), v(-8, -1)]) {
        circle(pos, 8, 'e8f3f4');
      }
      line(v(-41, -18), v(-41, -39), 'bfa576', 4);
      line(v(-41, -39), v(-30, -39), 'bfa576', 4);
      break;
    case 'screen':
      for (let i = 0; i < 3; i++) {
        box(rect(-48 + i * 32, -61, 31, 81), 'bda072', 4);
        box(rect(-44 + i * 32, -56, 23, 68), 'bca9d2', 3);
        flower(v(-32 + i * 32, -20), 'e5d2e9', 7);
      }
      break;
    case 'crystal':
      for (let i = 0; i < 3; i++) {
        const x = -15 + i * 15;
        const top = -25 - i % 2 * 20;
        poly([v(x - 10, 16), v(x - 10, top), v(x, top - 10), v(x + 10, top), v(x + 10, 16)], 'b6a0d3');
        poly([v(x, 16), v(x, top - 10), v(x + 10, top), v(x + 10, 16)], 'd9c8ea');
      }
      break;
    case 'chandelier':
      ellipse(v(0, 17), v(20, 8), 'c5a779');
      line(v(0, 13), v(0, -51), 'c5a779', 4);
      line(v(-20, -26), v(20, -26), 'c5a779', 4);
      for (const x of [-20, 0, 20]) {
        box(rect(x - 4, -48 - (x === 0 ? 8 : 0), 8, 24), 'f6e0b4', 2);
        ellipse(v(x, -54 - (x === 0 ? 8 : 0)), v(3, 6), 'efbc7e');
      }
      break;
    case 'slide':
      for (const x of [-30, 30]) {
        line(v(x, 28), v(x, -38), 'c0a16b', 5);
      }
      poly([v(-48, -38), v(48, -38), v(48, -28), v(-48, -28)], 'd991b8');
      poly([v(-48, -28), v(48, -28), v(30, 30), v(-20, 30)], ['e9a2c4', 'b4a3d2', 'a3c3ad'][0]);
      poly([v(-48, -28), v(48, -28), v(30, 30), v(-20, 30)], 'd991b8');
      line(v(-48, -28), v(-20, 30), 'e9a2c4', 8);
      line(v(48, -28), v(30, 30), 'b4a3d2', 8);
      poly([v(-48, -38), v(48, -38), v(48, -28), v(-48, -28)], 'f2c9d9');
      circle(v(-30, 28), 5, '9c8a7a');
      circle(v(30, 28), 5, '9c8a7a');
      break;
    case 'seesaw':
      poly([v(-46, 12), v(46, 12), v(38, 22), v(-38, 22)], ['d991b8', 'b4a3d2'][0]);
      line(v(-46, 16), v(46, 16), 'c78fa9', 4);
      line(v(0, 22), v(0, -8), 'b39877', 6);
      poly([v(-8, -8), v(8, -8), v(0, 22)], 'd9bb7c');
      for (const x of [-44, 44]) {
        box(rect(x - 12, -2, 24, 10), 'f2c9d9', 3);
      }
      circle(v(-44, -12), 5, 'f2c9d9');
      circle(v(44, -12), 5, 'f2c9d9');
      break;
    case 'merry_go_round':
      ellipse(v(0, 18), v(48, 20), 'b8a9c2');
      ellipse(v(0, 12), v(44, 17), 'e8d3ea');
      for (let i = 0; i < 4; i++) {
        const angle = i * Math.PI * 0.5 + 0.4;
        line(v(Math.cos(angle) * 30, 8), v(Math.cos(angle) * 38, -22), 'c0a16b', 4);
        box(rectAt(v(Math.cos(angle) * 38 - 9, -28), v(18, 12)), ['d991b8', 'b4a3d2', 'a3c3ad', 'e9c97f'][i], 3);
      }
      circle(v(0, -18), 9, 'e9c97f');
      line(v(0, 18), v(0, -18), 'c0a16b', 5);
      break;
    case 'sandbox':
      box(rect(-56, -30, 112, 60), 'c4a882', 8);
      box(rect(-50, -24, 100, 48), 'f0dfb8', 5);
      for (let i = 0; i < 5; i++) {
        circle(v(-32 + i * 16, -8 + i % 2 * 12), 4, ['d991b8', 'b4a3d2', 'a3c3ad', 'e9c97f', 'f2c9d9'][i]);
      }
      poly([v(-20, 20), v(-8, 2), v(4, 20)], 'd7b176');
      poly([v(8, 20), v(20, 2), v(32, 20)], 'd7b176');
      break;
    case 'swing': {
      const offset = !drawingPicture ? game.swingOffset(data) : v(0, 0);
      for (const side of [-1, 1]) {
        line(v(side * 49, 29), v(side * 40, -78), 'b49b7c', 6);
        line(v(side * 32, -77), add(v(side * 32, 9), offset), 'ecdfc4', 3);
      }
      line(v(-49, -79), v(49, -79), 'c4aa86', 7);
      box(rectAt(add(v(-40, -1), offset), v(80, 18)), 'c7a2b9', 5);
      for (const x of [-34, 0, 34]) {
        flower(v(x, -80), 'e4b6cc', 7);
      }
      break;
    }
    case 'gazebo':
    case 'arch':
      for (const x of [-45, 45]) {
        box(rect(x - 5, -63, 10, 105), 'f5e8d7', 3);
      }
      if (id === 'gazebo') {
        poly([v(-60, -60), v(0, -96), v(60, -60)], 'c9a1c0');
        box(rect(-56, -61, 112, 11), 'e3c0d5', 3);
        ellipse(v(0, 34), v(57, 16), 'ede0cf');
      } else {
        arc(v(0, -55), 45, Math.PI, TAU, 'f5e8d7', 10);
        for (let i = 0; i < 9; i++) {
          const angle = Math.PI + i * Math.PI / 8.0;
          flower(v(Math.cos(angle) * 45, -55 + Math.sin(angle) * 40), 'e4acc3', 7);
        }
      }
      break;
    case 'birdbath':
      ellipse(v(0, 17), v(20, 9), 'b6a9bd');
      box(rect(-6, -22, 12, 39), 'c8bdcd', 4);
      ellipse(v(0, -25), v(27, 12), 'ded3dc');
      ellipse(v(0, -28), v(21, 7), 'b3d7df');
      ellipse(v(14, -37), v(8, 5), 'a78fbd');
      circle(v(19, -43), 4, 'a78fbd');
      poly([v(22, -43), v(28, -41), v(22, -40)], 'dfbb7a');
      break;
    case 'birdhouse':
      line(v(0, 18), v(0, -33), 'b79875', 5);
      box(rect(-19, -51, 38, 32), 'e6c19c', 4);
      poly([v(-26, -49), v(0, -69), v(26, -49)], 'c391ae');
      circle(v(0, -36), 7, '967b73');
      line(v(-8, -22), v(8, -22), 'b79875', 3);
      break;
    case 'rosebush':
      for (const pos of [v(-15, 0), v(15, 0), v(0, -18)]) {
        circle(pos, 22, '8fad88');
        flower(sub(pos, v(0, 4)), 'df9ebc', 11);
      }
      break;
    case 'wishingwell':
      ellipse(v(0, 14), v(40, 24), 'b4a6b6');
      box(rect(-40, -5, 80, 23), 'cbbdce', 4);
      ellipse(v(0, -6), v(40, 19), 'e0d1dc');
      ellipse(v(0, -7), v(30, 12), '8eabbc');
      for (const x of [-31, 31]) {
        line(v(x, 4), v(x, -57), 'b59478', 5);
      }
      poly([v(-45, -52), v(0, -79), v(45, -52)], 'c299b8');
      line(v(-31, -32), v(31, -32), 'b59478', 4);
      line(v(0, -32), v(0, -6), 'f0dfbd', 2);
      break;
    case 'picnic':
      box(rect(-55, -39, 110, 78), 'f1d8c9', 5);
      for (let x = -50; x < 50; x += 18) {
        for (let y = -34; y < 34; y += 18) {
          if ((x + y) % 36 === 0) {
            box(rect(x, y, 16, 16), 'd8a4b2', 1);
          }
        }
      }
      for (const x of [-22, 24]) {
        circle(v(x, 0), 14, 'fff1dc');
        circle(v(x, 0), 8, 'e8be88');
      }
      box(rect(-9, -29, 18, 18), 'bc9a79', 4);
      break;
    case 'beehive':
      for (let i = 0; i < 4; i++) {
        ellipse(v(0, -25 + i * 10), v(13 + i * 4, 9), i % 2 ? 'e4c389' : 'd3b077');
      }
      circle(v(0, 3), 6, '9d855f');
      ellipse(v(23, -30), v(7, 4), 'f2d28d');
      line(v(23, -33), v(23, -26), '9c815d', 2);
      circle(v(20, -36), 4, 'e8f0e4');
      circle(v(26, -36), 4, 'e8f0e4');
      break;
    case 'mailbox':
      line(v(0, 19), v(0, -32), 'b29877', 5);
      box(rect(-23, -46, 46, 30), 'a7bbc8', 10);
      box(rect(-16, -42, 26, 21), 'c9dce1', 5);
      line(v(-9, -32), v(4, -32), '8a9fa9', 2);
      line(v(17, -34), v(17, -55), 'bb96ad', 3);
      box(rect(17, -56, 13, 9), 'dc9ab4', 1);
      break;
    case 'flags':
      for (const x of [-52, 52]) {
        line(v(x, 17), v(x, -46), 'b79a7b', 4);
      }
      for (let i = 0; i < 6; i++) {
        const x = -49 + i * 17;
        const y = -41 + Math.sin(i * Math.PI / 5) * 8;
        poly([v(x, y), v(x + 15, y + 1), v(x + 7, y + 19)], ['dca4c0', 'b2a7d4', 'a3c3ad'][i % 3]);
      }
      line(v(-52, -44), v(52, -44), 'e8dbc4', 2);
      break;
    case 'tent':
      poly([v(-48, 32), v(0, -63), v(48, 32)], 'b6a3d1');
      poly([v(-26, 32), v(0, -29), v(26, 32)], '76678e');
      poly([v(-24, 29), v(0, -29), v(-7, 29)], 'd7c4e4');
      line(v(0, -67), v(0, -86), 'b79a76', 3);
      poly([v(0, -86), v(21, -79), v(0, -72)], 'efc8a7');
      star(v(23, -3), 7, 'f4dcaa');
      break;
    case 'fairydoor':
      box(rect(-24, -45, 48, 64), 'aa9787', 22);
      box(rect(-18, -40, 36, 58), 'baa5cd', 18);
      circle(v(0, -25), 7, 'f5dfb3');
      circle(v(11, 3), 3, 'd0b27b');
      for (const x of [-20, 20]) {
        flower(v(x, 11), 'edc0d4', 7);
      }
      break;
    case 'duckstatue':
      ellipse(v(0, 12), v(25, 12), 'b9b0c1');
      ellipse(v(0, -5), v(23, 15), 'f6e5b5');
      circle(v(13, -23), 14, 'f6e5b5');
      poly([v(21, -22), v(36, -17), v(21, -14)], 'dfab7d');
      circle(v(17, -25), 2, '7c6873');
      ellipse(v(-5, -5), v(12, 8), 'e0c994');
      break;
    case 'wheelbarrow':
      circle(v(-24, 19), 12, 'a98d9a');
      circle(v(-24, 19), 6, 'dfc3aa');
      poly([v(-39, -19), v(28, -19), v(16, 14), v(-24, 14)], '9ab7a4');
      line(v(20, -10), v(47, -22), 'b49878', 4);
      line(v(19, 11), v(24, 27), 'b49878', 4);
      for (let i = 0; i < 5; i++) {
        flower(v(-27 + i * 11, -20 - i % 2 * 9), 'e4afc5', 8);
      }
      break;
    case 'vegetablepatch':
      box(rect(-47, -30, 94, 60), 'b89e81', 6);
      for (let x = -33; x < 40; x += 23) {
        for (const y of [-16, 14]) {
          circle(v(x, y), 9, '9ab589');
          line(v(x - 8, y), v(x + 8, y), '7a9b75', 2);
          circle(v(x + 4, y + 2), 4, 'e5a17c');
        }
      }
      break;
    case 'campfire':
      for (let i = 0; i < 8; i++) {
        const angle = TAU * i / 8.0;
        ellipse(v(Math.cos(angle) * 28, Math.sin(angle) * 16), v(8, 6), 'b8b3b3');
      }
      line(v(-19, -4), v(20, 9), 'a1876e', 7);
      line(v(19, -4), v(-20, 9), 'a1876e', 7);
      poly([v(-18, 1), v(-10, -28), v(-3, -17), v(6, -46), v(17, -10), v(15, 4)], 'edb878');
      poly([v(-9, 2), v(0, -25), v(10, 2)], 'f8da94');
      break;
    default:
      drawCastleItem(id, data, game.castle);
  }
  setTint(-1);
  resetTransform();
}

export function drawPrincess(pos, look = null, motionPhase = -1.0, seated = false) {
  if (!look) {
    look = game.outfit;
  }
  const dress = DRESS_COLORS[look.dress];
  const hair = HAIR_COLORS[look.hair];
  const skin = SKIN_COLORS[look.skin];
  const hairstyle = look.hairstyle;
  const dressStyle = look.dress_style ?? 0;
  const accessory = look.accessory ?? (look.crown ?? true ? 1 : 0);
  const phase = motionPhase < 0 && game.isWalking ? game.walkTime : Math.max(0, motionPhase);
  const bob = Math.sin(phase * 2) * 1.4;
  const stride = Math.sin(phase) * 3.5;
  const p = add(pos, v(0, bob));
  if (!seated) {
    ellipse(add(pos, v(0, 7)), v(19, 7), '#68646c30');
  }
  const shoes = darken(dress, 0.25);
  if (seated) {
    box(rectAt(add(p, v(-16, 0)), v(9, 7)), shoes, 3);
    box(rectAt(add(p, v(7, 0)), v(9, 7)), shoes, 3);
  } else {
    box(rectAt(add(p, v(-9, -2 + stride)), v(7, 12)), shoes, 3);
    box(rectAt(add(p, v(2, -2 - stride)), v(7, 12)), shoes, 3);
  }
  switch (hairstyle) {
    case 0:
    case 7:
      ellipse(add(p, v(0, hairstyle === 0 ? -35 : -30)), v(17, hairstyle === 0 ? 23 : 28), hair);
      break;
    case 1:
      circle(add(p, v(0, -57)), 9, hair);
      break;
    case 2:
    case 9:
      for (const side of hairstyle === 2 ? [-1, 1] : [1]) {
        for (let i = 0; i < 4; i++) {
          circle(add(p, v(side * 14, -38 + i * 6)), 5 - i * 0.4, hair);
        }
      }
      break;
    case 3:
      box(rectAt(add(p, v(-17, -53)), v(34, 26)), hair, 12);
      break;
    case 4:
      ellipse(add(p, v(15, -30)), v(8, 23), hair);
      circle(add(p, v(15, -48)), 5, 'e3afd0');
      break;
    case 5:
      for (let i = 0; i < 7; i++) {
        const angle = Math.PI + i * Math.PI / 6.0;
        circle(add(p, v(Math.cos(angle) * 15, -39 + Math.sin(angle) * 13)), 8, hair);
      }
      break;
    case 6:
      circle(add(p, v(-15, -53)), 9, hair);
      circle(add(p, v(15, -53)), 9, hair);
      break;
    case 8:
      ellipse(add(p, v(0, -48)), v(14, 10), hair);
      break;
  }
  if (dressStyle === 8) {
    for (const side of [-1, 1]) {
      ellipse(add(p, v(side * 19, -27)), v(12, 17), 'cde4e7');
      ellipse(add(p, v(side * 20, -8)), v(10, 11), 'ddd4f0');
    }
  }
  line(add(p, v(-10, -27)), add(p, v(-18, -12 + stride)), skin, 6);
  line(add(p, v(10, -27)), add(p, v(18, -12 - stride)), skin, 6);
  if (dressStyle === SWIMSUIT) {
    // Legs hang down when standing and fold forward when sitting.
    for (const side of [-1, 1]) line(add(p, v(side * 5, -10)), add(p, v(side * (seated ? 12 : 7), 3)), skin, 5);
    box(rectAt(add(p, v(-10, -31)), v(20, 24)), dress, 7);
    box(rectAt(add(p, v(-13, -12)), v(26, 8)), lighten(dress, 0.18), 4);
    line(add(p, v(-8, -22)), add(p, v(8, -22)), 'fffaf5', 3);
  } else if (seated) {
    poly([add(p, v(-9, -30)), add(p, v(9, -30)), add(p, v(12, -13)), add(p, v(18, -5)), add(p, v(-18, -5)), add(p, v(-12, -13))], dress);
    box(rectAt(add(p, v(-16, -9)), v(32, 8)), dress, 4);
    line(add(p, v(-13, -2)), add(p, v(-13, 2)), skin, 4);
    line(add(p, v(13, -2)), add(p, v(13, 2)), skin, 4);
  } else if (dressStyle === 7) {
    box(rectAt(add(p, v(-11, -31)), v(22, 25)), dress, 5);
    box(rectAt(add(p, v(-10, -9)), v(8, 15)), '8a799c', 2);
    box(rectAt(add(p, v(2, -9)), v(8, 15)), '8a799c', 2);
    for (let i = 0; i < 3; i++) {
      circle(add(p, v(0, -24 + i * 7)), 1.5, 'f2d394');
    }
  } else if (dressStyle === 4) {
    poly([add(p, v(-9, -30)), add(p, v(9, -30)), add(p, v(11, -15)), add(p, v(24, -7)), add(p, v(17, -1)), add(p, v(-17, -1)), add(p, v(-24, -7)), add(p, v(-11, -15))], dress);
    line(add(p, v(-7, -1)), add(p, v(-6, 5)), skin, 4);
    line(add(p, v(7, -1)), add(p, v(6, 5)), skin, 4);
    line(add(p, v(-19, -5)), add(p, v(19, -5)), 'f6dce7', 2);
  } else if (dressStyle === 6) {
    poly([add(p, v(-8, -30)), add(p, v(8, -30)), add(p, v(11, -5)), add(p, v(22, 5)), add(p, v(-22, 5)), add(p, v(-11, -5))], dress);
    for (let i = 0; i < 3; i++) {
      arc(add(p, v(0, -18 + i * 6)), 6, 0, Math.PI, 'e3ecdc', 1);
    }
  } else {
    poly([add(p, v(-8, -30)), add(p, v(8, -30)), add(p, v(20, 3)), add(p, v(13, 7)), add(p, v(-13, 7)), add(p, v(-20, 3))], dress);
    poly([add(p, v(-3, -27)), add(p, v(3, -27)), add(p, v(10, 4)), add(p, v(-10, 4))], lighten(dress, 0.12));
    switch (dressStyle) {
      case 1:
        poly([add(p, v(0, -14)), add(p, v(-12, -20)), add(p, v(-12, -8))], 'f9e4ce');
        poly([add(p, v(0, -14)), add(p, v(12, -20)), add(p, v(12, -8))], 'f9e4ce');
        break;
      case 2:
        for (const offset of [v(-9, -5), v(8, 0), v(1, -19)]) {
          star(add(p, offset), 4, 'f8dfa1');
        }
        break;
      case 3:
        for (let i = 0; i < 3; i++) {
          const y = -10 + i * 6;
          arc(add(p, v(0, y - 7)), 12 + i * 3, 0.2, Math.PI - 0.2, 'f5d3e2', 3);
        }
        break;
      case 5:
        for (let i = 0; i < 4; i++) {
          line(add(p, v(-10 - i * 2, -18 + i * 6)), add(p, v(10 + i * 2, -18 + i * 6)), 'ead8f0', 3);
        }
        break;
    }
    line(add(p, v(-15, 3)), add(p, v(15, 3)), 'f5decd', 2);
  }
  if (dressStyle !== 7 && dressStyle !== SWIMSUIT) {
    line(add(p, v(-12, -15)), add(p, v(12, -15)), 'f4dab4', 2);
    flower(add(p, v(0, -14)), 'faeacb', 3);
  }
  circle(add(p, v(0, -42)), 13, skin);
  ellipse(add(p, v(0, -51)), v(15, 7), hair);
  poly([add(p, v(-14, -50)), add(p, v(5, -51)), add(p, v(-8, -40))], hair);
  if (hairstyle === 5) {
    for (let i = 0; i < 5; i++) {
      circle(add(p, v(-12 + i * 6, -52 - Math.sin(i) * 3)), 5, hair);
    }
  }
  circle(add(p, v(-5, -41)), 1.6, '554254');
  circle(add(p, v(5, -41)), 1.6, '554254');
  circle(add(p, v(-8, -37)), 2.5, 'e9a8a2');
  circle(add(p, v(8, -37)), 2.5, 'e9a8a2');
  arc(add(p, v(0, -37)), 3, 0.25, Math.PI - 0.25, 'a6646c', 1.1);
  switch (accessory) {
    case 0:
      flower(add(p, v(10, -52)), 'ecc0d0', 5);
      break;
    case 1:
      poly([add(p, v(-12, -56)), add(p, v(-9, -66)), add(p, v(-4, -60)), add(p, v(0, -69)), add(p, v(4, -60)), add(p, v(9, -66)), add(p, v(12, -56))], 'e7bc60');
      line(add(p, v(-11, -55)), add(p, v(11, -55)), 'f5d68a', 3);
      circle(add(p, v(0, -61)), 2.5, 'd17e9e');
      break;
    case 2:
      for (let i = 0; i < 5; i++) {
        flower(add(p, v(-12 + i * 6, -54 - Math.sin(i * Math.PI / 4) * 5)), 'eac4d6', 4);
      }
      break;
    case 3:
      for (let i = 0; i < 7; i++) {
        circle(add(p, v(-12 + i * 4, -55 - Math.sin(i * Math.PI / 6) * 9)), 2.5, 'f2e6f7');
      }
      poly([add(p, v(0, -69)), add(p, v(4, -63)), add(p, v(0, -58)), add(p, v(-4, -63))], 'b5dce8');
      break;
    case 4:
      poly([add(p, v(0, -55)), add(p, v(-17, -68)), add(p, v(-17, -53))], 'd991b8');
      poly([add(p, v(0, -55)), add(p, v(17, -68)), add(p, v(17, -53))], 'd991b8');
      circle(add(p, v(0, -57)), 4, 'edb8ce');
      break;
    case 5:
      poly([add(p, v(-18, -55)), add(p, v(1, -81)), add(p, v(17, -55))], 'a28abe');
      ellipse(add(p, v(0, -54)), v(23, 5), 'c0a9d5');
      star(add(p, v(0, -65)), 4, 'f3d791');
      break;
    case 6:
      ellipse(add(p, v(0, -54)), v(24, 5), 'ead09b');
      box(rectAt(add(p, v(-13, -67)), v(26, 15)), 'ead09b', 8);
      line(add(p, v(-13, -55)), add(p, v(13, -55)), 'dcabc1', 3);
      break;
    case 7:
      for (const side of [-1, 1]) {
        ellipse(add(p, v(side * 8, -68)), v(5, 15), 'f4e2dd');
        ellipse(add(p, v(side * 8, -68)), v(2, 10), 'e9b7c9');
      }
      break;
    case 8:
      for (let i = 0; i < 5; i++) {
        star(add(p, v(-19 + i * 9, -60 - Math.sin(i * Math.PI / 4) * 11)), 4, 'f6dca0');
      }
      break;
  }
}

export function drawVillager(guest) {
  const pos = game.guestDrawPosition(guest);
  const seated = ['sitting', 'drinking', 'eating', 'bathing'].includes(guest.activity);
  drawPrincess(pos, guest.look, guest.activity === 'walking' && guest.wave <= 0 ? guest.phase : 0.0, seated);
  if (guest.activity === 'bathing') {
    ellipse(add(pos, v(0, 3)), v(48, 21), 'fff7ef');
    for (let i = 0; i < 7; i++) {
      const foam = add(pos, v(-35 + i * 11, -13 + Math.sin(guest.elapsed * 2 + i) * 3));
      circle(foam, 7 + i % 3, i % 2 ? 'edf5f5' : 'fffaf2');
    }
    return;
  }
  const skin = SKIN_COLORS[guest.look.skin];
  if (guest.activity === 'playing' && game.decorations[guest.room].includes(guest.target)) {
    const swing = Math.sin(guest.elapsed * 5) * 5;
    const hand = add(pos, v(-13 + swing, -22));
    line(add(pos, v(-10, -27)), hand, skin, 5);
    switch (guest.target.id) {
      case 'pingpong':
        line(hand, sub(hand, v(0, 9)), 'c6a683', 3);
        circle(sub(hand, v(0, 14)), 8, 'd592b1');
        break;
      case 'pool_table': {
        const direction = normalize(sub(v(guest.target.x, guest.target.y), hand));
        line(sub(hand, mul(direction, 10)), add(hand, mul(direction, 55)), 'e7c494', 3);
        break;
      }
      case 'pinball':
        for (const side of [-1, 1]) {
          line(add(pos, v(side * 10, -27)), add(pos, v(side * 15, -32 + swing * 0.4)), skin, 5);
        }
        break;
    }
  }
  if (guest.cup >= 0) {
    let cupPos = add(pos, v(17, -14));
    if (guest.activity === 'drinking') {
      cupPos = add(pos, v(8, -19 + Math.sin(guest.elapsed * 2.2) * 1.5));
    }
    drawCup(cupPos, guest.cup);
    line(add(pos, v(10, -27)), add(cupPos, v(6, 4)), skin, 4);
    circle(add(cupPos, v(6, 4)), 3, skin);
    if (guest.activity === 'drinking') {
      line(add(cupPos, v(7, -18)), add(pos, v(0, -37)), 'fff9e9', 1.8);
    }
  }
  if (guest.icecream >= 0) {
    let conePos = add(pos, v(-17, -14));
    if (guest.activity === 'eating') {
      conePos = add(pos, v(-8, -25 + Math.sin(guest.elapsed * 2.2) * 2));
    }
    drawIcecream(conePos, guest.icecream);
    line(add(pos, v(-10, -27)), add(conePos, v(-4, 5)), skin, 4);
    circle(add(conePos, v(-4, 5)), 3, skin);
  }
}

export function drawIcecream(pos, flavor, scaleValue = 1.0) {
  const previousTint = itemTint;
  setTint(-1);
  poly([add(pos, mul(v(-6, 0), scaleValue)), add(pos, mul(v(6, 0), scaleValue)), add(pos, mul(v(0, 15), scaleValue))], 'd7b176');
  for (let i = 0; i < 3; i++) {
    line(add(pos, mul(v(-4 + i, 4 + i * 3), scaleValue)), add(pos, mul(v(4 - i, 6 + i * 3), scaleValue)), 'ba935f', scaleValue);
  }
  circle(add(pos, mul(v(0, -6), scaleValue)), 8 * scaleValue, ICECREAM_COLORS[flavor]);
  circle(add(pos, mul(v(-3, -8), scaleValue)), 2 * scaleValue, lighten(ICECREAM_COLORS[flavor], 0.2));
  setTint(previousTint);
}

export function drawCup(pos, index, scaleValue = 1.0) {
  const previousTint = itemTint;
  setTint(-1);
  const hex = CUP_COLORS[index];
  poly([add(pos, mul(v(-6, -6), scaleValue)), add(pos, mul(v(6, -6), scaleValue)), add(pos, mul(v(4, 8), scaleValue)), add(pos, mul(v(-4, 8), scaleValue))], hex);
  ellipse(add(pos, mul(v(0, -6), scaleValue)), mul(v(7, 2), scaleValue), 'fff5e6');
  line(add(pos, mul(v(2, -6), scaleValue)), add(pos, mul(v(2, -18), scaleValue)), 'fff9e9', 2 * scaleValue);
  line(add(pos, mul(v(2, -18), scaleValue)), add(pos, mul(v(7, -18), scaleValue)), 'fff9e9', 2 * scaleValue);
  line(add(pos, mul(v(-3, -2), scaleValue)), add(pos, mul(v(-2, 4), scaleValue)), lighten(hex, 0.3), scaleValue);
  setTint(previousTint);
}

export function drawPet(pos, look, phase = 0.0) {
  const id = PET_TYPES[look.type].id;
  const fur = PET_COLORS[look.color];
  const light = lighten(fur, 0.23);
  const dark = darken(fur, 0.18);
  const p = add(pos, v(0, Math.sin(phase * 2) * 1.3));
  const stride = Math.sin(phase) * 2.5;
  const birds = ['duck', 'chick', 'owl', 'parrot'].includes(id);
  const hoofed = ['deer', 'pony', 'unicorn'].includes(id);
  const pattern = look.pattern;
  ellipse(add(pos, v(0, 8)), v(24, 7), '#68646c30');
  // Tails, wings, and ears behind the face give every type its own silhouette.
  switch (id) {
    case 'dog':
      ellipse(add(p, v(23, -7)), v(6, 13), fur);
      for (const side of [-1, 1]) {
        ellipse(add(p, v(side * 19, -31)), v(7, 15), dark);
      }
      break;
    case 'cat':
      arc(add(p, v(21, -9)), 13, -Math.PI * 0.6, Math.PI * 0.5, fur, 6);
      for (const side of [-1, 1]) {
        poly([add(p, v(side * 19, -25)), add(p, v(side * 18, -52)), add(p, v(side * 4, -38))], fur);
        poly([add(p, v(side * 16, -32)), add(p, v(side * 16, -47)), add(p, v(side * 8, -38))], 'e6b7c1');
      }
      break;
    case 'bunny':
      circle(add(p, v(23, -4)), 7, 'fff3e7');
      for (const side of [-1, 1]) {
        ellipse(add(p, v(side * 9, -51)), v(7, 22), fur);
        ellipse(add(p, v(side * 9, -52)), v(3, 15), 'e8b9c8');
      }
      break;
    case 'fox':
      poly([add(p, v(12, 4)), add(p, v(37, -3)), add(p, v(31, -29)), add(p, v(17, -13))], fur);
      poly([add(p, v(31, -29)), add(p, v(36, -9)), add(p, v(22, -15))], 'fff0dd');
      for (const side of [-1, 1]) {
        poly([add(p, v(side * 21, -23)), add(p, v(side * 15, -55)), add(p, v(side * 3, -38))], fur);
      }
      break;
    case 'hamster':
    case 'panda':
    case 'sheep':
      for (const side of [-1, 1]) {
        circle(add(p, v(side * 15, -42)), 8, id === 'panda' ? '655969' : dark);
        if (id === 'hamster') {
          circle(add(p, v(side * 15, -42)), 4, 'edc0c4');
        }
      }
      break;
    case 'hedgehog':
      for (let i = 0; i < 11; i++) {
        const angle = Math.PI + i * Math.PI / 10.0;
        const center = add(p, v(0, -9));
        poly([add(center, mul(v(Math.cos(angle - 0.16), Math.sin(angle - 0.16)), 25)), add(center, mul(v(Math.cos(angle), Math.sin(angle)), 34)), add(center, mul(v(Math.cos(angle + 0.16), Math.sin(angle + 0.16)), 25))], dark);
      }
      break;
    case 'deer':
      for (const side of [-1, 1]) {
        ellipse(add(p, v(side * 17, -43)), v(11, 6), fur);
        line(add(p, v(side * 9, -41)), add(p, v(side * 11, -59)), 'b39877', 3);
        line(add(p, v(side * 11, -53)), add(p, v(side * 18, -57)), 'b39877', 2);
      }
      break;
    case 'pony':
    case 'unicorn':
      ellipse(add(p, v(23, -9)), v(7, 15), id === 'unicorn' ? 'c6a3cf' : dark);
      for (const side of [-1, 1]) {
        ellipse(add(p, v(side * 10, -44)), v(5, 10), fur);
      }
      if (id === 'unicorn') {
        poly([add(p, v(-4, -45)), add(p, v(0, -67)), add(p, v(5, -45))], 'e4c68c');
      }
      break;
    case 'dragon':
      for (const side of [-1, 1]) {
        poly([add(p, v(side * 12, -12)), add(p, v(side * 36, -32)), add(p, v(side * 29, -3)), add(p, v(side * 21, -8))], light);
        poly([add(p, v(side * 11, -41)), add(p, v(side * 15, -59)), add(p, v(side * 19, -35))], 'e6ce9d');
      }
      poly([add(p, v(11, 3)), add(p, v(37, 8)), add(p, v(29, -10))], fur);
      break;
    case 'axolotl':
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          line(add(p, v(side * 15, -28)), add(p, v(side * 29, -40 + i * 11)), 'c583b0', 4);
          circle(add(p, v(side * 29, -40 + i * 11)), 4, 'e4a4c5');
        }
      }
      break;
    case 'parrot':
      for (let i = 0; i < 3; i++) {
        poly([add(p, v(-12 + i * 8, -1)), add(p, v(-9 + i * 8, 17)), add(p, v(-5 + i * 8, -1))], i % 2 ? dark : 'd0b2d7');
      }
      break;
  }
  for (const side of [-1, 1]) {
    const paw = birds ? 'edb985' : pattern === 3 ? 'fff4e4' : dark;
    if (hoofed) {
      box(rectAt(add(p, v(side * 12 - 4, -1 + stride * side)), v(8, 14)), dark, 3);
    } else {
      ellipse(add(p, v(side * 12, 6 + stride * side)), v(7, 5), paw);
    }
  }
  if (id === 'turtle') {
    ellipse(add(p, v(0, -9)), v(25, 18), dark);
    ellipse(add(p, v(0, -12)), v(22, 17), fur);
    for (const offset of [v(0, -17), v(-12, -9), v(12, -9)]) {
      poly([add(add(p, offset), v(-7, -5)), add(add(p, offset), v(7, -5)), add(add(p, offset), v(7, 5)), add(add(p, offset), v(0, 9)), add(add(p, offset), v(-7, 5))], light);
    }
  } else if (id === 'sheep') {
    for (let i = 0; i < 7; i++) {
      const angle = TAU * i / 7.0;
      circle(add(p, v(Math.cos(angle) * 15, -9 + Math.sin(angle) * 9)), 10, fur);
    }
    ellipse(add(p, v(0, -7)), v(18, 13), fur);
  } else {
    ellipse(add(p, v(0, -7)), v(!hoofed ? 20 : 23, 16), fur);
    ellipse(add(p, v(0, -4)), v(11, 11), light);
  }
  if (birds) {
    for (const side of [-1, 1]) {
      ellipse(add(p, v(side * 17, -9)), v(7, 13), dark);
    }
  }
  switch (pattern) {
    case 1:
      for (const offset of [v(-12, -7), v(12, -4), v(5, 3)]) {
        circle(add(p, offset), 3.5, dark);
      }
      break;
    case 2:
      for (let i = 0; i < 3; i++) {
        line(add(p, v(-17, -10 + i * 6)), add(p, v(-5, -7 + i * 6)), dark, 2);
      }
      break;
    case 4:
      heart(add(p, v(9, -2)), 5, 'e197b5');
      break;
    case 5:
      star(add(p, v(9, -2)), 6, 'f0ce80');
      break;
  }
  const head = add(p, v(0, -29));
  if (hoofed) {
    ellipse(head, v(13, 18), fur);
    ellipse(add(head, v(0, 10)), v(13, 8), light);
    ellipse(add(head, v(-5, -13)), v(7, 10), id === 'unicorn' ? 'c5a3d1' : dark);
  } else if (id === 'fox') {
    poly([add(head, v(-20, -8)), add(head, v(20, -8)), add(head, v(16, 8)), add(head, v(0, 19)), add(head, v(-16, 8))], fur);
    poly([add(head, v(-17, 5)), add(head, v(0, 9)), add(head, v(17, 5)), add(head, v(0, 19))], 'fff1df');
  } else if (id === 'owl') {
    circle(head, 22, fur);
    for (const side of [-1, 1]) {
      circle(add(head, v(side * 10, 0)), 10, light);
    }
  } else if (id === 'axolotl') {
    ellipse(head, v(24, 15), fur);
  } else if (id === 'turtle') {
    circle(head, 13, light);
  } else {
    circle(head, 18, fur);
    if (['dog', 'hamster', 'panda', 'hedgehog'].includes(id)) {
      ellipse(add(head, v(0, 8)), v(11, 8), light);
    }
    if (id === 'sheep') {
      for (let i = 0; i < 4; i++) {
        circle(add(head, v(-12 + i * 8, -13)), 6, light);
      }
    }
  }
  if (id === 'panda') {
    for (const side of [-1, 1]) {
      ellipse(add(head, v(side * 8, 0)), v(6, 8), '655969');
    }
  }
  const eyeX = hoofed ? 7 : 9;
  for (const side of [-1, 1]) {
    circle(add(head, v(side * eyeX, -1)), id === 'owl' ? 2.6 : 2.1, '554957');
    circle(add(head, v(side * eyeX - 0.5, -2)), 0.8, 'fff9ee');
  }
  if (birds) {
    poly([add(head, v(-5, 5)), add(head, v(5, 5)), add(head, v(0, 12))], 'e5ac73');
    if (id === 'duck') {
      ellipse(add(head, v(0, 8)), v(12, 5), 'e5ac73');
    }
  } else {
    circle(add(head, v(0, 6)), 2.4, '87606f');
    arc(add(head, v(0, 8)), 4, 0.2, Math.PI - 0.2, '986975', 1);
  }
  if (id === 'cat') {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        line(add(head, v(side * 9, 7 + i * 3)), add(head, v(side * 23, 4 + i * 6)), '9c8390', 1);
      }
    }
  }
  const collar = DRESS_COLORS[look.collar_color];
  box(rectAt(add(p, v(-14, -17)), v(28, 6)), collar, 3);
  circle(add(p, v(10, -14)), 2, 'f4d48e');
  switch (look.collar_style) {
    case 0:
      circle(add(p, v(0, -9)), 3.5, 'f2d7a1');
      break;
    case 1:
      poly([add(p, v(0, -13)), add(p, v(-12, -19)), add(p, v(-12, -7))], collar);
      poly([add(p, v(0, -13)), add(p, v(12, -19)), add(p, v(12, -7))], collar);
      circle(add(p, v(0, -13)), 3, 'f7dfdf');
      break;
    case 2:
      poly([add(p, v(-7, -12)), add(p, v(7, -12)), add(p, v(2, 2)), add(p, v(-4, -3))], collar);
      break;
    case 3:
      heart(add(p, v(0, -8)), 5, 'f1cc83');
      break;
    case 4:
      star(add(p, v(0, -7)), 6, 'f1cc83');
      break;
    case 5:
      circle(add(p, v(0, -7)), 5, 'e6c173');
      line(add(p, v(-3, -5)), add(p, v(3, -5)), 'b28f57', 1);
      break;
  }
}

export function drawPetName(pos, look, size) {
  const value = look.name;
  const width = textWidth(value, size) + 28;
  const center = v(clamp(pos.x, 34 + width * 0.5, 918 - width * 0.5), Math.max(122, pos.y));
  const collar = DRESS_COLORS[look.collar_color];
  box(rectAt(sub(center, v(width * 0.5, 0)), v(width, size + 12)), lighten(collar, 0.65), 8, collar);
  circle(add(center, v(-width * 0.5 + 8, (size + 12) * 0.5)), 2, 'c8a76d');
  text(add(center, v(-width * 0.5 + 17, size + 3)), value, size, '66566f');
}

export function heart(pos, size, hex) {
  circle(add(pos, v(-size * 0.45, -size * 0.2)), size * 0.58, hex);
  circle(add(pos, v(size * 0.45, -size * 0.2)), size * 0.58, hex);
  poly([add(pos, v(-size, 0)), add(pos, v(size, 0)), add(pos, v(0, size * 1.2))], hex);
}

export function star(pos, size, hex) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI * 0.5 + i * Math.PI / 5.0;
    points.push(add(pos, mul(mul(v(Math.cos(angle), Math.sin(angle)), size), i % 2 === 0 ? 1.0 : 0.45)));
  }
  poly(points, hex);
}

export function artBounds(id) {
  const size = CATALOG[id].size;
  if (id === 'drink_station') {
    return rect(-54, -65, 108, 96);
  }
  if (id === 'styling_station') {
    return rect(-48, -73, 96, 104);
  }
  if (['tree', 'appletree', 'pinetree', 'palm'].includes(id)) {
    return rect(-52, -96, 104, 128);
  }
  if (['gazebo', 'arch', 'swing'].includes(id)) {
    return rect(-64, -100, 128, 148);
  }
  if (!CATALOG[id].solid) {
    return rect(-size.x * 0.5 - 5, -Math.max(size.y * 0.5, 32), size.x + 10, Math.max(size.y * 0.5, 32) + size.y * 0.5 + 5);
  }
  const tops = { throne: 70, armor: 68, candelabra: 58, treasure: 36, dragon: 60, fourposter: 82, banquet: 36, sofa: 34, bed: 67, table: 35, chair: 30, plant: 40, bench: 30, stool: 25, catbed: 28, toybox: 43, teddy: 43, basket: 34, crystal: 58, tent: 90, wardrobe: 70, mirror: 77, vanity: 73, wishingwell: 83, dining_table: 30, desk: 30, rosebush: 43, duckstatue: 40, pingpong: 46, pool_table: 46, pinball: 77, snack_counter: 47, jukebox: 75, bulletin: 64, dartboard: 61, balloons: 80, slide: 42, seesaw: 16, merry_go_round: 32, sandbox: 34 };
  const top = tops[id] ?? 72;
  return rect(-size.x * 0.5 - 8, -top, size.x + 16, top + Math.max(size.y * 0.5 + 8, 31));
}

export function drawUiIcon(id, look = null) {
  if (['castle', 'stone', 'roof', 'flag', 'emblem', 'door'].includes(id)) {
    drawCastleIcon(id, look, game.castle);
    return;
  }
  switch (id) {
    case 'people':
      for (let i = 0; i < 3; i++) {
        const p = v(-20 + i * 20, i !== 1 ? 4 : -6);
        box(rectAt(add(p, v(-9, 5)), v(18, 20)), ['d6a2bf', 'a2bdb1', 'b8a7d5'][i], 7);
        circle(sub(p, v(0, 5)), 10, ['edc9a9', 'bd8a69', '936446'][i]);
        circle(add(p, v(-3, -6)), 1.2, '695267');
        circle(add(p, v(3, -6)), 1.2, '695267');
      }
      break;
    case 'community':
      box(rect(-28, -7, 56, 34), 'b5d2c8', 4);
      poly([v(-31, -7), v(0, -30), v(31, -7)], 'b7a3c9');
      box(rect(-7, 3, 14, 24), 'ead19c', 3);
      for (const x of [-18, 18]) {
        box(rect(x - 5, 2, 10, 12), 'eef4e5', 3);
      }
      for (let i = 0; i < 3; i++) {
        circle(v(-18 + i * 18, 24), 5, ['deb4c7', 'b7a8d4', 'edcc95'][i]);
      }
      break;
    case 'pool':
      box(rect(-30, -8, 60, 34), '79c4d8', 12);
      for (const y of [4, 16]) for (let i = 0; i < 4; i++) arc(v(-18 + i * 12, y), 6, 0, Math.PI, 'e6f7fa', 2);
      circle(v(0, -16), 13, 'fffaf5');
      arc(v(0, -16), 9, -0.6, 1.0, 'ed8ba6', 8);
      arc(v(0, -16), 9, 2.0, 3.6, '8fbbe8', 8);
      break;
    case 'park2':
      for (const x of [-22, 2]) line(v(x, -14), v(x, 26), 'c0a16b', 4);
      poly([v(-28, -13), v(-10, -30), v(8, -13)], '6c96d4');
      box(rect(-24, -3, 28, 7), 'c9a57c', 3);
      line(v(2, -2), v(18, 2), '6c96d4', 10);
      line(v(18, 2), v(9, 14), '6c96d4', 10);
      line(v(9, 14), v(25, 25), '6c96d4', 10);
      for (const p of [v(18, 2), v(9, 14)]) circle(p, 5, '6c96d4');
      break;
    case 'playground':
      poly([v(-28, -24), v(28, -24), v(20, 22), v(-12, 22)], 'd991b8');
      line(v(-28, -24), v(-28, 24), 'c0a16b', 4);
      line(v(28, -24), v(28, 24), 'c0a16b', 4);
      line(v(-28, -24), v(28, -24), 'c0a16b', 4);
      for (const x of [-18, 18]) {
        line(v(x, -24), v(x, 10), 'e8dbc4', 2);
        box(rect(x - 9, 10, 18, 8), 'f2c9d9', 2);
      }
      circle(v(0, -2), 6, 'e9c97f');
      break;
    case 'paw':
    case 'call_pet':
      ellipse(v(0, 12), v(17, 14), 'bd91b2');
      for (const p of [v(-23, -7), v(-9, -20), v(9, -20), v(23, -7)]) {
        ellipse(p, v(7, 9), 'bd91b2');
      }
      if (id === 'call_pet') {
        line(v(19, -26), v(19, 7), 'bf9b61', 5);
        poly([v(7, -1), v(31, -1), v(19, 13)], 'bf9b61');
      }
      break;
    case 'spots':
      circle(v(0, 0), 26, 'e8c7a4');
      for (const p of [v(-13, -12), v(10, -6), v(-2, 15)]) {
        circle(p, 7, 'b88d75');
      }
      break;
    case 'collar':
      arc(v(0, 0), 21, 0, TAU, 'd594b5', 9);
      box(rect(-5, 12, 15, 13), 'f3d697', 3);
      circle(v(1, 18), 2, 'c9a775');
      break;
    case 'bow':
      poly([v(0, 0), v(-28, -20), v(-28, 20)], 'd79dbd');
      poly([v(0, 0), v(28, -20), v(28, 20)], 'd79dbd');
      circle(v(0, 0), 8, 'ebc2d5');
      break;
    case 'name_tag':
      poly([v(-28, -4), v(-13, -21), v(27, -21), v(27, 21), v(-13, 21)], 'efd59e');
      circle(v(-16, -1), 4, 'fffaf5');
      for (let i = 0; i < 3; i++) {
        line(v(-4, -10 + i * 10), v(20, -10 + i * 10), 'b492a5', 3);
      }
      break;
    case 'star':
      star(v(0, 0), 29, 'e9c97f');
      break;
    case 'house':
      box(rect(-25, -6, 50, 34), 'f1d7b9', 4);
      poly([v(-31, -5), v(0, -31), v(31, -5)], 'd293b0');
      box(rect(5, 4, 12, 24), 'bfa0c7', 6);
      box(rect(-17, 4, 13, 12), 'afd6dd', 3);
      break;
    case 'garden':
      ellipse(v(0, 22), v(30, 8), 'c0d6aa');
      line(v(0, 20), v(0, -13), '89ac87', 4);
      ellipse(v(-11, 2), v(12, 6), 'a1c092');
      ellipse(v(11, 12), v(12, 6), 'a1c092');
      flower(v(0, -15), 'e8aac8', 17);
      break;
    case 'dress':
    case 'gown':
      poly([v(-11, -25), v(11, -25), v(9, -6), v(28, 24), v(-28, 24), v(-9, -6)], 'd591b6');
      line(v(-8, -4), v(8, -4), 'f4d9a4', 3);
      flower(v(0, -4), 'f5e9c9', 5);
      line(v(-23, 19), v(23, 19), 'f8d8e7', 3);
      break;
    case 'walk':
      for (const side of [-1, 1]) {
        const p = v(side * 11, -side * 9);
        ellipse(p, v(8, 14), 'a990b5');
        for (let i = 0; i < 3; i++) {
          circle(add(p, v(-6 + i * 6, -20)), 3, 'a990b5');
        }
      }
      break;
    case 'paint':
      poly([v(-18, 21), v(-12, 27), v(19, -13), v(12, -19)], 'bea276');
      poly([v(9, -17), v(20, -29), v(30, -19), v(19, -8)], 'b193be');
      circle(v(-18, -15), 7, 'dba0bb');
      circle(v(-28, -3), 4, 'a2c1ac');
      circle(v(24, 24), 5, 'ddbc78');
      break;
    case 'palette':
      ellipse(v(0, 0), v(29, 25), 'e6cfad');
      circle(v(13, 10), 7, 'fffaf5');
      for (let i = 0; i < 5; i++) {
        const angle = Math.PI + i * Math.PI / 4.0;
        circle(v(Math.cos(angle) * 19, Math.sin(angle) * 17), 5, DRESS_COLORS[i]);
      }
      break;
    case 'hair':
    case 'hair_color':
    case 'skin':
      circle(v(0, 5), 21, 'e6b48e');
      if (id !== 'skin') {
        ellipse(v(-18, 5), v(7, 21), '87654e');
        ellipse(v(18, 5), v(7, 21), '87654e');
        ellipse(v(0, -12), v(24, 12), '87654e');
        poly([v(-24, -12), v(11, -15), v(-10, 3)], '87654e');
      }
      for (const side of [-1, 1]) {
        circle(v(side * 8, 5), 2, '695165');
      }
      if (id === 'hair_color') {
        for (let i = 0; i < 3; i++) {
          circle(v(-16 + i * 16, 24), 6, HAIR_COLORS[8 + i]);
        }
      }
      break;
    case 'crown':
      poly([v(-26, -15), v(-15, -4), v(0, -27), v(15, -4), v(26, -15), v(21, 21), v(-21, 21)], 'e4bb64');
      line(v(-20, 16), v(20, 16), 'f5d897', 4);
      poly([v(0, -4), v(6, 5), v(0, 13), v(-6, 5)], 'd18fae');
      break;
    case 'floor':
    case 'wall': {
      const colors = id === 'floor' ? FLOOR_COLORS : WALL_COLORS;
      const index = look?.index ?? game.houseStyle[id];
      box(rect(-28, -26, 56, 52), colors[index], 5, 'c1a9b6');
      if (id === 'floor') {
        for (let i = 0; i < 4; i++) {
          line(v(-26, -12 + i * 12), v(26, -12 + i * 12), 'bfa885', 1);
        }
        line(v(-5, -25), v(-5, -12), 'bfa885', 1);
        line(v(12, -12), v(12, 0), 'bfa885', 1);
      } else {
        for (const x of [-16, 0, 16]) {
          line(v(x, -24), v(x, 24), 'ffffff60', 2);
          flower(v(x, 0), 'fffaf5', 4);
        }
      }
      break;
    }
    case 'move':
      box(rect(-13, -1, 26, 26), 'e6bd9e', 8);
      for (let i = 0; i < 4; i++) {
        line(v(-10 + i * 7, 5), v(-10 + i * 7, -18 + Math.abs(i - 1) * 4), 'e6bd9e', 6);
      }
      line(v(-12, 14), v(-24, 2), 'e6bd9e', 7);
      break;
    case 'remove':
      box(rect(-19, -15, 38, 43), 'cc95af', 6);
      line(v(-25, -20), v(25, -20), 'ad7e9b', 5);
      box(rect(-9, -28, 18, 6), 'ad7e9b', 3);
      for (const x of [-10, 0, 10]) {
        line(v(x, -7), v(x, 18), 'f5d6e2', 2);
      }
      break;
    case 'undo':
    case 'rotate':
      arc(v(0, 3), 21, -Math.PI * 0.9, Math.PI * 0.7, 'a28cb3', 6);
      poly([v(-29, -16), v(-11, -26), v(-12, -5)], 'a28cb3');
      if (id === 'rotate') {
        box(rect(-7, -4, 14, 14), 'e2bb84', 3);
      }
      break;
    case 'cancel':
      line(v(-18, -18), v(18, 18), 'cb8da8', 7);
      line(v(18, -18), v(-18, 18), 'cb8da8', 7);
      break;
    case 'prev':
    case 'next': {
      const side = id === 'prev' ? -1 : 1;
      poly([v(side * 19, 0), v(-side * 12, -21), v(-side * 12, 21)], 'ac8cab');
      break;
    }
    case 'moon':
      circle(v(0, 0), 26, 'bca6d4');
      circle(v(12, -10), 23, 'fffaf5');
      star(v(19, 17), 7, 'eacb87');
      break;
    case 'sun':
      circle(v(0, 0), 17, 'edca7f');
      for (let i = 0; i < 8; i++) {
        const direction = v(Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4));
        line(mul(direction, 22), mul(direction, 29), 'edca7f', 4);
      }
      break;
    case 'save':
      box(rect(-25, -27, 50, 54), 'a5bda9', 5);
      box(rect(-15, -27, 30, 18), 'f4e6cb', 3);
      box(rect(-16, 1, 32, 25), 'fff4e2', 3);
      line(v(-10, 9), v(10, 9), 'c9c0b1', 2);
      line(v(-10, 16), v(10, 16), 'c9c0b1', 2);
      break;
    case 'load':
      box(rect(-27, -13, 54, 40), 'e4c797', 5);
      box(rect(-25, -21, 24, 12), 'e4c797', 4);
      poly([v(-29, 4), v(29, 4), v(21, 27), v(-23, 27)], 'efd9b4');
      line(v(8, -29), v(8, 7), 'a58bbb', 6);
      poly([v(-3, -2), v(19, -2), v(8, 12)], 'a58bbb');
      break;
    case 'new':
      circle(v(0, 0), 27, 'd7e8d4');
      line(v(-15, 0), v(15, 0), '8aa68f', 6);
      line(v(0, -15), v(0, 15), '8aa68f', 6);
      break;
    case 'heart':
      heart(v(0, -5), 26, 'e4a8c3');
      break;
  }
}

export function drawFireflies() {
  const time = now() * 0.001;
  for (let i = 0; i < 14; i++) {
    let pos = v(85 + i * 113.0 % 795.0, 398 + i * 47.0 % 242.0);
    pos = add(pos, v(Math.sin(time * 0.7 + i) * 8, Math.cos(time * 0.5 + i * 2) * 6));
    circle(pos, 6, '#fff0b320');
    circle(pos, 1.8, 'f9e5a2');
  }
}
