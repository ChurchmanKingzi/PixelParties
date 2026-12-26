'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Dream Dust"  (v1368) — Dream Landers
//  Spell (Reaction) — Magic Arts Lv1
//
//  "Play this card immediately when a Creature that has a Hero attached to
//   it is chosen by an opponent's card or effect. Negate that card/effect.
//   If the negated card/effect was your opponent's Action, they may
//   immediately perform an additional Action."
//
//  · Fenster: Post-Target-Hub (`isPostTargetReaction`). Mit
//    `postTargetKreaturWahl` (Engine v1368) sieht die Karte auch Kreaturen,
//    die ueber die allgemeine Zielwahl (`promptEffectTarget`) gewaehlt
//    wurden — Schaden, Zerstoeren, Diebstahl, alles. Die Schadens-Hubs
//    reichten Kreaturziele schon immer durch.
//  · „chosen": volle Flaechenwirkung (`_isAoeCheck`) waehlt niemanden.
//  · „your opponent's Action": die Quelle ist die Attack/der Spell, den
//    der Gegner gerade aus der Hand spielt, und er kostete eine Aktion
//    (keine Reaktion, kein `inherentAction`) — dieselbe Pruefung wie Lunar
//    Eclipse. Dann bekommt er NACH der ganzen Aufloesung eine Ersatz-
//    aktion (`performImmediateActionAnyHero`, ueberspringbar).
// ═══════════════════════════════════════════
const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { istTraegerZiel } = require('./_dream-lander-shared');
const { quelleWarAktion } = require('./_level-bump-shared');

const CARD_NAME = 'Dream Dust';

/** „If the negated card/EFFECT was your opponent's Action": der aktive Effekt eines Heroes, einer Creature oder Ability, für den er gerade seine Action ausgibt (Aktionsrahmen der Engine). */
const effektWarAktion = (engine, quelle, gegner) => {
  const name = quelle?.name || quelle?.cardName, cd = engine._getCardDB()[name];
  if (!cd || !(/Hero|Ability/.test(cd.cardType) || engine._activeCreatureEffect?.cardName === name)) return false;
  return (engine._aktionsRahmen || []).some(r => r.pi === gegner && (r.name === name || (r.name === 'Ability' && cd.cardType === 'Ability' && !!loadCardEffect(name)?.actionCost)));
};

/** War die Quelle eine Aktion des Gegners? Karten: dieselbe Erkennung wie bei Party Crasher („negated card"), Lunar Eclipse und The Master's Plan. */
const warAktion = (engine, quelle, gegner) => quelleWarAktion(engine, quelle, gegner, loadCardEffect, hasCardType) || effektWarAktion(engine, quelle, gegner);

module.exports = {
  // „Negate that Spell/Attack/effect" = die gewirkte Karte löst NIE auf (`negatesWholeCard`, Engine: `_merkeGanzeNegation`; nur Hammer Throws Item Lock liest es noch —
  // Einmal-Stempel bleiben verbraucht, Spielgestalter-Entscheidung 16.11.2026). Teil-Negierungen („… on that Hero", Schaden) tragen das Flag nicht.
  negatesWholeCard: true,

  isPostTargetReaction: true,
  // Spielgestalter 16.12.2026: Auslöser ist das WÄHLEN eines Ziels („is chosen by …“) — Schläge ohne Zielwahl (Duel) bieten diese Reaktion nicht an.
  reagiertAufWahl: true,
  postTargetKreaturWahl: true,
  spellVisual: { impact: { type: 'gold_sparkle' }, impactMs: 260 },

  postTargetCondition(gs, pi, engine, ziele, quelle) {
    const srcOwner = quelle?.controller ?? quelle?.owner ?? -1;
    if (srcOwner < 0 || srcOwner === pi) return false;           // „opponent's card or effect"
    if (quelle?._isAoeCheck || quelle?.cardInstance?._isAoeCheck) return false;   // „chosen"
    return (ziele || []).some(t => istTraegerZiel(engine, t, pi));
  },

  async postTargetResolve(engine, pi, ziele, quelle) {
    const gegner = engine.opponentOf(pi);
    const traegerZiel = (ziele || []).find(t => istTraegerZiel(engine, t, pi));
    if (traegerZiel) {
      engine._broadcastEvent('play_zone_animation', {
        type: 'gold_sparkle', owner: traegerZiel.owner, heroIdx: traegerZiel.heroIdx, zoneSlot: traegerZiel.slotIdx,
      });
      await engine._delay(450);
    }
    const aktion = warAktion(engine, quelle, gegner);
    engine.log('dream_dust', { player: engine.gs.players[pi]?.username, card: CARD_NAME, negated: quelle?.name || '?' });
    if (aktion) {
      engine.queuePostChainAction(async () => {
        await engine.performImmediateActionAnyHero(gegner, {
          title: CARD_NAME,
          mitUebernommenenAktionen: true,   // W36a (Al, 22.10.2026): auch Abilities/Heldeneffekte eines UEBERNOMMENEN Helden des Opfers (allgemeine Regel: Klau-Effekte hindern das Handeln nicht)
          description: 'Your card was negated by Dream Dust. You may immediately perform an additional Action — or skip.',
          cancellable: true,
        });
        engine.sync();
      }, { ersatzaktion: true });
    }
    return { effectNegated: true };
  },

  _test: { warAktion },
};
