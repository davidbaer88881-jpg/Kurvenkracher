// Verbindung Bildschirm <-> Handys. Drei Wege, gleiche Schnittstelle:
//  room  = in Claude veröffentlichte Seite (nur eingeloggte, eingeladene Leute)
//  peer  = auf eigenem Webspace (WebRTC über PeerJS, ohne Konto)
//  local = zwei Tabs im selben Browser (zum Ausprobieren)
export const PEERJS = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
const inClaude = () => !!(window.claude && window.claude.use);
const timeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
function script(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); }); }
export const mode = () => inClaude() ? 'room' : location.protocol.startsWith('http') && !new URLSearchParams(location.search).has('local') ? 'peer' : 'local';
const obj = v => v && typeof v === 'object' ? v : {};

// Host: pads = Map(id -> {st, seen}); send(state) schickt Rückmeldung an alle Handys
export async function hostNet() {
  const pads = new Map(), m = mode();
  const put = (id, st) => pads.set(id, { st: obj(st), seen: performance.now() });
  if (m === 'room') {
    const room = await timeout(window.claude.use('room'), 15000);
    if (!room) return { kind: 'none', pads, send() {} };
    room.onPeers(({ peers, left }) => {
      for (const p of peers) { const s = obj(p.presence); if (s.role === 'pad' && !p.sameTab) pads.set(p.peer, { st: s, seen: performance.now() - (Date.now() - p.updatedAt) }); }
      for (const p of left) pads.delete(p.peer);
    }, () => pads.clear());
    let last = '';
    return { kind: 'room', pads, live: true, send(state) { const j = JSON.stringify(state); if (j !== last) { last = j; room.presence({ role: 'host', st: state }).catch(() => {}); } } };
  }
  if (m === 'peer') {
    try {
      if (!window.Peer) await script(PEERJS);
      const abc = 'ABCDEFGHJKLMNPRSTUVWXYZ'; const code = Array.from({ length: 4 }, () => abc[Math.random() * abc.length | 0]).join('');
      const peer = new window.Peer('kurvenkracher-' + code, window.__PEER || {}), conns = new Map();
      await new Promise((ok, no) => { peer.on('open', ok); peer.on('error', no); setTimeout(no, 12000); });
      peer.on('disconnected', () => { try { peer.reconnect(); } catch {} });
      peer.on('connection', c => {
        c.on('open', () => conns.set(c.peer, c));
        c.on('data', d => put(c.peer, d));
        c.on('close', () => { conns.delete(c.peer); pads.delete(c.peer); });
      });
      return { kind: 'peer', code, pads, send(state) { for (const c of conns.values()) if (c.open) c.send(state); } };
    } catch { return { kind: 'none', pads, send() {} }; }
  }
  const bc = new BroadcastChannel('kurvenkracher');
  bc.onmessage = e => { const d = obj(e.data); if (d.pad) put(d.pad, d.st); if (d.bye) pads.delete(d.bye); };
  return { kind: 'local', pads, send(state) { bc.postMessage({ host: state }); } };
}

// Handy: send(state), onState(fn), onLink(fn)
export async function padNet(code, onState, onLink) {
  const m = mode();
  if (m === 'room') {
    onLink('suche');
    const room = await timeout(window.claude.use('room'), 20000);
    if (!room) { onLink('nicht'); return null; }
    let me = null;
    room.onPeers(({ peers }) => {
      const hosts = peers.filter(p => obj(p.presence).role === 'host').sort((a, b) => b.updatedAt - a.updatedAt);
      me = peers.find(p => p.sameTab)?.peer || me;
      onLink(hosts.length ? 'da' : 'warte');
      if (hosts.length) onState(obj(hosts[0].presence.st), me);
    }, () => onLink('nicht'));
    return { send(st) { room.presence({ role: 'pad', ...st }).catch(() => {}); } };
  }
  if (m === 'peer') {
    if (!window.Peer) await script(PEERJS);
    const peer = new window.Peer(window.__PEER || {}); let conn = null, id = null;
    const join = () => {
      onLink('suche');
      conn = peer.connect('kurvenkracher-' + code, { reliable: false, serialization: 'json' });
      conn.on('open', () => onLink('da')); conn.on('data', d => onState(obj(d), id));
      conn.on('close', () => { onLink('warte'); setTimeout(join, 1500); });
    };
    peer.on('open', i => { id = i; if (!conn) join(); });
    peer.on('error', e => { onLink(e.type === 'peer-unavailable' ? 'code' : 'warte'); });
    peer.on('disconnected', () => { try { peer.reconnect(); } catch {} });
    return { send(st) { if (conn && conn.open) conn.send(st); } };
  }
  const bc = new BroadcastChannel('kurvenkracher'), id = 'p' + Math.random().toString(36).slice(2, 8);
  onLink('warte');
  bc.onmessage = e => { if (obj(e.data).host) { onLink('da'); onState(e.data.host, id); } };
  addEventListener('pagehide', () => bc.postMessage({ bye: id }));
  return { send(st) { bc.postMessage({ pad: id, st }); } };
}
