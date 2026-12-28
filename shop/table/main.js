import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { DIM, createTable, measure, resolve } from './table.js';

const canvas = document.getElementById('view');
const specEl = document.getElementById('spec');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
renderer.setClearColor(0xffffff, 1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping || THREE.NoToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffffff);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
pmrem.dispose();

const FIELDS = [
  ['workY', 'Height', 0.25, 'Work surface, floor to the top'],
  ['topW', 'Width', 0.25, 'Top width'],
  ['topD', 'Depth', 0.25, 'Top depth'],
  ['topT', 'Top thickness', 0.125, 'Top thickness'],
  ['frameW', 'Frame width', 0.25, 'Outside width of the legs'],
  ['backOverhang', 'Back overhang', 0.25, 'Top hanging past the back of the legs'],
  ['footEnd', 'Feet front', 0.25, 'Where the runners stop, inches from center toward the lip'],
  ['lipRise', 'Lip height', 0.125, 'How far the stop rises above the top'],
  ['lipD', 'Lip depth', 0.125, 'How thick the stop is'],
  ['casterH', 'Caster height', 0.125, 'Floor to the underside of the runners'],
  ['thick', 'Lumber thickness', 0.125, 'Small face of the 2x3'],
  ['wide', 'Lumber face', 0.125, 'Wide face of the 2x3'],
  ['laptopLb', 'Laptop', 0.5, 'Weight used for the stance check'],
];

let current = loadDims();
let table = createTable(THREE, current);
scene.add(table);

// PlaneGeometry faces +Z. -90° about X turns that normal to +Y (floor, seen from above).
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(240, 240),
  new THREE.ShadowMaterial({ opacity: 0.16 }),
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.01;
floor.receiveShadow = true;
scene.add(floor);

scene.add(new THREE.HemisphereLight(0xffffff, 0xf0ebe4, 0.72));

const key = new THREE.DirectionalLight(0xfff8f0, 2.35);
key.position.set(28, 46, 24);
key.castShadow = true;
key.shadow.mapSize.set(4096, 4096);
key.shadow.bias = -0.00015;
key.shadow.normalBias = 0.025;
key.shadow.radius = 12;
const shadowCam = key.shadow.camera;
shadowCam.left = -28;
shadowCam.right = 28;
shadowCam.top = 28;
shadowCam.bottom = -28;
shadowCam.near = 1;
shadowCam.far = 110;
key.target.position.set(0, 10, -2);
scene.add(key, key.target);

const fill = new THREE.DirectionalLight(0xf7f4ef, 0.55);
fill.position.set(-22, 16, 10);
scene.add(fill);

const cavity = new THREE.DirectionalLight(0xffffff, 0.42);
cavity.position.set(0, 6, 36);
scene.add(cavity);

const camera = new THREE.OrthographicCamera(-20, 20, 20, -20, -250, 400);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.zoomSpeed = 0.9;

const VIEWS = {
  iso: new THREE.Vector3(1, 1, 1),
  front: new THREE.Vector3(0.12, 0.46, 1),
  side: new THREE.Vector3(1, 0.4, 0.28),
};

let viewHalfH = 20;

function frame(dir) {
  const box = new THREE.Box3().setFromObject(table);
  const target = box.getCenter(new THREE.Vector3());
  camera.zoom = 1;
  camera.position.copy(target).addScaledVector(dir.clone().normalize(), 90);
  camera.up.set(0, 1, 0);
  camera.lookAt(target);
  camera.updateMatrixWorld(true);

  const min = box.min;
  const max = box.max;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const corner = new THREE.Vector3();
  for (const x of [min.x, max.x]) {
    for (const y of [min.y, max.y]) {
      for (const z of [min.z, max.z]) {
        corner.set(x, y, z);
        camera.worldToLocal(corner);
        minX = Math.min(minX, corner.x);
        maxX = Math.max(maxX, corner.x);
        minY = Math.min(minY, corner.y);
        maxY = Math.max(maxY, corner.y);
      }
    }
  }

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const xAxis = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  const yAxis = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  camera.position.addScaledVector(xAxis, cx).addScaledVector(yAxis, cy);
  target.addScaledVector(xAxis, cx).addScaledVector(yAxis, cy);
  controls.target.copy(target);

  const pad = 1.2;
  const spanX = (maxX - minX) * pad;
  const spanY = (maxY - minY) * pad;
  const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1);
  viewHalfH = Math.max(spanY / 2, spanX / 2 / aspect);
  applyFrustum();
  controls.update();
}

function applyFrustum() {
  const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1);
  const halfW = viewHalfH * aspect;
  camera.left = -halfW;
  camera.right = halfW;
  camera.top = viewHalfH;
  camera.bottom = -viewHalfH;
  camera.updateProjectionMatrix();
}

function fitShadow() {
  const box = new THREE.Box3().setFromObject(table);
  const size = box.getSize(new THREE.Vector3());
  const pad = Math.max(size.x, size.y, size.z) * 0.85 + 8;
  shadowCam.left = -pad;
  shadowCam.right = pad;
  shadowCam.top = pad;
  shadowCam.bottom = -pad;
  shadowCam.updateProjectionMatrix();
}

function disposeTable(obj) {
  obj.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    const list = child.material ? [].concat(child.material) : [];
    for (const material of list) {
      if (material.userData?.keep) continue;
      if (material.map) material.map.dispose();
      material.dispose();
    }
  });
}

function loadDims() {
  try {
    const saved = JSON.parse(localStorage.getItem('c-table-dims') || 'null');
    if (saved && typeof saved === 'object') return resolve(saved);
  } catch {
    // Ignore a bad saved design and use the built-in inches.
  }
  return resolve(DIM);
}

function readInputs() {
  const raw = { ...current };
  for (const [key] of FIELDS) {
    const value = Number(document.getElementById(`dim-${key}`).value);
    if (Number.isFinite(value)) raw[key] = value;
  }
  return raw;
}

function writeInputs(dims) {
  for (const [key] of FIELDS) {
    const input = document.getElementById(`dim-${key}`);
    if (document.activeElement !== input) input.value = String(dims[key]);
  }
}

function updateReadout(result) {
  const n = (v) => Number(v).toFixed(2);
  const d = result.dims;
  const rows = [
    ['Front overhang', `${n(d.frontOverhang)} in`],
    ['Back overhang', `${n(d.backOverhang)} in`],
    ['Side overhang', `${n(d.sideOverhang)} in`],
    ['Clear opening', `${n(d.clearOpening)} in`],
    ['Base height', `${n(d.baseHeight)} in`],
    ['Stance', d.stance],
  ];
  document.getElementById('readout').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  const state = document.getElementById('state');
  if (result.ok) {
    state.className = 'ok';
    state.textContent = 'Mesh matches these inches.';
  } else {
    state.className = 'bad';
    state.textContent = result.errors.join(' ');
  }
}

function rebuild(dims) {
  current = resolve(dims);
  scene.remove(table);
  disposeTable(table);
  table = createTable(THREE, current);
  scene.add(table);
  fitShadow();
  updateReadout(measure(THREE, table, current));
  try {
    localStorage.setItem('c-table-dims', JSON.stringify(current));
  } catch {
    // Private mode can refuse storage. The table still updates.
  }
}

function buildPanel() {
  const fields = FIELDS.map(([key, label, step, title]) => `
    <label title="${title}">${label}
      <input id="dim-${key}" type="number" step="${step}" value="${current[key]}">
    </label>`).join('');
  specEl.innerHTML = `
    <p class="kicker">Light oak · pine</p>
    <h1>C-table</h1>
    <div id="fields">${fields}</div>
    <dl id="readout"></dl>
    <p id="state"></p>
    <button id="reset" type="button">Reset inches</button>
    <p class="hint">Type inches · drag orbit · scroll zoom · 1 iso · 2 front · 3 side · R frames the view</p>
  `;
  for (const input of specEl.querySelectorAll('input')) {
    input.addEventListener('input', () => rebuild(readInputs()));
    input.addEventListener('change', () => {
      rebuild(readInputs());
      writeInputs(current);
    });
  }
  document.getElementById('reset').addEventListener('click', () => {
    localStorage.removeItem('c-table-dims');
    current = resolve(DIM);
    writeInputs(current);
    rebuild(current);
    frame(VIEWS.iso);
  });
  updateReadout(measure(THREE, table, current));
}

buildPanel();
fitShadow();
frame(VIEWS.iso);

window.addEventListener('resize', () => {
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  applyFrustum();
});

window.addEventListener('keydown', (event) => {
  const typing = event.target.matches('input, textarea');
  if (typing) return;
  if (event.key === '1') frame(VIEWS.iso);
  if (event.key === '2') frame(VIEWS.front);
  if (event.key === '3') frame(VIEWS.side);
  if (event.key === 'r' || event.key === 'R') frame(VIEWS.iso);
});

window.__measure = () => measure(THREE, table);
window.__dims = () => current;
window.__frame = (name) => frame(VIEWS[name] || VIEWS.iso);
window.__ready = false;

function tick() {
  requestAnimationFrame(tick);
  controls.update();
  renderer.render(scene, camera);
  window.__ready = true;
}
tick();
