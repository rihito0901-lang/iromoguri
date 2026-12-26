// 川、湯、チョコの水面。場所(世界の座標)で模様を決めるので、いくつかの面をつないでも継ぎ目が出ない。
// ゆらぎ、岸の白い泡、空の映りこみ、日ざしのきらめきを足す。流れ落ちる縦の面では、模様が下へ流れる
export const clock = { value: 0 }; // 秒。main.js が毎回進める

/** c = 泡と映りこみの色(THREE.Color)、size = 模様1枚の長さ、thick = チョコのような、とろりとした物 */
export function wet(mat, c, size, thick) {
  const old = mat.onBeforeCompile; mat.onBeforeCompile = s => {
    old(s); Object.assign(s.uniforms, { wetClock: clock, wetLight: { value: c }, wetSize: { value: size }, wetThick: { value: thick ? 1 : 0 } });
    s.vertexShader = 'varying vec3 vWetP;\nvarying vec3 vWetN;\nvarying float vWetE;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWetP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWetN = mat3(modelMatrix) * objectNormal; vWetE = uv.x;');
    s.fragmentShader = `uniform highp float wetClock;\nuniform vec3 wetLight;\nuniform float wetSize;\nuniform float wetThick;\nvarying highp vec3 vWetP;\nvarying vec3 vWetN;\nvarying float vWetE;\n` + s.fragmentShader
      .replace('#include <map_fragment>', `highp float wt = wetClock * (1.0 - .6 * wetThick); bool wetTop = abs(vWetN.y) > .5; highp vec2 wq = wetTop ? vWetP.xz : vec2((vWetP.x + vWetP.z) * 2.0, vWetP.y * .5 + wt * .6);
        vec2 wob = vec2(sin(wq.y * 2.3 + wt * 1.1) + sin(wq.x * 3.7 - wt * .7), sin(wq.x * 2.1 - wt * .9) + sin(wq.y * 4.1 + wt * .8)) * .012;
        diffuseColor.rgb *= texture2D(map, vec2(wq.x, -wq.y) / wetSize + wob).rgb;
        float bank = wetTop ? vWetE + .03 * sin(wq.x * 6.0 + wq.y * 3.0 + wt * 1.2) + .022 * sin(wq.y * 9.0 - wq.x * 5.0 - wt * 1.6) : 9.0;
        diffuseColor.rgb = mix(diffuseColor.rgb, wetLight, (1.0 - wetThick) * (.16 * smoothstep(.5, .05, bank) + .5 * smoothstep(.07, .04, bank) * smoothstep(-.02, .03, bank) + .22 * smoothstep(.015, .0, abs(bank - .17))));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (wetTop) { vec2 wg = vec2(cos(wq.x * 5.0 + wq.y * 2.0 + wt * 1.7) * .5 + cos(wq.x * 11.0 - wq.y * 7.0 + wt * 2.3) * .35, cos(wq.y * 6.0 - wq.x * 3.0 - wt * 1.4) * .5 + cos(wq.y * 13.0 + wq.x * 5.0 - wt * 2.1) * .35) * (.16 + .06 * wetThick); normal = normalize(mat3(viewMatrix) * vec3(-wg.x, 1.0, -wg.y)); }`)
      .replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight, mix(wetLight, vec3(1.0), .25), (.42 - .2 * wetThick) * pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 3.0));\n#include <opaque_fragment>`);
  }; return mat;
}
/** 水面の模様(つなぎ目なし)。底にゆれる光のあみ目、または、チョコのとろりとした筋 */
export function paintWater(g, S, c, o, r) {
  const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n; const q = cv.getContext('2d'), im = q.createImageData(n, n), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = rgb(c[0]), B = rgb(c[1]), T = Math.PI * 2, net = k => { const P = Array.from({ length: k * k }, (_, i) => [(i % k + .15 + r() * .7) / k, (Math.floor(i / k) + .15 + r() * .7) / k]); return (x, y) => { let a = 9, b = 9; for (const [u, v] of P) { let dx = Math.abs(x - u), dy = Math.abs(y - v); if (dx > .5) dx = 1 - dx; if (dy > .5) dy = 1 - dy; const d = Math.hypot(dx, dy) * k; if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }; }, big = net(4), small = net(7), ease = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i / n, y = j / n, X = x + .02 * Math.sin(T * (y * 2 + .2)) + .012 * Math.sin(T * y * 5), Y = y + .02 * Math.sin(T * (x * 2 + .6)) + .012 * Math.sin(T * x * 4); let k;
    if (o.thick) { const f = Math.sin(T * (y * 2 + .32 * Math.sin(T * x) + .16 * Math.sin(T * (x * 2 + y)) + .1 * Math.sin(T * (x * 3 - y * 2)))); k = .35 * ease(-.2, 1, f) + .45 * ease(.86, 1, f) - .3 * ease(.5, .95, -f); }
    else { const X1 = X - Math.floor(X), Y1 = Y - Math.floor(Y); k = .75 * (1 - ease(0, .2, big(X1, Y1))) + .28 * (1 - ease(0, .16, small(X1, Y1))) + .12 * Math.sin(T * (x + .2 * Math.sin(T * y))) * Math.cos(T * y); }
    for (let m = 0; m < 3; m++) im.data[(j * n + i) * 4 + m] = A[m] + (B[m] - A[m]) * k; im.data[(j * n + i) * 4 + 3] = 255;
  }
  q.putImageData(im, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, S, S);
}
