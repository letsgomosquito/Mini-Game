// The 3D side of Cork the Kraken: barrel, holes, corks and the kraken. It knows nothing about rules or players.
import * as THREE from '../lib/three-0.160.0.module.min.js';

export const ROWS = 3, PER_ROW = 8, HOLES = ROWS * PER_ROW;
const TAU = Math.PI * 2, HALF = 1.35, UP = new THREE.Vector3(0, 1, 0);
const radius = y => 1 + 0.2 * (1 - (y / HALF) ** 2); // the barrel's bulge
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
const near = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI; // shortest way round

// Holes are numbered along the top row, then the middle, then the bottom; rows are staggered like bricks.
const holes = Array.from({ length: HOLES }, (_, i) => {
  const row = Math.floor(i / PER_ROW), angle = (i % PER_ROW + (row % 2) / 2) / PER_ROW * TAU, y = 0.72 - row * 0.72, r = radius(y);
  const tilt = 0.4 * y / HALF ** 2, normal = new THREE.Vector3(Math.sin(angle), tilt, Math.cos(angle)).normalize();
  return { angle, y, row, normal, pos: new THREE.Vector3(Math.sin(angle) * r, y, Math.cos(angle) * r), turn: new THREE.Quaternion().setFromUnitVectors(UP, normal) };
});
export const rowName = h => ['top', 'middle', 'bottom'][holes[h].row];

function woodTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), n = 18, w = 1024 / n;
  for (let i = 0; i < n; i++) {
    const l = 42 + ((i * 7) % 5) * 2.4; g.fillStyle = `hsl(${26 + (i * 5) % 7} 52% ${l}%)`; g.fillRect(i * w, 0, w + 1, 512);
    for (let k = 0; k < 9; k++) {
      const x = i * w + 5 + ((k * 37 + i * 13) % 100) / 100 * (w - 10); g.strokeStyle = `hsla(22 55% ${l - 13}% / .4)`; g.lineWidth = 1 + (k % 3) * 0.6;
      g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 5, 160, x - 5, 340, x + 3, 512); g.stroke();
    }
    g.fillStyle = 'hsl(20 50% 20%)'; g.fillRect(i * w - 2, 0, 4, 512); g.fillStyle = 'hsla(35 70% 70% / .28)'; g.fillRect(i * w + 2, 0, 3, 512);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.72, ...o });
const mesh = (geo, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };

// A tube that narrows towards its tip, for tentacles.
function tentacle(points, r0, r1, m, parent) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), seg = 28, rad = 10, g = new THREE.TubeGeometry(curve, seg, 1, rad), p = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { curve.getPointAt(i / seg, c); const r = lerp(r0, r1, (i / seg) ** 0.8); for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, v.x, v.y, v.z); } }
  g.computeVertexNormals(); const o = mesh(g, m, parent); mesh(new THREE.SphereGeometry(r1, 10, 8), m, o, ...points.at(-1)); return o;
}

function makeKraken() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const skin = mat('#7b4bd6', { roughness: 0.5 }), dark = mat('#5a32a8', { roughness: 0.6 }), white = mat('#ffffff', { roughness: 0.25 }), ink = mat('#1c1433', { roughness: 0.3 });
  const head = mesh(new THREE.SphereGeometry(0.66, 40, 30), skin, body, 0, 1.36, 0); head.scale.set(1, 1.12, 0.96);
  for (const [x, y, z, r] of [[-0.42, 1.76, 0.24, 0.07], [0.47, 1.62, 0.26, 0.055], [-0.5, 1.56, 0.26, 0.045]]) { const s = mesh(new THREE.SphereGeometry(r, 14, 10), dark, body, x, y, z); s.scale.z = 0.5; }
  const closed = new THREE.Group(), open = new THREE.Group(); body.add(closed, open);
  for (const s of [-1, 1]) {
    mesh(new THREE.SphereGeometry(0.17, 24, 18), dark, closed, s * 0.25, 1.55, 0.53);
    const lash = mesh(new THREE.TorusGeometry(0.13, 0.017, 8, 20, Math.PI * 0.8), ink, closed, s * 0.25, 1.57, 0.68); lash.rotation.z = Math.PI * 1.1; lash.rotation.x = 0.12;
    mesh(new THREE.SphereGeometry(0.22, 28, 20), white, open, s * 0.26, 1.6, 0.52);
    mesh(new THREE.SphereGeometry(0.095, 18, 14), ink, open, s * 0.24, 1.6, 0.67);
    mesh(new THREE.SphereGeometry(0.028, 10, 8), white, open, s * 0.24 + 0.035, 1.64, 0.755);
    const brow = mesh(new THREE.CapsuleGeometry(0.035, 0.2, 4, 10), dark, open, s * 0.27, 1.87, 0.55); brow.rotation.z = Math.PI / 2 + s * 0.45;
  }
  const snore = mesh(new THREE.TorusGeometry(0.05, 0.02, 8, 18), ink, closed, 0, 1.36, 0.645);
  const shout = mesh(new THREE.SphereGeometry(0.17, 24, 18), ink, open, 0, 1.24, 0.56); shout.scale.set(1.15, 1, 0.5);
  mesh(new THREE.SphereGeometry(0.09, 16, 12), mat('#ff7d9c'), open, 0, 1.17, 0.625).scale.set(1.1, 0.6, 0.4);
  // nightcap
  const cap = new THREE.Group(); body.add(cap); cap.position.set(0, 1.93, -0.04); cap.rotation.x = -0.12;
  const cloth = mat('#27b7c9', { roughness: 0.95 }), wool = mat('#fff6e0', { roughness: 1 });
  const cone = tentacle([[0, 0.02, 0], [0.02, 0.26, 0], [0.2, 0.45, 0.02], [0.47, 0.4, 0.06], [0.62, 0.2, 0.1]], 0.37, 0.07, cloth, cap); cone.castShadow = true;
  mesh(new THREE.TorusGeometry(0.37, 0.085, 12, 32), wool, cap, 0, 0.02, 0).rotation.x = Math.PI / 2;
  mesh(new THREE.SphereGeometry(0.12, 18, 14), wool, cap, 0.63, 0.1, 0.1);
  // arms resting over the rim while asleep, and the ones that spring out
  const rest = new THREE.Group(), arms = new THREE.Group(); root.add(rest); body.add(arms);
  for (const a of [0.62, 1.75, 2.75, 3.75, 4.7, 5.65]) { const t = tentacle([[0, 1.0, 0.6], [0, 1.33, 0.76], [0, 1.52, 0.97], [0.03, 1.36, 1.16], [0.09, 1.16, 1.17], [0.17, 1.12, 1.2]], 0.15, 0.05, skin, rest); t.rotation.y = a; }
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU, up = Math.cos(a) > 0.5 ? -0.3 : i % 2 ? 0.5 : 0.1, t = tentacle([[0, 1.0, 0.3], [0, 0.72, 0.62], [0, 0.62 + up * 0.5, 0.95], [0.05, 0.85 + up, 1.22], [0.12, 1.12 + up, 1.2], [0.14, 1.16 + up, 1.06]], 0.17, 0.045, skin, arms); t.rotation.y = a; }
  arms.visible = open.visible = false;
  return { root, body, closed, open, cap, rest, arms, snore };
}

export class BarrelScene {
  constructor(stage, { onHole }) {
    this.stage = stage; this.onHole = onHole; this.jobs = new Set(); this.yaw = 0.3; this.vel = 0; this.goal = null; this.tilt = 0.24; this.lift = 0; this.idle = true; this.canPick = false;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap; stage.append(this.renderer.domElement);
    const sc = this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    sc.add(new THREE.HemisphereLight('#fff7e6', '#c98a3a', 1.9));
    const sun = new THREE.DirectionalLight('#fff4dc', 2.6); sun.position.set(-3.5, 6, 4.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
    Object.assign(sun.shadow.camera, { left: -3.5, right: 3.5, top: 5, bottom: -3, near: 1, far: 16 }); sc.add(sun);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.2 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -HALF; floor.receiveShadow = true; sc.add(floor);
    this.rig = new THREE.Group(); sc.add(this.rig); this.barrel = new THREE.Group(); this.rig.add(this.barrel);
    this.buildBarrel(); this.kraken = makeKraken(); this.rig.add(this.kraken.root); this.buildDrops();
    this.corks = Array(HOLES).fill(null); this.selected = -1;
    this.bind(); new ResizeObserver(() => this.resize()).observe(stage); this.resize();
    this.last = performance.now(); this.renderer.setAnimationLoop(t => this.frame(t));
  }
  buildBarrel() {
    const outer = Array.from({ length: 33 }, (_, i) => { const y = -HALF + i / 32 * 2 * HALF; return new THREE.Vector2(radius(y), y); });
    this.shell = mesh(new THREE.LatheGeometry(outer, 72), new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.8 }), this.barrel);
    const pale = mat('#b9793f'), iron = mat('#4b5568', { metalness: 0.55, roughness: 0.42 });
    mesh(new THREE.LatheGeometry([[1, HALF], [0.98, HALF + 0.03], [0.9, HALF + 0.03], [0.88, HALF]].map(p => new THREE.Vector2(...p)), 72), pale, this.barrel);
    mesh(new THREE.CylinderGeometry(0.88, 0.95, 0.6, 48, 1, true), mat('#5b3418', { side: THREE.BackSide }), this.barrel, 0, HALF - 0.3, 0);
    this.water = mesh(new THREE.CircleGeometry(0.93, 48), mat('#1b8f9e', { roughness: 0.15 }), this.barrel, 0, HALF - 0.24, 0); this.water.rotation.x = -Math.PI / 2;
    for (const y of [1.13, 0.36, -0.36, -1.13]) {
      const pts = [-0.065, -0.05, 0.05, 0.065].map((d, i) => new THREE.Vector2(radius(y + d) + (i % 3 ? 0.032 : 0), y + d)); mesh(new THREE.LatheGeometry(pts, 72), iron, this.barrel);
      for (let i = 0; i < 2; i++) { const a = 0.4 + i * 0.13, r = radius(y) + 0.035; mesh(new THREE.SphereGeometry(0.025, 10, 8), iron, this.barrel, Math.sin(a) * r, y, Math.cos(a) * r); }
    }
    const black = new THREE.MeshBasicMaterial({ color: '#1d0f06' }), rim = mat('#5a3114'), disc = new THREE.CircleGeometry(0.135, 28), ring = new THREE.TorusGeometry(0.142, 0.026, 10, 32), ball = new THREE.SphereGeometry(0.27, 8, 6);
    this.targets = [];
    holes.forEach((h, i) => {
      const g = new THREE.Group(); g.position.copy(h.pos).addScaledVector(h.normal, 0.012); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), h.normal);
      const d = new THREE.Mesh(disc, black); d.position.z = 0.004; g.add(d); mesh(ring, rim, g); this.barrel.add(g);
      const t = new THREE.Mesh(ball, black); t.visible = false; t.position.copy(h.pos); t.userData.hole = i; this.barrel.add(t); this.targets.push(t); // generous tap area
    });
    this.halo = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.032, 12, 40), new THREE.MeshBasicMaterial({ color: '#fff' })); this.halo.visible = false; this.barrel.add(this.halo);
  }
  buildDrops() {
    this.drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 10, 8), mat('#49c4d6', { roughness: 0.15 }), 46); this.drops.visible = false; this.drops.frustumCulled = false; this.rig.add(this.drops);
  }
  makeCork(color) {
    const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.165, 0.118, 0.34, 26), mat('#e2b67c', { roughness: 0.95 }), g);
    mesh(new THREE.CylinderGeometry(0.172, 0.172, 0.075, 26), mat(color, { roughness: 0.45 }), g, 0, 0.2, 0); return g;
  }
  place(cork, h, out) { const o = holes[h]; cork.position.copy(o.pos).addScaledVector(o.normal, out); cork.quaternion.copy(o.turn); }

  // ----- Controls -----
  bind() {
    const el = this.renderer.domElement; let d = null; const pts = new Set();
    el.addEventListener('pointerdown', e => { pts.add(e.pointerId); if (pts.size > 1) { d = null; return; } d = { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, moved: false, t: performance.now() }; this.vel = 0; });
    addEventListener('pointermove', e => {
      if (!d || !pts.has(e.pointerId)) return;
      if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7) return;
      const dx = e.clientX - d.px, dt = Math.max(8, performance.now() - d.t), k = Math.PI / Math.max(260, Math.min(el.clientWidth, el.clientHeight) * 0.9);
      if (!d.moved) { d.moved = true; d.px = e.clientX; d.py = e.clientY; d.t = performance.now(); return; }
      this.goal = null; this.idle = false; this.dragged = performance.now(); this.yaw += dx * k; this.vel = lerp(this.vel, dx * k / dt * 1000, 0.5);
      this.tilt = clamp(this.tilt + (e.clientY - d.py) * 0.004, 0.02, 0.75); d.px = e.clientX; d.py = e.clientY; d.t = performance.now();
    });
    const up = e => {
      pts.delete(e.pointerId); if (!d) return; const was = d; d = null;
      if (was.moved) { if (performance.now() - was.t > 90) this.vel = 0; return; }
      if (e.type === 'pointerup' && e.target === el) { const h = this.hit(e); if (h >= 0) this.onHole(h); }
    };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  hit(e) {
    const r = this.renderer.domElement.getBoundingClientRect(), ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), this.camera);
    const wall = ray.intersectObject(this.shell)[0]; if (!wall) return -1;
    const p = this.barrel.worldToLocal(wall.point.clone()); let best = -1, dist = 0.27;
    holes.forEach((h, i) => { const q = h.pos.distanceTo(p); if (q < dist) { dist = q; best = i; } }); return best;
  }
  // Next free hole in a direction, for keyboard players.
  step(from, dx, dy, taken) {
    if (from < 0) { const f = this.front(taken); return f; }
    const a = holes[from]; let best = -1, score = 1e9;
    holes.forEach((h, i) => {
      if (i === from || taken.has(i)) return; const da = near(h.angle - a.angle), dr = h.row - a.row;
      const s = dx ? (Math.sign(da) === dx && Math.abs(da) > 0.05 ? Math.abs(da) + Math.abs(dr) * 2 : 1e9) : (Math.sign(dr) === dy ? Math.abs(dr) * 2 + Math.abs(da) : 1e9);
      if (s < score) { score = s; best = i; }
    });
    return best < 0 ? from : best;
  }
  front(taken) { let b = -1, s = 9; holes.forEach((h, i) => { const d = Math.abs(near(h.angle + this.yaw)) + Math.abs(h.row - 1) * 0.6; if (!taken.has(i) && d < s) { s = d; b = i; } }); return b; }

  // ----- What the game tells the scene to show -----
  select(h, color) {
    this.selected = h; this.halo.visible = h >= 0; if (this.ghost) { this.barrel.remove(this.ghost); this.ghost = null; }
    if (h < 0) return;
    const o = holes[h]; this.halo.position.copy(o.pos).addScaledVector(o.normal, 0.04); this.halo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), o.normal); this.halo.material.color.set(color);
    this.ghost = this.makeCork(color); this.barrel.add(this.ghost); this.place(this.ghost, h, 0.62);
  }
  focus(h, force) { if (force || performance.now() - (this.dragged || 0) > 1500) { this.goal = -holes[h].angle; this.vel = 0; this.idle = false; } }
  clear() { this.corks.forEach(c => c && this.barrel.remove(c)); this.corks.fill(null); this.select(-1); }
  reset(plugs, popped) { // jump straight to a position, with no animation
    this.jobs.clear(); this.clear(); this.shake = 0; this.barrel.scale.setScalar(1); this.barrel.position.y = 0; this.drops.visible = false;
    for (const [h, color] of plugs) { const c = this.corks[h] = this.makeCork(color); this.barrel.add(c); this.place(c, h, 0.02); }
    this.pose(popped ? 1 : 0); if (popped) { this.kraken.body.position.y = 0.62; this.lift = 1; } else this.lift = 0;
  }
  pose(awake) {
    const k = this.kraken; this.awake = !!awake; k.closed.visible = k.rest.visible = !awake; k.open.visible = k.arms.visible = !!awake; k.cap.visible = !awake; k.cap.position.set(0, 1.93, -0.04); k.cap.rotation.set(-0.12, 0, 0); k.body.position.y = 0; k.body.scale.setScalar(1); k.body.rotation.set(0, 0, 0);
  }
  async plug(h, color, onThud = () => {}) {
    this.focus(h, true); this.select(h, color); await this.tween(420, () => {});
    const c = this.corks[h] = this.makeCork(color); this.select(-1); this.barrel.add(c);
    await this.tween(300, t => this.place(c, h, lerp(0.62, 0.02, t * t))); onThud();
    await this.tween(calm ? 500 : 1050, t => { this.shake = t < 0.75 ? 0.35 + t : 0; }); this.shake = 0; // will it, won't it?
  }
  async pop() {
    const k = this.kraken; this.pose(1); k.cap.visible = true; this.splash(); this.goal = null; this.vel = 0;
    await this.tween(950, t => {
      k.body.position.y = 4 * 1.75 * t * (1 - t) + 0.62 * t; k.body.scale.set(lerp(0.75, 1, Math.min(1, t * 4)), lerp(1.3, 1, Math.min(1, t * 2)), lerp(0.75, 1, Math.min(1, t * 4)));
      this.lift = Math.min(1, t * 3); k.cap.position.set(1.7 * t, 1.93 + 2.6 * t - 2.6 * t * t, -0.04 - 0.9 * t); k.cap.rotation.set(-3 * t, 0, -7 * t);
    });
    k.cap.visible = false; await this.tween(650, t => { k.body.position.y = 0.62 + Math.sin(t * Math.PI * 3) * 0.12 * (1 - t); });
  }
  splash() {
    const n = this.drops.count, m = new THREE.Matrix4(), v = Array.from({ length: n }, () => { const a = Math.random() * TAU, s = 0.8 + Math.random() * 1.7; return [Math.cos(a) * s, 3 + Math.random() * 3.6, Math.sin(a) * s, 0.5 + Math.random() * 1.2]; });
    this.drops.visible = true;
    this.tween(1500, t => { const s = t * 1.5; v.forEach(([x, y, z, r], i) => { const h = HALF - 0.2 + y * s - 5.2 * s * s; m.makeScale(r, r, r).setPosition(x * s, h, z * s); if (h < -HALF) m.makeScale(0, 0, 0); this.drops.setMatrixAt(i, m); }); this.drops.instanceMatrix.needsUpdate = true; }).then(() => { this.drops.visible = false; });
  }
  async fresh() { // roll in a new barrel
    this.reset([], false); this.vel = calm ? 0 : 7;
    await this.tween(520, t => { const s = smooth(Math.min(1, t * 1.15)); this.rig.position.y = calm ? 0 : (1 - s) * 5; }); this.rig.position.y = 0;
  }
  tween(ms, fn) { return new Promise(done => this.jobs.add({ ms, fn, done, start: null })); }

  // ----- Drawing -----
  resize() {
    const w = this.stage.clientWidth, h = this.stage.clientHeight; if (!w || !h) return;
    this.renderer.setSize(w, h); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); if (this.last) this.draw();
  }
  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000), t = now / 1000; this.last = now;
    for (const j of [...this.jobs]) { j.start ??= now; const p = Math.min(1, (now - j.start) / j.ms); j.fn(p); if (p >= 1) { this.jobs.delete(j); j.done(); } }
    if (this.goal !== null) { const d = near(this.goal - this.yaw); this.yaw += d * (1 - Math.exp(-dt * 9)); if (Math.abs(d) < 0.003) this.goal = null; }
    else { this.yaw += (this.idle && !calm ? 0.25 : this.vel) * dt; this.vel *= Math.exp(-dt * 3.2); }
    this.barrel.rotation.y = this.yaw; const s = this.shake || 0;
    this.rig.rotation.z = calm ? 0 : Math.sin(t * 47) * 0.022 * s; this.rig.rotation.x = calm ? 0 : Math.sin(t * 39) * 0.014 * s;
    const k = this.kraken, b = Math.sin(t * 1.7);
    if (!this.awake) { k.body.position.y = b * 0.03 + s * 0.03; k.body.scale.set(1 + b * 0.012, 1 + b * 0.022, 1 + b * 0.012); k.snore.scale.setScalar(1 + b * 0.35); k.body.rotation.z = Math.sin(t * 0.8) * 0.03; }
    else { k.body.rotation.z = Math.sin(t * 5) * 0.035; k.arms.rotation.y = Math.sin(t * 2.2) * 0.1; k.arms.scale.y = 1 + Math.sin(t * 6) * 0.04; }
    if (this.halo.visible) this.halo.scale.setScalar(1 + Math.sin(t * 6) * 0.07);
    if (this.ghost) this.place(this.ghost, this.selected, 0.6 + Math.sin(t * 5) * 0.05);
    this.draw();
  }
  draw() {
    this.zoom = lerp(this.zoom ?? this.lift, this.lift, 0.09); const z = this.zoom, high = lerp(4.35, 5.5, z), wide = 3.05, f = Math.tan(this.camera.fov * Math.PI / 360);
    const dist = Math.max(high / (2 * f), wide / (2 * f * this.camera.aspect)) + 1.1, y = lerp(0.5, 0.98, z), a = this.tilt;
    this.camera.position.set(0, y + Math.sin(a) * dist, Math.cos(a) * dist); this.camera.lookAt(0, y, 0); this.renderer.render(this.scene, this.camera);
  }
}
