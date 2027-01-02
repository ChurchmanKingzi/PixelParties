'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Slave Trader"
//  Creature (Normal, Lv0, 50 HP, Summoning Magic)
//
//  „You may discard a level 3 Creature from your hand to summon this Creature as an additional Action. You may once per turn reveal the top
//   card of your deck. If it is a Creature, immediately summon it as an additional Action with any of your Heroes, if possible. Otherwise,
//   put it on top or bottom of your deck (your choice)."
//
//  ── ① BESCHWÖRUNG ALS ZUSATZAKTION (gemeinsame Bauform, `_extra-summon-shared.js`) ──────────────────
//  Kosten: eine Creature mit WIRKSAMER Handstufe 3 aus der HAND abwerfen (`engine.effectiveCardLevel` mit `handIdx`: Handstufen-Effekte wie
//  Coreling/Cats zählen). Die Regel (Als Vorgabe 10.10.): Hat man keine Aktion (Main Phase / Action Phase ohne freie Aktion), MÜSSEN die
//  Kosten gezahlt werden; hat man eine frei (Action Phase), darf man wählen („Special": abwerfen, Aktion bleibt — „Normal": Aktion des
//  Helden). Ohne Lv-3-Creature auf der Hand nur der normale Weg. Effekt-Beschwörungen zahlen nichts.
//
//  ── ② EINMAL PRO ZUG: OBERSTE KARTE AUFDECKEN, CREATURE SOFORT BESCHWÖREN (`_deck-top-shared.js`) ───
//  `onCreatureEffect` (engine-HOPT je Instanz, bei nicht-`false`-Rückgabe; der Effekt kostet keine Aktion — die BESCHWÖRUNG ist die
//  Zusatzaktion, `alsZusatzaktion`): die oberste Deckkarte fliegt in die Bildmitte, dreht sich um und BLEIBT dort liegen, bis entschieden ist, wohin sie
//  kommt (Als Vorgabe 10.10.; beide Spieler sehen sie). Ist sie eine Creature, wird sie SOFORT (kein „may") mit einem beliebigen deiner Helden beschworen,
//  „if possible":
//    • tauglicher Beschwörer (lebendig, nicht Frozen/Stunned/Webbed/Bound/Negated, Level-/Schulanforderung der Karte erfüllt, keine
//      Beschwörungs-/Aktionssperre), eine freie Zone, die Karte darf aus einem Stapel beschworen werden (keine Artifact Creatures, nichts
//      „nur aus der Hand") und erfüllt ihre eigenen Bedingungen (`canSummon`) — dieselbe Prüfung wie Pinta.
//      Darf nichts das Deck verlassen (Knight of Kings [B]), scheitert es ohne Zonenfrage.
//    • Nennt die Creature ihren Ort selbst (Skript-Feld `ortsZonen`: Stowaway, Chilly Wizard = jeder Hero; Plant Golem, Elusive Hind, Hot Skull Potato = Hero des Gegners),
//      stehen DIESE Zonen zur Wahl; die Wahl geht als Hinweis (`gs._chillyWizardHint`, wie beim Ziehen aufs Brett) an ihr `onPlay`.
//    • Mehrere mögliche Zonen: der Spieler wählt bei liegender Karte (Zonenwahl, nicht abbrechbar); genau eine → direkt. Dann fliegt die Karte aus der Mitte
//      auf den Platz und wird beschworen.
//    • Kein Platz / unbeschwörbar / Beschwörung scheitert („Otherwise") → der Spieler legt die Karte oben oder unten auf das Deck (sie liegt dabei in der
//      Mitte und fliegt danach zurück ins Deck).
//  Aufdecken ist keine Suche (keine Such-Sperre). Das Beschwören aus dem Deck mischt NICHT (`shuffle: false`). Ohne Karte im Deck ist der
//  Effekt nicht aktivierbar.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  `play_zone_animation` `slave_chains` (Pixelart, Hülle `ppSalve`; Vorlage: das Kartenbild — der Händler mit der goldenen Kette) läuft AUF DEM DECK (Als
//  Vorgabe 10.10.: „auf dem Deck angezeigt, nicht auf den Creatures selbst"; `originDeck` + Ziel `{ owner, deck: true }`): eine Kette schnellt über das Deck,
//  klirrt, und Goldfunken stieben. Klänge in ZONE_ANIM_SFX; Log `slave_trader`.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { hasCardType, isSummonablePileCreature } = require('./_hooks');
const { eligibleSummonZones } = require('./_summon-eligibility');
const { makeDiscardCostSummon } = require('./_extra-summon-shared');
const { oberste, haltenImZentrum, gibFrei, obenOderUnten, cpuBehaeltOben } = require('./_deck-top-shared');

const CARD_NAME = 'Slave Trader';
const COST_LEVEL = 3;
const CHAIN_MS = 800;        // Länge bis zum Klirren (deckt sich mit `slave_chains` im Client; +100 ms Einbau-Versatz)

const kosten = makeDiscardCostSummon({
  cardName: CARD_NAME,
  eligible: (engine, pi, name, handIdx, cd) => hasCardType(cd, 'Creature') && engine.effectiveCardLevel(cd, pi, { handIdx }) === COST_LEVEL,
  description: `Discard a level ${COST_LEVEL} Creature from your hand to summon ${CARD_NAME} as an additional Action.`,
});

/** Zonen (aller kontrollierten Helden), in die `name` JETZT als Zusatzaktion beschworen werden könnte — leer = „if possible" scheitert. */
function moeglicheZonen(engine, pi, name) {
  const cd = engine._getCardDB()[name];
  if (!cd || !hasCardType(cd, 'Creature') || !engine.pileOutAllowed(pi, 'deck', { source: CARD_NAME })) return [];
  if (!isSummonablePileCreature(cd, name)) return [];
  if (loadCardEffect(name)?.summonOnlyFromHand) return [];
  return eligibleSummonZones(engine, pi, name, { nachKontrolle: true, alsAktion: true, quelle: 'deck' })
    .filter(z => engine.isCreatureSummonable(name, z.owner ?? pi, z.heroIdx, { beschwoerer: pi }));
}

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,
  canSummon: kosten.canSummon,
  inherentAction: kosten.inherentAction,
  // ★ Spielgestalter 14.12.2026: die Special/Normal-Wahl bleibt auch als erste Aktion der Action Phase (`_extra-summon-shared`) — „Special" spart die Hauptaktion.
  freiwilligeZusatzaktion: true,
  kostenVorFenster: true,   // W4b: der Preis fällt vor dem Reaktionsfenster und bleibt bezahlt, wenn die Beschwörung negiert wird
  beforeSummon: kosten.beforeSummon,
  cpuMeta: { cheatsActions: true },    // holt Beschwörungen ohne Aktion heraus (wie Pinta)

  /** Aktivierbar, solange das Deck nicht leer ist (Aufdecken ist keine Suche). */
  canActivateCreatureEffect(ctx) {
    return !!oberste(ctx._engine, ctx.cardOwner);
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    const top = oberste(engine, pi);
    if (!ps || !top) return false;

    // Die Kette klirrt über dem DECK.
    engine._broadcastEvent('play_zone_animation', {
      type: 'slave_chains', zoneType: 'board', owner: pi, heroIdx: -1, zoneSlot: -1, duration: CHAIN_MS + 400,
      targets: [{ owner: pi, deck: true }],
      originOwner: pi, originDeck: true,
    });
    await engine._delay(CHAIN_MS);

    // Aufdecken: die Karte liegt in der Bildmitte, bis entschieden ist, wohin sie kommt.
    const key = await haltenImZentrum(engine, pi, top, { source: CARD_NAME });
    let beschworen = null;
    let lage = null;
    let freigegeben = false;
    try {
      // „immediately summon it as an additional Action with any of your Heroes, if possible." — genau eine Zone → direkt; mehrere → der Spieler wählt.
      const zonen = moeglicheZonen(engine, pi, top);
      const orte = zonen.length ? (loadCardEffect(top)?.ortsZonen?.(engine, pi, top) || []).map(z => ({ ...z, owner: z.ownerIdx })) : [];
      const auswahl = orte.length ? orte : zonen;
      let ziel = auswahl.length === 1 ? auswahl[0] : null;
      if (auswahl.length > 1) {
        const wahl = await engine.promptGeneric(pi, {
          type: 'zonePick', title: CARD_NAME,
          description: orte.length ? `Summon ${top} into which Support Zone? (as an additional Action)` : `Summon ${top} with which of your Heroes? (as an additional Action)`,
          zones: auswahl, cancellable: false, heroShortcut: false,
          _gegnerseite: orte.length > 0 && !!loadCardEffect(top)?.cpuMeta?.preferOpponentSupportZone,
        });
        ziel = auswahl.find(z => z.heroIdx === wahl?.heroIdx && z.slotIdx === wahl?.slotIdx && (z.owner ?? pi) === (wahl?.owner ?? pi)) || auswahl[0];
      }
      if (ziel && orte.length) {   // gewählt ist der Ort, beschworen wird über einen eigenen Hero
        (engine.gs._chillyWizardHint || (engine.gs._chillyWizardHint = {}))[pi] = { ownerIdx: ziel.owner, heroIdx: ziel.heroIdx, slotIdx: ziel.slotIdx };
        ziel = zonen.find(z => z.heroIdx === ziel.heroIdx && z.slotIdx === ziel.slotIdx && (z.owner ?? pi) === ziel.owner) || zonen[0];
      }
      if (ziel && oberste(engine, pi) === top) {
        const feld = ziel.owner ?? pi;
        // Die Karte fliegt aus der Mitte auf ihren Platz; gebucht wird mit der Landung.
        await gibFrei(engine, pi, key, top, { dest: 'support', destHeroIdx: ziel.heroIdx, destSlotIdx: ziel.slotIdx, destSide: feld });
        freigegeben = true;
        beschworen = await engine.summonFromDeck(pi, top, ziel.heroIdx, ziel.slotIdx, {
          source: CARD_NAME,
          shuffle: false,                                    // „reveal" mischt nicht
          flug: false,                                       // der Weg aus der Mitte war schon der Flug
          hookExtras: { _isNormalSummon: false },
          summonOpts: { alsZusatzaktion: true },             // „as an additional Action" ist eine Aktion
          ...(feld !== pi ? { heldSeite: feld } : {}),
        });
      }
      // „Otherwise, put it on top or bottom of your deck (your choice)."
      if (!beschworen?.inst && oberste(engine, pi) === top) lage = await obenOderUnten(engine, pi, top, { source: CARD_NAME });
    } finally {
      if (engine.gs._chillyWizardHint) delete engine.gs._chillyWizardHint[pi];
      // Liegt die Karte noch in der Mitte (nicht beschworen, auch wenn oben etwas schiefging), fliegt sie zurück ins Deck.
      if (!freigegeben) await gibFrei(engine, pi, key, top, { dest: 'deck' });
    }
    engine.log('slave_trader', { player: ps.username, card: top, summoned: !!beschworen?.inst, placed: lage });
    engine.sync();
    return true;
  },

  /** CPU: Special statt Normal, eine gute Karte oben lassen, eine schwache nach unten. */
  cpuResponse(engine, kind, payload) {
    const r = kosten.cpuResponse(engine, kind, payload);
    if (r !== undefined) return r;
    if (kind === 'generic' && payload?.title === CARD_NAME && payload.type === 'zonePick' && payload._gegnerseite) {   // Stowaway & Co.: lieber zum Gegner
      const z = (payload.zones || []).find(x => x.owner !== engine._cpuPlayerIdx);
      return z ? { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx } : undefined;
    }
    if (kind !== 'generic' || !payload || payload.title !== CARD_NAME || payload.type !== 'confirm') return undefined;
    if (payload._topOrBottom) {
      const pi = engine._cpuPlayerIdx;
      return cpuBehaeltOben(engine, pi, payload.showCard) ? { confirmed: true } : null;
    }
    return undefined;
  },

  _test: { ...kosten._test, moeglicheZonen },
};
