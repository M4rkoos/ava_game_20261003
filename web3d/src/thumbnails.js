// Renders a model once and returns an image for a picture button.
import * as THREE from 'three';

const SIZE = 144;
const cache = new Map();
let renderer;
let scene;
let camera;

function setup() {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(SIZE, SIZE, false);
  scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9a8b8', 2.1));
  const sun = new THREE.DirectionalLight('#fff4e0', 1.2);
  sun.position.set(3, 6, 5);
  scene.add(sun);
  camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
}

// view is the direction the camera looks from.
export function thumbnail(key, build, view = [0.7, 0.85, 1]) {
  if (cache.has(key)) return cache.get(key);
  if (!renderer) setup();
  const model = build();
  scene.add(model);
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  camera.position.copy(center).addScaledVector(new THREE.Vector3(...view).normalize(), 50);
  camera.lookAt(center);
  camera.updateMatrixWorld();
  // Frame the box as the camera sees it.
  let half = 0.1;
  for (const x of [box.min.x, box.max.x]) {
    for (const y of [box.min.y, box.max.y]) {
      for (const z of [box.min.z, box.max.z]) {
        const corner = new THREE.Vector3(x, y, z).applyMatrix4(camera.matrixWorldInverse);
        half = Math.max(half, Math.abs(corner.x), Math.abs(corner.y));
      }
    }
  }
  camera.left = camera.bottom = -half * 1.04;
  camera.right = camera.top = half * 1.04;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  scene.remove(model);
  const url = renderer.domElement.toDataURL();
  cache.set(key, url);
  return url;
}
