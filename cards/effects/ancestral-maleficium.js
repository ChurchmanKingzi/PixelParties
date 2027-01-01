// ═══════════════════════════════════════════
//  CARD EFFECT: "Ancestral Maleficium"
//  Spell (Decay Magic / Destruction Magic Lv3, Normal) — „Ancestral" (PP MBS1), Regeln: `_ancestral-shared.js`
//
//  "This Spell can only be used by a Hero able to perform level 3 Decay and level 3 Destruction Spells. Deal damage
//  equal to 30 times the combined number of all Abilities attached to undefeated Heroes you control to it (max 450).
//  If this Spell defeats a target, you may immediately add a copy of "Ancestral Maleficium" from your deck to your
//  hand. Otherwise, you may immediately choose a second target and deal damage to it equal to half the damage the
//  first target took (rounded up)."
//
//  „able to perform": je Schule einzeln geprüft (Wisdom und Balta Master zählen). Halbiert wird der Schaden, den das
//  erste Ziel WIRKLICH nahm, auf ganze Zahlen aufgerundet (Spielgestalter 31.12.2026: 90 halbiert → 45 → 23).
// ═══════════════════════════════════════════

const A = require('./_ancestral-shared');
const { heldSeite } = require('./_hooks');

const CARD_NAME = 'Ancestral Maleficium';
const JE_ABILITY = 30, MAX_SCHADEN = 450;

/** Alle Abilities an lebenden Helden, die `pi` kontrolliert (jede Karte im Stapel zählt). */
function abilityZahl(engine, pi) {
  let n = 0;
  for (let seite = 0; seite < engine.playerCount(); seite++) {
    (engine.gs.players[seite]?.heroes || []).forEach((h, hi) => {
      if (!h?.name || h.hp <= 0 || engine.heroSideOf(seite, h) !== pi) return;
      for (const s of engine.abilityStapelNamen(seite, hi)) n += (s || []).length;
    });
  }
  return n;
}
const schaden = (engine, pi) => Math.min(MAX_SCHADEN, JE_ABILITY * abilityZahl(engine, pi));

const hp = (engine, t) => (t.type === 'hero'
  ? engine.gs.players[t.owner]?.heroes?.[t.heroIdx]?.hp ?? 0
  : (t.cardInstance && engine.cardInstances.includes(t.cardInstance) && t.cardInstance.zone === 'support'
    ? (t.cardInstance.counters?.currentHp ?? engine._getCardDB()[t.cardInstance.name]?.hp ?? 0) : 0));

async function waehle(ctx, menge, erste) {
  return ctx.promptDamageTarget({
    side: 'any', types: ['hero', 'creature'], damageType: 'destruction_spell', baseDamage: menge,
    title: CARD_NAME, confirmClass: 'btn-danger', cancellable: true,
    description: erste ? `Choose a second target for ${menge} damage.` : `Deal ${menge} damage to a target.`,
    confirmLabel: `🗿 Curse! (${menge})`,
    ...(erste ? { condition: (t) => t.id !== erste.id } : {}),
  });
}

async function triff(ctx, engine, ziel, menge, vollOut) {
  await engine.dealDamageToTargets(ctx.card, [ziel.type === 'hero' ? { type: 'hero', owner: ziel.owner, heroIdx: ziel.heroIdx } : { type: 'creature', inst: ziel.cardInstance }], {
    damage: menge, damageType: 'destruction_spell', sourceName: CARD_NAME, surpriseCheck: false, postTargetCheck: false, animDelay: 0, hitDelay: 0, trefferOpts: { vollOut },
  });
}

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU sammelt nicht gezielt Abilities und wählt das erste Ziel nicht danach, ob es besiegt wird.',

  requiresTarget: true,

  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return true;
    const seite = heldSeite(gs, pi, heroIdx);
    return ['Decay Magic', 'Destruction Magic'].every(schule =>
      engine.heroMeetsLevelReq(seite, heroIdx, { name: CARD_NAME, cardType: 'Spell', level: 3, spellSchool1: schule }));
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine, gs = engine.gs, pi = ctx.cardOwner, heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || gs.players[pi]?.heroes?.[heroIdx];
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;
      const menge = schaden(engine, pi);
      const ziel = await waehle(ctx, menge, null);
      if (!ziel || A.abgebrochen(engine)) return;
      if (ziel.type !== 'hero' && !ziel.cardInstance) ziel.cardInstance = engine.kreaturAnBrett(ziel.owner, ziel.heroIdx, ziel.slotIdx);
      const vorher = hp(engine, ziel);
      await A.zeige(engine, 'maleficium', { from: A.ortHeld(ctx.cardHeroOwner, heroIdx), to: [A.ortZiel(ziel)], n: abilityZahl(engine, pi) }, 1200);
      // „defeats a target": auch ein sofort wiederbelebter Hero war besiegt (Fans in High Positions, Cheat Chair); erlittener Schaden aus dem Treffer, nicht aus den HP danach (Guardian Angel heilt sofort).
      const objekt = ziel.type === 'hero' ? gs.players[ziel.owner]?.heroes?.[ziel.heroIdx] : ziel.cardInstance;
      const stand = engine.koStand(objekt);
      const erlitten = { wert: 0 };
      await triff(ctx, engine, ziel, menge, erlitten);
      const nachher = hp(engine, ziel);
      if (vorher > 0 && engine.besiegtSeit(objekt, stand)) {
        const ps = gs.players[pi];
        if (!ps.mainDeck.includes(CARD_NAME) || ps.handLocked || engine._isSearchBlocked(pi, { source: CARD_NAME }, 'deck')) return;
        const ja = await engine.promptGeneric(pi, {
          type: 'confirm', title: CARD_NAME, showCard: CARD_NAME, cancellable: true, searchToHand: true, searchPile: 'deck',
          message: `Add a copy of ${CARD_NAME} from your deck to your hand?`, confirmLabel: '📜 Add', cancelLabel: 'No',
        });
        if (ja && !ja.cancelled) await engine.actionAddCardFromDeckToHand(pi, CARD_NAME, { source: CARD_NAME });
        return;
      }
      const halb = Math.ceil(Math.max(0, vorher - nachher, erlitten.wert || 0) / 2);
      if (halb <= 0 || engine.gs.result) return;
      const zweites = await waehle(ctx, halb, ziel);
      if (!zweites || A.abgebrochen(engine)) return;
      if (zweites.type !== 'hero' && !zweites.cardInstance) zweites.cardInstance = engine.kreaturAnBrett(zweites.owner, zweites.heroIdx, zweites.slotIdx);
      await A.zeige(engine, 'echo', { from: A.ortZiel(ziel), to: [A.ortZiel(zweites)] }, 600);
      await triff(ctx, engine, zweites, halb);
    },
  },
};
