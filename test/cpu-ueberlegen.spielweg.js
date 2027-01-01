'use strict';
// Hilfsprozess für cpu-ueberlegen.test.js: kleine Partien gegen die CPU (Sitz 1), die vor und in ihren Aktionen wirklich simuliert. Ausgabe: eine Zeile „ERGEBNIS {…}".
process.env.PP_MCTS_PULLS = process.env.PP_MCTS_PULLS || '6';
let S = 7;
Math.random = () => { S = S + 0x6D2B79F5 | 0; let t = Math.imul(S ^ S >>> 15, 1 | S); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const { game, out, H, errs } = require('./partie.spielweg.js');
const cpu = require('../cards/effects/_cpu.js');
cpu.setRolloutHorizon(0);
const x3 = (s) => [s, s, s];

/** CPU an Sitz 1 hängen. */
function mitCpu(g) {
  const e = g.e; g.room.type = 'singleplayer'; e._cpuPlayerIdx = 1;
  e._delay = () => (e._fastMode ? Promise.resolve() : new Promise(r => setImmediate(r)));
  cpu.installCpuBrain(e); g.helpers = { room: g.room, ...H }; e._cpuHelpers = g.helpers;
  g.antwort = []; const T = e.promptEffectTarget;
  e.promptEffectTarget = async function (pi, ziele, c = {}) { const r = await T.call(e, pi, ziele, c); if (pi === 1 && !e._inMctsSim) g.antwort.push([c.title, (r || []).map(id => (ziele.find(t => t.id === id) || {}).owner)]); return r; };
  return g;
}
/** Ein ganzer echter Zug der CPU; die Partie hält am Beginn des nächsten Zuges an. */
async function cpuZug(mensch, c, vor) {
  const g = mitCpu(await game(mensch, { deck: Array(10).fill('Juice'), gold: 20, ...c }, { phase: 2, active: 1, start: false }));
  const e = g.e, st = e.startTurn.bind(e); let n = 0;
  e.startTurn = async () => { if (!e._inMctsSim && n++) { g.ende = true; e.gs.result = e.gs.result || { winnerIdx: -1 }; return; } return st(); };
  if (vor) await vor(g);
  await g.run((async () => { await e.startTurn(); await cpu.runCpuTurn(e, g.helpers); })(), 30000);
  return g;
}
const gespielt = (g) => g.log(/spell_played|card_played|creature_summoned/).map(l => l.card || l.creature);

const SZENEN = {
  // Spectral Armor halbiert Burn (60 → 30), obwohl die CPU dafür simuliert; der Held bleibt dasselbe Objekt
  async armor() {
    const g = mitCpu(await game({}, { hand: ['Spectral Armor', 'Juice'], heroes: [{ hp: 300, abil: [x3('Magic Arts'), x3('Fighting')], st: { burned: { appliedTurn: 3, appliedBy: 0 } } }, {}, {}] }, { phase: 2, active: 1, start: false }));
    const h = g.ps[1].heroes[0]; let n = 0; const s = g.e.snapshot; g.e.snapshot = function () { n++; return s.call(this); };
    await g.run(g.e.startTurn(), 20000);
    return [h.hp, g.ps[1].heroes[0] === h, n > 0];
  },
  // The Root of all Evil: ein Abwurf löscht genau die eine Creature, die Ablage bleibt
  async wurzel() {
    const g = mitCpu(await game({ heroes: [{ sup: ['The Root of all Evil'] }, {}, {}] }, { hand: ['Bird', 'Cactus Creature', 'Skeleton Archer', 'Cute Bird'], discard: ['Wheels', 'Magnetic Glove', 'Blueprints', 'Heal'] }, { phase: 2, active: 0 }));
    await g.run(g.e.actionPromptForceDiscard(1, 1, { source: 'Probe', title: 'Probe' }), 20000); await g.settle();
    return [g.ps[1].hand.length, g.ps[1].discardPile.length, g.ps[1].deletedPile.length];
  },
  // Gedachter Schaden an Salt Worm und Salt Shark löst nichts aus
  async salt() {
    const g = mitCpu(await game({ heroes: [{ abil: [x3('Summoning Magic')], sup: ['Salt Worm', 'Salt Shark'] }, {}, {}] }, { hand: ['Juice', 'Bird', 'Fireball'] }, { phase: 2, active: 1 }));
    const e = g.e, vorher = [g.ps[1].hand.length, ...g.ps[1].heroes.map(h => h.hp)]; let traf = 0;
    await cpu.CPU_META_HELPERS.dryRun(e, async () => {
      for (const i of [g.inst(0, 0, 0), g.inst(0, 0, 1)]) { await e.actionDealCreatureDamage({ name: 'Armageddon', owner: 1, controller: 1, heroIdx: 0 }, i, 10, 'destruction_spell', { sourceOwner: 1, canBeNegated: true }); traf += i.counters.currentHp != null ? 1 : 0; }
    });
    const rest = e._deferredReactionSummons.length;
    await g.run(e._flushSurpriseDrawChecks(), 10000);
    return [traf, rest, JSON.stringify([g.ps[1].hand.length, ...g.ps[1].heroes.map(h => h.hp)]) === JSON.stringify(vorher)];
  },
  // Control Monitors wird gegen Magnetic Glove der CPU angeboten, gleich nach der Karte (Main Phase 1), auch wenn sie vorher und nachher überlegt
  async monitors() {
    let phase = null;
    const g = await cpuZug({ hand: ['Control Monitors', 'Juice'], heroes: [{ abil: [x3('Decay Magic'), x3('Magic Arts')] }, {}, {}] },
      { hand: ['Magnetic Glove', 'Juice', 'Healing Potion'], gold: 40, heroes: [{ abil: [x3('Magic Arts')] }, {}, {}], deck: ['Cactus Creature', 'Fireball', 'Wheels', 'Cute Bird', 'Bird', 'Fireball', 'Wheels', 'Bird'] },
      (x) => { x.on(/Control Monitors/, () => { phase = phase ?? x.e.gs.currentPhase; return 'yes'; }); });
    return [g.prompts.some(p => p.pi === 0 && p.title === 'Control Monitors'), phase];
  },
  // Heirloom Flower Rose: der Angriff der CPU gibt einen Bloom Counter und 40 Schaden an den Angreifer
  async rose() {
    const g = await cpuZug({ hand: ['Juice'], heroes: [{ hp: 400, sup: ['Heirloom Flower Rose'] }, { hp: 400 }, { hp: 400 }] },
      { hand: ['Quick Attack'], heroes: [{ hp: 400, atk: 80, abil: [x3('Fighting')] }, { hp: 0 }, { hp: 0 }] });
    return [g.inst(0, 0, 0)?.counters.bloomCounter, g.ps[1].heroes[0].hp];
  },
  // Ein erwogener Cataclysm (mit Exploding Skull: Schlag im Schlag) macht niemanden todgeweiht
  async todgeweiht() {
    const g = mitCpu(await game({ hand: ['Albrecht, the Nerd'], heroes: [{ abil: [x3('Summoning Magic')], sup: ['Albrecht, the Nerd', 'Exploding Skull'] }, { abil: [x3('Summoning Magic')] }, {}] }, {}, { phase: 3, active: 0 }));
    const e = g.e; let drin = 0;
    await cpu.CPU_META_HELPERS.dryRun(e, async () => {
      for (const i of [g.inst(0, 0, 0), g.inst(0, 0, 1)]) await e.actionDealCreatureDamage({ name: 'Cataclysm', owner: 1, controller: 1, heroIdx: 0 }, i, 500, 'destruction_spell', { sourceOwner: 1 });
      drin = e.cardInstances.filter(c => /Albrecht|Exploding/.test(c.name) && c.zone === 'support').length;
    });
    // dieselbe Klammer ohne Simulation: der innere Schlag übernimmt die Vormerkungen des äußeren
    e.beginMultiHit(2); const liste = e._multiHitScope._todgeweihte = [1]; e.beginMultiHit(2); const erbt = e._multiHitScope._todgeweihte === liste; liste.length = 0; await e.endMultiHit(); await e.endMultiHit();
    return [drin, (e._todgeweiht?.size || 0), erbt, await g.play(0, 'Albrecht, the Nerd', { hero: 1, slot: 0 })];
  },
  // Letzter Hero: die CPU bringt ihn nicht selbst um; mit einer harmlosen Alternative nimmt sie diese
  async selbst() {
    const r = {};
    for (const [hand, hp] of [[['Fire Bolts'], 50], [['Cataclysm'], 100], [['Alluring Light'], 40], [['Fire Bolts', 'Bird'], 50], [['Fire Bolts'], 300]]) {
      const g = await cpuZug({ heroes: [{ hp: 300 }, { hp: 400 }, { hp: 400 }] }, { hand, heroes: [{ hp, maxHp: 400, abil: [x3('Destruction Magic'), x3('Decay Magic'), x3('Summoning Magic')] }, { hp: 0 }, { hp: 0 }] });
      r[hand.join('+') + ' ' + hp] = [g.ps[1].heroes[0].hp > 0, g.sup(1).flat().includes('Bird') ? 'Bird' : gespielt(g).filter(n => hand.includes(n)).join()];
    }
    return r;
  },
  // Cold Coffin und Forbidden Curse of Aging treffen den Gegner
  async coffin() {
    const r = {};
    for (const k of ['Cold Coffin', 'Forbidden Curse of Aging']) {
      const g = await cpuZug({ heroes: [{ hp: 300 }, { hp: 400 }, { hp: 400 }] }, { hand: [k], heroes: [{ hp: 300, maxHp: 400, abil: [x3('Decay Magic'), x3('Magic Arts'), x3('Destruction Magic')] }, { hp: 400 }, { hp: 350, maxHp: 400 }] });
      r[k] = (g.antwort.find(a => a[0] === k) || [])[1];
    }
    return r;
  },
  // Doctor Fester, Sacred Cattle, Ghoul Guard: Antworten in der Form des Vertrags; Fester lässt auch wirklich bluten
  async festers() {
    const g = await cpuZug({ heroes: [{ hp: 300 }, { hp: 400 }, { hp: 400 }] }, { hand: ['Juice'], gold: 0, heroes: [{ hp: 300, abil: [x3('Fighting')], sup: ['Doctor Fester'] }, {}, {}] });
    const e = g.e, t = (owner, type, i) => ({ id: `${type}-${owner}-${i}`, owner, type, heroIdx: i });
    const frage = (titel, ziele) => e._getCpuTargetResponse(ziele, { title: titel, source: titel, cancellable: false, maxTotal: 1, minRequired: 1 }, 1);
    return [g.ps[0].heroes.filter(h => h.statuses?.bleeding).length, frage('Ghoul Guard', [t(1, 'hero', 0), t(1, 'equip', 1)]), frage('Sacred Cattle', [t(1, 'hero', 0), t(1, 'equip', 1)]), frage('Sacred Cattle', [t(0, 'hero', 0)])];
  },
  // Shamanic Curse: nur, wenn die höhere Stufe den Gegner etwas kostet
  async curse() {
    const r = {};
    for (const stufe of [2, 3]) {
      const g = mitCpu(await game({ hand: ['Fireball', 'Juice'], heroes: [{ abil: [Array(stufe).fill('Destruction Magic')] }, {}, {}] }, { hand: ['Shamanic Curse', 'Juice'], heroes: [{ abil: [x3('Decay Magic')] }, {}, {}] }, { phase: 3, active: 0 }));
      await g.play(0, 'Fireball', { hero: 0 });
      r[stufe] = [g.ps[1].hand.includes('Shamanic Curse'), g.ps[1].heroes.some(h => h.hp < h.maxHp)];
    }
    return r;
  },
  // Die Vorausschau hängt nicht davon ab, was der Gegner WIRKLICH verdeckt hält; Bekanntes bleibt liegen, und nach dem Zurücksetzen steht alles wie vorher
  async verdeckt() {
    const KARTEN = ['Fireball', 'Bird', 'Wheels', 'Icebolt', 'Cactus Creature', 'Cute Bird', 'Magic Hammer', 'Heal', 'Quick Attack', 'Juice'];
    const bild = async (hand, deck, sur) => {
      const g = mitCpu(await game({ hand: [...hand, 'Skeleton Archer'], rawDeck: [...deck, 'Spike Trap'], potions: ['Healing Potion', 'Elixir of Cold'], heroes: [{ sur }, {}, {}] }, { hand: ['Juice'], rawDeck: ['Bird', 'Wheels', 'Heal', 'Fireball'] }, { phase: 2, active: 1, start: false }));
      const e = g.e, p = g.ps[0]; p._permanentlyRevealedHandIndices = { [hand.length]: true }; p.deckTopVisible = [p.mainDeck[0]];
      const stand = () => JSON.stringify([g.ps, e.cardInstances.map(c => [c.id, c.name, c.zone])]), vorher = stand();
      const arten = new Set(); let sicht;
      const snap = e.snapshot();
      for (let w = 0; w < 12; w++) {
        cpu.unbekanntesAuswuerfeln(e, 1, w);
        const s = [p.hand.join(), p.mainDeck.slice(1).join(), p.surpriseZones[0].join(), g.ps[1].mainDeck.join()];
        arten.add(s[0]); if (w === 3) sicht = s;
        if (p.hand.at(-1) !== 'Skeleton Archer' || p.mainDeck[0] !== deck[0] || e.cardInstances.filter(c => c.zone === 'hand' && c.owner === 0).map(c => c.name).sort().join() !== [...p.hand].sort().join()) throw new Error('Bekanntes verändert oder Kopien passen nicht: ' + s);
        e.restore(snap);
      }
      return { sicht: JSON.stringify(sicht), arten: arten.size, zurueck: stand() === vorher };
    };
    const a = await bild(KARTEN.slice(1, 5), [KARTEN[0], ...KARTEN.slice(5), 'Jumpscare'], 'Frost Rune');
    const b = await bild(KARTEN.slice(6, 10), [KARTEN[0], ...KARTEN.slice(1, 6), 'Frost Rune'], 'Jumpscare');
    return [a.sicht === b.sicht, a.arten > 3, a.zurueck && b.zurueck];
  },
};

(async () => {
  const nur = process.argv[2], E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur && nur !== k) continue;
    S = 7; errs.length = 0; const t = Date.now();
    try { E[k] = await f(); } catch (x) { E[k] = { fehler: x.stack }; }
    if (errs.length && !E[k]?.fehler) E[k] = { fehler: errs[0], wert: E[k] };
    if (nur) out(k, Date.now() - t, 'ms');
  }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
