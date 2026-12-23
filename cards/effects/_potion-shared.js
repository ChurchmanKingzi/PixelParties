// ═══════════════════════════════════════════════════════════════════
//  GETEILTES MODUL — EINE POTION AUS EINEM KARTENSKRIPT AUSLOESEN
//
//  Ein Kartenskript kann keinen Trank ueber den Serverpfad einsetzen.
//  Tuscan Mystic hat den Weg gebaut („immediately resolve one of
//  them"); Future Tech Potion Launcher braucht denselben („play it
//  immediately, if possible"). Statt einer zweiten Fassung, die
//  auseinanderlaeuft, liegt er hier — Als Hinweis 21.8., dass beide
//  Karten dasselbe tun.
//
//  Rueckgabe `false` heisst FIZZELN, nicht Abbruch: die Potion konnte
//  nicht wirken (gesperrt, eigenes Gate zu, keine legalen Ziele). Was
//  danach mit der Karte geschieht, entscheidet der Aufrufer — Tuscan
//  Mystic loescht sie, der Potion Launcher legt sie in die Ablage.
//
//  ★ v1279: hat die Potion sich SELBST aufs Brett gelegt, meldet ihre
//  `resolve` das mit `{ placed: true }` (Elixir of Immortality). Dann
//  darf der Aufrufer die Karte NICHT zusaetzlich entsorgen — sonst liegt
//  neben dem echten Permanent eine Geisterkarte in der Loesch-Ablage
//  (Als Befund 22.9.). `loesePotionAus` liefert dafuer bei Erfolg
//  `{ gewirkt: true, placed }` — weiterhin truthy, `false` bleibt
//  „gefizzelt"; `potionBleibtLiegen(ergebnis)` beantwortet die Frage.
// ═══════════════════════════════════════════════════════════════════

const { loadCardEffect } = require('./_loader');

/** Kann die gewaehlte Potion ueberhaupt aufloesen — und wenn ja, wie? */
async function loesePotionAus(engine, pi, potionName, opts = {}) {
  // `opts.herkunft` ('potionDeck' | 'deck' | 'discard'): wo die Potion liegt, wenn sie NICHT aus der Hand kommt (Potion Launcher, Tuscan Mystic). Die Animationen, die am Ort der
  // Potion beginnen (`_potion-hand-flight.js`: Acid Vial, Life Serum, Boulder in a Bottle …), starten dann an diesem Stapel statt am Gelöscht-Stapel (Spielgestalter 22.12.2026).
  const vorher = engine._potionHerkunft;
  if (opts.herkunft) engine._potionHerkunft = { pi, name: potionName, pile: opts.herkunft };
  let r;
  try { r = await loesePotionAusKern(engine, pi, potionName); }
  finally { engine._potionHerkunft = vorher; }
  // ★ Spielgestalter 20.12.2026 (Potion Launcher + Magnetic Potion unter Kazenas Sperre): eine Potion, die nicht wirken kann, verpufft SICHTBAR —
  // Aufdeck-Anzeige mit dem Negier-Bild (Glitch, 🚫), Negier-Klang und Logzeile, damit man sieht, dass sie zu Recht fehlschlägt.
  // `opts.ohneFizzleAnzeige`: der Aufrufer zeigt es selbst.
  if (!r) {
    if (!opts.ohneFizzleAnzeige && typeof engine.zeigeFizzle === 'function') await engine.zeigeFizzle(potionName, { playerIdx: pi, log: true, grund: 'potion_not_possible' });
    return r;
  }
  // „You can only play 1 … per game": auch so gespielt verbraucht (wie `_markOncePerGamePotion` in server.js).
  { const sk = loadCardEffect(potionName), ps = engine.gs?.players?.[pi];
    if (ps && (sk?.oncePerGame || sk?.oncePerGameKey)) (ps._oncePerGameUsed instanceof Set ? ps._oncePerGameUsed : (ps._oncePerGameUsed = new Set())).add(sk.oncePerGameKey || potionName); }
  // Spielgestalter 23.12.2026: auch so gespielt zählt sie als Potion dieses Zuges (Local Idol, Nicolas' Sperre) — Colored Snow, Potion Launcher, Tuscan Mystic, Sparrows Bonus.
  // `opts.zaehltNicht`: der aktive Effekt einer Potion-Kreatur spielt keine Potion.
  if (!opts.zaehltNicht && engine.gs?.players?.[pi]) require('./_potion-lock').checkPotionLock(engine.gs.players[pi], engine.gs, pi);
  // ★ Sparrow, the Buffoon of the Treasure Cave: „Whenever a Potion resolves" — egal, wie sie aktiviert wurde: auch Tuscan Mystic und der Potion Launcher lösen es aus.
  // Hat ein Sparrow sie als Creature genommen, liegt sie auf dem Brett: `placed`, der Aufrufer entsorgt sie nicht. `opts.ohneSparrow`: der Aufrufer regelt es selbst
  // (Sparrows Bonus, die Potion-Kreatur selbst).
  if (!r.placed && !opts.ohneSparrow) {
    const sp = require('./sparrow-the-buffoon-of-the-treasure-cave');
    if (await sp.bieteAn(engine, potionName, pi, { von: 'potionDeck' })) return { gewirkt: true, placed: true };
  }
  return r;
}

async function loesePotionAusKern(engine, pi, potionName) {

  const script = loadCardEffect(potionName);
  if (!script || typeof script.resolve !== 'function') return false;

  // Sicherheitsnetz zur Sperre oben: kommt der Effekt doch bis hierher,
  // fizzelt die Potion, statt eine gesperrte Aktivierung durchzulassen.
  // (Fizzeln ist ein zulaessiger Ausgang — beide Karten werden trotzdem
  // geloescht, Als Ruling 16.8.)
  if (engine.arePotionsLockedFor(pi)) return false;

  const gs = engine.gs;

  // „if possible": dieselben Sperren wie beim Spielen aus der Hand (`_potion-creature-shared › potionSpielbar`). Eine Potion, die unter
  // Hand-, Zieh-, Such- oder Stapelsperre nichts tun kann (Magnetic Potion nach Kazena), wird gar nicht erst ausgeführt — sie verpufft.
  const ps = gs.players[pi];
  const cd = engine._getCardDB()[potionName];
  if (ps && script.blockedByHandLock && ps.handLocked) return false;
  if (ps && script.blockedByDrawLock && ps.drawLocked) return false;
  if (ps && engine._cardBlockedBySearchLock?.(script, cd, ps, pi)) return false;
  if (script.blockedByPileLock && engine.isPileLockedFor?.(pi)) return false;
  if (ps && script.blockedBySummonLock && ps.summonLocked) return false;

  if (ps && (script.oncePerGame || script.oncePerGameKey) && ps._oncePerGameUsed?.has?.(script.oncePerGameKey || potionName)) return false;   // „1 … per game" schon verbraucht

  // Eigenes Gate der Potion (z.B. "nur wenn ein Held verletzt ist").
  if (typeof script.canActivate === 'function'
      && !script.canActivate(gs, pi, engine)) return false;

  // Zielwahlfreie Potion — direkt aufloesen, wie im Serverzweig.
  if (!script.getValidTargets || !script.targetingConfig) {
    const ergebnis = await script.resolve(engine, pi, [], []);
    return { gewirkt: true, placed: !!ergebnis?.placed };
  }

  // Mit Zielwahl: Ziele holen. Keine legalen Ziele ⇒ fizzelt (Als
  // Ruling, Beispiel Elixir of Recovery bei vollen Helden).
  let ziele = [];
  try { ziele = script.getValidTargets(gs, pi, engine) || []; } catch { ziele = []; }
  const cfg = typeof script.targetingConfig === 'function'
    ? script.targetingConfig(gs, pi)
    : (script.targetingConfig || {});
  if (!ziele.length) {
    // Ohne wählbare Ziele, aber immer bestätigbar (Potion of Greed: „Draw 2 cards …"): keine Zielwahl nötig, sie wirkt direkt.
    if (!cfg.alwaysConfirmable) return false;
    const ergebnis = await script.resolve(engine, pi, [], []);
    return { gewirkt: true, placed: !!ergebnis?.placed };
  }

  // ★ Die Auswahlregeln der Potion (`maxPerType`, `exclusiveTypes`, `uniqueBy` …) gehören MIT in die Abfrage: vorher stand hier `maxTotal: undefined`, sobald die Potion `maxPerType` hatte
  // (Healing Potion), und die Regeln erreichten den Client nie — der Picker nahm unbegrenzt viele Ziele zugleich, statt beim Klick auf ein anderes Ziel zu WECHSELN.
  // Obergrenze = ausdrückliches `maxTotal`/`selectCount`, sonst aus `maxPerType` (mit `exclusiveTypes`: das größte Typlimit, sonst die Summe), sonst 1.
  const typLimits = Object.values(cfg.maxPerType || {}).filter(n => Number.isFinite(n));
  const obergrenze = cfg.maxTotal ?? cfg.selectCount
    ?? (typLimits.length ? (cfg.exclusiveTypes ? Math.max(...typLimits) : typLimits.reduce((x, y) => x + y, 0)) : 1);
  const gewaehlt = await engine.promptEffectTarget(pi, ziele, {
    ...cfg,
    title: potionName,
    description: cfg.description || `Choose a target for ${potionName}.`,
    confirmLabel: cfg.confirmLabel || '✨ Resolve!',
    confirmClass: cfg.confirmClass || 'btn-info',
    // NICHT abbrechbar: die Karte sagt "immediately resolve one of
    // them". Die Wahlfreiheit lag in der Abfrage davor.
    cancellable: false,
    maxTotal: obergrenze,
  });
  if (!gewaehlt || !gewaehlt.length) return false;

  if (typeof script.validateSelection === 'function'
      && !script.validateSelection(gewaehlt, ziele)) return false;

  const ergebnis = await script.resolve(engine, pi, gewaehlt, ziele);
  return { gewirkt: true, placed: !!ergebnis?.placed };
}

/** Bleibt die Potion nach `loesePotionAus` auf dem Brett liegen? */
function potionBleibtLiegen(ergebnis) {
  return !!(ergebnis && ergebnis.placed);
}

/**
 * ★ EINE GESPIELTE POTION WIRD GELOESCHT, NICHT ABGELEGT
 * [Als Regel 21.8.: „Wenn eine Potion gespielt wird (via Tuscan Mystic,
 *  Potion Launcher oder irgendeinen ähnlichen Effekt), soll sie deleted
 *  werden."]
 *
 * Steht hier und nicht in den Karten, damit jeder kuenftige Effekt
 * dieser Bauart denselben Weg nimmt — Ziel-STAPEL und ANIMATION in
 * einem. Der sichtbare Flug ist Pflicht (Als Regel: jede Bewegung
 * zwischen Stapeln wird gezeigt); er wird VOR der Umbuchung gesendet,
 * sonst startet er an einem Stapel, in dem die Karte schon fehlt.
 *
 * @param {string} von  Startstapel des Fluges — 'potionDeck' (Vorgabe)
 *                      oder 'hand', je nachdem, woher die Karte kam.
 */
async function verbrauchePotion(engine, pi, name, opts = {}) {
  const ps = engine.gs?.players?.[pi];
  if (!ps || !name) return false;
  if (!ps.deletedPile) ps.deletedPile = [];

  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName: name, from: opts.von || 'potionDeck', to: 'deleted',
  });
  const halten = opts.holdMs != null ? opts.holdMs : 480;
  if (halten > 0) await engine._delay(halten);

  engine.legeInStapel(ps, 'deleted', name);
  engine.sync();
  return true;
}

module.exports = { loesePotionAus, verbrauchePotion, potionBleibtLiegen };
