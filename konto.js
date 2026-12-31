// Konto, Coins, Tagesstrecke: Verbindung zur Datenbank. Ohne Internet oder ohne Konto läuft das Spiel normal weiter.
export const AN = window.__AN ?? false; // Online erst an, wenn die Server-Funktionen freigegeben sind
const URL0 = window.__API || 'https://jrbfbvlwngvjzddfuesu.supabase.co/rest/v1/rpc/kk_api', KEY = 'sb_publishable_Oh8bUHeWTKHi1qyqZF9YiQ_WHXwReEa';
const ls = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
export { ls };
export const K = { tok: ls.get('kk-tok', null), ich: ls.get('kk-ich', null) };
export function merke(r) { if (r?.tok) { K.tok = r.tok; ls.set('kk-tok', r.tok); } if (r?.ich) { K.ich = r.ich; const { mail, ...rest } = r.ich; ls.set('kk-ich', rest); } dispatchEvent(new Event('kk-konto')); return r; }
export function abmelden() { K.tok = K.ich = null; ls.set('kk-tok', null); ls.set('kk-ich', null); dispatchEvent(new Event('kk-konto')); }
export async function api(a, d = {}) {
  if (!AN) throw new Error('Online gibt es gerade nicht.'); let r, j; const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
  try { r = await fetch(URL0, { method: 'POST', signal: c.signal, headers: { 'content-type': 'application/json', apikey: KEY }, body: JSON.stringify({ a, d, tk: K.tok }) }); j = await r.json(); } catch { throw new Error('Keine Verbindung. Prüfe das Internet.'); } finally { clearTimeout(t); }
  if (!r.ok) throw new Error(j?.code === 'P0001' ? j.message : 'Der Server antwortet gerade nicht. Versuch es gleich nochmal.');
  if (j?.fehler) { if (j.abgemeldet) abmelden(); throw new Error(j.fehler); }
  return merke(j);
}
// Lack und Turbo-Flammen gibt es für Coins, die Reihenfolge ist die Kennung fürs Handy
export const LACK = [['team', 'Teamfarbe', null, 0, 1], ['mango', 'Mango', '#ff9d1c', 150, 1], ['minze', 'Minze', '#37e0b0', 150, 1], ['himmel', 'Himmelblau', '#3aa8ff', 150, 1], ['flieder', 'Flieder', '#b07bff', 250, 2], ['nacht', 'Mattschwarz', '#1b1d24', 400, 3, .2, .75], ['perle', 'Perlmutt', '#f3ecff', 600, 4, .55, .22], ['kupfer', 'Kupfer', '#d9763a', 900, 5, 1, .24], ['chrom', 'Chrom', '#e9eef6', 1500, 7, 1, .07], ['gold', 'Gold', '#ffbe2e', 3000, 10, 1, .16]].map(([id, n, f, p, l, me, ra]) => ({ id, n, f, p, l, me, ra }));
export const SPUR = [['feuer', 'Feuer', ['#ff9a1f', '#ff5a1a'], 0, 1], ['eis', 'Eis', ['#8fe9ff', '#2f9bff'], 250, 1], ['gift', 'Gift', ['#b6ff3a', '#39d353'], 250, 2], ['pink', 'Bubblegum', ['#ff8ad8', '#ff3d9a'], 400, 3], ['blitz', 'Blitz', ['#fff27a', '#b06bff'], 800, 5], ['regenbogen', 'Regenbogen', ['#ff4b4b', '#ffd31a', '#39d353', '#2f9bff', '#c56bff'], 2000, 8]].map(([id, n, f, p, l]) => ({ id, n, f, p, l }));
export const TUNING = [['m', 'Motor', 'Mehr Endtempo'], ['g', 'Lenkung', 'Wendiger in Kurven'], ['t', 'Turbo', 'Drift lädt schneller']], TPREIS = [200, 500, 1200];
export const EVENT = { klassik: ['Klassik', 'Drei Chilis, sonst nur du und die Strecke.'], drift: ['Drift-Tag', 'Drift-Turbos halten viel länger.'], chili: ['Chili-Tag', 'Neun Chilis im Gepäck. Teile sie dir ein.'], leicht: ['Federleicht', 'Alle Karts fliegen viel weiter.'], eis: ['Rutschpartie', 'Die Reifen brechen beim Driften weit aus.'], ladung: ['Schnelllader', 'Der Drift lädt doppelt so schnell.'] };
export const AUFG = { tag: 'Fahre die Tagesstrecke', rennen: 'Beende 3 Fahrten', turbo: 'Zünde 20 Drift-Turbos', sieg: 'Gewinne ein Rennen', podest: 'Fahre 2 Mal aufs Podest', strecken: 'Fahre auf 3 verschiedenen Strecken' };
// Laufzeit eines Rennens beim Server anmelden und danach melden
export async function anmelden(art, strecke, cls) { if (!K.tok || !AN) return null; try { return (await api('start', { art, strecke, cls })).id; } catch (e) { return { fehler: e.message }; } }
// Aussehen und Ausbau auf ein Kart anwenden
export const deko = i => { const q = i || {}; return { lk: Math.max(0, LACK.findIndex(l => l.id === q.lack)), sp: Math.max(0, SPUR.findIndex(l => l.id === q.spur)), tn: q.tuning ? [q.tuning.m | 0, q.tuning.g | 0, q.tuning.t | 0] : [0, 0, 0] }; };
export const lackiere = (m, lk) => { const l = LACK[lk]; if (!l?.f || !m.lack) return; if (l.me != null) { m.lack[0].metalness = l.me; m.lack[0].roughness = l.ra; if (l.me === 1) { m.lack[0].clearcoat = .4; m.lack[0].envMapIntensity = 1.5; } if (l.id === 'nacht') m.lack[0].clearcoat = 0; if (l.id === 'perle') { m.lack[0].iridescence = 1; m.lack[0].iridescenceIOR = 1.6; } } };
