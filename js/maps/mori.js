import { pattern as P } from '../textures.js';

export default {
  id: 'mori', name: 'きのこの森', note: 'でこぼこの木、岩、落ち葉。まっすぐな線が少ない場所',
  swatch: ['#4d7d46', '#8a5f3e', '#d8574a', '#8fd0d6'], seed: 63,
  size: [28, 24], sky: '#a9d9d2', fog: [22, 60],
  song: { scale: [196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3], beat: .38, type: 'sine' },
  light: { sky: 0xf0fff2, ground: 0x7d8a5c, hemi: 2, sun: 0xfff0c0, power: 2.1, dir: [-.4, 1, -.5] },
  build(b) {
    const moss = P('cobble', ['#567f43', '#6b9950', '#63914b', '#74a256', '#5f8b49'], { size: 2.2, seed: 4 }), hedge = P('cobble', ['#2f5a3a', '#417a48', '#4b8750', '#386e42', '#5a9656'], { size: 1.9, seed: 8 }), leaf = P('cobble', ['#35683c', '#4f8f4a', '#5da054', '#458243'], { size: .9, seed: 5 }), gold = P('cobble', ['#a8692c', '#d99a3a', '#e6b04c', '#cc8433'], { size: .9, seed: 6 }),
      bark = P('stripes', ['#6e4a32', '#7d5639', '#64432d', '#87603f'], { n: 8, size: .8 }), birch = P('stripes', ['#e6dfcf', '#d8d0bd', '#efe9db', '#c9bfa9'], { n: 8, size: .8 }), ring = P('rings', ['#d9b27a', '#b98a55'], { fit: true }), rock = P('cobble', ['#7d8a8a', '#94a09d', '#8b9795', '#a1aba7'], { size: 1.2, seed: 9 }), water = P('water', ['#5fb3c4', '#a5dfe3'], { size: 2 }), plank = P('planks', ['#a87a4c', '#9c6f43', '#b38556'], { size: 1 }), path = P('cobble', ['#a3835a', '#c2a273', '#b8976a', '#cbad80'], { size: 1.8, seed: 12 }),
      cap = P('dots', ['#d8574a', '#fff3dc'], { size: .7 }), cap2 = P('dots', ['#e0a23c', '#fff3dc'], { size: .7 }), cap3 = P('dots', ['#7a68b0', '#e9e0f5'], { size: .7 }), stem = P('flat', ['#f3e6cc']), petals = ['#f2f0e4', '#f0b7c4', '#f4d35e', '#a9b8ea'].map(c => P('flat', [c])), stalk = P('flat', ['#5b8f45']), berry = P('flat', ['#ffffff']);
    b.room(moss, hedge, 4.2, bark, [[-14, -4], [-14, 6], [14, -6.5], [14, 3], [-8, -12], [3, -12], [9.5, -12], [-3, 12], [6, 12]]);
    // 小川と橋、飛び石、小道
    for (const [z, d] of [[-7.6, 8.8], [6.2, 11.6]]) { b.box(1.4, 0, z, 2.4, .035, d, water, { shadow: false }); for (const s of [-1, 1]) for (let i = 0; i < d / .75; i++) b.ball(1.4 + s * (1.28 + b.rand() * .1), -.16, z - d / 2 + .4 + i * .75, .2 + b.rand() * .12, rock); }
    b.box(1.4, .02, -1.4, 3.4, .06, 2.5, plank); for (const s of [-1, 1]) { b.box(1.4, .5, -1.4 + s * 1.2, 3.2, .07, .08, bark); for (let i = 0; i < 4; i++) b.cyl(-.05 + i * .97, 0, -1.4 + s * 1.2, .06, .62, bark); }
    for (let i = 0; i < 3; i++) b.cyl(.75 + i * .65, 0, 6 + (i % 2) * .3, .27, .07, rock); b.box(-6.9, 0, -1.4, 13, .02, 1.8, path, { shadow: false }); b.box(8.4, 0, -1.4, 10.4, .02, 1.8, path, { shadow: false });
    // 木。根もとのこぶと、枝葉のかたまり
    const tree = (x, z, r, h, m, lf) => { b.cyl(x, 0, z, r, h, m, { top: r * .72 }); for (let i = 0; i < 5; i++) { const a = i * 1.256 + x; b.ball(x + Math.cos(a) * r * 1.05, -r * .34, z + Math.sin(a) * r * 1.05, r * .46, m); } for (const [dx, y, dz, q] of [[0, 0, 0, 1.5], [1, -.35, .4, 1.05], [-.9, -.25, .6, 1.1], [.1, -.4, -1, 1]]) b.ball(x + dx, h - .5 + y, z + dz, q, lf); };
    for (const [x, z, r, h, k] of [[-11, -8.6, .5, 3.4, 0], [-6, -9, .4, 3.1, 1], [-10.4, 3.6, .55, 3.5, 0], [-4.4, 4.2, .42, 3.2, 1], [-7.6, 9, .48, 3.3, 0], [5.6, -8.2, .5, 3.4, 0], [10.6, -9, .42, 3.1, 1], [6.4, 4, .52, 3.4, 0], [11.4, 7.6, .46, 3.3, 1], [-3, -5, .38, 3, 0]]) tree(x, z, r, h, k ? birch : bark, k ? gold : leaf);
    // 切り株、たおれた丸太
    for (const [x, z, r, h] of [[-8, -5, .55, .5], [4.6, .9, .45, .4], [-1.6, 8.8, .6, .45], [9, 1.6, .5, .55], [-12.4, .6, .42, .4]]) { b.cyl(x, 0, z, r, h, bark); b.cyl(x, h - .012, z, r * .9, .02, ring); }
    for (const [x, z, r, w, m] of [[-7.4, 1.6, .32, 2.8, bark], [9.4, -4.6, .36, 3.2, birch], [4.8, 8.9, .3, 2.4, bark]]) { b.cyl(x, r - w / 2, z, r, w, m, { rz: Math.PI / 2 }); b.ball(x + w * .2, r * 1.6, z, r * .5, leaf); }
    // 大きなきのこ、小さなきのこ
    const shroom = (x, z, s, c) => { b.cyl(x, 0, z, .13 * s, .55 * s, stem, { top: .1 * s }); b.cyl(x, .5 * s, z, .42 * s, .1 * s, c, { top: .4 * s }); b.cyl(x, .6 * s, z, .4 * s, .2 * s, c, { top: .16 * s }); };
    [[-12.6, -6, 1.8], [-9.4, -10.6, 1.2], [-2, -9.8, 1.5], [-5.4, 1.4, 1], [-12.2, 8.4, 1.9], [-9.8, 6.4, .9], [-1.4, 4.4, 1.2], [4.2, -4.8, 1.5], [7.8, -10.4, 1], [12.6, -3.8, 1.8], [8.6, 5.8, 1.2], [12.2, 10, 1.6], [4, 11, 1.1], [7.4, 9.8, .7]].forEach(([x, z, s], i) => { shroom(x, z, s, [cap, cap2, cap3][i % 3]); shroom(x + .55 * s, z + .4 * s, s * .45, [cap, cap2, cap3][i % 3]); });
    // 岩、しげみ、木の実
    for (const [x, z, r] of [[-13, -1.2, .7], [-12.4, -10.8, .9], [-4, -11.2, .7], [-6.6, 5.9, .6], [-13, 11, 1], [3.6, -10.9, .8], [12.8, -11, .9], [7.6, -2.9, .5], [13, 5.2, .8], [9.4, 11, .7], [-5, 11, .6], [3.6, 5.8, .55]]) { b.ball(x, -r * .45, z, r, rock); b.ball(x + r * .9, -r * .3, z + r * .5, r * .5, rock); b.ball(x + r * .1, r * 1.28, z, r * .3, moss); }
    for (const [x, z, r, m] of [[-8.6, -7.2, .6, leaf], [-1, -7, .5, gold], [-11.6, 5.9, .6, leaf], [-2.4, 1, .5, leaf], [6.8, -5.6, .6, gold], [11.6, .9, .6, leaf], [5.8, 6.4, .5, gold], [10.4, 4, .5, leaf], [-3.4, 7, .6, leaf]]) { b.ball(x, -.12, z, r, m); b.ball(x + r * .9, -.1, z - r * .3, r * .7, m); b.ball(x - r * .5, -.1, z + r * .8, r * .6, m); b.heap(x + r, 0, z + r * .9, .36, .36, .05, ['#d8574a', '#7a4fa0', '#e6b04c'], berry); }
    // 花
    for (let i = 0; i < 46; i++) { const x = (b.rand() - .5) * 26, z = (b.rand() - .5) * 22; if (Math.abs(z + 1.4) < 1.2 || Math.abs(x - 1.4) < 2) continue; const h = .12 + b.rand() * .16; b.cyl(x, 0, z, .012, h, stalk, { seg: 6 }); b.cyl(x, h, z, .03, .035, petals[i % 4], { top: .065, seg: 8 }); }
    b.lamp(-7, 3, 0, 0xfff0b8, 10, 13); b.lamp(8, 3, 1, 0xfff0b8, 10, 13);
    b.spawn('seek', 1.4, -1.4); b.spawn('seek', 3.8, -1.2); b.spawn('seek', -1.2, -1.6);
    for (const [x, z] of [[-9.6, -1.4], [-5, -7], [-8.2, 4.4], [-1.8, 10.4], [8, -7], [11, -1.4], [8.6, 7.8], [3.6, 2.6]]) b.spawn('hide', x, z);
  },
};
