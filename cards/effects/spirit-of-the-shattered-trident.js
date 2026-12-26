// COST-DISCARD-CHANNEL: n/a — Kosten ist ein geloeschtes Artefakt, kein Handabwurf (v1041)
// ═══════════════════════════════════════════
//  CARD EFFECT: "Spirit of the Shattered Trident"
//  Creature (Normal, Lv0, 100 HP, Summoning Magic)
//
//  „This Creature can only be summoned by a Hero equipped with
//   \"Shattered Trident, Treasure of the Deepsea\". You may delete an
//   Artifact equipped to the summoner to make summoning this Creature
//   count as an additional Action. Whenever Artifacts equipped to
//   Heroes you control would be moved from the board to anywhere except
//   your hand, you may discard 1 card to add them back to your hand
//   instead, and if you do, gain Gold equal to half their Cost
//   (rounded up).\"   (Fassung Al 5.9.)
//
//  Drei Teile
//  ──────────
//  ① BESCHWOERUNGSSPERRE ueber `canPlayWithHero`.
//
//  ② KOSTEN FUER DIE ZUSATZAKTION. `inherentAction` meldet die
//    Moeglichkeit (der Beschwoerer traegt ein loeschbares Artefakt),
//    bezahlt wird in `beforeSummon` — dem Fenster VOR der Beschwoerung,
//    das als einziges weiss, ob die Engine diesen Zug gerade als
//    Zusatzaktion behandelt (`ctx.isInherentAction`).
//      • Hatte der Beschwoerer noch eine regulaere Aktion, ist die
//        Loeschung OPTIONAL. Lehnt er ab, wird die Aktion regulaer
//        verbucht statt geschenkt.
//      • Hatte er keine mehr, ist sie PFLICHT — gewaehlt wird nur noch,
//        WELCHES Artefakt faellt.
//    Dass die Kosten VOR der Beschwoerung liegen, hat eine Folge, die
//    ausdruecklich so gewollt ist (Al 5.9.): das dafuer geloeschte
//    Artefakt kann Teil ③ NICHT retten — der Spirit steht in dem
//    Moment noch gar nicht.
//
//  ③ RUECKHOLUNG. Ein Artefakt an einem Helden, den ich kontrolliere,
//    das das Brett Richtung IRGENDWOHIN-AUSSER-HAND verlaesst, darf
//    gegen einen Handabwurf stattdessen auf meine Hand zurueck; dazu
//    Gold in Hoehe der halben Kosten, aufgerundet.
//    Technisch ueber `_returnToHand` — die vorhandene Umleitung aus
//    `actionMoveCard` (Vorbild The White Eye), die dafuer ab v759 nicht
//    mehr nur die Ablage abdeckt, sondern jedes Ziel ausser der Hand.
//
//    „Whenever ArtifactS … discard 1 card to add THEM back": raeumt EIN
//    Effekt mehrere gleichzeitig ab (Blind Destruction, Disarm, Tod des
//    Traegers), kommt EINE Frage und EIN Abwurf fuer alle. Der Effekt
//    meldet die Gruppe ueber `engine.gemeinsamerAbgang(insts, fn)`; das
//    Gold gibt es je Karte, sobald sie wirklich geht.
// ═══════════════════════════════════════════

const { hasCardType, heldSeite } = require('./_hooks');
const { istAngelegtesArtefakt } = require('./_equip-shared');
const ZusatzaktionKosten = require('./_zusatzaktion-kosten-shared');   // Angebot in der Action Phase + CPU-Lernkanal

const CARD_NAME = 'Spirit of the Shattered Trident';
const TRIDENT = 'Shattered Trident, Treasure of the Deepsea';

/** Traegt dieser Held den Dreizack? (Nach EFFEKTIVER Identitaet.) */
function hatDreizack(engine, pi, heroIdx) {
  return (engine.cardInstances || []).some(c =>
    c.zone === 'support' && engine.physicalSide(c) === pi && c.heroIdx === heroIdx
    && !c.faceDown && (c.counters?._effectOverride || c.name) === TRIDENT);
}

/** Artefakte, die an DIESEM Helden ausgeruestet sind. */
function ausruestungAm(engine, pi, heroIdx) {
  const out = [];
  for (const inst of (engine.cardInstances || [])) {
    if (inst.zone !== 'support') continue;
    if (inst.owner !== pi || inst.heroIdx !== heroIdx) continue;
    if (!istAngelegtesArtefakt(engine, inst)) continue;   // auch ein als Artifact angelegter Hero (Shapeshifter, Initiation Ritual, Fern)
    out.push(inst);
  }
  return out;
}

/** Steht ein wirksamer Trident-Spirit dieses Spielers? */
function spiritSteht(engine, pi) {
  return (engine.cardInstances || []).some(c =>
    c.zone === 'support' && !c.faceDown && c.name === CARD_NAME
    && (c.controller ?? c.owner) === pi
    && !engine.isCreatureEffectSuppressed(c));   // negiert, gefroren, betäubt …
}

/** Ist `weg` ein Artefakt an einem Helden, den `pi` kontrolliert? */
function rettbar(engine, pi, weg, seite, heroIdx) {
  const cd = engine.getEffectiveCardData(weg) || engine._getCardDB()[weg.name];
  if (!cd || !hasCardType(cd, 'Artifact') || !engine.isEquipInZone(weg.name, weg)) return false;
  if (engine.countsAsAbilityInZone(weg.name, weg)) return false;   // Cloak of Edge: angelegt eine Ability, kein Artifact
  const wirt = engine.gs.players[seite]?.heroes?.[heroIdx];
  return !!wirt?.name && engine.heroSideOf(seite, wirt) === pi;
}

/** Halbe Kosten, aufgerundet. */
function goldFuer(engine, weg) {
  const cd = engine.getEffectiveCardData(weg) || engine._getCardDB()[weg.name];
  return Math.ceil((cd?.cost || 0) / 2);
}

/** Frage + Abwurf für alle Karten in `gehende` zusammen. `true` = bezahlt. */
async function rueckholungBezahlt(engine, pi, gehende, offen = false) {
  // Kosten: eine Handkarte. Ohne Hand kein Angebot.
  const ps = engine.gs.players[pi];
  if (!ps || (ps.hand || []).length === 0 || ps.handLocked) return false;
  const gold = gehende.reduce((n, i) => n + goldFuer(engine, i), 0);
  const namen = gehende.map(i => i.name).join(', ');
  const ja = await engine.promptGeneric(pi, {
    type: 'confirm', title: CARD_NAME,
    message: `${namen} ${gehende.length > 1 ? 'are' : 'is'} about to leave the board. Discard 1 card to take ${gehende.length > 1 ? 'them' : 'it'} back to your hand instead${gold > 0 ? ` and gain ${gold} Gold` : ''}?${offen ? ' This also applies to every further Artifact sent by the same effect.' : ''}`,
    showCard: gehende[0].name,
    showCardLeft: CARD_NAME,
    confirmLabel: '🔱 Reclaim',
    cancelLabel: 'Let it go',
    cancellable: true,
  });
  if (!engine._confirmSaidYes(ja)) return false;

  // ★ W74c: von Boris erlassene Kosten gelten als bezahlt (`zahleAbwurfKosten`).
  const kosten = await engine.zahleAbwurfKosten(pi, 1, {
    title: CARD_NAME, source: CARD_NAME,
    cancellable: true,
    description: `Discard 1 card to reclaim ${namen}.`,
  });
  return !!kosten.bezahlt;   // sonst abgebrochen
}

/**
 * ② Kosten VOR der Beschwoerung (`paySummonCost`, also vor dem Reaktionsfenster: auch bei negierter Beschwoerung ist das Artefakt geloescht).
 *
 * Die Engine behandelt diesen Zug immer als Zusatzaktion, sobald
 * `inherentAction` true meldet — sie kann vorher niemanden fragen.
 * Die WAHL faellt deshalb hier:
 *   • Stand dem Beschwoerer noch eine regulaere Aktion zur Verfuegung,
 *     ist die Loeschung OPTIONAL (Al 5.9.). Sagt er nein, wird nichts
 *     geloescht und die Aktion stattdessen regulaer verbucht — er
 *     bekommt die Beschwoerung also nicht geschenkt.
 *   • Hatte er keine Aktion mehr, war die Zusatzaktion der einzige
 *     Weg auf das Brett: dann ist die Loeschung PFLICHT, gewaehlt
 *     wird nur noch WELCHES Artefakt faellt.
 */
async function zahleKosten(ctx) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  const ps = gs.players[pi];
  if (!ps) return {};

  // ★ Spielgestalter 14.12.2026 („das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind"): als erste Aktion der
  // Action Phase nimmt die Beschwörung die Hauptaktion („Hauptaktion zuerst", `ctx.isInherentAction` falsch). Trägt der Beschwörer ein Artefakt,
  // fragt der Spirit trotzdem: „Ja" = löschen, die Hauptaktion bleibt frei (`freiwilligeZusatzaktion`); „Nein" = Hauptaktion, nichts gelöscht.
  // Bezahlt eine Gewährung/Bonusaktion oder sperrt Duigno Zusatzaktionen: keine Frage.
  let alsZusatz = false;
  if (!ctx.isInherentAction) {
    if (ctx._isNormalSummon !== true) return {};   // regulaer bezahlt, nichts zu tun
    if (ausruestungAm(engine, ctx.cardHeroOwner ?? pi, heroIdx).length === 0) return {};
    if (!ZusatzaktionKosten.hauptaktionsFall(engine, pi, heroIdx, CARD_NAME)) return {};
    const ja = await engine.promptGeneric(pi, {
      type: 'confirm', title: CARD_NAME,
      message: `Delete an Artifact equipped to ${gs.players[ctx.cardHeroOwner ?? pi]?.heroes?.[heroIdx]?.name || 'this Hero'} to summon this as an additional Action? Otherwise it costs the Hero's Action as usual.`,
      showCard: CARD_NAME,
      confirmLabel: '🔱 Delete one',
      gerrymanderEligible: false,   // Aktionsart bzw. Rückfrage vor dem eigenen Spiel, kein „may"-Effekt (Als Vorgabe 5.10.)
      cancelLabel: 'Use the Action',
      cancellable: true,
      ...ZusatzaktionKosten.promptFelder(engine, pi, { karte: CARD_NAME, art: 'karten', quelle: 'brett' }),
    });
    if (!engine._confirmSaidYes(ja)) return {};   // Hauptaktion zahlt
    alsZusatz = true;
  }

  const kandidaten = ausruestungAm(engine, ctx.cardHeroOwner ?? pi, heroIdx);   // Styx 28.9.: Brettseite
  if (kandidaten.length === 0) return {};        // sollte `inherentAction` verhindern

  // Stand diesem Helden noch eine regulaere Aktion offen?
  // W16e (C04-04): die Aktionsphase kennt EINE Aktion je Spieler (nicht je Held) — hat ein anderer Held
  // sie verbraucht, ist die Loeschung PFLICHT (Bauform Potion Juggler `aktionFrei`; Bonus-Aktion zaehlt als frei).
  // ★ Spielgestalter 14.12.2026 („second Action"): Bonus-Platz nur über `engine.bonusPlatzFuer` (zweite Aktion offen, nicht unter Duigno/Mission gesperrt).
  const bonusFrei = engine.bonusPlatzFuer(pi, heroIdx, ctx.cardHeroOwner ?? pi);
  const hatteAktion = gs.currentPhase === 3
    && ((ps.heroesActedThisTurn || []).length === 0 || bonusFrei);

  if (hatteAktion && !alsZusatz) {
    const ja = await engine.promptGeneric(pi, {
      type: 'confirm', title: CARD_NAME,
      message: `Delete an Artifact equipped to ${gs.players[ctx.cardHeroOwner ?? pi]?.heroes?.[heroIdx]?.name || 'this Hero'} to summon this as an additional Action? Otherwise it costs the Hero's Action as usual.`,
      showCard: CARD_NAME,
      confirmLabel: '🔱 Delete one',
      gerrymanderEligible: false,   // Aktionsart bzw. Rückfrage vor dem eigenen Spiel, kein „may"-Effekt (Als Vorgabe 5.10.)
      cancelLabel: 'Use the Action',
      cancellable: true,
    });
    if (!engine._confirmSaidYes(ja)) {
      // Abgelehnt: nichts loeschen, aber die Aktion regulaer
      // verbuchen (`beforeSummon`) — die Engine hat sie wegen
      // `inherentAction` nicht angefasst.
      return { hauptaktionVerbuchen: true };
    }
  }

  let opfer = kandidaten[0];
  if (kandidaten.length > 1 && new Set(kandidaten.map(i => i.zoneSlot)).size < kandidaten.length) {
    // Darion: mehrere Artefakte teilen EINEN Platz (auch gleichnamige) — die Galerie wuerde nur den Namen liefern und immer die erste Kopie treffen; gefragt wird je Karte (Bild-Galerie `instancePick`).
    const gew = await require('./_equip-stack-shared').waehleMehrere(engine, pi, kandidaten, {
      title: CARD_NAME, description: 'Choose the Artifact to delete.', mindestens: 1, hoechstens: 1,
    });
    opfer = gew[0] || kandidaten[0];
  } else if (kandidaten.length > 1) {
    const wahl = await engine.promptGeneric(pi, {
      type: 'cardGallery', title: CARD_NAME,
      description: "Choose the Artifact to delete.",
      cards: kandidaten.map(i => ({ name: i.name, source: 'board' })),
      cancellable: false,                          // die Zusage steht
    });
    opfer = kandidaten.find(i => i.name === wahl?.cardName) || kandidaten[0];
  }

  // Waehrend DIESER Loeschung ist Teil ③ ausgeschaltet: die Kosten
  // fallen vor der Beschwoerung, der Spirit steht noch nicht.
  engine._tridentPayingCost = true;
  try {
    await engine.actionMoveCard(opfer, 'deleted', -1, -1, {
      sourceName: CARD_NAME, source: ctx.card,
    });
  } finally {
    engine._tridentPayingCost = false;
  }
  engine.sync();
  return { special: alsZusatz };
}

module.exports = {
  activeIn: ['support'],
  // ★ Spielgestalter 14.12.2026: das Lösch-Angebot bleibt auch als erste Aktion der Action Phase (`zahleKosten`).
  freiwilligeZusatzaktion: true,
  seesEquipLeaveOnHeroDeath: true,   // N3-12 (W24): auch der Abgang der Ausruestung mit dem Heldentod (`handleHeroDeathCleanup`) wird gemeldet

  cpuMeta: { dealsDamage: false, castTriggersDraw: true },

  /** ① „can only be summoned by a Hero equipped with …\" */
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return true;
    return hatDreizack(engine, heldSeite(gs, pi, heroIdx), heroIdx);   // N3-03 (W24): Brettseite des uebernommenen Helden
  },

  /** ② Die Zusatzaktion steht nur, wenn die Kosten zahlbar sind. */
  inherentAction(gs, pi, heroIdx, engine) {
    if (!engine) return false;
    return ausruestungAm(engine, heldSeite(gs, pi, heroIdx), heroIdx).length > 0;   // Brettseite des übernommenen Helden
  },

  async paySummonCost(ctx) { return zahleKosten(ctx); },

  async beforeSummon(ctx) {
    const kosten = ctx._summonKosten || await zahleKosten(ctx);   // ohne `paySummonCost`-Lauf (Effekt-Beschwörung …) zahlt sie hier
    const gs = ctx._engine.gs, pi = ctx.cardOwner, ps = gs.players[pi];
    if (kosten.special) gs._summonModeUpgradedToInherent = pi;   // server.js gibt die Hauptaktion zurück
    if (kosten.hauptaktionVerbuchen) {
      if (!ps.heroesActedThisTurn) ps.heroesActedThisTurn = [];
      if (!ps.heroesActedThisTurn.includes(ctx.cardHeroIdx)) ps.heroesActedThisTurn.push(ctx.cardHeroIdx);
      if (gs.currentPhase === 3) await ctx._engine.advanceToPhase(pi, 4);
      ctx._engine.sync();
    }
    return true;
  },

  hooks: {
    /**
     * ③ Rueckholung statt Abgang. ★ 16.12.2026: Das Fenster öffnet VOR dem Vorab-Flug (`engine._abgangErsatzFenster`, Hook `onAbgangErsatz`): bei „Reclaim" fliegt das Artefakt gleich
     * vom Brett auf die Hand, sonst zur Ablage — statt erst zur Ablage zu fliegen und während der Frage wieder in seiner Zone zu stehen. `onCardLeaveZone` (unten) bleibt der Rückfall für
     * Wege ohne Vorab-Flug und überspringt, was schon gefragt wurde.
     */
    onAbgangErsatz: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const weg = ctx.leavingCard;
      if (!weg) return;
      if (engine._tridentPayingCost) return;       // eigene Kosten, s.o.
      if (ctx.fromZone !== 'support') return;
      const pi = ctx.cardOwner;
      if (ctx.toZone === 'hand' && (ctx.toOwner == null || ctx.toOwner === pi)) return;   // „except YOUR hand\" — die des Gegners zaehlt (Mine! Mine! Mine!)
      if (weg._returnToHand) return;               // schon jemand schneller

      // Der Spirit muss stehen und wirksam sein.
      if (!spiritSteht(engine, pi)) return;

      // Artefakt an einem Helden, den ICH kontrolliere.
      if (!rettbar(engine, pi, weg, ctx.fromOwner ?? weg.owner, ctx.fromHeroIdx ?? weg.heroIdx)) return;
      const ps = gs.players[pi];
      const gold = goldFuer(engine, weg);

      // Gehen mehrere gleichzeitig, gilt die erste Antwort (und ihr Abwurf) fuer alle — auch bei gleichzeitigen Fenstern (Fern), darum das Versprechen statt des Ergebnisses.
      const gruppe = engine._abgangGruppe && (engine._abgangGruppe.offen || engine._abgangGruppe.insts.includes(weg)) ? engine._abgangGruppe : null;
      if (gruppe) {
        gruppe.trident = gruppe.trident || {};
        gruppe.trident[pi] = gruppe.trident[pi] || rueckholungBezahlt(engine, pi, (gruppe.offen ? [weg] : gruppe.insts).filter(i => i === weg
          || (i.zone === 'support' && !i._returnToHand && rettbar(engine, pi, i, engine.physicalSide(i), i.heroIdx))), gruppe.offen);
        if (!(await gruppe.trident[pi])) return;
      } else if (!(await rueckholungBezahlt(engine, pi, [weg]))) return;

      // Ab hier laeuft es: Umleitung setzen und Gold gutschreiben.
      weg._returnToHand = true;
      if (ctx._ersatzFenster) weg._heimkehrFlug = weg._heimkehrFlug || 'ersatz';   // Fenster vor dem Flug: kein Vorab-Flug zur Ablage, der Flug geht gleich vom Brett auf die Hand (ohne Funken)
      // „and if you do, gain Gold": kann der Gegner die Rückkehr noch ersetzen (Vampire on Fire löscht die Karte), erst nach ihr und nur, wenn sie wirklich auf die Hand kam.
      const buchen = () => engine.actionGainGold(pi, gold, CARD_NAME);
      if (gold > 0 && engine._zugangsErsatzHoerer?.(pi)) engine.queuePostChainAction(async () => { if (weg.zone !== 'deleted' && !weg._ankhotaGeloescht) await buchen(); }, { gleichDanach: true });
      else if (gold > 0) await buchen();
      engine.log('trident_reclaim', {
        player: ps.username, card: weg.name, gold,
      });
      engine.sync();
    },
    onCardLeaveZone: async (ctx) => {
      if (ctx.leavingCard?._ersatzGefragt) return;   // das Fenster vor dem Flug hat schon gefragt
      return module.exports.hooks.onAbgangErsatz(ctx);
    },
  },
};
