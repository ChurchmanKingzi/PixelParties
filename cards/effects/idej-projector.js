// ═══════════════════════════════════════════
//  CARD EFFECT: "Idej Projector"
//  Artifact / Reaction (Idej) — Cost 8
//
//  "You can use this card in reaction to an opponent's Attack, Spell
//   or Creature effect. Choose an "Idej Projection" card from your
//   hand, deck or discard pile and attach it to an "Idej" Hero you
//   control, ignoring its effect."
//
//  Wiring:
//   • Playable BOTH proactively (`proactivePlay`) and as a chain
//     reaction (`isReaction` + `reactionCondition`). The reaction is
//     restricted to chaining onto an opponent's Attack / Spell /
//     Creature link — useful because the chain resolves LIFO, so the
//     attached Idej Projection lands BEFORE the opponent's effect and
//     can shield the very hit that prompted it.
//   • `isTargetingArtifact` keeps it out of the creature / equipment
//     paths; the picking is done inside `resolve` via galleries.
//   • `resolve` runs the same effect on both paths: pick the source
//     pile of an Idej Projection, pick an Idej Hero with a free
//     Support slot, then `attachIdejCardToHero` places it there —
//     "ignoring its effect" (attached directly, never cast).
// ═══════════════════════════════════════════

const {
  PROJECTION_NAME, isIdejHero, freeSupportSlots, attachIdejCardToHero,
} = require('./_idej-shared');

const { ablageAusgangGesperrt, deckAusgangGesperrt } = require('./_pfad-shared');

const CARD_NAME = 'Idej Projector';
// Chain links the Projector may react to — opponent's Attack / Spell /
// Creature EFFECT (Hero effects, Abilities, Artifacts, Potions are excluded.)
// Ein aktiver Kreatureneffekt ist das Kettenglied `CreatureEffect` (server.js, _engine.js); `Creature` ist das bloße Ausspielen der Kreatur — kein Effekt, kein Angebot.
// Entscheidung 165 (Spielgestalter 26.12.2026: „Ja, darf er"): auch auf Einsatz-Effekte („When you summon this Creature …": Icy Slime, Deepsea Werewolf) — Glied `SummonEffect`, nach der Zielwahl, vor
// der Wirkung (`reactsToSummonEffect`); eine Projection, die er anlegt, kann den Schaden also noch abfangen.
const REACTABLE_TYPES = ['Attack', 'Spell', 'CreatureEffect', 'SummonEffect'];
/** Die Aktivierung einer Surprise-CREATURE ist ein Creature-Effekt (wie Jumper Spider sie sieht); Spell-/Attack-Surprises stehen danach noch als `Spell`/`Attack` in der Kette (nur dort fragen). */
const istCreatureSurprise = (engine, link) => !!link.isSurpriseActivation && engine._getCardDB()[link.cardName]?.cardType === 'Creature';

/** Piles (hand / deck / discard) that hold ≥1 Idej Projection. */
function projectionSources(ps, engine, pi) {
  const out = [];
  if (engine?.namenGesperrt?.(pi, PROJECTION_NAME)) return out;
  if (engine.handUndVorratPlaetze(pi).some(k => k.name === PROJECTION_NAME)) out.push('hand');   // auch Crestinas Vorrat
  // Spielgestalter-Entscheidung 18.11.2026 (ein gesperrter Weg ist nicht wählbar, `_pfad-shared.js`): „from your hand, deck or discard pile" — Deck unter Knight of Kings [B], Ablage unter der
  // Stab-Sperre (Staff of the Teleporter) / Knight of Kings [B] sind als Quelle zu. (Der Projector entnahm die Karte per `splice` direkt und umging die Sperre.)
  if ((ps.mainDeck || []).includes(PROJECTION_NAME) && !(engine && deckAusgangGesperrt(engine, pi))) out.push('deck');
  if ((ps.discardPile || []).includes(PROJECTION_NAME) && !(engine && ablageAusgangGesperrt(engine, pi))) out.push('discard');
  return out;
}

/**
 * "Idej" Heroes `pi` controls that still have a free Support Zone slot (`seite` = Brettseite).
 * W28a (Al, 21.10.2026: „'you control' = aktuelle Kontrolle, nicht Besitzer"): ein abgegebener eigener Idej-Hero zählt nicht, ein übernommener schon (außer die Übernahme erlaubt kein Anlegen).
 */
function eligibleIdejHeroes(engine, pi) {
  return engine.heroesControlledBy(pi)
    .filter(({ physOwner, heroIdx, hero }) => hero.hp > 0 && isIdejHero(hero.name, engine) && !engine.heldUnwaehlbar(physOwner, heroIdx)
      && (physOwner === pi || engine.kontrollRechte(physOwner, heroIdx).ausruesten)
      && freeSupportSlots(engine.gs.players[physOwner], heroIdx).length > 0)
    .map(({ physOwner, heroIdx, hero }) => ({ seite: physOwner, heroIdx, name: hero.name }));
}

/** Can the Projector do anything right now — a Projection to pull and
 *  an Idej Hero with a free slot to attach it to? */
function canUseProjector(gs, pi, engine) {
  const ps = gs.players[pi];
  if (!ps || !engine) return false;
  if (projectionSources(ps, engine, pi).length === 0) return false;
  return eligibleIdejHeroes(engine, pi).length > 0;
}

const PILE_KEY = { hand: 'hand', deck: 'mainDeck', discard: 'discardPile' };

const { ZONEN_CONFIG, zonenZiele, zonenWahl } = require('./_zonen-ziele-shared');

module.exports = {
  isTargetingArtifact: true,   // keep out of creature / equipment paths
  proactivePlay: true,         // Reaction subtype — opt into proactive play
  isReaction: true,            // …and chain-reaction eligible
  reactsToSummonEffect: true,
  reactsToSurpriseActivation: true,   // öffnet das Fenster auch bei Surprise-Creatures (Cybug ANTS, Jumper Spider …)

  // Proactive gate.
  canActivate(gs, pi, engine) {
    const eng = engine || gs._engineRef;
    return !!eng && canUseProjector(gs, pi, eng);
  },

  // Reaction gate — only chains onto an OPPONENT's Attack / Spell /
  // Creature link, and only when the Projector can actually do
  // something. (Engine handles the gold check separately.)
  reactionCondition(gs, pi, engine, chainCtx) {
    const eng = engine || gs._engineRef;
    if (!eng || !chainCtx?.chain || chainCtx.chain.length < 1) return false;
    const lastLink = chainCtx.chain[chainCtx.chain.length - 1];
    if (!lastLink || lastLink.owner === pi) return false;          // opponent's
    if (!REACTABLE_TYPES.includes(lastLink.cardType) && !istCreatureSurprise(eng, lastLink)) return false; // Attack/Spell/Creature effect
    return canUseProjector(gs, pi, eng);
  },

  // Runs on BOTH paths. `chain` is set only when resolving as a chain
  // reaction — used to make the internal picks non-cancellable then
  // (the player already committed by chaining).
  async resolve(engine, pi, selectedIds, validTargets, chain /*, myIndex */) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return { aborted: true };
    const isReactionUse = Array.isArray(chain) && chain.length > 0;
    const canCancel = !isReactionUse;

    const sources = projectionSources(ps, engine, pi);
    if (sources.length === 0) return { aborted: true };
    const heroes = eligibleIdejHeroes(engine, pi);
    if (heroes.length === 0) return { aborted: true };

    // ── Step 1: choose which pile to pull the Idej Projection from ──
    let source = sources[0];
    if (sources.length > 1) {
      const gallery = sources.map(s => ({ name: PROJECTION_NAME, source: s }));
      const pick = await engine.promptGeneric(pi, {
        type: 'cardGalleryMulti',
        cards: gallery,
        selectCount: 1,
        minSelect: 1,
        title: CARD_NAME,
        description: 'Choose an "Idej Projection" to attach (from your hand, deck, or discard pile).',
        confirmLabel: '🔮 Choose!',
        cancellable: canCancel,
      });
      if (!pick || pick.cancelled || !Array.isArray(pick.selectedIndices) || pick.selectedIndices.length === 0) {
        if (canCancel) return { cancelled: true };   // Vertrag ohne Zielsitzung (CARD_API „Abbruchantwort des Skripts")
      } else {
        source = gallery[pick.selectedIndices[0]]?.source || sources[0];
      }
    }

    // ── Step 2: choose the Idej Hero to attach it to ──
    let dest = heroes[0];
    let wunschSlot = null;
    if (heroes.length > 1) {
      // Held ODER freie Support Zone (Spielgestalter 18.12.2026, `_zonen-ziele-shared.js`).
      const targets = heroes.flatMap(h => zonenZiele(h.seite, [{ heroIdx: h.heroIdx, heroName: h.name, frei: freeSupportSlots(gs.players[h.seite], h.heroIdx) }]));
      const picked = await engine.promptEffectTarget(pi, targets, {
        title: CARD_NAME,
        description: 'Choose an "Idej" Hero (leftmost free Support Zone) or a free Support Zone to attach the Idej Projection to.',
        confirmLabel: '🔮 Attach!',
        confirmClass: 'btn-success',
        cancellable: canCancel,
        ...ZONEN_CONFIG,
      });
      const w = zonenWahl(targets, picked);
      if (!w) {
        if (canCancel) return { cancelled: true };
      } else {
        dest = heroes.find(h => h.seite === w.owner && h.heroIdx === w.heroIdx) || heroes[0];
        wunschSlot = w.slotIdx;
      }
    }

    // ── Step 3: pull the Projection from its pile and attach it ──
    const pileArr = ps[PILE_KEY[source]] || [];
    const idx = pileArr.indexOf(PROJECTION_NAME);
    const ausHand = source === 'hand' ? engine._rxQuelleFuer(ps, PROJECTION_NAME) : null;
    if (source === 'hand' ? !ausHand : idx < 0) return { aborted: true };
    // ★ W16a (Al, Frage 2: „Attachments ja"): das Anlegen der Idej Projection per Effekt ist ein Nicht-Schaden-Effekt auf den Idej-Helden — Resistance fängt ihn ab (vor jeder
    // Kartenbewegung; die Projection bleibt in Hand/Deck/Ablage, der Projector ist verbraucht).
    if (await engine.heroNonDamageEffectBlocked(dest.seite, dest.heroIdx, 'attach_spell', { sourceOwner: pi, source: CARD_NAME, anhaengsel: PROJECTION_NAME })) {
      engine.log('idej_projector_blocked', { player: ps.username, hero: dest.name });
      engine.sync();
      return true;
    }
    if (ausHand) engine.rxNimm(ps, ausHand); else pileArr.splice(idx, 1);

    const inst = await attachIdejCardToHero(engine, pi, dest.heroIdx, PROJECTION_NAME, { fromPile: source, seite: dest.seite, ...(wunschSlot != null ? { slot: wunschSlot } : {}) });
    if (!inst) {
      // No free slot after all — return the Projection to its pile.
      pileArr.splice(Math.min(idx, pileArr.length), 0, PROJECTION_NAME);
      return { aborted: true };
    }

    if (source === 'deck') {
      engine.shuffleDeck(pi, 'main');
      engine._broadcastEvent('deck_search_add', { cardName: PROJECTION_NAME, playerIdx: pi });
    }

    engine.log('idej_projector', {
      player: ps.username, source, hero: dest.name, viaReaction: isReactionUse,
    });
    engine.sync();
    return true;
  },
};
