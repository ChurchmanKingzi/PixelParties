// ═══════════════════════════════════════════
//  CARD EFFECT: "Chasing the Legend"
//  Spell / Reaction (Summoning Magic Lv1)
//
//  „Play this card immediately when a Creature would take damage. Add
//   that Creature to its owner's hand before the damage is applied."
//
//  ── Als Rulings (29.8.) ───────────────────────────────────────
//  · „owner" = der URSPRUENGLICHE Besitzer der Kreatur, nicht der
//    aktuelle Controller. `actionMoveCard` legt eine Karte immer in
//    die Hand von `inst.owner` — Stehlen aendert nur `controller`,
//    also landet eine gestohlene Kreatur beim Bestohlenen.
//  · Der Angreifer darf KEIN neues Ziel waehlen: der Schaden an die
//    Kreatur wird schlicht geblankt (`{ negated: true }` im
//    Vor-Schaden-Fenster), der Rest des Effekts laeuft weiter.
//  · Auftritt: dieselbe Unsichtbar-Werde-Animation wie Invisibility
//    Cloak (`play_cloak_vanish`, hier kuerzer und ohne Wiederauftauchen
//    der Kreatur — sie ist danach weg), zusaetzlich Nebelschwaden um
//    die Kreatur (`mist_veil`, v618, Klang `elem_wind` tief).
//
//  ── Fenster ───────────────────────────────────────────────────
//  „a Creature" — irgendeine. Deshalb BEIDE Vor-Schaden-Fenster:
//  das des Controllers (`isCreaturePreDamageReaction`) und das des
//  anderen Spielers (`isOppCreaturePreDamageReaction`). Beide laufen
//  je Schadenseintrag im Kreaturen-Batch, VOR dem HP-Abzug — genau
//  „before the damage is applied". Verdeckte Kreaturen (Surprises)
//  werden nicht angeboten.
// ═══════════════════════════════════════════

const CARD_NAME = 'Chasing the Legend';

function bedingung(gs, pi, engine, inst, source, amount) {
  if (!inst || inst.zone !== 'support' || inst.faceDown) return false;
  if (!(amount > 0)) return false;
  if (engine.handZugangGesperrt(engine.kartenBesitzerVon(inst))) return false;   // „cannot add cards to your hand" (wie Homecoming)
  if (!engine.wirktAufKreatur(inst, pi, CARD_NAME) || engine.kreaturGegnerEffektImmun(inst, { name: CARD_NAME, owner: pi }, { sourceOwner: pi })) return false;   // unbeeinflusst (Blackport Soldier #55, Golden Wings, Black-Thorn Dragon …)
  return true;
}

async function rettung(engine, pi, inst, source, amount) {
  const gs = engine.gs;
  if (!inst || inst.zone !== 'support') return { negated: false };
  const ownerIdx = inst.owner;
  const ctrl = inst.controller ?? inst.owner;
  const heroIdx = inst.heroIdx, zoneSlot = inst.zoneSlot, name = inst.name;

  engine._broadcastEvent('play_zone_animation', {
    type: 'mist_veil', owner: ctrl, heroIdx, zoneSlot, duration: 1600,
  });
  engine._broadcastEvent('play_cloak_vanish', {
    owner: ctrl, heroIdx, zoneSlot, fadeMs: 700, holdMs: 200,
  });
  await engine._delay(750);

  // W64c: Kartentext "its OWNER's hand" (Ruling 29.8.: der urspruengliche Besitzer) - ausdruecklich dessen Hand, auch wenn der Kontrolleur ein anderer ist
  // (der allgemeine Bounce geht seit Al 23.10.2026 an den Kontrolleur; nur ein Text mit "owner's hand" nennt den Besitzer).
  await engine.actionMoveCard(inst, 'hand', -1, -1, { source: { name: CARD_NAME, owner: pi }, sourceOwner: pi, toPlayer: engine.kartenBesitzerVon(inst) });   // Verursacher: sonst gälte die Quelle des Schadens (Shroomasaur)

  engine.log('chasing_the_legend', {
    player: gs.players[pi]?.username, creature: name,
    toHandOf: gs.players[ownerIdx]?.username, blankedDamage: amount, from: source?.name || null,
  });
  engine.sync();
  // W71b: negiert ein Schutzfenster (Cool Rescuer Monia & Co.) das Zurücknehmen, bleibt die Kreatur stehen — dann wird auch der Schaden nicht „geblankt".
  return { negated: !(inst.zone === 'support' && (inst.controller ?? inst.owner) === ctrl && inst.heroIdx === heroIdx && inst.zoneSlot === zoneSlot) };
}

module.exports = {
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'mist_veil' }, impactMs: 260 },

  canActivate: () => false,
  neverPlayable: true,
  activeIn: ['hand'],

  isCreaturePreDamageReaction: true,
  creaturePreDamageCondition: bedingung,
  creaturePreDamageResolve: rettung,

  isOppCreaturePreDamageReaction: true,
  oppCreaturePreDamageCondition: bedingung,
  oppCreaturePreDamageResolve: rettung,
};
