'use strict';
// Messläufe (PP_TRAIN_EVAL, PP_TRAIN_AB) zeigen die echte CPU: Zufalls-Arme gehören nur ins Datensammeln. Bis 30.12.2026 fragten viele Stellen nur `PP_TRAIN` ab und würfelten auch beim Messen.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const DP = require('../cards/effects/_deck-profile');

function mit(env, fn) {
  const alt = {}; for (const k of ['PP_TRAIN', 'PP_TRAIN_EVAL', 'PP_TRAIN_AB']) { alt[k] = process.env[k]; delete process.env[k]; }
  Object.assign(process.env, env);
  try { return fn(); } finally { for (const k of Object.keys(alt)) { if (alt[k] === undefined) delete process.env[k]; else process.env[k] = alt[k]; } }
}

test('Ziele ohne gelernte Regel werden nur beim Datensammeln ausgewürfelt', () => {
  const ziele = [0, 1, 2].map(i => ({ id: `hero-1-${i}`, type: 'hero', owner: 1, heroIdx: i })), engine = { gs: { turn: 3, players: [{ heroes: [] }, { heroes: [] }] } };
  const gewuerfelt = () => Array.from({ length: 200 }, () => DP.targetPickDecision(engine, 0, 'Elven Leader', ziele, {})).filter(Boolean).length;
  assert.equal(mit({ PP_TRAIN: '1', PP_TRAIN_EVAL: '1' }, gewuerfelt), 0);
  assert.equal(mit({ PP_TRAIN: '1', PP_TRAIN_AB: '1' }, gewuerfelt), 0);
  assert.equal(mit({}, gewuerfelt), 0);
  assert.ok(mit({ PP_TRAIN: '1' }, gewuerfelt) > 0);
});

test('Kein Zufalls-Arm hängt direkt an PP_TRAIN', () => {
  for (const datei of ['_cpu.js', '_deck-profile.js']) {
    const text = fs.readFileSync(path.join(__dirname, '../cards/effects', datei), 'utf-8').split('\n').filter(z => !/^\s*(\/\/|\*)/.test(z)).filter(z => /process\.env\.PP_TRAIN\b(?!_)/.test(z));
    assert.deepEqual(text.filter(z => !/PP_TRAIN === '1'\s*$/.test(z)), [], datei);
  }
});
