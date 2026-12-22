'use strict';
// Hilfsprozess zu `dreadful-future-2.test.js` (kein eigener Test): Heroes, Rha'Bi, Kontrolle und Handtausch aus dem Playtest des Sets „Dreadful Future" (22.12.2026), gespielt über die
// echten Handler aus server.js bzw. die echten Engine-Wege. Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { H, log } = require('./spell-level-spielweg.spielweg.js');
const { szene, stelle } = require('./rise-of-monia-fehler.spielweg.js');

const RHABI = "Rha'Bi, the Living Skeleton", SHU = "Shu'Chaku, the Blood Moon Projection", MONIA = 'Cool Birthday Girl Monia', LAB = 'Secret Lab Entrance', LETTER = 'Letter of Misinformations';
const drei = (name) => [name, name, name];
const held = (t, pi, hi, name) => { t.gs.players[pi].heroes[hi].name = name; const i = t.e._trackCard(name, pi, 'hero', hi); i.zone = 'hero'; return i; };
const brett = (t, pi) => t.gs.players[pi].supportZones.map(h => h.map(z => (z || [])[0] || '').join(','));
const zugbeginn = async (t, pi) => { t.gs.turn++; t.gs.activePlayer = pi; await t.e.runHooks('onTurnStart', { turn: t.gs.turn, activePlayer: pi, _skipReactionCheck: true }); await t.e._runPostChainActions(); };
/** Temporäre Kontrolle von Held (`seite`, `hi`) für `pi`: 'frei' (ohne Schutz), 'apfel' (nur der Hero „unaffected"), 'charme' (Hero und Support Zones „unaffected"). */
const uebernimm = (t, seite, hi, pi, art = 'frei') => require('../cards/effects/_charm-shared.js').temporaereKontrolle(t.e, {
  ownerPi: seite, heroIdx: hi, controllerPi: pi, sourceName: 'Test', ...{ frei: { marker: 'ohneSchutz' }, apfel: { marker: 'onlyFromController' }, charme: { supportZonesLocked: true } }[art],
});
/** Antworten: Galerie/Zone/Option → erste (bzw. `wahl(cfg, pi)`), Zielwahl → `ids` in Reihenfolge, sonst das erste Ziel. */
const antworten = (t, { wahl = null, ids = null } = {}) => {
  const alt = t.antwort; t.angebote = [];
  t.antwort = (pi, cfg) => {
    const w = wahl && wahl(cfg, pi); if (w !== undefined && w !== null) return w;
    if (cfg?.type === 'cardGallery') { const c = cfg.cards[0]; return { cardName: c.name, source: c.source }; }
    if (cfg?.type === 'zonePick') { t.angebote.push(cfg.zones.map(z => `${z.owner}-${z.heroIdx}-${z.slotIdx}`)); return cfg.zones[0]; }
    if (cfg?.type === 'pickHandCard') { const i = cfg.eligibleIndices[0]; return { handIndex: i, cardName: t.gs.players[pi].hand[i] }; }
    if (cfg?.type === 'forceDiscardCancellable') return { handIndex: 0, cardName: t.gs.players[pi].hand[0] };
    if (cfg?.type === 'blindHandPick') return { selectedIndices: [0] };
    if (cfg?.type === 'birthdayPresentPick') return { cardName: cfg.cards[0] };
    if (cfg?.type === 'pickFromOppHand') return { handIndex: cfg.eligibleIndices[0] };
    return alt(pi, cfg);
  };
  t.e._promptEffectTargetKern = async (pi, valid) => {
    const da = (valid || []).filter(v => !v.ineligible); t.angebote.push(da.map(v => v.id));
    const w = (ids || []).filter(id => da.some(v => v.id === id)); return w.length ? w : da.length ? [da[0].id] : null;
  };
  return t;
};
const rhabiBrett = (n) => { const t = antworten(szene({ phase: 2, deckA: ['Bird', 'Fireball', 'Cute Cheese'] })); for (let i = 0; i < n; i++) held(t, 0, i, RHABI); return t; };
const lege = (t, pi, hi, x = {}) => H.doActivateHeroEffect(t.room, pi, { heroIdx: hi, ...x });
const verdeckt = (t) => t.e.cardInstances.filter(c => c.zone === 'support' && c.faceDown).map(c => c.name);

const SZENEN = {
  // Zwei Rha'Bis: jeder holt SEINE Karten; stirbt einer, gehen nur seine.
  rhabiJeHeld: async () => {
    const t = rhabiBrett(2);
    await lege(t, 0, 0); await lege(t, 0, 1);
    const liegt = verdeckt(t).length;
    await t.e.actionDealDamage({ name: 'Fireball', owner: 1, controller: 1, heroIdx: 0 }, t.ps.heroes[0], 999, 'destruction_spell'); await t.e._runPostChainActions();
    const nachTod = verdeckt(t).length;
    await zugbeginn(t, 1); await zugbeginn(t, 0);
    return { liegt, nachTod, zurueck: t.ps.hand.length, geloescht: t.ps.deletedPile.length };
  },
  // Wer gelegt hat, bekommt zurück — auch wenn Rha'Bi inzwischen jemand anderem gehorcht.
  rhabiLeger: async () => {
    const t = rhabiBrett(1);
    await lege(t, 0, 0);
    await uebernimm(t, 0, 0, 1);
    await zugbeginn(t, 1); const gegner = t.pb.hand.length;
    await zugbeginn(t, 0);
    return { gegner, ich: t.ps.hand.length, liegt: verdeckt(t).length };
  },
  // Verdeckte Karten haben für niemanden eine Identität.
  verdeckt: async () => {
    const t = antworten(szene({ phase: 2 }));
    held(t, 0, 0, SHU);
    const auf = stelle(t, 'Diver Helmet', 0, 1, 0); const zu = stelle(t, 'Magnetic Glove', 0, 1, 1); zu.faceDown = true;
    const { istUmhaengbaresEquip } = require('../cards/effects/_equip-shared.js');
    const equip = [istUmhaengbaresEquip(t.e, auf), istUmhaengbaresEquip(t.e, zu)];
    await lege(t, 0, 0);
    return { waehlbar: t.angebote[0], equip, hand: [...t.ps.hand] };
  },
  // Shu'Chaku: auch Areas und eigene Surprises, nie verdeckte Gegnerkarten.
  shuMehr: async () => {
    const t = antworten(szene({ phase: 2 }), { ids: ['area-0-0'] });
    held(t, 0, 0, SHU);
    const a = t.e._trackCard("Smuggler's Pier", 0, 'area', -1, -1); a.zone = 'area'; t.gs.areaZones[0].push("Smuggler's Pier");
    for (const pi of [0, 1]) { t.gs.players[pi].surpriseZones[1] = ['Shield of Wisdom']; t.e._trackCard('Shield of Wisdom', pi, 'surprise', 1, 0).faceDown = true; }
    await lege(t, 0, 0);
    return { waehlbar: t.angebote[0], area: t.gs.areaZones[0].length, hand: [...t.ps.hand] };
  },
  // Monia: 3 Ladungen je Exemplar und Zug.
  moniaLadungen: async () => {
    const lauf = async (n) => {
      const t = szene({ phase: 2 }); for (let i = 0; i < n; i++) held(t, 1, i, MONIA);
      const { ladungen } = require('../cards/effects/_monia-geburtstag-shared.js');
      const vor = ladungen(t.e, 1);
      const b = stelle(t, 'Bird', 1, 2, 0); b.counters.currentHp = 500; b.counters.maxHp = 500; t.pb.mainDeck.push(...Array(9).fill('Bird'));
      for (let k = 0; k < 8; k++) { await t.e.actionDealCreatureDamage({ name: 'Fireball', owner: 0, controller: 0, heroIdx: 0 }, b, 10, 'destruction_spell', { sourceOwner: 0, canBeNegated: true }); await t.e._runPostChainActions(); delete t.gs._moniaGebEffekt; }
      return { vor, fragen: t.fragen.filter(f => f.pi === 1 && /Birthday/.test(f.titel || '')).length };
    };
    return { eine: await lauf(1), zwei: await lauf(2) };
  },
  // Monia (und Defending the Gate, gleicher Weg) schützt auch vor dem Umhängen durch den Gegner — nicht vor dem eigenen.
  umhaengen: async () => {
    const lauf = async (wer) => {
      const t = szene({ phase: 2 }); held(t, 1, 2, MONIA); t.pb.mainDeck.push('Glass Sword');
      const i = stelle(t, 'Glass Sword', 1, 0, 0);
      const r = await t.e.actionTransferAttachment(i, wer === 0 ? 0 : 1, 1, 0, { sourceName: 'Test', anleger: wer, sourceOwner: wer });
      return !!r.success;
    };
    return { gegner: await lauf(0), selbst: await lauf(1) };
  },
  // Siphem: „Whenever YOU return" — nur die eigene Rückgabe zählt.
  siphem: async () => {
    const { returnSupportCreatureToHand } = require('../cards/effects/_deepsea-shared.js');
    const lauf = async (wer) => {
      const t = szene({ phase: 2 }); held(t, 0, 1, 'Siphem, the Deepsea Demon');
      await returnSupportCreatureToHand(t.e, stelle(t, 'Bird', 0, 0, 0), 'Test', { sourceOwner: wer });
      return { hand: [...t.ps.hand], zaehler: t.ps.heroes[1].deepseaCounters || 0 };
    };
    return { ich: await lauf(0), gegner: await lauf(1) };
  },
  // Secret Lab Entrance wirkt für den, der den Träger gerade kontrolliert.
  lab: async () => {
    const lauf = async ({ seite, lab, uebernommen, eigenesLab }) => {
      const t = antworten(szene({ phase: 2, handA: ['Bird', 'Fireball', 'Cute Bird'], abilA: { 0: ['Inventing'] }, abilB: { 0: ['Inventing'] }, deckA: Array(6).fill('Bird') }));
      if (lab) stelle(t, LAB, seite, 0, 0); if (eigenesLab) stelle(t, LAB, 0, 0, 0);
      if (uebernommen) await uebernimm(t, 1, 0, 0);
      const x = seite === 1 ? { charmedOwner: 1, heroOwner: 1, owner: 1 } : {};
      const ok = await H.doActivateFreeAbility(t.room, 0, { heroIdx: 0, zoneIdx: 0, ...x });
      return { ok: !!ok, fragen: t.zaehle(LAB), ablage: t.ps.discardPile.length };
    };
    return {
      eigener: await lauf({ seite: 0, lab: true }), uebernommen: await lauf({ seite: 1, lab: true, uebernommen: true }),
      andererHeld: await lauf({ seite: 1, lab: false, uebernommen: true, eigenesLab: true }),
    };
  },
  // Birthday Present trotz eigenem Boris: spielbar, die Gabe kommt an.
  birthday: async () => {
    const t = antworten(szene({ phase: 2, handA: ['Birthday Present'], deckA: ['Fireball', 'Bird', 'Cute Bird', 'Bird'] }));
    held(t, 0, 0, 'Boris, the Guardian of Blackport');
    const S = require('../cards/effects/birthday-present.js');
    const gate = S.canActivate(t.gs, 0) && !t.e.isBorisBlocked('Birthday Present', 0);
    await S.resolve(t.e, 0);
    return { gate, gegner: [...t.pb.hand], ich: t.ps.hand.filter(n => n !== 'Birthday Present') };
  },
  // The Master's Spy: der fertige Tausch löst Letter und Mary auf beiden Seiten aus.
  spy: async () => {
    const lauf = async (a, b, mary) => {
      const t = antworten(szene({ phase: 2, handA: a, handB: b, deckA: Array(5).fill('Cute Bird') }));
      for (const pi of mary) held(t, pi, 1, 'Mary Crestmas');
      stelle(t, "The Master's Spy", 0, 0, 0);
      await zugbeginn(t, 0);
      return { a: [...t.ps.hand].sort(), b: [...t.pb.hand].sort(), fragen: t.fragen.filter(f => ['Mary Crestmas', LETTER].includes(f.titel)).map(f => f.pi + ':' + f.titel.split(' ')[0]) };
    };
    return {
      ohne: await lauf(['Fireball'], ['Bird'], []), mary: await lauf(['Fireball'], ['Bird'], [0, 1]),
      letter: await lauf([LETTER], ['Bird', 'Fireball'], []), beide: await lauf([LETTER, 'Fireball'], [LETTER, 'Bird'], []),
    };
  },
  // Arms Trade, Overcharge, Shapeshift: Karten in Zonen übernommener Heroes zählen, außer unter Charme; die eines abgetretenen eigenen nicht.
  kontrolle: async () => {
    const A = { 0: ['Support Magic', 'Support Magic', 'Magic Arts', 'Summoning Magic'] };
    const lauf = async (karte, seite, art) => {
      const t = antworten(szene({ phase: 3, handA: [karte, 'Bird'], abilA: A, deckA: ['The Sun Sword', 'The Sun Sword'] }));
      const i = stelle(t, karte === 'Shapeshift' ? 'Deepsea Mummy' : 'Shield of Death', seite, 1, 0);
      await uebernimm(t, seite, 1, seite === 1 ? 0 : 1, art);
      const frei = !!require('../cards/effects/' + karte.toLowerCase().replace(' ', '-') + '.js').spellPlayCondition(t.gs, 0, t.e);
      if (frei) { await H.doPlaySpell(t.room, 0, { cardName: karte, handIndex: 0, heroIdx: 0 }); await t.e._runPostChainActions(); }
      const neu = t.e.cardInstances.find(c => c.zone === 'support' && c !== i);
      return { frei, a: brett(t, 0).join('|'), b: brett(t, 1).join('|'), besitzer: (neu || i).originalOwner };
    };
    const out = {};
    for (const k of ['Arms Trade', 'Overcharge', 'Shapeshift']) out[k] = { frei: await lauf(k, 1, 'frei'), apfel: await lauf(k, 1, 'apfel'), charme: await lauf(k, 1, 'charme'), abgetreten: await lauf(k, 0, 'frei') };
    return out;
  },
  // Arms Trade vom eigenen Hero auf den übernommenen: die Karte liegt dort, bleibt aber meine.
  armsTradeHin: async () => {
    const t = antworten(szene({ phase: 3, handA: ['Arms Trade'], abilB: { 1: ['Support Magic'] } }));
    const i = stelle(t, 'The Sun Sword', 0, 1, 0);
    await uebernimm(t, 1, 1, 0); const gold = t.ps.gold;
    const ok = await H.doPlaySpell(t.room, 0, { cardName: 'Arms Trade', handIndex: 0, heroIdx: 1, charmedOwner: 1 });
    return { ok: !!ok, b: brett(t, 1)[1], besitzer: i.originalOwner, seite: t.e.physicalSide(i), atk: t.pb.heroes[1].atk, gold: t.ps.gold - gold };
  },
  // Deepsea Castle tauscht auch beim übernommenen Hero (nicht beim abgetretenen, nicht unter Charme); Blood Moon wirkt an ihm für den, der ihn kontrolliert, aber nicht an einem anderen Helden derselben Spalte.
  burgUndMond: async () => {
    const lauf = async (seite, art, mond) => {
      const t = antworten(szene({ phase: 2, handA: ['Bird'] }), { ids: ['hero-1-0'] });
      t.gs.areaZones[0].push('Deepsea Castle'); t.e._trackCard('Deepsea Castle', 0, 'area', -1, -1).zone = 'area';
      stelle(t, 'Deepsea Mummy', seite, 1, 0);
      if (mond != null) stelle(t, 'Blood Moon under the Sea', mond, 1, 1);
      if (art) await uebernimm(t, seite, 1, seite === 1 ? 0 : 1, art);
      const hp = t.pb.heroes[0].hp; const fragt = []; const kern = t.e._promptEffectTargetKern;
      t.e._promptEffectTargetKern = (pi, ...r) => { fragt.push(pi); return kern(pi, ...r); };
      const ok = await t.e.activateAreaEffect(0, 0, 'Deepsea Castle'); await t.e._runPostChainActions();
      return { ok: ok !== false, brett: brett(t, seite)[1].split(',')[0], hand: t.ps.hand.join(), schaden: hp - t.pb.heroes[0].hp, fragt: fragt.join() };
    };
    return { eigen: await lauf(0, null, 0), frei: await lauf(1, 'frei', 1), andereSpalte: await lauf(1, 'frei', 0), charme: await lauf(1, 'charme'), abgetreten: await lauf(0, 'frei') };
  },
  // Kartentext: Damus platziert aus der Hand.
  damus: async () => ({ text: /place an "Ifrit" Creature from your hand into/.test(require('../data/cards.json').find(c => c.name.startsWith('Damus, the Prophet')).effect) }),
};

if (require.main === module) (async () => {
  const E = {};
  for (const [name, f] of Object.entries(SZENEN)) { try { E[name] = await f(); } catch (err) { E[name] = { fehler: String(err && err.stack || err) }; } }
  log('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
