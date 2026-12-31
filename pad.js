import { CHARS, ITEMS, SLOT } from './data.js?v=18';
import { padNet, mode } from './net.js?v=18';
const $ = (s, r = document) => r.querySelector(s), store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
// Vibration je Ereignis; iPhones bieten Webseiten dafür keine Schnittstelle
const RUM = { taste: 12, kiste: [18, 40, 18], stoss: 45, landen: 70, stufe: 30, turbo: [35, 25, 90], start: [60, 40, 160], runde: [40, 60, 40], letzte: [60, 50, 60, 50, 160], treffer: [130, 40, 180], ziel: [80, 60, 80, 60, 80, 60, 300], gefahr: [50, 50, 50] };
let brummAn = true; export const brumm = e => { if (brummAn) try { navigator.vibrate?.(RUM[e] || 20); } catch {} };
// Steuerung: links lenken (schieben), rechts Knöpfe. Wird vom Handy-Controller UND vom Solo-Modus benutzt.
export function controls(root) {
  root.innerHTML = `<div class="steer" aria-label="Lenken"><div class="lane"><i></i></div><b class="knob"></b><span>Schieben zum Lenken</span></div>
  <div class="btns"><button class="b item" data-k="item" aria-label="Item"><span class="ic"></span><em>Item</em></button><button class="b brake" data-k="brake">Bremse</button><button class="b drift" data-k="drift">Drift</button><button class="b gas" data-k="gas">Gas</button></div>`;
  const st = { x: 0, d: 0, b: 0, g: 0, n: 0 }, steer = $('.steer', root), knob = $('.knob', root); let sid = null, x0 = 0; const held = new Map();
  const setX = v => { st.x = Math.round(Math.max(-1, Math.min(1, v)) * 100) / 100; knob.style.setProperty('--x', st.x); };
  steer.addEventListener('pointerdown', e => { if (sid !== null) return; sid = e.pointerId; x0 = e.clientX; try { steer.setPointerCapture(sid); } catch {} steer.classList.add('on'); const r = steer.getBoundingClientRect(); knob.style.left = (e.clientX - r.left) + 'px'; knob.style.top = (e.clientY - r.top) + 'px'; });
  steer.addEventListener('pointermove', e => { if (e.pointerId === sid) { const R = Math.min(74, steer.clientWidth * .36); setX((e.clientX - x0) / R); if (Math.abs(e.clientX - x0) > R) x0 = e.clientX - Math.sign(e.clientX - x0) * R; } });
  const up = e => { if (e.pointerId === sid) { sid = null; setX(0); steer.classList.remove('on'); } }; steer.addEventListener('pointerup', up); steer.addEventListener('pointercancel', up);
  const K = { drift: 'd', brake: 'b', gas: 'g' };
  root.querySelectorAll('.b').forEach(b => { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); held.set(e.pointerId, k); b.classList.add('on'); if (k === 'item') st.n++; else st[K[k]] = 1; brumm('taste'); }); const off = e => { if (held.get(e.pointerId) !== k) return; held.delete(e.pointerId); b.classList.remove('on'); if (K[k]) st[K[k]] = 0; }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, off); });
  root.addEventListener('contextmenu', e => e.preventDefault()); root.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  let cur; return { st, setX, item(id, n) { const k = id + '|' + n; if (k === cur) return; cur = k; $('.ic', root).innerHTML = id === '?' ? '<u class="roll"></u>' : ITEMS[id] ? ITEMS[id].i : ''; $('.item em', root).textContent = id === '?' ? '…' : ITEMS[id] ? (n > 1 ? n + '×' : 'Einsetzen') : 'Leer'; $('.item', root).classList.toggle('full', !!ITEMS[id]); } };
}
export function startPad(app) {
  const code0 = new URLSearchParams(location.search).get('r') || '', m = mode();
  let ch = +(store.get('kk-char') ?? Math.random() * 8 | 0) || 0, pid = null; try { pid = sessionStorage.getItem('kk-pid'); if (!pid) sessionStorage.setItem('kk-pid', pid = Math.random().toString(36).slice(2, 9)); } catch { pid = Math.random().toString(36).slice(2, 9); }
  app.className = 'pad';
  app.innerHTML = `<div class="ptop"><b class="pdot"></b><span class="pst">Verbinde …</span><button class="pz-btn">Pause</button><button class="full-btn" aria-label="Vollbild">Vollbild</button></div>
  <form class="pcode" hidden><label for="kk-code">Code vom großen Bildschirm</label><input id="kk-code" maxlength="4" autocomplete="off" autocapitalize="characters" value=""><button>Verbinden</button><p class="perr"></p></form>
  <div class="plob"><label for="kk-name">Dein Name</label><input id="kk-name" maxlength="10" autocomplete="off"><div class="pchars">${CHARS.map((c, i) => `<button data-c="${i}" style="--k:${c.kart}"><img src="img/c${i}.webp" alt=""><b>${c.n}</b><small>${c.a}</small></button>`).join('')}</div><div class="prow"><label class="tog"><input type="checkbox" id="kk-auto" checked><span>Gas automatisch</span></label><label class="tog"><input type="checkbox" id="kk-help" checked><span>Lenkhilfe</span></label><label class="tog vib"><input type="checkbox" id="kk-vib" checked><span>Vibration</span></label><label class="tog tilt"><input type="checkbox" id="kk-tilt"><span>Durch Kippen lenken</span></label></div><button class="go">Rennen starten</button></div>
  <div class="pnav" role="group" aria-label="Menü auf dem Bildschirm"><button data-n="0" aria-label="links">◀</button><button data-n="1" aria-label="hoch">▲</button><button data-n="2" aria-label="runter">▼</button><button data-n="3" aria-label="rechts">▶</button><button data-n="5">Zurück</button><button data-n="4" class="ok">OK</button></div><div class="prace" hidden><div class="pwarn">Ausweichen!</div><div class="pinfo"><b class="ppos"></b><span class="plap"></span></div><div class="ctl"></div></div>`;
  const nameI = $('#kk-name'), auto = $('#kk-auto'), tilt = $('#kk-tilt'), C = controls($('.ctl')); nameI.value = store.get('kk-name') || ''; auto.checked = store.get('kk-auto') !== '0';
  const vib = $('#kk-vib'); vib.checked = brummAn = store.get('kk-vib') !== '0'; if (!navigator.vibrate) $('.vib').hidden = true; vib.onchange = () => { brummAn = vib.checked; store.set('kk-vib', brummAn ? '1' : '0'); brumm('turbo'); };
  const help = $('#kk-help'); help.checked = store.get('kk-help') !== '0'; help.onchange = () => store.set('kk-help', help.checked ? '1' : '0');
  let nv = 0, nd = 0, pa = 0, net = null, go = 0, my = null, lastV = null, lastD = 0, lastW = 0, link = '', phase = 'lobby';
  const pick = i => { ch = i; store.set('kk-char', i); app.querySelectorAll('.pchars button').forEach((b, k) => b.classList.toggle('on', k === i)); }; pick(Math.min(7, ch));
  app.querySelectorAll('.pchars button').forEach(b => b.onclick = () => pick(+b.dataset.c));
  nameI.oninput = () => store.set('kk-name', nameI.value); auto.onchange = () => { store.set('kk-auto', auto.checked ? '1' : '0'); app.classList.toggle('auto', auto.checked); }; auto.onchange();
  app.querySelectorAll('.pnav button').forEach(b => b.onclick = () => { nd = +b.dataset.n; nv++; brumm('taste'); }); $('.pz-btn').onclick = () => { pa++; navigator.vibrate?.(20); };
  $('.go').onclick = () => { go++; brumm('taste'); }; $('.full-btn').onclick = () => { document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); };
  if (m === 'room' || typeof DeviceOrientationEvent === 'undefined') $('.tilt').hidden = true;
  let tiltOn = false; const onTilt = e => { if (!tiltOn || e.gamma == null) return; const a = screen.orientation?.angle ?? window.orientation ?? 0; const v = a === 90 ? e.beta : a === 270 || a === -90 ? -e.beta : e.gamma; C.setX(Math.abs(v) < 2.5 ? 0 : (v - Math.sign(v) * 2.5) / 24); };
  tilt.onchange = async () => { tiltOn = tilt.checked; if (tiltOn) { try { if (DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== 'granted') throw 0; addEventListener('deviceorientation', onTilt); } catch { tilt.checked = tiltOn = false; } } else C.setX(0); };
  try { navigator.wakeLock?.request('screen').catch(() => {}); } catch {}
  const show = (t, ok) => { $('.pst').textContent = t; app.classList.toggle('ok', !!ok); };
  function state(s, me) {
    phase = s.ph || 'lobby'; const id = me; const f = (s.fb && (s.fb[pid] || s.fb[id])) || null; my = f;
    const race = f && (phase === 'race' || phase === 'intro' || phase === 'count'); $('.plob').hidden = !!race; $('.prace').hidden = !race; app.classList.toggle('racing', !!race); app.classList.toggle('pausiert', !!s.pz); $('.pz-btn').textContent = s.pz ? 'Weiter' : 'Pause';
    app.classList.toggle('farbe', !!f); if (f) { app.style.setProperty('--me', SLOT[f.s] || '#fff'); app.style.setProperty('--mt', f.s === 2 ? '#16171a' : '#fff'); show(phase === 'lobby' ? `Spieler ${f.s + 1} – du bist drin` : phase === 'res' ? `Platz ${f.p}` : `Spieler ${f.s + 1}`, 1); $('.ppos').textContent = f.f ? `Ziel: ${f.p}.` : `${f.p || '–'}.`; $('.plap').textContent = f.f ? 'Geschafft!' : phase === 'race' ? `Runde ${f.l}/${s.laps}` : 'Gleich geht’s los'; C.item(f.i || '', f.q || 0); if ((f.d || 0) !== lastD) { lastD = f.d || 0; $('.drift').dataset.l = lastD; } if ((f.w || 0) !== lastW) { if (f.w && !lastW) brumm('gefahr'); lastW = f.w || 0; app.dataset.w = lastW; } if ((f.v || 0) !== lastV) { if (f.v && lastV != null) brumm(f.e); lastV = f.v || 0; } } else if (link === 'da') show(phase === 'lobby' ? 'Verbunden, Platz wird gesucht …' : 'Gerade sind alle vier Plätze belegt');
    $('.go').textContent = phase === 'res' ? 'Weiter' : 'Rennen starten';
  }
  function onLink(l) { link = l; if (l === 'da') { $('.pcode').hidden = true; show('Verbunden', 1); } else show({ suche: 'Verbinde …', warte: m === 'room' ? 'Öffne das Spiel jetzt auf dem großen Bildschirm' : 'Bildschirm nicht gefunden, versuche es weiter …', nicht: 'Hier geht keine Verbindung. Du musst bei Claude angemeldet und zu dieser Seite eingeladen sein.', code: 'Kein Spiel gefunden, ich suche weiter …' }[l] || l); if (l === 'code') { $('.pcode').hidden = false; $('.perr').textContent = 'Läuft das Spiel auf dem großen Bildschirm noch? Vergleiche die vier Buchstaben.'; } }
  const connect = async c => { try { net = await padNet(c, state, onLink); } catch { show('Verbindung fehlgeschlagen. Lade die Seite neu.'); } };
  if (m === 'peer' && !code0) { $('.pcode').hidden = false; show('Code eingeben'); } else connect(code0.toUpperCase());
  $('.pcode').onsubmit = e => { e.preventDefault(); const c = $('#kk-code').value.trim().toUpperCase(); if (c.length === 4) { net?.close?.(); net = null; connect(c); } };
  let last = '', t0 = 0; setInterval(() => { if (!net) return; const s = C.st, o = { pid, nm: nameI.value.slice(0, 10), c: ch, x: s.x, d: s.d, b: s.b, g: auto.checked ? 1 : s.g, n: s.n, h: help.checked ? 1 : 0, go, nv, nd, pa }, j = JSON.stringify(o), n = performance.now(); if (j !== last || (n - t0 > 600)) { if (net.send(m === 'room' ? { ...o, k: Math.round(n / 1000) } : o) !== false) { last = j; t0 = n; } } }, 33);
}
