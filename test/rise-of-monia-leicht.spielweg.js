'use strict';
// Hilfsprozess zu `rise-of-monia-leicht.test.js` (kein eigener Test): leichte Fehler aus dem Playtest des Sets „Rise of Monia" und Tempeste Moana × Flying Island (22.12.2026),
// gespielt über die echten Handler aus server.js bzw. die echten Engine-Wege. Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { H, log } = require('./spell-level-spielweg.spielweg.js');
const { szene, stelle } = require('./rise-of-monia-fehler.spielweg.js');

const R = 'Relic in the Sky', MOANA = 'Tempeste Moana, the Rain Singer', FI = 'Flying Island in the Sky', EQ = 'Pocket Catapult';
const n = (name, k) => Array(k).fill(name);
const karte = (name) => require('../cards/effects/' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.js');
const held = (t, pi, hi, name) => { t.gs.players[pi].heroes[hi].name = name; const i = t.e._trackCard(name, pi, 'hero', hi); i.zone = 'hero'; return i; };
const galerie = (t) => {
  const alt = t.antwort; t.galerien = [];
  t.antwort = (pi, cfg) => {
    if (cfg?.type === 'cardGallery') { t.galerien.push(cfg.title || ''); const c = cfg.cards[0]; return { cardName: c.name, source: c.source }; }
    if (cfg?.type === 'zonePick') return cfg.zones[0];
    if (cfg?.type === 'optionPicker') return { optionId: cfg.options[0].id };
    return alt(pi, cfg);
  };
};
const zonen = (t) => t.ps.supportZones[0].map(z => (z || [])[0] || '');
const leerlauf = async (t) => { for (let i = 0; i < 4; i++) await t.e._runPostChainActions(); };

/** Held 0: `basis` in den Grundzonen (die Insel in Zone 2) und zwei Inselzonen; Moana als Held 1. */
const moanaBrett = (basis = ['Bird', 'Bird'], o = {}) => {
  const t = szene({ phase: 2, handA: [EQ, EQ, EQ], abilA: { 0: ['Support Magic', 'Support Magic', 'Support Magic'] }, ...o });
  held(t, 0, 1, MOANA); t.ps.gold = 90;
  basis.forEach((name, s) => { if (name) stelle(t, name, 0, 0, s); });
  stelle(t, FI, 0, 0, 2); t.e.addIslandZones(0, 0, 2);
  return t;
};
const lege = (t, hi, slot, name = EQ) => H.doPlayArtifact(t.room, 0, { cardName: name, handIndex: t.ps.hand.indexOf(name), heroIdx: hi, zoneSlot: slot });

const SZENEN = {
  // Moana aktiv: Equip auf der Inselzone; ist sie eingefroren, zieht es in die freie Grundzone.
  moanaUmzug: async () => {
    const t = moanaBrett(['Bird', '']);
    const ok = await lege(t, 0, 3);
    const i = t.e.cardInstances.find(c => c.name === EQ && c.zone === 'support');
    const vor = zonen(t);
    t.ps.heroes[1].statuses.frozen = { appliedTurn: 3, duration: 2 };
    await leerlauf(t);
    return { ok: !!ok, vor, nach: zonen(t), platz: i?.zoneSlot };
  },
  // Keine Grundzone frei, Moana besiegt: in die Ablage.
  moanaAblage: async () => {
    const t = moanaBrett();
    await lege(t, 0, 3);
    const vor = zonen(t)[3];
    t.ps.heroes[1].hp = 0;
    await leerlauf(t);
    return { vor, nach: zonen(t)[3], ablage: t.ps.discardPile.includes(EQ) };
  },
  // Attachment: mit Moana auf die Inselzone, ohne nicht.
  moanaAttachment: async () => {
    const lauf = async (tot) => {
      const t = moanaBrett(['Bird', 'Bird'], { phase: 3, handA: ['Light Ball'] });
      if (tot) t.ps.heroes[1].hp = 0;
      await H.doPlaySpell(t.room, 0, { cardName: 'Light Ball', handIndex: 0, heroIdx: 0, attachmentZoneSlot: 4 });
      await leerlauf(t);
      return zonen(t).slice(3).filter(Boolean);
    };
    return { mit: await lauf(false), ohne: await lauf(true) };
  },
  // Nur die ersten beiden Karten des Zuges werden Creatures: die dritte darf nicht auf die Insel.
  moanaDritte: async () => {
    const t = moanaBrett(['', '']);
    await lege(t, 2, 0); await lege(t, 2, 1);
    return { insel: !!(await lege(t, 0, 3)), grund: !!(await lege(t, 0, 0)) };
  },
  // Alle Instanzen des Effekts aus → gewöhnliche Equips (keine HP, keine Status, keine Niederlage), auch in Grundzonen; eine zweite wirkende Instanz hält sie wach.
  moanaEnde: async () => {
    const lauf = async (was) => {
      const t = moanaBrett();
      await lege(t, 0, 3); await lege(t, 2, 0);
      const da = () => t.e.cardInstances.filter(c => c.name === EQ && c.zone === 'support').sort((a, b) => a.heroIdx - b.heroIdx);
      if (was === 'zweite') held(t, 1, 0, MOANA);
      if (was === 'geerbt') { t.e.grantHeroEffect(1, 1, MOANA); await t.e.finishGainedHeroEffects(1, 1); }
      if (was === 'beideAus') { held(t, 1, 0, MOANA); t.pb.heroes[0].statuses.negated = { appliedTurn: 3, appliedBy: 0 }; }
      if (was === 'geerbtAus') { t.e.grantHeroEffect(1, 1, MOANA); await t.e.finishGainedHeroEffects(1, 1); t.pb.heroes[1].statuses.stunned = { appliedTurn: 3, appliedBy: 0 }; }
      const b = da()[1]; b.counters.poisoned = 1; b.counters.poisonStacks = 2; b.counters.currentHp = 30;
      if (was === 'pseudonia') held(t, 0, 2, 'Pseudonia, the Skill Devourer');
      if (was === 'pseudonia') await t.e.actionDealDamage({ name: 'Fireball', owner: 1, controller: 1, heroIdx: 0 }, t.ps.heroes[1], 999, 'destruction_spell');
      else t.ps.heroes[1].statuses.frozen = { appliedTurn: 3, duration: 2 };
      await leerlauf(t);
      const nachher = da().map(c => { const cd = t.e.getEffectiveCardData(c) || t.e._getCardDB()[c.name]; return [cd.cardType, c.counters.currentHp ?? null, !!c.counters.poisoned, c.zoneSlot].join('|'); });
      delete t.ps.heroes[1].statuses.frozen; if (was === 'geerbtAus') t.pb.heroes[1].statuses = {}; await leerlauf(t);
      return { nachher, wiederWach: da().filter(c => c.counters._moanaCreature).map(c => c.counters.currentHp + '|' + c.counters.maxHp), ablage: t.ps.discardPile.filter(c => c === EQ).length };
    };
    const out = {}; for (const w of ['allein', 'zweite', 'geerbt', 'beideAus', 'geerbtAus', 'pseudonia']) out[w] = await lauf(w);
    return out;
  },
  // Die CPU sieht die Inselzonen: Equips mit Moana (ohne nicht), Creatures immer.
  cpuInsel: async () => {
    const CPU = require('../cards/effects/_cpu.js')._test;
    const lauf = async (moana) => {
      const t = moanaBrett();
      t.ps.heroes[2].hp = 0; for (let s = 0; s < 3; s++) if (!t.ps.supportZones[1][s].length) stelle(t, 'Bird', 0, 1, s);
      if (!moana) t.ps.heroes[1].statuses.negated = { appliedTurn: 3, appliedBy: 1 };
      const db = t.e._getCardDB();
      const hi = CPU.pickHeroForEquip(t.e, 0, EQ, db[EQ]);
      const ok = hi >= 0 && await lege(t, hi, -1);
      return { hi, liegt: ok ? zonen(t)[3] : '' };
    };
    // Attachment ohne vorgegebenen Platz (so spielt es die CPU): alle Grundzonen voll → Inselzone.
    const a = moanaBrett(['Bird', 'Bird'], { phase: 3, handA: ['Light Ball'] });
    for (const hi of [1, 2]) for (let s = 0; s < 3; s++) stelle(a, 'Bird', 0, hi, s);
    await H.doPlaySpell(a.room, 0, { cardName: 'Light Ball', handIndex: 0, heroIdx: 0 });
    const t = moanaBrett();
    return { attachment: zonen(a)[3], mit: await lauf(true), ohne: await lauf(false), creature: CPU.pickCreatureZoneSlot(t.e, 0, 0, 'Bird') >= 3 };
  },
  // Cloud Pillow: ausgegraut, wenn alles schon „Cloudy" ist.
  pillow: async () => {
    const t = szene({ handA: ['Cloud Pillow'] }); const i = stelle(t, 'Bird', 0, 0, 0);
    const kann = () => !!karte('Cloud Pillow').canActivate(t.gs, 0, t.e);
    const frei = kann();
    for (const h of t.ps.heroes) h.buffs = { cloudy: { source: 'Cloud Pillow' } };
    const nurBird = kann();
    i.counters.buffs = { cloudy: { source: 'Cloud Pillow' } };
    return { frei, nurBird, alles: kann() };
  },
  // Cute Bunny: die alte Hand-Instanz einer gespielten Kopie fragt nicht mit.
  bunnyFrage: async () => {
    const t = szene({ handA: [R, R, 'Cute Bunny'], abilA: { 0: n('Summoning Magic', 3) } });
    t.e._trackCard('Cute Bunny', 0, 'hand', -1, -1);   // Rest einer früher gespielten Kopie
    galerie(t);
    await t.e.actionPromptForceDiscard(0, 2, { title: 'Test', source: 'Test', selfInflicted: true });
    await t.e._flushDeferredReactionSummons();
    return { fragen: t.fragen.filter(f => f.titel === 'Cute Bunny' && f.typ === 'confirm').length, liegt: zonen(t)[0] };
  },
  // Cute Annoyance Mini: beide Abwürfe zählen zusammen (Cute Bunny zieht einmal), jeder für sich ist ersetzbar (Hammer Horse fragt zweimal).
  mini: async () => {
    const lauf = async (wer) => {
      const t = szene({ phase: 2, heldA: 'Cute Annoyance Mini', handA: [R, R, R], abilA: { 0: n('Summoning Magic', 3) }, deckA: ['Bird', 'Bird', 'Bird', 'Cute Bird'] });
      stelle(t, wer, 0, 1, 0); galerie(t);
      await H.doActivateHeroEffect(t.room, 0, { heroIdx: 0 });
      return { hand: t.ps.hand.length, fragen: t.zaehle(wer), beschworen: zonen(t).includes('Cute Bird') };
    };
    return { bunny: await lauf('Cute Bunny'), horse: await lauf('Hammer Horse') };
  },
  // Victory Phoenix Cannon: der letzte Hero ist besiegt — keine Fragen mehr.
  cannon: async () => {
    const lauf = async (hp) => {
      const t = szene({ handA: ['Victory Phoenix Cannon', 'Phoenix Tackle'], abilA: { 0: n('Destruction Magic', 3) } });
      t.e.onGameOver = () => { t.gs.result = { winner: 0 }; };
      if (hp) { t.pb.heroes[1].hp = 0; t.pb.heroes[2].hp = 0; t.pb.heroes[0].hp = hp; }
      galerie(t);
      await H.doPlaySpell(t.room, 0, { cardName: 'Victory Phoenix Cannon', handIndex: 0, heroIdx: 0 });
      return t.zaehle('Victory Phoenix Cannon');
    };
    return { normal: await lauf(0) > 0, ende: await lauf(1) };
  },
  // Pink Sky im ersten Zug: der geschützte Gegner bleibt unberührt.
  ersterZug: async () => {
    const t = szene({ handA: ['Pink Sky'] }); const a = stelle(t, 'Bird', 0, 0, 0), b = stelle(t, 'Bird', 1, 0, 0);
    t.gs.turn = 1; t.gs.firstTurnProtectedPlayer = 1;
    for (const i of [a, b]) await t.e.actionNegateCreature(i, 'Pink Sky', { sourceOwner: 0 });
    return { eigen: !!a.counters.negated, geschuetzt: !!b.counters.negated };
  },
  // Trial of Knowledge: „cannot be increased by other effects" — Shamanic Curse kann nichts bewirken und bleibt auf der Hand.
  knowledgeCurse: async () => {
    const t = szene({ handA: ['Trial of Dominance', R, R], handB: ['Shamanic Curse'], abilB: { 0: n('Decay Magic', 3).concat(n('Magic Arts', 3)) } });
    t.ps._spielweiteSenkungen = ['Trial of Knowledge']; galerie(t);
    await H.doPlaySpell(t.room, 0, { cardName: 'Trial of Dominance', handIndex: 0, heroIdx: 0 });
    return { hand: t.ps.hand.length, ablage: t.ps.discardPile, fluch: t.pb.hand.length };
  },
  // Aquanian Orkallion bringt eine Area ins Spiel: der nächste Zauber landet trotzdem in der Ablage.
  orkallion: async () => {
    const t = szene({ handA: ['Aquanian Orkallion', 'Flame Avalanche'], abilA: { 0: n('Summoning Magic', 3), 1: n('Destruction Magic', 3) }, deckA: ['Doom Clock', 'Bird'] });
    galerie(t);
    await H.doPlayCreature(t.room, 0, { cardName: 'Aquanian Orkallion', handIndex: 0, heroIdx: 0, zoneSlot: 0 });
    const area = [...t.gs.areaZones[0]];
    t.gs.currentPhase = 3; t.ps.heroesActedThisTurn = [];
    await H.doPlaySpell(t.room, 0, { cardName: 'Flame Avalanche', handIndex: t.ps.hand.indexOf('Flame Avalanche'), heroIdx: 1 });
    return { area, ablage: t.ps.discardPile.includes('Flame Avalanche') };
  },
};

(async () => {
  const out = {};
  for (const [name, f] of Object.entries(SZENEN)) { try { out[name] = await f(); } catch (err) { out[name] = { fehler: String(err && err.stack) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
