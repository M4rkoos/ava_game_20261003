// Draws Bluebell Park. The layout comes from park.js, so what you see is what you can use.
import { add, rect, v } from './geometry.js';
import { arc, box, circle, ellipse, flower, line, poly, text } from './gfx.js';
import { star } from './art.js';
import { BIG_SLIDE, SWINGS, TICTACTOE, ticTacToeCell } from './park.js';

const WOOD = 'c9a57c';
const DARK = 'a98762';
const CREAM = 'f5e8d7';
const SPIN_COLORS = ['d991b8', 'a3c3ad', 'e9c97f', '8fbbe8'];
const path = (points, hex, width) => {
  for (let i = 1; i < points.length; i++) line(points[i - 1], points[i], hex, width);
  for (const point of points) circle(point, width / 2, hex);
};

export function sparkles(center, radius, time) {
  for (let i = 0; i < 7; i++) {
    const angle = time * 3 + (i * Math.PI * 2) / 7;
    star(add(center, v(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.8)), 4 + (i % 2) * 2, 'f6d27a');
  }
}

export function drawOutdoorGround() {
  box(rect(24, 116, 904, 596), 'afd1a6', 20);
  box(rect(40, 132, 872, 564), 'bfd9ae', 16);
  for (let i = 0; i < 130; i++) {
    const x = 58 + (i * 117.7) % 838;
    const y = 155 + (i * 73.3) % 519;
    line(v(x - 3, y), v(x, y - 4), 'a7c79b', 1);
    line(v(x, y - 4), v(x + 3, y), 'a7c79b', 1);
  }
}

export function drawFence() {
  for (let x = 58; x < 880; x += 30) {
    box(rect(x, 669, 9, 27), 'f7edda', 3);
    poly([v(x, 671), v(x + 4.5, 665), v(x + 9, 671)], 'f7edda');
    line(v(x, 681), v(x + 30, 681), 'f7edda', 4);
  }
}

export function drawPark2Ground() {
  drawOutdoorGround();
  box(rect(96, 444, 280, 130), 'eed9b0', 30);
  box(rect(440, 132, 48, 120), 'ecdabb', 10);
  box(rect(420, 132, 88, 22), 'f8efdd', 7, 'baa386');
  text(v(454, 148), 'UP', 11, '9f856d');
  drawFence();
  for (const p of [v(70, 330), v(400, 300), v(425, 560), v(300, 650), v(75, 560), v(880, 180)]) {
    flower(p, 'b8a7e0', 6);
    flower(add(p, v(13, 9)), '9fb8e8', 5);
  }
  box(rect(172, 598, 150, 34), 'bda784', 6);
  box(rect(180, 603, 134, 24), 'f8e9cf', 5);
  text(v(197, 620), 'BLUEBELL PARK', 12, '8a6f5c');
}

export function drawSwing(index, sway) {
  const at = SWINGS[index];
  ellipse(add(at, v(0, 24)), v(60, 17), '#685e6630');
  for (const side of [-1, 1]) {
    line(add(at, v(side * 49, 29)), add(at, v(side * 40, -78)), 'b49b7c', 6);
    line(add(at, v(side * 32, -77)), add(at, v(side * 32 + sway.x, 9 + sway.y)), 'ecdfc4', 3);
  }
  line(add(at, v(-49, -79)), add(at, v(49, -79)), 'c4aa86', 7);
  box(rect(at.x - 40 + sway.x, at.y - 1 + sway.y, 80, 18), 'c7a2b9', 5);
  for (const x of [-34, 0, 34]) flower(add(at, v(x, -80)), 'e4b6cc', 7);
}

export function drawSmallSlide() {
  ellipse(v(232, 540), v(105, 18), '#685e6630');
  for (const x of [146, 182]) line(v(x, 540), v(x, 448), DARK, 6);
  for (let y = 458; y < 538; y += 16) line(v(146, y), v(182, y), WOOD, 4);
  poly([v(178, 450), v(206, 450), v(330, 524), v(330, 546), v(300, 546)], 'e9a2c4');
  line(v(206, 450), v(330, 524), 'd283ac', 6);
  line(v(178, 452), v(300, 546), 'd283ac', 6);
  box(rect(140, 442, 68, 14), 'f2c9d9', 4);
}

function stairs(from, to) {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const side = v((-(to.y - from.y) / length) * 27, ((to.x - from.x) / length) * 27);
  const out = v(-side.x, -side.y);
  poly([add(from, out), add(to, out), add(to, side), add(from, side)], 'd9bb91');
  for (let i = 1; i < 8; i++) {
    const p = v(from.x + ((to.x - from.x) * i) / 8, from.y + ((to.y - from.y) * i) / 8);
    line(add(p, out), add(p, side), DARK, 4);
  }
  for (const rail of [out, side]) {
    line(add(add(from, rail), v(0, -18)), add(add(to, rail), v(0, -18)), CREAM, 5);
    for (let i = 0; i < 4; i++) {
      const p = add(v(from.x + ((to.x - from.x) * i) / 3, from.y + ((to.y - from.y) * i) / 3), rail);
      line(p, add(p, v(0, -18)), CREAM, 4);
    }
  }
}

function deck(area) {
  for (const x of [area.x + 8, area.x + area.w - 8]) line(v(x, area.y + area.h), v(x, area.y + area.h + 34), DARK, 8);
  box(area, 'dfc196', 8, DARK);
  for (let y = area.y + 16; y < area.y + area.h; y += 16) line(v(area.x + 4, y), v(area.x + area.w - 4, y), WOOD, 1);
}

function rail(a, b) {
  line(add(a, v(0, -22)), add(b, v(0, -22)), CREAM, 5);
  const count = Math.floor(Math.hypot(b.x - a.x, b.y - a.y) / 24) + 1;
  for (let i = 0; i <= count; i++) {
    const p = v(a.x + ((b.x - a.x) * i) / count, a.y + ((b.y - a.y) * i) / count);
    line(p, add(p, v(0, -22)), CREAM, 4);
  }
}

function wheel(center, turn) {
  for (let i = 0; i < 8; i++) {
    const end = add(center, v(Math.cos(turn + (i * Math.PI) / 4) * 27, Math.sin(turn + (i * Math.PI) / 4) * 27));
    line(center, end, DARK, 4);
    circle(end, 4, i ? DARK : 'd17e9e');
  }
  arc(center, 20, 0, Math.PI * 2, 'b98f68', 6);
  circle(center, 6, 'e9c97f');
}

function beads(values) {
  box(rect(612, 330, 72, 44), 'f8efdd', 6, 'baa386');
  values.forEach((value, row) => {
    const y = 340 + row * 13;
    line(v(618, y), v(678, y), DARK, 2);
    for (let i = 0; i < 3; i++) circle(v(624 + i * 10 + value * 6, y), 5, ['d991b8', '79aee8', 'e9c97f'][row]);
  });
}

function spinners(values) {
  line(v(516, 440), v(516, 514), DARK, 5);
  line(v(552, 440), v(552, 514), DARK, 5);
  values.forEach((value, i) => {
    box(rect(518, 443 + i * 23, 32, 21), SPIN_COLORS[value], 6);
    // A different shape for each color, so matching does not depend on color alone.
    const at = v(534, 453 + i * 23);
    if (value === 0) circle(at, 5, 'fffaf5');
    else if (value === 1) box(rect(at.x - 5, at.y - 5, 10, 10), 'fffaf5', 2);
    else if (value === 2) star(at, 6, 'fffaf5');
    else poly([v(at.x, at.y - 6), v(at.x + 6, at.y + 5), v(at.x - 6, at.y + 5)], 'fffaf5');
  });
}

function ticTacToe(marks) {
  box(rect(TICTACTOE.x, TICTACTOE.y, 92, 98), '6c96d4', 10, '4f7fc4');
  marks.forEach((mark, i) => {
    const c = ticTacToeCell(i);
    box(rect(c.x - 12, c.y - 12, 24, 25), 'fff7e6', 6);
    if (mark === 'X') {
      line(add(c, v(-6, -6)), add(c, v(6, 6)), 'd283ac', 4);
      line(add(c, v(6, -6)), add(c, v(-6, 6)), 'd283ac', 4);
    } else if (mark === 'O') {
      arc(c, 7, 0, Math.PI * 2, '79a98c', 4);
    }
  });
  for (const x of [18, 46, 74]) line(add(TICTACTOE, v(x, -7)), add(TICTACTOE, v(x, 2)), DARK, 4);
}

export function drawTower(toys, time) {
  ellipse(v(660, 622), v(200, 26), '#685e6625');
  // The big blue slide sits behind the landings.
  for (const post of [v(812, 318), v(752, 468)]) line(post, add(post, v(0, 100)), DARK, 9);
  box(rect(764, 592, 110, 52), 'f3d697', 14);
  path(BIG_SLIDE, '4f7fc4', 58);
  path(BIG_SLIDE, '79aee8', 42);
  path(BIG_SLIDE, 'a9d0f6', 8);
  // Top deck with its roof and flag.
  for (const x of [556, 708]) line(v(x, 236), v(x, 154), CREAM, 9);
  poly([v(536, 166), v(632, 122), v(728, 166)], '6c96d4');
  box(rect(540, 162, 184, 11), 'a9c8f0', 3);
  deck(rect(548, 206, 168, 62));
  rail(v(554, 208), v(682, 208));
  line(v(632, 124), v(632, 115), DARK, 4);
  poly([v(632, 115), v(660, 121), v(632, 128)], 'e9a2c4');
  const swing = Math.sin(toys.bell * 18) * toys.bell * 7;
  line(v(580, 174), v(580 + swing, 188), DARK, 3);
  poly([v(568 + swing * 1.4, 208), v(573 + swing, 190), v(587 + swing, 190), v(592 + swing * 1.4, 208)], 'e4bb64');
  circle(v(580 + swing * 2, 211), 4, DARK);
  if (toys.bell > 0) {
    for (const side of [-1, 1]) arc(v(580, 198), 24, side < 0 ? 2.6 : -0.5, side < 0 ? 3.6 : 0.5, 'e4bb64', 3);
  }
  stairs(v(652, 356), v(652, 272));
  deck(rect(524, 344, 184, 60));
  rail(v(530, 346), v(616, 346));
  wheel(v(560, 352), toys.wheel);
  beads(toys.beads);
  stairs(v(560, 476), v(560, 408));
  deck(rect(500, 470, 232, 64));
  spinners(toys.spinners);
  ticTacToe(toys.tictactoe);
  stairs(v(690, 632), v(690, 538));
  text(v(712, 650), 'START', 13, '8a6f5c');
  if (toys.sparkle.tictactoe > 0) {
    for (const [a, , c] of toys.winning) line(ticTacToeCell(a), ticTacToeCell(c), 'f6d27a', 5);
    sparkles(add(TICTACTOE, v(46, 50)), 62, time);
  }
  if (toys.sparkle.spinners > 0) sparkles(v(534, 476), 40, time);
}

// The little picture bubble that shows something can be used.
export function drawUseBubble(at) {
  const bob = Math.sin(performance.now() * 0.006) * 3;
  const p = add(at, v(0, bob));
  poly([add(p, v(-7, 12)), add(p, v(7, 12)), add(p, v(0, 23))], 'fff7ee');
  box(rect(p.x - 24, p.y - 16, 48, 32), 'fff7ee', 14, 'd9a7c3');
  star(add(p, v(-9, 0)), 9, 'eab85c');
  text(add(p, v(3, 6)), 'E', 15, '805276');
}
