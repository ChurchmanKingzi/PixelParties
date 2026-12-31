// ═══════════════════════════════════════════
//  CARD EFFECT: "Reins of The Chariot"
//  Artifact (Equipment) — „Talismans of Fate" (PP MBS1)
//
//  "While you have exactly 7 cards in your hand, you may once per turn send up to 3 cards with different names
//  from Ability and/or Support Zones of Heroes you permanently control to the discard pile to draw that many
//  cards."
//
//  Spielgestalter 28.12.2026: keine Tokens; die Zügel selbst dürfen dabei sein; aus einem Ability-Stapel geht die oberste Kopie.
// ═══════════════════════════════════════════

const T = require('./_talisman-shared');
const { getCardDB } = require('./_card-db');
const { hasCardType, ZONES } = require('./_hooks');
const { permanentHeroes } = require('./_ability-cost-shared');

const CARD_NAME = 'Reins of The Chariot';
const HOECHSTENS = 3;

/** Alle sendbaren Karten (ein Eintrag je Platz; bei Darions Stapel stehen dahinter alle seine sendbaren Karten), ohne die schon gewählten Namen. */
function ziele(engine, pi, ohne = new Set()) {
  const out = [], artefakte = [];
  const db = getCardDB();
  for (const { physOwner: s, heroIdx: hi } of permanentHeroes(engine, pi)) {
    for (const a of engine.getAbilityTargets(s, { heroIdx: hi })) if (!ohne.has(a.cardName)) out.push({ ...a, _ability: true });
    for (const inst of engine.cardInstances) {
      if (inst.zone !== ZONES.SUPPORT || inst.faceDown || engine.physicalSide(inst) !== s || inst.heroIdx !== hi) continue;
      const cd = engine.getEffectiveCardData(inst) || db[inst.name];
      if (!cd || hasCardType(cd, 'Token') || inst.counters?.immovable || inst.counters?._cardinalImmune) continue;
      if (engine.countsAsAbilityInZone(inst.name, inst) || engine.istAbilityImSupport(inst)) continue;   // schon als Ability gelistet
      if (ohne.has(inst.name)) continue;
      artefakte.push({ id: `equip-${s}-${hi}-${inst.zoneSlot}`, type: 'equip', owner: s, heroIdx: hi, slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst });
    }
  }
  return [...out, ...require('./_equip-stack-shared').gruppiereZiele(artefakte)];
}

const kannZiehen = (ps) => !!ps && (ps.mainDeck || []).length > 0 && !ps.handLocked && !ps.drawLocked;

module.exports = {
  ...T.aktivierbar(7),

  canActivateEquipEffect(ctx) {
    const engine = ctx._engine, pi = ctx.cardOwner;
    return T.handBedingung(ctx, 7) && kannZiehen(engine.gs.players[pi]) && ziele(engine, pi).length > 0;
  },

  async onEquipEffect(ctx) {
    const engine = ctx._engine, pi = ctx.cardOwner, inst = ctx.card, ps = engine.gs.players[pi];
    const namen = new Set();
    const gewaehlt = [];
    while (gewaehlt.length < HOECHSTENS) {
      const liste = ziele(engine, pi, namen).filter(t => !t._ability || !gewaehlt.some(g => g.id === t.id));   // Artifacts: die schon gewählten schließt ihr Name aus, der Rest des Stapels bleibt wählbar
      if (!liste.length) break;
      const wahl = await engine.promptEffectTarget(pi, liste, {
        title: CARD_NAME, description: `Choose a card to send to the discard pile (${gewaehlt.length}/${HOECHSTENS}, different names).`,
        confirmLabel: '📤 Send', confirmClass: 'btn-info', cancelLabel: gewaehlt.length ? '✓ Done' : '✕ CANCEL',
        cancellable: true, maxTotal: 1, minRequired: 1, autoConfirm: true, _skipSurpriseCheck: true,
      });
      const z = liste.find(t => t.id === wahl?.[0]);
      if (!z) break;
      gewaehlt.push(z);
      namen.add(z.cardName);
    }
    if (!gewaehlt.length) return false;
    await T.zeige(engine, 'reins', { from: T.ort(engine, inst), targets: gewaehlt.map(z => ({ owner: z.owner, heroIdx: z.heroIdx, zoneSlot: z.slotIdx, zoneType: z.type })) }, 800);
    const weg = new Set();
    await engine.gemeinsamerAbgang(gewaehlt.map(z => z.cardInstance).filter(Boolean), async () => {
      for (const z of gewaehlt) {
        const ok = z._ability && z.zoneKind === 'ability'
          ? await engine.discardAbilityTopCopy(z, { source: CARD_NAME, sourceOwner: pi })
          : await engine.sendBoardCardToDiscard(z.cardInstance, { source: CARD_NAME, sourceOwner: pi });
        if (ok) weg.add(z);
      }
    });
    // Was eine andere gewählte Karte schon mitgenommen hat (Xalibur und die Abilities in seinen Support Zones), zählt mit.
    for (const z of gewaehlt) if (z.cardInstance && !engine.cardInstances.some(c => c === z.cardInstance && [ZONES.SUPPORT, ZONES.ABILITY].includes(c.zone))) weg.add(z);
    engine.log('talisman', { player: ps.username, card: CARD_NAME, what: `sent ${weg.size} card${weg.size === 1 ? '' : 's'}` });
    if (weg.size > 0) await engine.actionDrawCards(pi, weg.size, { source: CARD_NAME });
    engine.sync();
    return true;
  },

  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU aktiviert die Karte NIE: welche Karten aus Ability-/Support-Zonen entbehrlich sind und was sie dafür holt, muss eine Leitplanke entscheiden.',

  // CPU: nur wirklich Entbehrliches — nichts schicken.
  cpuCanActivateEquip() { return false; },
};
