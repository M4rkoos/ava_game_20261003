// Flat 2D shapes on top of Three.js. Shapes are added to the current batch in
// painter's order and drawn together as one mesh with an orthographic camera.
import * as THREE from '../vendor/three/three.module.js';
import { DRESS_COLORS } from './data.js';
import { v } from './geometry.js';

const TAU = Math.PI * 2;
export const FONT = '600 16px "Open Sans"';
const fontAt = (size) => `600 ${size}px "Open Sans", "Segoe UI", system-ui, sans-serif`;

// Artwork colors are already display colors, so pass them through untouched.
THREE.ColorManagement.enabled = false;

/* ---------- Text atlas: words are painted once, then drawn as textured quads ---------- */

const ATLAS_SIZE = 2048;
const TEXT_SCALE = 3;
const atlasCanvas = document.createElement('canvas');
atlasCanvas.width = atlasCanvas.height = ATLAS_SIZE;
const atlasContext = atlasCanvas.getContext('2d');
const atlas = new THREE.CanvasTexture(atlasCanvas);
atlas.flipY = false;
atlas.minFilter = THREE.LinearMipmapLinearFilter;
let words = new Map();
let pen = { x: 0, y: 0, row: 0 };
let atlasVersion = 0;

function resetAtlas() {
  atlasContext.clearRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);
  // A solid corner lets plain shapes share the text material.
  atlasContext.fillStyle = '#fff';
  atlasContext.fillRect(0, 0, 8, 8);
  words = new Map();
  pen = { x: 0, y: 12, row: 0 };
  atlasVersion += 1;
  atlas.needsUpdate = true;
}
resetAtlas();

// Cached geometry must be rebuilt when this changes.
export const textVersion = () => atlasVersion;

export function textWidth(value, size) {
  atlasContext.font = fontAt(size);
  return atlasContext.measureText(value).width;
}

function word(value, size) {
  const key = `${size}|${value}`;
  if (words.has(key)) return words.get(key);
  const w = Math.min(ATLAS_SIZE, Math.ceil((textWidth(value, size) + 4) * TEXT_SCALE));
  const h = Math.ceil(size * 1.6 * TEXT_SCALE);
  if (pen.x + w > ATLAS_SIZE) {
    pen.x = 0;
    pen.y += pen.row + 2;
    pen.row = 0;
  }
  if (pen.y + h > ATLAS_SIZE) resetAtlas();
  const entry = { x: pen.x, y: pen.y, w, h, baseline: size * 1.15 };
  atlasContext.font = fontAt(size * TEXT_SCALE);
  atlasContext.fillStyle = '#fff';
  atlasContext.fillText(value, entry.x + 2 * TEXT_SCALE, entry.y + entry.baseline * TEXT_SCALE);
  pen.x += w + 2;
  pen.row = Math.max(pen.row, h);
  words.set(key, entry);
  atlas.needsUpdate = true;
  return entry;
}

/* ---------- Batches ---------- */

// One pass keeps painter's order; two-pass transparency would lift some shapes above others.
const material = new THREE.MeshBasicMaterial({
  map: atlas, vertexColors: true, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
});
// The atlas only supplies coverage; its transparent pixels must not darken letter edges.
material.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.a *= texture2D(map, vMapUv).a;');
};

export class Batch {
  constructor() {
    this.count = 0;
    this.geometry = new THREE.BufferGeometry();
    this.mesh = new THREE.Mesh(this.geometry, material);
    this.mesh.frustumCulled = false;
    this.allocate(6000);
  }

  allocate(capacity) {
    const { positions, colors, uvs } = this;
    this.capacity = capacity;
    this.positions = new Float32Array(capacity * 3);
    this.colors = new Uint8Array(capacity * 4);
    this.uvs = new Float32Array(capacity * 2);
    if (positions) {
      this.positions.set(positions);
      this.colors.set(colors);
      this.uvs.set(uvs);
      this.geometry.dispose();
    }
    const attribute = (array, size, normalized = false) => new THREE.BufferAttribute(array, size, normalized).setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute('position', attribute(this.positions, 3));
    this.geometry.setAttribute('color', attribute(this.colors, 4, true));
    this.geometry.setAttribute('uv', attribute(this.uvs, 2));
  }

  vertex(x, y, rgba, u, w) {
    if (this.count === this.capacity) this.allocate(this.capacity * 2);
    const i = this.count++;
    this.positions[i * 3] = transform.a * x - transform.b * y + transform.x;
    this.positions[i * 3 + 1] = transform.b * x + transform.a * y + transform.y;
    this.colors.set(rgba, i * 4);
    this.uvs[i * 2] = u;
    this.uvs[i * 2 + 1] = w;
  }

  // Draw into this batch, then hand the finished triangles to Three.js.
  record(draw) {
    const previous = batch;
    batch = this;
    this.count = 0;
    resetTransform();
    try {
      draw();
    } finally {
      batch = previous;
    }
    for (const attribute of Object.values(this.geometry.attributes)) {
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0, this.count * attribute.itemSize);
      attribute.needsUpdate = true;
    }
    this.geometry.setDrawRange(0, this.count);
  }
}

let batch = null;
let transform = { a: 1, b: 0, x: 0, y: 0 };

export function setTransform(position, rotation = 0, scale = 1) {
  transform = { a: Math.cos(rotation) * scale, b: Math.sin(rotation) * scale, x: position.x, y: position.y };
}

export function resetTransform() {
  transform = { a: 1, b: 0, x: 0, y: 0 };
}

/* ---------- Colors: 'rrggbb' or 'rrggbbaa', with an optional # ---------- */

export let itemTint = -1;
let alpha = 1;
const parsed = new Map();
const inks = new Map();

export function setTint(value) {
  itemTint = value;
}

export function setAlpha(value) {
  alpha = value;
}

function parse(hex) {
  let channels = parsed.get(hex);
  if (!channels) {
    const digits = hex.replace('#', '');
    channels = [0, 2, 4, 6].map((i) => (i < digits.length ? parseInt(digits.slice(i, i + 2), 16) / 255 : 1));
    parsed.set(hex, channels);
  }
  return channels;
}

const toHex = (channels) => channels.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('');
const shades = new Map();

function shade(hex, amount, change) {
  const key = `${hex}|${amount}|${change.name}`;
  if (!shades.has(key)) {
    const [r, g, b, a] = parse(hex);
    shades.set(key, toHex([change(r, amount), change(g, amount), change(b, amount), a]));
  }
  return shades.get(key);
}

const towardWhite = (c, amount) => c + (1 - c) * amount;
const towardBlack = (c, amount) => c * (1 - amount);
export const lighten = (hex, amount) => shade(hex, amount, towardWhite);
export const darken = (hex, amount) => shade(hex, amount, towardBlack);

function hue(r, g, b) {
  const high = Math.max(r, g, b);
  const range = high - Math.min(r, g, b);
  if (!range) return 0;
  const sector = high === r ? (g - b) / range : high === g ? 2 + (b - r) / range : 4 + (r - g) / range;
  return ((sector / 6) + 1) % 1;
}

function saturation(r, g, b) {
  const high = Math.max(r, g, b);
  return high ? (high - Math.min(r, g, b)) / high : 0;
}

function fromHsv(h, s, value) {
  return [5, 3, 1].map((n) => {
    const k = (n + h * 6) % 6;
    return value - value * s * Math.max(0, Math.min(k, 4 - k, 1));
  });
}

// Recolor fabric and paint, but leave wood, metal, and cream trim alone.
function ink(hex) {
  const key = `${hex}|${itemTint}|${alpha}`;
  let rgba = inks.get(key);
  if (!rgba) {
    let [r, g, b, a] = parse(hex);
    const s = saturation(r, g, b);
    if (itemTint >= 0 && a > 0.9 && s > 0.12 && (b > g * 1.05 || g > r * 1.08 || (r > g * 1.25 && b > g * 0.8))) {
      const tint = parse(DRESS_COLORS[itemTint]);
      [r, g, b] = fromHsv(hue(...tint), (s + saturation(...tint)) / 2, Math.max(r, g, b));
    }
    rgba = [r, g, b, a * alpha].map((c) => Math.round(c * 255));
    inks.set(key, rgba);
  }
  return rgba;
}

/* ---------- Shapes ---------- */

const SOLID = 4 / ATLAS_SIZE;

function triangle(ax, ay, bx, by, cx, cy, rgba) {
  batch.vertex(ax, ay, rgba, SOLID, SOLID);
  batch.vertex(bx, by, rgba, SOLID, SOLID);
  batch.vertex(cx, cy, rgba, SOLID, SOLID);
}

function quad(a, b, c, d, rgba) {
  triangle(a.x, a.y, b.x, b.y, c.x, c.y, rgba);
  triangle(a.x, a.y, c.x, c.y, d.x, d.y, rgba);
}

const smoothness = (radius) => Math.min(64, Math.ceil(10 + radius * 0.9));

export function ellipse(pos, size, hex) {
  const rgba = ink(hex);
  const steps = smoothness(Math.max(size.x, size.y));
  for (let i = 1; i < steps - 1; i++) {
    const one = (TAU * i) / steps;
    const two = (TAU * (i + 1)) / steps;
    triangle(pos.x + size.x, pos.y, pos.x + Math.cos(one) * size.x, pos.y + Math.sin(one) * size.y, pos.x + Math.cos(two) * size.x, pos.y + Math.sin(two) * size.y, rgba);
  }
}

export function circle(pos, radius, hex) {
  ellipse(pos, v(radius, radius), hex);
}

export function line(a, b, hex, width = 2) {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  if (!length) return;
  const x = ((a.y - b.y) / length) * width * 0.5;
  const y = ((b.x - a.x) / length) * width * 0.5;
  quad(v(a.x + x, a.y + y), v(b.x + x, b.y + y), v(b.x - x, b.y - y), v(a.x - x, a.y - y), ink(hex));
}

export function arc(center, radius, start, end, hex, width) {
  const rgba = ink(hex);
  const steps = Math.max(6, Math.ceil((smoothness(radius) * Math.abs(end - start)) / TAU));
  const at = (i, r) => {
    const angle = start + ((end - start) * i) / steps;
    return v(center.x + Math.cos(angle) * r, center.y + Math.sin(angle) * r);
  };
  const inner = radius - width / 2;
  const outer = radius + width / 2;
  for (let i = 0; i < steps; i++) quad(at(i, outer), at(i + 1, outer), at(i + 1, inner), at(i, inner), rgba);
}

export function poly(points, hex) {
  const rgba = ink(hex);
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(points.map(({ x, y }) => new THREE.Vector2(x, y)), [])) {
    triangle(points[a].x, points[a].y, points[b].x, points[b].y, points[c].x, points[c].y, rgba);
  }
}

export function fillRect(r, hex) {
  quad(v(r.x, r.y), v(r.x + r.w, r.y), v(r.x + r.w, r.y + r.h), v(r.x, r.y + r.h), ink(hex));
}

export function strokeRect(r, hex, width) {
  const half = width / 2;
  const right = r.x + r.w;
  const bottom = r.y + r.h;
  line(v(r.x - half, r.y), v(right + half, r.y), hex, width);
  line(v(r.x - half, bottom), v(right + half, bottom), hex, width);
  line(v(r.x, r.y + half), v(r.x, bottom - half), hex, width);
  line(v(right, r.y + half), v(right, bottom - half), hex, width);
}

function roundedOutline(r, radius) {
  const round = Math.max(0, Math.min(radius, r.w / 2, r.h / 2));
  const steps = round ? Math.max(3, Math.ceil(smoothness(round) / 4)) : 0;
  const points = [];
  const corners = [[r.x + r.w - round, r.y + round], [r.x + r.w - round, r.y + r.h - round], [r.x + round, r.y + r.h - round], [r.x + round, r.y + round]];
  corners.forEach(([x, y], corner) => {
    for (let i = 0; i <= steps; i++) {
      const angle = (corner - 1 + (steps ? i / steps : 0)) * Math.PI * 0.5;
      points.push(v(x + Math.cos(angle) * round, y + Math.sin(angle) * round));
    }
  });
  return points;
}

function fan(points, rgba) {
  for (let i = 1; i < points.length - 1; i++) {
    triangle(points[0].x, points[0].y, points[i].x, points[i].y, points[i + 1].x, points[i + 1].y, rgba);
  }
}

export function box(r, fill, radius = 8, edge = '') {
  if (edge) {
    fan(roundedOutline(r, radius), ink(edge));
    r = { x: r.x + 2, y: r.y + 2, w: r.w - 4, h: r.h - 4 };
    radius -= 2;
  }
  fan(roundedOutline(r, radius), ink(fill));
}

export function flower(pos, hex, size = 5) {
  for (let i = 0; i < 5; i++) {
    const angle = (TAU * i) / 5 - Math.PI * 0.5;
    circle(v(pos.x + Math.cos(angle) * size * 0.65, pos.y + Math.sin(angle) * size * 0.65), size * 0.55, hex);
  }
  circle(pos, size * 0.35, 'f5cf75');
}

export function text(pos, value, size, hex) {
  if (!value) return;
  const { x, y, w, h, baseline } = word(value, size);
  const rgba = ink(hex);
  const left = pos.x - 2;
  const top = pos.y - baseline;
  const corners = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]];
  for (const [i, j] of corners) {
    batch.vertex(left + (i * w) / TEXT_SCALE, top + (j * h) / TEXT_SCALE, rgba, (x + i * w) / ATLAS_SIZE, (y + j * h) / ATLAS_SIZE);
  }
}

/* ---------- Renderers ---------- */

export function createRenderer(canvas, transparent = false) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: transparent });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0xf5f0e8, transparent ? 0 : 1);
  return renderer;
}

export function createView(...batches) {
  const scene = new THREE.Scene();
  batches.forEach((entry, index) => {
    entry.mesh.renderOrder = index;
    scene.add(entry.mesh);
  });
  return scene;
}

// Stage coordinates run right and down, so the camera's top edge is the smaller y.
export function createCamera() {
  const camera = new THREE.OrthographicCamera(0, 1, 0, 1, -1, 1);
  camera.frame = (x, y, w, h) => {
    Object.assign(camera, { left: x, right: x + w, top: y, bottom: y + h });
    camera.updateProjectionMatrix();
  };
  return camera;
}
