// ═══════════════════════════════════════════
//  CARD EFFECT: "Fire Bomb"
//  Potion — Destroy 1 Ability on the board
//  OR any number of Equip Artifacts.
//  Potion goes to deleted pile after use.
//  Destroyed cards go to discard pile.
// ═══════════════════════════════════════════
const { loadCardEffect } = require('./_loader');
const { getCardDB: _getCardDB } = require('./_card-db');

module.exports = {
  isPotion: true,

  /** Check if this potion can be activated (valid targets exist). */
  canActivate(gs, playerIdx) {
    return this.getValidTargets(gs, playerIdx).length > 0;
  },

  /** Compute all valid targets on the board. */
  getValidTargets(gs, playerIdx, engineArg) {
    const targets = [];
    const cardDB = _getCardDB();
    // `getValidTargets` bekommt die Engine nicht immer mit — Fallback
    // ueber die Referenz am Spielzustand (gleiche Konvention wie
    // Capture Net).
    const engine = engineArg || gs._engineRef || null;
    for (let pi = 0; pi < gs.players.length; pi++) {
      const ps = gs.players[pi];
      // First-turn protection: (ehemals) cannot target opponent's abilities for removal.
      // ★ Spielgestalter-Entscheidung 16.11.2026: ÜBERHOLT — die Abilities des Erste-Runden-Geschuetzten sind waehlbar, das Zerstoeren verpufft (`actionDestroyCard`: `destroy_blocked`).
      const isOpponentProtected = false;

      // Abilities — any non-empty ability zone, INCLUDING dead heroes'
      // zones. Per card text, Fire Bomb can target any Hero's Ability,
      // alive or not. The dead-hero exclusion was a bug; abilities
      // remain on a hero's sheet after death and stay legal Fire Bomb
      // targets (their slot still fills the board, future revives
      // restore them with the abilities, etc.). Empty hero slots
      // (no name) are still skipped — there's nothing to target.
      if (!isOpponentProtected) {
        for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
          if (!ps.heroes[hi]?.name) continue;
          for (let zi = 0; zi < (ps.abilityZones[hi] || []).length; zi++) {
            const cards = (ps.abilityZones[hi] || [])[zi] || [];
            if (cards.length > 0) {
              targets.push({
                id: `ability-${pi}-${hi}-${zi}`,
                type: 'ability',
                owner: pi,
                heroIdx: hi,
                slotIdx: zi,
                cardName: cards[cards.length - 1],
                level: cards.length,
              });
            }
          }
        }
        // Karten, die in einer SUPPORT-Zone liegen, dort aber als Ability
        // zaehlen (Cloak of Edge) — zentral ueber den Sammler, damit
        // kuenftige Sonderfaelle automatisch mitkommen (Als Ruling 5.8.).
        for (const t of (engine?.getAbilityTargets?.(pi) || [])) {
          if (t.zoneKind !== 'support') continue;
          // Darion: liegt die Ability-Karte (Cloak of Edge) in einem Equip-Stapel, darf die Rückfrage „welches Equip?" nur die Ability-Karten anbieten.
          if (t.cardInstance) t._erlaubteInstanzen = (engine.collectSupportZoneAbilities?.(pi, t.heroIdx) || []).filter(e => e.slotIdx === t.slotIdx && e.inst).map(e => e.inst.id);
          targets.push(t);
        }
      }
      // „Artifacts on the board EQUIPPED to any Heroes": ausgerüstete Artifacts und Heroes in Support Zones (Initiation Ritual) — keine Artifact-Creatures
      // (Spielgestalter 23.12.2026: „die Karte sagt ausdrücklich equipped", wie Disarm).
      for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
        if (!ps.heroes[hi]?.name) continue;   // auch besiegte Heroes, wie bei den Abilities oben und bei Disarm („equipped to any Heroes")
        for (let zi = 0; zi < (ps.supportZones[hi] || []).length; zi++) {
          const cards = (ps.supportZones[hi] || [])[zi] || [];
          if (engine?.platzVerdeckt?.(pi, hi, zi)) continue;   // verdeckt: keine Identität
          for (const cardName of cards) {
            const script = loadCardEffect(cardName);
            const cd = cardDB[cardName];
            // Zaehlt hier als Ability -> wurde oben schon als
            // Ability-Ziel erfasst, nicht doppelt aufnehmen.
            if (engine?.countsAsAbilityInZone?.(cardName, { zone: 'support' })) continue;
            const isEquip = script?.isEquip
              || (cd && (cd.subtype || '').toLowerCase() === 'equipment')
              || (cd && (cd.cardType === 'Hero' || cd.cardType === 'Ascended Hero'));
            if (isEquip) {
              targets.push({
                id: `equip-${pi}-${hi}-${zi}-${cardName}`,
                type: 'equip',
                owner: pi,
                heroIdx: hi,
                slotIdx: zi,
                cardName,
              });
            }
          }
        }
      }
    }
    return targets;
  },

  /** Targeting UI configuration (sent to frontend). */
  targetingConfig: {
    description: 'Select 1 Ability or any number of Equip Artifacts to destroy.',
    confirmLabel: 'Destroy!',
    confirmClass: 'btn-danger',
    exclusiveTypes: true, // Can't mix ability and equip selections
    maxPerType: { ability: 1, equip: Infinity },
  },

  /** Validate the player's selection. */
  validateSelection(selected, validTargets) {
    if (!selected || selected.length === 0) return false;
    // All selected must be valid
    const validIds = new Set(validTargets.map(t => t.id));
    if (!selected.every(id => validIds.has(id))) return false;
    // Check exclusive types
    const selectedTargets = selected.map(id => validTargets.find(t => t.id === id));
    const types = new Set(selectedTargets.map(t => t.type));
    if (types.size > 1) return false; // Can't mix
    // Check max per type
    if (types.has('ability') && selected.length > 1) return false;
    return true;
  },

  /** Resolve the effect — destroy selected targets. */
  async resolve(engine, playerIdx, selectedIds, validTargets) {
    // Gegnerseite zuerst: negiert Enhanced Guard Dog die Bombe, ist noch keine eigene Karte gefallen.
    const targets = selectedIds.map(id => validTargets.find(t => t.id === id)).filter(Boolean)
      .sort((a, b) => (a.owner === playerIdx ? 1 : 0) - (b.owner === playerIdx ? 1 : 0));
    const quelle = { name: 'Fire Bomb', owner: playerIdx };
    const negiertVor = engine.zerstoerungenNegiert;
    // Darion: bei einem Stapel hat die Rueckfrage die Karte gewaehlt (`t.cardInstance`). Mehrfachwahl in einem Stapel: `gewaehlteInstanzen` liefert alle gewaehlten Karten dieses Platzes.
    const equipInsts = (t) => (t.cardInstance && t.cardInstance.zone === 'support' && t.cardInstance.heroIdx === t.heroIdx && t.cardInstance.zoneSlot === t.slotIdx && t.cardInstance.name === t.cardName)
      ? engine.gewaehlteInstanzen(t)
      : [engine.cardInstances.find(c =>
        c.zone === 'support' && engine.physicalSide(c) === t.owner && c.heroIdx === t.heroIdx && c.zoneSlot === t.slotIdx && c.name === t.cardName
      )].filter(Boolean);
    const opfer = new Map(targets.filter(t => t.type === 'equip').map(t => [t, equipInsts(t)]));

    const abgaenge = [...opfer.values()].flat();
    engine.beginDestroyScope(targets.length, null, { jeSeite: abgaenge });
    try {
    await engine.gemeinsamerAbgang(abgaenge, async () => {
    for (const t of targets) {
      if (engine.zerstoerungenNegiert > negiertVor) break;   // Enhanced Guard Dog: „Negate that card" — die übrigen Karten bleiben
      const ps = engine.gs.players[t.owner];
      if (t.type === 'ability') {
        // Remove one copy from the ability zone stack
        const zone = (ps.abilityZones[t.heroIdx] || [])[t.slotIdx] || [];
        if (zone.length > 0) {
          // Leafagami Snake: „When Abilities would be removed from Heroes you control, don't remove them and draw a card for each affected Ability instead" —
          // die oberste Kopie bleibt liegen, der Kontrolleur der Schlange zieht 1 Karte (der Trank ist trotzdem verbraucht).
          const _kopf = zone[zone.length - 1];
          const _kopfInst = engine.cardInstances.find(c =>
            c.owner === t.owner && c.zone === 'ability' && c.heroIdx === t.heroIdx && c.zoneSlot === t.slotIdx && c.name === _kopf
          );
          if (_kopfInst && await engine.abilityEntfernungVerhindert(_kopfInst, 'discard', { source: { name: 'Fire Bomb', owner: playerIdx } })) {
            engine.log('destroy_blocked', { card: _kopf, by: 'Fire Bomb', reason: 'leafagami_snake' });
            continue;
          }
          // Sparrow: die oberste Kopie ist ein Trank → er wird gelöscht (als Potion), nicht abgelegt.
          const _sparrowTk = engine.sparrowTrankInstanz(t.owner, t.heroIdx, t.slotIdx, _kopf);
          if (_sparrowTk) { await engine.sparrowKopieLoeschen(_sparrowTk, { ziel: 'discard', source: 'Fire Bomb', sourceOwner: playerIdx }); engine.log('destroy', { card: _kopf, by: 'Fire Bomb' }); continue; }
          // Enhanced Guard Dog: diese eine Ability ginge in die Ablage (dieser Zweig entfernt sie von Hand, also hier fragen)
          if (_kopfInst && await engine._checkDestroyReactions(_kopfInst.controller ?? t.owner, _kopf, quelle, { sourceName: 'Fire Bomb', victimZone: 'ability', victimInst: _kopfInst })) continue;
          engine.zoneEntnehmen(ps, t.heroIdx, t.slotIdx, _kopf, { art: 'ability', letzte: true });   // Remove top copy
          const removed = _kopf;
          // Find and fire leave hook on the card instance
          const inst = engine.cardInstances.find(c =>
            c.owner === t.owner && c.zone === 'ability' && c.heroIdx === t.heroIdx && c.zoneSlot === t.slotIdx && c.name === removed
          );
          // ★ 28.8.: derselbe fehlende Vorab-Flug wie im Equip-Zweig
          // darunter. Der laeuft inzwischen ueber `actionDestroyCard`
          // und bekommt ihn dort geschenkt; dieser Zweig entfernt die
          // Ability weiterhin von Hand, also hier ausdruecklich.
          engine._broadcastEvent('play_pile_transfer', {
            owner: t.owner, fromOwner: t.owner, toOwner: inst?.originalOwner ?? t.owner,   // vom Platz der Ability zum Stapel ihres Besitzers
            cardName: removed, from: 'ability', to: 'discard',
            fromHeroIdx: t.heroIdx, fromSlotIdx: t.slotIdx,
          });
          if (inst) {
            await engine.runHooks('onCardLeaveZone', { _onlyCard: inst, card: inst, fromZone: 'ability', fromHeroIdx: t.heroIdx });
            engine._untrackCard(inst.id);   // bucht die Skulltop-Castle-Marke (dann gelöscht statt Ablage)
            const fbDiscardPs = engine.gs.players[inst.originalOwner];
            if (fbDiscardPs) engine.legeInStapel(fbDiscardPs, 'discard', removed);
          } else {
            engine.legeInStapel(ps, 'discard', removed);
          }
          engine.log('destroy', { card: removed, by: 'Fire Bomb' });
        }
      } else if (t.type === 'equip') {
        // Remove equip from support zone — fires onCardLeaveZone
        for (const inst of opfer.get(t)) {
          if (inst.zone !== 'support') continue;
          // ★ Als Befund 28.8.: hier stand eine HANDGESCHRIEBENE
          // Entfernung — Zone splicen, Namen in die Ablage schieben,
          // Instanz aus `cardInstances` filtern. Zwei Folgen:
          //
          //  ① Der VORAB-FLUG fiel aus. `actionDestroyCard` sendet vor
          //     dem Umzug ein `play_pile_transfer`, und genau das ist
          //     es, was die Karte in dem Moment zeigt, in dem sie vom
          //     Brett verschwindet. Ohne ihn war sie unsichtbar, bis
          //     der Diff-Animator ihren Flug begann — derselbe Befund
          //     wie am 18.8. bei Trial of Dominance, im Kommentar dort
          //     woertlich festgehalten.
          //  ② Kein Hook bekam die Entfernung mit. Die Gestalt von
          //     „???, the Shapeshifter" blieb deshalb bestehen, obwohl
          //     ihr Traeger weg war.
          //
          // Der Gate-Check darueber ist damit doppelt (actionDestroyCard
          // macht ihn selbst) — deshalb `ignoreGateShield`, sonst
          // liefe das Fenster zweimal.
          await engine.actionDestroyCard(quelle, inst, { ignoreGateShield: true, sourceName: 'Fire Bomb' });
          if (inst.zone !== 'support') engine.log('destroy', { card: inst.name, by: 'Fire Bomb' });
        }
      }
    }
    });
    } finally { engine.endDestroyScope(); }
  },
};
