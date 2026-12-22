// ねんど生きもの「モグリン」。形が変わる体と、体に直接描ける絵の具
import * as THREE from '../vendor/three.module.min.js';

export const TW = 320, TH = 160, BLANK = 0xf4efe6;
const drum = (x, y, z, n) => { const q = Math.hypot(x, z), s = (q ** n + Math.abs(y) ** n) ** (1 / n); return [x / s, y / s, z / s]; };
const cube = (x, y, z, n) => { const s = (Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n) ** (1 / n); return [x / s, y / s, z / s]; };
// half = 半分の大きさ[幅,高さ,奥行]。thin = 薄い軸(絵の具が裏へ抜けないように)
export const SHAPES = [
  { id: 'mochi', name: 'もち', half: [.42, .47, .42], f(x, y, z) { const p = drum(x, y, z, 2.7), k = 1 - .2 * p[1]; return [p[0] * k, p[1], p[2] * k]; } },
  { id: 'tama', name: 'たま', half: [.42, .42, .42], f: (x, y, z) => [x, y, z] },
  { id: 'hako', name: 'はこ', half: [.42, .42, .42], f: (x, y, z) => cube(x, y, z, 14) },
  { id: 'tsutsu', name: 'つつ', half: [.3, .8, .3], f: (x, y, z) => drum(x, y, z, 12) },
  { id: 'ita', name: 'いた', half: [.55, .75, .09], thin: 2, f: (x, y, z) => cube(x, y, z, 14) },
  { id: 'senbei', name: 'せんべい', half: [.62, .07, .62], thin: 1, f: (x, y, z) => drum(x, y, z, 8) },
];
const surf = (s, x, y, z) => { const p = s.f(x, y, z), h = s.half; return [p[0] * h[0], p[1] * h[1] + h[1], p[2] * h[2]]; };
const dir = (u, v) => { const a = u * Math.PI * 2, b = Math.min(.9995, Math.max(.0005, v)) * Math.PI, s = Math.sin(b); return [s * Math.cos(a), -Math.cos(b), s * Math.sin(a)]; };
const normal = (s, u, v) => {
  const e = .002, P = (a, b) => surf(s, ...dir(a, b)), v0 = Math.max(.004, Math.min(.996, v)), a = P(u + e, v0), b = P(u - e, v0), c = P(u, v0 + e), d = P(u, v0 - e);
  const p = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], q = [c[0] - d[0], c[1] - d[1], c[2] - d[2]], n = [q[1] * p[2] - q[2] * p[1], q[2] * p[0] - q[0] * p[2], q[0] * p[1] - q[1] * p[0]], l = Math.hypot(...n) || 1; return n.map(k => k / l);
};
const NU = 72, NV = 44;
for (const s of SHAPES) {
  s.pos = new Float32Array((NU + 1) * (NV + 1) * 3); s.nor = new Float32Array(s.pos.length); let k = 0;
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++, k += 3) { s.pos.set(surf(s, ...dir(i / NU, j / NV)), k); s.nor.set(normal(s, i / NU, j / NV), k); }
}
export function texels(s) { // 絵の具の1粒ずつが体のどこにあるか
  if (!s.tex) { s.tex = new Float32Array(TW * TH * 3); let k = 0; for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++, k += 3) s.tex.set(surf(s, ...dir((i + .5) / TW, (j + .5) / TH)), k); } return s.tex;
}
const index = []; for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
const uvs = new Float32Array((NU + 1) * (NV + 1) * 2); for (let j = 0, k = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { uvs[k++] = i / NU; uvs[k++] = j / NV; }

const M = c => new THREE.MeshLambertMaterial({ color: c });
const eyeMat = M(0x261a2e), glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff }), footMat = M(0xe8ddcc), tuftMat = M(0xff6f59), hatMat = M(0xffd23e), bandMat = M(0x2b6fd6);
const ballGeo = new THREE.SphereGeometry(1, 14, 10), tuftGeo = new THREE.TorusGeometry(.075, .028, 8, 16, 4.6);

export class Body {
  constructor() {
    this.root = new THREE.Group(); const g = this.geo = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(SHAPES[0].pos.slice(), 3)); g.setAttribute('normal', new THREE.BufferAttribute(SHAPES[0].nor.slice(), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); g.setIndex(index); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .7, 0), 1.2);
    this.px = new Uint8Array(TW * TH * 4); this.tex = new THREE.DataTexture(this.px, TW, TH); this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter; this.tex.wrapS = THREE.RepeatWrapping;
    this.mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: this.tex })); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.userData.body = this; this.root.add(this.mesh);
    this.eyes = [-1, 1].map(() => { const e = new THREE.Group(), a = new THREE.Mesh(ballGeo, eyeMat), b = new THREE.Mesh(ballGeo, glintMat); a.scale.set(.042, .062, .02); b.scale.setScalar(.013); b.position.set(.014, .024, .018); e.add(a, b); this.root.add(e); return e; });
    this.feet = [-1, 1].map(s => { const f = new THREE.Mesh(ballGeo, footMat); f.scale.set(.11, .07, .15); f.position.set(s * .17, .05, .1); f.castShadow = true; this.root.add(f); return f; });
    this.tuft = new THREE.Mesh(tuftGeo, tuftMat); this.root.add(this.tuft);
    this.hat = new THREE.Group(); const top = new THREE.Mesh(new THREE.CylinderGeometry(.2, .25, .2, 18), hatMat), brim = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, .05, 18), bandMat); top.position.y = .12; this.hat.add(top, brim); this.hat.visible = false; this.root.add(this.hat);
    this.shape = 0; this.from = 0; this.t = 1; this.ops = []; this.walk = 0; this.open = 1; this.nextBlink = 6 + Math.random() * 8; this.snaps = []; this.locked = false; this.reset();
  }
  reset(color = BLANK) { this.ops = []; this.snaps = []; this.base = color; this.flood(color); }
  flood(c) { const p = this.px, r = c >> 16, g = c >> 8 & 255, b = c & 255; for (let i = 0; i < p.length; i += 4) { p[i] = r; p[i + 1] = g; p[i + 2] = b; p[i + 3] = 255; } this.tex.needsUpdate = true; }
  /** op = [画数番号, 色] で全塗り、[画数番号, 形, x, y, z, 太さ, 色] でひと塗り(長さはmm) */
  apply(op) { this.ops.push(op); this.draw(op); }
  draw(op) {
    if (op.length === 2) return this.flood(op[1]);
    const [, si, X, Y, Z, R, c] = op, s = SHAPES[si]; if (!s) return; const t = texels(s), x = X / 1000, y = Y / 1000, z = Z / 1000, r2 = (R / 1000) ** 2, p = this.px, A = c >> 16, B = c >> 8 & 255, C = c & 255;
    const ax = s.thin, mid = ax === 1 ? s.half[1] : 0, side = ax ? [x, y, z][ax] - mid : 0, chk = ax && Math.abs(side) > s.half[ax] * .6;
    for (let i = 0, k = 0; i < t.length; i += 3, k += 4) { const a = t[i] - x; if (a * a > r2) continue; const b = t[i + 1] - y, d = t[i + 2] - z; if (a * a + b * b + d * d > r2 || (chk && (t[i + ax] - mid) * side < 0)) continue; p[k] = A; p[k + 1] = B; p[k + 2] = C; }
    this.tex.needsUpdate = true;
  }
  snapshot() { this.snaps.push(this.px.slice()); if (this.snaps.length > 12) this.snaps.shift(); }
  undo() {
    if (!this.ops.length) return false; const id = this.ops.at(-1)[0]; this.ops = this.ops.filter(o => o[0] !== id);
    const s = this.snaps.pop(); if (s) { this.px.set(s); this.tex.needsUpdate = true; } else { this.flood(this.base); for (const o of this.ops) this.draw(o); } return true;
  }
  setShape(i) { if (i === this.shape || !SHAPES[i]) return; this.from = this.shape; this.shape = i; this.t = 0; }
  setSeeker(v) { this.hat.visible = v; this.tuft.visible = !v; }
  update(dt, speed = 0) {
    if (this.t < 1 || !this.placed) {
      this.t = Math.min(1, this.t + dt * 6); const a = SHAPES[this.from], b = SHAPES[this.shape], k = this.t * this.t * (3 - 2 * this.t), P = this.geo.attributes.position, N = this.geo.attributes.normal;
      for (let i = 0; i < P.array.length; i++) { P.array[i] = a.pos[i] + (b.pos[i] - a.pos[i]) * k; N.array[i] = a.nor[i] + (b.nor[i] - a.nor[i]) * k; } P.needsUpdate = N.needsUpdate = true;
      const flat = b.thin === 1; this.eyes.forEach((e, i) => { const s = i ? 1 : -1, d = flat ? [s * .16, .9, .4] : [s * .27, .2, .93], l = Math.hypot(...d); e.position.set(...surf(b, ...d.map(v => v / l))); e.rotation.x = flat ? -1.4 : 0; });
      this.tuft.position.set(0, b.half[1] * 2 + .05, 0); this.hat.position.set(0, b.half[1] * 2 - .05, 0); this.placed = true;
    }
    // 固定中は目を閉じるが、ときどき薄目をあけてしまう
    this.nextBlink -= dt; const blink = this.nextBlink < 0; if (this.nextBlink < -.45) this.nextBlink = 9 + Math.random() * 8;
    const want = this.locked ? (blink ? .8 : 0) : (blink && this.nextBlink > -.12 ? .05 : 1); this.open += (want - this.open) * Math.min(1, dt * 18);
    for (const e of this.eyes) { e.visible = this.open > .06; e.scale.y = Math.max(.05, this.open); }
    this.tuft.visible = !this.locked && !this.hat.visible; this.walk += dt * speed * 5; const mv = speed > .2 && !this.locked;
    this.feet.forEach((f, i) => { f.visible = !this.locked && this.shape !== 5; const a = this.walk + i * Math.PI; f.position.z = .1 + (mv ? Math.sin(a) * .14 : 0); f.position.y = .05 + (mv ? Math.max(0, Math.cos(a)) * .08 : 0); });
    this.mesh.position.y = mv ? Math.abs(Math.sin(this.walk)) * .05 : 0; this.mesh.rotation.z = mv ? Math.sin(this.walk) * .05 : 0;
  }
  dispose() { this.geo.dispose(); this.tex.dispose(); this.mesh.material.dispose(); this.root.removeFromParent(); }
}

/** 見る人の目 eye から見た体の点を集める。{i:絵の具番号, p:世界座標, l:体の座標} */
export function facing(state, eye, n, rnd = Math.random) {
  const s = SHAPES[state.sh], T = texels(s), c = Math.cos(state.yaw), q = Math.sin(state.yaw), out = [];
  for (let k = 0; k < n * 6 && out.length < n; k++) {
    const u = rnd(), v = Math.acos(1 - 2 * rnd()) / Math.PI, i = Math.min(TH - 1, Math.floor(v * TH)) * TW + Math.min(TW - 1, Math.floor(u * TW)), l = [T[i * 3], T[i * 3 + 1], T[i * 3 + 2]], m = normal(s, u, v);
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
