// ═══════════════════════════════════════════
//  CARD EFFECT: "Detection"
//  Spell (Magic Arts Lv 1) — Normal.
//  Inherent additional Action.
//
//  Remove every Surprise the opponent controls
//  from the board and draw 2 cards for every
//  Surprise removed. "Surprise" = any card with
//  subtype "Surprise" the opponent owns and
//  controls, regardless of face state:
//    • face-DOWN cards in opp Surprise Zones
//      (pre-activation);
//    • face-UP cards in opp Surprise Zones
//      (Spider Silk Bridge after activation);
//    • face-DOWN Surprises sitting in opp Support
//      Zones (Bakhm-trapped, pre-activation);
//    • face-UP summoned Surprise Creatures in opp
//      Support Zones (Cybugs, Pure Advantage Camel,
//      Pollution Piranha, …).
//
//  Removed face-up Surprise Creatures fire the
//  full onCreatureDeath chain — chain triggers,
//  on-death listeners, etc. compose normally. The
//  non-Creature removals fire onCardLeaveZone only.
//
//  Defending the Gate covers Support-Zone removals
//  only. We fire `_triggerGateCheck` once up front
//  if any Support-Zone target is in scope; if the
//  gate goes up, the Support-Zone removals are
//  skipped (Surprise-Zone removals still resolve).
//  Removed Surprises contribute to the draw count,
//  gate-skipped ones do not.
//
//  Play gate: opp must control 1+ Surprises (per
//  the definition above) at play time.
//
//  ★ W14b (Q163, Al): NUR Karten mit Untertyp „Surprise" zählen. Eine per
//  Create Secret Room verdeckt in die Surprise Zone gelegte Nicht-
//  Surprise wird beim Wirken vorübergehend aufgedeckt (Bestätigung wie
//  bei einer Suche, `deckSearchReveal` an den Detection-Nutzer) und
//  bleibt verdeckt liegen — nicht entfernt, nicht gezählt.
// ═══════════════════════════════════════════

const { ZONES } = require('./_hooks');
const { opponentOfGs } = require('./_opp');

const CARD_NAME = 'Detection';
const DRAW_PER_REMOVED = 2;

/**
 * All opp-controlled Surprises eligible for Detection — every card
 * with subtype "Surprise" the opponent currently controls, irrespective
 * of face state or which zone it sits in.
 */
/** ★ W14b (Q163): ist diese Karte eine Surprise im Sinne des Textes (Untertyp „Surprise")? */
function _istSurprise(engine, cardName) {
  return String(engine._getCardDB()[cardName]?.subtype || '').toLowerCase() === 'surprise';
}

/**
 * ★ W14b (Q163, Al: „Nur Karten mit Subtype Surprise. Aber eine verdeckte Nicht-Surprise sollte vorübergehend aufgedeckt werden, der Gegner soll sie,
 * wie eine Suche, bestätigen müssen, und dann wird sie wieder verdeckt."): verdeckte Nicht-Surprise-Karten in den Surprise Zones des Gegners
 * (Create Secret Room). Sie zählen NICHT als Surprise (nicht entfernt, keine Karten gezogen), werden dem Spieler aber gezeigt.
 */
function _getOppHiddenNonSurprises(engine, oppIdx) {
  const out = [];
  for (const e of engine._getAllSurpriseEntries(oppIdx)) {
    if (e.isBakhmSlot) continue;
    if (!_istSurprise(engine, e.cardName)) out.push({ cardName: e.cardName, heroIdx: e.heroIdx, seite: e.seite ?? oppIdx });
  }
  return out;
}

function _getOppSurprises(engine, oppIdx) {
  const gs = engine.gs;
  const ps = gs.players[oppIdx];
  if (!ps) return [];
  const targets = [];
  const cardDB = engine._getCardDB();

  // Surprise Zone — face-down by default, may be face-up for cards
  // that linger after activation (Spider Silk Bridge). Always counts.
  // Als Vorgabe 29.9.: nach KONTROLLE — auch die Zone eines Helden, den
  // der Gegner gerade von uns geliehen hat; `seite` = Brettseite.
  for (const e of engine._getAllSurpriseEntries(oppIdx)) {
    if (e.isBakhmSlot) continue;
    const seite = e.seite ?? oppIdx;
    const hi = e.heroIdx;
    const cardName = e.cardName;
    if (!_istSurprise(engine, cardName)) continue;   // W14b (Q163): nur Karten mit Untertyp Surprise (eine per Create Secret Room versteckte Fireball ist keine)
    const inst = engine.cardInstances.find(c =>
      c.owner === seite && c.zone === ZONES.SURPRISE
      && c.heroIdx === hi && c.name === cardName
    );
    targets.push({
      cardName,
      cardInstance: inst,
      heroIdx: hi,
      seite,
      zoneType: 'surprise',
      zoneSlot: -1,
      isCreature: false,
      isFaceUp: inst ? !inst.faceDown : true,
    });
  }

  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    // Support Zones — any card with subtype "Surprise" counts. That
    // catches face-down Bakhm-trapped Surprises (any cardType) AND
    // face-up summoned Surprise Creatures (Cybugs, Pure Advantage Camel,
    // Pollution Piranha, …).
    for (let si = 0; si < (ps.supportZones?.[hi] || []).length; si++) {
      const slot = (ps.supportZones[hi] || [])[si] || [];
      if (slot.length === 0) continue;
      const cardName = slot[0];
      const cd = cardDB[cardName];
      if (!cd || (cd.subtype || '').toLowerCase() !== 'surprise') continue;
      const inst = engine.cardInstances.find(c =>
        c.owner === oppIdx && c.zone === 'support'
        && c.heroIdx === hi && c.zoneSlot === si && c.name === cardName
      );
      // ★ Ruling 2.12.2026 („Nein, das ist nicht richtig"): verdeckt zählt nur eine Bakhm-Slot-Surprise — eine von Rha'Bi verdeckt gelegte Karte ist keine Surprise.
      if (inst?.faceDown && !engine.istBakhmSlotSurprise(inst)) continue;
      targets.push({
        cardName,
        cardInstance: inst,
        heroIdx: hi,
        zoneType: 'support',
        zoneSlot: si,
        isCreature: cd.cardType === 'Creature',
        isFaceUp: inst ? !inst.faceDown : true,
      });
    }
  }

  return targets;
}

module.exports = {
  inherentAction: true,

  spellPlayCondition(gs, pi, engine) {
    if (!engine) return false;
    const oppIdx = opponentOfGs(gs, pi);
    return _getOppSurprises(engine, oppIdx).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oppIdx = engine.opponentOf(pi);
      const ps = gs.players[pi];
      const ops = gs.players[oppIdx];
      if (!ps || !ops) { gs._spellCancelled = true; return; }

      // Re-validate at resolution — state may have shifted between the
      // play-gate and onPlay (chain reactions, surprise auto-resolves,
      // etc.). If opp now has zero Surprises, fizzle back to hand.
      const surprises = _getOppSurprises(engine, oppIdx);
      if (surprises.length === 0) { gs._spellCancelled = true; return; }

      // ★ W14b (Q163): verdeckte Nicht-Surprise-Karten in den Surprise Zones des Gegners werden dem Spieler wie bei einer Suche gezeigt (er bestätigt)
      // und bleiben danach verdeckt liegen — sie werden weder entfernt noch gezählt.
      for (const v of _getOppHiddenNonSurprises(engine, oppIdx)) {
        engine.log('detection_peek', { player: ps.username, hero: gs.players[v.seite]?.heroes?.[v.heroIdx]?.name });
        await engine.promptGeneric(pi, {
          type: 'deckSearchReveal',
          cardName: v.cardName,
          searcherName: ops.username || 'Opponent',
          title: CARD_NAME,
          cancellable: false,
        });
      }

      // Defending the Gate covers Support-Zone removals; trigger once
      // up front if any of our targets live in opp Support Zones.
      const hasSupportTarget = surprises.some(s => s.zoneType === 'support');
      if (hasSupportTarget) {
        await engine._triggerGateCheck(oppIdx, CARD_NAME);
      }
      const gateUp = engine._isGateShielded?.(oppIdx) ?? false;

      let removedCount = 0;

      for (let i = 0; i < surprises.length; i++) {
        const t = surprises[i];
        if (t.zoneType === 'support' && gateUp) {
          engine.log('detection_blocked', {
            card: t.cardName, reason: 'Defending the Gate',
          });
          continue;
        }

        // W24b N2-03: Reaktionen auf eine vorher abgelegte Surprise (Furious Anger, Water Golem) koennen spaetere Ziele schon
        // vom Brett genommen haben — dann nicht noch einmal splicen/ablegen.
        if (t.cardInstance && (!engine.cardInstances.includes(t.cardInstance)
            || t.cardInstance.zone !== (t.zoneType === 'surprise' ? ZONES.SURPRISE : ZONES.SUPPORT)
            || (t.zoneType === 'support' && t.cardInstance.zoneSlot !== t.zoneSlot))) continue;   // z. B. Water Golem: beschwoert sich selbst ins Support

        // Zone-anchored pile flight BEFORE the splice — the diff
        // animator otherwise keys flights by card name and would pick
        // the leftmost duplicate.
        const tSeite = t.seite ?? oppIdx;   // 29.9.: Brettseite der Zone
        const discardIdx = t.cardInstance?.originalOwner ?? oppIdx;
        engine._broadcastEvent('play_pile_transfer', {
          owner: tSeite,
          ...(discardIdx !== tSeite ? { fromOwner: tSeite, toOwner: discardIdx } : {}),
          cardName: t.cardName,
          from: t.zoneType === 'support' ? 'support' : 'surprise',
          to: 'discard',
          fromHeroIdx: t.heroIdx,
          ...(t.zoneType === 'support' ? { fromSlotIdx: t.zoneSlot } : {}),
        });

        if (t.zoneType === 'surprise') {
          engine.zoneEntnehmen(tSeite, t.heroIdx, null, t.cardName, { art: 'surprise' });
        } else {
          engine.zoneEntnehmen(ops, t.heroIdx, t.zoneSlot, t.cardName);
        }

        if (t.cardInstance) {
          await engine.runHooks('onCardLeaveZone', {
            card: t.cardInstance,
            leavingCard: t.cardInstance,
            fromZone: t.zoneType,
            fromHeroIdx: t.heroIdx,
            _skipReactionCheck: true,
          });

          // Face-up Surprise Creatures are Creatures on the board —
          // their removal fires onCreatureDeath so on-death chain
          // triggers, hand recomputes, etc. compose normally.
          // `instId` is load-bearing for strict-instId on-death
          // listeners (Exploding Skull pattern).
          if (t.isCreature && t.isFaceUp) {
            const deathInfo = {
              name: t.cardName,
              owner: oppIdx,
              originalOwner: t.cardInstance.originalOwner ?? oppIdx,
              heroIdx: t.heroIdx,
              zoneSlot: t.zoneSlot,
              instId: t.cardInstance.id,
            };
            await engine.runHooks('onCreatureDeath', {
              creature: deathInfo,
              source: { name: CARD_NAME, owner: pi },
              _skipReactionCheck: true,
            });
          }
        }

        const discardPs = gs.players[t.cardInstance?.originalOwner ?? oppIdx];
        if (discardPs) engine.legeInStapel(discardPs, 'discard', t.cardName);
        if (t.cardInstance) engine._untrackCard(t.cardInstance.id);

        removedCount++;
        engine.log('surprise_removed', {
          card: t.cardName, by: CARD_NAME, player: ps.username,
        });

        engine.sync();
        // W24b N2-03: „Brett → Ablage durch Effekt" — Detection laeuft an actionMoveCard vorbei (manueller Splice + Push) und muss das
        // Fenster selbst oeffnen (wie Silent Water Mizune): Furious Anger (Hand) und Water Golem (Surprise) reagieren darauf.
        await engine._fireBoardSentToDiscard({
          cardName: t.cardName,
          ownerIdx: t.cardInstance?.controller ?? t.cardInstance?.owner ?? tSeite,
          fromZone: t.zoneType, fromHeroIdx: t.heroIdx,
          zoneSlot: t.zoneSlot ?? -1,
          source: CARD_NAME, sourceOwner: pi,
        });
        // Stagger so duplicate-named Surprises don't collide on one
        // client frame.
        if (i < surprises.length - 1) await engine._delay(140);
      }

      engine.log('detection', {
        player: ps.username, removed: removedCount,
      });

      if (removedCount === 0) {
        engine.sync();
        return;
      }

      // ── LOGISCHE Zugmenge, nicht Einzelkarten (Als Ruling 16.8.) ──
      // Der Kartentext sagt "draw 2 cards for every Surprise removed".
      // Al liest das als EINZELNE Instanzen von "ziehe 2", die Tuscan
      // Artist jede fuer sich blockt. Die alte 1er-Schleife (nur fuer
      // die Animation) haette dem Riegel immer nur "1" gezeigt und ihn
      // damit versehentlich umgangen. `actionDrawCards` staffelt intern
      // bereits — ein eigener 1er-Loop war nie noetig.
      for (let s = 0; s < removedCount; s++) {
        await engine.actionDrawCards(pi, DRAW_PER_REMOVED);
        engine.sync();
        if (s < removedCount - 1) await engine._delay(150);
      }

      engine.sync();
    },
  },
};
