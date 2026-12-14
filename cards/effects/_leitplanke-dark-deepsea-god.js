// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Tribute für Dark Deepsea God nicht vor der Action Phase verbrennen
//
//  Gilt für jedes Deck, das "Dark Deepsea God" spielt. DDG ist die größte Win Condition
//  des Deepsea-Decks (Spielgestalter 14.12.2026: „die muss sauber funktionieren!"). Er
//  verlangt 2+ eigene Creatures mit Levelsumme ≥ 4, die NICHT in diesem Zug beschworen
//  wurden. Ein Deepsea-Tausch (Bounce-Place) gibt die Kreatur des Platzes auf die Hand
//  zurück und legt eine frische hin — genau das Material, das DDG als Tribut braucht.
//  Die CPU tauschte in Main Phase 1 munter weiter und konnte DDG danach in der Action
//  Phase nicht mehr beschwören.
//
//  Umsetzung:
//    veto 'karte' (Creature in einen BESETZTEN Platz, `aktion.zoneSlot`)
//      in Main Phase 1, solange die Aktion dieses Zuges noch frei ist, DDG auf der Hand
//      liegt und jetzt beschworen werden könnte: kein Tausch, nach dem DDG nicht mehr
//      beschworen werden könnte. Der Tausch ist nur aufgeschoben — in Main Phase 2 (nach
//      DDG) ist er wieder frei. Tausche, die genug Tribut übrig lassen, bleiben erlaubt.
// ═══════════════════════════════════════════

'use strict';

const DDG = 'Dark Deepsea God';
const MAIN1 = 2;

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps) return false;
  return [...(ps.mainDeck || []), ...(ps.hand || []), ...(ps.creationZone || [])].includes(DDG);
}

function ddgAufHand(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  return !!ps && [...(ps.hand || []), ...(engine.isCreationZoneUsable?.(pi) ? (ps.creationZone || []) : [])].includes(DDG);
}

/** Main Phase 1 des eigenen Zuges, die Aktion der Action Phase ist noch frei. */
function aktionNochFrei(engine, pi) {
  const gs = engine.gs;
  if (!gs || gs.activePlayer !== pi || gs.currentPhase !== MAIN1) return false;
  const ps = gs.players[pi];
  if (!ps || ps.summonLocked) return false;
  return typeof engine.mainActionSpent === 'function' ? !engine.mainActionSpent(pi) : true;
}

function ddgBeschwoerbar(engine, pi) {
  try { return !!engine.isCreatureSummonable(DDG, pi); } catch { return false; }
}

/** Die Creatures im Platz (`seite`, `heroIdx`, `zoneSlot`), die ein Tausch dorthin zurückgäbe. */
function insassen(engine, seite, heroIdx, zoneSlot) {
  return (engine.cardInstances || []).filter(c => c && c.zone === 'support' && c.heroIdx === heroIdx && c.zoneSlot === zoneSlot
    && (typeof engine.physicalSide === 'function' ? engine.physicalSide(c) : c.owner) === seite);
}

/**
 * Wäre DDG nach einem Tausch in diesen Platz noch beschwörbar? Der Tausch nimmt die Insassen als Tribut
 * heraus (zurück auf die Hand, die neue Kreatur ist frisch) — nachgestellt, indem die Insassen kurz als „in
 * diesem Zug beschworen" gelten; die Prüfung ist dieselbe wie beim Server (`canSummon` von DDG).
 */
function tauschNimmtTribut(engine, pi, heroIdx, zoneSlot, seite = pi) {
  const weg = insassen(engine, seite, heroIdx, zoneSlot);
  if (weg.length === 0) return false;
  const turn = engine.gs?.turn || 0;
  const alt = weg.map(c => c.turnPlayed);
  try {
    for (const c of weg) c.turnPlayed = turn;
    return !ddgBeschwoerbar(engine, pi);
  } finally {
    weg.forEach((c, i) => { c.turnPlayed = alt[i]; });
  }
}

function veto(engine, pi, aktion) {
  if (!aktion || aktion.art !== 'karte' || aktion.cardType !== 'Creature' || aktion.cardName === DDG) return false;
  if (aktion.zoneSlot == null || aktion.zoneSlot < 0 || aktion.heroIdx == null) return false;
  if (!aktionNochFrei(engine, pi) || !ddgAufHand(engine, pi) || !ddgBeschwoerbar(engine, pi)) return false;
  return tauschNimmtTribut(engine, pi, aktion.heroIdx, aktion.zoneSlot, aktion.heroOwner ?? pi);
}

module.exports = {
  name: 'dark-deepsea-god',
  gilt,
  veto,
  // Bausteine (Tests)
  tauschNimmtTribut,
  aktionNochFrei,
};
