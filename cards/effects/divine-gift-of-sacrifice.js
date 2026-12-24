// ═══════════════════════════════════════════
//  CARD EFFECT: "Divine Gift of Sacrifice"
//  Spell (Normal, Decay Magic Lv1)
//
//  Once per game (shared "Divine Gift" key).
//  Sacrifice a Hero you originally control to
//  increase another Hero's current and max HP
//  by the sacrificed Hero's max HP.
//
//  Sorcery speed: can only be played on the
//  user's own turn as an inherent additional
//  Action. No reaction / chain behavior.
//
//  ★ Z7c (Als Entscheidung, Welle 3): DAS OPFER IST EIN KOSTENPUNKT
//  („Sacrifice a Hero … TO PLAY THIS CARD"). Es wird deshalb in
//  `payActivationCost` VOR dem Reaktionsfenster bezahlt (Wahl des
//  Opfers, Tod). Wird die Karte danach komplett negiert (Silence, The
//  Master's Plan …), bleibt der Held geopfert, die Karte wirkt nicht,
//  und der Einmal-Slot `divineGift` ist verbraucht (Spielgestalter-
//  Entscheidung 16.11.2026; früher Z7b: frei). Erst `onPlay`
//  (Wirkung) wählt den Empfänger und erhöht die HP.
//  Fallback: lief `payActivationCost` nicht (anderer Spielweg), zahlt
//  `onPlay` die Kosten wie früher selbst.
//
//  Animation: snake devour on sacrifice, golden
//  sparkles on buffed hero.
// ═══════════════════════════════════════════

/**
 * Get heroes eligible for sacrifice: alive, originally owned by the player.
 */
function getSacrificeTargets(gs, pi, engine) {
  const ps = gs.players[pi];
  const targets = [];
  // W79 (White Sacrificial Bull): eine Kreatur, die auch als Hero zählt, ist ein zulässiges Opfer — kontrolliert UND ursprünglich vom Spieler (Besitzer).
  for (const b of (engine?.heldKreaturen?.(pi) || [])) {
    if (engine.kartenBesitzerVon(b) !== pi) continue;
    const seite = engine.physicalSide(b);
    targets.push({ id: `equip-${seite}-${b.heroIdx}-${b.zoneSlot}`, type: 'equip', owner: seite, heroIdx: b.heroIdx, slotIdx: b.zoneSlot, cardName: b.name, cardInstance: b });
  }
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const hero = ps.heroes[hi];
    if (!hero?.name || hero.hp <= 0) continue;
    // Must be originally owned (not temporarily controlled)
    if (hero._originalOwner !== undefined && hero._originalOwner !== pi) continue;
    if (engine?.heldNichtBesiegbar?.(hero)) continue;   // Lyta/Succubus: „cannot be defeated“ — kein zahlbares Opfer
    targets.push({
      id: `hero-${pi}-${hi}`,
      type: 'hero', owner: pi, heroIdx: hi,
      cardName: hero.name,
    });
  }
  return targets;
}

/**
 * W28a (Al, 21.10.2026: „'you control' = aktuelle Kontrolle, nicht Besitzer"): „Choose ANOTHER Hero YOU CONTROL" = die kontrollierten Helden (`getControlledHeroTargets`;
 * ein abgegebener eigener Held nein, ein uebernommener Gegnerheld ja; `owner` = Brettseite) ohne das Opfer (`opferIdx` = Index in der EIGENEN Spalte).
 * Das Opfer selbst („a Hero ORIGINALLY controlled by you") bleibt Besitz-/Spaltenregel des Kartentextes.
 */
function empfaengerFuer(engine, pi, opferIdx, opferInstId = null) {
  const helden = engine.getControlledHeroTargets(pi).filter(t => !(opferIdx >= 0 && t.owner === pi && t.heroIdx === opferIdx));
  // W79 (White Sacrificial Bull): auch eine Kreatur, die als Hero zählt, ist „another Hero you control" (außer dem geopferten Bull selbst).
  const bullen = (engine.heldKreaturen?.(pi) || []).filter(b => b.id !== opferInstId).map(b => {
    const seite = engine.physicalSide(b);
    return { id: `equip-${seite}-${b.heroIdx}-${b.zoneSlot}`, type: 'equip', owner: seite, heroIdx: b.heroIdx, slotIdx: b.zoneSlot, cardName: b.name, cardInstance: b };
  });
  return [...helden, ...bullen];
}

/**
 * KOSTEN (Z7c): Opfer wählen und besiegen. Läuft vor dem Reaktionsfenster
 * (`payActivationCost`) bzw. als Fallback am Anfang von `onPlay`.
 * Rückgabe: `{ heroIdx, name, maxHp }` des Opfers oder `null` (nicht zahlbar,
 * nichts passiert). W16g (S01-25): die Opferwahl ist abbrechbar (Rueckgabe `null`).
 */
async function payOpferKosten(engine, pi, inst) {
  const gs = engine.gs;
  const ps = gs.players[pi];

  const sacrificeTargets = getSacrificeTargets(gs, pi, engine).filter(t => empfaengerFuer(engine, pi, t.type === 'equip' ? -1 : t.heroIdx, t.type === 'equip' ? t.cardInstance.id : null).length > 0);   // W28a: es braucht einen Empfaenger, den ich kontrolliere
  if (sacrificeTargets.length < 1) return null;   // 1 Opfer + 1 anderer kontrollierter Held

  // Step 1: Pick hero to sacrifice
  const sacrificePick = await engine.promptEffectTarget(pi, sacrificeTargets, {
    title: 'Divine Gift of Sacrifice',
    description: 'Choose a Hero to sacrifice.',
    confirmLabel: '🐍 Sacrifice!',
    confirmClass: 'btn-danger',
    cancellable: true,   // W16g (S01-25): die Opferwahl ist die KOSTENwahl, noch nichts bezahlt -> Abbruch = Karte bleibt auf der Hand
    exclusiveTypes: true,
    maxPerType: { hero: 1, equip: 1 },
    maxTotal: 1,
  });

  if (!sacrificePick || sacrificePick.length === 0) return null;
  const sacTarget = sacrificeTargets.find(t => t.id === sacrificePick[0]);
  if (!sacTarget) return null;

  // W79: das Opfer ist ein Bull (Kreatur, die auch als Hero zählt) — geopfert wie jede Kreatur, sein max HP zählt.
  if (sacTarget.type === 'equip') {
    const bull = sacTarget.cardInstance;
    if (!bull || bull.zone !== 'support' || !engine.zaehltAlsHeld(bull)) return null;
    const bullMaxHp = bull.counters?.maxHp ?? engine._getCardDB()[bull.name]?.hp ?? 0;
    delete gs._kostenOpferWirker;
    const quelle = { owner: sacTarget.owner, heroIdx: bull.heroIdx, zoneSlot: bull.zoneSlot };
    engine._broadcastEvent('play_gift_essence', { phase: 'merken', from: quelle });
    engine._broadcastEvent('play_zone_animation', { type: 'snake_devour', ...quelle });
    await engine._delay(700);
    const weg = await engine.opfereKreatur(bull, { name: 'Divine Gift of Sacrifice', owner: pi, heroIdx: -1 }, { animation: false });
    if (!weg) return null;
    return { heroIdx: -1, instId: bull.id, name: bull.name, maxHp: bullMaxHp, quelle };
  }
  const sacHero = ps.heroes[sacTarget.heroIdx];
  if (!sacHero?.name || sacHero.hp <= 0) return null;
  const sacMaxHp = sacHero.maxHp || sacHero.hp;

  // Z7c: opfert sich der WIRKER selbst, darf der Zauber deshalb nicht fizzeln
  // (Engine `_kettenWirkerFizzelt` liest die Marke) — das Opfer ist Kosten, nicht Ausfall des Wirkers.
  delete gs._kostenOpferWirker;
  if ((inst?.heroOwner ?? pi) === pi && inst?.heroIdx === sacTarget.heroIdx) {
    gs._kostenOpferWirker = { pi, heroIdx: sacTarget.heroIdx, cardName: 'Divine Gift of Sacrifice' };
  }

  // Step 3: Snake devour animation on sacrificed hero; der Client merkt sich vorher sein Bild — seine Essenz strömt in Step 5 in den Empfänger (app-fx-146)
  const quelle = { owner: pi, heroIdx: sacTarget.heroIdx, zoneSlot: -1 };
  engine._broadcastEvent('play_gift_essence', { phase: 'merken', from: quelle });
  engine._broadcastEvent('play_zone_animation', {
    type: 'snake_devour', owner: pi,
    heroIdx: sacTarget.heroIdx, zoneSlot: -1,
  });
  await engine._delay(700);

  // Step 4: Defeat the sacrificed Hero — the shared NON-damage KO path
  // (same engine action Lunatic Golem tier-5 uses). A sacrifice is a
  // VOLUNTARY self-defeat the controller chose, so it must not be
  // vetoable by any protection — `respectFirstTurnProtection:false`
  // waives even the absolute game-start grace shield (the only gate a
  // non-damage defeat respects; it never touches the damage pipeline,
  // so Resistance / damage-immunity / negation can't block it either).
  // It STILL runs ON_HERO_KO + the generic `_extraLife` net, so a
  // Guardian Angel (or Trial of Coolness) on the sacrificed Hero
  // revives it — the sacrifice still "resolves" (its max HP was already
  // captured in `sacMaxHp`), the buff below still lands, and the Hero
  // comes back. We deliberately do NOT gate the rest of the effect on
  // the return value: a revived sacrifice is still a completed Gift.
  const _opferErg = await engine.actionDefeatHero(
    { name: 'Divine Gift of Sacrifice', owner: pi },
    sacHero,
    // `isSacrifice` flags the KO as a voluntary Hero sacrifice so
    // Temple of Sacrifice (and future "when a Hero is sacrificed" cards)
    // can react to it specifically, not to ordinary defeats.
    { reason: 'Divine Gift of Sacrifice', respectFirstTurnProtection: false, isSacrifice: true }
  );
  // Spielgestalter-Entscheidung 16.11.2026 (Vor-Niederlage-Fenster bei Helden-Opfern): ersetzt/negiert eine Hand-Reaktion die Niederlage des Opfers
  // (`opferErsetzt`), ist das Opfer NICHT bezahlt — die Wirkung braucht das Opfer („max HP of the sacrificed Hero"), also fizzelt die Karte, ist aber GESPIELT
  // (`gs._opferFizzle`, wie beim gerade noch geretteten Bull; Kostenwahl-Abbruch-Zweig der Engine). Ein Extra-Life-Opfer gilt weiter als besiegt (kein `opferErsetzt`).
  if (_opferErg?.opferErsetzt) {
    delete gs._kostenOpferWirker;
    gs._opferFizzle = true;
    return null;
  }

  return { heroIdx: sacTarget.heroIdx, name: sacHero.name, maxHp: sacMaxHp, quelle };
}

/** Das Abbild des Opfers löst sich auf und strömt Pixel für Pixel in den Empfänger (app-fx-146); ohne bekannten Platz des Opfers der frühere Goldglanz. */
function essenz(engine, opfer, to) {
  const { szene, ESSENZ_MS } = require('./_film-szenen-shared');
  return opfer.quelle ? szene(engine, 'play_gift_essence', { phase: 'essenz', from: opfer.quelle, to }, ESSENZ_MS) : szene(engine, 'play_zone_animation', { type: 'gold_sparkle', ...to }, 400);
}

/**
 * WIRKUNG: Empfänger wählen und Max-/Aktuelle HP um die Max-HP des Opfers erhöhen.
 * `opfer` = Ergebnis von `payOpferKosten` (Kosten bereits bezahlt). Rückgabe `true`,
 * wenn der Zauber (auch als Verpuffer) aufgelöst hat, `false` = Abbruch (nur ohne bezahlte Kosten).
 */
async function doSacrifice(engine, pi, opfer) {
  const gs = engine.gs;
  const ps = gs.players[pi];

  // If game ended from all heroes dead, stop
  if (gs.result) return true;

  // Step 2: Pick hero to receive the buff (exclude sacrificed hero)
  const buffTargets = empfaengerFuer(engine, pi, opfer.heroIdx, opfer.instId ?? null);   // W28a: „another Hero you control"
  if (buffTargets.length === 0) {
    // Kosten sind bezahlt (Z7c), aber es gibt keinen Empfänger mehr (in der Kette gefallen): verpufft.
    engine.log('divine_gift_sacrifice_no_target', { player: ps.username, sacrificed: opfer.name });
    return true;
  }

  let buffTarget;
  if (buffTargets.length === 1) {
    buffTarget = buffTargets[0]; // Auto-select if only 1 option
  } else {
    const buffPick = await engine.promptEffectTarget(pi, buffTargets, {
      title: 'Divine Gift of Sacrifice',
      description: `Choose a Hero to receive +${opfer.maxHp} max HP from ${opfer.name}.`,
      confirmLabel: '✨ Empower!',
      confirmClass: 'btn-success',
      cancellable: false,   // W16g: Pflichtwahl NACH dem Zusagepunkt — das Opfer (Kosten) ist schon bezahlt
      greenSelect: true,
      exclusiveTypes: true,
      maxPerType: { hero: 1, equip: 1 },
      maxTotal: 1,
    });

    if (!buffPick || buffPick.length === 0) return true;   // Kosten bezahlt: kein Abbruch mehr
    buffTarget = buffTargets.find(t => t.id === buffPick[0]);
    if (!buffTarget) return true;
  }

  // W79: der Empfänger ist ein Bull — max und aktuelle HP der Kreatur wachsen um das max HP des Opfers.
  if (buffTarget.type === 'equip') {
    const bull = buffTarget.cardInstance;
    if (!bull || bull.zone !== 'support' || !engine.zaehltAlsHeld(bull)) return true;
    await essenz(engine, opfer, { owner: buffTarget.owner, heroIdx: bull.heroIdx, zoneSlot: bull.zoneSlot });
    engine.increaseMaxHp(bull, opfer.maxHp, { source: { name: 'Divine Gift of Sacrifice', owner: pi } });
    engine.log('divine_gift_sacrifice', { player: ps.username, sacrificed: opfer.name, sacMaxHp: opfer.maxHp, buffed: bull.name, newMaxHp: bull.counters?.maxHp });
    if (!ps._oncePerGameUsed) ps._oncePerGameUsed = new Set();
    ps._oncePerGameUsed.add('divineGift');
    engine.sync();
    return true;
  }
  const buffHero = gs.players[buffTarget.owner]?.heroes?.[buffTarget.heroIdx];
  if (!buffHero?.name || buffHero.hp <= 0) return true;

  // Step 5: Die Essenz des Opfers strömt in den Empfänger
  await essenz(engine, opfer, { owner: buffTarget.owner, heroIdx: buffTarget.heroIdx, zoneSlot: -1 });

  // Step 6: Increase current and max HP
  // W13 (Q144): Resistance blockt den Max-HP-Gewinn (zentraler Pruefer; Opfer und Animation sind schon passiert).
  if (await engine.heroNonDamageEffectBlocked(buffTarget.owner, buffTarget.heroIdx, 'max_hp', { sourceOwner: pi, source: 'Divine Gift of Sacrifice', amount: opfer.maxHp })) {
    engine.sync();
    return true;
  }
  engine.increaseMaxHp(buffHero, opfer.maxHp);

  engine.log('divine_gift_sacrifice', {
    player: ps.username,
    sacrificed: opfer.name, sacMaxHp: opfer.maxHp,
    buffed: buffHero.name, newMaxHp: buffHero.maxHp,
  });

  // Mark Divine Gift as used
  if (!ps._oncePerGameUsed) ps._oncePerGameUsed = new Set();
  ps._oncePerGameUsed.add('divineGift');

  engine.sync();
  return true;
}

// ── CPU helper: hero "value" heuristic ─────────────────────────────
// Used to pick the LEAST valuable hero for sacrifice and the MOST
// valuable hero for the buff. Combines several "this hero is doing
// work" signals into a single score:
//
//   • Ability stack size — more abilities attached = more invested
//     (Wisdom, Toughness, Fighting, Friendship stacks on a carry).
//   • Spell-school strength — the hero's max school level scales
//     directly with which Spells/Attacks they can resolve. A hero
//     with Magic Arts Lv3 is the deck's spellcaster carry by
//     definition.
//   • Engine-ability bonus — Divinity / Wisdom / future engine
//     abilities (whatever declares `cpuMeta.engineValue`) compound
//     the carry signal.
//   • Equipped artifacts — each support zone occupancy is investment.
//   • Hero's own ATK — small modifier so beefy attackers register
//     above pure utility heroes when nothing else differentiates.
//
// Deliberately does NOT use current HP — the user's bug report had
// the carry sitting at 50 HP precisely BECAUSE it was the most
// active hero. Penalising "already-damaged" would re-cause the
// "sacrifice the useful one" picker bug.
const SPELL_SCHOOLS = [
  'Destruction Magic', 'Support Magic', 'Magic Arts',
  'Decay Magic', 'Summoning Magic',
];
function cpuHeroValue(engine, ownerIdx, heroIdx) {
  const ps = engine.gs.players[ownerIdx];
  const hero = ps?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return -Infinity;
  let value = 0;
  const abZones = ps.abilityZones?.[heroIdx] || [];
  // 1. Ability stack size (15 per stack — same weight evaluateState uses).
  for (const slot of abZones) {
    if (!slot || slot.length === 0) continue;
    value += slot.length * 15;
  }
  // 2. Max spell-school level — caster carry signal. Multiplied
  //    aggressively because a Lv3 caster is what wins the game.
  let maxSchool = 0;
  for (const school of SPELL_SCHOOLS) {
    let lvl = 0;
    try { lvl = engine.countAbilitiesForSchool(school, abZones); } catch {}
    if (lvl > maxSchool) maxSchool = lvl;
  }
  value += maxSchool * 30;
  // 3. Engine abilities (Divinity = 120, future engines TBD).
  //    Lazy-load to avoid pulling _loader at module top.
  let engineBonus = 0;
  try {
    const { loadCardEffect } = require('./_loader');
    for (const slot of abZones) {
      if (!slot || slot.length === 0) continue;
      const base = loadCardEffect(slot[0]);
      const ev = base?.cpuMeta?.engineValue || 0;
      if (ev > 0) engineBonus += ev * slot.length;
    }
  } catch {}
  value += engineBonus;
  // 4. Equipped artifacts (every support occupant = +10).
  const sup = ps.supportZones?.[heroIdx] || [];
  for (const slot of sup) {
    if ((slot || []).length > 0) value += 10;
  }
  // 5. Hero ATK as a tiebreaker.
  value += (hero.atk || 0) * 0.1;
  return value;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'snake_devour' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  // Inherent additional Action — played during own Main Phase at Sorcery speed.
  inherentAction: true,
  oncePerGame: true,
  oncePerGameKey: 'divineGift',

  /**
   * CPU target picker — fires for both prompts (sacrifice pick + buff
   * pick) since both go through the engine's promptEffectTarget. The
   * description text disambiguates which prompt we're answering:
   *   • "Choose a Hero to sacrifice." → pick LEAST valuable.
   *   • "Choose a Hero to receive +N max HP …" → pick MOST valuable.
   *
   * Without this override, both prompts fall through to the generic
   * "shuffle own targets, ascended-first" picker — which doesn't
   * distinguish a 50-HP main caster from an idle utility hero, and
   * happily sacrifices the wrong one. Picking by `cpuHeroValue` (see
   * top of file) lifts the heuristic to "engine investment + spell
   * school + equipped artifacts" so the carry is recognised.
   */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'target') return undefined;
    const targets = promptData?.validTargets || [];
    if (targets.length === 0) return undefined;
    const description = promptData?.config?.description || '';
    const isBuffPick = /receive\s+\+|to receive/i.test(description);
    // Score every valid hero target by carry-value heuristic.
    const scored = targets
      .filter(t => t.type === 'hero')
      .map(t => ({ id: t.id, score: cpuHeroValue(engine, t.owner, t.heroIdx) }));
    if (scored.length === 0) return undefined;
    if (isBuffPick) {
      // Buff: pick HIGHEST value. Ties broken by lower current HP
      // (already-damaged carry needs the cushion more).
      const gs = engine.gs;
      scored.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        const heroA = gs.players?.[
          targets.find(t => t.id === a.id)?.owner
        ]?.heroes?.[targets.find(t => t.id === a.id)?.heroIdx];
        const heroB = gs.players?.[
          targets.find(t => t.id === b.id)?.owner
        ]?.heroes?.[targets.find(t => t.id === b.id)?.heroIdx];
        return (heroA?.hp || Infinity) - (heroB?.hp || Infinity);
      });
    } else {
      // Sacrifice: pick LOWEST value (least useful hero).
      scored.sort((a, b) => a.score - b.score);
    }
    return [scored[0].id];
  },

  // CPU hint: sacrificing an own hero in Main Phase 1 costs that hero's
  // Action Phase. The correct order is "use the about-to-be-sacrificed
  // caster first, THEN sacrifice in Main Phase 2". This flag tells the
  // CPU brain to defer the proactive play until Main Phase 2 so the
  // caster is still alive when the Action Phase opens. See
  // `fireAdditionalActions` in cards/effects/_cpu.js.
  cpuDelayToMainPhase2: true,

  /**
   * Play condition: need 2+ originally-owned alive heroes (one to sacrifice,
   * one to receive the buff).
   */
  spellPlayCondition(gs, pi, engine) {
    if (engine) return getSacrificeTargets(gs, pi, engine).some(t => empfaengerFuer(engine, pi, t.type === 'equip' ? -1 : t.heroIdx, t.type === 'equip' ? t.cardInstance.id : null).length > 0);   // W28a (+ W79: Bull)
    return getSacrificeTargets(gs, pi, engine).length >= 2;
  },

  /**
   * ★ Z7c: das Opfer („to play this card") wird VOR dem Reaktionsfenster bezahlt — eine
   * Negation der Karte (Silence, The Master's Plan …) macht es nicht ungeschehen.
   * Die Instanz merkt sich das Opfer für `onPlay`.
   */
  async payActivationCost(ctx) {
    const opfer = await payOpferKosten(ctx._engine, ctx.cardOwner, ctx.card);
    if (opfer && ctx.card) ctx.card._opfer = opfer;
    if (!opfer) return false;   // W16g (S01-25): Abbruch der Opferwahl = Kosten nicht bezahlt -> Karte bleibt auf der Hand (server.js `_kostenAbbruch`)
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;

      // Kosten schon bezahlt? Sonst (anderer Spielweg ohne `payActivationCost`) jetzt zahlen.
      let opfer = ctx.card?._opfer;
      if (!opfer) opfer = await payOpferKosten(engine, pi, ctx.card);
      delete gs._kostenOpferWirker;   // nur für die Dauer der Kette nötig
      if (!opfer) { gs._spellCancelled = true; return; }
      if (ctx.card) delete ctx.card._opfer;

      const success = await doSacrifice(engine, pi, opfer);
      if (!success) {
        gs._spellCancelled = true;
      }
    },
  },
};
