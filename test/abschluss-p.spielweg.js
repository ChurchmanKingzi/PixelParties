'use strict';
// Hilfsprozess zu `abschluss-p.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Null Zone und Anti Magic Zone: der Einsatz-Effekt einer danach beschworenen Creature entfällt (auch im Gegnerzug und bei „place"), eine geheilte bleibt beim Umsetzen geheilt
  zoneEinsatz: async () => {
    const r = [];
    for (const zone of ['Null Zone', 'Anti Magic Zone']) {
      const g = await game({ hand: [zone, 'Frolake'], heroes: [{ abil: [MA, DE] }, { abil: [SM] }] }, { hand: ['Gangster Angel', 'Angler Angel'], heroes: [{ abil: [SM] }] }, { phase: zone === 'Null Zone' ? 2 : 3 });
      await g.play(0, zone, { hero: 0 });
      if (zone === 'Null Zone') { await g.phase(3); const v = g.ps[0].hand.length; await g.play(0, 'Frolake', { hero: 1 }); r.push(g.ps[0].hand.length - v); }
      while (g.gs.activePlayer === 0) await g.phase(5); await g.phase(3); await g.play(1, 'Gangster Angel', { hero: 0 }); const c = g.inst(1, 0, 0).counters;
      r.push([!!(c.nulled || c.magic_silenced), g.ps[1].hand.includes('Angler Angel')]);
    }
    return r;
  },
  // Null Zone und Anti Magic Zone: auch die Cactus Creature, die auf die Karte selbst antwortet, ist negiert
  zoneCactus: async () => {
    const r = [];
    for (const zone of ['Null Zone', 'Anti Magic Zone']) { const g = await game({ hand: [zone], heroes: [{ abil: [MA, DE] }] }, { heroes: [{ sur: 'Cactus Creature', abil: [SM] }] }, { phase: 3 });
      await g.play(0, zone, { hero: 0 }); const k = g.e.cardInstances.find(i => i.name === 'Cactus Creature'); r.push([k.zone, !!(k.counters.nulled || k.counters.magic_silenced)]); }
    return r;
  },
  // Null Zone: Creatures, deren `onPlay` eine Dauerwirkung stempelt („unaffected by all cards and effects"), bleiben wie bisher unberührt
  zoneUnberuehrt: async () => {
    const g = await game({ hand: ['Null Zone'], heroes: [{ abil: [MA] }] }, { heroes: [{ abil: [SM] }] }, { phase: 2 });
    await g.play(0, 'Null Zone', { hero: 0 }); await g.end(); const r = [];
    for (const [n, s] of [['Cardinal Beast Baihu', 0], ['Land Sharks', 0], ['Bird', 2]]) { const x = await g.run(g.e.summonCreatureWithHooks(n, 1, n === 'Bird' ? 0 : n === 'Land Sharks' ? 1 : 0, s, { source: 'x', isPlacement: true, skipBeforeSummon: true })); r.push([n, !!x?.inst?.counters.nulled]); }
    return r;
  },
  // Dark Deal: Invader fragt den Dark-Deal-Spieler nach dem Ziel, Treffer von Fruit Bat zählen als sein Effekt (Cute Phoenix darf zurückkehren)
  dealKontrolle: async () => {
    const DD = { hand: ['Dark Deal'], heroes: [{ abil: [DE] }] }, r = [];
    const g = await game(DD, { hand: ['Fireball'], heroes: [{ sup: ['Invader from the Cosmic Depths'] }] }, { phase: 2, active: 1 }); await g.creature(1, 0, 0);
    r.push([g.find(/Deal .* damage to which target/)[0]?.pi, g.ps[1].discardPile, g.hp(1, 0), g.inst(1, 0, 0).controller, g.inst(1, 0, 0).stolenBy ?? null]);
    const f = await game(DD, { hand: [BIRD, BIRD], heroes: [{ sup: ['Fruit Bat, Nosferapple', 'Cute Phoenix'] }] }, { phase: 2, active: 1 }); f.on(/Fruit Bat/, 'equip-1-0-1', { kind: 'target' }); await f.creature(1, 0, 0); r.push([zahl(f, /Cute Phoenix/) > 0, f.sup(1)[0][1]]);
    return r;
  },
  // Dark Deal: die Kosten zahlt, wer den Effekt aktiviert hat; das Ziel wählt der Dark-Deal-Spieler, der Effekt ist danach verbraucht
  dealKosten: async () => {
    const r = [];
    for (const [n, x, o = {}] of [['Zira Racer', 'Haressassin'], ['Gigantisaur Ankylos', BIRD], ['Gigantisaur Spinor', BIRD], ['Green Dragoneer'], ['Greatmaw Shark'], ['Infected Greatmaw'], ['Metal Harpyformer', 'Fighting'],
      ['Guardian Beast Ji', null, { discard: [BIRD, BIRD, BIRD] }], ['Guardian Beast She', null, { discard: [BIRD, BIRD] }], ['Cheeky Monkee', null, { invest: 1 }]]) {
      const g = await game({ hand: ['Dark Deal'], heroes: [{ abil: [DE] }] }, { hand: x ? [x, x] : [], ...o, heroes: [{ sup: [n, 'Mummy Token'] }] }, { phase: 2, active: 1, mut: (g) => { if (o.invest) g.ps[1].heroes[0][require('../cards/effects/_monkee-shared').INVEST_KEY] = 5; } });
      g.on(/exactly 3/, () => ({ selectedIndices: [0, 1, 2] })); const h = g.ps[1].hand.length, l = g.sup(1)[0].filter(Boolean).length; const erste = await g.creature(1, 0, 0);
      r.push([n, erste, [...new Set(g.prompts.filter(p => p.kind === 'target' && !/^Sacrifice/.test(p.msg)).map(p => p.pi))], h - g.ps[1].hand.length, l - g.sup(1)[0].filter(Boolean).length, g.ps[1].deletedPile.length, await g.creature(1, 0, 0)]);
    }
    return r;
  },
  // Dark Deal: bricht der Dark-Deal-Spieler die Zielwahl ab, ist die Aktivierung trotzdem verbraucht; bei Singing und Great Offensive läuft der umgelenkte Effekt für ihn
  dealVerbraucht: async () => {
    const r = [], DD = { hand: ['Dark Deal'], heroes: [{ abil: [DE] }] };
    const g = await game(DD, { heroes: [{ sup: ['Haressassin'] }] }, { phase: 2, active: 1 }); g.on(/Haressassin/, null, { kind: 'target' }); await g.creature(1, 0, 0); r.push([g.hp(0, 0), await g.creature(1, 0, 0)]);
    const s = await game(DD, { hand: ['Great Offensive'], heroes: [{ abil: [SM, SU, MA], sup: ['Aggressive Town Guard'] }] }, { phase: 3, active: 1 }); await s.play(1, 'Great Offensive', { hero: 0 }); r.push([s.find(/Aggressive Town Guard \|/).map(p => p.pi), s.inst(1, 0, 0).controller]);
    return r;
  },
  // Dark Deal darf Creatures, die „unaffected by all / your opponent's cards and effects" sind, nicht umlenken (Cardinal Beasts, Golden Wings)
  dealUnberuehrt: async () => {
    const r = [];
    for (const [n, gw] of [['Cardinal Beast Zhuque'], ['Cardinal Beast Baihu'], ['Haressassin', 1], ['Haressassin']]) { const g = await game({ hand: ['Dark Deal'], heroes: [{ abil: [DE] }] }, { hand: gw ? ['Golden Wings'] : [], heroes: [{ abil: [SM], sup: [n] }] }, { phase: 2, active: 1 });
      if (gw) g.inst(1, 0, 0).counters._gwImmune = true; await g.creature(1, 0, 0); r.push([n, !!gw, g.ps[0].hand.length]); }
    return r;
  },
  // Controlled Attack, Love Shot und Tree of Golden Apples prallen an Anti Magic ab, die beiden Spells auch an Energy Aura (die dabei verbraucht wird)
  kontrollSchutz: async () => {
    const r = [];
    for (const [karte, schutz] of [['Controlled Attack', 'Anti Magic'], ['Controlled Attack', 'Energy Aura'], ['Controlled Attack', null], ['Love Shot', 'Anti Magic'], ['Love Shot', 'Energy Aura'], ['Tree of Golden Apples', 'Anti Magic']]) {
      const baum = karte[0] === 'T', g = await game({ hand: schutz ? [schutz] : [], heroes: [{ abil: [SU] }] }, { hand: baum ? [] : [karte, 'Quick Attack', 'Quick Attack'], area: baum ? karte : undefined, heroes: [{ abil: [DE, MA, KF] }] }, { phase: 3 });
      if (schutz) { g.on(new RegExp(schutz), 'hero-0-0', { kind: 'target' }); await g.play(0, schutz, { hero: 0, slot: 0 }); } while (g.gs.activePlayer === 0) await g.phase(5);
      let nahm = !!g.ps[0].heroes[0].charmedBy; if (baum) g.on(/Tree of Golden/, 'hero-0-0', { kind: 'target' });
      if (!baum) { const alt = g.e.runHooks; g.e.runHooks = function (h, c) { if (h === 'onTakeControl') nahm = true; return alt.call(this, h, c); }; await g.phase(3); g.on(new RegExp(karte), 'hero-0-0', { kind: 'target' }); await g.play(1, karte, { hero: 0 }); nahm = nahm || g.ps[0].heroes[0].controlledBy != null || zahl(g, /Quick Attack/) > 0; }
      r.push([karte, schutz, nahm, g.sup(0)[0][0]]); }
    return r;
  },
  // Mischief Militia - Chilly Dog: gefroren leiten Johanna, Bubbles und Alleria weiter um, Lizbeth leiht weiter; ohne Dog nicht
  hundHeroes: async () => {
    const r = [], FR = { frozen: { appliedTurn: 4, appliedBy: 1, duration: 5 } };
    for (const D of ['', 'Mischief Militia - Chilly Dog']) {
      for (const [h, ziel, sur] of [['Johanna, Crusader of Light', 'hero-0-2'], ['Bubbles, the Bouncy Bunny', 'equip-0-1-1'], ['Alleria, the Queen of Spiders', 'hero-0-2', 'Jumper Spider']]) {
        const g = await game({ heroes: [{ name: h, st: FR }, { sup: [D, BIRD], sur }] }, { hand: ['Attack'] }, { phase: 3, active: 1 }); g.on(/^Attack/, ziel, { kind: 'target' }); await g.play(1, 'Attack', { hero: 0 }); r.push(g.find(new RegExp(h.split(',')[0])).length > 0); }
      const g = await game({ heroes: [{ name: 'Lizbeth, the Reaper of the Light', st: FR, sup: [D] }] }, { heroes: [{ abil: [KF, ['Navigation']] }] }, { phase: 2 }); await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); await g.run(g.e.runHooks('onStatusApplied', {})); await g.settle(); const t = g.ps[0].heroes[0]; r.push(t.atk, (g.state[0].freeActivatableAbilities || []).length);
      if (D) { await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 0))); r.push(t.atk); }
    }
    return r;
  },
  // Mischief Militia - Chilly Dog: Dauerwirkungen gefrorener Heroes gelten weiter (Hatusbal, Saint Nicolas, Crestina, Damus, Bakhms Zonen, geliehene Heldenseite)
  hundDauer: async () => {
    const r = [], FR = { frozen: { appliedTurn: 4, appliedBy: 1, duration: 5 } }, mit = (name, D, x = {}) => game({ hand: x.hand, heroes: [{ name, st: FR }, { sup: [D] }] }, {}, { phase: 2, ...x.o });
    for (const D of ['', 'Mischief Militia - Chilly Dog']) {
      r.push((await mit('Hatusbal, the Leader of Tusca', D)).e._opponentBlocksShuffleBack(1), (await mit('Saint Nicolas', D)).e._potionAuraAktiv());
      const b = await mit('Bakhm, the Desert Digger', D, { hand: ['Cactus Creature'] }); r.push((b.state[0].bakhmSurpriseSlots || []).length, await b.play(0, 'Cactus Creature', { set: true, hero: 0, bakhmSlot: 0 }));
      const g = await mit('Hatusbal, the Leader of Tusca', D); await klau(g, 1, 0, 0); r.push(g.e._isHeroEffectSilenced(0, 0));   // übernommen: es zählt der Dog des Kontrolleurs
    }
    return r;
  },
  // Mischief Militia - Chilly Dog: gefrorene Creatures wirken weiter (Greatmaw Siren, Brain Spider, Bomblebee mit Burning Fuse, übernommene Haressassin leuchtet)
  hundCreatures: async () => {
    const r = [], frost = (g, i) => g.run(g.e.applyCreatureStatus(i, 'frozen', { duration: 3, sourceOwner: 1 }));
    for (const D of ['', 'Mischief Militia - Chilly Dog']) {
      const g = await game({ heroes: [{ sup: [D] }, { sup: ['Greatmaw Siren', 'Brain Spider', 'Bomblebee'] }] }, { heroes: [{ sup: ['Haressassin'] }] }, { phase: 2 }); for (const s of [0, 1, 2]) await frost(g, g.inst(0, 1, s));
      const h = g.inst(1, 0, 0); await frost(g, h); await g.run(g.e.actionStealCreature(0, h, {})); await g.settle();
      r.push([require('../cards/effects/_greatmaw-shared').controlsActiveGreatmawSiren(g.e, 0), g.e._controllerHasBrainSpider(0), require('../cards/effects/_bomblebee-shared').findOwnBomblebees(g.e, 0).length, g.state[0].activatableCreatures.some(c => c.cardName === 'Haressassin')]); }
    return r;
  },
  // Mischief Militia - Chilly Dog: aufgetaut gilt für eine frisch beschworene Creature wieder der Beschwörungs-Schlaf; gefroren darf sie sofort
  hundSchlaf: async () => {
    const r = [];
    for (const k of [0, 1]) { const g = await game({ hand: ['Gangster Angel', 'Juice'], heroes: [{ abil: [SM], sup: ['Mischief Militia - SnowItAll', 'Mischief Militia - Chilly Dog'] }] }, {}, { phase: 2 });
      await g.creature(0, 0, 0); if (k) await g.play(0, 'Juice'); r.push([!!g.inst(0, 0, 2).counters.frozen, await g.creature(0, 0, 2)]); }
    return r;
  },
  // Glass Wall und Creepy Clown in the Box lesen das aktuelle Level der wirkenden Creature (Phatnir mit 7 Karten im Coolness Stack: Stufe 1; Rocky Slime senkt, Burst of Courage hebt)
  glasWand: async () => {
    const r = [];
    for (const [n, stapel, plus] of [['Phatnir, Prototype of Coolness', 7, 0], ['Phatnir, Prototype of Coolness', 6, 0], ['Haressassin', 0, -9], ['Aggressive Town Guard', 0, 2], ['Aggressive Town Guard', 0, 0]]) {
      const g = await game({ heroes: [{ sup: [n] }] }, { heroes: [{ sur: 'Glass Wall', abil: [MA, SU, DE] }] }, { phase: 2, mut: (g) => { g.ps[0].coolnessStack = Array(stapel).fill(BIRD); } }); if (plus) g.inst(0, 0, 0).counters.level = plus;
      g.on(new RegExp(n), 'hero-1-0', { kind: 'target' }); await g.creature(0, 0, 0); r.push([n, g.e.kreaturLevelJetzt(g.inst(0, 0, 0)), zahl(g, /Glass Wall/) > 0]); }
    return r;
  },
  // Old Couple, Cosmic Manipulation und Living Illusion rechnen mit dem aktuellen Level der gelegten Creature (Thrysh, Robber of Coolness mit einer Karte im Coolness Stack: Stufe 1)
  brettLevel: async () => {
    const r = [], T = 'Thrysh, Robber of Coolness', mut = (g) => { g.ps[0].coolnessStack = [BIRD]; };
    const g = await game({ hand: [T, 'Old Couple'], deck: ['Haressassin', 'Mischief Militia - Chilly Dog'], heroes: [{ abil: [SM, SU] }] }, {}, { phase: 3, mut }); await g.play(0, T, { hero: 0 }); r.push(g.sup(0)[0]);
    const c = await game({ hand: ['Living Illusion', 'Cosmic Manipulation'], deck: [T], heroes: [{ abil: [SM] }] }, {}, { phase: 2, mut }); c.on(/Living Illusion/, T, { kind: 'cardGallery' }); await c.play(0, 'Living Illusion', { hero: 0 });
    r.push(c.sup(0).flat().filter(n => n === 'Pollution Token').length, c.log(/cosmic_manip|"draw/).length > 0, c.ps[0].hand.length);
    return r;
  },
  // Create Illusion: der Gegner zieht so viele Karten, wie die Creature bei ihrer Rückkehr Level hat
  illusionLevel: async () => {
    const r = [];
    for (const plus of [0, 2]) { const g = await game({ hand: ['Create Illusion'], deck: ['Haressassin'], heroes: [{ abil: [MA] }] }, {}, { phase: 3 }); g.on(/Create Illusion/, 'Haressassin', { kind: 'cardGallery' }); await g.play(0, 'Create Illusion', { hero: 0 });
      const i = g.inst(0, 0, 0); if (plus) i.counters.level = plus; await g.end(); const v = g.ps[1].hand.length; await g.end(); r.push([i.name, g.ps[1].hand.length - v]); }
    return r;
  },
  // Anti Magic und Energy Aura schützen auch vor eigenen Spells: der Nutzer bleibt unverändert, der Spell ist gespielt, Karten anderer Stapel bleiben liegen; eine zweite Action mit ihm (Weapon Unleashing) bleibt erlaubt, die Aura liegt dann weiter
  selbstNormal: async () => {
    const r = [], KZ = 'Kazena, the Storming Rebel', SS = 'Legendary Sword of a Barbarian King';
    const lauf = async (karte, stufe, p0, p1, wert, o = {}) => { for (const schutz of [null, 'am', 'Energy Aura']) {
      const h = { abil: [MA, SU, DE], ...p0.held }, g = await game({ ...p0, hand: [karte, ...(p0.hand || [])], heroes: [{ ...h, sup: ['', '', schutz === 'Energy Aura' ? schutz : ''] }, ...(p0.rest || [])] }, p1, { phase: 2, ...o, mut: (g) => { if (schutz === 'am') g.ps[0].heroes[0].buffs = { magic_immune: { level: stufe, source: 'Anti Magic' } }; if (o.mut) o.mut(g); } });
      if (o.on) o.on(g); await g.play(0, karte, { hero: 0 }); r.push([karte, schutz, wert(g), g.ps[0].hand.filter(c => c === karte).length, g.sup(0)[0].includes('Energy Aura')]); } };
    await lauf('True Form', 1, { hand: [KZ] }, {}, g => [g.ps[0].heroes[0].name === KZ, g.ps[0].hand.includes(KZ)]);
    await lauf('True Form', 0, { hand: [KZ] }, {}, g => [g.ps[0].heroes[0].name === KZ, g.ps[0].hand.includes(KZ)]);
    await lauf('Dangerous Knowledge', 1, {}, { heroes: [{ name: KZ }] }, g => [(g.ps[0].heroes[0].gainedEffectNames || []).length, g.ps[0]._dangerousKnowledgeGained?.size || 0]);
    await lauf('Weapon Unleashing', 1, {}, {}, g => [!!g.ps[0].heroes[0].buffs?.second_action_grant, g.ps[0].abilityZones[0].flat().length]);
    await lauf('Treasure Theft', 1, {}, { heroes: [{ sup: [SS] }] }, g => [g.sup(0)[0].includes(SS), g.sup(1)[0][0]]);
    return r;
  },
  // Eigene Spells mit mehreren Teilen: nur der Teil am geschützten Hero verpufft (Overcharge legt ab, Outbreak trifft weiter); Ultimate Weapon Experiment lässt die Karte im Deck, der Zug geht weiter
  selbstTeile: async () => {
    const r = [], ST = { stunned: { appliedTurn: 4, appliedBy: 1, duration: 5 } }, BR = { burned: { appliedTurn: 4, appliedBy: 1, permanent: true } };
    const lauf = async (karte, p0, wert, o = {}) => { for (const schutz of [null, 'am', 'Energy Aura']) {
      const g = await game({ ...p0, hand: [karte], heroes: [{ abil: [MA, SU, DM], ...p0.held, sup: [p0.sup || '', '', schutz === 'Energy Aura' ? schutz : ''] }, ...(p0.rest || [])] }, {}, { phase: 3, ...o, mut: (g) => { if (schutz === 'am') g.ps[0].heroes[0].buffs = { magic_immune: { level: 1, source: 'Anti Magic' } }; } });
      if (o.on) o.on(g); const h = g.ps[0].hand.length, z = g.ps[0].mainDeck.length; await g.play(0, karte, { hero: 0, slot: 1 }); r.push([karte, schutz, ...wert(g), g.ps[0].hand.length - h, z - g.ps[0].mainDeck.length, g.gs.activePlayer]); } };
    await lauf('Petrification Break', { held: { st: ST } }, g => [!!g.ps[0].heroes[0].statuses.stunned, g.sup(0)[0].includes('Petrification Break'), g.ps[0].discardPile.includes('Petrification Break')]);
    await lauf('Outbreak', { held: { st: BR } }, g => [!!g.ps[0].heroes[0].statuses.burned, g.hp(1, 0)], { on: g => g.on(/Outbreak/, 'hero-1-0', { kind: 'target' }) });
    await lauf('Overcharge', { sup: 'Club of Gobbo', deck: ['Cute Crown'] }, g => [g.sup(0)[0][0], g.ps[0].discardPile.includes('Club of Gobbo'), g.ps[0].mainDeck.includes('Cute Crown')]);
    const TA = "Taio, Absorber of the Mountain's Heart";
    for (const am of [0, 1]) { const g = await game({ hand: ['Ultimate Weapon Experiment'], deck: [TA], heroes: [{ name: 'Taio, the Sun Fencer', hp: 100, maxHp: 400, abil: [SU, DM], sup: ['The Sun Sword'] }] }, {}, { phase: 2, mut: (g) => { const h = g.ps[0].heroes[0]; Object.assign(h, { ascensionReady: true, ascensionTarget: TA, _taioKilledOppHero: true }); if (am) h.buffs = { magic_immune: { level: 1, source: 'Anti Magic' } }; } }); await g.play(0, 'Ultimate Weapon Experiment', { hero: 0 }); r.push(['Ultimate Weapon Experiment', !!am, g.ps[0].heroes[0].name === TA, g.hp(0, 0) > 100, g.ps[0].mainDeck.includes(TA), g.ps[0].discardPile.includes('Ultimate Weapon Experiment'), g.gs.activePlayer]); }
    for (const am of [0, 1]) { const g = await game({ hand: ['Trial of Coolness'], heroes: [{ abil: [SM] }, {}] }, {}, { phase: 3, mut: (g) => { if (am) g.ps[0].heroes[1].buffs = { magic_immune: { level: 1, source: 'Anti Magic' } }; } }); g.on(/Trial of Coolness/, 'hero-0-1', { kind: 'target' }); await g.play(0, 'Trial of Coolness', { hero: 0 }); r.push(['Trial of Coolness', !!am, !!g.ps[0].heroes[1]._extraLife, g.ps[0].hand.length]); }
    return r;
  },
  // Eigene Reaktionen am geschützten Hero: Stealthy Pursuit, Dive Down und Looting verpuffen, die Energy Aura ist verbraucht (2 Karten)
  selbstReaktion: async () => {
    const r = [];
    for (const schutz of [null, 'am', 'Energy Aura']) {
      const P = (hand, x = {}) => ({ hand, heroes: [{ abil: [MA, SU, KF], sup: ['', '', schutz === 'Energy Aura' ? schutz : ''] }, {}], ...x }), mut = (g) => { if (schutz === 'am') g.ps[0].heroes[0].buffs = { magic_immune: { level: 3, source: 'Anti Magic' } }; };
      const s = await game(P(['Quick Attack', 'Stealthy Pursuit']), {}, { phase: 3, mut }); s.on(/Quick Attack \|/, ['hero-1-0'], { kind: 'target' }); await s.play(0, 'Quick Attack', { hero: 0 }); r.push([schutz, (s.ps[0].heroes[0]._targetBlockers || []).length, s.ps[0].hand.length, s.sup(0)[0][2]]);
      const d = await game(P(['Dive Down'], { area: WOW }), {}, { phase: 2, mut }); d.on(/Dive Down/, 'hero-0-0', { kind: 'target' }); await d.end(); r.push([(d.ps[0].heroes[0]._targetBlockers || []).length, d.ps[0].hand.length, d.ps[0].deletedPile.includes('Dive Down')]);
      const l = await game(P(['Looting', 'Quick Attack'], { discard: ['Club of Gobbo'] }), { heroes: [{ hp: 5, maxHp: 400 }] }, { phase: 3, mut }); l.on(/Quick Attack \|/, ['hero-1-0'], { kind: 'target' }); await l.play(0, 'Quick Attack', { hero: 0 }); r.push([l.sup(0)[0].includes('Club of Gobbo'), l.ps[0].discardPile.includes('Club of Gobbo'), l.ps[0].discardPile.includes('Looting')]);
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
