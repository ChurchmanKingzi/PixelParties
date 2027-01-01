// ═══════════════════════════════════════════
//  CARD EFFECT: "Slippery Narw"
//  Creature (Summoning Magic Lv1, 80 HP — Slippery)
//
//  At the beginning of each of your turns, slide
//  this Creature into the free Support Zone of an
//  adjacent Hero (if possible).
//
//  When this Creature is moved into a different
//  Hero's Support Zone, YOU MAY choose any Creature
//  on the board and defeat it. If the defeated
//  Creature was one you control, you may additionally
//  choose any Creature from your deck or discard
//  pile, reveal it and add it to your hand.
//
//  Both prompts are cancellable — the player can
//  pass on the defeat entirely, or accept the
//  defeat but skip the tutor on an own-Creature
//  pick. "May" wording on both clauses.
// ═══════════════════════════════════════════

const { isPileCreature } = require('./_hooks');
const { onSlipperyTurnStart, slipperyOnMoveGate, isSlipperyCard } = require('./_slippery-shared');

const CARD_NAME = 'Slippery Narw';

/** Distinct Creature card names from the player's deck + discard. */
function buildTutorGallery(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const cardDB = engine._getCardDB();
  const out = [];
  const seen = new Set();
  const consume = (list, source) => {
    for (const name of (list || [])) {
      const key = name + ':' + source;
      if (seen.has(key)) continue;
      const cd = cardDB[name];
      if (!cd || !isPileCreature(cd)) continue;
      seen.add(key);
      out.push({ name, source });
    }
  };
  consume(ps.mainDeck, 'deck');
  consume(ps.discardPile, 'discard');
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

module.exports = {
  // ── CPU: Ziel-Intercept (Shield-of-Life-Klasse) ──────────────────
  // Cancellable Utility-Ziel ohne baseDamage fällt sonst auf den
  // Engine-Decline durch. Die Leitplanke `_leitplanke-slippery.js` antwortet für ihr Deck vorher.
  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget') return undefined;
    const vt = payload?.validTargets || [];
    if (vt.length === 0) return undefined;
    // Die wertvollste GEGNERISCHE Creature; eine eigene nur, wenn sie kaum etwas wert ist (dafür darf gesucht werden). Sonst ablehnen („you may").
    const pi = payload.playerIdx ?? engine._cpuPlayerIdx;
    const wert = (t) => { try { return engine.kreaturWert(t.cardInstance); } catch { return 40; } }, ertrag = (t) => require('./_ertragsbuch').verlust(engine, t.cardInstance);
    const l = vt.filter(t => t.cardInstance && t.cardInstance.name !== CARD_NAME), eigen = (t) => (t.cardInstance.controller ?? t.cardInstance.owner) === pi;
    const feind = l.filter(t => !eigen(t)).sort((a, b) => ertrag(b) - ertrag(a))[0];
    if (feind) return [feind.id];
    const schwach = l.filter(t => eigen(t) && wert(t) <= 25 && !isSlipperyCard(t.cardInstance.name, engine)).sort((a, b) => wert(a) - wert(b))[0];
    return schwach ? [schwach.id] : [];
  },


  activeIn: ['support'],

  hooks: {
    onTurnStart: onSlipperyTurnStart,

    onCardEnterZone: async (ctx) => {
      if (!slipperyOnMoveGate(ctx)) return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const cardDB = engine._getCardDB();

      // ── Step 1: pick any board Creature to defeat (or cancel) ──
      // „any Creature on the board": auch Narw selbst (opfern und suchen); Puppets „can still be chosen like one".
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['creature'],
        title: CARD_NAME,
        description: 'You may defeat any Creature on the board. If it was your own, you may then tutor a Creature from deck/discard to your hand.',
        confirmLabel: '🗡️ Defeat!',
        confirmClass: 'btn-danger',
        cancellable: true,
        condition: (t) => {
          if (t.type !== 'equip' && t.type !== 'creature') return false;
          const inst = t.cardInstance;
          return !!inst && engine.isChoosableAsCreature(inst, engine.getEffectiveCardData(inst) || cardDB[inst.name]);
        },
      });
      if (!target) return; // Player declined — effect ends cleanly.

      const victim = target.cardInstance || engine.zielKreatur(target);
      if (!victim) return;

      const wasOwnCreature = (victim.controller ?? victim.owner) === pi && engine.zaehltAlsCreature(victim);   // ein Puppet ist keine Creature: keine Suche
      const ps = engine.gs.players[pi];

      // Defeat via standard destroy path — fires onCreatureDeath /
      // onDiscard / pile routing same as any other death.
      await engine.actionDestroyCard(
        { name: CARD_NAME, owner: pi, heroIdx: ctx.card.heroIdx },
        victim,
        { fireCreatureDeath: true },
      );
      engine.sync();
      await engine._delay(250);

      engine.log('slippery_narw_defeat', {
        player: ps?.username, target: victim.name, ownSide: wasOwnCreature,
      });

      // ── Step 2: tutor on own-Creature defeat (optional) ──
      // „If the defeated Creature …": überlebt sie (Schutz, Rettung mit 1 HP), gibt es keine Suche (Spielgestalter 22.12.2026: nur bei erfolgreichem Removal).
      if (!wasOwnCreature || victim.zone === 'support') return;

      const gallery = buildTutorGallery(engine, pi);
      if (gallery.length === 0) return;

      const picked = await engine.promptGeneric(pi, {
        type: 'cardGallery', searchToHand: true, searchPile: 'deck',   // v1395: Such-Template
        cards: gallery,
        title: CARD_NAME,
        description: 'Choose a Creature from your deck or discard pile to reveal and add to your hand.',
        confirmLabel: '🌊 Add to Hand!',
        confirmClass: 'btn-info',
        cancellable: true, neuesMay: true,   // ein zweites „you may": Gerrymanders „Ja" zum ersten gilt hier nicht
      });
      if (!picked || picked.cancelled || !picked.cardName) return;

      const chosenName = picked.cardName;
      // Find which pile the chosen card came from.
      // ★ W16b (A02-deepsea-18): die Galerie bietet eine Kachel je Quelle (Deck / Ablage); die gewählte Quelle gilt (`picked.source`).
      // Nur ohne Quellenangabe (Skript-/CPU-Antwort) gilt wie früher der Namensrückfall: erst Deck (dann mischen), dann Ablage.
      const vonAblage = picked.source === 'discard';
      let removedFromDeck = false;
      if (!vonAblage) {
        // Krates, the Smartass & Co.: Suche des Gegners umgebaut → Karten bereits verteilt
        // (nur, wenn die Karte aus dem DECK kommt — die Ablage ist keine Deck-Suche).
        const kratesNamen = new Set(gallery.map(g => g.name));
        if (await engine.interceptDeckSearch(pi, chosenName, {
          source: CARD_NAME, searchSpec: { label: 'Creature', filter: (cd, n) => kratesNamen.has(n) },
        })) {
          engine.shuffleDeck(pi);
          engine.log('slippery_narw_tutor', { player: ps?.username, creature: chosenName, from: 'deck', krates: true });
          engine.sync();
          return;
        }
      }
      const _ausDeck = () => engine.takeFromPile(ps, 'deck', chosenName, { source: CARD_NAME, toHand: true });   // v820: Stapel-Schicht
      const _ausAblage = () => engine.takeFromPile(ps, 'discard', chosenName, { source: CARD_NAME });
      const _erste = vonAblage ? _ausAblage : _ausDeck;
      if (await _erste()) {
        removedFromDeck = !vonAblage;
      } else if (await (vonAblage ? _ausDeck : _ausAblage)()) {
        removedFromDeck = vonAblage;
      } else {
        return;
      }

      await engine.revealSearchedCards(pi, [chosenName], CARD_NAME);
      if (removedFromDeck) engine.shuffleDeck(pi);

      // Add to hand + auto-reveal if applicable (Crystals etc.).
      await engine.handZugang(ps, chosenName, { von: removedFromDeck ? 'deck' : 'ablage', source: CARD_NAME });   // legt die Hand-Instanz selbst an (genau eine)
      const handIdx = ps.hand.length - 1;
      try { engine._autoRevealOnEnterHand?.(pi, handIdx, chosenName); } catch {}

      engine.log('slippery_narw_tutor', {
        player: ps?.username, creature: chosenName, from: removedFromDeck ? 'deck' : 'discard',
      });
      engine.sync();
    },
  },
};
