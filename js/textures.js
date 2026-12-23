// 模様づくり。色はすべて canvas に描くので、スポイトやCPUが「塗るべき色」を正確に読める。
import * as THREE from '../vendor/three.module.min.js';

export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const shade = (h, k) => `rgb(${hexRgb(h).map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join()})`;

const spines = o => { const r = rng(o.seed || 13), out = []; for (let x = .01; x < .97;) { const w = Math.min(.05 + r() * .06, .99 - x), t = .1 + r() * .22; out.push([x, t, w - .004, 1 - t, r() * .4, Math.floor(r() * 60)]); x += w; } return out; };
const clumps = o => { const n = o.n || 6, r = rng(o.seed || 4), out = []; for (let i = 0; i < n * n; i++) { const w = (.9 + r() * .7) / n, h = (.8 + r() * .6) / n; out.push([(i % n + r() * .9 - .3) / n, (Math.floor(i / n) + r() * .9 - .3) / n, w, h, r() * .6, Math.floor(r() * 99)]); } return out; };
// 模様の一覧。c は色の配列、S は canvas の一辺(px)
const PAINT = {
  flat(g, S, c) { g.fillStyle = c[0]; g.fillRect(0, 0, S, S); },
  tiles(g, S, c, o) {
    const n = o.n || 4, q = S / n, r = rng(o.seed || 3);
    g.fillStyle = c[0]; g.fillRect(0, 0, S, S);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const base = o.checker ? c[1 + (x + y) % (c.length - 1)] : c[1 + Math.floor(r() * (c.length - 1))];
      g.fillStyle = shade(base, .97 + r() * .05); g.fillRect(x * q + 2, y * q + 2, q - 4, q - 4);
    }
  },
  planks(g, S, c, o) {
    const n = o.n || 4, q = S / n, r = rng(o.seed || 5);
    for (let i = 0; i < n; i++) {
      g.fillStyle = shade(c[i % c.length], .94 + r() * .1); g.fillRect(0, i * q, S, q);
      g.strokeStyle = 'rgba(60,25,10,.13)'; g.lineWidth = 2;
      for (let k = 0; k < 3; k++) { const y = i * q + q * (.2 + k * .28); g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); }
      g.fillStyle = 'rgba(50,20,10,.5)'; g.fillRect(0, i * q, S, 2); g.fillRect(r() * S, i * q, 2, q);
    }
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
  },
  cobble(g, S, c, o) {
    const n = 5, q = S / n, r = rng(o.seed || 11); g.fillStyle = c[0]; g.fillRect(0, 0, S, S);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      g.fillStyle = c[1 + Math.floor(r() * (c.length - 1))]; g.beginPath();
      g.roundRect(x * q + 3, y * q + 3, q - 6, q - 6, q * .28); g.fill();
    }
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
  // 銭湯の壁画: 夕日と段々の丘と湯気
  mural(g, S, c) {
    g.fillStyle = c[0]; g.fillRect(0, 0, S, S); g.fillStyle = c[1]; g.beginPath(); g.arc(S * .7, S * .5, S * .2, 0, 7); g.fill();
    [[.52, .1, 5, c[2]], [.66, .08, 8, c[3]], [.82, .06, 11, c[4]]].forEach(([y, a, f, col], i) => {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, S); for (let x = 0; x <= S; x += 4) g.lineTo(x, S * (y + a * Math.sin(x / S * f + i * 2))); g.lineTo(S, S); g.fill();
    });
    g.strokeStyle = c[5]; g.lineWidth = S * .02; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { g.beginPath(); for (let t = 0; t <= 1; t += .05) g.lineTo(S * (.16 + i * .07 + Math.sin(t * 6) * .015), S * (.45 - t * .25)); g.stroke(); }
  },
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
    g.globalAlpha = 1;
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
  check(g, S, c) { g.fillStyle = c[0]; g.fillRect(0, 0, S, S); g.globalAlpha = .55; g.fillStyle = c[1]; for (let i = 0; i < 4; i += 2) { g.fillRect(i * S / 4, 0, S / 4, S); g.fillRect(0, i * S / 4, S, S / 4); } g.globalAlpha = 1; },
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
  tiles: o => ({ deep: .014, edge: .012, rough: .28, cells: cells(o.n || 4, .009) }),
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
const cache = new Map();
/** 素材を作る。size = 模様1枚が覆う長さ(m)。fit:true なら面いっぱいに1枚貼る。 */
export function pattern(kind, colors, o = {}) {
  const key = JSON.stringify([kind, colors, o]); if (cache.has(key)) return cache.get(key);
  const D = kind === 'flat' ? 4 : kind === 'mural' ? 512 : 256, S = kind === 'flat' ? 4 : D * 2, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.scale(S / D, S / D); PAINT[kind](g, D, colors, o);
  const px = g.getImageData(0, 0, S, S).data, map = new THREE.CanvasTexture(cv);
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const m = {
    kind, relief: RELIEF[kind]?.(o) || null, size: o.size || 1, fit: !!o.fit, unit: kind === 'crate' ? o.size || 1 : kind === 'tiles' ? (o.size || 1) / (o.n || 4) * (o.checker ? 2 : 1) : 0,
    // タイルや木箱の板が面の端で細切れにならないよう、模様のくり返しをちょうどの数に合わせる
    fitted(v) { return this.unit ? Math.max(1, Math.round(v / this.unit)) * this.unit : v; }, three: new THREE.MeshLambertMaterial({ map, emissive: o.glow ? new THREE.Color(colors[0]) : 0x000000, emissiveIntensity: o.glow || 0 }),
    sample(u, v) { u -= Math.floor(u); v -= Math.floor(v); const i = (Math.min(S - 1, Math.floor((1 - v) * S)) * S + Math.min(S - 1, Math.floor(u * S))) * 4; return [px[i], px[i + 1], px[i + 2]]; },
  };
  m.three.userData.pattern = m; cache.set(key, m); return m;
}
