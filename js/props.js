// 何度も使う置物。箱や円柱を組み合わせて、面ごとに違う作りにする
const vis = { solid: false }, tiny = { solid: false, pick: false };
export function props(b) {
  // 正面の向き dir を決めて置く。u = 正面から見た横の位置、v = 中心から正面へ向かう位置
  const face = (x, y, z, dir) => { const side = dir === 'n' || dir === 's', f = dir === 's' || dir === 'e' ? 1 : -1; return { at: (u, v) => side ? [x + u, z + v * f] : [x + v * f, z + u], put(u, yy, v, w, h, d, m, o = vis) { const [X, Z] = this.at(u, v); b.box(X, y + yy, Z, side ? w : d, h, side ? d : w, m, o); } }; };
  return {
    face,
    /** 飲み物の自動販売機。c = {body, dark, glass, trim, items:[びんの色...]} */
    vending(x, y, z, w, h, d, dir, c) { // 棚は人が立てる高さと奥行き。びんは人と同じくらいの大きさで、1段に1つずつ空きがある
      const F = face(x, y, z, dir), v = d / 2, R = .26, rows = 2, H = .47, B = h - .2 - rows * H, m = v - R / 2; F.put(0, 0, -.03, w - .06, .06, d - .1, c.dark); F.put(0, .06, -R / 2, w, h - .06, d - R, c.body);
      for (const s of [-1, 1]) F.put(s * (w / 2 - .035), .06, m, .07, h - .06, R, c.body); F.put(0, h - .2, m, w - .14, .2, R, c.body); F.put(0, .06, m, w - .14, B - .06, R, c.body);
      F.put(0, h - .16, v + .002, w - .2, .1, .012, c.trim); F.put(0, B, v - R + .003, w - .14, rows * H, .006, c.glass);
      const n = 4, q = (w - .16) / n; for (let r = 0; r < rows; r++) { const Y = B + r * H; F.put(0, Y, m + .005, w - .14, .03, R, c.trim); for (let i = 0; i < n; i++) { if (i === (r ? 1 : 2)) continue; const [X, Z] = F.at((i - (n - 1) / 2) * q, m - .02), o = { seg: 14, open: true }, k = c.items[(i + r) % c.items.length]; b.cyl(X, y + Y + .03, Z, .062, .22, k, o); b.cyl(X, y + Y + .25, Z, .062, .06, k, { ...o, top: .03, plain: true }); b.cyl(X, y + Y + .31, Z, .034, .045, c.trim, { ...o, plain: true }); b.cyl(X, y + Y + .09, Z, .0635, .09, c.trim, { ...vis, seg: 14, plain: true }); } }
      F.put(-w * .08, .14, v - .002, w * .5, .16, .012, c.dark); F.put(w * .3, B - .22, v + .002, .1, .16, .014, c.trim); F.put(w * .3, B - .12, v + .006, .012, .04, .014, c.dark);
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
