'use strict';
// Hilfsprozess zu `abschluss-r1.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Potions kehren immer ins Potion Deck ihres Besitzers zurück (Guard Duty beide Seiten, Black Marketeer, Brainstorming, Deepsea Stein, Renewable Energy, Cosmic Manipulation, The Cosmic Depths, Tengu Windstorm oben/unten und vom Coolness Stack, Hammer Horse), alles andere ins Main Deck
  trankZurueck: async () => {
    const TR = (n) => require('../data/cards.json').find(c => c.name === n)?.cardType === 'Potion', r = {}, HP = 'Healing Potion', AV = 'Acid Vial', B = 'Beer', EL = 'Elixir of Immortality';
    const stand = (g, pi = 0) => { const p = g.ps[pi], t = (l) => l.filter(TR).length; return `Main ${p.mainDeck.length} (Potions ${t(p.mainDeck)}), Potion Deck ${p.potionDeck.length}, Hand ${p.hand.length} (${t(p.hand)}), Ablage ${p.discardPile.length}`; };
    const lauf = async (k, a, b, o, fn) => { const g = await game({ potions: [], ...a }, b, { phase: 3, ...o }); const vor = stand(g, o?.wer), extra = await fn(g); r[k] = [vor, stand(g, o?.wer), ...(extra == null ? [] : [extra]), ...(g.warn.length ? [g.warn] : [])]; };
    const flug = (g, re) => [...new Set(g.events[0].filter(([ev, d]) => ev === 'play_pile_transfer' && re.test(d.cardName)).map(([, d]) => d.to))];
    const misch = (g) => g.events[0].filter(([ev]) => ev === 'deck_shuffle').map(([, d]) => d.owner + d.deckType);
    for (const wer of [0, 1]) await lauf('Guard Duty ' + wer, { hand: ['Guard Duty'], discard: [HP, AV, B], heroes: [{ abil: [SU] }] }, { discard: [HP, B], potions: [AV] }, { wer }, async (g) => { await g.play(0, 'Guard Duty', { hero: 0 }); return misch(g); });
    await lauf('Black Marketeer', { hand: ['Black Marketeer'], discard: [HP, AV, B], heroes: [{ abil: [SM] }] }, {}, {}, async (g) => { g.on(/Black Marketeer/, [HP, AV, B], { kind: 'cardGalleryMulti' }); await g.play(0, 'Black Marketeer', { hero: 0 }); return [g.ps[0].gold, misch(g)]; });
    await lauf('Deepsea Stein', { hand: ['Deepsea Stein'], discard: [HP, AV, B], heroes: [{ abil: [SM] }] }, {}, {}, async (g) => { g.on(/Stein/, [HP, AV, B], { kind: 'cardGalleryMulti' }); await g.play(0, 'Deepsea Stein', { hero: 0 }); });
    await lauf('Renewable Energy', { hand: ['Renewable Energy'], discard: [HP, AV, B] }, {}, { phase: 2 }, async (g) => { g.on(/Renewable/, [HP, AV, B], { kind: 'cardGalleryMulti' }); await g.play(0, 'Renewable Energy'); });
    await lauf('Brainstorming', { hand: ['Brainstorming'], discard: [HP, HP, HP, HP], heroes: [{ abil: [MA] }] }, {}, {}, async (g) => { await g.play(0, 'Brainstorming', { hero: 0 }); return [flug(g, /Healing/), misch(g)]; });
    await lauf('Cosmic Manipulation', { hand: ['Cosmic Manipulation', HP, AV, B], heroes: [{ abil: [SM], sup: ['Chaorc Ruin Mourner'] }] }, {}, {}, async (g) => { g.on(/Cosmic/, [HP, B], { kind: 'handPick' }); await g.run(require('../cards/effects/cosmic-manipulation.js').postSummonReactionResolve(g.e, 0, g.inst(0, 0, 0), {})); await g.settle(); return misch(g); });
    await lauf('The Cosmic Depths', { hand: [HP, B], deck: ['Archer', 'Coreling', BIRD], heroes: [{ abil: [SM] }], area: 'The Cosmic Depths' }, {}, { phase: 2 }, async (g) => { g.on(/Cosmic Depths/, [HP], { kind: 'handPick' }); await g.area(0, 0, 'The Cosmic Depths'); return [g.sup(0)[0], misch(g)]; });
    for (const wo of ['top', 'bottom']) await lauf('Tengu ' + wo, { hand: ['Tengu Windstorm'], discard: ['Rebelliokai Terror Tengu'], heroes: [{ abil: [DE] }] }, { potions: [HP, HP] }, { wer: 1, mut: (g) => { g.ps[1].permanents = [{ name: EL, id: 'x' }]; g.e._trackCard(EL, 1, 'permanent').counters.permId = 'x'; } }, async (g) => {
      g.on(/Tengu/, (pt) => [pt.validTargets.find(t => t.cardName === EL)?.id], { kind: 'target' }); g.on(/Tengu/, (ep) => ({ optionId: ep.options.find(x => new RegExp(wo, 'i').test(x.id + x.label)).id }), { kind: 'optionPicker' });
      await g.play(0, 'Tengu Windstorm', { hero: 0 }); return [g.ps[1].potionDeck.indexOf(EL), g.ps[1].mainDeck.includes(EL), flug(g, /Elixir/)]; });
    { const g = await mitStapel([B, HP], { hand: ['Tengu Windstorm'], discard: ['Rebelliokai Terror Tengu'], heroes: [{ abil: [DE] }] }, {}, { phase: 3 }), vor = stand(g); g.on(/Tengu/, (pt) => [pt.validTargets.find(t => t.cardName === HP)?.id], { kind: 'target' }); await g.play(0, 'Tengu Windstorm', { hero: 0 }); r['Tengu Coolness Stack'] = [vor, stand(g), g.ps[0].coolnessStack]; }
    return r;
  },
  // Jeder Mulligan-Effekt zieht je ins Potion Deck gemischter Potion eine von dort, den Rest samt „+1" aus dem Main Deck (Leadership, Horn in a Bottle, Elana, Staff of the Teleporter, The Stormblade bei Action und Treffer, Crescent Moon, Orphy, Hammer Horse); Hatusbals Zusatzkarte kommt aus dem Main Deck; eine gestohlene Potion geht ins Potion Deck ihres Besitzers, ihr Ersatz kommt aus dem eigenen Main Deck
  mulliganTraenke: async () => {
    const TR = (n) => require('../data/cards.json').find(c => c.name === n)?.cardType === 'Potion', r = {}, HP = 'Healing Potion', AV = 'Acid Vial', B = 'Beer', P = ['Fire Bomb', 'Life Serum', 'Poison Vial', 'Smoke Vial'];
    const lauf = async (k, a, b, o, fn) => {
      const g = await game({ potions: P, ...a }, b || {}, { phase: 2, ...o }); const wer = o?.wer || 0, p = g.ps[wer], m = p.mainDeck.length, d = p.potionDeck.length;
      await fn(g); const t = p.hand.filter(TR).length;
      r[k] = [`Hand ${p.hand.length} (Potions ${t})`, `Main ${p.mainDeck.length - m}`, `Potion Deck ${p.potionDeck.length - d}`, ...(p.mainDeck.some(TR) ? ['POTION IM MAIN DECK'] : []), ...(g.e.cardInstances.filter(i => i.zone === 'hand' && i.owner === wer && TR(i.name)).length !== t ? ['Potion ohne Instanz'] : []), ...(g.warn.length ? [g.warn] : [])];
      return g;
    };
    for (const hat of [0, 1]) {
      const X = hat ? [{}, 'Hatusbal, the Leader of Tusca'] : [{}], n = hat ? ' + Hatusbal' : '';
      await lauf('Leadership 3' + n, { hand: [HP, AV, B], heroes: [{ abil: [x3('Leadership')] }, ...X.slice(1)] }, null, {}, async (g) => { g.on(/Leadership/, [HP, AV, B], { kind: 'handPick' }); await g.freeAbility(0, 0, 0); });
      await lauf('Horn in a Bottle' + n, { hand: ['Horn in a Bottle', HP, AV, B], heroes: [{}, ...X.slice(1)] }, null, {}, async (g) => { g.on(/Horn/, [HP, AV, B], { kind: 'handPick' }); await g.play(0, 'Horn in a Bottle'); });
      await lauf('Elana' + n, { hand: [HP, AV, B], heroes: ['Elana, the Rocky Rebel', ...X.slice(1)] }, null, {}, async (g) => { await g.heroFx(0, 0); });
    }
    await lauf('Staff of the Teleporter', { hand: ['Staff of the Teleporter', HP, AV, B] }, null, {}, async (g) => { g.on(/Teleporter/, [HP, AV, B], { kind: 'handPick' }); await g.play(0, 'Staff of the Teleporter'); });
    await lauf('Stormblade Action', { hand: ['Archer', HP, AV, B], heroes: [{ abil: [SM], sup: ['The Stormblade'] }] }, null, { phase: 3 }, async (g) => { g.on(/Stormblade/, [HP, AV, B], { kind: 'handPick' }); await g.play(0, 'Archer', { hero: 0, slot: 1 }); });
    await lauf('Stormblade Treffer', { hand: [HP, AV, B] }, { hand: ['Burning Finger'], heroes: [{ abil: [DM], sup: ['The Stormblade'] }] }, { phase: 3 }, async (g) => { await g.run(g.e.actionDealDamage({ name: 'x', owner: 0, heroIdx: 0 }, g.ps[1].heroes[0], 10, 'attack')); await g.settle(); });
    await lauf('Crescent Moon', { hand: ['Archer', HP, AV, B], heroes: [{ abil: [SM], sup: ['Lunatic Cycle - Crescent Moon'] }] }, null, { phase: 3 }, async (g) => { g.on(/Crescent/, [HP, AV, B], { kind: 'handPick' }); await g.play(0, 'Archer', { hero: 0, slot: 1 }); });
    await lauf('Orphy', { hand: ['Beer', HP, AV, 'Elixir of Quickness'], heroes: [{ sup: ['Bonded Companion Orphy'] }] }, null, {}, async (g) => { g.on(/Orphy/, [HP, AV], { kind: 'handPick' }); await g.play(0, 'Elixir of Quickness'); });
    // gestohlene Potion: ihr Ersatz kommt aus dem Main Deck, sie selbst geht ins Potion Deck des Gegners
    const g = await lauf('gestohlen', { hand: [HP, B], heroes: [{ abil: [x3('Leadership')] }] }, { hand: [AV], potions: [] }, {}, async (g) => { await g.run(g.e.actionStealFromHand(0, { count: 1, source: { name: 'x', owner: 0 }, preselectedIndices: [0] })); g.on(/Leadership/, [HP, B, AV], { kind: 'handPick' }); await g.freeAbility(0, 0, 0); });
    r.gestohlen.push(g.ps[1].potionDeck, g.ps[1].mainDeck.includes(AV));
    // Zieh-Sperre: gemischt wird, gezogen nichts; The Stormblade zieht trotzdem
    await lauf('gesperrt Elana', { hand: [HP, B], heroes: ['Elana, the Rocky Rebel'] }, null, {}, async (g) => { g.ps[0].drawLocked = true; await g.heroFx(0, 0); });
    await lauf('gesperrt Stormblade', { hand: ['Archer', HP, B], heroes: [{ abil: [SM], sup: ['The Stormblade'] }] }, null, { phase: 3 }, async (g) => { g.ps[0].drawLocked = true; g.on(/Stormblade/, [HP, B], { kind: 'handPick' }); await g.play(0, 'Archer', { hero: 0, slot: 1 }); });
    return r;
  },
  // Neben Pinta oder Chaos-Diamond als Startheld gehen zurückgemischte Potions ins Main Deck und ihr Ersatz kommt von dort (Elana, Leadership, Horn in a Bottle, Guard Duty, Start-Mulligan); eine geliehene Gestalt des Shapeshifters ändert nichts, der Gegner behält sein Potion Deck
  trankNebenPinta: async () => {
    const HP = 'Healing Potion', AV = 'Acid Vial', B = 'Beer', TR = [HP, AV], r = {}, PI = 'Pinta, the Singing Ship', CD = 'Chaos-Diamond, the Cracked Keeper';
    const P = { [PI]: ['Archer', 'Bird', 'Cute Dog'], [CD]: ['Fireball', 'Burning Finger', 'Heavy Hit'] };
    const lauf = async (k, held, a, fn, o) => {
      const g = await game({ potions: P[held] || P[PI], ...a, heroes: [held, ...(a.heroes || [])] }, { discard: [HP], potions: [] }, { phase: 2, ...o }), p = g.ps[0], m = p.mainDeck.length;
      if (P[held] && !p._potionBanPerm) await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true }));
      await fn(g); const t = (l) => l.filter(c => TR.includes(c)).length;
      r[k] = [!!p.potionDrawBanned, `Hand ${p.hand.length}`, `Main ${p.mainDeck.length - m}`, `Potions Main+Hand ${t(p.mainDeck) + t(p.hand)}`, `Potion Deck ${p.potionDeck.length} (Potions ${t(p.potionDeck)})`, `Gegner ${g.ps[1].potionDeck.length}`, ...(g.warn.length ? [g.warn] : [])];
    };
    for (const held of [PI, CD]) await lauf('Elana ' + held.slice(0, 5), held, { hand: [HP, AV, B], heroes: ['Elana, the Rocky Rebel'] }, (g) => g.heroFx(0, 1));
    await lauf('Leadership 3', PI, { hand: [HP, AV, B], heroes: [{ abil: [x3('Leadership')] }] }, async (g) => { g.on(/Leadership/, [HP, AV, B], { kind: 'handPick' }); await g.freeAbility(0, 1, 0); });
    await lauf('Horn in a Bottle', PI, { hand: ['Horn in a Bottle', HP, AV, B] }, async (g) => { g.on(/Horn/, [HP, AV, B], { kind: 'handPick' }); await g.play(0, 'Horn in a Bottle'); });
    await lauf('Guard Duty', PI, { hand: ['Guard Duty'], discard: [HP, AV, B], heroes: [{ abil: [SU] }] }, (g) => g.play(0, 'Guard Duty', { hero: 1 }), { phase: 3 });
    await lauf('ohne Pinta', {}, { potions: [], hand: [HP, AV, B], heroes: ['Elana, the Rocky Rebel'] }, (g) => g.heroFx(0, 1));
    await lauf('geliehene Sperre', {}, { potions: [], hand: [HP, AV, B], heroes: ['Elana, the Rocky Rebel'] }, async (g) => { g.ps[0]._potionBanTemp = { '0:0': true }; g.ps[0].potionDrawBanned = true; await g.heroFx(0, 1); });
    // Start-Mulligan: läuft vor `onGameStart`, also ohne Stempel
    const { mulliganKarteZurueck } = require('../server.js').skillTestHandlers;
    for (const held of [PI, 'Elana, the Rocky Rebel']) {
      const g = await game({ hand: [HP, AV, B], potions: P[PI], heroes: [held] }, {}, { turn: 1, start: false }), p = g.ps[0]; delete p._potionBanPerm; g.e.gs.mulliganPending = true;
      let tr = 0; while (p.hand.length) if (mulliganKarteZurueck(g.room, 0, new Set())) tr++;
      r['Start-Mulligan ' + held.slice(0, 5)] = [tr, p.potionDeck.length, p.mainDeck.filter(c => TR.includes(c)).length];
    }
    return r;
  },
  // Crimson Web über Cute Spider, Telekinesis, Baby Spider und Sabrina: an jeden Hero beider Seiten mit freier Support Zone, es bleibt dort hängen, fesselt und lässt sich lösen (Karte abwerfen, Status heilen, Hero besiegt); über Cute Spider aktiviert geht es erst dann in den Gelöscht-Stapel, sonst in die Ablage. Haftet es nicht (Energy Aura), wird es gleich gelöscht
  netzHaengt: async () => {
    const r = {}, CW = 'Crimson Web', wege = {
      Cute: [{ hand: [CW, 'Beer', 'Beer'], heroes: [{ sup: ['Cute Spider'], abil: [DE] }] }, (g) => g.run(g.e.actionPromptForceDiscard(0, 1, { source: 'x', eligibleIndices: [0] }))],
      Telekinesis: [{ hand: ['Telekinesis', 'Beer', 'Beer'], heroes: [{ abil: [MA] }, { sur: CW, abil: [DE] }] }, (g) => g.play(0, 'Telekinesis', { hero: 0 })],
      Baby: [{ hand: ['Beer', 'Beer'], heroes: [{ sup: ['Baby Spider'] }, { sur: CW, abil: [DE] }] }, (g) => g.creature(0, 0, 0)],
      Sabrina: [{ hand: ['Beer', 'Beer'], deck: [CW], heroes: [{ name: 'Sabrina, the Psychic Witch', sup: ['The Root of all Evil'] }] }, (g) => g.heroFx(0, 0)],
    };
    const ort = (g) => [g.sup(0).flat().includes(CW) ? 'Brett 0' : '', g.sup(1).flat().includes(CW) ? 'Brett 1' : '', ...g.ps.map((p, i) => [p.discardPile.includes(CW) ? 'Ablage ' + i : '', p.deletedPile.includes(CW) ? 'Gelöscht ' + i : '']).flat()].filter(Boolean).join('+');
    const lauf = async (w, ziel, ende, gegner = {}) => {
      const [a, los] = wege[w], g = await game({ ...a, heroes: [...a.heroes, ...Array(3 - a.heroes.length).fill({})] }, { hand: ['Beer', 'Beer'], heroes: [{ sup: [BIRD, BIRD, BIRD] }, gegner, {}] }, { phase: 2 });
      let ids; g.on(/Crimson Web/, (pt) => { ids = pt.validTargets.map(t => t.id).join(' '); return [ziel]; }, { kind: 'target' }); g.on(/Baby Spider|Telekinesis/, 'surprise-0-1', { kind: 'target' });
      await los(g); await g.settle(); const [, s, h] = ziel.split('-').map(Number), H = g.ps[s].heroes[h], an = [ort(g), !!H.statuses?.webbed];
      const slot = g.sup(s)[h].indexOf(CW), n = g.ps[s].hand.length;
      if (ende === 'lösen') an.push(!!(await g.equip(s, h, slot)), g.ps[s].hand.length - n); if (ende === 'heilen') await g.run(g.e.removeHeroStatus(s, h, 'webbed', {})); if (ende === 'fällt') await g.run(g.e.actionDealDamage({ name: 'x', owner: 0, heroIdx: 0 }, H, 9999, 'other'));
      await g.settle(); return [ids, an, ort(g), !!H.statuses?.webbed, ...g.warn, ...g.inv];
    };
    for (const w of Object.keys(wege)) { r[w] = await lauf(w, 'hero-1-1', 'lösen'); r[w + ' eigener'] = (await lauf(w, 'hero-0-2', 'lösen')).slice(1); }
    for (const ende of ['heilen', 'fällt']) r['Cute ' + ende] = (await lauf('Cute', 'hero-1-1', ende)).slice(1);
    r['Cute Energy Aura'] = (await lauf('Cute', 'hero-1-1', '', { sup: ['Energy Aura'] })).slice(1);
    return r;
  },
  // Eine gestohlene, über Cute Spider aktivierte Surprise wird aus der Ablage ihres Besitzers gelöscht; Crimson Web nimmt genau die abgeworfene Karte (eine zweite in der Ablage bleibt liegen)
  spinneFremd: async () => {
    const r = [], CW = 'Crimson Web';
    for (const [s, a, b] of [['Booby Trap', {}, { hand: ['Booby Trap'] }], [CW, {}, { hand: [CW] }], [CW, { hand: [CW], discard: [CW] }, {}]]) {
      const g = await game({ heroes: [{ sup: ['Cute Spider'], abil: [DE, DM] }], ...a }, b, { phase: 2 });
      if (b.hand) await g.run(g.e.actionStealFromHand(0, { count: 1, source: { name: 'x', owner: 0 }, preselectedIndices: [0] }));
      g.on(/Crimson Web|Booby/, ['hero-1-1'], { kind: 'target' }); await g.run(g.e.actionPromptForceDiscard(0, 1, { source: 'x', eligibleIndices: [g.ps[0].hand.indexOf(s)] })); await g.settle();
      r.push([s, g.sup(1)[1][0], g.ps.map(p => [p.discardPile, p.deletedPile]), g.inv, g.warn]);
    }
    return r;
  },
  // Liegende negative Status (Lockes Negierung, Stunned, Bound, Webbed …) ruhen, solange ein späterer Schutz besteht (Fern wird angelegt), und wirken wieder, sobald er endet, auch mehrmals; die Restdauer läuft weiter, Burn bleibt wie bisher liegen
  statusRuhen: async () => {
    const r = [], F = 'Fern, the Liberated Fairy', E = 'Elana, the Rocky Rebel';
    const g = await game({ heroes: [{ name: F, hp: 250, maxHp: 600 }, { name: 'Gon, the Frostbringer', hp: 300, abil: [DM], st: { stunned: { duration: 3, appliedTurn: 4 }, bound: { duration: 2 }, burned: { permanent: true } } }, {}] }, {}, { phase: 2 });
    const H = g.ps[0].heroes[1], s = (k) => r.push([k, Object.keys(H.statuses).filter(x => H.statuses[x]).sort().join(' '), g.e.isHeroIncapacitated(0, 1), H.hp]); g.on(/Fern/, ['hero-0-1'], { kind: 'target', always: true });
    s('Anfang'); await g.heroFx(0, 0); s('Fern angelegt'); await g.end(); await g.end(); await g.phase(2); s('nächster Zug, noch geschützt'); await g.heroFx(0, 1); s('Fern abgelegt'); await g.end(); await g.end(); await g.phase(2); s('Bound abgelaufen, Stun noch 1');
    await g.heroFx(0, 0); s('wieder angelegt'); await g.end(); await g.end(); await g.phase(2); await g.heroFx(0, 1); s('Stun unter dem Schutz abgelaufen');
    // Locke negiert Elana am Zugbeginn; Fern kommt dazu: Elana darf ihren Effekt benutzen
    const l = await game({ hand: ['Beer', 'Archer'], heroes: [{ name: F, hp: 250, maxHp: 600 }, { name: E }, {}] }, { heroes: ['Locke, the Unseen Saboteur'] }, { phase: 2 }); l.on(/Locke/, ['hero-0-1'], { p: 1, kind: 'target' }); l.on(/Fern/, ['hero-0-1'], { p: 0, kind: 'target' });
    await l.end(); await l.end(); await l.phase(2); const L = l.ps[0].heroes[1], neg = !!L.statuses.negated; if (!neg) { await l.run(l.e.addHeroStatus(0, 1, 'negated', { appliedBy: 1, source: 'Locke, the Unseen Saboteur', expiresAtTurn: l.gs.turn + 2, expiresForPlayer: 1, fristBeginn: true, effectOnly: true })); }
    const vorher = await l.heroFx(0, 1); await l.heroFx(0, 0); r.push(['Locke', !!L.statuses.negated, vorher, await l.heroFx(0, 1), l.warn, l.inv, g.warn, g.inv]);
    return r;
  },
  // Ein ruhender Status bleibt heilbar und fällt mit seiner Quelle: Beer unter Fern, Crimson Web lösen, Johanna fällt (der Status wirkt wieder), Petrification Break beendet ihn; der Hero fällt und kehrt ohne ihn zurück
  statusRuhenQuellen: async () => {
    const r = {}, F = 'Fern, the Liberated Fairy', CW = 'Crimson Web', J = 'Johanna, Crusader of Light';
    const mit = async (st, a = {}, b = {}) => { const g = await game({ ...a, heroes: [{ name: F, hp: 250, maxHp: 600 }, { hp: 300, abil: [DM, DE, SU], st }, {}] }, b, { phase: 2 }); g.on(/Fern/, ['hero-0-1'], { kind: 'target' }); await g.heroFx(0, 0); return g; };
    const S = (g, i = 1) => { const h = g.ps[0].heroes[i]; return [Object.keys(h.statuses).filter(x => h.statuses[x]).join(' '), Object.keys(h._ruhendeStatus || {}).join(' ')]; };
    { const g = await mit({ negated: { duration: 9 }, bound: { duration: 9 } }, { hand: ['Beer'] }); let da; g.on(/Beer/, (ep) => { da = ep.statuses.map(s => s.key); return { selectedStatuses: ['negated'] }; }, { kind: 'statusSelect' }); g.on(/Beer/, ['hero-0-1'], { kind: 'target' }); const v = S(g); await g.play(0, 'Beer'); r.Beer = [v, da, S(g), g.warn]; }
    { const g = await game({ hand: ['Beer', 'Archer'], heroes: [{ name: F, hp: 250, maxHp: 600 }, { abil: [DM] }, {}] }, { heroes: [{ abil: [MA] }, { sur: CW, abil: [DE] }], hand: ['Telekinesis'] }, { active: 1, phase: 3 }); g.on(/Telekinesis/, 'surprise-1-1', { kind: 'target' }); g.on(/Crimson Web/, ['hero-0-1'], { kind: 'target' }); g.on(/Fern/, ['hero-0-1'], { kind: 'target' });
      await g.play(1, 'Telekinesis', { hero: 0 }); const a = S(g); await g.end(); await g.phase(2); await g.heroFx(0, 0); const b = S(g), los = await g.equip(0, 1, g.sup(0)[1].indexOf(CW)); r.Netz = [a, b, los, S(g), g.ps[1].discardPile.includes(CW), g.warn]; await g.heroFx(0, 1); r.Netz.push(S(g)); }
    { const g = await game({ heroes: [{ name: J, hp: 0 }, { st: { stunned: { duration: 9, unhealable: true } } }, {}] }, {}, { phase: 2 }), s = [S(g)], h = g.ps[0].heroes[0]; await g.run(g.e.actionReviveHero(0, 0, 100, { sourceName: 'x' })); await g.settle(); s.push(h.hp, S(g)); await g.run(g.e.actionDealDamage({ name: 'x', owner: 1, heroIdx: 0 }, h, 999, 'other')); await g.settle(); s.push(S(g)); r.Johanna = s; }
    { const g = await mit({ stunned: { duration: 9 }, negated: { duration: 9 } }); const h = g.ps[0].heroes[1], v = S(g); await g.run(g.e.hinderndeStatusEnden(0, 1)); r.Break = [v, S(g)]; }
    { const g = await mit({ bound: { duration: 9 } }); await g.run(g.e.actionDealDamage({ name: 'x', owner: 1, heroIdx: 0 }, g.ps[0].heroes[1], 9999, 'other')); await g.settle(); await g.run(g.e.actionReviveHero(0, 1, 100, { sourceName: 'x' })); await g.settle(); r.Tod = [S(g), g.ps[0].heroes[1].hp]; }
    return r;
  },
  // Dasselbe bei Creatures (Light Ball, Lunatic Golem): eine liegende Betäubung ruht samt Auslösern, solange der Schutz besteht; eine Negierung, die kein negativer Status ist, bleibt
  kreaturStatusRuhen: async () => {
    const r = {}, LB = 'Light Ball';
    for (const [k, c] of [['stunned', { stunned: 1, stunnedDuration: 9, stunnedUnhealable: 1 }], ['Locke', { negated: 1, negatedCleansable: 1, negatedUnhealable: 1 }], ['eigene Kosten', { negated: 1 }]]) {
      const g = await game({ heroes: [{ sup: ['Skeleton Archer'] }, { abil: [SU] }, {}], hand: [LB] }, { heroes: [{}] }, { phase: 3 }), i = g.inst(0, 0, 0), s = () => g.e.isCreatureEffectSuppressed(i) || g.e.isCardPassiveDormant(i); Object.assign(i.counters, c);
      const a = s(); await g.play(0, LB, { hero: 1, slot: 0 }); const b = s(), eff = await (async () => { await g.phase(4); return g.creature(0, 0, 0); })(); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 1, 0), { sourceOwner: 1 })); await g.settle(); r[k] = [a, b, eff !== false, s(), !!(i.counters.stunned || i.counters.negated), g.warn];
    }
    return r;
  },
  // Blackport Soldier #55: eigene Creatures sind keine Umlenkungsziele mehr (Laki, Anti-Magnet, Anti-Magnetic Armor, Redirecting Aura einzeln und im Flächenschlag, Mean Cute Cat, Cactus Creature); ohne Hero als Ausweg wird die Umleitung gar nicht angeboten
  umlenkenAuf: async () => {
    const r = {}, H0 = 'Zamorin, the Spice Rajah';
    const lauf = async (k, o) => {
      const e = r[k] = [];
      for (const s of ['Blackport Soldier #55', 'Archer']) for (const allein of o.allein ? [false, true] : [false]) {
        const g = await game({ gold: 30, hand: o.hand || [], heroes: [{ name: H0, abil: [SU, KF, DM], sup: ['Coreling', s, o.brett || ''], sur: o.sur, ...(o.held || {}) }, allein ? null : (o.zweiter || {}), null] }, { hand: [o.karte || 'Burning Finger'], heroes: [{ abil: [DM, DE, SU] }] }, { active: 1, phase: 3 });
        if (o.luck) { for (const i of g.e.cardInstances) if (i.zone === 'support' && i.owner === 0) i.counters.luck = 1; g.ps[0].heroes[0]._luckCounter = 1; }
        let ids = null; const re = new RegExp(k.split(' ')[0]);
        g.on(re, (pt) => { ids = pt.validTargets.filter(t => !t.ineligible).map(t => t.id).join(' '); return null; }, { kind: 'target' }); g.on(/./, ['hero-0-0'], { p: 1, kind: 'target' });
        await g.play(1, o.karte || 'Burning Finger', { hero: 0 }); e.push([s, allein ? 'nur ein Hero' : 'zwei', g.prompts.some(p => re.test(p.title || '')), ids, g.hp(0, 0), g.hp(0, 0, 0), g.hp(0, 0, 1), allein ? null : g.hp(0, 1), g.warn.length]);
      }
    };
    await lauf('Lucky Puppet Laki', { zweiter: { name: 'Tri Fecta, the Puppet Master', sup: ['Creative Puppet Brammi'] }, luck: true });
    await lauf('Anti-Magnet', { hand: ['Anti-Magnet'], allein: true }); await lauf('Anti-Magnetic Armor', { brett: 'Anti-Magnetic Armor', allein: true });
    await lauf('Redirecting Aura', { brett: 'Redirecting Aura', allein: true });
    await lauf('Mean Cute Cat', { brett: 'Mean Cute Cat' }); await lauf('Cactus Creature', { sur: 'Cactus Creature', karte: 'Divine Gift of Biseria' });
    return r;
  },
  // Nach Boomerang: ein Artifact stehlen und anlegen geht nicht (Treasure Theft nicht spielbar, Loot the Princess bietet nur Spells an), stehlen und auf die Hand nehmen schon (Mine! Mine! Mine! ohne Anlege-Frage, Bad Birthday Girl Cecilia, Surprising Opportunity)
  boomerangStehlen: async () => {
    const r = {};
    for (const lock of [false, true]) for (const k of ['Treasure Theft', 'Loot the Princess', 'Mine! Mine! Mine!', 'Bad Birthday Girl Cecilia', 'Surprising Opportunity']) {
      const held = k === 'Bad Birthday Girl Cecilia', g = await game({ gold: 30, hand: held ? [] : [k], discard: ['Wheels'], heroes: [{ ...(held ? { name: k } : {}), atk: 50, abil: [KF, DE, k.startsWith('Mine') ? [['Charme']][0] : SU] }] }, { gold: 5, heroes: [{ sup: ['Wanted Poster', 'Curse'] }, { hp: 50 }] }, { phase: held ? 2 : 3, mut: (g) => { if (lock) { g.ps[0]._artifactLockTurn = g.gs.turn; g.ps[0]._artifactAktivLockTurn = g.gs.turn; } } });
      let ids = []; g.on(/./, (pt) => { if (/Loot|Theft|Mine|Cecilia|Opportunity/.test(pt.config?.title || pt.potionName || '')) ids.push(pt.validTargets.filter(t => !t.ineligible).map(t => t.cardName).join(' ')); const w = pt.validTargets.find(t => t.cardName === 'Wanted Poster' && !t.ineligible) || pt.validTargets.find(t => t.owner === 1 && !t.ineligible); return w ? [w.id] : null; }, { p: 0, kind: 'target', always: true });
      let ok = null;
      if (held) ok = await g.heroFx(0, 0); else if (k === 'Surprising Opportunity') { g.on(/Surprising/, ['Wanted Poster'], { kind: 'cardGalleryMulti' }); await g.run(g.e.actionDealDamage({ name: 'x', owner: 0, heroIdx: 0 }, g.ps[1].heroes[0], 9999, 'other')); await g.settle(); } else ok = await g.play(0, k, { hero: 0 });
      r[`${k}${lock ? ' nach Boomerang' : ''}`] = [ok, ids, g.sup(0)[0].filter(Boolean), g.ps[0].hand.filter(n => n === 'Wanted Poster').length, g.find(/Mine/).filter(p => p.kind !== 'target').length, g.warn];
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
