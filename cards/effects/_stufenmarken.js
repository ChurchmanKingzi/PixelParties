'use strict';
// ═══════════════════════════════════════════════════════════
//  DAUERHAFTE STUFENMARKEN JE KARTENKOPIE (Rocky Slime)
//
//  Spielgestalter 23.12.2026 zu „permanently reduce its level by 1": „Der Marker soll für den Rest des Spiels auf der Creature bleiben, egal, wohin sie wandert. Das Level
//  bleibt im Deck reduziert, im Discard, im Deleted-Pile - überall."
//
//  Die Zonen kennen Karten nur als Namen. Darum führt dieses Modul für jeden Namen, von dem eine Kopie eine Marke trägt, die Marken ALLER Kopien dieses Namens je Zone
//  (`gs._stufenMarken[name]`) und gleicht sie mit den echten Zonen ab (`abgleich`): verlässt eine Kopie eine Zone, geht ihre Marke in die Schwebe (`frei`), taucht eine gleichnamige
//  irgendwo auf, bekommt diese sie. Welche von zwei gleichnamigen Kopien ging, sagen Hinweise (`weg`: Hand, Ablage, Gelöscht, Deckspitze — die Stellen kennen den Index);
//  ohne Hinweis geht die am stärksten gesenkte (Suche/Holen nach Namen: das ist die, die die Stufenprüfung zugelassen hat).
//
//  Aufbau: gs._stufenMarken = { rd, namen: { <Name>: { p: [{ hand:[…], cz, cs, dp, xp, md, pd }, …], brett: { <Instanz-Id>: marke }, frei: [{ v, pi }] } } }
//  Listen je Zone in der Reihenfolge der Vorkommen. Werte: 0 = Kopie ohne Marke, −n = um n gesenkt, '?rd.zug' = Kopie, deren Herkunft noch offen ist (die Karte liegt schon da, bevor sie
//  ihre alte Zone verlassen hat). Ohne Marken im Spiel kostet das nichts.
//
//  Wirkung:  Hand → `ps._handLevelOffsets` (Anteil der Marke in `_handLevelOffsetsMarke`), Brett → `inst.counters.level` (Anteil in `counters._stufenMarke`),
//            Crestinas Vorrat → `counters._vorratStufe`; Deck, Ablage, Gelöscht, Coolness Stack → `abzugImStapel` (gelesen von `effectiveCardLevel`/`heroMeetsLevelReq` mit `pileSide`).
// ═══════════════════════════════════════════════════════════

const LISTEN = [['hand', 'hand'], ['cz', 'creationZone'], ['cs', 'coolnessStack'], ['dp', 'discardPile'], ['xp', 'deletedPile'], ['md', 'mainDeck'], ['pd', 'potionDeck']];
const BRETT = new Set(['support', 'ability', 'surprise', 'area', 'permanent']);
const STAPEL = { deck: 'md', discard: 'dp', deleted: 'xp', coolness: 'cs', coolnessStack: 'cs', potionDeck: 'pd' };
const OFFEN_MAX = 4;     // so viele weitere Ortswechsel gleichnamiger Kopien bleibt eine Herkunft offen (höchstens bis zum Zugwechsel)
const FREI_MAX = 12;

const offen = (v) => typeof v === 'string';
const zahl = (v) => (offen(v) ? 0 : (v || 0));
const anzahl = (arr, name) => { let n = 0; for (const x of arr || []) if (x === name) n++; return n; };
/** Index des k-ten Vorkommens von `name` in `arr` (-1: gibt es nicht). */
const platz = (arr, name, k) => { for (let i = 0; i < (arr || []).length; i++) if (arr[i] === name && k-- === 0) return i; return -1; };
const rang = (arr, idx) => anzahl(arr.slice(0, idx), arr[idx]);
const brettInstanzen = (engine, name) => engine.cardInstances.filter(c => c.name === name && BRETT.has(c.zone));

/** Verfolgung für einen Namen beginnen: jede Kopie, die es gerade gibt, ohne Marke eintragen. */
function anlegen(engine, name) {
  const gs = engine.gs;
  const m = (gs._stufenMarken = gs._stufenMarken || { rd: 0, namen: {} });
  if (m.namen[name]) return m.namen[name];
  const e = { p: gs.players.map(ps => Object.fromEntries(LISTEN.map(([k, f]) => [k, Array(anzahl(ps?.[f], name)).fill(0)]))), brett: {}, frei: [] };
  for (const c of brettInstanzen(engine, name)) e.brett[c.id] = 0;
  return (m.namen[name] = e);
}

function nimmFrei(e, pi) {
  let i = e.frei.findIndex(x => x.pi === pi);
  if (i < 0) i = e.frei.length ? 0 : -1;   // Diebstahl, Kontrollwechsel: aus der Zone eines anderen
  return i < 0 ? null : e.frei.splice(i, 1)[0].v;
}

/** Ohne Hinweis geht die am stärksten gesenkte Kopie; eine mit offener Herkunft zuletzt. */
function schwaechste(arr) {
  let b = arr.length - 1;
  for (let i = arr.length - 1; i >= 0; i--) if (offen(arr[b]) ? !offen(arr[i]) : (!offen(arr[i]) && arr[i] < arr[b])) b = i;
  return b;
}

function abgleichName(engine, m, name) {
  const gs = engine.gs, e = m.namen[name];
  let geaendert = false;
  const NEU = '?' + m.rd + '.' + gs.turn;
  gs.players.forEach((ps, pi) => {
    for (const [k, f] of LISTEN) {
      const arr = (e.p[pi] = e.p[pi] || {})[k] = e.p[pi][k] || [];
      const n = anzahl(ps?.[f], name);
      // engine-direkt-ok: eigene Markenlisten (Spiegel der Zonen), keine Karten
      while (arr.length > n) { const [v] = arr.splice(schwaechste(arr), 1); e.frei.push({ v: zahl(v), pi }); geaendert = true; }
      while (arr.length < n) {
        const vorn = k === 'md' && (e.vorn || 0) > 0;   // oben aufs Deck gelegt
        if (vorn) { arr.unshift(NEU); e.vorn--; } else arr.push(NEU);   // engine-direkt-ok: Markenliste
        geaendert = true;
      }
    }
  });
  delete e.vorn;
  const insts = brettInstanzen(engine, name), ids = new Set(insts.map(c => String(c.id)));
  for (const id of Object.keys(e.brett)) if (!ids.has(id)) { e.frei.push({ v: zahl(e.brett[id]), pi: e.halter?.[id] ?? -1 }); delete e.brett[id]; if (e.halter) delete e.halter[id]; geaendert = true; }
  for (const c of insts) if (!(c.id in e.brett)) { e.brett[c.id] = NEU; geaendert = true; }
  for (const c of insts) (e.halter = e.halter || {})[c.id] = engine.physicalSide(c);
  // Offene Herkünfte bedienen
  const auf = (v, pi, setze) => {
    if (!offen(v)) return;
    const f = nimmFrei(e, pi), [rd, zug] = v.slice(1).split('.').map(Number);
    if (f != null) setze(f);
    else if (m.rd - rd >= OFFEN_MAX || gs.turn !== zug) setze(0);   // keine Quelle: eine neu erschaffene Kopie
  };
  // engine-direkt-ok: eigene Markenlisten (Spiegel der Zonen), keine Karten
  gs.players.forEach((ps, pi) => { for (const [k] of LISTEN) { const arr = e.p[pi][k]; arr.forEach((v, i) => auf(v, pi, (w) => { arr[i] = w; })); } });
  for (const c of insts) auf(e.brett[c.id], e.halter[c.id], (w) => { e.brett[c.id] = w; });
  if (e.frei.length > FREI_MAX) e.frei.splice(0, e.frei.length - FREI_MAX);
  // Wirkung in Hand, Vorrat und auf dem Brett
  gs.players.forEach((ps, pi) => {
    e.p[pi].hand.forEach((v, k) => {
      if (offen(v)) return;
      const i = platz(ps.hand, name, k), diff = v - ((ps._handLevelOffsetsMarke || {})[i] || 0);
      if (i < 0 || !diff) return;
      for (const feld of ['_handLevelOffsets', '_handLevelOffsetsMarke']) { ps[feld] = ps[feld] || {}; ps[feld][i] = (ps[feld][i] || 0) + diff; if (!ps[feld][i]) delete ps[feld][i]; }
    });
    const vorrat = e.p[pi].cz.length ? engine.cardInstances.filter(c => c.zone === 'creationZone' && c.owner === pi && c.name === name) : [];
    vorrat.forEach((c, k) => {
      const v = zahl(e.p[pi].cz[k]), diff = v - (c.counters._stufenMarke || 0);
      if (diff) { c.counters._vorratStufe = (Number(c.counters._vorratStufe) || 0) + diff; c.counters._stufenMarke = v; }
    });
  });
  for (const c of insts) {
    const v = e.brett[c.id];
    if (offen(v)) continue;
    c.counters = c.counters || {};
    const diff = v - (c.counters._stufenMarke || 0);
    if (diff) { c.counters.level = (c.counters.level || 0) + diff; c.counters._stufenMarke = v; }   // stufe-ok: Kreaturen-Level-Zähler, keine Spell-Stufe
  }
  return geaendert;
}

/** Marken aller verfolgten Namen gegen die echten Zonen abgleichen (idempotent). */
function abgleich(engine) {
  const m = engine.gs?._stufenMarken;
  if (!m || engine._stufenMarkenLauf) return;
  engine._stufenMarkenLauf = true;
  try {
    let g = false;
    for (const name of Object.keys(m.namen)) g = abgleichName(engine, m, name) || g;
    if (g) m.rd++;
  } finally { engine._stufenMarkenLauf = false; }
}

/**
 * Kopie dauerhaft um `n` senken: `ziel` = `{ inst }` (Brett) oder `{ pi, handIdx }`. Der Aufrufer hat die Wirkung selbst schon eingetragen (`counters.level` über `actionChangeLevel`
 * bzw. nichts bei der Hand — die trägt dieses Modul ein). Nur echte Creature-Karten: Tokens und Karten, die erst auf dem Brett zur Creature werden (Boulder in a Bottle), nehmen keine Marke mit.
 */
function senken(engine, ziel, n = 1) {
  const db = engine._getCardDB(), gs = engine.gs;
  const name = ziel.inst ? ziel.inst.name : gs.players[ziel.pi]?.hand?.[ziel.handIdx];
  if (!name || !(n > 0)) return false;
  if (!require('./_hooks').hasCardType(db[name] || {}, 'Creature') || (ziel.inst && engine.isTokenCard(ziel.inst))) return false;
  abgleich(engine);
  const e = anlegen(engine, name);
  if (ziel.inst) {
    e.brett[ziel.inst.id] = zahl(e.brett[ziel.inst.id]) - n;
    ziel.inst.counters._stufenMarke = (ziel.inst.counters._stufenMarke || 0) - n;
  } else {
    const arr = e.p[ziel.pi].hand, k = rang(gs.players[ziel.pi].hand, ziel.handIdx);
    // engine-direkt-ok: eigene Markenlisten (Spiegel der Zonen), keine Karten
    arr[k] = zahl(arr[k]) - n;
  }
  abgleich(engine);
  return true;
}

/** Die Marke EINER Kopie aufheben: ein neu gesetztes Level ersetzt frühere dauerhafte Senkungen (Inconspicuous Lawn Gnome, Spielgestalter 31.12.2026). `ziel` wie bei `senken`. */
function aufheben(engine, ziel) {
  const name = ziel.inst ? ziel.inst.name : engine.gs.players[ziel.pi]?.hand?.[ziel.handIdx];
  if (!engine.gs?._stufenMarken?.namen?.[name]) return;
  abgleich(engine);
  const e = engine.gs._stufenMarken.namen[name];
  if (ziel.inst?.zone === 'creationZone') {
    const vorrat = engine.cardInstances.filter(c => c.zone === 'creationZone' && c.owner === ziel.inst.owner && c.name === name);
    e.p[ziel.inst.owner].cz[vorrat.indexOf(ziel.inst)] = 0;
  } else if (ziel.inst) e.brett[ziel.inst.id] = 0;
  else e.p[ziel.pi].hand[rang(engine.gs.players[ziel.pi].hand, ziel.handIdx)] = 0;
  abgleich(engine);
}

/** HINWEIS vor dem Entfernen: aus Zone `key` ('hand', 'dp', 'xp', 'md' …) von `pi` gehen gleich `count` Karten ab `start`. */
function weg(engine, pi, key, start, count) {
  const m = engine.gs?._stufenMarken, feld = LISTEN.find(l => l[0] === key)?.[1];
  if (!m || !feld || !(count > 0)) return;
  const arr = engine.gs.players[pi]?.[feld] || [];
  if (!arr.slice(start, start + count).some(n => m.namen[n])) return;
  abgleich(engine);
  for (let i = Math.min(arr.length, start + count) - 1; i >= start; i--) {
    const e = m.namen[arr[i]];
    if (!e) continue;
    const [v] = e.p[pi][key].splice(rang(arr, i), 1);
    e.frei.push({ v: zahl(v), pi });
  }
}

/** HINWEIS: die Hand von `pi` wird umsortiert (`plan[neu] = alt`), VOR dem Setzen der neuen Hand. */
function umsortieren(engine, pi, plan) {
  const m = engine?.gs?._stufenMarken, hand = engine?.gs?.players[pi]?.hand;
  if (!m || !hand || !Array.isArray(plan)) return;
  abgleich(engine);
  for (const [name, e] of Object.entries(m.namen)) {
    const alt = e.p[pi].hand.slice();
    // engine-direkt-ok: eigene Markenlisten (Spiegel der Zonen), keine Karten
    e.p[pi].hand = plan.filter(i => hand[i] === name).map(i => alt[rang(hand, i)] ?? 0);
  }
}

/** Das Deck wurde gemischt: wo die gesenkte Kopie liegt, weiß niemand mehr. */
function gemischt(engine, pi, key = 'md') {
  const m = engine.gs?._stufenMarken;
  if (!m) return;
  abgleich(engine);
  for (const e of Object.values(m.namen)) {
    const a = e.p[pi]?.[key] || [];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  }
}

/** Karten wurden oben aufs Deck gelegt (vor dem nächsten Abgleich melden). */
function obenauf(engine, namen) {
  const m = engine.gs?._stufenMarken;
  if (m) for (const n of namen) if (m.namen[n]) m.namen[n].vorn = (m.namen[n].vorn || 0) + 1;
}

/** Senkung (≤ 0) der am stärksten gesenkten Kopie von `name` im Stapel `pileSide` ('deck' | 'discard' | 'deleted' …) von `pi`, mit `idx` die der Kopie an diesem Platz. */
function abzugImStapel(engine, pi, name, pileSide, idx = null) {
  const m = engine.gs?._stufenMarken;
  if (!m?.namen[name]) return 0;
  abgleich(engine);
  const feld = LISTEN.find(l => l[0] === STAPEL[pileSide])?.[1], arr = engine.gs.players[pi]?.[feld] || [];
  if (Number.isInteger(idx) && arr[idx] === name) return zahl(m.namen[name].p[pi][STAPEL[pileSide]][rang(arr, idx)]);
  return Math.min(0, ...(m.namen[name].p[pi]?.[STAPEL[pileSide]] || []).map(zahl));
}

/** Marken je Platz in Ablage/Gelöscht (parallel zum Stapel) oder null, wenn dort keine liegt. */
function sicht(engine, pi, pileSide) {
  const m = engine.gs?._stufenMarken;
  if (!m) return null;
  abgleich(engine);
  const key = STAPEL[pileSide], arr = engine.gs.players[pi]?.[LISTEN.find(l => l[0] === key)[1]] || [];
  const out = arr.map((n, i) => (m.namen[n] ? zahl(m.namen[n].p[pi][key][rang(arr, i)]) : 0));
  return out.some(Boolean) ? out : null;
}

module.exports = { abgleich, senken, aufheben, weg, umsortieren, gemischt, obenauf, abzugImStapel, sicht };
