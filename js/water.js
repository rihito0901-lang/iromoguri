// 川、湯、チョコの水面。場所(世界の座標)で模様を決めるので、いくつかの面をつないでも継ぎ目が出ない。
// 水面は、動かさず、光らせない。体に塗った色は動きも光りもしないので、水だけが変わると隠れられなくなる。動くのは、流れ落ちる縦の面だけ
import * as THREE from '../vendor/three.module.min.js';
export const clock = { value: 0 }; // 秒。main.js が毎回進める

const near = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
/** 岸の白さ(0〜1)。edge = 岸までの長さ、x と z = 場所。下の wet の式と同じにする */
const foam = (edge, x, z) => { const q = edge + .03 * Math.sin(x * 6 + z * 3) + .022 * Math.sin(z * 9 - x * 5); return .16 * (1 - near(.05, .5, q)) + .5 * (1 - near(.04, .07, q)) * near(-.02, .03, q) + .22 * (1 - near(0, .015, Math.abs(q - .17))); };
/** 体に塗る色を読むとき、岸の白さも見た目どおりに足す。rgb = 模様の色、pool = { x0, x1, z0, z1, open, light } */
export function shore(rgb, pool, x, z) {
  const E = Math.min(...[['e', pool.x1 - x], ['w', x - pool.x0], ['s', pool.z1 - z], ['n', z - pool.z0]].filter(q => !pool.open.includes(q[0])).map(q => q[1])), c = new THREE.Color().setRGB(...rgb.map(v => v / 255), THREE.SRGBColorSpace).lerp(pool.light, foam(E, x, z)).convertLinearToSRGB(); return [c.r, c.g, c.b].map(v => Math.round(v * 255));
}

/** c = 泡の色(THREE.Color)、size = 模様1枚の長さ、thick = チョコのような、とろりとした物(泡なし) */
export function wet(mat, c, size, thick) {
  const old = mat.onBeforeCompile; mat.onBeforeCompile = s => {
    old(s); Object.assign(s.uniforms, { wetClock: clock, wetLight: { value: c }, wetSize: { value: size }, wetThick: { value: thick ? 1 : 0 } });
    s.vertexShader = 'varying vec3 vWetP;\nvarying vec3 vWetN;\nvarying float vWetE;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWetP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWetN = mat3(modelMatrix) * objectNormal; vWetE = uv.x;');
    s.fragmentShader = `uniform highp float wetClock;\nuniform vec3 wetLight;\nuniform float wetSize;\nuniform float wetThick;\nvarying highp vec3 vWetP;\nvarying vec3 vWetN;\nvarying float vWetE;\n` + s.fragmentShader
      .replace('#include <map_fragment>', `bool wetTop = abs(vWetN.y) > .5; highp vec2 wq = wetTop ? vWetP.xz : vec2((vWetP.x + vWetP.z) * 2.0, vWetP.y * .5 + wetClock * .6);
        diffuseColor.rgb *= texture2D(map, vec2(wq.x, -wq.y) / wetSize).rgb;
        float bank = wetTop ? vWetE + .03 * sin(wq.x * 6.0 + wq.y * 3.0) + .022 * sin(wq.y * 9.0 - wq.x * 5.0) : 9.0;
        diffuseColor.rgb = mix(diffuseColor.rgb, wetLight, (1.0 - wetThick) * (.16 * (1.0 - smoothstep(.05, .5, bank)) + .5 * (1.0 - smoothstep(.04, .07, bank)) * smoothstep(-.02, .03, bank) + .22 * (1.0 - smoothstep(.0, .015, abs(bank - .17)))));`);
  }; return mat;
}
/** 水面の模様(つなぎ目なし)。底にうつる光のあみ目、または、チョコのとろりとした筋 */
export function paintWater(g, S, c, o, r) {
  const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n; const q = cv.getContext('2d'), im = q.createImageData(n, n), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = rgb(c[0]), B = rgb(c[1]), T = Math.PI * 2, net = k => { const P = Array.from({ length: k * k }, (_, i) => [(i % k + .15 + r() * .7) / k, (Math.floor(i / k) + .15 + r() * .7) / k]); return (x, y) => { let a = 9, b = 9; for (const [u, v] of P) { let dx = Math.abs(x - u), dy = Math.abs(y - v); if (dx > .5) dx = 1 - dx; if (dy > .5) dy = 1 - dy; const d = Math.hypot(dx, dy) * k; if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }; }, big = net(4), small = net(7), ease = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i / n, y = j / n, X = x + .02 * Math.sin(T * (y * 2 + .2)) + .012 * Math.sin(T * y * 5), Y = y + .02 * Math.sin(T * (x * 2 + .6)) + .012 * Math.sin(T * x * 4); let k;
    if (o.thick) { const f = Math.sin(T * (y * 2 + .32 * Math.sin(T * x) + .16 * Math.sin(T * (x * 2 + y)) + .1 * Math.sin(T * (x * 3 - y * 2)))); k = .35 * ease(-.2, 1, f) + .45 * ease(.86, 1, f) - .3 * ease(.5, .95, -f); }
    else { const X1 = X - Math.floor(X), Y1 = Y - Math.floor(Y); k = .6 * (1 - ease(0, .24, big(X1, Y1))) + .2 * (1 - ease(0, .18, small(X1, Y1))) + .12 * Math.sin(T * (x + .2 * Math.sin(T * y))) * Math.cos(T * y); }
    for (let m = 0; m < 3; m++) im.data[(j * n + i) * 4 + m] = A[m] + (B[m] - A[m]) * k; im.data[(j * n + i) * 4 + 3] = 255;
  }
  q.putImageData(im, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, S, S);
}
