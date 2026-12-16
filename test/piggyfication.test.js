'use strict';
// Piggyfication (Spell, Attachment, Decay Magic Lv1) + Piggyfied Hero (Creature) — „Attach this card to any Hero with 2 or more free Support Zones and place the Piggyfied Hero into one of its
// other free Support Zones. … The corresponding Hero cannot perform Actions and its effects and Abilities are negated. This does not count as a status effect. … When this Creature is removed from
// the board by its controller's card or effect, deal 150 damage to the corresponding Hero." Die Szenen laufen über den echten `doPlaySpell` und die echten Abgangswege (Hilfsprozess `piggyfication.spielweg.js`).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const r = spawnSync(process.execPath, [path.join(__dirname, 'piggyfication.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
if (!zeile) throw new Error('Kein ERGEBNIS vom Spielweg-Helfer.\n' + r.stdout + '\n' + r.stderr);
const E = JSON.parse(zeile.slice('ERGEBNIS '.length));

test('Kartendaten: Texte (en/de/Academy), Kartenbilder, Skript-Verträge', () => {
  const cards = require('../data/cards.json'), a = cards.find(x => x.name === 'Piggyfication'), b = cards.find(x => x.name === 'Piggyfied Hero');
  assert.equal(a.subtype, 'Attachment'); assert.equal(a.level, 1); assert.equal(a.spellSchool1, 'Decay Magic'); assert.match(a.effect, /Hero with 2 or more free Support Zones/);
  assert.equal(b.cardType, 'Creature'); assert.equal(b.hp, 50); assert.match(b.effect, /This Hero cannot be moved into a different Hero's Support Zone by an effect\./); assert.match(b.effect, /deal 150 damage to the corresponding Hero\./);
  const de = require('../data/i18n/de-cards.json'); assert.match(de.Piggyfication.effect, /2 oder mehr freien/); assert.match(de['Piggyfied Hero'].effect, /nicht in die Unterstützungszone eines anderen Helden bewegt werden/);
  for (const p of ['academy/src/generated/cards.json', 'public/academy/cards.json']) { const t = lies(p); assert.ok(t.includes('2 or more free Support Zones'), p); assert.ok(t.includes("cannot be moved into a different Hero's Support Zone"), p); }
  const art = require('../data/card-art/index.json'); assert.equal(art.Piggyfication.id, 'Piggyfication'); assert.equal(art['Piggyfied Hero'].id, 'Piggyfied_Hero');
  for (const f of ['Piggyfication', 'Piggyfied_Hero']) assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', f + '.png')), f);
  const sk = require('../cards/effects/piggyfied-hero.js');
  assert.equal(sk.piggyfiesHost, true); assert.equal(sk.blocksHostHeroActions, true); assert.equal(sk.summonOnlyViaOwnEffect, true); assert.equal(sk.cannotChangeHeroSupport, true); assert.equal(sk.canSummon(), false);
});

test('Spielen (gegnerischer Held): Anhängsel + Schwein liegen in den Zonen des Wirts, die Kreatur steht unter SEINER Kontrolle, der Held ist verwandelt — ohne Status', () => {
  const x = E.gegner;
  assert.ok(!x.fehler, x.fehler);
  assert.equal(x.gespielt, true); assert.deepEqual(x.zonen, [['Piggyfication'], ['Piggyfied Hero'], []]); assert.deepEqual(x.handA, [], 'beide Handkarten verbraucht');
  assert.deepEqual(x.pig, { ko: 1, besitzer: 0, owner: 1, partner: true }, 'Wirt kontrolliert, Spieler 0 bleibt Besitzer; beide Karten kennen einander');
  assert.deepEqual(x.status, [], 'KEIN Status (kein Cleanse, kein Statuseffekt)'); assert.equal(x.piggy, true);
  assert.deepEqual(x.morph, ['pig@10'], 'Morph Held → Schwein auf dem Held-Feld des Wirts');
});

test('Der Held ist handlungsunfähig und negiert: keine Aktionen, Heldeneffekt (aktiv + passiv) und Abilities negiert, Stufen leer — ohne Status', () => {
  for (const k of ['gegner', 'eigener']) {
    const x = E[k]; assert.equal(x.aktion, false, k + ': keine Aktionen'); assert.equal(x.stumm, true, k + ': Heldeneffekt negiert'); assert.equal(x.faehigkeitStumm, true, k + ': Abilities negiert'); assert.equal(x.stufenLeer, true, k + ': Ability-Stufen leer'); assert.deepEqual(x.status, []);
  }
  assert.equal(E.eigener.pig.ko, 0, 'eigener Held: eigene Kontrolle'); assert.deepEqual(E.eigener.morph, ['pig@01']);
});

test('Nur spielbar mit Piggyfied Hero auf der Hand UND einem Helden mit 2 freien Zonen; die Kreatur ist nirgends sonst beschwörbar', () => {
  assert.deepEqual(E.nichtSpielbar, { ohnePig: false, keineZonen: false, normal: true });
  assert.equal(E.versetzen.canSummon, false); assert.equal(E.versetzen.nurEigen, true);
});

test('Piggyfied Hero kann nicht in die Zone eines ANDEREN Helden bewegt werden (innerhalb des Helden schon)', () => {
  assert.equal(E.versetzen.andererHeld, 'cannot_change_hero_support'); assert.equal(E.versetzen.gleicherHeld, false);
});

test('Entfernt der KONTROLLEUR die Kreatur (Karte/Effekt/Schadenstod durch ihn): 150 Schaden an den Helden, Anhängsel geht, Rück-Morph, der Held handelt wieder', () => {
  for (const k of ['entferntKontrolleur', 'todKontrolleur']) {
    const x = E[k]; assert.ok(!x.fehler, k + ': ' + x.fehler);
    assert.equal(x.schaden, 150, k); assert.equal(x.hp, 250, k); assert.deepEqual(x.zonen, [[], [], []], k + ': beide Karten weg'); assert.equal(x.piggy, false, k);
    assert.equal(x.aktion, true, k + ': handelt wieder'); assert.equal(x.stumm, false, k); assert.deepEqual(x.morph, ['pig@10', 'hero@10'], k + ': Rück-Morph');
    assert.deepEqual([...x.ablageA].sort(), ['Piggyfication', 'Piggyfied Hero'], k + ': beide in die Ablage ihres Besitzers');
  }
});

test('Kein Schaden, wenn der GEGNER die Kreatur entfernt, das Anhängsel geht oder der Held schon tot ist', () => {
  for (const k of ['entferntGegner', 'todGegner', 'anhaengselGeht']) { const x = E[k]; assert.ok(!x.fehler, k + ': ' + x.fehler); assert.equal(x.schaden, 0, k); assert.equal(x.hp, 400, k); assert.deepEqual(x.zonen, [[], [], []], k + ': beide Karten weg'); assert.equal(x.aktion, true, k); assert.deepEqual(x.morph, ['pig@10', 'hero@10'], k); }
  assert.equal(E.heldTot.hpNachher, 0); assert.deepEqual(E.heldTot.zonen, [[], [], []], 'auch beim toten Helden gehen beide Karten'); assert.deepEqual(E.heldTot.morph, ['pig@10'], 'kein Rück-Morph für einen toten Helden');
});

test('Der Rück-Morph läuft erst NACH dem Homecoming-Fenster der Kreatur', () => {
  assert.ok(E.fensterReihenfolge.reihe.length >= 1 && E.fensterReihenfolge.reihe[0] === 'fensterPig:morphVorher=0,anhaengselNochDa=false', 'beim ersten Fenster der Kreatur ist noch kein Rück-Morph gesendet UND das Anhängsel schon aus der Zone (sonst „ploppt“ es nach dem Flug wieder auf): ' + E.fensterReihenfolge.reihe);
  assert.deepEqual(E.fensterReihenfolge.morph, ['pig@10', 'hero@10']);
  const f = E.fensterReihenfolge.folge, i = f.indexOf('REMOVE:Piggyfied Hero');
  assert.ok(i >= 0 && f[i + 1] === 'sync', 'nach dem Entfernen der Kreatur geht der Zustand SOFORT hinaus (vor dem Ausklang-Warten) — sonst taucht sie nach ihrem Flug kurz wieder in der Zone auf: ' + f.join(' > '));
  assert.ok(f.indexOf('sync') < f.indexOf('play_piggy_morph:hero'), 'auch das Anhängsel ist beim Rück-Morph schon aus dem Zustand');
});

test('Client: Morph Held ⇄ Schwein im Held-Feld, Schweinfigur dort statt in der Support Zone; Server-Wartezeit passt zum Morph', () => {
  const ui = lies('public/app-board.jsx');
  assert.match(ui, /play_piggy_morph/); assert.match(ui, /const \[piggyMorph, setPiggyMorph\]/); assert.match(ui, /piggyMorphHier/); assert.match(ui, /cardName === 'Piggyfied Hero'|cards\[0\] === 'Piggyfied Hero'/);
  assert.match(ui, /kreatur=\{kreaturFigur \|\| piggyDa\}/); assert.match(ui, /const ASC_DAUER_MS = 2000/);
  assert.ok(ui.includes('zEl._ppOhneAuftritt = performance.now() + ASC_DAUER_MS'), 'Schonfrist gegen das erneute Aufsteigen aus der Karte');
  assert.ok(lies('cards/effects/piggyfication.js').includes('nachAbgang(gehend'), 'Partner erst NACH dem Abgang des Anhängsels entfernen');
  const sk = lies('cards/effects/piggyfication.js'); assert.equal(Number(/const MORPH_MS = (\d+)/.exec(sk)[1]), 2000, 'spiegelt ASC_DAUER_MS'); assert.equal(Number(/const MORPH_SYNC_MS = (\d+)/.exec(sk)[1]), 900);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'creature-animations', 'piggyfied-hero.png')));
});
