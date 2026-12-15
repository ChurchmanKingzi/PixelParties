'use strict';
// Stufen-Regel (Spielgestalter 16.12.2026) im ECHTEN Spielweg: die Szenen laufen über die echten
// server.js-Handler (doPlaySpell, doActivateHeroEffect, doActivateCreatureEffect) in einem eigenen Prozess
// (test/spell-level-spielweg.spielweg.js, PP_ST_SIM=1) — je Fall ohne Modulation, mit Castle of the Light
// Brigade (Gegenseite), mit Ethan (eigene Seite) und mit beidem. Decken die Fälle ab, die die Durchspiel-Tests
// P1–P3 nur über Bedingungen geprüft haben: Reaktionen, Aurora, Sabrina, Skeleton Priest/Wizard, Bartas, Grisgar,
// Chaos Magic, Time Distortion, Zi, Saya, Tarleinn.
// Ehrliche Grenzen: Eingaben (Auswahlfenster) sind Stubs; für Reaktions-/Bartas-/Grisgar-/Chaos-Szenen wird nur
// im Testprozess die Karten-DB der Spielinstanz angepasst (Heal Lv2/Lv4, zweite Schule bei Rockfall/Icy Grave),
// weil keine passende echte Einzelziel-Karte existiert.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'spell-level-spielweg.spielweg.js')],
  { encoding: 'utf8', timeout: 120000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
if (!zeile) throw new Error('Kein ERGEBNIS vom Spielweg-Helfer.\n' + r.stdout + '\n' + r.stderr);
const E = JSON.parse(zeile.slice('ERGEBNIS '.length));
const MODS = ['ohne', 'castle', 'ethan', 'beide'];
const CASTLE = m => m === 'castle' || m === 'beide';
const ETHAN = m => m === 'ethan' || m === 'beide';
const fragen = (n, m) => E[n + '_' + m].fragen;

test('Reaktionen (Glass Wall, Test Flight, Accidental Dodge, Future Tech Escape Device, Anti Magic Shield): Fenster nur, wenn die Stufe zum Zeitpunkt der Aktivierung (Castle/Ethan −1) passt', () => {
  for (const m of MODS) {
    const c = CASTLE(m) || ETHAN(m);
    // Glass Wall: Spell im Flug Lv1 (Heal Lv2 − Castle) → Hero mit Magic Arts 1 darf; ohne Castle bleibt Lv2 → nicht
    const gw = E['glassWall_' + m];
    assert.equal(gw.hpB[0], c ? 100 : 300, 'Glass Wall ' + m);
    assert.equal(fragen('glassWall', m).length > 0, c, 'Glass Wall Fenster ' + m);
    // Einzelziel-Reaktionen gegen Energy Drain (Lv2)
    for (const n of ['testFlight', 'accidentalDodge', 'escapeDevice']) {
      const x = E[n + '_' + m];
      assert.deepEqual(x.hpB, c ? [400, 350, 350] : [350, 350, 350], n + ' ' + m);
      assert.equal(x.fragen.length > 0, c, n + ' Fenster ' + m);
      assert.equal(x.handB.length > 0, !c, n + ' Handkarte bleibt, solange sie nicht erlaubt war: ' + m);
    }
    assert.deepEqual(E['escapeDevice_' + m].ablageB, c ? ['Future Tech Escape Device', 'Future Tech Escape Device'] : ['Future Tech Escape Device']);
    // Anti Magic Shield: ganzer Spell negiert
    const ams = E['antiMagicShield_' + m];
    assert.deepEqual(ams.hpB, c ? [400, 400, 400] : [350, 350, 350], 'Anti Magic Shield ' + m);
    assert.equal(ams.fragen.length > 0, c);
  }
  assert.equal(fragen('antiMagicShield', 'beide').length, 2, 'Ethan: zusätzlich Heldenwahl beim Anti Magic Shield in der Hand');
  // Mana Absorbing Crystal (+1 in der Hand) zählt mit: Lv2 −1 +1 = 2 → Glass Wall (Magic Arts 1) darf nicht; Castle UND Ethan zusammen: Lv1 → darf
  assert.equal(E.glassWallKristall_ohne.gespielt, false, 'Heal Lv3 ist mit Support Magic 2 nicht spielbar');
  assert.equal(E.glassWallKristall_castle.hpB[0], 300);
  assert.equal(E.glassWallKristall_ethan.hpB[0], 300);
  assert.equal(E.glassWallKristall_beide.hpB[0], 100);
});

test('Aurora Borealis: dritter Spell nur, wenn die Stufe nach Modulation passt', () => {
  assert.equal(E.aurora_ohne.ablageA.includes('Healing Melody'), false);
  assert.deepEqual(E.aurora_ohne.handA, ['Healing Melody', 'Cure', 'Meditation']);
  for (const m of ['castle', 'ethan', 'beide']) {
    assert.deepEqual(E['aurora_' + m].ablageA, ['Healing Melody', 'Aurora Borealis'], m);
    assert.deepEqual(E['aurora_' + m].geloeschtA, ['Cure', 'Meditation'], m);
  }
});

test('Sabrina: Deck-Suche nach Surprise-Stufe nach Castle (Ethan wirkt im Deck nicht)', () => {
  for (const m of MODS) {
    const c = CASTLE(m);
    assert.deepEqual(E['sabrina_' + m].deckA, c ? ['Booby Trap'] : ['Aquatic Shield'], m);
    assert.equal(E['sabrina_' + m].gespielt, true);
  }
});

test('Skeleton Priest (Ablage → Spell ≤ Lv1) und Skeleton Wizard (Hand, Magic Arts ≤ Lv1)', () => {
  for (const m of MODS) {
    assert.equal(E['skeletonPriest_' + m].gespielt, CASTLE(m), 'Priest ' + m);
    assert.deepEqual(E['skeletonPriest_' + m].geloeschtA, CASTLE(m) ? ['Energy Drain'] : [], 'Priest Löschkosten ' + m);
    assert.equal(E['skeletonWizard_' + m].gespielt, ETHAN(m), 'Wizard ' + m);
  }
  // Ethan + Mana Absorbing Crystal in der Hand: Lv2 −1 +1 = 2 → nicht spielbar
  assert.equal(E.skeletonWizardKristall_ethan.gespielt, false);
  assert.equal(E.skeletonWizardKristall_ohne.gespielt, false);
});

test('Bartas (originale Stufe < DM) und Grisgar (aktuelle Stufe)', () => {
  for (const m of MODS) {
    assert.equal(E['bartasDM2_' + m].zweitwurfAngebote, 0, 'Bartas DM2 ' + m);
    assert.deepEqual(E['bartasDM2_' + m].hpB, [200, 400, 400]);
    assert.equal(E['bartasDM3_' + m].zweitwurfAngebote, 1, 'Bartas DM3 ' + m);
    assert.deepEqual(E['bartasDM3_' + m].hpB, [200, 200, 400]);
    assert.equal(E['grisgarDM2_' + m].zweitwurfAngebote, m === 'ohne' ? 0 : 1, 'Grisgar DM2 ' + m);
    assert.equal(E['grisgarDM3_' + m].zweitwurfAngebote, 1, 'Grisgar DM3 ' + m);
  }
});

test('Chaos Magic und Time Distortion: Stufe-4-Spell im Deck wird erst mit Castle zulässig', () => {
  for (const m of MODS) {
    const c = CASTLE(m);
    assert.equal(E['chaosMagic_' + m].gewirkt, c ? 1 : 0, 'Chaos Magic ' + m);
    assert.equal(E['chaosMagic_' + m].geloeschtA.length, c ? 1 : 5, 'Chaos Magic Löschungen ' + m);
    assert.equal(E['timeDistortion_' + m].gewirkt, c ? 1 : 0, 'Time Distortion ' + m);
    assert.equal(E['timeDistortion_' + m].ablageA.includes('Heal'), c, 'Time Distortion Ablage ' + m);
  }
});

test('Timeless King Zi: Stufe-4-Spells im Deck erst mit Castle', () => {
  for (const m of MODS) {
    const c = CASTLE(m);
    assert.equal(E['zi_' + m].gespielt, c, 'Zi ' + m);
    assert.deepEqual(E['zi_' + m].geloeschtA, c ? ['Castling', 'Guardian Angel'] : [], 'Zi ' + m);
    assert.equal(E['zi_' + m].gewirkt, c ? 1 : 0, 'Zi gewirkt ' + m);
  }
});

test('Saya und Tarleinn lesen die gewirkte (gestempelte) Stufe — dieselbe, die die Reaktionen im Flug sehen', () => {
  assert.equal(E.saya_ohne.angebote.length, 1);
  for (const m of ['castle', 'ethan', 'beide']) assert.equal(E['saya_' + m].angebote.length, 2, 'Saya ' + m);
  assert.equal(E.tarleinn_ohne.beschreibung, 'Heal a target you control by 80.');
  for (const m of ['castle', 'ethan', 'beide']) assert.equal(E['tarleinn_' + m].beschreibung, 'Heal a target you control by 40.', m);
});
