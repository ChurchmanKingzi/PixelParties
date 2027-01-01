// ═══════════════════════════════════════════
//  CARD EFFECT: "Barker, the Monster Tamer"
//  Hero — At the start of your first turn,
//  you may choose a Lv 1 or lower Creature
//  from your hand or deck and place it into
//  one of this Hero's free Support Zones.
//  This is a "placement" (special summon).
// ═══════════════════════════════════════════

const { isSummonablePileCreature, hasCardType, kreaturZonenZahl } = require('./_hooks');
const { canShareInto, geteiltZuerst } = require('./_alice-shared');

module.exports = {
  activeIn: ['hero'],

  /** War „At the start of your first turn" an dieser Instanz noch nicht dran? Night, the Herald of Chess holt es dann nach. */
  erstzugOffen: (inst) => !inst?.counters?.barkerUsed,

  // CPU valuation hook. Once Barker's free turn-1 Lv ≤ 1 summon has
  // fired, his on-the-board contribution is done — the abilities he
  // hosts still count, but Barker himself drops to a low-priority
  // target. The `barkerUsed` counter is set on Barker's hero-zone
  // card instance the moment the summon fires (or fizzles).
  cpuMeta: {
    oneShotEffectSpent: (_engine, _pi, _hi, _hero, heroInst) =>
      !!heroInst?.counters?.barkerUsed,
  },

  // CPU prompt override. Barker's on-play card-gallery lists every Lv ≤ 1
  // Creature in hand + deck. Picks the best one via MCTS-style rollout
  // scoring rather than a fixed level-based heuristic — a Lv0 Creature
  // (Goff, etc.) whose downstream value (auto-upgrade, Burn doubling,
  // archetype synergy) actually wins more games scores higher than a
  // Lv1 vanilla.
  //
  // **Sync function, async return ONLY for the MCTS branch.** Declaring
  // the function as `async` would coerce every "I don't handle this
  // prompt" return into a `Promise<undefined>`, and the engine's
  // cpuResponse wrapper checks `override !== undefined` synchronously —
  // it would then pass the Promise through, the awaiting caller would
  // resolve it to `undefined`, and `promptConfirmEffect` would read
  // that as "declined". Net effect: Barker's initial confirm dialog
  // would be silently auto-declined and Barker would never fire.
  // Returning undefined synchronously for non-cardGallery prompts lets
  // the default brain auto-confirm them.
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    // Barker's onTurnStart "you may tame" gate is a cancellable confirm; the
    // default brain declines those, which silently skipped Barker. Confirm it
    // explicitly. KEINE !showCard-Bedingung mehr: promptConfirmEffect
    // defaultet showCard inzwischen IMMER auf den Kartennamen — die alte
    // Bedingung war dadurch nie erfüllt und Barker fizzelte still (zweite
    // Regression über der ersten). Der Dispatch läuft ohnehin nur für
    // Prompts mit Barkers Titel, ein Pauschal-Confirm ist hier korrekt.
    if (promptData.type === 'confirm') return { confirmed: true };
    if (promptData.type !== 'cardGallery') return undefined;
    const cards = promptData.cards || [];
    if (!cards.length) return undefined;

    const cardDB = engine._getCardDB();
    const cpuIdx = engine._cpuPlayerIdx;
    if (cpuIdx < 0) return undefined;

    // Game-Start-Pick-Lernkanal: gelerntes Ranking > Exploration im
    // Training > MCTS/Level-Heuristik-Default. options vorab
    // deck-first sortiert: bei Wert-Gleichstand gewinnt der
    // Deck-Eintrag (Kartenvorteil — dominant, wird nicht gelernt).
    {
      const { gameStartPickDecision } = require('./_deck-profile');
      // Teildeployment-Schutz: Läuft eine ältere _deck-profile.js ohne
      // den Kanal, still auf die bestehende Heuristik zurückfallen.
      if (typeof gameStartPickDecision === 'function') {
      const pi = typeof promptData.gameStartPi === 'number'
        ? promptData.gameStartPi : cpuIdx;
      const deckFirst = [...cards].sort((a, b) =>
        (a.source === 'deck' ? 0 : 1) - (b.source === 'deck' ? 0 : 1));
      const picked = gameStartPickDecision(engine, pi, 'Barker, the Monster Tamer',
        deckFirst, { count: 1 });
      if (picked) return { cardName: picked[0].name, source: picked[0].source };
      }
    }

    // Heuristic fallback (sync). Used when MCTS isn't available OR
    // we're already inside an outer rollout (no nested rollouts).
    const heuristicPick = () => {
      // Stufen-Regel: aktuelle Stufe der Kopie (Hand: erste Kopie dieses Namens, sonst Deck)
      const stufeVon = (c) => {
        const cd = cardDB[c.name];
        if (!cd) return 0;
        const hIdx = c.source === 'hand' ? (engine.gs.players[cpuIdx]?.hand || []).indexOf(c.name) : -1;
        return engine.aktuelleStufe(cd, cpuIdx, hIdx >= 0 ? { handIdx: hIdx } : { pileSide: 'deck' });
      };
      let bestLevel = -Infinity;
      for (const c of cards) {
        const lvl = stufeVon(c);
        if (lvl > bestLevel) bestLevel = lvl;
      }
      const top = cards.filter(c => stufeVon(c) === bestLevel);
      const pick = top[Math.floor(Math.random() * top.length)];
      return { cardName: pick.name, source: pick.source };
    };

    // Lazy-required so card-script load doesn't depend on _cpu init.
    let mctsPick;
    try { ({ mctsPickFromOptions: mctsPick } = require('./_cpu')); }
    catch { mctsPick = null; }
    if (typeof mctsPick !== 'function' || engine._inMctsSim) {
      return heuristicPick();
    }

    const ps = engine.gs.players[cpuIdx];
    let heroIdx = -1;
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      if (ps.heroes[hi]?.name === 'Barker, the Monster Tamer') { heroIdx = hi; break; }
    }
    if (heroIdx < 0) return heuristicPick();

    // ── MCTS branch — returns a Promise. ────────────────────────────
    // We're committed to a Promise return only past this point. The
    // engine wrapper sees a Promise (`!== undefined`), passes it
    // through, and the awaiting caller resolves to the picked option.
    return (async () => {
      const findFreeSlot = () => {
        const sup = ps.supportZones?.[heroIdx] || [];
        for (let s = 0; s < kreaturZonenZahl(sup); s++) if ((sup[s] || []).length === 0) return s;
        return -1;
      };
      const apply = async (eng, opt) => {
        const slot = findFreeSlot();
        if (slot < 0) return false;
        const psp = eng.gs.players[cpuIdx];
        const kosten = await eng.platzKosten(opt.name, cpuIdx, heroIdx, slot, cpuIdx, 'Barker, the Monster Tamer', { quelle: opt.source === 'hand' ? 'hand' : 'deck' });
        if (!kosten) return false;
        if (opt.source === 'hand') {
          const idx = psp.hand.indexOf(opt.name);
          if (idx >= 0) eng.takeFromPileSync(psp, 'hand', idx);   // Rollout: SIMULIERTE Engine
        } else {
          await eng.deckEntnahme(psp,  opt.name, { source: 'barker-the-monster-tamer' });   // v820: Stapel-Schicht
        }
        eng.zoneEinsetzen(psp, heroIdx, slot, opt.name, { ersetzen: true });
        const inst = eng._trackCard(opt.name, cpuIdx, 'support', heroIdx, slot);
        inst.counters.isPlacement = 1;
        eng.beschwoererSetzen(inst, { seite: cpuIdx, heroIdx, place: true });   // sein „place" ist seine Beschwörung (Entscheidung 150)
        eng.zaehleBeschwoerung(cpuIdx, opt.name);
        await eng.runHooks('onPlay', { ...kosten, ...(opt.source === 'hand' ? {} : eng.deckHookExtras()), _onlyCard: inst, playedCard: inst, cardName: opt.name, zone: 'support', heroIdx, zoneSlot: slot, _skipReactionCheck: true });
        await eng.runHooks('onCardEnterZone', { ...kosten, ...(opt.source === 'hand' ? {} : eng.deckHookExtras()), enteringCard: inst, toZone: 'support', toHeroIdx: heroIdx });
        return true;
      };
      try {
        // Horizon=6 (vs default 2): Barker's turn-1 placement is a
        // once-per-game decision, so we can afford a deeper rollout.
        // The extra turns give "latent-value" Creatures like Goff
        // (doubles Burn at end-of-turn — only matters if Burn is
        // applied AND survives to end-of-turn AND there's a real
        // payoff) several chances to fire instead of losing to
        // Harpyformer's immediate +1 free summon, which always lands
        // within the default window. 6 ≈ 3 of our turns + 3 opp turns.
        const best = await mctsPick(engine, cards, apply, { horizon: 6 });
        if (best) return { cardName: best.name, source: best.source };
      } catch { /* fall through */ }
      return heuristicPick();
    })();
  },

  hooks: {
    onTurnStart: async (ctx) => {
      if (!ctx.isMyTurn) return;
      // Only fire once — first turn ever
      if (ctx.card.counters.barkerUsed) return;
      ctx.card.counters.barkerUsed = 1;
      // „At the start of your FIRST turn": wer den Effekt spaeter gewinnt (Pseudonia, Initiation Ritual) oder Barker wiederbelebt, hat ihn verpasst.
      if (ctx._engine.gs._zugNr?.[ctx.cardOwner]?.vorher != null) return;

      const engine = ctx._engine;
      const gs = ctx.players;
      const pi = ctx.cardOwner;
      const ps = gs[pi];

      // Can't summon if summon-locked
      if (ps.summonLocked) return;
      const heroIdx = ctx.cardHeroIdx;

      // Load card database for creature data
      // v323: NICHT je Auslösung von der Platte lesen — 0,83 MB Datei,
      // mehrere MB Müll je Hook-Auslösung, dazu synchrone E/A im Event-Loop.
      const cardDB = require('./_card-db').getCardDB();

      // Find all Lv <=1 Creatures in hand and deck. Platzier-Regel
      // (Spielgestalter 22.12.2026, `engine.platzierbar`): die eigenen
      // Bedingungen, Beschränkungen und Pflichtkosten der Creature
      // gelten auch hier, geprüft gegen DIESEN Helden (`heroIdx`).
      const canPlaceOnHere = (name, quelle) =>
        engine.platzierbar(name, pi, { heroIdx, quelle });
      // Effective level — Whoolmoth-style hand-active reducers
      // collapse the printed level, so the Lv≤1 gate uses the live
      // number rather than the static DB row.
      const effLvl = (name, ort) => engine.kreaturStufeIn(pi, name, ort);
      let eligibleCards = [];
      // ★ 12.11. (Al: „Effekte, die Karten aus der Hand benutzen, auch aus der Extra-Hand“): Hand + Crestinas Vorrat.
      for (const name of engine.handUndVorratListe(pi)) {
        const c = cardDB[name];
        if (c && isSummonablePileCreature(c) && effLvl(name, 'hand') <= 1 && canPlaceOnHere(name, 'hand')) {
          if (!eligibleCards.some(e => e.name === name && e.source === 'hand')) {
            eligibleCards.push({ name, source: 'hand' });
          }
        }
      }
      for (const name of (ps.mainDeck || [])) {
        const c = cardDB[name];
        if (c && isSummonablePileCreature(c) && effLvl(name, 'deck') <= 1 && canPlaceOnHere(name, 'deck')) {
          if (!eligibleCards.some(e => e.name === name && e.source === 'deck')) {
            eligibleCards.push({ name, source: 'deck' });
          }
        }
      }

      // Fizzle if no eligible creatures
      if (eligibleCards.length === 0) return;

      // Find free support zones on this hero
      // ★ Al 18.12.2026 („Barker kann NICHT per Effekt Creatures in eine Support Zone beschwören, in der bereits eine Kopie derselben Creature existiert,
      // obwohl Alice the Transfer Student aktiv ist"): mit `cardName` zählt auch die Zone einer GLEICHNAMIGEN Creature (Alice-Teilung, `_alice-shared`),
      // und zwar VOR den freien (W63a). Ohne Namen nur die freien Zonen.
      const getFreeZones = (cardName = null) => {
        const zones = [];
        const supZones = ps.supportZones[heroIdx] || [];
        for (let s = 0; s < kreaturZonenZahl(supZones); s++) {   // samt Zusatzzonen (Flying Island)
          if ((supZones[s] || []).length === 0) {
            zones.push({ heroIdx, slotIdx: s, label: `Support ${s + 1}` });
          } else if (cardName && canShareInto(engine, pi, heroIdx, s, cardName)) {
            zones.push({ heroIdx, slotIdx: s, shared: true, label: `Support ${s + 1}` });
          }
        }
        return geteiltZuerst(zones);
      };

      // Fizzle if no free zones — und keine wählbare Creature eine geteilte Zone hat (Alice)
      if (getFreeZones().length === 0) {
        eligibleCards = eligibleCards.filter(e => getFreeZones(e.name).length > 0);
        if (eligibleCards.length === 0) return;
      }

      // Step 1: Confirm
      const confirmed = await ctx.promptConfirmEffect({
        title: 'Barker, the Monster Tamer',
        message: 'Summon a Lv 1 or lower Creature from your hand or deck?',
      });
      if (!confirmed) return;

      // ── FORTSCHRITTS-SICHERUNG DER PICKER-SCHLEIFE (v384) ──────────
      // Die Rückwärtsnavigation unten (`zone == null` → zurück zur
      // Galerie) ist eine reine MENSCHEN-Bequemlichkeit: Escape auf dem
      // Zonenwähler soll eine Stufe zurückführen. Für einen AUTOMATEN
      // ist sie strukturell falsch — der antwortet auf dieselbe Galerie
      // wieder dasselbe, bekommt wieder `null` und dreht endlos.
      //
      // Belegt am echten Engine-Repro (14.8.): ohne installiertes
      // CPU-Gehirn beantwortet der Engine-Default JEDEN cancellable
      // Prompt mit `null`, also auch `zonePick`. Im Messstand (alle
      // Pausen ausgehängt) waren das 569.718 Umdrehungen in 5 Sekunden;
      // im Lauf vom 14.8. standen 1.308.102 Spielstart-Griffe für EINE
      // Partie im Bericht, dazu 51 abgebrochene Hooks und 300 s CPU bei
      // 9 Halbzügen. Der Hook-Timeout stoppt so eine Schleife NICHT
      // (`Promise.race` lässt die Verliererseite weiterlaufen).
      //
      // Als Ruling: Barker soll nie „gar nichts" beschwören, solange es
      // mögliche Ziele gibt. Deshalb: kam die Antwort von einem
      // Automaten, wird die ERSTE FREIE ZONE genommen statt
      // zurückzuspringen. Die Bedingung ist exakt die, mit der die
      // Engine in `promptGeneric` selbst entscheidet, ob sie den
      // Client fragt oder selbst antwortet — damit gibt es keinen
      // dritten Fall, den diese Prüfung übersieht.
      const automatAntwortet = () =>
        engine.isCpuPlayer(pi) || engine._inMctsSim || engine._fastMode;
      // Letzte Verteidigungslinie für jeden künftigen Pfad, der weder
      // Mensch noch bekannter Automat ist: nach so vielen Rücksprüngen
      // wird ebenfalls platziert. Ein Mensch erreicht die Zahl im
      // Normalbetrieb nicht (jeder Rücksprung ist zwei Klicks).
      const MAX_RUECKSPRUENGE = 20;
      let rueckspruenge = 0;

      // Step 2 + 3: Pick creature → pick zone (with back navigation)
      while (true) {
        // Step 2: Pick a creature
        const selected = await ctx.promptCardGallery(eligibleCards, {
          gameStartPi: pi,
          title: 'Barker, the Monster Tamer',
          description: 'Select a Creature to place.',
          cancellable: true,
        });
        if (!selected) return; // Escape = abort entire effect

        // Step 3: Pick a zone
        const freeZones = getFreeZones(selected.cardName);
        if (freeZones.length === 0) return; // Safety check

        const zone = await ctx.promptZonePick(freeZones, {
          title: 'Barker, the Monster Tamer',
          description: `Place ${selected.cardName} into a Support Zone.`,
          cancellable: true,
        });
        // Escape = back to creature picker — aber nur für einen echten
        // Menschen (siehe Kommentar über der Schleife).
        let zielZone = zone;
        if (!zielZone) {
          rueckspruenge++;
          if (automatAntwortet() || rueckspruenge > MAX_RUECKSPRUENGE) {
            zielZone = freeZones[0];
          } else {
            continue;
          }
        }

        // Execute: remove from source, place into support zone
        const cardName = selected.cardName;
        // Platzier-Regel: Pflichtkosten der Creature VOR der Entnahme. Abbruch: ein Mensch wählt neu; ein Automat bekommt die Karte nicht noch einmal angeboten.
        const kosten = await engine.platzKosten(cardName, pi, heroIdx, zielZone.slotIdx, pi, 'Barker, the Monster Tamer', { quelle: selected.source === 'hand' ? 'hand' : 'deck' });
        if (!kosten) {
          rueckspruenge++;
          if (automatAntwortet() || rueckspruenge > MAX_RUECKSPRUENGE) eligibleCards = eligibleCards.filter(e => e.name !== cardName);
          if (eligibleCards.length === 0) return;
          continue;
        }
        if (selected.source === 'hand') {
          const handQuelle = engine._rxQuelleFuer(ps, cardName);   // Hand oder Crestinas Vorrat
          if (handQuelle) engine.rxNimm(ps, handQuelle);
        } else {
          await engine.deckEntnahme(ps,  cardName, { source: 'barker-the-monster-tamer', shuffle: true });   // v820: Stapel-Schicht
        }

        // Place into support zone — eine gleichnamige Creature (Alice) bekommt die Kopie dazugelegt statt überschrieben
        engine.zoneEintragen(pi, heroIdx, zielZone.slotIdx, cardName, pi);

        // Track card instance in engine with placement flag
        const inst = engine._trackCard(cardName, pi, 'support', heroIdx, zielZone.slotIdx);
        inst.counters.isPlacement = 1;
        engine.beschwoererSetzen(inst, { seite: pi, heroIdx, place: true });   // sein „place" ist seine Beschwörung (Entscheidung 150)

        // Counts as a creature summon for this turn — gates like
        // Harpyformer's "no creatures summoned yet" inherent-action
        // and Aggressive Town Guard's first-summon rule must see
        // Barker's placement, even though it happened before the
        // Action Phase.
        engine.zaehleBeschwoerung(pi, cardName);
        if (await engine.eigenLandungNegiert(inst, pi, { fromHand: selected.source === 'hand' })) { engine.sync(); break; }   // Off Duty & Co. (Spielgestalter 22.12.2026: auch Effekt-Beschwörungen)

        engine.log('placement', { card: cardName, by: 'Barker, the Monster Tamer', from: selected.source, heroIdx, zoneSlot: zielZone.slotIdx });

        engine._broadcastEvent('summon_effect', { owner: pi, heroIdx, zoneSlot: zielZone.slotIdx, cardName });

        await engine.runHooks('onPlay', { ...kosten, ...(selected.source === 'hand' ? {} : engine.deckHookExtras()), _onlyCard: inst, playedCard: inst, cardName, zone: 'support', heroIdx, zoneSlot: zielZone.slotIdx });
        await engine.runHooks('onCardEnterZone', { ...kosten, ...(selected.source === 'hand' ? {} : engine.deckHookExtras()), enteringCard: inst, toZone: 'support', toHeroIdx: heroIdx });

        engine.sync();
        break;
      }
    },
  },
};
