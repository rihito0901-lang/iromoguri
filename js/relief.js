// 模様の目地や板のすき間に合わせて、面に本物の凹凸をつける。
// いちばん高い所がもとの面と同じ高さになるので、当たり判定や壁への張りつきはずれない。
import * as THREE from '../vendor/three.module.min.js';
import { rng } from './textures.js';

class Mesher {
  constructor() { this.p = []; this.n = []; this.t = []; }
  /** 表から見て左回りの多角形。pts = [[x,y,z],...], uv = [[u,v],...] */
  poly(pts, uv, N) { // N = 角ごとの面の向き。省くと平らな面
    const [a, b, c] = pts, e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1;
    for (let i = 1; i < pts.length - 1; i++) for (const k of [0, i, i + 1]) { this.p.push(...pts[k]); this.n.push(...(N ? N[k] : [n[0] / l, n[1] / l, n[2] / l])); this.t.push(...uv[k]); }
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2)); return g; }
}
// 箱の6面: 名前、左下の角の符号、横の向き、縦の向き、外の向き(BoxGeometry の貼り方と同じ)
const FACES = [['px', [1, -1, 1], [0, 0, -1], [0, 1, 0], [1, 0, 0]], ['nx', [-1, -1, -1], [0, 0, 1], [0, 1, 0], [-1, 0, 0]], ['py', [-1, 1, 1], [1, 0, 0], [0, 0, -1], [0, 1, 0]], ['ny', [-1, -1, -1], [1, 0, 0], [0, 0, 1], [0, -1, 0]], ['pz', [-1, -1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1]], ['nz', [1, -1, -1], [-1, 0, 0], [0, 1, 0], [0, 0, -1]]];
let seed = 1;
/** only: 凹凸と面を作る面の名前(省くと全部) */
export function reliefBox(w, h, d, pat, only) {
  const M = new Mesher(), H = [w / 2, h / 2, d / 2], R = rng(++seed * 97), rel = pat.fit ? null : pat.relief, deep = rel ? Math.min(rel.deep, Math.min(w, h, d) * .2) : 0, bev = Math.min(.018, Math.min(w, h, d) * .16);
  const cs = rel?.cells || [], hem = !only && Math.min(w, h, d) > .06 ? [Math.min(...cs.map(q => Math.min(q[0], 1 - q[0] - q[2]))) > .002, Math.min(...cs.map(q => Math.min(q[1], 1 - q[1] - q[3]))) > .002] : [false, false]; // 模様の出っぱりが、面の端まで届かない向き
  for (const [name, c, U, V, N] of FACES) {
    if (only && !only.includes(name) || pat.row && N[1]) continue; // 本の列の上と下は棚板にかくれるので作らない(作ると、本の上に切れはしが見える)
    const o = c.map((s, i) => s * H[i]), W = 2 * Math.abs(U[0] * H[0] + U[1] * H[1] + U[2] * H[2]), T = 2 * Math.abs(V[0] * H[0] + V[1] * H[1] + V[2] * H[2]), sx = pat.fit ? W : pat.size * W / pat.fitted(W, 0), sy = pat.fit || pat.row ? T : pat.size * T / pat.fitted(T, 1);
    const P = (a, b, z) => [0, 1, 2].map(i => o[i] + U[i] * a + V[i] * b - N[i] * z), t = (a, b) => [a / sx, b / sy], q = rel && name !== 'ny' && W > .06 && T > .06;
    if (rel && name === 'ny' && !only && hem[1]) { M.poly([P(deep, deep, 0), P(W - deep, deep, 0), P(W - deep, T - deep, 0), P(deep, T - deep, 0)], [t(deep, deep), t(W - deep, deep), t(W - deep, T - deep), t(deep, T - deep)]); continue; }
    if (!q) { // 角を丸めた平らな面
      const e = only ? 0 : bev; M.poly([P(e, e, 0), P(W - e, e, 0), P(W - e, T - e, 0), P(e, T - e, 0)], [t(e, e), t(W - e, e), t(W - e, T - e), t(e, T - e)]);
      if (e) for (const [a, b, A, B] of [[e, e, W - e, e], [W - e, e, W - e, T - e], [W - e, T - e, e, T - e], [e, T - e, e, e]]) { const s = e * .5, m = (x, y) => [x === e ? s * .6 : W - s * .6, y === e ? s * .6 : T - s * .6], [i, j] = m(a, b), [k, l] = m(A, B); M.poly([P(i, j, s * .6), P(k, l, s * .6), P(A, B, 0), P(a, b, 0)], [t(i, j), t(k, l), t(A, B), t(a, b)]); }
      continue;
    }
    { const i = hem[0] ? deep : 0, j = hem[1] ? deep : 0, k = hem[1] && N[1] ? deep : 0; M.poly([P(i, k, deep), P(W - i, k, deep), P(W - i, T - j, deep), P(i, T - j, deep)], [t(i, k), t(W - i, k), t(W - i, T - j), t(i, T - j)]); } // 地の面は、となりの面の地とぴったり角で合わせる(のばすと、角から板のように飛び出して見える)
    for (let y = 0; y < T - 1e-6; y += sy) for (let x = 0; x < W - 1e-6; x += sx) for (const [cx, cy, cw, ch, low = 0] of rel.cells) {
      const a = Math.max(0, x + cx * sx), b = Math.max(0, y + (1 - cy - ch) * sy), A = Math.min(W, x + (cx + cw) * sx), B = Math.min(T, y + (1 - cy) * sy); if (A - a < .02 || B - b < .02) continue;
      const k = Math.min(rel.edge, (A - a) * .3, (B - b) * .3), top = low * deep, z = () => top + R() * rel.rough * deep, cut = rel.round ? Math.min(A - a, B - b) * .22 : 0;
      const E = [a < 1e-6, A > W - 1e-6, b < 1e-6, B > T - 1e-6], ring = (g, s) => { const i = E[0] ? 0 : a + g, I = E[1] ? W : A - g, j = E[2] ? 0 : b + g, J = E[3] ? T : B - g; if (E.some(Boolean)) s = 0; return s ? [[i + s, j], [I - s, j], [I, j + s], [I, J - s], [I - s, J], [i + s, J], [i, J - s], [i, j + s]] : [[i, j], [I, j], [I, J], [i, J]]; };
      const lo = ring(0, cut), z0 = z(), gx = (R() - .5) * rel.rough * deep, gy = (R() - .5) * rel.rough * deep, hi = ring(k, cut).map(([x1, y1]) => [x1, y1, x1 < 1e-6 || x1 > W - 1e-6 || y1 < 1e-6 || y1 > T - 1e-6 ? low * deep : Math.max(0, z0 + gx * ((x1 - a) / (A - a) - .5) + gy * ((y1 - b) / (B - b) - .5))]);
      M.poly(hi.map(v => P(...v)), hi.map(v => t(v[0], v[1])));
      for (let i = 0; i < lo.length; i++) { const j = (i + 1) % lo.length, on = (n, v) => Math.abs(lo[i][n] - v) < 1e-6 && Math.abs(lo[j][n] - v) < 1e-6; if (on(0, 0) || on(0, W) || on(1, 0) || on(1, T)) continue; M.poly([P(...lo[i], deep), P(...lo[j], deep), P(...hi[j]), P(...hi[i])], [t(...lo[i]), t(...lo[j]), t(hi[j][0], hi[j][1]), t(hi[i][0], hi[i][1])]); }
    }
  }
  return M.geo();
}
/** 円柱。上下のふち、板を並べたような縦みぞをつける */
export function reliefCyl(top, r, h, seg, pat, plain, under) {
  const M = new Mesher(), groove = pat.kind === 'stripes' || pat.kind === 'planks', k = pat.fit ? 1 : Math.max(1, Math.round(2 * Math.PI * r / pat.size)), bars = pat.kind === 'stripes' && pat.step[0] ? k * Math.round(pat.size / pat.step[0]) : 0, n = groove ? (bars >= 8 && bars < 90 ? bars : Math.max(12, Math.round(2 * Math.PI * r / .11))) : seg, smooth = !groove && seg >= 8, vy = pat.fit || pat.row ? h : pat.size * h / pat.fitted(h, 1), lip = Math.min(.03, h * .12), dent = Math.min(.012, r * .06), inner = Math.max(top * .8, top - .025);
  const lv = h < 1.6 && !plain ? [[0, 0], [lip, 0], [lip * 1.3, dent], [h - lip * 1.3, dent], [h - lip, 0], [h, 0]] : [[0, 0], [h, 0]], at = (a, y, s) => { const R = r + (top - r) * y / h - s; return [Math.sin(a) * R, y - h / 2, Math.cos(a) * R]; };
  for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 1) / n, g = groove ? .1 / n : 0, cols = groove ? [[a, a + g, .012, 0], [a + g, b - g, 0, 0], [b - g, b, 0, .012]] : [[a, b, 0, 0]];
    for (const [u, v, s, e] of cols) for (let j = 0; j < lv.length - 1; j++) { const [y, p] = lv[j], [Y, q] = lv[j + 1]; const sl = (p - q + (r - top) * (Y - y) / h) * -1, L = Math.hypot(Y - y, sl), N = a => [Math.sin(a) * (Y - y) / L, -sl / L, Math.cos(a) * (Y - y) / L], U = u * 2 * Math.PI, W = v * 2 * Math.PI; M.poly([at(U, y, p + s), at(W, y, p + e), at(W, Y, q + e), at(U, Y, q + s)], [[u * k, y / vy], [v * k, y / vy], [v * k, Y / vy], [u * k, Y / vy]], smooth ? [N(U), N(W), N(W), N(U)] : null); }
    const c = (q, w) => [Math.sin(q * 2 * Math.PI) * w, Math.cos(q * 2 * Math.PI) * w], [x0, z0] = c(a, top), [x1, z1] = c(b, top), [i0, k0] = c(a, inner), [i1, k1] = c(b, inner), y = h / 2, D = Math.min(.004, h * .1), uv = (x, z) => [(x / top + 1) / 2, (z / top + 1) / 2];
    M.poly([[x0, y, z0], [x1, y, z1], [i1, y - D, k1], [i0, y - D, k0]], [uv(x0, z0), uv(x1, z1), uv(i1, k1), uv(i0, k0)]); M.poly([[0, y - D, 0], [i0, y - D, k0], [i1, y - D, k1]], [uv(0, 0), uv(i0, k0), uv(i1, k1)]);
    if (under || r > .3 || r > top) { const [u0, v0] = c(a, r), [u1, v1] = c(b, r), w = (x, z) => [(x / r + 1) / 2, (z / r + 1) / 2]; M.poly([[0, -y, 0], [u1, -y, v1], [u0, -y, v0]], [w(0, 0), w(u1, v1), w(u0, v0)]); } // 下から見える底
  } return M.geo();
}
/** ろくろで回したような丸い形。prof = [[半径, 高さ], ...] を下から上へ。o.lobes = しぼったクリームのひだの数、o.twist = ねじれ、o.deep = ひだの深さ、o.planar = 模様を真上から貼る(クッキーなど平たい物) */
export function lathe(prof, pat, { seg = 24, lobes = 0, twist = 0, deep = .16, planar = false, ox = 0, oz = 0 } = {}) {
  const H = prof.at(-1)[1] - prof[0][1], R = Math.max(...prof.map(p => p[0])), n = lobes ? lobes * 4 : seg, m = prof.length, p = [], uv = [], ix = [], k = pat.fit ? 1 : Math.max(1, Math.round(2 * Math.PI * R / pat.size)); let run = 0; const len = prof.map((q, i) => run += i ? Math.hypot(q[0] - prof[i - 1][0], q[1] - prof[i - 1][1]) : 0);
  for (let j = 0; j < m; j++) for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, w = a + twist * j / (m - 1), r = prof[j][0] * (lobes ? 1 - deep * (.5 - .5 * Math.cos(a * lobes)) : 1); p.push(Math.sin(w) * r, prof[j][1], Math.cos(w) * r); if (planar) uv.push((Math.sin(w) * r + ox) / pat.size, (Math.cos(w) * r + oz) / pat.size); else uv.push(i / n * k, pat.fit || pat.row ? len[j] / run : len[j] / pat.size); }
  for (let j = 0; j < m - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; if (prof[j][0] > 1e-4) ix.push(a, b, d); if (prof[j + 1][0] > 1e-4) ix.push(a, d, c); }
  return finish(p, uv, ix, (N, P) => { for (let j = 0; j < m; j++) { const a = j * (n + 1), b = a + n; for (let c = 0; c < 3; c++) { const v = N.array[a * 3 + c] + N.array[b * 3 + c]; N.array[a * 3 + c] = N.array[b * 3 + c] = v; } } });
}
const finish = (p, uv, ix, seam) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); seam?.(g.attributes.normal); g.normalizeNormals(); return g.toNonIndexed(); };
/** たれるクリームやチョコ。at(u) = [x, z, 外向きx, 外向きz]、L = 道のりの長さ、y = 上の高さ、drop = いちばん長いしずくの長さ */
export function drips(at, L, y, drop, thick, pat, seed = 1) {
  const r = rng(seed * 131), F = [], p = [], uv = [], ix = [], n = Math.ceil(L / .045), T = [0, .12, .4, .72, .92, 1]; for (let u = .06; u < L;) { const w = .045 + r() * .04 + drop * (.09 + r() * .05); F.push([u + w, w, drop * (.25 + r() * .6)]); u += w * 2 + r() * .1; }
  for (let i = 0; i <= n; i++) { const u = i / n * L, base = drop * .2 + drop * .04 * Math.sin(u * 9), len = Math.max(base, ...F.filter(f => Math.abs(f[0] - u) < f[1]).map(f => base + (f[2]) * Math.pow(1 - ((u - f[0]) / f[1]) ** 2, .42))), [x, z, a, b] = at(u); for (const t of T) { const o = t === 0 ? 0 : t === 1 ? -.004 : thick * (.55 + .45 * Math.sin(t * 2.9)) * (t > .9 ? .8 : 1); p.push(x + a * o, y - len * t + (t === 0 ? thick * .25 : 0), z + b * o); uv.push(u / pat.size, (y - len * t) / pat.size); } }
  const m = T.length; for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; ix.push(a, a + 1, b + 1, a, b + 1, b); } return finish(p, uv, ix);
}
/** 水面: ゆるい波。波は場所で決まるので、となりの面とつながる。uv.x には岸までの近さを入れる(open = 岸のない側) */
export function waves(w, h, d, X, Z, open = '') {
  const g = new THREE.PlaneGeometry(w, d, Math.ceil(w / .22), Math.ceil(d / .22)).rotateX(-Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, h / 2 - .012 + .012 * Math.sin((x + X) * 4.1 + Math.sin((z + Z) * 2.3) * 1.4) * Math.cos((z + Z) * 3.3)); uv.setXY(i, Math.min(...[['e', w / 2 - x], ['w', w / 2 + x], ['s', d / 2 - z], ['n', d / 2 + z]].filter(q => !open.includes(q[0])).map(q => q[1])), 0); } const q = g.toNonIndexed(); q.userData.bank = true; return q;
}
