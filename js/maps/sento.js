import { pattern as P } from '../textures.js';

export default {
  id: 'sento', name: 'ゆうやけ銭湯', note: 'タイルと桶と湯けむり。しま模様の脱衣所も狙い目',
  swatch: ['#ff9d6c', '#7fd0cf', '#fff3dc', '#e2564a'], seed: 21,
  thumb: '19% 69%',
  size: [26, 20], sky: '#ffb488', fog: [30, 70],
  light: { sky: 0xfff0e0, ground: 0xc59a86, hemi: 2.1, sun: 0xffd0a0, power: 1.9, dir: [-.5, 1, .35] },
  build(b) {
    const V = { solid: false }, glass = P('flat', ['#bfe3ea']), cream = P('flat', ['#fff3dc']), steel = P('flat', ['#b9c6cc']), blue = P('flat', ['#4a86b8']), stave = P('stripes', ['#b87a48', '#c98b56', '#ad7040'], { n: 9, size: .8 }), deck = P('planks', ['#a8683f', '#9c5f39'], { size: .5, n: 3 });
    const tile = P('tiles', ['#e9f4f0', '#8fd3d0', '#a9dfda', '#7cc5c7'], { size: 1.6, seed: 4, deco: 3 }), white = P('tiles', ['#cfe0dc', '#fbf7ec', '#f4efe2'], { size: 1.2, deco: 2 }),
      wall = P('tiles', ['#e8d9c4', '#fff3dc', '#fbe9cb'], { size: 2, deco: 4 }), wood = P('planks', ['#c98b56', '#bd7f4b', '#d29862'], { size: 1.6, knots: 2 }), dark = P('planks', ['#7a4a33', '#6d412d'], { size: 1 }),
      water = P('water', ['#46aebf', '#a9e6e6', '#eafafa'], { size: 2.6 }), herb = P('water', ['#dcae38', '#f6dd86', '#fff6d6'], { size: 2.6, seed: 5 }), red = P('flat', ['#e2564a']), yellow = P('flat', ['#ffce3d']), navy = P('flat', ['#2d4f86']), pink = P('flat', ['#f6a5a0']),
      check = P('tiles', ['#ffffff', '#e2564a', '#fff3dc'], { size: 1, checker: true }), locker = { body: P('planks', ['#b57a4c', '#ab7146'], { size: 1.6, n: 3 }), core: P('flat', ['#7a4a33']), doors: ['#f2c879', '#e98a5f', '#7fbfae', '#f7e3b5'].map(c => P('flat', [c])), knob: P('flat', ['#7a4a33']), size: .56 }, mirror = P('flat', ['#bfe3ea']), stripe = P('stripes', ['#2d4f86', '#fff3dc'], { n: 8, size: 1.2 }),
      mural = P('mural', ['#ffb37a', '#fff0c2', '#e9785a', '#b85267', '#5d4a7c', '#fff6e6'], { fit: true }), noren = P('noren', ['#2d4f86', '#fff3dc'], { fit: true }), mat = P('stripes', ['#8fae5d', '#a5c06e'], { n: 10, size: 1 });
    b.room(tile, wall, 4.2, P('tiles', ['#b9857a', '#d9a08f', '#cf9484'], { size: .8 }), [[-13, -9.9], [-13, 9.9], [-4.6, -10], [-4.6, 10], [.2, -10], [.2, 10], [8.2, -10], [8.2, 10]]);
    // 脱衣所の床(東側)と仕切り
    b.box(8.5, 0, 0, 9, .06, 20, wood, { shadow: false });
    b.box(4, 0, -6.6, .4, 3, 6.8, white); b.box(4, 0, 6.6, .4, 3, 6.8, white); b.box(4, 2.5, 0, .3, .5, 6.4, dark);
    for (const z of [-2.1, 0, 2.1]) b.box(4, 1.75, z, .06, .8, 1.9, noren); for (const s of [-1, 1]) { b.box(4, 0, s * 3.2, .46, 2.5, .16, dark); b.box(4, 3, s * 6.6, .5, .1, 6.8, dark); }
    // 壁画と大きな湯船
    b.box(-12.93, 1.2, 0, .14, 2.8, 5.6, cream); b.box(-12.855, 1.22, 0, .02, 2.76, 5.6, mural, V); b.frame(-12.86, 1.14, 0, 5.76, 2.92, .1, .1, 'e', dark);
    for (const [z, w, m] of [[-5.4, 5.6, water], [5.4, 5.6, herb]]) {
      for (const s of [-1, 1]) b.box(-10.55, 0, z + s * w / 2, 4.9, .7, .4, white); b.box(-7.9, 0, z, .4, .7, w + .4, white);
      b.box(-10.5, 0, z, 5, .34, w - .4, m, { shadow: false });
      for (const s of [-1, 1]) b.box(-10.565, .7, z + s * w / 2, 4.87, .05, .46, wood); b.box(-7.9, .7, z, .46, .05, w + .46, wood); // 湯船のふちの木
      b.box(-12.8, .75, z, .4, .5, .5, white); b.box(-12.5, 1, z, .5, .1, .22, dark); b.cyl(-12.27, .33, z, .075, .72, m, V); b.box(-12.8, 1.25, z, .48, .06, .58, wood); // 湯の出る口
    }
    b.box(-11.6, 0, 0, 2, .55, 3, check); b.box(-11.57, .55, 0, 2.12, .05, 3.12, wood); b.cyl(-11.8, .6, 0, .62, .09, white, { top: .56 }); b.cyl(-11.8, .69, 0, .3, .7, red, { top: .24 }); for (const y of [.76, 1.24]) b.cyl(-11.8, y, 0, .31, .06, cream, V); b.cyl(-11.8, 1.39, 0, .26, .26, white, { top: .66 }); b.cyl(-11.8, 1.645, 0, .58, .02, water, V); b.cyl(-11.8, 1.65, 0, .12, .24, red, { top: .09 }); b.ball(-11.8, 1.86, 0, .16, yellow); // 湯の噴水
    // 柱
    for (const [x, z] of [[-4.6, -3.6], [-4.6, 3.6]]) { b.box(x, 0, z, .8, 4.2, .8, check); b.box(x, 0, z, 1.1, .3, 1.1, white); }
    // 洗い場
    for (const z of [-7.4, 7.4]) {
      b.box(-1.6, 0, z, 6, 1.5, .5, white); b.box(-1.6, 1.5, z, 6, .12, .7, red);
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const X = -3.9 + i * 1.5, Z = z + s * .27, dir = s > 0 ? 's' : 'n'; b.box(X, .72, Z, .74, .64, .03, mirror, V); b.frame(X, .69, Z + s * .005, .82, .7, .05, .04, dir, dark); b.box(X, .6, z + s * .32, .9, .04, .16, wood); // 鏡、台
        b.box(X, .42, z + s * .3, .08, .08, .12, steel, V); b.box(X, .36, z + s * .345, .05, .08, .05, steel, V); for (const [q, m] of [[-.09, red], [.09, blue]]) b.box(X + q, .43, z + s * .28, .06, .06, .06, m, V); // 蛇口
        b.cyl(X - .28, .64, z + s * .33, .035, .13, i % 2 ? pink : yellow, { seg: 10 }); b.cyl(X - .28, .77, z + s * .33, .015, .04, cream, { ...V, seg: 8 }); b.cyl(X + .28, .64, z + s * .33, .05, .04, cream, { seg: 10 });
        b.cyl(-3.9 + i * 1.5, 0, z + s * 1, .22, .3, i % 2 ? yellow : pink, { top: .19 }); }
    }
    b.box(-.8, 0, 0, 3.4, 1.1, .5, white); b.box(-.8, 1.1, 0, 3.5, .1, .7, navy); b.box(-.8, 0, 0, 3.46, .1, .56, navy); for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { b.frame(-1.9 + i * 1.1, .28, s * .265, .86, .6, .04, .05, s > 0 ? 's' : 'n', navy); b.cyl(-1.9 + i * 1.1, 1.2, s * .15, .11, .09, [yellow, pink, cream][i], { top: .14 }); } }
    // 桶の山と長いす
    for (const [x, z] of [[2.8, -4], [2.8, 4.2], [-6.6, -9.2], [-6.4, 9.2], [-3, -9.3]]) for (let i = 0; i < 4; i++) b.cyl(x, i * .243, z, .34, .25, i % 2 ? yellow : P('flat', ['#ffb02e']), { top: .38 });
    b.barrel(1.9, 0, -9.2, .5, 1, stave, dark, wood); b.barrel(1.2, 0, 9.1, .5, 1, stave, dark, wood);
    // ロッカー、ベンチ、番台
    for (const z of [-7.5, -4.5, 4.5, 7.5]) b.locker(12.594, .06, z, 2.6, 2.25, .8, 'w', locker);
    for (const z of [-5.8, 5.8]) for (const [x, dir] of [[8, 'w'], [8.4, 'e']]) b.locker(x, .06, z, 4.5, 1.5, .4, dir, locker); // 背中合わせ
    const bench = (x, z, w, d, h) => { b.table(x, z, w, d, h - .06, deck, dark, .06); b.box(x, h, z, w - .1, .06, d - .1, mat); for (const s of [-1, 1]) b.box(x, h - .13, z + s * (d / 2 - .05), w - .1, .08, .03, dark, V); }; bench(6, -9.4, 3, .9, .5); bench(6, 9.4, 3, .9, .5); bench(10.4, -9.4, 2, .9, .5);
    b.box(11.4, .06, 0, 1.2, 1.2, 3.2, stripe); b.box(11.4, 1.26, 0, 1.4, .1, 3.4, dark); b.box(11.4, .06, 0, 1.26, .12, 3.26, dark); b.box(11.2, 1.36, -1, .5, .06, .4, cream); b.box(11.2, 1.42, -1, .4, .12, .3, navy); b.cyl(11.3, 1.36, 1.1, .12, .2, yellow, { top: .15 });
    bench(8, 0, 1.8, 1.8, .42); for (const z of [-2.8, 2.8]) { b.cyl(10.4, .06, z, .3, .7, stripe, { top: .32 }); b.cyl(10.4, .76, z, .34, .05, dark); b.cyl(10.4, .81, z, .06, .05, yellow); }
    for (const [x, z] of [[10.75, 9.55], [11.85, 9.55]]) b.vending(x, .06, z, .9, 1.9, .9, 'n', { body: x < 11 ? red : blue, dark: P('flat', ['#3a2a33']), glass, trim: cream, items: [yellow, pink, cream, red] });
    b.box(12.96, .06, 0, .08, 2.5, 1.9, dark); for (const s of [-1, 1]) { b.box(12.9, .12, s * .46, .06, 2.3, .86, wood); b.box(12.86, 1.05, s * .12, .03, .24, .05, dark, V); } b.box(12.86, 1.75, 0, .04, .85, 2.1, noren, V); b.box(12.85, 2.58, 0, .07, .07, 2.4, dark, V); // 出入口の戸とのれん
    // 小物: せっけん、ボトル、あひる、桶、タオル、こけし
    for (const s of [-1, 1]) b.papers(9, [['n', 10, 4.6, 9.8], ['s', -10, 4.6, 9.8], ['e', 4.2, 3.6, 9.8], ['e', 4.2, -9.8, -3.6]], { wood: s > 0 });
    b.scatter({ floor: 80, top: 30, kinds: ['soap', 'bottle', 'bottle', 'duck', 'duck', 'basin', 'towels', 'soap', 'towels', 'basin', 'pot'], keep: [[-13, -7.7, -8.4, -2.4], [-13, -7.7, 2.4, 8.4], [-13, -10.4, -1.7, 1.7], [3.6, 4.4, -3.2, 3.2], [12, 13, -1.2, 1.2]], base: x => x > 4 ? .06 : 0 });
    b.lamp(-7, 3.6, 0, 0xffe2b8, 14, 14); b.lamp(8.5, 3.6, 0, 0xffd9a8, 14, 14);
    b.spawn('seek', 9.6, -1.6); b.spawn('seek', 9.6, 1.6); b.spawn('seek', 6.4, 0);
    for (const [x, z] of [[-6, 0], [0, -4], [0, 4], [-2.6, 2], [-2.6, -2], [6, 3], [6, -3], [2, 0]]) b.spawn('hide', x, z);
  },
};
