// ═══════════════════════════════════════════
//  SHARED: Arrow archetype helpers
//
//  All "Arrow" Reaction Artifacts chain onto an
//  Attack performed by a Hero the Arrow's
//  controller owns, modify the Attack (damage +
//  post-hit rider like Burn / Poison / gold
//  gain / draw), and then self-discard. Their
//  trigger is identical; they differ only in
//  the modifier they arm the attacker with.
//
//  The shared mechanics:
//
//    1. `arrowTriggerCondition(gs, pi, engine,
//        chainCtx, opts)` — used by every Arrow's
//       `reactionCondition`. Gates on: the chain
//       is initiated by an Attack card OWNED by
//       `pi` (the Arrow's controller), whose
//       casting Hero is still alive. `opts.
//       requireSingleTarget` is Golden Arrow's
//       extra gate: not on an Attack that hits
//       more than 1 target (`attackTrifftMehrere`).
//
//    2. `armAttackerWithArrow(engine, pi,
//        modifier)` — called from an Arrow's
//       `resolve`. Looks up the attacker Hero
//       from the initial chain link's
//       `casterHeroIdx` and pushes a modifier
//       descriptor onto `hero._armedArrows`.
//       The array stays alive across every
//       `beforeDamage` / `afterDamage` fire of
//       the triggering Attack (covers multi-
//       target attacks correctly — every target
//       hit shares the armed mods) and is
//       cleared exactly once at Attack
//       resolution-end by `clearArmedArrows`.
//
//    3. `applyArrowsBeforeDamage(engine, source,
//        target, hookCtx)` — STUFE 1, invoked from
//       `_actionDealDamageImpl` right BEFORE the
//       `beforeDamage` hook (Umleiter rechnen mit
//       dem ganzen Betrag; umgeleiteter Schaden
//       trägt den Bonus schon). Applies:
//         • flat damage bumps (sum).
//         • stashes a provisional `preZeroDamage`
//           for the poison of Hydra Blood.
//       `applyArrowsZero(engine, source, target,
//        hookCtx)` — STUFE 2, die Null von Hydra
//       Blood Arrow (`setAmount0: true`): erst NACH
//       allen anderen Betragsänderungen (Als Ruling
//       Al 26.10.: „Immer Hydra Blood Arrow nach
//       ALLEN anderen Schadens-Modifikatoren!") —
//       Heldenpfad nach Multiplikatoren/Niu/Darge,
//       Kreaturenpfad am `_settleCreatureEntry`.
//       Der Endbetrag wird je Ziel gemerkt
//       (`_preZeroByTarget`) und ist die Basis der
//       Giftstapel (1 je volle 30). Quellen-seitig
//       unreduzierbarer Schaden (`_unreduzierbar`)
//       wird nicht genullt; Ziel-seitiges „cannot
//       be reduced" hält Hydra nicht auf.
//
//    4. `applyArrowsAfterDamage(engine, source,
//        target, dealt, origAmount, type)` —
//       invoked from `_actionDealDamageImpl`
//       after the `afterDamage` hook. Applies
//       per-target post-hit riders: Burn,
//       Poison (fresh stacks), hero-specific
//       gold gain + gold-lock. Does NOT pop
//       mods — they stay armed for any
//       remaining targets in the same AoE
//       Attack.
//
//    5. `clearArmedArrows(pi, engine)` — called
//       by server.js after the triggering
//       Attack's `afterSpellResolved` hook and
//       on the negate-branch. Walks every Hero
//       on `pi`'s side and deletes
//       `_armedArrows`. Idempotent — safe to
//       call even when no arrows are armed.
//
//  Hydra Blood specifically uses `setAmount0:
//  true` + `poisonStacksPer: 30` (the stack
//  count for each target is `floor(would-have-
//  damage / 30)`). Poisoned / Flame Arrow use
//  `applyPoison1` / `applyBurn`. Golden Arrow
//  uses `goldRatio: 10` and `goldLockAfter:
//  true`.
//
//  Als Ruling (Al 28.10.): ATTACKS OHNE SCHADEN
//  ─────────────────────────────────────────────
//  „Schadensstärkende Karten wie Magic Topaz oder die Arrows ließen sich an Alliance und andere Attacks anketten, die keinen Schaden
//  zufügen, und verpufften. Sie sollen schlicht nicht ankettbar sein, wenn die Attack mit ihnen nichts machen würde."
//  Eine Attack, die nie Schaden anrichtet (Alliance, Amazing Finding, Capture, Muscle Training …), sagt es im Skript: `dealsNoAttackDamage: true`.
//  `arrowTriggerCondition` bietet dann jeden Pfeil NICHT an, dessen Wirkung am Schaden/Treffer der Attack hängt (Standard: Angelfeather,
//  Magic Topaz, Flame, Poisoned, Golden, Hydra Blood). Ein Pfeil, dessen Wirkung auch ohne Attack-Schaden etwas tut (Rainbow's: zieht 2 Karten;
//  Bomb: 100 Schaden auf eine Gegnerkreatur; Racket: Gegnerkreatur zurück auf die Hand), setzt `opts.effektOhneAngriffsschaden` und
//  prüft selbst, ob sein eigener Teil ein Ziel hat. Neue Pfeile sind damit standardmäßig richtig.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { Merker } = require('./_gedaechtnis');

/**
 * Reaction gate for every Arrow. Returns true iff:
 *   • A reaction chain is in progress
 *   • The chain's INITIAL link is an Attack card
 *   • That Attack's owner is `pi` (Arrow is chained onto an ally
 *     Attack, not the opponent's)
 *   • The casting Hero is still alive
 *
 * @param {object}  gs
 * @param {number}  pi
 * @param {object}  engine
 * @param {object}  chainCtx - { chain, eventDesc, ... }
 * @param {object}  [opts]
 * @param {boolean} [opts.requireSingleTarget] - Golden Arrow: nicht an Attacks, die mehr als 1 Ziel treffen (`attackTrifftMehrere`).
 * @param {boolean} [opts.anyHero] - Hydra Blood Arrow: auch auf die Attack eines GEGNERISCHEN Helden.
 * @param {boolean} [opts.blockUnreducible] - Hydra Blood Arrow: nicht anbieten, wenn ein Elixir of Strength des Angreifers bereitsteht („müssen sich ausschließen", Ruling Al 26.10.).
 *   ★ Spielgestalter-Entscheidung 16.11.2026: ansonsten ist „nutzlos" erlaubt — gegen Quellen-seitig unreduzierbaren Attack-Schaden (Surefire Shot, Club of Gobbo …) wird Hydra
 *   Blood Arrow angeboten (Hinweis ueber `reactionUselessHint`, die CPU waehlt es nicht) und wirkt dann nicht (weder Null noch Gift).
 * @param {boolean} [opts.beimTreffer] - Golden/Hydra Blood Arrow („when a Hero … hits"): bei einer Attack mit verzögertem Schlag (`verzoegerterSchaden`) erst dort anbieten.
 * @param {boolean} [opts.effektOhneAngriffsschaden] - Rainbow's/Bomb/Racket Arrow (Als Ruling Al 28.10.): die Karte tut auch an einer Attack
 *   ohne Schaden etwas (Karten ziehen, Gegnerkreatur treffen/zurückgeben) — sie darf dann auch an `dealsNoAttackDamage`-Attacks. Standard:
 *   an einer Attack ohne Schaden nicht ankettbar.
 */
/** Ist die auslösende Attack dieser Kette eine, die nie Schaden anrichtet (`dealsNoAttackDamage` im Skript, z. B. Alliance)? */
function attackDealsNoDamage(chainCtx) {
  const initial = chainCtx?.chain?.find(l => l.isInitialCard);
  if (!initial?.cardName) return false;
  const { loadCardEffect } = require('./_loader');
  return !!loadCardEffect(initial.cardName)?.dealsNoAttackDamage;
}

/**
 * Trifft diese Attack mit der bestätigten Zielwahl (`gs._pfeilFenster.wahl`: Ziel-IDs) mehr als ein Ziel? Ohne Fenster nach der Zielwahl gilt nur, was das Skript immer tut.
 * Skriptvertrag `trefferZiele(engine, ids, pi)` → Zahl der getroffenen Ziele (Whirlwind Strike, Ricochet, Ultimate Destroyer Punch); ohne ihn: 1. Definitely not Andras trifft alle Ziele des Gegners.
 */
function attackTrifftMehrere(engine, initial, pi) {
  const wahl = engine?.gs?._pfeilFenster;
  const ids = wahl?.cardName === initial.cardName ? (wahl.wahl || []) : [];
  const { loadCardEffect } = require('./_loader');
  const zahl = loadCardEffect(initial.cardName)?.trefferZiele;
  if (engine?.heroFlagsLive?.(initial.casterOwner ?? initial.owner, initial.heroIdx)?.singleTargetAttack) return false;   // Toras trifft nie mehr als 1 Ziel
  if (typeof zahl === 'function' && zahl(engine, ids, pi) > 1) return true;
  return kugelhagelHeld(engine, { owner: initial.owner, heroOwner: initial.casterOwner ?? initial.owner, heroIdx: initial.heroIdx }) && kugelhagelZiele(engine, pi).length > 1;
}

/**
 * Regelentscheidung 1.1.2027: eine Reaction antwortet nur auf die oberste Karte der Kette (`_kette-shared.js`). Pfeile dürfen trotzdem gestapelt werden: über der Attack liegen nur Pfeile (samt
 * Magic Topaz, Arrow Slit, Bow of the Hunt Goddess). Hat jemand mit einer anderen Karte geantwortet, liegt die Attack nicht mehr oben.
 */
function nurPfeileUeberDerAttack(chain) {
  const { loadCardEffect } = require('./_loader');
  const start = chain.findIndex(l => l.isInitialCard);
  return start >= 0 && chain.slice(start + 1).every(l => istPfeilArtefakt(l.cardName) || !!loadCardEffect(l.cardName)?.isArrow || !!loadCardEffect(l.cardName)?.spieltPfeile);
}

function arrowTriggerCondition(gs, pi, engine, chainCtx, _opts = {}) {
  if (!chainCtx?.chain || chainCtx.chain.length === 0 || !nurPfeileUeberDerAttack(chainCtx.chain)) return false;
  const initial = chainCtx.chain.find(l => l.isInitialCard);
  if (!initial) return false;
  if (initial.cardType !== 'Attack') return false;
  // ★ Spielgestalter-Entscheidung 17.11.2026 (ARW-01): „ERST das Ziel wählen, DANN werden die Pfeile und Topaz angeboten." Eine gespielte Attack mit Zielwahl (`requiresTarget`) bietet die Pfeil-Klasse
  // (alle `isArrow`-Karten und Magic Topaz) erst im Fenster NACH der Zielwahl an (`engine._pfeilFensterNachZielwahl`, dort ist das Basisglied ohne dieses Merkmal) — nicht im Fenster beim Ausspielen.
  // Attacks ohne Zielwahl behalten die Pfeile hier.
  if (initial._pfeileNachZielwahl) return false;
  // Als Ruling (Al 26.10.): Hydra Blood Arrow („when a Hero hits …", ohne „you control") darf auf die Attack JEDES Helden auslösen (`opts.anyHero`).
  if (initial.owner !== pi && !_opts.anyHero) return false;

  // Caster hero must exist and be alive. The INITIAL link uses `heroIdx`
  // (executeCardWithChain, see _engine.js:9042); the `casterHeroIdx`
  // field only shows up on REACTION links (_engine.js:9240). Accept
  // both so the gate is resilient to future field-name tweaks.
  const hiIdx = initial.heroIdx ?? initial.casterHeroIdx;
  if (hiIdx == null || hiIdx < 0) return false;
  // Styx 28.9.: geliehener Angreifer steht auf der Brettseite `casterOwner`.
  const hero = gs.players[initial.casterOwner ?? (_opts.anyHero ? initial.owner : pi)]?.heroes?.[hiIdx];
  if (!hero?.name || hero.hp <= 0) return false;

  // Ruling (Al 26.10.): ein bereitstehender Elixir sperrt Hydra bei JEDER Attack („die müssen sich ausschließen“). ★ Spielgestalter-Entscheidung 16.11.2026: Quellen-seitig unreduzierbarer Schaden
  // (Surefire Shot, Club of Gobbo …) sperrt sie NICHT mehr („nutzlose Aktivierungen sind erlaubt"): Angebot ja (`reactionUselessHint` der Karte), Wirkung nein (`resolve`).
  // ZIEL-seitiges „cannot be reduced" (Tempeste, Brachion …) sperrt Hydra ohnehin nicht.
  if (_opts.blockUnreducible && engine?._attackSchadenUnreduzierbar?.({ link: initial, nurElixir: true })) return false;

  // Als Ruling (Al 28.10.): Attack ohne Schaden (Alliance & Co.) — ein Pfeil, dessen Wirkung am Schaden hängt, hätte dort nichts zu tun: nicht ankettbar.
  if (!_opts.effektOhneAngriffsschaden && attackDealsNoDamage(chainCtx)) return false;

  // Attack mit verzögertem Schlag (Expedition, Entscheidung 216): „when a Hero HITS …" (Golden, Hydra Blood) gehört zum Schlag, „when a Hero PERFORMS an Attack" zum Spielen der Karte.
  if (require('./_loader').loadCardEffect(initial.cardName)?.verzoegerterSchaden && !!_opts.beimTreffer !== !!gs._expeditionAusloesung) return false;

  // Golden Arrow: „hits exactly 1 target" — trifft die Attack mit der schon bestätigten Zielwahl mehrere, ist der Pfeil nicht ankettbar.
  if (_opts.requireSingleTarget && attackTrifftMehrere(engine, initial, pi)) return false;

  return true;
}

/**
 * Register an arrow activation for `pi`'s triggering Attack. Called from
 * every Arrow's `resolve`. Two jobs:
 *   1. If `modifier` is supplied, push it onto the attacking Hero's
 *      `_armedArrows` list — the engine's damage-impl picks that up at
 *      `beforeDamage` / `afterDamage` time.
 *   2. Recompute and stash `hero._arrowsChainedCount` — the number of
 *      `isArrow`-tagged links in the reaction chain so far (Darge reads
 *      this at damage time; the chain itself is a local variable inside
 *      `_runReactionWindow` and is gone by the time the Attack resolves).
 *
 * The chain MUST be passed in — the reaction chain isn't stored on the
 * engine (it's a local inside `_runReactionWindow`), so helpers that
 * looked at `engine.chain` were reading the legacy-chain system and
 * always returning null. Arrow `resolve` signatures take `(engine, pi,
 * _sel, _val, chain, _idx)` from the reaction-runner wrapper, so
 * passing `chain` through is straightforward.
 *
 * Modifier fields supported (all optional):
 *   flatDamage    : number       — summed into hookCtx.amount
 *   setAmount0    : boolean      — forces hookCtx.amount = 0 (Hydra Blood)
 *   applyBurn     : boolean      — per-target burn at afterDamage
 *   applyPoison1  : boolean      — per-target 1-stack poison
 *   poisonStacksPer: number      — per-target floor(preZero / n) stacks
 *   goldRatio     : number       — per-target floor(dealt / n) gold to pi
 *   goldLockAfter : boolean      — set ps.goldLocked after first gain
 *   sourceCard    : string       — log label
 */
function armAttackerWithArrow(engine, pi, chain, modifier) {
  const hero = _findAttackerHero(engine, pi, chain, !!modifier?.anyHero);
  if (!hero) return false;
  if (modifier) {
    if (!Array.isArray(hero._armedArrows)) hero._armedArrows = [];
    hero._armedArrows.push({ ...modifier, ownerPi: pi });   // `ownerPi` = Spieler des Pfeils (bei Hydra Blood auf eine gegnerische Attack ≠ Angreifer)
  }
  hero._arrowsChainedCount = _countArrowLinks(chain);
  if (Array.isArray(chain)) _KETTEN.set(hero, chain);   // Pfeilsalve: die Kette bleibt (Verweis, kein Zustand) und wird beim Treffer fuer die Anzeige gelesen
  // Pfeilsalve: Schild bereitstellen; scharf wird es mit dem Ende der Kette (`reaction_chain_done`, siehe `_broadcastEvent`) — die Attack loest in aller Regel NACH der Kette auf (Zielwahl, Animation, Schaden).
  if (Array.isArray(chain) && !engine._pfeilSchild && !engine._fastMode && !engine._inMctsSim && engine.room && pfeilSalveGewuenscht(engine)) engine._pfeilSchild = { puffer: [], aktiv: false, davor: null };
  return true;
}

/**
 * For arrows that don't arm any damage/rider modifier (currently only
 * Racket Arrow — it bounces a creature at reaction time and leaves the
 * attack untouched). Still updates Darge's arrow count so the bonus
 * reflects that the arrow was played.
 */
function noteArrowActivated(engine, pi, chain) {
  return armAttackerWithArrow(engine, pi, chain, null);
}

function _findAttackerHero(engine, pi, chain, anyHero = false) {
  if (!Array.isArray(chain) || chain.length === 0) return null;
  const initial = chain.find(l => l.isInitialCard && l.cardType === 'Attack');
  if (!initial) return null;
  if (initial.owner !== pi && !anyHero) return null;
  const hiIdx = initial.heroIdx ?? initial.casterHeroIdx;
  if (hiIdx == null || hiIdx < 0) return null;
  // Styx 28.9.: Held auf der Brettseite (`casterOwner`), „you" bleibt `pi`.
  const hero = engine.gs.players[initial.casterOwner ?? (anyHero ? initial.owner : pi)]?.heroes?.[hiIdx];
  return hero?.name ? hero : null;
}

/**
 * „Arrow" Artifact (Archer, Bow Sniper Darge …) = Namensregel: Magic Topaz (`isArrow`, aber kein „Arrow" im Namen) zählt nicht; Arrow Slit zählt, obwohl sie `isArrow` nicht trägt (sie schießt
 * nicht selbst; Spielgestalter 23. und 24.12.2026). Artifacts mit „Arrow" im Namen, nicht die Spells (Magic Arrows …).
 */
function istPfeilArtefakt(name) {
  return /\bArrow\b/.test(name || '') && (name === 'Arrow Slit' || !!require('./_loader').loadCardEffect(name)?.isArrow);
}

function _countArrowLinks(chain) {
  if (!Array.isArray(chain)) return 0;
  let n = 0;
  // Darge: „each Arrow Artifact YOU play in Reaction to the Attack" — nur Pfeile des Spielers der Attack (Hydra Blood Arrow des Gegners zaehlt nicht).
  const startOwner = chain.find(l => l.isInitialCard)?.owner;
  for (const link of chain) {
    if (link.isInitialCard) continue;
    if (link.negated) continue; // A negated arrow wasn't "played" in the effect sense.
    if (startOwner != null && link.owner != null && link.owner !== startOwner) continue;
    if (istPfeilArtefakt(link.cardName)) n++;
  }
  return n;
}

/**
 * Apply armed-arrow damage modifiers, STUFE 1 (Erhöhungen). Runs immediately before the
 * `beforeDamage` hook. Mutates `hookCtx.amount`.
 *
 *   • Addiert die `flatDamage` aller Pfeile (Angelfeather +60 …).
 *   • Merkt einen VORLÄUFIGEN Betrag je Ziel für das Gift von Hydra Blood Arrow
 *     (`_preZeroDamage` / `_preZeroByTarget`): Treffer, die nie durch Stufe 2 laufen
 *     (True Damage), zahlen das Gift danach aus diesem Wert.
 *
 * Die Null von Hydra Blood Arrow setzt hier NICHT mehr: sie gehört in Stufe 2
 * (`applyArrowsZero`) — NACH allen anderen Betragsänderungen (Als Ruling Al 26.10.:
 * „Immer Hydra Blood Arrow nach ALLEN anderen Schadens-Modifikatoren!").
 */
function applyArrowsBeforeDamage(engine, source, target, hookCtx) {
  if (!source) return;
  const hero = heroFromSource(engine, source);
  if (!hero?._armedArrows?.length) return;
  if (hookCtx.type !== 'attack') return; // Arrows only care about attack damage.

  let flat = 0;
  for (const arrow of hero._armedArrows) {
    if (typeof arrow.flatDamage === 'number') flat += arrow.flatDamage;
  }

  // W49a (Ricochet, Folgetreffer): der Betrag steht fest („half as much as the previous one") — der Pfeil-Bonus steckt schon im Vorgaenger.
  // Verhinderter/negierter Treffer („no damage": `setAmount(0)`, z. B. Guardian Beast Gou) bleibt 0 — außer ein bereitstehender Elixir of Strength schlägt ohnehin durch.
  if (hookCtx._verhindert && hookCtx.amount <= 0 && !engine._empoweredStrikeHeld(source, hookCtx.type)) flat = 0;
  if (flat && !hookCtx._kettenFolge) {
    hookCtx.amount = Math.max(0, hookCtx.amount + flat);
    if (hookCtx._kBase !== undefined) hookCtx._kBase += flat;   // W50a: Pfeil-Bonus gehoert zur Basis des Kettenbetrags (Ricochet-Kopf)
  }
  stashPreZero(hero, target, hookCtx.amount + (hookCtx._flatBonus || 0));
}

/** Merkt den „would have dealt"-Betrag für Hydra Blood Arrow: je Ziel (Mehrzielangriffe) und als Rückfall am Pfeil. */
function stashPreZero(hero, target, betrag) {
  for (const arrow of hero._armedArrows) {
    arrow._preZeroDamage = betrag;
    if (target) (arrow._preZeroByTarget || (arrow._preZeroByTarget = new Map())).set(target, betrag);
  }
}

/** Trägt dieser Held eine scharfe Hydra Blood Arrow (`setAmount0`, an der laufenden Attack gekettet)? Elixir of Strength nimmt ihn dann nicht als Ziel (gegenseitiger Ausschluss, Al 26.10.). */
function heroHatScharfeHydra(hero) {
  return !!hero?._armedArrows?.some(a => a.setAmount0);
}

/** Trägt der Angreifer eine scharfe Hydra Blood Arrow (`setAmount0`)? */
function hydraScharf(engine, source) {
  if (!source) return false;
  return heroHatScharfeHydra(heroFromSource(engine, source));
}

/** Wird die scharfe Hydra Blood Arrow diesen Treffer auf 0 setzen? Für Fenster, die VOR der Null nichts mehr sehen sollen (Reaktionen am Ziel). */
function hydraWirdNullen(engine, source, hookCtx) {
  if (hookCtx?.type !== 'attack' || !hydraScharf(engine, source)) return false;
  return !engine._attackSchadenUnreduzierbar?.({ hookCtx });
}

/**
 * Apply armed-arrow damage modifiers, STUFE 2 (die Null von Hydra Blood Arrow).
 *
 * Als Ruling (Al 26.10.): „Immer Hydra Blood Arrow nach ALLEN anderen Schadens-Modifikatoren!" — der Engine-Pfad ruft diese Stufe, wenn der Betrag feststeht
 * (Elixir/Anger/Pfeil-Boni, Hook-Boni, Buff-Multiplikatoren am Angreifer UND am Ziel, Niu/Darge-Boni; die Hand-Reaktionen, Einmal-Schilde und Deckel des Ziels folgen
 * danach und sehen schon die 0). Der ENDBETRAG ist der „would have dealt"-Betrag für die Giftstapel (1 je volle 30, `applyArrowsAfterDamage`). Gesenkt wird nur,
 * was reduzierbar ist: ein Treffer mit QUELLEN-seitig unreduzierbarem Schaden (`hookCtx._unreduzierbar`: Surefire Shot, Elixir of Strength, Club of Gobbo — siehe
 * `engine._attackSchadenUnreduzierbar`) bleibt, das Gift nach dem Endbetrag auch. ZIEL-seitiges „cannot be reduced" (Tempeste, Prophecy of Tempeste, Gigantisaur
 * Brachion, Monia Bot, Test Dummy …) hält Hydra nicht auf: die Null kommt VOR dem Treffer und umgeht Effekte am Ziel.
 *
 * @returns {boolean} true = der Betrag wurde auf 0 gesetzt
 */
function applyArrowsZero(engine, source, target, hookCtx) {
  if (!source || hookCtx?.type !== 'attack') return false;
  const hero = heroFromSource(engine, source);
  if (!hero?._armedArrows?.some(a => a.setAmount0)) return false;
  stashPreZero(hero, target, Math.max(0, Math.min(hookCtx.amount || 0, engine._attackDeckelFuer?.(source, 'attack') ?? Infinity)));   // „full damage the Attack would have dealt": mit dem Deckel (Andras, Patty)
  if (engine._attackSchadenUnreduzierbar?.({ hookCtx })) return false;
  hookCtx.amount = 0;
  // Hydra Blood's "reduce damage to 0" is absolute — it takes
  // everything, including any multiplier-immune flat bonuses (Darge, Niu).
  hookCtx._flatBonus = 0;
  // v689 (Punkt vor Strich): auch die getrennt gesammelten Modifikatoren der Hook-Runde fallen — die Null ist absolut.
  hookCtx._flat = 0;
  hookCtx._mul = 1;
  hookCtx._zeroedByArrow = true;
  return true;
}

/**
 * Post-hit effects. Runs after the `afterDamage` hook. `dealt` is the
 * ACTUAL HP drop (can be 0 for Hydra Blood's zero-damage branch); the
 * original pre-zero amount is in `arrow._preZeroDamage`.
 *
 * Runs every arrow's rider against THIS target. Does NOT pop the
 * arrows — they persist for every subsequent target hit by the same
 * Attack (any future multi-target attacks). `clearArmedArrows` does
 * the cleanup after the Attack fully resolves.
 */
/** `teil`: 'status' = Burn/Gift und „getroffen" (ursprüngliches Ziel eines ganz umgeleiteten Schadens), 'gold' = nur der Schadensbetrag fürs Gold (Ersatzziel); ohne Angabe beides. */
async function applyArrowsAfterDamage(engine, source, target, dealt, _origAmount, type, teil = null) {
  if (type !== 'attack') return;
  if (!source || !target) return;
  const hero = heroFromSource(engine, source);
  if (!hero?._armedArrows?.length) return;
  const pi = source.owner ?? source.controller ?? -1;
  if (pi < 0) return;
  const ps = engine.gs.players[pi];

  // Resolve target location for status / poison / gold logging.
  const targetLoc = resolveTargetLocation(engine, target);
  if (!targetLoc) return;

  for (const arrow of hero._armedArrows) {
    // Burn rider (Flame Arrow).
    if (arrow.applyBurn && teil !== 'gold') {
      await applyBurnToTarget(engine, pi, targetLoc, arrow.sourceCard || 'Arrow');
    }
    // 1-stack poison (Poisoned Arrow).
    if (arrow.applyPoison1 && teil !== 'gold') {
      await applyPoisonStacksToTarget(engine, pi, targetLoc, 1, arrow.sourceCard || 'Arrow');
    }
    // Would-have-damage-based poison (Hydra Blood Arrow). Uses the
    // pre-zero amount so the stacks are computed against what the
    // Attack WOULD have dealt before Hydra Blood zeroed it.
    if (typeof arrow.poisonStacksPer === 'number' && arrow.poisonStacksPer > 0 && teil !== 'gold') {
      const basis = arrow._preZeroByTarget?.has(target) ? arrow._preZeroByTarget.get(target) : (arrow._preZeroDamage || 0);   // je Ziel (Mehrzielangriff), sonst der letzte Wert
      const stacks = Math.floor(basis / arrow.poisonStacksPer);
      if (stacks > 0) {
        await applyPoisonStacksToTarget(engine, arrow.ownerPi ?? pi, targetLoc, stacks, arrow.sourceCard || 'Arrow');   // Quelle = Spieler des Pfeils (Hydra Blood auf gegnerische Attack)
      }
    }
    // Gold gain per N damage dealt (Golden Arrow).
    // W16d (A09-10): „hits EXACTLY 1 target" – ob der Angriff genau ein Ziel trifft, steht erst am Ende fest (Whirlwind Strike,
    // Ricochet & Co. treffen mehrere). Deshalb hier nur MITZÄHLEN (je Ziel); ausgezahlt wird in `clearArmedArrows`.
    if (typeof arrow.goldRatio === 'number' && arrow.goldRatio > 0) {
      // Nur umgeleiteter Schaden (Johanna, Brachion …): getroffen ist das GEWÄHLTE Ziel, das Ersatzziel ist kein zweites — sein Schaden zählt aber als Schaden dieser Attack.
      if (teil === 'gold') { arrow._goldUmgeleitet = (arrow._goldUmgeleitet || 0) + (dealt > 0 ? dealt : 0); continue; }
      if (!arrow._goldTreffer) arrow._goldTreffer = new Map();
      const key = targetLoc.kind === 'hero' ? `h${targetLoc.owner}-${targetLoc.heroIdx}` : `c${targetLoc.inst?.id}`;
      arrow._goldTreffer.set(key, (arrow._goldTreffer.get(key) || 0) + (dealt > 0 ? dealt : 0));   // `teil: 'status'` (Schaden ganz umgeleitet): getroffen mit 0
      if ((source?.zielZahl || 0) >= 2) arrow._goldTreffer.set('weiteres', 0);   // Ultimate Destroyer Punch: zwei Ziele
    }
  }
}

/**
 * Drop every armed arrow AND the Darge arrow-count stash from every
 * Hero of `pi`. Called after the triggering Attack's
 * `afterSpellResolved` hook and on negation.
 */
async function clearArmedArrows(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return;
  // Styx 28.9.: auch geliehene Angreifer (Brettseite des Gegners).
  const helden = new Set(ps.heroes || []);
  if (typeof engine.heroesControlledBy === 'function') {
    for (const { hero } of engine.heroesControlledBy(pi)) helden.add(hero);
  }
  // W16d (A09-10): Golden Arrow zahlt erst jetzt – und nur, wenn der Angriff GENAU EIN Ziel getroffen hat.
  for (const hero of helden) {
    if (!hero?._armedArrows) continue;
    for (const arrow of hero._armedArrows) {
      if (!(arrow.goldRatio > 0) || !arrow._goldTreffer || arrow._goldTreffer.size !== 1) continue;
      const dealt = [...arrow._goldTreffer.values()][0] + (arrow._goldUmgeleitet || 0);
      // Als Ruling (Al 26.10., Golden Arrow „Sperren"): die Gold-Sperre („You cannot gain or spend Gold for the rest of the turn afterwards") gilt auch bei
      // 0 Schaden / 0 Gold — NICHT hinter `dealt > 0` verstecken; Gold gibt es nur für echten Schaden.
      const gold = dealt > 0 ? Math.floor(dealt / arrow.goldRatio) : 0;
      if (gold > 0 && !ps.goldLocked) {
        await engine.actionGainGold(pi, gold);
        engine.log('arrow_gold_gain', { player: ps.username, gold, source: arrow.sourceCard || 'Arrow' });
      }
      if (arrow.goldLockAfter) {
        ps.goldLocked = true;
        engine.log('gold_locked', { player: ps.username, by: arrow.sourceCard || 'Golden Arrow' });
      }
    }
  }
  if (engine._pfeilSchild) pfeilSchildSchliessen(engine, engine._pfeilSchild);   // Attack zu Ende: Zurueckgehaltenes (kein Treffer, kein Salve) spielt jetzt noch
  for (const hero of helden) {
    if (!hero) continue;
    if (hero._armedArrows) delete hero._armedArrows;
    if (hero._arrowsChainedCount != null) delete hero._arrowsChainedCount;
    _KETTEN.delete(hero);
  }
}

// ───────────── Pfeilsalve (nur Darstellung) ─────────────
//
//  Haengen an einer Attack eines Helden ein oder mehr „Arrow"-Artefakte, ersetzt der Client die Standard-Angriffsanimation durch EINE Salve aller
//  tatsaechlich geschossenen Pfeile (public/app-fx-52.jsx). Die Regeln des Spiels aendern sich nicht: Schaden, Brand, Gift und Gold laufen wie bisher.
//  Der Server liefert nur die Anzeigedaten (`play_arrow_salvo`: Pfeile in Kettenreihenfolge, REELLER Schaden am Ziel, Status je Pfeil) und
//  haelt den HP-Abzug fuer die Dauer der Salve zurueck (`pfeilSalve` wartet, BEVOR die Engine die HP abzieht) — so zeigt der Client die HP und die
//  Status erst beim Einschlag des jeweiligen Pfeils, und der Zustand ist nach der Salve sofort richtig.
//  Waehrend der Aufloesung der Attack (`pfeilSchildOeffnen`) werden ihre Standard-Animationen zurueckgehalten (`engine._pfeilSchild`) und der Salve als
//  `ersatz` mitgegeben: spielt der Client die Salve nicht (Animationen aus, Retro, Fehler), spielt er sie selbst ab — „sonst laeuft alles unveraendert".
const _KETTEN = new Merker();   // Held -> Kettenfeld der Pfeile (Verweis; die `negated`-Marken liest `pfeilNamen` erst beim Treffer)
const PFEIL_SALVE_MS = 1550;     // Dauer der Salve (Wartezeit vor dem HP-Abzug); der letzte Einschlag liegt bei <= 1,41 s
const PFEIL_SCHILD_EVENTE = new Set(['play_zone_animation', 'play_projectile_animation', 'play_ram_animation', 'play_beam_animation', 'play_heinz_laser', 'play_weapon_barrage', 'play_screen_shake', 'punch_impact', 'play_pusher_fling', 'play_card_throw']);

/**
 * Spielt irgendein Teilnehmer (Spieler mit Verbindung, Zuschauer) die Salve? Jeder Client meldet es per `client_fx` ({ salve }); ohne Meldung gilt „ja".
 * Spielt niemand sie (alle Animationen aus / Retro / reduzierte Bewegung), entfallen Wartezeit und Schild: die normalen Attack-Animationen laufen, HP/Status gelten sofort.
 */
function pfeilSalveGewuenscht(engine) {
  try {
    const room = engine.room, sockets = engine.io && engine.io.sockets && engine.io.sockets.sockets;
    if (!room || !sockets || typeof sockets.get !== 'function') return true;
    const ids = [...(room.players || []).map((p) => p && p.socketId), ...(room.spectators || []).map((p) => p && p.socketId)].filter(Boolean);
    let gesehen = false;
    for (const id of ids) { const so = sockets.get(id); if (!so) continue; gesehen = true; if (!so.data || so.data.pfeilSalve !== false) return true; }
    return !gesehen;
  } catch (e) { return true; }
}

/** Namen der tatsaechlich geschossenen Pfeile in Kettenreihenfolge (nicht negiert, `isArrow` UND „Arrow" im Namen: Magic Topaz zaehlt nicht); Arrow Slit schiesst einen Pfeil ein zweites Mal (Mehrfach-Eintrag in `_armedArrows`). */
function pfeilNamen(chain, hero) {
  const { loadCardEffect } = require('./_loader');
  const out = [];
  for (const link of chain || []) {
    if (link.isInitialCard || link.negated || !/Arrow/.test(link.cardName || '')) continue;
    if (loadCardEffect(link.cardName)?.isArrow) out.push(link.cardName);
  }
  const imKette = {};
  for (const n of out) imKette[n] = (imKette[n] || 0) + 1;
  const bewaffnet = {};
  for (const a of hero?._armedArrows || []) if (a.sourceCard) bewaffnet[a.sourceCard] = (bewaffnet[a.sourceCard] || 0) + 1;
  for (const n in bewaffnet) for (let k = imKette[n] || 0; k < bewaffnet[n]; k++) out.push(n);
  return out;
}

/** Oeffnet das Schild um die Aufloesung der Attack, falls ihr Held Pfeile an der Kette hat. Rueckgabe: Schild (zum Schliessen) oder null. */
function pfeilSchildOeffnen(engine, chain, link) {
  try {
    if (engine._fastMode || engine._inMctsSim || engine._aborted || !engine.room || !pfeilSalveGewuenscht(engine)) return null;
    const hero = _findAttackerHero(engine, link.owner, chain, true);
    const kette = hero && _KETTEN.get(hero);
    if (!kette || !pfeilNamen(kette, hero).length) return null;
    const schild = { puffer: [], aktiv: true, davor: engine._pfeilSchild || null };
    engine._pfeilSchild = schild;
    return schild;
  } catch (e) { return null; }
}

/** Schliesst das Schild; was nie zur Salve kam (Attack ohne Treffer), spielt jetzt doch. */
function pfeilSchildSchliessen(engine, schild) {
  if (!schild) return;
  if (engine._pfeilSchild === schild) engine._pfeilSchild = schild.davor || null;
  const rest = (schild.kugel && schild.gespielt) ? [] : schild.puffer;   // Kugelhagel gespielt: die Standardbilder der Attack entfallen (überschrieben)
  schild.puffer = []; schild.aktiv = false; schild.fertig = true;
  for (const [ev, data, opts] of rest) { try { engine._broadcastEvent(ev, data, opts); } catch (e) { /* weiter */ } }
}

/**
 * Anzeige der Salve fuer EINEN Treffer (Aufruf in den Schadenswegen der Engine, NACH der Schadensberechnung und VOR dem HP-Abzug).
 * info = { amount (reeller Schaden dieses Treffers), hpVor, maxHp, kind: 'hero' | 'creature' }. Wartet die Dauer der Salve ab.
 * Status je Pfeil (Anzeige, vorausgesagt wie die Engine ihn gleich anwendet): Flame -> burn, Poisoned -> 1 Gift, Hydra Blood -> floor(Schaden-ohne-Null / 30) Gift.
 */
async function pfeilSalve(engine, source, target, info) {
  try {
    if (!source || !target || engine._fastMode || engine._inMctsSim || engine._aborted || !engine.room) return false;
    { const _k = await kugelhagel(engine, source); if (_k !== null) return _k; }   // Definitely not Andras: der Hagel ersetzt (auch) die Pfeilsalve
    const hero = heroFromSource(engine, source);
    const kette = hero && _KETTEN.get(hero);
    if (!kette) return false;
    const namen = pfeilNamen(kette, hero);
    if (!namen.length) return false;
    if (!pfeilSalveGewuenscht(engine)) { if (engine._pfeilSchild) pfeilSchildSchliessen(engine, engine._pfeilSchild); return false; }   // niemand spielt die Salve: keine Wartezeit, normale Animationen, sofortiger Abzug
    const loc = resolveTargetLocation(engine, target);
    if (!loc) return false;
    const frei = (hero._armedArrows || []).slice();
    const arrows = namen.map((n) => {
      const k = frei.findIndex((a) => a.sourceCard === n);
      const a = k >= 0 ? frei.splice(k, 1)[0] : null;
      const pf = { n };
      if (a && a.applyBurn) pf.burn = 1;
      if (a && a.applyPoison1) pf.poison = 1;
      if (a && typeof a.poisonStacksPer === 'number' && a.poisonStacksPer > 0) {
        const basis = a._preZeroByTarget?.has(target) ? a._preZeroByTarget.get(target) : (a._preZeroDamage || 0);
        const st = Math.floor(basis / a.poisonStacksPer);
        if (st > 0) pf.poison = st;
      }
      if (a && a.setAmount0) pf.hydra = 1;
      return pf;
    });
    const amount = Math.max(0, Math.round(info.amount || 0)), hpVor = Math.max(0, Math.round(info.hpVor || 0));
    const seite = engine.physicalSide ? engine.physicalSide(loc.kind === 'creature' ? loc.inst : null) : null;
    const payload = {
      srcOwner: source.heroOwner ?? source.owner ?? -1, srcHeroIdx: source.heroIdx ?? -1,
      tgt: loc.kind === 'hero'
        ? { kind: 'hero', owner: loc.owner, heroIdx: loc.heroIdx }
        : { kind: 'creature', owner: seite ?? loc.owner, heroIdx: loc.heroIdx, zoneSlot: loc.slotIdx },
      vorBurn: loc.kind === 'hero' ? (target.statuses?.burned ? 1 : 0) : (target.counters?.burned ? 1 : 0),            // Status VOR der Salve (Anzeige zaehlt von hier weiter)
      vorPoison: loc.kind === 'hero' ? (target.statuses?.poisoned ? (target.statuses.poisoned.stacks || 1) : 0) : (target.counters?.poisoned ? (target.counters.poisonStacks || 1) : 0),
      arrows, total: amount, hpVor, hpNach: Math.max(0, hpVor - amount), maxHp: Math.max(1, Math.round(info.maxHp || (loc.kind === 'creature' ? engine._getCardDB?.()?.[target.name]?.hp : 0) || hpVor || 1)),
      seed: ((engine.gs?.turn || 1) * 131 + (engine._damageCallsTotal || 0) * 17 + namen.length) & 0xffff,
    };
    const sch = engine._pfeilSchild;
    if (sch && sch.aktiv) {                                    // die zurueckgehaltene Standard-Animation reist als Ersatz mit
      const t0 = sch.puffer.length ? sch.puffer[0][3] : 0;
      if (sch.puffer.length) payload.ersatz = sch.puffer.map(([ev, data, , t]) => [ev, data, t - t0]);   // Abstand zum ersten Ereignis (ms)
      sch.puffer = []; sch.aktiv = false; sch.fertig = true;   // ab hier laufen Folgeanimationen (Statuswirkungen, Reaktionen) wieder wie gewohnt
    }
    engine._broadcastEvent('play_arrow_salvo', payload);
    await engine._delay(PFEIL_SALVE_MS);
    return true;
  } catch (e) { try { console.error('[Pfeilsalve]', e.message); } catch (e2) { /* still */ } return false; }
}

// ───────────── Kugelhagel (Definitely not Andras, the Human Weapon; nur Darstellung) ─────────────
//  Seine Attacks treffen ALLE Ziele des Gegners; die Standard-Animation der Attack wird überschrieben (wie bei den Pfeilen): EIN Kugelhagel (`play_bullet_storm`, public/app-board.jsx) von seinem
//  Heldenfeld auf alle gegnerischen Ziele. Er läuft beim ERSTEN Treffer der Attack (vor dem HP-Abzug; `KUGELHAGEL_MS` Wartezeit) — danach (`schild.gespielt`) laufen die Folgetreffer ohne Bild und ohne Wartezeit.
const KUGELHAGEL_MS = 1500;

/** Alle Ziele, die der Gegner kontrolliert (lebende Helden und Kreaturen/Support-Karten), als Anzeigeziele. */
function kugelhagelZiele(engine, pi) {
  const gegner = new Set(engine.opponentsOf(pi));
  const ziele = [];
  for (const g of gegner) {
    for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(g)) {
      if (hero?.name && hero.hp > 0) ziele.push({ kind: 'hero', owner: physOwner, heroIdx });
    }
  }
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown || !gegner.has(engine.kontrolleurVon(inst))) continue;
    if (inst.zoneSlot < 0 || (inst.counters?.currentHp ?? 1) <= 0 || !engine.isChoosableAsCreature(inst, engine.getEffectiveCardData(inst))) continue;   // nur Ziele (auch belebte Moana-Ausrüstung), keine Equips/Anhängsel/Abilities
    ziele.push({ kind: 'creature', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot });
  }
  return ziele;
}

/** Hat der Held der Quelle den Heldenvertrag `kugelhagel` (Definitely not Andras), auch als gewonnener Effekt? */
function kugelhagelHeld(engine, source) {
  const hero = heroFromSource(engine, source);
  return !!(hero && hero.hp > 0 && require('./_gained-effects-shared').heroScriptOf(hero)?.kugelhagel);
}

/** Öffnet das Schild für die Hauptattack (aufgerufen aus der automatischen Zielwahl des Helden, `engine._trefferAlleAuto`): die Standardbilder bis zum ersten Treffer zurückhalten. Geschlossen von `clearArmedArrows`. */
function kugelSchildOeffnen(engine) {
  try {
    if (engine._fastMode || engine._inMctsSim || engine._aborted || !engine.room || !pfeilSalveGewuenscht(engine)) return null;
    if (engine._pfeilSchild && engine._pfeilSchild.kugel && !engine._pfeilSchild.fertig) return engine._pfeilSchild;
    const schild = { puffer: [], aktiv: true, davor: engine._pfeilSchild || null, kugel: true, t0: Date.now() };   // `t0`: Sicherheitsnetz — ein vergessenes Schild hält nach 30 s nichts mehr zurück (Engine `_broadcastEvent`)
    engine._pfeilSchild = schild;
    return schild;
  } catch (e) { return null; }
}

/**
 * Zeigt den Kugelhagel einmal je Attack (erster Treffer). Rückgabe `null` = nicht zuständig (Held ohne Vertrag), `true` = lief / lief schon / Folgetreffer, `false` = nicht gezeigt (niemand spielt ihn).
 * Unabhängig vom Schild: der Hagel selbst hängt nur am Heldenvertrag; „einmal je Attack" über die Identität des Wurfprotokolls der Hauptattack.
 */
async function kugelhagel(engine, source) {
  try {
    if (!source || !kugelhagelHeld(engine, source)) return null;
    const gs = engine.gs;
    if (gs._alleZieleLaeuft) return true;                // Folgetreffer: kein zweiter Hagel, keine Wartezeit
    const schluessel = gs._spellDamageLog || null;
    if (schluessel && engine._kugelSchluessel === schluessel) return true;   // dieser Wurf hat seinen Hagel schon gehabt
    const schild = (engine._pfeilSchild && engine._pfeilSchild.kugel) ? engine._pfeilSchild : null;
    if (!pfeilSalveGewuenscht(engine)) { if (schild) pfeilSchildSchliessen(engine, schild); return false; }   // niemand zeigt ihn: die Standardbilder laufen
    const pi = source.controller ?? source.owner;
    const ziele = kugelhagelZiele(engine, pi);
    if (!ziele.length) return false;
    engine._kugelSchluessel = schluessel;
    if (schild) { schild.gespielt = true; schild.puffer = []; schild.aktiv = true; }   // zurückgehaltene Standardbilder verwerfen; das Schild bleibt bis zum Ende der Attack offen
    engine._broadcastEvent('play_bullet_storm', {
      srcOwner: source.heroOwner ?? source.owner, srcHeroIdx: source.heroIdx, targets: ziele,
      seed: ((gs.turn || 1) * 97 + (engine._damageCallsTotal || 0) * 13) & 0xffff,
    });
    await engine._delay(KUGELHAGEL_MS);
    return true;
  } catch (e) { try { console.error('[Kugelhagel]', e.message); } catch (e2) { /* still */ } return false; }
}

/** Schild um die Folgetreffer (Reruns): deren Standardbilder fallen weg. Rückgabe: Schild zum Schließen. */
function kugelSchildFuerFolgetreffer(engine) {
  const schild = { puffer: [], aktiv: true, davor: engine._pfeilSchild || null, kugel: true, gespielt: true };
  engine._pfeilSchild = schild;
  return schild;
}
function kugelSchildVerwerfen(engine, schild) {
  if (!schild) return;
  if (engine._pfeilSchild === schild) engine._pfeilSchild = schild.davor || null;
  schild.puffer = []; schild.aktiv = false; schild.fertig = true;   // verworfen, nicht nachgespielt
}

/**
 * Archer (Kreatur): EIN Pfeil von der Zone des Archers zum Ziel statt des Blitzes (nur Darstellung). Wartet den Flug ab (`ARCHER_PFEIL_MS`), BEVOR der Aufrufer den Schaden anwendet:
 * Schadenszahl, HP-Anzeige und Treffer-Blitz kommen danach wie gewohnt aus dem Zustandsvergleich des Clients und liegen damit genau auf dem Einschlag (die Zahl ist der echte Schaden).
 * Rueckgabe `true`, wenn die Animation lief (der Aufrufer spielt den alten Blitz dann nicht). Spielt niemand sie, `false`: alter Blitz mit kurzer Wartezeit.
 * ★ VERMERK: Creatures sind noch nicht animiert — die Quelle ist die Support-Zone des Archers; sobald es animierte Creature-Sprites gibt, auf deren Sprite umstellen (Client: `app-fx-52.jsx`, `P.srcKind: 'creature'`).
 * `ziel` = { type: 'hero' | 'equip', owner, heroIdx, slotIdx }, `ersatz` = Standardanimation fuer Clients ohne Pfeil.
 */
const ARCHER_PFEIL_MS = 780;
async function archerPfeil(engine, srcInst, ziel, ersatz) {
  try {
    if (!srcInst || !ziel || engine._fastMode || engine._inMctsSim || engine._aborted || !engine.room || !pfeilSalveGewuenscht(engine)) return false;
    const seite = engine.physicalSide ? engine.physicalSide(srcInst) : srcInst.owner;
    engine._broadcastEvent('play_arrow_salvo', {
      einzel: true, srcKind: 'creature', srcOwner: seite, srcHeroIdx: srcInst.heroIdx, srcZoneSlot: srcInst.zoneSlot,
      tgt: ziel.type === 'hero' ? { kind: 'hero', owner: ziel.owner, heroIdx: ziel.heroIdx } : { kind: 'creature', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: ziel.slotIdx },
      arrows: [{ n: 'Archer Arrow' }], total: 0, hpVor: 0, hpNach: 0, maxHp: 1, seed: ((engine.gs?.turn || 1) * 53 + (engine._damageCallsTotal || 0) * 7) & 0xffff,
      ...(ersatz ? { ersatz: [ersatz] } : {}),
    });
    await engine._delay(ARCHER_PFEIL_MS);
    return true;
  } catch (e) { return false; }
}

// ───────────── internals ─────────────

/** Resolve the Hero object from an attack damage source. */
function heroFromSource(engine, source) {
  // Styx 28.9.: Angriffe geliehener Helden tragen `heroOwner` (Brettseite);
  // `owner` ist der Kontrolleur.
  const seite = source.heroOwner ?? source.owner ?? source.controller ?? -1;
  const hi = source.heroIdx ?? -1;
  if (seite < 0 || hi < 0) return null;
  return engine.gs.players[seite]?.heroes?.[hi] || null;
}

/** Collapse a damage-target (hero object OR creature instance) into a
 *  { kind, owner, heroIdx, slotIdx?, inst? } descriptor. */
function resolveTargetLocation(engine, target) {
  // Hero
  for (let p = 0; p < engine.playerCount(); p++) {
    const ps = engine.gs.players[p];
    if (!ps) continue;
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      if (ps.heroes[hi] === target) return { kind: 'hero', owner: p, heroIdx: hi };
    }
  }
  // Creature — target IS a CardInstance
  if (target?.zone === 'support' && typeof target.id === 'string') {
    return { kind: 'creature', owner: target.owner, heroIdx: target.heroIdx, slotIdx: target.zoneSlot, inst: target };
  }
  return null;
}

async function applyBurnToTarget(engine, pi, loc, sourceLabel) {
  if (loc.kind === 'hero') {
    // „the target" des Angriffs steht fest (Als Ruling 9.10.).
    await engine.addHeroStatus(loc.owner, loc.heroIdx, 'burned', {
      appliedBy: pi, _skipReactionCheck: true, festesZiel: true,
    });
  } else if (loc.kind === 'creature' && loc.inst) {
    const applied = await engine.applyCreatureStatus(loc.inst, 'burned', {
      sourceOwner: pi,
      source: sourceLabel,
    });
    if (applied) engine.log('creature_burned', { card: loc.inst.name, owner: loc.inst.owner, by: sourceLabel });
  }
}

async function applyPoisonStacksToTarget(engine, pi, loc, stacks, sourceLabel) {
  if (stacks <= 0) return;
  if (loc.kind === 'hero') {
    await engine.addHeroStatus(loc.owner, loc.heroIdx, 'poisoned', {
      addStacks: stacks, appliedBy: pi, _skipReactionCheck: true, festesZiel: true,   // „the target" des Angriffs (Als Ruling 9.10.)
    });
  } else if (loc.kind === 'creature' && loc.inst) {
    await engine.applyCreatureStatus(loc.inst, 'poisoned', {
      stacks, addStacks: true,
      sourceOwner: pi,
      source: sourceLabel,
    });
    engine.log('creature_poisoned', {
      card: loc.inst.name, owner: loc.inst.owner, stacks, total: loc.inst.counters?.poisonStacks, by: sourceLabel,
    });
  }
}

/**
 * Find the most recent Arrow chain link owned by `pi` that hasn't been
 * flagged as already-retriggered by an Arrow Slit. Used by Arrow Slit
 * to pick WHICH Arrow to re-activate.
 *
 * Pass `stopIdx` (Slit's own chain index) at resolve time so the scan
 * runs backwards from just BEFORE Slit — matching the card text's
 * "when you activate an Arrow Artifact". Without the stop index, an
 * Arrow chained ON TOP of Slit in the build phase would be picked
 * first because LIFO resolution processes higher indices first (and
 * they'd already be in the chain array at resolve time).
 *
 * At reactionCondition time the Slit isn't in the chain yet, so callers
 * pass no stopIdx and the scan simply goes from the end — which is
 * identically "the last arrow played so far". We tag the chosen link
 * with `_retriggeredByArrowSlit` so a subsequent Slit finds a
 * DIFFERENT arrow (multi-Slit stacking).
 */
function pickLastUntriggeredArrowLink(pi, chain, stopIdx = null) {
  const { loadCardEffect } = require('./_loader');
  if (!Array.isArray(chain) || chain.length === 0) return null;
  const start = (typeof stopIdx === 'number' && stopIdx >= 0)
    ? stopIdx - 1
    : chain.length - 1;
  for (let i = start; i >= 0; i--) {
    const link = chain[i];
    if (link.isInitialCard) continue;
    if (link.owner !== pi) continue;
    if (link._retriggeredByArrowSlit) continue;
    if (istPfeilArtefakt(link.cardName) && loadCardEffect(link.cardName)?.isArrow) return link;   // Magic Topaz (`isArrow`) ist kein „Arrow" Artifact
  }
  return null;
}

/**
 * Eine als REAKTION gespielte Attack, die Schaden macht (Epic Entrance, Party Crasher): vor dem Schlag öffnet das Pfeil-Fenster, danach werden die Pfeile abgeräumt
 * (Spielgestalter 24.12.2026: „Sofern sie Schaden zufügen, ja"). Die Reaktion löst mitten in einer Kette auf (`_inReactionCheck`), deshalb eine eigene Mini-Kette wie
 * `engine._pfeilFensterNachZielwahl`. `schlag` = der Schaden (läuft immer), `ziel` = sein Ziel als Zielobjekt (`{ id, type, owner, heroIdx, … }`). Reaction-Attacks ohne Schaden (Decapitating Strike, REVENGE!!!, Escape …) rufen das nicht auf.
 */
async function reaktionsAttackSchlag(engine, { name, pi, heroIdx, heroOwner, ziel = null }, schlagRoh) {
  // Eigenes Zielprotokoll mit genau diesem Ziel: „hits exactly 1 target" (Warhorse, The Master's Sword …) liest sonst das der Karte, auf die reagiert wird — oder gar keines.
  const schlag = async () => {
    const zurueck = engine.eigenesZielprotokoll(name);
    if (ziel) engine.gs._spellDamageLog.push(ziel);
    try { return await schlagRoh(); } finally { zurueck(); }
  };
  const seite = Number.isInteger(heroOwner) ? heroOwner : pi;
  const hero = engine.gs.players[seite]?.heroes?.[heroIdx];
  if (!hero?.name || engine._inMctsSim) return schlag();
  const vorher = (hero._armedArrows || []).length;
  if (hero.hp > 0 && !engine.gs.result) {
    const aussen = engine._inReactionCheck;
    engine._inReactionCheck = false;
    try {
      await engine.executeCardWithChain({
        cardName: name, owner: pi, cardType: 'Attack', goldCost: 0, heroIdx, casterOwner: seite, casterCheck: false, resolve: null, fromBoard: true, nurPfeile: true,
      });
    } finally { engine._inReactionCheck = aussen; }
  }
  try { return await schlag(); }
  finally { if (vorher === 0 && ((hero._armedArrows || []).length > 0 || hero._arrowsChainedCount != null)) await clearArmedArrows(engine, pi); }
}

module.exports = {
  nurPfeileUeberDerAttack,
  istPfeilArtefakt,
  reaktionsAttackSchlag,
  kugelhagel, kugelhagelZiele, kugelSchildOeffnen, kugelhagelHeld, kugelSchildFuerFolgetreffer, kugelSchildVerwerfen, KUGELHAGEL_MS,
  arrowTriggerCondition,
  attackDealsNoDamage,
  armAttackerWithArrow,
  noteArrowActivated,
  applyArrowsBeforeDamage,
  applyArrowsZero,
  heroHatScharfeHydra,
  hydraScharf,
  hydraWirdNullen,
  applyArrowsAfterDamage,
  clearArmedArrows,
  pfeilNamen,
  pfeilSalveGewuenscht,
  pfeilSchildOeffnen,
  pfeilSchildSchliessen,
  pfeilSalve,
  archerPfeil,
  PFEIL_SCHILD_EVENTE,
  PFEIL_SALVE_MS,
  pickLastUntriggeredArrowLink,
};
