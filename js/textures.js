// 模様づくり。色はすべて canvas に描くので、スポイトやCPUが「塗るべき色」を正確に読める。
import * as THREE from '../vendor/three.module.min.js';
import { receive } from './shadow.js';

export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const shade = (h, k) => `rgb(${hexRgb(h).map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join()})`;

const spines = o => { const r = rng(o.seed || 13), out = []; for (let x = .01; x < .97;) { const w = Math.min(.05 + r() * .06, .99 - x), t = .1 + r() * .22; out.push([x, t, w - .004, 1 - t, r() * .4, Math.floor(r() * 60)]); x += w; } return out; };
const clumps = o => { const n = o.n || 6, r = rng(o.seed || 4), out = []; for (let i = 0; i < n * n; i++) { const w = (.9 + r() * .7) / n, h = (.8 + r() * .6) / n; out.push([(i % n + r() * .9 - .3) / n, (Math.floor(i / n) + r() * .9 - .3) / n, w, h, r() * .6, Math.floor(r() * 99)]); } return out; };
// 細かい模様。面の上に、人の体と同じくらいの大きさの柄を足す(立体の凹凸は増やさない)
const specks = (g, S, r, n, cols, lo, hi) => { for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, q = S * (lo + r() * (hi - lo)); g.fillStyle = cols[Math.floor(r() * cols.length)]; const a = r() * 3; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (x + dx > -q && x + dx < S + q && y + dy > -q && y + dy < S + q) { g.beginPath(); g.ellipse(x + dx, y + dy, q, q * .6, a, 0, 7); g.fill(); } } };
const motif = (g, k, x, y, q) => { // k = 柄の番号。中心 x, y、大きさ q
  g.beginPath(); if (k === 0) for (let i = 0; i < 5; i++) { const a = i * 1.257; g.moveTo(x + Math.cos(a) * q * .5, y + Math.sin(a) * q * .5); g.arc(x + Math.cos(a) * q * .32, y + Math.sin(a) * q * .32, q * .2, 0, 7); }
  else if (k === 1) { g.moveTo(x, y - q * .5); g.lineTo(x + q * .36, y); g.lineTo(x, y + q * .5); g.lineTo(x - q * .36, y); } else if (k === 2) { for (let i = 0; i < 3; i++) { g.moveTo(x - q * .1 + i * q * .3 - q * .12, y); g.arc(x - q * .3 + i * q * .3, y, q * .18, Math.PI, 0); } }
  else { g.rect(x - q * .4, y - q * .4, q * .34, q * .34); g.rect(x + q * .06, y - q * .4, q * .34, q * .34); g.rect(x - q * .4, y + q * .06, q * .34, q * .34); g.rect(x + q * .06, y + q * .06, q * .34, q * .34); } g.fill();
};
// 線で描いた落書き。k = 絵の番号、中心 x, y、大きさ q。w = 線の太さ
const line = (g, P) => { g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); };
const DIGITS = ['03 02 11 21 32 34 25 15 04 03', '12 21 25', '02 11 21 32 05 35', '01 31 13 33 25 05', '21 04 34 M 22 25', '31 01 03 23 34 25 05', '31 12 04 15 25 34 23 03', '01 31 15', '21 12 23 34 25 14 23 32 21', '32 21 11 02 13 33 32 25', 'M 11 15 M 03 23', '02 22 M 04 24'];
const scrawl = (g, k, x, y, q, w, r) => {
  const c = Math.cos, s = Math.sin, at = (a, b) => [x + a * q, y + b * q], arc = (a, b, R, p = 0, e = 6.6, sy = 1) => { const L = []; for (let i = 0; i <= 24; i++) { const t = p + (e - p) * i / 24, j = 1 + .05 * s(t * 3 + k + x); L.push(at(a + c(t) * R * j, b + s(t) * R * sy * j)); } line(g, L); }, pl = (...L) => line(g, L.map(v => at(...v)));
  g.lineWidth = w; g.lineCap = g.lineJoin = 'round';
  if (k === 0) pl(...[0, 1, 2, 3, 4, 5].map(i => [s(i * 2.513) * .46, -c(i * 2.513) * .46])); // 一筆書きの星
  else if (k === 1) { const L = []; for (let i = 0; i < 64; i++) L.push(at(c(i * .33) * i * .0072, s(i * .33) * i * .0072)); line(g, L); }
  else if (k === 2) pl(...Array.from({ length: 25 }, (_, i) => { const t = i / 24 * 6.283; return [.028 * 16 * s(t) ** 3, -.028 * (13 * c(t) - 5 * c(2 * t) - 2 * c(3 * t) - c(4 * t))]; }));
  else if (k === 3) { arc(0, -.12, .09); for (let i = 0; i < 6; i++) arc(c(i * 1.047) * .2, -.12 + s(i * 1.047) * .2, .1); pl([0, .1], [.03, .5]); pl([.02, .34], [.18, .24], [.02, .4]); }
  else if (k === 4) { arc(-.24, .06, .17, 1.6, 4.7); arc(-.04, -.08, .2, 3, 5.9); arc(.24, .04, .19, 4.2, 7.8); pl([-.26, .22], [.28, .22]); }
  else if (k === 5) { pl([-.32, .42], [-.32, -.04], [.32, -.04], [.32, .42], [-.32, .42]); pl([-.44, 0], [0, -.42], [.44, 0]); pl([-.06, .42], [-.06, .16], [.12, .16], [.12, .42]); pl([-.24, .06], [-.12, .06], [-.12, .18], [-.24, .18], [-.24, .06]); pl([.18, -.24], [.18, -.42], [.28, -.42], [.28, -.14]); }
  else if (k === 6) pl(...Array.from({ length: 9 }, (_, i) => [-.48 + i * .12, i % 2 ? .16 : -.16]));
  else if (k === 7) { arc(-.06, 0, .32, 0, 6.6, .6); pl([.24, 0], [.46, -.18], [.46, .18], [.24, 0]); arc(-.22, -.05, .03); arc(-.02, 0, .12, -1.2, 1.2); }
  else if (k === 8) { arc(0, 0, .4); arc(-.14, -.1, .04); arc(.14, -.1, .04); arc(0, .04, .2, .3, 2.8); }
  else if (k === 9) { pl([-.42, .26], [-.1, -.1], [.02, .1], [.4, -.24]); pl([.18, -.26], [.42, -.26], [.4, -.02]); }
  else if (k === 10) { arc(0, .06, .32, -.8, 3.95); pl([-.24, -.16], [-.26, -.42], [-.08, -.24], [.08, -.24], [.26, -.42], [.24, -.16]); arc(-.12, 0, .03); arc(.12, 0, .03); pl([-.05, .14], [0, .18], [.05, .14]); for (const d of [-1, 1]) for (const e of [0, .09]) pl([d * .18, .1 + e], [d * .46, .06 + e * 1.6]); }
  else if (k === 11) { arc(0, 0, .26); arc(0, 0, .48, -.35, 3.5, .3); pl([-.16, -.12], [.1, -.16]); arc(.06, .04, .06); }
  else if (k === 12) { pl([-.14, .28], [-.14, -.14], [0, -.46], [.14, -.14], [.14, .28], [-.14, .28]); arc(0, -.08, .07); pl([-.14, .08], [-.3, .32], [-.14, .24]); pl([.14, .08], [.3, .32], [.14, .24]); pl([-.08, .3], [-.03, .46], [0, .34], [.05, .48], [.08, .3]); }
  else if (k === 13) { pl([-.42, .34], [0, -.4], [.42, .34], [-.42, .34]); for (let i = 1; i < 6; i++) pl([-.42 + i * .14, .34], [-.42 + i * .14 + .1 * (6 - i) / 3, .34 - .1 * (6 - i)]); }
  else if (k === 14) { pl([-.4, .28], [-.44, -.24], [-.2, .02], [0, -.36], [.2, .02], [.44, -.24], [.4, .28], [-.4, .28]); pl([-.38, .16], [.38, .16]); }
  else if (k === 15) { arc(.04, 0, .26); for (let i = 0; i < 9; i++) pl([.04 + c(i * .698) * .33, s(i * .698) * .33], [.04 + c(i * .698) * .46, s(i * .698) * .46]); }
  else if (k === 16) { pl([-.46, .06], [.46, -.3], [.04, .38], [-.08, .12], [.46, -.3]); pl([-.08, .12], [-.46, .06]); pl([-.08, .12], [-.1, .36], [.04, .24]); }
  else { const D = DIGITS[k === 18 ? 10 : k === 19 ? 11 : Math.floor(r() * 10)]; for (const part of D.split('M')) { const P = part.trim().split(' ').filter(Boolean).map(v => [(+v[0] - 1.5) * .18, (+v[1] - 3) * .18]); if (P.length) pl(...P); } }
};
// 紙いっぱいに、つなぎ目なく落書きを並べる。n = 1辺の数、ks = 使う絵の番号
const doodles = (g, S, cols, o) => { const r = rng(o.seed || 2), n = o.n || 5, q = S / n, ks = o.ks || [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]; let last = -1; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let k; do k = Math.floor(r() * ks.length); while (k === last && ks.length > 1); last = k; const x = (i + .5 + (r() - .5) * .3) * q, y = (j + .5 + (r() - .5) * .3) * q, z = q * (o.fill || .9) * (.75 + r() * .35), a = (r() - .5) * .5; g.strokeStyle = cols[r() < .82 || cols.length < 2 ? 0 : 1 + Math.floor(r() * (cols.length - 1))]; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { if (x + dx < -z || x + dx > S + z || y + dy < -z || y + dy > S + z) continue; g.save(); g.translate(x + dx, y + dy); g.rotate(a); scrawl(g, ks[k], 0, 0, z, S * (o.w || .006), ks[k] === 17 ? rng(i * 31 + j * 7 + 5) : r); g.restore(); } } };
// 模様の一覧。c は色の配列、S は canvas の一辺(px)
const PAINT = {
  flat(g, S, c) { g.fillStyle = c[0]; g.fillRect(0, 0, S, S); },
  // 小物用の色見本。色を横に並べる
  palette(g, S, c) { c.forEach((k, i) => { g.fillStyle = k; g.fillRect(i * S / c.length, 0, S / c.length + 1, S); }); },
  // しっくい、布、金属など。まだらな色むらと小さな点。o.weave で布の織り目
  speckle(g, S, c, o) { const r = rng(o.seed || 7); g.fillStyle = c[0]; g.fillRect(0, 0, S, S); specks(g, S, r, o.n || 90, c.slice(1), .008, o.big || .05); if (o.weave) { g.strokeStyle = o.weave; g.lineWidth = S / 170; for (let i = 0; i < 24; i++) { const y = (i + .5) * S / 24; g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.moveTo(y, 0); g.lineTo(y, S); g.stroke(); } } },
  // 窓ガラス: ななめの光のすじ。上下左右につながる
  glass(g, S, c) {
    g.fillStyle = c[0]; g.fillRect(0, 0, S, S); for (const [at, w, k] of [[.06, .2, 2], [.32, .05, 2], [.55, .16, 1], [.8, .07, 1]]) for (let i = -1; i < 2; i++) { const x = (at + i) * S; g.fillStyle = c[k]; g.beginPath(); g.moveTo(x, S); g.lineTo(x + w * S, S); g.lineTo(x + (w + 1) * S, 0); g.lineTo(x + S, 0); g.fill(); }
  },
  tiles(g, S, c, o) {
    const n = o.n || 4, q = S / n, r = rng(o.seed || 3);
    g.fillStyle = c[0]; g.fillRect(0, 0, S, S);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const base = o.checker ? c[1 + (x + y) % (c.length - 1)] : c[1 + Math.floor(r() * (c.length - 1))];
      g.fillStyle = shade(base, .97 + r() * .05); g.fillRect(x * q + 2, y * q + 2, q - 4, q - 4);
      if (o.deco) { // deco = 1辺に並べる柄の数。色はタイルと近い色
        const m = o.deco, e = (q - 8) / m, k = (x * 3 + y * 5) % 4; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { g.fillStyle = (i + j) % 2 ? shade(base, .86) : shade(c[1 + (x + y + i) % (c.length - 1)], (i * 2 + j) % 3 ? .93 : 1.05); motif(g, (k + (i + j) % 2) % 4, x * q + 4 + (i + .5) * e, y * q + 4 + (j + .5) * e, e * .82); }
      }
    }
    if (o.deco) { const u = rng(8); specks(g, S, u, 70, ['rgba(90,60,40,.16)', 'rgba(255,255,255,.3)'], .003, .008); }
  },
  planks(g, S, c, o) {
    const n = o.n || 4, q = S / n, r = rng(o.seed || 5);
    for (let i = 0; i < n; i++) {
      g.fillStyle = shade(c[i % c.length], .94 + r() * .1); g.fillRect(0, i * q, S, q);
      g.strokeStyle = 'rgba(60,25,10,.13)'; g.lineWidth = 2;
      for (let k = 0; k < 3; k++) { const y = i * q + q * (.2 + k * .28); g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); }
      g.fillStyle = 'rgba(50,20,10,.5)'; g.fillRect(0, i * q, S, 2); g.fillRect(r() * S, i * q, 2, q);
      if (o.knots) { const u = rng(31 + i); for (let k = 0; k < o.knots; k++) { const x = (.08 + (k + u() * .7) / o.knots * .84) * S, y = (i + .3 + u() * .4) * q, w = Math.min(q * .3, S * .035) * (.7 + u() * .5); for (let j = 3; j > 0; j--) { g.fillStyle = shade(c[i % c.length], j % 2 ? .8 : .93); g.beginPath(); g.ellipse(x, y, w * j * .55, w * j * .3, 0, 0, 7); g.fill(); } g.strokeStyle = shade(c[i % c.length], .78); g.lineWidth = 1.4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(Math.max(0, x - w * 4), y + s * w * .3); g.quadraticCurveTo(x, y + s * w * 1.7, Math.min(S, x + w * 4), y + s * w * .3); g.stroke(); } } g.fillStyle = 'rgba(50,25,15,.4)'; for (const x of [.03, .53]) { g.beginPath(); g.arc(x * S, (i + .5) * q, S * .006, 0, 7); g.fill(); } }
    }
    if (o.paper) for (let y = 0; y < o.paper; y++) for (let x = 0; x < o.paper; x++) { const e = S / o.paper; g.fillStyle = shade(c[(x + y) % c.length], (x + y) % 2 ? .87 : .93); motif(g, (x + y * 2) % 4 === 0 ? 0 : (x + y) % 2 ? 1 : 3, (x + .5) * e, (y + .5) * e, e * .7); } // 壁紙の柄
  },
  stripes(g, S, c, o) {
    const n = o.n || c.length; g.save(); if (o.h) { g.translate(S, 0); g.rotate(Math.PI / 2); }
    for (let i = 0; i < n; i++) { g.fillStyle = c[i % c.length]; g.fillRect(Math.floor(i * S / n), 0, Math.ceil(S / n), S); } g.restore();
  },
  bricks(g, S, c, o) {
    const n = 6, q = S / n, w = S / 3, r = rng(o.seed || 9); g.fillStyle = c[0]; g.fillRect(0, 0, S, S);
    for (let y = 0; y < n; y++) for (let x = -1; x < 4; x++) {
      const k = (((x + 3) % 3) + y * 3) % (c.length - 1); g.fillStyle = c[1 + k];
      g.fillRect(x * w + (y % 2 ? w / 2 : 0) + 2, y * q + 2, w - 4, q - 4);
    }
    if (o.worn) specks(g, S, r, 130, [shade(c[1], .8), shade(c[2], 1.18), shade(c[3], .86), shade(c[0], .95)], .006, .022); // 欠けや色むら
  },
  cobble(g, S, c, o) {
    const n = 5, q = S / n, r = rng(o.seed || 11); g.fillStyle = c[0]; g.fillRect(0, 0, S, S);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      g.fillStyle = c[1 + Math.floor(r() * (c.length - 1))]; g.beginPath();
      g.roundRect(x * q + 3, y * q + 3, q - 6, q - 6, q * .28); g.fill();
    }
    if (o.worn) specks(g, S, r, 150, [shade(c[1], .86), shade(c[2], 1.12), shade(c[3 % c.length], .9), shade(c[0], 1.1)], .005, .02);
  },
  dots(g, S, c, o) {
    const n = o.n || 4, q = S / n; g.fillStyle = c[0]; g.fillRect(0, 0, S, S); g.fillStyle = c[1];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.beginPath(); g.arc((x + .5) * q, (y + .5) * q, q * .27, 0, 7); g.fill(); }
  },
  water(g, S, c) {
    g.fillStyle = c[0]; g.fillRect(0, 0, S, S); g.strokeStyle = c[1]; g.lineWidth = S / 40;
    for (let i = 0; i < 4; i++) { g.beginPath(); for (let x = 0; x <= S; x += 4) g.lineTo(x, (i + .5) * S / 4 + Math.sin(x / S * Math.PI * 4 + i * 2) * S / 22); g.stroke(); }
  },
  crate(g, S, c) {
    g.fillStyle = c[0]; g.fillRect(0, 0, S, S); g.fillStyle = c[1];
    for (let i = 0; i < 4; i++) g.fillRect(0, i * S / 4 + S * .03, S, S * .19);
    g.fillStyle = c[2] || c[0]; g.fillRect(0, 0, S * .13, S); g.fillRect(S * .87, 0, S * .13, S);
  },
  // 壁紙: 花と葉の飾り模様
  damask(g, S, c, o) {
    const n = o.n || 3, q = S / n; g.fillStyle = c[0]; g.fillRect(0, 0, S, S);
    for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) for (const h of [0, .5]) { const X = (x + h) * q, Y = (y + h) * q, k = h ? 2 : 1; g.fillStyle = c[k]; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, L = i % 2 ? .2 : .29; g.beginPath(); g.ellipse(X + Math.cos(a) * q * L * .6, Y + Math.sin(a) * q * L * .6, q * L * .5, q * .055, a, 0, 7); g.fill(); } g.fillStyle = c[3]; g.beginPath(); g.arc(X, Y, q * .07, 0, 7); g.fill(); g.fillStyle = c[k]; for (const [a, b] of [[.25, 0], [0, .25]]) { g.beginPath(); g.arc(X + a * q + (a ? 0 : q * .25), Y + b * q + (b ? 0 : q * .25), q * .035, 0, 7); g.fill(); } }
  },
  // 大理石: まだらと細いすじ
  marble(g, S, c, o) { const r = rng(o.seed || 15); g.fillStyle = c[0]; g.fillRect(0, 0, S, S); g.globalAlpha = .5; specks(g, S, r, 40, c.slice(1), .04, .12); g.globalAlpha = 1; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { g.strokeStyle = c[1 + i % (c.length - 1)]; g.lineWidth = S * (.004 + r() * .012); const y = r() * S, p = r() * 6, a = S * (.04 + r() * .08); g.beginPath(); for (let x = 0; x <= S; x += 4) g.lineTo(x, y + Math.sin(x / S * 6.283 + p) * a + Math.sin(x / S * 12.566 + p * 2) * a * .4); g.stroke(); } },
  // 砂: 風の波もようと、貝がらのかけら
  sand(g, S, c) { const r = rng(23); g.fillStyle = c[0]; g.fillRect(0, 0, S, S); for (let i = 0; i < 9; i++) { g.strokeStyle = c[1 + i % 2]; g.lineWidth = S * (.012 + r() * .02); g.beginPath(); for (let x = 0; x <= S; x += 4) g.lineTo(x, (i + .5) * S / 9 + Math.sin(x / S * 6.283 * (1 + i % 3) + i * 1.7) * S * .022); g.stroke(); } specks(g, S, r, 160, c.slice(1), .003, .012); },
  // 石にほった記号
  glyph(g, S, c, o) {
    const r = rng(o.seed || 3), n = 4, q = S / n; g.fillStyle = c[0]; g.fillRect(0, 0, S, S); specks(g, S, r, 90, [c[1]], .006, .03); g.lineCap = 'round'; g.lineWidth = q * .075;
    for (let y = 0; y < n; y++) { g.fillStyle = c[2]; g.fillRect(0, y * q, S, q * .05); for (let x = 0; x < n; x++) { const X = (x + .5) * q, Y = (y + .54) * q, k = Math.floor(r() * 6), e = q * .3; g.strokeStyle = g.fillStyle = c[2 + (x + y) % (c.length - 2)]; g.beginPath(); if (k === 0) { g.arc(X, Y, e * .45, 0, 7); for (let i = 0; i < 8; i++) { const a = i * .785; g.moveTo(X + Math.cos(a) * e * .75, Y + Math.sin(a) * e * .75); g.lineTo(X + Math.cos(a) * e, Y + Math.sin(a) * e); } } else if (k === 1) for (let j = -1; j < 2; j++) for (let i = 0; i < 5; i++) g[i ? 'lineTo' : 'moveTo'](X - e + i * e / 2, Y + j * e * .6 + (i % 2 ? -e * .25 : e * .2)); else if (k === 2) for (let a = 0; a < 15; a += .4) g.lineTo(X + Math.cos(a) * a / 15 * e, Y + Math.sin(a) * a / 15 * e); else if (k === 3) { g.moveTo(X - e, Y + e); g.lineTo(X, Y - e); g.lineTo(X + e, Y + e); g.closePath(); g.moveTo(X - e * .4, Y + e * .3); g.lineTo(X + e * .4, Y + e * .3); } else if (k === 4) { g.ellipse(X, Y, e, e * .5, 0, 0, 7); g.moveTo(X + e * .5, Y); g.arc(X + e * .25, Y, e * .22, 0, 7); } else { g.moveTo(X, Y + e); g.lineTo(X, Y - e); for (const s of [-1, 1]) for (const v of [-.5, .1]) { g.moveTo(X, Y + (v + .4) * e); g.lineTo(X + s * e * .8, Y + v * e); } } g.stroke(); } }
  },
  // 絵画。o.k = 絵の番号。どれもこのゲームのためのオリジナル
  art(g, S, c, o) {
    const r = rng(40 + o.k), L = (p, f) => { g.fillStyle = f; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x * S, y * S)); g.fill(); }, O = (x, y, a, b, f, t = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x * S, y * S, a * S, b * S, t, 0, 7); g.fill(); }, hill = (y, a, f, p, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, S); for (let x = 0; x <= S; x += 4) g.lineTo(x, S * (y + a * Math.sin(x / S * f + p))); g.lineTo(S, S); g.fill(); };
    g.fillStyle = c[0]; g.fillRect(0, 0, S, S); const k = o.k;
    if (k === 0) { O(.3, .34, .22, .22, c[1]); O(.3, .34, .13, .13, c[2]); L([[.52, 0], [1, 0], [1, .5]], c[3]); L([[0, .62], [.46, 1], [0, 1]], c[4]); g.fillStyle = c[5]; g.fillRect(S * .56, S * .52, S * .3, S * .3); O(.71, .67, .1, .1, c[0]); g.strokeStyle = c[2]; g.lineWidth = S * .03; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(S * .5, S * 1.02, S * (.12 + i * .08), Math.PI, 0); g.stroke(); } }
    else if (k === 1) { O(.74, .22, .1, .1, c[1]); O(.7, .2, .09, .09, c[0]); for (let i = 0; i < 26; i++) O(r(), r() * .45, .006, .006, c[1]); hill(.5, .07, 6, 1, c[2]); hill(.66, .06, 8, 3, c[3]); for (let i = 0; i < 6; i++) { const x = .08 + i * .15, y = .66 + (i % 2) * .08; g.fillStyle = c[4]; g.fillRect(x * S, y * S, S * .1, S * .12); L([[x - .02, y], [x + .05, y - .08], [x + .12, y]], c[5]); g.fillStyle = c[1]; g.fillRect((x + .035) * S, (y + .04) * S, S * .03, S * .035); } hill(.88, .03, 9, 0, c[2]); }
    else if (k === 2) for (let i = 0; i < 12; i++) { g.strokeStyle = c[1 + i % (c.length - 1)]; g.lineWidth = S * .062; g.beginPath(); for (let x = -8; x <= S + 8; x += 4) g.lineTo(x, S * (i + .4) / 11.4 + Math.sin(x / S * 7 + i * .35) * S * .05); g.stroke(); }
    else if (k === 3) { g.fillStyle = c[1]; g.fillRect(0, S * .62, S, S * .38); O(.5, .78, .4, .09, c[2]); O(.32, .6, .12, .13, c[3]); O(.52, .56, .1, .12, c[4]); O(.52, .43, .055, .08, c[4]); O(.68, .62, .11, .11, c[5]); O(.44, .7, .07, .07, c[5]); O(.58, .71, .06, .06, c[3]); g.strokeStyle = c[1]; g.lineWidth = S * .012; g.beginPath(); g.moveTo(S * .52, S * .36); g.lineTo(S * .55, S * .29); g.moveTo(S * .32, S * .48); g.lineTo(S * .34, S * .42); g.stroke(); L([[.12, .7], [.88, .7], [.7, .9], [.3, .9]], c[2]); }
    else if (k === 4) { for (let i = 0; i < 70; i++) { const x = r(), y = r(), q = .01 + r() ** 3 * .1, f = c[1 + i % (c.length - 1)]; O(x, y, q, q * (.7 + r() * .3), f, r() * 3); for (let j = 0; j < 4; j++) O(x + (r() - .5) * q * 4, y + (r() - .5) * q * 4, q * .16, q * .16, f); } }
    else if (k === 5) { const X = [0, .18, .5, .66, 1], Y = [0, .3, .44, .8, 1]; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = c[1 + (i * 3 + j * 2) % (c.length - 1)]; g.fillRect(X[i] * S + S * .01, Y[j] * S + S * .01, (X[i + 1] - X[i]) * S - S * .02, (Y[j + 1] - Y[j]) * S - S * .02); if ((i + j) % 3 === 0) O((X[i] + X[i + 1]) / 2, (Y[j] + Y[j + 1]) / 2, .05, .05, c[0]); } }
    else if (k === 6) { for (let i = 0; i < 9; i++) { const x = .14 + (i % 3) * .34 + r() * .06, y = .2 + Math.floor(i / 3) * .28 + r() * .05, f = c[2 + i % 3]; g.strokeStyle = c[1]; g.lineWidth = S * .014; g.beginPath(); g.moveTo(x * S, y * S); g.lineTo((x + .03) * S, (y + .24) * S); g.stroke(); O(x + .06, y + .17, .05, .018, c[1], -.6); for (let j = 0; j < 6; j++) { const a = j * 1.047; O(x + Math.cos(a) * .055, y + Math.sin(a) * .055, .045, .028, f, a); } O(x, y, .032, .032, c[5]); } }
    else if (k === 7) { hill(.2, .02, 12, 0, c[1]); hill(.55, .03, 9, 2, c[2]); for (const [x, y, s, f, d] of [[.36, .42, 1, c[3], 1], [.7, .7, .7, c[4], -1], [.24, .8, .55, c[5], 1]]) { O(x, y, .2 * s, .11 * s, f); L([[x - d * .17 * s, y], [x - d * .32 * s, y - .12 * s], [x - d * .32 * s, y + .12 * s]], f); for (const v of [-.03, .05]) { g.fillStyle = c[0]; g.fillRect((x + v * s * 1.4) * S, (y - .08 * s) * S, S * .02 * s, S * .16 * s); } O(x + d * .13 * s, y - .02 * s, .018 * s, .018 * s, c[0]); } }
    else { for (let i = 0; i < 14; i++) { const x = r(), y = r(), t = r() * 6, f = c[1 + i % (c.length - 1)]; for (let j = -3; j < 4; j++) O(x + Math.cos(t + j * .42) * .085, y + Math.sin(t + j * .42) * .085, .085, .022, f, t + j * .42); } }
  },
  // 銭湯の壁画: 夕日と段々の丘と湯気
  mural(g, S, c) {
    g.fillStyle = c[0]; g.fillRect(0, 0, S, S); g.fillStyle = c[1]; g.beginPath(); g.arc(S * .7, S * .5, S * .2, 0, 7); g.fill();
    [[.52, .1, 5, c[2]], [.66, .08, 8, c[3]], [.82, .06, 11, c[4]]].forEach(([y, a, f, col], i) => {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, S); for (let x = 0; x <= S; x += 4) g.lineTo(x, S * (y + a * Math.sin(x / S * f + i * 2))); g.lineTo(S, S); g.fill();
    });
    g.strokeStyle = c[5]; g.lineWidth = S * .02; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { g.beginPath(); for (let t = 0; t <= 1; t += .05) g.lineTo(S * (.16 + i * .07 + Math.sin(t * 6) * .015), S * (.45 - t * .25)); g.stroke(); }
  },
  // ななめのしま(キャンディ)。上下左右につながる
  candy(g, S, c, o) { const n = o.n || c.length * 2, w = S / n; for (let i = -n; i < n; i++) { g.fillStyle = c[(i + n * 2) % c.length]; g.beginPath(); g.moveTo(i * w, S); g.lineTo((i + 1) * w + .5, S); g.lineTo((i + 1) * w + S + .5, 0); g.lineTo(i * w + S, 0); g.fill(); } },
  // うずまきのあめ。面いっぱいに1つ
  swirl(g, S, c, o) { const n = o.n || 8, R = S * .75; g.fillStyle = c[0]; g.fillRect(0, 0, S, S); for (let i = 0; i < n; i++) { g.fillStyle = c[i % c.length]; g.beginPath(); for (let k = 0; k <= 20; k++) { const r = R * k / 20, a = i / n * 6.283 + r / S * 5; g.lineTo(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r); } for (let k = 20; k >= 0; k--) { const r = R * k / 20, a = (i + 1.03) / n * 6.283 + r / S * 5; g.lineTo(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r); } g.fill(); } },
  // クリームの上のカラースプレー
  sprinkle(g, S, c, o) { const r = rng(o.seed || 14), q = S * (o.len || .035); g.fillStyle = c[0]; g.fillRect(0, 0, S, S); g.lineCap = 'round'; g.lineWidth = q * .42; for (let i = 0; i < (o.n || 90); i++) { const x = r() * S, y = r() * S, a = r() * 3.14, u = Math.cos(a) * q / 2, v = Math.sin(a) * q / 2; const f = c[1 + i % (c.length - 1)]; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (x + dx > -q && x + dx < S + q && y + dy > -q && y + dy < S + q) for (const [col, d, w] of [[shade(c[0], .82), q * .12, .46], [shade(f, .85), 0, .42], [f, -q * .04, .32], [shade(f, 1.35), -q * .1, .1]]) { g.strokeStyle = col; g.lineWidth = q * w; const e = w < .2 ? .6 : 1; line(g, [[x + dx - u * e + d * .5, y + dy - v * e + d], [x + dx + u * e + d * .5, y + dy + v * e + d]]); } } },
  // ケーキの断面。焼き目のついたスポンジと、いちごの輪切りをはさんだクリーム。c = [スポンジ, クリーム, 気泡, くだもの, くだものの中]。上下は面の高さにちょうど1枚
  cake(g, S, c, o) {
    const r = rng(o.seed || 6), n = o.n || 2, H = S / (n + 1), wrap = (x, q, f) => { for (const d of [-S, 0, S]) if (x + d > -q && x + d < S + q) f(x + d); };
    g.fillStyle = c[0]; g.fillRect(0, 0, S, S); for (let i = 0; i < 1500; i++) { const x = r() * S, y = r() * S, q = S * (.0012 + r() ** 3 * .006); g.fillStyle = r() < .72 ? shade(c[2], .92) : shade(c[0], 1.09); wrap(x, q * 2, X => { g.beginPath(); g.ellipse(X, y, q * 1.4, q, r(), 0, 7); g.fill(); }); }
    for (let j = 0; j <= n; j++) for (const [y, k] of [[j * H, 1], [(j + 1) * H, -1]]) { g.globalAlpha = .5; const G = g.createLinearGradient(0, y, 0, y + k * H * .2); G.addColorStop(0, shade(c[2], .78)); G.addColorStop(1, c[0]); g.fillStyle = G; g.fillRect(0, Math.min(y, y + k * H * .2), S, H * .2); g.globalAlpha = 1; } // 焼き目
    for (let j = 1; j <= n; j++) {
      const y = j * H, h = H * .3, edge = (k, d) => { const L = []; for (let i = 0; i <= 128; i++) { const x = i / 128 * S; L.push([x, y + k * h / 2 + d + Math.sin(i / 128 * 6.283 * 5 + j * k) * h * .06 + Math.sin(i / 128 * 6.283 * 11 + j) * h * .035]); } return L; }, band = (a, b, f) => { g.fillStyle = f; g.beginPath(); for (const p of [...edge(-1, a), ...edge(1, b).reverse()]) g.lineTo(...p); g.fill(); };
      band(0, h * .16, shade(c[2], .72)); band(0, 0, c[1]); band(h * .74, 0, shade(c[1], .93));
      for (let i = 0; i < 6; i++) { // くだものの切り口
        const x = (i + .5 + (r() - .5) * .16) * S / 6, q = h * (.36 + r() * .06), t = (r() - .5) * .5, F = (k, f) => { g.fillStyle = f; g.beginPath(); for (let a = 0; a <= 24; a++) { const b = a / 24 * 6.283, R = q * k * (1 + .22 * Math.cos(b) - .1 * Math.cos(2 * b)); g.lineTo(Math.sin(b) * R * 1.12, -Math.cos(b) * R); } g.fill(); };
        g.save(); g.translate(x, y); g.rotate(t); g.translate(0, h * .05); F(1.1, shade(c[1], .84)); F(1, shade(c[3], .84)); g.translate(0, -h * .015); F(.95, c[3]); F(.7, c[4]); F(.3, shade(c[4], 1.25)); g.strokeStyle = shade(c[4], 1.25); g.lineWidth = q * .05; for (let a = 0; a < 12; a++) { const b = a * .5236; line(g, [[Math.sin(b) * q * .3, -Math.cos(b) * q * .3], [Math.sin(b) * q * .74, -Math.cos(b) * q * .74]]); } g.restore();
      }
    }
  },
  // いちごの表面。つぶつぶのたねと、そのまわりのくぼみ。下(へた)のほうは白っぽい
  berry(g, S, c) { const G = g.createLinearGradient(0, S, 0, 0); G.addColorStop(0, shade(c[0], 1.25)); G.addColorStop(.25, c[0]); G.addColorStop(1, shade(c[0], .86)); g.fillStyle = G; g.fillRect(0, 0, S, S); const n = 14, m = 9; for (let j = 0; j < m; j++) for (let i = -1; i <= n; i++) { const x = (i + (j % 2) * .5) * S / n, y = S * (.06 + j * .098), a = S / n * .2, b = S / m * .2; g.fillStyle = shade(c[0], .72); g.beginPath(); g.ellipse(x, y, a * 1.5, b * 1.4, 0, 0, 7); g.fill(); g.fillStyle = c[1]; g.beginPath(); g.ellipse(x, y + b * .15, a * .8, b, 0, 0, 7); g.fill(); } },
  // チョコチップクッキー。焼き色のむら、ひび、つやのあるチョコ。c = [生地, チョコ]
  chip(g, S, c, o) {
    const r = rng(o.seed || 25); g.fillStyle = c[0]; g.fillRect(0, 0, S, S); specks(g, S, r, 160, [shade(c[0], .93), shade(c[0], 1.07), shade(c[0], .87)], .006, .04); g.strokeStyle = shade(c[0], .74); g.lineCap = 'round'; g.lineWidth = S * .005;
    for (let i = 0; i < 26; i++) { const x = r() * S, y = r() * S, a = r() * 6, L = [[0, 0]]; for (let k = 0; k < 4; k++) L.push([L[k][0] + Math.cos(a + r() * 1.4) * S * .022, L[k][1] + Math.sin(a + r() * 1.4) * S * .022]); for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) line(g, L.map(p => [p[0] + x + dx, p[1] + y + dy])); }
    const n = 5; for (let i = 0; i < n * n; i++) { const x = (i % n + .2 + r() * .6) * S / n, y = (Math.floor(i / n) + .2 + r() * .6) * S / n, q = S * (.025 + r() * .022), a = r() * 3; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) for (const [k, f, e] of [[1.2, shade(c[0], .7), .12], [1, c[1], 0], [.42, shade(c[1], 1.7), -.3]]) { g.fillStyle = f; g.beginPath(); g.ellipse(x + dx + e * q, y + dy + e * q, q * k, q * k * .78, a, 0, 7); g.fill(); } }
  },
  // 毛なみ(ぬいぐるみ)
  fur(g, S, c, o) { const r = rng(o.seed || 19), q = S * .035; g.fillStyle = c[0]; g.fillRect(0, 0, S, S); g.lineCap = 'round'; g.lineWidth = S * .008; for (let i = 0; i < 700; i++) { const x = r() * S, y = r() * S, a = 1.2 + r() * .8; g.strokeStyle = c[1 + i % (c.length - 1)]; for (const dx of [-S, 0, S]) for (const dy of [-S, 0]) line(g, [[x + dx, y + dy], [x + dx + Math.cos(a) * q, y + dy + Math.sin(a) * q]]); } },
  // 積み木の1面。c = [木, ふち, 絵]。o.k = 絵の番号
  block(g, S, c, o) { const k = o.k || 0, r = rng(3 + k); g.fillStyle = c[1]; g.fillRect(0, 0, S, S); g.fillStyle = c[0]; g.beginPath(); g.roundRect(S * .1, S * .1, S * .8, S * .8, S * .07); g.fill(); for (let i = 0; i < 6; i++) { g.strokeStyle = shade(c[0], .93); g.lineWidth = S * .006; line(g, Array.from({ length: 12 }, (_, j) => [S * (.12 + j * .069), S * (.2 + i * .12 + .012 * Math.sin(j + i))])); } g.fillStyle = c[2]; g.beginPath(); const M = S / 2, R = S * .27; if (k === 0) for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, q = i % 2 ? R * .48 : R * 1.12; g.lineTo(M + Math.cos(a) * q, M + Math.sin(a) * q); } else if (k === 1) g.arc(M, M, R, 0, 7); else if (k === 2) { g.moveTo(M, M - R); g.lineTo(M + R, M + R * .8); g.lineTo(M - R, M + R * .8); } else if (k === 3) { g.arc(M, M, R, .6, 5.7); g.arc(M + R * .5, M, R * .74, 5.2, 1.1, true); } else if (k === 4) for (let i = 0; i < 5; i++) { const a = i * 1.257, X = M + Math.cos(a) * R * .6, Y = M + Math.sin(a) * R * .6; g.moveTo(X, Y); g.arc(X, Y, R * .42, 0, 7); } else { g.rect(M - R * .3, M - R, R * .6, R * 2); g.rect(M - R, M - R * .3, R * 2, R * .6); } g.fill(); if (k === 4) { g.fillStyle = c[1]; g.beginPath(); g.arc(M, M, R * .3, 0, 7); g.fill(); } specks(g, S, r, 20, [shade(c[0], .9)], .003, .007); },
  // 道路の絵のプレイマット
  road(g, S, c) { const r = rng(21); g.fillStyle = c[0]; g.fillRect(0, 0, S, S); specks(g, S, r, 70, [shade(c[0], .9), shade(c[0], 1.08)], .006, .02); const w = S * .1; for (const p of [.2, .7]) { g.fillStyle = c[1]; g.fillRect(p * S - w / 2, 0, w, S); g.fillRect(0, p * S - w / 2, S, w); } g.fillStyle = c[2]; for (const p of [.2, .7]) for (let i = 0; i < 20; i++) { const t = (i + .25) / 20; if ([.2, .7].some(q => Math.abs(t + .012 - q) < .07)) continue; g.fillRect(p * S - S * .005, t * S, S * .01, S * .025); g.fillRect(t * S, p * S - S * .005, S * .025, S * .01); } [[.45, .45, 0], [.33, .52, 1], [.55, .33, 2], [.88, .4, 1], [.42, .9, 2], [.9, .9, 0], [.06, .45, 2], [.55, .58, 1], [.32, .3, 0]].forEach(([x, y, k]) => { g.fillStyle = c[3 + k]; if (k) { g.fillRect(x * S - S * .045, y * S - S * .04, S * .09, S * .08); g.fillStyle = c[2]; g.fillRect(x * S - S * .02, y * S - S * .02, S * .04, S * .04); } else { g.beginPath(); g.ellipse(x * S, y * S, S * .075, S * .05, .4, 0, 7); g.fill(); } }); },
  // ノートの紙。c = [紙, けい線, 落書きの線, 差し色...]。o.grid = 方眼、o.rule = けい線の数(0でなし)
  paper(g, S, c, o) {
    g.fillStyle = c[0]; g.fillRect(0, 0, S, S); const n = o.rule ?? 8; g.strokeStyle = c[1]; for (let i = 0; i < n; i++) { g.lineWidth = S * (o.grid && i % 4 === 0 ? .005 : .0028); const y = (i + .5) * S / n; line(g, [[0, y], [S, y]]); if (o.grid) line(g, [[y, 0], [y, S]]); }
    if (o.n !== 0) doodles(g, S, c.slice(2), o);
  },
  // えんぴつの斜線。o.cross で網目、o.wild でぐるぐるの塗りつぶし
  hatch(g, S, c, o) {
    const r = rng(o.seed || 6), n = o.n || 14; g.fillStyle = c[0]; g.fillRect(0, 0, S, S); g.strokeStyle = c[1]; g.lineCap = 'round'; g.lineWidth = S * (o.w || .009);
    if (o.wild) for (let j = 0; j < n; j++) { const y = (j + .5) * S / n, a = S / n * .8; for (const dy of [-S, 0, S]) { const L = []; for (let x = 0; x <= S; x += S / 256) L.push([x + Math.sin(x / S * 6.283 * 8 + j) * a * .7, y + dy + Math.cos(x / S * 6.283 * 8 + j) * a + Math.sin(x / S * 6.283 + j * 2) * a * .4]); line(g, L); } }
    else for (const d of o.cross ? [1, -1] : [1]) for (let i = -n; i < n * 2; i++) { const x = (i + .5) * S / n; line(g, Array.from({ length: 9 }, (_, k) => [x + d * k / 8 * S + Math.sin(k * .785 * 2 + (i + n) % n) * S * .004, S - k / 8 * S])); }
  },
  // 線で描いたれんが(o.wood なら木の板、o.scale ならうろこ)
  sketch(g, S, c, o) {
    const r = rng(o.seed || 12), n = o.n || 6, q = S / n; g.fillStyle = c[0]; g.fillRect(0, 0, S, S); g.strokeStyle = c[1]; g.lineCap = 'round'; g.lineWidth = S * (o.w || .008);
    if (o.scale) for (let j = 0; j <= n * 2; j++) for (let i = -1; i <= n; i++) { const x = (i + .5 + (j % 2) * .5) * q, y = j * q / 2; for (const R of [.5, .3]) { g.beginPath(); g.arc(x, y - q * .5, q * R, .1, 3.04); g.stroke(); } }
    else if (o.wood) for (let j = 0; j < n; j++) { line(g, [[0, j * q], [S, j * q]]); const x = r() * S; line(g, [[x, j * q], [x, (j + 1) * q]]); g.lineWidth = S * .004; for (const t of [.32, .66]) line(g, Array.from({ length: 33 }, (_, k) => [k / 32 * S, (j + t) * q + Math.sin(k / 32 * 6.283 * 2 + j * 2) * q * .1])); g.beginPath(); g.ellipse((.2 + r() * .6) * S, (j + .5) * q, q * .16, q * .08, 0, 0, 7); g.stroke(); g.lineWidth = S * (o.w || .008); }
    else for (let j = 0; j < n; j++) for (let i = -1; i <= n / 2; i++) { const x = (i + (j % 2) * .5) * q * 2, y = j * q, m = q * .07; line(g, [[x + m, y + m], [x + q * 2 - m, y + m], [x + q * 2 - m, y + q - m], [x + m, y + q - m], [x + m, y + m]]); if ((i + 1 + j * 2) % 5 === 0) for (let k = 0; k < 4; k++) line(g, [[x + q * (.5 + k * .22), y + q * .75], [x + q * (.68 + k * .22), y + q * .35]]); }
  },
  // まんがの網点。下へ行くほど点が大きい
  tone(g, S, c, o) { const n = o.n || 16, q = S / n; g.fillStyle = c[0]; g.fillRect(0, 0, S, S); g.fillStyle = c[1]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (const h of [0, .5]) { const e = .5 - .5 * Math.cos((y + h) / n * 6.283); g.beginPath(); g.arc((x + .25 + h) * q, (y + .25 + h) * q, q * (.1 + e * .2), 0, 7); g.fill(); } },
  // 本の背表紙。c[0] = 棚の奥の暗い色
  // 葉のしげみや草。c[0] = いちばん奥の暗い色
  leaf(g, S, c, o) {
    g.fillStyle = c[0]; g.fillRect(0, 0, S, S);
    for (const [x, y, w, h, , k] of clumps(o)) for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) { if ((x + dx) * S > S || (x + w + dx) * S < 0 || (y + dy) * S > S || (y + h + dy) * S < 0) continue; g.save(); g.translate((x + w / 2 + dx) * S, (y + h / 2 + dy) * S); g.rotate((k % 7) * .45); g.fillStyle = c[1 + k % (c.length - 1)]; g.beginPath(); g.ellipse(0, 0, w * S * .52, h * S * .4, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,220,.1)'; g.beginPath(); g.ellipse(-w * S * .1, -h * S * .1, w * S * .3, h * S * .16, 0, 0, 7); g.fill(); g.restore(); }
  },
  // 岩肌。まだらと細いひび
  rock(g, S, c, o) {
    const r = rng(o.seed || 9); g.fillStyle = c[0]; g.fillRect(0, 0, S, S); g.globalAlpha = .5;
    for (let i = 0; i < 60; i++) { const x = r() * S, y = r() * S, q = S * (.03 + r() * .1); g.fillStyle = c[1 + i % (c.length - 1)]; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { g.beginPath(); g.ellipse(x + dx, y + dy, q, q * .6, i, 0, 7); g.fill(); } }
    g.globalAlpha = 1; if (o.lichen) specks(g, S, r, 60, o.lichen, .006, .026); // 岩についた苔
  },
  // 地球儀
  globe(g, S, c) {
    g.fillStyle = c[0]; g.fillRect(0, 0, S, S); const r = rng(6); for (let k = 0; k < 5; k++) { const x = (k + .5) / 5 * S, y = S * (.35 + r() * .3); for (let i = 0; i < 9; i++) { g.fillStyle = c[1 + (k + i) % 2]; g.beginPath(); g.ellipse(x + (r() - .5) * S * .13, y + (r() - .5) * S * .3, S * (.02 + r() * .035), S * (.03 + r() * .06), r() * 3, 0, 7); g.fill(); } }
    g.fillStyle = c[3]; g.fillRect(0, 0, S, S * .07); g.fillRect(0, S * .94, S, S * .06); g.fillRect(0, S * .495, S, S * .01);
  },
  books(g, S, c, o) {
    g.fillStyle = c[0]; g.fillRect(0, 0, S, S);
    for (const [x, y, w, h, , k] of spines(o)) { g.fillStyle = c[1 + k % (c.length - 1)]; g.fillRect(x * S, y * S, w * S, h * S); g.fillStyle = 'rgba(255,248,225,.75)'; if (k % 3) g.fillRect((x + w * .2) * S, (y + h * .2) * S, w * .6 * S, h * (k % 2 ? .1 : .22) * S); }
  },
  rings(g, S, c) { for (let i = 0; i < 9; i++) { g.fillStyle = c[i % 2 ? 1 : 0]; g.beginPath(); g.arc(S / 2 + i, S / 2 - i * .6, S * (.72 - i * .078), 0, 7); g.fill(); } },
  check(g, S, c) { g.fillStyle = c[0]; g.fillRect(0, 0, S, S); g.globalAlpha = .55; g.fillStyle = c[1]; for (let i = 0; i < 4; i += 2) { g.fillRect(i * S / 4, 0, S / 4, S); g.fillRect(0, i * S / 4, S, S / 4); } g.globalAlpha = 1; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = shade((x >> 1) % 2 && (y >> 1) % 2 ? c[0] : c[1], (x + y) % 2 ? .9 : .8); g.globalAlpha = .5; motif(g, (x + y) % 2 ? 1 : 0, (x + .5) * S / 8, (y + .5) * S / 8, S / 13); } g.globalAlpha = 1; },
  noren(g, S, c) {
    g.fillStyle = c[0]; g.fillRect(0, 0, S, S); g.fillStyle = c[1];
    for (let i = 1; i < 4; i++) g.fillRect(i * S / 4 - 2, S * .22, 4, S);
    g.fillRect(0, S * .08, S, S * .05); g.lineWidth = S * .035; g.strokeStyle = c[1];
    for (let i = 0; i < 4; i++) { g.beginPath(); g.arc((i + .5) * S / 4, S * .6, S * .07, 0, Math.PI * 1.6); g.stroke(); }
  },
};

// 模様のどこが出っぱるか。[左, 上, 幅, 高さ, 低さ(0が表面、1が底)] を模様1枚に対する割合で並べる
const cells = (n, pad, f) => Array.from({ length: n * n }, (_, i) => { const x = i % n, y = Math.floor(i / n); return f ? f(x, y) : [x / n + pad, y / n + pad, 1 / n - pad * 2, 1 / n - pad * 2]; });
const RELIEF = {
  tiles: o => o.even ? null : ({ deep: o.deep || .014, edge: o.edge || .012, rough: o.deep ? .1 : .28, cells: cells(o.n || 4, .009) }),
  cobble: () => ({ deep: .024, edge: .034, rough: .22, round: true, cells: cells(5, .012) }),
  bricks: () => ({ deep: .02, edge: .012, rough: .5, cells: Array.from({ length: 6 }, (_, y) => [0, 1, 2].map(x => [x / 3 + (y % 2 ? 1 / 6 : 0) + .008, y / 6 + .008, 1 / 3 - .016, 1 / 6 - .016])).flat().flatMap(c => c[0] + c[2] > 1 ? [c, [c[0] - 1, ...c.slice(1)]] : [c]) }),
  planks: o => { const n = o.n || 4, r = rng(o.seed || 5), out = []; for (let i = 0; i < n; i++) { r(); const s = r(); out.push([s - 1 + .006, i / n + .005, .988, 1 / n - .01], [s + .006, i / n + .005, .988, 1 / n - .01]); } return { deep: .012, edge: .008, rough: .35, cells: out }; },
  crate: () => ({ deep: .034, edge: .008, rough: .08, cells: [...[0, 1, 2, 3].map(i => [0, i / 4 + .03, 1, .19, .5]), [0, 0, .13, 1], [.87, 0, .13, 1]] }),
  leaf: o => ({ deep: o.deep || .05, edge: .05, rough: .35, round: true, cells: clumps(o).map(s => s.slice(0, 5)) }),
  rock: () => ({ deep: .012, edge: .03, rough: .6, round: true, cells: cells(4, .01) }),
  books: o => ({ deep: .06, edge: .008, rough: .05, cells: spines(o).map(s => s.slice(0, 5)) }),
  dots: o => ({ deep: .016, edge: .016, rough: .1, round: true, cells: cells(o.n || 4, .06) }),
  stripes: o => o.h ? { deep: .026, edge: .024, rough: 0, cells: Array.from({ length: o.n / 2 }, (_, i) => [-.1, i * 2 / o.n, 1.2, 1 / o.n]) } : null,
};
// 模様のひとまとまり(1枚、1個、1列)の大きさ [横, 縦]。0 は、どこで終わってもおかしくない向き
const stepOf = (kind, o, c) => {
  const s = o.size || 1, u = v => [v, v]; switch (kind) {
    case 'crate': return u(s); case 'tiles': return u(s / (o.n || 4) * (o.checker ? 2 : 1)); case 'cobble': return u(s / 5); case 'bricks': return [s / 3, s / 6]; case 'dots': return u(s / (o.n || 4)); case 'damask': return u(s / (o.n || 3)); case 'glyph': return u(s / 4); case 'check': return u(s / 2); case 'tone': return u(s / (o.n || 16));
    case 'planks': return [o.paper ? s / o.paper : 0, s / (o.n || 4)]; case 'stripes': return o.h ? [0, s / (o.n || c.length)] : [s / (o.n || c.length), 0]; case 'cake': return [s / 6, 0];
    case 'sketch': return o.wood ? [0, s / (o.n || 6)] : [s / (o.n || 6) * (o.scale ? 1 : 2), s / (o.n || 6)]; case 'paper': return o.n === 0 ? [o.grid && o.rule !== 0 ? s / (o.rule ?? 8) : 0, o.rule !== 0 ? s / (o.rule ?? 8) : 0] : u(s / (o.n || 5));
  } return [0, 0];
};
const cache = new Map();
/** 素材を作る。size = 模様1枚が覆う長さ(m)。fit:true なら面いっぱいに1枚貼る。 */
export function pattern(kind, colors, o = {}) {
  const key = JSON.stringify([kind, colors, o]); if (cache.has(key)) return cache.get(key);
  const D = kind === 'flat' ? 4 : ['mural', 'paper', 'hatch', 'sketch', 'tone', 'sprinkle', 'cake', 'berry', 'chip', 'fur', 'swirl', 'road'].includes(kind) || o.deco || o.paper ? 512 : 256, S = kind === 'flat' ? 4 : D * 2, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.scale(S / D, S / D); PAINT[kind](g, D, colors, o);
  const px = g.getImageData(0, 0, S, S).data, map = new THREE.CanvasTexture(cv);
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const m = {
    kind, dark: !!o.dark, relief: RELIEF[kind]?.(o) || null, size: o.size || 1, fit: !!o.fit, row: kind === 'books' || kind === 'cake', // row = 上下は面の高さにちょうど1段(本の列が途中で切れない)
     step: stepOf(kind, o, colors),
    // タイル、石、れんが、しまなどが面の端で途中から切れないよう、くり返しをちょうどの数に合わせる。axis: 0 = 横、1 = 縦
    fitted(v, axis = 0) { const u = this.step[axis]; return u ? Math.max(1, Math.round(v / u)) * u : v; }, three: receive(new (o.gloss ? THREE.MeshPhongMaterial : THREE.MeshLambertMaterial)({ map, ...(o.gloss ? { shininess: o.shine || 45, specular: new THREE.Color(o.gloss, o.gloss, o.gloss) } : {}), emissive: o.glow ? new THREE.Color(colors[0]) : 0x000000, emissiveIntensity: o.glow || 0 })),
    sample(u, v) { u -= Math.floor(u); v -= Math.floor(v); const i = (Math.min(S - 1, Math.floor((1 - v) * S)) * S + Math.min(S - 1, Math.floor(u * S))) * 4; return [px[i], px[i + 1], px[i + 2]]; },
  };
  m.three.userData.pattern = m; cache.set(key, m); return m;
}
