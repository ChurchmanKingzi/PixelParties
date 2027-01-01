// ═══════════════════════════════════════════
//  HERO EFFECT: "Hel, the Bound Specter"
//  Hero (HP 250 / ATK 50 — Magic Arts +
//  Necromancy starting abilities)
//
//  EFFECT (per cards.json):
//   "At the start of the game, before both
//    players draw their starting hands, choose an
//    equippable Artifact with a Cost of 20 or
//    less from your deck and equip it to this
//    Hero without paying its Cost. At the end of
//    your turn, if this Hero does not have an
//    Artifact equipped to it by its own effect,
//    immediately equip an Artifact with the same
//    name from your hand or discard pile to this
//    Hero by paying its Cost. If you can't,
//    defeat this Hero. While this Hero has an
//    Artifact equipped to it by its own effect,
//    halve any damage it would take (rounded up)."
//
//  ── "equipped to it by its own effect" ──
//  Tracked by an instance marker
//  (`inst.counters._helEffectEquip = true`) set
//  ONLY when Hel's own effect places the equip
//  (game-start tutor OR the forced end-of-turn
//  re-equip). A copy the player equips manually
//  (paying its Cost themselves, normal play) is
//  NOT marked, so it does not satisfy the upkeep
//  and does not grant the damage halving — exactly
//  the text ("by its own effect").
//
//  The "same name" reference is locked in the
//  first time Hel's effect equips something —
//  stored on the Hero object as
//  `_helEffectArtifactName`. Every later forced
//  re-equip pulls a copy of that same name.
//
//  ── Game start (onBeforeHandDraw) ──
//  Mirrors Bill / Sid: wait out the GO
//  FIRST/SECOND announcement (skipped in puzzles),
//  raise the `heroEffectPending` banner, then a
//  MANDATORY single-pick gallery of every distinct
//  deck Artifact whose subtype is Equipment, Cost
//  ≤ 20, and that Hel may legitimately receive.
//  Hel may NOT bypass an Equip's own equipping
//  restrictions: Equips that aren't normally
//  Hero-equippable from hand are excluded —
//  `neverPlayable` / `playableFromCoolnessStack`
//  (Coolness-Stack-only Modnir / Swellpnir),
//  `placesOnOpponentBoard` (Powder Keg), and any
//  `canEquipToHero` gate are all honoured (see
//  `_helCanUseEquip`). The chosen copy
//  leaves the deck and is equipped to Hel WITHOUT
//  paying its Cost. If the deck holds no eligible
//  Artifact the effect simply can't start — Hel
//  then has no own-effect artifact, so her first
//  end-of-turn upkeep defeats her (rules as
//  written: "If you can't, defeat this Hero").
//
//  ── End of your turn (onTurnEnd) ──
//  Fires only on Hel's controller's own turn end,
//  Hel alive. If an own-effect artifact is still
//  equipped to her → nothing to do. Otherwise she
//  MUST re-equip a same-named Artifact from hand
//  OR discard, paying its Cost. "Can't" — and
//  therefore "defeat this Hero" — covers: no
//  reference name (never got a starting equip), no
//  copy in hand/discard, Cost unpayable (gold-
//  locked or insufficient Gold), no free Support
//  Zone on Hel, or the equip's own `canEquipToHero`
//  now rejects Hel. When a copy sits in BOTH hand
//  and discard the player chooses the source (the
//  effect is mandatory — they must pick one); when
//  only one source has it, it's automatic.
//
//  ── Damage halving (beforeDamage) ──
//  While an own-effect artifact is equipped to
//  Hel, incoming damage to Hel is halved ROUNDED
//  UP → new = ceil(amount/2), i.e. reduce by
//  floor(amount/2), via `ctx.modifyAmount`. True
//  damage (`actionDealTrueDamage`) never runs
//  BEFORE_DAMAGE, so it is correctly NOT halved
//  ("cannot be reduced or negated").
//
//  The self-defeat passes `respectFirstTurn
//  Protection:false` — it is Hel's own rule's
//  consequence (a forced self-sacrifice) and must
//  land even under the game-start grace shield.
// ═══════════════════════════════════════════

const { hasCardType, baseCardName, schadenKommt } = require('./_hooks');
const { istHeldenTraeger } = require('./_gained-effects-shared');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Hel, the Bound Specter';
const MAX_START_COST = 20;

/** Equipment-subtype Artifact (honours any effective type override). */
function _isEquipmentArtifact(cd) {
  return !!cd && hasCardType(cd, 'Artifact')
    && (cd.subtype || '').toLowerCase() === 'equipment';
}

/**
 * May Hel's OWN effect legitimately equip `name` to her right now?
 *
 * Hel must NOT be allowed to bypass an Equip's own equipping
 * restrictions — an Equip she can't normally receive may not be
 * tutored / re-equipped by this effect either. Rejected (no hardcoded
 * names — driven entirely by the equip's own script flags):
 *   • `neverPlayable`            — no normal hand/equip path at all
 *                                  (Coolness-Stack-only Modnir /
 *                                  Swellpnir, and any future such Equip)
 *   • `playableFromCoolnessStack`— Coolness-Stack-only route (independent
 *                                  belt-and-suspenders to the above)
 *   • `placesOnOpponentBoard`    — cross-side-only (Powder Keg): never a
 *                                  legitimate self-equip onto Hel
 *   • `canEquipToHero` → false   — inherent per-Hero gate (one-per-Hero
 *                                  blockers, Lunatic Cycle chain, …)
 * Equips with none of these are freely equippable and allowed.
 */
function _helCanUseEquip(engine, pi, helHeroIdx, name) {
  let script;
  try { script = loadCardEffect(name); }
  catch { return false; }
  if (script) {
    if (script.neverPlayable === true) return false;
    if (script.playableFromCoolnessStack === true) return false;
    if (script.placesOnOpponentBoard === true) return false;
    if (typeof script.canEquipToHero === 'function') {
      try { return !!script.canEquipToHero(engine.gs, pi, helHeroIdx, engine); }
      catch { return false; }
    }
  }
  return true;
}

/** The live artifact instance equipped to Hel BY HER OWN EFFECT, or null. */
function _findOwnEffectArtifact(engine, ownerIdx, helHeroIdx) {
  // Styx 28.9.: `ownerIdx` = Brettseite von Hel; die Zone liegt dort,
  // gleich wer sie gerade kontrolliert.
  for (const inst of engine.cardInstances || []) {
    if (!inst?.counters?._helEffectEquip) continue;
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if (engine.physicalSide(inst) !== ownerIdx) continue;
    if (inst.heroIdx !== helHeroIdx) continue;
    return inst;
  }
  return null;
}

/** First empty Support Zone slot index on Hel (0–2), or -1 if full. */
function _firstFreeSupportSlot(ps, helHeroIdx) {
  const zones = ps.supportZones?.[helHeroIdx] || [[], [], []];
  for (let s = 0; s < require('./_hooks').grundZonen(ps, helHeroIdx); s++) {
    if ((zones[s] || []).length === 0) return s;
  }
  return -1;
}

/**
 * Place `name` into a free Support Zone of Hel (the player chooses), mark it as equipped
 * by Hel's own effect, fire the standard placement lifecycle (so the
 * equip's own onPlay — ATK grants, etc. — applies), and animate it.
 * Returns the tracked instance, or null if no slot was free.
 */
async function _equipOnHel(engine, pi, helHeroIdx, name, feld = pi) {
  // Styx 28.9.: Zone auf Hels Brettseite `feld`; die Karte gehoert `pi`.
  const ps = engine.gs.players[feld];
  const zonen = ps.supportZones?.[helHeroIdx] || [[], [], []];
  const frei = [...Array(require('./_hooks').grundZonen(ps, helHeroIdx)).keys()].filter(s => (zonen[s] || []).length === 0);
  const slot = await engine.platzAmHeldWaehlen(pi, feld, helHeroIdx, frei, name, CARD_NAME);
  if (slot < 0) return null;

  engine.zoneEinsetzen(ps, helHeroIdx, slot, name, { ersetzen: true });

  const inst = engine._trackCard(name, feld, 'support', helHeroIdx, slot);
  engine.einmalProSpielStempeln(pi, name);   // „You can only play 1 … per game" (Smug Coin): ANLEGEN gilt als „play" (Spielgestalter 25.12.2026)
  if (inst) {
    if (feld !== pi) inst.originalOwner = pi;   // Ablage beim Kontrolleur
    if (!inst.counters) inst.counters = {};
    inst.counters._helEffectEquip = true;
  }

  engine._broadcastEvent('summon_effect', {
    owner: feld, heroIdx: helHeroIdx, zoneSlot: slot, cardName: name,
  });

  await engine.runHooks('onPlay', {
    _onlyCard: inst, playedCard: inst, cardName: name,
    zone: 'support', heroIdx: helHeroIdx, zoneSlot: slot,
  });
  await engine.runHooks('onCardEnterZone', {
    enteringCard: inst, toZone: 'support', toHeroIdx: helHeroIdx,
  });

  engine.sync();
  await engine._delay(400);
  return inst;
}

module.exports = {
  activeIn: ['hero'],

  /** Night, the Herald of Chess löscht Hel: ihr Start-Teil ist gelaufen, das Artifact bleibt „an Artifact with the same name". */
  startTeilErben(engine, { alt, neu }) { if (alt._helEffectArtifactName) neu._helEffectArtifactName = alt._helEffectArtifactName; },

  /**
   * Night löscht Hel (Spielgestalter 24.12.2026): das per EIGENEM Effekt angelegte Artifact geht ausnahmsweise nicht in die Ablage, sondern wandert mit zu Night — und zählt dort weiter als „equipped
   * by its own effect" (Marke `_helEffectEquip` an der Instanz). Nur ohne freien Platz bzw. wenn das Artifact Night nicht erlaubt ist, gilt die Standardregel (Ablage). Läuft VOR dem Löschen.
   */
  async vorLoeschenMitnehmen(engine, { seite, von, nach, durch }) {
    const inst = _findOwnEffectArtifact(engine, seite, von);
    const slot = _firstFreeSupportSlot(engine.gs.players[seite], nach);
    if (!inst || slot < 0) return false;
    const r = await engine.actionTransferAttachment(inst, seite, nach, slot, { sourceName: durch, quiet: true, ignoreGateShield: true });
    return r?.success === true;
  },

  // CPU auto-responses for Hel's two prompts (routed here by title).
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || !promptData) return undefined;

    // Game-start tutor — pick the CHEAPEST eligible Artifact. The card's
    // recurring upkeep re-pays this Artifact's Cost every time it falls
    // off, so the lowest-Cost option is the most sustainable choice.
    if (promptData.type === 'cardGallery') {
      const cards = promptData.cards || [];
      if (!cards.length) return undefined;
      const sorted = [...cards].sort((a, b) =>
        (a.cost || 0) - (b.cost || 0)
        || String(a.name).localeCompare(String(b.name)));
      return { cardName: sorted[0].name };
    }

    // Re-equip source choice — prefer the Discard Pile, preserving hand
    // cards. (cancelLabel = "From Discard Pile" → false = cancel.)
    if (promptData.type === 'confirm') return false;

    return undefined;
  },

  hooks: {
    // ── Game start: tutor + free equip ──
    onBeforeHandDraw: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;
      const helHeroIdx = ctx.cardHeroIdx;
      const feld = ctx.cardHeroOwner ?? pi;   // Brettseite (gewonnen durch einen übernommenen Hero)
      const helHero = gs.players[feld]?.heroes?.[helHeroIdx];
      if (!helHero?.name) return;
      // Defensive: never run twice (reference already locked in).
      if (helHero._helEffectArtifactName) return;

      const cardDB = engine._getCardDB();
      const seen = new Set();
      const eligible = [];
      for (const name of (ps.mainDeck || [])) {
        if (seen.has(baseCardName(name))) continue;
        const cd = cardDB[name];
        if (!_isEquipmentArtifact(cd)) continue;
        if ((cd.cost || 0) > MAX_START_COST) continue;
        if (!_helCanUseEquip(engine, feld, helHeroIdx, name) || engine.einmalProSpielVerbraucht(pi, name)) continue;
        seen.add(baseCardName(name));
        eligible.push({ name, source: 'deck', cost: cd.cost || 0 });
      }

      if (eligible.length === 0 || _firstFreeSupportSlot(gs.players[feld], helHeroIdx) < 0) {   // mitten im Spiel gewonnen: ihre Zonen können voll sein
        // No eligible Artifact → no own-effect equip established. Hel's
        // first end-of-turn upkeep will defeat her (rules as written).
        engine.log('hel_no_starting_equip', { player: ps.username });
        return;
      }

      // Let the GO FIRST/SECOND announcement clear (Bill / Sid pattern).
      engine.sync();
      if (!engine.isPuzzle && !ctx.gainedEffect) await engine._delay(3800);
      gs.heroEffectPending = { ownerIdx: pi, heroName: CARD_NAME };
      engine.sync();

      try {
        eligible.sort((a, b) =>
          (a.cost || 0) - (b.cost || 0) || a.name.localeCompare(b.name));

        const res = await engine.promptGeneric(pi, {
          type: 'cardGallery',
          cards: eligible,
          title: CARD_NAME,
          description: `Choose an equippable Artifact with a Cost of ${MAX_START_COST} or less from your deck to equip to ${helHero.name} without paying its Cost.`,
          confirmLabel: '⚓ Equip!',
          confirmClass: 'btn-success',
          cancellable: false,
        });

        // Mandatory pick — fall back to the cheapest on a degenerate
        // empty response so the effect always resolves.
        const chosenName = (res && res.cardName) || eligible[0].name;

        await engine.takeFromPile(ps, 'deck', chosenName, { source: CARD_NAME });   // v820: Stapel-Schicht

        helHero._helEffectArtifactName = chosenName;
        engine._broadcastEvent('card_reveal', { cardName: CARD_NAME });
        await engine._delay(300);

        const inst = await _equipOnHel(engine, pi, helHeroIdx, chosenName, feld);
        engine.log('hel_start_equip', {
          player: ps.username, hero: helHero.name,
          artifact: chosenName, placed: !!inst,
        });
      } finally {
        gs.heroEffectPending = null;
      }
      engine.sync();
    },

    // ── End of your turn: upkeep / re-equip / defeat ──
    onTurnEnd: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardController ?? ctx.cardOwner;
      if (ctx.activePlayer !== pi) return;          // "your" turn only
      const helHeroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      if (!ps) return;
      // Styx 28.9.: Hel, ihre Zonen und ihre Ausruestung auf der Brettseite
      // `feld`; Hand, Ablage, Gold und Abfrage beim Kontrolleur `pi`.
      const feld = ctx.cardHeroOwner ?? pi;
      const helHero = ctx.attachedHero ?? gs.players[feld]?.heroes?.[helHeroIdx];
      if (!helHero?.name || helHero.hp <= 0) return; // gone / already dead

      // Still wearing an own-effect artifact → nothing to do.
      if (_findOwnEffectArtifact(engine, feld, helHeroIdx)) return;

      const name = helHero._helEffectArtifactName;
      const cardDB = engine._getCardDB();
      const cd = name ? cardDB[name] : null;
      const cost = cd ? engine.artifactPlayCost(pi, name, undefined, { heroIdx: helHeroIdx, heroOwner: feld }).cost : 0;   // „by paying its Cost“: samt Rabatten und Aufschlaegen (Fern, Rusting Crystal …)

      const doDefeat = async (reason) => {
        engine.log('hel_upkeep_defeat', {
          player: ps.username, hero: helHero.name,
          reason, ref: name || null,
        });
        // Dark-magic death — Hel is consumed by a violet skull-burst
        // (fits the death-goddess / Necromancy theme), not a generic
        // explosion. Same zone-animation channel Shield of Death uses.
        engine._broadcastEvent('play_zone_animation', {
          type: 'death_skulls', owner: feld, heroIdx: helHeroIdx, zoneSlot: -1,
        });
        await engine._delay(600);
        await engine.actionDefeatHero(
          { name: CARD_NAME, owner: pi, heroIdx: helHeroIdx },
          helHero,
          { reason: CARD_NAME, respectFirstTurnProtection: false },
        );
        engine.sync();
      };

      // "If you can't …" — every way the re-equip is impossible.
      // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): Hand + Vorrat.
      const handHas = !!name && engine.handUndVorratListe(pi).includes(name);
      const discHas = !!name && (ps.discardPile || []).includes(name);
      if (!name || !cd) return doDefeat('no_reference');
      if (!handHas && !discHas) return doDefeat('no_copy');
      // Z6 (H02-31): Kents Kreditrahmen zaehlt (`canAffordGold` statt rohem Goldvergleich) - "by paying its Cost" wie beim Handspiel.
      if (cost > 0 && (ps.goldLocked || !engine.canAffordGold(pi, cost, name))) return doDefeat('cant_pay');
      if (_firstFreeSupportSlot(gs.players[feld], helHeroIdx) < 0) return doDefeat('no_slot');
      if (!_helCanUseEquip(engine, feld, helHeroIdx, name) || engine.anlegenGesperrt(pi, name)) return doDefeat('cant_equip');
      // Als Vorgabe 29.9.: uebernommene Hel nur ausruestbar, wenn die
      // Uebernahme es erlaubt (Charme sperrt „its Support Zones") — sonst
      // „If you can't, defeat this Hero".
      if (feld !== pi && !engine.kontrollRechte(feld, helHeroIdx).ausruesten) return doDefeat('cant_equip');

      // Source: EIN Picker mit Herkunfts-Label (CARD_API „Mehrere Quellen = ein Picker") — hält BEIDE Stapel eine Kopie, zeigt die Galerie das Artefakt zweimal (HAND / DISCARD);
      // Pflichtwirkung, also nicht abbrechbar (kein „Cancel = Ablage" mehr). Sonst automatisch.
      let fromHand;
      if (handHas && discHas) {
        const pick = await engine.promptGeneric(pi, {
          type: 'cardGallery',
          cards: [{ name, source: 'hand' }, { name, source: 'discard' }],
          title: CARD_NAME,
          description: `${helHero.name}: equip "${name}" (Cost ${cost} Gold). Take it from your hand or from your discard pile?`,
          cancellable: false,
        });
        fromHand = pick?.source !== 'discard';
      } else {
        fromHand = handHas;
      }

      // Re-validate after the async prompt (defensive — nothing else
      // acts at our own turn end, but stay honest about the live piles).
      const liveHandHas = engine.handUndVorratListe(pi).includes(name);
      const liveDiscHas = (ps.discardPile || []).includes(name);
      if (fromHand && !liveHandHas) fromHand = liveDiscHas ? false : fromHand;
      if (!fromHand && !liveDiscHas) fromHand = liveHandHas ? true : fromHand;
      if (!liveHandHas && !liveDiscHas) return doDefeat('no_copy');
      if (_firstFreeSupportSlot(gs.players[feld], helHeroIdx) < 0) return doDefeat('no_slot');

      // Pay the Cost. Only now — failure here still means "can't".
      if (cost > 0) {
        const paid = await engine.mitReservierterZone(feld, helHeroIdx, _firstFreeSupportSlot(gs.players[feld], helHeroIdx), () => engine.actionSpendGold(pi, cost, { cardName: name }));   // der Platz ist vergeben (Criminal Monkee)
        if (!paid) return doDefeat('cant_pay');
      }

      // Remove one copy from the chosen pile, then equip it.
      if (fromHand) {
        const helQuelle = engine._rxQuelleFuer(ps, name);   // Hand oder Crestinas Vorrat
        if (helQuelle) engine.rxNimm(ps, helQuelle);
      } else {
        engine.takeFromPileSync(ps, 'discard', name, { source: 'Hel, the Bound Specter', _bypassPileLock: true, _bypassDiscardLock: true });   // Engine-direkt: Stapel-Schicht (Sperren prüft der Aufrufer vorher)
      }

      const inst = await _equipOnHel(engine, pi, helHeroIdx, name, feld);
      if (!inst) {
        // Slot vanished between the guard and placement (shouldn't
        // happen at own turn end) — Cost paid + copy consumed; the
        // re-equip still failed, so honour "defeat this Hero".
        return doDefeat('no_slot');
      }

      // Keep the reference in sync (unchanged — always the same name).
      helHero._helEffectArtifactName = name;
      engine.log('hel_reequip', {
        player: ps.username, hero: helHero.name,
        artifact: name, cost, from: fromHand ? 'hand' : 'discard',
      });
      engine.sync();
    },

    // ── Halve any damage Hel would take (rounded up) ──
    beforeDamage: async (ctx) => {
      const helInst = ctx.card;
      if (!istHeldenTraeger(helInst)) return;
      if (!schadenKommt(ctx)) return;
      const engine = ctx._engine;
      const ownerIdx = helInst.owner;
      const ps = engine.gs.players[ownerIdx];
      const helHero = ps?.heroes?.[helInst.heroIdx];
      if (!helHero || ctx.target !== helHero) return;       // only Hel
      if (!_findOwnEffectArtifact(engine, ownerIdx, helInst.heroIdx)) return;

      ctx.multiplyAmount(0.5);   // Punkt vor Strich (die Engine rundet auf): feste Boni und Abzüge anderer Karten kommen nach der Halbierung
    },
  },
};
