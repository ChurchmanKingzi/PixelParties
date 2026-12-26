// ═══════════════════════════════════════════
//  CARD EFFECT: "Pet Snake"
//  Creature (Summoning Magic Lv0) — 10 HP
//
//  Two independent features:
//
//  [A] Alt summon from hand
//      When ANY Hero on the board (either side —
//      Spielgestalter-Ruling 2.12.2026: „jeder
//      vergiftete Hero, egal wer ihn kontrolliert")
//      has curable Poison and the once-per-turn token
//      `pet-snake-alt:<pi>` is unclaimed, this
//      creature plays as an additional Action
//      (no Main/Action-Phase cost). `beforeSummon`
//      (run BEFORE the reaction window, see
//      `kostenVorFenster`) asks which poisoned Hero
//      to cure as the payment, then claims HOPT.
//      A Hero the cure would bounce off (Resistance
//      with blocks left, Golden Apple/Charme/Tree,
//      effect immunity, Curse of Aging) is no way
//      to pay and is never offered.
//      Limited to 1 alt-summon per turn per
//      player total (across all copies of Pet
//      Snake in hand).
//
//      If Stinky Stables is in play, poison
//      removal is engine-blocked, so the alt
//      summon also fails gracefully (the Area
//      gate takes precedence).
//
//  [B] On-board active effect
//      Once per turn per copy, inflict 1 Stack
//      of Poison onto a Poisoned target (hero
//      or creature, any side). Standard creature
//      HOPT key — managed by the engine.
// ═══════════════════════════════════════════

/**
 * W16d (A09-16): ist das Gift dieses Helden HEILBAR? Unter Stinky Stables (Gift-Heilsperre), mit `unhealable`-Gift
 * oder Fluch-Sperre ist „heal a Poisoned Hero from its Poison" nicht zahlbar -> keine Zusatzbeschwörung.
 * Ruling 2.12.2026: JEDER vergiftete Held zählt, auch ein gegnerischer (`seite` = Brettseite des Helden, `pi` = Pet Snakes Spieler).
 * Engine-direkt: die Heilung ist eine Wirkung von Pet Snake (Seite `pi`). Prallt sie ab (Kontroll-Schutz Golden Apple/Charme Lv3/Tree,
 * Effekt-Immunität, Resistance mit freiem Block), ist die Zusatzbeschwörung dort nicht bezahlbar (wie ein Opfer, das verpufft) —
 * `heldWirkungWuerdeAbprallen` fragt ohne Nebenwirkung (kein Resistance-Verbrauch; läuft auch in `inherentAction`).
 */
function giftHeilbar(engine, pi, seite, hi, hero, inst = null) {
  if (!hero?.name || !(hero.hp > 0) || !hero.statuses?.poisoned) return false;
  if (hero.statuses.poisoned.unhealable) return false;
  if (!engine) return true;
  if (engine._isPoisonHealLocked?.() && !engine._isDiverHelmetProtectedTarget?.(hero, engine._poisonHealLockedBy())) return false;
  if (engine._heroStatusRemovalBlocked?.(seite, hi, 'poisoned')) return false;
  if (engine.heldWirkungWuerdeAbprallen?.(seite, hi, { sourceOwner: pi, source: 'Pet Snake', status: 'poisoned', _wInst: inst?.id })) return false;
  return true;
}

/** Alle Helden, deren Gift Pet Snake (Spieler `pi`) als Zahlung heilen kann — beide Seiten, eigene zuerst. */
function zahlbareHelden(gs, pi, engine, inst = null) {
  const liste = [];
  const n = gs.players?.length || 0;
  for (let k = 0; k < n; k++) {
    const seite = (pi + k) % n;
    const heroes = gs.players[seite]?.heroes || [];
    for (let hi = 0; hi < heroes.length; hi++) {
      const h = heroes[hi];
      if (!giftHeilbar(engine, pi, seite, hi, h, inst)) continue;
      liste.push({ id: `hero-${seite}-${hi}`, type: 'hero', owner: seite, heroIdx: hi, cardName: h.name });
    }
  }
  return liste;
}

/** Ziele des Effekts [B]: jedes vergiftete Ziel (Heroes und offene Karten der Support Zones), beide Seiten. */
function vergifteteZiele(engine) {
  const targets = [];
  for (let p = 0; p < engine.playerCount(); p++) {
    const ps = engine.gs.players[p];
    if (!ps) continue;
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      const h = ps.heroes[hi];
      if (!h?.name || h.hp <= 0) continue;
      if (!h.statuses?.poisoned) continue;
      targets.push({
        id: `hero-${p}-${hi}`, type: 'hero',
        owner: p, heroIdx: hi, cardName: h.name,
      });
    }
  }
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if (!inst.counters?.poisoned) continue;
    targets.push({
      id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`,
      type: 'equip',
      owner: inst.owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
      cardName: inst.name, cardInstance: inst,
    });
  }
  return targets;
}

const ZusatzaktionKosten = require('./_zusatzaktion-kosten-shared');   // Angebot in der Action Phase + CPU-Lernkanal

/** Bezahlungsquellen der Action Phase, bei denen die Heilung NICHT anfällt, außer der Spieler wählt sie (Zusatzaktion). */
const OHNE_KOSTEN_QUELLEN = new Set(['haupt', 'bonus', 'gewaehrung']);

/** „heal a Poisoned Hero from its Poison to summon this Creature": der Preis der eigenen Zusatzaktion. `false` = abgebrochen oder nicht geheilt (nichts beschworen). */
async function heileAlsKosten(ctx) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  if (gs.hoptUsed?.[`pet-snake-alt:${pi}`] === gs.turn) return false;
  // W16d (A09-16) + Ruling 2.12.2026: jeder vergiftete Held mit heilbarem Gift, an dem die Heilung nicht abprallt (beide Seiten).
  const helden = zahlbareHelden(gs, pi, engine, ctx.card);
  if (helden.length === 0) return false;
  const picked = await engine.promptEffectTarget(pi, helden, {
    title: 'Pet Snake',
    description: 'Heal a Poisoned Hero to summon Pet Snake as an additional Action.',
    confirmLabel: '🐍 Cure & Summon!',
    confirmClass: 'btn-success',
    cancellable: true,
    maxTotal: 1,
    petSnakeKosten: true,   // CPU (`cpuResponse`): eigener Held vor gegnerischem
    petSnakeSpieler: pi,
  });
  const chosen = helden.find(t => t.id === picked?.[0]);
  if (!chosen) return false;
  const seite = chosen.owner;
  const ziel = gs.players[seite]?.heroes?.[chosen.heroIdx];
  engine._broadcastEvent('play_zone_animation', { type: 'heal_sparkle', owner: seite, heroIdx: chosen.heroIdx, zoneSlot: -1 });
  await engine._delay(400);
  // Engine-direkt (1.12.2026): Quelle angeben — Seite, Karte, Instanz (Tor in `removeHeroStatus` gegen den Kontroll-Schutz).
  await engine.removeHeroStatus(seite, chosen.heroIdx, 'poisoned', { sourceOwner: pi, source: 'Pet Snake', _wInst: ctx.card?.id });
  engine.sync();
  if (ziel?.statuses?.poisoned) return false;   // W16d (A09-16): nur eine gelungene Heilung bezahlt
  engine.claimHOPT('pet-snake-alt', pi);
  engine.log('pet_snake_alt_summon', { player: gs.players[pi].username, cured: ziel?.name });
  return true;
}

module.exports = {
  moatIgnoriert: true,   // Jungle Moat: `onPlay` ist hier kein Einsatz-Effekt (Beschwörungsort, Beschränkung oder Dauerwirkung)
  // ★ Spielgestalter 14.12.2026: das Heil-Angebot bleibt auch als erste Aktion der Action Phase (`beforeSummon`).
  freiwilligeZusatzaktion: true,
  kostenVorFenster: true,   // W4b: der Preis fällt vor dem Reaktionsfenster und bleibt bezahlt, wenn die Beschwörung negiert wird

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'poison_pollen_rain' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  // [A] Alt summon gate.
  inherentAction: (gs, pi, _heroIdx, engine) => {
    if (gs.hoptUsed?.[`pet-snake-alt:${pi}`] === gs.turn) return false;
    if (!gs.players?.[pi]) return false;
    return zahlbareHelden(gs, pi, engine || gs._engineRef).length > 0;
  },

  // CPU: die Zahlung heilt lieber einen EIGENEN Helden (meiste Giftstapel zuerst) als einen gegnerischen; nur wenn kein eigener
  // zahlbar ist, bleibt der gegnerische (mit den wenigsten Stapeln). Nur der Kosten-Prompt (`petSnakeKosten`), nicht [B].
  cpuResponse(engine, kind, { validTargets, config, playerIdx } = {}) {
    if ((kind !== 'effectTarget' && kind !== 'target') || !config?.petSnakeKosten || !Array.isArray(validTargets) || validTargets.length === 0) return undefined;
    const pi = typeof playerIdx === 'number' ? playerIdx : config.petSnakeSpieler;
    const stapel = (t) => {
      const p = engine.gs.players[t.owner]?.heroes?.[t.heroIdx]?.statuses?.poisoned;
      return p ? (p.stacks || 1) : 0;
    };
    const eigene = validTargets.filter(t => t.owner === pi).sort((a, b) => stapel(b) - stapel(a));
    if (eigene.length) return [eigene[0].id];
    const fremde = validTargets.slice().sort((a, b) => stapel(a) - stapel(b));
    return [fremde[0].id];
  },

  /**
   * ★ Spielgestalter 14.12.2026 („das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind"): als erste Aktion
   * der Action Phase nimmt die Beschwörung die Hauptaktion („Hauptaktion zuerst", `ctx.isInherentAction` falsch) — früher heilte die Karte
   * dann trotzdem und die Heilung bezahlte nichts. Jetzt fragt Pet Snake dort: „Ja" = Gift heilen, die Hauptaktion bleibt frei
   * (`freiwilligeZusatzaktion`); „Nein" = normale Beschwörung ohne Heilung. Bezahlt in der Action Phase eine Gewährung/Bonusaktion oder
   * sperrt Duigno Zusatzaktionen, entfällt die Heilung ohne Frage.
   */
  async beforeSummon(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps || ctx._isNormalSummon !== true) return true;
    if (ctx.isInherentAction) return await heileAlsKosten(ctx);
    if (gs.currentPhase !== 3) return true;
    const b = engine.spielBezahlung?.(pi, 'Pet Snake');
    if (!b || !OHNE_KOSTEN_QUELLEN.has(b.quelle)) return true;
    if (gs.hoptUsed?.[`pet-snake-alt:${pi}`] === gs.turn) return true;
    const ziele = zahlbareHelden(gs, pi, engine);
    if (ziele.length === 0) return true;
    if (ZusatzaktionKosten.hauptaktionsFall(engine, pi, ctx.cardHeroIdx, 'Pet Snake')) {
      const ja = await ZusatzaktionKosten.anbieten(engine, pi, ctx.cardHeroIdx, {
        karte: 'Pet Snake',
        message: 'Heal a Poisoned Hero from its Poison to summon Pet Snake as an additional Action? Otherwise it uses this Hero\'s Action.',
        confirmLabel: '🐍 Cure Poison (additional Action)',
        // CPU-Lernkanal: einen eigenen Helden zu heilen nützt, nur gegnerische sind ein Preis.
        kosten: { art: 'status', wirkung: 'heilen', eigen: ziele.some(t => t.owner === pi) },
      });
      if (ja) {
        if (!(await heileAlsKosten(ctx))) return false;
        gs._summonModeUpgradedToInherent = pi;   // server.js gibt die Hauptaktion zurück
      }
    }
    return true;
  },

  // [B] On-board active effect.
  creatureEffect: true,
  canActivateCreatureEffect: (ctx) => vergifteteZiele(ctx._engine).length > 0,
  blindedEigeneZiele: ({ engine, pi }) => vergifteteZiele(engine).some(t => engine.zielSeite(t) === pi),   // geblendet: nur eigene Ziele

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;

    // Every Poisoned target on the board, either side.
    const targets = vergifteteZiele(engine);

    if (targets.length === 0) return false;

    const picked = await engine.promptEffectTarget(pi, targets, {
      title: 'Pet Snake',
      description: 'Inflict 1 Stack of Poison to a Poisoned target.',
      confirmLabel: '🐍 Poison!',
      confirmClass: 'btn-danger',
      cancellable: true,
      maxTotal: 1,
    });
    if (!picked || picked.length === 0) return false;
    const chosen = targets.find(t => t.id === picked[0]);
    if (!chosen) return false;

    engine._broadcastEvent('play_zone_animation', {
      type: 'poison_pollen_rain',
      owner: chosen.owner,
      heroIdx: chosen.heroIdx,
      zoneSlot: chosen.type === 'hero' ? -1 : chosen.slotIdx,
    });
    await engine._delay(400);

    if (chosen.type === 'hero') {
      await engine.addHeroStatus(chosen.owner, chosen.heroIdx, 'poisoned', {
        addStacks: 1, appliedBy: pi,
      });
    } else if (chosen.cardInstance) {
      await engine.actionApplyCreaturePoison(
        { name: 'Pet Snake', owner: pi }, chosen.cardInstance,
      );
    }
    engine.sync();
    return true;
  },

};
