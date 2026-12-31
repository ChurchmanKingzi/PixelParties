// ═══════════════════════════════════════════
//  CPU: VIELE KLEINE TREFFER GEMEINSAM VERTEILEN (Elven Leader, Elven Archer, Aggressive Town Guard …)
//
//  Rangfolge des Spielgestalters (30.12.2026):
//    1. was mit den verfügbaren Treffern wirklich besiegt werden kann,
//    2. gefährliche Heroes, dann gefährliche Creatures (machen selbst Schaden oder bringen viel ein), dann andere Heroes,
//    3. harmlose Creatures nur, wenn der Gegner von ihrer Existenz profitiert: zwei Treffer auf zwei harmlose Creatures vor einer Alice sind mehr wert als 100 Schaden auf Alice.
//
//  Gefahr eines Heroes: `cpuHeroWert` (Bedrohung, Schulen, bisheriger Schaden); Ertrag einer Creature: `_ertragsbuch.js`.
//  Kommt weniger an (Echo −40, Tempeste schützt ihre Mitstreiter, Schilde), rechnet der Plan mit dem, was wirklich ankommt.
//  `plan(engine, pi, anzahl, { schaden })` → [{ ziel, treffer, wert, tot }] in Schussreihenfolge; `naechstes(...)` wählt daraus ein Ziel einer Zielliste.
// ═══════════════════════════════════════════

'use strict';

const Ertragsbuch = require('./_ertragsbuch');

const KLEIN = 12, HERO_TOT = 130, LETZTER_HERO = 1000;
/** Gegnerische Karten, die mit der Zahl der Creatures ihres Spielers wachsen („as many cards as you control Creatures", „times the number of Creatures you control" …). */
const JE_CREATURE = /(times the number of|equal to [^.]*number of|as many [^.]*as|for (?:each|every)( other)?|by \d+ for (?:each|every)) [^.]*Creatures?\b[^.]*\byou control|as (?:many|times as) [^.]*you control (?:other )?Creatures?/i;

const lebt = (h) => !!h?.name && h.hp > 0;
const text = (engine, n) => String(engine._getCardDB()[n]?.effect || '');
const _gross = new Map();
function waechstMitCreatures(engine, n) {
  if (!_gross.has(n)) _gross.set(n, JE_CREATURE.test(text(engine, n)));
  return _gross.get(n);
}
const creatures = (engine, pi) => (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === pi && engine.zaehltAlsCreature(c));
const hp = (engine, c) => c.counters?.currentHp ?? engine._getCardDB()[c.name]?.hp ?? 50;

/** Was hat der Gegner von der bloßen Zahl seiner Creatures? (Zuschlag je Creature) */
function nutzenJeCreature(engine, oi) {
  const ps = engine.gs.players[oi];
  const offen = [...(ps.heroes || []).filter(lebt).map(h => h.name), ...creatures(engine, oi).map(c => c.name)].filter(n => waechstMitCreatures(engine, n)).length;
  const rest = [...(ps.hand || []), ...(ps.mainDeck || [])], dichte = rest.length ? rest.filter(n => waechstMitCreatures(engine, n)).length / rest.length : 0;
  return Math.min(45, 22 * offen + 120 * dichte);
}
/** 0 = harmlos … 1 = gefährlich */
function heldGefahr(engine, oi, hi) {
  let w = null;
  try { w = require('./_cpu').cpuHeroWert(engine, oi, hi); } catch { /* ohne Gehirn (Tests) */ }
  return w == null ? 0.4 : Math.max(0, Math.min(1, (w - 1) / 2.5));
}
/** Laufender Ertrag einer Creature über ihren bloßen Körper hinaus. */
function creatureErtrag(engine, c) {
  let koerper = 60; try { koerper = engine.kreaturWert(c); } catch { /* Mittelwert */ }
  return Math.max(0, Ertragsbuch.verlust(engine, c) - 0.6 * koerper);
}
const GEFAEHRLICH_AB = 15;

// ── Was kommt von einem Treffer wirklich an? ─────────────────────────────────
/** Dauerhafte Verringerung laut Kartentext: Echo („Any damage this Hero takes is reduced by 40"), Tempeste („Any damage your other Heroes take … is reduced by 100"). */
function verringerung(engine, ps, hi) {
  return (ps.heroes || []).reduce((s, h, i) => {
    if (!lebt(h) || h.statuses?.negated || h.statuses?.stunned) return s;
    const m = (i === hi ? /damage this Hero takes is reduced by (\d+)/i : /damage your other Heroes take[^.]* reduced by (\d+)/i).exec(text(engine, h.name));
    return s + (m ? +m[1] : 0);
  }, 0);
}
const schluessel = (z) => `${z.owner}:${z.heroIdx}:${z.type === 'hero' ? 'h' : z.instId ?? z.slotIdx}`;
const standVon = (engine, z) => (z.type === 'hero' ? engine.gs.players[z.owner]?.heroes?.[z.heroIdx]?.hp : (engine.cardInstances || []).find(c => c.id === z.instId && c.zone === 'support')?.counters?.currentHp);
/** Der letzte geplante Treffer: kam weniger an als erwartet (Schild, Verringerung, Schutz), merkt sich der Plan das für diesen Zug. */
function pruefeLetzten(engine) {
  const l = engine._trefferLetzter;
  engine._trefferLetzter = null;
  if (!l || l.zug !== engine.gs.turn) return;
  const jetzt = standVon(engine, l.ziel);
  if (Number.isFinite(jetzt) && Number.isFinite(l.stand) && l.stand - jetzt < l.schaden && jetzt > 0) (engine._trefferWirkung ||= {})[schluessel(l.ziel)] = { zug: engine.gs.turn, w: Math.max(0, l.stand - jetzt) };
}
function wirksam(engine, z, schaden) {
  const e = engine._trefferWirkung?.[schluessel(z)];
  if (e?.zug === engine.gs.turn) return Math.min(schaden, e.w);
  return z.type === 'hero' ? Math.max(0, schaden - verringerung(engine, engine.gs.players[z.owner], z.heroIdx)) : schaden;
}

function plan(engine, pi, anzahl, { schaden = 50, erlaubt = null } = {}) {
  const oi = engine.opponentOf(pi), gs = engine.gs;
  if (gs.firstTurnProtectedPlayer === oi || !(anzahl > 0)) return [];
  const ps = gs.players[oi], lebende = (ps.heroes || []).map((h, i) => i).filter(i => lebt(ps.heroes[i])), nutzen = nutzenJeCreature(engine, oi), ziele = [];
  for (const hi of lebende) {
    const h = ps.heroes[hi], z = { type: 'hero', owner: oi, heroIdx: hi };
    if (h.statuses?.shielded || h.statuses?.immune_damage || (erlaubt && !erlaubt(z))) continue;
    const an = wirksam(engine, z, schaden);
    if (an <= 0) continue;
    const g = heldGefahr(engine, oi, hi), anteil = 1 - h.hp / Math.max(h.hp, h.maxHp || 400), klein = KLEIN * (0.5 + 0.9 * g) * (1 + 0.5 * anteil) * an / schaden;
    ziele.push({ ziel: z, noetig: Math.ceil(h.hp / an), klein, bonus: lebende.length === 1 ? LETZTER_HERO : HERO_TOT + 80 * g });
  }
  for (const c of creatures(engine, oi)) {
    const z = { type: 'equip', owner: c.owner, heroIdx: c.heroIdx, slotIdx: c.zoneSlot, instId: c.id };
    if (engine.isOmniImmune?.(c, pi) || c.name === 'Pollution Token' || (erlaubt && !erlaubt(z))) continue;
    const an = wirksam(engine, z, schaden);
    if (an <= 0) continue;
    const e = creatureErtrag(engine, c), gefaehrlich = e >= GEFAEHRLICH_AB;
    ziele.push({ ziel: z, noetig: Math.max(1, Math.ceil(hp(engine, c) / an)), klein: gefaehrlich ? 11 : 2, bonus: (gefaehrlich ? 25 + Math.min(90, e) : 4) + nutzen });
  }
  // Rucksack: welche Ziele werden ganz besiegt? Der Rest der Treffer geht als Kleinschaden auf das beste übrige Ziel.
  const best = Array.from({ length: anzahl + 1 }, () => ({ w: 0, wahl: [] }));
  ziele.forEach((z, i) => {
    if (z.noetig > anzahl) return;
    for (let k = anzahl; k >= z.noetig; k--) {
      const w = best[k - z.noetig].w + z.bonus + z.klein * z.noetig;
      if (w > best[k].w) best[k] = { w, wahl: [...best[k - z.noetig].wahl, i] };
    }
  });
  let top = null;
  for (let k = 0; k <= anzahl; k++) {
    const { w, wahl } = best[k], uebrig = ziele.map((z, i) => ({ z, i })).filter(x => !wahl.includes(x.i) && x.z.noetig > anzahl - k).sort((a, b) => b.z.klein - a.z.klein)[0], rest = anzahl - k;
    const summe = w + (uebrig && rest ? uebrig.z.klein * rest : 0);
    if (!top || summe > top.summe) top = { summe, wahl, uebrig: rest ? uebrig : null, rest };
  }
  const l = top.wahl.map(i => ({ ziel: ziele[i].ziel, treffer: ziele[i].noetig, tot: true, wert: ziele[i].bonus + ziele[i].klein * ziele[i].noetig })).sort((a, b) => b.wert / b.treffer - a.wert / a.treffer);
  if (top.uebrig) l.push({ ziel: top.uebrig.z.ziel, treffer: top.rest, tot: false, wert: top.uebrig.z.klein * top.rest });
  return l;
}

/** Ziel-ID für den nächsten Treffer aus `validTargets`, wenn insgesamt noch `anzahl` Treffer kommen; `undefined` = keine Meinung. */
function naechstes(engine, pi, validTargets, anzahl, opts = {}) {
  const passt = (t, z) => t && !t.ineligible && !t.wirkungslos && t.owner === z.owner && t.heroIdx === z.heroIdx && (z.type === 'hero' ? t.type === 'hero' : t.type !== 'hero' && (t.slotIdx ?? t.zoneSlot) === z.slotIdx);
  const finde = (z) => (validTargets || []).find(t => passt(t, z));
  if (!engine._inMctsSim) pruefeLetzten(engine);
  const p = plan(engine, pi, anzahl, { ...opts, erlaubt: (z) => !!finde(z) })[0], t = p && finde(p.ziel);
  if (t && !engine._inMctsSim) engine._trefferLetzter = { ziel: p.ziel, stand: standVon(engine, p.ziel), schaden: opts.schaden || 50, zug: engine.gs.turn };
  return t ? [t.id] : undefined;
}

// ── Ein einzelner großer Treffer (Demon's Gate, Toras) ────────────────────────
/** Was ist ein Treffer von `schaden` auf dieses Ziel (aus `stand`) wert? */
function wert(z, schaden, letzter) {
  const s = Math.min(schaden, z.hp);
  if (z.art === 'hero') return s >= z.hp ? (letzter ? 2000 : 150 + 90 * z.g) + 0.15 * s : 0.2 * s * (0.7 + 0.7 * z.g);
  return s >= z.hp ? (z.e >= 15 ? 30 + Math.min(90, z.e) : 8) + z.nutzen : 0.02 * s;
}
/** Alle Ziele des Gegners, die Schaden nehmen: Heroes (Gefahr `g`) und Creatures (Ertrag `e`, Nutzen der bloßen Zahl). */
function stand(engine, pi) {
  const oi = engine.opponentOf(pi), ps = engine.gs.players[oi], nutzen = nutzenJeCreature(engine, oi);
  const heroes = (ps.heroes || []).map((h, i) => ({ h, i })).filter(x => lebt(x.h) && !x.h.statuses?.shielded && !x.h.statuses?.immune_damage).map(x => ({ art: 'hero', owner: oi, heroIdx: x.i, hp: x.h.hp, g: heldGefahr(engine, oi, x.i) }));
  const kreaturen = (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === oi && engine.zaehltAlsCreature(c) && !engine.isOmniImmune?.(c, pi))
    .map(c => ({ art: 'creature', owner: c.owner, heroIdx: c.heroIdx, slotIdx: c.zoneSlot, id: c.id, hp: hp(engine, c), e: creatureErtrag(engine, c), nutzen }));
  return [...heroes, ...kreaturen];
}
/** `ziele` nach den Treffern `[[Index, Schaden], …]`: Wert und neuer Stand. */
function schlage(ziele, treffer) {
  const neu = ziele.map(z => ({ ...z }));
  let w = 0;
  for (const [i, s] of treffer) {
    const z = neu[i];
    if (!z || z.hp <= 0) continue;
    w += wert(z, s, z.art === 'hero' && neu.filter(x => x.art === 'hero' && x.hp > 0).length === 1);
    z.hp -= Math.min(s, z.hp);   // engine-direkt-ok: lokale Kopie für die Schadensrechnung, nicht der Spielzustand
  }
  return { w, ziele: neu };
}
/** Einzeltreffer: das beste Ziel. */
function einzel(ziele, schaden) {
  let best = null;
  ziele.forEach((z, i) => { if (z.hp > 0) { const r = schlage(ziele, [[i, schaden]]); if (!best || r.w > best.w) best = { ...r, i }; } });
  return best;
}
/** Chain Lightning: der Gegner verteilt 200/150/100, seine Heroes zuerst — er nimmt die für uns schlechteste Verteilung. */
function kette(ziele) {
  const h = ziele.map((z, i) => ({ z, i })).filter(x => x.z.hp > 0), reihe = [...h.filter(x => x.z.art === 'hero'), ...h.filter(x => x.z.art !== 'hero').sort((a, b) => wert(a.z, 100) - wert(b.z, 100))].slice(0, 3).map(x => x.i);
  const plaetze = reihe.length < 3 || h.filter(x => x.z.art === 'hero').length === 3 ? [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] : [[0, 1, 2]];
  let min = null;
  for (const p of plaetze) { const t = [200, 150, 100].map((s, k) => [reihe[p[k]], s]).filter(x => x[0] != null), r = schlage(ziele, t); if (!min || r.w < min.w) min = r; }
  return min;
}
/** Gehört dieses wählbare Ziel zu diesem Eintrag aus `stand`? */
const passt = (t, z) => t.owner === z.owner && t.heroIdx === z.heroIdx && (z.art === 'hero' ? t.type === 'hero' : t.type !== 'hero' && (t.slotIdx ?? t.zoneSlot) === z.slotIdx);

module.exports = { plan, naechstes, nutzenJeCreature, creatureErtrag, heldGefahr, verringerung, wert, stand, passt, schlage, einzel, kette };
