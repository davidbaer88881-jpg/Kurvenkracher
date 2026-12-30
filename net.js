// Verbindung Bildschirm <-> Handys. Drei Wege, gleiche Schnittstelle:
//  room  = in Claude veröffentlichte Seite (nur eingeloggte, eingeladene Leute)
//  peer  = auf eigenem Webspace, ohne Konto. Zwei Wege gleichzeitig: direkt (WebRTC über PeerJS)
//          und über öffentliche MQTT-Vermittler, falls WLAN oder Mobilfunk direkte Verbindungen sperren
//  local = zwei Tabs im selben Browser (zum Ausprobieren)
export const PEERJS = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
export const MQTTJS = 'https://cdn.jsdelivr.net/npm/mqtt@5.18.1/dist/mqtt.min.js';
const RELAYS = () => window.__RELAYS || ['wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const parse = b => { try { return obj(JSON.parse(b.toString())); } catch { return {}; } };
// Verbindet mit allen Vermittlern; onMsg(topic, daten, nr), onUp(nr)
async function relays(subs, onMsg, onUp) {
  const cs = []; try { if (!window.mqtt) await script(MQTTJS); } catch { return cs; }
  RELAYS().forEach((url, nr) => { try {
    const c = window.mqtt.connect(url, { clientId: 'kk' + Math.random().toString(36).slice(2, 14), clean: true, keepalive: 20, reconnectPeriod: 2500, connectTimeout: 8000, queueQoSZero: false });
    c.on('connect', () => { c.subscribe(subs, { qos: 0 }); onUp?.(nr); }); c.on('message', (t, b) => onMsg(t, parse(b), nr)); c.on('error', () => {}); cs[nr] = c;
  } catch {} }); return cs;
}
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
    let code = null; try { code = sessionStorage.getItem('kk-code'); } catch {}
    if (!/^[A-Z]{4}$/.test(code || '')) { const abc = 'ABCDEFGHJKLMNPRSTUVWXYZ'; code = Array.from({ length: 4 }, () => abc[Math.random() * abc.length | 0]).join(''); try { sessionStorage.setItem('kk-code', code); } catch {} }
    const base = 'kurvenkracher/v2/' + code, conns = new Map(), via = new Map(); let up, cs = [], beat = 0; const ready = new Promise(r => up = r);
    const got = (d, way) => { const id = String(d.pid || '').slice(0, 12); if (!id) return; const o = pads.get(id); if (o && +d.t < o.t) return; pads.set(id, { st: d, t: +d.t || 0, seen: performance.now() }); via.set(id, way); };
    relays(base + '/p/+', (t, d, nr) => got(d, nr), () => up(true)).then(c => cs = c);
    (async () => { try {
      if (!window.Peer) await script(PEERJS); let peer; const start = () => {
        peer = new window.Peer('kurvenkracher-' + code, window.__PEER || {}); peer.on('open', () => up(true));
        peer.on('disconnected', () => setTimeout(() => { try { if (!peer.destroyed) peer.reconnect(); } catch {} }, 1500));
        peer.on('error', e => { if (e.type === 'unavailable-id' || peer.destroyed) { try { peer.destroy(); } catch {} setTimeout(start, 4000); } });
        peer.on('connection', c => { c.on('open', () => conns.set(c.peer, c)); c.on('data', d => got(obj(d), 'direkt')); c.on('close', () => conns.delete(c.peer)); c.on('error', () => conns.delete(c.peer)); });
      }; start(); } catch {} })();
    if (!await timeout(ready, 15000)) return { kind: 'none', pads, send() {} };
    return { kind: 'peer', code, pads, via, relays: () => cs.map((c, i) => (i + 1) + (c.connected ? ' da' : ' nicht da')), send(state) {
      for (const [k, c] of conns) if (c.open) { try { c.send(state); } catch { conns.delete(k); } }
      const now = performance.now(), used = new Set([...via].filter(([id]) => { const p = pads.get(id); if (p && now - p.seen > 60000) { pads.delete(id); via.delete(id); } return p && now - p.seen < 6000; }).map(([, w]) => w)), hb = now - beat > 700; if (hb) beat = now;
      cs.forEach((c, nr) => { if (c.connected && (hb || used.has(nr))) c.publish(base + '/h', JSON.stringify(state), { qos: 0 }); });
    } };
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
    const base = 'kurvenkracher/v2/' + code, heard = {}, now = () => performance.now(), fresh = w => heard[w] && now() - heard[w] < 2600; let conn = null, peer = null, cs = [], lastR = 0, link = '', t0 = now(), stopped = false;
    const setL = l => { if (l !== link) onLink(link = l); }, hear = (d, w) => { if (stopped) return; heard[w] = now(); setL('da'); onState(obj(d), null); };
    setL('suche'); relays(base + '/h', (t, d, nr) => { if (!fresh('direkt')) hear(d, nr); else heard[nr] = now(); }).then(c => { if (stopped) c.forEach(x => x.end(true)); else cs = c; });
    const join = () => { if (stopped || !peer || !peer.open || fresh('direkt')) return; try { conn?.close(); } catch {} const c = conn = peer.connect('kurvenkracher-' + code, { reliable: false, serialization: 'json' }); if (!c) return; c.on('data', d => { if (c === conn) hear(d, 'direkt'); }); c.on('error', () => {}); };
    (async () => { try { if (!window.Peer) await script(PEERJS); if (stopped) return; peer = new window.Peer(window.__PEER || {}); peer.on('open', join); peer.on('error', () => {}); peer.on('disconnected', () => setTimeout(() => { try { if (!peer.destroyed) peer.reconnect(); } catch {} }, 1500)); } catch {} })();
    let tj = now(); const iv = setInterval(() => { const any = Object.keys(heard).some(fresh); if (any) t0 = now(); else setL(now() - t0 > 12000 ? 'code' : heard.direkt || Object.keys(heard).length ? 'warte' : 'suche'); if (!fresh('direkt') && now() - tj > 7000) { tj = now(); join(); } }, 500);
    return { way: () => fresh('direkt') ? 'direkt' : Object.keys(heard).some(fresh) ? 'vermittelt' : '', close() { stopped = true; clearInterval(iv); try { peer?.destroy(); } catch {} cs.forEach(c => c.end(true)); },
      send(st) { const m = { ...st, t: Date.now() }; if (fresh('direkt') && conn?.open) { try { conn.send(m); return; } catch {} } if (now() - lastR < 45) return false; lastR = now(); let sent = false; const live = cs.findIndex((c, nr) => c?.connected && fresh(nr)); cs.forEach((c, nr) => { if (c?.connected && (live < 0 || nr === live)) { c.publish(base + '/p/' + st.pid, JSON.stringify(m), { qos: 0 }); sent = true; } }); return sent; } };
  }
  const bc = new BroadcastChannel('kurvenkracher'), id = 'p' + Math.random().toString(36).slice(2, 8);
  onLink('warte');
  bc.onmessage = e => { if (obj(e.data).host) { onLink('da'); onState(e.data.host, id); } };
  addEventListener('pagehide', () => bc.postMessage({ bye: id }));
  return { send(st) { bc.postMessage({ pad: id, st }); } };
}
