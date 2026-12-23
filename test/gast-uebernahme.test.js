'use strict';
// Gast → Konto: Wer als Gast spielt, behält seinen Fortschritt, wenn er ein Konto anlegt (server.js: uebernehmeGast / GAST_TABELLEN).
// Wächter: jede Tabelle mit einer `user_id`-Spalte muss entweder in GAST_TABELLEN stehen (wird umgezogen und beim Löschen des Gastes mit aufgeräumt)
// oder hier bewusst ausgenommen sein. So geht eine neue Spieler-Tabelle nicht still verloren.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const server = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');

// Tabellen mit user_id, die NICHT zum Spieler-Fortschritt gehören (Sitzungen, Mail-Codes, Soziales ohne Gäste …)
const AUSNAHMEN = new Set(['sessions', 'remember_tokens', 'email_codes']);

function gastTabellen() {
  const m = /const GAST_TABELLEN = \[([\s\S]*?)\];/.exec(server);
  assert.ok(m, 'GAST_TABELLEN nicht gefunden');
  return [...m[1].matchAll(/'([a-z_]+)'/g)].map(x => x[1]);
}
function tabellenMitUserId() {
  const out = new Set();
  for (const f of fs.readdirSync(ROOT).filter(n => n.endsWith('.js'))) {
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
    for (const m of src.matchAll(/CREATE TABLE IF NOT EXISTS (\w+)\s*\(([\s\S]*?)\)\s*`?'?\)/g)) {
      if (/\buser_id\b/.test(m[2])) out.add(m[1]);
    }
  }
  return out;
}

test('jede Spieler-Tabelle mit user_id steht in GAST_TABELLEN (oder ist bewusst ausgenommen)', () => {
  const liste = new Set(gastTabellen());
  const fehlend = [...tabellenMitUserId()].filter(t => !liste.has(t) && !AUSNAHMEN.has(t));
  assert.deepEqual(fehlend, [], 'Tabellen mit user_id, die beim Gast→Konto-Umzug fehlen: ' + fehlend.join(', ') + ' → in GAST_TABELLEN (server.js) eintragen oder in AUSNAHMEN begründen');
});

test('GAST_TABELLEN enthält nur Tabellen, die es gibt', () => {
  const alle = tabellenMitUserId();
  const unbekannt = gastTabellen().filter(t => !alle.has(t));
  assert.deepEqual(unbekannt, [], 'GAST_TABELLEN nennt unbekannte Tabellen: ' + unbekannt.join(', '));
});

test('beide Wege zum neuen Konto (E-Mail und Google) übernehmen den Gast-Fortschritt', () => {
  assert.match(server, /const gast = await gastDerAnfrage\(req\);[\s\S]*?uebernehmeGast\(gast\.id, id\)/, 'verify-email übernimmt den Gast nicht');
  assert.match(server, /gastGoogle = await gastDerAnfrage\(req\);[\s\S]*?uebernehmeGast\(gastGoogle\.id, id\)/, 'Google-Anmeldung übernimmt den Gast nicht');
  assert.match(server, /for \(const t of GAST_TABELLEN\)/, 'purgeGuest räumt nicht über GAST_TABELLEN auf');
});
