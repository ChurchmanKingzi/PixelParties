// ═══════════════════════════════════════════
//  CARD EFFECT: "Nieht, the Blitz Blade"
//  Hero (400 HP, 100 ATK — Adventurousness + Training)
//
//  Two on-Attack riders, both gated to "exactly
//  1 target hit" (matches every standard single-
//  target Attack — Quick Attack, Heavy Hit, etc.):
//
//  1. DRAW 1 — Whenever this Hero hits exactly 1
//     opponent-controlled target with an Attack,
//     draw 1 card. Fires every time, including on
//     the bonus Attack below (the second Attack
//     also hits 1 opp target).
//
//  2. ADDITIONAL ATTACK (once per turn) — When
//     this Hero hits exactly 1 target with an
//     Attack and doesn't defeat it, you may pick
//     a Lv1-or-lower Attack from hand and
//     immediately use it as an additional Action
//     AGAINST THE SAME TARGET. The bonus Attack
//     auto-targets the original target via the
//     engine's `gs._forcedDamageTarget` opt-in
//     (read by `promptDamageTarget`); no second
//     target-picker UI surfaces. Mirrors the
//     Victory Phoenix Cannon bonus-spell flow but
//     for Attacks. Marked `isSecondCast: true` on
//     `afterSpellResolved` so the once-per-turn
//     gate can't re-fire on the bonus itself.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { frostStumm } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht

const CARD_NAME = 'Nieht, the Blitz Blade';
const HOPT_KEY = 'nieht_blitz_extra_attack';

/** Is the given target still alive after the just-resolved Attack? */
function targetSurvived(engine, target) {
  if (!target) return false;
  if (target.type === 'hero') {
    const hr = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
    return !!(hr && hr.hp > 0);
  }
  const inst = target.cardInstance || engine.zielKreatur(target);
  return !!(inst && inst.zone === 'support' && (inst.counters?.currentHp ?? 1) > 0);
}

/** Attacks ohne Angriffsziel: gegen „the same target" lassen sie sich nicht benutzen (24.12.2026). Eine Attack mit engerer Zielwahl trägt `gegenZielMoeglich` (Pusher, Ultimate Destroyer Punch, Midnight Assault, Shattering Strike, Vengeful Attack, Capture, Alliance). */
const OHNE_ZIEL = new Set([
  'Amazing Finding', 'Breakthrough', 'Declare the Winner', 'Divine Gift of Coolness', 'Expedition', 'Forceful Revival', 'Mine! Mine! Mine!',
  'Muscle Training', 'The Final Trial', 'Unlikely Encounter', "YOU'RE ALIVE?!", 'You! Help!',
]);

/** Kann diese Attack genau dieses Ziel treffen? */
function gegenZiel(engine, pi, heroIdx, feld, cardName, cd, ziel) {
  if ((cd.subtype || '').toLowerCase() === 'surprise' || OHNE_ZIEL.has(cardName)) return false;   // Surprises lassen sich nicht aus der Hand benutzen
  const frage = loadCardEffect(cardName)?.gegenZielMoeglich;
  return typeof frage !== 'function' || !ziel || !!frage(engine, { pi, heroIdx, feld, ziel });
}

/** Build the list of Attack cards in hand that pass the Lv1-or-lower gate. */
function eligibleAttacks(engine, pi, heroIdx, feld = pi, { ohneTore = false, ziel = null } = {}) {   // Styx 28.9.: `feld` = Brettseite des Helden
  const ps = engine.gs.players[pi];
  const cardDB = engine._getCardDB();
  const out = [];
  const seen = new Set();
  // Die erste Attack löst noch auf und liegt bis dahin in der Hand: nur eine ZWEITE Kopie zählt. Auch Crestinas Vorrat; ohne Karten unter der Hand-Spielsperre (Knight of Kings [W] …).
  for (const { name: cardName, ort } of engine.handUndVorratPlaetze(pi)) {
    if (seen.has(cardName)) continue;
    const cd = cardDB[cardName];
    if (!cd || !hasCardType(cd, 'Attack')) continue;
    if (!gegenZiel(engine, pi, heroIdx, feld, cardName, cd, ziel)) continue;
    // Effective level (Mana Absorbing Crystal's +1 / future hand-active
    // adjusters / per-slot offsets).
    const lvl = engine._mitWirker(pi, heroIdx, feld, () => engine.effectiveCardLevel(cd, pi, { ...ort, heroIdx }));   // Stufe für DIESEN Nutzer (Thieving Strike)
    if (lvl > 1) continue;
    // Spell-school gating per the Attack's printed schools — caster-
    // aware so a Demon's-Gate-style override on the original Attack
    // doesn't accidentally over-qualify the bonus pick.
    if (cd.spellSchool1
        && engine.effectiveSchoolLevelForCaster(cd.spellSchool1, feld, heroIdx) < lvl) continue;
    if (cd.spellSchool2
        && engine.effectiveSchoolLevelForCaster(cd.spellSchool2, feld, heroIdx) < lvl) continue;
    // ★ 14.12.2026 („Prüf einmal alle separaten Spellcasting-Wege!"): die Bonus-Attack ist eine eigene gespielte Attack als Zusatzaktion — ihre Tore gelten wie beim Handspiel
    // (Rioting Village „no more than 1 Attack per turn", Knife Throw, Mirjam/Muras, Berserk-Limit, Trial of Coolness, Nasty Prank, Divine Gift of Creation, Duigno …).
    // ★ Spielgestalter 14.12.2026: die Bonus-Attack ist GRATIS und wird vor allen anderen Zusatzaktions-Quellen verrechnet — Nieht bezahlt sie selbst, Mission of the Light Brigade
    // ist dafür nicht gefragt (`ohneMission`: weder gesperrt noch eine Ladung, s. `meldeGussAlsAktion` unten). Duignos Sperre gilt weiter.
    if (!ohneTore && !engine.kannSofortWirken(pi, heroIdx, cardName, feld, { alsZusatzaktion: true, zugUnabhaengig: true, ohneMission: true })) continue;
    seen.add(cardName);
    out.push({ name: cardName, source: 'hand' });
  }
  return out;
}

module.exports = {
  trefferHooks: ['afterSpellResolved'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  // Definitely not Andras: sein Treffer-Effekt „genau 1 Ziel" läuft je Folgetreffer (Engine `_nurEinzelTreffer`, `_second-target-shared.js › alleZieleTreffen`).
  einzelTrefferListener: true,
  trefferEffekt: true,   // auch der verzögerte Schlag von Expedition (`meldeNurTreffer`, Entscheidung 139)
  // CPU: confirm this Hero's beneficial "you may" prompt — the default brain
  // declines cancellable confirms raised outside a card-cast (afterAttack/
  // afterSpell trigger), which would otherwise skip the bonus Attack. The
  // follow-up Attack-pick is a cardGallery the brain handles on its own.
  // (The prompt title must equal the card name for this lookup.)
  cpuResponse(engine, kind, promptData) {
    // KEINE !showCard-Bedingung: promptConfirmEffect defaultet showCard
    // inzwischen IMMER auf den Kartennamen — die alte Bedingung war nie
    // erfüllt und der Confirm wurde still declined (Barker-Bugklasse).
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },
  activeIn: ['hero'],

  hooks: {
    afterSpellResolved: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      // Styx 28.9.: Held/Zonen auf der Brettseite `feld`, „du" = Kontrolleur `pi`.
      const feld = ctx.cardHeroOwner ?? pi;

      // Only react to Attacks cast BY this Hero (Brettseite + Index).
      if ((ctx.heroOwner ?? ctx.casterIdx) !== feld || ctx.heroIdx !== heroIdx) return;
      const cardData = ctx.spellCardData;
      if (!cardData || !hasCardType(cardData, 'Attack')) return;

      // Don't react to a fully-negated Attack.
      if (gs._spellNegatedByEffect) return;

      // Exactly 1 hit target.
      const targets = ctx.damageTargets || [];
      if (targets.length !== 1) return;
      const target = targets[0];

      // Verify Nieht is still alive (he can die to retaliation /
      // recoil during his own Attack — Phoenix Tackle etc.).
      const hero = ctx.attachedHero ?? gs.players[feld]?.heroes?.[heroIdx];
      if (!hero?.name || (hero.hp <= 0 && !ctx.schlagStand)) return;

      // ── Effect 1: Draw 1 on hit-exactly-1-opp-target ──
      const oppIdx = engine.opponentOf(pi);
      // Kontrolle statt Seite (Styx 28.9.): Helden zaehlen fuer ihren Kontrolleur.
      const zielSeite = engine.zielSeiteBeiWahl(target, target.owner);   // auch eine Creature auf der Gegnerseite, die ich gerade führe (Little Lyta); Capture traf sie noch beim Gegner
      if (zielSeite === oppIdx) {
        await engine.actionDrawCards(pi, 1);
        engine.log('nieht_blitz_draw', {
          player: ps.username, hero: hero.name, target: target.cardName,
        });
      }

      // ── Effect 2: Bonus Lv1-or-lower Attack on the same target ──
      // Block on the bonus cast itself so it can't re-trigger.
      if (ctx.isSecondCast) return;
      // Once per turn.
      if (gs.hoptUsed?.[`${HOPT_KEY}:${pi}`] === gs.turn) return;
      // Target must have survived.
      if (!targetSurvived(engine, target)) return;
      // Nieht must still be able to act.
      if (hero.hp <= 0 || frostStumm(ctx._engine, hero) || hero.statuses?.stunned || hero.statuses?.negated) return;

      // ★ Spielgestalter 14.12.2026: „Niehts erste Attack ist nicht frei, wenn diese eine zweite Attack ankettet, ist die gratis, und diese zweite Gratis-Attack soll vor allen anderen
      // additional-Quellen verrechnet werden." Die erste Attack bleibt eine normale Attack (ihre Aktion bucht der Server wie immer) und zählt VOR der Bonus-Attack; die Bonus-Attack
      // kostet nichts und verbraucht keine fremde Zusatzaktion (keine Mission-Ladung, kein Berserk-/Muras-/Friendship-Geber).
      // ★ 14.12.2026: wie Idej Sword - Kunagi (W41a) — die ORIGINAL-Attack-KARTE ist beim Eintreffen dieses Hooks noch NICHT gezählt (der Server zählt nach `afterSpellResolved`).
      // Damit die Limits der Bonus-Attack (Rioting Village, Mirjam, Berserk …) sie sehen, wird sie vor der Prüfung gezählt; `gs._attackVorgezaehlt` macht den späteren
      // regulären Zählschritt zum No-op (`engine.zaehleAlsArt`). Ein Effekt, der als Attack zählt (`_alsEffekt`), ist schon gezählt.
      let vorgezaehlt = false;
      if (!ctx._alsEffekt && ctx.spellName && eligibleAttacks(engine, pi, heroIdx, feld, { ohneTore: true, ziel: target }).length > 0) {
        await engine.zaehleAlsArt('attack', { pi, heroIdx, heroOwner: feld, name: ctx.spellName, karte: true });
        vorgezaehlt = true;
      }
      try {
        await bonusAttack();
      } finally {
        if (vorgezaehlt) gs._attackVorgezaehlt = { pi, heroIdx, name: ctx.spellName };
      }
      async function bonusAttack() {
      const eligible = eligibleAttacks(engine, pi, heroIdx, feld, { ziel: target });
      if (eligible.length === 0) return;

      const confirmed = await ctx.promptConfirmEffect({
        title: CARD_NAME,
        message: `Immediately perform another Attack with ${hero.name} against ${target.cardName || 'the same target'}?`,
      });
      if (!confirmed) return;

      const selected = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: eligible,
        title: CARD_NAME,
        description: `Choose a Level 1 or lower Attack to use against ${target.cardName || 'the same target'}.`,
        cancellable: true,
      });
      if (!selected || !selected.cardName) return;

      const bonusName = selected.cardName;
      const bonusScript = loadCardEffect(bonusName);
      if (!bonusScript?.hooks?.onPlay) return;

      // Re-resolve the hand index right before the splice — the
      // confirm + gallery prompts above are async and the hand may
      // have shifted (drawn cards, opp interactions during a chain).
      const quelle = engine.handOderVorratKopie(pi, bonusName, { maxStufe: 1, heroIdx });
      if (!quelle) return;

      // Claim HOPT now — committing to the play, even if the bonus
      // Attack later self-cancels (target lost mid-resolve, etc.),
      // burns the once-per-turn slot.
      if (!gs.hoptUsed) gs.hoptUsed = {};
      gs.hoptUsed[`${HOPT_KEY}:${pi}`] = gs.turn;

      engine.rxNimm(ps, quelle);

      // W40a (Al, 22.10.2026: „Arrows boosten nur EINE Attack"): die Bonus-Attack ist eine EIGENE Attack — der Pfeil-Bonus der ersten ist verbraucht (sonst bliebe er bis zum Ende der
      // äußeren Karte scharf und träfe auch die Bonus-Attack).
      await require('./_arrows-shared').clearArmedArrows(engine, pi);

      // Reveal the bonus Attack to the opponent.
      const oppSid = gs.players[oppIdx]?.socketId;
      if (oppSid && engine.io) {
        engine.io.to(oppSid).emit('card_reveal', { cardName: bonusName });
      }
      await engine._delay(100);

      // Force auto-target to the same target the first Attack hit.
      // Consumed (cleared) by the bonus Attack's first
      // `promptDamageTarget` call inside its onPlay.
      gs._forcedDamageTarget = { ...target };

      // Standard "second-cast" tracking so Bartas-style listeners see
      // a fresh damage log + the isSecondCast flag.
      const rahmen = engine.innererGuss(pi, bonusName, { heroIdx, heroOwner: feld });   // Nachbereitung wie bei jedem Guss (Einmal-Limits, Negation, „additional Action" …)
      gs._immediateActionContext = true;
      const protokollZurueck = engine.eigenesZielprotokoll(bonusName);

      const bonusInst = engine._trackCard(bonusName, pi, 'hand', heroIdx, -1);
      if (feld !== pi) bonusInst.heroOwner = feld;   // Styx 28.9.: wie der Server bei Uebernahme
      // Clone (Welle 72): auch die Bonus-Attack ist ein „Normal Attack, den der Held benutzt" — die Zielwahlen (hier das erzwungene Ziel) werden aufgezeichnet; die Aufzeichnung der ersten Attack
      // (die Clone nach diesem Hook noch lesen kann) wird gesichert und danach wiederhergestellt.
      const klonAufnahmeAlt = gs._klonAufnahme;
      let kettenNegiert = false, kettenGeloescht = false;
      // Der Verbleib (`innererGuss`: aufs Brett, zurück auf die Hand) und „abgebrochen" gehören je EINER Karte: hier der Bonus-Attack, danach wieder der ersten.
      const MARKEN = ['_spellCancelled'];
      const aussen = MARKEN.map(m => gs[m]);
      for (const m of MARKEN) delete gs[m];
      const negStand = engine._negZaehler || 0;
      gs._klonAufnahme = { pi, heroIdx, heroOwner: feld, name: bonusName, eintraege: [] };
      try {
        // ★ Spielgestalter-Entscheidung 17.11.2026 („uses/performs" = „plays", `engine.performKettenfenster`): die Bonus-Attack öffnet dasselbe Kettenfenster wie eine normal gespielte Attack (aus der
        // HAND: auch Master's Plan/Lunar Eclipse; Hand-Reaktionen auf Attacks wie Pfeile). Negiert: der Rumpf läuft nie, sie zählt als gespielte Zusatzaktion und geht in die Ablage (Lunar Eclipse: Löschstapel).
        const _pk = await engine.performKettenfenster({ cardName: bonusName, pi, heroIdx, heroOwner: feld, ausHand: true });
        if (_pk.negated) { kettenNegiert = true; kettenGeloescht = !!_pk.negatedToDeleted; }
        // Befund 30.11.: die Bonus-Attack liegt während ihrer Auflösung als eigene gespielte Karte dieses Helden im Auflösungsstapel (wie `_castSpellImmediately`) — sonst hielt
        // Cheering Rabbit („first Attack") eine gleichnamige Bonus-Attack (Attack → Attack) für die noch ungezählte erste und gab ihr die +50 noch einmal (`engine.laufenderWurf`).
        if (!kettenNegiert) {
          engine._pushResolvingPlay(bonusName, { seite: feld, heroIdx });
          try {
            await engine.runHooks('onPlay', {
              _onlyCard: bonusInst, playedCard: bonusInst,
              cardName: bonusName, zone: 'hand', heroIdx,
              _skipReactionCheck: true,
            });
          } finally { engine._popResolvingPlay(); }
        }
        await require('./_arrows-shared').clearArmedArrows(engine, pi);   // Pfeile aus diesem Kettenfenster gelten nur für die Bonus-Attack

        const bonusCardData = engine._getCardDB()[bonusName];
        const uniqueTargets = [];
        const seenIds = new Set();
        for (const t of (gs._spellDamageLog || [])) {
          if (!seenIds.has(t.id)) { seenIds.add(t.id); uniqueTargets.push(t); }
        }
        if (!kettenNegiert && !gs._spellNegatedByEffect && !gs._spellCancelled) await engine.runHooks('afterSpellResolved', {
          spellName: bonusName, spellCardData: bonusCardData, heroIdx, heroOwner: feld, casterIdx: pi,
          damageTargets: uniqueTargets, isSecondCast: true,
          _skipReactionCheck: true,
        });
        // v1364: „as an additional Action" — als ausgefuehrte Aktion melden.
        if (!kettenNegiert && !gs._spellNegatedByEffect && !gs._spellCancelled) await engine._meldeAusfuehrung(bonusName, bonusCardData, pi, feld, heroIdx);   // Nasty Prank: „performs an Attack"
        if (!gs._spellCancelled) {
          await rahmen.negiertMelden({ kette: _pk, ausHand: true });
          engine.notePlayedFromHand(pi);   // „card you play from your hand" (Ancestral)
          if (!_pk.kette?.negatedLimitBleibt) engine.effektGussVerbuchen(pi, bonusName);
          await engine.zaehleAlsArt('attack', { pi, heroIdx, heroOwner: feld, name: bonusName, karte: true });   // W35a (Al, Frage 4): die Bonus-Attack zaehlt als gespielte Attack
          await engine.meldeGussAlsAktion(pi, heroIdx, bonusName, { heroOwner: feld, ohneMissionLadung: true });   // 14.12.2026: gratis, Niehts eigene Quelle zuerst — keine Mission-Ladung
        }
      } catch (err) {
        console.error(`[Engine] Nieht bonus Attack error for "${bonusName}":`, err.message);
      }

      // Cleanup tracking.
      if (klonAufnahmeAlt === undefined) delete gs._klonAufnahme; else gs._klonAufnahme = klonAufnahmeAlt;
      protokollZurueck();
      // Defensive: clear forced-target in case the bonus Attack
      // never called `promptDamageTarget` (it should — but a future
      // off-path Attack that builds its own picker shouldn't leak
      // the flag into the next unrelated play).
      delete gs._forcedDamageTarget;
      const { aufsBrett, zurueck } = rahmen.verbleib();
      const abgebrochen = !!gs._spellCancelled && !gs._spellNegatedByEffect && !kettenNegiert && !engine.abbruchWarNegation(negStand);
      rahmen.ende({ abgebrochen: abgebrochen && !aufsBrett });
      MARKEN.forEach((m, i) => { if (aussen[i] === undefined) delete gs[m]; else gs[m] = aussen[i]; });

      if (!(aufsBrett && bonusInst.zone !== 'hand')) rahmen.austragen(bonusInst);
      if (abgebrochen && !aufsBrett) {   // Zielwahl abgebrochen: die Karte war nie gespielt (Q129) — zurück an ihren Platz, das Einmal-Limit bleibt frei
        if (quelle.ausVorrat) engine.handkarteZurueck(pi, bonusName, quelle);
        else engine.returnToPile(pi, 'hand', bonusName, quelle.idx);   // Rücknahme der eben entnommenen Karte (Abbruch), kein Zugang
        delete gs.hoptUsed[`${HOPT_KEY}:${pi}`];
        engine.sync();
        return;
      }
      const _bonusPs = quelle.ausVorrat ? ps : engine.handKartenBesitzerPs(ps, bonusName);   // W63c: Ablage des permanenten Besitzers
      const _rueck = zurueck && !kettenNegiert && !aufsBrett ? await engine.spielkarteKehrtZurueck(pi, bonusName, { ohneMeldung: true }) : null;
      if (aufsBrett) { /* liegt schon auf dem Brett */ }
      else if (_rueck === 'hand') await engine.handZugang(pi, bonusName, { source: bonusName, ohneZugangsFenster: true });
      else if (kettenGeloescht || _rueck === 'geloescht') engine.legeInStapel(_bonusPs, 'deleted', bonusName);   // in der Kette negiert + „delete it" (Lunar Eclipse)
      else engine.legeInStapel(_bonusPs, 'discard', bonusName);

      engine.log('nieht_blitz_extra_attack', {
        player: ps.username, hero: hero.name,
        attack: bonusName, target: target.cardName,
      });
      engine.sync();
      }
    },
  },
};
