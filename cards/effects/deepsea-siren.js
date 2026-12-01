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
//    • Damage forwarding runs in
//      beforeCreatureDamageBatch (NOT afterDamage
//      / afterCreatureDamageBatch) so the hook
//      fires while Siren is still tracked. For
//      creature-linked targets we push a mirror
//      entry into the same batch; for hero-linked
//      targets we deal true damage inline. If
//      this hit would kill Siren AND the source
//      is an opponent, the mirror is upgraded to
//      lethal so the linked target dies alongside
//      Siren.
//    • onCardLeaveZone fires for non-damage
//      destruction paths (Poltergeister etc.) and
//      cleans up the linked-target flags there.
//      For damage death the flags are cleared
//      inside the batch hook at the moment the
//      mirror fires. 1 per turn.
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
    if (linkedInst && linkedInst.id !== inst.id) {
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

  hooks: {
    onPlay: async (ctx) => {
      markSummonedPerTurnLimit(ctx, CARD_NAME);

      const target = await ctx.promptDamageTarget({
        side: 'any', types: ['hero', 'creature'],
        title: CARD_NAME,
        description: 'Link to any target. Damage you take will hit them; their defeat follows yours.',
        confirmLabel: '🎵 Link!',
        confirmClass: 'btn-info',
        cancellable: true,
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

    beforeCreatureDamageBatch: async (ctx) => {
      const engine = ctx._engine;
      const selfInst = ctx.card;
      const entries = ctx.entries || [];
      if (entries.length === 0) return;

      // Iterate a snapshot so mirror entries we push don't re-trigger.
      const snapshot = [...entries];
      for (const e of snapshot) {
        if (!e.inst || e.inst.id !== selfInst.id) continue;
        if (e.cancelled) continue;
        const amount = e.amount || 0;
        if (amount <= 0) continue;

        const linked = _resolveLinkedTarget(engine, selfInst);
        if (!linked) continue;

        const sourceOwner = e.sourceOwner ?? -1;
        const isEnemy = sourceOwner >= 0 && sourceOwner !== selfInst.owner;
        const currentHp = selfInst.counters.currentHp ?? 0;
        const willDie = currentHp - amount <= 0;

        // Music-note flourish on both cards each time Siren takes a hit.
        _fireMusicNotes(engine, selfInst);
        if (linked.type === 'creature') _fireMusicNotes(engine, linked.inst);
        else _fireMusicNotesHero(engine, linked.owner, linked.heroIdx);

        // Mirror damage to the linked target.
        if (linked.type === 'creature') {
          // Initialize currentHp on the mirrored entry's inst the same way
          // the batch loop initialized the original entries, so the newly-
          // appended entry's damage math doesn't NaN.
          if (!linked.inst.counters.currentHp) {
            const cd = engine._getCardDB()[linked.inst.name];
            linked.inst.counters.currentHp = linked.inst.counters.maxHp ?? cd?.hp ?? 0;   // engine-direkt-ok: nur Initialisierung des ungesetzten currentHp auf das Maximum (kein Wertwechsel) für die Schadensrechnung
          }
          const linkedHp = linked.inst.counters.currentHp ?? 1;
          // If the hit kills Siren AND was from an opponent, escalate the
          // mirror to a lethal amount so the linked creature dies too.
          const mirrorAmount = (willDie && isEnemy) ? Math.max(amount, linkedHp) : amount;
          entries.push({
            inst: linked.inst,
            amount: mirrorAmount,
            type: e.type || 'other',
            source: selfInst,
            sourceOwner: selfInst.owner,
            canBeNegated: false, // true damage, bypasses gate / immunity / buffs
          });
        } else if (linked.type === 'hero') {
          await ctx.dealTrueDamage(linked.hero, amount, e.type || 'other');
          if (willDie && isEnemy && linked.hero.hp > 0) {
            await ctx.dealTrueDamage(linked.hero, linked.hero.hp, 'creature');
          }
        }

        // ★ W16b (A02-deepsea-27): der Tod-Teil ist im Schadenspfad erledigt (Spiegeltreffer auf Gegner-Kill) — `onCreatureDeath`
        // darf ihn nicht ein zweites Mal auslösen.
        if (willDie && isEnemy) selfInst.counters._sirenKillDone = true;

        // If Siren is about to die, the linked target's "Linked" badge
        // becomes stale — clear it now since onCardLeaveZone won't fire
        // on an untracked Siren.
        if (willDie) {
          _clearLinkFlags(engine, linked);
        }

        engine.log('siren_link_mirror', {
          siren: selfInst.name, target: linked.type === 'hero' ? linked.hero.name : linked.inst.name,
          amount, willDie, isEnemy,
        });
      }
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

    // Fires only for non-damage destruction paths (Poltergeister, Silver
    // Bell, etc.) — in the damage path Siren is untracked before
    // onCardLeaveZone runs, so we clean up there instead (above). This
    // covers the destroy-without-damage case so the linked target's
    // badge doesn't linger after Siren vanishes.
    onCardLeaveZone: async (ctx) => {
      if (ctx.fromZone !== 'support') return;
      const selfInst = ctx.card;
      if (selfInst.id !== ctx.leavingCard?.id && selfInst.id !== ctx.card?.id) return;
      const linked = _resolveLinkedTarget(ctx._engine, selfInst);
      if (linked) _clearLinkFlags(ctx._engine, linked);
    },
  },
};
