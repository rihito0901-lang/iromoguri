// 画面、操作、描画。ゲームの進行は host.js の審判から届くメッセージに従う
import * as THREE from '../vendor/three.module.min.js';
import { clock } from './water.js';
import { World } from './world.js';
import { Body, N, BELLY, WIDE, STEP, SEEK, high, TW, tilt, reach, SHAPES, TYPES, POSES, icon, facing, rattling } from './body.js';
import { MAPS, mapById } from './maps/index.js';
import { Host, RANGE, EYE, PRONE } from './host.js';
import { heldBucket } from './bucket.js';
import * as net from './net.js';
import * as shadow from './shadow.js';
import * as fude from './fudeyoke.js';
import { sfx, unlock, setSong, setMuted, isMuted } from './audio.js';

const $ = id => document.getElementById(id), B = document.body, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const V = (x, y, z) => new THREE.Vector3(x, y, z), ORANGE = 0xff8a3c;

let G = null; // いま居る部屋

// ---- 描画 ----
const gl = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' }); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(65, 1, .012, 120); scene.add(cam); let ratio = Math.min(devicePixelRatio || 1, 2);
function resize() { const w = innerWidth, h = innerHeight; gl.setPixelRatio(ratio); gl.setSize(w, h, false); cam.aspect = w / h; cam.fov = (w < h ? 74 : 60) * (G?.zoom ? .38 : 1); cam.near = G?.role === 'seek' ? .03 : .012; cam.updateProjectionMatrix(); /* near が大きいほど、遠くの面の前後がはっきり決まる */ } addEventListener('resize', resize); resize();
// さがす人の手とバケツ(js/bucket.js)。壁や床に刺さらないよう、小さくして目の近くに置く
const ladle = heldBucket(ORANGE); ladle.scale.setScalar(.3); ladle.visible = false; cam.add(ladle);

let world = null, bodies = new Map();
const self = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, sh: 0, lk: 0, vy: 0 }, view = { yaw: 0, pitch: .3, dist: 1.5 };
function loadWorld(id, luck) { if (world) { scene.remove(world.group); world.dispose(); } world = new World(mapById(id), luck); world.side(0, 0, 0, 1, 0); scene.add(world.group); gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true; // マップの影は動かないので1度だけ焼く。人の影は shadow.js
  setSong(world.def.song); scene.background = world.sky; scene.fog = new THREE.Fog(world.sky, ...world.def.fog); }
function clearBodies() { for (const b of [...bodies.values(), ...demo]) b.dispose(); bodies.clear(); demo = []; } // demo = タイトルの飾りの人。残しておくと、対戦のマップにも立ってしまう
function bodyOf(id) { let b = bodies.get(id); if (!b) { b = new Body(); b.cur = { x: 0, y: 0, z: 0, yaw: 0, sh: 0, lk: 0 }; b.to = { ...b.cur }; bodies.set(id, b); scene.add(b.root); } return b; }

// 水しぶき
const drops = [], dropGeo = new THREE.SphereGeometry(.05, 6, 5), dropMat = new THREE.MeshBasicMaterial({ color: 0x8fe6f0 });
function splash(p, n = 16, f = 1) { for (let i = 0; i < n && drops.length < 140; i++) { const m = new THREE.Mesh(dropGeo, dropMat); m.position.copy(p); m.v = V((Math.random() - .5) * 4 * f, Math.random() * 3.4 * f, (Math.random() - .5) * 4 * f); m.life = .5 + Math.random() * .3; scene.add(m); drops.push(m); } }
function stepDrops(dt) { for (let i = drops.length; i--;) { const m = drops[i]; m.life -= dt; m.v.y -= 11 * dt; m.position.addScaledVector(m.v, dt); m.scale.setScalar(Math.max(.1, m.life * 1.6)); if (m.life < 0) { scene.remove(m); drops.splice(i, 1); } } }

// ---- 画面のお知らせ ----
let bt, tt; function banner(s, ms = 2200) { $('banner').textContent = s; $('banner').classList.add('on'); clearTimeout(bt); bt = setTimeout(() => $('banner').classList.remove('on'), ms); }
function toast(s, ms = 2600) { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), ms); }
function feed(s) { const p = document.createElement('p'); p.textContent = s; $('feed').append(p); while ($('feed').children.length > 4) $('feed').firstChild.remove(); setTimeout(() => p.remove(), 5000); }
const status = s => { $('status').textContent = s || ''; }, screen = s => { B.dataset.screen = s; };
const nameOf = id => G?.ps.find(p => p.id === id)?.name || 'だれか';
function role(r) { if (!G) return; G.role = r; if (painting) paintMode(false); G.zoom = false; $('zoom').classList.remove('on'); $('prone').classList.remove('on'); resize(); B.dataset.role = r; ladle.visible = false; }

// ---- 部屋 ----
function enter(o) { G = { id: null, ps: [], phase: 'lobby', role: 'wait', end: 0, set: {}, ...o }; B.classList.toggle('guest', !G.host); B.dataset.phase = 'lobby'; G.heard = Date.now(); }
function leave(msg) { const g = G; G = null; g?.host?.close(); g?.server?.close(); g?.link?.close(); clearBodies(); screen('title'); B.dataset.role = B.dataset.phase = ''; paintMode(false); document.exitPointerLock?.(); titleScene(); status(msg); history.replaceState?.(null, '', location.pathname); }
function makeHost(o) {
  const local = { lucky: /[?&]himitsu/.test(location.search), /* 確認用: ?himitsu をつけると「ランダム」が必ず秘密のマップになる */ world: () => world, body: id => bodies.get(id), send: (id, m) => id === 'me' ? onMsg(JSON.parse(JSON.stringify(m))) : G?.server?.send(id, m) };
  const host = new Host(local, o); enter({ host, open: o.open, practice: o.practice, code: o.code }); G.send = m => host.recv('me', JSON.parse(JSON.stringify(m))); return host;
}
async function createRoom(code, open) {
  const inbox = { recv: (i, m) => G?.host?.recv(i, m), leave: i => G?.host?.leave(i) }; const server = await net.serve(code, inbox, () => toast('受付が切れました。新しい人は入れません'));
  makeHost({ open, code }); G.server = server; G.send({ t: 'join', name: $('name').value }); if (open) G.send({ t: 'set', v: { bots: 3 } }); screen('lobby'); return true;
}
function joinRoom(code) {
  return new Promise(async (ok, ng) => {
    let link, inn = false; try {
      link = await net.join(code, m => { if (m.t === 'no' && !inn) { link.close(); if (m.why !== 'version') return ok(null); const e = new Error('version'); e.ver = m.ver; return ng(e); } if (m.t === 'no') { if (G?.link === link) leave('部屋を作った人が、部屋を閉じました'); return; } if (m.t === 'hi') { inn = true; enter({ link, code, id: m.id, open: code.startsWith('PUB') }); G.send = link.send; G.id = m.id; screen('lobby'); ok(true); return; } if (inn && G?.link === link) onMsg(m); }, () => { if (G?.link === link) rejoin(); });
      link.send({ t: 'join', name: $('name').value, ver: net.VERSION }); setTimeout(() => { if (!inn) { link.close(); ng(new Error('timeout')); } }, 9000);
    } catch (e) { ng(e); }
  });
}
/** コードの部屋に入る。見つからない間は、あきらめるまで試し続ける */
let seek = 0; const findRoom = (code, wait) => { const n = ++seek; $('stop').hidden = false; return net.search(joinRoom, code, wait, () => { if (n === seek) status('部屋をさがしています… 作った人が、いろもぐりの画面に戻ると入れます'); }, () => n !== seek).finally(() => { $('stop').hidden = true; }); };
const enterRoom = (code, wait = 60000) => go('部屋に入っています…', async () => { if (await findRoom(code, wait) === null) throw new Error('packed'); });
/** 接続が切れたら、同じ部屋へ入り直す */
function rejoin() { const c = G.code, open = G.open; leave('部屋との接続が切れました'); if (!open) enterRoom(c, 30000); }
const WHY = { 'peer-unavailable': '部屋が見つかりません。コードと、作った人が「いろもぐり」の画面を開いたままか、確かめてください', full: 'いまは空いている部屋がありません', packed: 'その部屋は満員です', stop: 'やめました', hostold: '部屋を作った人のページが古いようです。ページを読み込み直して、部屋を作り直してもらってください' };
let busy = false; async function go(label, f) { if (busy) return; busy = true; unlock(); store.set('iro.name', $('name').value); status(label); try { await f(); status(''); } catch (e) { console.warn(e); if (e.message === 'version') { status(e.ver > net.VERSION ? '新しい版を読み込んでいます…' : WHY.hostold); if (e.ver > net.VERSION && !await net.refresh()) status('このページが古いようです。読み込み直してから、もう一度入ってください'); } else status(WHY[e.type] || WHY[e.message] || 'つながりませんでした。電波を確かめて、もう一度試してください'); } busy = false; }

function onMsg(m) {
  if (!G) return; G.heard = Date.now();
  if (m.t === 'hi') G.id = m.id;
  if (m.t === 'lobby') { G.ps = m.ps; G.set = m.set; if (m.phase === 'lobby') drawLobby(); drawCount(); }
  if (m.t === 'start') {
    loadWorld(m.map, m.luck); clearBodies(); G.mode = m.mode; G.roles = m.roles; G.tank = 6; G.zoom = false; G.stroke = 10; for (const id in m.roles) { const b = bodyOf(id), sk = m.roles[id] === 'seek'; b.reset(sk ? ORANGE : undefined); b.setSeeker(sk); b.setShape(id === G.id ? bodyType * N : 0); b.role = m.roles[id]; }
    Object.assign(self, { sh: bodyType * N, lk: 0, vy: 0, pitch: 0 }); role(m.roles[G.id] || 'ghost'); screen('play'); $('feed').textContent = ''; setShapeUI(); lockUI(); jam = 0; keepAwake();
  }
  if (m.t === 'place') { for (const id in m.at) { const [x, y, z, yaw] = m.at[id], b = bodyOf(id); Object.assign(b.cur, { x, y, z, yaw }); Object.assign(b.to, { x, y, z, yaw }); if (id === G.id) { Object.assign(self, { x, y, z, yaw }); view.yaw = yaw; view.pitch = .25; view.dist = 1.7; } } }
  if (m.t === 'phase') setPhase(m);
  if (m.t === 'w') { G.end = Date.now() + m.left; for (const [id, x, y, z, yaw, pitch, sh, lk] of m.ps) if (id !== G.id && bodies.has(id)) Object.assign(bodies.get(id).to, { x, y, z, yaw, pitch, sh, lk }); }
  if (m.t === 'op') { const b = bodies.get(m.id); if (b && m.id !== G.id) m.ops.forEach(o => b.apply(o)); }
  if (m.t === 'undo') { const b = bodies.get(m.id); if (b) { b.snaps = []; b.undo(); } }
  if (m.t === 'shot') { const p = V(...m.to); splash(p, 14); if (m.id !== G.id) sfx('splash', near(p)); }
  if (m.t === 'whistle') { const b = bodies.get(m.id); if (b) { const p = V(b.cur.x, b.cur.y + .5, b.cur.z), d = p.clone().sub(cam.position), r = V(1, 0, 0).applyQuaternion(cam.quaternion); sfx('whistle', Math.max(.12, near(p)), clamp(d.normalize().dot(r), -1, 1)); if (m.id === G.id) toast('ないてしまった!'); } }
  if (m.t === 'caught') {
    const b = bodies.get(m.id); feed(`${nameOf(m.by)} が ${nameOf(m.id)} を見つけた`); if (b) { splash(V(b.cur.x, b.cur.y + .12, b.cur.z), 30, .7); b.role = m.role; if (m.role === 'seek') { b.setSeeker(true); if (m.at) { const [x, y, z, yaw] = m.at, o = { x, y, z, yaw, sh: b.cur.sh - b.cur.sh % N, lk: 0 }; Object.assign(b.cur, o); Object.assign(b.to, o); b.lean = b.to2 = null; b.sink = b.low = 0; } } else b.root.visible = false; } sfx('caught', m.by === G.id || m.id === G.id ? 1 : .5);
    if (m.id === G.id) { banner(m.role === 'seek' ? '見つかった! さがす側へ' : '見つかった!'); self.lk = 0; self.sh = bodyType * N; role(m.role); lockUI(); view.pitch = m.role === 'seek' ? 0 : .3; if (m.at) { Object.assign(self, { x: m.at[0], y: m.at[1], z: m.at[2], yaw: m.at[3], vy: 0 }); view.yaw = m.at[3]; } if (m.role === 'ghost') G.watch = m.by; } else if (m.by === G.id) banner('みつけた!', 1200); drawCount();
  }
  if (m.t === 'bye') { bodies.get(m.id)?.dispose(); bodies.delete(m.id); feed(`${m.name} が出ました`); }
}
const near = p => clamp(1.1 - p.distanceTo(cam.position) / 20, 0, 1);
const UP = V(0, 1, 0), mid = b => V(b.cur.x, b.cur.y, b.cur.z).addScaledVector(b.up, SHAPES[b.cur.sh].half[1]); // 体の真ん中
/** 足もとの面を調べ、体の傾き(slope)と、面に足をつけるために下げる量(low)を決める */
function footing(b) {
  const c = b.cur, air = c.y - world.ground(c.x, c.z, WIDE, c.y) > .02, out = (x, z) => reach(c.sh, c.yaw, x, z); b.slope = world.slope(c, c.lk ? out : null);
  b.low = b.slope?.foot ? clamp(world.rest(c, b.slope.n, out), -.03, .15) : air ? 0 : clamp(world.sink(c, c.yaw, c.sh % N), -.02, .1);
  for (const q of world.pools) if (Math.abs(c.y - q.y) < .5 && c.x > q.x0 - .5 && c.x < q.x1 + .5 && c.z > q.z0 - .5 && c.z < q.z1 + .5) { // 体のどこも、水の中には入れない
    const W = points(b); let y = 9; for (let i = 0; i < W.length; i += 3) if (W[i] > q.x0 && W[i] < q.x1 && W[i + 2] > q.z0 && W[i + 2] < q.z1) y = Math.min(y, W[i + 1]); if (y < q.y - .01) b.low -= Math.min(.3, q.y - .01 - y);
  }
}
/** いまの姿勢での、体の表面の点(世界座標) */
function points(b) {
  const P = SHAPES[b.cur.sh].pos, W = new Float32Array(P.length), p = V(0, 0, 0), q = tilt(b.up).multiply(new THREE.Quaternion().setFromAxisAngle(UP, b.cur.yaw));
  for (let i = 0; i < P.length; i += 3) { p.set(P[i], P[i + 1], P[i + 2]).applyQuaternion(q); W[i] = p.x + b.cur.x; W[i + 1] = p.y + b.cur.y - (b.low || 0); W[i + 2] = p.z + b.cur.z; } return W;
}
function setPhase(m) {
  const was = G.phase; G.phase = B.dataset.phase = m.phase; G.end = Date.now() + m.left; if (was === m.phase) return; $('here').hidden = true;
  if (m.phase === 'prep') { fude.restart(); if (G.role !== 'seek') banner(G.role === 'hide' ? 'かくれよう!' : '観戦中'); sfx('go'); if (G.role === 'hide') toast(`${world.def.name}。場所を決めて「ぬる」で体に色をつけよう`, 4500); }
  if (m.phase === 'hunt') { if (G.role === 'seek') { paintMode(false); view.yaw = self.yaw; takeSkin(); } banner('さがせ!'); sfx('go'); view.pitch = G.role === 'seek' ? 0 : view.pitch; }
  if (m.phase === 'result') { document.exitPointerLock?.(); paintMode(false); showResult(m.res); }
  if (m.phase === 'lobby') { clearBodies(); screen('lobby'); drawLobby(); }
}
function drawCount() { const h = G.ps.filter(p => p.role === 'hide').length, s = G.ps.filter(p => p.role === 'seek').length; $('count').textContent = `かくれ ${h} / さがす ${s}`; }

// ---- ロビー ----
const OPTS = [['mode', 'ルール', [['normal', 'ふつう'], ['spread', 'ふえおに']]], ['prep', '準備時間', [[45, '45秒'], [60, '60秒'], [90, '90秒'], [120, '2分'], [180, '3分']]], ['hunt', 'さがす時間', [[60, '1分'], [90, '90秒'], [120, '2分'], [180, '3分'], [240, '4分'], [300, '5分'], [360, '6分']]], ['seekers', 'さがす人数', [[0, 'おまかせ'], [1, '1人'], [2, '2人'], [3, '3人']]], ['bots', 'CPU', Array.from({ length: 10 }, (_, i) => [i, i ? `${i}体` : 'なし'])], ['level', 'CPUの強さ', [['easy', 'よわい'], ['normal', 'ふつう'], ['hard', 'つよい']]], ['role', '自分の役', [['auto', 'おまかせ'], ['hide', 'かくれる'], ['seek', 'さがす']]]];
// マップ選びは1枚ずつ。数が増えても、下の設定の位置は変わらない
const OPEN = MAPS.filter(m => !m.secret), CHOICES = [...OPEN.map(m => m.id), 'random'], // 秘密のマップは「ランダム」でだけ出る
  turnMap = d => { if (!G?.host) return; sfx('tap'); const n = CHOICES.length; G.send({ t: 'set', v: { map: CHOICES[(CHOICES.indexOf(G.set.map) + d + n) % n] } }); };
$('mapl').onclick = () => turnMap(-1); $('mapr').onclick = () => turnMap(1);
const photo = m => { const i = new Image(); i.src = `img/${m.id}.jpg`; i.alt = ''; i.draggable = false; i.decode?.().catch(() => {}); return i; };
$('cards').append(...CHOICES.map(id => { const c = document.createElement('div'); c.dataset.id = id; if (id === 'random') { c.style.gridTemplateColumns = `repeat(${Math.ceil(OPEN.length / 2)},minmax(0,1fr))`; for (const m of OPEN) { const i = document.createElement('i'); i.style.backgroundImage = `url(img/${m.id}.jpg)`; i.style.backgroundPosition = m.thumb || '50% 75%'; c.append(i); } } else c.append(photo(mapById(id))); return c; })); // ランダムは、全部のマップの見どころ(thumb = 写真の中の位置)を2段に並べる
{ let x0 = null; const c = $('cards'); c.onpointerdown = e => { x0 = e.clientX; }; c.onpointerup = e => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) turnMap(e.clientX < x0 ? 1 : -1); x0 = null; }; c.onpointercancel = () => { x0 = null; }; }
function drawMap() { const id = G.set.map, rnd = id === 'random'; $('lobby').style.backgroundImage = rnd ? '' : `url(img/${id}.jpg)`; for (const c of $('cards').children) c.hidden = c.dataset.id !== id; $('cards').classList.toggle('random', rnd); $('mapname').textContent = rnd ? 'ランダム' : mapById(id).name; $('mapno').textContent = `${CHOICES.indexOf(id) + 1} / ${CHOICES.length}`; }
$('opts').append(...OPTS.map(([k, t, L]) => { const l = document.createElement('label'), s = document.createElement('select'); l.textContent = t; s.id = 'o-' + k; L.forEach(([v, n]) => s.add(new Option(n, v))); s.onchange = () => G.send({ t: 'set', v: { [k]: typeof L[0][0] === 'number' ? +s.value : s.value } }); l.append(s); return l; }));
function drawLobby() {
  const secret = !G.practice && !G.open; $('roomname').textContent = G.practice ? 'ひとり練習' : G.open ? 'だれでも部屋' : '部屋コード'; $('roomname').classList.toggle('small', secret); $('roomcode').hidden = !secret; if (secret && $('roomcode').dataset.c !== G.code) { $('roomcode').dataset.c = G.code; $('roomcode').ariaLabel = `部屋コード ${G.code}`; $('roomcode').replaceChildren(...[...G.code].map(c => { const e = document.createElement('span'); e.textContent = c; return e; })); } $('invite').hidden = G.practice || G.open; $('stay').hidden = !G.host || G.practice; $('o-role').parentNode.hidden = !G.practice;
  $('members').replaceChildren(...G.ps.filter(p => !p.bot).map(p => { const l = document.createElement('li'); l.textContent = p.name + (p.score ? ` ${p.score}点` : ''); l.className = p.id === G.id ? 'me' : ''; return l; }));
  drawMap(); for (const [k] of OPTS) $('o-' + k).value = G.set[k];
}
$('invite').onclick = async () => { const url = `${location.origin}${location.pathname}?r=${G.code}&openExternalBrowser=1`; // LINEで開いたときに、SafariやChromeで開かせる印
  try { if (navigator.share) await navigator.share({ title: 'いろもぐり', text: `いろもぐりで遊ぼう! 部屋コード ${G.code}`, url }); else { await navigator.clipboard.writeText(url); $('invite').textContent = 'コピーしました'; setTimeout(() => $('invite').textContent = '招待リンク', 1800); } } catch {} };
$('start').onclick = () => { unlock(); if ($('start').disabled) return; $('start').disabled = true; $('start').textContent = 'マップを作っています…'; setTimeout(() => { $('start').disabled = false; $('start').textContent = 'はじめる'; G?.send({ t: 'start' }); }, 60); }; // 文字が出てから作り始める

// ---- 結果発表 ----
function showResult(r) {
  if (!r) return; const mine = r.rows.find(x => x.id === G.id); $('rtitle').textContent = r.win === 'hide' ? 'かくれる側の勝ち' : 'さがす側の勝ち'; sfx(!mine || mine.first === r.win ? 'win' : 'lose'); const rows = [...r.rows].sort((a, b) => b.score - a.score);
  $('rows').replaceChildren(...rows.map(x => { const l = document.createElement('li'); l.dataset.id = x.id; [x.name, x.first === 'seek' ? `${x.got}人みつけた` : x.safe ? 'かくれきった' : `${x.out}秒で発見`, `+${x.gain} 計${x.score}`].forEach(s => { const e = document.createElement('span'); e.textContent = s; l.append(e); }); return l; }));
  G.tour = r.rows.filter(x => x.at); G.ti = -1; G.tt = 0; ladle.visible = false; $('here').hidden = true;
  for (const b of bodies.values()) b.root.visible = false; for (const x of G.tour) { const b = bodyOf(x.id); Object.assign(b.cur, x.at, { lk: x.at.lk ?? 1 }); Object.assign(b.to, b.cur); b.root.visible = true; b.setSeeker(false); b.setShape(x.at.sh); b.show = false; footing(b); b.up.copy(b.slope?.n || UP); b.sink = b.low; }
}
function tour(dt) {
  if (!G.tour?.length) return; G.tt -= dt; if (G.tt <= 0) {
    G.ti = (G.ti + 1) % G.tour.length; G.tt = 4; const x = G.tour[G.ti], a = x.at, s = SHAPES[a.sh], o = V(a.x, a.y + Math.max(.08, s.half[1]), a.z); let best = 0, by = a.yaw;
    for (let i = 0; i < 12; i++) { const y = a.yaw + i * Math.PI / 6, d = world.cast({ x: o.x + Math.sin(y) * .08, y: o.y, z: o.z + Math.cos(y) * .08 }, { x: Math.sin(y), y: .12, z: Math.cos(y) }, 5) + Math.cos(i * Math.PI / 6) * 2; if (d > best) { best = d; by = y; } }
    const at = (D, up) => V(clamp(o.x + Math.sin(by) * D, -world.W / 2 + .05, world.W / 2 - .05), o.y + up, clamp(o.z + Math.cos(by) * D, -world.D / 2 + .05, world.D / 2 - .05)), D = clamp(best - .2, .4, 2.6); G.shot = { p: at(D, s.lie ? 1.2 : .55), near: at(Math.min(1.1, D), s.lie ? .9 : .22), o }; $('rname').textContent = `${x.name} はどこ?`; bodies.get(x.id).show = false; for (const l of $('rows').children) l.classList.toggle('now', l.dataset.id === x.id);
  }
  const x = G.tour[G.ti], b = bodies.get(x.id); if (b && !b.show && G.tt < 2.4) { b.show = true; $('rname').textContent = `ここ! ${x.name}(${x.safe ? 'かくれきった' : `${x.out}秒で発見`})`; sfx('pick'); }
  cam.position.lerp(b?.show ? G.shot.near : G.shot.p, G.tt > 3.95 ? 1 : .09); cam.lookAt(G.shot.o);
  const h = $('here'); h.hidden = !b?.show; if (b?.show) { cam.updateMatrixWorld(); const p = mid(b).project(cam); h.style.left = `${(p.x + 1) / 2 * innerWidth}px`; h.style.top = `${(1 - p.y) / 2 * innerHeight}px`; } // 動かさずに、まるで場所だけを示す
}
$('rnext').onclick = $('skip').onclick = () => G?.send({ t: 'end' });
$('nextw').onclick = () => { const L = G.ps.filter(p => p.id !== G.id && (p.role === 'hide' || p.role === 'seek')); if (L.length) G.watch = L[(L.findIndex(p => p.id === G.watch) + 1) % L.length].id; };

// ---- 操作 ----
const keys = new Set(), stick = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, ptr = new Map(); let painting = false, fixed = false, tool = 'brush', color = 0xe8b070, radius = .018, last = null, pend = [], pinch = 0;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), aim = e => { ndc.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(ndc, cam); };
const waiting = () => G?.role === 'seek' && G.phase === 'prep'; // さがす人の待ち時間
function paintMode(v) { if (v && G?.role !== 'hide' && !waiting()) return; if (v && !painting && (!fixed || waiting())) { view.yaw = self.yaw + Math.PI; view.pitch = SHAPES[self.sh].lie ? 1 : .12; view.dist = waiting() ? 1.7 : .85; } painting = v; last = null; B.classList.toggle('painting', v); if (!v) $('picker').style.display = 'none'; }
function stamp(p, q) { const b = bodies.get(G.id), l = b.mesh.worldToLocal(p.clone()), n = v => Math.round(v * 10000), op = [G.stroke, self.sh, n(l.x), n(l.y), n(l.z), n(radius), color]; if (q) { const m = b.mesh.worldToLocal(q.clone()); op.push(n(m.x), n(m.y), n(m.z)); } b.apply(op); pend.push(op); }
function brush(e) {
  const b = bodies.get(G.id); if (!b || b.t < 1) return false; aim(e); const h = ray.intersectObject(b.mesh, false)[0]; if (!h) { last = null; return false; }
  if (!last) stamp(h.point); else if (last.distanceTo(h.point) < Math.max(.0006, radius * .2)) return true; else stamp(last, h.point); last = h.point.clone(); return true;
}
function pick(e, done) { aim(e); const c = world.color(ray.ray.origin, ray.ray.direction).rgb, P = $('picker'); P.style.cssText = `display:block;left:${e.clientX}px;top:${e.clientY}px;background:rgb(${c.join()})`; if (done) { P.style.display = 'none'; setColor(c[0] << 16 | c[1] << 8 | c[2], true); setTool('brush'); sfx('pick'); } }
const cv = $('view');
cv.addEventListener('pointerdown', e => {
  unlock(); if (!G || B.dataset.screen !== 'play' || G.phase === 'result') return; document.activeElement?.blur?.(); try { cv.setPointerCapture(e.pointerId); } catch {} const p = { x: e.clientX, y: e.clientY, mode: 'look' }; ptr.set(e.pointerId, p);
  if (painting) { if (ptr.size === 2 && fixed) { p.mode = 'none'; return; } if (ptr.size === 2) { for (const q of ptr.values()) q.mode = 'pinch'; pinch = 0; last = null; $('picker').style.display = 'none'; return; } if (tool === 'pick') { p.mode = 'pick'; pick(e); return; } bodies.get(G.id)?.snapshot(); G.stroke++; last = null; if (brush(e) || fixed) p.mode = 'brush'; else bodies.get(G.id)?.snaps.pop(); return; }
  if (e.pointerType !== 'mouse' && e.clientX < innerWidth * .45 && stick.id === null && (G.role === 'hide' || G.role === 'seek')) { p.mode = 'stick'; Object.assign(stick, { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 }); $('stick').style.cssText = `display:block;left:${e.clientX}px;top:${e.clientY}px`; }
  else if (e.pointerType === 'mouse' && G.role === 'seek' && G.phase === 'hunt') { if (document.pointerLockElement === cv) shoot(); else { const r = cv.requestPointerLock?.(); r?.catch?.(() => {}); } }
});
function look(dx, dy, k = .0052) { if (G.zoom) k *= .4; const eye = G.role === 'seek' && !painting, s = eye ? 1 : -1; view.yaw -= dx * k; view.pitch = clamp(view.pitch + dy * k * -s, eye ? -1.4 : -.35, 1.35); }
cv.addEventListener('pointermove', e => {
  if (!G) return; if (document.pointerLockElement === cv) return look(e.movementX, e.movementY, .0026); const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (p.mode === 'stick') { const x = e.clientX - stick.ox, y = e.clientY - stick.oy, l = Math.hypot(x, y), k = Math.min(1, l / 48) / (l || 1); stick.x = x * k; stick.y = y * k; $('stick').firstChild.style.transform = `translate(${stick.x * 42}px,${stick.y * 42}px)`; }
  if (p.mode === 'look') look(dx, dy); if (p.mode === 'brush') for (const q of e.getCoalescedEvents?.().slice(-4) || [e]) brush(q); if (p.mode === 'pick') pick(e);
  if (p.mode === 'pinch' && ptr.size > 1) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) view.dist = clamp(view.dist * pinch / d, .16, 4); pinch = d; look(dx / 2, dy / 2); }
});
const up = e => { const p = ptr.get(e.pointerId); if (!p) return; ptr.delete(e.pointerId); if (p.mode === 'pick' && G && painting) pick(e, e.type === 'pointerup'); if (p.mode === 'stick') { stick.id = null; stick.x = stick.y = 0; $('stick').style.display = 'none'; } last = null; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', e => { view.dist = clamp(view.dist * (1 + e.deltaY * .001), .16, 4); }, { passive: true });
for (const n of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => { if (B.dataset.screen === 'play' && !e.target.closest('#rows,dialog,input')) e.preventDefault(); }, { passive: false });
addEventListener('keydown', e => { if (!G || B.dataset.screen !== 'play' || /INPUT|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return; if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); if (!e.repeat) { if (e.code === 'KeyF') toggleLock(); if (e.code === 'KeyE') paintMode(!painting); if (e.code === 'KeyC') prone(); if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey)) undo(); if (/^Digit[1-9]$/.test(e.code)) shapeTo(self.sh - self.sh % N + +e.code[5] - 1); } keys.add(e.code); });
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); ptr.clear(); stick.id = null; stick.x = stick.y = 0; $('stick').style.display = 'none'; });

const choice = (i, name, f) => { const b = document.createElement('button'), n = document.createElement('span'); n.textContent = name; b.append(icon(i), n); b.onclick = f; return b; };
let bodyType = clamp(parseInt(store.get('iro.type')) || 0, 0, TYPES.length - 1), tab = 'pose';
$('poses').append(...POSES.map((n, i) => choice(i, n, () => shapeTo(self.sh - self.sh % N + i)))); for (const id of ['types', 'mytype']) $(id).append(...TYPES.map((t, i) => choice(i * N, t.name, () => typeTo(i))));
for (const t of ['pose', 'type']) $('tab-' + t).onclick = () => { tab = t; setShapeUI(); sfx('tap'); };
function typeTo(i) { bodyType = i; store.set('iro.type', i); if (G && B.dataset.screen === 'play') shapeTo(i * N + self.sh % N); setShapeUI(); sfx('tap'); }
function setShapeUI() { const mark = (id, k) => [...$(id).children].forEach((b, i) => b.classList.toggle('on', i === k)); mark('poses', self.sh % N); mark('types', bodyType); mark('mytype', bodyType); $('poses').hidden = tab !== 'pose'; $('types').hidden = tab !== 'type'; $('tab-pose').classList.toggle('on', tab === 'pose'); $('tab-type').classList.toggle('on', tab === 'type'); }
setShapeUI();
$('prone').onclick = () => prone(); $('zoom').onclick = () => { G.zoom = !G.zoom; $('zoom').classList.toggle('on', G.zoom); resize(); };
function shapeTo(i) { if (G?.role !== 'hide' || i === self.sh) return; if (self.y + high(i) > world.roof(self, WIDE, .1)) return toast('ここは低くて、その形になれません'); { const q = { ...self, sh: i, fit: (x, z) => reach(i, self.yaw, x, z) }; if (!world.slope(self)?.foot && (!world.place(q, WIDE, high(i), STEP) || Math.hypot(q.x - self.x, q.z - self.z) > .4)) return toast('ここはせまくて、その形になれません'); } const lk = self.lk; if (lk) toggleLock(true); self.sh = i; setShapeUI(); sfx('shape'); if (lk) toggleLock(true); }
const me_r = () => G?.role === 'seek' ? .3 : WIDE, me_s = () => G?.role === 'seek' ? .36 : STEP;
const onFloor = () => self.y - world.ground(self.x, self.z, me_r(), self.y, me_s()) < .012;
const fit = (x, z) => reach(self.sh, self.yaw, x, z);
/** 壁 w に、いまの向きとポーズの外形でぴったりつける。入りきらなければ動かない */
function hug(w) { const k = (w.base ?? w.dist) - Math.max(.004, self.fit(-w.nx, -w.nz) + .001), q = { ...self, x: self.x - w.nx * k, z: self.z - w.nz * k }; if (world.place(q, WIDE, high(self.sh), STEP) && Math.hypot(q.x - self.x, q.z - self.z) < .5) { self.x = q.x; self.z = q.z; } }
/** 向きだけを変える。壁に触れていたなら、回ったあとも触れたままにする。腕などが壁に入ることはない */
function turn(a) {
  const old = { ...self }, on = onFloor(), hs = SHAPES[self.sh].half[1], gap = w => (w.base ?? w.dist) - Math.max(.004, fit(-w.nx, -w.nz) + .001), touch = world.slope(self) ? [] : world.walls(self, hs, .5).filter(w => gap(w) < .045); // 幅木や棚板のぶんだけ、壁から浮いて見えることがある
  self.yaw += a; self.turned = true; const q = { ...self, fit }; for (const w of touch) { const k = gap(w); q.x -= w.nx * k; q.z -= w.nz * k; }
  if (world.place(q, WIDE, high(self.sh), STEP)) { self.x = q.x; self.z = q.z; if (on) self.y = world.ground(q.x, q.z, WIDE, self.y); if (on && self.y < old.y - .03) Object.assign(self, { x: old.x, y: old.y, z: old.z }); } else self.yaw = old.yaw;
}
const lockUI = () => { $('lock').classList.toggle('on', !!self.lk); $('lock').textContent = self.lk ? 'うごく' : 'かたまる'; };
function toggleLock(quiet) {
  if (G?.role !== 'hide') return; if (self.lk) { self.lk = 0; self.vy = 0; } else {
    const floor = onFloor(); if (floor) world.settle(self, me_r(), high(self.sh), me_s());
    const s = SHAPES[self.sh], w = world.wall(self, s.half[1], .5); if (!w && !floor) return toast('空中では、壁のそばでだけ固まれます');
    // 壁のそばなら背中をつける。自分で向きを変えてあれば、その向きのままくっつく
    if (w && !world.slope(self)) { const old = { ...self }; if (!self.turned) self.yaw = Math.atan2(w.nx, w.nz); hug(w); if (floor && world.ground(self.x, self.z, .024, self.y) < self.y - .012) Object.assign(self, old); } // 寄ると足場がなくなるなら、その場で固まる
    self.lk = 1; self.vy = 0;
  } lockUI(); if (!quiet) sfx('lock');
}
const lying = () => G?.role === 'seek' && self.sh % N === BELLY;
/** さがす人の「うつ伏せ」。目の高さを床すれすれまで下げて、家具の下をのぞく */
function prone(v = !lying()) { if (G?.role !== 'seek' || G.phase === 'prep' || v === lying() || v && !onFloor()) return; self.sh = bodyType * N + (v ? BELLY : 0); view.pitch = 0; $('prone').classList.toggle('on', v); $('prone').setAttribute('aria-pressed', v); sfx('shape'); }
function jump() { if (lying()) return prone(false); if (self.lk || !G || G.role === 'seek' && G.phase === 'prep') return; if (onFloor() || !self.vy && G.role === 'hide') { self.vy = 5.9; sfx('jump'); } }
function undo() { const b = bodies.get(G?.id); if (!b) return; flush(); if (b.undo()) { G.send({ t: 'undo' }); sfx('tap'); } }
function flush() { while (pend.length && G) G.send({ t: 'op', ops: pend.splice(0, 120) }); }
let cool = 0; function shoot() {
  if (!G || G.role !== 'seek' || G.phase !== 'hunt' || cool > 0) return; if (G.tank < 1) { sfx('empty'); return toast('水がたまるのを待とう', 900); } cool = .4; G.tank--; G.swing = 1; sfx('splash');
  const meshes = [...bodies].filter(([i, b]) => b.role === 'hide' && i !== G.id).map(([, b]) => b.mesh), wallD = (ndc.set(0, 0), ray.setFromCamera(ndc, cam), world.color(ray.ray.origin, ray.ray.direction, RANGE).dist); let hit = null, to = cam.position.clone().addScaledVector(ray.ray.direction, Math.min(wallD, RANGE));
  for (const [x, y] of [[0, 0], [.03, 0], [-.03, 0], [0, .03], [0, -.03]]) { ndc.set(x, y); ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(meshes, false)[0]; if (h && h.distance < RANGE && h.distance < world.color(ray.ray.origin, ray.ray.direction, RANGE).dist + .05) { hit = [...bodies].find(([, b]) => b.mesh === h.object)[0]; to = h.point; break; } }
  if (!hit) { let best = .28; for (const [i, b] of bodies) if (b.role === 'hide' && i !== G.id) { const d = to.distanceTo(mid(b)); if (d < best) { best = d; hit = i; } } }
  G.send({ t: 'shot', to: to.toArray(), hit });
}
const hold = (id, f) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); unlock(); f(); });
hold('jump', jump); hold('jump2', jump); hold('shot', shoot); $('lock').onclick = () => toggleLock(); $('paint').onclick = () => { paintMode(true); sfx('tap'); }; $('done').onclick = () => paintMode(false); $('undo').onclick = undo;
$('turnl').onclick = () => turn(Math.PI / 12); $('turnr').onclick = () => turn(-Math.PI / 12); $('whistle').onclick = () => G.send({ t: 'whistle' });

$('mgame').onclick = () => { paintMode(false); sfx('tap'); }; $('mpaint').onclick = () => { paintMode(true); sfx('tap'); toast('自分の体を塗ろう。ほかの人からも見えます', 3500); };
/** 見えている自分の手を、体に塗った腕の先の色にそろえる */
function takeSkin() { const p = bodies.get(G.id)?.px; if (!p) return; const s = [0, 0, 0]; let n = 0; for (let y = 200; y < 236; y += 3) for (let x = 0; x < 120; x += 5) { const k = (y * TW + x) * 4; for (let i = 0; i < 3; i++) s[i] += p[k + i]; n++; } ladle.userData.skin.color.setRGB(...s.map(v => v / n / 255), THREE.SRGBColorSpace); }

// 絵の具
const recent = [0xe9f4f0, 0x8fd3d0, 0xfff3dc, 0xc98b56, 0xe2564a, 0xffce3d, 0x2d4f86, 0x8a84a3]; const hex = c => '#' + c.toString(16).padStart(6, '0');
function setTool(t) { tool = t; $('t-brush').classList.toggle('on', t === 'brush'); $('t-pick').classList.toggle('on', t === 'pick'); if (t === 'pick') toast('景色をタッチして色をひろおう'); }
function hsv(h, s, v) { const f = n => { const k = (n + h / 60) % 6; return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255); }; return f(5) << 16 | f(3) << 8 | f(1); }
function setColor(c, sliders) {
  color = c; $('now').style.background = hex(c); if (sliders) { const [r, g, b] = [c >> 16, c >> 8 & 255, c & 255].map(v => v / 255), M = Math.max(r, g, b), d = M - Math.min(r, g, b); const h = d ? 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) : +$('h').value; $('h').value = h; $('s').value = M ? d / M * 100 : 0; $('v').value = M * 100; keepColor(); }
  const h = +$('h').value, s = $('s').value / 100, v = $('v').value / 100; $('h').style.setProperty('--g', 'linear-gradient(90deg,red,#ff0,#0f0,#0ff,#00f,#f0f,red)'); $('s').style.setProperty('--g', `linear-gradient(90deg,${hex(hsv(h, 0, v))},${hex(hsv(h, 1, v))})`); $('v').style.setProperty('--g', `linear-gradient(90deg,#000,${hex(hsv(h, s, 1))})`);
}
function keepColor() { const i = recent.indexOf(color); if (i >= 0) return; recent.unshift(color); recent.length = 8; drawRecent(); }
function drawRecent() { $('recent').replaceChildren(...recent.map(c => { const b = document.createElement('button'); b.style.background = hex(c); b.ariaLabel = `色 ${hex(c)}`; b.onclick = () => { setColor(c, true); setTool('brush'); }; return b; })); }
for (const i of ['h', 's', 'v']) { $(i).oninput = () => setColor(hsv(+$('h').value, $('s').value / 100, $('v').value / 100)); $(i).onchange = keepColor; } const thick = () => { radius = (18 + ($('r').value / 100) ** 2 * 822) / 10000; }; $('r').oninput = thick; thick(); // 細いほうを細かく選べる
$('camlock').onclick = () => { fixed = !fixed; $('camlock').classList.toggle('on', fixed); $('camlock').setAttribute('aria-pressed', fixed); toast(fixed ? '視点を固定しました' : '視点の固定をやめました'); sfx('tap'); };
$('t-brush').onclick = () => setTool('brush'); $('t-pick').onclick = () => setTool('pick'); $('t-fill').onclick = () => { const b = bodies.get(G.id); b.snapshot(); const op = [++G.stroke, color]; b.apply(op); pend.push(op); sfx('splash', .5); };
drawRecent(); setColor(recent[0], true); setTool('brush');

// ---- 毎フレーム ----
function move(dt) {
  let x = stick.x, y = stick.y; if (keys.has('KeyW') || keys.has('ArrowUp')) y--; if (keys.has('KeyS') || keys.has('ArrowDown')) y++; if (keys.has('KeyA') || keys.has('ArrowLeft')) x--; if (keys.has('KeyD') || keys.has('ArrowRight')) x++; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (keys.has('Space')) jump();
  const S = G.role === 'seek'; if (S && !painting) { self.yaw = view.yaw; self.pitch = view.pitch; } if (self.lk || S && G.phase === 'prep') return 0; const v = S ? (lying() ? 1.5 : 4) : 2.6, s = Math.sin(view.yaw), c = Math.cos(view.yaw), mx = -y * s - x * c, mz = -y * c + x * s;
  const X = self.x, Z = self.z; self.fit = S ? null : fit; world.move(self, mx * v * dt, mz * v * dt, dt, me_r(), S ? 1 : high(self.sh), me_s()); if (l > .3) unjam(S, dt); if (!S && l > .12) { self.turned = false; const a = Math.atan2(mx, mz); self.yaw += Math.atan2(Math.sin(a - self.yaw), Math.cos(a - self.yaw)) * Math.min(1, dt * 12); }
  return Math.min(l * v, Math.hypot(self.x - X, self.z - Z) / (dt || 1)); // 壁に押しつけている間は足ぶみしない
}
/** 物のすき間に落ちて、歩いても降りても出られなくなったら、近くの通り道へ出す */
let jam = 0; function unjam(S, dt) {
  if (world.nav[world.cell(self.x, self.z)] === 2 && self.y < .4) { jam = 0; return; } jam += dt; if (jam < 2) return; jam = -3;
  const to = world.escape(self, me_r(), S ? 1 : high(self.sh), me_s()); if (to) { Object.assign(self, { x: to[0], y: 0, z: to[1], vy: 0 }); self.y = world.ground(self.x, self.z, me_r(), 0, me_s()); toast('はさまっていたので、外へ出しました'); }
}
let panel = innerHeight;
function orbit(t, h) {
  const up = innerWidth < innerHeight, o = V(t.x, t.y + h, t.z), { o: eye, d, D } = world.boom(o, view.yaw, clamp(view.pitch, -.35, 1.35), view.dist);
  cam.position.copy(eye).addScaledVector(d, D); cam.position.y = Math.max(.02, cam.position.y); cam.position.x = clamp(cam.position.x, -world.W / 2 + .03, world.W / 2 - .03); cam.position.z = clamp(cam.position.z, -world.D / 2 + .03, world.D / 2 - .03);
  cam.lookAt(o); if (up) {
    if (frame % 15 === 0) panel = [painting ? 'palette' : 'shapes', 'ghost'].map(i => $(i).getBoundingClientRect()).find(r => r.height)?.top || innerHeight;
    if (cam.view?.enabled) cam.clearViewOffset(); cam.updateMatrixWorld(); const H = innerHeight, at = y => (1 - V(t.x, y, t.z).project(cam).y) / 2 * H; // 足もとと頭の、ずらす前の画面での高さ
    const need = at(t.y) + 14 - panel, room = at(t.y + (h - .09) * 2) - 72; cam.setViewOffset(innerWidth, H, 0, clamp(need, H * .15, Math.max(H * .15, Math.min(room, H * .34))), innerWidth, H);
  } else if (cam.view?.enabled) cam.clearViewOffset();
}
let prev = performance.now(), sent = 0, frame = 0, slow = 0, tickS = -1;
function loop(now) {
  requestAnimationFrame(loop); const raw = (now - prev) / 1000, dt = Math.min(.05, raw); prev = now; frame++; clock.value = now / 1000 % 3600; if (!world || B.dataset.screen === 'lobby') return; // ロビーの背景は写真。3Dの世界は、始めるときに1度だけ作る
  if (raw < .5 && B.dataset.screen === 'play') { slow = slow * .98 + raw * .02; if (slow > .034 && frame % 120 === 0 && ratio > .9) { ratio = Math.max(.85, ratio - .35); resize(); slow = .02; } }
  if (G && (B.dataset.screen === 'play')) play(dt, now); else idle(now); stepDrops(dt);
  if (B.dataset.screen === 'play' && waiting() && !painting) { fude.play(raw); if (frame % 60) return; } shadow.draw(gl, scene, world.sun.position, cam.position, [...bodies.values(), ...demo]); gl.render(scene, cam); // 待ち時間は、うしろに隠れている3Dをほとんど描かない
}
function play(dt, now) {
  cool -= dt; const active = G.role === 'hide' || G.role === 'seek', me = bodies.get(G.id); let sp = 0;
  if (G.phase !== 'result' && active && me) { sp = move(dt); Object.assign(me.cur, { x: self.x, y: self.y, z: self.z, yaw: self.yaw, sh: self.sh, lk: self.lk }); if (now - sent > 80) { sent = now; flush(); G.send({ t: 's', v: [self.x, self.y, self.z, self.yaw, self.pitch].map(v => Math.round(v * 1000) / 1000).concat(self.sh, self.lk) }); } }
  for (const [id, b] of bodies) {
    let v = id === G.id ? sp : 0; if (id !== G.id && G.phase !== 'result') { const k = 1 - Math.exp(-dt * 13), c = b.cur, t = b.to, ox = c.x, oz = c.z; c.x += (t.x - c.x) * k; c.y += (t.y - c.y) * k; c.z += (t.z - c.z) * k; c.yaw += Math.atan2(Math.sin(t.yaw - c.yaw), Math.cos(t.yaw - c.yaw)) * k; c.sh = t.sh; c.lk = t.lk; v = Math.hypot(c.x - ox, c.z - oz) / (dt || 1); }
    b.setShape(b.cur.sh); b.air = b.role === 'hide' && G.phase !== 'result' ? b.cur.y - world.ground(b.cur.x, b.cur.z, WIDE, b.cur.y) : 0; if ((frame + (b.slot ||= Math.ceil(Math.random() * 20))) % 20 === 0) b.tight = b.role === 'hide' && G.phase !== 'result' && world.tight(b.cur, SHAPES[b.cur.sh].half); { const on = b.tight && G.phase !== 'result' && rattling(G.end - Date.now(), id); if (on && !b.shaking) { const p = V(b.cur.x, b.cur.y, b.cur.z), D = p.distanceTo(cam.position), side = p.sub(cam.position).normalize().dot(V(1, 0, 0).applyQuaternion(cam.quaternion)); sfx('rattle', id === G.id ? .6 : G.role === 'seek' && G.phase !== 'hunt' ? 0 : clamp(1 - D / 5, 0, 1), clamp(side, -1, 1)); } b.shaking = on; } b.locked = !!b.cur.lk; if (b.role === 'hide' && G.phase !== 'result') { const at = `${Math.round(b.cur.x * 500)},${Math.round(b.cur.y * 500)},${Math.round(b.cur.z * 500)},${b.cur.sh},${Math.round(b.cur.yaw * 9)}`; if (at + b.cur.lk !== b.at && (frame + b.slot) % 4 === 0) { b.at = at + b.cur.lk; footing(b); } b.sink = (b.sink || 0) + ((b.low || 0) - (b.sink || 0)) * Math.min(1, dt * 14); b.up.lerp(b.slope?.n || UP, Math.min(1, dt * 14)).normalize(); }
    if (b.role === 'hide' && G.phase !== 'result') { // 触れている壁の凹凸に、歩いている間も体を寄せる
      const at = `${Math.round(b.cur.x * 1e3)},${Math.round(b.cur.y * 1e3)},${Math.round(b.cur.z * 1e3)},${b.cur.sh},${Math.round(b.cur.yaw * 40)}`; if (at !== b.rest) { b.rest = at; b.still = 0; if ((frame + b.slot) % 3 === 0) b.to2 = b.slope?.foot ? null : world.lean(b.cur, points(b)); } else if (b.still !== -1 && (b.still += dt) > .15) { b.still = -1; if (b.slope) b.up.copy(b.slope.n); b.to2 = b.slope?.foot ? null : world.lean(b.cur, points(b)); }
      b.lean ||= { x: 0, z: 0 }; const k = Math.min(1, dt * 14); b.lean.x += ((b.to2?.x || 0) - b.lean.x) * k; b.lean.z += ((b.to2?.z || 0) - b.lean.z) * k;
    }
    b.root.position.set(b.cur.x + (b.lean?.x || 0), b.cur.y - (b.sink || 0), b.cur.z + (b.lean?.z || 0)); if (b.role === 'seek' && G.phase !== 'result') b.up.copy(UP); b.stand(b.cur.yaw + (b.role === 'seek' && b.cur.sh % N === BELLY ? Math.PI : 0)); b.update(dt, v);
    if (G.phase !== 'result') b.root.visible = b.role !== 'ghost' && (G.role !== 'seek' || (waiting() ? id === G.id : id !== G.id));
  }
  document.body.classList.toggle('tight', G.role === 'hide' && !!me?.tight);
  if (G.phase === 'result') { if (innerWidth < innerHeight) cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * .17, innerWidth, innerHeight); else if (cam.view?.enabled) cam.clearViewOffset(); tour(dt); } else if (waiting() && painting) { const h = SHAPES[self.sh].half[1] * SEEK; orbit(self, h); } else if (G.role === 'seek') { if (cam.view?.enabled) cam.clearViewOffset(); G.eye = (G.eye ?? EYE) + ((lying() ? PRONE : EYE) - (G.eye ?? EYE)) * Math.min(1, dt * 11); cam.position.set(self.x, self.y + G.eye, self.z); cam.rotation.set(view.pitch, view.yaw + Math.PI, 0, 'YXZ'); G.tank = Math.min(6, G.tank + (G.phase === 'hunt' ? dt / 2.5 : 0)); G.swing = Math.max(0, (G.swing || 0) - dt * 4); ladle.visible = G.phase === 'hunt'; { const k = Math.sin(G.swing * Math.PI), tall = cam.aspect < 1, step = Math.min(1, sp / 3) * .012; ladle.scale.x = tall ? .3 : -.3; ladle.position.set((tall ? -.07 : .3) - k * .05, (tall ? -.2 : -.19) + k * .1 + Math.abs(Math.sin(now / 150)) * step, -.66 - k * .12).multiplyScalar(.3); ladle.userData.pail.rotation.set(.12 - k * 1.7, .25, Math.sin(now / 150) * step * 6); } drawTank(); }
  else if (G.role === 'hide') { const h = SHAPES[self.sh].half[1] + (painting ? 0 : .09), u = me?.up || UP; orbit({ x: self.x + u.x * h, y: self.y + (u.y - 1) * h, z: self.z + u.z * h }, h); }
  else { let w = bodies.get(G.watch); if (!w || w.role === 'ghost') { const n = G.ps.find(p => p.id !== G.id && (p.role === 'seek' || p.role === 'hide')); G.watch = n?.id; w = bodies.get(G.watch); } if (w) { orbit(w.cur, w.role === 'seek' ? .7 : .27); $('watch').textContent = `${nameOf(G.watch)} を観戦中`; } }
  const s = Math.max(0, Math.ceil((G.end - Date.now()) / 1000)); if (s !== tickS) { tickS = s; $('time').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('phase').textContent = { prep: '準備', hunt: 'さがす時間', result: '結果発表' }[G.phase] || ''; $('clock').classList.toggle('hurry', s <= 10); if (s && s <= 5 && G.phase !== 'result') sfx('tick'); }
}
let tk = -1; function drawTank() { const n = Math.floor(G.tank); if (n === tk) return; tk = n; $('tank').innerHTML = Array.from({ length: 6 }, (_, i) => `<i class="${i < n ? 'f' : ''}"></i>`).join(''); }

// タイトルの背景: 本物のマップに、半分だけ景色へもぐったモグリンを置く
let demo = [];
function titleScene() {
  if (cam.view?.enabled) cam.clearViewOffset(); ladle.visible = false; loadWorld('sento'); for (const b of demo) b.dispose(); demo = [];
  // 見出し用に1.5倍の大きさで置く
  [[-4.6, -.42, N + 1, 1.4, 1], [-4.4, .03, 0, 1.6, 1], [-4.6, .47, N * 3 + 2, 1.75, 1], [-5.5, -.24, N * 4, 1.5, 0], [-5.6, .28, N * 2 + 2, 1.6, 0]].forEach(([x, z, sh, yaw, half]) => { const b = new Body(), k = 1.5, eye = V(-2.9, .7, 0), d = V(0, 0, 0); scene.add(b.root); b.setShape(sh); b.update(1, 0); b.root.scale.setScalar(k); b.root.position.set(x, 0, z); b.root.rotation.y = yaw;
    for (const { p, l } of facing({ x, y: 0, z, yaw, sh, k }, eye, 700)) { if (half && l[0] > 0) continue; d.copy(p).sub(eye).normalize(); const q = world.color(p.clone().addScaledVector(d, .01), d).rgb; b.apply([1, sh, ...l.map(v => Math.round(v * 10000)), 210, q[0] << 16 | q[1] << 8 | q[2]]); } demo.push(b); });
}
function idle(now) { const t = now / 9000; for (const b of demo) { b.root.visible = true; b.update(.016, 0); } const tall = innerWidth < innerHeight; cam.position.set((tall ? -2.75 : -3) + Math.sin(t) * .12, .75, Math.cos(t) * .15); cam.lookAt(-5, tall ? -.36 : .3, tall ? 0 : -.5); }

// ---- ボタン ----
$('name').value = store.get('iro.name') || ''; if (!net.canOnline()) B.classList.add('offline');
$('create').onclick = () => go('部屋を用意しています…', () => createRoom(net.newCode(), false)); $('practice').onclick = () => go('', async () => { makeHost({ practice: true }); G.send({ t: 'join', name: $('name').value }); screen('lobby'); });
const joinCode = () => { const c = $('code').value = net.cleanCode($('code').value); if (c.length !== 5) return status('部屋コードは5文字です'); return enterRoom(c); }; $('stop').onclick = () => { seek++; status('やめています…'); }; $('join').onclick = joinCode; $('code').onkeydown = e => { if (e.key === 'Enter') joinCode(); };
$('quick').onclick = () => go('遊べる部屋をさがしています…', () => net.quick(joinRoom, c => createRoom(c, true)));
$('help').onclick = () => $('how').showModal(); $('howx').onclick = () => $('how').close(); for (const b of document.querySelectorAll('.mute')) { const d = () => b.textContent = `音: ${isMuted() ? 'オフ' : 'オン'}`; d(); b.onclick = () => { unlock(); setMuted(!isMuted()); d(); }; }
for (const b of document.querySelectorAll('.leave')) b.onclick = () => { $('quitt').textContent = G?.host && !G.practice && G.ps.some(p => !p.bot && p.id !== G.id) ? 'あなたが部屋を作ったので、出ると全員の対戦が終わります。' : ''; $('quit').showModal(); }; $('qno').onclick = () => $('quit').close(); $('qyes').onclick = () => { $('quit').close(); leave(); };
setInterval(() => { if (G?.link) { G.send({ t: 'hb' }); if (Date.now() - G.heard > 25000) rejoin(); } }, 5000);
async function keepAwake() { try { await navigator.wakeLock?.request('screen'); } catch {} } document.addEventListener('visibilitychange', () => { if (!document.hidden && !G && !busy && net.canOnline()) net.refresh(); if (!document.hidden && G) { G.heard = Date.now(); keepAwake(); if (G.host && !G.practice) toast(G.phase === 'lobby' ? '部屋を開き直しました。友だちが入れます' : '部屋を作った人が画面を離れると、全員の対戦が止まります', 4000); } });
const q = new URLSearchParams(location.search).get('r'); if (q && net.canOnline()) { $('code').value = net.cleanCode(q).slice(0, 5); status('名前を入れて「入る」を押してください'); }
fude.setup($('fude')); titleScene(); requestAnimationFrame(loop); if (net.canOnline()) net.refresh();
if (/[?&]debug/.test(location.search)) window.__iro = { get G() { return G; }, get world() { return world; }, bodies, self, view, cam, THREE };
