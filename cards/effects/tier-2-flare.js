// ═══════════════════════════════════════════
//  CARD EFFECT: "Tier 2 - Flare"
//  Spell (Destruction Magic / Magic Arts Lv2, Normal) — „Tiered Spells" (PP MBS1), Regeln: `_tier-shared.js`
//
//  "Choose 4 targets and deal 80 damage to them. You cannot deal any more damage for the rest of the turn
//  afterwards. For the rest of the game, all "Tier 3 - Inferno" Spells deal 50 additional damage. This Spell can
//  never be used as an additional Action."
//
//  Genau 4 verschiedene Ziele (eigene eingeschlossen); gibt es weniger als 4 wählbare, ist die Karte nicht
//  spielbar. „You cannot deal any more damage for the rest of the turn" sperrt jeden Schaden (`ps._keinSchaden`).
//  Der Spark-Bonus gilt nur gegen Ziele, die der Gegner des Wirkers kontrolliert.
// ═══════════════════════════════════════════

const T = require('./_tier-shared');
const { nurEinZiel } = require('./_einzelziel-shared');

const CARD_NAME = 'Tier 2 - Flare';
const SCHADEN = 80, JE_SPARK = 30, ZAHL = 4;

/** Alle Ziele auf dem Brett (Heroes und Creatures beider Seiten). */
function alleZiele(engine) {
  const out = [];
  for (let p = 0; p < engine.playerCount(); p++) out.push(...engine.getHeroTargets(p), ...engine.getCreatureTargets(p));
  return out;
}
const genugZiele = (engine, pi) => engine.waehlbareZielzahl(pi, alleZiele(engine), { title: CARD_NAME, source: CARD_NAME }) >= ZAHL;

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Feste Zielwahl (Gegner zuerst, wenig HP zuerst); den Zeitpunkt (danach kein Schaden mehr) wägt die CPU nicht ab.',

  requiresTarget: true,
  nurEigeneZusatzaktion: true,

  spellPlayCondition: (gs, pi, engine) => !gs.players[pi]?._keinSchaden && (!engine || genugZiele(engine, pi)),
  // Ida trifft mit einem Destruction Spell nur 1 Ziel: die verlangten 4 sind für sie unmöglich.
  canPlayWithHero: (gs, pi, heroIdx, cardData, engine) => !engine || !nurEinZiel(engine, gs._wirkerSeite ?? pi, heroIdx),

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine, gs = engine.gs, pi = ctx.cardOwner, heroIdx = ctx.cardHeroIdx, ps = gs.players[pi];
      const hero = ctx.attachedHero || ps?.heroes?.[heroIdx];
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;
      const extra = JE_SPARK * T.bonus(gs, 'flare');
      const ziele = await ctx.promptMultiTarget({
        types: ['hero', 'creature'], side: 'any', min: ZAHL, max: ZAHL, genauNoetig: true,
        baseDamage: SCHADEN, damageType: 'destruction_spell', title: CARD_NAME,
        description: `Choose ${ZAHL} targets — deal ${SCHADEN} damage to each${extra ? ` (${SCHADEN + extra} to your opponent's targets)` : ''}. You cannot deal any more damage afterwards.`,
        confirmLabel: '🔥 Flare!', confirmClass: 'btn-danger', cancellable: true,
      });
      if (!ziele?.length || T.abgebrochen(engine)) return;
      await T.zeige(engine, 'flare', { from: T.ortHeld(ctx.cardHeroOwner, heroIdx), to: ziele.map(T.ortZiel) }, 900);
      const gegner = (t) => (t.type === 'hero' ? engine.heroSideOf(t.owner, gs.players[t.owner]?.heroes?.[t.heroIdx]) : engine.kontrolleurVon(t.cardInstance || engine.kreaturAnBrett(t.owner, t.heroIdx, t.slotIdx))) !== pi;
      await engine.dealDamageToTargets(ctx.card, ziele.map(t => ({
        ...(t.type === 'hero' ? { type: 'hero', owner: t.owner, heroIdx: t.heroIdx } : { type: 'creature', inst: t.cardInstance || engine.kreaturAnBrett(t.owner, t.heroIdx, t.slotIdx) }),
        amount: SCHADEN + (gegner(t) ? extra : 0),
      })), { damage: SCHADEN, damageType: 'destruction_spell', sourceName: CARD_NAME, surpriseCheck: false, postTargetCheck: false, animDelay: 0, hitDelay: 0, istFlaeche: true });
      ps._keinSchaden = true;
      ps.damageLocked = true;
      engine.log('damage_locked', { player: ps.username, by: CARD_NAME });
      T.gibBonus(engine, pi, 'inferno', CARD_NAME);
    },
  },

  cpuResponse(engine, art, daten) {
    if (art !== 'target' && art !== 'effectTarget') return undefined;
    const pi = engine._cpuPlayerIdx;
    const wert = (t) => (engine.zielSeite(t, t.owner) === pi ? -1 : 1) * 1000 - (t.type === 'hero' ? (engine.gs.players[t.owner]?.heroes?.[t.heroIdx]?.hp || 0) : (t.cardInstance?.counters?.currentHp || 100));
    return [...(daten.validTargets || [])].filter(t => !t.ineligible).sort((a, b) => wert(b) - wert(a)).slice(0, ZAHL).map(t => t.id);
  },
};
