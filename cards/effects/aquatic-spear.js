// ═══════════════════════════════════════════
//  CARD EFFECT: "Aquatic Spear"
//  Spell (Surprise) — Destruction Magic + Magic Arts Lv 2
//  Archetype "Aquatic" (Mizune-Serie, v697)
//
//  1. TRIGGER (Verursacher-Fenster, neu in v697:
//     `surpriseDealtDamageTrigger` /
//     `_checkSurpriseOnDealtDamage`):
//     "when you deal damage to any target on the
//     board" — der EIGENE Spieler hat Schaden
//     ausgeteilt (Held ODER Creature als Ziel,
//     beide Seiten; Status-Ticks zaehlen laut
//     Fensterkonvention nicht). Wirkung: 80
//     zusaetzlicher Schaden auf DASSELBE Ziel.
//     Ein bereits am Ausloeser gestorbenes Ziel
//     laesst den Trigger aus (nichts mehr zu
//     treffen).
//
//  0. HARTES ONCE-PER-TURN (W75a): „You can only activate 1 "Aquatic Spear" per turn." —
//     Merkmal `surpriseHartOPT` (Engine: `_canHeroActivateSurprise` / `_activateSurprise`).
//
//  2. DISCARD-RIDER (v697-Fenster): "deal 80
//     damage to any target on the board" — freie
//     Zielwahl, beide Seiten. Danach der geteilte
//     Aquatic-Nachschub.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { offerAquaticReplacement, cpuPickReplacement } = require('./_aquatic-shared');

const CARD_NAME = 'Aquatic Spear';
const DAMAGE = 80;   // v1444 (Als Vorgabe 26.9.): vorher 100

/** Zielpool des Riders: alle lebenden Helden + offenen Creatures. */
function allBoardTargets(engine) {
  const gs = engine.gs;
  const cardDB = engine._getCardDB();
  const out = [];
  for (let owner = 0; owner < engine.playerCount(); owner++) {
    const ps = gs.players[owner];
    for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
      const h = ps.heroes[hi];
      if (!h?.name || h.hp <= 0) continue;
      out.push({ id: `hero-${owner}-${hi}`, type: 'hero', owner, heroIdx: hi, cardName: h.name });
    }
  }
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    const cd = engine.getEffectiveCardData?.(inst) || cardDB[inst.name];
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    const owner = engine.physicalSide(inst);   // IDs = Brettseite, nicht Kontrolle (Styx 28.9.; geliehene Kreatur)
    out.push({
      id: `equip-${owner}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip',
      owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
      cardName: inst.name, cardInstance: inst,
    });
  }
  return out;
}

/** 80 Spell-Schaden auf ein Helden- oder Kreaturenziel.
 *  `festesZiel`: der Folgetreffer auf „that target" (Surprise) steht fest — Submerged/Stealth
 *  & Co. schuetzen nicht (Als Ruling 9.10.); die freie Wahl beim Abgang bleibt ohne. */
async function strike(engine, pi, hostHeroIdx, tgt, hostSeite = pi, { festesZiel = false } = {}) {
  const source = { name: CARD_NAME, owner: pi, heroIdx: hostHeroIdx, heroOwner: hostSeite };
  const zoneSlot = tgt.kind === 'creature' || tgt.type === 'equip' ? (tgt.slotIdx ?? -1) : -1;
  // v698 (Als Vorgabe): NEBEN dem Wasser auch der Speer, der das Ziel
  // aufspiesst. Der Speer stuerzt zuerst (Einschlag bei ~280 ms), der
  // Strudel bricht beim Einschlag los — zwei Broadcasts, leicht
  // versetzt. Klang: Speer aus ZONE_ANIM_SFX ('projectile', tief),
  // Wasser aus dem whirlpool-Eintrag.
  engine._broadcastEvent('play_zone_animation', {
    type: 'aquatic_spear_strike', owner: tgt.owner, heroIdx: tgt.heroIdx, zoneSlot,
  });
  await engine._delay(280);
  engine._broadcastEvent('play_zone_animation', {
    type: 'whirlpool', owner: tgt.owner, heroIdx: tgt.heroIdx, zoneSlot,
  });
  await engine._delay(620);
  if (tgt.kind === 'creature' || tgt.type === 'equip') {
    const inst = tgt.inst || tgt.cardInstance;
    if (!inst || inst.zone !== 'support') return false;
    await engine.actionDealCreatureDamage(source, inst, DAMAGE, 'destruction_spell', { sourceOwner: pi });
  } else {
    const hero = engine.gs.players[tgt.owner]?.heroes?.[tgt.heroIdx];
    if (!hero || hero.hp <= 0) return false;
    await engine.actionDealDamage(source, hero, DAMAGE, 'destruction_spell', festesZiel ? { festesZiel: true } : undefined);
  }
  return true;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'aquatic_spear_strike' }, impactMs: 260,
  },

  isSurprise: true,

  // ★ W75a (Balancing, Al): „You can only activate 1 "Aquatic Spear" per turn." — HARTES Once-per-turn der AKTIVIERUNG, pro Spieler und Zug, egal welche Kopie.
  // Die Engine liest das Merkmal (`surpriseHartOPT`): `_canHeroActivateSurprise` bietet eine weitere Kopie nicht mehr an, `_activateSurprise` stempelt
  // (`claimHOPT`) hinter Wisdom/Kette/Negation. Der Abgang-Rider (`onBoardSentToDiscard`) ist KEINE Aktivierung und bleibt unberuehrt.
  surpriseHartOPT: CARD_NAME,

  // Telekinesis / Sabrina / Cute Spider: ein beliebiges Ziel auf dem Brett muss es geben (die Einmal-Grenze prueft die Engine).
  canTelekinesisActivate(engine) {
    return allBoardTargets(engine).length > 0;
  },

  // ── TRIGGER: der Besitzer hat Schaden ausgeteilt ──────────────────
  // (gs, ownerIdx, hostHeroIdx, info, engine) — das Fenster hat
  // Verursacher-Seite, Betrag > 0 und Nicht-Status-Typ schon geprueft.
  surpriseDealtDamageTrigger(gs, ownerIdx, hostHeroIdx, info) {
    if (!info) return false;
    // Am Ausloeser gestorbene Ziele: nichts mehr zu treffen.
    return !!info.targetAlive;
  },

  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'cardGallery' && promptData.title === CARD_NAME) {
      return cpuPickReplacement(promptData, CARD_NAME);
    }
    // Aktivierungs-Confirm aus dem Verursacher-Fenster: die CPU teilt
    // im Normalfall an GEGNERISCHE Ziele aus — annehmen. Eigenschaden
    // (Yeeting-Kosten u.ae.) wuerde das eigene Ziel treffen — ablehnen.
    // Zielseite steckt nicht im Prompt; Naeherung: aktiver Spieler ist
    // die CPU und sie schadet fast nie eigenen Zielen absichtlich, also
    // annehmen, ausser der juengste Schadenslog nennt ein eigenes Ziel.
    if (promptData?.type === 'confirm' && promptData.title === CARD_NAME) {
      return { confirmed: promptData._targetIsOwn !== true };
    }
    return undefined;
  },

  // ── AUFLOESUNG: 80 auf das getroffene Ziel ───────────────────────
  async onSurpriseActivate(ctx, sourceInfo) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;

    // ── Telekinesis / Sabrina / Cute Spider: es gibt keinen ausgeteilten Schaden — „that target" haengt an der Aktivierungsbedingung,
    // also waehlt der Spieler ein beliebiges Ziel auf dem Brett (Telekinesis-Text). Die Einmal-pro-Zug-Grenze der Aktivierung bleibt
    // (Engine, `surpriseHartOPT`). Vorher las die Karte `sourceInfo.target*`, die diese Wege nicht setzen — sie wurde verbraucht und tat nichts.
    if (sourceInfo?.telekinesis) {
      const t = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'destruction_spell',
        baseDamage: DAMAGE,
        title: CARD_NAME,
        description: `Deal ${DAMAGE} damage to any target on the board.`,
        confirmLabel: '🔱 Pierce!',
        confirmClass: 'btn-danger',
        cancellable: false,
        noSpellCancel: true,
      });
      if (!t) return null;
      const ziel = { kind: t.type === 'hero' ? 'hero' : 'creature', owner: t.owner, heroIdx: t.heroIdx, slotIdx: t.slotIdx, inst: t.cardInstance };
      const ok = await strike(engine, pi, ctx.cardHeroIdx ?? -1, ziel, ctx.cardHeroOwner ?? pi);
      engine.log('aquatic_spear_followup', { player: engine.gs.players[pi]?.username, target: t.cardName, hit: ok, telekinesis: true });
      engine.sync();
      return { activated: true };
    }

    const tgt = {
      kind: sourceInfo?.targetKind,
      owner: sourceInfo?.targetOwner,
      heroIdx: sourceInfo?.targetHeroIdx,
      slotIdx: sourceInfo?.targetSlotIdx,
      inst: sourceInfo?.targetInst,
    };
    if (tgt.owner == null || tgt.heroIdx == null) return null;

    const ok = await strike(engine, pi, ctx.cardHeroIdx ?? -1, tgt, ctx.cardHeroOwner ?? pi, { festesZiel: true });
    engine.log('aquatic_spear_followup', {
      player: engine.gs.players[pi]?.username,
      target: sourceInfo?.targetCardName, hit: ok,
    });
    engine.sync();
    return { activated: true };
  },

  // ── DISCARD-RIDER: 80 auf ein beliebiges Ziel + Nachschub ───────
  async onBoardSentToDiscard(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;

    const pool = allBoardTargets(engine);
    if (pool.length > 0) {
      const selected = await engine.promptEffectTarget(pi, pool, {
        title: CARD_NAME,
        description: `Deal ${DAMAGE} damage to any target on the board.`,
        confirmLabel: '🔱 Pierce!',
        confirmClass: 'btn-danger',
        cancellable: false, // "deal 80 damage" ohne "you may" — Pflicht
        maxTotal: 1,
        minRequired: 1,
        dealsDamage: true,
        baseDamage: DAMAGE,
      });
      const id = Array.isArray(selected) ? selected[0] : null;
      const ziel = id ? pool.find(t => t.id === id) : null;
      if (ziel) {
        await strike(engine, pi, ctx.fromHeroIdx ?? -1, ziel);
        engine.sync();
      }
    }

    if (ctx.fromZone === 'surprise' && ctx.fromHeroIdx >= 0) {
      await offerAquaticReplacement(engine, pi, ctx.fromHeroIdx, CARD_NAME);
    }
  },

  cpuMeta: {
    onDeathBenefit: 0,
  },
};
