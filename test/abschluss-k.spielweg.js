'use strict';
// Hilfsprozess zu `abschluss-k.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Bakhm (1): wer ihn kontrolliert (dauerhaft wie zeitweise), löst die verdeckten Surprise-Creatures in seinen Support Zones aus und sieht sie, nicht mehr sein Besitzer; nach der Rückgabe wieder dieser
  bakhm: async () => {
    const r = [], B = () => ({ name: 'Bakhm, the Desert Digger', abil: [SM], sup: ['Afflicted Vermin'] }), auf = (g) => { g.e.cardInstances.find(c => c.name === 'Afflicted Vermin').faceDown = true; };
    for (const [art, spieler] of [['nie', 1], ['dauerhaft', 1], ['dauerhaft', 0], ['Molinda', 0], ['zurueck', 1]]) {
      const g = await game({ hand: ['Bird'], heroes: [B(), { abil: [SM], sup: ['Archer'] }] }, { hand: ['Bird'], heroes: [{ abil: [SM] }] }, { active: spieler, phase: 2, mut: auf });
      if (art === 'dauerhaft' || art === 'zurueck') await klau(g, 1, 0, 0); if (art === 'Molinda') await g.run(g.e.actionStealHeroGefragt(1, 0, 0, { sourceName: 'x' })); if (art === 'zurueck') await g.run(g.e.actionReturnHeroControl(0, 0)); await g.settle();
      const sicht = [0, 1].map(p => g.state[p].players[0].supportZones[0][0][0]);
      g.on(/Bakhm/, ['hero-1-1'], { kind: 'target', always: true }); await g.phase(3); const ok = await g.play(spieler, 'Bird', { hero: 1 - spieler, slot: 1 });
      const j = g.e.cardInstances.find(c => c.name === 'Afflicted Vermin'); r.push([art, spieler, ok, sicht, g.find(/Afflicted Vermin/).map(p => p.pi), j.faceDown, g.e.kontrolleurVon(j), g.e.physicalSide(j)]); }
    return r;
  },
  // Puppets (2): sie sind an Tri Fecta/Tri Ad gebunden — wer den Hero führt (dauerhaft oder bis Zugende), führt und nutzt die Tokens, legt Tri Ad auf und nimmt sie zurück; Schaden und Heilung gehen in den gemeinsamen Pool; bei der Rückgabe wechseln sie zurück
  puppets: async () => {
    const r = [], TF = 'Tri Fecta, the Puppet Master', TA = 'Tri Ad, the Puppet Mistress', P = ['Destructive Puppet Shishi', 'Creative Puppet Brammi', 'Preserving Puppet Vinny'];
    const wer = (g) => [0, 1, 2].map(s => { const i = g.inst(0, 0, s); return i ? g.e.kontrolleurVon(i) : null; });
    for (const art of ['dauerhaft', 'Molinda', 'Golden Apple']) {
      const g = await game({ heroes: [{ name: TF, sup: P, abil: [SM] }, { name: TF, sup: P }] }, { hand: [TA, 'Golden Apple', 'Bird'], deck: ['Heal'], gold: 60, heroes: [{ name: TF, sup: P }, { abil: [SM] }] }, { active: 1, phase: 2 });
      if (art === 'dauerhaft') await klau(g, 1, 0, 0); else if (art === 'Molinda') { await g.run(g.e.actionStealHeroGefragt(1, 0, 0, { sourceName: 'x' })); await g.settle(); } else { g.on(/Golden Apple/, ['hero-0-0'], { kind: 'target' }); await g.play(1, 'Golden Apple'); }
      const a = [art, wer(g), g.e.getActivatableCreatures(1).filter(c => c.charmedOwner === 0).length]; g.on(/Brammi/, 'Heal'); a.push(await g.creature(1, 0, 1, { charmedOwner: 0 }), g.ps[1].hand.includes('Heal'), await g.creature(1, 0, 0, { charmedOwner: 0 }), await g.creature(1, 0, 1));
      await g.run(g.e.actionDealCreatureDamage({ name: 'x', owner: 0, controller: 0 }, g.inst(0, 0, 0), 70, 'other', { sourceOwner: 0 })); a.push([g.hp(0, 0), g.hp(1, 0)]);
      a.push((await g.run(g.e.performAscension(1, 0, TA, g.ps[1].hand.indexOf(TA), { heroOwner: 0 }))).success,  g.ps[0].heroes[0].name === TA, g.sup(0)[0].map(n => n.split(' ').pop()), wer(g));
      await g.settle(); await g.end(); a.push(wer(g), await g.creature(0, 0, 0), g.hp(0, 0)); r.push(a); }
    return r;
  },
  // Luck und Preserve Counter (2) bleiben bei Übernahme und Rückgabe auf ihren Zielen liegen und gehören dem, dessen Ziele sie tragen: A schützt weiter seinen Bird, B nach der Rückgabe weiter seine Heroes; erst wenn Tri Fecta/Tri Ad fällt, verschwinden sie
  counter: async () => {
    const r = [], TF = { name: 'Tri Fecta, the Puppet Master', sup: ['Destructive Puppet Shishi', 'Creative Puppet Brammi', 'Preserving Puppet Vinny'] }, TA = { name: 'Tri Ad, the Puppet Mistress', sup: ['Loving Puppet Pavi', 'Clever Puppet Saras', 'Lucky Puppet Laki'] };
    { const g = await game({ heroes: [TF, { sup: ['Bird'] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM, MA, SU] }] }, { phase: 2 });
      await g.creature(0, 0, 2); await klau(g, 1, 0, 0); const a = [g.inst(0, 1, 0).counters.preserve, g.inst(0, 0, 0).counters.preserve]; await g.end(); await g.phase(3);
      g.on(/Fireball/, ['equip-0-1-0'], { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); r.push(a, g.find(/Vinny/).map(p => p.pi), g.sup(0)[1][0], g.inst(0, 1, 0)?.counters.preserve || 0, g.inst(0, 0, 0).counters.preserve || 0); }
    for (const tot of [0, 1]) { const g = await game({ hand: ['Fireball'], heroes: [TA, { abil: [DM, MA, SU] }] }, {}, { active: 1, phase: 2 });
      await g.run(g.e.actionStealHeroGefragt(1, 0, 0, { sourceName: 'x' })); await g.settle(); const a = [await g.creature(1, 0, 2, { charmedOwner: 0 })]; await g.end(); a.push(g.ps[1].heroes[0]._luckCounter || 0, g.ps[0].heroes[0]._luckCounter || 0);
      if (tot) { await g.run(g.e.actionDefeatHero({ name: 'x', owner: 1 }, g.ps[0].heroes[0], {})); await g.settle(); }
      await g.phase(3); g.on(/Fireball/, ['hero-1-0'], { kind: 'target' }); g.on(/Laki/, ['hero-1-1'], { kind: 'target' }); await g.play(0, 'Fireball', { hero: 1 }); r.push([...a, g.find(/Laki/).map(p => p.pi), g.hp(1, 0), g.hp(1, 1), g.ps[1].heroes[0]._luckCounter || 0]); }
    return r;
  },
  // Cute Hydra (3): stirbt sie unter fremder Kontrolle (dauerhaft übernommen oder geliehen), wird ihr Kontrolleur gefragt; wiederbelebt bleibt sie bei ihm, die Karte gehört weiter ihrem Besitzer
  hydra: async () => {
    const r = [], H = () => ({ hand: ['Bird', 'Archer', 'Heal', 'Heal', 'Attack'], heroes: [{ abil: [x3('Summoning Magic'), x3('Charme'), x3('Decay Magic')] }, { abil: [x3('Summoning Magic'), x3('Destruction Magic')] }] });
    for (const art of ['dauerhaft', 'leihe']) { const a = H(), b = H(); (art === 'leihe' ? a : b).heroes[0].sup = ['Cute Hydra']; const g = await game(a, b, { phase: 2 }), i = g.e.cardInstances.find(c => c.name === 'Cute Hydra');
      if (art === 'leihe') { i.controller = i.stolenBy = 1; i.stolenFromOwner = 0; } else i.originalOwner = 0;
      await g.run(g.e.actionDealCreatureDamage({ name: 'Quick Attack', owner: 0, controller: 0, heroIdx: 1 }, i, 999, 'attack', { sourceOwner: 0 })); await g.settle();
      const n = g.e.cardInstances.find(c => c.name === 'Cute Hydra' && c.zone === 'support'); r.push([art, g.find(/Cute Hydra/).map(p => p.pi), g.ps.map(p => p.hand.length), n && [g.e.physicalSide(n), g.e.kontrolleurVon(n), g.e.kartenBesitzerVon(n)]]); }
    return r;
  },
  // Deepsea-Tausch (4): es zählt nur, wer die Deepsea-Creature kontrolliert, nicht wem der Hero gehört — unter dem eigenen, dauerhaft abgegebenen Hero, unter einem nicht (mehr) geführten Gegnerhero und mit einer Leihgabe; die neue Creature liegt am selben Platz und gehorcht dem Tauschenden; umgekehrt tauscht niemand fremde Creatures unter seinem übernommenen Hero
  tiefseetausch: async () => {
    const r = [], P = 'Deepsea Pirate', B = 'Deepsea Bats';
    for (const art of ['abgegeben', 'fremder Hero', 'leihgabe', 'nur Hero']) { const dort = art === 'fremder Hero' || art === 'leihgabe' || art === 'nur Hero' ? 1 : 0;
      const g = await game({ hand: [P], heroes: [{ sup: dort ? [] : [B] }, { abil: [] }] }, { heroes: [{ sup: dort ? [B] : [] }, {}] }, { phase: 2 }), i = g.e.cardInstances.find(c => c.name === B);
      if (art === 'abgegeben') await klau(g, 1, 0, 0); if (art === 'nur Hero') await klau(g, 0, 1, 0); if (art === 'fremder Hero') { i.originalOwner = 0; g.e.markiereSeitenfremd(i, 0); } if (art === 'leihgabe') g.e.actionStealCreature(0, i, { sourceName: 'x' });
      await g.settle(); const ziele = (g.state[0].bouncePlacementTargets || {})[P]; const ok = await g.play(0, P, { hero: 0, slot: 0, ...(dort ? { charmedOwner: 1 } : {}) }); const n = g.e.cardInstances.find(c => c.name === P && c.zone === 'support');
      r.push([art, ziele, ok, g.ps[0].hand.filter(c => /Deepsea/.test(c)), n && [g.e.physicalSide(n), n.heroIdx, n.zoneSlot, g.e.kontrolleurVon(n)], g.gs.currentPhase, g.inv.length]); }
    return r;
  },
  // Dark Deepsea God (4) steigt ebenso heldenunabhängig aus jeder Zone auf, die sein Tribut leert: unter dem dauerhaft abgegebenen eigenen Hero und unter einem fremden
  tiefseegott: async () => {
    const r = [], D = 'Dark Deepsea God', W = 'Deepsea Werewolf';
    for (const seite of [0, 1]) { const S = { heroes: [{ sup: [W, W] }, {}] }, g = await game({ hand: [D], ...(seite ? {} : S) }, seite ? S : {}, { phase: 3 });
      if (seite) g.e.cardInstances.filter(c => c.name === W).forEach(i => { i.originalOwner = 0; g.e.markiereSeitenfremd(i, 0); }); else await klau(g, 1, 0, 0);
      await g.settle(); g.on(/Tribute/, [`equip-${seite}-0-0`, `equip-${seite}-0-1`], { kind: 'target' }); const ziele = (g.state[0].bouncePlacementTargets || {})[D]?.length || 0, ok = await g.play(0, D, { hero: 0, slot: 0, ...(seite ? { charmedOwner: 1 } : {}) });
      const n = g.e.cardInstances.find(c => c.name === D && c.zone === 'support'); r.push([seite, ziele, ok, g.ps[0].hand, n && [g.e.physicalSide(n), n.heroIdx, g.e.kontrolleurVon(n)], g.hp(1, 1)]); }
    return r;
  },
  // Gigantisaur Raptoren (4) beschwört genau dort weiter, wo der Hero denselben aktuellen Kontrolleur hat wie er: auch in die Zonen eines übernommenen Gegnerheroes, nicht in die eines abgegebenen eigenen
  raptoren: async () => {
    const r = [], R = 'Gigantisaur Raptoren', A = 'Gigantisaur Ankylos';
    for (const [art, karte] of [['uebernommen', A], ['geliehen', A], ['abgegeben', A]]) {
      const g = await game({ hand: [R, karte, 'Bird', 'Archer'], heroes: [{ abil: [SM] }, art === 'abgegeben' ? { abil: [SM, x3('Wisdom')] } : { hp: 0, maxHp: 400 }, { hp: 0, maxHp: 400 }] }, { heroes: [{ abil: [SM, x3('Wisdom')] }, {}] }, { phase: 3 });
      if (art === 'geliehen') await g.run(g.e.actionStealHeroGefragt(0, 1, 0, { sourceName: 'x' })); else await klau(g, art === 'abgegeben' ? 1 : 0, art === 'abgegeben' ? 0 : 1, art === 'abgegeben' ? 1 : 0); await g.settle();
      g.on(/Raptoren/, karte, { kind: 'pickHandCard' });
      const ok = await g.play(0, R, { hero: 0, slot: 0 }), n = g.e.cardInstances.find(c => c.name === karte && c.zone === 'support'); r.push([art, ok, n && [g.e.physicalSide(n), n.heroIdx, g.e.kontrolleurVon(n)], g.ps[0].hand.includes(karte)]); }
    return r;
  },
  // Ein Artifact, das ein Effekt SPIELT (5: Experimentation, Sky Archeologist, Deepsea Treasure, Dajan, Backpack, Swagdri), folgt den Einschränkungen des Equips wie von der Hand: ungebunden auch an Gegner-Heroes, „a Hero you control" nur an eigene
  gratisEquip: async () => {
    const r = [], frei = 'Diver Helmet', eigen = 'Bow of the Hunt Goddess', S = (d, x = {}) => ({ deck: [d], gold: 60, ...x });
    for (const [k, mitGegner] of [[frei, true], [eigen, false]]) {
      const lauf = async (name, seite, tun, kind = 'zonePick') => { const g = await game(seite, { heroes: [{}] }, { phase: 2 }); let z = null;
        g.on(kind === 'zonePick' ? /./ : /Equip /, (ep) => { const l = kind === 'zonePick' ? ep.zones : ep.validTargets; z = [...new Set(l.map(t => t.owner ?? 0))]; const t = l.filter(t => (t.owner ?? 0) === (mitGegner ? 1 : 0))[0]; return !t ? { cancelled: true } : kind === 'zonePick' ? { owner: t.owner, heroIdx: t.heroIdx, slotIdx: t.slotIdx } : [t.id]; }, { kind });
        await tun(g); const i = g.e.cardInstances.find(c => c.name === k && c.zone === 'support'); r.push([name, k, z, i && [g.e.physicalSide(i), g.e.kartenBesitzerVon(i), g.e.effektiveSeiten(i).controller]]); };
      await lauf('Experimentation', S(k, { hand: ['Experimentation'], heroes: [{ abil: [MA] }] }), (g) => g.play(0, 'Experimentation', { hero: 0 }));
      await lauf('Sky Archeologist', S(k, { heroes: [{ sup: ['Sky Archeologist'] }] }), (g) => g.creature(0, 0, 0));
      await lauf('Deepsea Treasure', S(k, { hand: ['Deepsea Treasure'], heroes: [{ abil: [MA, SU] }] }), async (g) => { await g.phase(3); g.on(/Deepsea Treasure/, k, { kind: 'cardGallery' }); await g.play(0, 'Deepsea Treasure', { hero: 0 }); });
      await lauf('Backpack', S(k, { hand: ["Treasure Hunter's Backpack"] }), (g) => { g.on(/Backpack/, k, { kind: 'cardGallery' }); return g.play(0, "Treasure Hunter's Backpack"); }, 'target');
      await lauf('Dajan', S(k, { heroes: [{ name: 'Legendary Explorer Dajan' }] }), async (g) => { await g.phase(3); g.on(/Dajan/, k, { kind: 'cardGallery' }); await g.heroFx(0, 0); }, 'target');
    }
    return r;
  },
  // Alliance (6): leitet Cybug LOCUST das Anlegen auf seinen Hero um, wählt dessen Spieler den Partner neu, unter den Heroes seines Gegners; das Bündnis gilt dann für dieses Paar
  buendnis: async () => {
    const r = [];
    for (const um of [0, 1]) { const g = await game({ hand: ['Alliance'], heroes: [{ abil: [KF] }, {}] }, { hand: um ? ["Treasure Hunter's Backpack"] : [], heroes: [{ abil: [SM], sur: 'Cybug LOCUST' }, {}] }, { phase: 3 });
      let z; g.on(/Alliance/, (ep) => { z = [ep.ownerIdx, ep.validTargets.map(t => t.id)]; return [ep.validTargets[1].id]; }, { kind: 'target' }); if (!um) g.on(/LOCUST/, 'no', { always: true });
      await g.play(0, 'Alliance', { hero: 0 }); const i = g.e.cardInstances.find(c => c.name === 'Alliance' && c.zone === 'support');
      const verbot = (o, h, co, ch) => g.e.heroBlocksTargeting(o, h, { chooserIdx: co, chooserHeroIdx: ch, sourceData: { cardType: 'Attack' }, cardName: 'Quick Attack' });
      r.push([um, z, g.e.physicalSide(i), i.heroIdx, [i.counters.allyOwner, i.counters.allyHeroIdx], !!verbot(0, 1, 1, 0), !!verbot(1, 0, 0, 1), !!verbot(1, 1, 0, 0)]); }
    return r;
  },
  // Puppets sind keine Creatures (14): auf die Aktivierung eines Puppets reagieren Spearman, Assault for Teocuilatl, Gigantisaur Skull, Dark Deal und Idej Projector nicht, auf die einer Creature weiterhin schon
  puppetStumm: async () => {
    const r = [], TF = 'Tri Fecta, the Puppet Master', P = ['Destructive Puppet Shishi', 'Creative Puppet Brammi', 'Preserving Puppet Vinny'];
    const G = { Spearman: { heroes: [{ sup: ['Spearman'] }] }, Assault: { heroes: [{ abil: [KF], sup: ['Bird', 'Bird', 'Bird'], sur: 'Assault for Teocuilatl' }] }, Skull: { hand: ['Gigantisaur Skull'], gold: 50 }, 'Dark Deal': { hand: ['Dark Deal'], heroes: [{ abil: [DE, MA] }] },
      Projector: { hand: ['Idej Projector', 'Idej Projection'], gold: 50, heroes: [{ name: 'Idej Lord Daiyo' }] } };
    for (const [k, gegner] of Object.entries(G)) { const z = [k];
      for (const pup of [1, 0]) { const g = await game({ hand: ['Bird', 'Heal'], gold: 40, heroes: [pup ? { name: TF, sup: P } : { sup: ['', 'Gigantisaur Ankylos'] }] }, gegner, { phase: 2 });
        const ok = await g.creature(0, 0, pup ? 0 : 1); z.push(ok, [...new Set(g.prompts.filter(p => p.pi === 1 && p.title?.includes(k)).map(p => p.title))]); }
      r.push(z); }
    return r;
  },
  // Abstieg (17): die HP sinken immer um die Differenz der gedruckten HP (mindestens 1 bleibt), auch wenn ein verwandelter Shapeshifter zum Throne Robber aufgestiegen ist; nur Night, deren Aufstieg die HP nicht ändert, behält sie auch beim Abstieg, beliebig oft
  abstieg: async () => {
    const r = [], K = 'Legendary Explorer Dajan', KM = 'Dajan, Conqueror of the Treasure Cave', N = 'Night, the Herald of Chess', AU = 'Audience with a hostile King';
    const auf = async (g, name) => { g.give(0, name); await g.run(g.e.performAscension(0, 0, name, g.ps[0].hand.indexOf(name), { skipCondition: true })); await g.settle(); }, st = (g) => { const h = g.ps[0].heroes[0]; return [h.hp, h.maxHp]; };
    const ab = async (g) => { g.ps[0].heroes[0].hp -= 100; await g.run(g.e.performDescend(0, 0, {})); await g.settle(); return st(g); };
    { const g = await game({ heroes: [K] }, {}, { phase: 2 }); await auf(g, KM); r.push([K, st(g), await ab(g)]); await auf(g, KM); g.ps[0].heroes[0].hp = 50; await g.run(g.e.performDescend(0, 0, {})); r.push(st(g)); }
    { const g = await game({ heroes: ['???, the Shapeshifter'], deck: ['Santa Klaus'] }, {}, { phase: 2 }); g.on(/Shapeshifter/, 'Santa Klaus'); await g.heroFx(0, 0); const a = [g.ps[0].heroes[0].name, st(g)]; await auf(g, '???, the Throne Robber'); r.push([...a, st(g), await ab(g)]); }
    { const g = await game({ heroes: [N, K, 'Santa Klaus'] }, {}, { first: true, phase: 2 }); const h = g.ps[0].heroes[0], a = [h.name, st(g)]; await auf(g, KM); a.push(st(g), await ab(g), h.gainedEffectNames); await auf(g, KM); a.push(st(g), await ab(g)); r.push(a); }
    return r;
  },
  // Pseudonia unter einer aufgelegten Form (20): alles Aufgenommene ist ersetzt und ruht, der Zähler auch; nach „Transform back" ist beides wieder da. Ebenso ruht unter True Form, was ein Hero über Dangerous Knowledge gewonnen hat
  pseudonia: async () => {
    const r = [], P = 'Pseudonia, the Skill Devourer', L = 'Siphem, the Deepsea Demon', F = 'Gon, the Frostbringer';
    const traeger = (g) => g.e.cardInstances.filter(c => c.counters?._gainedEffectOnly).map(c => c.name), st = (g) => { const h = g.ps[0].heroes[0]; return [h.name, [...(h.gainedEffectNames || [])], traeger(g), (h._pseudoniaAbsorbiert || []).length, g.e.getActiveHeroEffects(0).filter(e => e.heroIdx === 0 && e.trueFormRevert !== true).length]; };
    { const g = await game({ hand: ['True Form', F], heroes: [{ name: P, abil: [MA] }, L] }, {}, { phase: 2 }); g.on(/Pseudonia/, 'yes'); await g.run(g.e.actionDefeatHero({ name: 'x', owner: 1 }, g.ps[0].heroes[1], {})); await g.settle(); g.ps[0].heroes[0].deepseaCounters = 2; r.push(st(g));
      g.on(/^True Form/, F); await g.play(0, 'True Form', { hero: 0 }); r.push(st(g)); await g.run(g.e.performTrueFormRevert(0, 0, 0)); await g.settle(); r.push(st(g)); }
    { const g = await game({ hand: ['Dangerous Knowledge', 'True Form', F], heroes: [{ name: 'Kohta, the Silent Observer', abil: [MA, DE] }] }, { heroes: [L, { hp: 0, maxHp: 400 }, { hp: 0, maxHp: 400 }] }, { phase: 2 }); await g.play(0, 'Dangerous Knowledge', { hero: 0 }); r.push(st(g).slice(0, 3)); g.on(/^True Form/, F); await g.phase(3); await g.play(0, 'True Form', { hero: 0 }); r.push(st(g).slice(0, 3)); await g.run(g.e.performTrueFormRevert(0, 0, 0)); r.push(st(g).slice(0, 3)); }
    return r;
  },
  // „At the start of the game" (21): wer den Effekt mitten im Spiel gewinnt, holt diesen Teil sofort nach, je Hero einmal — über Dangerous Knowledge, Pseudonia, Initiation Ritual, True Form und den Shapeshifter
  startTeil: async () => {
    const r = [], H = 'Hel, the Bound Specter', K = 'Kassaran, Seer of Everything', A = 'Diver Helmet', P = 'Pseudonia, the Skill Devourer', tot = { hp: 0, maxHp: 400 };
    const regeln = (g) => { g.on(/Hel, the/, A, { always: true }); let n = 0; g.on(/Kassaran/, () => ({ cardName: ['Bird', 'Heal', 'Archer'][n++] }), { always: true, kind: 'cardNamePicker' }); return g; };
    const st = (g, i = 0) => { const h = g.ps[0].heroes[i]; return [g.sup(0)[i].filter(Boolean), h._helEffectArtifactName || null, h._kassaranDeclared || null, h.hp, g.find(/Hel, the|Kassaran/).filter(p => p.kind !== 'target').length]; };
    for (const X of [H, K]) {
      { const g = regeln(await game({ hand: ['Dangerous Knowledge'], deck: [A, A], heroes: [{ abil: [MA, DE] }] }, { heroes: [X, tot, tot] }, { phase: 2 })); await g.play(0, 'Dangerous Knowledge', { hero: 0 }); r.push(['DK', st(g)]); await g.end(); r.push(st(g)); }
      { const g = regeln(await game({ deck: [A], heroes: [P, X] }, {}, { phase: 2 })); g.on(/Pseudonia/, 'yes'); await g.run(g.e.actionDefeatHero({ name: 'x', owner: 1 }, g.ps[0].heroes[1], {})); await g.settle(); r.push(['Pseudonia', st(g)]); }
      { const g = regeln(await game({ hand: ['Initiation Ritual'], gold: 60, deck: [A], heroes: [{}, { name: X, ...tot }, { name: null }] }, {}, { phase: 2 })); await g.play(0, 'Initiation Ritual', { ids: ['hero-0-1'] }); r.push(['Ritual', st(g)]); }
      { const g = regeln(await game({ hand: ['True Form', X], deck: [A, A], heroes: [{ abil: [MA] }] }, {}, { phase: 2 })); g.on(/^True Form/, X); await g.play(0, 'True Form', { hero: 0 }); r.push(['True Form', g.ps[0].heroes[0].name === X, st(g)]); }
      { const g = regeln(await game({ deck: [X, A], heroes: ['???, the Shapeshifter'] }, {}, { phase: 2 })); g.on(/Shapeshifter/, X); await g.heroFx(0, 0); r.push(['???', g.ps[0].heroes[0].name === X, st(g)]); }
    }
    return r;
  },
  // Night löscht Hel, Sid und Kassaran (21): ihr Start-Teil läuft nicht noch einmal, Hels Artifact wandert mit zu Night (halbiert dort Schaden), Night erbt Kassarans Namen und Sids Karten; Tri Fecta über True Form bringt seine Puppets mit, mit der Form gehen sie wieder, ohne dass der Hero fällt
  startTeilNight: async () => {
    const r = [], N = 'Night, the Herald of Chess', T = 'Tri Fecta, the Puppet Master', A = 'Diver Helmet';
    const nacht = async (a, b, m) => {
      const g = await game({ hand: ['Archer'], heroes: [N, a, b] }, {}, { phase: 2 }), h = g.ps[0].heroes;
      g.on(/^Hel, the/, A, { always: true }); g.on(/^Sid/, ['Quick Attack'], { always: true }); g.on(/^Kassaran/, () => ({ cardName: ['Bird', 'Heal', 'Archer'][(h[1]._k = (h[1]._k || 0) + 1) - 1] }), { always: true, kind: 'cardNamePicker' });
      g.ps[0].mainDeck.push(A); await g.run(g.e.runHooks('onBeforeHandDraw', {})); await g.settle(); const z = () => g.prompts.filter(p => /^(Hel|Sid|Kass)/.test(p.title || '')).length, vor = z();
      g.on(/^Night/, 'yes'); h[0]._nightFirstTurn = g.gs.turn; await g.run(g.e.runHooks('onTurnStart', { activePlayer: 0, isMyTurn: true })); await g.settle();
      return [h.map(x => x.name), vor, z() - vor, ...m(g, h[0])];
    };
    r.push(await nacht('Hel, the Bound Specter', 'Kassaran, Seer of Everything', (g, n) => [n._helEffectArtifactName, n._kassaranDeclared, g.ps[0].discardPile.includes(A), g.sup(0), n.maxHp]));
    { const g = await game({ heroes: [N, 'Hel, the Bound Specter', 'Santa Klaus'] }, {}, { phase: 2 }), h = g.ps[0].heroes; g.on(/^Hel, the/, A, { always: true }); g.ps[0].mainDeck.push(A); await g.run(g.e.runHooks('onBeforeHandDraw', {})); await g.settle(); g.on(/^Night/, 'yes');
      h[0]._nightFirstTurn = g.gs.turn; await g.run(g.e.runHooks('onTurnStart', { activePlayer: 0, isMyTurn: true })); await g.settle(); const vor = h[0].hp; await g.run(g.e.actionDealDamage({ name: 'x', owner: 1, heroIdx: 0 }, h[0], 101, 'other')); const schaden = vor - h[0].hp; await g.end();
      r.push([schaden, h[0].hp > 0, g.sup(0)[0], g.ps[0].discardPile.includes(A)]); }
    r.push(await nacht('Sid, the King of Thieves', 'Santa Klaus', (g) => [g.ps[0].hand, g.ps[0]._handLevelOffsetHeroFilter]));
    { const g = await game({ hand: ['True Form', T], heroes: [{ abil: [MA] }] }, {}, { phase: 2 }), h = g.ps[0].heroes[0]; g.on(/^True Form/, T); await g.play(0, 'True Form', { hero: 0 }); r.push([h.name, g.sup(0)[0], h.hp]); await g.run(g.e.performTrueFormRevert(0, 0, 0)); await g.settle(); r.push([h.name, g.sup(0)[0], h.hp]); }
    return r;
  },
  // Cooldin (34): solange er keine Action ausführen darf (Bound, Plant Golem, Divine Gift of Skill, Backpack, spielerweite Aktionssperre), ist sein Effekt ausgegraut und der Server lehnt ab; sonst spielt er die Area
  cooldin: async () => {
    const r = [], C = 'Cooldin, King of Coolness', A = 'Deepsea Castle';
    for (const [n, w] of [['frei', {}], ['Bound', { st: { bound: { duration: 1 } } }], ['Plant Golem', { sup: ['Plant Golem'] }], ['Gift of Skill', { mut: (g, h) => { h._skillLockTurn = g.gs.turn; } }], ['Backpack', { mut: (g, h) => { h._actionLockedTurn = g.gs.turn; } }], ['Spielersperre', { mut: (g) => { g.ps[0].actionLocked = true; } }]]) {
      const g = await game({ hand: [A, w.play].filter(Boolean), gold: 40, heroes: [{ name: C, st: w.st, sup: w.sup, abil: [x3('Charme')] }, { abil: [MA, x3('Fighting')] }] }, {}, { phase: 2 }), h = g.ps[0].heroes[0];
      if (w.mut) w.mut(g, h);
      const ok = w.play ? await g.play(0, w.play) : null;
      const an = g.e.getActiveHeroEffects(0).find(x => x.heroIdx === 0); g.on(/Cooldin/, A); await g.heroFx(0, 0);
      r.push([n, ok, !!an && an.canActivate !== false, g.gs.areaZones[0], g.ps[0].hand.includes(A)]);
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
