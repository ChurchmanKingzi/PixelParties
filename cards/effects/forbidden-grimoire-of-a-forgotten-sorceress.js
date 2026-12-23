// ═══════════════════════════════════════════
//  CARD EFFECT: "Forbidden Grimoire of a Forgotten Sorceress"
//  Artifact (Equipment, Cost 10) — Secret Rare
//
//  "Equip this card to a Hero you control. All Spells the equipped
//   Hero casts have their levels reduced by 2. If the equipped Hero
//   casts a Spell it could not normally use with this effect, send
//   this equipped card to the discard pile. A Hero can only be
//   equipped with 1 'Forbidden Grimoire of a Forgotten Sorceress'."
//
//  (Bis v654 hiess die Karte „… of a Forgotten Sorcerer"; Al hat sie
//  am 30.8. ueberall umbenannt.)
//
//  ── −2 AUF SPELLS DES TRAEGERS ────────────────────────────────────
//  `reduceCardLevel` nach dem Taio-Muster: nur Spells, nur wenn der
//  castende Held der Traeger dieser Instanz ist (heroIdx-Gate).
//
//  ── „COULD NOT NORMALLY USE" ──────────────────────────────────────
//  Gemessen wird NICHT nach der Aufloesung — dann ist die Karte aus
//  der Hand und ihre Handindex-Rabatte (Fionas −3 auf genau diese
//  Kopie, Sparkfly Queen, Rocky Slime) sind weg. Die Engine ruft
//  deshalb `onPlayValidated` (v654) im Moment der bestandenen
//  Spielpruefung, solange die Karte noch liegt: hier wird die
//  Level-Pruefung ein zweites Mal gefahren, mit DIESER Instanz als
//  ausgeschlossener Quelle (`excludeReducerInstId`). Faellt sie dann
//  durch, war das Grimoire unentbehrlich → Merkzettel am Zaehler.
//
//  Eingeloest wird der Merkzettel in `onAnyActionResolved` (feuert
//  fuer jedes Handspiel; negierte: `afterSpellPrevented` — „casts" ist der Cast, nicht
//  die Aufloesung; ein ABGEBROCHENER Cast erreicht den Hook nicht, der
//  Zettel wird dann von der naechsten Pruefung ueberschrieben oder
//  am Zugbeginn geloescht); Reactions und Surprises sind keine Aktion
//  und melden sich ueber `onSpellOhneAktion`. Effekt-Casts aus Deck/Ablage laufen nicht
//  ueber die Pruefung — sie zaehlen nicht („normally use" meint das
//  Handspiel gegen die Heldenstufe).
//
//  ── EINE JE HELD ──────────────────────────────────────────────────
//  `canEquipToHero` wie Wanted Poster / Vampiric Sword (zweite Kopie am
//  SELBEN Helden verboten; andere Helden duerfen eine eigene tragen).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Forbidden Grimoire of a Forgotten Sorceress';
const REDUCTION = 2;

/** Traegt der Held an `heroIdx` schon ein Grimoire (nach effektiver Identitaet)? */
function heroHasGrimoire(engine, playerIdx, heroIdx) {
  return engine.cardInstances.some(c =>
    c.owner === playerIdx && c.zone === 'support' && c.heroIdx === heroIdx
    && (c.counters?._effectOverride || c.name) === CARD_NAME);
}

/** Der vermerkte Cast ist gewirkt: Grimoire in die Ablage. */
async function einloesen(engine, inst, heroIdx, cardName) {
  const zettel = inst?.counters?._grimoireCrutch;
  if (!zettel || heroIdx !== inst.heroIdx) return;
  const trifft = zettel.some(z => z.cardName === cardName && z.turn === engine.gs.turn);
  if (!trifft || inst.zone !== 'support') return;
  delete inst.counters._grimoireCrutch;
  const seite = engine.physicalSide(inst), pi = inst.controller ?? inst.owner;
  await engine.effectSourceGlow(seite, CARD_NAME);
  engine.log('grimoire_spent', {
    player: engine.gs.players[pi]?.username, card: CARD_NAME, spell: cardName,
    hero: engine.gs.players[seite]?.heroes?.[inst.heroIdx]?.name,
  });
  await engine.actionMoveCard(inst, 'discard');
  engine.sync();
}

module.exports = {
  // Ausdrückliche Seitenbindung des Kartentexts („… a Hero you control“): CARD_API `equipOwnSideOnly`. `canEquipToHero` allein bindet nicht mehr an die eigene Seite.
  equipOwnSideOnly: true,
  activeIn: ['support'],

  canEquipToHero(gs, playerIdx, heroIdx, engine) {
    if (engine) return !heroHasGrimoire(engine, playerIdx, heroIdx);
    for (const slot of (gs.players[playerIdx]?.supportZones?.[heroIdx] || [])) {
      if ((slot || []).includes(CARD_NAME)) return false;
    }
    return true;
  },

  reduceCardLevel(cardData, _engine, _ownerIdx, inst, heroIdx) {
    if (!cardData || !hasCardType(cardData, 'Spell')) return 0;
    if (heroIdx == null || inst?.heroIdx !== heroIdx) return 0;
    return REDUCTION;
  },

  /**
   * Merkzettel: dieser Spell dieses Helden waere OHNE das Grimoire
   * nicht spielbar gewesen. Gleiche Brettseite, gleicher Held, Spell.
   * Je Spell ein Eintrag: waehrend ein Spell laeuft, kann der Held einen
   * zweiten wirken (Ersatzaktion von Invisibility Cloak).
   */
  onPlayValidated(cardData, engine, ownerIdx, inst, heroIdx, _handIndex, lvOpts = {}) {
    if (!cardData || !hasCardType(cardData, 'Spell')) return;
    if (inst.heroIdx !== heroIdx || engine.physicalSide(inst) !== ownerIdx) return;
    if (!inst.counters) inst.counters = {};
    const zettel = (inst.counters._grimoireCrutch || []).filter(z => z.cardName !== cardData.name);
    if (!engine.heroMeetsLevelReq(ownerIdx, heroIdx, cardData, { ...lvOpts, excludeReducerInstId: inst.id })) {   // W15b (C2): `lvOpts.handIdx` = GENAU diese Handkopie
      zettel.push({ cardName: cardData.name, turn: engine.gs.turn });
    }
    if (zettel.length) inst.counters._grimoireCrutch = zettel; else delete inst.counters._grimoireCrutch;
  },

  /** Reaction oder Surprise: kein `onAnyActionResolved`, der Cast loest den Zettel gleich ein. */
  onSpellOhneAktion: (engine, inst, { heroIdx, cardName }) => einloesen(engine, inst, heroIdx, cardName),

  hooks: {
    onTurnStart: (ctx) => {
      if (ctx.card?.counters?._grimoireCrutch) delete ctx.card.counters._grimoireCrutch;
    },

    onActionPrevented: (ctx) => module.exports.hooks.onAnyActionResolved(ctx),   // negiert ist benutzt (`_action-shared.js`)
    onAnyActionResolved: async (ctx) => {
      if (ctx.actionType !== 'spell') return;
      if ((ctx.heroOwner ?? ctx.playerIdx) !== ctx._engine.physicalSide(ctx.card)) return;   // Brettseite: auch ein uebernommener Held verbraucht es
      await einloesen(ctx._engine, ctx.card, ctx.heroIdx, ctx.playedCardName);
    },

    // In der Kette negiert (The Master's Plan, Silence): gewirkt ist gewirkt.
    afterSpellPrevented: async (ctx) => {
      if ((ctx.heroOwner ?? ctx.casterIdx) !== ctx._engine.physicalSide(ctx.card)) return;
      await einloesen(ctx._engine, ctx.card, ctx.heroIdx, ctx.spellName);
    },
  },
};
