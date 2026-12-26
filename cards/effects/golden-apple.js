// ═══════════════════════════════════════════
//  CARD EFFECT: „Golden Apple"
//  Artifact · Normal · 8 Gold · PP SOD
//
//  „Choose a Hero your opponent controls and take control of it for
//   the rest of the turn. That Hero is unaffected by your other cards
//   and effects while you control it."
//
//  ── DAS VERFAHREN GIBT ES SCHON (Als Hinweis 18.9.) ───────────────
//  „Charme" Lv3 macht dasselbe; seit v1196 steht der Ablauf in
//  `_charm-shared.js` und beide Karten lesen ihn von dort. Dazu
//  gehoeren die drei Riegel, die man beim Nachbauen uebersieht:
//  Erst-Zug-Schutz, `beforeHeroEffect` (Resistance) und die
//  Effekt-Immunitaet.
//
//  ── DER UNTERSCHIED ZU CHARME Lv3 ─────────────────────────────────
//  ① Charme schuetzt gegen ALLE Karten und Effekte, Golden Apple nur
//     gegen „YOUR other cards and effects" — also die des
//     KONTROLLEURS. Was der urspruengliche Besitzer auf seinen eigenen
//     (gerade entliehenen) Helden wirkt, kommt durch. Umgesetzt ueber
//     die Marke `onlyFromController` am `charmed`-Status; beide Tore
//     (Schaden, negativer Status) fragen `engine._charmBlocksFrom`.
//     ★ Ruling 1.12.2026: der Schutz gilt gegen ALLE anderen Karten und
//     Effekte des Kontrolleurs — auch gegen Opfern/Besiegen (Teocuilatl,
//     Pharaoh, Pythia …), Heilung, positive Status/Buffs und andere
//     Nicht-Schaden-Effekte (`engine.eigeneWirkungPralltAb`).
//  ② Charme sperrt auch die SUPPORT ZONES des Helden („It and its
//     Support Zones are unaffected\"). Golden Apples Text nennt nur den
//     Helden — also keine Zonensperre.
//
//  ── „YOUR OTHER cards\" ────────────────────────────────────────────
//  „other\" heisst: Golden Apple selbst prallt nicht an ihrem eigenen
//  Ziel ab. Das ist hier ohne Folgen — die Karte wirkt nur diesen
//  einen Effekt und ist danach aufgeloest —, aber der Schutz wird
//  ohnehin erst NACH der Uebernahme gesetzt, also in der richtigen
//  Reihenfolge.
//
//  Die Rueckgabe der Kontrolle am Zugende ist generisch (die Engine
//  raeumt `charmedBy` im Zugwechsel) — die Karte tut dafuer nichts.
// ═══════════════════════════════════════════

const { temporaereKontrolle, uebernehmbareHelden } = require('./_charm-shared');
const { opponentOfGs } = require('./_opp');

const CARD_NAME = 'Golden Apple';
const { bullen, bullVon, ort } = require('./_held-kreatur-shared');   // White Sacrificial Bull (Entscheidung 152)

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: trifft nur die Gegnerseite. Der Erste-Runden-Schutz des Gegners sperrt die Karte NICHT mehr (aktivierbar, die Wirkung verpufft) — die Markierung dient nur noch der CPU (`engine.nutzlosErsteRunde`: sie aktiviert sie nicht gegen den Geschuetzten).
  blockedByFirstTurnProtection: true,
  isTargetingArtifact: true,
  takesControlOfTargets: true,   // Boris: Kontrollübernahme gesperrt, solange der Gegner einen wirksamen Boris hat

  canActivate(gs, pi, engine) {
    const oi = opponentOfGs(gs, pi);
    // (Erste-Runden-Schutz: Spielgestalter-Entscheidung 16.11.2026 — Helden waehlbar, die Wahl verpufft.)
    return uebernehmbareHelden(gs, oi).length > 0 || bullen(engine, oi).length > 0;
  },

  getValidTargets(gs, pi, engine) {
    const oi = opponentOfGs(gs, pi);
    return [...uebernehmbareHelden(gs, oi).map(h => ({
      id: `hero-${h.owner}-${h.heroIdx}`,
      type: 'hero', owner: h.owner, heroIdx: h.heroIdx, cardName: h.heroName,
    })), ...bullen(engine, oi)];
  },

  targetingConfig: {
    description: 'Choose a Hero your opponent controls and take control of it for the rest of the turn.',
    confirmLabel: '🍎 Take Control!',
    confirmClass: 'btn-success',
    cancellable: true,
    greenSelect: true,
    exclusiveTypes: true,
    maxPerType: { hero: 1 }, maxTotal: 1,
  },

  validateSelection: (selectedIds) => Array.isArray(selectedIds) && selectedIds.length === 1,

  // Die Bilder macht die Karte selbst (siehe unten) — kein generischer
  // Treffer-Effekt darueber.
  animationType: 'none',

  async resolve(engine, pi, selectedIds, validTargets) {
    if (!selectedIds || selectedIds.length === 0) return { aborted: true };
    const ziel = validTargets.find(t => t.id === selectedIds[0]);
    if (!ziel) return { aborted: true };

    const gs = engine.gs;
    const bull = bullVon(engine, ziel);
    if (bull) {
      engine._broadcastEvent('play_zone_animation', { type: 'golden_apple_burst', ...ort(engine, bull), duration: 1500 });
      await engine._delay(825);
      await engine.actionStealCreatureGefragt(pi, bull, { sourceName: CARD_NAME, omniImmune: true });   // „unaffected by your other cards and effects while you control it"
      engine.log('golden_apple', { player: gs.players[pi]?.username, target: bull.name, targetOwner: gs.players[opponentOfGs(gs, pi)]?.username });
      engine.sync();
      return true;
    }
    const oi = ziel.owner;
    const hero = gs.players[oi]?.heroes?.[ziel.heroIdx];
    if (!hero?.name) return { aborted: true };

    // ★ Viele goldene Partikel auf dem Ziel (Als Vorgabe 18.9.). Laeuft
    // VOR der Uebernahme, damit man sieht, WEN es erwischt, solange die
    // Karte noch auf der alten Seite steht.
    const GOLD_MS = 1500;
    engine._broadcastEvent('play_zone_animation', {
      type: 'golden_apple_burst', owner: oi, heroIdx: ziel.heroIdx, zoneSlot: -1,
      duration: GOLD_MS,
    });
    await engine._delay(Math.round(GOLD_MS * 0.55));

    const erg = await temporaereKontrolle(engine, {
      controllerPi: pi,
      ownerPi: oi,
      heroIdx: ziel.heroIdx,
      sourceName: CARD_NAME,
      // „unaffected by YOUR other cards and effects\"
      marker: 'onlyFromController',
      // Der Text nennt die Support Zones NICHT (anders als Charme Lv3).
      supportZonesLocked: false,
    });

    if (!erg.ok) {
      engine.log('golden_apple_fizzle', {
        player: gs.players[pi]?.username, target: hero.name, reason: erg.grund,
      });
      engine.sync();
      return true;   // Gold ist bezahlt, der Versuch lief — wie bei Charme Lv3
    }

    engine.log('golden_apple', {
      player: gs.players[pi]?.username, target: hero.name,
      targetOwner: gs.players[oi]?.username,
    });
    engine.sync();
    return true;
  },

  // Die CPU nimmt den Helden mit dem hoechsten Angriffswert — sie
  // bekommt ihn fuer eine Runde und kann mit ihm angreifen.
  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget') return undefined;
    const ziele = payload?.validTargets || [];
    if (ziele.length === 0) return undefined;
    const pi = payload.playerIdx;
    let bestes = ziele[0], bestATK = -1;
    for (const t of ziele) {
      const h = t.type === 'hero' ? engine.gs.players[t.owner]?.heroes?.[t.heroIdx] : null;
      const atk = h?.atk || 0;
      if (atk > bestATK) { bestATK = atk; bestes = t; }
    }
    return [bestes.id];
  },
};
