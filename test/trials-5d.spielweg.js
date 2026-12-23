'use strict';
// Hilfsprozess zu `trials-5d.test.js` (kein eigener Test): leichte Fehler aus „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DE = x3('Decay Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts'), SU = x3('Support Magic');
const WOW = 'Wowhalla, the Hall of the Cool', NIC = 'Saint Nicolas', BIRD = 'Bird';
const zahl = (g, re) => g.find(re).length;
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());
const fremd = (s) => ({ hero: 0, heroOwner: s, charmedOwner: s });
/** Wie oft gibt es die Karte (Hand, Deck, Ablage, Gelöscht, Brett beider Seiten)? */
const gesamt = (g, name) => g.ps.reduce((n, p) => n + [p.hand, p.mainDeck, p.potionDeck || [], p.discardPile, p.deletedPile, ...p.supportZones.flat(), ...(p.surpriseZones || [])].flat().filter(c => c === name).length, 0);
/** Coolness Stack von Spieler 0 (letzte = oberste). */
const mitStapel = (karten, a, b, o) => game({ area: WOW, ...a }, b, { ...o, mut: (g) => { for (const c of karten) { g.ps[0].coolnessStack.push(c); g.e._trackCard(c, 0, 'coolnessStack'); } } });
const vomStapel = async (g) => { const r = await g.run(g.e.actionPlayTopOfCoolnessStack(0)); await g.settle(); return !!r; };
/** Sofortige Zusatzaktion (Coffee): die genannte Karte wählen, wenn sie angeboten wird. */
const sofort = (g, name) => g.on(/./, (ep) => ep.eligibleCards?.includes(name) ? { cardName: name, heroIdx: 0, zoneSlot: 0, handIndex: g.ps[ep.ownerIdx].hand.indexOf(name) } : { cancelled: true }, { kind: 'heroAction' });

const SZENEN = {
  // Intrude: zieht der Gegner aus MEINEM Deck, nennt die Frage „your Deck", und „negieren" bricht den ganzen Effekt ab (Cell Escape zieht auch das zweite Mal nicht)
  intrudeEigenesDeck: async () => {
    const r = [];
    for (const nein of [false, true]) {
      const g = await game({ hand: ['Cell Escape'], heroes: [{ abil: [DE, MA, SU] }, { st: { frozen: { appliedTurn: 5, duration: 3 } } }] }, { heroes: [{ sup: ['Intrude'] }] }, { phase: 3 });
      g.on(/Intrude/, { confirmed: nein, ...(nein ? {} : { cancelled: true }) }, { always: true });
      await g.play(0, 'Cell Escape', { hero: 0 });
      r.push([g.prompts.filter(p => p.title === 'Intrude').map(p => /from (your|their) Deck/.exec(p.msg)?.[1]), g.ps[0].hand.length]);
    }
    return [...r, errs.length];
  },
  // Fire Bomb: auch Artifacts an besiegten Heroes sind wählbar, wie deren Abilities
  fireBombBesiegt: async () => {
    const g = await game({ hand: ['Fire Bomb'], gold: 40 }, { heroes: [{ hp: 0, sup: ['Shield of Life'] }] }, { phase: 2 });
    g.on(/Fire Bomb/, (p) => (p.ids || []).filter(i => /^equip/.test(i)).slice(0, 1), { kind: 'target', always: true });
    await g.play(0, 'Fire Bomb');
    return [g.prompts.filter(p => p.title === 'Fire Bomb' && p.ids).map(p => p.ids).slice(0, 1), g.sup(1)[0]];
  },
  // Create Secret Room: wer den Hero übernimmt, sieht die verborgene Karte weiterhin nicht; eine gewöhnliche Surprise sieht er
  geheimraumUebernommen: async () => {
    const C = 'Create Secret Room', g = await game({ hand: [C], deck: [BIRD], heroes: [{ abil: [MA, DE, ['Trapping']] }, { sur: 'Booby Trap' }] }, {}, { phase: 2 });
    g.on(/Create Secret Room/, { cardName: BIRD, source: 'deck' }, { kind: 'cardGallery' }); await g.play(0, C, { hero: 0 }); await g.end();
    for (const h of [0, 1]) await g.run(require('../cards/effects/_charm-shared.js').temporaereKontrolle(g.e, { controllerPi: 1, ownerPi: 0, heroIdx: h, sourceName: 'x', marker: 'ohneSchutz' })); g.e.sync(); await g.settle();
    return [g.ps[0].surpriseZones.slice(0, 2), g.state[1].players[0].surpriseZones.slice(0, 2), g.state[0].players[0].surpriseZones.slice(0, 2)];
  },
  // Fiona, the Empty Vessel: unter Siege (Suchsperre) nicht aktivierbar, ohne Siege schon
  fionaSiege: async () => {
    const r = [], F = 'Fiona, the Empty Vessel of a Forgotten Sorceress';
    for (const sup of [['Siege'], []]) { const g = await game({ heroes: [{ name: F }], deck: ['Flame Avalanche', 'Flame Avalanche'] }, { heroes: [{ sup }] }, { phase: 2 }); r.push([!!await g.heroFx(0, 0), g.ps[0].hand.length]); }
    return r;
  },
  // Kohta, the Silent Observer: fragt nicht nach einer Wiederholung, die gar nicht mehr geht (Skeleton Reaper ohne Ziel), sonst weiterhin
  kohtaOhneZiel: async () => {
    const g = await game({ heroes: [{ name: 'Kohta, the Silent Observer', sup: ['Skeleton Reaper', 'Aggressive Town Guard'] }] }, { heroes: [{ sup: [BIRD] }, { hp: 50 }] }, { phase: 2 });
    g.inst(1, 0, 0).counters.currentHp = 50; const fragen = () => g.prompts.filter(p => /^Kohta/.test(p.title) && p.kind === 'confirm').length, r = [];
    await g.creature(0, 0, 0); r.push(fragen()); g.on(/Town Guard/, 'hero-1-1', { kind: 'target' }); await g.creature(0, 0, 1); r.push(fragen()); return r;
  },
  // Alliance, Prayer, Intrude und Gathering Storm („attach to the user"): nur ein Hero mit eigener freier Support Zone kann sie spielen, auch ein übernommener
  anUserPlatz: async () => {
    const r = [];
    for (const k of ['Alliance', 'Prayer', 'Intrude', 'Gathering Storm']) {
      const abil = [DE, DM, MA], voll = { abil, sup: [BIRD, BIRD, BIRD] }, g = await game({ hand: [k], heroes: [voll, { abil }] }, { heroes: [voll, { abil }] }, { phase: 3 });
      await klau(g, 0, 1, 0); await klau(g, 0, 1, 1); const s = g.state[0].heroPlayableCards;
      r.push([s.own[0], s.own[1], s.charmed?.[0], s.charmed?.[1]].map(l => !!l?.includes(k))); }
    return r;
  },
  // Blackport Soldier #55: Cloud Pillow, Loyal Labradoodle, The Great Wall of Deri und Psychic Scout mindern den Schaden der eigenen Creatures nicht mehr; ohne #55 schon
  soldat55Minderung: async () => {
    const r = [];
    for (const wer of ['Cloud Pillow', 'Loyal Labradoodle', 'The Great Wall of Deri', 'Psychic Scout']) for (const mit of ['Blackport Soldier #55', '']) {
      const pillow = wer === 'Cloud Pillow', g = await game({ hand: [wer], heroes: [{ sup: [BIRD, pillow ? '' : wer, mit] }] }, {}, { phase: 2 });
      if (pillow) { g.on(/Pillow/, 'equip-0-0-0', { kind: 'target' }); await g.play(0, wer); }
      const vor = g.inst(0, 0, 0).counters.currentHp ?? 0; await g.run(g.e.actionDealCreatureDamage({ name: 'Fireball', owner: 1 }, g.inst(0, 0, 0), 40, 'destruction_spell', { sourceOwner: 1 })); await g.settle();
      r.push(g.inst(0, 0, 0)?.counters._damageTakenAmount ?? vor); }
    return r;
  },
  // Sleeping Beauty: nur der verbundene Hero selbst zählt, nicht ein gleichnamiger zweiter
  beautyGleicherName: async () => {
    const r = [], A = 'Alice, the Puppeteer Girl', N = 'Sleeping Beauty';
    for (const wer of [1, 0]) { const g = await game({ heroes: [{ name: A, sup: [BIRD] }, { name: A }, { sup: [N] }] }, {}, { phase: 2 }), i = g.inst(0, 2, 0); i.counters._linkedHeroOwner = 0; i.counters._linkedHeroIdx = 0;
      const vorher = !!await g.creature(0, 2, 0); r.push([vorher, !!await g.heroFx(0, wer), !!await g.creature(0, 2, 0)]); }
    return r;
  },
  // Alleria: umgeleiteter Schaden einer Creature lässt sich mindern (Cloudy), der einer Attack weiterhin nicht
  alleriaCreature: async () => {
    const r = [];
    for (const art of ['Cannon Tower', 'Quick Attack']) {
      const g = await game({ hand: ['Cloud Pillow'], heroes: [{ name: 'Alleria, the Queen of Spiders' }, { sur: 'Bluff' }] }, { hand: ['Quick Attack'], heroes: [{ sup: ['Cannon Tower'], abil: [KF] }] }, { phase: 2 });
      g.on(/Pillow/, 'hero-0-1', { kind: 'target' }); await g.play(0, 'Cloud Pillow'); await g.end(); g.on(/Cannon|Quick/, 'hero-0-2', { kind: 'target', p: 1, always: true }); g.on(/Bluff/, false, { kind: 'confirm', always: true });
      if (art === 'Cannon Tower') await g.creature(1, 0, 0); else { await g.phase(3); await g.play(1, art, { hero: 0 }); } r.push([g.hp(0, 1), g.hp(0, 2)]); }
    return r;
  },
  // Biomancy Token: „any target on the board" schließt ihn selbst ein
  biomancySelbst: async () => {
    const g = await game({ potions: ['Healing Potion', 'Healing Potion'], hand: ['Healing Potion'], gold: 40, heroes: [{ abil: [x3('Biomancy')], hp: 100 }] }, {}, { phase: 2 });
    g.on(/Healing Potion/, 'hero-0-0', { kind: 'target' }); await g.play(0, 'Healing Potion'); const t = g.e.cardInstances.find(c => c.zone === 'support' && c.owner === 0); await g.end(); await g.end();
    g.on(/Biomancy Token/, `equip-0-${t.heroIdx}-${t.zoneSlot}`, { kind: 'target' }); await g.creature(0, t.heroIdx, t.zoneSlot);
    return [g.prompts.filter(p => p.title === 'Biomancy Token' && p.ids).map(p => p.ids.includes(`equip-0-${t.heroIdx}-${t.zoneSlot}`)), g.sup(0)[t.heroIdx]];
  },
  // Spirit of the Shattered Trident: wird die Beschwörung negiert, ist das Artifact trotzdem gelöscht; als Zusatzaktion in der Action Phase bleibt die Hauptaktion offen
  tridentNegiert: async () => {
    const r = [], S = 'Spirit of the Shattered Trident', T = 'Shattered Trident, Treasure of the Deepsea';
    for (const [phase, ja] of [[2, true], [3, true], [3, false]]) { const g = await game({ hand: [S], heroes: [{ sup: [T] }] }, { hand: ['Off Duty'], heroes: [{ abil: [DE, DM, MA] }] }, { phase });
      g.on(/Delete an Artifact/, ja ? { confirmed: true } : { cancelled: true }, { kind: 'confirm' }); await g.play(0, S, { hero: 0, slot: 1 }); r.push([g.sup(0)[0][0], g.ps[0].deletedPile.length, g.gs.currentPhase]); }
    return r;
  },
  // Blind Destruction: mit dem Spirit of the Shattered Trident zurückgeholte Artifacts sind nicht abgeworfen und zählen nicht für den Schaden
  blindZurueckgeholt: async () => {
    const r = [];
    for (const ja of [true, false]) { const g = await game({ hand: [BIRD, BIRD], heroes: [{ sup: ['Spirit of the Shattered Trident'] }, { sup: ['Flying Island in the Sky', 'Smug Coin'] }] }, { hand: ['Blind Destruction'], heroes: [{ abil: [DE, DM] }] }, { active: 1, phase: 3 });
      g.on(/Shattered Trident/, ja ? { confirmed: true } : { cancelled: true }, { kind: 'confirm', always: true }); await g.play(1, 'Blind Destruction', { hero: 0 }); r.push([g.hp(0, 1), g.ps[0].hand.length]); }
    return r;
  },
  // Corpse Explosion: besiegt ein Spell einen Hero ohne Schaden (Hand of Death), bekommen beide Spieler das Angebot; getroffen wird die Gegenseite des Besiegten
  corpseOhneSchaden: async () => {
    const r = [];
    for (const wer of [0, 1]) { const s = (i) => ({ hand: i === wer ? ['Corpse Explosion'] : [], heroes: [{}, { abil: [DE, DM, MA] }] }), g = await game(s(0), s(1), { phase: 3 });
      await g.run(g.e.actionDefeatHero({ name: 'Hand of Death', owner: 0, controller: 0 }, g.ps[1].heroes[0])); await g.settle(); r.push([g.prompts.filter(p => p.title === 'Corpse Explosion').length, g.hp(0, 0), g.hp(1, 1)]); }
    return r;
  },
  // Spirit of the Heart Bow: Land Sharks (3 Zonen) sind ohne drei freie Zonen keine Beute, eine Bird daneben schon
  herzbogenPlatz: async () => {
    const r = [], B = ['Heart-Shaped Bow, the Final Proof of Cuteness', 'Spirit of the Heart Bow'];
    for (const p1 of [[{ sup: ['Land Sharks'] }], [{ sup: ['Land Sharks'] }, { sup: [BIRD] }]]) { const g = await game({ heroes: [{ sup: B }] }, { heroes: p1 }, { phase: 2 });
      r.push([!!await g.creature(0, 0, 1), g.prompts.filter(p => p.ids).map(p => p.ids), g.sup(0)[0][2]]); }
    return r;
  },
  // Laser Volley: eine übernommene Creature auf der anderen Brettseite wird richtig verschont, und der Gegner darf mehr Karten abwerfen, als Ziele da sind
  laserVolley: async () => {
    const g = await game({ hand: ['Laser Volley'], heroes: [{ abil: [DM, MA, DE] }, { abil: [SM] }] }, { hand: ['Bomblebee', BIRD], heroes: [{}, { sup: [BIRD] }] }, { active: 1, phase: 3 });
    await klau(g, 1, 0, 1); await g.play(1, 'Bomblebee', { hero: 1, slot: 0, heroOwner: 0, charmedOwner: 0 }); await g.end(); await g.phase(3);
    g.on(/0 discarded so far/, { handIndex: 0, cardName: BIRD }, { kind: 'forceDiscardCancellable' }); g.on(/1 discarded so far/, { cancelled: true }, { kind: 'forceDiscardCancellable' });
    let ids; g.on(/Laser Volley/, (p) => { ids = p.cards.map(c => c.source); const c = p.cards.find(c => c.name === 'Bomblebee'); return { cardName: c.name, source: c.source }; }, { kind: 'cardGallery' });
    await g.play(0, 'Laser Volley', { hero: 0 });
    const h = await game({ hand: ['Laser Volley'], heroes: [{ abil: [DM, MA, DE] }] }, { hand: [BIRD, BIRD, BIRD, BIRD], heroes: [{}, null, null] }, { phase: 3 }); h.on(/Laser Volley/, { handIndex: 0, cardName: BIRD }, { kind: 'forceDiscardCancellable', always: true });
    await h.play(0, 'Laser Volley', { hero: 0 });
    return [ids.filter(x => /^equip/.test(x)), new Set(ids).size === ids.length, g.sup(0)[1][0], g.sup(1)[1][0], h.ps[1].hand.length, h.hp(1, 0)];
  },
  // Torchure: ein Hero, an dem das Gift nicht haften kann (Stoneskin, Resistance), zahlt die Kosten nicht und ist nicht wählbar
  torchureImmun: async () => {
    const r = [];
    for (const p0 of [[{ sup: ['Stoneskin'], abil: [MA, SU] }, null, null], [{ abil: [MA, SU, ['Resistance']] }, null, null], [{ sup: ['Stoneskin'], abil: [MA, SU] }, {}, null]]) {
      const g = await game({ hand: ['Torchure'], heroes: p0 }, {}, { phase: 2 }), ok = !!await g.play(0, 'Torchure', { hero: 0 }); r.push([ok, g.prompts.filter(p => p.title === 'Torchure').map(p => p.ids)]); }
    return r;
  },
  // Festive Werz: unter Handsperre keine Zahlung; Tuscan Artist des Gegners sperrt genau 2 und 3 Karten, 1 und 4 bleiben
  werzZiehsperre: async () => {
    const r = [];
    for (const [sup, sperre] of [[[], true], [['Tuscan Artist']], [[]]]) { const g = await game({ hand: ['Festive Werz'], gold: 40, heroes: [{ abil: [SM] }] }, { heroes: [{ sup }] }, { phase: 3 });
      g.ps[0].handLocked = !!sperre; g.on(/Festive Werz/, { optionId: '10' }, { kind: 'optionPicker' }); await g.play(0, 'Festive Werz', { hero: 0, slot: 0 }); r.push([g.prompts.filter(p => p.kind === 'optionPicker').map(p => [p.ep.options.map(o => o.id), p.ep.renderAs || '']), g.ps[1].gold, g.ps[0].hand.length]); }
    return r;
  },
  // Monia Bot: zwei Monia Bots fragen je Effekt höchstens einmal, statt sich den Treffer neunmal zuzuschieben
  moniaZwei: async () => {
    const M = 'Monia Bot, the Foretold Rescuer of Coolness', g = await game({ heroes: [{ name: M }, { name: M }] }, { hand: ['Heavy Hit'], heroes: [{ abil: [KF] }] }, { active: 1, phase: 3 });
    g.on(/Heavy/, 'hero-0-2', { kind: 'target', p: 1 }); await g.play(1, 'Heavy Hit', { hero: 0 });
    return [g.prompts.filter(p => p.title === M).length, g.hp(0, 0), g.hp(0, 1), g.hp(0, 2)];
  },
};

(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(E[k], null, 1));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
