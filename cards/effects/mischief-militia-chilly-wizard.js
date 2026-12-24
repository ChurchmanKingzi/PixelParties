// ═══════════════════════════════════════════
//  CARD EFFECT: "Mischief Militia - Chilly Wizard"
//  Creature — Decay+Summoning Magic Lv2, 50 HP
//
//  • Summon onto ANY Hero's Support Zone (either
//    player). The hand-play UI lights up EVERY
//    free Support Zone (own + opp side) while the
//    card is being dragged, as long as at least
//    one OWN Hero would normally qualify to host
//    him. Drop = direct summon, no extra prompt.
//
//  • Cross-side drops emit `play_creature` with a
//    `crossSideHost` payload field; server stashes
//    it as `gs._chillyWizardHint[pi]` before the
//    Creature is placed. The placement still uses
//    a qualifying OWN Hero (engine's
//    `validateActionPlay` requires this), but
//    `onPlay` immediately moves the inst to the
//    requested opp-side slot and flips
//    `inst.controller`. The brief own-side glow is
//    intentional — it visualises the caster.
//
//  • Free Action — `inherentAction: true`. Summon
//    never consumes the player's main Action.
//
//  • Level-req bypass — eligibility passes as
//    long as ANY of the player's OWN alive Heroes
//    meets the Decay+Summoning Lv2 requirement.
//    The drag-target Hero itself does NOT need
//    to qualify, per card text. We implement
//    this via `canBypassLevelReq` which the
//    engine consults inside `_testLevelReqForZones`.
//
//  • Status mirror — while in play, any negative
//    status applied to Chilly Wizard is mirrored
//    to the corresponding Hero (the Hero whose
//    Support Zone Chilly Wizard occupies). Per
//    card text: "this effect cannot be negated"
//    AND it works while Chilly Wizard is itself
//    Frozen / Stunned / Negated. We use the
//    creature-side onStatusApplied hook (fired by
//    the engine's `applyCreatureStatus` helper)
//    plus `bypassStatusFilter: true` so the hook
//    keeps firing even when Chilly Wizard is CC'd.
//
//  • Control transfer — Chilly Wizard placed on
//    opp's zone becomes opp's Creature
//    (inst.controller = oppIdx). It counts for
//    their Alice / sacrifice fodder / etc. — per
//    user spec.
// ═══════════════════════════════════════════

const CARD_NAME = 'Mischief Militia - Chilly Wizard';

const BASE_LEVEL = 2;
const SCHOOLS = ['Decay Magic', 'Summoning Magic'];

/**
 * Count combined Decay+Summoning Magic on the given hero's ability
 * zones (Performance copies on a school base count as that school).
 */
function _combinedSchoolLevel(engine, pi, heroIdx) {
  const abZones = engine.abilityStapelNamen(pi, heroIdx);
  let total = 0;
  for (const s of SCHOOLS) total += engine.countAbilitiesForSchool(s, abZones);
  return total;
}

/**
 * Validate a destination hint stashed by the server before `onPlay`
 * fires. Returns the parsed `{ ownerIdx, heroIdx, slotIdx }` iff:
 *   • the hint addresses a free Support Zone on an alive Hero, AND
 *   • the destination differs from where the engine already placed the
 *     Creature (the chosen summoner's slot).
 *
 * Same-side hints are also honoured — they let the player drop onto
 * Hero X's slot while crediting a different own Hero Y as the summoner
 * (the engine puts the Creature on Y's slot, the hint relocates it
 * over to X's slot). When the hint matches the initial placement
 * exactly, returns null and we leave the Creature in place.
 */
function _consumeCrossSideHint(engine, casterPi, inst) {
  const hint = engine.gs._chillyWizardHint?.[casterPi];
  if (!hint) return null;
  delete engine.gs._chillyWizardHint[casterPi];
  if (typeof hint.ownerIdx !== 'number'
      || typeof hint.heroIdx !== 'number'
      || typeof hint.slotIdx !== 'number') return null;
  const currentOwner = inst.controller ?? inst.owner;
  if (hint.ownerIdx === currentOwner
      && hint.heroIdx === inst.heroIdx
      && hint.slotIdx === inst.zoneSlot) return null;
  const toPs = engine.gs.players[hint.ownerIdx];
  if (!toPs) return null;
  const toHero = toPs.heroes?.[hint.heroIdx];
  if (!toHero?.name || toHero.hp <= 0) return null;
  const zones = toPs.supportZones?.[hint.heroIdx] || [];
  if (hint.slotIdx < 0 || hint.slotIdx >= Math.max(zones.length, 3)) return null;
  const slot = zones[hint.slotIdx];
  if (slot && slot.length > 0) return null;
  if (engine.isSupportZoneLocked(hint.ownerIdx, hint.heroIdx, { cardName: CARD_NAME, via: 'place' })) return null;   // Tri Fecta & Co. nehmen nichts auf
  return hint;
}

/**
 * ★ Welle 10 (Al, Q41 / A06-rebelliokai-20: „Sollte an den Wizard gebunden sein!"): der gespiegelte Status ist an den Wizard gebunden. Er trägt
 * `_chillyWizardId` (Instanz des Wizards); endet er beim Wizard (Heilung, Ablauf, Tod, Abgang vom Brett), endet er auch beim Wirtshelden.
 * `weg` = der Wizard verlässt gerade das Brett. Läuft auch, wenn der Wizard selbst Frost/Betäubung/Negation trägt (`bypassStatusFilter`,
 * „This effect cannot be negated").
 */
async function _spiegelAbgleichen(engine, inst, weg = false) {
  if (!inst) return;
  const brett = inst.zone === 'support' ? engine.physicalSide(inst) : -1;
  for (let pi = 0; pi < engine.playerCount(); pi++) {
    const heroes = engine.gs.players[pi]?.heroes || [];
    for (let hi = 0; hi < heroes.length; hi++) {
      const st = heroes[hi]?.statuses;
      if (!st) continue;
      for (const key of Object.keys(st)) {
        const eintrag = st[key];
        if (!eintrag || typeof eintrag !== 'object' || eintrag._chillyWizardId !== inst.id) continue;
        const traegtNoch = !weg && inst.zone === 'support' && brett === pi && inst.heroIdx === hi && !!inst.counters?.[key];
        if (traegtNoch) continue;
        const rest = key === 'poisoned' && eintrag._wizardAnteil ? (eintrag.stacks || 1) - eintrag._wizardAnteil : 0;
        if (rest > 0) {   // eigene Poison-Stapel des Heroes bleiben, nur der Anteil des Wizards geht
          eintrag.stacks = rest;
          delete eintrag._chillyWizardId; delete eintrag._wizardAnteil;
          engine.log('chilly_wizard_mirror_end', { target: heroes[hi].name, status: key, stacks: rest });
          continue;
        }
        // Engine-direkt (1.12.2026): Quelle angeben, als ENDE der eigenen Wirkung (an den Wizard gebunden — `natuerlichesEnde`, ungesperrt).
        // Beim Abgang trägt der Wizard den Status noch (Leave-Semantik): er hält ihn dann nicht mehr (`_wizardGeht`).
        inst._wizardGeht = true;
        try { await engine.removeHeroStatus(pi, hi, key, { bypassUnhealable: true, natuerlichesEnde: true, sourceOwner: inst.controller ?? inst.owner, source: CARD_NAME, _wInst: inst.id }); }
        finally { delete inst._wizardGeht; }
        if (!heroes[hi].statuses?.[key]) engine.log('chilly_wizard_mirror_end', { target: heroes[hi].name, status: key });
      }
    }
  }
}

/** Überträgt `statusName` in der Höhe des Wizards auf den Hero, in dessen Support Zone er liegt. */
async function _uebertrage(engine, inst, statusName, opts = {}) {
  const { STATUS_EFFECTS } = require('./_hooks');
  if (!STATUS_EFFECTS[statusName]?.negative || !inst.counters?.[statusName]) return;   // nur negative Status, laut Kartentext
  const hostPi = engine.physicalSide(inst);   // „the corresponding Hero" = der Hero dieser Zone, auch wenn der Wizard gerade jemand anderem gehorcht
  const hostHero = engine.gs.players[hostPi]?.heroes?.[inst.heroIdx];
  if (!hostHero?.name || hostHero.hp <= 0) return;
  const schon = hostHero.statuses?.[statusName];
  const gift = statusName === 'poisoned';
  const soll = gift ? (inst.counters.poisonStacks || 1) : 1, ist = schon ? (gift ? (schon.stacks || 1) : 1) : 0;
  if (ist >= soll) return;   // trägt ihn schon (mindestens so hoch); solange der Wizard ihn trägt, hält ihn die Engine (`haeltStatusAmWirt`)

  // Über den normalen Weg (Animation, Hooks, Immunitäten); `appliedBy` = wer dem Wizard den Status gab.
  await engine.addHeroStatus(hostPi, inst.heroIdx, statusName, {
    appliedBy: opts.sourceOwner ?? -1,
    duration: opts.duration,
    ...(gift ? { stacks: soll } : {}),
    animationType: statusName === 'frozen' ? 'freeze' : undefined,
    _viaChillyWizard: true,
    festesZiel: true,   // „the corresponding Hero": die Zone legt es fest (Als Ruling 9.10.)
  });
  // Welle 10 (Q41): Spiegel an diesen Wizard binden (siehe `_spiegelAbgleichen`); eigene Poison-Stapel des Heroes bleiben seine (`_wizardAnteil` = was vom Wizard kommt).
  const jetzt = hostHero.statuses?.[statusName];
  if (jetzt && typeof jetzt === 'object') {
    const zugelegt = gift ? (jetzt.stacks || 1) - ist : 0;
    if (gift && zugelegt > 0 && (ist === 0 || !jetzt._chillyWizardId || jetzt._wizardAnteil)) jetzt._wizardAnteil = (jetzt._wizardAnteil || 0) + zugelegt;
    jetzt._chillyWizardId = inst.id;
  }
  engine.log('chilly_wizard_mirror', { target: hostHero.name, status: statusName, ...(gift ? { stacks: jetzt?.stacks } : {}) });
}

/** Freie Support Zones aller lebenden Heroes beider Seiten. */
function freieZonenAller(engine) {
  const out = [];
  for (let pi = 0; pi < engine.playerCount(); pi++) {
    const ps = engine.gs.players[pi];
    (ps?.heroes || []).forEach((h, hi) => {
      if (!h?.name || h.hp <= 0 || engine.isSupportZoneLocked(pi, hi, { cardName: CARD_NAME, via: 'place' })) return;
      for (let si = 0; si < require('./_hooks').grundZonen(ps, hi); si++) if (((ps.supportZones?.[hi] || [])[si] || []).length === 0) out.push({ ownerIdx: pi, heroIdx: hi, slotIdx: si });
    });
  }
  return out;
}

/** Zone für eine Beschwörung ohne freien Platz beim Beschwörer: die gezogene (Server-Hinweis), sonst Abfrage. `kontrolle`: die Creature gehorcht der Seite der Zone. */
async function direktZone(engine, pi) {
  const frei = freieZonenAller(engine);
  const gleich = (a, b) => a.ownerIdx === (b.ownerIdx ?? b.owner) && a.heroIdx === b.heroIdx && a.slotIdx === b.slotIdx;
  const hint = engine.gs._chillyWizardHint?.[pi];
  if (hint) delete engine.gs._chillyWizardHint[pi];
  let z = hint && frei.find(f => gleich(f, hint));
  if (!z && frei.length > 1) {
    const wahl = await engine.promptGeneric(pi, {
      type: 'zonePick', zones: frei.map(f => ({ ...f, owner: f.ownerIdx })), title: CARD_NAME,
      description: `Choose a free Support Zone of any Hero for ${CARD_NAME}.`, previewCardName: CARD_NAME,
      cancellable: false,   // pflichtwahl: die Karte ist gespielt, sie braucht einen Platz
    });
    z = wahl && frei.find(f => gleich(f, wahl));
  }
  z = z || frei[0];
  return z ? { ...z, kontrolle: z.ownerIdx } : null;
}

module.exports = {
  moatIgnoriert: true,   // Jungle Moat: `onPlay` ist hier kein Einsatz-Effekt (Beschwörungsort, Beschränkung oder Dauerwirkung)
  inherentAction: true,
  bypassStatusFilter: true,
  haeltStatusAmWirt: true,   // Engine: solange die Creature einen Status trägt, verliert ihn der Hero ihrer Zone nicht (`_statusVonKreaturGehalten`)
  // ^ Lets the onStatusApplied hook fire even when Chilly Wizard is
  //   Frozen / Stunned / Negated — required by "this effect cannot be
  //   negated" per card text.
  // Cross-side hand-play: as long as ANY of the player's own Heroes
  // could legally summon him, dragging Chilly Wizard from hand lights
  // up EVERY free Support Zone on the board (both sides). Dropping
  // onto an opp-side zone summons him there and flips
  // `inst.controller` to that side (handled in `onPlay` below; the
  // engine's hand-play path honours this flag in `doPlayCreature` /
  // `validateActionPlay`).
  playOnAnyHeroSide: true,
  activeIn: ['support'],

  /**
   * "Any Hero on the board is just an address" — Chilly Wizard doesn't
   * care whether the host Hero is alive, frozen, stunned, bound, or has
   * empty Support Zones available specifically. The engine consults
   * this hook in two places:
   *   • `getHeroPlayableCards` — the dead/paralysed-hero gate AND the
   *     "Hero needs a free zone" gate.
   *   • `validateActionPlay` — the incapacitation gate.
   * Returning `true` flat-out lets the player drag Chilly Wizard onto
   * ANY Hero's Support Zone, mirroring his text ("any Hero").
   */
  canBypassFreeZoneRequirement() {
    return true;
  },

  // Sind die Support Zones des Beschwörers voll, legt `doPlayCreature` die Karte direkt in die gewählte Zone (`gegnerZone`; der Client liest `platziertSelbst`).
  platziertSelbst: true,
  gegnerZone: direktZone,
  /** Ohne eine Zone, die ihn aufnimmt (Brett voll, oder nur Tri Fectas Zonen sind frei), ist er nicht spielbar. */
  canSummon: (ctx) => !!ctx._festeZone || freieZonenAller(ctx._engine).length > 0
    || ctx._engine.beschwoerZonenFuer(ctx.cardOwner, CARD_NAME, { nachKontrolle: true }).length > 0,

  cpuMeta: {
    onDeathBenefit: 0,
    // CPU placement hint — see `_cpu.js` (Chilly Wizard prefers landing
    // on an opp Hero's Support Zone because the status mirror funnels
    // negative statuses to whoever owns the zone). Future CPU bot reads
    // this flag from the script to pick the cross-side destination.
    preferOpponentSupportZone: true,
  },

  /**
   * Engine consults this inside `_testLevelReqForZones`. Returns true
   * if any OWN alive Hero meets Decay+Summoning Lv2 — the dragged-
   * target Hero gets a pass.
   */
  canBypassLevelReq(gs, pi, heroIdx, cardData, engine, evalOpts) {
    if (!engine) return false;
    // `pi` = Brettseite des Helden, an dem gefragt wird; Beschwörer sind alle Helden, die der Spieler KONTROLLIERT (übernommene zählen, abgegebene nicht).
    for (const { physOwner, heroIdx: hi, hero: sibling } of engine.heroesControlledBy(evalOpts?.levelSourcePi ?? pi)) {
      if ((physOwner === pi && hi === heroIdx) || sibling.hp <= 0) continue;
      if (sibling.statuses?.frozen || sibling.statuses?.stunned
          || sibling.statuses?.negated || sibling.statuses?.bound) continue;
      if (_combinedSchoolLevel(engine, physOwner, hi) >= BASE_LEVEL) return true;
    }
    return false;
  },

  hooks: {
    // ── On entry: consume a cross-side destination hint ──
    // The new hand-play UI lets the player drag Chilly Wizard onto ANY
    // free Support Zone on the board. Same-side drops are placed
    // normally by the engine — no work here. Cross-side drops stash a
    // `{ ownerIdx, heroIdx, slotIdx }` hint on `gs._chillyWizardHint[pi]`
    // (set by the `play_creature` socket handler before validation), and
    // we splice the freshly-placed inst from the caster's own Hero over
    // to the opp-side destination, flipping `inst.controller`. Without
    // a hint, the placement IS the destination — nothing to relocate.
    onPlay: async (ctx) => {
      const inst = ctx.card;
      if (!inst || ctx.playedCard?.id !== inst.id) return;
      if (inst.zone !== 'support') return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;

      const hint = _consumeCrossSideHint(engine, pi, inst);
      if (!hint) return; // no relocation needed — placement IS the destination

      const fromOwner = inst.controller ?? inst.owner;
      const fromPs = engine.gs.players[fromOwner];
      const toPi = hint.ownerIdx;
      const toPs = engine.gs.players[toPi];

      // Splice old slot (wherever the engine initially placed us — the
      // chosen summoner's first free Support Zone on their side).
      engine.zoneEntnehmen(fromPs, inst.heroIdx, inst.zoneSlot, CARD_NAME);
      engine._surfaceNestedUnder(inst);   // Monster Nest darunter taucht sofort wieder auf
      // Insert into the chosen destination slot
      engine.zoneEinsetzen(toPs, hint.heroIdx, hint.slotIdx, CARD_NAME, { ersetzen: true });

      // Update instance bookkeeping. Per the engine's owner/controller
      // model:
      //   • `inst.originalOwner` (the DECK side, frozen at creation —
      //     where the corpse goes on death) stays the caster.
      //   • `inst.controller` (GAMEPLAY-SIDE owner — "Creatures you
      //     control" / "your opponent controls" filters key off this)
      //     flips to the destination side.
      //   • `inst.owner` (PHYSICAL-SIDE tracker that engine internals
      //     use for hand-limit iteration, hook gates, etc.) follows
      //     the physical move so the card's slot lives on the new
      //     side consistently with every other permanent-relocate
      //     mechanic (Diplomacy / Dark Gear / Molinda steal). The
      //     user-facing notion of "owner" is captured by
      //     `originalOwner`, which stays the caster — so destruction
      //     correctly returns the corpse to the caster's discard pile.
      inst.heroIdx = hint.heroIdx;
      inst.zoneSlot = hint.slotIdx;
      inst.controller = toPi;
      inst.owner = toPi;

      // Visual: replay the summon glow on the new slot so the player
      // sees Chilly Wizard "land" on the destination.
      engine._broadcastEvent('summon_effect', {
        owner: toPi, heroIdx: hint.heroIdx, zoneSlot: hint.slotIdx,
        cardName: CARD_NAME,
      });
      await engine._delay(200);
      engine.log('chilly_wizard_relocate', {
        player: engine.gs.players[pi]?.username,
        ownerSide: toPi, heroIdx: hint.heroIdx, slotIdx: hint.slotIdx,
      });
      engine.sync();
    },

    // Welle 10 (Q41): gebundener Spiegel endet mit dem Status des Wizards bzw. seinem Abgang.
    onCardLeaveZone: async (ctx) => {
      if (!ctx.leavingCard || ctx.leavingCard.id !== ctx.card.id) return;
      await _spiegelAbgleichen(ctx._engine, ctx.card, true);
    },
    onStatusRemoved: async (ctx) => {
      if (!ctx._onCreature || !ctx.target || ctx.target.id !== ctx.card.id) return;
      await _spiegelAbgleichen(ctx._engine, ctx.card, false);
    },
    // Auffangnetz für Wege, die einen Kreaturenstatus ohne Hook entfernen (direktes Löschen des Zählers).
    onTurnStart: async (ctx) => { await _spiegelAbgleichen(ctx._engine, ctx.card, false); },
    onTurnEnd: async (ctx) => { await _spiegelAbgleichen(ctx._engine, ctx.card, false); },

    // ── Status mirror ──
    // Fires when ANY status is applied to this Creature. Bypass-status-
    // filter keeps the hook firing even when Chilly Wizard is CC'd —
    // the engine's per-listener gate (`runHooks`) honours
    // `script.bypassStatusFilter === true`.
    onStatusApplied: async (ctx) => {
      // Engine fires this hook for both heroes AND creatures (post-
      // extension). `_onCreature` discriminates the creature path.
      if (!ctx._onCreature) return;
      if (!ctx.target || ctx.target.id !== ctx.card.id) return;

      const statusName = ctx.statusName || ctx.status;
      if (statusName) await _uebertrage(ctx._engine, ctx.card, statusName, ctx.opts || {});
    },
  },
};
