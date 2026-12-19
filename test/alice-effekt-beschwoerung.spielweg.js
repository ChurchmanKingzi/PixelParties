'use strict';
// Hilfsprozess zu `alice-effekt-beschwoerung.test.js` (kein eigener Test): Beschwörungs-/Platzier-EFFEKTE unter „Alice, the Transfer Student"
// („Creatures with identical names in the Support Zones of a Hero you control share 1 Support Zone"). Echte Kartenskripte über die Engine (Simulationsmodus).
// Ausgabe: Zeile `ERGEBNIS {…}`.
const { neu, log } = require('./spell-level-spielweg.spielweg.js');
const ALICE = 'Alice, the Transfer Student';
const BARKER = 'Barker, the Monster Tamer';
const CORGI = 'Royal Corgi';   // Lv 0, ohne Beschwörungsbedingung

/** Spieler 0: Held 0 = Barker, Held 1 = Alice. `belegt` = Inhalt der drei Support Zones von Barker. Antworten: erste angebotene Karte, Zone nach `zoneWahl`. */
function szene({ belegt, hand = [CORGI], zoneWahl = (zonen) => zonen[0] }) {
  const zonenAngebot = [];
  const t = neu({ handA: hand, phase: 0, antwort: (pi, cfg) => {
    if (cfg?.type === 'confirm') return { confirmed: true };
    if (cfg?.type === 'cardGallery') { const c = (cfg.cards || [])[0]; return c ? { cardName: c.name, source: c.source } : null; }
    if (cfg?.type === 'zonePick') { zonenAngebot.push((cfg.zones || []).map(z => z.slotIdx + (z.shared ? 'g' : ''))); const z = zoneWahl(cfg.zones || []); return z ? { heroIdx: z.heroIdx, slotIdx: z.slotIdx } : null; }
    return null;
  } });
  const e = t.e;
  t.gs.turn = 1;
  t.ps.heroes[0].name = BARKER; const barker = e._trackCard(BARKER, 0, 'hero', 0); barker.zone = 'hero';
  t.ps.heroes[1].name = ALICE; e._trackCard(ALICE, 0, 'hero', 1).zone = 'hero';
  belegt.forEach((n, si) => { if (!n) return; t.ps.supportZones[0][si] = [n]; e._trackCard(n, 0, 'support', 0, si).zone = 'support'; });
  for (const n of hand) e._trackCard(n, 0, 'hand', -1, -1);
  return { t, barker, zonenAngebot };
}

async function barkerLauf(opts) {
  const { t, barker, zonenAngebot } = szene(opts);
  const skript = require('../cards/effects/barker-the-monster-tamer.js');
  const ctx = t.e._createContext(barker, { isMyTurn: true });
  ctx.isMyTurn = true;
  await skript.hooks.onTurnStart(ctx);
  return { zonen: t.ps.supportZones[0].map(z => [...z]), hand: [...t.ps.hand], kopien: t.e.cardInstances.filter(i => i.name === CORGI && i.zone === 'support').map(i => i.zoneSlot), angebot: zonenAngebot };
}

/** Randfälle (Al 18.12.2026): `ausweichPlatz` (gehaltener Platz nach einem Kettenfenster) und Creepy Clowns Platzieren beim GEGNER, der Alice hat. */
async function randfaelle() {
  const { ausweichPlatz } = require('../cards/effects/_alice-shared.js');
  const { t } = szene({ belegt: ['Elven Forager', CORGI, null] });
  const e = t.e;
  const r = {
    gehaltenGleichnamig: ausweichPlatz(e, 0, 0, 1, CORGI, 0),     // gehaltener Platz hält einen Corgi → bleibt
    gehaltenFremd: ausweichPlatz(e, 0, 0, 0, CORGI, 0),           // gehaltener Platz fremd belegt → erst die geteilte Zone (1)
    ohneGleichnamige: ausweichPlatz(e, 0, 0, 0, 'Mimic', 0),      // keine geteilte Zone → erste leere (2)
  };
  // Creepy Clown: Spieler 1 hat Alice und einen Corgi bei Held 0, Spieler 0 legt einen Corgi dorthin (`wirtFuehrt`): er stapelt sich
  const t2 = neu({ handA: [CORGI] });
  t2.pb.heroes[1].name = ALICE; t2.e._trackCard(ALICE, 1, 'hero', 1).zone = 'hero';
  t2.pb.supportZones[0] = [[CORGI], ['Elven Forager'], ['Mimic']];
  t2.e._trackCard(CORGI, 1, 'support', 0, 0).zone = 'support';
  t2.e._trackCard('Elven Forager', 1, 'support', 0, 1).zone = 'support';
  t2.e._trackCard('Mimic', 1, 'support', 0, 2).zone = 'support';
  t2.e._trackCard(CORGI, 0, 'hand', -1, -1);
  const clown = require('../cards/effects/creepy-clown-in-the-box.js');
  await t2.e.actionPlaceCreature(CORGI, 0, 0, 0, { source: 'hand', sourceIdx: 0, sourceName: 'Creepy Clown in the Box', heldSeite: 1, wirtFuehrt: true });
  r.clownZone = t2.pb.supportZones[0][0].slice();
  r.clownGefuehrt = t2.e.cardInstances.filter(i => i.name === CORGI && i.zone === 'support').map(i => i.controller ?? i.owner);
  r.clownModul = typeof clown === 'object';
  return r;
}

(async () => {
  const out = {
    rand: await randfaelle(),
    // alle drei Zonen belegt, eine davon mit einem Royal Corgi: die Kopie kommt dazu
    voll: await barkerLauf({ belegt: [CORGI, 'Elven Forager', 'Mimic'] }),
    // eine freie Zone: die geteilte Zone steht VORN (W63a) und ist wählbar
    frei: await barkerLauf({ belegt: ['Elven Forager', CORGI, null] }),
    // ohne gleichnamige Creature und ohne freie Zone: nichts geschieht
    ohne: await barkerLauf({ belegt: ['Elven Forager', 'Mimic', 'Bird'] }),
  };
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
