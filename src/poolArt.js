// Draws the community pool. The layout comes from pool.js, so what you see is what you can use.
import { add, rect, v } from './geometry.js';
import { arc, box, circle, ellipse, fillRect, flower, line, poly, text } from './gfx.js';
import { drawPrincess, star } from './art.js';
import { drawFence, drawOutdoorGround, sparkles } from './parkArt.js';
import { DEEP_FROM, FOUNTAIN, WATER, WATER_SLIDE } from './pool.js';

const SHALLOW = '93d3df';
const DEEP = '74bcd6';

export function drawPoolGround() {
  drawOutdoorGround();
  drawFence();
  box(rect(176, 260, 632, 330), 'efe3cc', 28);
  for (let x = 200; x < 800; x += 40) {
    line(v(x, 266), v(x, 296), 'e0d0b4', 1);
    line(v(x, 554), v(x, 584), 'e0d0b4', 1);
  }
  box(rect(WATER.x - 8, WATER.y - 8, WATER.w + 16, WATER.h + 16), 'f8fbfa', 14);
  fillRect(rect(WATER.x, WATER.y, DEEP_FROM - WATER.x, WATER.h), SHALLOW);
  fillRect(rect(DEEP_FROM, WATER.y, WATER.x + WATER.w - DEEP_FROM, WATER.h), DEEP);
  for (let i = 0; i < 24; i++) {
    const at = v(250 + (i * 97) % 470, 322 + (i * 53) % 210);
    arc(at, 12, 0.3, Math.PI - 0.3, '#ffffff66', 2);
  }
  // A rope of floats marks where the water gets deep.
  line(v(DEEP_FROM, WATER.y), v(DEEP_FROM, WATER.y + WATER.h), 'fffaf5', 2);
  for (let y = WATER.y + 12; y < WATER.y + WATER.h; y += 22) circle(v(DEEP_FROM, y), 5, (y - WATER.y) % 44 < 22 ? 'ed8ba6' : 'fffaf5');
  text(v(312, 543), 'SHALLOW', 12, '#3f7d90');
  text(v(596, 543), 'DEEP', 12, '#31647f');
  // Steps on the left, ladder on the right.
  for (let i = 0; i < 3; i++) box(rect(WATER.x + i * 12, 398 + i * 4, 14, 66 - i * 8), ['eef7f4', 'd8efee', 'c2e6ea'][i], 4);
  box(rect(190, 412, 44, 38), 'e6c9ac', 8);
  for (const y of [420, 462]) {
    line(v(WATER.x + WATER.w + 18, y), v(WATER.x + WATER.w - 16, y), 'b9c3cc', 5);
    arc(v(WATER.x + WATER.w + 18, y), 8, -1.6, 1.6, 'b9c3cc', 4);
  }
  for (let x = WATER.x + WATER.w - 10; x < WATER.x + WATER.w + 14; x += 11) line(v(x, 420), v(x, 462), 'b9c3cc', 3);
  // Gate back to the community center.
  box(rect(40, 212, 100, 42), 'ecdabb', 10);
  for (const y of [196, 252]) {
    box(rect(46, y, 12, 26), 'f6ebd9', 4);
    circle(v(52, y), 7, '79c4d8');
  }
  box(rect(60, 176, 66, 22), 'f8efdd', 7, 'baa386');
  text(v(72, 192), 'BACK', 11, '9f856d');
  // Towel stand.
  line(v(142, 162), v(142, 204), 'a98762', 5);
  line(v(220, 162), v(220, 204), 'a98762', 5);
  line(v(142, 166), v(220, 166), 'c9a57c', 5);
  ['ed8ba6', 'e9c97f', '8fbbe8'].forEach((hex, i) => {
    box(rect(148 + i * 24, 166, 20, 32), hex, 4);
    line(v(148 + i * 24, 188), v(168 + i * 24, 188), 'fffaf5', 3);
  });
  for (const p of [v(84, 340), v(108, 510), v(560, 168), v(690, 232), v(640, 640)]) {
    flower(p, 'fff1c9', 5);
    flower(add(p, v(12, 9)), 'f4c6d4', 4);
  }
  box(rect(560, 620, 150, 34), 'bda784', 6);
  box(rect(568, 625, 134, 24), 'f8e9cf', 5);
  text(v(600, 642), 'PETAL POOL', 12, '8a6f5c');
}

export function drawChair(at) {
  ellipse(add(at, v(0, 18)), v(38, 9), '#685e6630');
  poly([v(at.x - 30, at.y - 44), v(at.x + 30, at.y - 44), v(at.x + 24, at.y), v(at.x - 24, at.y)], 'f2c9d9');
  for (const x of [-12, 8]) line(add(at, v(x, -44)), add(at, v(x, 0)), 'fffaf5', 7);
  box(rect(at.x - 32, at.y - 4, 64, 14), 'e9a2c4', 5);
  for (const x of [-26, 26]) line(add(at, v(x, 8)), add(at, v(x, 20)), 'a98762', 5);
}

export function drawWaterSlide() {
  ellipse(v(822, 290), v(62, 12), '#685e6630');
  for (const x of [786, 864]) line(v(x, 288), v(x, 190), 'f5e8d7', 8);
  for (const x of [810, 842]) line(v(x, 292), v(x, 196), 'a98762', 5);
  for (let y = 212; y < 292; y += 18) line(v(810, y), v(842, y), 'c9a57c', 4);
  box(rect(778, 188, 96, 18), 'dfc196', 6, 'a98762');
  poly([v(770, 164), v(826, 132), v(884, 164)], 'e9a2c4');
  for (const x of [786, 864]) line(v(x, 188), v(x, 160), 'f5e8d7', 5);
  for (const [width, hex] of [[44, 'e0a33f'], [32, 'f3cd69'], [6, 'fbe7ab']]) {
    for (let i = 1; i < WATER_SLIDE.length; i++) line(WATER_SLIDE[i - 1], WATER_SLIDE[i], hex, width);
    for (const point of WATER_SLIDE) circle(point, width / 2, hex);
  }
}

// A ring lying flat on the water; `half` draws only the far (-1) or near (1) side.
function ring(at, size, colors, half = 0) {
  const steps = 24;
  for (let i = 0; i < steps; i++) {
    const [a, b] = [i, i + 1].map((n) => (n * Math.PI * 2) / steps);
    if (half && Math.sign(Math.sin((a + b) / 2)) !== half) continue;
    line(add(at, v(Math.cos(a) * size.x, Math.sin(a) * size.y)), add(at, v(Math.cos(b) * size.x, Math.sin(b) * size.y)), colors[Math.floor(i / 3) % 2], size.x * 0.34);
  }
}

const FLOAT_COLORS = ['ed8ba6', 'fffaf5'];

// Toys, each with the depth it sits at.
export function drawPoolToys(toys, floating) {
  const bob = (phase) => Math.sin(toys.time * 2 + phase) * 2;
  const layers = [{
    y: FOUNTAIN.y,
    draw: () => {
      ellipse(FOUNTAIN, v(20, 9), 'f8fbfa');
      circle(add(FOUNTAIN, v(0, -3)), 6, '79c4d8');
      if (toys.fountain <= 0) return;
      for (let i = 0; i < 18; i++) {
        const t = (toys.time * 1.4 + i / 18) % 1;
        const side = ((i % 3) - 1) * 30 * t;
        circle(add(FOUNTAIN, v(side, -3 - toys.fountain * 70 * 4 * t * (1 - t))), 3.5, '#eefaffdd');
      }
    },
  }];
  for (const [i, entry] of toys.rings.entries()) {
    if (!entry.taken) layers.push({ y: entry.pos.y - 20, draw: () => ring(add(entry.pos, v(0, bob(i * 2))), v(13, 8), [['e9c97f', 'e9c97f'], ['d17e9e', 'd17e9e'], ['8062ae', '8062ae']][i]) });
  }
  if (!floating) layers.push({ y: toys.float.y - 10, draw: () => ring(add(toys.float, v(0, bob(1))), v(30, 16), FLOAT_COLORS) });
  const { pos } = toys.ball;
  layers.push({
    y: pos.y,
    draw: () => {
      const at = add(pos, v(0, bob(3) - 6));
      ellipse(add(pos, v(0, 6)), v(16, 6), '#ffffff66');
      circle(at, 13, 'fffaf5');
      for (const [from, hex] of [[0, 'ed6a7a'], [2.1, 'f3cd69'], [4.2, '77a6de']]) arc(at, 7, from + pos.x * 0.05, from + 1.3 + pos.x * 0.05, hex, 11);
      circle(at, 3, 'fffaf5');
    },
  });
  if (toys.sparkle > 0) layers.push({ y: 900, draw: () => { sparkles(v(610, 420), 90, toys.time); star(v(610, 420), 18, 'f6d27a'); } });
  return layers;
}

// Only what is above the water shows: more of her in the shallow end than the deep.
export function drawSwimmer(pos, look, time, floating = false) {
  const bob = Math.sin(time * 3) * 2;
  const deep = pos.x >= DEEP_FROM;
  if (floating) ring(add(pos, v(0, bob)), v(30, 16), FLOAT_COLORS, -1);
  const sink = floating ? 10 : deep ? 26 : 14;
  drawPrincess(add(pos, v(0, sink + bob)), look, 0, true);
  // Paint the water back over the part of her that is under it.
  const top = pos.y + bob * 0.5;
  const height = sink + 14;
  const left = pos.x - 28;
  const right = pos.x + 28;
  if (left < DEEP_FROM) fillRect(rect(left, top, Math.min(right, DEEP_FROM) - left, height), SHALLOW);
  if (right > DEEP_FROM) fillRect(rect(Math.max(left, DEEP_FROM), top, right - Math.max(left, DEEP_FROM), height), DEEP);
  if (floating) {
    ring(add(pos, v(0, bob)), v(30, 16), FLOAT_COLORS, 1);
    return;
  }
  ellipse(v(pos.x, top), v(22, 4), '#ffffff55');
  for (const side of [-1, 1]) arc(v(pos.x + side * (24 + Math.sin(time * 4) * 3), top + 5), 8, Math.PI * 1.15, Math.PI * 1.85, '#ffffffaa', 2);
}

export function drawSplashes(splashes) {
  for (const { pos, age } of splashes) {
    for (let i = 0; i < 10; i++) {
      const angle = Math.PI + (i * Math.PI) / 9;
      const reach = 14 + age * 60;
      circle(add(pos, v(Math.cos(angle) * reach, Math.sin(angle) * reach * 0.8 + age * age * 90)), 5 * (1 - age), '#eefaffee');
    }
  }
}
