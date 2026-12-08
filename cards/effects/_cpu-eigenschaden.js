// ═══════════════════════════════════════════
//  CPU: Schaden auf EIGENE Ziele verteilen (erzwungene Wahl)
//
//  Spielgestalter-Regel (8.12.2026): Muss die CPU Schaden an eigenen Zielen allokieren (Gathering Storm, Kit, Big Oopsie,
//  Cardinal Beast Qinglong, Bottled Lightning, Rückstoß von Fire Bolts …), wählt sie in dieser Reihenfolge:
//    1. Ziele, deren Tod ihr nützt          (`cpuMeta.todNuetzt` der Kreatur, sonst `preferDead`/Todesnutzen ≥ 25)
//    2. Ziele, die schadensimmun sind       (Immunität/Schutz gegen diese Quelle, Multiplikator 0)
//    3. Ziele, deren Tod abwendbar ist      (`cpuMeta.todAbwendbar`, z. B. Cute Phoenix mit Wiederbelebung)
//    4. dann die Ziele mit dem kleinsten Wert und die, die am meisten aushalten
//       (Überlebende: Wert × Anteil der HP, den der Treffer kostet; ein Tod kostet mehr als jeder Kratzer, ein Held mehr als
//       jede Kreatur, der letzte lebende Held fast unendlich)
//  Stufe 1 und 3 zählen nur, wenn der Treffer das Ziel wirklich besiegt.
//
//  Greift bei Zielwahlen, deren Ziele ALLE dem Wählenden gehören, die Schaden tragen (`config.damage`/`baseDamage`) und
//  nicht abbrechbar sind (oder `selfDamage`), und bei Kettenwahlen (`chainTargetPick`, Schäden je Schritt) unter eigenen Zielen.
//  Mehrere Treffer: Summe der Kosten minimal (gleiche Schäden: die k billigsten; abgestufte Schäden: beste Zuordnung).
// ═══════════════════════════════════════════

'use strict';

const KreaturenBilanz = require('./_kreaturen-bilanz');
const { loadCardEffect } = require('./_loader');

const KOSTEN_NUTZEN = -3000;
const KOSTEN_IMMUN = -2000;
const KOSTEN_ABWENDBAR = -1000;
const KOSTEN_KREATUR_TOD = 1000;
const KOSTEN_HELD_TOD = 5000;
const KOSTEN_LETZTER_HELD = 1e6;
/** Ab diesem Todesnutzen (Brettskala: ein Slot ist 30 wert, Boden 5) gilt der Tod einer Kreatur als Gewinn — und nur, wenn er ihren Brettwert übersteigt. */
const NUTZEN_SCHWELLE = 25;
/** Brute-Force-Zuordnung nur bis zu dieser Zahl von Varianten (n·(n−1)·…); darüber gierig Schritt für Schritt. */
const MAX_VARIANTEN = 20000;

function num(v) { return Number.isFinite(Number(v)) ? Number(v) : 0; }

function schadenAus(config) {
  const d = num(config?.damage) || num(config?.baseDamage);
  return d > 0 ? d : 0;
}

function seiteVon(engine, inst) {
  try { if (typeof engine.physicalSide === 'function') return engine.physicalSide(inst); } catch { /* Besitzer */ }
  return inst?.owner;
}

function kontrolleurVon(engine, t) {
  if (!t) return null;
  if (t.type === 'hero') {
    const hero = engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
    try { if (hero && typeof engine.heroSideOf === 'function') return engine.heroSideOf(t.owner, hero); } catch { /* Brettseite */ }
    return t.owner;
  }
  const inst = instanzVon(engine, t);
  return inst ? (inst.controller ?? inst.owner) : t.owner;
}

function instanzVon(engine, t) {
  if (!t || t.type === 'hero') return null;
  if (t.cardInstance) return t.cardInstance;
  const slot = t.slotIdx ?? t.zoneSlot;
  return (engine.cardInstances || []).find(c => c.zone === 'support' && c.heroIdx === t.heroIdx
    && c.zoneSlot === slot && seiteVon(engine, c) === t.owner) || null;
}

function gegnerVon(engine, pi) {
  try { if (typeof engine.opponentOf === 'function') return engine.opponentOf(pi); } catch { /* zwei Spieler */ }
  return pi === 0 ? 1 : 0;
}

/** Wer verursacht den Schaden? Rückstoß/`selfDamage` der Wählende selbst, sonst (Gathering Storm, Kit, Big Oopsie, Qinglong …) sein Gegner. */
function quelleAus(engine, pi, config) {
  const titel = String(config?.title || config?.source || '');
  const name = titel.replace(/\s+—\s+Recoil$/, '');
  const selbst = config?.selfDamage === true || /recoil/i.test(titel) || /recoil/i.test(String(config?.description || ''));
  const owner = Number.isInteger(config?.sourceOwner) ? config.sourceOwner : (selbst ? pi : gegnerVon(engine, pi));
  return { name, owner, controller: owner, heroIdx: -1 };
}

function lebendeHelden(engine, pi) {
  return (engine.gs.players[pi]?.heroes || []).filter(h => h?.name && h.hp > 0).length;
}

/**
 * Bewertet EIN eigenes Ziel für einen Treffer von `schaden`.
 * @returns {{ stufe: 0|1|2|3, kosten: number, wirksam: number, hp: number, stirbt: boolean, wert: number }}
 *   stufe 0 = Tod nützt, 1 = immun, 2 = Tod abwendbar, 3 = Rest (Wert/Aushalten)
 */
function bewerteZiel(engine, pi, t, schaden, quelle, opts = {}) {
  const gs = engine.gs;
  const damageType = opts.damageType || 'other';
  if (t?.type === 'hero') {
    const hero = gs.players[t.owner]?.heroes?.[t.heroIdx];
    if (!hero?.name) return { stufe: 3, kosten: KOSTEN_LETZTER_HELD, wirksam: 0, hp: 0, stirbt: false, wert: 0 };
    const hp = num(hero.hp);
    let immun = false;
    try { immun = !!engine.heroTakesNoDamageFromSource?.(t.owner, t.heroIdx, quelle, damageType); } catch { immun = false; }
    let faktor = 1;
    if (!immun) {
      try {
        const { BUFF_EFFECTS } = require('./_hooks');
        for (const k of Object.keys(hero.buffs || {})) {
          const f = BUFF_EFFECTS[k]?.damageMultiplier;
          if (typeof f === 'number') faktor *= f;
        }
      } catch { faktor = 1; }
    }
    const wirksam = immun ? 0 : Math.ceil(schaden * faktor);
    const todgeweiht = hero._forceKillAtTurnEnd === gs.turn;
    let wert = 200;
    if (typeof opts.heldWert === 'function') {
      try { const v = opts.heldWert(engine, t.owner, t.heroIdx); if (Number.isFinite(v)) wert = 200 + 40 * v; } catch { /* Standard */ }
    }
    if (todgeweiht) wert = 5;
    if (wirksam <= 0) return { stufe: 1, kosten: KOSTEN_IMMUN, wirksam: 0, hp, stirbt: false, wert };
    const stirbt = wirksam >= hp;
    if (stirbt) {
      if (todgeweiht) return { stufe: 3, kosten: 5, wirksam, hp, stirbt, wert };
      const letzter = lebendeHelden(engine, kontrolleurVon(engine, t) ?? pi) <= 1;
      return { stufe: 3, kosten: letzter ? KOSTEN_LETZTER_HELD : KOSTEN_HELD_TOD + wert, wirksam, hp, stirbt, wert };
    }
    return { stufe: 3, kosten: wert * wirksam / Math.max(1, hp), wirksam, hp, stirbt, wert };
  }

  const inst = instanzVon(engine, t);
  if (!inst) return { stufe: 3, kosten: KOSTEN_KREATUR_TOD, wirksam: schaden, hp: 0, stirbt: true, wert: 0 };
  let cd = null;
  try { cd = engine.getEffectiveCardData?.(inst) || engine._getCardDB?.()[inst.name]; } catch { cd = null; }
  const hp = num(inst.counters?.currentHp ?? cd?.hp);
  let immun = false;
  try {
    const sa = KreaturenBilanz.schutzAnteil(engine, quelle, inst, 'damage', {
      amount: schaden, damageType, sourceOwner: quelle.owner, gerichtet: true, nurSicher: !!engine._inMctsSim,
    });
    immun = sa.geschuetzt && !sa.weich;
  } catch { immun = false; }
  const wirksam = immun ? 0 : Math.ceil(schaden * KreaturenBilanz.schadensFaktor(inst));
  let wert = 40;
  try { wert = KreaturenBilanz.kreaturWert(engine, inst); } catch { /* Standard */ }
  if (wirksam <= 0) return { stufe: 1, kosten: KOSTEN_IMMUN, wirksam: 0, hp, stirbt: false, wert };
  const stirbt = wirksam >= hp;
  if (stirbt) {
    const meta = loadCardEffect(inst.name)?.cpuMeta || {};
    const negiert = !!(inst.counters?.negated || inst.counters?.nulled);
    const ctx = { quelle, damageType, schaden: wirksam, waehler: pi };
    if (!negiert) {
      const nutzen = todNutzen(engine, inst, meta, ctx, opts);
      if (nutzen > 0) return { stufe: 0, kosten: KOSTEN_NUTZEN - Math.min(500, nutzen), wirksam, hp, stirbt, wert };
      if (typeof meta.todAbwendbar === 'function') {
        let ab = false;
        try { ab = !!meta.todAbwendbar(engine, inst, ctx); } catch { ab = false; }
        if (ab) return { stufe: 2, kosten: KOSTEN_ABWENDBAR + 0.1 * wert, wirksam, hp, stirbt, wert };
      }
    }
    return { stufe: 3, kosten: KOSTEN_KREATUR_TOD + wert, wirksam, hp, stirbt, wert };
  }
  return { stufe: 3, kosten: wert * wirksam / Math.max(1, hp), wirksam, hp, stirbt, wert };
}

/** Nutzen des Todes dieser Kreatur für ihren Kontrolleur (> 0 = Stufe 1), 0 = keiner. */
function todNutzen(engine, inst, meta, ctx, opts) {
  if (typeof meta.todNuetzt === 'function') {
    let r = false;
    try { r = meta.todNuetzt(engine, inst, ctx); } catch { r = false; }
    if (r === true) return Math.max(NUTZEN_SCHWELLE, num(typeof meta.onDeathBenefit === 'number' ? meta.onDeathBenefit : 0));
    if (Number.isFinite(r)) return Math.max(0, r);
    return 0;   // die Karte weiß es genau: kein Nutzen
  }
  let roh = 0;
  if (typeof opts.todeswert === 'function') {
    try { roh = num(opts.todeswert(engine, inst)); } catch { roh = 0; }
  } else {
    const d = meta.onDeathBenefit;
    try { roh = num(typeof d === 'function' ? d(engine, inst) : d); } catch { roh = 0; }
  }
  if (meta.preferDead === true && roh > 0) return Math.max(roh, 1);
  // Netto: der Nutzen (eigener Todesnutzen + Kettenquellen wie Cute Phoenix, Loyal Terrier) muss den Brettwert der Kreatur übersteigen.
  let brett = 0;
  try { brett = num(KreaturenBilanz.brettWert(engine, inst)); } catch { brett = 0; }
  return roh >= Math.max(NUTZEN_SCHWELLE, brett) ? roh : 0;
}

/** Gehören alle Ziele dem Wählenden (nach Kontrolle oder Brettseite)? */
function alleEigen(engine, pi, ziele) {
  return Array.isArray(ziele) && ziele.length > 0 && ziele.every(t => t && (t.owner === pi || kontrolleurVon(engine, t) === pi));
}

/** Greift die Regel für diese Zielwahl? (`promptEffectTarget`) */
function gilt(engine, pi, validTargets, config) {
  if (!config || config.isHealing || config._abilityCost) return false;
  if (config.cancellable !== false && config.selfDamage !== true) return false;
  if (schadenAus(config) <= 0) return false;
  return alleEigen(engine, pi, (validTargets || []).filter(t => t && !t.ineligible));
}

/**
 * Beste Zuordnung von `schaeden` (je ein Treffer) auf verschiedene Ziele: minimale Summe der Kosten.
 * @returns {object[]} gewählte Ziele in Schritt-Reihenfolge
 */
function ordne(engine, pi, ziele, schaeden, quelle, opts = {}) {
  const n = ziele.length;
  const k = Math.min(schaeden.length, n);
  if (k <= 0) return [];
  const cache = new Map();
  const kosten = (i, d) => {
    const key = i + '|' + d;
    if (!cache.has(key)) cache.set(key, bewerteZiel(engine, pi, ziele[i], d, quelle, opts).kosten);
    return cache.get(key);
  };
  // „Helden zuerst" (Chain Lightning): solange ein lebender Held frei ist, darf nur ein Held gewählt werden.
  const istHeld = ziele.map(t => t?.type === 'hero');
  const erlaubt = opts.heldenZuerst
    ? (i, benutzt) => istHeld[i] || !istHeld.some((h, j) => h && !benutzt[j])
    : () => true;
  const gleich = schaeden.slice(0, k).every(d => d === schaeden[0]);
  if (gleich) {
    const idx = ziele.map((_, i) => i).sort((a, b) => (opts.heldenZuerst ? (istHeld[b] - istHeld[a]) : 0) || (kosten(a, schaeden[0]) - kosten(b, schaeden[0])));
    return idx.slice(0, k).map(i => ziele[i]);
  }
  let varianten = 1;
  for (let s = 0; s < k; s++) varianten *= (n - s);
  if (varianten > MAX_VARIANTEN) {
    const benutzt = new Array(n).fill(false);
    const out = [];
    for (let s = 0; s < k; s++) {
      let best = null;
      for (let i = 0; i < n; i++) {
        if (benutzt[i] || !erlaubt(i, benutzt)) continue;
        if (best == null || kosten(i, schaeden[s]) < kosten(best, schaeden[s])) best = i;
      }
      if (best == null) break;
      benutzt[best] = true;
      out.push(ziele[best]);
    }
    return out;
  }
  let bestSumme = Infinity, bestWahl = null;
  const wahl = [];
  const benutzt = new Array(n).fill(false);
  const suche = (s, summe) => {   // ohne Beschneidung: Kosten können negativ sein (Stufen 0–2)
    if (s === k) { if (summe < bestSumme) { bestSumme = summe; bestWahl = wahl.slice(); } return; }
    for (let i = 0; i < n; i++) {
      if (benutzt[i] || !erlaubt(i, benutzt)) continue;
      benutzt[i] = true; wahl.push(i);
      suche(s + 1, summe + kosten(i, schaeden[s]));
      wahl.pop(); benutzt[i] = false;
    }
  };
  suche(0, 0);
  return (bestWahl || []).map(i => ziele[i]);
}

function logWahl(engine, pi, titel, gewaehlt, schaeden, quelle, opts) {
  try {
    if (engine._inMctsSim || typeof engine.log !== 'function') return;
    engine.log('cpu_eigenschaden', {
      player: engine.gs.players[pi]?.username, karte: titel,
      ziele: gewaehlt.map((t, s) => {
        const b = bewerteZiel(engine, pi, t, schaeden[Math.min(s, schaeden.length - 1)], quelle, opts);
        return `${t.cardName}:${b.stufe}`;
      }).join(','),
    });
  } catch { /* nur Protokoll */ }
}

/**
 * Zielwahl (`promptEffectTarget`): IDs der gewählten Ziele, oder undefined, wenn die Regel nicht greift.
 * opts: { heldWert(engine, pi, hi), todeswert(engine, inst) } — Werte aus dem CPU-Gehirn (ohne zyklischen require)
 */
function wahl(engine, pi, validTargets, config, opts = {}) {
  if (!gilt(engine, pi, validTargets, config)) return undefined;
  const ziele = validTargets.filter(t => t && !t.ineligible);
  const schaden = schadenAus(config);
  const min = Math.max(1, num(config.minRequired) || 1);
  const max = num(config.maxTotal ?? config.maxSelect) || min;
  const k = Math.min(ziele.length, Math.max(1, Math.min(min, max)));
  const quelle = quelleAus(engine, pi, config);
  const o = { ...opts, damageType: config.damageType || opts.damageType };
  const schaeden = new Array(k).fill(schaden);
  const gewaehlt = ordne(engine, pi, ziele, schaeden, quelle, o);
  if (gewaehlt.length === 0) return undefined;
  logWahl(engine, pi, config.title, gewaehlt, schaeden, quelle, o);
  return gewaehlt.map(t => t.id);
}

/** Kettenwahl (`chainTargetPick`, Schäden je Schritt) unter eigenen Zielen: `{ selectedTargets }` oder undefined. */
function kettenWahl(engine, pi, pd, opts = {}) {
  if (pd?.type !== 'chainTargetPick' || Array.isArray(pd.steps)) return undefined;
  const ziele = pd.targets || [];
  const schaeden = (pd.damages || []).map(num).filter(d => d > 0);
  if (schaeden.length === 0 || !alleEigen(engine, pi, ziele)) return undefined;
  const quelle = quelleAus(engine, pi, { title: pd.title, sourceOwner: pd.sourceOwner });
  const o = { ...opts, damageType: pd.damageType || opts.damageType, heldenZuerst: !!pd.heroesFirst };
  const gewaehlt = ordne(engine, pi, ziele, schaeden, quelle, o);
  if (gewaehlt.length === 0) return undefined;
  logWahl(engine, pi, pd.title, gewaehlt, schaeden, quelle, o);
  return { selectedTargets: gewaehlt };
}

module.exports = { wahl, kettenWahl, gilt, bewerteZiel, ordne, quelleAus, NUTZEN_SCHWELLE };
