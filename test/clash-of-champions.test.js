'use strict';
// Clash of Champions (Attack, Fighting Lv3) — Zweikampf zweier Artifact-Träger; ATK mindestens 80, höchstens 3 Runden; jeder Schlag unreduzier-/unnegierbar, niemand darf reagieren; Unentschieden = Spielgewinn.
// Echte Engine: Kartendaten, Spielbarkeit, Wahl, Ablauf (Sieg, Unentschieden, Obergrenze 3 Runden), Reaktionssperre, wahrer Schaden, CPU-Wahl.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/clash-of-champions');

const CARD = 'Clash of Champions';
const ARTEFAKT = 'Communication Device';
const karte = (n) => require('../data/cards.json').find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

/**
 * Spieler 0 (Ich) gegen Spieler 1 (Gegner). `h0`/`h1`: Helden je Seite `{ hp, atk, art }` (art = trägt ein Artifact, Standard ja).
 */
function neu({ h0 = [{ hp: 130, atk: 60 }], h1 = [{ hp: 100, atk: 30 }], cpu = false } = {}) {
  const leer = () => [[], [], []];
  const baue = (liste, n) => {
    const helden = liste.map((h, i) => ({ name: `${n}${i}`, hp: h.hp, maxHp: Math.max(h.hp, 200), atk: h.atk, baseAtk: h.atk, statuses: {}, buffs: {} }));
    while (helden.length < 3) helden.push({ name: null, hp: 0 });
    return helden;
  };
  const gs = { turn: 5, activePlayer: 0, currentPhase: 4, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's0', hand: [CARD], heroes: baue(h0, 'I'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: cpu ? null : 's1', hand: [], heroes: baue(h1, 'G'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; const verzoegert = []; e._delay = async (ms) => { verzoegert.push(ms); };
  e.isPuzzle = true; e.showTriggeredEffect = async () => {}; e._fastMode = true;
  e.performKettenfenster = async () => ({ negated: false });
  const traeger = (liste, n, seite) => liste.forEach((h, i) => {
    e._trackCard(`${n}${i}`, seite, 'hero', i);
    if (h.art !== false) { e._trackCard(ARTEFAKT, seite, 'support', i, 0); gs.players[seite].supportZones[i][0] = [ARTEFAKT]; }
  });
  traeger(h0, 'I', 0); traeger(h1, 'G', 1);
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  const t = { e, gs, ereignisse, verzoegert, wahl: [], zielfragen: [], sperren: [] };
  // Zielwahl: `t.wahl` = Warteschlange von Heldenzielen ('hero-<seite>-<idx>'); leer → erster Kandidat
  e.promptEffectTarget = async (pi, ziele, cfg) => { t.zielfragen.push([pi, ziele, cfg]); const id = t.wahl.shift(); return [id || ziele[0].id]; };
  // Reaktionssperre beim Angriffsfenster mitschreiben
  const alt = e._fireAttackDeclare.bind(e);
  e._fireAttackDeclare = async (q, z, b) => { t.sperren.push([e._reaktionGesperrt(0), e._reaktionGesperrt(1), e._handPlayLockedFor(gs.players[0], 'Glass Wall'), e._handPlayLockedFor(gs.players[1], 'Glass Wall')]); return alt(q, z, b); };
  return t;
}

const spiele = async (t) => {
  const inst = t.e._trackCard(CARD, 0, 'hand', -1, -1);
  const ctx = { _engine: t.e, cardOwner: 0, card: inst, cardHeroOwner: 0, cardHeroIdx: 0 };
  await S.hooks.onPlay(ctx);
};

test('Kartendaten: Stufe 3, neuer Text, Atlas, Deutsch und Academy-Kopien gleich', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Attack'); assert.equal(k.level, 3); assert.equal(k.spellSchool1, 'Fighting');
  const EN = 'You can only play this card while both players control at least 1 Hero that is equipped with an Artifact. Both players choose one of their Heroes that is equipped with an Artifact. If either of their Attack stats is below 80, it becomes 80. Then, the Heroes attack each other, dealing damage equal to their Attack stat, up to 3 times or until one or both of them are defeated. Each instance of the two Heroes attacking each other is treated as them performing an Attack against the other, and these Attacks cannot be negated, redirected, or have their damage reduced or negated. If this results in a draw, you win the game.';
  assert.equal(k.effect, EN);
  const de = require('../data/i18n/de-cards.json')[CARD];
  assert.match(de.effect, /^Du kannst diese Karte nur spielen, solange beide Spieler mindestens 1 Helden kontrollieren, der mit einem Artefakt ausgerüstet ist\./);
  assert.match(de.effect, /wird er zu 80\./); assert.match(de.effect, /bis zu 3-mal oder bis einer oder beide besiegt sind/);
  for (const p of ['academy/src/generated/cards.json', 'public/academy/cards.json']) {
    const j = lies(p); assert.ok(j.includes(EN), p); assert.ok(j.includes('{"n":"Clash of Champions","t":"Attack","l":3,'), p);
  }
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/Clash_of_Champions.png')));
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'Clash_of_Champions');
});

test('Skript-Verträge: Marken und Zweikampf-Optionen', () => {
  assert.equal(S.blockedByFirstTurnProtection, true); assert.equal(S.requiresTarget, true); assert.equal(S.blindedEigeneZiele, true);
  assert.equal(S.fixedTargetCount, true); assert.equal(S.attackDamageCannotBeReduced, true);
  assert.equal(typeof S.spellPlayCondition, 'function'); assert.equal(typeof S.cpuResponse, 'function');
  const src = lies('cards/effects/clash-of-champions.js');
  assert.ok(/wahrerSchaden: true/.test(src) && /MAX_RUNDEN = 3/.test(src) && /alsHeldenAngriff: true/.test(src) && /ohneAlleReaktionen/.test(src));
});

test('Spielbarkeit: beide brauchen einen lebenden Helden mit Artifact (Ausrüstung) — Held ohne Artifact, Toter, angelegter Held zählen nicht', () => {
  const ok = (t) => S.spellPlayCondition(t.gs, 0, t.e);
  assert.equal(ok(neu()), true);
  assert.equal(ok(neu({ h0: [{ hp: 100, atk: 50, art: false }] })), false, 'Spieler ohne Artifact');
  assert.equal(ok(neu({ h1: [{ hp: 100, atk: 50, art: false }] })), false, 'Gegner ohne Artifact');
  assert.equal(ok(neu({ h0: [{ hp: 100, atk: 50, art: false }, { hp: 90, atk: 40 }] })), true, 'ein Held mit Artifact reicht (mehrere Helden erlaubt)');
  const tot = neu(); tot.gs.players[1].heroes[0].hp = 0;
  assert.equal(ok(tot), false, 'Besiegter trägt nichts');
  const heldAlsEquip = neu({ h1: [{ hp: 100, atk: 50, art: false }] });
  heldAlsEquip.e._trackCard('Siphem', 1, 'support', 0, 0); heldAlsEquip.gs.players[1].supportZones[0][0] = ['Siphem'];
  assert.equal(ok(heldAlsEquip), false, 'ein angelegter Held ist kein Artifact');
});

test('Ablauf: ATK unter 80 wird dauerhaft 80, die Helden schlagen bis einer fällt, ohne Spielende', async () => {
  const t = neu({ h0: [{ hp: 200, atk: 100 }], h1: [{ hp: 150, atk: 30 }] });
  await spiele(t);
  const ich = t.gs.players[0].heroes[0], er = t.gs.players[1].heroes[0];
  assert.equal(er.atk, 80, 'ATK 30 → 80 (bleibt)'); assert.equal(ich.atk, 100);
  assert.equal(er.hp, 0, 'Gegner: 150 − 100 − 100'); assert.equal(ich.hp, 40, 'Ich: 200 − 80 − 80 (gleichzeitig, zwei Runden)');
  assert.equal(t.ereignisse.filter(([n, d]) => n === 'play_hero_clash' && d.phase === 'hit').length, 2, 'zwei Runden');
  assert.equal(t.ereignisse.filter(([n, d]) => n === 'play_hero_clash' && d.phase === 'ende').length, 1);
  assert.ok(!t.gs.result, 'kein Unentschieden');
});

test('Höchstens 3 Schläge je Held: überleben beide, endet das Duell — kein Sieger, kein Spielende', async () => {
  const t = neu({ h0: [{ hp: 500, atk: 100 }], h1: [{ hp: 500, atk: 80 }] });
  await spiele(t);
  assert.equal(t.gs.players[0].heroes[0].hp, 500 - 3 * 80); assert.equal(t.gs.players[1].heroes[0].hp, 500 - 3 * 100);
  assert.equal(t.ereignisse.filter(([n, d]) => n === 'play_hero_clash' && d.phase === 'hit').length, 3, 'genau drei Runden');
  assert.ok(!t.gs.result);
});

test('Unentschieden: beide fallen im selben Schlag → der Spieler gewinnt das Spiel', async () => {
  const t = neu({ h0: [{ hp: 160, atk: 80 }], h1: [{ hp: 160, atk: 10 }] });
  await spiele(t);
  assert.equal(t.gs.players[0].heroes[0].hp, 0); assert.equal(t.gs.players[1].heroes[0].hp, 0);
  assert.deepEqual(t.gs.result && { w: t.gs.result.winnerIdx, r: t.gs.result.reason }, { w: 0, r: 'duel_draw' });
});

test('Niemand darf reagieren: Reaktionssperre für BEIDE Seiten, nur während des Zweikampfs', async () => {
  const t = neu();
  assert.equal(t.e._reaktionGesperrt(0), false);
  await spiele(t);
  assert.ok(t.sperren.length >= 4);
  for (const s of t.sperren) assert.deepEqual(s, [true, true, true, true]);
  assert.equal(t.e._reaktionGesperrt(0), false); assert.equal(t.e._reaktionGesperrt(1), false);
  assert.equal(t.e._handPlayLockedFor(t.gs.players[1], 'Glass Wall'), false, 'Sperre danach weg');
});

test('Wahrer Schaden: Schadensimmunität (Multiplikator 0) und halbierter Schaden bremsen die Schläge nicht', async () => {
  const t = neu({ h0: [{ hp: 160, atk: 80 }], h1: [{ hp: 160, atk: 80 }] });
  t.gs.players[1].heroes[0].buffs = { damage_immune: { damageMultiplier: 0 } };
  t.gs.players[0].heroes[0].buffs = { cloudy: { damageMultiplier: 0.5 } };
  await spiele(t);
  assert.equal(t.gs.players[1].heroes[0].hp, 0, 'trotz Multiplikator 0 gefallen');
  assert.equal(t.gs.players[0].heroes[0].hp, 0, 'volle 80 je Schlag trotz halbem Schaden');
});

test('Wahl: der Gegner wählt zuerst (mit Prompt), der Spieler danach; ein einziger Kandidat entfällt', async () => {
  const t = neu({ h0: [{ hp: 100, atk: 50 }, { hp: 90, atk: 60 }], h1: [{ hp: 100, atk: 50 }, { hp: 70, atk: 80 }] });
  t.wahl = ['hero-1-1', 'hero-0-1'];
  await spiele(t);
  assert.equal(t.zielfragen.length, 2);
  assert.equal(t.zielfragen[0][0], 1); assert.equal(t.zielfragen[0][2]._duelPhase, 'opponent'); assert.equal(t.zielfragen[0][2].title, CARD);
  assert.equal(t.zielfragen[1][0], 0); assert.equal(t.zielfragen[1][2]._duelPhase, 'caster');
  assert.equal(t.gs.players[0].heroes[0].hp, 100, 'unbeteiligter Held unberührt'); assert.equal(t.gs.players[1].heroes[0].hp, 100);
  assert.equal(t.gs.players[0].heroes[1].hp, 10, 'I1 (90 HP, ATK 80) gegen G1: 90 − 80'); assert.equal(t.gs.players[1].heroes[1].hp, 0, 'G1 (70 HP) fällt in Runde 1');
  const e1 = neu(); await spiele(e1);
  assert.equal(e1.zielfragen.length, 0, 'je ein Kandidat: keine Frage');
  const nur = neu({ h0: [{ hp: 100, atk: 50, art: false }, { hp: 90, atk: 60 }] });
  await spiele(nur);
  assert.equal(nur.zielfragen.filter(([pi]) => pi === 0).length, 0, 'nur der Held mit Artifact ist Kandidat');
});

test('Gesperrte ATK bleibt 0 (kein „becomes 80“): drei Runden ohne Schaden, kein Sieger, kein Spielende', async () => {
  const t = neu({ h0: [{ hp: 100, atk: 0 }], h1: [{ hp: 100, atk: 0 }] });
  t.gs.players[0].heroes[0].atkSperren = [999]; t.gs.players[1].heroes[0].atkSperren = [998];
  await spiele(t);
  assert.equal(t.gs.players[0].heroes[0].atk, 0);
  assert.equal(t.ereignisse.filter(([n, d]) => n === 'play_hero_clash' && d.phase === 'hit').length, 3);
  assert.equal(t.gs.players[0].heroes[0].hp, 100); assert.equal(t.gs.players[1].heroes[0].hp, 100);
  assert.ok(!t.gs.result);
});

test('Erstrunden-Schutz des Gegners: gespielt, verpufft — nichts passiert', async () => {
  const t = neu(); t.gs.firstTurnProtectedPlayer = 1;
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), true, 'spielbar');
  await spiele(t);
  assert.equal(t.gs.players[0].heroes[0].hp, 130); assert.equal(t.gs.players[1].heroes[0].hp, 100); assert.equal(t.gs.players[1].heroes[0].atk, 30);
});

test('CPU-Wahl: als Spieler der Held mit dem besten Ausgang (Unentschieden vor Sieg), als Gegner der, bei dem der Spieler am wenigsten holt', () => {
  const t = neu({ h0: [{ hp: 100, atk: 50 }, { hp: 80, atk: 40 }], h1: [{ hp: 80, atk: 40 }, { hp: 200, atk: 100 }] });
  const ziele = (o) => t.gs.players[o].heroes.map((h, i) => h.name && ({ id: `hero-${o}-${i}`, type: 'hero', owner: o, heroIdx: i })).filter(Boolean);
  // Spieler gegen G0 (80 HP, ATK 40): I0 (100/50) gewinnt klar; I1 (80/40) → Unentschieden → besser
  const sp = S.cpuResponse(t.e, 'effectTarget', { validTargets: ziele(0), config: { title: CARD, _duelPhase: 'caster', _duelCaster: 0, _duelOpp: { side: 1, heroIdx: 0 } }, playerIdx: 0 });
  assert.deepEqual(sp, ['hero-0-1']);
  // Gegner wählt zuerst: G1 (200/100) schlägt alle, G0 verliert/zieht höchstens → G1
  const gg = S.cpuResponse(t.e, 'effectTarget', { validTargets: ziele(1), config: { title: CARD, _duelPhase: 'opponent', _duelCaster: 0 }, playerIdx: 1 });
  assert.deepEqual(gg, ['hero-1-1']);
  assert.equal(S.cpuResponse(t.e, 'effectTarget', { validTargets: ziele(1), config: { title: 'Duel', _duelPhase: 'opponent' } }), undefined);
});

test('Jeder Schlag ist eine eigene Attack mit genau 1 Ziel: on-hit-Leser feuern je Schlag, für beide Helden (Spielgestalter 16.12.2026)', async () => {
  // „Greift Nieht dank Clash mehrmals an, zieht er noch keine Karten, obwohl jeder individuelle Angriff als Attack hitting exactly 1 target zählen sollte!"
  const t = neu({ h0: [{ hp: 500, atk: 80 }], h1: [{ hp: 500, atk: 80 }] });
  const meldungen = [];
  const alt = t.e.runHooks.bind(t.e);
  t.e.runHooks = async (name, ctx) => {
    if (name === 'afterSpellResolved' && ctx?._alsEffekt) meldungen.push(`${ctx.heroOwner}-${ctx.heroIdx}>${(ctx.damageTargets || []).map(z => z.id).join(',')}`);
    return alt(name, ctx);
  };
  await spiele(t);
  assert.deepEqual(meldungen, ['0-0>hero-1-0', '1-0>hero-0-0', '0-0>hero-1-0', '1-0>hero-0-0', '0-0>hero-1-0', '1-0>hero-0-0'], 'drei Runden, je Schlag eine Meldung mit genau einem Ziel');

  // Nieht als Duellant: „Whenever this Hero hits exactly 1 target your opponent controls with an Attack, draw 1 card." → drei Schläge, drei Karten
  const n = neu({ h0: [{ hp: 500, atk: 80 }], h1: [{ hp: 500, atk: 80 }] });
  const NIEHT = 'Nieht, the Blitz Blade';
  n.gs.players[0].heroes[0].name = NIEHT;
  n.e.cardInstances.find(i => i.zone === 'hero' && i.owner === 0 && i.heroIdx === 0).name = NIEHT;
  n.gs.players[0].mainDeck = ['Heal', 'Heal', 'Heal', 'Heal', 'Heal'];
  const handVorher = n.gs.players[0].hand.length;
  await spiele(n);
  assert.equal(n.gs.players[0].mainDeck.length, 2, 'drei Treffer → drei Karten gezogen');
  assert.equal(n.gs.players[0].hand.filter(c => c === 'Heal').length, 3, `Hand: ${JSON.stringify(n.gs.players[0].hand)} (vorher ${handVorher})`);
});

test('Devlin als Duellant: jeder Schlag ist eine Attack — ab dem zweiten Treffer blutet das Ziel schon, je Schlag 2 Abwürfe (Al 16.12.2026)', async () => {
  // „Ein Devlin, der ein blutendes Ziel mit den Attacks trifft, löst keine Discards aus." — Clash-Schläge sind True Damage (`beforeTrueDamage` statt `beforeDamage`).
  const DEVLIN = 'Devlin, the Masked Butcher';
  const t = neu({ h0: [{ hp: 500, atk: 80 }], h1: [{ hp: 500, atk: 80 }] });
  t.gs.players[0].heroes[0].name = DEVLIN;
  t.e.cardInstances.find(i => i.zone === 'hero' && i.owner === 0 && i.heroIdx === 0).name = DEVLIN;
  const abwuerfe = [];
  t.e.actionPromptForceDiscard = async (pi, n, o) => { abwuerfe.push([pi, n, o?.source]); };
  await spiele(t);
  assert.ok(t.gs.players[1].heroes[0].statuses.bleeding, 'der erste Treffer lässt das Ziel bluten');
  assert.deepEqual(abwuerfe, [[1, 2, DEVLIN], [1, 2, DEVLIN]], 'Runde 1 trifft ein nicht blutendes Ziel, Runden 2 und 3 je 2 Abwürfe');
});

test('Für Attack-Limits zählen die Schläge nicht: drei Runden erhöhen die Attack-Zähler nicht je Schlag (Spielgestalter 16.12.2026)', async () => {
  // „Nein, dafür zählen die Hits NICHT." (Frage: zählt jeder Clash-/Duel-Schlag für Limits wie Rioting Village?)
  const t = neu({ h0: [{ hp: 500, atk: 80 }], h1: [{ hp: 500, atk: 80 }] });
  await spiele(t);
  const [ich, geg] = t.gs.players;
  assert.equal(ich.attacksPlayedThisTurn || 0, 0, 'A: die Schläge zählen nicht (die Karte selbst zählt der Spielweg, nicht das Duell)');
  assert.equal(t.gs.players[0].heroes[0]._attacksThisTurn || 0, 0);
  assert.equal(geg.attacksPlayedThisTurn || 0, 0, 'B: auch nicht einmal am Ende');
  assert.equal(t.gs.players[1].heroes[0]._attacksThisTurn || 0, 0);
});

test('„When this Hero performs an Attack" löst je Schlag aus, ohne Limit-Zähler: Güldefaber (A) bekommt Gold, Mirjam (B) bleibt unbegrenzt (Spielgestalter 16.12.2026)', async () => {
  // „‚When this Hero performs an Attack' SOLL AUCH auslösen! Güldefaber soll +10 Gold pro Hit generieren, Brewers Blade soll triggern können usw."
  const t = neu({ h0: [{ hp: 500, atk: 80 }], h1: [{ hp: 500, atk: 80 }] });
  const setze = (seite, name) => {
    t.gs.players[seite].heroes[0].name = name;
    t.e.cardInstances.find(i => i.zone === 'hero' && i.owner === seite && i.heroIdx === 0).name = name;
  };
  setze(0, 'Güldefaber, the King of Dwarfs');
  setze(1, 'Mirjam, the Fallen Cute Angel');
  const meldungen = [];
  const alt = t.e.runHooks.bind(t.e);
  t.e.runHooks = async (name, ctx) => { if (name === 'onEffectCountedAsArt') meldungen.push(`${ctx.heroOwner}-${ctx.heroIdx}:${ctx.ohneLimit ? 'ohne' : 'mit'}`); return alt(name, ctx); };
  await spiele(t);
  assert.deepEqual(meldungen, ['0-0:ohne', '1-0:ohne', '0-0:ohne', '1-0:ohne', '0-0:ohne', '1-0:ohne'], 'je Schlag eine Meldung „performs an Attack", keine zählt');
  assert.equal(t.gs.players[0].gold, 10, 'Güldefaber: +10 Gold (sein Effekt ist once per turn)');
  assert.equal(t.gs.players[1].heroes[0]._mirjamAttacksUsed || 0, 0, 'Mirjams Limit zählt die Schläge nicht');
});

test('Duel: Reaktionen auf „is chosen by …" gibt es bei den Schlägen nicht, „takes damage"-Reaktionen bei jedem Schlag (Spielgestalter 16.12.2026)', async () => {
  // „Chosen by soll NICHT angeboten werden, Martyry und co sollen nicht gehen!" — die Schläge haben keine Zielwahl.
  const DUEL = require('../cards/effects/duel');
  const t = neu({ h0: [{ hp: 900, atk: 80 }, { hp: 900, atk: 80 }], h1: [{ hp: 900, atk: 80 }, { hp: 900, atk: 80 }] });
  t.gs.players.forEach(p => { p.gold = 99; });
  t.gs.players[1].hand = ['Invisibility Cloak', 'Spiky Armor'];
  const angeboten = [];
  t.e.promptGeneric = async (pi, d) => { if (d?._handReactionWindow || d?.type === 'confirm') angeboten.push(`${pi}:${d.title}`); return { confirmed: false, cancelled: true }; };
  const inst = t.e._trackCard('Duel', 0, 'hand', -1, -1);
  await DUEL.hooks.onPlay({ _engine: t.e, cardOwner: 0, card: inst, cardHeroOwner: 0, cardHeroIdx: 0 });
  assert.equal(t.gs.players[1].heroes[0].hp, 900 - 3 * 80, 'drei Runden');
  assert.equal(angeboten.filter(a => a === '1:Invisibility Cloak').length, 0, `„chosen by" nie: ${angeboten}`);
  assert.equal(angeboten.filter(a => a === '1:Spiky Armor').length, 3, `„takes damage from an Attack" je Schlag: ${angeboten}`);
});
