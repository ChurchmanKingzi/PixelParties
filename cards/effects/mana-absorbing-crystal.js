// ═══════════════════════════════════════════
//  CARD EFFECT: "Mana Absorbing Crystal"
//  Artifact (Normal, cost 15) — Crystals
//
//  When you draw or add this card to your hand,
//  you must immediately reveal it. While this
//  card is in your hand, the levels of all
//  Spells in your hand are increased by 1. You
//  may at any time choose a Hero you control and
//  deal 200 damage to it to delete this card
//  from your hand.
//
//  Implementation:
//   • `revealOnEnterHand: true` — auto-reveal on
//     every add-to-hand path.
//   • +1 Spell level in hand: enforced engine-
//     side in `heroMeetsLevelReq` and surfaced
//     visually by the hand-card level badge.
//     Applies as long as ANY copy of this card
//     is in the controller's hand; the boost
//     vanishes the moment the last copy leaves.
//   • Hand-active "delete via 200 self-damage":
//     `handActivatedEffect` + `onHandActivate`
//     (Luna Kiai's mechanism). Splices the card
//     out of hand to the deleted pile after the
//     damage resolves so the boost auto-clears
//     for the rest of the turn.
// ═══════════════════════════════════════════

const CARD_NAME = 'Mana Absorbing Crystal';
const { bullen, bullVon } = require('./_held-kreatur-shared');   // White Sacrificial Bull (Entscheidung 152)
const SELF_DAMAGE = 200;

module.exports = {
  // CPU: alwaysCommit — Dauer-Aura: Nutzen liegt in GEGNER-Zügen, für das Immediate-Gate unsichtbar (Equipment-Bugklasse).
  // planArtifactPlay filtert Bezahlbarkeit bereits; entspricht der
  // dokumentierten Artifact-Politik "played as soon as affordable".
  cpuMeta: { alwaysCommit: true },
  isTargetingArtifact: true,
  revealOnEnterHand: true,

  // Standard "discard for gold cost" play path. The hand-active path
  // is the strategic option; this exists so the Crystal can simply
  // be paid off without paying its self-damage tax.
  canActivate: () => true,
  getValidTargets: () => [],
  targetingConfig: {
    description: 'Mana Absorbing Crystal has no effect when played from hand. Pay 15 Gold to discard it.',
    confirmLabel: '🔮 Discard',
    confirmClass: 'btn-info',
    cancellable: true,
    alwaysConfirmable: true,
  },
  validateSelection: () => true,
  animationType: 'none',

  async resolve(engine, pi) {
    engine.log('mana_absorbing_crystal_discarded', {
      player: engine.gs.players[pi]?.username,
    });
    engine.sync();
  },

  // ── Hand-activated path ─────────────────────────────────────────
  handActivatedEffect: true,
  handActivateJederzeit: true,   // „You may at any time …": jede Phase, auch im Zug des Gegners
  handActivateLabel: 'Delete (200 self-damage)',

  /**
   * Activatable iff the controller has at least one alive Hero. The
   * effect always succeeds (200 damage to a chosen own Hero, then
   * delete this Crystal from hand), so the gate just confirms there
   * IS a target to take the damage.
   */
  canHandActivate(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    // W28a (Al, 21.10.2026: „'you control' = aktuelle Kontrolle, nicht Besitzer"): „a Hero you control" = `getControlledHeroTargets`.
    if (engine) return engine.getControlledHeroTargets(pi).length > 0 || bullen(engine, pi).length > 0;
    return (ps.heroes || []).some(h => h?.name && h.hp > 0);
  },

  /**
   * CPU: 200 Selbstschaden nur, wenn er sofort etwas bringt: ein Spell der Hand wird dadurch wirkbar, den sonst keiner ihrer Heroes wirken kann,
   * ein Hero verkraftet den Schaden, und das Gold reicht nicht, den Kristall stattdessen einfach auszuspielen.
   */
  cpuShouldHandActivate(engine, pi) {
    const ps = engine.gs.players[pi], db = engine._getCardDB();
    if (!ps || (ps.gold || 0) >= (db[CARD_NAME]?.cost || 0)) return false;
    const opfer = engine.getControlledHeroTargets(pi).map(t => engine.gs.players[t.owner]?.heroes?.[t.heroIdx]?.hp || 0);
    if (!opfer.some(hp => hp >= SELF_DAMAGE + 100)) return false;
    const wirker = (ps.heroes || []).map((h, hi) => (h?.name && h.hp > 0 ? hi : -1)).filter(hi => hi >= 0);
    const geht = (cd) => wirker.some(hi => engine.heroMeetsLevelReq(pi, hi, cd));
    return (ps.hand || []).some(n => db[n]?.cardType === 'Spell' && !geht(db[n]) && geht({ ...db[n], level: (db[n].level || 0) - 1 }));   // stufe-ok: Probe ohne den Zuschlag dieses Kristalls; `heroMeetsLevelReq` rechnet alle Senkungen selbst
  },

  async onHandActivate(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return false;
    const handIndex = ctx.handIndex;

    // Build target list: every alive Hero we CONTROL (W28a: abgegebener eigener Held nein, uebernommener Gegnerheld ja; `owner` = Brettseite).
    // W31a (Al, 22.10.2026: „temporäre Heroes sind mögliche Ziele, auch wenn der Schaden verpufft"): auch ein temporär übernommener (Charme-)Gegnerheld ist Ziel; der Schaden verpufft.
    const targets = [...engine.getControlledHeroTargets(pi), ...bullen(engine, pi)];
    if (targets.length === 0) return false;

    const selected = await engine.promptEffectTarget(pi, targets, {
      title: CARD_NAME,
      description: `Choose a Hero you control to take ${SELF_DAMAGE} damage. ${CARD_NAME} will be deleted from your hand.`,
      confirmLabel: `💎 Absorb (${SELF_DAMAGE} self)`,
      confirmClass: 'btn-danger',
      cancellable: true,
      maxTotal: 1,
      damage: SELF_DAMAGE, damageType: 'other', selfDamage: true,   // CPU: _cpu-eigenschaden.js wählt, wer ihn trägt
    });
    if (!selected || selected.length === 0) return false;
    const target = targets.find(t => t.id === selected[0]);
    if (!target) return false;

    const bull = bullVon(engine, target);
    const hero = bull || gs.players[target.owner]?.heroes?.[target.heroIdx];
    if (!hero?.name || (!bull && hero.hp <= 0)) return false;

    const source = { name: CARD_NAME, owner: pi, heroIdx: -1 };
    engine._broadcastEvent('play_zone_animation', {
      type: 'red_cut', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: bull ? bull.zoneSlot : -1,
    });
    await engine._delay(300);
    if (bull) await engine.actionDealCreatureDamage(source, bull, SELF_DAMAGE, 'other', { sourceOwner: pi, selfInflicted: true, festesZiel: true });
    else await engine.actionDealDamage(source, hero, SELF_DAMAGE, 'other', {
      _skipReactionCheck: true, selfInflicted: true,
      festesZiel: true,   // Selbstkosten (Als Ruling 9.10.)
    });

    // Splice the Crystal out of hand and route to deleted pile. Use
    // the live hand index from ctx.handIndex; defensively re-locate
    // by name in case the hand mutated mid-prompt.
    // ★ Aus Crestinas Vorrat (Extra-Hand, `ctx.fromCreation`): `handIndex` zaehlt dort. Vorher suchte dieser Weg nur in der HAND — der Held nahm die 200 Selbstschaden,
    //   aber die Karte im Vorrat wurde nicht geloescht (oder es traf eine namensgleiche Handkopie). Jetzt wird die Vorratskarte geloescht.
    if (ctx.fromCreation) {
      const vorrat = ps.creationZone || [];
      let vi = handIndex;
      if (vorrat[vi] !== CARD_NAME) vi = vorrat.indexOf(CARD_NAME);
      if (vi >= 0) {
        const inst = engine._findHandInstanceAt(pi, vi, true);
        engine._broadcastEvent('play_pile_transfer', { owner: pi, cardName: CARD_NAME, from: 'creation', to: 'deleted', fromHandIdx: vi });
        vorrat.splice(vi, 1);
        engine.legeInStapel(ps, 'deleted', CARD_NAME);
        if (inst) engine._untrackCard(inst.id);
      }
      engine.log('mana_absorbing_crystal_delete', { player: ps.username, hero: hero.name, damage: SELF_DAMAGE });
      engine.sync();
      return true;
    }
    let idx = handIndex;
    if (ps.hand[idx] !== CARD_NAME) idx = ps.hand.indexOf(CARD_NAME);
    if (idx >= 0) {
      const inst = engine._findHandInstanceAt(pi, idx);   // genau die angeklickte Kopie (eine zweite Crystal bleibt löschbar)
      engine.takeFromPileSync(ps, 'hand', idx);
      engine.legeInStapel(engine.handKartenBesitzerPs(ps, CARD_NAME), 'deleted', CARD_NAME);   // W3/W5a: Stapel des permanenten Besitzers
      if (inst) engine._untrackCard(inst.id);
    }

    engine.log('mana_absorbing_crystal_delete', {
      player: ps.username, hero: hero.name, damage: SELF_DAMAGE,
    });
    engine.sync();
    return true;
  },
};
