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
//  ★ Ruling 2.12.2026 (Spielgestalter, ERSETZT W14b/Q163): eine per Create
//  Secret Room (oder Ushabti) verdeckt in die Surprise Zone gelegte Karte
//  ist, solange sie verdeckt liegt, eine Surprise — Detection entfernt sie
//  und zieht dafür 2 Karten wie für jede andere Surprise; sie macht die
//  Karte auch allein spielbar (`engine.zaehltAlsSurprise`). Das frühere
//  „nur zeigen" (deckSearchReveal) entfällt.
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
/** Untertyp „Surprise"? (Rückfall, wenn zu einer Zonenkarte keine Instanz gefunden wird.) */
function _istSurprise(engine, cardName) {
  return String(engine._getCardDB()[cardName]?.subtype || '').toLowerCase() === 'surprise';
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
    const inst = engine.cardInstances.find(c =>
      (c.ushabtiPlaced ? (c.ushabtiSide ?? c.owner) : c.owner) === seite && c.zone === ZONES.SURPRISE
      && c.heroIdx === hi && c.name === cardName
    );
    // Ruling 2.12.2026 (ersetzt Q163): was als Surprise zählt — Untertyp „Surprise" oder eine VERDECKTE Create-Secret-Room-/Ushabti-Karte (`engine.zaehltAlsSurprise`).
    if (inst ? !engine.zaehltAlsSurprise(inst) : !_istSurprise(engine, cardName)) continue;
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

  // Support Zones — any card with subtype "Surprise" counts. That
  // catches face-down Bakhm-trapped Surprises (any cardType) AND
  // face-up summoned Surprise Creatures (Cybugs, Pure Advantage Camel,
  // Pollution Piranha, …). „Surprises your opponent CONTROLS": wo auch immer sie liegen (übernommener Hero); `seite` = Brettseite.
  for (const inst of engine.cardInstances) {
    if (inst.zone !== ZONES.SUPPORT || engine.kontrolleurVon(inst) !== oppIdx) continue;
    const cd = cardDB[inst.name];
    if (!cd || (cd.subtype || '').toLowerCase() !== 'surprise') continue;
    // ★ Ruling 2.12.2026 („Nein, das ist nicht richtig"): verdeckt zählt nur eine Bakhm-Slot-Surprise — eine von Rha'Bi verdeckt gelegte Karte ist keine Surprise.
    if (inst.faceDown && !engine.istBakhmSlotSurprise(inst)) continue;
    targets.push({
      cardName: inst.name,
      cardInstance: inst,
      heroIdx: inst.heroIdx,
      seite: engine.physicalSide(inst),
      zoneType: 'support',
      zoneSlot: inst.zoneSlot,
      isCreature: cd.cardType === 'Creature',
      isFaceUp: !inst.faceDown,
    });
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
      if (engine.ersterZugGeschuetzt(oppIdx, pi)) { engine.log('detection_fizzle', { player: ps.username, reason: 'turn-1 protection' }); return; }   // Erste-Runden-Immunität: gespielt und verpufft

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
        // „When a Creature leaves the board" (Homecoming) fragt VOR dem Flug: angenommen fliegt die Karte gleich auf die Hand (`heimkehrEinloesen` unten).
        if (t.cardInstance && t.zoneType === 'support') {
          await engine._checkCreatureLeftBoardHandReactions(t.cardInstance, {
            fromOwner: tSeite, fromHeroIdx: t.heroIdx, fromZoneSlot: t.zoneSlot, toZone: 'discard', source: { name: CARD_NAME, owner: pi }, sourceOwner: pi,
          });
        }
        const heimkehr = !!t.cardInstance?._returnToHand;
        if (!heimkehr) engine._broadcastEvent('play_pile_transfer', {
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
          engine.zoneEntnehmen(tSeite, t.heroIdx, t.zoneSlot, t.cardName);
        }

        if (t.cardInstance) {
          await engine.runHooks('onCardLeaveZone', {
            card: t.cardInstance,
            leavingCard: t.cardInstance,
            fromZone: t.zoneType,
            fromHeroIdx: t.heroIdx,
            ...(heimkehr ? { toZone: 'hand' } : {}),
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

        const heim = heimkehr && await engine.heimkehrEinloesen(t.cardInstance, { seite: tSeite, heroIdx: t.heroIdx, slot: t.zoneSlot });
        const discardPs = gs.players[t.cardInstance?.originalOwner ?? oppIdx];
        if (t.cardInstance) engine._untrackCard(t.cardInstance.id);   // zuerst abmelden: bucht die Skulltop-Castle-Marke (dann gelöscht statt Ablage)
        if (discardPs && !heim) engine.legeInStapel(discardPs, 'discard', t.cardName);

        removedCount++;
        engine.log('surprise_removed', {
          card: t.cardName, by: CARD_NAME, player: ps.username,
        });

        engine.sync();
        // W24b N2-03: „Brett → Ablage durch Effekt" — Detection laeuft an actionMoveCard vorbei (manueller Splice + Push) und muss das
        // Fenster selbst oeffnen (wie Silent Water Mizune): Furious Anger (Hand) und Water Golem (Surprise) reagieren darauf.
        if (!heim) await engine._fireBoardSentToDiscard({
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
