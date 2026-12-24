// さがす人の待ち時間に遊ぶミニゲーム「ふでよけ」。しずくが、上と下から出る絵ふでのすき間を抜ける
import { sfx } from './audio.js';

const COLORS = ['#f2543d', '#ffce3d', '#6a4fb0', '#f58ab0', '#3f6fd1', '#ff9a3d'], INK = '#2b1c33', X = 130, R = 17, WIDE = 58, EVERY = 265; // 長さは、画面の高さを600としたときの値
let cv, g, best = 0, s; try { best = +localStorage.getItem('iro.fude') || 0; } catch {}
const reset = mode => { s = { mode, y: 270, v: 0, t: 0, x: 0, n: 0, next: 560, brushes: [], dots: [], tint: null, wait: 0 }; };

/** canvas に遊びを用意する。タップ、クリック、スペースキーで上がる */
export function setup(canvas) {
  cv = canvas; g = cv.getContext('2d'); reset('ready');
  cv.addEventListener('pointerdown', e => { e.preventDefault(); tap(); }); addEventListener('keydown', e => { if (e.code === 'Space' && !e.repeat && cv.offsetParent) { e.preventDefault(); tap(); } });
}
export const restart = () => reset('ready'), peek = () => s; // peek は動作確認用
function tap() {
  if (s.mode === 'over') { if (s.wait > 0) return; reset('ready'); } if (s.mode === 'ready') s.mode = 'play';
  s.v = -430; sfx('jump');
}
function hit(b) {
  s.mode = 'over'; s.wait = .5; s.tint = b?.color || null; sfx('splash', .5); if (s.n > best) { best = s.n; try { localStorage.setItem('iro.fude', best); } catch {} }
  for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28, k = 60 + Math.random() * 220; s.dots.push({ x: X, y: s.y, vx: Math.cos(a) * k, vy: Math.sin(a) * k - 120, r: 2 + Math.random() * 5, c: b?.color || '#d9f6f2' }); }
}
// すき間の側にある穂先は細くなっている。その高さでの半分の幅(ふでが届かない高さは0)
const half = d => d < 0 ? 0 : d < 46 ? 7 + 22 * Math.sin(d / 46 * Math.PI / 2) : WIDE / 2;
function touch(b) {
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x = X + Math.cos(a) * R * .85 - b.x, y = s.y + Math.sin(a) * R * .85; if (Math.abs(x) < Math.max(half(b.top - y), half(y - b.low))) return true; } return false;
}
function step(dt) {
  s.t += dt; s.wait -= dt; for (const d of s.dots) { d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 900 * dt; }
  if (s.mode === 'ready') { s.y = 270 + Math.sin(s.t * 3) * 10; return; } if (s.mode === 'over') { s.v += 1400 * dt; s.y = Math.min(700, s.y + s.v * dt); return; }
  const hard = Math.min(1, s.n / 30), v = 165 + 75 * hard; s.v += 1350 * dt; s.y += s.v * dt; s.x += v * dt; s.next -= v * dt;
  if (s.next <= 0) { s.next += EVERY; const gap = 205 - 55 * hard, last = s.brushes.at(-1), was = last ? (last.top + last.low) / 2 : 300, mid = Math.max(205, Math.min(470, was + (Math.random() - .5) * 300)), color = COLORS[Math.floor(Math.random() * COLORS.length)]; s.brushes.push({ x: cv.width / (cv.height / 600) + 60, top: mid - gap / 2, low: mid + gap / 2, color }); }
  for (const b of s.brushes) { b.x -= v * dt; if (!b.done && b.x < X - WIDE / 2) { b.done = true; s.n++; sfx('pick', .7); } }
  s.brushes = s.brushes.filter(b => b.x > -60); const b = s.brushes.find(touch); if (b || s.y > 600 - R) hit(b); if (s.y < R) { s.y = R; s.v = 0; }
}
function brush(b, y, d) { // y = 穂先の先端、d = 柄がのびる向き(-1 で上)
  g.save(); g.translate(b.x, y); g.scale(1, d); g.lineWidth = 3; g.strokeStyle = INK;
  g.fillStyle = '#c98b56'; g.beginPath(); g.roundRect(-WIDE / 2 + 7, 84, WIDE - 14, 640, 6); g.fill(); g.stroke(); g.fillStyle = '#e4b27f'; g.fillRect(-WIDE / 2 + 13, 88, 7, 630);
  g.fillStyle = '#c3cdd2'; g.fillRect(-WIDE / 2, 46, WIDE, 42); g.strokeRect(-WIDE / 2, 46, WIDE, 42); g.beginPath(); for (const k of [58, 74]) { g.moveTo(-WIDE / 2, k); g.lineTo(WIDE / 2, k); } g.stroke();
  g.fillStyle = b.color; g.beginPath(); g.moveTo(-WIDE / 2, 46); g.quadraticCurveTo(-WIDE / 2 + 3, 12, 0, 0); g.quadraticCurveTo(WIDE / 2 - 3, 12, WIDE / 2, 46); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#ffffff70'; g.beginPath(); g.moveTo(-13, 38); g.quadraticCurveTo(-11, 20, -3, 11); g.stroke(); g.restore();
}
function drop() {
  g.save(); g.translate(X, s.y); g.rotate(Math.max(-.45, Math.min(.9, s.v / 700))); g.lineWidth = 3; g.strokeStyle = INK; g.fillStyle = s.tint || '#d9f6f2';
  g.beginPath(); g.moveTo(-R * 1.75, -R * .5); g.quadraticCurveTo(-R * .9, -R * .75, -R * .45, -R * .9); g.arc(0, 0, R, -2.05, 2.55); g.quadraticCurveTo(-R * 1.25, R * .1, -R * 1.75, -R * .5); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = INK; if (s.mode === 'over') { g.lineWidth = 2.5; g.beginPath(); for (const x of [3, 11]) { g.moveTo(x - 3, -6); g.lineTo(x + 3, 0); g.moveTo(x + 3, -6); g.lineTo(x - 3, 0); } g.stroke(); } else for (const x of [3, 11]) { g.beginPath(); g.ellipse(x, -3, 2.3, 3.6, 0, 0, 7); g.fill(); } g.restore();
}
function text(t, y, size, w, face = '"Dela Gothic One",sans-serif') { g.font = `400 ${size}px ${face}`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = size * .22; g.strokeStyle = INK; g.strokeText(t, w / 2, y); g.fillStyle = '#fff6e3'; g.fillText(t, w / 2, y); }
/** 1コマ進めて描く */
export function play(dt) {
  const D = Math.min(2, devicePixelRatio || 1), W = Math.round(cv.clientWidth * D), H = Math.round(cv.clientHeight * D); if (!W || !H) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  step(Math.min(.033, dt)); const k = H / 600, w = W / k; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#2f9fa8'; g.fillRect(0, 0, w, 600);
  for (let i = 0; i < 9; i++) { const x = ((i * 173 - s.x * (.15 + i % 3 * .1)) % (w + 160) + w + 160) % (w + 160) - 80; g.fillStyle = i % 2 ? '#ffffff12' : '#1c7f8920'; g.beginPath(); g.ellipse(x, 90 + (i * 131) % 460, 46 + i % 4 * 13, 34 + i % 3 * 12, i, 0, 7); g.fill(); }
  for (const b of s.brushes) { brush(b, b.top, -1); brush(b, b.low, 1); } for (const d of s.dots) { g.fillStyle = d.c; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); } drop();
  const zen = '"Zen Maru Gothic",sans-serif'; if (s.mode === 'ready') { text('ふでよけ', 185, 44, w); text('タップで上がって、ふでのすき間を抜けよう', 400, Math.min(18, w / 23), w, zen); if (best) text(`いちばん ${best}本`, 432, 17, w, zen); }
  else if (s.mode === 'play') text(String(s.n), 150, 52, w); else { text(`${s.n}本 抜けた`, 215, 38, w); text(s.n && s.n === best ? 'いちばんの記録!' : `いちばん ${best}本`, 255, 19, w, zen); text('タップでもう一度', 400, 19, w, zen); }
}
