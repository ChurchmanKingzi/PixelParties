'use strict';
// Hilfsprozess zu `runde2-leicht.test.js` (kein eigener Test): Handkarten, Kosten und Anzeige aus der zweiten Fehlersuche vom 31.12.2026, gespielt als kleine Partien. Eine Zeile `ERGEBNIS {…}`.
const { game, out, errs, DB, H } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), SU = x3('Summoning Magic'), SM = x3('Support Magic'), DC = x3('Decay Magic'), FI = x3('Fighting');
const ZAM = 'Zamorin, the Spice Rajah', INGO = 'Ingo, Investor of Evil', HULI = 'Hulijing, the Foxdemon';

const fs = require('fs'), path = require('path');
/** Der echte `reorder_hand`-Handler aus server.js. `plan[neu] = alt`. */
const umsortieren = (g, plan, mitPlan = true) => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8'), kopf = "socket.on('reorder_hand', ", a = src.indexOf(kopf) + kopf.length, b = src.indexOf('\n  });\n', a) + 4, S = (n) => require('../cards/effects/' + n + '.js');
  const fn = new Function('currentUser', 'rooms', 'Stufenmarken', 'RarityTrack', 'AntwortPruefung', 'roomPlayerCount', 'sendGameState', 'sendGameStateErzwungen', 'sendSpectatorGameState', 'return ' + src.slice(a, b))(
    { userId: g.room.players[0].userId }, new Map([[g.id, g.room]]), S('_stufenmarken'), S('_rarity-track'), S('_antwort-pruefung'), () => 2, H.sendGameState, () => {}, () => {});
  fn({ roomId: g.id, hand: plan.map(i => g.ps[0].hand[i]), ...(mitPlan ? { indexMap: plan } : {}) });
};
const kaputt = async (g, seite, hi, slot) => { await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 - seite, heroIdx: 0 }, g.inst(seite, hi, slot))); await g.settle(); };

const SZENEN = {
  // „This Hero may use …" (Sid): Drill Sergeant eines anderen Heroes sieht das volle Level
  sid: async () => {
    const C = '3-Headed Giant', g = await game({ hand: [C], heroes: [{ name: 'Sid, the King of Thieves' }, { sup: ['Drill Sergeant'] }, {}] }, {}, { phase: 2 }); g.e.handRabattFuerHero(g.ps[0], 0, 3, 0, 0); await g.settle();
    return [await g.creature(0, 1, 0), g.e.heroMeetsLevelReq(0, 0, DB[C], { handIdx: 0 }), g.state[0].players[0].handStufen];
  },
  // Boris erlässt Abwurfkosten auch bei leerer Hand; ohne ihn bleibt alles gesperrt
  boris: async () => {
    const f = { Ankylos: [{ sup: ['Gigantisaur Ankylos'] }, g => g.creature(0, 0, 0)], Triceras: [{ sup: ['Gigantisaur Triceras'] }, g => g.creature(0, 0, 0)], Shishi: [{ sup: ['Destructive Puppet Shishi', 'Bird', 'Cute Dog'] }, g => g.creature(0, 0, 0)],
      NewMoon: [{ sup: ['Lunatic Cycle - New Moon'], deck: ['Lunatic Cycle - Full Moon'] }, g => g.equip(0, 0, 0)], Inventing1: [{ abil: [['Inventing']] }, g => g.freeAbility(0, 0, 0)], Inventing3: [{ abil: [x3('Inventing')] }, g => g.freeAbility(0, 0, 0)],
      Training2: [{ abil: [['Training', 'Training']], deck: ['Fighting'] }, g => g.freeAbility(0, 0, 0)], PlantGolem: [{ sup: ['Plant Golem'], phase: 3 }, g => g.creature(0, 0, 0)], Greenhouse: [{ area: 'Paraseed Greenhouse', deck: ['Paraseed'] }, g => g.area(0, 0, 'Paraseed Greenhouse')],
      Unholy: [{ hand: ['Unholy Combination'], abil: [SU, DC], sup: ['Bird'], deck: ['Elven Forager'], phase: 3 }, g => g.play(0, 'Unholy Combination')], Techno: [{ sup: ['Techno Harpyformer'] }, g => g.creature(0, 0, 0)] }, r = {};
    for (const [k, [o, tun]] of Object.entries(f)) { r[k] = []; for (const B of ['Boris, the Guardian of Blackport', undefined]) {
      const g = await game({ hand: o.hand || [], deck: [...(o.deck || []), 'Bird', 'Beer', 'Heal'], area: o.area, heroes: [{ abil: o.abil, sup: o.sup }, { name: B }, {}] }, { heroes: [{ sup: ['Glass Sword'] }, {}, {}] }, { phase: o.phase || 2 }), n = (o.hand || []).length;
      g.ps[0].hand.splice(n, 9); g.e.cardInstances = g.e.cardInstances.filter(c => c.zone !== 'hand' || c.owner !== 0 || (o.hand || []).includes(c.name)); r[k].push(!!(await tun(g))); } }
    return r;
  },
  // Zwei Lawn Gnomes: die gestellte Stufe bleibt bei ihrer Kopie, beim Umsortieren wie beim Abwurf der anderen
  gnom: async () => {
    const G = 'Inconspicuous Lawn Gnome', st = (g, i) => g.e.aktuelleStufe(DB[G], 0, { handIdx: i }), r = [];
    const neu = async () => { const g = await game({ hand: [G, 'Bird', G], heroes: [{ abil: [['Inventing']] }, {}, {}] }, {}, { phase: 2 }); g.on(/Gnome/, ep => ({ optionId: 'lvl3' }), { kind: 'optionPicker' }); await g.handFx(0, G, { handIndex: 0 }); return g; };
    { const g = await neu(); umsortieren(g, [2, 1, 0, ...g.ps[0].hand.map((_, i) => i).slice(3)]); await g.settle(); r.push([st(g, 0), st(g, 2), g.ps[0]._handStufe]); }
    { const g = await neu(); for (const k of ['forceDiscard', 'forceDiscardCancellable']) g.on(/./, { handIndex: 2, cardName: G }, { kind: k }); await g.freeAbility(0, 0, 0); r.push(st(g, g.ps[0].hand.indexOf(G))); }
    return r;
  },
  // Levelanzeige der Handkarten = Regel (Castle + Ethan + Mana Absorbing Crystal; Kristall unter Big Gwen Guard)
  anzeige: async () => {
    const r = [];
    for (const [area, sup] of [['Castle of the Light Brigade', 'Ethan, the Prodigy'], [undefined, 'Big Gwen Guard']]) { const g = await game({ hand: ['Heal', 'Glimpse of the Future', 'Mana Absorbing Crystal'], area, heroes: [{}, { sup: [sup] }, {}] }, {}, { phase: 3 }), me = g.state[0].players[0]; r.push([0, 1].map(i => [me.handStufen[i] ?? DB[me.hand[i]].level, g.e.aktuelleStufe(DB[me.hand[i]], 0, { handIdx: i })])); }
    return r;
  },
  // Gefrorener Race Boat Captain, Big Gwen Guard: der Client bekommt gesagt, ob sie wirken
  bretthilfe: async () => {
    const r = [];
    for (const frost of [false, true]) { const g = await game({ heroes: [{ sup: ['Race Boat Captain', 'Big Gwen Guard'] }, {}, {}] }, {}, { phase: 2 }); if (frost) for (const s of [0, 1]) g.inst(0, 0, s).counters.frozen = 1; g.e.sync(); await g.settle(); const me = g.state[0].players[0]; r.push([me.raceBoatCaptainAktiv, me.aufgedeckteEffekteRuhen]); }
    return r;
  },
  // Terror zählt, was Creatures wirken; ein abgebrochener Spell zählt nicht und bleibt dem Gegner verborgen
  terror: async () => {
    const T = (g) => g.gs._terrorTracking?.[0] || [], r = [];
    { const g = await game({ hand: ['Teleportal'], heroes: [{ sup: ['Skeleton Wizard'] }, {}, {}] }, {}, { phase: 2 }); await g.creature(0, 0, 0); r.push(T(g)); }
    { const N = 'Divine Gift of Magic', g = await game({ hand: [N, 'Fireball'], heroes: [{ abil: [MA] }, {}, {}] }, {}, { phase: 3 }); g.on(/Divine Gift/, { cancelled: true }); g.events[1].length = 0; await g.play(0, N); r.push([T(g), g.ps[0].hand.includes(N), JSON.stringify(g.events[1]).includes(N)]); }
    { const N = 'Call for Help', g = await game({ hand: [N], deck: ['Fireball'], heroes: [{ abil: [SM] }, { sup: ['Bird'] }, {}] }, {}, { phase: 3 }); await kaputt(g, 0, 1, 0); g.events[1].length = 0;
      g.on(/Call for/, { cardName: 'Fireball', source: 'deck' }, { kind: 'cardGallery' }); g.on(/Call for/, 'cancel', { kind: 'cardGallery' }); g.on(/^Fireball/, 'cancel', { kind: 'target' }); await g.play(0, N, { hero: 0 }); r.push([T(g), g.ps[0].hand.includes(N), /Fireball|Call for Help/.test(JSON.stringify(g.events[1]))]); }
    return r;
  },
  // Gerrymanders „Ja": Compulsory Body Swap macht die Zusatzaktion zur Pflicht (und fragt nur, wenn es eine gibt), Call of the Deepsea wählt nach abgebrochenen Kosten neu
  gerrymander: async () => {
    const GE = 'Gerrymander', r = [];
    for (const hand of [['Fireball'], []]) {
      const g = await game({ hand: ['Compulsory Body Swap', ...hand], heroes: [{ abil: [MA, DM] }, { abil: [MA, DM] }, {}] }, { heroes: [{ sup: [GE] }, {}, {}] }, { phase: 3 });
      g.on(/Body Swap/, ['hero-0-0', 'hero-0-1'], { kind: 'target' }); g.on(/Body Swap/, { confirmed: true }, { kind: 'confirm', p: 1 }); g.ps[0].hand.length = 1 + hand.length; await g.play(0, 'Compulsory Body Swap', { hero: 0 });
      r.push([g.prompts.some(p => p.kind === 'confirm' && p.pi === 1), g.prompts.find(p => p.kind === 'heroAction')?.cancellable ?? null]);
    }
    const g = await game({ hand: ['Steam Dwarf Dragon Pilot', 'Bird'], heroes: [{ abil: [SU], sup: ['Call of the Deepsea', 'Cute Dog'] }, { sup: ['Skeleton Reaper', 'Skeleton Reaper', 'Gigantisaur King Trex'] }, {}] }, { heroes: [{ sup: [GE] }, {}, {}] }, { phase: 3 });
    g.on(/Deepsea/, { confirmed: true }, { kind: 'confirm', p: 1 }); g.on(/Deepsea/, 'Steam Dwarf Dragon Pilot', { kind: 'cardGallery' }); g.on(/Deepsea/, 'Bird', { kind: 'cardGallery' }); g.on(/Pilot/, null, { p: 0, always: true }); await kaputt(g, 0, 0, 1);
    r.push(g.sup(0)[0][1]); return r;
  },
  // „into the same Support Zone": unter der Creature liegt ein Monster Nest bzw. noch ein Hockey Genie (Alice): nichts anbieten
  platz: async () => {
    const r = {}, nest = (g, n) => { g.ps[0].supportZones[0][0] = [n, 'Monster Nest']; };
    for (const n of [false, true]) { const g = await game({ hand: ['Loyal Bone Dog'], heroes: [{ sup: ['Loyal Terrier'] }, {}, {}] }, {}, { phase: 2 }); if (n) nest(g, 'Loyal Terrier'); await kaputt(g, 0, 0, 0); (r.boneDog ||= []).push(g.prompts.some(p => /Bone Dog/.test(p.title))); }
    for (const n of [false, true]) { const g = await game({ heroes: [{ sup: ['Hockey Genie'] }, {}, {}], discard: ['Skeleton Mage'] }, {}, { phase: 2 }); if (n) g.ps[0].supportZones[0][0] = ['Hockey Genie', 'Hockey Genie']; (r.genie ||= []).push(await g.creature(0, 0, 0)); }
    return r;
  },
  // „Once per turn" gilt pro Hero (Spielgestalter 31.12.2026): nach Compulsory Body Swap zieht Creativity am neu ausgestatteten Hero noch einmal
  tausch: async () => {
    const g = await game({ hand: ['Compulsory Body Swap', 'Fighting', 'Fighting'], heroes: [{ abil: [MA, x3('Creativity')] }, { abil: [['Leadership']] }, {}] }, {}, { phase: 2 }), n = () => g.ps[0].hand.length, r = []; let v = n();
    await g.play(0, 'Fighting', { hero: 0 }); r.push(n() - v); await g.phase(3); g.on(/Body Swap/, ['hero-0-0', 'hero-0-1'], { kind: 'target' }); await g.play(0, 'Compulsory Body Swap', { hero: 0 }); await g.phase(4); v = n(); await g.play(0, 'Fighting', { hero: 1 }); r.push(n() - v);
    return r;
  },
  // Bakhm: nur Zonen, die es gibt; dauerhaft aufgedeckt bleibt aufgedeckt, auch ohne Zuordnung beim Umsortieren
  server: async () => {
    const r = [];
    { const g = await game({ hand: ['Cactus Creature', 'Jumper Spider', 'Mummy Maker Machine'], heroes: [{ name: 'Bakhm, the Desert Digger', abil: [SU] }, {}, {}] }, {}, { phase: 2 }); for (const [n, s] of [['Cactus Creature', 0], ['Jumper Spider', 3], ['Mummy Maker Machine', 1.5]]) r.push(await g.play(0, n, { hero: 0, set: true, bakhmSlot: s })); }
    { const g = await game({ hand: ['Bird', 'Fireball', 'Beer'] }, {}, { phase: 2 }); g.ps[0]._permanentlyRevealedHandIndices = { 1: true }; umsortieren(g, [1, 0, 2, ...g.ps[0].hand.map((_, i) => i).slice(3)], false); await g.settle(); r.push(Object.keys(g.ps[0]._permanentlyRevealedHandIndices), g.ps[0].hand[0]); }
    return r;
  },
};

(async () => {
  const E = {}, nur = process.env.NUR && new RegExp(process.env.NUR);
  for (const [k, f] of Object.entries(SZENEN)) { if (nur && !nur.test(k)) continue; try { E[k] = await f(); } catch (e) { E[k] = { fehler: String(e.stack).slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); if (errs.length) out('FEHLER ' + JSON.stringify(errs.slice(0, 5).map(e => e.slice(0, 300)))); process.exit(0);
})();
