'use strict';
// Hilfsprozess zu `piggyfication.test.js` (kein eigener Test): spielt Piggyfication über den ECHTEN `doPlaySpell` (server.js, Simulationsmodus) mit Wirtswahl, Anhängsel-Baustein, Platzierung der
// Kreatur "Piggyfied Hero" und den echten Abgangswegen; gibt den Stand als eine Zeile `ERGEBNIS {…}` aus. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');
const PIGGY = 'Piggyfication', PIG = 'Piggyfied Hero';

function szene({ hand = [PIGGY, PIG], wahl = null, fuell = null } = {}) {
  const t = neu({ handA: hand, abilA: { 0: ['Decay Magic'] }, phase: 3 });
  t.events = [];
  t.e._broadcastEvent = (n, d) => t.events.push({ n, ...d });
  t.gs.currentPhase = 3; t.gs.activePlayer = 0;
  for (const n of hand) t.e._trackCard(n, 0, 'hand', -1, -1);
  if (fuell) for (const [pi, hi, si, name] of fuell) { t.gs.players[pi].supportZones[hi][si] = [name]; t.e._trackCard(name, pi, 'support', hi, si).zone = 'support'; }
  if (wahl) t.e._promptEffectTargetKern = async (pi, valid) => { const z = (valid || []).find(v => v.id === wahl); return z ? [z.id] : null; };
  return t;
}
const zonen = (t, pi, hi) => t.gs.players[pi].supportZones[hi].map(z => z.slice());
const spiele = (t) => H.doPlaySpell(t.room, 0, { cardName: PIGGY, handIndex: t.ps.hand.indexOf(PIGGY), heroIdx: 0 });
const zustand = (t, pi = 1, hi = 0, extra = {}) => {
  const h = t.gs.players[pi].heroes[hi];
  return {
    zonen: zonen(t, pi, hi), handA: [...t.ps.hand], ablageA: [...t.ps.discardPile], ablageB: [...t.pb.discardPile], hp: h.hp, status: Object.keys(h.statuses || {}),
    piggy: t.e._isHeroPiggyfied(pi, hi), stumm: t.e._isHeroEffectSilenced(pi, hi), faehigkeitStumm: t.e._isHeroAbilityPassiveSilenced(pi, hi), stufenLeer: t.e.heroAbilityLevelsBlanked(pi, hi),
    aktion: t.e.canHeroPerformAction(pi, hi), unfaehig: t.e.isHeroIncapacitated(pi, hi),
    morph: t.events.filter(e => e.n === 'play_piggy_morph').map(e => e.to + '@' + e.owner + e.heroIdx), ...extra,
  };
};
const findePig = (t) => t.e.cardInstances.find(c => c.name === PIG && c.zone === 'support');

const SZENEN = {
  // Gegnerischer Held (Wirtswahl: sein linkester freier Platz): Anhängsel + Schwein liegen dort, der Held ist verwandelt; die Kreatur steht unter der Kontrolle des Wirts
  gegner: async () => {
    const t = szene({ wahl: 'equip-1-0-0' });
    const r = await spiele(t); await t.e._runPostChainActions?.();
    const pig = findePig(t);
    return zustand(t, 1, 0, { gespielt: r, pig: pig ? { ko: pig.controller ?? pig.owner, besitzer: pig.originalOwner, owner: pig.owner, partner: pig.counters._piggyPartner != null } : null, aufHand: [...t.ps.hand] });
  },
  // Eigener Held
  eigener: async () => {
    const t = szene({ wahl: 'equip-0-1-0' });
    const r = await spiele(t); await t.e._runPostChainActions?.();
    const pig = findePig(t);
    return zustand(t, 0, 1, { gespielt: r, pig: pig ? { ko: pig.controller ?? pig.owner, owner: pig.owner } : null });
  },
  // Ohne Piggyfied Hero auf der Hand / ohne Held mit 2 freien Zonen: nicht spielbar
  nichtSpielbar: async () => {
    const sk = require('../cards/effects/piggyfication.js');
    const a = szene({ hand: [PIGGY] });
    const b = szene({ fuell: [[0, 0, 0, 'Bird'], [0, 0, 1, 'Bird'], [0, 1, 0, 'Bird'], [0, 1, 1, 'Bird'], [0, 2, 0, 'Bird'], [0, 2, 1, 'Bird'], [1, 0, 0, 'Bird'], [1, 0, 1, 'Bird'], [1, 1, 0, 'Bird'], [1, 1, 1, 'Bird'], [1, 2, 0, 'Bird'], [1, 2, 1, 'Bird']] });
    const c = szene();
    const gs = (t) => t.gs;
    return { ohnePig: sk.spellPlayCondition(gs(a), 0, a.e), keineZonen: sk.spellPlayCondition(gs(b), 0, b.e), normal: sk.spellPlayCondition(gs(c), 0, c.e) };
  },
  // Die Kreatur wird vom KONTROLLEUR (Spieler 1) entfernt: 150 Schaden an den Helden, Anhängsel geht, Rück-Morph, Held handelt wieder
  entferntKontrolleur: async () => {
    const t = szene({ wahl: 'equip-1-0-0' }); await spiele(t);
    const pig = findePig(t); const vorher = t.gs.players[1].heroes[0].hp;
    await t.e.sendBoardCardToDiscard(pig, { source: { name: 'Eigener Effekt', owner: 1 }, sourceOwner: 1 });
    return zustand(t, 1, 0, { schaden: vorher - t.gs.players[1].heroes[0].hp });
  },
  // Die Kreatur wird vom GEGNER (Spieler 0) entfernt: kein Schaden
  entferntGegner: async () => {
    const t = szene({ wahl: 'equip-1-0-0' }); await spiele(t);
    const pig = findePig(t); const vorher = t.gs.players[1].heroes[0].hp;
    await t.e.sendBoardCardToDiscard(pig, { source: { name: 'Fremder Effekt', owner: 0 }, sourceOwner: 0 });
    return zustand(t, 1, 0, { schaden: vorher - t.gs.players[1].heroes[0].hp });
  },
  // Das ANHÄNGSEL wird zerstört: die Kreatur geht mit, kein Schaden (auch wenn der Kontrolleur es tut)
  anhaengselGeht: async () => {
    const t = szene({ wahl: 'equip-1-0-0' }); await spiele(t);
    const an = t.e.cardInstances.find(c => c.name === PIGGY && c.zone === 'support'); const vorher = t.gs.players[1].heroes[0].hp;
    await t.e.sendBoardCardToDiscard(an, { source: { name: 'Eigener Effekt', owner: 1 }, sourceOwner: 1 });
    return zustand(t, 1, 0, { schaden: vorher - t.gs.players[1].heroes[0].hp });
  },
  // Homecoming-Fenster der Kreatur: der Rück-Morph darf erst NACH dem Fenster laufen (sonst wird der Held erst zurück- und dann wieder verwandelt)
  fensterReihenfolge: async () => {
    const t = szene({ wahl: 'equip-1-0-0' }); await spiele(t);
    const an = t.e.cardInstances.find(c => c.name === PIGGY && c.zone === 'support');
    const orig = t.e._checkCreatureLeftBoardHandReactions.bind(t.e); const reihe = [];
    t.e._checkCreatureLeftBoardHandReactions = async (...a) => { if (a[0]?.name === PIG) { const vorMorph = t.events.filter(e => e.n === 'play_piggy_morph' && e.to === 'hero').length; reihe.push('fensterPig:morphVorher=' + vorMorph + ',anhaengselNochDa=' + t.gs.players[1].supportZones[0].some(z => z.includes(PIGGY))); } return orig(...a); };
    const folge = []; const bc = t.e._broadcastEvent;
    t.e._broadcastEvent = (n, d) => { folge.push(n + ':' + (d && (d.cardName || d.to) || '')); return bc(n, d); };
    const rm = t.e._removeCardFromState.bind(t.e); t.e._removeCardFromState = (c) => { folge.push('REMOVE:' + c.name); return rm(c); };
    const dl = t.e._delay; t.e._delay = async (ms) => { folge.push('delay:' + ms); return dl(ms); };
    const sy = t.e.sync; t.e.sync = () => { folge.push('sync'); return sy(); };   // Reihenfolge der Ereignisse, Zustandsabgleiche und Wartezeiten (Flug → Entfernen → Sync → Ausklang)
    await t.e.actionDestroyCard({ name: 'The Yeeting', owner: 0 }, an, { sourceOwner: 0 });   // der Weg von The Yeeting
    return zustand(t, 1, 0, { reihe, folge });
  },
  // Schadenstod der Kreatur: durch den Gegner → kein Schaden; durch einen Effekt des Kontrolleurs → 150
  todGegner: async () => {
    const t = szene({ wahl: 'equip-1-0-0' }); await spiele(t);
    const pig = findePig(t); const vorher = t.gs.players[1].heroes[0].hp;
    await t.e.actionDealCreatureDamage({ name: 'Fireball', owner: 0 }, pig, 9999, 'other', { sourceOwner: 0 }); await t.e._runPostChainActions?.();
    return zustand(t, 1, 0, { schaden: vorher - t.gs.players[1].heroes[0].hp });
  },
  todKontrolleur: async () => {
    const t = szene({ wahl: 'equip-1-0-0' }); await spiele(t);
    const pig = findePig(t); const vorher = t.gs.players[1].heroes[0].hp;
    await t.e.actionDealCreatureDamage({ name: 'Fireball', owner: 1 }, pig, 9999, 'other', { sourceOwner: 1 }); await t.e._runPostChainActions?.();
    return zustand(t, 1, 0, { schaden: vorher - t.gs.players[1].heroes[0].hp });
  },
  // Versetzen: nicht in die Zone eines ANDEREN Helden, innerhalb des Helden erlaubt; nicht aus der Hand/von fremden Effekten beschwörbar
  versetzen: async () => {
    const t = szene({ wahl: 'equip-1-0-0' }); await spiele(t);
    const pig = findePig(t); const sk = require('../cards/effects/piggyfied-hero.js');
    return {
      andererHeld: t.e.kreaturVersetzenGesperrt(pig, 1, 1, 0, { still: true }), gleicherHeld: t.e.kreaturVersetzenGesperrt(pig, 1, 0, 2, { still: true }),
      canSummon: sk.canSummon(), nurEigen: sk.summonOnlyViaOwnEffect, aktionen: sk.blocksHostHeroActions, flag: sk.piggyfiesHost,
    };
  },
  // Der Held ist TOT, wenn die Kreatur geht: kein Schaden (der Held fällt ohnehin), Anhängsel geht trotzdem
  heldTot: async () => {
    const t = szene({ wahl: 'equip-1-0-0' }); await spiele(t);
    const pig = findePig(t); const h = t.gs.players[1].heroes[0]; h.hp = 0;
    await t.e.sendBoardCardToDiscard(pig, { source: { name: 'Eigener Effekt', owner: 1 }, sourceOwner: 1 });
    return zustand(t, 1, 0, { hpNachher: h.hp });
  },
};
(async () => {
  const out = {};
  for (const [k, f] of Object.entries(SZENEN)) { try { out[k] = await f(); } catch (e) { out[k] = { fehler: String(e && e.stack || e) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
