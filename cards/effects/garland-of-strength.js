// ═══════════════════════════════════════════
//  CARD EFFECT: "Garland of Strength"
//  Artifact (Equipment) — „Talismans of Fate" (PP MBS1)
//
//  "This card's effects only apply while you have exactly 8 cards in your hand. The levels of all Attacks, Spells
//  and Creatures in both players' hands are increased by 1. Either player may once per turn deal 100 damage to a
//  target they control to reduce the level of an Attack, Spell or Creature in their hand by 1 for the rest of the
//  turn or until this card leaves the board. You can only control 1 "Garland of Strength" at a time."
//
//  Die +1 rechnet `_talisman-shared.stufe` (Stufenprüfung und Anzeige). Die Senkung sitzt an DER Handkopie (`_girlandeSenk`) und gilt nur,
//  solange diese Girlande liegt und ihr Kontrolleur 8 Karten hat (Spielgestalter 28.12.2026). Sie gilt auch, wenn der Schaden verhindert
//  oder reduziert wird. Über das Scepter aktiviert: ohne die Handzahl (`frei`). Jeder Spieler 1×/Zug (`equipEffectByAnyPlayer`).
// ═══════════════════════════════════════════

const T = require('./_talisman-shared');
const { getCardDB } = require('./_card-db');

const CARD_NAME = 'Garland of Strength';
const SCHADEN = 100;

/** Handplätze des Aktivierenden, deren Stufe noch gesenkt werden kann. */
function handZiele(engine, pi) {
  const db = getCardDB();
  const ps = engine.gs.players[pi];
  return (ps?.hand || []).map((n, i) => ({ n, i })).filter(({ n, i }) => {
    const cd = db[n];
    return cd && T.istActionKarte(cd) && !engine._istAufloesendeHandkarte(ps, i) && engine.effectiveCardLevel(cd, pi, { handIdx: i }) > 0;
  }).map(e => e.i);
}

/** Eigene Ziele für die 100 Schaden. */
function eigeneZiele(engine, pi) {
  const out = [];
  for (const { physOwner: s, heroIdx: hi, hero } of engine.heroesControlledBy(pi)) {
    if (hero?.name && hero.hp > 0) out.push({ id: `hero-${s}-${hi}`, type: 'hero', owner: s, heroIdx: hi, cardName: hero.name });
  }
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown || (inst.controller ?? inst.owner) !== pi) continue;
    const cd = engine.getEffectiveCardData(inst) || getCardDB()[inst.name];
    if (!cd || !(cd.cardType || '').includes('Creature') && !(cd.cardType || '').includes('Token')) continue;
    if ((inst.counters?.currentHp ?? 1) <= 0) continue;
    const s = engine.physicalSide(inst);
    out.push({ id: `equip-${s}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip', owner: s, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst });
  }
  return out;
}

module.exports = {
  ...T.aktivierbar(null),
  ...T.nurEinmal(CARD_NAME),
  equipEffectByAnyPlayer: true,

  canActivateEquipEffect(ctx) {
    const engine = ctx._engine, inst = ctx.card;
    const pi = ctx.aktivierender ?? ctx.cardOwner;
    if (!ctx.ohneHandZahl && T.handZahl(engine, T.herr(engine, inst)) !== T.GARLAND_HAND) return false;
    return handZiele(engine, pi).length > 0 && eigeneZiele(engine, pi).length > 0;
  },

  async onEquipEffect(ctx) {
    const engine = ctx._engine, inst = ctx.card, gs = engine.gs;
    const pi = ctx.aktivierender ?? ctx.cardOwner;
    const ps = gs.players[pi];
    const ziele = eigeneZiele(engine, pi);
    if (!ziele.length || !handZiele(engine, pi).length) return false;
    const wahl = await engine.promptEffectTarget(pi, ziele, {
      title: CARD_NAME, description: `Deal ${SCHADEN} damage to a target you control.`, confirmLabel: `🌿 ${SCHADEN} damage`,
      confirmClass: 'btn-danger', maxTotal: 1, minRequired: 1, cancellable: true, damageType: 'artifact', baseDamage: SCHADEN,
    });
    const z = ziele.find(t => t.id === wahl?.[0]);
    if (!z) return false;
    const karte = await engine.promptGeneric(pi, {
      type: 'handPick', title: CARD_NAME, eligibleIndices: handZiele(engine, pi), minSelect: 1, maxSelect: 1,
      description: 'Choose an Attack, Spell or Creature in your hand to reduce its level by 1.', confirmLabel: '🌿 Reduce', cancellable: true,
    });
    const idx = karte?.selectedCards?.[0]?.handIndex;
    if (idx == null || !handZiele(engine, pi).includes(idx)) return false;
    await T.zeige(engine, 'garland', { from: T.ort(engine, inst), targets: [{ owner: z.owner, heroIdx: z.heroIdx, zoneSlot: z.type === 'hero' ? -1 : z.slotIdx }], n: idx, pl: pi }, 800);
    const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx: -1 };
    const name = ps.hand[idx];
    ps._girlandeSenk = ps._girlandeSenk || {};
    const alt = ps._girlandeSenk[idx];
    const quellen = alt && alt.turn === gs.turn && alt.name === name ? alt.quellen : [];
    ps._girlandeSenk[idx] = { name, turn: gs.turn, quellen: [...quellen, { id: inst.id, frei: !!ctx.ohneHandZahl }] };
    if (z.type === 'hero') {
      const held = gs.players[z.owner]?.heroes?.[z.heroIdx];
      if (held && held.hp > 0) await engine.actionDealDamage(quelle, held, SCHADEN, 'artifact');
    } else if (z.cardInstance) {
      await engine.actionDealCreatureDamage(quelle, z.cardInstance, SCHADEN, 'artifact', { sourceOwner: pi, canBeNegated: true });
    }
    engine.log('talisman', { player: ps.username, card: CARD_NAME, what: `reduced the level of ${name}` });
    engine.sync();
    return true;
  },

  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU senkt nur, wenn dadurch eine sonst unspielbare Karte spielbar wird; das bewusste Halten von 8 Handkarten, die Girlande des Gegners und wann die 100 Schaden lohnen, kennt sie nicht.',

  // CPU: nur, wenn die Senkung eine sonst unspielbare Karte spielbar macht (sonst sind die 100 Schaden verschenkt).
  cpuCanActivateEquip(engine, cpuIdx) {
    const db = getCardDB();
    const ps = engine.gs.players[cpuIdx];
    return handZiele(engine, cpuIdx).some(i => {
      const cd = db[ps.hand[i]];
      const heroes = engine.heroesControlledBy(cpuIdx);
      return !heroes.some(h => h.hero.hp > 0 && engine.heroMeetsLevelReq(h.physOwner, h.heroIdx, cd, { handIdx: i }));
    });
  },
};
