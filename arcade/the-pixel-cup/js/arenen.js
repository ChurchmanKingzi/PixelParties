// THE PIXEL CUP: die Arenen. Bild 400×256 (tools/arenen.py), dazu die Kampffläche für die Füße: Rechteck [links, oben, rechts, unten] oder gerundete Fläche
// (Mitte, Halbmesser, `eck` = 2 Ellipse, größer = eckiger). Noch ohne Besonderheiten (Spielgestalter 1.1.2027: erst einfache Arenen zum Testen).
export const ARENEN = {
  ring: { name: "Champions' Ring", text: 'Ropes, a mat and a roaring crowd.', bild: 'arena-ring', rand: [46, 64, 356, 209] },
  hoehle: { name: 'Crystal Cave', text: 'Tight, dark and full of crystals.', bild: 'arena-hoehle', mitte: [197, 160], halb: [146, 68], eck: 2.6 },
  plateau: { name: 'Sky Plateau', text: 'High above the clouds. Mind the view!', bild: 'arena-plateau', mitte: [202, 133], halb: [162, 78], eck: 2.1 },
};
export const WELT = [400, 256];
/** Wie weit außen liegt der Punkt? Bis 1 = innen. */
function mass(a, x, y) { const dx = Math.abs(x - a.mitte[0]) / a.halb[0], dy = Math.abs(y - a.mitte[1]) / a.halb[1]; return (dx ** a.eck + dy ** a.eck) ** (1 / a.eck); }
/** Nächster Punkt auf der Kampffläche. */
export function innen(a, x, y) {
  if (a.rand) { const [l, o, r, u] = a.rand; return [Math.max(l, Math.min(r, x)), Math.max(o, Math.min(u, y))]; }
  const m = mass(a, x, y); return m <= 1 ? [x, y] : [a.mitte[0] + (x - a.mitte[0]) / m, a.mitte[1] + (y - a.mitte[1]) / m];
}
/** Liegt der Punkt mehr als `luft` Pixel außerhalb? */
export function draussen(a, x, y, luft = 0) { const [ix, iy] = innen(a, x, y); return Math.hypot(ix - x, iy - y) > luft; }
export const mitteVon = (a) => a.mitte || [(a.rand[0] + a.rand[2]) / 2, (a.rand[1] + a.rand[3]) / 2];
const PLAETZE = { 2: [[-88, 0], [88, 0]], 3: [[-88, 0], [52, -46], [52, 46]], 4: [[-82, -44], [82, -44], [-82, 44], [82, 44]] };
/** Startplätze für n Kämpfer, alle ungefähr gleich weit auseinander; der erste (der Spieler) steht links. teams = Teamnummer je Kämpfer: Kämpfen zwei Teams, steht jedes auf seiner Seite. */
export const plaetze = (a, n = 2, teams = null) => {
  const [x, y] = mitteVon(a); let P = PLAETZE[n]; if (n > 2 && teams && new Set(teams).size === 2) P = teams.map((t, i) => { const T = teams.map((q, j) => j).filter(j => teams[j] === t); return [t === teams[0] ? -88 : 88, (T.indexOf(i) - (T.length - 1) / 2) * 56]; });
  return P.map(([p, q]) => innen(a, x + p, y + q));
};
