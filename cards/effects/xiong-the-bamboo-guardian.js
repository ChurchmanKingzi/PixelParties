// ═══════════════════════════════════════════
//  CARD EFFECT: "Xiong, the Bamboo Guardian"
//  Hero — 450 HP, 100 ATK
//  Starting abilities: Biomancy, Fighting
//
//  Whenever this Hero defeats a target with an
//  Attack, you may choose a card from either
//  player's discard pile and add it to your hand.
//
//  Wiring:
//    • `onHeroKO` listener (`heldKoDurchSchaden`)
//      — covers Hero targets killed by Xiong's
//      Attack; creature kills are handled by
//      `onCreatureDeath`.
//    • Per-victim trigger: each kill gets its own
//      cancellable gallery prompt. AoE Attacks
//      that wipe N targets generate up to N
//      consecutive tutor prompts.
//    • In-resolution Attack exclusion: the engine
//      stamps `ps._resolvingCard` while a played
//      card is mid-resolution. At our trigger
//      point that Attack hasn't been pushed to
//      discard yet, but we filter its name out of
//      the gallery defensively in case any future
//      Attack discards before damage finalizes.
//    • The hand-recovery itself goes through the
//      central `addCardFromDiscardToHand` helper,
//      which fires the
//      `onCardAddedFromDiscardToHand` hook —
//      Bamboo Staff hears it, Bamboo Shield uses
//      it for its cost-reveal mechanic.
//    • Both piles share a single gallery
//      (deduplicated, summed counts). On pick we
//      prefer the player's own pile, falling back
//      to the opponent's — straightforward UX
//      that doesn't burden the player with a
//      "from which pile?" follow-up question.
// ═══════════════════════════════════════════

const { ablageAusgangGesperrt } = require('./_pfad-shared');
const { heldKoDurchSchaden } = require('./_hooks');

const CARD_NAME = 'Xiong, the Bamboo Guardian';

/**
 * Did `source` come from THIS Xiong's slot? Heroes are identified by
 * (originalOwner, heroIdx) — charm doesn't migrate the physical slot.
 * This is the only gate the listener relies on: as long as the kill is
 * attributable to Xiong (his attack landed and dropped the target to 0),
 * the tutor fires — even if Xiong himself died from a Firewall-style
 * recoil during the same exchange. The `bypassDeadHeroFilter` script
 * flag tells the engine to keep firing Xiong's listener while his hp
 * is 0; this filter ensures the listener still no-ops on every OTHER
 * damage event in the game.
 */
function isFromThisXiong(ctx, source) {
  // Styx 28.9.: Brettseite + Index — beim uebernommenen Xiong ist
  // `source.owner` der Kontrolleur, `source.heroOwner` die Brettseite.
  return ctx._engine.quelleIstHeld(source, ctx.cardHeroOwner ?? ctx.cardOriginalOwner, ctx.card.heroIdx);
}

/**
 * Pull a single card from EITHER player's discard pile into Xiong's
 * controller's hand. Uses the engine helper so the universal
 * `onCardAddedFromDiscardToHand` hook fires (Bamboo Staff free-attack
 * chain, Bamboo Shield cost-reveal, …).
 */
async function tryTutor(ctx) {
  const engine = ctx._engine;
  const gs     = engine.gs;
  const pi     = ctx.cardOwner;   // „your hand" = Kontrolleur (Styx 28.9.)
  const ownPs  = gs.players[pi];
  if (!ownPs) return;
  if (ownPs.handLocked) return;

  // Build the combined gallery from both piles. The Attack mid-
  // resolution (`_resolvingCard`) is excluded — it has not yet been
  // pushed to discard at this trigger point, but we filter
  // defensively.
  // W16f (H04-04): KEIN Ausschluss per NAME - die gerade aufloesende Attack liegt noch auf der Hand (nicht in der Ablage); eine
  // gleichnamige, schon abgelegte Kopie ist eine Ablagekarte wie jede andere und wird angeboten.
  const exclude = new Set();

  const counts = new Map();
  // BORIS-EINSCHRAENKUNG: hat der Gegner einen wirksamen Boris, faellt
  // SEINE Ablage als Quelle weg — die eigene bleibt nutzbar.
  const nurEigene = engine?.borisHidesOpponentSide?.(pi) === true;
  // Spielgestalter-Entscheidung 18.11.2026 (allgemeine Regel „ein gesperrter Weg ist nicht wählbar", `_pfad-shared.js`): „either player's discard pile" sind zwei Quellen. Ist eine gesperrt
  // (eigene Ablage unter der Stab-Sperre des Staff of the Teleporter / Knight of Kings [B]), taucht sie nicht auf — es bleibt die andere. Früher stand die Karte der gesperrten Ablage in der
  // Galerie und die Wahl lief ins Leere.
  const offeneBesitzer = [];
  let borisVerbirgt = false;   // hätte die Ablage des Gegners ohne Boris etwas geboten?
  for (let owner = 0; owner < gs.players.length; owner++) {
    if (nurEigene && owner !== pi) {
      if (!ablageAusgangGesperrt(engine, owner, { sourceOwner: pi }) && (gs.players[owner]?.discardPile || []).length > 0) borisVerbirgt = true;
      continue;
    }
    if (ablageAusgangGesperrt(engine, owner, { sourceOwner: pi })) continue;
    if (engine._isSearchBlocked(pi, { stapelBesitzer: owner }, 'discard')) continue;   // Siege: „from THEIR … discard pile" sperrt nur die eigene Ablage
    offeneBesitzer.push(owner);
    const dp = gs.players[owner]?.discardPile || [];
    for (const name of dp) {
      if (exclude.has(name)) continue;
      counts.set(name, (counts.get(name) || 0) + 1);
    }
  }
  if (counts.size === 0) {
    // Boris zeigt sich (2.12.2026), wenn ER den Effekt ganz verpuffen lässt (nur seine Ablage hätte Karten geboten).
    if (borisVerbirgt) await engine.borisGreiftEin(pi, { art: 'hand', quelle: CARD_NAME });
    return;
  }

  const galleryCards = [...counts.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, count]) => ({ name, source: 'discard', count, ...(offeneBesitzer.includes(pi) ? {} : { pileSide: 'opp' }) }));

  const picked = await engine.promptGeneric(pi, {
    type: 'cardGallery',
    searchToHand: true, searchPile: 'discard',   // v1121
    cards: galleryCards,
    stapelFrei: true,   // Stapel des Gegners bzw. keine Bewegung: Knight of Kings [B] sperrt das nicht
    title: CARD_NAME,
    description: `Choose a card from either discard pile to add to your hand.`,
    cancellable: true,
  });
  if (!picked || picked.cancelled || !picked.cardName) return;

  // Prefer own pile; fall back to opponent's. Card names are unique
  // per copy in a pile, so as long as the gallery offered the name,
  // at least one of the piles still has it.
  // Quelle: der erste OFFENE Besitzer (eigene Ablage zuerst), dessen Ablage die Karte enthält.
  const fromOwner = offeneBesitzer.find(o => (gs.players[o]?.discardPile || []).includes(picked.cardName)) ?? -1;
  if (fromOwner < 0) return;

  await engine.addCardFromDiscardToHand(pi, picked.cardName, fromOwner, {
    source: CARD_NAME,
  });
  engine.sync();
}

module.exports = {
  trefferHooks: ['onHeroKO', 'onCreatureDeath'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  // BORIS-EINSCHRAENKUNG (Klausel 1, Als Praezisierung 5.8.): nimmt aus der Ablage BEIDER Spieler auf die eigene Hand.
  // Trifft Ablage BEIDER Spieler — deshalb NICHT sperren, sondern bei
  // wirksamem Boris beim Gegner nur dessen Seite ausblenden. Solange
  // es eigene legale Ziele gibt, bleibt der Effekt nutzbar.
  stealsFromEitherSide: true,

  activeIn: ['hero'],
  // Source-attributed on-kill effect — the tutor needs to fire even
  // when Xiong himself died in the same damage exchange (e.g. a
  // Firewall surprise's recoil killed him, but his attack still
  // dropped the target to 0). Without this flag the engine would
  // drop Xiong's listener at hero.hp <= 0 before isFromThisXiong
  // gets a chance to gate by source attribution.
  bypassDeadHeroFilter: true,

  hooks: {
    /**
     * Hero target killed by Xiong's Attack. Fires once per damaged
     * Hero target — nur bei einer wirklichen (nicht ersetzten) Niederlage. `isFromThisXiong` is the only attribution gate; the
     * listener fires regardless of Xiong's own current hp (see the
     * `bypassDeadHeroFilter` flag above).
     */
    onHeroKO: async (ctx) => {
      const s = ctx.heldQuelle ? { quelle: ctx.heldQuelle, typ: 'attack' } : heldKoDurchSchaden(ctx, { auchTot: true });
      if (!s || s.typ !== 'attack' || !isFromThisXiong(ctx, s.quelle)) return;
      await tryTutor(ctx);
    },

    /**
     * Creature target killed by Xiong's Attack. The creature damage
     * batch path does NOT fire afterDamage per creature, so we hook
     * onCreatureDeath separately. The engine carries the death's
     * damage `type` on the hook ctx (added alongside this card) so
     * we can filter to attacks only without inspecting the source's
     * cardType.
     */
    onCreatureDeath: async (ctx) => {
      if (!ctx.heldQuelle && ctx.type !== 'attack') return;   // `heldQuelle`: ohne Schaden besiegt („defeat it" einer Attack)
      if (!isFromThisXiong(ctx, ctx.heldQuelle || ctx.source)) return;
      await tryTutor(ctx);
    },
  },
};
