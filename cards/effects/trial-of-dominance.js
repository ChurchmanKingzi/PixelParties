// ═══════════════════════════════════════════
//  CARD EFFECT: "Trial of Dominance"
//  Spell (Destruction Magic Lv1, Normal, Trials)
//
//  • You cannot play other Attacks or Spells the
//    turn you play this card.
//  • Defeat all Creatures your opponent controls
//    and delete them.
//  • You can only play 1 "Trial of Dominance" per
//    game.
//
//  Implementation notes (mirrors the Trials
//  sibling `trial-of-coolness.js`):
//   • `oncePerGame` + a key UNIQUE to this card —
//     "1 Trial of Dominance per game" is per card
//     name, not shared across the archetype.
//   • The Attack/Spell lock is symmetric, exactly
//     like Trial of Coolness: `spellPlayCondition`
//     refuses the play if an Attack/Spell already
//     ran this turn, and on resolve we stamp
//     `ps._attackSpellLockedTurn = gs.turn` so the
//     engine's `validateActionPlay` blocks any
//     further Attack/Spell this turn. The lock is
//     stamped even when the wipe hits nothing —
//     you still spent the Trial.
//   • "Defeat … and delete": route each opponent
//     Creature through `actionDestroyCard` (fires
//     ON_CREATURE_DEATH, honours Cardinal / Gate /
//     Monia / Cosmic / first-turn / immovable
//     protections — same as every other removal),
//     with `inst._redirectToDeleted = true` so the
//     engine's standard discard→deleted reroute
//     (see actionMoveCard) sends the bodies to the
//     Deleted pile instead of the discard pile.
//   • Not `requiresTarget`: this is an untargeted
//     full-board wipe (no pick), so Blinded does
//     not gate it — matching MOE Bomb / Flame
//     Avalanche.
//
//  ANIMATION: blood-red hearts bloom around every
//  affected Creature, then the engine's diff-based
//  pile-flight animates each body from its slot to
//  the Deleted pile.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
// v481: Schluessel und Rundenriegel kommen aus dem gemeinsamen Modul.
// `The Final Trial` liest dieselbe Liste — zwei Kopien waeren eine
// Driftfalle. Verhalten unveraendert, nur die Quelle der Wahrheit.
const { TRIAL_KEYS, trialTurnIsClean, stampTrialLock } = require('./_trials-shared');

const CARD_NAME = 'Trial of Dominance';
const ONCE_PER_GAME_KEY = TRIAL_KEYS[CARD_NAME];
const HEART_MS = 950;

/** Live, non-face-down Creatures the opponent controls. */
function collectOpponentCreatures(engine, oppIdx) {
  const cardDB = engine._getCardDB();
  const out = [];
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    if ((inst.controller ?? inst.owner) !== oppIdx) continue;
    if (inst.faceDown) continue; // face-down surprises aren't "Creatures in play"
    const cd = engine.getEffectiveCardData?.(inst) || cardDB[inst.name];
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    out.push(inst);
  }
  return out;
}

module.exports = {
  // ★ Welle 12 (B-06, Al: „Eine Karte, deren Effekt komplett nutzlos wäre, ist nicht spielbar."): trifft NUR den Gegner — gegen den durch die
  // Erste-Runden-Immunität geschützten Spieler unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; `engine.ersterZugGeschuetzt`).
  blockedByFirstTurnProtection: true,
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'blood_hearts' }, impactMs: 260 },

  oncePerGame: true,
  oncePerGameKey: ONCE_PER_GAME_KEY,
  // Auch eine negierte/fizzelnde Prüfung ist abgelegt (Spielgestalter 22.12.2026): der Riegel „keine weiteren Attacks/Spells" gilt, und sie zählt für The Final Trial.
  onFizzledPlay: ({ gs, pi }) => { stampTrialLock(gs, pi); },

  // Symmetric Attack/Spell lock (mirrors Trial of Coolness): the turn
  // must be Trial-or-nothing — refuse if an Attack/Spell already ran.
  spellPlayCondition(gs, pi, engine) {
    return trialTurnIsClean(gs, pi, CARD_NAME, engine);
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }
      const oppIdx = engine.opponentOf(pi);

      // Lock out further Attacks/Spells this turn — stamped regardless
      // of whether the wipe hits anything (the Trial was still played).
      stampTrialLock(gs, pi);

      let creatures = collectOpponentCreatures(engine, oppIdx);

      // W5b-B5 (Al, Welle 5; wie die übrigen Destruction-Flächenzauber unter Ida): Idas Held
      // „can never hit more than 1 target with a Destruction Spell" – aus dem Flächenschlag wird
      // ein Einzelschlag auf EINE gewählte gegnerische Kreatur (Pflichtwahl wie bei Cataclysm/Armageddon).
      const idaEinzel = !!ctx._engine.heroFlagsLive(ctx.cardHeroOwner ?? pi, ctx.cardHeroIdx)?.forcesSingleTarget;
      if (idaEinzel && creatures.length > 1) {
        const ids = await engine.promptEffectTarget(pi, creatures.map(i => engine.kreaturZiel(i)), {
          title: CARD_NAME,
          description: 'Choose 1 Creature your opponent controls: defeat it and delete it.',
          confirmLabel: '💀 Defeat!', confirmClass: 'btn-danger',
          cancellable: false, maxTotal: 1, minRequired: 1,   // pflichtwahl: Idas Einzelziel-Wahl ist Pflicht (wie Cataclysm/Armageddon)
        });
        const gewaehlt = creatures.find(i => engine.kreaturZiel(i).id === (ids && ids[0]));
        creatures = [gewaehlt || creatures[0]];
      }

      if (creatures.length === 0) {
        engine.log('trial_of_dominance', {
          player: ps.username, defeated: 0, note: 'no_opponent_creatures',
        });
        engine.sync();
        return;
      }

      // Reaktionsfenster „a Spell that would affect targets you control" (MOE Shield …) — kein Schaden, die getroffenen Creatures stehen fest. Idas Einzelwahl hat es schon geöffnet.
      if (!(idaEinzel && creatures.length === 1)) {
        const fenster = await engine.preDamageMultiTargetWindow(ctx.card, creatures.map(i => ({
          type: 'creature', owner: engine.physicalSide(i), heroIdx: i.heroIdx, slotIdx: i.zoneSlot, cardName: i.name,
        })), { dealsDamage: false, damageType: 'destruction_spell' });
        if (fenster?.effectNegated) return;   // der Riegel der Prüfung bleibt (sie ist abgelegt)
        creatures = creatures.filter(i => i.zone === 'support');
        if (creatures.length === 0) { engine.sync(); return; }
      }

      // ── Blood-red hearts bloom on every affected Creature ──
      for (const inst of creatures) {
        engine._broadcastEvent('play_zone_animation', {
          type: 'blood_hearts',
          owner: inst.owner,
          heroIdx: inst.heroIdx,
          zoneSlot: inst.zoneSlot,
        });
      }
      await engine._delay(HEART_MS);

      // ── Defeat + delete each ──
      // Snapshot already taken (`creatures`); actionDestroyCard mutates
      // cardInstances / zones as it goes. Sequential awaits naturally
      // stagger the per-body deleted-pile flights.
      const source = { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx, controller: pi, heroOwner: ctx.cardHeroOwner ?? pi };   // Als Befund 29.9.: Brettseite des Angreifers
      let defeated = 0;
      // ★ v1057 („Enhanced Guard Dog"): Zerstoerungs-Klammer.
      engine.beginDestroyScope(creatures.length, creatures);   // W78: die Opfer sind todgeweiht (Infallible Oracle Pythia darf keines opfern)
      try {
        // Ein Schlag: Brett-Schutz nach dem Stand davor, alle Niederlagen zusammen gemeldet.
        await engine.mitSchutzVorab(creatures, source, () => engine._mitNiederlagenSammler(async () => {
        for (const inst of creatures) {
          // Still a live support Creature? (an earlier death-trigger in
          // this same loop could have removed it.)
          if (!inst || inst.zone !== 'support' || !engine.cardInstances.includes(inst)) continue;
          inst._redirectToDeleted = true; // discard→deleted reroute
          await engine.actionDestroyCard(source, inst);
          defeated++;
        }
        }));
      } finally { engine.endDestroyScope(); }

      engine.log('trial_of_dominance', { player: ps.username, defeated });
      engine.sync();
    },
  },
};
