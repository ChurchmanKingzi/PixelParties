// ═══════════════════════════════════════════
//  CARD EFFECT: "Deepsea Siren"
//  Creature (Summoning Magic Lv2) — 100 HP
//
//  Signature Deepsea bounce-placement.
//  On-summon: choose any target on the board.
//  • Any damage this Siren takes is also
//    applied to that target.
//  • When this Siren is defeated by an
//    opponent's card/effect, also defeat the
//    chosen target.
//
//  Implementation notes:
//    • The link is stored on the Siren's
//      counters (_sirenLinkType / _sirenLinkOwner
//      / _sirenLinkHeroIdx für Helden, _sirenLinkInstId
//      für Kreaturen — die Karte, nicht der Platz).
//      Both Siren and linked target also get
//      `sirenLinked = 1` + a partner-name counter
//      so the "Linked" StatusBadge renders on
//      both cards and its tooltip names the
//      partner.
//    • Damage forwarding: engine contract
//      `schadenGenommen` (called with the amount
//      the Siren REALLY takes, after halving,
//      shields and negation). Creature targets get
//      a mirror entry in the same batch, Heroes
//      true damage of the same amount.
//    • „affected" (Stellan, Charm of Balance): das
//      Verbinden zählt, und jede einzelne Schadens-
//      Teilung noch einmal (Entscheidung 227,
//      Spielgestalter 26.12.2026).
//    • The defeat link runs in onCreatureDeath,
//      only if an opponent's card or effect
//      defeated the Siren (damage or destroy).
//    • onCardLeaveZone clears the badges on the
//      linked target. 1 per turn.
// ═══════════════════════════════════════════

const {
  inherentActionIfBounceable,
  canBypassLevelReqIfBounceable,
  canBypassFreeZoneIfBounceable,
  canPlaceOnOccupiedSlotIfBounceable,
  getBouncePlacementTargetsList,
  tryBouncePlace,
  canSummonPerTurnLimit,
  markSummonedPerTurnLimit,
} = require('./_deepsea-shared');

const CARD_NAME = 'Deepsea Siren';

function _resolveLinkedTarget(engine, inst) {
  const c = inst.counters || {};
  if (c._sirenLinkType === 'hero') {
    const hero = engine.gs.players[c._sirenLinkOwner]?.heroes?.[c._sirenLinkHeroIdx];
    if (hero?.name && hero.hp > 0) return { type: 'hero', hero, owner: c._sirenLinkOwner, heroIdx: c._sirenLinkHeroIdx };
    return null;
  }
  if (c._sirenLinkType === 'creature') {
    // Verknüpfung hängt an der gewählten KARTE (Instanz-ID), nicht am Platz:
    // ein verschobenes Ziel bleibt verbunden, eine Nachfolgerin im alten Platz nicht.
    const linkedInst = engine.cardInstances.find(x =>
      x.id === c._sirenLinkInstId && x.zone === 'support'
    );
    if (linkedInst && linkedInst.id !== inst.id && !engine.kreaturImAbgang?.(linkedInst)) {   // fällt sie im selben Treffer schon (Kette Siren → Siren), stirbt sie nicht ein zweites Mal
      return { type: 'creature', inst: linkedInst, owner: linkedInst.owner };
    }
    return null;
  }
  return null;
}

function _fireMusicNotes(engine, inst) {
  engine._broadcastEvent('play_zone_animation', {
    type: 'music_notes', owner: inst.owner,
    heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
  });
}

function _fireMusicNotesHero(engine, owner, heroIdx) {
  engine._broadcastEvent('play_zone_animation', {
    type: 'music_notes', owner, heroIdx, zoneSlot: -1,
  });
}

function _clearLinkFlags(engine, linked) {
  if (!linked) return;
  if (linked.type === 'creature') {
    const c = linked.inst.counters;
    if (c) {
      delete c.sirenLinked;   // engine-direkt-ok: Aufräumen — die Bindung endet mit der Siren
      delete c._sirenLinkedToName;
    }
  } else if (linked.type === 'hero') {
    if (linked.hero.statuses) {
      delete linked.hero.statuses.sirenLinked;   // engine-direkt-ok: Aufräumen — die Bindung endet mit der Siren
    }
  }
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'music_notes' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['support'],
  inherentAction: inherentActionIfBounceable,
  canBypassLevelReq: canBypassLevelReqIfBounceable,
  canBypassFreeZoneRequirement: canBypassFreeZoneIfBounceable,
  canPlaceOnOccupiedSlot: canPlaceOnOccupiedSlotIfBounceable,
  getBouncePlacementTargets: getBouncePlacementTargetsList,
  beforeSummon: tryBouncePlace,
  canSummon: (ctx) => canSummonPerTurnLimit(ctx, CARD_NAME),
  playLimitKey: `deepsea-summon:${CARD_NAME}`,   // „You can only summon 1 … per turn": jeder Eintritt zählt, auch negiert

  /**
   * „All damage this Creature takes is also dealt to the chosen target": der Schaden steht hier fest (Engine-Vertrag `schadenGenommen`, nach Negation/Halbierung/Schilden) und geht in
   * gleicher Höhe weiter (höchstens ihre Rest-HP). Den Tod der Siren gibt `onCreatureDeath` weiter — nur wenn sie WIRKLICH fällt und eine gegnerische Karte sie besiegt.
   */
  async schadenGenommen(engine, selfInst, e, entries) {
    const linked = _resolveLinkedTarget(engine, selfInst);
    const amount = Math.min(e.amount || 0, engine.creatureCurrentHp(selfInst) || 0);   // nur der wirklich genommene Schaden, Überschuss zählt nicht (Spielgestalter 25.12.2026, Nr. 98)
    if (!linked || amount <= 0) return;
    _fireMusicNotes(engine, selfInst);
    if (linked.type === 'creature') {
      _fireMusicNotes(engine, linked.inst);
      if (linked.inst.counters.currentHp == null) {
        const cd = engine._getCardDB()[linked.inst.name];
        linked.inst.counters.currentHp = linked.inst.counters.maxHp ?? cd?.hp ?? 0;   // engine-direkt-ok: nur Initialisierung des ungesetzten currentHp auf das Maximum (kein Wertwechsel) für die Schadensrechnung
      }
      entries.push({
        inst: linked.inst, amount, type: e.type || 'other',
        source: selfInst, sourceOwner: engine.kontrolleurVon(selfInst),
        canBeNegated: false, cancelled: false, // true damage, bypasses gate / immunity / buffs
      });
    } else {
      // Die Teilung „betrifft" den Hero (Entscheidung 227): „would be affected"-Reaktionen (Castling, Barrier of Faith …) dürfen sie von ihm abhalten; negiert wird der Effekt, nicht der Schaden (Nr. 133).
      const fenster = await engine.preDamageMultiTargetWindow(selfInst, [{ type: 'hero', owner: linked.owner, heroIdx: linked.heroIdx, cardName: linked.hero.name }],
        { damageType: 'other', nurTreffer: true, festesZiel: true, flaeche: true, schaden: amount });
      if (fenster?.effectNegated || !(linked.hero.hp > 0)) return;
      _fireMusicNotesHero(engine, linked.owner, linked.heroIdx);
      selfInst._einzelTreffer = true;   // `_affected-shared`: jede Teilung zählt für sich, nicht „je Karte einmal" (Entscheidung 227)
      try { await engine.actionDealTrueDamage(selfInst, linked.hero, amount, { type: e.type || 'other', spiegel: true }); }   // `spiegel`: gleiche Höhe, Angler Angel & Co. erhöhen ihn nicht (Spielgestalter)
      finally { delete selfInst._einzelTreffer; }
    }
    engine.log('siren_link_mirror', {
      siren: selfInst.name, target: linked.type === 'hero' ? linked.hero.name : linked.inst.name, amount,
    });
  },

  einsatzDauerHooks: ['onCreatureDeath', 'onCardLeaveZone'],   // die Bindung des On-Summon-Effekts (wie an Deepsea Monstrosity) wirkt auch an Soul Shard Sah

  hooks: {
    onPlay: async (ctx) => {
      markSummonedPerTurnLimit(ctx, CARD_NAME);

      const target = await ctx.promptDamageTarget({
        side: 'any', types: ['hero', 'creature'],
        dealsDamage: false,   // Bamboo Shield, Spectral Armor …: kein Schaden, kein Angebot
        title: CARD_NAME,
        description: 'Link to any target. Damage you take will hit them; their defeat follows yours.',
        confirmLabel: '🎵 Link!',
        confirmClass: 'btn-info',
        cancellable: false,   // pflichtwahl: „choose any target on the board" (kein „may")
        excludeSelf: true,
      });
      if (!target) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      const engine = ctx._engine;
      const selfInst = ctx.card;
      const c = selfInst.counters;

      // Engine-direkt (1.12.2026): die Bindung ist eine Wirkung auf den gewählten Helden (`sirenLinked` ist kein Katalogstatus). Die Schutz-Tore
      // fragt `heroNonDamageEffectBlocked` (Kontroll-Schutz Golden Apple & Co., Effekt-/Spell-Immunität, Resistance) — prallt sie ab, entsteht
      // keine Bindung (vorher blieb sie bei Effekt-Immunität ohne Abzeichen bestehen).
      if (target.type === 'hero' && await engine.heroNonDamageEffectBlocked(target.owner, target.heroIdx, 'siren_link', { sourceOwner: ctx.cardOwner, source: selfInst })) {
        engine.log('deepsea_siren_link_blocked', { target: target.cardName });
        engine.sync();
        return;
      }
      // Engine-direkt (1.12.2026): dasselbe für eine gewählte KREATUR — „unaffected by …" (Cardinal Beasts, Golden Wings, Sparkfly, Rook/Board of Kings,
      // Spell-Immunität) und das Schutzfenster (Cool Rescuer Monia & Co.); prallt es ab, entsteht keine Bindung (vorher band die Siren ganz ohne Tor).
      if (target.type !== 'hero' && target.cardInstance
          && await engine.kreaturWertGesperrt(target.cardInstance, { name: CARD_NAME, owner: ctx.cardOwner }, { sourceOwner: ctx.cardOwner, art: 'link', detail: 'siren_link' })) {
        engine.log('deepsea_siren_link_blocked', { target: target.cardName });
        engine.sync();
        return;
      }

      // Siren's own link flags — lets the Linked badge paint on this
      // Siren with the partner's name in the tooltip.
      c.sirenLinked = 1;   // engine-direkt-ok: Abzeichen an der eigenen Siren
      c._sirenLinkedToName = target.cardName;

      if (target.type === 'hero') {
        c._sirenLinkType = 'hero';
        c._sirenLinkOwner = target.owner;
        c._sirenLinkHeroIdx = target.heroIdx;
        const heroObj = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
        // ★ Effekt-Immunitaet respektieren (Als Vorgabe 21.8.) — seit 1.12.2026 oben über `heroNonDamageEffectBlocked`.
        if (heroObj) {
          heroObj.statuses = heroObj.statuses || {};
          heroObj.statuses.sirenLinked = { partnerName: CARD_NAME };   // engine-direkt-ok: Abzeichen der Bindung, Tor `heroNonDamageEffectBlocked` oben
          await engine._meldeGegnerWirkung(heroObj, ctx.cardOwner, CARD_NAME);   // „Der Akt des Verbindens … gilt als affect" (Entscheidung 227)
        }
      } else if (target.cardInstance) {
        c._sirenLinkType = 'creature';
        c._sirenLinkInstId = target.cardInstance.id;
        target.cardInstance.counters = target.cardInstance.counters || {};
        target.cardInstance.counters.sirenLinked = 1;   // engine-direkt-ok: Abzeichen der Bindung, Tor `kreaturWertGesperrt` oben
        target.cardInstance.counters._sirenLinkedToName = CARD_NAME;
      }

      // Music notes on both sides so the linkage is visually announced.
      _fireMusicNotes(engine, selfInst);
      if (target.type === 'hero') {
        _fireMusicNotesHero(engine, target.owner, target.heroIdx);
      } else if (target.cardInstance) {
        _fireMusicNotes(engine, target.cardInstance);
      }

      engine.log('deepsea_siren_link', {
        target: target.cardName, linkedBy: engine.gs.players[ctx.cardOwner]?.username,
      });
      engine.sync();
    },

    // ★ W16b (A02-deepsea-27, Text „When this Creature is defeated by an opponent's card or effect, also defeat the chosen target"):
    // auch Besiegen-/Zerstören-Effekte (Deepsea Reaper, `actionDestroyCard`) geben den Tod weiter, nicht nur tödlicher Schaden
    // (der bleibt im Schadenspfad oben; `_sirenKillDone` verhindert die Doppelung). Muster Ghoul Guard (eigene Instanz, Quelle = Gegner).
    // Gilt auch für eine Deepsea Monstrosity, die den Einsatz-Effekt der Siren kopiert hat (die Link-Marken liegen an der Instanz).
    onCreatureDeath: async (ctx) => {
      const death = ctx.creature;
      const selfInst = ctx.card;
      if (!death || !selfInst || death.instId !== selfInst.id) return;
      const c = selfInst.counters || {};
      if (!c._sirenLinkType || c._sirenKillDone) return;
      const engine = ctx._engine;
      const src = ctx.source;
      const srcOwner = src?.controller ?? src?.owner ?? src?.heroOwner ?? -1;
      const ctrl = death.controller ?? death.owner;
      if (!src || srcOwner < 0 || srcOwner === ctrl) return;        // nur „by an opponent's card or effect"
      const linked = _resolveLinkedTarget(engine, selfInst);
      if (!linked) return;
      c._sirenKillDone = true;
      await engine.showTriggeredEffect(selfInst.name || CARD_NAME, { playerIdx: ctrl });   // Auftritt: die Karte (Siren bzw. kopierende Monstrosity) zieht das Ziel mit
      const quelle = { name: CARD_NAME, owner: ctrl, heroIdx: death.heroIdx };
      if (linked.type === 'creature') {
        await engine.actionDestroyCard(quelle, linked.inst, { fireCreatureDeath: true });
      } else if (linked.hero?.hp > 0) {
        await engine.actionDefeat(quelle, linked.hero, { damageType: 'creature', wirkungsSchutz: true });   // W66a: Effekt-Schutz gilt für JEDE Form von „defeat"
      }
      _clearLinkFlags(engine, linked);
      engine.log('siren_link_defeat', {
        siren: CARD_NAME, target: linked.type === 'hero' ? linked.hero.name : linked.inst.name,
      });
      engine.sync();
    },

    // Die Siren geht: Abzeichen am verbundenen Ziel löschen.
    onCardLeaveZone: async (ctx) => {
      if (ctx.fromZone !== 'support') return;
      const selfInst = ctx.card;
      if ((ctx.leavingCard && ctx.leavingCard.id !== selfInst.id) || ctx.toZone === 'support') return;   // nur ihr eigener Abgang, nicht der irgendeiner Karte; beim Umsetzen bleibt sie verbunden
      const linked = _resolveLinkedTarget(ctx._engine, selfInst);
      if (linked) _clearLinkFlags(ctx._engine, linked);
    },
  },
};
