import { pattern as P } from '../textures.js';

const PLAN = [
  'TTTTTTTTT##GGGGGG##SSSSSSS',
  'TTTTTTTTT##GGGGGG##SSSSSSS',
  'TTTTTTTTT++GGGGGG++SSSSSSS',
  'TTTT##TTT++GG##GG++SS##SSS',
  'TTTT##TTT##GG##GG##SS##SSS',
  'TTTTTTTTT##GGGGGG##SSSSSSS',
  'nTTTTTTT###GGGGGGn#SSSSSSn',
  '####++########++#####++###',
  'CCCCCCCCCC##CCCCCCCCCCCCCC',
  'CCCCCCCCCC##CCCCCCCCCCCCCC',
  'CCCC##CCCCCCCCCCCCCC##CCCC',
  'CCCC##CCCCCCCCCCCCCC##CCCC',
  '##++#####++######++####++#',
  'MMMMMM##KKKKKKKKKKK##PPPPP',
  'MMMMMM##KKKKKKKKKKK##PPPPP',
  'MM##MM++KKKKKKKKKKK++PPPPP',
  'MM##MM++KKK###KKKKK++PPPPP',
  'MMMMMM##KKK###KKKKK##PP#PP',
  'MMMMMMn#KKKKKKKKKKK#nPPPPP',
  'MMMMMM##KKKKKKKKKKK##PPPPP',
];
const INK = '#2f2d38', PAPER = '#f6f3ea', BLUE = '#a9c3dc', RED = '#d5524c', PEN = '#4a6fa8';
const paper = (ks, o = {}) => P('paper', [PAPER, BLUE, INK, RED, PEN], { size: 2, ks, ...o });
const plain = P('flat', [PAPER]), ink = P('flat', [INK], { dark: true }), chalk = P('flat', ['#f1efe6']);
const hatch = P('hatch', [PAPER, INK], { size: .8 }), light = P('hatch', [PAPER, '#8d8b94'], { size: .7, n: 10 }), cross = P('hatch', [PAPER, INK], { size: .8, cross: true, n: 11 }), wild = P('hatch', [PAPER, INK], { size: 1, wild: true, n: 9, w: .008 }), redpen = P('hatch', [PAPER, RED], { size: .7, n: 9, w: .013 }), wood = P('sketch', [PAPER, INK], { size: 1, wood: true, n: 4 }), brick = P('sketch', [PAPER, INK], { size: 1.6, n: 8 }), scale = P('sketch', [PAPER, INK], { size: .9, scale: true, n: 5 }), tone = P('tone', [PAPER, INK], { size: .9 }), grid = P('paper', [PAPER, '#8fb0d0', INK], { size: .8, n: 0, grid: true }), rule = P('paper', [PAPER, '#8fb0d0', INK], { size: .8, n: 0 }), night = P('paper', [INK, '#47444f', '#f1efe6', '#f3d65a'], { size: 1.4, rule: 0, ks: [0, 11, 12, 1, 0, 15], n: 5, w: .008, dark: true }), sums = paper([17, 17, 18, 19, 17], { size: 1.2, n: 6, w: .009, rule: 6 }), mix = paper(undefined, { size: 1.6, n: 5, w: .007 }), stars = paper([0, 2, 8, 1], { size: 1, n: 4, w: .009, rule: 0 });

export default {
  id: 'rakugaki', name: 'らくがきノートの中', seed: 77, secret: true, // secret = マップ選びには出ない。「ランダム」でたまに当たる
  size: [26, 20], sky: '#fbf8ee', fog: [30, 70], outline: [ink, chalk],
  song: { scale: [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3], beat: .24, type: 'square' },
  light: { sky: 0xffffff, ground: 0xf6f0ea, hemi: 2.55, sun: 0xffffff, power: .7, dir: [.4, 1, .35] },
  skin: { cream: rule, sand: plain, yellow: grid, red: hatch, orange: light, pink: stars, blue: cross, teal: tone, green: scale, leaf: hatch, wood, bark: wild, brick, grey: light, purple: tone, ink },
  build(b) {
    const V = { solid: false }, flat = { solid: false, shadow: false };
    const yellow = P('stripes', ['#f0c53f', '#e3b52f', '#f7d566'], { n: 6, size: .9, h: 1 }), pink = P('speckle', ['#e8a0a0', '#dd9090', '#f0b3b0'], { size: .5 }), tan = P('speckle', ['#ecd3a4', '#e2c48f'], { size: .5 }), steel = P('flat', ['#b9c0c6']), crumple = P('rock', [PAPER, '#e4e0d6', '#d3cfc6'], { size: .8, seed: 5 });
    b.plan(PLAN, 3.2, {
      T: { floor: paper([3, 4, 6, 0, 9], { size: 3, n: 5, w: .0045, rule: 12 }), wall: paper([5, 4, 3, 15, 16, 10], { n: 5, seed: 3 }) },
      G: { floor: P('paper', [PAPER, BLUE, INK, RED], { size: 2, grid: true, rule: 16, n: 3, ks: [13, 9, 6] }), wall: P('paper', [PAPER, BLUE, INK, RED, PEN], { size: 2, grid: true, rule: 16, n: 4, seed: 9, ks: [13, 6, 9, 1, 0] }) },
      S: { floor: P('paper', [INK, '#3b3945', '#f1efe6', '#f3d65a'], { size: 2.4, rule: 0, n: 7, ks: [0, 0, 1, 11], fill: .6, w: .004, dark: true }), wall: P('paper', [INK, '#3b3945', '#f1efe6', '#f3d65a', '#e98a82'], { size: 2, rule: 0, n: 5, seed: 4, ks: [11, 12, 0, 15, 4], dark: true }) },
      C: { floor: paper(undefined, { size: 3.2, n: 6, seed: 8, w: .004, rule: 14 }), wall: paper([1, 2, 8, 10, 7, 0, 14, 6], { n: 5, seed: 5 }) },
      M: { floor: P('paper', [PAPER, BLUE, INK], { size: 2, grid: true, rule: 12, n: 4, ks: [17, 18, 19] }), wall: paper([17, 17, 18, 17, 19, 13], { n: 6, seed: 7, w: .007 }) },
      K: { floor: P('sketch', [PAPER, '#6d6a76'], { size: 2, n: 6, wood: true, w: .005 }), wall: P('sketch', [PAPER, INK], { size: 2, n: 8, w: .005 }) },
      P: { floor: P('tone', [PAPER, '#9b98a2'], { size: 1.6 }), wall: P('tone', [PAPER, '#55525e'], { size: 2, n: 22 }) },
    }, P('flat', ['#2f2d37']), hatch);

    // まちのページ(北西): 家、車、木、さく
    const house = (x, z, w, d, h, m, roof) => { b.box(x, 0, z, w, h, d, m); const rise = d * .42, n = 6, a = Math.atan2(rise, d / 2 + .14), L = Math.hypot(rise, d / 2 + .14); for (let i = 0; i < n; i++) b.box(x, h + i * rise / n, z, w - .02, rise / n, Math.max(.05, d * (1 - (i + .8) / n)), hatch); for (const s of [-1, 1]) b.box(x, h + rise / 2 - .06, z + s * (d / 4 + .07), w + .24, .07, L, roof, { rx: s * a }); const F = b.face(x, 0, z + d / 2, 's'); F.put(-w * .2, 0, .012, w * .24, h * .62, .022, wood); F.put(w * .2, h * .4, .012, w * .3, h * .3, .022, grid); b.frame(x + w * .2, h * .37, z + d / 2 + .015, w * .36, h * .36, .024, .03, 's', plain); };
    house(-11.9, -9.1, 1.8, 1.3, 1.25, brick, scale); house(-5.2, -9.15, 1.9, 1.2, 1.1, light, cross); house(-12.2, -3.95, 1.3, .85, .95, tone, hatch);
    const tree = (x, z, s, m) => { b.cyl(x, 0, z, .13 * s, .9 * s, wood, { top: .1 * s, plain: true }); b.ball(x, .7 * s, z, .52 * s, m); b.ball(x + .34 * s, .62 * s, z + .1, .3 * s, m); b.ball(x - .3 * s, .66 * s, z - .08, .32 * s, m); };
    tree(-9.3, -9.2, 1.15, wild); tree(-7.7, -9.3, .9, scale); tree(-4.65, -5.1, 1, wild);
    b.box(-10.6, .16, -5.5, 1.5, .34, .72, stars); b.box(-10.7, .5, -5.5, .8, .3, .62, grid); for (const u of [-.48, .48]) for (const s of [-1, 1]) b.cyl(-10.6 + u, .16 - .05, -5.5 + s * .36, .16, .1, cross, { rx: Math.PI / 2, solid: false }); // 車
    for (let i = 0; i < 9; i++) b.box(-6.85 + i * .22, 0, -4.45, .13, .5 + (i % 2) * .06, .04, i % 3 ? plain : rule); b.box(-5.97, .3, -4.42, 1.95, .05, .03, plain);
    // 方眼のページ(北): 棒グラフと、箱の積み木
    [.35, .7, 1.05, .8, 1.5, 1.2].forEach((h, i) => b.box(-1.7 + i * .5, 0, -9.7, .44, h, .5, [hatch, cross, light, tone, redpen, grid][i])); b.box(2.2, 0, -9.62, .7, .7, .7, grid); b.box(2.95, 0, -9.62, .7, .7, .7, cross); b.box(2.55, .7, -9.62, .7, .7, .7, sums);
    b.box(-1.6, 0, -3.5, .7, .45, .8, grid); b.box(-1.6, .45, -3.45, .5, .5, .5, hatch); b.box(-1.65, 0, -4.4, .5, .9, .5, tone); for (let i = 0; i < 4; i++) b.box(3.7, i * .28, -4.05 - i * .14, .5, .28, 1.5 - i * .28, [grid, light, grid, hatch][i]);
    { const Q = b.face(-2, 0, -4.8, 'e'); [0, 1, 2, 3, 4].forEach(i => Q.put(-1 + i * .5, .9 + [0, .35, .2, .75, 1][i], .012, .4, .06, .02, i % 2 ? ink : redpen)); }
    // 宇宙のページ(北東): 黒い紙に白い線。ロケット、輪のある星、UFO
    b.cyl(7.2, .25, -9, .42, 1.3, chalk, { plain: true }); b.cyl(7.2, 1.55, -9, .42, .7, redpen, { top: .03, plain: true }); b.cyl(7.2, 0, -9, .22, .25, hatch, { top: .32, plain: true }); for (const [x, z] of [[.5, 0], [-.5, 0], [0, .5]]) b.box(7.2 + x, 0, -9 + z, z ? .08 : .3, .75, z ? .3 : .08, tone); b.cyl(7.2, 1.05, -9 + .4, .16, .06, night, { rx: Math.PI / 2, ...V }); b.ring(7.2, .82, -8.565, .17, .025, ink, 'z', V);
    b.ball(11.98, .1, -9, .65, light); b.ring(11.98, .7, -9, .9, .05, chalk); b.cyl(11.98, 0, -9, .3, .16, night, { plain: true });
    b.cyl(12.25, .35, -5.6, .45, .16, chalk, { top: .62, plain: true }); b.cyl(12.25, .51, -5.6, .62, .12, tone, { top: .4, plain: true }); b.ball(12.25, .42, -5.6, .32, grid); for (const [x, z] of [[.3, .2], [-.3, .2], [0, -.34]]) b.cyl(12.25 + x, 0, -5.6 + z, .03, .4, chalk);
    [[6.6, -3.6, .42, cross], [7.35, -3.45, .28, night], [12.4, -7.6, .35, stars], [9, -9.65, .3, wild]].forEach(([x, z, r, m]) => b.ball(x, -.03, z, r, m)); b.box(6.45, 0, -5.2, .6, .6, .6, night); b.box(6.4, .6, -5.2, .4, .4, .4, stars);
    // まんなかのページ: 本物の文ぼうぐ。大きなえんぴつ、けしゴム、じょうぎ、まるめた紙、とじ具
    b.cyl(1, .22 - 1.6, 1.62, .24, 3.2, yellow, { seg: 6, rz: Math.PI / 2, plain: true }); b.cyl(2.72, .22 - .12, 1.62, .24, .24, steel, { rz: Math.PI / 2, plain: true, ...V }); b.cyl(3.04, .22 - .2, 1.62, .22, .4, pink, { rz: Math.PI / 2, plain: true }); [[.24, .14, .3], [.14, .06, .24]].forEach(([r, t, h], i) => b.cyl(-.75 - i * .27, .22 - h / 2, 1.62, r, h, i ? ink : tan, { top: t, rz: Math.PI / 2, plain: true }));
    b.box(4.7, 0, -1.5, 1.5, .55, .8, chalk); b.box(5, -.01, -1.5, 1, .58, .84, P('stripes', ['#4a6fa8', '#f6f3ea', INK], { n: 3, size: .84, h: 1 })); b.box(-11.6, 0, -1.72, 2.6, 1.1, .06, tan, { rx: 0 }); for (let i = 0; i < 25; i++) b.box(-12.8 + i * .1, .02, -1.685, .012, i % 5 ? .09 : .17, .012, ink, V);
    [[-6.4, 1.5, .42], [-5.6, 1.65, .28], [3.6, -1.62, .3], [12.5, 1.5, .4], [11.8, 1.7, .24], [-4.65, 1.65, .3]].forEach(([x, z, r]) => b.ball(x, -.04, z, r, crumple)); for (let i = 0; i < 6; i++) b.ring(-12.9, -.5, -.6 + i * .42, .52, .045, steel, 'z');
    b.box(6.85, 0, -1.68, .9, .9, .6, stars); b.box(6.8, .9, -1.68, .5, .35, .45, mix); b.box(6.45, 0, 1.65, .8, .35, .6, redpen); b.box(6.5, .35, 1.65, .55, .35, .45, mix); // ふせんの束
    // 算数のページ(南西): 数字の積み木、さいころ、つくえ
    [[-12.6, 3.4, .7, 0], [-11.85, 3.4, .7, 0], [-12.25, 3.4, .7, .7]].forEach(([x, z, s, y]) => b.box(x, y, z, s, s, s, sums)); b.table(-12.35, 8.9, 1.1, 1.9, .72, wood, plain); b.table(-8, 9.4, 1.5, .8, .72, wood, plain); b.stool(-11.4, 0, 8.9, .2, .44, cross, plain);
    const die = (x, z, s, y = 0) => { b.box(x, y, z, s, s, s, plain); for (const [u, v] of [[-.25, -.25], [.25, .25], [0, 0], [-.25, .25], [.25, -.25]]) { b.cyl(x + u * s, y + s - .004, z + v * s, s * .09, .008, ink, { plain: true, ...flat }); } for (const f of ['n', 's', 'e', 'w']) { const Q = b.face(...(f === 'n' || f === 's' ? [x, y, z + (f === 's' ? s : -s) / 2] : [x + (f === 'e' ? s : -s) / 2, y, z]), f); for (const u of f === 'n' || f === 'e' ? [[-.22, -.22], [.22, .22], [0, 0]] : [[-.22, 0], [.22, 0]]) Q.put(u[0] * s, s * (.42 + u[1]), .004, s * .17, s * .17, .008, ink); } };
    die(-7.42, 3.42, .7); die(-7.4, 3.4, .42, .7); die(-12.6, 6.4, .55); b.box(-9.6, 0, 9.65, .7, 1.3, .5, sums); b.box(-10.4, 0, 9.65, .7, .8, .5, redpen); { const Q = b.face(-13, 0, 5, 'e'); Q.put(0, 1, .014, 1.1, 1.5, .02, rule); Q.put(-.2, 2, .03, .3, .3, .012, redpen); }
    // お城のページ(南): 塔、門、ドラゴン、宝箱
    const tower = (x, z, r, h) => { b.cyl(x, 0, z, r, h, brick, { plain: true }); b.cyl(x, h, z, r + .1, .18, light, { plain: true }); for (let i = 0; i < 6; i++) b.box(x + Math.sin(i * 1.047) * (r - .02), h + .18, z + Math.cos(i * 1.047) * (r - .02), .18, .2, .18, brick); };
    tower(-4.3, 9.3, .55, 1.9); tower(5.35, 3.65, .5, 1.6); tower(-4.45, 3.55, .4, 1.3); for (const s of [-1, 1]) b.box(2.2 + s * .95, 0, 9.65, .5, 1.5, .5, brick); b.box(2.2, 1.5, 9.65, 2.5, .35, .55, hatch); b.box(2.2, 0, 9.85, 1.4, 1.5, .1, wood);
    [[4.9, 8.4, .5], [4.35, 9.05, .42], [3.95, 9.65, .3], [5.45, 7.7, .36]].forEach(([x, z, r]) => b.ball(x, -.02, z, r, scale)); b.ball(5.4, .5, 7.5, .24, scale); { const y = .86, z = 7.32; b.box(5.35, y, z, .42, .3, .5, scale); b.box(5.35, y + .1, z - .4, .32, .16, .34, light); b.box(5.35, y, z - .36, .28, .07, .3, redpen); for (const s of [-1, 1]) { b.cyl(5.35 + s * .13, y + .29, z + .14, .05, .24, ink, { top: .005 }); b.cyl(5.35 + s * .13, y + .2, z - .27, .055, .04, ink, { rx: Math.PI / 2, ...V }); b.box(5.35 + s * .09, y + .19, z - .575, .035, .035, .016, ink, V); } } for (let i = 0; i < 5; i++) b.cyl(5.2 - i * .28, .93 - i * .1, 8.05 + i * .38, .1, .22, cross, { top: .005 }); for (const s of [-1, 1]) b.box(4.72 + s * .42, .72, 8.62 + s * .2, .05, .7, .6, wild); // ドラゴン
    for (const [x, z] of [[-1.5, 5.65], [.4, 8.35]]) { b.box(x, 0, z, .9, .38, .5, wood); b.box(x, .38, z, .94, .16, .54, cross); b.box(x, .26, z + .27, .14, .16, .02, ink, V); } b.box(-2.4, 0, 9.6, .7, .7, .7, stars); b.cyl(-1.65, 0, 9.6, .35, .5, tone);
    // まんがのページ(南東): コマの板、ふきだし、本の山
    [[8.55, 3.35, 1.1, 1.5, mix], [12.6, 4.4, .08, 1.7, night], [12.55, 8.9, .5, 1.1, tone], [8.4, 9.65, .9, 1.35, stars]].forEach(([x, z, w, h, m], i) => i === 1 ? b.box(x, 0, z, .1, h, 1.4, m) : b.box(x, 0, z, w, h, i === 2 ? 1.2 : .5, m)); b.box(10.9, 0, 9.55, .1, 1.5, .9, hatch); b.box(9.6, 0, 9.75, 1, .5, .4, cross);
    for (let i = 0; i < 6; i++) b.box(12.4 + (i % 2) * .05, i * .13, 6.6, .75, .12, .55, [rule, hatch, stars, light, cross, tone][i]); { const Q = b.face(10.6, 0, 3, 's'); Q.put(.9, 1.1, .014, 1.6, .9, .02, plain); Q.put(.9, 1.25, .03, 1.1, .6, .012, redpen); }
    b.papers(26, [['s', -10, -12.8, -4.2], ['s', -10, -1.8, 3.8], ['s', -2, -12.8, -9.2], ['s', -2, 3.2, 7.8], ['n', 2, -6.8, -3.2], ['s', 3, -12.8, -11.2], ['n', 10, -12.8, -7.2], ['n', 10, -4.8, 5.8], ['e', -5, 7.2, 9.8], ['s', 3, -2.8, 4]], {});
    b.scatter({ floor: 105, top: 34, kinds: ['bottle', 'vase', 'books', 'books', 'shapes', 'blocks', 'fruit', 'pot', 'tin', 'duck', 'cone', 'easel', 'candle', 'potion', 'twig', 'toadstool'], keep: [[3.4, 6, 6.6, 10]] });
    b.lamp(9.5, 2.8, -6.5, 0xffffff, 6, 9);
    b.spawn('seek', 0, 0); b.spawn('seek', 1.4, .4); b.spawn('seek', -1.4, .5);
    for (const [x, z] of [[-10, -7.5], [-5.5, -6.5], [2.8, -5], [11, -4.2], [-10, 8], [3, 5], [9.5, 6], [-10, .2]]) b.spawn('hide', x, z);
  },
};
