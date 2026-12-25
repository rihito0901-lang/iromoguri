// 人と同じくらいの大きさの小物。壁ぎわ、机や台の上、壁の低い所に散らして、小さな人の形をまぎれさせる。
// 色は1枚の色見本(PALETTE)から選ぶので、どれだけ種類が増えても描画の回数はほとんど増えない
import { pattern } from './textures.js';

const PALETTE = { cream: '#fff3dc', yellow: '#ffce3d', red: '#d9534a', blue: '#4a86b8', green: '#5a9e6a', pink: '#f0a5a5', wood: '#d2a068', bark: '#7a4f36', ink: '#3a2a33', orange: '#e98a45', teal: '#5fb3b0', grey: '#9aa7ab', purple: '#7a5a94', leaf: '#4c7f43', sand: '#d8c19a', brick: '#b06347' };
const NAMES = Object.keys(PALETTE), N = NAMES.length;

// 小物の一覧。r = 場所をとる半径、h = 高さ。k = 下の寸法の何倍で置くか(省くと2倍)。形の近いポーズの人と同じ大きさにする:
// 縦長の物は立ち姿(高さ約37cm)、丸い物は「まるまる」や「すわる」(高さ16〜23cm)、細長い物は「ねそべる」(長さ約37cm)。
// t は置き場所を原点にした道具で、c は毎回変わる色を1つ返す
const ITEMS = {
  bottle: { k: 2.55, r: .035, h: .15, make(t, c) { t.cyl(0, 0, 0, .03, .1, c('yellow', 'pink', 'blue', 'green', 'cream', 'orange')); t.cyl(0, .1, 0, .03, .02, 'cream', .012); t.cyl(0, .12, 0, .015, .025, c('red', 'cream', 'ink')); } },
  soap: { k: 2.6, r: .055, h: .05, make(t, c) { t.box(0, 0, 0, .1, .015, .07, 'wood'); t.box(0, .015, 0, .075, .03, .048, c('cream', 'pink', 'teal')); } },
  duck: { r: .055, h: .12, make(t) { t.ball(0, -.01, 0, .045, 'yellow'); t.ball(.022, .055, 0, .028, 'yellow'); t.box(.054, .076, 0, .02, .01, .024, 'orange'); } },
  towels: { k: 1.8, r: .09, h: .1, make(t, c) { for (let i = 0; i < 3; i++) t.box(0, i * .032, 0, .16 - i * .008, .033, .11, c('cream', 'teal', 'pink', 'blue')); } },
  basin: { k: 1.5, r: .11, h: .08, make(t, c) { t.cyl(0, 0, 0, .085, .075, c('yellow', 'wood', 'pink'), .105); t.cyl(0, .072, 0, .092, .006, 'ink'); } },
  tin: { k: 2.3, r: .045, h: .1, make(t, c) { t.cyl(0, 0, 0, .04, .1, 'grey'); t.cyl(0, .018, 0, .0425, .062, c('red', 'blue', 'green', 'orange')); } },
  pot: { k: 1.85, r: .075, h: .2, make(t, c) { t.cyl(0, 0, 0, .05, .09, 'brick', .066); t.cyl(0, .086, 0, .058, .008, 'ink'); for (let i = 0; i < 5; i++) t.cyl(Math.sin(i * 1.26) * .03, .09, Math.cos(i * 1.26) * .03, .016, .07 + i % 3 * .02, c('leaf', 'green'), .002); } },
  crate: { k: 1.8, r: .12, h: .16, make(t, c) { t.box(0, 0, 0, .2, .13, .15, 'wood'); for (const y of [.02, .08]) for (const s of [-1, 1]) t.box(0, y, s * .078, .204, .035, .008, 'bark'); t.ball(-.05, .1, 0, .034, c('red', 'orange', 'green')); t.ball(.03, .1, .02, .034, c('red', 'orange', 'yellow')); } },
  books: { r: .085, h: .12, make(t, c) { let y = 0; for (let i = 0; i < 3; i++) { const h = .024 + i % 2 * .012; t.box((i % 2) * .008, y, 0, .15, h, .11, c('red', 'blue', 'green', 'purple', 'orange')); t.box(.008 + (i % 2) * .008, y + .004, .005, .146, h - .008, .112, 'cream'); y += h; } } },
  shoes: { r: .08, h: .06, make(t, c) { const k = c('red', 'blue', 'cream', 'green'); for (const s of [-1, 1]) { t.box(0, 0, s * .04, .14, .016, .054, 'cream'); t.box(.03, .016, s * .04, .076, .024, .048, k); t.box(-.045, .016, s * .04, .044, .044, .048, k); } } },
  bag: { k: 1.9, r: .1, h: .2, make(t, c) { const k = c('red', 'blue', 'brick', 'green'); t.box(0, 0, 0, .16, .18, .085, k); t.box(0, .07, .046, .164, .114, .012, k); t.box(0, .055, .054, .03, .03, .008, 'yellow'); t.box(0, .18, 0, .06, .016, .016, 'ink'); } },
  blocks: { r: .085, h: .12, make(t, c) { t.box(-.034, 0, 0, .06, .06, .06, c('red', 'yellow')); t.box(.036, 0, .01, .06, .06, .06, c('blue', 'green')); t.box(0, .06, .004, .058, .058, .058, c('orange', 'purple', 'teal')); } },
  fruit: { r: .05, h: .1, make(t, c) { t.ball(0, -.008, 0, .045, c('orange', 'red', 'green', 'yellow')); t.cyl(0, .078, 0, .005, .016, 'leaf'); } },
  toadstool: { r: .085, h: .18, make(t, c) { const k = c('red', 'orange', 'purple', 'sand', 'brick'), s = c('ink', 'cream', 'red') === 'ink' ? 1.75 : .9; t.cyl(0, 0, 0, .018 * s, .07 * s, 'cream', .013 * s); t.cyl(0, .062 * s, 0, .05 * s, .022 * s, k, .042 * s); t.cyl(0, .084 * s, 0, .042 * s, .022 * s, k, .012 * s); } },
  cone: { r: .045, h: .12, make(t) { t.cyl(0, 0, 0, .034, .04, 'bark', .04); t.cyl(0, .034, 0, .042, .036, 'brick', .03); t.cyl(0, .066, 0, .032, .038, 'bark', .006); } },
  pebbles: { r: .09, h: .07, make(t, c) { t.ball(-.03, -.03, 0, .05, 'grey'); t.ball(.045, -.03, .025, .038, c('grey', 'sand')); t.ball(.02, -.02, -.045, .028, 'grey'); } },
  fern: { k: 2.45, r: .08, h: .17, make(t, c) { for (let i = 0; i < 7; i++) t.cyl(Math.sin(i * .9) * .042, 0, Math.cos(i * .9) * .042, .014, .08 + i % 3 * .035, c('leaf', 'green'), .002); } },
  vase: { k: 2.6, r: .055, h: .17, make(t, c) { const k = c('blue', 'brick', 'teal', 'purple', 'sand'); t.cyl(0, 0, 0, .026, .012, 'ink'); t.cyl(0, .01, 0, .026, .05, k, .046); t.cyl(0, .058, 0, .046, .014, 'cream'); t.cyl(0, .07, 0, .046, .05, k, .018); t.cyl(0, .118, 0, .018, .02, k, .03); } },
  shapes: { k: 2.5, r: .08, h: .15, make(t, c) { t.box(0, 0, 0, .12, .025, .12, 'cream'); t.box(0, .025, 0, .062, .06, .062, c('red', 'blue', 'yellow')); t.ball(0, .082, 0, .03, c('orange', 'teal', 'purple')); } },
  easel: { k: 2.5, r: .08, h: .16, make(t, c) { t.box(0, .03, 0, .11, .1, .008, 'cream'); t.box(0, .045, .005, .088, .035, .003, c('blue', 'teal', 'green')); t.box(0, .08, .005, .088, .035, .003, c('orange', 'yellow', 'pink')); for (const s of [-1, 1]) t.box(s * .04, 0, -.008, .009, .15, .009, 'bark'); t.box(0, .022, .006, .12, .009, .02, 'bark'); t.box(0, 0, -.045, .009, .09, .009, 'bark'); t.box(0, .082, -.028, .009, .009, .04, 'bark'); } },
  coins: { k: 2.6, r: .06, h: .05, make(t) { [[0, 0, 5], [.04, .012, 3], [-.034, .024, 2], [.004, -.04, 2]].forEach(([u, v, n]) => { for (let i = 0; i < n; i++) t.cyl(u + (i % 2) * .003, i * .008, v, .019, .007, 'yellow', .018); }); } },
  potion: { r: .045, h: .14, make(t, c) { t.ball(0, -.004, 0, .038, c('green', 'purple', 'red', 'teal')); t.cyl(0, .062, 0, .013, .04, 'cream'); t.cyl(0, .1, 0, .017, .014, 'wood'); } },
  candle: { k: 3.2, r: .045, h: .13, make(t) { t.cyl(0, 0, 0, .036, .01, 'grey', .04); t.cyl(0, .01, 0, .017, .08, 'cream'); t.cyl(0, .088, 0, .008, .026, 'orange', .001); } },
  bones: { k: 2.3, r: .1, h: .06, make(t) { t.rod(0, 0, 0, .011, .14, 'cream'); for (const s of [-1, 1]) for (const v of [-1, 1]) t.ball(s * .07, 0, v * .011, .013, 'cream'); t.rod(.01, .022, .03, .009, .11, 'sand'); } },
  // お菓子
  cupcake: { k: 2, r: .05, h: .12, make(t, c) { t.cyl(0, 0, 0, .032, .045, c('red', 'blue', 'bark', 'teal'), .046); t.lathe(0, .042, 0, [[.044, 0], [.052, .008], [.048, .02], [.04, .026], [.04, .034], [.028, .044], [.014, .056], [0, .062]], c('cream', 'pink', 'bark'), { lobes: 7, twist: 2, deep: .22 }); t.ball(0, .096, 0, .012, 'red'); } },
  donut: { k: 2.2, r: .06, h: .05, make(t, c) { t.lathe(0, 0, 0, [[.018, .012], [.026, .002], [.044, 0], [.056, .01], [.058, .02], [.05, .034]], 'wood'); t.lathe(0, .018, 0, [[.059, 0], [.056, .012], [.046, .021], [.036, .023], [.025, .018], [.017, .004]], c('pink', 'bark', 'cream', 'teal')); } },
  candy: { k: 2.4, r: .075, h: .07, make(t, c) { const k = c('red', 'blue', 'green', 'orange', 'purple'); t.ball(0, -.004, 0, .034, k); for (const s of [-1, 1]) t.fan(s * .05, .031, 0, .009, .028, .036, k, s); } },
  icecream: { k: 2.1, r: .045, h: .175, make(t, c) { t.cyl(0, 0, 0, .024, .02, 'wood'); t.cyl(0, .02, 0, .014, .066, 'wood', .034); t.cyl(0, .08, 0, .036, .01, 'sand', .037); const k = c('pink', 'cream', 'bark'); t.lathe(0, .086, 0, [[.034, 0], [.043, .005], [.04, .013]], k, { lobes: 9, deep: .14 }); t.ball(0, .08, 0, .037, k); t.ball(0, .122, 0, .028, c('teal', 'yellow', 'pink')); } },
  macaron: { k: 2.1, r: .05, h: .1, make(t, c) { for (let i = 0; i < 2; i++) { const k = c('pink', 'teal', 'yellow', 'purple', 'green'), y = i * .046; t.lathe(0, y, 0, [[.036, 0], [.043, .006], [.044, .014], [.046, .017], [.042, .019]], k); t.cyl(0, y + .018, 0, .04, .008, 'cream'); t.lathe(0, y + .025, 0, [[.042, 0], [.046, .002], [.044, .006], [.043, .012], [.034, .019], [.016, .022], [0, .0225]], k); } } },
  lolly: { k: 2.35, r: .04, h: .155, make(t, c) { t.cyl(0, 0, 0, .022, .008, 'cream'); t.cyl(0, 0, 0, .006, .11, 'cream'); t.ball(0, .09, 0, .033, c('red', 'blue', 'green', 'orange', 'purple')); } },
  cookie: { k: 2.1, r: .055, h: .08, make(t, c) { for (let i = 0; i < 4; i++) { t.lathe(i % 2 * .006, i * .018, 0, [[.044, 0], [.05, .005], [.048, .012], [.04, .018], [0, .019]], c('wood', 'sand', 'bark', 'brick')); if (i === 3) for (let j = 0; j < 5; j++) t.ball(.006 + Math.sin(j * 1.26) * .026, i * .018 + .013, Math.cos(j * 1.26) * .026, .006, 'bark'); } } },
  berry: { k: 2.3, r: .045, h: .1, make(t) { t.lathe(0, .004, 0, [[.004, 0], [.026, .001], [.036, .01], [.039, .024], [.034, .044], [.024, .062], [.011, .076], [0, .08]], 'red'); t.lathe(0, .001, 0, [[.05, 0], [.03, .006], [0, .008]], 'leaf', { lobes: 5, deep: .6 }); } },
  // おもちゃ
  crayon: { k: 2.3, r: .035, h: .16, make(t, c) { const k = c('red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink'); t.cyl(0, 0, 0, .026, .12, k); t.cyl(0, .02, 0, .0275, .08, 'cream'); t.cyl(0, .12, 0, .02, .035, k, .008); } },
  car: { k: 2.3, r: .085, h: .08, make(t, c) { const k = c('red', 'blue', 'yellow', 'green'); t.box(0, .014, 0, .15, .03, .07, k); t.box(-.01, .044, 0, .08, .028, .06, 'cream'); for (const s of [-1, 1]) for (const u of [-1, 1]) t.box(u * .045, 0, s * .034, .032, .03, .012, 'ink'); } },
  tower: { k: 2.4, r: .05, h: .155, make(t, c) { const K = ['red', 'orange', 'yellow', 'green', 'blue']; K.forEach((k, i) => t.cyl(0, i * .025, 0, .045 - i * .006, .024, k)); t.ball(0, .12, 0, .017, 'purple'); } },
  marble: { k: 2.2, r: .045, h: .085, make(t, c) { t.ball(0, -.004, 0, .042, c('red', 'blue', 'green', 'purple', 'teal', 'orange')); } },
  top: { k: 2.2, r: .055, h: .1, make(t, c) { t.cyl(0, 0, 0, .006, .03, 'bark', .05); t.cyl(0, .03, 0, .05, .016, c('red', 'blue', 'green')); t.cyl(0, .046, 0, .042, .012, 'yellow', .02); t.cyl(0, .056, 0, .008, .04, 'cream'); } },
  dice: { k: 2.2, r: .06, h: .085, make(t, c) { t.box(0, 0, 0, .08, .08, .08, c('cream', 'red', 'blue')); for (const [u, v] of [[-.02, -.02], [.02, .02], [0, 0]]) { t.box(u, .079, v, .014, .003, .014, 'ink'); t.box(u, .035 + v, .0405, .014, .014, .003, 'ink'); } } },
  twig: { k: 1.6, r: .13, h: .05, make(t) { t.rod(0, 0, 0, .016, .24, 'bark'); t.cyl(.04, .02, 0, .009, .05, 'bark', .005); t.cyl(-.05, .02, .004, .008, .035, 'bark', .004); } },
};

for (const q of Object.values(ITEMS)) { q.k ??= 2; q.r *= q.k; q.h *= q.k; }

export function clutter(b, world) {
  const pat = pattern('palette', Object.values(PALETTE)), skin = world.def.skin, /* skin = 小物の色を模様に置きかえる表 */ m = n => skin?.[n] || pat, tint = n => ({ ...(skin?.[n] ? {} : { tint: (NAMES.indexOf(n) + .5) / N }), seg: 10, plain: true, shadow: false }), pickOne = L => L[Math.floor(b.rand() * L.length)];
  const color = () => { const done = new Map(); return (...L) => { const k = L.join(); if (L.length === 2 && L[0] === 'leaf') return pickOne(L); if (!done.has(k)) done.set(k, []); const used = done.get(k); let n; do n = pickOne(L); while (used.includes(n) && used.length < new Set(L).size); used.push(n); return n; }; };
  const overlaps = (x, y, z, r, h) => world.colliders.some(c => c.x0 < x + r && c.x1 > x - r && c.z0 < z + r && c.z1 > z - r && c.y1 > y + .012 && c.y0 < y + h) || world.lockers.some(([X, Y, Z, w, H, d, dir]) => { const [a, e] = dir === 'n' || dir === 's' ? [w, d] : [d, w]; return Math.abs(X - x) < a / 2 + r + .3 && Math.abs(Z - z) < e / 2 + r + .3 && Y < y + h && Y + H > y + .01; });
  /** 小物を1つ置く。turn = 90度きざみの向き。底を少しうめて、床の凹凸の上でも浮いて見えないようにする */
  const item = (kind, x, y, z, turn = 0) => {
    const BIG = ITEMS[kind].k, c = [1, 0, -1, 0][turn % 4], s = [0, 1, 0, -1][turn % 4], at = (u, v) => [x + (u * c + v * s) * BIG, z + (v * c - u * s) * BIG], base = (yy, h) => yy < .001 ? [y - .02, h * BIG + .02] : [y + yy * BIG, h * BIG];
    const t = {
      box(u, yy, v, w, h, d, n) { const [X, Z] = at(u, v), [Y, H] = base(yy, h); b.box(X, Y, Z, (c ? w : d) * BIG, H, (c ? d : w) * BIG, m(n), { ...tint(n), solid: false }); },
      cyl(u, yy, v, r, h, n, top) { const [X, Z] = at(u, v), [Y, H] = base(yy, h); b.cyl(X, Y, Z, r * BIG, H, m(n), { ...tint(n), top: (top ?? r) * BIG, solid: false }); },
      lathe(u, yy, v, prof, n, o = {}) { const [X, Z] = at(u, v); b.lathe(X, y + yy * BIG, Z, prof.map(([r, h]) => [r * BIG, h * BIG]), m(n), { ...tint(n), seg: 16, ...o, solid: false }); },
      ball(u, yy, v, r, n) { const [X, Z] = at(u, v); b.ball(X, y + yy * BIG, Z, r * BIG, m(n), { ...tint(n), solid: false }); },
      fan(u, yy, v, r, R, l, n, s) { const [X, Z] = at(u, v), S = s * (turn % 4 === 1 || turn % 4 === 2 ? -1 : 1); b.cyl(X, y + (yy - l / 2) * BIG, Z, r * BIG, l * BIG, m(n), { ...tint(n), top: R * BIG, solid: false, ...(c ? { rz: -S * Math.PI / 2 } : { rx: S * Math.PI / 2 }) }); }, // 横向きに広がる包み紙
      rod(u, yy, v, r, l, n) { const [X, Z] = at(u, v); b.cyl(X, y + (yy + r - l / 2) * BIG, Z, r * BIG, l * BIG, m(n), { ...tint(n), solid: false, ...(c ? { rz: Math.PI / 2 } : { rx: Math.PI / 2 }) }); },
    };
    const before = world.pick.length, hits = world.colliders.length; ITEMS[kind].make(t, color());
    // 当たりは、部品をぜんぶ囲む箱を1つだけ
    const B = [9e9, -9e9, y, y, 9e9, -9e9]; for (const e of world.pick.slice(before)) { e.geometry.computeBoundingBox(); const q = e.geometry.boundingBox.clone().applyMatrix4(e.matrix); B[0] = Math.min(B[0], q.min.x); B[1] = Math.max(B[1], q.max.x); B[3] = Math.max(B[3], q.max.y); B[4] = Math.min(B[4], q.min.z); B[5] = Math.max(B[5], q.max.z); }
    world.colliders.length = hits; b.solid((B[0] + B[1]) / 2, y, (B[4] + B[5]) / 2, B[1] - B[0], B[3] - y, B[5] - B[4]); world.colliders.at(-1).small = true;
  };
  const { W, D } = world, away = (x, z, d) => !Object.values(world.spawn).flat().some(([X, , Z]) => Math.hypot(X - x, Z - z) < d);
  return {
    item,
    /** 小物を自動で散らす。floor = 床の数、top = 台の上の数、kinds = 種類、keep = 置かない範囲 [[x0, x1, z0, z1], ...] */
    scatter({ floor = 100, top = 40, kinds, keep = [], base = () => 0 }) {
      const free = (x, z, r) => !keep.some(([a, c, d, e]) => x > a - r && x < c + r && z > d - r && z < e + r), fixed = world.colliders.slice();
      for (let n = 0, t = 0; n < floor && t < floor * 60; t++) { // 床: 壁や置物のすぐそばだけ。まん中の通り道は空けておく
        const k = pickOne(kinds), q = ITEMS[k], x = (b.rand() - .5) * (W - .3), z = (b.rand() - .5) * (D - .3), y = base(x, z); if (!free(x, z, q.r) || !away(x, z, .8) || overlaps(x, y, z, q.r + .012, q.h)) continue;
        const near = q.r + .16; if (!(Math.abs(x) > W / 2 - near || Math.abs(z) > D / 2 - near || fixed.some(c => c.y1 > y + .3 && c.y0 < y + .1 && c.x0 < x + near && c.x1 > x - near && c.z0 < z + near && c.z1 > z - near))) continue;
        item(k, x, y, z, Math.floor(b.rand() * 4)); n++;
      }
      const desks = fixed.filter(c => !c.rad && !c.heap && c.y1 > .38 && c.y1 < 1.35 && c.x1 - c.x0 > .28 && c.z1 - c.z0 > .28);
      for (let n = 0, t = 0; n < top && t < top * 40 && desks.length; t++) { // 机や台の上
        const c = pickOne(desks), k = pickOne(kinds), q = ITEMS[k], X = c.x1 - c.x0 - q.r * 2 - .03, Z = c.z1 - c.z0 - q.r * 2 - .03; if (X < 0 || Z < 0) continue; const x = c.x0 + q.r + .015 + b.rand() * X, z = c.z0 + q.r + .015 + b.rand() * Z; if (!free(x, z, q.r) || overlaps(x, c.y1, z, q.r + .008, q.h)) continue;
        item(k, x, c.y1, z, Math.floor(b.rand() * 4)); n++;
      }
    },
    /** 壁の低い所に、紙や札を貼る。faces = [[向き, 面の位置, 横の始まり, 横の終わり], ...]。向きは面の正面 */
    papers(n, faces, { low = .14, high = 1.1, wood = false } = {}) {
      const done = []; for (let i = 0, t = 0; i < n && t < n * 40; t++) {
        const [dir, at, a, e] = pickOne(faces), side = dir === 'n' || dir === 's', f = dir === 's' || dir === 'e' ? 1 : -1, w = wood ? .12 + b.rand() * .06 : .14 + b.rand() * .11, h = wood ? .3 + b.rand() * .08 : w * (1.15 + b.rand() * .3), u = a + w + b.rand() * (e - a - w * 2), y = low + b.rand() * (high - low), T = wood ? .014 : .006, k = pickOne(wood ? ['wood', 'sand', 'bark'] : ['cream', 'cream', 'yellow', 'pink', 'teal', 'sand']);
        if (done.some(q => q[0] === dir && q[1] === at && Math.abs(q[2] - u) < (q[4] + w) / 2 + .02 && Math.abs(q[3] - y) < Math.max(q[5], h) + .02)) continue;
        const c = at + f * .05, [X, Z] = side ? [u, c] : [c, u], rx = side ? w / 2 : .03, rz = side ? .03 : w / 2; if (world.colliders.some(q => q.x0 < X + rx && q.x1 > X - rx && q.z0 < Z + rz && q.z1 > Z - rz && q.y0 < y + h && q.y1 > y)) continue;
        const back = v => { const B = at - f * .02, [x, z] = side ? [v, B] : [B, v]; return [y, y + h].every(Y => world.colliders.some(q => q.x0 < x && q.x1 > x && q.z0 < z && q.z1 > z && q.y0 <= Y && q.y1 > Y)); }; if (!back(u - w / 2) || !back(u + w / 2)) continue; // うしろに壁がない所(出入口)には貼らない
        if (world.lockers.some(([lx, , lz, lw, , ld, ldir]) => { const [p, r] = ldir === 'n' || ldir === 's' ? [lw, ld] : [ld, lw]; return Math.abs(lx - X) < p / 2 + rx && Math.abs(lz - Z) < r / 2 + rz; })) continue;
        const put = (du, dy, v, ww, hh, d, n) => b.box(side ? u + du : at + f * v, y + dy, side ? at + f * v : u + du, side ? ww : d, hh, side ? d : ww, m(n), { ...tint(n), solid: false });
        put(0, 0, T / 2, w, h, T, k); const ink = pickOne(['ink', 'red', 'blue', 'green']); if (!wood && b.rand() < .5) put(0, h * .42, T + .002, w * .62, h * .4, .004, pickOne(['orange', 'teal', 'purple', 'red', 'green'].filter(v => v !== k))); else put(0, h * .7, T + .002, w * .6, h * .1, .004, ink); for (let j = 0; j < 2; j++) put(-w * .06 * j, h * (.24 - j * .14), T + .002, w * (.62 - j * .16), h * .06, .004, ink); done.push([dir, at, u, y, w, h]); i++;
      }
    },
  };
}
