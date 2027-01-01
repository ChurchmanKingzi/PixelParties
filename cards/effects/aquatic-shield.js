// ═══════════════════════════════════════════
//  CARD EFFECT: "Aquatic Shield"
//  Spell (Surprise) — Magic Arts + Support Magic Lv 2
//  Archetype "Aquatic" (Mizune-Serie, v697)
//
//  1. TRIGGER (VOR-Schaden-Fenster,
//     `firesOnAnyDamageTarget` + neu
//     `firesOnSelfSourcedDamage`):
//     "when the user takes any damage" — nur der
//     TRAEGER-Held, aber JEDE Quelle, auch die
//     eigene (The Yeeting auf den eigenen Helden
//     ist der Mizune-Plan) UND Status-Ticks
//     (Als Ruling: Burn/Poison = "any damage").
//     Wirkung: den Schaden um 100 reduzieren
//     (`{ damageReduced: 100 }`). „Cannot be
//     reduced" bleibt voll (die Engine verwirft die
//     Senkung), angeboten wird sie trotzdem.
//
//  2. DISCARD-RIDER (v697-Fenster): jedes Ziel
//     unter eigener Kontrolle (lebende Helden +
//     eigene offene Creatures) bekommt einen
//     EINMAL-Schild ueber 100 bis zum Beginn des
//     eigenen naechsten Zuges — Engine-Mechanik
//     `_grantOneShotDamageShield` (Verbrauch und
//     Verfall zentral). Danach der geteilte
//     Aquatic-Nachschub.
// ═══════════════════════════════════════════

const { offerAquaticReplacement, cpuPickReplacement } = require('./_aquatic-shared');

const CARD_NAME = 'Aquatic Shield';
const REDUCTION = 100;

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'shield_block' }, impactMs: 260,
  },

  isSurprise: true,
  // Prae-Schaden-Fenster (Banner-Bearer-Kanal) …
  firesOnAnyDamageTarget: true,
  // … auch bei eigenquelligem Schaden (v697-Opt-in) …
  firesOnSelfSourcedDamage: true,
  // … und bei Status-Ticks: Als Ruling — Burn/Poison zaehlt als
  // "takes ANY damage" (nur fuer den Shield-Trigger; als "you deal
  // damage" fuer Spear zaehlt Status ausdruecklich NICHT).
  firesOnStatusTickDamage: true,

  /**
   * Nur der TRAEGER zaehlt ("the user"): Helden-Ziel, eigene Seite,
   * gleiche Position wie die Zone, Schaden > 0.
   */
  surpriseTrigger(gs, ownerIdx, hostHeroIdx, sourceInfo, engine, seite = ownerIdx) {
    const tgt = sourceInfo?.damageTarget;
    if (!tgt || tgt.kind !== 'hero') return false;
    // Als Vorgabe 29.9.: „the user" = Brettseite der Zone (`seite`) + Index.
    if (tgt.owner !== seite || tgt.heroIdx !== hostHeroIdx) return false;
    return (sourceInfo.damageAmount || 0) > 0 && !(engine && require('./_treffer-marke').schonNegiert(engine, { seite, heroIdx: hostHeroIdx }, sourceInfo.cardInstance || sourceInfo));
  },

  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'cardGallery' && promptData.title === CARD_NAME) {
      return cpuPickReplacement(promptData, CARD_NAME);
    }
    // Aktivierungs-Confirm aus dem Prae-Schaden-Fenster (title =
    // Kartenname). Lohnt, wenn die vollen 100 gebraucht werden oder der
    // Treffer den Traeger sonst toeten wuerde.
    if (promptData?.type === 'confirm' && promptData.title === CARD_NAME) {
      const amount = promptData._damageAmount ?? 0;
      const cpuIdx = engine._cpuPlayerIdx;
      const hero = engine.gs.players[promptData._hostSeite ?? cpuIdx]?.heroes?.[promptData._hostHeroIdx ?? -1];
      const lethal = hero ? hero.hp <= amount : false;
      return { confirmed: amount >= REDUCTION || lethal };
    }
    return undefined;
  },

  /** Telekinesis, Cute Spider & Co.: ohne eintreffenden Schaden gibt es nichts zu senken — nicht anbieten (Entscheidung 236, Spielgestalter 26.12.2026); auch Create Secret Room öffnet vor dem Schaden. */
  canTelekinesisActivate: false,

  async onSurpriseActivate(ctx, sourceInfo) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx ?? -1;

    engine._broadcastEvent('play_zone_animation', {
      type: 'shield_block', owner: ctx.cardHeroOwner ?? pi, heroIdx, zoneSlot: -1,
    });
    await engine._delay(500);

    engine.log('aquatic_shield_reduce', {
      player: engine.gs.players[pi]?.username,
      reduced: REDUCTION,
      incoming: sourceInfo?.damageAmount ?? null,
    });
    engine.sync();
    return { activated: true, damageReduced: REDUCTION };
  },

  // ── DISCARD-RIDER: Einmal-Schilde fuer alle eigenen Ziele ────────
  async onBoardSentToDiscard(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps) return;

    let vergeben = 0;
    // Kontrolle statt Seite (Styx 28.9.): „each target you control"
    for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi)) {
      if (!h?.name || h.hp <= 0) continue;
      engine._grantOneShotDamageShield('hero', h, REDUCTION, CARD_NAME, pi);
      engine._broadcastEvent('play_zone_animation', {
        type: 'shield_block', owner: physOwner, heroIdx: hi, zoneSlot: -1,
      });
      vergeben++;
    }
    for (const inst of engine.cardInstances) {
      if ((inst.controller ?? inst.owner) !== pi) continue;
      if (inst.zone !== 'support' || inst.faceDown) continue;
      if (!engine.istTarget(inst)) continue;
      engine._grantOneShotDamageShield('creature', inst, REDUCTION, CARD_NAME, pi);
      engine._broadcastEvent('play_zone_animation', {
        type: 'shield_block', owner: pi, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
      });
      vergeben++;
    }
    if (vergeben > 0) {
      engine.log('aquatic_shield_blessing', {
        player: ps.username, targets: vergeben, amount: REDUCTION,
      });
      engine.sync();
      await engine._delay(600);
    }

    if (ctx.fromZone === 'surprise' && ctx.fromHeroIdx >= 0) {
      await offerAquaticReplacement(engine, pi, ctx.fromHeroIdx, CARD_NAME);
    }
  },

  cpuMeta: {
    onDeathBenefit: 0,
  },
};
