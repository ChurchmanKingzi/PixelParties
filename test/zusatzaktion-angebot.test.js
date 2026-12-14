'use strict';
// Wächter (Spielgestalter 14.12.2026): „Ja, das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind."
// Karten mit „you may <Kosten> to … as an additional Action" bieten die Zusatzaktion auch als erste Aktion der Action Phase an („Hauptaktion
// zuerst"): „Ja" zahlt die Kosten, das Spiel zählt als Zusatzaktion und die Hauptaktion bleibt frei; „Nein" = die Hauptaktion zahlt, keine Kosten.
// Kein Angebot, wenn die Hauptaktion das Spiel gar nicht bezahlt (Gewährung, Mission, Zuschlag, Effekt-Guss) oder Duigno Zusatzaktionen sperrt
// (`engine.zusatzaktionAngebotOffen`). Außerhalb der Action Phase bleibt jede Karte, wie sie war.
//  Teil A scannt Kartentext und Skripte: wer das Angebot im Text trägt, erklärt `freiwilligeZusatzaktion: true` (sonst erstattet server.js die
//          Hauptaktion nicht) und fragt über das Tor — oder steht mit Begründung in AUSNAHMEN.
//  Teil B prüft den CPU-Lernkanal der neuen Kosten-Arten (`_zusatzaktion-kosten-shared`).
//  Teil C spielt je Familie einen Vertreter über die echten Handler aus server.js (`zusatzaktion-angebot.spielweg.js`).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');
const cpu = require('../cards/effects/_cpu');
const DL = require('../cards/effects/_decision-log');
const ZK = require('../cards/effects/_zusatzaktion-kosten-shared');

const FX = path.join(__dirname, '..', 'cards', 'effects');

// ── Teil A: Kartentext ↔ Skript ──────────────────────────────────────────────────────────────────────────────────

const RE_ANGEBOT = /you may ([^.]*?) to ([^.]*?) as an additional action/i;
const RE_TOR = /zusatzaktionAngebotOffen|angebotGilt|hauptaktionsFall/;

// Treffer des Textmusters, die KEIN eigenes Angebot beim Ausspielen dieser Karte sind.
const AUSNAHMEN = {
  'Priest of Luna': 'Zusatzweg gilt laut Kartentext erst nach der ersten Aktion (`_priest-shared`), als erste Aktion zahlt immer die Hauptaktion',
  'Priest of Tempeste': 'wie Priest of Luna (`_priest-shared`)',
  'Calamitusk, the Chaorc War Chief': 'Geber: gewährt die Zusatzaktion einer ANDEREN Karte (Gewährung, kein eigenes Ausspielen)',
  'Chaorc Friendly Fireballer': 'Aktiv-Effekt der Kreatur auf dem Brett („have this Creature perform …"), kein Ausspielen aus der Hand',
  'Skeleton Priest': 'Aktiv-Effekt der Kreatur auf dem Brett („have … perform …"), kein Ausspielen aus der Hand',
  'Albrecht, the Nerd': 'ausgelöste Sofort-Beschwörung („immediately") außerhalb der Hauptaktion',
  'Aurora Borealis': 'der dritte Zauber läuft als Effekt-Guss des Zaubers, die Hauptaktion zahlt Aurora selbst',
  'Cute Annoyance Mini': 'ausgelöste Sofort-Beschwörung („immediately") außerhalb der Hauptaktion',
  'Criminal Monkee': 'ausgelöste Sofort-Beschwörung („immediately") außerhalb der Hauptaktion',
  'Fun-Fun Circus Clown': 'ausgelöste Sofort-Beschwörung („immediately") außerhalb der Hauptaktion',
};

// Karten mit dem Angebot in anderem Wortlaut („count as an additional Action", „make … count …", Wahl statt Kosten).
const ANDERER_WORTLAUT = ['Empty Armor', 'Blue-Ice Dragon', 'Knight of Kings [W]', 'Greatmaw Remora', 'Gate to the Armory', 'Live Show', 'Gather Intel', 'Spreading Rumor'];

function karten() {
  const db = require('../data/cards.json');
  return Array.isArray(db) ? db : Object.values(db);
}
function dateiVon(name) {
  const f = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.js';
  return path.join(FX, f);
}
// Skripttext samt direkt eingebundener Bausteine (`require('./_…')`).
function quelleMitBausteinen(datei) {
  const src = fs.readFileSync(datei, 'utf8');
  let alles = src;
  for (const m of src.matchAll(/require\('\.\/(_[a-z0-9-]+)(?:\.js)?'\)/g)) {
    const p = path.join(FX, m[1] + '.js');
    if (fs.existsSync(p)) alles += '\n' + fs.readFileSync(p, 'utf8');
  }
  return alles;
}

test('jede Karte mit „you may <Kosten> to … as an additional Action" erklärt freiwilligeZusatzaktion und fragt über das Tor', () => {
  const fehler = [];
  const gefunden = new Set();
  for (const c of karten()) {
    if (!RE_ANGEBOT.test(String(c.effect || ''))) continue;
    gefunden.add(c.name);
    if (AUSNAHMEN[c.name]) continue;
    const s = loadCardEffect(c.name);
    if (!s) { fehler.push(`${c.name}: kein Skript`); continue; }
    if (s.freiwilligeZusatzaktion !== true) fehler.push(`${c.name}: freiwilligeZusatzaktion fehlt (server.js erstattet die Hauptaktion sonst nicht)`);
    const datei = dateiVon(c.name);
    if (!fs.existsSync(datei)) { fehler.push(`${c.name}: Skriptdatei ${path.basename(datei)} nicht gefunden`); continue; }
    if (!RE_TOR.test(quelleMitBausteinen(datei))) fehler.push(`${c.name}: fragt nicht über zusatzaktionAngebotOffen/angebotGilt/hauptaktionsFall`);
  }
  for (const n of Object.keys(AUSNAHMEN)) {
    if (!gefunden.has(n)) fehler.push(`Ausnahme „${n}" trifft das Textmuster nicht mehr — aus AUSNAHMEN streichen oder Wortlaut prüfen`);
  }
  assert.deepEqual(fehler, []);
  assert.ok(gefunden.size >= 30, `Textmuster greift (${gefunden.size} Karten)`);
});

test('Karten mit anderem Wortlaut tragen das Angebot ebenfalls', () => {
  const fehler = [];
  for (const n of ANDERER_WORTLAUT) {
    const s = loadCardEffect(n);
    if (s?.freiwilligeZusatzaktion !== true) fehler.push(`${n}: freiwilligeZusatzaktion fehlt`);
    if (!RE_TOR.test(quelleMitBausteinen(dateiVon(n)))) fehler.push(`${n}: fragt nicht über das Tor`);
  }
  assert.deepEqual(fehler, []);
});

test('kein Kartenskript nutzt mehr „spielNimmtHauptaktion" zum Abschalten des Angebots', () => {
  const treffer = fs.readdirSync(FX).filter(f => f.endsWith('.js') && f !== '_engine.js')
    .filter(f => /spielNimmtHauptaktion/.test(fs.readFileSync(path.join(FX, f), 'utf8')));
  assert.deepEqual(treffer, []);
});

// ── Teil B: CPU-Lernkanal ───────────────────────────────────────────────────────────────────────────────────────

function engine({ helden = [{ name: 'Held 1', hp: 600 }], hand = [], kreaturen = [] } = {}) {
  const leer = () => [[], [], []];
  const hs = (liste) => [0, 1, 2].map(i => (liste[i]
    ? { name: liste[i].name, hp: liste[i].hp, maxHp: Math.max(liste[i].hp, 500), atk: 0, baseAtk: 0, statuses: {}, buffs: {} }
    : { name: null, hp: 0 }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, players: [
    { username: 'A', socketId: null, hand: [...hand], heroes: hs(helden), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Heal', 'Heal'], discardPile: [], deletedPile: [], areaZone: [], gold: 5 },
    { username: 'B', socketId: 's1', hand: [], heroes: hs([{ name: 'Gegner', hp: 400 }]), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Heal'], discardPile: [], deletedPile: [], areaZone: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {}; e.showTriggeredEffect = async () => {};
  e._cpuPlayerIdx = 0;
  e._deckProfileCache = [null, null];   // ohne gelerntes Profil: nur der Startwert
  e.actionLog = e.actionLog || [];
  let id = 900;
  for (const k of kreaturen) {
    e.cardInstances.push({ id: id++, name: k.name, zone: 'support', owner: 0, controller: 0, heroIdx: k.heroIdx, zoneSlot: k.slot, turnPlayed: k.turnPlayed ?? 1, counters: { currentHp: 50 } });
    gs.players[0].supportZones[k.heroIdx][k.slot] = [k.name];
  }
  cpu.installCpuBrain(e);
  DL.armLog(e, 0);
  return e;
}
const tags = (e, kosten) => ZK.tagsFuer(e, 0, { karte: 'X', ...kosten });

test('Kosten-Arten: Startwert zahlt bei billigem/belanglosem Preis, wägt echte Verluste ab', () => {
  const e = engine();
  const egal = (k) => assert.equal(ZK.prior(tags(e, k)), ZK.PRIOR_EGAL, JSON.stringify(k));
  egal({ art: 'aufdecken' });
  egal({ art: 'status', wirkung: 'heilen', eigen: true });
  egal({ art: 'karten', quelle: 'brett-gegner' });
  egal({ art: 'nachteil', was: 'handsperre', betroffen: 0 });
  // Billig (Ablage) schlägt Verlust (Hand/Surprise) schlägt Nachteil; das Zugende (Gate to the Armory) zahlt nie von selbst.
  const p = (k) => ZK.prior(tags(e, k));
  assert.ok(p({ art: 'karten', quelle: 'ablage' }) > p({ art: 'karten', quelle: 'ueberraschung' }));
  assert.ok(p({ art: 'abwurf', anzahl: 1 }) > p({ art: 'status', wirkung: 'zufuegen' }));
  assert.ok(p({ art: 'nachteil', was: 'zugende' }) < -10);
  assert.ok(tags(e, { art: 'abwurf', anzahl: 2 }).includes('za:abwurf:2'));
  // Opfer: Stufe-0-Kreatur ist billig, sonst Verlust; ohne Kandidaten egal (die Karte fragt dann gar nicht).
  const e2 = engine({ kreaturen: [{ name: 'Pawn of Kings [W]', heroIdx: 0, slot: 0 }, { name: 'Cute Dog', heroIdx: 1, slot: 0 }] });
  const t2 = tags(e2, { art: 'opfer', kandidaten: [900] });
  assert.ok(t2.includes('za:rs:gering') && t2.includes('za:opfer-stufe:0') && t2.includes('za:opfer-zahl:1'), JSON.stringify(t2));
  assert.ok(tags(e2, { art: 'opfer', kandidaten: [] }).includes('za:rs:egal'));
});

test('Schaden an allen eigenen Zielen (The Salt Dunes): stirbt jeder eigene Held, ist es ein Veto', () => {
  const e = engine({ helden: [{ name: 'Held 1', hp: 40 }, { name: 'Held 2', hp: 30 }] });
  assert.ok(tags(e, { art: 'schaden-alle', betrag: 50 }).includes('za:rs:letzter'));
  assert.equal(ZK.prior(tags(e, { art: 'schaden-alle', betrag: 50 })), -Infinity);
  const dick = engine({ helden: [{ name: 'Held 1', hp: 900 }] });
  assert.notEqual(ZK.prior(tags(dick, { art: 'schaden-alle', betrag: 50 })), -Infinity);
});

test('Gehirn: Confirm und Options-Liste laufen durch den Kanal und landen als optIn-Zeile im Protokoll', async () => {
  const e = engine();
  // Confirm: Aufdecken kostet nichts → zahlen.
  const a = await e.promptGeneric(0, { type: 'confirm', title: 'Tobi, the Average Student', cancellable: true,
    ...ZK.promptFelder(e, 0, { karte: 'Tobi, the Average Student', art: 'aufdecken' }) });
  assert.equal(e._confirmSaidYes(a), true);
  // Options-Liste (Knight of Kings [W]): „special" = zahlen; die Sperre trifft keine Handkarte → egal → zahlen.
  const b = await e.promptGeneric(0, { type: 'optionPicker', title: 'Knight of Kings [W]', options: [{ id: 'special', label: 'S' }, { id: 'normal', label: 'N' }],
    ...ZK.promptFelder(e, 0, { karte: 'Knight of Kings [W]', art: 'nachteil', was: 'handsperre', betroffen: 0, ja: 'special', nein: 'normal' }) });
  assert.equal(b?.optionId, 'special');
  // Zugende (Gather Intel, Gate to the Armory): lohnt nie von selbst.
  const c = await e.promptGeneric(0, { type: 'optionPicker', title: 'Gather Intel', options: [{ id: 'ja', label: 'J' }, { id: 'nein', label: 'N' }],
    ...ZK.promptFelder(e, 0, { karte: 'Gather Intel', art: 'nachteil', was: 'zugende', ja: 'ja', nein: 'nein' }) });
  assert.equal(c?.optionId, 'nein');
  const zeilen = (e._decisionLog || []).filter(z => /#Zusatzaktion$/.test(z.c));
  assert.deepEqual(zeilen.map(z => [z.c, z.a, z.f]), [
    ['Tobi, the Average Student#Zusatzaktion', 'optIn', 1],
    ['Knight of Kings [W]#Zusatzaktion', 'optIn', 1],
    ['Gather Intel#Zusatzaktion', 'optIn', 0],
  ]);
  assert.equal(e._zaGezahltZug, 5, 'gezahlt in der Action Phase: die gesparte Hauptaktion bekommt einen weiteren Durchgang');
});

// ── Teil C: Spielweg über server.js ─────────────────────────────────────────────────────────────────────────────

test('Spielweg: Angebot als erste Aktion (Ja/Nein), keins unter Duigno oder Gewährung; Goldify ohne Angebot', () => {
  const { spawnSync } = require('child_process');
  const r = spawnSync(process.execPath, [path.join(__dirname, 'zusatzaktion-angebot.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
  const zeile = (r.stdout || '').split('\n').find(z => z.startsWith('ERGEBNIS '));
  assert.ok(zeile, `kein Ergebnis: ${r.stdout}\n${r.stderr}`);
  const out = JSON.parse(zeile.slice('ERGEBNIS '.length));
  for (const name of ['archerOfTeocuilatl', 'brainSpider', 'archer', 'boardOfKings']) {
    const f = out[name];
    const z = (k) => `${name}.${k}: ${JSON.stringify(f[k])}`;
    // „Ja": Kosten gezahlt, Zusatzaktion, die Hauptaktion bleibt frei (die Phase läuft weiter).
    assert.equal(f.ja.gespielt, true, z('ja'));
    assert.equal(f.ja.angebote.length, 1, z('ja'));
    assert.equal(f.ja.kostenBezahlt, true, z('ja'));
    assert.deepEqual(f.ja.folge, [false], z('ja'));
    assert.equal(f.ja.hauptaktionFrei, true, z('ja'));
    assert.equal(f.ja.phase, 3, z('ja'));
    // „Nein": die Hauptaktion zahlt, keine Kosten.
    assert.equal(f.nein.gespielt, true, z('nein'));
    assert.equal(f.nein.angebote.length, 1, z('nein'));
    assert.equal(f.nein.kostenBezahlt, false, z('nein'));
    assert.deepEqual(f.nein.folge, [true], z('nein'));
    assert.equal(f.nein.hauptaktionFrei, false, z('nein'));
    // Duigno: kein Angebot, die Hauptaktion zahlt.
    assert.equal(f.duigno.gespielt, true, z('duigno'));
    assert.deepEqual(f.duigno.angebote, [], z('duigno'));
    assert.equal(f.duigno.kostenBezahlt, false, z('duigno'));
    assert.deepEqual(f.duigno.folge, [true], z('duigno'));
    // Gewährung zahlt: kein Angebot, keine Kosten, die Hauptaktion bleibt frei, die Ladung ist verbraucht.
    assert.equal(f.gewaehrung.gespielt, true, z('gewaehrung'));
    assert.deepEqual(f.gewaehrung.angebote, [], z('gewaehrung'));
    assert.equal(f.gewaehrung.kostenBezahlt, false, z('gewaehrung'));
    assert.equal(f.gewaehrung.hauptaktionFrei, true, z('gewaehrung'));
    assert.equal(f.gewaehrung.ladung, 0, z('gewaehrung'));
  }
  // Goldify: Bedingung ohne Kostenwahl — kein Angebot, die Hauptaktion zahlt.
  assert.equal(out.goldify.gespielt, true);
  assert.deepEqual(out.goldify.angebote, []);
  assert.deepEqual(out.goldify.folge, [true]);
  assert.equal(out.goldify.kostenBezahlt, 1, 'Pollution Token gelegt');
});
