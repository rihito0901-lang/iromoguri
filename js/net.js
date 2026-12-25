// 通信。部屋を作った人の端末が親になり、全員が親へ直接つなぐ(WebRTC)
// VERSION = 遊び方やマップが変わったら1つ上げる。番号が違う人どうしは一緒に遊べないので、入るときに確かめる
export const VERSION = 20;
const PREFIX = 'iromoguri-room-', ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', PUBLIC = 8;
export const newCode = () => Array.from({ length: 5 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join('');
export const canOnline = () => typeof window.Peer === 'function' && typeof RTCPeerConnection === 'function' && !window.IROMOGURI_OFFLINE;

const openPeer = id => new Promise((ok, ng) => {
  const p = id ? new window.Peer(id, { debug: 0 }) : new window.Peer({ debug: 0 }); const t = setTimeout(() => { p.destroy(); ng(new Error('timeout')); }, 12000);
  const bad = e => { clearTimeout(t); p.destroy(); ng(e); }; p.once('error', bad); p.once('open', () => { clearTimeout(t); p.off('error', bad); ok(p); }); // 開いた後の一時的なエラーでは、部屋を消さない
});

/** 打ちこまれた部屋コードをそろえる。全角文字、空白、招待リンクの貼りつけも受けつける */
export const cleanCode = s => { s = s.normalize('NFKC').trim(); const m = s.match(/[?&]r=([^&#\s]+)/); return (m ? m[1] : s).toUpperCase().replace(/[^A-Z0-9]/g, ''); };
/** 公開中の番号を調べ、こちらが古ければ新しいファイルを取り直してページを読み込み直す */
export async function refresh() {
  try {
    const n = +(await (await fetch('js/net.js', { cache: 'no-store' })).text()).match(/VERSION = (\d+)/)?.[1]; if (!(n > VERSION) || sessionStorage.getItem('iro.fresh') === String(n)) return false; sessionStorage.setItem('iro.fresh', n);
    const files = performance.getEntriesByType('resource').map(e => e.name).filter(u => u.startsWith(location.origin) && /\.(js|css)$/.test(u)); await Promise.all([location.href, ...files].map(u => fetch(u, { cache: 'reload' }))); location.reload(); return true;
  } catch { return false; }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

const WAKE = [[document, 'visibilitychange'], [window, 'pageshow'], [window, 'online']];
/** 親として部屋を開く。host.recv / host.join / host.leave に流す */
export async function serve(code, host, onLost) {
  const peer = await openPeer(PREFIX + code), conns = new Map(); let n = 0, dead = false, timer = 0, left = 0;
  peer.on('connection', c => {
    const id = 'p' + (++n);
    c.on('open', () => { conns.set(id, c); c.seen = Date.now(); });
    c.on('data', m => { c.seen = Date.now(); if (m && typeof m === 'object' && conns.has(id)) host.recv(id, m); });
    const bye = () => { if (conns.delete(id)) host.leave(id); }; c.on('close', bye); c.on('error', bye);
  });
  // 受付サーバーから切れても対戦は続く。新しい人を迎えるためにつなぎ直す
  const again = (ms = 2000) => { clearTimeout(timer); timer = setTimeout(() => { if (!dead && !peer.destroyed && peer.disconnected) peer.reconnect(); }, ms); };
  let misses = 0; peer.on('open', () => { misses = 0; }); peer.on('disconnected', () => { if (!dead) { if (++misses === 8) onLost?.(); again(); } }); peer.on('error', () => {});
  // スマホは別のアプリへ移るとページを止め、受付との線も切る。戻ってきたらすぐつなぎ直す(線が生きて見えても、切れていることがある)
  const back = () => { if (document.hidden) { left ||= Date.now(); return; } if (dead || peer.destroyed) return; for (const c of conns.values()) c.seen = Date.now(); const long = left && Date.now() - left > 1500; left = 0; if (long && !peer.disconnected) peer.disconnect(); if (peer.disconnected) again(0); };
  for (const [o, e] of WAKE) o.addEventListener(e, back);
  const watch = setInterval(() => { for (const [id, c] of conns) if (Date.now() - c.seen > 20000) { conns.delete(id); c.close(); host.leave(id); } }, 4000);
  return { code, send: (id, m) => { const c = conns.get(id); if (c?.open) c.send(m); }, kick: id => { const c = conns.get(id); conns.delete(id); setTimeout(() => c?.close(), 400); }, close() { dead = true; clearInterval(watch); clearTimeout(timer); for (const [o, e] of WAKE) o.removeEventListener(e, back); for (const c of conns.values()) if (c.open) c.send({ t: 'no', why: 'closed' }); setTimeout(() => peer.destroy(), 400); } };
}

export async function join(code, onMsg, onClose, wait = 14000) {
  const peer = await openPeer();
  return new Promise((ok, ng) => {
    const c = peer.connect(PREFIX + code, { reliable: true, serialization: 'json' }); let up = false, done = false;
    const fail = e => { if (done) return; done = true; clearTimeout(t); peer.destroy(); up ? onClose() : ng(e); }; const t = setTimeout(() => fail(new Error('timeout')), wait);
    c.on('open', () => { up = true; clearTimeout(t); ok({ code, send: m => c.open && c.send(m), close() { done = true; peer.destroy(); } }); });
    c.on('data', onMsg); c.on('close', () => fail(new Error('closed'))); c.on('error', fail); peer.on('error', fail);
  });
}
/** 部屋が見つかるまで、しばらく試し続ける。作った人がコードを送りに別のアプリへ移っている間は、部屋が受付から消えているため */
export async function search(tryJoin, code, wait, onWait, stop) {
  const end = Date.now() + wait; for (let i = 0; ; i++) {
    try { return await tryJoin(code); } catch (e) { if (stop() || Date.now() > end || e.message === 'version') throw e; if (i === 1 && await old(code)) throw new Error('hostold'); onWait(); } await sleep(1200); if (stop()) throw new Error('stop');
  }
}
/** 前の版のページで作られた部屋か */
async function old(code) { let p; try { p = await openPeer(); return await new Promise(ok => { const c = p.connect(`iromoguri13-${code}`); c.on('open', () => ok(true)); p.on('error', () => ok(false)); setTimeout(() => ok(false), 7000); }); } catch { return false; } finally { p?.destroy(); } }
/** だれでも部屋: 決まった番号の部屋を順に試し、空いていなければ自分が親になる */
export async function quick(tryJoin, tryHost) {
  const order = Array.from({ length: PUBLIC }, (_, i) => `PUB${i + 1}`);
  for (const code of order) {
    try { const r = await tryJoin(code); if (r) return r; } catch (e) {
      if (e.type === 'peer-unavailable') { try { return await tryHost(code); } catch (x) { if (x.type !== 'unavailable-id') throw x; } }
      else if (e.type && !['webrtc', 'peer-unavailable'].includes(e.type)) throw e;
    }
  } throw new Error('full');
}
