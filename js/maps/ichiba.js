import { pattern as P } from '../textures.js';

export default {
  id: 'ichiba', name: 'まよなか市場', note: '果物の山、木箱、しましま屋根。物かげの多い夜の市場',
  swatch: ['#3a3f78', '#f05d5e', '#ffd166', '#58b09c'], seed: 77,
  thumb: '72% 69%',
  size: [28, 22], sky: '#2c2f63', fog: [32, 75],
  light: { sky: 0xcfd2ff, ground: 0x8a6f8c, hemi: 2.2, sun: 0xffe7c4, power: 1.3, dir: [.45, 1, -.3] },
  build(b) {
    const V = { solid: false }, cream = P('flat', ['#fff0d0']), glass = P('flat', ['#bfe3ea']), blue = P('flat', ['#2b62a8']), rope = P('flat', ['#d9b77a']), metal = P('flat', ['#9fb0bd']), deck = P('planks', ['#a8794c', '#9b6e43'], { size: 1 }), door = P('stripes', ['#4c7f78', '#437169'], { n: 6, size: 1 }), door2 = P('stripes', ['#9a5a45', '#8a4e3c'], { n: 6, size: 1 });
    const cobble = P('cobble', ['#5b5674', '#8a84a3', '#7c7698', '#978fae'], { size: 2, worn: 1 }), brick = P('bricks', ['#c9a79a', '#b5574c', '#a44d47', '#c2665a'], { size: 1.6, worn: 1 }), plaster = P('speckle', ['#e5cfa9', '#d9c096', '#efdcb9', '#d3b88c'], { size: 1.1 }),
      crate = P('crate', ['#a86f3d', '#d9a463', '#bd8148'], { size: 1 }), green = P('crate', ['#3d8171', '#58b09c', '#469583'], { size: 1 }), carton = P('speckle', ['#c99b68', '#c0905c', '#d2a674'], { size: .9, big: .03 }), tape = P('flat', ['#e2c08d']), label = P('flat', ['#f3e3c4']), pole = P('planks', ['#6b4636', '#7a5240'], { size: 1, knots: 1 }),
      tarp = P('speckle', ['#3478c9', '#2f6fbc', '#3f84d4'], { size: .8, big: .07, weave: 'rgba(20,50,110,.22)' }), red = P('flat', ['#f05d5e']), yellow = P('flat', ['#ffd166']), plain = P('flat', ['#ffffff']), barrel = P('stripes', ['#8b5a3a', '#99653f', '#7f5135'], { n: 9, size: .8 }), steel = P('stripes', ['#9fb0bd', '#b4c3ce'], { h: 1, n: 8, size: 1 }), glow = P('flat', ['#ff9d4d'], { glow: .5 }), dots = P('dots', ['#f05d5e', '#fff4d6'], { size: .8 }), sack = P('speckle', ['#d8c19a', '#cbb186', '#e2cfac'], { size: .5, weave: 'rgba(110,80,40,.28)' }), truck = P('flat', ['#58b09c']), black = P('flat', ['#35324d']);
    const awn = [['#f05d5e', '#fff4d6'], ['#3478c9', '#fff4d6'], ['#58b09c', '#ffe9a8'], ['#ffb23e', '#fff4d6']].map(c => P('stripes', c, { n: 6, size: 1.8 }));
    const fruit = [['#ff8c2b', '#ff9f3f'], ['#d93a3f', '#e8524a', '#c22f3a'], ['#8fc447', '#a6d65b'], ['#ffd94a', '#ffe474'], ['#7b4aa0', '#8c5ab3']];
    b.room(cobble, brick, 4.4, pole, [[-10.9, -11], [-10.9, 11], [-3.6, -11], [-3.6, 11], [4.4, -11], [4.4, 11], [11.4, -11], [11.4, 11], [-14, -5], [-14, 5.4], [14, -7.6], [14, 7]]);
    // 屋台。ry 相当の向きは dir で指定(1 = 南向き, -1 = 北向き)
    const stall = (x, z, dirZ, k) => {
      const cl = k % 2 ? green : crate; b.box(x, 0, z, 3.8, .85, 1.1, cl);
      for (let i = 0; i < 3; i++) { b.box(x - 1.25 + i * 1.25, .85, z, 1.15, .14, 1, pole); b.heap(x - 1.25 + i * 1.25, .95, z, 1.08, .92, .13, fruit[(k + i) % 5], plain, 2); }
      for (const s of [-1, 1]) b.box(x + s * 1.95, 0, z - dirZ * .9, .14, 2.6, .14, pole);
      b.box(x, 0, z - dirZ * 1.04, 3.8, 2.2, .118, awn[k % 4]); b.box(x, 2.5, z, 4.3, .1, 2.5, awn[k % 4], { rx: dirZ * .16 });
      b.ball(x + 1.5, 2, z + dirZ * .7, .2, glow); b.cyl(x + 1.5, 2.36, z + dirZ * .7, .1, .06, black, V); b.cyl(x + 1.5, 1.98, z + dirZ * .7, .09, .05, black, V); // ちょうちん
      for (const s of [-1, 1]) b.box(x + s * 1.95, 0, z + dirZ * .62, .1, 2.42, .1, pole); b.box(x, .85, z + dirZ * .57, 3.8, .16, .05, pole); // 手前の柱と台のふち
    };
    stall(-8.6, -7.6, 1, 0); stall(-2.6, -7.6, 1, 1); stall(3.6, -7.6, 1, 2); stall(-8.6, 7.6, -1, 3); stall(-2.6, 7.6, -1, 4); stall(3.6, 7.6, -1, 5);
    // 中央の島: 背中合わせの屋台とやぐら
    stall(-6.6, -1, -1, 6); stall(-6.6, 1.2, 1, 7);
    b.box(1, 0, 0, 3, .5, 3, dots); b.box(1, .5, 0, 2, .5, 2, dots); b.box(1, .5, 0, 3.08, .05, 3.08, pole); b.box(1, 1, 0, 2.08, .05, 2.08, pole);
    b.cyl(1, 1.05, 0, .5, .1, black); b.cyl(1, 1.15, 0, .44, .3, red, { top: .56, plain: true }); b.cyl(1, 1.45, 0, .56, .7, red, { plain: true }); b.cyl(1, 2.15, 0, .56, .3, red, { top: .44, plain: true }); b.cyl(1, 2.45, 0, .5, .1, black); for (const y of [1.44, 1.68, 1.92, 2.14]) b.cyl(1, y, 0, .575, .03, cream, V); // 大ちょうちん
    b.cyl(1, 2.55, 0, .05, .3, black); b.ball(1, 2.8, 0, .26, glow); for (const i of [-1, 1]) { for (const k of [-1, 1]) { b.box(1 + i * 1.42, .55, k * 1.42, .1, .5, .1, pole); b.ball(1 + i * 1.42, 1.04, k * 1.42, .07, yellow); } b.box(1 + i * 1.42, .86, 0, .04, .05, 2.76, rope); b.box(1, .86, i * 1.42, 2.76, .05, .04, rope); }
    // 木箱と段ボールの山
    for (const [x, z, h, m] of [[-13, -9.6, 3, crate], [-12, -9.8, 1, green], [-13.1, -8.4, 2, crate], [-13.2, 9.8, 3, green], [-12.1, 9.9, 2, crate], [6.8, -10, 2, crate], [7.9, -10.1, 1, green], [.4, -10.2, 1, crate], [-5.6, 10.1, 2, green], [.4, 10.2, 2, crate], [5.2, 2.8, 2, green], [5.2, 3.9, 1, crate], [5, -3.2, 1, crate]]) for (let i = 0; i < h; i++) b.box(x, i, z, 1, 1, 1, m);
    for (const [x, y, z] of [[-13.4, 0, -2.6], [-13.4, 1, -2.6], [-13.4, 0, -1.6], [-13.4, 0, 3], [13.4, 0, 4.5], [13.4, 1, 4.5], [13.4, 0, 5.5], [12.4, 0, 4.5]]) b.carton(x, y, z, 1, carton, tape, label);
    for (const [x, z] of [[-10.9, 0], [-10.9, 1], [6.9, 6.2], [6.9, 5.2], [13.4, -9.8], [12.5, -10.3], [-.9, -3.6], [2.9, 4]]) b.barrel(x, 0, z, .42, 1.05, barrel, black, deck);
    // 荷台つきの車、青いシート、麻袋
    b.box(10.4, .45, -3, 2, .3, 4.9, black); b.box(10.4, .75, -4.7, 2.2, .72, 1.5, truck); b.box(10.4, 1.47, -4.55, 2.1, .8, 1.15, truck); b.box(10.4, 2.27, -4.55, 2, .07, 1.05, cream);
    b.box(10.4, 1.55, -5.13, 1.8, .6, .02, glass, V); b.box(10.4, 1.55, -3.97, 1.5, .5, .02, glass, V); b.frame(10.4, 1.51, -5.135, 1.9, .68, .03, .05, 'n', black); // 前後の窓
    for (const s of [-1, 1]) { const X = 10.4 + s * 1.1; b.box(10.4 + s * 1.055, 1.55, -4.55, .02, .56, .85, glass, V); b.box(X, .85, -4.12, .012, .6, .02, black, V); b.box(X, .85, -4.98, .012, .6, .02, black, V); b.box(X, 1.3, -4.25, .03, .04, .16, metal, V); b.box(10.4 + s * 1.2, 1.55, -5.12, .16, .26, .06, black); b.box(10.4 + s * 1.09, 1.66, -5.1, .1, .04, .04, black, V);
      b.box(10.4 + s * .78, .98, -5.46, .34, .22, .03, black, V); b.box(10.4 + s * .78, 1.02, -5.475, .26, .14, .03, yellow, V); b.box(10.4 + s * .85, .5, -.54, .26, .14, .04, red, V); }
    b.box(10.4, .42, -5.5, 2.3, .2, .12, metal); for (const y of [.88, .98, 1.08]) b.box(10.4, y, -5.46, 1, .05, .02, black, V); b.box(10.4, .47, -5.57, .46, .13, .02, cream, V); // ライト、バンパー
    b.box(10.4, .75, -2.2, 2.2, .08, 3.4, deck); for (const s of [-1, 1]) { b.box(10.4 + s * 1.06, .83, -2.2, .08, .5, 3.4, steel); b.box(10.4, .83, -2.2 + s * 1.66, 2.04, .5, .08, steel); for (const z of [-3.6, -2.2, -.8]) b.box(10.4 + s * 1.11, .8, z, .04, .55, .08, metal, V); } b.box(10.9, .83, -3.3, .7, .6, .7, crate); b.box(9.85, .83, -3.4, .6, .35, .6, green); // 中が空の荷台
    for (const s of [-1, 1]) for (const z of [-4.6, -1.4]) b.cyl(10.4 + s * 1.05, .27, z, .42, .3, black, { rz: -s * Math.PI / 2 }); for (const s of [-1, 1]) for (const z of [-4.6, -1.4]) { b.cyl(10.4 + s * 1.05, .26, z, .22, .32, metal, { ...V, rz: -s * Math.PI / 2 }); b.cyl(10.4 + s * 1.05, .245, z, .09, .35, black, { ...V, rz: -s * Math.PI / 2 }); }
    const sheet = (x, y, z, w, h, d) => { // 荷物にかけたシート。すそは広がり、ロープで止めてある
      b.box(x, y, z, w, h, d, tarp); b.box(x, y, z, w + .1, .1, d + .1, blue); b.box(x, y + .1, z, w + .036, .05, d + .036, tarp);
      for (const s of [-1, 1]) { b.box(x + s * w * .28, y, z, .05, h + .02, d + .05, rope, V); for (const k of [-1, 1]) { b.cyl(x + s * w / 2, y, z + k * d / 2, .1, h * .86, tarp, { top: .02 }); b.cyl(x + s * w * .28, y + .02, z + k * (d / 2 + .06), .035, .05, metal, V); } for (let i = 0; i < 4; i++) b.cyl(x + (i - 1.5) * w * .24 + s * .06, y, z + s * d / 2, .07, h * (.5 + (i % 3) * .14), blue, { top: .004 }); } b.box(x, y, z, w + .058, h + .026, .05, rope, V);
    };
    sheet(10.6, 0, 1.6, 3, 1.1, 1.6); sheet(10.2, 0, 8.8, 3.4, 1.3, 2); sheet(10.2, 1.3, 9.2, 2, .7, 1.2);
    for (const [x, z] of [[8.2, 9.8], [7.3, 9.95], [12.8, 8.6], [13.1, -6.6], [13.2, -5.7]]) b.sack(x, z, .4, .85, sack, rope);
    // シャッターと漆喰の壁
    b.box(13.95, 0, 1, .1, 3, 4, steel); b.box(-13.95, 0, .4, .1, 3, 4, steel); for (const s of [-1, 1]) { b.box(s * 13.93, 3, s > 0 ? 1 : .4, .14, .26, 4.2, black); for (const k of [-1, 1]) b.box(s * 13.93, 0, (s > 0 ? 1 : .4) + k * 2.05, .14, 3, .1, black); b.box(s * 13.89, .1, s > 0 ? 1 : .4, .03, .07, .5, black, V); }
    // 閉まっている店: 戸、窓、日よけ、看板
    [-6, 1, 9].forEach((x, i) => { for (const s of [-1, 1]) { const dir = s > 0 ? 'n' : 's', F = b.face(x, 0, s * 10.95, dir), D = (i + (s > 0)) % 2 ? door : door2; b.box(x, 0, s * 10.95, 2.2, 3.2, .1, plaster); F.put(-.45, 0, .07, 1, 2.1, .06, pole, {}); F.put(-.45, 0, .1, .84, 2.02, .04, D); F.put(-.45, 1.25, .12, .5, .5, .02, glass); F.put(-.14, .95, .13, .05, .14, .04, yellow); F.put(.62, 1.05, .07, .7, .9, .04, glass); b.frame(x + F.at(.62, 0)[0] - x, 1, s * 10.95 - s * .09, .8, 1, .05, .07, dir, pole); F.put(.62, .94, .12, .86, .06, .16, pole, {}); F.put(0, 2.62, .08, 1.9, .42, .06, pole, {}); F.put(0, 2.67, .115, 1.8, .32, .02, cream); for (let k = 0; k < 3; k++) F.put((k - 1) * .5, 2.74, .13, .18, .18, .02, [red, yellow, truck][(k + i) % 3]); b.box(x, 2.25, s * 10.68, 2.2, .06, .56, awn[(i + (s > 0)) % 4], { rx: -s * .3 }); } });
    b.box(8.9, .28, -9.6, .7, .95, .05, pole); for (const s of [-1, 1]) { b.box(8.9, .34, -9.6 + s * .03, .6, .83, .02, cream, V); b.box(8.9 + s * .3, 0, -9.6, .06, .28, .3, pole); b.box(8.9, .95, -9.6 + s * .045, .5, .12, .012, red, V); for (let i = 0; i < 3; i++) b.box(8.9, .45 + i * .15, -9.6 + s * .045, .4 - i * .06, .05, .012, black, V); } // 立て看板
    b.vending(7, 0, -.4, .9, 1.7, .8, 's', { body: red, dark: black, glass, trim: cream, items: [yellow, truck, tarp, cream] });
    // 小物: 転がった果物、缶、植木鉢、小さな木箱、こけし
    b.papers(34, [['s', -11, -13.8, 13.8], ['n', 11, -13.8, 13.8], ['e', -14, -10.8, 10.8], ['w', 14, -10.8, 10.8]]);
    b.scatter({ floor: 90, top: 24, kinds: ['fruit', 'fruit', 'tin', 'tin', 'pot', 'crate', 'bottle', 'bottle', 'fruit', 'pot', 'blocks'], keep: [[13.6, 14, -1.1, 3.1], [-14, -13.6, -1.7, 2.5]] });
    b.lamp(-6, 3.4, 0, 0xffb06a, 22, 14); b.lamp(1, 3.8, 0, 0xffa45e, 22, 14); b.lamp(9, 3.6, 3, 0xffc27a, 18, 14);
    b.spawn('seek', 7.8, 2.4); b.spawn('seek', 8, 4); b.spawn('seek', 7.6, -2);
    for (const [x, z] of [[-10, -4], [-3, -4.4], [3, -4.2], [-10, 4.6], [-3, 4.6], [3.4, 5.4], [-2.4, 0], [9, 5.6]]) b.spawn('hide', x, z);
  },
};
