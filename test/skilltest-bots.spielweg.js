'use strict';
// Hilfsprozess zu `skilltest-bots.test.js` (kein eigener Test): Skill-Test-Partien nur mit Bots auf festen Brettern, echte Handler. Ausgabe: eine Zeile „ERGEBNIS {…}".
process.env.PP_ST_SIM = '1'; process.env.NODE_ENV = 'production';
const out = console.log.bind(console), errs = [];
console.log = () => {}; console.warn = () => {}; console.error = (...a) => errs.push(a.map(x => (x && x.stack) || String(x)).join(' '));
process.on('unhandledRejection', e => errs.push('UNHANDLED ' + (e && e.stack)));
const Rules = require('../public/skilltest-rules.js'), sim = require('../skilltest/sim'), policy = require('../skilltest/policy'), bot = require('../skilltest/bot'), mcts = require('../skilltest/mcts'), rounds = require('../skilltest/rounds');
const { autoBuild } = require('../skilltest/autoprep');
const DB = Object.fromEntries(require('../data/cards.json').map(c => [c.name, c])), x3 = s => [s, s, s];
const HD = ['Gon, the Frostbringer', 'Zamorin, the Spice Rajah', 'Lord Mithuru, the Rotten Mastermind'];
const saat = (s) => { let S = s; Math.random = () => { S = S + 0x6D2B79F5 | 0; let t = Math.imul(S ^ S >>> 15, 1 | S); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

/** Partie mit Bots: sitze[i] = { hand, gold, discard, area, heroes: [{ name, hp, maxHp, abil, sup, sur } | null] }. `g.ziele` sammelt die Zielwahlen. */
async function spiel(sitze, o = {}) {
  const echt = Rules.abilityStacks; let prep;
  const r = await sim.runGame({ seats: sitze.length, setupOnly: true, mcts: false, schutz: true, ...o, mutatePrep(p) {
    prep = p;
    sitze.forEach((s, i) => {
      const ps = Rules.emptyPlayer();
      [0, 1, 2].forEach(k => { const q = (s.heroes || [])[k]; if (q === null) return; const h = q || {}; ps.heroes[k] = h.name || HD[k]; ps.supportZones[k] = [0, 1, 2].map(z => (h.sup && h.sup[z] ? [h.sup[z]] : [])); if (h.sur) ps.surpriseZones[k] = h.sur; });
      ps.hand = [...(s.hand || [])]; ps.areaZone = s.area ? [s.area] : []; ps.recycled = i === (o.starter || 0) ? 9 : 0; ps.recycledCards = s.discard || [];
      p.players[i] = ps;
    });
    Rules.abilityStacks = ps => { const i = prep.players.indexOf(ps); return [0, 1, 2].map(k => [0, 1, 2].map(z => (sitze[i].heroes?.[k]?.abil?.[z] || []))); };
  } });
  Rules.abilityStacks = echt;
  const { room, host, engine: e, gs } = r, g = { ...r, e, ps: gs.players, ziele: [] };
  sitze.forEach((s, i) => { g.ps[i].gold = s.gold ?? 40; [0, 1, 2].forEach(k => { const q = s.heroes?.[k], h = g.ps[i].heroes[k]; if (q && q.hp && h) { h.hp = q.hp; if (q.maxHp) h.maxHp = q.maxHp; } }); });
  e.cardInstances.forEach(c => { c.turnPlayed = 0; });
  const T = e._getCpuTargetResponse;
  e._getCpuTargetResponse = (vt, c, pi) => { const a = T(vt, c, pi); if (!e._inMctsSim) g.ziele.push([c.title || c.source, pi, a]); return a; };
  g.sup = (i) => g.ps[i].supportZones.flat(2); g.raus = (i) => g.st.eliminated.includes(i);
  g.aktion = (i, name) => [...policy.rankActions(room, i, host), ...policy.freeActions(room, i, host)].find(a => a.card === name || (a.learnKey || a.key).endsWith(':' + name));
  return g;
}
const gegner = (hp = [400, 400, 400], x = {}) => ({ heroes: hp.map(q => ({ hp: q, maxHp: 400, abil: [['Support Magic']] })), ...x });
const schulen = (n) => [...new Set([DB[n].spellSchool1, DB[n].spellSchool2, 'Summoning Magic'].filter(a => DB[a]))].slice(0, 3).map(x3);

const SZENEN = {
  // Pflicht- und Rückstoßschaden: die Creature (120 HP) trägt ihn, nicht der letzte Hero (40 HP)
  async pflicht() {
    saat(1);
    const a = await spiel([{ hand: ['Fire Bolts'], heroes: [{ hp: 40, abil: [x3('Destruction Magic')], sup: ['Bird'] }, null, null] }, gegner(), gegner()]);
    await a.aktion(0, 'Fire Bolts').run();
    const b = await spiel([{ heroes: [{ hp: 40, sup: ['Bird'] }, null, null] }, gegner([400, 400, 400], { area: 'The Seventh Circle of Hell' }), gegner()]);
    for (let k = 0; k < 12 && b.st.round < 2; k++) await rounds.passRound(b.room, b.gs.activePlayer, b.host);
    return [a.raus(0), b.raus(0), b.ziele.filter(z => z[1] === 0).map(z => z[2])];
  },
  // Letzter Hero 40 HP: weder der Bot noch die CPU für einen gegangenen Spieler (`forced`) besiegt ihn mit der eigenen Karte
  async selbst() {
    const r = {};
    for (const n of ['Cataclysm', 'Last Resort', 'Fire Bolts', 'Alluring Light', 'Bird']) {
      saat(2);
      const g = await spiel([{ hand: [n], heroes: [{ hp: 40, abil: schulen(n) }, null, null] }, gegner(), gegner()]);
      await bot.takeTurn(g.room, 0, g.host, { forced: true });
      r[n] = [g.raus(0), n === 'Bird' ? g.st.turnsTaken[0] === 1 : g.ps[0].hand.includes(n)];
    }
    return r;
  },
  // Blood Rock schlägt erst am Ende der Round zu: bei einem 60-HP-Hero bleibt sie auf der Hand, mit 400 HP nicht
  async bloodRock() {
    const r = [];
    for (const hp of [60, 400]) { saat(3); const g = await spiel([{ hand: ['Blood Rock'], heroes: [{ hp, abil: [x3('Fighting')] }, null, null] }, gegner(), gegner()]); await g.aktion(0, 'Blood Rock') && (r.push((await mcts.probe(g.room, 0, g.host, g.aktion(0, 'Blood Rock').run)).verliert)); }
    return r;
  },
  // Freie Karten, die nur ihm selbst schaden, lässt der Bot liegen; nützt dieselbe Karte, spielt er sie
  async frei() {
    const r = {}, ich = (n) => ({ hand: [n, 'Bird'], heroes: [{ hp: 250, abil: [x3('Fighting')], sup: ['Skeleton King Skullmael'] }, { sup: ['Cactus Creature'] }, { sup: ['Skeleton Archer'] }] });
    for (const n of ['MOE Bomb', 'Weird Doll', 'Cool Presents', 'Burned Contract', 'Pink Sky']) { saat(4); const g = await spiel([ich(n), gegner(), gegner()]); await bot.takeTurn(g.room, 0, g.host); r[n] = g.ps[0].hand.includes(n); }
    saat(4);
    const g = await spiel([{ hand: ['MOE Bomb'] }, gegner([390, 400, 400]), { heroes: [{ sup: ['Skeleton King Skullmael', 'Bird'] }, { sup: ['Cactus Creature'] }, {}] }]);
    await bot.takeTurn(g.room, 0, g.host); r.nuetzt = [g.ps[0].hand.length, g.sup(2)];
    return r;
  },
  // „Choose up to 2 targets": zwei Gegner; Heilung geht an den Verletzten
  async ziele() {
    saat(5);
    const g = await spiel([{ hand: ['Fireball'], heroes: [{ abil: [x3('Destruction Magic')] }, {}, {}] }, gegner(), gegner()]);
    await g.aktion(0, 'Fireball').run();
    const heil = {};
    for (const n of ['Healing Potion', 'Magic Cobalt', 'Heal']) {
      heil[n] = 0;
      for (let s = 1; s <= 6; s++) { saat(s); const h = await spiel([{ hand: [n], heroes: [{ hp: 60, maxHp: 400, abil: [x3('Support Magic')] }, { hp: 400 }, { hp: 390, maxHp: 400 }] }, gegner(), gegner()]); await h.aktion(0, n).run(); if (h.ps[0].heroes[0].hp > 60) heil[n]++; }
    }
    return [g.ziele[0][2].length, g.ziele[0][2].every(id => !/^hero-0/.test(id)), heil];
  },
  // Hand-Reaction mit mehreren möglichen Wirkern: kein Abbruch bei „Pick which Hero casts …"
  async reaktion() {
    const r = {};
    for (const n of ["The Master's Plan", 'Silence', 'Ghostly Warning']) {
      saat(6);
      const g = await spiel([{ hand: ['Fireball'], heroes: [{ abil: [x3('Destruction Magic')] }, {}, {}] }, { hand: [n], heroes: [0, 1, 2].map(() => ({ hp: 400, abil: schulen(n) })) }], { weights: [{}, { reactEager: 2 }] });
      await g.aktion(0, 'Fireball').run();
      r[n] = [g.ps[1].hand.includes(n), g.ps[1].heroes.every(h => h.hp === 400)];
    }
    return r;
  },
  // Flüche gehören nicht an eigene Heroes, hilfreiche Attachments schon; im Kampf geht der Fluch an einen Gegner
  async fluch() {
    saat(7);
    const auf = (n) => { const ps = Rules.emptyPlayer(); ps.hand = [...HD, n]; const q = autoBuild({ cards: DB, config: require('../skilltest/config').CONFIG }, ps); return q.supportZones.flat(2).some(k => (k.n || k) === n); };
    const g = await spiel([{ hand: ['Forbidden Curse of Aging'], heroes: [{ abil: schulen('Forbidden Curse of Aging') }, {}, {}] }, gegner(), gegner()]);
    await g.aktion(0, 'Forbidden Curse of Aging').run();
    return [['Forbidden Curse of Aging', 'Polymorph', 'Berserk', 'Shrink', 'Decisive Defeat', "The Master's Orders", 'Overheal Shock', 'Spell Shackle'].filter(auf), ['Stoneskin', 'Regeneration', 'Divine Gift of Coolness', 'Light Ball'].filter(n => !auf(n)),
      g.sup(0).length, g.sup(1).length + g.sup(2).length];
  },
  // Das Vorausdenken hängt nicht von den echten verdeckten Karten ab; nichts bleibt zurück, der Pool bleibt unberührt
  async verdeckt() {
    const r = { anders: 0, rest: 0, sichten: new Set() };
    const stand = (g) => JSON.stringify([g.gs, g.e.cardInstances.map(c => [c.id, c.name, c.zone, c.owner, c.heroIdx, c.zoneSlot, c.counters]), g.room.skillTest.pool.buckets, Object.keys(g.e).filter(k => /^_st/.test(k) && g.e[k] != null).map(k => [k, g.e[k]])],
      (k, v) => (v instanceof Set ? [...v] : typeof v === 'object' && v && v.constructor && /Timeout|Immediate/.test(v.constructor.name) ? 0 : v));
    for (let s = 1; s <= 4; s++) {
      const wahl = [];
      for (const [hand, sur] of [[['Juice', 'Juice', 'Juice'], 'Frost Rune'], [['Bamboo Shield', 'MOE Shield', 'Cure'], 'Jumpscare']]) {
        saat(s); const q = () => 100 + Math.floor(Math.random() * 300);
        const g = await spiel([{ hand: ['Fireball', 'Bird', 'Lightning Bolt'], heroes: [{ abil: [x3('Destruction Magic')] }, { abil: [x3('Destruction Magic')] }, {}] }, { ...gegner([q(), q(), q()]), hand }, { ...gegner([q(), q(), q()]), hand: ['Juice', 'Juice'] }]);
        g.ps[1].surpriseZones[0] = [sur]; const i = g.e._trackCard(sur, 1, 'surprise', 0, 0); i.faceDown = true;
        g.room.skillTest.mctsCfg = { MAX_MS: 0 };
        saat(s + 999); const c = policy.rankActions(g.room, 0, g.host), vorher = stand(g);
        const l = await mcts.rank(g.room, 0, g.host, c); await mcts.probe(g.room, 0, g.host, c[0].run);
        const danach = stand(g);
        if (danach !== vorher) { r.rest++; const i = [...danach].findIndex((z, k) => z !== vorher[k]); errs.push('Rest: ' + vorher.slice(Math.max(0, i - 60), i + 80) + ' ⇒ ' + danach.slice(Math.max(0, i - 60), i + 80)); }
        wahl.push(l[0].key + '@' + l[0].hero + '→' + l[0].focus);
        const snap = g.e.snapshot(); require('../skilltest/unbekannt').verdecktesAuswuerfeln(g.e, 0, s); r.sichten.add(g.ps[1].hand.join() + g.ps[1].surpriseZones[0]); g.e.restore(snap);
      }
      if (wahl[0] !== wahl[1]) r.anders++;
    }
    return [r.anders, r.rest, r.sichten.size];
  },
  // Rick opfert keinen gesunden Hero (`cpuShouldUseHeroEffect`); Kazena zieht auch ohne Deck
  async rick() {
    saat(8);
    const fx = async (name) => { const g = await spiel([{ hand: ['Juice'], heroes: [{ name }, { hp: 300 }, {}] }, gegner(), gegner()]); return policy.rankActions(g.room, 0, g.host).some(a => a.key === 'heroEffect:' + name); };
    return [await fx('Rick, the Trigger Happy Undertaker'), await fx('Kazena, the Storming Rebel')];
  },
  // Folgefragen zur eigenen Karte bricht der Bot nicht mehr ab: jede dieser Karten und Effekte tut etwas
  async folge() {
    const r = [], ablage = ['Fireball', 'Bird', 'Magic Hammer', 'Quick Attack', 'Skeleton Archer'];
    const ich = (n) => {
      const c = DB[n], hero = c.cardType === 'Hero';
      return { hand: [...(hero || c.cardType === 'Ability' || c.cardType === 'Creature' ? [] : [n]), 'Cute Bird', 'Healing Potion', 'Fireball'], discard: ablage,
        heroes: [{ name: hero ? n : undefined, abil: c.cardType === 'Ability' ? [x3('Summoning Magic'), x3(n)] : /Spell|Attack/.test(c.cardType) ? schulen(n) : [x3('Summoning Magic')], sup: [c.cardType === 'Creature' ? n : 'Cactus Creature'] }, { abil: [x3('Destruction Magic')] }, {}] };
    };
    for (const n of ['Wheels', 'Magic Sapphire', 'Monster in a Bottle', "YOU'RE ALIVE?!", 'Forceful Revival', 'Liberation', 'Staff of Illusions', 'Secret Entrance', 'At the Source of the Light', 'The Light Brigade Marches', 'Renewable Energy', 'Teal Fishing Rod',
      'Pyramid of Schemers', 'Necromancy', 'Diplomacy', 'Champion, the Stormbringer', 'Dante, the Wanderer of Hell', 'Visionary Genius Heinz', 'Omikron, the Faceless Illusionist', 'The Root of all Evil', 'Drill Sergeant', 'Skeleton Necromancer', 'Cardinal Beast Xuanwu', 'Cykyran War Counselor', 'Harpthenean War Counselor']) {
      saat(9);
      const g = await spiel([ich(n), { ...gegner(), hand: ['Juice', 'Fireball'] }, { ...gegner(), hand: ['Juice', 'Fireball'], heroes: [{ sup: ['Skeleton', 'Bird'] }, {}, {}] }]);
      const bild = () => JSON.stringify(g.ps.map(p => [p.hand, p.discardPile, p.deletedPile, p.supportZones, p.gold, p.heroes.map(h => h.hp)]).concat(g.gs.areaZones)), vorher = bild(), a = g.aktion(0, n);
      if (!a) { r.push(n + ': keine Aktion'); continue; }
      await a.run(); if (bild() === vorher) r.push(n);
    }
    return r;
  },
  // Runde 8, Nr. 25: Tea und Beer bei zwei negativen Status — der Bot beantwortet die Folgefrage und behält seine Round [Züge in Round 1, Karte noch da, Zielwahl offen, Status]
  async statuswahl() {
    const r = {};
    for (const n of ['Tea', 'Beer']) {
      saat(10);
      const g = await spiel([{ hand: [n], gold: 60, heroes: [{ hp: 200, maxHp: 400 }, {}, {}] }, gegner(), gegner()]), s = g.ps[0].heroes[0].statuses;
      s.burned = { appliedTurn: 1, stacks: 1 }; s.poisoned = { appliedTurn: 1, stacks: 1 };
      for (let k = 0; k < 12 && g.st.round === 1; k++) await bot.takeTurn(g.room, g.gs.activePlayer, g.host);
      r[n] = [g.st.turnsTaken[0], g.ps[0].hand.includes(n), !!g.gs.potionTargeting, Object.keys(s).filter(x => s[x] && /burned|poisoned/.test(x)).length];
    }
    return r;
  },
  // Nr. 26: versteinert, abgetaucht, übernommen — kein Schaden auf unverwundbare Heroes, solange andere da sind; sonst keine vergeudete Attack
  async immun() {
    const r = {};
    for (const [k, f] of [['versteinert', h => { h.statuses.stunned = { _petrified: true, duration: 3, appliedTurn: 1, appliedBy: 2 }; }], ['abgetaucht', h => { h.buffs = { ...(h.buffs || {}), submerged: { expiresAtTurn: 99, expiresForPlayer: 1 } }; }]]) {
      const falsch = [];
      for (const hand of [[], ['Fireball']]) for (let s = 1; s <= 3; s++) {
        saat(s);
        const g = await spiel([{ hand, heroes: [{ abil: [x3('Destruction Magic')] }, null, null] }, gegner([60, 300, 300])]);
        f(g.ps[1].heroes[0]); await bot.takeTurn(g.room, 0, g.host);
        if (g.ziele.some(z => z[1] === 0 && (z[2] || []).includes('hero-1-0')) || !g.ziele.length) falsch.push(hand[0] || 'Attack');
      }
      r[k] = falsch;
    }
    return r;
  },
  // Nr. 69: aktive Effekte von Ausrüstung, Areas und Handkarten
  async brett() {
    const r = [];
    for (const [n, wo] of [['Cloak of Edge', 'sup'], ['Pocket Catapult', 'sup'], ['Excavator Bucket', 'sup'], ['Light Brigade Conference', 'area'], ['Inconspicuous Lawn Gnome', 'hand'], ['Luna Kiai', 'hand']]) {
      saat(11);
      const g = await spiel([{ hand: wo === 'hand' ? [n] : [], area: wo === 'area' ? n : undefined, heroes: [{ hp: 200, maxHp: 400, abil: [x3('Summoning Magic')], sup: [wo === 'sup' ? n : ''] }, {}, {}] }, gegner([400, 400, 400], { area: n === 'Excavator Bucket' ? 'Blood Rock' : undefined }), gegner()]);
      let da = false; const log = g.e.log.bind(g.e);
      g.e.log = (t, d) => { if (!g.e._inMctsSim && /effect_activated|gnome_level|luna_kiai/.test(t)) da = true; return log(t, d); };
      await bot.takeTurn(g.room, 0, g.host); if (!da) r.push(n);
    }
    return r;   // nie benutzt
  },
};
(async () => {
  const nur = process.argv[2], E = {};
  for (const [k, f] of Object.entries(SZENEN)) { if (nur && k !== nur) continue; const t = Date.now(); try { E[k] = await f(); } catch (e) { E[k] = { fehler: e.stack }; } if (nur) out(Date.now() - t, 'ms'); }
  E.konsole = errs.slice(0, 5);
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
