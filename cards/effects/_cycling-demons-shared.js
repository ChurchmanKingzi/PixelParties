// ═══════════════════════════════════════════
//  Shared helpers for the "Cycling Demons"
//  archetype.
//
//  Five Level-1 / 50 HP / no-ATK Creatures
//  (Summoning Magic, no Cost):
//    Hydrogen Demon, Herbithorn Demon,
//    Bouldor Demon, Infernous Demon,
//    Serpentous Demon.
//
//  They form a CLOSED SELF-REPLACING CYCLE.
//  Each demon has three clauses:
//
//   ① ON-SUMMON BONUS — fires ONLY when the
//      demon was placed by its specific
//      PREDECESSOR's defeat effect (i.e. the
//      `_summonedByDemon` provenance flag equals
//      the predecessor's name). Summoning a demon
//      any other way — notably a normal hand
//      summon — leaves the flag unset and produces
//      no bonus. This is the literal card text:
//      "When you summon this Creature with the
//      effect of <predecessor>, you may …".
//
//   ② ON-DEFEAT — when the demon is defeated, you
//      MAY tutor its SUCCESSOR from your deck and
//      PLACE it into the Support Zone the defeated
//      demon occupied. That placement fires the
//      successor's onPlay, which (because the
//      placement stamps `_summonedByDemon`) fires
//      the successor's own ① bonus. Defeat → place
//      → bonus → (later) defeat → … perpetuates
//      the cycle off the opponent killing your
//      demons.
//
//   ③ PER-NAME 1/TURN CAP — "You can only summon 1
//      <name> per turn." Counts EVERY arrival
//      (hand summon AND defeat-chain placement) via
//      the engine contract `playLimitKey` — the
//      ENTRY stamps, not onPlay (which The Creepy
//      Clown of Heaven, Jungle Moat or Necromancy
//      suppress or postpone). Consulted by
//      `canSummonDemon` (grays the hand card) AND
//      by the defeat handler (loop breaker — the
//      cycle can't place a name that already
//      arrived this turn, so wrapping all five back
//      to the start in one turn stops).
//
//  The loader skips files starting with "_", so
//  this module is private infrastructure and
//  never loaded as a card.
// ═══════════════════════════════════════════

const { deckAusgangGesperrt, ziehenGesperrt } = require('./_pfad-shared');

const ARCHETYPE = 'Cycling Demons';

// name → { predecessor (whose defeat placed me → fires my bonus),
//          successor   (whom my defeat places),
//          onDeathBenefit (CPU sacrifice-value of THIS demon dying) }
//
// onDeathBenefit reflects what the SUCCESSOR this demon places (and the
// bonus that successor then fires) is worth — all net positive so every
// demon reads as worthwhile sacrifice fodder:
//   • Bouldor (→ Infernous: 150 burst damage)        = most  (55)
//   • Serpentous (→ Hydrogen: Freeze a Hero 1 turn)  = least (18)
//   • the middle three (discard-grab / opp-discard-2 /
//     draw-2 payloads)                               = 30 each
const CYCLE = {
  'Hydrogen Demon':   { predecessor: 'Serpentous Demon', successor: 'Herbithorn Demon', onDeathBenefit: 30 },
  'Herbithorn Demon': { predecessor: 'Hydrogen Demon',   successor: 'Bouldor Demon',    onDeathBenefit: 30 },
  'Bouldor Demon':    { predecessor: 'Herbithorn Demon', successor: 'Infernous Demon',  onDeathBenefit: 55 },
  'Infernous Demon':  { predecessor: 'Bouldor Demon',    successor: 'Serpentous Demon', onDeathBenefit: 30 },
  'Serpentous Demon': { predecessor: 'Infernous Demon',  successor: 'Hydrogen Demon',   onDeathBenefit: 18 },
};

const CYCLING_DEMON_NAMES = new Set(Object.keys(CYCLE));

/** Is this card name one of the five Cycling Demons? */
function isCyclingDemon(cardName) {
  return CYCLING_DEMON_NAMES.has(cardName);
}

// ── Per-name 1/turn cap (counts hand summons AND chain placements) ──

function wasDemonSummonedThisTurn(engine, pi, name) {
  return !!engine._eintrittsLimitErreicht?.(name, pi);
}

/**
 * Shared `canSummon(ctx)` predicate. Returns false once a copy of THIS
 * demon name has arrived this turn — covers hand plays AND defeat-chain
 * placements (every entry stamps the cap). `ctx.cardName` is the
 * canonical "what's about to be summoned" handle inside canSummon.
 */
function canSummonDemon(ctx) {
  const engine = ctx?._engine;
  const pi = ctx?.cardOwner;
  const name = ctx?.cardName;
  if (engine == null || pi == null || !name) return true;
  return !wasDemonSummonedThisTurn(engine, pi, name);
}

// ═══════════════════════════════════════════
//  On-summon bonuses (one per demon). Each is
//  "you may …" — targeting prompts are
//  cancellable, non-targeted ones gate on a
//  confirm. `pi` is the controller.
// ═══════════════════════════════════════════

// Hydrogen Demon — Freeze an opponent Hero for 1 turn.
async function bonusFreezeOppHero(ctx, engine, pi) {
  const target = await ctx.promptDamageTarget({
    side: 'enemy', types: ['hero'], heldKreaturen: true, damageType: 'status',   // White Sacrificial Bull (Entscheidung 152)
    title: 'Hydrogen Demon',
    description: 'Freeze an opponent Hero for 1 turn.',
    confirmLabel: '❄️ Freeze!', confirmClass: 'btn-info', cancellable: true,
  });
  if (!target) return;
  if (target.cardInstance) {
    engine._broadcastEvent('play_zone_animation', { type: 'freeze', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: target.slotIdx });
    await engine._delay(300);
    await engine.applyCreatureStatus(target.cardInstance, 'frozen', { duration: 1, appliedBy: pi, sourceOwner: pi, source: 'Hydrogen Demon' });
    engine.log('hydrogen_demon_freeze', { target: target.cardName });
    return;
  }
  if (target.type !== 'hero') return;
  const hero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
  if (!hero?.name || hero.hp <= 0) return;
  if (hero.statuses?.immune || hero.statuses?.freeze_immune) return;
  engine._broadcastEvent('play_zone_animation', {
    type: 'freeze', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: -1,
  });
  await engine._delay(300);
  await engine.addHeroStatus(target.owner, target.heroIdx, 'frozen', { appliedBy: pi });
  engine.log('hydrogen_demon_freeze', { target: hero.name });
}

// Herbithorn Demon — take a card from ANY discard pile to your hand.
async function bonusGrabFromAnyDiscard(ctx, engine, pi) {
  const gs = engine.gs;
  const oppIdx = engine.opponentOf(pi);
  // Gallery entries from BOTH discard piles. `source: 'discard'` is the
  // canonical value the gallery renderer styles (purple "DISCARD" badge);
  // the description tells the player it spans any pile. De-dup by name so
  // a card present in both piles shows once — either copy is identical, so
  // the pull below just prefers your own pile.
  const entries = [];
  const seen = new Set();
  // ★★ v1225 (Als Befund 18.9.: „die Karte fliegt visuell vom EIGENEN
  // Discard statt dem gegnerischen in meine Hand"). Der Eintrag merkt
  // sich jetzt, aus welcher Ablage er stammt; vorher wurde die Quelle
  // beim Ziehen ueber den NAMEN neu geraten und dabei die eigene Ablage
  // bevorzugt — bei gleichnamigen Karten also falsch.
  const herkunft = new Map();
  const addPile = (ownerIdx) => {
    const pile = gs.players[ownerIdx]?.discardPile || [];
    for (const name of pile) {
      if (seen.has(name)) continue;
      seen.add(name);
      if (!herkunft.has(name)) herkunft.set(name, ownerIdx);
      // ★★ v1227 (Als Vorgabe): Marker, aus WESSEN Ablage die Karte
      // kommt. Die Galerie zeigt `entry.label` anstelle des
      // Quellen-Abzeichens (v862) — der Platz ist also da, er wurde
      // hier nur nie benutzt. Wichtig ist die Herkunft als ANZEIGE und
      // nicht nur intern: bei einer Karte, die in beiden Ablagen liegt,
      // sieht man sonst nicht, welche man leert.
      entries.push({
        name, source: 'discard',
        // Kurz halten: das Abzeichen ist ein schmaler Streifen unter der
        // Karte, „YOUR DISCARD" liefe darueber hinaus. Dass es um
        // Ablagen geht, sagt die Galerie ohnehin.
        label: herkunft.get(name) === pi ? 'YOURS' : 'OPPONENT',
        // ★★ v1228 (Als Vorgabe): die Marke traegt die Spielerfarbe.
        // Welche das ist, weiss nur der Client — hier steht deshalb nur
        // die SEITE.
        labelSide: herkunft.get(name) === pi ? 'me' : 'opp',
      });
    }
  };
  // ★★ v1226 (Als Befund, zweiter Anlauf: „die Animation beginnt nach
  // wie vor im eigenen Discard"). Die ANZEIGE bleibt eigene Ablage
  // zuerst — die HERKUNFT wird aber zuerst vom Gegner gesetzt. Liegt
  // eine Karte in BEIDEN Ablagen, zaehlte bisher die eigene, und der
  // Flug startete dort. Regeltechnisch sind beide Kopien dieselbe
  // Karte („either is correct", Kommentar seit Einfuehrung); dem
  // Spieler nuetzt die gegnerische mehr, weil sie dem Gegner die
  // Ressource nimmt — und sie ist das, was man sehen will.
  if (!engine.borisHidesOpponentSide?.(pi)) {
    for (const name of (gs.players[oppIdx]?.discardPile || [])) {
      if (!herkunft.has(name)) herkunft.set(name, oppIdx);
    }
  }
  addPile(pi);
  // BORIS-EINSCHRAENKUNG (Als Praezisierung 5.8.): hat der Gegner einen
  // wirksamen Boris, faellt SEINE Ablage als Quelle weg — die eigene
  // bleibt nutzbar. Bleibt gar nichts uebrig, greift der
  // "keine Eintraege"-Ausstieg direkt darunter.
  if (!engine.borisHidesOpponentSide?.(pi)) addPile(oppIdx);
  if (entries.length === 0) {
    // Boris zeigt sich (2.12.2026), wenn ER den Effekt ganz verpuffen lässt (nur seine Ablage hätte Karten geboten).
    if (engine.borisHidesOpponentSide?.(pi) && (gs.players[oppIdx]?.discardPile || []).length > 0) {
      await engine.borisGreiftEin(pi, { art: 'hand', quelle: ctx.cardName || 'Herbithorn Demon' });
    }
    return;
  }

  // ★★ v1227 (Als Befund, zweiter Anlauf: „waehrend des Delays ist er
  // unsichtbar"). Der Daemon steht zu diesem Zeitpunkt zwar schon im
  // Zustand, aber der Client hat ihn noch nicht gesehen: die
  // Platzierung laeuft in `summonCreatureWithHooks`, und der naechste
  // Abgleich kam frueher erst NACH diesem Bonus. Gewartet wurde also
  // vor einer leeren Zone.
  //
  // Erst abgleichen — dann steht er da und seine Beschwoerungsanimation
  // laeuft —, danach die Luft lassen, und erst dann die Galerie. Nur
  // der EFFEKT ist verzoegert, nicht sein Erscheinen (Als Vorgabe).
  engine.sync();
  await engine._delay(900);

  const selected = await ctx.promptCardGallery(entries, {
        // ★ v1225: Die Karte nimmt aus der ABLAGE — `searchPile` stand
        // auf 'deck' und meldete der Such-Sperre damit die falsche
        // Quelle (v1120-Vertrag).
        searchToHand: true, searchPile: 'discard',
    title: 'Herbithorn Demon',
    description: 'Choose a card from any discard pile and add it to your hand.',
    cancellable: true,
  });
  if (!selected) return;

  // Aus der Ablage, die den Eintrag angeboten hat (siehe `herkunft`).
  // Der Rueckfall deckt nur den Fall ab, dass sich der Stapel zwischen
  // Anzeige und Antwort geaendert hat.
  let fromIdx = herkunft.has(selected.cardName) ? herkunft.get(selected.cardName) : pi;
  if (!(gs.players[fromIdx]?.discardPile || []).includes(selected.cardName)) {
    fromIdx = (gs.players[pi]?.discardPile || []).includes(selected.cardName) ? pi : oppIdx;
  }

  // Explicit discard→hand flight, anchored to the SOURCE discard pile
  // (own or opponent's). `addCardFromDiscardToHand` emits no animation of
  // its own, so without this the client's hand-grew watcher falls back to
  // a default deck→hand "draw" visual — wrong source. Broadcasting the
  // transfer BEFORE the state mutation lets the client capture both rects
  // and bumps its hand-grew suppression counter so the draw anim is
  // skipped. Cross-owner form (`fromOwner`/`toOwner`) so a pull from the
  // opponent's pile flies from THEIR discard. (Pattern: divine-gift-of-time.)
  const toHandIdx = (gs.players[pi]?.hand || []).length;
  engine._broadcastEvent('play_pile_transfer', {
    fromOwner: fromIdx, toOwner: pi,
    cardName: selected.cardName,
    from: 'discard', to: 'hand',
    toHandIdx,
  });
  await engine.addCardFromDiscardToHand(pi, selected.cardName, fromIdx, {
    source: 'Herbithorn Demon',
  });
  // Let the flight land before any follow-up sync re-renders the hand.
  await engine._delay(500);
}

// Bouldor Demon — opponent discards 2 cards of their choice.
async function bonusOppDiscards2(ctx, engine, pi) {
  const oppIdx = engine.opponentOf(pi);
  const opp = engine.gs.players[oppIdx];
  if (!opp || (opp.hand || []).length === 0) return;
  const confirmed = await engine.promptGeneric(pi, {
    type: 'confirm', title: 'Bouldor Demon',
    message: 'Make your opponent discard 2 cards of their choice?',
    confirmLabel: '🪨 Yes', cancelLabel: 'No', cancellable: true,
  });
  if (!confirmed) return;
  await engine.actionPromptForceDiscard(oppIdx, 2, {
    source: 'Bouldor Demon', title: 'Bouldor Demon',
  });
}

// Infernous Demon — deal 50 damage to a chosen target 3 times.
async function bonusDeal50x3(ctx, engine, pi) {
  const target = await ctx.promptDamageTarget({
    side: 'any', types: ['hero', 'creature'],
    damageType: 'creature', baseDamage: 50,   // W16d (A09-08): Kreatureneffekt, kein Zauber (Dark Ocean blockt ihn)
    title: 'Infernous Demon',
    description: 'Deal 50 damage to a target 3 times.',
    confirmLabel: '🔥 Burn! (50×3)', confirmClass: 'btn-danger', cancellable: true,
  });
  if (!target) return;
  const sourceMeta = {
    name: 'Infernous Demon', owner: pi, heroIdx: ctx.cardHeroIdx, controller: pi,
  };
  // Three SEPARATE 50-damage hits, each landing AFTER its own explosion.
  // The hero floater is diff-based between state snapshots, so we
  // `sync()` after every hit — otherwise the three drops coalesce into a
  // single -150 at the next sync. A pause after each lets the -50 read
  // before the next explosion fires. Re-resolve the target each pass so a
  // mid-sequence death cleanly stops the remaining hits.
  for (let i = 0; i < 3; i++) {
    if (target.type === 'hero') {
      const hero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (!hero?.name || hero.hp <= 0) break;
      engine._broadcastEvent('play_zone_animation', {
        type: 'explosion', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: -1,
      });
      await engine._delay(300);
      await engine.actionDealDamage(sourceMeta, hero, 50, 'creature');
    } else {
      const inst = target.cardInstance || engine.kreaturAnBrett(target.owner, target.heroIdx, target.slotIdx);   // Z1: Brettseite
      if (!inst || inst.zone !== 'support') break;
      engine._broadcastEvent('play_zone_animation', {
        type: 'explosion', owner: inst.owner, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
      });
      await engine._delay(300);
      await engine.processCreatureDamageBatch([{
        inst, amount: 50, type: 'creature', source: ctx.card, sourceOwner: pi,
      }]);
    }
    // Render THIS hit's -50 before pacing into the next explosion.
    engine.sync();
    await engine._delay(350);
  }
}

// Serpentous Demon — draw 2 cards.
async function bonusDraw2(ctx, engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps || ziehenGesperrt(engine, pi, 2)) return;   // Hand-/Zieh-Sperre, Tuscan Artist: nichts anbieten
  const confirmed = await engine.promptGeneric(pi, {
    type: 'confirm', title: 'Serpentous Demon',
    message: 'Draw 2 cards?', confirmLabel: '🐍 Draw', cancelLabel: 'No', cancellable: true,
  });
  if (!confirmed) return;
  await engine.actionDrawCards(pi, 2);
}

const BONUS = {
  'Hydrogen Demon':   bonusFreezeOppHero,
  'Herbithorn Demon': bonusGrabFromAnyDiscard,
  'Bouldor Demon':    bonusOppDiscards2,
  'Infernous Demon':  bonusDeal50x3,
  'Serpentous Demon': bonusDraw2,
};

/**
 * Build the full `module.exports` for one Cycling Demon. Each card file
 * is a one-liner that calls this with its own name.
 */
function buildDemonHooks(cardName) {
  const def = CYCLE[cardName];
  return {
    activeIn: ['support'],
    canSummon: canSummonDemon,
    playLimitKey: `cycling-demon:${cardName}`,   // „You can only summon 1 … per turn": jeder Eintritt zählt, auch negiert oder mit verschobenem Einsatz-Effekt

    // Mirror Grave Worm: the onCreatureDeath listener must still fire
    // when an AoE kills the demon AND its host Hero in the same batch
    // (the defeat-chain placement onto the now-empty slot is a valid
    // "place", which `isPlacement` permits even on a dead host).
    bypassDeadHeroFilter: true,

    // The whole archetype's value is ON-DEATH: dying tutors + places the
    // next demon and fires its bonus. Same "preferred dead" handling as
    // Hell Fox / Exploding Skull:
    //   • onDeathBenefit (per-demon, from CYCLE — see table) discounts this
    //     slot's "alive value", so the eval treats own copies as attractive
    //     sacrifice fodder and opp copies as unattractive Attack targets
    //     (don't feed the opponent's chain). The magnitude scales with what
    //     the successor this demon places is worth.
    //   • preferDead keeps the CPU from ever spending defensive resources
    //     (heals / cleanses / buffs) on a demon — every turn it lives
    //     without dying is a turn its payload + cycle aren't firing.
    cpuMeta: { onDeathBenefit: def.onDeathBenefit, preferDead: true },

    hooks: {
      // On-summon: fire the bonus only when placed by the specific
      // predecessor.
      onPlay: async (ctx) => {
        if (ctx.playedCard?.id !== ctx.card.id) return;
        if (ctx.cardZone !== 'support') return;
        const engine = ctx._engine;
        const pi = ctx.cardController ?? ctx.cardOwner;


        if (ctx._summonedByDemon !== def.predecessor) return engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4 (Al): „when you summon … with the effect of <Vorgänger>" trifft nicht zu → Blob stumm
        const bonus = BONUS[cardName];
        if (bonus) await bonus(ctx, engine, pi);
      },

      // On-defeat: tutor the successor from the deck and PLACE it into
      // the vacated Support Zone (which re-fires the successor's bonus).
      onCreatureDeath: async (ctx) => {
        const death = ctx.creature;
        if (!death) return;
        // Self-detect: only react to THIS demon instance dying.
        if (death.name !== cardName || death.instId !== ctx.card.id) return;

        const engine = ctx._engine;
        const gs = engine.gs;
        const pi = death.controller ?? death.owner ?? ctx.cardOwner;
        const ps = gs.players[pi];
        if (!ps) return;
        // Z1 (A09-15) / W4 (Al 14.10.2026: „Falls der temporary owner ein geeignetes Ziel zum Beschwoeren hat, darf er es
        // seitenfremd beschwoeren."): „the Support Zone this Creature occupied" liegt auf der BRETTSEITE; ein gestohlener
        // Demon stand beim Besitzer — der Kontrolleur sucht in SEINEM Deck und platziert den Nachfolger seitenfremd in
        // genau diese Zone (nicht in die gleich indizierte Zone der eigenen Seite).
        const seite = death.seite ?? death.owner ?? pi;
        const sps = gs.players[seite];
        if (!sps) return;

        const successor = def.successor;

        // Loop breaker + per-turn cap: the cycle cannot place a demon
        // name that already arrived this turn.
        if (wasDemonSummonedThisTurn(engine, pi, successor)) return;
        if (!engine.platzierbar(successor, pi, { seite, heroIdx: death.heroIdx, quelle: 'deck' })) return;   // Platzier-Regel (`engine.platzierbar`): Beschränkungen und Pflichtkosten der Creature gelten

        // Need a copy in the deck. The deck array is `mainDeck` (NOT
        // `deck`, which doesn't exist on player state).
        const deckIdx = (ps.mainDeck || []).indexOf(successor);
        if (deckIdx < 0 || deckAusgangGesperrt(engine, pi)) return;   // Knight of Kings [B]: das Deck ist zu, nichts anbieten

        // The vacated slot must still be free.
        const sup = sps.supportZones?.[death.heroIdx] || [];
        if ((sup[death.zoneSlot] || []).length !== 0) return;
        if (engine.isSlotReservedForSummon(seite, death.heroIdx, death.zoneSlot)) return;   // Platz ist für die laufende Beschwörung gehalten (Opfer für Blue-Ice Dragon, Foresta …)

        // "You may."
        const confirmed = await engine.promptGeneric(pi, {
          type: 'confirm', title: cardName,
          message: `${cardName} was defeated. Place "${successor}" from your deck into its Support Zone?`,
          showCard: successor,
          confirmLabel: '😈 Cycle!', cancelLabel: 'No', cancellable: true,
        });
        if (!confirmed) return;

        // Re-verify after the prompt (parallel reactions could move state).
        const deckIdx2 = (ps.mainDeck || []).indexOf(successor);
        if (deckIdx2 < 0) return;
        if (wasDemonSummonedThisTurn(engine, pi, successor)) return;
        const sup2 = sps.supportZones?.[death.heroIdx] || [];
        if ((sup2[death.zoneSlot] || []).length !== 0) return;
        if (engine.isSlotReservedForSummon(seite, death.heroIdx, death.zoneSlot)) return;

        // Pull from deck, then PLACE (not summon) into the vacated slot.
        // `isPlacement` bypasses host summon-gates and fires the
        // successor's onPlay even on a dead host; `_summonedByDemon`
        // is the provenance the successor's onPlay reads to fire its
        // own on-summon bonus.
        // ★★ v1225 (Als Vorgabe 18.9.): „Wird einer der Cycling Demons
        // vom Deck beschworen, sollte dieser auch visuell vom Deck aufs
        // Board fliegen und dann dort die Beschwoerungsanimation zeigen,
        // sowie die Shuffle-Animation des Decks."
        //
        // Reihenfolge wie ueberall: Flug VOR der Entnahme (Als Regel
        // 17.8.), damit der Deckstapel als Startpunkt noch steht. Die
        // Zielzone ist der frei gewordene Platz des Vorgaengers.
        engine._broadcastEvent('play_pile_transfer', {
          owner: pi, cardName: successor,
          from: 'deck', to: 'support',
          toHeroIdx: death.heroIdx, toSlotIdx: death.zoneSlot,
          ...(seite !== pi ? { toOwner: seite } : {}),
          sfx: 'placement',
        });
        await engine._delay(520);                 // Flug ankommen lassen
        if (!(await engine.deckEntnahme(ps, deckIdx2, { source: cardName, shuffle: true }))) return;   // v1393   // v820: Stapel-Schicht
        const placed = await engine.summonCreatureWithHooks(
          successor, seite, death.heroIdx, death.zoneSlot,
          {
            source: cardName,
            isPlacement: true, festeZone: true,
            ...(seite !== pi ? { controller: pi } : {}),
            hookExtras: engine.deckHookExtras({ _summonedByDemon: cardName, _placedByCyclingDemon: true }),   // v1393
          },
        );
        if (!placed) {
          // Roll back the deck removal if the placement bailed defensively.
          engine.returnToPile(ps, 'deck', successor, deckIdx2);   // v820: Stapel-Schicht
          return;
        }

        engine.log('cycling_demon_cycle', {
          from: cardName, to: successor,
          heroIdx: death.heroIdx, zoneSlot: death.zoneSlot,
        });
        engine.sync();
      },
    },
  };
}

module.exports = {
  ARCHETYPE,
  CYCLE,
  CYCLING_DEMON_NAMES,
  isCyclingDemon,
  wasDemonSummonedThisTurn,

  canSummonDemon,
  buildDemonHooks,
};
