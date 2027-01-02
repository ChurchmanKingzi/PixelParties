// ═══════════════════════════════════════════
//  CARD EFFECT: "Love Shot"
//  Spell (Magic Arts Lv1, Normal)
//
//  Draw a card. Then, choose a Hero the opponent
//  controls and perform a Spell or Attack from
//  your hand with it, if possible, as if you
//  control it. For that Spell or Attack only,
//  the Hero is treated as controlled by you. The
//  controlled Hero cannot take any damage while
//  it is controlled by this effect.
//
//  ★ Spielgestalter-Entscheidung 17.11.2026: „… perform an Attack or a Normal, Area, or Attachment Spell from your hand …" — Reactions und Surprises
//  (Untertyp Reaction/Surprise, Spell wie Attack) sind keine legitimen Ziele und in der Kartenwahl ausgegraut (`_perform-shared.js`).
//
//  ★★ NEUER TEXT (Al 15.9.) — cards.json ist mitgeaendert:
//
//  „This Spell can be used by Heroes with the «Charme» Ability
//   REGARDLESS OF ITS LEVEL. Draw a card FROM YOUR OPPONENT'S DECK.
//   Then, choose a Hero your opponent controls and perform an Attack or
//   Spell from your hand with it, if possible. That Attack or Spell
//   counts as an ADDITIONAL ACTION. For that Attack or Spell only, the
//   Hero is treated as controlled by you."
//
//  DREI AENDERUNGEN, alle folgenreich:
//
//  ① NEU: Charme traegt die Karte, unabhaengig von ihrer Stufe
//     (`canBypassLevelReqForCard`). Die SCHULE bleibt unberuehrt.
//
//  ② Gezogen wird aus dem GEGNERDECK statt aus dem eigenen — ueber
//     `takeTopFromOpponentDeck`, damit „Lilly" feuert (Al ausdruecklich).
//
//  ③ ★ DIE SCHADENS-IMMUNITAET IST GESTRICHEN. Der alte Satz „The
//     controlled Hero cannot take any damage while it is controlled by
//     this effect" steht nicht mehr da. Die Immunitaet kam nie aus
//     dieser Karte, sondern als Beifang des geliehenen
//     `charmed`-Status (Charme Lv3 macht immun). Seit v1106 fragt der
//     Schadensweg den Marker `_loveShot` mit ab: geliehene Kontrolle
//     schuetzt NICHT, echter Charme Lv3 weiterhin schon.
//
//     Praktisch heisst das: waehrend der geliehenen Aktion kann der
//     Held Rueckstoss, Gegenschlaege und Reaktionen abbekommen.
//     ★ Spielgestalter-Entscheidung 17.11.2026: dasselbe gilt fuer
//     negative STATUS — der geliehene Held ist nicht status-immun
//     (Frost Rune friert ihn ein, Toxic Trap vergiftet ihn; sonst
//     wirkte `_charmBlocksFrom` am Statustor weiter). Nur der echte
//     Charme Lv3 (Marke ohne `_loveShot`) bleibt immun.
//
//  Implementation
//  ──────────────
//  Reuses the existing charmedBy mechanic (the
//  same one Charme Lv3 uses), but only for the
//  duration of the inner Spell/Attack:
//   • charmedBy = pi → engine target builds
//     auto-include the Hero in "own" lists and
//     exclude it from "enemy" lists. Healing
//     Melody's charmedBy-aware fan-out and Flame
//     Avalanche's enemy-only scope fall out for
//     free.
//   • statuses.charmed → triggers the engine's
//     absolute damage gate (_actionDealDamageImpl
//     ~line 5066) — implements the "cannot take
//     damage" clause without any new plumbing.
//   • inst.heroOwner = oppPi on the inner cast's
//     instance — mirrors doPlaySpell's charmed-
//     Owner branch so ctx.attachedHero resolves
//     to the opp-side Hero.
//
//  Inner cast resolves via a custom mini-loop
//  modelled on performImmediateAction's Spell/
//  Attack branch (the hero-locked variant), with
//  the wisdomCost lookup keyed to the opp side
//  (the Hero's ability zones determine Wisdom)
//  while the discard prompt lands on the caster.
//  The inner cast does NOT consume the caster's
//  Action nor the Hero's per-turn slot — it is
//  truly additional.
//
//  Cleanup
//  ───────
//  charmedBy + statuses.charmed are restored to
//  their prior state in the `finally`. The end-
//  of-turn charm-sweep is a safety net only —
//  the inner cast is single-frame so we never
//  leak past this Spell's resolution.
// ═══════════════════════════════════════════

const CARD_NAME = 'Love Shot';

const { zieheAusGegnerDeck } = require('./_opponent-deck-shared');
const { ausgegrauteRestkarten } = require('./_target-dim-shared');
const { performbarerUntertyp } = require('./_perform-shared');

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    projectile: { projectileClass: 'projectile-love-heart', trailClass: 'projectile-love-trail', duration: 520 },
    stagger: 110, flightMs: 330,
    impact: { type: 'love_burst' }, impactMs: 260,
  },

  // ★ Welle 11 (Q66, Al): trifft den Gegner nur mit Nicht-Schadens-Effekten (Deck-Zug, Heldenübernahme) — gegen den durch die Erste-Runden-Immunität
  // geschützten Spieler unspielbar (`engine.ersterZugGeschuetzt`, Sperr-Stutzen `_cardBlockedBySearchLock`).
  blockedByFirstTurnProtection: true,
  // Blinded (Spielgestalter-Entscheidung 16.11.2026): Zielwahl-Karte, aber die Wahl eines GEGNERISCHEN Ziels ist Pflicht („choose a Hero your opponent controls and perform an Attack or Spell … with it") — ein geblendeter Held darf nur eigene Ziele waehlen,
  // also ist sie unter Blinded nicht spielbar (Vertrag `blindedEigeneZiele`, `engine.blindedAttackSpellGesperrt`).
  requiresTarget: true,
  blindedEigeneZiele: false,

  /**
   * ★ „This Spell can be used by Heroes with the «Charme» Ability
   * REGARDLESS OF ITS LEVEL." (v1106, neu)
   *
   * ★ DER RICHTIGE VERTRAG IST `canBypassLevelReq` (karten-seitig).
   * Meine erste Fassung nahm `canBypassLevelReqForCard` — den gibt es
   * auch, aber der wird am HELDEN gelesen (Cute Princess Mary). Auf
   * einem Spell liegend wurde er NIE gefragt, und die Klausel tat
   * schweigend nichts. Al hat es im ersten Test gemerkt.
   *
   * Der Motor fragt `canBypassLevelReq` bei der Spielbarkeitspruefung. Charme in JEDER Stufe genuegt — auch Lv1
   * traegt den Lv1-Magic-Arts-Zauber, und wuerde die Karte spaeter
   * hoeher eingestuft, traegt Charme sie weiterhin.
   *
   * ★ Die SCHULE bleibt unberuehrt: Charme ersetzt nur die STUFE. Wer
   * gar keine Magic Arts hat, kommt weiter ueber Wisdom/Divinity —
   * dieselbe Trennung wie bei „Last Resort" (v1104).
   */
  canBypassLevelReq(gs, pi, heroIdx, cardData, engine) {
    if (cardData?.name !== CARD_NAME) return false;
    // W4a (Al, Welle 4): unter Ability-Negation (harte Form / Stowaway) hat der Held keinen Zugriff auf Charme.
    // Forbidden Curse of Aging negiert genau Charme (`abilityStufeNegiert`).
    const eng = engine || gs._engineRef;
    // `heroSchoolLevel`: eigene Abilities samt Support Zones (Xal) UND die geliehenen von Lizbeth („as if they were attached to it").
    if (eng) return eng.heroSchoolLevel('Charme', pi, heroIdx) > 0;
    return (gs.players[pi]?.abilityZones?.[heroIdx] || []).some(slot => Array.isArray(slot) && slot[0] === 'Charme');
  },
  // ^ Blinded gating — Blinded Heroes can't play targeting cards.
  activeIn: ['hand'],

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      const ps = gs.players[pi];
      const ops = gs.players[oi];
      if (!ps || !ops) return;

      // ── ① „Draw a card FROM YOUR OPPONENT'S DECK" ────
      //
      // ★ v1106 (Al 15.9.): frueher zog die Karte aus dem EIGENEN Deck.
      // Al ausdruecklich: „Draw from opponent's deck existiert schon in
      // Infiltration; achte darauf, dass es z.B. Lillys Effekt
      // triggert."
      //
      // Deshalb ueber `takeTopFromOpponentDeck` — denselben Weg, den
      // Infiltration Lv1 seit v1106 geht. Er traegt den Flug aus dem
      // GEGNER-Deck, die Herkunftsmarke, das einseitige Aufdecken und
      // vor allem `onCardTakenFromOpponent`, den Hook von „Lilly, the
      // Charming Infiltrator". Eine handgeschriebene Kopie haette
      // genau diesen Hook vergessen koennen, ohne dass es auffaellt.
      // ★ `asDraw: true` — der Kartentext sagt ausdruecklich „DRAW a
      // card from your opponent's deck". Damit feuert auch `onDraw`,
      // und „Cute Meanie Melissa" auf der Gegenseite antwortet
      // (Al 15.9.). „Infiltration" sagt dagegen „ADD" und laesst es.
      // W78 (Al, Antwort 11): das Ziehen läuft durch dieselben Ziehfenster wie jedes Ziehen (Hand-/Zieh-Sperre, Cybug Centipede, Handlimit-Wächter) — wie Cell Escape.
      // Die Karte bleibt spielbar (der Zug mit dem Gegnerhelden ist ihr eigentlicher Nutzen); unter einer Zieh-Sperre entfällt nur der Zug.
      // Boris beim Gegner verhindert ebenfalls nur den Zug (Spielgestalter 22.12.2026, in `zieheAusGegnerDeck`).
      await zieheAusGegnerDeck(engine, pi, 1, { source: CARD_NAME });

      // ── Build opp-Hero target list ───────────────────
      // Per the card's intent, only Heroes that can actually
      // perform an Action are valid (no point picking a Frozen
      // Hero just to fizzle the cast). Per-card eligibility
      // (school/level/Wisdom/etc.) is checked later via
      // getHeroPlayableCards once a Hero is locked in.
      const heroTargets = [];
      // CARD_API „Ziel-Picker graut alles Nicht-Wählbare aus": Gegnerhelden, die nicht handeln können (Frost, Betäubung, Netz, Fessel, Negation,
      // Fähigkeitssperre, Aktionsdeckel, Aktionssperre), bleiben SICHTBAR, aber ausgegraut (`ineligible`) — wählbar ist weiterhin nur, wer vorher schon wählbar war.
      const gedimmteHelden = [];
      // W16g (S02-15): „a Hero your opponent CONTROLS“ — Kontrolle statt Spalte (`heroesControlledBy`): ein Gegnerheld, den ich selbst
      // kontrolliere (Paraseed, Styx, Charme), ist kein Ziel mehr.
      // W17d (S02-15, Teil 2): ein vom Gegner kontrollierter Held MEINER Spalte (`physOwner === pi`) ist wählbar. „Held, den der Gegner
      // kontrolliert“ = Kontrolleur, nicht Brettseite. Id/`owner` tragen die SPALTE (`physOwner`), der Nachguss läuft dann als
      // eigener Guss (`playableMap.own`, `heroOwner` = Spalte; Hand, Wisdom-Abwurf und Aktion gehören ohnehin mir).
      for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(oi)) {
        if (!h?.name || h.hp <= 0) continue;
        const eintrag = {
          id: `hero-${physOwner}-${hi}`, type: 'hero',
          owner: physOwner, heroIdx: hi, cardName: h.name,
        };
        // W8: `heroActionCapReached` ruht bei Frost/Betäubung/Negation
        const nichtWaehlbar = !!(h.statuses?.frozen || h.statuses?.stunned || h.statuses?.webbed
            || h.statuses?.bound || engine.heroAbilityLevelsBlanked(physOwner, hi))   // ist nur sein EFFEKT negiert, kann er handeln
          || engine.isHeroSkillLocked(physOwner, hi)
          || engine.heroActionCapReached(physOwner, hi)
          || h._actionLockedTurn === gs.turn;
        if (nichtWaehlbar) gedimmteHelden.push({ ...eintrag, ineligible: true });
        else heroTargets.push(eintrag);
      }

      if (heroTargets.length === 0) {
        engine.log('love_shot_no_target', { player: ps.username });
        return;
      }

      // Non-cancellable: the draw has already committed, and per
      // the card's intent the player must lock in a Hero once it
      // resolves to that step. The follow-up "pick a Spell/Attack"
      // handPick remains cancellable so the player can still bail
      // before committing a card from hand.
      // Alles Übrige (nicht handlungsfähige Gegnerhelden, eigene Helden, Karten der Support Zones) ausgegraut mitgeben — nichts wird verschwiegen.
      const alleHelden = [...heroTargets, ...gedimmteHelden];
      const picked = await engine.promptEffectTarget(pi, [...alleHelden, ...ausgegrauteRestkarten(engine, alleHelden)], {
        title: CARD_NAME,
        description: "Choose an opponent's Hero. You will perform a Spell or Attack from your hand with it.",
        confirmLabel: '💘 Choose!',
        confirmClass: 'btn-info',
        cancellable: false,   // pflichtwahl: die Karte aus dem Deck des Gegners ist schon gezogen
        exclusiveTypes: true,
        maxPerType: { hero: 1 },
        maxTotal: 1,
        minRequired: 1,
        damageType: 'status',
        // ^ Non-damage targeting — keeps the Wall-of-Deri filter on
        // the protective side and the Truth-Seeing-Eye picker gates
        // routing correctly.
        greenSelect: true,
      });
      if (!picked || picked.length === 0) return;

      const sel = heroTargets.find(t => t.id === picked[0]);
      if (!sel) return;
      const heroSeite = sel.owner;   // W17d: Spalte des Helden (Gegnerspalte oder, bei vom Gegner kontrolliertem eigenem Helden, meine)
      const targetHero = gs.players[heroSeite]?.heroes?.[sel.heroIdx];
      if (!targetHero?.name || targetHero.hp <= 0) return;

      // ── Heart projectile (fires ALWAYS, even against protected
      //    targets) ────────────────────────────────────
      // API rule: immunities block EFFECTS, never animations. The
      // big light-pink heart flies + lands regardless of whether
      // Anti Magic Enchantment or Resistance is about to fizzle
      // the effect — the player should still see the throw land so
      // the protection itself reads as a visible "block", not as a
      // missing animation. `play_projectile_animation` is the
      // engine's existing src→tgt projectile chokepoint; CSS lives
      // in `style.css` (`.projectile-love-heart` +
      // `.projectile-love-trail`).
      const PROJECTILE_MS = 1100;
      engine._broadcastEvent('play_projectile_animation', {
        sourceOwner: ctx.cardHeroOwner ?? pi,
        sourceHeroIdx: ctx.cardHeroIdx,
        targetOwner: heroSeite,
        targetHeroIdx: sel.heroIdx,
        targetZoneSlot: -1,
        projectileClass: 'projectile-love-heart',
        trailClass: 'projectile-love-trail',
        duration: PROJECTILE_MS,
      });
      await engine._delay(PROJECTILE_MS);

      // Landing burst on the target — a flutter of small pink
      // hearts. Plays unconditionally (see the rule above).
      engine._broadcastEvent('play_zone_animation', {
        type: 'love_burst', owner: heroSeite, heroIdx: sel.heroIdx, zoneSlot: -1,
      });
      engine.sync();
      await engine._delay(250);

      // ── Spell-protection gates on the chosen Hero ────
      // Love Shot is a non-damage Magic Arts Lv1 Spell touching a
      // Hero, so the standard Spell-protection chokepoints apply:
      //   • Anti Magic Enchantment (`magic_immune` buff): the
      //     engine's `_isHeroSpellProtected` fizzles the effect
      //     when the target's buff level ≥ Love Shot's printed
      //     level. Same gate every non-damage hero-touching Spell
      //     consults (status applies, heals, etc.).
      //   • Resistance: listens on the `beforeHeroEffect` hook and
      //     cancels the first non-damage effect each turn. Mirror
      //     of Charme Lv3's gate — without this, the charm and the
      //     inner cast would land directly and bypass Resistance.
      //
      // Both fire AFTER the visuals have landed: immunity blocks
      // the effect, not the animation. The outer Anti-Magic-Shield
      // REACTION (Spell-level negation during the chain) is
      // handled by the standard `executeCardWithChain` window that
      // wraps every Spell cast and runs BEFORE this `onPlay`, so
      // we don't re-check it here.
      // (Dasselbe Tor wie jede Kontrolle: Anti Magic, Energy Aura, Resistance, Effekt-Immunität …)
      if (await engine.heroNonDamageEffectBlocked(heroSeite, sel.heroIdx, 'love_shot', { source: ctx.card, sourceOwner: pi })) {
        engine.log('love_shot_blocked', { player: ps.username, target: targetHero.name });
        engine.sync();
        return;
      }

      await engine._meldeGegnerWirkung(targetHero, pi, CARD_NAME);   // die Übernahme meldet kein `onTakeControl`: The Stormblade, Charm of Balance, Stellan (Entscheidung 231)

      // ── Install temporary charm ──────────────────────
      // Preserve any pre-existing charm state (e.g. the Hero is
      // already charmed-by-us via Charme Lv3) so the `finally`
      // restores it instead of stripping it. delete-via-undefined
      // is significant: a real `{...}` value must come back.
      const prev = {
        charmedBy: targetHero.charmedBy,
        charmedFromOwner: targetHero.charmedFromOwner,
        charmedHeroIdx: targetHero.charmedHeroIdx,
        statusCharmed: targetHero.statuses?.charmed,
        kontrollRechte: targetHero._kontrollRechte,
      };
      targetHero.charmedBy = pi;
      targetHero.charmedFromOwner = heroSeite;
      targetHero.charmedHeroIdx = sel.heroIdx;
      if (!targetHero.statuses) targetHero.statuses = {};
      targetHero.statuses.charmed = { controller: pi, appliedTurn: gs.turn, _loveShot: true };   // engine-direkt-ok: Kontroll-Zustand für eine Handlung (Kontrollmechanik)
      // Spielgestalter 25.12.2026 (Nr. 100): „the user" ist der geliehene Hero — was diese eine Attack/dieser eine Spell an ihn legt (Gate to the Armory, Treasure Theft …) oder in seine Zonen
      // beschwört (Surprise Party, Army of the Cute …), geht dorthin; die Creature bleibt danach dauerhaft unter der Kontrolle des Spielers (`markiereSeitenfremd`). Gilt nur bis zum `finally`.
      targetHero._kontrollRechte = { beschwoeren: true, ausruesten: true, abilities: false };
      engine._heldenStatusVerursacher(targetHero.statuses.charmed, { appliedBy: pi, source: ctx.card });   // v1399
      engine.sync();
      const fernAbgleichen = () => require('./_fern-liberated-shared').abgleichen(engine);   // Kontrollwechsel ohne `onTakeControl` (Nr. 120)

      try {
        await fernAbgleichen();
        // ── Build eligible Spell/Attack list ───────────
        // getHeroPlayableCards's `charmed` branch already honors
        // school/level, Wisdom hand-size, status gates (nulled /
        // magic_silenced / berserked), per-hero canPlayCard, equip
        // canPlayCard, Spell lock, summon-lock & free-zone checks
        // — keyed to the now-charmed Hero. Trial-of-Coolness's
        // _attackSpellLockedTurn isn't covered by that path; check
        // separately.
        // ★ v1116: OHNE Kapazitaetspruefung — die Karte gewaehrt die
        // Aktion selbst („That Attack or Spell counts as an additional
        // Action"). Sonst faellt die ganze Liste weg, sobald Love Shot
        // seinerseits als Zusatzaktion gespielt wurde (Learning Lv1) —
        // und die Abfrage wird kommentarlos uebersprungen.
        await engine.zahleOffeneWisdom(pi);   // Love Shot selbst zahlt zuerst, sonst wäre eine seiner Abwurfkarten noch spielbar
        const playableMap = engine.getHeroPlayableCards(pi, { charmedIgnoresActionCost: true });
        // W17d: Held der Gegnerspalte = geliehener Held (`charmed`); Held meiner eigenen Spalte (vom Gegner kontrolliert) = Liste `own`
        // (Hand/Spalte/Schulen sind meine; `charmedIgnoresActionCost` gilt dort ebenfalls, der Guss ist eine Zusatzaktion).
        const fromCharmed = (heroSeite === pi
          ? (playableMap.own && playableMap.own[sel.heroIdx])
          : (playableMap.charmed && playableMap.charmed[sel.heroIdx])) || [];
        const cardDB = engine._getCardDB();
        const eligibleNames = new Set();
        const attackSpellLocked = ps._attackSpellLockedTurn === gs.turn;
        for (const name of fromCharmed) {
          const cd = cardDB[name];
          if (!cd) continue;
          if (cd.cardType !== 'Spell' && cd.cardType !== 'Attack') continue;
          // Spielgestalter-Entscheidung 17.11.2026: „… perform an Attack or a Normal, Area, or Attachment Spell" — Reactions und Surprises sind keine legitimen
          // Ziele (ausgegraut in der Kartenwahl; vorher wählbar und dann ohne Wirkung abgelegt, die Karte war verloren). Siehe `_perform-shared.js`.
          if (!performbarerUntertyp(cd)) continue;
          // No Love Shot inside Love Shot — would recurse and re-
          // pin the charm to itself.
          if (name === CARD_NAME) continue;
          if (attackSpellLocked) continue;
          // ★ 14.12.2026 („Prüf einmal alle separaten Spellcasting-Wege!"): `getHeroPlayableCards` prüft die Karten-Tore nicht — Einmal pro Spiel (Divine Gift), `spellPlayCondition`,
          // Divine Gift of Creation, Friendship, Rioting Village, Silence, Thalia … und Duigno/Mission („counts as an additional Action") gelten wie beim Handspiel.
          if (!engine.effektGussErlaubt(pi, sel.heroIdx, name, { heroOwner: heroSeite, alsZusatzaktion: true })) continue;
          eligibleNames.add(name);
        }

        const eligibleIndices = [];
        // W19c: wirkt in der Hand ein Kopien-Rabatt (`kopien`, W16a), ist nur die rabattierte Kopie spielbar (nicht die Namensliste).
        const kopienListe = heroSeite === pi ? playableMap.kopien?.own : playableMap.kopien?.charmed;
        for (const i of require('./_hand-resolve').handIndicesWithoutResolving(ps)) {   // ohne die Karte, die Love Shot gerade spielt (Time Distortion, Call for Help)
          if (!eligibleNames.has(ps.hand[i])) continue;
          if (kopienListe && Array.isArray(kopienListe[i]) && !kopienListe[i].includes(sel.heroIdx)) continue;
          eligibleIndices.push(i);
        }

        // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): die Namensliste des Engine-Sammlers enthaelt den Vorrat schon —
        // hier die passenden Vorratsplaetze (`creationEligibleIndices`, Klick auf die Karte im Vorrat).
        const vorratIndices = [];
        if (engine.isCreationZoneUsable(pi)) {
          const proPlatz = playableMap.kopien?.vorrat?.[heroSeite === pi ? 'own' : 'charmed'];
          (ps.creationZone || []).forEach((n, i) => { if (eligibleNames.has(n) && (!Array.isArray(proPlatz?.[i]) || proPlatz[i].includes(sel.heroIdx))) vorratIndices.push(i); });
        }

        if (eligibleIndices.length === 0 && vorratIndices.length === 0) {
          engine.log('love_shot_no_action', {
            player: ps.username, target: targetHero.name,
          });
          return;
        }

        // ── Hand pick for the inner Spell / Attack ─────
        // Canonical handPick — per the API rule, picks-from-hand
        // never use a modal gallery.
        const result = await engine.promptGeneric(pi, {
          type: 'handPick',
          title: CARD_NAME,
          description: `Click a Spell or Attack in your hand to perform with ${targetHero.name}.`,
          eligibleIndices,
          creationEligibleIndices: vorratIndices,
          minSelect: 0,
          maxSelect: 1,
          cancellable: true,
          confirmLabel: '💘 Perform!',
        });

        if (!result || result.cancelled
            || !result.selectedCards || result.selectedCards.length === 0) {
          return;
        }

        const { handIndex, cardName: chosenName } = result.selectedCards[0];
        const ausVorrat = !!result.selectedCards[0].fromCreation;
        if (ausVorrat) {
          if (!vorratIndices.includes(handIndex) || (ps.creationZone || [])[handIndex] !== chosenName) return;
        } else {
          if (handIndex < 0 || handIndex >= ps.hand.length
              || ps.hand[handIndex] !== chosenName) return;
          if (!eligibleIndices.includes(handIndex)) return;   // W19c: der Server prüft nach — nur angebotene Handplätze
        }
        const chosenCd = cardDB[chosenName];
        if (!chosenCd) return;
        // W19c (Al: „Hand des aktuellen Kontrolleurs"): Wisdom-Abwurfkosten nach den Schulen/Stufen des HELDEN (`heroSeite`), aber Hand, Rabatte
        // und Ermäßigungen vom KONTROLLEUR (`pi`, `levelSourcePi`) und der konkreten Kopie (`handIndex`). Gerechnet VOR dem Entnehmen der Karte
        // (danach fehlt die rabattierte Kopie in der Hand); bezahlt wird wie bisher erst nach dem Guss.
        let wisdomCostVorab = chosenCd.cardType === 'Spell'
          ? engine.getWisdomDiscardCost(heroSeite, sel.heroIdx, chosenCd, ausVorrat ? -1 : handIndex, heroSeite !== pi ? pi : undefined, engine.kopieOrt(handIndex, ausVorrat))
          : 0;

        // ── Resolve the inner cast (charmedOwner semantics) ──
        // Splice from caster's hand, track with heroOwner = oi so
        // ctx.attachedHero resolves to the opp-side Hero, run
        // onPlay + afterSpellResolved with _skipReactionCheck (we
        // are inside Love Shot's resolution — its own reaction
        // window already fired).
        const _besitzer = ausVorrat ? pi : engine._handOriginAt(ps, handIndex) ?? pi;   // gestohlene Karte: Area und Anhängsel bleiben Karten ihres Besitzers
        const loveQuelle = ausVorrat ? { liste: ps.creationZone, ausVorrat: true, idx: handIndex } : null;
        if (loveQuelle) engine.rxNimm(ps, loveQuelle); else engine.takeFromPileSync(ps, 'hand', handIndex);
        const inst = engine._trackCard(chosenName, pi, 'hand', sel.heroIdx, -1);
        inst.originalOwner = _besitzer;
        if (heroSeite !== pi) inst.heroOwner = heroSeite;   // W17d: eigene Spalte = ganz normaler eigener Guss (wie in doPlaySpell)

        const rahmen = engine.innererGuss(pi, chosenName, { heroIdx: sel.heroIdx, heroOwner: heroSeite, stufe: {} });   // Nachbereitung wie bei jedem Guss (Calm Diatribe, „end your turn", Negation …)
        gs._immediateActionContext = true;
        gs._spellCancelled = false;
        // Der Verbleib („aufs Brett", „zurück auf die Hand") gehört dem NACHGUSS, nicht Love Shot; ihn wirkt der geliehene Hero (`engine.innererGuss`).
        let _nachgussSelbstEntsorgt = false;
        let _nachgussKehrtZurueck = false;
        // Wirker-Seite für Stufenabfragen (`effectiveSchoolLevelForCaster` ohne Seitenargument, `heldSeiteFuer`): der Nachguss läuft mit dem GELIEHENEN Helden,
        // dessen Schulen zählen — nicht die des gleich nummerierten eigenen Helden (wie `performImmediateAction`/`doPlaySpell`).
        const _wirkerVorher = gs._wirkerSeite;
        gs._wirkerSeite = { pi, heroIdx: sel.heroIdx, heroOwner: heroSeite };
        // ★ v1476: eigenes Schadensprotokoll fuer den Nachguss (wie v1469 in
        // `_castSpellImmediately`) — sonst saehe `afterSpellResolved` auch die
        // Ziele des aeusseren Zaubers (Bartas' „exactly 1 target“) und umgekehrt.
        const _aeussererLog = gs._spellDamageLog;
        gs._spellDamageLog = engine.neuesZielprotokoll(chosenName);
        gs._spellResolutionDepth = (gs._spellResolutionDepth || 0) + 1;
        if (chosenCd.cardType === 'Spell') engine._pushResolvingSpell(chosenName);

        let innerCancelled = false;
        let kettenNegiert = false, kettenGeloescht = false;
        // v1339: der innere Spell/Attack wird dem Gegner gezeigt wie beim
        // normalen Spielen (gemeinsamer Engine-Helfer).
        const _auftritt = engine.gussAuftrittBeginnen(chosenName, pi);
        // ★ Spielgestalter 14.12.2026 („schon am Start verbuchen"): unter Mission of the Light Brigade geht die Ladung des Nachgusses JETZT (vor Kette und Wirkung); nicht gemeldet → zurück.
        const _ladung = engine.zusatzaktionVorbuchen(pi);
        try {
          // ★ Spielgestalter-Entscheidung 17.11.2026 („performs" = „plays", `engine.performKettenfenster`): der performte Spell/die performte Attack öffnet dasselbe Kettenfenster wie ein normal
          // gespielter — Silence, Ghostly Warning, The Master's Plan (die Karte kommt aus der HAND), Hand-Reaktionen auf Attacks … Wirker der Kette ist der geliehene Held. Negiert: der Rumpf läuft nie;
          // der Guss zählt als gespielte Zusatzaktion, die Karte geht in die Ablage (Ghostly Warning/Lunar Eclipse: Löschstapel), keine Wisdom-Kosten.
          const _pfeileVorher = (targetHero._armedArrows || []).length;
          // Aktivierungskosten („Place 2 Pollution Tokens … to use this Spell", „Pay any amount of Gold when you play this card") vor dem Kettenfenster, wie beim normalen Ausspielen.
          const _bezahlt = await engine.zahleAktivierungskosten(inst);
          if (!_bezahlt) gs._spellCancelled = true;   // Kostenwahl abgebrochen: nichts bezahlt, nichts gewirkt — die Karte geht zurück
          const _pfeilGuss = engine.pfeilGuss({ cardName: chosenName, pi, heroIdx: sel.heroIdx, heroOwner: heroSeite });
          const _pk = !_bezahlt ? {} : await engine.performKettenfenster({ cardName: chosenName, pi, heroIdx: sel.heroIdx, heroOwner: heroSeite, ausHand: true, pfeileNachZielwahl: _pfeilGuss.nachZiel });
          if (_pk.negated) { kettenNegiert = true; kettenGeloescht = !!_pk.negatedToDeleted; gs._spellNegatedByEffect = true; }
          // ★ Befund 30.11.: der performte Spell/die performte Attack liegt während der Auflösung als Wurf des GELIEHENEN Helden im Auflösungsstapel (wie `_castSpellImmediately`) —
          // sonst sah Cheering Rabbit („first Attack or Spell it uses") beim Kaninchen dieses Helden nur Love Shot und gab nie den Bonus (`engine.laufenderWurf`).
          if (!kettenNegiert && _bezahlt) {
            engine._pushResolvingPlay(chosenName, { seite: heroSeite, heroIdx: sel.heroIdx });
            try {
              wisdomCostVorab = await engine.mitOffenerWisdom(pi, wisdomCostVorab, () => _pfeilGuss.rumpf(() => engine.runHooks('onPlay', {
                _onlyCard: inst, playedCard: inst,
                cardName: chosenName, zone: 'hand',
                heroIdx: sel.heroIdx, _skipReactionCheck: true,
              })));
            } finally { engine._popResolvingPlay(); }
          }
          if (chosenCd.cardType === 'Attack' && _pfeileVorher === 0 && ((targetHero._armedArrows || []).length > 0 || _pfeilGuss.neuePfeile())) await require('./_arrows-shared').clearArmedArrows(engine, pi);   // Pfeile aus diesem Kettenfenster gelten nur für diese Attack
          delete gs._immediateActionContext;

          if (gs._spellCancelled && !gs._spellNegatedByEffect) {
            // Player backed out of the inner Spell/Attack's own
            // picker — refund the card (matches the convention in
            // performImmediateActionAnyHero).
            innerCancelled = true;
            gs._spellCancelled = false;
          } else if (!gs._spellNegatedByEffect) {
            const uniqueTargets = [];
            const seenIds = new Set();
            for (const t of (gs._spellDamageLog || [])) {
              if (!seenIds.has(t.id)) { seenIds.add(t.id); uniqueTargets.push(t); }
            }
            await engine.runHooks('afterSpellResolved', {
              spellName: chosenName, spellCardData: chosenCd,
              heroIdx: sel.heroIdx, casterIdx: pi,
              heroOwner: heroSeite,   // der Angreifer ist der GELIEHENE Held: sonst hielten Heart-Shaped Bow, Blade of the Frostbringer & Co. den gleich nummerierten eigenen Helden für ihn
              damageTargets: uniqueTargets,
              isSecondCast: !!gs._bartasSecondCast,
              _skipReactionCheck: true,
            });
          }
          if (!innerCancelled) await rahmen.negiertMelden({ kette: _pk, ausHand: true });
          delete gs._spellNegatedByEffect;
          // v1364: „counts as an additional Action" — als Aktion melden.
          if (!innerCancelled && !gs._spellCancelled) {
            engine.notePlayedFromHand(pi);   // „card you play from your hand" (Ancestral)
            if (!_pk.kette?.negatedLimitBleibt) engine.effektGussVerbuchen(pi, chosenName);   // ★ 14.12.2026: Einmal pro Spiel (Divine Gift) und Thalia verbraucht — vorher blieb ein so gewirktes Divine Gift wiederholbar
            // W35a (Al, Frage 4): eine so gespielte Attack zaehlt wie jede gespielte Attack (Mirjam, Rioting Village, Quick Attack …).
            if (chosenCd.cardType === 'Attack') await engine.zaehleAlsArt('attack', { pi, heroIdx: sel.heroIdx, heroOwner: heroSeite, name: chosenName, karte: true });
            else if (chosenCd.cardType === 'Spell') await engine.zaehleAlsArt('spell', { pi, heroIdx: sel.heroIdx, heroOwner: heroSeite, name: chosenName, karte: true });   // W36a (Al): auch der Spell zaehlt als gespielter Spell
            await engine.meldeGussAlsAktion(pi, sel.heroIdx, chosenName, { heroOwner: heroSeite, ladung: _ladung });
          }
        } finally {
          ({ aufsBrett: _nachgussSelbstEntsorgt, zurueck: _nachgussKehrtZurueck } = rahmen.ende({ abgebrochen: innerCancelled }));
          engine.zusatzaktionErstatten(_ladung);   // nicht gemeldet (Abbruch, Fehler): die Mission-Ladung zurück
          if (_wirkerVorher === undefined) delete gs._wirkerSeite; else gs._wirkerSeite = _wirkerVorher;
          // v1476: aeusseres Protokoll zurueck (auch bei Fehler/Abbruch).
          if (_aeussererLog === undefined) delete gs._spellDamageLog;
          else gs._spellDamageLog = _aeussererLog;
          gs._spellResolutionDepth = Math.max(0, (gs._spellResolutionDepth || 1) - 1);
          if (chosenCd.cardType === 'Spell') engine._popResolvingSpell();
          engine.gussAuftrittBeenden(_auftritt, { abgebrochen: innerCancelled });
        }

        // ★ v1323 (Tester-Befund 23.9.): Wisdom erst NACH dem Guss und nur,
        // wenn er nicht abgebrochen wurde — vorher zahlte man vor der
        // Zielwahl und verlor die Abwuerfe bei einem Abbruch.
        if (!innerCancelled && !kettenNegiert && chosenCd.cardType === 'Spell' && !gs.result) {   // in der Kette negiert: keine Wisdom-Kosten (wie in `doPlaySpell`)
          const wisdomCost = wisdomCostVorab;
          if (wisdomCost > 0) {
            await engine.actionPromptForceDiscard(pi, wisdomCost, {
              title: 'Wisdom Cost', source: 'Wisdom', selfInflicted: true,
            });
          }
        }
        if (innerCancelled) {
          const _retIdx = ps.hand.length;
          if (loveQuelle) {
            engine.handkarteZurueck(pi, chosenName, loveQuelle);   // zurueck in Crestinas Vorrat
          } else {
            engine._broadcastEvent('play_pile_transfer', {
              owner: pi, cardName: chosenName, from: 'hand', to: 'hand',
              fromHandIdx: _retIdx, toHandIdx: _retIdx,
            });
            engine.handZugangRueckgabe(ps, chosenName, { source: CARD_NAME });   // W63c: Herkunft (gestohlene Handkarte) bleibt
          }
          engine._untrackCard(inst.id);
        } else {
          // Als Fix (Al 27.10.): legt sich eine AREA aus diesem Nachguss selbst aufs Brett, hat ihre Instanz die Hand verlassen (`zone` ≠ 'hand'; `placeArea` stempelt `_spellPlacedOnBoard` nur fuer die gerade
          // AUFLOESENDE Karte, hier Love Shot). Sie gehoert dann dem Brett: nicht zusaetzlich in die Ablage (Dublette) und die Instanz nicht austragen (Geisterkarte: Name in `areaZones` ohne Instanz).
          if (inst.zone === 'hand') {
            // „Delete this card" (Forbidden Zone, Meditation, Liberation): das Kartenskript hat die Karte schon in den Löschstapel des Besitzers gelegt
            // und `_spellPlacedOnBoard` gestempelt — dann nicht zusätzlich in die Ablage (Dublette), nur die Instanz austragen.
            const _wohin = _nachgussKehrtZurueck && !kettenNegiert ? await engine.spielkarteKehrtZurueck(pi, chosenName, { ohneMeldung: true }) : 'ablage';   // Vampire on Fire löscht sie stattdessen
            if (_wohin === 'hand') await engine.handZugang(pi, chosenName, { source: chosenName, ohneZugangsFenster: true });
            else if (!_nachgussSelbstEntsorgt) {
              const _besitzerPs = engine.handKartenBesitzerPs(ps, chosenName);   // W63c: Ablage des permanenten Besitzers
              if (kettenGeloescht || _wohin === 'geloescht') engine.legeInStapel(_besitzerPs, 'deleted', chosenName);   // in der Kette negiert + „delete it" (Ghostly Warning)
              else engine.legeInStapel(_besitzerPs, 'discard', chosenName);
            }
            rahmen.austragen(inst);
          }
          else if (!ausVorrat) engine._consumeHandCardOrigin(pi, chosenName);   // liegt als Area auf dem Brett: Herkunftsbuch der Handkarte abschließen
          engine.log('love_shot_action', {
            player: ps.username, target: targetHero.name,
            card: chosenName, cardType: chosenCd.cardType,
          });
        }

        engine.sync();
        await engine._delay(300);
      } finally {
        // ── Revert temporary charm ───────────────────────
        if (prev.charmedBy === undefined) delete targetHero.charmedBy;
        else targetHero.charmedBy = prev.charmedBy;
        if (prev.charmedFromOwner === undefined) delete targetHero.charmedFromOwner;
        else targetHero.charmedFromOwner = prev.charmedFromOwner;
        if (prev.charmedHeroIdx === undefined) delete targetHero.charmedHeroIdx;
        else targetHero.charmedHeroIdx = prev.charmedHeroIdx;
        if (prev.kontrollRechte === undefined) delete targetHero._kontrollRechte;
        else targetHero._kontrollRechte = prev.kontrollRechte;
        if (prev.statusCharmed === undefined) {
          // engine-direkt-ok: Kontrolle zurück — der vorige Kontroll-Zustand wird wiederhergestellt (Aufräumen)
          if (targetHero.statuses) delete targetHero.statuses.charmed;
        } else {
          if (!targetHero.statuses) targetHero.statuses = {};
          targetHero.statuses.charmed = prev.statusCharmed;   // engine-direkt-ok: voriger Kontroll-Zustand zurück
        }
        engine.sync();
        await fernAbgleichen();
      }
    },
  },
};
