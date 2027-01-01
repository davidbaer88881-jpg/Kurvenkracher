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
// Reifen: Tempo, Antritt, Lenkung, Tempo neben der Strecke, Turbo-Ladung · Flügel: Flugdauer, Flugtempo, Wendigkeit
export const REIFEN = [
  { n: 'Allrounder', t: 'Kann alles ordentlich.', sp: 1, ac: 1, ha: 1, off: .54, mt: 1 },
  { n: 'Slicks', t: 'Schnell auf der Straße, langsam auf der Wiese.', sp: 1.02, ac: .95, ha: .98, off: .42, mt: 1 },
  { n: 'Stollen', t: 'Fährt fast überall gleich schnell.', sp: .988, ac: 1.08, ha: 1, off: .84, mt: 1 },
  { n: 'Driftgummis', t: 'Beim Driften lädt der Turbo schneller.', sp: .992, ac: 1, ha: 1.04, off: .52, mt: 1.28 },
];
export const FLUEGEL = [
  { n: 'Segler', t: 'Ausgewogen und leicht zu fliegen.', fl: 1, fs: 1, fh: 1 },
  { n: 'Drachen', t: 'Bleibt am längsten in der Luft.', fl: 1.35, fs: .98, fh: .95 },
  { n: 'Düse', t: 'Fliegt am schnellsten, landet früher.', fl: .8, fs: 1.09, fh: .95 },
  { n: 'Libelle', t: 'Lenkt in der Luft am besten.', fl: 1.05, fs: .99, fh: 1.4 },
];
export const bauen = (c, t = 0, w = 0) => { const q = CHARS[c], r = REIFEN[t] || REIFEN[0], f = FLUEGEL[w] || FLUEGEL[0]; return { ...q, sp: q.sp * r.sp, ac: q.ac * r.ac, ha: q.ha * r.ha, off: r.off, mt: r.mt, fl: f.fl, fs: f.fs, fh: f.fh }; };
export const SLOT = ['#ff3d57', '#2f8bff', '#ffc21a', '#2fd06b'];
const G = (k, n) => [k, { n, i: `<img src="img/i-${k}.webp" alt="${n}">` }];
export const ITEMS = Object.fromEntries([
  G('chili', 'Chili'),
  G('chili3', 'Dreifach-Chili'),
  G('glibber', 'Glibber'),
  G('wespe', 'Spürwespe'),
  G('ball', 'Flummi'),
  G('blase', 'Schutzblase'),
  G('wolke', 'Gewitterwolke'),
  G('haken', 'Enterhaken'),
  G('ring', 'Tauschring'),
  G('bass', 'Bassbox'),
  G('duese', 'Turbodüse'),
]);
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
    bridge: [[.625, .69]], gallery: [[.445, .50]], obst: [.13, .335, .90], ramp: [.045], fly: [.26], kurz: [[.579, .736]], arch: [.20, .535, .80], pads: [.17, .36, .62, .86], boxes: [.085, .225, .42, .555, .78] },
  { id: 'lagune', n: 'Lagunenring', sub: 'Palmen, Brücke, Abendsonne', theme: 'lagune', w: 8.5, seed: 3,
    p: [[-70, -110, 4], [0, -112, 4], [70, -108, 5], [120, -88, 10], [134, -46, 19], [104, -14, 27], [60, -4, 30], [40, 28, 24], [66, 58, 15], [112, 62, 8], [142, 92, 12], [122, 134, 18], [66, 140, 24], [12, 122, 17], [-16, 80, 9], [-52, 56, 14], [-100, 72, 21], [-146, 56, 14], [-156, 6, 7], [-141, -38, 9], [-132, -84, 5]],
    bridge: [[.50, .61]], gallery: [[.27, .34]], obst: [.215, .47, .80], ramp: [.86, .045], fly: [.555], kurz: [[.678, .916]], arch: [.17, .42, .77], pads: [.12, .40, .72, .945], boxes: [.09, .25, .45, .65, .83] },
  { id: 'frost', n: 'Frostpass', sub: 'Bergstraße unter Polarlicht', theme: 'frost', w: 8, seed: 9,
    p: [[-60, -120, 6], [10, -122, 6], [74, -112, 8], [108, -74, 15], [92, -32, 25], [104, 8, 34], [146, 34, 40], [140, 84, 44], [92, 98, 38], [58, 66, 28], [22, 36, 22], [-18, 52, 29], [-24, 96, 36], [-62, 126, 28], [-112, 112, 18], [-124, 66, 12], [-92, 30, 17], [-86, -10, 12], [-124, -42, 7], [-122, -94, 6]],
    bridge: [[.22, .30], [.60, .66]], gallery: [[.475, .53]], obst: [.20, .58, .85], ramp: [.77], fly: [.06], kurz: [[.397, .644]], arch: [.33, .72, .88], pads: [.14, .36, .60, .81], boxes: [.10, .26, .375, .55, .74] },
  { id: 'neon', n: 'Neonhafen', sub: 'Nachtfahrt durch die Hafenstadt', theme: 'neon', w: 9, seed: 21,
    p: [[-80, -100, 4], [-10, -100, 4], [60, -100, 4], [112, -92, 6], [128, -52, 12], [104, -22, 20], [50, -26, 26], [6, -22, 20], [-8, 14, 13], [26, 40, 8], [84, 34, 13], [128, 52, 20], [130, 100, 14], [90, 124, 8], [30, 116, 12], [-20, 92, 19], [-66, 104, 24], [-118, 96, 17], [-140, 52, 10], [-126, 8, 14], [-138, -34, 8], [-134, -82, 5]],
    bridge: [[.28, .36], [.685, .76]], gallery: [[.12, .20], [.80, .86]], obst: [.24, .53, .90], ramp: [.045], fly: [.41], kurz: [[.664, .883]], arch: [], pads: [.07, .32, .48, .74], boxes: [.10, .26, .46, .62, .78] },
  { id: 'bonbon', n: 'Bonbonbucht', sub: 'Zuckerwatte, Lollis, rosa Meer', theme: 'lagune', welt: 'bonbon', musik: ['lagune', 1.06], w: 9.5, seed: 12,
    p: [[-80, -115, 4], [-10, -118, 4], [60, -114, 5], [116, -98, 10], [146, -56, 18], [128, -12, 26], [84, 4, 30], [44, -26, 24], [2, -50, 16], [-40, -32, 10], [-34, 10, 13], [10, 28, 20], [60, 52, 26], [112, 56, 20], [146, 92, 12], [116, 134, 9], [58, 128, 15], [14, 96, 20], [-34, 84, 16], [-70, 118, 10], [-120, 122, 7], [-148, 82, 9], [-124, 44, 15], [-92, 14, 19], [-104, -30, 12], [-142, -62, 7], [-130, -102, 4]],
    bridge: [[.15, .21]], gallery: [[.31, .36]], obst: [.25, .565, .945], ramp: [.045, .275], fly: [.415], kurz: [[.66, .88]], arch: [.12, .61, .80], pads: [.085, .245, .395, .595, .76], boxes: [.075, .20, .375, .545, .735, .915] },
  { id: 'lava', n: 'Lavakessel', sub: 'Glut, Asche und enge Kehren', theme: 'kupfer', welt: 'lava', musik: ['kupfer', 1.08], w: 9, seed: 31,
    p: [[-100, -108, 6], [-30, -112, 6], [40, -106, 9], [98, -116, 14], [142, -88, 20], [136, -40, 27], [92, -30, 32], [56, -58, 26], [10, -64, 18], [-34, -40, 12], [-20, 4, 16], [30, 6, 24], [74, 26, 32], [124, 18, 36], [150, 60, 30], [122, 104, 22], [74, 92, 16], [30, 62, 20], [-14, 58, 26], [-30, 100, 32], [-70, 128, 26], [-122, 118, 18], [-140, 72, 12], [-96, 44, 9], [-72, 12, 13], [-104, -30, 11], [-146, -56, 7], [-138, -96, 6]],
    bridge: [[.11, .17]], gallery: [[.50, .56]], obst: [.21, .395, .83], ramp: [.05, .43], fly: [.265], kurz: [[.63, .89]], arch: [.18, .585, .915], pads: [.09, .245, .41, .61, .76], boxes: [.08, .23, .385, .475, .595, .725, .935] },
];
export const CLASSES = [{ n: 'Gemütlich', v: 25 }, { n: 'Flott', v: 30 }, { n: 'Irre', v: 36 }];
