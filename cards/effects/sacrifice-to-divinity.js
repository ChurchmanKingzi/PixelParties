// ═══════════════════════════════════════════
//  CARD EFFECT: "Sacrifice to Divinity"
//  Spell (Magic Arts + Support Magic, Lv2, Normal)
//
//  Multi-school Spell — castable by any Hero whose COMBINED levels
//  in Magic Arts and Support Magic reach 2 (and Wisdom / Divinity
//  can pay any remaining gap, same as a single-school Spell).
//
//  On cast:
//    1. The user must SACRIFICE one Creature they control. This
//       fires both `onCreatureSacrificed` (the dedicated sacrifice
//       hook) and the standard `onCreatureDeath` downstream.
//    2. The player chooses a "Divinity" Ability from their hand,
//       deck, OR discard pile and attaches it to one of their
//       Heroes. The attachment is permitted by passing
//       `allowRestricted: true` to the engine's attach helpers,
//       bypassing Divinity's normal restrictedAttachment block.
//
//  Card text marks the cast as an additional Action — that's
//  handled by the `inherentAction: true` flag below; the engine's
//  spell-play flow will not consume the hero's main action slot.
//
//  ★ Z7c (Als Entscheidung, Welle 3): DAS OPFER IST EIN KOSTENPUNKT
//  („Sacrifice a Creature you control TO PLAY THIS CARD"). Es wird in
//  `payActivationCost` VOR dem Reaktionsfenster bezahlt; wird die Karte
//  danach komplett negiert, bleibt die Kreatur geopfert. Abbruch der
//  Opferwahl (`false`) nimmt den Zug zurück (Karte bleibt auf der Hand);
//  ein von Barrier of Undying gerettetes Opfer fizzelt die Karte wie
//  zuvor (gespielt, verbraucht, ohne Wirkung — `_opferGerettet`).
//  Fallback: lief `payActivationCost` nicht (anderer Spielweg), zahlt
//  `onPlay` die Kosten wie früher selbst.
// ═══════════════════════════════════════════

const CARD_NAME = 'Sacrifice to Divinity';
const DIVINITY  = 'Divinity';

/** Opferwahl (Kosten) — eine Stelle für `payActivationCost` und den Fallback in `onPlay`. */
function opferSpec() {
  return {
    minCount: 1,
    maxCount: 1,   // „Sacrifice a Creature" — genau eine (ohne `maxCount` ließ der Picker beliebig viele Opfer zu)
    title: `${CARD_NAME} — Sacrifice`,
    description: 'Sacrifice 1 of your Creatures to play Sacrifice to Divinity.',
    confirmLabel: '🗡️ Sacrifice & Cast!',
    confirmClass: 'btn-danger',
    cancellable: true,
  };
}

/** Woher eine "Divinity" jetzt kommen kann, je Quelle ein Galerie-Eintrag. */
function divinityQuellen(engine, pi) {
  const ps = engine.gs.players[pi];
  const zahl = (liste) => (liste || []).filter(n => n === DIVINITY).length;
  // ★ 12.11. (Al: „Effekte, die Abilities von der Hand anlegen, auch aus der Extra-Hand“): „from your hand“ = Hand + Crestinas Vorrat.
  const handCount = zahl(engine.handUndVorratListe(pi)), deckCount = zahl(ps?.mainDeck), discardCount = zahl(ps?.discardPile);
  const sources = [];
  if (handCount > 0) sources.push({ name: DIVINITY, source: 'hand', count: handCount });
  // Z6 (S03-03): Deck/Ablage nur, wenn die Karte sie verlassen darf (Knight of Kings [B], Stab-/Eye-Sperre).
  if (deckCount > 0 && engine.pileOutAllowed(pi, 'deck', { sourceOwner: pi })) sources.push({ name: DIVINITY, source: 'deck', count: deckCount });
  if (discardCount > 0 && engine.pileOutAllowed(pi, 'discard', { sourceOwner: pi }) && !engine.isDiscardOutHardLocked(pi)) sources.push({ name: DIVINITY, source: 'discard', count: discardCount });
  return sources;
}

/** Heroes, denen eine "Divinity" jetzt angelegt werden kann: `{ phys, heroIdx }`. */
function divinityWirte(engine, pi) {
  // Bypass Divinity's normal restrictedAttachment block — this card is one of the few effects that legitimately attaches it.
  // Standard placement rules (free zone OR existing Divinity stack < 3) still apply.
  return engine.getControlledHeroTargets(pi, { ausserImmun: true })
    .filter(t => !engine.heldUnwaehlbar(t.owner, t.heroIdx) && engine.canAttachAbilityToHero(pi, DIVINITY, t.heroIdx, t.owner !== pi ? { heroOwner: t.owner, byEffect: true, allowRestricted: true } : { allowRestricted: true }))
    .map(t => ({ phys: t.owner, heroIdx: t.heroIdx }));
}

module.exports = {
  // Blinded (Spielgestalter-Entscheidung 16.11.2026): Zielwahl-Karte — ein geblendeter Held darf nur EIGENE Ziele waehlen (Picker-Filter der Engine); spielbar, wenn es einen legalen eigenen Kandidaten gibt. Hier: „attach it to one of your Heroes".
  requiresTarget: true,

  inherentAction: true,

  /**
   * Pre-condition: the player must control at least one Creature
   * that's eligible to be sacrificed. If not, the card can't be cast.
   * Ohne eine erreichbare "Divinity" oder ohne Hero, der sie aufnehmen kann, wäre das Opfer umsonst: ebenfalls nicht spielbar.
   */
  spellPlayCondition(gs, playerIdx, engine) {
    if (!engine) return true; // Optimistic if engine missing.
    const candidates = engine.getSacrificableCreatures(playerIdx);
    return candidates.length > 0 && divinityQuellen(engine, playerIdx).length > 0 && divinityWirte(engine, playerIdx).length > 0;
  },

  /**
   * ★ Z7c: das Opfer („to play this card") wird VOR dem Reaktionsfenster bezahlt.
   * `false` = Opferwahl abgebrochen (nichts bezahlt) → der Server nimmt den Zug zurück.
   */
  async payActivationCost(ctx) {
    const engine = ctx._engine;
    const inst = ctx.card;
    if (!inst) return;
    const sacrificed = await engine.resolveSacrificeCost(ctx, opferSpec());
    if (sacrificed) { inst._opfer = sacrificed; return; }
    // Gerettetes Opfer (Barrier of Undying): die Karte ist gespielt und fizzelt (v1313) — `onPlay` setzt das nach.
    if (engine.nimmOpferFizzle()) { inst._opferGerettet = true; return; }
    inst._opferAbbruch = true;
    return false;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs     = engine.gs;
      const pi     = ctx.cardOwner;
      const ps     = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      // ── Step 1: sacrifice a Creature ──
      // Funnel through the engine's central sacrifice pipeline so the
      // ON_CREATURE_SACRIFICED hook fires and the kill goes through
      // actionDestroyCard (firing onCreatureDeath / discard routing).
      // `cancellable` lets the player back out before the cost is
      // paid — gs._spellCancelled tells the spell-play handler to
      // return the card to hand without discarding.
      // Z7c: Normalweg — die Kosten hat `payActivationCost` schon vor der Kette bezahlt.
      const _inst = ctx.card;
      if (_inst?._opferGerettet) { delete _inst._opferGerettet; gs._opferFizzle = true; gs._spellCancelled = true; return; }
      if (_inst?._opferAbbruch) { delete _inst._opferAbbruch; gs._spellCancelled = true; return; }
      let sacrificed = _inst?._opfer;
      if (_inst) delete _inst._opfer;
      if (!sacrificed) sacrificed = await engine.resolveSacrificeCost(ctx, opferSpec());
      if (!sacrificed) { gs._spellCancelled = true; return; }

      // ── Step 2: pick a Divinity from hand / deck / discard ──
      // Build a gallery of all available "Divinity" copies, tagged by
      // source so the player sees where each one is coming from.
      const sources = divinityQuellen(engine, pi);

      if (sources.length === 0) {
        // Sacrifice is paid (matches Wisdom contract — costs always
        // resolve), but no Divinity is anywhere. The card resolves
        // with no further effect.
        engine.log('sacrifice_to_divinity_no_target', { player: ps.username });
        engine.sync();
        return;
      }

      // Source pick — EIN Picker mit Herkunfts-Label (CARD_API „Mehrere Quellen = ein Picker"): die Divinity erscheint je Quelle (HAND / DECK / DISCARD, mit Anzahl) in einer
      // Galerie; mit nur einer Quelle gibt es nichts zu wählen (kein Dialog).
      let pickedSource = null;
      if (sources.length === 1) {
        pickedSource = sources[0].source;
      } else {
        const sourceRes = await engine.promptGeneric(pi, {
          type: 'cardGallery',
          cards: sources,
          title: CARD_NAME,
          description: 'Take "Divinity" from your hand, deck or discard pile?',
          cancellable: false,
        });
        pickedSource = sources.some(s => s.source === sourceRes?.source) ? sourceRes.source : sources[0].source;
      }

      // ── Step 3: pick which Hero to attach Divinity to ──
      // ★ W31a (Al, 22.10.2026: „one of your Heroes" gilt nach aktueller KONTROLLE; „auch temporäre Heroes zählen, außer, sie sind durch die Kontrolle explizit immun
      // gegen eigene Karten/Effekte"): Wirte = die Helden, die `pi` KONTROLLIERT (`getControlledHeroTargets(…, { ausserImmun })`) — ein abgegebener eigener Held nicht,
      // ein uebernommener Gegnerheld (dauerhaft/temporaer) ja, ausser Charme Lv3 / Golden Apple / Sixth Circle (immun gegen eigene Karten). Anlegen PER EFFEKT
      // (`byEffect`: es genuegt die Kontrolle, Recht `abilities` entfaellt); die Divinity liegt in den Ability Zones der BRETTSEITE `feld`, `originalOwner = pi`.
      const wirte = divinityWirte(engine, pi);   // { phys, heroIdx }
      if (wirte.length === 0) {
        engine.log('sacrifice_to_divinity_no_hero', { player: ps.username });
        engine.sync();
        return;
      }

      // Skip the prompt if there's exactly one legal hero AND a
      // deterministic placement (single free zone or single legal
      // stack target) — same usability shortcut Alex uses.
      let ziel = null;           // { phys, heroIdx }
      let explicitZone  = -1;
      let explicitSupport = -1;
      if (wirte.length === 1) {
        ziel = wirte[0];
      } else if (wirte.every(h => h.phys === pi)) {
        const eligibleHeroIdxs = wirte.map(h => h.heroIdx);
        const pickRes = await engine.promptGeneric(pi, {
          type: 'abilityAttachTarget',
          cardName: DIVINITY,
          eligibleHeroIdxs,
          // Spell counts as an additional Action — the abilityGivenThisTurn
          // flag normally limits to one hand-attach per hero per turn,
          // but this is an alternate-cast attachment. Skip the gate.
          skipAbilityGiven: true,
          title: CARD_NAME,
          description: 'Attach "Divinity" to one of your Heroes.',
          cancellable: false,
        });
        if (!pickRes || pickRes.cancelled) {
          // No graceful cancel here — the sacrifice is already paid.
          // Fall back to the first eligible hero.
          ziel = wirte[0];
        } else {
          const hi = typeof pickRes.heroIdx === 'number' ? pickRes.heroIdx : eligibleHeroIdxs[0];
          ziel = wirte.find(h => h.heroIdx === hi) || wirte[0];
          explicitZone  = typeof pickRes.zoneSlot === 'number' ? pickRes.zoneSlot : -1;
          explicitSupport = typeof pickRes.supportSlot === 'number' ? pickRes.supportSlot : -1;
        }
      } else {
        // Mit uebernommenem Gegnerhelden unter den Wirten: Heldenwahl ueber Brett-Klick (die Anlege-Maske `abilityAttachTarget` kennt nur die eigene Heldenreihe) —
        // wie Very Special Prisoner. Das Opfer ist bezahlt: Pflichtwahl, Fallback der erste Wirt.
        const ids = await engine.promptEffectTarget(pi, wirte.map(h => ({
          id: `hero-${h.phys}-${h.heroIdx}`, type: 'hero', owner: h.phys, heroIdx: h.heroIdx,
          cardName: gs.players[h.phys]?.heroes?.[h.heroIdx]?.name || '',
        })), {
          title: CARD_NAME, source: CARD_NAME,
          description: 'Attach "Divinity" to one of your Heroes.',
          confirmLabel: '🔧 Attach', confirmClass: 'btn-info',
          maxTotal: 1, cancellable: false, greenSelect: true,   // pflichtwahl: das Opfer („to play this card") ist schon bezahlt - kein Abbruch mehr moeglich (wie die Heldenwahl oben)
          previewCardName: DIVINITY,
        });
        ziel = (Array.isArray(ids) && ids.length > 0) ? wirte.find(h => `hero-${h.phys}-${h.heroIdx}` === ids[0]) : null;
        if (!ziel) ziel = wirte[0];
      }
      const targetHeroIdx = ziel.heroIdx;
      const feld = ziel.phys;                       // Brettseite des Helden (= Seite seiner Ability Zones)
      const fremd = feld !== pi;
      const seitenOpt = fremd ? { heroOwner: feld, byEffect: true, allowRestricted: true } : { allowRestricted: true };
      const hps = gs.players[feld];

      // Re-verify the chosen hero can still receive Divinity (defensive
      // — state can shift during async prompts).
      if (!engine.canAttachAbilityToHero(pi, DIVINITY, targetHeroIdx, seitenOpt)) {
        engine.log('sacrifice_to_divinity_attach_failed', { player: ps.username, reason: 'no_legal_zone' });
        engine.sync();
        return;
      }

      // ★ W15a (Al, R3: „Ja" — die Divinity-Anleger prallen an Resistance ab): Anlegen PER EFFEKT (Regel W14a Q5, nicht die Standard-Spielaktion) —
      // vor jeder Kartenbewegung gefragt: Divinity bleibt in Hand/Deck/Ablage, das Opfer (Kosten) bleibt bezahlt, der Zauber ist gewirkt.
      if (await engine.abilityAnlegenDurchResistanceBlockiert(pi, feld, targetHeroIdx, CARD_NAME, { heldGewaehlt: !(wirte.length > 1 && wirte.some(h => h.phys !== pi)) })) {
        engine.log('sacrifice_to_divinity_blocked', { player: ps.username, hero: hps.heroes[targetHeroIdx]?.name });
        engine.sync();
        return;
      }

      // ── Step 4: pull the Divinity from its source pile and attach ──
      // Z6 (S03-03): Deck/Ablage ueber die Stapel-Schicht (Stapel-, Stab- und Eye-Sperre), Hand wie bisher.
      const removeFromPile = (pile) => {
        const idx = pile.indexOf(DIVINITY);
        if (idx >= 0) { pile.splice(idx, 1); return true; }
        return false;
      };
      // Flug Deck/Ablage → Ability Zone (gebucht mit der Landung)
      if (pickedSource === 'deck' || pickedSource === 'discard') {
        await engine.abilityFlugVonStapel(pi, pickedSource, DIVINITY, feld, targetHeroIdx, engine.abilityZielOrt(feld, targetHeroIdx, DIVINITY, {
          wunschZone: explicitZone, wunschSupport: explicitSupport, wunschArt: explicitSupport >= 0 ? 'support' : undefined,
        }));
      }
      let pulled = false;
      let handQuelle = null;   // Hand oder Vorrat — fuer die Rueckgabe unten
      if (pickedSource === 'hand')  { handQuelle = engine.handkarteNehmen(pi, DIVINITY); pulled = !!handQuelle; }
      if (pickedSource === 'deck')    pulled = !!(await engine.takeFromPile(ps, 'deck', DIVINITY, { source: CARD_NAME }));
      if (pickedSource === 'discard') pulled = !!(await engine.takeFromPile(ps, 'discard', DIVINITY, { source: CARD_NAME }));
      if (!pulled) {
        engine.log('sacrifice_to_divinity_attach_failed', { player: ps.username, reason: 'pile_empty' });
        engine.sync();
        return;
      }

      // Pick a target zone: respect the player's drag slot when given,
      // otherwise auto-find a stack with Divinity (slot[0] === DIVINITY,
      // length < 3) or the first empty slot.
      // v1349: gewuenschter Platz und Rueckfall an EINER Stelle
      // (`engine.abilityZielOrt` — verwahrte Abilities, Madame Guillotine; 24.10.: auch Support Zonen — Xal).
      const ort = engine.abilityZielOrt(feld, targetHeroIdx, DIVINITY, {
        wunschZone: explicitZone, wunschSupport: explicitSupport, wunschArt: explicitSupport >= 0 ? 'support' : undefined,
      });
      if (!ort) {
        // Race: zones filled between check and now. Refund Divinity
        // back to its source so it isn't silently lost.
        if (pickedSource === 'hand')    engine.handkarteZurueck(pi, DIVINITY, handQuelle, { source: CARD_NAME });
        if (pickedSource === 'deck')    engine.legeInStapel(ps, 'deck', DIVINITY, { mischen: true });
        if (pickedSource === 'discard') engine.legeInStapel(ps, 'discard', DIVINITY);
        engine.log('sacrifice_to_divinity_attach_failed', { player: ps.username, reason: 'no_target_zone' });
        engine.sync();
        return;
      }

      // Track the new card instance + fire downstream attach hooks
      // (onCardEnterZone for Alex / Megu / etc., though Alex doesn't
      // re-tutor on Divinity since restrictedAttachment blocks it).
      const inst = engine.abilityOrtBelegen(feld, targetHeroIdx, DIVINITY, ort);
      if (fremd) inst.originalOwner = pi;   // W31a: die Karte gehoert dem Spieler (wie Very Special Prisoner / `attachAbilityFromHand` bei geliehenem Helden)
      if (pickedSource === 'deck') {
        engine._broadcastEvent('deck_search_add', { cardName: DIVINITY, playerIdx: pi });
        engine.shuffleDeck(pi, 'main');
        // Standard deck-search reveal etiquette: notify opponent.
        const oi = engine.opponentOf(pi);
        await engine.promptGeneric(oi, {
          type: 'deckSearchReveal',
          cardName: DIVINITY,
          searcherName: ps.username,
          title: CARD_NAME,
          cancellable: false,
        });
      }
      await engine.abilityOrtHooks(inst, ort, { _skipReactionCheck: true });

      engine._broadcastEvent('ability_activated', {
        owner: feld, heroIdx: targetHeroIdx, zoneIdx: ort.slot, zoneKind: ort.art,
        abilityName: DIVINITY,
      });

      engine.log('sacrifice_to_divinity_attach', {
        player: ps.username,
        from: pickedSource,
        to: hps.heroes[targetHeroIdx]?.name,
        zone: ort.slot,
        sacrificed: (sacrificed === true)
          ? null
          : (Array.isArray(sacrificed) ? sacrificed.map(s => s.cardName) : null),
      });
      engine.sync();
    },
  },
};
