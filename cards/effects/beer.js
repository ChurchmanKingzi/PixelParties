// ═══════════════════════════════════════════
//  CARD EFFECT: "Beer"
//  Artifact — Choose any number of own targets
//  with negative statuses. Cost = 4 × targets.
//  For each target, choose which statuses to
//  remove. Beer bubbles animation on cleanse.
// ═══════════════════════════════════════════

const { getrageneStatus } = require('./_hooks');   // auch der stillgelegte Frost/Stun von Grand Inquisitor Karian
const { STATUS_EFFECTS } = require('./_hooks');

// Diagnose-Name fuer die Gold-Schranke. Fehlte ganz — `canAffordGold(pi,
// totalCost, CARD_NAME)` warf deshalb einen ReferenceError, noch bevor
// Beer irgendetwas tun konnte.
const CARD_NAME = 'Beer';

function getTargetStatuses(target, engine) {
  // Hero statuses
  if (target.type === 'hero') {
    // v1093: gemeinsamer Bauer — kennt auch Anhaengsel, die „als
    // negativer Statuseffekt zaehlen" („Decisive Defeat").
    return engine.cleansableHeroEntries(target.owner, target.heroIdx);
  }
  // Creature statuses (stored in counters)
  if (target.type === 'equip') {
    const inst = engine.zielKreatur(target);
    if (!inst) return [];
    // Instance-aware: includes any per-instance-cleansable negation
    // (Unwanted Audience) on top of the globally-cleansable set.
    return engine.getCleansableCreatureStatusKeys(inst)
      .map(k => ({ key: k, label: STATUS_EFFECTS[k].label, icon: STATUS_EFFECTS[k].icon }));
  }
  return [];
}

module.exports = {
  cpuMeta: { statusHealChannel: true }, // Status-Heilungs-Lernkanal (siehe _deck-profile.js)
  isTargetingArtifact: true,

  // X-Kosten (4 je Ziel): mit 0 Zielen kostet die Karte nichts und ist bei jedem Goldstand spielbar - die Hand graut sie darum nicht am
  // Grundpreis aus (`selfPricedArtifacts`, server.js); der Zielwaehler deckelt die Zielzahl nach Budget (`maxTotal`).
  // „any number of targets" schließt 0 ein: auch ganz ohne heilbares Ziel spielbar, z. B. um die Karte loszuwerden (Spielgestalter 24.12.2026).
  canActivate: () => true,

  getValidTargets: (gs, pi, engine) => {
    if (!engine) return [];

    // Kontrolle statt Seite (Styx 28.9.): „targets you control" — IDs physisch.
    const heroes = engine.heroesControlledBy(pi)
      .filter(({ hero, physOwner, heroIdx }) => hero?.name && hero.hp > 0
        && engine.cleansableHeroEntries(physOwner, heroIdx).length > 0)   // nur was sich wirklich entfernen lässt (ohne unheilbare Status, samt ruhender Status-Anhängsel)
      .map(({ physOwner, heroIdx, hero }) => ({
        id: `hero-${physOwner}-${heroIdx}`, type: 'hero', owner: physOwner, heroIdx, cardName: hero.name,
      }));

    const creatures = engine.getCreatureTargets(pi).filter(t => {
      const inst = t.cardInstance;
      return inst && engine.getCleansableCreatureStatusKeys(inst).length > 0;
    });

    return [...heroes, ...creatures];
  },

  targetingConfig: (gs, pi, cost, engine, handIdx) => ({
    description: 'Select targets to cleanse.',
    confirmLabel: '🍺 Drink!',
    confirmClass: 'btn-success',
    cancellable: true,
    alwaysConfirmable: true,
    greenSelect: true,
    ...(engine ? engine.mengenKosten(pi, CARD_NAME, handIdx) : { dynamicCostPerTarget: cost }),
    exclusiveTypes: false,
    maxPerType: { hero: 99, equip: 99 },
  }),

  validateSelection: () => true, // 0+ targets always valid

  // Resolve handles gold deduction manually
  manualGoldCost: true,
  goldPerTarget: true,   // G1 (A09-11): Grundpreis gilt je Ziel - unter der Goldsperre nicht aktivierbar (server.js doUseArtifactEffect)
  animationType: 'beer_bubbles',

  resolve: async (engine, pi, selectedIds, validTargets) => {
    if (!selectedIds || selectedIds.length === 0) return; // 0 targets — nothing happens

    // Preis wie im Zielwaehler angezeigt: Grundpreis je Ziel (Rusting Crystal), Rabatte einmal auf die Summe.
    const totalCost = engine.stufenArtefaktPreis(pi, CARD_NAME, selectedIds.length, require('./_hand-resolve').getResolvingHandIndex(engine.gs.players[pi]));
    const ps = engine.gs.players[pi];

    // Check gold
    if (!engine.canAffordGold(pi, totalCost, CARD_NAME)) return;

    // Map selected IDs to targets
    const targets = selectedIds.map(id => validTargets.find(t => t.id === id)).filter(Boolean);
    if (targets.length === 0) return;

    // Per-target status selection — sequential prompts
    const cleanseActions = []; // [{target, statuses: [key]}]
    const gefragt = [];   // Ziele, bei denen wirklich eine Frage kam (ein einziger Status wählt sich selbst): nur dorthin führt „Cancel" zurück

    for (let ti = 0; ti < targets.length; ti++) {
      const target = targets[ti];
      const statuses = getTargetStatuses(target, engine);
      if (statuses.length === 0) {
        cleanseActions.push({ target, statuses: [] });
        continue;
      }

      let result = null;
      while (true) {
        // Create a dummy card instance for the prompt context
        const dummyInst = { name: 'Beer', owner: pi, controller: pi, zone: 'hand', heroIdx: -1, zoneSlot: -1, counters: {} };
        result = await engine.promptGeneric(pi, {
          type: 'statusSelect',
          targetName: target.cardName,
          statuses,
          title: `Beer — ${target.cardName} (${ti + 1}/${targets.length})`,
          description: `Choose status effects to remove from ${target.cardName}.`,
          confirmLabel: ti === targets.length - 1 ? '🍺 Cheers!' : 'Next →',
          cancellable: true,
        });

        if (result === null) {
          // Cancelled — zurück zur letzten beantworteten Frage, sonst zur Zielwahl
          const davor = gefragt.pop();
          if (davor === undefined) return { aborted: true };
          cleanseActions.length = davor;
          ti = davor - 1;   // die Schleife zählt gleich wieder hoch
          break;
        } else {
          if (!result.autoGewaehlt) gefragt.push(ti);
          cleanseActions.push({ target, statuses: result.selectedStatuses || [] });
          break;
        }
      }
    }

    if (cleanseActions.length !== targets.length) return; // Aborted

    // Execute: deduct gold
    await engine._payCardCost(pi, totalCost, { cardName: CARD_NAME });
    engine.log('beer_used', { player: ps.username, targets: targets.length, totalCost });

    // Remove selected statuses and play animations
    for (const { target, statuses } of cleanseActions) {
      if (statuses.length === 0) continue;

      if (target.type === 'hero') {
        const hero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (hero?.statuses) {
          // `attach:<instId>`: ruhendes Status-Anhaengsel (Stowaway, Decisive Defeat, Aged, Mind Control) — hat keinen Status am Helden, geht aber ueber `cleanseHeroStatuses` in die Ablage
          const keys = statuses.filter(key => getrageneStatus(hero)[key] || String(key).startsWith('attach:'));
          // Ruling 2.12.2026: EIN Aufruf je Held — die Auswahl ist ein Effekt (Resistance fängt ihn einmal ab, nicht Status für Status).
          if (keys.length) await engine.cleanseHeroStatuses(hero, target.owner, target.heroIdx, keys, 'Beer', { sourceOwner: pi });   // Engine-direkt 1.12.2026: Quellen-Seite
        }
        // Play beer bubbles on the hero
        const ownerLabel = target.owner === 0 ? 'me' : 'opp';
        const sel = `[data-hero-zone][data-hero-owner="${ownerLabel}"][data-hero-idx="${target.heroIdx}"]`;
        engine._broadcastEvent('play_zone_animation', { type: 'beer_bubbles', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: -1 });
      } else if (target.type === 'equip') {
        const inst = engine.zielKreatur(target);
        if (inst) {
          await engine.cleanseCreatureStatusesGefragt(inst, statuses, 'Beer');
        }
        engine._broadcastEvent('play_zone_animation', { type: 'beer_bubbles', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: target.slotIdx });
      }
    }

    engine.sync();
    await engine._delay(800); // Let animations play
  },
};
