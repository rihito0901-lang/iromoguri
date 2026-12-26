import { pattern as P } from '../textures.js';

const PLAN = [
  'LLLLLLL###CCCCCCCCC##TTTTTTT',
  'LLLLLLL###CCCCCCCCC##TTTTTTT',
  'LLLLLLL+++CC#####CC++TTTTTTT',
  'LLL##LL+++CC#####CC++TTTTTTT',
  'LLL##LL###CC#nn##CC###TTTTT#',
  'LLLLLLn###CCCCCC#CC####++###',
  '##++######CCCCCC#CC####++###',
  'KKKKKK######++###CC##BBBBBBB',
  'KKKKKKK#####++###CCBBBBBBBBB',
  'KKKKKKK++RRRRRRRR##BBBBBBBBB',
  'KKK#KKK++RRRRRRRRR#BBBBBBBBB',
  'KKK#KKK##RRRRRRRRR++BBBBBBBB',
  'nKKKKKK##RRRRRRRRR++BBBBBBBn',
  '#KKKKK###RRRRRRRR###BBBBBBB#',
  '##++#######RRRR######BBBB###',
  'CCCC#JJJ#JJ#++########++####',
  'CCCC#JJJ#JJ#++########++####',
  'CCCCPPPPPPPPPPP###JJJ#PPPP##',
  'CCCCPPPPPPPPPPP#n#JJJ#PPPPn#',
  '#nn##JJ##PPPPPPPPPPPPPPPPP##',
  '#####JJ##PPPPPPPPPPPPPPPPP##',
];
export default {
  id: 'dungeon', name: 'まいごのダンジョン', seed: 131,
  thumb: '55% 80%',
  size: [28, 21], sky: '#2b2540', fog: [26, 60],
  song: { scale: [146.8, 174.6, 196, 220, 233.1, 293.7, 349.2, 392], beat: .36, type: 'triangle' },
  light: { sky: 0xe2dcff, ground: 0x8d7a86, hemi: 2.3, sun: 0xffd9a8, power: 1.1, dir: [-.35, 1, .3] },
  build(b) {
    const V = { solid: false }, F = c => P('flat', [c]), dark = F('#33293c'), iron = F('#6f7385'), gold = P('dots', ['#e0a52e', '#ffd75e'], { size: .5, n: 5 }), goldy = F('#f0bd3c'), cream = F('#eee0c2'), red = F('#b8433f'), flame = P('flat', ['#ffb23e'], { glow: .8 }), ember = P('speckle', ['#e8642c', '#ffb23e', '#8a2f24'], { size: .5, glow: .5 });
    const grey = P('bricks', ['#57526a', '#8d88a3', '#7f7a96', '#9a95ae'], { size: 2, worn: 1 }), warm = P('bricks', ['#6a5048', '#a98a72', '#9b7c66', '#b5977e'], { size: 2, worn: 1 }), moss = P('bricks', ['#4a5a50', '#7d9080', '#6f8474', '#8b9e8a'], { size: 2, worn: 1, seed: 4 }), violet = P('bricks', ['#4d3f66', '#8570a6', '#786499', '#937fb2'], { size: 2, worn: 1, seed: 6 }), amber = P('glyph', ['#cfa765', '#bd9452', '#7a5230', '#a34a34', '#5e7f73'], { size: 2, seed: 8 }), blue = P('bricks', ['#3f4a6b', '#6e7ea6', '#627299', '#7d8db3'], { size: 2, worn: 1, seed: 5 }),
      floorC = P('cobble', ['#4c475c', '#7a758c', '#6e6980', '#878299'], { size: 2.5, worn: 1 }), floorK = P('tiles', ['#6b5546', '#a88b6e', '#9b7f63', '#b3967a'], { size: 2, n: 4, deco: 2 }), floorR = P('tiles', ['#3d4763', '#8492b8', '#6a79a2', '#97a4c6'], { size: 2, checker: true, deco: 3 }), floorL = P('planks', ['#7d5a48', '#714f3f', '#886452'], { size: 1, knots: 2 }), floorT = P('tiles', ['#7a5a34', '#c79a52', '#b5873f', '#d6ad66'], { size: 2, deco: 3 }), floorB = P('rock', ['#6d7f82', '#617376', '#7b8d8f', '#88999a'], { size: 2, seed: 9, lichen: ['rgba(96,148,108,.55)', 'rgba(170,190,180,.5)'] }), rock = P('rock', ['#74868a', '#66787c', '#83959a', '#91a2a5'], { size: 1.4, seed: 3, lichen: ['rgba(96,148,108,.6)', 'rgba(170,190,180,.5)'] });
    const oak = P('planks', ['#7a5238', '#6e4932', '#855b40'], { size: 1, n: 3, knots: 1 }), plank = P('planks', ['#a5764a', '#976b41', '#b18254'], { size: 1, knots: 2 }), crate = P('crate', ['#7d5434', '#b98552', '#a17045'], { size: 1 }), stave = P('stripes', ['#8b5a3a', '#99653f', '#7f5135'], { n: 9, size: .8 }), sack = P('speckle', ['#cbb48c', '#bda67d', '#d8c39e'], { size: .5, weave: 'rgba(110,80,40,.28)' }), rope = F('#c9a66a'), straw = P('speckle', ['#d9b65c', '#c49f47', '#e8cb7c', '#a9853a'], { size: .7, n: 160, big: .02 }), water = P('water', ['#347f90', '#74c3cb', '#d5f0f0'], { size: 2.4 }), carpet = P('check', ['#a33a44', '#e0b25a'], { size: 1.2 }), cloth = [['#a33a44', '#c04f52'], ['#3f5d9a', '#5272b0'], ['#3f7a5f', '#54917a'], ['#7a4f96', '#8f66aa']].map(c => P('stripes', c, { n: 6, size: 1 })),
      books = [5, 6, 7].map(seed => P('books', ['#33242a', '#a8483f', '#3f6f7f', '#c99a3e', '#5c7a57', '#6a4a84', '#cdb99a'], { seed, size: .9 })), cap = P('dots', ['#3fb0a8', '#d6fff2'], { size: .6, glow: .25 }), cap2 = P('dots', ['#a874c9', '#f3dcff'], { size: .6, glow: .25 }), stem = F('#d9e6dc'), globe = P('globe', ['#3f7698', '#5a8e6a', '#7ba06a', '#dfe3e0'], { fit: true }), cupboard = { body: oak, core: dark, doors: ['#9a6a45', '#8c5f3d', '#a6744d'].map(F), knob: goldy, size: .5 };
    b.plan(PLAN, 3.4, { C: { floor: floorC, wall: grey }, L: { floor: floorL, wall: violet }, T: { floor: floorT, wall: amber }, B: { floor: floorB, wall: moss }, R: { floor: floorR, wall: blue }, K: { floor: floorK, wall: warm }, P: { floor: floorC, wall: grey }, J: { floor: floorC, wall: moss } }, dark, grey);
    // たいまつ、旗、丸い盾。dir = 正面の向き、wall = 壁の面の位置、u = 横の位置
    const on = (dir, wall, u) => dir === 'n' || dir === 's' ? b.face(u, 0, wall, dir) : b.face(wall, 0, u, dir);
    const torch = (dir, wall, u) => { const Q = on(dir, wall, u), [x, z] = Q.at(0, .13); Q.put(0, 1.4, .012, .12, .3, .03, iron, {}); Q.put(0, 1.48, .08, .04, .04, .14, iron); b.cyl(x, 1.36, z, .025, .34, oak, { top: .04 }); b.cyl(x, 1.68, z, .055, .05, iron, { top: .06 }); b.cyl(x, 1.72, z, .045, .2, flame, { ...V, top: .004 }); };
    const flag = (dir, wall, u, k, w = .8, h = 1.9) => { const Q = on(dir, wall, u); Q.put(0, .35 + h, .05, w + .2, .05, .05, goldy); Q.put(0, .35, .035, w, h, .03, cloth[k], {}); Q.put(0, .35, .054, w, .1, .014, goldy); Q.put(0, .35 + h * .5, .054, w * .4, w * .4, .012, cream); Q.put(0, .35 + h * .5 + w * .1, .062, w * .2, w * .2, .01, goldy); };
    const pile = (x, z, r, H, m, h = Math.min(H, r / 1.35)) => [[0, 1, .82], [.3, .82, .55], [.62, .55, .1]].forEach(([y, a, t], i, l) => b.cyl(x, y * h, z, r * a, ((l[i + 1]?.[0] ?? 1) - y) * h, m, { top: r * t, plain: true }));
    const chest = (x, z, dir, open) => { const Q = b.face(x, 0, z, dir), w = .9, d = .56, h = .42; Q.put(0, 0, 0, w, .05, d, oak, {}); for (const s of [-1, 1]) { Q.put(s * (w / 2 - .025), .05, 0, .05, h - .05, d, oak, {}); Q.put(0, .05, s * (d / 2 - .025), w - .1, h - .05, .05, oak, {}); Q.put(s * .3, .02, d / 2 + .004, .07, h - .04, .012, goldy); } if (open) { Q.put(0, h, -d / 2 + .05, w, .46, .1, oak, {}); for (const s of [-1, 1]) Q.put(s * .3, h + .02, -d / 2 + .104, .07, .42, .012, goldy); } else { Q.put(0, h, 0, w + .03, .1, d + .03, oak, {}); Q.put(0, h + .1, 0, w + .03, .09, d * .7, oak, {}); for (const s of [-1, 1]) Q.put(s * .3, h + .004, 0, .07, .192, d * .72, goldy); } Q.put(0, h - .12, d / 2 + .008, .14, .15, .02, goldy); };
    const bars = (x0, x1, z) => { const n = Math.round((x1 - x0) / .3), w = (x1 - x0) / n; for (let i = 0; i <= n; i++) b.cyl(x0 + i * w, 0, z, .02, 2.4, iron); for (const y of [1.1, 2.36]) b.box((x0 + x1) / 2, y, z, x1 - x0, .05, .05, iron); }; // 小さい人はすき間を通れる
    const vase = (x, z, s, m, band) => [[0, .16, .15, .03], [.03, .15, .27, .2], [.23, .27, .26, .12], [.35, .26, .1, .17], [.52, .1, .09, .06], [.58, .09, .15, .05]].forEach(([Y, r, t, h], i) => b.cyl(x, Y * s, z, r * s, h * s, i === 2 ? band : m, { top: t * s, plain: true }));
    const rack = (x, z, w, k) => { for (let i = 0; i < 4; i++) { b.box(x, .06 + i * .5, z, w, .42, .42, books[(i + k) % 3]); b.box(x, .48 + i * .5, z, w + .08, .08, .5, oak); } b.box(x, 0, z, w + .08, .06, .5, oak); for (const s of [-1, 1]) b.box(x + s * (w / 2 + .06), 0, z, .08, 2.12, .52, oak); };
    const shroom = (x, z, s, c) => { b.cyl(x, 0, z, .12 * s, .5 * s, stem, { top: .09 * s, plain: true, open: true }); [[.46, .36, .4, .08], [.54, .4, .3, .1], [.64, .3, .05, .12]].forEach(([y, a, t, h]) => b.cyl(x, y * s, z, a * s, h * s, c, { top: t * s, plain: true, open: true })); };
    const spike = (x, z, r, h) => { b.cyl(x, 0, z, r, h * .4, rock, { top: r * .62, plain: true }); b.cyl(x, h * .4, z, r * .62, h * .6, rock, { top: r * .06, plain: true }); };

    // 魔法使いの書庫(北西)
    rack(-12.35, -10.24, 2.9, 0); rack(-9.2, -10.24, 2.7, 1); b.table(-13.5, -7.6, .9, 1.9, .76, plank, oak); b.box(-13.5, .76, -7.2, .4, .05, .32, red); b.box(-13.48, .81, -7.21, .36, .05, .3, cloth[1]); b.stool(-12.75, 0, -7.5, .2, .46, red, oak); b.locker(-13.05, 0, -4.77, 1.7, 1.6, .5, 'n', cupboard);
    b.cyl(-7.5, 0, -8.95, .26, .06, oak); b.cyl(-7.5, .06, -8.95, .05, .36, oak); b.ball(-7.5, .42, -8.95, .3, globe); b.cyl(-7.5, .71, -8.95, .33, .02, goldy, V); b.cyl(-11.2, 0, -8.7, 1.05, .016, cloth[3], { shadow: false, plain: true }); b.cyl(-11.2, .016, -8.7, .8, .008, floorL, { shadow: false, plain: true }); b.cyl(-11.2, .024, -8.7, .45, .008, cloth[3], { shadow: false, plain: true });
    flag('n', -7.5, -10, 3); torch('e', -14, -9); torch('w', -7, -5.9); for (const y of [.5, 1]) { b.box(-10, y, -5.36, 1.6, .05, .26, oak); for (const s of [-1, 1]) b.box(-10 + s * .7, y - .12, -5.4, .05, .12, .18, oak); }
    // 入り組んだろうか(北)
    b.box(-3.56, 0, -10.06, .85, .85, .85, crate); b.box(-3.62, .85, -10.12, .6, .6, .6, crate); b.barrel(4.62, 0, -10.12, .36, .95, stave, dark, plank); flag('n', -8.5, -.6, 0); flag('n', -8.5, 1.6, 1); torch('s', -10.5, .5); torch('w', 5, -5); torch('e', -4, -5); b.ball(1.65, -.12, -5.15, .34, rock); b.ball(1.2, -.1, -5.2, .2, rock); pile(-3.55, -3.95, .42, .5, straw); b.barrel(3.4, 0, -4.4, .3, .8, stave, dark, plank); chest(-.9, -10.18, 's', false); flag('w', 2, -4.4, 2, .7, 1.7);
    // 宝の部屋(北東)
    pile(13.15, -9.65, .8, .8, gold); pile(7.5, -9.95, .5, .45, gold); b.heap(13.4, 0, -8.25, .9, 1, .09, ['#ffd75e', '#e0a52e', '#f0bd3c'], F('#ffffff'), 3); chest(11, -10.18, 's', true); chest(9, -10.18, 's', false); b.heap(11, .05, -10.18, .78, .44, .06, ['#ffd75e', '#d9534a', '#5fb3b0', '#e0a52e'], F('#ffffff'), 2);
    b.box(10.3, 0, -7.9, 1, .12, 1, floorT); b.box(10.3, .12, -7.9, .66, .6, .66, amber); b.box(10.3, .72, -7.9, .76, .08, .76, goldy); b.ball(10.3, .79, -7.9, .24, P('marble', ['#4fb8a8', '#7fdccb', '#2f8f86'], { size: .8 })); vase(8.45, -5.92, 1.2, goldy, red); vase(12.6, -5.95, 1.3, F('#3f7d86'), goldy); vase(13.5, -7, 1.1, goldy, F('#6a4a84')); torch('s', -10.5, 10); torch('w', 14, -9); flag('e', 7, -9.7, 0, .9);
    // 地下の泉(東): 水、橋、とがった岩、光るきのこ
    b.box(9.9, 0, .4, 3.2, .035, 4, water, { shadow: false }); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { if (Math.abs(-1.5 + i * .76 - .4) > .86) b.ball(9.9 + s * (1.66 + b.rand() * .08), -.16, -1.5 + i * .76, .2 + b.rand() * .05, rock, { wet: true }); if (i < 5) b.ball(8.4 + i * .75, -.16, .4 + s * 2.06, .2 + b.rand() * .05, rock, { wet: true }); }
    b.box(9.9, .02, .4, 4, .06, 1.34, plank); for (const s of [-1, 1]) { b.box(9.9, .5, .4 + s * .63, 3.8, .07, .08, oak); for (let i = 0; i < 4; i++) b.cyl(8.2 + i * 1.13, 0, .4 + s * .63, .06, .6, oak); }
    for (const [x, z, r, h] of [[13.45, -2.95, .45, 1.7], [12.75, -3.1, .28, .9], [6.45, 2.95, .38, 1.4], [5.4, -.95, .3, 1.1], [12.55, 4.05, .42, 1.5], [13.5, .2, .4, 1.3]]) spike(x, z, r, h); for (const [x, z, r] of [[13.3, 1, .5], [6.6, 3.8, .42], [7.35, -3.05, .36]]) b.ball(x, -r * .4, z, r, rock);
    [[13.4, -1.6, 1.3, cap], [13.5, -.75, .8, cap2], [7.4, 4.05, 1, cap2], [6.45, 2.2, .8, cap], [11.8, 4.05, .8, cap], [12.05, -3.1, 1, cap2], [5.5, -.35, .6, cap]].forEach(q => shroom(...q));
    // 大広間(中央): 玉座、長い机、柱、旗
    b.box(-4.25, 0, 1.75, 1.4, .12, 1.7, floorR); b.box(-4.45, .12, 1.75, .8, .4, .9, oak); b.box(-4.8, .12, 1.75, .14, 1.7, .87, oak); b.box(-4.42, .52, 1.75, .66, .08, .64, cloth[0]); b.box(-4.715, .7, 1.75, .04, .95, .6, cloth[0]); for (const s of [-1, 1]) { b.box(-4.43, .52, 1.75 + s * .4, .72, .24, .092, oak); b.ball(-4.8, 1.8, 1.75 + s * .36, .09, goldy); b.ball(-4.1, .74, 1.75 + s * .4, .06, goldy); }
    b.box(-1.9, 0, 1.75, 3.2, .02, 1.2, carpet, { shadow: false }); b.table(1.1, 1.55, 1, 1.8, .76, plank, oak); for (const s of [-1, 1]) { b.box(1.1 + s * .8, .38, 1.55, .3, .06, 1.6, plank); for (const k of [-1, 1]) b.box(1.1 + s * .8, 0, 1.55 + k * .65, .24, .38, .08, oak); }
    for (const [x, z] of [[2.65, -1.15], [2.65, 3.15], [-4.6, 3.12]]) { b.box(x, 0, z, .6, 3.4, .6, blue); b.box(x, 0, z, .74, .2, .74, grey); b.box(x, 3.1, z, .74, .28, .74, grey); } flag('s', -1.5, -3.4, 0); flag('s', -1.5, 1.2, 1); flag('n', 3.5, 1.7, 2, .7); flag('w', 4, -.05, 3, .7); torch('e', -5, .85); torch('e', -5, 2.65); torch('w', 4, 2.95);
    // 台所とたるの蔵(西)
    for (const [x, y, z] of [[-13.5, 0, -3.02], [-12.6, 0, -3.02], [-13.5, 1.02, -3.02], [-9.2, 0, -3.05], [-7.45, 0, 1], [-7.45, 0, 1.9]]) b.barrel(x, y, z, .42, 1, stave, dark, plank); b.box(-8.52, 0, -3, .9, .9, .9, crate); b.box(-7.48, 0, -2, .9, .9, .9, crate);
    for (const s of [-1, 1]) b.box(-13.7, 0, .1 + s * .72, .6, 1.1, .3, grey); b.box(-13.68, 1.1, .1, .66, .16, 1.9, grey); b.box(-13.8, 1.26, .1, .4, 2.1, 1.4, warm); b.box(-13.95, 0, .1, .08, 1.1, 1.14, dark); b.box(-13.7, 0, .1, .44, .06, 1.1, ember); b.cyl(-13.62, .42, .1, .17, .3, iron, { top: .22 }); b.cyl(-13.62, .72, .1, .015, .4, iron); // 暖炉。中に入れる
    b.table(-12.5, 3, .9, .8, .74, plank, oak); b.sack(-8.4, 3.1, .34, .74, sack, rope); b.sack(-9.1, 3.15, .3, .66, sack, rope); b.box(-10.5, .55, -.62, .9, .05, .22, oak); b.box(-10.5, 1.1, -.62, .9, .05, .22, oak); b.box(-10.5, .7, 1.6, .9, .05, .2, oak); torch('e', -10, .5); torch('w', -7, 0 - 2.95);
    // 井戸のある部屋(南西)
    b.cyl(-12, 0, 6.5, .62, .5, grey, { plain: true }); b.cyl(-12, .5, 6.5, .66, .07, rock, { plain: true }); b.cyl(-12, .572, 6.5, .5, .008, dark, { plain: true }); for (const s of [-1, 1]) b.box(-12, .3, 6.5 + s * .6, .1, 1.5, .1, oak); b.box(-12, 1.75, 6.5, .08, .1, 1.4, oak); for (const s of [-1, 1]) b.box(-12, 1.8, 6.5 + s * .4, 1, .05, .9, plank, { rx: s * .5 }); b.cyl(-12, 1.05, 6.5, .012, .7, rope); b.cyl(-12, .82, 6.5, .1, .22, oak, { top: .13 });
    b.box(-13.5, 0, 8, .9, .9, .9, crate); b.barrel(-13.5, 0, 5.02, .4, 1, stave, dark, plank); b.barrel(-10.45, 0, 5, .36, .9, stave, dark, plank); torch('s', 4.5, -13); flag('e', -14, 6.6, 1);
    // ろうやと、折れ曲がる通路(南)
    bars(-8.96, -7.5, 6.5); bars(-4.96, -3.04, 6.5); bars(4.04, 5.5, 8.5); bars(-8.96, -7.04, 8.5);
    for (const [x, z] of [[-8.1, 4.86], [-4.15, 4.86], [4.85, 6.86], [-8.05, 10.14]]) { b.box(x, .26, z, 1.6, .06, .64, oak); for (const s of [-1, 1]) b.box(x + s * .72, 0, z, .08, .26, .6, oak); b.box(x, .32, z, 1.54, .06, .58, straw); b.box(x - .58, .38, z, .3, .06, .46, sack); } pile(-6.45, 4.98, .4, .4, straw); pile(6.5, 7.1, .42, .42, straw); b.cyl(-3.4, 0, 5.4, .13, .26, oak, { top: .17 }); b.cyl(6.6, 0, 8, .13, .26, oak, { top: .17 });
    for (const [x, z] of [[-6.4, 8.12], [-1.6, 6.9], [6.2, 10.05]]) for (let i = 0; i < 5; i++) b.ring(x, 1.9 - i * .17, x > 0 ? 10.42 : z === 6.9 ? 6.58 : 8.42, .06, .016, iron, i % 2 ? 'x' : 'z', V);
    b.box(-4.5, 0, 10, .9, .9, .9, crate); b.box(-3.65, 0, 10.12, .7, .7, .7, crate); b.table(-.6, 10.12, 1.7, .66, .74, plank, oak); b.barrel(3.4, 0, 10.05, .4, 1, stave, dark, plank); b.barrel(4.3, 0, 10.08, .36, .9, stave, dark, plank); pile(11.4, 9.95, .5, .55, straw); b.box(11.55, 0, 7, .8, .8, .8, crate); b.ball(.6, -.1, 6.95, .3, rock); chest(8.5, 10.18, 'n', true); flag('n', 10.5, 1.4, 0); flag('s', 6.5, -1.6 - 1.6, 3, .7); torch('n', 10.5, 6); torch('s', 8.5, 3.5); torch('n', 8.5, -6.1 + .2); torch('e', 8, 7.6);
    // 小物: ろうそく、薬びん、骨、金貨、小石
    b.scatter({ floor: 125, top: 26, kinds: ['candle', 'candle', 'potion', 'bones', 'pebbles', 'pebbles', 'tin', 'coins', 'crate', 'toadstool', 'books', 'potion'], keep: [[8, 11.8, -1.9, 2.7], [-14, -13.3, -.6, .8], [-9, -3, 6.3, 6.7], [4, 7, 8.3, 8.7], [-9, -7, 8.3, 8.7]] });
    b.lamp(-10.5, 2.6, -8, 0xffb876, 9, 11); b.lamp(10.3, 2.6, -8, 0xffc36a, 10, 11); b.lamp(-1, 2.8, 1, 0xffb06a, 11, 12); b.lamp(10, 2.4, 1, 0x7fe6dc, 9, 11); b.lamp(-9, 2.6, 7.4, 0xffb06a, 9, 11); b.lamp(4, 2.6, 9.4, 0xffb06a, 9, 11);
    b.spawn('seek', -1, -.4); b.spawn('seek', -2.6, .4); b.spawn('seek', -1, 3);
    for (const [x, z] of [[-9.8, -9.3], [-3, -7], [9, -8.6], [12.3, 2.4], [-8.6, -.6], [-11, 7.9], [-1.6, 7.6], [9.8, 8.4]]) b.spawn('hide', x, z);
  },
};
