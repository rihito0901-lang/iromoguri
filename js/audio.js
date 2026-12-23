// 効果音とBGMはすべてその場で合成する(音源ファイルなし)
let ac, out, bgm, timer, muted = false; try { muted = localStorage.getItem('iro.mute') === '1'; } catch {}
export const isMuted = () => muted;
export function setMuted(v) { muted = v; try { localStorage.setItem('iro.mute', v ? '1' : '0'); } catch {} if (out) out.gain.value = v ? 0 : .8; }
export function unlock() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createGain(); out.gain.value = muted ? 0 : .8; out.connect(ac.destination); bgm = ac.createGain(); bgm.gain.value = .16; bgm.connect(out); music(); }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
function tone(f, t, len, { type = 'triangle', vol = .3, to, dest = out, pan = 0 } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g);
  if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(dest); } else g.connect(dest); o.start(t); o.stop(t + len + .02);
}
function noise(t, len, vol, f, pan = 0) {
  const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = .8; g.gain.value = vol; s.connect(q).connect(g); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(out); } else g.connect(out); s.start(t);
}
/** vol 0〜1 と pan -1〜1 で、距離と方向を表す */
export function sfx(n, vol = 1, pan = 0) {
  if (!ac || muted || vol < .02) return; const t = ac.currentTime;
  if (n === 'tap') tone(520, t, .07, { vol: .12 * vol });
  if (n === 'shape') tone(260, t, .16, { to: 620, vol: .2 * vol, type: 'sine' });
  if (n === 'lock') { tone(420, t, .08, { vol: .2 * vol }); tone(280, t + .07, .12, { vol: .2 * vol }); }
  if (n === 'pick') tone(880, t, .1, { to: 1300, vol: .14 * vol, type: 'sine' });
  if (n === 'jump') tone(240, t, .16, { to: 480, vol: .12 * vol, type: 'sine' });
  if (n === 'splash') { noise(t, .28, .5 * vol, 1400); noise(t + .05, .2, .3 * vol, 2600); }
  if (n === 'empty') tone(150, t, .1, { vol: .16 * vol, type: 'square' });
  if (n === 'caught') { noise(t, .4, .5 * vol, 900); [660, 880, 1175].forEach((f, i) => tone(f, t + .08 + i * .08, .22, { vol: .25 * vol })); }
  if (n === 'whistle') { tone(900, t, .13, { to: 1500, vol: .4 * vol, type: 'sine', pan }); tone(1300, t + .15, .2, { to: 760, vol: .4 * vol, type: 'sine', pan }); }
  if (n === 'rattle') for (let i = 0; i < 7; i++) { const a = t + i * .058 + Math.random() * .012; tone(330 + (i % 2) * 120 + Math.random() * 40, a, .045, { vol: .3 * vol, type: 'square', pan }); noise(a, .04, .5 * vol, 2100, pan); } // カタカタ
  if (n === 'tick') tone(1000, t, .05, { vol: .15, type: 'square' });
  if (n === 'go') [392, 523, 784].forEach((f, i) => tone(f, t + i * .1, .25, { vol: .25 }));
  if (n === 'win') [523, 659, 587, 784, 1047].forEach((f, i) => tone(f, t + i * .12, .3, { vol: .25 }));
  if (n === 'lose') [440, 392, 330, 262].forEach((f, i) => tone(f, t + i * .16, .3, { vol: .22 }));
}
// マップごとの曲調。scale = 音の並び(Hz)、beat = 1音の長さ(秒)
let song = {}; export const setSong = s => { song = s || {}; };
function music() { // 5音音階をさまよう、そのつど違う小さなメロディ
  const BASE = [220, 246.9, 293.7, 329.6, 392, 440, 493.9, 587.3]; let i = 0, k = 3, at = ac.currentTime + .1;
  timer = setInterval(() => {
    if (ac.state !== 'running') { at = ac.currentTime + .1; return; } if (at < ac.currentTime) at = ac.currentTime + .05;
    const S = song.scale || BASE, beat = song.beat || .3, type = song.type || 'triangle';
    while (at < ac.currentTime + .5) { const s = i % 16; if (s % 4 === 0) tone(S[[0, 2, 1, 3][Math.floor(i / 16) % 4]] / 2, at, .5, { vol: .5, dest: bgm, type: 'sine' }); if ([0, 3, 6, 8, 10, 11, 14].includes(s) && Math.random() < .8) { k = Math.max(0, Math.min(7, k + Math.floor(Math.random() * 5) - 2)); tone(S[k], at, .34, { vol: type === 'square' ? .12 : .34, dest: bgm, type }); } at += beat; i++; }
  }, 150);
}
