const { getrageneStatus } = require('./_hooks');   // auch der stillgelegte Frost/Stun von Grand Inquisitor Karian
const { kreaturPlaetze } = require('./_hooks');
const { isSeat } = require('./_opp');   // N-Spieler: gültiger Sitzindex
const ZusatzaktionKosten = require('./_zusatzaktion-kosten-shared');   // Angebot in der Action Phase + CPU-Lernkanal
// ═══════════════════════════════════════════
//  CARD EFFECT: "Blue-Ice Dragon"
//  Creature (Destruction Magic + Summoning Magic, Lv3, Normal) —
//  250 HP, kein ATK.
//
//  EFFECT (per cards.json):
//   "You can only summon this Creature by
//    sacrificing 2 Creatures you control that were
//    not summoned this turn. You may summon this
//    Creature as an additional Action. You may once
//    per turn choose a target on the board. If it
//    is Frozen, deal 300 damage to it, otherwise
//    Freeze it for 2 turns. If you did not summon
//    this Creature as an additional Action by its
//    own effect, you may activate this effect the
//    turn this Creature was summoned."
//
//  ── ① Beschwörungskosten ──
//  GENAU 2 eigene Kreaturen, die NICHT in diesem
//  Zug beschworen wurden. Wichtig: der Sammler
//  `getSacrificableCreatures` filtert frische
//  Beschwörungen ABSICHTLICH nicht heraus (Opfern
//  ist gewollte Selbstentfernung, kein Zug der
//  Kreatur) — die Einschränkung dieses Kartentexts
//  muss also als eigener `filter` mitgegeben
//  werden, sonst wäre sie wirkungslos.
//
//  ── ② Beschwörungsart: frei ODER Haste ──
//  Zwei Wege, und der Spieler wählt:
//    · als zusätzliche Aktion (kostet keinen
//      Aktionsplatz) — dann KEIN Sofort-Effekt;
//    · regulär für eine Aktion — dann darf der
//      Effekt noch im selben Zug benutzt werden.
//  Der zweite Fall ist technisch "Haste": die
//  Engine sperrt Kreatureffekte im Beschwörungszug
//  über `inst.turnPlayed === gs.turn`, und genau
//  diese Sperre hebt `counters._hasHaste` auf.
//
//  Umgesetzt wie bei Big Gwen Guard: die Engine
//  entscheidet die Aktionskosten VOR `beforeSummon`,
//  deshalb meldet `inherentAction` nur dann "frei",
//  wenn der bezahlte Weg gar nicht offensteht
//  (Main Phase, oder Action Phase ohne freien
//  Aktionsplatz). Stehen beide Wege offen, gilt
//  zunächst der bezahlte, und `beforeSummon` fragt
//  nach; wählt der Spieler den freien Weg, hebt
//  `gs._summonModeUpgradedToInherent` die
//  Aktionsbuchung wieder auf.
//
//  Beschwörungen durch FREMDE Karten (Wiederbelebung,
//  Living Illusion, …) sind nicht "as an additional
//  Action by its own effect" — sie bekommen also
//  Haste. Deshalb ist Haste der Standard und wird
//  nur auf dem selbstgewählten Gratisweg unterdrückt.
//
//  Beschwört ein EFFEKT ihn (Salt Ray, Monster in a Bottle,
//  Pinta, Kasperov, …; `ctx._isNormalSummon !== true` bzw.
//  `ctx._alsZusatzaktion`), gibt es KEINE Rückfrage: ohne
//  weitere Aktionskosten, und er erleidet ganz normal
//  Summoning Sickness (kein Haste; Spielgestalter
//  14.12.2026, ersetzt Als Ruling 10.10.).
//
//  ── ③ Aktiv-Effekt (einmal pro Zug, Main Phase) ──
//  Ziel auf dem Feld wählen: ist es bereits Frozen,
//  300 Schaden — sonst Frozen für 2 Züge. Die
//  Einmal-pro-Zug-Sperre ist die Standard-HOPT der
//  Engine (`creature-effect:<instId>`); ein Abbruch
//  in der Zielwahl gibt sie über `return false`
//  wieder frei.
// ═══════════════════════════════════════════

const CARD_NAME = 'Blue-Ice Dragon';
const TRIBUTES = 2;
const FREEZE_TURNS = 2;
const FROZEN_DAMAGE = 300;

/**
 * Opferkosten. Als Funktion, weil der Filter den aktuellen Zug
 * braucht — ein Modul-Konstantenobjekt könnte `gs.turn` nicht sehen.
 * `showFilteredAsIneligible` lässt die in diesem Zug beschworenen
 * Kreaturen sichtbar, aber ausgegraut: man sieht auf einen Blick,
 * warum sie nicht zählen.
 */
function makeSacrificeSpec(engine) {
  const turn = engine?.gs?.turn || 0;
  return {
    minCount: TRIBUTES,
    maxCount: TRIBUTES,
    filter: (c) => c?.inst?.turnPlayed !== turn,
    showFilteredAsIneligible: true,
    title: CARD_NAME,
    description: `Sacrifice ${TRIBUTES} of your Creatures that were not summoned this turn.`,
    confirmLabel: '❄️ Sacrifice!',
    confirmClass: 'btn-danger',
    cancellable: true,
  };
}

/** Steht in der Action Phase noch ein Aktionsplatz zur Verfügung? */
function actionSlotAvailable(gs, pi, heroIdx, engine) {
  if (gs.currentPhase !== 3) return false;
  const ps = gs.players[pi];
  if (!ps) return false;
  if ((ps.heroesActedThisTurn || []).length === 0) return true;
  // ★ Spielgestalter 14.12.2026 („second Action"): Bonus-Platz nur über `engine.bonusPlatzFuer` (zweite Aktion offen, nicht unter Duigno/Mission gesperrt).
  return !!engine?.bonusPlatzFuer?.(pi, heroIdx);
}

/** Ist der GRATIS-Weg der einzig mögliche? Dann entfällt die Rückfrage. */
function freeSummonForced(gs, pi, heroIdx, engine) {
  if (engine.zusatzaktionVonAussen(pi, heroIdx, engine._getCardDB()[CARD_NAME], { heroOwner: engine.heldSeiteFuer(pi, heroIdx) })) return false;   // der Hero schenkt die Aktion (Maho)
  const isMainPhase = gs.currentPhase === 2 || gs.currentPhase === 4;
  if (isMainPhase) return true;
  return !actionSlotAvailable(gs, pi, heroIdx, engine);
}

/** Kann dieser Held Blue-Ice Dragon überhaupt beschwören (lebt,
 *  erfüllt die Stufenanforderung)? */
// Styx 28.9.: geliehene Helden der Gegenspalte — `heroOwner` = physische
// Seite des Helden (fehlt → pi); nur Helden, die `pi` kontrolliert.
function heroCanSummonHere(engine, pi, heroIdx, heroOwner = pi) {
  const hero = engine.gs.players[heroOwner]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  if (engine.heroSideOf(heroOwner, hero) !== pi) return false;
  const cd = engine._getCardDB()[CARD_NAME];
  if (heroOwner === pi) return engine.heroMeetsLevelReq(pi, heroIdx, cd);
  return engine.heroMeetsLevelReq(heroOwner, heroIdx, cd, { levelSourcePi: pi });
}

/**
 * Opfer-Spec fuer einen Wurf auf einen belegten Platz des Helden
 * (`heroOwner`, `heroIdx`, `slotIdx`).
 * ★ W19a (Al, 19.10.2026): „Es ist jede Zone ein Ziel, die durch Opfern für die Beschwörung leer wird. Wählt man eine Zone mit 2 Creatures
 * darin, müssen beide geopfert werden, bei mehr Creatures als benötigten Opfern ist eine Zone nicht viable." Alle Insassen der Zielzone sind
 * Pflicht-Opfer (`requiredInstIds`, `engine.zoneInsassen`); die übrigen Opfer sind frei. Löst die W17a-Regel „Alice-Stapel kein Ziel" ab
 * (vorher: „mindestens ein Opfer von diesem Helden", Stapel-Insassen zählten nicht).
 */
function fullDropSpec(engine, pi, heroIdx, heroOwner = pi, slotIdx = null) {
  const base = makeSacrificeSpec(engine);
  const ids = slotIdx != null ? engine.zoneInsassen(heroOwner, heroIdx, slotIdx).map(c => c.id) : [];
  return ids.length > 0 ? { ...base, requiredInstIds: ids } : base;
}

/**
 * Belegte Support-Plätze, auf die Blue-Ice geworfen werden darf.
 *
 * Nur bei Helden, deren Zonen KOMPLETT voll sind und bei denen ein
 * gültiger Tribut steht — nur dann wird durch das Opfern dort auch
 * wirklich ein Platz frei. Hat der Held noch etwas frei, läuft die
 * Beschwörung ganz normal über den leeren Platz.
 *
 * EINE Quelle für drei Verbraucher (`getBouncePlacementTargets` für die
 * Hervorhebung im Client, `canPlaceOnOccupiedSlot` für die Annahme des
 * Wurfs auf dem Server, `canBypassFreeZoneRequirement` für die
 * Handkarten-Eignung) — sonst leuchten Plätze auf, die der Server
 * anschließend ablehnt.
 */
// Styx 28.9.: geliehene Helden der Gegenspalte — alle Helden, die `pi`
// kontrolliert (auch auf der Gegenspalte), `owner` = physische Seite, nur
// gesetzt, wenn ≠ pi. Eigene, vom Gegner kontrollierte Helden fallen raus.
function occupiedDropSlots(gs, pi, engine) {
  const ps = gs.players[pi];
  if (!ps) return [];
  const out = [];
  const helden = typeof engine.heroesControlledBy === 'function'
    ? engine.heroesControlledBy(pi)
    : (ps.heroes || []).map((hero, heroIdx) => ({ physOwner: pi, heroIdx, hero }));
  for (const { physOwner, heroIdx: hi } of helden) {
    const zones = gs.players[physOwner]?.supportZones?.[hi] || [];
    const slots = kreaturPlaetze(zones);
    if (slots.some(z => (zones[z] || []).length === 0)) continue;   // hat noch Platz
    if (!heroCanSummonHere(engine, pi, hi, physOwner)) continue;
    for (const z of slots) {
      if ((zones[z] || []).length === 0) continue;
      // W19a (Al, 19.10.2026): die Zone ist ein Ziel, wenn die 2 Opfer sie ganz leeren koennen (Insassen <= 2, alle opferbar).
      if (!engine.zoneLeerbarDurchOpfer(pi, physOwner, hi, z, makeSacrificeSpec(engine))) continue;
      out.push(physOwner !== pi ? { heroIdx: hi, slotIdx: z, owner: physOwner } : { heroIdx: hi, slotIdx: z });
    }
  }
  return out;
}

/** Ist dieses Ziel gerade eingefroren? */
function targetIsFrozen(engine, target) {
  if (!target) return false;
  if (target.type === 'hero') {
    const hero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
    return !!getrageneStatus(hero).frozen;
  }
  const inst = target.cardInstance;
  return !!inst?.counters?.frozen;
}

/**
 * KOSTEN: die Opfer (bei einem Wurf auf einen belegten Platz mindestens eines vom Beschwörer-Helden). `false` = abgebrochen.
 * Eine Stelle für `paySummonCost` (vor dem Reaktionsfenster) und den Fallback in `beforeSummon`.
 */
async function zahleOpfer(ctx, allFullDrop, req = null) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  const heroOwner = (isSeat(gs, ctx.cardHeroOwner)) ? ctx.cardHeroOwner : pi;
  const base = makeSacrificeSpec(engine);
  const slotIdx = (req || gs.players[pi]?._requestedBouncePlaceSlot)?.slotIdx ?? null;
  const spec = allFullDrop
    ? {
        ...fullDropSpec(engine, pi, heroIdx, heroOwner, slotIdx),
        description: `${base.description} The Creature(s) in the targeted Support Zone must be among them.`,
      }
    : base;
  return !!(await engine.resolveSacrificeCost(ctx, spec));
}

module.exports = {
  moatIgnoriert: true,   // Jungle Moat: `onPlay` ist hier kein Einsatz-Effekt (Beschwörungsort, Beschränkung oder Dauerwirkung)
  bypassStatusFilterOnPlay: true,   // Dauerstempel (Haste): negiert beschworen gilt er, sobald die Negation endet
  // ★ Spielgestalter 14.12.2026: die Wahl „Additional Action / Use your Action" bleibt auch als erste Aktion der Action Phase.
  freiwilligeZusatzaktion: true,
  // Vertrag fuer Effekte, die eine Creature mit Opferkosten in einen BELEGTEN Platz beschwoeren (Pinta): die
  // Kostenbeschreibung, wie `resolveSacrificeCost` sie versteht. Mit `requiredInstIds` fragt der Effekt per
  // `engine.canSatisfySacrifice`, ob die Creature in einer bestimmten Zone als Opfer taugt.
  summonSacrificeSpec: (engine) => makeSacrificeSpec(engine),

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  creatureEffect: true,

  // Handkarten-Gate der Engine (getSummonBlocked) und Fremdbeschwörungen
  // (engine.isCreatureSummonable) fragen hier nach.
  canSummon(ctx) {
    const engine = ctx._engine;
    return engine.canSatisfySacrifice(ctx.cardOwner, makeSacrificeSpec(engine));
  },

  // Nur dann von sich aus "zusätzliche Aktion", wenn der bezahlte Weg
  // ohnehin nicht offensteht — sonst entscheidet der Spieler in
  // `beforeSummon` (siehe Kopfkommentar).
  inherentAction(gs, pi, heroIdx, engine) {
    if (!engine) return false;
    if (!engine.canSatisfySacrifice(pi, makeSacrificeSpec(engine))) return false;
    return freeSummonForced(gs, pi, heroIdx, engine);
  },

  // Volle Zonen: die beiden Opfer machen ja gerade Platz. Ein Held mit
  // komplett belegten Zonen bleibt sonst als Beschwörer gesperrt,
  // obwohl das Opfern dort genau den nötigen Platz schafft.
  // Styx 28.9.: geliehene Helden der Gegenspalte — gefragt wird nur fuer
  // Helden der eigenen Spalte, also nur eigene Plaetze.
  requiresActiveCaster: true,   // geopfert und BESCHWOREN, nicht platziert: der Hero muss handeln können (Frozen, Stunned, Bound, besiegt sperren)
  canBypassFreeZoneRequirement: (gs, pi, heroIdx, cardData, engine) =>
    occupiedDropSlots(gs, pi, engine).some(sl => sl.heroIdx === heroIdx && (sl.owner ?? pi) === pi),

  // Damit der Client die belegten Plätze auch ANZEIGT und den Wurf
  // zulässt. Ohne diese Liste leuchten bei Kreatur-Zügen ausschließlich
  // LEERE Plätze auf (siehe `isDragValidZone` in app-board.jsx) — der
  // volle Held war damit gar nicht anwählbar, obwohl Server und
  // Kartenlogik den Wurf akzeptiert hätten. Genau das war der Fehler.
  getBouncePlacementTargets: (gs, pi, engine) => occupiedDropSlots(gs, pi, engine),

  // Serverseitige Annahme des Wurfs auf einen belegten Platz. Muss
  // exakt dieselbe Liste benutzen wie die Hervorhebung.
  // Styx 28.9.: geliehene Helden der Gegenspalte — `heroOwner` = physische Seite.
  canPlaceOnOccupiedSlot: (gs, pi, heroIdx, slotIdx, engine, heroOwner = pi) =>
    occupiedDropSlots(gs, pi, engine)
      .some(sl => sl.heroIdx === heroIdx && sl.slotIdx === slotIdx && (sl.owner ?? pi) === heroOwner),

  /**
   * Opfer bezahlen, dann die Beschwörungsart klären.
   *
   * Reihenfolge mit Absicht: erst die Kosten. Bricht der Spieler die
   * Opferwahl ab, ist die Beschwörung ganz vom Tisch und es kann kein
   * Umschaltmerker zurückbleiben.
   */
  // ★ W4b (Al, Welle 4): die Opfer sind KOSTEN der Beschwörung und werden VOR dem Reaktionsfenster bezahlt
  // (`paySummonCost`, Engine `_payCreatureSummonCost`); wird die Beschwörung danach komplett negiert (Off Duty …),
  // bleiben sie geopfert. `beforeSummon` klärt danach nur noch Beschwörungsart und Platzierung (`ctx._summonKosten`);
  // ohne `paySummonCost` (Effekt-Beschwörungen u. ä.) zahlt es wie früher selbst.
  async paySummonCost(ctx) {
    const ps = ctx._engine.gs.players[ctx.cardOwner];
    const allFullDrop = !!ps?._requestedBouncePlaceSlot;   // bleibt gesetzt: `beforeSummon` liest es aus den Kosten-Daten
    const req = ps?._requestedBouncePlaceSlot || null;
    return (await zahleOpfer(ctx, allFullDrop, req)) ? { allFullDrop, req } : false;
  },

  async beforeSummon(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    const heroIdx = ctx.cardHeroIdx;
    // Styx 28.9.: geliehene Helden der Gegenspalte — physische Seite des
    // Zielhelden (fehlt → pi). Opfer/Kosten zahlt weiterhin `pi`.
    const heroOwner = (isSeat(gs, ctx.cardHeroOwner)) ? ctx.cardHeroOwner : pi;

    // Wurf auf einen belegten Platz -> mind. ein Opfer muss von diesem
    // Helden kommen, sonst wird dort kein Platz frei.
    const pre = ctx._summonKosten;   // W4b: Opfer schon vor dem Reaktionsfenster bezahlt
    const allFullDrop = pre ? !!pre.allFullDrop : !!ps?._requestedBouncePlaceSlot;
    const reqSlot = (pre ? pre.req : ps?._requestedBouncePlaceSlot) || null;   // W19a: die gewaehlte Zielzone
    if (ps?._requestedBouncePlaceSlot) delete ps._requestedBouncePlaceSlot;

    if (!pre && !(await zahleOpfer(ctx, allFullDrop, reqSlot))) return false;

    // ── Beschwörungsart ──
    // `ctx.isInherentAction` ist bereits true, wenn der Gratisweg
    // erzwungen war; dann gibt es nichts zu fragen.
    // Beschwört ein EFFEKT ihn (Salt Ray, Monster in a Bottle, Pinta, Kasperov, Ushabti … — erkennbar daran, dass es KEINE vom Spieler
    // angestoßene Beschwörung ist: `ctx._isNormalSummon !== true`, oder `ctx._alsZusatzaktion`), gibt es keine Wahl: die Beschwörung kostet
    // keine weitere Aktion (der Effekt hat sie schon bezahlt bzw. braucht keine) und zählt NICHT als „by its own effect" gewählt —
    // also KEINE Rückfrage, und er erleidet ganz normal Summoning Sickness (kein Haste, kein Effekt im Beschwörungszug).
    // (Spielgestalter 14.12.2026; ersetzt Als Ruling 10.10., nach dem Pinta/Kasperov-Beschwörungen Haste bekamen.)
    const durchEffekt = !!ctx._alsZusatzaktion || ctx._isNormalSummon !== true;
    let freeSummon = durchEffekt || !!ctx.isInherentAction;
    // ★ Spielgestalter 14.12.2026 („das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind"): auch als erste Aktion der
    // Action Phase („Hauptaktion zuerst") — „Additional Action" spart die Hauptaktion (`freiwilligeZusatzaktion`). Bezahlt dort eine Gewährung/Bonusaktion
    // oder sperrt Duigno Zusatzaktionen, gibt es keine Wahl (`ZusatzaktionKosten.angebotGilt`); außerhalb der Action Phase wie bisher.
    if (!freeSummon && ZusatzaktionKosten.angebotGilt(engine, pi, heroIdx, CARD_NAME)) {
      const choice = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `How do you want to summon ${CARD_NAME}?`,
        showCard: CARD_NAME,
        confirmLabel: '❄️ Additional Action (no effect this turn)',
        cancelLabel: engine.spielBezahlung(pi, CARD_NAME)?.held ? '⚔️ Use this Hero\'s free summon (may use its effect this turn)' : '⚔️ Use your Action (may use its effect this turn)',
        cancellable: true,
        gerrymanderEligible: false,   // die Art der Action bestimmt immer der Beschwörer (Entscheidung 173)
        // CPU-Lernkanal: der Preis ist Tempo (kein Effekt im Beschwörungszug).
        ...ZusatzaktionKosten.promptFelder(engine, pi, { karte: CARD_NAME, art: 'nachteil', was: 'tempo' }),
      });
      // `cancelled` heißt hier "zweite Beschriftung gewählt", nicht
      // "abgebrochen" — der Abbruchweg ist bereits durch die Opferwahl
      // gelaufen.
      if (choice && !choice.cancelled) {
        gs._summonModeUpgradedToInherent = pi;
        freeSummon = true;
      }
    }
    // Von `onPlay` gelesen und dort sofort wieder entfernt.
    ps._blueIceFreeSummon = freeSummon;

    if (allFullDrop) {
      const supZones = gs.players[heroOwner]?.supportZones?.[heroIdx] || [];
      // W19a: die gewaehlte Zielzone ist durch die Pflicht-Opfer leer - dort landet die Karte (sonst der erste freie Platz).
      // ★ Al 18.12.2026 (Alice-Teilung): die gewählte Zone, wenn sie frei ist oder nur gleichnamige Drachen hält; sonst erst eine geteilte Zone
      // desselben Helden, dann die erste leere (W63a). `actionPlaceCreature` stapelt in eine teilbare Zone.
      const freedSlot = require('./_alice-shared').ausweichPlatz(engine, heroOwner, heroIdx, reqSlot ? reqSlot.slotIdx : -1, CARD_NAME, pi);
      if (freedSlot < 0) return false;
      await engine.actionPlaceCreature(CARD_NAME, pi, heroIdx, freedSlot, {
        source: 'external', sourceName: CARD_NAME, fireHooks: true,
        ...(heroOwner !== pi ? { heldSeite: heroOwner } : {}),
      });
      ps._placementConsumedByCard = CARD_NAME;
    }

    return true;
  },

  /**
   * Der Aktiv-Effekt. Frei (kein Aktionsplatz), Main Phase, einmal je
   * Zug — alles Standardverhalten von `creatureEffect`.
   */
  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const inst = ctx.card;

    const target = await ctx.promptDamageTarget({
      side: 'any',
      types: ['hero', 'creature'],
      damageType: 'creature',
      baseDamage: FROZEN_DAMAGE,
      schadetZiel: (t) => targetIsFrozen(engine, t),   // sonst nur Freeze: kein Angebot für Bamboo Shield & Co.
      title: CARD_NAME,
        // Statusangabe fuer den LERNKANAL (Als Vorgabe 9.8.): diese Karte
        // traegt Schaden UND Status. Das Ziel-Gate filtert deshalb NICHT —
        // `classifyTargetTags` stempelt stattdessen `stat:sticks` bzw.
        // `stat:blocked`, damit `targetPriors` je Karte lernt, wie stark
        // das Haften die Schadens-Rangfolge verschiebt.
        appliesStatus: 'frozen',
      description: `Choose a target. If it is Frozen, deal ${FROZEN_DAMAGE} damage — otherwise Freeze it for ${FREEZE_TURNS} turns.`,
      confirmLabel: '❄️ Choose!',
      confirmClass: 'btn-info',
      cancellable: true,
    });
    // Abbruch: `false` lässt die Einmal-pro-Zug-Sperre ungestempelt.
    if (!target) return false;

    const tgtZoneSlot = target.type === 'hero' ? -1 : target.slotIdx;
    const frozen = targetIsFrozen(engine, target);

    engine._broadcastEvent('play_zone_animation', {
      type: frozen ? 'blue_ice_flames' : 'biseria_ice_engulf',
      owner: target.owner, heroIdx: target.heroIdx, zoneSlot: tgtZoneSlot,
    });
    // Warten, bis die Flammen zusammenschlagen bzw. das Eis geschlossen
    // ist — der Schaden soll auf dem Einschlag liegen, nicht davor.
    await engine._delay(frozen ? 780 : 900);

    if (frozen) {
      // Bereits eingefroren -> zerschmettern.
      if (target.type === 'hero') {
        const hero = gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (hero && hero.hp > 0) await ctx.dealDamage(hero, FROZEN_DAMAGE, 'creature');
      } else if (target.cardInstance) {
        await engine.actionDealCreatureDamage(
          { name: CARD_NAME, owner: pi, heroIdx: inst.heroIdx },
          target.cardInstance, FROZEN_DAMAGE, 'creature',
          { sourceOwner: pi, canBeNegated: true },
        );
      }
      engine.log('blue_ice_shatter', {
        player: gs.players[pi]?.username, target: target.cardName, damage: FROZEN_DAMAGE,
      });
    } else {
      // Noch nicht eingefroren -> einfrieren.
      if (target.type === 'hero') {
        const hero = gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (hero && hero.hp > 0) {
          await engine.addHeroStatus(target.owner, target.heroIdx, 'frozen', {
            duration: FREEZE_TURNS, appliedBy: pi,
          });
        }
      } else if (target.cardInstance) {
        await engine.applyCreatureStatus(target.cardInstance, 'frozen', {
          sourceOwner: pi, duration: FREEZE_TURNS, source: CARD_NAME,
        });
      }
      engine.log('blue_ice_freeze', {
        player: gs.players[pi]?.username, target: target.cardName, duration: FREEZE_TURNS,
      });
    }

    engine.sync();
    return true;
  },

  hooks: {
    /**
     * Haste stempeln, sofern NICHT über den eigenen Gratisweg
     * beschworen. Effekt-Beschwörungen setzen den Merker in `beforeSummon`
     * (kein Haste). Steht kein Merker (Weg ohne `beforeSummon`, z. B.
     * Platzieren), gilt der Standard: Haste.
     */
    onPlay: (ctx) => {
      // NUR beim eigenen Beschwoeren. Die Engine setzt am Summon-Pfad
      // ohnehin `_onlyCard` (_engine.js ~Z. 8540), der Hook erreicht also
      // schon nur diese Karte — der Riegel ist ein Guertel zum
      // Hosentraeger und haelt die Absicht sichtbar, falls je ein
      // Beschwoerungsweg ohne `_onlyCard` dazukommt. Kanonisches Muster,
      // siehe acid-rain.js / berserk.js.
      if (ctx.playedCard?.id !== ctx.card?.id) return;
      const engine = ctx._engine;
      const inst = ctx.card;
      const ps = engine.gs.players[ctx.cardOwner];
      const usedFreeSummon = !!ps?._blueIceFreeSummon;
      if (ps) delete ps._blueIceFreeSummon;
      if (usedFreeSummon || !inst) return;
      if (!inst.counters) inst.counters = {};
      inst.counters._hasHaste = true;
      engine.log('blue_ice_haste', {
        player: ps?.username,
        note: 'summoned with an Action — effect usable this turn',
      });
    },
  },
};
