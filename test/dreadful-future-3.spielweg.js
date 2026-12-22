'use strict';
// Hilfsprozess zu `dreadful-future-3.test.js` (kein eigener Test): Playtest des Sets „Dreadful Future" (22.12.2026) — Attacks, Reaktionsfenster, Action-Kosten —,
// gespielt über die echten Handler aus server.js bzw. die echten Engine-Wege. Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const fs = require('fs');
const path = require('path');
const { H, log } = require('./spell-level-spielweg.spielweg.js');
const { szene: brett, stelle } = require('./rise-of-monia-fehler.spielweg.js');

const n = (name, k) => Array(k).fill(name);
const karte = (name) => require('../cards/effects/' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.js');
const BOMBE = 'Future Tech Doomsday Bomb', DORF = 'Rioting Village', OZEAN = 'Dark Ocean', CORE = "The Core's Awakening", VAMPIR = 'Vampire on Fire';
/** Wie dort; dazu nimmt jede Optionswahl (welcher Held wirkt, wie viele Kopien) die erste. */
const szene = (o) => { const t = brett(o), alt = t.antwort; t.antwort = (pi, cfg) => cfg?.type === 'optionPicker' ? { optionId: cfg.options[0].id } : alt(pi, cfg); return t; };
const KAMPF = n('Fighting', 3);
/** Beantwortet die ECHTEN Zielfenster: das Ziel mit dieser Id, sonst das erste angebotene. */
const ziel = (t, id) => {
  t.e._promptEffectTargetKern = Object.getPrototypeOf(t.e)._promptEffectTargetKern;
  t.e.sync = () => {
    const pt = t.gs.potionTargeting;
    if (!pt || !t.e._pendingPrompt || pt._beantwortet) return;
    pt._beantwortet = true;
    const z = pt.validTargets.find(v => v.id === id) || pt.validTargets[0];
    setImmediate(() => t.e.resolveEffectPrompt(z ? [z.id] : [])); };
};
const area = (t, name, pi = 0) => { t.gs.areaZones[pi].push(name); const i = t.e._trackCard(name, pi, 'area', -1, -1); i.zone = 'area'; return i; };
const spiel = (t, name, hi = 0) => H.doPlaySpell(t.room, 0, { cardName: name, handIndex: t.ps.hand.indexOf(name), heroIdx: hi });
const wieOft = (p, name) => p.discardPile.filter(c => c === name).length;
/** Fragt der Reihe nach (`regeln`: Titel → Antwort oder Funktion), sonst wie `szene`. */
const antworten = (t, regeln) => { const alt = t.antwort; t.antwort = (pi, cfg) => { const r = regeln[cfg?.title]; if (r === undefined) return alt(pi, cfg); const v = typeof r === 'function' ? r(cfg, pi) : r; return v === undefined ? alt(pi, cfg) : v; }; };
/** Fragen von Spieler 1, die eine Reaktion anbieten. */
const angebote = (t, pi = 1) => [...new Set(t.fragen.filter(f => f.pi === pi).map(f => f.titel))];

const SZENEN = {
  // H0/H1: die Ein-Attack-Grenze gilt nur vom Brett, nie aus irgendeiner Hand; die gesperrte Attack ist ausgegraut.
  dorf: async () => {
    const lauf = async (wo) => {
      const t = szene({ handA: ['Attack', 'Quick Attack', ...(wo === 'eigeneHand' ? [DORF] : [])], handB: wo === 'gegnerHand' ? [DORF] : [], abilA: { 0: KAMPF, 1: KAMPF } });
      if (wo === 'brett') area(t, DORF);
      ziel(t, 'hero-1-0');
      const erste = await spiel(t, 'Quick Attack');
      const grau = !!t.e.brettSperrtKarte(0, t.e._getCardDB()['Attack']);
      t.gs.currentPhase = 3; t.ps.heroesActedThisTurn = [];
      const zweite = await spiel(t, 'Attack', 1);
      return [erste !== false, grau, zweite !== false, t.ps.hand.includes('Attack')].map(Number).join('');
    };
    return { eigeneHand: await lauf('eigeneHand'), gegnerHand: await lauf('gegnerHand'), brett: await lauf('brett') };
  },
  // H14: eine Reaction-Attack zählt mit und wird vom erreichten Limit gesperrt — im eigenen Zug mitten in der eigenen Attack, im Gegnerzug nur nach einer eigenen Attack.
  dorfReaktion: async () => {
    const lauf = async (schon, dorf = true) => {
      const t = szene({ handA: ['Quick Attack'], handB: ['Decapitating Strike'], abilA: { 0: KAMPF }, abilB: { 0: KAMPF, 1: KAMPF } });
      if (dorf) area(t, DORF);
      t.pb.attacksPlayedThisTurn = schon; t.pb.heroes[0].hp = 90;
      ziel(t, 'hero-1-0');
      await spiel(t, 'Quick Attack');
      return { angebot: angebote(t).includes('Decapitating Strike'), gezaehlt: t.pb.attacksPlayedThisTurn };
    };
    // die eigene, noch laufende Attack ist schon die erste
    const eigene = async (dorf) => {
      const t = szene({ handA: ['Quick Attack', 'Decapitating Strike'], abilA: { 0: KAMPF, 1: KAMPF } });
      if (dorf) area(t, DORF);
      t.pb.heroes[0].hp = 90; ziel(t, 'hero-1-0');
      await spiel(t, 'Quick Attack');
      return angebote(t, 0).includes('Decapitating Strike');
    };
    return { frei: await lauf(0), gesperrt: await lauf(1), ohneDorf: await lauf(1, false), eigene: [await eigene(true), await eigene(false)] };
  },
  // B17/B4/B3: die Bombe ersetzt JEDE Attack ihres Trägers (kein Abwurf, keine Beute, keine Niederlage), nur „cannot be negated" (Surefire Shot) nicht.
  bombe: async () => {
    const lauf = async (name, id = 'hero-1-0', mit = true) => {
      const t = szene({ handA: [name], handB: ['Bird', 'Bird'], abilA: { 0: n('Fighting', 3) } });
      t.e._getCardDB()[name].level = 0;
      t.ps.heroes[0].atk = t.ps.heroes[0].baseAtk = 200;
      t.ps.discardPile.push(BOMBE);
      stelle(t, 'Wanted Poster', 1, 0, 0); stelle(t, 'Bird', 1, 1, 0);
      if (mit) stelle(t, BOMBE, 0, 0, 0);
      ziel(t, id);
      await spiel(t, name);
      return { bomben: wieOft(t.ps, BOMBE), hand: t.pb.hand.length, poster: t.pb.supportZones[0][0][0] || '', bird: t.pb.supportZones[1][0][0] || '', schaden: 400 - t.pb.heroes[0].hp, karte: wieOft(t.ps, name) };
    };
    return {
      ochse: await lauf('Strong Ox Headbutt'), ochseOhne: await lauf('Strong Ox Headbutt', 'hero-1-0', false), beute: await lauf('Loot the Princess'),
      mitternacht: await lauf('Midnight Assault', 'equip-1-1-0'), punch: await lauf('Ultimate Destroyer Punch', 'equip-1-1-0'), surefire: await lauf('Surefire Shot'),
    };
  },
  // B0: stirbt der Träger in der Explosion, liegt die Bombe trotzdem nur einmal in der Ablage (1 vorher + 1 gespielte).
  bombeTraeger: async () => {
    const out = [];
    for (const hp of [40, 400]) {
      const t = szene({ handA: ['Attack'], abilA: { 0: KAMPF } });
      t.ps.heroes[0].hp = hp; t.ps.discardPile.push(BOMBE); stelle(t, BOMBE, 0, 0, 0); ziel(t, 'hero-1-0');
      await spiel(t, 'Attack');
      out.push([wieOft(t.ps, BOMBE), t.ps.heroes[0].hp > 0, t.ps.supportZones[0][0].length]);
    }
    return out;
  },
  // H16: Zusatzaktion mit nachträglicher Bedingung — negiert ist sie nicht erfüllt und kostet die Action; vorher feststehende Bedingungen (Experimentation) nicht.
  nachtraeglich: async () => {
    const lauf = async (name, neg, regeln = {}, abil = 'Decay Magic') => {
      const t = szene({ handA: [name, 'Bird'], handB: ['Bird', 'Bird', ...(neg ? ["The Master's Plan"] : [])], abilA: { 0: n(abil, 3) }, abilB: { 0: n('Decay Magic', 3) }, phase: 2, deckA: n('Bird', 6) });
      antworten(t, regeln);
      await spiel(t, name);
      return [t.gs.currentPhase, wieOft(t.pb, "The Master's Plan")].join('/');
    };
    const rumor = (was) => ({ 'Spreading Rumor': (cfg) => cfg.type === 'cardNamePicker' ? { cardName: was } : { confirmed: true } });
    const pillar = (was) => ({ 'Pillar of Light': (cfg) => cfg.type === 'cardNamePicker' ? { cardName: was } : undefined });
    return {
      rumorNegiert: await lauf('Spreading Rumor', true, rumor('Bird')), rumorTreffer: await lauf('Spreading Rumor', false, rumor('Bird')), rumorDaneben: await lauf('Spreading Rumor', false, rumor('Fireball')),
      pillarNegiert: await lauf('Pillar of Light', true, pillar('Bird'), 'Magic Arts'), pillarTreffer: await lauf('Pillar of Light', false, pillar('Quick Attack'), 'Magic Arts'),
      experimentNegiert: await lauf('Experimentation', true, {}, 'Magic Arts'),
    };
  },
  // H16: welche Karten die Bedingung erst beim Wirken prüfen (Vertrag `zusatzaktionNachErgebnis` / `zusatzaktionNachWahl`). Eine neue Karte dieser Art gehört auf diese Liste.
  nachtraeglicheKarten: async () => {
    const dir = path.join(__dirname, '..', 'cards', 'effects');
    const mit = (feld) => fs.readdirSync(dir).filter(f => f.endsWith('.js') && f[0] !== '_' && fs.readFileSync(path.join(dir, f), 'utf8').includes(feld + ':') && !!require(path.join(dir, f))[feld]).map(f => f.slice(0, -3)).sort();
    return { ergebnis: mit('zusatzaktionNachErgebnis'), wahl: mit('zusatzaktionNachWahl') };
  },
  // J11/J7: Skeleton Wizard wirkt Pillar of Light auch in Main Phase 2; daneben genannt kostet es nie eine Action und belastet den nächsten Zauber nicht.
  wizard: async () => {
    const lauf = async (phase) => {
      const t = szene({ handA: ['Pillar of Light', 'Bird'], abilA: { 0: n('Magic Arts', 1) }, phase });
      stelle(t, 'Skeleton Wizard', 0, 0, 0);
      let gezeigt = false;
      t.antwort = (pi, cfg) => {
        if (cfg?.type === 'cardNamePicker') return { cardName: 'Fireball' };
        if (cfg?.type === 'handPick') { const k = t.ps.hand.indexOf('Pillar of Light'); gezeigt = cfg.eligibleIndices.includes(k); return { selectedCards: [{ handIndex: k, cardName: 'Pillar of Light' }] }; }
        return { confirmed: true };
      };
      await H.doActivateCreatureEffect(t.room, 0, { heroIdx: 0, zoneSlot: 0 });
      return { gezeigt, phase: t.gs.currentPhase, marke: !!t.gs._pendingActionBurn, ablage: wieOft(t.ps, 'Pillar of Light'), gehandelt: (t.ps.heroesActedThisTurn || []).length };
    };
    return { main1: await lauf(2), main2: await lauf(4) };
  },
  // I3/I2: Stubborn Getaway wird gegen Future Tech Weathercock, Castling und Shamanic Curse angeboten — nur, wenn der betroffene Held sie wirken könnte.
  stubborn: async () => {
    const DM = n('Destruction Magic', 3);
    const lauf = async (was, spell, held = 0) => {
      const fluch = was === 'Shamanic Curse';
      const t = szene({ handA: [spell, 'Stubborn Getaway'], handB: fluch ? [was] : ['Bird'], abilA: held ? { 0: ['Magic Arts'], [held]: DM } : { 0: fluch ? ['Destruction Magic'] : DM.concat(n('Magic Arts', 3)) }, abilB: { 0: n('Decay Magic', 3) } });
      if (!fluch) { stelle(t, was, 1, 0, 0); t.pb.discardPile.push(was); }
      ziel(t, 'hero-1-0');
      await spiel(t, spell);
      return [angebote(t).includes(was), angebote(t, 0).includes('Stubborn Getaway')].map(Number).join('');
    };
    return { weathercock: await lauf('Future Tech Weathercock', 'Flame Avalanche'), castling: await lauf('Castling', 'Burning Finger'), fluch: await lauf('Shamanic Curse', 'Fire Bolts'), falscherHeld: await lauf('Shamanic Curse', 'Experimentation', 1) };
  },
  // H15: Call for Help bietet Areas und Attachments an, Reaktions- und Surprise-Spells nicht.
  callForHelp: async () => {
    const t = szene({ handA: ['Call for Help'], abilA: { 0: n('Support Magic', 3) }, deckA: [DORF, 'Light Ball', 'Quick Attack', CORE, 'Icy Slime', 'Haste'] });
    let karten = []; t.gs.players[0]._lastCreatureDefeatedTurn = t.gs.turn;
    antworten(t, { 'Call for Help': (cfg) => { if (!cfg.cards) return undefined; karten = [...new Set(cfg.cards.map(c => c.name))].sort(); return null; } });
    await spiel(t, 'Call for Help');
    return karten;
  },
  // C7: The Core's Awakening antwortet auch auf die eigene Reaction (Anti-Magnet), andere eigene Reaktionen (Misfire) nicht; Cute Camera (+3 Gold) schließt die Kette.
  core: async () => {
    const lauf = async (handB, deckB) => {
      const t = szene({ handA: ['Quick Attack'], abilA: { 0: KAMPF }, handB, abilB: { 0: n('Support Magic', 2).concat(n('Decay Magic', 2)) } });
      t.pb.mainDeck = deckB; t.pb.gold = 30;
      ziel(t, 'hero-1-0');
      await spiel(t, 'Quick Attack');
      return angebote(t).filter(x => x === CORE || x === 'Misfire').join();
    };
    // Spieler 0 negiert die gegnerische Reaction mit Cute Camera und könnte The Core's Awakening auf die eigene Kamera spielen
    const kamera = async (plus) => {
      const t = szene({ handA: ['Quick Attack', 'Cute Camera', CORE], deckA: ['Cute Camera', 'Bird'], abilA: { 0: KAMPF, 1: n('Support Magic', 2) }, handB: ['Anti-Magnet'] });
      t.ps.gold = t.pb.gold = 30;
      antworten(t, { 'Cute Camera': (cfg) => (/^Spend 3/.test(cfg.message || '') && !plus ? { cancelled: true } : undefined) });
      ziel(t, 'hero-1-0');
      await spiel(t, 'Quick Attack');
      return angebote(t, 0).filter(x => x === CORE || x === 'Cute Camera').join('+');
    };
    return { eigene: await lauf(['Anti-Magnet', CORE], ['Anti-Magnet', 'Bird']), ohneKopie: await lauf(['Anti-Magnet', CORE], ['Bird']), misfire: await lauf(['Anti-Magnet', 'Misfire'], ['Anti-Magnet']),
      kamera: await kamera(false), kameraZu: await kamera(true) };
  },
  // H13: unter Dark Ocean darf auf die Beschwörung (auch Platzieren) reagiert werden, nicht auf den On-Summon-Effekt der gegnerischen Creature.
  ozean: async () => {
    const lauf = async (reaktion, mit) => {
      const t = szene({ handA: ['Icy Slime'], handB: [reaktion, 'Bird'], abilA: { 0: n('Summoning Magic', 3) }, abilB: { 0: n('Support Magic', 3), 1: n('Decay Magic', 3) } });
      if (mit) area(t, OZEAN);
      ziel(t, 'hero-1-1');
      await H.doPlayCreature(t.room, 0, { cardName: 'Icy Slime', handIndex: 0, heroIdx: 0, zoneSlot: 0 });
      return angebote(t).includes(reaktion);
    };
    const platziert = async () => {
      const t = szene({ handB: ['Off Duty'], abilB: { 0: n('Decay Magic', 3) } }); area(t, OZEAN);
      const quelle = stelle(t, 'Deepsea Bats', 0, 0, 0);
      t.e._currentEffectSource = { cardName: 'Deepsea Bats', owner: 0, cardType: 'Creature', instId: quelle.id };
      await t.e.summonCreatureWithHooks('Bird', 0, 1, 0, { source: 'Deepsea Bats', summonWindow: true });
      return angebote(t).includes('Off Duty');
    };
    return { beschwoerung: await lauf('Off Duty', true), effekt: await lauf('Martyry', true), effektOhne: await lauf('Martyry', false), platziert: await platziert() };
  },
  // I22: Rocket Fist kehrt auf die Hand zurück — Vampire on Fire darf antworten und löscht sie; auch im Sofort-Guss kehrt sie zurück und hinterlässt keine Marke.
  rocketFist: async () => {
    const lauf = async (weg, vampir, ja = true, hp = 40) => {
      const t = szene({ handA: ['Rocket Fist', 'Bird'], handB: vampir ? [VAMPIR] : [], abilA: { 0: KAMPF }, abilB: { 1: n('Decay Magic', 3) }, ja: (cfg) => cfg.title !== VAMPIR || ja });
      t.pb.heroes[0].hp = hp; ziel(t, 'hero-1-0');
      if (weg === 'sofort') await t.e._castSpellImmediately(0, 0, 'Rocket Fist', { fromZone: 'hand', pool: t.ps.hand, poolIndex: 0, by: 'Test' });
      else await spiel(t, 'Rocket Fist');
      return [t.ps.hand.includes('Rocket Fist') ? 'Hand' : '', wieOft(t.ps, 'Rocket Fist') ? 'Ablage' : '', t.ps.deletedPile.includes('Rocket Fist') ? 'gelöscht' : '', t.gs._spellReturnToHand ? 'MARKE' : ''].join('');
    };
    return { ohne: await lauf('hand', false), vampir: await lauf('hand', true), abgelehnt: await lauf('hand', true, false), ueberlebt: await lauf('hand', true, true, 400),
      sofort: await lauf('sofort', false), sofortVampir: await lauf('sofort', true) };
  },
};

(async () => {
  const out = {};
  const nur = process.argv[2];
  for (const [name, f] of Object.entries(SZENEN)) { if (nur && nur !== name) continue; try { out[name] = await f(); } catch (err) { out[name] = { fehler: String(err && err.stack) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
