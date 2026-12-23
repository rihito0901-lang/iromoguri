// ねんど生きもの「モグリン」。ポーズを変えられる小さな人型の体と、体に直接描ける絵の具
import * as THREE from '../vendor/three.module.min.js';

export const TW = 320, TH = 160, BLANK = 0xcdb6dc;
// 体の部品。rect = 絵の具の画像の中で使う場所[x, y, 幅, 高さ]。腕と脚は曲がる管、頭は玉ねぎ形
const PARTS = [
  { id: 'head', rect: [0, 0, 160, 80], nu: 32, nv: 22 }, { id: 'torso', rect: [160, 0, 160, 80], nu: 26, nv: 18 },
  ...[['arm', 1], ['arm', -1], ['leg', 1], ['leg', -1]].map(([id, side], i) => ({ id, side, rect: [i * 80, 80, 80, 80], nu: 14, nv: 16 })),
];
const LEG = [[.045, .17, 0], [.05, .08, -.01], [.056, .036, .05]];
// 長さはm。arm = 肩、ひじ、手。leg = 腰、ひざ、足先(左右対称)。lie = あおむけ
export const SHAPES = [
  { id: 'stand', name: 'きをつけ', head: [0, .47, 0], torso: [0, .26, 0], arm: [[.07, .34, 0], [.13, .27, 0], [.115, .17, .01]], leg: LEG },
  { id: 'cheer', name: 'ばんざい', head: [0, .47, 0], torso: [0, .26, 0], arm: [[.07, .33, 0], [.2, .36, 0], [.17, .56, 0]], leg: LEG },
  { id: 'star', name: '大の字', head: [0, .47, 0], torso: [0, .26, 0], arm: [[.07, .33, 0], [.17, .34, 0], [.26, .39, 0]], leg: [[.045, .17, 0], [.1, .1, 0], [.16, .04, .02]] },
  { id: 'curl', name: 'まるまる', head: [0, .29, .02], torso: [0, .12, -.02], arm: [[.07, .18, 0], [.14, .12, .08], [.05, .1, .14]], leg: [[.045, .06, 0], [.075, .19, .1], [.06, .036, .11]] },
  { id: 'sit', name: 'すわる', head: [0, .325, 0], torso: [0, .118, 0], arm: [[.07, .19, 0], [.14, .13, 0], [.125, .04, .04]], leg: [[.045, .045, .02], [.055, .05, .13], [.07, .055, .22]] },
  { id: 'sleep', name: 'ねそべる', lie: true, head: [0, .47, 0], torso: [0, .26, 0], arm: [[.07, .34, 0], [.15, .29, 0], [.17, .17, 0]], leg: [[.045, .17, 0], [.055, .1, 0], [.065, .03, .01]] },
];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
function partPoint(s, part, u, v) {
  const a = u * Math.PI * 2, f = v * Math.PI, r = Math.sin(f), y = -Math.cos(f), c = Math.cos(a), q = Math.sin(a); let p;
  if (part.id === 'head') { const tip = Math.max(0, y) ** 7, k = 1 - tip * .5, o = s.head; p = [o[0] + r * c * .125 * k, o[1] + y * .112 + tip * .05, o[2] + r * q * .115 * k]; }
  else if (part.id === 'torso') { const o = s.torso, k = 1.08 - y * .16, w = Math.min(1, r * 1.15); p = [o[0] + w * c * .083 * k, o[1] + y * .118, o[2] + w * q * .066 * k]; }
  else { // 管: 3点を通る曲線に沿って太さを変える。先は手袋と長ぐつのようにふくらむ
    const L = s[part.id].map(([x, h, z]) => [x * part.side, h, z]), t = (1 - Math.cos(f)) / 2, m = 1 - t, P = i => m * m * L[0][i] + 2 * m * t * L[1][i] + t * t * L[2][i], T = unit([0, 1, 2].map(i => 2 * m * (L[1][i] - L[0][i]) + 2 * t * (L[2][i] - L[1][i]) + 1e-6));
    const n = unit(cross(part.id === 'leg' ? [1, .02, .03] : [.05, .3, 1], T)), b = cross(T, n), base = part.id === 'leg' ? .033 : .025, rad = (base + (part.id === 'leg' ? .013 : .014) * t ** 3) * Math.sqrt(Math.max(0, 1 - Math.abs(2 * t - 1) ** 8)); p = [0, 1, 2].map(i => P(i) + (n[i] * c + b[i] * q) * rad);
  }
  return s.lie ? [p[0], p[2] + s.dy, .3 - p[1]] : [p[0], p[1] + s.dy, p[2]];
}
const grid = (nu, nv, f) => { for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) f(i / (nu - 1), j / (nv - 1), i, j); };
// 格子の面の向きから法線を求める
function gridNormals(P, nu, nv, at) {
  const g = (i, j) => { const k = at(i, j) * 3; return [P[k], P[k + 1], P[k + 2]]; }, out = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const J = Math.max(1, Math.min(nv - 2, j)), a = g(i ? i - 1 : nu - 2, J), b = g(i < nu - 1 ? i + 1 : 1, J), c = g(i, J - 1), d = g(i, J + 1); out.push(unit(cross([d[0] - c[0], d[1] - c[1], d[2] - c[2]], [b[0] - a[0], b[1] - a[1], b[2] - a[2]]))); } return out;
}
const index = [], uvs = [], swing = []; let total = 0;
for (const p of PARTS) {
  p.start = total; const [x, y, w, h] = p.rect;
  grid(p.nu, p.nv, (u, v, i, j) => { uvs.push((x + .5 + u * (w - 1)) / TW, (y + .5 + v * (h - 1)) / TH); swing.push(p.side ? p.side * (p.id === 'leg' ? 1 : -.8) * (1 - Math.cos(v * Math.PI)) / 2 : 0); if (i < p.nu - 1 && j < p.nv - 1) { const a = total + j * p.nu + i, b = a + p.nu; index.push(a, b, a + 1, b, b + 1, a + 1); } }); total += p.nu * p.nv;
}
for (const s of SHAPES) {
  s.dy = 0; const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const p of PARTS) grid(p.nu, p.nv, (u, v) => partPoint(s, p, u, v).forEach((n, i) => { lo[i] = Math.min(lo[i], n); hi[i] = Math.max(hi[i], n); })); s.dy = -lo[1];
  s.half = [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, -lo[2]]; s.pos = new Float32Array(total * 3); s.nor = new Float32Array(total * 3);
  for (const p of PARTS) { grid(p.nu, p.nv, (u, v, i, j) => s.pos.set(partPoint(s, p, u, v), (p.start + j * p.nu + i) * 3)); gridNormals(s.pos, p.nu, p.nv, (i, j) => p.start + j * p.nu + i).forEach((n, k) => s.nor.set(n, (p.start + k) * 3)); }
}
export function texels(s) { // 絵の具の1粒ずつが体のどこにあり、どちらを向くか
  if (!s.tex) { s.tex = new Float32Array(TW * TH * 3); s.tn = new Float32Array(TW * TH * 3); for (const p of PARTS) { const [x, y, w, h] = p.rect, at = (i, j) => (y + j) * TW + x + i; grid(w, h, (u, v, i, j) => s.tex.set(partPoint(s, p, u, v), at(i, j) * 3)); gridNormals(s.tex, w, h, at).forEach((n, k) => s.tn.set(n, at(k % w, Math.floor(k / w)) * 3)); } } return s.tex;
}

const M = c => new THREE.MeshLambertMaterial({ color: c });
const eyeMat = M(0x261a2e), glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff }), tuftMat = M(0xff6f59), hatMat = M(0xffd23e), bandMat = M(0x2b6fd6);
const ballGeo = new THREE.SphereGeometry(1, 14, 10), tuftGeo = new THREE.TorusGeometry(.03, .011, 8, 16, 4.6);

export class Body {
  constructor() {
    this.root = new THREE.Group(); const g = this.geo = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(SHAPES[0].pos.slice(), 3)); g.setAttribute('normal', new THREE.BufferAttribute(SHAPES[0].nor.slice(), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(index); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .3, 0), .6);
    this.px = new Uint8Array(TW * TH * 4); this.tex = new THREE.DataTexture(this.px, TW, TH); this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter; this.tex.wrapS = THREE.RepeatWrapping;
    this.mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: this.tex })); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.userData.body = this; this.root.add(this.mesh);
    this.eyes = [-1, 1].map(() => { const e = new THREE.Group(), a = new THREE.Mesh(ballGeo, eyeMat), b = new THREE.Mesh(ballGeo, glintMat); a.scale.set(.014, .022, .008); b.scale.setScalar(.0048); b.position.set(.005, .008, .007); e.add(a, b); this.root.add(e); return e; });
    this.tuft = new THREE.Mesh(tuftGeo, tuftMat); this.root.add(this.tuft);
    this.hat = new THREE.Group(); const top = new THREE.Mesh(new THREE.CylinderGeometry(.2, .25, .2, 18), hatMat), brim = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, .05, 18), bandMat); top.position.y = .12; this.hat.add(top, brim); this.hat.visible = false; this.hat.scale.setScalar(.42); this.root.add(this.hat);
    this.shape = 0; this.from = 0; this.t = 1; this.ops = []; this.walk = 0; this.open = 1; this.nextBlink = 6 + Math.random() * 8; this.snaps = []; this.locked = false; this.reset();
  }
  reset(color = BLANK) { this.ops = []; this.snaps = []; this.base = color; this.flood(color); }
  flood(c) { const p = this.px, r = c >> 16, g = c >> 8 & 255, b = c & 255; for (let i = 0; i < p.length; i += 4) { p[i] = r; p[i + 1] = g; p[i + 2] = b; p[i + 3] = 255; } this.tex.needsUpdate = true; }
  /** op = [画数番号, 色] で全塗り、[画数番号, 形, x, y, z, 太さ, 色] でひと塗り(長さはmm) */
  apply(op) { this.ops.push(op); this.draw(op); }
  draw(op) {
    if (op.length === 2) return this.flood(op[1]);
    const [, si, X, Y, Z, R, c] = op, s = SHAPES[si]; if (!s) return; const t = texels(s), n = s.tn, x = X / 1000, y = Y / 1000, z = Z / 1000, r2 = (R / 1000) ** 2, p = this.px, A = c >> 16, B = c >> 8 & 255, C = c & 255, hit = []; let near = -1, best = 1e9;
    for (let i = 0; i < t.length; i += 3) { const a = t[i] - x; if (a * a > r2) continue; const b = t[i + 1] - y, d = t[i + 2] - z, q = a * a + b * b + d * d; if (q > r2) continue; hit.push(i); if (q < best) { best = q; near = i; } }
    for (const i of hit) if (n[i] * n[near] + n[i + 1] * n[near + 1] + n[i + 2] * n[near + 2] > -.25) { const k = i / 3 * 4; p[k] = A; p[k + 1] = B; p[k + 2] = C; } // 裏側へは抜けない
    this.tex.needsUpdate = true;
  }
  snapshot() { this.snaps.push(this.px.slice()); if (this.snaps.length > 12) this.snaps.shift(); }
  undo() {
    if (!this.ops.length) return false; const id = this.ops.at(-1)[0]; this.ops = this.ops.filter(o => o[0] !== id);
    const s = this.snaps.pop(); if (s) { this.px.set(s); this.tex.needsUpdate = true; } else { this.flood(this.base); for (const o of this.ops) this.draw(o); } return true;
  }
  setShape(i) { if (i === this.shape || !SHAPES[i]) return; this.from = this.shape; this.shape = i; this.t = 0; }
  setSeeker(v) { this.root.scale.setScalar(v ? 1.5 : 1); this.hat.visible = v; this.tuft.visible = !v; }
  update(dt, speed = 0) {
    const mv = speed > .2 && !this.locked; this.amp = (this.amp || 0) + ((mv ? 1 : 0) - (this.amp || 0)) * Math.min(1, dt * 12); if (this.amp < .02) this.amp = 0; this.walk += dt * speed * 4.5;
    if (this.t < 1 || !this.placed || this.amp || this.swung) {
      this.t = Math.min(1, this.t + dt * 6); const a = SHAPES[this.from], b = SHAPES[this.shape], k = this.t * this.t * (3 - 2 * this.t), P = this.geo.attributes.position, N = this.geo.attributes.normal;
      for (let i = 0; i < P.array.length; i++) { P.array[i] = a.pos[i] + (b.pos[i] - a.pos[i]) * k; N.array[i] = a.nor[i] + (b.nor[i] - a.nor[i]) * k; } this.swung = this.amp > 0; if (this.amp && this.shape < 3) { const g = Math.sin(this.walk) * .1 * this.amp; for (let i = 0; i < swing.length; i++) P.array[i * 3 + 2] += swing[i] * g; } P.needsUpdate = N.needsUpdate = true;
      const face = (u, v) => partPoint(b, PARTS[0], u, v), tip = face(0, 1), top = face(0, .93); this.eyes.forEach((e, i) => { e.position.set(...face(.25 + (i ? -.075 : .075), .5)); e.rotation.x = b.lie ? -Math.PI / 2 : 0; });
      for (const [o, p, d] of [[this.tuft, tip, .022], [this.hat, top, -.02]]) { o.position.set(p[0], p[1] + (b.lie ? 0 : d), p[2] - (b.lie ? d : 0)); o.rotation.x = b.lie ? -Math.PI / 2 : 0; } this.placed = true;
    }
    // 固定中は目を閉じるが、ときどき薄目をあけてしまう
    this.nextBlink -= dt; const blink = this.nextBlink < 0; if (this.nextBlink < -.45) this.nextBlink = 9 + Math.random() * 8;
    const want = this.locked ? (blink ? .8 : 0) : (blink && this.nextBlink > -.12 ? .05 : 1); this.open += (want - this.open) * Math.min(1, dt * 18);
    for (const e of this.eyes) { e.visible = this.open > .06; e.scale.y = Math.max(.05, this.open); }
    this.tuft.visible = !this.locked && !this.hat.visible;
    this.mesh.position.y = mv ? Math.abs(Math.sin(this.walk)) * .02 : 0;
  }
  dispose() { this.geo.dispose(); this.tex.dispose(); this.mesh.material.dispose(); this.root.removeFromParent(); }
}

/** 見る人の目 eye から見た体の点を集める。{i:絵の具番号, p:世界座標, l:体の座標} */
export function facing(state, eye, n, rnd = Math.random) {
  const s = SHAPES[state.sh], T = texels(s), N = s.tn, c = Math.cos(state.yaw), q = Math.sin(state.yaw), out = [];
  for (let k = 0; k < n * 6 && out.length < n; k++) {
    const a = PARTS[Math.floor(rnd() * PARTS.length)], [x, y, w, h] = a.rect, i = (y + Math.round(Math.acos(1 - 2 * rnd()) / Math.PI * (h - 1))) * TW + x + Math.floor(rnd() * w), l = [T[i * 3], T[i * 3 + 1], T[i * 3 + 2]], m = [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]];
    const p = new THREE.Vector3(l[0] * c + l[2] * q + state.x, l[1] + state.y, -l[0] * q + l[2] * c + state.z), nx = m[0] * c + m[2] * q, nz = -m[0] * q + m[2] * c;
    if (nx * (eye.x - p.x) + m[1] * (eye.y - p.y) + nz * (eye.z - p.z) > 0) out.push({ i, p, l });
  } return out;
}
/** なじみ度 0〜100: 体の色と、その真うしろに見える景色の色を比べる */
export function blend(world, body, state, eye, n = 24) {
  const pts = facing(state, eye, n); if (!pts.length) return 0; let sum = 0; const d = new THREE.Vector3();
  for (const { i, p } of pts) { d.copy(p).sub(eye); const L = d.length(); d.divideScalar(L); const o = p.clone().addScaledVector(d, .02), { rgb } = world.color(o, d), k = i * 4, a = body.px; const mr = (rgb[0] + a[k]) / 2, R = rgb[0] - a[k], G = rgb[1] - a[k + 1], B = rgb[2] - a[k + 2]; sum += Math.min(260, Math.sqrt((2 + mr / 256) * R * R + 4 * G * G + (2 + (255 - mr) / 256) * B * B)); }
  return Math.max(0, Math.round(100 - sum / pts.length * .46));
}
