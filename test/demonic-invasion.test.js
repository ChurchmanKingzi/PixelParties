'use strict';
// Demonic Invasion (Spell/Reaction, Destruction Magic Lv1) — Reaktion auf JEDE Kreaturen-Beschwörung (beide Spieler); Schaden = 50 × Kreaturen, die in diesem Zug VOR ihr
// beschworen wurden (max 150); höchstens 1 „Demonic Invasion" je Spieler und Zug. Echte Engine: Zähler in `runHooks`, Fenster-Bedingung, Auflösung, Animations-Verdrahtung.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/demonic-invasion');

const CARD = 'Demonic Invasion';
const KREATUR = 'Loyal Rottweiler';
const raw = require('../data/cards.json');
const karte = (n) => (raw.cards || raw).find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu({ turn = 5 } = {}) {
  const leer = () => [[], [], []];
  const held = (n, hp) => ({ name: n, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} });
  const gs = { turn, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's0', hand: [CARD], heroes: [held('I0', 600), { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [[['Destruction Magic'], [], []], leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [CARD], heroes: [held('G0', 600), { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [[['Destruction Magic'], [], []], leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e.isPuzzle = true; e.showTriggeredEffect = async () => {};
  e.performKettenfenster = async () => ({ negated: false });
  e.promptGeneric = async () => ({ cancelled: true }); e._cpuPlayerIdx = 1;
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  e._trackCard('I0', 0, 'hero', 0); e._trackCard('G0', 1, 'hero', 0);
  const t = { e, gs, ereignisse, wahl: null };
  // Zielwahl der Auflösung ersetzen: `t.wahl` = { type, owner, heroIdx, slotIdx, cardInstance }
  const orig = e._createContext.bind(e);
  e._createContext = (...a) => { const c = orig(...a); c.promptDamageTarget = async (cfg) => { t.cfg = cfg; return t.wahl; }; return c; };
  return t;
}
/** Beschwört `n` Kreaturen von Spieler `pi` über den Hook (wie die Engine bei einer Beschwörung), gibt die Hook-Kontexte zurück. */
async function beschwoere(t, pi, n, extra = {}) {
  const ctxs = [];
  for (let i = 0; i < n; i++) {
    const c = { _engine: t.e, toZone: 'support', enteringCard: { name: KREATUR, controller: pi, owner: pi }, cardOwner: pi, cardHeroOwner: pi, ...extra };
    await t.e.runHooks('onCardEnterZone', c);
    ctxs.push(c);
  }
  return ctxs;
}
const held = (t, o, h = 0) => ({ type: 'hero', owner: o, heroIdx: h, cardName: t.gs.players[o].heroes[h].name });

test('Kartendaten: Text, Reaktion, Karten-Bild, Academy-Kopien', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Reaction'); assert.equal(k.spellSchool1, 'Destruction Magic'); assert.equal(k.level, 1);
  assert.equal(k.effect, 'Play this card immediately when either player summons a Creature. Choose a target and deal damage to it equal to 50 times the number of Creatures summoned before it this turn, to a maximum of 150. You can only play 1 "Demonic Invasion" per turn.');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/Demonic_Invasion.png')));
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'Demonic_Invasion');
});

test('Skript-Verträge', () => {
  assert.equal(S.isReaction, true); assert.deepEqual(S.activeIn, ['hand']); assert.equal(S.spellPlayCondition(), false);
  assert.equal(S._test.DMG_PRO_KREATUR, 50); assert.equal(S._test.MAX_KREATUREN, 3);
});

test('Zähler: über beide Spieler, Umsetzen zählt nicht, neuer Zug beginnt bei 0', async () => {
  const t = neu();
  const a = await beschwoere(t, 0, 1);
  const b = await beschwoere(t, 1, 1);
  const c = await beschwoere(t, 0, 1, { _isMove: true });
  const d = await beschwoere(t, 0, 1);
  assert.equal(a[0]._vorherBeschworen, 0);
  assert.equal(b[0]._vorherBeschworen, 1, 'Gegner-Beschwörung zählt mit');
  assert.equal(c[0]._vorherBeschworen, undefined, 'Umsetzen ist keine Beschwörung');
  assert.equal(d[0]._vorherBeschworen, 2);
  t.gs.turn += 1;
  const f = await beschwoere(t, 1, 1);
  assert.equal(f[0]._vorherBeschworen, 0, 'neuer Zug');
});

test('Zähler: Nicht-Kreaturen zählen nicht', async () => {
  const t = neu();
  await t.e.runHooks('onCardEnterZone', { _engine: t.e, toZone: 'support', enteringCard: { name: 'Fireball', controller: 0, owner: 0 }, cardOwner: 0 });
  const [x] = await beschwoere(t, 0, 1);
  assert.equal(x._vorherBeschworen, 0);
});

test('Bedingung: nur im Beschwörungsfenster, ab einer vorherigen Kreatur, einmal je Spieler und Zug', () => {
  const t = neu();
  const ket = (vorher) => ({ hookName: 'onCreatureSummoned', hookCtx: { vorher } });
  assert.equal(S.reactionCondition(t.gs, 0, t.e, ket(0)), false, 'vorher 0 = 0 Schaden = unspielbar');
  assert.equal(S.reactionCondition(t.gs, 0, t.e, ket(1)), true);
  assert.equal(S.reactionCondition(t.gs, 1, t.e, ket(4)), true, 'auch der Gegner des Beschwörers');
  assert.equal(S.reactionCondition(t.gs, 0, t.e, { hookName: 'onCardPlayed', hookCtx: { vorher: 2 } }), false);
  S.stempelBeiAktivierung(t.e, 0);
  assert.equal(S.reactionCondition(t.gs, 0, t.e, ket(2)), false, 'je Zug nur einmal');
  assert.equal(S.reactionCondition(t.gs, 1, t.e, ket(2)), true, 'Gegner hat eigene Grenze');
  t.gs.turn += 1;
  assert.equal(S.reactionCondition(t.gs, 0, t.e, ket(2)), true, 'nächster Zug');
});

for (const [vorher, soll] of [[1, 50], [2, 100], [3, 150], [7, 150]]) {
  test(`Auflösung: ${vorher} vorherige Kreaturen → ${soll} Schaden an einem Helden (Deckel 150)`, async () => {
    const t = neu();
    t.e._summonWindow = { vorher };
    t.wahl = held(t, 1);
    const hp0 = t.gs.players[1].heroes[0].hp;
    const ok = await S.resolve(t.e, 0, null, null, [{ casterOwner: 0, casterHeroIdx: 0 }], 0);
    assert.equal(ok, true);
    assert.equal(t.gs.players[1].heroes[0].hp, hp0 - soll);
    const ev = t.ereignisse.find(x => x[0] === 'play_demonic_invasion');
    assert.deepEqual(ev[1], { owner: 1, heroIdx: 0, zoneSlot: -1, anzahl: Math.min(3, vorher) });
    assert.equal(t.cfg.damageType, 'destruction_spell'); assert.equal(t.cfg.cancellable, false);
    assert.equal(t.gs.hoptUsed['demonic-invasion:0'], t.gs.turn, 'Stempel gesetzt');
  });
}

test('Auflösung: eigener Held ist erlaubtes Ziel; ohne vorherige Kreatur kein Effekt', async () => {
  const t = neu();
  t.e._summonWindow = { vorher: 2 };
  t.wahl = held(t, 0);
  await S.resolve(t.e, 0, null, null, [{ casterOwner: 0, casterHeroIdx: 0 }], 0);
  assert.equal(t.gs.players[0].heroes[0].hp, 500);
  const t2 = neu(); t2.e._summonWindow = { vorher: 0 }; t2.wahl = held(t2, 1);
  assert.equal(await S.resolve(t2.e, 0, null, null, [{ casterOwner: 0, casterHeroIdx: 0 }], 0), false);
  assert.equal(t2.gs.players[1].heroes[0].hp, 600);
});

test('Zeiten der Animation decken sich mit der Client-Datei', () => {
  const js = lies('public/app-fx-104.jsx');
  assert.match(js, /RISS_MS = 520, STAFFEL_MS = 240, FLUG_MS = 320/);
  assert.equal(S._test.trefferMs(1), 840); assert.equal(S._test.trefferMs(3), 1320);
});

test('Verdrahtung: Build-Liste, index.html, Brett-Ereignis, Klänge existieren, Horned-Demon-Sheet', () => {
  assert.ok(lies('scripts/build.js').includes("'app-fx-104'"));
  assert.ok(lies('public/index.html').includes('/dist/app-fx-104.js'));
  const b = lies('public/app-board.jsx');
  assert.ok(b.includes("socket.on('play_demonic_invasion', onDemonicInvasion)") && b.includes("socket.off('play_demonic_invasion', onDemonicInvasion)"));
  const js = lies('public/app-fx-104.jsx');
  const namen = new Set([...js.matchAll(/\[[^\]\n]*?, '([a-z_]+)', \{/g)].map(m => m[1]));
  assert.ok(namen.size >= 6, 'Klänge gefunden');
  for (const n of namen) assert.ok(fs.existsSync(path.join(__dirname, '..', 'public/sounds', n + '.ogg')) || fs.readdirSync(path.join(__dirname, '..', 'public/sounds')).some(f => f.startsWith(n + '.')), n);
  assert.ok(js.includes('/data/creature-animations/horned-demon.png'));
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/creature-animations/horned-demon.png')));
});

// ── Beschwörungspfade: jeder Weg einer Kreatur ins Support-Feld öffnet das Fenster (auch mit `_skipReactionCheck: true`, wie Platzieren/Tokens/Tausch) ──
async function pfad(extra, { zuerst = 1 } = {}) {
  const t = neu();
  const fenster = [];
  const orig = t.e.runHooks.bind(t.e);
  t.e.runHooks = async (h, c) => { if (h === 'onCreatureSummoned') fenster.push({ vorher: c.vorher, name: c.cardName }); return orig(h, c); };
  await beschwoere(t, 0, zuerst);
  const inst = t.e._trackCard(KREATUR, 1, 'support', 0, 1);
  await t.e.runHooks('onCardEnterZone', { _engine: t.e, enteringCard: Object.assign(inst, extra.karte || {}), toZone: 'support', toHeroIdx: 0, ...extra.ctx });
  return { t, fenster: fenster.slice(zuerst) };
}
test('Beschwörungspfade: Platzieren mit _skipReactionCheck öffnet das Fenster und kennt die vorherigen Kreaturen', async () => {
  const { fenster } = await pfad({ ctx: { _skipReactionCheck: true, _isPlacement: true } }, { zuerst: 2 });
  assert.equal(fenster.length, 1); assert.equal(fenster[0].vorher, 2);
});
test('Beschwörungspfade: Umsetzen, verdeckt Gesetztes und Puppets (_keinFenster) öffnen keins und zählen nicht', async () => {
  for (const extra of [{ ctx: { _skipReactionCheck: true, _isMove: true } }, { ctx: { _skipReactionCheck: true }, karte: { faceDown: true } }, { ctx: { _skipReactionCheck: true, _keinFenster: true } }]) {
    const { t, fenster } = await pfad(extra);
    assert.equal(fenster.length, 0);
    if (!extra.ctx._keinFenster) assert.equal(t.gs._beschworenDiesenZug.n, 1, 'nicht mitgezählt');
  }
});
test('Beschwörungspfade: Nicht-Kreaturen (Anhängsel/Ausrüstung) öffnen kein Beschwörungsfenster', async () => {
  const t = neu();
  const fenster = [];
  const orig = t.e.runHooks.bind(t.e);
  t.e.runHooks = async (h, c) => { if (h === 'onCreatureSummoned') fenster.push(c); return orig(h, c); };
  const inst = t.e._trackCard('Fireball', 0, 'support', 0, 2);
  await t.e.runHooks('onCardEnterZone', { _engine: t.e, enteringCard: inst, toZone: 'support', toHeroIdx: 0, _skipReactionCheck: true });
  assert.equal(fenster.length, 0);
});
test('Beschwörungspfade: Reaktion wird auch bei einer Platzier-Beschwörung angeboten', async () => {
  const t = neu();
  const fragen = [];
  t.e.promptGeneric = async (pi, d) => { fragen.push([pi, d]); return { cancelled: true }; };
  await beschwoere(t, 0, 1);
  const inst = t.e._trackCard(KREATUR, 0, 'support', 0, 1);
  await t.e.runHooks('onCardEnterZone', { _engine: t.e, enteringCard: inst, toZone: 'support', toHeroIdx: 0, _skipReactionCheck: true, _isPlacement: true });
  assert.ok(fragen.some(([pi, d]) => pi === 1 && /Demonic Invasion/.test(JSON.stringify(d))), 'Gegner wird gefragt');
});

test('Beschwörungspfade: Token mit Kreaturen-Override (Biomancy/Boulder) zählt und öffnet das Fenster', async () => {
  const t = neu();
  const fenster = [];
  const orig = t.e.runHooks.bind(t.e);
  t.e.runHooks = async (h, c) => { if (h === 'onCreatureSummoned') fenster.push(c.vorher); return orig(h, c); };
  await beschwoere(t, 0, 1);
  const tok = t.e._trackCard('Boulder in a Bottle', 0, 'support', 0, 2);
  tok.counters._cardDataOverride = { name: 'Boulder in a Bottle', cardType: 'Creature/Token', subtype: 'Token', hp: 100 };
  await t.e.runHooks('onCardEnterZone', { _engine: t.e, enteringCard: tok, toZone: 'support', toHeroIdx: 0, _isPlacement: true });
  assert.deepEqual(fenster, [0, 1]);
});

test('Beschwörungspfade: keiner der Platzier-Pfade setzt für Kreaturen noch _skipReactionCheck auf onCardEnterZone', () => {
  const dir = path.join(__dirname, '..', 'cards', 'effects');
  const erlaubt = new Set(['_engine.js']);   // _engine: Puppets (`opts.skipReactionCheck === true`) und Nicht-Kreaturen-Zweige
  for (const f of ['_biomancy-shared.js', '_deepsea-shared.js', '_teocuilatl-shared.js', 'barker-the-monster-tamer.js', 'boulder-in-a-bottle.js', 'card-game-player-inya.js', 'cardinal-beast-xuanwu.js',
    'create-illusion.js', 'cute-familiar.js', 'layn-master-of-deri-s-relic.js', 'lizbeth-the-reaper-of-the-light.js', 'loyal-rottweiler.js', 'mummy-maker-machine.js', 'mummy-token.js',
    'omikron-the-faceless-illusionist.js', 'staff-of-illusions.js', 'suspicious-monster.js', 'the-cosmic-depths.js']) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of s.matchAll(/runHooks\('onCardEnterZone',/g)) {
      let d = 0, j = s.indexOf('(', m.index);
      const i = j; for (; j < s.length; j++) { if (s[j] === '(') d++; else if (s[j] === ')' && !--d) break; }
      const body = s.slice(i, j);
      if (/toZone: '(support)'/.test(body) && !/_isMove|Anleger/.test(body)) assert.ok(!/_skipReactionCheck/.test(body), `${f}: onCardEnterZone mit _skipReactionCheck`);
    }
  }
});
