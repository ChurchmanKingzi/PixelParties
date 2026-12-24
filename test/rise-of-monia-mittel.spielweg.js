'use strict';
// Hilfsprozess zu `rise-of-monia-mittel.test.js` (kein eigener Test): mittlere Fehler aus dem Playtest des Sets „Rise of Monia" (22.12.2026), gespielt über die echten Handler
// aus server.js bzw. die echten Engine-Wege. Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { H, log } = require('./spell-level-spielweg.spielweg.js');
const { szene, stelle } = require('./rise-of-monia-fehler.spielweg.js');

const R = 'Relic in the Sky', BORIS = 'Boris, the Guardian of Blackport', FI = 'Flying Island in the Sky', MONIA = 'Cool Rescuer Monia';
const n = (name, k) => Array(k).fill(name);
const karte = (name) => require('../cards/effects/' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.js');
const held = (t, pi, hi, name) => { t.gs.players[pi].heroes[hi].name = name; const i = t.e._trackCard(name, pi, 'hero', hi); i.zone = 'hero'; return i; };
const ziel = (t, id) => { t.angebot = null; t.e._promptEffectTargetKern = async (pi, valid) => { t.angebot = (valid || []).map(v => v.id); return t.angebot.includes(id) ? [id] : null; }; };
/** Galerien und Zonenwahlen nehmen das Erste (bzw. `wunsch`), alles andere wie in `szene`. */
const galerie = (t, wunsch) => {
  const alt = t.antwort; t.galerien = [];
  t.antwort = (pi, cfg) => {
    if (cfg?.type === 'cardGallery') { t.galerien.push({ pi, karten: cfg.cards.map(c => c.name) }); const c = cfg.cards.find(x => x.name === wunsch) || cfg.cards[0]; return { cardName: c.name, source: c.source }; }
    if (cfg?.type === 'cardGalleryMulti') { t.galerien.push({ pi, karten: cfg.cards.map(c => c.name) }); return { selectedCards: cfg.cards.slice(0, cfg.selectCount || 1).map(c => c.name) }; }
    if (cfg?.type === 'zonePick') return cfg.zones[0];
    if (cfg?.type === 'optionPicker') return { optionId: cfg.options[0].id };
    return alt(pi, cfg);
  };
};
/** Cuteness Sensor (4 Gold, sucht eine „Cute“-Karte) spielen und bestätigen. */
const sensor = async (t) => { await H.doUseArtifactEffect(t.room, 0, { cardName: 'Cuteness Sensor', handIndex: 0 }); await H.doConfirmPotion(t.room, 0, { selectedIds: [] }); };
/** Held 0 von Spieler 0: zwei volle Basiszonen, die Insel und zwei freie Inselzonen. */
const insel = (t) => { stelle(t, 'Bird', 0, 0, 0); stelle(t, 'Bird', 0, 0, 1); stelle(t, FI, 0, 0, 2); t.e.addIslandZones(0, 0, 2); };
const zonen = (t) => t.ps.supportZones[0].map(z => (z || [])[0] || '');

const SZENEN = {
  // Krates × Boris: der Suchende sucht bis zu 3, Krates wählt eine davon für IHN, der Rest wird gelöscht.
  kratesBoris: async () => {
    const lauf = async (boris) => {
      const t = szene({ phase: 2, handA: ['Cuteness Sensor'], deckA: ['Cute Dog', 'Cute Bunny', 'Cute Cat', 'Cute Bird', 'Bird'] });
      held(t, 1, 0, 'Krates, the Smartass'); if (boris) held(t, 0, 1, BORIS);
      galerie(t);
      await sensor(t);
      return { hand: t.ps.hand.length, gegner: t.pb.hand.length, geloescht: t.ps.deletedPile.length };
    };
    return { ohne: await lauf(false), mit: await lauf(true) };
  },
  // Trial of Knowledge: „for the rest of the game" — auch wenn die Karte die Ablage verlässt.
  knowledge: async () => {
    const t = szene({ handA: ['Trial of Knowledge', 'Trial of Dominance'], abilA: { 0: n('Magic Arts', 3), 1: n('Magic Arts', 3) } });
    galerie(t);
    await H.doPlaySpell(t.room, 0, { cardName: 'Trial of Knowledge', handIndex: 0, heroIdx: 0 });
    t.ps.discardPile.length = 0;
    t.e.cardInstances = t.e.cardInstances.filter(c => c.zone !== 'discard');
    return { stufe: t.e.effectiveCardLevel(t.e._getCardDB()['Trial of Dominance'], 0, { handIdx: t.ps.hand.indexOf('Trial of Dominance') }) };
  },
  // Cute Phoenix des Gegners unter meiner Kontrolle: die bezahlte Rückkehr bleibt bei mir.
  phoenixKontrolle: async () => {
    const t = szene({ handA: [R, R] });
    const i = stelle(t, 'Cute Phoenix', 1, 0, 0); i.controller = 0;
    await t.e.actionDealCreatureDamage({ name: 'Fireball', owner: 1, controller: 1, heroIdx: 0 }, i, 999, 'destruction_spell', { sourceOwner: 1 });
    const da = t.e.cardInstances.find(c => c.name === 'Cute Phoenix' && c.zone === 'support');
    return { hand: t.ps.hand.length, kontrolle: da ? (da.controller ?? da.owner) : null };
  },
  // Cute Dog: ohne Handzugang nicht aktivierbar; ein gefesselter Held beschwört sie nicht.
  dog: async () => {
    const t = szene({ handA: [R, R], deckA: ['Cute Phoenix'] });
    const i = stelle(t, 'Cute Dog', 0, 0, 0);
    const kann = () => !!karte('Cute Dog').canActivateCreatureEffect(t.e._createContext(i, {}));
    const frei = kann(); t.ps.handLocked = true;
    const gesperrt = kann();
    const abwurf = async (status) => {
      const u = szene({ handA: ['Cute Dog', R], abilA: { 0: n('Summoning Magic', 3) } });
      if (status) u.ps.heroes[0].statuses[status] = { appliedTurn: 2, appliedBy: 1 };
      galerie(u);
      await u.e.actionPromptForceDiscard(0, 1, { title: 'Test', source: 'Test', selfInflicted: true });
      await u.e._flushDeferredReactionSummons();
      return u.ps.supportZones[0].flat().includes('Cute Dog');
    };
    return { frei, gesperrt, summon: await abwurf(null), webbed: await abwurf('webbed') };
  },
  // Black Marketeer: eine pro Spiel, auch wenn der Clown ihren Einsatz-Effekt unterdrückt.
  marketeer: async () => {
    const t = szene({ handA: ['Black Marketeer'], abilA: { 0: n('Summoning Magic', 3) } });
    stelle(t, 'The Creepy Clown of Heaven', 1, 0, 0);
    await H.doPlayCreature(t.room, 0, { cardName: 'Black Marketeer', handIndex: 0, heroIdx: 0, zoneSlot: 0 });
    return { liegt: t.ps.supportZones[0][0], nochmal: t.e.isCreatureSummonable('Black Marketeer', 0, 0) };
  },
  // Forbidden Curse of Aging: Charme zählt am verfluchten Helden nicht mehr (Stufe 0).
  charme: async () => {
    const t = szene({ handA: ['Forbidden Curse of Aging'], abilA: { 0: n('Decay Magic', 3) }, abilB: { 0: ['Charme'] } });
    const stufe = () => t.e.heroSchoolLevel('Charme', 1, 0);
    const vor = stufe(); ziel(t, 'hero-1-0'); galerie(t);
    await H.doPlaySpell(t.room, 0, { cardName: 'Forbidden Curse of Aging', handIndex: 0, heroIdx: 0 });
    return { vor, nach: stufe() };
  },
  // Cute Camera: das Gold der noch offenen Karte ist verplant.
  camera: async () => {
    const lauf = async (gold) => {
      const t = szene({ phase: 2, handA: ['Cuteness Sensor', 'Cute Camera'], deckA: ['Cute Dog'], handB: ['Tool Freezer'] });
      t.ps.gold = gold; t.pb.gold = 20; galerie(t);
      await sensor(t);
      return t.zaehle('Cute Camera') > 0;
    };
    return { vier: await lauf(4), acht: await lauf(8) };
  },
  // Flying Island: Artifact Creatures und Necromancy nutzen die Inselzonen, Ausrüstung nicht.
  insel: async () => {
    const legen = async (name) => {
      const t = szene({ phase: 2, handA: [name] }); insel(t); t.ps.gold = 90;
      const ok = await H.doPlayArtifact(t.room, 0, { cardName: name, handIndex: 0, heroIdx: 0, zoneSlot: 3 });
      return [!!ok, zonen(t)[3]];
    };
    const necro = async () => {
      const t = szene({ phase: 2, abilA: { 0: ['Necromancy'] } }); insel(t); galerie(t); t.ps.discardPile.push('Bird');
      await H.doActivateFreeAbility(t.room, 0, { heroIdx: 0, zoneIdx: 0 });
      return zonen(t)[3];
    };
    const cute = async () => {
      const t = szene({ handA: ['Army of the Cute', 'Cute Bunny'], abilA: { 0: n('Summoning Magic', 3) } }); insel(t); galerie(t);
      await H.doPlaySpell(t.room, 0, { cardName: 'Army of the Cute', handIndex: 0, heroIdx: 0 });
      return zonen(t)[3];
    };
    return { robird: await legen('Robird'), blade: await legen('Blade of the Frostbringer'), necro: await necro(), army: await cute() };
  },
  // Heart-Shaped Bow: der Angriff des Trägers löst auch „nimmt Schaden"-Surprises nicht aus.
  bogen: async () => {
    const lauf = async (bow) => {
      const t = szene({ handA: ['Quick Attack'], abilA: { 0: ['Fighting'] }, abilB: { 0: n('Magic Arts', 3) } });
      if (bow) stelle(t, 'Heart-Shaped Bow, the Final Proof of Cuteness', 0, 0, 0);
      await t.e.runHooks('onGameStart', {});
      t.surprise('Aquatic Shield', 0); ziel(t, 'hero-1-0');
      await H.doPlaySpell(t.room, 0, { cardName: 'Quick Attack', handIndex: 0, heroIdx: 0 });
      return t.zaehle('Aquatic Shield') > 0;
    };
    return { ohne: await lauf(false), mit: await lauf(true) };
  },
  // Cool Rescuer Monia: jede Aktivierung einer gleichnamigen Kreatur fragt neu; auch eine Stufenänderung betrifft die Kreatur.
  monia: async () => {
    const t = szene({ phase: 2, handB: n('Bird', 6), ja: () => false });
    held(t, 1, 0, MONIA); stelle(t, 'Bird', 1, 0, 0); ziel(t, 'equip-1-0-0'); galerie(t);
    for (const s of [0, 1]) stelle(t, 'Skeleton Archer', 0, 0, s);
    await t.e.runHooks('onGameStart', {});
    const angebote = (x) => x.fragen.filter(f => /Cool Rescue!/.test(f.titel || '')).length;
    const je = [];
    for (const s of [0, 1]) { const v = angebote(t); await H.doActivateCreatureEffect(t.room, 0, { heroIdx: 0, zoneSlot: s }); je.push(angebote(t) - v); }
    const u = szene({ handB: n('Bird', 6), ja: () => false });
    held(u, 1, 0, MONIA); const b = stelle(u, 'Bird', 1, 0, 0);
    await u.e.runHooks('onGameStart', {});
    await u.e.actionChangeLevel(b, 1, { source: { name: 'Rocky Slime', owner: 0, controller: 0 }, sourceOwner: 0 });
    return { je, stufe: angebote(u) };
  },
  // Cool Rescuer Monia, angenommen (Schaden und Zerstörung): ihr Kartenbild erscheint, danach der Dash; die Kreatur bleibt.
  moniaAuftritt: async () => {
    const lauf = async (art) => {
      const t = szene({ handB: n('Tea', 4) });
      held(t, 1, 0, MONIA); const b = stelle(t, 'Bird', 1, 0, 0);
      const alt = t.antwort;
      t.antwort = (pi, cfg) => {
        if (cfg?.type === 'optionPicker') return { optionId: 'save-all' };
        if (cfg?.type === 'handPick') return { selectedCards: [0, 1].map(handIndex => ({ handIndex, cardName: 'Tea' })) };
        return alt(pi, cfg);
      };
      const folge = []; const senden = t.e._broadcastEvent;
      t.e._broadcastEvent = function (name, d, ...r) { if ((name === 'card_reveal' || name === 'play_ram_animation') && d.cardName === MONIA) folge.push(name); return senden.call(this, name, d, ...r); };
      await t.e.runHooks('onGameStart', {});
      const q = { name: 'Icebolt', owner: 0, controller: 0, heroIdx: 0 };
      if (art === 'destroy') await t.e.actionDestroyCard(q, b, { sourceOwner: 0 });
      else await t.e.processCreatureDamageBatch([{ inst: b, amount: 500, type: 'spell', source: q, sourceOwner: 0, canBeNegated: true }]);
      return [folge, (t.gs.players[1].supportZones[0][0] || []).length, t.gs.players[1].hand.length];
    };
    return { schaden: await lauf('damage'), zerstoeren: await lauf('destroy') };
  },
  // MOE Shield gegen Kidnapping.
  kidnapping: async () => {
    const t = szene({ handA: ['Kidnapping'], abilA: { 0: n('Decay Magic', 3) }, handB: ['MOE Shield'], abilB: { 0: n('Support Magic', 3) } });
    stelle(t, 'Bird', 1, 0, 0);
    // Echter Zielwähler: das Fenster „Kreatur gewählt" öffnet sich erst nach seiner Bestätigung (die Szene ersetzt ihn sonst).
    delete t.e._promptEffectTargetKern;
    const guss = H.doPlaySpell(t.room, 0, { cardName: 'Kidnapping', handIndex: 0, heroIdx: 0 });
    for (let i = 0; i < 200 && !t.gs.potionTargeting; i++) await new Promise(r => setTimeout(r, 10));
    await H.doConfirmPotion(t.room, 0, { selectedIds: ['equip-1-0-0'] });
    await guss;
    return { fragen: t.zaehle('MOE Shield'), liegt: t.pb.supportZones[0][0] };
  },
  // Singing rechnet mit der aktuellen Stufe.
  singing: async () => {
    const lauf = async (delta) => {
      const t = szene({ phase: 2, abilA: { 0: ['Singing'] } });
      const i = stelle(t, 'Skeleton Archer', 1, 0, 0);
      await t.e.actionChangeLevel(i, delta, { silent: true });
      ziel(t, 'equip-1-0-0');
      await H.doActivateFreeAbility(t.room, 0, { heroIdx: 0, zoneIdx: 0 });
      return (t.angebot || []).includes('equip-1-0-0');
    };
    return { eins: await lauf(0), zwei: await lauf(1) };
  },
  // Cute Annoyance Mini: gefesselt keine Zusatzbeschwörung.
  mini: async () => {
    const lauf = async (status) => {
      const t = szene({ phase: 2, heldA: 'Cute Annoyance Mini', handA: [R, R], abilA: { 0: n('Summoning Magic', 3) }, deckA: ['Cute Bird'] });
      if (status) t.ps.heroes[0].statuses[status] = { appliedTurn: 2, appliedBy: 1 };
      galerie(t);
      await H.doActivateHeroEffect(t.room, 0, { heroIdx: 0 });
      return { zone: t.ps.supportZones[0].flat(), hand: t.ps.hand };
    };
    return { frei: await lauf(null), bound: await lauf('bound') };
  },
  // Liberation: eine blockierte Kreatur hält die übrigen nicht zurück.
  liberation: async () => {
    const t = szene({ handA: ['Liberation'], abilA: { 0: n(require('../data/cards.json').find(c => c.name === 'Liberation').spellSchool1, 3) } });
    stelle(t, 'Cute Phoenix', 0, 1, 0);
    for (const [s, name] of [[0, 'Cute Phoenix'], [1, 'Bird']]) stelle(t, name, 1, 0, s).originalOwner = 0;
    const alt = t.antwort; t.antwort = (pi, cfg) => (cfg?.type === 'optionPicker' ? { optionId: cfg.options[cfg.options.length - 1].id } : alt(pi, cfg));
    await H.doPlaySpell(t.room, 0, { cardName: 'Liberation', handIndex: 0, heroIdx: 0 });
    return { bird: t.ps.supportZones.flat(2).includes('Bird'), drueben: t.pb.supportZones.flat(2) };
  },
};

(async () => {
  const out = {};
  for (const [name, f] of Object.entries(SZENEN)) { try { out[name] = await f(); } catch (err) { out[name] = { fehler: String(err && err.stack) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
