// 小さな記号風の人「モグリン」。体型とポーズを選べ、体に直接色を塗れる
import * as THREE from '../vendor/three.module.min.js';
import { bucket } from './bucket.js';

export const TW = 480, TH = 240, BLANK = 0xcdb6dc;
// 体の部品。rect = 絵の具の画像の中で使う場所[x, y, 幅, 高さ]
const PARTS = [
  { id: 'head', rect: [0, 0, 240, 120], nu: 28, nv: 18 }, { id: 'torso', rect: [240, 0, 240, 120], nu: 32, nv: 18 },
  ...[['arm', 1], ['arm', -1], ['leg', 1], ['leg', -1]].map(([id, side], i) => ({ id, side, rect: [i * 120, 120, 120, 120], nu: 14, nv: 16 })),
];
const K = .66; // 下の寸法にかける倍率。ふつう体型で身長およそ37cm
/** かくれる人の当たり判定(m)。WIDE = 半径のめやす、TALL = 高さ、STEP = 登れる段 */
export const WIDE = .114, TALL = .45, STEP = .16;
// 体型。tall = 縦の伸び、top/bottom = 胴の上下の半分の幅、deep = 厚みの半分、n = 角ばり具合(2で丸)
export const TYPES = [
  { name: 'ふつう', tall: 1, top: .085, bottom: .066, deep: .036, n: 4, head: .066, hn: 2, arm: .022, leg: .029 },
  { name: 'ほそなが', tall: 1.22, top: .054, bottom: .046, deep: .03, n: 3, head: .05, hn: 2, arm: .016, leg: .021 },
  { name: 'まんまる', tall: .82, top: .1, bottom: .125, deep: .07, n: 2, head: .074, hn: 2, arm: .025, leg: .032 },
  { name: 'さんかく', tall: 1, top: .04, bottom: .14, deep: .036, n: 4, head: .062, hn: 2, arm: .02, leg: .026 },
  { name: 'しかく', tall: .95, top: .11, bottom: .11, deep: .042, n: 10, head: .066, hn: 7, arm: .027, leg: .036 },
];
export const POSES = ['きをつけ', 'ばんざい', '大の字', 'まるまる', 'すわる', 'ねそべる'];
function build(t, i) { // 体型とポーズから関節の位置を決める。平たいポーズは背中側をそろえ、壁や床にぴったりつく
  const L = .2 * t.tall, h = .11 * t.tall, low = i === 3 || i === 4, T = low ? h : L + h - .012, S = T + h - .032, X = t.top + t.arm * .7, H = Math.min(.05, t.bottom * .55), R = t.head, a = low ? 0 : t.arm, l = low ? 0 : t.leg;
  const s = { t, pose: i, lie: i === 5, torso: [0, T, low ? 0 : t.deep], h, head: [0, T + h + R + (low ? .004 : .014), low ? (i === 3 ? .025 : 0) : R] };
  s.arm = [[[X, S, a], [X + .022, S - .09, a], [X + .026, S - .19, a]], [[X, S, a], [X + .05, S + .07, a], [X + .055, S + .2, a]], [[X, S, a], [X + .09, S + .02, a], [X + .17, S + .07, a]], [[X, S, 0], [X + .04, S - .07, .08], [X - .03, S - .08, .13]], [[X, S, 0], [X + .035, S * .5, 0], [X + .035, .024, .02]], [[X, S, a], [X + .05, S - .08, a], [X + .07, S - .17, a]]][i];
  s.leg = [0, 1, 5].includes(i) ? [[H, L, l], [H + .002, L / 2, l], [H + .004, 0, l]] : i === 2 ? [[H, L, l], [H + .05, L / 2, l], [H + .11, 0, l]] : i === 3 ? [[H, t.leg, .01], [H + .012, .24, .11], [H, t.leg, .13]] : [[H, t.leg, 0], [H, t.leg, .1], [H + .01, t.leg, .21]]; return s;
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
const sq = (c, q, n) => 1 / (Math.abs(c) ** n + Math.abs(q) ** n) ** (1 / n);
function partPoint(s, part, u, v) {
  const a = u * Math.PI * 2, f = v * Math.PI, r = Math.sin(f), y = -Math.cos(f), c = Math.cos(a), q = Math.sin(a), t = s.t; let p;
  if (part.id === 'head') { const n = t.hn, o = s.head, k = t.head * sq(1, 0, n) / (Math.abs(r * c) ** n + Math.abs(y) ** n + Math.abs(r * q) ** n) ** (1 / n); p = [o[0] + r * c * k, o[1] + y * k, o[2] + r * q * k]; }
  else if (part.id === 'torso') { const o = s.torso, e = t.n > 2 ? 6 : 2.2, w = (1 - Math.min(1, Math.abs(y)) ** e) ** (1 / e) * sq(c, q, t.n), W = t.bottom + (t.top - t.bottom) * (y + 1) / 2; p = [o[0] + c * w * W, o[1] + y * s.h, o[2] + q * w * t.deep]; }
  else { // 3点を通る曲線に沿った、太さのそろった棒。q の符号で面の表が外を向く
    const L = s[part.id].map(([x, h, z]) => [x * part.side, h, z]), g = (1 - Math.cos(f)) / 2, m = 1 - g, P = i => m * m * L[0][i] + 2 * m * g * L[1][i] + g * g * L[2][i], T = unit([0, 1, 2].map(i => 2 * m * (L[1][i] - L[0][i]) + 2 * g * (L[2][i] - L[1][i]) + 1e-6));
    const n = unit(cross(part.id === 'leg' ? [1, .02, .03] : [.05, .3, 1], T)), b = cross(T, n), rad = t[part.id] * Math.sqrt(Math.max(0, 1 - Math.abs(2 * g - 1) ** 10)); p = [0, 1, 2].map(i => P(i) + (n[i] * c - b[i] * q) * rad);
  }
  p = s.lie ? [p[0], p[2], .3 * t.tall - p[1]] : p; return [p[0] * K, p[1] * K + s.dy, p[2] * K + s.dz];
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
/** 形の番号 = 体型 * 6 + ポーズ。重い計算は初めて使うときに行う */
export const SHAPES = TYPES.flatMap(t => POSES.map((_, i) => {
  const s = build(t, i); s.dz = i < 3 ? -t.deep * K : 0; let made; // 胴の真ん中を軸に回るよう、前後の位置をそろえる
  const make = () => made ||= (() => {
    s.dy = 0; const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const p of PARTS) grid(p.nu, p.nv, (u, v) => partPoint(s, p, u, v).forEach((n, i) => { lo[i] = Math.min(lo[i], n); hi[i] = Math.max(hi[i], n); })); s.dy = -lo[1];
    const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3);
    for (const p of PARTS) { grid(p.nu, p.nv, (u, v, i, j) => pos.set(partPoint(s, p, u, v), (p.start + j * p.nu + i) * 3)); gridNormals(pos, p.nu, p.nv, (i, j) => p.start + j * p.nu + i).forEach((n, k) => nor.set(n, (p.start + k) * 3)); }
    return { pos, nor, half: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, -lo[2]] }; // half[2] は背中までの長さ
  })();
  for (const k of ['pos', 'nor', 'half']) Object.defineProperty(s, k, { get: () => make()[k] }); return s;
}));
/** そのポーズの高さ(m)。低い所に入れるかどうかに使う */
export const high = i => SHAPES[i].half[1] * 2 + .012;
/** 体の外形。世界の向き (x, z) へ、体の中心からどこまで出ているか(m) */
export function reach(i, yaw, x, z) {
  const s = SHAPES[i]; if (!s.out) { const P = s.pos; s.out = Array.from({ length: 72 }, (_, k) => { const c = Math.cos(k * Math.PI / 36), q = Math.sin(k * Math.PI / 36); let m = -9; for (let n = 0; n < P.length; n += 3) m = Math.max(m, P[n] * c + P[n + 2] * q); return m; }); }
  const c = Math.cos(yaw), q = Math.sin(yaw), a = (Math.atan2(x * q + z * c, x * c - z * q) / Math.PI * 36 + 72) % 72, k = Math.floor(a); return s.out[k] + (s.out[(k + 1) % 72] - s.out[k]) * (a - k);
}
/** 正面から見た影絵のボタン画像 */
export function icon(i, size = 72) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), P = SHAPES[i].pos, lie = SHAPES[i].lie, k = size * 2; c.width = c.height = size; g.fillStyle = g.strokeStyle = '#2b1c33';
  g.beginPath(); for (let n = 0; n < index.length; n += 3) { for (let m = 0; m < 3; m++) { const q = index[n + m] * 3, x = size / 2 + (lie ? P[q + 2] : P[q]) * k, y = lie ? size / 2 + P[q] * k : size * .95 - P[q + 1] * k; m ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); } g.fill('nonzero'); g.stroke(); return c;
}
const CUBE = .024, cube = (a, b, c) => (a + 50) * 1e4 + (b + 50) * 100 + c + 50;
export function texels(s) { s.half; // 絵の具の1粒ずつが体のどこにあり、どちらを向くか。塗るときに近くの粒だけ見られるよう、24mmのます目にも分けておく
  if (!s.tex) {
    const X = s.tex = new Float32Array(TW * TH * 3), N = s.tn = new Float32Array(TW * TH * 3);
    for (const p of PARTS) {
      const [x, y, w, h] = p.rect, at = (i, j) => ((y + j) * TW + x + i) * 3; grid(w, h, (u, v, i, j) => X.set(partPoint(s, p, u, v), at(i, j)));
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const J = Math.max(1, Math.min(h - 2, j)), a = at(i ? i - 1 : w - 2, J), b = at(i < w - 1 ? i + 1 : 1, J), c = at(i, J - 1), d = at(i, J + 1), o = at(i, j), e = X[d] - X[c], f = X[d + 1] - X[c + 1], g = X[d + 2] - X[c + 2], k = X[b] - X[a], l = X[b + 1] - X[a + 1], m = X[b + 2] - X[a + 2];
        const nx = f * m - g * l, ny = g * k - e * m, nz = e * l - f * k, L = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; N[o] = nx / L; N[o + 1] = ny / L; N[o + 2] = nz / L;
      }
    }
    const M = s.cubes = new Map(); for (let i = 0; i < X.length; i += 3) { const k = cube(Math.floor(X[i] / CUBE), Math.floor(X[i + 1] / CUBE), Math.floor(X[i + 2] / CUBE)), q = M.get(k); q ? q.push(i) : M.set(k, [i]); }
  } return s.tex;
}

const M = c => new THREE.MeshLambertMaterial({ color: c });
const hatMat = M(0xffd23e), bandMat = M(0x2b6fd6);
const spot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(30,15,40,.55)'); r.addColorStop(1, 'rgba(30,15,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); })(), soft = Object.assign(spot.clone(), { opacity: .5 }), spotGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

/** 体に落ちる影は、体のない時に焼いた影の画像(still)から読む。自分の影で体が暗くならず、机の下などの暗さだけが体に乗る */
export const still = { value: null }, SEEK = 2.275; // SEEK = さがす人の大きさ(かくれる人の何倍か)
const lit = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); lit.needsUpdate = true; still.value = lit;
export const setStill = t => { still.value = t || lit; };
function skin(map) {
  const m = new THREE.MeshLambertMaterial({ map }); m.onBeforeCompile = s => { s.uniforms.stillMap = still; s.fragmentShader = 'uniform sampler2D stillMap;\n' + s.fragmentShader.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('directionalShadowMap[ i ]', 'stillMap')); }; return m;
}
const Y = new THREE.Vector3(0, 1, 0), turnQ = new THREE.Quaternion();
/** まっすぐ上を up へ傾ける回転 */
export const tilt = up => new THREE.Quaternion().setFromUnitVectors(Y, up);

export class Body {
  constructor() {
    this.root = new THREE.Group(); const g = this.geo = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(SHAPES[0].pos.slice(), 3)); g.setAttribute('normal', new THREE.BufferAttribute(SHAPES[0].nor.slice(), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(index); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .18, 0), .48);
    this.px = new Uint8Array(TW * TH * 4); this.tex = new THREE.DataTexture(this.px, TW, TH); this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter; this.tex.wrapS = THREE.RepeatWrapping;
    this.mesh = new THREE.Mesh(g, skin(this.tex)); this.mesh.receiveShadow = true; this.mesh.userData.body = this; this.root.add(this.mesh);
    this.spot = new THREE.Mesh(spotGeo, spot); this.spot.position.y = .0015; this.root.add(this.spot);
    this.hat = new THREE.Group(); const top = new THREE.Mesh(new THREE.CylinderGeometry(.2, .25, .2, 18), hatMat), brim = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, .05, 18), bandMat); top.position.y = .12; this.hat.add(top, brim); this.hat.visible = false; this.hat.scale.setScalar(.3 * K); this.root.add(this.hat);
    this.shape = 0; this.from = 0; this.t = 1; this.ops = []; this.walk = 0; this.shake = 0; this.shaking = this.tight = false; this.air = 0; this.snaps = []; this.locked = false; this.flat = 0; this.face = null; this.up = new THREE.Vector3(0, 1, 0); this.reset();
  }
  reset(color = BLANK) { this.ops = []; this.snaps = []; this.base = color; this.flood(color); }
  flood(c) { const p = this.px, r = c >> 16, g = c >> 8 & 255, b = c & 255; for (let i = 0; i < p.length; i += 4) { p[i] = r; p[i + 1] = g; p[i + 2] = b; p[i + 3] = 255; } this.tex.needsUpdate = true; }
  /** op = [画数番号, 色] で全塗り、[画数番号, 形, x, y, z, 太さ, 色] でひと塗り(長さは0.1mm)。うしろに x, y, z を足すと、そこまでの線になる */
  apply(op) { this.ops.push(op); this.draw(op); }
  draw(op) {
    if (op.length === 2) return this.flood(op[1]);
    const [, si, X, Y, Z, R, c, X2 = X, Y2 = Y, Z2 = Z] = op, s = SHAPES[si]; if (!s) return; const t = texels(s), n = s.tn, x = X / 1e4, y = Y / 1e4, z = Z / 1e4, ux = X2 / 1e4 - x, uy = Y2 / 1e4 - y, uz = Z2 / 1e4 - z, uu = ux * ux + uy * uy + uz * uz, r = R / 1e4, r2 = r * r, p = this.px, A = c >> 16, B = c >> 8 & 255, C = c & 255, hit = [], far = []; let near = -1, best = 1e9;
    const lo = [x + Math.min(0, ux), y + Math.min(0, uy), z + Math.min(0, uz)].map(v => Math.floor((v - r) / CUBE)), hi = [x + Math.max(0, ux), y + Math.max(0, uy), z + Math.max(0, uz)].map(v => Math.floor((v + r) / CUBE));
    for (let a = lo[0]; a <= hi[0]; a++) for (let b = lo[1]; b <= hi[1]; b++) for (let d = lo[2]; d <= hi[2]; d++) for (const i of s.cubes.get(cube(a, b, d)) || []) {
      const e = t[i] - x, f = t[i + 1] - y, g = t[i + 2] - z, k = uu ? Math.max(0, Math.min(1, (e * ux + f * uy + g * uz) / uu)) : 0, q = (e - k * ux) ** 2 + (f - k * uy) ** 2 + (g - k * uz) ** 2; if (q > r2) continue; hit.push(i); far.push(q); if (q < best) { best = q; near = i; }
    }
    const thin = r < .0076; // 細い線は、ふちまでしっかり塗る
    hit.forEach((i, h) => { if (n[i] * n[near] + n[i + 1] * n[near + 1] + n[i + 2] * n[near + 2] <= -.25) return; // 裏側へは抜けない。ふちは少しだけ混ぜてなめらかにする
      const k = i / 3 * 4, m = Math.min(1, (1 - Math.sqrt(far[h] / r2)) * (thin ? 3 : 6) + (thin ? .4 : .15)); p[k] = Math.round(p[k] + (A - p[k]) * m); p[k + 1] = Math.round(p[k + 1] + (B - p[k + 1]) * m); p[k + 2] = Math.round(p[k + 2] + (C - p[k + 2]) * m); });
    this.tex.needsUpdate = true;
  }
  snapshot() { this.snaps.push(this.px.slice()); if (this.snaps.length > 12) this.snaps.shift(); }
  undo() {
    if (!this.ops.length) return false; const id = this.ops.at(-1)[0]; this.ops = this.ops.filter(o => o[0] !== id);
    const s = this.snaps.pop(); if (s) { this.px.set(s); this.tex.needsUpdate = true; } else { this.flood(this.base); for (const o of this.ops) this.draw(o); } return true;
  }
  setShape(i) { if (i === this.shape || !SHAPES[i]) return; this.from = this.shape; this.shape = i; this.t = 0; }
  setSeeker(v) { this.root.scale.setScalar(v ? SEEK : 1); this.hat.visible = v; if (v && !this.pail) { this.pail = bucket(); this.pail.scale.setScalar(.51); this.root.add(this.pail); this.placed = false; } if (this.pail) this.pail.visible = v; }
  /** 固まっている間、体の光の当たり方をまわりの面にそろえる。n = 触れている壁や床の向き(世界の x, y, z)、yaw = 体の向き。low より下は、うしろに床が見えるので床にそろえる */
  blendInto(n, yaw, low = 0) { this.edge = low; n = new THREE.Vector3(...n).applyQuaternion(tilt(this.up).invert()).toArray(); const c = Math.cos(yaw), q = Math.sin(yaw); this.face = [n[0] * c - n[2] * q, n[1], n[0] * q + n[2] * c]; this.placed = false; }
  /** 体の向き。斜面では、足もとの面の向き up に合わせて傾ける */
  stand(yaw) { this.root.quaternion.copy(tilt(this.up)).multiply(turnQ.setFromAxisAngle(Y, yaw)); }
  update(dt, speed = 0) {
    const goal = this.locked && this.face ? 1 : 0, still = this.flat === goal; this.flat = goal > this.flat ? Math.min(1, this.flat + dt * 4) : Math.max(goal, this.flat - dt * 8);
    const mv = speed > .2 && !this.locked; this.amp = (this.amp || 0) + ((mv ? 1 : 0) - (this.amp || 0)) * Math.min(1, dt * 12); if (this.amp < .02) this.amp = 0; this.walk += dt * speed * 3;
    if (this.t < 1 || !this.placed || this.amp || this.swung || !still) {
      this.t = Math.min(1, this.t + dt * 6); const a = SHAPES[this.from], b = SHAPES[this.shape], k = this.t * this.t * (3 - 2 * this.t), P = this.geo.attributes.position, N = this.geo.attributes.normal;
      for (let i = 0; i < P.array.length; i++) { P.array[i] = a.pos[i] + (b.pos[i] - a.pos[i]) * k; N.array[i] = a.nor[i] + (b.nor[i] - a.nor[i]) * k; if (this.flat) { const j = i % 3, w = this.edge ? Math.max(0, Math.min(1, .5 + (b.pos[i - j + 1] - this.edge) / .024)) : 1; N.array[i] += (this.face[j] * w + (j === 1 ? 1 - w : 0) - N.array[i]) * this.flat; } } this.swung = this.amp > 0; if (this.amp && this.shape % 6 < 3) { const g = Math.sin(this.walk) * .1 * K * this.amp; for (let i = 0; i < swing.length; i++) P.array[i * 3 + 2] += swing[i] * g; } P.needsUpdate = N.needsUpdate = true;
      const top = partPoint(b, PARTS[0], 0, .9); this.hat.scale.setScalar(K * b.t.head * (b.t.hn > 2 ? 5.6 : 4.6)); this.hat.position.set(0, top[1] - .02 * K, b.head[2] * K + b.dz); // 頭の真上にのせる
      this.hat.rotation.x = 0; if (b.lie) { const q = partPoint(b, PARTS[0], 0, 1); this.hat.position.set(q[0], q[1], q[2] + .02 * K); this.hat.rotation.x = -Math.PI / 2; } if (this.pail) { const q = b.lie ? [.14, .1, -.06] : partPoint(b, PARTS[2], .25, 1); this.pail.position.set(...q); } this.spot.scale.set(b.half[0] * 2.5, 1, b.lie ? b.half[0] * 4.4 : Math.max(.06, b.half[0] * 1.6)); this.placed = true;
    }
    // 狭い隙間に入っている間だけ、ときどき「ぷるっ」と震える
    this.shake = this.shaking ? this.shake + dt : 0; this.mesh.rotation.z = Math.sin(this.shake * 60) * (this.shaking ? .07 : 0); this.mesh.castShadow = this.locked && this.solid; this.spot.visible = this.air < .03; this.spot.material = this.mesh.castShadow ? soft : spot; // 固まると、体の形の影が落ちるぶん、足もとの影はうすくする
    this.mesh.position.y = mv ? Math.abs(Math.sin(this.walk)) * .02 * K : 0;
  }
  dispose() { this.geo.dispose(); this.tex.dispose(); this.mesh.material.dispose(); this.root.removeFromParent(); }
}

/** 残り時間 left(ミリ秒)から、いま震える番かを決める。id ごとに少しずらす */
export const RATTLE = 5000;
export const rattling = (left, id) => (left + [...id].reduce((n, c) => n * 31 + c.charCodeAt(0), 7) % 4000) % RATTLE < 450;
/** 見る人の目 eye から見た体の点を集める。{i:絵の具番号, p:世界座標, l:体の座標} */
export function facing(state, eye, n, rnd = Math.random) {
  const s = SHAPES[state.sh], T = texels(s), N = s.tn, c = Math.cos(state.yaw), q = Math.sin(state.yaw), out = [], lean = state.up && state.up.y < .9999 ? tilt(state.up) : null, at = new THREE.Vector3(state.x, state.y, state.z), m = new THREE.Vector3();
  for (let k = 0; k < n * 6 && out.length < n; k++) {
    const a = PARTS[Math.floor(rnd() * PARTS.length)], [x, y, w, h] = a.rect, i = (y + Math.round(Math.acos(1 - 2 * rnd()) / Math.PI * (h - 1))) * TW + x + Math.floor(rnd() * w), l = [T[i * 3], T[i * 3 + 1], T[i * 3 + 2]], z = state.k || 1, X = N[i * 3], Z = N[i * 3 + 2];
    const p = new THREE.Vector3((l[0] * c + l[2] * q) * z, l[1] * z, (-l[0] * q + l[2] * c) * z); m.set(X * c + Z * q, N[i * 3 + 1], -X * q + Z * c); if (lean) { p.applyQuaternion(lean); m.applyQuaternion(lean); } p.add(at);
    if (m.x * (eye.x - p.x) + m.y * (eye.y - p.y) + m.z * (eye.z - p.z) > 0) out.push({ i, p, l });
  } return out;
}
/** なじみ度 0〜100: 体の色と、その真うしろに見える景色の色を比べる */
export function blend(world, body, state, eye, n = 24) {
  const pts = facing(body.up ? { ...state, up: body.up } : state, eye, n); if (!pts.length) return 0; let sum = 0; const d = new THREE.Vector3();
  for (const { i, p } of pts) { d.copy(p).sub(eye); const L = d.length(); d.divideScalar(L); const o = p.clone().addScaledVector(d, .001), { rgb } = world.color(o, d), k = i * 4, a = body.px; const mr = (rgb[0] + a[k]) / 2, R = rgb[0] - a[k], G = rgb[1] - a[k + 1], B = rgb[2] - a[k + 2]; sum += Math.min(260, Math.sqrt((2 + mr / 256) * R * R + 4 * G * G + (2 + (255 - mr) / 256) * B * B)); }
  return Math.max(0, Math.round(100 - sum / pts.length * .46));
}
