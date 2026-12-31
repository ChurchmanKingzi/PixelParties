'use strict';
// ═══════════════════════════════════════════════════════════════════
//  GEMEINSAMES GERÜST: ZWEI HELDEN GREIFEN EINANDER GLEICHZEITIG AN
//  (Duel; gedacht auch für „Clash of Champions" und ähnliche Zweikämpfe)
//
//  Kartenneutral — der Kartenname, die Animation und die Rundenzahl kommen vom Aufrufer; hier steht nur die Mechanik:
//
//    duell(engine, { name, a, b, maxRunden, animation, erstMs, folgeMs, heimMs, alsHeldenAngriff })
//      alsHeldenAngriff (W30a): true für Karten, deren Schläge „als Attack des Helden" zählen (Clash of Champions): Quellstufe = Fighting-Level des schlagenden Helden, nicht die Kartenstufe
//      a / b  { controller, side, heroIdx }   `controller` = wer den Helden kontrolliert (Angreifer im Sinne der Karte), `side` = Brettspalte des Helden
//      → { runden, aGefallen, bGefallen, unentschieden }
//
//  ── Ablauf je Runde ─────────────────────────────────────────────────
//  1. Beide leben noch? Sonst Schluss (auch ein Held, der mitten im Duell verschwindet, beendet es).
//  2. Der AKTUELLE Angriffswert (`hero.atk`) beider Helden wird gelesen und durch das Angriffsfenster `onAttackDeclare` geschickt (Doq & Co. — „when this Hero
//     attacks"; je Angriff ein Quellobjekt `{ name, owner, controller, heroIdx, heroOwner?, usesHeroAtk: true }`, wie bei jedem Angriff mit Heldenwert).
//  3. Die Animation läuft (Als Vorgabe 12.10.): EINE durchgehende Rammchoreografie, jeder Hit ist ein Aufprall in der Mitte zwischen den Zonen — die Helden rasen aufeinander
//     zu, krachen ineinander (Hit 1), prallen zurück, krachen wieder ineinander (Hit 2), zurück, noch einmal (Hit 3) … SCHLAG AUF SCHLAG, nur ~240 ms zwischen den Hits; erst nach
//     dem letzten Hit gehen sie heim. `play_hero_clash` (Phase `hit` je Runde, Phase `ende` danach) steuert die Heldenkarten, `duel_clash` malt je Hit den Pixelart-Aufprall.
//     Beim Aufprall wird der Schaden BEIDER Angriffe verteilt — in der Todes-Klammer der Engine (`beginAoeStrike(1, {})` … `endMultiHit()`): erst aller Schaden, dann alle
//     Tode. So trifft auch der Held, der im selben Moment fällt, noch („simultaneously"); `1` hält die Interference-Zählung (ab zwei Zielen) draussen — es ist kein Flächenschlag.
//  4. Jeder Schlag läuft über `dealDamageToTargets` (Einzeltreffer): Surprises „hit by", Hand-Reaktionen vor dem Schaden, Immunitäten, Schadensminderung, Schild —
//     also wie ein gewöhnlicher Angriff, nur ohne Zielwahl (die Helden stehen fest; „is chosen"-Surprises öffnen darum nicht).
//     Wird ein Schlag verhindert oder gemindert, fällt eben weniger — das Duell geht dann bis zur letzten Runde.
//
//  Das SPIELENDE wertet die Karte aus (`duel.js`): die Engine-Auswertung `checkAllHeroesDead` wird hier NICHT angestossen, `duell` rührt das Spielende nicht an. Der
//  Aufrufer hebt `gs._deferGameOverCheck`, solange das Duell läuft (sonst entschiede der erste Tod des Zweikampfs die Partie, bevor ein Unentschieden erkannt ist).
// ═══════════════════════════════════════════════════════════════════

// Die Zeiten decken sich mit der Rammbahn im Client (`ppHeldenRammenBahn`, app-board.jsx) und mit `duel_clash`. Heldenkarten UND Pixelart-Aufprall starten erst 100 ms nach dem
// Ereignis (Einbau-Versatz der Brett-Animationen, `ZONE_ANIM_MOUNT_DELAY_MS`); die Zahlen enthalten ihn.
const ERST_MS = 400;     // Hit 1: 100 ms Versatz + 260 ms Ausholen und Anlauf aus der Zone + ~40 ms Puffer (der erste Hit startet auf kalter Seite etwas später; das nächste Ereignis soll
                         // erst NACH dem Aufprall eintreffen, damit der Rückprall der Karten vor dem nächsten Hit fertig ist)
const FOLGE_MS = 240;    // Hit 2, 3 …: 100 ms Versatz (der Rückprall der Karten läuft darin) + 120 ms zurück ins Krachen + Puffer
const HEIM_MS = 440;     // nach dem letzten Hit: die Helden gehen heim (380 ms) + Puffer
const BILD_MS = 960;     // Lebensdauer der Pixelart-Animation je Hit (Aufprall + Nachglühen); NICHT die Wartezeit der Engine — `playAnimation` räumt sie danach ab

const { loadCardEffect } = require('./_loader');
const { clearArmedArrows } = require('./_arrows-shared');

const held = (engine, x) => engine.gs.players[x.side]?.heroes?.[x.heroIdx] || null;
const lebt = (h) => !!h && !!h.name && (h.hp || 0) > 0;

/** Quellobjekt eines Angriffs mit Heldenwert (wie `executeAttack` es baut).
 *  W30a (Al, 21.10.2026): mit `engine` + `alsHeldenAngriff` (Clash of Champions: „treated as them performing an Attack") trägt der Schlag den Stempel
 *  `treatedAsAttack` = Fighting-Level DIESES Helden statt der gedruckten Kartenstufe (Leser: Stealth, Jetpack, Glass Wall, Test Flight, Escape Device …). */
function angriffsQuelle(name, x, engine, alsHeldenAngriff, unnegierbar = false) {
  const q = { name, owner: x.controller, controller: x.controller, heroIdx: x.heroIdx, usesHeroAtk: true, _ohneLaser: true };   // `_ohneLaser`: eigenes Duell-Bild, kein Laser von Mecha Pilot Heinz
  if (x.side !== x.controller) q.heroOwner = x.side;
  if (unnegierbar) q.unnegierbareAttack = true;   // Clash of Champions: „these Attacks cannot be negated" (Leser: `engine.attackNichtNegierbar`)
  if (alsHeldenAngriff && engine && typeof engine.heldenAngriffStempel === 'function') q.treatedAsAttack = engine.heldenAngriffStempel(x.side, x.heroIdx);
  return q;
}

async function duell(engine, cfg) {
  const gs = engine.gs;
  const { name, a, b } = cfg;
  const max = cfg.maxRunden ?? 3;
  const erstMs = cfg.erstMs ?? ERST_MS;
  const folgeMs = cfg.folgeMs ?? FOLGE_MS;
  const heimMs = cfg.heimMs ?? HEIM_MS;
  let runden = 0;
  let geramm = false;                          // `play_hero_clash` lief → am Ende `ende` senden
  // ★ W39a (Al, 22.10.2026: alle Attack-Leser): jeder Duellant „performs a normal Attack" und trifft GENAU EIN Ziel — den Gegner-Duellanten.
  // ★ Spielgestalter 16.12.2026 (Clash of Champions: „Greift Nieht dank Clash mehrmals an, zieht er noch keine Karten, obwohl jeder individuelle Angriff als Attack hitting exactly
  // 1 target zählen sollte!"): mit `cfg.meldeAttacken` (Duel, Clash of Champions) meldet JEDER SCHLAG nach seiner Runde eine aufgelöste Attack des schlagenden Helden mit genau einem
  // getroffenen Ziel (`engine.meldeAttackAufgeloest` → `afterSpellResolved`, `damageTargets` = der andere Duellant) — Leser der „on hit"-Effekte (Nieht, Frostbringer, Warhorse, Master's
  // Sword, Reiza, Vinepire, Zsos'Ssar …) feuern damit je Schlag, für A UND B. Früher stand B nur einmal im Schadensprotokoll der KARTE (gemeldet für den spielenden Helden) und B meldete
  // einmal nach dem Duell — der zweite und dritte Schlag lösten nichts aus. Das Schadensprotokoll der Karte bleibt darum leer (sonst zählte A's erster Schlag doppelt).
  // Spielgestalter 16.12.2026: für Attack-LIMITS (Rioting Village, Mirjam, „first Attack this turn“) zählen die Schläge NICHT (auch B nicht mehr einmal am Ende); „performs an Attack“
  // (Güldefaber, The Brewer's Blade) lösen sie je Schlag aus: `zaehleAlsArt` mit `ohneLimit` (nur der Hook, keine Zähler).
  const zielVon = (x) => { const h = held(engine, x); return { id: `hero-${x.side}-${x.heroIdx}`, type: 'hero', owner: x.side, heroIdx: x.heroIdx, cardName: h?.name }; };
  // Ein Schlag ist eine eigene Attack: ihre Trigger („when this Hero hits …", Niehts Bonus-Attack) dürfen handeln — die Reaktionssperre der Karte (Clash: „cannot be negated, redirected")
  // gilt nur für die Schläge selbst und ruht, solange die Schläge gemeldet werden.
  const meldeSchlag = async (x, gegner) => {
    if (!lebt(held(engine, x))) return;
    const sperre = engine._reaktionsSperre;
    engine._reaktionsSperre = undefined;
    try {
      await engine.meldeAttackAufgeloest({ name, wirkName: held(engine, x)?.name || name, pi: x.controller, heroIdx: x.heroIdx, heroOwner: x.side, ziele: [zielVon(gegner)] });
      // Spielgestalter 16.12.2026: „‚When this Hero performs an Attack' SOLL AUCH auslösen!" — je Schlag (Güldefaber, The Brewer's Blade …), ohne Limit-Zähler.
      if (!gs.result) await engine.zaehleAlsArt('attack', { pi: x.controller, heroIdx: x.heroIdx, heroOwner: x.side, name: held(engine, x)?.name || name, ohneLimit: true });
    } finally { engine._reaktionsSperre = sperre; }
  };
  // ★ W40a (Al, 22.10.2026): Arrows & Co. werden an den Helden gehängt, der die Karte SPIELT; der Duellant `a` kann ein anderer Held des Spielers sein — der Pfeil-Bonus gehört der ersten Attack
  // des Duellanten (sonst ginge er an einem Helden verloren, der gar nicht schlägt).
  {
    const A0 = held(engine, a);
    for (const { hero: h } of engine.heroesControlledBy(a.controller)) {
      if (!A0 || h === A0 || !h?._armedArrows?.length) continue;
      A0._armedArrows = [...(A0._armedArrows || []), ...h._armedArrows];
      if (h._arrowsChainedCount != null) A0._arrowsChainedCount = h._arrowsChainedCount;
      delete h._armedArrows; delete h._arrowsChainedCount;
    }
  }
  const clashEvent = (phase, extra = {}) => ({
    a: { owner: a.side, heroIdx: a.heroIdx, cardName: held(engine, a)?.name }, b: { owner: b.side, heroIdx: b.heroIdx, cardName: held(engine, b)?.name }, phase, ...extra,
  });

  // ★ Befund 30.11. (Cheering Rabbit, Autor: „nur der erste Treffer, bei BEIDEN Helden"): jeder Schlag ist eine eigene Attack — der ERSTE Schlag eines Duellanten ist sein erster
  // Attack/Spell dieses Zuges, wenn er vorher keinen benutzt hat (gezählt: `heldWuerfeDiesenZug`; noch laufend: außer der Duel-Karte selbst kein Wurf dieses Helden). Die Schläge laufen
  // als Wurf des jeweiligen Helden (`engine.mitAlsArtWurf` mit `erster`); vorher bekam A die +50 in JEDER Runde und B nie.
  const ersterFrei = (x) => {
    const h = held(engine, x);
    if (!h) return false;
    const w = engine.laufenderWurf(x.side, x.heroIdx);
    return engine.heldWuerfeVorLaufender(h) === 0 && !(w && w.andere > 0);
  };
  const ersterA = ersterFrei(a), ersterB = ersterFrei(b);
  const schlag = (x, erster, fn) => engine.mitAlsArtWurf({ name, pi: x.controller, heroIdx: x.heroIdx, heroOwner: x.side, erster }, fn);

  try {
    for (let r = 1; r <= max; r++) {
      if (gs.result) break;
      const A = held(engine, a), B = held(engine, b);
      if (!lebt(A) || !lebt(B)) break;
      runden = r;

      // ── 2. Angriffswerte lesen, Angriffsfenster ──
      const quelleA = angriffsQuelle(name, a, engine, cfg.alsHeldenAngriff, !!cfg.wahrerSchaden), quelleB = angriffsQuelle(name, b, engine, cfg.alsHeldenAngriff, !!cfg.wahrerSchaden);
      const zielA = { type: 'hero', owner: b.side, heroIdx: b.heroIdx };     // A trifft B
      const zielB = { type: 'hero', owner: a.side, heroIdx: a.heroIdx };     // B trifft A
      const atkA = await engine._fireAttackDeclare(quelleA, zielA, Math.max(0, A.atk || 0));
      const atkB = await engine._fireAttackDeclare(quelleB, zielB, Math.max(0, B.atk || 0));

      // ── 3. Hit: die Helden krachen in der Mitte ineinander, dann fällt der Schaden beider Schläge ──
      engine._broadcastEvent('play_hero_clash', clashEvent('hit', { runde: r }));
      geramm = true;
      engine._broadcastEvent('play_zone_animation', {
        type: cfg.animation || 'duel_clash', zoneType: 'board', owner: a.controller, heroIdx: -1, zoneSlot: -1, duration: BILD_MS, runde: r,
        targets: [{ owner: a.side, heroIdx: a.heroIdx, zoneSlot: -1, cardName: A.name }, { owner: b.side, heroIdx: b.heroIdx, zoneSlot: -1, cardName: B.name }],
        originOwner: a.side, originHeroIdx: a.heroIdx, originZoneSlot: -1,
      });
      await engine._delay(r === 1 ? erstMs : folgeMs);
      if (gs.result) break;
      engine._broadcastEvent('play_screen_shake', { intensity: r >= 2 ? 'heavy' : 'medium' });

      let aSchlug = false, bSchlug = false;
      await engine.beginAoeStrike(1, {});         // Todes-Klammer ohne Flächenfenster (nur zwei Treffer, kein Flächenschlag)
      try {
        const opts = { damageType: 'attack', sourceName: name, hitDelay: 0 };
        // `cfg.wahrerSchaden` (Clash of Champions: „cannot be … have their damage reduced or negated"): jeder Schlag ist unreduzier- und unnegierbarer Schaden
        // (`actionDealTrueDamage`, Typ 'attack', mit den Erhöhungen einer Attack) statt eines gewöhnlichen Treffers.
        // Spielgestalter 16.12.2026: die Schläge haben keine Zielwahl — Reaktionen auf „is chosen by …“ (Invisibility Cloak, Martyry & Co.) gibt es dabei nicht (`_schlagOhneZielwahl`).
        // Jeder Schlag trägt sein eigenes Schadensprotokoll mit genau dem einen Ziel (nur während des Treffers): Schadensboni „hits exactly 1 target" lesen es in `beforeDamage`
        // (Possessed Blade, Warhorse, Zsos'Ssar, Vinepire). Danach steht wieder das leere Protokoll der Karte da.
        const treffer = async (quelle, ziel, betrag) => {
          const logKarte = gs._spellDamageLog;
          if (cfg.meldeAttacken) gs._spellDamageLog = engine.neuesZielprotokoll(name, [zielVon(ziel.owner === b.side && ziel.heroIdx === b.heroIdx ? b : a)]);
          engine._schlagOhneZielwahl = (engine._schlagOhneZielwahl || 0) + 1;
          try {
            return await (cfg.wahrerSchaden
              ? engine.actionDealTrueDamage(quelle, engine.gs.players[ziel.owner]?.heroes?.[ziel.heroIdx], betrag, { type: 'attack', angriffsBoni: true })
              : engine.dealDamageToTargets(quelle, [ziel], { ...opts, damage: betrag }));
          } finally {
            engine._schlagOhneZielwahl = Math.max(0, (engine._schlagOhneZielwahl || 1) - 1) || undefined;
            if (cfg.meldeAttacken) {
              if (logKarte && gs._spellDamageLog?._treffer?.length) (logKarte._treffer || (logKarte._treffer = [])).push(...gs._spellDamageLog._treffer);
              if (logKarte === undefined) delete gs._spellDamageLog; else gs._spellDamageLog = logKarte;
            }
          }
        };
        if (lebt(held(engine, b))) { await schlag(a, ersterA && r === 1, () => treffer(quelleA, zielA, atkA)); aSchlug = true; }
        if (lebt(held(engine, a))) { await schlag(b, ersterB && r === 1, () => treffer(quelleB, zielB, atkB)); bSchlug = true; }
      } finally {
        await engine.endMultiHit();
      }
      // ★ W40a (Al, 22.10.2026, Punkt 2: „Jeder Schlag gilt als eigene Attack, ja. Aber Arrows boosten nur EINE Attack, also würde ein Pfeil-Bonus nur den ersten Schlag buffen und dann enden."):
      // ein aktiver Pfeil-Bonus (Arrows, Magic Topaz, Bow Sniper Darge: „that Attack") gilt nur für die ERSTE Attack — nach dem ersten Schlag ist er verbraucht (Golden Arrow zahlt jetzt aus, Brand/Gift
      // sind am ersten Ziel angekommen); die weiteren Schläge bekommen ihn nicht. Idempotent; der Abschluss der Karte räumt nichts mehr ab.
      if (r === 1) await clearArmedArrows(engine, a.controller);
      // Jeder Schlag dieser Runde ist eine aufgelöste Attack mit genau einem Ziel (s. o., 16.12.2026) — erst nach den Toden der Runde, A vor B.
      if (cfg.meldeAttacken && !gs.result) {
        if (aSchlug) await meldeSchlag(a, b);
        if (bSchlug && !gs.result) await meldeSchlag(b, a);
      }

      // Elixir of Immortality belebt „instead": eingelöst, bevor feststeht, wer gefallen ist (wie Cheat Chair, Guardian Angel & Co., die schon im Treffer greifen).
      if (!gs.result && (!lebt(held(engine, a)) || !lebt(held(engine, b)))) {
        for (const inst of engine.cardInstances.filter(c => c.zone === 'permanent')) await loadCardEffect(inst.name)?.vorgemerkteEinloesen?.(engine, inst);
      }

      const A2 = held(engine, a), B2 = held(engine, b);
      engine.log('duel_round', {
        round: r, source: name,
        a: { player: gs.players[a.controller]?.username, hero: A2?.name, damage: atkA, hp: Math.max(0, A2?.hp || 0) },
        b: { player: gs.players[b.controller]?.username, hero: B2?.name, damage: atkB, hp: Math.max(0, B2?.hp || 0) },
      });
      engine.sync();
      if (!lebt(A2) || !lebt(B2)) break;
    }
  } finally {
    // Nach dem letzten Hit gehen die Helden heim (auch bei Abbruch/Fehler: sonst blieben die Heldenkarten in der Bildmitte stehen).
    if (geramm) {
      engine._broadcastEvent('play_hero_clash', clashEvent('ende'));
      await engine._delay(heimMs);
    }
  }


  const A = held(engine, a), B = held(engine, b);
  const aGefallen = !lebt(A), bGefallen = !lebt(B);
  return { runden, aGefallen, bGefallen, unentschieden: aGefallen && bGefallen };
}

module.exports = { duell, angriffsQuelle, ERST_MS, FOLGE_MS, HEIM_MS };
