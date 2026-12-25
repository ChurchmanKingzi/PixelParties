// ═══════════════════════════════════════════
//  CARD EFFECT: "Arrival from the Cosmic Depths"
//  Spell (Summoning Magic Lv0, Normal)
//  Cosmic Depths archetype.
//
//  Two-step effect:
//  1. Choose a "Cosmic Depths" Creature from your
//     deck and PLACE it (silent, no on-summon
//     hooks) into a free Support Zone of a Hero
//     your opponent controls.
//  2. Then choose a "Cosmic Depths" Creature 1
//     LEVEL HIGHER and SUMMON it (real summon —
//     hooks fire) onto a Hero you control as an
//     additional Action.
//
//  This counts as an additional Action overall
//  (`inherentAction: true`). HOPT key
//  `arrival-from-the-cosmic-depths:${pi}` enforces
//  the once-per-turn play limit.
//
//  Eligibility for the FIRST pick: only CD
//  Creatures whose lvl+1 counterpart also exists
//  somewhere in your deck (post-removal of the
//  first pick) AND can be NORMALLY summoned by
//  one of your Heroes — alive, not frozen /
//  stunned / bound, meets the level + spell-school
//  requirement, and passes the per-card canSummon
//  gate. CD Creatures with no eligible Hero for
//  their lvl+1 counterpart are filtered out so the
//  spell can't fizzle on the second step. With no
//  valid (first, upgrade) pair Arrival itself is
//  grayed out in hand.
//
//  The second half is a NORMAL summon, NOT a place:
//  it must go onto a Hero capable of summoning the
//  Creature at its required level. Dead, Frozen,
//  Stunned, negated, or Bound Heroes cannot host it.
//  (The first-half placement onto opp is the only
//  "place" semantics in this card.)
//
//  Invader gate: the second-half summon is a real
//  summon by a "Cosmic" card (Arrival itself), so
//  Invader's "summoned by Cosmic" restriction is
//  satisfied. The first-half placement is also
//  performed by a Cosmic card, so Invader is
//  technically allowed there too — but Invader is
//  Lv4 with no Lv5 counterpart, so it's
//  automatically excluded by the level-up rule
//  from the first-pick gallery.
// ═══════════════════════════════════════════

const { hasCardType, kreaturZonenZahl } = require('./_hooks');
const {
  COSMIC_DEPTHS_CREATURES, isCosmicCard,
  canSummonInvaderViaSource, deckPlatzMitLevel,
} = require('./_cosmic-shared');
const { opponentOfGs } = require('./_opp');
const { deckAusgangGesperrt } = require('./_pfad-shared');

const CARD_NAME = 'Arrival from the Cosmic Depths';
const HOPT_PREFIX = 'arrival-from-the-cosmic-depths';
const ANIM_PORTAL = 'cosmic_summon';

function hoptUsed(gs, pi) {
  return gs.hoptUsed?.[`${HOPT_PREFIX}:${pi}`] === gs.turn;
}
function stampHopt(gs, pi) {
  if (!gs.hoptUsed) gs.hoptUsed = {};
  gs.hoptUsed[`${HOPT_PREFIX}:${pi}`] = gs.turn;
}

/**
 * Deck CD Creature names that have at least one valid lvl+1 counterpart
 * remaining in the deck AFTER one copy of `name` is removed. Returns a
 * Set so callers can filter the gallery cheaply.
 *
 * Edge case: if multiple copies of the same name exist in the deck, the
 * second copy survives the first-pick splice and could itself be a
 * lvl+1 candidate. We re-tally per check.
 */
function deckCdCreaturesByLevel(engine, pi, jeKopie = false) {
  const cardDB = engine._getCardDB();
  const ps = engine.gs.players[pi];
  const byLevel = {};
  for (const [i, cn] of (ps?.mainDeck || []).entries()) {
    if (!COSMIC_DEPTHS_CREATURES.has(cn)) continue;
    const cd = cardDB[cn];
    if (!cd) continue;
    const lvl = engine.kreaturStufeIn(pi, cn, 'deck', jeKopie ? i : null);   // `jeKopie`: eine Kopie kann dauerhaft gesenkt sein (Rocky Slime)
    if (!byLevel[lvl]) byLevel[lvl] = [];
    byLevel[lvl].push(cn);
  }
  return byLevel;
}

/**
 * Can this Hero NORMALLY summon `cd`? Mirrors the gate The Cosmic Depths
 * uses: alive, not frozen / stunned / bound, and meets the level +
 * spell-school requirement (heroMeetsLevelReq accounts for negation,
 * Wisdom, ascension bypasses, Forager reductions, etc.).
 */
function canHeroSummonCd(engine, pi, heroIdx, cd) {
  const ps = engine.gs.players[pi];
  const hero = ps?.heroes?.[heroIdx];
  if (!hero?.name) return false;
  if (hero.hp <= 0) return false;
  if (!require('./_summon-eligibility').heroAgiert(hero)) return false;   // Welle 11 (Al, R5): „summon" erfordert einen aktionsfähigen Beschwörer (nicht Frozen/Stunned/Webbed/Bound/Negated) — `heroAgiert`.
  if (require('./_summon-eligibility').heroActionLocked(engine, engine.heroSideOf(pi, hero), heroIdx, pi)) return false;   // „as an additional Action": Aktionssperren, Duigno, Mission ohne Ladung
  return engine.heroMeetsLevelReq(pi, heroIdx, cd);
}

/**
 * Free Support Zones on your Heroes that could host a normal summon of
 * `cd`. One entry per FREE zone across every eligible Hero.
 */
function eligibleOwnSlotsFor(engine, pi, cd) {
  if (!engine.gs.players[pi]) return [];
  // Kontrolle statt Seite (Styx 28.9.): „a Hero you control" — auch
  // uebernommene Helden der Gegenspalte; jede Zone traegt `owner`.
  // W62a: + Zone einer GLEICHNAMIGEN Creature (Alice-Teilung) — `beschwoerZonenFuer`.
  return engine.beschwoerZonenFuer(pi, cd.name, { nachKontrolle: true })
    .filter(z => canHeroSummonCd(engine, z.owner, z.heroIdx, cd))
    .map(z => ({ owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx, ...(z.shared ? { shared: true, stackDepth: z.stackDepth } : {}) }));   // W63a: geteilte Zone (Alice) vorn
}

/**
 * Whether Arrival can summon CD Creature `name` onto our side right
 * now: an eligible Hero with a free slot exists AND the per-card
 * canSummon gate (e.g. Invader's "by Cosmic" + 1-at-a-time cap) passes.
 * `_summonedByCosmic` + `_summonedBy` flags are passed so Invader's
 * canSummon sees Arrival as a valid Cosmic source.
 */
function isCdSummonableForArrival(engine, pi, name) {
  const cardDB = engine._getCardDB();
  const cd = cardDB[name];
  if (!cd) return false;
  if (!canSummonInvaderViaSource(name, CARD_NAME)) return false;
  if (engine.getSummonBlockedFor(pi, name)) return false;   // Beschwörungssperre (Shadowy Slime, Grinning Cat auf der Hand …)
  if (eligibleOwnSlotsFor(engine, pi, cd).length === 0) return false;
  if (!engine.isCreatureSummonable(name, pi, -1, {
    _summonedByCosmic: true,
    _summonedBy: CARD_NAME,
  })) return false;
  return true;
}

/** First-pick eligibility: CD Creature in deck, has a lvl+1 counterpart that
 *  at least one of your Heroes can NORMALLY summon. Without an eligible
 *  Hero for the second half the card itself grays out. */
function firstPickCandidates(engine, pi) {
  const byLevel = deckCdCreaturesByLevel(engine, pi), kopien = deckCdCreaturesByLevel(engine, pi, true);
  const out = new Set();
  for (const [lvlStr, names] of Object.entries(byLevel)) {
    const lvl = parseInt(lvlStr, 10);
    const upgrades = kopien[lvl + 1];
    if (!upgrades || upgrades.length === 0) continue;
    // Restrict to upgrades that can ACTUALLY be summoned: hero level/
    // status check + per-card canSummon gate. A spell can't fizzle on
    // its committed second step, so filter these out at the gallery.
    const summonableUpgrades = upgrades.filter(u => isCdSummonableForArrival(engine, pi, u));
    if (summonableUpgrades.length === 0) continue;
    for (const name of names) {
      if (engine.getSummonBlockedFor(pi, name)) continue;   // auch das Platzieren beim Gegner ist eine Beschwörung durch `pi`
      // For names that have only ONE copy in deck, ensure the upgrade
      // pool isn't exclusively that name (defensive — same name in
      // adjacent level slots is impossible per the data, but kept for
      // future-proofing).
      const upgradesUsable = summonableUpgrades.filter(u => !(u === name && summonableUpgrades.length === 1 && names.length === 1));
      if (upgradesUsable.length === 0) continue;
      out.add(name);
    }
  }
  return out;
}

function oppFreeSlots(engine, oppIdx) {
  const out = [];
  // „a Hero your opponent controls": Kontrolle statt Spalte (auch der eigene Held, den er gestohlen hat); `owner` = Brettseite.
  const helden = engine.heroesControlledBy(oppIdx, { auchGeloeschte: true }).sort((a, b) => (a.physOwner === oppIdx ? 0 : 1) - (b.physOwner === oppIdx ? 0 : 1));
  for (const { physOwner, heroIdx: hi } of helden) {
    // The first-half is a "place" — any Hero's Support Zone qualifies,
    // including dead / Frozen / Stunned / negated Heroes and the column
    // of a deleted Hero (Nr. 117).
    if (engine.isSupportZoneLocked(physOwner, hi, { via: 'place' })) continue;   // Tri Fecta & Co. nehmen nichts auf
    const zones = engine.gs.players[physOwner].supportZones?.[hi] || [[], [], []];
    for (let zi = 0; zi < kreaturZonenZahl(zones); zi++) {
      if ((zones[zi] || []).length === 0) {
        out.push({ owner: physOwner, heroIdx: hi, slotIdx: zi });
      }
    }
  }
  return out;
}

module.exports = {
  // ★ FIZZELT die Karte (Wirker beim Auflösen handlungsunfähig, v1328) oder wird sie NEGIERT (Kette), war sie GESPIELT → Stempel (Engine: `_noteFizzledPlay`;
  // Spielgestalter-Entscheidung 16.11.2026: ein Einmal-Limit ist mit dem Beginn der Aktivierung verbraucht).
  onFizzledPlay: ({ engine, gs, pi }) => { stampHopt(gs, pi); },

  inherentAction: true, // Treated as a free additional Action when cast.

  // CPU eval declaration — Arrival's second-half summon comes
  // directly from deck, which triggers Cosmic Manipulation if it's
  // in hand. Tagging this lets the CPU's hand-card valuation and the
  // candidate ranker reward Arrival plays specifically when CM is
  // already loaded.
  cpuMeta: {
    directDeckSummon: true,
  },

  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true;
    if (hoptUsed(gs, pi)) return false;
    if (deckAusgangGesperrt(engine, pi)) return false;   // Knight of Kings [B]: beide Kreaturen kommen aus dem Deck
    // First half needs a free zone on opp's side (any Hero, even dead).
    if (oppFreeSlots(engine, opponentOfGs(gs, pi)).length === 0) return false;
    // Second half needs an eligible (first, summonable upgrade) pair —
    // an upgrade is "summonable" only if some own Hero can host the
    // normal summon (alive, not frozen/stunned/bound, meets level
    // requirement, passes per-card canSummon). When no pair exists the
    // card grays out in hand.
    if (firstPickCandidates(engine, pi).size === 0) return false;
    return true;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      const ps = gs.players[pi];
      if (!ps) return;
      if (hoptUsed(gs, pi)) return;
      // HOPT-stamp eagerly — once we commit to the play, the slot is
      // burned even if a mid-prompt cancel ends step 1 early.
      stampHopt(gs, pi);

      // ── STEP 1: Build candidate gallery and pick the first creature
      const cardDB = engine._getCardDB();
      const candidates = firstPickCandidates(engine, pi);
      if (candidates.size === 0) {
        engine.log('arrival_fizzle', { player: ps.username, reason: 'no_first_pick' });
        return;
      }

      // Count copies per name in deck for the gallery display.
      const countMap = {};
      for (const cn of (ps.mainDeck || [])) {
        if (candidates.has(cn)) countMap[cn] = (countMap[cn] || 0) + 1;
      }
      const gallery = Object.entries(countMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, count]) => ({ name, source: 'deck', count }));

      const firstChosen = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: gallery,
        title: CARD_NAME,
        description: 'Choose a "Cosmic Depths" Creature to PLACE on your opponent\'s side. (Only Creatures with a lvl+1 counterpart available are listed.)',
        cancellable: false,
      });
      if (!firstChosen?.cardName || !candidates.has(firstChosen.cardName)) {
        engine.log('arrival_fizzle', { player: ps.username, reason: 'first_pick_invalid' });
        return;
      }
      const firstName = firstChosen.cardName;
      const firstCd = cardDB[firstName];
      if (!firstCd) return;
      const firstLvl = engine.kreaturStufeIn(pi, firstName, 'deck');   // bevor sie das Deck verlässt

      // ── STEP 2: Pick the opp zone (one slot per opp hero)
      let oppSlots = oppFreeSlots(engine, oi);
      if (oppSlots.length === 0) {
        engine.log('arrival_fizzle', { player: ps.username, reason: 'no_opp_slot' });
        return;
      }
      // `owner` is required — the client's zonePick highlight
      // hit-tests on `z.owner ?? myIdx`, so without an explicit
      // owner the prompt lights up the caster's OWN zones instead
      // of the opponent's.
      const oppZones = oppSlots.map(s => ({
        owner: s.owner,
        heroIdx: s.heroIdx, slotIdx: s.slotIdx,
        label: `${gs.players[s.owner].heroes?.[s.heroIdx]?.name || 'Hero'} — Slot ${s.slotIdx + 1}`,
      }));
      const promptCtx = engine._createContext(ctx.card, {});
      const oppPick = await promptCtx.promptZonePick(oppZones, {
        title: CARD_NAME,
        description: `Place ${firstName} into which of your opponent's zones?`,
        cancellable: false,
      });
      if (!oppPick) return;
      const oppFeld = oppPick.owner ?? oi;   // Brettseite des Zielhelden

      // Splice the chosen copy out of the deck. Match by exact name —
      // any copy is equivalent for placement purposes.
      // Erste-Runden-Immunität: beim Geschützten wird nichts platziert — die Karte ist gespielt und verpufft (die Creature bleibt im Deck, ohne sie entfällt auch die zweite).
      if (engine.ersterZugGeschuetzt(oi, pi)) { engine.log('arrival_fizzle', { player: ps.username, reason: 'turn-1 protection' }); return; }
      const _taken_firstDeckIdx = await engine.deckEntnahme(ps,  firstName, { source: CARD_NAME, shuffle: true });   // v820: Stapel-Schicht
      if (!_taken_firstDeckIdx) return; // Shouldn't happen post-prompt

      engine._broadcastEvent('play_zone_animation', {
        type: ANIM_PORTAL,
        owner: oppFeld, heroIdx: oppPick.heroIdx, zoneSlot: oppPick.slotIdx,
      });
      await engine._delay(450);

      // REAL SUMMON on the opponent's side — "place" in card text
      // means "summon regardless of level" AND "any Hero's Support
      // Zone (alive/dead/Frozen/Stunned/negated/Bound)". `isPlacement`
      // declares this so the engine bypasses the normal-summoning
      // incapacitation gates. Owner is OPP since the slot is on their
      // side, but `_summonedByPlayer: pi` ensures the post-summon
      // hand-reaction window (Cosmic Manipulation, etc.) routes back
      // to YOUR hand — you're the one summoning out of your own deck,
      // even though the body lands on opp's side.
      const placeRes = await engine.summonCreatureWithHooks(firstName, oppFeld, oppPick.heroIdx, oppPick.slotIdx, {
        source: CARD_NAME,
        isPlacement: true, controller: engine.kontrolleurVonHeld(oppFeld, oppPick.heroIdx),
        _stapelBesitzer: pi,   // Spielgestalter 22.12.2026: die Karte gehört dem, aus dessen Deck sie kommt — sie geht später in SEINE Stapel
        hookExtras: {
          _summonedBy: CARD_NAME,
          _summonedByCosmic: true,
          ...engine.deckHookExtras(),
          _summonedByPlayer: pi,
        },
      });
      if (!placeRes) {
        engine.returnToPile(ps, 'deck', firstName);   // nicht gelandet: zurück ins Deck (negiert liegt sie schon an ihrem Ziel)
        engine.log('arrival_fizzle', { player: ps.username, reason: 'opp_place_failed' });
        return;
      }
      engine.log('arrival_place', {
        player: ps.username, card: firstName, oppHero: gs.players[oppFeld]?.heroes?.[oppPick.heroIdx]?.name,
      });

      // ── STEP 3: Pick the lvl+1 second creature, summon on own side.
      // Re-tally the deck since we just removed one copy. Filter to
      // creatures an own Hero can ACTUALLY summon — first-half placement
      // could in principle have shifted state (e.g. a freshly placed
      // Cosmic Depths creature triggering a passive that froze a Hero),
      // so we re-check rather than trust the play-time filter.
      const upgradeLvl = firstLvl + 1;
      const upgradeNames = (ps.mainDeck || []).filter((cn, i) => {
        if (!COSMIC_DEPTHS_CREATURES.has(cn)) return false;
        const cd = cardDB[cn];
        if (!cd || engine.kreaturStufeIn(pi, cn, 'deck', i) !== upgradeLvl) return false;
        return isCdSummonableForArrival(engine, pi, cn);
      });
      if (upgradeNames.length === 0) {
        // Should be rare given firstPickCandidates' filter, but
        // defensive — if state shifted mid-resolve, log and exit.
        engine.log('arrival_fizzle', { player: ps.username, reason: 'no_upgrade' });
        return;
      }

      const upgradeCounts = {};
      for (const cn of upgradeNames) upgradeCounts[cn] = (upgradeCounts[cn] || 0) + 1;
      const upgradeGallery = Object.entries(upgradeCounts)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, count]) => ({ name, source: 'deck', count }));

      const secondChosen = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: upgradeGallery,
        title: CARD_NAME,
        description: `Choose a Lv${upgradeLvl} "Cosmic Depths" Creature to summon on your own side.`,
        cancellable: false,
      });
      if (!secondChosen?.cardName) return;
      const secondName = secondChosen.cardName;

      // Invader gate: Arrival is a Cosmic card (name contains "Cosmic"),
      // so Invader IS allowed. canSummonInvaderViaSource confirms.
      if (!canSummonInvaderViaSource(secondName, CARD_NAME)) {
        engine.log('arrival_fizzle', { player: ps.username, reason: 'invader_gate' });
        return;
      }

      if (!ps.mainDeck.includes(secondName)) return;

      // ── STEP 4: Pick own-side zone, summon with hooks.
      // Only Heroes that can NORMALLY summon `secondName` are offered —
      // dead, Frozen, Stunned, Bound, or level-incapable Heroes are
      // excluded. The second half is a real summon, not a place.
      const secondCd = cardDB[secondName];
      const ownSlots = secondCd ? eligibleOwnSlotsFor(engine, pi, secondCd) : [];
      if (ownSlots.length === 0) {
        engine.log('arrival_fizzle', { player: ps.username, reason: 'no_own_slot' });
        return;
      }
      const ownZones = ownSlots.map(s => ({
        owner: s.owner,   // Kontrolle statt Seite (Styx 28.9.)
        heroIdx: s.heroIdx, slotIdx: s.slotIdx,
        label: `${gs.players[s.owner]?.heroes?.[s.heroIdx]?.name || 'Hero'} — Slot ${s.slotIdx + 1}${s.shared ? ` (×${s.stackDepth})` : ''}`,
        ...(s.shared ? { shared: true, stackDepth: s.stackDepth } : {}),   // W63a: geteilte Zone (Alice) vorn, mit Kennzeichen
      }));
      const ownPick = await promptCtx.promptZonePick(ownZones, {
        title: CARD_NAME,
        description: `Summon ${secondName} onto which of your Heroes?`,
        cancellable: false,
      });
      if (!ownPick) return;
      // Kontrolle statt Seite (Styx 28.9.): Antwort ohne `owner` = eigene
      // Seite; fehlt dort die Zone, die einzige passende der Liste.
      const ownZiel = ownSlots.find(z => z.owner === (ownPick.owner ?? pi)
          && z.heroIdx === ownPick.heroIdx && z.slotIdx === ownPick.slotIdx)
        || ownSlots.find(z => z.heroIdx === ownPick.heroIdx && z.slotIdx === ownPick.slotIdx);
      if (!ownZiel) return;
      const ownSeite = ownZiel.owner;

      if (!(await engine.deckEntnahme(ps, deckPlatzMitLevel(engine, pi, secondName, upgradeLvl), { source: CARD_NAME, shuffle: true, genauDiese: true }))) return;   // v820: Stapel-Schicht

      engine._broadcastEvent('play_zone_animation', {
        type: ANIM_PORTAL,
        owner: ownSeite, heroIdx: ownPick.heroIdx, zoneSlot: ownPick.slotIdx,
      });
      await engine._delay(550);

      // REAL SUMMON — fires onPlay / onCardEnterZone with the cosmic
      // flags so Life-Searcher / Invader / Cosmic Manipulation react.
      const zweite = await engine.summonCreatureWithHooks(secondName, ownSeite, ownPick.heroIdx, ownPick.slotIdx, {
        source: CARD_NAME, alsZusatzaktion: true,
        ...(ownSeite !== pi ? { controller: pi } : {}),
        hookExtras: {
          _summonedByCosmic: true,
          _summonedBy: CARD_NAME,
          ...engine.deckHookExtras(),
        },
      });

      if (!zweite) engine.returnToPile(ps, 'deck', secondName);

      engine.log('arrival_summon', {
        player: ps.username,
        first: firstName, second: secondName,
        ownHero: gs.players[ownSeite]?.heroes?.[ownPick.heroIdx]?.name,
      });
      engine.sync();
    },
  },
};
