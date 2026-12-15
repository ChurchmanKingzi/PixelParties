'use strict';

const { opponentOfGs } = require('./_opp');
// ═══════════════════════════════════════════════════════════════════
//  METAMORPHOSIS OF SERKET — GEMEINSAMES VOKABULAR DES LERNKANALS (Form 10, 6.12.2026)
//
//  „Die CPU braucht einen eigenen Lernkanal, der — wenn Metamorphosis im Deck ist — auswertet, WANN die Karte sich lohnt: eine bestimmte
//   Creature wird unbedingt gebraucht, ein Held hat seinen Zweck erfüllt (z. B. Willy), ein Held wurde vom Gegner quasi ausgeschaltet
//   (z. B. durch das Entfernen seiner Abilities) …"
//
//  Die Karte opfert einen eigenen Helden samt seinen Creatures und legt dafür eine Creature (Level ≤ 1 % der HP) aus Hand oder Deck
//  aufs Brett; solange sie liegt, ist der Held nicht wiederbelebbar. Ob das lohnt, hängt an Held, Lage und Creature — es gibt keine feste
//  Rangfolge: darum wird es gelernt, nicht verdrahtet.
//
//  ── WARUM EIN GEMEINSAMES MODUL ───────────────────────────────────
//  Die Tags müssen im TRAINER (aus dem rohen Kontext einer aufgezeichneten Entscheidung) und zur LAUFZEIT (aus dem lebenden Spiel) BIT-GLEICH
//  entstehen (Vorbild: `_hero-creature-learn-shared.js`, `_area-removal-shared.js`). Ein Modul, zwei Aufrufer:
//
//    rohKontext(engine, pi, heroIdx, pool)  → was der Recorder mitschreibt (roh, unbewertet)
//    kandidatenTags(roh, k)                 → die Tags EINER angebotenen Creature
//    lageTags(roh)                          → Tags der Entscheidung selbst (Held, Lage)
//    heuristik(roh)                         → Startwert OHNE Training (Creature oder null)
//
//  ── DER ROHE KONTEXT (`sk`, eine Zeile je Held, Phase und Zug) ──────
//    hn      Name des Helden, der geopfert würde (Identität: 》Willy hat seinen Zweck erfüllt《 ist je Held lernbar)
//    hp, mx  aktuelle / maximale HP des Helden (die HP bestimmen die Obergrenze der Creature-Stufe)
//    ab      Anzahl der Ability-Karten des Helden (0 = ausgeschaltet/ohne Zweck: 》Abilities entfernt《)
//    ne      Bitmaske der lähmenden Zustände: 1 eingefroren, 2 betäubt, 4 negiert (der Held kann nichts mehr tun)
//    hu      der Held hat seinen Helden-Effekt in dieser Runde schon benutzt (sein Beitrag steht)
//    el      lebende eigene Helden (der letzte Held darf nie geopfert werden → kein Kanal)
//    sp, sv  Creatures in seinen Support Zones (werden mitgeopfert) und deren Stufensumme
//    bd, bo  Creatures auf dem eigenen / gegnerischen Brett
//    hd, dk  Handgröße / Deckgröße
//    oh      lebende gegnerische Helden; ol = niedrigste HP unter ihnen
//    pl      der Pool: je Creature { n: Name, p: 'h' Hand | 'd' Deck, lv, hp, ob/ac/ax/dt (Wirkung wie bei Form 9), cp: Kopien in Hand+Deck,
//            on: gleichnamige Creature schon auf dem eigenen Brett }
//
//  Der Recorder schreibt ROH (Aufzeichnen ist gratis, nicht nachholbar); abgeleitet wird erst hier, damit Schwellen ohne neuen Sammellauf
//  änderbar bleiben. Reines Datenmodul: nie ein Wurf.
// ═══════════════════════════════════════════════════════════════════

const MAX_POOL = 24;
const NE_BITS = { frozen: 1, stunned: 2, negated: 4 };

function stufe(v, grenzen, namen) {
  for (let i = 0; i < grenzen.length; i++) if (v <= grenzen[i]) return namen[i];
  return namen[namen.length - 1];
}

function kreaturenAuf(ps, db) {
  let n = 0;
  try {
    for (const hz of (ps?.supportZones || [])) for (const slot of (hz || [])) for (const name of (slot || [])) {
      if (/creature/i.test(String(db?.[name]?.cardType || ''))) n++;
    }
  } catch { /* Beiwerk */ }
  return n;
}

function wirkungsFlags(name, loadFx) {
  const f = { ob: 0, ac: 0, ax: 0, dt: 0 };
  try {
    const s = typeof loadFx === 'function' ? loadFx(name) : null;
    if (!s) return f;
    if (s.hooks && typeof s.hooks.onPlay === 'function') f.ob = 1;
    if (s.creatureEffect && typeof s.onCreatureEffect === 'function') { if (s.creatureActionCost) f.ax = 1; else f.ac = 1; }
    if (s.hooks && typeof s.hooks.onCreatureDeath === 'function') f.dt = 1;
  } catch { /* Beiwerk */ }
  return f;
}

/** Roher Kontext einer Entscheidung aus Sicht von `pi` für den Helden `heroIdx`. `pool` = [{ name, pile: 'hand'|'deck', level }]. */
function rohKontext(engine, pi, heroIdx, pool) {
  const k = { hn: '', hp: 0, mx: 0, ab: 0, ne: 0, hu: 0, el: 0, sp: 0, sv: 0, bd: 0, bo: 0, hd: 0, dk: 0, oh: 0, ol: 0, pl: [] };
  try {
    const gs = engine?.gs;
    const ps = gs?.players?.[pi];
    const os = gs?.players?.[opponentOfGs(gs, pi)];
    const db = engine?._getCardDB ? engine._getCardDB() : {};
    const { loadCardEffect } = require('./_loader');
    const hero = ps?.heroes?.[heroIdx];
    k.hn = String(hero?.baseName || hero?.name || '');
    k.hp = Math.max(0, Math.round(hero?.hp || 0));   // engine-direkt-ok: Merkmalsvektor der CPU, kein Spielwert
    k.mx = Math.max(0, Math.round(hero?.maxHp || hero?.hp || 0));
    for (const slot of (ps?.abilityZones?.[heroIdx] || [])) if ((slot || []).length) k.ab++;
    for (const [st, bit] of Object.entries(NE_BITS)) if (hero?.statuses?.[st]) k.ne |= bit;
    try { k.hu = (gs?.hoptUsed?.[`hero-effect:${pi}:${heroIdx}`] === gs?.turn) ? 1 : 0; } catch { k.hu = 0; }
    k.el = (ps?.heroes || []).filter(h => h?.name && h.hp > 0).length;
    for (const slot of (ps?.supportZones?.[heroIdx] || [])) {
      for (const name of (slot || [])) {
        if (!/creature/i.test(String(db?.[name]?.cardType || ''))) continue;
        k.sp++; k.sv += Number(db[name].level) || 0;   // stufe-ok: Kartenmerkmal gelernter Modelle (gedruckte Kreaturenstufe)
      }
    }
    k.bd = kreaturenAuf(ps, db);
    k.bo = kreaturenAuf(os, db);
    k.hd = (ps?.hand || []).length;
    k.dk = (ps?.mainDeck || []).length;
    const gegner = (os?.heroes || []).filter(h => h?.name && h.hp > 0);
    k.oh = gegner.length;
    k.ol = gegner.length ? Math.round(Math.min(...gegner.map(h => h.hp))) : 0;
    const eigene = new Set();
    for (const hz of (ps?.supportZones || [])) for (const slot of (hz || [])) for (const n of (slot || [])) eigene.add(n);
    const kopien = (n) => (ps?.hand || []).filter(x => x === n).length + (ps?.mainDeck || []).filter(x => x === n).length;
    for (const c of (pool || []).slice(0, MAX_POOL)) {
      const cd = db[c.name] || {};
      k.pl.push({
        n: c.name, p: c.pile === 'deck' ? 'd' : 'h', lv: Number.isFinite(Number(c.level)) ? Number(c.level) : (Number(cd.level) || 0),   // stufe-ok: Kartenmerkmal gelernter Modelle (Identität der Kreatur, gedruckt)
        hp: Math.max(0, Math.round(Number(cd.hp) || 0)), cp: kopien(c.name), on: eigene.has(c.name) ? 1 : 0, ...wirkungsFlags(c.name, loadCardEffect),
      });
    }
  } catch { /* Beiwerk */ }
  return k;
}

/** Tags EINER angebotenen Creature `k` (Eintrag aus `roh.pl`). */
function kandidatenTags(roh, k) {
  const tags = [];
  try {
    if (!k) return tags;
    tags.push('src:' + (k.p === 'd' ? 'deck' : 'hand'));
    tags.push('lv:' + stufe(k.lv, [0, 1, 2, 4], ['0', '1', '2', '3-4', '5+']));
    if (k.ob) tags.push('fx:summon');
    if (k.ac) tags.push('fx:active');
    if (k.ax) tags.push('fx:action');
    if (k.dt) tags.push('fx:death');
    if (!k.ob && !k.ac && !k.ax && !k.dt) tags.push('fx:none');
    tags.push('cp:' + stufe(k.cp || 1, [1, 2], ['1', '2', '3+']));      // wie viele Kopien (Hand + Deck): 》die einzige Kopie《 = wird unbedingt gebraucht
    if (k.on) tags.push('on:1');                                        // gleichnamige Creature steht schon
    const r = roh || {};
    if (k.hp > 0 && r.hp > 0) {
      const q = k.hp / r.hp;                                            // Karten-HP der Creature gegen die HP des Helden: 》kleiner Tausch《 oder 》Upgrade《
      tags.push('hpr:' + (q < 0.3 ? 'small' : q < 0.7 ? 'half' : q < 1.2 ? 'even' : 'big'));
    }
    if (r.hp > 0) tags.push('lvr:' + stufe(k.lv * 100 / r.hp, [0.34, 0.67], ['low', 'mid', 'cap']));   // wie weit die Creature die Stufen-Obergrenze ausreizt
  } catch { /* Beiwerk */ }
  return tags;
}

/** Tags der Entscheidung selbst (für jede angebotene Creature dieselben): Held, Lage. */
function lageTags(roh) {
  const tags = [];
  try {
    const r = roh || {};
    if (r.hn) tags.push('hero:' + r.hn);                                // Identität des Opfers (Willy: Zweck erfüllt …)
    const q = r.mx > 0 ? r.hp / r.mx : 1;
    tags.push('hp:' + (q >= 0.7 ? 'full' : q >= 0.3 ? 'mid' : 'low'));
    tags.push('ab:' + stufe(r.ab || 0, [0, 1, 2], ['0', '1', '2', '3']));   // 》Abilities entfernt《 = ab:0
    if (r.ne) tags.push('neut:1');                                      // eingefroren / betäubt / negiert
    if (r.ne & 1) tags.push('neut:frozen');
    if (r.ne & 2) tags.push('neut:stunned');
    if (r.ne & 4) tags.push('neut:negated');
    tags.push('done:' + (r.hu ? 1 : 0));                                // Helden-Effekt schon benutzt
    tags.push('el:' + stufe(r.el || 0, [2, 3], ['1-2', '3']));
    tags.push('sp:' + stufe(r.sp || 0, [0, 1, 2], ['0', '1', '2', '3']));   // Creatures, die mitgeopfert werden (der Preis)
    tags.push('spv:' + stufe(r.sv || 0, [0, 3, 7], ['none', 'low', 'mid', 'high']));
    tags.push('bd:' + stufe(r.bd || 0, [0, 2, 4], ['0', '1-2', '3-4', '5+']));
    tags.push('bo:' + stufe(r.bo || 0, [0, 2, 4], ['0', '1-2', '3-4', '5+']));
    tags.push('hd:' + stufe(r.hd || 0, [1, 3], ['0-1', '2-3', '4+']));
    tags.push('oh:' + stufe(r.oh || 0, [1, 2], ['1', '2', '3']));
    if (r.oh && r.ol > 0) tags.push('ol:' + (r.ol <= 150 ? 'kill' : r.ol <= 300 ? 'low' : 'high'));   // der Gegner steht kurz vorm Fall: Tempo zählt
    const n = (r.pl || []).length;
    tags.push('pool:' + stufe(n, [1, 3], ['1', '2-3', '4+']));
    const hand = (r.pl || []).some(k => k.p === 'h'), deck = (r.pl || []).some(k => k.p === 'd');
    tags.push('mix:' + (hand && deck ? 'both' : hand ? 'hand' : 'deck'));
  } catch { /* Beiwerk */ }
  return tags;
}

/** Alle Tags eines Paares (Entscheidung × angebotene Creature). */
function alleTags(roh, k) {
  return lageTags(roh).concat(kandidatenTags(roh, k));
}

/**
 * Startwert OHNE Training: nur ein AUSGESCHALTETER Held (eingefroren/betäubt/negiert) ODER einer ohne jede Ability, der seinen Helden-Effekt schon benutzt hat,
 * tauscht sich gegen die stärkste Creature (höchste Stufe, dann HP, dann Name — deterministisch). Alles andere bleibt unberührt: das Opfer eines
 * Helden ist ohne Datenlage keine gute Wette. Das Gate der CPU prüft den Vorschlag trotzdem noch gegen das Auslassen. Liefert den Eintrag aus `roh.pl` oder null.
 */
function heuristik(roh) {
  try {
    const r = roh || {};
    const ausgeschaltet = !!r.ne || (r.ab === 0 && r.hu === 1);
    if (!ausgeschaltet || !(r.pl || []).length) return null;
    const kand = [...r.pl].filter(k => k.lv >= 1);
    if (!kand.length) return null;
    kand.sort((a, b) => (b.lv - a.lv) || (b.hp - a.hp) || String(a.n).localeCompare(String(b.n)));
    return kand[0];
  } catch { return null; }
}

module.exports = { rohKontext, kandidatenTags, lageTags, alleTags, heuristik, MAX_POOL };
