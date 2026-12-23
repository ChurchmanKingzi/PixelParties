'use strict';
// Schwere Fehler aus dem Playtest des Community-Sets (22.12.2026), gespielt als kleine Partien (`community-set-1.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'community-set-1.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Skeleton Demon: ein Auslöser je Vorgang mit 50 × X', 'demon', { wheels: [150, 1], elixir: [150, 1], glove: [50, 1] });
gleich('Raise the Minions! legt die Skeletons zum übernommenen Wirker', 'raise', { eigene: ['Bird', 'Bird', 'Bird'], dort: ['Burning Skeleton', 'Skeleton Reaper'], inv: [] });
gleich('Communication Device teilt nur Spells', 'device', ['Fireball']);
gleich('Rocket Fist über Love Shot kommt nach dem Kill zurück', 'rocketFist', { hand: ['Rocket Fist'], ablage: ['Love Shot'], geloescht: [] });
gleich('geliehene Golems explodieren nicht am gegnerischen Hero', 'golems', { hp: [400, 400, 400], golems: 3 });
gleich('The Yeeting legt das Equipment des sterbenden Heroes einmal ab', 'yeeting', { ablage: 1, inv: [] });
gleich('Perfect Disguise schützt Creatures auch vor Ziel-Artefakten', 'disguise', { gear: ['equip-0-0-1'], netz: ['equip-0-0-1'], einzig: ['equip-0-0-0'] });
gleich('Chasing the Legend gegen unnegierbaren Schaden verdoppelt nicht', 'chasing', { hand: ['Bird'], ablage: ['Chasing the Legend'], geloescht: [], inv: [] });
{
  const soll = { hand: ['Elven Archer'], ablage: ['Homecoming'], geloescht: [], deck: 20, inv: [] };
  gleich('Homecoming holt auch zurückgemischte Creatures', 'homecoming', { people: soll, routing: soll });
}
gleich('Dark Deal nur bei Effekten mit Zielwahl', 'darkDeal', { tower: true, raptoren: false, sergeant: false, hund: false, angel: false });
gleich('Gerrymander entscheidet bei Clown und Kit', 'gerrymander', { clown: [0], kit: [0] });
gleich('negiert gestorbene Land Sharks geben ihre Zonen frei', 'mehrzonen', { belegt: ['Land Sharks', '_ZoneBlocked', '_ZoneBlocked'], danach: ['', '', ''] });
gleich('geschenkte Aktionen: handlungsunfähige Heroes spielen nichts', 'gelaehmt', { frozen: false, stunned: false, webbed: false, bound: false, keiner: true });
gleich('500 Piranhas: die zweite Kopie bleibt auf der Hand', 'piranhas', { hand: 1, inv: [] });
gleich('Suspicious Monster: Opfer stirbt, Hauptaktion bleibt', 'monster', { schaden: true, phase: 3, bird: true });
gleich('Paraseed: das Gift endet mit dem Abgang', 'paraseed', { vor: true, nach: false });
gleich('Crimson Web über Brain Spider hängt am Angreifer', 'web', { dort: ['Crimson Web', '', ''], instanz: [['support', 0]], loesen: true, inv: [] });
gleich('Echo fragt noch im selben Zug', 'echo', [5]);
gleich('Skeleton Priest trifft auch seinen Wirt', 'priest', { wirt: 300, priest: 50 });
gleich('Stegon schlägt auf die angreifende Creature zurück', 'stegon', { dragon: 200, held: 400 });
gleich('Inverted Centaur urteilt nach der Kontrolle', 'centaur', 200);
gleich('übernommener Baaliel: ein freier Horned Demon je Zug', 'baaliel', [true, false]);
gleich('Bishop of Kings [B] weg: Negierung endet', 'bishop', [3, 0]);
gleich('Board of Kings deckt vor Flächen-Status und Mass Routing', 'board', { iceage: [], hitze: [], routing: [] });
gleich('Doom Prophecy über Chaos-Diamond bleibt in der Ablage', 'doom', { area: ['Doom Clock'], ablage: 1 });
gleich('Cute Hydra darf sich auch nach Schadenstod retten', 'hydra', { feld: ['Cute Hydra'], geloescht: [] });
gleich('Cosmic Malfunction antwortet auf Mass Routing', 'malfunction', true);
gleich('Raptoren beschwört dieselbe Handkarte nicht zweimal', 'raptoren', { feld: 2, hand: 0, inv: [] });
gleich('Loyal Bone Dog braucht keinen Beschwörer', 'bone', true);
gleich('Cosmic Manipulation nimmt die Antwort des Clients', 'manipulation', { 2: { hand: ['Heal'], marken: 1 }, 4: { hand: [], marken: 2 } });
gleich('Aquatic Spear tötet die getroffene Creature nur einmal', 'spear', { ablage: ['Metal Harpyformer'], inv: [] });
