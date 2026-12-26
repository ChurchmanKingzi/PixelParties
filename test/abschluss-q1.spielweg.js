'use strict';
// Hilfsprozess zu `abschluss-q1.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Fällt der Hero zwischen Aktivierung und Wirkung seines aktiven Effekts aus (Stun der Firework Cannon nach der abgewehrten Divine Punishment), fizzelt der Effekt; Zug-Sperre und Action sind verbraucht
  heroEffektFizzelt: async () => {
    const r = [];
    for (const [held, phase] of [['Elana, the Rocky Rebel', 2], ['Güldefaber, the King of Dwarfs', 3]]) for (const mit of [1, 0]) {
      const g = await game({ gold: 5, hand: ['Shamanic Curse', BIRD, BIRD], heroes: [{ name: held }, { abil: [DE] }] },
        { hand: ['Divine Punishment'], heroes: [{}, { abil: [['Decay Magic', 'Decay Magic']], sup: mit ? ['Firework Cannon'] : [] }] }, { phase });
      g.on(/Firework Cannon/, ['hero-0-0'], { kind: 'target' });
      const a = await g.heroFx(0, 0), h = g.ps[0].hand.length, gold = g.ps[0].gold, ph = g.gs.currentPhase;
      r.push([a, zahl(g, /Firework Cannon/), h, gold, ph, !!g.ps[0].heroes[0].statuses.stunned, Object.keys(g.gs.hoptUsed || {}).filter(k => /hero-effect/.test(k)).length, await g.heroFx(0, 0), g.warn]);
    }
    return r;
  },
  // Dasselbe bei aktivierten Abilities, frei (Alchemy) und mit Action (Adventurousness), auch bei der mit Charme geliehenen: hier trifft es den Charme-Hero
  abilityFizzelt: async () => {
    const r = [];
    for (const [ab, phase] of [['Alchemy', 2], ['Adventurousness', 3], ['Charme', 3]]) for (const mit of [1, 0]) {
      const g = await game({ gold: 5, hand: ['Shamanic Curse'], potions: ['Poison Vial', 'Poison Vial', 'Poison Vial', 'Poison Vial'], heroes: [{ abil: [ab === 'Charme' ? ['Charme'] : [ab, ab, ab]] }, { abil: [DE] }] },
        { area: WOW, hand: ['Ragnarock'], heroes: [{ abil: [['Adventurousness', 'Adventurousness'], KF], sup: mit ? ['Firework Cannon'] : [] }, null, null] }, { phase, mut: (g) => { for (const c of [BIRD, BIRD, BIRD]) { g.ps[1].coolnessStack.push(c); g.e._trackCard(c, 1, 'coolnessStack'); } } });
      if (ab === 'Charme') g.on(/Ragnarock/, (ep) => g.prompts.some(p => p.kind === 'target') ? { confirmed: true } : { cancelled: true }, { p: 1, kind: 'confirm', always: true });
      g.on(/Firework Cannon/, ['hero-0-0'], { kind: 'target' });
      const a = await (ab === 'Adventurousness' ? g.ability(0, 0, 0) : g.freeAbility(0, 0, 0));
      r.push([ab, a, zahl(g, /Ragnarock/), zahl(g, /Firework Cannon/), g.ps[0].gold, g.ps[0].hand.length, g.gs.currentPhase, !!g.ps[0].heroes[0].statuses.stunned, Object.keys(g.gs.hoptUsed || {}).filter(k => /ability/.test(k)), g.warn]);
    }
    return r;
  },
  // Im Zielfenster (Martyry leitet Broghans Schlag um, die Kanone betäubt ihn) fizzelt der Effekt ebenso, auch wenn der Hero dort besiegt wird; ein eigener anderer Hero darf fallen
  zielfensterFizzelt: async () => {
    const r = [];
    for (const wen of ['hero-0-0', 'hero-0-1', null]) {
      const g = await game({ heroes: [{ name: 'Broghan, the Frozen Guardian of the North' }, {}] }, { hand: ['Martyry'], heroes: [{ maxHp: 600, hp: 600 }, { maxHp: 600, hp: 600, abil: [SU], sup: ['Firework Cannon'] }] }, { phase: 2 });
      g.on(/Broghan/, ['hero-1-0'], { kind: 'target', p: 0 }); g.on(/Firework Cannon/, wen ? [wen] : null, { kind: 'target' });
      r.push([await g.heroFx(0, 0), zahl(g, /Firework Cannon/), g.hp(1, 0), g.hp(1, 1), !!g.ps[0].heroes[0].statuses.stunned, Object.keys(g.gs.hoptUsed || {}).filter(k => /hero-effect/.test(k)).length, g.warn]);
    }
    const g = await game({ heroes: [{ name: 'Broghan, the Frozen Guardian of the North', hp: 60 }, {}] }, { heroes: [{ maxHp: 600, hp: 600, abil: [DM], sur: 'Booby Trap' }] }, { phase: 2 });
    g.on(/Broghan/, ['hero-1-0'], { kind: 'target', p: 0 }); r.push([await g.heroFx(0, 0), g.hp(1, 0), g.hp(0, 0), g.warn]);
    return r;
  },
  // Energy Aura: jedes „affect" löst sie aus — Rioting Village und Stinky Stables beim Hinlegen (und beim späteren Vergiften), Graveyard und Fifth Circle bei der Schadenserhöhung, ein nur gewählter Hero (Dangerous Knowledge, Alluring Light, Inheritance Ceremony), das Ausrüsten durch Arms Trade; die Karten zieht ihr Spieler
  auraJedesAffect: async () => {
    const r = [], A = 'Energy Aura', GIFT = { poisoned: { stacks: 1, appliedTurn: 3, appliedBy: 1 } };
    const auren = (g) => [0, 1].map(p => g.sup(p).flat().filter(x => x === A).length);
    for (const v of ['Rioting Village', 'Stinky Stables']) {
      const g = await game({ hand: [v, 'Heal'], heroes: [{ hp: 100, maxHp: 400, abil: [DM, DE, SU], sup: [A], st: GIFT }, { hp: 100, maxHp: 400, st: GIFT }] }, {}, { phase: 3 });
      await g.play(0, v, { hero: 0 }); const h = g.ps[0].hand.length; g.gs.currentPhase = 3; g.ps[0].heroesActedThisTurn = []; g.ps[0]._actionsPlayedThisPhase = 0;
      r.push([v, auren(g), h, g.ps[0].heroes.map(x => x.atk)]);
      if (v[0] === 'S') { for (const z of ['hero-0-0', 'hero-0-1']) { const t = { type: 'hero', owner: 0, heroIdx: +z.slice(-1), id: z }; r.push([z, g.e.heilZielLegal(t), (await g.run(g.e.actionHealHero({ name: 'Heal', owner: 0 }, g.ps[0].heroes[t.heroIdx], 50))), g.hp(0, t.heroIdx)]); } }
      r.push(g.warn);
    }
    let g = await game({ area: 'Stinky Stables', heroes: [{ sup: [A] }, {}] }, {}, { phase: 2 });
    await g.run(g.e.addHeroStatus(0, 0, 'poisoned', { addStacks: 1, appliedBy: 1, source: 'Poison Vial' })); await g.settle(); r.push(['spaeter', auren(g), g.ps[0].heroes[0].statuses.poisoned?.stacks]);
    for (const area of ['Graveyard of Limited Power', null]) {
      g = await game({ area, discard: [BIRD, BIRD, BIRD], heroes: [{ hp: 400, maxHp: 400, sup: [A] }, {}, {}] }, { hand: [], heroes: [{ sup: ['Skeleton Archer'] }] }, { phase: 2, active: 1 });
      if (!area) g.gs._naechsterEinzelschadenX2 = { turn: g.gs.turn, owner: 1, source: 'The Fifth Circle of Hell' };
      g.on(/Skeleton Archer \|/, ['hero-0-0'], { kind: 'target', p: 1, always: true });
      await g.creature(1, 0, 0); r.push([area, g.hp(0, 0), auren(g), g.ps[0].hand.length, !!g.gs._naechsterEinzelschadenX2, g.warn]);
    }
    for (const k of ['Dangerous Knowledge', 'Alluring Light']) for (const mit of [1, 0]) {
      g = await game({ hand: [k], heroes: [{ abil: [DE, KF] }] }, { heroes: [{ name: 'Cute Nerd Magenta', sup: [mit ? A : ''] }] }, { phase: 3 });
      g.on(/Dangerous Knowledge|Alluring Light/, (pt) => pt.validTargets[0].owner === 1 ? ['hero-1-0'] : ['hero-0-1'], { kind: 'target', always: true });
      r.push([k, mit, await g.play(0, k, { hero: 0 }), auren(g), g.ps[1].hand.length, g.ps[0].heroes[0].gainedEffectNames || [], g.hp(0, 1), g.ps[0].discardPile, g.warn]);
    }
    for (const k of ['Inheritance Ceremony', 'Arms Trade']) {
      g = await game({ gold: 5, hand: [k], heroes: [{ hp: 300, maxHp: 300, abil: [SU, MA], sup: k[0] === 'I' ? ['Warhorse'] : [A] }, { hp: 100, maxHp: 400, sup: k[0] === 'I' ? [A] : ['Warhorse'] }, null] }, {}, { phase: 3 });
      g.on(/Inheritance/, { optionId: '60' }, { kind: 'optionPicker' }); r.push([k, await g.play(0, k, { hero: 0 }), g.sup(0).slice(0, 2), [g.hp(0, 0), g.hp(0, 1)], g.ps[0].gold, g.ps[0].hand.length, g.warn]);
    }
    return r;
  },
  // Mirjam ist bei jeder Wiederbelebung wählbar und kehrt mit 1 HP zurück (Entscheidung 251), ob die Karte voll heilt, halb heilt oder feste HP nennt; ein anderer Hero bekommt sie wie gedruckt
  mirjamWiederbelebt: async () => {
    const r = [], M = 'Mirjam, the Fallen Cute Angel', X = 'Gon, the Frostbringer';
    const tot = (n) => ({ name: n, hp: 0 }), hp = (g) => { const h = g.ps[0].heroes[0]; return [h.hp, h.maxHp]; };
    const bild = (g, k, n) => r.push([k, n === M ? 'Mirjam' : 'Gon', ...hp(g), [...new Set(g.prompts.flatMap(p => p.pt?.validTargets?.filter(t => t.id === 'hero-0-0').map(t => t.hinweis)).filter(Boolean))], g.warn]);
    for (const n of [M, X]) {
      for (const k of ['Golden Ankh', 'Resuscitation Potion', 'Divine Gift of Death', 'Hymn of Rebirth', 'Reincarnation', 'Soul Transmigration Ritual', 'Divine Gift of Equality']) {
        const g = await game({ gold: 50, hand: [k], heroes: [tot(n), { abil: [SU, k[0] === 'H' ? ['Singing', 'Singing', 'Singing'] : DE, MA], sup: k[0] === 'S' ? ['Aggressive Town Guard', 'Aggressive Town Guard', 'Aggressive Town Guard'] : [] }, { hp: 200, maxHp: 400 }] }, {}, { phase: /Ankh|Potion/.test(k) ? 2 : 3 });
        g.on(/./, (pt) => { const o = pt.validTargets.filter(t => !t.ineligible), a = o.find(t => t.id === 'hero-0-0') || o.find(t => t.id === 'hero-0-2'); return a ? [a.id] : o.slice(0, 3).map(t => t.id); }, { kind: 'target', always: true });
        await g.play(0, k, { hero: 1 }); bild(g, k, n);
      }
      { const g = await game({ hand: ['Elixir of Immortality', 'Burning Finger'], heroes: [{ name: n, hp: 40, maxHp: 400 }, { abil: [DM] }] }, {}, { phase: 2 });
        await g.play(0, 'Elixir of Immortality'); await g.phase(3); g.on(/Burning Finger/, ['hero-0-0'], { kind: 'target' }); await g.play(0, 'Burning Finger', { hero: 1 }); bild(g, 'Elixir of Immortality', n); }
      // im Tod: Gegner (Spieler 1) am Zug besiegt ihn
      for (const k of ['Cheat Chair', 'Fans in High Positions', 'Cybug SCARAB', 'Trial of Coolness']) {
        const letzter = k === 'Cheat Chair';
        const g = await game({ gold: 50, hand: letzter || k[0] === 'F' ? [k] : [], deck: ['Golden Ankh'], heroes: [{ name: n, hp: 40, maxHp: 400, abil: [['Charme', 'Charme', 'Charme'], KF] }, letzter ? { hp: 0 } : { abil: [SM], sur: k === 'Cybug SCARAB' ? k : undefined }, letzter ? { hp: 0 } : {}] }, { hand: ['Burning Finger'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3, turn: letzter ? 2 : 6 });
        if (k[0] === 'T') g.e.addExtraLife(g.ps[0].heroes[0], { by: k });
        g.on(/Burning Finger/, ['hero-0-0'], { kind: 'target', p: 1 });
        await g.play(1, 'Burning Finger', { hero: 0 }); bild(g, k, n);
      }
    }
    return r;
  },
  // Liegt eine wirksame Paraseed am Hero, heilt keine Status-Heilung sein Gift (Juice, Tea, Cure …), auch wenn ihr eigenes Gift an Stoneskin abprallt; geht sie, ist das übrige Gift wieder heilbar
  paraseedGiftUnheilbar: async () => {
    const r = [], ST = { poisoned: { stacks: 2, appliedTurn: 3, appliedBy: 1 }, burned: { appliedTurn: 3, appliedBy: 1, permanent: true } };
    for (const k of ['Beer', 'Tea', 'Coffee', 'Elixir of Recovery', 'Divine Zeal', 'Exorcism', 'Light Ball']) for (const sup of [['Paraseed'], ['Stoneskin', 'Paraseed'], []]) {
      if (k === 'Exorcism' && sup[1]) continue;
      const g = await game({ gold: 50, hand: [k], heroes: [{ hp: 380, maxHp: 400, st: ST, sup }, { abil: [SU, DE] }] }, {}, { phase: /Zeal|Exor|Ball/.test(k) ? 3 : 2 });
      g.on(/./, (pt) => { const o = pt.validTargets.filter(t => !t.ineligible), a = o.find(t => t.id === 'hero-0-0'); return a ? [a.id] : o.slice(0, 1).map(t => t.id); }, { kind: 'target', always: true });
      g.on(/./, (ep) => ({ selectedStatuses: (ep.statuses || []).map(s => s.key || s) }), { kind: 'statusSelect', always: true });
      const v = g.ps[0].heroes[0].statuses.poisoned?.stacks; await g.play(0, k, { hero: 1, slot: 1 }); const s = g.ps[0].heroes[0].statuses;
      r.push([k, sup.join('+'), v, s.poisoned?.stacks || 0, !!s.burned, g.warn]);
    }
    const g = await game({ gold: 50, hand: ['Beer'], heroes: [{ hp: 380, maxHp: 400, st: ST, sup: ['Stoneskin', 'Paraseed'] }] }, {}, { phase: 2 });
    await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 1))); await g.settle(); g.on(/./, ['hero-0-0'], { kind: 'target', always: true }); g.on(/./, (ep) => ({ selectedStatuses: (ep.statuses || []).map(s => s.key || s) }), { kind: 'statusSelect' });
    await g.play(0, 'Beer'); r.push(['weg', g.ps[0].heroes[0].statuses, g.warn]);
    return r;
  },
  // You! Help!: der gewählte eigene Hero ist nicht getroffen, gilt aber als „affected" — Resistance an ihm fängt die Karte ab, der Nutzer bekommt keine ATK; ohne sie bekommt er sie
  hilfeAffected: async () => {
    const r = [];
    for (const [lv, x] of [[1, {}], [0, {}], [0, { sup: ['Energy Aura'] }]]) {
      const g = await game({ hand: ['You! Help!'], heroes: [{ atk: 40, abil: [KF] }, { atk: 60, abil: lv ? [['Resistance']] : [], ...x }, null] }, {}, { phase: 3 });
      await g.play(0, 'You! Help!', { hero: 0 }); r.push([lv, g.ps[0].heroes.map(h => h.atk), g.hp(0, 1), g.sup(0)[1][0], g.ps[0].discardPile, g.gs._resistanceBlocks || null, g.warn]);
    }
    return r;
  },
  // Ein Stun auf ein schon betäubtes Ziel: der längere gilt, für jede Karte (Jumpscare, Sacred Cattle, Medusa's Curse auf Baihu); ein gleich langer oder kürzerer ändert nichts, betäubte Ziele sind wählbar
  laengererStun: async () => {
    const r = [], S = (d) => ({ stunned: { duration: d, appliedTurn: 4, appliedBy: 1 } }), dauer = (g, p, h) => g.ps[p].heroes[h].statuses.stunned?.duration ?? (g.ps[p].heroes[h].statuses.stunned ? 1 : 0);
    // Jumpscare trifft einen Hero (Dauer 1, 3) bzw. eine Creature
    for (const d of [1, 3]) {
      const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF] }, { st: S(d) }] }, { heroes: [{ abil: [DE], sur: 'Jumpscare' }] }, { phase: 3 });
      g.on(/Quick Attack/, ['hero-1-0'], { kind: 'target' }); g.on(/Jumpscare/, ['hero-0-1'], { kind: 'target', p: 1 });
      await g.play(0, 'Quick Attack', { hero: 0 }); const a = dauer(g, 0, 1); await g.end(); const b = dauer(g, 0, 1); await g.end(); await g.end(); r.push(['Jumpscare', d, a, b, dauer(g, 0, 1), g.warn]);
    }
    { const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF], sup: ['Skeleton Archer'] }] }, { heroes: [{ abil: [DE], sur: 'Jumpscare' }] }, { phase: 3 }), c = () => g.inst(0, 0, 0)?.counters;
      await g.e.applyCreatureStatus(g.inst(0, 0, 0), 'stunned', { duration: 1, sourceOwner: 1, source: 'x' });
      g.on(/Quick Attack/, ['hero-1-0'], { kind: 'target' }); g.on(/Jumpscare/, ['equip-0-0-0'], { kind: 'target', p: 1 });
      await g.play(0, 'Quick Attack', { hero: 0 }); const a = [c().stunned, c().stunnedDuration]; await g.end(); r.push(['Creature', a, c().stunned || 0, g.warn]); }
    // Sacred Cattle: der einzige eigene Hero ist schon Stunned und trotzdem wählbar
    { const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF], st: undefined }, { st: S(1) }] }, { heroes: [{ sup: ['Sacred Cattle'] }] }, { phase: 3 });
      g.on(/Quick Attack/, ['equip-1-0-0'], { kind: 'target' }); g.on(/Sacred Cattle/, ['hero-0-1'], { kind: 'target' });
      await g.play(0, 'Quick Attack', { hero: 0 }); r.push(['Cattle', g.find(/Sacred Cattle was defeated — choose/)[0]?.ids, dauer(g, 0, 1), g.warn]); }
    // Medusa (1 Runde) verkürzt Baihus 3 Runden nicht
    { const g = await game({ hand: ["Medusa's Curse"], heroes: [{ abil: [DE, MA, DM] }] }, { heroes: [{ st: { stunned: { duration: 3, appliedTurn: 5, appliedBy: 0 } } }, {}] }, { phase: 3 });
      await g.play(0, "Medusa's Curse", { hero: 0 }); const a = [dauer(g, 1, 0), dauer(g, 1, 1)]; await g.end(); await g.end(); r.push(['Medusa', a, dauer(g, 1, 0), dauer(g, 1, 1), g.warn]); }
    return r;
  },
  // Petrification Break beendet auch eine laufende Negierung durch Locke (und Bound, Blinded …) sofort; Poison und Burn bleiben liegen und schaden nicht
  breakBeendetNegierung: async () => {
    const r = [];
    for (const mit of [1, 0]) {
      const g = await game({ hand: mit ? ['Petrification Break'] : [], heroes: [{ abil: [SU], st: { stunned: { duration: 2, appliedTurn: 4, appliedBy: 1 }, negated: { effectOnly: true, appliedTurn: 4, appliedBy: 1, source: 'Locke, the Unseen Saboteur', expiresAtTurn: 6, expiresForPlayer: 1, fristBeginn: true }, bound: { appliedTurn: 4, appliedBy: 1 }, poisoned: { stacks: 1, appliedTurn: 4, appliedBy: 1 } } }] }, {}, { phase: 3 });
      if (mit) await g.play(0, 'Petrification Break', { hero: 0 });
      r.push([Object.keys(g.ps[0].heroes[0].statuses).sort(), g.e._isHeroEffectSilenced(0, 0), g.sup(0)[0], g.warn]);
    }
    return r;
  },
  // The Stormblade löst auch aus, wenn der Gegner den ausgerüsteten Hero übernimmt (Golden Apple, Charme, Love Shot): er mischt seine Hand ins Deck und zieht gleich viele Karten
  klingeBeiUebernahme: async () => {
    const r = [];
    for (const [k, klinge] of [['Golden Apple', 1], ['Golden Apple', 0], ['Charme', 1], ['Love Shot', 1]]) {
      const g = await game({ gold: 20, hand: [...(k === 'Charme' ? [] : [k]), BIRD, BIRD, BIRD], heroes: [{ abil: k === 'Golden Apple' ? [] : [['Charme', 'Charme', 'Charme']] }] }, { heroes: [{ sup: klinge ? ['The Stormblade'] : [] }] }, { phase: k === 'Love Shot' ? 3 : 2 });
      g.on(/./, ['hero-1-0'], { kind: 'target', always: true });
      const n = g.ps[0].hand.length; const ok = k === 'Charme' ? await g.freeAbility(0, 0, 0) : await g.play(0, k);
      r.push([k, klinge, ok, g.ps[1].heroes[0].charmedBy, g.log(/stormblade_cycle/).map(l => [l.returned, l.anlass]), n, g.ps[0].hand.length, g.warn]);
    }
    return r;
  },
  // Cloak of Edge (zählt als Ability) öffnet beim Aktivieren EIN Kettenfenster, nicht zwei; auch hier fizzelt der Effekt, wenn der Träger ausfällt
  umhangFizzelt: async () => {
    const r = [];
    for (const [ja, mit] of [[0, 0], [1, 1], [1, 0]]) {
      const g = await game({ gold: 5, hand: ['Shamanic Curse', BIRD], heroes: [{ atk: 40, sup: ['Cloak of Edge'] }, { abil: [DE] }] },
        { area: WOW, hand: ['Ragnarock'], heroes: [{ sup: mit ? ['Firework Cannon'] : [] }, null, null] }, { phase: 2, mut: (g) => { for (const c of [BIRD, BIRD, BIRD]) { g.ps[1].coolnessStack.push(c); g.e._trackCard(c, 1, 'coolnessStack'); } } });
      g.on(/Ragnarock/, ja ? { confirmed: true } : { cancelled: true }, { p: 1, kind: 'confirm', always: true }); g.on(/Firework Cannon/, ['hero-0-0'], { kind: 'target' });
      const a = await g.equip(0, 0, 0); r.push([a, g.find(/Activate Ragnarock/).filter(p => p.pi === 1).length, zahl(g, /Firework Cannon/), g.ps[0].heroes[0].atk, g.ps[0].gold, g.ps[0].hand.length, Object.keys(g.gs.hoptUsed || {}).filter(k => /Cloak|equip/.test(k)).length, g.warn]);
    }
    return r;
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
