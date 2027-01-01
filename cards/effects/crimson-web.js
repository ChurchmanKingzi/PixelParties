// COST-DISCARD-CHANNEL: n/a — Surprise-Negierung, der Abwurf ist Nebenwirkung (v1041)
// ═══════════════════════════════════════════
//  CARD EFFECT: "Crimson Web"
//  Spell (Decay Magic Lv3, Surprise)
//
//  "Activate this Surprise when the user is chosen by an Attack or
//   Spell. Negate that Attack/Spell. Then, attach this card to the
//   attacker, if possible. While this card is attached to a Hero,
//   that Hero cannot act and its Abilities are negated. This counts
//   as a negative status effect. You may at any time discard a card
//   to send this card attached to a Hero you control to the discard
//   pile."
//
//  Mechanics
//  ─────────
//   • Trigger: host hero is chosen by an Attack OR Spell (Creature
//     effects do NOT trigger), your own ones included. The
//     attacker must have a free Support Zone for the attach. If the
//     attacker has no free Support Zone, the Surprise fizzles (goes
//     to discard via normal Surprise cleanup; no lock is applied).
//
//   • Effect: the Surprise card PHYSICALLY MOVES from its owner's
//     Surprise Zone to the attacker's free Support Zone — the same
//     inst is re-anchored, not duplicated. Apply the dedicated
//     `webbed` status to the attacker. `webbed` is cleansable like
//     Stunned but never auto-expires (no `duration`/`permanent: true`
//     opt-in needed — addHeroStatus defaults to permanent when no
//     duration is given for a permanent-default status, and `webbed`
//     ticks neither at turn end nor on any other clock).
//
//   • Coupling: when the host Hero's `webbed` status is removed for
//     ANY reason (cleanse, owner-untangle, …), the attached Crimson
//     Web card is moved to the ORIGINAL OWNER's discard pile.
//
//   • Untangle action: the locked Hero's controller may click the
//     Crimson Web in their Support Zone at any time. A
//     dialogue asks "Discard 1 card to untangle the Crimson Web?".
//     On confirm, they discard 1 card and the Crimson Web is
//     removed — the card lands in its original owner's discard
//     pile, and the host hero's `webbed` status lifts. Wired via the
//     engine's `equipEffect` path with `bypassHostStatusFilter:
//     true` so the locked Hero's Webbed silence doesn't block the
//     untangle activation (Crimson Web IS the very thing silencing
//     the Hero; without the bypass the lock would be self-locking).
// ═══════════════════════════════════════════

const { freierAusloeser, negiertAusloeser } = require('./_freier-ausloeser-shared');
const { getrageneStatus } = require('./_hooks');

const CARD_NAME = 'Crimson Web';

/**
 * ★ Ruling 2.12.2026 (Spielgestalter): unter „Forbidden Curse of Aging" („its other status effects cannot be removed") bleibt das Netz liegen —
 * das Entwirren (Karte in die Ablage, `webbed` weg) ist ein Entfernen des Status und deshalb gesperrt, solange Aging am Wirt wirkt. Es wird dann
 * gar nicht angeboten und kostet nichts. Verlässt die Netz-Karte das Brett auf anderem Weg (zerstört, gestohlen …), endet `webbed` mit ihr
 * (`natuerlichesEnde`: Aufräumen beim Abgang der Quelle, kein Effekt) — sonst bliebe der Held ohne Karte für immer gefesselt.
 */
function entwirrenGesperrt(engine, inst) {
  const o = inst?.counters?._crimsonWebLockedOwner;
  const h = inst?.counters?._crimsonWebLockedHeroIdx;
  if (o == null || h == null) return false;
  if (!getrageneStatus(engine.gs.players[o]?.heroes?.[h]).webbed) return false;
  return engine._heroStatusRemovalBlocked(o, h, 'webbed');
}

/** Wer darf das Netz lösen: der Spieler, der den gefesselten Hero KONTROLLIERT („attached to a Hero you control") — auch ein übernommener Hero. */
function loeser(engine, inst) {
  const o = inst.counters?._crimsonWebLockedOwner ?? engine.physicalSide(inst);
  const hero = engine.gs.players[o]?.heroes?.[inst.counters?._crimsonWebLockedHeroIdx ?? inst.heroIdx];
  return hero?.name ? engine.heroSideOf(o, hero) : (inst.controller ?? inst.owner);
}

/** Find a free Support Zone slot index on the given Hero, or -1. */
function findFreeSupportSlot(ps, heroIdx) {
  const zones = ps.supportZones?.[heroIdx] || [[], [], []];
  for (let si = 0; si < require('./_hooks').grundZonen(ps, heroIdx); si++) {
    if ((zones[si] || []).length === 0) return si;
  }
  return -1;
}

/**
 * Detach Crimson Web from its currently-locked Hero. Removes the
 * `webbed` status, splices the card out of the locked player's
 * Support Zone, and routes the card to its ORIGINAL OWNER's discard
 * pile via a zone-anchored flight animation.
 *
 * Reentrancy-safe: the `_crimsonWebDetaching` flag on the inst
 * prevents the `onStatusRemoved` listener from re-firing this
 * function in response to its own removeHeroStatus call.
 */
async function detachCrimsonWeb(engine, inst, reason) {
  if (!inst || inst.zone !== 'support') return;
  const lockedOwner = inst.counters?._crimsonWebLockedOwner;
  const lockedHeroIdx = inst.counters?._crimsonWebLockedHeroIdx;
  if (lockedOwner == null || lockedHeroIdx == null) return;

  inst.counters = inst.counters || {};
  inst.counters._crimsonWebDetaching = true;

  try {
    // Lift the webbed status first. The script's own onStatusRemoved
    // would otherwise loop back here; the _crimsonWebDetaching flag
    // short-circuits that.
    const lockedPs = engine.gs.players[lockedOwner];
    if (getrageneStatus(lockedPs?.heroes?.[lockedHeroIdx]).webbed) {   // auch ruhend (Entscheidung 263)
      // Die Karte nimmt ihren EIGENEN Status mit (Ende der eigenen Wirkung); ob das Entwirren unter Aging überhaupt erlaubt ist, hat der Aufrufer geprüft.
      await engine.removeHeroStatus(lockedOwner, lockedHeroIdx, 'webbed', { natuerlichesEnde: true });
      if (getrageneStatus(lockedPs.heroes[lockedHeroIdx]).webbed) { delete inst.counters._crimsonWebDetaching; return; }   // Status blieb (unentfernbar): Karte bleibt auch
    }

    // Send the card to its ORIGINAL OWNER's discard pile. The owner
    // is preserved on inst.owner from the attach step; controller
    // points at the locked player so the card renders on their side
    // until detached.
    const sourceOwner = engine.kartenBesitzerVon(inst);   // W64c: permanenter Besitzer (eine gestohlene Handkarte gehoert nicht dem Leger)
    const ziel = inst._swagdriRouteToDelete ? 'deleted' : 'discard';   // über Cute Spider aktiviert: jetzt gelöscht (Entscheidung 261)
    engine._broadcastEvent('play_pile_transfer', {
      owner: sourceOwner, cardName: CARD_NAME,
      fromOwner: lockedOwner, toOwner: sourceOwner,
      from: 'support', to: ziel,
      fromHeroIdx: lockedHeroIdx, fromSlotIdx: inst.zoneSlot,
    });

    // Splice the card name out of the locked hero's Support Zone.
    if (lockedPs) engine.zoneEntnehmen(lockedPs, lockedHeroIdx, inst.zoneSlot, CARD_NAME);

    // Route to original owner's discard pile.
    engine._untrackCard(inst.id);   // zuerst abmelden: bucht die Skulltop-Castle-Marke (dann gelöscht statt Ablage)
    if (!engine.isTokenCard(inst)) engine.legeInStapel(sourceOwner, ziel, CARD_NAME);   // eine Kopie (Magic Mirror) ist keine Karte

    engine.log('crimson_web_detached', {
      target: lockedPs?.username,
      hero: lockedPs?.heroes?.[lockedHeroIdx]?.name,
      reason,
    });
    engine.sync();
  } catch (err) {
    console.error('[Crimson Web] detach failed:', err.message);
    delete inst.counters._crimsonWebDetaching;
  }
}

/** Lebender Hero, an dem noch Platz für das Netz ist (Telekinesis & Co.). */
function freiFuerNetz(engine, seite, heroIdx) {
  const ps = engine.gs.players[seite], h = ps?.heroes?.[heroIdx];
  return !!h?.name && h.hp > 0 && findFreeSupportSlot(ps, heroIdx) >= 0 && !engine.isSupportZoneLocked(seite, heroIdx, { source: 'Crimson Web', via: 'attach' });
}

module.exports = {
  // „Negate that Spell/Attack/effect" = die gewirkte Karte löst NIE auf (`negatesWholeCard`, Engine: `_merkeGanzeNegation`; nur Hammer Throws Item Lock liest es noch —
  // Einmal-Stempel bleiben verbraucht, Spielgestalter-Entscheidung 16.11.2026). Teil-Negierungen („… on that Hero", Schaden) tragen das Flag nicht.
  negatesWholeCard: true,

  isSurprise: true,
  activeIn: ['support'],

  /**
   * Telekinesis & Co. (Nr. 119): das Netz hängt sich an einen frei gewählten Hero mit freier Support Zone. Auch Cute Spider: „Eigentlich sollte das Netz an einen beliebigen Hero als ‚attacker' angelegt
   * werden können!" (Entscheidung 261, Spielgestalter 26.12.2026, ersetzt 166) — es bleibt hängen und wirkt wie sonst. „Delete the Surprise afterwards" gilt, sobald es nicht mehr hängt:
   * dann geht es in den Gelöscht-Stapel statt in die Ablage (Marke `_swagdriRouteToDelete`, wie jede „delete it afterwards"-Karte auf dem Brett).
   */
  canTelekinesisActivate(engine) {
    return engine.gs.players.some((ps, o) => (ps?.heroes || []).some((h, hi) => freiFuerNetz(engine, o, hi)));
  },
  haengtSichAn: true,   // verlässt die Surprise Zone selbst (Sabrina: braucht keine echte Surprise Zone)

  // Skip the engine's default post-resolution discard. The
  // onSurpriseActivate hook below splices the inst out of the
  // Surprise Zone and re-anchors it on the attacker's Support Zone
  // ITSELF — the engine must NOT then also try to splice + discard.
  staysFaceUpOnActivation: true,

  // The "discard 1 to untangle" action must remain clickable while
  // the host Hero is Webbed by this very card — bypass the engine's
  // standard frozen/stunned/webbed gate on equipEffect activation
  // (only Crimson Web opts in; Frozen / Stunned / Webbed still
  // silence every other equip's activation).
  bypassHostStatusFilter: true,
  equipEffect: true,
  equipEffectJederzeit: true,   // „You may at any time …": in jeder Phase und im Zug des Gegners (Spielgestalter 22.12.2026)

  /**
   * Trigger: host hero is chosen by an Attack or Spell. Kein freier Platz am Angreifer verhindert nichts: negiert wird immer, angelegt nur
   * „if possible" (Rückfall in `onSurpriseActivate`).
   */
  surpriseTrigger: (gs, ownerIdx, heroIdx, sourceInfo, engine) => {
    if (!sourceInfo || sourceInfo.owner == null || sourceInfo.owner < 0) return false;
    // Auch eigene Attacks/Spells: der eigene Angreifer wird gefesselt (Spielgestalter 22.12.2026).
    if (sourceInfo.heroIdx == null || sourceInfo.heroIdx < 0) return false;
    // W16c (A05-25): wirkt eine KREATUR den Zauber (Skeleton Priest/Wizard, Demon's Gate: `_creatureCasterForSource`), ist der Angreifer
    // die Kreatur, nicht der Wirtsheld - das Netz negiert, kann aber an keinen Helden angehaengt werden ("if possible").
    const kreaturWirkt = require('./_hooks').isCreatureSource(engine, sourceInfo);
    const attacker = gs.players[sourceInfo.owner]?.heroes?.[sourceInfo.heroIdx];
    if (!kreaturWirkt && (!attacker || attacker.hp <= 0)) return false;
    // Source must be a Spell or Attack CARD. Demon's Gate-style
    // creature-caster annotation preserves the source name in cardDB
    // so we still read the actual cardType.
    const cardDB = engine._getCardDB();
    const srcName = sourceInfo.cardName || sourceInfo.cardInstance?.name;
    const srcData = srcName ? cardDB[srcName] : null;
    if (!srcData) return false;
    // W30a (Al, 21.10.2026): auch Effekte, die als Attack/Spell ZÄHLEN (Broghan & Co., Alice, Gegenstandseffekte, Greatmaw-Treffer) — wie Flooding.
    if (srcData.cardType !== 'Spell' && srcData.cardType !== 'Attack' && !require('./_hooks').zaehltAlsAttackOderSpell(engine, sourceInfo)) return false;
    return true;
  },

  /**
   * Activate: move the Surprise inst from its owner's Surprise Zone
   * to the attacker's free Support Zone, apply `webbed` to the
   * attacker hero, and negate the triggering Attack/Spell. With
   * `staysFaceUpOnActivation: true` the engine skips its own
   * post-resolution cleanup, so the splice + re-anchor done here is
   * the authoritative motion. If somehow no free slot is available
   * at resolve time (rare race after surpriseTrigger passed), fall
   * back to a manual discard — the engine's
   * default cleanup would have run, but staysFaceUp is already set,
   * so we instead manually discard here (the Attack/Spell is negated
   * all the same: only the attach is „if possible").
   */
  async onSurpriseActivate(ctx, ausloeser) {
    const engine = ctx._engine;
    const sourceInfo = await freierAusloeser(ctx, ausloeser, {
      types: ['hero'], damageType: 'status', title: CARD_NAME, description: 'Attach this card to any Hero.', confirmLabel: '🕸️ Attach!',
      condition: (t) => freiFuerNetz(engine, t.owner, t.heroIdx),
    });
    if (!sourceInfo) return null;
    const gs = engine.gs;
    const ownerIdx = ctx.cardOwner;
    const ownerHi = ctx.cardHeroIdx;
    // Als Vorgabe 29.9.: Zone auf der Brettseite (geliehener Held),
    // Ablage beim Kartenbesitzer.
    const zonenSeite = ctx.cardHeroOwner ?? ownerIdx;
    const wirtHi = engine.surpriseWirt(ctx.card) ?? ownerHi;   // Brain Spider: die Karte liegt in der Surprise Zone eines ANDEREN Heroes
    const attackerOwner = sourceInfo.owner;
    const attackerHi = sourceInfo.heroIdx;

    const attackerPs = gs.players[attackerOwner];
    const attackerHero = attackerPs?.heroes?.[attackerHi];
    // W16c (A05-25): Kreatur als Wirker -> negieren, aber nichts anhaengen (kein Held als Angreifer); die Karte geht in die Ablage.
    if (require('./_hooks').isCreatureSource(engine, sourceInfo)) {
      const ownerPs0 = gs.players[zonenSeite];
      const inst0 = ctx.card;
      engine._broadcastEvent('play_zone_animation', {
        type: 'crimson_web', owner: attackerOwner, heroIdx: attackerHi, zoneSlot: -1,
        von: { owner: zonenSeite, heroIdx: wirtHi, zoneType: 'surprise' },
        bleibt: false, duration: 2100,
      });
      await engine._delay(1100);
      if (ownerPs0) engine.zoneEntnehmen(ownerPs0, wirtHi, null, CARD_NAME, { art: 'surprise' });
      if (inst0) engine._untrackCard(inst0.id);   // zuerst abmelden: bucht die Skulltop-Castle-Marke (dann gelöscht statt Ablage)
      engine.legeInStapel(ctx.cardOriginalOwner ?? zonenSeite, 'discard', CARD_NAME);
      engine.log('crimson_web_no_attach', { reason: 'attacker_is_creature', player: ownerPs0?.username });
      engine.sync();
      return negiertAusloeser(ausloeser);
    }
    if (!attackerHero || attackerHero.hp <= 0) return null;
    const ausAblage = ctx.card?.zone === 'discard';   // Cute Spider: die Karte liegt in der Ablage
    const netzVon = ausAblage ? { owner: engine.kartenBesitzerVon(ctx.card), pile: 'discard' } : { owner: zonenSeite, heroIdx: wirtHi, zoneType: 'surprise' };

    // Das Netz betrifft den Angreifer: Balloons & Co. („would be affected by an opponent's Surprise") kommen VOR dem Anlegen dran. Ist er unbeeinflusst, haftet das Netz nicht („if possible") —
    // negiert wird trotzdem, die Karte geht in die Ablage (derselbe Rückfall wie ohne freien Platz).
    await engine.heroAffectWindow(attackerOwner, attackerHi, ctx.card);
    let haftetNicht = engine.hasEffectImmunity(attackerOwner, attackerHi, ctx.card)
      || engine.wirkungPralltAbAmHelden(attackerHero, { sourceOwner: ownerIdx }, ctx.card);   // Charme: „unaffected by other cards and effects"
    let freeSlot = haftetNicht ? -1 : findFreeSupportSlot(attackerPs, attackerHi);
    // Energy Aura & Co. negieren, dass dieser Spell den Angreifer betrifft: das Netz kann nicht haften (sonst bliebe es wirkungslos in seiner Zone).
    if (freeSlot >= 0 && engine.heroSpellWardBlocks(attackerHero, CARD_NAME)) { haftetNicht = true; freeSlot = -1; }
    const ownerPs = gs.players[zonenSeite];
    const inst = ctx.card;
    if (freeSlot >= 0 && inst) {
      const sup = attackerPs.supportZones?.[attackerHi] || [];
      freeSlot = await engine.platzAmHeldWaehlen(ownerIdx, attackerOwner, attackerHi, [...Array(require('./_hooks').grundZonen(attackerPs, attackerHi)).keys()].filter(z => (sup[z] || []).length === 0), CARD_NAME);
    }

    if (freeSlot < 0 || !inst) {
      // Kein Platz zum Anlegen: das Netz trifft trotzdem sichtbar und
      // blendet dann ueber eine Sekunde aus (Als Vorgabe 26.9.).
      engine._broadcastEvent('play_zone_animation', {
        type: 'crimson_web', owner: attackerOwner, heroIdx: attackerHi, zoneSlot: -1,
        von: netzVon,
        bleibt: false, duration: 2100,
      });
      await engine._delay(1100);
      if (ausAblage) {   // haftet nicht: Cute Spider löscht die Karte aus der Ablage
        engine.log('crimson_web_no_attach', { reason: haftetNicht ? 'attacker_unaffected' : 'no_free_slot_on_attacker', player: gs.players[ownerIdx]?.username });
        return null;
      }
      // Kein Platz zum Anlegen („if possible"): die Attack / der Spell ist trotzdem negiert, die Karte geht in die Ablage. Von Hand, weil
      // `staysFaceUpOnActivation: true` das Aufräumen der Engine abschaltet.
      if (ownerPs && !inst?._ohneZone) engine.zoneEntnehmen(ownerPs, wirtHi, null, CARD_NAME, { art: 'surprise' });
      if (inst) engine._untrackCard(inst.id);   // zuerst abmelden: bucht die Skulltop-Castle-Marke (dann gelöscht statt Ablage)
      engine.legeInStapel(ctx.cardOriginalOwner ?? zonenSeite, 'discard', CARD_NAME);
      engine.log('crimson_web_no_attach', {
        reason: haftetNicht ? 'attacker_unaffected' : 'no_free_slot_on_attacker',
        player: ownerPs?.username,
      });
      engine.sync();
      return negiertAusloeser(ausloeser);
    }

    // Netzschuss aus der eigenen Surprise Zone auf den Angreifer (Als
    // Vorgabe 26.9.; der Typ `crimson_web` hatte bis dahin gar keine
    // Animation). Danach uebernimmt das bleibende Netz am Status
    // `webbed` (`CrimsonWebOverlay` im Client) — es liegt, solange die
    // Karte angelegt bleibt, und blendet beim Abnehmen aus.
    engine._broadcastEvent('play_zone_animation', {
      type: 'crimson_web', owner: attackerOwner,
      heroIdx: attackerHi, zoneSlot: -1,
      von: netzVon,
      bleibt: true, duration: 1500,
    });
    await engine._delay(500);

    // ── Move the Surprise inst from Surprise Zone → attacker's Support Zone ──
    // Splice the card name from the owner's Surprise Zone.
    const ablageVon = ausAblage ? engine.kartenBesitzerVon(inst) : null;
    if (ausAblage) {   // kein Holen aus der Ablage (Sperren gelten nicht): die Surprise löst von dort auf
      const pile = gs.players[ablageVon]?.discardPile || [], vorher = [...engine.cardInstances];
      engine.takeFromPileSync(ablageVon, 'discard', pile.lastIndexOf(CARD_NAME), { source: CARD_NAME, _bypassPileLock: true, _bypassDiscardLock: true, _verwahrungFreigabe: true });
      for (const c of vorher) if (!engine.cardInstances.includes(c)) engine.cardInstances.push(c);   // DIESE Instanz zieht um: die Entnahme hat irgendeine gleichnamige der Ablage abgemeldet
      engine._rueckkehrAustragen(CARD_NAME);
      inst._swagdriRouteToDelete = true;   // „Delete the Surprise afterwards"
    } else if (!inst._ohneZone) engine.zoneEntnehmen(ownerPs, wirtHi, null, CARD_NAME, { art: 'surprise' });   // `_ohneZone`: aus dem Deck (Sabrina)
    delete inst._ohneZone;
    // Push the card name into the attacker's free Support Zone slot.
    engine.zoneEinsetzen(attackerPs, attackerHi, freeSlot, CARD_NAME, { ersetzen: true });

    // Re-anchor the same inst — controller flips to the attacker
    // (so the card renders on their side); owner stays the original
    // caster (so detach routes the card to THEIR discard pile).
    inst.zone = 'support';
    inst.heroIdx = attackerHi;
    inst.zoneSlot = freeSlot;
    inst.controller = attackerOwner;
    inst.faceDown = false;
    inst.counters = inst.counters || {};
    inst.counters._crimsonWebLockedOwner = attackerOwner;
    inst.counters._crimsonWebLockedHeroIdx = attackerHi;

    // Animate the card's flight from Surprise Zone → Support Zone.
    engine._broadcastEvent('play_pile_transfer', {
      owner: zonenSeite, cardName: CARD_NAME,
      fromOwner: ablageVon ?? zonenSeite, toOwner: attackerOwner,
      from: ausAblage ? 'discard' : 'surprise', to: 'support', toHeroIdx: attackerHi, toSlotIdx: freeSlot,
      ...(ausAblage ? {} : { fromHeroIdx: wirtHi }),
    });

    // ── Apply the dedicated `webbed` status (permanent) ──
    // `webbed` doesn't auto-tick — no duration, no expiresAtTurn. It
    // persists until cleansed or until the untangle action fires.
    await engine.addHeroStatus(attackerOwner, attackerHi, 'webbed', {
      permanent: true,
      appliedBy: ownerIdx, sourceName: CARD_NAME,
      festesZiel: true,   // trifft immer den Angreifer (Als Ruling 9.10.) bzw. den gewählten Hero
    });

    engine.log('crimson_web_attached', {
      caster: gs.players[ownerIdx]?.username,
      victim: attackerPs.username,
      victimHero: attackerHero.name,
    });
    engine.sync();
    await engine._delay(300);

    // Negate the triggering Attack/Spell entirely.
    return negiertAusloeser(ausloeser);
  },

  /**
   * Umhaengen (Inheritance Ceremony, 12.10.): das Netz haengt jetzt an einem anderen Helden — `webbed` dort setzen und die Sperre auf ihn umschreiben (am alten Helden hat
   * `onCardLeaveZone` den Status genommen). Besitzer der Karte bleibt der Wirker des Netzes, die Kontrolle (= Seite der Zone) wandert.
   */
  async attachmentMovedToHost(engine, inst, { toOwner, toHeroIdx }) {
    inst.counters = inst.counters || {};
    inst.counters._crimsonWebLockedOwner = toOwner;
    inst.counters._crimsonWebLockedHeroIdx = toHeroIdx;
    const hero = engine.gs.players[toOwner]?.heroes?.[toHeroIdx];
    if (hero?.name && hero.hp > 0 && !hero.statuses?.webbed) {
      await engine.addHeroStatus(toOwner, toHeroIdx, 'webbed', {
        permanent: true,
        appliedBy: inst.owner, sourceName: CARD_NAME,
        festesZiel: true,   // das Netz haengt an genau diesem Helden (Als Ruling 9.10.)
      });
    }
    engine.sync();
  },

  /**
   * "Click on it for a dialogue asking 'Discard 1 card to untangle
   * the Crimson Web?'". Routed through the engine's equipEffect
   * activation path. The locked Hero's controller is the activator
   * (the inst.controller); `bypassHostStatusFilter: true` ensures
   * the Hero's own Webbed silence doesn't block this click.
   */
  // Ruling 2.12.2026: unter Curse of Aging bleibt das Netz liegen — Entwirren nicht angeboten.
  canActivateEquipEffect(ctx) {
    const ps = ctx._engine.gs.players[loeser(ctx._engine, ctx.card)];
    if ((ps?.hand || []).length === 0) return false;
    return !entwirrenGesperrt(ctx._engine, ctx.card);
  },

  async onEquipEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const inst = ctx.card;
    if (!inst || inst.zone !== 'support') return false;
    const activatorPi = loeser(engine, inst);
    const ps = gs.players[activatorPi];
    if (!ps) return false;

    const confirmed = await engine.promptGeneric(activatorPi, {
      type: 'confirm',
      title: CARD_NAME,
      message: `Discard 1 card to untangle the ${CARD_NAME}?`,
      showCard: CARD_NAME,
      confirmLabel: '🕸️ Untangle!',
      cancelLabel: 'No',
      cancellable: true,
    });
    if (!confirmed) return false;
    if (entwirrenGesperrt(engine, inst)) return false;   // Ruling 2.12.2026: unter Curse of Aging bleibt das Netz liegen (keine Kosten)

    // Pay the discard cost. If the activator's hand is empty,
    // they can't pay — return false (HOPT not consumed).
    if ((ps.hand || []).length === 0) return false;
    await engine.actionPromptForceDiscard(activatorPi, 1, {
      title: CARD_NAME, source: CARD_NAME, selfInflicted: true, sourceOwner: engine.kartenBesitzerVon(inst),   // das Netz ist meist eine Karte des Gegners (Skull Necklace)
    });

    await detachCrimsonWeb(engine, inst, 'self_freed');
    return true;
  },

  hooks: {
    /**
     * When the locked hero's `webbed` status is removed (cleanse,
     * lift, …), tear the attached Crimson Web off and send it to
     * its original owner's discard pile.
     *
     * Two hook-fire sites publish ON_STATUS_REMOVED:
     *   • `removeHeroStatus` sets BOTH `ctx.status` and an alias
     *     `ctx.statusName` (legacy).
     *   • `cleanseHeroStatuses` (Beer / Juice / Cure / Coffee / Tea
     *     / Waitress / future cleansers) sets ONLY `ctx.status`.
     * `status` is the canonical field per the comment in
     * `removeHeroStatus`; read it and fall back to `statusName` so
     * either firing path triggers the detach.
     */
    onStatusRemoved: async (ctx) => {
      const removedStatus = ctx.status || ctx.statusName;
      if (removedStatus !== 'webbed') return;
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      if (inst.counters?._crimsonWebDetaching) return;
      const lockedOwner = inst.counters?._crimsonWebLockedOwner;
      const lockedHeroIdx = inst.counters?._crimsonWebLockedHeroIdx;
      if (lockedOwner == null || lockedHeroIdx == null) return;
      // Hero owner is on the hook context as `heroOwner` (set by both
      // `removeHeroStatus` and `cleanseHeroStatuses`); the hero
      // object itself doesn't carry an `.owner` field. Also verify
      // the hero idx matches — defensive against another hero on
      // the same side losing webbed somehow.
      if (ctx.heroOwner !== lockedOwner) return;
      if (ctx.heroIdx !== lockedHeroIdx) return;
      await detachCrimsonWeb(ctx._engine, inst, 'webbed_removed');
    },

    /**
     * Defensive: if Crimson Web is removed from the Support Zone via
     * some other path (destroy / steal / area purge), lift the
     * locked hero's webbed status so the silence doesn't outlive the
     * attachment.
     */
    onCardLeaveZone: async (ctx) => {
      const inst = ctx.card;
      if (!inst) return;
      if (ctx.fromZone !== 'support') return;
      // Nur der Abgang des Netzes SELBST: `ctx.card` ist die lauschende Karte, die gehende steht in `leavingCard` / `_onlyCard`
      // (sonst hob jede Karte, die irgendeine Support Zone verlaesst — auch ein Equip aus Darions Stapel —, den Status auf).
      const gehend = ctx.leavingCard || ctx._onlyCard;
      if (gehend && gehend.id !== inst.id) return;
      const lockedOwner = inst.counters?._crimsonWebLockedOwner;
      const lockedHeroIdx = inst.counters?._crimsonWebLockedHeroIdx;
      if (lockedOwner == null || lockedHeroIdx == null) return;
      if (inst.counters?._crimsonWebDetaching) return;
      const engine = ctx._engine;
      const ps = engine.gs.players[lockedOwner];
      if (getrageneStatus(ps?.heroes?.[lockedHeroIdx]).webbed) {
        inst.counters._crimsonWebDetaching = true;
        try {
          // Ruling 2.12.2026: Aufräumen beim Abgang der Netz-Karte — der Status endet mit ihr, auch unter Curse of Aging (`natuerlichesEnde`).
          await engine.removeHeroStatus(lockedOwner, lockedHeroIdx, 'webbed', { natuerlichesEnde: true });
        } finally {
          delete inst.counters._crimsonWebDetaching;
        }
      }
    },
  },
};
