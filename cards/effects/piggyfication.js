'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Piggyfication"
//  Spell (Attachment, Decay Magic Lv1) — PP WAW
//
//  „You can only play this Spell while you have "Piggyfied Hero" in your hand. Attach this card to any Hero with 2 or more free Support Zones and place the "Piggyfied Hero" into one of
//   its other free Support Zones. When either this or "Piggyfied Hero" leaves the Hero's Support Zone, remove the other card as well."
//
//  ── Spielen ───────────────────────────────────────────────────────────
//  `spellPlayCondition`: "Piggyfied Hero" liegt auf der Hand UND ein Held (eigener oder gegnerischer, „any Hero") hat mindestens 2 freie Support Zones und ist noch nicht verschweinert.
//  `onPlay`: Wirtswahl über den geteilten Anhänge-Baustein (`attachToHero`, `sides` = alle, Anti Magic/Resistance/Treffer-Fenster wie jedes Anhängsel). Dann das Morph-Bild
//  (`play_piggy_morph` → Held wird zum Schwein) und — am Höhepunkt des Morphs — wird "Piggyfied Hero" aus der Hand in eine ANDERE freie Support Zone des Wirts platziert (die linkeste freie;
//  `actionPlaceCreature`, „place" = Beschwörung: On-Summon-Fenster laufen; bei einem gegnerisch kontrollierten Helden führt der Wirt die Kreatur, `wirtFuehrt`). Beide Karten merken sich
//  einander (`counters._piggyPartner`).
//
//  ── Abgang ───────────────────────────────────────────────────────────
//  Verlässt diese Karte die Support Zone des Helden (Zerstören, Entfernen, Bounce …), wird "Piggyfied Hero" ebenfalls entfernt (`piggyEntfernePartner`, ohne Niederlage, ohne die 150 Schaden:
//  der Schaden gilt nur, wenn die KREATUR selbst durch Karte/Effekt ihres Kontrolleurs entfernt wird — siehe piggyfied-hero.js). Umgekehrt entfernt der Abgang der Kreatur diese Karte.
//  Der Held negiert/handelt wieder, sobald die Kreatur fort ist (Rück-Morph `play_piggy_morph` … `to: 'hero'`).
// ═══════════════════════════════════════════

const { candidateHosts, attachToHero } = require('./_attachment-shared');
const { kreaturZonenZahl } = require('./_hooks');

const CARD_NAME = 'Piggyfication';
const PIG = 'Piggyfied Hero';
const MORPH_SYNC_MS = 900;    // wie ASCENSION_MORPH_SYNC_MS: der Kartenwechsel fällt in den weißen Höhepunkt des Morphs (app-board.jsx `ASC_DAUER_MS` = 2000)
const MORPH_MS = 2000;

const alleSeiten = (engine) => Array.from({ length: engine.playerCount() }, (_, i) => i);
/** Das Schwein auf der Hand oder in Crestinas Vorrat: `{ idx, ausVorrat }` oder undefined. */
const pigKopie = (engine, pi) => engine.handUndVorratPlaetze(pi).find(k => k.name === PIG);
const freiePlaetze = (engine, seite, hi) => {
  const out = [];
  for (let si = 0; si < kreaturZonenZahl(engine.gs.players[seite]?.supportZones?.[hi]); si++) if (!engine.supportSlotBelegt(seite, hi, si)) out.push(si);   // auch Zusatzzonen: dort liegt die Creature
  return out;
};
/** Wirt-Filter: lebend (Baustein), mindestens 2 freie Support Zones, nicht schon verschweinert. */
const wirtOk = (engine) => (hero, hi, side) => freiePlaetze(engine, side, hi).length >= 2
  && !(engine.gs.players[side]?.supportZones?.[hi] || []).some(z => (z || []).includes(PIG));   // auch ein negiertes Schwein (`_isHeroPiggyfied` = nur das wirkende)

/** Morph-Bild (Held ⇄ Schwein) und Wartezeit bis zum Höhepunkt (der Zustand wechselt dort, der Morph läuft danach aus). */
async function morph(engine, seite, heroIdx, nach) {
  engine._broadcastEvent('play_piggy_morph', { owner: seite, heroIdx, to: nach });
  await engine._delay(MORPH_SYNC_MS);
}
async function morphAusklingen(engine) { await engine._delay(MORPH_MS - MORPH_SYNC_MS + 60); }

/**
 * Das Gegenstück (`partner`) entfernen, wenn eine der beiden Karten die Support Zone verlässt: ohne Niederlage in die Ablage seines Besitzers (Homecoming & Co. dürfen greifen).
 * Läuft nur einmal je Paar (`_piggyEntfernt`). `rueckMorph`: Held lebt noch → Rück-Morph vor der Entfernung.
 */
async function piggyEntfernePartner(engine, gehend, ursprung) {
  const partnerId = gehend.counters?._piggyPartner;
  if (partnerId == null) return;
  const partner = engine.cardInstances.find(c => c.id === partnerId);
  gehend.counters._piggyPartner = null;
  if (!partner || partner.zone !== 'support' || partner._piggyEntfernt) return;
  partner._piggyEntfernt = true; gehend._piggyEntfernt = true;
  const seite = engine.physicalSide(partner), heroIdx = partner.heroIdx;
  const hero = engine.gs.players[seite]?.heroes?.[heroIdx];
  // Rück-Morph, solange der Held lebt und eine der beiden Karten die Kreatur ist: der Held wird wieder zum Helden (der Zustand wechselt am Höhepunkt)
  const zeigen = (partner.name === PIG || gehend.name === PIG) && !!hero?.name && hero.hp > 0;
  // Der Morph läuft erst NACH dem Homecoming-Fenster der Kreatur (`nachFenster`): bis zur Entscheidung bleibt der Held ein Schwein.
  await engine.sendBoardCardToDiscard(partner, {
    source: ursprung || CARD_NAME, ohneNiederlage: true, ignoreGateShield: true,
    ...(zeigen ? { nachFenster: () => { engine.sync(); return morph(engine, seite, heroIdx, 'hero'); } } : {}),
  });
  // Zustand SOFORT hinaus (vor dem Ausklang-Warten): ohne Sync sähe der Client die Kreatur nach ihrem Flug zur Ablage noch eine Weile in der Zone und zeigte sie kurz wieder.
  engine.sync();
  // Geht das ANHÄNGSEL, räumt es die Kreatur selbst ab und wartet den Ausklang ab; geht die KREATUR, läuft ihr eigener Abgang gleich weiter (der Morph klingt nebenher aus)
  if (zeigen && gehend.name !== PIG) await morphAusklingen(engine);
}

module.exports = {
  requiresTarget: true,
  activeIn: ['hand', 'support'],

  spellPlayCondition(gs, pi, engine) {
    const eng = engine || gs._engineRef;
    if (!eng) return true;
    if (!pigKopie(eng, pi)) return false;
    return candidateHosts(gs, pi, eng, { sides: alleSeiten(eng), heroFilter: wirtOk(eng) }).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!pigKopie(engine, pi)) { gs._spellCancelled = true; return; }
      const res = await attachToHero(ctx, CARD_NAME, {
        sides: alleSeiten(engine), heroFilter: wirtOk(engine), ignoreDropHints: true,
        description: `Attach Piggyfication to a Hero with 2 or more free Support Zones. The Hero turns into the "Piggyfied Hero" placed into another free Support Zone.`,
        confirmLabel: 'Piggyfy!', confirmClass: 'btn-danger',
      });
      if (!res) return;
      const { host, inst } = res;
      const hero = gs.players[host.owner]?.heroes?.[host.heroIdx];
      const frei = freiePlaetze(engine, host.owner, host.heroIdx);
      if (!hero?.name || frei.length === 0 || !pigKopie(engine, pi)) {
        // Nichts mehr zu verwandeln (Zone belegt/Held weg/Pig weg): das Anhängsel liegt, ohne Wirkung — es geht gleich wieder (Gegenstück fehlt)
        engine.log('piggyfication_fizzled', { player: ps.username, hero: hero?.name || null });
        await engine.sendBoardCardToDiscard(inst, { source: CARD_NAME, ohneNiederlage: true, ignoreGateShield: true });
        return;
      }
      // Verwandlung: Morph Held → Schwein, am Höhepunkt kommt die Kreatur auf den Platz
      const pigPlatz = await engine.platzAmHeldWaehlen(pi, host.owner, host.heroIdx, frei, PIG, CARD_NAME);
      await morph(engine, host.owner, host.heroIdx, 'pig');
      const kopie = pigKopie(engine, pi);
      const platziert = await engine.actionPlaceCreature(PIG, pi, host.heroIdx, pigPlatz, {
        source: 'hand', ...(kopie?.ausVorrat ? { ausVorrat: true } : { sourceIdx: kopie?.idx ?? -1 }), sourceName: CARD_NAME, heldSeite: host.owner, ohneBedingung: true,   // nur diese Karte bringt das Schwein
        wirtFuehrt: true,   // wer den Hero beherrscht (nicht: seine Brettseite), führt das Schwein
      });
      const pig = platziert?.inst || null;
      if (pig?.zone === 'support' && await engine.blessingFuerHeld(host.owner, host.heroIdx, { source: CARD_NAME, sourceOwner: pi })) (pig.counters ||= {})._abilitiesVerschont = true;   // Blessing of the Sun (Entscheidung 168): nur die Abilities bleiben
      engine.sync();
      if (!pig || pig.zone !== 'support') {
        // Die Kreatur durfte nicht landen (Sperre, Negation …): zurück zum Helden
        engine.log('piggyfication_no_pig', { player: ps.username, hero: hero.name });
        await morph(engine, host.owner, host.heroIdx, 'hero');
        await engine.sendBoardCardToDiscard(inst, { source: CARD_NAME, ohneNiederlage: true, ignoreGateShield: true });
        await morphAusklingen(engine);
        return;
      }
      inst.counters = inst.counters || {}; pig.counters = pig.counters || {};
      inst.counters._piggyPartner = pig.id; pig.counters._piggyPartner = inst.id;
      engine.log('piggyfication', { player: ps.username, hero: hero.name, side: host.owner, heroIdx: host.heroIdx });
      await morphAusklingen(engine);
      engine.sync();
    },

    /** Dieses Anhängsel verlässt die Support Zone: die Kreatur geht ebenfalls (kein Schaden — nur ein direkter Abgang der Kreatur durch den Kontrolleur schadet). */
    onCardLeaveZone: async (ctx) => {
      const gehend = ctx.leavingCard;
      if (!gehend || gehend.id !== ctx.card.id || ctx.isTransfer) return;
      if (ctx.fromZone !== 'support') return;
      // ERST NACH dem Abgang (`nachAbgang`): `onCardLeaveZone` läuft VOR dem Umbuchen — würde die Kreatur (samt Homecoming-Fenster) schon hier entfernt, stünde das Anhängsel
      // währenddessen noch in der Zone und „ploppte" nach seinem Flug zur Ablage wieder auf.
      ctx._engine.nachAbgang(gehend, () => piggyEntfernePartner(ctx._engine, gehend, CARD_NAME));
    },
  },

  _intern: { piggyEntfernePartner, morph, morphAusklingen, MORPH_SYNC_MS, MORPH_MS },
};
