// ═══════════════════════════════════════════
//  CARD EFFECT: "Cosmic Manipulation"
//  Spell (Summoning Magic Lv2, Reaction)
//  Cosmic Depths archetype.
//
//  TRIGGER: you summon a Creature DIRECTLY FROM
//  YOUR DECK (e.g., via Arrival's second-half
//  summon, The Cosmic Depths Area, Cosmic
//  Manipulation's own re-summon chains, future
//  deck-summoners). Detected via the
//  `_summonedFromDeck` flag passed in hookExtras
//  by the summoning script.
//
//  EFFECT:
//  1. Draw cards equal to the summoned Creature's
//     level.
//  2. Shuffle FLOOR(N/2) cards from your hand back
//     into your deck.
//  3. Place 1 Change Counter on a card you control
//     that "can place Change Counters onto itself"
//     (Analyzer / Gatherer / Argos) per shuffled-
//     back card.
//
//  HOPT: 1 Cosmic Manipulation per turn.
//
//  Hooks via the engine's universal post-summon
//  hand-reaction window (see
//  _checkPostSummonHandReactions). Standard chain
//  reaction window doesn't fire on hand-summons
//  reliably for revives/effect-summons, so the
//  dedicated post-summon hook is the only path
//  that catches all deck-direct summon types.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const {
  SELF_COUNTERING_CARDS, addChangeCounters,
} = require('./_cosmic-shared');

const { drawBlockedFor } = require('./_draw-block-shared');

const CARD_NAME = 'Cosmic Manipulation';
const HOPT_KEY = 'cosmic-manipulation';

function hoptUsed(gs, pi) {
  return gs.hoptUsed?.[`${HOPT_KEY}:${pi}`] === gs.turn;
}
function stampHopt(gs, pi) {
  if (!gs.hoptUsed) gs.hoptUsed = {};
  gs.hoptUsed[`${HOPT_KEY}:${pi}`] = gs.turn;
}

/** Cards `pi` CONTROLS that are "self-countering" — Analyzer / Gatherer / Argos (`owner` = Brettseite). */
function selfCounteringTargetsOnSide(engine, pi) {
  const out = [];
  // Argos (hero).
  for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(pi)) {
    if (hero.hp > 0 && SELF_COUNTERING_CARDS.has(hero.name)) out.push({ kind: 'hero', owner: physOwner, heroIdx, ref: hero, cardName: hero.name });
  }
  // Analyzer / Gatherer (creatures).
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    if (inst.faceDown) continue;
    if ((inst.controller ?? inst.owner) !== pi) continue;
    if (!SELF_COUNTERING_CARDS.has(inst.name)) continue;
    out.push({
      kind: 'creature', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx,
      slotIdx: inst.zoneSlot, ref: inst, cardName: inst.name,
    });
  }
  return out;
}

module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  isPostSummonHandReaction: true, // Custom flag, see _checkPostSummonHandReactions.
  // Shuffles hand cards back into deck — flagged for "No Retreat!"
  // detection.
  shufflesFromHandOrDiscardIntoDeck: true,

  cpuMeta: {
    // Hand-value synergy hint — Cosmic Manipulation REACTS to direct-
    // from-deck summons. The CPU's hand-value scorer already lifts
    // every `directDeckSummon` card by +25 when CM is in hand; this
    // flag closes the symmetric side (lift CM by +25 when a partner
    // is in hand). Generic: any future "I react to directDeckSummon"
    // card can wear this flag instead of being hard-coded.
    directDeckSummonReactor: true,
  },

  // Trigger only fires when the summon was DIRECT FROM DECK and we
  // haven't used Cosmic Manipulation this turn.
  postSummonReactionCondition(gs, summoningPi, engine, summonedInst, hookCtx) {
    if (hoptUsed(gs, summoningPi)) return false;
    if (!hookCtx?._summonedFromDeck) return false;
    // Komplett nutzlos = kein Angebot: Level 0 zieht und mischt nichts; ohne den Zug (Zieh-Sperre) bleibt ab Level 2 das Zurückmischen samt Countern.
    const lvl = engine.kreaturLevelJetzt(summonedInst);
    return lvl > 0 && (!drawBlockedFor(engine, summoningPi, lvl) || Math.floor(lvl / 2) > 0);
  },

  // Spielgestalter-Entscheidung 16.11.2026: „You can only play 1 per turn" gilt ab dem Ausspielen (vor dem Gegenreaktions-Fenster, auch bei Negation), nicht erst mit der Wirkung.
  stempelBeiAktivierung(engine, pi) { stampHopt(engine.gs, pi); },

  async postSummonReactionResolve(engine, pi, summonedInst, hookCtx) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return;
    stampHopt(gs, pi);   // schon bei der Aktivierung gestempelt (`stempelBeiAktivierung`); die Bedingung hat die Sperre davor geprüft

    const lvl = engine.kreaturLevelJetzt(summonedInst);   // aktuelles Level auf dem Brett

    // ── Step 1: Draw N (= summoned Creature's level) ──
    if (lvl > 0 && !ps.handLocked) {
      await engine.actionDrawCards(pi, lvl);
    }

    // ── Step 2: Shuffle floor(N/2) cards from hand back into deck ──
    const shuffleTarget = Math.floor(lvl / 2);
    let shuffled = 0;
    const eligibleIndices = shuffleTarget > 0 ? engine.shuffleBackEligibleHandSlots(pi) : [];   // nur, was sich zurückmischen lässt (Skulltop Castle, Hatusbal)
    if (eligibleIndices.length > 0) {
      const cap = Math.min(shuffleTarget, eligibleIndices.length);

      const handPick = await engine.promptGeneric(pi, {
        type: 'handPick',   // Mehrfachwahl mit `selectedCards`; `pickHandCard` liefert nur EINE Karte ({ cardName, handIndex })
        title: CARD_NAME,
        description: `Shuffle ${cap} card${cap === 1 ? '' : 's'} from your hand back into your deck.`,
        eligibleIndices,
        maxSelect: cap,
        minSelect: cap,
        confirmLabel: '🌌 Shuffle Back',
        cancellable: false,
      });
      // „shuffle half as many cards": Pflicht — fehlende oder ungültige Plätze füllt die Hand von rechts auf.
      const wahl = [...new Set((handPick?.selectedCards || []).map(p => p?.handIndex).filter(i => eligibleIndices.includes(i)))].slice(0, cap);
      for (const i of [...eligibleIndices].reverse()) if (wahl.length < cap && !wahl.includes(i)) wahl.push(i);
      // Splice in DESCENDING index order so earlier removals don't
      // shift later indices.
      const idxs = wahl.sort((a, b) => b - a);
      for (const i of idxs) {
        if (i < 0 || i >= ps.hand.length) continue;
        const name = ps.hand[i];
        engine.takeFromPileSync(ps, 'hand', i);
        engine.legeInStapel(engine.handKartenBesitzerPs(ps, name), 'deck', name, { still: true });   // W3/W5a: Stapel des permanenten Besitzers
        shuffled++;
      }
      if (shuffled > 0) {
        engine.shuffleDeck(pi, 'main');
        // Hatusbals Bonus: laeuft nicht ueber `actionMulliganCards`,
        // meldet deshalb selbst — EINMAL mit der Gesamtzahl.
        await engine.noteShuffledBack(pi, shuffled, CARD_NAME);
      }
    }

    // ── Step 3: Place 1 Change Counter per shuffled card on a self-
    //            countering card (Analyzer / Gatherer / Argos). One
    //            picker per counter — the player can spread or pile up
    //            counters as they choose.
    if (shuffled > 0) {
      for (let i = 0; i < shuffled; i++) {
        const targets = selfCounteringTargetsOnSide(engine, pi);
        if (targets.length === 0) {
          engine.log('cosmic_manip_counter_fizzle', {
            player: ps.username, reason: 'no_self_countering_cards',
            remaining: shuffled - i,
          });
          break;
        }
        if (targets.length === 1) {
          addChangeCounters(engine, targets[0].ref, 1);
          continue;
        }
        const entries = targets.map(t => ({
          id: t.kind === 'hero'
            ? `hero-${t.owner}-${t.heroIdx}`
            : `equip-${t.owner}-${t.heroIdx}-${t.slotIdx}`,
          type: t.kind === 'hero' ? 'hero' : 'equip',
          owner: t.owner, heroIdx: t.heroIdx,
          slotIdx: t.slotIdx, cardName: t.cardName, cardInstance: t.ref,
        }));
        const picked = await engine.promptEffectTarget(pi, entries, {
          maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
          title: CARD_NAME,
          description: `Place Change Counter ${i + 1}/${shuffled} on which of your cards?`,
          confirmLabel: '🌌 Place',
          confirmClass: 'btn-info',
          cancellable: false,   // pflichtwahl: die Reaktion ist gespielt, die Karten sind schon zurückgemischt
          exclusiveTypes: false,
          maxPerType: { hero: 1, equip: 1 },
        });
        if (!picked || picked.length === 0) break;
        const tgt = targets.find(t => {
          const id = t.kind === 'hero'
            ? `hero-${t.owner}-${t.heroIdx}`
            : `equip-${t.owner}-${t.heroIdx}-${t.slotIdx}`;
          return id === picked[0];
        });
        if (!tgt) break;
        addChangeCounters(engine, tgt.ref, 1);
      }
    }

    engine.log('cosmic_manipulation_resolve', {
      player: ps.username, drewN: lvl, shuffled,
    });
    engine.sync();
  },
};
