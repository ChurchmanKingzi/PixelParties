// ═══════════════════════════════════════════
//  CARD EFFECT: "Sleeping Beauty"
//  Creature (Summoning Magic Lv1, 50 HP)
//
//  Three effects:
//
//  1. LINK-ON-SUMMON (`hooks.onPlay`):
//     Prompt the controller to choose a Hero
//     they PERMANENTLY control (own + alive +
//     not charmed away). Stamp the link onto
//     `inst.counters._linkedHeroOwner` and
//     `_linkedHeroIdx`. The host hero is a legal
//     pick. If no eligible target exists, the
//     link is left unset and the borrow-effect
//     stays dormant.
//
//  2. BORROW HERO EFFECT (`creatureEffect`):
//     Once per turn, if the linked Hero has
//     used its hero-effect THIS turn
//     (`engine.genutzteHeldenEffekte(hero)`: der eigene
//     oder ein GEWONNENER Effekt, Spielgestalter 31.12.2026),
//     invoke that effect's `onHeroEffect`
//     with the linked Hero's context. Sleeping
//     Beauty's own creature HOPT is the once-
//     per-turn lock; the linked Hero's HOPT is
//     not re-stamped (it's already stamped from
//     the original use).
//
//  3. ON-DEFEAT 300 DAMAGE (`hooks.onCreatureDeath`):
//     When Sleeping Beauty leaves the board via
//     death (damage, sacrifice, destroy, future
//     deletion paths — engine safeguard auto-
//     fires onCreatureDeath for support →
//     discard/deleted Creature transitions),
//     deal 300 damage to the linked Hero.
//     Silent no-op if linked hero is already
//     dead or never linked.
// ═══════════════════════════════════════════

const { frostStumm } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht
const CARD_NAME = 'Sleeping Beauty';
const ON_DEFEAT_DAMAGE = 300;
const BAND_MS = 1400;
const HARD_KEY = 'sleeping-beauty-hard';   // W13 (Rueckfrage 8)

function _eligibleLinkHeroes(engine, pi) {
  // W16e (C04-03): „a Hero you permanently control" = eigene Spalte ohne die abgegebenen
  // PLUS dauerhaft uebernommene Gegnerhelden (Paraseed Control …) — `heroesControlledBy(pi, { permanentOnly })`.
  const out = [];
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi, { permanentOnly: true })) {
    if (!h?.name || h.hp <= 0) continue;
    if (h.charmedBy != null && h.permaControlBy !== pi) continue; // vorlaeufig gecharmt: nicht „permanently controlled"
    out.push({ owner: physOwner, heroIdx: hi, hero: h });
  }
  return out;
}

function _findHeroInst(engine, owner, heroIdx) {
  return engine.cardInstances.find(c =>
    c.zone === 'hero' && c.owner === owner && c.heroIdx === heroIdx
  );
}

/** „use that effect as if it was its own": Kostet er die Action? Hat der Hero einen kostenlosen und einen, der sie kostet, benutzt, gilt der kostenlose. */
function kostetAction(engine, inst) {
  const hero = engine.gs.players[inst.counters?._linkedHeroOwner]?.heroes?.[inst.counters?._linkedHeroIdx];
  const { loadCardEffect } = require('./_loader');
  const skripte = engine.genutzteHeldenEffekte(hero).map(n => loadCardEffect(n)).filter(s => s?.heroEffect);
  return skripte.length > 0 && skripte.every(s => !!s.heroEffectActionCost);
}

/**
 * Die Effekte, die der gebundene Hero in diesem Zug benutzt hat und die sie jetzt nachahmen könnte: `[{ name, script, traeger }]` — „THAT Hero": die Nutzung steht am Hero selbst,
 * nicht an der Namens-Sperre. Träger eines gewonnenen Effekts ist seine eigene Instanz (`counters._gainedEffectFor`).
 */
function leihbareEffekte(engine, inst) {
  const seite = inst.counters?._linkedHeroOwner, hi = inst.counters?._linkedHeroIdx;
  const hero = engine.gs.players[seite]?.heroes?.[hi];
  if (!hero?.name) return [];
  const { loadCardEffect } = require('./_loader');
  const kostet = kostetAction(engine, inst);
  return engine.genutzteHeldenEffekte(hero).map(name => ({
    name, script: loadCardEffect(name),
    traeger: name === hero.name ? _findHeroInst(engine, seite, hi)
      : engine.cardInstances.find(c => c.name === name && c.counters?._gainedEffectFor === hi && engine.physicalSide(c) === seite),
  })).filter(({ script, traeger }) => {
    if (!traeger || !script?.heroEffect || typeof script.onHeroEffect !== 'function' || !!script.heroEffectActionCost !== kostet) return false;
    // Defer to the effect's own activation gate — if it can't run right now (e.g. hand empty for Megu-style tutors), Sleeping Beauty can't run it either.
    try { return !script.canActivateHeroEffect || !!script.canActivateHeroEffect(engine._createContext(traeger, { event: 'sleepingBeautyProbe' })); } catch { return false; }
  });
}

module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['support'],
  nachgeahmtWirkungslos: true,   // Soul Shard Sah: der On-Summon-Effekt passiert, bewirkt aber nichts (sichtbares Verpuffen)

  hooks: {
    // ── 1. LINK-ON-SUMMON ────────────────────────────────────────
    onPlay: async (ctx) => {
      // Self-only — onPlay fires for any played card; only the just-
      // summoned Sleeping Beauty sets up the link.
      if (ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const gs     = engine.gs;
      const pi     = ctx.cardOwner;
      const ps     = gs.players[pi];
      if (!ps) return;

      const eligible = _eligibleLinkHeroes(engine, pi);
      if (eligible.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      const targets = eligible.map(e => ({
        id: `hero-${e.owner}-${e.heroIdx}`,
        type: 'hero',
        owner: e.owner,
        heroIdx: e.heroIdx,
        cardName: e.hero.name,
      }));

      const picked = await engine.promptEffectTarget(pi, targets, {
        title: CARD_NAME,
        description: 'Choose one of your Heroes to link with Sleeping Beauty.',
        confirmLabel: '🌹 Link!',
        confirmClass: 'btn-info',
        cancellable: false,   // pflichtwahl: „When you summon this Creature, choose …" ohne „may"
        maxPerType: { hero: 1 },
        maxTotal: 1,
        minRequired: 1,
        autoConfirm: true,
      });

      // Defensive default: if the pick was somehow dismissed, link to
      // the host hero so the on-summon mandate always resolves.
      let chosenOwner = pi;
      let chosenIdx = ctx.card.heroIdx;
      if (picked && picked.length > 0) {
        const found = targets.find(t => t.id === picked[0]);
        if (found) { chosenOwner = found.owner; chosenIdx = found.heroIdx; }
      }

      // Sichtbares Band von der Creature zum gewählten Hero (Spielgestalter 23.12.2026) — auch wenn Soul Shard Sah den Effekt nachahmt.
      engine._broadcastEvent('play_tether_animation', {
        sources: [{ owner: engine.physicalSide(ctx.card), heroIdx: ctx.card.heroIdx, zoneSlot: ctx.card.zoneSlot }],
        targetOwner: chosenOwner, targetHeroIdx: chosenIdx, targetZoneSlot: -1,
        duration: BAND_MS, color: '#f174ab', glow: 'rgba(90,2,58,0.9)', sfx: 'elem_dark',
      });
      await engine._delay(BAND_MS - 150);
      // Sah: Wahl und Band ja, die Bindung selbst bleibt wirkungslos (sie hängt an Sleeping Beautys eigenen Effekten, die Sah nicht übernimmt).
      if (!ctx._summonedBySoulShardSah) {
        ctx.card.counters._linkedHeroOwner = chosenOwner;
        ctx.card.counters._linkedHeroIdx = chosenIdx;
      }
      engine.log('sleeping_beauty_link', {
        player: ps.username,
        target: gs.players[chosenOwner]?.heroes?.[chosenIdx]?.name || 'Hero',
      });
      engine.sync();
    },

    // ── 3. ON-DEFEAT 300 DAMAGE ──────────────────────────────────
    onCreatureDeath: async (ctx) => {
      const engine = ctx._engine;
      const gs     = engine.gs;
      // Self-detect — fire only on Sleeping Beauty's own death event.
      if (ctx.creature?.instId !== ctx.card.id) return;
      const linkedOwner = ctx.card.counters?._linkedHeroOwner;
      const linkedIdx   = ctx.card.counters?._linkedHeroIdx;
      if (linkedOwner == null || linkedIdx == null) return; // Never linked.
      const linkedHero = gs.players[linkedOwner]?.heroes?.[linkedIdx];
      if (!linkedHero?.name || linkedHero.hp <= 0) return; // Already dead.
      const source = { name: CARD_NAME, owner: ctx.cardOwner, heroIdx: -1 };
      // CARD_API „Jeder getriggerte passive Effekt zeigt seine Karte" (Todes-Trigger): Auftritt für beide Spieler, wenn der Schlag wirklich fällt.
      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: ctx.cardOwner });
      // „that Hero": der beim Beschwoeren gewaehlte Held steht fest (Als Ruling 9.10.).
      await engine.actionDealDamage(source, linkedHero, ON_DEFEAT_DAMAGE, 'creature', { festesZiel: true });
      engine.log('sleeping_beauty_death_damage', {
        owner: linkedOwner, hero: linkedHero.name,
        amount: ON_DEFEAT_DAMAGE,
      });
    },
  },

  // ── 2. BORROW HERO EFFECT (HOPT) ───────────────────────────────
  creatureEffect: true,
  // „use that effect as if it was its own": kostet er die Action (Champion, Zi, Dajan …), kostet er sie auch hier.
  creatureActionCostFuer(engine, inst) {
    return kostetAction(engine, inst);
  },

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs     = engine.gs;
    const inst   = ctx.card;
    const linkedOwner = inst.counters?._linkedHeroOwner;
    const linkedIdx   = inst.counters?._linkedHeroIdx;
    if (linkedOwner == null || linkedIdx == null) return false;
    // W13 (Al, Rueckfrage 8): „You can only activate the effect of "Sleeping Beauty" once per turn" = hard once per turn, ein Stempel je Spieler fuer alle Kopien.
    if (gs.hoptUsed?.[`${HARD_KEY}:${ctx.cardOwner}`] === gs.turn) return false;

    const linkedHero = gs.players[linkedOwner]?.heroes?.[linkedIdx];
    if (!linkedHero?.name || linkedHero.hp <= 0) return false;
    // Silenced heroes (frozen / stunned / negated) can't transfer their
    // effect — it's negated at the source.
    if (frostStumm(ctx._engine, linkedHero)
        || linkedHero.statuses?.stunned
        || linkedHero.statuses?.negated) return false;

    return leihbareEffekte(engine, inst).length > 0;
  },

  /** „You can only activate the effect of "Sleeping Beauty" once per turn": auch eine NEGIERTE Aktivierung verbraucht das gemeinsame Limit. `true` = zusätzlich die Rundensperre der Kopie. */
  stempelNegierteAktivierung(engine, inst, { pi } = {}) {
    engine.claimHOPT(HARD_KEY, pi ?? inst.controller ?? inst.owner);
    return true;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs     = engine.gs;
    const inst   = ctx.card;
    const linkedOwner = inst.counters?._linkedHeroOwner;
    const linkedIdx   = inst.counters?._linkedHeroIdx;
    if (linkedOwner == null || linkedIdx == null) return false;
    const linkedHero = gs.players[linkedOwner]?.heroes?.[linkedIdx];
    if (!linkedHero?.name || linkedHero.hp <= 0) return false;

    // Eigener und gewonnener Effekt beide benutzt: der Spieler wählt, welchen sie nachahmt.
    const liste = leihbareEffekte(engine, inst);
    if (liste.length === 0) return false;
    let wahl = liste[0];
    if (liste.length > 1) {
      const r = await engine.promptGeneric(ctx.cardOwner, {
        type: 'optionPicker', title: CARD_NAME, description: `Which effect of ${linkedHero.name} should Sleeping Beauty use?`,
        options: liste.map(e => ({ id: e.name, label: e.name, color: '#f174ab' })), cancellable: true,
      });
      wahl = liste.find(e => e.name === r?.optionId);
      if (!wahl) return false;
    }

    // Run the linked hero's effect as if THEY were activating it again.
    // The context derives from the hero's own instance, so all
    // hero-relative references (their support zones, their hand, their
    // ability slots) resolve to the linked Hero. The linked hero's HOPT
    // key is intentionally NOT re-stamped — it was stamped on the
    // original use this turn, which is what gated us here in the first
    // place. Sleeping Beauty's own creature HOPT is stamped by the
    // engine after this returns (standard behavior).
    const heroCtx = engine._createContext(wahl.traeger, {});
    if (!engine.claimHOPT(HARD_KEY, ctx.cardOwner)) return false;   // W13 (Rueckfrage 8): vor dem Lauf stempeln (verschachtelte Ketten sehen die Sperre)
    let result;
    const negStand = engine.negationsStand();
    try {
      result = await engine.aktiverLauf(wahl.name, { inst }, () => wahl.script.onHeroEffect(heroCtx));   // sie führt ihn aus: fällt sie in einem Zielfenster aus, fizzelt er (Entscheidung 192/235)
    } catch (err) {
      console.error(`[Sleeping Beauty] linked hero effect threw for ${linkedHero.name}:`, err.message);
      result = false;
    }

    if (result === false && gs.hoptUsed && !engine.negiertSeit(negStand)) delete gs.hoptUsed[`${HARD_KEY}:${ctx.cardOwner}`];   // W13: Fehlschlag verbraucht nichts (eine Negation schon)
    engine.log('sleeping_beauty_borrow', {
      owner: linkedOwner, hero: linkedHero.name, effect: wahl.name,
    });
    engine.sync();
    return result !== false;
  },
};
