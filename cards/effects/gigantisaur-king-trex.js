// ═══════════════════════════════════════════
//  CARD EFFECT: "Gigantisaur King Trex"
//  Creature (Normal, Lv3, Summoning Magic) — Gigantisaurs
//  HP 400, secret_rare
//
//  ① UNIQUENESS — Trex's per-Hero archetype rule
//    is RELAXED: he CAN be summoned onto a Hero
//    that already hosts another Gigantisaur, but
//    only if that Gigantisaur is sacrificable
//    (i.e. not another Trex). In that case Trex's
//    `beforeSummon` auto-picks that Hero's
//    Gigantisaur as the tribute — no player
//    prompt. If the target Hero has NO Gigantisaur,
//    `beforeSummon` falls back to the standard
//    sacrifice-pick prompt (any sacrificable
//    Gigantisaur on our side).
//
//    Card-effect placements that BYPASS
//    `beforeSummon` (Necromancy, Forceful Revival,
//    Soul Shard revives, Skullmael, …) don't run
//    the auto-sacrifice. Those paths typically
//    pre-check `canSummon` via
//    `isCreatureSummonable` and would see the
//    loose gate — `_bypassBeforeSummon: true` in
//    the ctxExtras of those calls re-applies the
//    strict per-Hero rule. Callers that don't
//    pass the flag inherit the loose gate as
//    accepted behaviour.
//
//  ② TRIBUTE SUMMON — Summoning is an additional
//    Action (`inherentAction: true` so the action
//    slot isn't consumed).
//
//  ③ PASSIVE — „While you control this Creature, the
//    levels of all "Gigantisaur" Creatures in your
//    hand are reduced to 0": laufende Senkung über den
//    Vertrag `reduceCardLevel` (unten), keine Stempel
//    an Helden. Freeze/Stun/Negation legen sie still
//    (Engine, `isCardPassiveDormant`).
// ═══════════════════════════════════════════

const { anyName, hatName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const {
  isGigantisaurCreature, heroHasGigantisaur, beschwoerHelden,
} = require('./_gigantisaurs-shared');

const T = require('./_teocuilatl-shared');   // W17a: Landung im frei gewordenen Platz (`placeAfterSacrificeSwap`), Held-Prüfung
const { isSeat } = require('./_opp');

const CARD_NAME = 'Gigantisaur King Trex';

/**
 * Sacrifice candidates for King Trex: own Gigantisaur Creatures in
 * support, excluding any King Trex (the card text explicitly
 * exempts itself) and the just-being-summoned dummy if present.
 */
function _trexSacrificeCandidates(engine, pi, selfId) {
  const cs = engine.getSacrificableCreatures(pi);
  return cs.filter(c =>
    anyName(c.inst || { name: c.cardName }, (n) => isGigantisaurCreature(n, engine))
    && !hatName(c.inst || { name: c.cardName }, CARD_NAME)
    && (!selfId || c.inst.id !== selfId)
  );
}

// ── W17a (Al, 19.10.2026): Ersetzen bei vollem Brett ─────────────────────────────────────────────────────────────
// „Das ist eine generelle Regel für ALLE Creatures, die andere Karten in Support Zonen ersetzen": Trex opfert einen Gigantisaur und darf
// dessen Platz einnehmen (Wurf auf den Gigantisaur), auch wenn das Brett sonst voll ist - NUR in Zonen mit exakt EINER Karte
// (`engine.zoneFreiNachKostenzahlung`; Alice, the Transfer Student kann mehrere Karten in eine Zone legen).
/** Opferbarer Gigantisaur im Platz (`heroOwner` = Brettseite, `heroIdx`, `slotIdx`), dessen Zone danach frei ist - sonst null. */
function _tributImPlatz(engine, pi, heroIdx, slotIdx, heroOwner = pi) {
  if (!engine.zoneFreiNachKostenzahlung(heroOwner, heroIdx, slotIdx)) return null;
  if (!T.heroCanSummon(engine, pi, heroIdx, CARD_NAME, heroOwner)) return null;
  const c = _trexSacrificeCandidates(engine, pi, null).find(x => x.inst.zone === 'support'
    && (x.inst.owner ?? pi) === heroOwner && x.inst.heroIdx === heroIdx && x.inst.zoneSlot === slotIdx);
  return c || null;
}
/** Alle Wurfziele (Platz eines opferbaren Gigantisaurs). `owner` = Brettseite, nur gesetzt, wenn != pi. */
function _wurfZiele(engine, pi) {
  const out = [];
  for (const c of _trexSacrificeCandidates(engine, pi, null)) {
    const seite = c.inst.owner ?? pi;
    if (c.inst.zone !== 'support' || !_tributImPlatz(engine, pi, c.inst.heroIdx, c.inst.zoneSlot, seite)) continue;
    out.push(seite !== pi ? { heroIdx: c.inst.heroIdx, slotIdx: c.inst.zoneSlot, owner: seite } : { heroIdx: c.inst.heroIdx, slotIdx: c.inst.zoneSlot });
  }
  return out;
}

/**
 * Den Tribut ohne Rueckfrage opfern (Messer-Bild, `onCreatureSacrificed`, Zerstoerung mit Todes-Signalen). `true` = bezahlt.
 * Ausgelagert aus `paySummonCost` (W17a), damit der Wurf auf den Gigantisaur-Platz denselben Ablauf nutzt.
 */
async function _opfereTribut(engine, pi, heroIdx, onHero) {
  const tribute = onHero.inst;
  const tributeName = onHero.cardName;
  const source = { name: CARD_NAME, owner: pi, heroIdx };
  // ON_CREATURE_SACRIFICED before destroy — same ordering
  // `resolveSacrificeCost` uses so listeners see the live inst.
  try {
    // Flavor: Trex chomps its tribute — same `dino_bite` animation
    // Spinor uses, scaled to a moderate-strong bite.
    engine._broadcastEvent('play_zone_animation', {
      type: 'dino_bite',
      owner: tribute.owner,
      heroIdx: tribute.heroIdx,
      zoneSlot: tribute.zoneSlot,
      damage: 300,
    });
    await engine._delay(550);
    await engine.runHooks('onCreatureSacrificed', {
      creature: tribute,
      cardName: tributeName,
      owner: tribute.owner,
      heroIdx: tribute.heroIdx,
      zoneSlot: tribute.zoneSlot,
      source,
      _skipReactionCheck: true,
    });
    await engine.actionDestroyCard(source, tribute, {
      fireCreatureDeath: true,
      einaescherung: true,   // Opfer: verbrennt (Client: app-fx-66)
    });
  } catch (err) {
    console.error(`[${CARD_NAME}] auto-tribute failed:`, err.message);
    return false;
  }
  engine.log('king_trex_auto_tribute', {
    player: engine.gs.players[pi]?.username,
    tribute: tributeName, heroIdx,
  });
  return true;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'dino_bite' }, impactMs: 260,
  },

  activeIn: ['support'],
  /**
   * „While you control this Creature, the levels of all "Gigantisaur" Creatures in your hand are reduced to 0" — laufende Senkung über den Engine-Vertrag:
   * gilt sofort, für jeden kontrollierten Helden, nur für Handkarten; stillgelegte Trexe (gefroren/betäubt/negiert) lässt die Engine selbst aus. Mehrere Trexe
   * zählen einmal, damit Zuschläge (Celia & Co.) nicht mit weggesenkt werden.
   */
  reduceCardLevel(cardData, engine, ownerIdx, inst, _heroIdx, evalOpts) {
    if (!cardData || evalOpts?.pileSide || (evalOpts?.inst && evalOpts.inst.zone === 'support')) return 0;
    if (!isGigantisaurCreature(cardData.name, engine)) return 0;
    const erster = engine.cardInstances.find(c => c.zone === 'support' && !c.faceDown && c.name === inst.name
      && engine.effektiveSeiten(c).controller === ownerIdx && !engine.isCardPassiveDormant(c));
    return !erster || erster.id === inst.id ? (cardData.level || 0) : 0;   // stufe-ok: Kreatur, kein Spell; Senkung um die gedruckte Stufe = 0
  },
  // Free additional Action — the play itself doesn't consume the
  // host Hero's action slot. Same pattern as 500 Piranhas.
  inherentAction: true,

  /**
   * Hero already host another Gigantisaur for the per-Hero check?
   * Self-excludes the in-flight Trex dummy.
   */
  // (internal helper — defined as a closure over isGigantisaurCreature)

  /**
   * canSummon — relaxed per-Hero rule:
   *   • Need ≥1 sacrificable Gigantisaur (any Hero) overall.
   *   • Per-Hero (cardHeroIdx >= 0): allow if the target Hero is
   *     Gigantisaur-free, OR if a sacrificable Gigantisaur sits ON
   *     THAT HERO (auto-sacrifice path frees its slot of the rule).
   *   • Card-wide (cardHeroIdx === -1): allow iff SOME capable Hero
   *     satisfies the per-Hero check above.
   *
   * Heroes with only a non-sacrificable Gigantisaur (another Trex)
   * are refused — the auto-sacrifice would fail and the strict
   * archetype rule kicks in.
   */
  canSummon(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const selfId = ctx.card?.id;
    const ps = engine.gs?.players?.[pi];
    if (!ps) return false;

    const candidates = _trexSacrificeCandidates(engine, pi, selfId);
    if (candidates.length === 0) return false;

    // STRICT mode — auto-sacrifice path won't run (card-effect
    // placement that bypasses beforeSummon). Callers opt in via
    // `isCreatureSummonable(..., { _bypassBeforeSummon: true })`.
    // In strict mode the standard archetype rule applies: refuse
    // any Hero already hosting a Gigantisaur (other than the
    // in-flight Trex dummy).
    const strict = ctx._bypassBeforeSummon === true;

    // Brettseite des Helden, nicht Kontrolle der Kreatur („in its Support Zones"); ein übernommener Held steht auf der anderen Seite.
    const belegt = (seite, hi) => heroHasGigantisaur(engine, seite, hi, selfId);
    const opferDort = (seite, hi) => candidates.some(c => c.inst.heroIdx === hi && engine.physicalSide(c.inst) === seite);

    if (typeof heroIdx === 'number' && heroIdx >= 0) {
      const seite = ctx.cardHeroOwner ?? pi;
      if (!belegt(seite, heroIdx)) return true;
      if (strict) return false;
      // Hero hosts a Gigantisaur — must be sacrificable.
      return opferDort(seite, heroIdx);
    }

    const cardData = engine._getCardDB()[ctx.cardName];
    if (!cardData) return true;
    if (beschwoerHelden(engine, pi, cardData).some(h => !belegt(h.physOwner, h.heroIdx) || (!strict && opferDort(h.physOwner, h.heroIdx)))) return true;
    return false;
  },

  /**
   * Pay the tribute cost.
   *   • If the target Hero already hosts a sacrificable Gigantisaur,
   *     AUTO-PICK that one as the tribute (no prompt) — fulfilling
   *     the "summon to that Hero ⇒ sacrifice that Hero's Gigantisaur"
   *     rule. Runs the same `onCreatureSacrificed` + `actionDestroyCard`
   *     pair `resolveSacrificeCost` uses, so on-sacrifice / on-death
   *     triggers (Hell Fox, etc.) fire identically.
   *   • Otherwise, run the standard pick-from-anywhere prompt.
   *   • Cancel or no valid candidate → refuse the summon.
   */
  // ★ W4b (Al, Welle 4): das Opfer des Gigantisaurs ist ein KOSTENPUNKT der Beschwörung und wird VOR dem Reaktionsfenster bezahlt (`paySummonCost`,
  // Engine `_payCreatureSummonCost`); wird die Beschwörung danach komplett negiert (Off Duty …), bleibt er bezahlt.
  // `beforeSummon` zahlt nur noch, wenn `paySummonCost` nicht lief (Effekt-Beschwörungen u. ä.; `ctx._summonKosten` fehlt).
  paySummonCost: async (ctx) => {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const selfId = ctx.card?.id;
    const candidates = _trexSacrificeCandidates(engine, pi, selfId);
    if (candidates.length === 0) return false;

    // W17a: Wurf auf den Platz eines Gigantisaurs (Ersetzen bei vollem Brett) - genau DIESEN opfern und seinen Platz einnehmen. Die Marke
    // bleibt gesetzt (`beforeSummon` räumt sie ab); der Platz ist bis zur Landung gehalten (kein Todes-Trigger schnappt ihn weg).
    const req = engine.gs.players[pi]?._requestedBouncePlaceSlot;
    if (req) {
      const heroOwner = isSeat(engine.gs, req.heroOwner) ? req.heroOwner : pi;
      const occ = _tributImPlatz(engine, pi, req.heroIdx, req.slotIdx, heroOwner);
      if (!occ) return false;
      engine.haltePlatzFuerTausch(heroOwner, req.heroIdx, req.slotIdx);
      if (!(await _opfereTribut(engine, pi, req.heroIdx, occ))) return false;
      return { kind: 'swap', heroIdx: req.heroIdx, slotIdx: req.slotIdx, heroOwner, occName: occ.cardName };
    }

    // Auto-sacrifice path: a sacrificable Gigantisaur sits ON the
    // target Hero. Pick it without prompting.
    const seite = ctx.cardHeroOwner ?? pi;
    const onHero = candidates.find(c => c.inst.heroIdx === heroIdx && engine.physicalSide(c.inst) === seite);
    if (onHero) {
      return (await _opfereTribut(engine, pi, heroIdx, onHero)) ? { kind: 'none' } : false;
    }

    // Standard prompt path — Hero has no Gigantisaur, pick one from
    // anywhere on our side. `sacrificeAnimation: 'dino_bite'`
    // overrides the default knife-plunge so the tribute gets chomped
    // by Trex's jaws (matches Spinor's bite visual).
    const sacrificed = await engine.resolveSacrificeCost(ctx, {
      minCount: 1,
      maxCount: 1,
      // Re-narrow inside resolveSacrificeCost — defense in depth.
      filter: (c) => anyName(c.inst || { name: c.cardName }, (n) => isGigantisaurCreature(n, engine))
        && !hatName(c.inst || { name: c.cardName }, CARD_NAME)
        && (!selfId || c.inst.id !== selfId),
      title: `${CARD_NAME} — Tribute`,
      description: 'Sacrifice 1 of your Gigantisaur Creatures (other than Gigantisaur King Trex) to summon Gigantisaur King Trex.',
      confirmLabel: '🦖 Sacrifice & Summon!',
      confirmClass: 'btn-danger',
      cancellable: true,
      sacrificeAnimation: 'dino_bite',
      sacrificeAnimationDelay: 550,
      sacrificeAnimationExtras: { damage: 300 },
    });
    return sacrificed ? { kind: 'none' } : false;
  },

  async beforeSummon(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    // W4b: Kosten schon vor dem Reaktionsfenster bezahlt -> nur noch landen (W17a: bei einem Tausch im Platz des Gigantisaurs).
    const pre = ctx._summonKosten;
    if (pre) {
      if (ps?._requestedBouncePlaceSlot) delete ps._requestedBouncePlaceSlot;
      if (ps?._requestedNormalSummonSlot) delete ps._requestedNormalSummonSlot;
      return pre.kind === 'swap' ? await T.placeAfterSacrificeSwap(engine, pi, pre, CARD_NAME) : true;
    }
    // Ohne `paySummonCost`-Lauf (Effekt-Beschwörung o. ä.): wie früher selbst zahlen; eine Wurf-Marke gilt dort nicht.
    if (ps?._requestedBouncePlaceSlot) delete ps._requestedBouncePlaceSlot;
    return (await module.exports.paySummonCost(ctx)) !== false;
  },

  // W17a (Al, 19.10.2026): Ersetzen-Vertrag (Muster Teocuilatl-Trio): Trex darf bei vollem Brett den Platz des geopferten Gigantisaurs
  // einnehmen - nur in Zonen mit exakt einer Karte. Die Opferung ist eine Handlung des Helden (gefroren/betäubt/negiert: nein).
  requiresActiveCaster: true,
  canBypassFreeZoneRequirement(gs, pi, heroIdx, cardData, engine) {
    return _wurfZiele(engine, pi).some(s => s.heroIdx === heroIdx && (s.owner ?? pi) === pi);
  },
  canPlaceOnOccupiedSlot(gs, pi, heroIdx, slotIdx, engine, heroOwner = pi) {
    return !!_tributImPlatz(engine, pi, heroIdx, slotIdx, heroOwner);
  },
  getBouncePlacementTargets(gs, pi, engine) {
    return _wurfZiele(engine, pi);
  },

  hooks: {},
};
