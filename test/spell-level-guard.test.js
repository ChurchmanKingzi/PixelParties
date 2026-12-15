'use strict';
// Wächter: Stufen-Regel — keine neue rohe „.level"-Lesung in Kartenskripten (scripts/checks/check-spell-level.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const { pruefe } = require('../scripts/checks/check-spell-level');

test('Kartenskripte lesen die Stufe eines Spells über engine.aktuelleStufe/originalStufe, nicht roh aus cd.level', () => {
  const { fehler } = pruefe();
  assert.deepEqual(fehler, [], 'Neue rohe .level-Lesung: engine.aktuelleStufe(cd, pi, opts) bzw. engine.originalStufe(cd) nehmen (siehe Kopf von scripts/checks/check-spell-level.js)');
});
