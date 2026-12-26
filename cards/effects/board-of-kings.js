'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Board of Kings"  (v818)
//  Spell / Area — Magic Arts Lv3
//
//  "This Spell's level in your hand is reduced by the number of "of
//   Kings" Creatures you control. You may sacrifice an "of Kings"
//   Creature you control that was not summoned this turn to make
//   playing this card count as an additional Action. Creatures you
//   control can't be chosen and are unaffected by your opponent's cards
//   and effects while there is at least 1 Creature with a lower level in
//   an adjacent Support Zone to them that can be chosen or affected by
//   that card or effect."
//
//  Bausteine (alle in `_of-kings-shared.js` ausgelegt):
//   • Level-Reduktion: `reduceLevelByOfKingsFactory` (Ruin-Mourner-Form).
//   • Zusatzaktion durch Opfer (Als Ruling 6.9., Frage 7): die Karte ist
//     inhaerent, sobald ein opferbares Ziel existiert. Bei FREIEM Haupt-
//     Slot bekommt der Spieler die Wahl; „Nein" → `gs._spellForcesAction-
//     Consume` (Curse-Vertrag) und die normale Aktion wird verbraucht.
//     Ohne freien Slot ist das Opfer Pflicht (Abbruch = Karte bleibt).
//   • Deckung: die Engine fragt `guardsCreatureChoice` (Zielsammler,
//     Truth-Seeing Eye umgeht NUR das) und `guardsCreatureFromOpp`
//     (`isOppEffectImmuneFrom` / `isOppDamageImmuneFrom`, „unaffected").
//     Nicht rekursiv; Adjazenz = 9er-Reihe; Board beider Seiten zaehlt.
// ═══════════════════════════════════════════
const { anyName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const {
  BOARD, reduceLevelByOfKingsFactory, coveredByBoardOfKings, ofKingsCreatures,
  summonedThisTurn, isOfKingsName, mainActionSlotFree, ofKingsCpuAnswer,
} = require('./_of-kings-shared');
const ZusatzaktionKosten = require('./_zusatzaktion-kosten-shared');   // Angebot in der Action Phase + CPU-Lernkanal

const CARD_NAME = BOARD;

function sacrificeSpec(engine, pi) {
  return {
    minCount: 1, maxCount: 1, noHandSubstitute: true,
    filter: c => anyName(c.inst, (n) => isOfKingsName(n)) && !summonedThisTurn(engine, c.inst),
    title: CARD_NAME,
    description: 'Sacrifice an "of Kings" Creature you control that was not summoned this turn — playing Board of Kings then counts as an additional Action.',
    confirmLabel: '♟ Sacrifice!',
  };
}

function hasTribute(engine, pi) {
  return ofKingsCreatures(engine, pi).some(i => !summonedThisTurn(engine, i));
}

module.exports = {
  activeIn: ['hand', 'area'],
  // ★ Spielgestalter 14.12.2026: das Opfer-Angebot bleibt auch als erste Aktion der Action Phase (`onPlay`).
  freiwilligeZusatzaktion: true,

  reduceCardLevel: reduceLevelByOfKingsFactory(CARD_NAME),

  // CPU: auch als NORMALE Aktion in der Action Phase spielbar (Wahl in onPlay) —
  // Als Auftrag 5.10., Vertrag `optionalInherent`.
  cpuMeta: { optionalInherent: true },

  // Ob sie als Zusatzaktion zählt, entscheidet erst eine Wahl beim Auflösen: vorher negiert kostet sie die Action (Engine: `zusatzaktionBeiNegationVerloren`, Spielgestalter 22.12.2026).
  zusatzaktionNachWahl: true,
  /** Inhaerent, sobald ein Opfer moeglich ist (Wahl folgt in onPlay). */
  inherentAction: (gs, pi, heroIdx, engine) => {
    if (!engine) return false;
    if (engine.findAdditionalActionForCard(pi, CARD_NAME, heroIdx)) return false;
    return hasTribute(engine, pi);
  },

  /** CPU: opfert nur, wenn danach noch eine „of Kings"-Kreatur bleibt. */
  cpuResponse(engine, kind, payload) {
    if (kind === 'generic' && payload?.type === 'confirm' && payload?.title === CARD_NAME) {
      const pi = engine._cpuPlayerIdx;
      return ofKingsCreatures(engine, pi).length >= 2;
    }
    return ofKingsCpuAnswer(engine, kind, payload);
  },

  // ── Engine-Vertraege der Deckung ──
  guardsCreatureChoice(engine, inst, choosingPi) {
    return coveredByBoardOfKings(engine, inst, choosingPi, null);
  },
  guardsCreatureFromOpp(engine, inst, sourceOwner, source) {
    return coveredByBoardOfKings(engine, inst, sourceOwner, source);
  },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      const wasInherent = engine.zahltEigeneZusatzaktion(pi, CARD_NAME);   // nur dann ist das Opfer ihr Preis (nicht, wenn eine Gewährung oder ein anderer Effekt sie bringt)
      const frageOpfer = async () => !!engine._confirmSaidYes(await engine.promptGeneric(pi, {
        type: 'confirm', title: CARD_NAME,
        message: 'Sacrifice an "of Kings" Creature (not summoned this turn) to make playing Board of Kings count as an additional Action? Otherwise it uses this Hero\'s normal Action.',
        showCard: CARD_NAME,
        confirmLabel: '♟ Sacrifice → additional Action',
        cancelLabel: '⚔️ Normal Action',
        cancellable: true,
        // Wahl der Aktionsart: kein Gerrymander, gleich grosse Knoepfe (Als Vorgabe 5.10.)
        gerrymanderEligible: false,
        equalButtons: true,
        // CPU-Lernkanal „Kosten zahlen → Zusatzaktion" (Schlüssel `Board of Kings#Zusatzaktion`): Opfer einer „of Kings"-Kreatur.
        ...ZusatzaktionKosten.promptFelder(engine, pi, { karte: CARD_NAME, art: 'opfer',
          kandidaten: ofKingsCreatures(engine, pi).filter(i => !summonedThisTurn(engine, i)).map(i => i.id) }),
      }));
      // ★ Spielgestalter 14.12.2026 („das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind"): als erste Aktion
      // der Action Phase nimmt das Spiel die Hauptaktion („Hauptaktion zuerst", `_spellWasInherent` falsch). Ist ein Opfer möglich, fragt Board of
      // Kings trotzdem: „Ja" = opfern, die Hauptaktion bleibt frei (`_spellFreeAction`, `freiwilligeZusatzaktion`); „Nein" = Hauptaktion, kein Opfer.
      // Bezahlt eine Gewährung/Bonusaktion oder sperrt Duigno Zusatzaktionen: keine Frage.
      const hauptFall = !wasInherent && hasTribute(engine, pi) && ZusatzaktionKosten.hauptaktionsFall(engine, pi, heroIdx, CARD_NAME);
      if (wasInherent || hauptFall) {
        let sacrifice = true;
        if (hauptFall) {
          sacrifice = await frageOpfer();
        } else if (mainActionSlotFree(engine, pi, heroIdx)) {
          sacrifice = await frageOpfer();
          if (!sacrifice) gs._spellForcesActionConsume = true;
        }
        if (sacrifice) {
          const paid = await engine.resolveSacrificeCost(ctx, sacrificeSpec(engine, pi));
          if (!paid) {
            // Ohne freien Slot ist das Opfer die einzige Spielart —
            // Abbruch laesst die Karte in der Hand.
            gs._spellCancelled = true;
            return;
          }
          engine.log('board_of_kings_free', { player: ps.username });
          if (hauptFall) gs._spellFreeAction = true;   // server.js: Zusatzaktion, die Hauptaktion bleibt frei
        }
      }

      await engine.placeArea(pi, ctx.card);
    },
  },
};
