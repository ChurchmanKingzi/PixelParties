'use strict';
// Hilfsprozess zu `lesefenster.test.js` (kein eigener Test): Zustandssendungen an mehrere Spieler mit und ohne Merkzettel (`engine.leseFenster`). Ausgabe: eine Zeile „ERGEBNIS {…}".
const { st, x3, DB, out, errs, FERTIG } = require('./partie-skilltest.spielweg.js');
const W = process.env.PP_LESEFENSTER_BRETTER | 0 || 5, N = process.env.PP_LESEFENSTER_SITZE | 0 || 4;
const mul = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const L = Object.values(DB).filter(c => c.skilltestLegal === true && !/Cosmic|Token/.test(c.archetype + c.cardType)), namen = (f) => L.filter(f).map(c => c.name);
const HAND = namen(c => !/Hero|Token/.test(c.cardType)), CRE = namen(c => c.cardType === 'Creature' && !/Reaction|Surprise/.test(c.subtype || '') && c.hp), HELD = namen(c => c.cardType === 'Hero'),
  EQ = namen(c => /Equip|Attachment/.test(c.subtype || '')), AREA = namen(c => /Area/.test(c.subtype || '')), ABIL = namen(c => c.cardType === 'Ability');
const ohneZeit = (k, v) => (/^(serverNow|stateSeq)$/.test(k) ? 0 : v);
(async () => {
  const E = { verglichen: 0, ungleich: [], gemerkt: 0 };
  for (let b = 1; b <= W; b++) {
    const rnd = mul(b * 131), zieh = (a) => a[Math.floor(rnd() * a.length)]; Math.random = mul(b);
    const g = await st(Array.from({ length: N }, () => ({ gold: Math.floor(rnd() * 60), area: rnd() < 0.3 ? zieh(AREA) : undefined, hand: Array.from({ length: 12 }, () => zieh(HAND)), discard: Array.from({ length: 4 }, () => zieh(HAND)),
      heroes: [0, 1, 2].map(() => ({ name: zieh(HELD), hp: 400, abil: [x3(zieh(ABIL)), [zieh(ABIL)], [zieh(ABIL)]], sup: [zieh(CRE), zieh(CRE), zieh(EQ)] })) })), { starter: 0 });
    const e = g.e, gs = g.gs;
    for (const p of g.ps) for (const h of p.heroes) { const r = rnd(); for (const [bis, k] of [[0.12, 'frozen'], [0.2, 'stunned'], [0.28, 'negated']]) if (r < bis) { h.statuses[k] = { duration: 2, appliedTurn: 1 }; break; } }
    for (const c of e.cardInstances) if (c.zone === 'support' && rnd() < 0.15) c.counters[zieh(['frozen', 'negated', 'stunned', 'burned'])] = 1;
    if (rnd() < 0.6) await require('../cards/effects/_temp-control-shared').uebernehmen(e, 0, { type: 'hero', owner: 1, heroIdx: 1, id: 'hero-1-1', cardName: g.ps[1].heroes[1].name }, { sourceName: 'Mind Control', heroMarker: null, anim: 'x', animMs: 1 }).catch(() => {});
    const fenster = e.leseFenster, sende = (mit) => { e.leseFenster = mit ? fenster : (fn) => fn(); e.sync(); e.leseFenster = fenster; return g.state.map(s => JSON.stringify(s, ohneZeit)); };
    for (const aktiv of [0, 1]) for (const phase of [2, 3]) {
      gs.activePlayer = aktiv; gs.currentPhase = phase; sende(false);
      const a = sende(false), m = sende(true), a2 = sende(false);
      a.forEach((z, i) => { if (z !== a2[i]) return; E.verglichen++; if (z !== m[i]) E.ungleich.push([b, aktiv, phase, i]); });
    }
    e.leseFenster(() => { e.isSupportZoneLocked(0, 0, { via: 'pick' }); E.gemerkt += e._evalScope.size; });
    E.zu = e._evalScope == null; g.zu();
  }
  E.konsole = errs.slice(0, 3);
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})().catch(e => { out('ERGEBNIS ' + JSON.stringify({ fehler: e.stack })); process.exit(1); });
void FERTIG;
