// ═══════════════════════════════════════════
//  CARD EFFECT: "Mischief Invasion"
//  Spell — Summoning Magic Lv1
//
//  N = Frozen targets on the board.
//
//  1) Choose up to N "Mischief Militia" Creatures
//     from your hand and summon each as an
//     additional Action. EACH chosen Creature is
//     summoned by a Hero capable of summoning it
//     normally (alive, sufficient ability levels
//     for the Creature's level / schools, not
//     Frozen / Stunned / Negated / Bound (all
//     levels, Welle 10), with a free Support
//     Zone). Per user spec, the total number of
//     Creatures selectable is the MAX BIPARTITE
//     MATCHING between MM Creatures in hand and
//     eligible (Hero, free-slot) pairs — so a
//     single Lv2-eligible slot allows at most one
//     Lv2 Creature, etc. Tighter Creatures
//     (fewest eligible slots) summon first so
//     looser ones don't gobble the constrained
//     slots.
//
//  2) Then choose `summonedCount` non-Frozen
//     targets and Freeze them for 1 turn —
//     `summonedCount` is how many actually
//     landed, not the cap.
//
//  Once per turn per player.
// ═══════════════════════════════════════════

const { hasCardType, kreaturZonenZahl } = require('./_hooks');
const {
  ARCHETYPE,
  countFrozenTargets,
  enumerateFreezableNonFrozenTargets,
  applyFreezeToTarget,
} = require('./_mischief-militia-shared');

const { heroActionLocked } = require('./_summon-eligibility');
const { mitEigenerAufloesung } = require('./_hand-resolve');
const CARD_NAME = 'Mischief Invasion';

// ─── Helpers ─────────────────────────────────

function _isMmCreature(cd) {
  return !!cd && cd.archetype === ARCHETYPE && hasCardType(cd, 'Creature');
}

/**
 * Can hero `heroIdx` legally host this card right now?
 * Mirrors the standard summoning gate:
 *   • Hero alive.
 *   • Hero not Frozen / Stunned / Negated / Bound / Webbed (alle Stufen, Welle 10 / Q44).
 *   • Spell-school requirement met via `heroMeetsLevelReq` (handles
 *     Performance, Mana Mining, Crystal multipliers, etc.).
 * Slot-level free-ness is checked separately when building slot list.
 */
function _heroCanHostCreature(engine, pi, heroIdx, cd, ctrl = pi) {
  const ps = engine.gs.players[pi];
  const hero = ps?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  // W20c (Al, 20.10.): nur der aktuelle Kontrolleur beschwoert mit dem Helden (ein abgegebener eigener Held faellt heraus).
  if (pi === ctrl && engine.heroSideOf(pi, hero) !== ctrl) return false;
  // Z6 (A06-27): "summon ... as additional Actions" ist eine echte Beschwoerung - Beschwoerungssperre des Kontrolleurs `ctrl`
  // und die Aktionssperren des Hosts gelten (Ruling 8.8./28.8., `_summon-eligibility`).
  if (engine.gs.players[ctrl]?.summonLocked) return false;
  if (heroActionLocked(engine, ctrl, heroIdx, pi)) return false;
  // Welle 10 (Al, Q44 / A06-rebelliokai-27): „'summon' erfordert grundsätzlich, dass der Beschwörer agieren kann, also nicht Frozen/Stunned ist" —
  // das Status-Tor gilt für ALLE Stufen (der frühere Lv-0-Sonderfall entfällt).
  {
    const s = hero.statuses || {};
    // Welle 12 (Al): Negated sperrt nicht (nur Frozen/Stunned/Bound/Webbed); die harte Form begrenzt ueber `heroMeetsLevelReq` auf Stufe 0.
    if (s.frozen || s.stunned || s.bound || s.webbed || s.berserked) return false;
  }
  if (!engine.isCreatureSummonable(cd.name, pi, heroIdx, { beschwoerer: ctrl })) return false;   // eigene Bedingungen; Surprise-Creatures (Banner Bearer) nur verdeckt
  if (!engine.heroMeetsLevelReq(pi, heroIdx, cd)) return false;
  return true;
}

/** Every free Support Zone of a Hero `pi` controls, with the host Hero index. */
function _enumerateFreeOwnSlots(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const slots = [];
  // Kontrolle statt Seite (Styx 28.9.): alle Helden, die `pi` kontrolliert
  // (auch uebernommene der Gegenspalte); `owner` = physische Seite.
  for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(pi)) {
    if (!hero?.name || hero.hp <= 0 || engine.isSupportZoneLocked(physOwner, hi, { via: 'summon' })) continue;
    const zones = engine.gs.players[physOwner]?.supportZones?.[hi] || [];
    for (let zi = 0; zi < kreaturZonenZahl(zones); zi++) {
      if ((zones[zi] || []).length === 0) {
        slots.push({ owner: physOwner, heroIdx: hi, slotIdx: zi, label: `${hero.name} — Slot ${zi + 1}` });
      }
    }
  }
  return slots;
}

/**
 * Free Support Zones whose Hero can legally host `cd` right now. Used
 * by the per-Creature destination prompt so the eligible-host list
 * reflects the live board state (a prior chained summon may have
 * killed a host, filled a slot, or otherwise narrowed the field).
 */
function _enumerateHostSlotsForCreature(engine, pi, cd) {
  const slots = _enumerateFreeOwnSlots(engine, pi);
  // ★ W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Beschwoerungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): mit Alice-Teilung des Beschwoerers
  // zaehlt auch die Zone einer GLEICHNAMIGEN Mischief-Militia-Creature — geteilte Zonen vorn (`_alice-shared.mitGeteilten`).
  return require('./_alice-shared').mitGeteilten(engine, pi, cd.name,
    slots.filter(s => _heroCanHostCreature(engine, s.owner, s.heroIdx, cd, pi)), {},
    z => _heroCanHostCreature(engine, z.owner, z.heroIdx, cd, pi));
}

/** Freie Zonen lebender Heroes der Gegenseite für Karten, die auf jede Seite dürfen (`playOnAnyHeroSide`, Chilly Wizard). */
function _fremdeZonen(engine, pi, name) {
  if (require('./_loader').loadCardEffect(name)?.playOnAnyHeroSide !== true) return [];
  const oi = engine.opponentOf(pi), ops = engine.gs.players[oi], out = [];
  (ops?.heroes || []).forEach((h, hi) => {
    if (!h?.name || h.hp <= 0 || engine.heroSideOf(oi, h) === pi || engine.isSupportZoneLocked(oi, hi, { cardName: name, via: 'summon' })) return;
    for (let si = 0; si < require('./_hooks').grundZonen(ops, hi); si++) if (((ops.supportZones?.[hi] || [])[si] || []).length === 0) out.push({ owner: oi, heroIdx: hi, slotIdx: si, fremd: true });
  });
  return out;
}

/** Darf irgendein Hero, den `pi` kontrolliert, diese Karte beschwören (ohne Blick auf seine eigenen Zonen)? */
function _hatBeschwoerer(engine, pi, cd) {
  return engine.heroesControlledBy(pi).some(({ physOwner, heroIdx }) => _heroCanHostCreature(engine, physOwner, heroIdx, cd, pi));
}

/** Freie Zonen für das Matching: die eigenen, dazu die gegnerischen (`fremd`) für einen Chilly Wizard in Hand oder Vorrat — er braucht keine freie eigene Zone. */
function _zonenFuerMatching(engine, pi) {
  const ps = engine.gs.players[pi];
  const anySide = [...(ps?.hand || []), ...(ps?.creationZone || [])].find(n => require('./_loader').loadCardEffect(n)?.playOnAnyHeroSide === true);
  return _enumerateFreeOwnSlots(engine, pi).concat(anySide ? _fremdeZonen(engine, pi, anySide) : []);
}

/** W63a: gibt es fuer `cd` mindestens eine GETEILTE Zone (Alice) bei einem Helden, der sie beschwoeren darf? */
function _hatGeteilteZone(engine, pi, cd) {
  return _enumerateHostSlotsForCreature(engine, pi, cd).some(z => z.shared);
}

/**
 * Build the list of MM Creature copies in `pi`'s hand. Each copy is its
 * own match node so duplicates compete for slots independently. Returns
 * `[{ name, cd, handIdx, eligibleSlotIdxs }]`. `eligibleSlotIdxs` is
 * the subset of `slots` indices the copy could legally land in.
 */
function _buildHandCopies(engine, pi, slots) {
  const ps = engine.gs.players[pi];
  if (!ps?.hand) return [];
  const cardDB = engine._getCardDB();
  const copies = [];
  // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): erst die Hand, dann Crestinas Vorrat (`vorrat: true`, `handIdx` = Vorrats-Index).
  const vorratListe = engine.isCreationZoneUsable(pi) ? (ps.creationZone || []) : [];
  const quellen = [...ps.hand.map((n, i) => ({ name: n, handIdx: i, vorrat: false })), ...vorratListe.map((n, i) => ({ name: n, handIdx: i, vorrat: true }))];
  for (const { name, handIdx, vorrat } of quellen) {
    const cd = cardDB[name];
    if (!_isMmCreature(cd) || engine.handEinsatzGesperrt(pi, name)) continue;
    const eligibleSlotIdxs = [];
    const fremdOk = slots.some(z => z.fremd) && require('./_loader').loadCardEffect(name)?.playOnAnyHeroSide === true && _hatBeschwoerer(engine, pi, cd);
    for (let s = 0; s < slots.length; s++) {
      if (slots[s].fremd) { if (fremdOk) eligibleSlotIdxs.push(s); continue; }
      if (_heroCanHostCreature(engine, slots[s].owner, slots[s].heroIdx, cd, pi)) {
        eligibleSlotIdxs.push(s);
      }
    }
    // W63a: eine GETEILTE Zone (Alice) braucht keinen freien Platz — ein privater Zusatzknoten je Kopie im Matching (Index ab `slots.length`).
    if (_hatGeteilteZone(engine, pi, cd)) eligibleSlotIdxs.push(slots.length + copies.length);
    if (eligibleSlotIdxs.length === 0) continue; // un-summonable copy — drop
    copies.push({ name, cd, handIdx, vorrat, eligibleSlotIdxs });
  }
  return copies;
}

/**
 * Max-cardinality bipartite matching via DFS augmenting paths.
 * cards[i].eligibleSlotIdxs lists the slot indices card `i` may occupy.
 * Returns `{ cardToSlot, count }` — `cardToSlot[i]` is the slot index
 * matched to card `i` (-1 if unmatched), `count` is the matching size.
 *
 * Problem sizes here are tiny (≤ ~10 cards × ≤ 9 slots), so the simple
 * O(V·E) augmenting-path algorithm is more than fast enough.
 */
function _maxMatching(cards, slotCount) {
  const cardToSlot = new Array(cards.length).fill(-1);
  const slotToCard = new Array(slotCount).fill(-1);
  function augment(c, visited) {
    for (const s of cards[c].eligibleSlotIdxs) {
      if (visited.has(s)) continue;
      visited.add(s);
      if (slotToCard[s] === -1 || augment(slotToCard[s], visited)) {
        cardToSlot[c] = s;
        slotToCard[s] = c;
        return true;
      }
    }
    return false;
  }
  for (let c = 0; c < cards.length; c++) augment(c, new Set());
  let count = 0;
  for (const v of cardToSlot) if (v >= 0) count++;
  return { cardToSlot, count };
}

/**
 * Map handPick response entries (`{ handIndex, cardName }`) onto the
 * pre-computed copies — keyed by handIndex, which uniquely identifies
 * a copy. Same-name copies share `eligibleSlotIdxs` so the matching
 * works the same regardless of which copy is picked, but we keep the
 * original handIndex for the splice-and-summon step.
 */
function _pickSelectedCopies(selectedEntries, allCopies) {
  const byIdx = new Map();
  for (const c of allCopies) byIdx.set((c.vorrat ? 'v' : 'h') + c.handIdx, c);
  const picked = [];
  for (const sel of selectedEntries) {
    const c = byIdx.get((sel.fromCreation ? 'v' : 'h') + sel.handIndex);
    if (c && c.name === sel.cardName) picked.push(c);
  }
  return picked;
}

// ─── Card module ─────────────────────────────

module.exports = {
  // Blinded (Spielgestalter-Entscheidung 16.11.2026): Zielwahl-Karte — ein geblendeter Held darf nur EIGENE Ziele waehlen (Picker-Filter der Engine); spielbar, wenn es einen legalen eigenen Kandidaten gibt. Hier: „choose the same number of targets on the board that are not Frozen".
  requiresTarget: true,

  // ★ FIZZELT die Karte (Wirker beim Auflösen handlungsunfähig, v1328) oder wird sie NEGIERT (Kette), war sie GESPIELT → Stempel (Engine: `_noteFizzledPlay`;
  // Spielgestalter-Entscheidung 16.11.2026: ein Einmal-Limit ist mit dem Beginn der Aktivierung verbraucht).
  onFizzledPlay: ({ engine, gs, pi }) => { gs.players[pi]._mischiefInvasionUsedTurn = gs.turn; },

  /**
   * Eligibility gate: need at least 1 Frozen target (cap > 0), at least
   * one MM Creature in hand whose level/school can be hosted by SOME own
   * Hero with a free Support Zone, and the 1-per-turn slot must be
   * unused.
   */
  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true;
    const ps = gs.players[pi];
    if (!ps) return false;
    if (ps._mischiefInvasionUsedTurn === gs.turn) return false;
    if (countFrozenTargets(engine) < 1) return false;
    const slots = _zonenFuerMatching(engine, pi);
    // W63a: auch ohne freie Zone spielbar, wenn eine Kopie in eine geteilte Zone (Alice) passt (`_buildHandCopies` prueft beides)
    // At least one MM Creature in hand must be summonable somewhere.
    return _buildHandCopies(engine, pi, slots).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = engine.gs.players[pi];
      if (!ps) return;

      const frozenCount = countFrozenTargets(engine);
      if (frozenCount < 1) {
        engine.gs._spellCancelled = true;
        return;
      }

      const slots = _zonenFuerMatching(engine, pi);

      const copies = _buildHandCopies(engine, pi, slots);   // W63a: ohne freie Zone nur Kopien mit geteilter Zone (Alice)
      if (copies.length === 0) {
        engine.gs._spellCancelled = true;
        return;
      }

      // ── Max matching across ALL summonable copies in hand. ──
      // The picker's cap is the matching size — bigger picks would
      // necessarily leave some Creature un-summonable.
      const fullMatch = _maxMatching(copies, slots.length + copies.length);   // W63a: + je ein privater Knoten fuer geteilte Zonen
      const cap = Math.min(frozenCount, fullMatch.count);
      if (cap < 1) {
        engine.gs._spellCancelled = true;
        return;
      }

      // ── handPick prompt: click MM Creatures directly in hand. ──
      // The picker:
      //   • Highlights eligible hand indices (clickable MM Creatures
      //     that have at least one valid host).
      //   • Dims everything else (non-MM cards, MM Creatures with no
      //     eligible host, AND — dynamically — any MM Creature whose
      //     per-name cap is already filled by current selections, or
      //     whose pick would exceed the global cap).
      //   • Clicking a selected card toggles it off.
      //
      // Per-name caps via `cardTypes` + `typeLimits`: each MM Creature
      // hand index reports its card NAME as its type; the type's
      // limit is `min(handCount, eligibleSlotCount)` for that name.
      // So if only one Lv2-eligible slot exists, only one Bear Rider
      // can be picked — clicking a second one is blocked and the
      // remaining Bear Riders dim. Global `maxSelect = cap` (max
      // matching) closes the picker once total picks fill, dimming
      // every still-eligible MM Creature.
      const eligibleIndices = copies.filter(c => !c.vorrat).map(c => c.handIdx);
      const vorratIndices = copies.filter(c => c.vorrat).map(c => c.handIdx);   // 12.11.: Vorratskarten (Klick im Vorrat; die Namens-Grenze `typeLimits` prueft hier der Server beim Beschwoeren)
      const cardTypes = {};
      const typeLimits = {};
      for (const c of copies) {
        if (!c.vorrat) cardTypes[c.handIdx] = c.name;
        // Same-name copies share `eligibleSlotIdxs.length` (eligibility
        // is determined by card data, not by the in-hand position).
        // Last write wins — they're all equal.
        typeLimits[c.name] = Math.min(
          // hand count of this name (already-filtered to summonables)
          copies.reduce((n, x) => n + (x.name === c.name ? 1 : 0), 0),
          c.eligibleSlotIdxs.length,
        );
      }

      const picked = await engine.promptGeneric(pi, {
        type: 'handPick',
        title: CARD_NAME,
        description: `Click "Mischief Militia" Creatures in your hand to summon them as additional Actions. Up to ${cap} total. Click a selected card to deselect.`,
        eligibleIndices,
        creationEligibleIndices: vorratIndices,
        cardTypes,
        typeLimits,
        // Summon button stays disabled at 0 — confirming requires at
        // least 1 pick. Cancel still exits the spell entirely.
        minSelect: 1,
        maxSelect: cap,
        cancellable: true,
        confirmLabel: '🪖 Summon!',
      });

      // Cancel before commit → refund the spell.
      if (!picked || picked.cancelled) {
        engine.gs._spellCancelled = true;
        return;
      }

      // Claim once-per-turn slot the moment the player commits the
      // prompt — even a 0-target confirm counts as casting.
      ps._mischiefInvasionUsedTurn = engine.gs.turn;

      const selectedEntries = Array.isArray(picked.selectedCards) ? picked.selectedCards : [];
      if (selectedEntries.length === 0) {
        engine.log('mischief_invasion', { player: ps.username, summoned: 0, frozen: 0 });
        engine.sync();
        return;
      }

      // ── Resolve picker entries → concrete card copies. ──
      const selectedCopies = _pickSelectedCopies(selectedEntries, copies);
      if (selectedCopies.length === 0) {
        engine.log('mischief_invasion', { player: ps.username, summoned: 0, frozen: 0 });
        engine.sync();
        return;
      }

      // ── Summon in DESCENDING LEVEL order, one at a time. Each
      // iteration uses a `zonePick` prompt for the destination — the
      // canonical zone-highlight UX. Every eligible (Hero, Support
      // Zone) pair lights up with the standard `zone-pick-target`
      // class (the same highlight the normal-summon drag lands on),
      // AND the Hero card itself is clickable as a shortcut to its
      // first eligible Support Zone (mirroring the normal hand-play
      // path's "drop on Hero → auto-pick free slot" behaviour).
      const summonOrder = selectedCopies
        .slice()
        .sort((a, b) => (b.cd.level || 0) - (a.cd.level || 0));   // stufe-ok: Mischief-Militia-Kreaturen

      for (const c of summonOrder) if (!c.vorrat) c.handInst = engine._findHandInstanceAt(pi, c.handIdx);   // genau die angeklickten Kopien (gleichnamige können verschiedene Stufen haben)
      const handPlatz = (c) => { const i = c.handInst ? engine.handPlatzVon(pi, c.name, c.handInst) : -1; return i >= 0 ? i : ps.hand.indexOf(c.name); };
      const summonedNames = [];
      for (let i = 0; i < summonOrder.length; i++) {
        const c = summonOrder[i];
        // Re-resolve hand index — prior summons spliced their copies
        // out so positions have shifted.
        const handIdx = c.vorrat ? (ps.creationZone || []).indexOf(c.name) : handPlatz(c);
        if (handIdx < 0) continue; // race

        // Re-compute eligible host slots from current board state.
        // A previous summon's onPlay may have killed a host, filled a
        // slot, or otherwise narrowed the field.
        const eigene = _enumerateHostSlotsForCreature(engine, pi, c.cd);
        // Chilly Wizard: „into the Support Zone of any Hero either player controls" — auch gegnerische Zonen (er wird wie beim normalen Spielen dorthin umgesetzt).
        const hosts = eigene.concat(eigene.length || _hatBeschwoerer(engine, pi, c.cd) ? _fremdeZonen(engine, pi, c.name) : []);
        if (hosts.length === 0) continue; // no longer summonable — skip

        // Compute the hand-side highlight set for the prompt — the
        // CURRENT creature gets the urgent highlight, every still-
        // queued creature (later iterations) gets a normal outline,
        // and every other hand card dims. Queued indices are resolved
        // by name, skipping the current index and any already-claimed
        // queued slot so duplicate-name copies map to distinct hand
        // positions.
        const remainingNames = summonOrder.slice(i + 1).filter(x => !x.vorrat).map(x => x.name);   // Hervorhebung nur fuer Handplaetze
        const claimed = new Set(c.vorrat ? [] : [handIdx]);
        const queuedHandIdxs = [];
        for (const remName of remainingNames) {
          for (let h = 0; h < ps.hand.length; h++) {
            if (claimed.has(h)) continue;
            if (ps.hand[h] === remName) {
              queuedHandIdxs.push(h);
              claimed.add(h);
              break;
            }
          }
        }

        let chosenSlot;
        if (hosts.length === 1) {
          // Only one possible host — auto-place (no prompt).
          chosenSlot = hosts[0];
        } else {
          // Highlight every eligible (Hero, Support Zone) pair on the
          // board. `zonePick` zones default to OWN side (owner = pi),
          // so no explicit owner needed. The hand-highlight fields
          // tell the client which hand card is the active subject and
          // which ones are still queued so the player can track the
          // pipeline visually.
          const zones = hosts.map(h => ({
            owner: h.owner,   // Kontrolle statt Seite (Styx 28.9.)
            heroIdx: h.heroIdx, slotIdx: h.slotIdx,
            label: `${engine.gs.players[h.owner]?.heroes?.[h.heroIdx]?.name || 'Hero ' + (h.heroIdx + 1)} — Support ${h.slotIdx + 1}${h.shared ? ` (×${h.stackDepth})` : ''}`,
            ...(h.shared ? { shared: true, stackDepth: h.stackDepth } : {}),   // W63a: geteilte Zone (Alice) vorn, mit Kennzeichen
          }));
          const zp = await engine.promptGeneric(pi, {
            type: 'zonePick',
            zones,
            title: CARD_NAME,
            description: `Place ${c.name} into a Support Zone. Click a highlighted Hero or Support Zone.`,
            cancellable: false,
            highlightHandIdx: c.vorrat ? undefined : handIdx,
            queuedHandIdxs,
          });
          chosenSlot = (zp && hosts.find(h => h.heroIdx === zp.heroIdx && h.slotIdx === zp.slotIdx
            && h.owner === (zp.owner ?? pi))) || hosts[0];   // Kontrolle statt Seite (Styx 28.9.)
        }

        const direkt = !!chosenSlot.fremd && eigene.length === 0;   // keine eigene freie Zone: gleich in die gegnerische, unter der Kontrolle ihrer Seite
        if (chosenSlot.fremd && !direkt) {   // erst auf den eigenen Platz, sein `onPlay` setzt ihn über den Hinweis um
          (engine.gs._chillyWizardHint = engine.gs._chillyWizardHint || {})[pi] = { ownerIdx: chosenSlot.owner, heroIdx: chosenSlot.heroIdx, slotIdx: chosenSlot.slotIdx };
          chosenSlot = eigene[0];
        }

        // Mark in-flight via `_resolvingCard` so any beforeSummon cost
        // on the chained Creature can recognise the hand slot it's
        // being pulled from (Chimera's distinct-name discard, etc.).
        // Splice AFTER successful summon — pre-splicing has been known
        // to confuse the client-side hand diff detector (see Raptoren's
        // matching comment block).
        // `_festeZone`: die Zone ist eben gewählt worden — Chilly Wizard fragt nicht noch einmal danach.
        let summonResult = null;
        const beschwoeren = async () => {
          if (c.vorrat) {
            // 12.11.: aus Crestinas Vorrat — `summonFromCreation` uebernimmt Kosten-Abfrage, Flug und Abgang (scheitert sie, liegt die Karte wieder im Vorrat).
            const vInst = await engine.mitAktionspreis(chosenSlot.owner, chosenSlot.heroIdx, () => engine.summonFromCreation(pi, c.name, chosenSlot.heroIdx, chosenSlot.slotIdx, {
              source: CARD_NAME,
              hookExtras: { _summonedBy: CARD_NAME, _summonedAsAdditional: true, _festeZone: true, ...(direkt ? { _summonedByPlayer: pi } : {}) },
              ...(chosenSlot.owner !== pi ? { heldSeite: chosenSlot.owner } : {}),
              ...(direkt ? { summonOpts: { controller: chosenSlot.owner, _stapelBesitzer: pi } } : {}),
            }));
            summonResult = vInst ? { inst: vInst } : null;
          } else {
            summonResult = await engine.mitAktionspreis(chosenSlot.owner, chosenSlot.heroIdx, () => engine.summonCreatureWithHooks(
              c.name, chosenSlot.owner, chosenSlot.heroIdx, chosenSlot.slotIdx,
              {
                source: CARD_NAME,
                fromHand: true, controller: direkt ? chosenSlot.owner : pi,   // Kontrolle statt Seite (Styx 28.9.): Feldseite + Kontrolleur
                ...(direkt ? { _stapelBesitzer: pi } : {}),
                hookExtras: { _summonedBy: CARD_NAME, _summonedAsAdditional: true, _festeZone: true, ...(direkt ? { _summonedByPlayer: pi } : {}) },
              },
            ));
          }
        };
        try {
          if (c.vorrat) await beschwoeren(); else await mitEigenerAufloesung(ps, c.name, handIdx, false, beschwoeren);   // Mischief Invasion selbst bleibt daneben geschützt
        } finally {
          if (engine.gs._chillyWizardHint) delete engine.gs._chillyWizardHint[pi];
        }

        // Negiert (Off Duty): die Creature liegt schon an ihrem Ziel — die Handkarte ist trotzdem verbraucht (unten ausbuchen), nur ohne Flug und Aktionsmeldung.
        const negiert = !summonResult?.inst && engine.raeumtNegiert(c.name);
        if (!summonResult?.inst && !negiert) continue; // beforeSummon refused etc.

        // Splice the consumed copy + untrack the hand inst, then play
        // the canonical hand→board flight animation so the visual
        // matches a normal-summon drag-and-drop.
        const realIdx = c.vorrat ? -1 : handPlatz(c);
        if (realIdx >= 0) engine.takeFromPileSync(ps, 'hand', realIdx);
        const handInst = c.vorrat ? null : engine.entnommeneHandinstanz(pi, c.name);
        if (handInst) engine._untrackCard(handInst.id);
        if (negiert) { engine.sync(); await engine.meldeNegierteBeschwoerung(pi, chosenSlot.heroIdx, c.name, chosenSlot.owner); continue; }
        if (realIdx >= 0) {
          engine._broadcastEvent('hand_to_board_fly', {
            ownerIdx: pi, cardName: c.name, handIndex: realIdx,
            zoneType: 'support', heroIdx: chosenSlot.heroIdx, slotIdx: chosenSlot.slotIdx,
            destOwner: chosenSlot.owner,   // Kontrolle statt Seite (Styx 28.9.)
            _forceOwnerAnim: true,
          });
        }

        // `onActionUsed` / `onAdditionalActionUsed` so any "additional
        // action consumed" listeners (Necromancy, Slime Rancher, future
        // chained-action gates) fire per summon, matching the normal-
        // summon path.
        await engine.runHooks('onActionUsed', {
          actionType: 'creature', source: CARD_NAME, playerIdx: pi,
          cardName: c.name, heroIdx: chosenSlot.heroIdx,
          _skipReactionCheck: true,
        });
        await engine.runHooks('onAdditionalActionUsed', {
          actionType: 'creature', source: CARD_NAME, playerIdx: pi,
          cardName: c.name, heroIdx: chosenSlot.heroIdx, heroOwner: chosenSlot.owner,
          _skipReactionCheck: true,
        });
        // ausgeführte Zusatzaktion melden (Hat of Madness, Pharaoh …; Mission-Ladung) — wie Necromancy
        await engine.meldeBeschwoerungAlsAktion(pi, chosenSlot.heroIdx, c.name, summonResult.inst, chosenSlot.owner);

        summonedNames.push(c.name);
        engine.sync();
      }

      // ── Freeze step: count = summoned, not cap. ──
      const summonedCount = summonedNames.length;
      if (summonedCount === 0) {
        engine.log('mischief_invasion', { player: ps.username, summoned: 0, frozen: 0 });
        engine.sync();
        return;
      }

      const freezeCandidates = enumerateFreezableNonFrozenTargets(engine);
      if (freezeCandidates.length === 0) {
        engine.log('mischief_invasion', { player: ps.username, summoned: summonedCount, frozen: 0 });
        engine.sync();
        return;
      }

      const freezeMax = Math.min(summonedCount, freezeCandidates.length);
      // The Freeze step is mandatory and exhaustive — `minRequired ===
      // maxTotal` keeps the Confirm button disabled until the player
      // has selected EXACTLY `freezeMax` targets, so they can't shave
      // the freeze count below the spec ("as many targets as Creatures
      // got summoned, or as many as possible").
      const freezePick = await engine.promptEffectTarget(pi, freezeCandidates, {
        title: CARD_NAME,
        sourceCard: ctx.card,   // Quelle -> Post-Target-Fenster (Castling, Invisibility Cloak) oeffnet (A06-33)
        description: `Choose ${freezeMax} target(s) to Freeze for 1 turn.`,
        confirmLabel: '❄️ Freeze!',
        confirmClass: 'btn-info',
        cancellable: false,   // pflichtwahl: die Creatures sind schon beschworen
        maxTotal: freezeMax, trefferWahl: true,
        minRequired: freezeMax,
      });
      let frozenCount2 = 0;
      if (freezePick) {
        await engine.batchStatusWindow('frozen', async () => {   // EIN Reaktionsfenster nach dem ganzen Effekt (The Melting)
          for (const id of freezePick) {
            const t = freezeCandidates.find(c => c.id === id);
            if (!t) continue;
            if (await applyFreezeToTarget(engine, t, 1, pi)) frozenCount2++;
          }
        });
      }

      engine.log('mischief_invasion', {
        player: ps.username, summoned: summonedCount, frozen: frozenCount2,
      });
      engine.sync();
    },
  },
};
