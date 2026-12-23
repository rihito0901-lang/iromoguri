import { pattern as P } from '../textures.js';

export default {
  id: 'gakko', name: 'ほうかごの学校', note: '机の下、本棚、用具置き場。色と形がそろった物が多い',
  swatch: ['#4f8f6b', '#f2cf73', '#e9eef0', '#d9654f'], seed: 41,
  size: [28, 20], sky: '#ffd9a0', fog: [32, 75],
  song: { scale: [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3], beat: .24, type: 'square' },
  light: { sky: 0xfff6e6, ground: 0xbfa58c, hemi: 2.1, sun: 0xffdca8, power: 1.6, dir: [.6, 1, .25] },
  build(b) {
    const hall = P('tiles', ['#a9b4a6', '#dfe5d8', '#d3dccd', '#e6eadf'], { size: 2 }), wall = P('planks', ['#f4ead2', '#efe3c8'], { size: 4, n: 2 }), low = P('planks', ['#8fb59b', '#86ad93'], { size: 1.2, n: 3 }), wood = P('planks', ['#d9a566', '#cf9a5b', '#e0ae71'], { size: 1.4 }), trim = P('planks', ['#8a5a3b', '#93623f'], { size: 1, n: 3 }),
      top = P('planks', ['#e3b77c', '#dcae71'], { size: .8, n: 3 }), leg = P('flat', ['#6f8794']), seat = P('flat', ['#d9654f']), seat2 = P('flat', ['#4a86b8']), green = P('flat', ['#2f6650']), cream = P('flat', ['#fff4d8']), pane = P('tiles', ['#fffaf0', '#9fd4e6', '#8ccbe0', '#b3deeb'], { size: 1.4, n: 2 }), curtain = P('stripes', ['#f2cf73', '#e8c163'], { n: 8, size: .8 }),
      books = [5, 6, 7].map(seed => P('books', ['#4a2f26', '#c8503f', '#3f7f8f', '#e6b84e', '#5c8a57', '#7a5a94', '#e9dcc0'], { seed, size: .9 })), shelf = P('planks', ['#a8693f', '#9e6139'], { size: 1 }), cubby = { body: P('planks', ['#a87848', '#a07143'], { size: 1.6, n: 3 }), core: P('flat', ['#5b3d28']), doors: ['#c4935c', '#bb8952', '#cb9c66'].map(c => P('flat', [c])), knob: P('flat', ['#5b3d28']), plate: P('flat', ['#f3e6c8']), size: .46 }, rug = P('check', ['#d9654f', '#fff4d8'], { size: 1.2 }), mat = P('flat', ['#5c86c2']), matEdge = P('flat', ['#f4f0e4']), vault = P('planks', ['#f0d9ae', '#e9cf9f'], { size: 1, n: 4 }), cone = P('flat', ['#f2803a']), white = P('flat', ['#f7f5ec']), paint = ['#d9483b', '#f2c53d', '#3f8f6f', '#3d6fb5', '#8a5aa8'].map(c => P('flat', [c])), dots = P('dots', ['#fff4d8', '#4a86b8'], { size: .8 }), net = P('tiles', ['#6d7f86', '#dfe5d8'], { size: .8, n: 8 });
    b.room(hall, wall, 4, trim, [[-14, 5.9], [-14, -5.9], [14, 5.9], [14, -5.9], [-7, 10], [7, 10], [-7, -10], [7, -10]]);
    // 部屋の床と、ろうかとの仕切り(すき間が出入口)
    for (const [x, z, m] of [[-7, 6.05, wood], [-7, -6.05, rug], [7, -6.05, wood]]) b.box(x, 0, z, 14, .03, 7.9, m, { shadow: false });
    for (const s of [-1, 1]) for (const [x, w] of [[-12.6, 2.8], [-7, 5], [-1.35, 2.9], [1.5, 2.8], [7, 5], [12.6, 2.8]]) { b.box(x, 0, s * 2.1, w, 1.1, .2, low); b.box(x, 1.1, s * 2.1, w, .08, .3, trim); b.box(x, 1.18, s * 2.1, w, 1.7, .16, pane); b.box(x, 2.88, s * 2.1, w, .3, .24, trim); }
    for (const s of [-1, 1]) { b.box(.1, 0, s * 6.05, .24, 3.2, 7.9, wall); b.box(.1, 0, s * 2.1, .36, 3.24, .36, trim); b.box(.1, 0, s * 9.9, .36, 3.24, .2, trim); }
    // 教室(北西): 黒板、教卓、机といす
    b.box(-13.92, .9, 6.1, .16, 1.5, 4.6, green); b.box(-13.88, .8, 6.1, .24, .1, 4.8, trim); b.box(-13.89, 2.4, 6.1, .22, .08, 4.8, trim); b.box(-13.76, .9, 5, .05, .05, .16, white);
    b.box(-12.2, .03, 6.1, .8, 1, 1.5, wood); b.box(-12.2, 1.03, 6.1, .95, .05, 1.65, trim);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) {
      const x = -9.9 + i * 2.3, z = 3.7 + k * 2.3, c = (i + k) % 2 ? seat : seat2; b.table(x, z, .7, 1, .72, top, leg, .03); b.box(x + .02, .5, z, .56, .04, .86, leg);
      b.box(x + .72, .43, z, .42, .05, .46, c); b.box(x + .91, .48, z, .05, .42, .46, c); for (const p of [-1, 1]) for (const q of [-1, 1]) b.box(x + .72 + p * .18, .03, z + q * .19, .04, .4, .04, leg);
    }
    for (const x of [-11, -7.9, -3.2]) { b.box(x, 1, 9.95, 2.2, 1.9, .1, pane); for (const s of [-1, 1]) b.box(x + s * 1.3, .5, 9.89, .5, 2.6, .22, curtain); }
    for (let i = 0; i < 3; i++) b.locker(-.37, .03, 4.4 + i * 1.6, 1.4, 1.2, .7, 'w', cubby);
    // 図工室(北東): 大きな机、絵の具のかん、イーゼル
    for (const [x, z] of [[4, 4.6], [4, 7.7], [8.4, 4.6], [8.4, 7.7]]) { b.table(x, z, 2.6, 1.1, .8, top, trim); for (let i = 0; i < 4; i++) b.cyl(x - .95 + i * .33, .8, z - .25 + (i % 2) * .4, .09, .17, paint[(i + Math.round(x)) % 5]); b.box(x + .7, .8, z, .6, .02, .44, white); for (const s of [-1, 1]) for (const k of [-1, 1]) b.cyl(x + k * .7, 0, z + s * .95, .17, .45, k > 0 ? seat2 : cream); }
    for (let i = 0; i < 4; i++) { const x = 11 + (i % 2) * 1.5, z = 3.7 + Math.floor(i / 2) * 3.4; b.box(x, .6, z + .022, .95, 1.1, .05, [dots, paint[1], paint[2], rug][i]); for (const s of [-1, 1]) b.box(x + s * .36, 0, z + .06, .05, 1.8, .05, trim); b.box(x, .54, z, 1, .05, .16, trim); }
    for (let i = 0; i < 5; i++) b.cyl(1 + i * .5, 0, 9.55, .2, .36 + (i % 3) * .14, paint[i]); b.locker(8, 0, 9.725, 5, .9, .55, 'n', cubby); for (let i = 0; i < 6; i++) b.cyl(6 + i * .75, .9, 9.7, .11, .25, paint[(i * 2) % 5]);
    // 図書室(南西): 本棚の通路と、読書机
    const rack = (x, z, w, k) => { for (let i = 0; i < 4; i++) { b.box(x, .06 + i * .5, z, w, .42, .42, books[(i + k) % 3]); b.box(x, .48 + i * .5, z, w + .08, .08, .5, shelf); } b.box(x, 0, z, w + .08, .06, .5, shelf); for (const s of [-1, 1]) b.box(x + s * (w / 2 + .06), 0, z, .08, 2.12, .52, shelf); };
    rack(-11.6, -9.74, 3.6, 0); rack(-3.4, -9.74, 4.5, 1); rack(-11.6, -6.6, 2.7, 2); rack(-11.6, -4.2, 2.7, 0); rack(-7.6, -6.6, 2.7, 1); rack(-7.6, -4.2, 2.7, 2);
    b.table(-3, -5.4, 2.4, 1.3, .7, wood, trim, .03); b.box(-3.6, .73, -5.3, .3, .05, .22, paint[0]); b.box(-3.58, .78, -5.31, .28, .05, .21, paint[3]); b.box(-2.3, .73, -5.6, .24, .06, .3, paint[2]); for (const x of [-3.7, -2.3]) for (const s of [-1, 1]) b.cyl(x, .03, -5.4 + s * 1.05, .22, .4, seat);
    b.cyl(-1, .03, -3.2, .3, .5, shelf, { top: .12 }); b.ball(-1, .5, -3.2, .34, P('cobble', ['#3f86b8', '#5a9e6a', '#4a92c4', '#4488bb'], { size: 1.1 }));
    // 用具置き場(南東): マット、とび箱、玉かご、三角の目印
    for (let i = 0; i < 5; i++) { b.box(3, .03 + i * .17, -8.7, 2.8, .12, 1.7, mat); b.box(3, .15 + i * .17, -8.7, 2.76, .05, 1.66, matEdge); }
    for (const [x, z, n] of [[7, -8.6, 4], [7, -4.4, 2]]) { for (let i = 0; i < n; i++) b.box(x, .03 + i * .27, z, 1.5 - i * .1, .27, .9 - i * .08, vault); b.box(x, .03 + n * .27, z, 1.5 - n * .1, .14, .9 - n * .08, cream); }
    for (let i = 0; i < 6; i++) b.cyl(9.4 + i * .55, .03, -9.4 + (i % 2) * .35, .17, .48, cone, { top: .03 });
    b.box(12.6, .03, -4.3, 1.5, .8, 1.5, net); b.heap(12.6, .8, -4.3, 1.4, 1.4, .17, ['#d9654f', '#f7f5ec', '#4a86b8', '#f2cf73'], white, 2); for (const [x, z, m] of [[10.5, -5.4, 1], [4.4, -5, 0], [1.4, -5.8, 3]]) b.ball(x, .03, z, .2, paint[m]);
    for (let i = 0; i < 3; i++) b.locker(13.55, .03, -9.4 + i * 1.4, 1.2, 1.7, .9, 'w', cubby);
    // ろうか: くつ箱、かさ立て、消火用の赤い箱
    for (const x of [-9, -5.2, 5.2, 9]) b.locker(x, 0, x < 0 ? 1.75 : -1.75, 2.4, 1.05, .5, x < 0 ? 'n' : 's', cubby); for (const x of [-13.7, 13.7]) { b.locker(x, 0, 0, 1.6, .9, .6, x < 0 ? 'e' : 'w', cubby); b.box(x, .9, 0, .7, .05, 1.7, trim); } b.box(-1.6, 0, 1.85, .5, .8, .3, paint[0]); b.box(2.2, 0, -1.75, .7, .45, .4, leg);
    b.lamp(-7, 3.3, 6, 0xffe6b8, 12, 14); b.lamp(7, 3.3, 6, 0xffe6b8, 12, 14); b.lamp(-7, 3.3, -6, 0xffd9a0, 14, 14); b.lamp(7, 3.3, -6, 0xffe6b8, 12, 14);
    b.spawn('seek', 0, .4); b.spawn('seek', 1.4, -.2); b.spawn('seek', -1.4, .2);
    for (const [x, z] of [[-11.2, 7.8], [-5, 5], [6.2, 6.2], [10, 6], [-9.6, -5.4], [-4.8, -7.6], [5, -6.5], [10.4, -7.4]]) b.spawn('hide', x, z);
  },
};
