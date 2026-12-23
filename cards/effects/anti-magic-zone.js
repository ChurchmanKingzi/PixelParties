// ═══════════════════════════════════════════
//  CARD EFFECT: "Anti Magic Zone"
//  Spell (Decay Magic Lv2, Normal)
//
//  Applies the `magic_silenced` negative status
//  to EVERY target on the board (Heroes and
//  Creatures, both sides) until the end of the
//  opponent's next turn. The status:
//   • blocks Spell casting on Heroes (Attacks,
//     Abilities, Hero effects, Artifacts all
//     still work);
//   • fully negates Creature effects (same as
//     `negated` / `nulled`);
//   • is cleansable per-target via standard
//     status healing (Juice, Beer, Cure, etc.).
//
//  Creatures summoned during the window
//  auto-receive the status — this script's
//  discard-zone `onCardEnterZone` listener
//  watches for support-zone Creature arrivals
//  and applies the status with the original
//  cast's expiry.
//
//  Duration wiring:
//   • expiresAtTurn = gs.turn + 2  (caster's
//     turn N → opp's turn N+1 → caster's turn
//     N+2: cleanup fires at the start of
//     caster's NEXT turn, i.e. AT the end of
//     opp's next turn).
//   • expiresForPlayer = caster's index (pi).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Anti Magic Zone';
const STATUS_NAME = 'magic_silenced';
// Anti Magic protection check is centralised in the engine. The
// engine's `addHeroStatus` already honours `magic_immune` against any
// resolving Spell (its own gate consults `_currentResolvingSpellName`,
// which is pushed for us at the Spell-resolution entry point), so
// individual per-target applies don't need a manual check.
//
// We DO still call `_isHeroSpellProtected` locally — but only as an
// UP-FRONT animation filter so the big board-wide `dark_swarm` burst
// at the top of onPlay skips Anti-Magic-protected Heroes (visually
// telegraphing that the Spell can't touch them). The engine's
// status-apply gate is what makes the rule actually enforced, even
// for Heroes that wouldn't have been skipped here.

/** Returns true iff the AMZ window with given expiry is still active. */
function windowActive(gs, expiresAtTurn, expiresForPlayer) {
  if (typeof expiresAtTurn !== 'number') return false;
  const t = gs?.turn ?? 0;
  if (t < expiresAtTurn) return true;
  if (t > expiresAtTurn) return false;
  // t === expiresAtTurn — active until the cleanup fires at the
  // start of `expiresForPlayer`'s turn.
  return (gs.activePlayer ?? -1) !== expiresForPlayer;
}

/** Apply the status to one Hero with the given expiry. Idempotent —
 *  later calls with the same target overwrite (refreshes expiry). */
async function applyToHero(engine, ownerIdx, heroIdx, expiresAtTurn, expiresForPlayer, sourceOwner) {
  const hero = engine.gs.players[ownerIdx]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return;
  await engine.addHeroStatus(ownerIdx, heroIdx, STATUS_NAME, {
    expiresAtTurn,
    expiresForPlayer,
    appliedBy: sourceOwner,
    source: CARD_NAME,
    animationType: 'dark_swarm',
  });
}

/** Apply the status to one face-up Creature with the given expiry.
 *  Routes through `actionNegateCreature` so the engine handles:
 *    • Cardinal Beast / `_cardinalImmune` immunity (Beasts stay unsilenced),
 *    • `selfInflicted: true` to skip Defending the Gate (the silence is
 *      not a removal — Anti Magic Zone is a global effect, not opp
 *      board interference),
 *    • the canonical buffs[<buffKey>].clearCountersOnExpire pattern
 *      so the standard status-expiry sweep clears the silence at
 *      `expiresAtTurn` / `expiresForPlayer`. */
async function applyToCreature(engine, inst, expiresAtTurn, expiresForPlayer, quelleOwner) {
  if (!inst || inst.zone !== 'support' || inst.faceDown) return;
  await engine.actionNegateCreature(inst, CARD_NAME, {
    statusKey: STATUS_NAME,
    // `magic_silenced` is cleansable by default (STATUS_EFFECTS), so
    // the per-instance Cleansable flag isn't strictly required — but
    // setting it is harmless and matches the convention used by
    // future "negated-but-cleansable" cards.
    cleansable: true,
    selfInflicted: true,
    fensterTrotzdem: true,   // W71b: globaler Effekt auf bestehende Kreaturen — Monia & Co. dürfen negieren
    sourceOwner: quelleOwner,
    gwSourceOwner: quelleOwner,   // W17b: Golden Wings – nur der Gegner des Wirkers ist ausgenommen
    expiresAtTurn,
    expiresForPlayer,
    buffKey: '_anti_magic_zone_silenced',
  });
}

module.exports = {
  // ★★ v1186 (Als Regel 18.9.): AoE OHNE SCHADEN. Die
  // Autoerkennung des Loaders haengt an der Schadensklammer —
  // diese Karte teilt keinen Schaden aus (negiert die Effekte ALLER Kreaturen, sperrt alle Spells), waere
  // also fuer Engine und CPU-Pilot keine AoE-Karte gewesen.
  // Deshalb von Hand deklariert (Waechter `check-aoe-text`).
  hitsMultipleTargets: true,

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'dark_swarm' }, impactMs: 260,
  },

  activeIn: ['hand', 'discard'],

  hooks: {
    onPlay: async (ctx) => {
      // Only on the actual cast — the discard-zone listener uses
      // onCardEnterZone, not onPlay.
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;

      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;

      // "Until end of opp's next turn" = expiresAtTurn = current turn
      // + 2, expiresForPlayer = caster. Cleanup fires at the start of
      // caster's NEXT turn (turn N+2), which IS the end of opp's
      // next turn (N+1).
      const expiresAtTurn = (gs.turn || 0) + (gs.activePlayer === pi ? 2 : 3);   // im Zug des Gegners gewirkt (Magic Mirror): „your opponent's NEXT turn" ist erst der übernächste Zug
      const expiresForPlayer = pi;

      // ★ W15a (Al, R01-10 + Q156: „Jeder Treffer zählt, auch reines Status-Zufügen"): Fläche ohne Schaden öffnet wie ein Flächenschlag die „hit by"-Surprises
      // und die Hand-Reaktionen (Divine Gift of Rain, Barrier of Faith, Anti Magic Shield …) über ALLE Ziele des Bretts, bevor etwas wirkt.
      {
        const ziele = [];
        for (let p = 0; p < engine.playerCount(); p++) {
          (gs.players[p]?.heroes || []).forEach((h, hi) => { if (h?.name && h.hp > 0) ziele.push({ type: 'hero', owner: p, heroIdx: hi }); });
        }
        for (const inst of engine.cardInstances) {
          if (inst.zone !== 'support' || inst.faceDown) continue;
          const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
          if (!cd || !hasCardType(cd, 'Creature')) continue;
          ziele.push({ type: 'creature', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name });
        }
        const sr = await engine.statusHitSurpriseWindow(ctx.card, ziele.filter(z => z.type === 'hero'), 'decay_spell', { ziele });
        if (sr?.effectNegated) return;
      }

      // Board-wide dark-magic swarm — hits every alive Hero AND
      // every face-up Creature on both sides simultaneously, so the
      // global silence reads as ONE big beat. Per-target swarm anims
      // are also fired by addHeroStatus / actionNegateCreature
      // (animationType: 'dark_swarm'), but those play during the
      // status-apply micro-steps; this up-front burst telegraphs
      // the spell's full board reach before any individual status
      // animation starts.
      for (let p = 0; p < engine.playerCount(); p++) {
        const ps = gs.players[p];
        for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
          const hero = ps.heroes[hi];
          if (!hero?.name || hero.hp <= 0) continue;
          // Anti-Magic-protected Heroes: skip the dark_swarm and play
          // the blue shield bubble instead (canonical "Anti Magic just
          // negated something" visual, shared with the per-target
          // engine gates in `addHeroStatus`, `_actionDealDamageImpl`,
          // etc.). Other immunities (Karian / Johanna /
          // negative_status_immune / shielded) DO get the swarm here
          // because the engine's `addHeroStatus` plays its own blocked
          // anim on the rejected apply path, so the up-front burst +
          // blocked replay together read as "spell tried but bounced".
          if (engine._isHeroSpellProtected(hero, CARD_NAME)) {
            engine._playAntiMagicBlockedAnim(hero);
            continue;
          }
          engine._broadcastEvent('play_zone_animation', {
            type: 'dark_swarm', owner: p, heroIdx: hi, zoneSlot: -1,
          });
        }
        for (const inst of engine.cardInstances) {
          if (inst.zone !== 'support') continue;
          if ((inst.controller ?? inst.owner) !== p) continue;
          if (inst.faceDown) continue;
          const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];   // wirksame Daten (Als Sweep 9.10.)
          if (!cd || !hasCardType(cd, 'Creature')) continue;
          engine._broadcastEvent('play_zone_animation', {
            type: 'dark_swarm', owner: inst.owner, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
          });
        }
      }
      await engine._delay(500);

      // Apply to every alive Hero, both sides. The engine's
      // `addHeroStatus` is responsible for honouring:
      //   • Karian's `magic_silence_immune` (per-status immuneKey),
      //   • Johanna's sibling-Hero negative-status protection,
      //   • `negative_status_immune` buff (Divine Gift of Coolness, …),
      //   • first-turn `shielded`, `submerged`, charmed.
      // Anti-Magic Spell-protection (`magic_immune` level >= 2) is the
      // ONE immunity the engine doesn't gate at status-apply time, so
      // we filter it locally before calling.
      for (let p = 0; p < engine.playerCount(); p++) {
        const ps = gs.players[p];
        for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
          const hero = ps.heroes[hi];
          if (engine._isHeroSpellProtected(hero, CARD_NAME)) continue;
          await applyToHero(engine, p, hi, expiresAtTurn, expiresForPlayer, pi);
        }
      }

      // Apply to every face-up support Creature, both sides.
      const allInsts = [...engine.cardInstances];
      // Queen of Kings [B]: der Negationsschutz gilt nach dem Stand vor dem Schlag.
      await engine.mitSchutzVorab(engine.cardInstances.filter(c => c.zone === 'support'), CARD_NAME, async () => {
      for (const inst of allInsts) {
        if (inst.zone !== 'support') continue;
        if (inst.faceDown) continue;
        const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];   // wirksame Daten (Als Sweep 9.10.)
        if (!cd || !hasCardType(cd, 'Creature')) continue;
        await applyToCreature(engine, inst, expiresAtTurn, expiresForPlayer, pi);
      }
      });

      // Stamp the cast's expiry on this card instance — the
      // discard-zone listener below reads it from each AMZ in
      // discard to decide whether the auto-apply window is still
      // open for newly-summoned Creatures. Multiple AMZ casts
      // coexist in discard; each applies independently with its
      // own expiry.
      ctx.card.counters = ctx.card.counters || {};
      ctx.card.counters._amzExpiresAtTurn   = expiresAtTurn;
      ctx.card.counters._amzExpiresForPlayer = expiresForPlayer;
      // W16g (S01-07): ohne diese Marke entsorgte der Spielweg die Instanz nach der Aufloesung (`_untrackCard`) und mit ihr den
      // Stempel — der Ablage-Haken unten (`onCardEnterZone`) fand nie eine Instanz und spaeter beschworene Kreaturen blieben
      // ungestillt. Muster Weapon Unleashing / Mission of the Light Brigade.
      gs._spellKeepInstance = true;
      // W18b (Al 19.10.: „Wiederbelebte (oder via Teleport Powder zurückkehrende) Heroes bekommen automatisch den Status"): das Fenster steht
      // im Spielstand; die Engine (`amzFensterAufHeldAnwenden`) belegt jeden Helden, der bis zum Ablauf neu ins Spiel kommt.
      if (!Array.isArray(gs._amzFenster)) gs._amzFenster = [];
      gs._amzFenster.push({ expiresAtTurn, expiresForPlayer, sourceOwner: pi });

      engine.log('anti_magic_zone_cast', {
        player: gs.players[pi]?.username,
        expiresAtTurn, expiresForPlayer,
      });
      engine.sync();
    },

    // While in discard, watch for new Creatures landing on the board
    // and auto-apply the status — but only while THIS instance's
    // window is still open. Multiple AMZ casts each get their own
    // listener; addHeroStatus / applyCreatureStatus are idempotent
    // so duplicate applications on the same target are harmless.
    onCardEnterZone: async (ctx) => {
      if (ctx.cardZone !== 'discard') return;
      const entering = ctx.enteringCard;
      if (!entering) return;
      if (ctx.toZone !== 'support') return;
      const engine = ctx._engine;
      const cd = engine.getEffectiveCardData(entering) || engine._getCardDB()[entering.name];   // wirksame Daten (Als Sweep 9.10.)
      if (!cd || !hasCardType(cd, 'Creature')) return;
      if (entering.faceDown) return; // Bakhm face-down placement — not yet active

      const expiresAtTurn = ctx.card.counters?._amzExpiresAtTurn;
      const expiresForPlayer = ctx.card.counters?._amzExpiresForPlayer;
      if (!windowActive(engine.gs, expiresAtTurn, expiresForPlayer)) return;

      await applyToCreature(engine, entering, expiresAtTurn, expiresForPlayer, ctx.cardOwner);
    },
  },
};
