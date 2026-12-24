// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Brand-Deck — mit Burns jonglieren (Burning Inferno: Luna Pele, Heat Wave, Goff)
//
//  Spielgestalter 24.12.2026: „Das Deck verfügt über Wege, eigene Burns zu heilen (etwa Waitress). Es soll also mit Burns jonglieren — das Zufügen
//  belohnt es (Draws von Pele, Ziele sind markiert für Heart of the Mountain usw), aber hinterher sollen die eigenen Burns nach Möglichkeit wieder
//  geheilt werden. Dann wäre auch Heat Wave wieder attraktiver."
//
//  Gilt für Decks mit einem Brand-Zieher (`cpuMeta.brandZiehen`, Luna Pele) oder mindestens zwei Brand-Flächen-Spells (`cpuMeta.brandFlaeche`, Heat Wave).
//  Ablauf eines Zuges — ein Brand tickt erst zu Beginn des NÄCHSTEN eigenen Zuges, Zufügen + Ernten + Heilen im selben Zug kostet also nichts:
//    1. Zufügen: Divine Gift of Fire (`cpuMeta.brandSeite`) auf den GEGNER, sobald sich mindestens zwei seiner Ziele neu verbrennen lassen (einmal je Partie; ein
//       Heat Wave im selben Zug trifft dann alle mit 150). Luna Kiai vorzeigen (bepreist in `luna-kiai.js`; ein Brand, den ein Heiler noch in diesem Zug
//       nimmt, kostet dort nichts).
//    2. Ernten: Heart of the Mountain und Candlestick Squires Effekt ziehen je brennendem Ziel; Luna Kiai gratis, solange alle brennen.
//       Brennen erst zwei Ziele oder weniger und Divine Gift of Fire oder Heat Wave kommt gleich, warten die Zieher darauf (bis zu 4 Karten).
//    3. Heilen: Waitress (Beschwörung und Effekt), Candlestick Squire, Coffee — erst NACH dem Ernten, dann unbedingt (vor dem Heat Wave der Action Phase
//       bzw. in Main Phase 2 die Brände, die Heat Wave den eigenen Zielen gebracht hat).
//    4. Coffee zuletzt: Es schenkt seinem Helden eine Action — am besten dem, der Heat Wave wirken kann, wenn die anderen schon geheilt sind.
//  Karten erkennt die Leitplanke nur an Verträgen (`cpuMeta.brandErnte`, `cpuMeta.brandHeiler`; `_brand-cpu.js`), nie am Namen.
// ═══════════════════════════════════════════

'use strict';

const BC = require('./_brand-cpu');
const { loadCardEffect } = require('./_loader');
const MAIN1 = 2, MAIN2 = 4;

const meta = (name) => loadCardEffect(name)?.cpuMeta || {};
const mainPhase = (engine) => engine.gs.currentPhase === MAIN1 || engine.gs.currentPhase === MAIN2;

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps) return false;
  if ((ps.heroes || []).some(h => h?.name && meta(h.name).brandZiehen)) return true;
  return [...(ps.mainDeck || []), ...(ps.hand || [])].filter(n => meta(n).brandFlaeche).length >= 2;
}

/** Der Spieler, dessen Ziele ein `brandSeite`-Spell am besten verbrennt: { idx, neu, genug }. */
function brandSeite(engine, pi) {
  let best = { idx: -1, neu: 0, genug: false };
  (engine.gs.players || []).forEach((_, i) => {
    if (i === pi) return;
    const v = BC.verbrennbareGegner(engine, pi, i);
    const neu = v.helden + v.kreaturen;
    if (neu > best.neu) best = { idx: i, neu, genug: neu >= 2 || (v.lebend === 1 && v.helden === 1) };
  });
  return best;
}

/** Divine Gift of Fire oder Heat Wave folgt gleich (Main Phase 1) und es brennt noch wenig: mit dem Ziehen warten. */
function zieherWarten(engine, pi) {
  if (engine.gs.currentPhase !== MAIN1 || BC.brennendeZiele(engine) > 2) return false;
  const ps = engine.gs.players[pi];
  const bereit = (n) => meta(n).brandSeite && !ps._oncePerGameUsed?.has(loadCardEffect(n).oncePerGameKey || n) && BC.einsetzbarVon(engine, pi, n).length > 0;
  if ([...new Set(ps.hand || [])].some(bereit) && brandSeite(engine, pi).genug) return true;
  return BC.flaechenSpellBereit(engine, pi) >= 0;
}

/** Heart of the Mountain & Co. aus der Hand: jetzt spielbar und lohnend (mindestens zwei brennende Ziele)? */
function ernteArtefakt(engine, pi, name) {
  if (!meta(name).brandErnte?.artefakt) return false;
  const gs = engine.gs, ps = gs.players[pi];
  if (!(ps.hand || []).includes(name) || ps.handLocked || BC.brennendeZiele(engine) < 2) return false;
  if (loadCardEffect(name).canActivate?.(gs, pi, engine) === false) return false;
  let kosten = engine._getCardDB()[name]?.cost || 0;
  try { kosten = engine.artifactPlayCost(pi, name, ps.hand.indexOf(name)).cost ?? kosten; } catch { /* gedruckte Kosten */ }
  try { return typeof engine.canAffordGold === 'function' ? !!engine.canAffordGold(pi, kosten, name) : (ps.gold || 0) >= kosten; } catch { return false; }
}

/** Candlestick Squires Effekt: bereit und mindestens ein brennendes Ziel? */
function ernteEffekt(engine, pi, inst) {
  return !!meta(inst.name).brandErnte?.effekt && !inst.faceDown && (inst.controller ?? inst.owner) === pi
    && BC.brennendeZiele(engine) > 0 && !!engine.creatureEffectStillAvailable?.(inst);
}

/** Luna Kiai als Gratis-Beschwörung, solange alle eigenen Helden brennen (nur die erste: danach sind eigene Ticks neutral). */
function ernteBeschwoerung(engine, pi, name) {
  if (!meta(name).brandErnte?.gratisBeschwoerung || engine.gs.currentPhase !== MAIN1) return false;
  if (!(engine.gs.players[pi].hand || []).includes(name) || BC.eigenerBrandNeutral(engine, pi)) return false;
  const sc = loadCardEffect(name);
  return BC.einsetzbarVon(engine, pi, name).some(x => { try { return !!sc.inherentAction?.(engine.gs, pi, x.heroIdx, engine); } catch { return false; } });
}

/** Belohnt gerade noch etwas die brennenden Ziele, das durch eine Heilung kleiner würde? Dann erst ernten. */
function ernteOffen(engine, pi) {
  if ([...new Set(engine.gs.players[pi].hand || [])].some(n => ernteBeschwoerung(engine, pi, n))) return true;
  if (BC.brennendeZiele(engine) > BC.ZIEH_KAPPE) return false;   // auch nach einer Heilung noch die volle Zahl
  if (zieherWarten(engine, pi)) return false;                    // die Zieher kommen erst nach dem Heat Wave
  if ([...new Set(engine.gs.players[pi].hand || [])].some(n => ernteArtefakt(engine, pi, n))) return true;
  return (engine.cardInstances || []).some(i => i.zone === 'support' && ernteEffekt(engine, pi, i));
}

/** Lohnt das Heilen? Mit Luna Kiai auf dem Brett kosten eigene Ticks nichts — dann nur vor einem eigenen Heat Wave. */
function heilenLohnt(engine, pi) {
  return !BC.eigenerBrandNeutral(engine, pi) || (engine.gs.currentPhase === MAIN1 && BC.flaechenSpellBereit(engine, pi, { ohneAbwaegung: true }) >= 0);
}

function heilbar(engine, pi, heiler) {
  return BC.heilbareHelden(engine, pi, { nurAlte: !!heiler.nurAlte }).length > 0 || (!!heiler.auchKreaturen && BC.heilbareKreaturen(engine, pi).length > 0);
}

/** Beste Spell/Creature-Stufe der Hand, die `heroIdx` mit einer geschenkten Action einsetzen kann (Brand-Flächen-Spell zuerst), sonst -1. */
function actionNutzen(engine, pi, heroIdx) {
  const db = engine._getCardDB();
  let best = -1;
  for (const n of new Set(engine.gs.players[pi].hand || [])) {
    const cd = db[n];
    if (!cd || !['Spell', 'Creature'].includes(cd.cardType) || ['surprise', 'reaction'].includes(String(cd.subtype || '').toLowerCase())) continue;
    if (!BC.einsetzbarVon(engine, pi, n).some(x => x.heroIdx === heroIdx)) continue;
    const sc = loadCardEffect(n);
    try { if (sc?.cpuPlayVeto?.(engine, pi, heroIdx, { additional: true })) continue; } catch { /* keine Meinung */ }
    best = Math.max(best, sc?.cpuMeta?.brandFlaeche ? 10 : (engine.aktuelleStufe?.(cd, pi, { heroIdx }) || 0));
  }
  return best;
}

/** Coffee: jetzt, wenn sein Held danach etwas zu tun hat und kein anderer Heiler mehr vor einem Heat Wave dran ist. */
function heilArtefaktJetzt(engine, pi, heiler) {
  const alte = BC.heilbareHelden(engine, pi, { nurAlte: !!heiler.nurAlte });
  if (!alte.some(x => x.physOwner === pi && actionNutzen(engine, pi, x.heroIdx) >= 0)) return false;
  return !andereHeilerZuerst(engine, pi);
}
function andereHeilerZuerst(engine, pi) {
  return engine.gs.currentPhase === MAIN1 && BC.heilKapazitaet(engine, pi) > 0 && BC.heilbareHelden(engine, pi).length > 1
    && BC.flaechenSpellBereit(engine, pi, { ohneAbwaegung: true }) >= 0;
}

/** Wie dringend braucht dieser eigene Held die Heilung? Tick tödlich → Heat Wave tödlich → Heat Wave trifft ihn → wenig HP. */
function heilRang(engine, pi, t, wirker, heatWave) {
  if (t.type !== 'hero') {
    const inst = t.cardInstance;
    return inst?.counters?.burned ? 20 : -1;
  }
  const h = engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
  if (!h?.name || h.hp <= 0) return -1;
  let r = 0;
  if (h.statuses?.frozen || h.statuses?.stunned) r += 150;
  if (h.statuses?.burned) {
    r += 50 + Math.max(0, 40 - h.hp / 20);
    if (h.hp <= 60 && !BC.eigenerBrandNeutral(engine, pi)) r += 1000;
    if (heatWave && !(t.owner === pi && wirker.includes(t.heroIdx))) r += h.hp <= 150 * BC.eigenBrandSchaden(engine, pi) ? 400 : 100;
  }
  return r > 0 ? r : -1;
}

module.exports = {
  name: 'brand',
  gilt,

  /** Divine Gift of Fire: den Gegner verbrennen, nicht die eigene Seite (die Suche wählte sie gelegentlich, weil Luna Pele für beide gleich viel zieht). */
  antwort(engine, pi, promptData) {
    if (promptData?.type !== 'playerPicker' || !meta(promptData.title).brandSeite) return undefined;
    const { idx } = brandSeite(engine, pi);
    if (idx < 0 || (Array.isArray(promptData.allowedPlayers) && !promptData.allowedPlayers.includes(idx))) return undefined;
    return { playerIdx: idx };
  },
  beansprucht(engine, pi, promptData) { return this.antwort(engine, pi, promptData) !== undefined; },

  veto(engine, pi, a) {
    if (!a?.cardName) return false;
    const m = meta(a.cardName);
    if (a.art === 'karte' && m.brandSeite) return !brandSeite(engine, pi).genug;
    if (!mainPhase(engine)) return false;
    if (a.art === 'artefakt') {
      if (m.brandErnte?.artefakt) return zieherWarten(engine, pi);
      if (m.brandHeiler?.artefakt) return heilbar(engine, pi, m.brandHeiler) && (ernteOffen(engine, pi) || andereHeilerZuerst(engine, pi));
    }
    if (a.art === 'kreaturEffekt') {
      if (m.brandErnte?.effekt) return zieherWarten(engine, pi);
      if (m.brandHeiler?.effekt) return heilbar(engine, pi, m.brandHeiler) && ernteOffen(engine, pi);
    }
    if (a.art === 'karte' && a.zusatz && m.brandHeiler?.beschwoerung) return heilbar(engine, pi, m.brandHeiler) && ernteOffen(engine, pi);
    return false;
  },

  vorrang(engine, pi, a) {
    if (!a?.cardName || !mainPhase(engine)) return 0;
    const m = meta(a.cardName);
    if (!m.brandErnte && !m.brandHeiler) return 0;
    if (a.art === 'artefakt') {
      if (ernteArtefakt(engine, pi, a.cardName) && !zieherWarten(engine, pi)) return 2;
      if (m.brandHeiler?.artefakt && !ernteOffen(engine, pi) && heilArtefaktJetzt(engine, pi, m.brandHeiler)) return 1;
      return 0;
    }
    if (a.art === 'kreaturEffekt') {
      if (a.inst && ernteEffekt(engine, pi, a.inst) && !zieherWarten(engine, pi)) return 2;
      return m.brandHeiler?.effekt && heilbar(engine, pi, m.brandHeiler) && heilenLohnt(engine, pi) && !ernteOffen(engine, pi) ? 1 : 0;
    }
    if (a.art === 'karte') {
      if (ernteBeschwoerung(engine, pi, a.cardName)) return 2;
      return m.brandHeiler?.beschwoerung && heilbar(engine, pi, m.brandHeiler) && heilenLohnt(engine, pi) && !ernteOffen(engine, pi) ? 1 : 0;
    }
    return 0;
  },

  /** Heil-Prompts der Heiler: nur eigene Ziele, das dringendste zuerst; Coffee dem Helden, der die geschenkte Action am besten nutzt. */
  ziel(engine, pi, { validTargets, config }) {
    const heiler = config?.title ? meta(config.title).brandHeiler : null;
    if (!heiler) return undefined;
    const eigene = (validTargets || []).filter(t => (t.type === 'hero'
      ? BC.eigeneHelden(engine, pi).some(x => x.physOwner === t.owner && x.heroIdx === t.heroIdx)
      : (t.cardInstance?.controller ?? t.cardInstance?.owner) === pi));
    if (!eigene.length) return undefined;
    const vorrat = BC.brandFlaechenVorrat(engine, pi);
    const wirker = BC.brandFlaechenWirker(engine, pi);
    const wert = (t) => {
      const r = heilRang(engine, pi, t, wirker, vorrat.hand > 0);
      return r < 0 || !heiler.artefakt || t.owner !== pi ? r : r + 100 * (actionNutzen(engine, pi, t.heroIdx) + 1);
    };
    const best = eigene.map(t => ({ t, w: wert(t) })).filter(x => x.w >= 0).sort((a, b) => b.w - a.w)[0];
    return best ? [best.t.id] : undefined;
  },

  _test: { ernteOffen, zieherWarten, heilenLohnt, actionNutzen, andereHeilerZuerst, brandSeite },
};
