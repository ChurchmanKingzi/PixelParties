// ═══════════════════════════════════════════
//  CARD EFFECT: "Luna Kiai"
//  Creature (Summoning Magic Lv1) — 100 HP
//
//  Three independent features:
//
//  [A] Hand-activated reveal (reusable facility)
//      Click the ⚡ badge on Luna in hand to reveal
//      her for the rest of the turn and permanently
//      Burn one of your Heroes. Uses the shared
//      `handActivatedEffect` engine hook. HOPT'd
//      per copy per turn; the card stays in hand.
//
//  [B] Free-summon alt gate
//      When every live Hero you control is Burned,
//      summoning Luna costs an additional Action
//      slot for free (standard `inherentAction`).
//
//  [C] Board passive — Burn-tick max-HP bump
//      While Luna is in support, every Burn tick on
//      a Hero her controller owns bumps that Hero's
//      max HP by 60 (current HP is NOT healed — the
//      tick damage stands). Multiple Luna copies
//      stack. Matches card text: "While you control
//      this Creature, the max HP of Heroes you
//      control are increased by 60 everytime they
//      take Burn damage."
//
//  CPU hand-scoring (see `cpuStatusSelfValueInHand`):
//  While Luna sits in a CPU's hand, burning the
//  CPU's own Heroes registers as a net-POSITIVE
//  action for the target picker. Bigger boost for
//  the Hero whose burn completes the all-burned
//  combo (enables free summon).
// ═══════════════════════════════════════════

const CARD_NAME = 'Luna Kiai';
const { bullen } = require('./_held-kreatur-shared');   // White Sacrificial Bull (Entscheidung 152)
const HP_PER_BURN_TICK = 60;

/** Live heroes `pi` CONTROLS (`hp > 0` + has a name).
 *  Kontrolle statt Seite (Styx 28.9.): beide Spalten, maßgeblich ist
 *  heroSideOf (charmedBy > permaControlBy > physischer Besitzer). */
function liveOwnHeroes(gs, pi, engine) {
  const out = [];
  for (let p = 0; p < (gs?.players || []).length; p++) {
    const heroes = gs.players[p]?.heroes || [];
    for (let hi = 0; hi < heroes.length; hi++) {
      const h = heroes[hi];
      if (!h?.name || h.hp <= 0) continue;
      const side = engine ? engine.heroSideOf(p, h) : (h.charmedBy ?? h.permaControlBy ?? p);
      if (side === pi) out.push({ hero: h, heroIdx: hi, physOwner: p });
    }
  }
  return out;
}

/** White Sacrificial Bull: brennt noch nicht und kann brennen. */
const brennbarerBull = (engine, pi, t) => !t.cardInstance.counters?.burned && engine.canApplyCreatureStatus(t.cardInstance, 'burned', { name: CARD_NAME, owner: pi });

/** Can this Hero currently receive a permanent Burn? Mirrors engine gates. */
function heroCanBeBurned(hero, engine = null, quelle = null) {
  if (!hero?.name || hero.hp <= 0) return false;
  if (hero.statuses?.burned) return false;
  if (engine?.statusSchutzAufgehoben?.('burned', hero)) return true;   // 23.10. Tearing Mountain: kein Schutz verhindert Burn
  // Charme schuetzt nur in seiner Auspraegung (Charme Lv3: alles, Golden
  // Apple: nur gegen den Kontrolleur, Styx: gar nicht) — `_charmBlocksFrom`.
  if (hero.statuses?.charmed && (engine?._charmBlocksFrom ? engine._charmBlocksFrom(hero, quelle) : true)) return false;
  if (hero.statuses?.burn_immune) return false;
  return true;
}

// ── CPU-Lagewert des Vorzeigens (siehe `cpuMeta.activationScoreBonus`) ──
const BRAND_STATUS_KARTEN = ['Waitress', 'Coffee', 'Outbreak'];   // brauchen einen (negativen) Status am eigenen Helden
// Heat Wave (`cpuMeta.brandFlaeche`) trifft schon Verbrannte mit 150 und verschont nur seinen Wirker. Solange das Deck noch Heat Waves hat, kostet ein
// eigener Brand also — außer am voraussichtlichen Wirker (höchste Destruction Magic, `brandFlaechenWirker`). Spielgestalter 23.12.2026: „im Moment der
// Auslösung sollten möglichst viele eigene Ziele gerade NICHT verbrannt sein"; Kiai zu beschwören ist nicht das Hauptziel des Decks.
const HEAT_KOSTEN_HAND = 30;   // je Brand-Flächen-Spell auf der Hand (höchstens zwei gezählt)
const HEAT_KOSTEN_DECK = 10;   // nur noch im Deck
// Spielgestalter 24.12.2026 („mit Burns jonglieren"): nimmt ein Heiler den neuen Brand noch in diesem Zug wieder weg (Waitress, Candlestick Squire), kostet er
// weder den Tick noch den Heat Wave — die Brand-Strafe der Bewertung wird dann ausgeglichen.
const GEDECKT_BONUS = 15;
const gedeckt = (engine, pi) => {
  const BC = require('./_brand-cpu');
  return BC.heilKapazitaet(engine, pi) > BC.heilbareHelden(engine, pi).length;
};
function heatWaveKosten(engine, pi, heroIdx) {
  const BC = require('./_brand-cpu');
  const v = BC.brandFlaechenVorrat(engine, pi);
  if (v.hand + v.deck === 0 || gedeckt(engine, pi)) return 0;
  if (BC.brandFlaechenWirker(engine, pi).includes(heroIdx)) return 0;
  return (v.hand > 0 ? HEAT_KOSTEN_HAND * Math.min(2, v.hand) : HEAT_KOSTEN_DECK) * BC.eigenBrandSchaden(engine, pi);
}
function kiaiBrandWert(engine, pi, helpers) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps) return 0;
  const BC = require('./_brand-cpu');
  const eigene = liveOwnHeroes(gs, pi, engine);
  const brennbar = eigene.filter(({ hero }) => heroCanBeBurned(hero, engine, pi));
  if (brennbar.length === 0) return 0;
  const { loadCardEffect } = require('./_loader');
  const kontrolliert = (inst) => (inst.controller ?? inst.owner) === pi;
  const kiaiAufBrett = BC.eigenerBrandNeutral(engine, pi);
  // Das Ziel, das die Zielwahl nimmt (höchster Selbst-Wert, `cpuStatusSelfValueInHand`: der Heat-Wave-Wirker zuerst).
  const selbstWert = (x) => module.exports.cpuStatusSelfValueInHand('burned', { engine, owner: pi, hero: x.hero, heroIdx: x.heroIdx });
  const ziel = brennbar.slice().sort((a, b) => selbstWert(b) - selbstWert(a) || b.hero.hp - a.hero.hp)[0];
  // Ohne Kiai auf dem Brett kein Dauerbrand auf einen Helden, der nur noch zwei Ticks hält.
  const wirdGeheilt = gedeckt(engine, pi);
  if (!kiaiAufBrett && !wirdGeheilt && ziel.hero.hp <= 2 * 60) return 0;
  let wert = 0;
  if (kiaiAufBrett) wert += 20;
  else if (wirdGeheilt) wert += GEDECKT_BONUS;
  if (BC.brandZiehenRest(engine, pi) > 0) wert += 20;   // Luna Pele zieht noch
  // „Alle verbrannt" → Kiai aus der Hand als zusätzliche Action (Nebensache, nicht der Plan des Decks).
  const unverbrannt = eigene.filter(({ hero }) => !hero.statuses?.burned).length;
  if (unverbrannt === 1 && brennbar.length === 1) {
    const beschwoerbar = typeof helpers?.kreaturBeschwoerbar === 'function' ? helpers.kreaturBeschwoerbar(engine, pi, CARD_NAME) : true;
    if (beschwoerbar) wert += 10;
  }
  // Brand-Zähler-Karten: Heart of the Mountain (Hand), Candlestick Squire (Brett: einmal je Zug ziehen; Hand: braucht ein Brandziel).
  const n = BC.brennendeZiele(engine);
  if (n < 4) {
    const hand = ps.hand || [];
    if (hand.includes('Heart of the Mountain') && loadCardEffect('Heart of the Mountain')?.canActivate?.(gs, pi) !== false) wert += 10;
    for (const inst of engine.cardInstances) {
      if (inst.zone !== 'support' || inst.faceDown || inst.name !== 'Candlestick Squire' || !kontrolliert(inst)) continue;
      if (gs.hoptUsed?.[`creature-effect:${inst.id}`] !== gs.turn) wert += 10;
    }
    if (n === 0 && hand.includes('Candlestick Squire')) wert += 10;
  }
  // Waitress / Coffee / Outbreak brauchen einen Status am eigenen Helden.
  const negativ = require('./_hooks').getNegativeStatuses();
  const statusFrei = eigene.every(({ hero }) => !negativ.some(k => hero.statuses?.[k]));
  if (statusFrei && (ps.hand || []).some(c => BRAND_STATUS_KARTEN.includes(c))) wert += 8;
  return wert - heatWaveKosten(engine, pi, ziel.heroIdx);
}

/** Big Gwen Guard („ignore the effects of all cards that are revealed in your hand by their own effects", Nr. 108): sind alle Handkopien durch sich selbst aufgedeckt, ruht auch „counts as an additional Action". */
function ruhtUnterGwen(gs, pi, engine) {
  const eng = engine || gs?._engineRef;
  if (!eng || !require('./_crystals-shared').selfRevealEffectsSuppressed(eng, pi)) return false;
  const kopien = eng.cardInstances.filter(c => c.zone === 'hand' && c.owner === pi && c.name === CARD_NAME);
  return kopien.length > 0 && kopien.every(c => c.counters?._revealedThisTurn);
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'flame_strike' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  // ── [A] Hand-activated reveal + permanent Burn ───────────────────────
  handActivatedEffect: true,
  handActivateLabel: 'Reveal & Burn a Hero',

  canHandActivate(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    // Need at least one own Hero that can still be newly Burned.
    return liveOwnHeroes(gs, pi, engine).some(({ hero }) => heroCanBeBurned(hero, engine, pi)) || bullen(engine, pi).some(t => brennbarerBull(engine, pi, t));
  },

  async onHandActivate(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return false;
    // `handIndex` is the specific hand slot the player clicked. Stamp
    // THIS index (not a count) so each copy of Luna is revealed
    // independently. The engine's splice interceptor keeps the index
    // set consistent across later hand mutations.
    const myHandIndex = ctx.handIndex;

    const burnable = liveOwnHeroes(gs, pi, engine)
      .filter(({ hero }) => heroCanBeBurned(hero, engine, pi))
      .map(({ hero, heroIdx, physOwner }) => ({
        id: `hero-${physOwner}-${heroIdx}`,
        type: 'hero',
        owner: physOwner,
        heroIdx,
        cardName: hero.name,
      }));
    burnable.push(...bullen(engine, pi).filter(t => brennbarerBull(engine, pi, t)));
    if (burnable.length === 0) return false;

    const stand = engine.negationsStand();
    const picked = await engine.promptEffectTarget(pi, burnable, {
      title: CARD_NAME,
      description: 'Choose one of your Heroes to Burn for the rest of the game.',
      confirmLabel: '🌙 Burn!',
      confirmClass: 'btn-danger',
      cancellable: true,
      maxTotal: 1,
      _redirectSource: ctx.card,   // die Hand-Aktivierung steht in keiner laufenden Quelle: ohne sie sähe Party Crasher diese Wahl nicht
    });
    if (!picked || picked.length === 0) return engine.negiertSeit(stand) !== null;   // negiert (Party Crasher): das Aufdecken ist der Preis und bleibt bezahlt
    const chosen = burnable.find(t => t.id === picked[0]);
    if (!chosen) return false;

    // Reveal commit:
    //   • The engine stamps `inst.counters._revealedThisTurn = true` on
    //     SUCCESS (after this function returns truthy), so we don't
    //     manage the reveal state here. Cancellable prompts that bail
    //     out keep the inst available for re-activation.
    //   • Broadcast `card_reveal` so BOTH players (and spectators) see
    //     the card image pop up, matching the artifact-activation feel.
    void myHandIndex; // retained for log/debug if ever needed
    engine._broadcastEvent('card_reveal', { cardName: CARD_NAME });

    engine.sync();
    await engine._delay(700);

    engine._broadcastEvent('play_zone_animation', {
      type: 'flame_strike',
      owner: chosen.owner,
      heroIdx: chosen.heroIdx,
      zoneSlot: chosen.slotIdx ?? -1,
    });
    await engine._delay(300);

    if (chosen.cardInstance) await engine.applyCreatureStatus(chosen.cardInstance, 'burned', { permanent: true, appliedBy: pi, sourceOwner: pi, source: CARD_NAME });
    else await engine.addHeroStatus(chosen.owner, chosen.heroIdx, 'burned', {
      permanent: true,
      appliedBy: pi,
      festesZiel: true,   // Selbstkosten des eigenen Helden (Als Ruling 9.10.)
    });

    engine.log('luna_kiai_reveal_burn', {
      player: ps.username,
      target: chosen.cardName,
    });
    engine.sync();
    return true;
  },

  // ── [B] Free-summon alt gate ─────────────────────────────────────────
  inherentAction: (gs, pi, heroIdx, engine) => {
    const ps = gs.players[pi];
    if (!ps) return false;
    if (ruhtUnterGwen(gs, pi, engine)) return false;
    const live = liveOwnHeroes(gs, pi, engine);
    if (live.length === 0) return false;
    return live.every(({ hero }) => !!hero.statuses?.burned);
  },

  // ── [C] Board passive — +60 max HP on Burn tick ─────────────────────
  activeIn: ['support'],

  hooks: {
    afterDamage: async (ctx) => {
      // Only Burn ticks (engine stamps `source: { name: 'Burn' }` and
      // `type: 'fire'` when dealing status damage). Non-burn fire
      // damage (Heat Wave, etc.) uses other type/source combos.
      if (ctx.source?.name !== 'Burn') return;
      const target = ctx.target;
      if (!target || target.hp === undefined) return;
      // The bump fires AFTER the burn damage applies, so a Hero that
      // dies from this exact tick MUST stay dead — Luna can't pull a
      // corpse back over the line. The 60-HP grant only lands on Heroes
      // who survived the tick.
      if (target.hp <= 0) return;
      // Only Heroes controlled by Luna's controller get the bump.
      const engine = ctx._engine;
      const gs = engine.gs;
      const ownerPs = gs.players[ctx.cardOwner];
      if (!ownerPs) return;
      // Kontrolle statt Seite (Styx 28.9.): Held irgendwo suchen, zaehlt
      // nur, wenn Lunas Kontrolleur ihn KONTROLLIERT.
      let physOwner = -1, heroIdx = -1;
      for (let p = 0; p < (gs.players || []).length && heroIdx < 0; p++) {
        const i = (gs.players[p]?.heroes || []).indexOf(target);
        if (i >= 0) { physOwner = p; heroIdx = i; }
      }
      if (heroIdx < 0) return;
      if (engine.heroSideOf(physOwner, target) !== ctx.cardOwner) return;

      // ★ Welle 14 (Al, Q7 aus W13b): „Ja, die prallen auch ab." — der Max-HP-Gewinn ist ein Nicht-Schaden-Effekt auf den Helden; Resistance
      // fängt ihn ab (der Brandschaden selbst bleibt, nur der +60-Gewinn entfällt; das Heil-Popup entfällt dann auch).
      const _gewinnBlockiert = await engine.heroNonDamageEffectBlocked(physOwner, heroIdx, 'max_hp', {
        sourceOwner: ctx.cardOwner, source: 'Luna Kiai', amount: HP_PER_BURN_TICK,
      });

      // ── Explicit damage + heal popups ──────────────────────────
      // The auto HP-delta detector on the client compares the
      // pre-sync and post-sync hp values. Burn -X cancelled by
      // Kiai +60 nets to 0 (or +60*(N-1) with multiple Kiais), which
      // would render either NO popup or the wrong "+heal" popup —
      // hiding the burn from the player. Instead, emit explicit
      // popups: ONE red "burn" popup for the tick (the first Kiai to
      // react this damage event claims it via a ctx flag), plus a
      // green "+60" popup per Kiai. The client suppresses auto
      // detection for this hero on this sync so the explicit popups
      // are the sole source of truth.
      const burnAmount = ctx.amount || 0;
      if (!ctx._kiaiHpPopupEmitted && burnAmount > 0) {
        engine._broadcastEvent('kiai_hp_split', {
          owner: physOwner, heroIdx,
          damage: burnAmount, heal: _gewinnBlockiert ? 0 : HP_PER_BURN_TICK,
        });
        ctx._kiaiHpPopupEmitted = true;
      } else if (!_gewinnBlockiert) {
        engine._broadcastEvent('kiai_hp_split', {
          owner: physOwner, heroIdx,
          heal: HP_PER_BURN_TICK,
        });
      }
      if (_gewinnBlockiert) return;

      // Bump max HP AND heal current HP by the same amount — the
      // 60-HP "buffer" is a real cushion against the next tick, not
      // just a paper number. Default alsoHealCurrent on the engine
      // helper is true, but make it explicit for self-documenting
      // intent.
      engine.increaseMaxHp(target, HP_PER_BURN_TICK, { alsoHealCurrent: true });
      engine.log('luna_kiai_burn_bump', {
        player: ownerPs.username,
        target: target.name,
        amount: HP_PER_BURN_TICK,
      });
    },
  },

  // ── CPU: Wert des Vorzeigens für das Brand-Deck (Spielgestalter 23.12.2026) ──
  // Befund (Burning Inferno, 40 Partien): Die CPU bot das Vorzeigen 325-mal an, das Gate lehnte 253-mal ab — fast immer mit dem
  // Delta −20…−12, also genau der Brand-Strafe der Bewertung für einen eigenen Helden. Was das Deck dafür bekommt, sieht die
  // Sofortbewertung nicht: Kiai auf dem Brett macht jeden Tick zu +60 max HP, „alle verbrannt" macht Kiai zur Gratis-Beschwörung,
  // Heart of the Mountain / Candlestick Squire ziehen je verbranntem Ziel, Waitress/Coffee/Outbreak brauchen einen Status, Luna
  // Pele zieht je neuem Brand. `activationScoreBonus` senkt die Schwelle des Gates um genau diesen Lagewert; ohne Nutzen bleibt er 0
  // und das Gate entscheidet wie bisher.
  cpuMeta: {
    brandErnte: { gratisBeschwoerung: true },   // alle eigenen brennen → erst beschwören, dann heilen (`_leitplanke-brand.js`)
    brandTickNeutral: true,   // eigener Brand-Tick ist mit Kiai auf dem Brett kein Verlust (+60 max HP, Heilung um 60)
    activationScoreBonus: (engine, pi, helpers) => kiaiBrandWert(engine, pi, helpers),
  },

  // ── CPU: treat "burn my own Hero" as a POSITIVE action ──────────────
  cpuStatusSelfValueInHand(statusName, ctx) {
    if (statusName !== 'burned') return 0;
    const engine = ctx?.engine;
    const owner = ctx?.owner;
    const candidateHero = ctx?.hero;
    if (!engine || owner == null || !candidateHero) return 0;
    // Already Burned — no net change, nothing for Luna to unlock here.
    if (candidateHero.statuses?.burned) return 0;
    const ps = engine.gs.players[owner];
    if (!ps) return 0;
    // Count OTHER live Heroes that are still un-Burned (excluding the
    // candidate, which would flip to Burned if chosen).
    let otherUnburned = 0;
    for (const h of (ps.heroes || [])) {
      if (!h?.name || h.hp <= 0) continue;
      if (h === candidateHero) continue;
      if (!h.statuses?.burned) otherUnburned++;
    }
    // Burning this Hero completes the all-burned combo → free summons.
    let wert = otherUnburned === 0 ? 120 : otherUnburned === 1 ? 70 : 40;
    // Heat Wave (Brand-Deck): ein eigener Brand kostet 150 beim nächsten Heat Wave — außer am Wirker. Den Wirker also zuerst verbrennen.
    let hi = ctx.heroIdx;
    if (hi == null) hi = (ps.heroes || []).indexOf(candidateHero);
    if (hi >= 0) wert -= 2 * heatWaveKosten(engine, owner, hi);
    return wert;
  },
};
