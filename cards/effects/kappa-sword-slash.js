const { einmalJeAttack } = require('./_second-target-shared');
const { zusatzwahlZuerst } = require('./_hero-wahl-shared');
const { areaTargetId } = require('./_targeting-shared');
// ═══════════════════════════════════════════
//  CARD EFFECT: "Kappa Sword Slash"
//  Attack (Fighting Lv5, Normal)
//  Archetype: Rebelliokai
//
//  Effect:
//    This Attack's level in your hand is reduced
//    by the number of different "Rebelliokai"
//    Creatures in your discard pile. Delete 1
//    "Rebelliokai Camouflaged Kappa" from your
//    discard pile to play this card. Choose a
//    target and deal 300 damage to it. Then, you
//    may remove any number of Areas from the
//    board.
//
//  ★ W4b (Al, Welle 4): ÜBERHOLT — die Kosten werden jetzt VOR dem Reaktionsfenster bezahlt (`payActivationCost`, siehe unten)
//  und bleiben bei Ganz-Negierung bezahlt; die Zielwahl danach ist nicht mehr abbrechbar. Der Rest dieses Absatzes beschreibt den alten Ablauf.
//
//  House clarifications (per user spec):
//    • Cost (delete Camouflaged Kappa) is paid
//      AFTER the player picks the damage target,
//      BEFORE the 300 damage is dealt. The chain-
//      reaction window remains the cancellation
//      point — if the Attack is negated mid-chain,
//      onPlay never fires and the cost is NOT
//      paid.
//
//  Wiring:
//    • `reduceCardLevel(cardData, engine, ownerIdx)`
//      is the engine-side level-reduction hook the
//      heroMeetsLevelReq path queries when
//      computing whether a Hero can play this
//      Attack. The engine walks all instances
//      `controller === ownerIdx`, sums their
//      reductions, subtracts from the raw level.
//      With `activeIn: ['hand']`, the reducer only
//      contributes while Kappa Sword Slash is
//      sitting in the player's hand — exactly
//      the card-text condition.
//    • `spellPlayCondition` enforces "Camouflaged
//      Kappa in discard" — if absent, the card
//      greys out in hand.
//    • The cost lives inside `onPlay`, paid via
//      `payRebelliokaiCost` AFTER the target is
//      locked in. Once the player confirms the
//      target, the Kappa is deleted (with the
//      canonical discard→deleted flight) and the
//      300 damage resolves.
//    • Effect: prompt a damage target, pay cost,
//      deal 300, then optional any-number Area
//      removal (multi-pick across both players'
//      Area Zones, removed via the canonical
//      `engine.removeArea` helper which fires
//      onCardLeaveZone).
// ═══════════════════════════════════════════

const {
  countDifferentRebelliokaiInDiscard,
  payRebelliokaiCost,
} = require('./_rebelliokai-shared');
const { ablageAusgangGesperrt } = require('./_pfad-shared');
const { ablagePlatz } = require('./_future-tech-shared');   // auch eine Prototypes, die gerade so heißt, bezahlt die Kosten

const CARD_NAME    = 'Kappa Sword Slash';
const COST_NAME    = 'Rebelliokai Camouflaged Kappa';
const SLASH_DMG    = 300;

/** Alle entfernbaren Areas beider Seiten als Ziele. */
function areaZiele(engine) {
  const out = [];
  for (let aoi = 0; aoi < engine.playerCount(); aoi++) {
    (engine.gs.areaZones?.[aoi] || []).forEach((name, platz) => {
      const inst = engine.cardInstances.find(c => c.owner === aoi && c.zone === 'area' && c.name === name);
      if (!inst || engine.areaUnentfernbar(inst)) return;   // Gigalopolis bleibt immer liegen
      out.push({ id: areaTargetId(aoi, platz), type: 'area', owner: aoi, heroIdx: -1, slotIdx: platz, cardName: name, _cardInstance: inst });
    });
  }
  return out;
}

/** „Then, you may remove any number of Areas from the board." @returns {Promise<Array|null>} gewählte Areas */
async function waehleAreas(engine, pi) {
  const ziele = areaZiele(engine);
  if (ziele.length === 0) return null;
  const picked = await engine.promptEffectTarget(pi, ziele, {
    title:        `${CARD_NAME} — Area Removal`,
    description:  'You may remove any number of Areas from the board.',
    confirmLabel: '🌪️ Remove!',
    confirmClass: 'btn-info',
    cancellable:  true,
    alwaysConfirmable: true, // 0 picks = skip step
    exclusiveTypes: false,    // both Areas (mine + opp) selectable in one pass
    maxPerType:   { area: ziele.length },
    maxTotal:     ziele.length,
    minRequired:  0,
  });
  const wahl = (picked || []).map(id => ziele.find(a => a.id === id)).filter(Boolean);
  return wahl.length ? wahl : null;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'critical_slash' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  // Listen while in hand so `reduceCardLevel` contributes to
  // heroMeetsLevelReq's level computation. Without this `activeIn`,
  // the engine's instance walk would still consider the inst, but
  // restricting to 'hand' makes the rule symmetric with the card
  // text ("Attack's level IN YOUR HAND is reduced by …").
  activeIn: ['hand'],

  /**
   * Engine-queried hook (see `_applyCardLevelReductions`) — return how
   * many levels to subtract from `cardData`. Only reduces the level of
   * Kappa Sword Slash itself (its OWN level — checking by name keeps
   * other Attacks unaffected even if they happen to be in hand at the
   * same time as this card).
   *
   * The reduction equals the count of differently-named Rebelliokai
   * Creatures in the OWNER's discard pile (per the rule). Capped at
   * the raw level by `_applyCardLevelReductions` itself (`Math.max(0,
   * rawLevel - total)`), so we don't need to clamp here.
   */
  reduceCardLevel(cardData, engine, ownerIdx, inst) {
    if (cardData?.name !== CARD_NAME) return 0;
    if (!require('./_hooks').selbstsenkungZaehlt(engine, inst, CARD_NAME, ownerIdx)) return 0;   // v1293
    const ps = engine.gs.players[ownerIdx];
    if (!ps) return 0;
    return countDifferentRebelliokaiInDiscard(ps, engine);
  },

  spellPlayCondition(gs, pi, engine) {
    const ps = gs.players[pi];
    // „Delete … from your discard pile": unter Knight of Kings [B] nicht zahlbar (A06-08).
    // Ablage-Ausgangssperre (Staff of the Teleporter, nicht bezahlte Eye-of-Ren-Sperre — beide hart): `payRebelliokaiCost` zahlt synchron — die Kosten wären unzahlbar (Spielgestalter-Entscheidung 18.11.2026:
    // ein gesperrter Weg ist nicht wählbar; hier ist es der einzige Weg → Karte nicht spielbar, statt wirkungslos auf der Hand zu bleiben).
    if (engine && ablageAusgangGesperrt(engine, pi)) return false;
    return ablagePlatz(gs, pi, COST_NAME) >= 0;
  },

  // ★ W4b (Al, Welle 4): die Kosten („Delete 1 … from your discard pile to play this card") werden VOR dem Reaktionsfenster
  // bezahlt (`payActivationCost`) und bleiben bei Ganz-Negierung bezahlt (Silence, The Master's Plan …). Das ersetzt die
  // frühere Hausregel „Kosten nach der ersten Zielwahl": die Zielwahl läuft unverändert in `onPlay` (gleiche Reihenfolge der
  // Ziele), ist aber NICHT mehr abbrechbar, weil die Karte schon verbraucht ist (CARD_API.md, „Zielende Karten sind immer
  // abbrechbar": Ausnahme nach dem Zusagepunkt). `false` = Kosten nicht zahlbar (Stapel-Sperre, Karte fehlt) → Karte bleibt auf der Hand.
  // Fallback: lief `payActivationCost` nicht (Sofort-Guss von Attacks, anderer Weg), zahlt `onPlay` wie früher selbst.
  async payActivationCost(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps || ablagePlatz(engine.gs, pi, COST_NAME) < 0) return false;
    if (!(await payRebelliokaiCost(engine, pi, COST_NAME, { source: CARD_NAME }))) return false;
    if (ctx.card) ctx.card._kostenBezahlt = true;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs     = engine.gs;
      const pi     = ctx.cardOwner;
      const ps     = gs.players[pi];
      if (!ps) return;
      const vorab = !!ctx.card?._kostenBezahlt;   // W4b: Kosten schon vor dem Reaktionsfenster bezahlt?
      if (ctx.card) delete ctx.card._kostenBezahlt;

      // ── Step 1: damage target (commitment point) ──
      // Cancellable — if the player backs out here, the cost has not
      // yet been paid and Camouflaged Kappa stays in discard.
      const spaetereWahl = () => areaZiele(engine).length > 0;
      const target = await ctx.promptDamageTarget({
        side:        'any',
        types:       ['hero', 'creature'],
        damageType:  'attack',
        baseDamage:  SLASH_DMG,
        title:       CARD_NAME,
        description: `Deal ${SLASH_DMG} damage to a target.`,
        confirmLabel: `⚔️ Slash! (${SLASH_DMG})`,
        confirmClass: 'btn-danger',
        cancellable: !vorab,   // W4b: Kosten schon gezahlt → nicht mehr abbrechbar
        condition: (t) => !(t.type === 'hero' && t.owner === (ctx.cardHeroOwner ?? pi) && t.heroIdx === ctx.cardHeroIdx),   // der Angreifer ist kein Ziel seiner Attack
        spaetereWahl,
      });
      if (!target) {
        if (!vorab) gs._spellCancelled = true;   // Kosten bezahlt: Karte ist verbraucht (negiert / kein Ziel)
        return;
      }
      const zusatz = await zusatzwahlZuerst(ctx, target, spaetereWahl, () => (einmalJeAttack(ctx, 'areas') ? waehleAreas(engine, pi) : null), { damageType: 'attack' });
      if (zusatz?.negiert) return;

      // ── Step 2: pay the cost ──
      // Re-check the cost is still in discard (defensive — a parallel
      // reaction during the prompt could have shifted the pile). If
      // missing, the Attack still resolves but no cost was paid.
      if (!vorab && ablagePlatz(gs, pi, COST_NAME) >= 0) {
        if (!(await payRebelliokaiCost(engine, pi, COST_NAME, { source: CARD_NAME }))) {
          gs._spellCancelled = true;   // Kosten nicht zahlbar (Stapel-Sperre) → nichts passiert (A06-08)
          return;
        }
      }

      // Pre-resolution hook (Doq's guess, future "when this Hero
      // attacks" effects) fires AFTER target pick + cost payment but
      // BEFORE the animation + damage. Listeners may mutate the
      // about-to-deal damage.
      const attackSource = { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx, controller: pi, heroOwner: ctx.cardHeroOwner ?? pi };   // Als Befund 29.9.: Brettseite des Angreifers
      const finalDmg = await engine._fireAttackDeclare(attackSource, target, SLASH_DMG);

      // Slash animation on the target.
      engine._broadcastEvent('play_zone_animation', {
        type:     'critical_slash',
        owner:    target.owner,
        heroIdx:  target.heroIdx,
        zoneSlot: target.type === 'hero' ? -1 : (target.slotIdx ?? -1),
      });
      await engine._delay(380);

      if (target.type === 'hero') {
        const hero = gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (hero && hero.hp > 0) {
          await engine.actionDealDamage(attackSource, hero, finalDmg, 'attack');   // dieselbe Quelle wie oben: sonst meldete der Rückfall der Engine die Attack ein zweites Mal (Don Quisto, Doq)
        }
      } else if (target.cardInstance) {
        const inst = engine.cardInstances.find(c => c.id === target.cardInstance.id);
        if (inst && inst.zone === 'support') {
          await engine.actionDealCreatureDamage(
            attackSource,
            inst, finalDmg, 'attack',
            { sourceOwner: pi, canBeNegated: true },
          );
        }
      }

      // ── Step 3: optional Area removal ──
      // Areas sind an die Spieler-Zonen gebunden (`[data-area-zone]
      // [data-area-owner=...]`). Typ 'area' wie bei The Yeeting — daran
      // haengen die Klick-Handler.
      //
      // ★ v1054: JEDE Area der Zone ist ein eigenes Ziel. Der frueher
      // hier stehende Kommentar „each player has at most one VISIBLE
      // area at a time" gilt seit „Spatial Crevice" nicht mehr; die
      // unteren Areas waren dadurch unauswaehlbar.
      const picked = zusatz ? zusatz.wahl : (einmalJeAttack(ctx, 'areas') ? await waehleAreas(engine, pi) : null);
      {
        if (picked && picked.length > 0) {
          // Enhanced Guard Dog: gezählt wird je Seite; nach seiner Negation bleiben auch die übrigen Areas liegen (Gegnerseite zuerst, damit er vor dem ersten Abgang gefragt wird)
          const reihe = [...picked].sort((a, b) => (a.owner === pi ? 1 : 0) - (b.owner === pi ? 1 : 0));
          const negiertVor = engine.zerstoerungenNegiert;
          engine.beginDestroyScope(reihe.length, null, { jeSeite: reihe.map(t => t._cardInstance) });
          try {
          for (const t of reihe) {
            if (engine.zerstoerungenNegiert > negiertVor) break;
            // Re-validate the tracked inst is still in the area zone —
            // a prior removal in this same loop could have shifted
            // pile state if a stacked Area surfaced between picks.
            const cur = engine.cardInstances.find(c =>
              c.id === t._cardInstance?.id && c.zone === 'area',
            );
            if (!cur) continue;

            // Slash VFX on the Area zone before the removal lands —
            // matches the per-target slash on the damage step.
            // `zoneType: 'area'` routes the animation selector to
            // `[data-area-zone][data-area-owner=...]` (see app-board's
            // onZoneAnim switch).
            engine._broadcastEvent('play_zone_animation', {
              type:     'critical_slash',
              owner:    t.owner,
              heroIdx:  -1,
              zoneSlot: -1,
              zoneType: 'area',
            });
            await engine._delay(380);

            await engine.removeArea(cur, CARD_NAME, { sourceOwner: pi });
          }
          } finally { engine.endDestroyScope(); }
        }
      }

      engine.log('kappa_sword_slash', {
        player: ps.username,
        target: target.cardName || `hero-${target.heroIdx}`,
        damage: finalDmg,
      });
      engine.sync();
    },
  },
};
