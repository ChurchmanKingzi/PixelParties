'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Ellie, the Class President"  (v1307, neuer Text)
//  Creature — Summoning Magic Lv1
//
//  "You may immediately summon this Creature as an additional Action when
//   a Hero you control performs a Double Spell. You may once per turn use
//   a Double Spell from your hand as an additional Action with one of your
//   Heroes, but if you do, its level is increased by 1. You can only
//   control 1 "Ellie, the Class President"."
//
//  ① Aus der HAND nach einem aufgeloesten Double Spell eines eigenen
//     Helden (`afterSpellResolved`, Bauform wie Ethan, the Prodigy).
//     Mehrere Ellies auf der Hand → EIN Angebot je Spell.
//  ② Creature-Effekt: Held waehlen (Helden ohne wirkbaren Double Spell
//     ausgegraut), dann die gesperrte Zusatzaktion nur fuer Double
//     Spells — mit +1 Level (`mitLevelZuschlag`, Engine v1307). Der
//     Zuschlag gilt nur fuer die Voraussetzung (Ruling 4); Iceages
//     „+1 beim Wirken" setzt obendrauf.
//  ③ „only control 1": `beforeSummon`.
// ═══════════════════════════════════════════
const { istDoppelSpell, kontrolliert, sofortAusHandBeschwoeren } = require('./_double-shared');

const CARD_NAME = 'Ellie, the Class President';

function zuschlag(pi, heroIdx) {
  return { pi, heroIdx, amount: 1, filter: (cd) => istDoppelSpell(cd) };
}

/**
 * Double Spells, die Held `hi` MIT dem +1 jetzt wirken koennte (synchron).
 * W31a (Al, 22.10.2026: „one of your Heroes" gilt nach aktueller KONTROLLE, auch temporaer uebernommene Helden): `hs` = Brettseite des Helden (Standard: eigene Spalte);
 * ein uebernommener Gegnerheld wirkt fuer den Kontrolleur (Hand/Kosten bei `pi`, Stufe/Zonen am Helden — `performImmediateAction` mit `heroOwner`, Attacks/Spells).
 */
function wirkbar(engine, pi, hi, hs = pi) {
  const hero = engine.gs.players[hs]?.heroes?.[hi];
  if (!hero?.name || hero.hp <= 0 || engine.isHeroIncapacitated(hs, hi)) return [];
  // Kontrolle statt Seite (Styx 28.9.) — ein abgegebener Held ist nicht „one of your Heroes".
  if (engine.heroSideOf(hs, hero) !== pi) return [];
  const db = engine._getCardDB();
  const z = zuschlag(hs, hi);   // der Levelzuschlag haengt an der Brettseite des Helden (`heroMeetsLevelReq(hs, hi, …)`)
  if (!engine._levelZuschlaege) engine._levelZuschlaege = [];
  engine._levelZuschlaege.push(z);
  try { return engine.getHeroEligibleActionCards(pi, hi, hs !== pi ? hs : null).filter(n => istDoppelSpell(db[n])); }
  finally { engine._levelZuschlaege = engine._levelZuschlaege.filter(e => e !== z); }
}

module.exports = {
  activeIn: ['hand', 'support'],
  reactFromCreation: true,   // 11.11.: Hook-Trigger aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)
  creatureEffect: true,

  async beforeSummon(ctx) { return !kontrolliert(ctx._engine, ctx.cardOwner, CARD_NAME); },
  canSummon: (ctx) => !kontrolliert(ctx._engine, ctx.cardOwner, CARD_NAME),   // Anzeige: die zweite Kopie ist ausgegraut

  hooks: {
    afterSpellPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),   // negiert ist benutzt (`_action-shared.js`)
    afterSpellResolved: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      if (ctx.card?.zone !== 'hand' && ctx.card?.zone !== 'creationZone') return;   // Hand oder Crestinas Vorrat
      const pi = ctx.cardOwner;
      if (ctx.casterIdx !== pi) return;
      if (!istDoppelSpell(ctx.spellCardData)) return;
      // Entprellung: EIN Angebot je gewirktem Double Spell (mehrere Ellie-Kopien auf der Hand feuern im selben Durchgang). N3-11 (W24): der Durchgang
      // (`_spellRound`, laufende Nummer je Aufloesung) statt Kartendaten + Zug — ein zweites Wirken desselben Zaubers im Zug ist ein neuer Ausloeser.
      if (ctx._spellRound != null) {
        if (engine._ellieLetzterDurchgang === ctx._spellRound) return;
        engine._ellieLetzterDurchgang = ctx._spellRound;
      } else {
        if (engine._ellieLetzterSpell === ctx.spellCardData && gs._ellieLetzterZug === gs.turn) return;
        engine._ellieLetzterSpell = ctx.spellCardData; gs._ellieLetzterZug = gs.turn;
      }
      const ps = gs.players[pi];
      if (!engine._rxQuelleFuer(ps, CARD_NAME) || kontrolliert(engine, pi, CARD_NAME)) return;
      if (require('./_summon-eligibility').eligibleSummonZones(engine, pi, CARD_NAME, { nachKontrolle: true }).length === 0) return;
      const ja = await engine.promptGeneric(pi, {
        type: 'confirm', title: CARD_NAME, showCard: CARD_NAME,
        message: `Summon ${CARD_NAME} from your hand as an additional Action?`,
        confirmLabel: '🎀 Summon!', cancelLabel: 'No', cancellable: true,
      });
      if (!engine._confirmSaidYes(ja)) return;
      const ok = await sofortAusHandBeschwoeren(engine, pi, CARD_NAME, { source: CARD_NAME });
      if (ok) engine.log('double_class', { player: ps.username, card: CARD_NAME, text: `summoned after ${ctx.spellName || 'a Double Spell'}` });
      engine.sync();
    },
  },

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    // W31a: Helden, die `pi` kontrolliert (ohne die durch die Kontrolle gegen eigene Karten immunen).
    return engine.getControlledHeroTargets(pi, { ausserImmun: true }).some(t => wirkbar(engine, pi, t.heroIdx, t.owner).length > 0);
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    const ziele = engine.getControlledHeroTargets(pi, { ausserImmun: true }).map(t => ({
      ...t, ...(wirkbar(engine, pi, t.heroIdx, t.owner).length > 0 ? {} : { ineligible: true }),
    }));
    const waehlbar = ziele.filter(t => !t.ineligible);
    if (waehlbar.length === 0) return false;
    let hi = waehlbar[0].heroIdx;
    let hs = waehlbar[0].owner;   // Brettseite des gewaehlten Helden
    if (waehlbar.length > 1) {
      const ids = await engine.promptEffectTarget(pi, ziele, {
        title: CARD_NAME, source: CARD_NAME,
        description: 'Choose a Hero to use a Double Spell from your hand (its level is increased by 1).',
        confirmLabel: '🎀 Go!', confirmClass: 'btn-success', greenSelect: true,
        cancellable: true, maxTotal: 1, _skipRedirectCheck: true, _skipPostTargetReactions: true,
      });
      const t = ziele.find(z => z.id === ids?.[0] && !z.ineligible);
      if (!t) return false;
      hi = t.heroIdx;
      hs = t.owner;
    }
    const db = engine._getCardDB();
    const heldName = gs.players[hs]?.heroes?.[hi]?.name;
    const res = await engine.mitLevelZuschlag(zuschlag(hs, hi), () => engine.performImmediateAction(pi, hi, {
      ...(hs !== pi ? { heroOwner: hs } : {}),
      title: CARD_NAME, erzwingbar: true,
      description: `${heldName} uses a Double Spell from your hand — its level is increased by 1!`,
      allowedCardTypes: ['Spell'],
      cardNameFilter: (n) => istDoppelSpell(db[n]),
    }));
    if (!res?.played) return false;
    engine.log('double_class', { player: ps.username, card: CARD_NAME, text: `${heldName} used ${res.cardName} (+1 level)` });
    engine.sync();
    return true;
  },

  cpuResponse(engine, kind, p) {
    if (kind === 'generic' && p?.title === CARD_NAME && p?.type === 'confirm') return { confirmed: true };
    return undefined;
  },

  _test: { wirkbar },
};
