// ═══════════════════════════════════════════
//  „Summon this card into the free Support Zone of a Hero your opponent controls"
//  (Elusive Hind, Plant Golem, Hot Skull Potato)
//
//  · Zonen: freie Support Zones ALLER lebenden Heroes, die der Gegner gerade KONTROLLIERT — auch die eines übernommenen Heroes auf der
//    eigenen Brettseite (dort: Brettseite = ich, Kontrolleur der Creature = Gegner, Marke `crossSideControlled`).
//  · Die eigenen Zonen sind nie das Ziel: die Karte ist auch bei vollen eigenen Support Zones spielbar (`spielbarOhneEigenenPlatz`).
//    Mit freiem eigenen Platz landet sie wie bisher kurz dort und zieht im `onPlay` um (`verlegen`); ohne legt `doPlayCreature` sie direkt
//    in die gewählte Zone (`gegnerZone`).
// ═══════════════════════════════════════════

const { kreaturZonenZahl } = require('./_hooks');

/** Freie Zonen bei lebenden Heroes, die der Gegner von `pi` kontrolliert: `[{ ownerIdx (Brettseite), heroIdx, slotIdx }]`. Gesperrte Spalten (Tri Fecta, Bonded Companion …) nehmen `cardName` nicht auf. */
function freieGegnerZonen(engine, pi, cardName) {
  const out = [];
  for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(engine.opponentOf(pi))) {
    if (!(hero.hp > 0) || engine.isSupportZoneLocked(physOwner, heroIdx, { source: cardName, cardName, via: 'place' })) continue;
    const zonen = engine.gs.players[physOwner].supportZones?.[heroIdx];
    for (let si = 0; si < kreaturZonenZahl(zonen); si++) {
      if (((zonen || [])[si] || []).length === 0) out.push({ ownerIdx: physOwner, heroIdx, slotIdx: si });
    }
  }
  return out;
}

const gleich = (a, b) => !!a && !!b && a.heroIdx === b.heroIdx && a.slotIdx === b.slotIdx && (a.ownerIdx ?? a.owner) === (b.ownerIdx ?? b.owner);

/** Zielzone: Server-Hinweis (Drag/Klick auf eine Zone), sonst Abfrage; `null` = keine frei. */
async function zielZone(engine, pi, cardName) {
  const gs = engine.gs;
  const hint = gs._chillyWizardHint?.[pi];
  if (hint) delete gs._chillyWizardHint[pi];
  const frei = freieGegnerZonen(engine, pi, cardName);
  const vomHinweis = hint && frei.find(z => gleich(z, hint));
  if (vomHinweis) return vomHinweis;
  if (frei.length <= 1) return frei[0] || null;
  const pick = await engine.promptGeneric(pi, {
    type: 'zonePick', zones: frei.map(z => ({ ...z, owner: z.ownerIdx })),
    title: cardName, description: `Choose a free Support Zone of a Hero your opponent controls for ${cardName}.`,
    cancellable: false, previewCardName: cardName,   // pflichtwahl: die Karte ist gespielt, sie braucht einen Platz
  });
  return (pick && (frei.find(z => gleich(z, pick)) || frei.find(z => z.heroIdx === pick.heroIdx && z.slotIdx === pick.slotIdx))) || frei[0];
}

/** Die Creature aus ihrer jetzigen Zone in `ziel` verlegen; Kontrolleur = Gegner von `pi`, der ursprüngliche Besitzer bleibt. Gibt den Zielhero zurück. */
async function verlegen(engine, inst, pi, ziel, cardName) {
  const gs = engine.gs;
  const seite = engine.physicalSide(inst);
  if (gs.players[seite]?.supportZones?.[inst.heroIdx]?.[inst.zoneSlot]) engine.zoneEntnehmen(gs.players[seite], inst.heroIdx, inst.zoneSlot, cardName);
  engine._surfaceNestedUnder(inst);   // Monster Nest darunter taucht sofort wieder auf
  legeHin(engine, inst, pi, ziel, cardName);
  engine._broadcastEvent('summon_effect', { owner: ziel.ownerIdx, heroIdx: ziel.heroIdx, zoneSlot: ziel.slotIdx, cardName });
  await engine._delay(200);
  return gs.players[ziel.ownerIdx].heroes?.[ziel.heroIdx];
}

/** Nur der Zustand: Karte in die Zone legen, Kontrolle und Seitenfremd-Marke setzen. */
function legeHin(engine, inst, pi, ziel, cardName) {
  const oppIdx = engine.opponentOf(pi);
  engine.zoneEinsetzen(engine.gs.players[ziel.ownerIdx], ziel.heroIdx, ziel.slotIdx, cardName, { ersetzen: true });
  inst.heroIdx = ziel.heroIdx;
  inst.zoneSlot = ziel.slotIdx;
  inst.controller = oppIdx;
  inst.counters = inst.counters || {};
  if (ziel.ownerIdx !== oppIdx) { inst.owner = ziel.ownerIdx; inst.counters.crossSideControlled = oppIdx; }
  else delete inst.counters.crossSideControlled;
}

/** Skript-Felder: spielbar ohne eigenen freien Platz (ein handlungsfähiger Hero muss sie trotzdem beschwören). */
const spielbarOhneEigenenPlatz = {
  platziertSelbst: true,
  requiresActiveCaster: true,
  canBypassFreeZoneRequirement: (gs, pi, heroIdx, cardData, engine) => !!engine && freieGegnerZonen(engine, pi, cardData?.name).length > 0,
  ortsZonen: freieGegnerZonen,   // wo sie hin darf (Slave Trader)
  gegnerZone: zielZone,   // `doPlayCreature`: besetzter eigener Platz → direkt in diese Zone
};

module.exports = { freieGegnerZonen, zielZone, verlegen, legeHin, spielbarOhneEigenenPlatz };
