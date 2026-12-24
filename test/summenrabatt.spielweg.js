'use strict';
// Hilfsprozess zu `summenrabatt.test.js` (kein eigener Test): Rabatte auf Artifacts mit veränderlichen Kosten (Beer, Book of Doom, Cool Presents, Staff of Illusions, Cool Repair) gehen EINMAL vom Gesamtpreis ab (Spielgestalter 24.12.2026). Eine Zeile `ERGEBNIS {…}`;
// eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s], PM = 'Play Money', SHU = "Shu'Chaku", KENT = "Kent, the Indebted Apprentice";
/** Eine Partie; `o.pm` = vorher Play Money (20 weniger) auf die Karte. */
const lauf = async (karte, cfg, o = {}) => {
  const g = await game({ gold: o.gold ?? 40, ...cfg, hand: [karte, ...(cfg.hand || []), ...(o.pm ? [PM] : []), ...(o.rost ? ['Rusting Crystal'] : [])] }, o.opp || {}, { phase: 2 });
  if (o.pm) { g.on(/Play Money/, karte); await g.play(0, PM); }
  if (o.shu) { g.ps[0]._nextArtifactCostReduction = o.shu; g.ps[0]._nextArtifactCostReductionTurn = g.gs.turn; }
  if (o.sperre) g.ps[0].goldLocked = true;
  if (o.vorher) o.vorher(g);
  return g;
};
const DREI = { heroes: [{}, {}, {}] };

const SZENEN = {
  // Book of Doom, 4 je Ziel; [Gold, höchste Zielzahl, HP der drei Gegner]
  book: async () => {
    const r = {};
    for (const [k, o] of Object.entries({ normal: { gold: 12 }, pm: { gold: 4, pm: true }, pmVier: { gold: 12, pm: true, n: 6 }, shu: { gold: 5, shu: 10 }, rost: { gold: 12, rost: true, pm: true }, sperre: { gold: 4, pm: true, sperre: true } })) {
      const g = await lauf('Book of Doom', { heroes: [{ hp: 400 }, { hp: 400 }, { hp: 400 }] }, { ...o, opp: DREI }); const vor = g.ps[0].gold; let max = null, zeig = null; const alle = ['hero-1-0', 'hero-1-1', 'hero-1-2', 'hero-0-0', 'hero-0-1', 'hero-0-2'];
      g.on(/Book/, (pt) => { const c = pt.config || pt; max = c.maxTotal; zeig = [c.dynamicCostPerTarget, c.dynamicCostRabatt]; return alle.slice(0, Math.min(o.n || 3, max)); }, { kind: 'target' });
      const ok = await g.play(0, 'Book of Doom'); r[k] = [ok === true, vor, g.ps[0].gold, max, zeig, alle.filter(z => g.hp(+z[5], +z[7]) < g.ps[+z[5]].heroes[+z[7]].maxHp).length];
    }
    return r;
  },
  beer: async () => {
    const r = {};
    for (const [k, o] of Object.entries({ normal: { gold: 12 }, pm: { gold: 4, pm: true }, shu: { gold: 4, shu: 8 }, frei: { gold: 0, vorher: (g) => { g.ps[0]._freeArtifactNames = { Beer: 1 }; } } })) {
      const g = await lauf('Beer', DREI, o); for (const h of g.ps[0].heroes) h.statuses.frozen = { duration: 1, appliedBy: 1 }; const vor = g.ps[0].gold; let max = null; g.on(/Beer/, (pt) => { max = (pt.config || pt).maxTotal; return ['hero-0-0', 'hero-0-1', 'hero-0-2'].slice(0, Math.min(3, max)); }, { kind: 'target' });
      g.on(/Beer/, (p) => ({ selectedStatuses: p.statuses.map(s => s.key) }), { kind: 'statusSelect', always: true });
      const ok = await g.play(0, 'Beer'); r[k] = [ok === true, vor, g.ps[0].gold, max, g.ps[0].heroes.filter(h => h.statuses?.frozen).length];
    }
    return r;
  },
  presents: async () => {
    const r = {};
    for (const [k, o] of Object.entries({ normal: { gold: 12 }, pm: { gold: 7, pm: true }, pmViele: { gold: 7, pm: true, viele: true } })) {
      const g = await lauf('Cool Presents', { hand: ['Heal', 'Bird', 'Fireball', ...(o.viele ? ['Beer', 'Quick Attack', 'Cute Bird'] : [])] }, o); const vor = g.ps[0].gold; let max = null; g.on(/Presents/, (pt) => { const c = pt.config || pt; max = c.maxTotal; return (pt.validTargets || pt.targets).map(t => t.id).slice(0, max); }, { kind: 'target' });
      const n = g.ps[1].hand.length; const ok = await g.play(0, 'Cool Presents'); r[k] = [ok === true, vor, g.ps[0].gold, max, g.ps[1].hand.length - n];
    }
    return r;
  },
  // Staff of Illusions: 10 je Stufe; Stufe 3 mit Play Money = 10
  staff: async () => {
    const r = {};
    for (const [k, o] of Object.entries({ normal: { gold: 30 }, pm: { gold: 14, pm: true }, pmArm: { gold: 9, pm: true }, kent: { gold: 9, pm: true, kent: true } })) {
      const g = await lauf('Staff of Illusions', { deck: ['3-Headed Giant'], heroes: [o.kent ? { name: KENT } : {}] }, o); const vor = g.ps[0].gold; let text = null; g.on(/Staff/, (p) => { text = p.description.match(/\(cost.*\)/)?.[0]; return '3-Headed Giant'; }, { kind: 'cardGallery' });
      const ok = await g.play(0, 'Staff of Illusions'); r[k] = [ok === true, vor, g.ps[0].gold, text, g.sup(0).flat(2).includes('3-Headed Giant')];
    }
    return r;
  },
  // Cool Repair: halber Preis der Ausrüstung, danach der Rabatt
  repair: async () => {
    const r = {};
    for (const [k, o] of Object.entries({ normal: { gold: 40 }, shu: { gold: 40, shu: 3 }, pm: { gold: 40, pm: true } })) { const g = await lauf('Cool Repair', { discard: ['Vampiric Sword'] }, o); const vor = g.ps[0].gold; g.on(/Repair/, 'Vampiric Sword', { kind: 'cardGallery' }); const ok = await g.play(0, 'Cool Repair'); r[k] = [ok === true, vor - g.ps[0].gold, g.sup(0).flat(2).includes('Vampiric Sword')]; }
    return r;
  },
};
(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600), wert: E[k] }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    out(k, JSON.stringify(E[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
