// ═══════════════════════════════════════════
//  CARD EFFECT: "Jump in the River"
//  Attack (Fighting Lv2, Reaction)
//
//  Cannot be played proactively (spellPlayCondition
//  always returns false). Activates ONLY via its
//  onTurnStart hook — fires at the START of the
//  OPPONENT's turn.
//
//  NOTE: Does NOT use isReaction — that flag hooks
//  into the chain-reaction system which is wrong
//  for this card. Instead it uses hooks + activeIn.
//
//  Prompt cascade:
//  1. Check eligible heroes FIRST (skip if none)
//  2. "Evade danger this turn?" — Yes/No
//  3. If Yes → select an eligible Hero
//  4. Hero receives "Submerged" buff
//  5. Card consumed from hand → discard
//  6. If another copy in hand AND another
//     eligible Hero → go back to step 1
//
//  Submerged buff:
//  - „Unaffected by all cards and effects while
//    you control other targets that can be
//    affected by them." Seit v1385 EINE Regel in
//    `engine.isSubmergedProtected`. Zielen ist
//    erlaubt, nur die Wirkung prallt ab (Schaden,
//    Status). „Andere Ziele" = eigene Helden UND
//    Creatures (Als Ruling 24.9.).
//  - Expires at start of owner's next turn.
//
//  Per-Hero cooldown:
//  A Hero cannot use this on 2 consecutive
//  opponent turns. Tracked via hero._jumpLastUsedTurn.
//  ★ W69a (Al, 23.10.2026: „… soll 'echte' eigene Züge zählen!"): gezählt
//  werden die TATSAECHLICH gespielten Zuege des Zugspielers (Gegner des
//  Helden) — ein uebersprungener Gegnerzug dazwischen hebt die Sperre
//  nicht auf (`engine.istFolgezug`).
//
//  Animation: water splash on the submerged Hero.
// ═══════════════════════════════════════════

// ─── HELPERS ─────────────────────────────

/**
 * Check if a hero can use Jump in the River.
 * Requires: alive, not incapacitated, Fighting Lv2
 * (Performance on Fighting counts), and not on
 * per-hero cooldown.
 */
// Als Vorgabe 29.9. (Runde 3): `ps` = Spalte des Helden, `reaktor` = wer
// die Karte aus der Hand spielt (dauerhaft uebernommener Held).
function heroCanUseJump(gs, ps, heroIdx, engine, reaktor = null) {
  const hero = ps.heroes[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  if (hero.statuses?.frozen || hero.statuses?.stunned) return false;   // W13 (Al, A2): `negated` sperrt die Reaktion nicht mehr

  // Per-hero cooldown: can't use if used on the previous opponent turn.
  // Opponent turns are 2 game-turns apart (A→B→A→B…).
  // W69a: nur ECHTE Gegnerzuege zaehlen — ein uebersprungener Gegnerzug dazwischen hebt die Sperre nicht auf.
  if (hero._jumpLastUsedTurn != null) {
    const eng = engine || gs._engineRef;
    if (eng && eng.istFolgezug(eng.opponentOf(reaktor != null ? reaktor : gs.players.indexOf(ps)), hero._jumpLastUsedTurn)) return false;
  }

  // ★ v1378 (Befund an Martyry, gleiches Muster): allgemeine Engine-
  // Pruefung fuer Handreaktionen statt hartkodierter „Fighting ≥ 2"-
  // Zaehlung — Stufensenkungen, Overrides, Sperren gelten so auch hier.
  if (engine?._canHeroActivateSurprise) {
    const pi = gs.players.indexOf(ps);
    return engine._canHeroActivateSurprise(pi, heroIdx, 'Jump in the River',
      reaktor != null && reaktor !== pi ? { spellInHand: true, reaktor } : { spellInHand: true });
  }
  // Rueckfall ohne Engine-Bezug (sollte nicht vorkommen): alte Zaehlung.
  const abZones = ps.abilityZones[heroIdx] || [];
  let fightingCount = 0;
  for (const slot of abZones) {
    if (!slot || slot.length === 0) continue;
    const baseAbility = slot[0];
    for (const abName of slot) {
      if (abName === 'Fighting') fightingCount++;
      else if (abName === 'Performance' && baseAbility === 'Fighting') fightingCount++;
    }
  }
  return fightingCount >= 2;
}

/**
 * Run the full prompt cascade for Jump in the River.
 * Handles multiple copies across multiple eligible heroes.
 */
async function doJumpCascade(engine, pi) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const usedThisCascade = new Set(); // Heroes already submerged this cascade

  while (true) {
    // ── Check: eligible heroes exist? ──
    // Als Vorgabe 29.9. (Runde 3) / W20c (Al 20.10.: alle Reactions): alle Helden, die ich kontrolliere — eigene und uebernommene
    // (dauerhaft oder temporaer) — als { seite, hi }.
    const eligible = [];
    for (const { physOwner: seite, heroIdx: hi } of engine.heroesControlledBy(pi)) {
      if (usedThisCascade.has(`${seite}:${hi}`)) continue;
      if (heroCanUseJump(gs, gs.players[seite], hi, engine, pi)) eligible.push({ seite, hi });
    }
    if (eligible.length === 0) break;

    // ── Check: a Jump copy exists in hand? ──
    if (!engine._rxQuelleFuer(ps, 'Jump in the River')) break;   // Hand oder Crestinas Vorrat

    // ── Prompt: "Evade danger this turn?" ──
    const wantsJump = await engine.promptGeneric(pi, {
      type: 'confirm',   // kein „may": Handkarte spielen entscheidet nur ihr Besitzer (nicht Gerrymander)
      title: 'Jump in the River',
      message: 'Evade danger this turn?',
      confirmLabel: '🌊 Yes!',
      cancelLabel: 'No',
      cancellable: true,
    });

    if (!wantsJump) break; // Player declined — stop entire cascade

    // ── Select Hero ──
    let selectedHeroIdx, seite;
    if (eligible.length === 1) {
      ({ hi: selectedHeroIdx, seite } = eligible[0]); // Auto-select only option
    } else {
      const heroTargets = eligible.map(({ seite: s, hi }) => ({
        id: `hero-${s}-${hi}`,
        type: 'hero',
        owner: s,
        heroIdx: hi,
        cardName: gs.players[s].heroes[hi].name,
      }));

      const picked = await engine.promptEffectTarget(pi, heroTargets, {
        maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
        title: 'Jump in the River',
        description: 'Select a Hero to submerge.',
        confirmLabel: '🌊 Dive!',
        confirmClass: 'btn-info',
        cancellable: true,
        exclusiveTypes: true,
        maxPerType: { hero: 1 },
        greenSelect: true,
      });

      if (!picked || picked.length === 0) break; // Cancelled — stop cascade
      const target = heroTargets.find(t => t.id === picked[0]);
      if (!target) break;
      selectedHeroIdx = target.heroIdx;
      seite = target.owner;
    }

    const hero = gs.players[seite]?.heroes?.[selectedHeroIdx];
    if (!hero?.name) break;

    // ── Remove one copy from hand (committed) ──
    const q = engine._rxQuelleFuer(ps, 'Jump in the River');
    if (!q) break;
    const removeIdx = q.idx;
    // Hand→Discard-Flug, VOR dem Splice, damit `fromHandIdx` noch stimmt (die Karte geht auch negiert in die Ablage).
    const _besitzer = q.ausVorrat ? pi : engine._handCardPileOwner(pi, 'Jump in the River', removeIdx);   // W63c: Ablage des permanenten Besitzers
    engine._broadcastEvent('play_pile_transfer', {
      owner: pi, cardName: 'Jump in the River',
      from: q.ausVorrat ? 'creation' : 'hand', to: 'discard',
      fromHandIdx: removeIdx, asPlay: true,   // gezählt wird über `afterSpellResolved` (`_rxAufgeloest` unten)
      ...(_besitzer !== pi ? { fromOwner: pi, toOwner: _besitzer } : {}),
    });
    engine.rxNimm(ps, q);
    // ★ v1262 (Als Befund 21.9.: „als der Gegner Jump in the River
    // spielte, wurde die Karte nicht links neben dem Feld gezeigt").
    // Die Karte laeuft ueber ihren Hand-Hook, nicht ueber die
    // Spielpipeline — den Gegner-Reveal (`card_reveal`, links neben
    // dem Feld) setzt aber nur die Pipeline. Hier von Hand nachgeholt:
    // vormerken und sofort feuern, wie jede gespielte Karte.
    engine.gs._pendingCardReveal = { cardName: 'Jump in the River', ownerIdx: pi };
    engine._firePendingCardReveal();
    // ★★ v1222: Abgleich SOFORT nach dem Hand-Abgang. Der Client verdeckt den
    // Startplatz der abfliegenden Karte nur, solange die Hand noch so
    // gross ist wie beim Abflug — bleibt der `sync` aus, taucht sie
    // nach dem Flug wieder auf (Als Befund 18.9. zu „Dive Down").
    engine.sync();

    // Untrack the consumed card instance
    const inst = q.ausVorrat ? null : engine.entnommeneHandinstanz(pi, 'Jump in the River');
    if (inst) engine._untrackCard(inst.id);

    // Reveal card to opponent + spectators
    const oppIdx = engine.opponentOf(pi);
    const oppSid = gs.players[oppIdx]?.socketId;
    if (oppSid) engine.io.to(oppSid).emit('card_reveal', { cardName: 'Jump in the River' });
    if (engine.room.spectators) {
      for (const spec of engine.room.spectators) {
        if (spec.socketId) engine.io.to(spec.socketId).emit('card_reveal', { cardName: 'Jump in the River' });
      }
    }
    await engine._delay(100);
    await engine._reaktionAttackZaehlen(pi, 'Jump in the River', 'Attack', selectedHeroIdx, seite);   // Spielgestalter 22.12.2026: eine Reaction-Attack zählt (Rioting Village), auch wenn sie negiert wird

    // ── Execute with reaction window (opponents can chain) ──
    const heroIdxCapture = selectedHeroIdx; // Capture for closure
    const chainResult = await engine.executeCardWithChain({
      cardName: 'Jump in the River',
      owner: pi,
      cardType: 'Attack',
      goldCost: 0,
      beschwoerer: { seite, heroIdx: heroIdxCapture },   // fällt der Anwender in der Kette aus, fizzelt sie (Entscheidung 192)
      resolve: async () => {
        engine._rxRahmenAuf('Jump in the River', pi, { casterIdx: heroIdxCapture, seiten: [seite] });
        // Play water splash animation
        engine._broadcastEvent('play_zone_animation', {
          type: 'water_splash', owner: seite, heroIdx: heroIdxCapture, zoneSlot: -1,
        });
        await engine._delay(800);

        // Apply Submerged buff — expires at start of owner's next turn (before its Burn/Poison ticks)
        await engine.actionAddBuff(hero, seite, heroIdxCapture, 'submerged', {
          sourceOwner: pi,   // v1067: Quelle ist Pflicht (siehe _affected-shared)
          source: 'Jump in the River',
          expiresAtTurn: gs.turn + 1,
          expiresForPlayer: pi,
          expiresBeforeStatusDamage: true,   // „until the end of this turn“: Burn/Gift zu Beginn des nächsten eigenen Zuges treffen wieder
        });
        return { success: true };
      },
    });

    // Ablage, auch negiert — außer der Negierer nimmt oder löscht sie (Reverse Trap, Lunar Eclipse)
    if (!(await engine.hookReaktionGeraubt(pi, 'Jump in the River', chainResult, q))) engine.legeInStapel(engine._rxAblagePs(ps, 'Jump in the River', q), 'discard', 'Jump in the River');   // W63c

    if (chainResult.negated || chainResult.fizzled) {
      engine.log('jump_negated', { player: ps.username, hero: hero.name });
    } else {
      // Only record cooldown + mark used if NOT negated
      hero._jumpLastUsedTurn = gs.turn;
      usedThisCascade.add(`${seite}:${selectedHeroIdx}`);
      engine.log('jump_in_river', { player: ps.username, hero: hero.name });
      // Abschluss wie jede andere Reaction-Attack: „after performing an Attack“ (Gobbo zahlt HP) und Reaktions-Zähler
      await engine._rxAufgeloest(ps, 'Jump in the River', selectedHeroIdx, { heroOwner: seite });
    }
    engine.sync();

    // Loop continues → checks for more copies + eligible heroes
  }
}

// ─── MODULE EXPORTS ──────────────────────

module.exports = {
  // W20c (Al 20.10.): uebernommene Helden (dauerhaft oder temporaer) wirken fuer ALLE Reaktionen — kein Karten-Schalter mehr noetig.
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'water_splash' }, impactMs: 260,
  },

  // CPU: confirm this card's "evade danger?" prompt — the default brain
  // declines cancellable confirms outside a card-cast, which would make the
  // reaction-evade a no-op for the CPU. Avoiding damage is beneficial.
  // (Title must equal the card name for this lookup.)
  cpuResponse(engine, kind, promptData) {
    // KEINE !showCard-Bedingung: promptConfirmEffect defaultet showCard
    // inzwischen IMMER auf den Kartennamen — die alte Bedingung war nie
    // erfüllt und der Confirm wurde still declined (Barker-Bugklasse).
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },
  // Blinded (Spielgestalter-Entscheidung 16.11.2026): Jump in the River waehlt kein Ziel (der Nutzer ist der tauchende Held, keine Zielwahl) → ignoriert Blinded; deshalb KEIN `requiresTarget`.
  // Fire hooks ONLY from hand zone
  activeIn: ['hand'],
  reactFromCreation: true,   // 11.11.: Hook-Reaktion aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)

  // NOTE: deliberately NO isReaction flag!
  // isReaction hooks into the chain-reaction system and would cause
  // this card to be prompted after every game event. This card uses
  // its own onTurnStart hook instead.

  // hooks is sufficient for the loader validation check.

  /**
   * Prevent normal play — this card can only be activated
   * via its onTurnStart reaction trigger, never played from hand.
   */
  spellPlayCondition() {
    return false;
  },

  hooks: {
    /**
     * At the start of each turn, check if it's the opponent's turn.
     * If so, run the Jump in the River prompt cascade.
     * Deduplication ensures only ONE card instance triggers per turn.
     */
    onTurnStart: async (ctx) => {
      // Only trigger on the OPPONENT's turn
      if (ctx.isMyTurn) return;

      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;

      // Deduplication: only the first Jump instance fires per turn
      const feld = `_jumpPromptDone${gs.skillTest ? `${require('./_opp').zugFeld(gs)}:${pi}` : ''}`;   // Skill Test: je Zug und je Spieler, der die Karte hält
      if (gs[feld] === gs.turn) return;
      gs[feld] = gs.turn;

      // Pre-check: any eligible heroes at all?
      // Als Vorgabe 29.9. (Runde 3) / W20c: auch uebernommene Helden (dauerhaft oder temporaer).
      let anyEligible = false;
      for (const { physOwner: seite, heroIdx: hi } of engine.heroesControlledBy(pi)) {
        if (heroCanUseJump(gs, gs.players[seite], hi, engine, pi)) { anyEligible = true; break; }
      }
      if (!anyEligible) return; // No eligible heroes — skip silently

      await doJumpCascade(engine, pi);
    },
  },
};
