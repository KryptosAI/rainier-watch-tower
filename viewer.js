// Local inspection viewer for the 1:600 Rainier Square watch tower.
// Loads the three actual STL files from this folder; no network, no build step.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const stage = document.getElementById('stage');
const loadingEl = document.getElementById('loading');
const watchBtn = document.getElementById('watchesBtn');
const paintBtn = document.getElementById('paintBtn');
const printBtn = document.getElementById('printBtn');
const detailsBtn = document.getElementById('detailsBtn');
const detailsClose = document.getElementById('detailsClose');
const scrim = document.getElementById('scrim');
const spinBtn = document.getElementById('spinBtn');
const resetBtn = document.getElementById('resetBtn');

const data = await fetch('./watch-tower-data.json').then((r) => r.json());

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.setClearColor(0x000000, 0);
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.environmentIntensity = 0.36;
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
pmrem.dispose();

const camera = new THREE.PerspectiveCamera(27, 1, 0.5, 5000);
camera.up.set(0, 0, 1);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
controls.rotateSpeed = 0.62;
controls.zoomSpeed = 0.8;
controls.panSpeed = 0.7;
controls.minDistance = 180;
controls.maxDistance = 2400;
controls.maxPolarAngle = Math.PI * 0.88;
controls.autoRotateSpeed = 0.7;

// ---------------------------------------------------------------------------
// Light, floor and shadow
// ---------------------------------------------------------------------------
const center0 = new THREE.Vector3(0, 0, 225);
const R = 330;

const hemi = new THREE.HemisphereLight(0xfff8ee, 0x776c60, 0.52);
scene.add(hemi);

function dirAt(azDeg, elevDeg) {
  return new THREE.Vector3(
    Math.cos(elevDeg * DEG) * Math.cos(azDeg * DEG),
    Math.cos(elevDeg * DEG) * Math.sin(azDeg * DEG),
    Math.sin(elevDeg * DEG));
}

const key = new THREE.DirectionalLight(0xfff0dc, 3.25);
key.position.copy(center0).addScaledVector(dirAt(34, 49), R * 3.4);
key.target.position.copy(center0);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -R * 1.6;
key.shadow.camera.right = R * 1.6;
key.shadow.camera.top = R * 1.6;
key.shadow.camera.bottom = -R * 1.6;
key.shadow.camera.near = 1;
key.shadow.camera.far = R * 12;
key.shadow.bias = -0.0002;
key.shadow.normalBias = 0.35;
scene.add(key, key.target);

const fill = new THREE.DirectionalLight(0xd8e3f1, 0.62);
fill.position.copy(center0).addScaledVector(dirAt(108, 23), R * 3.0);
fill.target.position.copy(center0);
scene.add(fill, fill.target);

const rim = new THREE.DirectionalLight(0xffe4c6, 1.25);
rim.position.copy(center0).addScaledVector(dirAt(205, 33), R * 3.0);
rim.target.position.copy(center0);
scene.add(rim, rim.target);

// ---------------------------------------------------------------------------
// Dresser-top vignette — smoked walnut and a stitched leather valet mat.
// These are display scenery, not part of the printed model.
// ---------------------------------------------------------------------------
function seededRandom(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ t >>> 15, 1 | t);
    r ^= r + Math.imul(r ^ r >>> 7, 61 | r);
    return ((r ^ r >>> 14) >>> 0) / 4294967296;
  };
}

function makeLeatherTexture() {
  const W = 1024, H = 800;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const rounded = (x, y, w, h, r) => {
    c.beginPath();
    c.moveTo(x + r, y);
    c.bezierCurveTo(x + w - r, y, x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.bezierCurveTo(x + w, y + h, x + w - r, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.bezierCurveTo(x, y + h, x, y + h - r, x, y + h - r);
    c.lineTo(x, y + r);
    c.bezierCurveTo(x, y, x + r, y, x + r, y);
    c.closePath();
  };
  // Aged brass rim.
  rounded(10, 10, W - 20, H - 20, 74);
  c.fillStyle = '#7e6037';
  c.fill();
  // Deep bottle-green leather.
  rounded(18, 18, W - 36, H - 36, 66);
  const leather = c.createLinearGradient(0, 0, W, H);
  leather.addColorStop(0, '#263a2d');
  leather.addColorStop(0.48, '#1d2c23');
  leather.addColorStop(1, '#15211b');
  c.fillStyle = leather;
  c.fill();
  const rand = seededRandom(1201);
  for (let i = 0; i < 15000; i++) {
    const x = rand() * W, y = rand() * H;
    c.fillStyle = rand() < 0.5
      ? `rgba(220,214,193,${0.015 + rand() * 0.05})`
      : `rgba(5,9,7,${0.02 + rand() * 0.08})`;
    c.fillRect(x, y, 1 + rand() * 2, 1 + rand() * 1.5);
  }
  // Saddle stitch inside the edge.
  c.save();
  c.lineWidth = 2.5;
  c.strokeStyle = 'rgba(202,174,120,0.6)';
  c.setLineDash([13, 10]);
  rounded(40, 40, W - 80, H - 80, 48);
  c.stroke();
  c.restore();
  c.lineWidth = 1.4;
  c.strokeStyle = 'rgba(20,13,8,0.45)';
  rounded(56, 56, W - 112, H - 112, 38);
  c.stroke();
  const sheen = c.createRadialGradient(W * 0.42, H * 0.35, 0, W * 0.42, H * 0.35, W * 0.6);
  sheen.addColorStop(0, 'rgba(233,220,186,0.09)');
  sheen.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sheen;
  c.fillRect(0, 0, W, H);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

// High-end walnut: a real CC0 PBR scan (Poly Haven smoked_walnut_veneer,
// 2k diffuse + OpenGL normal + roughness). The table is lowered by the mat
// thickness instead of hiding the mat as a paper-thin plane.
const texLoader = new THREE.TextureLoader();
const [walnutDiffuse, walnutNormal, walnutRough] = await Promise.all([
  texLoader.loadAsync('./textures/walnut-smoked-diffuse.jpg'),
  texLoader.loadAsync('./textures/walnut-smoked-normal.jpg'),
  texLoader.loadAsync('./textures/walnut-smoked-roughness.jpg'),
]);
walnutDiffuse.colorSpace = THREE.SRGBColorSpace;
walnutNormal.colorSpace = THREE.NoColorSpace;
walnutRough.colorSpace = THREE.NoColorSpace;
for (const t of [walnutDiffuse, walnutNormal, walnutRough]) {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1.0, 0.71);              // square texture onto 1380 x 980 mm
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
}
const MAT_THICK = 5.0;
const MAT_TOP = 0.06;
const walnut = new THREE.MeshPhysicalMaterial({
  map: walnutDiffuse,
  normalMap: walnutNormal,
  normalScale: new THREE.Vector2(0.62, 0.62),
  roughnessMap: walnutRough,
  color: 0x6f513d,               // deep smoked-walnut tint
  roughness: 0.55,
  metalness: 0.0,
  clearcoat: 0.24,
  clearcoatRoughness: 0.28,
  envMapIntensity: 0.62,
});
const walnutEdge = new THREE.MeshStandardMaterial({
  color: 0x2d1d13, roughness: 0.63, metalness: 0.0 });
// BoxGeometry order: +x, -x, +y, -y, +z, -z. The top (+z) is the fifth.
const dresser = new THREE.Mesh(
  new THREE.BoxGeometry(1380, 980, 28),
  [walnutEdge, walnutEdge, walnutEdge, walnutEdge, walnut, walnutEdge]);
dresser.name = 'walnut-dresser';
dresser.position.set(0, 0, -14 - MAT_THICK + MAT_TOP);
dresser.receiveShadow = true;
scene.add(dresser);

// A restrained brass stringing sets off the figured walnut top like a
// bespoke desk rather than a flat CG texture plane.
const brassInlay = new THREE.MeshStandardMaterial({
  color: 0x8f784c, metalness: 0.78, roughness: 0.30, envMapIntensity: 0.7 });
const topOfDresser = MAT_TOP - MAT_THICK + 0.035;
for (const [w, d, x, y] of [
  [1380 - 40, 1.4, 0, 490 - 20], [1380 - 40, 1.4, 0, -490 + 20],
  [1.4, 980 - 40, -690 + 20, 0], [1.4, 980 - 40, 690 - 20, 0],
]) {
  const strip = new THREE.Mesh(new THREE.BoxGeometry(w, d, 0.07), brassInlay);
  strip.position.set(x, y, topOfDresser);
  strip.receiveShadow = true;
  scene.add(strip);
}

// A real 5 mm saddle-leather valet tray, not a plane: rounded leather
// edge, brass-edged top, stitch lines. Its top stays at the model's seat.
const leatherTexture = makeLeatherTexture();
const leather = new THREE.MeshStandardMaterial({
  map: leatherTexture, transparent: true, alphaTest: 0.1, roughness: 0.64, metalness: 0.0,
  envMapIntensity: 0.5 });
const leatherEdge = new THREE.MeshStandardMaterial({
  color: 0x17261d, roughness: 0.82, metalness: 0.0, envMapIntensity: 0.34 });
const valetBody = new THREE.Mesh(new RoundedBoxGeometry(383, 299, MAT_THICK, 5, 26.5), leatherEdge);
valetBody.name = 'leather-valet-mat-body';
valetBody.position.set(0, 0, MAT_TOP - MAT_THICK / 2);
valetBody.castShadow = true;
valetBody.receiveShadow = true;
scene.add(valetBody);
const valetMat = new THREE.Mesh(new THREE.PlaneGeometry(383, 299), leather);
valetMat.name = 'leather-valet-mat-top';
valetMat.position.set(0, 0, MAT_TOP + 0.01);
valetMat.receiveShadow = true;
scene.add(valetMat);

// ---------------------------------------------------------------------------
// Load the three actual STLs
// ---------------------------------------------------------------------------
const loader = new STLLoader();
const groups = {};
const baseBoxes = {};
const targetPos = {};

function loadStl(url) {
  return new Promise((resolve, reject) => loader.load(url, resolve, undefined, reject));
}

try {
  for (const p of data.parts) {
    const geom = await loadStl(p.file);
    geom.computeVertexNormals();
    const isMetal = p.id === 'cassette';
    const mat = new THREE.MeshStandardMaterial({
      color: p.colour,
      roughness: isMetal ? 0.48 : 0.64,
      metalness: isMetal ? 0.20 : 0.03,
      flatShading: true,
      envMapIntensity: 0.62,
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const g = new THREE.Group();
    g.name = p.id;
    g.add(mesh);
    g.position.z = p.offset_z;
    scene.add(g);
    groups[p.id] = g;
    targetPos[p.id] = new THREE.Vector3(0, 0, p.offset_z);
  }
} catch (err) {
  loadingEl.textContent = 'STL load failed — open this page from its localhost server.';
  throw err;
}

scene.updateMatrixWorld(true);
for (const p of data.parts) baseBoxes[p.id] = new THREE.Box3().setFromObject(groups[p.id]);

// ---------------------------------------------------------------------------
// Finish view: as-printed ivory vs painted limestone + champagne nickel
// ---------------------------------------------------------------------------
function finishMaterial(color, roughness, metalness) {
  return new THREE.MeshStandardMaterial({
    color, roughness, metalness, flatShading: true, envMapIntensity: 0.62,
  });
}

// global-z bands (assembled coordinates). Boundaries: top of podium = 48.667,
// mechanical belt = 268.667 to 276.0, roof plant above the crown top.
const PAINT_ZONES = {
  lower: [
    { until: data.floor_z_mm, color: 0xb6a487, roughness: 0.72, metalness: 0.0 },
    { until: 268.6667, color: 0xc7b89f, roughness: 0.34, metalness: 0.55 },
    { until: 276.0, color: 0x3f3d38, roughness: 0.50, metalness: 0.28 },
    { until: Infinity, color: 0xc7b89f, roughness: 0.34, metalness: 0.55 },
  ],
  lid: [
    { until: 445.6667, color: 0xc7b89f, roughness: 0.34, metalness: 0.55 },
    { until: Infinity, color: 0x3f3d38, roughness: 0.50, metalness: 0.28 },
  ],
  cassette: [
    { until: Infinity, color: 0x23262b, roughness: 0.80, metalness: 0.04 },
  ],
};
const finishStates = [];

function splitMeshByFinish(part) {
  const group = groups[part.id];
  const src = group.children[0];
  const srcGeom = src.geometry;
  const g = srcGeom.index ? srcGeom.toNonIndexed() : srcGeom;
  const pos = g.attributes.position;
  const nor = g.attributes.normal;
  const zones = PAINT_ZONES[part.id];
  const buckets = zones.map(() => ({ p: [], n: [] }));
  // The cut plaque is a gilded recess once painted. It is not a raised text
  // colour: gilding follows the actual engraved floors and walls, while the
  // plateau stays limestone. The plain "as printed" state stays ivory.
  const gildBucket = { p: [], n: [] };
  const ge = part.id === 'lower' ? data.base_engraving_bounds_xy_mm : null;
  const gtop = data.base_engraving_plateau_z_mm || 0;
  let gildFaces = 0;
  for (let i = 0; i < pos.count; i += 3) {
    const x = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
    const y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    const z = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3 + part.offset_z;
    const isGild = ge && x > ge[0] && x < ge[1] && y > ge[2] && y < ge[3] &&
                   z > gtop - 2.2 && z < gtop - 0.05;
    const bucket = isGild ? gildBucket : buckets[
      (() => { let zi = 0; while (zi < zones.length - 1 && z >= zones[zi].until) zi++; return zi; })()
    ];
    if (isGild) gildFaces++;
    for (let j = 0; j < 3; j++) {
      bucket.p.push(pos.getX(i + j), pos.getY(i + j), pos.getZ(i + j));
      bucket.n.push(nor.getX(i + j), nor.getY(i + j), nor.getZ(i + j));
    }
  }
  group.remove(src);
  const addBucket = (b, printMat, paintMat) => {
    if (!b.p.length) return;
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
    geom.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
    const m = new THREE.Mesh(geom, printMat);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    finishStates.push({ mesh: m, print: printMat, paint: paintMat });
  };
  for (let zi = 0; zi < zones.length; zi++) {
    const printMat = finishMaterial(part.colour, 0.78, 0.0);
    const paintMat = finishMaterial(zones[zi].color, zones[zi].roughness, zones[zi].metalness);
    paintMat.envMapIntensity = 0.85;
    addBucket(buckets[zi], printMat, paintMat);
  }
  if (gildFaces) {
    const printMat = finishMaterial(part.colour, 0.78, 0.0);
    const goldMat = finishMaterial(0xc6a15b, 0.27, 0.88);
    goldMat.envMapIntensity = 0.9;
    addBucket(gildBucket, printMat, goldMat);
  }
  if (g !== srcGeom) g.dispose();
  srcGeom.dispose();
}
for (const p of data.parts) splitMeshByFinish(p);

let painted = false;
function setFinish(on) {
  painted = !!on;
  for (const s of finishStates) s.mesh.material = painted ? s.paint : s.print;
  paintBtn.setAttribute('aria-pressed', String(painted));
  printBtn.setAttribute('aria-pressed', String(!painted));
  document.body.classList.toggle('painted', painted);
}

// ---------------------------------------------------------------------------
// Illustrative watches: not part of the STL geometry
// Four recognisable references, drawn without labels. The panda chronograph
// is at the top (i = 3); below it are a black chrono, an octagonal sport
// watch and a rectangular gold dress watch. These are display mockups only.
// ---------------------------------------------------------------------------
const watchGroups = [];
const watchMaterials = {
  steel: new THREE.MeshStandardMaterial({ color: 0xc7c6c0, roughness: 0.28, metalness: 0.9, envMapIntensity: 0.85 }),
  steelBright: new THREE.MeshStandardMaterial({ color: 0xd8d7d2, roughness: 0.16, metalness: 0.95, envMapIntensity: 0.9 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xc0a369, roughness: 0.28, metalness: 0.86, envMapIntensity: 0.82 }),
  goldBright: new THREE.MeshStandardMaterial({ color: 0xd0b67f, roughness: 0.18, metalness: 0.9, envMapIntensity: 0.86 }),
  ceramic: new THREE.MeshStandardMaterial({ color: 0x131417, roughness: 0.22, metalness: 0.12 }),
  hands: new THREE.MeshStandardMaterial({ color: 0xede8dd, roughness: 0.4, metalness: 0.3 }),
  lume: new THREE.MeshStandardMaterial({ color: 0xf3ecd5, roughness: 0.62, metalness: 0.0, emissive: 0x50452d, emissiveIntensity: 0.12 }),
  red: new THREE.MeshStandardMaterial({ color: 0xc5382b, roughness: 0.4, metalness: 0.25 }),
  blued: new THREE.MeshStandardMaterial({ color: 0x1a2c49, roughness: 0.25, metalness: 0.6 }),
  leatherBlack: new THREE.MeshStandardMaterial({ color: 0x191715, roughness: 0.82, metalness: 0.0, side: THREE.DoubleSide }),
  leatherBrown: new THREE.MeshStandardMaterial({ color: 0x312319, roughness: 0.84, metalness: 0.0, side: THREE.DoubleSide }),
  pillow: new THREE.MeshStandardMaterial({ color: 0x4c4036, roughness: 0.96, metalness: 0.0 }),
  pillow2: new THREE.MeshStandardMaterial({ color: 0x55463a, roughness: 0.94, metalness: 0.0 }),
};

function mesh(geom, mat, pos, parent) {
  const m = new THREE.Mesh(geom, mat);
  m.position.set(...pos);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function watchTexture(draw, W = 1024, H = W) {
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  draw(c, W, H);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  // Local +Y becomes screen-down after the watch group is stood upright.
  // Flipping the texture vertically puts numeral 12 at the top in world space.
  t.flipY = false;
  return t;
}

function ringPath(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }
function roundRectPath(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.bezierCurveTo(x + w - r, y, x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r);
  c.bezierCurveTo(x + w, y + h, x + w - r, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h);
  c.bezierCurveTo(x, y + h, x, y + h - r, x, y + h - r);
  c.lineTo(x, y + r);
  c.bezierCurveTo(x, y, x, y, x + r, y);
  c.closePath();
}
function drawTicks(c, cx, cy, r0, r1, n, width, color) {
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'butt';
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n;
    c.beginPath();
    c.moveTo(cx + Math.sin(a) * r0, cy - Math.cos(a) * r0);
    c.lineTo(cx + Math.sin(a) * r1, cy - Math.cos(a) * r1);
    c.stroke();
  }
}
function drawSubdial(c, cx, cy, r, dark, light) {
  ringPath(c, cx, cy, r); c.fillStyle = dark; c.fill();
  ringPath(c, cx, cy, r); c.strokeStyle = light; c.lineWidth = r * 0.105; c.stroke();
  ringPath(c, cx, cy, r * 0.78); c.strokeStyle = 'rgba(230,225,210,.38)'; c.lineWidth = r * 0.025; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12, w = i % 3 === 0 ? 0.09 : 0.04;
    c.beginPath();
    c.moveTo(cx + Math.sin(a) * r * 0.63, cy - Math.cos(a) * r * 0.63);
    c.lineTo(cx + Math.sin(a) * r * 0.86, cy - Math.cos(a) * r * 0.86);
    c.strokeStyle = light; c.lineWidth = r * w; c.stroke();
  }
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + r * 0.52, cy - r * 0.34);
  c.strokeStyle = light; c.lineWidth = r * 0.075; c.stroke();
  ringPath(c, cx, cy, r * 0.07); c.fillStyle = light; c.fill();
}
function drawCrownLogo(c, cx, cy, s, color) {
  c.save(); c.fillStyle = color;
  c.beginPath();
  c.moveTo(cx - s, cy + s * 0.5);
  c.lineTo(cx - s * 1.4, cy - s * 0.5);
  c.lineTo(cx - s * .55, cy + s * .02);
  c.lineTo(cx - s * .78, cy - s * .72);
  c.lineTo(cx - s * .23, cy - s * .08);
  c.lineTo(cx, cy - s * 1.0);
  c.lineTo(cx + s * .23, cy - s * .08);
  c.lineTo(cx + s * .78, cy - s * .72);
  c.lineTo(cx + s * .55, cy + s * .02);
  c.lineTo(cx + s * 1.4, cy - s * .5);
  c.lineTo(cx + s, cy + s * .5);
  c.closePath(); c.fill();
  c.fillRect(cx - s, cy + s * .7, s * 2, s * .26);
  c.restore();
}

function drawDialDaytona(c, S) {
  const x = S / 2, y = S / 2, R = S * 0.482;
  ringPath(c, x, y, R); c.fillStyle = '#f3efe4'; c.fill();
  const grad = c.createRadialGradient(x, y, 0, x, y, R);
  grad.addColorStop(0, 'rgba(255,252,240,.5)'); grad.addColorStop(.65, 'rgba(255,250,235,0)');
  grad.addColorStop(1, 'rgba(120,108,84,.18)'); c.fillStyle = grad; ringPath(c, x, y, R); c.fill();
  c.save(); c.translate(x, y);
  for (let i = 0; i < 180; i++) {
    c.rotate(TAU / 180); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -R);
    c.strokeStyle = 'rgba(110,98,70,.032)'; c.lineWidth = S * .0027; c.stroke();
  }
  c.restore();
  drawTicks(c, x, y, R * .885, R * .965, 60, S * .004, '#292927');
  drawTicks(c, x, y, R * .81, R * .96, 12, S * .008, '#292927');
  ringPath(c, x, y, R * .925); c.strokeStyle = '#34332f'; c.lineWidth = S * .003; c.stroke();
  const sd = [[R * .46, 0], [0, R * .46], [-R * .46, 0]];
  for (const [dx, dy] of sd) drawSubdial(c, x + dx, y + dy, R * .235, '#1d1f21', '#dedacb');
  for (let i = 0; i < 12; i++) {
    if (i === 3 || i === 6 || i === 9 || i === 0) continue;
    const a = (i * TAU) / 12;
    c.save(); c.translate(x + Math.sin(a) * R * .81, y - Math.cos(a) * R * .81); c.rotate(a);
    roundRectPath(c, -S * .036, -S * .105, S * .072, S * .19, S * .008);
    c.fillStyle = '#c7c4b8'; c.fill(); c.strokeStyle = '#7c7a70'; c.lineWidth = S * .008; c.stroke();
    c.fillStyle = '#eee7d2'; c.fillRect(-S * .017, -S * .067, S * .034, S * .13);
    c.restore();
  }
  drawCrownLogo(c, x, y - R * .62, S * .044, '#b3a27d');
}

function drawDialSpeedmaster(c, S) {
  const x = S / 2, y = S / 2, R = S * 0.482;
  ringPath(c, x, y, R); c.fillStyle = '#101317'; c.fill();
  const grad = c.createRadialGradient(x, y, 0, x, y, R);
  grad.addColorStop(0, 'rgba(70,80,90,.35)'); grad.addColorStop(.6, 'rgba(20,25,30,0)');
  grad.addColorStop(1, 'rgba(0,0,0,.28)'); c.fillStyle = grad; ringPath(c, x, y, R); c.fill();
  c.save(); c.translate(x, y);
  for (let i = 0; i < 180; i++) {
    c.rotate(TAU / 180); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -R);
    c.strokeStyle = 'rgba(200,210,220,.028)'; c.lineWidth = S * .0023; c.stroke();
  }
  c.restore();
  drawTicks(c, x, y, R * .875, R * .955, 60, S * .0041, '#cfd0c9');
  drawTicks(c, x, y, R * .80, R * .955, 12, S * .0079, '#d6d6ce');
  ringPath(c, x, y, R * .915); c.strokeStyle = '#afb1aa'; c.lineWidth = S * .003; c.stroke();
  for (const [dx, dy] of [[R * .46, 0], [0, R * .46], [-R * .46, 0]])
    drawSubdial(c, x + dx, y + dy, R * .233, '#161b20', '#c5c8c6');
  for (let i = 0; i < 12; i++) {
    if (i === 0 || i === 3 || i === 6 || i === 9) continue;
    const a = (i * TAU) / 12;
    c.save(); c.translate(x + Math.sin(a) * R * .81, y - Math.cos(a) * R * .81); c.rotate(a);
    roundRectPath(c, -S * .032, -S * .092, S * .064, S * .176, S * .008);
    c.fillStyle = '#e8e6dc'; c.fill();
    c.fillStyle = '#f5efda'; c.fillRect(-S * .013, -S * .06, S * .026, S * .12);
    c.restore();
  }
  c.fillStyle = '#c9c8bd'; c.font = `600 ${Math.round(S * .085)}px Georgia, 'Times New Roman', serif`;
  c.textAlign = 'center'; c.fillText('Ω', x, y - R * .51);
}

function drawDialRoyalOak(c, S) {
  const x = S / 2, y = S / 2, R = S * 0.482;
  ringPath(c, x, y, R); c.fillStyle = '#07314f'; c.fill();
  const grad = c.createRadialGradient(x, y, 0, x, y, R);
  grad.addColorStop(0, 'rgba(31,104,146,.48)'); grad.addColorStop(.65, 'rgba(7,49,79,0)');
  grad.addColorStop(1, 'rgba(0,10,20,.35)'); c.fillStyle = grad; ringPath(c, x, y, R); c.fill();
  c.save(); ringPath(c, x, y, R * .965); c.clip();
  const step = S / 44;
  for (let row = -1; row < 46; row++) for (let col = -1; col < 46; col++) {
    const xx = col * step + ((row & 1) ? 0 : 0.0), yy = row * step;
    c.fillStyle = (row + col) & 1 ? 'rgba(38,116,156,.35)' : 'rgba(4,37,60,.25)';
    roundRectPath(c, xx + 1.4, yy + 1.4, step - 2.8, step - 2.8, 1.4); c.fill();
  }
  c.restore();
  drawTicks(c, x, y, R * .90, R * .958, 60, S * .0038, '#d6dddd');
  ringPath(c, x, y, R * .93); c.strokeStyle = '#cdd5d4'; c.lineWidth = S * .0024; c.stroke();
  for (let i = 0; i < 12; i++) {
    if (i === 3) continue;
    const a = (i * TAU) / 12;
    c.save(); c.translate(x + Math.sin(a) * R * .79, y - Math.cos(a) * R * .79); c.rotate(a);
    roundRectPath(c, -S * .025, -S * .10, S * .05, S * .19, S * .006);
    c.fillStyle = '#d1d0c4'; c.fill(); c.strokeStyle = '#7c807e'; c.lineWidth = S * .006; c.stroke();
    c.restore();
  }
  c.fillStyle = '#f1eee1'; c.fillRect(x + R * .48, y - R * .13, R * .18, R * .25);
  c.strokeStyle = '#1c2e3c'; c.lineWidth = S * .006; c.strokeRect(x + R * .48, y - R * .13, R * .18, R * .25);
  c.fillStyle = '#16202b'; c.font = `600 ${Math.round(S * .075)}px Georgia, serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('24', x + R * .58, y);
  c.fillStyle = '#d1d0c4'; c.font = `500 ${Math.round(S * .042)}px Georgia, serif`;
  c.fillText('AP', x, y - R * .62);
}

function drawDialTank(c, W, H) {
  const x = W / 2, y = H / 2;
  c.fillStyle = '#efe9da'; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#25231f'; c.lineWidth = 5;
  roundRectPath(c, W * .085, H * .07, W * .83, H * .86, 20); c.stroke();
  c.strokeStyle = 'rgba(55,48,35,.5)'; c.lineWidth = 1.5;
  roundRectPath(c, W * .1, H * .085, W * .8, H * .83, 16); c.stroke();
  // sixty minute dots on an ellipse
  for (let i = 0; i < 60; i++) {
    const a = i * TAU / 60;
    c.beginPath(); c.arc(x + Math.sin(a) * W * .405, y - Math.cos(a) * H * .39, i % 5 === 0 ? 4.2 : 2.2, 0, TAU);
    c.fillStyle = i % 5 === 0 ? '#1d1b18' : 'rgba(30,28,24,.65)'; c.fill();
  }
  const roman = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  c.fillStyle = '#1c1a17'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `600 ${Math.round(W * .078)}px Georgia, 'Times New Roman', serif`;
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12;
    c.save(); c.translate(x + Math.sin(a) * W * .35, y - Math.cos(a) * H * .335);
    if (i === 0) c.translate(0, -H * .008);
    c.fillText(roman[i], 0, 0); c.restore();
  }
}

function drawTachymeter(c, S, outer) {
  c.fillStyle = '#111214'; c.fillRect(0, 0, S, S);
  c.strokeStyle = 'rgba(224,220,205,.92)'; c.fillStyle = '#e5e1d3';
  for (let i = 0; i < 120; i++) drawTicks(c, S / 2, S / 2, S * (outer - .043), S * (outer - .012), 120, i % 5 === 0 ? S * .005 : S * .0025, '#d9d4c4');
  const vals = [400, 320, 260, 220, 190, 165, 145, 130, 115, 100, 90, 80, 70, 62, 55, 50];
  c.font = `600 ${Math.round(S * .029)}px 'Helvetica Neue', Arial`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  vals.forEach((v, i) => {
    const a = (i / (vals.length - 1)) * 1.22 * TAU - .30;
    const r = S * (outer - .085);
    c.save(); c.translate(S / 2 + Math.sin(a) * r, S / 2 - Math.cos(a) * r); c.rotate(a);
    c.fillText(String(v), 0, 0); c.restore();
  });
  c.fillStyle = '#e5e1d3'; c.beginPath(); c.arc(S / 2, S * (0.5 - outer + .145), S * .012, 0, TAU); c.fill();
}

function makeBraceletTexture(kind) {
  const W = 1024, H = 256;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  if (kind === 'leather') {
    c.fillStyle = '#1b1714'; c.fillRect(0, 0, W, H);
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(70,52,39,.5)'); g.addColorStop(.5, 'rgba(20,17,15,.4)'); g.addColorStop(1, 'rgba(0,0,0,.45)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const rand = seededRandom(77);
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = `rgba(130,105,75,${0.015 + rand() * 0.04})`;
      c.fillRect(rand() * W, rand() * H, 1 + rand() * 3, 1 + rand() * 2);
    }
    c.save(); c.strokeStyle = 'rgba(205,185,145,.6)'; c.lineWidth = 2; c.setLineDash([11, 9]);
    c.beginPath(); c.moveTo(0, H * .11); c.lineTo(W, H * .11); c.stroke();
    c.beginPath(); c.moveTo(0, H * .89); c.lineTo(W, H * .89); c.stroke();
    c.restore();
  } else {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#8f8f8a'); g.addColorStop(.5, '#c3c1b9'); g.addColorStop(1, '#8e8e8a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const rows = kind === 'oyster' ? [0, .23, .31, .69, .77, 1] : [0, .22, .29, .71, .78, 1];
    c.fillStyle = 'rgba(30,30,29,.38)';
    for (let i = 0; i < 22; i++) c.fillRect((i / 22) * W - 2, 0, 4, H);
    c.fillStyle = 'rgba(30,30,29,.72)';
    for (const y of rows) c.fillRect(0, y * H - 2, W, 4);
    c.fillStyle = 'rgba(235,232,224,.19)';
    for (let i = 0; i < 22; i++) c.fillRect((i / 22) * W + 5, H * .31 + 4, W / 22 - 10, H * .07);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3.2, 1);
  return t;
}

const braceletMaterials = {
  oyster: new THREE.MeshStandardMaterial({ map: makeBraceletTexture('oyster'), roughness: 0.26, metalness: 0.88, envMapIntensity: 0.86, side: THREE.DoubleSide }),
  royal: new THREE.MeshStandardMaterial({ map: makeBraceletTexture('royal'), roughness: 0.3, metalness: 0.86, envMapIntensity: 0.82, side: THREE.DoubleSide }),
  leather: new THREE.MeshStandardMaterial({ map: makeBraceletTexture('leather'), roughness: 0.74, metalness: 0.0, side: THREE.DoubleSide }),
};

function bandMaterial(kind) { return braceletMaterials[kind]; }

function addHand(parent, length, width, angle, mat, lumeMat, z = 10.0, outline = false) {
  const g = new THREE.Group();
  if (outline) {
    const rim = new THREE.BoxGeometry(width + 0.62, length + 0.55, 0.16);
    rim.translate(0, -length / 2 + 1.05, -0.055);
    mesh(rim, watchMaterials.ceramic, [0, 0, 0], g);
  }
  const body = new THREE.BoxGeometry(width, length, 0.22);
  body.translate(0, -length / 2 + 1.1, 0);
  mesh(body, mat, [0, 0, 0], g);
  if (lumeMat) {
    const lume = new THREE.BoxGeometry(width * 0.34, length * 0.72, 0.05);
    lume.translate(0, -length * 0.62, 0.13);
    mesh(lume, lumeMat, [0, 0, 0], g);
  }
  g.position.z = z;
  g.rotation.z = angle;
  parent.add(g);
  return g;
}

function addCrownAndPushers(wg, mat, opts = {}) {
  const crown = mesh(new THREE.CylinderGeometry(opts.crownR || 1.9, opts.crownR || 1.9, opts.crownL || 2.4, 24).rotateZ(Math.PI / 2), mat, [opts.crownX || 20.7, 0, 4.6], wg);
  if (opts.chrono) {
    for (const yy of [-5.0, 5.0]) {
      mesh(new THREE.CylinderGeometry(1.25, 1.25, 2.1, 18).rotateZ(Math.PI / 2), mat, [20.2, yy, 4.7], wg);
    }
  }
  return crown;
}

function addSteelCase(wg, mat, radius = 20.0) {
  mesh(new THREE.CylinderGeometry(radius, radius, 9.0, 64).rotateX(Math.PI / 2), mat, [0, 0, 4.5], wg);
  mesh(new THREE.TorusGeometry(radius - 0.35, 0.42, 8, 80), mat, [0, 0, 8.87], wg);
}

function addTachymeterBezel(wg, outer, inner, z, mat) {
  // The ring texture is computed from a unit square; the radial positions
  // are normalised to the outer bezel radius.
  const t = watchTexture((c, S) => {
    c.fillStyle = '#0e0f11'; c.fillRect(0, 0, S, S);
    const cx = S / 2, cy = S / 2;
    const ro = S * (0.5 - 0.015), ri = S * (0.5 * inner / outer + 0.004);
    for (let i = 0; i < 100; i++) {
      const a = i * TAU / 100;
      c.strokeStyle = 'rgba(229,224,208,.8)';
      c.lineWidth = i % 5 === 0 ? S * .006 : S * .0025;
      c.beginPath();
      c.moveTo(cx + Math.sin(a) * ro, cy - Math.cos(a) * ro);
      c.lineTo(cx + Math.sin(a) * (ro - S * .02), cy - Math.cos(a) * (ro - S * .02));
      c.stroke();
    }
    c.fillStyle = '#e5e1d3'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `600 ${Math.round(S * .026)}px 'Helvetica Neue', Arial`;
    const vals = [400, 320, 260, 220, 190, 165, 145, 130, 115, 100, 90, 80, 70, 62, 55, 50];
    vals.forEach((v, i) => {
      const a = ((i / (vals.length - 1)) * 1.1 * TAU) - .25;
      const rr = S * (.5 - .08);
      c.save(); c.translate(cx + Math.sin(a) * rr, cy - Math.cos(a) * rr); c.rotate(a);
      c.fillText(String(v), 0, 0); c.restore();
    });
  });
  const ring = mesh(new THREE.RingGeometry(inner, outer, 128), new THREE.MeshStandardMaterial({
    map: t, roughness: 0.24, metalness: 0.18, envMapIntensity: 0.5, side: THREE.DoubleSide }), [0, 0, z], wg);
  mesh(new THREE.TorusGeometry(outer - 0.3, 0.34, 8, 80), mat, [0, 0, z + 0.08], wg);
  return ring;
}

function addPillowAndBand(g, i, bandKind) {
  const pillow = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), i % 2 ? watchMaterials.pillow2 : watchMaterials.pillow);
  pillow.scale.set(data.pillow_width_mm / 2, data.pillow_depth_mm / 2, data.pillow_length_mm / 2);
  pillow.castShadow = true; pillow.receiveShadow = true;
  g.add(pillow);
  const bandGeom = new THREE.CylinderGeometry(1, 1, 20.6, 96, 1, true).rotateZ(Math.PI / 2);
  bandGeom.scale(1, data.pillow_depth_mm / 2 + 0.6, data.pillow_length_mm / 2 + 0.6);
  mesh(bandGeom, bandMaterial(bandKind), [0, 0, 0], g);
}

function addDaytona(wg) {
  addSteelCase(wg, watchMaterials.steel, 20.0);
  addTachymeterBezel(wg, 20.0, 16.1, 9.85, watchMaterials.steel);
  const dial = mesh(new THREE.CircleGeometry(16.15, 96), new THREE.MeshStandardMaterial({
    map: watchTexture(drawDialDaytona), roughness: 0.34, metalness: 0.14, envMapIntensity: 0.55 }), [0, 0, 9.3], wg);
  addHand(wg, 11.5, 1.3, 5.32, watchMaterials.hands, watchMaterials.lume, 10.0, true);
  addHand(wg, 15.3, 1.0, 1.05, watchMaterials.hands, watchMaterials.lume, 10.12, true);
  addHand(wg, 17.0, 0.32, 2.05, watchMaterials.red, null, 10.24);
  mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.35, 24).rotateX(Math.PI / 2), watchMaterials.hands, [0, 0, 10.34], wg);
  addCrownAndPushers(wg, watchMaterials.steelBright, { chrono: true, crownX: 20.6 });
}

function addSpeedmaster(wg) {
  addSteelCase(wg, watchMaterials.steel, 20.3);
  addTachymeterBezel(wg, 20.2, 16.0, 9.85, watchMaterials.steel);
  mesh(new THREE.CircleGeometry(16.1, 96), new THREE.MeshStandardMaterial({
    map: watchTexture(drawDialSpeedmaster), roughness: 0.38, metalness: 0.1, envMapIntensity: 0.45 }), [0, 0, 9.3], wg);
  addHand(wg, 11.8, 1.25, 5.30, watchMaterials.hands, watchMaterials.lume, 10.0);
  addHand(wg, 15.4, 0.95, 1.00, watchMaterials.hands, watchMaterials.lume, 10.12);
  const ch = addHand(wg, 17.1, 0.34, 2.45, watchMaterials.hands, null, 10.24);
  // The lollipop counterweight.
  mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.21, 24).rotateX(Math.PI / 2), watchMaterials.hands, [0, -14.9, 10.24], ch);
  mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.34, 24).rotateX(Math.PI / 2), watchMaterials.hands, [0, 0, 10.34], wg);
  addCrownAndPushers(wg, watchMaterials.steelBright, { chrono: true, crownX: 20.8 });
}

function addRoyalOak(wg) {
  mesh(new THREE.CylinderGeometry(19.1, 19.1, 8.5, 64).rotateX(Math.PI / 2), watchMaterials.steel, [0, 0, 4.25], wg);
  const oct = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 8 + i * Math.PI / 4;
    const px = Math.cos(a) * 20.1, py = Math.sin(a) * 20.1;
    if (i === 0) oct.moveTo(px, py); else oct.lineTo(px, py);
  }
  oct.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, 16.25, 0, TAU, true);
  oct.holes.push(hole);
  const bez = new THREE.ExtrudeGeometry(oct, { depth: 1.15, bevelEnabled: true, bevelThickness: 0.32, bevelSize: 0.32, bevelSegments: 2, curveSegments: 40 });
  mesh(bez, watchMaterials.steelBright, [0, 0, 8.7], wg);
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 8 + i * Math.PI / 4;
    const sx = Math.cos(a) * 18.2, sy = Math.sin(a) * 18.2;
    mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.34, 6).rotateX(Math.PI / 2), watchMaterials.steelBright, [sx, sy, 10.08], wg);
    mesh(new THREE.BoxGeometry(1.15, 0.17, 0.04), watchMaterials.ceramic, [sx, sy, 10.26], wg).rotation.z = a;
  }
  mesh(new THREE.CircleGeometry(16.25, 96), new THREE.MeshStandardMaterial({
    map: watchTexture(drawDialRoyalOak), roughness: 0.32, metalness: 0.15, envMapIntensity: 0.5 }), [0, 0, 9.2], wg);
  addHand(wg, 11.2, 1.1, 5.32, watchMaterials.hands, null, 9.95);
  addHand(wg, 15.0, 0.8, 1.05, watchMaterials.hands, null, 10.07);
  mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.3, 24).rotateX(Math.PI / 2), watchMaterials.hands, [0, 0, 10.2], wg);
  addCrownAndPushers(wg, watchMaterials.steel, { crownX: 20.2, crownR: 1.9 });
}

function roundedRectShape(w, h, r) {
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2 + r, -h / 2);
  sh.lineTo(w / 2 - r, -h / 2);
  sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  sh.lineTo(w / 2, h / 2 - r);
  sh.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  sh.lineTo(-w / 2 + r, h / 2);
  sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  sh.lineTo(-w / 2, -h / 2 + r);
  sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return sh;
}

function addTank(wg) {
  const sh = roundedRectShape(31.5, 43.5, 4.2);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 5.5, bevelEnabled: true, bevelThickness: 1.0, bevelSize: 1.0, bevelSegments: 3, curveSegments: 32 });
  geo.translate(0, 0, 2.2);
  mesh(geo, watchMaterials.gold, [0, 0, 0], wg);
  // Brancards — the two vertical gold rails that frame the dial.
  for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(2.4, 37, 2.2), watchMaterials.goldBright, [sx * 15.1, 0, 5.5], wg);
  mesh(new THREE.PlaneGeometry(27.2, 37.4), new THREE.MeshStandardMaterial({
    map: watchTexture(drawDialTank, 720, 1000), roughness: 0.44, metalness: 0.05, envMapIntensity: 0.55 }), [0, 0, 9.25], wg);
  addHand(wg, 11.5, 1.4, 5.32, watchMaterials.blued, null, 9.55);
  addHand(wg, 15.2, 1.05, 1.05, watchMaterials.blued, null, 9.67);
  mesh(new THREE.CylinderGeometry(1.5, 1.5, 2.3, 20).rotateZ(Math.PI / 2), watchMaterials.goldBright, [16.8, 0, 5.5], wg);
  mesh(new THREE.SphereGeometry(1.1, 20, 12), watchMaterials.blued, [18.1, 0, 5.5], wg);
}

function addWatchMockups() {
  const px = data.pillow_centre_xy_mm[0];
  const py = data.pillow_centre_xy_mm[1];
  const floorZ = data.floor_z_mm;
  data.pillow_centres_z_mm.forEach((centreWorld, i) => {
    const g = new THREE.Group();
    g.position.set(px, py, centreWorld - floorZ);
    groups.cassette.add(g);
    const kinds = ['leather', 'royal', 'leather', 'oyster'];
    addPillowAndBand(g, i, kinds[i]);
    const wg = new THREE.Group();
    wg.position.set(0, data.pillow_depth_mm / 2, 0);
    wg.rotation.x = -Math.PI / 2;
    // Looking at the front (+Y, screen right = -X), the bare local X axis
    // would mirror the dial. Flip it so numerals read normally and 3 o'clock
    // (crown, date) sits on the right as on the real watch.
    wg.scale.x = -1;
    g.add(wg);
    if (i === 3) addDaytona(wg);
    else if (i === 2) addSpeedmaster(wg);
    else if (i === 1) addRoyalOak(wg);
    else addTank(wg);
    watchGroups.push(g);
  });
}

addWatchMockups();

// ---------------------------------------------------------------------------
// Modes and camera framing
// ---------------------------------------------------------------------------
const INITIAL_DIR = new THREE.Vector3(0.62, 0.76, 0.52).normalize();
const LID_LIFT = [0, 0, 90];        // short lift-off crown cap clears the seam
const LID_ASIDE = [170, -10, 15];  // then set the cap aside, clear of the chamber
const MODE_DELTAS = {
  closed: { lid: [0, 0, 0], cassette: [0, 0, 0] },
  lid: { lid: LID_LIFT, cassette: [0, 0, 0] },
  cassette: { lid: LID_ASIDE, cassette: [0, 0, 270] },
};
let activeMode = 'closed';
let watchesOn = true;
let hasFit = false;
let pendingSteps = [];
let motion = null;
let stepHoldUntil = 0;

// Deliberate, timed stage motions. The cassette-out sequence is: lid straight
// up -> lid clear to the side -> cassette up. It takes about 5 seconds plus
// short holds, instead of a hurried one-beat slide.
const STEP_MS = { lift: 1450, aside: 1250, cassette: 1800, close: 900 };
const STEP_HOLD_MS = 220;
const easeInOutCubic = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function transitionSteps(from, to) {
  const closed = { deltas: MODE_DELTAS.closed, ms: STEP_MS.close };
  const lifted = { deltas: { lid: LID_LIFT, cassette: [0, 0, 0] }, ms: STEP_MS.lift };
  const aside = { deltas: { lid: LID_ASIDE, cassette: [0, 0, 0] }, ms: STEP_MS.aside };
  const cassette = { deltas: MODE_DELTAS.cassette, ms: STEP_MS.cassette };
  if (to === 'closed') {
    if (from === 'cassette') return [aside, closed];
    if (from === 'lid') return [closed];
    return [];
  }
  if (to === 'lid') {
    if (from === 'closed') return [lifted];
    if (from === 'cassette') return [aside, lifted];
    return [];
  }
  if (to === 'cassette') {
    if (from === 'closed') return [lifted, aside, cassette];
    if (from === 'lid') return [aside, cassette];
    return [];
  }
  return [];
}

function startStep(step) {
  const from = {}, to = {};
  for (const p of data.parts) {
    from[p.id] = groups[p.id].position.clone();
    const d = step.deltas[p.id] || [0, 0, 0];
    to[p.id] = new THREE.Vector3(d[0], d[1], p.offset_z + d[2]);
    targetPos[p.id].copy(to[p.id]);
  }
  motion = { start: performance.now(), ms: step.ms, from, to };
}

function stopMotion() {
  // Rapid mode changes settle the interrupted tween at its destination first,
  // so the next plan always starts from a known whole state.
  if (!motion) return;
  for (const p of data.parts) groups[p.id].position.copy(motion.to[p.id]);
  motion = null;
  stepHoldUntil = 0;
}

function boxForMode(mode) {
  const box = new THREE.Box3();
  for (const p of data.parts) {
    const b = baseBoxes[p.id].clone();
    const d = MODE_DELTAS[mode][p.id] || [0, 0, 0];
    b.translate(new THREE.Vector3(d[0], d[1], d[2]));
    box.union(b);
  }
  return box;
}

function fitBox(box, direction = null) {
  const center = box.getCenter(new THREE.Vector3());
  const dir = (direction || camera.position.clone().sub(controls.target)).normalize();
  const corners = [];
  for (const x of [box.min.x, box.max.x])
    for (const y of [box.min.y, box.max.y])
      for (const z of [box.min.z, box.max.z]) corners.push(new THREE.Vector3(x, y, z));
  const radius = box.getBoundingSphere(new THREE.Sphere()).radius;
  let dist = radius / Math.sin(camera.fov * DEG / 2) * 1.02;
  for (let k = 0; k < 10; k++) {
    camera.position.copy(center).addScaledVector(dir, dist);
    camera.lookAt(center);
    camera.updateMatrixWorld(true);
    camera.updateProjectionMatrix();
    let m = 0;
    for (const c of corners) {
      const p = c.clone().project(camera);
      m = Math.max(m, Math.abs(p.x), Math.abs(p.y));
    }
    if (Math.abs(m - 0.82) < 0.008) break;
    dist *= m / 0.82;
  }
  camera.position.copy(center).addScaledVector(dir, dist);
  camera.lookAt(center);
  controls.target.copy(center);
  controls.update();
  hasFit = true;
}

function setMode(mode) {
  if (!(mode in MODE_DELTAS)) return;
  stopMotion();
  const from = activeMode;
  activeMode = mode;
  const steps = transitionSteps(from, mode);
  pendingSteps = steps.slice(1);
  if (steps.length) startStep(steps[0]);
  fitBox(boxForMode(mode));
  document.querySelectorAll('#modebar button[data-mode]').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
}

function setWatches(on) {
  watchesOn = on;
  watchGroups.forEach((g) => { g.visible = on; });
  watchBtn.setAttribute('aria-pressed', String(on));
  document.getElementById('note').style.display = on ? 'none' : 'block';
}

document.querySelectorAll('#modebar button[data-mode]').forEach((b) =>
  b.addEventListener('click', () => setMode(b.dataset.mode)));
watchBtn.addEventListener('click', () => setWatches(!watchesOn));
printBtn.addEventListener('click', () => setFinish(false));
paintBtn.addEventListener('click', () => setFinish(true));
spinBtn.addEventListener('click', () => {
  controls.autoRotate = !controls.autoRotate;
  spinBtn.setAttribute('aria-pressed', String(controls.autoRotate));
});
resetBtn.addEventListener('click', () => fitBox(boxForMode(activeMode), INITIAL_DIR));

let detailsOpen = false;
function setDetails(open) {
  detailsOpen = !!open;
  document.body.classList.toggle('detailsOpen', detailsOpen);
  detailsBtn.setAttribute('aria-expanded', String(detailsOpen));
  if (detailsOpen) detailsClose.focus({ preventScroll: true });
  else if (document.activeElement === detailsClose) detailsBtn.focus({ preventScroll: true });
}
detailsBtn.addEventListener('click', () => setDetails(!detailsOpen));
detailsClose.addEventListener('click', () => setDetails(false));
scrim.addEventListener('click', () => setDetails(false));
window.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && detailsOpen) setDetails(false);
  if (ev.key === '1') setMode('closed');
  if (ev.key === '2') setMode('lid');
  if (ev.key === '3') setMode('cassette');
  if (ev.key.toLowerCase() === 'w') setWatches(!watchesOn);
  if (ev.key.toLowerCase() === 'p') setFinish(!painted);
  if (ev.key.toLowerCase() === 'r') fitBox(boxForMode(activeMode), INITIAL_DIR);
});

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  if (hasFit) fitBox(boxForMode(activeMode));
}
window.addEventListener('resize', resize);

// First paint: show the lid off, so the insert is visible immediately.
camera.position.copy(center0).addScaledVector(INITIAL_DIR, 1200);
controls.target.copy(center0);
camera.lookAt(center0);
controls.update();
resize();
setWatches(true);
setFinish(true);
setMode('cassette');
controls.update();

window.watchTower = { setMode, setWatches, setFinish, setDetails, data, camera, controls, scene };
window.__WATCH_TOWER_READY__ = true;

function syncClipping() {
  // A dynamic near plane keeps depth precision high at the far end of zoom.
  const d = camera.position.distanceTo(controls.target);
  const near = Math.max(2, Math.min(80, d * 0.012));
  if (Math.abs(near - camera.near) > 0.02) {
    camera.near = near;
    camera.updateProjectionMatrix();
  }
}

const clock = new THREE.Clock();
let frames = 0;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const now = performance.now();
  if (motion) {
    const t = Math.min(1, (now - motion.start) / motion.ms);
    const e = easeInOutCubic(t);
    for (const p of data.parts) groups[p.id].position.lerpVectors(motion.from[p.id], motion.to[p.id], e);
    if (t >= 1) {
      motion = null;
      stepHoldUntil = now + STEP_HOLD_MS;
    }
  } else if (pendingSteps.length && now >= stepHoldUntil) {
    startStep(pendingSteps.shift());
  }
  controls.update();
  syncClipping();
  renderer.render(scene, camera);
  frames++;
  if (frames === 3) {
    loadingEl.classList.add('hidden');
    document.body.classList.add('ready');
  }
}
animate();
