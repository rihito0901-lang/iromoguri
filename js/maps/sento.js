import { pattern as P } from '../textures.js';

export default {
  id: 'sento', name: 'ゆうやけ銭湯', note: 'タイルと桶と湯けむり。しま模様の脱衣所も狙い目',
  swatch: ['#ff9d6c', '#7fd0cf', '#fff3dc', '#e2564a'], seed: 21,
  size: [26, 20], sky: '#ffb488', fog: [30, 70],
  light: { sky: 0xfff0e0, ground: 0xc59a86, hemi: 2.1, sun: 0xffd0a0, power: 1.9, dir: [-.5, 1, .35] },
  build(b) {
    const tile = P('tiles', ['#e9f4f0', '#8fd3d0', '#a9dfda', '#7cc5c7'], { size: 1.6, seed: 4 }), white = P('tiles', ['#cfe0dc', '#fbf7ec', '#f4efe2'], { size: 1.2 }),
      wall = P('tiles', ['#e8d9c4', '#fff3dc', '#fbe9cb'], { size: 2 }), wood = P('planks', ['#c98b56', '#bd7f4b', '#d29862'], { size: 1.6 }), dark = P('planks', ['#7a4a33', '#6d412d'], { size: 1 }),
      water = P('water', ['#4fb6c9', '#9be3e4'], { size: 2.4 }), herb = P('water', ['#d9b23f', '#f1d778'], { size: 2 }), red = P('flat', ['#e2564a']), yellow = P('flat', ['#ffce3d']), navy = P('flat', ['#2d4f86']), pink = P('flat', ['#f6a5a0']),
      check = P('tiles', ['#ffffff', '#e2564a', '#fff3dc'], { size: 1, checker: true }), locker = { body: P('planks', ['#b57a4c', '#ab7146'], { size: 1.6, n: 3 }), core: P('flat', ['#7a4a33']), doors: ['#f2c879', '#e98a5f', '#7fbfae', '#f7e3b5'].map(c => P('flat', [c])), knob: P('flat', ['#7a4a33']), size: .56 }, mirror = P('flat', ['#bfe3ea']), stripe = P('stripes', ['#2d4f86', '#fff3dc'], { n: 8, size: 1.2 }),
      mural = P('mural', ['#ffb37a', '#fff0c2', '#e9785a', '#b85267', '#5d4a7c', '#fff6e6'], { fit: true }), noren = P('noren', ['#2d4f86', '#fff3dc'], { fit: true }), mat = P('stripes', ['#8fae5d', '#a5c06e'], { n: 10, size: 1 });
    b.room(tile, wall, 4.2, P('tiles', ['#b9857a', '#d9a08f', '#cf9484'], { size: .8 }), [[-13, -9.9], [-13, 9.9], [-4.6, -10], [-4.6, 10], [.2, -10], [.2, 10], [8.2, -10], [8.2, 10]]);
    // 脱衣所の床(東側)と仕切り
    b.box(8.5, 0, 0, 9, .06, 20, wood, { shadow: false });
    b.box(4, 0, -6.6, .4, 3, 6.8, white); b.box(4, 0, 6.6, .4, 3, 6.8, white); b.box(4, 2.5, 0, .3, .5, 6.4, dark);
    for (const z of [-2.1, 0, 2.1]) b.box(4, 1.75, z, .06, .8, 1.9, noren);
    // 壁画と大きな湯船
    b.box(-12.93, 1.2, 0, .14, 2.8, 5.6, mural);
    for (const [z, w, m] of [[-5.4, 5.6, water], [5.4, 5.6, herb]]) {
      b.box(-10.45, 0, z - w / 2, 5.1, .7, .4, white); b.box(-10.45, 0, z + w / 2, 5.1, .7, .4, white); b.box(-7.9, 0, z, .4, .7, w + .4, white);
      b.box(-10.5, 0, z, 5, .34, w - .4, m, { shadow: false });
    }
    b.box(-11.6, 0, 0, 2, .55, 3, check); b.cyl(-11.8, .55, 0, .4, 1.3, red); b.ball(-11.8, 1.85, 0, .42, yellow);
    // 柱
    for (const [x, z] of [[-4.6, -3.6], [-4.6, 3.6]]) { b.box(x, 0, z, .8, 4.2, .8, check); b.box(x, 0, z, 1.1, .3, 1.1, white); }
    // 洗い場
    for (const z of [-7.4, 7.4]) {
      b.box(-1.6, 0, z, 6, 1.5, .5, white); b.box(-1.6, 1.5, z, 6, .12, .7, red);
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { b.box(-3.9 + i * 1.5, .7, z + s * .27, .8, .7, .05, mirror); b.cyl(-3.9 + i * 1.5, 0, z + s * 1, .22, .3, i % 2 ? yellow : pink, { top: .19 }); }
    }
    b.box(-.8, 0, 0, 3.4, 1.1, .5, white); b.box(-.8, 1.1, 0, 3.4, .1, .7, navy);
    // 桶の山と長いす
    for (const [x, z] of [[2.8, -4], [2.8, 4.2], [-6.6, -9.2], [-6.4, 9.2], [-3, -9.3]]) for (let i = 0; i < 4; i++) b.cyl(x, i * .243, z, .34, .25, i % 2 ? yellow : P('flat', ['#ffb02e']), { top: .38 });
    b.cyl(1.9, 0, -9.2, .5, 1, wood); b.cyl(1.2, 0, 9.1, .5, 1, wood);
    // ロッカー、ベンチ、番台
    for (const z of [-7.5, -4.5, 4.5, 7.5]) b.locker(12.6, .06, z, 2.6, 2.25, .8, 'w', locker);
    for (const z of [-5.8, 5.8]) for (const [x, dir] of [[8, 'w'], [8.4, 'e']]) b.locker(x, .06, z, 4.5, 1.5, .4, dir, locker); // 背中合わせ
    b.box(6, .06, -9.4, 3, .5, .9, mat); b.box(6, .06, 9.4, 3, .5, .9, mat); b.box(10.4, .06, -9.4, 2, .5, .9, mat);
    b.box(11.4, .06, 0, 1.2, 1.2, 3.2, stripe); b.box(11.4, 1.26, 0, 1.4, .1, 3.4, dark);
    b.box(8, .06, 0, 1.8, .4, 1.8, mat); for (const z of [-2.8, 2.8]) b.cyl(10.4, .06, z, .32, .8, stripe);
    for (const [x, z] of [[10.75, 9.55], [11.85, 9.55]]) { b.box(x, .06, z, .9, 1.9, .9, red); b.box(x, .9, z - .47, .7, .7, .05, mirror); }
    b.box(12.95, .1, 0, .1, 2.6, 2.2, noren);
    b.lamp(-7, 3.6, 0, 0xffe2b8, 14, 14); b.lamp(8.5, 3.6, 0, 0xffd9a8, 14, 14);
    b.spawn('seek', 9.6, -1.6); b.spawn('seek', 9.6, 1.6); b.spawn('seek', 6.4, 0);
    for (const [x, z] of [[-6, 0], [0, -4], [0, 4], [-2.6, 2], [-2.6, -2], [6, 3], [6, -3], [2, 0]]) b.spawn('hide', x, z);
  },
};
