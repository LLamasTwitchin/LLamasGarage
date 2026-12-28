// Units are inches. Y is up. The floor origin is under the center of the top.
// The open side of the C, and the laptop lip, face +Z. Right is +X.
// A dressed 2x3 is 1.50 x 2.50, not the nominal 2 x 3.
// The work surface is exactly 24.00. The lip stands 1.00 above that.

export const DIM = {
  topW: 31,
  topD: 19,
  topT: 0.75,
  workY: 24,
  thick: 1.5,
  wide: 2.5,
  frameW: 28,
  backOverhang: 4,
  // Runners reach forward of the legs so the four wheels box in the weight.
  footEnd: 7,
  casterH: 1.75,
  lipRise: 1,
  lipD: 0.875,
  // Hidden sink so the lip bottom does not z-fight the tabletop.
  lipSink: 0.03125,
  // Legs sit a hair inside the beam faces so the joint reads and does not flicker.
  legReveal: 0.03125,
  legBite: 0.03125,
};

const EPS = 0.02;

// Keeps a design buildable: positive lumber, a real leg, feet ahead of the spine.
export function resolve(partial = {}) {
  const d = {
    ...DIM,
    ...partial,
    lipSink: DIM.lipSink,
    legReveal: DIM.legReveal,
    legBite: DIM.legBite,
  };
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number(v)));
  d.topW = clamp(d.topW, 16, 60);
  d.topD = clamp(d.topD, 12, 36);
  d.topT = clamp(d.topT, 0.5, 1.5);
  d.thick = clamp(d.thick, 0.75, 2);
  d.wide = clamp(d.wide, 1.5, 4);
  if (d.thick > d.wide) d.thick = d.wide;
  d.casterH = clamp(d.casterH, 1.25, 3);
  d.lipRise = clamp(d.lipRise, 0, 2);
  d.lipD = clamp(d.lipD, 0.25, Math.min(2, d.topD / 4));
  d.laptopLb = clamp(d.laptopLb ?? 8, 0, 25);
  d.backOverhang = clamp(d.backOverhang, 0.75, d.topD * 0.45);
  const maxBack = d.topD - d.wide - 2;
  if (d.backOverhang > maxBack) d.backOverhang = Math.max(0.75, maxBack);
  const minFrame = d.wide * 2 + 6;
  d.frameW = clamp(d.frameW, minFrame, Math.max(minFrame, d.topW));
  const minH = d.casterH + d.thick * 2 + d.topT + 6;
  d.workY = clamp(d.workY, minH, 36);
  const frameMinZ = -d.topD / 2 + d.backOverhang;
  const frameMaxZ = frameMinZ + d.wide;
  d.footEnd = clamp(d.footEnd, frameMaxZ + 3, d.topD / 2 - 0.5);
  return d;
}

export function createTable(THREE, dims = DIM) {
  const root = new THREE.Group();
  root.name = 'table';

  const mats = makeMaterials(THREE);
  const d = resolve(dims);
  root.userData.dims = d;

  const topMinZ = -d.topD / 2;
  const frameMinZ = topMinZ + d.backOverhang;
  const frameMaxZ = frameMinZ + d.wide;
  const frameZ = (frameMinZ + frameMaxZ) / 2;
  const frameMinX = -d.frameW / 2;

  const topY = d.workY - d.topT / 2;
  const topBeamY = d.workY - d.topT - d.thick / 2;
  const botBeamY = d.casterH + d.thick / 2;
  const legLow = d.casterH + d.thick - d.legBite;
  const legHigh = d.workY - d.topT - d.thick + d.legBite;
  const legY = (legLow + legHigh) / 2;
  const legH = legHigh - legLow;
  const legZ = d.wide - d.legReveal * 2;
  const legXLeft = frameMinX + d.thick / 2;
  const legXRight = -frameMinX - d.thick / 2;

  addWoodBox(THREE, root, mats, {
    name: 'tabletop',
    size: [d.topW, d.topT, d.topD],
    at: [0, topY, 0],
    grain: 'x',
    role: 'top',
  });

  const lipH = d.lipRise + d.lipSink;
  const lipY = d.workY + d.lipRise / 2 - d.lipSink / 2;
  const lipZ = topMinZ + d.topD - d.lipD / 2;
  addWoodBox(THREE, root, mats, {
    name: 'lip',
    size: [d.topW, lipH, d.lipD],
    at: [0, lipY, lipZ],
    grain: 'x',
    role: 'top',
  });

  addWoodBox(THREE, root, mats, {
    name: 'beam-top',
    size: [d.frameW, d.thick, d.wide],
    at: [0, topBeamY, frameZ],
    grain: 'x',
    role: 'frame',
  });
  const footW = d.wide;
  const footLen = d.footEnd - frameMinZ;
  const footZ = (frameMinZ + d.footEnd) / 2;
  const footX = d.frameW / 2 - footW / 2;
  addWoodBox(THREE, root, mats, {
    name: 'runner-left',
    size: [footW, d.thick, footLen],
    at: [-footX, botBeamY, footZ],
    grain: 'z',
    role: 'frame',
  });
  addWoodBox(THREE, root, mats, {
    name: 'runner-right',
    size: [footW, d.thick, footLen],
    at: [footX, botBeamY, footZ],
    grain: 'z',
    role: 'frame',
  });
  addWoodBox(THREE, root, mats, {
    name: 'stretcher',
    size: [d.frameW - footW * 2, d.thick, d.wide],
    at: [0, botBeamY, frameZ],
    grain: 'x',
    role: 'frame',
  });
  addWoodBox(THREE, root, mats, {
    name: 'leg-left',
    size: [d.thick, legH, legZ],
    at: [legXLeft, legY, frameZ],
    grain: 'y',
    role: 'frame',
  });
  addWoodBox(THREE, root, mats, {
    name: 'leg-right',
    size: [d.thick, legH, legZ],
    at: [legXRight, legY, frameZ],
    grain: 'y',
    role: 'frame',
  });

  const casters = new THREE.Group();
  casters.name = 'casters';
  root.add(casters);
  // One wheel at each corner of the runners. The plate stays on the wood;
  // the wheel is shifted a hair toward the end so it reads from the side.
  const casterInset = 0.4;
  for (const x of [-footX, footX]) {
    for (const z of [frameMinZ + casterInset, d.footEnd - casterInset]) {
      const caster = makeCaster(THREE, mats, d.casterH);
      caster.position.set(x, d.casterH, z);
      casters.add(caster);
    }
  }

  return root;
}

export function measure(THREE, root, dims) {
  const spec = resolve(dims || root.userData?.dims || DIM);
  root.updateWorldMatrix(true, true);
  const errors = [];
  const near = (actual, expected, label) => {
    if (Math.abs(actual - expected) > EPS) {
      errors.push(`${label}: ${actual.toFixed(4)} wanted ${expected.toFixed(4)}`);
    }
  };
  const part = (name) => {
    const obj = root.getObjectByName(name);
    if (!obj) {
      errors.push(`missing ${name}`);
      return null;
    }
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    return { box, size, obj };
  };

  const top = part('tabletop');
  const lip = part('lip');
  const beamTop = part('beam-top');
  const stretcher = part('stretcher');
  const runL = part('runner-left');
  const runR = part('runner-right');
  const legL = part('leg-left');
  const legR = part('leg-right');

  const contacts = [];
  root.traverse((obj) => {
    if (obj.name === 'caster-contact') {
      contacts.push(obj.getWorldPosition(new THREE.Vector3()));
    }
  });

  if (top && lip && beamTop && stretcher && runL && runR && legL && legR) {
    near(top.box.max.y, spec.workY, 'work surface');
    near(top.size.x, spec.topW, 'top width');
    near(top.size.y, spec.topT, 'top thickness');
    near(top.size.z, spec.topD, 'top depth');
    near((top.box.min.x + top.box.max.x) / 2, 0, 'top center x');
    near((top.box.min.z + top.box.max.z) / 2, 0, 'top center z');

    near(lip.box.max.y, spec.workY + spec.lipRise, 'lip top');
    near(lip.box.max.z, top.box.max.z, 'lip flush with front edge');
    near(lip.size.x, spec.topW, 'lip width');
    near(lip.size.z, spec.lipD, 'lip depth');
    if (lip.box.min.y >= top.box.max.y) errors.push('lip is not seated on the top');

    near(beamTop.size.x, spec.frameW, 'top beam length');
    near(beamTop.size.y, spec.thick, 'top beam thickness');
    near(beamTop.size.z, spec.wide, 'top beam depth');
    near(stretcher.size.y, spec.thick, 'stretcher thickness');
    near(stretcher.size.z, spec.wide, 'stretcher depth');
    near(runL.size.y, spec.thick, 'runner thickness');
    near(runL.size.x, spec.wide, 'runner width');
    near(runL.box.max.z, spec.footEnd, 'runner reach');
    near(beamTop.box.max.y, spec.workY - spec.topT, 'top beam under the top');
    near(stretcher.box.min.y, spec.casterH, 'base on the casters');

    near(legL.size.x, spec.thick, 'left leg thickness');
    near(legR.size.x, spec.thick, 'right leg thickness');
    near(legL.box.min.x, runL.box.min.x, 'left leg flush with runner');
    near(legR.box.max.x, runR.box.max.x, 'right leg flush with runner');

    const frameMaxZ = Math.max(beamTop.box.max.z, stretcher.box.max.z, legL.box.max.z, legR.box.max.z);
    const frameMinZ = Math.min(beamTop.box.min.z, stretcher.box.min.z, legL.box.min.z, legR.box.min.z);
    const frontOverhang = top.box.max.z - frameMaxZ;
    const backOverhang = frameMinZ - top.box.min.z;
    near(frontOverhang, spec.topD - spec.wide - spec.backOverhang, 'front overhang');
    near(backOverhang, spec.backOverhang, 'back overhang');
    const sideL = runL.box.min.x - top.box.min.x;
    const sideR = top.box.max.x - runR.box.max.x;
    near(sideL, (spec.topW - spec.frameW) / 2, 'left side overhang');
    near(sideR, sideL, 'side overhang symmetry');

    const clearOpening = beamTop.box.min.y - stretcher.box.max.y;
    near(clearOpening, spec.workY - spec.topT - spec.thick - (spec.casterH + spec.thick), 'clear opening');

    if (contacts.length !== 4) errors.push(`caster count ${contacts.length}`);
    const onRunner = (c) => [runL, runR].some((run) => (
      c.x > run.box.min.x && c.x < run.box.max.x
      && c.z > run.box.min.z && c.z < run.box.max.z
    ));
    for (const [i, c] of contacts.entries()) {
      near(c.y, 0, `caster ${i} floor`);
      if (!onRunner(c)) errors.push(`caster ${i} is off the runners`);
    }

    const wood = [top, lip, beamTop, stretcher, runL, runR, legL, legR];
    let vol = 0;
    let momentX = 0;
    let momentZ = 0;
    for (const p of wood) {
      const piece = p.size.x * p.size.y * p.size.z;
      vol += piece;
      momentX += piece * p.obj.position.x;
      momentZ += piece * p.obj.position.z;
    }
    const comX = momentX / vol;
    const comZ = momentZ / vol;
    const lbPerCuIn = 0.016;
    const laptopV = spec.laptopLb / lbPerCuIn;
    const laptopZ = top.box.max.z - spec.lipD - 5;
    const loadedX = (comX * vol) / (vol + laptopV);
    const loadedZ = (comZ * vol + laptopZ * laptopV) / (vol + laptopV);
    const minX = Math.min(...contacts.map((c) => c.x));
    const maxX = Math.max(...contacts.map((c) => c.x));
    const minZ = Math.min(...contacts.map((c) => c.z));
    const maxZ = Math.max(...contacts.map((c) => c.z));
    const spare = (x, z) => Math.min(x - minX, maxX - x, z - minZ, maxZ - z);
    const spareEmpty = spare(comX, comZ);
    const spareLoaded = spare(loadedX, loadedZ);
    if (spareEmpty < 1.5) errors.push(`empty table tips (spare ${spareEmpty.toFixed(2)} in)`);
    if (spareLoaded < 1) errors.push(`${spec.laptopLb} lb laptop on the front tips it (spare ${spareLoaded.toFixed(2)} in)`);

    const dims = {
      workSurface: top.box.max.y,
      lipTop: lip.box.max.y,
      topW: top.size.x,
      topD: top.size.z,
      topT: top.size.y,
      frontOverhang,
      backOverhang,
      sideOverhang: sideL,
      frameW: runR.box.max.x - runL.box.min.x,
      frameThick: runL.size.y,
      frameDeep: runL.size.x,
      clearOpening,
      baseHeight: stretcher.box.max.y,
      casterH: stretcher.box.min.y - Math.min(...contacts.map((c) => c.y), 0),
      casterCount: contacts.length,
      legCount: 2,
      stance: `${spareLoaded.toFixed(2)} in spare under ${spec.laptopLb} lb`,
    };
    return { ok: errors.length === 0, errors, dims };
  }

  return {
    ok: false,
    errors,
    dims: {
      workSurface: 0, lipTop: 0, topW: 0, topD: 0, topT: 0,
      frontOverhang: 0, backOverhang: 0, sideOverhang: 0,
      frameW: 0, frameThick: 0, frameDeep: 0,
      clearOpening: 0, baseHeight: 0, casterH: 0,
      casterCount: contacts.length, legCount: 0,
      stance: 'tips',
    },
  };
}

function addWoodBox(THREE, parent, mats, spec) {
  const [w, h, d] = spec.size;
  const geo = new THREE.BoxGeometry(w, h, d);
  const material = mats.wood(spec.role, spec.size, spec.grain);
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = spec.name;
  mesh.position.set(spec.at[0], spec.at[1], spec.at[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeCaster(THREE, mats, casterH) {
  const group = new THREE.Group();
  group.name = 'caster';

  const plateT = 0.08;
  const plate = new THREE.Mesh(new THREE.BoxGeometry(1.05, plateT, 0.85), mats.metal);
  plate.position.y = -plateT / 2;

  const housingH = 0.16;
  const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, housingH, 24), mats.metal);
  housing.position.y = -plateT - housingH / 2;

  const radius = Math.min(0.68, casterH * 0.4);
  const wheelW = 0.46;
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, wheelW, 40), mats.rubber);
  // Cylinder axis is Y. Roll axis for a wheel that rolls along Z is X.
  wheel.rotation.z = Math.PI / 2;
  const wheelY = -casterH + radius;
  wheel.position.y = wheelY;

  const forkTop = -plateT - housingH + 0.02;
  const forkBottom = wheelY + radius * 0.15;
  const forkH = forkTop - forkBottom;
  const forkY = (forkTop + forkBottom) / 2;
  const cheekGeo = new THREE.BoxGeometry(0.06, forkH, 0.22);
  const cheekX = wheelW / 2 + 0.04;
  const cheekL = new THREE.Mesh(cheekGeo, mats.metal);
  cheekL.position.set(-cheekX, forkY, 0.12);
  const cheekR = new THREE.Mesh(cheekGeo, mats.metal);
  cheekR.position.set(cheekX, forkY, 0.12);

  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, wheelW + 0.18, 16), mats.metal);
  axle.rotation.z = Math.PI / 2;
  axle.position.y = wheelY;

  const contact = new THREE.Object3D();
  contact.name = 'caster-contact';
  contact.position.y = -casterH;

  group.add(plate, housing, wheel, cheekL, cheekR, axle, contact);
  group.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return group;
}

let materialCache = null;

function makeMaterials(THREE) {
  if (materialCache) return materialCache;
  const plain = () => new THREE.MeshStandardMaterial({ color: 0xd7b07a, roughness: 0.62 });
  if (typeof document === 'undefined') {
    return { wood: () => plain(), metal: plain(), rubber: plain() };
  }

  const face = woodCanvas('face');
  const end = woodCanvas('end');

  const woodMat = (canvas, rx, ry, role) => {
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(rx, ry);
    map.anisotropy = 8;
    return new THREE.MeshPhysicalMaterial({
      map,
      roughness: role === 'top' ? 0.46 : 0.56,
      metalness: 0,
      clearcoat: role === 'top' ? 0.14 : 0.06,
      clearcoatRoughness: 0.62,
      envMapIntensity: 0.28,
    });
  };

  // Box face order is +X, -X, +Y, -Y, +Z, -Z.
  // Grain runs along `grain`. The two caps perpendicular to that axis are end grain.
  const wood = (role, size, grain) => {
    const [w, h, d] = size;
    const faceSize = {
      x: [h, d],
      y: [w, d],
      z: [w, h],
    };
    const order = ['x', 'x', 'y', 'y', 'z', 'z'];
    return order.map((axis) => {
      const [a, b] = faceSize[axis];
      if (axis === grain) return woodMat(end, Math.max(a, 0.5) / 2.2, Math.max(b, 0.5) / 2.2, role);
      return woodMat(face, Math.max(a, 0.5) / 8, Math.max(b, 0.5) / 8, role);
    });
  };

  const metal = new THREE.MeshStandardMaterial({
    color: 0x8a8d92,
    roughness: 0.32,
    metalness: 0.84,
  });
  metal.userData.keep = true;
  const rubber = new THREE.MeshStandardMaterial({
    color: 0x161616,
    roughness: 0.92,
    metalness: 0.02,
  });
  rubber.userData.keep = true;
  materialCache = { wood, metal, rubber };
  return materialCache;
}

function woodCanvas(kind) {
  const S = kind === 'face' ? 1024 : 512;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const g = canvas.getContext('2d');
  if (kind === 'end') {
    g.fillStyle = '#d8b483';
    g.fillRect(0, 0, S, S);
    const cx = S * 0.5;
    const cy = S * 0.56;
    for (let r = 6; r < S * 0.75; r += 6) {
      g.strokeStyle = `rgba(96, 62, 30, ${r % 18 === 0 ? 0.28 : 0.1})`;
      g.lineWidth = r % 18 === 0 ? 2.2 : 1;
      g.beginPath();
      g.ellipse(cx, cy, r * 0.72, r * 1.05, 0.15, 0, Math.PI * 2);
      g.stroke();
    }
    for (let i = 0; i < 700; i++) {
      g.fillStyle = `rgba(80, 48, 22, ${Math.random() * 0.2})`;
      g.fillRect(Math.random() * S, Math.random() * S, 1.4, 1.4);
    }
    return canvas;
  }

  g.fillStyle = '#e4c79a';
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 34; i++) {
    const y = ((i + 0.35) / 34) * S;
    g.fillStyle = `rgba(112, 72, 34, ${0.045 + (i % 4) * 0.02})`;
    g.fillRect(0, y, S, 2 + (i % 5));
  }
  for (let i = 0; i < 220; i++) {
    const y0 = (i / 220) * S;
    g.strokeStyle = `rgba(120, 76, 36, ${0.04 + (i % 7) * 0.012})`;
    g.lineWidth = i % 9 === 0 ? 2.1 : 0.8;
    g.beginPath();
    g.moveTo(0, y0);
    for (let x = 0; x <= S; x += 48) {
      const wave = Math.sin(x * 0.012 + i * 0.55) * 5 + Math.sin(x * 0.05 + i) * 1.4;
      g.lineTo(x, y0 + wave);
    }
    g.stroke();
  }
  for (let i = 0; i < 2800; i++) {
    g.fillStyle = `rgba(90, 54, 26, ${Math.random() * 0.12})`;
    g.fillRect(Math.random() * S, Math.random() * S, 1, 2 + (i % 5));
  }
  return canvas;
}
