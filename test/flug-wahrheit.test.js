'use strict';
// FLUG-WAHRHEIT (Spielgestalter 16.12.2026, Skulltop Castle: „Surprise fliegt zu meinem Discard und erscheint dann im gegnerischen Deleted Pile" — und ähnlich schon v1224/v1225): der Client bekommt
// `play_pile_transfer`-Flüge VOR dem Stapel-Push und muss ihnen vertrauen; nennen sie ein falsches Ziel, fliegt die Karte zum falschen Stapel. Dieser Test vergleicht für Kartensorte × Abgangsweg × Herkunft
// (eigen / fremd / Skulltop-markiert) jeden gesendeten Flug mit dem TATSÄCHLICHEN Ziel (Stapel + Besitzer) und verlangt: kein falscher Flug. Wege ganz ohne Flug (direktes `actionMoveCard`) überlässt der Client
// seiner Zustands-Erkennung (state-abgeleitet, also per Konstruktion richtig); Hand-Wege (Abwerfen, Zauber spielen) prüfen ebenfalls das Ziel „deleted" für markierte Karten.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');
const fs = require('fs');

const r = spawnSync(process.execPath, [path.join(__dirname, 'flug-wahrheit.spielweg.js')], { encoding: 'utf8', timeout: 240000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
if (!zeile) throw new Error('Kein ERGEBNIS vom Spielweg-Helfer.\n' + r.stdout + '\n' + r.stderr);
const E = JSON.parse(zeile.slice('ERGEBNIS '.length));

test('Kein falscher Flug: jeder gesendete Flug endet dort, wo die Karte wirklich landet (Stapel UND Besitzer)', () => {
  const falsch = [], fehler = [];
  for (const [k, v] of Object.entries(E)) {
    if (v.fehler && !v.ziel) { fehler.push(k + ': ' + String(v.fehler).slice(0, 120)); continue; }
    if (!v.ziel || !v.ziel.length || !v.fluege.length) continue;
    const ok = v.fluege.every(f => { const [, b] = f.split('>'); const [to, ow] = b.split('@'); return v.ziel.includes(to + '@' + ow); });
    if (!ok) falsch.push(`${k}: tatsächlich ${v.ziel.join(',')} | Flüge ${v.fluege.join(' ; ')}`);
  }
  assert.deepEqual(fehler, [], 'Szenen ohne Ergebnis');
  assert.deepEqual(falsch, [], 'Flug zum falschen Stapel/Besitzer');
});

test('Die Matrix ist vollständig: jede nicht ausgeführte Kombination ist bekannt', () => {
  const unbewegt = Object.entries(E).filter(([, v]) => v.ziel && !v.ziel.length).map(([k]) => k).sort();
  // Surprise-Zone kennt kein „ablegen"; markierte Karten werden vom Mulligan übersprungen (bleiben auf der Hand, kein Flug ins Deck)
  assert.deepEqual(unbewegt, ['mulligan|markiert', 'surprise|ablegen|eigen', 'surprise|ablegen|fremd', 'surprise|ablegen|markiert']);
  assert.deepEqual(E['mulligan|markiert'].fluege, []);
  assert.ok(Object.keys(E).length >= 170, 'Szenenzahl: ' + Object.keys(E).length);
});

test('Skulltop-markierte Karten: Flug UND Ziel sind „deleted" beim Besitzer — Brett, Hand, Zauber, Area', () => {
  for (const [k, v] of Object.entries(E)) {
    if (!k.endsWith('|markiert') || !v.ziel.length || k.startsWith('mulligan')) continue;
    if (k.includes('|bounce_hand|')) { assert.deepEqual(v.ziel, ['hand@0'], k); continue; }
    assert.deepEqual(v.ziel, ['deleted@1'], k);
    for (const f of v.fluege) assert.equal(f.split('>')[1], 'deleted@1', k + ' Flug ' + f);
  }
});

test('Stapel-Wege (auch künftige: Gelöscht → Deck, Ablage → Deck, Deck → Gelöscht …): jeder Flug endet, wo das Stapel-Tor die Karte hinlegt', () => {
  const stapel = Object.entries(E).filter(([k]) => k.startsWith('stapel|'));
  assert.ok(stapel.length >= 110, 'Stapel-Szenen: ' + stapel.length);
  // jede Quelle × jedes Ziel kommt vor
  for (const von of ['hand', 'deleted', 'discard', 'deck', 'support']) for (const nach of ['discard', 'deleted', 'deck', 'potionDeck']) {
    assert.ok(stapel.some(([k]) => k.startsWith(`stapel|${von}>${nach}|`)), `${von}>${nach} fehlt`);
  }
  // Regeln wirken auf den Flug: Forsaken/Root/Skulltop → Gelöscht-Stapel, Skulltop-Deck-Verweigerung → Hand der Halterin
  for (const [k, v] of stapel) {
    const [, weg, regel] = k.split('|');
    const nach = weg.split('>')[1];
    if (nach === 'discard' && ['forsaken', 'root', 'skulltop_hand', 'skulltop_brett'].includes(regel)) assert.ok(v.ziel[0].startsWith('deleted@') && v.fluege.every(f => f.split('>')[1].startsWith('deleted@')), k);
    if ((nach === 'deck' || nach === 'potionDeck') && regel === 'skulltop_buch') assert.deepEqual(v.ziel, ['hand@0'], k);
  }
});

test('Mill-Animationen folgen dem Stapel-Tor (Forsaken: alles gelöscht, Root: nur Kreaturen — gemischte Listen werden geteilt)', () => {
  const m = (e, r) => E[`mill|${e}|${r}`].raus;
  assert.deepEqual(m('deck_to_discard_animation', 'keine'), [{ namen: ['Heal', 'Afflicted Pests'], loeschen: false }]);
  assert.deepEqual(m('deck_to_discard_animation', 'forsaken'), [{ namen: ['Heal', 'Afflicted Pests'], loeschen: true }]);
  assert.deepEqual(m('deck_to_discard_animation', 'root'), [{ namen: ['Afflicted Pests'], loeschen: true }, { namen: ['Heal'], loeschen: false }]);
  assert.deepEqual(m('mill_center_reveal', 'forsaken'), [{ namen: ['Heal', 'Afflicted Pests'], loeschen: true }]);
  assert.deepEqual(m('mill_center_reveal', 'root'), [{ namen: ['Heal', 'Afflicted Pests'], loeschen: false }]);   // gemischt: nicht alles Kreaturen → bleibt Ablage-Modus (wie bisher)
});

test('Abgang: ein Flug AUS Hand/Ablage/Gelöscht/Deck beginnt dort, wo die Karte wirklich fehlt (Stapel UND Besitzer)', () => {
  const schlecht = [];
  for (const [k, v] of Object.entries(E)) {
    if (!v.von || k.startsWith('stapel|') || k.startsWith('mulligan')) continue;
    for (const q of v.von) {
      const [art] = q.split('@');
      if (!['hand', 'discard', 'deleted', 'deck'].includes(art)) continue;
      if (!v.quellen.includes(q)) schlecht.push(`${k}: Flug beginnt in ${q}, die Karte fehlt aber in ${v.quellen.join(',') || '—'}`);
    }
  }
  assert.deepEqual(schlecht, []);
});

test('Selbstprüfung: keine Abweichung zwischen vorhergesagtem (Flug vor dem Legen) und wirklichem Ziel (Stapel-Tor) — Stapel UND Besitzer', () => {
  const abw = Object.entries(E).filter(([, v]) => (v.abw || []).length).map(([k, v]) => `${k}: ${JSON.stringify(v.abw)}`);
  assert.deepEqual(abw, [], 'Ein Flug nannte einen anderen Stapel/Besitzer, als die Karte dann bekam (`engine._flugAbweichungen`)');
});

test('Statisch: keine zweite Entscheidungsstelle — Umleitungen („statt in die Ablage/ins Deck") stehen NUR im Regelregister STAPEL_REGELN', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'cards', 'effects', '_engine.js'), 'utf8');
  assert.ok(/const STAPEL_REGELN = \[/.test(src));
  assert.ok(!/\bablageEndziel\b/.test(src), '`ablageEndziel` ist durch `stapelEntscheid`/`stapelEndziel` ersetzt');
  // die Überlagerungen von Ablage und Deck dürfen die Entscheidung nicht selbst treffen, sondern fragen das Tor
  const lauf = src.slice(src.indexOf('_ablageUmleitungVerfolgen(pi) {'), src.indexOf('_ablageUmleitungVerfolgen(pi) {') + 3500);
  assert.ok(lauf.includes("stapelEntscheid(pi, 'discard'"), 'Ablage-Wächter fragt das Stapel-Tor');
  assert.ok(src.includes("engine.stapelEntscheid(pi, stapel, n, { verbrauchen: true })"), 'Deck-Schutz fragt das Stapel-Tor');
  assert.ok(!/_discardToDeleteActive\)\s*\{\s*engine\._geloeschtVerfolgen/.test(src), 'Forsaken-Umleitung steht nicht mehr im Wächter');
  assert.ok(src.includes("data = this._flugWahrheit(data)"), '_broadcastEvent leitet jeden Flug durch die Flug-Wahrheit');
});
