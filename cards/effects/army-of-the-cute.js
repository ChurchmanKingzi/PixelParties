// ═══════════════════════════════════════════
//  CARD EFFECT: "Army of the Cute"
//  Spell (Summoning Magic, Lv1, Normal) — archetype Cute
//
//  "Choose "Cute" Creatures from your hand or discard pile whose
//   combined levels do not exceed 1/2/3 and place them into the
//   user's free Support Zones."
//
//  The 1/2/3 budget = the casting Hero's current Summoning Magic
//  level, clamped to [1, 3] (Performance on Summoning Magic counts
//  via the engine helper).
//
//  ── Flow ────────────────────────────────────────────────────────
//  Capped multi-pick gallery (the Timeless King Zi pattern):
//  `cardGalleryMulti` with `costKey:'level'` + `maxBudget:cap` +
//  `hideCostUI:true` greys out any pick that would push the running
//  Σlevel past the cap. One gallery entry PER COPY across hand AND
//  discard (the component selects by index, so duplicate names work).
//  `selectCount` is capped to the casting Hero's free Support Zones
//  so you can't pick more than will fit; `minSelect:1` ("Choose").
//
//  Placement mirrors Necromancy's discard-revival (direct splice →
//  Support Zone → `_trackCard` → summon counter → onPlay /
//  onCardEnterZone) but WITHOUT negation — Army of the Cute does not
//  negate the placed Creatures, so their on-summon effects fire
//  normally. Source pile is immaterial to the board result, so
//  copies are consumed hand-first then discard.
//
//  Cancel / no valid pick ⇒ `gs._spellCancelled = true` (returns the
//  Spell to hand, nothing wasted).
// ═══════════════════════════════════════════

const { hasCardType, isSummonablePileCreature, kreaturZonenZahl } = require('./_hooks');
const { heroHasCuteWings, isCuteCreatureCard, schoolLevelMitSupport } = require('./_cute-shared');
const { ablageAusgangGesperrt } = require('./_pfad-shared');

const CARD_NAME = 'Army of the Cute';

/** Is `cd` a legal Army pick when cast by the Hero at (pi, heroIdx)?
 *  Any printed-Cute Creature qualifies; while that Hero wears "Cute
 *  Wings" EVERY Creature it summons counts as Cute, so any Creature
 *  qualifies. (`heroIdx == null` → no Wings context, printed-Cute only.) */
// Als Befund 29.9.: `hs` = Brettseite des Nutzers (geliehener Held), Standard `pi`.
function isArmyPick(engine, cd, pi, heroIdx, hs = pi, quelle = 'hand') {
  // Platziert wird direkt (Splice/_trackCard) — die zentralen Riegel greifen nicht, also hier filtern.
  if (!cd || !isSummonablePileCreature(cd, cd.name)) return false;
  // W5b-B3 (Al, Welle 5): „You can only control 1 …" gilt auch beim Platzieren – schon kontrolliert = nicht wählbar.
  if (engine?.nurEinerSchonKontrolliert?.(pi, cd.name)) return false;
  if (engine?.platzierbar && !engine.platzierbar(cd.name, pi, { seite: hs, heroIdx: heroIdx ?? -1, quelle })) return false;   // Platzier-Regel (`engine.platzierbar`): Beschränkungen und Pflichtkosten der Creature gelten
  if (isCuteCreatureCard(cd)) return true;   // Name zaehlt (Al, Welle 9, Q24)
  return heroIdx != null && heroIdx >= 0 && heroHasCuteWings(engine, hs, heroIdx);
}

/** Casting Hero's Summoning Magic level, clamped to [1, 3]. */
function levelBudget(engine, pi, heroIdx) {
  const sm = schoolLevelMitSupport(engine, 'Summoning Magic', pi, heroIdx);   // W4a: harte Negierung -> Stufe 0; W16c (A04-29): Xals Support-Stapel zaehlen mit
  return Math.max(1, Math.min(3, sm));
}

/** Free base Support slots (0–2) on a specific Hero. */
function freeSlots(ps, heroIdx, engine, hs) {
  if (engine?.isSupportZoneLocked(hs, heroIdx, { via: 'place' })) return [];   // Tri Fecta & Co. nehmen nichts auf
  const sup = ps.supportZones?.[heroIdx] || [];
  const out = [];
  for (let s = 0; s < kreaturZonenZahl(sup); s++) {
    if ((sup[s] || []).length === 0) out.push(s);
  }
  return out;
}

/**
 * ★ W62a: Plaetze fuer `name` am Held — (W63a: Alice-Teilung des Kontrolleurs `pi` ZUERST) die Plaetze,
 * auf denen schon nur GLEICHNAMIGE Kreaturen liegen (`canShareInto`). Eine Kopie, die kurz vorher in diesem Zauber gelegt wurde, zaehlt mit.
 */
function slotsFor(engine, ps, pi, hs, heroIdx, name) {
  const out = freeSlots(ps, heroIdx, engine, hs);
  const { canShareInto } = require('./_alice-shared');
  // ★ W63a (Al, 22.10.2026: „erst die geteilte Zone, DANN die erste leere"): geteilte Plaetze VOR den freien.
  const geteilt = [];
  for (let s = 0; s < kreaturZonenZahl(ps.supportZones?.[heroIdx]); s++) {
    if (!out.includes(s) && canShareInto(engine, pi, heroIdx, s, name, hs)) geteilt.push(s);
  }
  return [...geteilt, ...out];
}

/** Every Cute-Creature copy in hand then discard → gallery entries.
 *  Budget cost uses `engine.effectiveCardLevel` so reducer hooks
 *  (Whoolmoth-style, etc.) and Lethe per-pile stamps both bite the
 *  cap honestly — a Lv5 Cute card rebated to 0 costs 0 budget, a
 *  Lv2 card with a +1 Lethe stamp in discard costs 3. */
function cuteGallery(engine, pi, heroIdx, hs = pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const cardDB = engine._getCardDB();
  const out = [];
  // ★ 12.11. (Al: „Effekte, die Karten aus der Hand benutzen, auch aus der Extra-Hand“): Hand + Crestinas Vorrat.
  const suche = {};   // je Kopie ihre eigene Stufe (Rocky Slime senkt genau eine)
  for (const name of engine.handUndVorratListe(pi)) {
    const idx = (ps.hand || []).indexOf(name, suche[name] ?? 0);
    suche[name] = idx < 0 ? Infinity : idx + 1;
    const cd = cardDB[name];
    if (isArmyPick(engine, cd, pi, heroIdx, hs)) {
      const level = idx < 0 ? engine.effectiveCardLevel(cd, pi) : engine.kreaturStufeIn(pi, name, 'hand', idx);
      out.push({ name, level, source: 'hand' });
    }
  }
  // Spielgestalter-Entscheidung 18.11.2026 (ein gesperrter Weg ist nicht wählbar, `_pfad-shared.js`): „from your hand OR discard pile" — unter der Stab-Sperre (Staff of the Teleporter) und
  // Knight of Kings [B] ist die Ablage als Quelle zu (früher angeboten, die Entnahme scheiterte danach). Die Hand bleibt.
  if (!ablageAusgangGesperrt(engine, pi)) {
    for (const name of (ps.discardPile || [])) {
      const cd = cardDB[name];
      if (isArmyPick(engine, cd, pi, heroIdx, hs, 'discard')) {
        const level = engine.effectiveCardLevel(cd, pi, { pileSide: 'discard' });
        out.push({ name, level, source: 'discard' });
      }
    }
  }
  return out;
}

/** Kann der Held (Brettseite `hs`) gerade mindestens eine Creature platzieren: Stufe im Budget und ein freier (oder per Alice geteilter) Platz? */
function kannPlatzieren(engine, pi, hs, heroIdx) {
  if (hs !== pi && !engine.kontrollRechte(hs, heroIdx).beschwoeren) return false;
  const hps = engine.gs.players[hs];
  if (!hps?.heroes?.[heroIdx]?.name) return false;
  const cap = levelBudget(engine, hs, heroIdx);
  return cuteGallery(engine, pi, heroIdx, hs)
    .some(e => (e.level || 0) <= cap && slotsFor(engine, hps, pi, hs, heroIdx, e.name).length > 0);   // stufe-ok: Galerieeintrag einer Kreatur (Stufe schon effektiv)
}

module.exports = {
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'heart_burst' }, impactMs: 260 },

  // Loose hand-grey gate: at least one Cute Creature reachable. The
  // per-cast specifics (this Hero's budget + free zones) are resolved
  // in onPlay and cancel cleanly back to hand if unmet.
  spellPlayCondition: (gs, pi, engine) => {
    if (!engine) return true;
    // A printed-Cute Creature is always a valid pick; a Hero wearing
    // "Cute Wings" can pick ANY Creature. Loosely gate on whether SOME of
    // the player's Heroes yields a pick (onPlay re-validates against the
    // ACTUAL casting Hero and cancels back to hand if it can't be met).
    return engine.irgendeinHeld(pi, (hi, seite) => cuteGallery(engine, pi, hi, seite).length > 0);
  },

  /** Je Held: „the user's free Support Zones" und sein Stufenbudget — ohne Platz oder ohne bezahlbare Creature ist die Karte bei ihm nicht spielbar. */
  canPlayWithHero(gs, pi, heroIdx, cd, engine) {
    const eng = engine || gs._engineRef;
    if (!eng) return true;
    const w = gs._wirkerSeite;
    return kannPlatzieren(eng, pi, w && w.pi === pi && w.heroIdx === heroIdx ? w.heroOwner : pi, heroIdx);
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }
      const heroIdx = ctx.cardHeroIdx; // "the user" = casting Hero
      // Als Befund 29.9.: „the user's Support Zones" — bei einem geliehenen
      // Nutzer die Zonen in SEINER Spalte; die Kreaturen gehoeren dem Wirker.
      const hs = ctx.cardHeroOwner ?? pi;
      const hps = gs.players[hs] || ps;
      if (hs !== pi && !engine.kontrollRechte(hs, heroIdx).beschwoeren) {
        gs._spellCancelled = true;
        return;
      }

      const free = freeSlots(hps, heroIdx, engine, hs);
      // W62a: mit Alice-Teilung des Wirkers zaehlen auch Zonen gleichnamiger Kreaturen — dann begrenzt nicht die Zahl freier Zonen
      // (gleichnamige Kopien stapeln sich); platziert wird je Wahl in die erste freie oder geteilte Zone, Ueberzaehliges bleibt auf der Hand.
      const { sharingActive } = require('./_alice-shared');
      const teilt = sharingActive(gs, pi);
      if (free.length === 0 && !(teilt && cuteGallery(engine, pi, heroIdx, hs).some(e => slotsFor(engine, hps, pi, hs, heroIdx, e.name).length > 0))) {
        gs._spellCancelled = true;
        engine.log('army_of_the_cute_fizzle', { player: ps.username, reason: 'no_free_zones' });
        return;
      }

      const cap = levelBudget(engine, hs, heroIdx);

      // Per-copy entries; drop any single Creature already over budget
      // (it can never be part of a legal pick — keeps the gallery clean
      // on top of the client-side grey-out).
      const gallery = cuteGallery(engine, pi, heroIdx, hs).filter(e => (e.level || 0) <= cap);   // stufe-ok: Galerieeintrag einer Kreatur (Stufe schon effektiv)
      if (gallery.length === 0) {
        gs._spellCancelled = true;
        engine.log('army_of_the_cute_fizzle', { player: ps.username, reason: 'no_affordable_cute' });
        return;
      }

      const result = await engine.promptGeneric(pi, {
        type: 'cardGalleryMulti',
        cards: gallery,                 // [{ name, level }] — level = budget cost
        selectCount: teilt ? 3 : Math.min(3, free.length), // can't place more than fits (W62a: mit Alice-Teilung stapeln gleichnamige Kopien)
        minSelect: 1,
        maxBudget: cap,
        costKey: 'level',
        hideCostUI: true,               // budget is "levels", not gold
        title: CARD_NAME,
        description: `Choose "Cute" Creatures from your hand or discard pile whose combined levels do not exceed ${cap}. They are placed into this Hero's free Support Zones.`,
        confirmLabel: '🐾 Assemble!',
        confirmClass: 'btn-success',
        cancellable: true,
      });

      if (!result || result.cancelled || !Array.isArray(result.selectedCards)
          || result.selectedCards.length === 0) {
        gs._spellCancelled = true;
        return;
      }

      const cardDB = engine._getCardDB();

      // Defensive re-validation (mirror Timeless King Zi / Magic Lamp):
      // every pick is a Cute Creature, Σlevel ≤ cap, count ≤ free zones.
      // Re-use the gallery's per-entry `level` (which already factors in
      // reducer hooks + Lethe pile stamps via `engine.effectiveCardLevel`)
      // so the cap check matches what the picker enforced. `selectedIndices`
      // disambiguates duplicate-name entries across hand vs discard.
      const selectedIndices = Array.isArray(result.selectedIndices) ? result.selectedIndices : null;
      // v1364: Name und gewaehlte Quelle bleiben paarweise zusammen.
      const _paare = result.selectedCards
        .map((n, i) => ({ n, q: selectedIndices ? (gallery[selectedIndices[i]]?.source || null) : null }))
        .filter(p => typeof p.n === 'string' && isArmyPick(engine, cardDB[p.n], pi, heroIdx, hs, p.q || 'hand'));
      const chosen = _paare.map(p => p.n);
      const totalLvl = selectedIndices
        ? selectedIndices.reduce((s, i) => s + (gallery[i]?.level || 0), 0)   // stufe-ok: Galerieeintrag einer Kreatur (Stufe schon effektiv)
        : chosen.reduce((s, n) => s + (engine.kreaturStufeIn(pi, n, 'hand') || 0), 0);
      if (chosen.length === 0 || totalLvl > cap || (!teilt && chosen.length > free.length)) {
        engine.log('army_of_the_cute_invalid_pick', {
          player: ps.username, sent: result.selectedCards, accepted: chosen,
          totalLvl, cap, freeZones: free.length,
        });
        gs._spellCancelled = true;
        return;
      }

      // Place each chosen Creature into the next free Support Zone of
      // the casting Hero, ONE BY ONE with a short beat between each so
      // a 2-3 Creature army assembles sequentially rather than all
      // popping in at once. Copies consumed hand-first then discard
      // (board result is identical regardless of source pile).
      //
      // `_skipReactionCheck: true` on the per-Creature onPlay /
      // onCardEnterZone is load-bearing: WITHOUT it `runHooks` runs
      // `_checkReactionCards` for each summoned Creature, whose
      // reveal/streaming machinery would hijack the activation card-
      // image stream to show the summoned Creature instead of "Army
      // of the Cute" (and open a reaction window per summon mid-loop).
      // The Creatures' OWN on-summon hooks still fire — the flag only
      // skips the reaction/surprise window, exactly like the Slippery
      // mover and summonCreatureWithHooks's default.
      const STAGGER_MS = 300;
      let placed = 0;
      // ★ v1364 (Befund Monster in a Bottle, gleiches Muster): die Quelle
      // jeder Wahl kommt aus dem gewaehlten Galerie-Eintrag
      // (`selectedIndices` → `gallery[i].source`). Vorher: immer zuerst
      // die Hand, auch wenn der Spieler die Ablage-Kopie gewaehlt hatte.
      const gewollteQuellen = _paare.map(p => p.q);
      for (let ci = 0; ci < chosen.length; ci++) {
        const name = chosen[ci];
        const slots = slotsFor(engine, hps, pi, hs, heroIdx, name);   // W62a: frei oder geteilt (Alice)
        if (slots.length === 0) continue; // keine Zone fuer diese Karte (defensive) — sie bleibt auf Hand/Ablage
        const slot = await engine.platzAmHeldWaehlen(pi, hs, heroIdx, slots, name, CARD_NAME);
        // W5b-B3: zwei Kopien derselben „only control 1"-Kreatur in einer Wahl – die zweite wird nicht platziert
        // (bleibt in Hand/Ablage; der Riegel steht VOR der Entnahme).
        if (engine.nurEinerSchonKontrolliert?.(pi, name)) continue;

        const wunsch = gewollteQuellen[ci];
        let qHand = null;   // Hand oder Crestinas Vorrat (`_rxQuelleFuer`)
        const handIdxFuer = () => { qHand = engine._rxQuelleFuer(ps, name); return qHand ? qHand.idx : -1; };
        let src = wunsch === 'discard' ? 'discard' : 'hand';
        let idx = src === 'hand' ? handIdxFuer() : (ps.discardPile || []).indexOf(name);
        if (idx < 0 && !wunsch) {   // ohne Indizes: alte Reihenfolge Hand → Ablage
          src = src === 'hand' ? 'discard' : 'hand';
          idx = src === 'hand' ? handIdxFuer() : (ps.discardPile || []).indexOf(name);
        }
        if (idx < 0) continue; // copy gone (race) — skip
        // Platzier-Regel: Pflichtkosten der Creature VOR der Entnahme; Abbruch = diese Karte bleibt, wo sie ist.
        const kosten = await engine.platzKosten(name, hs, heroIdx, slot, pi, CARD_NAME, { quelle: src });
        if (!kosten) continue;
        await engine.beschwoerpreisSofort(hs, heroIdx, name);   // Santa Klaus: der Nutzer beschwört sie selbst
        idx = src === 'hand' ? handIdxFuer() : (ps.discardPile || []).indexOf(name);   // die Zahlung kann die Stapel verschoben haben
        if (idx < 0) continue;
        // v1389: Ablage über die EINE Stelle (Sperre, Lethe, Signal).
        let ab = null;
        if (src === 'hand') engine.rxNimm(ps, qHand);
        else if (!(ab = await engine.ablageEntnahme(pi, pi, idx, { source: CARD_NAME }))) continue;

        if (!hps.supportZones[heroIdx]) hps.supportZones[heroIdx] = [[], [], []];
        if (!hps.supportZones[heroIdx][slot]) hps.supportZones[heroIdx][slot] = [];
        engine.zoneEintragen(hs, heroIdx, slot, name, pi);   // W62a: leere Zone → [name]; gleichnamige (Alice) → dazustapeln

        const inst = engine._trackCard(name, hs, 'support', heroIdx, slot);
        if (hs !== pi) engine.markiereSeitenfremd(inst, pi);
        engine.beschwoererSetzen(inst, { seite: hs, heroIdx, place: true });   // sein „place" ist seine Beschwörung (Entscheidung 150)
        const ablageExtras = ab ? engine.ablageLandung(inst, ab, 'place') : {};
        engine.zaehleBeschwoerung(pi, name);
        if (await engine.eigenLandungNegiert(inst, pi, { fromHand: src === 'hand' })) { placed++; continue; }   // Off Duty & Co. (Spielgestalter 22.12.2026: auch Effekt-Beschwörungen)

        engine._broadcastEvent('summon_effect', {
          owner: hs, heroIdx, zoneSlot: slot, cardName: name,
        });
        // Cute flourish: a burst of little hearts puffs off each Creature
        // as the Army assembles (the same pink heart_burst Cute Angel
        // Molinda / Summoning Circle use), layered over the summon shine.
        engine._broadcastEvent('play_zone_animation', {
          type: 'heart_burst', owner: hs, heroIdx, zoneSlot: slot,
        });
        engine.sync(); // this Creature pops in now (one-by-one)

        const extras = { ...kosten, _summonedFromArmyOfTheCute: true, _skipReactionCheck: true, ...ablageExtras };
        await engine.runHooks('onPlay', {
          _onlyCard: inst, playedCard: inst, cardName: name,
          zone: 'support', heroIdx, zoneSlot: slot, ...extras,
        });
        await engine.runHooks('onCardEnterZone', {
          enteringCard: inst, toZone: 'support', toHeroIdx: heroIdx, ...extras,
        });
        placed++;

        // Beat between summons (not after the last one).
        if (ci < chosen.length - 1) await engine._delay(STAGGER_MS);
      }

      if (placed === 0) { gs._spellCancelled = true; return; }

      engine.log('army_of_the_cute', {
        player: ps.username, placed, heroIdx, totalLvl, cap,
      });
      engine.sync();
    },
  },
};
