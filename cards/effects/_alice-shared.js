// ═══════════════════════════════════════════
//  SHARED HELPER: geteilte Support-Zonen
//  („Alice, the Transfer Student")
//
//  „Creatures with identical names in the Support Zones of a Hero you
//   control share 1 Support Zone. This effect persists even when this
//   Hero is defeated and cannot be negated."
//
//  ── DAS MODELL (Als Vorgabe 18.8.: „ein echtes Array an Creatures") ──
//  Ein Support-Platz ist im Spielstand ohnehin ein ARRAY:
//  `ps.supportZones[heldIdx][platzIdx] = [Kartenname, …Anhaengsel]`.
//  Ein Stapel legt schlicht MEHRERE Eintraege desselben Namens hinein:
//      ['Infinitely Reproducing Slime', 'Infinitely Reproducing Slime']
//  Dazu je eine eigene Instanz in `engine.cardInstances` mit demselben
//  `(heroIdx, zoneSlot)`. Die Instanz traegt HP, Counter und Status —
//  jede Kopie ist also ein vollwertiges eigenes Wesen.
//
//  ★ WARUM DAS SO WENIG KAPUTT MACHT (nachgemessen am 18.8.):
//   • Alle Leser fragen `slot[0]` nach dem NAMEN. Da alle Eintraege
//     denselben Namen tragen, bleibt jede dieser 131 Fundstellen in
//     Engine, Server und Brett-Oberflaeche richtig.
//   • Der Todespfad raeumt bereits EINE Namensnennung heraus
//     (`supSlot.indexOf(name)` + `splice(idx, 1)`, _engine.js ~28647) —
//     stirbt eine Kopie, bleibt der Stapel korrekt stehen. Es musste
//     dafuer NICHTS geaendert werden.
//   • „Freier Platz?" fragt `slot.length === 0`. Ein Stapel gilt damit
//     als BELEGT — genau richtig, er teilt sich ja EINEN Platz.
//  Was bleibt, ist die Frage „WELCHE der Kopien ist gemeint?" — und
//  genau dafuer gibt es die Instanz-Abfrage in `promptEffectTarget`.
//
//  ── WER TEILT MIT WEM ──
//  Nur IDENTISCHE Namen, nur innerhalb DESSELBEN Helden, nur auf der
//  Seite, die Alice kontrolliert (oder kontrolliert HAT).
//
//  ── „persists even when this Hero is defeated" ──
//  Ein Spielerschalter, kein Brettzustand: `ps._aliceShareActive` wird
//  gesetzt, sobald Alice ins Spiel kommt, und NIE wieder geloescht.
//  Damit uebersteht die Wirkung ihren Tod, ihre Entfernung und jede
//  Form von Negation — „cannot be negated" ist damit woertlich erfuellt,
//  ohne dass irgendein Negationspfad eine Ausnahme braeuchte.
// ═══════════════════════════════════════════

const { hatEffekt } = require('./_gained-effects-shared');
const { baseCardName } = require('./_hooks');

const ALICE_NAME = 'Alice, the Transfer Student';

/**
 * ★ W66b (Al, 23.10.2026: „Die Fantasy-Buddies sollten eine Zone mit ALLEN Fantasy Buddies teilen, unabhängig vom Spell-Namen."):
 * Inyas Fantasy Buddy Token trägt je nach Zauber Anzeige-Name und -Bild (`inst.name` = Zaubername), ist aber IMMER ein „Fantasy Buddy Token".
 * Für die Alice-Teilung („Creatures with identical names … share 1 Support Zone") zählen alle Buddys als gleichnamig: ihr Teil-Name ist dieser Name.
 */
const FANTASY_BUDDY_TEILNAME = 'Fantasy Buddy Token';

/**
 * Der Name, unter dem eine Kreatur / ein Token Zonen teilt: Instanz mit `counters._fantasyBuddyToken` → „Fantasy Buddy Token", sonst ihr Name.
 * Akzeptiert eine Instanz (bevorzugt — auch fürs Bewegen bestehender Karten) oder einen Namen. „[B]"/„[W]" zählen nicht zum Namen.
 */
function teilName(x) {
  if (x && typeof x === 'object') return x.counters && x.counters._fantasyBuddyToken ? FANTASY_BUDDY_TEILNAME : baseCardName(x.name);
  return x ? baseCardName(x) : x;
}

/**
 * Teilt `pi` seine Support-Zonen?
 *
 * ★ 18.8., Als Testbefund: „Transfer-Alices Effekt persistiert noch
 * nicht, wenn sie tot ist." Ursache war NICHT der Schalter, sondern
 * dass er nie gesetzt wurde: `armSharing` haengt an Hooks, und
 * `runHooks` verwirft Helden-Hooks, sobald `hero.hp <= 0`
 * (_engine.js ~2578). Eine Alice, die bereits tot ins Spiel kommt —
 * im Puzzle-Editor der Normalfall — bekommt ihr `onGameStart` also
 * nie zu sehen.
 *
 * Konsequenz: die Frage wird jetzt LIVE beantwortet statt sich auf
 * einen Hook zu verlassen. Steht Alice im Team, ist geteilt — egal ob
 * lebend, gefallen, eingefroren oder negiert. Genau das verlangt ihr
 * Text („persists even when this Hero is defeated and cannot be
 * negated"), und es kommt ohne jeden Ausloeser aus.
 *
 * Der Schalter bleibt trotzdem: einmal gesetzt, ueberlebt er auch,
 * wenn Alice das Brett ganz VERLAESST (nicht nur stirbt). Deshalb
 * merkt sich die Funktion das Ergebnis beim ersten Mal.
 */
function sharingActive(gs, pi) {
  const ps = gs?.players?.[pi];
  if (!ps) return false;
  // Z1 (H01-15): „a Hero YOU control" = KONTROLLE (wie `heroSideOf`: charmedBy ?? permaControlBy ?? Spalte),
  // nicht die Spalte. Ein Spieler, der Alice kontrolliert, teilt (ohne den dauerhaften Schalter zu setzen —
  // die Kontrolle kann zurueckfallen); steht Alice noch auf dem Brett, wird aber von einem ANDEREN gefuehrt,
  // teilt der alte Besitzer nicht mehr. Ist sie ganz vom Brett, entscheidet wie bisher der Schalter.
  let aliceBeiAnderen = false;
  for (let seite = 0; seite < (gs.players || []).length; seite++) {
    for (const h of (gs.players[seite]?.heroes || [])) {
      if (!hatEffekt(h, ALICE_NAME)) continue;   // auch gelernt (Dangerous Knowledge, Initiation Ritual, Pseudonia)
      const kontrolleur = h.charmedBy ?? h.permaControlBy ?? seite;
      if (kontrolleur === pi) {
        // Eigene Spalte: Schalter wie bisher — aber nur für die ECHTE Alice. Eine geliehene Gestalt (???, the Shapeshifter, True Form) oder ein gewonnener Effekt teilt, solange er da ist; den Schalter setzt und
        // räumt dort Alices eigenes Skript (`onGameStart` / `onIdentityLost`).
        if (seite === pi && h.name === ALICE_NAME && !h._shapeshiftBase && !h._formStack?.length) ps._aliceShareActive = true;
        return true;
      }
      aliceBeiAnderen = true;
    }
  }
  if (aliceBeiAnderen) return false;
  return !!ps._aliceShareActive;
}

/**
 * Schaltet die Wirkung frei. Wird von Alices eigenem Modul gerufen —
 * beim Spielstart (sie ist eine Startheldin) und beim Ins-Spiel-Kommen.
 * Bewusst ohne Gegenstueck: es gibt kein Abschalten.
 */
function armSharing(gs, pi) {
  const ps = gs?.players?.[pi];
  if (ps) ps._aliceShareActive = true;
}

/**
 * Alle Kreatur-Instanzen auf einem Platz, in Stapelreihenfolge
 * (unterste zuerst — dieselbe Reihenfolge, in der sie gelegt wurden).
 * Anhaengsel (Equipment, Attachment-Spells) sind KEINE Kreaturen und
 * bleiben draussen: sie werden ueber ihren eigenen Kartentyp erkannt.
 */
function stackAt(engine, pi, heroIdx, slotIdx, feld = pi) {
  const { hasCardType } = require('./_hooks');
  const cardDB = engine._getCardDB();
  const out = [];
  for (const inst of engine.cardInstances || []) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if ((inst.controller ?? inst.owner) !== pi) continue;
    // Styx 28.9.: Platz auf der Gegenspalte (uebernommener Held) — nur
    // die Kreaturen, die dort PHYSISCH stehen.
    if (feld !== pi && inst.owner !== feld) continue;
    // ★ Eine GELIEHENE Kreatur (Aligning Goals, Lovely Teddy, Deepsea
    // Succubus …) wechselt nur den KONTROLLEUR, sie liegt weiter auf dem
    // Brett ihres Besitzers. Ohne diese Zeile zaehlte sie am gleichen
    // Held/Slot als zweite Kreatur im Platz des Entleihers — eine
    // Scheinkopie, die sich den Platz mit seiner eigenen Kreatur teilte.
    if (feld === pi && typeof engine.physicalSide === 'function' && engine.physicalSide(inst) !== pi) continue;
    if (inst.heroIdx !== heroIdx || inst.zoneSlot !== slotIdx) continue;
    if (inst.faceDown) continue;
    if (inst._deathResolved) continue;   // besiegt: hängt nur noch bis zum Ende ihrer Todes-Zuhörer an der Zone (Cycling Demons), keine Kopie im Stapel
    const cd = engine.getEffectiveCardData?.(inst) || cardDB[inst.name];
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    out.push(inst);
  }
  return out;
}

/** Wie viele Kreaturen teilen sich diesen Platz? (0 = leer, 1 = normal) */
function stackDepth(engine, pi, heroIdx, slotIdx) {
  return stackAt(engine, pi, heroIdx, slotIdx).length;
}

/** Liegt hier ein echter Stapel (mehr als eine Kreatur)? */
function isStacked(engine, pi, heroIdx, slotIdx) {
  return stackDepth(engine, pi, heroIdx, slotIdx) > 1;
}

/**
 * Darf `cardName` zu diesem BELEGTEN Platz dazu? Nur wenn Alice wirkt
 * und dort bereits mindestens eine Kreatur GLEICHEN Namens liegt.
 */
function canShareInto(engine, pi, heroIdx, slotIdx, cardName, feld = pi) {
  const name = teilName(cardName);   // W66b: `cardName` darf auch eine Instanz sein (Fantasy Buddys zaehlen alle als Fantasy Buddy Token)
  if (!name) return false;
  if (!sharingActive(engine.gs, pi)) return false;
  // `feld` (Styx 28.9.): physische Seite des Platzes, `pi` der Beschwoerer.
  const stack = stackAt(engine, pi, heroIdx, slotIdx, feld);
  if (stack.length === 0) return false;
  if (require('./_nest-shared').nestedUnder(engine, feld, heroIdx, slotIdx)) return false;   // darunter liegt ein verdecktes Monster Nest: es taucht wieder auf und braucht den Platz
  return stack.every(i => teilName(i) === name || i.name === name);   // `i.name === name`: Rueckwaertsverstaendnis — wer den Zaubernamen eines Buddys uebergibt, trifft weiter seine eigene Zone
}

/**
 * Plaetze, auf denen `cardName` zu einer Namensgleichen dazustossen
 * darf. Ergaenzt `engine.getFreeSupportZones` um die geteilten Plaetze;
 * gleiche Form `{ heroIdx, slotIdx, label }`, dazu `shared: true` und
 * die aktuelle Stapeltiefe.
 */
function shareableSupportZones(engine, pi, cardName, opts = {}) {
  const ps = engine.gs?.players?.[pi];
  if (!ps || !sharingActive(engine.gs, pi) || !cardName) return [];
  const livingOnly = !!opts.livingHeroesOnly;
  const zones = [];
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const hero = ps.heroes[hi];
    if (livingOnly && (!hero?.name || hero.hp <= 0)) continue;
    for (let si = 0; si < require('./_hooks').kreaturZonenZahl(ps.supportZones?.[hi]); si++) {
      if (!canShareInto(engine, pi, hi, si, cardName)) continue;
      const depth = stackDepth(engine, pi, hi, si);
      const heroLabel = hero?.name
        ? (hero.hp <= 0 ? `${hero.name} (KO)` : hero.name)
        : `Column ${hi + 1}`;
      zones.push({
        heroIdx: hi, slotIdx: si, shared: true, stackDepth: depth,
        label: `${heroLabel} — Slot ${si + 1} (×${depth})`,
      });
    }
  }
  return zones;
}

/**
 * ★ W63a (Al, 22.10.2026: „es sollte immer gelten: erst die geteilte Zone, sofern Alices Effekt aktiv ist, DANN die erste leere"):
 * stellt in einer Zonenliste die GETEILTEN Eintraege (`shared: true`) VOR die freien — stabil, sonst unveraendert. Wer eine Zone selbst
 * bestimmt (kein Spielerentscheid), nimmt danach `[0]`; bei einer Spielerwahl ist die geteilte Zone die Standardvorauswahl.
 * @param {Array<{shared?: boolean}>} zones
 */
function geteiltZuerst(zones) {
  if (!Array.isArray(zones) || !zones.some(z => z && z.shared)) return zones;
  return [...zones.filter(z => z.shared), ...zones.filter(z => !z.shared)];
}

/**
 * ★ W63a (Al, 22.10.2026: „das sollte allgemein fuer alle Beschwoerungs-/Platzierungs-Effekte gelten"): ergaenzt die FREIEN Zonen eines Skripts, das
 * seine Zonenliste selbst baut (eigene Filter: Held-Zustand, Sperren, `canSummon`), um die GETEILTEN Zonen der Alice-Teilung — und stellt sie VORN.
 * Die geteilten Zonen kommen aus der zentralen Frage `engine.beschwoerZonenFuer(pi, cardName, opts)`; `filter(z)` kann sie zusaetzlich einschraenken
 * (z. B. `isCreatureSummonable` je Held). Gleiche Form wie die freien Eintraege: `{ owner, heroIdx, slotIdx, label, shared: true, stackDepth }`.
 * Ohne Alice-Teilung (oder ohne gleichnamige Creature) bleibt `frei` unveraendert.
 * @param {object} engine · @param {number} pi Beschwoerer · @param {string} cardName
 * @param {Array} frei die freien Zonen des Skripts
 * @param {object} [opts] wie `getFreeSupportZones` (Standard: `nachKontrolle: true`, `livingHeroesOnly: true`)
 * @param {(z: object) => boolean} [filter]
 */
function mitGeteilten(engine, pi, cardName, frei, opts = {}, filter = null) {
  if (!cardName) return frei;
  const geteilt = engine.beschwoerZonenFuer(pi, cardName, { nachKontrolle: true, livingHeroesOnly: true, ...opts })
    .filter(z => z.shared && (!filter || filter(z)))
    .map(z => ({ owner: z.owner ?? pi, heroIdx: z.heroIdx, slotIdx: z.slotIdx, label: z.label, shared: true, stackDepth: z.stackDepth }));
  return geteilt.length ? [...geteilt, ...frei] : frei;
}

/**
 * Beschreibt eine Instanz fuer die Auswahl-Abfrage. Genau die Angaben,
 * die Al verlangt hat: aktuelle und maximale HP, Counter, Status.
 * Reine Lesefunktion — kein Zustand wird angefasst.
 */
/**
 * Beschreibt eine Instanz fuer die Auswahl-Abfrage und fuer das Brett.
 *
 * ★ 18.8., nach Als Test: hier wird NICHTS mehr gedeutet. Frueher hat
 * diese Funktion die Counter selbst gefiltert und als rohe
 * Schluessel-Wert-Paare ausgeliefert — der Spieler sah dann „isPlacement"
 * (interne Buchhaltung) und „buffs ×[object Object]" (ein Objekt, das
 * als Zahl gerendert wurde). Beides war fuer niemanden lesbar.
 *
 * Jetzt gehen `counters` und `statuses` ROH raus, und der Client
 * zeichnet sie mit **denselben Bausteinen wie das Brett**:
 * `StatusBadges` und `BuffColumn` aus `app-shared.jsx`. Die kennen fuer
 * jeden Status und jeden Buff Symbol und ausformulierte Erklaerung,
 * blenden Buchhaltung von sich aus nicht ein und wachsen automatisch
 * mit, wenn eine neue Karte einen neuen Status einfuehrt.
 *
 * Kein Mehr an Information: dieselben rohen Counter schickt der Server
 * dem Brett laengst als `creatureCounters`.
 */
function describeInstance(engine, inst) {
  const cd = engine.getEffectiveCardData?.(inst) || engine._getCardDB()[inst.name];
  // ★ HP einer Kreatur liegt in den COUNTERN, nicht als Feld auf der
  // Instanz: `counters.currentHp` und `counters.maxHp`, jeweils mit
  // dem gedruckten Wert als Rueckfall (so rechnet auch die Engine,
  // z.B. _engine.js ~28606). Ein `inst.hp` gibt es nicht — beim
  // Bauen dieser Funktion zuerst genau danach gegriffen und im Repro
  // als `undefined` aufgefallen.
  const maxHp = inst.counters?.maxHp ?? cd?.hp ?? null;
  const hp = inst.counters?.currentHp ?? maxHp;
  return {
    instId: inst.id,
    name: inst.name,
    hp,
    maxHp,
    counters: { ...(inst.counters || {}) },
    statuses: { ...(inst.statuses || {}) },
    summonedThisTurn: inst.turnPlayed === engine.gs.turn,
  };
}

/**
 * ★ Zielwahl mit mehreren Zielen (4.12.2026, Als Wunsch zu Book of Doom): schon BEIM Waehlen der Ziele einzelne Kopien eines Stapels anklicken.
 *
 * `kopienZieleAnbieten` haengt fuer jedes Kreaturen-Platzziel mit Stapel (2+ Kopien) je Kopie ein eigenes Ziel an:
 * ID `<Platz-ID>~<Instanz-ID>`, `_stapelKopie: true`, `_stapelBasis: <Platz-ID>`, `cardInstance` = diese Kopie. Der Client erkennt die Kopien an
 * `_stapelBasis` und zeigt beim Klick auf den Platz eine Liste zum An-/Abwaehlen; alle Auswahlregeln (maxTotal, uniqueBy, Kosten je Ziel …)
 * gelten fuer jede Kopie wie fuer jedes andere Ziel. Nur fuer Menschen (die CPU plant je Platz) und nur, wenn mehr als ein Ziel waehlbar ist
 * (sonst bleibt es bei der bisherigen Rueckfrage nach der Bestaetigung).
 * Der Aufrufer ruft es VOR den Sperr-Markierungen (`ineligible`, Entfernen unwaehlbarer Ziele), damit jede Kopie ihren eigenen Schutz bekommt.
 */
function kopienZieleAnbieten(engine, validTargets, waehler, config = {}) {
  if (!Array.isArray(validTargets) || validTargets.length === 0) return validTargets;
  if (typeof waehler !== 'number' || engine.isCpuPlayer?.(waehler) || engine._inMctsSim || engine._fastMode) return validTargets;
  const max = config?.maxTotal ?? config?.selectCount ?? config?.maxSelect;
  if (max === 1 || config?.autoConfirm) return validTargets;
  const zusatz = [];
  for (const t of validTargets) {
    if (!t || t.type !== 'equip' || t._stapelKopie || t._erlaubteInstanzen || t._eigeneStapelWahl || t._platzWahl) continue;
    const inst = t.cardInstance || t._cardInstance;
    if (!inst || inst.zone !== 'support' || t.heroIdx == null || t.slotIdx == null) continue;
    const seite = inst.controller ?? inst.owner;
    const stapel = stackAt(engine, seite, t.heroIdx, t.slotIdx, t.owner ?? seite);
    if (stapel.length < 2 || !stapel.includes(inst)) continue;
    for (const k of stapel) {
      const kopie = { ...t, id: `${t.id}~${k.id}`, cardName: k.name, _stapelKopie: true, _stapelBasis: t.id };
      if (t.cardInstance) kopie.cardInstance = k;
      if (t._cardInstance || !t.cardInstance) kopie._cardInstance = k;
      delete kopie.ineligible;   // eigener Schutz je Kopie (s. o.)
      zusatz.push(kopie);
    }
  }
  validTargets.push(...zusatz);
  return validTargets;
}

/** Alle Creatures, für die das Platzziel `t` steht: die Kopien eines Alice-Stapels, sonst nur seine eigene Instanz. */
function kopienVon(engine, t) {
  const inst = t?.cardInstance || t?._cardInstance;
  if (!inst || t.type !== 'equip' || inst.zone !== 'support') return inst ? [inst] : [];
  const seite = inst.controller ?? inst.owner;
  const stapel = stackAt(engine, seite, t.heroIdx, t.slotIdx, t.owner ?? seite);
  return stapel.includes(inst) ? stapel : [inst];
}

/**
 * Schränkt ein Platzziel auf die Kopien ein, die `erlaubt(inst)` erfüllen („another Creature", „not chosen yet"): jede Kopie ist eine eigene Creature, das Ziel fällt also erst weg, wenn KEINE
 * mehr passt (Rückgabe false). Bleiben nur einige, zeigt `cardInstance` auf die erste davon und `_erlaubteInstanzen` begrenzt die Rückfrage „welche Kopie?".
 */
function nurKopien(engine, t, erlaubt) {
  const alle = kopienVon(engine, t);
  const ok = alle.filter(erlaubt);
  if (ok.length === 0) return false;
  if (ok.length < alle.length) {
    if (t.cardInstance) t.cardInstance = ok[0];
    if (t._cardInstance || !t.cardInstance) t._cardInstance = ok[0];
    t.cardName = ok[0].name;
    t._erlaubteInstanzen = ok.map(i => i.id);
  }
  return true;
}

/** Wie viele Ziele stecken in der Liste, wenn `waehler` Kopien einzeln anklicken darf (`kopienZieleAnbieten`: nur Menschen)? */
function zielZahlMitKopien(engine, targets, waehler) {
  if (typeof waehler !== 'number' || engine.isCpuPlayer?.(waehler) || engine._inMctsSim || engine._fastMode) return targets.length;
  return targets.reduce((n, t) => n + (t?.type === 'equip' && !t._erlaubteInstanzen ? Math.max(1, kopienVon(engine, t).length) : 1), 0);
}

/**
 * Gegenstueck nach der Bestaetigung: gewaehlte Kopien werden wieder „normale" Ziele. Die ERSTE Kopie eines Platzes wird zum Platz-Ziel selbst
 * (`cardInstance` = diese Kopie, gemerkt fuer `stapelWahlFuer`), damit auch Skripte, die die Ids gegen ihre EIGENE Zielliste aufloesen, den Platz
 * finden; jede weitere Kopie bleibt ein eigenes Ziel (`<Platz>~<Instanz>`). Nicht gewaehlte Kopien verschwinden aus `validTargets`. Gibt die neue
 * Id-Liste zurueck (`ids` bleibt unveraendert).
 */
function kopienZieleAufloesen(engine, validTargets, ids) {
  if (!Array.isArray(validTargets) || !validTargets.some(t => t?._stapelKopie)) return ids;
  const gewaehlt = new Set(Array.isArray(ids) ? ids : []);
  const raus = new Set();
  const neu = [];
  const basisBelegt = new Set();
  for (const id of (Array.isArray(ids) ? ids : [])) {
    const t = validTargets.find(v => v && v.id === id);
    if (!t?._stapelKopie) { neu.push(id); continue; }
    const basis = validTargets.find(v => v && v.id === t._stapelBasis && !v._stapelKopie);
    const kInst = t.cardInstance || t._cardInstance;
    // Platz-Ziel UND Kopien gewaehlt (veralteter Client): dieselbe Kopie nicht doppelt treffen.
    if (basis && gewaehlt.has(basis.id) && (basis.cardInstance || basis._cardInstance) === kInst) { raus.add(id); continue; }
    if (basis && !gewaehlt.has(basis.id) && !basisBelegt.has(basis.id)) {
      basisBelegt.add(basis.id);
      if (basis.cardInstance) basis.cardInstance = kInst;
      if (basis._cardInstance || !basis.cardInstance) basis._cardInstance = kInst;
      basis.cardName = kInst?.name || basis.cardName;
      basis._stapelFest = true;   // `_disambiguateStackedTargets` fragt nicht mehr nach
      engine._merkeStapelWahl?.(basis);
      raus.add(id);
      neu.push(basis.id);
      continue;
    }
    t._stapelFest = true;
    engine._merkeStapelWahl?.(t);
    neu.push(id);
  }
  for (let i = validTargets.length - 1; i >= 0; i--) {
    const t = validTargets[i];
    if (t?._stapelKopie && (raus.has(t.id) || !gewaehlt.has(t.id))) validTargets.splice(i, 1);
  }
  return Array.isArray(ids) ? neu : ids;   // Abbruch (`null`) bleibt Abbruch
}

/**
 * ★ W63a — erster Platz auf EINEM bestimmten Helden (Brettseite `feld`, auch ein seitenfremd kontrollierter Held), ohne Held-/Kontrollfilter der
 * Zonenlisten: erst (Alice-Teilung des Beschwoerers `sharer`) die Zone einer GLEICHNAMIGEN Creature, DANN die erste leere. -1 = kein Platz.
 */
function ersterPlatzAufHeld(engine, feld, heroIdx, cardName, sharer = feld) {
  const zonen = engine.gs.players[feld]?.supportZones?.[heroIdx] || [];
  if (engine.isSupportZoneLocked(feld, heroIdx, { cardName, via: 'place' })) return -1;   // Tri Fecta, Bonded Companion …: diese Spalte nimmt die Karte nicht auf
  if (cardName) for (let si = 0; si < require('./_hooks').kreaturZonenZahl(zonen); si++) {
    if ((zonen[si] || []).length > 0 && canShareInto(engine, sharer, heroIdx, si, cardName, feld)) return si;
  }
  const anzahl = Math.max(3, zonen.length);
  for (let si = 0; si < anzahl; si++) if (!zonen[si] || zonen[si].length === 0) return si;
  return -1;
}

/**
 * ★ Al 18.12.2026 (Randfälle der Alice-Teilung): Landeplatz nach einem Kettenfenster für einen GEHALTENEN Platz (Bounce-/Opfer-Tausch,
 * Drachen-Opfer). Ist der gehaltene Platz frei oder hält er nur Gleichnamige, die `sharer` teilt, bleibt es dabei; sonst wie `ersterPlatzAufHeld`
 * (erst eine geteilte Zone desselben Helden, dann die erste leere). -1 = kein Platz. Eintragen danach mit `engine.zoneEintragen` (stapelt).
 */
function ausweichPlatz(engine, feld, heroIdx, gehalten, cardName, sharer = feld, nurHier = false) {
  const zonen = engine.gs.players[feld]?.supportZones?.[heroIdx] || [];
  if (Number.isInteger(gehalten) && gehalten >= 0) {
    if ((zonen[gehalten] || []).length === 0) return gehalten;
    if (cardName && canShareInto(engine, sharer, heroIdx, gehalten, cardName, feld)) return gehalten;
  }
  if (nurHier) return -1;   // „into the same Support Zone": nie in eine andere (Spielgestalter 25.12.2026)
  return ersterPlatzAufHeld(engine, feld, heroIdx, cardName, sharer);
}

module.exports = {
  ALICE_NAME,
  ausweichPlatz,
  FANTASY_BUDDY_TEILNAME,
  teilName,
  ersterPlatzAufHeld,
  sharingActive,
  armSharing,
  stackAt,
  kopienZieleAnbieten,
  kopienVon, nurKopien, zielZahlMitKopien,
  kopienZieleAufloesen,
  stackDepth,
  isStacked,
  canShareInto,
  shareableSupportZones,
  geteiltZuerst,
  mitGeteilten,
  describeInstance,
};
