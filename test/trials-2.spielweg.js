'use strict';
// Hilfsprozess zu `trials-2.test.js` (kein eigener Test): die Entscheidungen des Spielgestalters zu „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Santa Klaus, Saint Nicolas, Arthor und das Legendary Sword lösen auch aus, wenn die Attack bzw. der Spell negiert wird
  negiertLoest: async () => {
    const r = [], P = { hand: ["The Master's Plan", BIRD, BIRD], heroes: [{ abil: [MA, DE, SU] }] };
    const lauf = async (held, karte, rest, x = {}) => { const g = await game({ hand: [karte, ...rest], heroes: [{ name: held, abil: [DM, KF, SM], sup: x.sup }] }, P, { phase: 3 }); g.on(/different Action/, { cancelled: true }, { kind: 'heroAction', always: true }); g.on(/free Creature/, x.antwort || { cancelled: true }, { kind: 'heroAction', always: true });
      await g.play(0, karte, { hero: 0 }); r.push([zahl(g, /Master's Plan/) > 0, g.ps[0].hand.length, g.ps[1].hand.length, g.gs.currentPhase, g.hp(1, 0)]); return g; };
    await lauf('Santa Klaus', 'Fireball', [BIRD, BIRD, BIRD]); await lauf('Santa Klaus', 'Quick Attack', [BIRD, BIRD, BIRD]); await lauf(NIC, 'Fireball', ['Poison Vial']); await lauf('Arthor, the King of Blackport', 'Fireball', []);
    const g = await lauf('Zamorin, the Spice Rajah', 'Quick Attack', ['Archer'], { sup: ['Legendary Sword of a Barbarian King'], antwort: { cardName: 'Archer', heroIdx: 0, zoneSlot: 1, handIndex: 1 } }); r.push(g.sup(0)[0]);
    return r;
  },
  // Ghostly Warning und Atta: wurde der Hero inzwischen übernommen, wirkt ihn sein neuer Kontrolleur; der Spell bleibt die Karte seines Besitzers
  verzoegert: async () => {
    const r = [];
    for (const nimm of [false, true]) { const g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM, MA, SU] }] }, { hand: ['Ghostly Warning'], heroes: [{ abil: [MA, DE, SU] }] }, { phase: 3 });
      await g.play(0, 'Fireball', { hero: 0 }); if (nimm) await klau(g, 1, 0, 0); await g.end(); await g.end();
      r.push([g.find(/Fireball \|/).slice(-1)[0]?.pi, g.ps[0].discardPile.includes('Fireball'), g.ps[1].discardPile.includes('Fireball'), g.ps.map(p => p.heroes.some(h => h.hp < h.maxHp))]); }
    return r;
  },
  // Ghostly Warning: der verzögerte Spell verbraucht sein „1 per game" durch die Negierung nicht — er wirkt bei der Rückkehr und ist erst dann verbraucht
  geisterLimit: async () => {
    const r = [];
    for (const karte of ['Hymn of Rebirth']) { const g = await game({ hand: [karte, karte], heroes: [{ abil: [MA, DM, ['Singing', 'Singing']] }, { hp: 0, maxHp: 400 }] }, { hand: ['Ghostly Warning'], heroes: [{ abil: [MA, DE, SU] }] }, { phase: 3 });
      await g.play(0, karte, { hero: 0 }); const a = g.ps[0].deletedPile.includes(karte); await g.end(); await g.end(); r.push([a, g.log(/delayed_spell/).map(l => l.type), !!g.ps[0]._oncePerGameUsed?.size || !!g.gs._guardDutyUsed]); }
    return r;
  },
  // Off Duty: wird auch die Ersatz-Beschwörung negiert, gibt es noch eine Ersatzaktion
  dienstfreiZweimal: async () => {
    const r = [], n = (x, k) => Array(k).fill(x);
    for (const k of [1, 2, 3]) { const g = await game({ hand: [BIRD, 'Archer', 'Cute Dog', 'Loyal Rottweiler'], heroes: [{ abil: [SM] }] }, { hand: n('Off Duty', k), heroes: [{ abil: [DE] }] }, { phase: 3 });
      g.on(/perform a different/, (ep, g) => { const c = g.ps[0].hand[0]; return { cardName: c, handIndex: 0, heroIdx: 0, zoneSlot: 0 }; }, { always: true });
      await g.play(0, BIRD); r.push([zahl(g, /perform a different/), g.ps[1].hand.length, g.sup(0)[0], g.gs.currentPhase, g.ps[0]._creaturesSummonedThisTurn]); }
    return r;
  },
  // Eine negierte Beschwörung zählt als Beschwörung: Aggressive Town Guard ist danach keine Zusatzaktion mehr
  negiertZaehlt: async () => {
    const r = [];
    for (const k of [0, 1]) { const g = await game({ hand: ['Aggressive Town Guard', 'Aggressive Town Guard', 'Aggressive Town Guard'], heroes: [{ abil: [SM] }] }, { hand: k ? ['Off Duty'] : [], heroes: [{ abil: [DE] }] }, { phase: 2 });
      r.push([await g.play(0, 'Aggressive Town Guard'), await g.play(0, 'Aggressive Town Guard'), g.ps[0]._creaturesSummonedThisTurn, g.gs._beschworenDiesenZug?.n, g.ps[0]._beschworenNamen]); }
    return r;
  },
  // Abandoned Baby Batling: der Schaden steigt auch dann um 40, wenn die Beschwörung negiert wird
  batling: async () => {
    const r = [];
    for (const k of [0, 1]) { const g = await game({ hand: k ? ['Quick Attack', 'Off Duty'] : ['Quick Attack'], heroes: [{ atk: 60, abil: [KF, DE] }] }, { hand: ['Abandoned Baby Batling'], heroes: [{ abil: [SM] }] }, { phase: 3 });
      g.on(/Quick Attack \|/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([400 - g.hp(1, 0), g.sup(1)[0], g.ps[1].hand.length, g.ps[1].mainDeck.includes('Abandoned Baby Batling')]); }
    return r;
  },
  // Dangerous Knowledge: nur ein unbesiegter gegnerischer Hero ist wählbar
  wissen: async () => {
    const g = await game({ hand: ['Dangerous Knowledge'], heroes: [{ abil: [DE, SU, MA] }] }, { heroes: [{ name: 'Santa Klaus' }, { name: 'Arthor, the King of Blackport', hp: 0, maxHp: 400 }, { name: 'Fiona, the Princess of Blackport' }] }, { phase: 2 });
    let z; g.on(/Dangerous Knowledge \|/, (ep) => { z = ep.validTargets.map(t => t.cardName); return [ep.validTargets[0].id]; }, { kind: 'target' });
    const a = await g.play(0, 'Dangerous Knowledge', { hero: 0 });
    const h = await game({ hand: ['Dangerous Knowledge'], heroes: [{ abil: [DE, SU, MA] }] }, { heroes: [{ name: 'Santa Klaus', hp: 0, maxHp: 400 }, { name: null }, { name: null }] }, { phase: 2 });
    return [a, z, await h.play(0, 'Dangerous Knowledge', { hero: 0 })];
  },
  // Fans in High Positions: rettet auch einen übernommenen Hero, aber keinen, der beim Tod Frozen, Stunned oder negiert war
  fans: async () => {
    const r = [], CH = ['Charme', 'Charme', 'Charme'];
    for (const [st, nimm] of [[null, 0], [null, 1], [{ frozen: { duration: 1 } }, 0], [{ stunned: { duration: 1 } }, 0], [{ negated: { duration: 1 } }, 0]]) {
      const F = { hand: ['Fans in High Positions'], heroes: [{ hp: 10, maxHp: 400, abil: [CH, KF], st }] }, g = await game(nimm ? { hand: [], heroes: [{ hp: 10, maxHp: 400, abil: [CH, KF] }] } : { hand: ['Fireball'], heroes: [{ abil: [DM, MA, SU] }] }, nimm ? { hand: ['Fans in High Positions'] } : F, { phase: 3, def: 'yes' });
      if (nimm) { await klau(g, 1, 0, 0); await g.run(g.e.actionDealDamage({ name: 'X', owner: 0, controller: 0 }, g.ps[0].heroes[0], 200, 'other')); r.push([g.hp(0, 0), g.ps[1].hand.length, zahl(g, /Fans in High/)]); }
      else { g.on(/Fireball \|/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 }); r.push([g.hp(1, 0), g.ps[1].hand.length, zahl(g, /Fans in High/)]); }
    }
    return r;
  },
  // Cottage at the Forest's Edge: der wiederbelebte Hero fällt am Ende des Zuges seines AKTUELLEN Kontrolleurs
  huette: async () => {
    const r = [];
    for (const nimm of [0, 1]) { const g = await game({ area: "Cottage at the Forest's Edge", heroes: [{ name: "Layn, Master of Deri's Relic", hp: 0, maxHp: 400 }, {}] }, {}, { phase: 2 });
      const a = await g.area(0, 0, "Cottage at the Forest's Edge"); const b = g.hp(0, 0); if (nimm) await klau(g, 1, 0, 0); await g.end(); const c = g.hp(0, 0); await g.end(); r.push([a, b, c, g.hp(0, 0)]); }
    return r;
  },
  // Howling in the Night: ein bis zum nächsten eigenen Zug wiederbelebter gegnerischer Hero darf keine Spells nutzen (ein eigener schon)
  geheul: async () => {
    const r = [];
    for (const vorher of [0, 1]) { const g = await game({ hand: vorher ? ['Howling in the Night'] : [], heroes: [{ abil: [DE] }, { hp: 0, maxHp: 400 }] }, { hand: ['Fireball'], heroes: [{ hp: 0, maxHp: 400, abil: [DM, MA, SU] }, {}] }, { phase: 3 });
      if (vorher) await g.play(0, 'Howling in the Night', { hero: 0 }); await g.run(g.e.actionReviveHero(1, 0, 100, { source: 'x' })); await g.run(g.e.actionReviveHero(0, 1, 100, { source: 'x' }));
      const a = [!!g.ps[1].heroes[0].statuses.frightened, !!g.ps[0].heroes[1].statuses.frightened]; await g.end(); await g.phase(3); const b = await g.play(1, 'Fireball', { hero: 0 }); await g.end(); r.push([...a, b, !!g.ps[1].heroes[0].statuses.frightened]); }
    return r;
  },
  // Memory Blast: unter Boris sind eigene, vom Gegner übernommene Ziele nicht wählbar
  gedaechtnis: async () => {
    const r = [];
    for (const boris of [0, 1]) for (const nur of [0, 1]) { const g = await game({ hand: ['Memory Blast'], heroes: [{ abil: [DM, SU, MA] }, {}] }, { discard: ['Fireball', 'Fireball'], heroes: [{ name: boris ? 'Boris, the Guardian of Blackport' : 'Santa Klaus' }, { name: null }, { name: null }] }, { phase: 3 });
      await klau(g, 1, 0, 1); let z = 0; g.on(/Memory Blast \|/, (ep) => { z = ep.validTargets.map(t => t.id); return [nur ? 'hero-0-1' : 'hero-1-0']; }, { kind: 'target' });
      r.push([await g.play(0, 'Memory Blast', { hero: 0 }), z, g.hp(1, 0), g.e.heroSideOf(0, g.ps[0].heroes[1])]); }
    return r;
  },
  // Secret Spell Book: holt auch eigene Abilities und Surprises vom Gegner in passende Zonen zurück (Wahl), sonst in die Ablage
  buch: async () => {
    const r = [], voll = [x3('Fighting'), x3('Luck'), x3('Charme')];
    for (const fall of ['wahl', 'voll']) { const h = fall === 'voll' ? { abil: voll, sur: 'Bluff' } : {}, g = await game({ hand: ['Secret Spell Book', 'Fighting', 'Booby Trap'], heroes: [h, h, h] }, {}, { active: 0, phase: 2 });
      for (const k of ['Fighting', 'Booby Trap']) await g.run(g.e.actionTransferCardToOppHand(0, g.ps[0].hand.indexOf(k), { source: 'x', windowChecked: true })); await g.end();
      await g.play(1, 'Fighting', { hero: 0, slot: 0 }); await g.play(1, 'Booby Trap', { hero: 0, slot: -1, surprise: true }); const vor = [g.ps[1].heroes[0].atk, g.ps[1].surpriseZones[0].length]; await g.end();
      g.on(/attach your Fighting/, ['hero-0-1'], { kind: 'target' }); g.on(/Surprise Zone for your/, { heroIdx: 2, owner: 0, slotIdx: 0 }); const a = [g.ps[0].heroes[1].atk, g.ps[0].hand.length], ok = await g.play(0, 'Secret Spell Book');
      const s = g.e.cardInstances.find(c => c.name === 'Booby Trap'), f = g.e.cardInstances.find(c => c.name === 'Fighting' && c.zone === 'ability' && c.heroIdx === 1 && c.owner === 0);
      r.push([ok, ...vor, g.ps[1].heroes[0].atk, g.ps[1].surpriseZones[0].length, g.ps[0].heroes[1].atk - a[0], g.ps[0].hand.length, a[1], s && [s.zone, s.owner, s.heroIdx, s.faceDown], !!f, g.ps[0].discardPile, zahl(g, /your (Fighting|Booby)/)]); }
    return r;
  },
  // Hive's Crown, Loyal Rottweiler und Hockey Genie beschwören „durch ein Opfer": Rubin reagiert, Drowned Remains kann sie löschen
  opferEffekt: async () => {
    const r = [], RU = { name: 'Rubin, the Dragoneer Champion', abil: [DM, SM] };
    for (const [karte, opfer, x] of [["Hive's Crown", 'Sparkfly Worker', { hand: ["Hive's Crown", 'Sparkfly Queen'] }], [null, 'Loyal Rottweiler', { deck: ['Loyal Terrier'] }], [null, 'Hockey Genie', { discard: ['Bird'] }]])
      for (const wer of ['rubin', 'remains']) { const g = await game({ ...x, hand: [...(x.hand || []), 'Fireball'], heroes: [{ sup: [opfer] }, ...(wer === 'rubin' ? [RU] : [])] }, { hand: wer === 'remains' ? ['Drowned Remains'] : [], gold: 20 }, { phase: 2 });
        g.on(/perform an additional/, { cancelled: true }); const ok = karte ? await g.play(0, karte) : await g.creature(0, 0, 0);
        r.push([opfer, wer, ok, zahl(g, /Rubin/) > 0, zahl(g, /Drowned Remains/) > 0, zahl(g, /additional Action/) > 0, g.sup(0)[0][0], g.ps[0].deletedPile]); }
    return r;
  },
  // Hive's Crown: eine per Deepsea Succubus geliehene Sparkfly („cannot be defeated") ist kein Opfer
  krone: async () => {
    const r = [];
    for (const geliehen of [false, true]) { const g = await game({ hand: ["Hive's Crown", 'Sparkfly Queen'], heroes: [{ sup: ['Sparkfly Architect'] }] }, {}, { phase: 2, mut: (g) => { if (geliehen) g.e.cardInstances.find(c => c.name === 'Sparkfly Architect').counters._stealImmortal = true; } });
      r.push([await g.play(0, "Hive's Crown"), g.sup(0)[0][0]]); }
    return r;
  },
  // Bunny Bombs: Bombe A (Spieler 0) löst Bombe B (Spieler 1) aus — es verliert der Kontrolleur der Bombe, die zum Unentschieden führt
  bomben: async () => {
    const r = [];
    for (const [a, b] of [[20, 1], [1, 20]]) { const g = await game({ heroes: [{ sup: ['Bunny Bombs'] }] }, { heroes: [{ sup: ['Bunny Bombs'] }] }, {}), sieger = []; g.e.onGameOver = (room, w) => sieger.push(w);
      const A = g.e.cardInstances.find(c => c.name === 'Bunny Bombs' && c.owner === 0), B = g.e.cardInstances.find(c => c.name === 'Bunny Bombs' && c.owner === 1); A.counters.bunnyBombCounter = a; B.counters.bunnyBombCounter = b;
      await g.run(g.e.actionDestroyCard({ name: 'X', owner: 1, controller: 1 }, A, { fireCreatureDeath: true })); r.push([sieger, g.e.gs._drawLoserFest ?? null, g.e.gs._drawLoserIdx ?? null]); }
    return r;
  },
  // Bomb Mite: am Zündtag negiert → die Explosion fällt aus (auch einen Zug später)
  mite: async () => {
    const r = [];
    for (const frost of [false, true]) { const g = await game({ hand: ['Bomb Mite'], heroes: [{ abil: [SM] }] }, {}, { phase: 3 }); await g.play(0, 'Bomb Mite', { hero: 0, slot: 0 }); await g.end(); await g.end();
      const m = g.e.cardInstances.find(c => c.name === 'Bomb Mite' && c.zone === 'support'); if (frost) m.counters.negated = 1; const vor = g.hp(1, 0); await g.end(); const eins = vor - g.hp(1, 0); delete m.counters.negated; await g.end(); await g.end(); r.push([eins, vor - g.hp(1, 0), g.sup(0)[0][0]]); }
    return r;
  },
  // Vinepire heilt auch für den Schaden, den Ultimate Destroyer Punch dem Hero zufügt
  vinepire: async () => {
    const g = await game({ hand: ['Ultimate Destroyer Punch'], heroes: [{ hp: 100, sup: ['Vinepire'], abil: [KF] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 3 }); g.on(/Ultimate/, ['equip-1-0-0'], { kind: 'target' });
    const ok = await g.play(0, 'Ultimate Destroyer Punch', { hero: 0 }); return [ok, 400 - g.hp(1, 0), g.hp(0, 0)];
  },
  // Zira Racer: das aktuelle Level der Handkarte zählt (Rabatt auf die Kopie)
  zira: async () => {
    const r = [];
    for (const rabatt of [0, 1, 2]) { const g = await game({ hand: ['Green Dragoneer'], heroes: [{ sup: ['Zira Racer'] }] }, { heroes: [{ hp: 1000, maxHp: 1000 }] }, { phase: 2 }); if (rabatt) g.ps[0]._handLevelOffsets = { 0: -rabatt };
      g.on(/Zira Racer/, ['hero-1-0'], { kind: 'target' }); const lv = g.e.effectiveCardLevel(g.e._getCardDB()['Green Dragoneer'], 0, { handIdx: 0 }), ok = await g.creature(0, 0, 0); r.push([lv, ok, 1000 - g.hp(1, 0)]); }
    return r;
  },
  // Time Tyrant ist unter dem gegnerischen Hatusbal nicht aktivierbar
  tyrant: async () => {
    const r = [];
    for (const h of [false, true]) { const g = await game({ deck: ['Fireball', BIRD, BIRD, BIRD], heroes: [{ sup: ['Time Tyrant'] }] }, { heroes: h ? [{ name: 'Hatusbal, the Leader of Tusca' }] : [] }, { phase: 2 }); r.push([await g.creature(0, 0, 0), g.ps[0].hand.length]); }
    return r;
  },
  // Spirit of the Relic Hammer: die erste Creature, SEIT er liegt — eine vorher beschworene profitiert nicht und verbraucht nichts
  relikt: async () => {
    const r = [], ha = (g, n) => !!g.e.cardInstances.find(c => c.name === n && c.zone === 'support')?.counters?._hasHaste, HAM = 'Earth-Shattering Hammer, Relic of Deri';
    for (const vorher of [false, true]) { const g = await game({ hand: ['Spirit of the Relic Hammer'], heroes: [{ abil: [SM], sup: ['', '', HAM] }] }, {}, { phase: 3 }), s = (n, h, z) => g.run(g.e.summonCreatureWithHooks(n, 0, h, z, { source: 'x' }));
      if (vorher) await s('Bird', 0, 0); const ok = await g.play(0, 'Spirit of the Relic Hammer', { hero: 0, slot: 1 }); await s('Time Tyrant', 1, 0); await s('Zira Racer', 1, 1); r.push([ok, ha(g, 'Bird'), ha(g, 'Time Tyrant'), ha(g, 'Zira Racer')]); }
    return r;
  },
  // 500 Piranhas in a Monster Suit, vom Enhanced Guard Dog negiert: verbraucht (Ablage), nicht zurück auf die Hand
  piranhas: async () => {
    const P = '500 Piranhas in a Monster Suit', g = await game({ hand: [P], heroes: [{ abil: [SM] }] }, { hand: ['Enhanced Guard Dog'], heroes: [{ abil: [SM], sup: ['', 'Bird'] }] }, { phase: 2 }); g.on(/Guard Dog/, 'yes', { always: true });
    await g.play(0, P, { hero: 0 }); return [g.ps[0].hand.includes(P), g.ps[0].discardPile, g.sup(1)[0], !!g.e.gs._spellNegatedByEffect];
  },
  // Beato, the Butterfly Witch: beschworen (Action, Zusatzaktion) zählt als benutzte Spell School, platziert nicht
  beato: async () => {
    const r = [], orb = g => g.ps[0].heroes[0].ascensionOrbs.filter(o => o.collected).map(o => o.school);
    for (const art of ['aktion', 'zusatz', 'platziert', 'effekt']) { const g = await game({ hand: ['Aggressive Town Guard', 'Bird'], heroes: [{ name: 'Beato, the Butterfly Witch' }] }, {}, { phase: 3 }); await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true }));
      if (art === 'aktion') await g.play(0, 'Bird', { hero: 0, slot: 0 }); if (art === 'zusatz') await g.play(0, 'Aggressive Town Guard', { hero: 0, slot: 0 });
      if (art === 'platziert') await g.run(g.e.actionPlaceCreature('Bird', 0, 0, 0, { source: 'hand', sourceName: 'x' })); if (art === 'effekt') await g.run(g.e.summonCreatureWithHooks('Bird', 0, 0, 0, { source: 'x' }));
      r.push([art, g.sup(0)[0][0], orb(g)]); }
    return r;
  },
  // Cooldin unter Berserk: nur Areas, die keine Spells sind
  cooldin: async () => {
    const g = await game({ hand: ['Deepsea Castle', 'Blood Rock'], deck: [BIRD, 'Deepsea Castle'], heroes: [{ name: 'Cooldin, King of Coolness', st: { berserked: { appliedTurn: 1 } } }] }, {}, { phase: 2 }), h = await game({ hand: ['Deepsea Castle'], deck: [BIRD], heroes: [{ name: 'Cooldin, King of Coolness', st: { berserked: { appliedTurn: 1 } } }] }, {}, { phase: 2 });
    await g.heroFx(0, 0); return [g.e.gs.areaZones[0], await h.heroFx(0, 0), h.e.gs.areaZones[0]];
  },
  // Hipdall: fragt auch bei einer Karte, die vom Stack aufs Feld geht — auf die Hand geholt, tritt sie nicht ein, die Deckkarte rückt nach
  hipdall: async () => {
    const r = [];
    for (const ja of ['yes', 'no']) { const g = await game({ deck: ['Fireball', BIRD], heroes: [{ abil: [SM], sup: ['Hipdall, Protector of Coolness'] }] }, {}, { phase: 3, mut: g => { for (const n of [BIRD, 'Swagdri, Forger of Coolness']) { g.ps[0].coolnessStack = [...(g.ps[0].coolnessStack || []), n]; g.e._trackCard(n, 0, 'coolnessStack'); } } });
      g.on(/Hipdall/, ja, { always: true }); const s = require('../cards/effects/_loader').loadCardEffect('Swagdri, Forger of Coolness'), i = g.e.getCoolnessStackTopInst(0), x = await g.run(s.resolveFromCoolnessStack(g.e._createContext(i, {})));
      r.push([x, zahl(g, /Hipdall/), g.ps[0].hand.includes('Swagdri, Forger of Coolness'), g.sup(0)[0], g.ps[0].coolnessStack]); }
    return r;
  },
  // Transdimensional Stab: Abwurf und Negation nach dem wirklichen Schaden (ohne Overkill, nach Senkungen)
  stich: async () => {
    const r = [], T = 'Transdimensional Stab';
    for (const [hp, hand, sup] of [[400, 3, ''], [400, 2, ''], [60, 2, ''], [60, 1, ''], [400, 0, '']]) for (const ziel of ['hero-1-0', 'equip-1-0-0']) { const g = await game({ hand: [T], heroes: [{ atk: 120, abil: [KF] }] }, { hand: Array(hand).fill(BIRD), heroes: [{ hp, maxHp: 400, sup: ['Bird'] }] }, { phase: 3 });
      const v = g.e.cardInstances.find(c => c.name === 'Bird' && c.zone === 'support'); v.counters.currentHp = hp; v.counters.maxHp = 400; g.on(/Transdimensional/, [ziel], { kind: 'target' }); await g.play(0, T, { hero: 0 });
      r.push([hp, hand, ziel[0], ziel[0] === 'h' ? hp - g.hp(1, 0) : hp - (g.sup(1)[0][0] ? v.counters.currentHp : 0), hand - g.ps[1].hand.length]); }
    return r;
  },
  // Invisibility Cloak: die Ersatz-Action darf jeder Hero des Gegners nutzen
  tarnung: async () => {
    const g = await game({ hand: ['Fireball', 'Quick Attack'], heroes: [{ abil: [DM], atk: 40 }, { abil: [KF], atk: 90 }] }, { hand: ['Invisibility Cloak'] }, { phase: 3 }); g.on(/Fireball/, ['hero-1-0'], { kind: 'target' }); g.on(/Quick Attack/, ['hero-1-1'], { kind: 'target' });
    g.on(/Invisibility Cloak/, 'yes', { p: 1 }); g.on(/Invisibility Cloak/, { cardName: 'Quick Attack', heroIdx: 1, handIndex: 0 }, { kind: 'heroAction' });
    const ok = await g.play(0, 'Fireball', { hero: 0 }); return [ok, zahl(g, /Invisibility Cloak/), g.hp(1, 0), g.hp(1, 1), g.ps[0].hand.length];
  },
  // Fire Bomb: nur ausgerüstete Artifacts, keine Artifact-Creatures
  bombe: async () => {
    const g = await game({ hand: ['Fire Bomb'] }, { heroes: [{ sup: ['Pollution Spewer', 'Legendary Sword of a Barbarian King'] }] }, { phase: 2 });
    return require('../cards/effects/_loader').loadCardEffect('Fire Bomb').getValidTargets(g.e.gs, 0, g.e).filter(t => t.type === 'equip').map(t => t.cardName);
  },
  // Intrude: „negate that effect" — der ganze Effekt entfällt (Wheels: auch der Abwurf), die Nutzung ist verbraucht
  eindringen: async () => {
    const r = [];
    for (const k of ['Wheels', 'Skeleton Mage']) { const g = await game({ hand: ['Wheels', BIRD, BIRD], deck: x3(BIRD), heroes: [{ sup: ['Skeleton Mage'] }] }, { heroes: [{ sup: ['Intrude'] }] }, { phase: 2 });
      g.on(/Wheels/, 'draw3', { always: true }); g.on(/Intrude/, 'yes', { p: 1, always: true }); const x = k === 'Wheels' ? await g.play(0, k) : await g.creature(0, 0, 0);
      r.push([x, zahl(g, /Intrude/), g.ps[0].hand, g.ps[0].discardPile, k === 'Wheels' && g.e.gs.hoptUsed['wheels:0'] === g.e.gs.turn, k === 'Wheels' ? 0 : await g.creature(0, 0, 0)]); }
    return r;
  },
  // Chaos Magic macht „only Spell this turn"-Spells nicht unspielbar: es WIRD der gefundene Spell
  chaosEinzig: async () => {
    const r = [], C = 'Chaos Magic';
    for (const [f, hand] of [['Trial of Coolness', []], ['Eraser Beam', []], ['Bird', ['Eraser Beam']], ['Fireball', ['Eraser Beam']], ['Fireball', ['Trial of Coolness']]]) { const g = await game({ hand: [C, ...hand], deck: [f], heroes: [{ abil: [MA, DE, DM] }] }, {}, { phase: 3 });
      g.e.shuffleDeck = () => {}; g.on(/Eraser Beam/, ['hero-1-0'], { kind: 'target' }); g.on(/Fireball/, ['hero-1-1'], { kind: 'target' }); g.on(/Trial/, ['hero-0-1'], { kind: 'target' });
      const ok = await g.play(0, C, { hero: 0 }), h = hand[0]; r.push([f, ok, g.hp(1, 0), g.hp(1, 1), [...(g.ps[0]._oncePerGameUsed || [])], h ? !!require('../cards/effects/_loader').loadCardEffect(h).spellPlayCondition(g.e.gs, 0, g.e) : '']); }
    return r;
  },
  // Wer schon brennt, ist nicht verbrennbar (Fiona: kein weiteres Gold); mehr Gift zählt weiter
  verbrannt: async () => {
    const g = await game({ heroes: [{ name: 'Fiona, the Princess of Blackport', sup: ['Bird'] }], gold: 0 }, {}, { phase: 3 }), r = [], v = g.e.cardInstances.find(c => c.name === 'Bird' && c.zone === 'support');
    for (const [s, o] of [['burned', {}], ['burned', { permanent: true }], ['poisoned', { addStacks: 1 }], ['poisoned', { addStacks: 1 }]]) { await g.run(g.e.addHeroStatus(0, 0, s, { appliedBy: 1, ...o })); r.push(g.ps[0].gold); }
    for (let i = 0; i < 2; i++) r.push(await g.run(g.e.applyCreatureStatus(v, 'burned', { sourceOwner: 1 })));
    return [r, !!g.ps[0].heroes[0].statuses.burned.permanent];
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
