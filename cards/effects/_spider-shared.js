// ═══════════════════════════════════════════
//  SHARED HELPER: Spider archetype
//
//  Single source of truth for "is this a Spider?" predicates, Spider
//  Creature counts (board-wide + per-side, used by Spider Avalanche /
//  Crimson Skull Spider / Spider Hive / Spider Dance), the "send N
//  face-down Surprises you control to the discard pile as a summon
//  cost" cost-payment helper (Box / Brain / Crimson Skull / Diamond
//  Spider all share the pattern), and force-Surprise-activation (Baby
//  Spider sacrifice + Cute Spider discard-trigger both bypass the
//  Surprise's natural trigger condition by calling `_activateSurprise`
//  directly with a synthetic source).
//
//  Pure-archetype check — every Spider card in cards.json carries
//  `archetype: "Spider"`. No per-card archetype overrides today.
// ═══════════════════════════════════════════

const { anyName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const ZusatzaktionKosten = require('./_zusatzaktion-kosten-shared');   // CPU-Lernkanal „Kosten zahlen → Zusatzaktion"
const SPIDER_ARCHETYPE = 'Spiders';

/** Is this card a Spider Creature? */
function isSpiderCreature(cardName, engine) {
  if (!cardName || !engine) return false;
  const cd = engine._getCardDB()[cardName];
  if (!cd) return false;
  if (cd.cardType !== 'Creature') return false;
  return cd.archetype === SPIDER_ARCHETYPE;
}

/**
 * Count Spider Creatures `playerIdx` controls in support zones.
 * Excludes face-down (Bakhm-staged / pre-flip) instances — they don't
 * yet count as on-board for tribal purposes, matching Loyal / Deepsea
 * conventions.
 */
function countSpiderCreaturesControlled(engine, playerIdx) {
  let n = 0;
  for (const inst of engine.creaturesMitHeld()) {
    if ((inst.controller ?? inst.owner) !== playerIdx) continue;
    if (inst.zone !== 'support') continue;
    if (inst.faceDown) continue;
    if (!anyName(inst, (n) => isSpiderCreature(n, engine))) continue;
    n++;
  }
  return n;
}

/**
 * Total Spider Creatures on the board (both sides). Used by Spider
 * Hive: "reduce face-down Surprise levels by the number of Spider
 * Creatures ON THE BOARD" — both sides count.
 */
function countSpiderCreaturesOnBoard(engine) {
  let n = 0;
  for (const inst of engine.creaturesMitHeld()) {
    if (inst.zone !== 'support') continue;
    if (inst.faceDown) continue;
    if (!anyName(inst, (n) => isSpiderCreature(n, engine))) continue;
    n++;
  }
  return n;
}

/**
 * Enumerate the player's own face-down Surprises across all their
 * Hero slots. Returns one entry per Surprise:
 *   { inst, heroIdx, cardName }
 * Skips empty / non-face-down / wrong-zone slots. Used by the
 * Surprise-cost summon helper (Box / Brain / Crimson Skull / Diamond
 * Spider) and by Baby Spider's "activate any of your Surprises".
 */
function listOwnFaceDownSurprises(engine, playerIdx, opts = {}) {
  const out = [];
  if (!engine.gs.players[playerIdx]) return out;
  // Als Vorgabe 29.9.: „Surprises you control" — Zonen nach Kontrolle,
  // auch am geliehenen Helden (`seite` = Brettseite der Zone).
  // ★ Ruling 2.12.2026 (Spielgestalter: „Eine Surprise in einer Bakhm-Zone gilt als Surprise"): `engine.surprisesAufBrett` liefert zusätzlich die verdeckten
  // Surprises in den Support Zones eines Bakhm (auch bei eingefrorenem/betäubtem/negiertem Bakhm) — `zoneSlot` ≥ 0, `zoneType: 'support'`.
  // ★ Ruling 2.12.2026 (Spielgestalter: „Spinnen sollen sie als Opfer akzeptieren"): eine per Create Secret Room oder Ushabti VERDECKT gelegte Karte ist eine „Surprise you
  // control" (`engine.zaehltAlsSurprise` in `surprisesAufBrett`) — sie zählt und kann die Kosten bezahlen. Eine von Rha'Bi gelegte Karte nicht (`istBakhmSlotSurprise`).
  // Aktiviert (Baby Spider, `forceActivateSurprise`) wird dagegen nur, was selbst den Untertyp „Surprise" trägt (`engine.alsSurpriseAktivierbar`).
  // Welle 10 (Al, Q36: „ja, generell jede offene Surprise zählt“): für die Kosten „send N Surprises“ zählt auch eine OFFEN liegende
  // Surprise (Spider Silk Bridge bleibt aufgedeckt in der Surprise Zone). Ohne `includeFaceUp` bleibt es bei den verdeckten.
  for (const e of engine.surprisesAufBrett({ kontrolleur: playerIdx, nurVerdeckt: !opts.includeFaceUp })) {
    if (!e.inst) continue;   // the live instance is sent to discard later
    out.push({ inst: e.inst, heroIdx: e.heroIdx, cardName: e.cardName, seite: e.seite, zoneSlot: e.zoneSlot, isBakhmSlot: e.isBakhmSlot });
  }
  return out;
}

/**
 * Send N face-down Surprises the player controls to the discard pile
 * as a summon cost. Prompts via a zonePick over the player's Surprise
 * Zones. Returns true on commit, false on cancel.
 *
 *   • `count` Surprises must be picked (no partial fulfilment).
 *   • Picker is cancellable — cancelling refuses the whole summon.
 *   • Each chosen Surprise flies to its owner's discard pile via a
 *     zone-anchored `play_pile_transfer` (per the "Removing a chosen
 *     board card" project rule — the diff animator would otherwise
 *     pick the wrong slot if multiple Surprises share a name).
 *
 * Caller wires this from `beforeSummon`. On false return, the summon
 * is refused.
 */
async function paySurpriseCostToSummon(engine, playerIdx, count, sourceCardName, summonHeroIdx) {
  const available = listOwnFaceDownSurprises(engine, playerIdx, { includeFaceUp: true });
  if (available.length < count) return false;

  // Interactive board picker — the player clicks face-down Surprises
  // on their actual Surprise Zones rather than a modal gallery
  // overlay. The `pickSurprise` prompt highlights the matching
  // Surprise Zones, lets the player toggle selection (or auto-emits
  // on single-pick), and a small floating panel handles Confirm /
  // Cancel without dimming the board.
  const result = await engine.promptGeneric(playerIdx, {
    type: 'pickSurprise',
    surprises: available.map(s => ({
      owner: s.seite ?? playerIdx,   // 29.9.: Brettseite der Zone
      heroIdx: s.heroIdx,
      instId: s.inst.id,
      ...(s.isBakhmSlot ? { zoneSlot: s.zoneSlot } : {}),   // Ruling 2.12.2026: verdeckte Surprise in Bakhms Support Zone — der Client markiert den Support-Slot
    })),
    selectCount: count,
    minSelect: count,
    cancellable: true,
    title: sourceCardName,
    description: `Sacrifice ${count} Surprise${count > 1 ? 's' : ''} you control to summon ${sourceCardName} as an additional Action.`,
    confirmLabel: '🕷️ Sacrifice & Summon!',
  });

  if (!result || result.cancelled) return false;
  const picks = Array.isArray(result.selectedSurprises) ? result.selectedSurprises : [];
  if (picks.length !== count) return false;

  // Resolve each pick back to the live inst via id. Re-check zone
  // ('surprise') so a race during the picker (Defending the Gate
  // proxying, etc.) doesn't strand us. Stagger the discards with
  // small delays so multi-pick sacrifices (Box / Crimson Skull /
  // Diamond) read as a sequence rather than a simultaneous batch
  // of pile flights — matches the project's simultaneous-pile-
  // flight stagger rule for visible card transit.
  const STAGGER_MS = 260;
  // ★ v1057 („Enhanced Guard Dog"): Zerstoerungs-Klammer ueber die
  // GEWAEHLTEN Surprises — bei genau einer darf der Dog feuern.
  engine.beginDestroyScope(picks.length);
  try {
  for (let i = 0; i < picks.length; i++) {
    const pick = picks[i];
    const inst = pick.instId != null
      ? engine.cardInstances.find(c => c.id === pick.instId)
      : null;
    if (!inst) continue;
    // Nur, was noch als Surprise angeboten wurde (Surprise Zone oder verdeckt im Bakhm-Slot) — und dem Zahlenden gehört.
    if (!available.some(a => a.inst.id === inst.id)) continue;
    if (inst.zone === 'surprise') {
      // KEIN eigener play_pile_transfer: `actionDestroyCard` sendet den
      // zonenverankerten Flug selbst, und zwar erst nach allen
      // Abbruchpfaden. Der Broadcast hier lief davor — Doppelflug im
      // Normalfall, Geisterflug bei abgewehrter Zerstörung.
      await engine.actionDestroyCard(
        { name: sourceCardName, owner: playerIdx },
        inst,
        { toPile: 'discard' },
      );
    } else if (inst.zone === 'support' && inst.faceDown) {
      // Ruling 2.12.2026: verdeckte Surprise aus Bakhms Support Zone — abgelegt (nicht „besiegt"), Flug aus dem Support-Slot.
      await engine.sendBoardCardToDiscard(inst, { source: { name: sourceCardName, owner: playerIdx, controller: playerIdx }, sourceName: sourceCardName, sourceOwner: playerIdx });
    } else {
      continue;
    }
    if (i < picks.length - 1) await engine._delay(STAGGER_MS);
  }
  } finally { engine.endDestroyScope(); }
  engine.sync();

  // ── Summon flourish: webs descend, small spiders crawl out ──
  // Anchored to the Spider's actual Support Zone slot — not the
  // Hero's row — so the burst lands on the Spider itself. The
  // engine doesn't know the destination slot yet (placement runs
  // AFTER beforeSummon returns), so we stash a pending marker on
  // gs and let `summonCreatureWithHooks` fire the animation with
  // the resolved `actualSlot` right after placement.
  if (summonHeroIdx != null && summonHeroIdx >= 0) {
    engine.gs._spiderSummonFlourishPending = {
      pi: playerIdx,
      heroIdx: summonHeroIdx,
      cardName: sourceCardName,
    };
  }
  return true;
}

/**
 * Force-activate a face-down Surprise as if its trigger condition had
 * been met by "any target". Used by Baby Spider's sacrifice and Cute
 * Spider's discard-trigger.
 *
 *   • `heroIdx` — which of `playerIdx`'s Heroes hosts the Surprise.
 *   • `opts.spellInst` — the Surprise's CardInstance, when known
 *     (Cute Spider's case where the Surprise has already been moved
 *     to discard and we need to run its effect from there).
 *   • Bypasses the script's `surpriseTrigger` (this helper IS the
 *     "as if condition met" path).
 *   • Still vets `_canHeroActivateSurprise` so school / level / Wisdom
 *     coverage are honoured.
 *
 * Returns the surprise's onSurpriseActivate result (incl. negation).
 */
async function forceActivateSurprise(engine, playerIdx, heroIdx, surpriseCardName, opts = {}) {
  const { loadCardEffect } = require('./_loader');
  const script = loadCardEffect(surpriseCardName);
  if (!script?.isSurprise || !script.onSurpriseActivate) return null;
  // Ruling 2.12.2026: keine Zwangsaktivierung einer Karte, die nicht selbst eine Surprise ist (Create Secret Room, Ushabti).
  if (typeof engine.alsSurpriseAktivierbar === 'function' && !engine.alsSurpriseAktivierbar(surpriseCardName)) return null;

  // Als Vorgabe 29.9.: `opts.seite` = Brettseite der Zone (geliehener
  // Held); ausloesen darf nur der Kontrolleur `playerIdx`.
  const seite = Number.isInteger(opts.seite) ? opts.seite : playerIdx;
  if (!engine._canHeroActivateSurprise(seite, heroIdx, surpriseCardName, { reaktor: playerIdx })) return null;

  // Synthetic sourceInfo — no real attacker. Surprises that REQUIRE
  // an attacker (Booby Trap) check `sourceInfo.owner >= 0` and bail;
  // Surprises that allow "any target" (Spider Avalanche) work fine.
  // The forcer (Baby Spider) decides whether to call this for
  // attacker-required Surprises; we just bypass the trigger check.
  const sourceInfo = opts.sourceInfo || {
    cardName: opts.forcerCardName || null,
    owner: -1, heroIdx: -1, telekinesis: true,
    forcedByCard: opts.forcerCardName,
  };

  return engine._activateSurprise(seite, heroIdx, surpriseCardName, sourceInfo, script);
}

// ═══════════════════════════════════════════
//  Spider "send N Surprises to summon as additional Action" mixin.
//
//  Four Spider Creatures share the exact same summon-cost pattern:
//  Box Spider / Crimson Skull Spider (3 Surprises), Diamond Spider
//  (2 Surprises), Brain Spider (1 Surprise). The action-economy is
//  identical — Big Gwen Guard's path (forced-special vs ambiguous
//  Action Phase prompt). Each card calls `makeSurpriseCostSummon(N)`
//  to get the `canBypassLevelReq` / `inherentAction` / `beforeSummon`
//  triple plus the support functions in one consistent shape.
//
//  Cards that ALSO need extra summon-time gates (Crimson Skull's
//  singleton; Brain Spider's no-extra-gate) compose by adding their
//  own `canSummon` separately — this helper deliberately scopes only
//  to the cost-payment + action-economy mixin.
// ═══════════════════════════════════════════

/** Is the Action-Phase Action slot still available right now? */
function _actionSlotAvailable(gs, pi, heroIdx, engine, seite = engine?.heldSeiteFuer(pi, heroIdx)) {   // `seite` = Brettseite des Beschwörers (übernommener Hero)
  if (gs.currentPhase !== 3) return false;
  const ps = gs.players[pi];
  if (!ps) return false;
  const actedAny = (ps.heroesActedThisTurn || []).length > 0;
  if (!actedAny) return true;
  // ★ Spielgestalter 14.12.2026 („second Action"): Bonus-Platz nur über `engine.bonusPlatzFuer` (zweite Aktion offen, nicht unter Duigno/Mission gesperrt).
  return !!engine?.bonusPlatzFuer?.(pi, heroIdx, seite);
}

/** Hero satisfies Lv1 Summoning Magic without any bypass. */
function _heroCanNormalSummonSpider(engine, pi, heroIdx) {
  const ps = engine.gs.players[pi];
  const hero = ps?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  // Welle 12 (Al, Rueckfrage 2): ein nur Effekt-negierter Held beschwoert normal; bei negierten Abilities (harte Form) ist die Summoning Magic weg -
  // `heroSchoolLevel` liest dann 0 (vorher sperrte jede Negation).
  if (hero.statuses?.frozen || hero.statuses?.stunned) return false;
  return engine.heroSchoolLevel('Summoning Magic', pi, heroIdx) >= 1;
}

/**
 * Build the surprise-cost summon mixin. Returns an object the card
 * spreads into its module.exports.
 *
 *   { inherentAction, beforeSummon }
 *
 * The card's caller defines the card-specific bits (`canSummon`,
 * `hooks`, `cpuMeta`, …) and merges this in.
 *
 * NOTE — what this DOES NOT bypass:
 *   • Spider card text reads "send N Surprises … to summon this
 *     Creature as an additional Action". The surprise cost waives
 *     the ACTION cost, NOT the Lv1 Summoning Magic level
 *     requirement. The summoning Hero must therefore still
 *     legitimately satisfy the school / level gate (just like any
 *     normal Lv1 Summoning Magic summon). Heroes without Summoning
 *     Magic are NOT eligible to summon a Spider via the surprise
 *     cost — only Heroes who could already summon it normally.
 *     Concretely: the mixin deliberately omits
 *     `canBypassLevelReq`, so `heroMeetsLevelReq` enforces the
 *     standard school check on every candidate Hero and the
 *     click-to-summon picker only lights up Heroes that are
 *     actually capable.
 */
function makeSurpriseCostSummon(surpriseCost, cardName) {
  function specialEligible(engine, pi) {
    return listOwnFaceDownSurprises(engine, pi, { includeFaceUp: true }).length >= surpriseCost;
  }
  // True iff the action-economy context FORCES the special (free-
  // Action) path: Main Phase (no Action exists), or Action Phase
  // with no Action available to the hero. Note the deliberate
  // omission of `!_heroCanNormalSummonSpider(...)` — without the
  // level bypass, a Hero who can't normal-summon (no SM) shouldn't
  // see the special path either, because the eligibility filter
  // already rejects them at `heroMeetsLevelReq`. The mixin's
  // `inherentAction` is only consulted for Heroes that have already
  // cleared the level gate.
  function isForcedSpecial(gs, engine, pi, heroIdx, seite) {
    const isMain = gs.currentPhase === 2 || gs.currentPhase === 4;
    if (isMain) return true;
    if (!_actionSlotAvailable(gs, pi, heroIdx, engine, seite)) return true;
    return false;
  }
  return {
    // Spielgestalter 14.12.2026: die Special/Normal-Wahl gilt auch als erste Aktion der Action Phase (server.js erstattet dann die Hauptaktion).
    freiwilligeZusatzaktion: true,
    kostenVorFenster: true,   // W4b: der Preis fällt vor dem Reaktionsfenster und bleibt bezahlt, wenn die Beschwörung negiert wird
    inherentAction(gs, pi, heroIdx, engine) {
      if (!engine) return false;
      if (!specialEligible(engine, pi)) return false;
      return isForcedSpecial(gs, engine, pi, heroIdx);
    },
    async beforeSummon(ctx) {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      if (!specialEligible(engine, pi)) return true;
      // Card-effect placements skip the cost flow — costs belong to the
      // action-economy summon path only (Living Illusion, revives, etc.).
      if (ctx._summonedFromDiscard || ctx._reviveAfterDeath
          || ctx._summonedByLivingIllusion || ctx._summonedByPlacement) return true;
      if (engine.fremdBezahlt(pi, cardName)) return true;   // Coffee, Guardian Beast Hu … stellen die Action selbst

      if (isForcedSpecial(gs, engine, pi, heroIdx, ctx.cardHeroOwner ?? pi)) {
        return await paySurpriseCostToSummon(engine, pi, surpriseCost, cardName, heroIdx);
      }

      // Ambiguous — both paths viable, let the player pick.
      // ★ Spielgestalter 14.12.2026 („das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind"): auch als erste Aktion
      // der Action Phase („Hauptaktion zuerst") — „Special" zahlt und die Hauptaktion bleibt frei (`freiwilligeZusatzaktion` unten). Bezahlt eine
      // Gewährung/Bonusaktion das Spiel oder sperrt Duigno Zusatzaktionen, gibt es keine Wahl (`zusatzaktionAngebotOffen`).
      if (!engine.zusatzaktionAngebotOffen?.(pi, heroIdx, cardName)) return true;
      const costLabel = surpriseCost === 1 ? '1 Surprise' : `${surpriseCost} Surprises`;
      const choice = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: cardName,
        message: `Choose how to summon ${cardName}:`,
        showCard: cardName,
        gerrymanderEligible: false,   // Aktionsart bzw. Rückfrage vor dem eigenen Spiel, kein „may"-Effekt (Als Vorgabe 5.10.)
        confirmLabel: `🕷️ Special (send ${costLabel}, free Action)`,
        cancelLabel: '⚔️ Normal (use the Hero\'s Action)',
        cancellable: true,
        // CPU-Lernkanal (Schlüssel `<Karte>#Zusatzaktion`): Surprises abzugeben ist ein echter Verlust.
        ...ZusatzaktionKosten.promptFelder(engine, pi, { karte: cardName, art: 'karten', quelle: 'ueberraschung', anzahl: surpriseCost }),
      });
      if (!engine._confirmSaidYes(choice)) return true; // Engine already took the Action.
      const paid = await paySurpriseCostToSummon(engine, pi, surpriseCost, cardName, heroIdx);
      if (!paid) return false;
      gs._summonModeUpgradedToInherent = pi;
      return true;
    },
  };
}

module.exports = {
  SPIDER_ARCHETYPE,
  isSpiderCreature,
  countSpiderCreaturesControlled,
  countSpiderCreaturesOnBoard,
  listOwnFaceDownSurprises,
  paySurpriseCostToSummon,
  forceActivateSurprise,
  makeSurpriseCostSummon,
};
