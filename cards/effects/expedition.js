'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Expedition"
//  Attack (Normal, Lv1, Fighting)
//
//  „Choose any number of Creatures you control and shuffle them back into your deck. At the end of your next turn, choose a target and deal damage equal to
//   50 times the number of Creatures you returned to it, then draw as many cards as you returned Creatures. This Attack can never hit more than 1 target."
//
//  ── AUSLEGUNG ───────────────────────────────────────────────────────────
//  • Teil 1 (beim Spielen): der Spieler wählt beliebig viele offene Creatures, die er KONTROLLIERT (mindestens 1 — wie Guard Change „min. 1": wer nichts wählt, spielt die
//    Karte nicht, sie bleibt auf der Hand). Sie verlassen das Brett (Baustein `bounceToDeck` aus Tengu Windstorm, kein Tod, `onCardLeaveZone` feuert) und gehen ins Deck ihres
//    BESITZERS; danach wird jedes betroffene Deck gemischt. Tokens verschwinden (zählen aber als zurückgegeben). Gezählt wird, was das Brett WIRKLICH verlassen hat
//    (Schutz wie Leafagami/Ankhota-Sonderwege bleibt außen vor: die Zahl ist die der tatsächlich entfernten Creatures).
//  • Teil 2 (am Ende des nächsten GESPIELTEN Zuges des Wirkers, `gs.turn > armedOnTurn`; ein übersprungener Zug zählt nicht): der Wirker wählt ein Ziel (Pflicht, nicht
//    abbrechbar), die Attack macht 50 × n Schaden (Typ `attack`, `_fireAttackDeclare`, genau EIN Ziel → `neverMultiTarget`), DANACH zieht er n Karten.
//    Der Auftrag ist ein reiner Datensatz in `gs._expeditionen` (überlebt Snapshot/Restore, hängt an keiner Karteninstanz) und wird von der Engine am Zugende
//    in `faelligAbarbeiten` abgearbeitet (eigenes Fangnetz, wie Hand of Death / Zwei).
//  • Ist der Wirker-Held beim Fälligwerden besiegt oder handlungsunfähig (Frozen/Stunned/Webbed), kann die Attack nicht ausgeführt werden: sie verfällt samt Ziehen.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { bounceToDeck } = require('./tengu-windstorm');

const CARD_NAME = 'Expedition';
const KEY = '_expeditionen';
const PRO_KREATUR = 50;

/** Offene Creatures im Brett, die `pi` kontrolliert. */
function kreaturenVon(engine, pi) {
  const db = engine._getCardDB();
  return engine.cardInstances.filter(inst => {
    if (inst.zone !== 'support' || inst.faceDown) return false;
    if ((inst.controller ?? inst.owner) !== pi) return false;
    if (inst.counters?.immovable) return false;
    const cd = engine.getEffectiveCardData(inst) || db[inst.name];
    return !!cd && hasCardType(cd, 'Creature');
  });
}

/** Die offenen Aufträge (Daten, kein Closure). */
function liste(gs) { return Array.isArray(gs[KEY]) ? gs[KEY] : []; }

/** Am Zugende aufrufen (`_switchTurnInner`, nur bei einem echten Zug). */
async function faelligAbarbeiten(engine) {
  const gs = engine.gs;
  if (gs.result) return;
  const alle = liste(gs);
  const dran = alle.filter(e => e.pi === gs.activePlayer && gs.turn > e.armedOnTurn);
  if (!dran.length) return;
  gs[KEY] = alle.filter(e => !dran.includes(e));   // verbrauchen, bevor etwas passiert
  for (const e of dran) {
    if (gs.result) return;
    try { await ausloesen(engine, e); }
    catch (err) {
      console.error('[Expedition] Auslösen:', err.message);
      engine.log('expedition_error', { reason: String(err.message || '').slice(0, 200) });
    }
  }
}

async function ausloesen(engine, e) {
  const gs = engine.gs;
  const pi = e.pi;
  const ps = gs.players[pi];
  const seite = e.heroOwner ?? pi;
  const heroIdx = e.heroIdx;
  const hero = gs.players[seite]?.heroes?.[heroIdx];
  if (!ps || !hero?.name || hero.hp <= 0) { engine.log('expedition_fizzle', { player: ps?.username, reason: 'user_defeated' }); return; }
  if (hero.statuses?.frozen || hero.statuses?.stunned || hero.statuses?.webbed) { engine.log('expedition_fizzle', { player: ps.username, reason: 'user_incapacitated' }); return; }

  const tmp = engine._trackCard(CARD_NAME, pi, 'discard');
  tmp.heroIdx = heroIdx;
  if (seite !== pi) tmp.heroOwner = seite;
  try {
    const ctx = engine._createContext(tmp, { turn: gs.turn, activePlayer: gs.activePlayer });
    const damage = PRO_KREATUR * e.n;
    const target = await ctx.promptDamageTarget({
      side: 'any',
      types: ['hero', 'creature'],
      damageType: 'attack',
      baseDamage: damage,
      title: CARD_NAME,
      description: `Deal ${PRO_KREATUR} × ${e.n} = ${damage} damage to a target, then draw ${e.n} card${e.n === 1 ? '' : 's'}.`,
      confirmLabel: `🧭 Expedition! (${damage})`,
      confirmClass: 'btn-danger',
      cancellable: false,
      condition: (t) => !(t.type === 'hero' && t.owner === seite && t.heroIdx === heroIdx),
    });
    if (!target) { engine.log('expedition_fizzle', { player: ps.username, reason: 'no_target' }); return; }

    await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });   // der verzögerte Effekt feuert ohne Karte auf dem Brett
    const attackSource = { name: CARD_NAME, owner: pi, heroIdx, controller: pi, heroOwner: seite };
    const finalDmg = await engine._fireAttackDeclare(attackSource, target, damage);

    await engine.rammeBisKontakt({
      sourceOwner: seite, sourceHeroIdx: heroIdx, targetOwner: target.owner, targetHeroIdx: target.heroIdx,
      targetZoneSlot: target.type === 'hero' ? undefined : target.slotIdx, cardName: hero.name, duration: 900,
    });
    if (target.type === 'hero') {
      const th = gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (th && th.hp > 0) await engine.actionDealDamage(attackSource, th, finalDmg, 'attack');
    } else {
      const inst = target.cardInstance || engine.kreaturAnBrett(target.owner, target.heroIdx, target.slotIdx);
      if (inst && inst.zone === 'support') await engine.actionDealCreatureDamage(attackSource, inst, finalDmg, 'attack', { sourceOwner: pi, canBeNegated: true });
    }

    // „then draw as many cards as you returned Creatures"
    if (!gs.result && e.n > 0) await engine.actionDrawCards(pi, e.n);
    engine.log('expedition_resolved', { player: ps.username, hero: hero.name, returned: e.n, target: target.cardName, damage: finalDmg });
    engine.sync();
  } finally {
    engine._untrackCard(tmp.id);
  }
}

module.exports = {
  faelligAbarbeiten,
  neverMultiTarget: true,   // „can never hit more than 1 target" (Text-Wächter `scripts/check-never-multi-target.js`)
  cpuSkipProactive: true,   // die CPU spielt die Karte nicht von sich aus (sie würde ihr Brett ohne Plan leerräumen)

  spellPlayCondition: (gs, pi, engine) => {
    if (!engine) return true;
    return kreaturenVon(engine, pi).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      const eigene = kreaturenVon(engine, pi);
      if (eigene.length === 0) { gs._spellCancelled = true; return; }
      const kandidaten = eigene.map(inst => {
        const s = engine.physicalSide(inst);
        return { id: `equip-${s}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip', owner: s, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst };
      });
      const gewaehlt = await engine.promptEffectTarget(pi, kandidaten, {
        title: CARD_NAME, source: CARD_NAME,
        description: `Choose any number of your Creatures (min. 1) to shuffle back into your deck. At the end of your next turn: ${PRO_KREATUR} damage per Creature to a target, then draw that many cards.`,
        confirmLabel: '🧭 Shuffle into deck', confirmClass: 'btn-primary',
        cancellable: true, minRequired: 1, maxTotal: kandidaten.length,
      });
      const ids = Array.isArray(gewaehlt) ? gewaehlt : [];
      const insts = ids.map(id => kandidaten.find(t => t.id === id)?.cardInstance).filter(Boolean);
      if (insts.length === 0) { gs._spellCancelled = true; return; }

      let n = 0;
      const decks = new Set();
      for (const inst of insts) {
        if (inst.zone !== 'support') continue;
        const besitzer = inst.originalOwner != null ? inst.originalOwner : inst.owner;
        const ok = await bounceToDeck(engine, inst, 'top', CARD_NAME, { flightStyle: null, delayMs: 350 });
        if (ok && !engine.cardInstances.includes(inst)) { n++; decks.add(besitzer); }   // wirklich vom Brett (Instanz ausgetragen)
      }
      for (const d of decks) engine.shuffleDeck(d);

      if (n > 0) {
        if (!Array.isArray(gs[KEY])) gs[KEY] = [];
        gs[KEY].push({ pi, armedOnTurn: gs.turn, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner ?? pi, n });
      }
      engine.log('expedition_armed', { player: ps.username, returned: n, armedOnTurn: gs.turn });
      engine.sync();
    },
  },
};
