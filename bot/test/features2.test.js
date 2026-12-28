'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { Collection } = require('discord.js');
const { role, member, guild, message, setup, config } = require('./helpers');

const creator = role('R_CREATOR', 'Creator');

test('!deck: Structure Deck per unscharfer Suche, Heldenbild + Deckliste; Datei-Upload; unbekannt', async () => {
  const { ctx } = await setup({ decks: async () => { throw new (require('../lib/game-api').GameApiError)(404, 'not_linked'); } });
  const m = member({ id: '300000000000000010' });
  const g = guild({ members: [m] });
  let msg = message({ guild: g, member: m, content: '!deck bloody king zi' });
  await ctx.handleMessage(msg);
  const e = msg.replies[0].embeds[0].data;
  assert.equal(e.title, 'Structure Deck: Bloody King Zi');
  assert.match(e.fields[0].value, /Timeless King Zi/);
  assert.match(e.fields[1].name, /Main deck \(60\)/);
  assert.equal(msg.replies[0].files.length, 1);

  msg = message({ guild: g, member: m, content: '!deck zzzzzzzzzz' });
  await ctx.handleMessage(msg);
  assert.match(msg.replies[0].content, /No deck found/);

  msg = message({ guild: g, member: m, content: '!deck' });
  await ctx.handleMessage(msg);
  assert.match(msg.replies[0].content, /Usage/);
});

test('Deck-Parser und eigene Decks aus der Datenbank', () => {
  const deckLib = require('../lib/deck');
  const text = fs.readFileSync(path.join(config.repoRoot, 'data', 'SampleDecks', 'Venom Swamp.txt'), 'utf8');
  const d = deckLib.parseDeckText(text, 'x');
  assert.equal(d.heroes.length, 3);
  assert.equal(deckLib.total(d.main), 60);
  assert.equal(deckLib.parseDeckText('hello'), null);
  const db = deckLib.fromDb({ name: 'Mine', heroes: [{ hero: 'A' }, { hero: null }, { hero: 'B' }], main: ['X', 'X', 'Y', { name: 'Z', count: 3 }], potion: [], side: [] });
  assert.deepEqual(db.heroes, ['A', 'B']);
  assert.deepEqual(db.main, [{ name: 'X', n: 2 }, { name: 'Y', n: 1 }, { name: 'Z', n: 3 }]);
});

test('Turnier: anlegen, beitreten per Button, starten, Ergebnisse, Sieger — nur Admin verwaltet', async () => {
  const { ctx, db } = await setup();
  const boss = member({ id: '500000000000000001', roles: [creator] });
  const players = ['500000000000000011', '500000000000000012', '500000000000000013', '500000000000000014'].map(id => member({ id }));
  const g = guild({ roles: [creator], members: [boss, ...players] });
  const posts = [];
  const chan = { id: 'C1', isTextBased: () => true, send: async p => { posts.push(p); return { id: 'POST1' }; }, sendTyping: async () => {} };
  const say = async (m, content, mentions) => { const msg = message({ guild: g, member: m, content, mentions }); msg.channel = chan; msg.replies.length = 0; await ctx.handleMessage(msg); return msg; };

  let msg = await say(players[0], '!tournament create Cup');
  assert.match(msg.replies[0].content, /Only \*\*Creator\*\*|Only Creator/);

  await say(boss, '!tournament create Summer Cup');
  assert.equal(posts.length, 1);
  assert.match(posts[0].embeds[0].data.title, /Summer Cup/);

  const press = async (m, id) => {
    const out = {};
    const i = { isButton: () => true, customId: id, guildId: 'G1', user: m.user, message: { id: 'POST1' },
      reply: async p => { out.reply = p; }, update: async p => { out.update = p; } };
    for (const h of ctx.interactionHandlers) if (await h(i)) break;
    return out;
  };
  for (const p of players) await press(p, 'tn:join');
  assert.equal((await press(players[0], 'tn:join')).reply.content, 'You’re already in!');
  assert.equal((await db.activeTournament('G1')).state.players.length, 4);

  msg = await say(players[0], '!tournament start');
  assert.match(msg.replies[0].content, /Only/);
  posts.length = 0;
  await say(boss, '!tournament start');
  const st = (await db.activeTournament('G1')).state;
  assert.equal(st.status, 'running');
  assert.equal(st.rounds[0].length, 2);
  assert.match(posts[0].content, /Next matches/);

  const winnerOf = m0 => m0.a;
  const [m1, m2] = st.rounds[0];
  const win = id => say(boss, `!tournament win <@${id}>`, { users: { first: () => ({ id }) } });
  await win(winnerOf(m1));
  await win(winnerOf(m2));
  const st2 = (await db.activeTournament('G1')).state;
  assert.equal(st2.rounds.length, 2);
  posts.length = 0;
  await win(winnerOf(m1));
  assert.match(posts[0].content, new RegExp(`champion`));
  assert.equal(await db.activeTournament('G1'), null, 'beendetes Turnier ist nicht mehr aktiv');
});

test('Patchnotes: nur Bilder geänderter Karten (keine Commit-Texte, keine neuen Karten, keine Nebensächlichkeiten)', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-git-'));
  const git = (...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' });
  const real = JSON.parse(fs.readFileSync(path.join(config.repoRoot, 'data', 'cards.json'), 'utf8'));
  const pick = n => JSON.parse(JSON.stringify(real.find(c => c.name === n)));
  const names = ['Acid Rain', 'Fireball', 'Teocuilatl, the Embodiment of Gods', 'Alchemic Journal'];
  let cards = names.slice(0, 3).map(pick);
  const write = () => fs.writeFileSync(path.join(dir, 'cards.json.tmp'), '') || (fs.mkdirSync(path.join(dir, 'data'), { recursive: true }), fs.writeFileSync(path.join(dir, 'data', 'cards.json'), JSON.stringify(cards, null, 1)));
  const commit = msg => { git('add', '.'); git('commit', '-qm', msg); };
  git('init', '-q', '-b', 'main');
  write(); commit('Erster Stand');

  const fresh = await setup();
  const sent = [];
  const g = guild();
  g.channels.cache.set('PN', { isTextBased: () => true, send: async p => { sent.push(p); } });
  fresh.client.guilds.cache.set('G1', g);
  config.repoRoot = dir; config.channels.patchnotes = 'PN';
  // feeds hat repoRoot beim Registrieren gelesen → neuen Kontext NACH der Umstellung bauen
  const ctx2 = (await setup()); ctx2.client.guilds.cache.set('G1', g);
  const feeds = ctx2.ctx._feeds;

  await feeds.pollPatchnotes();
  assert.equal(sent.length, 0, 'erster Lauf postet nichts');

  // Commit 1: Text von Acid Rain und HP des Heroes geändert, Fireball bleibt, Alchemic Journal ist NEU, interne Markierung bei Fireball
  const hpVorher = cards[2].hp;
  cards[0].effect += ' Test.'; cards[2].hp += 10; cards[1].skilltestLegal = !cards[1].skilltestLegal; cards.push(pick(names[3]));
  write(); commit('Balance: Acid Rain und Teocuilatl angepasst');
  await feeds.pollPatchnotes();
  assert.equal(sent.length, 1);
  const msg = sent[0];
  assert.match(msg.content, /Patch notes\*\* — 2 cards changed/);
  assert.match(msg.content, /\*\*Acid Rain\*\*\n  ↳ Effect: .*\*\*Test\.\*\*/);
  assert.ok(msg.content.includes(`**Teocuilatl, the Embodiment of Gods**\n  ↳ HP: ${hpVorher} → ${hpVorher + 10}`), msg.content);
  assert.ok(!/Balance|angepasst/.test(msg.content), 'keine Commit-Texte');
  assert.ok(!/Fireball|Alchemic/.test(msg.content), 'weder interne Markierung noch neue Karte');
  assert.equal(msg.files.length, 2);
  assert.ok(msg.files.every(f => f.attachment.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))));

  // Commit 2: nur eine andere Datei → nichts
  fs.writeFileSync(path.join(dir, 'x.txt'), '1'); commit('Nur Code');
  await feeds.pollPatchnotes();
  assert.equal(sent.length, 1);
  await feeds.pollPatchnotes();
  assert.equal(sent.length, 1, 'nichts Neues → nichts gepostet');

  // Commit 3: ein sehr langer neuer Text → auf mehrere Nachrichten verteilt, jede unter dem Discord-Limit, die Bilder an der ersten
  cards[0].effect = 'Sehr lang. ' + 'ganz neues Wort '.repeat(300) + 'Schluss.';
  write(); commit('Acid Rain neu');
  await feeds.pollPatchnotes();
  const lang = sent.slice(1);
  assert.ok(lang.length >= 3 && lang.every(m => m.content.length <= 2000), lang.map(m => m.content.length).join(','));
  assert.match(lang[0].content, /↳ Effect rewritten\n  ↳ Before: /);
  assert.ok(lang.map(m => m.content).join(' ').includes('Schluss.'), 'nichts abgeschnitten');
  assert.equal(lang[0].files.length, 1);
  assert.ok(lang.slice(1).every(m => !m.files), 'keine doppelten Bilder');
  fs.rmSync(dir, { recursive: true, force: true });
});

test('diffCards: nur veränderte Karten; neue/entfernte/Nebenfelder zählen nicht', async () => {
  const { ctx } = await setup();
  const d = ctx._feeds.diffCards;
  const A = { name: 'A', effect: 'x', hp: 10, setID: 's1' }, B = { name: 'B', effect: 'y' };
  assert.deepEqual(d([A, B], [A, B]), []);
  assert.deepEqual(d([A, B], [{ ...A, effect: 'z', hp: 11 }, B]), [{ name: 'A', fields: ['effect text', 'HP'] }]);
  assert.deepEqual(d([A], [A, { name: 'NEU', effect: 'q' }]), [], 'neue Karte');
  assert.deepEqual(d([A, B], [A]), [], 'entfernte Karte');
  assert.deepEqual(d([A], [{ ...A, setID: 's2', skilltestLegal: true }]), [], 'nur Nebenfelder');
  assert.deepEqual(d([A], [{ ...A, cost: 3 }]), [{ name: 'A', fields: ['cost'] }], 'neues Feld');
});

// ── !duel: immer im Matchmaking-Kanal ──
test('!duel postet die Herausforderung immer im Matchmaking-Kanal; woanders getippt gibt es einen Hinweis; ohne erreichbaren Kanal bleibt es im Befehlskanal', async () => {
  const { ctx, config } = await setup({ user: async id => ({ user: { username: 'Game' + id.slice(-2) } }) });
  assert.equal(config.channels.matchmaking, '733828766794645504', 'Standard-ID ohne .env-Eintrag');
  const posted = [];
  const mm = { id: config.channels.matchmaking, isTextBased: () => true, send: async p => { posted.push(p); return { id: 'P1', edit: async () => {} }; } };
  const m = member({ id: '300000000000000021' });
  const g = guild({ members: [m] });
  g.channels.cache.set(mm.id, mm);

  // aus einem anderen Kanal getippt (Testkanal C1)
  const msg = message({ guild: g, member: m, content: '!duel' });
  await ctx.handleMessage(msg);
  assert.equal(posted.length, 1, 'Herausforderung im Matchmaking-Kanal');
  assert.match(posted[0].embeds[0].data.description, /<@300000000000000021> is looking for a duel \(in-game: \*\*Game21\*\*\)/);
  assert.ok(posted[0].components.length, 'Accept-Knopf');
  assert.equal(msg.deleted, true, 'Befehl wird gelöscht');
  assert.match(msg.replies.at(-1).content, /your challenge is up in <#733828766794645504>/);
  assert.deepEqual(msg.replies.at(-1).allowedMentions, { users: ['300000000000000021'] });

  // direkt im Matchmaking-Kanal getippt: kein zusätzlicher Hinweis
  const msg2 = message({ guild: g, member: m, content: '!duel' });
  msg2.channel = { ...msg2.channel, id: mm.id, send: mm.send };
  await ctx.handleMessage(msg2);
  assert.equal(posted.length, 2);
  assert.equal(msg2.replies.length, 0);

  // Kanal nicht erreichbar → Rückfall auf den Kanal des Befehls
  g.channels.cache.delete(mm.id);
  const msg3 = message({ guild: g, member: m, content: '!duel' });
  await ctx.handleMessage(msg3);
  assert.equal(posted.length, 2);
  assert.ok(msg3.replies.at(-1).embeds, 'Herausforderung im Befehlskanal');
});

test('Neue Karten: gepostet; ohne Kanal oder bei Sendefehler NICHT als bekannt vermerkt und später nachgeholt; !announce stellt Karten von Hand ein', async () => {
  const renderer = require('../lib/card-renderer');
  config.repoRoot = path.resolve(__dirname, '..', '..');      // der Patchnotes-Test oben hat repoRoot auf ein Temp-Repo gestellt
  const { ctx, client, db } = await setup();
  const boss = member({ id: '500000000000000002', roles: [creator] });
  const g = guild({ roles: [creator], members: [boss] });
  client.guilds.cache.set('G1', g);
  config.channels.newCards = 'NC';
  await ctx.cardsReload();
  const alle = renderer.allCards().filter(c => renderer.canRender(c.name)).map(c => c.name);
  const NEU = ['Mind Control', 'Kidnapping'];
  assert.ok(NEU.every(n => alle.includes(n)), 'Testkarten haben Kunst');
  await db.kvSet('reset_welle_2026_10_24b', 'schon erledigt');   // das einmalige Zurücksetzen hat hier nichts zu suchen (eigener Test unten)
  await db.kvSet('known_cards', alle.filter(n => !NEU.includes(n)));
  const bekannt = async () => new Set(await db.kvGet('known_cards'));

  // 1) Kanal nicht erreichbar → nichts gepostet, nichts als bekannt vermerkt
  await ctx._feeds.pollCards();
  assert.ok(!(await bekannt()).has('Mind Control'), 'ohne Kanal bleibt die Karte offen (früher: stillschweigend verloren)');

  // 2) Kanal da, Senden scheitert (fehlende Rechte) → weiter offen
  g.channels.cache.set('NC', { isTextBased: () => true, send: async () => { throw new Error('Missing Access'); } });
  await ctx._feeds.pollCards();
  assert.ok(!(await bekannt()).has('Mind Control'), 'Sendefehler: Karte bleibt offen');

  // 3) Kanal in Ordnung → ohne Dateiänderung nachgeholt (je Karte eine Nachricht mit Bild)
  const sent = [];
  g.channels.cache.set('NC', { isTextBased: () => true, send: async p => { sent.push(p); } });
  await ctx._feeds.pollCards();
  assert.equal(sent.length, 2);
  assert.ok(sent.every(p => p.content === '**New card beep-boop:**' && p.files.length === 1));
  const k = await bekannt();
  assert.ok(NEU.every(n => k.has(n)), 'jetzt bekannt');
  await ctx._feeds.pollCards();
  assert.equal(sent.length, 2, 'nichts doppelt');

  // 4) Forum-Kanal: je Karte ein Beitrag
  const beitraege = [];
  g.channels.cache.set('NC', { isTextBased: () => false, isThreadOnly: () => true, threads: { create: async o => { beitraege.push(o); } } });
  await db.kvSet('known_cards', alle.filter(n => n !== 'Mind Control'));
  await ctx._feeds.pollCards(true);
  assert.equal(beitraege.length, 1);
  assert.equal(beitraege[0].name, 'Mind Control');
  assert.equal(beitraege[0].message.files.length, 1);

  // 5) !announce (nur Staff): Karten von Hand einstellen; Namen mit „;“ getrennt
  g.channels.cache.set('NC', { isTextBased: () => true, send: async p => { sent.push(p); } });
  const vorher = sent.length;
  const normal = member({ id: '500000000000000003' });
  g.members.cache.set(normal.id, normal);
  let msg = message({ guild: g, member: normal, content: '!announce Kidnapping' });
  await ctx.handleMessage(msg);
  assert.equal(sent.length, vorher, 'ohne Staff-Recht nichts');
  // Eine echte Karte OHNE Kunst (die erste, die der Renderer nicht zeichnen kann) — fest benannte Karten bekommen irgendwann Kunst und kippen den Test
  // (zuletzt „Atta, Speaker of Desires"). Gibt es gar keine mehr, bleibt „zzzzzz" als Nichtkarte.
  const OHNE_KUNST = renderer.allCards().map(c => c.name).find(n => !renderer.canRender(n) && !n.includes(';')) || 'zzzzzz';
  const OHNE_RE = OHNE_KUNST.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  msg = message({ guild: g, member: boss, content: `!announce ${OHNE_KUNST}; See through the Ruse; zzzzzz` });
  await ctx.handleMessage(msg);
  assert.equal(sent.length, vorher + 1, 'Ruse gepostet');
  assert.match(msg.replies[0].content, /Posted 1 card/);
  assert.match(msg.replies[0].content, new RegExp(`Not found.*${OHNE_RE}|Not found.*zzzzzz`));
});

test('Neue Karten: einmaliges Zurücksetzen der Wellenkarten — erscheinen beim nächsten Lauf genau einmal', async () => {
  const renderer = require('../lib/card-renderer');
  config.repoRoot = path.resolve(__dirname, '..', '..');
  const { ctx, client, db } = await setup();
  const g = guild(); const sent = [];
  g.channels.cache.set('NC', { isTextBased: () => true, send: async p => { sent.push(p); } });
  client.guilds.cache.set('G1', g);
  config.channels.newCards = 'NC';
  await ctx.cardsReload();
  const alle = renderer.allCards().filter(c => renderer.canRender(c.name)).map(c => c.name);
  await db.kvSet('known_cards', alle);                       // alles schon gezeigt
  await ctx._feeds.pollCards(true);
  assert.equal(sent.length, 5, 'die fünf Karten der Welle werden einmal gezeigt');
  assert.ok(sent.every(p => p.content === '**New card beep-boop:**' && p.files.length === 1));
  await ctx._feeds.pollCards(true);
  assert.equal(sent.length, 5, 'danach nichts mehr');
  await db.kvSet('known_cards', alle);                       // Schlüssel steht schon → kein zweites Zurücksetzen
  await ctx._feeds.pollCards(true);
  assert.equal(sent.length, 5);
});

test('Neue Karten gehen nicht verloren, wenn die anderen Feeds gleichzeitig neu laden (Start nach einem Deploy)', async () => {
  const renderer = require('../lib/card-renderer');
  config.repoRoot = path.resolve(__dirname, '..', '..');
  const { ctx, client, db } = await setup();
  const g = guild(); const sent = [];
  const kanal = { isTextBased: () => true, send: async p => { sent.push(p); } };
  g.channels.cache.set('NC', kanal); g.channels.cache.set('BF', kanal);
  client.guilds.cache.set('G1', g);
  config.channels.newCards = 'NC'; config.channels.bugfixes = 'BF'; config.channels.patchnotes = '';
  await ctx.cardsReload();
  const alle = renderer.allCards().filter(c => renderer.canRender(c.name)).map(c => c.name);
  await db.kvSet('reset_welle_2026_10_24b', 'schon erledigt');

  // Während eines Neuladens bleibt der alte Stand vollständig lesbar
  const laedt = renderer.reload();
  await new Promise(r => setImmediate(r));
  assert.equal(renderer.allCards().filter(c => renderer.canRender(c.name)).length, alle.length, 'nie eine leere oder halbe Liste');
  await laedt;

  // Jeder neue Code-Stand lässt den Bugfix-Feed neu laden — alle drei gleichzeitig UND wie im Betrieb nacheinander
  const neue = () => sent.filter(p => p.content === '**New card beep-boop:**').length;
  for (const lauf of [() => Promise.all([ctx._feeds.pollCards(true), ctx._feeds.pollPatchnotes(), ctx._feeds.pollBugfixes()]), () => ctx._feeds.pollAlle()]) {
    await db.kvSet('known_cards', alle.filter(n => n !== 'Mind Control' && n !== 'Kidnapping'));
    await db.kvSet('bugfix_last', '0000000000000000000000000000000000000000');
    sent.length = 0;
    await lauf();
    await ctx._feeds.pollCards(true);
    assert.equal(neue(), 2);
  }
});

test('Neue Karten: Platzhalterkarten werden erst mit echtem Bild gemeldet', async () => {
  const renderer = require('../lib/card-renderer');
  config.repoRoot = path.resolve(__dirname, '..', '..');
  const index = require('../../data/card-art/index.json');
  const karte = Object.keys(index).find(n => index[n].platzhalter);
  if (!karte) return;   // zurzeit gibt es keine Platzhalter
  const { ctx, db } = await setup();
  const g = guild(); const sent = [];
  g.channels.cache.set('NC', { isTextBased: () => true, send: async p => { sent.push(p); } });
  config.channels.newCards = 'NC';
  await ctx.cardsReload();
  assert.ok(renderer.canRender(karte), 'der Platzhalter wird gezeichnet');
  await db.kvSet('reset_welle_2026_10_24b', 'schon erledigt');
  await db.kvSet('known_cards', renderer.allCards().filter(c => renderer.canRender(c.name) && c.name !== karte).map(c => c.name));
  await ctx._feeds.pollCards(true);
  assert.equal(sent.length, 0, 'kein Post für die Platzhalterkarte');
  assert.ok(!(await db.kvGet('known_cards')).includes(karte), 'und nicht als gezeigt vermerkt — mit echtem Bild erscheint sie');
});
