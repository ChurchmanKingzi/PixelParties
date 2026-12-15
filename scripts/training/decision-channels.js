'use strict';
// ═══════════════════════════════════════════════════════════════════
//  DIE ENTSCHEIDUNGSFORMEN (1-6, dazu Form 7: Area-Abraeumung, Form 8: Ability-Wertigkeit)
//
//  Lernt aus dem generischen `decisions`-Kanal (cards/effects/
//  _decision-log.js). Eine eigene Datei, weil train-deck-profile.js mit
//  3300 Zeilen ohnehin an der Grenze ist und diese sechs Formen eine in
//  sich geschlossene Einheit bilden.
//
//  ── WARUM SECHS UND NICHT EINE ────────────────────────────────────
//  Der alte Recorder kannte nur EINE Form: 》Karte X wurde gespielt《.
//  Der neue Kanal erfasst Entscheidungen, und die haben verschiedene
//  GESTALT. Eine Gestalt falsch zu behandeln ist nicht nur ungenau,
//  sondern schaedlich:
//
//   1. SCHMAL/BINAER (》you may《, 612 von 1404 Karten) → PRO KARTE.
//      Niemals ueber Karten mitteln: verschiedene optionale Trigger
//      desselben Decks haben gegenlaeufige Regeln, ein Mittelwert zieht
//      den fast immer schlechten Trigger Richtung 》meistens ja《.
//      Grundrate plus bedingte Deltas, jeder Faktor EINZELN mit
//      Welch-t-Gate, ADDITIV statt gekreuzt.
//   2. BREIT/KATEGORISCH (Zielwahl) → ueber die ABSICHT buendeln.
//      Pro Karte zerfasern die Beobachtungen ueber Seite x Art x Reihe
//      x Position zu nichts. 》Heilung geht auf niedrige HP《 gilt
//      kartenuebergreifend; die kartenspezifische Abweichung kommt
//      obendrauf.
//   3. ORDINAL (》wie viel《, 130 Karten) → als STUFE lernen, nicht als
//      Kategorie. Bei 》entferne 1-5 Counter《 sind die Optionen
//      geordnet; sie als fuenf unabhaengige Kategorien zu behandeln
//      verschenkt die ganze Struktur und braucht fuenfmal so viele
//      Belege.
//   4. ADVERSARIELLE MENGENWAHL (Magic Lamp, Timeless King Zi) → die
//      Bewertungseinheit ist nicht die einzelne Karte, sondern was nach
//      der GEGENWAHL uebrig bleibt. Gelernt wird trotzdem der
//      Angebotswert je Quelle→Karte; die Aggregation (Paar-Boden vs
//      Einzel-Boden) sitzt in der Laufzeit.
//   5. OFFENE POOLWAHL (Crestina: 3 aus 1405, Omikron: 1 aus allen
//      Creatures) → NUR ueber KARTENMERKMALE lernbar, nie ueber
//      Identitaet. Bei 1405 Kandidaten sieht der Lerner jede einzelne
//      Karte hoechstens eine Handvoll Mal.
//   6. VERZOEGERTE BEWERTUNG (172 Karten mit Zeitfenster) → das
//      Ergebnis steht erst nach dem Gegenzug fest. Der Recorder traegt
//      es als `r.dEval` nach; hier wird es dem Sofort-Delta VORGEZOGEN.
//
//   7. AREA-ABRAEUMUNG (eigene UND gegnerische Areas) → Einheit ist das
//      Paar (Entscheidung x angebotene Area); Identitaet je Seite plus
//      additive Lage-Tags (Passung zum Gegner, andere Area auf der Hand,
//      Karten, die auf Abraeumen reagieren). Siehe FORM 7 unten und
//      cards/effects/_area-removal-shared.js.
//
//  10. METAMORPHOSIS OF SERKET (》wann lohnt sich das Opfer eines Helden?《) →
//      Einheit ist das Paar (Entscheidung x angebotene Creature) gegen 》nicht gespielt《; Identitaet je
//      Creature plus additive Tags (Opfer: Held, Abilities, Laehmung, Helden-Effekt benutzt; Lage: Brett,
//      Gegner; Creature: Herkunft, Wirkung, Stufe, Kopien). Siehe FORM 10 unten und
//      cards/effects/_serket-learn-shared.js.
//
//   9. HELD ALS KREATUR (Hulijing: 》verwandeln – und in WELCHE Kreatur aus
//      Hand oder Deck?《) → Einheit ist das Paar (Entscheidung x angebotene
//      Kreatur) gegen 》nichts aufgelegt《; Identitaet je Held plus additive
//      Merkmals-/Lage-Tags (Herkunft, Wirkung, Stufe, HP-Verhaeltnis, Brett).
//      Siehe FORM 9 unten und cards/effects/_hero-creature-learn-shared.js.
//
//  ── EIN ENTWURFSGEWINN, DER BETONT GEHOERT ────────────────────────
//  Die ZUSTANDS-TAGS werden HIER abgeleitet, nicht beim Aufzeichnen.
//  Der Recorder schreibt den rohen Zustand (`z`: Zug, Phase, lebende
//  Helden, HP, Hand, Deck, Gold). Damit sind Schwellen, Stufen und neue
//  Faktoren jederzeit ohne neue Spiele aenderbar — im Gegensatz zu den
//  Alt-Kanaelen, deren Tags beim Spielen festgeschrieben wurden und wo
//  jede Nacheichung einen kompletten Sammellauf kostet.
// ═══════════════════════════════════════════════════════════════════

// Beide Arme brauchen Belege — ohne Kontrastgruppe ist jeder Lift 0.
const MIN_ARM = 12;
// Welch-t. Strenger als CASTER_T_MIN 2.0, weil eine falsche
// Nicht-Feuern-Regel den feuernden Arm der naechsten Iteration
// abwuergt und sich damit selbst bestaetigt.
const T_MIN = 2.5;
// Schrumpfung auf den kleineren Arm.
const SHRINK_K = 60;
// Praevalenzband: ein Tag auf fast jeder Zeile misst den Mittelwert,
// nicht die Lage — und der Prior SUMMIERT ihn doppelt.
const PREV_LO = 0.10, PREV_HI = 0.90;
// Ab dieser Angebotsgroesse ist Identitaet nicht mehr lernbar → Form 5.
const POOL_MIN = 40;
// Skala und Clamp der exportierten Punkte.
const SCALE = 120, LIMIT = 20;

// ── Werkzeug ───────────────────────────────────────────────────────

const areaShared = require('../../cards/effects/_area-removal-shared.js');

const mittel = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
const varianz = (a, m) => (a.length > 1
  ? a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1) : 0);

/**
 * Welch-Kontrast zweier Arme. Liefert null, wenn zu duenn oder nicht
 * signifikant — sonst den geschrumpften, geklemmten Punktwert.
 *
 * Das ist die EINE Stelle, an der aus einem Unterschied eine Regel
 * wird. Alle sechs Formen laufen hier durch, damit keine von ihnen
 * versehentlich ohne Signifikanztest exportiert (die Negativkontrolle
 * des counterSpend-Kanals hat gezeigt, dass genau das Regeln aus
 * reinem Rauschen erzeugt).
 */
//
// ── ★ CLUSTER-KORREKTUR, von der Negativkontrolle gefunden ─────────
// Arme sind Listen von `{ y, gi }` — Wert UND Spielnummer. Das ist
// nicht kosmetisch: alle Entscheidungen EINES Spiels teilen sich
// denselben Outcome-Anteil des Labels (40 %) und dieselbe Eval-Kurve.
// Sie sind KEINE unabhaengigen Beobachtungen. Ein Welch-Test ueber
// ZEILEN tut so, als waeren 4000 Zeilen aus 200 Partien 4000
// unabhaengige Belege — der t-Wert ist dann um rund
// √(Zeilen/Spiele) zu gross und das Gate laesst Rauschen durch.
//
// GEMESSEN (30 Wiederholungen mit geklumpten Zeilen, Label rein
// zufaellig je Spiel): ohne Korrektur entstehen in fast jedem Lauf
// Regeln, mit Korrektur in keinem.
//
// Bewusst konservativ: als Stichprobenumfang zaehlt die Zahl der
// beteiligten SPIELE, nicht die der Zeilen. Bei einem Label, das
// innerhalb eines Spiels variiert, ist das eine Untergrenze — lieber
// eine Regel zu wenig als eine erfundene.
function kontrast(armA, armB, opts = {}) {
  const minArm = opts.minArm || MIN_ARM;
  if (armA.length < minArm || armB.length < minArm) return null;
  const yA = armA.map(r => (typeof r === 'number' ? r : r.y));
  const yB = armB.map(r => (typeof r === 'number' ? r : r.y));
  const spiele = (arm) => {
    const s = new Set();
    for (const r of arm) if (r && typeof r === 'object' && r.gi != null) s.add(r.gi);
    return s.size;
  };
  const nA = spiele(armA) || yA.length;
  const nB = spiele(armB) || yB.length;
  if (nA < minArm || nB < minArm) return null;
  const mA = mittel(yA), mB = mittel(yB);
  const delta = mA - mB;
  const se = Math.sqrt(varianz(yA, mA) / nA + varianz(yB, mB) / nB);
  const t = se > 0 ? Math.abs(delta) / se : 0;
  if (!Number.isFinite(t) || t < (opts.tMin || T_MIN)) return null;
  const n = Math.min(nA, nB);
  const shrink = n / (n + SHRINK_K);
  const scale = opts.scale || SCALE, limit = opts.limit || LIMIT;
  const pts = Math.round(Math.max(-limit, Math.min(limit, delta * scale)) * shrink * 10) / 10;
  if (Math.abs(pts) < (opts.minAbs || 1.5)) return null;
  return pts;
}

/** Stufen-Helfer: Wert → Klassenname. */
function stufe(v, grenzen, namen) {
  for (let i = 0; i < grenzen.length; i++) if (v <= grenzen[i]) return namen[i];
  return namen[namen.length - 1];
}

/**
 * Zustands-Tags aus dem ROHEN Zustand der Zeile. Hier und nur hier —
 * damit die Stufung ohne neuen Sammellauf aenderbar bleibt.
 */
function zustandsTags(z) {
  const tags = [];
  if (!z) return tags;
  if (typeof z.t === 'number') tags.push('st:t:' + stufe(z.t, [4, 9], ['early', 'mid', 'late']));
  if (z.ph != null) tags.push('st:ph:' + z.ph);
  if (typeof z.hd === 'number') {
    tags.push('st:hd:' + (z.hd <= -2 ? '-2' : z.hd === -1 ? '-1' : z.hd === 0 ? '0' : z.hd === 1 ? '+1' : '+2'));
  }
  if (typeof z.hp === 'number' && typeof z.op === 'number' && (z.hp + z.op) > 0) {
    const q = z.hp / (z.hp + z.op);
    tags.push('st:hp:' + (q < 0.35 ? 'lo' : q < 0.5 ? 'unter' : q < 0.65 ? 'ueber' : 'hi'));
  }
  if (typeof z.hh === 'number') tags.push('st:hand:' + stufe(z.hh, [2, 4, 6], ['0-2', '3-4', '5-6', '7+']));
  if (typeof z.g === 'number') tags.push('st:gold:' + stufe(z.g, [0, 3, 7], ['0', '1-3', '4-7', '8+']));
  if (typeof z.dk === 'number') tags.push('st:deck:' + stufe(z.dk, [3, 8, 15], ['0-3', '4-8', '9-15', '16+']));
  return tags;
}

/** Geometrie-Tags eines Ziels, wie der Recorder sie ablegt. */
function zielTags(k) {
  const tags = [];
  if (!k) return tags;
  if (k.s) tags.push('tg:side:' + k.s);
  if (k.k) tags.push('tg:kind:' + k.k);
  if (k.h != null) tags.push('tg:pos:' + k.h);
  if (k.zs != null) tags.push('tg:slot:' + k.zs);
  return tags;
}

/**
 * ABSICHT einer Zielwahl — die Buendelungsachse von Form 2. Heute
 * traegt `targetPicks` nur Geometrie, weshalb Heilen und Angreifen in
 * derselben Tonne landen.
 */
function absichtVon(zeile) {
  if (zeile.heal) return 'heal';
  if (typeof zeile.dmg === 'number' && zeile.dmg > 0) return 'dmg';
  if (zeile.st) return 'status';
  if (zeile.buff) return 'buff';
  return 'other';
}

/** Ist das Angebot eine ZAHLENREIHE? Dann ist die Wahl ordinal. */
function ordinalWerte(zeile) {
  if (!Array.isArray(zeile.o) || zeile.o.length < 3) return null;
  const zahlen = zeile.o.map(x => {
    if (x == null) return null;
    const m = /(-?\d+)/.exec(String(x));
    return m ? parseInt(m[1], 10) : null;
  });
  if (zahlen.some(x => x === null)) return null;
  const eindeutig = new Set(zahlen);
  if (eindeutig.size < 3) return null;
  const gewaehlt = zeile.w == null ? null : (() => {
    const m = /(-?\d+)/.exec(String(zeile.w));
    return m ? parseInt(m[1], 10) : null;
  })();
  if (gewaehlt === null) return null;
  const lo = Math.min(...zahlen), hi = Math.max(...zahlen);
  if (hi <= lo) return null;
  return { lo, hi, gewaehlt, anteil: (gewaehlt - lo) / (hi - lo) };
}

/** Merkmale einer Karte für Form 5 — Identitaet ist dort nicht lernbar. */
function kartenMerkmale(cd) {
  const m = [];
  if (!cd) return m;
  if (cd.cardType) m.push('ft:type:' + String(cd.cardType).toLowerCase().replace(/\s+/g, '-'));
  if (typeof cd.level === 'number') m.push('ft:lvl:' + stufe(cd.level, [0, 1, 2], ['0', '1', '2', '3+']));
  if (typeof cd.cost === 'number') m.push('ft:cost:' + stufe(cd.cost, [0, 2, 5], ['0', '1-2', '3-5', '6+']));
  if (cd.spellSchool1) m.push('ft:school:' + String(cd.spellSchool1).toLowerCase().replace(/\s+/g, '-'));
  if (typeof cd.hp === 'number' && cd.hp > 0) m.push('ft:hp:' + stufe(cd.hp, [100, 300], ['lo', 'mid', 'hi']));
  if (typeof cd.atk === 'number' && cd.atk > 0) m.push('ft:atk:' + stufe(cd.atk, [30, 80], ['lo', 'mid', 'hi']));
  return m;
}

// ═══════════════════════════════════════════════════════════════════
//  HAUPTEINSTIEG
// ═══════════════════════════════════════════════════════════════════

/**
 * @param {Array}  spiele    Trainings-Spielsaetze (mit `decisions`)
 * @param {object} opts      { label(zeile, spiel) → y∈[0,1], cardDB, log }
 * @returns Regelsaetze fuers Profil, oder null wenn keine Daten.
 */
function buildDecisionChannels(spiele, opts = {}) {
  const cardDB = opts.cardDB || {};
  const log = opts.log || (() => {});

  // ── Zeilen einsammeln und beschriften ────────────────────────────
  const zeilen = [];
  for (let gi = 0; gi < spiele.length; gi++) {
    const g = spiele[gi];
    if (!Array.isArray(g.decisions) || !g.decisions.length) continue;
    for (const d of g.decisions) {
      const y = opts.label ? opts.label(d, g) : null;
      if (y === null || !Number.isFinite(y)) continue;
      // `gi` = Spielnummer. Traegt die Cluster-Korrektur in `kontrast`.
      // Eigene Lage-Tags der Frage (`d.g`, z. B. `kost:*` der Ability-Kosten
      // von „Quest of the Chosen One") kommen zu den Zustands-Tags dazu —
      // Form 1 faehrt sie additiv mit Welch-Gate, wie jeden anderen Faktor.
      const eigene = Array.isArray(d.g) ? d.g.filter(t => typeof t === 'string') : [];
      zeilen.push({ d, y, gi, tags: eigene.length ? zustandsTags(d.z).concat(eigene) : zustandsTags(d.z) });
    }
  }
  if (zeilen.length < 50) {
    log(`Entscheidungs-Kanaele: nur ${zeilen.length} beschriftete Zeilen — zu wenig, uebersprungen.`);
    return null;
  }
  const nachArt = (a) => zeilen.filter(r => r.d.a === a);
  const stat = { zeilen: zeilen.length };

  // ═════════════════════════════════════════════════════════════════
  //  FORM 1 — SCHMAL/BINAER: 》you may《, PRO KARTE
  // ═════════════════════════════════════════════════════════════════
  //  Gelernt wird der WERTUNTERSCHIED zwischen Zusagen und Ablehnen,
  //  je Karte. Beide Arme brauchen Belege — genau dafuer schreibt der
  //  Recorder die Nullen mit; ohne sie gaebe es keine Grundrate und der
  //  Lerner saehe nur Einsen.
  const optInRules = Object.create(null);
  {
    const jeKarte = Object.create(null);
    for (const r of nachArt('optIn')) {
      if (!r.d.c) continue;
      (jeKarte[r.d.c] = jeKarte[r.d.c] || []).push(r);
    }
    for (const [karte, rs] of Object.entries(jeKarte)) {
      const ja = rs.filter(r => r.d.f === 1);
      const nein = rs.filter(r => r.d.f !== 1);
      let basis = kontrast(ja, nein);
      // ── KOSTENFRAGEN: nur BEDINGTE Wirkung ────────────────────────────
      // Eine Frage mit EIGENEN Lage-Tags (`d.g`, z. B. die `kost:*`-Tags von
      // „Quest of the Chosen One": zahlen lohnt bei billigem Verlust, schadet
      // bei teurem) hebt sich in der Grundrate oft auf — `kontrast` liefert
      // dann null, obwohl die Tags klar tragen. Fuer GENAU diese Schluessel
      // gilt deshalb: keine signifikante Grundrate = Grundrate 0, und gewertet
      // werden nur die EIGENEN Tags der Frage (jeder einzeln mit Welch-Gate,
      // Praevalenzband und Schrumpfung, s. u.). Alle anderen Schluessel
      // behalten das alte Verhalten: ohne signifikante Grundrate keine Regel
      // — dort waere ein Zustands-Tag allein zu anfaellig fuer Rauschen.
      // Dieselbe Form haben die Fragen „Kosten zahlen → Zusatzaktion"
      // (`<Karte>#Zusatzaktion`, Tags `za:*`, Fire Bolts: 200 statt 50
      // Rueckstoss; cards/effects/_zusatzaktion-kosten-shared.js). Die Laufzeit
      // addiert den gelernten Punktwert (`deckProfile.optInScore`) auf einen
      // Startwert aus den Tags („der Preis aendert nichts" = fast sicher ja).
      const eigeneTagMenge = new Set();
      for (const r of rs) if (Array.isArray(r.d.g)) for (const t of r.d.g) if (typeof t === 'string') eigeneTagMenge.add(t);
      const nurBedingt = basis === null && eigeneTagMenge.size > 0;
      if (basis === null) {
        if (!nurBedingt) continue;
        basis = 0;
      }
      // Bedingte Deltas je Zustandsfaktor — ADDITIV, nicht gekreuzt.
      // 188 Beobachtungen ueber 80 gekreuzte Faecher waeren Rauschen,
      // und Rauschen mit hohem Gewicht ist genau das, was ein Profil
      // auf 42 % Spiegel-Winrate bringt.
      const deltas = Object.create(null);
      const alleTags = new Set();
      for (const r of rs) for (const t of r.tags) if (!nurBedingt || eigeneTagMenge.has(t)) alleTags.add(t);
      for (const tag of alleTags) {
        const mit = rs.filter(r => r.tags.includes(tag));
        const prev = mit.length / rs.length;
        if (prev > PREV_HI || prev < PREV_LO) continue;
        const jaT = mit.filter(r => r.d.f === 1);
        const neinT = mit.filter(r => r.d.f !== 1);
        const lift = kontrast(jaT, neinT);
        if (lift === null) continue;
        const d = Math.round((lift - basis) * 10) / 10;
        if (Math.abs(d) >= 1.5) deltas[tag] = d;
      }
      // Rein bedingter Schluessel ohne tragenden Tag: KEINE leere Regel — sie
      // hielte im Training die Exploration an, ohne etwas zu entscheiden.
      if (nurBedingt && Object.keys(deltas).length === 0) continue;
      optInRules[karte] = Object.keys(deltas).length ? { b: basis, d: deltas } : { b: basis };
    }
    stat.optIn = { zeilen: nachArt('optIn').length, karten: Object.keys(optInRules).length };
  }

  // ═════════════════════════════════════════════════════════════════
  //  FORM 2 — BREIT/KATEGORISCH: Zielwahl, ueber die ABSICHT
  // ═════════════════════════════════════════════════════════════════
  //  Kontrast MIT VERFUEGBARKEITSKONTROLLE: ein Geometrie-Tag wird nur
  //  dort gewertet, wo es ueberhaupt im Angebot stand. Ohne diese
  //  Kontrolle misst man, welche Ziele es typischerweise GIBT, nicht
  //  welche man WAEHLT — der haeufigste stille Fehler in Zielwahl-Daten.
  const targetIntentRules = Object.create(null);
  const targetCardDeltas = Object.create(null);
  {
    const rows = nachArt('target').filter(r => Array.isArray(r.d.zl) && r.d.zl.length >= 2);
    const jeAbsicht = Object.create(null);
    for (const r of rows) (jeAbsicht[absichtVon(r.d)] = jeAbsicht[absichtVon(r.d)] || []).push(r);

    const lerneTags = (rs) => {
      const regeln = Object.create(null);
      const tags = new Set();
      for (const r of rs) for (const k of r.d.zl) for (const t of zielTags(k)) tags.add(t);
      for (const tag of tags) {
        // ── ES MUSS EINE ECHTE WAHL GEGEBEN HABEN ───────────────────
        // Nicht nur 》das Tag war im Angebot《, sondern auch 》es gab eine
        // Alternative OHNE das Tag《. Sonst zaehlen Zwangszeilen mit:
        // stehen nur eigene Ziele zur Wahl, wird 》eigene Seite《 in 100 %
        // der Faelle 》gewaehlt《, obwohl gar nichts zu entscheiden war —
        // und das Tag erbt den Wert dieser Zeilen, statt eine Praeferenz
        // zu messen. Erst dieser Zusatz macht die Kontrolle wasserdicht;
        // die blosse Verfuegbarkeitspruefung liess Zwangszeilen durch.
        const verfuegbar = rs.filter(r =>
          r.d.zl.some(k => zielTags(k).includes(tag))
          && r.d.zl.some(k => !zielTags(k).includes(tag)));
        if (verfuegbar.length < MIN_ARM * 2) continue;
        const gewaehlt = verfuegbar.filter(r => (r.d.wz || []).some(k => zielTags(k).includes(tag)));
        const verschmaeht = verfuegbar.filter(r => !(r.d.wz || []).some(k => zielTags(k).includes(tag)));
        const prev = gewaehlt.length / verfuegbar.length;
        if (prev > PREV_HI || prev < PREV_LO) continue;
        const pts = kontrast(gewaehlt, verschmaeht);
        if (pts !== null) regeln[tag] = pts;
      }
      return regeln;
    };

    for (const [absicht, rs] of Object.entries(jeAbsicht)) {
      const regeln = lerneTags(rs);
      if (Object.keys(regeln).length) targetIntentRules[absicht] = regeln;
      // Kartenspezifische ABWEICHUNG obendrauf: nur wo die Karte genug
      // eigene Belege hat und ihre Regel messbar von der Absicht abweicht.
      const jeKarte = Object.create(null);
      for (const r of rs) if (r.d.c) (jeKarte[r.d.c] = jeKarte[r.d.c] || []).push(r);
      for (const [karte, krs] of Object.entries(jeKarte)) {
        if (krs.length < MIN_ARM * 4) continue;
        const eigen = lerneTags(krs);
        const abw = Object.create(null);
        for (const [tag, v] of Object.entries(eigen)) {
          const basis = regeln[tag] || 0;
          const d = Math.round((v - basis) * 10) / 10;
          if (Math.abs(d) >= 3) abw[tag] = d;
        }
        if (Object.keys(abw).length) targetCardDeltas[karte] = abw;
      }
    }
    stat.target = { zeilen: rows.length, absichten: Object.keys(targetIntentRules).length,
      karten: Object.keys(targetCardDeltas).length };
  }

  // ═════════════════════════════════════════════════════════════════
  //  FORM 3 — ORDINAL: 》wie viel《
  // ═════════════════════════════════════════════════════════════════
  //  Die Optionen sind GEORDNET. Als Kategorien behandelt braeuchte man
  //  fuenfmal so viele Belege und verschenkte die Struktur. Gelernt wird
  //  deshalb eine ZIELSTUFE (0..1) je Karte: welches Drittel des
  //  Angebots hat im Mittel besser abgeschnitten?
  const ordinalRules = Object.create(null);
  {
    const rows = [];
    for (const r of zeilen) {
      const o = ordinalWerte(r.d);
      if (o) rows.push({ ...r, o });
    }
    const jeKarte = Object.create(null);
    for (const r of rows) if (r.d.c) (jeKarte[r.d.c] = jeKarte[r.d.c] || []).push(r);
    for (const [karte, rs] of Object.entries(jeKarte)) {
      if (rs.length < MIN_ARM * 3) continue;
      const drittel = [[], [], []];
      for (const r of rs) drittel[r.o.anteil < 1 / 3 ? 0 : r.o.anteil < 2 / 3 ? 1 : 2].push(r);
      const belegt = drittel.filter(d => d.length >= MIN_ARM);
      if (belegt.length < 2) continue;
      const mittelwerte = drittel.map(d => (d.length >= MIN_ARM ? mittel(d.map(r => r.y)) : null));
      let bestI = -1, bestV = -Infinity;
      mittelwerte.forEach((m, i) => { if (m !== null && m > bestV) { bestV = m; bestI = i; } });
      if (bestI < 0) continue;
      // Signifikant besser als der Rest? Sonst keine Regel.
      const best = drittel[bestI];
      const rest = drittel.filter((_, i) => i !== bestI).flat();
      const pts = kontrast(best, rest);
      if (pts === null) continue;
      ordinalRules[karte] = { ziel: [0.17, 0.5, 0.83][bestI], g: pts };
    }
    stat.ordinal = { zeilen: rows.length, karten: Object.keys(ordinalRules).length };
  }

  // ═════════════════════════════════════════════════════════════════
  //  FORM 4 — ADVERSARIELLE MENGENWAHL
  // ═════════════════════════════════════════════════════════════════
  //  Gelernt wird der ANGEBOTSWERT je Quelle→Karte — genau die Groesse,
  //  die die beiden Laufzeit-Aggregatoren brauchen (Magic Lamp: Boden
  //  des verbleibenden PAARS; Timeless King Zi: Boden der EINZELwerte).
  //  Welche Aggregation gilt, entscheidet die Laufzeit; der Trainer
  //  liefert die Bausteine. Ersetzt die kartenweise verdrahtete
  //  Menü-Erfassung: jede kuenftige Karte mit Mengenwahl ist ohne eine
  //  Zeile Trainer-Aenderung dabei.
  const setOfferRules = Object.create(null);
  {
    const rows = nachArt('set').filter(r => Array.isArray(r.d.o) && r.d.o.length
      && (r.d.n || 0) < POOL_MIN && r.d.w);
    const jeQuelle = Object.create(null);
    for (const r of rows) if (r.d.c) (jeQuelle[r.d.c] = jeQuelle[r.d.c] || []).push(r);
    for (const [quelle, rs] of Object.entries(jeQuelle)) {
      const kandidaten = new Set();
      for (const r of rs) for (const c of r.d.o) if (c) kandidaten.add(c);
      for (const c of kandidaten) {
        const angeboten = rs.filter(r => r.d.o.includes(c));
        const gewaehlt = angeboten.filter(r => String(r.d.w).split('|').includes(c));
        const nicht = angeboten.filter(r => !String(r.d.w).split('|').includes(c));
        const prev = angeboten.length ? gewaehlt.length / angeboten.length : 0;
        if (prev > PREV_HI || prev < PREV_LO) continue;
        const pts = kontrast(gewaehlt, nicht);
        if (pts !== null) setOfferRules[`${quelle}→${c}`] = pts;
      }
    }
    stat.set = { zeilen: rows.length, regeln: Object.keys(setOfferRules).length };
  }

  // ═════════════════════════════════════════════════════════════════
  //  FORM 5 — OFFENE POOLWAHL: nur ueber KARTENMERKMALE
  // ═════════════════════════════════════════════════════════════════
  //  Bei 1405 Kandidaten (Crestina) oder allen Creatures (Omikron) ist
  //  Identitaet nicht lernbar — jede einzelne Karte kommt eine Handvoll
  //  Mal vor. Gelernt wird deshalb ueber Typ, Level, Kosten, Schule, HP
  //  und Angriff der GEWAEHLTEN Karte.
  //
  //  Fuer Omikron ist das genau die richtige Achse: die Kopie kommt mit
  //  1 HP und fuer eine Runde negiertem Effekt — der Effekt ist also
  //  nicht egal, sondern eine Ueberlebenswette. Ob KOERPER (hohe HP/ATK)
  //  oder EFFEKT zaehlt, haengt an der Lage, und genau deshalb werden
  //  die Merkmale zusaetzlich je Zustandsfaktor aufgeschluesselt.
  const poolFeatureRules = Object.create(null);
  {
    const rows = zeilen.filter(r => (r.d.n || 0) >= POOL_MIN && r.d.w && r.d.c);
    const jeQuelle = Object.create(null);
    for (const r of rows) (jeQuelle[r.d.c] = jeQuelle[r.d.c] || []).push(r);
    for (const [quelle, rs] of Object.entries(jeQuelle)) {
      if (rs.length < MIN_ARM * 3) continue;
      // Merkmale der gewaehlten Karte(n)
      const mitMerkmalen = rs.map(r => {
        const namen = String(r.d.w).split('|');
        const m = new Set();
        for (const n of namen) for (const f of kartenMerkmale(cardDB[n])) m.add(f);
        return { ...r, m: [...m] };
      });
      const regeln = Object.create(null);
      const alle = new Set();
      for (const r of mitMerkmalen) for (const f of r.m) alle.add(f);
      for (const f of alle) {
        const mit = mitMerkmalen.filter(r => r.m.includes(f));
        const ohne = mitMerkmalen.filter(r => !r.m.includes(f));
        const prev = mit.length / mitMerkmalen.length;
        if (prev > PREV_HI || prev < PREV_LO) continue;
        const pts = kontrast(mit, ohne);
        if (pts !== null) regeln[f] = pts;
      }
      // Lage-Aufschluesselung: dasselbe Merkmal kann bei bedrohtem und
      // bei sicherem Brett gegenlaeufig sein (Omikrons Ueberlebenswette).
      const lageRegeln = Object.create(null);
      for (const lage of ['st:hd:-2', 'st:hd:-1', 'st:hp:lo']) {
        const teil = mitMerkmalen.filter(r => r.tags.includes(lage));
        if (teil.length < MIN_ARM * 2) continue;
        for (const f of alle) {
          const mit = teil.filter(r => r.m.includes(f));
          const ohne = teil.filter(r => !r.m.includes(f));
          const pts = kontrast(mit, ohne);
          if (pts === null) continue;
          const d = Math.round((pts - (regeln[f] || 0)) * 10) / 10;
          if (Math.abs(d) >= 3) (lageRegeln[lage] = lageRegeln[lage] || {})[f] = d;
        }
      }
      if (Object.keys(regeln).length || Object.keys(lageRegeln).length) {
        poolFeatureRules[quelle] = Object.keys(lageRegeln).length
          ? { f: regeln, lage: lageRegeln } : { f: regeln };
      }
    }
    stat.pool = { zeilen: rows.length, quellen: Object.keys(poolFeatureRules).length };
  }

  // ═════════════════════════════════════════════════════════════════
  //  FORM 7 — AREA-ABRÄUMUNG (Als Auftrag 6.10.)
  // ═════════════════════════════════════════════════════════════════
  //  „Es gibt Situationen/Karten/ganze Decks, bei denen es sinnvoll ist,
  //   EIGENE Areas zu zerstören."
  //
  //  EINHEIT ist das Paar (Entscheidung × angebotene Area): „wurde DIESE
  //  Area abgeräumt?" gegen den Ausgang. Die Rechnung ist die von Form 2
  //  (Verfügbarkeitskontrolle: nur echte Wahlen), aber mit zwei
  //  Unterschieden, die den Kanal erst tragfähig machen:
  //    • das ABLEHNEN gehört zur Wahl. Eine abbrechbare Frage hat immer
  //      die Alternative 》nichts abräumen《; deren Zeilen stehen im
  //      Nicht-gewählt-Arm — ohne sie gäbe es keine Grundrate.
  //    • IDENTITÄT ist lernbar (`Name@own` / `Name@opp`): das Profil gehört
  //      einem Deck, dort kommt jede Area oft genug vor — anders als bei
  //      den offenen Pools (Form 5).
  //
  //  Gelernt wird getrennt für die EIGENE und die GEGNERISCHE Seite:
  //    ident[Name@Seite]   — Area, die generell weg soll (oder bleiben soll)
  //    base[Seite]         — Grundrate 》Area dieser Seite abräumen《
  //    tags[Seite][Tag]    — situative Deltas, ADDITIV (nie gekreuzt), jedes
  //                          mit eigenem Welch-Gate: Passung zum Gegner
  //                          (`fit:*`), eine andere Area auf der Hand
  //                          (`hand:none|stuck`, `swap:*`, `hand:ready`), gemessener Nutzen der Area (`net:*`), Karten, die auf
  //                          Abräumen reagieren (`board:<Name>`, `dpa:*`),
  //                          dazu die Lage (`st:*`).
  //  Der offene Tag-Raum (`board:<Name>`) vergleicht viele Namen
  //  und bekommen deshalb die strengere Schwelle.
  //
  //  Zeilen, bei denen NICHT-Areas gewählt wurden (gemischte Frage, z. B.
  //  Pressure Projectile: Ausrüstung ODER Area), zählen nicht — dort
  //  entschied die Moduswahl, nicht die Area.
  // Prävalenzband: breiter als bei den übrigen Formen. Wie oft „abgeräumt"
  // gewählt wird, legt hier die Exploration fest (PP_AREA_EXPLORE verteilt
  // sie gleichmäßig auf Ablehnen und die Areas) — ein Tag, das nur selten
  // gewählt wird, ist deshalb kein Mittelwert-Artefakt, sondern Absicht.
  const AREA_PREV_LO = 0.03, AREA_PREV_HI = 0.97;
  const areaRemovalRules = {};
  {
    const einheiten = [];
    for (const r of nachArt('target')) {
      const d = r.d;
      if (!d.ar || !Array.isArray(d.zl)) continue;
      const areas = d.zl.filter(k => k && k.k === 'area' && k.c && k.s);
      if (!areas.length) continue;
      if ((d.wz || []).some(k => k && k.k !== 'area')) continue;     // Moduswahl, nicht Areawahl
      // Echte Wahl: Ablehnen möglich ODER mindestens zwei Ziele.
      if (d.can !== 1 && d.zl.length < 2) continue;
      const gewaehlt = new Set((d.wz || []).map(k => String(k.id)));
      for (const k of areas) {
        // ── Kontrast: 》diese Area abgeräumt《 gegen 》gar nichts abgeräumt《 ──
        // Wurde statt dieser eine ANDERE Area gewählt, trägt die Zeile deren
        // Wirkung im Ausgang — für diese Area wäre sie ein verfälschter
        // Nicht-gewählt-Beleg (im Test: eine gegnerische Area erbte das
        // Delta einer eigenen). Nur bei Pflichtwahl (kein Ablehnen möglich)
        // ist 》eine andere《 die einzige Alternative und bleibt im Arm.
        if (d.can === 1 && gewaehlt.size > 0 && !gewaehlt.has(String(k.id))) continue;
        einheiten.push({
          y: r.y, gi: r.gi, seite: k.s, key: `${k.c}@${k.s}`,
          gew: gewaehlt.has(String(k.id)),
          tags: r.tags.concat(areaShared.areaTags(d.ar, k.c, k.s, cardDB)),
        });
      }
    }
    const idRegeln = Object.create(null);
    const baseRegeln = Object.create(null);
    const tagRegeln = { own: Object.create(null), opp: Object.create(null) };

    // Identität
    {
      const jeKey = Object.create(null);
      for (const u of einheiten) (jeKey[u.key] = jeKey[u.key] || []).push(u);
      for (const [key, us] of Object.entries(jeKey)) {
        const ja = us.filter(u => u.gew), nein = us.filter(u => !u.gew);
        const prev = us.length ? ja.length / us.length : 0;
        if (prev > AREA_PREV_HI || prev < AREA_PREV_LO) continue;
        const pts = kontrast(ja, nein);
        if (pts !== null) idRegeln[key] = pts;
      }
    }
    // Grundrate und situative Deltas je Seite
    for (const seite of ['own', 'opp']) {
      const us = einheiten.filter(u => u.seite === seite);
      if (us.length < MIN_ARM * 2) continue;
      // Ohne signifikante Grundrate gilt 0 — die Tags dürfen trotzdem tragen
      // (der Fall 》meistens nein, aber MIT einer anderen Area auf der Hand
      // ja《 hebt sich in der Grundrate auf; vgl. Form 1, 》nurBedingt《).
      const basis = kontrast(us.filter(u => u.gew), us.filter(u => !u.gew)) || 0;
      if (basis !== 0) baseRegeln[seite] = basis;
      const alleTags = new Set();
      for (const u of us) for (const t of u.tags) alleTags.add(t);
      for (const tag of alleTags) {
        const mit = us.filter(u => u.tags.includes(tag));
        const prev = mit.length / us.length;
        if (prev > AREA_PREV_HI || prev < AREA_PREV_LO) continue;
        const lift = kontrast(mit.filter(u => u.gew), mit.filter(u => !u.gew),
          areaShared.istOffen(tag) ? { tMin: 3.0 } : {});
        if (lift === null) continue;
        const delta = Math.round((lift - basis) * 10) / 10;
        if (Math.abs(delta) >= 3.5) tagRegeln[seite][tag] = delta;
      }
    }
    if (Object.keys(idRegeln).length) areaRemovalRules.ident = idRegeln;
    if (Object.keys(baseRegeln).length) areaRemovalRules.base = baseRegeln;
    const tr = {};
    for (const seite of ['own', 'opp']) if (Object.keys(tagRegeln[seite]).length) tr[seite] = tagRegeln[seite];
    if (Object.keys(tr).length) areaRemovalRules.tags = tr;
    stat.area = { einheiten: einheiten.length, ident: Object.keys(idRegeln).length,
      tagsOwn: Object.keys(tagRegeln.own).length, tagsOpp: Object.keys(tagRegeln.opp).length };
  }

  // ═════════════════════════════════════════════════════════════════
  //  FORM 8 — ABILITY-WERTIGKEIT (Als Auftrag 6.10., Compulsory Body Swap)
  // ═════════════════════════════════════════════════════════════════
  //  Gelernt wird, wie viel eine Ability WERT ist — getrennt danach, wer sie
  //  hält (`own` / `opp`), als Abweichung in Punkten vom Standardwert (15 je
  //  Stufe, siehe _ability-worth-shared.js). Laufzeit: `baseFor`.
  //
  //  Einheit ist das SPIEL, nicht die Zeile: je Spiel EIN Schnappschuss aus
  //  der Mitte (Zug ≈ 8, mindestens Zug 3, sonst der späteste), gegen den
  //  Ausgang. Mehrere Schnappschüsse je Spiel wären keine unabhängigen
  //  Belege, und frühe zeigen nur das Startdeck. Kontrast 》Ability gehalten
  //  von LEBENDEN Helden《 gegen 》nicht gehalten《, über `kontrast` (Welch,
  //  Schrumpfung, Klammer).
  //    own[A]  Wert, wenn ICH A halte — nur lernbar, wo es Varianz gibt (Held
  //            stirbt, Ability kommt später): ein Deck hält seine eigenen
  //            Abilities praktisch immer.
  //    opp[A]  Wert, wenn der GEGNER A hält (negativ = bedrohlich). Hier
  //            variiert die Lage mit 37 Gegnerdecks — der Hauptstrom der Daten.
  //  Ehrliche Grenze: opp[A] misst auch die Stärke der Decks, die A spielen
  //  (Verwechslung mit dem Deck). Er ist deshalb ein Prior, den die in-game
  //  gemessene Nutzung ergänzt, kein Naturgesetz.
  const abilityWorthRules = {};
  {
    const rows = [];
    for (let gi = 0; gi < spiele.length; gi++) {
      const g = spiele[gi];
      if (!Array.isArray(g.decisions) || (g.outcome !== 0 && g.outcome !== 1)) continue;
      let best = null, bestAbstand = Infinity;
      for (const d of g.decisions) {
        if (d.a !== 'abilitySnap' || !d.ab) continue;
        const t = (d.z && d.z.t) || 0;
        if (t < 3) continue;
        const abstand = Math.abs(t - 8);
        if (abstand < bestAbstand) { best = d; bestAbstand = abstand; }
      }
      if (best) rows.push({ y: g.outcome, gi, o: best.ab.o || {}, p: best.ab.p || {} });
    }
    const own = {}, opp = {};
    const namen = new Set();
    for (const r of rows) { for (const a of Object.keys(r.o)) namen.add(a); for (const a of Object.keys(r.p)) namen.add(a); }
    for (const A of namen) {
      for (const [seite, ziel] of [['o', own], ['p', opp]]) {
        const mit = rows.filter(r => (r[seite][A] || []).length > 0);
        const ohne = rows.filter(r => !(r[seite][A] || []).length);
        const prev = rows.length ? mit.length / rows.length : 0;
        if (prev > PREV_HI || prev < PREV_LO) continue;
        const pts = kontrast(mit, ohne);
        if (pts !== null) ziel[A] = pts;
      }
    }
    if (Object.keys(own).length) abilityWorthRules.own = own;
    if (Object.keys(opp).length) abilityWorthRules.opp = opp;
    stat.abil = { spiele: rows.length, own: Object.keys(own).length, opp: Object.keys(opp).length };
  }

  // ═════════════════════════════════════════════════════════════════
  //  FORM 9 — HELD ALS KREATUR (Hulijing, the Foxdemon; 24.10.2026)
  // ═════════════════════════════════════════════════════════════════
  //  „Die CPU soll Hulijing benutzen — mit einem eigenen Lernkanal."
  //
  //  Eine Zeile je Held, Zug und Phase (Art `heroCreature`): der Pool der legalen Kreaturen samt ihrer Merkmale (`hc.pl`), die Wahl
  //  (`w` + Herkunft `wp`, null = nicht verwandelt) und der rohe Kontext. EINHEIT ist das Paar (Entscheidung × angebotene Kreatur):
  //  》wurde DIESE Kreatur aufgelegt?《 gegen den Ausgang. Wie bei Form 7 gehört das ABLEHNEN zur Wahl — die Zeilen ohne Verwandlung
  //  sind der Nicht-gewählt-Arm; wurde statt dieser eine ANDERE Kreatur aufgelegt, trägt die Zeile deren Wirkung und zählt für diese
  //  nicht. IDENTITÄT ist lernbar (das Profil gehört einem Deck, dort kommt jede Kreatur oft genug vor).
  //
  //  Gelernt wird je Held:
  //    ident[Name]  — diese Kreatur soll (oder soll nicht) aufgelegt werden
  //    base         — Grundrate 》überhaupt verwandeln《
  //    tags[Tag]    — situative Deltas, ADDITIV (nie gekreuzt), jedes mit eigenem Welch-Gate: Herkunft (`src:*`), Wirkung (`fx:*`), Stufe
  //                   (`lv:*`), HP-Verhältnis (`mx:*`, `hpr:*`), Brett (`bd:*`, `bo:*`), Lage (`ma:*`, `pool:*`, `mix:*`), dazu `st:*`.
  //  Vokabular: `_hero-creature-learn-shared.js` (Trainer und Laufzeit leiten die Tags aus DERSELBEN Funktion ab).
  const HC_PREV_LO = 0.03, HC_PREV_HI = 0.97;
  // Strengere Schwelle als die 2,5 der übrigen Formen: je Held werden rund 45 Tags und alle Namen verglichen — bei so vielen Vergleichen lässt 2,5 in der Negativkontrolle
  // (Ausgang reiner Zufall) Scheinregeln durch. GEMESSEN (Synthetik, 1200 Spiele je Lauf, 30 Wiederholungen Negativkontrolle / 10 mit Signal): tMin 2,5 → 7/30 Fehlalarme (Signal 9/10 voll
  // gefunden); 3,0 → 1/30 (6/10); 3,3 → 1/30 (4/10); 4,0 → 0/30 (2/10). Standard 3,0; `PP_HC_T_MIN` stellt ihn um. Siehe TRAINING.md.
  const HC_T_MIN = parseFloat(process.env.PP_HC_T_MIN || '3.0');
  const heroCreatureRules = {};
  {
    const hcShared = require('../../cards/effects/_hero-creature-learn-shared.js');
    const rows = nachArt('heroCreature').filter(r => r.d.c && r.d.hc && Array.isArray(r.d.hc.pl) && r.d.hc.pl.length);
    const jeHeld = Object.create(null);
    for (const r of rows) (jeHeld[r.d.c] = jeHeld[r.d.c] || []).push(r);
    let nEinheiten = 0;
    for (const [held, rs] of Object.entries(jeHeld)) {
      const einheiten = [];
      for (const r of rs) {
        const gewaehlt = r.d.w == null ? null : String(r.d.w);
        const wp = r.d.wp || null;
        for (const k of r.d.hc.pl) {
          const dies = gewaehlt !== null && gewaehlt === k.n && (!wp || wp === k.p);
          // Eine ANDERE Kreatur wurde aufgelegt: die Zeile trägt deren Wirkung — für diese hier kein Beleg.
          if (gewaehlt !== null && !dies) continue;
          einheiten.push({ y: r.y, gi: r.gi, key: k.n, gew: dies, tags: r.tags.concat(hcShared.alleTags(r.d.hc, k)) });
        }
      }
      nEinheiten += einheiten.length;
      if (einheiten.length < MIN_ARM * 2) continue;
      const ident = Object.create(null);
      {
        const jeKey = Object.create(null);
        for (const u of einheiten) (jeKey[u.key] = jeKey[u.key] || []).push(u);
        for (const [key, us] of Object.entries(jeKey)) {
          const ja = us.filter(u => u.gew), nein = us.filter(u => !u.gew);
          const prev = us.length ? ja.length / us.length : 0;
          if (prev > HC_PREV_HI || prev < HC_PREV_LO) continue;
          const pts = kontrast(ja, nein, { tMin: HC_T_MIN });
          if (pts !== null) ident[key] = pts;
        }
      }
      // Ohne signifikante Grundrate gilt 0 — die Tags dürfen trotzdem tragen (vgl. Form 1 》nurBedingt《, Form 7).
      const basis = kontrast(einheiten.filter(u => u.gew), einheiten.filter(u => !u.gew), { tMin: HC_T_MIN }) || 0;
      const tags = Object.create(null);
      const alleTags = new Set();
      for (const u of einheiten) for (const t of u.tags) alleTags.add(t);
      for (const tag of alleTags) {
        const mit = einheiten.filter(u => u.tags.includes(tag));
        const prev = mit.length / einheiten.length;
        if (prev > HC_PREV_HI || prev < HC_PREV_LO) continue;
        const lift = kontrast(mit.filter(u => u.gew), mit.filter(u => !u.gew), { tMin: HC_T_MIN });
        if (lift === null) continue;
        const delta = Math.round((lift - basis) * 10) / 10;
        if (Math.abs(delta) >= 3.5) tags[tag] = delta;
      }
      const regel = {};
      if (Object.keys(ident).length) regel.ident = ident;
      if (basis !== 0) regel.base = basis;
      if (Object.keys(tags).length) regel.tags = tags;
      if (Object.keys(regel).length) heroCreatureRules[held] = regel;
    }
    stat.hc = { zeilen: rows.length, einheiten: nEinheiten, helden: Object.keys(heroCreatureRules).length };
  }

  // ═════════════════════════════════════════════════════════════════
  //  FORM 10 — METAMORPHOSIS OF SERKET (6.12.2026)
  // ═════════════════════════════════════════════════════════════════
  //  „Wann lohnt sich das Opfer?" — eine Zeile je Held, Zug und Phase (Art `serket`): der Pool der legalen Creatures samt Merkmalen (`sk.pl`),
  //  die Wahl (`w` + Herkunft `wp`, null = nicht gespielt) und der rohe Kontext (`sk`: Held, Abilities, Lähmung, Support-Creatures, Brett …).
  //  EINHEIT ist das Paar (Entscheidung × angebotene Creature): 》wurde DIESE Creature gelegt?《 gegen den Ausgang; die Zeilen ohne Spiel sind der
  //  Nicht-gewählt-Arm (das Ablehnen gehört zur Wahl, wie bei Form 7/9). IDENTITÄT je Creature ist lernbar (》diese Creature wird unbedingt gebraucht《),
  //  die des OPFERS (》Willy hat seinen Zweck erfüllt《, 》Abilities entfernt《) läuft als Tag `hero:<Name>` / `ab:0` / `neut:*`.
  //  Gelernt wird (eine Regel für die Karte):  ident[Name], base, tags[Tag] — additiv, jedes Tag mit eigenem Welch-Gate (Vokabular: `_serket-learn-shared.js`).
  const SK_PREV_LO = 0.03, SK_PREV_HI = 0.97;
  const SK_T_MIN = parseFloat(process.env.PP_SK_T_MIN || process.env.PP_HC_T_MIN || '3.0');
  let serketRules = {};
  {
    const skShared = require('../../cards/effects/_serket-learn-shared.js');
    const rows = nachArt('serket').filter(r => r.d.sk && Array.isArray(r.d.sk.pl) && r.d.sk.pl.length);
    const einheiten = [];
    for (const r of rows) {
      const gewaehlt = r.d.w == null ? null : String(r.d.w);
      const wp = r.d.wp || null;
      for (const k of r.d.sk.pl) {
        const dies = gewaehlt !== null && gewaehlt === k.n && (!wp || wp === k.p);
        if (gewaehlt !== null && !dies) continue;   // eine ANDERE Creature wurde gelegt: die Zeile trägt deren Wirkung — für diese hier kein Beleg
        einheiten.push({ y: r.y, gi: r.gi, key: k.n, gew: dies, tags: r.tags.concat(skShared.alleTags(r.d.sk, k)) });
      }
    }
    if (einheiten.length >= MIN_ARM * 2) {
      const ident = Object.create(null);
      {
        const jeKey = Object.create(null);
        for (const u of einheiten) (jeKey[u.key] = jeKey[u.key] || []).push(u);
        for (const [key, us] of Object.entries(jeKey)) {
          const ja = us.filter(u => u.gew), nein = us.filter(u => !u.gew);
          const prev = us.length ? ja.length / us.length : 0;
          if (prev > SK_PREV_HI || prev < SK_PREV_LO) continue;
          const pts = kontrast(ja, nein, { tMin: SK_T_MIN });
          if (pts !== null) ident[key] = pts;
        }
      }
      const basis = kontrast(einheiten.filter(u => u.gew), einheiten.filter(u => !u.gew), { tMin: SK_T_MIN }) || 0;
      const tags = Object.create(null);
      const alleTags = new Set();
      for (const u of einheiten) for (const t of u.tags) alleTags.add(t);
      for (const tag of alleTags) {
        const mit = einheiten.filter(u => u.tags.includes(tag));
        const prev = mit.length / einheiten.length;
        if (prev > SK_PREV_HI || prev < SK_PREV_LO) continue;
        const lift = kontrast(mit.filter(u => u.gew), mit.filter(u => !u.gew), { tMin: SK_T_MIN });
        if (lift === null) continue;
        const delta = Math.round((lift - basis) * 10) / 10;
        if (Math.abs(delta) >= 3.5) tags[tag] = delta;
      }
      const regel = {};
      if (Object.keys(ident).length) regel.ident = ident;
      if (basis !== 0) regel.base = basis;
      if (Object.keys(tags).length) regel.tags = tags;
      if (Object.keys(regel).length) serketRules = regel;
    }
    stat.sk = { zeilen: rows.length, einheiten: einheiten.length, regeln: Object.keys(serketRules).length };
  }

  // ── Bericht ──────────────────────────────────────────────────────
  log(`Entscheidungs-Kanaele: ${stat.zeilen} beschriftete Zeilen`);
  log(`  1 optIn (pro Karte):    ${stat.optIn.zeilen} Zeilen → ${stat.optIn.karten} Karten-Regeln`);
  log(`  2 target (je Absicht):  ${stat.target.zeilen} Zeilen → ${stat.target.absichten} Absichten, `
    + `${stat.target.karten} Karten-Abweichungen`);
  log(`  3 ordinal (Stufe):      ${stat.ordinal.zeilen} Zeilen → ${stat.ordinal.karten} Karten-Regeln`);
  log(`  4 set (Angebotswert):   ${stat.set.zeilen} Zeilen → ${stat.set.regeln} Quelle→Karte-Regeln`);
  log(`  5 pool (Merkmale):      ${stat.pool.zeilen} Zeilen → ${stat.pool.quellen} Quellen`);
  log(`  8 ability (Wertigkeit): ${stat.abil.spiele} Spiele → ${stat.abil.own} eigene / ${stat.abil.opp} gegnerische Ability-Werte`);
  log(`  7 area (Abräumung):     ${stat.area.einheiten} Paare → ${stat.area.ident} Identitäten, `
    + `${stat.area.tagsOwn} Tags eigene / ${stat.area.tagsOpp} Tags gegnerische Seite`);
  log(`  10 serket (Opfer):      ${stat.sk.zeilen} Zeilen, ${stat.sk.einheiten} Paare → ${stat.sk.regeln ? 'Regel gelernt' : 'keine Regel'}`);
  log(`  9 heroCreature (Held):  ${stat.hc.zeilen} Zeilen, ${stat.hc.einheiten} Paare → ${stat.hc.helden} Helden-Regeln`);

  const leer = (o) => Object.keys(o).length === 0;
  return {
    optInRules: leer(optInRules) ? undefined : optInRules,
    targetIntentRules: leer(targetIntentRules) ? undefined : targetIntentRules,
    targetCardDeltas: leer(targetCardDeltas) ? undefined : targetCardDeltas,
    ordinalRules: leer(ordinalRules) ? undefined : ordinalRules,
    setOfferRules: leer(setOfferRules) ? undefined : setOfferRules,
    poolFeatureRules: leer(poolFeatureRules) ? undefined : poolFeatureRules,
    areaRemovalRules: leer(areaRemovalRules) ? undefined : areaRemovalRules,
    heroCreatureRules: leer(heroCreatureRules) ? undefined : heroCreatureRules,
    serketRules: leer(serketRules) ? undefined : serketRules,
    abilityWorthRules: leer(abilityWorthRules) ? undefined : abilityWorthRules,
    decisionStats: stat,
  };
}

module.exports = {
  buildDecisionChannels,
  // fuer Pruefstand und Wiederverwendung
  zustandsTags, zielTags, absichtVon, ordinalWerte, kartenMerkmale, kontrast,
  MIN_ARM, T_MIN, POOL_MIN,
};
