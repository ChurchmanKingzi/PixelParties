// ═══════════════════════════════════════════
//  CARD EFFECT: "Book of Doom"
//  Artifact — Choose up to N opponent targets
//  (where N = floor(your Gold / card cost)).
//  Total cost = card cost × number of targets.
//  All targets take 50 damage simultaneously.
//  Hard once per turn.
// ═══════════════════════════════════════════

const { opponentOfGs } = require('./_opp');
const { szene, kartenZone, DOOM_MS } = require('./_film-szenen-shared');
const CARD_NAME = 'Book of Doom';
const DAMAGE_PER_TARGET = 50;

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: wird die gespielte Karte in der Kette NEGIERT, läuft ihr `resolve` nie — das „1 pro Zug"-Limit ist trotzdem verbraucht (Engine: `_noteFizzledPlay`).
  onFizzledPlay: ({ engine, pi }) => { engine.claimHOPT('book-of-doom', pi); },

  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Wenn du andere Schadenskarten unspielbar machst, müssen das Vial und Rockfall auch sein!"): die Karte richtet NUR Schaden an Zielen an —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  isTargetingArtifact: true,
  manualGoldCost: true,
  goldPerTarget: true,   // G1 (A09-11): Grundpreis gilt je Ziel - unter der Goldsperre nicht aktivierbar (server.js doUseArtifactEffect)

  canActivate(gs, pi, engine) {
    // HOPT check
    const hoptKey = `book-of-doom:${pi}`;
    if (gs.hoptUsed?.[hoptKey] === gs.turn) return false;
    // Gold check is handled by the server (checks cardData.cost before calling canActivate)
    // X-Kosten (4 je Ziel): "any number of targets" schliesst 0 ein, dann kostet die Karte nichts - die Hand graut sie daher nicht am
    // Grundpreis aus (`selfPricedArtifacts`, server.js); der Zielwaehler deckelt die Zielzahl nach Budget (`maxTotal`).
    // Mindestens EIN Ziel muss bezahlbar sein (die Wahl verlangt eines), mit der billigsten Kopie der Hand.
    if (engine) {
      if (!engine.canAffordGold(pi, engine.stufenArtefaktPreis(pi, CARD_NAME, 1), CARD_NAME)) return false;
    }
    return true;
  },

  getValidTargets(gs, pi, engine) {
    if (!engine) return [];
    const oppIdx = opponentOfGs(gs, pi);
    // Both sides — the player can target any hero or creature on the board
    const ownHeroes = engine.getControlledHeroTargets(pi);
    const ownCreatures = engine.getCreatureTargets(pi);
    const oppHeroes = engine.getControlledHeroTargets(oppIdx);
    const oppCreatures = engine.getCreatureTargets(oppIdx);
    return [...ownHeroes, ...ownCreatures, ...oppHeroes, ...oppCreatures];
  },

  targetingConfig(gs, pi, cost, engine, handIdx) {
    // Zielzahl nach Budget (samt Kents Kreditrahmen), Rabatte einmal auf die Summe (`engine.mengenKosten`).
    const kosten = engine ? engine.mengenKosten(pi, CARD_NAME, handIdx) : { dynamicCostPerTarget: cost, maxTotal: cost > 0 ? Math.floor((gs.players[pi].gold || 0) / cost) : 99 };
    const maxTargets = kosten.maxTotal;
    return {
      description: `Select up to ${maxTargets} target${maxTargets !== 1 ? 's' : ''} to deal ${DAMAGE_PER_TARGET} damage each.`,
      confirmLabel: '📖 Unleash!',
      confirmClass: 'btn-danger',
      cancellable: true,
      exclusiveTypes: false,
      maxPerType: { hero: 99, equip: 99 },
      ...kosten,
      // Per-target damage hint — read by the CPU's `inferDamage` so
      // the simulate-and-score targeting branch correctly evaluates
      // each candidate at 50 dmg. Without this the CPU treats Book
      // of Doom as 0-damage and skips the eval-delta path entirely.
      baseDamage: DAMAGE_PER_TARGET,
    };
  },

  validateSelection(selectedIds) {
    return selectedIds && selectedIds.length > 0;
  },

  animationType: 'none',

  resolve: async (engine, pi, selectedIds, validTargets) => {
    if (!selectedIds || selectedIds.length === 0) return { cancelled: true };

    // Preis wie im Zielwaehler angezeigt: Rabatte einmal auf die Summe (Muster Beer).
    const totalCost = engine.stufenArtefaktPreis(pi, CARD_NAME, selectedIds.length, require('./_hand-resolve').getResolvingHandIndex(engine.gs.players[pi]));
    const ps = engine.gs.players[pi];

    // Bezahlbarkeit inkl. Kreditrahmen — sonst blockiert diese Zeile
    // genau den Zug, den der Ziel-Waehler oben schon erlaubt hat.
    if (!engine.canAffordGold(pi, totalCost, CARD_NAME)) return;

    // Claim HOPT
    if (!engine.claimHOPT('book-of-doom', pi)) return;

    // Deduct gold
    await engine._payCardCost(pi, totalCost, { cardName: CARD_NAME });
    engine.log('gold_spend', { player: ps.username, amount: totalCost, total: ps.gold });

    // Map selected IDs to targets
    const targets = selectedIds.map(id => validTargets.find(t => t.id === id)).filter(Boolean);
    if (targets.length === 0) return;

    // ★ v1392: Schaden über die EINE Stelle für Mehrfachtreffer
    // (`engine.dealDamageToTargets`). Bis v1391 baute Book of Doom
    // Post-Target-Reaktionen, Interference-Klammer, Heldentreffer mit
    // Attrappen-Quelle und den Kreatur-Stapel selbst — und das Idol-
    // Fenster (Deepsea Idol) sowie die Brett-Wächter (Puppets) fehlten
    // ganz. Jetzt sieht jede Anti-AoE-Karte Book wie jede andere
    // Flächenquelle, sobald 2+ Ziele gewählt sind. Surprise-Fenster wie
    // bisher aus (Book ist ein Artifact, kein Attack/Spell).
    await engine.dealDamageToTargets(
      { name: CARD_NAME, owner: pi, heroIdx: -1 },
      targets.map(t => t.type === 'hero'
        ? { type: 'hero', owner: t.owner, heroIdx: t.heroIdx }
        : { type: 'creature', inst: t.cardInstance, owner: t.owner, heroIdx: t.heroIdx, slotIdx: t.slotIdx }),
      {
        damage: DAMAGE_PER_TARGET, damageType: 'other', sourceName: CARD_NAME,
        hitDelay: 0, surpriseCheck: false, attrappenQuelle: true,
        // Explosion an jedem Ziel zugleich (app-fx-146), nach allen Reaktionsfenstern; der Schaden fällt mit ihr
        vorTreffer: ({ heroes, creatures }) => szene(engine, 'play_doom_explosions', {
          targets: [...heroes.map(h => ({ owner: h.owner, heroIdx: h.heroIdx, zoneSlot: -1 })), ...creatures.map(c => kartenZone(engine, c)).filter(Boolean)],
        }, DOOM_MS),
      },
    );

    engine.sync();
    await engine._delay(400);
  },
};
