export const CHARS = [
  { n: 'Rosti', a: 'Fuchs', c: '#ff5a1f', c2: '#ffd9a8', kart: '#ff4b2b', kind: 'fox', sp: 1, ac: 1, ha: 1 },
  { n: 'Blubb', a: 'Axolotl', c: '#ff9ac4', c2: '#e2437f', kart: '#ff4f9a', kind: 'axo', sp: .985, ac: 1.12, ha: 1.05 },
  { n: 'Quak', a: 'Frosch', c: '#46c22e', c2: '#e9f7b0', kart: '#1fae4b', kind: 'frog', sp: .99, ac: 1.06, ha: 1.04 },
  { n: 'Bruno', a: 'Dachs', c: '#5b6170', c2: '#ffffff', kart: '#2b57ff', kind: 'badger', sp: 1.02, ac: .9, ha: .96 },
  { n: 'Bit', a: 'Roboter', c: '#dfe6ee', c2: '#19d3e6', kart: '#12b5cf', kind: 'bot', sp: 1.015, ac: .94, ha: .98 },
  { n: 'Mieze', a: 'Katze', c: '#7a4ad8', c2: '#ffe08a', kart: '#8b3dff', kind: 'cat', sp: .995, ac: 1.04, ha: 1.02 },
  { n: 'Uhli', a: 'Eule', c: '#9a6236', c2: '#f7e3bd', kart: '#ffb400', kind: 'owl', sp: 1.005, ac: 1, ha: 1 },
  { n: 'Zapf', a: 'Kaktus', c: '#2f9e6a', c2: '#ff7ab8', kart: '#e8edf2', kind: 'cactus', sp: 1.01, ac: .97, ha: .98 },
];
export const SLOT = ['#ff3d57', '#2f8bff', '#ffc21a', '#2fd06b'];
const S = b => `<svg viewBox="0 0 64 64" fill="none" stroke="#1a1030" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${b}</svg>`;
const chili = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M20 18C44 12 54 30 40 58C38 40 32 34 18 32Z" fill="#ff3b1f"/><path d="M20 18C12 20 12 28 18 32C24 30 26 22 20 18Z" fill="#37b34a"/><path d="M15 24C10 20 10 14 12 9"/></g>`;
export const ITEMS = {
  chili: { n: 'Chili', i: S(chili(0, 0, 1)) },
  chili3: { n: 'Dreifach-Chili', i: S(chili(-2, -2, .72) + chili(20, 4, .72) + chili(6, 20, .72)) },
  glibber: { n: 'Glibber', i: S('<path d="M8 46C4 34 16 32 18 22C20 10 40 8 44 22C46 32 60 34 56 46C52 58 12 58 8 46Z" fill="#8be01f"/><circle cx="26" cy="30" r="5" fill="#fff"/><circle cx="40" cy="30" r="5" fill="#fff"/><circle cx="27" cy="31" r="1.5"/><circle cx="39" cy="31" r="1.5"/><path d="M26 42C30 46 36 46 40 42"/>') },
  wespe: { n: 'Spürwespe', i: S('<path d="M30 26C22 8 6 12 14 26ZM36 26C44 8 60 12 50 26Z" fill="#d8f3ff"/><ellipse cx="32" cy="36" rx="20" ry="12" fill="#ffc21a"/><path d="M26 25V47M36 24V48" stroke-width="6"/><path d="M52 36L60 38"/><circle cx="19" cy="33" r="2" fill="#1a1030"/>') },
  ball: { n: 'Flummi', i: S('<circle cx="32" cy="32" r="22" fill="#19c3ff"/><path d="M12 24C26 30 42 14 40 11M12 40C32 44 52 30 53 24M28 54C40 50 54 40 54 34" stroke="#fff" stroke-width="5"/><circle cx="32" cy="32" r="22"/>') },
  blase: { n: 'Schutzblase', i: S('<circle cx="32" cy="32" r="24" fill="#b7f0ff" fill-opacity=".85"/><path d="M18 26C20 20 24 17 29 16" stroke="#fff" stroke-width="5"/><path d="M32 22L42 26V34C42 40 37 44 32 46C27 44 22 40 22 34V26Z" fill="#2f8bff"/>') },
  wolke: { n: 'Gewitterwolke', i: S('<path d="M14 36C4 34 6 20 18 22C20 10 40 8 44 20C58 18 60 36 48 36Z" fill="#6c5bd6"/><path d="M34 32L24 46H32L28 58L44 42H35L40 32Z" fill="#ffe14a"/>') },
  haken: { n: 'Enterhaken', i: S('<path d="M8 56L30 34" stroke="#8a5a30" stroke-width="7"/><path d="M28 36L40 24" stroke-width="8"/><path d="M40 24C34 10 50 4 56 14M40 24C54 30 60 16 56 14M40 24L52 12" stroke="#c9d3e2" stroke-width="7"/><path d="M34 6C44 4 54 6 57 13C60 22 58 30 52 34" fill="none"/>') },
  ring: { n: 'Tauschring', i: S('<circle cx="32" cy="32" r="22" stroke="#9b5bff" stroke-width="10"/><circle cx="32" cy="32" r="27"/><circle cx="32" cy="32" r="16"/><path d="M22 28H40L35 22M42 37H24L29 43" stroke="#ff4fd8" stroke-width="5"/>') },
  bass: { n: 'Bassbox', i: S('<rect x="14" y="8" width="36" height="48" rx="6" fill="#2b2942"/><circle cx="32" cy="38" r="12" fill="#ff3d8b"/><circle cx="32" cy="38" r="4" fill="#fff"/><circle cx="32" cy="18" r="5" fill="#19c3ff"/><path d="M8 24C4 32 4 40 8 46M56 24C60 32 60 40 56 46" stroke="#ffc21a" stroke-width="4"/>') },
  duese: { n: 'Turbodüse', i: S('<path d="M10 32C10 22 20 18 34 18H48L54 32L48 46H34C20 46 10 42 10 32Z" fill="#e8edf2"/><circle cx="24" cy="32" r="7" fill="#2f8bff"/><path d="M38 18V46" /><path d="M54 24L62 32L54 40Z" fill="#ff8a1f"/>') },
};
// Zufall je nach Platzierung: vorne Verteidigung, hinten Aufholjagd
const W = { chili: [2, 6, 5], chili3: [0, 2, 6], glibber: [6, 3, 0], wespe: [1, 5, 4], ball: [4, 4, 1], blase: [5, 2, 1], wolke: [0, .4, 2], duese: [0, .2, 4], haken: [0, 4, 3], ring: [0, 1.6, 1.2], bass: [4, 2, 1] };
export function rollItem(rel) { // rel 0 = Erster, 1 = Letzter
  const k = Object.keys(W), w = k.map(i => { const [a, b, c] = W[i]; return rel < .5 ? a + (b - a) * rel * 2 : b + (c - b) * (rel - .5) * 2; });
  if (rel === 0) for (const q of ['wespe', 'haken', 'ring']) w[k.indexOf(q)] = 0;
  let r = Math.random() * w.reduce((x, y) => x + y, 0); for (let i = 0; i < k.length; i++) if ((r -= w[i]) <= 0) return k[i]; return 'chili';
}
// Strecken: Punkte [x, z, Höhe]; Bereiche als Anteil der Runde 0..1
export const TRACKS = [
  { id: 'kupfer', n: 'Kupferschlucht', sub: 'Altes Bergwerk am türkisen See', theme: 'kupfer', w: 9, seed: 5,
    p: [[-90, -100, 5], [-20, -104, 5], [50, -100, 7], [108, -112, 12], [146, -74, 20], [126, -28, 28], [78, -34, 24], [30, -44, 15], [-14, -20, 10], [4, 24, 14], [56, 22, 22], [104, 30, 30], [138, 72, 34], [106, 118, 27], [48, 108, 18], [14, 74, 12], [-30, 70, 16], [-60, 112, 23], [-116, 110, 18], [-146, 64, 10], [-108, 26, 14], [-96, -16, 20], [-142, -48, 12], [-138, -92, 6]],
    bridge: [[.625, .69]], gallery: [[.445, .50]], obst: [.13, .335, .90], ramp: [.26, .045], arch: [.20, .565, .80], pads: [.17, .36, .60, .86], boxes: [.085, .225, .42, .585, .76] },
  { id: 'lagune', n: 'Lagunenring', sub: 'Palmen, Brücke, Abendsonne', theme: 'lagune', w: 8.5, seed: 3,
    p: [[-70, -110, 4], [0, -112, 4], [70, -108, 5], [120, -88, 10], [134, -46, 19], [104, -14, 27], [60, -4, 30], [40, 28, 24], [66, 58, 15], [112, 62, 8], [142, 92, 12], [122, 134, 18], [66, 140, 24], [12, 122, 17], [-16, 80, 9], [-52, 56, 14], [-100, 72, 21], [-146, 56, 14], [-156, 6, 7], [-141, -38, 9], [-132, -84, 5]],
    bridge: [[.50, .61]], gallery: [[.27, .34]], obst: [.215, .47, .80], ramp: [.555, .86], arch: [.17, .42, .74], pads: [.12, .40, .70, .93], boxes: [.09, .25, .45, .66, .83] },
  { id: 'frost', n: 'Frostpass', sub: 'Bergstraße unter Polarlicht', theme: 'frost', w: 8, seed: 9,
    p: [[-60, -120, 6], [10, -122, 6], [74, -112, 8], [108, -74, 15], [92, -32, 25], [104, 8, 34], [146, 34, 40], [140, 84, 44], [92, 98, 38], [58, 66, 28], [22, 36, 22], [-18, 52, 29], [-24, 96, 36], [-62, 126, 28], [-112, 112, 18], [-124, 66, 12], [-92, 30, 17], [-86, -10, 12], [-124, -42, 7], [-122, -94, 6]],
    bridge: [[.22, .30], [.60, .66]], gallery: [[.475, .53]], obst: [.20, .58, .85], ramp: [.43, .06], arch: [.13, .35, .72, .88], pads: [.14, .37, .60, .81], boxes: [.10, .26, .40, .55, .75] },
  { id: 'neon', n: 'Neonhafen', sub: 'Nachtfahrt durch die Hafenstadt', theme: 'neon', w: 9, seed: 21,
    p: [[-80, -100, 4], [-10, -100, 4], [60, -100, 4], [112, -92, 6], [128, -52, 12], [104, -22, 20], [50, -26, 26], [6, -22, 20], [-8, 14, 13], [26, 40, 8], [84, 34, 13], [128, 52, 20], [130, 100, 14], [90, 124, 8], [30, 116, 12], [-20, 92, 19], [-66, 104, 24], [-118, 96, 17], [-140, 52, 10], [-126, 8, 14], [-138, -34, 8], [-134, -82, 5]],
    bridge: [[.28, .36], [.685, .76]], gallery: [[.12, .20], [.80, .86]], obst: [.24, .53, .90], ramp: [.70, .41], arch: [], pads: [.07, .32, .48, .74], boxes: [.10, .26, .46, .60, .78] },
];
export const CLASSES = [{ n: 'Gemütlich', v: 25 }, { n: 'Flott', v: 30 }, { n: 'Irre', v: 36 }];
