'use strict';
// Hilfsprozess zu `rise-of-monia-rulings.test.js` (kein eigener Test): Entscheidungen des Spielgestalters vom 22.12.2026 zum Set „Rise of Monia", gespielt über die echten Handler aus
// server.js bzw. die echten Engine-Wege. Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { H, log } = require('./spell-level-spielweg.spielweg.js');
const { szene, stelle } = require('./rise-of-monia-fehler.spielweg.js');

const R = 'Relic in the Sky', BORIS = 'Boris, the Guardian of Blackport';
const TRAP_SCHULE = require('../data/cards.json').find(c => c.name === 'Booby Trap').spellSchool1;
const drei = (n) => Array(3).fill(n);
const schlag = (name = 'Fireball', seite = 1) => ({ name, owner: seite, controller: seite, heroIdx: 0 });
const boris = (t) => { t.pb.heroes[0].name = BORIS; t.e._trackCard(BORIS, 1, 'hero', 0).zone = 'hero'; };

/** Zielwahl: das Ziel mit dieser Id. */
const ziel = (t, id) => { t.angebot = null; t.e._promptEffectTargetKern = async (pi, valid) => { t.angebot = (valid || []).map(v => v.id); return t.angebot.includes(id) ? [id] : null; }; };

const SZENEN = {
  // 1: Abwurf auf das Handlimit → die Hand-Bunny fragt nach der Beschwörung, die Brett-Bunny zieht nicht.
  bunnyHandlimit: async () => {
    const t = szene({ handA: [R, R, R, R, R, R, R, R, R, 'Cute Bunny'], abilA: { 0: drei('Summoning Magic') }, deckA: [R, R, R], ja: () => false });
    stelle(t, 'Cute Bunny', 0, 1, 0);
    await Promise.race([t.e.advanceToPhase(0, 5), new Promise(r => setTimeout(r, 4000))]);
    return { gefragt: t.zaehle('Cute Bunny') > 0, deck: t.ps.mainDeck.length };
  },
  // 2: Cute Camera negiert nur Reaktionen, die Spells oder Artifacts sind.
  camera: async () => {
    const lauf = async (karte) => {
      const t = szene({ handA: ['Fireball', 'Cute Camera'], abilA: { 0: drei('Destruction Magic') }, handB: [karte], abilB: { 0: drei('Luck'), 1: drei('Support Magic'), 2: drei('Fighting') } });
      t.ps.gold = 30; t.pb.gold = 30;
      await H.doPlaySpell(t.room, 0, { cardName: 'Fireball', handIndex: 0, heroIdx: 0 });
      return { gefragt: t.zaehle(karte) > 0, camera: t.zaehle('Cute Camera') > 0 };
    };
    return { attack: await lauf('Accidental Dodge'), potion: await lauf('Cloud in a Bottle'), spell: await lauf('MOE Shield') };
  },
  // 3: „place" braucht keinen lebenden Helden.
  placeToterHeld: async () => {
    const t = szene({ handA: [R, R], deckA: ['Cute Phoenix', 'Quick Attack'] });
    t.ps.heroes[0].hp = 0;
    await t.e.actionDestroyCard(schlag(), stelle(t, 'Cute Bird', 0, 0, 0));
    return { zone: t.ps.supportZones[0][0], hand: t.ps.hand.length };
  },
  // 5: Cute Crown / Cute Princess Mary gelten auch für Necromancy.
  krone: async () => {
    const lauf = async (tot, krone, heldA) => {
      const t = szene({ phase: 2, abilA: { 0: ['Necromancy'] }, heldA });
      t.ps.discardPile.push(tot);
      if (krone) stelle(t, 'Cute Crown', 0, 0, 0);
      const alt = t.antwort; t.antwort = (pi, cfg) => (cfg?.type === 'cardGallery' ? { cardName: cfg.cards[0].name, source: cfg.cards[0].source } : cfg?.type === 'zonePick' ? cfg.zones[0] : alt(pi, cfg));
      await H.doActivateFreeAbility(t.room, 0, { heroIdx: 0, zoneIdx: 0 });
      return t.ps.supportZones[0].flat().includes(tot);
    };
    return { frei: await lauf('Bird', false), krone: await lauf('Bird', true), mary: await lauf('Bird', false, 'Cute Princess Mary'), maryCute: await lauf('Cute Bird', false, 'Cute Princess Mary') };
  },
  // 7: Singing nimmt frisch beschworene Kreaturen nur mit „Haste".
  singingHaste: async () => {
    const lauf = async (haste) => {
      const t = szene({ phase: 2, abilA: { 0: ['Singing'] } });
      const i = stelle(t, 'Skeleton Archer', 1, 0, 0); i.turnPlayed = t.gs.turn;
      if (haste) i.counters._hasHaste = true;
      ziel(t, 'equip-1-0-0');
      await H.doActivateFreeAbility(t.room, 0, { heroIdx: 0, zoneIdx: 0 });
      return (t.angebot || []).includes('equip-1-0-0');
    };
    return { ohne: await lauf(false), mit: await lauf(true) };
  },
  // 8: das kostenlose Leben geht vor der bezahlten Rückkehr; das Elixir kommt erst nach der eigenen Frage der Karte.
  leben: async () => {
    const lauf = async (karte, extra) => {
      const t = szene({ handA: [R, R, R], deckA: ['Cute Phoenix', 'Quick Attack'] });
      const i = stelle(t, karte, 0, 0, 0); if (extra) i.counters._extraLife = 1;
      await t.e.actionDestroyCard(schlag(), i);
      return { fragen: t.zaehle(karte), hand: t.ps.hand.length, zone: t.ps.supportZones[0][0] };
    };
    return { phoenix: await lauf('Cute Phoenix', true), bird: await lauf('Cute Bird', true), bezahlt: await lauf('Cute Phoenix', false) };
  },
  // 10: auch ein negierter Trial sperrt weitere Spells/Attacks und zählt für The Final Trial.
  negierterTrial: async () => {
    const { TRIAL_NAMES, TRIAL_KEYS } = require('../cards/effects/_trials-shared');
    const out = {};
    for (const n of TRIAL_NAMES) {
      const t = szene({ handA: [n, 'Quick Attack', 'Bird', 'Bird'], handB: ["The Master's Plan", R, R, R], deckA: ['Bird', 'Bird', 'Trial of Loyalty', 'Bird'] });
      const cd = t.e._getCardDB()[n], mp = t.e._getCardDB()["The Master's Plan"];
      const lehre = (pi, hi, si, schule) => { if (!schule) return; t.gs.players[pi].abilityZones[hi][si] = drei(schule); for (let k = 0; k < 3; k++) t.e._trackCard(schule, pi, 'ability', hi, si); };
      lehre(0, 0, 0, cd.spellSchool1); lehre(0, 0, 1, cd.spellSchool2); lehre(0, 0, 2, 'Fighting');
      lehre(1, 0, 0, mp.spellSchool1); lehre(1, 0, 1, mp.spellSchool2);
      t.pb.gold = 40; stelle(t, 'Bird', 0, 0, 0); stelle(t, 'Bird', 1, 0, 0);
      await H.doPlaySpell(t.room, 0, { cardName: n, handIndex: 0, heroIdx: 0 });
      out[n] = { negiert: t.zaehle("The Master's Plan") > 0, gezaehlt: !!t.ps._oncePerGameUsed?.has(TRIAL_KEYS[n]), gesperrt: t.ps._attackSpellLockedTurn === t.gs.turn };
    }
    return out;
  },
  // 11: Sky Archeologist spielt Powder Keg und Smuggler's Pier; ohne freien Platz verpufft es sichtbar.
  archeologist: async () => {
    const lauf = async (karte, voll) => {
      const t = szene({ phase: 2, deckA: [karte, R, R] });
      let fizzle = 0; const alt = t.e.zeigeFizzle.bind(t.e); t.e.zeigeFizzle = async (...a) => { fizzle++; return alt(...a); };
      stelle(t, 'Sky Archeologist', 0, 0, 0);
      if (voll) { if (karte === 'Powder Keg') for (const h of [0, 1, 2]) for (const s of [0, 1, 2]) stelle(t, 'Bird', 1, h, s); else t.gs.areaZones[0].push('Pink Sky'); }
      await H.doActivateCreatureEffect(t.room, 0, { heroIdx: 0, zoneSlot: 0 });
      return { liegt: karte === 'Powder Keg' ? t.pb.supportZones.flat(2).includes(karte) : t.gs.areaZones[0].includes(karte), fizzle: fizzle > 0, imDeck: t.ps.mainDeck.includes(karte) };
    };
    return { keg: await lauf('Powder Keg', false), kegVoll: await lauf('Powder Keg', true), pier: await lauf("Smuggler's Pier", false), pierVoll: await lauf("Smuggler's Pier", true) };
  },
  // 12: der Clown ist für beide Seiten nutzbar, auch wenn alle eigenen Helden eingefroren sind.
  clown: async () => {
    const lauf = async (seite) => {
      const t = szene();
      for (const h of t.ps.heroes) h.statuses.frozen = { appliedTurn: 2, appliedBy: 1, duration: 3 };
      const i = stelle(t, 'The Creepy Clown of Heaven', seite, 0, 0);
      await H.doActivateCreatureEffect(t.room, 0, { heroIdx: 0, zoneSlot: 0, ...(seite ? { charmedOwner: 1 } : {}) });
      return i.zone;
    };
    return { eigen: await lauf(0), fremd: await lauf(1) };
  },
  // 13: eine Reaktion/Surprise des Gegners, die mein Ziel trifft, öffnet mein Trefferfenster.
  boobyTrap: async () => {
    const lauf = async (ja) => {
      const t = szene({ handA: ['Quick Attack', 'MOE Shield'], abilA: { 0: drei('Fighting'), 1: drei('Support Magic') }, abilB: { 0: drei(TRAP_SCHULE) }, ja: (cfg) => cfg.title === 'MOE Shield' ? ja : true });
      t.surprise('Booby Trap', 0);
      await H.doPlaySpell(t.room, 0, { cardName: 'Quick Attack', handIndex: 0, heroIdx: 0 });
      return { fragen: t.zaehle('MOE Shield'), hp: t.ps.heroes[0].hp, rahmen: (t.e._rxLauf || []).length };
    };
    return { ja: await lauf(true), nein: await lauf(false) };
  },
  // 14: Boris — keine seiner Karten kommt auf meine Hand.
  boris: async () => {
    const infil = async (b) => {
      const t = szene({ phase: 2, abilA: { 0: ['Infiltration'] } }); if (b) boris(t);
      await H.doActivateFreeAbility(t.room, 0, { heroIdx: 0, zoneIdx: 0 });
      return t.ps.hand.length;
    };
    const blind = (t) => { const alt = t.antwort; t.antwort = (pi, cfg) => (cfg?.type === 'blindHandPick' ? { selectedIndices: [0] } : cfg?.type === 'optionPicker' ? { optionId: cfg.options[0].id } : alt(pi, cfg)); };
    const klau = async (b) => {
      const t = szene({ handB: [R, R] }); if (b) boris(t); blind(t);
      await t.e.actionStealFromHand(0, { count: 1, title: 'Test', sourceName: 'Test' });
      return t.ps.hand.length;
    };
    const wurm = async (b) => {
      const t = szene({ handA: [], handB: [R, R] }); if (b) boris(t);
      const i = stelle(t, 'Salt Worm', 0, 0, 0);
      blind(t);
      await t.e.actionDealCreatureDamage(schlag(), i, 10, 'destruction_spell', { sourceOwner: 1 });
      await t.e._flushDeferredReactionSummons();
      return t.ps.hand.length;
    };
    const loot = (b) => {
      const t = szene({ handA: ['Loot the Leftovers'], handB: [R, R, R], abilA: { 0: ['Decay Magic'] } }); if (b) boris(t);
      t.gs._heroKOContext = { killerOwner: 0, heroOwner: 1 };
      return require('../cards/effects/loot-the-leftovers.js').reactionCondition(t.gs, 0, t.e, {});
    };
    return { ohne: [await infil(false), await klau(false), await wurm(false), loot(false)], mit: [await infil(true), await klau(true), await wurm(true), loot(true)] };
  },
};

(async () => {
  const out = {};
  for (const [name, f] of Object.entries(SZENEN)) { try { out[name] = await f(); } catch (err) { out[name] = { fehler: String(err && err.stack) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
