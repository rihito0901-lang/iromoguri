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
/** 自分の目から見た手とバケツ。腕は左下からのびる。userData.pail を回すと水をかける動きになる */
export function heldBucket(color) {
  const g = new THREE.Group(), skin = mat(color), pail = g.userData.pail = bucket(), add = (geo, x, y, z) => { const q = new THREE.Mesh(geo, skin); q.position.set(x, y, z); g.add(q); return q; }; g.add(pail);
  add(new THREE.SphereGeometry(.03, 18, 14), .004, .016, .006).scale.set(1.15, .72, .95); // 手の甲
  for (let i = 0; i < 4; i++) { const f = add(new THREE.TorusGeometry(.017, .0085, 8, 14, Math.PI * 1.35), -.024 + i * .0165, 0, 0); f.rotation.set(0, Math.PI / 2, 0); f.rotation.z = Math.PI * .25; } // 持ち手をにぎる指
  const a = new THREE.Vector3(-.008, .02, .014), b = new THREE.Vector3(-.2, -.17, .36), d = b.clone().sub(a), arm = add(new THREE.CylinderGeometry(.03, .02, d.length(), 18), 0, 0, 0); arm.position.copy(a).add(b).multiplyScalar(.5); arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize());
  return g;
}
