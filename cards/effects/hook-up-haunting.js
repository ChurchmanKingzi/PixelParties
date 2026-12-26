'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Hook-Up Haunting"
//  Creature (Summoning Magic Lv1, Normal) — 1 HP
//
//  „When you summon this Creature, both players must choose one Hero they control simultaneously. For the rest of the game, whenever one of the two Heroes is
//   defeated, the other one is immediately defeated as well. This effect of "Hook-Up Haunting" can only resolve once per game."
//
//  Umsetzung
//  ─────────
//  • On-Summon (`onPlay`; auch beim Platzieren, „place" ist eine Form von „summon"). BEIDE Spieler wählen einen LEBENDEN Helden, den sie kontrollieren (auch einen
//    geliehenen; auch White Sacrificial Bull, Entscheidung 234, Spielgestalter 26.12.2026). Keine Abbrechbarkeit (die Karte ist beschworen). Hat ein Spieler nur einen Kandidaten, entfällt seine Frage.
//  • „Simultaneously" = GEHEIME Wahl: beide Zielwahlen laufen mit `geheimeWahl` (der Server gibt die Markierung nicht weiter, kein Spieler sieht die Wahl des anderen),
//    erst danach wird aufgedeckt. Der Beschwörer wählt zuerst, die Reihenfolge ist wegen der Verdecktheit nicht beobachtbar. Es gibt (noch) keine echte parallele
//    Doppel-Abfrage in der Engine (`gs.effectPrompt` ist einzeln).
//  • „Once per game" gilt für BEIDE Spieler gemeinsam (`gs.soulmates` ist gesetzt → die Karte tut nie wieder etwas, auch nicht für den Gegner). Eine Beschwörung, die
//    nicht auflösen kann (schon verbraucht, ein Spieler ohne lebenden Helden, Erstrunden-Schonung eines Spielers), FIZZELT und verbraucht nichts. Eine negierte Beschwörung löst ohnehin nichts aus.
//  • Danach ist die Creature Vanille: Zustand, Tod, Bounce, Negation, Frost — der Zustand `gs.soulmates` hängt nicht an ihr (`_soulmates-shared.js`).
//  • Anzeige: beide Helden bekommen das Abzeichen „Soulmates" (Herz) mit dem Hover-Text „Cannot live without <Partner>" (`hero._soulmate`, StatusBadges in
//    app-shared.jsx) und werden mit rosa Herzen hervorgehoben (die vorhandene Animation `pink_hearts` von Little Lyta: Dither-Blitz, aufsteigende Herzen, Klang inklusive).
//  • Todesfolge: Engine, `_runHeroDefeatSequence` → `_soulmates-shared.folge`.
//
//  CPU: wählt unter ihren Kandidaten den WERTLOSESTEN Helden nach der Heldenbewertung der CPU (`_cpu.cpuHeroWert`, dieselbe wie für den wertvollsten Helden); die Bindung bedroht ja beide.
// ═══════════════════════════════════════════

const { CARD_NAME, eingesetzt, kandidaten, verknuepfe } = require('./_soulmates-shared');

const { ort } = require('./_held-kreatur-shared');

const LINK_MS = 1500;   // Länge von `pink_hearts` (Little Lytas Herzen, app-board.jsx) — der Effekt wartet, bis sie verflogen sind

/** Heldenwahl eines Spielers (geheim); ein einziger Kandidat wird ohne Frage genommen. */
async function waehle(engine, chooser, liste, beschreibung) {
  if (liste.length === 1) return liste[0];
  const ziele = liste.map(k => k.inst ? engine.kreaturZiel(k.inst) : ({ id: `hero-${k.side}-${k.heroIdx}`, type: 'hero', owner: k.side, heroIdx: k.heroIdx, cardName: k.hero.name }));
  const picked = await engine.promptEffectTarget(chooser, ziele, {
    maxTotal: 1,
    title: CARD_NAME,
    description: beschreibung,
    confirmLabel: '💕 Soulmates!',
    confirmClass: 'btn-danger',
    cancellable: false,          // pflichtwahl: die Karte ist beschworen; ein Abbruch nach der Wahl des anderen wäre ein Blick auf sie
    exclusiveTypes: true,
    maxPerType: { hero: 1 },
    geheimeWahl: true,           // „simultaneously": der andere Spieler sieht nichts (keine Zielmarken)
    _soulmates: true,
  });
  const id = Array.isArray(picked) ? picked[0] : null;
  return liste[Math.max(0, ziele.findIndex(z => z.id === id))];
}

module.exports = {
  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      const ps = gs.players[pi], ops = gs.players[oi];
      if (!ps || !ops || oi == null || oi === pi) return engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });

      // Einmal pro Spiel, für beide gemeinsam; und beide brauchen einen lebenden Helden.
      const meine = kandidaten(engine, pi), seine = kandidaten(engine, oi);
      // Erstrunden-Schonung (Turn-1-Immunität): ist einer der beiden Spieler noch geschützt, fizzelt die Beschwörung (Spielgestalter 6.12.2026) und verbraucht nichts.
      const geschuetzt = gs.firstTurnProtectedPlayer === pi || gs.firstTurnProtectedPlayer === oi;
      if (eingesetzt(gs) || geschuetzt || meine.length === 0 || seine.length === 0) {
        engine.log('hook_up_haunting_fizzle', { player: ps.username, reason: eingesetzt(gs) ? 'already_resolved' : geschuetzt ? 'first_turn_protection' : 'no_hero' });
        return engine.summonEffektFizzelt(ctx.card, ctx.cardName, { playerIdx: pi, grund: 'no_target' });
      }

      // Die Karte JETZT dem Gegner zeigen — er wird gleich gefragt.
      if (gs._pendingCardReveal) engine._firePendingCardReveal();

      const wahlA = await waehle(engine, pi, meine,
        `Choose a Hero you control. It will be the Soulmate of the Hero ${ops.username} chooses at the same time — neither of you sees the other's choice.`);
      const wahlB = await waehle(engine, oi, seine,
        `${ps.username} summoned Hook-Up Haunting. Choose a Hero you control. It will be the Soulmate of the Hero ${ps.username} chooses at the same time — neither of you sees the other's choice.`);
      // Zwischen Wahl und Aufdecken kann sich etwas geändert haben (Reaktion): beide müssen noch leben.
      const weg = (w) => w.inst ? w.inst.zone !== 'support' || engine.kreaturImAbgang(w.inst) : (w.hero.hp || 0) <= 0;
      if (weg(wahlA) || weg(wahlB) || eingesetzt(gs)
          || gs.firstTurnProtectedPlayer === pi || gs.firstTurnProtectedPlayer === oi) {
        engine.log('hook_up_haunting_fizzle', { player: ps.username, reason: 'hero_gone' });
        return engine.summonEffektFizzelt(ctx.card, ctx.cardName, { playerIdx: pi, grund: 'no_target' });
      }

      verknuepfe(engine, wahlA, wahlB, pi);
      engine.log('soulmates_linked', {
        player: ps.username, hero: (wahlA.hero || wahlA.inst).name, opponent: ops.username, opponentHero: (wahlB.hero || wahlB.inst).name,
      });
      if (!engine._fastMode && !engine._inMctsSim) {
        for (const w of [wahlA, wahlB]) engine._broadcastEvent('play_zone_animation', { type: 'pink_hearts', ...(w.inst ? ort(engine, w.inst) : { owner: w.side, heroIdx: w.heroIdx, zoneSlot: -1 }) });
      }
      engine.sync();
      if (!engine._fastMode && !engine._inMctsSim) await engine._delay(LINK_MS);
      for (const w of [wahlA, wahlB]) if (w.hero) await engine._meldeGegnerWirkung(w.hero, pi, CARD_NAME);   // verbunden = „affected" (Entscheidung 227)
    },
  },

  /**
   * CPU: bei der geheimen Heldenwahl den WERTLOSESTEN eigenen Helden bestimmen — nach derselben Heldenbewertung, mit der die CPU sonst ihren wertvollsten Helden bzw. den
   * wertvollsten Gegner-Helden bestimmt (`_cpu.cpuHeroWert`). Fällt die Bewertung aus, gilt HP + Angriff.
   */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'effectTarget') return undefined;
    const cfg = promptData?.config;
    if (!cfg || cfg.title !== CARD_NAME || !cfg._soulmates) return undefined;
    const valid = (promptData.validTargets || []).filter(t => !t.ineligible);
    if (!valid.length) return [];
    let heroWert = null;
    try { heroWert = require('./_cpu').cpuHeroWert; } catch { /* Rückfall unten */ }
    const wert = (t) => {
      if (t.type !== 'hero') return (t.cardInstance ? engine.creatureCurrentHp(t.cardInstance) : 0) / 100;   // White Sacrificial Bull
      const v = heroWert ? heroWert(engine, t.owner, t.heroIdx) : null;
      if (v != null) return v;
      const h = engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
      return ((h?.hp || 0) + (h?.atk || 0)) / 100;
    };
    let best = valid[0], bestV = wert(best);
    for (const t of valid.slice(1)) { const v = wert(t); if (v < bestV) { bestV = v; best = t; } }
    return [best.id];
  },
};
