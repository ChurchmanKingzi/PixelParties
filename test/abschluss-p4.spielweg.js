'use strict';
// Hilfsprozess zu `abschluss-p4.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Heal, Healing Melody, Healing Potion, Magic Cobalt und Skeleton Healer sind grau, solange es kein legales Heilziel gibt: volle HP sind keins — außer die Heilung wird dort zu Schaden (Overheal Shock, Inverted Centaur) oder Nao heilt darüber hinaus
  heilZiele: async () => {
    const r = [], OS = 'Overheal Shock', IC = 'Inverted Centaur', NAO = 'Nao, the Barrier Priestess';
    const K = ['Heal', 'Healing Melody', 'Healing Potion', 'Magic Cobalt'];
    for (const [k, a, b] of [['voll', {}, {}], ['verletzt', { h: { hp: 200, maxHp: 400 } }, {}], ['Overheal Shock', {}, { sup: [OS], st: { healReversed: { source: OS, appliedBy: 0 } } }], ['Centaur drüben', {}, { sup: [IC] }], ['Nao', { name: NAO }, {}]]) {
      const z = [k];
      for (const karte of K) { const g = await game({ hand: [karte], heroes: [{ name: a.name, abil: [SU] }, a.h || {}] }, { heroes: [{ sup: b.sup, st: b.st }] }, { phase: 3 }); if (a.name) { await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); await g.settle(); } if (karte.includes(' P') || karte.includes('Co')) await g.phase(4);
        let ids = null; g.on(/./, (pt) => { ids = pt.validTargets.filter(t => !t.ineligible).map(t => t.id.replace('hero-', '').replace('equip-', 'c')); return null; }, { kind: 'target', always: true });
        g.on(/Healing Melody/, 'no', { kind: 'confirm' }); await g.play(0, karte, { hero: 0 }); z.push(ids || (g.find(/Healing Melody/).length ? 'spielbar' : 'grau')); }
      const g = await game({ heroes: [{ sup: ['Skeleton Healer'] }, a.h || {}] }, { heroes: [{ sup: b.sup, st: b.st }] }, { phase: 2 }); const ok = await g.creature(0, 0, 0); z.push(!!ok); r.push(z);
    }
    return r;
  },
  // Heal auf einen Hero mit vollen HP: unter Overheal Shock nimmt er 300 Schaden; Slimy Slime, Shield of Life, Divine Gift of The Light und Tarleinn fragen nicht mehr, wenn es kein legales Ziel gibt
  heilungFragt: async () => {
    const r = [], OS = 'Overheal Shock';
    let g = await game({ hand: ['Heal'], heroes: [{ abil: [SU] }] }, { heroes: [{ sup: [OS], st: { healReversed: { source: OS, appliedBy: 0 } } }] }, { phase: 3 }); let hin; g.on(/^Heal/, (pt) => { hin = pt.validTargets[0].hinweis; return [pt.validTargets[0].id]; }, { kind: 'target' });
    await g.play(0, 'Heal', { hero: 0 }); r.push([hin, g.hp(1, 0)]);
    for (const hp of [400, 300]) {
      g = await game({ hand: ['Slimy Slime'], heroes: [{ hp, maxHp: 400, abil: [SM] }] }, {}, { phase: 3 }); await g.play(0, 'Slimy Slime', { hero: 0, slot: 0 }); const z = [hp, zahl(g, /Slimy Slime \|/)];
      g = await game({ hand: ['Castling'], heroes: [{ hp, maxHp: 400, name: 'Tarleinn the Traveler', abil: [SU, DM] }] }, {}, { phase: 3 }); await g.play(0, 'Castling', { hero: 0 }); z.push(zahl(g, /Tarleinn/)); r.push(z);
    }
    return r;
  },
  // Hymn of Rebirth (und jede „revive … healing its HP completely"-Karte) zählt als Heilung: war der Hero beim Besiegen Poisoned, bleibt er unter Stinky Stables bei 1 HP; Anti Grav Trap macht Schaden daraus; Tarleinn's Floating Island zieht
  hymneHeilt: async () => {
    const r = [], ST = 'Stinky Stables', IN = "Tarleinn's Floating Island";
    const lauf = async (karte, x = {}) => { const g = await game({ hand: [karte], area: x.meine, discard: x.d, heroes: [{ abil: [MA, karte[0] === 'H' ? ['Singing', 'Singing', 'Singing'] : SU, DE], sup: x.sup }, { hp: x.leb ? 60 : 0, maxHp: 400, st: x.gift ? { poisoned: { stacks: 1, appliedBy: 1 } } : undefined }] }, { area: x.area, hand: x.hand || [], heroes: [{ sur: x.sur, sup: x.gsup, abil: [DM, DE, SU] }] }, { phase: 3 });
      if (x.leb) await g.run(g.e.actionDealDamage({ name: 'X', owner: 1, controller: 1 }, g.ps[0].heroes[1], 500, 'other')); let hin = null; g.on(/Rebirth|Reincarnation|Soul Trans/, (pt) => { hin = pt.validTargets.find(t => t.id === 'hero-0-1')?.hinweis || null; return ['hero-0-1']; }, { kind: 'target', p: 0 });
      const h = g.ps[0].hand.length; await g.play(0, karte, { hero: 0 }); r.push([karte, x.k || '', g.hp(0, 1), g.ps[0].hand.length - h + 1, hin]); return g; };
    const H = 'Hymn of Rebirth';
    await lauf(H); await lauf(H, { k: 'Stables', area: ST }); await lauf(H, { k: 'Stables, vergiftet gefallen', area: ST, leb: true, gift: true }); await lauf(H, { k: 'vergiftet gefallen, keine Stables', leb: true, gift: true });
    await lauf('Reincarnation', { k: 'Stables, vergiftet', area: ST, leb: true, gift: true }); await lauf(H, { k: 'Anti Grav Trap', sur: 'Anti Grav Trap' }); await lauf(H, { k: 'Inverted Centaur', gsup: ['Inverted Centaur'] }); await lauf(H, { k: 'Floating Island', meine: IN });
    return r;
  },
  // Cheat Chair, Trial of Coolness (Extra Life) und Elixir of Immortality heilen ebenso: unter Stinky Stables kehrt ein vergiftet besiegter Hero mit 1 HP zurück, sonst mit vollen bzw. halben HP
  rettungHeilt: async () => {
    const r = [];
    for (const gift of [0, 1]) for (const w of ['stuhl', 'trial', 'elixir']) {
      const st = gift ? { poisoned: { stacks: 1, appliedBy: 0 } } : undefined;
      const g = await game({}, { hand: w === 'stuhl' ? ['Cheat Chair'] : [], area: 'Stinky Stables', heroes: [{ hp: 60, maxHp: 400, st }, w === 'stuhl' ? null : {}, w === 'stuhl' ? null : {}] }, { phase: 3, turn: 2, mut: (g) => { if (w === 'trial') g.e.addExtraLife(g.ps[1].heroes[0], { by: 'Trial of Coolness' }); if (w === 'elixir') { g.ps[1].permanents = [{ id: 'px', name: 'Elixir of Immortality' }]; const i = g.e._trackCard('Elixir of Immortality', 1, 'permanent'); i.counters.permId = 'px'; } } });
      await g.run(g.e.actionDealDamage({ name: 'X', owner: 0, controller: 0, heroIdx: 0 }, g.ps[1].heroes[0], 300, 'other')); await g.settle(); r.push([w, !!gift, g.hp(1, 0)]);
    }
    return r;
  },
  // Charm of Balance und Stellan: es reicht, dass ein gegnerischer Effekt etwas an dem Hero tut — Status heilen (Juice, Cure, Pet Snake), ATK erhöhen (Chaorc Pyre Grill Master, Rioting Village), etwas anlegen (Overheal Shock), verbinden (Alliance, Hook-Up Haunting); auch die Wahl durch Dangerous Knowledge (Entscheidungen 143, 253)
  betroffen: async () => {
    const r = [], S = 'Stellan, the Calm Cat', brennt = { burned: { appliedBy: 0 } }, eis = { frozen: { duration: 3, appliedBy: 0 } };
    for (const [k, abil, st, fn] of [['Juice', [], brennt], ['Juice', [], eis], ['Cure', [SU], brennt], ['Pet Snake', [SM], { poisoned: { stacks: 1, appliedBy: 0 } }], ['Chaorc Pyre Grill Master', null], ['Rioting Village', [DM]], ['Overheal Shock', [SU]], ['Alliance', [KF]], ['Hook-Up Haunting', [SM]], ['Dangerous Knowledge', [DE, SU, MA]]]) {
      const z = [k];
      for (const c of [0, 1]) { const g = await game(abil ? { hand: [k], heroes: [{ abil }] } : { heroes: [{ sup: [k, BIRD] }] }, { hand: [BIRD], heroes: [{ name: c ? 'Fiona, the Princess of Blackport' : S, st, sup: c ? ['Charm of Balance'] : [] }] }, { phase: abil?.length ? 3 : 2 });
        g.on(/^Chaorc/, 'equip-0-0-1', { kind: 'target' }); g.on(/^Chaorc/, 'atk', { kind: 'optionPicker' }); g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true }); if (abil) await g.play(0, k, { hero: 0, slot: 0 }); else await g.creature(0, 0, 0);
        z.push(c ? g.inst(1, 0, 0)?.counters.balance || 0 : g.find(/Stellan.*to summon/).length); }
      r.push(z);
    }
    return r;
  },
  // Eigene Karten zählen nicht; Castling darf auf den ATK-Zuwachs des Grill Masters antworten; übernimmt der Gegner Stellan (Golden Apple), platziert der bisherige Kontrolleur; ein Mummy Token löst ihn aus, bevor er ihn stumm macht
  betroffenRand: async () => {
    const r = [], S = 'Stellan, the Calm Cat', GM = 'Chaorc Pyre Grill Master', platz = (g) => g.on(/Stellan/, [BIRD], { kind: 'cardGalleryMulti' });
    let g = await game({ hand: ['Juice', BIRD], heroes: [{ name: S, st: { burned: { appliedBy: 1 } } }, { sup: ['Charm of Balance'], st: { burned: { appliedBy: 1 } } }] }, {}, { phase: 2 }); g.on(/^Juice/, ['hero-0-1'], { kind: 'target' }); await g.play(0, 'Juice'); r.push(['eigen', zahl(g, /Stellan/), g.inst(0, 1, 0).counters.balance || 0]);
    g = await game({ heroes: [{ sup: [GM, BIRD] }] }, { hand: ['Pawn of Kings [W]'], heroes: [{ atk: 50, sup: ['Castling'] }, { atk: 50 }] }, { phase: 2 }); g.on(/^Chaorc/, 'equip-0-0-1', { kind: 'target' }); g.on(/^Chaorc/, 'atk', { kind: 'optionPicker' }); await g.creature(0, 0, 0); r.push(['Castling', zahl(g, /^Castling/) > 0, g.ps[1].heroes.slice(0, 2).map(h => h.atk)]);
    g = await game({ hand: ['Golden Apple'], gold: 30 }, { hand: [BIRD], heroes: [{ name: S }] }, { phase: 2 }); platz(g); g.on(/Golden Apple/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Golden Apple'); r.push(['Golden Apple', g.find(/Stellan/).map(p => p.pi), g.sup(1)[0], g.inst(1, 0, 0)?.controller, g.e.heroSideOf(1, g.ps[1].heroes[0])]);
    g = await game({ heroes: [{ sup: ['Mummy Token'] }] }, { hand: [BIRD], heroes: [{ name: S }] }, { phase: 2 }); platz(g); g.on(/Mummy/, ['hero-1-0'], { kind: 'target' }); await g.heroFx(0, 0); r.push(['Mummy Token', zahl(g, /Stellan/), g.sup(1)[0]]);
    return r;
  },
  // Rioting Village verdoppelt einen Hero mit Anti Magic (ausreichende Stufe) nicht und gibt ihm keinen Rückstoß, auch wenn Anti Magic erst später dazukommt; Energy Aura fängt die Area beim Hinlegen ab (2 Karten)
  village: async () => {
    const r = [], V = 'Rioting Village', AM = 'Anti Magic';
    for (const [k, stufe] of [['ohne', 0], ['Stufe 2', 2]]) { const g = await game({ hand: [V, 'Quick Attack'], heroes: [{ hp: 400, atk: 60, abil: [DM, KF], sup: stufe ? [AM] : [] }] }, { heroes: [{ hp: 900, maxHp: 900, atk: 60, sup: stufe ? [AM] : [] }] }, { phase: 3, after: (g) => { if (stufe) for (const s of [0, 1]) { g.inst(s, 0, 0).counters.antiMagicLevel = stufe; g.ps[s].heroes[0].buffs = { magic_immune: { level: stufe, source: AM } }; } } });
      await g.play(0, V, { hero: 0 }); const atk = [g.ps[0].heroes[0].atk, g.ps[1].heroes[0].atk]; g.on(/Quick Attack/, ['hero-1-0'], { kind: 'target' }); await g.end(); await g.end(); await g.phase(3); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([k, atk, 900 - g.hp(1, 0), g.hp(0, 0)]); }
    let g = await game({ hand: [AM], area: V, heroes: [{ atk: 60, abil: [SU] }] }, {}, { phase: 3 }); const vor = g.ps[0].heroes[0].atk; g.on(/^Anti Magic/, ['hero-0-0'], { kind: 'target' }); await g.play(0, AM, { hero: 0 }); r.push(['später angelegt', vor, g.ps[0].heroes[0].atk]);
    g = await game({ hand: [V], heroes: [{ atk: 60, abil: [DM] }] }, { heroes: [{ atk: 60, sup: ['Energy Aura'] }, { atk: 60 }] }, { phase: 3 }); const h = g.ps[1].hand.length; await g.play(0, V, { hero: 0 }); r.push(['Energy Aura', g.ps[1].heroes.slice(0, 2).map(x => x.atk), g.ps[1].hand.length - h, g.sup(1)[0][0]]);
    return r;
  },
  // Andere Spell-Areas ebenso: unter Stinky Stables ist ein vergifteter Hero mit Anti Magic heilbar (HP und Poison); Graveyard of Limited Power gibt ihm keine 50 Schaden mehr
  areasAntiMagic: async () => {
    const r = [], AM = 'Anti Magic';
    for (const stufe of [0, 2]) { const after = (g) => { if (stufe) { g.inst(1, 0, 0).counters.antiMagicLevel = stufe; g.ps[1].heroes[0].buffs = { magic_immune: { level: stufe, source: AM } }; } }, H = { hp: 200, maxHp: 400, sup: stufe ? [AM] : [] };
      let g = await game({ area: 'Stinky Stables' }, { heroes: [{ ...H, st: { poisoned: { stacks: 1, appliedBy: 0 } } }] }, { phase: 2, after }); const h = g.ps[1].heroes[0]; await g.run(g.e.actionHealHero({ name: 'Healing Potion', owner: 1 }, h, 100)); const w = await g.run(g.e.cleanseHeroStatuses(h, 1, 0, ['poisoned'], 'Beer', { sourceOwner: 1 })); const z = [stufe, h.hp, [...w]];
      g = await game({ area: 'Graveyard of Limited Power', heroes: [{ sup: ['Archer'] }] }, { discard: [BIRD, BIRD], heroes: [H] }, { phase: 2, after }); await g.run(g.e.actionDealDamage({ name: 'Archer', owner: 0, controller: 0, heroIdx: 0 }, g.ps[1].heroes[0], 20, 'creature')); r.push([...z, 200 - g.hp(1, 0)]); }
    return r;
  },
  // Deepsea Siren: das Verbinden zählt als „affected", und jede einzelne Schadens-Teilung noch einmal (auch zwei Treffer derselben Karte)
  siren: async () => {
    const r = [], g = await game({ hand: ['Deepsea Siren'], heroes: [{ abil: [SM] }] }, { heroes: [{ hp: 400, sup: ['Charm of Balance'] }] }, { phase: 3 }), bal = () => g.inst(1, 0, 0).counters.balance || 0;
    g.on(/^Deepsea Siren/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Deepsea Siren', { hero: 0, slot: 0 }); r.push(bal()); const s = g.inst(0, 0, 0);
    await g.run((async () => { for (let i = 0; i < 2; i++) await g.e.actionDealCreatureDamage({ name: 'Fireball', owner: 1, controller: 1, heroIdx: 0 }, s, 20, 'destruction_spell'); })()); r.push(bal(), g.hp(1, 0)); await g.run(g.e.actionDealCreatureDamage({ name: 'Fireball', owner: 1, controller: 1, heroIdx: 0 }, s, 20, 'destruction_spell')); r.push(bal(), g.hp(1, 0));
    const h = await game({ hand: ['Deepsea Siren'], heroes: [{ abil: [SM] }] }, { hand: [BIRD], heroes: [{ name: 'Stellan, the Calm Cat' }] }, { phase: 3 }); h.on(/^Deepsea Siren/, ['hero-1-0'], { kind: 'target' }); await h.play(0, 'Deepsea Siren', { hero: 0, slot: 0 }); r.push(zahl(h, /Stellan/));
    return r;
  },
  // Castling und Barrier of Faith dürfen auf jede Schadens-Teilung der Deepsea Siren antworten; das Abzeichen „Linked" bleibt, wenn irgendeine andere Karte das Brett verlässt
  sirenSchutz: async () => {
    const r = [];
    for (const w of ['Castling', 'Barrier of Faith']) { const c = w[0] === 'C', g = await game({ hand: ['Deepsea Siren'], heroes: [{ abil: [SM] }] }, { hand: c ? [] : [w], heroes: [{ hp: 400, abil: [SU, MA], sup: c ? [w] : [] }] }, { phase: 3 }); let n = 0;
      g.on(/^Deepsea Siren/, ['hero-1-0'], { kind: 'target' }); g.on(/^(Castling|Barrier)/, () => (++n === 1 ? 'no' : 'yes'), { kind: 'confirm', always: true }); await g.play(0, 'Deepsea Siren', { hero: 0, slot: 0 });
      await g.run(g.e.actionDealCreatureDamage({ name: 'Fireball', owner: 1, controller: 1, heroIdx: 0 }, g.inst(0, 0, 0), 30, 'destruction_spell')); r.push([w, n, g.hp(1, 0), !!g.ps[1].heroes[0].statuses.sirenLinked]); }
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
