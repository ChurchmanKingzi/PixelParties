// ═══════════════════════════════════════════
//  CARD EFFECT: "Old Couple"
//  Spell (Support Magic Lv1, Subtyp Reaction)
//
//  „Play this card immediately when you summon a Creature with level
//   1/2/3 or lower. Search your deck for a Creature with the same level
//   and a different name and immediately summon it as an additional
//   Action with the same Hero. You cannot summon Creatures for the rest
//   of the turn afterwards."
//
//  ── ALS VORGABEN (11.9.) ──────────────────────────────────────────
//  · „level 1/2/3 or lower" haengt am SUPPORT-MAGIC-Level des WIRKERS
//    (Old-Couple-Nutzer): wer Support Magic 2 hat, darf auf Beschwoerungen
//    bis Level 2 reagieren — auch wenn ein ANDERER Held beschworen hat.
//  · Die Karte BESCHWOERT — sie ignoriert also nichts. Die zweite
//    Kreatur muss vom selben Helden REGULAER beschwoerbar sein: sein
//    Summoning-Magic-Level muss reichen, eine Support Zone frei sein,
//    keine Sperre greifen, und die Karte selbst muss es zulassen
//    (`canSummon`). Daraus folgt die Spielbarkeit: Old Couple ist NUR
//    einsetzbar, wenn es im Deck wirklich eine solche Kreatur gibt.
//
//  ── WIRKER ≠ BESCHWOERER (Als Klarstellung, Kartentext) ────────────
//  Der Kartentext verlangt NICHT, dass der Old-Couple-Nutzer selbst
//  beschwoert hat. Zwei Rollen, die nicht derselbe Held sein muessen:
//    · WIRKER — ein eigener Held, der Old Couple wirken kann (Support
//      Magic). SEIN Support-Magic-Level bestimmt, bis zu welchem Kreatur-
//      Level die Karte reagieren darf („level 1/2/3 or lower"). Die Engine
//      bietet nur wirkfaehige Helden an; `reactionCasterAllowed` filtert
//      zusaetzlich aufs Level.
//    · BESCHWOERER — der Held, der die ausloesende Kreatur beschworen hat
//      („with the same Hero"): ER beschwoert auch den Partner aus dem
//      Deck (sein Summoning-Magic-Level, seine freie Support Zone).
//  Frueher musste der BESCHWOERER selbst Support Magic haben.
//
//  ── WO DAS FENSTER HERKOMMT ───────────────────────────────────────
//  `onCreatureSummoned` stand seit jeher in der Fensterliste der
//  Engine, wurde aber nie gefeuert — v873 tut das an der einen Stelle,
//  durch die jede Beschwoerung laeuft (Hand, Effekt, Platzierung).
//
//  ── DIE SPERRE DANACH ─────────────────────────────────────────────
//  „You cannot summon Creatures for the rest of the turn afterwards."
//  = `ps.summonLocked`, derselbe Riegel, den die Engine ohnehin an
//  allen Beschwoerungswegen prueft. Er wird VOR der Beschwoerung des
//  Partners gesetzt (Bugfix): dessen Beschwoerungs-Effekte (Cloudy Slime
//  „place a level 0 Creature …") laufen schon in
//  `summonCreatureWithHooks` und waeren sonst noch nicht gesperrt.
//  `summonCreatureWithHooks` selbst prueft `summonLocked` nicht — der
//  Riegel blockiert die eigene Beschwoerung also nicht. Er bleibt auch,
//  wenn der Partner negiert (Off Duty) oder sein Tribut abgebrochen wird:
//  Old Couple selbst hat gewirkt.
// ═══════════════════════════════════════════

const { hasCardType, hasNumericCreatureLevel, sameCardName, cardVariantTag, kreaturZonenZahl } = require('./_hooks');

const CARD_NAME = 'Old Couple';

/** Support-Magic-Level des Helden, mindestens 1 (ob er die Karte wirken darf, prüft das Reaktionsfenster). */
function supportLevel(engine, pi, heroIdx) {
  return engine.skalierStufe('Support Magic', pi, heroIdx);
}

/** Hoechstes Support-Magic-Level unter den lebenden eigenen Helden (Wirker). */
function besteWirkerStufe(engine, pi) {
  let best = 0;
  // W20c (Al 20.10.: alle Reactions ueber jeden kontrollierten Helden): eigene Helden (ohne die abgegebenen) UND uebernommene der Gegenspalte,
  // jeweils mit SEINEN Ability Zones (`physOwner` = Brettseite).
  for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(pi)) {
    if (!hero?.name || hero.hp <= 0) continue;
    best = Math.max(best, engine.skalierStufe('Support Magic', pi, heroIdx, physOwner));
  }
  return best;
}

/**
 * Kann `heroIdx` diese Deck-Kreatur JETZT regulaer beschwoeren?
 * Bewusst dieselben Pruefungen wie der normale Beschwoerungsweg — die
 * Karte beschwoert, sie platziert nicht.
 */
function beschwoerbar(engine, pi, heroIdx, name, cd, seite) {
  const gs = engine.gs;
  const ps = gs.players[seite];   // Brettseite des Beschwörers (übernommener Hero: Gegenspalte)
  if (gs.players[pi]?.summonLocked) return false;
  if (seite !== pi && !engine.kontrollRechte(seite, heroIdx).beschwoeren) return false;
  // Welle 11 (Al, R5): „summon … with the same Hero" — der Beschwörer muss aktionsfähig sein (nicht Frozen/Stunned/Webbed/Bound/Negated).
  if (!require('./_summon-eligibility').heroAgiert(ps?.heroes?.[heroIdx], engine, pi)) return false;   // W20c (Al 20.10.): nur der aktuelle Kontrolleur beschwoert mit dem Helden
  if (require('./_summon-eligibility').heroActionLocked(engine, pi, heroIdx, seite)) return false;   // „as an additional Action": Aktionssperren, Duigno, Mission ohne Ladung
  try {
    if (engine.getSummonBlocked(pi).includes(name)) return false;
  } catch { /* eine defekte Sperre darf die Karte nicht sprengen */ }
  if (!engine.heroMeetsLevelReq(seite, heroIdx, cd)) return false;       // Summoning-Magic-Stufe
  if (!engine.isCreatureSummonable(name, seite, heroIdx)) return false;  // Karteneigene Schranke
  const zonen = ps?.supportZones?.[heroIdx] || [];
  let frei = false;
  for (let z = 0; z < kreaturZonenZahl(zonen); z++) if ((zonen[z] || []).length === 0) { frei = true; break; }
  // W62a: oder (Alice-Teilung) die Zone einer GLEICHNAMIGEN Creature — `engine.beschwoerZonenFuer`, dieselbe Auslegung wie der Hand-Weg
  return frei || engine.hatBeschwoerZone(pi, name, { heroIdx, seite, nurBasis: true });
}

/**
 * „a different name" (v875, Als Korrektur): verglichen wird der
 * BASISNAME. „[B]" und „[W]" sind Kosmetik — im Spiel heissen beide
 * Karten „Pawn of Kings", sind also derselbe Name und taugen NICHT als
 * Paar. Die Regel steht zentral in `_hooks` (`sameCardName`), damit
 * jeder Namensvergleich im Bestand dieselbe Antwort gibt.
 */

/** Anhaengsel einer Variante fuer die Galerie-Beschriftung. */
function variante(name) {
  const t = cardVariantTag(name);
  return t ? `[${t}]` : null;
}

/** Alle Deck-Kreaturen, die als Partner in Frage kommen. */
function partnerImDeck(engine, pi, heroIdx, level, ausgeschlossenerName, seite) {
  const ps = engine.gs.players[pi];
  const cardDB = engine._getCardDB();
  const gesehen = new Set();
  const out = [];
  for (const name of (ps?.mainDeck || [])) {
    if (gesehen.has(name)) continue;
    gesehen.add(name);
    if (sameCardName(name, ausgeschlossenerName)) continue;   // „a different name" (Basisname)
    const cd = cardDB[name];
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    if (!hasNumericCreatureLevel(cd)) continue;          // Artifact Creatures haben kein Level (Als Ruling 9.10.)
    if (engine.kreaturStufeIn(pi, name, 'deck') !== level) continue;   // „the same level": die aktuelle Stufe im Deck (Elven Forager)
    if (!beschwoerbar(engine, pi, heroIdx, name, cd, seite)) continue;
    out.push(name);
  }
  return out;
}

/**
 * Das offene Beschwoerungs-Fenster auswerten: Wer hat beschworen, was,
 * und welcher eigene Held koennte Old Couple darauf wirken?
 * Liefert `{ pi, heroIdx, seite, level, name }` oder null (`seite` = Brettseite des Beschwörers).
 */
function fensterPasst(gs, pi, engine, chainCtx) {
  // Zwei Quellen fuer dasselbe Fenster: beim PRUEFEN reicht die Engine
  // den Hook-Kontext im `chainCtx` durch, beim AUFLOESEN einer
  // Hand-Reaktion bekommt das Skript nur die Kette — dann steht das
  // Fenster in `engine._summonWindow` (v873).
  const ausKette = chainCtx?.hookName === 'onCreatureSummoned' ? (chainCtx.hookCtx || null) : null;
  const h = ausKette || engine?._summonWindow || {};
  if (!h || h.summonerIdx == null) return null;
  if (h.summonerIdx !== pi) return null;                 // „when YOU summon"
  const heroIdx = h.heroIdx;
  if (!(heroIdx >= 0)) return null;
  const seite = h.heldSeite ?? pi;
  const hero = gs.players[seite]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return null;
  if (engine.heroSideOf(seite, hero) !== pi) return null;   // in die Zone eines fremden Heroes gelegt: kein eigener Hero hat beschworen

  // „with level 1/2/3 or lower" — die Stufe kommt vom WIRKER (irgendein
  // eigener Held mit Support Magic), nicht zwingend vom Beschwoerer.
  const stufe = besteWirkerStufe(engine, pi);
  if (stufe <= 0) return null;
  // Die beschworene Creature braucht ein Level — Artifact Creatures haben keins (Als Ruling 9.10.).
  const _beschworen = engine._getCardDB()[h.cardName];
  if (_beschworen && !hasNumericCreatureLevel(_beschworen)) return null;
  const level = h.level ?? 0;   // stufe-ok: Stufe der beschworenen KREATUR (Beschwörungsfenster)
  if (level > stufe) return null;

  if (partnerImDeck(engine, pi, heroIdx, level, h.cardName, seite).length === 0) return null;
  return { pi, heroIdx, seite, level, name: h.cardName };
}

module.exports = {
  blockedByPileLock: true,   // Knight of Kings [B]: aus Deck/Ablage kommt nichts → unspielbar statt wirkungslos
  isReaction: true,
  activeIn: ['hand'],

  // Ohne diese Bedingung meldete sich die Karte in JEDEM Kettenfenster
  // als spielbar (Lehre v830, Pawn Chain).
  reactionCondition: (gs, pi, engine, chainCtx) => !!fensterPasst(gs, pi, engine, chainCtx),

  /** Nur Helden, deren Support-Magic-Level fuer die Kreatur reicht, duerfen wirken. */
  reactionCasterAllowed(gs, pi, heroIdx, engine, chainCtx) {
    const fenster = fensterPasst(gs, pi, engine, chainCtx);
    if (!fenster) return false;
    return supportLevel(engine, pi, heroIdx) >= fenster.level;   // stufe-ok: Stufe der beschworenen KREATUR
  },

  async resolve(engine, pi, _selectedIds, _validTargets, _opts, chainCtx) {
    const gs = engine.gs;
    const treffer = fensterPasst(gs, pi, engine, chainCtx);
    if (!treffer) return;
    const { heroIdx, seite, level, name } = treffer;

    const kandidaten = partnerImDeck(engine, pi, heroIdx, level, name, seite);
    if (kandidaten.length === 0) return;

    let gewaehlt = kandidaten[0];
    if (kandidaten.length > 1) {
      const wahl = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: kandidaten.map(n => ({
          name: n, source: 'deck',
          // Varianten derselben Figur sehen in der Galerie gleich aus.
          // Das Abzeichen nennt das Anhaengsel, damit „Pawn of Kings
          // [B]" und „[W]" unterscheidbar sind (v874).
          ...(variante(n) ? { label: variante(n) } : {}),
        })),
        title: CARD_NAME,
        // KEIN `showCard` hier: in einer Galerie ist die Seitenkarte der
        // AUSLOESER, nicht die eigene Karte — Old Couple selbst steht im
        // Aktivierungs-Prompt davor (v877, Als Korrektur).
        description: `Summon a level ${level} Creature with a different name than "${name}" from your deck — with the same Hero, as an additional Action.`,
        confirmLabel: '👵👴 Summon',
        cancellable: false,
      });
      if (wahl?.cardName && kandidaten.includes(wahl.cardName)) gewaehlt = wahl.cardName;
    }

    const ps = gs.players[pi];
    // Freier Platz wird hier noch einmal ermittelt: zwischen Pruefung
    // und Aufloesung kann die Kette das Brett veraendert haben.
    // W62a/W63a (Al, 22.10.2026: „erst die geteilte Zone, sofern Alices Effekt aktiv ist, DANN die erste leere"): `beschwoerZonenFuer` — geteilte Zone
    // einer gleichnamigen Creature (Alice) vorn, dahinter die freien; Old Couple waehlt die Zone nicht selbst, also `[0]`.
    let slot = -1;
    const zielZone = engine.beschwoerZonenFuer(pi, gewaehlt, { heroIdx, seite, nurBasis: true })[0];
    if (zielZone) slot = zielZone.slotIdx;
    if (slot < 0) return;

    const genommen = await engine.deckEntnahme(ps,  gewaehlt, { source: CARD_NAME, shuffle: true });
    if (!genommen) return;

    engine._broadcastEvent('card_reveal', { cardName: gewaehlt, playerIdx: pi });
    await engine._delay(350);

    // Sperre VOR der Beschwoerung (siehe Kopfkommentar); sie bleibt, auch wenn der Partner nicht ankommt.
    ps.summonLocked = true;
    const res = await engine.summonCreatureWithHooks(gewaehlt, seite, heroIdx, slot, {
      ...(seite !== pi ? { controller: pi } : {}),   // Beschwörer = der Kontrolleur des übernommenen Heroes
      source: CARD_NAME, alsZusatzaktion: true, hookExtras: engine.deckHookExtras(),   // v1393
      _ignoreSummonLock: true,   // Z6: der Riegel steht absichtlich schon VOR der eigenen Beschwoerung
    });
    if (!res?.inst) {
      // Beschwoerung abgelehnt: die Karte gehoert zurueck ins Deck,
      // nicht in die Ablage — sie hat das Deck nie wirklich verlassen.
      engine.deckRueckgabe(genommen);   // v1393
      engine.sync();
      return;
    }

    // „You cannot summon Creatures for the rest of the turn afterwards."
    // (Riegel steht seit vor der Beschwoerung, siehe oben.)

    engine.log('old_couple', {
      player: ps.username, trigger: name, summoned: gewaehlt,
      level, hero: gs.players[seite]?.heroes?.[heroIdx]?.name,
    });
    engine.sync();
  },

  // Die CPU nimmt den ersten Kandidaten; ohne Eintrag lehnt der
  // generische Responder die nicht abbrechbare Galerie ab.
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || promptData?.type !== 'cardGallery') return undefined;
    const erste = (promptData.cards || [])[0];
    return erste ? { cardName: erste.name, source: erste.source } : undefined;
  },
};
