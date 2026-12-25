'use strict';
// Hilfsprozess zu `abschluss-s.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Ricochet: verschwindet ein Ziel vor seinem Schaden (Chasing the Legend, vorher besiegt), bricht die Kette ab — die übrigen Sprünge treffen nicht und werden nicht gezeigt
  ricochetBricht: async () => {
    const r = [];
    for (const [jagd, tot] of [[0, 0], [1, 0], [0, 1]]) {
      const g = await game({ hand: ['Ricochet'], heroes: [{ atk: 80, abil: [KF] }, {}, {}] }, { hand: jagd ? ['Chasing the Legend'] : [], heroes: [{ abil: [SM], sup: [BIRD] }, {}, {}] }, { phase: 3 });
      const wahl = [['hero-1-0', 'equip-1-0-0', 'hero-1-1', 'hero-1-2'], ['hero-0-0', 'hero-0-1', 'hero-0-2']], n = [0, 0], v = g.ps.map(p => p.heroes.map(h => h.hp));
      g.on(/^Ricochet \|/, (pt) => { const o = pt.ownerIdx; return [wahl[o][n[o]++]]; }, { kind: 'target', always: true });
      if (tot) { const alt = g.e.trefferAlsWahl; g.e.trefferAlsWahl = async function (z, ...a) { if (z.id === 'equip-1-0-0' && g.inst(1, 0, 0)) await this.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(1, 0, 0)); return alt.call(this, z, ...a); }; }
      await g.play(0, 'Ricochet', { hero: 0 });
      r.push([g.ps.map((p, i) => p.heroes.map((h, k) => v[i][k] - h.hp)), g.hp(1, 0, 0), g.ps[1].hand.includes(BIRD), g.events[0].filter(e => e[0] === 'play_projectile_animation').length]);
    }
    return r;
  },
  // Stirbt der Angreifer am Rückschaden seines eigenen Treffers oder friert ihn das Ziel dabei ein, gelten seine Treffer-Effekte trotzdem (Stand vor dem Treffer), auch die seiner Ausrüstung, die schon in der Ablage liegt; Nieht zieht, schlägt aber nicht nach, und Andras, Bartas, Grisgar schlagen tot kein zweites Mal
  trefferTrotzRueckschlag: async () => {
    const r = [];
    for (const [n, k, x] of [['Reiza, the Chief Tormentor', 'Quick Attack', {}], ['Nieht, the Blitz Blade', 'Quick Attack', { hand: ['Quick Attack'] }], ['Andras, the Human Weapon', 'Quick Attack', {}], ['Bomb Berserker Bartas', 'Burning Finger', {}], ['Grisgar, Emissary of the Demon Lord', 'Icebolt', {}],
      ['Güldefaber, the King of Dwarfs', 'Quick Attack', {}], ['Santa Klaus', 'Quick Attack', { hand: [BIRD, BIRD] }], ['Arthor, the King of Blackport', 'Icebolt', {}], ["Zsos'Ssar, the Serpent Warlord", 'Icebolt', {}], ['Klaus, the Cult Leader', 'Icebolt', { hand: [BIRD] }],
      ['Blade of the Frostbringer', 'Quick Attack', { e: 1 }], ['Earth-Shattering Hammer, Relic of Deri', 'Quick Attack', { e: 1 }], ['The White Eye', 'Icebolt', { e: 1 }], ['Idej Sword - Onima', 'Quick Attack', { e: 1, held: 'Idej Lord Todugawin' }], ["The Brewer's Blade", 'Quick Attack', { e: 1 }], ['Hat of Madness', 'Quick Attack', { e: 1, hand: [BIRD] }], ['Whale Race Boat', 'Quick Attack', { e: 1 }]]) {
      const z = [];
      for (const w of ['Shield of Death', 'Heart of Ice']) {   // Shield of Death statt Fireshield: ein Frozen/Stunned Hero spielt keine Reaction mehr (Entscheidung 81)
        const eis = w === 'Heart of Ice', g = await game({ hand: [k, ...(x.hand || [])], potions: ['Acid Vial'], gold: 10, heroes: [{ name: x.e ? x.held || 'Zamorin, the Spice Rajah' : n, hp: eis ? 300 : 10, maxHp: 300, atk: 60, abil: [KF, DE, DM], sup: [x.e ? n : ''] }, {}, {}] },
          { hand: [BIRD, BIRD, BIRD], heroes: [{ abil: [DM, DE], sup: [w] }, {}, {}] }, { phase: 3 });
        g.on(new RegExp('^' + k + ' \\|'), ['hero-1-0'], { kind: 'target' }); g.on(/Shield of Death/, ['hero-0-0'], { kind: 'target' }); const v = [g.ps[0].hand.length, g.ps[0].gold]; await g.play(0, k, { hero: 0 });
        z.push([g.hp(0, 0) > 0 ? Object.keys(g.ps[0].heroes[0].statuses).join() : 'tot', g.ps[0].hand.length - v[0], g.ps[0].gold - v[1], g.ps[1].hand.length, g.ps[1].heroes.map(h => h.maxHp - h.hp).join(), Object.keys(g.ps[1].heroes[0].statuses).join(), g.sup(0)[0][eis ? 1 : 0], g.sup(1)[0][0], g.ps[1].abilityZones[0].flat().length, g.ps[0].heroes[1].statuses.poisoned?.stacks || 0].join('|'));
      }
      r.push([n, ...z]);
    }
    return r;
  },
  // Trifft eine Attack mehrere Ziele nacheinander und wird der Angreifer schon vom ersten betäubt (Salt Grappler), gelten Devlin, Null, Blade of the Swamp Witch und The Hands of Big Gwen auch für die übrigen Treffer dieser Attack
  mehrereTreffer: async () => {
    const r = [];
    for (const [n, e] of [['Devlin, the Masked Butcher', 0], ['Null, the Mage Slayer', 0], ['Blade of the Swamp Witch', 1], ['The Hands of Big Gwen', 1]]) {
      const g = await game({ hand: ['Ricochet'], discard: ['Heal'], heroes: [{ name: e ? 'Zamorin, the Spice Rajah' : n, atk: 80, abil: [KF], sup: [e ? n : ''] }, {}, {}] }, { heroes: [{ sup: ['Salt Grappler'] }, {}, {}] }, { phase: 3 });
      const wahl = [['equip-1-0-0', 'hero-1-0', 'hero-1-1', 'hero-1-2'], ['hero-0-1', 'hero-0-2', 'hero-0-0']], z = [0, 0];
      g.on(/^Ricochet \|/, (pt) => [wahl[pt.ownerIdx][z[pt.ownerIdx]++]], { kind: 'target', always: true }); g.on(/Salt Grappler/, ['hero-0-0'], { kind: 'target', always: true });
      await g.play(0, 'Ricochet', { hero: 0 }); r.push([n, Object.keys(g.ps[0].heroes[0].statuses), g.ps[1].heroes.map(h => Object.keys(h.statuses).join()), g.ps[0].hand]);
    }
    return r;
  },
  // Fällt der Angreifer am Rückschaden, friert Elixir of Cold das getroffene Ziel trotzdem ein, und Arthor mit The White Eye (schon wieder auf der Hand) lässt weiter 2 + 1 Karten abwerfen
  elixirUndArthor: async () => {
    const r = [];
    { const g = await game({ hand: ['Quick Attack'], heroes: [{ hp: 20, maxHp: 300, atk: 60, abil: [KF] }, {}, {}] }, { heroes: [{ sup: ['Shield of Death'] }, {}, {}] }, { phase: 3 }); (g.ps[0].heroes[0].buffs ||= {}).cold_strike = {};
      g.on(/Quick Attack/, ['hero-1-0'], { kind: 'target' }); g.on(/Shield of Death/, ['hero-0-0'], { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([g.hp(0, 0), Object.keys(g.ps[1].heroes[0].statuses)]); }
    { const g = await game({ hand: ['Icebolt'], heroes: [{ name: 'Arthor, the King of Blackport', hp: 20, maxHp: 300, abil: [DE], sup: ['The White Eye'] }, {}, {}] }, { hand: [BIRD, BIRD, BIRD, BIRD], heroes: [{ abil: [DM], sup: ['Shield of Death'] }, {}, {}] }, { phase: 3 });
      g.on(/Icebolt/, ['hero-1-0'], { kind: 'target' }); g.on(/Shield of Death/, ['hero-0-0'], { kind: 'target' }); await g.play(0, 'Icebolt', { hero: 0 }); r.push([g.hp(0, 0), g.ps[1].hand.length, g.ps[0].hand.includes('The White Eye')]); }
    return r;
  },
  // Verschwindet das Ziel vor dem Schaden (Chasing the Legend, Racket Arrow, Bomb Arrow), war es kein Treffer: Nieht zieht nicht, Big Gwen holt nichts, The White Eye fragt nicht; Firework Cannon („trifft kein anderes Ziel") zündet dafür
  zielWeg: async () => {
    const r = [];
    for (const [n, k, w] of [['', 'Quick Attack', ''], ['', 'Quick Attack', 'Chasing the Legend'], ['', 'Quick Attack', 'Racket Arrow'], ['', 'Rocket Fist', 'Bomb Arrow'], ['', 'Heavy Hit', 'Chasing the Legend'], ['The White Eye', 'Icebolt', ''], ['The White Eye', 'Icebolt', 'Chasing the Legend'], ['Firework Cannon', 'Quick Attack', ''], ['Firework Cannon', 'Quick Attack', 'Chasing the Legend']]) {
      const pfeil = /Arrow/.test(w), g = await game({ hand: [k, ...(pfeil ? [w] : [])], gold: 40, discard: ['Heal'], heroes: [{ name: n ? 'Zamorin, the Spice Rajah' : 'Nieht, the Blitz Blade', atk: 60, abil: [KF, DE, MA], sup: [n || 'The Hands of Big Gwen'] }, {}, {}] }, { hand: w && !pfeil ? [w, 'Heal'] : ['Heal'], heroes: [{ abil: [SM], sup: ['Loyal Rottweiler'] }, {}, {}] }, { phase: 3 });
      g.on(/Arrow \|/, ['equip-1-0-0'], { kind: 'target' }); g.on(new RegExp('^' + k + ' \\|'), ['equip-1-0-0'], { kind: 'target' });
      await g.play(0, k, { hero: 0 }); r.push([n, k, w, g.sup(1)[0][0], g.log(/nieht_blitz_draw/).length, zahl(g, /Big Gwen/), zahl(g, /^The White Eye/), zahl(g, /Firework Cannon/)]);
    }
    return r;
  },
  // „Schaden und Freeze/Stun/Negate": der Status gilt vor dem Schadens-Auslöser der getroffenen Creature — Salt Shark, Stegon und Mut-Ant Soldier lösen dann nicht aus; ein reiner Schadenstreffer löst sie weiter aus, ein tödlicher auch
  statusZuerst: async () => {
    const r = [], KARTEN = [['Quick Attack'], ['Heavy Hit'], ['Ferocious Tiger Kick'], ['Icebolt'], ['Forbidden Zone'], ['Quick Attack', 'Reiza, the Chief Tormentor'], ['Quick Attack', 'Null, the Mage Slayer'], ['Quick Attack', 0, 'Blade of the Frostbringer'], ['', 0, 'Neurotoxic Mut-Ant']];
    for (const z of ['Salt Shark', 'Gigantisaur Stegon', 'Mut-Ant Soldier']) for (const [k, held, sup] of KARTEN) {
      const g = await game({ hand: k ? [k] : [], heroes: [{ name: held || 'Zamorin, the Spice Rajah', atk: 50, abil: [KF, DE, k === 'Forbidden Zone' ? DE : MA], sup: [sup || ''] }, {}, {}] }, { hand: [BIRD, BIRD], heroes: [{ abil: [KF], sup: [z] }, {}, {}] }, { phase: k ? 3 : 2 }); const i = g.inst(1, 0, 0); i.counters.currentHp = i.counters.maxHp = 300;
      g.on(/./, (pt) => pt.ownerIdx === 0 ? ['equip-1-0-0'] : ['hero-0-1'], { kind: 'target', always: true }); if (k) await g.play(0, k, { hero: 0 }); else await g.creature(0, 0, 0);
      r.push([z, held || sup || k, i.counters.currentHp, ['frozen', 'stunned', 'negated', 'poisoned'].filter(s => i.counters[s]).join(), g.prompts.filter(p => p.pi === 1).length > 0, g.hp(0, 0), g.hp(0, 1)]);
    }
    { const g = await game({ hand: ['Heavy Hit'], heroes: [{ atk: 60, abil: [KF] }, {}, {}] }, { hand: [BIRD, BIRD], heroes: [{ sup: ['Gigantisaur Stegon'] }, {}, {}] }, { phase: 3 }); g.inst(1, 0, 0).counters.currentHp = 40; g.on(/Heavy Hit/, ['equip-1-0-0'], { kind: 'target' }); await g.play(0, 'Heavy Hit', { hero: 0 }); r.push([g.sup(1)[0][0], g.hp(0, 0)]); }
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
