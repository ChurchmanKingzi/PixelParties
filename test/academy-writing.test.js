'use strict';
// Schreibsystem der Kampagne (academy/writing/, Regeln: academy/writing/README.md): Jede erzählte Code-Szene hat eine Szenenkarte,
// alle erzeugten Blöcke (Karten, STRUCTURE.md, MAIN_PLOT.md, SYSTEMS.md, Figurenakten) passen zum Code, und kein Handteil enthält
// noch TODO. Bei Rot: node academy/tools/writing/sync.js, danach die gemeldeten TODO-Stellen von Hand füllen.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..');

test('Schreibsystem der Academy ist aktuell (academy/tools/writing/sync.js --check)', () => {
  const r = spawnSync('node', [path.join(ROOT, 'academy', 'tools', 'writing', 'sync.js'), '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, (r.stderr || '') + (r.stdout || ''));
});

// Spielernamen (academy/tools/names.js): Rowans Vor- und Nachname wählt der Spieler; Texte schreiben „Rowan“/„Vance“ wörtlich, Ableitungen
// (Initialen, Stottern, abgeschnittene Namen …) nur über PNAME/LNAME/INIT/NAMEGUESS (academy/src/05-helpers.js).
test('Keine fest verdrahteten Ableitungen des Spielernamens (academy/tools/names.js)', () => {
  const r = spawnSync('node', [path.join(ROOT, 'academy', 'tools', 'names.js')], { encoding: 'utf8' });
  assert.equal(r.status, 0, (r.stderr || '') + (r.stdout || ''));
});

// Pronomen der Karten-Heroes (academy/tools/pronouns.js; Spielgestalter 14.12.2026): Mizune ist männlich (he/him), Tarleinn weiblich
// (she/her). Bei Rot: Text richtigstellen oder, wenn das Pronomen jemand anderen meint, den Satz in OK des Werkzeugs eintragen.
test('Mizune he/him, Tarleinn she/her in allen Kampagnentexten (academy/tools/pronouns.js)', () => {
  const r = spawnSync('node', [path.join(ROOT, 'academy', 'tools', 'pronouns.js')], { encoding: 'utf8' });
  assert.equal(r.status, 0, (r.stderr || '') + (r.stdout || ''));
});
