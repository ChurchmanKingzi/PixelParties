'use strict';
// Hilfsprozess zu `dreadful-future-6.test.js` (kein eigener Test): mittelschwere Fehler aus dem Playtest „Dreadful Future" (22.12.2026), gespielt über die echten Handler aus server.js
// bzw. die echten Engine-Wege. Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { H, log } = require('./spell-level-spielweg.spielweg.js');
const { szene, stelle } = require('./rise-of-monia-fehler.spielweg.js');

const n = (name, k) => Array(k).fill(name);
const SIPHEM = 'Siphem, the Deepsea Demon', TEPPES = 'Teppes, the Deepsea Vampire', SHU = "Shu'Chaku, the Blood Moon Projection", RHABI = "Rha'Bi, the Living Skeleton", MAO = 'Mao, the Vengeful Guardian';

/** Held `hi` von `pi` heißt `name` (samt Instanz für seine Hooks). */
const held = (t, name, hi = 0, pi = 0) => { t.gs.players[pi].heroes[hi].name = name; const i = t.e._trackCard(name, pi, 'hero', hi); i.zone = 'hero'; return i; };
const hand = (t, name, pi = 0) => { t.gs.players[pi].hand.push(name); t.e._trackCard(name, pi, 'hand', -1, -1); return t.gs.players[pi].hand.length - 1; };
const nach = async (t) => { for (let i = 0; i < 3; i++) await t.e._runPostChainActions(); };
/** Zielwahl: bevorzugt das erste Ziel, dessen Id auf `re` passt. */
const waehle = (t, ...res) => { let k = 0; t.angebote = []; t.e._promptEffectTargetKern = async (pi, valid) => { const ids = (valid || []).map(v => v.id); t.angebote.push(ids); const re = res[Math.min(k++, res.length - 1)]; const z = ids.find(id => re.test(id)); return z ? [z] : null; }; };

/** Siphem (Held 1) und Teppes (Held 2) sehen zu; `tue` gibt Karten von Held 0 zurück. → [Siphem-Zähler, von Teppes gezogen] */
async function rueckgabe(aufbau, tue, o = {}) {
  const t = szene({ deckA: n('Quick Attack', 9), ...o });
  held(t, SIPHEM, 1); held(t, TEPPES, 2);
  const x = aufbau(t), deck = t.ps.mainDeck.length;
  await tue(t, x); await nach(t);
  return [t.ps.heroes[1].deepseaCounters || 0, deck - t.ps.mainDeck.length];
}
const vogel = (t) => stelle(t, 'Bird', 0, 0, 0);
const { stealBoardCardToHand } = require('../cards/effects/_sparkfly-shared');

const SZENEN = {
  // „Whenever you return 1 or more cards from your side of the board to your hand" / „added from your Heroes' Support Zones to your hand": jeder Weg meldet sich genau einmal.
  rueckgabewege: async () => ({
    spawnMother: await rueckgabe(t => stelle(t, 'The Spawn Mother', 0, 0, 0), t => H.doActivateCreatureEffect(t.room, 0, { heroIdx: 0, zoneSlot: 0 })),
    captureNetEigene: await rueckgabe(vogel, (t, i) => stealBoardCardToHand(t.e, 0, i, 'Capture Net')),
    captureNetFremde: await rueckgabe(t => stelle(t, 'Bird', 1, 0, 0), (t, i) => stealBoardCardToHand(t.e, 0, i, 'Capture Net')),
    homecoming: await rueckgabe(vogel, (t, i) => { i._returnToHand = true; i._returnToHandBesitzer = true; i._returnToHandVon = 0; return t.e.actionMoveCard(i, 'discard'); }),
    homecomingVomGegner: await rueckgabe(vogel, (t, i) => { i._returnToHand = true; i._returnToHandBesitzer = true; i._returnToHandVon = 1; return t.e.actionMoveCard(i, 'discard'); }),
    whiteEye: await rueckgabe(t => stelle(t, 'The White Eye', 0, 0, 0), (t, i) => t.e.actionMoveCard(i, 'discard', -1, -1, { source: 'Test', sourceOwner: 1 })),
    // Jenny: Abilities kommen aus Ability Zones — ein Rückgabe-Ereignis für Siphem, keines für Teppes („Support Zones"); gezogen werden nur Jennys zwei Karten.
    jenny: await rueckgabe(t => { held(t, 'Jenny, the Class Fairy', 0); t.e._promptEffectTargetKern = async (pi, valid) => valid.map(v => v.id); }, t => H.doActivateHeroEffect(t.room, 0, { heroIdx: 0 }), { phase: 2, abilA: { 0: ['Fighting', 'Wisdom'] } }),
    geloescht: await rueckgabe(vogel, (t, i) => { t.e.handZugangErsatz = async () => true; return t.e.actionMoveCard(i, 'hand', -1, -1, { source: 'Test', sourceOwner: 0 }); }),
  }),
  // Blood Moon under the Sea: auch Capture Net auf die eigene Creature des Trägers löst den Schaden aus; Analyzer zählt dieselbe Karte nur einmal.
  bloodMoonUndAnalyzer: async () => {
    const t = szene();
    stelle(t, 'Blood Moon under the Sea', 0, 0, 2); const i = vogel(t);
    const an = stelle(t, 'Analyzer from the Cosmic Depths', 1, 1, 0);
    waehle(t, /hero-1-2/);
    await stealBoardCardToHand(t.e, 0, i, 'Capture Net'); await nach(t);
    return { hp: t.pb.heroes[2].hp, zaehler: an.counters?.changeCounter ?? an.counters?.change ?? Object.values(an.counters || {}).filter(v => typeof v === 'number') };
  },
  // Shu'Chaku: gelöschte Karten (Vampire on Fire) geben keinen Rabatt; der Rabatt gilt genau einem Artefakt, auch wenn es negiert wird.
  shuChaku: async () => {
    const lauf = async (vampir) => {
      const t = szene({ phase: 2, deckA: n('Quick Attack', 9) });
      held(t, SHU, 0); held(t, SIPHEM, 1);
      stelle(t, 'Glass Sword', 0, 0, 0); stelle(t, 'Diver Helmet', 0, 1, 0);
      t.e._promptEffectTargetKern = async (pi, valid) => valid.map(v => v.id);
      if (vampir) t.e.handZugangErsatz = async (pi, name) => name === 'Glass Sword';
      await H.doActivateHeroEffect(t.room, 0, { heroIdx: 0 }); await nach(t);
      return [t.ps._nextArtifactCostReduction || 0, t.ps.heroes[1].deepseaCounters || 0, t.ps.hand.length];
    };
    const spiel = async (negiert, name) => {
      const t = szene({ phase: 2 }); t.ps.gold = 50;
      t.ps._nextArtifactCostReduction = 4; t.ps._nextArtifactCostReductionTurn = t.gs.turn;
      if (negiert) t.e.executeCardWithChain = async () => ({ negated: true, chainFormed: true, negatedBy: 'Rusty Touch' });
      waehle(t, /hero-1/);
      const idx = hand(t, name);
      if (name === 'Glass Sword') await H.doPlayArtifact(t.room, 0, { cardName: name, handIndex: idx, heroIdx: 0, zoneSlot: 0 });
      else { await H.doUseArtifactEffect(t.room, 0, { cardName: name, handIndex: idx }); const pt = t.gs.potionTargeting; if (pt) await H.doConfirmPotion(t.room, 0, { selectedIds: [pt.validTargets.find(v => v.id === 'hero-1-0').id] }); }
      return [t.ps.hand.length, t.ps._nextArtifactCostReduction || 0];
    };
    return { normal: await lauf(false), vampir: await lauf(true), gespielt: await spiel(false, 'Glass Sword'), negiert: await spiel(true, 'Glass Sword'), zielend: await spiel(false, 'Snow Cannon') };
  },
  // Rha'Bi: Vampire on Fire darf auf „add all cards … to your hand" antworten: gelöscht, 100 Schaden bleiben, kein Zuwachs.
  rhabi: async () => {
    const lauf = async (vampir) => {
      const t = szene();
      const inst = held(t, RHABI, 0), h = t.ps.heroes[0];
      h.hp = 300; h.maxHp = 300; h._rhabiId = 'r1';
      const k = stelle(t, 'Fireball', 1, 0, 0); k.faceDown = true; k.originalOwner = 0; k.counters._rhabiPlaced = { by: 0, turn: 0, held: 'r1' };
      if (vampir) t.e.handZugangErsatz = async () => true;
      const hp = t.pb.heroes[0].hp;
      await t.e.runHooks('onTurnStart', { _onlyCard: inst, activePlayer: 0, _skipReactionCheck: true });
      return { hand: t.ps.hand.length, geloescht: t.ps.deletedPile.length, schaden: hp - t.pb.heroes[0].hp, max: h.maxHp };
    };
    return { normal: await lauf(false), vampir: await lauf(true) };
  },
  // „The first Guardian Beast you summon each turn": gezählt wird beim BESCHWÖRER, auch über einen übernommenen Hero und auf jedem Platzierungsweg.
  bestienZaehler: async () => {
    const t = szene();
    t.e.safePlaceInSupport('Guardian Beast Gou', 1, 0, 0, { controller: 0 });
    const beimBeschwoerer = [!!t.ps._guardianBeastSummonedThisTurn, !!t.pb._guardianBeastSummonedThisTurn, t.ps._creaturesSummonedThisTurn || 0, t.pb._creaturesSummonedThisTurn || 0];
    const s = szene({ phase: 2, handA: ['Guardian Beast Gou'], abilA: { 0: n('Summoning Magic', 3), 1: n('Fighting', 3) } });
    stelle(s, 'Drill Sergeant', 0, 0, 0);
    const alt = s.antwort;
    s.antwort = (pi, cfg) => cfg.type === 'cardGallery' ? { cardName: cfg.cards[0].name, source: cfg.cards[0].source } : cfg.type === 'zonePick' ? cfg.zones[0] : /HandCard/.test(cfg.type) ? { handIndex: (cfg.eligibleIndices || [0])[0], cardName: 'Guardian Beast Gou' } : alt(pi, cfg);
    s.e._promptEffectTargetKern = async (pi, valid) => valid.length ? [valid[0].id] : null;
    await H.doActivateCreatureEffect(s.room, 0, { heroIdx: 0, zoneSlot: 0 });
    return { beimBeschwoerer, drillSergeant: [s.ps.hand.length, !!s.ps._guardianBeastSummonedThisTurn] };
  },
  // Mao: gefrorene und betäubte Bestien sind nicht wählbar; der Effekt läuft über den Standardweg (Bleed, `afterCreatureEffect`).
  mao: async () => {
    const lauf = async (status) => {
      const t = szene({ phase: 2, deckA: n('Quick Attack', 9), deckB: n('Quick Attack', 9) });
      held(t, MAO, 0);
      const i = stelle(t, 'Guardian Beast Ma', 0, 1, 0); i.turnPlayed = t.gs.turn;
      if (status) i.counters[status] = 1;
      t.ps.discardPile.push(...n('Heal', 9));
      const hp = i.counters.currentHp ?? t.e._getCardDB()[i.name].hp;
      let gesehen = 0; const rh = t.e.runHooks.bind(t.e); t.e.runHooks = (h, c) => { if (h === 'afterCreatureEffect') gesehen++; return rh(h, c); };
      const alt = t.antwort;
t.antwort = (pi, cfg) => { const k = cfg.validCounts?.[0]; return cfg.type === 'cardGalleryMulti' ? { selectedCards: cfg.cards.slice(0, k).map(c => c.name), selectedIndices: [...Array(k).keys()] } : cfg.type === 'optionPicker' ? { optionId: cfg.options[0].id } : alt(pi, cfg); };
      waehle(t, /equip-0-1-0/);
      await H.doActivateHeroEffect(t.room, 0, { heroIdx: 0 }); await nach(t);
      return { angeboten: (t.angebote || []).length > 0, gesehen, verloren: hp - (i.counters.currentHp ?? hp) };
    };
    return { normal: await lauf(null), gefroren: await lauf('frozen'), betaeubt: await lauf('stunned'), blutend: await lauf('bleeding') };
  },
  // Gou: „until the beginning of your next turn" — zu Beginn des eigenen Zuges sind Buff und Abzeichen weg, im Zug des Gegners noch da.
  gou: async () => {
    const t = szene(); const h = t.ps.heroes[0], k = vogel(t);
    const g = () => ({ grants: [{ ownerIdx: 0, expiresAtTurn: t.gs.turn + 2, gouInstId: 'x' }], source: 'Guardian Beast Gou' });
    h.buffs = { gou_protected: g() }; k.counters.buffs = { gou_protected: g() };
    const da = () => [!!h.buffs?.gou_protected, !!k.counters.buffs?.gou_protected];
    t.gs.turn++; t.gs.activePlayer = 1; await t.e._processBuffExpiry(); const gegnerzug = da();
    t.gs.turn++; t.gs.activePlayer = 0; await t.e._processBuffExpiry();
    return { gegnerzug, eigenerZug: da() };
  },
};
module.exports = { SZENEN, held, hand, nach, waehle, n };

if (require.main === module) (async () => {
  const out = {};
  const nur = process.argv[2];
  for (const [name, f] of Object.entries(SZENEN)) { if (nur && nur !== name) continue; try { out[name] = await f(); } catch (err) { out[name] = { fehler: String(err && err.stack) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
