// Product renders for the plans page's example perfume shop. window.shoot(spec) -> PNG data URL.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setPixelRatio(1);
document.body.appendChild(renderer.domElement);
const pmrem = new THREE.PMREMGenerator(renderer);
const room = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
// a photo studio for the glass to reflect: a dark room with two tall softboxes at the sides, one
// above and a weak fill behind the camera, so the bottles get bright strips and dark edges
const studio = (() => {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.05, 0.05, 0.052), side: THREE.BackSide })));
  const panel = (w, h, pos, v) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v * 0.98, v * 0.95), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 1, 0); s.add(m);
  };
  panel(2.6, 12, [-8, 3, 2.5], 7);
  panel(2.2, 12, [8, 3, 1.5], 5);
  panel(9, 9, [0, 14, 0], 2.6);
  panel(12, 5, [0, 2, 14], 0.9);
  panel(16, 7, [0, 2, -14], 1.4);
  return pmrem.fromScene(s, 0.015).texture;
})();
const env = studio;

export const P = {
  ambre: { shape: 'rect', w: 0.95, h: 1.42, d: 0.5, r: 0.07, tint: '#d99a45', dist: 0.38, collar: '#e2c07c', cap: { kind: 'cyl', r: 0.3, h: 0.44, color: '#e2c07c', metal: 1, rough: 0.34 }, label: { brand: 'MAISON ARLÉ', name: 'Ambre Nuit', color: '#f6e7c8' } },
  fleur: { shape: 'flacon', r: 0.6, h: 1.0, tint: '#f2a9ad', dist: 0.85, collar: '#d9d9d9', cap: { kind: 'sphere', r: 0.27, color: '#f4efe8', metal: 0, rough: 0.3 }, label: { brand: 'VELIN', name: 'Fleur Blanche', color: '#6e3f44' } },
  vetiver: { shape: 'rect', w: 1.08, h: 1.08, d: 0.74, r: 0.05, tint: '#86ab6c', dist: 0.55, collar: '#222', cap: { kind: 'box', w: 0.5, h: 0.5, d: 0.5, color: '#1b1b1b', metal: 0, rough: 0.55 }, label: { brand: 'ATELIER BRUME', name: 'Vétiver 07', color: '#ffffff' } },
  neroli: { shape: 'slim', r: 0.36, h: 1.72, tint: '#f0d36a', dist: 0.75, collar: '#d0d0d0', cap: { kind: 'cyl', r: 0.33, h: 0.56, color: '#d8d8d8', metal: 1, rough: 0.16 }, label: { brand: 'CÔTE SEL', name: 'Néroli Sel', color: '#2c4a66' } },
  oud: { shape: 'facet', r: 0.62, h: 1.28, tint: '#a3243c', dist: 0.42, collar: '#b8955a', cap: { kind: 'facet', r: 0.36, h: 0.52, color: '#121212', metal: 0.5, rough: 0.28 }, label: { brand: 'NOOR ATELIER', name: 'Oud Velours', color: '#e2c48a' } },
  iris: { shape: 'pebble', w: 1.18, h: 1.0, d: 0.56, tint: '#b99be6', dist: 0.55, collar: '#d9a58f', cap: { kind: 'cyl', r: 0.2, h: 0.44, color: '#dca892', metal: 1, rough: 0.22 }, label: { brand: 'VELIN', name: 'Iris Poudré', color: '#3f2f57' } },
};

// glass whose tint stops at a liquid line (and above a thick clear base): the tint is chosen per
// fragment from its world height, so one solid reads as clear glass holding coloured perfume
const glass = (tint, dist) => {
  const m = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.025, metalness: 0, transmission: 1, thickness: 0.8, ior: 1.5,
    attenuationColor: new THREE.Color(tint), attenuationDistance: dist, specularIntensity: 1,
    clearcoat: 0.5, clearcoatRoughness: 0.03, envMapIntensity: 1.35, dispersion: 0.25,
  });
  m.userData.u = { uLevel: { value: 99 }, uBase: { value: -99 } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, m.userData.u);
    sh.fragmentShader = `uniform float uLevel;
uniform float uBase;
` + sh.fragmentShader.replace('#include <transmission_fragment>', THREE.ShaderChunk.transmission_fragment).replace(
      'material.attenuationColor = attenuationColor;',
      `float liq = smoothstep(uLevel + 0.008, uLevel - 0.008, vWorldPosition.y) * smoothstep(uBase - 0.006, uBase + 0.006, vWorldPosition.y);
	material.attenuationColor = mix(vec3(0.84, 0.9, 0.89), attenuationColor, liq);
	material.attenuationDistance = mix(1.6, attenuationDistance, liq);`,
    );
  };
  m.customProgramCacheKey = () => 'liquid-glass';
  return m;
};
const solid = (color, metal, rough) => new THREE.MeshPhysicalMaterial({ color, metalness: metal, roughness: rough, clearcoat: metal ? 0 : 0.3, envMapIntensity: metal ? 1.6 : 1.1 });

// a soft dark pool under each object, the way a studio floor darkens right under a bottle
const pool = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(0,0,0,0.75)'); r.addColorStop(0.35, 'rgba(0,0,0,0.42)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
})();
function contact(w, d, strength = 0.55) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: pool, transparent: true, opacity: strength, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.003; m.renderOrder = -1; m.userData.skip = true;
  return m;
}

function labelTexture({ brand, name, color }, aspect) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = Math.round(1024 / aspect);
  const g = c.getContext('2d');
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.letterSpacing = '22px';
  g.font = '600 74px "Segoe UI", Arial, sans-serif';
  g.fillText(brand, c.width / 2 + 11, c.height * 0.36);
  g.letterSpacing = '2px';
  g.font = 'italic 92px Georgia, serif';
  g.fillText(name, c.width / 2, c.height * 0.7);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function lathe(r, h, round = 0.1) {
  const pts = [new THREE.Vector2(0, 0)];
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; pts.push(new THREE.Vector2(r - round + Math.sin(a) * round, round - Math.cos(a) * round)); }
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; pts.push(new THREE.Vector2(r - round + Math.cos(a) * round, h - round + Math.sin(a) * round)); }
  pts.push(new THREE.Vector2(0, h));
  return new THREE.LatheGeometry(pts, 128);
}
const flat = (geo) => { const g = geo.toNonIndexed(); g.computeVertexNormals(); return g; };

export function bottle(id) {
  const s = P[id];
  const g = new THREE.Group();
  const mat = glass(s.tint, s.dist);
  let body, top, front, lw;
  if (s.shape === 'rect') {
    body = new THREE.Mesh(new RoundedBoxGeometry(s.w, s.h, s.d, 6, s.r), mat); body.position.y = s.h / 2; top = s.h; front = s.d / 2; lw = s.w * 0.72;
  } else if (s.shape === 'pebble') {
    body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 96, 64), mat); body.scale.set(s.w, s.h, s.d); body.position.y = s.h / 2 - 0.02; top = s.h - 0.04; front = s.d / 2; lw = s.w * 0.5;
  } else if (s.shape === 'facet') {
    const geo = flat(new THREE.CylinderGeometry(s.r, s.r * 1.04, s.h, 8)); geo.rotateY(Math.PI / 8);
    body = new THREE.Mesh(geo, mat); body.position.y = s.h / 2; top = s.h; front = s.r * Math.cos(Math.PI / 8); lw = s.r * 0.7;
  } else {
    body = new THREE.Mesh(lathe(s.r, s.h, s.shape === 'flacon' ? 0.22 : 0.08), mat); top = s.h; front = s.r; lw = s.r * 1.3;
  }
  body.castShadow = true;
  g.add(body);
  // the dip tube, seen through the glass
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, top * 0.9, 12), solid('#f2efe8', 0, 0.3));
  tube.position.y = top * 0.5; g.add(tube);
  // collar and cap
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.07, 48), solid(s.collar, 1, 0.25));
  collar.position.y = top + 0.035; collar.castShadow = true; g.add(collar);
  const c = s.cap;
  let cap;
  if (c.kind === 'cyl') { cap = new THREE.Mesh(new THREE.CylinderGeometry(c.r, c.r, c.h, 96), solid(c.color, c.metal, c.rough)); cap.position.y = top + 0.07 + c.h / 2; }
  else if (c.kind === 'box') { cap = new THREE.Mesh(new RoundedBoxGeometry(c.w, c.h, c.d, 4, 0.03), solid(c.color, c.metal, c.rough)); cap.position.y = top + 0.07 + c.h / 2; }
  else if (c.kind === 'sphere') { cap = new THREE.Mesh(new THREE.SphereGeometry(c.r, 64, 48), solid(c.color, c.metal, c.rough)); cap.position.y = top + 0.07 + c.r * 0.92; }
  else { const geo = flat(new THREE.CylinderGeometry(c.r * 0.86, c.r, c.h, 8)); geo.rotateY(Math.PI / 8); cap = new THREE.Mesh(geo, solid(c.color, c.metal, c.rough)); cap.position.y = top + 0.07 + c.h / 2; }
  cap.castShadow = true; g.add(cap);
  // the printed name on the glass
  const aspect = 2.4;
  const lh = lw / aspect;
  const lmat = new THREE.MeshStandardMaterial({ map: labelTexture(s.label, aspect), transparent: true, roughness: 0.4, metalness: 0.1, depthWrite: false });
  let label;
  if (s.shape === 'flacon' || s.shape === 'slim') {
    const theta = lw / s.r;
    label = new THREE.Mesh(new THREE.CylinderGeometry(s.r + 0.004, s.r + 0.004, lh, 64, 1, true, -theta / 2, theta), lmat);
    label.position.y = top * (s.shape === 'slim' ? 0.42 : 0.48);
  } else {
    label = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), lmat);
    label.position.set(0, top * (s.shape === 'pebble' ? 0.5 : 0.42), front + 0.004);
  }
  g.add(label);
  g.userData.height = cap.position.y + (c.kind === 'sphere' ? c.r : c.h / 2);
  g.userData.level = top * (s.level ?? 0.86);
  g.userData.base = s.base ?? 0.09;
  g.userData.glass = mat;
  const fw = s.w || s.r * 2, fd = s.d || s.r * 2;
  g.add(contact(fw * 1.55, fd * 1.9));
  return g;
}

function cyclorama(color) {
  const prof = [];
  for (let i = 0; i <= 24; i++) prof.push([30 - i * (36 / 24), 0]);
  const R = 7;
  for (let i = 1; i <= 32; i++) { const a = (i / 32) * Math.PI / 2; prof.push([-6 - R * Math.sin(a), R - R * Math.cos(a)]); }
  for (let i = 1; i <= 8; i++) prof.push([-6 - R, R + i * 4]);
  const S = 40, pos = [], idx = [];
  prof.forEach(([z, y]) => pos.push(-S, y, z, S, y, z));
  for (let i = 0; i < prof.length - 1; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.96, envMapIntensity: 1.6 }));
  m.receiveShadow = true; m.userData.skip = true;
  return m;
}

// spec: { w, h, bg, items: [{ id, x, z, rot, s, plinth: { r, h, color } }], cam: { pos, look, fov }, key, exposure, glow }
window.shoot = async (spec) => {
  const scene = new THREE.Scene();
  scene.environment = spec.room ? room : env;
  scene.environmentIntensity = spec.env ?? 0.9;
  scene.background = new THREE.Color(spec.bg);
  scene.add(cyclorama(spec.bg));
  const key = new THREE.DirectionalLight(spec.keyColor || '#fff4e8', spec.key ?? 2.4);
  key.position.set(...(spec.keyPos || [-4, 7, 5]));
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 30 });
  key.shadow.radius = spec.shadowSoft ?? 14; key.shadow.blurSamples = 24; key.shadow.bias = -0.0004;
  key.shadow.intensity = spec.shadow ?? 0.32;
  scene.add(key);
  const rim = new THREE.DirectionalLight('#ffffff', spec.rim ?? 1.4); rim.position.set(4, 5, -6); scene.add(rim);
  if (spec.glow) {
    const spot = new THREE.SpotLight(spec.glowColor || '#ffffff', spec.glow, 30, 0.42, 1, 1.2);
    spot.position.set(spec.glowX ?? 0, 2.2, 4); spot.target.position.set(spec.glowX ?? 0, 2.6, -13); scene.add(spot, spot.target);
  }
  const spun = [];
  for (const it of spec.items) {
    let y = 0;
    if (it.plinth) {
      const p = it.plinth;
      const geo = p.box ? new RoundedBoxGeometry(p.r * 2, p.h, p.r * 2, 4, 0.02) : new THREE.CylinderGeometry(p.r, p.r, p.h, 128);
      const pm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: p.color, roughness: p.rough ?? 0.8, envMapIntensity: 0.7 }));
      pm.position.set(it.x || 0, p.h / 2, it.z || 0); pm.castShadow = pm.receiveShadow = true; scene.add(pm);
      y = p.h;
    }
    if (it.sphere) {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(it.sphere.r, 96, 64), new THREE.MeshStandardMaterial({ color: it.sphere.color, roughness: it.sphere.rough ?? 0.55, metalness: it.sphere.metal ?? 0 }));
      sp.position.set(it.x || 0, y + it.sphere.r, it.z || 0); sp.castShadow = sp.receiveShadow = true; scene.add(sp);
      continue;
    }
    const b = bottle(it.id);
    b.position.set(it.x || 0, y, it.z || 0); b.rotation.y = it.rot || 0; b.scale.setScalar(it.s || 1);
    const u = b.userData.glass.userData.u; const k = it.s || 1;
    u.uLevel.value = y + b.userData.level * k; u.uBase.value = y + b.userData.base * k;
    scene.add(b);
    if (it.spin) spun.push([b, it.spin]);
  }
  const cam = new THREE.PerspectiveCamera(spec.cam.fov || 24, spec.w / spec.h, 0.1, 100);
  if (spec.cam.fit) {
    // frame the objects: their box fills `fit` of the frame height, seen from `elev` radians up
    const box = new THREE.Box3();
    scene.updateMatrixWorld(true);
    scene.traverse((o) => { if (o.isMesh && !o.userData.skip && o.geometry.type !== 'PlaneGeometry' && !(o.parent?.isGroup && o.geometry.type === 'CylinderGeometry' && o.geometry.parameters.openEnded)) box.expandByObject(o); });
    const c = box.getCenter(new THREE.Vector3()); const sz = box.getSize(new THREE.Vector3());
    const vfov = (cam.fov * Math.PI) / 180;
    const span = Math.max(sz.y, (sz.x / cam.aspect)) / spec.cam.fit;
    const D = span / (2 * Math.tan(vfov / 2));
    const e = spec.cam.elev ?? 0.12;
    const look = c.clone().add(new THREE.Vector3(spec.cam.dx || 0, (spec.cam.dy || 0) * sz.y, 0));
    cam.position.set(look.x + (spec.cam.side || 0) * D, look.y + Math.sin(e) * D, look.z + Math.cos(e) * D);
    cam.lookAt(look);
  } else {
    cam.position.set(...spec.cam.pos); cam.lookAt(new THREE.Vector3(...spec.cam.look));
  }
  spun.forEach(([b, a]) => (b.rotation.y += a));
  renderer.toneMappingExposure = spec.exposure ?? 1;
  renderer.setSize(spec.w, spec.h);
  renderer.render(scene, cam);
  renderer.render(scene, cam);
  const url = renderer.domElement.toDataURL('image/png');
  scene.traverse((o) => { o.geometry?.dispose?.(); });
  return url;
};
window.ready = true;
