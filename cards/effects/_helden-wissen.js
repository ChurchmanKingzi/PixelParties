// ═══════════════════════════════════════════
//  CPU: WAS IST DER EFFEKT EINES GEGNERISCHEN HERO FÜR MICH WERT? (Dangerous Knowledge)
//
//  Spielgestalter 28.12.2026: „Das lohnt sich für viele gegnerische Heroes. Was dem Deck vor allem fehlen dürfte, ist Nachziehen, also sind Heroes, die das können (Kazena, Elana …)
//  prinzipiell wertvoll. Heroes, deren Effekte eine Aktion kosten, würden mit Chaos-Diamond konkurrieren, Effekte, die nur mit Creatures interagieren, sind ‚nur' für die Piranhas
//  relevant, manche Effekte wie Idej-Heroes sind gar nicht relevant. SEHR case-by-case, die Karte ist SCHWER zu evaluieren."
//
//    wissensWert(engine, pi, heroIdx, name)   Wert für den Hero `heroIdx`, der den Effekt dazubekommt (Skala: ~20 = eine Karte, Kazena bei leerer Hand über 100).
//    bestesWissen(engine, pi, heroIdx)        bestes gegnerisches Angebot: { t (Ziel), w } oder null; `ziele` = Zielliste des Prompts.
//
//  WERT ist eine Zahl oder eine Funktion der eigenen Lage `k`. Hier steht jeder Hero, dessen Effekt eine bewusste Einschätzung braucht; alles andere schätzt `ausText`.
//  Neue Heroes: eintragen, sobald die Schätzung aus dem Text nicht reicht (Wirkung nur zum Spielstart, nur mit bestimmten Karten, nur im Angriff).
// ═══════════════════════════════════════════

'use strict';

const { baseCardName, hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

const lebt = (h) => !!h?.name && h.hp > 0;
const stapel = (ps, hi, n) => (ps.abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;

/** Die eigene Lage aus Sicht des Heroes, der den Effekt gewinnt. */
function lage(engine, pi, heroIdx) {
  const gs = engine.gs, ps = gs.players[pi], op = gs.players[engine.opponentOf(pi)], db = engine._getCardDB(), held = ps.heroes?.[heroIdx];
  const vorrat = [...(ps.mainDeck || []), ...(ps.hand || [])], anteil = (f) => vorrat.filter(n => db[n] && f(db[n], n)).length / Math.max(1, vorrat.length);
  const creatures = (s) => engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === s && engine.zaehltAlsCreature(c)).length;
  const attacke = stapel(ps, heroIdx, 'Fighting');
  return {
    hand: (ps.hand || []).length, gold: ps.gold || 0, deck: (ps.mainDeck || []).length,
    eigene: creatures(pi), feinde: creatures(engine.opponentOf(pi)),
    creatures: anteil(c => hasCardType(c, 'Creature')), stufe0: anteil(c => hasCardType(c, 'Creature') && !(c.level > 0)), attacks: anteil(c => c.cardType === 'Attack'), spells: anteil(c => c.cardType === 'Spell'),   // stufe-ok: Deckzusammensetzung (gedruckte Stufe)
    abilities: anteil(c => c.cardType === 'Ability'), equip: anteil(c => c.cardType === 'Artifact' && /equip/i.test(c.subtype || '')), artefakte: anteil(c => c.cardType === 'Artifact'),
    cute: anteil(c => c.archetype === 'Cute' && hasCardType(c, 'Creature')), hat: (n) => vorrat.includes(n), leadership: Math.max(0, ...[0, 1, 2].map(i => (lebt(ps.heroes?.[i]) ? stapel(ps, i, 'Leadership') : 0))),
    angreifer: attacke > 0 && (held?.atk || 0) >= 60, staerke: held?.atk || 0,                                                       // nur wer selbst angreift, hat etwas von „when this Hero hits …"
    zauberer: ['Destruction Magic', 'Decay Magic', 'Magic Arts', 'Support Magic'].some(s => stapel(ps, heroIdx, s) > 0),
    aktionBelegt: (ps.heroes || []).some((h, i) => i !== heroIdx && lebt(h) && !!loadCardEffect(h.name)?.heroEffectActionCost), team: (ps.heroes || []).filter((h, i) => i !== heroIdx && lebt(h)).length,
    gegnerHand: (op.hand || []).length, gegnerArtefakt: (op.supportZones || []).flat().some(z => (z || []).some(n => db[n]?.cardType === 'Artifact')),
    gegnerSpells: (op.abilityZones || []).flat().filter(z => ['Destruction Magic', 'Decay Magic', 'Magic Arts'].includes(z?.[0])).length,
  };
}

const NIE = 0;
const nachziehen = (n) => (k) => 22 * n * (k.deck > 12 ? 1 : 0.3);
const angriff = (w) => (k) => (k.angreifer ? w * (k.attacks > 0.04 ? 1 : 0.4) : NIE);
const zauber = (w) => (k) => (k.zauberer ? w * Math.min(1, 6 * k.spells) : NIE);
const mitCreatures = (w) => (k) => w * Math.min(1, 4 * k.creatures);

const WERT = {
  // Nachschub
  'Kazena, the Storming Rebel': (k) => 22 * Math.max(1.5, 7 - Math.min(7, Math.max(0, k.hand - 2))) * (k.deck > 15 ? 1 : 0.4),
  'Elana': (k) => 40 + 6 * Math.min(5, k.hand), 'Freshya, Beauty of Coolness': nachziehen(3), 'Tharx, the Never-Losing General': (k) => 14 + 20 * Math.min(3, k.eigene) + 50 * k.creatures,
  'Enigma, the Seller of Secrets': 70, 'Monsieur Pete': 85, 'Gabby, the Boarding Broad': 55, 'Nomu': 45, 'Cute Meanie Melissa': 45, 'Fairy Queen Crestina, the Creation Fairy': 60, 'Natas': 40,
  'Hatusbal': (k) => (k.leadership >= 2 ? 38 : 12), 'Codumbus, the Clueless Voyager': (k) => (k.leadership ? 25 : 10), 'Kit, the Shark Researcher': (k) => 120 * k.abilities + 40 * k.creatures, 'Jenny, the Class Fairy': (k) => 160 * k.abilities,
  'Alex, Trainer of Heroes': (k) => 260 * k.abilities, 'Peter Röll': (k) => 90 * k.abilities, 'Arnold': (k) => 60 * k.abilities, 'Madaga': 45, 'Visionary Genius Heinz': 14, 'Cute Nerd Magenta': (k) => (k.hat('Mystery Box') ? 40 : 6),
  'Cute Annoyance Mini': (k) => (k.cute > 0.05 ? 50 : NIE), 'Sas\'Za': (k) => 30 * k.creatures, 'Bubbles': 12, 'Lilly': NIE, 'Koperniko': 12, 'Luna Pele, the Flame Dancer': (k) => (k.hat('Heat Wave') || k.hat('Firewall') ? 45 : 14), 'Ghazma, the Worm Feeder': 14,
  'Key, the Cursed Thief': (k) => (k.gegnerArtefakt ? 30 : 16) + Math.min(35, 2 * k.gold), 'Mary Crestmas': 8, 'Silent Water Mizune': NIE, 'Cute Ditz Monami': (k) => (k.cute > 0.05 ? 30 : NIE), 'Teppes': NIE, 'Zwei, the Lucky Thief': 45, 'Lizbeth': 45, 'Lolki, Trickstar of Coolness': 10,
  // Schutz
  'Tempeste, the Weather Fairy': (k) => 60 * k.team, 'Johanna, Crusader of Light': (k) => 38 * k.team, 'Echo': 42, 'Chuck': (k) => (k.team ? 55 : NIE), 'Stellan, the Calm Cat': (k) => (k.stufe0 > 0.05 ? 75 : NIE), 'Diamond': (k) => 130 * k.stufe0, 'Maya': mitCreatures(40), 'Layn, Defender of Deri': mitCreatures(38),
  'Alleria': 32, 'Styx': 28, 'Grand Inquisitor Karian': 22, 'Blackstache': 16, 'Boris, the Guardian of Blackport': 12, 'Tazune': 6, 'Carris': -200, 'Lethe': -20, 'Santa Klaus': -60, 'Saint Nicolas': -60, 'Cute Princess Mary': -30, 'Mirjam': angriff(45),
  // Störung und Schaden
  'Locke, the Unseen Saboteur': 80, 'Madame Guillotine, the Great Equalizer': 70, 'Arthor, the King of Blackport': zauber(45), 'Krates': 28, 'Rool, the Troll Guard': 18, 'Heragas': (k) => 24 + 18 * Math.min(3, k.feinde), 'Alice, the Puppeteer Girl': (k) => 14 + 15 * Math.min(4, k.eigene) + 60 * k.creatures,
  'Broghan': (k) => Math.max(4, 0.3 * (500 - 10 * k.deck)), 'Pes\'zet': mitCreatures(45), 'Logan, the Investment Monkee': (k) => 18 + Math.min(45, 1.6 * k.gold), 'Bad Birthday Girl Cecilia': 30, 'Brackle': (k) => 24 * Math.min(2, k.eigene), 'Von Pixmarck, the Iron Chancellor': 14, 'Omikron, the Faceless Illusionist': 26, 'Rha\'Bi, the Living Skeleton': 8,
  'Patty, the Ninja of Revenge': 18, 'Pseudonia': 38, 'Tushu, the Knowledge Keeper': (k) => 80 * k.spells, 'Beato, the Butterfly Witch': (k) => 90 * k.spells, 'Yukana': zauber(20), 'Fern': (k) => 90 * k.equip, 'Medea': NIE, 'Jean, the Pillaging Knight': NIE,
  // Gold
  'Fiona, the Princess of Blackport': 14, 'Treasure Huntress Semi': 14, 'Ingo, Investor of Evil': mitCreatures(16), 'Güldefaber': 12, 'Teocuilatl, the Embodiment of Gods': 6, 'Willy, the Valiant Leprechaun': NIE,
  // nur im Angriff des Heroes selbst
  'Nieht': angriff(60), 'Devlin': angriff(55), 'Reiza': angriff(60), 'Null': angriff(45), 'Don Quisto': angriff(30), 'Ghuanjun': angriff(70), 'Tryse, the Shadow Slayer': angriff(55), 'Andras': angriff(45), 'Toras, Master of all Weapons': (k) => (k.angreifer ? 200 * k.equip : NIE), 'Gobbo': angriff(30), 'Sorin': NIE, 'Great Detective Doq': angriff(35),
  'Waflav': NIE, 'Xiong, the Bamboo Guardian': angriff(45), 'Jack': angriff(35), 'Bow Sniper Darge': NIE, 'Darion': (k) => (k.angreifer ? 120 * k.equip : NIE), 'Nero Zira': (k) => (k.angreifer ? 120 * k.creatures : NIE), 'Sid, the King of Thieves': angriff(20), 'Cute Angel Molinda': (k) => (k.angreifer ? 20 * k.feinde : NIE), 'Zhigao': angriff(50),
  // nur mit eigenen Spells des Heroes
  'Bomb Berserker Bartas': NIE, 'Grisgar': NIE, 'Saya': NIE, 'Ida, the Adept of Destruction': NIE, 'Archibald': 8, 'Atta, Speaker of Desires': 12, 'Card Game Player Inya': zauber(25), 'Rafflesia': NIE, 'Junshi': 6, 'Taio': NIE, 'Zsos\'Ssar': -20, 'Klaus, the Cult Leader': NIE,
  // braucht eigene Karten, die hier nicht vorausgesetzt werden
  'Damus, the Prophet of Apocalypse': (k) => (k.hat('Armageddon') ? 40 : NIE), 'Cooldin, King of Coolness': NIE, 'Lolek': (k) => 150 * k.equip, 'Future Tech Gunslinger Riffel': (k) => 150 * k.equip, 'Shu\'Chaku': NIE, 'Garius': mitCreatures(20), 'Calamitusk': NIE, 'Serket': NIE, 'Siphem': NIE, 'Thep': NIE, 'Kasperov': NIE, 'Mao, the Vengeful Guardian': NIE, 'Argos, the Eye of the Cosmos': NIE,
  'Marianne, the Cocky Caretaker': NIE, 'Feral, the Fortress Breaker': NIE, 'Hulijing': NIE, 'Dante': 8, 'Cecilia': 6, 'Rick': 4, 'Cool Rescuer Monia': 16, 'Cool Birthday Girl Monia': NIE, 'Wall Breaker General Ralzish': (k) => 90 * k.creatures, 'Victorica, the Eternal Empress': (k) => (k.hat('Null Zone') ? 16 : NIE), 'Xal, the Animated Armor': 8,
  // Aktionskosten: konkurrieren mit einem eigenen Hero, dessen Effekt die Aktion braucht
  'Champion, the Stormbringer': (k) => (k.aktionBelegt ? 16 : 50), 'Legendary Explorer Dajan': (k) => (k.aktionBelegt ? 6 : 120 * k.artefakte), 'Friedhelm': (k) => (k.aktionBelegt ? 12 : 70), 'Timeless King Zi': (k) => (k.aktionBelegt ? 12 : 90 * k.spells),
};
const NACH_BASIS = new Map(Object.entries(WERT).map(([n, w]) => [n.split(',')[0].toLowerCase(), { voll: n, w }]));

/** „At the start of the game …", „When this is one of your Starting Heroes …": nach Spielbeginn gewonnen, tut es nichts mehr. */
const NUR_START = /^(at the (start|beginning) of (the game|your first turn)|when this is one of your starting heroes|if this is one of your starting heroes|when you play this hero)/i;

/** Schätzung aus Text und Skript für Heroes ohne Eintrag. */
function ausText(engine, k, name) {
  const t = String(engine._getCardDB()[name]?.effect || ''), skript = loadCardEffect(name);
  if (!t) return NIE;
  if (NUR_START.test(t) || /this cannot be one of your starting heroes/i.test(t)) return NIE;
  if (skript?.heroEffectActionCost) return k.aktionBelegt ? 10 : 45;
  if (/this hero('s| defeats| hits| performs| attacks| uses)/i.test(t) && /attack/i.test(t)) return k.angreifer ? 35 : NIE;
  const zieh = /draw (?:up to )?(\d|a|that many)/i.exec(t);
  if (zieh) return /once per turn|whenever|up to/i.test(t) ? 22 * Math.min(3, zieh[1] === 'a' ? 1 : +zieh[1] || 2) + 8 : 16;
  const schaden = /deal (\d+) damage/i.exec(t);
  if (schaden && skript?.heroEffect) return Math.min(70, 12 + 0.3 * +schaden[1]);
  if (/creature/i.test(t)) return 50 * k.creatures;
  return skript?.heroEffect ? 18 : 10;
}

function wissensWert(engine, pi, heroIdx, name, k = lage(engine, pi, heroIdx)) {
  const basis = baseCardName(name || ''), e = Object.prototype.hasOwnProperty.call(WERT, basis) ? { w: WERT[basis] } : NACH_BASIS.get(basis.split(',')[0].toLowerCase());
  const genau = e && (!e.voll || e.voll === basis || !e.voll.includes(',')) ? e.w : undefined;                                     // „Ingo, Investor of Evil" ist ein anderer Hero als „Ingo, the Boogey Man": nur Kurzeinträge gelten für jeden Beinamen
  return genau === undefined ? ausText(engine, k, basis) : typeof genau === 'function' ? genau(k) : genau;
}

/** Bestes Angebot unter `ziele` (Zielliste) bzw. allen lebenden Gegner-Heroes. Was am eigenen Team schon wirkt oder an Schutz abprallt, zählt nicht. */
function bestesWissen(engine, pi, heroIdx, ziele = null) {
  const gelernt = engine.gs.players[pi]?._dangerousKnowledgeGained, eigene = new Set(engine.heroesControlledBy(pi).map(x => baseCardName(x.hero?.name || ''))), k = lage(engine, pi, heroIdx);
  const l = ziele || engine.heroesControlledBy(engine.opponentOf(pi)).filter(x => lebt(x.hero)).map(x => ({ id: `hero-${x.physOwner}-${x.heroIdx}`, type: 'hero', owner: x.physOwner, heroIdx: x.heroIdx, cardName: x.hero.name }));
  let best = null;
  for (const t of l) {
    const h = engine.gs.players[t.owner]?.heroes?.[t.heroIdx], n = baseCardName(t.cardName || '');
    if (!lebt(h) || t.ineligible || eigene.has(n) || gelernt?.has(n)) continue;
    if (engine._isHeroSpellProtected?.(h, 'Dangerous Knowledge') || engine.gs.firstTurnProtectedPlayer === t.owner) continue;
    const w = wissensWert(engine, pi, heroIdx, n, k);
    if (!best || w > best.w) best = { t, w };
  }
  return best;
}

module.exports = { wissensWert, bestesWissen, lage, ausText, WERT };
