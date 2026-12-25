// ═══════════════════════════════════════════
//  CARD EFFECT: "Siphem, the Deepsea Demon"
//  Hero (400 HP, 100 ATK, Decay Magic + Leadership)
//
//  Passives + activated:
//   • Whenever you return 1+ cards from your
//     side of the board to your hand, place 1
//     Deepsea Counter on this Hero.
//     „You return" (Spielgestalter 22.12.2026): nur
//     eigene Karten/Effekte; nimmt der Gegner meine
//     Karte auf meine Hand zurück (Bounce Trap,
//     Racket Arrow), gibt es keinen Counter.
//   • Once per turn, remove any number of
//     Deepsea Counters to choose a target and
//     deal 50 × N damage to it.
//
//  Counter storage: hero.deepseaCounters (int).
//  UI renders a badge next to the hero when > 0.
//  Counters persist across turns — there is no
//  automatic end-of-turn wipe.
// ═══════════════════════════════════════════

const { addDeepseaCounters } = require('./_deepsea-shared');

const CARD_NAME = 'Siphem, the Deepsea Demon';
const { hatEffekt } = require('./_gained-effects-shared');   // eigener Name ODER gewonnener Effekt (Night, Pseudonia …)

module.exports = {
  // Puzzle-Editor: Deepsea Counter per Klick auf den Helden.
  puzzleCounters: [{ key: 'deepseaCounters', label: 'Deepsea Counters', icon: '💧' }],

  // H1-Vertrag (Vergleichsanalyse): solange dieser Held lebt, sind
  // Bounce-Platzierungen Wert-Aktionen — jeder Bounce einer Deepsea-Kreatur erzeugt einen Siphem-Counter.
  // Konsumiert von pickCreatureZoneSlot (_cpu.js).
  cpuValuesBounces: true,


  // Zündungs-Mulligan der Deepsea-Linie (Begründung in _deepsea-shared).
  // SM-Ausbau-Floor gegen Lern-Drift (Begründung in _deepsea-shared).
  cpuAbilityPriorFloor(abilityName, targetLevel) {
    const { deepseaAbilityPriorFloor } = require('./_deepsea-shared');
    return deepseaAbilityPriorFloor(abilityName, targetLevel);
  },

  cpuMulliganAdvice(engine, pi, hand) {
    const { deepseaIgnitionMulliganAdvice } = require('./_deepsea-shared');
    return deepseaIgnitionMulliganAdvice(engine, pi, hand);
  },
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['hero'],
  heroEffect: true,

  // Rein schaedlicher Helden-Effekt: die einzige Wirkung ist Schaden.
  // Unter dem Spielstart-Schutz der Gegenseite damit nicht nutzbar
  // (Als Ruling 8.8.) — siehe isHeroEffectBlockedByGraceShield in
  // _engine.js. Ersetzt das Siphem-Sondergate aus v270.
  heroEffectHarmfulOnly: true,
  /**
   * Counter-Wahl der CPU (Als Auftrag "schau genau auf Siphem"): Der
   * generische Options-Default nimmt die ERSTE Option — bei aufsteigender
   * Liste also immer 1 Counter = 50-Schaden-Tröpfchen, egal wie hoch der
   * Stapel ist. Gemessen: Siphem-Nutzung korreliert mit 31% WR (vs 14%
   * ohne), wurde aber so systematisch verschenkt. Politik hier:
   *   1. Kill verfügbar → minimales n, das das wertvollste tötbare Ziel
   *      tötet (Held vor Kreatur, bei Helden das mit den meisten HP).
   *   2. Kein Kill, Stapel ≥ 2 → alles auf den dicksten Gegner-Helden.
   *      Als Ruling: Siphem soll jede Runde feuern KÖNNEN — Horten ist
   *      nur bei exakt 1 Counter erlaubt (eine Runde warten, damit aus
   *      50 Tröpfchen 100+ Druck wird), nie länger.
   *   3. Genau 1 Counter ohne Kill → abbrechen und eine Runde sparen.
   * Nur der optionPicker dieses Helden wird beantwortet — die
   * anschließende Zielwahl läuft über den normalen Target-Chooser samt
   * targetPriors.
   */
  cpuResponse(engine, kind, promptData) {
    try {
      if (promptData?.type !== 'optionPicker' || promptData?.title !== CARD_NAME) return undefined;
      const m = String(promptData.description || '').match(/(\d+) Deepsea Counter/);
      const count = m ? parseInt(m[1]) : (promptData.options || []).length;
      if (!(count > 0)) return undefined;
      const gs = engine.gs;
      let pi = engine._cpuPlayerIdx;
      for (let i = 0; i < engine.playerCount(); i++) {
        if ((gs.players[i]?.heroes || []).some(h => hatEffekt(h, CARD_NAME))) { pi = i; break; }
      }
      const opp = engine.opponentOf(pi);
      const DB = engine._getCardDB();
      const targets = [];
      for (const { hero: h } of engine.heroesControlledBy(opp)) {
        if (h && h.hp > 0) targets.push({ kind: 'hero', hp: h.hp });
      }
      for (const inst of (engine.cardInstances || [])) {
        if ((inst.controller ?? inst.owner) !== opp || inst.zone !== 'support' || inst.faceDown) continue;
        const cd = engine.getEffectiveCardData(inst) || DB[inst.name];   // wirksame Daten (Als Sweep 9.10.)
        if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;
        const hp = inst.counters?.currentHp ?? cd.hp ?? 0;   // aktuelle HP (vorher `counters.hp`, das es nicht gibt: angeschlagene Creatures galten nie als tötbar)
        if (hp > 0) targets.push({ kind: 'creature', hp });
      }
      const killable = targets.filter(t => Math.ceil(t.hp / 50) <= count);
      if (killable.length) {
        killable.sort((a, b) =>
          (a.kind === 'hero' ? 0 : 1) - (b.kind === 'hero' ? 0 : 1) || b.hp - a.hp);
        const n = Math.ceil(killable[0].hp / 50);
        return { optionId: 'n-' + n };
      }
      if (count >= 2) return { optionId: 'n-' + count };
      return { cancelled: true };
    } catch { return undefined; }
  },


  // CPU threat assessment (damage supporter). 50 damage × accumulated
  // Deepsea Counters per activation. Counters persist across turns so the
  // current count is a reasonable proxy for "accumulated this game thus far".
  supportYield(ctx) {
    const hero = ctx.engine.gs.players[ctx.pi]?.heroes?.[ctx.hi];
    const counters = hero?.deepseaCounters || 0;
    return { damagePerTurn: 50 * counters };
  },

  // Counter-gated activation.
  canActivateHeroEffect(ctx) {
    const hero = ctx.attachedHero;
    return !!(hero && (hero.deepseaCounters || 0) > 0);
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const hero = ctx.attachedHero || gs.players[pi]?.heroes?.[heroIdx];   // Als Befund 29.9.: Zaehler am Helden auf der Brettseite (wie canActivateHeroEffect)
    if (!hero?.name || hero.hp <= 0) return false;
    const count = hero.deepseaCounters || 0;
    if (count <= 0) return false;

    // Prompt: how many counters? The list can get long when the Hero has
    // stacked many counters across turns — one row-button per choice eats
    // a lot of vertical space, so we opt into the dropdown variant of
    // optionPicker here via `renderAs: 'dropdown'`.
    const options = [];
    for (let n = 1; n <= count; n++) {
      options.push({ id: `n-${n}`, label: `${n} counter${n > 1 ? 's' : ''} → ${50 * n} damage` });
    }
    // Tutorial (Mission 6): die Option mit ZWEI Zaehlern steht oben (und ist damit vorgewaehlt), sobald sie verfuegbar ist — die Option mit einem Zaehler bleibt
    // waehlbar und wird NICHT ausgegraut, damit niemand den Effekt fuer schwach haelt, bloss weil er zuerst nur eine ausgegraute Option sieht.
    if (gs.isTutorial && count >= 2) {
      const zwei = options.findIndex(o => o.id === 'n-2');
      if (zwei > 0) options.unshift(options.splice(zwei, 1)[0]);
    }
    const optRes = await engine.promptGeneric(pi, {
      type: 'optionPicker',
      renderAs: 'dropdown',
      title: CARD_NAME,
      description: `You have ${count} Deepsea Counter${count > 1 ? 's' : ''}. Spend how many?`,
      confirmLabel: 'Confirm',
      options,
      cancellable: true,
    });
    if (!optRes || optRes.cancelled || !optRes.optionId) return false;
    const match = optRes.optionId.match(/^n-(\d+)$/);
    if (!match) return false;
    const n = parseInt(match[1]);
    if (n <= 0 || n > count) return false;
    const damage = 50 * n;

    // „remove … Counters … to choose a target": bezahlt mit der bestätigten Zielwahl, vor den Reaktionen darauf (eine Negation lässt sie bezahlt).
    const stand = engine.negationsStand();
    let bezahlt = false;
    const target = await ctx.promptDamageTarget({
      side: 'any', types: ['hero', 'creature'],
      onTargetChosen: () => {
        if (bezahlt) return true;
        const da = hero.deepseaCounters || 0;
        if (da < n) return false;
        if (da > n) hero.deepseaCounters = da - n; else delete hero.deepseaCounters;
        engine.sync();   // die verbrauchten Kugeln (app-fx-146) steigen von ihm auf, BEVOR der Strahl einschlägt
        return (bezahlt = true);
      },
      damageType: 'hero',   // ★ W16b (A02-deepsea-33): Schaden aus einem aktivierbaren HELDEN-Effekt (CARD_API „Schadenstyp 'hero'", v905) — Frog/Crocodile Race Boat erkennen ihn
      baseDamage: damage,
      title: CARD_NAME,
      description: `Deal ${damage} damage to a target.`,
      confirmLabel: `☠️ ${damage} Damage!`,
      confirmClass: 'btn-danger',
      cancellable: true,
    });
    if (!target) return engine.ohneZielBenutzt(bezahlt, stand);

    // Orbital laser strike — red beam lances down from the top of the
    // screen onto the chosen target, flashes on impact, then damage
    // resolves. Delay matches the beam's charge (~260ms) + travel
    // (~520ms) + impact flash (~580ms) so damage numbers land on the
    // post-impact frame.
    engine._broadcastEvent('play_zone_animation', {
      type: 'orbital_laser_red', owner: target.owner,
      heroIdx: target.heroIdx, zoneSlot: target.type === 'hero' ? -1 : target.slotIdx,
    });
    await engine._delay(900);

    if (target.type === 'hero') {
      const tHero = gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (tHero?.name && tHero.hp > 0) {
        await ctx.dealDamage(tHero, damage, 'hero');
      }
    } else if (target.cardInstance) {
      await engine.actionDealCreatureDamage(
        ctx.card, target.cardInstance, damage, 'hero',
        { sourceOwner: pi, canBeNegated: true },
      );
    }
    engine.log('siphem_damage', {
      player: gs.players[pi]?.username, countersRemoved: n, damage,
    });
    engine.sync();
    return true;
  },

  hooks: {
    // Add a counter whenever OUR cards return to hand.
    onCardsReturnedToHand: async (ctx) => {
      // Styx 28.9.: „you ... to your hand" = Kontrolleur; Zaehler und
      // Animation am Helden auf der Brettseite.
      if (ctx.ownerIdx !== ctx.cardOwner) return;
      if (typeof ctx.returnedBy === 'number' && ctx.returnedBy !== ctx.cardOwner) return;   // „Whenever YOU return": nicht, wenn der Gegner zurückbounced
      const engine = ctx._engine;
      const hero = ctx.attachedHero;
      if (!hero?.name || hero.hp <= 0) return;
      addDeepseaCounters(hero, 1);
      engine._broadcastEvent('play_zone_animation', {
        type: 'pollution_place', owner: ctx.cardHeroOwner ?? ctx.cardOriginalOwner,
        heroIdx: ctx.cardHeroIdx, zoneSlot: -1,
      });
      engine.log('siphem_counter_add', {
        player: engine.gs.players[ctx.cardOwner]?.username,
        counters: hero.deepseaCounters,
      });
      engine.sync();
    },

  },
};
