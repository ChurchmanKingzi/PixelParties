'use strict';
// Hilfsprozess zu `abschluss-n16.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Archibald: der Nachguss kostet die Wisdom-Abwürfe für Stufe +1 genau einmal (Lv-1-Spell 2 Karten, Lv-2-Spell 3 Karten)
  archibaldWisdom: async () => {
    const r = [];
    for (const [n, w] of [['Slow', 3], ['Fireball', 3], ['Disruption Ray', 2]]) { const g = await game({ hand: ['Magic Amethyst', n, ...Array(5).fill(BIRD)], heroes: [{ name: 'Archibald, the Archmage', abil: [Array(w).fill('Wisdom')] }] }, { hand: Array(4).fill(BIRD), heroes: [{ abil: [DE] }] });
      g.on(/keep Magic Amethyst/, n); await g.play(0, 'Magic Amethyst'); r.push([zahl(g, /just discarded/), zahl(g, /Wisdom Cost/)]); }
    return r;
  },
  // Shamanic Curse und Celia negieren keinen Spell, der „regardless of its level" benutzt wird (Love Shot, Shared Blood Tanks, Sol Rym, Time Distortion, Difficulty Lever); einen gewöhnlichen schon
  stufeEgal: async () => {
    const r = [], SC = { hand: ['Shamanic Curse', BIRD, BIRD], heroes: [{ abil: [DE] }] }, CE = { hand: [BIRD, BIRD], heroes: [{ abil: [SM], sup: ['Celia, the Class Clown'] }] };
    const lauf = async (a, geg, nur, ph) => { const g = await game(a, geg, { phase: ph || 3 }); g.on(/Shamanic Curse \||Celia, the Class Clown \|/, async (ep) => ep.message?.includes(nur) ? 'yes' : 'no', { p: 1, kind: 'confirm', always: true }); await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true }));
      await g.play(0, a.hand[0], { hero: 0 }); r.push([zahl(g, /Shamanic Curse \||Celia, the Class Clown \|/) > 0, !g.log(/negated/).length, zahl(g, /Your Spell was negated/)]); };
    const blut = { bleeding: { appliedTurn: 4, appliedBy: 1 } };
    await lauf({ hand: ['Love Shot', BIRD], heroes: [{ abil: [['Charme']] }] }, SC, 'Love Shot'); await lauf({ hand: ['Shared Blood Tanks', BIRD], heroes: [{ st: blut }] }, CE, 'Shared Blood Tanks');
    await lauf({ hand: ['Chain Lightning', BIRD], heroes: [{ name: 'Sol Rym, the Thunder Djinn', abil: [['Fighting']] }] }, SC, 'Chain Lightning'); await lauf({ hand: ['Time Distortion', BIRD], deck: ['Slow', BIRD, BIRD], heroes: [{ abil: [['Magic Arts']] }] }, SC, 'Slow');
    await lauf({ hand: ['Difficulty Lever', 'Slow'], heroes: [{ abil: [['Fighting']] }] }, SC, 'Slow', 2); await lauf({ hand: ['Slow', BIRD], heroes: [{ abil: [['Decay Magic']] }] }, SC, 'Slow');
    return r;
  },
  // The White Eye fragt je Spell höchstens einmal und nie, weil Firework Cannon danach ein Ziel betäubt; nach Chaos Magic schweigt die Kanone, wenn der gefundene Spell ein Ziel traf
  augeUndKanone: async () => {
    const r = [], wer = (g) => g.prompts.map(p => p.title).filter(t => /White Eye|Firework/.test(t));
    const lauf = async (karte, x) => { const g = await game({ hand: [karte, BIRD, BIRD, BIRD], heroes: [{ abil: [DE, DM, MA], sup: ['Firework Cannon', 'The White Eye'] }], ...x }, { hand: Array(6).fill(BIRD), heroes: [{ hp: 300 }] }, { phase: 3 }); await g.play(0, karte, { hero: 0 }); r.push(wer(g)); };
    await lauf('Slow', {}); await lauf('Chaos Magic', { rawDeck: ['Quick Attack', ...Array(8).fill('Fireball')] }); await lauf('Time Distortion', { deck: ['Fireball', BIRD, BIRD] });
    const a = await game({ hand: ['Magic Amethyst', 'Slow', BIRD, BIRD, BIRD, BIRD], heroes: [{ name: 'Archibald, the Archmage', abil: [['Wisdom', 'Wisdom', 'Wisdom']], sup: ['Firework Cannon'] }] }, { hand: Array(6).fill(BIRD), heroes: [{ abil: [DE] }] }); a.on(/keep Magic Am/, 'Slow'); await a.play(0, 'Magic Amethyst'); r.push(wer(a));
    return r;
  },
  // Eine Karte aus der Hand des Gegners zu nehmen (Charme 2) oder Magic Topaz auf der Hand zu behalten ist kein „add": Vampire on Fire greift nicht
  vampirHand: async () => {
    const r = [], V = 'Vampire on Fire';
    const c = await game({ hand: [BIRD], heroes: [{ abil: [['Charme', 'Charme']] }] }, { hand: ['Fireball', V], heroes: [{ abil: [DE] }] }); c.on(/Charme!/, 'Fireball', { p: 1 }); await c.freeAbility(0, 0, 0); r.push([zahl(c, /Vampire/), c.ps[0].hand.includes('Fireball'), c.ps[0].deletedPile.length]);
    const t = await game({ hand: ['Quick Attack', 'Magic Topaz', BIRD], heroes: [{ abil: [KF] }] }, { hand: [V], heroes: [{ abil: [DE] }] }, { phase: 3 }); await t.play(0, 'Quick Attack', { hero: 0 }); r.push([zahl(t, /Vampire/), t.ps[0].hand.includes('Magic Topaz')]);
    const v = await game({ hand: ['Quick Attack', BIRD], heroes: [{ name: 'True Fairy Crestina, the Primordial Goddess', abil: [KF] }] }, { hand: [BIRD] }, { phase: 3, mut: (g) => { g.ps[0].creationZone = ['Magic Topaz']; g.e._trackCard('Magic Topaz', 0, 'creationZone', -1, 0); } });
    await v.play(0, 'Quick Attack', { hero: 0 }); r.push([v.ps[0].creationZone, v.ps[0].hand.includes('Magic Topaz')]);
    return r;
  },
  // Layn legt ihre Creatures auch in die Zonen gelöschter Heroes
  laynGeloescht: async () => {
    const g = await game({ hand: [BIRD], discard: ["Klaus' Mom", "Klaus' Mom"], heroes: [{ name: "Layn, Master of Deri's Relic", sup: [BIRD, BIRD, ''] }, null, null] }, { hand: [BIRD] }); await g.heroFx(0, 0); return g.sup(0);
  },
  // Deepsea Idol hebt auch das auf, was dieselbe Quelle danach noch täte: Yuki-Onnas verlängerter Frost trifft nur die Heroes
  idolYuki: async () => {
    const H = 'Heart of Ice', g = await game({ hand: ['Cold-Hearted Yuki-Onna'], heroes: [{ abil: [SM], sup: ['', H, H] }, { sup: [H, H] }] }, { hand: ['Deepsea Idol'], heroes: [{ sup: [BIRD, BIRD] }] }, { phase: 3 });
    g.on(/Shatter|Send any number/, (ep) => ep.validTargets.map(t => t.id)); await g.play(0, 'Cold-Hearted Yuki-Onna', { hero: 0, slot: 0 }); return [zahl(g, /Deepsea Idol/) > 0, g.inst(1, 0, 0).counters.frozenDuration, g.ps[1].heroes[0].statuses.frozen.duration];
  },
  // Androphobia reagiert auch auf Artifact-Schaden, der als Attack zählt (Crusader's Flintlock)
  androphobiaAttack: async () => {
    const g = await game({ hand: [BIRD], heroes: [{ name: 'Cecilia, the Harrowing Crusader', abil: [KF], sup: ["Crusader's Flintlock"] }] }, { hand: ['Androphobia'], heroes: [{}, { abil: [DE, ['Decay Magic']] }, { hp: 0 }] }); await g.equip(0, 0, 0); return zahl(g, /Androphobia \|/);
  },
  // Alliance: auf die Wahl des Heroes dürfen Frost Rune und Cool Tech Jetpack antworten — negiert liegt die Attack in der Ablage, ohne Antwort steht das Bündnis
  allianceFenster: async () => {
    const r = [];
    for (const h of [{ abil: [DE], sur: 'Frost Rune' }, { sup: ['', 'Cool Tech Jetpack'] }, {}]) { const g = await game({ hand: ['Alliance', BIRD], heroes: [{ abil: [KF] }] }, { hand: [BIRD], heroes: [h] }, { phase: 3 });
      await g.play(0, 'Alliance', { hero: 0 }); r.push([g.sup(0)[0][0], g.ps[0].discardPile.includes('Alliance'), !!g.ps[0].heroes[0].statuses.frozen, g.inst(0, 0, 0)?.counters.allyHeroIdx ?? null]); }
    return r;
  },
  // Wer getroffen wird, ohne gewählt zu sein (Ultimate Destroyer Punch, Slippery Spikeblock), löst Frost Rune nicht aus — Booby Trap („hit") schon
  ohneWahl: async () => {
    const r = [];
    for (const sur of ['Frost Rune', 'Booby Trap']) { const g = await game({ hand: ['Ultimate Destroyer Punch', BIRD], heroes: [{ abil: [KF] }] }, { hand: [BIRD], heroes: [{ abil: [DE, DM], sup: [BIRD], sur }] }, { phase: 3 }); await g.play(0, 'Ultimate Destroyer Punch', { hero: 0 }); r.push([zahl(g, new RegExp(sur + ' \\|')), g.hp(1, 0)]); }
    const s = await game({ hand: [BIRD], heroes: [{ sup: ['Slippery Spikeblock'] }] }, { hand: [BIRD], heroes: [{ abil: [DE], sur: 'Frost Rune' }, { abil: [DE], sur: 'Frost Rune' }] }, { phase: 4 }); await s.end(); await s.end(); r.push([zahl(s, /Frost Rune/), s.ps[1].surpriseZones.flat().length, s.hp(1, 1)]);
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
