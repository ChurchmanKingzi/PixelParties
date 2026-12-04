// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Cute Phoenix über Cute Bird
//
//  Gilt für jedes Deck, das "Cute Bird" UND "Cute Phoenix" spielt. Cute
//  Phoenix ist die zentrale Siegbedingung; das Deck soll ihn so schnell wie
//  möglich auf das Brett bringen (Spielgestalter-Vorgabe, Ablauf je Zug):
//
//    Kann ich Cute Phoenix beschwören?  → Ja: tu es!
//    Nein: habe ich Cute Phoenix draußen? → Ja: etwas anderes tun.
//    Nein: habe ich Cute Bird draußen?    → Ja: töte ihn, falls möglich!
//    Nein: beschwöre ihn und töte ihn DANN, falls möglich!
//
//  Cute Bird: „When this Creature is defeated, you may discard 2 cards from
//  your hand to immediately place a "Cute Phoenix" from your deck into the
//  same Support Zone." — sein Tod lohnt sich nur, wenn danach wirklich ein
//  Phoenix kommt (`vogelTodLohnt`): Phoenix im Deck, keiner unter eigener
//  Kontrolle, 2 Handkarten für die Kosten, der Held seiner Spalte lebt.
//
//  Umsetzung:
//    vorrang 'karte'         Cute Phoenix (3) vor allem; Cute Bird (2), wenn weder
//                            Phoenix noch Bird draußen sind; Gravedigger Slap (2),
//                            wenn er den eigenen Bird tötet und das sich lohnt
//    vorrang 'kreaturEffekt' Field Cannon (2), solange ein Bird zu töten ist
//    ziel                    eigene Schadens-Zielwahl (Field Cannon, Gravedigger Slap,
//                            Skull Necklace, jede Wahl mit `baseDamage`): der eigene
//                            Bird, wenn der Treffer ihn tötet und sich lohnt
//    antwort                 Cute Annoyance Mini sucht Phoenix (beschwörbar) bzw.
//                            Bird und beschwört ihn sofort mit
// ═══════════════════════════════════════════

'use strict';

const BIRD = 'Cute Bird';
const PHOENIX = 'Cute Phoenix';
const MINI = 'Cute Annoyance Mini';
const FIELD_CANNON = 'Field Cannon';
const GRAVEDIGGER = 'Gravedigger Slap';
const SKULL_NECKLACE = 'Skull Necklace';
const GRAVEDIGGER_JE_KREATUR = 40;
const SKULL_NECKLACE_SCHADEN = 50;
const BIRD_KOSTEN = 2;

const VORRANG_PHOENIX = 3;
const VORRANG_BIRD = 2;
const VORRANG_TOETEN = 2;

const cardDB = (engine) => (typeof engine._getCardDB === 'function' ? engine._getCardDB() : {}) || {};
const istKreatur = (cd) => !!cd && String(cd.cardType || '').split('/').includes('Creature');

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps) return false;
  const alle = [...(ps.mainDeck || []), ...(ps.hand || [])];
  return alle.includes(BIRD) && alle.includes(PHOENIX);
}

// ── Lage ──────────────────────────────────────────────────────────
function eigene(engine, pi, name) {
  return (engine.cardInstances || []).filter(c => c && c.zone === 'support' && c.name === name
    && (c.controller ?? c.owner) === pi && !c.faceDown);
}
function phoenixDraussen(engine, pi) {
  if (typeof engine.nurEinerSchonKontrolliert === 'function') {
    try { return !!engine.nurEinerSchonKontrolliert(pi, PHOENIX); } catch { /* unten */ }
  }
  return eigene(engine, pi, PHOENIX).length > 0;
}
function phoenixImDeck(engine, pi) { return (engine.gs.players[pi]?.mainDeck || []).includes(PHOENIX); }
function handOhneAufloesende(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return 0;
  try { if (typeof engine._handIndizesOhneAufloesende === 'function') return engine._handIndizesOhneAufloesende(ps).length; } catch { /* unten */ }
  return (ps.hand || []).length;
}
function restHp(engine, inst) {
  return inst?.counters?.currentHp ?? cardDB(engine)[inst?.name]?.hp ?? 20;
}

/** Bringt der Tod dieses Birds jetzt einen Phoenix? `handAb`: Karten, die vorher noch die Hand verlassen. */
function vogelTodLohnt(engine, pi, inst, { handAb = 0 } = {}) {
  if (!inst || inst.name !== BIRD) return false;
  if (inst.counters?.negated || inst.counters?.nulled) return false;
  if (phoenixDraussen(engine, pi) || !phoenixImDeck(engine, pi)) return false;
  if (handOhneAufloesende(engine, pi) - handAb < BIRD_KOSTEN) return false;
  let feld = inst.owner;
  try { if (typeof engine.physicalSide === 'function') feld = engine.physicalSide(inst); } catch { /* Besitzer */ }
  const held = engine.gs.players[feld]?.heroes?.[inst.heroIdx];
  return !!held?.name && held.hp > 0;
}
/** Ein eigener Bird, dessen Tod jetzt einen Phoenix bringt (der mit der wenigsten Rest-HP), sonst null. */
function zuToetenderBird(engine, pi, opts) {
  const kandidaten = eigene(engine, pi, BIRD).filter(b => vogelTodLohnt(engine, pi, b, opts));
  kandidaten.sort((a, b) => restHp(engine, a) - restHp(engine, b));
  return kandidaten[0] || null;
}

/** Kann ein lebender eigener Held Cute Phoenix (Stufe) beschwören? */
function phoenixStufeErreichbar(engine, pi) {
  const cd = cardDB(engine)[PHOENIX];
  const ps = engine.gs.players[pi];
  if (!cd || !ps) return false;
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const h = ps.heroes[hi];
    if (!h?.name || !(h.hp > 0)) continue;
    try { if (engine.heroMeetsLevelReq?.(pi, hi, cd)) return true; } catch { /* weiter */ }
  }
  return false;
}

function gravediggerSchaden(engine, pi) {
  const db = cardDB(engine);
  const namen = new Set((engine.gs.players[pi]?.discardPile || []).filter(n => istKreatur(db[n])));
  return GRAVEDIGGER_JE_KREATUR * namen.size;
}

// ── Vorrang ───────────────────────────────────────────────────────
function vorrang(engine, pi, aktion) {
  const name = aktion?.cardName;
  if (aktion?.art === 'karte') {
    if (name === PHOENIX && !phoenixDraussen(engine, pi)) return VORRANG_PHOENIX;
    if (name === BIRD && !phoenixDraussen(engine, pi) && phoenixImDeck(engine, pi)
        && eigene(engine, pi, BIRD).length === 0
        && handOhneAufloesende(engine, pi) - 1 >= BIRD_KOSTEN) return VORRANG_BIRD;   // Bird selbst verlässt die Hand
    if (name === GRAVEDIGGER) {
      const bird = zuToetenderBird(engine, pi, { handAb: 1 });   // der Slap selbst verlässt die Hand
      if (bird && gravediggerSchaden(engine, pi) >= restHp(engine, bird)) return VORRANG_TOETEN;
    }
    return 0;
  }
  if (aktion?.art === 'kreaturEffekt' && name === FIELD_CANNON && zuToetenderBird(engine, pi)) return VORRANG_TOETEN;
  return 0;
}

// ── Zielwahl ──────────────────────────────────────────────────────
/** Schaden der Wahl: `baseDamage` (promptDamageTarget), Skull Necklace 50 (eigener Effekt). */
function schadenDerWahl(engine, pi, config) {
  if (Number.isFinite(config?.baseDamage) && config.baseDamage > 0) return config.baseDamage;
  const titel = config?.title || config?.source;
  if (titel === SKULL_NECKLACE) return SKULL_NECKLACE_SCHADEN;
  if (titel === GRAVEDIGGER) return gravediggerSchaden(engine, pi);
  return 0;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  if (!Array.isArray(validTargets) || validTargets.length === 0) return undefined;
  if (config?.isHealing) return undefined;
  if ((config?.maxTotal ?? 1) > 1 || (config?.minRequired ?? 0) > 1) return undefined;   // nur Einzelziel-Wahlen
  const schaden = schadenDerWahl(engine, pi, config);
  if (schaden <= 0) return undefined;
  const titel = config?.title || config?.source;
  // Die Karte, die gerade aufgelöst wird, liegt evtl. noch in der Hand (`_handIndizesOhneAufloesende` rechnet sie heraus).
  const bird = zuToetenderBird(engine, pi);
  if (!bird || schaden < restHp(engine, bird)) return undefined;
  const t = validTargets.find(x => x && x.owner === pi && (x.cardInstance?.id === bird.id
    || (x.cardName === BIRD && x.heroIdx === bird.heroIdx && (x.slotIdx ?? x.zoneSlot) === bird.zoneSlot)));
  if (!t) return undefined;
  if (!engine._inMctsSim && typeof engine.log === 'function') {
    try { engine.log('cpu_leitplanke', { leitplanke: 'cute-phoenix', karte: titel || null, ziel: BIRD }); } catch { /* Log ist Beiwerk */ }
  }
  return [t.id];
}

// ── Prompts: Cute Annoyance Mini ──────────────────────────────────
/** Was soll Mini suchen? Phoenix, wenn er beschworen werden kann; sonst Bird, wenn noch keiner da ist. */
function miniZiel(engine, pi, namen) {
  if (phoenixDraussen(engine, pi)) return null;
  const hand = engine.gs.players[pi]?.hand || [];
  if (namen.includes(PHOENIX) && !hand.includes(PHOENIX) && phoenixStufeErreichbar(engine, pi)) return PHOENIX;
  if (namen.includes(BIRD) && !hand.includes(BIRD) && eigene(engine, pi, BIRD).length === 0 && phoenixImDeck(engine, pi)) return BIRD;
  return null;
}
function istMiniSuche(pd) { return pd?.type === 'cardGallery' && pd.title === MINI && Array.isArray(pd.cards); }
function istMiniBeschwoerung(pd) { return pd?.type === 'confirm' && pd.title === MINI && (pd.showCard === PHOENIX || pd.showCard === BIRD); }

function antwort(engine, pi, pd) {
  if (istMiniSuche(pd)) {
    const wahl = miniZiel(engine, pi, pd.cards.map(c => c.name));
    if (!wahl) return undefined;
    const k = pd.cards.find(c => c.name === wahl);
    return { cardName: k.name, source: k.source };
  }
  if (istMiniBeschwoerung(pd)) {
    if (phoenixDraussen(engine, pi)) return undefined;
    // Phoenix sofort; Bird nur, wenn danach noch die 2 Karten für seinen Tod bleiben (der Zusatz kostet selbst 1).
    if (pd.showCard === PHOENIX) return { confirmed: true };
    return handOhneAufloesende(engine, pi) - 2 >= BIRD_KOSTEN ? { confirmed: true } : undefined;
  }
  return undefined;
}
function beansprucht(engine, pi, pd) {
  return (istMiniSuche(pd) && !!miniZiel(engine, pi, pd.cards.map(c => c.name)))
    || (istMiniBeschwoerung(pd) && antwort(engine, pi, pd) !== undefined);
}

module.exports = {
  name: 'cute-phoenix',
  gilt,
  vorrang,
  ziel,
  antwort,
  beansprucht,
  // Bausteine (Tests)
  vogelTodLohnt,
  zuToetenderBird,
  phoenixStufeErreichbar,
};
