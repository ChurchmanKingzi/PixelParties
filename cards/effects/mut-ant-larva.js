// ═══════════════════════════════════════════
//  CARD EFFECT: "Mut-Ant Larva"
//  Creature (Summoning Magic Lv0) — 10 HP, PP MBS1, Mut-Ants
//
//  „At the start of your turn, sacrifice this Creature you control, then choose one of these effects:
//   • Choose a "Mut-Ant" Creature from your deck, except "Mut-Ant Larva", and place it into the same Support Zone
//     this Creature occupied.
//   • Place 2 Incubation Counters onto a "Mut-Ant King's Egg" you control."
//
//  • Das Opfern ist Pflicht. Geht nur ein Effekt, wird er genommen; geht keiner, wird ohne Wirkung geopfert.
//  • Royal Guard (Surprise-Creature) lässt sich nicht offen platzieren.
// ═══════════════════════════════════════════

'use strict';

const shared = require('./_mut-ant-shared');

const CARD_NAME = 'Mut-Ant Larva';
const KOKON_MS = 1100;
const KUGEL_MS = 750;

/** Mut-Ants aus dem Deck, die in genau diese Zone platziert werden dürfen. */
function fuerZone(engine, pi, platz) {
  const ps = engine.gs.players[pi];
  return [...new Set(ps?.mainDeck || [])]
    .filter(n => n !== CARD_NAME && shared.istMutAntKreatur(engine, n))
    .filter(name => engine.beschwoerZonenFuer(pi, name, { heroIdx: platz.heroIdx, platzAus: 'deck', ...(platz.owner !== pi ? { seite: platz.owner } : {}) })
      .some(z => z.slotIdx === platz.zoneSlot))
    .map(name => ({ name, source: 'deck', count: ps.mainDeck.filter(x => x === name).length }));
}

async function schluepfen(ctx) {
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const inst = ctx.card;
  if (inst.zone !== 'support' || engine.kreaturImAbgang(inst)) return;
  const platz = shared.kartenPlatz(engine, inst);
  engine._broadcastEvent('play_zone_animation', { type: 'mut_kokon', owner: platz.owner, heroIdx: platz.heroIdx, zoneSlot: platz.zoneSlot, duration: KOKON_MS });
  await engine._delay(KOKON_MS - 250);
  if (!(await engine.opfereKreatur(inst, { name: CARD_NAME, owner: pi, heroIdx: platz.heroIdx }, { animation: false }))) return;
  engine.sync();

  const wahl = fuerZone(engine, pi, platz);
  const eier = shared.eier(engine, pi);
  const optionen = [];
  if (wahl.length) optionen.push({ id: 'creature', label: 'Place a Mut-Ant from your deck' });
  if (eier.length) optionen.push({ id: 'brut', label: `+2 Incubation Counters on ${shared.EGG}` });
  if (!optionen.length) return;
  let id = optionen[0].id;
  if (optionen.length > 1) {
    const r = await engine.promptGeneric(pi, {
      type: 'optionPicker', title: CARD_NAME, gerrymanderEligible: true, description: 'The Larva was sacrificed. Choose an effect.',
      options: optionen, cancellable: false,
    });
    if (optionen.some(o => o.id === r?.optionId)) id = r.optionId;
  }

  if (id === 'brut') {
    let ei = eier[0];
    if (eier.length > 1) {
      const { pickZone } = require('./_of-kings-shared');
      const zone = await pickZone(engine, pi, eier.map(e => ({ heroIdx: e.heroIdx, slotIdx: e.zoneSlot, owner: engine.physicalSide(e) })),
        CARD_NAME, `Place 2 Incubation Counters onto which ${shared.EGG}?`, { pflicht: true });
      ei = eier.find(e => e.heroIdx === zone.heroIdx && e.zoneSlot === zone.slotIdx && engine.physicalSide(e) === (zone.owner ?? pi)) || ei;
    }
    shared.bild(engine, 'mut_kugeln', platz, [shared.kartenPlatz(engine, ei)]);
    await engine._delay(KUGEL_MS - 100);
    shared.legeBrut(engine, ei, 2, CARD_NAME);
    return;
  }
  const picked = wahl.length === 1 ? { cardName: wahl[0].name } : await engine.promptGeneric(pi, {
    type: 'cardGallery', title: CARD_NAME, description: 'Choose a "Mut-Ant" Creature to place into the Larva\'s Support Zone.',
    cards: wahl, confirmLabel: '🐜 Place!', cancellable: false,
  });
  const gewaehlt = wahl.find(e => e.name === picked?.cardName) || wahl[0];
  await engine.summonFromDeck(pi, gewaehlt.name, platz.heroIdx, platz.zoneSlot, {
    mode: 'place', source: CARD_NAME, hookExtras: { _tributePaid: true },   // durch ein Opfer beschworen (Rubin, Drowned Remains), wie Loyal Rottweiler
    ...(platz.owner !== pi ? { heldSeite: platz.owner } : {}),
  });
  engine.sync();
}

module.exports = {
  activeIn: ['support'],

  hooks: {
    onTurnStart: async (ctx) => {
      if (!ctx.isMyTurn) return;
      await schluepfen(ctx);
    },
  },

  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic' || payload?.title !== CARD_NAME) return undefined;
    if (payload.type === 'optionPicker') {
      // Brutmarker, solange der König noch nicht reif ist; sonst neue Ameise.
      const ei = shared.eier(engine, engine._cpuPlayerIdx)[0];
      const will = ei && shared.brut(ei) < 8 ? 'brut' : 'creature';
      const o = (payload.options || []).find(x => x.id === will) || (payload.options || [])[0];
      return o ? { optionId: o.id } : undefined;
    }
    return require('./_of-kings-shared').ofKingsCpuAnswer(engine, kind, payload);
  },

  _test: { fuerZone },
};
