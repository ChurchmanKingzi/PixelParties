'use strict';
// Hilfsprozess zu `dreadful-future-5.test.js` (kein eigener Test): die Platzier-Regel (Spielgestalter 22.12.2026) — platzierende Effekte zahlen die Pflichtkosten der Creature und
// umgehen keine Beschränkung —, gespielt über die echten Handler aus server.js bzw. die echten Hooks. Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { H, log } = require('./spell-level-spielweg.spielweg.js');
const { szene, stelle } = require('./rise-of-monia-fehler.spielweg.js');

const n = (name, k) => Array(k).fill(name);
const BID = 'Blue-Ice Dragon', WARDEN = 'Disgruntled Forest Warden', EINER = 'Cykyran War Counselor', SPIRIT = 'Spirit of the Barbarian Sword', SCHWERT = 'Legendary Sword of a Barbarian King';
const ASC = 'Arthor, Inheritor of the Barbarian Sword';

/** Brett mit der Karte `x` in `quelle`; Galerien nehmen `x` (sonst Abbruch), Zonenwahlen die erste Zone, Opferwahlen die „Bird". */
function brett(x, quelle, stufe, o = {}) {
  const t = szene({ phase: 2, ...o });
  t.alle = []; t.x = x;
  const db = t.e._getCardDB();
  db[x].level = stufe; require('../cards/effects/_card-db').getCardDB()[x].level = stufe;   // Barker und die Slimes lesen die gemeinsame Kartenliste
  t.antwort = (pi, cfg) => {
    t.alle.push(cfg);
    if (cfg.type === 'confirm') return { confirmed: true };
    if (cfg.type === 'optionPicker') return { optionId: cfg.options[0].id };
    if (cfg.type === 'cardGallery') { const c = !t.abgebrochen && cfg.cards.find(k => k.name === x); return c ? { cardName: x, source: c.source } : null; }
    if (cfg.type === 'cardGalleryMulti') { const i = cfg.cards.findIndex(k => k.name === x); return i < 0 ? null : { selectedCards: [x], selectedIndices: [i] }; }
    if (cfg.type === 'zonePick') { const z = /Pollution/.test(cfg.title) ? cfg.zones[cfg.zones.length - 1] : cfg.zones[0]; return { heroIdx: z.heroIdx, slotIdx: z.slotIdx, owner: z.owner }; }
    if (/HandCard/.test(cfg.type)) { const i = (cfg.eligibleIndices || []).find(k => t.ps.hand[k] === x); return i == null ? null : { handIndex: i, cardName: x }; }
    return null;
  };
  t.e._promptEffectTargetKern = async (pi, valid, cfg = {}) => {
    if (t.ohneOpfer && (valid || []).length && (valid || []).every(v => v.owner === 0)) { t.abgebrochen = (t.abgebrochen || 0) + 1; return null; }
    const alte = (valid || []).filter(v => (v.cardInstance || t.e.cardInstances.find(c => c.id === v.instId))?.name === 'Bird' || v.cardName === 'Bird').map(v => v.id);
    if (alte.length) return alte.slice(0, cfg.maxTotal || cfg.minRequired || 2);
    const z = (valid || []).find(v => v.owner !== pi) || (valid || [])[0];
    return z ? [z.id] : null;
  };
  const p = t.ps;
  p.gold = 100;
  if (quelle === 'hand') { p.hand.push(x); t.e._trackCard(x, 0, 'hand', -1, -1); }
  if (quelle === 'deck') p.mainDeck = [x, 'Quick Attack', 'Quick Attack'];
  if (quelle === 'discard') { p.discardPile.push(x); t.e._trackCard(x, 0, 'discard', -1, -1); }
  return t;
}
const held = (t, name, hi = 0) => { t.ps.heroes[hi].name = name; const i = t.e._trackCard(name, 0, 'hero', hi); i.zone = 'hero'; return i; };
const hand = (t, name) => { t.ps.hand.push(name); t.e._trackCard(name, 0, 'hand', -1, -1); return t.ps.hand.length - 1; };
const aufBrett = (t, x) => t.gs.players.reduce((s, p) => s + p.supportZones.flat(2).filter(k => k === x).length, 0) + (t.ps.heroes.some(h => h.heldKreatur?.name === x) ? 1 : 0);
const alle = (t, x) => t.gs.players.reduce((s, p) => s + [...p.hand, ...p.mainDeck, ...p.discardPile, ...p.deletedPile].filter(k => k === x).length, 0) + aufBrett(t, x);
const zauber = (name) => async (t) => H.doPlaySpell(t.room, 0, { cardName: name, handIndex: hand(t, name), heroIdx: 0 });
const kreatur = (name) => async (t) => { stelle(t, name, 0, 0, 0); return H.doActivateCreatureEffect(t.room, 0, { heroIdx: 0, zoneSlot: 0 }); };
const heldEffekt = (name) => async (t) => { held(t, name); return H.doActivateHeroEffect(t.room, 0, { heroIdx: 0 }); };
/** Karte, die beim Eintritt platziert (Cloudy/Shadowy Slime, Deepsea Bats). */
const eintritt = (name) => async (t) => { const i = stelle(t, name, 0, 0, 0); i.turnPlayed = t.gs.turn; await t.e.runHooks('onPlay', { _onlyCard: i, playedCard: i, cardName: name, zone: 'support', heroIdx: 0, zoneSlot: 0, _skipReactionCheck: true }); };
const abil = (schule) => ({ abilA: { 0: n(schule, 3), 1: n(schule, 3) } });

// [Name, Herkunft, Stufe der Creature, Auslöser, Optionen]
const WEGE = [
  ['Barker (Deck)', 'deck', 1, async (t) => { const i = held(t, 'Barker, the Monster Tamer'); await t.e.runHooks('onTurnStart', { _onlyCard: i, activePlayer: 0, _skipReactionCheck: true }); }],
  ['Barker (Hand)', 'hand', 1, async (t) => { const i = held(t, 'Barker, the Monster Tamer'); await t.e.runHooks('onTurnStart', { _onlyCard: i, activePlayer: 0, _skipReactionCheck: true }); }],
  ['Create Illusion', 'deck', 0, zauber('Create Illusion'), abil('Magic Arts')],
  ['Living Illusion', 'deck', 0, zauber('Living Illusion'), abil('Summoning Magic')],
  ['Forceful Revival', 'discard', 0, zauber('Forceful Revival'), { ...abil('Fighting'), phase: 3 }],
  ['Reincarnation', 'discard', 0, zauber('Reincarnation'), { ...abil('Support Magic'), phase: 3 }],
  ['Staff of Illusions', 'deck', 0, async (t) => H.doUseArtifactEffect(t.room, 0, { cardName: 'Staff of Illusions', handIndex: hand(t, 'Staff of Illusions') })],
  ["The Master's Key", 'hand', 3, async (t) => H.doUseArtifactEffect(t.room, 0, { cardName: "The Master's Key", handIndex: hand(t, "The Master's Key") })],
  ['Lone Survivor', 'discard', 0, async (t) => H.doUseArtifactEffect(t.room, 0, { cardName: 'Lone Survivor', handIndex: hand(t, 'Lone Survivor') })],
  ['Cardinal Beast Xuanwu', 'discard', 0, kreatur('Cardinal Beast Xuanwu')],
  ['Drill Sergeant', 'hand', 0, kreatur('Drill Sergeant')],
  ['Embodiment of Aeterna', 'discard', 0, kreatur('Embodiment of Aeterna')],
  ['Cloudy Slime', 'hand', 0, eintritt('Cloudy Slime')],
  ['Shadowy Slime', 'discard', 0, eintritt('Shadowy Slime')],
  ['Omikron', null, 0, heldEffekt('Omikron, the Faceless Illusionist')],
  ['Hulijing', 'hand', 0, heldEffekt('Hulijing, the Foxdemon'), abil('Magic Arts')],
  ['Layn', 'discard', 1, heldEffekt("Layn, Master of Deri's Relic")],
  ['Klaus', 'hand', 0, async (t) => { held(t, 'Klaus, the Cult Leader'); const db = t.e._getCardDB(); await t.e.runHooks('afterSpellResolved', { casterIdx: 0, heroIdx: 0, spellName: 'Curse of Aging', spellCardData: { ...db['Curse of Aging'], level: 3, spellSchool1: 'Decay Magic' }, _skipReactionCheck: true }); }],
  ['Rewrite History', 'discard', 0, async (t) => { (t.ps._rewriteLog = []).push({ name: t.x, side: 0, heroIdx: 0, zoneSlot: 0, turn: 3 }); return zauber('Rewrite History')(t); }, { ...abil('Magic Arts'), phase: 3 }],
  ['Hockey Genie', 'discard', 0, kreatur('Hockey Genie')],
  ['Monster Nest', 'deck', 0, kreatur('Monster Nest')],
  ['Vullary', 'hand', 0, async (t) => { const i = stelle(t, 'Unsettling Opportunist Vullary', 0, 0, 0); i.counters.attachedHero = 'Cute Princess Mary'; return H.doActivateCreatureEffect(t.room, 0, { heroIdx: 0, zoneSlot: 0 }); }],
  ['Ladder to the Sky', 'deck', 0, async (t) => { t.ps._ladderPending = [{ level: 3, armedTurn: 1 }]; await require('../cards/effects/ladder-to-the-sky.js').nachholen(t.e); }],
  ['Steam Dwarf Engineer', 'deck', 0, async (t) => { t.e._getCardDB()[t.x].hp = 50; return kreatur('Steam Dwarf Engineer')(t); }],   // „negate those sacrifices": nur die Opfer entfallen
];

/** Lage je Weg → Creature und Aufbau; `Ja`-Lagen sind die Gegenprobe (Bedingung erfüllt). */
const LAGEN = {
  tributNein: [BID, (t) => { stelle(t, 'Bird', 0, 1, 0).turnPlayed = t.gs.turn; }],   // frisch beschworen zahlt nicht
  tributJa: [BID, (t) => { stelle(t, 'Bird', 0, 1, 0); stelle(t, 'Bird', 0, 1, 1); }],
  einerNein: [EINER, (t) => { stelle(t, EINER, 0, 2, 0); }],
  einerJa: [EINER, () => {}],
  bedingungNein: [WARDEN, () => {}],
  bedingungJa: [WARDEN, (t) => { held(t, ASC, 2); }],
  spiritNein: [SPIRIT, () => {}],
  spiritAnderer: [SPIRIT, (t) => { stelle(t, SCHWERT, 0, 1, 2); }],   // das Schwert trägt ein anderer Hero: nur dort
  spiritJa: [SPIRIT, (t) => { stelle(t, SCHWERT, 0, 0, 2); }],
};
/** `Zahl der platzierten` (bei tributJa `/Zahl der Opfer`); ` MENGE x`, wenn die Karte verloren ging oder doppelt ist; `FREMD`, wenn der Spirit bei einem Hero ohne Schwert landete. */
async function lage([titel, quelle, stufe, tue, o], art, protokoll) {
  const [name, aufbau] = LAGEN[art];
  const t = brett(name, quelle, stufe, o || {});
  aufbau(t);
  const vorher = aufBrett(t, name), menge = alle(t, name);
  await tue(t);
  for (let i = 0; i < 3; i++) await t.e._runPostChainActions();
  const da = aufBrett(t, name) - vorher, verloren = alle(t, name) - menge;
  if (protokoll) log(titel, art, name, { da, verloren }, t.fragen.map(f => f.titel + ':' + f.typ).join(' | '));
  const fremd = name === SPIRIT && (art === 'spiritAnderer' ? [0, 2] : art === 'spiritJa' ? [1, 2] : []).some(h => t.ps.supportZones[h].flat().includes(SPIRIT));
  return `${da}${fremd ? 'FREMD' : ''}${art === 'tributJa' ? '/' + (2 - aufBrett(t, 'Bird')) : ''}${quelle && verloren ? ' MENGE ' + verloren : ''}`;
}

const SZENEN = {
  // „You can only play 1 per turn" (Mausoleum Worm): nach einem Eintritt in diesem Zug legt kein Weg eine zweite Kopie — und nimmt sie auch nirgends weg.
  einerJeZug: async () => {
    const out = [];
    for (const [titel, quelle, stufe, tue, o] of WEGE) {
      const t = brett('Mausoleum Worm', quelle, stufe, o || {});
      t.gs.hoptUsed[require('../cards/effects/mausoleum-worm.js').playLimitKey + ':0'] = t.gs.turn;
      await tue(t);
      for (let i = 0; i < 3; i++) await t.e._runPostChainActions();
      if (aufBrett(t, 'Mausoleum Worm') || (quelle && alle(t, 'Mausoleum Worm') !== 1)) out.push(titel);
    }
    return out;
  },
  regel: async () => {
    const out = {};
    for (const w of WEGE) {
      if (process.argv[3] && !w[0].includes(process.argv[3])) continue;
      const r = [];
      for (const art of Object.keys(LAGEN)) { try { r.push(await lage(w, art, !!process.argv[3])); } catch (err) { r.push('FEHLER ' + String(err && err.stack).slice(0, 300)); } }
      out[w[0]] = r.join(' ');
    }
    return out;
  },
  // Tributwahl abgebrochen: nichts platziert, kein Opfer, die Karte liegt genau dort, wo sie war, und kein Gold ist weg.
  abbruch: async () => {
    const out = {};
    for (const [titel, quelle, stufe, tue, o] of WEGE) {
      if (['Lone Survivor', 'Steam Dwarf Engineer', 'Omikron'].includes(titel)) continue;   // zahlt mit Creatures nie bzw. braucht keine Kosten bzw. hat keine Quelle
      const t = brett(BID, quelle, stufe, o || {});
      LAGEN.tributJa[1](t); t.ohneOpfer = true;
      const gold = t.ps.gold;
      await tue(t);
      for (let i = 0; i < 3; i++) await t.e._runPostChainActions();
      const ort = { hand: t.ps.hand, deck: t.ps.mainDeck, discard: t.ps.discardPile }[quelle];
      const ok = t.abgebrochen === 1 && aufBrett(t, BID) === 0 && aufBrett(t, 'Bird') === 2 && ort.filter(k => k === BID).length === 1 && t.ps.gold === gold;
      if (!ok) out[titel] = [t.abgebrochen, aufBrett(t, BID), aufBrett(t, 'Bird'), ort.includes(BID), t.ps.gold - gold];
    }
    return out;
  },
  // Beschwörungssperre: kein Weg umgeht sie, auch Creepy Clown in the Box legt keinen Spirit zu einem Hero ohne Schwert.
  sperre: async () => {
    const out = [];
    for (const [titel, quelle, stufe, tue, o] of WEGE) {
      const t = brett('Bird', quelle, stufe, o || {});
      t.ps.summonLocked = true;
      await tue(t);
      for (let i = 0; i < 3; i++) await t.e._runPostChainActions();
      if (aufBrett(t, 'Bird') || (quelle && alle(t, 'Bird') !== 1)) out.push(titel);
    }
    return out;
  },
  // Ausgenommen ist nur, was der Text sagt: Creepy Villager („ignoring its summoning condition"), Hive's Crown (Sparkfly Queen „except by the effect of …").
  ausnahmen: async () => {
    const GOTT = 'Dark Deepsea God';
    const villager = brett(GOTT, 'hand', 10); stelle(villager, 'Creepy Villager', 0, 0, 0);   // ohne ein einziges Opfer auf dem Brett
    await H.doActivateCreatureEffect(villager.room, 0, { heroIdx: 0, zoneSlot: 0 });
    const frei = {};
    for (const opts of [{}, { ohneBedingung: true }]) {
      const t = brett('Sparkfly Queen', 'hand', 3);
      const r = await t.e.actionPlaceCreature('Sparkfly Queen', 0, 0, 0, { source: 'hand', sourceName: 'Test', ...opts });
      frei[opts.ohneBedingung ? 'ohneBedingung' : 'normal'] = [!!r?.inst, t.ps.hand.includes('Sparkfly Queen')];
    }
    return { villager: [aufBrett(villager, GOTT), villager.ps.hand], ...frei };
  },
  // Creepy Clown in the Box: der Spirit passt nur zu einem gegnerischen Hero mit dem Schwert; sonst ist die Surprise nicht aktivierbar und der Spell trifft.
  clown: async () => {
    const lauf = async (schwert) => {
      const t = szene({ phase: 3, handA: ['Burning Finger'], handB: [SPIRIT], abilA: { 0: n('Destruction Magic', 3) } });
      t.e._getCardDB()[SPIRIT].level = 1;
      t.surprise('Creepy Clown in the Box', 0);
      if (schwert) stelle(t, SCHWERT, 0, 1, 2);
      await H.doPlaySpell(t.room, 0, { cardName: 'Burning Finger', handIndex: 0, heroIdx: 0 });
      await t.e._runPostChainActions();
      return [aufBrett(t, SPIRIT), t.ps.supportZones[1].flat().includes(SPIRIT), t.pb.hand.length];
    };
    return { ohne: await lauf(false), mit: await lauf(true) };
  },
};
module.exports = { SZENEN };

if (require.main === module) (async () => {
  const out = {};
  const nur = process.argv[2];
  for (const [name, f] of Object.entries(SZENEN)) { if (nur && nur !== name) continue; try { out[name] = await f(); } catch (err) { out[name] = { fehler: String(err && err.stack) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
