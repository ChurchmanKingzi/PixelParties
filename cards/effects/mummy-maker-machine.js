// ═══════════════════════════════════════════
//  CARD EFFECT: "Mummy Maker Machine"
//  Creature (Surprise) — Summoning Magic Lv1
//
//  Kartentext (data/cards.json, Als Ruling (Al 26.10.)):
//   „Activate this Surprise when your opponent activates a Hero's active effect. Place a Mummy Token into the free Support Zone of
//    a Hero your opponent controls that does not have a Mummy Token in its Support Zones yet, then place this Creature into one
//    of the user's free Support Zones. You may once per turn move this Creature you control into the corresponding Hero's Surprise
//    Zone face-down."
//
//  Als Ruling (Al 26.10.): „Nur Gegnerhelden ist korrekt" — der Token geht NUR in die freie Support Zone eines Helden, den der
//  GEGNER kontrolliert (der Text sagt „of a Hero your opponent controls"); eigene Helden sind nie Ziel. Das Skript bleibt.
//
//  Als Ruling (Al 26.10.): „Jeder Held, der einen Mummy Token hat, wird durch dessen Effekt negiert, auch der mit der Machine.
//  Die Machine wird dadurch nicht negiert." Grundlage ist der Text des Mummy Tokens („The effect of the corresponding Hero is
//  replaced by this effect …"): landet der Token auf dem AKTIVIERENDEN Helden, ist dessen Effekt ersetzt — die laufende Aktivierung
//  wird abgebrochen (`negateEffect`, Rundensperre bleibt frei); künftig nutzt dieser Held den Effekt des Tokens. Negiert wird
//  ausschließlich der HELDEN-Effekt des Helden mit Token — nie die Machine selbst (eine Kreatur, die danach normal in der Support
//  Zone steht und ihren Re-Set-Effekt nutzen kann). Landet der Token auf einem anderen Helden, läuft der Effekt des Aktivierers normal.
//
//  Activate when the opponent activates a
//  Hero's active effect.
//  Place a Mummy Token into a free Support
//  Zone of an opponent's Hero that has no
//  Mummy Tokens yet. If placed on the Hero
//  that used the effect, negate that effect.
//
//  While in Support Zone: once per turn, if
//  the Hero's Surprise Zone is empty, may
//  move itself back face-down into that
//  Surprise Zone (re-set).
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
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'mummy_wrap' }, impactMs: 260,
  },

  isSurprise: true,
  surpriseHeroEffectTrigger: true,

  canTelekinesisActivate(engine, ownerIdx) {
    return tokenZonen(engine, engine.opponentOf(ownerIdx)).length > 0;
  },

  /**
   * Trigger condition: opponent activates a Hero's active effect,
   * AND there is at least 1 opponent hero with a free Support Zone
   * and no Mummy Token.
   */
  surpriseTrigger: (gs, ownerIdx, heroIdx, heroEffectInfo, engine) => {
    // Only trigger on opponent hero effects
    if (heroEffectInfo.activatorIdx === ownerIdx) return false;
    // Check that at least 1 eligible target exists
    return tokenZonen(engine, heroEffectInfo.activatorIdx).length > 0;
  },

  /**
   * On activation: place a Mummy Token on an opponent's Hero.
   * If placed on the Hero that used the effect, return { negateEffect: true }.
   */
  onSurpriseActivate: async (ctx, sourceInfo) => {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const actIdx = sourceInfo.telekinesis ? (engine.opponentOf(pi)) : sourceInfo.activatorIdx;
    const ziele = tokenZonen(engine, actIdx);
    const heldenZiele = ziele.filter(z => z.type === 'hero');
    if (heldenZiele.length === 0) return null;

    // Ein tauglicher Held → linkeste freie Zone (kein Fenster); sonst Held ODER freie Support Zone (Baustein `_zonen-ziele-shared.js`).
    let wahl;
    if (heldenZiele.length === 1) {
      wahl = zonenWahl(heldenZiele, [heldenZiele[0].id]);
    } else {
      const selectedIds = await engine.promptEffectTarget(pi, ziele, {
        title: 'Mummy Maker Machine',
        description: 'Choose a Hero (leftmost free Support Zone) or a free Support Zone to place a Mummy Token into.',
        confirmLabel: '👻 Place Token!',
        confirmClass: 'btn-danger',
        cancellable: false,   // pflichtwahl: die Surprise ist schon aufgedeckt
        ...ZONEN_CONFIG,
      });
      wahl = zonenWahl(ziele, selectedIds);
      if (!wahl) return null;
    }
    const { owner: feld, heroIdx: targetHeroIdx, slotIdx: freeSlot } = wahl;   // `feld` = Brettseite
    const feldPs = gs.players[feld];
    // Brett hat sich während der Wahl geändert?
    if (freeSlot < 0 || (((feldPs.supportZones[targetHeroIdx] || [])[freeSlot]) || []).length > 0) return null;

    // Mummy wrap animation on the target hero
    engine._broadcastEvent('play_zone_animation', {
      type: 'mummy_wrap', owner: feld,
      heroIdx: targetHeroIdx, zoneSlot: -1,
    });
    await engine._delay(500);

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
    await engine._delay(125);

    // If placed on the hero that used the effect, negate it
    if (!sourceInfo.telekinesis && targetHeroIdx === sourceInfo.heroIdx && feld === (sourceInfo.heroOwner ?? sourceInfo.activatorIdx)) {
      engine.log('hero_effect_negated', {
        hero: heroName, by: 'Mummy Maker Machine',
        player: gs.players[pi]?.username,
      });
      return { negateEffect: true };
    }

    return null;
  },

  // ── Support Zone creature effect: re-set into Surprise Zone ──
  activeIn: ['support'],
  creatureEffect: true,
  // PACMAN reset — see afflicted-vermin.js for rationale. Force-
  // commit because the MCTS rollout undervalues the move (no in-turn
  // impact, value lives on future turns).
  cpuMeta: { alwaysCommit: true },

  canActivateCreatureEffect(ctx) {
    return ctx._engine.canSurpriseCreatureReset(ctx);
  },

  async onCreatureEffect(ctx) {
    return ctx._engine.surpriseCreatureReset(ctx);
  },
};
