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
const { ZONEN_CONFIG, kontrollierteZonenZiele, zonenWahl } = require('./_zonen-ziele-shared');

/**
 * Zonen für einen neuen Mummy Token: Helden, die `gegner` KONTROLLIERT (auch gestohlene, Spielgestalter 23.12.2026; auch gefallene, 22.12.2026: „place“ braucht keinen
 * lebenden Helden), mit freier Basiszone und ohne Mummy Token.
 */
function tokenZonen(engine, gegner) {
  return kontrollierteZonenZiele(engine, gegner, (ps, hi) => {
    const zonen = ps.supportZones[hi] || [];
    if (zonen.some(slot => (slot || []).includes('Mummy Token'))) return null;
    if (!zonen.slice(0, require('./_hooks').grundZonen(ps, hi)).some(slot => (slot || []).length === 0)) return null;
    return kreaturPlaetze(zonen).filter(si => (zonen[si] || []).length === 0);
  });
}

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
    return tokenZonen(engine, engine.opponentOf(ctx.cardOwner)).length > 0;
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ziele = tokenZonen(engine, engine.opponentOf(pi));
    const heldenZiele = ziele.filter(z => z.type === 'hero');
    if (heldenZiele.length === 0) return false;

    // Ein tauglicher Held → linkeste freie Zone (kein Fenster); sonst Held ODER freie Support Zone (Baustein `_zonen-ziele-shared.js`).
    let wahl;
    if (heldenZiele.length === 1) {
      wahl = zonenWahl(heldenZiele, [heldenZiele[0].id]);
    } else {
      const selectedIds = await engine.promptEffectTarget(pi, ziele, {
        title: 'Mummy Token',
        description: 'Choose a Hero (leftmost free Support Zone) or a free Support Zone to place a Mummy Token into.',
        confirmLabel: '👻 Place Token!',
        confirmClass: 'btn-danger',
        cancellable: true,
        ignoreBlinded: true,   // Platzieren ist kein Auswaehlen (s. o.)
        ...ZONEN_CONFIG,
      });
      wahl = zonenWahl(ziele, selectedIds);
      if (!wahl) return false;
    }
    const { owner: feld, heroIdx: targetHeroIdx, slotIdx: freeSlot } = wahl;   // `feld` = Brettseite
    const feldPs = gs.players[feld];
    // Brett hat sich während der Wahl geändert?
    if (freeSlot < 0 || (((feldPs.supportZones[targetHeroIdx] || [])[freeSlot]) || []).length > 0) return false;

    // Sein Effekt wird ersetzt: „affected“ (Entscheidung 222), und das gilt, bevor er stumm ist (Stellan, wie Entscheidung 85)
    await engine._meldeGegnerWirkung(feldPs.heroes[targetHeroIdx], pi, 'Mummy Token');
    // Place the Mummy Token
    engine.zoneEinsetzen(feldPs, targetHeroIdx, freeSlot, 'Mummy Token');

    const inst = engine._trackCard('Mummy Token', feld, 'support', targetHeroIdx, freeSlot);
    engine.markiereSeitenfremd(inst, engine.kontrolleurVonHeld(feld, targetHeroIdx));   // gestohlener Held: der Token gehört dem Kontrolleur

    engine._broadcastEvent('summon_effect', { owner: feld, heroIdx: targetHeroIdx, zoneSlot: freeSlot, cardName: 'Mummy Token' });

    engine.beschwoererSetzen(inst, null);   // „place" durch einen fremden Effekt: kein Hero beschwört sie (Entscheidung 150)
    engine.zaehleBeschwoerung(pi, 'Mummy Token');   // „place" ist Beschwörung
    const heroName = feldPs.heroes[targetHeroIdx]?.name || 'Hero';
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
      enteringCard: inst, toZone: 'support', toHeroIdx: targetHeroIdx, _summonedByPlayer: pi,   // gelegt hat ihn `pi`, auch beim Gegner (`engine.kartenSpieler`)
    });

    engine.sync();
    await engine._delay(300);
    return true;
  },
};
