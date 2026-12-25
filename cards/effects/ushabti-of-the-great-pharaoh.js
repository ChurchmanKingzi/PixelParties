// ═══════════════════════════════════════════
//  CARD EFFECT: "Ushabti of the Great Pharaoh"
//  Artifact — Move a Creature to its Hero's
//  Surprise Zone face-down. Owner may summon
//  it as an additional action on future turns.
//
//  ★ Ruling 2.12.2026 (Spielgestalter): „Ushabti-Kreaturen gelten ebenfalls als Surprise" — solange die eingelagerte Kreatur verdeckt liegt
//  (`ushabtiPlaced`), zählen/wählen/entfernen/opfern Surprise-Effekte sie (`engine.zaehltAlsSurprise`, `engine.istUshabtiVerdeckt`). Als Surprise
//  aktiviert wird sie nur, wenn sie selbst eine Surprise ist (`engine.alsSurpriseAktivierbar`); ihr Beschwören über diese Karte bleibt unberührt.
// ═══════════════════════════════════════════

const { hasCardType, ZONES } = require('./_hooks');
const { getCardDB } = require('./_card-db');

module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  canActivate(gs, playerIdx, engine) {
    // Spielgestalter-Entscheidung 17.11.2026 (Arcane Eyes): das Einsargen IST das Setzen einer Surprise — unter wirksamen Arcane Eyes des Gegners ist die Karte
    // gesperrt (ausgegraut, bleibt auf der Hand, kein Gold) statt nach der Zielwahl wirkungslos verbraucht zu werden.
    if (engine && engine.surprisesLockedFor(playerIdx)) return false;
    return _getEligibleCreatures(gs, engine || null, playerIdx).some(t => !engine || !engine.kreaturWahlGesperrt(t.cardInstance, playerIdx));   // Thicket & Co.: nicht wählbar
  },

  async resolve(engine, playerIdx, selectedTargets, targetIds) {
    const gs = engine.gs;
    const pi = playerIdx;

    if (engine.surprisesLockedFor(pi)) return { cancelled: true };   // Arcane Eyes erst in der Auflösung wirksam geworden: nichts bezahlt, Karte bleibt
    const targets = _getEligibleCreatures(gs, engine, pi);
    if (targets.length === 0) return false;

    const selectedIds = await engine.promptEffectTarget(pi, targets, {
      title: 'Ushabti of the Great Pharaoh',
      description: "Choose a Creature to place face-down into its Hero's Surprise Zone.",
      confirmLabel: '🏺 Entomb',
      cancellable: true,
      maxTotal: 1,
    });

    // Player cancelled the target prompt — abort the activation entirely so
    // doUseArtifactEffect skips the hand-splice / gold-charge / discard
    // disposition (the `cancelled: true` flag is the documented contract).
    if (!selectedIds || selectedIds.length === 0) return { cancelled: true };

    const target = targets.find(t => t.id === selectedIds[0]);
    if (!target) return false;

    const cardName = target.cardName;
    // Robustheit: Zwischen Target-Pick und Resolve kann die Kreatur
    // verschwinden (Reaction/Surprise des Gegners feuert auf den Play
    // und tötet das Ziel). Ohne Guard splicete der Code den NAMEN
    // trotzdem aus der Support-Zone (Geister-Instanz, korrupter
    // Boardzustand mit Folgefehler-Flut) und crashte dann bei
    // `inst.zone = …` ("Cannot set properties of undefined").
    const inst = target.cardInstance || engine.cardInstances.find(c =>
      c.zone === 'support' && engine.physicalSide(c) === target.owner   // A08-16: Brettseite, nicht Besitzer/Kontrolleur
      && c.heroIdx === target.heroIdx && c.zoneSlot === target.slotIdx
      && c.name === cardName);
    if (!inst || inst.zone !== 'support') return false; // sauber abbrechen — VOR jeder Mutation
    const heroOwner = target.owner;
    const heroIdx = target.heroIdx;
    const slotIdx = target.slotIdx;
    const ps = gs.players[heroOwner];
    if (engine.surprisesLockedFor(pi)) return false;   // Arcane Eyes (Welle 72): der Gegner kontrolliert wirksame Augen — keine Surprise setzen

    if ((ps.surpriseZones?.[heroIdx] || []).length > 0) return false;

    const torSeite = engine.torSeite(inst, heroOwner);   // Defending the Gate: wessen Hero die Zone gehoert
    await engine._triggerGateCheck(torSeite, 'Ushabti of the Great Pharaoh', pi);
    if (engine._isGateShielded(torSeite, pi)) return false;
    // W71b (Al, 25.10.2026): das Verschwinden der Kreatur in die Surprise Zone ist ein Effekt auf sie — Schutzfenster (Cool Rescuer Monia & Co.), NACH dem Tor, VOR der ersten Änderung.
    if (!(await engine.kreaturBetroffen(inst, 'move', { name: 'Ushabti of the Great Pharaoh', owner: pi }, { sourceOwner: pi, detail: 'entomb' }))) return false;

    engine._broadcastEvent('play_zone_animation', {
      type: 'sand_reset', owner: heroOwner, heroIdx, zoneSlot: slotIdx,
    });
    engine._broadcastEvent('creature_zone_move', { owner: heroOwner, heroIdx, zoneSlot: slotIdx });
    await engine._delay(500);

    engine.zoneEntnehmen(ps, heroIdx, slotIdx, cardName);

    await engine.runHooks('onCardLeaveZone', {
      card: inst, leavingCard: inst,
      fromZone: 'support', fromHeroIdx: heroIdx, toZone: 'surprise',   // bleibt auf dem Brett: kein Abgang für Homecoming
      _skipReactionCheck: true,
    });

    engine.zoneEinsetzen(ps, heroIdx, null, cardName, { art: 'surprise', ersetzen: true });

    inst.zone = ZONES.SURPRISE;
    inst.heroIdx = heroIdx;
    inst.zoneSlot = 0;
    inst.faceDown = true;
    inst.knownToOpponent = true;
    // Al (Ruling 26.10.): eine eingelagerte Kreatur ist keine Kreatur auf dem Feld mehr — Schaden und Status wandern NICHT mit, sie kommt frisch zurück (volle HP, keine Status),
    // genau wie beim Zurücksetzen der Camel-/PACMAN-Kreaturen (`_resetCreatureForSurpriseZone`). VOR dem Setzen der Ushabti-Marken: der gemeinsame Reset räumt sie ab (B1/S5).
    engine._resetCreatureForSurpriseZone(inst);
    if (inst.counters?._moanaCreature) { delete inst.counters._moanaCreature; delete inst.counters._cardDataOverride; }   // Moana weckt sie beim Beschwören neu (server.js `summon_ushabti`)
    inst.ushabtiPlaced = true;
    inst.ushabtiTurn = gs.turn || 0;
    // W16d (A08-17): die Surprise Zone gehört zur SEITE des Helden (`heroOwner`) – bei einer seitenfremd beschworenen Kreatur
    // (Plant Golem: Besitzer 0, steht auf Seite 1) ist das nicht `inst.owner`. Der Beschwörungsweg (server.js) liest diese Seite.
    inst.ushabtiSide = heroOwner;

    engine.log('ushabti_entomb', { card: cardName, player: ps.username, hero: ps.heroes?.[heroIdx]?.name });

    await engine.runHooks('onCardEnterZone', {
      enteringCard: inst, toZone: 'surprise', toHeroIdx: heroIdx,
      _skipReactionCheck: true,
    });

    engine.sync();
    await engine._delay(200);
    return true;
  },
};

function _getEligibleCreatures(gs, engine, wer) {
  const targets = [];
  let cardDB;
  // `getCardDB` nimmt die Engine-DB, wenn eine Engine da ist, und faellt
  // sonst auf den modulweiten Cache zurueck. Vorher stand hier ein
  // Inline-Parser OHNE Cache: jeder engine-lose Aufruf las die 0,83-MB-Datei
  // neu von Platte. Aktuell reichen alle Live-Aufrufer eine Engine durch,
  // die Falle war also kalt — jetzt ist sie ganz weg.
  try { cardDB = getCardDB(engine); } catch { return []; }

  for (let pi = 0; pi < gs.players.length; pi++) {
    const ps = gs.players[pi];
    if (!ps) continue;
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      const hero = ps.heroes[hi];
      if (!hero?.name) continue;   // auch an einem besiegten Hero (Spielgestalter 23.12.2026)
      if ((ps.surpriseZones?.[hi] || []).length > 0) continue;

      for (let si = 0; si < (ps.supportZones[hi] || []).length; si++) {
        const slot = (ps.supportZones[hi] || [])[si] || [];
        if (slot.length === 0) continue;
        const cardName = slot[0];
        const cd = cardDB[cardName];
        // Auch ein Artifact/Spell, das durch Tempeste Moana als Creature zählt (Spielgestalter 23.12.2026: „choose any Creature").
        const alsCreature = !!engine?.cardInstances.some(c => c.counters?._moanaCreature && c.zone === 'support' && c.name === cardName
          && engine.physicalSide(c) === pi && c.heroIdx === hi && c.zoneSlot === si);
        if (!cd || (!hasCardType(cd, 'Creature') && !alsCreature)) continue;

        if (engine) {
          const inst = engine.cardInstances.find(c =>
            c.zone === 'support' && engine.physicalSide(c) === pi && c.heroIdx === hi && c.zoneSlot === si && c.name === cardName
          );
          if (inst?.faceDown) continue;
          if (inst && (inst.counters?.immovable || engine.isOmniImmune?.(inst, wer))) continue;   // Cardinal Beasts: „unaffected by all cards and effects"
          targets.push({
            id: `equip-${pi}-${hi}-${si}`,
            type: 'equip',
            owner: pi,
            heroIdx: hi,
            slotIdx: si,
            cardName,
            cardInstance: inst,
          });
        } else {
          targets.push({ id: `equip-${pi}-${hi}-${si}` });
        }
      }
    }
  }

  return targets;
}
