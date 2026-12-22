// ═══════════════════════════════════════════
//  CARD EFFECT: "Mummy Token"
//  Token (Creature) — placed by Mummy Maker Machine
//
//  Replaces the corresponding Hero's active effect.
//  The new effect: once per turn, place a Mummy Token
//  into a free Support Zone of an opponent's Hero
//  that has no Mummy Tokens yet.
// ═══════════════════════════════════════════

const { kreaturPlaetze } = require('./_hooks');
const { ZONEN_CONFIG, zonenZiele, zonenWahl } = require('./_zonen-ziele-shared');

module.exports = {
  // Blinded (Spielgestalter-Entscheidung 16.11.2026): der Effekt PLATZIERT einen Token in der Zone eines Gegnerhelden — einen Helden/eine Zone zum Platzieren zu waehlen ist kein „Auswaehlen"
  // eines Ziels → ignoriert Blinded (KEIN `requiresTarget`; die Heldenwahl unten traegt `ignoreBlinded`).
  activeIn: ['support'],
  // Opt-in honoured by `engine._isHeroMummified`: while a Support-Zone
  // card carrying this flag is attached to a Hero, that Hero's
  // EFFECT (passive + active) is silenced — NOT its Abilities (Al 28.10.).
  // Mummy Token's own heroEffect replaces it for EVERY Hero, also pure
  // passive ones (`getActiveHeroEffects`, server.js doActivateHeroEffect).
  mummifiesHost: true,
  heroEffect: 'Place a Mummy Token into the free Support Zone of a Hero your opponent controls that has no Mummy Tokens in its Support Zones yet.',
  // Rein schaedlich: platziert einen Mummy Token in der Zone des GEGNERS.
  // Unter dem Spielstart-Schutz nicht nutzbar (Als Ruling 8.8.).
  // Von Al ausdruecklich bestaetigt (8.8.): das Platzieren soll in Zug 1
  // geblockt sein. Vorher lief der Effekt DURCH den Schutz hindurch — er
  // ist weder Schaden noch Status noch Discard/Mill und wurde deshalb von
  // keiner der bestehenden Sperren erfasst.
  heroEffectHarmfulOnly: true,

  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const oppIdx = engine.opponentOf(pi);
    const oppPs = gs.players[oppIdx];
    if (!oppPs) return false;

    // Need at least 1 opponent hero with free support zone and no Mummy Token
    for (let hi = 0; hi < (oppPs.heroes || []).length; hi++) {
      const hero = oppPs.heroes[hi];
      if (!hero?.name) continue;   // Spielgestalter 22.12.2026: „place“ braucht keinen lebenden Helden
      const supportZones = oppPs.supportZones[hi] || [];
      const hasMummy = supportZones.some(slot => (slot || []).includes('Mummy Token'));
      if (hasMummy) continue;
      const hasFreeSlot = supportZones.slice(0, 3).some(slot => (slot || []).length === 0);
      if (hasFreeSlot) return true;
    }
    return false;
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const oppIdx = engine.opponentOf(pi);
    const oppPs = gs.players[oppIdx];

    // Build targets: opponent heroes with free support zone and no Mummy Token
    const kandidaten = [];
    for (let hi = 0; hi < (oppPs.heroes || []).length; hi++) {
      const hero = oppPs.heroes[hi];
      if (!hero?.name) continue;
      const supportZones = oppPs.supportZones[hi] || [];
      const hasMummy = supportZones.some(slot => (slot || []).includes('Mummy Token'));
      if (hasMummy) continue;
      const hasFreeSlot = supportZones.slice(0, 3).some(slot => (slot || []).length === 0);
      if (!hasFreeSlot) continue;
      kandidaten.push({ heroIdx: hi, heroName: hero.name, frei: kreaturPlaetze(supportZones).filter(si => (supportZones[si] || []).length === 0) });
    }

    if (kandidaten.length === 0) return false;

    // Ein tauglicher Held → linkeste freie Zone (kein Fenster); sonst Held ODER freie Support Zone (Baustein `_zonen-ziele-shared.js`).
    let targetHeroIdx;
    let freeSlot = -1;
    if (kandidaten.length === 1) {
      targetHeroIdx = kandidaten[0].heroIdx;
      freeSlot = kandidaten[0].frei[0];
    } else {
      const ziele = zonenZiele(oppIdx, kandidaten);
      const selectedIds = await engine.promptEffectTarget(pi, ziele, {
        title: 'Mummy Token',
        description: 'Choose a Hero (leftmost free Support Zone) or a free Support Zone to place a Mummy Token into.',
        confirmLabel: '👻 Place Token!',
        confirmClass: 'btn-danger',
        cancellable: true,
        ignoreBlinded: true,   // Platzieren ist kein Auswaehlen (s. o.)
        ...ZONEN_CONFIG,
      });
      const wahl = zonenWahl(ziele, selectedIds);
      if (!wahl) return false;
      targetHeroIdx = wahl.heroIdx;
      freeSlot = wahl.slotIdx;
    }
    // Brett hat sich während der Wahl geändert?
    if (freeSlot < 0 || (((oppPs.supportZones[targetHeroIdx] || [])[freeSlot]) || []).length > 0) return false;

    // Place the Mummy Token
    engine.zoneEinsetzen(oppPs, targetHeroIdx, freeSlot, 'Mummy Token');

    const inst = engine._trackCard('Mummy Token', oppIdx, 'support', targetHeroIdx, freeSlot);

    engine._broadcastEvent('summon_effect', { owner: oppIdx, heroIdx: targetHeroIdx, zoneSlot: freeSlot, cardName: 'Mummy Token' });

    const heroName = oppPs.heroes[targetHeroIdx]?.name || 'Hero';
    engine.log('token_placed', {
      player: gs.players[pi]?.username, card: 'Mummy Token', hero: heroName,
    });

    await engine.runHooks('onPlay', {
      _onlyCard: inst, playedCard: inst,
      cardName: 'Mummy Token', zone: 'support',
      heroIdx: targetHeroIdx, zoneSlot: freeSlot,
      _skipReactionCheck: true,
    });
    await engine.runHooks('onCardEnterZone', {
      enteringCard: inst, toZone: 'support', toHeroIdx: targetHeroIdx,
    });

    engine.sync();
    await engine._delay(300);
    return true;
  },
};
