'use strict';
// ═══════════════════════════════════════════════════════════════════
//  GEDÄCHTNIS DER SIMULATION — Grundlage von `engine.snapshot()` / `engine.restore()`
//
//  Die CPU überlegt auf dem ECHTEN Spiel: Zustand merken, Karte probeweise spielen, Zustand zurücksetzen. Danach muss alles genau so sein
//  wie vorher, auch die IDENTITÄT der Objekte: laufende Wirkungen halten Helden, Kopien, Listen und Warteschlangen über eine
//  CPU-Entscheidung hinweg fest (Spectral Armor: der Schaden landete sonst auf einem abgehängten Hero-Objekt).
//
//  Darum kein Klon, sondern ein Gedächtnis: je erreichbares Objekt/Array/Set/Map eine flache Kopie seines Inhalts (Verweise bleiben Verweise).
//  Zurücksetzen schreibt diesen Inhalt in DIESELBEN Objekte. Was erst in der Simulation entstand, ist danach nirgends mehr verlinkt.
//  Funktionen (Warteschlangen mit Closures) bleiben als Verweis erhalten. Blätter: alles, was kein schlichtes Objekt ist (Promises, Zeitgeber,
//  Klassen-Instanzen außer den Kartenkopien), und die vom Aufrufer genannten Grenzen (Raum, Engine, Kartendatenbank).
//
//  ★ MERKER IN KARTENSKRIPTEN: `new Merker()` statt `new WeakMap()`, wenn der Schlüssel eine Karten-Instanz, ein Hero oder die Engine ist.
//  Gleiche Bedienung (get/set/has/delete), aber der Eintrag liegt (unsichtbar) am Schlüsselobjekt und wird mit zurückgesetzt. Ein Merker in einer
//  Modul-`WeakMap`/`Map`/`Set` überlebt die Simulation und gilt im echten Spiel als „schon geschehen" (`test/cpu-spurlos.test.js` sucht danach).
// ═══════════════════════════════════════════════════════════════════

const MERKER = Symbol('merker');

class Merker {
  get(o) { const m = o[MERKER]; return m ? m.get(this) : undefined; }
  has(o) { const m = o[MERKER]; return !!m && m.has(this); }
  set(o, wert) {
    let m = o[MERKER];
    if (!m) Object.defineProperty(o, MERKER, { value: m = new Map(), enumerable: false, configurable: true, writable: true });
    m.set(this, wert);
    return this;
  }
  delete(o) { const m = o[MERKER]; return !!m && m.delete(this); }
  /** Nur als Menge benutzt (wie `WeakSet.add`). */
  add(o) { return this.set(o, true); }
}

const OBJEKT = 0, LISTE = 1, MENGE = 2, KARTE = 3, INSTANZ = 4;

class Gedaechtnis {
  /** @param {Array<object>} grenzen  Objekte, die nicht betreten werden · @param {Function} Instanz  Klasse der Kartenkopien (`script` bleibt außen vor) */
  constructor(grenzen, Instanz) {
    this.Instanz = Instanz;
    this.ort = new Map();                                   // Objekt → Stelle (Grenzen: -1)
    for (const g of grenzen) if (g && typeof g === 'object') this.ort.set(g, -1);
    this.objekte = []; this.arten = []; this.schluessel = []; this.werte = [];
    this.marken = [];                                       // [Objekt, Merker-Map | undefined, laufende Leihe | undefined, …]
    this.verborgen = [];                                    // [Objekt, Schlüssel[], Eigenschaftsbeschreibungen[], …]
  }

  /** Alles merken, was von `v` aus erreichbar ist. */
  merke(v) {
    if (v === null || typeof v !== 'object' || this.ort.has(v)) return;
    let art;
    if (Array.isArray(v)) art = LISTE;
    else {
      const proto = Object.getPrototypeOf(v);
      if (proto === Object.prototype || proto === null) art = OBJEKT;
      else if (proto === Set.prototype) art = MENGE;
      else if (proto === Map.prototype) art = KARTE;
      else if (v instanceof this.Instanz) art = INSTANZ;
      else { this.ort.set(v, -1); return; }
    }
    const i = this.objekte.length;
    this.ort.set(v, i);
    this.objekte.push(v); this.arten.push(art);
    let ks = null, ws;
    if (art === LISTE) ws = v.slice();
    else if (art === MENGE) ws = [...v];
    else if (art === KARTE) { ks = [...v.keys()]; ws = [...v.values()]; }
    else {
      ks = Object.keys(v); ws = new Array(ks.length);
      for (let k = 0; k < ks.length; k++) ws[k] = v[ks[k]];
      if (art === INSTANZ) { const s = ks.indexOf('script'); if (s >= 0) ws[s] = null; }
    }
    this.schluessel.push(ks); this.werte.push(ws);          // vor jedem weiteren `merke`: die vier Listen laufen parallel
    if (art === INSTANZ) this.merkeMarken(v);
    for (let k = 0; k < ws.length; k++) { const w = ws[k]; if (w !== null && typeof w === 'object') this.merke(w); }
    if (art === KARTE) for (let k = 0; k < ks.length; k++) { const w = ks[k]; if (w !== null && typeof w === 'object') this.merke(w); }
  }

  /** Unsichtbares einer Kartenkopie (von selbst) bzw. der Engine: `Merker`-Einträge und die laufende Leihe (`leiheMerken`). */
  merkeMarken(o) {
    const m = o[MERKER], l = o._leihe;
    this.marken.push(o, m, l);
    if (m) this.merke(m);
    if (l) this.merke(l);
  }

  /**
   * Alle nicht aufzählbaren Eigenschaften eines Objekts (Helden: Merker, `_wcKontrolle` …; Stapel und Hand: die überlagerten `push`/`splice` von Wildur,
   * Skulltop, Root of all Evil …). Nur für die wenigen Objekte, die welche tragen können: das Auflisten kostet mehr als das Lesen der Schlüssel.
   */
  merkeVerborgenes(o) {
    if (!o) return;
    const ks = verborgeneSchluessel(o), ds = ks.map(k => Object.getOwnPropertyDescriptor(o, k));
    this.verborgen.push(o, ks, ds);
    for (const d of ds) if (d.value !== null && typeof d.value === 'object') this.merke(d.value);
  }

  /** Alle gemerkten Objekte auf den gemerkten Inhalt zurücksetzen. */
  zurueck() {
    const { objekte, arten, schluessel, werte, marken, verborgen } = this;
    for (let i = 0; i < objekte.length; i++) {
      const o = objekte[i], ws = werte[i];
      switch (arten[i]) {
        case LISTE: {
          if (o.length !== ws.length) o.length = ws.length;
          for (let k = 0; k < ws.length; k++) if (o[k] !== ws[k]) { if (k in ws) o[k] = ws[k]; else delete o[k]; }
          break;
        }
        case MENGE: {
          let gleich = o.size === ws.length, k = 0;
          if (gleich) for (const w of o) if (w !== ws[k++]) { gleich = false; break; }
          if (!gleich) { o.clear(); for (const w of ws) o.add(w); }
          break;
        }
        case KARTE: {
          const ks = schluessel[i];
          let gleich = o.size === ks.length, k = 0;
          if (gleich) for (const [a, b] of o) { if (a !== ks[k] || b !== ws[k]) { gleich = false; break; } k++; }
          if (!gleich) { o.clear(); for (let j = 0; j < ks.length; j++) o.set(ks[j], ws[j]); }
          break;
        }
        default: schreibe(o, schluessel[i], ws);
      }
    }
    for (let i = 0; i < marken.length; i += 3) {
      const o = marken[i];
      if (o[MERKER] !== marken[i + 1]) o[MERKER] = marken[i + 1];      // eine in der Simulation angelegte Eigenschaft bleibt unsichtbar und leer stehen
      if (o._leihe !== marken[i + 2]) o._leihe = marken[i + 2];
    }
    for (let i = 0; i < verborgen.length; i += 3) {
      const o = verborgen[i], ks = verborgen[i + 1], ds = verborgen[i + 2];
      for (const k of verborgeneSchluessel(o)) if (!ks.includes(k)) delete o[k];
      for (let j = 0; j < ks.length; j++) {
        const jetzt = Object.getOwnPropertyDescriptor(o, ks[j]), d = ds[j];
        if (!jetzt || jetzt.enumerable || jetzt.value !== d.value || jetzt.get !== d.get) Object.defineProperty(o, ks[j], d);
      }
    }
  }

  /** Eigenständige Kopie des gemerkten Stands von `v` (Schattenspiel, Prüfungen): Funktionen und fremde Klassen entfallen, Kartenkopien werden schlichte Daten. */
  kopie(v, fertig = new Map()) {
    if (v === null || typeof v !== 'object') return (typeof v === 'function' || typeof v === 'symbol') ? undefined : v;
    const da = fertig.get(v); if (da) return da;
    const i = this.ort.get(v);
    if (i === undefined || i < 0) return undefined;
    const ws = this.werte[i], ks = this.schluessel[i];
    let c;
    switch (this.arten[i]) {
      case LISTE: c = new Array(ws.length); fertig.set(v, c); for (let k = 0; k < ws.length; k++) if (k in ws) c[k] = this.kopie(ws[k], fertig); return c;
      case MENGE: c = new Set(); fertig.set(v, c); for (const w of ws) c.add(this.kopie(w, fertig)); return c;
      case KARTE: c = new Map(); fertig.set(v, c); for (let k = 0; k < ks.length; k++) c.set(this.kopie(ks[k], fertig), this.kopie(ws[k], fertig)); return c;
      default:
        c = {}; fertig.set(v, c);
        for (let k = 0; k < ks.length; k++) { if (typeof ws[k] === 'function' || (ks[k] === 'script' && this.arten[i] === INSTANZ)) continue; c[ks[k]] = this.kopie(ws[k], fertig); }
        return c;
    }
  }
}

/** Nicht aufzählbare eigene Schlüssel; bei Arrays ohne Index und `length` (stehen in der Schlüsselliste vorn). */
function verborgeneSchluessel(o) {
  const alle = Reflect.ownKeys(o), ab = Array.isArray(o) ? alle.indexOf('length') + 1 : 0, r = [];
  for (let i = ab; i < alle.length; i++) if (!Object.prototype.propertyIsEnumerable.call(o, alle[i])) r.push(alle[i]);
  return r;
}

/**
 * Setzt die aufzählbaren Eigenschaften von `o` auf `ks`/`ws`, möglichst ohne das Objekt in V8 in den Dictionary-Modus zu werfen (`gs`, Spieler und
 * Helden sind die am häufigsten gelesenen Objekte der Simulation): Normalfall sind dieselben Schlüssel in derselben Reihenfolge, dann werden nur
 * geänderte Werte geschrieben. Neue Schlüssel der Simulation werden gelöscht, fehlende angehängt; stimmt die Reihenfolge dann nicht, wird alles
 * gelöscht und in gemerkter Reihenfolge neu angelegt.
 */
function schreibe(o, ks, ws) {
  const jetzt = Object.keys(o);
  let gleich = jetzt.length === ks.length;
  for (let k = 0; gleich && k < ks.length; k++) if (jetzt[k] !== ks[k]) gleich = false;
  if (!gleich) {
    const soll = new Set(ks), da = new Set(jetzt);
    const ort = jetzt.filter(k => soll.has(k));
    for (const k of ks) if (!da.has(k)) ort.push(k);
    let folge = true;
    for (let k = 0; folge && k < ks.length; k++) if (ort[k] !== ks[k]) folge = false;
    for (let k = jetzt.length - 1; k >= 0; k--) if (!folge || !soll.has(jetzt[k])) delete o[jetzt[k]];
  }
  for (let k = 0; k < ks.length; k++) { const s = ks[k]; if (o[s] !== ws[k] || !gleich) o[s] = ws[k]; }
}

module.exports = { Gedaechtnis, Merker, schreibe };
