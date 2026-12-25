import { pattern as P } from '../textures.js';

const PLAN = [
  'SSSSSSS##GGGGGGGG##MMMMMMMMM',
  'SSSSSSS##GGGGGGGG##MMMMMMMMM',
  'SSSSSSS++GGGGGGGG++MMMMMMMMM',
  'SSSSSSS++GGG##GGG++MMMMM##MM',
  'SSSS#####GGG##GGG##MMMMMMMMM',
  'SSSS##WWW#GGGGGGn##MMMMMMMMM',
  '#++###WWW##GGGG#####MMMMM###',
  'WWWWWWWWW###++######nMMMMM##',
  'WWWWWWWWW###++#######++#####',
  'WWWW##WW++HHHHHHHH###++#####',
  'WWWW##WW++HHHHHHHH##AAAAAAAA',
  'WWWWWWWW##HHHHHHHH++AAAAAAAA',
  'nWWWWWWW##HHHHHHHH++AAA##AAA',
  '#WWWWWW###HHHHHHHH##AAA##AAA',
  '###++#####HHHHHHHH##AAAAAAAA',
  'CCCCCCC#####HHHH####AAAAAAAn',
  'CCCCCCC++EEEEEEEEE###AAAA###',
  'CC###CC++EEEEEEEEE++AAAA####',
  'CC###CC##EEEEEEEEE++AAAA####',
  'CCCCCCC##EEE##EEEE##########',
  'CCCCCCCn#EEE##EEEE##########',
];
export default {
  id: 'bijutsu', name: 'ないしょの美術館', seed: 105,
  thumb: '38% 80%',
  size: [28, 21], sky: '#cfd9ea', fog: [32, 75],
  song: { scale: [220, 246.9, 277.2, 329.6, 370, 440, 493.9, 554.4], beat: .34, type: 'triangle' },
  light: { sky: 0xffffff, ground: 0xb7a79c, hemi: 2.05, sun: 0xfff0d8, power: 1.25, dir: [.35, 1, .4] },
  build(b) {
    const V = { solid: false }, F = c => P('flat', [c]), gold = F('#d2a24a'), dark = F('#4a3530'), cream = F('#f7efdc'), white = F('#f4f3ee'), steel = F('#a9b5bd'), red = F('#cf4a46'), navy = F('#34466f'), velvet = P('speckle', ['#a33a48', '#94323f', '#b04553'], { size: .5, weave: 'rgba(70,10,25,.22)' });
    const wood = P('planks', ['#b98452', '#ad7946', '#c59061'], { size: 1, knots: 2 }), oak = P('planks', ['#8a5a3b', '#7e5134', '#946444'], { size: 1, n: 3 }), marble = P('tiles', ['#b9b2ac', '#efe9df', '#cfc4bb', '#e4d9cc'], { size: 2, deco: 3, checker: true }), stone = P('marble', ['#ece7df', '#d3cbc3', '#c3bcb8', '#f7f4ee'], { size: 1 }), jade = P('marble', ['#5f9a86', '#4b8571', '#79b09c', '#3f7464'], { size: 1 }),
      crimson = P('damask', ['#a8434a', '#8e343d', '#c0605f', '#dba35e'], { size: 1 }), green = P('damask', ['#4f7f68', '#3f6b57', '#6c9a80', '#d8b866'], { size: 1 }), blue = P('damask', ['#5a78a8', '#486595', '#7894be', '#ead9a6'], { size: 1 }), confetti = P('speckle', ['#f3efe6', '#e85d5a', '#3e8fb8', '#f4c33f', '#58a981', '#d9d3c8', '#3a3550'], { size: 1.6, n: 110, big: .035 }), check = P('tiles', ['#3a3550', '#f3efe6', '#7fc4bd', '#f3efe6', '#f4b8a8'], { size: 2, deco: 2 }),
      sandstone = P('bricks', ['#a88758', '#d8b67c', '#cda86c', '#e0c18c'], { size: 1.6, worn: 1 }), mosaic = P('tiles', ['#b99a6c', '#dcc08c', '#c7774e', '#4f8d94', '#e6d2a4'], { size: 1, n: 5 }), glyph = P('glyph', ['#dcc190', '#cba873', '#7d5a38', '#a8503a', '#3f7d86'], { size: 1.6 }), sand = P('sand', ['#e6cb95', '#d8b97e', '#f0dbab', '#b9966a'], { size: 1.6 }),
      concrete = P('speckle', ['#b5b3ac', '#a7a59e', '#c2c0b8', '#9b9992'], { size: 1.4, big: .06 }), panel = P('planks', ['#c9b99a', '#beae8f'], { size: 2, n: 3, knots: 1 }), crate = P('crate', ['#a86f3d', '#d9a463', '#bd8148'], { size: 1 }), carton = P('speckle', ['#c99b68', '#c0905c', '#d2a674'], { size: .9, big: .03 }), tape = F('#e2c08d'), rug = P('check', ['#a8434a', '#e9c987'], { size: 1.2 }), rug2 = P('check', ['#486595', '#ead9a6'], { size: 1.2 }), leaf = P('leaf', ['#35683c', '#4f8f4a', '#5da054', '#458243'], { size: 1.2, seed: 5, n: 7 }), pot = P('stripes', ['#c9724c', '#b9633f'], { h: 1, n: 8, size: .8 }),
      stripeA = P('stripes', ['#e85d5a', '#f3efe6'], { n: 8, size: 1 }), stripeB = P('stripes', ['#3e8fb8', '#f4c33f'], { n: 8, size: 1 }), dots = P('dots', ['#f4c33f', '#e85d5a'], { size: .8 }), dots2 = P('dots', ['#58a981', '#f3efe6'], { size: .8 }), hue = ['#e85d5a', '#f08c4a', '#f4c33f', '#58a981', '#3e8fb8', '#7a5a94'].map(F), books = [5, 6].map(seed => P('books', ['#4a2f26', '#c8503f', '#3f7f8f', '#e6b84e', '#5c8a57', '#7a5a94', '#e9dcc0'], { seed, size: .9 })),
      ART = [['#f1e3c4', '#d9483b', '#f2b53d', '#2f6f8f', '#3b3050', '#7fb09a'], ['#28345c', '#f6e3a1', '#3d5a86', '#54799a', '#c98a5e', '#8a4a48'], ['#f3e6cc', '#d9583f', '#f0a845', '#f3e6cc', '#4d8f8f', '#33506f'], ['#8fa38a', '#7a5a42', '#e8dcc0', '#d9583f', '#c9a13c', '#6b4a78'], ['#f7f1e3', '#e0483f', '#2f6fae', '#f3bd36', '#2b2a3c', '#4fa07a'], ['#2b2a3c', '#efe4cc', '#d9483b', '#f2c03f', '#3a78a8', '#efe4cc', '#8fb8a8'], ['#e9d8b4', '#4f7f50', '#d9603f', '#e9a0a0', '#7a68a8', '#f2c03f'], ['#8fcac8', '#6fb4b8', '#4f97a4', '#f08c4a', '#e05a5a', '#f4d05a'], ['#f4e6cf', '#3f7f6f', '#e06a4a', '#2f4f7f', '#f0b83f', '#c04f6f']].map((c, k) => P('art', c, { fit: true, k }));
    const at = (c, r) => [c - 13.5, r - 10]; // 間取りのマス目(列、行)から場所へ
    b.plan(PLAN, 3.6, { S: { floor: concrete, wall: panel }, G: { floor: wood, wall: green }, M: { floor: check, wall: confetti }, W: { floor: wood, wall: crimson }, H: { floor: marble, wall: blue }, A: { floor: mosaic, wall: sandstone }, C: { floor: concrete, wall: blue }, E: { floor: marble, wall: green } }, F('#75492f'), stone);
    // 絵。dir = 絵の正面の向き、wall = 壁の面の位置、u = 横の位置。本物の美術館のように、大人の目の高さ(まん中が約1.7m)にかける。石板(glyph)だけは石の台にのせて床に立てる
    const pic = (dir, wall, u, low, w, h, k, frame = gold) => { const y = k.three ? low + .08 : Math.max(.95, 1.7 - h / 2), side = dir === 'n' || dir === 's', f = dir === 's' || dir === 'e' ? 1 : -1, [x, z] = side ? [u, wall] : [wall, u], Q = b.face(x, 0, z, dir), [X, Z] = Q.at(0, .035); Q.put(0, y, .02, w, h, .04, k.three ? k : ART[k], {}); if (k.three) Q.put(0, 0, .09, w + .3, low, .18, stone, {}); b.frame(X, y - .07, Z, w + .14, h + .14, .07, .08, dir, frame, {}); Q.put(w / 2 + .22, Math.max(1.1, y + .25), .006, .16, .1, .012, cream); };
    // 台にのせた置物
    const plinth = (x, z, w, h, m = stone) => { b.box(x, 0, z, w, h - .05, w, m); b.box(x, h - .05, z, w + .08, .05, w + .08, m); b.box(x, 0, z, w + .06, .1, w + .06, m); };
    const vase = (x, y, z, s, m, band) => { [[0, .16, .15, .03], [.03, .15, .27, .2], [.23, .27, .26, .12], [.35, .26, .1, .17], [.52, .1, .09, .06], [.58, .09, .15, .05]].forEach(([Y, r, t, h], i) => b.cyl(x, y + Y * s, z, r * s, h * s, i === 2 ? band : m, { top: t * s, plain: true })); };
    // 絵の下の低い展示台。小さい人がまぎれる柄と置物をのせ、ここから跳べば絵にも届く
    const stage = (dir, wall, u, w, m, L) => { const Q = b.face(...(dir === 'n' || dir === 's' ? [u, 0, wall] : [wall, 0, u]), dir); Q.put(0, 0, .24, w - .08, .4, .4, m, {}); Q.put(0, .4, .24, w, .05, .46, stone, {}); Q.put(0, 0, .24, w, .06, .46, dark, {}); L.forEach((k, i) => { const [x, z] = Q.at((i - (L.length - 1) / 2) * (w / L.length), .24); b.item(k, x, .45, z, dir === 's' ? 0 : dir === 'e' ? 1 : dir === 'n' ? 2 : 3); }); };
    const bench = (x, z, w, d) => { b.box(x, .3, z, w, .1, d, velvet); b.box(x, .25, z, w - .04, .05, d - .04, oak); for (const s of [-1, 1]) for (const k of [-1, 1]) b.box(x + s * (w / 2 - .1), 0, z + k * (d / 2 - .08), .06, .25, .06, oak); };
    const rope = (x0, z0, x1, z1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.2)), lie = Math.abs(x1 - x0) > Math.abs(z1 - z0); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; b.cyl(x, 0, z, .12, .03, gold, { top: .1 }); b.cyl(x, .03, z, .022, .62, gold); b.ball(x, .63, z, .038, gold); if (i < n) for (let j = 0; j < 4; j++) { const t = (i + (j + .5) / 4) / n, y = .56 - (j % 3 ? .07 : 0); b.box(x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t, lie ? (x1 - x0) / n / 4 + .02 : .035, .035, lie ? .035 : (z1 - z0) / n / 4 + .02, red); } } };
    const plant = (x, z) => { b.cyl(x, 0, z, .24, .42, pot, { top: .32 }); b.cyl(x, .4, z, .28, .03, dark); b.cyl(x, .42, z, .04, .5, oak); for (const [a, y, c, r] of [[0, .75, 0, .34], [.2, .62, .12, .22], [-.18, .66, -.1, .24]]) b.ball(x + a, y, z + c, r, leaf); };

    const shelf = (x, z, w, d, levels, m = oak) => { for (const y of levels) b.box(x, y, z, w - .08, .05, d - .02, m); for (const s of [-1, 1]) b.box(x + s * (w / 2 - .03), 0, z, .06, levels.at(-1) + .06, d, m); };
    const coin = { body: oak, core: dark, doors: ['#5a78a8', '#c9a55c', '#a8434a', '#4f7f68'].map(F), knob: gold, plate: cream, size: .46 };

    // 赤い部屋(西): 柱のような壁のまわりを回る。大きな絵と長いす
    pic('s', -3.5, -9.4, .16, 2.2, 1.5, 1); pic('n', -1.5, -9, .16, 1.4, 1.2, 3); pic('s', .5, -9, .2, 1.4, 1.6, 6); pic('w', -10, -.5, .16, 1.4, 1.8, 8); pic('e', -8, -.5, .2, 1.3, 1.1, 0); pic('e', -14, -1.5, .16, 2.8, 1.9, 7); pic('s', -5.5, -6.5, .16, 1.9, 1.6, 2); pic('w', -5, -2.6, .2, 1.2, 1.5, 4); pic('n', 3.5, -12.1, .2, 1.2, 1.4, 5); pic('n', 3.5, -7.95, .2, 1.2, 1.4, 1); pic('w', -6, 1.5, .16, 1.3, 1.6, 8);
    bench(-12, -.3, .6, 1.5); b.box(-9.6, 0, 2, 3.6, .02, 1.5, rug, { shadow: false }); rope(-7.5, -4.7, -5.5, -4.7);
    plinth(-12.65, 3.1, .5, .5); vase(-12.65, .5, 3.1, .9, F('#4a78a0'), cream); plinth(-6.45, 2.2, .5, .7); vase(-6.45, .7, 2.2, .8, jade, gold);
    // 収蔵庫(北西): 木箱、立てかけた絵、丸めたじゅうたん、棚
    for (const [x, y, z, m] of [[-13.45, 0, -9.95, crate], [-13.45, 1, -9.95, crate], [-12.4, 0, -9.95, crate]]) b.box(x, y, z, 1, 1, 1, m); b.carton(-11.45, 0, -10, .8, carton, tape, cream); b.carton(-12.4, 1, -10, .6, carton, tape, cream);
    for (let i = 0; i < 5; i++) b.box(-13.94 + i * .1, 0, -7.7 + i * .05, .05, 1.6 - i * .13, 1.8 - i * .16, ART[(i * 2 + 1) % 9]); for (let i = 0; i < 3; i++) { b.box(-9.05, 0, -6.6 - i * .29, 1.5 - i * .2, 1.3 - i * .18, .06, ART[i * 3]); b.box(-9.05, 0, -6.638 - i * .29, 1.54 - i * .2, .06, .02, oak, V); }
    shelf(-9.1, -10.2, 3.4, .56, [.34, .95, 1.56]); [[-10.3, .39, jade], [-9.7, .39, red], [-8.9, .39, navy], [-10.1, 1, gold], [-9.2, 1, F('#c9724c')], [-8.2, 1, jade], [-9.6, 1.61, navy], [-8.6, 1.61, gold]].forEach(([x, y, m], i) => vase(x, y, -10.2, .62 + (i % 3) * .1, m, cream));
    [[-10.24, -4.74, .15, 1.9, rug], [-10.55, -4.72, .13, 1.6, rug2], [-10.2, -5.05, .13, 1.7, velvet]].forEach(([x, z, r, h, m]) => { b.cyl(x, 0, z, r, h, m, { plain: true }); b.cyl(x, h, z, r * .35, .02, dark, V); });
    b.table(-10.9, -8.1, 1.5, .8, .8, wood, oak); for (let i = 0; i < 4; i++) b.can(-11.4 + i * .28, .8, -8.2 + (i % 2) * .25, .1, .2, hue[i], steel); b.box(-10.5, .8, -8.1, .5, .03, .4, ART[6]);
    // みどりの部屋(北): まん中の壁のまわりに風景画
    pic('s', -10.5, -3.3, .16, 2.4, 1.7, 7); pic('s', -10.5, .7, .16, 2.8, 1.8, 1); pic('e', -5, -9.5, .2, 1.2, 1.5, 8); pic('n', -7.5, -1, .16, 1.5, 1.5, 6); pic('w', -2, -6.5, .16, 1.4, 1.3, 3); pic('e', 0, -6.5, .16, 1.4, 1.6, 2); pic('s', -5.5, -1, .16, 1.4, 1.4, 5); pic('w', 3, -9.5, .2, 1.2, 1.6, 0);
    b.box(-1, 0, -9, 3.6, .02, 1.6, rug2, { shadow: false }); bench(-1, -9, 1.7, .55); plinth(2.5, -6.1, .7, .6, jade); b.ring(2.5, .6, -6.1, .32, .1, gold, 'x'); b.ball(2.5, .8, -6.1, .17, red); plant(-4.55, -5.95); vase(-3.55, 0, -4.95, 1.4, F('#4a78a0'), cream);
    // 現代の部屋(北東): 色の門、箱、水玉の玉、色の柱
    for (let i = 0; i < 5; i++) { const x = 6.6 + i * .6; for (const s of [-1, 1]) b.box(x, 0, -9.35 + s * .78, .6, 1.6, .2, hue[i]); b.box(x, 1.6, -9.35, .6, .2, 1.76, hue[i]); }
    b.box(13.48, 0, -9.98, 1, 1, 1, stripeA); b.box(12.35, 0, -10, .9, .9, .9, dots2); b.box(13.48, 1, -9.98, .65, .65, .65, dots); b.box(12.35, .9, -10, .5, .5, .5, hue[4]); b.ball(10.9, 0, -9.75, .5, dots); b.ball(13.45, 0, -5.05, .45, dots2); b.ball(12.6, 0, -4.95, .3, stripeB); b.ball(11.95, 0, -4.9, .22, hue[0]);
    [[5.3, -4.8, .7, 0], [5.66, -4.75, 1.3, 2], [5.28, -5.18, 1.6, 4], [5.68, -5.14, .45, 3], [5.3, -5.56, 1, 5]].forEach(([x, z, h, k]) => b.cyl(x, 0, z, .13, h, hue[k], { plain: true }));
    pic('n', -7.5, 11, .16, 1.5, 1.5, 4, white); pic('s', -6.5, 11, .16, 1.5, 1.5, 0, white); pic('w', 14, -7.1, .16, 2.4, 1.8, 5, white); pic('n', -4.5, 12.6, .2, 1.9, 1.5, 2, white);
    plinth(8, -6.3, .7, .5, white); b.ring(8, .5, -6.3, .3, .11, stripeA, 'z'); for (const [x, z, s, m] of [[11.5, -2.98, .8, dots2], [10.75, -2.85, .5, stripeB]]) b.box(x, 0, z, s, s, s, m); b.box(11.5, .8, -2.98, .45, .45, .45, hue[5]);
    // 青い広間(中央): 大きな輪の彫刻、円柱、長いす
    b.box(0, 0, 1.5, 2, .3, 2, stone); b.box(0, .3, 1.5, 1.4, .3, 1.4, jade); b.ring(0, .6, 1.5, .72, .2, stone, 'z'); b.ball(0, 1.05, 1.5, .32, gold);
    for (const [x, z] of [[-3.45, 3.95], [3.45, 3.95], [3.45, -.95]]) { b.box(x, 0, z, .66, .16, .66, stone); b.cyl(x, .16, z, .25, 3.2, jade, { top: .22, plain: true }); b.cyl(x, .16, z, .3, .08, stone); b.box(x, 3.36, z, .6, .24, .6, stone); }
    bench(-3.55, 2, .55, 1.6); bench(1.7, -1.05, 1.5, .55); pic('s', -1.5, 1.7, .2, 1.9, 1.9, 3); pic('e', -4, 2.1, .2, 2, 1.9, 2); pic('w', 4, 3.4, .2, 1.3, 1.6, 7); pic('n', 4.5, -2.8, .2, 1, 1.4, 0); pic('n', 4.5, 2.8, .2, 1, 1.4, 8);
    // 古代の部屋(東): 石板、つぼ、折れた柱、ふたのずれた石の箱、発掘の砂場
    for (const [dir, wall, u, w, h] of [['s', -.5, 11.6, 3, 2], ['n', 1.5, 10, 1.6, 1.5], ['s', 3.5, 10, 1.6, 1.5], ['w', 9, 2.5, 1.5, 1.8], ['e', 11, 2.5, 1.5, 1.8], ['w', 14, 2.6, 2.2, 1.9]]) pic(dir, wall, u, .16, w, h, glyph, stone);
    vase(13.45, 0, 0, 1.7, F('#b9633f'), F('#3b3050')); vase(12.75, 0, -.05, 1.1, F('#d8a45c'), F('#a8503a')); vase(6.5, 0, 4.95, 1.6, F('#3f7d86'), F('#e6d2a4')); vase(7.15, 0, 5.1, 1, F('#b9633f'), F('#e6d2a4')); vase(13.55, 0, .75, .9, F('#3f7d86'), F('#d8a45c'));
    for (const [x, z, h] of [[13.45, 1.55, 1.9], [13.45, 3.9, 1]]) { b.box(x, 0, z, .74, .12, .74, stone); b.cyl(x, .12, z, .29, h, P('stripes', ['#dcc190', '#cfb17c'], { n: 12, size: 1 }), { top: .26 }); } b.cyl(11.9, .28 - .75, 5.12, .28, 1.5, P('stripes', ['#dcc190', '#cfb17c'], { n: 12, size: 1 }), { rz: Math.PI / 2 });
    for (const s of [-1, 1]) { b.box(6.5 + s * .4, 0, 3.55, .1, .6, 1.6, glyph); b.box(6.5, 0, 3.55 + s * .75, .7, .6, .1, glyph); } b.box(6.5, .03, 3.55, .7, .02, 1.4, sand, V); b.box(6.53, .6, 3.95, .98, .1, .95, sandstone);
    b.box(8.2, 0, 7.65, 2.7, .04, 1.3, sand, { shadow: false }); for (const s of [-1, 1]) { b.box(8.2, 0, 7.65 + s * .7, 2.9, .11, .1, oak); b.box(8.2 + s * 1.4, 0, 7.65, .1, .11, 1.3, oak); } b.ring(8.8, .02, 7.6, .26, .07, cream); b.ring(8.8, .02, 7.6, .1, .05, sandstone); for (let i = 0; i < 4; i++) b.cyl(7.3 + i * .18, .07 - .22, 7.7, .03, .44 - i * .06, cream, { rx: Math.PI / 2, ...V });
    pic('n', 8.5, 8, .2, 2, 1.4, glyph, stone);
    // うら通路(南西): 写真のならぶ回り道、荷物入れ
    pic('e', -14, 7.4, .16, 2.4, 1.9, 1, oak); pic('n', 6.5, -10.5, .16, 2.4, 1.6, 7, oak); pic('w', -12, 7.5, .16, 1.5, 1.6, 5, oak); pic('e', -9, 7.5, .16, 1.4, 1.6, 6, oak); pic('s', 8.5, -10.5, .16, 2.4, 1.6, 2, oak); pic('n', 10.5, -9.6, .16, 2.4, 1.7, 0, oak); pic('s', 4.5, -12.4, .16, 1.3, 1.4, 3, oak);
    b.locker(-12.9, 0, 10.24, 1.9, 1.45, .5, 'n', coin); plant(-7.5, 4.98); for (const [x, m] of [[-13.6, red], [-13.1, navy]]) b.stool(x, 0, 4.92, .2, .44, m, steel);
    // 入口(南): 受付、みやげもの、大きなとびら
    b.locker(-3.3, 0, 5.77, 2.2, 1.45, .5, 's', coin); b.box(-.4, 0, 7, 3.6, .02, 1.5, rug, { shadow: false }); plant(3.5, 6);
    b.box(2.75, 0, 8.75, 2.3, .95, .08, oak); for (const s of [-1, 1]) b.box(2.75 + s * 1.11, 0, 9.05, .08, .95, .52, oak); b.box(2.75, .95, 9, 2.4, .06, .68, stone); b.box(2.75, .42, 9.05, 2.14, .04, .5, wood); b.frame(2.75, .14, 8.7, 2, .68, .03, .06, 'n', gold); b.box(2.2, 1.01, 9, .3, .04, .22, navy); b.box(3.3, 1.01, 9, .26, .16, .2, cream); pic('n', 10.5, 2, .16, 2.4, 1.7, 4);
    shelf(-3.5, 10.22, 2.7, .5, [.1, .62, 1.14, 1.66], wood); [.15, .67, 1.19].forEach((y, i) => { b.box(-3.5 + (i % 2 ? .55 : -.55), y, 10.25, 1.3, .36, .3, books[i % 2]); }); b.table(-4.65, 9.2, .6, 1, .7, wood, oak);
    { const D = b.face(-1, 0, 8.5, 'n'); for (const s of [-1, 1]) { D.put(s * .42, 0, .04, .8, 2.3, .06, oak, {}); D.put(s * .42, .5, .075, .52, 1.5, .02, P('glass', ['#9fd4e6', '#8ccbe0', '#c3e6f0'], { size: 1.6 })); D.put(s * .1, 1, .1, .04, .4, .04, gold); } b.frame(-1, 0, 8.44, 1.86, 2.44, .12, .09, 'n', stone); }
    stage('s', -3.5, -9.4, 1.9, rug, ['vase', 'shapes', 'vase']); stage('e', -14, -1.5, 2.2, dots, ['vase', 'pot', 'shapes']); stage('s', -5.5, -6.3, 1.4, rug2, ['shapes', 'vase']); stage('s', -10.5, -3.3, 2, check, ['vase', 'bottle', 'shapes']); stage('s', -10.5, .7, 2, rug, ['shapes', 'vase', 'pot']); stage('n', 4.5, -2.8, .95, mosaic, ['vase']);
    stage('w', 14, -7.1, 2, stripeB, ['shapes', 'blocks', 'shapes']); stage('n', 6.5, -10.5, 2, stripeA, ['vase', 'books', 'tin']); stage('n', 10.5, 2, 1.7, rug2, ['books', 'vase']); stage('w', -10, -.5, 1.3, mosaic, ['vase', 'shapes']); stage('e', 0, -6.5, 1.2, dots2, ['shapes', 'vase']);
    // 小物: 小さなつぼ、形の置物、絵、本
    b.papers(12, [['s', -10.5, -13.8, -7.2], ['s', 4.5, -8.8, -7.2], ['n', 10.5, -4.9, -2.1], ['n', 10.5, .2, 3.8]], { low: 1.1, high: 1.7 });
    b.scatter({ floor: 95, top: 26, kinds: ['vase', 'vase', 'shapes', 'shapes', 'easel', 'books', 'tin', 'blocks', 'vase', 'easel', 'pot'], keep: [[6.5, 9.7, 6.9, 8.4], [6.2, 9.8, -10.4, -8.4], [-7.6, -5.4, -5.5, -4.6]] });
    b.lamp(-9, 3, -2, 0xffe2b8, 9, 12); b.lamp(0, 3.2, 1.5, 0xfff0d8, 10, 12); b.lamp(10, 3, 2.5, 0xffd9a0, 9, 12); b.lamp(9, 3, -7, 0xffffff, 8, 11);
    b.spawn('seek', .5, 6.8); b.spawn('seek', -1.5, 6.6); b.spawn('seek', 2.5, 7);
    for (const [x, z] of [[-11, -2.5], [-8.4, -8.8], [-3.6, -8.2], [8.6, -7.5], [2.6, 1.2], [12.4, 2.6], [-8, 6], [-10, 2.6]]) b.spawn('hide', x, z);
  },
};
