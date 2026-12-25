// ═══════════════════════════════════════════
//  CARD EFFECT: "Kit, the Shark Researcher"
//  Hero — 400 HP, 80 ATK
//  Starting abilities: Creativity + Summoning Magic
//
//  Whenever an Ability is attached to this Hero,
//  you may reveal a Creature from your deck and
//  choose one of these effects:
//    • Add the Creature to your hand.
//    • Make your opponent choose 2 targets they
//      control and deal 50 damage to them.
//    • Your opponent must discard a random card
//      from their hand.
//  You can only choose each effect once per turn.
//  If the selected Creature is not added to your
//  hand, send it to your discard pile.
//
//  Implementation
//  ──────────────
//  • Trigger via `onCardEnterZone`, gated to
//    `toZone === 'ability'` + `toHeroIdx === ctx.
//    cardHeroIdx` + `entering.owner === ctx.
//    cardOwner`. Starting abilities placed during
//    game setup use `_trackCard` directly and
//    never fire this hook (engine convention,
//    matching Alex, Trainer of Heroes).
//  • Three independent per-turn HOPT keys —
//    `kit-mode-A:${pi}` (hand), `kit-mode-B:${pi}`
//    (opp damage), `kit-mode-C:${pi}` (opp
//    discard). Each mode resets at turn start
//    via `gs.turn` rollover.
//  • Mode picker filters out exhausted modes AND
//    modes that can't legally resolve right now
//    (Mode B needs ≥2 opp targets; Mode C needs
//    ≥1 opp hand card). If all modes are
//    unavailable, no reveal prompt is shown at
//    all — the trigger silently skips.
//  • Deck-reveal flow: player picks a Creature
//    from a cardGallery of every Creature in
//    their main deck. Cancelling the gallery
//    skips the whole trigger (no creature
//    moved, no mode burned). After a mode runs,
//    the revealed Creature lands in HAND
//    (Mode A) or DISCARD (Modes B, C).
//  • `deck_search_add` broadcast on reveal so
//    both players see the picked Creature flip
//    face-up. Standard deck-search etiquette
//    matches Alex / Training / Kassaran.
// ═══════════════════════════════════════════

const { isPileCreature } = require('./_hooks');

const CARD_NAME = 'Kit, the Shark Researcher';
const HOPT_A = 'kit-mode-A';
const HOPT_B = 'kit-mode-B';
const HOPT_C = 'kit-mode-C';
const { gegnerHandGesperrt } = require('./_gegnerhand-sperre');   // Slow, Spreading Rumor, At the Source of the Light
const MODE_B_DAMAGE = 50;
const MODE_B_TARGET_COUNT = 2;

function _hoptUsed(gs, pi, key) {
  return gs.hoptUsed?.[`${key}:${pi}`] === gs.turn;
}
function _stampHopt(gs, pi, key) {
  if (!gs.hoptUsed) gs.hoptUsed = {};
  gs.hoptUsed[`${key}:${pi}`] = gs.turn;
}

/** Every face-up Creature/Hero target on `targetPi`'s side of the board. */
function _collectOppTargets(engine, targetPi) {
  const out = [];
  const tps = engine.gs.players[targetPi];
  if (!tps) return out;
  // Styx 28.9.: „targets they control" nach Kontrolle — Helden ueber
  // `heroesControlledBy` (auch uebernommene der Gegenspalte), IDs immer
  // mit der Brettseite.
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(targetPi)) {
    if (!h?.name || h.hp <= 0) continue;
    out.push({
      id: `hero-${physOwner}-${hi}`,
      type: 'hero', owner: physOwner, heroIdx: hi,
      cardName: h.name,
    });
  }
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    if ((inst.controller ?? inst.owner) !== targetPi) continue;
    if (inst.faceDown) continue;
    if (!engine.istTarget(inst)) continue;
    const seite = engine.physicalSide(inst);
    out.push({
      id: `equip-${seite}-${inst.heroIdx}-${inst.zoneSlot}`,
      type: 'equip', owner: seite, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
      cardName: inst.name, cardInstance: inst,
    });
  }
  return out;
}

/** Group the controller's main-deck Creatures by name → count for gallery. */
function _collectDeckCreatures(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps?.mainDeck) return [];
  const cardDB = engine._getCardDB();
  const counts = {};
  for (const cn of ps.mainDeck) {
    const cd = cardDB[cn];
    if (!cd || !isPileCreature(cd)) continue;
    counts[cn] = (counts[cn] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([name, count]) => ({ name, source: 'deck', count }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

module.exports = {
  activeIn: ['hero'],

  hooks: {
    onCardEnterZone: async (ctx) => {
      // Gate: an Ability entered Kit's own ability zone, attached by
      // Kit's controller. Other-hero attachments, opp-driven exotic
      // attaches, and game-setup `_trackCard` placements all bypass
      // this hook by definition.
      if (ctx.toZone !== 'ability') return;
      // v1352 (Als Ruling): die Rueckkehr einer verwahrten Ability (Madame
      // Guillotine) ist KEIN Anlegen.
      if (ctx._verwahrungRueckkehr) return;
      if (ctx.toHeroIdx !== ctx.cardHeroIdx) return;
      const entering = ctx.enteringCard;
      // Kontrolle statt Seite (Styx 28.9.): die Ability liegt auf Kits
      // Brettseite (`cardHeroOwner`); „you" ist sein Kontrolleur.
      if (!entering || entering.owner !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;

      const engine = ctx._engine;
      const gs     = engine.gs;
      const pi     = ctx.cardOwner;
      const ps     = gs.players[pi];
      if (!ps) return;

      const kit = ctx.attachedHero;
      if (!kit?.name || kit.hp <= 0) return;

      const oppPi = engine.opponentOf(pi);
      const ops   = gs.players[oppPi];
      if (!ops) return;

      // Compute mode availability up-front. A mode is "available" iff
      // its HOPT slot is unused AND the mode can legally resolve right
      // now (Mode B needs ≥2 opp targets; Mode C needs ≥1 opp hand
      // card). If no modes are available, skip the trigger entirely —
      // no creature reveal, no log line, just a silent no-op.
      // Z6 (H02-32): Modus A legt die Karte aus dem Deck auf die Hand - unter Hand-/Such-Sperre nicht waehlbar.
      const modeAFree = !_hoptUsed(gs, pi, HOPT_A) && !engine._isSearchBlocked(pi, {}, 'deck');
      const oppTgts = _collectOppTargets(engine, oppPi);
      const modeBFree = !_hoptUsed(gs, pi, HOPT_B) && oppTgts.length >= MODE_B_TARGET_COUNT;
      const modeCFree = !_hoptUsed(gs, pi, HOPT_C) && !gegnerHandGesperrt(gs, pi) && (ops.hand?.length || 0) > 0;
      if (!modeAFree && !modeBFree && !modeCFree) return;

      // Deck must have at least one Creature to reveal. If the deck is
      // dry of Creatures, the trigger does nothing — text says "may
      // reveal a Creature from your deck", so a zero-Creature deck is
      // a hard no.
      const gallery = _collectDeckCreatures(engine, pi);
      if (gallery.length === 0) return;

      // ── Step 1: optional deck-Creature reveal ────────────────────
      // The whole trigger is opt-in ("you may"). Cancelling the
      // gallery skips everything — no creature moved, no mode
      // committed, the hand-card that just entered the ability zone
      // resolves normally.
      const picked = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: gallery,
        title: CARD_NAME,
        description: 'Reveal a Creature from your deck. You will then choose what to do with it.',
        cancellable: true,
      });
      if (!picked || picked.cancelled || !picked.cardName) return;
      const revealedName = picked.cardName;

      // Defensive re-check — the deck could have been mutated by an
      // interleaved effect mid-prompt (unlikely inside this hook, but
      // cheap to guard).
      const deckIdx = (ps.mainDeck || []).indexOf(revealedName);
      if (deckIdx < 0) return;

      // Pull the Creature out of the deck and reveal it face-up. The
      // card sits OUTSIDE any zone for the brief mode-pick window; if
      // the player ultimately picks Mode A we re-route it to hand,
      // otherwise it lands in discard. `deck_search_add` is the
      // canonical reveal animation used by Alex / Training /
      // Kassaran — both players see the picked Creature flip face-up.
      if (!(await engine.takeFromPile(ps, 'deck', deckIdx, { source: CARD_NAME }))) return;   // v820: Stapel-Schicht
      engine._broadcastEvent('deck_search_add', { cardName: revealedName, playerIdx: pi });

      // Reveal to opp via the standard `deckSearchReveal` prompt so
      // they get to acknowledge the search result (same etiquette as
      // Elven Druid / Alex's tutor).
      const revealAck = engine.promptGeneric(oppPi, {
        type: 'deckSearchReveal',
        cardName: revealedName,
        searcherName: ps.username,
        title: CARD_NAME,
        cancellable: false,
      });
      // Fire the reveal prompt asynchronously — don't await it yet,
      // we want the mode picker to come up on the activator's side
      // simultaneously. The await happens at end-of-trigger.

      // ── Step 2: mode pick ────────────────────────────────────────
      // Re-compute Mode B availability fresh — `oppTgts` snapshot
      // from above might have shifted if the ability-attach hook
      // chain interleaved a board change. Mode C's hand-size check
      // is also re-evaluated.
      const oppTgtsNow = _collectOppTargets(engine, oppPi);
      const modeBNow = !_hoptUsed(gs, pi, HOPT_B) && oppTgtsNow.length >= MODE_B_TARGET_COUNT;
      const modeCNow = !_hoptUsed(gs, pi, HOPT_C) && !gegnerHandGesperrt(gs, pi) && (ops.hand?.length || 0) > 0;

      const options = [];
      if (modeAFree) {
        options.push({
          id: 'A',
          label: `🃏 Add ${revealedName} to Your Hand`,
          description: 'Place the revealed Creature into your hand.',
          color: 'var(--accent)',
        });
      }
      if (modeBNow) {
        options.push({
          id: 'B',
          label: `💥 Opp Picks 2 — ${MODE_B_DAMAGE} Damage Each`,
          description: `Your opponent chooses ${MODE_B_TARGET_COUNT} targets they control; each takes ${MODE_B_DAMAGE} damage.`,
          color: 'var(--danger)',
        });
      }
      if (modeCNow) {
        options.push({
          id: 'C',
          label: '🗑️ Opp Discards Random',
          description: 'Your opponent discards 1 random card from their hand.',
          color: 'var(--accent4)',
        });
      }

      // Nach dem Aufdecken gibt es keinen Abbruch mehr (Spielgestalter 22.12.2026): der Spieler hat die Creature gesehen und gezeigt.
      let chosenMode = null;
      const modeChoice = await engine.promptGeneric(pi, {
        type: 'optionPicker',
        title: CARD_NAME,
        description: `You revealed ${revealedName}. Choose one effect:`,
        options,
        cancellable: false,
        gerrymanderEligible: true,
      });
      chosenMode = options.some(o => o.id === modeChoice?.optionId) ? modeChoice.optionId : (options[0]?.id ?? null);

      // ── Step 3: execute chosen mode ──
      // The revealed Creature ends up in one of three places:
      //   • Mode A → hand.
      //   • Modes B / C → discard (carrying out the "if not added to
      //     hand, send to discard pile" clause; both modes consume
      //     the reveal even though they don't add the card).
      //   • kein Modus mehr möglich → unverändert zurück ins Deck.
      if (chosenMode === 'A' && !modeAFree) chosenMode = null;   // Z6 (H02-32): nicht angebotener Modus (gesperrt) zaehlt als Abbruch
      if (chosenMode === 'A') {
        // Add the revealed Creature to hand. Routes through the
        // engine's canonical "card enters hand" path so fire-on-add
        // hooks (any future "when X enters your hand" listener)
        // compose correctly.
        // Cybug BEE („would add a card from their deck to their hand"): die aufgedeckte Karte zählt noch als Karte aus dem Deck.
        const abgefangen = await engine.suchkarteAbgefangen(pi, revealedName, { entnommen: true });
        const neu = abgefangen ? null : await engine.handZugangFenster(ps, revealedName, { source: CARD_NAME });
        if (neu) {   // null auch, wenn Vampire on Fire sie gelöscht hat: kein Zugang
          engine.noteHandZugangAusStapel(pi, revealedName, { pile: 'deck', source: CARD_NAME });   // W72a: die aufgedeckte Karte kommt aus dem Deck (Control Monitors)
          await engine.runHooks('onCardAddedToHand', {
            playerIdx: pi, card: neu, cardName: revealedName, addedCard: neu, addedCardName: revealedName, _skipReactionCheck: true,
          });
        }
        _stampHopt(gs, pi, HOPT_A);
        engine.log('kit_mode_a', {
          player: ps.username, card: revealedName,
        });
      } else if (chosenMode === 'B') {
        _stampHopt(gs, pi, HOPT_B);
        await _runModeB(engine, pi, oppPi, ctx.cardHeroIdx, ctx.cardHeroOwner ?? pi);
        await aufgedeckteKreaturMillen(engine, pi, revealedName);   // Ruling 2.12.2026: Deck → Ablage ist ein Mill
        engine.log('kit_creature_discarded', {
          player: ps.username, card: revealedName,
        });
      } else if (chosenMode === 'C') {
        _stampHopt(gs, pi, HOPT_C);
        await _runModeC(engine, pi, oppPi);
        await aufgedeckteKreaturMillen(engine, pi, revealedName);   // Ruling 2.12.2026: Deck → Ablage ist ein Mill
        engine.log('kit_creature_discarded', {
          player: ps.username, card: revealedName,
        });
      } else {
        // Cancelled — restore the revealed Creature to the deck.
        // We've already spliced it out (Step 2 pulled it from the
        // deck array). Push it back; the shuffle below randomises
        // its position so its location stays unknown to opp.
        engine.legeInStapel(ps, 'deck', revealedName, { still: true });   // gemischt wird unten
        engine.log('kit_cancelled_returned', {
          player: ps.username, card: revealedName,
        });
      }

      // Shuffle deck post-search (standard search etiquette — the
      // remaining order is now non-secret if we don't shuffle). Also
      // randomises the just-returned Creature on the cancel branch.
      engine.shuffleDeck(pi, 'main');

      // Await the opp's reveal-ack so the search-result prompt
      // closes cleanly before the trigger returns.
      try { await revealAck; } catch { /* ignore */ }

      engine.sync();
    },
  },
};

/**
 * ★ Ruling 2.12.2026 (Spielgestalter): „If the selected Creature is not added to your hand, send it to your discard pile" schickt eine Karte
 * aus dem DECK in die Ablage — das ist ein Mill. Die aufgedeckte Kreatur liegt seit dem Aufdecken außerhalb des Decks; sie kommt kurz oben
 * zurück und geht per Ziel-Mill (`actionMillCards`) in die Ablage: `onMill`-Reaktionen (Cute Cat …), Rebelliokai-Umleitung („sent from anywhere
 * except your hand or the board to the discard pile, delete it"), Flug und Log kommen von dort.
 */
async function aufgedeckteKreaturMillen(engine, pi, name) {
  engine.legeInStapel(pi, 'deck', name, { still: true, oben: true });
  const gemillt = await engine.actionMillCards(pi, 1, { targetCardName: name, selfInflicted: true, centerReveal: false, source: CARD_NAME });
  return gemillt.length > 0;
}

/**
 * Mode B — Opponent picks {N} of their own targets; each takes 50
 * damage. Source is Kit (the activating Hero) so on-damage hooks
 * attribute the hit correctly to the controller's side. Fizzles
 * silently if opp suddenly has fewer than N targets when the
 * picker opens (race-safe).
 */
async function _runModeB(engine, pi, oppPi, kitHeroIdx, kitSeite = pi) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const ops = gs.players[oppPi];
  if (!ps || !ops) return;

  const tgts = _collectOppTargets(engine, oppPi);
  if (tgts.length < MODE_B_TARGET_COUNT) {
    engine.log('kit_mode_b_fizzle', { player: ps.username, reason: 'not-enough-targets' });
    return;
  }

  // Opp picks EXACTLY 2 of their own targets. Non-cancellable — Kit's
  // trigger has already committed at this point (HOPT stamped).
  const picked = await engine.promptEffectTarget(oppPi, tgts, {
    title: CARD_NAME,
    description: `${ps.username}'s Kit triggered! Choose ${MODE_B_TARGET_COUNT} of your targets — each takes ${MODE_B_DAMAGE} damage.`,
    confirmLabel: '⚔️ Confirm Picks',
    confirmClass: 'btn-danger',
    cancellable: false,
    exclusiveTypes: false,
    maxTotal: MODE_B_TARGET_COUNT,
    minRequired: MODE_B_TARGET_COUNT, genauNoetig: true,
    maxPerType: { hero: MODE_B_TARGET_COUNT, equip: MODE_B_TARGET_COUNT },
    damage: MODE_B_DAMAGE,   // für die CPU-Verteilung auf eigene Ziele (`_cpu-eigenschaden.js`)
    // Der GEGNER wählt: ohne ausdrückliche Quelle kennt die Zielwahl Kit nicht (die Umgebungsquelle gilt nur für den Kontrolleur) — und die Umleiter (Anti-Magnetic Armor, Monia Bot …)
    // bekämen nie ein Fenster. Spielgestalter 19.12.2026: Kits Treffer sind umleitbar.
    _redirectSource: { name: CARD_NAME, owner: pi, controller: pi, heroIdx: kitHeroIdx, ...(kitSeite !== pi ? { heroOwner: kitSeite } : {}), zone: 'hero' },
  });
  if (!picked || picked.length < MODE_B_TARGET_COUNT) {
    engine.log('kit_mode_b_fizzle', { player: ps.username, reason: 'no-confirm' });
    return;
  }

  // `heroOwner` (Styx 28.9.): uebernommener Kit steht auf der Gegenseite.
  const source = { name: CARD_NAME, owner: pi, heroIdx: kitHeroIdx, ...(kitSeite !== pi ? { heroOwner: kitSeite } : {}) };

  // Consolidated post-target reaction window — same pattern as every
  // other multi-target damage card. Lets SG / SA / BS / HR / CIB on
  // OPP's side react once per source to the upcoming 2-hit batch.
  await engine.preDamageMultiTargetWindow(source, picked.map(id => {
    const t = tgts.find(x => x.id === id);
    if (!t) return null;
    return t.type === 'hero'
      ? { type: 'hero', owner: t.owner, heroIdx: t.heroIdx, cardName: t.cardName }
      : { type: 'creature', owner: t.owner, heroIdx: t.heroIdx, slotIdx: t.slotIdx, cardName: t.cardName };
  }).filter(Boolean));

  // Deal damage to each picked target. Sequential so afterDamage
  // hooks settle per target. Hero damage = 'hero' type (v905: eigener
  // Typ fuer Heldeneffekt-Schaden; vorher 'other', das die Surprise-
  // Zone und den Zielschutz des Ziels mit abgewuergt hat).
  // ★ v1061 („Interference", Als Rulings 14.9.): EIN Einsatz, mehrere
  // Ziele — das ist ein Flaechenschlag. Die Klammer nimmt die ECHTE
  // gewaehlte Zielmenge; bei einem einzigen Ziel bleibt es ein
  // Einzeltreffer und der Schutz greift korrekt nicht.
  // ★★ v1185: Klammer meldet zusaetzlich die Kreaturen an das
  // Anti-AoE-Fenster (Deepsea Idol).
  await engine.beginAoeStrike(picked.length, {
    creatures: picked
      .map(id => tgts.find(x => x.id === id))
      .filter(t => t && t.type !== 'hero')
      .map(t => t.cardInstance).filter(Boolean),
    heroes: picked.map(id => tgts.find(x => x.id === id)).filter(t => t && t.type === 'hero'),   // W78 (Pythia): Helden, die dieser Schlag faellt, sind todgeweiht
    source, amount: MODE_B_DAMAGE, type: 'hero', sourceOwner: pi,
  });
  try {
    for (const id of picked) {
      const t = tgts.find(x => x.id === id);
      if (!t) continue;
      if (t.type === 'hero') {
        const hero = gs.players[t.owner]?.heroes?.[t.heroIdx];   // Brettseite (Styx 28.9.)
        if (!hero?.name || hero.hp <= 0) continue;
        // `festesZiel`: der Gegner waehlt die Ziele selbst ("make your opponent choose", Als Ruling 9.10.).
        await engine.actionDealDamage(source, hero, MODE_B_DAMAGE, 'hero', { festesZiel: true });
      } else if (t.cardInstance) {
        await engine.actionDealCreatureDamage(
          source, t.cardInstance, MODE_B_DAMAGE, 'hero',   // Heldeneffekt, wie am Hero
          { sourceOwner: pi, canBeNegated: true },
        );
      }
    }
  } finally { await engine.endMultiHit(); }

  engine.log('kit_mode_b', {
    player: ps.username,
    targets: picked.length, damage: MODE_B_DAMAGE,
  });
}

/**
 * Mode C — Opp discards 1 random card from their hand. Routes through
 * `actionDiscardHandCard` so on-discard hooks (Glass of Marbles,
 * Skull Necklace, etc.) compose correctly.
 */
async function _runModeC(engine, pi, oppPi) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const ops = gs.players[oppPi];
  if (!ops || (ops.hand?.length || 0) === 0) {
    engine.log('kit_mode_c_fizzle', { player: ps?.username, reason: 'empty-hand' });
    return;
  }

  // v1324: Boris darf den erzwungenen Abwurf ignorieren. ★ W74c: Reihenfolge ERST Ambush the Scout, DANN Boris (`fremdAbwurfEntfaellt`; vorher fragte
  // Boris zuerst und das Ambush-Fenster folgte erst beim Abwurf).
  if (await engine.fremdAbwurfEntfaellt(oppPi, 1, { source: 'Kit, the Shark Researcher', sourceOwner: pi })) return;
  const randomIdx = Math.floor(Math.random() * ops.hand.length);
  const discardedName = ops.hand[randomIdx];
  await engine.actionDiscardHandCard(oppPi, discardedName, randomIdx, {
    source: CARD_NAME,
    sourceOwner: pi,   // W16f (H02-29): fremde Quelle — Erstrunden-Schutz und Hand-Interaktions-Fenster greifen nur mit sourceOwner
    _skipHandInteractionCheck: true,   // W74c: das Fenster lief schon in `fremdAbwurfEntfaellt`
  });

  engine.log('kit_mode_c', {
    player: ps?.username, opponent: ops?.username,
    discarded: discardedName,
  });
}

module.exports._test = { _runModeB };
