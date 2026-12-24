// ═══════════════════════════════════════════
//  CARD EFFECT: "Silent Water Mizune"
//  Hero — Surprise synergy
//
//  Soft once per turn: Send a Surprise you
//  control to the discard pile to draw 1 card.
//  +1 card if the hero had the right abilities.
//  +1 card if the surprise was face-up.
// ═══════════════════════════════════════════

const { hasCardType, ZONES } = require('./_hooks');
const { drawBlockedFor } = require('./_draw-block-shared');
const { loadCardEffect } = require('./_loader');

module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['hero'],
  heroEffect: true,

  /**
   * Can activate if the player controls 1+ Surprise cards
   * (face-down in surprise/support zones, or face-up surprise creatures).
   */
  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const surprises = _getSurpriseTargets(engine, pi);
    // Unter einer Hand-/Ziehsperre bringt der Effekt keine Karte: nur noch nutzbar, wenn eine Surprise selbst auf den Gang in die Ablage reagiert (Aquatic-Serie).
    if (drawBlockedFor(engine, pi, 1)) return surprises.some(t => !!loadCardEffect(t.cardName)?.onBoardSentToDiscard);
    return surprises.length > 0;
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;

    const targets = _getSurpriseTargets(engine, pi);
    if (targets.length === 0) return false;

    const selectedIds = await engine.promptEffectTarget(pi, targets, {
      title: 'Silent Water Mizune',
      description: 'Choose a Surprise to destroy and draw cards.',
      confirmLabel: '🌊 Flush!',
      confirmClass: 'btn-danger',
      cancellable: true,
      allowNonCreatureEquips: true,
      maxTotal: 1,
    });

    if (!selectedIds || selectedIds.length === 0) return false;

    const target = targets.find(t => t.id === selectedIds[0]);
    if (!target) return false;

    const cardName = target.cardName;
    const wasFaceUp = target.wasFaceUp;
    const heroIdx = target.heroIdx;
    const heroOwner = target.heroOwnerIdx;
    const inst = target.cardInstance;
    const cardData = engine._getCardDB()[cardName];
    const isSurpriseCreature = cardData && hasCardType(cardData, 'Creature');

    // Whirlpool animation
    if (target.zoneType === 'surprise') {
      engine._broadcastEvent('play_zone_animation', {
        type: 'whirlpool', owner: heroOwner,
        heroIdx, zoneSlot: -1, zoneType: 'surprise',
      });
    } else {
      engine._broadcastEvent('play_zone_animation', {
        type: 'whirlpool', owner: heroOwner,
        heroIdx, zoneSlot: target.zoneSlot,
      });
    }
    await engine._delay(700);

    // Remove from zone
    const ps = gs.players[heroOwner];
    if (target.zoneType === 'surprise') {
      engine.zoneEntnehmen(ps, heroIdx, null, cardName, { art: 'surprise' });
    } else {
      // Support zone
      engine.zoneEntnehmen(ps, heroIdx, target.zoneSlot, cardName);
      // Suppress damage numbers
      engine._broadcastEvent('creature_zone_move', { owner: heroOwner, heroIdx, zoneSlot: target.zoneSlot });
    }

    // Fire hooks for face-up Surprise Creatures (counts as creature death).
    // `instId` is load-bearing — strict-instId on-death listeners
    // (Exploding Skull) gate on `death.instId === ctx.card.id` and
    // would silently miss the death otherwise. Hell Fox falls back to
    // position-matching when instId is absent, but the instId-stamp
    // is the canonical path the engine's own death paths use.
    if (wasFaceUp && isSurpriseCreature && inst) {
      const deathInfo = {
        name: cardName, owner: heroOwner,
        originalOwner: inst.originalOwner ?? heroOwner,
        heroIdx, zoneSlot: target.zoneSlot ?? 0,
        instId: inst.id,
      };
      await engine.runHooks('onCardLeaveZone', {
        card: inst, leavingCard: inst,
        fromZone: target.zoneType, fromHeroIdx: heroIdx,
        _skipReactionCheck: true,
      });
      await engine.runHooks('onCreatureDeath', {
        creature: deathInfo, source: { name: 'Silent Water Mizune' },
        _skipReactionCheck: true,
      });
    } else if (inst) {
      await engine.runHooks('onCardLeaveZone', {
        card: inst, leavingCard: inst,
        fromZone: target.zoneType, fromHeroIdx: heroIdx,
        _skipReactionCheck: true,
      });
    }

    // Send to discard
    const discardPs = gs.players[inst?.originalOwner ?? heroOwner];
    if (discardPs) engine.legeInStapel(discardPs, 'discard', cardName);
    if (inst) engine._untrackCard(inst.id);

    // ── FLUG AN DER RICHTIGEN ZONE VERANKERN (1.8., Als Report) ─────
    // Bisher gab es hier gar keinen Broadcast; die Animation entstand
    // aus dem namensbasierten Diff-Detektor des Clients. Verdeckte
    // Surprises tragen dort alle den Schlüssel '?', also wurde die
    // LINKESTE Rect genommen — bei einer zweiten Kopie derselben
    // Surprise flog sichtbar die falsche Karte los.
    //
    // Der verankerte Broadcast nennt Zone und Held und unterdrückt
    // zugleich den Diff-Detektor (er meldet den Abgang vor).
    // Quelle ist der TATSÄCHLICHE Platz der Karte (2.12., Befund Bakhm):
    // eine Surprise in einer Support Zone (verdeckt bei Bakhm/Troop
    // Annihilation oder als offene Surprise-Creature) fliegt von ihrem
    // Slot los, nicht von der Surprise Zone des Helden — sonst startete
    // der Flug sichtbar an der falschen Zone (Muster: Detection).
    const _discardOwner = inst?.originalOwner ?? heroOwner;
    const _ausSupport = target.zoneType === 'support';
    engine._broadcastEvent('play_pile_transfer', {
      owner: heroOwner, cardName,
      from: _ausSupport ? 'support' : 'surprise', to: 'discard',
      fromHeroIdx: heroIdx,
      ...(_ausSupport ? { fromSlotIdx: target.zoneSlot } : {}),
      ...(_discardOwner !== heroOwner
        ? { fromOwner: heroOwner, toOwner: _discardOwner } : {}),
    });

    engine.log('surprise_destroyed', {
      card: cardName, by: 'Silent Water Mizune',
      player: gs.players[pi]?.username,
    });

    engine.sync();
    await engine._delay(200);

    // ── „Vom Brett per Effekt in die Ablage" (v697, Aquatic-Serie) ──
    // Mizunes Opfer laeuft an actionMoveCard vorbei (manueller Splice +
    // Push), muss das Fenster also selbst oeffnen — genau dieser Weg
    // soll Aquatic-Surprises ausloesen koennen.
    await engine._fireBoardSentToDiscard({
      cardName, ownerIdx: heroOwner,
      fromZone: target.zoneType, fromHeroIdx: heroIdx,
      zoneSlot: target.zoneSlot ?? -1,
      source: 'Silent Water Mizune', sourceOwner: pi,
    });

    // Draw 1 card (always)
    let drawCount = 1;

    // Bonus: was the surprise on a hero with the right abilities to activate it?
    const hero = ps.heroes?.[heroIdx];
    // ★ W7a (H04-06, Al): „a Hero that could activate it" — ein toter, gefrorener, betäubter oder negierter Träger kann
    // die Surprise jetzt nicht auslösen (dieselben Zustände wie `_canHeroActivateSurprise`): kein Bonus.
    const _st = hero?.statuses || {};
    const _traegerKannAusloesen = !!hero && hero.hp > 0 && !(_st.frozen || _st.stunned || _st.webbed);   // W13 (Al, A2): wie `_canHeroActivateSurprise` — `negated` sperrt nicht mehr
    // ★ Ruling 2.12.2026: eine Create-Secret-Room-/Ushabti-Karte ohne eigenen Untertyp „Surprise" zählt zwar als Surprise, hat aber keinen Surprise-Effekt —
    // kein Held „could activate it" (`engine.alsSurpriseAktivierbar`), also kein Bonus.
    if (hero && cardData && _traegerKannAusloesen && engine.alsSurpriseAktivierbar(cardName)) {
      const level = engine.aktuelleStufe(cardData, _discardOwner, { pileSide: 'discard' });   // Stufen-Regel 16.12.: aktuelle Stufe der Surprise
      if (level === 0 && !cardData.spellSchool1) {
        // No requirement — always qualifies
        drawCount++;
      } else if (level > 0 || cardData.spellSchool1) {
        // 29.9.: Brettseite. Stufen-Regel: die Surprise ist KEINE Handkarte — Ethan („while in hand"), Mana Absorbing Crystal und Handrabatte zaehlen nicht (`pileSide`), die Board-Senkung
        // (Spider Hive: `surpriseAufBrett`) und Castle of the Light Brigade schon.
        if (engine.heroMeetsLevelReq(heroOwner, heroIdx, cardData, { pileSide: 'discard', surpriseAufBrett: true })) drawCount++;
      }
    }

    // Bonus: was the surprise face-up?
    if (wasFaceUp) drawCount++;

    // Draw cards
    for (let i = 0; i < drawCount; i++) {
      await engine.actionDrawCards(pi, 1);
      engine.sync();
      if (i < drawCount - 1) await engine._delay(200);
    }

    engine.sync();
    return true;
  },
};

/**
 * Build target list of all Surprise cards on the player's side.
 * Includes: surprise zones, face-up surprise creatures, face-down Bakhm surprises.
 */
function _getSurpriseTargets(engine, playerIdx) {
  const gs = engine.gs;
  const ps = gs.players[playerIdx];
  if (!ps) return [];
  const targets = [];
  const cardDB = engine._getCardDB();

  // Regular surprise zones — Als Vorgabe 29.9.: „a Surprise you control"
  // nach Kontrolle, auch am geliehenen Helden (`seite` = Brettseite).
  for (const e of engine._getAllSurpriseEntries(playerIdx)) {
    if (e.isBakhmSlot) continue;
    const seite = e.seite ?? playerIdx;
    const hi = e.heroIdx;
    const cardName = e.cardName;
    const inst = engine.cardInstances.find(c =>
      (c.ushabtiPlaced ? (c.ushabtiSide ?? c.owner) : c.owner) === seite && c.zone === ZONES.SURPRISE && c.heroIdx === hi && c.name === cardName
    );
    // ★ Ruling 2.12.2026 (Spielgestalter): eine per Create Secret Room oder Ushabti VERDECKT gelegte Karte ist eine „Surprise you control" (`engine.zaehltAlsSurprise`);
    // aufgedeckt zählt nur der Untertyp „Surprise".
    if (inst ? !engine.zaehltAlsSurprise(inst) : String(cardDB[cardName]?.subtype || '').toLowerCase() !== 'surprise') continue;
    targets.push({
      id: `surprise-${seite}-${hi}`,
      type: 'surprise',
      owner: seite,
      heroIdx: hi,
      cardName,
      cardInstance: inst,
      wasFaceUp: inst ? !inst.faceDown : false,
      zoneType: 'surprise',
      zoneSlot: -1,
      heroOwnerIdx: seite,
    });
  }

  // Support zone cards with Surprise subtype (face-up creatures or face-down Bakhm surprises)
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    for (let si = 0; si < (ps.supportZones[hi] || []).length; si++) {
      const slot = (ps.supportZones[hi] || [])[si] || [];
      if (slot.length === 0) continue;
      const cardName = slot[0];
      const cd = cardDB[cardName];
      if (!cd || (cd.subtype || '').toLowerCase() !== 'surprise') continue;
      const inst = engine.cardInstances.find(c =>
        c.owner === playerIdx && c.zone === 'support' && c.heroIdx === hi && c.zoneSlot === si && c.name === cardName
      );
      // ★ Ruling 2.12.2026 („Nein, das ist nicht richtig"): verdeckt zählt nur eine Bakhm-Slot-Surprise — eine von Rha'Bi verdeckt gelegte Karte ist keine Surprise.
      if (inst?.faceDown && !engine.istBakhmSlotSurprise(inst)) continue;
      targets.push({
        id: `equip-${playerIdx}-${hi}-${si}`,
        type: 'equip',
        owner: playerIdx,
        heroIdx: hi,
        slotIdx: si,
        cardName,
        cardInstance: inst,
        wasFaceUp: inst ? !inst.faceDown : true,
        zoneType: 'support',
        zoneSlot: si,
        heroOwnerIdx: playerIdx,
      });
    }
  }

  return targets;
}
