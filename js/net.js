// 通信。部屋を作った人の端末が親になり、全員が親へ直接つなぐ(WebRTC)
const PREFIX = 'iromoguri12-', ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', PUBLIC = 8;
export const newCode = () => Array.from({ length: 5 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join('');
export const canOnline = () => typeof window.Peer === 'function' && typeof RTCPeerConnection === 'function' && !window.IROMOGURI_OFFLINE;

const openPeer = id => new Promise((ok, ng) => {
  const p = id ? new window.Peer(id, { debug: 0 }) : new window.Peer({ debug: 0 }); const t = setTimeout(() => { p.destroy(); ng(new Error('timeout')); }, 12000);
  p.once('open', () => { clearTimeout(t); ok(p); }); p.once('error', e => { clearTimeout(t); p.destroy(); ng(e); });
});

/** 親として部屋を開く。host.recv / host.join / host.leave に流す */
export async function serve(code, host, onLost) {
  const peer = await openPeer(PREFIX + code), conns = new Map(); let n = 0, dead = false;
  peer.on('connection', c => {
    const id = 'p' + (++n);
    c.on('open', () => { conns.set(id, c); c.seen = Date.now(); });
    c.on('data', m => { c.seen = Date.now(); if (m && typeof m === 'object' && conns.has(id)) host.recv(id, m); });
    const bye = () => { if (conns.delete(id)) host.leave(id); }; c.on('close', bye); c.on('error', bye);
  });
  // 受付サーバーから切れても対戦は続く。新しい人を迎えるためにつなぎ直す
  peer.on('disconnected', () => { if (!dead) setTimeout(() => { if (!dead && !peer.destroyed) peer.reconnect(); }, 2000); });
  peer.on('error', e => { if (!dead && e.type === 'unavailable-id') onLost?.(); });
  const watch = setInterval(() => { for (const [id, c] of conns) if (Date.now() - c.seen > 20000) { conns.delete(id); c.close(); host.leave(id); } }, 4000);
  return { code, send: (id, m) => { const c = conns.get(id); if (c?.open) c.send(m); }, kick: id => { const c = conns.get(id); conns.delete(id); setTimeout(() => c?.close(), 400); }, close() { dead = true; clearInterval(watch); peer.destroy(); } };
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
