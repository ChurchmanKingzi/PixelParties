'use strict';
// Hilfsprozess zu `community-set-13.test.js` (kein eigener Test): „Mine! Mine! Mine!" und „Divine Gift of Sacrifice" in echten Partien (Spielgestalter 23.12.2026).
// Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s], MINE = 'Mine! Mine! Mine!', GIFT = 'Divine Gift of Sacrifice', FERN = 'Fern, the Liberated Fairy', CROWN = 'Cute Crown';
const FIGHT = { abil: [x3('Fighting')] }, CHARME = { abil: [x3('Fighting'), ['Charme']] }, DECAY = { abil: [['Decay Magic']] };
const sup = (g, pi, hi) => g.ps[pi].supportZones[hi].map(z => z.join('+')).join('|');
const nimm = async (g, seite, hi) => { await g.run(g.e.actionTakeHeroPermanently(1 - seite, seite, hi, { sourceName: 'x' })); await g.settle(); };
const grau = (g, pi, n) => { const st = g.state[pi]; return [...(st.unactivatableArtifacts || []), ...(st.blockedSpells || []), ...(st.cardGateBlockedCards || [])].includes(n); };
const hp = (g, pi) => g.ps[pi].heroes.map(h => (h.name ? `${h.hp}/${h.maxHp}` : '-')).join(' ');
/** Angebotene Ziele der n-ten Wahl */
const ziele = (g, n = 0) => (g.prompts.filter(p => p.kind === 'target')[n]?.pt.validTargets || []).filter(t => !t.ineligible).map(t => t.id);
const hand = (g, pi = 0) => g.ps[pi].hand.filter(c => c !== 'Quick Attack');

const SZENEN = {
  // Ohne Charme: kostet die Aktion (nicht in der Main Phase), nur Artifacts wählbar (keine Creature), keine Anlege-Frage; in der Ablage gehört die Karte wieder dem Gegner.
  mineOhne: async () => {
    const m = await game({ hand: [MINE], heroes: [FIGHT] }, { heroes: [{ sup: [CROWN] }] }, { phase: 2 }); await m.play(0, MINE);
    const g = await game({ hand: [MINE], heroes: [FIGHT] }, { heroes: [{ sup: [CROWN, 'Bird'] }] }, { phase: 3 }); await g.play(0, MINE);
    const a = [hand(m), ziele(g), hand(g), sup(g, 1, 0), g.find(/^Mine/).filter(p => p.kind === 'optionPicker').length, g.gs.currentPhase];
    g.on(/./, CROWN, { kind: 'forceDiscard' }); await g.run(g.e.actionPromptForceDiscard(0, 1, { source: 'x', selfInflicted: true })); await g.settle(); return [...a, g.ps[0].discardPile, g.ps[1].discardPile, g.inv || []];
  },
  // Mit Charme: Zusatzaktion in der Main Phase, sofort und kostenlos anlegen oder behalten; volle Zonen: ohne Frage auf die Hand.
  mineCharme: async () => {
    const f = async (held, wahl) => { const g = await game({ hand: [MINE], gold: 0, heroes: [held] }, { heroes: [{ sup: [CROWN] }] }, { phase: 2 }); const gold = g.ps[0].gold; if (wahl) g.on(MINE, { optionId: wahl }, { kind: 'optionPicker' }); await g.play(0, MINE);
      return [hand(g), sup(g, 0, 0), g.ps[0].gold - gold, g.gs.currentPhase, g.inv || []]; };
    return [await f(CHARME), await f(CHARME, 'keep'), await f({ ...CHARME, sup: x3('Bird') })];
  },
  // Unpassende Ausrüstung bleibt auf der Hand, passende darf sofort angelegt werden; mehr als ein Crusader's-Equip geht nicht.
  minePasst: async () => {
    const f = async (n, held = {}) => { const g = await game({ hand: [MINE], heroes: [{ ...CHARME, ...held }] }, { heroes: [{ sup: [n] }] }, { phase: 2 }); await g.play(0, MINE); return [hand(g).length, sup(g, 0, 0)]; };
    return [await f('Idej Sword - Muras'), await f('Idej Sword - Muras', { name: 'Idej Lord Daiyo' }), await f("Crusader's Cutlass"), await f("Crusader's Cutlass", { name: 'Cecilia, the Harrowing Crusader' }), await f("Crusader's Cutlass", { name: 'Cecilia, the Harrowing Crusader', sup: ["Crusader's Flintlock"] })];
  },
  // Kein Artifact (leer, Creature, Token, Attachment): ausgegraut und auf dem Socket-Weg abgelehnt.
  mineLeer: async () => {
    const o = []; for (const n of [null, 'Bird', 'Pollution Token', 'Curse']) { const g = await game({ hand: [MINE], heroes: [CHARME] }, { heroes: [{ sup: [n] }] }, { phase: 2 }); o.push([grau(g, 0, MINE), await g.play(0, MINE), hand(g).length]); } return o;
  },
  // „a Hero your opponent controls": mein Hero beim Gegner zählt, der übernommene Gegner-Hero nicht.
  mineKontrolle: async () => {
    const g = await game({ hand: [MINE], heroes: [{ sup: [CROWN] }, FIGHT] }, { heroes: [{ sup: ['Cute Wings'] }, { sup: ['Cute Wings'] }] }, { phase: 3 }); await nimm(g, 0, 0); await nimm(g, 1, 0);
    g.on(MINE, 'cancel', { kind: 'target' }); await g.play(0, MINE, { hero: 1 }); const ab = [ziele(g), hand(g), g.gs.currentPhase]; g.on(MINE, 'equip-0-0-0', { kind: 'target' }); await g.play(0, MINE, { hero: 1 }); return [...ab, hand(g), sup(g, 0, 0), g.inv || []];
  },
  // Ein übernommener Hero wirkt sie: angelegt wird an IHN.
  mineWirker: async () => {
    const g = await game({ hand: [MINE] }, { heroes: [CHARME, { sup: [CROWN] }] }, { phase: 2 }); await nimm(g, 1, 0); await g.play(0, MINE, { hero: 0, heroOwner: 1, charmedOwner: 1 }); return [sup(g, 1, 0), sup(g, 1, 1), hand(g), g.inv || []];
  },
  // Defending the Gate schützt die Ausrüstung.
  mineGate: async () => {
    const g = await game({ hand: [MINE], heroes: [CHARME] }, { heroes: [{ sup: [CROWN], abil: [['Magic Arts']], sur: 'Defending the Gate' }] }, { phase: 2 }); await g.play(0, MINE); return [sup(g, 1, 0), hand(g), g.find(/^Defending/).length];
  },
  // Angelegter Fern: nur noch eine Hero-Karte auf der Hand — keine Anlege-Frage, nicht als Ausrüstung spielbar; sein leerer Platz zählt nicht als Hero.
  mineFern: async () => {
    const g = await game({ hand: [MINE], heroes: [CHARME] }, { heroes: [{}, FERN] }, { phase: 2, active: 1 }); g.on(/Fern/, 'hero-1-0'); await g.heroFx(1, 1); const an = sup(g, 1, 0); await g.end(); await g.phase(2); await g.play(0, MINE); await g.settle();
    const a = [an, hand(g), sup(g, 0, 0), sup(g, 1, 0), hp(g, 1), g.find(/^Mine/).filter(p => p.kind === 'optionPicker').length]; await g.play(0, FERN, { hero: 0 }); a.push(hand(g), g.inv || []);
    for (const h of [0, 2]) await g.run(g.e.actionDealDamage({ name: 'x', owner: 0, heroIdx: 0 }, g.ps[1].heroes[h], 9000, 'other')); await g.settle(); return [...a, g.gs.result?.winnerIdx ?? null];
  },
  // … und liegt sie auf einem eigenen Fern, the Ship Slave, steigt er ganz normal auf.
  mineFernAufstieg: async () => {
    const g = await game({ hand: [MINE], heroes: [{ name: 'Fern, the Ship Slave', ...CHARME }, { sup: x3(CROWN) }] }, { heroes: [{}, FERN] }, { phase: 2, active: 1 }); g.on(/Fern/, 'hero-1-0'); await g.heroFx(1, 1); await g.end(); await g.phase(2); await g.play(0, MINE);
    g.on(/Fern/, (q) => q.validTargets.filter(t => !t.ineligible).slice(0, 3).map(t => t.id), { kind: 'target', always: true }); await g.play(0, FERN, { hero: 0 }); return [g.ps[0].heroes[0].name, sup(g, 0, 1), hand(g)];
  },

  // Zusatzaktion in der Main Phase; Opfer weg, Empfänger +400/+400; danach kein weiteres Divine Gift.
  giftNormal: async () => {
    const g = await game({ hand: [GIFT, GIFT, 'Divine Gift of Skill'], heroes: [DECAY, { hp: 100 }, { sup: [CROWN] }] }, {}, { phase: 2 }); g.on(GIFT, 'hero-0-2'); g.on(GIFT, 'hero-0-1'); await g.play(0, GIFT);
    return [ziele(g), ziele(g, 1), hp(g, 0), sup(g, 0, 2), g.gs.currentPhase, grau(g, 0, GIFT), grau(g, 0, 'Divine Gift of Skill'), await g.play(0, GIFT), g.inv || []];
  },
  // Der eigene Hero steht dauerhaft beim Gegner: opferbar, aber kein Empfänger. Der übernommene Gegner-Hero: Empfänger, aber nicht opferbar.
  giftGestohlen: async () => {
    const g = await game({ hand: [GIFT], heroes: [DECAY] }, { heroes: [{ hp: 50 }] }, { phase: 2 }); await nimm(g, 0, 2); await nimm(g, 1, 0); g.on(GIFT, 'hero-0-2'); g.on(GIFT, 'hero-1-0'); await g.play(0, GIFT); return [ziele(g), ziele(g, 1), hp(g, 0), hp(g, 1), g.inv || []];
  },
  // Mit Mind Control gestohlen: das Opfer nimmt die Karte mit, sie landet beim Gegner.
  giftMindControl: async () => {
    const g = await game({ hand: [GIFT], heroes: [DECAY] }, { hand: ['Mind Control'], heroes: [{ abil: [x3('Magic Arts')] }, { hp: 0 }, { hp: 0 }] }, { phase: 3, active: 1 }); g.on(/Mind Control/, 'hero-0-1'); await g.play(1, 'Mind Control', { hero: 0, attachHeroIdx: 1, attachOwner: 0, slot: 0 });
    const beim = g.e.heroSideOf(0, g.ps[0].heroes[1]); await g.end(); await g.phase(2); g.on(GIFT, 'hero-0-1'); g.on(GIFT, 'hero-0-0'); await g.play(0, GIFT); return [beim, hp(g, 0), sup(g, 0, 1), g.ps[1].discardPile, g.inv || []];
  },
  // Der Wirker opfert sich selbst; Guardian Angel rettet das Opfer, die Wirkung kommt trotzdem.
  giftWirker: async () => {
    const f = async (held, opfer) => { const g = await game({ hand: [GIFT], heroes: [DECAY, {}, held] }, {}, { phase: 2 }); g.on(GIFT, opfer); g.on(GIFT, 'hero-0-1'); await g.play(0, GIFT); return [hp(g, 0), g.ps[0].deletedPile]; };
    return [await f({}, 'hero-0-0'), await f({ sup: ['Guardian Angel'] }, 'hero-0-2')];
  },
  // Nicht spielbar: kein anderer Hero, keine Decay Magic. Einziger anderer Hero beim Gegner: spielbar, aber nur er ist opferbar.
  giftNicht: async () => {
    const f = async (heroes, vor) => { const g = await game({ hand: [GIFT], heroes }, {}, { phase: 2 }); if (vor) await vor(g); return [grau(g, 0, GIFT), await g.play(0, GIFT), hp(g, 0), ziele(g), hand(g).length]; };
    return [await f([DECAY, { hp: 0 }, { hp: 0 }]), await f([{}]), await f([DECAY, {}, { hp: 0 }], (g) => nimm(g, 0, 1))];
  },
  // Abbruch der Opferwahl: nichts bezahlt, weiter spielbar. Silence: Opfer und Einmal-pro-Partie sind weg.
  giftAbbruch: async () => {
    const g = await game({ hand: [GIFT], heroes: [DECAY] }, {}, { phase: 2 }); g.on(GIFT, 'cancel'); await g.play(0, GIFT); const a = [hp(g, 0), hand(g), grau(g, 0, GIFT)];
    const s = await game({ hand: [GIFT, GIFT], heroes: [DECAY] }, { hand: ['Silence'], heroes: [{ abil: [x3('Decay Magic')] }] }, { phase: 2 }); s.on(GIFT, 'hero-0-2'); await s.play(0, GIFT); return [a, [hp(s, 0), hand(s), s.ps[1].discardPile, [...(s.ps[0]._oncePerGameUsed || [])]]];
  },
  // Fern: sein leerer Platz ist nicht opferbar; wird sein Wirt geopfert, kehrt er heim und darf die HP bekommen.
  giftFern: async () => {
    const g = await game({ hand: [GIFT], heroes: [{}, FERN, DECAY] }, {}, { phase: 2 }); g.on(/Fern/, 'hero-0-0'); await g.heroFx(0, 1); g.prompts.length = 0; g.on(GIFT, 'hero-0-0'); g.on(GIFT, 'hero-0-1'); await g.play(0, GIFT, { hero: 2 }); return [ziele(g), ziele(g, 1), hp(g, 0), sup(g, 0, 0), g.inv || []];
  },
  // Das Opfer war der letzte Hero, den der Gegner kontrollierte: Sieg.
  giftSieg: async () => {
    const g = await game({ hand: [GIFT], heroes: [DECAY, {}] }, { heroes: [{}, { hp: 0 }, { hp: 0 }] }, { phase: 2 }); await nimm(g, 0, 1); await nimm(g, 1, 0); const vor = g.gs.result?.winnerIdx ?? null; g.on(GIFT, 'hero-0-1'); await g.play(0, GIFT); return [vor, g.gs.result?.winnerIdx ?? null];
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
