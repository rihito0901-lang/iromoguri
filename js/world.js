// マップデータから3D空間、当たり判定、CPU用の通り道を作る
import * as THREE from '../vendor/three.module.min.js';
import { rng } from './textures.js';
import { props } from './props.js';
import { clutter } from './clutter.js';
import { TALL, STEP, N, flat } from './body.js';
import { shore } from './water.js';
import { reliefBox, reliefCyl, waves, lathe, drips } from './relief.js';

const CELL = .5, STEEP = .6, SMALL = .2; // SMALL = これより細い当たりは、小さな人のもの。STEEP = 立てる斜面の限界(面の向きの縦の成分。約53度)
export class World {
  /** luck = 毎回変わる数。開いているロッカーの場所を決める(全員の端末で同じ値) */
  constructor(def, luck = 0) {
    this.def = def; this.lockers = []; this.pools = []; this.group = new THREE.Group(); this.colliders = []; this.pick = []; this.shown = []; this.ray = new THREE.Raycaster();
    this.spawn = { hide: [], seek: [] }; this.animated = [];
    [this.W, this.D] = def.size; this.sky = new THREE.Color(def.sky);
    const h = new THREE.HemisphereLight(def.light.sky, def.light.ground, def.light.hemi); this.group.add(h);
    const s = this.sun = new THREE.DirectionalLight(def.light.sun, def.light.power); s.position.set(...def.light.dir).multiplyScalar(20);
    s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -.0005; s.shadow.normalBias = .012;
    const r = Math.max(this.W, this.D) * .62; Object.assign(s.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 60 });
    this.group.add(s, s.target);
    const b = this.builder(); def.build(b); this.lockers.forEach((l, i) => this.buildLocker(b, ...l, i === luck % this.lockers.length ? luck : -1));
    for (const m of this.pick) { m.updateMatrix(); m.matrixAutoUpdate = false; }
    // 素材と場所(8m四方)ごとに1つにまとめる。画面の外の区画は描かれない
    const by = new Map(); if (def.outline) this.drawEdges(def.outline); for (const { look, m, pat, cast } of this.looks) {
      look.applyMatrix4(m.matrix); const A = look.attributes, P = A.position.array, N = A.normal.array, T = A.uv.array;
      for (let i = 0, t = 0; i < P.length; i += 9, t += 6) { const k = `${pat.three.uuid}${cast}${Math.floor((P[i] + P[i + 3] + P[i + 6]) / 24)},${Math.floor((P[i + 2] + P[i + 5] + P[i + 8]) / 24)}`; let g = by.get(k); if (!g) by.set(k, g = { mat: pat.three, cast, p: [], n: [], t: [] }); for (let a = 0; a < 9; a++) { g.p.push(P[i + a]); g.n.push(N[i + a]); } for (let a = 0; a < 6; a++) g.t.push(T[t + a]); }
    }
    for (const { mat, cast, p, n, t } of by.values()) { const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', p, 3], ['normal', n, 3], ['uv', t, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); const m = new THREE.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; g.computeBoundingBox(); this.group.add(m); this.shown.push(m); } this.looks = null;
    this.group.updateMatrixWorld(true); this.makeNav();
  }
  /** 線で描いたような見た目にする: 物の角にそって、細い線の形を足す。暗い模様(dark)の物には白い線 */
  drawEdges([ink, chalk]) {
    const add = [], a = new THREE.Vector3(), b = a.clone(), d = a.clone(), u = a.clone(), v = a.clone(), box = new THREE.Box3(), still = { matrix: new THREE.Matrix4() };
    for (const { edge, m, pat } of this.looks) {
      if (!edge) continue; const s = box.setFromBufferAttribute(edge.attributes.position).getSize(d), t = Math.max(.0035, Math.min(.011, Math.min(s.x, s.y, s.z) * .05)), E = new THREE.EdgesGeometry(edge, 35).attributes.position, P = [], N = [];
      for (let i = 0; i < E.count; i += 2) {
        a.fromBufferAttribute(E, i).applyMatrix4(m.matrix); b.fromBufferAttribute(E, i + 1).applyMatrix4(m.matrix); d.subVectors(b, a); const l = d.length(); if (l < .004) continue; d.divideScalar(l); a.addScaledVector(d, -t); b.addScaledVector(d, t);
        u.set(Math.abs(d.y) > .9 ? 1 : 0, Math.abs(d.y) > .9 ? 0 : 1, 0).cross(d).normalize(); v.crossVectors(d, u); const c = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([p, q]) => [p * u.x + q * v.x, p * u.y + q * v.y, p * u.z + q * v.z]), at = (o, k) => [o.x + c[k][0] * t, o.y + c[k][1] * t, o.z + c[k][2] * t];
        for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; for (const p of [at(a, k), at(a, n), at(b, n), at(a, k), at(b, n), at(b, k)]) { P.push(...p); N.push(0, 1, 0); } }
      }
      const g = new THREE.BufferGeometry(); for (const [k, L, n] of [['position', P, 3], ['normal', N, 3], ['uv', new Float32Array(P.length / 3 * 2), 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(L, n)); add.push({ look: g, m: still, pat: pat.dark ? chalk : ink, cast: false });
    }
    this.looks.push(...add);
  }
  dispose() { this.group.traverse(o => o.geometry?.dispose()); this.sun.shadow.map?.dispose(); }

  // ---- マップ作者が使う道具。y は「底」の高さ、x/z は中心 ----
  builder() {
    // geo は当たりや色読み用の簡単な形、look は画面に出す凹凸のある形
    this.looks = [];
    const put = (geo, look, pat, x, y, z, o = {}) => {
      if (o.tint !== undefined) for (const g of [geo, look]) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, o.tint, .5); } // 色見本の1色だけを使う
      const m = new THREE.Mesh(geo, pat.three); m.position.set(x, y, z); m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
      if (pat.kind === 'water' && look.type !== 'PlaneGeometry' && !look.userData.bank) { const u = look.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 9, 0); } // 岸のない水
      m.updateMatrix(); m.visible = false; if (o.pick !== false) { this.group.add(m); this.pick.push(m); } if (o.look !== false) this.looks.push({ look, m, pat, cast: o.shadow !== false, edge: this.def.outline && !o.faces && pat.kind !== 'water' ? geo : null }); return m;
    };
    const solid = (x, y, z, w, h, d) => this.colliders.push({ x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2 });
    // 丸い物の当たり。rad(y) = その高さでの半径
    const round = (x, z, y0, y1, R, rad, ball) => this.colliders.push({ x0: x - R, x1: x + R, y0, y1, z0: z - R, z1: z + R, cx: x, cz: z, R, rad, ball });
    const b = {
      rand: rng(this.def.seed || 1), solid,
      box: (x, y, z, w, h, d, pat, o = {}) => {
        if (o.solid === false && o.pick !== false && !o.faces && Math.min(w, h, d) > .024) o = { ...o, solid: true }; // 体が中に隠れてしまう厚みの飾りには、当たりをつける
        const g = new THREE.BoxGeometry(w, h, d);
        const whole = (v, axis) => pat.fitted(v, axis) / pat.size; if (pat.kind === 'water') this.pools.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y: y + h - .012 });
        if (!pat.fit) { const uv = g.attributes.uv, dim = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const [a, c] = dim[i >> 2]; uv.setXY(i, uv.getX(i) * whole(a, 0), uv.getY(i) * (pat.row ? 1 : whole(c, 1))); } }
        if (pat.kind === 'water') { const uv = g.attributes.uv, P = g.attributes.position; for (let i = 8; i < 12; i++) uv.setXY(i, (P.getX(i) + x) / pat.size, -(P.getZ(i) + z) / pat.size); } // 見た目と同じ所の色を読む
        if (o.solid !== false) {
          if (!o.rx) solid(x, y, z, w, h, d);
          else { const n = 12, s = Math.sin(o.rx), c = Math.cos(o.rx); for (let i = 0; i < n; i++) { const k = ((i + .5) / n - .5) * d; solid(x, y + h / 2 - k * s - h / 2, z + k * c, w, h, d / n * c + .01); } } // 傾いた板は細い段に分ける
        }
        const M = put(g, pat.kind === 'water' ? waves(w, h, d, x, z, o.open) : reliefBox(w, h, d, pat, o.faces), pat, x, y + h / 2, z, o);
        if (pat.foam) M.userData.pool = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, open: o.open || '', light: pat.foam }; return M;
      },
      cyl: (x, y, z, r, h, pat, o = {}) => {
        const g = new THREE.CylinderGeometry(o.top ?? r, r, h, o.seg || (r > .6 && !o.rz ? 40 : 20)), uv = g.attributes.uv;
        if (!pat.fit) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(2 * Math.PI * r / pat.size)), uv.getY(i) * (pat.row ? 1 : pat.fitted(h, 1) / pat.size));
        if (o.solid !== false) { const T = o.top ?? r; if (o.rz) for (let i = 0; i < 10; i++) { const u = (i - 4.5) / 5 * r, c = Math.sqrt(r * r - (Math.max(0, Math.abs(u) - r / 10)) ** 2); solid(x, y + h / 2 - c, z + u, h, c * 2, r / 5); } // 横だおしの円柱は、丸みに沿って10枚に分ける
          else round(x, z, y, y + h, Math.max(r, T), Y => r + (T - r) * Math.max(0, Math.min(1, (Y - y) / h))); if (o.open) this.colliders.at(-1).open = true; }
        return put(g, reliefCyl(o.top ?? r, r, h, o.seg || (r > .6 && !o.rz ? 56 : 28), pat, o.plain, r > .02 && (!!o.rz || y > .02)), pat, x, y + h / 2, z, o);
      },
      ball: (x, y, z, r, pat, o = {}) => { if (o.solid !== false) round(x, z, y, y + r * 2, r, Y => Math.sqrt(Math.max(0, r * r - (Y - y - r) ** 2)), true); if (o.wet) this.colliders.at(-1).wet = true; const g = new THREE.SphereGeometry(r, r < .05 ? 8 : r < .1 ? 14 : 16, r < .05 ? 6 : r < .1 ? 10 : pat.kind === 'rock' ? 9 : 12); if (!pat.fit) { const uv = g.attributes.uv, k = Math.max(1, Math.round(2 * Math.PI * r / pat.size)); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k, uv.getY(i) * Math.max(1, Math.round(k / 2))); }
        let look = g.toNonIndexed(); if (pat.kind === 'leaf' || pat.kind === 'rock') { const rock = pat.kind === 'rock', q = x * 3.7 + z * 5.3; // 葉や岩: 1つずつ違うでこぼこの形にする
          const p = look.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), A = X / r, C = Y / r, D = Z / r, n = rock ? Math.sin(A * 3.1 + C * 2.3 + q) * .6 + Math.sin(D * 3.7 - C * 1.9 + q * 2) * .4 : Math.sin(A * 7 + C * 5 + q) * Math.sin(D * 8 - C * 4 + q) , s = 1 - (rock ? .055 : .045) * (1 + n); p.setXYZ(i, X * s, Y * s, Z * s); } look.computeVertexNormals(); }
        return put(g, look, pat, x, y + r, z, o); },
      /** ろくろで回したような丸い形(いちご、しぼったクリーム、プリンなど)。prof = [[半径, 高さ], ...] を下から上へ */
      lathe: (x, y, z, prof, pat, o = {}) => {
        const look = lathe(prof, pat, { ...o, ox: x, oz: z }); if (o.solid !== false) for (let i = 0; i < prof.length - 1; i++) { const [r0, a] = prof[i], [r1, c] = prof[i + 1]; if (c - a < .004) continue; round(x, z, y + a, y + c, Math.max(r0, r1), Y => r0 + (r1 - r0) * Math.max(0, Math.min(1, (Y - y - a) / (c - a)))); if (o.wet) this.colliders.at(-1).wet = true; }
        return put(look, look.clone(), pat, x, y, z, o);
      },
      /** 曲がった管(杖の形のあめ)。pts = 通る点 [[x, y, z], ...]。当たりは別につける */
      tube: (pts, r, pat, o = {}) => {
        const C = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), L = C.getLength(), g = new THREE.TubeGeometry(C, Math.ceil(L / .06), r, 14), u = g.attributes.uv, k = Math.max(1, Math.round(2 * Math.PI * r / pat.size)); for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) * k, u.getX(i) * L / pat.size);
        const q = g.toNonIndexed(); return put(q, q.clone(), pat, 0, 0, 0, o);
      },
      /** 物の上のふちからたれるクリーム。line = [[x, z], ...] を、外側が進む向きの右になるように並べる。丸い物は { x, z, r } */
      drip: (line, y, drop, pat, thick = .04) => {
        this.drops = (this.drops || 0) + 1; const go = (at, L) => { const g = drips(at, L, y, drop, thick, pat, this.drops); put(g, g.clone(), pat, 0, 0, 0, { shadow: false }); };
        if (line.r) go(u => { const a = -u / line.r; return [line.x + Math.sin(-a) * line.r, line.z + Math.cos(-a) * line.r, Math.sin(-a), Math.cos(-a)]; }, line.r * 2 * Math.PI);
        else for (let i = 0; i < line.length - 1; i++) { const [[a, b], [c, d]] = [line[i], line[i + 1]], L = Math.hypot(c - a, d - b), p = (c - a) / L, q = (d - b) / L; go(u => [a + p * u, b + q * u, -q, p], L); }
      },
      /** ばらばらの平たい石やクッキーを並べた道。端で1枚が途中から切れない。shape(x, z, 半径) で1枚を置く */
      path: (x, z, w, d, r, shape) => { const cols = Math.max(1, Math.round(w / (r * 2.02))), rows = Math.max(1, Math.round(d / (r * 1.92))), long = w > d; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const off = long ? [0, (i % 2 - .5) * d / rows * .5] : [(j % 2 - .5) * w / cols * .5, 0]; shape(x + ((i + .5) / cols - .5) * w + off[0] + (b.rand() - .5) * r * .25, z + ((j + .5) / rows - .5) * d + off[1] + (b.rand() - .5) * r * .25, r * (.82 + b.rand() * .2)); } },
      // 浮き輪の形。y は底の高さ。stand = 'x' か 'z' で、その向きを正面にして立てる。穴の中には入れる
      ring: (x, y, z, R, r, pat, stand, o = {}) => {
        const g = new THREE.TorusGeometry(R, r, 12, 32), uv = g.attributes.uv, n = 12, Y = stand ? y + R + r : y + r; if (!pat.fit) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(2 * Math.PI * R / pat.size)), uv.getY(i));
        if (o.solid !== false) for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 * Math.PI, u = Math.cos(a) * R, v = Math.sin(a) * R, L = Math.PI * R / n, hu = r * .8 * Math.abs(Math.cos(a)) + L * Math.abs(Math.sin(a)) + r * .2, hv = r * .8 * Math.abs(Math.sin(a)) + L * Math.abs(Math.cos(a)) + r * .2; if (!stand) solid(x + u, y, z + v, hu * 2, r * 2, hv * 2); else if (stand === 'z') solid(x + u, Y + v - hv, z, hu * 2, hv * 2, r * 2); else solid(x, Y + v - hv, z + u, r * 2, hv * 2, hu * 2); }
        return put(g, g.toNonIndexed(), pat, x, Y, z, stand === 'z' ? o : stand ? { ...o, ry: Math.PI / 2 } : { ...o, rx: Math.PI / 2 });
      },
      // 果物などの小さな玉をまとめて並べる
      heap: (x, y, z, w, d, r, colors, pat, layers = 1) => {
        const pts = []; for (let l = 0; l < layers; l++) for (let i = r + l * r; i <= w - r - l * r + .001; i += r * 2) for (let k = r + l * r; k <= d - r - l * r + .001; k += r * 2) pts.push([x - w / 2 + i, y + r * .8 + l * r * 1.4, z - d / 2 + k]);
        const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 9, 7), pat.three, pts.length), t = new THREE.Matrix4(), c = new THREE.Color();
        pts.forEach((p, i) => { m.setMatrixAt(i, t.makeTranslation(...p)); m.setColorAt(i, c.set(colors[Math.floor(b.rand() * colors.length)])); });
        for (let l = 0; l < layers; l++) { solid(x, y, z, w - l * r * 2, r * 1.7 + l * r * 1.4, d - l * r * 2); this.colliders.at(-1).heap = true; }
        m.computeBoundingSphere(); m.computeBoundingBox(); this.shown.push(m); m.receiveShadow = true; this.group.add(m); this.pick.push(m); return m;
      },
      table: (x, z, w, d, h, top, leg, y = 0) => { b.box(x, y + h - .05, z, w, .05, d, top); for (const i of [-1, 1]) for (const k of [-1, 1]) b.box(x + i * (w / 2 - .05), y, z + k * (d / 2 - .05), .05, h - .05, .05, leg); },
      // 扉のならんだロッカーや棚。dir = 正面の向き('n','s','e','w')、c = {body 外枠, core 目地, doors 扉の色の配列, knob 取っ手, size 扉1枚のおよその大きさ}
      locker: (x, y, z, w, h, d, dir, c) => this.lockers.push([x, y, z, w, h, d, dir, c]),
      // 段ボール箱。上から側面へテープ、正面に札
      carton: (x, y, z, s, m, tape, label) => { b.box(x, y, z, s, s, s, m); const o = { solid: false, shadow: false }; b.box(x, y + s, z, s * .14, .004, s, tape, o); for (const k of [-1, 1]) b.box(x, y + s * .8, z + k * (s / 2 + .001), s * .14, s * .2, .004, tape, o); b.box(x - s * .26, y + s * .14, z + s / 2 + .001, s * .24, s * .2, .004, label, o); b.box(x + s / 2 + .001, y + s * .14, z + s * .26, .004, s * .2, s * .24, label, o); },
      lamp: (x, y, z, color, power, dist) => { const l = new THREE.PointLight(color, power, dist, 1.6); l.position.set(x, y, z); this.group.add(l); },
      spawn: (role, x, z, y = 0) => this.spawn[role].push([x, y, z]),
      /** 間取りを文字の絵で作る。1文字 = 1m四方、1行目が北(-z)。
       *  '#' = 壁、'+' = 出入口(上に壁が残る)、'n' = 壁の下のくぼみ(小さい人だけ入れる)、ほかの文字 = その部屋の床
       *  rooms = { 文字: { floor, wall } }、trim = 幅木など、jamb = 出入口の内側。さがす人が通る所は2マス以上あける */
      plan: (rows, h, rooms, trim, jamb) => {
        const { W, D } = this, DOOR = 2.4, HOLE = .92, cell = (i, k) => rows[k]?.[i] ?? '#', from = c => c === '#' ? 0 : c === 'n' ? HOLE : c === '+' ? DOOR : h, X = i => i - W / 2, Z = k => k - D / 2;
        const room = (i, k) => { const c = cell(i, k); if (rooms[c]) return rooms[c]; for (let r = 1; r < 4; r++) for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (rooms[cell(i + a, k + b)]) return rooms[cell(i + a, k + b)]; return Object.values(rooms)[0]; };
        const merge = (key, make) => { const used = new Set(); for (let k = 0; k < D; k++) for (let i = 0; i < W; i++) { const c = key(i, k), id = (a, b) => a + b * W; if (c == null || used.has(id(i, k))) continue; let w = 1, d = 1; while (i + w < W && key(i + w, k) === c && !used.has(id(i + w, k))) w++; for (;; d++) { let ok = k + d < D; for (let a = 0; ok && a < w; a++) ok = key(i + a, k + d) === c && !used.has(id(i + a, k + d)); if (!ok) break; } for (let a = 0; a < w; a++) for (let e = 0; e < d; e++) used.add(id(i + a, k + e)); make(c, X(i) + w / 2, Z(k) + d / 2, w, d); } };
        merge((i, k) => cell(i, k) === '#' ? null : room(i, k).floor, (m, x, z, w, d) => b.box(x, -.4, z, w, .4, d, m, { solid: false, shadow: false, faces: ['py'] }));
        merge((i, k) => from(cell(i, k)) < h ? from(cell(i, k)) : null, (y, x, z, w, d) => { solid(x, y, z, w, h - y, d); b.box(x, h - .1, z, w, .1, d, trim, { solid: false, pick: false, faces: ['py'] }); if (y) b.box(x, y, z, w, .1, d, jamb, { solid: false, faces: ['ny'] }); });
        for (const s of [-1, 1]) { solid(0, 0, s * (D / 2 + .2), W + .8, h, .4); solid(s * (W / 2 + .2), 0, 0, .4, h, D); b.box(0, h - .1, s * (D / 2 + .2), W + .8, .1, .4, trim, { solid: false, pick: false, faces: ['py'] }); b.box(s * (W / 2 + .2), h - .1, 0, .4, .1, D, trim, { solid: false, pick: false, faces: ['py'] }); }
        // 壁の面: 部屋ごとの模様で、まっすぐ続く所をひとつなぎにする
        for (const [di, dk, face] of [[1, 0, 'nx'], [-1, 0, 'px'], [0, 1, 'nz'], [0, -1, 'pz']]) for (let line = 0; line < (di ? W : D); line++) {
          let run = null; const T = .2, end = to => { if (!run) return; const { y0, y1, m } = run, S = v => from(di ? cell(line, v) : cell(v, line)) < y1 ? .05 : 0, s = run.s - S(run.s - 1), L = to + S(to) - s, mid = s + L / 2, /* 入り角では、となりの壁の中へ少しのばして、すき間から向こうが見えないようにする */ edge = di ? X(line + (di > 0 ? 1 : 0)) : Z(line + (dk > 0 ? 1 : 0)), v = edge + (di + dk) * T / 2, u = di ? Z(mid) : X(mid), put = (y, t, e, H, p, o) => b.box(di ? edge + (di + dk) * t : u, y, di ? u : edge + (di + dk) * t, di ? e : L + (o.solid === false && o.faces ? 0 : .06), H, di ? L + (o.faces ? 0 : .06) : e, p, o);
            put(y0, T / 2, T, y1 - y0, m, { solid: false, shadow: false, faces: [face] }); if (!y0 && y1 > 1) put(-.06, -.015, .03, .2, trim, {}); if (y1 === h) put(h - .14, -.015, .03, .14, trim, { shadow: false }); run = null; };
          for (let q = 0; q < (di ? D : W); q++) { const i = di ? line : q, k = di ? q : line, A = cell(i, k), y1 = from(A), y0 = from(cell(i + di, k + dk)); if (y0 >= y1) { end(q); continue; } const m = A === '+' && !y0 ? jamb : room(i, k).wall; if (run && (run.m !== m || run.y0 !== y0 || run.y1 !== y1)) end(q); if (!run) run = { m, y0, y1, s: q }; }
          end(di ? D : W);
        }
      },
      // 部屋の床と外壁をまとめて作る
      // trim = 壁の下の幅木と、壁ぎわの細い柱の素材
      room: (floor, wall, h, trim, posts = []) => {
        const { W, D } = this, t = .4;
        if (floor) b.box(0, -.4, 0, W, .4, D, floor, { solid: false, shadow: false, faces: ['py'] });
        b.box(0, 0, -D / 2 - t / 2, W, h, t, wall, { faces: ['pz', 'py'] }); b.box(0, 0, D / 2 + t / 2, W, h, t, wall, { faces: ['nz', 'py'] });
        b.box(-W / 2 - t / 2, 0, 0, t, h, D, wall, { faces: ['px', 'py'] }); b.box(W / 2 + t / 2, 0, 0, t, h, D, wall, { faces: ['nx', 'py'] });
        for (const s of [-1, 1]) { b.box(0, -.06, s * (D / 2 - .015), W, .23, .03, trim); b.box(s * (W / 2 - .015), -.06, 0, .03, .23, D, trim); for (const k of [-1, 1]) b.box(s * (W / 2 - .03), -.06, k * (D / 2 - .03), .06, h + .06, .06, trim); }
        if (wall.kind !== 'leaf') for (const s of [-1, 1]) { b.box(0, h, s * (D / 2 + t / 2), W + t * 2 + .1, .1, t + .1, trim); b.box(s * (W / 2 + t / 2), h, 0, t + .1, .1, D - .1, trim); } // 壁の上のふち
        for (const [x, z] of posts) b.box(Math.abs(x) >= W / 2 ? Math.sign(x) * (W / 2 - .06) : x, 0, Math.abs(z) >= D / 2 ? Math.sign(z) * (D / 2 - .06) : z, Math.abs(x) >= W / 2 ? .12 : .4, h, Math.abs(z) >= D / 2 ? .12 : .4, trim);
      },
    };
    return Object.assign(b, props(b), clutter(b, this));
  }

  // ---- 当たり判定 ----
  /** 丸い岩や、すぼまった切り株の横の面が (x, z) でどの高さにあり、どれだけ上を向いているか(up: 1で真上) */
  face(c, x, z) {
    const d = Math.hypot(x - c.cx, z - c.cz); if (c.ball) { if (d >= c.R) return null; const h = Math.sqrt(c.R * c.R - d * d); return { y: c.y0 + c.R + h, up: h / c.R }; }
    const T = c.rad(c.y1), B = c.rad(c.y0), H = c.y1 - c.y0; return B > T + .01 && d >= T && d < B ? { y: c.y0 + (B - d) / (B - T) * H, up: (B - T) / Math.hypot(H, B - T) } : null;
  }
  /** 小さな人が立てる斜面か。急な所と、水ぎわの岩(wet)では立てずに、すべり落ちる */
  footing(c, x, z, y, step) { const f = c.rad && this.face(c, x, z); return f && f.y <= y + step && f.up >= (c.wet ? .97 : STEEP) ? f : null; }
  /** 体を傾ける向き(上になる向き)。岩の斜面に立っていれば面の向き、急な岩に寄りかかって固まっていれば岩に沿う向き。平らなら null */
  slope(p, hold) {
    let best = null; for (const c of this.colliders) {
      if (!c.rad || c.small || c.wet || c.R < .2 || p.y < c.y0 - .02 || p.y > c.y1 + .02) continue; const dx = p.x - c.cx, dz = p.z - c.cz, d = Math.hypot(dx, dz) || 1e-6, f = this.face(c, p.x, p.z);
      if (f && Math.abs(f.y - p.y) < .015) { const up = Math.max(STEEP, f.up), k = Math.sqrt(1 - up * up) / d; best = { n: new THREE.Vector3(dx * k, up, dz * k), foot: true }; continue; }
      const s = c.ball ? (p.y - c.y0 - c.R) / c.R : 0; if (!best && hold && s > .05 && s < 1 && d - c.rad(p.y) > 0 && d - c.rad(p.y) < hold(-dx / d, -dz / d) + .02) best = { n: new THREE.Vector3(-dx / d * s, Math.sqrt(1 - s * s), -dz / d * s), foot: false };
    } return best;
  }
  ground(x, z, r, y, step = STEP) {
    let g = 0; const base = step; for (const c of this.colliders) {
      step = c.small && r > SMALL ? base + .08 : base; if (c.y0 > y + step || c.y1 <= g) continue; if (r < SMALL && c.rad && c.y1 > y + step) { const f = this.face(c, x, z); if (f && f.up < (c.wet ? .97 : STEEP)) continue; }
      if (c.rad) { const d = Math.hypot(x - c.cx, z - c.cz); if (c.ball) { if (d < c.R) { const t = (c.y0 + c.y1) / 2 + Math.sqrt(c.R * c.R - d * d); if (t <= y + step && t > g) g = t; } } else if (c.y1 <= y + step && d < c.rad(c.y1) + r * .7) g = c.y1;
        else { const T = c.rad(c.y1), B = c.rad(c.y0); if (B > T + .01 && d >= T && d < B) { const t = c.y0 + (B - d) / (B - T) * (c.y1 - c.y0); if (t <= y + step && t > g) g = t; } } continue; } // すぼまった円柱の斜面
      if (c.y1 > y + step) continue; const dx = x - Math.max(c.x0, Math.min(x, c.x1)), dz = z - Math.max(c.z0, Math.min(z, c.z1)); if (dx * dx + dz * dz < r * r * .7) g = c.y1;
    } return g;
  }
  /** 止まっている小さな人が、台のふちからはみ出して浮かないようにする。台の内側へ寄せ、寄せられなければ外へ出して落とす */
  settle(p, r, h, step) {
    const IN = .024; if (this.ground(p.x, p.z, IN, p.y, step) >= p.y - .004) return;
    for (const c of this.colliders) {
      if (Math.abs(c.y1 - p.y) > .004 || c.ball || p.x < c.x0 - r || p.x > c.x1 + r || p.z < c.z0 - r || p.z > c.z1 + r) continue; const q = { ...p };
      if (c.rad) { const dx = p.x - c.cx, dz = p.z - c.cz, d = Math.hypot(dx, dz) || 1e-6, k = Math.min(d, Math.max(0, c.rad(c.y1) - IN)) / d; q.x = c.cx + dx * k; q.z = c.cz + dz * k; }
      else { const into = (v, a, b) => b - a < IN * 2 ? (a + b) / 2 : Math.max(a + IN, Math.min(b - IN, v)); q.x = into(p.x, c.x0, c.x1); q.z = into(p.z, c.z0, c.z1); }
      const X = q.x, Z = q.z; if (Math.hypot(X - p.x, Z - p.z) < r * 1.5 && this.place(q, r, h, step) && Math.hypot(q.x - X, q.z - Z) < 1e-4 && p.y + h <= this.roof(q, r, h) + .001) { p.x = X; p.z = Z; return; }
    }
    const q = { ...p }; if (this.place(q, r, h, .003) && Math.hypot(q.x - p.x, q.z - p.z) < .24) { p.x = q.x; p.z = q.z; }
  }
  /** 体が触れている壁の凹凸に合わせて、体を寄せる量 {x, z}。pts = 体の表面の点(世界座標、x,y,z の並び) */
  lean(p, pts) {
    const out = { x: 0, z: 0 }, dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]; for (const c of this.colliders) if (c.rad && Math.hypot(p.x - c.cx, p.z - c.cz) < c.R + .27 && p.y < c.y1 && p.y + TALL > c.y0 && !this.footing(c, p.x, p.z, p.y, .02)) { const x = c.cx - p.x, z = c.cz - p.z, d = Math.hypot(x, z) || 1; dirs.push([x / d, z / d]); }
    let floor = 1e9, head = -1e9; for (let i = 1; i < pts.length; i += 3) { floor = Math.min(floor, pts[i]); head = Math.max(head, pts[i]); } const levels = [.05, .3, .55, .8].map(k => floor + Math.max(.03, (head - floor) * k)); floor += .04;
    for (const [x, z] of dirs) {
      if (out.x * x + out.z * z > .001) continue; const far = [], low = [], tip = []; let m = -1e9; for (let i = 0; i < pts.length; i += 3) m = Math.max(m, pts[i] * x + pts[i + 2] * z);
      const wall = Math.min(...levels.map(y => this.cast({ x: p.x, y, z: p.z }, { x, y: 0, z }, .36))); // 幅木や棚板にも触れられるよう、いくつかの高さで調べる
      if (wall - (m - p.x * x - p.z * z) > .012) continue; // 触れていない向き
      for (let i = 0; i < pts.length; i += 3) { const k = m - pts[i] * x - pts[i + 2] * z; if (k < .1) (pts[i + 1] > floor ? k < .02 ? tip : far : low).push(i); } if (!far.length && !tip.length) far.push(...low); // 床すれすれの点は、床の凹凸に当たるので使わない
      let gap = 9; for (const S of [tip, far]) for (let n = 0; n < Math.min(48, S.length); n++) { const i = S[Math.floor(n * S.length / Math.min(48, S.length))]; // 先の点は細かく調べる
         gap = Math.min(gap, this.side(pts[i] - x * .03, pts[i + 1], pts[i + 2] - z * .03, x, z) - .03); }
      if (gap < .09 && gap > -.02) { out.x += x * (gap - .0005); out.z += z * (gap - .0005); }
    } return out;
  }
  /** 目に見える面のうち、点から水平な向き (dx, dz) へ 14cm 以内でいちばん近い面までの距離。面は 0.5m のます目に分けておく */
  side(x, y, z, dx, dz) {
    if (!this.sides) {
      const T = this.sides = new Map(); for (const m of this.shown) {
        if (m.isInstancedMesh) continue; const P = m.geometry.attributes.position.array; for (let i = 0; i < P.length; i += 9) {
          const nx = (P[i + 4] - P[i + 1]) * (P[i + 8] - P[i + 2]) - (P[i + 5] - P[i + 2]) * (P[i + 7] - P[i + 1]), ny = (P[i + 5] - P[i + 2]) * (P[i + 6] - P[i]) - (P[i + 3] - P[i]) * (P[i + 8] - P[i + 2]), nz = (P[i + 3] - P[i]) * (P[i + 7] - P[i + 1]) - (P[i + 4] - P[i + 1]) * (P[i + 6] - P[i]); if (nx * nx + nz * nz < ny * ny * .01) continue; // ほぼ水平な面
          const t = P.subarray(i, i + 9); for (let a = Math.floor(Math.min(P[i], P[i + 3], P[i + 6]) * 2); a <= Math.floor(Math.max(P[i], P[i + 3], P[i + 6]) * 2); a++) for (let b = Math.floor(Math.min(P[i + 2], P[i + 5], P[i + 8]) * 2); b <= Math.floor(Math.max(P[i + 2], P[i + 5], P[i + 8]) * 2); b++) { const n = a * 1000 + b; T.has(n) ? T.get(n).push(t) : T.set(n, [t]); }
        }
      }
    }
    let best = .14; const seen = new Set([[x, z], [x + dx * .14, z + dz * .14]].map(([a, b]) => Math.floor(a * 2) * 1000 + Math.floor(b * 2)));
    for (const n of seen) for (const [ax, ay, az, bx, by, bz, cx, cy, cz] of this.sides.get(n) || []) {
      if (ay < y && by < y && cy < y || ay > y && by > y && cy > y) continue; const e = bx - ax, f = by - ay, g = bz - az, h = cx - ax, k = cy - ay, l = cz - az, px = -dz * k, py = dz * h - dx * l, pz = dx * k, D = e * px + f * py + g * pz; if (D < 1e-10) continue; // 裏向きの面
      const X = x - ax, Y = y - ay, Z = z - az, u = (X * px + Y * py + Z * pz) / D; if (u < 0 || u > 1) continue; const qx = Y * g - Z * f, qy = Z * e - X * g, qz = X * f - Y * e, v = (dx * qx + dz * qz) / D; if (v < 0 || u + v > 1) continue; const t = (h * qx + k * qy + l * qz) / D; if (t > 0 && t < best) best = t;
    } return best > .139 ? 9 : best;
  }
  /** 当たり判定の床と、目に見える凹凸の面との差。体をこの分だけ下げると足が面に着く */
  sink(p, yaw, pose = 0) {
    const s = Math.sin(yaw), c = Math.cos(yaw); let best = -9;
    for (const [a, b] of [[0, 0], ...flat(pose) ? [[0, .136], [0, -.136]] : [[.036, .018], [-.036, .018]], ...pose === 3 || pose === 7 ? [[0, .084]] : pose === 4 ? [[.036, .136], [-.036, .136]] : []]) { const y = this.top(p.x + a * c + b * s, p.z - a * s + b * c, p.y + .03); if (y > p.y - .12) best = Math.max(best, y); }
    return best > -9 ? p.y - best : 0;
  }
  /** 斜面に合わせて傾けた体の足もとが、目に見える面に埋まらない高さ。out(x, z) = その向きの体の広さ */
  rest(p, up, out) {
    const t = new THREE.Vector3(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up); let gap = .08;
    for (let i = 0; i < 17; i++) { const a = i * Math.PI / 4, x = Math.sin(a), z = Math.cos(a), r = i ? out(x, z) * (i > 8 ? .95 : .5) : 0; t.set(x * r, 0, z * r).applyQuaternion(q); const y = p.y + t.y, h = this.top(p.x + t.x, p.z + t.z, y + .05); if (h > -9) gap = Math.min(gap, y - h); } return gap;
  }
  /** 目に見える上向きの面のうち、(x, z) で y 以下のいちばん高い所。面は 0.5m のます目に分けておく */
  top(x, z, y) {
    if (!this.tops) {
      const T = this.tops = new Map(), add = (x0, x1, z0, z1, v) => { for (let i = Math.floor(x0 * 2); i <= Math.floor(x1 * 2); i++) for (let k = Math.floor(z0 * 2); k <= Math.floor(z1 * 2); k++) { const n = i * 1000 + k; T.has(n) ? T.get(n).push(v) : T.set(n, [v]); } };
      for (const m of this.shown) {
        if (m.isInstancedMesh) { const r = m.geometry.parameters.radius, e = m.instanceMatrix.array; for (let i = 0; i < m.count; i++) { const X = e[i * 16 + 12], Z = e[i * 16 + 14]; add(X - r, X + r, Z - r, Z + r, [X, e[i * 16 + 13], Z, r]); } continue; }
        const P = m.geometry.attributes.position.array, N = m.geometry.attributes.normal.array;
        for (let i = 0; i < P.length; i += 9) if (N[i + 1] > .2 || N[i + 4] > .2 || N[i + 7] > .2) add(Math.min(P[i], P[i + 3], P[i + 6]), Math.max(P[i], P[i + 3], P[i + 6]), Math.min(P[i + 2], P[i + 5], P[i + 8]), Math.max(P[i + 2], P[i + 5], P[i + 8]), P.subarray(i, i + 9));
      }
    }
    let best = -9; for (const t of this.tops.get(Math.floor(x * 2) * 1000 + Math.floor(z * 2)) || []) {
      let h; if (t.length === 4) { const q = t[3] ** 2 - (x - t[0]) ** 2 - (z - t[2]) ** 2; if (q < 0) continue; h = t[1] + Math.sqrt(q); }
      else { const [ax, ay, az, bx, by, bz, cx, cy, cz] = t, D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(D) < 1e-12) continue; const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / D, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / D; if (u < 0 || v < 0 || u + v > 1) continue; h = u * ay + v * by + (1 - u - v) * cy; }
      if (h <= y && h > best) best = h;
    } return best;
  }
  /** 頭の上にある物の底の高さ */
  roof(p, r, h) {
    let t = 1e9; for (const c of this.colliders) { if (c.y0 < p.y + h - .001 || c.y0 >= t) continue; const d = c.rad ? Math.hypot(p.x - c.cx, p.z - c.cz) - c.rad(c.y0 + .01) : Math.hypot(p.x - Math.max(c.x0, Math.min(p.x, c.x1)), p.z - Math.max(c.z0, Math.min(p.z, c.z1))); if (d < r * .95) t = c.y0; } return t;
  }
  /** 体を物の外に置く。p.fit があれば体の外形どおりにぴったり寄せ、入りきらない隙間では細めの当たりで置く */
  place(p, r, h, step) {
    if (!p.fit) return this.push(p, r, h, step); const X = p.x, Z = p.z;
    if (this.push(p, r, h, step) && Math.hypot(p.x - X, p.z - Z) < .24) return true;
    p.x = X; p.z = Z; if (p.sh % N === 2 || flat(p.sh)) return false; // 大の字とねそべるは、はみ出して物に埋まるので細くしない
    p.slim = true; const ok = this.push(p, r, h, step); p.slim = false; return ok;
  }
  /** めり込みを押し戻す。まだ重なっていれば false */
  push(p, r, h, step = STEP) {
    let hit = true; const min = r; if (p.fit) r = .24; // 広めに候補を集めてから、向きごとの外形で判定する
    const ext = (x, z) => p.fit ? Math.max(.004, Math.min(p.slim ? .102 : .24, p.fit(-x, -z) + .001)) : min;
    for (let k = 0; k < (p.fit ? 6 : 4) && hit; k++) {
      hit = false; for (const c of this.colliders) {
        if (c.y1 <= p.y + step + (c.small && min > SMALL ? .08 : 0) || c.y0 >= p.y + h - .003 || p.x < c.x0 - r || p.x > c.x1 + r || p.z < c.z0 - r || p.z > c.z1 + r) continue;
        if (c.rad) { if (min < SMALL && this.footing(c, p.x, p.z, p.y, step)) continue; const lo = Math.max(c.y0, p.y + (min < SMALL ? .002 : step)), // 小さな人は、斜面に足が埋まらないよう足もとの太さで止める
          hi = Math.min(c.y1, p.y + h), R = Math.max(c.rad(lo), c.rad(hi), c.ball && lo < c.y0 + c.R && hi > c.y0 + c.R ? c.R : 0) + ext(p.x - c.cx, p.z - c.cz), dx = p.x - c.cx, dz = p.z - c.cz, d = Math.hypot(dx, dz) || 1e-6; if (d >= R - 1e-6) continue; hit = true; p.x = c.cx + dx / d * R; p.z = c.cz + dz / d * R; continue; }
        const nx = Math.max(c.x0, Math.min(p.x, c.x1)), nz = Math.max(c.z0, Math.min(p.z, c.z1)), dx = p.x - nx, dz = p.z - nz, d2 = dx * dx + dz * dz, R = d2 > 1e-10 ? ext(dx, dz) : 0;
        if (d2 > 1e-10 && d2 >= R * R - 1e-7) continue; hit = true;
        if (d2 > 1e-10) { const d = Math.sqrt(d2); p.x = nx + dx / d * R; p.z = nz + dz / d * R; }
        else { const e = [[p.x - c.x0, -1, 0], [c.x1 - p.x, 1, 0], [p.z - c.z0, 0, -1], [c.z1 - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; const R = ext(e[1], e[2]); p.x += e[1] * (e[0] + R); p.z += e[2] * (e[0] + R); }
      }
      const x = Math.max(-this.W / 2 + ext(1, 0), Math.min(this.W / 2 - ext(-1, 0), p.x)), z = Math.max(-this.D / 2 + ext(0, 1), Math.min(this.D / 2 - ext(0, -1), p.z)); if (Math.abs(x - p.x) + Math.abs(z - p.z) > 1e-6) hit = true; p.x = x; p.z = z;
    }
    return !hit;
  }
  /** 歩く、跳ぶ、落ちる。薄い板をすり抜けないよう、こまかく刻んで進む。p は {x,y,z,vy} */
  move(p, dx, dz, dt, r, h, step) {
    if (!dx && !dz && !p.vy && r < SMALL) this.settle(p, r, h, step);
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (p.fit ? .016 : .02)), Math.ceil(Math.abs(p.vy * dt) / .04));
    for (let i = 0; i < n; i++) {
      const X = p.x, Z = p.z, d = dt / n; p.x += dx / n; p.z += dz / n;
      if (!this.place(p, r, h, step) || Math.hypot(p.x - X, p.z - Z) > (r < SMALL && !dx && !dz ? .5 : .24) + Math.hypot(dx, dz) / n || this.ground(p.x, p.z, r, p.y, step) + h > this.roof(p, r, h) + .001) { p.x = X; p.z = Z; }
      p.vy -= 17 * d; let y = p.y + p.vy * d; if (p.vy > 0) { const t = this.roof(p, r, h) - h; if (y > t) { y = Math.max(p.y, t); p.vy = 0; } }
      if (p.vy > 0) { const q = { ...p, y }; if (!this.place(q, r, h, step)) { y = p.y; p.vy = 0; } } // 丸い物の張り出しに頭が当たる
      const g = this.ground(p.x, p.z, r, p.y, step); if (y <= g || p.vy <= 0 && y - g < .03) { y = g; p.vy = 0; }
      else if (p.fit && p.vy < 0) { const q = { ...p, y }; if (this.place(q, r, h, step) && Math.hypot(q.x - p.x, q.z - p.z) < .36) { p.x = q.x; p.z = q.z; } else if (this.place({ ...p }, r, h, step)) { y = p.y; p.vy = 0; } } // 岩の横をすべり落ちる。岩と岩の間にはさまれば止まる
      p.y = y;
    }
  }
  /** 当たり判定だけを相手にした速い光線。何かに当たるまでの距離を返す */
  cast(o, d, max, boxes, big) { // big = 小物(人と同じくらいの大きさの物)と、下が開けたきのこは無視する
    let best = max;
    for (const c of this.colliders) {
      if (boxes && c.rad || big && (c.small || c.open)) continue; let t0 = 0, t1 = best;
      for (const [a, b, p, v] of [[c.x0, c.x1, o.x, d.x], [c.y0, c.y1, o.y, d.y], [c.z0, c.z1, o.z, d.z]]) {
        if (Math.abs(v) < 1e-9) { if (p < a || p > b) { t1 = -1; break; } continue; }
        let m = (a - p) / v, n = (b - p) / v; if (m > n) [m, n] = [n, m]; if (m > t0) t0 = m; if (n < t1) t1 = n; if (t0 > t1) break;
      }
      if (t1 < t0) continue;
      if (c.rad) { // 円柱は横の断面、玉は立体で調べ直す
        const ox = o.x - c.cx, oz = o.z - c.cz, oy = c.ball ? o.y - c.y0 - c.R : 0, vy = c.ball ? d.y : 0, A = d.x * d.x + d.z * d.z + vy * vy, at = t => c.rad(Math.max(c.y0, Math.min(c.y1, o.y + d.y * t))), big = Math.max(at(t0), at(t1)), R = c.ball ? c.R : ox * ox + oz * oz < big * big ? at(0) : big, H = ox * d.x + oz * d.z + oy * vy, C = ox * ox + oz * oz + oy * oy - R * R; if (A < 1e-9) { if (C > 0) continue; } else { const q = H * H - A * C; if (q < 0) continue; const s = Math.sqrt(q); t0 = Math.max(t0, (-H - s) / A); t1 = Math.min(t1, (-H + s) / A); if (t1 < t0) continue; }
      }
      if (t0 > 0 && t0 < best) best = t0;
    }
    if (d.y < 0) best = Math.min(best, Math.max(0, -o.y / d.y)); return best;
  }
  /** カメラの置き場所。うしろが壁でつまるときは、壁に入らずに見上げる角度を変えて場所をさがす */
  boom(from, yaw, pitch, dist) {
    const o = from.clone(), q = { x: o.x, y: o.y - .01, z: o.z }; if (this.push(q, .06, .02, 0) && Math.hypot(q.x - o.x, q.z - o.z) < .16) { o.x = q.x; o.z = q.z; } // 壁に張りついているときは、少し離れた所から見る
    const stuck = (x, y, z, e = .013) => this.colliders.some(c => x > c.x0 - e && x < c.x1 + e && y > c.y0 - e && y < c.y1 + e && z > c.z0 - e && z < c.z1 + e && (!c.rad || Math.hypot(x - c.cx, z - c.cz) < c.rad(y) + e));
    let best = null; for (let k = 0; k <= 8; k++) {
      const p = pitch + (1.35 - pitch) * k / 8, d = new THREE.Vector3(-Math.sin(yaw) * Math.cos(p), Math.sin(p), -Math.cos(yaw) * Math.cos(p)), L = this.cast(o, d, dist + .03) - .03; let D = Math.max(.012, L); while (D > .012 && stuck(o.x + d.x * D, o.y + d.y * D, o.z + d.z * D)) D = Math.max(.012, D - .015);
      if (!best || D > best.D + .02) best = { o, d, D }; if (D >= Math.min(.38, dist * .9)) return k ? { o, d, D } : best;
    } return best;
  }
  /** 狭い隙間にいるか。両側の壁が体のすぐ横から頭の上まで続く所と、まわりも頭の上もふさがった穴だけを数える。上が開いた箱の中や、低い岩の間は数えない */
  tight(p, half) {
    const y = p.y + half[1], L = (h, x, v, z) => this.cast({ x: p.x, y: h, z: p.z }, { x, y: v, z }, .56, false, true), up = L(y, 0, 1, 0), top = y + Math.min(.5, up - .02), pair = (h, x, z) => L(h, x, 0, z) + L(h, -x, 0, -z);
    if ([[1, 0], [0, 1]].some(([x, z]) => pair(y, x, z) < .36 && pair(top, x, z) < .5)) return true;
    return up < half[1] + .05 && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([x, z]) => L(y, x, 0, z) < .4).length > 2;
  }
  /** 見た目の面に光線を当て、その場所の塗り色を読む */
  color(o, d, far = 60) {
    this.ray.set(o, d); this.ray.far = far; const h = this.ray.intersectObjects(this.pick, false)[0];
    if (!h) return { rgb: [this.sky].map(c => { const k = c.clone().convertLinearToSRGB(); return [k.r * 255, k.g * 255, k.b * 255].map(Math.round); })[0], dist: far };
    let rgb = h.object.material.userData.pattern.sample(h.uv?.x || 0, h.uv?.y || 0);
    if (h.instanceId != null && h.object.instanceColor) { const c = new THREE.Color(); h.object.getColorAt(h.instanceId, c); c.convertLinearToSRGB(); rgb = [c.r, c.g, c.b].map(v => Math.round(v * 255)); }
    if (h.object.userData.pool && h.face.normal.y > .5) rgb = shore(rgb, h.object.userData.pool, h.point.x, h.point.z);
    return { rgb, dist: h.distance, point: h.point, normal: h.face?.normal };
  }
  /** 水平4方向でいちばん近い壁。{nx,nz,dist} は壁から離れる向き */
  wall(p, h, max = .9) { let best = null; for (const w of this.walls(p, h, max)) if (!best || w.dist < best.dist) best = w; return best; }
  walls(p, h, max) {
    const out = []; for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const t = this.cast({ x: p.x, y: p.y + h, z: p.z }, { x, y: 0, z }, max, true); if (t < max) out.push({ nx: -x, nz: -z, dist: t });
    }
    for (const c of this.colliders) if (c.rad && p.y + h > c.y0 && p.y + h < c.y1 && !this.footing(c, p.x, p.z, p.y, .02)) { const d = Math.hypot(p.x - c.cx, p.z - c.cz), t = d - c.rad(p.y + h); if (t > 0 && t < max) out.push({ nx: (p.x - c.cx) / d, nz: (p.z - c.cz) / d, dist: t, base: d - Math.max(t && c.rad(p.y + h), c.rad(Math.max(c.y0, p.y + .002)), c.ball && p.y < c.y0 + c.R && p.y + h > c.y0 + c.R ? c.R : 0), ny: c.ball ? (p.y + h - (c.y0 + c.y1) / 2) / c.R : 0 }); }
    for (const [x, z, t] of [[1, 0, this.W / 2 - p.x], [-1, 0, p.x + this.W / 2], [0, 1, this.D / 2 - p.z], [0, -1, p.z + this.D / 2]]) if (t < max) out.push({ nx: -x, nz: -z, dist: t });
    return out;
  }

  /** p から歩いたり降りたりして、いつもの通り道へ出られるか調べる。出られなければ、いちばん近い通り道の場所 [x, z] を返す */
  escape(p, r, h, step) {
    const all = this.colliders, far = 4; this.colliders = all.filter(c => c.x0 < p.x + far && c.x1 > p.x - far && c.z0 < p.z + far && c.z1 > p.z - far); // 近くの物だけを相手にする
    try { return this.flood(p, r, h, step) ? null : this.at(this.nearestOpen(p.x, p.z)); } finally { this.colliders = all; }
  }
  flood(p, r, h, step) {
    const D = .2, goal = this.at(this.nearestOpen(p.x, p.z)), rank = q => Math.hypot(q.x - goal[0], q.z - goal[1]), key = q => `${Math.round(q.x / D)},${Math.round(q.y / .3)},${Math.round(q.z / D)}`, seen = new Set([key(p)]), L = [{ ...p, vy: 0 }];
    while (L.length) { // 通り道に近い所から順に広げる
      let m = 0; for (let i = 1; i < L.length; i++) if (rank(L[i]) < rank(L[m])) m = i; const c = L.splice(m, 1)[0]; if (this.nav[this.cell(c.x, c.z)] === 2 && c.y < .4 || seen.size > 300 || Math.hypot(c.x - p.x, c.z - p.z) > 3) return true;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = { ...c }; this.move(q, Math.sin(a) * D, Math.cos(a) * D, .001, r, h, step); if (Math.hypot(q.x - c.x, q.z - c.z) < D * .3) continue; q.y = this.ground(q.x, q.z, r, q.y, step); q.vy = 0; const n = key(q); if (!seen.has(n)) { seen.add(n); L.push(q); } }
    } return false;
  }

  // ---- CPUの通り道 ----
  /** ロッカー1台を組み立てる。luck が0以上なら、届く高さの扉を1つ開けて中を空にする */
  buildLocker(b, x, y, z, w, h, d, dir, c, luck) {
    const side = dir === 'n' || dir === 's', f = dir === 's' || dir === 'e' ? 1 : -1, T = .035, base = .055, F = .02, off = { solid: false }, size = c.size || .5;
    // u = 正面に沿った位置、v = 中心から正面へ向かう位置。どちらも中心で指定する
    const at = (u, v) => side ? [x + u, z + v * f] : [x + v * f, z + u], put = (u, yy, v, uw, hh, vd, m, o = off) => { const [X, Z] = at(u, v); b.box(X, y + yy, Z, side ? uw : vd, hh, side ? vd : uw, m, o); };
    const hit = (u, yy, v, uw, hh, vd) => { const [X, Z] = at(u, v); if (uw > .001 && hh > .001) b.solid(X, y + yy, Z, side ? uw : vd, hh, side ? vd : uw); };
    const L = w - T * 2, H = h - T - base, cols = Math.max(1, Math.round(L / size)), rows = Math.max(1, Math.round(H / size)), cw = L / cols, ch = H / rows, in0 = -L / 2;
    let col = -1, row = -1; if (luck >= 0) { const n = Math.floor(luck / 97); col = n % cols; row = Math.floor(n / cols) % Math.max(1, Math.min(rows, Math.floor((.9 - base) / ch) + 1)); }
    put(0, h - T, 0, w, T, d, c.body); for (const s of [-1, 1]) put(s * (w - T) / 2, 0, 0, T, h - T, d, c.body);
    // 中身のつまった所。開いた扉の所だけ、まわりを4つに分けて空洞にする
    const back = .03, inner = d - F, mid = -F / 2, block = (u0, u1, y0, y1, v0 = 0) => { const D = inner - v0; if (u1 - u0 < .001 || y1 - y0 < .001) return; put((u0 + u1) / 2, y0, mid - v0 / 2, u1 - u0, y1 - y0, D, c.core); };
    if (col < 0) { block(in0, -in0, 0, h - T); hit(0, 0, 0, w, h, d); }
    else {
      const g = .012, a = in0 + col * cw + g, e = a + cw - g * 2, lo = base + row * ch, hi = lo + ch - g;
      block(in0, a, 0, h - T); block(e, -in0, 0, h - T); block(a, e, 0, lo); block(a, e, hi, h - T); block(a - .02, e + .02, lo - .02, hi + .02, inner - back);
      hit((a - w / 2) / 2, 0, 0, a + w / 2, h, d); hit((e + w / 2) / 2, 0, 0, w / 2 - e, h, d); hit((a + e) / 2, 0, 0, e - a, lo, d); hit((a + e) / 2, hi, 0, e - a, h - hi, d); hit((a + e) / 2, lo, -d / 2 + back / 2, e - a, hi - lo, back);
      const s = Math.floor(luck / 7) % 2 ? 1 : -1, u = s < 0 ? a - .006 : e + .006, W = e - a; // 手前に開いた扉
      put(u, lo + .004, d / 2 + W / 2, F, ch - g - .008, W, c.doors[(col * 2 + row) % c.doors.length], {}); for (const q of [-1, 1]) put(u + q * F * .6, lo + ch * .42, d / 2 + W * .84, .012, ch * .2, .03, c.knob, { solid: false, pick: false });
      this.den = { x: at((a + e) / 2, 0)[0], y: y + lo, z: at(0, 0)[1] + (side ? 0 : (a + e) / 2) };
    }
    for (let i = 0; i < cols; i++) for (let k = 0; k < rows; k++) if (i !== col || k !== row) {
      const u = in0 + (i + .5) * cw, yy = base + k * ch + .006; put(u, yy, d / 2 - F / 2 - .001, cw - .012, ch - .012, F, c.doors[(i * 2 + k) % c.doors.length]);
      put(u + cw * .32, yy + ch * .4, d / 2 + .002, .028, ch * .2, .012, c.knob, { solid: false, pick: false }); if (c.plate) put(u - cw * .08, yy + ch * .76, d / 2 - .001, cw * .4, ch * .09, .006, c.plate, { solid: false, pick: false });
    }
  }
  makeNav() {
    const nx = this.nx = Math.floor(this.W / CELL), nz = this.nz = Math.floor(this.D / CELL), g = this.nav = new Uint8Array(nx * nz);
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
      const [x, z] = this.at(k * nx + i); let ok = Math.abs(x) < this.W / 2 - .35 && Math.abs(z) < this.D / 2 - .35;
      if (ok) for (const c of this.colliders) if (c.y1 > (c.small ? .44 : .36) && c.y0 < 1 && x > c.x0 - .38 && x < c.x1 + .38 && z > c.z0 - .38 && z < c.z1 + .38) { ok = false; break; }
      g[k * nx + i] = ok ? 1 : 0;
    }
    const s = this.spawn.seek[0] || [0, 0, 0], q = [this.cell(s[0], s[2])]; g[q[0]] = 2;
    for (let h = 0; h < q.length; h++) for (const n of this.next(q[h])) if (g[n] === 1) { g[n] = 2; q.push(n); }
    this.open = q;
  }
  at(i) { return [(i % this.nx + .5) * CELL - this.W / 2, (Math.floor(i / this.nx) + .5) * CELL - this.D / 2]; }
  cell(x, z) { return Math.max(0, Math.min(this.nz - 1, Math.floor((z + this.D / 2) / CELL))) * this.nx + Math.max(0, Math.min(this.nx - 1, Math.floor((x + this.W / 2) / CELL))); }
  next(i) { const x = i % this.nx, o = []; if (x > 0) o.push(i - 1); if (x < this.nx - 1) o.push(i + 1); if (i >= this.nx) o.push(i - this.nx); if (i < this.nx * (this.nz - 1)) o.push(i + this.nx); return o; }
  nearestOpen(x, z) { let b = this.open[0], d = 1e9; for (const i of this.open) { const [a, c] = this.at(i), e = (a - x) ** 2 + (c - z) ** 2; if (e < d) { d = e; b = i; } } return b; }
  path(x, z, tx, tz) {
    const s = this.nearestOpen(x, z), t = this.nearestOpen(tx, tz), from = new Map([[s, -1]]), q = [s];
    for (let h = 0; h < q.length && q[h] !== t; h++) for (const n of this.next(q[h])) if (this.nav[n] === 2 && !from.has(n)) { from.set(n, q[h]); q.push(n); }
    const out = []; for (let c = t; c !== -1 && c != null; c = from.get(c)) out.push(this.at(c)); return out.reverse();
  }
}
