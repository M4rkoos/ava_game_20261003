// The castle outside and in, its furniture and wall hangings, and their button pictures.
import { heart, star } from './art.js';
import { DRESS_COLORS, FLOOR_COLORS, ROOF_COLORS, STONE_COLORS } from './data.js';
import { rect, v } from './geometry.js';
import { arc, box, circle, darken, ellipse, fillRect, flower, lighten, line, poly, resetTransform, setTransform, text } from './gfx.js';

const GOLD = 'e0b862';
const IRON = '9a9cab';

function emblem(pos, size, index, hex = 'fff1c9', ground = 'b97194') {
  if (index === 0) heart(v(pos.x, pos.y - size * 0.15), size * 0.85, hex);
  else if (index === 1) star(pos, size * 1.1, hex);
  else if (index === 2) flower(pos, hex, size * 0.9);
  else if (index === 3) {
    const at = (x, y) => v(pos.x + x * size, pos.y + y * size);
    poly([at(-1, -0.6), at(-0.45, -0.1), at(0, -0.9), at(0.45, -0.1), at(1, -0.6), at(0.8, 0.7), at(-0.8, 0.7)], hex);
  } else {
    // A crescent: a disc with a bite taken out of it in the background color.
    circle(pos, size, hex);
    circle(v(pos.x + size * 0.45, pos.y - size * 0.3), size * 0.82, ground);
  }
}

function bricks(area, stone, height = 18) {
  const mortar = darken(stone, 0.09);
  for (let row = 0, y = area.y; y < area.y + area.h; row++, y += height) {
    if (row) line(v(area.x, y), v(area.x + area.w, y), mortar, 1);
    for (let x = area.x + (row % 2 ? 20 : 40); x < area.x + area.w; x += 40) line(v(x, y), v(x, Math.min(y + height, area.y + area.h)), mortar, 1);
  }
}

function battlements(left, right, y, stone) {
  const count = Math.floor((right - left) / 22);
  const step = (right - left) / count;
  for (let i = 0; i < count; i++) box(rect(left + i * step + step * 0.2, y - 12, step * 0.6, 14), stone, 2);
}

function pennant(x, y, color, index) {
  line(v(x, y), v(x, y - 27), '9c8a7a', 3);
  poly([v(x + 1, y - 28), v(x + 27, y - 20), v(x + 1, y - 11)], color);
  emblem(v(x + 8, y - 19.5), 4, index, 'fff1c9', color);
}

function tower(left, width, top, base, look) {
  const { stone, roof, flag, index } = look;
  const center = left + width / 2;
  box(rect(left, top, width, base - top), stone, 3);
  bricks(rect(left, top + 6, width, base - top - 8), stone);
  box(rect(left - 4, top - 4, width + 8, 10), darken(stone, 0.1), 3);
  const peak = top - 4 - width * 0.95;
  poly([v(left - 7, top - 3), v(center, peak), v(left + width + 7, top - 3)], roof);
  poly([v(center, peak), v(left + width + 7, top - 3), v(center, top - 3)], darken(roof, 0.12));
  for (const y of [top + 24, top + 62]) {
    if (y + 20 < base) box(rect(center - 5, y, 10, 19), '6d6784', 5);
  }
  pennant(center, peak + 3, flag, index);
}

function door(x, y, stone, style) {
  box(rect(x - 6, y - 7, 75, 101), darken(stone, 0.18), 36);
  const face = rect(x, y, 63, 94);
  if (style === 1) {
    box(face, '544c60', 31);
    for (let i = 1; i < 6; i++) line(v(x + i * 10.5, y + (i === 1 || i === 5 ? 12 : 3)), v(x + i * 10.5, y + 94), IRON, 3);
    for (const dy of [30, 54, 78]) line(v(x + 2, y + dy), v(x + 61, y + dy), IRON, 3);
    return;
  }
  box(face, ['9c7258', '', 'd890ab', '8a6aa8'][style], 31);
  if (style === 0) for (const dx of [16, 32, 47]) line(v(x + dx, y + 12), v(x + dx, y + 92), '86604a', 2);
  if (style === 2) heart(v(x + 31, y + 34), 13, 'fff0de');
  if (style === 3) {
    line(v(x + 31, y + 4), v(x + 31, y + 94), GOLD, 3);
    emblem(v(x + 31, y + 28), 12, 3, GOLD);
  }
  for (const dx of [24, 39]) circle(v(x + dx, y + 58), 3, GOLD);
}

// Stays inside the cottage's footprint, with the gate where the cottage door was.
export function drawCastleExterior(castle) {
  const stone = STONE_COLORS[castle.stone];
  const look = { stone, roof: ROOF_COLORS[castle.roof], flag: DRESS_COLORS[castle.flag], index: castle.emblem };
  ellipse(v(309, 377), v(209, 23), 'a6bf97');
  // The keep rises behind the outer wall.
  box(rect(214, 190, 150, 70), lighten(stone, 0.12), 3);
  bricks(rect(214, 196, 150, 56), lighten(stone, 0.12));
  poly([v(204, 193), v(289, 144), v(374, 193)], look.roof);
  poly([v(289, 144), v(374, 193), v(289, 193)], darken(look.roof, 0.12));
  pennant(289, 147, look.flag, castle.emblem);
  for (const x of [236, 280, 324]) box(rect(x, 206, 18, 27), 'a4cbd5', 9);
  battlements(150, 480, 246, stone);
  box(rect(150, 244, 330, 133), stone, 3);
  bricks(rect(150, 248, 330, 126), stone);
  for (const x of [184, 236]) {
    box(rect(x, 276, 30, 47), darken(stone, 0.18), 15);
    box(rect(x + 4, 280, 22, 39), 'a4cbd5', 11);
    line(v(x + 15, 281), v(x + 15, 318), 'fff0da', 3);
  }
  poly([v(303, 262), v(351, 262), v(351, 331), v(327, 315), v(303, 331)], look.flag);
  line(v(299, 262), v(355, 262), GOLD, 4);
  emblem(v(327, 288), 14, castle.emblem, 'fff1c9', look.flag);
  door(410, 283, stone, castle.door);
  tower(114, 56, 204, 377, look);
  tower(370, 30, 232, 377, look);
  tower(478, 25, 222, 377, look);
  box(rect(402, 374, 80, 12), darken(stone, 0.05), 4);
  text(v(186, 365), 'PETAL CASTLE', 12, darken(stone, 0.45));
}

function archWindow(x, y, glass) {
  box(rect(x - 26, y - 4, 52, 66), '8d8496', 26);
  box(rect(x - 21, y + 1, 42, 57), glass, 21);
  line(v(x, y + 2), v(x, y + 57), '8d8496', 3);
  line(v(x - 20, y + 32), v(x + 20, y + 32), '8d8496', 3);
  flower(v(x, y + 18), 'f0b8cc', 9);
}

export function drawGreatHall(castle, floorIndex) {
  const stone = STONE_COLORS[castle.stone];
  const floor = FLOOR_COLORS[floorIndex];
  box(rect(24, 116, 904, 596), darken(stone, 0.12), 20);
  box(rect(70, 144, 810, 550), darken(stone, 0.22), 12);
  battlements(72, 878, 146, darken(stone, 0.04));
  box(rect(80, 144, 790, 91), stone, 4);
  bricks(rect(80, 148, 790, 64), stone, 21);
  fillRect(rect(88, 212, 780, 462), floor);
  // Flagstones.
  for (let row = 0; row < 8; row++) {
    for (let column = 0; column < 13; column++) {
      const x = 88 + column * 60;
      const y = 212 + row * 58;
      if ((row + column) % 2) fillRect(rect(x, y, 60, Math.min(58, 674 - y)), lighten(floor, 0.12));
      line(v(x, y), v(x, Math.min(y + 58, 674)), darken(floor, 0.12), 1);
    }
    line(v(88, 212 + row * 58), v(868, 212 + row * 58), darken(floor, 0.12), 1);
  }
  box(rect(84, 210, 788, 8), lighten(stone, 0.25), 2);
  for (const x of [78, 866]) box(rect(x, 218, 12, 455), lighten(stone, 0.08), 2);
  box(rect(78, 669, 800, 14), lighten(stone, 0.08), 3);
  box(rect(424, 612, 80, 56), 'b8647c', 5);
  line(v(432, 614), v(432, 666), GOLD, 2);
  line(v(496, 614), v(496, 666), GOLD, 2);
  box(rect(417, 666, 94, 20), darken(stone, 0.12), 4);
  box(rect(429, 654, 70, 22), '9c7258', 6);
  text(v(441, 669), 'GARDEN', 10, 'fff3e0');
  for (const x of [208, 752]) archWindow(x, 153, '9fc3dc');
  for (const x of [352, 608]) {
    box(rect(x - 11, 150, 22, 66), lighten(stone, 0.2), 3);
    line(v(x - 4, 156), v(x - 4, 210), darken(stone, 0.06), 2);
    for (const y of [144, 208]) box(rect(x - 15, y, 30, 11), lighten(stone, 0.05), 3);
  }
}

function flame(x, y) {
  ellipse(v(x, y - 6), v(4, 7), 'f2a55f');
  ellipse(v(x, y - 4), v(2, 4), 'ffe29a');
}

// Drawn around the item's own center; drawItem has already set the position, turn and paint.
export function drawCastleItem(id, data, castle) {
  const paint = DRESS_COLORS[data.color >= 0 ? data.color : castle.flag];
  switch (id) {
    case 'throne':
      box(rect(-30, 16, 60, 10), 'cfc8c4', 3);
      box(rect(-24, -56, 48, 74), GOLD, 14);
      box(rect(-17, -49, 34, 50), 'b8546c', 10);
      box(rect(-22, -4, 44, 22), GOLD, 4);
      box(rect(-18, -6, 36, 13), 'c9607a', 5);
      for (const x of [-27, 17]) box(rect(x, -12, 10, 30), GOLD, 4);
      for (const x of [-22, 22]) circle(v(x, -54), 5, 'f2d183');
      emblem(v(0, -60), 9, 3, 'f2d183');
      break;
    case 'armor':
      ellipse(v(0, 17), v(17, 7), '8f8a94');
      for (const x of [-9, 2]) box(rect(x, -5, 7, 22), IRON, 3);
      box(rect(-12, -34, 24, 31), 'b9bcc8', 8);
      for (const x of [-16, 16]) {
        circle(v(x, -29), 6, IRON);
        line(v(x, -28), v(x, -7), 'b9bcc8', 6);
      }
      circle(v(0, -43), 10, 'b9bcc8');
      line(v(-6, -43), v(6, -43), '4f4858', 3);
      ellipse(v(0, -56), v(4, 8), 'c4647c');
      line(v(19, -57), v(19, 17), 'ae8569', 3);
      poly([v(15, -52), v(19, -66), v(23, -52)], 'b9bcc8');
      poly([v(-19, -26), v(-3, -26), v(-4, -12), v(-11, -4), v(-18, -12)], '8294bd');
      break;
    case 'candelabra':
      ellipse(v(0, 12), v(14, 6), GOLD);
      line(v(0, 12), v(0, -34), GOLD, 4);
      arc(v(0, -36), 13, 0, Math.PI, GOLD, 3);
      for (const x of [-13, 0, 13]) {
        const y = x ? -36 : -40;
        box(rect(x - 3, y - 10, 6, 11), 'fff0de', 2);
        flame(x, y - 10);
      }
      break;
    case 'treasure':
      box(rect(-28, -32, 56, 17), '8a634c', 9);
      box(rect(-30, -8, 60, 27), '9c7258', 5);
      for (let i = 0; i < 11; i++) circle(v(-23 + i * 4.6, -10 - (i % 3) * 3), 5, i % 4 === 1 ? 'e58ab0' : 'f4cd68');
      for (const x of [-21, 15]) box(rect(x, -8, 6, 27), GOLD, 2);
      box(rect(-6, -3, 12, 13), GOLD, 3);
      circle(v(0, 3), 2, '6b5548');
      break;
    case 'dragon':
      box(rect(-30, 10, 60, 18), 'bcb4bc', 4);
      for (const side of [-1, 1]) poly([v(side * 10, -12), v(side * 38, -34), v(side * 34, -8), v(side * 24, -13), v(side * 20, 2)], 'b5cdb8');
      ellipse(v(0, -2), v(17, 17), '8fae98');
      ellipse(v(0, 2), v(9, 12), 'd9d3a8');
      circle(v(0, -30), 15, '8fae98');
      ellipse(v(0, -24), v(10, 7), 'a7c2ae');
      for (const side of [-1, 1]) {
        poly([v(side * 5, -42), v(side * 13, -56), v(side * 14, -36)], 'e6ce9d');
        circle(v(side * 7, -33), 2.5, '4f4858');
        circle(v(side * 3, -23), 1, '5c7564');
        ellipse(v(side * 10, 12), v(7, 5), '7b9a85');
      }
      break;
    case 'fourposter':
      box(rect(-52, -58, 104, 118), '9c7258', 6);
      box(rect(-47, -52, 94, 106), 'fff0de', 7);
      for (const x of [-40, 6]) box(rect(x, -45, 34, 22), 'fffaf1', 8);
      box(rect(-47, -15, 94, 69), 'b8647c', 5);
      box(rect(-47, -15, 94, 14), 'e3b5c4', 3);
      for (const pos of [v(-22, 18), v(20, 30), v(-6, 43)]) flower(pos, 'e9c9d4', 6);
      for (const x of [-52, 46]) {
        for (const y of [-74, 26]) {
          box(rect(x, y, 6, 36), '86604a', 2);
          circle(v(x + 3, y - 2), 5, GOLD);
        }
      }
      box(rect(-52, -74, 104, 10), 'cf8ea6', 4);
      for (let i = 0; i < 6; i++) circle(v(-42 + i * 17, -64), 6, 'cf8ea6');
      break;
    case 'banquet':
      for (const x of [-68, 62]) box(rect(x, 14, 7, 18), '8a634c', 2);
      box(rect(-80, -28, 160, 52), 'b98d6a', 8);
      box(rect(-62, -14, 124, 24), 'b8647c', 4);
      for (const x of [-60, -30, 30, 60]) {
        for (const y of [-19, 14]) ellipse(v(x, y), v(10, 6), 'fff2e1');
      }
      ellipse(v(0, -3), v(17, 11), 'c99a62');
      for (const x of [-7, 2, 9]) circle(v(x, -9), 4, 'd86f7c');
      for (const x of [-42, 42]) {
        line(v(x, 2), v(x, -12), GOLD, 4);
        box(rect(x - 2, -21, 4, 10), 'fff0de', 1);
        flame(x, -21);
      }
      break;
    case 'banner':
      poly([v(-20, -26), v(20, -26), v(20, 30), v(0, 17), v(-20, 30)], paint);
      line(v(-24, -27), v(24, -27), GOLD, 5);
      emblem(v(0, -5), 11, castle.emblem, 'fff1c9', paint);
      break;
    case 'tapestry': {
      const cloth = data.color >= 0 ? paint : 'b8647c';
      line(v(-48, -28), v(48, -28), GOLD, 4);
      box(rect(-45, -26, 90, 52), cloth, 3);
      box(rect(-39, -21, 78, 42), 'f2e3c6', 2);
      ellipse(v(0, 14), v(39, 8), 'a9c49a');
      box(rect(-20, -3, 20, 20), 'cfc8c4', 1);
      poly([v(-24, -2), v(-10, -18), v(4, -2)], 'ce8fa1');
      flower(v(22, -9), 'f6d27c', 8);
      for (let x = -42; x <= 42; x += 12) line(v(x, 26), v(x, 31), GOLD, 3);
      break;
    }
    case 'portrait':
      box(rect(-23, -29, 46, 58), GOLD, 5);
      box(rect(-18, -24, 36, 48), data.color >= 0 ? paint : 'bcd3e4', 3);
      poly([v(-13, 23), v(-6, 4), v(6, 4), v(13, 23)], 'd979a4');
      circle(v(0, -5), 10, 'f6d5bb');
      for (const x of [-4, 4]) circle(v(x, -5), 1.3, '554254');
      emblem(v(0, -18), 7, 3, 'f4cd68');
      break;
    case 'torch':
      box(rect(-6, 4, 12, 16), '6f6678', 3);
      line(v(0, 24), v(0, -4), '8a634c', 6);
      ellipse(v(0, -15), v(9, 14), data.color >= 0 ? paint : 'f2a55f');
      ellipse(v(0, -11), v(5, 8), 'ffe29a');
      break;
    case 'shield':
      line(v(-25, -25), v(25, 25), 'b9bcc8', 4);
      line(v(25, -25), v(-25, 25), 'b9bcc8', 4);
      poly([v(-21, -22), v(21, -22), v(19, 6), v(0, 26), v(-19, 6)], GOLD);
      poly([v(-17, -18), v(17, -18), v(15, 4), v(0, 20), v(-15, 4)], paint);
      emblem(v(0, -4), 9, castle.emblem, 'fff1c9', paint);
      break;
    case 'stained':
      archWindow(0, -29, data.color >= 0 ? paint : 'b6a5d8');
      break;
  }
}

// Button pictures. Each choice shows itself, so none of them need words.
export function drawCastleIcon(id, look, castle) {
  const index = look?.index;
  switch (id) {
    case 'castle': {
      const stone = 'cfc3cf';
      box(rect(-18, -4, 36, 30), stone, 2);
      battlements(-18, 18, -2, stone);
      for (const x of [-30, 18]) {
        box(rect(x, -10, 12, 36), darken(stone, 0.08), 2);
        poly([v(x - 3, -9), v(x + 6, -27), v(x + 15, -9)], 'd293b0');
      }
      box(rect(-7, 8, 14, 18), '9c7258', 7);
      break;
    }
    case 'stone': {
      const stone = STONE_COLORS[index ?? castle.stone];
      box(rect(-28, -24, 56, 48), stone, 5, darken(stone, 0.25));
      bricks(rect(-26, -22, 52, 44), darken(stone, 0.12), 11);
      break;
    }
    case 'roof': {
      const roof = ROOF_COLORS[index ?? castle.roof];
      box(rect(-17, 6, 34, 22), 'e8ddd2', 2);
      poly([v(-28, 9), v(0, -29), v(28, 9)], roof);
      poly([v(0, -29), v(28, 9), v(0, 9)], darken(roof, 0.12));
      break;
    }
    case 'flag': {
      const color = DRESS_COLORS[index ?? castle.flag];
      line(v(-18, 29), v(-18, -28), '9c8a7a', 5);
      poly([v(-15, -28), v(28, -13), v(-15, 2)], color);
      break;
    }
    case 'emblem': {
      const color = DRESS_COLORS[castle.flag];
      poly([v(-25, -26), v(25, -26), v(23, 6), v(0, 29), v(-23, 6)], color);
      emblem(v(0, -5), 14, index, 'fff1c9', color);
      break;
    }
    case 'door':
      // A door is taller than the other button pictures, so shrink it to fit.
      setTransform(v(0, 0), 0, 0.6);
      door(-31.5, -44, STONE_COLORS[castle.stone], index);
      resetTransform();
      break;
  }
}
