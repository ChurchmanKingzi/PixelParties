// ═══════════════════════════════════════════
//  CARD EFFECT: "Initiation Ritual"
//  Artifact (Normal, 8 Gold)
//
//  Choose a dead Hero you control that wasn't
//  defeated this turn. Equip it to a living
//  Hero's free Support Zone. The living Hero
//  gains all effects of the equipped Hero.
//
//  The equipped Hero is treated as an Equipment
//  Artifact (susceptible to destruction).
//
//  The dead Hero's original zone is orphaned:
//  - Hero slot cleared (name, HP, stats removed)
//  - All cards in its Ability Zones → DELETED (W16e, Text "deleting");
//    Ability-type cards in its Support Zones (Xal, Xalibur) → ALSO DELETED
//    (24.10.2026, Al: "Alle Abilities des Helden werden gelöscht, egal aus welcher Zone")
//  - Creatures/other cards stay
//
//  Revival cannot target heroes with empty slots.
// ═══════════════════════════════════════════

// ─── HELPERS ─────────────────────────────

// W28a (Al, 21.10.2026: „'you control' = aktuelle Kontrolle, nicht Besitzer"): ein an den Gegner abgegebener eigener Held (Charme-Marke / dauerhafte Uebernahme —
// Spiegel von `engine.heroSideOf`) ist KEIN „Hero you control". Ein uebernommener Gegnerheld bleibt hier ausgenommen: das Ankleben des Helden als „Artifact" in die
// Support Zone eines anderen Helden und das Loeschen seiner Zonen arbeitet ueber die EIGENE Spalte (gemeldet, nicht umgebaut).
const kontrolliertVon = (hero, pi) => (hero.charmedBy ?? hero.permaControlBy ?? pi) === pi;

/** Get dead heroes NOT killed this turn. */
function getDeadHeroes(gs, pi) {
  const ps = gs.players[pi];
  const result = [];
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const hero = ps.heroes[hi];
    if (!hero?.name) continue;       // Empty slot
    if (!kontrolliertVon(hero, pi)) continue;   // W28a: abgegeben
    if (hero.hp > 0) continue;       // Alive
    if (hero.diedOnTurn === gs.turn) continue; // Died this turn
    result.push({ heroIdx: hi, heroName: hero.name });
  }
  return result;
}

/**
 * Die Plaetze, in die der Gefallene `deadName` bei Held `hi` angelegt werden kann: freie Basis-Zonen — bei einem Held mit Equip-Stapel (Darion: „All Artifacts equipped
 * to this Hero share 1 Support Zone") ausschliesslich der Stapel (der angelegte Held ist ein Equip-Artifact, braucht dort keine freie Zone).
 */
function freieZonen(ps, hi, engine, pi, deadName) {
  const pflicht = engine && deadName ? engine.equipPflichtPlatz(pi, hi, deadName) : -1;
  if (pflicht >= 0) return [pflicht];
  const out = [];
  for (let si = 0; si < 3; si++) {
    if (((ps.supportZones[hi] || [])[si] || []).length === 0) out.push(si);
  }
  return out;
}

/** Get living heroes with at least 1 free base Support Zone (Darion: oder einem Equip-Stapel). */
function getLivingHeroesWithFreeZone(ps, pi, engine = null, deadName = null) {
  const result = [];
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const hero = ps.heroes[hi];
    if (!hero?.name || hero.hp <= 0) continue;
    if (pi != null && !kontrolliertVon(hero, pi)) continue;   // W28a: abgegeben
    const frei = freieZonen(ps, hi, engine, pi, deadName);
    if (frei.length > 0) result.push({ heroIdx: hi, heroName: hero.name, freeSlot: frei[0] });
  }
  return result;
}

// ─── MODULE EXPORTS ──────────────────────

const { hasCardType } = require('./_hooks');

module.exports = {
  isTargetingArtifact: true,

  canActivate(gs, pi, engine) {
    const dead = getDeadHeroes(gs, pi);
    if (dead.length === 0) return false;
    const eng = engine || gs._engineRef || null;
    return getLivingHeroesWithFreeZone(gs.players[pi], pi, eng, dead[0].heroName).length > 0;
  },

  getValidTargets(gs, pi) {
    return getDeadHeroes(gs, pi).map(d => ({
      id: `hero-${pi}-${d.heroIdx}`,
      type: 'hero',
      owner: pi,
      heroIdx: d.heroIdx,
      cardName: d.heroName,
    }));
  },

  targetingConfig: {
    description: 'Select a defeated Hero to equip to a living Hero.',
    confirmLabel: '🔮 Begin Ritual!',
    confirmClass: 'btn-danger',
    cancellable: true,
    greenSelect: true,
    exclusiveTypes: true,
    maxPerType: { hero: 1 },
  },

  validateSelection: (selectedIds) => selectedIds && selectedIds.length === 1,

  animationType: 'none',

  resolve: async (engine, pi, selectedIds, validTargets) => {
    if (!selectedIds || selectedIds.length === 0) return { aborted: true };

    const target = validTargets.find(t => t.id === selectedIds[0]);
    if (!target) return { aborted: true };

    const gs = engine.gs;
    const ps = gs.players[pi];
    const deadHeroIdx = target.heroIdx;
    const deadHero = ps.heroes[deadHeroIdx];
    if (!deadHero?.name) return { aborted: true };

    const deadHeroName = deadHero.name;

    // ── Select living hero with free zone ──
    const livingOptions = getLivingHeroesWithFreeZone(ps, pi, engine, deadHeroName);
    if (livingOptions.length === 0) return { aborted: true };

    let livingHeroIdx, targetSlot;
    if (livingOptions.length === 1) {
      livingHeroIdx = livingOptions[0].heroIdx;
      targetSlot = livingOptions[0].freeSlot;
    } else {
      // Build both hero and zone targets (like Gift of Coolness)
      const targets2 = [];
      for (const opt of livingOptions) {
        for (const si of freieZonen(ps, opt.heroIdx, engine, pi, deadHeroName)) {   // Darion: nur der Equip-Stapel
          targets2.push({
            id: `equip-${pi}-${opt.heroIdx}-${si}`,
            type: 'equip', owner: pi,
            heroIdx: opt.heroIdx, slotIdx: si, cardName: '',
            _eigeneStapelWahl: true,   // Darion: Zielplatz (auch der Equip-Stapel) — keine Rueckfrage „welches Equip?"
          });
        }
        targets2.push({
          id: `hero-${pi}-${opt.heroIdx}`,
          type: 'hero', owner: pi,
          heroIdx: opt.heroIdx, cardName: opt.heroName,
        });
      }

      const picked = await engine.promptEffectTarget(pi, targets2, {
        maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
        title: 'Initiation Ritual — Placement',
        description: `Choose a living Hero to equip ${deadHeroName} to.`,
        confirmLabel: '🔮 Equip!',
        confirmClass: 'btn-danger',
        cancellable: false,
        exclusiveTypes: false,
        maxPerType: { hero: 1, equip: 1 },
        greenSelect: true,
      });

      if (!picked || picked.length === 0) return { aborted: true };
      const pickedTarget = targets2.find(t => t.id === picked[0]);
      if (!pickedTarget) return { aborted: true };

      if (pickedTarget.type === 'equip') {
        livingHeroIdx = pickedTarget.heroIdx;
        targetSlot = pickedTarget.slotIdx;
      } else {
        livingHeroIdx = pickedTarget.heroIdx;
        const opt = livingOptions.find(o => o.heroIdx === livingHeroIdx);
        targetSlot = opt ? opt.freeSlot : 0;
      }
    }

    const livingHero = ps.heroes[livingHeroIdx];
    if (!livingHero?.name || livingHero.hp <= 0 || targetSlot === undefined) return { aborted: true };

    // ★ W15a (Al, R3 und Regel W14a Q5): das Anlegen des gefallenen Helden ist ein Effekt auf den lebenden Helden — Resistance fängt ihn ab (vor jeder Kartenbewegung;
    // der Gefallene bleibt, wo er ist, seine Ability Zones werden nicht geleert). Der Artefakt-Einsatz ist gespielt.
    if (await engine.heroNonDamageEffectBlocked(pi, livingHeroIdx, 'equip', { sourceOwner: pi, source: 'Initiation Ritual' })) {
      engine.log('initiation_ritual_blocked', { player: ps.username, hero: livingHero.name, equipped: deadHeroName });
      engine.sync();
      return true;
    }

    // ── Animation: card transfer from dead hero zone to support zone ──
    engine._broadcastEvent('play_card_transfer', {
      sourceOwner: pi, sourceHeroIdx: deadHeroIdx, sourceZoneSlot: -1,
      targetOwner: pi, targetHeroIdx: livingHeroIdx, targetZoneSlot: targetSlot,
      cardName: deadHeroName, duration: 1400, particles: 'holy_revival',
    });

    // Wait for transfer animation to mostly complete before changing state
    await engine._delay(1200);

    // ── Discard all Ability-type cards from the dead Hero's zones ──
    const cardDB = engine._getCardDB();

    // Ability Zones
    const abZones = ps.abilityZones[deadHeroIdx] || [];
    for (let zi = 0; zi < abZones.length; zi++) {
      const slot = abZones[zi] || [];
      while (slot.length > 0) {
        const cardName = slot[slot.length - 1];
        engine.zoneEntnehmen(ps, deadHeroIdx, zi, cardName, { art: 'ability', letzte: true });
        // Untrack instance
        const inst = engine.cardInstances.find(c =>
          c.owner === pi && c.zone === 'ability' && c.heroIdx === deadHeroIdx && c.zoneSlot === zi && c.name === cardName
        );
        // W16e (F02-17): Text "DELETING all cards in its Ability Zones" - in den Geloescht-Stapel des Kartenbesitzers, nicht in die Ablage.
        const irDiscardPs = gs.players[inst?.originalOwner ?? pi];
        if (irDiscardPs) {
          engine.legeInStapel(irDiscardPs, 'deleted', inst?._sparrowTrank || cardName);   // Sparrow: die Trank-Kopie wird als Potion gelöscht
        }
        if (inst) {
          await engine.runHooks('onCardLeaveZone', { _onlyCard: inst, card: inst, fromZone: 'ability', fromHeroIdx: deadHeroIdx, _skipReactionCheck: true });
          engine._untrackCard(inst.id);
        }
        engine.log('card_deleted', { card: cardName, by: 'Initiation Ritual', from: 'ability', reason: 'zone_orphaned' });
      }
    }
    engine.zoneLeeren(ps, deadHeroIdx, null, { art: 'ability' });

    // Support Zones — only Ability-type cards
    const supZones = ps.supportZones[deadHeroIdx] || [];
    for (let zi = 0; zi < supZones.length; zi++) {
      const slot = supZones[zi] || [];
      if (engine.platzVerdeckt(pi, deadHeroIdx, zi)) continue;   // verdeckt: keine Identität
      for (let ci = slot.length - 1; ci >= 0; ci--) {
        const cardName = slot[ci];
        const cd = cardDB[cardName];
        if (!cd || !hasCardType(cd, 'Ability')) continue;
        engine.zoneEntnehmen(ps, deadHeroIdx, zi, cardName, { index: ci });
        const inst = engine.cardInstances.find(c =>
          c.owner === pi && c.zone === 'support' && c.heroIdx === deadHeroIdx && c.zoneSlot === zi && c.name === cardName
        );
        // 24.10.: eine Ability in einer Support Zone ist eine Ability wie jede andere — „deleting all cards in its Ability Zones" gilt für sie genauso:
        // in den Gelöscht-Stapel des Kartenbesitzers, nicht in die Ablage.
        const irSupDeletePs = gs.players[inst?.originalOwner ?? pi];
        if (irSupDeletePs) {
          engine.legeInStapel(irSupDeletePs, 'deleted', inst?._sparrowTrank || cardName);
        }
        if (inst) {
          await engine.runHooks('onCardLeaveZone', { _onlyCard: inst, card: inst, fromZone: 'support', fromHeroIdx: deadHeroIdx, _skipReactionCheck: true });
          engine._untrackCard(inst.id);
        }
        engine.log('card_deleted', { card: cardName, by: 'Initiation Ritual', from: 'support', reason: 'zone_orphaned' });
      }
    }

    // ── Untrack the dead Hero's card instance from the hero zone ──
    const deadHeroInst = engine.cardInstances.find(c =>
      c.owner === pi && c.zone === 'hero' && c.heroIdx === deadHeroIdx && c.name === deadHeroName
    );
    if (deadHeroInst) engine._untrackCard(deadHeroInst.id);

    // ── Place the dead Hero card in the living Hero's Support Zone ──
    engine.zoneEinsetzen(ps, livingHeroIdx, targetSlot, deadHeroName);

    // Track as support card with livingHeroIdx
    const equippedInst = engine._trackCard(deadHeroName, pi, 'support', livingHeroIdx, targetSlot);

    // Mark as equip artifact (susceptible to destruction by Fire Bomb, etc.)
    equippedInst.counters.treatAsEquip = true;
    // „gains the effect" auch fuer VERTRAEGE (Blackstache, Baaliel, Luna …): der Name steht am Helden, solange die Karte dort liegt (`angelegteHeldenEffekteAbgleichen`).
    equippedInst.counters._ritualErbe = true;
    engine.angelegteHeldenEffekteAbgleichen();
    // ★ v1166: „gains the effect of the Hero equipped to it" — auch die
    // ANFANGSROUTINE des geerbten Skripts (Willys Startmerker, Sol Ryms
    // Freigaben, Johannas Reinigung).
    await engine.initGainedHeroEffect(equippedInst, 'initiationRitual');

    // Override isActiveIn so the dead Hero's hooks fire from support zone
    // This makes the living Hero gain the dead Hero's passive effects
    equippedInst.isActiveIn = () => true;

    // ── Clear the dead Hero's slot (orphan it) ──
    deadHero.name = '';
    deadHero.hp = 0;   // engine-direkt-ok: Heldenplatz des gefallenen Helden leeren (er wird zur Ausrüstung), kein Wert eines Helden im Spiel
    deadHero.maxHp = 0;   // engine-direkt-ok: wie oben
    deadHero.atk = 0;   // engine-direkt-ok: wie oben
    deadHero.baseAtk = 0;   // engine-direkt-ok: wie oben
    deadHero.statuses = {};
    deadHero.buffs = {};

    // Fire zone enter hook for the equipped hero card
    await engine.runHooks('onCardEnterZone', {
      enteringCard: equippedInst, toZone: 'support', toHeroIdx: livingHeroIdx,
      _skipReactionCheck: true,
      _anhaengselAnleger: pi,   // W49a: „equip it to another Hero" oeffnet das Equip-Fenster (Afflicted Pests, LOCUST, Hook `onEquipGained` -> Anti Magic Enchantment W52a)
    });
    // ★ W52a (Al, 22.10.2026): der angelegte Held „is treated as an equippable Artifact" — wie jedes Equip beobachten ihn ALLE Equip-Beobachter. Das Equip-Fenster
    // (Pests, LOCUST, Anti Magic Enchantment) hat der Eintritt oben schon geoeffnet (`_anhaengselAnleger`); das PLATZIERUNGS-Fenster (Cybug RHINOCEROS: „places a card into an
    // Area or Support Zone") ruft der Handweg nur ohne `_skipReactionCheck` auf — hier explizit, damit der Held nicht daran vorbeigelegt wird.
    if (equippedInst.zone === 'support') await engine._checkSurpriseOnPlacement(pi, equippedInst, 'support');

    engine.log('initiation_ritual', {
      player: ps.username,
      deadHero: deadHeroName,
      livingHero: livingHero.name,
      slot: targetSlot,
    });
    engine.sync();
    return true;
  },
};
