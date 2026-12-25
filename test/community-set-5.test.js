'use strict';
// Behobene mittlere Fehler des Community-Sets (Playtest 22.12.2026), gespielt als kleine Partien (`community-set-5.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'community-set-5.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Raptoren: die Folge-Beschwörung verbraucht eine Zusatzaktion', 'raptoren', { frei: ['Gigantisaur Triceras', null], eine: ['Gigantisaur Triceras', 0], keine: ['', 0] });
gleich('Brachion und Test Dummy: reine Schadens-Negation hält nicht, Defending the Gate („negate all effects“) schon', 'brachion', { brachion: 370, dummy: 'weg', bird: 120, tor: [false, 0] });
gleich('King Trex: Stufe 0 gilt laufend für jeden kontrollierten Helden', 'trexStufe', { wiederbelebt: true, geliehen: true, gefroren: false });
gleich('King Trex: Opfer und Grenze nach Brettseite', 'trexSeite', { triceras: 'Gigantisaur Triceras', raptoren: '', trex: 'Gigantisaur King Trex', zweiter: false });
gleich('Gigantisaurs: ein übernommener Held als einziger Beschwörer', 'ankylos', 'Gigantisaur Ankylos');
gleich('Versetzen hält „1 Gigantisaur je Hero“ ein', 'versetzen', { zweiter: 'gigantisaur_per_hero', frei: false, tausch: false, bird: false });
gleich('Gigantisaur Stomp nach Brettseite', 'stomp', { leer: false, geliehen: true, gegner: true });
gleich('Pangaia lässt Black-Thorn Dragon unberührt', 'pangaia', 250);
gleich('Gigantisaur Skull: kein zweites Angebot in derselben Kette', 'skull', { skulls: 1, bird: true });
gleich('Cycling Demons nehmen keinen gehaltenen Platz weg', 'daemon', 'Blue-Ice Dragon');
gleich('Heinz: HP-Zuschlag nach Wiederbelebung und Negation, gewonnener Effekt', 'heinz', { mit: [700, 700], belebt: [200, 600], negation: 600, gewonnen: 80 });
gleich('Harpyformer Choir: der Schild wartet auf einen echten Treffer', 'choir', { baihu: 350, brachion: 350, triceras: 250 });
gleich('Harpyformer fragen unter einer Suchsperre nicht', 'suchsperre', { ska: [400, 0], choir: [400, 0] });
gleich('Ska: übernommene Helden und Resistance', 'ska', { wahl: 4, fremd: true, resistance: true });
