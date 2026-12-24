// 金属のバケツと、それをさげる手
import * as THREE from '../vendor/three.module.min.js';

const mat = (color, o) => new THREE.MeshLambertMaterial({ color, ...o });
/** 持ち手の握る所が原点。上が広い桶、ふちと筋、水、針金の持ち手 */
export function bucket() {
  const g = new THREE.Group(), tin = mat(0xa9bcc9, { side: THREE.DoubleSide }), edge = mat(0xd5e0e6), wire = mat(0x6d7f8c), wood = mat(0xb9713f), O = -.165;
  const add = (geo, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y + O, z); g.add(q); return q; };
  add(new THREE.CylinderGeometry(.1, .07, .15, 28, 1, true), tin); add(new THREE.CircleGeometry(.07, 28), tin, 0, -.075).rotation.x = Math.PI / 2;
  for (const [r, t, y] of [[.1, .0055, .075], [.0925, .003, .035], [.0775, .003, -.04], [.071, .004, -.073]]) add(new THREE.TorusGeometry(r, t, 8, 32), edge, 0, y).rotation.x = Math.PI / 2;
  add(new THREE.CircleGeometry(.0935, 28), mat(0x4fc6dc), 0, .045).rotation.x = -Math.PI / 2; add(new THREE.RingGeometry(.04, .046, 24), mat(0xb8f1f5), .02, .0465, .02).rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(.011, 10, 8), wire, s * .102, .058);
  add(new THREE.TorusGeometry(.102, .0035, 8, 28, Math.PI), wire, 0, .058).scale.y = 1.05; add(new THREE.CylinderGeometry(.009, .009, .07, 12), wood, 0, .165).rotation.z = Math.PI / 2;
  return g;
}
/** 太さがなめらかに変わる、曲がった棒。pts = 通る点、r0 と r1 = 両はしの太さ */
function limb(g, m, pts, r0, r1, n = 14) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), t = new THREE.TubeGeometry(c, n, 1, 14), P = t.attributes.position, o = new THREE.Vector3(), v = new THREE.Vector3(), rad = k => r0 + (r1 - r0) * k;
  for (let i = 0; i < P.count; i++) { const k = Math.floor(i / 15) / n; c.getPointAt(k, o); v.fromBufferAttribute(P, i).sub(o).multiplyScalar(rad(k)).add(o); P.setXYZ(i, v.x, v.y, v.z); }
  g.add(new THREE.Mesh(t, m)); for (const k of [0, 1]) { const q = new THREE.Mesh(new THREE.SphereGeometry(rad(k), 14, 10), m); q.position.copy(c.getPointAt(k)); g.add(q); }
}
/** 自分の目から見た手とバケツ。左下からのびた腕が手首で曲がり、上から持ち手をにぎる。userData.pail を回すと水をかける動きになる */
export function heldBucket(color) {
  const g = new THREE.Group(), skin = g.userData.skin = mat(color), pail = g.userData.pail = bucket(); g.add(pail);
  const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), skin); palm.scale.set(.036, .017, .036); palm.position.set(0, .024, .034); palm.rotation.x = .3; g.add(palm);
  // 指: 手の甲から持ち手の上をこえ、向こう側から下へ巻きつく
  [.92, 1, .97, .86].forEach((k, i) => { const x = -.0255 + i * .017, at = (a, r) => [x, Math.sin(a) * r, Math.cos(a) * r]; limb(g, skin, [[x, .03, .03], at(1.45, .024), at(2.3, .0205), at(3.2, .0195), at(4.1, .0185), at(4.1 + k, .0185)], .0092, .0078, 18); });
  limb(g, skin, [[.022, .02, .048], [.04, .008, .036], [.036, -.012, .02], [.018, -.0195, .008]], .0105, .008); // 親指は手前から下へ
  limb(g, skin, [[0, .02, .05], [-.008, .012, .085], [-.03, -.01, .15], [-.075, -.06, .25], [-.13, -.14, .36]], .0165, .034, 20); // 手首からひじまで
  return g;
}
