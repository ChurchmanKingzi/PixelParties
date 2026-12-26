'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Clash of Champions"
//  Attack (Fighting Lv3, Normal)
//
//  „You can only play this card while both players control at least 1 Hero that is equipped with an Artifact. Both players choose one of their Heroes that is equipped with an
//   Artifact. If either of their Attack stats is below 80, it becomes 80. Then, the Heroes attack each other, dealing damage equal to their Attack stat, up to 3 times or until one or both of them
//   are defeated. Each instance of the two Heroes attacking each other is treated as them performing an Attack against the other, and these Attacks cannot be negated, redirected,
//   or have their damage reduced or negated. If this results in a draw, you win the game."
//
//  ── VORGABE 14.12.2026 ──────────────────────────────────────────────────
//  Neuer Effekt (vorher: nur mit genau 1 Held je Seite, kein Skript) und Stufe 2. Der Zweikampf läuft über das kartenneutrale Gerüst `_hero-duel-shared.js` (wie Duel), mit drei
//  Optionen: `wahrerSchaden` (jeder Schlag = unreduzier-/unnegierbarer Schaden), `maxRunden: 3` und
//  `alsHeldenAngriff` (Quellstufe = Fighting-Level des schlagenden Helden, W30a).
//
//  ── SPIELBARKEIT ────────────────────────────────────────────────────────
//  Beide Spieler kontrollieren mindestens einen lebenden Helden, der mit einem ARTIFACT ausgerüstet ist (Equipment-Artifact in einer Support Zone des Helden; ein angelegter HELD
//  oder ein Anhängsel zählt nicht — „equipped with an Artifact"). Sonst bleibt die Karte ausgegraut. Erstrunden-Schutz des Gegners: wie bei Duel (Entscheidung 16.11.2026) spielbar,
//  die Wirkung verpufft.
//
//  ── WAHL ────────────────────────────────────────────────────────────────
//  Beide wählen einen Helden, den sie kontrollieren UND der ein Artifact trägt (auch einen geliehenen: Charme, Love Shot, dauerhaft übernommene). Annahme: wie bei Duel wählt der
//  GEGNER zuerst, der Spieler danach in Kenntnis seiner Wahl (der Text nennt keine Reihenfolge). Hat ein Spieler nur einen Kandidaten, entfällt die Frage. Keine Abbrechbarkeit.
//
//  ── „BECOMES 80" ────────────────────────────────────────────────────────
//  Liegt der ATK-Wert eines Duellanten unter 80, wird er DAUERHAFT auf 80 gesetzt (der Text nennt keine Dauer) — über das Engine-Tor `actionPermAtk` (ATK-Trichter mit
//  Aura-Abgleich und Anzeige; Kontroll-Schutz wie Golden Apple greift: ein geschützter übernommener Held bleibt unter 80). Ein Held, dessen ATK gesperrt ist (Fluch, Doomed Pirate: „cannot be increased in any way"), bleibt bei 0 und schlägt mit 0.
//
//  ── DER ZWEIKAMPF ───────────────────────────────────────────────────────
//  Je Runde schlagen BEIDE Helden gleichzeitig mit ihrem AKTUELLEN Angriffswert (aller Schaden wird verteilt, erst danach fallen die Tode), höchstens 3 Runden; fällt vorher einer oder beide, endet das Duell sofort.
//  • „cannot be negated, redirected": die ganze Auflösung läuft in `engine.ohneVereitler` — nichts, das negiert, umleitet oder senkt (Mean Cute Cat, Prophecy of Tempeste, Johanna,
//    Bamboo Shield …), darf eingreifen; andere Reaktionen (Punch in the Box auf den genommenen Schaden) sind erlaubt (nur negieren, umleiten, verringern ist verboten). Zielwahl gibt es nicht.
//  • „damage cannot be reduced or negated": `actionDealTrueDamage` (Typ 'attack'): Schilde, Senkungen, Anti Magic, Carris & Co. wirken nicht; Erhöhungen einer Attack (Pfeile, Elixir)
//    und Quellenboni (Doq & Co. über das Angriffsfenster) bleiben. Absolute Sperren (Erstrunden-Schutz, Immunität gegen Schaden überhaupt) lässt die Karte stehen; die Obergrenze von 3 Runden verhindert Endlosschleifen. Überleben beide die 3 Runden, gibt es keinen Sieger und kein Unentschieden.
//  • Marke `attackDamageCannotBeReduced` (R5): Hydra Blood Arrow wird dagegen nicht angeboten.
//
//  ── „DRAW" ──────────────────────────────────────────────────────────────
//  Unentschieden = BEIDE Duellanten sind danach besiegt (selber Schlag; überleben beide alle Runden, geht das Spiel normal weiter, Spielgestalter 25.12.2026, Nr. 105): der Spieler gewinnt das Spiel (`onGameOver`, Grund `duel_draw`; im Schnelllauf/MCTS `gs.result`).
//  Solange das Duell läuft, ist die Spielende-Auswertung aufgeschoben (`_deferGameOverCheck`); danach wertet die Karte selbst aus; fällt zugleich jede Seite aus, gewinnt auch dort
//  der Spieler (`_drawLoserIdx`).
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  Wie Duel: die Helden rammen einander (`play_hero_clash`), `duel_clash` malt den Pixelart-Aufprall (Klänge dort). Logs `duel_choose`, `duel_round`, `duel_result`.
//
//  ── CPU ─────────────────────────────────────────────────────────────────
//  Kleine Rechnung über die drei Runden (ATK mindestens 80): als Gegner den Helden, bei dem der Spieler das Beste nicht herausholt; als Spieler den Helden mit dem besten Ausgang
//  (Unentschieden = Spielgewinn steht ganz oben).
// ═══════════════════════════════════════════

const { duell } = require('./_hero-duel-shared');
const { zweitwurfSchlaege } = require('./_second-target-shared');   // Wächter `check-zweitwurf-schlaege` („up to 3 times"); die Karte hat `fixedTargetCount`, einen Zweitwurf gibt es nie

const CARD_NAME = 'Clash of Champions';
const ATK_BODEN = 80;
const MAX_RUNDEN = 3;       // „up to 3 times or until one or both of them are defeated" (die Obergrenze verhindert Endlosschleifen durch Schadensverhinderung o. Ä.)
const FEIER_MS = 2500;

/** Trägt der Held (Brettseite `seite`) ein ARTIFACT als Ausrüstung? Ein als Artifact angelegter Hero (Shapeshifter, Initiation Ritual, Fern) zählt, Anhängsel nicht. */
function traegtArtifact(engine, seite, heroIdx) {
  for (const inst of engine.cardInstances || []) {
    if (inst.zone !== 'support' || inst.heroIdx !== heroIdx || inst.faceDown) continue;
    if (engine.physicalSide(inst) !== seite) continue;
    if (engine.countsAsAbilityInZone(inst.name, inst)) continue;   // Cloak of Edge: auf dem Brett nur Ability, kein Artifact
    if (engine.istEquipArtifact(inst)) return true;
  }
  return false;
}

/** Lebende Helden, die `pi` kontrolliert und die ein Artifact tragen. */
function kandidaten(engine, pi) {
  return engine.heroesControlledBy(pi)
    .filter(({ hero, physOwner, heroIdx }) => hero?.name && (hero.hp || 0) > 0 && traegtArtifact(engine, physOwner, heroIdx))
    .map(({ physOwner, heroIdx, hero }) => ({ side: physOwner, heroIdx, hero }));
}

/** Kann der Zweikampf stattfinden? (Spielbarkeit UND zweite Prüfung beim Auflösen) */
function moeglich(engine, pi, oi, opts = {}) {
  const gs = engine.gs;
  if (oi == null || oi === pi) return false;
  if (!opts.ohneErstrunde && gs.firstTurnProtectedPlayer === oi) return false;
  return kandidaten(engine, pi).length > 0 && kandidaten(engine, oi).length > 0;
}

/** Ausgang aus Sicht des SPIELERS (für die CPU): hoch = gut für ihn; Unentschieden = Spielgewinn. ATK mindestens 80. */
function bewerte(spielerHeld, gegnerHeld) {
  let hp1 = spielerHeld.hp, hp2 = gegnerHeld.hp;
  const a1 = Math.max(ATK_BODEN, spielerHeld.atk || 0), a2 = Math.max(ATK_BODEN, gegnerHeld.atk || 0);
  for (let r = 0; r < MAX_RUNDEN; r++) {
    hp1 -= a2; hp2 -= a1;
    if (hp1 <= 0 || hp2 <= 0) break;
  }
  if (hp1 <= 0 && hp2 <= 0) return 100;                                   // Unentschieden → der Spieler gewinnt das Spiel
  if (hp2 <= 0) return 60 + 10 * (hp1 / Math.max(1, spielerHeld.maxHp || spielerHeld.hp));
  if (hp1 <= 0) return -50;
  return 10 + (a1 - a2) / 20;                                              // beide überleben die drei Runden: kein Ergebnis, der Stärkere ist im Vorteil
}

/** Heldenwahl eines Spielers über den Zielwahl-Dialog; ein einziger Kandidat wird ohne Frage genommen. */
async function waehle(engine, chooser, liste, beschreibung, markierung) {
  if (liste.length === 1) return liste[0];
  const ziele = liste.map(k => ({ id: `hero-${k.side}-${k.heroIdx}`, type: 'hero', owner: k.side, heroIdx: k.heroIdx, cardName: k.hero.name }));
  const picked = await engine.promptEffectTarget(chooser, ziele, {
    maxTotal: 1,
    title: CARD_NAME,
    description: beschreibung,
    confirmLabel: '⚔️ Clash!',
    confirmClass: 'btn-danger',
    // Pflichtwahl: der Text zwingt BEIDE Spieler zur Wahl; ein Abbruch nach der Wahl des Gegners wäre ein kostenloser Blick darauf
    cancellable: false,   // pflichtwahl: der Text zwingt beide Spieler zur Wahl
    exclusiveTypes: true,
    maxPerType: { hero: 1 },
    greenSelect: true,
    ...markierung,
  });
  const id = Array.isArray(picked) ? picked[0] : null;
  return liste.find(k => `hero-${k.side}-${k.heroIdx}` === id) || liste[0];
}

/** „If either of their Attack stats is below 80, it becomes 80": dauerhaft, über den ATK-Trichter; ein gesperrter Wert bleibt. */
function atkAufBoden(engine, k, pi) {
  const h = k.hero;
  if (!h?.name || (h.hp || 0) <= 0 || engine._isHeroAtkSuppressed(h)) return false;
  const delta = ATK_BODEN - (h.atk || 0);
  if (delta <= 0) return false;
  return engine.actionPermAtk(h, k.side, k.heroIdx, delta, CARD_NAME, { sourceOwner: pi });
}

module.exports = {
  // Erstrunden-Schutz des Gegners: spielbar, die Wirkung verpufft (Entscheidung 16.11.2026, wie Duel); die Markierung dient der CPU (`engine.nutzlosErsteRunde`).
  blockedByFirstTurnProtection: true,
  // Blinded: jeder wählt einen EIGENEN Helden → unter Blinded immer spielbar (Vertrag `blindedEigeneZiele`), Zielwahl-Karte (`requiresTarget`).
  requiresTarget: true,
  blindedEigeneZiele: true,
  // Die Zahl der Beteiligten legt der Kartentext fest (ein Zweikampf zweier Duellanten): Zusatzziel-Helden bieten keinen Zweitschlag an.
  fixedTargetCount: true,
  klonBrauchtAlleZiele: true,   // Clone: dieselben zwei Duellanten oder keine Kopie
  // R5: der Schaden ist unreduzierbar — Hydra Blood Arrow wird nicht angeboten (`engine._attackSchadenUnreduzierbar`).
  attackDamageCannotBeReduced: true,

  // Ohne zwei Duellanten mit Artifact (und mit Spielende) ausgegraut.
  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true;
    return moeglich(engine, pi, engine.opponentOf(pi), { ohneErstrunde: true });
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      const ps = gs.players[pi], ops = gs.players[oi];
      if (!ps || !ops) return;
      if (!moeglich(engine, pi, oi, { ohneErstrunde: true })) { gs._spellCancelled = true; return; }
      if (gs.firstTurnProtectedPlayer === oi) { engine.log('duel_fizzle', { player: ps.username, reason: 'first-turn protection' }); engine.sync(); return; }

      // Die gespielte Karte JETZT dem Gegner zeigen — er wird gleich zuerst gefragt.
      if (gs._pendingCardReveal) engine._firePendingCardReveal();

      // ── Wahl: der Gegner zuerst, dann der Spieler ──
      const wahlB = await waehle(engine, oi, kandidaten(engine, oi),
        `${ps.username} plays ${CARD_NAME}. Choose one of your Heroes that is equipped with an Artifact — it fights the Hero ${ps.username} chooses next.`,
        { _duelPhase: 'opponent', _duelCaster: pi });
      engine.log('duel_choose', { player: ops.username, hero: wahlB.hero.name, role: 'opponent' });
      // Die Wahl des Gegners steht fest: seine Heldenkarte pulsiert rot, solange der Spieler wählt (nur Rahmen, kein Schriftzug).
      engine.setzeZielMarke({ type: 'hero', owner: wahlB.side, heroIdx: wahlB.heroIdx }, 'Duel', CARD_NAME, oi, { leuchten: true });
      let wahlA;
      try {
        wahlA = await waehle(engine, pi, kandidaten(engine, pi),
          `${ops.username} chose ${wahlB.hero.name}. Choose one of your Heroes that is equipped with an Artifact to fight it.`,
          { _duelPhase: 'caster', _duelCaster: pi, _duelOpp: { side: wahlB.side, heroIdx: wahlB.heroIdx } });
      } finally {
        engine.loescheZielMarken(CARD_NAME);
      }
      engine.log('duel_choose', { player: ps.username, hero: wahlA.hero.name, role: 'caster' });

      // ── „If either of their Attack stats is below 80, it becomes 80." ──
      atkAufBoden(engine, wahlA, pi);
      if (atkAufBoden(engine, wahlB, pi)) await engine.meldeHeldBetroffen(wahlB.hero, { sourceOwner: pi, source: CARD_NAME });   // „affected" (Entscheidung 222)
      engine.sync();

      // ── Der Zweikampf — Spielende-Auswertung aufgeschoben, bis das Ergebnis feststeht; niemand darf negieren, umleiten oder senken ──
      const a = { controller: pi, side: wahlA.side, heroIdx: wahlA.heroIdx };
      const b = { controller: oi, side: wahlB.side, heroIdx: wahlB.heroIdx };
      gs._deferGameOverCheck = (gs._deferGameOverCheck || 0) + 1;
      const vorherigerVerlierer = gs._drawLoserIdx;
      gs._drawLoserIdx = oi;                          // wird zugleich jede Seite ausgelöscht, gewinnt auch dort der Spieler
      let ergebnis;
      try {
        ergebnis = await engine.ohneVereitler(() => duell(engine, {
          name: CARD_NAME, a, b, maxRunden: zweitwurfSchlaege(gs, MAX_RUNDEN), animation: 'duel_clash',
          alsHeldenAngriff: true, meldeAttacken: true, wahrerSchaden: true,
        }));
      } finally {
        gs._deferGameOverCheck = Math.max(0, (gs._deferGameOverCheck || 1) - 1);
      }

      const art = ergebnis.unentschieden ? 'draw' : (ergebnis.bGefallen ? 'win' : (ergebnis.aGefallen ? 'lose' : 'none'));
      engine.log('duel_result', {
        result: art, rounds: ergebnis.runden, player: ps.username, opponent: ops.username,
        heroA: wahlA.hero.name, heroB: wahlB.hero.name,
      });
      engine.sync();

      if (gs.result) { gs._drawLoserIdx = vorherigerVerlierer; return; }

      if (art === 'draw') {
        // „If this results in a draw, you win the game."
        engine._broadcastEvent('play_zone_animation', { type: 'holy_revival', owner: pi, heroIdx: -1, zoneSlot: -1 });
        await engine._delay(FEIER_MS);                // nur im echten Spiel (im Schnelllauf stumm)
        if (engine._fastMode || engine._inMctsSim) {
          if (!gs.result) gs.result = { winnerIdx: pi, reason: 'duel_draw' };
        } else if (engine.onGameOver) {
          await engine.onGameOver(engine.room, pi, 'duel_draw');
        }
      } else if (!gs._deferGameOverCheck) {
        // Kein Unentschieden: die Engine wertet das aufgeschobene Spielende jetzt nach den gewöhnlichen Regeln aus.
        await engine.checkAllHeroesDead();
      }
      gs._drawLoserIdx = vorherigerVerlierer;
      engine.sync();
    },
  },

  /** CPU: Heldenwahl über die Drei-Runden-Rechnung (Unentschieden = Spielgewinn des Spielers). */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'effectTarget') return undefined;
    const cfg = promptData?.config;
    if (!cfg || cfg.title !== CARD_NAME || !cfg._duelPhase) return undefined;
    const valid = (promptData.validTargets || []).filter(t => !t.ineligible);
    if (!valid.length) return [];
    const heldVon = (t) => engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
    const spieler = cfg._duelCaster;
    if (cfg._duelPhase === 'caster') {
      const gegner = engine.gs.players[cfg._duelOpp.side]?.heroes?.[cfg._duelOpp.heroIdx];
      let best = valid[0], bestW = -Infinity;
      for (const t of valid) { const w = bewerte(heldVon(t), gegner); if (w > bestW) { bestW = w; best = t; } }
      return [best.id];
    }
    // Gegner (wählt zuerst): der Held, bei dem der BESTE Spieler-Held am wenigsten herausholt.
    const eigene = kandidaten(engine, spieler);
    let best = valid[0], bestW = Infinity;
    for (const t of valid) {
      const g = heldVon(t);
      const w = Math.max(...eigene.map(k => bewerte(k.hero, g)), -Infinity);
      if (w < bestW) { bestW = w; best = t; }
    }
    return [best.id];
  },
};
