'use strict';
// Hilfsprozess zu `abschluss-n17.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Sacred Cattle: am eigenen Zugende geopfert (Gloomy Village) hält der Stun des eigenen Ziels bis zum Ende des NÄCHSTEN eigenen Zuges, wie bei einem Tod in der Main Phase
  cattleZugende: async () => {
    const r = [];
    for (const am of ['Ende', 'Main']) { const g = await game({ area: 'Gloomy Village', hand: ['Fireball'], heroes: [{ sup: [BIRD, BIRD, 'Sacred Cattle'] }] }, {}, { phase: 2 });
      g.on(/Gloomy/, 'Sacred Cattle', { kind: 'target' }); g.on(/Stun until/, 'hero-0-1'); g.on(/Stun for 1/, 'hero-1-0');
      if (am === 'Main') { await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0, heroIdx: 0 }, g.inst(0, 0, 2), {})); await g.settle(); }
      const s = []; for (let i = 0; i < 4; i++) { await g.end(); s.push([g.gs.turn, !!g.ps[0].heroes[1].statuses.stunned, !!g.ps[1].heroes[0].statuses.stunned]); } r.push([am, ...s]); }
    return r;
  },
  // Elixir of Recovery: beliebig viele Ziele (hier 9)
  elixirNeun: async () => {
    const g = await game({ hand: ['Elixir of Recovery'], heroes: [0, 1, 2].map(() => ({ sup: [BIRD, BIRD] })) }, {}, { phase: 2 });
    for (const h of g.ps[0].heroes) h.statuses.poisoned = { stacks: 1, appliedTurn: 4, appliedBy: 1 }; for (const c of g.e.cardInstances) if (c.zone === 'support') { c.counters.poisoned = 1; c.counters.poisonStacks = 1; }
    const vor = g.ps[0].hand.length; g.on(/any of your targets/, (pt) => pt.validTargets.map(t => t.id), { kind: 'target' }); await g.play(0, 'Elixir of Recovery');
    return [zahl(g, /Recovery — /), g.ps[0].heroes.filter(h => h.statuses.poisoned).length, g.e.cardInstances.filter(c => c.counters?.poisoned).length, g.ps[0].hand.length - vor];
  },
  // Enhanced Guard Dog antwortet auf Audience with a hostile King (die oberste Form ginge in die Ablage); angenommen bleibt der Hero aufgestiegen
  dogGegenAudience: async () => {
    const r = [];
    for (const a of ['yes', 'no']) { const g = await game({ hand: ['Audience with a hostile King'], heroes: [{ abil: [DE] }] }, { hand: ['Enhanced Guard Dog'], heroes: [{ name: 'Diamond, the Bulwark of Peace' }, { abil: [SM] }] }, { phase: 3 });
      g.on(/Guard Dog \|/, a, { p: 1, kind: 'confirm' }); await g.play(0, 'Audience with a hostile King'); r.push([zahl(g, /would send Diamond/), g.ps[1].heroes[0].name, g.hp(1, 0), g.ps[1].discardPile, g.ps[0].discardPile, g.gs.currentPhase, g.sup(1).flat().includes('Enhanced Guard Dog')]); }
    return r;
  },
  // Ein Berserked Hero beschwört auch per Effekt nichts: Skullmael's Greatsword, Necromancy, Cute Bunny, Soul Shard Ka, Psychic Scout (Gegenprobe ohne Berserk)
  berserkBeschwoert: async () => {
    const r = [], BZ = { berserked: { appliedTurn: 3, appliedBy: 1, _fromAttachment: 'Berserk' } };
    for (const st of [{}, BZ]) {
      const H = (x) => [{ st, ...x }, null, null], zeile = [];
      let g = await game({ hand: ['Quick Attack'], discard: ['Sacred Cattle'], heroes: H({ atk: 200, abil: [KF, SM], sup: ["Skullmael's Greatsword"] }) }, { heroes: [{ sup: [BIRD] }] }, { phase: 3 }); g.on(/Quick Attack/, 'equip-1-0-0'); await g.play(0, 'Quick Attack'); zeile.push(g.sup(0)[0].includes('Sacred Cattle'));
      g = await game({ discard: [BIRD], heroes: H({ abil: [['Necromancy'], SM] }) }, {}, { phase: 2 }); await g.freeAbility(0, 0, 0); zeile.push(g.sup(0)[0].includes(BIRD));
      g = await game({ hand: ['Cute Bunny', 'Quick Attack', 'Quick Attack'], heroes: H({ name: 'Visionary Genius Heinz', abil: [SM] }) }, {}, { phase: 2 }); g.on(/Genius Heinz/, ['Quick Attack', 'Quick Attack']); await g.heroFx(0, 0); zeile.push(g.sup(0)[0].includes('Cute Bunny'));
      g = await game({ discard: ['Soul Shard Ka'], deck: [BIRD], heroes: H({ abil: [SM, x3('Necromancy')] }) }, {}, { phase: 2 }); await g.run(g.e.summonFromPile(0, 'discard', 'Soul Shard Ka', 0, 0, { source: 'x' })); await g.settle(); zeile.push(g.sup(0)[0].filter(Boolean).length);
      g = await game({ hand: ['Sacred Cattle'], heroes: H({ abil: [SM], sup: ['Psychic Scout'] }) }, {}, { phase: 2 }); await g.creature(0, 0, 0); zeile.push(g.sup(0)[0].includes('Sacred Cattle'));
      r.push(zeile);
    }
    return r;
  },
  // Crash Landing negiert das Artifact: Rain Viola, Thunder Trumpet und Storm Piano lösen in der Ablage nicht aus; Rücknahmen laufen weiter (ATK). Gegenprobe ohne Crash Landing (zerstört)
  crashNegiert: async () => {
    const r = [];
    for (const n of ['Rain Viola', 'Thunder Trumpet', 'Storm Piano', 'Club of Gobbo']) for (const crash of [true, false]) { const g = await game({ hand: [n], deck: ['Fireball'], gold: 30, heroes: [{ abil: [MA] }] }, { hand: crash ? ['Crash Landing'] : [] }, { phase: 2 });
      const atk = g.ps[0].heroes[0].atk; await g.play(0, n, { hero: 0, slot: 0 }); if (!crash) { await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, heroIdx: 0 }, g.inst(0, 0, 0), {})); await g.settle(); }
      r.push([n, crash, g.ps[0].discardPile, g.ps[0].hand.includes('Fireball'), g.hp(1, 0), !!g.ps[0].heroes[0].statuses.damage_proof, g.ps[0].heroes[0].atk - atk]); }
    return r;
  },
  // [B] und [W] sind Kopien derselben Karte: Heinz wirft beide ab, Alice lässt sie eine Zone teilen (auch nacheinander einzeln wieder verlassen)
  gleicherName: async () => {
    const W = 'Pawn of Kings [W]', B = 'Pawn of Kings [B]', g = await game({ hand: [B, W, B, BIRD], heroes: [{ name: 'Visionary Genius Heinz' }] }, {}, { phase: 2 });
    g.on(/Heinz/, [W, B, B]); await g.heroFx(0, 0); const r = [[g.ps[0].hand.length, g.ps[0].discardPile]];
    const a = await game({ hand: [W], heroes: [{ name: 'Alice, the Transfer Student', abil: [SM], sup: [B, BIRD, BIRD] }, null, null] }, {}, { phase: 3 });
    r.push([a.state[0].heroPlayableCards.own[0].includes(W), await a.play(0, W, { hero: 0, slot: 0 }), a.sup(0)[0]]);
    const w = a.e.cardInstances.find(c => c.name === W && c.zone === 'support'); await a.run(a.e.actionDestroyCard({ name: 'x', owner: 1, heroIdx: 0 }, w, {})); await a.settle(); r.push([a.sup(0)[0], a.ps[0].discardPile]);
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
