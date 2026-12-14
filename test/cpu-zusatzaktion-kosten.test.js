'use strict';
// CPU-Lernkanal „Kosten zahlen → Zusatzaktion" (Spielgestalter 14.12.2026, Fire Bolts: 200 statt 50 Rückstoß):
// Lage-Tags, Startwert, Entscheidung des Gehirns, Aufzeichnung als Form-1-Zeile und Fit im Trainer (echte Engine, echtes Skript).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const cpu = require('../cards/effects/_cpu');
const FB = require('../cards/effects/fire-bolts');
const DL = require('../cards/effects/_decision-log');
const ZK = require('../cards/effects/_zusatzaktion-kosten-shared');
const deckProfile = require('../cards/effects/_deck-profile');
const { buildDecisionChannels } = require('../scripts/training/decision-channels');

const KEY = 'Fire Bolts#Zusatzaktion';

function neu({ helden, hand = [], kreaturen = [], gegner = [{ name: 'Gegner A', hp: 400 }, { name: 'Gegner B', hp: 400 }], cpuSeite = 0 }) {
  const leer = () => [[], [], []];
  const hs = (liste) => [0, 1, 2].map(i => (liste[i]
    ? { name: liste[i].name, hp: liste[i].hp, maxHp: Math.max(liste[i].hp, 500), atk: 0, baseAtk: 0, statuses: {}, buffs: {} }
    : { name: null, hp: 0 }));
  const ab = [leer(), leer(), leer()];
  ab[0][0] = ['Destruction Magic', 'Destruction Magic', 'Destruction Magic'];
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, players: [
    { username: 'A', socketId: null, hand: [...hand], heroes: hs(helden), abilityZones: ab, supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Heal', 'Heal', 'Heal', 'Heal', 'Heal'], discardPile: [], deletedPile: [], areaZone: [], gold: 5 },
    { username: 'B', socketId: 's1', hand: [], heroes: hs(gegner), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Heal'], discardPile: [], deletedPile: [], areaZone: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {}; e.showTriggeredEffect = async () => {};
  e._cpuPlayerIdx = cpuSeite;
  e._deckProfileCache = [null, null];   // ohne gelerntes Profil: nur der Startwert
  e.actionLog = e.actionLog || [];
  let id = 900;
  for (const k of kreaturen) {
    e.cardInstances.push({ id: id++, name: k.name, zone: 'support', owner: 0, controller: 0, heroIdx: k.heroIdx, zoneSlot: k.slot, counters: { currentHp: k.hp } });
    gs.players[0].supportZones[k.heroIdx][k.slot] = [k.name];
  }
  cpu.installCpuBrain(e);
  DL.armLog(e, 0);
  return e;
}

/** Fire Bolts bis zur Frage spielen (die Zielwahl danach bricht ab). */
async function spiele(e) {
  let frage = null, antwort;
  const orig = e.promptGeneric.bind(e);
  e.promptGeneric = async (pi, pd) => {
    const a = await orig(pi, pd);
    if (pd.title === 'Fire Bolts — Enhanced Mode') { frage = pd; antwort = a; }
    return a;
  };
  // Wie doPlaySpell: die normale Hauptaktion zahlt (sonst bietet Fire Bolts den 200er-Weg gar nicht an).
  const zurueck = e.spielBezahlungSetzen(0, 'Fire Bolts', 'haupt');
  try {
  await FB.hooks.onPlay({ _engine: e, gameState: e.gs, cardOwner: 0, cardHeroIdx: 0, promptDamageTarget: async () => null });
  } finally { if (typeof zurueck === 'function') zurueck(); }
  return { frage, ja: e._confirmSaidYes(antwort), entscheid: e._fireBoltsEntscheid };
}

test('Preis ohne Unterschied (alle eigenen Ziele ≤ 50 HP): egal → CPU zahlt 200, Zeile im Protokoll', async () => {
  const e = neu({ helden: [{ name: 'Held 1', hp: 40 }, { name: 'Held 2', hp: 45 }], kreaturen: [{ name: 'Cute Dog', heroIdx: 0, slot: 0, hp: 30 }] });
  const r = await spiele(e);
  assert.equal(r.frage.decisionKey, KEY);
  assert.ok(r.frage.zusatzaktionKosten, 'Marke für das Gehirn');
  for (const t of ['za:rs:egal', 'za:grund:stirbt-sowieso', 'za:ziel:kreatur', 'za:ziel-hp:<=50', 'za:weg:aktion']) assert.ok(r.frage.lernTags.includes(t), t);
  assert.equal(r.ja, true);
  assert.equal(r.entscheid.recoilDamage, 200);
  const zeilen = e._decisionLog.filter(z => z.c === KEY);
  assert.equal(zeilen.length, 1);
  assert.equal(zeilen[0].a, 'optIn');
  assert.equal(zeilen[0].f, 1);
  assert.deepEqual(zeilen[0].g, r.frage.lernTags);
  assert.equal(e._zaGezahltZug, 5, 'Action Phase: die gesparte Hauptaktion bekommt einen weiteren Durchgang');
});

test('Held mit hohen HP, tödliche Folgekarte: CPU zahlt', async () => {
  const e = neu({ helden: [{ name: 'Held 1', hp: 900 }], hand: ['Fire Bolts'], gegner: [{ name: 'Gegner A', hp: 100 }, { name: 'Gegner B', hp: 400 }] });
  const r = await spiele(e);
  for (const t of ['za:rs:ueberlebt', 'za:rest:hi', 'za:folge:1', 'za:toedlich:ja']) assert.ok(r.frage.lernTags.includes(t), t);
  assert.equal(r.ja, true);
});

test('Nur 200 besiegt einen eigenen Helden: CPU lehnt ab; letzter Held: Veto', async () => {
  const zwei = neu({ helden: [{ name: 'Held 1', hp: 150 }, { name: 'Held 2', hp: 150 }], hand: ['Fire Bolts'], gegner: [{ name: 'Gegner A', hp: 100 }, { name: 'Gegner B', hp: 400 }] });
  const r = await spiele(zwei);
  assert.ok(r.frage.lernTags.includes('za:rs:tod-held'));
  assert.equal(r.ja, false);
  assert.equal(r.entscheid.recoilDamage, 50);

  const allein = neu({ helden: [{ name: 'Held 1', hp: 150 }], hand: ['Fire Bolts'], gegner: [{ name: 'Gegner A', hp: 100 }] });
  const r2 = await spiele(allein);
  assert.ok(r2.frage.lernTags.includes('za:rs:letzter'));
  assert.equal(r2.ja, false);
  assert.equal(ZK.prior(r2.frage.lernTags), -Infinity);
});

test('Ohne Folgekarte lehnt der Startwert ab — eine gelernte Form-1-Regel kippt das', async () => {
  const ohne = neu({ helden: [{ name: 'Held 1', hp: 600 }] });
  assert.equal((await spiele(ohne)).ja, false);
  const mit = neu({ helden: [{ name: 'Held 1', hp: 600 }] });
  mit._deckProfileCache = [{ games: 100000, optInRules: { [KEY]: { b: 0, d: { 'za:folge:0': 12 } } } }, null];
  assert.ok(deckProfile.optInScore(mit, 0, KEY, ['za:folge:0']) > 6);
  assert.equal((await spiele(mit)).ja, true);
});

test('Menschen sehen die Frage unverändert (keine Kanal-Felder)', () => {
  const e = neu({ helden: [{ name: 'Held 1', hp: 600 }], cpuSeite: 1 });
  assert.deepEqual(ZK.promptFelder(e, 0, { karte: 'Fire Bolts', art: 'rueckstoss', basis: 50, erhoeht: 200 }), {});
});

test('Trainer (Form 1) lernt die za-Tags je Schlüssel', () => {
  const spiele = [];
  let s = 1;
  const zufall = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let gi = 0; gi < 400; gi++) {
    const decisions = [];
    for (let k = 0; k < 3; k++) {
      const folge = zufall() < 0.5 ? '0' : '1';
      const f = zufall() < 0.5 ? 1 : 0;
      decisions.push({ a: 'optIn', c: KEY, f, w: f ? 'yes' : null, z: { t: 5, ph: 3 }, g: ['za:rs:ueberlebt', 'za:folge:' + folge],
        _y: 0.5 + (f ? (folge === '1' ? 0.15 : -0.15) : 0) + (zufall() - 0.5) * 0.3 });
    }
    spiele.push({ decisions });
  }
  const r = buildDecisionChannels(spiele, { label: (d) => d._y });
  const regel = r.optInRules[KEY];
  assert.ok(regel.d['za:folge:1'] > 5 && regel.d['za:folge:0'] < -5, JSON.stringify(regel));
});
