// ═══════════════════════════════════════════
//  CARD EFFECT: "Deepsea Monstrosity"
//  Creature (Summoning Magic Lv2) — 50 HP
//
//  Signature Deepsea bounce-placement.
//  On-summon (optional): pick one of your
//  OTHER Deepsea Creatures in play (never a
//  "Deepsea Monstrosity"). Return it
//  to hand, then activate its on-summon effect
//  as if it was this Creature's own.
//
//  Copy-activation: we load the copied card's
//  script and invoke its hooks.onPlay with a
//  ctx whose cardName is the COPIED card's
//  name (per user A8 — "use the copied
//  Creature's name"). ctx.card is still the
//  Monstrosity instance so the effect's
//  animations and positional references point
//  at Monstrosity's slot.
//
//  Note: Monstrosity's own onPlay must NOT
//  recurse — if the copied on-summon tries to
//  do another bounce for "Deepsea Monstrosity"
//  it won't find one (we just placed it, and
//  the bounceable check excludes turn-placed
//  creatures). 1 per turn.
// ═══════════════════════════════════════════

const { baseCardName } = require('./_hooks');
const { anyName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const {
  inherentActionIfBounceable,
  canBypassLevelReqIfBounceable,
  canBypassFreeZoneIfBounceable,
  canPlaceOnOccupiedSlotIfBounceable,
  getBouncePlacementTargetsList,
  tryBouncePlace,
  canSummonPerTurnLimit,
  markSummonedPerTurnLimit,
  isDeepseaCreature,
  returnSupportCreatureToHand,
  promptOptionalOnSummon,
} = require('./_deepsea-shared');
const { loadCardEffect } = require('./_loader');
const sirenSkript = require('./deepsea-siren');

// ★ W16b (A02-deepsea-25): kopiert die Monstrosity den Einsatz-Effekt der Siren („choose any target. Any damage this Creature takes is also
// applied to that target … defeat the chosen target"), gilt die Verknüpfung für DIESE Kreatur. Die Link-Marken liegen an der Instanz;
// die Wirkung (Schaden weitergeben, Tod weitergeben) sind die Hooks der Siren — hier nur durchgereicht, wenn die Marken da sind.
function _sirenDurchreichen(name) {
  return (ctx) => (ctx.card?.counters?._sirenLinkType ? sirenSkript.hooks[name](ctx) : undefined);
}

const CARD_NAME = 'Deepsea Monstrosity';

module.exports = {
  inherentAction: inherentActionIfBounceable,
  canBypassLevelReq: canBypassLevelReqIfBounceable,
  canBypassFreeZoneRequirement: canBypassFreeZoneIfBounceable,
  canPlaceOnOccupiedSlot: canPlaceOnOccupiedSlotIfBounceable,
  getBouncePlacementTargets: getBouncePlacementTargetsList,
  beforeSummon: tryBouncePlace,
  canSummon: (ctx) => canSummonPerTurnLimit(ctx, CARD_NAME),
  playLimitKey: `deepsea-summon:${CARD_NAME}`,   // „You can only summon 1 … per turn": jeder Eintritt zählt, auch negiert

  hooks: {
    beforeCreatureDamageBatch: _sirenDurchreichen('beforeCreatureDamageBatch'),
    onCreatureDeath: _sirenDurchreichen('onCreatureDeath'),
    onCardLeaveZone: _sirenDurchreichen('onCardLeaveZone'),
    onPlay: async (ctx) => {
      markSummonedPerTurnLimit(ctx, CARD_NAME);
      // Don't recurse — if this is being fired via Blood Moon retrigger or
      // itself a copied effect, skip.
      if (ctx._monstrosityCopy) return;

      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;
      const selfInst = ctx.card;

      // Enumerate OTHER Deepsea creatures we control (excluding this one).
      const candidates = [];
      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'support') continue;
        if ((inst.controller ?? inst.owner) !== pi) continue;
        if (inst.id === selfInst.id) continue;
        if (!anyName(inst, (n) => isDeepseaCreature(n, engine, inst))) continue;
        if (anyName(inst, (n) => baseCardName(n) === CARD_NAME)) continue;   // „except "Deepsea Monstrosity"" (Spielgestalter 22.12.2026)
        if (engine._boardGuardsCreatureOwn(inst, pi, { owner: pi, name: CARD_NAME })) continue;   // Blackport Soldier #55: von eigenen Karten unberührt
        candidates.push(inst);
      }
      if (candidates.length === 0 || engine.handZugangGesperrt(pi)) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      if (!(await promptOptionalOnSummon(ctx, CARD_NAME,
        'Bounce one of your other Deepsea Creatures and copy its on-summon effect?'
      ))) return;

      // Zone-pick across all candidates.
      const zones = candidates.map(inst => {
        // Styx 28.9.: seitenfremd beschworene Kreaturen stehen auf der Gegenseite.
        const seite = engine.physicalSide(inst);
        const hero = gs.players[seite]?.heroes?.[inst.heroIdx];
        return {
          owner: seite, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
          label: `${hero?.name || 'Hero'} — ${inst.name} (Slot ${inst.zoneSlot + 1})`,
        };
      });
      const picked = await ctx.promptZonePick(zones, {
        title: CARD_NAME,
        description: 'Pick a Deepsea Creature to bounce (its on-summon will copy onto this one).',
        cancellable: true,
        // Es wird eine KARTE gewaehlt, nicht ein Platz: ein Klick auf den Helden
        // darf nicht stillschweigend dessen linkeste waehlen (s. promptZonePick).
        heroShortcut: false,
      });
      if (!picked) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      // Held/Slot gibt es auf BEIDEN Brettern — die Brettseite (`picked.owner`) gehört zur Wahl.
      const chosenInst = candidates.find(i => i.heroIdx === picked.heroIdx && i.zoneSlot === picked.slotIdx
        && (picked.owner ?? engine.physicalSide(i)) === engine.physicalSide(i));
      if (!chosenInst) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm
      const copiedName = chosenInst.name;

      // Step 1: bounce the chosen creature back to hand.
      const zurueck = await returnSupportCreatureToHand(engine, chosenInst, CARD_NAME, { sourceOwner: pi });
      if (!zurueck?.returned) return engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // „add … to your hand to activate": nicht zurückgenommen, nichts kopiert

      // Step 2: invoke the copied creature's on-summon effect with
      // Monstrosity's instance as the firing card, BUT the copied name
      // as the cardName (per design A8).
      //
      // On-summon effects can live in two places:
      //   (a) `hooks.onPlay`  — the usual slot.
      //   (b) `beforeSummon`  — module-level; some cards (e.g. Dark
      //       Deepsea God) put their tribute / conditional logic here
      //       so Blood Moon retriggers don't double-fire it.
      // Monstrosity fires BOTH, with `_monstrosityCopy: true` on the
      // ctx so scripts that care (DDG skips its own placement, the
      // shared `tryBouncePlace` no-ops) can branch. Cards whose effect
      // is purely in `onPlay` see no change from this addition.
      const copiedScript = loadCardEffect(copiedName);
      const hasOnPlay = !!copiedScript?.hooks?.onPlay;
      const hasBeforeSummon = typeof copiedScript?.beforeSummon === 'function';
      if (!hasOnPlay && !hasBeforeSummon) {
        engine.log('monstrosity_copy_noeffect', { copied: copiedName });
        return;
      }

      // Temporarily re-label the instance so the copied effect's hooks
      // (which often read ctx.cardName / inst.name) see the copied name.
      // CardInstance caches its script in `this.script` — we MUST null
      // it before and after the rename, otherwise getHook() returns the
      // Monstrosity hooks even after the name swap and the copied
      // creature's on-summon never fires.
      const origName = selfInst.name;
      const origScript = selfInst.script;
      selfInst.name = copiedName;
      selfInst.script = null;
      try {
        // (b) beforeSummon copy — invoked directly since it isn't
        // dispatched via runHooks. `_createContext` spreads the hookCtx
        // we pass as the second arg, so `_monstrosityCopy` survives
        // onto ctx.
        if (hasBeforeSummon) {
          const beforeCtx = engine._createContext(selfInst, {
            event: 'beforeSummonCopy',
            _monstrosityCopy: true,
            _skipReactionCheck: true,
          });
          try {
            await copiedScript.beforeSummon(beforeCtx);
          } catch (err) {
            engine.log('monstrosity_copy_beforesummon_error', { copied: copiedName, err: err.message });
          }
        }
        // (a) onPlay copy via runHooks — the instance is already
        // renamed, so the iterator loads the copied creature's script.
        if (hasOnPlay) {
          const fakeHookCtx = {
            _onlyCard: selfInst, playedCard: selfInst,
            cardName: copiedName,
            zone: 'support',
            heroIdx: selfInst.heroIdx, zoneSlot: selfInst.zoneSlot,
            _skipReactionCheck: true,
            _monstrosityCopy: true,
          };
          await engine.runHooks('onPlay', fakeHookCtx);
        }
      } catch (err) {
        engine.log('monstrosity_copy_error', { copied: copiedName, err: err.message });
      } finally {
        selfInst.name = origName;
        selfInst.script = origScript;
      }

      engine.log('monstrosity_copied', {
        player: ps.username, copied: copiedName,
      });
      engine.sync();
    },
  },
};
