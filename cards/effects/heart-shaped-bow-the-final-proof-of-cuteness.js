// ═══════════════════════════════════════════
//  CARD EFFECT: "Heart-Shaped Bow, the Final Proof of Cuteness"
//  Artifact (Equipment, Cost 10) — Secret Rare
//
//  "Equip this card to a Hero you control. The equipped Hero's Attack
//   stat is increased by 10 and its Attacks do not trigger your
//   opponent's Surprises. When the equipped Hero performs an Attack,
//   you may immediately perform a 'Love Shot' Spell from your hand
//   with it as an additional Action regardless of its level."
//
//  ① +10 ATK: `grantAtk`/`revokeAtk` (Legendary-Sword-Muster).
//  ② Keine Surprises auf ihre Angriffe: `hero._skipAttackSurprises`,
//     das Phalanx-Pike-Flag, das `_checkSurpriseWindow` liest. Beim
//     Verlassen nur loeschen, wenn kein Pike/zweiter Bogen mehr liegt.
//  ③ Love Shot nach dem Angriff: Zusatzaktions-Typ `heart_bow_love_shot`
//     mit Namensfilter und `bypassesCasterRequirement: true` — genau
//     das Wolflesia-Flag, ueber das `heroMeetsLevelReq` uebersprungen
//     wird („regardless of its level"). Ablauf wie Legendary Swords
//     Gratis-Beschwoerung: Token gewaehren,
//     `performImmediateAction` mit Namensfilter, bei Abbruch Token
//     verfallen. Welle 12 (Q94, Al): KEIN Once-per-Turn (Ueberbleibsel
//     von vor einem Buff) — Angebot bei jedem Angriff.
//
//  Aufstiegsbaustein von Molinda — die Bereitschaft pflegt der
//  Basisheld selbst (`_molinda-shared`), hier ist nichts zu tun.
// ═══════════════════════════════════════════

const { verlaesstSelbst } = require('./_hooks');

const CARD_NAME = 'Heart-Shaped Bow, the Final Proof of Cuteness';
const ATK_BONUS = 10;
const LOVE_SHOT = 'Love Shot';
const ADDITIONAL_TYPE = 'heart_bow_love_shot';

function registerType(engine) {
  engine.registerAdditionalActionType(ADDITIONAL_TYPE, {
    label: CARD_NAME,
    allowedCategories: ['spell'],
    filter: (cardData) => cardData?.name === LOVE_SHOT,
    bypassesCasterRequirement: true,
  });
}

/** Liegt an diesem Helden noch eine Karte, die Surprises unterdrueckt? */
function otherSuppressorOnHero(engine, ownerIdx, heroIdx, excludeId) {
  return engine.cardInstances.some(c =>
    c.id !== excludeId && c.zone === 'support' && engine.physicalSide(c) === ownerIdx && c.heroIdx === heroIdx
    && ((c.counters?._effectOverride || c.name) === CARD_NAME || (c.counters?._effectOverride || c.name) === 'Phalanx Pike'));
}

function applySkip(engine, ownerIdx, heroIdx) {
  const hero = engine.gs.players[ownerIdx]?.heroes?.[heroIdx];
  if (hero) hero._skipAttackSurprises = true;
}

module.exports = {

  /**
   * „Equip this card to a Hero you control." — Seitenbindung, siehe
   * `equipOwnSideOnly` in CARD_API.md. Ohne die Fahne gilt die
   * Hausvorgabe „Ausruestung darf an beide Seiten" (Al, 5.9.: der
   * Kartentext ist bindend).
   */
  equipOwnSideOnly: true,
  activeIn: ['support'],

  hooks: {
    onPlay: (ctx) => {
      ctx.grantAtk(ATK_BONUS);
      applySkip(ctx._engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx);   // Styx 28.9.: Brettseite
      registerType(ctx._engine);
    },
    onGameStart: (ctx) => {
      registerType(ctx._engine);
      if ((ctx.card.counters.atkGranted || 0) > 0) return;
      ctx.grantAtk(ATK_BONUS);
      applySkip(ctx._engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx);   // Styx 28.9.: Brettseite
    },
    onTurnStart: (ctx) => {
      registerType(ctx._engine);
    },
    onCardLeaveZone: (ctx) => {
      if (!verlaesstSelbst(ctx)) return;
      ctx.revokeAtk();
      ctx.expireAdditionalAction();
      const engine = ctx._engine;
      const feld = ctx.cardHeroOwner ?? ctx.cardOwner;   // Styx 28.9.: Brettseite
      if (!otherSuppressorOnHero(engine, feld, ctx.card.heroIdx, ctx.card.id)) {
        const hero = engine.gs.players[feld]?.heroes?.[ctx.card.heroIdx];
        if (hero) delete hero._skipAttackSurprises;
      }
    },

    afterAttackPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),   // negiert ist benutzt (`_action-shared.js`)
    afterSpellResolved: async (ctx) => {
      if (!ctx.spellCardData || ctx.spellCardData.cardType !== 'Attack') return;
      if (ctx.casterIdx !== ctx.cardOwner || ctx.heroIdx !== ctx.cardHeroIdx) return;
      // Styx 28.9.: gleicher Index reicht nicht — gleiche Brettseite (geliehener Held).
      if ((ctx.heroOwner ?? ctx.casterIdx) !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;
      if (ctx.isSecondCast) return;

      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;

      // Welle 12 (Q94, Al: „Nimm das Once-per-Turn raus, das ist ein Überbleibsel von vor einem Buff!"): KEINE Einmal-pro-Zug-Grenze mehr —
      // das Love-Shot-Angebot kommt bei jedem Angriff des Trägers (der Kartentext nennt keine Grenze).
      const hero = gs.players[ctx.cardHeroOwner ?? pi]?.heroes?.[heroIdx];   // Styx 28.9.: Brettseite
      if (!hero?.name || hero.hp <= 0) return;

      registerType(engine);
      // Token ZUERST, damit die Eignungspruefung den Level-Bypass sieht.
      ctx.grantAdditionalAction(ADDITIONAL_TYPE);
      const eligible = engine.getHeroEligibleActionCards(pi, heroIdx, ctx.cardHeroOwner ?? pi, { ohneWisdom: true }).filter(n => n === LOVE_SHOT);
      if (eligible.length === 0) {
        ctx.expireAdditionalAction();
        return;
      }

      const result = await ctx.performImmediateAction(heroIdx, {
        title: `Love Shot with ${hero.name}?`,
        description: `${CARD_NAME} — perform a Love Shot from your hand as an additional Action, regardless of its level!`,
        allowedCardTypes: ['Spell'],
        cardNameFilter: (n) => n === LOVE_SHOT,
        skipAbilities: true,
        ohneWisdom: true,   // „regardless of its level"
        heroOwner: ctx.cardHeroOwner ?? pi,   // übernommener Hero: seine Brettseite
        cancellable: true,
      });

      if (result?.played) {
        engine.consumeAdditionalAction(pi, ADDITIONAL_TYPE);
        engine.log('heart_bow_love_shot', { player: gs.players[pi].username, hero: hero.name });
      } else {
        ctx.expireAdditionalAction();
      }
      engine.sync();
    },
  },
};
