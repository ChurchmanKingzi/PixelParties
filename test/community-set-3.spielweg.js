'use strict';
// Hilfsprozess zu `community-set-3.test.js` (kein eigener Test): behobene Fehler des Community-Sets, gespielt als kleine Partien (`partie.spielweg.js`).
// Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs, DB } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const x2 = (s) => [s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), DE = x3('Decay Magic'), SM = x3('Summoning Magic'), FI = x3('Fighting');
const sup = (g, pi, hi) => g.ps[pi].supportZones[hi].map(z => z.join('+'));
const fragt = (g, re, pi) => g.prompts.filter(p => re.test(p.title || '') && (pi == null || p.pi === pi)).length;
const hand = (g, pi) => g.ps[pi].hand.filter(c => c !== 'Quick Attack');
const ASRIEL = 'Asriel, the Sapling Sacrificer', FERN = 'Fern, the Ship Slave', LFERN = 'Fern, the Liberated Fairy', THALIA = 'Thalia, the Fun Fairy', KENT = 'Kent, the Indebted Apprentice';

const SZENEN = {
  // Asriels Effekt gilt auch für Heroes, die ihn gewinnen, und ruht, solange er negiert ist.
  asriel: async () => {
    const lauf = async (h, mut) => { const g = await game({ heroes: [{ ...h, abil: [x2('Occultism')], sup: ['Bird'] }] }, {}, { phase: 2, after: mut });
      g.inst(0, 0, 0).turnPlayed = g.gs.turn; g.on(/Occultism/, 'equip-0-0-0', { kind: 'target' }).on(/Occultism/, 'hero-1-0', { kind: 'target' }); return await g.freeAbility(0, 0, 0) !== false; };
    const neg = { negated: { appliedTurn: 4, appliedBy: 1, effectOnly: true } };
    return { asriel: await lauf({ name: ASRIEL }), negiert: await lauf({ name: ASRIEL, st: neg }), fremd: await lauf({}), gewonnen: await lauf({}, (g) => g.e.grantHeroEffect(0, 0, ASRIEL)) };
  },
  // Brackle: das Opfer wird vor dem Schuss bezahlt; wird es gerettet, verpufft der Schuss.
  brackle: async () => {
    const lauf = async (h) => { const g = await game({ hand: h, heroes: [{ name: 'Brackle, the Catapulting Turtle', sup: ['Bird'] }] }, {}, { phase: 2 });
      g.on(/Brackle/, (ep) => (ep.validTargets.some(t => t.type === 'hand') ? [ep.validTargets.find(t => t.type === 'hand').id] : ['equip-0-0-0']), { kind: 'target' }).on(/Brackle/, 'hero-1-0', { kind: 'target' });
      await g.heroFx(0, 0); await g.settle(); return { hp: g.hp(1, 0), bird: sup(g, 0, 0)[0], hand: hand(g, 0) }; };
    return { normal: await lauf([]), ersatz: await lauf(['Chosen Sacrifice']) };
  },
  // Hel zahlt am Zugende den tatsächlichen Preis (Fern halbiert).
  hel: async () => {
    const g = await game({ gold: 2, heroes: [{ name: 'Hel, the Bound Specter' }, { name: FERN }], discard: ['Shield of Life'] }, {}, { phase: 2 }); g.ps[0].heroes[0]._helEffectArtifactName = 'Shield of Life'; g.ps[0].gold = 2;
    await g.end(); return { lebt: g.hp(0, 0) > 0, gold: g.ps[0].gold, zone: sup(g, 0, 0)[0] };
  },
  // Thalia: jede wirkende Thalia senkt, eine tote oder gefrorene steht den anderen nicht im Weg.
  thalia: async () => {
    const FR = (n) => [Array(n).fill('Friendship')]; const stufe = async (hs, p1, mut) => { const g = await game({ hand: ['The Light Brigade Marches'], heroes: hs }, p1 || {}, { phase: 3, after: mut }); return g.e.effectiveCardLevel(DB['The Light Brigade Marches'], 0, { handIdx: 0 }); };
    return { grund: DB['The Light Brigade Marches'].level, eine: await stufe([{ name: THALIA, abil: FR(2) }]), tot: await stufe([{ name: THALIA, abil: FR(1), hp: 0 }, { name: THALIA, abil: FR(2) }]), beide: await stufe([{ name: THALIA, abil: FR(1) }, { name: THALIA, abil: FR(2) }]) };
  },
  // Fern mit Divine Awakening steigt auch ohne 3 Ausrüstungen auf.
  awakening: async () => { const g = await game({ hand: [LFERN], heroes: [{ name: FERN, sup: ['Divine Awakening'] }] }, {}, { phase: 2 }); await g.play(0, LFERN, { hero: 0 }); return g.ps[0].heroes[0].name; },
  // Ein als Artifact angelegter Hero ist für „Artifact"-Karten eine Ausrüstung.
  angelegt: async () => {
    const g = await game({ hand: ['Overheat', 'Disarm'], heroes: [{ abil: [DM, FI] }] }, { heroes: [{}, { name: LFERN, hp: 300 }] }, { phase: 2, active: 1 }); const zu = () => ['Overheat', 'Disarm'].map(k => (g.state[0].blockedSpells || []).includes(k));
    g.on(/Fern/, 'hero-1-0', { kind: 'target' }); await g.heroFx(1, 1); await g.end(); await g.phase(3); return { liegt: sup(g, 1, 0), gesperrt: zu() };
  },
  // Artifacts, die ihren Preis selbst rechnen, zahlen den angezeigten Preis je Ziel.
  preis: async () => {
    const bod = async (o) => { const g = await game({ hand: ['Book of Doom', ...(o.extra || [])], gold: o.gold, heroes: o.kent ? [{ name: KENT }] : [] }, {}, { phase: 2 }); if (o.pm) { g.on(/Play Money/, 'Book of Doom'); await g.play(0, 'Play Money'); }
      g.on(/Book/, ['hero-1-0', 'hero-1-1'], { kind: 'target' }); await g.play(0, 'Book of Doom'); return [g.ps[0].gold, g.hp(1, 0)]; };
    const soi = async (o) => { const g = await game({ hand: ['Staff of Illusions', ...(o.extra || [])], deck: ['3-Headed Giant'], gold: o.gold, heroes: o.kent ? [{ name: KENT }] : [] }, {}, { phase: 2 }); if (o.pm) { g.on(/Play Money/, 'Staff of Illusions'); await g.play(0, 'Play Money'); }
      g.on(/Staff/, '3-Headed Giant', { kind: 'cardGallery' }); await g.play(0, 'Staff of Illusions'); return [g.ps[0].gold, g.ps[0].supportZones.flat(2).includes('3-Headed Giant')]; };
    return { stufe: DB['3-Headed Giant'].level, bodPM: await bod({ gold: 0, pm: true, extra: ['Play Money'] }), bodRost: await bod({ gold: 24, extra: ['Rusting Crystal'] }), soiPM: await soi({ gold: 10, pm: true, extra: ['Play Money'] }), soiKent: await soi({ gold: 15, kent: true }), soiArm: await soi({ gold: 15 }) };
  },
  // Key zahlt für ein gestohlenes Artifact den ganzen Preis.
  key: async () => {
    const lauf = async (gold) => { const g = await game({ gold, heroes: [{ name: 'Key, the Cursed Thief' }] }, { hand: ['Book of Doom'] }, { phase: 2, active: 1 }); g.on(/Book/, ['hero-0-0', 'hero-0-1', 'hero-0-2'], { kind: 'target', p: 1 }); await g.play(1, 'Book of Doom'); return [fragt(g, /Key/, 0) > 0, g.ps[0].gold]; };
    return { arm: await lauf(11), reich: await lauf(12) };
  },
  // Barker gewonnen nach dem ersten Zug: keine Platzierung mehr.
  barker: async () => { const g = await game({ hand: ['Bird'] }, {}, { phase: 2, after: (g) => g.e.grantHeroEffect(0, 0, 'Barker, the Monster Tamer') }); await g.end(); await g.end(); return fragt(g, /Barker/); },
  // Der Zugende-Tausch einer Crusader-Ausrüstung läuft beim Kontrolleur des Heroes ab.
  crusader: async () => {
    const g = await game({ deck: ["Crusader's Cutlass"] }, { heroes: [{ name: 'Cecilia, the Harrowing Crusader', sup: ["Crusader's Flintlock"] }] }, { phase: 2, after: (g) => g.e.actionStealHero?.(0, 1, 0) });
    if (!g.e.heroesControlledBy(0).some(e => e.physOwner === 1)) { g.ps[1].heroes[0].charmedBy = 0; g.ps[1].heroes[0].charmedPermanent = true; }
    await g.end(); await g.settle(); return { zone: sup(g, 1, 0)[0], inv: g.inv };
  },
};

(async () => {
  const E = {}; const nur = process.argv.slice(2);
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(E[k], null, 1));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
