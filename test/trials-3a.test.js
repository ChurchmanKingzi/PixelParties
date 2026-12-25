'use strict';
// „Trials and Tribulations": mittlere Fehler (23.12.2026), gespielt als kleine Partien (`trials-3a.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'trials-3a.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Wendy, the Shy Girl: ein abgebrochener Spell lässt die Senkung um 3 stehen; ein Spell als Zusatzaktion (Ellie) oder als Reaction verbraucht sie', 'wendyRabatt', [["Abbruch", 1, 0, []], ["Ellie", 0, 2, ["Iceage"]], ["Reaction", 0, 2, ["Spectral Armor"]]]);
gleich('Wendy, the Shy Girl: schickt der Gegner meine Karte vom Brett auf die Hand zurück, gibt es kein Angebot', 'wendyGegner', [true, 0, true, true]);
gleich('Ellie, Albrecht und Golden Ladybug zeigen ihr Angebot auch, wenn nur ein übernommener Hero sie beschwören kann', 'nurUebernommen', [[true, "Ellie, the Class President"], [true, "Albrecht, the Nerd"]]);
gleich('Ethan, the Prodigy: ein übernommener Hero unter Berserk beschwört ihn nicht', 'ethanBerserk', [[true, "Ethan, the Prodigy"], [false, ""]]);
gleich('Maho, the Cute Magical Girl: eine Creature, die von sich aus eine Zusatzaktion ist, verbraucht ihre Gratis-Beschwörung nicht — eine von Maho geschenkte schon', 'mahoGratis', [[true, true, 2], [true, true, 2], [true, false, 2]]);
gleich('Cute Familiar: eine gestohlene Kopie, die am Zugende zurückkehrt, kommt aus der Ablage ihres Besitzers — nicht eine andere Kopie aus meiner', 'familiarGestohlen', [[[0, 1], [[], []], ["Cute Familiar", "", ""], 1], [[1, 1], [["Cute Familiar"], []], ["Cute Familiar", "", ""], 1]]);
gleich('Cute Familiar: ein Hero unter Berserk oder mit gesperrter Aktion beschwört ihn beim Abwerfen nicht', 'familiarSperre', [["frei", true, true], ["berserked", false, false], ["gesperrt", false, false]]);
gleich('Dangerous Knowledge: auch ein Hero mit rein passivem Effekt (Lord Mithuru) ist wählbar; eine gelernte Alice teilt die Support Zones', 'wissenPassiv', [[true, ["Lord Mithuru, the Rotten Mastermind"]], [false, ["Bird"]], [true, ["Alice, the Transfer Student"]], [true, ["Bird", "Bird"]]]);
gleich('Dangerous Knowledge: wer Beato, the Butterfly Witch nur gelernt hat, sammelt keine Orbs und steigt nicht zu Eternal Butterfly auf — Beato selbst schon', 'wissenBeato', [[["Beato, the Butterfly Witch"], false, {"success": false}, "Gon, the Frostbringer"], [["Maho, the Cute Magical Girl"], false, {"success": true, "skipEndPhase": true}, "Beato, the Eternal Butterfly"]]);
gleich('Giant Exploding Skull: Puppets und Pollution Tokens zählen nicht als Creature und bleiben liegen', 'schaedel', [["", "", ""], ["Destructive Puppet Shishi", "Pollution Token", ""], ["", "", ""]]);
gleich('Atta, Speaker of Desires: auch Reaction- und Surprise-Spells, die Atta benutzt, sind gelöscht', 'attaReaktion', [["Barrier of Faith", false, true], ["Divine Gift of Rain", false, true], ["Booby Trap", false, true], ["Barrier of Faith", true, false], ["Divine Gift of Rain", true, false], ["Booby Trap", true, false]]);
gleich('Atta, Speaker of Desires: wechselt sie mit Teleport den Platz, wirkt sie ihren gelöschten Spell am Ende des Gegnerzugs trotzdem', 'attaTeleport', [[true, ["Gon", "Atta", "Lord Mithuru"], ["spell_delayed", "delayed_spell_cast"], 150], [true, ["Gon", "Lord Mithuru", "Atta"], ["spell_delayed", "delayed_spell_cast"], 150]]);
gleich('Nasty Prank: das Fenster öffnet auch, wenn der gegnerische Hero eine Reaction oder Surprise einsetzt', 'streich', [["Spectral Armor", true, true, ["Spectral Armor"]], ["Barrier of Faith", true, true, ["Barrier of Faith"]], ["Booby Trap", true, true, ["Booby Trap"]]]);
gleich('Darion, the Blood-Crazy Groundskeeper: der halbe Preis von Future Tech Laser Cannon rechnet mit ihrem Preis am Ort — auf der Hand 20 billiger je Kopie in der Ablage, aus dem Deck nicht', 'darionKanone', [["hand", 0, 30, true], ["hand", 1, 20, true], ["hand", 2, 10, true], ["deck", 2, 30, true]]);
gleich('Resuscitation Potion und Elixir of Immortality: auch eine negierte Kopie verbraucht das „1 pro Spiel"', 'wiederbelebt', [[true, true, false, false, 0], [true, true, false, false, 0]]);
gleich('Difficulty Lever: auch eine Zusatzaktion war schon eine Aktion — danach ist er nicht mehr spielbar', 'hebel', [[null, true], [true, false], [true, false]]);
gleich('Exorcism auf den Träger von Castling: nimmt Castling dem Hero das letzte Entfernbare, ist Exorcism trotzdem gespielt und die Aktion verbraucht', 'rochade', [["Exorcism"], false, 4, ["Castling"]]);
gleich('Flesh-Eating Swarm Trap: die ersetzte Karte ist gespielt, nicht negiert — Artifact-Kosten sind bezahlt (auch die eines negierten), eine Potion ist gelöscht (auch eine negierte)', 'schwarm', [[20, 250, ["Cloud Pillow"], []], [20, 400, ["Cloud Pillow"], []], [10, 250, ["The Sun Sword"], []], [10, 400, ["The Sun Sword"], []], [24, 250, [], ["Healing Potion"]], [24, 400, [], ["Healing Potion"]]]);
gleich('Poison Pollen: der Treffer öffnet das „hit by"-Fenster (Booby Trap, Toxic Trap, Accidental Dodge) — wie Poisoned Well', 'pollen', [[true, ["poisoned", "stunned"], ["Booby Trap"], 300], [true, ["poisoned", "stunned"], ["Toxic Trap"], 400], [true, ["poisoned"], ["Accidental Dodge"], 400]]);
gleich('Cyclson: die Explosion trifft Creatures und Puppets, aber keine Pollution Tokens', 'zyklon', [["", "Pollution Token", "Lucky Puppet Laki"], ["", "Bird", "Pollution Token"], 300, 300]);
gleich('Bulwark Snake: Accidental Dodge, Barrier of Faith und Test Flight verhindern die 80 Schaden nicht — ohne die Schlange schon; andere Effekte (Burn) bleiben aus', 'bollwerk', [[true, 320, [], true, 400, []], [true, 320, [], true, 400, []], [true, 320, [], true, 400, []], [true, 320, [], true, 400, []]]);
gleich('500 Piranhas in a Monster Suit: auch diese platzierte Creature bringt mit The Golden Gate 2 Gold', 'piranhas', [["500 Piranhas in a Monster Suit", "", ""], 2, 1]);
