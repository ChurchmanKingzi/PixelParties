'use strict';
// Hilfsprozess zu `elixir-moana-kreatur.test.js` (kein eigener Test). Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
// Spielgestalter 22.12.2026: Fallen Tempeste Moana und eine ihrer Equipment-/Attachment-Creatures zugleich, bietet Elixir of Immortality die Creature nur an,
// wenn noch ein Moana-Effekt im Spiel ist (Moana beim Gegner, ein Held mit von Pseudonia aufgenommenem Moana-Effekt). Echter Handler `doPlaySpell` (Boiling Oil).
const S = require('./spell-level-spielweg.spielweg.js');
const MOANA = 'Tempeste Moana, the Rain Singer';
const KAT = 'Pocket Catapult';

async function lauf(fall) {
  const dritter = fall === 'pseudonia' ? 'Pseudonia, the Skill Devourer' : 'Tryse, the Shadow Slayer';
  const t = S.neu({ heldenB: [MOANA, 'Kazena, the Storming Rebel', dritter], handA: ['Boiling Oil'], abilA: { 0: ['Destruction Magic', 'Destruction Magic'] }, phase: 3 });
  const { e, gs, pb } = t;
  const galerien = [];
  const alt = e.promptGeneric;
  e.promptGeneric = async (pi, cfg) => { if (cfg?.type === 'cardGallery' && cfg.title === 'Elixir of Immortality') { galerien.push(cfg.cards.map(c => c.name)); if (fall === 'gegnerKat') return { cardName: KAT }; } return alt(pi, cfg); };
  pb.heroes[0].hp = 80;
  // Elixir offen vor Spieler 1
  pb.permanents = [{ name: 'Elixir of Immortality', id: 'perm-t', besitzer: 1 }];
  const el = e._trackCard('Elixir of Immortality', 1, 'permanent', -1, -1); el.counters.permId = 'perm-t';
  // Moana-Creature: Pocket Catapult an Kazena
  pb.supportZones[1][0] = [KAT];
  const k = e._trackCard(KAT, 1, 'support', 1, 0);
  k.zone = 'support';
  k.counters._moanaCreature = true;
  k.counters._cardDataOverride = { ...e._getCardDB()[KAT], cardType: 'Artifact/Creature', hp: 50, level: 0 };
  k.counters.currentHp = 50; k.counters.maxHp = 50;
  if (fall === 'gegner' || fall === 'gegnerKat') { gs.players[0].heroes[1].name = MOANA; e._trackCard(MOANA, 0, 'hero', 1).zone = 'hero'; }
  const gespielt = await S.H.doPlaySpell(t.room, 0, { cardName: 'Boiling Oil', handIndex: 0, heroIdx: 0 });
  await e._runPostChainActions();
  const pseudoniaHat = e.gainedEffectNames(1, 2).includes(MOANA);   // Pseudonia nimmt Moanas Effekt im selben Schlag auf (Frage mit Ja)
  return { gespielt, galerien, pseudoniaHat, moanaHp: pb.heroes[0].hp, katAufBrett: (pb.supportZones[1][0] || []).includes(KAT), katAblage: pb.discardPile.includes(KAT), katMoana: !!e.cardInstances.find(c => c.name === KAT && c.zone === 'support' && c.owner === 1)?.counters?._moanaCreature, elixirDa: (pb.permanents || []).some(p => p.name === 'Elixir of Immortality') };
}

(async () => {
  const out = { ohne: await lauf('ohne'), gegner: await lauf('gegner'), pseudonia: await lauf('pseudonia'), gegnerKat: await lauf('gegnerKat') };
  S.log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})().catch((err) => { S.log('FEHLER ' + (err && err.stack)); process.exit(1); });
