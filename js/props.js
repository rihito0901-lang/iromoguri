// 何度も使う置物。箱や円柱を組み合わせて、面ごとに違う作りにする
const vis = { solid: false }, tiny = { solid: false, pick: false };
export function props(b) {
  // 正面の向き dir を決めて置く。u = 正面から見た横の位置、v = 中心から正面へ向かう位置
  const face = (x, y, z, dir) => { const side = dir === 'n' || dir === 's', f = dir === 's' || dir === 'e' ? 1 : -1; return { at: (u, v) => side ? [x + u, z + v * f] : [x + v * f, z + u], put(u, yy, v, w, h, d, m, o = vis) { const [X, Z] = this.at(u, v); b.box(X, y + yy, Z, side ? w : d, h, side ? d : w, m, o); } }; };
  return {
    face,
    /** 飲み物の自動販売機。c = {body, dark, glass, trim, items:[びんの色...]} */
    vending(x, y, z, w, h, d, dir, c) {
      const F = face(x, y, z, dir), v = d / 2; F.put(0, 0, 0, w, h, d, c.body, { pick: false, look: false });
      F.put(0, .06, -.04, w, h - .06, d - .08, c.body); F.put(0, 0, -.03, w - .06, .06, d - .1, c.dark);
      for (const s of [-1, 1]) F.put(s * (w / 2 - .035), .06, v - .04, .07, h - .06, .08, c.body); F.put(0, h - .2, v - .04, w - .14, .2, .08, c.body); F.put(0, .06, v - .04, w - .14, h * .4 - .06, .08, c.body);
      F.put(0, h - .16, v + .002, w - .2, .1, .012, c.trim); F.put(0, h * .4, v - .078, w - .14, h * .6 - .2, .006, c.glass);
      const rows = 3, H = (h * .6 - .2) / rows, n = Math.floor((w - .2) / .12); for (let r = 0; r < rows; r++) { F.put(0, h * .4 + r * H, v - .045, w - .14, .025, .07, c.trim); for (let i = 0; i < n; i++) { const [X, Z] = F.at((i - (n - 1) / 2) * .12, v - .042); b.cyl(X, y + h * .4 + r * H + .025, Z, .03, H * .5, c.items[(i + r) % c.items.length], { top: .028, seg: 8, ...tiny }); b.cyl(X, y + h * .4 + r * H + .025 + H * .5, Z, .024, H * .16, c.trim, { top: .012, seg: 8, ...tiny }); } }
      F.put(-w * .08, .14, v - .002, w * .5, .16, .012, c.dark); F.put(w * .3, h * .24, v + .002, .1, .16, .014, c.trim); F.put(w * .3, h * .24 + .1, v + .006, .012, .04, .014, c.dark);
    },
    /** 丸いす。下にもぐれる */
    stool(x, y, z, r, h, seat, leg) { b.cyl(x, y + h - .06, z, r, .06, seat, { top: r * .96 }); for (const i of [-1, 1]) for (const k of [-1, 1]) b.box(x + i * r * .58, y, z + k * r * .58, .035, h - .06, .035, leg); for (const s of [-1, 1]) { b.box(x, y + h * .35, z + s * r * .58, r * 1.16, .025, .025, leg, tiny); b.box(x + s * r * .58, y + h * .42, z, .025, .025, r * 1.16, leg, tiny); } },
    /** 木のたる。板を縦に並べ、たがを2本しめて、ふたをのせる */
    barrel(x, y, z, r, h, stave, hoop, lid) { b.cyl(x, y, z, r, h, stave); for (const k of [.14, .74]) b.cyl(x, y + h * k, z, r + .012, h * .07, hoop, vis); b.cyl(x, y + h - .002, z, r * .9, .014, lid, vis); },
    /** 口をしばった麻袋 */
    sack(x, z, r, h, m, rope) { const o = { plain: true }; [[0, .9, 1.02], [.12, 1.02, 1.06], [.3, 1.06, .98], [.5, .98, .74], [.66, .74, .34]].forEach(([k, a, c], i, l) => b.cyl(x, h * k, z, r * a, h * ((l[i + 1]?.[0] ?? .78) - k), m, { ...o, top: r * c })); b.cyl(x, h * .77, z, r * .35, h * .05, rope); b.cyl(x, h * .81, z, r * .28, h * .16, m, { ...o, top: r * .46 }); },
    /** 絵の具のかん */
    can(x, y, z, r, h, color, metal) { b.cyl(x, y, z, r, h, metal); b.cyl(x, y + h * .24, z, r + .004, h * .5, color, vis); b.cyl(x, y + h - .002, z, r * .84, .006, color, vis); },
    /** 四角いふち取り。w×h の枠を正面側に置く */
    frame(x, y, z, w, h, d, t, dir, m, o = vis) { const F = face(x, y, z, dir); for (const s of [-1, 1]) F.put(s * (w - t) / 2, 0, 0, t, h, d, m, o); F.put(0, h - t, 0, w - t * 2, t, d, m, o); F.put(0, 0, 0, w - t * 2, t, d, m, o); },
    /** 花。茎のまわりに花びらを5枚 */
    flower(x, z, h, stalk, petal, heart) { b.cyl(x, 0, z, .011, h, stalk, { seg: 5, pick: false }); const a = x * 9; for (let i = 0; i < 5; i++) b.cyl(x + Math.sin(a + i * 1.257) * .034, h - .006, z + Math.cos(a + i * 1.257) * .034, .024, .012, petal, { seg: 6, ...tiny }); b.cyl(x, h - .002, z, .02, .022, heart, { top: .012, seg: 6, ...tiny }); },
    /** 草のかたまり */
    tuft(x, z, s, m) { for (let i = 0; i < 5; i++) { const a = i * 1.257 + x * 7; b.cyl(x + Math.sin(a) * .05 * s, -.01, z + Math.cos(a) * .05 * s, .02 * s, (.12 + (i % 3) * .05) * s, m, { top: .002, seg: 4, ...tiny }); } },
  };
}
