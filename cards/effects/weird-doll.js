// ═══════════════════════════════════════════
//  CARD EFFECT: "Weird Doll"
//  Artifact (Normal, Cost 0) — Choose an
//  Ability attached to a Hero you control and
//  send it to the discard pile. Delete this
//  card.
//
//  "Heroes you control" includes own heroes AND
//  opponent's heroes you're currently charming
//  (charmedBy === pi). Charmed-from-opponent
//  heroes are skipped if they're immune to all
//  effects (statuses.charmed — Charme 3's own
//  immunity flag — or statuses.immune, the
//  generic one-turn immunity). The check on
//  own heroes is just "still controlled by me"
//  — i.e. NOT charmed by the opponent.
//
//  Removal mirrors Fire Bomb's ability-zone
//  pop: top stack copy is removed, onCardLeaveZone
//  fires, and the card routes to the original
//  owner's discard pile (so a stolen ability,
//  if any, returns to its original owner's pile,
//  not the current zone host's).
//
//  deleteOnUse — Weird Doll itself goes to the
//  deleted pile after resolution per "Delete
//  this card."
// ═══════════════════════════════════════════

const { opponentOfGs } = require('./_opp');
const CARD_NAME = 'Weird Doll';

module.exports = {
  isTargetingArtifact: true,
  deleteOnUse: true,

  // Skip the engine's default 💥 explosion on the picked target — the
  // doll-grow animation we broadcast manually below is the whole show.
  animationType: 'none',

  canActivate(gs, pi, engine) {
    return _enumerateControlledAbilities(gs, pi, engine).length > 0;
  },

  getValidTargets(gs, pi, engine) {
    const out = [];
    for (const ab of _enumerateControlledAbilities(gs, pi, engine)) {
      // Eine Ability in einer SUPPORT-Zone (Xalibur, Cloak of Edge) bekommt Zonen-Typ und eigene ID — sonst
      // kollidiert sie mit der Ability-Zone gleicher Nummer und der Client hebt den falschen Slot hervor (F03-03).
      const id = `${ab.fromSupport ? 'equip' : 'ability'}-${ab.zoneOwner}-${ab.heroIdx}-${ab.slotIdx}`;
      if (ab.fromSupport && out.some(t => t.id === id)) continue;   // Darion: zwei Cloaks im selben Equip-Stapel sind EIN Ziel-Platz (die Wahl trifft die Rückfrage)
      const t = {
        id,
        type: ab.fromSupport ? 'equip' : 'ability',
        fromSupport: !!ab.fromSupport,
        owner: ab.zoneOwner,
        heroIdx: ab.heroIdx,
        slotIdx: ab.slotIdx,
        cardName: ab.cardName,
        level: ab.level, // stufe-ok: Ability-Stapel, kein Spell
      };
      // Darion: im Equip-Stapel liegen auch Karten, die KEINE Ability sind — die Rückfrage „welches Equip?" darf nur die Ability-Karten anbieten (Cloak of Edge).
      if (ab.fromSupport && engine?.collectSupportZoneAbilities) {
        t._erlaubteInstanzen = engine.collectSupportZoneAbilities(ab.zoneOwner, ab.heroIdx).filter(e => e.slotIdx === ab.slotIdx && e.inst).map(e => e.inst.id);
      }
      out.push(t);
    }
    return out;
  },

  targetingConfig: {
    description: 'Choose an Ability attached to one of your Heroes — it will be sent to the discard pile.',
    confirmLabel: '🎎 Send to Discard!',
    confirmClass: 'btn-danger',
    cancellable: true,
    exclusiveTypes: true,
    maxPerType: { ability: 1, equip: 1 },
  },

  validateSelection(selectedIds /*, validTargets */) {
    return Array.isArray(selectedIds) && selectedIds.length === 1;
  },

  async resolve(engine, pi, selectedIds, validTargets) {
    if (!selectedIds || selectedIds.length === 0) return { cancelled: true };
    const target = validTargets.find(t => t.id === selectedIds[0]);
    if (!target || (target.type !== 'ability' && target.type !== 'equip')) return { cancelled: true };

    // Re-validate at resolve time — control / immunity could have
    // shifted between target selection and resolution.
    const stillValid = _enumerateControlledAbilities(engine.gs, pi, engine).some(ab =>
      ab.zoneOwner === target.owner &&
      ab.heroIdx   === target.heroIdx &&
      ab.slotIdx   === target.slotIdx &&
      !!ab.fromSupport === !!target.fromSupport
    );
    if (!stillValid) return { cancelled: true };

    // ── Ability in einer Support Zone: die Karte (bei einem Stapel die oberste Kopie) wandert über den
    // EINEN Brett→Ablage-Weg; die Ability-Zonen bleiben unberührt (F03-03).
    if (target.fromSupport) {
      const eintraege = (engine.collectSupportZoneAbilities?.(target.owner, target.heroIdx) || []).filter(e => e.slotIdx === target.slotIdx);
      // Darion: im Equip-Stapel zaehlt die in der Rückfrage gewählte Ability-Karte (zwei Cloaks), sonst die erste am Platz.
      const gewaehlt = target.cardInstance && eintraege.find(e => e.inst === target.cardInstance);
      const eintrag = gewaehlt || eintraege[0];
      if (!eintrag?.inst || eintrag.inst.zone !== 'support') return { cancelled: true };
      engine._broadcastEvent('play_zone_animation', {
        type: 'weird_doll_grow', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: -1,
      });
      await engine._delay(700);
      const ok = await engine.sendBoardCardToDiscard(eintrag.inst, { source: { name: CARD_NAME, owner: pi } });
      if (!ok) return { cancelled: true };
      engine.log('weird_doll', {
        player:     engine.gs.players[pi]?.username,
        ability:    target.cardName,
        heroOwner:  target.owner,
        heroIdx:    target.heroIdx,
        slot:       target.slotIdx,
      });
      engine.sync();
      return true;
    }

    const zonePs = engine.gs.players[target.owner];
    const zone = (zonePs?.abilityZones?.[target.heroIdx] || [])[target.slotIdx] || [];
    if (zone.length === 0) return { cancelled: true };

    // Doll-grow animation on the host hero (zoneSlot: -1 anchors to
    // the hero portrait, not the ability slot). Plays before the
    // ability vanishes so the visual reads as the doll consuming it.
    engine._broadcastEvent('play_zone_animation', {
      type:     'weird_doll_grow',
      owner:    target.owner,
      heroIdx:  target.heroIdx,
      zoneSlot: -1,
    });
    await engine._delay(700);

    // Leafagami Snake: „When Abilities would be removed from Heroes you control, don't remove them and draw a card for each affected Ability instead" —
    // auch der eigene Abwurf per Weird Doll (wie die Kosten-Wege Barrier of Faith & Co.): die Kopie bleibt liegen, der Kontrolleur der Schlange zieht 1 Karte,
    // die Doll wird trotzdem gelöscht (`deleteOnUse`).
    {
      const kopfName = zone[zone.length - 1];
      const kopfInst = engine.cardInstances.find(c =>
        c.owner === target.owner && c.zone === 'ability' && c.heroIdx === target.heroIdx && c.zoneSlot === target.slotIdx && c.name === kopfName
      );
      if (kopfInst && await engine.abilityEntfernungVerhindert(kopfInst, 'discard', { source: { name: CARD_NAME, owner: pi } })) {
        engine.log('weird_doll', {
          player:     engine.gs.players[pi]?.username,
          ability:    kopfName,
          heroOwner:  target.owner,
          heroIdx:    target.heroIdx,
          slot:       target.slotIdx,
          blocked:    'leafagami_snake',
        });
        engine.sync();
        return true;
      }
    }

    // Pop the top copy off the stack — same convention as Fire Bomb /
    // Magic Amethyst: "send an Ability to discard" removes one copy,
    // not the whole stack.
    const removedName = zone[zone.length - 1];
    // Sparrow: die oberste Kopie ist ein Trank → er wird gelöscht (als Potion), nicht abgelegt.
    const _sparrowTk = engine.sparrowTrankInstanz(target.owner, target.heroIdx, target.slotIdx, removedName);
    if (_sparrowTk) { await engine.sparrowKopieLoeschen(_sparrowTk, { ziel: 'discard', source: CARD_NAME, sourceOwner: pi }); return true; }
    engine.zoneEntnehmen(target.owner, target.heroIdx, target.slotIdx, removedName, { art: 'ability', letzte: true });

    // Locate the instance to fire onCardLeaveZone and route the discard
    // to the ability's ORIGINAL owner (handles stolen / borrowed
    // abilities — same routing Fire Bomb uses).
    const inst = engine.cardInstances.find(c =>
      c.owner    === target.owner   &&
      c.zone     === 'ability'      &&
      c.heroIdx  === target.heroIdx &&
      c.zoneSlot === target.slotIdx &&
      c.name     === removedName
    );
    // ★ 28.8., Als Befund: ohne diesen Vorab-Flug ist die Karte in dem
    // Moment UNSICHTBAR, in dem sie die Zone verlaesst — bis der
    // Diff-Animator ihren Weg zeichnet. Der Vorab-Flug ist genau das,
    // was sie in diesem Moment zeigt (Lehre vom 18.8., in
    // `actionDestroyCard` woertlich kommentiert), und er meldet den
    // Namen im Unterdrueckungs-Eimer des Clients an, sodass kein
    // zweiter Flug daneben laeuft.
    engine._broadcastEvent('play_pile_transfer', {
      owner: target.owner, fromOwner: target.owner, toOwner: inst?.originalOwner ?? target.owner,   // vom Platz der Ability zum Stapel ihres Besitzers
      cardName: removedName, from: 'ability', to: 'discard',
      fromHeroIdx: target.heroIdx, fromSlotIdx: target.slotIdx,
    });
    if (inst) {
      await engine.runHooks('onCardLeaveZone', {
        _onlyCard:   inst,
        card:        inst,
        fromZone:    'ability',
        fromHeroIdx: target.heroIdx,
      });
      engine._untrackCard(inst.id);   // bucht die Skulltop-Castle-Marke (dann gelöscht statt Ablage)
      const discardPs = engine.gs.players[inst.originalOwner];
      engine.legeInStapel(discardPs || zonePs, 'discard', removedName);
    } else {
      engine.legeInStapel(zonePs, 'discard', removedName);
    }

    engine.log('weird_doll', {
      player:     engine.gs.players[pi]?.username,
      ability:    removedName,
      heroOwner:  target.owner,
      heroIdx:    target.heroIdx,
      slot:       target.slotIdx,
    });
    engine.sync();
    return true;
  },
};

// ─── Helpers ────────────────────────────────

/**
 * Enumerate every ability zone whose host hero is currently controlled
 * by `pi`. "Controlled" means:
 *   • Own hero NOT being charmed away by the opponent, OR
 *   • Opponent's hero we are currently charming (charmedBy === pi),
 *     provided that hero is not made immune to all effects
 *     (statuses.charmed from Charme 3).
 *
 * Dead heroes are kept in the set: abilities persist on a hero's sheet
 * after KO and remain legitimate targets, matching Fire Bomb.
 *
 * Returns: [{ zoneOwner, heroIdx, slotIdx, cardName, level }]
 */
function _enumerateControlledAbilities(gs, pi, engine) {
  const out = [];
  const oi  = opponentOfGs(gs, pi);

  const myPs = gs.players[pi];
  if (myPs) {
    for (let hi = 0; hi < (myPs.heroes || []).length; hi++) {
      const h = myPs.heroes[hi];
      if (!h?.name) continue;
      // Own hero charmed away by the opponent — they currently control it.
      if ((h.charmedBy ?? h.permaControlBy ?? pi) !== pi) continue;
      _pushHeroAbilities(myPs, hi, pi, out, engine);
    }
  }

  const ops = gs.players[oi];
  if (ops) {
    for (let hi = 0; hi < (ops.heroes || []).length; hi++) {
      const h = ops.heroes[hi];
      if (!h?.name) continue;
      if (h.charmedBy !== pi) continue;
      // Charme 3 sets statuses.charmed → "immune to all effects". (`immune` = nur der Puffer nach Freeze/Stun, kein Schutz davor.)
      if (h.statuses?.charmed) continue;
      _pushHeroAbilities(ops, hi, oi, out, engine);
    }
  }

  return out;
}

function _pushHeroAbilities(playerState, heroIdx, zoneOwner, out, engine) {
  // Karten, die in einer SUPPORT-Zone liegen, dort aber als Ability
  // zaehlen (Cloak of Edge) — zentral ueber den Sammler, damit
  // kuenftige Sonderfaelle automatisch mitkommen (Als Ruling 5.8.).
  for (const t of (engine?.collectSupportZoneAbilities?.(zoneOwner, heroIdx) || [])) {
    out.push({ zoneOwner, heroIdx, slotIdx: t.slotIdx, cardName: t.cardName, level: 1, fromSupport: true });
  }
  const zones = playerState.abilityZones?.[heroIdx] || [];
  for (let zi = 0; zi < zones.length; zi++) {
    const slot = zones[zi] || [];
    if (slot.length === 0) continue;
    out.push({
      zoneOwner,
      heroIdx,
      slotIdx:  zi,
      cardName: slot[slot.length - 1],
      level:    slot.length,
    });
  }
}
