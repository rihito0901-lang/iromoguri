// 親の端末で動く審判。役割、時間、得点、CPUを管理する
import * as THREE from '../vendor/three.module.min.js';
import { N, BELLY, SHAPES, TYPES, WIDE, blend, facing, rattling } from './body.js';
import { VERSION } from './net.js';
import { MAPS } from './maps/index.js';

export const MAX = 10, RANGE = 14, EYE = .95, PRONE = .13; // さがす人の目の高さ(立つ、うつ伏せ)
export const DEFAULTS = { map: MAPS[0].id, mode: 'normal', prep: 90, hunt: 180, seekers: 0, bots: 0, level: 'normal', role: 'auto' };
const SECRET = .12; // 「ランダム」で秘密のマップに当たる割合
// CPUのさがす人の鋭さ
const LEVEL = { easy: .45, normal: 1, hard: 2.4 };
const NAMES = ['あんこ', 'きなこ', 'ごま', 'ゆず', 'わらび', 'よもぎ', 'さくら', 'くるみ', 'みたらし', 'ずんだ', 'こはく', 'あずき', 'しらたま', 'かりん', 'すだち', 'びわ'];
const num = (v, a, b, d = 0) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d;

export class Host {
  /** io: {send(id,msg), world(), body(id)}。世界と体は同じ端末の画面側と共有する */
  constructor(io, { open = false, practice = false } = {}) {
    this.io = io; this.open = open; this.practice = practice; this.players = new Map(); this.set = { ...DEFAULTS, bots: practice ? 4 : 0 }; this.phase = 'lobby'; this.bn = 0; this.round = 0;
    this.last = performance.now(); this.timer = setInterval(() => this.tick(), 80);
  }
  close() { clearInterval(this.timer); }
  all(m, but) { for (const p of this.players.values()) if (!p.bot && p.id !== but) this.io.send(p.id, m); }
  get list() { return [...this.players.values()]; }
  name(raw) {
    let n = this.open ? '' : String(raw || '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').trim().slice(0, 10); const used = new Set(this.list.map(p => p.name));
    if (!n) { const f = NAMES.filter(x => !used.has(x)); n = f[Math.floor(Math.random() * f.length)] || 'モグリン'; } let k = 2, b = n; while (used.has(n)) n = b + k++; return n;
  }
  add(id, name, bot = false) {
    const p = { id, name: this.name(name), bot, score: 0, seeks: 0, role: 'wait', s: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, sh: 0, lk: 0 }, ops: [], ready: 0 }; this.players.set(id, p); return p;
  }
  leave(id) {
    const p = this.players.get(id); if (!p) return; this.players.delete(id); this.all({ t: 'bye', id, name: p.name }); this.lobby(); if (this.phase === 'prep' || this.phase === 'hunt') this.check(true);
  }
  recv(id, m) {
    if (m.t === 'join') {
      if (id !== 'me' && m.ver !== VERSION) return this.io.send(id, { t: 'no', why: 'version', ver: VERSION });
      if (this.players.has(id)) return; if (this.players.size >= MAX) { const b = this.list.find(p => p.bot && this.phase === 'lobby'); if (b) this.players.delete(b.id); else return this.io.send(id, { t: 'no', why: 'full' }); }
      this.add(id, m.name); this.io.send(id, { t: 'hi', id }); this.lobby();
      if (this.phase !== 'lobby') { this.io.send(id, this.startMsg()); for (const p of this.players.values()) for (let i = 0; i < p.ops.length; i += 120) this.io.send(id, { t: 'op', id: p.id, ops: p.ops.slice(i, i + 120) }); this.io.send(id, this.phaseMsg()); } return;
    }
    const p = this.players.get(id); if (!p) return; const play = this.phase === 'prep' || this.phase === 'hunt';
    if (m.t === 's' && Array.isArray(m.v)) { const v = m.v, s = p.s, w = this.io.world(); if (!w) return; s.x = num(v[0], -w.W / 2, w.W / 2); s.y = num(v[1], 0, 8); s.z = num(v[2], -w.D / 2, w.D / 2); s.yaw = num(v[3], -1e4, 1e4); s.pitch = num(v[4], -2, 2); s.sh = SHAPES[v[5]] ? v[5] : 0; s.lk = v[6] ? 1 : 0; }
    if (m.t === 'op' && (play && p.role === 'hide' || this.phase === 'prep' && p.role === 'seek') && Array.isArray(m.ops)) { const ok = m.ops.slice(0, 200).filter(o => Array.isArray(o) && (o.length === 2 || o.length === 7 || o.length === 10) && o.every(Number.isFinite) && (o.length === 2 || o[5] <= 1200)); if (p.ops.length + ok.length > 12000) return; p.ops.push(...ok); this.all({ t: 'op', id, ops: ok }, id); }
    if (m.t === 'undo' && p.ops.length) { const k = p.ops.at(-1)[0]; p.ops = p.ops.filter(o => o[0] !== k); this.all({ t: 'undo', id }, id); }
    if (m.t === 'shot') this.shot(p, m);
    if (m.t === 'whistle' && this.phase === 'hunt' && p.role === 'hide' && Date.now() - (p.wh || 0) > 9000) { p.wh = Date.now(); p.bonus += 30; this.all({ t: 'whistle', id }); this.hear(p); }
    if (id === 'me') { // 部屋の持ち主だけの操作
      if (m.t === 'set') { for (const k in m.v) if (k in this.set) this.set[k] = m.v[k]; this.lobby(); }
      if (m.t === 'start') this.start(); if (m.t === 'end') { if (this.phase === 'result') this.toLobby(); else if (play) this.finish(); }
    }
  }
  lobby() { this.all({ t: 'lobby', set: this.set, phase: this.phase, open: this.open, ps: this.list.map(p => ({ id: p.id, name: p.name, score: p.score, role: p.role, bot: p.bot })) }); }

  start() {
    if (this.phase !== 'lobby') return; const S = this.set, humans = this.list.filter(p => !p.bot); for (const p of this.list) if (p.bot) this.players.delete(p.id);
    const want = Math.max(num(S.bots, 0, MAX), 2 - humans.length); for (let i = 0; i < want && this.players.size < MAX; i++) this.add('b' + (++this.bn), '', true);
    const ps = this.list, k = Math.max(1, Math.min(ps.length - 1, S.seekers || Math.round(ps.length / 4))), order = ps.map(p => ({ p, w: p.seeks + Math.random() * .9 + (this.practice && !p.bot ? (S.role === 'seek' ? -99 : S.role === 'hide' ? 99 : 0) : 0) })).sort((a, b) => a.w - b.w);
    order.forEach(({ p }, i) => { p.role = i < k ? 'seek' : 'hide'; if (i < k) p.seeks++; });
    this.phase = 'prep'; this.round++; this.end = Date.now() + S.prep * 1000; this.warned = false;
    const fresh = MAPS.filter(m => m.id !== this.pending), rare = fresh.filter(m => m.secret), others = rare.length && (Math.random() < SECRET || this.io.lucky) ? rare : fresh.filter(m => !m.secret), map = MAPS.find(m => m.id === S.map) || others[Math.floor(Math.random() * others.length)]; // ランダムは、前と同じマップを続けて選ばない
    for (const p of ps) { p.ops = []; p.first = p.role; p.out = 0; p.bonus = 0; p.got = 0; p.brain = null; p.fin = null; p.s = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, sh: 0, lk: 0 }; }
    this.pending = map.id; this.luck = Math.floor(Math.random() * 1e6); this.all(this.startMsg()); // 画面側がこの時点で世界を作る
    const w = this.io.world(); let a = 0, b = 0; for (const p of ps) { const L = p.role === 'seek' ? w.spawn.seek : w.spawn.hide, i = p.role === 'seek' ? a++ : b++, q = L[i % L.length], o = Math.floor(i / L.length) * .8; Object.assign(p.s, { x: q[0] + o, y: q[1], z: q[2], yaw: Math.atan2(-q[0], -q[2]) }); }
    this.all({ t: 'place', at: Object.fromEntries(ps.map(p => [p.id, [p.s.x, p.s.y, p.s.z, p.s.yaw]])) }); this.lobby(); this.all(this.phaseMsg());
  }
  startMsg() { return { t: 'start', round: this.round, map: this.pending, luck: this.luck, mode: this.set.mode, roles: Object.fromEntries(this.list.map(p => [p.id, p.role])) }; }
  phaseMsg() { return { t: 'phase', phase: this.phase, left: Math.max(0, this.end - Date.now()), res: this.res }; }
  shot(p, m) {
    if (this.phase !== 'hunt' || p.role !== 'seek' || Date.now() - (p.sh || 0) < 300 || !Array.isArray(m.to) || m.to.length !== 3 || !m.to.every(Number.isFinite)) return; p.sh = Date.now(); this.all({ t: 'shot', id: p.id, to: m.to });
    const q = this.players.get(m.hit); if (q?.role !== 'hide' || Math.hypot(q.s.x - p.s.x, q.s.z - p.s.z) > RANGE + 2) return;
    q.out = (Date.now() - this.t0) / 1000; q.fin = { ...q.s, ops: q.ops.length }; q.by = p.id; q.role = this.set.mode === 'spread' ? 'seek' : 'ghost'; p.got++; p.bonus += 100; q.brain = null; let at; // さがす側に変わる人は、さがす人の開始位置から始める(その場で大きくなると、物に埋まるため)
    if (q.role === 'seek') { const L = this.io.world().spawn.seek, [x, y, z] = L[Math.floor(Math.random() * L.length)]; at = [x, y, z, Math.atan2(-x, -z)]; Object.assign(q.s, { x, y, z, yaw: at[3], sh: q.s.sh - q.s.sh % N, lk: 0 }); }
    this.all({ t: 'caught', id: q.id, by: p.id, role: q.role, at }); this.lobby(); this.check();
  }
  check(left) {
    const hide = this.list.filter(p => p.role === 'hide'), seek = this.list.filter(p => p.role === 'seek');
    if (!hide.length || !seek.length) { if (this.phase === 'prep' && !left) return; this.finish(); return; }
    if (this.phase === 'hunt' && !this.list.some(p => !p.bot && (p.role === 'hide' || p.role === 'seek')) && this.end - Date.now() > 8000) { this.end = Date.now() + 8000; this.all(this.phaseMsg()); }
  }
  finish() {
    const alive = this.list.filter(p => p.role === 'hide'), total = this.set.hunt; const win = this.t0 && !alive.length ? 'seek' : 'hide';
    const rows = this.list.filter(p => p.first).map(p => {
      let g = p.bonus || 0; if (p.first === 'hide') g += p.role === 'hide' ? 200 : Math.round((p.out || 0) / total * 120); if (p.first === win) g += 50; p.score += g;
      return { id: p.id, name: p.name, first: p.first, safe: p.role === 'hide', out: Math.round(p.out || 0), got: p.got, gain: g, score: p.score, at: p.first === 'hide' ? (({ x, y, z, yaw, sh, lk }) => ({ x, y, z, yaw, sh, lk }))(p.fin || p.s) : null };
    });
    const n = rows.filter(r => r.at).length; this.phase = 'result'; this.t0 = 0; this.res = { win, rows }; this.end = Date.now() + Math.min(45, 6 + n * 4) * 1000; this.all(this.phaseMsg()); this.lobby();
  }
  toLobby() { this.phase = 'lobby'; for (const p of this.list) { p.role = 'wait'; p.first = null; if (p.bot) this.players.delete(p.id); } this.all({ t: 'phase', phase: 'lobby', left: 0 }); this.lobby(); }

  tick() {
    const now = performance.now(), dt = Math.min(.25, (now - this.last) / 1000); this.last = now; if (this.phase === 'lobby') { if (Date.now() - (this.hb || 0) > 5000) { this.hb = Date.now(); this.all({ t: 'hb' }); } return; }
    if (this.phase !== 'result') { for (const p of this.list) if (p.bot) this.think(p, dt); this.all({ t: 'w', left: Math.max(0, this.end - Date.now()), ps: this.list.map(({ id, s }) => [id, ...[s.x, s.y, s.z, s.yaw, s.pitch].map(v => Math.round(v * 1000) / 1000), s.sh, s.lk]) }); }
    if (this.phase === 'hunt') { const L = this.end - Date.now(); if (L < 30000 && Date.now() - (this.au || 0) > 10000) { this.au = Date.now(); for (const p of this.list) if (p.role === 'hide') { this.all({ t: 'whistle', id: p.id }); this.hear(p); } } }
    if (this.phase === 'hunt') for (const p of this.list) if (p.role === 'hide') { // 隙間の物音は、近くのCPUにも聞こえる
      const on = !!this.io.body(p.id)?.tight && rattling(this.end - Date.now(), p.id); if (on && !p.rat) for (const b of this.list) if (b.bot && b.role === 'seek' && b.brain && Math.hypot(b.s.x - p.s.x, b.s.z - p.s.z) < 4 && Math.random() < .3) { b.brain.path = this.io.world().path(b.s.x, b.s.z, p.s.x, p.s.z); b.brain.look = 0; } p.rat = on; }
    if (Date.now() < this.end) return;
    if (this.phase === 'prep') { this.phase = 'hunt'; this.t0 = Date.now(); this.au = 0; this.end = Date.now() + this.set.hunt * 1000; this.all(this.phaseMsg()); this.check(); } else if (this.phase === 'hunt') this.finish(); else if (this.phase === 'result') this.toLobby();
  }

  // ---- CPU ----
  hear(p) { for (const b of this.list) if (b.bot && b.role === 'seek' && b.brain && Math.random() < .35) { b.brain.path = this.io.world().path(b.s.x, b.s.z, p.s.x + (Math.random() - .5) * 5, p.s.z + (Math.random() - .5) * 5); b.brain.look = 0; } }
  /** 体の真ん中 */
  mid(q) { const u = this.io.body(q.id)?.up, h = SHAPES[q.s.sh].half[1]; return new THREE.Vector3(q.s.x, q.s.y, q.s.z).addScaledVector(u || new THREE.Vector3(0, 1, 0), h); }
  follow(p, B, v, dt) {
    const q = B.path?.[0]; if (!q) return false; const dx = q[0] - p.s.x, dz = q[1] - p.s.z, d = Math.hypot(dx, dz); if (d < .12) { B.path.shift(); return B.path.length > 0; }
    const k = Math.min(1, v * dt / d); p.s.x += dx * k; p.s.z += dz * k; p.s.y = this.io.world().ground(p.s.x, p.s.z, p.role === 'seek' ? .3 : WIDE, p.s.y, .36); const a = Math.atan2(dx, dz); p.s.yaw += Math.atan2(Math.sin(a - p.s.yaw), Math.cos(a - p.s.yaw)) * Math.min(1, dt * 9); return true;
  }
  think(p, dt) {
    const w = this.io.world(), B = p.brain ||= { t: 0, sus: new Map(), look: 0, tank: 6 }; B.t += dt; const pick = a => a[Math.floor(Math.random() * a.length)];
    if (p.role === 'hide') {
      if (!B.goal) { // 壁ぎわの場所を選ぶ
        for (let i = 0; i < 60; i++) { const [x, z] = w.at(pick(w.open)), wall = w.wall({ x, y: w.ground(x, z, WIDE, 0, .36), z }, .18, .75); if ((wall || i > 50) && !this.list.some(o => o !== p && o.role === 'hide' && (Math.hypot(o.s.x - x, o.s.z - z) < 2 || o.brain?.goal && Math.hypot(o.brain.goal[0] - x, o.brain.goal[1] - z) < 2.5))) { B.goal = [x, z]; B.wall = wall; break; } } B.goal ||= w.at(pick(w.open)); B.path = w.path(p.s.x, p.s.z, ...B.goal); B.sh = B.wall ? pick([0, 1, 2, 3, 3, 4, 7, 8]) : pick([3, 5, 6]); B.sh += N * Math.floor(Math.random() * TYPES.length);
      }
      if (!B.set) { if (!this.follow(p, B, 2.7, dt) && B.t > .5) { B.set = true; const s = SHAPES[B.sh], a = B.wall; p.s.sh = B.sh; p.s.lk = 1; if (a) { p.s.x -= a.nx * (a.dist - s.half[2] - .002); p.s.z -= a.nz * (a.dist - s.half[2] - .002); p.s.yaw = Math.atan2(a.nx, a.nz); p.s.y = this.io.world().ground(p.s.x, p.s.z, .024, p.s.y); } B.eye = a ? new THREE.Vector3(p.s.x + a.nx * 2, p.s.y + .7, p.s.z + a.nz * 2) : new THREE.Vector3(p.s.x, p.s.y + 2, p.s.z + .3); B.left = 260; B.skill = 4 + Math.random() * 20; } return; }
      if (B.left > 0) { // うしろの景色の色を読んで、すこしずつ塗る
        const ops = [], d = new THREE.Vector3(); for (const { p: q, l } of facing(p.s, B.eye, 9)) { d.copy(q).sub(B.eye).normalize(); const c = w.color(q.clone().addScaledVector(d, .001), d).rgb.map(v => Math.max(0, Math.min(255, Math.round(v + (Math.random() - .5) * B.skill)))), col = c[0] << 16 | c[1] << 8 | c[2]; if (B.left === 260) ops.push([1, col]); ops.push([2, p.s.sh, ...l.map(v => Math.round(v * 10000)), B.left > 150 ? 570 : 252, col]); B.left -= B.left === 260 ? 2 : 1; }
        p.ops.push(...ops); this.all({ t: 'op', id: p.id, ops });
      } return;
    }
    if (p.role !== 'seek' || this.phase !== 'hunt') return;
    B.tank = Math.min(6, B.tank + dt / 2.5); const eye = new THREE.Vector3(p.s.x, p.s.y + (p.s.sh % N === BELLY ? PRONE : EYE), p.s.z); B.look -= dt; B.cool = (B.cool || 0) - dt;
    if (B.look <= 0) {
      B.look = .4; B.target = null; let top = 1;
      for (const q of this.list) { if (q.role !== 'hide') continue; const t = this.mid(q).sub(eye), D = t.length(); t.divideScalar(D); const see = D < 5.5 && t.x * Math.sin(p.s.yaw) + t.z * Math.cos(p.s.yaw) > .3 && w.cast(eye, t, D - .06) >= D - .07; let s = B.sus.get(q.id) || 0;
        if (see) { const body = this.io.body(q.id), fit = body ? blend(w, body, q.s, eye, 10) : 50; s += (q.s.lk ? Math.max(.03, (96 - fit) / 100) ** 2 : .6) * (1.4 - D / 5.5) * .2 * LEVEL[this.set.level]; } else s *= .975; B.sus.set(q.id, s); if (s > top) { top = s; B.target = q; } }
    }
    if (B.target?.role === 'hide') {
      const q = B.target, dx = q.s.x - p.s.x, dz = q.s.z - p.s.z, a = Math.atan2(dx, dz), e = Math.atan2(Math.sin(a - p.s.yaw), Math.cos(a - p.s.yaw)); p.s.yaw += e * Math.min(1, dt * 6);
      if (Math.abs(e) < .12 && B.cool <= 0 && B.tank >= 1) { B.cool = .9; B.tank--; const h = Math.random() < .55, j = h ? 0 : .4; const m = this.mid(q); this.shot(p, { to: [m.x + j, m.y, m.z + j], hit: h ? q.id : null }); if (!h) B.sus.set(q.id, .8); } return;
    }
    if (B.path?.length) p.s.sh = 0; if (!this.follow(p, B, 2.9, dt)) { B.rest = (B.rest ?? 1.2) - dt; p.s.yaw += dt * 1.6; if (B.low) p.s.sh = BELLY; if (B.rest < 0) { B.rest = .6 + Math.random() * 1.6; B.low = Math.random() < .3; B.path = w.path(p.s.x, p.s.z, ...w.at(pick(w.open))); } }
  }
}
