// ═══════════════════════════════════════════
//  CARD EFFECT: "Salt Ray"
//  Creature (Normal), Lv1, 50 HP, Decay Magic / Summoning Magic
//  Archetyp "Salt"
//
//  "Whenever this Creature takes damage and is not defeated by it,
//   you may immediately summon a Creature from your hand as an
//   additional Action, but deal 80 damage to it and negate any effects
//   that would trigger when that Creature is defeated."
//
//  Ausloeser wie Salt Worm / Salt Shark: `afterCreatureDamageBatch`
//  (Schaden > 0 im Batch, Kreatur lebt noch), kein Once-per-turn
//  („Whenever"), einmal je Batch; die Wirkung laeuft AUFGESCHOBEN
//  (`_deferredReactionSummons`), erst nach dem ganzen Treffer.
//  „may": die Galerie ist abbrechbar (Abbruch = nicht beschwoeren). Gibt es
//  keine beschwoerbare Creature (Hand + Crestinas Vorrat, tauglicher Held mit
//  freier Zone, keine Beschwoerungssperre), passiert nichts und es gibt
//  keine Abfrage.
//  Beschwoerung wie bei Tamed Primordium: echte Beschwoerung als Zusatzaktion
//  (`eligibleSummonZones` mit `alsAktion`, Kontrolle statt Seite,
//  `alsZusatzaktion`), kein Levellimit.
//  Direkt nach der Beschwoerung: 80 normaler Schaden (Typ „creature", Quelle
//  Salt Ray) auf die neue Creature — sie kann daran sterben — und ihr
//  eigener Todes-Effekt ist negiert (`_todEffekteGesperrt`, ausgewertet in
//  `_jungle-shared.js` `wallSperrtTod` / `moatTodEinsatz`, dieselbe Stelle
//  wie Jungle Wall): auch der Tod durch diese 80 Schaden loest ihn nicht aus.
//  Animation `play_salt_ray_summon` (public/app-fx-98.jsx): Rochen fliegt zur neuen Creature und streut Salz, eine Kruste
//  waechst, schlaegt zu (Schaden bei TREFFER_NACH_MS) und zerfaellt, der Rochen fliegt heim.
//  Der Merker haelt, solange die Creature auf dem Brett steht. Andere Karten,
//  die auf „eine Creature fiel" lauschen, bleiben unberuehrt.
// ═══════════════════════════════════════════
const { eligibleSummonZones } = require('./_summon-eligibility');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Salt Ray';
const SCHADEN = 80;
const ANIM_MS = 1000;          // = RO_ZERFALL_MS in public/app-fx-98.jsx (Hinflug, Salzregen, Kruste; der Heimflug läuft danach nebenher)
const TREFFER_NACH_MS = 800;   // = RO_TREFFER_MS dort: die Salzkruste schlägt zu, der Schaden fällt

function istCreature(cd) {
  return !!cd && (cd.cardType === 'Creature' || String(cd.cardType || '').split('/').includes('Creature'));
}

function zonenFuer(engine, pi, cd) {
  return eligibleSummonZones(engine, pi, cd?.name, { nachKontrolle: true, alsAktion: true });
}

function beschwoerbareHand(engine, pi) {
  const cardDB = engine._getCardDB();
  const out = [];
  // Effekte, die Karten aus der Hand benutzen, greifen auch auf Crestinas Extra-Hand zu: Hand + Vorrat.
  for (const n of new Set(engine.handUndVorratListe(pi))) {
    const cd = cardDB[n];
    if (!istCreature(cd)) continue;
    if (loadCardEffect(n)?.summonOnlyViaOwnEffect) continue;   // „except with its own effect" (Elven Rider)
    if (zonenFuer(engine, pi, cd).length === 0) continue;
    out.push(n);
  }
  return out;
}

async function waehleZone(engine, pi, zones, beschreibung) {
  if (!zones.length) return null;
  if (zones.length === 1) return zones[0];
  const pick = await engine.promptGeneric(pi, { type: 'zonePick', title: CARD_NAME, description: beschreibung, zones, cancellable: true });
  if (!pick || pick.cancelled || pick.heroIdx == null || pick.slotIdx == null) return null;
  return zones.find(z => z.owner === (pick.owner ?? pi) && z.heroIdx === pick.heroIdx && z.slotIdx === pick.slotIdx) || null;
}

async function loeseAus(ctx, inst) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = inst.controller ?? ctx.cardOwner;
  const ps = gs.players[pi];
  if (!ps || ps.summonLocked) return;
  if (inst.zone !== 'support' || engine.creatureCurrentHp(inst) <= 0) return;
  if (engine.isCreatureEffectSuppressed(inst)) return;   // ein anderer Auslöser desselben Schlags (Salt Grappler) hat sie inzwischen betäubt/eingefroren (Entscheidung 156, Spielgestalter 26.12.2026)
  const namen = beschwoerbareHand(engine, pi);
  if (namen.length === 0) return;

  const res = await engine.promptGeneric(pi, {
    type: 'cardGallery', title: CARD_NAME, showCard: CARD_NAME,
    cards: namen.map(n => ({ name: n, source: 'hand' })),
    description: `Salt Ray took damage and survived. You may summon a Creature from your hand as an additional Action — it takes ${SCHADEN} damage and its defeat effects are negated.`,
    confirmLabel: '🐟 Summon!', cancelLabel: 'No summon', cancellable: true,
  });
  if (!res || res.cancelled || !res.cardName || !namen.includes(res.cardName)) return;

  const cd = engine._getCardDB()[res.cardName];
  const zone = await waehleZone(engine, pi, zonenFuer(engine, pi, cd), `Summon ${res.cardName} with which Hero?`);
  if (!zone) return;

  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
  const neu = await engine.summonFromPile(pi, 'hand', res.cardName, zone.heroIdx, zone.slotIdx, {
    source: CARD_NAME, sourceOwner: pi, heldSeite: zone.owner, alsZusatzaktion: true,
    // Todes-Effekte negiert — VOR dem Beschwörungsfenster (Aquatic Arrows kann sie dort schon besiegen) und erst recht vor den 80 Schaden.
    summonOpts: { _vorHooks: (inst) => { inst._todEffekteGesperrt = true; } },
  });
  if (!neu) return;

  // Animation (`play_salt_ray_summon` → app-fx-98): Rochen fliegt zur neuen Creature, Salzkruste; der Schaden fällt beim Zuschlagen.
  const seite = (c) => (typeof engine.physicalSide === 'function' ? engine.physicalSide(c) : c.owner);
  engine._broadcastEvent('play_salt_ray_summon', {
    from: { owner: seite(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot },
    to: { owner: seite(neu), heroIdx: neu.heroIdx, zoneSlot: neu.zoneSlot },
    ms: ANIM_MS,
  });
  await engine._delay(TREFFER_NACH_MS);
  if (neu.zone === 'support' && engine.creatureCurrentHp(neu) > 0) {
    await engine.actionDealCreatureDamage({ name: CARD_NAME, owner: pi, heroIdx: inst.heroIdx }, neu, SCHADEN, 'creature', { sourceOwner: pi, canBeNegated: true });
  }
  await engine._delay(Math.max(0, ANIM_MS - TREFFER_NACH_MS));
  engine.log('salt_ray_summon', { player: ps.username, card: res.cardName });
  engine.sync();
}

module.exports = {
  requiresTarget: true,
  activeIn: ['support'],

  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic' || payload?.title !== CARD_NAME) return undefined;
    if (payload.type === 'cardGallery') {
      // Nur beschwoeren, wenn die Creature die 80 Schaden ueberlebt — die HP-staerkste zuerst.
      const db = engine._getCardDB();
      const best = (payload.cards || []).map(c => ({ c, hp: db[c.name]?.hp || 0 })).sort((a, b) => b.hp - a.hp)[0];
      return best && best.hp > SCHADEN ? { cardName: best.c.name, source: best.c.source } : null;
    }
    if (payload.type === 'zonePick') {
      const z = (payload.zones || [])[0];
      return z ? { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx } : null;
    }
    return undefined;
  },

  hooks: {
    /** Diese Kreatur nahm Schaden und lebt noch: eine Creature aus der Hand beschwoeren (aufgeschoben, nach dem ganzen Treffer). */
    afterCreatureDamageBatch: (ctx) => {
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      if ((inst.counters?.currentHp || 0) <= 0) return;
      const getroffen = (ctx.entries || []).some(e => e?.inst && !e.cancelled && e.inst.id === inst.id && (e.amount || 0) > 0);
      if (!getroffen) return;
      ctx._engine._deferredReactionSummons.push(async () => {
        try { await loeseAus(ctx, inst); }
        catch (err) { console.error('[Salt Ray] effect threw:', err.message); }
      });
    },
  },
};
