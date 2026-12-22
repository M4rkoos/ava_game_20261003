// Primitive helpers. Geometries and materials are cached and shared by every model.
import * as THREE from 'three';

const geometries = new Map();
const materials = new Map();
const glowing = new Set();
let night = false;

function cached(key, create) {
  if (!geometries.has(key)) geometries.set(key, create());
  return geometries.get(key);
}

function tinted(hex, tint) {
  const color = new THREE.Color(hex);
  const base = color.getHSL({}, THREE.SRGBColorSpace);
  const paint = new THREE.Color(tint).getHSL({}, THREE.SRGBColorSpace);
  return `#${color.setHSL(paint.h, (base.s + paint.s) / 2, base.l, THREE.SRGBColorSpace).getHexString()}`;
}

export function material(hex, { glow = false, side = THREE.FrontSide } = {}) {
  const key = `${hex}|${glow}|${side}`;
  if (!materials.has(key)) {
    const result = new THREE.MeshLambertMaterial({ color: hex, side });
    if (glow) {
      result.emissive.set(hex);
      result.emissiveIntensity = night ? 1 : 0.35;
      glowing.add(result);
    }
    materials.set(key, result);
  }
  return materials.get(key);
}

export function setGlow(value) {
  night = value;
  for (const item of glowing) item.emissiveIntensity = night ? 1 : 0.35;
}

// Adds meshes to a group. Options: t = takes paint, glow, rx/ry/rz rotation.
// Boxes, cylinders and cones are positioned by their base: [x, y, z].
export class Builder {
  constructor(tint = null) {
    this.group = new THREE.Group();
    this.tint = tint;
  }

  mesh(geometry, color, [x, y, z], options = {}) {
    const hex = options.t && this.tint ? tinted(color, this.tint) : color;
    const mesh = new THREE.Mesh(geometry, material(hex, options));
    mesh.position.set(x, y, z);
    mesh.rotation.set(options.rx ?? 0, options.ry ?? 0, options.rz ?? 0);
    mesh.castShadow = !options.glow;
    mesh.receiveShadow = true;
    this.group.add(mesh);
    return mesh;
  }

  box(w, h, d, color, [x, y, z], options) {
    const geometry = cached(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
    return this.mesh(geometry, color, [x, y + h / 2, z], options);
  }

  cyl(top, bottom, h, color, [x, y, z], options = {}) {
    const sides = options.sides ?? 16;
    const geometry = cached(`c${top},${bottom},${h},${sides}`, () => new THREE.CylinderGeometry(top, bottom, h, sides));
    return this.mesh(geometry, color, [x, y + h / 2, z], options);
  }

  cone(radius, h, color, position, options) {
    return this.cyl(0, radius, h, color, position, options);
  }

  // Positioned by its center. scale stretches it into an ellipsoid.
  ball(radius, color, position, options = {}) {
    const geometry = cached(`s${radius}`, () => new THREE.SphereGeometry(radius, 14, 10));
    const mesh = this.mesh(geometry, color, position, options);
    if (options.scale) mesh.scale.set(...options.scale);
    return mesh;
  }

  ring(radius, tube, color, position, options = {}) {
    const arc = options.arc ?? Math.PI * 2;
    const geometry = cached(`t${radius},${tube},${arc}`, () => new THREE.TorusGeometry(radius, tube, 8, 28, arc));
    return this.mesh(geometry, color, position, options);
  }

  // A flat shape with some thickness, standing in the XY plane, centered at position.
  flat(name, size, depth, color, position, options) {
    const geometry = cached(`f${name},${size},${depth}`, () => {
      const result = new THREE.ExtrudeGeometry(OUTLINES[name](size), { depth, bevelEnabled: false });
      result.translate(0, 0, -depth / 2);
      return result;
    });
    return this.mesh(geometry, color, position, options);
  }

  add(object) {
    this.group.add(object);
    return object;
  }
}

function polygon(points) {
  return new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
}

const OUTLINES = {
  heart(s) {
    const shape = new THREE.Shape();
    shape.moveTo(0, -s);
    shape.bezierCurveTo(-s * 1.7, 0, -s * 0.8, s * 1.3, 0, s * 0.45);
    shape.bezierCurveTo(s * 0.8, s * 1.3, s * 1.7, 0, 0, -s);
    return shape;
  },
  star(s) {
    return polygon(Array.from({ length: 10 }, (_, i) => {
      const angle = Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? s * 0.45 : s;
      return [Math.cos(angle) * r, Math.sin(angle) * r];
    }));
  },
  flower(s) {
    return polygon(Array.from({ length: 40 }, (_, i) => {
      const angle = (i * Math.PI) / 20;
      const r = s * (0.7 + 0.3 * Math.abs(Math.sin(angle * 2.5)));
      return [Math.cos(angle) * r, Math.sin(angle) * r];
    }));
  },
  crown: (s) => polygon([[-s, -s * 0.7], [s, -s * 0.7], [s, s * 0.7], [s * 0.45, 0], [0, s], [-s * 0.45, 0], [-s, s * 0.7]]),
  moon(s) {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, s, Math.PI * 0.3, Math.PI * 1.7, false);
    shape.quadraticCurveTo(-s * 0.55, 0, Math.cos(Math.PI * 0.3) * s, Math.sin(Math.PI * 0.3) * s);
    return shape;
  },
  // A doorway: flat bottom, round top. size is half the width.
  arch(s) {
    const shape = new THREE.Shape();
    shape.moveTo(-s, -s * 1.4);
    shape.lineTo(s, -s * 1.4);
    shape.lineTo(s, s * 0.6);
    shape.absarc(0, s * 0.6, s, 0, Math.PI, false);
    shape.lineTo(-s, -s * 1.4);
    return shape;
  },
  pennant: (s) => polygon([[0, s * 0.5], [s * 1.6, 0], [0, -s * 0.5]]),
  banner: (s) => polygon([[-s, s * 1.8], [s, s * 1.8], [s, -s * 1.8], [0, -s * 1.1], [-s, -s * 1.8]]),
  shield(s) {
    const shape = new THREE.Shape();
    shape.moveTo(-s, s);
    shape.lineTo(s, s);
    shape.quadraticCurveTo(s, -s * 0.7, 0, -s * 1.3);
    shape.quadraticCurveTo(-s, -s * 0.7, -s, s);
    return shape;
  },
};

export const EMBLEM_SHAPES = ['heart', 'star', 'flower', 'crown', 'moon'];
