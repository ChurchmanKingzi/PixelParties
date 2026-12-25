'use strict';
// Hilfsprozess zu `abschluss-n14.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Verzögerte Spells (Atta, Ghostly Warning) und Kreise der Hölle: kommt der Guss nicht zustande, liegt die Karte wieder im Gelöscht-Stapel, auch neben einer zweiten Kopie
  verzoegertKopie: async () => {
    const r = [], A = 'Atta, Speaker of Desires', MG = 'Magnetic Glove';
    for (const [n, x] of [['Overcharge', { deleted: ['Overcharge'] }], ['Overcharge', { discard: ['Overcharge'] }], ['Overcharge', {}]]) {
      const g = await game({ hand: [MG], deck: [n], ...x, heroes: [{ name: A, abil: [['Magic Arts']] }] }, {}, { phase: 2 });
      g.on(/Magnetic Glove/, n, { kind: 'cardGallery' }); await g.play(0, MG); await g.end(); await g.end();
      r.push([g.ps[0].deletedPile, g.ps[0].discardPile.filter((c) => c === n).length]);
    }
    const g = await game({ hand: ['Overcharge'], deleted: ['Overcharge'], deck: ['Smug Coin', 'Club of Gobbo'], heroes: [{ abil: [MA], sup: ['Wanted Poster'] }] }, { hand: ['Ghostly Warning'], heroes: [{ abil: [MA, DE, SU] }] }, { phase: 3 });
    const ok = await g.play(0, 'Overcharge', { hero: 0 }), negiert = g.ps[0].deletedPile.length; await g.run(g.e.actionMoveCard(g.inst(0, 0, 0), 'discard', -1, -1, {}));
    await g.end(); await g.end(); await g.end(); r.push([ok, negiert, g.ps[0].deletedPile]);
    return r;
  },
  // Verzögerte Spells achten ihre eigene Bedingung: Outbreak nur mit einem angeschlagenen Hero, Betrayal zahlt nichts ohne mögliches Ziel
  verzoegertBedingung: async () => {
    const r = [], A = 'Atta, Speaker of Desires', MG = 'Magnetic Glove';
    for (const [n, st, sup] of [['Outbreak', {}, []], ['Outbreak', { burned: { appliedTurn: 4, appliedBy: 1 } }, []], ['Betrayal', {}, []], ['Betrayal', {}, [BIRD]]]) {
      const g = await game({ gold: 20, hand: [MG], deck: [n], heroes: [{ name: A, abil: [['Magic Arts'], Array(3).fill('Destruction Magic')], st }] }, { gold: 0, heroes: [{ sup }] }, { phase: 2 });
      g.on(/Magnetic Glove/, n, { kind: 'cardGallery' }); await g.play(0, MG); await g.end(); await g.end();
      r.push([n, g.hp(1, 0), g.log(/betrayal_pay/).length, g.sup(0)[0], g.ps[0].deletedPile]);
    }
    return r;
  },
  // Nomus Zusatzkarte ist ein eigener Zug durch einen Effekt, auch zum Rundenziehen: Codumbus darf sie ersetzen, Intrude negieren, Skeleton Demon reagiert
  nomuZusatz: async () => {
    const r = [], N = 'Nomu, Wanderer of Worlds', C = 'Codumbus, the Clueless Voyager', deck = ['Mimic', 'Cavalry', 'Icebolt', 'Bird', 'Beer'];
    for (const [meins, h] of [[[], [N, { name: C }]], [[], [{}, { name: C }]], [['Intrude'], [N]], [['Skeleton Demon'], [N]], [['Skeleton Demon'], [{}]]]) {
      const g = await game({ heroes: [{ sup: meins }] }, { deck, heroes: h }, { phase: 2 });
      g.on(/Codumbus/, 'action', { kind: 'optionPicker' }); g.on(/Skeleton Demon/, 'hero-1-0', { kind: 'target' }); await g.end();
      r.push([g.ps[1].hand, g.hp(1, 0), zahl(g, /Codumbus \| Make|Intrude|Skeleton Demon/)]);
    }
    return r;
  },
  // Teleport: „when this Hero performs …" gilt dem Hero, der ihn gewirkt hat, nicht dem, der jetzt auf seinem Platz steht (Güldefaber)
  teleportWirker: async () => {
    const r = [], G = 'Güldefaber, the King of Dwarfs', MA3 = Array(3).fill('Magic Arts');
    for (const heroes of [[{ name: G, abil: [MA3] }, {}], [{ abil: [MA3] }, { name: G }]]) {
      const g = await game({ gold: 0, hand: ['Teleport'], heroes }, {}, { phase: 3 }), v = g.ps[0].gold;
      g.on(/Teleport/, ['hero-0-0', 'hero-0-1'], { kind: 'target' }); await g.play(0, 'Teleport', { hero: 0 }); r.push([g.ps[0].heroes.findIndex((h) => h.name === G), g.ps[0].gold - v]);
    }
    return r;
  },
  // True Form: der Klick in der Main Phase bietet den Aktions-Effekt der Form nur an, wenn eine Action da ist — sonst geht es gleich zurück
  formMenue: async () => {
    const r = [], G = 'Güldefaber, the King of Dwarfs';
    for (const ph of [2, 3]) {
      const g = await game({ hand: ['True Form', G], heroes: [{ abil: [['Magic Arts']] }] }, {}, { phase: 2 });
      await g.play(0, 'True Form', { hero: 0 }); if (ph === 3) await g.phase(3); const v = g.prompts.length;
      const ok = await g.heroFx(0, 0); r.push([ph, ok, g.prompts.slice(v).flatMap((p) => p.ep.options.map((o) => o.label)), g.ps[0].heroes[0].name]);
    }
    return r;
  },
  // Bad Birthday Girl Cecilia: nennt der Gegner 0 Gold, bekommt sie die Karte auch unter einer Gold-Sperre (Golden Arrow)
  ceciliaNull: async () => {
    const r = [];
    for (const nennt of ['0', '5']) {
      const g = await game({ hand: ['Quick Attack', 'Golden Arrow'], heroes: [{ abil: [['Fighting']] }, { name: 'Bad Birthday Girl Cecilia' }] }, { gold: 10, heroes: [{ sup: [BIRD] }] }, { phase: 3 });
      g.on(/Cecilia/, nennt, { kind: 'optionPicker', p: 1 }); g.on(/Quick Attack/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 });
      await g.heroFx(0, 1); r.push([nennt, g.ps[0].discardPile.includes('Golden Arrow'), g.ps[0].hand.includes(BIRD), g.ps[0].gold, g.ps[1].gold]);
    }
    return r;
  },
  // Boulder in a Bottle ist EINE gespielte Karte: Luck zieht einmal, Liquid Luck sucht einmal, auch wenn die Potion zur Creature wird; Gegenprobe: vom Potion Deck gelegt (Tuscan Mystic)
  boulderEinmal: async () => {
    const r = [], B = 'Boulder in a Bottle';
    for (const w of ['Luck', 'Liquid Luck', 'Mystic']) {
      const g = await game({ hand: ['Liquid Luck'], deck: ['Mimic', 'Cavalry', BIRD], heroes: [{ abil: [['Luck']] }] }, { hand: w === 'Mystic' ? [] : [B], potions: w === 'Mystic' ? [B, 'Beer', 'Tears of Creation'].filter((n) => n !== 'Beer') : [], heroes: [{ abil: [x3('Alchemy')], sup: w === 'Mystic' ? ['Tuscan Mystic'] : [] }] }, { phase: 2 });
      g.on(/Luck/, B, { kind: 'cardNamePicker' }); await (w === 'Luck' ? g.freeAbility(0, 0, 0) : g.play(0, 'Liquid Luck')); await g.end();
      const v = g.ps[0].hand.length; g.on(/Tuscan Mystic/, B, { kind: 'cardGallery' });
      if (w === 'Mystic') await g.freeAbility(1, 0, 0); else await g.play(1, B); r.push([w, g.ps[0].hand.length - v, g.sup(0).flat().includes(B)]);
    }
    return r;
  },
  // Redirecting Aura darf auch Flächen von Creatures und Blind Destruction umlenken („would be hit by an opponent's Spell or Creature effect"): der Hero mit der Aura bleibt heil, der Nachbar bekommt beide Treffer
  auraFlaechen: async () => {
    const r = [], A = 'Redirecting Aura', SWORD = 'Legendary Sword of a Barbarian King', ziel = { heroes: [{ sup: [A, 'Bamboo Shield'] }, {}, {}] };
    const lauf = async (a, tun, b = ziel, o = { phase: 3 }) => { const g = await game(a, b, o); g.on(/Redirecting Aura \| Choose/, 'hero-1-1', { kind: 'target' }); const ok = await tun(g); return [ok, zahl(g, /Redirecting Aura .*Redirect the hit/), g.hp(1, 0), g.hp(1, 1), g.hp(1, 2)]; };
    r.push(await lauf({ heroes: [{ sup: ['Gangster Angel'] }] }, (g) => g.creature(0, 0, 0), ziel, { phase: 2 }));
    r.push(await lauf({ hand: ['The Spawn Mother'], heroes: [{ abil: [SM] }] }, (g) => g.play(0, 'The Spawn Mother', { hero: 0, slot: 0 })));
    r.push(await lauf({ hand: ['Spirit of the Barbarian Sword'], area: 'Rioting Village', heroes: [{ sup: [SWORD] }] }, (g) => g.play(0, 'Spirit of the Barbarian Sword', { hero: 0, slot: 1 })));
    r.push(await lauf({ hand: ['Blind Destruction'], heroes: [{ abil: [DM] }] }, (g) => g.play(0, 'Blind Destruction', { hero: 0 }), { heroes: [{ sup: [A, 'Vampiric Sword'] }, { sup: ['Vampiric Sword'] }, {}] }));
    r.push(await lauf({ hand: ['Dark Deepsea God'], heroes: [{ sup: ['The Root of all Presents', 'Cavalry'] }] }, (g) => g.play(0, 'Dark Deepsea God', { hero: 0, slot: 0 })));
    r.push(await lauf({ area: WOW, hand: ['Yolomungandr, Ender of Coolness'], heroes: [{ abil: [SM] }] }, async (g) => { for (const c of [BIRD, BIRD]) { g.ps[0].coolnessStack.push(c); g.e._trackCard(c, 0, 'coolnessStack'); } return g.play(0, 'Yolomungandr, Ender of Coolness', { hero: 0, slot: 0 }); }));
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
