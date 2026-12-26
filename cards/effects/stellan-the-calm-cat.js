// ═══════════════════════════════════════════
//  CARD EFFECT: "Stellan, the Calm Cat"
//  Hero (400 HP, 40 ATK — Leadership + Support Magic)
//
//  Trigger — ONCE PER TURN, when either:
//    (a) Stellan takes any damage (any source, any
//        type — creature damage, spell damage,
//        poison / burn ticks, etc. The card text
//        does NOT require the damage to be from an
//        opponent; self-inflicted status damage
//        counts.)
//    (b) Stellan is affected by an opponent's card
//        or effect.
//
//  ★ Als Ruling (Al 26.10.): „Nein, Stellan soll auch
//  auslösen, wenn *irgendeine* gegnerische Karte ihn
//  beeinflusst, egal, ob Schaden, Status oder
//  sonstwas." Früher zählte (b) nur einen vom Gegner
//  gesetzten NEGATIVEN Status (Proxy). Jetzt, wie bei
//  Charm of Balance / The Stormblade (`_affected-shared`:
//  Quelle ist Pflicht), jeder Weg, auf dem eine
//  GEGNER-Quelle erkennbar ist:
//    • Schaden (jeder Quelle, s. (a));
//    • „defeat it" des Gegners (`onHeroDefeatedWithoutDamage`:
//      Off with His Head!, Kohta, Hand of Death);
//    • Heilung (`afterHeal`) und Buff (`afterBuff`) des Gegners;
//    • HP-Setzen durch den Gegner (`afterHeroHpSet`: Voodoo
//      Curse, Phoenix Bombardment, Paraseed Zombie …);
//    • Status (`onStatusApplied`): jeder vom Gegner gesetzte
//      Status — auch ein positiver; ohne erkennbare Quelle
//      wie bisher nur ein negativer;
//    • Status, den der Gegner von ihm HEILT oder entfernt
//      (Juice), ATK oder max HP, die der Gegner ändert, auch
//      nach oben (Chaorc Pyre Grill Master, Rioting Village),
//      Verbindungen (Deepsea Siren, Hook-Up Haunting,
//      Alliance): `afterHeroAffected` (Entscheidungen 221, 222,
//      227, Spielgestalter 26.12.2026: „Wenn ein gegnerischer
//      Effekt etwas an Stellan tut, reicht das schon");
//    • Kontrolle: der Gegner übernimmt ihn (`onTakeControl`) —
//      der Auslöser gehört dem Spieler, dem er genommen wird
//      (Entscheidung 222; „affected" gilt vor dem Wechsel, wie 85);
//    • Anhängsel/Ausrüstung, die der Gegner an Stellan
//      anlegt oder UMHÄNGT (`onEquipGained`, Anleger =
//      Gegner: Curse, Overheal Shock, Future Tech Control
//      Device …). NICHT, was ihm nur eine Ausrüstung oder
//      ein Anhängsel WEGNIMMT (Mine! Mine! Mine!, Sun Beam,
//      Disarm …): dann ist die Karte betroffen, nicht der
//      Hero (Nr. 132, Spielgestalter 25.12.2026);
//    • Abilities genommen/vertauscht, ATK gesperrt durch eine
//      Karte, die den HERO wählt (`afterHeroAffected`: Memory
//      Wipe, Magic Amethyst …; nicht Rain of Death und Divine
//      Gift of Forgetting, Entscheidungen 91, 131).
//  NICHT: bloße Zielwahl ohne Wirkung am Hero (Dangerous
//  Knowledge), die Wahl EINER Ability (kein Effekt auf den
//  Helden), Kreaturen, die der Gegner in Stellans Zonen
//  setzt (Elusive Hind, Plant Golem) und die am Hero selbst
//  nichts ändern (anders Mummy Token, Piggyfied Hero).
//
//  Effect — the controller picks ONE of:
//    • "Up to 3 level-0 Creatures with DIFFERENT
//       names from hand" — each placed into one of
//       Stellan's free Support Zones.
//    • "1 level-0 Creature from deck" — placed
//       into Stellan's first free Support Zone.
//
//  HOPT semantics — the once-per-turn counter is
//  RESERVED on entry (so a second trigger inside
//  the same effect's animation window can't slip
//  through) but REFUNDED if the player cancels at
//  any prompt or picks nothing. Reset on
//  onTurnStart. Negiert der Gegner die Platzierung (Off
//  Duty), ist der Effekt benutzt: KEINE Rückgabe.
//
//  Welle 10 (Q47): Platzierungen zaehlen als Beschwoerung
//  (`actionPlaceCreature` zaehlt immer, `countAsSummon` wird
//  nicht mehr gelesen) — auch Stellans.
// ═══════════════════════════════════════════

const { heldenSperreFrei, heldenSperreFreigeben, heldenSperreSetzen } = require('./_hero-hopt-shared');   // v1275: Heldensperre pro Spieler (Ruling 22.9.)
const { hasCardType, isSummonablePileCreature, STATUS_EFFECTS, kreaturZonenZahl, jeNameEinmal } = require('./_hooks');
const { pickAusQuellen } = require('./_source-pick-shared');
const { getroffenVon } = require('./_affected-shared');   // Als Ruling (Al 26.10.): „affected by an opponent's card or effect" — gemeinsamer Helfer (Quelle ist Pflicht)

const CARD_NAME   = 'Stellan, the Calm Cat';
const HOPT_KEY    = 'stellanTriggeredThisTurn';
const MAX_FROM_HAND = 3;

/** Hat ein GEGNER diesen Stellan über Heilung/Buff getroffen? (`_affected-shared.getroffenVon`, Kontrolleur = `cardOwner`, Brettseite = `cardOriginalOwner`.) */
function vomGegnerGetroffen(art, ctx) {
  return getroffenVon(art, ctx, ctx.cardOriginalOwner, ctx.card.heroIdx, ctx.cardOwner) != null;
}

/** The once-per-turn gate lives on Stellan's card-instance counters. */
// ★ v1275 (Als Ruling 22.9.): die Einmal-Sperre haengt am SPIELER, nicht
// an der Karteninstanz — so teilen sich zwei Traeger desselben Effekts
// (Pseudonia + wiederbelebtes Original) den einen Ausloeser. Zugstempel
// statt Zuruecksetzen zu Zugbeginn (`_hero-hopt-shared.js`).
function alreadyTriggered(ctx) {
  return !heldenSperreFrei(ctx._engine.gs, HOPT_KEY, ctx.cardOwner);
}
function markTriggered(ctx) {
  heldenSperreSetzen(ctx._engine.gs, HOPT_KEY, ctx.cardOwner);
}
function refundTrigger(ctx) {
  heldenSperreFreigeben(ctx._engine.gs, HOPT_KEY, ctx.cardOwner);
}

/** Derselbe Hook-Kontext, gelesen für einen anderen Spieler (Hand, Deck, Einmal-Sperre). */
function fuerSpieler(ctx, pi) {
  return pi === ctx.cardOwner ? ctx : Object.create(ctx, { cardOwner: { value: pi } });
}

/** Free Support Zone indices on Stellan's hero slot. */
function freeStellanSlots(ps, heroIdx) {
  const zones = ps.supportZones?.[heroIdx] || [[], [], []];
  const out = [];
  for (let z = 0; z < kreaturZonenZahl(zones); z++) {
    if ((zones[z] || []).length === 0) out.push(z);
  }
  return out;
}

/**
 * ★ W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Platzierungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): Stellans Zonen fuer `name` —
 * freie, und mit Alice-Teilung des Kontrolleurs die Zone einer GLEICHNAMIGEN Creature (geteilte zuerst). `engine.beschwoerZonenFuer`.
 */
function zonenFuer(engine, pi, feld, heroIdx, name, platzAus = 'hand') {
  return engine.beschwoerZonenFuer(pi, name, { seite: feld, heroIdx, nurBasis: true, namedHeroesOnly: true, platzAus });   // Platzier-Regel (`engine.platzierbar`): Beschränkungen und Pflichtkosten der Creature gelten
}

/**
 * Deduplicated list of Level-0 Creature card names in `source` (hand or
 * mainDeck), where "Level 0" is the EFFECTIVE level after board-wide
 * reductions — not just the raw `level` field on the card. A Lv1 Elven
 * Creature with one Forager on the same side qualifies because Forager's
 * `reduceCardLevel` hook walks through `_applyCardLevelReductions` and
 * drops the effective level to 0. Raw Lv0 creatures obviously still
 * qualify.
 *
 * The ability-based `reduceSpellLevel` path (Mana Mining, etc.) is NOT
 * considered — it only affects Spells, and we're filtering Creatures.
 */
function levelZeroCreatureNames(engine, playerIdx, source) {
  const cardDB = engine._getCardDB();
  const seen = new Set();
  const result = [];
  for (const cn of (source || [])) {
    if (seen.has(cn)) continue;
    const cd = cardDB[cn];
    if (!cd || !isSummonablePileCreature(cd, cn)) continue;   // Pool zum Beschwoeren: keine Artifact Creatures (Als Ruling 9.10.)
    const raw = cd.level || 0; // stufe-ok: Kreatur, kein Spell (Level-0-Kreaturen)
    // Fast path: already Lv0 on the card face, no walk needed.
    if (raw === 0 && source === engine.gs.players[playerIdx]?.mainDeck) { seen.add(cn); result.push(cn); continue; }   // auf der Hand kann sie höher stehen (Inconspicuous Lawn Gnome)
    const reduced = engine.kreaturStufeIn(playerIdx, cn, source === engine.gs.players[playerIdx]?.mainDeck ? 'deck' : 'hand');
    if (reduced === 0) { seen.add(cn); result.push(cn); }
  }
  return result;
}

/**
 * Count copies of `cardName` in `arr` — used to populate the cardGallery
 * `count` badges in the deck picker.
 */
function countCopies(arr, cardName) {
  let n = 0;
  for (const c of (arr || [])) if (c === cardName) n++;
  return n;
}

async function runStellanEffect(ctx) {
  const engine  = ctx._engine;
  const gs      = engine.gs;
  const pi      = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  const ps      = gs.players[pi];
  if (!ps) return false;
  // Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden —
  // Stellans Support Zones stehen in `feld`, Hand/Deck/Prompts bei `pi`.
  const feld    = ctx.cardHeroOwner ?? pi;
  const fs      = gs.players[feld] || ps;
  const seitenOpt = feld !== pi ? { heldSeite: feld } : {};

  // Bail paths that mean "no placement possible right now" — these still
  // consume the trigger (refund on cancel only, not on no-legal-target).
  if (ps.summonLocked) return false;
  const freeSlots = freeStellanSlots(fs, heroIdx);
  const teilt = require('./_alice-shared').sharingActive(gs, pi);   // W63a: Alice-Teilung — die Zahl freier Zonen begrenzt dann nicht mehr
  // W63a: nur Namen, fuer die Stellan eine Zone hat (frei oder geteilt)
  const handEligible = levelZeroCreatureNames(engine, pi, engine.handUndVorratListe(pi)).filter(cn => zonenFuer(engine, pi, feld, heroIdx, cn).length > 0);
  // Knight of Kings [B]: aus dem Deck geht nichts — dann nur die Hand (oder keine Frage)
  const deckEligible = levelZeroCreatureNames(engine, pi, require('./_pfad-shared').deckAusgangGesperrt(engine, pi) ? [] : ps.mainDeck).filter(cn => zonenFuer(engine, pi, feld, heroIdx, cn, 'deck').length > 0);
  if (freeSlots.length === 0 && !teilt) return false;
  if (handEligible.length === 0 && deckEligible.length === 0) return false;

  // ── EIN Picker für Hand UND Deck (CARD_API „Mehrere Quellen = ein Picker") ──
  // Gleiche Galerie wie bisher (Mehrfachwahl), aber mit den Karten beider Quellen und ihrem Herkunfts-Abzeichen (HAND / DECK). Quellensperre: wählt man eine Karte aus dem Deck,
  // ist alles andere ausgegraut (es bleibt bei EINER); wählt man eine aus der Hand, ist das Deck ausgegraut und man darf bis zu `handCap` Karten aus der Hand nehmen.
  const handCap = Math.min(MAX_FROM_HAND, teilt ? MAX_FROM_HAND : freeSlots.length, jeNameEinmal(handEligible).length);
  const wahl = await pickAusQuellen(engine, pi, {
    cards: [
      ...handEligible.map(cn => ({ name: cn, source: 'hand' })),
      ...deckEligible.slice().sort((x, y) => x.localeCompare(y)).map(cn => ({ name: cn, source: 'deck', count: countCopies(ps.mainDeck, cn) })),
    ],
    maxJeQuelle: { ...(handEligible.length > 0 ? { hand: handCap } : {}), ...(deckEligible.length > 0 ? { deck: 1 } : {}) },
    title: CARD_NAME, verschiedeneNamen: true,
    description: `${[
      handCap > 1 ? `Choose up to ${handCap} Level 0 Creatures with different names from your hand` : handCap === 1 ? 'Choose 1 Level 0 Creature from your hand' : '',
      deckEligible.length === 0 ? '' : handCap > 0 ? ' — or 1 from your deck —' : 'Choose 1 Level 0 Creature from your deck',
    ].join('')} to summon onto ${CARD_NAME}.`,
    confirmLabel: '✨ Summon!',
    confirmClass: 'btn-success',
  });
  if (!wahl) return false;
  const source = wahl.source;

  if (source === 'hand') {
    const chosen = wahl.names;

    // Re-snapshot the free slot list — nothing has mutated state between the
    // earlier read and here (prompts are pure), but we want the freshest
    // view in case a future hook interleaves something.
    let placed = 0, negiert = false;
    for (let i = 0; i < chosen.length; i++) {
      const cardName = chosen[i];
      // Re-verify the card is still in hand — a prior placement's onPlay
      // could have moved cards around, which would invalidate our
      // pre-computed list.
      if (!engine._rxQuelleFuer(ps, cardName)) continue;   // Hand oder Crestinas Vorrat
      // W63a: Zone je Karte, frisch gefragt — geteilte Zone (Alice) zuerst, dann die erste freie (eine eben belegte Zone faellt weg).
      const zielZone = zonenFuer(engine, pi, feld, heroIdx, cardName)[0];
      if (!zielZone) continue;
      const res = await engine.heldPlatziert(feld, heroIdx, () => engine.actionPlaceCreature(cardName, pi, heroIdx, zielZone.slotIdx, {
        source: 'hand',
        sourceName: CARD_NAME,
        countAsSummon: false,
        animationType: 'summon',
        beiNegation: () => { negiert = true; },   // Off Duty: der Effekt ist benutzt
        ...seitenOpt,
      }));
      if (res?.inst) placed++;
    }
    if (placed === 0) return negiert;
    engine.log('stellan_trigger_hand', { player: ps.username, placed });
    engine.sync();
    return true;
  }

  // ── Deck path ──
  const chosenName = wahl.names[0];
  const _taken_deckIdx = await engine.deckEntnahme(ps,  chosenName, { source: CARD_NAME });   // v820: Stapel-Schicht
  if (!_taken_deckIdx) return false;

  const slot = zonenFuer(engine, pi, feld, heroIdx, chosenName)[0]?.slotIdx;   // W63a: geteilte Zone (Alice) zuerst, dann die erste freie
  if (slot == null) {
    // Race: all slots filled between the free-slot check and here. Refund
    // the deck card so we don't silently eat it.
    engine.returnToPile(ps, 'deck', chosenName);
    engine.shuffleDeck(pi, 'main');
    return false;
  }
  const summonRes = await engine.heldPlatziert(feld, heroIdx, () => engine.summonCreatureWithHooks(chosenName, feld, heroIdx, slot, {
    source: CARD_NAME,
    ...(feld !== pi ? { controller: pi } : {}),   // Kontrolle statt Seite (Styx 28.9.)
    countAsSummon: false,
    isPlacement: true,
    hookExtras: { _summonedBy: CARD_NAME, ...engine.deckHookExtras() },
  }));
  if (!summonRes) {
    if (engine.raeumtNegiert(chosenName)) { engine.sync(); return true; }   // negiert (Off Duty): die Karte liegt schon an ihrem Ziel, der Effekt ist benutzt
    // beforeSummon refused — put card back, shuffle, fizzle.
    engine.returnToPile(ps, 'deck', chosenName);
    engine.shuffleDeck(pi, 'main');
    return false;
  }

  // Shuffle + opponent reveal — standard deck-search etiquette.
  engine.shuffleDeck(pi, 'main');
  engine._broadcastEvent('deck_search_add', { cardName: chosenName, playerIdx: pi });
  const oi = engine.opponentOf(pi);
  await engine.promptGeneric(oi, {
    type: 'deckSearchReveal',
    cardName: chosenName,
    searcherName: ps.username,
    title: CARD_NAME,
    cancellable: false,
  });
  engine.log('stellan_trigger_deck', { player: ps.username, summoned: chosenName });
  engine.sync();
  return true;
}

/**
 * Shared gate for both trigger hooks. Reserves the HOPT slot SYNCHRONOUSLY
 * (so a second trigger fired during the same AoE can't queue a parallel
 * placement) but DEFERS the actual placement to the engine's
 * `_deferredReactionSummons` queue — flushed at the next effect-resolution
 * barrier. Without the deferral, an AoE that damages Stellan and then
 * sweeps the rest of the opponent's board would hit the very Creatures
 * Stellan just placed: the AoE source builds its target list AFTER the
 * hero-damage afterDamage hook returns, so any new live instances on
 * Stellan's side get picked up.
 */
function tryFire(ctx, opts = {}) {
  if (alreadyTriggered(ctx)) return;
  const hero = ctx.attachedHero;
  if (!hero?.name) return;
  // ★ ALS RULING (18.8.): „Stellan sollte auch noch auslösen, wenn er
  // durch den auslösenden Schaden stirbt, aber NICHT, wenn er im
  // Vorfeld eingefroren, negiert etc. war."
  //   • VORHER Frozen / Stunned / Negiert → sein Effekt ist ueberhaupt
  //     blockiert, es findet nie ein Placing statt. Darum kuemmert
  //     sich die Engine: `runHooks` filtert Helden-Hooks dieser
  //     Zustaende heraus. Einzige Ausnahme `onStatusApplied`: der
  //     Status, der ihn stumm schaltet, loest selbst aus (`warStumm`)
  //   • Toedlicher Schaden → „zuerst 'when he takes damage, immediately
  //     place', DANN stirbt er". Der Tod darf den Ausloeser also nicht
  //     mehr verschlucken. Der Schadenspfad ruft deshalb mit
  //     `allowDead`, der Status-Pfad nicht: ein bereits gefallener
  //     Stellan soll nicht durch einen nachtraeglichen Status neu
  //     ausloesen (Statuseffekte toeten ihn ja nicht)
  if (!opts.allowDead && hero.hp <= 0) return;

  markTriggered(ctx);
  const card = ctx.card;
  ctx._engine._deferredReactionSummons.push(async () => {
    // Re-validate: Stellan may have died between the trigger and the
    // flush boundary. A dead Stellan refunds the slot — the once-per-
    // turn shouldn't burn against a hero who never got to react.
    const heroNow = ctx.attachedHero;
    // Nur noch die vollstaendige Entfernung bricht ab. Der TOD tut es
    // nicht mehr: nach Als Ruling gehoert die Platzierung noch zum
    // Schadensereignis, das ihn getoetet hat. Frueher stand hier
    // `|| heroNow.hp <= 0` — damit verfiel genau der Fall, den die
    // Karte interessant macht.
    if (!heroNow?.name) {
      refundTrigger(ctx);
      return;
    }
    let placed = false;
    try {
      placed = await runStellanEffect(ctx);
    } catch (err) {
      console.error('[Stellan] effect threw:', err.message);
    }
    if (!placed) refundTrigger(ctx);
  });
}

module.exports = {
  activeIn: ['hero'],

  // ★ ALS RULING (18.8.): der toedliche Schaden darf den Ausloeser
  // nicht mehr verschlucken. `runHooks` verwirft Helden-Hooks, sobald
  // `hero.hp <= 0` — und genau dieser Fall ist hier gewollt. Deshalb
  // die Ausnahme.
  // BEWUSST NICHT `bypassStatusFilter`: Frozen / Stunned / Negiert
  // sollen ihn weiterhin stumm schalten, denn dann ist sein Effekt
  // blockiert und es findet nie ein Placing statt.
  bypassDeadHeroFilter: true,
  // Der Status, der ihn stumm schaltet, ist selbst der Auslöser (Al 26.10.: „egal, ob Schaden, Status oder sonstwas"); war er schon VORHER stumm, sperrt `warStumm` unten.
  bypassStatusFilterHooks: ['onStatusApplied'],

  // Gerrymander redirect — pick `deck` (single search) over `hand`
  // (potentially multiple). Limits opp's volume payoff.
  cpuGerrymanderResponse(/* engine, gerryOwnerPi, promptData */) {
    return { optionId: 'deck' };
  },

  // CPU self-status target score. Only the damaging statuses (Poison,
  // Burn) actually trigger Stellan when self-inflicted — they tick
  // damage on a later turn and hit the `afterDamage` path. The pure-CC
  // statuses (Frozen / Stunned / Negated / Nulled) are filtered out of
  // `onStatusApplied` below when self-applied, and they deal no damage,
  // so self-inflicting them on Stellan wastes the card for nothing.
  cpuStatusSelfValue(statusName) {
    return (statusName === 'poisoned' || statusName === 'burned') ? 50 : 0;
  },

  hooks: {
    // (v1275: kein Zuruecksetzen mehr noetig — die Sperre ist ein
    //  Zugstempel am Spieler, siehe `alreadyTriggered`.)

    afterDamage: async (ctx) => {
      const target = ctx.target;
      if (!target || target.hp === undefined) return;
      // Match: is the damaged hero THIS Stellan instance? Use
      // cardOriginalOwner for physical-location match (charm doesn't move
      // the hero between sides).
      const gs = ctx._engine.gs;
      const owner = ctx.cardOriginalOwner;
      const heroIdx = ctx.card.heroIdx;
      const expectedHero = gs.players[owner]?.heroes?.[heroIdx];
      if (expectedHero !== target) return;
      // Damage of any source / any type counts — no filter. The
      // placement itself is deferred (see `tryFire`).
      // `realDealt <= 0` heisst: es kam gar kein Schaden an (z.B. voll
      // absorbiert). Dann gibt es auch kein „when he takes damage".
      // Das ist zugleich der Riegel gegen einen bereits GEFALLENEN
      // Stellan: an dem landet kein Schaden mehr.
      if (ctx.realDealt != null && ctx.realDealt <= 0) return;
      tryFire(ctx, { allowDead: true });
    },

    onStatusApplied: async (ctx) => {
      const target = ctx.target;
      if (!target) return;
      // Match: status landed on THIS Stellan instance.
      if (ctx.heroOwner !== ctx.cardOriginalOwner) return;
      if (ctx.heroIdx !== ctx.card.heroIdx) return;
      if (ctx.warStumm ?? ctx._engine._isHeroEffectSilenced(ctx.cardOriginalOwner, ctx.card.heroIdx)) return;   // im Vorfeld eingefroren/betäubt/negiert
      // Auch „Schaden + Freeze/Stun/Negate" des Gegners (Icebolt …) löst hier aus, einmal je Treffer: „affected by an opponent's card or effect" gilt vor dem Status (Spielgestalter-Entscheidung 85).
      // Der Schaden desselben Treffers meldet sich danach nicht mehr — er liegt dann schon still (Entscheidung 81), bzw. `alreadyTriggered` (Blind, Bound).
      // Card text is "affected by an OPPONENT's card or effect" —
      // self-inflicted statuses (Sickly Cheese self-poison, Zsos'Ssar
      // Decay-cost self-poison, any Pollution / Biomancy friendly-fire,
      // …) must not consume Stellan's once-per-turn through this path.
      // The damaging self-inflicted statuses (Poison, Burn) still
      // trigger on their later tick via `afterDamage` — which is source-
      // agnostic on purpose.
      //
      // `appliedBy` is set on the status object by `addHeroStatus`. For
      // the rare call site that omits it the engine defaults to -1, so
      // we conservatively treat "unknown source" as opponent and fire.
      const appliedBy = target.statuses?.[ctx.statusName]?.appliedBy;
      // Kontrolle statt Seite (Styx 28.9.): „opponent" = Gegner des
      // KONTROLLEURS (ohne Uebernahme ist cardOwner === cardOriginalOwner).
      if (appliedBy === ctx.cardOwner) return;
      // Als Ruling (Al 26.10.): ein vom GEGNER gesetzter Status zaehlt immer (auch ein positiver); ohne erkennbare Quelle (`appliedBy` -1)
      // bleibt es bei der alten Vorsicht — nur ein negativer zaehlt, damit Eigen-Buffs den Ausloeser nicht verbrauchen (wie Fiona).
      const gegnerBekannt = typeof appliedBy === 'number' && appliedBy >= 0;
      const statusDef = STATUS_EFFECTS[ctx.statusName];
      if (!gegnerBekannt && !statusDef?.negative) return;
      tryFire(ctx);
    },

    // ── Als Ruling (Al 26.10.): weitere Wege von „affected by an opponent's card or effect" ──
    // Heilung und Buff des Gegners (Quelle ist Pflicht — `getroffenVon`).
    afterHeal: async (ctx) => {
      if (!vomGegnerGetroffen('afterHeal', ctx)) return;
      tryFire(ctx);
    },
    afterBuff: async (ctx) => {
      if (!vomGegnerGetroffen('afterBuff', ctx)) return;
      tryFire(ctx);
    },
    afterHeroHpSet: async (ctx) => {
      if (!vomGegnerGetroffen('afterHeroHpSet', ctx)) return;
      tryFire(ctx);
    },
    // Abilities genommen oder vertauscht (Memory Wipe, Magic Amethyst, Compulsory Body Swap), ATK gesperrt …
    afterHeroAffected: async (ctx) => {
      if (!vomGegnerGetroffen('afterHeroAffected', ctx)) return;
      tryFire(ctx);
    },
    // „defeat it" ohne Schaden (Off with His Head!, Kohta, Hand of Death): wie beim tödlichen Schaden gehört die Platzierung noch zum Ereignis, das ihn besiegt hat.
    onHeroDefeatedWithoutDamage: async (ctx) => {
      const pi = ctx.cardOriginalOwner;
      if (ctx.target !== ctx._engine.gs.players[pi]?.heroes?.[ctx.card.heroIdx]) return;
      const seite = ctx.source?.controller ?? ctx.source?.owner;
      if (typeof seite !== 'number' || seite < 0 || seite === ctx.cardOwner) return;
      tryFire(ctx, { allowDead: true });
    },
    // Der Gegner legt eine Ausruestung / ein Anhaengsel an Stellan an oder haengt eine um (`engine.fireEquipGained`; `equipOwner` = Anleger).
    onEquipGained: async (ctx) => {
      if (!vomGegnerGetroffen('onEquipGained', ctx)) return;
      tryFire(ctx);
    },
    // Der Gegner übernimmt Stellan: gemeldet wird nach dem Wechsel, betroffen war er vorher — der bisherige Kontrolleur platziert.
    onTakeControl: async (ctx) => {
      if (getroffenVon('onTakeControl', ctx, ctx.cardOriginalOwner, ctx.card.heroIdx) == null) return;
      if (ctx._engine.heroZonenGeschuetzt(ctx.cardOriginalOwner, ctx.card.heroIdx)) return;   // Charme 3: auch seine Support Zones sind unberührbar
      tryFire(fuerSpieler(ctx, ctx.originalOwnerPi));
    },
  },
};
