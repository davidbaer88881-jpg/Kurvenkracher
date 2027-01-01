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
export async function relays(subs, onMsg, onUp) {
  const cs = []; try { if (!window.mqtt) await script(MQTTJS); } catch { return cs; }
  RELAYS().forEach((url, nr) => { try {
    const c = window.mqtt.connect(url, { clientId: 'kk' + Math.random().toString(36).slice(2, 14), clean: true, keepalive: 20, reconnectPeriod: 2500, connectTimeout: 8000, queueQoSZero: false });
    c.on('connect', () => { c.subscribe(subs, { qos: 0 }); onUp?.(nr); }); c.on('message', (t, b) => onMsg(t, parse(b), nr)); c.on('error', () => {}); cs[nr] = c;
  } catch {} }); return cs;
}
// Direkte Leitung (WebRTC). Angebot und Antwort laufen über die Vermittler, danach geht jede Lenkbewegung ohne Umweg durchs WLAN.
const ICE = () => ({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }], iceCandidatePoolSize: 1 });
// Adressen einzeln nachreichen, sobald sie gefunden sind: Verbindung steht schneller, und späte Adressen (iPhone) gehen nicht verloren
const nachreichen = (pc, raus) => { pc.onicecandidate = e => { if (e.candidate) raus(e.candidate.toJSON()); }; };
const annehmen = (pc, warte) => ({ neu(c) { if (pc.remoteDescription) pc.addIceCandidate(c).catch(() => {}); else warte.push(c); }, los() { for (const c of warte.splice(0)) pc.addIceCandidate(c).catch(() => {}); } });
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
    const dcs = new Map(), alt = new Map(), eis = new Map(), an = (t, o) => { const j = JSON.stringify(o); cs.forEach(c => { if (c?.connected) c.publish(base + t, j, { qos: 0 }); }); };
    const got = (d, way) => { const id = String(d.pid || '').slice(0, 12); if (!id) return; const o = pads.get(id); if (o && +d.t < o.t) return; pads.set(id, { st: d, t: +d.t || 0, seen: performance.now() }); via.set(id, way); };
    // Antwort auf das Verbindungsangebot eines Handys; jedes Angebot nur einmal, egal über wie viele Vermittler es kommt
    const angebot = async d => { const id = String(d.pid || '').slice(0, 12), nr = String(d.nr || ''); if (d.c && typeof d.c === 'object') { let e = eis.get(id); if (!e || e.nr !== nr) { if (alt.get(id) === nr) return; eis.set(id, e = { nr, w: [] }); } e.a ? e.a.neu(d.c) : e.w.push(d.c); return; } if (!id || !nr || typeof d.sdp !== 'string' || alt.get(id) === nr || typeof RTCPeerConnection === 'undefined') return; alt.set(id, nr); try {
      const pc = new RTCPeerConnection(ICE()), v0 = eis.get(id), e0 = { nr, w: v0?.nr === nr ? v0.w : [] }; e0.a = annehmen(pc, e0.w); eis.set(id, e0); nachreichen(pc, c => an('/a/' + id, { nr, c })); pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') { if (dcs.get(id)?.pc === pc) dcs.delete(id); try { pc.close(); } catch {} } }; pc.ondatachannel = e => { const c = e.channel; c.onopen = () => { const v = dcs.get(id); dcs.set(id, { c, pc }); if (v && v.pc !== pc) try { v.pc.close(); } catch {} }; c.onmessage = m => got(parse(m.data), 'direkt'); c.onclose = () => { if (dcs.get(id)?.c === c) dcs.delete(id); try { pc.close(); } catch {} }; };
      await pc.setRemoteDescription({ type: 'offer', sdp: d.sdp }); e0.a.los(); const aw = await pc.createAnswer(); await pc.setLocalDescription(aw); an('/a/' + id, { nr, sdp: aw.sdp }); setTimeout(() => { if (dcs.get(id)?.pc !== pc) try { pc.close(); } catch {} }, 20000);
    } catch {} };
    relays([base + '/p/+', base + '/s/+'], (t, d, nr) => t.startsWith(base + '/s/') ? angebot(d) : got(d, nr), () => up(true)).then(c => cs = c);
    // Alle 20 ms ein winziges Lebenszeichen: Der WLAN-Chip der Handys schläft dann nicht ein (sonst kommen dort bis zu 100 ms dazu)
    setInterval(() => { for (const [k, o] of dcs) if (o.c.readyState === 'open' && o.c.bufferedAmount < 1500) { try { o.c.send('k'); } catch { dcs.delete(k); } } }, 20);
    (async () => { try {
      if (!window.Peer) await script(PEERJS); let peer; const start = () => {
        peer = new window.Peer('kurvenkracher-' + code, window.__PEER || {}); peer.on('open', () => up(true));
        peer.on('disconnected', () => setTimeout(() => { try { if (!peer.destroyed) peer.reconnect(); } catch {} }, 1500));
        peer.on('error', e => { if (e.type === 'unavailable-id' || peer.destroyed) { try { peer.destroy(); } catch {} setTimeout(start, 4000); } });
        peer.on('connection', c => { c.on('open', () => conns.set(c.peer, c)); c.on('data', d => got(obj(d), 'direkt')); c.on('close', () => conns.delete(c.peer)); c.on('error', () => conns.delete(c.peer)); });
      }; start(); } catch {} })();
    if (!await timeout(ready, 15000)) return { kind: 'none', pads, send() {} };
    return { kind: 'peer', code, pads, via, relays: () => cs.map((c, i) => (i + 1) + (c.connected ? ' da' : ' nicht da')), send(state) {
      // Echo: Damit misst jedes Handy seine eigene Verzögerung. q ordnet Zustände, die über mehrere Wege ankommen.
      state.q = Date.now(); for (const id in state.fb || {}) { const p = pads.get(id); if (p) { state.fb[id].et = p.t; state.fb[id].eh = Math.round(performance.now() - p.seen); } }
      const js = JSON.stringify(state); for (const [k, o] of dcs) if (o.c.readyState === 'open') { try { if (o.c.bufferedAmount < 9000) o.c.send(js); } catch { dcs.delete(k); } }
      for (const [k, c] of conns) if (c.open) { try { c.send(state); } catch { conns.delete(k); } }
      const now = performance.now(), used = new Set([...via].filter(([id]) => { const p = pads.get(id); if (p && now - p.seen > 60000) { pads.delete(id); via.delete(id); } return p && now - p.seen < 6000; }).map(([, w]) => w)), hb = now - beat > 700; if (hb) beat = now;
      cs.forEach((c, nr) => { if (c.connected && (hb || used.has(nr))) c.publish(base + '/h', js, { qos: 0 }); });
    } };
  }
  const bc = new BroadcastChannel('kurvenkracher');
  bc.onmessage = e => { const d = obj(e.data); if (d.pad) put(d.pad, d.st); if (d.bye) pads.delete(d.bye); };
  return { kind: 'local', pads, send(state) { bc.postMessage({ host: state }); } };
}

// Handy: send(state), onState(fn), onLink(fn)
export async function padNet(code, onState, onLink, pid = '') {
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
    const base = 'kurvenkracher/v2/' + code, heard = {}, now = () => performance.now(), fresh = w => heard[w] && now() - heard[w] < 2600, flott = () => heard.direkt && now() - heard.direkt < 280; /* direkt gilt nur, solange dort wirklich etwas ankommt */ let conn = null, peer = null, cs = [], lastR = 0, link = '', t0 = now(), stopped = false;
    const setL = l => { if (l !== link) onLink(link = l); }, spaet = {}, ping = { ms: null }; let q0 = 0, tq = 0, dc = null, dpc = null, off = '', eA = null, tb = 0;
    // Alte Zustände verwerfen; dabei merken, welcher Vermittler am schnellsten liefert
    const hear = (d, w) => { if (stopped) return; d = obj(d); heard[w] = now(); setL('da'); const q = +d.q || 0; if (q > q0) { q0 = q; tq = now(); if (w !== 'direkt') spaet[w] = (spaet[w] ?? 0) * .8; } else { if (q === q0 && w !== 'direkt') spaet[w] = (spaet[w] ?? 60) * .8 + (now() - tq) * .2; if (q) return; }
      const f = d.fb?.[pid]; if (f?.et) { const v = Math.max(0, Date.now() - f.et - (f.eh || 0)); ping.ms = ping.ms == null ? v : ping.ms * .85 + v * .15; } onState(d, null); };
    const an = (t, o) => { const j = JSON.stringify(o); cs.forEach(c => { if (c?.connected) c.publish(base + t, j, { qos: 0 }); }); };
    const bieten = async () => { if (stopped || !pid || typeof RTCPeerConnection === 'undefined' || (dc?.readyState === 'open' && fresh('direkt')) || !cs.some(c => c?.connected)) return; tb = now(); try { dpc?.close(); } catch {} try {
      const pc = dpc = new RTCPeerConnection(ICE()), c = pc.createDataChannel('k', { ordered: false, maxRetransmits: 0 }), nr = off = Math.random().toString(36).slice(2, 10); eA = annehmen(pc, []); c.onopen = () => { dc = c; heard.direkt = now(); }; c.onmessage = m => { if (m.data === 'k') { heard.direkt = now(); setL('da'); return; } hear(parse(m.data), 'direkt'); }; c.onclose = () => { if (dc === c) dc = null; };
      nachreichen(pc, k => { if (off === nr) an('/s/' + pid, { pid, nr, c: k }); }); pc.onconnectionstatechange = () => { if (pc === dpc && pc.connectionState === 'failed') { dc = null; setTimeout(bieten, 300); } };
      const o = await pc.createOffer(); await pc.setLocalDescription(o); if (off === nr && !stopped) an('/s/' + pid, { pid, nr, sdp: o.sdp });
    } catch {} };
    const antwort = d => { if (d.nr !== off || !dpc) return; if (d.c) return eA.neu(d.c); if (dpc.signalingState === 'have-local-offer' && typeof d.sdp === 'string') dpc.setRemoteDescription({ type: 'answer', sdp: d.sdp }).then(() => eA.los()).catch(() => {}); };
    // Handy war gesperrt oder kurz in einer anderen App: sofort neu verbinden statt auf Zeitüberschreitungen zu warten
    const wach = () => { if (stopped || document.hidden) return; cs.forEach(c => { try { if (!c.connected) c.reconnect(); } catch {} }); setTimeout(() => { if (!flott()) { dc = null; bieten(); } }, 900); }; document.addEventListener('visibilitychange', wach); addEventListener('online', wach);
    setL('suche'); let bald = 0; const weg = {}, mess = () => cs.forEach((c, nr) => { if (c?.connected) c.publish(base + '/e/' + pid, JSON.stringify({ nr, z: now() }), { qos: 0 }); else delete weg[nr]; }), im = setInterval(() => { if (!flott() || now() - t0m < 15000) mess(); }, 1500), t0m = now(); relays([base + '/h', base + '/a/' + pid, base + '/e/' + pid], (t, d, nr) => { if (t === base + '/e/' + pid) { const v = now() - d.z; if (d.nr === nr && v >= 0 && v < 5000) weg[nr] = weg[nr] == null ? v : weg[nr] * .6 + v * .4; return; } if (t !== base + '/h') return antwort(d); if (!flott()) hear(d, nr); else heard[nr] = now(); if (!bald) { bald = 1; bieten(); } }).then(c => { if (stopped) c.forEach(x => x.end(true)); else cs = c; });
    const join = () => { if (stopped || !peer || !peer.open || fresh('direkt') || now() - tb0 < 6000) return; try { conn?.close(); } catch {} const c = conn = peer.connect('kurvenkracher-' + code, { reliable: false, serialization: 'json' }); if (!c) return; c.on('data', d => { if (c === conn) hear(d, 'direkt'); }); c.on('error', () => {}); };
    (async () => { try { if (!window.Peer) await script(PEERJS); if (stopped) return; peer = new window.Peer(window.__PEER || {}); peer.on('open', join); peer.on('error', () => {}); peer.on('disconnected', () => setTimeout(() => { try { if (!peer.destroyed) peer.reconnect(); } catch {} }, 1500)); } catch {} })();
    const tb0 = now(); let tj = now(); const iv = setInterval(() => { const any = Object.keys(heard).some(fresh); if (any) t0 = now(); else setL(now() - t0 > 12000 ? 'code' : heard.direkt || Object.keys(heard).length ? 'warte' : 'suche'); if (!fresh('direkt') && now() - tj > 3000) { tj = now(); const st = dpc?.connectionState; if (bald && now() - tb > (st === 'connecting' || st === 'new' ? 11000 : 2500)) bieten(); join(); } }, 500);
    return { ping: () => ping.ms, way: () => flott() ? 'direkt' : Object.keys(heard).some(fresh) ? 'vermittelt' : '', close() { stopped = true; clearInterval(iv); clearInterval(im); document.removeEventListener('visibilitychange', wach); removeEventListener('online', wach); try { peer?.destroy(); } catch {} try { dpc?.close(); } catch {} cs.forEach(c => c.end(true)); },
      send(st) { const m = { ...st, t: Date.now() }; const js = JSON.stringify(m), gut = flott(); let raus = false;
        if (dc?.readyState === 'open') { try { if (dc.bufferedAmount < 3000) dc.send(js); raus = true; } catch {} } else if (conn?.open) { try { conn.send(m); raus = true; } catch {} }
        if (raus && gut) return; // Hakt die direkte Leitung, geht dasselbe sofort zusätzlich über das Internet
        if (now() - lastR < 28) return raus ? undefined : false; lastR = now(); let sent = raus; const L = cs.map((c, nr) => nr).filter(nr => cs[nr]?.connected), live = L.filter(fresh).sort((a, b) => (weg[a] ?? 900 + (spaet[a] ?? 99)) - (weg[b] ?? 900 + (spaet[b] ?? 99))).slice(0, 2);
        for (const nr of live.length ? live : L) { cs[nr].publish(base + '/p/' + st.pid, js, { qos: 0 }); sent = true; } return sent; } };
  }
  const bc = new BroadcastChannel('kurvenkracher'), id = 'p' + Math.random().toString(36).slice(2, 8);
  onLink('warte');
  bc.onmessage = e => { if (obj(e.data).host) { onLink('da'); onState(e.data.host, id); } };
  addEventListener('pagehide', () => bc.postMessage({ bye: id }));
  return { send(st) { bc.postMessage({ pad: id, st }); } };
}
