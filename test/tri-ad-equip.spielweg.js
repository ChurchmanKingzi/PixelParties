'use strict';
// Hilfsprozess zu `tri-ad-equip.test.js` (kein eigener Test): spielt Equips über den echten Handler `skillTestHandlers.doPlayArtifact` (Simulationsmodus) auf die
// Spalte von „Tri Ad, the Puppet Mistress" („Cards cannot be placed into this Hero's Support Zones …") und gibt den Stand als Zeile `ERGEBNIS {…}` aus.
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');
const TRI_AD = 'Tri Ad, the Puppet Mistress';
const EQUIP = 'Anti-Magnetic Armor';   // gewöhnliches, freiseitiges Equip ohne eigene Ausrüstregel

function szene({ triAdSeite = 0 } = {}) {
  const t = neu({ handA: [EQUIP], phase: 2 });
  t.gs.currentPhase = 2;
  t.gs.players[triAdSeite].heroes[1].name = TRI_AD;
  t.e._trackCard(TRI_AD, triAdSeite, 'hero', 1).zone = 'hero';
  t.e._trackCard(EQUIP, 0, 'hand', -1, -1);
  return t;
}
(async () => {
  const out = {};
  {   // eigene Tri-Ad-Spalte: abgelehnt, nichts bezahlt, Karte bleibt auf der Hand
    const t = szene();
    const gold = t.ps.gold;
    out.eigen = { ok: await H.doPlayArtifact(t.room, 0, { cardName: EQUIP, handIndex: 0, heroIdx: 1, zoneSlot: 0 }), gold: gold - t.ps.gold, hand: [...t.ps.hand],
      zone: t.ps.supportZones[1].flat(), liste: t.e.getEquipEligibleHeroes(0)[EQUIP] || null, hatZiel: t.e.handEquipHatZiel(0, EQUIP) };
  }
  {   // anderer eigener Held: geht wie bisher
    const t = szene();
    const gold = t.ps.gold;
    out.anderer = { ok: await H.doPlayArtifact(t.room, 0, { cardName: EQUIP, handIndex: 0, heroIdx: 0, zoneSlot: 0 }), gold: gold - t.ps.gold, zone: t.ps.supportZones[0].flat() };
  }
  {   // Tri Ad beim Gegner: freiseitiges Equip darf nicht in ihre Spalte
    const t = szene({ triAdSeite: 1 });
    const gold = t.ps.gold;
    out.gegner = { ok: await H.doPlayArtifact(t.room, 0, { cardName: EQUIP, handIndex: 0, heroIdx: 1, zoneSlot: 0, targetOwner: 1 }), gold: gold - t.ps.gold,
      zone: t.pb.supportZones[1].flat(), liste: t.e.getEquipEligibleOppHeroes(0)[EQUIP] || null, eigeneListe: t.e.getEquipEligibleHeroes(0)[EQUIP] || null };
  }
  {   // ohne Tri Ad: gewöhnliches Equip steht in keiner Liste (Client graut nichts zusätzlich aus)
    const t = neu({ handA: [EQUIP] });
    out.ohne = { liste: t.e.getEquipEligibleHeroes(0)[EQUIP] ?? null, opp: t.e.getEquipEligibleOppHeroes(0)[EQUIP] ?? null };
  }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
