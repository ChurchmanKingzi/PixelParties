// ═══════════════════════════════════════════
//  SPELL (Attachment): "Bonded Companion Thuly"
//
//  Gemeinsame Regeln: `_bonded-companions-shared.js`. Eigener Satz:
//
//    „Once per turn, when you sacrifice a target, you may choose a
//     target and deal 150 damage to it."
//
//  Zwei Ausloeser, weil die Engine Opfer in zwei Formen meldet: als
//  BATCH (`onSacrificeBatch`, eine gebuendelte Kostenzahlung) und als
//  Einzelfall (`onCreatureSacrificed`). Der Rundenzaehler haelt beide
//  zusammen — „once per turn" gilt fuer die Karte, nicht je Ausloeser.
// ═══════════════════════════════════════════

const { companionSpell, companionGlow, frei, verbrauche, meldeAusloesung } = require('./_bonded-companions-shared');

const CARD_NAME = 'Bonded Companion Thuly';
const USE_KEY   = 'thulyStrike';
const SCHADEN   = 150;
const ANIM_MS   = 1400;   // Länge von `thuly_shadow` im Client
const WIRKT_MS  = 650;    // Wirkmoment (Ring/Aufblitzen)

async function schlagAnbieten(ctx, ausloeser) {
  const engine = ctx._engine;
  const gs = engine?.gs;
  const pi = ctx.cardOwner;
  if (ausloeser !== pi) return;                       // „when YOU sacrifice"

  const inst = ctx.card;
  if (!frei(ctx, USE_KEY)) return;

  companionGlow(engine, inst);
  const ziel = await ctx.promptDamageTarget({
    side: 'any',
    types: ['hero', 'creature'],
    damageType: 'other',          // Effekt einer aufliegenden Karte, kein Guss und keine Attack (Vorbild Moana)
    baseDamage: SCHADEN,
    title: CARD_NAME,
    source: CARD_NAME,
    description: `Deal ${SCHADEN} damage to any target?`,
    confirmLabel: `💥 Strike! (${SCHADEN})`,
    confirmClass: 'btn-danger',
    cancellable: true,
    maxTotal: 1,
  });
  if (!ziel) return;

  // Erst NACH der Zielwahl verbrauchen — ein Abbruch soll die Ladung
  // des Zuges nicht fressen.
  verbrauche(ctx, USE_KEY);
  // Auftritt erst hier: vor der Zielwahl haette ein Abbruch dem Gegner
  // eine Karte gezeigt, die nie gefeuert hat.
  await engine.showTriggeredEffect(CARD_NAME);

  const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx: inst.heroIdx };
  const slot = ziel.type === 'hero' ? -1 : ziel.slotIdx;

  // ── Dunkle Magie hüllt das Ziel ein (Client `app-fx-129.jsx`, `thuly_shadow`, Pixelart + Klang) ──
  // Der Schaden fällt im Wirkmoment (WIRKT_MS), danach läuft die Auflösung der Hülle aus.
  engine._broadcastEvent('play_zone_animation', {
    type: 'thuly_shadow', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: slot, duration: ANIM_MS, ziel: ziel.type === 'hero' ? 'hero' : 'creature',
  });
  await engine._delay(WIRKT_MS);

  if (ziel.type === 'hero') {
    const opfer = gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
    if (opfer?.name && opfer.hp > 0) await engine.actionDealDamage(quelle, opfer, SCHADEN, 'other');
  } else {
    const opfer = ziel.cardInstance
      || engine.findCards({ controller: ziel.owner, zone: 'support', heroIdx: ziel.heroIdx })
           .find(c => c.zoneSlot === ziel.slotIdx);
    if (opfer) await engine.actionDealCreatureDamage(quelle, opfer, SCHADEN, 'other', { sourceOwner: pi });
  }
  meldeAusloesung(engine, pi, CARD_NAME, `dealt ${SCHADEN} damage to ${ziel.cardName || 'a target'}`);
  engine.sync();
  await engine._delay(Math.max(0, ANIM_MS - WIRKT_MS - 150));   // die Hülle löst sich noch auf
}

module.exports = companionSpell({
  name: CARD_NAME,
  ability: 'Occultism',
  hooks: {
    onSacrificeBatch: async (ctx) => {
      await schlagAnbieten(ctx, ctx.playerIdx);
    },
    // Welle 11 (Al, Q61: „Auch Heroes"): auch das Opfer eines HELDEN (Teocuilatl, Divine Gift of Sacrifice, Pharaoh, Foresta-Kosten) ist
    // „sacrifice a target" — Hook `onHeroSacrificed` (engine.actionDefeatHero, nach dem Todesablauf). Opferer = `source.owner`.
    onHeroSacrificed: async (ctx) => {
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;   // war der Wirt selbst das Opfer und die Karte ging mit
      await schlagAnbieten(ctx, ctx.source?.controller ?? ctx.source?.owner);
    },
    onCreatureSacrificed: async (ctx) => {
      if (ctx._inSacrificeBatch) return;              // Batch hat schon gefragt
      const ausloeser = ctx.source?.owner
        ?? ctx.creature?.controller ?? ctx.creature?.owner;
      await ctx._engine.nachOpfer(ctx.creature, () => schlagAnbieten(ctx, ausloeser));   // ein gerettetes Opfer löst nichts aus
    },
  },
});
