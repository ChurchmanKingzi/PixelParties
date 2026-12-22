// ═══════════════════════════════════════════
//  CARD EFFECT: "The Core's Awakening"
//  Spell (Reaction, Support Magic Lv1)
//
//  "Play this card immediately when you play an Artifact. Choose up to
//   1/2/3 copies of that Artifact from your deck and send them to your
//   discard pile before the Artifact's effect resolves."
//
//  ── Der Beschleuniger des Archetyps ──
//  Jede Future-Tech-Karte wird staerker, je mehr Kopien ihrer selbst in
//  der Ablage liegen — und diese Reaktion befuellt die Ablage GENAU mit
//  der Karte, die gerade gespielt wird, und zwar BEVOR deren Effekt
//  aufloest. Spielt man die zweite Barrage und laesst vorher zwei
//  weitere Kopien in die Ablage wandern, schlaegt sie dreifach zu.
//
//  ── „1/2/3" ist die Schulstufe des Wirkers ──
//  Hausnotation (Create Illusion, Army of the Cute, Betrayal): die drei
//  Zahlen stehen fuer Stufe 1, 2 und 3 der geforderten Schule — hier
//  Support Magic. Gedeckelt auf 1..3. Massgeblich ist der vom Spieler
//  gewaehlte Wirker (Al, Welle 9, Q20), nicht der erste taugliche Held.
//
//  ── Reaktion auf die EIGENE Karte ──
//  Anders als Rusty Touch (`lastLink.owner === pi` → false) verlangt
//  diese Karte das Gegenteil: das Artefakt muss MIR gehoeren. Sonst
//  gleicher Vertrag — `isReaction`, `canActivate: false`,
//  `reactionCondition` prueft die letzte Kette.
//
//  ── Bewegung wird animiert ──
//  Der Weg Deck → Ablage laeuft ueber den gemeinsamen Helfer und damit
//  ueber `actionMillCards` (Als Regel 21.8.); die Karten fliegen
//  einzeln.
// ═══════════════════════════════════════════

const { schickeVonDeckInAblage, waehleAnzahl, cpuAnzahlHoechstzahl } = require('./_future-tech-shared');

const CARD_NAME = "The Core's Awakening";
const SCHULE = 'Support Magic';

/** Wie viele Kopien darf der Wirker holen? Schulstufe, 1..3. */
function maximum(gs, pi, engine, heroIdx) {
  const ps = gs.players[pi];
  const zonen = ps?.abilityZones?.[heroIdx];
  if (!zonen) return 1;
  const stufe = engine.heroSchoolLevel(SCHULE, pi, heroIdx);   // W4a: harte Negierung -> Stufe 0
  return Math.max(1, Math.min(stufe, 3));
}

/** Der erste Held, der diese Reaktion wirken darf. */
function wirkenderHeld(gs, pi, engine) {
  const ps = gs.players[pi];
  if (!ps) return -1;
  const cd = engine._getCardDB()[CARD_NAME];
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const h = ps.heroes[hi];
    if (!h?.name || h.hp <= 0) continue;
    if (h.statuses?.frozen || h.statuses?.stunned) continue;   // W13 (Al, A2): `negated` sperrt die Reaktion nicht mehr
    if (engine.heroMeetsLevelReq(pi, hi, cd)) return hi;
  }
  return -1;
}

module.exports = {
  // v834: NUR Stapel-Bewegung (Deck zur Ablage ueber `schickeVonDeckInAblage`);
  // der Helfer ist fuer die Auto-Erkennung des Loaders unsichtbar.
  blockedByPileLock: true,
  // CPU: bei „up to 1/2/3“ die Höchstzahl (Q17).
  cpuResponse: (engine, promptType, promptData) => cpuAnzahlHoechstzahl(promptData),
  isReaction: true,
  // ★ Spielgestalter 22.12.2026: „when YOU play an Artifact" gilt auch für die eigenen Reaktions-Artefakte (Escape Device, Anti-Magnet, Invisibility Cloak) — die einzige Ausnahme von „auf die eigene
  // Reaction antwortet nur der Gegner". Hat Cute Camera (+3) die Kette geschlossen, öffnet sich kein Fenster, also auch keins für diese Karte.
  reagiertAufEigeneReaktion: true,
  canActivate: () => false,

  reactionCondition: (gs, pi, engine, chainCtx) => {
    if (!chainCtx?.chain || chainCtx.chain.length < 1) return false;
    const letzte = chainCtx.chain[chainCtx.chain.length - 1];
    // ★ EIGENES Artefakt (Gegenteil von Rusty Touch)
    if (letzte.owner !== pi) return false;
    if (letzte.cardType !== 'Artifact') return false;
    // Ohne Kopie im Deck waere die Reaktion folgenlos
    const ps = gs.players[pi];
    if (!ps || !(ps.mainDeck || []).includes(letzte.cardName)) return false;
    return wirkenderHeld(gs, pi, engine) >= 0 || !!engine.fremderHeldKannStufe(pi, CARD_NAME);   // W20c: auch ein uebernommener Held wirkt
  },

  resolve: async (engine, pi, selectedIds, validTargets, chain, myIndex) => {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps || !chain || myIndex === undefined) return;

    // Das Artefakt, auf das reagiert wurde, liegt direkt darunter.
    const ziel = chain[myIndex - 1];
    if (!ziel || ziel.cardType !== 'Artifact') return;
    const name = ziel.cardName;

    // ★ Al, Welle 9 (Q20): „Unbedingt mit dem Wirker skalieren" — die
    // Staffel 1/2/3 folgt dem Helden, den der Spieler als Wirker gewaehlt
    // hat (Kettenglied `casterHeroIdx`, bei geliehenem Wirker auf seiner
    // Brettseite `heroOwner`), nicht dem ersten tauglichen Helden.
    const mein = chain[myIndex];
    let heroIdx = mein?.casterHeroIdx ?? -1;
    const seite = mein?.heroOwner ?? pi;
    if (!(heroIdx >= 0 && gs.players[seite]?.heroes?.[heroIdx]?.name)) {
      heroIdx = wirkenderHeld(gs, pi, engine);   // Rueckfall: kein Wirker im Glied
      if (heroIdx < 0) return;
    }
    const grenze = maximum(gs, seite, engine, heroIdx);

    // „up to": der Spieler waehlt 1..Staffel, begrenzt durch die Kopien im Deck
    // (Al, Welle 9, Q17); nur eine moegliche Zahl: ohne Rueckfrage. CPU: Hoechstzahl.
    const vorhanden = (ps.mainDeck || []).filter(n => n === name).length;
    const hoechstens = Math.min(grenze, vorhanden);
    if (hoechstens <= 0) return;
    const wieViele = await waehleAnzahl(engine, pi, hoechstens, {
      title: CARD_NAME, showCard: name,
      description: `How many copies of ${name} go from your deck to the discard pile (up to ${hoechstens})?`,
    });
    if (wieViele <= 0) return;

    // ── Blitze aus der Kettenanzeige (Als Vorgabe 21.8.) ──
    // Von DIESER Karte in der Kette einmal auf das Artefakt-Glied
    // darunter und einmal auf das eigene Deck — dieselbe Blitzform wie
    // bei Future Tech Barrage (`bolt: true`). Die Anker sind keine
    // Brettzonen, deshalb ueber die Selektor-Ueberschreibung des
    // Beam-Kanals (v538).
    const meins = `[data-chain-idx="${myIndex}"]`;
    const artefakt = `[data-chain-idx="${myIndex - 1}"]`;
    const deck = pi === 0 ? '[data-my-deck]' : '[data-opp-deck]';
    for (const ziel of [artefakt, deck]) {
      engine._broadcastEvent('play_beam_animation', {
        sourceSelector: meins, targetSelector: ziel,
        color: '#9fdcff', glow: '#7cc4ff',
        thickness: 0.8, duration: 700,
        impactAnim: 'electric_strike', impactOpacity: 0.7,
        bolt: true,
      });
      await engine._delay(120);
    }
    await engine._delay(260);

    const bewegt = await schickeVonDeckInAblage(
      engine, pi, Array(wieViele).fill(name), CARD_NAME,
    );

    engine.log('ft_core_awakening', {
      player: ps.username, card: name, count: bewegt.length, max: grenze,
    });
    engine.sync();
  },
};
