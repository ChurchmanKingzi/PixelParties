'use strict';
// Hilfsprozess zu `abschluss-m.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Alice, the Transfer Student: Kopien von Land Sharks bzw. Populated Island Turtle teilen sich ihre Zonen — aus der Hand, platziert, übernommen; erst wenn die letzte Kopie geht, werden sie frei
  haieTeilen: async () => {
    const r = [], AL = { name: 'Alice, the Transfer Student', abil: [SM] }, kurz = (x) => x.replace('_ZoneBlocked', 'X').split(' ')[0];
    for (const K of ['Land Sharks', 'Populated Island Turtle']) { const g = await game({ hand: [K, K, 'Archer'], discard: [K], heroes: [AL] }, {}, { phase: 3 }), lage = () => g.sup(0)[0].map(kurz).join('|');
      const a = await g.play(0, K), l1 = lage(), frei = g.e.beschwoerZonenFuer(0, K).map(z => [z.heroIdx, z.slotIdx, !!z.shared]).filter(z => z[0] === 0); await g.end(); await g.end(); await g.phase(3); const b = await g.play(0, K, { slot: 0 }), l2 = lage();
      const p = await g.run(g.e.actionPlaceCreature(K, 0, 0, 0, { source: 'discard', sourceName: 'x' })); await g.settle(); const l3 = lage(), weg = async () => { const i = g.inst(0, 0, 0); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0, controller: 0 }, i)); await g.settle(); return lage(); };
      r.push([a, l1, frei, b, l2, !!p, l3, await weg(), await weg(), await weg(), g.e.cardInstances.filter(c => c.name === K).map(c => c.zone)]); }
    return r;
  },
  // Land Sharks an einem Hero mit fünf Zonen: mit zwei freien Zonen geht die zweite Kopie nur in die geteilte Zone; ein gewonnener Hai teilt sie ebenso, ein versetzter braucht drei freie Zonen
  haieInsel: async () => {
    const r = [], LS = 'Land Sharks', kurz = (x) => x.replace('_ZoneBlocked', 'X').split(' ')[0], mz = (g, p) => { for (const c of g.e.cardInstances) if (c.name === LS && c.owner === p) require('../cards/effects/_multizone-shared').belegeZonen(g.e, c); }, AL = { name: 'Alice, the Transfer Student', abil: [SM] };
    const g = await game({ hand: [LS, 'Flying Island in the Sky'], heroes: [{ ...AL, sup: [LS, '', ''] }] }, { heroes: [{ sup: [LS, '', ''] }] }, { phase: 2, mut: (g) => { for (const p of [0, 1]) mz(g, p); } }), lage = () => g.sup(0)[0].map(kurz).join('|');
    g.e.addIslandZones(0, 0, 2); r.push(lage(), g.e.beschwoerZonenFuer(0, LS, { heroIdx: 0 }).map(z => z.slotIdx)); await g.phase(3); r.push(await g.play(0, LS, { slot: 3 }), lage());
    const t = await g.run(g.e.actionTransferCreature(g.inst(1, 0, 0), 0, 0, 4, { sourceName: 'x', skipAnimation: true })); await g.settle(); r.push(t.success, lage(), g.sup(1)[0].map(kurz).join('|'), g.e.kreaturVersetzenGesperrt(g.inst(0, 0, 0), 0, 0, 3, {}), g.e.kreaturVersetzenGesperrt(g.inst(0, 0, 0), 0, 1, 0, {}));
    return r;
  },
  // Barrel Home: Land Sharks und Populated Island Turtle bleiben am Leben und belegen nur die übrigen Zonen (auch neben einer Creature, auch als Alice-Stapel, der dann weiter wachsen darf); fällt Barrel Home, belegen sie wieder bis zu drei freie. Neu beschwören lassen sie sich dort nicht
  haieFass: async () => {
    const r = [], lage = (g) => g.sup(0)[0].map(x => x.replace('_ZoneBlocked', 'X').replace('_ZoneBarrel', 'Fass').split(' ')[0]).join('|') + ' ' + g.ps[0].discardPile;
    for (const [K, ...x] of [['Land Sharks'], ['Populated Island Turtle'], ['Land Sharks', 'alice'], ['Land Sharks', 'giga'], ['Land Sharks', 'insel'], ['Land Sharks', 'spaeter']]) {
      const h = { name: x[0] === 'alice' ? 'Alice, the Transfer Student' : undefined, abil: [SM], sup: x[0] === 'giga' ? [BIRD] : x[0] === 'insel' ? ['Flying Island in the Sky', '', '', '', ''] : [] };
      const g = await game({ hand: [K, K, K], area: x[0] === 'giga' ? 'Gigalopolis, the Mega-City' : undefined, heroes: [h] }, { hand: Array(3).fill('Barrel Home'), heroes: [{ abil: [DE] }] }, { phase: 3, mut: (g) => { if (x[0] === 'insel') g.ps[0].islandZoneCount = [2, 0, 0]; } }), z = [];
      if (x[0] !== 'spaeter') await g.play(0, K, { slot: x[0] === 'giga' ? 3 : 1 }); z.push(lage(g));
      const fass = async () => { await g.end(); await g.phase(3); await g.play(1, 'Barrel Home', { hero: 0 }); z.push(lage(g)); await g.end(); await g.phase(3); }, weg = async () => { const i = g.e.cardInstances.find(c => c.zone === 'area' && c.name === 'Barrel Home'); await g.run(g.e.actionMoveCard(i, 'discard')); await g.settle(); z.push(lage(g)); };
      await fass(); if (x[0] === 'alice' || x[0] === 'spaeter') z.push(await g.play(0, K, { slot: x[0] === 'alice' ? 1 : 0 }), lage(g));
      if (x[0] === 'insel') { const f = g.inst(0, 0, 0); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0 }, f)); await g.settle(); z.push(lage(g)); }
      z.push(zahl(g, /Barrel Home/)); await weg(); r.push([x[0] || K, z, g.e.cardInstances.filter(c => c.name === K && c.zone === 'support').length]); }
    return r;
  },
  // Declare the Winner: die Zusatzzonen nehmen alles auf (Ausrüstung, Attachment, Creature, Pollution Token) und bleiben, wenn eine Flying Island (deren Zonen weiter nur Creatures nehmen) oder Gigalopolis kommt und geht; Barrel Home schließt sie zuerst
  siegerZonen: async () => {
    const r = [], g = await game({ gold: 80, hand: ['Declare the Winner', 'Pocket Catapult', 'Pocket Catapult', 'Prayer', BIRD, 'Flying Island in the Sky'], heroes: [{ abil: [KF, SU, SM], sup: ['Crocodile Race Boat'] }, { sup: ['Frog Race Boat'] }, { sup: ['Snake Race Boat', 'Archer'] }] }, { hand: ['Pocket Catapult'] }, { phase: 2 });
    const lage = () => g.sup(0)[0].map(x => x.replace('_ZoneBarrel', 'Fass').split(' ')[0]).join('|'), area = async (n) => { const i = g.e._trackCard(n, 1, 'area'); g.gs.areaZones[1].push(n); const z = require('../cards/effects/_zonen-welt-shared'); await g.run(z.abgleichen(g.e)); r.push(lage()); g.gs.areaZones[1].pop(); g.e._untrackCard(i.id); await g.run(z.abgleichen(g.e)); r.push(lage()); };
    g.on(/Declare the Winner/, null, { kind: 'target', always: true }); r.push(await g.play(0, 'Declare the Winner', { hero: 0 }), lage(), g.state[0].players[0].vollZonen);
    r.push(await g.play(0, 'Pocket Catapult', { hero: 0, slot: 3 }), (g.state[0].attachmentHostTargets?.Prayer || []).map(h => h.slotIdx), await g.play(0, 'Flying Island in the Sky', { hero: 0, slot: 5 }), lage());
    r.push(await g.play(0, 'Pocket Catapult', { hero: 0, slot: 7 }), await g.play(0, 'Pocket Catapult', { hero: 0, slot: 1 }), lage()); await area('Gigalopolis, the Mega-City'); await area('Barrel Home');
    await g.phase(3); r.push(await g.play(0, 'Prayer', { hero: 0, slot: 4 }), !!await g.run(g.e.actionPlaceCreature(BIRD, 0, 0, 8, { source: 'hand', sourceName: 'x' })), lage(), await g.equip(0, 0, 3), g.e.handEquipHatZiel(1, 'Pocket Catapult'));
    const f = g.inst(0, 0, 5); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0 }, f)); await g.settle(); r.push(lage(), g.e.hasLegalEquipHero('Pocket Catapult', 0, { requireFreeZone: true }));
    await g.run(require('../cards/effects/_pollution-shared').placePollutionTokens(g.e, 0, 9, 'x')); r.push(lage(), g.e.hasLegalEquipHero('Pocket Catapult', 0, { requireFreeZone: true }));
    return r;
  },
  // Teleport: Cloak of Edge zieht als Ability mit ihrem Hero um (gleicher Platz, sonst der nächste freie; zwei tauschen); ohne freie Support Zone drüben bleibt sie liegen, der Tausch geht trotzdem — nutzbar bleibt sie jeweils für den Hero ihrer Spalte
  teleportMantel: async () => {
    const r = [], C = 'Cloak of Edge', V = ['Archer', 'Archer', 'Archer'];
    for (const [s0, s1] of [[[C], []], [['', C], [BIRD, BIRD]], [[C], V], [[C, BIRD, BIRD], ['Archer', 'Archer', C]]]) { const g = await game({ hand: ['Teleport'], heroes: [{ name: 'Gon, the Frostbringer', abil: [MA], sup: s0, atk: 40 }, { name: 'Santa Klaus', sup: s1, atk: 90 }] }, {}, { phase: 3 });
      g.on(/Teleport/, ['hero-0-0', 'hero-0-1'], { kind: 'target' }); const a = await g.play(0, 'Teleport', { hero: 0 }), i = g.e.cardInstances.find(c => c.name === C), fx = await g.equip(0, i.heroIdx, i.zoneSlot);
      r.push([a, g.ps[0].heroes.slice(0, 2).map(h => h.name.split(/[ ,]/)[0]), g.sup(0).slice(0, 2).map(z => z.map(x => x.split(' ')[0]).join('|')), fx, g.ps[0].heroes.slice(0, 2).map(h => h.atk), g.inv]); }
    return r;
  },
  // Love Shot: „Attach this card to the user"-Karten (Prayer, Alliance, Gathering Storm, Intrude, Bonded Companion) sind wählbar und hängen danach am benutzten gegnerischen Hero, auch wenn die eigenen Heroes keinen Platz haben; sie bleiben Karten ihres Besitzers (Ablage), danach wirken sie für den, der den Hero führt
  liebesschuss: async () => {
    const r = [], V = { sup: x3('Pocket Catapult') };
    for (const [K, ab] of [['Prayer', SU], ['Alliance', KF], ['Gathering Storm', DM], ['Intrude', DE], ['Bonded Companion Humby', [['Adventurousness']]]]) { const g = await game({ hand: ['Love Shot', K], heroes: [{ abil: [MA], ...V }, V, V] }, { heroes: [{ abil: [K[0] === 'B' ? ['Adventurousness'] : ab] }] }, { phase: 3 });
      g.on(/Love Shot \|/, ['hero-1-0'], { kind: 'target' }); g.on(/Love Shot/, () => ({ selectedCards: [{ handIndex: g.ps[0].hand.indexOf(K), cardName: K }] }), { kind: 'handPick' }); await g.play(0, 'Love Shot', { hero: 0 });
      const i = g.e.cardInstances.find(c => c.name === K), z = [K, i.zone, i.heroIdx, g.e.kartenBesitzerVon(i), g.ps[1].heroes[0].charmedBy ?? null, zahl(g, /Booby/)]; await g.end(); await g.end(); z.push(g.find(new RegExp('^' + K)).filter(p => /Send Alliance|forces/.test(p.msg)).map(p => p.pi));
      if (i.zone === 'support') await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0 }, i)); r.push([...z, g.ps.map(p => p.discardPile.includes(K)), g.warn]); }
    return r;
  },
  // Guardian Beasts und Mao nach The Eye of Ren (ebenso unter Knight of Kings [B]): gesperrt ist nur die eigene Ablage — sie zahlen mit Karten aus der gegnerischen, deren Zahl allein zählt; Zhu braucht 8 aus beiden und bleibt grau
  waechterZahlen: async () => {
    const r = [], n = (k) => Array(k).fill('Wealth'), GB = (x) => 'Guardian Beast ' + x;
    const lauf = async (x, gegner, art) => { const mao = x === 'Mao', g = await game({ hand: [], deck: ['Archer'], discard: [...n(8), GB('Gou'), GB('Ji')], heroes: [{ name: mao ? 'Mao, the Vengeful Guardian' : undefined, abil: [KF], sup: [mao ? GB('Tu') : GB(x), x === 'Shu' ? 'Archer' : ''] }] }, { area: art === 'kings' ? 'Board of Kings' : undefined, discard: [...n(gegner), GB('Hu')], heroes: [{ sup: art === 'kings' ? ['Knight of Kings [B]', 'Rook of Kings [B]'] : [] }] }, { phase: 2 });
      if (mao) for (const c of g.e.cardInstances) if (c.name === GB('Tu')) c.turnPlayed = g.gs.turn; if (art === 'ren') g.ps[0]._discardLockedTurn = g.gs.turn; if (x === 'Hu') { g.give(0, 'Quick Attack'); g.on(/./, { cancelled: true }, { kind: 'heroAction', always: true }); }
      const seiten = []; g.on(/./, (ep) => { seiten.push(ep.cards.length, new Set(ep.cards.map(c => c.pileSide)).size); const k = Math.min(...ep.validCounts); return { selectedIndices: [...Array(k).keys()], selectedCards: ep.cards.slice(0, k).map(c => c.name) }; }, { kind: 'cardGalleryMulti', always: true });
      const a = mao ? await g.heroFx(0, 0) : await g.creature(0, 0, 0); return [x, gegner, a, seiten, g.ps[0].discardPile.length, g.ps[1].discardPile.length]; };
    for (const x of ['Gou', 'Hou', 'Hu', 'Ji', 'Long', 'Niu', 'She', 'Shu', 'Tu', 'Zhu', 'Mao']) r.push(await lauf(x, 9, 'ren')); r.push(await lauf('Ji', 1, 'ren'), await lauf('Mao', 5, 'ren'), await lauf('Ji', 9, 'kings'), await lauf('Shu', 9, 'kings'), await lauf('Ji', 1));
    const g = await game({ discard: n(3) }, {}, { phase: 2 }); g.ps[0]._discardLockedTurn = g.gs.turn; for (const w of [0, 1]) r.push(!!await g.e.takeFromPile(0, 'discard', 'Wealth', { sourceOwner: w }));   // wer in die gesperrte Ablage des Gegners greift, darf
    return r;
  },
  // The Oracle of Heaven, Criminal Monkee und Shanty Harpyformer bewegen nur Karten aus dem Deck: unter dem gegnerischen Knight of Kings [B] (mit Rook und Board) sind sie ausgegraut und nicht aktivierbar
  deckGesperrt: async () => {
    const r = [];
    for (const n of ['The Oracle of Heaven', 'Criminal Monkee', 'Shanty Harpyformer', 'Informant']) for (const zu of [1, 0]) { const g = await game({ hand: ['Navigation', BIRD, BIRD], deck: ['Non-Fungible Monkee', BIRD], heroes: [{ sup: [n] }] }, { area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', zu ? 'Rook of Kings [B]' : ''] }] }, { phase: 2, mut: (g) => { g.ps[0].heroes[0]._investCounters = 9; g.ps[0].heroes[0].investCounters = 9; } });
      r.push([n, zu, g.e.getActivatableCreatures(0).find(x => x.cardName === n)?.canActivate, await g.creature(0, 0, 0), g.prompts.length > 0]); }
    return r;
  },
  // Riffel, Master of the Ultimate Gun gegen Krates: in die Ablage gehen die Kopien der Karte, die Riffel wirklich erhalten hat, nicht die der gewählten
  riffelKrates: async () => {
    const r = [], RI = 'Riffel, Master of the Ultimate Gun', D = ['Archer', 'Archer', 'Archer', BIRD, BIRD, BIRD, BIRD, 'Cute Dog', 'Cute Dog'];
    for (const [krates, bekommt] of [[1, BIRD], [1, 'Cute Dog'], [1, 'Archer'], [0]]) { const g = await game({ rawDeck: ['Wealth', ...D, ...Array(5).fill('Wealth')], heroes: [{ name: RI }] }, { heroes: [{ name: krates ? 'Krates, the Smartass' : undefined }] }, { phase: 2 }), rest = ['Archer', BIRD, 'Cute Dog'].filter(n => n !== bekommt), z = {}; let k = 0;
      g.on(/Riffel/, 'Archer', { kind: 'cardGallery', p: 0 }); g.on(/./, () => ({ selectedCards: ['Archer', BIRD, 'Cute Dog'] }), { kind: 'cardGalleryMulti', p: 0, always: true }); g.on(/./, (ep) => { const c = ep.cards.find(c => c.name === (k ? bekommt : rest[0])) || ep.cards[0]; k++; return { cardName: c.name, source: c.source }; }, { kind: 'cardGallery', p: 1, always: true });
      const a = await g.heroFx(0, 0); for (const n of ['Archer', BIRD, 'Cute Dog']) z[n] = [g.ps[0].hand, g.ps[0].mainDeck, g.ps[0].discardPile, g.ps[1].hand, g.ps[0].deletedPile].map(l => l.filter(c => c === n).length).join(''); r.push([bekommt || null, a, z]); }
    return r;
  },
  // Pyramid of Schemers fragt auf JEDEM Weg ins Spiel nach dem Gold (ohne Abbruch, 0 ist erlaubt), bezahlt vom Spieler, der sie bringt; genau diesen Betrag zahlt der Gegner danach für „Pay Up"
  pyramide: async () => {
    const r = [], P = 'Pyramid of Schemers', LS = 'Legendary Sword of a Barbarian King';
    for (const [weg, S, o, tu] of [['Planet Deck', { hand: ['Planet in a Bottle'], deck: [P] }, 2, (g) => g.play(0, 'Planet in a Bottle')], ['Planet Hand', { hand: ['Planet in a Bottle', P] }, 2, (g) => g.play(0, 'Planet in a Bottle')], ['Planet Ablage', { hand: ['Planet in a Bottle'], discard: [P] }, 2, (g) => g.play(0, 'Planet in a Bottle')],
      ['Orkallion', { hand: ['Aquanian Orkallion'], deck: [P], heroes: [{ abil: [SM] }] }, 3, (g) => g.play(0, 'Aquanian Orkallion')], ['Dante', { deleted: [P], heroes: [{ name: 'Dante, the Wanderer of Hell' }] }, 2, (g) => g.heroFx(0, 0)], ['Reality Crack', { hand: ['Reality Crack'], deck: [P], heroes: [{ abil: [MA] }] }, 3, (g) => g.play(0, 'Reality Crack')],
      ['Barbarian Sword', { deck: [P], area: 'Acid Rain', heroes: [{ sup: [LS, 'Spirit of the Barbarian Sword'] }] }, 2, (g) => g.creature(0, 0, 1)], ['Hand', { hand: [P], heroes: [{ abil: [SM] }] }, 3, (g) => g.play(0, P)], ['Abbruch', { hand: ['Planet in a Bottle'], deck: [P] }, 2, (g) => g.play(0, 'Planet in a Bottle')]]) {
      const g = await game({ gold: 20, ...S }, { gold: 30 }, { phase: o }); let pl = 0; g.on(/How much Gold/, (ep) => { pl = [ep.ownerIdx, ep.options.length]; return weg === 'Abbruch' ? { cancelled: true } : { optionId: '7' }; }); g.on(/./, (ep) => { const c = ep.cards.find(c => c.name === P) || ep.cards[0]; return { cardName: c.name, source: c.source }; }, { kind: 'cardGallery', always: true }); g.on(/Pay Up|what do you want/, { optionId: 'pay' }, { p: 1 });
      const gold = g.ps[0].gold; await tu(g); const bez = gold - g.ps[0].gold; await g.end(); const g1 = g.ps[1].gold, da = g.gs.areaZones[0].includes(P); await g.area(1, 0, P); r.push([weg, pl, bez, da, g1 - g.ps[1].gold, g.ps[0].discardPile.includes(P)]); }
    return r;
  },
  // Hunting, Sas'Za und Homecoming gegen Cute Phoenix: das Stehlen hat Vorrang — wird es gewählt, entfällt die Frage nach der Wiederbelebung; ohne es fragt Cute Phoenix
  phoenixDieb: async () => {
    const r = [], CP = 'Cute Phoenix';
    for (const [k, nimm] of [['Hunting', 1], ['Hunting', 0], ["Sas'Za", 1], ['Homecoming', 1], ['Homecoming', 0]]) { const H = x3('Hunting'), g = await game({ hand: ['Quick Attack', ...(k === 'Homecoming' ? [k] : [])], heroes: [{ atk: 90, abil: k === 'Hunting' ? [KF, H] : [KF, MA] }] }, { hand: ['Wealth', 'Wealth', 'Wealth'], heroes: [{ name: k[0] === 'S' ? "Sas'Za, the Snaka Adventurer" : undefined, sup: [CP] }] }, { phase: 3 });
      g.on(/Quick Attack \|/, ['equip-1-0-0'], { kind: 'target' }); g.on(new RegExp(k), nimm ? 'yes' : 'no', { kind: 'confirm', always: true }); await g.play(0, 'Quick Attack', { hero: 0 }); const i = g.e.cardInstances.find(c => c.name === CP);
      r.push([k, nimm, zahl(g, /^Cute Phoenix/), i ? [i.zone, i.controller] : null, gesamt(g, CP), g.ps[1].discardPile.filter(c => c === 'Wealth').length]); }
    return r;
  },
  // Key gegen Boris: Key bezahlt das Negieren, bekommt das Artifact aber nicht — darum muss auch sein Besitzer es bezahlen; ohne Boris ist es für ihn gratis
  keyBoris: async () => {
    const r = [];
    for (const boris of [1, 0]) { const g = await game({ hand: ['Pocket Catapult'], heroes: [{ name: boris ? 'Boris, the Guardian of Blackport' : undefined }] }, { gold: 30, heroes: [{ name: 'Key, the Cursed Thief' }] }, { phase: 2 }), gold = g.ps.map(p => p.gold); g.on(/^Key/, 'yes', { p: 1, always: true });
      await g.play(0, 'Pocket Catapult'); r.push([boris, g.ps.map((p, i) => gold[i] - p.gold), g.ps[1].hand.includes('Pocket Catapult'), g.ps[0].discardPile, zahl(g, /^Key/)]); }
    return r;
  },
  // Frolake: das Abwerfen ist freiwillig, das Ziehen bis 4 Handkarten nicht (auch ohne Abwurf und nach einem Abbruch wird gezogen)
  frolake: async () => {
    const r = [];
    for (const [k, ab] of [[2, 0], [2, 1], [5, 3], [5, 0]]) { const g = await game({ heroes: [{ sup: ['Frolake'] }] }, {}, { phase: 4 }); g.ps[0].hand.length = 0; for (let i = 0; i < k; i++) g.give(0, 'Wealth'); let n = ab; g.on(/Frolake/, () => n-- > 0 ? { handIndex: 0, cardName: 'Wealth' } : { cancelled: true }, { always: true });
      await g.end(); r.push([k, ab, g.ps[0].discardPile.length, g.ps[0].hand.length]); }
    return r;
  },
  // Friedhelm kostet immer die Action, auch wenn die gewirkte Karte sonst eine Zusatzaktion wäre (Quick Attack aus der Hand kostet sie nicht: die Main Phase läuft weiter)
  friedhelm: async () => {
    const r = [], F = { name: 'Friedhelm, the Misled Avenger', abil: [KF] };
    for (const wie of ['Friedhelm', 'Hand']) { const g = await game({ hand: wie === 'Hand' ? ['Quick Attack'] : [], rawDeck: ['Quick Attack', 'Wealth', 'Wealth', 'Wealth'], heroes: [F] }, {}, { phase: wie === 'Hand' ? 2 : 3 }); g.ps[0].hand = wie === 'Hand' ? ['Quick Attack'] : []; g.ps[0].mainDeck = ['Quick Attack', 'Wealth', 'Wealth'];
      g.on(/Quick Attack \|/, ['hero-1-0'], { kind: 'target' }); const a = wie === 'Hand' ? await g.play(0, 'Quick Attack', { hero: 0 }) : await g.heroFx(0, 0); r.push([wie, a, 400 - g.hp(1, 0), g.gs.currentPhase, g.ps[0].heroesActedThisTurn]); }
    return r;
  },
  // The Eighth Circle of Hell zieht ohne Wahl aus dem Deck, aus dem der Gegner zog; Codumbus fragt nur, wenn genau 1 Karte aus dem eigenen Hauptdeck gezogen würde
  achterKreisDeck: async () => {
    const r = [], C = { heroes: [{ name: 'Codumbus, the Clueless Voyager' }] }, T = ['Acid Vial', 'Healing Potion', 'Acid Vial'];
    for (const trank of [0, 1]) { const g = await game({ potions: T }, { area: 'The Eighth Circle of Hell', potions: T, deck: [BIRD] }, { phase: 2 }), h = g.ps[1].hand.length; g.on(/Eighth Circle/, 'yes', { p: 1, always: true }); await g.run(trank ? g.e.actionDrawFromPotionDeck(0, 1, { source: 'x' }) : g.e.actionDrawCards(0, 1, { source: 'x' }));
      r.push([trank, g.ps[1].hand.length - h, g.ps[1].hand.slice(h).some(c => T.includes(c)), g.find(/Eighth Circle/).map(p => p.kind)]); }
    for (const w of ['Deck 1', 'Deck 2', 'Potion Deck', 'Gegnerdeck']) { const g = await game({ ...C, potions: T, deck: [BIRD, BIRD] }, {}, { phase: 2 }); await g.run(w === 'Potion Deck' ? g.e.actionDrawFromPotionDeck(0, 1, { source: 'x' }) : w === 'Gegnerdeck' ? require('../cards/effects/_opponent-deck-shared').zieheAusGegnerDeck(g.e, 0, 1, { source: 'x' }) : g.e.actionDrawCards(0, w === 'Deck 1' ? 1 : 2, { source: 'x' })); r.push([w, zahl(g, /Codumbus/) > 0]); }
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
