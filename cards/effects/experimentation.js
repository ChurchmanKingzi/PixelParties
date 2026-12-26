'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Experimentation"
//  Spell (Normal, Magic Arts Lv0) — PP DRF
//
//  „Reveal the top card of your deck. If it is an Artifact, play it immediately without paying its Cost, if possible. Otherwise put it on top or bottom of your deck (your choice).
//   If the user has at least Magic Arts 1, this counts as an additional Action. You can only play 1 "Experimentation" per turn."
//
//  Bauart: Sky Archeologist ohne „may" (gemeinsame Bausteine `_deck-top-shared.js` und `_free-artifact-shared.js`).
//  • Die oberste Deckkarte fliegt in die Bildmitte, dreht sich um und BLEIBT dort liegen, bis der Wurf entschieden ist (beide Spieler sehen sie).
//  • Ist sie ein Artifact und spielbar (`spielweg`), wird es SOFORT und OHNE Rückfrage gespielt („play it immediately … if possible", kein „may"): Equipment wird an einen gewählten
//    Helden gelegt (Platzwahl nur bei mehreren Plätzen), alles andere läuft über Zielwahl, Kettenfenster und `resolve` im Gratis-Scope (`engine.kostenlosSpielen`) und landet danach in
//    der Ablage; eine Artifact Creature wird unter einen gewählten Hero gelegt (Entscheidung 179, Spielgestalter 26.12.2026). Die Karte kommt NICHT auf die Hand.
//  • JEDE Karte, die nicht gespielt wurde — kein Artifact, nicht spielbar (kein Platz, Artifact-Sperre, Reaction/Surprise …), vom Spieler in der Zielwahl/Platzwahl
//    abgebrochen — legt der Spieler OBEN ODER UNTEN auf das Deck („Otherwise …"). Aufdecken ist keine Suche (keine Such-Sperre). Ohne Karte im Deck ist die Karte nicht spielbar.
//  • „Counts as an additional Action" bei Magic Arts ≥ 1 des Nutzers: `inherentAction` als Funktion je Held (Capture-Vertrag, wie Create Secret Room / Arms Trade, inkl. Performance-
//    Wildcards über `effectiveSchoolLevelForCaster`). Stufe 0: jeder Held darf sie wirken; ohne Magic Arts 1 kostet sie die Aktion.
//  • „You can only play 1 per turn": HOPT `experimentation` ab dem Spielen, auch bei Fizzle/Negation (`onFizzledPlay`); `spellPlayCondition` graut die Karte danach aus.
//  • Bild: das Aufdeck-Flugbild der gemeinsamen Bausteine (`mill_center_reveal`, mit Klang). Log `experimentation`.
// ═══════════════════════════════════════════

const { hasCardType, heldSeite } = require('./_hooks');
const { oberste, haltenImZentrum, umdrehenImZentrum, gibFrei, obenOderUnten, cpuBehaeltOben } = require('./_deck-top-shared');
const { spielweg, spieleKostenlos, fizzleOhnePlatz } = require('./_free-artifact-shared');

const CARD_NAME = 'Experimentation';
const HOPT_KEY = 'experimentation';
const SCHULE = 'Magic Arts';
const EVENT = 'play_experimentation';
const WERK_MS = 1900;   // spiegelt PP_FX118.WERK_MS (app-fx-118.jsx)
const GLOW_MS = 700;    // spiegelt PP_FX118.GLOW_MS

module.exports = {
  requiresTarget: false,

  /** „You can only play 1 per turn" + es muss eine Karte im Deck liegen (Aufdecken ist keine Suche). */
  spellPlayCondition(gs, pi, engine) {
    if (gs.hoptUsed?.[`${HOPT_KEY}:${pi}`] === gs.turn) return false;
    return (gs.players[pi]?.mainDeck || []).length > 0;
  },

  /** „If the user has at least Magic Arts 1, this counts as an additional Action." — je Held (Ökonomie, kein Spielbarkeits-Gate). */
  inherentAction(gs, pi, heroIdx, engine) {
    if (!engine || typeof heroIdx !== 'number' || heroIdx < 0) return false;
    return engine.effectiveSchoolLevelForCaster(SCHULE, pi, heroIdx, heldSeite(gs, pi, heroIdx)) >= 1;
  },

  // Gespielt = Limit verbraucht, auch wenn die Karte fizzelt oder negiert wird (Engine: `_noteFizzledPlay`).
  onFizzledPlay: ({ engine, pi }) => { engine.claimHOPT(HOPT_KEY, pi); },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      const top = oberste(engine, pi);
      if (!ps || !top || gs.hoptUsed?.[`${HOPT_KEY}:${pi}`] === gs.turn) { gs._spellCancelled = true; return; }
      engine.claimHOPT(HOPT_KEY, pi);   // ab hier ist die Karte gespielt

      // Die Karte fliegt VERDECKT in die Bildmitte, Werkzeuge bearbeiten sie (Hämmer, Schraubenzieher, Schlüssel), dann dreht sie sich um und bleibt dort liegen, bis entschieden ist.
      const key = await haltenImZentrum(engine, pi, top, { source: CARD_NAME, verdeckt: true });
      engine._broadcastEvent(EVENT, { owner: pi, kind: 'werk' });
      await engine._delay(WERK_MS);
      await umdrehenImZentrum(engine, pi, key, top);
      const istArtifact = hasCardType(engine._getCardDB()[top], 'Artifact');
      // Ein Artifact leuchtet WEISS auf und aktiviert sich (auch wenn es sich danach als unspielbar erweist: dann „otherwise").
      if (istArtifact) { engine._broadcastEvent(EVENT, { owner: pi, kind: 'glow' }); await engine._delay(GLOW_MS); }
      let gespielt = false;
      let lage = null;
      try {
        // „If it is an Artifact, play it immediately without paying its Cost, if possible." — kein „may": keine Rückfrage.
        if (istArtifact && spielweg(engine, pi, top)) gespielt = await spieleKostenlos(engine, pi, top, { source: CARD_NAME, key });
        else if (istArtifact) await fizzleOhnePlatz(engine, pi, top, CARD_NAME);
        // „Otherwise, put it on top or bottom of your deck (your choice)." — jede Karte, die nicht gespielt wurde (kein Artifact, unspielbar, abgebrochen).
        if (!gespielt) lage = await obenOderUnten(engine, pi, top, { source: CARD_NAME });
      } finally {
        // Nicht gespielt: die Karte fliegt aus der Mitte zurück ins Deck (auch wenn oben etwas schiefging).
        if (!gespielt) await gibFrei(engine, pi, key, top, { dest: 'deck' });
      }
      engine.log('experimentation', { player: ps.username, card: top, played: gespielt || null, placed: lage });
      engine.sync();
    },
  },

  /** CPU: Equipment-Platz = der erste; eine gute Karte oben lassen, eine schwache nach unten. */
  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic' || !payload || payload.title !== CARD_NAME) return undefined;
    if (payload.type === 'zonePick') {
      const z = (payload.zones || [])[0];
      return z ? { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx } : undefined;
    }
    if (payload.type === 'confirm' && payload._topOrBottom) {
      return cpuBehaeltOben(engine, engine._cpuPlayerIdx, payload.showCard) ? { confirmed: true } : null;
    }
    return undefined;
  },
};
