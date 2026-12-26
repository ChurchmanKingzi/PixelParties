// ═══════════════════════════════════════════
//  CARD EFFECT: "Cute Spider"
//  Creature (Summoning Magic Lv1, Normal) — 50 HP
//
//  "Once per turn, when you discard a Surprise one of your Heroes can
//   use through an effect, you may immediately activate and resolve
//   that Surprise as if any target of your choice met its activation
//   condition. Delete the Surprise afterwards."
//
//  Mechanics
//  ─────────
//   • Listens on `onDiscard` for Surprise cards discarded from the
//     controller's hand.
//   • Soft once-per-turn (per Cute Spider instance) — gated via the
//     `cute_spider_used:<inst.id>` HOPT key.
//   • Eligibility: at least one of the controller's Heroes must be
//     able to legally cast the Surprise (school + level + Wisdom
//     coverage, living, not Frozen / Stunned / Webbed).
//   • Prompts the controller to confirm activation. On confirm,
//     delegates to `engine._activateSurprise(..., { fromDiscard: true })`
//     — the same canonical activation pipeline Baby Spider and
//     Telekinesis use. The engine handles `onSurpriseActivated`,
//     the synthetic-target activation, Wisdom cost, and the final
//     discard→deleted disposition. No card-side duplication. Crimson Web
//     bleibt am gewählten Hero hängen und wird erst gelöscht, wenn sie ihn
//     verlässt (Entscheidung 261, Spielgestalter 26.12.2026).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Cute Spider';

/**
 * First living Hero on `pi`'s side that legitimately meets the
 * Surprise's school / level / Wisdom-affordability requirement.
 * Returns null if none qualify. The Cute Spider trigger uses this
 * Hero as the activator for the engine's
 * `_activateSurprise(..., { fromDiscard: true })` call.
 *
 * Free Support Zone is NOT required even for Creature surprises —
 * the Surprise gets deleted (not placed) in this flow, so the
 * standard `_canHeroActivateSurprise` Creature-slot gate would be
 * a false negative here.
 */
function moeglicheHelden(engine, pi, cardData) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  // Als Vorgabe 29.9.: „one of your Heroes" = Helden, die `pi` gerade
  // kontrolliert (auch geliehene), eigene Spalte zuerst. Rueckgabe
  // `[{ seite, heroIdx }]` — alle, die sie benutzen koennen.
  const kandidaten = [], out = [];
  for (const seite of [pi, engine.opponentOf(pi)]) {
    for (let hi = 0; hi < (engine.gs.players[seite]?.heroes || []).length; hi++) {
      if (engine.surpriseKontrolleur(seite, hi) === pi) kandidaten.push({ seite, hi });
    }
  }
  for (const { seite, hi } of kandidaten) {
    const hero = engine.gs.players[seite].heroes[hi];
    if (!hero?.name || hero.hp <= 0) continue;
    if (hero.statuses?.frozen || hero.statuses?.stunned || hero.statuses?.webbed) continue;
    if (!engine.heroMeetsLevelReq(seite, hi, cardData)) continue;
    // Wisdom affordability gate: if `heroMeetsLevelReq` only passed
    // by leaning on Wisdom paying down a level gap, the player must
    // actually be able to pay it. Surprise card is already in
    // discard (not hand), so the full current hand counts toward
    // the available pool — same convention `_canHeroActivateSurprise`
    // uses for non-`spellInHand` activations.
    if (cardData.cardType === 'Spell') {
      const wisdomCost = engine.getWisdomDiscardCost(seite, hi, cardData);
      if (wisdomCost > 0 && (ps.hand || []).length < wisdomCost) continue;
    }
    out.push({ seite, heroIdx: hi });
  }
  return out;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'gold_sparkle' }, impactMs: 260,
  },

  activeIn: ['support'],

  hooks: {
    onDiscard: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;

      const spiderInst = ctx.card;
      if (!spiderInst || spiderInst.zone !== 'support') return;
      const owner = spiderInst.controller ?? spiderInst.owner;

      // Discard must be the Spider's controller's. ctx.playerIdx is the
      // discarding player (set by the engine's discard fires).
      if (ctx.playerIdx !== owner) return;

      const discardedCardName = ctx.discardedCardName || ctx.cardName;
      if (!discardedCardName) return;
      const cardDB = engine._getCardDB();
      const discardedData = cardDB[discardedCardName];
      if (!discardedData) return;
      if ((discardedData.subtype || '').toLowerCase() !== 'surprise') return;
      // "Discarded ... through an effect" — onDiscard fires for any
      // discard. The engine's `_fromHand` flag distinguishes hand
      // discards (which is the natural reading of "discard a Surprise"
      // — Surprises in hand). On-board face-down Surprises going to
      // discard go through different code paths.
      if (!ctx._fromHand) return;
      // W24d (N4-03): der Regel-Abwurf des Handlimits ist kein Karteneffekt („through an effect", Ruling Q93).
      if (ctx._handLimitRegel) return;

      // ★ W75b (Al: „Die Karte soll für diese Effekte dann kein legales Ziel sein, statt dass die Effekte sie zwar wählen können, dann aber fizzeln"): eine in diesem Zug
      // gesperrte Surprise (Aquatic Spear, `surpriseHartOPT`) löst Cute Spider nicht aus — keine Frage, kein verbrauchtes Once-per-turn der Spinne.
      if (!engine.surpriseAktivierbarJetzt(owner, discardedCardName)) return;
      // „NUR Surprises, die auch einen Effekt hätten" (Entscheidung 236, Spielgestalter 26.12.2026). Dasselbe Tor wie Telekinesis, Sabrina und Baby Spider: Surprises, die unter einem frei
      // gewählten Auslöser nichts bewirken (`canTelekinesisActivate: false` bzw. Funktion: Flooding, Reflection, Magic Mirror …); `ausAblage` = die Karte wird danach gelöscht, eine
      // Creature-Surprise kommt also nie aufs Feld (Water Golem, Mut-Ant Royal Guard).
      {
        const sc = loadCardEffect(discardedCardName);
        // Spider Silk Bridge (bleibt sonst offen liegen) darf: ihr „Draw 2 cards" löst ohne Auslöser auf, danach wird sie gelöscht.
        if (sc?.canTelekinesisActivate === false || typeof sc?.onSurpriseActivate !== 'function') return;
        if (typeof sc?.canTelekinesisActivate === 'function' && !sc.canTelekinesisActivate(engine, owner, null, { ausAblage: true })) return;
      }

      // Eine zweite Cute Spider hat diese Karte schon aktiviert (danach gelöscht): nichts mehr da.
      if (ctx.discardedInstId != null ? !engine.cardInstances.some(c => c.id === ctx.discardedInstId && c.zone === 'discard') : !(gs.players[owner]?.discardPile || []).includes(discardedCardName)) return;

      // Soft HOPT per Cute Spider instance.
      if (!gs.hoptUsed) gs.hoptUsed = {};
      const hoptKey = `cute_spider_used:${spiderInst.id}`;
      if (gs.hoptUsed[hoptKey] === gs.turn) return;

      // Eligibility: at least one Hero who can legally cast this
      // Surprise. The engine's force-activation path still pays Wisdom
      // if there's a school / level gap on that Hero, matching the
      // semantics of a normal Surprise activation.
      const helden = moeglicheHelden(engine, owner, discardedData);
      if (helden.length === 0) return;

      // Confirm — soft once per turn, players may want to save the
      // trigger for a different Surprise.
      const confirmed = await engine.promptGeneric(owner, {
        type: 'confirm',
        title: CARD_NAME,
        message: `Activate the discarded ${discardedCardName} for free? It will be deleted afterwards.`,
        showCard: discardedCardName,
        confirmLabel: '🕷️ Activate!',
        cancelLabel: 'No',
        cancellable: true,
      });
      if (!confirmed) return;

      // Mark HOPT before resolving so a nested discard from the
      // activation can't re-fire Cute Spider on the same trigger.
      gs.hoptUsed[hoptKey] = gs.turn;

      const surpriseScript = loadCardEffect(discardedCardName);
      if (!surpriseScript?.onSurpriseActivate) return;

      // Mehrere mögliche Anwender: der Spieler wählt (z. B. Mountain Tear River mit Destruction Magic 3).
      let wirker = helden[0];
      if (helden.length > 1) {
        const wahl = helden.map(h => ({ id: `hero-${h.seite}-${h.heroIdx}`, type: 'hero', owner: h.seite, heroIdx: h.heroIdx, cardName: gs.players[h.seite].heroes[h.heroIdx].name, h }));
        // pflichtwahl: die Aktivierung ist schon bestätigt
        const ids = await engine.promptEffectTarget(owner, wahl, {
          title: CARD_NAME, description: `Choose the Hero that activates ${discardedCardName}.`,
          confirmLabel: '🕷️ Activate!', cancellable: false, maxTotal: 1, previewCardName: discardedCardName, anwenderWahl: true,
        });
        wirker = wahl.find(w => w.id === ids?.[0])?.h || wirker;
      }
      const activatingHeroIdx = wirker.heroIdx;

      // Spider-themed flourish on the Cute Spider itself so the player
      // sees WHICH Spider triggered this activation. The engine's
      // `_activateSurprise` then emits its standard card_reveal to opp
      // and runs the activation pipeline.
      engine._broadcastEvent('play_zone_animation', {
        type: 'gold_sparkle',
        owner, heroIdx: spiderInst.heroIdx, zoneSlot: spiderInst.zoneSlot,
      });
      await engine._delay(200);

      // Delegate to the canonical activation pipeline. `fromDiscard`
      // tells the engine to (a) skip the surprise-zone flip / splice,
      // (b) skip Creature-placement and stays-face-up dispositions,
      // and (c) route the card from discard → deleted at the end —
      // exactly the "delete the Surprise afterwards" clause.
      // `telekinesis: true` opts the activated Surprise into its
      // "any target you choose" branch (Booby Trap / Magic Mirror /
      // Frost Rune / Spider Avalanche all read the flag).
      const sourceInfo = {
        telekinesis: true,
        forcedByCard: CARD_NAME,
        activatorIdx: engine.opponentOf(owner),
      };

      // Cute Spider counts as the Surprise's SOURCE — any retaliation
      // (Booby Trap, Fireshield, Spiky Armor, …) must target the
      // Spider, not the host Hero we picked just to satisfy the
      // school / level requirement. Set the engine's creature-caster
      // annotation (same channel Baby Spider uses) so source-rewriting
      // throughout damage / reaction pipelines points at the Spider's
      // live inst. The Spider stays alive after triggering, so
      // retaliations have a real target to hit (unlike Baby Spider,
      // whose dead snapshot lets them bail out).
      const spiderSnapshot = {
        id: spiderInst.id,
        name: CARD_NAME,
        owner, controller: owner,
        heroIdx: spiderInst.heroIdx,
        zoneSlot: spiderInst.zoneSlot,
      };
      const prevCasterCreature = gs._spellCasterCreature;
      gs._spellCasterCreature = spiderSnapshot;
      try {
        await engine._activateSurprise(
          wirker.seite, activatingHeroIdx, discardedCardName,
          sourceInfo, surpriseScript,
          {
            fromDiscard: true,
            steuerer: owner,   // Als Vorgabe 29.9.: Ablage/Hand des Ausloesers
            // Precise inst handoff so duplicate-named copies already in
            // discard don't get confused with the one Cute Spider is
            // reacting to. The onDiscard ctx carries the just-discarded
            // inst's id verbatim.
            fromDiscardInstId: ctx.discardedInstId ?? null,
          },
        );
      } finally {
        if (prevCasterCreature === undefined) delete gs._spellCasterCreature;
        else gs._spellCasterCreature = prevCasterCreature;
      }

      engine.log('cute_spider_force_activate', {
        player: gs.players[owner]?.username,
        surprise: discardedCardName,
      });
      engine.sync();
    },
  },
};
