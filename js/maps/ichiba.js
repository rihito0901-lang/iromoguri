import { pattern as P } from '../textures.js';

export default {
  id: 'ichiba', name: 'まよなか市場', note: '果物の山、木箱、しましま屋根。物かげの多い夜の市場',
  swatch: ['#3a3f78', '#f05d5e', '#ffd166', '#58b09c'], seed: 77,
  size: [28, 22], sky: '#2c2f63', fog: [32, 75],
  light: { sky: 0xcfd2ff, ground: 0x8a6f8c, hemi: 2.2, sun: 0xffe7c4, power: 1.3, dir: [.45, 1, -.3] },
  build(b) {
    const cobble = P('cobble', ['#5b5674', '#8a84a3', '#7c7698', '#978fae'], { size: 2 }), brick = P('bricks', ['#c9a79a', '#b5574c', '#a44d47', '#c2665a'], { size: 1.6 }), plaster = P('flat', ['#e5cfa9']),
      crate = P('crate', ['#a86f3d', '#d9a463', '#bd8148'], { size: 1 }), green = P('crate', ['#3d8171', '#58b09c', '#469583'], { size: 1 }), carton = P('carton', ['#c99b68', '#e2c08d', '#a2764a'], { size: 1 }), pole = P('planks', ['#6b4636', '#7a5240'], { size: 1 }),
      tarp = P('flat', ['#3478c9']), red = P('flat', ['#f05d5e']), yellow = P('flat', ['#ffd166']), plain = P('flat', ['#ffffff']), barrel = P('stripes', ['#8b5a3a', '#99653f', '#7f5135'], { n: 9, size: .8 }), steel = P('stripes', ['#9fb0bd', '#b4c3ce'], { h: 1, n: 8, size: 1 }), glow = P('flat', ['#ff9d4d'], { glow: .5 }), dots = P('dots', ['#f05d5e', '#fff4d6'], { size: .8 }), sack = P('flat', ['#d8c19a']), truck = P('flat', ['#58b09c']), black = P('flat', ['#35324d']);
    const awn = [['#f05d5e', '#fff4d6'], ['#3478c9', '#fff4d6'], ['#58b09c', '#ffe9a8'], ['#ffb23e', '#fff4d6']].map(c => P('stripes', c, { n: 6, size: 1.8 }));
    const fruit = [['#ff8c2b', '#ff9f3f'], ['#d93a3f', '#e8524a', '#c22f3a'], ['#8fc447', '#a6d65b'], ['#ffd94a', '#ffe474'], ['#7b4aa0', '#8c5ab3']];
    b.room(cobble, brick, 4.4, pole, [[-10.9, -11], [-10.9, 11], [-3.6, -11], [-3.6, 11], [4.4, -11], [4.4, 11], [11.4, -11], [11.4, 11], [-14, -5], [-14, 5.4], [14, -7.6], [14, 7]]);
    // 屋台。ry 相当の向きは dir で指定(1 = 南向き, -1 = 北向き)
    const stall = (x, z, dirZ, k) => {
      const cl = k % 2 ? green : crate; b.box(x, 0, z, 3.8, .85, 1.1, cl);
      for (let i = 0; i < 3; i++) { b.box(x - 1.25 + i * 1.25, .85, z, 1.15, .14, 1, pole); b.heap(x - 1.25 + i * 1.25, .95, z, 1.08, .92, .13, fruit[(k + i) % 5], plain, 2); }
      for (const s of [-1, 1]) b.box(x + s * 1.95, 0, z - dirZ * .9, .14, 2.6, .14, pole);
      b.box(x, 0, z - dirZ * 1.05, 3.8, 2.2, .12, awn[k % 4]); b.box(x, 2.5, z, 4.3, .1, 2.5, awn[k % 4], { solid: false, rx: dirZ * .16 });
      b.ball(x + 1.5, 2, z + dirZ * .7, .2, glow);
    };
    stall(-8.6, -7.6, 1, 0); stall(-2.6, -7.6, 1, 1); stall(3.6, -7.6, 1, 2); stall(-8.6, 7.6, -1, 3); stall(-2.6, 7.6, -1, 4); stall(3.6, 7.6, -1, 5);
    // 中央の島: 背中合わせの屋台とやぐら
    stall(-6.6, -1, -1, 6); stall(-6.6, 1.2, 1, 7);
    b.box(1, 0, 0, 3, .5, 3, dots); b.box(1, .5, 0, 2, .5, 2, dots); b.cyl(1, 1, 0, .5, 1.6, red); b.ball(1, 2.6, 0, .6, glow);
    // 木箱と段ボールの山
    for (const [x, z, h, m] of [[-13, -9.6, 3, crate], [-12, -9.8, 1, green], [-13.1, -8.4, 2, crate], [-13.2, 9.8, 3, green], [-12.1, 9.9, 2, crate], [6.8, -10, 2, crate], [7.9, -10.1, 1, green], [.4, -10.2, 1, crate], [-5.6, 10.1, 2, green], [.4, 10.2, 2, crate], [5.2, 2.8, 2, green], [5.2, 3.9, 1, crate], [5, -3.2, 1, crate]]) for (let i = 0; i < h; i++) b.box(x, i, z, 1, 1, 1, m);
    for (const [x, y, z] of [[-13.4, 0, -2.6], [-13.4, 1, -2.6], [-13.4, 0, -1.6], [-13.4, 0, 3], [13.4, 0, 4.5], [13.4, 1, 4.5], [13.4, 0, 5.5], [12.4, 0, 4.5]]) b.box(x, y, z, 1, 1, 1, carton);
    for (const [x, z] of [[-10.9, 0], [-10.9, 1], [6.9, 6.2], [6.9, 5.2], [13.4, -9.8], [12.5, -10.3], [-.9, -3.6], [2.9, 4]]) { b.cyl(x, 0, z, .42, 1.05, barrel); b.cyl(x, .3, z, .44, .08, black, { solid: false }); }
    // 荷台つきの車、青いシート、麻袋
    b.box(10.4, .45, -3, 2.2, .3, 5, black); b.box(10.4, .75, -4.7, 2.2, 1.6, 1.5, truck); b.box(10.4, 1.5, -3.93, 1.8, .6, .04, P('flat', ['#bfe3ea']), { solid: false });
    b.box(10.4, .75, -2.2, 2.2, .7, 3.4, steel); for (const s of [-1, 1]) for (const z of [-4.6, -1.4]) b.cyl(10.4 + s * 1.05, .02, z, .42, .3, black, { rz: Math.PI / 2, solid: false }).position.y = .42;
    b.box(10.6, 0, 1.6, 3, 1.1, 1.6, tarp); b.box(10.2, 0, 8.8, 3.4, 1.3, 2, tarp); b.box(10.2, 1.3, 9.2, 2, .7, 1.2, tarp);
    for (const [x, z] of [[8.2, 9.8], [7.6, 9.9], [12.8, 8.6], [13.1, -6.6], [13.2, -5.7]]) b.cyl(x, 0, z, .42, .62, sack, { top: .3 });
    // シャッターと漆喰の壁
    b.box(13.94, 0, 1, .1, 3, 4, steel, { solid: false }); b.box(-13.94, 0, .4, .1, 3, 4, steel, { solid: false }); for (const x of [-6, 1, 9]) for (const s of [-1, 1]) b.box(x, 0, s * 10.95, 2.2, 3.2, .1, plaster, { solid: false });
    b.box(9.2, 0, -10.7, .14, 1.4, .5, yellow); b.box(7, 0, -.4, .9, 1.7, .9, red); b.box(7, .9, .06, .7, .6, .04, plaster, { solid: false });
    b.lamp(-6, 3.4, 0, 0xffb06a, 22, 14); b.lamp(1, 3.8, 0, 0xffa45e, 22, 14); b.lamp(9, 3.6, 3, 0xffc27a, 18, 14);
    b.spawn('seek', 7.8, 2.4); b.spawn('seek', 8, 4); b.spawn('seek', 7.6, -2);
    for (const [x, z] of [[-10, -4], [-3, -4.4], [3, -4.2], [-10, 4.6], [-3, 4.6], [3.4, 5.4], [-2.4, 0], [9, 5.6]]) b.spawn('hide', x, z);
  },
};
