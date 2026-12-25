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
//    • Both piles share a single gallery, labelled
//      by side; a card lying in both piles is
//      offered once per pile („either player's
//      discard pile" — die Wahl der Ablage gehört
//      dem Spieler, wie bei Embodiment of Aeterna).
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

  // Build the combined gallery from both piles.
  // W16f (H04-04): KEIN Ausschluss per NAME - die gerade aufloesende Attack liegt noch auf der Hand (nicht in der Ablage); eine
  // gleichnamige, schon abgelegte Kopie ist eine Ablagekarte wie jede andere und wird angeboten.
  const galleryCards = [];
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
    const counts = new Map();
    for (const name of (gs.players[owner]?.discardPile || [])) counts.set(name, (counts.get(name) || 0) + 1);
    for (const [name, count] of counts) {
      galleryCards.push({
        name, count, besitzer: owner,
        source: owner === pi ? 'discard' : 'discard_opp',   // eindeutig, auch wenn beide Ablagen dieselbe Karte enthalten
        label: owner === pi ? 'YOURS' : 'OPPONENT', labelSide: owner === pi ? 'me' : 'opp',
      });
    }
  }
  if (galleryCards.length === 0) {
    // Boris zeigt sich (2.12.2026), wenn ER den Effekt ganz verpuffen lässt (nur seine Ablage hätte Karten geboten).
    if (borisVerbirgt) await engine.borisGreiftEin(pi, { art: 'hand', quelle: CARD_NAME });
    return;
  }

  galleryCards.sort((a, b) => a.name.localeCompare(b.name) || (a.besitzer === pi ? -1 : 1));

  const picked = await engine.promptGeneric(pi, {
    type: 'cardGallery',
    searchToHand: true, searchPile: 'discard',   // v1121
    cards: galleryCards.map(({ besitzer, ...c }) => c),
    stapelFrei: true,   // Stapel des Gegners bzw. keine Bewegung: Knight of Kings [B] sperrt das nicht
    title: CARD_NAME,
    description: `Choose a card from either discard pile to add to your hand.`,
    cancellable: true,
  });
  if (!picked || picked.cancelled || !picked.cardName) return;

  // Gewählte Ablage; ohne (passende) Angabe die erste offene, die die Karte enthält (eigene zuerst).
  const liegt = (o) => (gs.players[o]?.discardPile || []).includes(picked.cardName);
  const gewaehlt = galleryCards.find(c => c.name === picked.cardName && c.source === picked.source)?.besitzer;
  const fromOwner = gewaehlt != null && liegt(gewaehlt) ? gewaehlt
    : ([pi, ...offeneBesitzer].find(o => offeneBesitzer.includes(o) && liegt(o)) ?? -1);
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
