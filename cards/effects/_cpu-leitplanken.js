// ═══════════════════════════════════════════
//  PIXEL PARTIES — CPU-LEITPLANKEN (Deck-/Archetyp-Regeln)
//
//  Harte Spielregeln der CPU für komplizierte Decks, die NICHT an einer
//  einzelnen Karte hängen (dafür gibt es `cpuMeta.forcePlay`,
//  `cpuPlayVeto`, `cpuResponse` im Kartenskript), sondern am Spielplan
//  eines ganzen Decks: Reihenfolge im Zug, Wahl aus welchem Stapel bezahlt
//  wird, Paritäten über mehrere Karten hinweg.
//
//  Jede Leitplanke ist ein eigener Baustein `_leitplanke-<name>.js` und
//  steht unten in LEITPLANKEN. Das Gehirn (`_cpu.js`) fragt nur diesen
//  Verteiler; es kennt weder Deck- noch Kartennamen.
//
//  ★ OFFENE CPU-LÜCKEN — VOR DEM BAUEN LESEN: Karten, die die CPU noch nicht (richtig)
//  bedient, tragen im Skript `cpuLuecke: '<was fehlt>'` (Liste: `grep -l cpuLuecke
//  cards/effects/*.js`). Nennt eine Leitplanke eine solche Karte, muss sie die Lücke
//  behandeln und die Karte in `behandelt: ['<Kartenname>']` eintragen —
//  `test/cpu-luecken.test.js` schlägt sonst fehl und nennt, was fehlt.
//  Talismans of Fate: die CPU plant außerdem ihre HANDKARTENZAHL nicht (jeder Talisman
//  wirkt nur bei einer bestimmten Zahl) — das ist Sache der Deck-Leitplanke.
//
//  Vertrag einer Leitplanke (alle Funktionen außer `name`/`gilt` optional):
//    name                               Kurzname (Log, Abschalter)
//    gilt(engine, pi) → bool            Spielt Spieler `pi` dieses Deck? Wird
//                                       je Partie und Spieler gemerkt — die
//                                       Deck-Zusammensetzung ändert sich nicht.
//    antwort(engine, pi, promptData)    Antwort auf einen generischen Prompt
//                                       (`promptGeneric`), `undefined` = keine.
//                                       Greift VOR dem `cpuResponse` der Karte.
//    beansprucht(engine, pi, promptData) → bool
//                                       Die Antwort steht fest: der MCTS-Plan
//                                       darf den Prompt nicht beantworten (sonst
//                                       wählt die Suche z. B. den Stapel neu).
//    veto(engine, pi, aktion) → bool    „Jetzt nicht" für eine Aktion der CPU.
//    vorrang(engine, pi, aktion) → Zahl „Jetzt unbedingt": > 0 zieht die Aktion
//                                       vor das Ranking bzw. am Wert-Gate vorbei
//                                       (wie `cpuMeta.forcePlay`, größer = früher).
//    ziel(engine, pi, {validTargets, config}) → [ids] | undefined
//                                       Zielwahl der CPU (`promptEffectTarget`, z. B. Schadens-
//                                       ziele) — VOR dem `cpuResponse('effectTarget')` der Karte
//                                       und vor dem MCTS-Plan.
//    handwert(engine, pi, name) → Zahl  Wert der Handkarte `name` für Spieler `pi`
//                                       im Evaluator (ersetzt die Schätzung des
//                                       Gehirns, negativ = Last), `undefined` = keine
//                                       Meinung. Gilt für JEDE Seite, deren Leitplanke
//                                       aktiv ist — auch für die Hand des Gegners.
//    abwurfWert(engine, pi, name, promptData) → Zahl
//                                       Zuschlag auf den Abwurf-Preis der Handkarte `name` im
//                                       Abwurf-Bewerter (`forceDiscard…`, auch Monia/Heinz-Kosten):
//                                       negativ = zuerst abwerfen, positiv = behalten. Der gelernte
//                                       Evaluator-Verlust bleibt Teil der Rechnung (kein Zwang).
//    zielAnpassen(engine, pi, {validTargets, config}, picked) → [ids] | undefined
//                                       Korrektur der FERTIGEN Zielwahl (nach Karte, Plan, Prior),
//                                       z. B. eine erzwungene Wahl eigener Ziele (Gathering Storm).
//    bewertung(engine, pi) → Zahl       Zuschlag auf die Stellung von `pi` im Evaluator (`evaluateState`;
//                                       der Zuschlag des Gegners zählt gegen uns). Nur kleine, weiche Anreize.
//    mulligan(engine, pi, hand) → 'mulligan' | 'keep' | undefined
//                                       Starthand-Entscheidung (`shouldMulliganStartingHand`), vor dem
//                                       Helden-Rat (`cpuMulliganAdvice`) und dem Profil-Score.
//    rutschen(engine, pi, { phase, offen }) → { instId, heroIdx } | undefined
//                                       Nächste Bewegung der Slippery Creatures (Zugbeginn, Slippery Ice): welche
//                                       Creature in welche Spalte (`_slippery-shared.js`, vor der MCTS-Wahl).
//    jokerPlatz(engine, pi, { cardName, heroIdx, kandidaten }) → Kandidat | undefined
//                                       Welche Ability verstärkt eine Joker-Ability (Performance) auf diesem Helden? (`resolveAbilityPlace`)
//    gerryAntwort(engine, pi, promptData)
//                                       Antwort auf einen per Gerrymander umgeleiteten Prompt (wir wählen
//                                       FÜR den Gegner), vor dem `cpuGerrymanderResponse` der Karte.
//
//  `aktion` = { art, cardName, heroIdx?, inst? } mit `art`:
//    'karte'          Spell/Attack/Creature aus der Hand (Action Phase und
//                     Zusatzaktionen), zusätzlich `cardType`, `zusatz` (bool)
//                     und bei Zusatz-Beschwörungen `zoneSlot` (Zielplatz; besetzt = Tausch)
//                     — auch Abilities, die die Action kosten (Adventurousness): `cardType` 'AbilityAction'
//    'artefakt'       Artefakt aus der Hand (Main Phase); `vorrang` > 0 zieht es in der Reihenfolge vor
//                     und am Wert-Gate vorbei (bei vorübergehenden Wiederbelebungen, Golden Ankh, auch an `cpuShouldPlay`)
//    'kreaturEffekt'  aktiver Effekt einer eigenen Kreatur (`inst`)
//    'heldEffekt'     Helden-Effekt (`heroIdx`)
//    'trank'          Trank aus der Hand (Main Phase); `vorrang` > 0 sortiert die Reihenfolge und hebt das Wert-Gate auf
//    'faehigkeit'     frei aktivierbare Fähigkeit (`heroIdx`, Main Phase); `vorrang` > 0 hebt das Wert-Gate auf
//    'faehigkeitAnlegen'  Ability aus der Hand an Held `heroIdx` anlegen (Main Phase); `vorrang` > 0 nimmt auch Anlegeschaden in Kauf, den die Bewertung nicht lohnend findet (Performance auf Leadership)
//    'ueberraschung'  verdeckte Surprise bei Held `heroIdx` setzen (je Held; `placeSurprises`); `vorrang` > 0 legt sie auch zu einem Helden, der sie noch nicht benutzen kann
//    'areaEffekt'     Effekt einer liegenden Area (`veto`; `vorrang` > 0 hebt das Wert-Gate auf)
//    'ausruesten'     Equipment-Artefakt an Held `heroIdx` (nur `veto`, je Held; `pickHeroForEquip`)
//    'ausruestungsEffekt'  aktiver Effekt eines Equipments auf Held `heroIdx` (`veto`; `vorrang` > 0 geht auch an `cpuCanActivateEquip` der Karte vorbei)
//    'heldEffektPflicht'  nur `vorrang`: wie 'heldEffekt', geht aber auch an `cpuShouldUseHeroEffect` und dem Zähler-Lernkanal vorbei (Waflav: Abstieg, 3 Karten)
//    'handEffekt'     Effekt einer Handkarte (`handActivatedEffect`, Stormkissed Waflav abwerfen): `veto`; `vorrang` > 0 hebt `cpuShouldHandActivate` und das Wert-Gate auf
//    'aufstieg'       Ascended Hero `cardName` auf Held `heroIdx`: `vorrang` > 0 steigt schon in der laufenden Main Phase auf (nur Formen, die den Zug nicht beenden); `veto` auch am Zugende
//    'heldAktion'     Helden-Effekt, der die Aktion kostet (Timeless King Zi): `vorrang` > 0 in der Action Phase an die Spitze, `veto` nimmt ihn aus der Auswahl
//    'kreaturAktion'  nur `vorrang`: Creature-Effekt, der die AKTION kostet (The Spawn Mother zurück auf die Hand, `inst`) — ohne Vorrang bietet die CPU ihn nicht an
//    'form'           nur `vorrang`: Helden-Form aus der Hand auflegen (`plainHeroForm`, z. B. Tri Ad auf Tri Fecta), VOR den Brett-Effekten der
//                     Main Phase — ohne Vorrang legt die CPU solche Formen nicht
//    'heldEffektZugschluss'  nur `vorrang`: Helden-Effekt, der im Zugschluss (nach Main Phase 2) noch einmal
//                     versucht wird (`engine._cpuZugSchluss` = Runde; Vetos der Leitplanke heben sich dort auf)
//
//  Vetos und Vorränge wirken im echten Zug UND in den MCTS-Rollouts, damit
//  die Simulation dieselbe Reihenfolge spielt wie der echte Zug. Prompt-
//  Antworten ebenso. `PP_LEITPLANKEN_AUS=1` schaltet alles ab (A/B-Messung),
//  `PP_LEITPLANKEN_AUS=guardian-beasts,…` einzelne Leitplanken. `PP_LEITPLANKEN_AB=name` (nur Trainingsläufe, Spiegel): eine Seite mit, eine ohne.
// ═══════════════════════════════════════════

'use strict';

const LEITPLANKEN = [
  require('./_leitplanke-schatzhoehle'),
  require('./_leitplanke-guardian-beasts'),
  require('./_leitplanke-kristalle'),
  require('./_leitplanke-cute-aufbau'),   // vor cute-phoenix: Monia nie für Bird, Zonen, Forceful Revival
  require('./_leitplanke-cute-phoenix'),
  require('./_leitplanke-elven'),   // vor elven-leader: Mayas HP nach Lage
  require('./_leitplanke-elven-leader'),
  require('./_leitplanke-cosmic-observer'),
  require('./_leitplanke-cosmic-depths'),
  require('./_leitplanke-dark-deepsea-god'),
  require('./_leitplanke-deepsea'),
  require('./_leitplanke-debt-o-tron'),
  require('./_leitplanke-brand'),
  require('./_leitplanke-inferno'),
  require('./_leitplanke-blackport'),
  require('./_leitplanke-waflav'),
  require('./_leitplanke-rebelliokai'),
  require('./_leitplanke-chaosdiamond'),
  require('./_leitplanke-bomblebee'),
  require('./_leitplanke-king-zi'),
  require('./_leitplanke-beato'),
  require('./_leitplanke-gigantisaur'),
  require('./_leitplanke-greatmaw'),
  require('./_leitplanke-slippery'),
  require('./_leitplanke-soulshards'),
  require('./_leitplanke-opferdemons'),
  require('./_leitplanke-loyals'),
  require('./_leitplanke-skeletons'),
  require('./_leitplanke-divinity'),
  require('./_leitplanke-spiders'),
  require('./_leitplanke-hoellentor'),
  require('./_leitplanke-toras'),
  require('./_leitplanke-idej'),
  require('./_leitplanke-steamdwarfs'),
  require('./_leitplanke-klaus'),
  require('./_leitplanke-stellan'),
  require('./_leitplanke-pollution'),
  require('./_leitplanke-sparkfly'),
  require('./_leitplanke-hellfire'),
];

let _abschalter = null;
function abgeschaltet(name) {
  if (_abschalter === null) {
    const roh = (process.env.PP_LEITPLANKEN_AUS || '').trim();
    _abschalter = roh === '1' ? true : new Set(roh.split(',').map(s => s.trim()).filter(Boolean));
  }
  return _abschalter === true || _abschalter.has(name);
}

/** Die Leitplanken, die für Spieler `pi` gelten (je Partie gemerkt). */
function aktive(engine, pi) {
  if (!engine || pi == null || pi < 0) return [];
  let merk = engine._leitplankenAktiv;
  if (!merk) { merk = []; engine._leitplankenAktiv = merk; }
  if (merk[pi]) return merk[pi];
  const liste = [];
  for (const lp of LEITPLANKEN) {
    if (abgeschaltet(lp.name)) continue;
    if (engine._leitplankenNurSeite && engine._leitplankenNurSeite.seite !== pi && engine._leitplankenNurSeite.namen.includes(lp.name)) continue;   // Spiegelmessung
    let ok = false;
    try { ok = !!lp.gilt(engine, pi); } catch { ok = false; }
    if (ok) liste.push(lp);
  }
  // Erst merken, wenn die Partie wirklich läuft (Decks verteilt) — eine
  // Abfrage vor dem Aufbau sähe leere Stapel.
  const ps = engine.gs?.players?.[pi];
  if (ps && ((ps.mainDeck || []).length + (ps.hand || []).length) > 0) merk[pi] = liste;
  return liste;
}

function antwort(engine, pi, promptData) {
  for (const lp of aktive(engine, pi)) {
    if (typeof lp.antwort !== 'function') continue;
    try {
      const a = lp.antwort(engine, pi, promptData);
      if (a !== undefined) return a;
    } catch (err) { console.error(`[leitplanke ${lp.name}] antwort:`, err.message); }
  }
  return undefined;
}

function beansprucht(engine, pi, promptData) {
  for (const lp of aktive(engine, pi)) {
    if (typeof lp.beansprucht !== 'function') continue;
    try { if (lp.beansprucht(engine, pi, promptData)) return true; } catch { /* keine Beanspruchung */ }
  }
  return false;
}

/** Name der Leitplanke, die die Aktion verbietet, sonst `null`. */
function veto(engine, pi, aktion) {
  for (const lp of aktive(engine, pi)) {
    if (typeof lp.veto !== 'function') continue;
    try { if (lp.veto(engine, pi, aktion)) return lp.name; } catch { /* kein Veto */ }
  }
  return null;
}

function vorrang(engine, pi, aktion) {
  let best = 0;
  for (const lp of aktive(engine, pi)) {
    if (typeof lp.vorrang !== 'function') continue;
    try {
      const v = lp.vorrang(engine, pi, aktion);
      const n = v === true ? 1 : (Number.isFinite(v) && v > 0 ? v : 0);
      if (n > best) best = n;
    } catch { /* kein Vorrang */ }
  }
  return best;
}

/** Handkartenwert einer Leitplanke für den Evaluator, sonst `undefined`. */
function handwert(engine, pi, cardName) {
  for (const lp of aktive(engine, pi)) {
    if (typeof lp.handwert !== 'function') continue;
    try {
      const v = lp.handwert(engine, pi, cardName);
      if (Number.isFinite(v)) return v;
    } catch { /* keine Meinung */ }
  }
  return undefined;
}

/** Zielwahl einer Leitplanke (Liste von Ziel-IDs), sonst `undefined`. */
function ziel(engine, pi, payload) {
  for (const lp of aktive(engine, pi)) {
    if (typeof lp.ziel !== 'function') continue;
    try {
      const z = lp.ziel(engine, pi, payload);
      if (Array.isArray(z)) return z;
    } catch (err) { console.error(`[leitplanke ${lp.name}] ziel:`, err.message); }
  }
  return undefined;
}

/** Summe der Abwurf-Zuschläge aller aktiven Leitplanken (0 = keine Meinung). */
function abwurfWert(engine, pi, cardName, promptData) {
  let summe = 0;
  for (const lp of aktive(engine, pi)) {
    if (typeof lp.abwurfWert !== 'function') continue;
    try {
      const v = lp.abwurfWert(engine, pi, cardName, promptData);
      if (Number.isFinite(v)) summe += v;
    } catch { /* keine Meinung */ }
  }
  return summe;
}

/** Stapel, auf den eine Joker-Ability (Performance) bei diesem Helden gehört: einer der `kandidaten` ({ zoneSlot, supportSlot }) oder `undefined`. */
function jokerPlatz(engine, pi, info) {
  for (const lp of aktive(engine, pi)) {
    if (typeof lp.jokerPlatz !== 'function') continue;
    try {
      const k = lp.jokerPlatz(engine, pi, info);
      if (k && info.kandidaten.includes(k)) return k;
    } catch (err) { console.error(`[leitplanke ${lp.name}] jokerPlatz:`, err.message); }
  }
  return undefined;
}

/** Korrigierte Zielwahl einer Leitplanke, sonst `undefined` (Wahl bleibt). */
function zielAnpassen(engine, pi, payload, picked) {
  for (const lp of aktive(engine, pi)) {
    if (typeof lp.zielAnpassen !== 'function') continue;
    try {
      const z = lp.zielAnpassen(engine, pi, payload, picked);
      if (Array.isArray(z)) return z;
    } catch (err) { console.error(`[leitplanke ${lp.name}] zielAnpassen:`, err.message); }
  }
  return undefined;
}

/** Summe der Stellungs-Zuschläge aller aktiven Leitplanken von `pi` (0 = keiner). */
function bewertung(engine, pi) {
  let summe = 0;
  for (const lp of aktive(engine, pi)) {
    if (typeof lp.bewertung !== 'function') continue;
    try {
      const v = lp.bewertung(engine, pi);
      if (Number.isFinite(v)) summe += v;
    } catch { /* keine Meinung */ }
  }
  return summe;
}

/** Starthand: 'mulligan' | 'keep' der ersten Leitplanke mit Meinung, sonst `undefined`. */
function mulligan(engine, pi, hand) {
  for (const lp of aktive(engine, pi)) {
    if (typeof lp.mulligan !== 'function') continue;
    try {
      const m = lp.mulligan(engine, pi, hand);
      if (m === 'mulligan' || m === 'keep') return m;
    } catch (err) { console.error(`[leitplanke ${lp.name}] mulligan:`, err.message); }
  }
  return undefined;
}

/** Antwort auf einen Gerrymander-umgeleiteten Prompt (wir wählen für den Gegner), sonst `undefined`. */
function gerryAntwort(engine, pi, promptData) {
  for (const lp of aktive(engine, pi)) {
    if (typeof lp.gerryAntwort !== 'function') continue;
    try {
      const a = lp.gerryAntwort(engine, pi, promptData);
      if (a !== undefined) return a;
    } catch (err) { console.error(`[leitplanke ${lp.name}] gerryAntwort:`, err.message); }
  }
  return undefined;
}

/** Nächste Rutsch-Bewegung einer Leitplanke ({ instId, heroIdx }), sonst `undefined`. */
function rutschen(engine, pi, info) {
  for (const lp of aktive(engine, pi)) {
    if (typeof lp.rutschen !== 'function') continue;
    try {
      const r = lp.rutschen(engine, pi, info);
      if (r) return r;
    } catch (err) { console.error(`[leitplanke ${lp.name}] rutschen:`, err.message); }
  }
  return undefined;
}

module.exports = { jokerPlatz, rutschen, aktive, antwort, mulligan, gerryAntwort, beansprucht, veto, vorrang, handwert, ziel, abwurfWert, zielAnpassen, bewertung, LEITPLANKEN };
