// MOE WARS: Werte der Spielerin und Verbesserungen (Roguelite). Nach jedem Boss eine von dreien. Neue Verbesserung = neuer Eintrag in UPGRADES;
// `geht` sperrt ausgereizte, `tu` ändert die Werte (und füllt bei Bedarf sofort auf).
export const startwerte = () => ({
  herzen: 3, bomben: 3,
  tempo: 165, frequenz: 2, schaden: 1, schussTempo: 330, schussGroesse: 2, herzenProSchuss: 1, schutzzeit: 2, magnet: 40,
});
export const UPGRADES = {
  beliebt: { name: 'Fan Club', text: '+1 Heart, and all Hearts are refilled.', zeichen: 'herz', geht: (w) => w.herzen < 8, tu: (w, p) => { w.herzen++; p.herzen = w.herzen; } },
  frequenz: { name: 'Love Letters', text: 'Shoot faster: +0.75 shots per second.', zeichen: 'schuss', geht: (w) => w.frequenz < 6, tu: (w) => { w.frequenz += .75; } },
  tempo: { name: 'Swift Wings', text: 'Fly 15% faster.', zeichen: 'fluegel', geht: (w) => w.tempo < 260, tu: (w) => { w.tempo = Math.round(w.tempo * 1.15); } },
  doppelt: { name: 'Double Date', text: '+1 heart per shot, side by side.', zeichen: 'doppelt', geht: (w) => w.herzenProSchuss < 3, tu: (w) => { w.herzenProSchuss++; } },
  gross: { name: 'Big Crush', text: 'Bigger hearts that hit 50% harder.', zeichen: 'gross', geht: (w) => w.schussGroesse < 4, tu: (w) => { w.schussGroesse++; w.schaden += .5; } },
  vorrat: { name: 'MOE Stockpile', text: '+3 MOE Bombs right now.', zeichen: 'bombe', geht: (w, p) => p.bomben < 9, tu: (w, p) => { p.bomben = Math.min(9, p.bomben + 3); } },
  schutz: { name: 'Pity Points', text: 'Stay safe 1 second longer after a hit.', zeichen: 'schutz', geht: (w) => w.schutzzeit < 4, tu: (w) => { w.schutzzeit++; } },
};
/** Drei verschiedene, noch mögliche Verbesserungen ziehen. */
export function ziehe(s, n = 3) {
  const topf = Object.keys(UPGRADES).filter(k => UPGRADES[k].geht(s.werte, s.spieler)), raus = [];
  while (raus.length < n && topf.length) raus.push(topf.splice(Math.floor(s.zufall() * topf.length), 1)[0]);
  return raus;
}
