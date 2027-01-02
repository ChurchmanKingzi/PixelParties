'use strict';
// Preload für den echten Spielserver (node -r …/server-anhang.js server.js): hängt die Bühne unter /film ein, leitet die Klänge des Clients auf die
// Tonliste des Films um und lässt BEIDE Seiten nach `partie.js` spielen (gestapelte Decks, vorgegebene Antworten). Regeln, Schaden, Animationen
// kommen unverändert aus der Engine. Greift nur in diesem Prozess: die Quelltexte werden im Speicher ergänzt, keine Datei wird geändert.
const fs = require('fs'), path = require('path'), Module = require('module');
const O = require('./ort'); const PARTIE = require(path.join(O.PARTIE_DIR, 'partie.js'));
const KEIN_SPEICHER = { 'Cache-Control': 'no-store' };
function buehne(app, express) {
  const J = f => JSON.parse(fs.readFileSync(path.join(O.WURZEL, f), 'utf-8'));
  app.get('/dist/app-shared.js', (req, res, next) => { try {
    const s = fs.readFileSync(path.join(O.WURZEL, 'public/dist/app-shared.js'), 'utf-8'), q = s.replace(/(var|const) intrinsic = SFX_VOLUME_OVERRIDES\[name\][^;]*;/, m => m + ' if (window.__sfxLog) { window.__sfxLog(name, opts, intrinsic); return; }');
    if (q === s) throw new Error('Klang-Anker in app-shared.js fehlt'); res.set(KEIN_SPEICHER).type('js').send(q); } catch (e) { console.error('[film]', e.message); next(); } });
  // `feld: '<id>'` in partie.js: festes Kampffeld (public/bf); liegt neben partie.js ein Ordner `feld/`, ersetzen seine Bilder die des Spiels (z. B. verschneit)
  if (PARTIE.feld && fs.existsSync(path.join(O.PARTIE_DIR, 'feld'))) app.use('/bf/' + PARTIE.feld, express.static(path.join(O.PARTIE_DIR, 'feld'), { setHeaders: r => r.set(KEIN_SPEICHER) }));
  app.get('/film/partie.json', (req, res) => { const db = J('data/cards.json'), liste = Array.isArray(db) ? db : Object.values(db), kunst = J('data/card-art/index.json'), karten = {}, heroes = {};
    for (const n of PARTIE.karten) { const c = liste.find(x => x.name === n), k = kunst[n]; if (!c || !k) { console.error('[film] Karte ohne Eintrag/Kunst:', n); continue; } const nativ = `data/card-art/native/${k.id}.png`;
      karten[n] = { typ: c.cardType, karte: c, bild: fs.existsSync(path.join(O.WURZEL, nativ)) ? '/film/quelle/card-art/native/' + k.id + '.png' : '/cardgen/art/' + k.id + '.webp' }; }
    for (const id of PARTIE.figuren) { const ordner = ['hero-animations', 'creature-animations'].find(d => fs.existsSync(path.join(O.WURZEL, 'data', d, id + '.json'))); heroes[id] = { ...J(`data/${ordner}/${id}.json`), ordner }; }
    res.set(KEIN_SPEICHER).json({ name: O.PARTIE, blick: PARTIE.blick || 0, offen: !!PARTIE.offen, ohneSkins: !!PARTIE.ohneSkins, palette: J('data/palette.json').farben.map(f => f.hex), karten, figuren: heroes }); });
  app.get('/film/ereignisse.json', (req, res) => res.set(KEIN_SPEICHER).sendFile(path.join(O.ARBEIT, 'ereignisse.json')));
  for (const d of ['card-art', 'hero-animations', 'creature-animations']) app.use('/film/quelle/' + d, express.static(path.join(O.WURZEL, 'data', d)));
  app.get('/film/quelle/logo.png', (req, res) => res.sendFile(path.join(O.WURZEL, 'data/logo.png')));
  app.get('/film/serie-oder-leer.js', (req, res) => { res.set(KEIN_SPEICHER).type('js'); res.send([...(PARTIE.serie ? ['serie.js', ...(PARTIE.serie > 1 ? ['serie-duell.js'] : []), ...(PARTIE.serie > 2 ? ['serie-turnier.js'] : []), ...(PARTIE.serie > 3 ? ['serie-brett.js'] : [])] : []), ...(PARTIE.bausteine || []).map(b => `baustein-${b}.js`)].map(f => fs.readFileSync(path.join(O.BUEHNE, f), 'utf-8')).join('\n')); });   // gemeinsame Bausteine der Serie „Pixel Academy“, dazu einzelne Themen (`bausteine: ['tiefsee', 'affen']`); `serie: 2` lädt auch serie-duell.js (ab Folge 4), `serie: 3` dazu serie-turnier.js (ab Folge 6), `serie: 4` dazu serie-brett.js (Brettregeln, ab Folge 8)
  app.use('/film/partie', express.static(O.PARTIE_DIR, { setHeaders: r => r.set(KEIN_SPEICHER) })); app.use('/film', express.static(O.BUEHNE, { setHeaders: r => r.set(KEIN_SPEICHER) }));
}
const orig = Module._extensions['.js'];
Module._extensions['.js'] = function (m, f) {
  if (f === path.join(O.WURZEL, 'server.js')) {
    let src = fs.readFileSync(f, 'utf-8');
    const rep = (a, b) => { if (!src.includes(a)) throw new Error('Film: Anker im Server fehlt: ' + a); src = src.replace(a, () => b); };
    rep('const app = express();', 'const app = express(); global.__film.buehne(app, express);');
    rep('academyFirstPlayer(campaign) : (Math.random() < 0.5 ? 0 : 1);', `academyFirstPlayer(campaign) : ${PARTIE.beginnt};`);
    rep('return shouldMulliganStartingHand(room.engine, 1);', 'return false;');
    rep("if (!unlocked.has(cpuDeckId)) { socket.emit('cpu_battle_error', 'Opponent not unlocked yet'); return; }", '');
    if (/^campaign-/.test(PARTIE.gegnerDeck)) rep('cpuDeck = await fetchDeck(cpuDeckId, {', "cpuDeck = /^campaign-/.test(cpuDeckId) ? loadCampaignDeck(cpuDeckId.slice(9)) : await fetchDeck(cpuDeckId, {");   // Gegner mit einem Kampagnendeck: `campaign-academy_dom`
    rep('room.engine._cpuDriver = makeCpuDriver(room);', 'global.__film.attach(room);');
    rep('await startGameEngine(room, roomId, firstPlayer, (engine) => {\n      engine.onGameOver = (r, winnerIdx, reason) => (campaign', 'global.__film.setup(room); await startGameEngine(room, roomId, firstPlayer, (engine) => {\n      engine.onGameOver = (r, winnerIdx, reason) => (campaign');
    // `puzzle: 'easy/Name'` in partie.js: statt einer Partie läuft ein Puzzle der Bibliothek. Die Gegenseite spielt wie im Spiel von selbst alles, was sie kann (`isPuzzle` in der Engine)
    if (PARTIE.puzzle) rep('room.engine.isPuzzle = true;\n    room.engine._cpuPlayerIdx = 1;', 'room.engine.isPuzzle = true;\n    room.engine._cpuPlayerIdx = 1; global.__film.attach(room);');
    if (PARTIE.blick || PARTIE.offen) rep('const DEBUG_REVEAL_NPC_HAND = false;', 'const DEBUG_REVEAL_NPC_HAND = true;');   // Film von der anderen Seite: beide Hände werden gebraucht
    src += '\n;global.__filmFns = { io, doPlayAbility, doPlayArtifact, doPlaySpell, doActivateCreatureEffect, doActivateFreeAbility, doPlayCreature, doActivateAbility, doActivateHeroEffect, doActivateEquipEffect, doActivateAreaEffect, doConfirmPotion, doUsePotion, doUseArtifactEffect, doPlaySurprise, sendGameState };\n';
    return m._compile(src, f);
  }
  return orig(m, f);
};
const wait = ms => new Promise(r => setTimeout(r, ms));
const zieht = PARTIE.zieht, used = [0, 1].map(() => ({ main: 0, pot: 0 }));
function stapeln(deck, want, wer) { const rest = deck.slice(), top = []; for (const n of want) { const i = rest.indexOf(n); if (i >= 0) top.push(rest.splice(i, 1)[0]); else console.log('[film] NICHT IM DECK', wer, n); } deck.splice(0, deck.length, ...top, ...rest); }
const restack = gs => gs.players.forEach((ps, i) => { stapeln(ps.mainDeck, zieht[i].main.slice(used[i].main), i); stapeln(ps.potionDeck, zieht[i].pot.slice(used[i].pot), i); });
const LOG = [];
global.__film = {
  buehne,
  setup(room) { const gs = room.gameState; (PARTIE.tausch || []).forEach(([pi, weg, neu]) => { const i = gs.players[pi].mainDeck.indexOf(weg); if (i < 0) throw new Error('Tausch: ' + weg); gs.players[pi].mainDeck[i] = neu; }); restack(gs); },
  attach(room) {
    const engine = room.engine, gs = engine.gs, F = global.__filmFns; let antworten = [];
    const send = (ev, d) => F.io.to('room:' + room.id).emit(ev, d);
    used[0].main = used[1].main = 5;
    const oShuffle = engine.shuffleDeck.bind(engine); engine.shuffleDeck = (...a) => { const r = oShuffle(...a); restack(gs); return r; };
    const oLog = engine.log.bind(engine);
    engine.log = (type, data) => { if (!engine._inMctsSim) { const p = data && gs.players.findIndex(x => x.username === data.player);
      if (type === 'draw' && p >= 0) used[p].main++; if (type === 'infiltration_take' && data.level === 1 && p >= 0) used[1 - p].main++; /* oberste Karte des Gegners */ if (type === 'enigma_take' && p >= 0) used[1 - p].main++; /* aus den obersten fünf gewählt: stehen in `zieht` vorn */ if (type === 'coolness_stack_push' && data.from === 'deck' && p >= 0) used[p].main++; /* oberste Karte des Decks auf den Coolness Stack */ if (type === 'guardian_beast_ma_mill' && p >= 0) { used[p].main += data.milledSelf; used[1 - p].main += data.milledOpp; } /* oberste Karten beider Decks in die Ablage */ if (type === 'pillage_activated' && p >= 0) used[1 - p].main += data.count; /* oberste Karten des Gegners in dessen Ablage */ if ((type === 'potion_draw' || (type === 'pile_take' && data.pile === 'potionDeck')) && p >= 0) used[p].pot++;
      LOG.push({ type, turn: gs.turn, data }); send('film_log', { type, turn: gs.turn, data }); } return oLog(type, data); };
    // Jede Nachfrage der Engine nimmt die nächste Antwort des laufenden Schritts; fehlt eine, meldet das Protokoll sie und die Engine bekommt „abgelehnt“
    const antwort = (art, pi, d) => { const titel = d?.title || d?.source || '', f = PARTIE.frage?.(gs, pi, d, art); if (process.env.FILM_FRAGEN) console.log('[film] FRAGE', art, pi, titel, '|', d?.type || '', '|', (d?.message || d?.description || '').slice(0, 90), '|', JSON.stringify(d?.cards?.map?.(c => c.name + '@' + c.source) || d?.zones || d?.eligibleIndices || '').slice(0, 400), f ? 'nebenbei beantwortet' : ''); if (f) { if (f.beat) send('film_beat', { id: f.beat, turn: gs.turn }); send('film_prompt', { pi, title: titel, answer: f.antwort }); return f.antwort; } if (!antworten.length) { console.log('[film] KEINE ANTWORT', art, pi, titel, d?.type || '', JSON.stringify(d?.eligibleIndices || d?.cards?.map?.(c => c.name + '@' + c.source) || '').slice(0, 300)); return null; } let a = antworten.shift(); if (typeof a === 'function') a = a(gs, d); send('film_prompt', { pi, title: titel, answer: a }); return a; };
    const oFrage = engine.promptGeneric.bind(engine), oZiel = engine.promptEffectTarget.bind(engine), vonSelbst = pi => PARTIE.puzzle && pi === 1;
    engine.promptGeneric = async (pi, d) => { if (vonSelbst(pi)) return oFrage(pi, d); if (d?.type === 'deckSearchReveal') { await wait(120); return true; } const a = d?.type === 'forceDiscard' && d.title === 'Pollution' ? PARTIE.ablegen(gs, pi) : antwort('frage', pi, d); await wait(120); return a; };
    engine.promptEffectTarget = async (pi, z, cfg = {}) => { if (vonSelbst(pi)) return oZiel(pi, z, cfg); if (cfg._waehlbarProbe) { cfg._waehlbarProbe.ids = (z || []).map(t => t.id); /* Trockenlauf: nur die wählbaren Ziele melden */ return []; } const a = antwort('ziel', pi, { ...cfg, eligibleIndices: (z || []).map(t => t.id) }); await wait(120); /* Kosten, die erst mit der bestätigten Zielwahl fällig werden (z. B. Cheeky Monkees 4 Invest Counters), wie in der Engine */ if (typeof cfg.nachZielwahl === 'function' && Array.isArray(a) && a.length && !(await cfg.nachZielwahl(a))) return null; return a; };
    const H = (pi, n) => { const i = gs.players[pi].hand.indexOf(n); if (i < 0) console.log('[film] NICHT IN HAND', n, gs.players[pi].hand); return i; };
    // FILM_STAND=1: ganzer Spielstand nach jedem Schritt (zum Entwerfen einer Partie)
    const stand = () => gs.players.forEach((p, i) => console.log(`[film]    P${i} G${p.gold}`, p.heroes.map((h, hi) => `${h.name.split(',')[0].split(' ').pop()} ${h.hp}${h.deepseaCounters ? ' C' + h.deepseaCounters : ''}${Object.keys(h.statuses || {}).length ? ' ' + JSON.stringify(h.statuses).replace(/"|appliedTurn[^,}]*,?/g, '').slice(0, 90) : ''} [${(p.abilityZones?.[hi] || []).map(z => z.length ? z[0] + z.length : '-').join(',')}] {${(p.supportZones?.[hi] || []).map((z, si) => z.map(n => n + ((c => c ? ':' + (c.counters?.currentHp ?? '?') : '')(engine.cardInstances.find(c => c.zone === 'support' && c.controller === i && c.heroIdx === hi && c.zoneSlot === si)))).join('+') || '-').join(' | ')}}`).join('  ·  '), '\n[film]       Hand', p.hand.join(', '), '| Ablage', p.discardPile.join(', '), p.coolnessStack?.length ? '| Stack ' + p.coolnessStack.length + ': ' + p.coolnessStack.map(c => c.name || c).join(', ') : ''));
    const step = async (id, ant, fn, pause = 700) => { restack(gs); antworten = (ant || []).slice(); send('film_beat', { id, turn: gs.turn }); let r; try { r = await fn(); await engine._runPostChainActions?.(); } catch (e) { console.log('[film] FEHLER', id, e.stack); }
      if (r === false) console.log('[film] ABGELEHNT', id, JSON.stringify(engine._playRefusal || null), 'Phase', gs.currentPhase); if (antworten.length) console.log('[film] ANTWORTEN ÜBRIG', id, antworten.length);
      for (let i = 0; i < 2; i++) F.sendGameState(room, i); send('film_beat_end', { id }); console.log('[film]', id, gs.players.map(p => p.heroes.map(h => h.hp + '/' + h.maxHp).join(' ')).join(' | '), 'G', gs.players.map(p => p.gold).join('/'), 'Hand', gs.players[0].hand.join(', ')); if (process.env.FILM_STAND) stand(); await wait(pause); };
    // Züge für partie.js: A Ability anlegen, E ausrüsten, N Artefakt, H Heldeneffekt, FA freie Ability, AA Ability als Aktion, Q Ausrüstung nutzen, S Kreatur, SP Spell/Attack, CR Kreatureffekt, PO Potion, K Karte in der Hand aktivieren, AR Area-Effekt, U Surprise verdeckt setzen, ST oberste Karte des Coolness Stacks ausspielen, AUF Aufstieg, PH Phase
    const Z = pi => { const t = () => 't' + gs.turn + '.'; return {
      A: (k, hi, z, a) => step(t() + `lege.${k}.${hi}`, a, () => F.doPlayAbility(room, pi, { cardName: k, handIndex: H(pi, k), heroIdx: hi, zoneSlot: z })),
      E: (k, hi, z, a) => step(t() + `ruest.${k}`, a, () => F.doPlayArtifact(room, pi, { cardName: k, handIndex: H(pi, k), heroIdx: hi, zoneSlot: z })),
      N: (k, ids) => step(t() + `artefakt.${k}`, null, async () => { const r = await F.doUseArtifactEffect(room, pi, { cardName: k, handIndex: H(pi, k) }); if (!ids || !gs.potionTargeting) return r; send('film_prompt', { pi, title: k, answer: ids }); await wait(150); return F.doConfirmPotion(room, pi, { selectedIds: ids }); }),
      H: (hi, nm, a) => step(t() + `held.${nm}`, a, () => F.doActivateHeroEffect(room, pi, { heroIdx: hi })),
      FA: (hi, z, nm, a) => step(t() + `ability.${nm}`, a, () => F.doActivateFreeAbility(room, pi, { heroIdx: hi, zoneIdx: z })),
      AA: (hi, z, nm, a) => step(t() + `ability.${nm}`, a, () => F.doActivateAbility(room, pi, { heroIdx: hi, zoneIdx: z })),
      Q: (hi, s, nm, a) => step(t() + `nutze.${nm}`, a, () => F.doActivateEquipEffect(room, pi, { heroIdx: hi, zoneSlot: s })),
      S: (k, hi, s, a) => step(t() + `kreatur.${k}`, a, () => F.doPlayCreature(room, pi, { cardName: k, handIndex: H(pi, k), heroIdx: hi, zoneSlot: s })),
      SP: (k, hi, a) => step(t() + `spell.${k}`, a, () => F.doPlaySpell(room, pi, { cardName: k, handIndex: H(pi, k), heroIdx: hi })),
      CR: (hi, s, nm, a, seite) => step(t() + `effekt.${nm}`, a, () => F.doActivateCreatureEffect(room, pi, { heroIdx: hi, zoneSlot: s, ...(seite == null ? {} : { charmedOwner: seite }) })),   // seite: Feld des Gegners (für die Runde übernommene Kreatur)
      PO: (k, ids, a) => step(t() + `trank.${k}`, a, async () => { const r = await F.doUsePotion(room, pi, { cardName: k, handIndex: H(pi, k) }); if (!ids || !gs.potionTargeting) return r; send('film_prompt', { pi, title: k, answer: ids }); await wait(150); return F.doConfirmPotion(room, pi, { selectedIds: ids }); }),
      K: (k, a) => step(t() + `zeigt.${k}`, a, () => engine.doHandActivate(pi, k, H(pi, k))),
      AR: (k, a) => step(t() + `area.${k}`, a, () => F.doActivateAreaEffect(room, pi, { areaOwner: gs.players.findIndex((p, i) => (gs.areaZones?.[i] || []).includes(k)), areaName: k })),
      U: (k, hi) => step(t() + `setzt.${k}`, null, () => F.doPlaySurprise(room, pi, { cardName: k, handIndex: H(pi, k), heroIdx: hi })),
      ST: (k, a) => step(t() + `stack.${k}`, a, () => engine.actionPlayTopOfCoolnessStack(pi)),
      AUF: (hi, k, a) => step(t() + 'aufstieg', a, async () => { const r = await engine.performAscension(pi, hi, k, H(pi, k), { heroOwner: pi }); if (r?.success) engine._trackTerrorResolvedEffect(pi, k); return !!r?.success; }),
      PH: ph => step(t() + `phase.${ph}`, null, () => gs.currentPhase < ph ? engine.advanceToPhase(pi, ph, { manual: true }) : null, 300),
      ENDE: (n = gs.turn) => { /* hat ein Effekt den Zug schon beendet (Cooldin), bleibt der Schritt leer, heißt aber nach dem Zug, zu dem er gehört */ return step(`t${n}.ende`, null, async () => { for (let k = 0; k < 8 && gs.turn === n && !gs.result; k++) { engine.advancePhase(pi).catch(e => console.log(e)); await wait(600); } }, 200); },
      // „zufälliger“ Abwurf (Tryse): der Zufall trifft innerhalb von fn immer die letzte Handkarte
      async letzteKarte(fn) { const r = Math.random; Math.random = () => .999; try { await fn(); } finally { Math.random = r; } } }; };
    engine._cpuDriver = async () => {};   // die eingebaute CPU ruht
    if (process.env.FILM_HAST) engine._delay = () => wait(2);   // zum Entwerfen: ohne die Wartezeiten der Animationen
    (async () => {
      for (let t = 1; PARTIE.zuege[t] && !gs.result && t <= +(process.env.FILM_BIS || 99) /* zum Entwerfen: nur die ersten Züge */; t++) { while (!(gs.turn === t && gs.currentPhase === 2)) await wait(60); await wait(700); const pi = t % 2 ? PARTIE.beginnt : 1 - PARTIE.beginnt, z = Z(pi); await PARTIE.zuege[t](z, gs); if (!gs.result) await z.ENDE(t); }
      await wait(process.env.FILM_BIS ? 300 : 9000); send('film_beat', { id: 'fin' }); fs.writeFileSync(path.join(O.ARBEIT, 'protokoll.json'), JSON.stringify(LOG), { encoding: 'utf-8' }); console.log('[film] FERTIG Ergebnis', JSON.stringify(gs.result && { sieger: gs.result.winnerName, grund: gs.result.reason }));
    })().catch(e => console.log('[film] ABBRUCH', e.stack));
  },
};
