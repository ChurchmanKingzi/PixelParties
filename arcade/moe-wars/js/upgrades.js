// MOE WARS: Werte der Spielerin und Verbesserungen. Jede Stufe hat ihren EIGENEN Pool aus drei Verbesserungen, passend zu ihrem Boss (Spielgestalter
// 31.12.2026). Wer eine Stufe schafft, wählt eine davon und behält sie dauerhaft, egal, wo er danach einsteigt; schafft er die Stufe noch einmal,
// ersetzt die neue Wahl die alte. Gespeichert wird je Stufe die Kennung (main.js, `upg` = { Stufennummer ab 0: Kennung }), die Werte entstehen daraus
// immer frisch (werteAus). Verbesserungen verändern das Spielgefühl; was nur Herzen oder Bomben schenkt, gehört hier nicht hinein. Neue Verbesserung: Eintrag in UPGRADES, Kennung in POOLS, Symbol in tools/umwelt.py (symbole).
export const startwerte = () => ({
  herzen: 3, bomben: 3,            // Anfang eines Laufs: Herzen haben keine Obergrenze, Bomben höchstens 9
  tempo: 165, frequenz: 5, schaden: 1, schussTempo: 430, schussGroesse: 2, herzenProSchuss: 1, schutzzeit: 2, magnet: 40,
  trefferR: 2.5,                   // Trefferstelle: genau das kleine Herz auf Molinda, sonst nichts (Spielgestalter 31.12.2026)
  streif: 0,                       // so viel schneller schießt sie kurz nach einem Beinahe-Treffer (Faktor)
  durch: 0,                        // so viele Gegner durchschlägt ein Herz
  vogel: 0,                        // alle so viele Sekunden ein Cute Bird (0 = nie)
  bombeKraft: 1, bombeSchutz: 0,   // MOE Bomb: Schaden an Bossen, Schutzsekunden
  lenk: 0,                         // Herzen lenken nach (Bogenmaß je Sekunde)
  krit: 0,                         // jeder so vielte Schuss trifft dreifach
  winkel: 0,                       // Zusatzschuss schräg daneben (Bogenmaß), abwechselnd links und rechts
  sprung: 0,                       // so oft springt ein Herz zum nächsten Gegner weiter; ebenso oft prallt es vom Rand ab
  teil: 0,                         // Herzen teilen sich beim Treffer
  taenzer: 0,                      // kreisende Schutzherzen
  knall: 0,                        // Umkreis, in dem ein Treffer mitreißt
  zugabe: 0,                       // so oft je Stufe steht sie wieder auf
  rampe: 0,                        // Sekunden doppeltes Feuer nach einer MOE Bomb
  hinten: 0,                       // schießt auch nach hinten
});
export const UPGRADES = {
  // Melissa
  frequenz: { name: 'Love Letters', text: 'Shoot faster: +1.5 shots per second.', zeichen: 'schuss', tu: (w) => { w.frequenz += 1.5; } },
  gross: { name: 'Big Crush', text: 'Bigger hearts that hit 50% harder.', zeichen: 'gross', tu: (w) => { w.schussGroesse++; w.schaden += .5; } },
  blick: { name: 'Side Glance', text: 'Every shot brings another one along at a slight angle.', zeichen: 'blick', tu: (w) => { w.winkel = .24; } },
  // Monami
  tempo: { name: 'Swift Wings', text: 'Fly 15% faster.', zeichen: 'fluegel', tu: (w) => { w.tempo = Math.round(w.tempo * 1.15); } },
  magnet: { name: 'Animal Magnetism', text: 'Pick-ups fly to you from far away.', zeichen: 'magnet', tu: (w) => { w.magnet = 170; } },
  voegel: { name: 'Bird Buddies', text: 'A Cute Bird attacks for you every 3 seconds.', zeichen: 'voegel', tu: (w) => { w.vogel = 3; } },
  // Mini
  doppelt: { name: 'Double Date', text: '+1 heart per shot, side by side.', zeichen: 'doppelt', tu: (w) => { w.herzenProSchuss++; } },
  schutz: { name: 'Nine Lives', text: 'Stay safe 1 second longer after a hit.', zeichen: 'schutz', tu: (w) => { w.schutzzeit++; } },
  wolle: { name: 'Yarn Ball', text: 'Hearts bounce off walls and on to the next Fan.', zeichen: 'wolle', tu: (w) => { w.sprung = 1; } },
  // Monia
  rakete: { name: 'Rocket Hearts', text: 'Hearts fly 40% faster and pierce one enemy.', zeichen: 'rakete', tu: (w) => { w.schussTempo *= 1.4; w.durch++; } },
  klein: { name: 'Too Cool to Care', text: 'Near misses make you shoot 60% faster for a moment.', zeichen: 'klein', tu: (w) => { w.streif = 1.6; } },
  nachbrenner: { name: 'Afterburner', text: 'MOE Bombs hit bosses twice as hard and shield you.', zeichen: 'nachbrenner', tu: (w) => { w.bombeKraft = 2; w.bombeSchutz = 3; } },
  // Magenta
  lenk: { name: 'Calculated Love', text: 'Your hearts curve toward enemies.', zeichen: 'lenk', tu: (w) => { w.lenk = 2.4; } },
  krit: { name: 'Critical Theory', text: 'Every 5th shot hits three times as hard.', zeichen: 'krit', tu: (w) => { w.krit = 5; } },
  teilung: { name: 'Long Division', text: 'Hearts split in two when they hit.', zeichen: 'teilung', tu: (w) => { w.teil = 1; } },
  // Megu
  zugabe: { name: 'Encore', text: 'Once per stage, get back up with 2 Hearts.', zeichen: 'zugabe', tu: (w) => { w.zugabe++; } },
  taenzer: { name: 'Backup Dancers', text: 'Two hearts circle you, block shots and hurt enemies.', zeichen: 'taenzer', tu: (w) => { w.taenzer = 2; } },
  rampe: { name: 'Spotlight', text: 'Shoot twice as fast for 6 seconds after a MOE Bomb.', zeichen: 'rampe', tu: (w) => { w.rampe = 6; } },
  // Mary
  hof: { name: 'Royal Court', text: '+1 heart per shot, side by side.', zeichen: 'hof', tu: (w) => { w.herzenProSchuss++; } },
  knall: { name: 'Crowning Glory', text: 'Every hit bursts and hurts everything nearby.', zeichen: 'knall', tu: (w) => { w.knall = 34; } },
  eskorte: { name: 'Royal Escort', text: 'You also shoot backward.', zeichen: 'eskorte', tu: (w) => { w.hinten = 1; } },
};
/** Je Stufe (Reihenfolge wie STUFEN in level.js) genau drei zur Wahl. */
export const POOLS = [['frequenz', 'gross', 'blick'], ['tempo', 'magnet', 'voegel'], ['doppelt', 'schutz', 'wolle'], ['rakete', 'klein', 'nachbrenner'], ['lenk', 'krit', 'teilung'], ['zugabe', 'taenzer', 'rampe'], ['hof', 'knall', 'eskorte']];
/** Nur gültige Einträge: Stufe → Kennung aus dem Pool dieser Stufe. */
export function sauber(upg) { const o = {}; POOLS.forEach((p, n) => { if (upg && p.includes(upg[n])) o[n] = upg[n]; }); return o; }
export function werteAus(upg) { const w = startwerte(), u = sauber(upg); for (const n of Object.keys(u)) UPGRADES[u[n]].tu(w); w.bomben = Math.min(9, w.bomben); return w; }
