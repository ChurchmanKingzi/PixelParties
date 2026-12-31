// ═══════════════════════════════════════════
//  CARD EFFECT: "Compulsory Body Swap"
//  Spell (Magic Arts Lv3, Normal)
//
//  Choose any 2 Heroes any player controls and
//  swap all their Abilities. If the user is one
//  of those Heroes, it may immediately perform
//  an additional Action afterwards.
//
//  Implementation
//  ──────────────
//  • Targets: any 2 alive heroes on the board
//    (own side OR opposing). Same-hero pick is
//    rejected at validation time.
//  • Swap is performed on two layers:
//      1. The `abilityZones[heroIdx]` arrays —
//         these drive UI rendering and the
//         ability-name listings.
//      2. Any tracked card instance whose
//         `zone === 'ability'` and `(owner,
//         heroIdx)` matches one of the swap
//         pair gets re-pointed at the OTHER
//         hero (`owner` and `heroIdx` flipped).
//         `originalOwner` is preserved — the
//         physical card still belongs to its
//         original deck for discard-pile routing.
//  • Animation: per-hero "soul ghost" copies
//    cross paths between the two hero slots over
//    a single second (broadcast to the client as
//    a `body_swap_souls` event with the two
//    coordinates). The actual swap of state
//    happens at the midpoint of the animation
//    so the visual + state changes feel
//    simultaneous.
//  • Additional Action rider — when the user
//    hero is one of the swapped pair, hand them
//    an additional Action via the engine's
//    performImmediateAction helper (same pattern
//    as Coffee, Trample Sounds in the Forest,
//    Mana Beacon). The popup is hero-locked so
//    only the user's eligible Spells / Attacks /
//    Creatures in hand and action-cost Abilities
//    on the user hero are clickable; effects on
//    other Heroes (e.g. another Hero's
//    Adventurousness) are not eligible. The
//    helper also auto-skips when the user has
//    nothing to play.
//
//  ★ SUPPORT-ZONEN-ABILITIES (Al, 24.10.2026): Abilities in den Support Zones (Xal, Xalibur) werden mitgetauscht — in die Support Zones
//    des anderen Helden. Dieselbe Platzregel wie bei den Puppet-Tokens bei Teleport: ein Held kann nur mit einem getauscht werden, dessen
//    Support Zones seine Support-Zone-Abilities TRAGEN würden (genug freie Zonen, abzüglich der Plätze, die die eigenen wandernden Abilities
//    räumen). Hat ein Held danach keine Erlaubnis für Abilities in Support Zones (kein Xal, kein Xalibur), kommen die angekommenen Abilities in
//    die Ablage (`_support-ability-move-shared.js`; die Leafagami Snake schützt wie sonst). Siehe CARD_API.md.
//
//  CPU-Handling (Als Auftrag 6.10.)
//  ────────────────────────────────
//  Die CPU tauscht die Abilities mit dem größten WERTIGKEITSDELTA — Details
//  und Modell in `_ability-worth-shared.js`:
//    • Wert je Ability = (gelernte Basis · Nutzung + engineValue) · mult,
//      Nutzung dynamisch im laufenden Spiel gezählt, Divinity ×3, weitere
//      lebende Helden mit derselben Ability zählen mit ρ^j weniger.
//    • Gewinn eines Paares = Δ meine Abilities − Δ Abilities des Gegners
//      + Fit (was die Karten in MEINER bzw. SEINER Hand mit dem neuen Satz
//      anfangen können: Bonus beim Stehlen, Malus, wenn dem Gegner eine
//      Schule gegeben wird, die ihm mehr nützt) + Zusatz-Aktion des Nutzers.
//    • Gewählt wird unter ALLEN Paaren lebender Helden (auch eigen↔eigen und
//      gegnerisch↔gegnerisch) — nicht nur 》mein schlechtester gegen seinen
//      besten《. Liegt der beste Gewinn unter `MIN_GAIN`, wird die Karte gar
//      nicht erst gespielt (`cpuPlayVeto`) bzw. die Wahl abgebrochen.
//    • Gelernt wird die Wertigkeit je Ability (Trainer Form 8,
//      `profile.abilityWorthRules`); in der Datensammlung wählt die CPU mit
//      `PP_SWAP_EXPLORE` (0,3) zufällig ein anderes Paar, damit Konfigurationen
//      entstehen, die sich sonst nie ergäben.
//  Der Zielprompt ist abbrechbar (Regel: zielende Karten sind immer abbrechbar).
// ═══════════════════════════════════════════

const SM = require('./_support-ability-move-shared');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Compulsory Body Swap';
const ANIM_MS   = 1000;
const MIN_GAIN  = 25;   // darunter lohnt weder der Cast noch ein Tausch (Eval-Punkte)

/**
 * Welche Helden darf `pi` mit `casterHeroIdx` hier wählen? Spiegel der
 * Zielwahl-Sperren (Erstrunden-Schutz, `blocksTargeting` wie Stealth).
 */
function heldWaehlbar(engine, pi, casterHeroIdx, h) {
  try {
    if (h.owner === pi) return true;
    // (Erstrunden-Schutz: Spielgestalter-Entscheidung 16.11.2026 — waehlbar, die Wahl verpufft.)
    const cd = engine._getCardDB()[CARD_NAME];
    return !engine.heroBlocksTargeting(h.owner, h.heroIdx, {
      sourceData: cd, cardName: CARD_NAME, chooserIdx: pi, chooserHeroIdx: casterHeroIdx ?? -1,
    });
  } catch { return true; }
}

/** Was in den Support Zones von `o` mitwandert: Ability-Stapel (Xal, Xalibur) und Karten, die dort als Ability gelten (Cloak of Edge). */
function mitwanderer(engine, o) {
  return [...SM.supportAbilityStapel(engine, o.owner, o.heroIdx), ...SM.geltendeAbilities(engine, o.owner, o.heroIdx)];
}

/** Plan für die Support-Zonen-Abilities des Paares `x`, `y` ({ owner, heroIdx }). */
function verlagerungsPlan(engine, x, y) {
  return SM.planeVerlagerung(engine,
    { seite: x.owner, col: x.heroIdx, movers: mitwanderer(engine, x) },
    { seite: y.owner, col: y.heroIdx, movers: mitwanderer(engine, y) });
}

/** Tragen die Support Zones des einen die Support-Zone-Abilities des anderen (und umgekehrt)? */
function paarMoeglich(engine, x, y) {
  if (x.owner === y.owner && x.heroIdx === y.heroIdx) return false;
  return verlagerungsPlan(engine, x, y).ok;
}

function bestePaare(engine, pi, casterHeroIdx, okFn) {
  const aw = require('./_ability-worth-shared');
  return aw.rankSwaps(engine, pi, {
    casterHeroIdx,
    ok: (h) => heldWaehlbar(engine, pi, casterHeroIdx, h) && (!okFn || okFn(h)),
    okPair: (x, y) => paarMoeglich(engine, x, y),
  });
}

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: trifft nur die Gegnerseite. Der Erste-Runden-Schutz des Gegners sperrt die Karte NICHT mehr (aktivierbar, die Wirkung verpufft) — die Markierung dient nur noch der CPU (`engine.nutzlosErsteRunde`: sie aktiviert sie nicht gegen den Geschuetzten).
  blockedByFirstTurnProtection: true,
  paarMoeglich, verlagerungsPlan,
  // Blinded (Spielgestalter-Entscheidung 16.11.2026): Zielwahl-Karte — ein geblendeter Held darf nur EIGENE Helden waehlen; spielbar nur, wenn zwei eigene Helden ihre Abilities tauschen koennen.
  requiresTarget: true,
  blindedEigeneZiele({ engine, pi }) {
    const eig = engine.heroesControlledBy(pi).filter(e => e.hero.hp > 0).map(e => ({ owner: e.physOwner, heroIdx: e.heroIdx }));
    return eig.some((x, i) => eig.slice(i + 1).some(y => paarMoeglich(engine, x, y)));
  },
  activeIn: ['hand'],

  /**
   * Pre-cast condition: at least two alive heroes must exist on the
   * board (otherwise there's nothing to swap with). The engine still
   * runs the standard spell-school + level checks separately.
   */
  spellPlayCondition(gs /* , playerIdx, engine */) {
    let alive = 0;
    for (let pi = 0; pi < (gs.players?.length || 0); pi++) {
      const ps = gs.players[pi];
      if (!ps) continue;
      for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
        const h = ps.heroes[hi];
        if (h?.name && h.hp > 0) alive++;
        if (alive >= 2) return true;
      }
    }
    return false;
  },

  /**
   * Kartenvertrag `cpuPlayVeto`: kein Cast, wenn kein Paar einen spürbaren
   * Gewinn bringt (sonst verbrennt die CPU Karte und Aktion).
   */
  cpuPlayVeto(engine, pi, heroIdx /* , { additional } */) {
    try {
      const ranked = bestePaare(engine, pi, heroIdx);
      return !ranked.length || ranked[0].gain < MIN_GAIN;
    } catch { return false; }
  },

  /**
   * CPU-Zielwahl: das Paar mit dem größten Wertigkeitsdelta. In der
   * Datensammlung mit Wahrscheinlichkeit `PP_SWAP_EXPLORE` ein ZUFÄLLIGES
   * Paar (nur gepinnter Spieler, nie im Rollout) — sonst entstünden
   * Ability-Konfigurationen, aus denen der Trainer die Wertigkeit lernt, nur
   * zufällig.
   */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'effectTarget') return undefined;
    const { validTargets, config, playerIdx } = promptData || {};
    if (config?.title !== CARD_NAME || !Array.isArray(validTargets)) return undefined;
    const waehlbar = new Set(validTargets.filter(t => t && !t.ineligible).map(t => `${t.owner}:${t.heroIdx}`));
    const idVon = (h) => `hero-${h.owner}-${h.heroIdx}`;
    const ranked = bestePaare(engine, playerIdx, config.casterHeroIdx,
      (h) => waehlbar.has(`${h.owner}:${h.heroIdx}`));
    if (!ranked.length) return config.cancellable ? [] : undefined;

    const dp = require('./_deck-profile');
    const sammeln = dp.isCollecting() && !engine._inMctsSim
      && (engine._decisionPinned == null || engine._decisionPinned === playerIdx);
    if (sammeln && Math.random() < (parseFloat(process.env.PP_SWAP_EXPLORE || '0.3') || 0)) {
      const z = ranked[Math.floor(Math.random() * ranked.length)];
      return [idVon(z.a), idVon(z.b)];
    }
    const best = ranked[0];
    if (best.gain < MIN_GAIN) return config.cancellable ? [] : [idVon(best.a), idVon(best.b)];
    return [idVon(best.a), idVon(best.b)];
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine     = ctx._engine;
      const gs         = engine.gs;
      const pi         = ctx.cardOwner;
      const userHeroId = ctx.cardHeroIdx;
      const userSeite  = ctx.cardHeroOwner ?? pi;
      const ps         = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      // ── Step 1: build target list of all alive heroes ──
      const targets = [];
      for (let pIdx = 0; pIdx < gs.players.length; pIdx++) {
        const tp = gs.players[pIdx];
        if (!tp) continue;
        for (let hi = 0; hi < (tp.heroes || []).length; hi++) {
          const h = tp.heroes[hi];
          if (!h?.name || h.hp <= 0) continue;
          targets.push({
            id: `hero-${pIdx}-${hi}`, type: 'hero',
            owner: pIdx, heroIdx: hi, cardName: h.name,
          });
        }
      }
      if (targets.length < 2) { gs._spellCancelled = true; return; }
      // 24.10.: Helden, die mit keinem anderen tauschen können, weil die Support Zones des Partners ihre Support-Zone-Abilities nicht tragen würden,
      // bleiben sichtbar, aber ausgegraut (wie bei Teleport und den Puppets).
      for (const t of targets) {
        if (!targets.some(u => u !== t && paarMoeglich(engine, t, u))) t.ineligible = true;
      }
      if (targets.every(t => t.ineligible)) { gs._spellCancelled = true; return; }

      // ── Step 2: prompt for exactly 2 heroes ──
      // exclusiveTypes:false means heroes from both sides are clickable
      // in one shot. minRequired/maxTotal pin the pick at exactly 2.
      let a = null, b = null;
      for (let versuch = 0; versuch < 6 && !a; versuch++) {
        const picked = await engine.promptEffectTarget(pi, targets, {
          title: CARD_NAME,
          description: versuch === 0
            ? 'Choose any 2 Heroes (any player) to swap all their Abilities.'
            : 'The Support Zones of each Hero must have room for the other Hero\'s Abilities in Support Zones. Choose any 2 Heroes (any player).',
          confirmLabel: '🔄 Swap!',
          confirmClass: 'btn-info',
          cancellable: true,                 // zielende Karten sind immer abbrechbar (Als Regel 23.9.)
          casterHeroIdx: userHeroId,         // für die CPU-Paarwahl (Zusatz-Aktion des Nutzers)
          exclusiveTypes: false,
          minRequired: 2,
          paarwahl: true,   // getauscht wird nur zu zweit (Erste-Runden-Immunität)
          maxTotal: 2,
        });
        if (!picked || picked.length < 2) { gs._spellCancelled = true; return; }

        const ta = targets.find(t => t.id === picked[0]);
        const tb = targets.find(t => t.id === picked[1]);
        if (!ta || !tb) { gs._spellCancelled = true; return; }
        // Same-hero pick guard — promptEffectTarget already enforces
        // distinct ids, but defend against future config drift.
        if (ta.owner === tb.owner && ta.heroIdx === tb.heroIdx) {
          gs._spellCancelled = true; return;
        }
        if (paarMoeglich(engine, ta, tb)) { a = ta; b = tb; }
      }
      if (!a || !b) { gs._spellCancelled = true; return; }

      const aPs = gs.players[a.owner];
      const bPs = gs.players[b.owner];
      if (!aPs || !bPs) { gs._spellCancelled = true; return; }

      // Der Wirker steht auf der Brettseite `userSeite` (geliehener Hero: die des Gegners), die Zusatzaktion gehört ihm, nicht dem Hero am selben Platz des Spielers.
      const wirkerImTausch = () => [a, b].some(x => x.owner === userSeite && x.heroIdx === userHeroId);
      const zusatzaktionDesWirkers = async () => {
        if (!wirkerImTausch()) return;
        await engine.performImmediateAction(pi, userHeroId, {
          title: CARD_NAME, ...(userSeite !== pi ? { heroOwner: userSeite } : {}),
          frage: () => engine.gerrymanderMay(pi, CARD_NAME, `Perform an additional Action with ${gs.players[userSeite]?.heroes?.[userHeroId]?.name || 'the user'}?`),
          description: `You may perform an additional Action with ${gs.players[userSeite]?.heroes?.[userHeroId]?.name || 'the user'}!`,
        });
      };

      // ── Step 3: kick off the soul-ghost animation, then swap at midpoint ──
      // The client owns the actual ghost rendering; we just hand it the
      // two coordinates and a duration so it can lerp between them.
      engine._broadcastEvent('body_swap_souls', {
        a: { owner: a.owner, heroIdx: a.heroIdx, name: aPs.heroes[a.heroIdx]?.name || '' },
        b: { owner: b.owner, heroIdx: b.heroIdx, name: bPs.heroes[b.heroIdx]?.name || '' },
        durationMs: ANIM_MS,
      });
      // Swap state at the visual crossing point.
      await engine._delay(ANIM_MS / 2);

      // W13 (Q144, Al: Resistance blockt JEDEN Nicht-Schaden-Effekt; „unaffected by all cards and effects, except damage"): der Tausch wählt zwei HELDEN und nimmt ihnen
      // ihre Abilities — jeder der beiden fragt den zentralen Prüfer (die Animation lief schon). Blockt einer, bleibt der Tausch ganz aus (eine Ability kann nicht nur
      // in eine Richtung wandern); der Zusatzaktion-Zusatz unten hängt nur daran, dass der Wirker unter den gewählten Helden ist, nicht am Gelingen des Tauschs.
      const blockA = await engine.heroNonDamageEffectBlocked(a.owner, a.heroIdx, 'ability_swap', { sourceOwner: pi, source: CARD_NAME });
      const blockB = await engine.heroNonDamageEffectBlocked(b.owner, b.heroIdx, 'ability_swap', { sourceOwner: pi, source: CARD_NAME });
      // Blessing of the Sun des Gegners („… Negate any effects that card would have on your Abilities"): der Tausch bleibt ebenso aus.
      const quelle = { source: { name: CARD_NAME, owner: pi }, sourceOwner: pi };
      const gesegnet = !blockA && !blockB
        && (await engine.blessingFuerHeld(a.owner, a.heroIdx, quelle) || await engine.blessingFuerHeld(b.owner, b.heroIdx, quelle));
      if (blockA || blockB || gesegnet) {
        engine.log('compulsory_body_swap_blocked', { player: ps.username, a: aPs.heroes[a.heroIdx]?.name, b: bPs.heroes[b.heroIdx]?.name });
        engine.sync();
        await engine._delay(ANIM_MS / 2);
        await zusatzaktionDesWirkers();
        engine.sync();
        return;
      }

      // ── Step 3b: die Support-Zonen-Abilities (Xal, Xalibur) wandern mit ──
      // Plan erst JETZT (der Zustand kann sich während der Animation geändert haben); passt es nicht mehr, fizzelt der Tausch.
      const supPlan = verlagerungsPlan(engine, a, b);
      if (!supPlan.ok) {
        engine.log('compulsory_body_swap_fizzle', { player: ps.username, reason: supPlan.grund || 'support_zones' });
        engine.sync();
        return;
      }
      const supInstsA = mitwanderer(engine, a).flatMap(m => m.insts);   // gehen von A nach B
      const supInstsB = mitwanderer(engine, b).flatMap(m => m.insts);   // gehen von B nach A

      // ── Step 4: swap abilityZones arrays ──
      // Make sure both sides have the slots initialised so the swap
      // doesn't lose data into undefined.
      if (!aPs.abilityZones) aPs.abilityZones = [];
      if (!bPs.abilityZones) bPs.abilityZones = [];
      if (!aPs.abilityZones[a.heroIdx]) aPs.abilityZones[a.heroIdx] = [[], [], []];
      if (!bPs.abilityZones[b.heroIdx]) bPs.abilityZones[b.heroIdx] = [[], [], []];

      // engine-direkt-ok: atomarer Tausch zweier kompletter Ability-Reihen (keine Karte verlässt das Brett); die Instanzen werden direkt danach umgehängt
      const tmp = aPs.abilityZones[a.heroIdx];
      aPs.abilityZones[a.heroIdx] = bPs.abilityZones[b.heroIdx];   // engine-direkt-ok: s. o.
      bPs.abilityZones[b.heroIdx] = tmp;   // engine-direkt-ok: s. o.

      // ── Step 5: re-point any tracked ability card instances ──
      // Each instance currently attached to A flips to B (and vice
      // versa). We collect first then mutate to avoid mid-iteration
      // reassignment muddying the comparison check.
      const toFlipToB = [];
      const toFlipToA = [];
      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'ability') continue;
        if (inst.owner === a.owner && inst.heroIdx === a.heroIdx) {
          toFlipToB.push(inst);
        } else if (inst.owner === b.owner && inst.heroIdx === b.heroIdx) {
          toFlipToA.push(inst);
        }
      }
      const repoint = (inst, newOwner, newHeroIdx) => {
        inst.owner       = newOwner;
        inst.controller  = newOwner;
        inst.heroOwner   = newOwner;
        inst.heroIdx     = newHeroIdx;
        // originalOwner stays put — the deck the card came from
        // determines discard-pile routing; the body swap doesn't
        // transfer card ownership across decks.
      };
      // ★ Stufenbonus-Abilities (Toughness: Max-HP, Fighting: ATK) tragen ihren
      // Bonus am HELDEN. Wandert die Karte, muss er mit: erst bei BEIDEN Quellen
      // abziehen, dann bei beiden Zielen aufschlagen (der Abzug laesst nie unter
      // 1 HP fallen; zuerst-abziehen haelt Zwischenstaende sauber).
      const bewegt = [
        ...toFlipToB.map(inst => ({ inst, von: a, nach: b })),
        ...toFlipToA.map(inst => ({ inst, von: b, nach: a })),
        ...supInstsA.map(inst => ({ inst, von: a, nach: b })),   // Toughness / Fighting in einer Support Zone: der Bonus wandert mit
        ...supInstsB.map(inst => ({ inst, von: b, nach: a })),
      ].filter(m => (m.inst.counters?.hpGranted || 0) > 0 || (m.inst.counters?.atkGranted || 0) > 0);
      const heroAt = (o) => gs.players[o.owner]?.heroes?.[o.heroIdx];
      for (const m of bewegt) {
        const hv = heroAt(m.von);
        if (!hv?.name) continue;
        const c = m.inst.counters;
        if (c.hpGranted > 0) {
          const eff = engine.decreaseMaxHp(hv, c.hpGranted);
          engine._broadcastEvent('toughness_hp_change', { owner: m.von.owner, heroIdx: m.von.heroIdx, amount: -eff });
        }
        if (c.atkGranted > 0) engine._applyHeroAtkDelta(hv, m.von.owner, m.von.heroIdx, -c.atkGranted);   // engine-direkt-ok: Fighting-Buchung wandert mit der Ability, nach dem Tor oben (`heroNonDamageEffectBlocked` 'ability_swap')
      }
      for (const m of bewegt) {
        const hn = heroAt(m.nach);
        if (!hn?.name) continue;
        const c = m.inst.counters;
        if (c.hpGranted > 0) {
          const eff = engine.increaseMaxHp(hn, c.hpGranted, { alsoHealCurrent: true });
          c.hpGranted = eff;
          engine._broadcastEvent('toughness_hp_change', { owner: m.nach.owner, heroIdx: m.nach.heroIdx, amount: eff });
        }
        if (c.atkGranted > 0) engine._applyHeroAtkDelta(hn, m.nach.owner, m.nach.heroIdx, c.atkGranted);   // engine-direkt-ok: wie oben
      }
      for (const inst of toFlipToB) repoint(inst, b.owner, b.heroIdx);
      for (const inst of toFlipToA) repoint(inst, a.owner, a.heroIdx);
      // „Once per turn, when … this Hero" (Creativity, Hunting, Biomancy, Cannibalism, Learning) gilt pro HERO (Spielgestalter 31.12.2026): die Stempel bleiben beim Hero, der neu
      // ausgestattete darf die Ability in diesem Zug noch einmal nutzen. (Teleport verschiebt dagegen den Hero selbst: dort ziehen sie mit ihm.)
      // Die Stapel in den Support Zones: in die Support Zones des anderen Helden (Slot, Instanzen, Seite).
      const verlagert = SM.fuehreVerlagerungAus(engine, supPlan);

      // Hat ein Held dadurch keine Erlaubnis für Abilities in Support Zones (kein Xal, kein Xalibur), kommen die angekommenen Abilities in die Ablage.
      await SM.raeumeNachTausch(engine, verlagert, CARD_NAME);

      // Wechselt eine Ability den Spieler, meldet ihr Skript an, was sie dem neuen Besitzer in diesem Zug gewährt (Friendship: Zusatzaktion).
      if (a.owner !== b.owner) {
        for (const inst of [...toFlipToA, ...toFlipToB, ...supInstsA, ...supInstsB]) {
          if (!engine.istWirksameAbility(inst)) continue;
          loadCardEffect(inst.name)?.nachSpielerwechsel?.(engine, inst);
        }
      }

      engine.log('compulsory_body_swap', {
        player: ps.username,
        a: { owner: a.owner, hero: aPs.heroes[a.heroIdx]?.name },
        b: { owner: b.owner, hero: bPs.heroes[b.heroIdx]?.name },
        userIncluded: wirkerImTausch(),
      });
      for (const o of [a, b]) if (heroAt(o)?.name) await engine.meldeHeldBetroffen(heroAt(o), { sourceOwner: pi, source: CARD_NAME });

      // Wait out the rest of the animation so the visual finishes
      // before the engine moves on.
      await engine._delay(ANIM_MS / 2);

      // ── Step 6: additional Action rider ──
      // If the user (the casting hero) is one of the two swapped
      // heroes, hand them an additional Action locked to that hero.
      // performImmediateAction:
      //  • Surfaces the engine's standard `heroAction` prompt with a
      //    "You may perform an additional Action with [Hero]!" banner
      //    and the eligible-cards / activatable-abilities lists scoped
      //    to the user hero only. Other heroes' actions are filtered
      //    out client-side (heroAction prompt + per-hero gates).
      //  • Returns early without prompting if the user hero has no
      //    eligible Spell/Attack/Creature in hand and no action-cost
      //    Ability ready — so the popup never fires when there's
      //    nothing to do, matching the user spec.
      //  • The cast itself fires through the engine's regular onPlay /
      //    afterSpellResolved path (Wisdom, Bartas, Reiza, etc. all
      //    compose correctly), and ability activations run their
      //    onActivate. The action does NOT count as the player's
      //    main turn-Action (no heroesActedThisTurn push from this
      //    path), which is what "additional Action afterwards" means.
      await zusatzaktionDesWirkers();

      engine.sync();
    },
  },
};
