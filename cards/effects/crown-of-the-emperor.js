// ═══════════════════════════════════════════
//  CARD EFFECT: "Crown of The Emperor"
//  Artifact (Equipment) — „Talismans of Fate" (PP MBS1)
//
//  "While you have exactly 4 cards in your hand, you may once per turn choose a card on your opponent's side of
//  the board. Negate that card for the rest of the turn. This counts as a negative status effect."
//
//  Spielgestalter 28.12.2026: jede offene gegnerische Karte, auch Attachments; verdeckte nicht. Als Statuseffekt zählt es nur bei Heroes
//  und Creatures (auch Karten, die als Creature zählen). Ein negierter Hero verliert seinen Effekt (nicht seine Abilities); Equips und
//  Abilities ruhen samt ihren ATK-/HP-Boni bis zum Zugende. „cannot be negated"-Karten stehen nicht zur Wahl.
// ═══════════════════════════════════════════

const T = require('./_talisman-shared');
const { getCardDB } = require('./_card-db');
const { hasCardType, ZONES } = require('./_hooks');
const { collectNonHeroBoardTargets } = require('./_targeting-shared');

const CARD_NAME = 'Crown of The Emperor';

const unnegierbar = (name) => /(This|this) (card|Ability|Creature|Artifact|Area|Spell)('s effects?)? (cannot|can't) be negated|cannot be negated by/.test(getCardDB()[name]?.effect || '');

/** Eine Support-Karte, die als Creature zählt (echte Creatures, Tokens, erweckte Equips unter Tempeste Moana). */
function istCreature(engine, inst) {
  const cd = engine.getEffectiveCardData(inst) || getCardDB()[inst.name];
  return !!cd && (hasCardType(cd, 'Creature') || hasCardType(cd, 'Token'));
}

/** Alle wählbaren Karten auf der gegnerischen Seite. */
function ziele(engine, pi) {
  const gs = engine.gs, turn = gs.turn;
  const out = [];
  for (let s = 0; s < gs.players.length; s++) {
    if (s === pi) continue;
    (gs.players[s]?.heroes || []).forEach((h, hi) => {
      if (!h?.name || h.hp <= 0 || h.statuses?.negated || unnegierbar(h.name)) return;
      out.push({ id: `hero-${s}-${hi}`, type: 'hero', owner: s, heroIdx: hi, cardName: h.name });
    });
  }
  for (const t of collectNonHeroBoardTargets(gs, engine)) {
    if (t.owner === pi) continue;
    const inst = t.cardInstance || t._cardInstance;
    if (!inst || inst.faceDown || t.type === 'surprise' || unnegierbar(inst.name)) continue;
    if (inst.zone === ZONES.AREA && engine.areaUnentfernbar(inst)) continue;   // „unaffected by all other cards and effects" (Gigalopolis)
    if (inst.counters?._kroneNegiert === turn || (istCreature(engine, inst) && inst.counters?.negated)) continue;
    out.push(t);
  }
  // Der Sammler lässt aus, was sich nicht entfernen lässt (Divine Gift of Coolness) oder auch als Hero zählt (White Sacrificial Bull) — negieren lässt sich beides.
  for (const inst of engine.cardInstances) {
    if (inst.zone !== ZONES.SUPPORT || inst.faceDown || !(inst.counters?.immovable || engine.zaehltAlsHeld(inst))) continue;
    const owner = engine.physicalSide(inst);
    if (owner === pi || unnegierbar(inst.name) || inst.counters?._kroneNegiert === turn || (istCreature(engine, inst) && inst.counters?.negated)) continue;
    const id = `equip-${owner}-${inst.heroIdx}-${inst.zoneSlot}`;
    if (!out.some(t => t.id === id)) out.push({ id, type: 'equip', owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, _cardInstance: inst });
  }
  return out;
}

/** Negiert das gewählte Ziel für den Rest des Zuges. */
async function negiere(engine, pi, z) {
  const gs = engine.gs;
  const bis = { expiresAtTurn: gs.turn + 1, expiresForPlayer: engine.opponentOf(gs.activePlayer ?? pi) };
  if (z.type === 'hero') {
    await engine.addHeroStatus(z.owner, z.heroIdx, 'negated', { appliedBy: pi, source: CARD_NAME, effectOnly: true, ...bis });
    return;
  }
  const inst = z.cardInstance || z._cardInstance;
  if (inst.zone === ZONES.AREA && await engine.tryAreaProtection(inst, { name: CARD_NAME, owner: pi }, pi)) return;   // Wowhalla, Guardian of Teocuilatl: „would be affected"
  if (inst.zone === ZONES.SUPPORT && istCreature(engine, inst) && !engine.istAbilityImSupport(inst)) {
    await engine.actionNegateCreature(inst, CARD_NAME, { cleansable: true, sourceOwner: pi, ...bis });
    return;
  }
  // Alles andere: kein Statuseffekt. Ein Ability-Stapel ist EINE Ability.
  const stapel = inst.zone === ZONES.ABILITY || engine.istAbilityImSupport(inst)
    ? engine.cardInstances.filter(c => c.zone === inst.zone && c.owner === inst.owner && c.heroIdx === inst.heroIdx && c.zoneSlot === inst.zoneSlot && !c.faceDown)
    : [inst];
  for (const c of stapel) {
    if (c.zone === ZONES.SUPPORT || c.zone === ZONES.ABILITY) await T.ruhenLassen(engine, c);
    c.counters._kroneNegiert = gs.turn;
  }
  if (inst.zone === ZONES.SUPPORT) await engine.syncSupportAbilities(engine.physicalSide(inst), inst.heroIdx);   // Xalibur negiert: die Abilities in den Support Zones ruhen
  if (inst.zone === ZONES.PERMANENT) {
    const p = (gs.players[z.owner]?.permanents || []).find(x => x.id === (inst.counters?.permId || inst.id) || x.instId === inst.id);
    if (p) p._kroneNegiert = gs.turn;
  }
  if (inst.zone === ZONES.AREA) await T.areaWirkungGeaendert(engine, inst.owner, true);
}

module.exports = {
  ...T.aktivierbar(4),

  canActivateEquipEffect(ctx) {
    return T.handBedingung(ctx, 4) && ziele(ctx._engine, ctx.cardOwner).length > 0;
  },

  async onEquipEffect(ctx) {
    const engine = ctx._engine, pi = ctx.cardOwner, inst = ctx.card;
    const liste = ziele(engine, pi);
    if (!liste.length) return false;
    const wahl = await engine.promptEffectTarget(pi, liste, {
      title: CARD_NAME, description: "Choose a card on your opponent's side of the board to negate for the rest of the turn.",
      confirmLabel: '👑 Negate', confirmClass: 'btn-danger', maxTotal: 1, minRequired: 1, cancellable: true, appliesStatus: 'negated', autoConfirm: true,
    });
    const z = liste.find(t => t.id === wahl?.[0]);
    if (!z) return false;
    const ziel = z.type === 'hero' ? { owner: z.owner, heroIdx: z.heroIdx, zoneSlot: -1 }
      : { owner: z.owner, heroIdx: z.heroIdx, zoneSlot: z.slotIdx ?? -1, zoneType: z.type };
    await T.zeige(engine, 'crown', { from: T.ort(engine, inst), targets: [ziel] }, 800);
    await negiere(engine, pi, z);
    engine.log('talisman', { player: engine.gs.players[pi].username, card: CARD_NAME, what: `negated ${z.cardName}` });
    engine.sync();
    return true;
  },

  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU negiert nach festem Rang (Creature > Hero > Area …), nicht nach Gefährlichkeit oder Zeitpunkt.',

  // CPU: am liebsten Creatures, dann Heroes, dann Areas/Equips.
  cpuResponse(engine, art, daten) {
    if (art !== 'target') return undefined;
    const rang = { creature: 0, hero: 1, area: 2, perm: 3, equip: 4, ability: 5 };
    const liste = daten.validTargets || [];
    const beste = [...liste].sort((a, b) => (rang[a.type] ?? 9) - (rang[b.type] ?? 9))[0];
    return beste ? [beste.id] : undefined;
  },
};
