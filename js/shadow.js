// 人の影。日なたでも日かげでも、動いていても固まっていても、体の形のまま同じ濃さで床や壁に落とす。
// 光の来る向きから人だけを撮った奥行きの画像を毎回作り、マップの素材がそれを見て暗くなる
import * as THREE from '../vendor/three.module.min.js';

export const LAYER = 1; // 影を落とす物の層
const SIZE = 1536, HALF = 7, FAR = 40; // 見ている人のまわり14m四方。画像の1点は約9mm
const target = new THREE.WebGLRenderTarget(SIZE, SIZE, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(SIZE, SIZE, THREE.UnsignedIntType) });
const eye = new THREE.OrthographicCamera(-HALF, HALF, HALF, -HALF, 0, FAR), plain = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), at = new THREE.Vector3(), back = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0); eye.layers.set(LAYER);
const uniforms = { castMap: { value: target.depthTexture }, castMat: { value: new THREE.Matrix4() }, castOn: { value: 0 }, castNear: { value: null } };
// 人のそばだけを調べるための、64×64の目印。1マス約22cm
const CELLS = 64, mark = new Uint8Array(CELLS * CELLS * 4), near = uniforms.castNear.value = new THREE.DataTexture(mark, CELLS, CELLS);

/** マップの素材に、人の影を受ける計算を足す */
export function receive(mat) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = 'uniform mat4 castMat;\nvarying vec3 vCast;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 castPos = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        castPos = instanceMatrix * castPos;
      #endif
      vCast = (castMat * modelMatrix * castPos).xyz;`);
    s.fragmentShader = `uniform highp sampler2D castMap;\nuniform float castOn;\nuniform sampler2D castNear;\nvarying highp vec3 vCast;
      float castHit(vec2 p) { float d = (vCast.z - texture2D(castMap, p).r) * ${FAR.toFixed(1)}; return step(0.004, d) * (1.0 - smoothstep(0.75, 1.15, d)); } // 遠くの下の階までは落とさない
      float castShade() {
        if (castOn < 0.5 || vCast.x < 0.005 || vCast.x > 0.995 || vCast.y < 0.005 || vCast.y > 0.995 || texture2D(castNear, vCast.xy).r < 0.5) return 0.0; // ほとんどの場所は、ここで終わる
        vec2 q = vCast.xy * ${SIZE.toFixed(1)} - 0.5, f = fract(q), o = (floor(q) + 0.5) / ${SIZE.toFixed(1)}; float t = 1.0 / ${SIZE.toFixed(1)}, a = 0.0;
        for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) { float w = (x == -1 ? 1.0 - f.x : x == 2 ? f.x : 1.0) * (y == -1 ? 1.0 - f.y : y == 2 ? f.y : 1.0); a += w * castHit(o + vec2(float(x), float(y)) * t); }
        return a / 9.0;
      }\n` + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight *= 1.0 - 0.55 * castShade();\n#include <opaque_fragment>');
  };
  return mat;
}

/** 影の画像を作り直す。dir = 光の来る向き、around = 見ている場所 */
export function draw(gl, scene, dir, around, people) {
  at.copy(dir).setY(dir.y * .62).normalize(); // 本当の日ざしより低い向きから当て、形がわかる長さにのばす
   eye.position.set(0, 0, 0); eye.lookAt(at.clone().negate()); back.copy(eye.quaternion).invert();
  const c = around.clone().applyQuaternion(back), step = HALF * 2 / SIZE; c.x = Math.round(c.x / step) * step; c.y = Math.round(c.y / step) * step; // 画像の点に合わせて動かし、影のふちがちらつかないようにする
  eye.position.copy(c.applyQuaternion(eye.quaternion)).addScaledVector(at, FAR / 2); eye.updateMatrixWorld();
  uniforms.castMat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
  mark.fill(0); let any = false; for (const { root } of people) if (root.visible) {
    const p = root.position.clone().addScaledVector(UP, .19 * root.scale.y).applyMatrix4(uniforms.castMat.value), r = Math.ceil(.42 * root.scale.y / (HALF * 2) * CELLS), x = Math.floor(p.x * CELLS), y = Math.floor(p.y * CELLS);
    for (let j = Math.max(0, y - r); j <= Math.min(CELLS - 1, y + r); j++) for (let i = Math.max(0, x - r); i <= Math.min(CELLS - 1, x + r); i++) { mark[(j * CELLS + i) * 4] = 255; any = true; }
  }
  near.needsUpdate = true; uniforms.castOn.value = any ? 1 : 0; if (!any) return;
  const old = scene.overrideMaterial; scene.overrideMaterial = plain; gl.setRenderTarget(target); gl.render(scene, eye); gl.setRenderTarget(null); scene.overrideMaterial = old;
}
