'use strict';
// Hilfsprozess zu `creepy-clown-in-the-box.test.js` (kein eigener Test): spielt Creepy Clown in the Box im ECHTEN Spielweg — Spells über `doPlaySpell`, Creature-Effekte über
// `doActivateCreatureEffect` (Simulationsmodus von server.js, kein Serverstart) — mit echtem Zielfenster, echtem Surprise-Fenster und echter Auflösung. Gibt den Stand als eine Zeile
// `ERGEBNIS {…}` aus. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const path = require('path');
const { neu, H, ETHAN, KRISTALL } = require('./spell-level-spielweg.spielweg.js');
const CLOWN = 'Creepy Clown in the Box';

const DM = ['Destruction Magic', 'Destruction Magic', 'Destruction Magic'];   // Burning Finger Lv1, Icebolt Lv2, Magic Hammer Lv3

/** Aufbau: Spieler 0 (Angreifer) wirkt, Spieler 1 hält die Falle verdeckt bei Held 0 und `handB` auf der Hand. `boardB`: Kreaturen von Spieler 1 (Support Zone 0, Slot 0…), `boardA` dito für 0. */
function szene({ falle = CLOWN, abilB = {}, handA = ['Burning Finger'], handB = [], boardA = [], boardB = [], phase = 3, abilA = { 0: DM }, antwort = null, ethan = false, kristall = false } = {}) {
  const t = neu({ handA, handB, abilA, abilB, phase });
  t.events = [];
  t.e._broadcastEvent = (n, d) => t.events.push({ n, ...d });
  t.surprise(falle, 0);
  const stelle = (pi, liste) => liste.forEach((name, slot) => { t.gs.players[pi].supportZones[0][slot] = [name]; const i = t.e._trackCard(name, pi, 'support', 0, slot); i.turnPlayed = 0; });
  stelle(0, boardA); stelle(1, boardB);
  if (ethan) t.ethan(0, 2);
  if (kristall) KRISTALL(t);
  const alt = t.antwort;
  t.antwort = (pi, cfg) => (antwort ? antwort(t, pi, cfg, alt) : alt(pi, cfg));
  return t;
}

const kreaturen = (t, pi) => { const o = []; t.gs.players[pi].supportZones.forEach((h, hi) => h.forEach((z, si) => { if (z.length) o.push({ name: z[0], hi, si }); })); return o; };
const inst = (t, name) => t.e.cardInstances.find(c => c.name === name && c.zone === 'support');
const zustand = (t, extra = {}) => ({
  hpB: t.pb.heroes.map(h => h.hp), hpA: t.ps.heroes.map(h => h.hp),
  handA: [...t.ps.hand], handB: [...t.pb.hand], ablageA: [...t.ps.discardPile], ablageB: [...t.pb.discardPile],
  surpriseB: t.pb.surpriseZones[0].slice(), brettA: kreaturen(t, 0), brettB: kreaturen(t, 1),
  fragen: t.fragen.map(f => f.titel + '/' + f.typ), clown: t.events.filter(e => e.n === 'play_creepy_clown'), geschosse: t.events.filter(e => e.n === 'play_projectile_animation').length, ...extra,
});
const spielen = async (t, name, heroIdx = 0) => { const r = await H.doPlaySpell(t.room, 0, { cardName: name, handIndex: t.ps.hand.indexOf(name), heroIdx }); await t.e._runPostChainActions(); return r; };

const SZENEN = {
  // Burning Finger (Lv1) auf Held 0 von Spieler 1: Bird (Lv0) passt nicht, Burning Skeleton (Lv1) schon → platziert, Spell negiert
  spellStufe1: async () => {
    const t = szene({ handB: ['Bird', 'Burning Skeleton'] });
    await spielen(t, 'Burning Finger');
    const k = inst(t, 'Burning Skeleton');
    return zustand(t, { owner: k?.owner, controller: k?.controller ?? null, ownerOrig: k?.originalOwner, fremd: k?.counters?.crossSideControlled ?? null });
  },
  // Keine Kreatur der Stufe 1 auf der Hand: nicht aktivierbar, der Spell trifft
  keinTreffer: async () => { const t = szene({ handB: ['Bird'] }); await spielen(t, 'Burning Finger'); return zustand(t); },
  // Ethan senkt den gewirkten Spell auf Lv0 → Bird (Lv0) passt, Burning Skeleton (Lv1) nicht
  mitEthan: async () => { const t = szene({ handB: ['Bird', 'Burning Skeleton'], ethan: true }); await spielen(t, 'Burning Finger'); return zustand(t); },
  // Mana Absorbing Crystal hebt den gewirkten Spell auf Lv2 → Haressassin (Lv2) passt
  mitKristall: async () => { const t = szene({ handB: ['Bird', 'Burning Skeleton', 'Haressassin'], kristall: true }); await spielen(t, 'Burning Finger'); return zustand(t); },
  mitKristallOhneLv2: async () => { const t = szene({ handB: ['Bird', 'Burning Skeleton'], kristall: true }); await spielen(t, 'Burning Finger'); return zustand(t); },
  // zwei passende Kreaturen → Wahl auf der Hand (handPick); die Antwort wählt die zweite
  zweiKandidaten: async () => {
    const t = szene({ handB: ['Burning Skeleton', 'Elven Forager'], antwort: (tt, pi, cfg, alt) => (cfg?.type === 'handPick' ? { selectedCards: [{ handIndex: 1, cardName: 'Elven Forager' }] } : alt(pi, cfg)) });
    await spielen(t, 'Burning Finger');
    return zustand(t);
  },
  // zwischen Aktivierung (Ja) und Auflösung ist die Kreatur weg → die Surprise fizzelt, der Spell läuft normal durch
  fizzle: async () => {
    const t = szene({ handB: ['Burning Skeleton'], antwort: (tt, pi, cfg, alt) => { if (cfg?.type === 'confirm' && cfg?.title === CLOWN) tt.pb.hand.length = 0; return alt(pi, cfg); } });
    await spielen(t, 'Burning Finger');
    return zustand(t);
  },
  // Creature-Effekt: Cavalry (Lv1, Spieler 0) wählt Held 0 → Stufe der KREATUR zählt, der Clown crasht in die Kreatur
  kreaturEffekt: async () => {
    const t = szene({ handA: [], handB: ['Bird', 'Burning Skeleton'], boardA: ['Cavalry'], phase: 2 });
    const r = await H.doActivateCreatureEffect(t.room, 0, { heroIdx: 0, zoneSlot: 0 });
    await t.e._runPostChainActions();
    return zustand(t, { aktiviert: r, cavalryHp: inst(t, 'Cavalry')?.counters?.currentHp ?? null });
  },
  // Attack-Karte (Quick Attack, Lv1) von Held 0 auf Held 0 von Spieler 1
  attackKarte: async () => {
    const t = szene({ handA: ['Quick Attack'], handB: ['Burning Skeleton'], abilA: { 0: ['Fighting'] } });
    const r = await spielen(t, 'Quick Attack');
    return zustand(t, { gespielt: r });
  },
  // „You can only control 1": Censpartan War Counselor (Lv2) — Icebolt (Lv2, Decay Magic) als Auslöser. Ohne eigene/fremde Kopie ist er legal …
  nurEinsFrei: async () => { const t = szene({ handA: ['Icebolt'], abilA: { 0: ['Decay Magic', 'Decay Magic'] }, handB: ['Censpartan War Counselor'] }); await spielen(t, 'Icebolt'); return zustand(t); },
  // … führt der Platzierer (B) schon eine Kopie, nicht …
  nurEinsPlatzierer: async () => { const t = szene({ handA: ['Icebolt'], abilA: { 0: ['Decay Magic', 'Decay Magic'] }, handB: ['Censpartan War Counselor'], boardB: ['Censpartan War Counselor'] }); await spielen(t, 'Icebolt'); return zustand(t); },
  // … und führt der Zonenbesitzer (A: er führt die Kreatur nach der Platzierung) schon eine Kopie, auch nicht
  nurEinsGastgeber: async () => { const t = szene({ handA: ['Icebolt'], abilA: { 0: ['Decay Magic', 'Decay Magic'] }, handB: ['Censpartan War Counselor'], boardA: ['Censpartan War Counselor'] }); await spielen(t, 'Icebolt'); return zustand(t); },
  // Pflichtbedingung („summon only while you control an Ascended Hero"): ohne Bedingung nicht legal (place ignoriert nur die HELDEN-Voraussetzung der Abilities, nicht diese Bedingung)
  bedingungNichtErfuellt: async () => { const t = szene({ handB: ['Disgruntled Forest Warden'] }); await spielen(t, 'Burning Finger'); return zustand(t); },
  // Opfer-Bedingung (Blue-Ice Dragon Lv3: zwei Kreaturen opfern): mit nur einer Kreatur nicht legal, mit zweien aktivierbar
  opferNichtZahlbar: async () => { const t = szene({ handA: ['Magic Hammer'], handB: ['Blue-Ice Dragon'], boardB: ['Bird'] }); await spielen(t, 'Magic Hammer'); return zustand(t); },
  opferZahlbar: async () => {
    const t = szene({ handA: ['Magic Hammer'], handB: ['Blue-Ice Dragon'], boardB: ['Bird', 'Royal Corgi'] });
    // die Opferwahl (zwei eigene Kreaturen) beantworten; alle anderen Zielwahlen wie in `neu`
    const alt = t.e._promptEffectTargetKern;
    t.e._promptEffectTargetKern = async (pi, valid, cfg) => { const own = (valid || []).filter(v => v.owner === pi && v.type === 'equip'); return own.length && own.length === (valid || []).length ? own.slice(0, 2).map(z => z.id) : alt(pi, valid, cfg); };
    await spielen(t, 'Magic Hammer');
    return zustand(t, { drache: inst(t, 'Blue-Ice Dragon') ? { owner: inst(t, 'Blue-Ice Dragon').owner, ktrl: inst(t, 'Blue-Ice Dragon').controller ?? null } : null });
  },
  // „place": auch Helden, die eingefroren oder gefallen sind, sind Gastgeber. Held 0 des Angreifers ist voll belegt, Held 1 gefallen, Held 2 eingefroren; Wahl: erste Zone (Held 1), dann Held 2 per Antwort
  gefallenerGastgeber: async () => {
    const t = szene({ handB: ['Burning Skeleton'], boardA: ['Bird', 'Royal Corgi', 'Mimic'] });
    t.ps.heroes[1].hp = 0; t.ps.heroes[2].statuses = { frozen: { duration: 2 } };
    await spielen(t, 'Burning Finger');
    return zustand(t, { zonen: kreaturen(t, 0).map(k => k.hi) });
  },
  eingefrorenerGastgeber: async () => {
    const t = szene({ handB: ['Burning Skeleton'], boardA: ['Bird', 'Royal Corgi', 'Mimic'], antwort: (tt, pi, cfg, alt) => (cfg?.type === 'zonePick' ? { heroIdx: 2, slotIdx: 0, owner: 0 } : alt(pi, cfg)) });
    t.ps.heroes[1].hp = 0; t.ps.heroes[2].statuses = { frozen: { duration: 2 } };
    await spielen(t, 'Burning Finger');
    return zustand(t, { zonen: kreaturen(t, 0).map(k => k.hi) });
  },
  // Kontrolle: dieselbe Lage mit Glass Wall (negiert ebenfalls) — die Bilder des abgewehrten Zaubers laufen dort
  bilderKontrolleGlassWall: async () => { const t = szene({ falle: 'Glass Wall', abilB: { 0: ['Magic Arts'] } }); await spielen(t, 'Burning Finger'); return zustand(t); },
  // Eigentum: die platzierte Kreatur geht beim Besiegen in die Ablage des Platzierers (Spieler 1)
  eigentum: async () => {
    const t = szene({ handB: ['Burning Skeleton'] });
    await spielen(t, 'Burning Finger');
    const k = inst(t, 'Burning Skeleton');
    if (k) await t.e.sendBoardCardToDiscard(k);
    return zustand(t);
  },
};
module.exports = { SZENEN, szene };

if (require.main === module) {
  (async () => {
    const nur = process.argv[2];
    const out = {};
    for (const [name, f] of Object.entries(SZENEN)) { if (nur && nur !== name) continue; try { out[name] = await f(); } catch (e) { out[name] = { fehler: String(e && e.stack || e) }; } }
    require('./spell-level-spielweg.spielweg.js').log('ERGEBNIS ' + JSON.stringify(out));
    process.exit(0);
  })();
}
