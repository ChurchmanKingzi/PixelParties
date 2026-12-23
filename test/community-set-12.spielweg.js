'use strict';
// Hilfsprozess zu `community-set-12.test.js` (kein eigener Test): Pollution Tokens, Fern und gestohlene Ausrüstung unter dauerhaftem Kontrollwechsel (Spielgestalter 23.12.2026).
// Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const P = require('../cards/effects/_pollution-shared.js');
const x3 = (s) => [s, s, s], voll = x3('Bird'), PT = 'Pollution Token', FERN = 'Fern, the Liberated Fairy';
const sup = (g, pi, hi) => g.ps[pi].supportZones[hi].map(z => z.join('+'));
/** Token als „Brettseite:Hero:Slot→wen er belastet" */
const tok = (g) => g.e.cardInstances.filter(c => c.zone === 'support' && c.name === PT).map(c => `${g.e.physicalSide(c)}:${c.heroIdx}:${c.zoneSlot}→${g.e.kontrolleurVon(c)}`).join(' ');
const nimm = async (g, seite, hi) => { await g.run(g.e.actionTakeHeroPermanently(1 - seite, seite, hi, { sourceName: 'x' })); await g.settle(); };
const gib = async (g, seite, hi) => { await g.run(g.e.actionReturnHeroControl(seite, hi, {})); await g.settle(); };
const lege = async (g, pi, n) => { await g.run(P.placePollutionTokens(g.e, pi, n, 'x', {})); await g.settle(); };
const zonen = (g, pi) => P.getFreeZones(g.gs, pi).map(z => `${z.owner ?? pi}:${z.heroIdx}:${z.slotIdx}`);
/** Fern: Name am Heimplatz, wer ihn dauerhaft kontrolliert */
const fern = (g, seite = 0, hi = 1) => { const h = g.ps[seite].heroes[hi]; return h?.name ? [h.name, h.permaControlBy ?? seite, g.e.heroSideOf(seite, h)] : null; };

const SZENEN = {
  // Eigener Hero dauerhaft weg: tabu. Gegnerischer dauerhaft übernommen: erlaubt. Zeitweilige Kontrolle ändert nichts.
  zonen: async () => {
    const g = await game({ heroes: [{ sup: [null, 'Bird', 'Bird'] }, { sup: [null, 'Bird', 'Bird'] }, { sup: [null, 'Bird', 'Bird'] }] }, { heroes: [{ sup: [null, 'Bird', 'Bird'] }, { sup: [null, 'Bird', 'Bird'] }, { sup: [null, 'Bird', 'Bird'] }] }, { phase: 2 });
    await nimm(g, 0, 1); g.ps[0].heroes[2].charmedBy = 1; g.ps[1].heroes[2].charmedBy = 0;
    const a = [zonen(g, 0), zonen(g, 1)]; delete g.ps[0].heroes[2].charmedBy; delete g.ps[1].heroes[2].charmedBy;
    await gib(g, 0, 1); await nimm(g, 1, 0); return [...a, zonen(g, 0), zonen(g, 1)];
  },
  // Token auf der Gegenseite belastet den, der ihn gelegt hat — auch nachdem der Hero zurückgegangen ist; Entfernen räumt die richtige Brettseite.
  belastung: async () => {
    const g = await game({ hand: Array(7).fill('Bird'), heroes: [{ sup: voll }, { sup: voll }, { sup: voll }] }, { hand: Array(7).fill('Bird') }, { phase: 2 });
    await nimm(g, 1, 2); await lege(g, 0, 2); const a = [tok(g), g.ps[0].hand.length, g.ps[1].hand.length];
    await gib(g, 1, 2); g.ps[0].hand = Array(7).fill('Bird'); g.ps[1].hand = Array(7).fill('Bird');
    await g.run(g.e._checkReactiveHandLimits(0)); await g.run(g.e._checkReactiveHandLimits(1));
    const b = [P.countPollutionTokens(g.e, 0), P.countPollutionTokens(g.e, 1), g.ps[0].hand.length, g.ps[1].hand.length];
    await g.run(P.removePollutionTokens(g.e, 0, 1, 'x')); return [a, b, tok(g), sup(g, 1, 2), g.inv || []];
  },
  // Goldify mit voller eigener Seite: der Token darf zum übernommenen Hero; die auflösende Karte selbst ist beim Löschen nicht wählbar.
  goldify: async () => {
    const g = await game({ hand: ['Goldify', ...Array(7).fill('Bird')], heroes: [{ sup: voll, abil: [x3('Decay Magic')] }, { sup: voll }, { sup: voll }] }, { heroes: [{ sup: ['Bird'] }] }, { phase: 3 });
    await nimm(g, 1, 2); g.on(/Goldify/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Goldify');
    return [tok(g), g.ps[0].hand.length, g.ps[0].deletedPile, g.ps[0].discardPile];
  },
  // Living Illusion eines übernommenen Heroes: Creature und Token in SEINE Zonen.
  illusion: async () => {
    const g = await game({ hand: ['Living Illusion'], deck: ['Bird'], heroes: [{ sup: voll }, { sup: voll }, { sup: voll }] }, { heroes: [{}, { abil: [x3('Magic Arts'), x3('Summoning Magic')] }] }, { phase: 2 });
    await nimm(g, 1, 1); await g.play(0, 'Living Illusion', { hero: 1, heroOwner: 1, charmedOwner: 1 });
    const v = g.e.cardInstances.find(c => c.zone === 'support' && c.name === 'Bird' && g.e.physicalSide(c) === 1);
    return [sup(g, 1, 1), v && g.e.kontrolleurVon(v), tok(g)];
  },
  // Pollution Spewer sieht auch einen zerstörten Token (Sun Beam), nicht nur einen verdunsteten — und jeden nur einmal.
  spewer: async () => {
    const g = await game({ hand: ['Sun Beam'], heroes: [{ sup: ['Pollution Spewer', PT], abil: [x3('Destruction Magic')] }] }, {}, { phase: 3 });
    g.on(/^Sun/, ['equip-0-0-1'], { kind: 'target' }); await g.play(0, 'Sun Beam'); const a = g.find(/^Pollution Spewer/).length;
    const h = await game({ heroes: [{ sup: ['Pollution Spewer', PT] }] }, {}, { phase: 2 }); await h.run(P.removePollutionTokens(h.e, 0, 1, 'x')); return [a, h.find(/^Pollution Spewer/).length];
  },
  // Der Wirt wechselt die Kontrolle, Fern nicht: nur SEIN Beherrscher bekommt den Klick angeboten, der andere kommt auch auf dem Socket-Weg nicht durch; heim geht es unter dem Beherrscher.
  // Je Fall: [Angebot 0, Angebot 1, fremder Versuch, eigener Versuch, Heimplatz, Kontrolleur des Wirts]
  fernWirt: async () => {
    const klick = (g, pi) => (g.state[pi].activeHeroEffects || []).filter(e => e.equippedCard === FERN).map(e => `${e.charmedOwner ?? pi}:${e.heroIdx}`).join(' ');
    const zug = async (g, pi) => { if (g.gs.activePlayer !== pi) await g.end(); await g.phase(2); await g.settle(); return klick(g, pi); };
    // `sitz` = Ferns Beherrscher; `f` = Kontrollwechsel des Wirts (sein Hero 0)
    const leg = async (sitz, f) => {
      const seiten = [{}, {}]; seiten[sitz] = { heroes: [{}, FERN] }; const g = await game(seiten[0], seiten[1], { phase: 2, active: sitz });
      const wirt = `hero-${sitz}-0`, seite = (pi) => (pi === sitz ? {} : { charmedOwner: sitz }); g.on(/Fern/, wirt); await g.heroFx(sitz, 1);
      const fremd = 1 - sitz; await zug(g, fremd); if (f) await f(g, sitz); await g.settle(); const aF = klick(g, fremd);
      await g.heroFx(fremd, 0, seite(fremd)); const nochDa = sup(g, sitz, 0).includes(FERN);
      const aE = await zug(g, sitz); await g.heroFx(sitz, 0); return [aE, aF, nochDa ? 'bleibt' : 'gelöst', sup(g, sitz, 0).join(''), fern(g, sitz), g.e.heroSideOf(sitz, g.ps[sitz].heroes[0]), g.inv || []];
    };
    return { ohne: await leg(0), genommen: await leg(0, (g, s) => nimm(g, s, 0)), genommenSitz2: await leg(1, (g, s) => nimm(g, s, 0)), zurueck: await leg(0, async (g, s) => { await nimm(g, s, 0); await gib(g, s, 0); }) };
  },
  // Der Schutz bleibt am Wirt, egal wer ihn kontrolliert: halber Schaden und keine Statuseffekte; stirbt er, kehrt Fern unter seinem Beherrscher heim.
  fernSchutz: async () => {
    const g = await game({ heroes: [{ hp: 400 }, FERN] }, {}, { phase: 2 }); g.on(/Fern/, 'hero-0-0'); await g.heroFx(0, 1); await nimm(g, 0, 0); const h = g.ps[0].heroes[0], v = h.hp;
    await g.run(g.e.actionDealDamage({ name: 'x', owner: 0, heroIdx: 2 }, h, 100, 'attack')); const schaden = v - h.hp;
    await g.run(g.e.addHeroStatus(0, 0, 'frozen', { appliedBy: 0 })); const frost = !!h.statuses?.frozen;
    await g.run(g.e.actionDealDamage({ name: 'x', owner: 0, heroIdx: 2 }, h, 9000, 'other')); await g.settle(); return [schaden, frost, h.hp, fern(g), g.inv || []];
  },
  // Fern dauerhaft übernommen und vom Dieb angelegt: endet die Übernahme, während sein Platz leer steht, gehört er wieder dem Besitzer.
  fernRueckgabe: async () => {
    const g = await game({ heroes: [{}, FERN] }, {}, { phase: 2, active: 1 }); await nimm(g, 0, 1); await g.phase(2); g.on(/Fern/, 'hero-1-0'); await g.heroFx(1, 1, { charmedOwner: 0 });
    const an = sup(g, 1, 0).join(''), i = g.e.cardInstances.find(c => c.name === FERN && c.zone === 'support'), vor = g.e.kontrolleurVon(i); await gib(g, 0, 1); const nach = g.e.kontrolleurVon(i);
    await g.end(); await g.phase(2); await g.heroFx(0, 0, { charmedOwner: 1 }); return [an, vor, nach, sup(g, 1, 0).join(''), fern(g), g.inv || []];
  },
  // Umhängen zwischen Heroes desselben Spielers ändert Ferns Kontrolleur nicht, auch wenn dieser Spieler nur die Wirte kontrolliert.
  fernUmhaengen: async () => {
    const g = await game({ heroes: [{}, FERN] }, {}, { phase: 2 }); g.on(/Fern/, 'hero-0-0'); await g.heroFx(0, 1); await nimm(g, 0, 0);
    const i = g.e.cardInstances.find(c => c.name === FERN && c.zone === 'support'); await g.run(g.e.actionTransferAttachment(i, 1, 2, 0, {})); await g.settle();
    const a = [sup(g, 1, 2)[0], g.e.kontrolleurVon(i)]; await g.run(g.e.actionTransferAttachment(i, 0, 2, 0, {})); await g.settle(); return [...a, sup(g, 0, 2)[0], g.e.kontrolleurVon(i)];
  },
  // Andere angelegte Heroes (Initiation Ritual) gehören weiter dem Kontrolleur ihres Wirts: auch er bekommt den Klick, der bisherige nicht mehr.
  ritual: async () => {
    const g = await game({ hand: ['Initiation Ritual'], gold: 30, heroes: [{}, { name: 'Champion, the Stormbringer', hp: 0 }] }, {}, { phase: 2 }); g.on(/Initiation/, 'hero-0-1'); g.on(/Initiation/, 'hero-0-0'); await g.play(0, 'Initiation Ritual');
    const an = sup(g, 0, 0).join(''), i = g.e.cardInstances.find(c => c.zone === 'support' && c.counters?.treatAsEquip), s = require('../cards/effects/_loader').loadCardEffect('Champion, the Stormbringer');
    const darf = () => i ? [g.e.angelegterEffektGehoert(0, i, s), g.e.angelegterEffektGehoert(1, i, s)] : null; const a = darf(); await nimm(g, 0, 0); return [an, a, darf()];
  },
  // Treasure Theft nimmt Fern vom Wirt: er hängt am Hero des Diebs, kehrt unter diesem heim und kann sich für ihn wieder anlegen.
  fernDiebstahl: async () => {
    const g = await game({ heroes: [{}, FERN] }, { hand: ['Treasure Theft'], heroes: [{ abil: [x3('Decay Magic')] }] }, { phase: 2 }); g.on(/Fern/, 'hero-0-0'); await g.heroFx(0, 1); await g.end();
    await g.phase(3); g.on(/Treasure/, 'equip-0-0-0'); await g.play(1, 'Treasure Theft'); const an = sup(g, 1, 0).includes(FERN);
    const i = g.e.cardInstances.find(c => c.name === FERN && c.zone === 'support'); await g.run(require('../cards/effects/_fern-liberated-shared.js').zurueck(g.e, i, 'x')); await g.settle(); const heim = fern(g);
    await g.end(); await g.end(); g.on(/Fern/, 'hero-1-1'); await g.heroFx(1, 1, { charmedOwner: 0 }); return [an, heim, sup(g, 1, 1)[0] || null, fern(g), g.inv || []];
  },
  // Gestohlene Ausrüstung: nur an einen passenden Hero, sonst gar nicht wählbar; Cute Crown an jeden.
  diebstahl: async () => {
    const e = {}, f = async (z, n, held) => { const g = await game({ hand: [z], heroes: [{ ...(held ? { name: held } : {}), atk: 10, abil: [x3('Decay Magic'), x3('Fighting')] }] }, { heroes: [{ sup: [n] }] }, { phase: 3 });
      g.on(new RegExp(z), (q) => { const t = q.validTargets.find(t => !t.ineligible && t.cardName === n); return t ? t.id : 'yes'; }, { kind: 'target', always: true }); await g.play(0, z); return sup(g, 0, 0).includes(n); };
    for (const z of ['Treasure Theft', 'Loot the Princess']) e[z] = [
      await f(z, 'Idej Sword - Muras'), await f(z, 'Idej Sword - Muras', 'Idej Lord Daiyo'), await f(z, "Crusader's Cutlass"), await f(z, "Crusader's Cutlass", 'Cecilia, the Harrowing Crusader'), await f(z, 'Cute Crown')];
    return e;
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
