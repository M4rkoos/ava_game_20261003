// Finds what the pointer is over and draws the placement preview.
import * as THREE from 'three';
import { ITEMS, HANGINGS } from './catalog.js';
import { snap, makeItem, itemRect, WALL_LENGTH } from './rules.js';
import { toWorld, toPixels, toWorldRect } from './models/world.js';
import { buildItem } from './models/furniture.js';
import { buildHanging } from './models/castle.js';

const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
// origin is where a wall's first cell starts; along is the direction cells count.
const WALLS = {
  back: { normal: new THREE.Vector3(0, 0, 1), origin: new THREE.Vector3(-12, 0, -7), along: new THREE.Vector3(1, 0, 0), turn: 0 },
  left: { normal: new THREE.Vector3(1, 0, 0), origin: new THREE.Vector3(-12, 0, -7), along: new THREE.Vector3(0, 0, 1), turn: Math.PI / 2 },
  right: { normal: new THREE.Vector3(-1, 0, 0), origin: new THREE.Vector3(12, 0, -7), along: new THREE.Vector3(0, 0, 1), turn: -Math.PI / 2 },
};
const WALL_HEIGHT = 4.7;
const good = new THREE.MeshBasicMaterial({ color: '#6fbf78', transparent: true, opacity: 0.55, depthWrite: false });
const bad = new THREE.MeshBasicMaterial({ color: '#dd5f7c', transparent: true, opacity: 0.55, depthWrite: false });
const plate = new THREE.BoxGeometry(1, 1, 1);

export function itemObject(data) {
  const object = buildItem(data.id, data.color);
  const pos = toWorld(data);
  object.position.set(pos.x, 0, pos.z);
  object.rotation.y = (-data.turn * Math.PI) / 2;
  return object;
}

export function hangingObject(data, style) {
  const object = buildHanging(data.id, data.color, style);
  const wall = WALLS[data.wall];
  object.position.copy(wall.origin).addScaledVector(wall.along, data.u + HANGINGS[data.id].width / 2);
  object.rotation.y = wall.turn;
  return object;
}

// The nearest wall the ray hits from inside the hall.
function wallHit(ray) {
  let best = null;
  const point = new THREE.Vector3();
  for (const [name, wall] of Object.entries(WALLS)) {
    if (ray.direction.dot(wall.normal) >= 0) continue;
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(wall.normal, wall.origin);
    if (!ray.intersectPlane(plane, point)) continue;
    const u = point.clone().sub(wall.origin).dot(wall.along);
    if (u < 0 || u > WALL_LENGTH[name] || point.y < 0 || point.y > WALL_HEIGHT) continue;
    const distance = ray.origin.distanceTo(point);
    if (!best || distance < best.distance) best = { wall: name, u, distance };
  }
  return best;
}

// The decoration that would be placed where the pointer is, or null.
export function aimAt(ray, selected, turn, color) {
  if (selected.kind === 'wall') {
    const hit = wallHit(ray);
    if (!hit) return null;
    const width = HANGINGS[selected.id].width;
    const u = Math.min(Math.max(Math.round(hit.u - width / 2), 0), WALL_LENGTH[hit.wall] - width);
    return { id: selected.id, wall: hit.wall, u, color };
  }
  const point = ray.intersectPlane(floorPlane, new THREE.Vector3());
  if (!point) return null;
  const pos = toPixels(point);
  if (pos.x < 96 || pos.x >= 864 || pos.y < 216 || pos.y >= 664 || !ITEMS[selected.id]) return null;
  const cell = snap(pos);
  return makeItem(selected.id, cell.x, cell.y, turn, color);
}

export function previewObject(kind, data, valid, style) {
  const group = new THREE.Group();
  const model = kind === 'wall' ? hangingObject(data, style) : itemObject(data);
  group.add(model);
  const marker = new THREE.Mesh(plate, valid ? good : bad);
  if (kind === 'wall') {
    marker.scale.set(HANGINGS[data.id].width - 0.05, 3, 0.04);
    marker.position.copy(model.position).addScaledVector(WALLS[data.wall].normal, 0.03);
    marker.position.y = 2.4;
    marker.rotation.y = model.rotation.y;
  } else {
    const area = toWorldRect(itemRect(data));
    marker.scale.set(area.x1 - area.x0, 0.04, area.z1 - area.z0);
    marker.position.set((area.x0 + area.x1) / 2, 0.08, (area.z0 + area.z1) / 2);
  }
  group.add(marker);
  return group;
}

// The index of the decoration under the pointer, tested against the real meshes.
export function pick(raycaster, groups) {
  for (const hit of raycaster.intersectObjects(groups.filter((g) => g.visible), true)) {
    let node = hit.object;
    while (node && node.userData.index === undefined) node = node.parent;
    if (node) return node.userData;
  }
  return null;
}
