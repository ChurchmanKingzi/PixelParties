'use strict';
// Animationen aus dem Werbefilm im Spiel (app-fx-136/137): Laser von Mecha Pilot Heinz (`_heinz-laser-shared.js`), Laser Volley, Pocket Catapult, Adventurousness, Tempeste Moana.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const laser = require('../cards/effects/_heinz-laser-shared');
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const zahl = (datei, name) => Number(new RegExp(`\\b${name}(?: =|:) (\\d+)`).exec(lies(datei))[1]);

/** Engine-Attrappe mit den echten Haken: Ereignisse und Pausen laufen wie in `_broadcastEvent`/`_delay` durch das Schild. */
function attrappe(heldA = laser.HELD) {
  const e = {
    room: {}, lauf: [], uhr: 0,
    gs: { players: [{ heroes: [{ name: heldA, hp: 100 }] }, { heroes: [{ name: 'Ziel', hp: 100 }, { name: 'Ziel 2', hp: 100 }] }] },
    _broadcastEvent(n, d) { if (e._heinzLaser && laser.schluckt(e, n, d)) return; e.lauf.push([n, d]); },
    async _delay(ms) { if (e._heinzLaser) ms = laser.wartezeit(e, ms); e.lauf.push(['warten', ms]); e.uhr += ms; },
  };
  return e;
}
const quelle = { name: 'Quick Attack', owner: 0, heroIdx: 0 };
const mitUhr = (fn) => async () => { const echt = Date.now, t0 = echt(); let e; Date.now = () => t0 + (e ? e.uhr : 0); try { await fn((x) => (e = x)); } finally { Date.now = echt; } };

test('Heinz greift an: ein Laser-Ereignis, die Bilder der Attack entfallen, der Schaden fällt mit dem Einschlag', mitUhr(async (setze) => {
  const e = setze(attrappe());
  assert.ok(laser.oeffnen(e, quelle, { type: 'hero', owner: 1, heroIdx: 0 }));
  assert.deepEqual(e.lauf[0], ['play_heinz_laser', { from: { owner: 0, heroIdx: 0, zoneSlot: -1 }, targets: [{ owner: 1, heroIdx: 0, zoneSlot: -1 }], folgeMs: laser.FOLGE_MS }]);
  e._broadcastEvent('play_ram_animation', { sourceOwner: 0, sourceHeroIdx: 0, targetOwner: 1, targetHeroIdx: 0 });
  await e._delay(80);
  e._broadcastEvent('play_zone_animation', { type: 'quick_slash', owner: 1, heroIdx: 0, zoneSlot: -1 });
  await e._delay(100);
  await laser.treffer(e, quelle, { owner: 1, heroIdx: 0, zoneSlot: -1 });
  assert.equal(e.uhr, laser.TREFFER_MS, 'Pausen der entfallenen Bilder zählen nicht dazu');
  assert.equal(e._heinzLaser, null, 'nach dem Treffer ist das Schild weg');
  e._broadcastEvent('play_zone_animation', { type: 'electric_strike', owner: 1, heroIdx: 0, zoneSlot: -1 });
  assert.deepEqual(e.lauf.filter(([n]) => n !== 'warten').map(([n, d]) => d.type || n), ['play_heinz_laser', 'electric_strike'], 'Folgewirkungen (Betäubung) spielen normal');
}));

test('Mehrere Ziele: jeder Treffer wartet auf seinen eigenen Strahl; fremde Bilder bleiben', mitUhr(async (setze) => {
  const e = setze(attrappe());
  laser.oeffnen(e, quelle, [{ type: 'hero', owner: 1, heroIdx: 0 }, { type: 'equip', owner: 1, heroIdx: 1, slotIdx: 2 }]);
  e._broadcastEvent('play_zone_animation', { type: 'heal_sparkle', owner: 1, heroIdx: 1, zoneSlot: -1 });
  await laser.treffer(e, quelle, { owner: 1, heroIdx: 0, zoneSlot: -1 }); assert.equal(e.uhr, laser.TREFFER_MS);
  await laser.treffer(e, quelle, { owner: 1, heroIdx: 1, zoneSlot: 2 }); assert.equal(e.uhr, laser.TREFFER_MS + laser.FOLGE_MS);
  assert.ok(e.lauf.some(([, d]) => d && d.type === 'heal_sparkle'));
}));

test('Kein Laser: andere Helden, Duelle, eine Kreatur in seiner Spalte, Pfeilsalve, Simulation', () => {
  const ziel = { type: 'hero', owner: 1, heroIdx: 0 };
  assert.equal(laser.oeffnen(attrappe('Visionary Genius Heinz'), quelle, ziel), null);
  assert.equal(laser.oeffnen(attrappe(), { ...quelle, _ohneLaser: true }, ziel), null);
  for (const f of [(e) => { e.gs._spellCasterOverride = { owner: 0, heroIdx: 0, zoneSlot: 1 }; }, (e) => { e._pfeilSchild = { aktiv: true }; }, (e) => { e._fastMode = true; }, (e) => { e._inMctsSim = true; }]) {
    const e = attrappe(); f(e); assert.equal(laser.oeffnen(e, quelle, ziel), null); assert.equal(e.lauf.length, 0);
  }
  assert.equal(laser.oeffnen(attrappe(), quelle, { type: 'hero', owner: 0, heroIdx: 0 }), null, 'nicht auf sich selbst');
});

test('Einschlag am Client und Schaden am Server liegen auf demselben Zeitpunkt', () => {
  const c = 'public/app-fx-137.jsx';
  assert.equal(zahl(c, 'HEINZ_TREFFER'), laser.TREFFER_MS);
  assert.equal(zahl(c, 'VOLLEY_TREFFER'), zahl('cards/effects/laser-volley.js', 'TREFFER_MS'));
  assert.equal(zahl(c, 'VOLLEY_FOLGE'), zahl('cards/effects/laser-volley.js', 'FOLGE_MS'));
  assert.equal(zahl(c, 'KATAPULT_TREFFER'), zahl('cards/effects/pocket-catapult.js', 'TREFFER_MS'));
  assert.equal(zahl(c, 'SAND_TREFFER'), zahl('cards/effects/sandy-blob.js', 'TREFFER_MS'));
  assert.equal(zahl(c, 'MOANA_TREFFER'), zahl('cards/effects/tempeste-moana-the-rain-singer.js', 'TREFFER_MS'));
});

test('Client: Module gebaut, eingebunden und jedes Ereignis verdrahtet', () => {
  for (const m of ['app-fx-136', 'app-fx-137']) { assert.ok(lies('scripts/build.js').includes(`'${m}'`)); assert.ok(lies('public/index.html').includes(`/dist/${m}.js`)); }
  const brett = lies('public/app-board.jsx');
  for (const [ev, datei] of [['play_heinz_laser', '_heinz-laser-shared'], ['play_laser_volley', 'laser-volley'], ['play_catapult_shot', 'pocket-catapult'], ['play_sand_spit', 'sandy-blob'], ['play_adventure_gold', 'adventurousness'], ['play_moana_storm', 'tempeste-moana-the-rain-singer']]) {
    assert.ok(brett.includes(`socket.on('${ev}'`) && brett.includes(`socket.off('${ev}'`), ev);
    assert.ok(lies(`cards/effects/${datei}.js`).includes(`'${ev}'`), datei);
  }
});

// ── Slimes (app-fx-138) und Phoenix Tackle ──
test('Slimes: Ereignis verdrahtet, Wartezeiten stimmen mit der Szene überein', () => {
  const s = require('../cards/effects/_slime-shared'), c = 'public/app-fx-138.jsx';
  assert.equal(zahl(c, 'KLUMPEN_MS'), s.KLUMPEN_MS); assert.equal(zahl(c, 'BLITZ_MS'), s.BLITZ_MS);
  assert.ok(lies('scripts/build.js').includes("'app-fx-138'") && lies('public/index.html').includes('/dist/app-fx-138.js'));
  const brett = lies('public/app-board.jsx'); assert.ok(brett.includes("socket.on('play_slime_effect'") && brett.includes("socket.off('play_slime_effect'"));
  for (const art of ['splashy', 'shiny', 'fiery', 'sparky', 'shadowy', 'cloudy']) {
    assert.ok(lies(`cards/effects/${art}-slime.js`).includes(`slimeSzene(ctx, '${art}'`), art); assert.match(lies(c), new RegExp(`\\n    ${art}\\(s, a`), art);
  }
  const lauf = [], ctx = { card: { heroIdx: 1, zoneSlot: 2 }, cardOwner: 0, _engine: { _broadcastEvent: (n, d) => lauf.push([n, d]) } };
  s.slimeSzene(ctx, 'fiery', s.zielZone({ type: 'hero', owner: 1, heroIdx: 0 }));
  assert.deepEqual(lauf, [['play_slime_effect', { art: 'fiery', from: { owner: 0, heroIdx: 1, zoneSlot: 2 }, to: { owner: 1, heroIdx: 0, zoneSlot: -1 } }]]);
  s.slimeSzene({ ...ctx, card: { zoneSlot: -1 } }, 'shiny'); assert.equal(lauf.length, 1, 'außerhalb einer Support Zone kein Bild');
});

test('Phoenix Tackle: Schaden und Rückstoß fallen beim Aufprall, ohne Pause dazwischen', async () => {
  const lauf = [], hero = { name: 'Ida', hp: 400 }, ziel = { name: 'Ziel', hp: 400 }, players = [{ heroes: [hero] }, { heroes: [ziel] }];
  const e = { gs: { players }, wirkerBesiegt: (h) => h.hp <= 0, opponentOf: () => 1, effectiveSchoolLevelForCaster: () => 2, _broadcastEvent: (n, d) => lauf.push(d.type || n), async _delay() { lauf.push('warten'); }, async rammeBisKontakt(ev) { lauf.push('kontakt'); assert.ok(ev.halt > 0); }, sync() {}, async checkAllHeroesDead() {} };
  await require('../cards/effects/phoenix-tackle').hooks.onPlay({ _engine: e, cardOwner: 0, cardHeroOwner: 0, cardHeroIdx: 0, players, async promptDamageTarget() { return { type: 'hero', owner: 1, heroIdx: 0 }; }, async dealDamage(h, n) { lauf.push(h.name + n); h.hp -= n; } });
  assert.deepEqual(lauf.slice(lauf.indexOf('kontakt')).filter((x) => !/^flame/.test(x)), ['kontakt', 'Ziel200', 'Ida100']);
});

test('Slimes wirken erst nach der Landung: Zustand senden, warten, dann der Effekt; bei doppelter Auslösung nur einmal', async () => {
  const s = require('../cards/effects/_slime-shared'), lauf = [], inst = { zone: 'support', heroIdx: 1, zoneSlot: 0 };
  const ctx = { card: inst, _engine: { gs: { turn: 3 }, sync: () => lauf.push('sync'), _delay: async (ms) => lauf.push(ms) } };
  await s.slimeGelandet(ctx); await s.slimeGelandet(ctx); assert.deepEqual(lauf, ['sync', s.LANDUNG_MS]); assert.ok(s.LANDUNG_MS >= 600, 'die Figur steigt 567 ms lang auf');
  ctx._engine.gs.turn = 5; await s.slimeGelandet(ctx); assert.equal(lauf.length, 4, 'neue Beschwörung wartet wieder');
  for (const f of ['cloudy', 'fiery', 'hardy', 'icy', 'rocky', 'shadowy', 'shiny', 'slimy', 'sparky', 'splashy']) assert.match(lies(`cards/effects/${f}-slime.js`), /onPlay: async \(ctx\) => \{\n.*\n\s+await slimeGelandet\(ctx\)/, f);
});

// ── Victory Phoenix Cannon, Alices Puppenlaser, Rain of Arrows (app-fx-139) ──
test('app-fx-139: gebaut, verdrahtet, Einschlag und Schaden auf demselben Zeitpunkt', () => {
  const c = 'public/app-fx-139.jsx', brett = lies('public/app-board.jsx');
  assert.ok(lies('scripts/build.js').includes("'app-fx-139'") && lies('public/index.html').includes('/dist/app-fx-139.js'));
  for (const [ev, datei, name] of [['play_phoenix_cannon', 'victory-phoenix-cannon', 'PHOENIX_MS'], ['play_puppet_laser', 'alice-the-puppeteer-girl', 'LASER_MS']]) {
    assert.ok(brett.includes(`socket.on('${ev}'`) && brett.includes(`socket.off('${ev}'`), ev); assert.ok(lies(`cards/effects/${datei}.js`).includes(`'${ev}'`), datei);
    assert.equal(zahl(c, name), zahl(`cards/effects/${datei}.js`, 'TREFFER_MS'), datei);
  }
  assert.ok(brett.includes('window.ppFx139Eisblitz(') && /projectileClass: 'projectile-ice-bolt'/.test(lies('cards/effects/icebolt.js')) && lies(c).includes('root.ppFx139Eisblitz ='));
  assert.ok(brett.includes('window.ppFx139Pfeil(')); assert.equal(zahl(c, 'PFEIL_MS'), zahl('cards/effects/rain-of-arrows.js', 'TREFFER_MS'));
  assert.ok(brett.includes("socket.on('play_arrow_muster'") && brett.includes("socket.off('play_arrow_muster'")); for (const n of ['MUSTER_MS', 'MUSTER_TAKT', 'MUSTER_MAX']) assert.equal(zahl(c, n), zahl('cards/effects/rain-of-arrows.js', n), n);
  assert.ok(brett.includes('window.ppFx139Tackle(') && /AUF = DUR \* 0\.45/.test(lies(c))); for (const n of ['phoenix_cry', 'explosion_big']) assert.ok(lies('public/app-shared.jsx').includes(`'${n}'`) && fs.existsSync(path.join(__dirname, '..', 'public/sounds', n + '.ogg')), n);
});

test('Phoenix Tackle: die Stufe geht mit (1 schwach, 3 stark), der Aufprall liegt bei 45 % der Dauer', async () => {
  for (const [dm, stufe] of [[0, 1], [1, 1], [2, 2], [3, 3]]) {
    let ram = null; const hero = { name: 'Ida', hp: 400 }, ziel = { name: 'Ziel', hp: 400 }, players = [{ heroes: [hero] }, { heroes: [ziel] }];
    const e = { gs: { players }, wirkerBesiegt: (h) => h.hp <= 0, opponentOf: () => 1, effectiveSchoolLevelForCaster: () => dm, _broadcastEvent() {}, async _delay() {}, async rammeBisKontakt(ev) { ram = ev; }, sync() {}, async checkGameOver() {}, async actionDealDamage() {} };
    try { await require('../cards/effects/phoenix-tackle').hooks.onPlay({ _engine: e, cardOwner: 0, cardHeroOwner: 0, cardHeroIdx: 0, players, async promptDamageTarget() { return { type: 'hero', owner: 1, heroIdx: 0 }; }, async dealDamage() {} }); } catch (x) { if (!ram) throw x; }
    assert.equal(ram.trailType, 'phoenix'); assert.equal(ram.stufe, stufe);
  }
  const E = require('../cards/effects/_engine').GameEngine, wartet = []; await E.prototype.rammeBisKontakt.call({ _broadcastEvent() {}, _rammLadenMs: 0, _delay: async (ms) => wartet.push(ms) }, { trailType: 'phoenix', duration: 2000 });
  assert.ok(wartet.reduce((a, b) => a + b, 0) >= 900 && wartet.reduce((a, b) => a + b, 0) <= 960, String(wartet));
});

test('Rain of Arrows: erst leuchten die zählenden Creatures auf, dann regnet es; ohne Creatures kein Aufleuchten', async () => {
  for (const n of [0, 3]) {
    const lauf = [], gs = { turn: 1, players: [{}, {}], hoptUsed: {} }, inst = (i) => ({ name: 'Cute Cheese', controller: 0, zone: 'support', heroIdx: 0, zoneSlot: i }), e = { gs, claimHOPT: () => true, log() {}, sync() {}, creaturesMitHeld() { return this.cardInstances; }, cardInstances: Array.from({ length: n }, (_, i) => inst(i)), physicalSide: () => 0, _broadcastEvent: (ev, d) => lauf.push([ev, d.helfer.length]), _delay: async (ms) => lauf.push(ms), _getCardDB: () => new Proxy({}, { get: () => ({ cardType: 'Creature' }) }), getEffectiveCardData: () => ({ cardType: 'Creature' }), effectiveCardData: () => ({ cardType: 'Creature' }) };
    await require('../cards/effects/rain-of-arrows').hooks.onPlay({ _engine: e, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0, players: [{ heroes: [{ name: 'Alice', hp: 100 }] }, { heroes: [] }], card: {}, async aoeHit(c) { await c.vorTreffern(); lauf.push('regen'); return { heroes: [], creatures: [] }; } });
    assert.deepEqual(lauf, n ? [['play_arrow_muster', 3], 580, 'regen'] : ['regen']);
  }
});

// ── Tiefsee gegen Toras (app-fx-146) ──
test('app-fx-146: gebaut, verdrahtet, Einschlag und Wirkung auf demselben Zeitpunkt', () => {
  const c = 'public/app-fx-146.jsx', b = require('../cards/effects/_film-szenen-shared'), brett = lies('public/app-board.jsx');
  assert.ok(lies('scripts/build.js').includes("'app-fx-146'") && lies('public/index.html').includes('/dist/app-fx-146.js'));
  for (const n of ['WICKEL_MS', 'WOLF_MS', 'HARPYIE_MS', 'TENTAKEL_MS', 'DOOM_MS', 'KRAFT_MS', 'ESSENZ_MS']) assert.equal(zahl(c, n), b[n], n);
  for (const [ev, datei] of [['play_mummy_wrap', 'deepsea-mummy'], ['play_werewolf_maul', 'deepsea-werewolf'], ['play_harpy_feathers', 'metal-harpyformer'], ['play_god_tentacles', 'dark-deepsea-god'], ['play_doom_explosions', 'book-of-doom'], ['play_critical_charge', 'critical-strike'], ['play_gift_essence', 'divine-gift-of-sacrifice']]) {
    assert.ok(brett.includes(`['${ev}', `), ev); assert.ok(lies(`cards/effects/${datei}.js`).includes(`'${ev}'`), datei);
  }
  assert.ok(/FILM146\.forEach\(\(\[n, f\]\) => socket\.on/.test(brett) && /FILM146\.forEach\(\(\[n, f\]\) => socket\.off/.test(brett));
  assert.ok(brett.includes('<window.PpFx146Wickel') && brett.includes('ebene="hinten"') && brett.includes('ebene="vorn"'), 'Bandagen und Kugeln hängen an der Figur');
});

test('Deepsea Mummy: erst gelandet, dann die Bandagen, dann die Betäubung mit Bild-Marke; Creatures ebenso', async () => {
  const b = require('../cards/effects/_film-szenen-shared'), karte = require('../cards/effects/deepsea-mummy');
  for (const ziel of [{ type: 'hero', owner: 1, heroIdx: 1 }, { type: 'equip', owner: 1, heroIdx: 0, slotIdx: 2, cardInstance: { name: 'X' } }]) {
    const lauf = [], inst = { zone: 'support', heroIdx: 2, zoneSlot: 0, owner: 0, name: 'Deepsea Mummy' };
    const e = { gs: { turn: 1, players: [{}, {}] }, physicalSide: () => 0, sync: () => lauf.push('sync'), log() {}, _delay: async (ms) => lauf.push(ms), _broadcastEvent: (n, d) => lauf.push([n, d]), async addHeroStatus(o, h, n, opts) { lauf.push([n, opts.optik, opts.animationType]); }, async applyCreatureStatus(i, n, opts) { lauf.push([n, opts.optik, undefined]); return true; } };
    const ctx = { _engine: e, card: inst, cardName: inst.name, cardOwner: 0, cardController: 0, players: e.gs.players, promptDamageTarget: async () => ziel, promptConfirmEffect: async () => true, async promptConfirm() { return true; } };
    await karte.hooks.onPlay(ctx);
    const i = lauf.findIndex((x) => x[0] === 'play_mummy_wrap'); assert.ok(i > 1, 'nach der Landung'); assert.deepEqual(lauf[i][1], { from: { owner: 0, heroIdx: 2, zoneSlot: 0 }, to: b.zielZone(ziel) });
    assert.equal(lauf[i + 1], b.WICKEL_MS); assert.deepEqual(lauf[i + 2], ['stunned', 'bandagen', undefined]);
    assert.ok(!lauf.some((x) => x[1] && x[1].type === 'electric_strike'), 'kein Blitz mehr dazu');
  }
});

test('Bild-Marke der Betäubung an Creatures: verschwindet mit der nächsten fremden Betäubung', () => {
  assert.match(lies('cards/effects/_engine.js'), /if \(statusName === 'stunned'\) \{ if \(opts\.optik\) inst\.counters\.stunOptik = opts\.optik; else delete inst\.counters\.stunOptik; \}/);
});

// ── Deepsea-Tausch: der Schleim (app-fx-156) ──
test('app-fx-156: gebaut, verdrahtet, Blatt vorhanden; ohne Schleim bleiben die Blasen', () => {
  const brett = lies('public/app-board.jsx'), c = lies('public/app-fx-156.jsx');
  assert.ok(lies('scripts/build.js').includes("'app-fx-156'") && lies('public/index.html').includes('/dist/app-fx-156.js'));
  assert.match(brett, /type === 'deepsea_ooze'/); assert.match(brett, /window\.ppFx156Ooze\(\{ zoneEl, phase: rest\.phase \}\)/); assert.match(brett, /type = 'deep_sea_bubbles';/);
  const b = require('fs').readFileSync(require('path').join(__dirname, '..', 'public', 'anim', 'deepsea-ooze.png')), zahlen = /BB = (\d+), BH = (\d+), FUSS = \d+, AUF = \d+, LEER = (\d+)/.exec(c).slice(1).map(Number);
  assert.equal(b.readUInt32BE(16), zahlen[0] * zahlen[2], 'Breite des Blatts'); assert.equal(b.readUInt32BE(20), zahlen[1] * 2 + 1, 'Höhe des Blatts');
});

test('Deepsea-Effekte senden den Schleim, fremde Rücknahmen behalten ihr Bild', async () => {
  const { returnSupportCreatureToHand } = require('../cards/effects/_deepsea-shared');
  for (const [opts, erwartet] of [[{ schleim: true }, ['deepsea_ooze', 'ab']], [{ schleim: 'halten' }, ['deepsea_ooze', 'halten']], [{}, ['deep_sea_bubbles', undefined]], [{ animationType: 'summon' }, ['summon', undefined]]]) {
    const inst = { id: 1, name: 'Deepsea Mummy', zone: 'support', owner: 0, heroIdx: 1, zoneSlot: 2, counters: {} }, ps = { username: 'A', hand: [], supportZones: [[], [[], [], ['Deepsea Mummy']]] }, bild = [];
    const e = new Proxy({ gs: { turn: 3, players: [ps, {}] }, cardInstances: [inst], physicalSide: () => 0, kontrolleurVon: () => 0, kartenBesitzerVon: () => 0, _broadcastEvent: (n, d) => { if (n === 'play_zone_animation') bild.push([d.type, d.phase, d.owner, d.heroIdx, d.zoneSlot]); }, _getCardDB: () => ({}), runHooks: async () => {} }, { get: (o, k) => (k in o ? o[k] : () => false) });
    const r = await returnSupportCreatureToHand(e, inst, 'X', { kosten: true, ...opts }); assert.ok(r.returned); assert.deepEqual(bild, [[...erwartet, 0, 1, 2]]);
  }
  for (const [d, s] of [['deepsea-monstrosity', /schleim: true/], ['dark-deepsea-god', /schleim: 'halten'/], ['deepsea-encounter', /schleim: 'halten'/], ['divine-gift-of-the-deepsea', /schleim: 'halten'/]]) assert.match(lies(`cards/effects/${d}.js`), s);
  assert.match(lies('cards/effects/_engine.js'), /kind === 'swap' && k\.data\.bouncedName\) this\._broadcastEvent\('play_zone_animation', \{ type: 'deepsea_ooze'[^\n]*phase: 'weg' \}/, 'negierte Beschwörung: er versickert');
});

// ── Weihnachtsduell (app-fx-147) ──
test('app-fx-147: Feuersäulen und Münzfontäne gebaut und verdrahtet; der Schaden fällt erst, wenn die mittlere Säule steht', async () => {
  const c = 'public/app-fx-147.jsx', brett = lies('public/app-board.jsx');
  assert.ok(lies('scripts/build.js').includes("'app-fx-147'") && lies('public/index.html').includes('/dist/app-fx-147.js'));
  assert.match(brett, /type === 'flame_pillars' && window\.ppFx147Saeulen/); assert.match(brett, /art === 'truhe' && window\.ppFx147Truhe/);
  const warte = +/type: 'flame_pillars',[\s\S]*?_delay\((\d+)\)/.exec(lies('cards/effects/dance-of-the-flame-pillars.js'))[1]; assert.ok(zahl(c, 'MITTE_MS') + 60 <= warte, `${zahl(c, 'MITTE_MS')} gegen ${warte}`);
  const lauf = [], e = { gs: { players: [{ username: 'A' }] }, _broadcastEvent: (n, d) => lauf.push([n, d]), _delay: async () => {}, actionGainGold: async (p, n) => lauf.push(['gold', n]), log() {} };
  await require('../cards/effects/treasure-chest').resolve(e, 0); assert.deepEqual(lauf, [['play_gold_coins', { owner: 0, art: 'truhe' }], ['gold', 10]]);
});

// ── Trixie gegen Lilia (app-fx-148) ──
test('app-fx-148: Rankenfesseln hängen an der Aktionssperre durch Plant Golem; Bilder im Figurenraster, nur Palettenfarben, hinter der Figur nichts', () => {
  const c = lies('public/app-fx-148.jsx'), brett = lies('public/app-board.jsx'), palette = lies('data/palette.json').toLowerCase();
  assert.ok(lies('scripts/build.js').includes("'app-fx-148'") && lies('public/index.html').includes('/dist/app-fx-148.js'));
  assert.match(brett, /actionBlockedHeroes\?\.\[i\] && [^\n]*'Plant Golem'[^\n]*'umrankt'/); assert.match(brett, /effekte\.includes\('umrankt'\) && window\.PpFx148Ranken/);
  assert.equal(require('../cards/effects/plant-golem').blocksHostHeroActions, true);
  const w = {}; new Function('window', 'React', /\(function \(root\) \{[\s\S]*?root\.ppFx148Ranken = ranken;/.exec(c)[0] + '\n})(window);')(w, {});
  const kern = { x0: 10, x1: 26, y0: 4, y1: 34 }, voll = w.ppFx148Ranken(kern, 18, 1, 0), klein = w.ppFx148Ranken(kern, 18, 0.1, 0);
  assert.ok(voll.length > 40 && klein.length < voll.length / 2 && !w.ppFx148Ranken(kern, 18, 0, 0).length, 'wächst');
  for (const [x, y, , , f] of voll) { assert.ok(palette.includes(f), f); assert.ok(x > kern.x0 - 5 && x < kern.x1 + 5 && y > kern.y0 && y <= kern.y1 + 1, `${x}|${y}`); }
});

test('app-fx-148: Burning Finger — der Hero stürmt ans Ziel, dann der Feuerschnitt, dann der Schaden; auf sich selbst ohne Ansturm', async () => {
  const c = 'public/app-fx-148.jsx'; assert.match(lies('public/app-board.jsx'), /window\.ppFx148Schnitt && window\.ppFx148Schnitt\(\{ zoneEl: el \}\)/);
  for (const selbst of [false, true]) {
    const lauf = [], held = { name: 'Thorad', hp: 100 }, feind = { name: 'Mizune', hp: 300 }, players = [{ heroes: [held] }, { heroes: [feind] }];
    const e = { wirkerBesiegt: () => false, effectiveSchoolLevelForCaster: () => 1, rammeBisKontakt: async (o) => { lauf.push(['sturm', o.sourceOwner, o.sourceHeroIdx, o.targetOwner, o.targetHeroIdx]); }, _broadcastEvent: (n) => lauf.push(n), _delay: async (ms) => lauf.push(ms), sync() {} };
    await require('../cards/effects/burning-finger').hooks.onPlay({ _engine: e, cardOwner: 0, cardHeroIdx: 0, players, promptDamageTarget: async () => ({ type: 'hero', owner: selbst ? 0 : 1, heroIdx: 0 }), dealDamage: async (h, n) => lauf.push(['schaden', h.name, n]) });
    assert.deepEqual(lauf, [...(selbst ? [] : [['sturm', 0, 0, 1, 0]]), 'burning_finger_slash', zahl(c, 'TREFFER_MS'), ['schaden', selbst ? 'Thorad' : 'Mizune', 100]]);
  }
});

test('app-fx-149: Bomblebee und Carpet Bomblebee — die Biene fliegt ab ihrer eigenen Zone, der Schaden fällt mit dem Einschlag', async () => {
  const c = 'public/app-fx-149.jsx', brett = lies('public/app-board.jsx'), hin = zahl(c, 'AB_MS') + zahl(c, 'FLUG_MS');
  assert.ok(lies('scripts/build.js').includes("'app-fx-149'") && lies('public/index.html').includes('/dist/app-fx-149.js')); assert.match(brett, /window\.ppFx149Biene\(\{ vonEl: filmZone\(rest\.von\)/);
  for (const [karte, n] of [['bomblebee', 1], ['carpet-bomblebee', 3], ['carpet-bomblebee', 1]]) {
    const lauf = [], heroes = Array.from({ length: n }, (_, i) => ({ name: 'H' + i, hp: 400 })), inst = { id: 7, controller: 0, owner: 0, heroIdx: 2, zoneSlot: 1 };
    const e = { gs: { turn: 3, players: [{ username: 'A' }, { heroes }] }, cardInstances: [], opponentOf: () => 1, physicalSide: () => 0, heroesControlledBy: () => heroes.map((hero, heroIdx) => ({ physOwner: 1, heroIdx, hero })), heldKreaturenZiele: () => [], _getCardDB: () => ({}),
      promptEffectTarget: async () => ['hero-1-0'], _broadcastEvent: (n_, d) => lauf.push(d), _delay: async (ms) => lauf.push(ms), actionDealDamage: async () => lauf.push('schaden'), dealDamageToTargets: async () => lauf.push('schaden'), log() {}, sync() {} };
    await require('../cards/effects/' + karte).runOpponentDeathPayload(e, inst);
    const bilder = lauf.slice(0, n); assert.ok(bilder.every((d) => d.type.startsWith('bomblebee_') && d.von.heroIdx === 2 && d.von.zoneSlot === 1)); assert.deepEqual(lauf.slice(n), [hin + (n - 1) * zahl(c, 'FOLGE_MS'), 'schaden']);
    if (karte === 'carpet-bomblebee') assert.deepEqual(bilder.map((d) => [d.folge, (d.strecke || []).length]), Array.from({ length: n }, (_, i) => [i, i ? 0 : n]));
  }
});

test('app-fx-150: Tharx — das Kriegshorn erklingt vor dem Ziehen, dann leuchten genau die mitgezählten Creatures auf', () => {
  const karte = lies('cards/effects/tharx-the-never-losing-general.js'), fx = lies('public/app-fx-150.jsx');
  assert.ok(lies('scripts/build.js').includes("'app-fx-150'") && lies('public/index.html').includes('/dist/app-fx-150.js')); assert.match(fx, /ANIM_REGISTRY\.war_horn = /);
  assert.ok(fs.existsSync(path.join(__dirname, '../public/sounds/war_horn.ogg'))); assert.match(lies('public/app-shared.jsx'), /war_horn: \[/);
  const horn = karte.indexOf("type: 'war_horn'"), licht = karte.indexOf("type: 'gold_sparkle'"), zieht = karte.indexOf('actionDrawCards(pi, drawCount)'); assert.ok(horn > 0 && horn < licht && licht < zieht);
});
