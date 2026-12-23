'use strict';
// Hilfsprozess zu `dreadful-future-8.test.js` (kein eigener Test): mittelschwere Fehler aus dem Playtest „Dreadful Future" (22.12.2026), Paket 3, gespielt über die echten Handler aus
// server.js bzw. die echten Engine-Wege. Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { H, log } = require('./spell-level-spielweg.spielweg.js');
const { szene, stelle } = require('./rise-of-monia-fehler.spielweg.js');
const { held, hand, waehle, n } = require('./dreadful-future-6.spielweg.js');
const { uebernimm } = require('./dreadful-future-7.spielweg.js');
const karte = (datei) => require(`../cards/effects/${datei}.js`);

const spiele = async (t, name, heroIdx = 0, extra = {}) => { await H.doPlaySpell(t.room, 0, { cardName: name, handIndex: t.ps.hand.indexOf(name), heroIdx, ...extra }); return t; };
/** Antworten nach Titel-Muster: [[/re/, Antwort | (cfg, pi) => Antwort], …], sonst Ja auf Fragen. */
const antworten = (t, ...regeln) => { t.antwort = (pi, cfg) => { for (const [re, a] of regeln) if (re.test(cfg?.title || '')) return typeof a === 'function' ? a(cfg, pi) : a; return cfg?.type === 'confirm' ? { confirmed: true } : null; }; };
const zone = (t, pi, hi) => (t.gs.players[pi].supportZones[hi] || []).map(z => (z || [])[0] || '');
const karteAus = (name) => (cfg) => ({ cardName: name || cfg.cards?.[0]?.name, source: cfg.cards?.[0]?.source });

const SZENEN = {
  // Puppets und Pollution Tokens belegen Support Zones, sind aber keine Creatures.
  zaehlen: async () => {
    const t = szene();
    const i = ['Bird', 'Pollution Token', 'Clever Puppet Saras'].map((x, k) => stelle(t, x, 0, 0, k));
    return i.map(x => !!t.e.zaehltAlsCreature(x));
  },
  // Dark Deepsea God: negiert sein Effekt, schlägt er nicht ein.
  ddg: async () => {
    const lauf = async (negiert) => {
      const t = szene({ phase: 3 }); const g = stelle(t, 'Dark Deepsea God', 0, 0, 0); if (negiert) g.counters.negated = 1;
      await karte('dark-deepsea-god').fireDdgAoE(t.e, 0, g, true);
      return t.pb.heroes.every(h => h.hp < h.maxHp);
    };
    return { negiert: await lauf(true), sonst: await lauf(false) };
  },
  // Horror Clown: der Ziel-Zwang gilt für Attacks, Spells und Creature-Effekte, nicht für Artifacts.
  clown: async () => {
    const t = szene({ phase: 3 }); const c = stelle(t, 'Deepsea Horror Clown', 1, 0, 0);
    t.gs.activePlayer = 1; await t.e.runHooks('onPlay', { _onlyCard: c, playedCard: c, cardName: c.name, zone: 'support', heroIdx: 0, zoneSlot: 0, _skipReactionCheck: true });
    t.gs.activePlayer = 0; t.gs.turn += 1;
    const m = stelle(t, 'Deepsea Monstrosity', 1, 1, 0); Object.assign(m.counters, c.counters); t.e._untrackCard(c.id); t.pb.supportZones[0][0] = [];   // Monstrosity mit kopiertem Effekt
    const ziele = [{ id: 'hero-1-2', type: 'hero', owner: 1, heroIdx: 2, cardName: 'x' }, { id: 'equip-1-1-0', type: 'equip', owner: 1, heroIdx: 1, slotIdx: 0, cardName: m.name, cardInstance: m }];
    const lauf = (name) => t.e.applyForcedTargetingFilter(ziele.slice(), 0, { name, owner: 0 }).map(z => z.id);
    return { attack: lauf('Quick Attack'), artifact: lauf('Snow Cannon') };
  },
  // „cannot be hit" (Dive Down) schützt auch vor Statusflächen.
  diveDown: async () => {
    const out = {};
    for (const [name, status, schule] of [['Heat Wave', 'burned', 'Destruction Magic'], ['Iceage', 'frozen', 'Decay Magic'], ['Poisoned Well', 'poisoned', 'Decay Magic']]) {
      const t = szene({ handA: [name], phase: 3, abilA: { 0: n(schule, 3) } });
      t.e.addHeroTargetBlocker(1, 0, 'Dive Down', { untilTurn: t.gs.turn });
      antworten(t, [/Iceage/, null]);
      await spiele(t, name);
      out[status] = t.pb.heroes.map(h => !!h.statuses?.[status]);
    }
    return out;
  },
  // Last Second Escape / Escape: „all effects that Attack or Spell would have" — auch jeder weitere Treffer derselben Karte, aber keine andere Karte.
  escape: async () => {
    const lauf = async (datei) => {
      const t = szene({ handB: ['Bird', 'Bird'] }); const h = t.pb.heroes[0]; h.hp = 40;
      antworten(t, [/Escape/, { handIndex: 0, cardName: 'Bird' }]);
      const q = { name: 'Fireball', owner: 0, controller: 0, heroIdx: 0, heroOwner: 0 };
      const r = await karte(datei).preDamageResolve(t.e, 1, h, 0, q, 100, 'destruction_spell');
      t.gs._spellResolutionDepth = 1;
      await t.e.actionDealDamage({ ...q }, h, 100, 'destruction_spell'); const nach2 = h.hp;
      const fremd = t.e.hasEffectImmunity(1, 0, { name: 'Heat Wave', owner: 0 });
      t.gs._spellResolutionDepth = 0; t.e.endeEffektImmunitaeten();
      return { negiert: !!r?.negated, nach2, fremd, danach: t.e.hasEffectImmunity(1, 0, q) };
    };
    return { lse: await lauf('last-second-escape'), escape: await lauf('escape') };
  },
  // Vampire on Fire löscht die geholten Karten; die Karte, die sie holte, ist trotzdem gespielt.
  vampire: async () => {
    const lauf = async (name, ablage, regeln, spielen, o = {}) => {
      const t = szene({ handA: [name], phase: 3, abilA: { 0: n('Support Magic', 3) }, ...o }); t.ps.gold = 20; t.ps.discardPile.push(...ablage);
      t.e.handZugangErsatz = async () => true;
      antworten(t, ...regeln); await spielen(t);
      return { hand: t.ps.hand.slice(), geloescht: t.ps.deletedPile.slice().sort(), ablage: t.ps.discardPile.slice(), gold: t.ps.gold };
    };
    return {
      boomerang: await lauf('Boomerang', ['The Sun Sword'], [[/Boomerang/, karteAus('The Sun Sword')]], async (t) => { t.gs.currentPhase = 2; await H.doUseArtifactEffect(t.room, 0, { cardName: 'Boomerang', handIndex: 0 }); }),
      meditation: await lauf('Meditation', ['Shooting Star', 'Burning Finger'], [[/Meditation/, (cfg) => cfg.type === 'optionPicker' ? { optionId: 'hand' } : { selectedCards: ['Shooting Star', 'Burning Finger'] }]], (t) => spiele(t, 'Meditation')),
      liberation: await lauf('Liberation', ['Bird', 'Deepsea Witch'], [[/Liberation/, (cfg) => cfg.type === 'optionPicker' ? { optionId: cfg.options[0].id } : karteAus()(cfg)]], (t) => spiele(t, 'Liberation')),
    };
  },
  // Surprise Party über einen übernommenen Hero: „the user's free Support Zones" sind SEINE Zonen.
  party: async () => {
    const t = szene({ handA: ['Surprise Party'], deckA: ['Lunatic Hawk', 'Wheels', 'Wheels'], phase: 3, abilB: { 1: n('Support Magic', 3) } });
    for (const s of [0, 1, 2]) stelle(t, 'Bird', 0, 1, s);
    uebernimm(t, 1, 1);
    await spiele(t, 'Surprise Party', 1, { charmedOwner: 1 });
    return { eigene: zone(t, 0, 1), seine: zone(t, 1, 1) };
  },
  // Deepsea Encounter: mehrere eigene Creatures gewählt → der Spieler bestimmt, welche gemeint ist.
  encounter: async () => {
    const t = szene({ handA: ['Deepsea Pirate'] }); const a = stelle(t, 'Bird', 0, 0, 0), b = stelle(t, 'Deepsea Witch', 0, 0, 1);
    const z = (i) => ({ id: `equip-0-0-${i.zoneSlot}`, type: 'equip', owner: 0, heroIdx: 0, slotIdx: i.zoneSlot, cardName: i.name, cardInstance: i });
    waehle(t, /equip-0-0-1/); antworten(t, [/Encounter/, karteAus()]);
    await karte('deepsea-encounter').postTargetResolve(t.e, 0, [z(a), z(b)], { name: 'Magic Arrows', owner: 1 });
    return { angebot: t.angebote, zonen: zone(t, 0, 0).slice(0, 2), hand: t.ps.hand.slice() };
  },
  // Shooting Star holt aus der ABLAGE: die Deck-Suchsperre (Jenny, Cats of the Pharaoh) greift nicht. Von Atta gewirkt wird die Karte gelöscht.
  shootingStar: async () => {
    const lauf = async (atta) => {
      const t = szene({ handA: ['Shooting Star'], phase: 3, abilA: { 0: n('Support Magic', 3) } }); t.ps.discardPile.push('Bird', 'Wheels');
      if (atta) held(t, 'Atta, Speaker of Desires', 0); else t.ps.searchLocked = true;
      antworten(t, [/Shooting Star/, karteAus('Bird')]);
      await spiele(t, 'Shooting Star');
      return { hand: t.ps.hand.slice(), ablage: t.ps.discardPile.slice().sort(), geloescht: t.ps.deletedPile.slice() };
    };
    return { sperre: await lauf(false), atta: await lauf(true) };
  },
  // Blind Destruction von Ida trifft genau einen gewählten Helden; Friedhelm (aus dem Deck) trifft alle.
  blindIda: async () => {
    const lauf = async (ida) => {
      const t = szene({ handA: ['Blind Destruction'], phase: 3, abilA: { 0: n('Destruction Magic', 3) } });
      if (ida) { t.gs.heroFlags = { '0-0': { forcesSingleTarget: true } }; held(t, 'Ida, the Adept of Destruction', 0); }
      stelle(t, 'The Sun Sword', 1, 0, 0); stelle(t, 'The Sun Sword', 1, 1, 0);
      waehle(t, /hero-1-1/); await spiele(t, 'Blind Destruction');
      return [zone(t, 1, 0)[0], zone(t, 1, 1)[0]];
    };
    const f = szene({ deckA: ['Blind Destruction', 'Bird'], phase: 3, abilA: { 0: n('Destruction Magic', 3) } });
    held(f, 'Friedhelm, the Misled Avenger', 0); stelle(f, 'The Sun Sword', 1, 0, 0); stelle(f, 'The Sun Sword', 1, 1, 0);
    antworten(f, [/Friedhelm/, karteAus('Blind Destruction')]);
    await H.doActivateHeroEffect(f.room, 0, { heroIdx: 0 });
    return { ida: await lauf(true), sonst: await lauf(false), friedhelm: [zone(f, 1, 0)[0], zone(f, 1, 1)[0], f.ps.mainDeck.includes('Blind Destruction')] };
  },
  // Cataclysm: „While there is an Area in play, this Spell's level becomes 0" — egal, wo die Karte liegt, und nie doppelt.
  cataclysm: async () => {
    const lauf = (area, handkopien, pileSide) => { const t = szene({ handA: n('Cataclysm', handkopien) }); if (area) { t.pb && (t.gs.areaZones[1] = ['Dark Ocean']); } return t.e.effectiveCardLevel(t.e._getCardDB().Cataclysm, 0, pileSide ? { pileSide } : { handIdx: 0 }); };
    return { ohne: lauf(false, 0, 'discard'), ablage: lauf(true, 0, 'discard'), deck: lauf(true, 0, 'deck'), hand: lauf(true, 2) };
  },
  // Armageddon trifft Creatures und Puppets, keine Pollution Tokens.
  armageddon: async () => {
    const t = szene({ handA: ['Armageddon'], phase: 3, abilA: { 0: n('Destruction Magic', 5) } });
    const b = stelle(t, 'Bird', 1, 0, 0); stelle(t, 'Pollution Token', 1, 0, 1);
    await spiele(t, 'Armageddon');
    return { bird: b.counters.currentHp ?? null, zonen: zone(t, 1, 0).slice(0, 2) };
  },
  // Meditation: Zusatzaktion auch bei einem übernommenen Wirker mit Support Magic 3.
  meditationWirker: async () => {
    const t = szene({ abilB: { 1: n('Support Magic', 3) } }); uebernimm(t, 1, 1);
    const S = karte('meditation'); t.gs._wirkerSeite = { pi: 0, heroIdx: 1, heroOwner: 1 }; const wirker = S.inherentAction(t.gs, 0, 1, t.e);
    delete t.gs._wirkerSeite; return { uebernommen: wirker, eigener: S.inherentAction(t.gs, 0, 1, t.e) };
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
