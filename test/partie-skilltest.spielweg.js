'use strict';
// Gerüst für Skill-Test-Partien (kein eigener Test): echte Handler, echter Rundentreiber, N „Menschen" mit falschen Sockets, ohne Socketserver. `st(sitze)` → g mit g.play/g.pass/g.creature …; offene Fragen
// beantwortet `regel(f, g)` (f = { art, pi, ep|pt }), sonst `g.antwort`/`g.zielwahl`.
process.env.PP_ST_SIM = '1'; process.env.NODE_ENV = 'production';
const R = require('path').join(__dirname, '..') + '/'; const { Server } = require(R + 'node_modules/socket.io');
const sinks = new Map(); Server.prototype.to = function (id) { const o = { emit(ev, d) { const f = sinks.get(id); if (f) f(ev, d); return true; }, to() { return o; }, except() { return o; } }; return o; }; Server.prototype.emit = function () { return true; };
const out = console.log.bind(console), errs = []; if (!process.env.V) { console.log = () => {}; console.warn = () => {}; }
console.error = (...a) => { const s = a.map(x => x && x.stack || String(x)).join(' '); errs.push(s); if (process.env.V) out('ERR', s); };
process.on('unhandledRejection', e => errs.push('UNHANDLED ' + (e && e.stack)));
const RT = global.setTimeout; const sleep = ms => new Promise(r => RT(r, ms)); global.setTimeout = (f, ms, ...a) => RT(f, ms > 4500 ? ms : 0, ...a);
const H = require(R + 'server.js').skillTestHandlers; const { GameEngine } = require(R + 'cards/effects/_engine.js');
const DB = Object.fromEntries(require(R + 'data/cards.json').map(c => [c.name, c])); const x3 = s => [s, s, s];
const Rules = require(R + 'public/skilltest-rules.js'); const { CardPool } = require(R + 'skilltest/pool.js'); const battle = require(R + 'skilltest/battle.js'), rounds = require(R + 'skilltest/rounds.js'); const { getCardDB } = require(R + 'cards/effects/_card-db');
const HD = [['Gon, the Frostbringer', 'Zamorin, the Spice Rajah', 'Lord Mithuru, the Rotten Mastermind']];
const io = { to: Server.prototype.to, emit() {}, sockets: { sockets: new Map() } }; let nr = 0; const tick = () => new Promise(r => setImmediate(r));
async function st(seats, o = {}) {
  const id = 'stsim-' + (++nr), n = seats.length; const S = seats.map((_, i) => id + '-s' + i);
  const room = { id, host: 'S0', hostId: 'x', type: 'unranked', spectators: [], status: 'playing', chatHistory: [], privateChatHistory: {}, gameState: null, maxPlayers: 8, players: seats.map((_, i) => ({ username: 'S' + i, userId: `cpu-train-${i}-${id}`, socketId: S[i], deckId: null, isBot: false })), skillTest: { phase: 'prep', prepTimerDisabled: true, turnTimerDisabled: true, turnTimerSec: 0 } };
  const host = { io, rooms: new Map([[id, room]]), activeGames: new Map(), GameEngine, db: { run: async () => {}, get: async () => null }, sanitizeRoom: () => ({}), getRoomList: () => [], destroyRoom() {}, scheduleBotTurn() {}, sendGameState: H.sendGameState, sendSpectatorGameState() {}, setupGameState: H.setupGameState }; for (const k of Object.keys(H)) if (!(k in host)) host[k] = H[k];
  const pool = new CardPool(getCardDB());
  const prep = { pool, done: true, autoTimers: {}, players: seats.map((s, i) => { const p = Rules.emptyPlayer(); [0, 1, 2].forEach(k => { const q = (s.heroes || [])[k]; if (q === null) return; const X = typeof q === 'string' ? { name: q } : (q || {}); p.heroes[k] = X.name || HD[0][k]; p.supportZones[k] = [0, 1, 2].map(z => X.sup && X.sup[z] ? [].concat(X.sup[z]) : []); if (X.sur) p.surpriseZones[k] = X.sur; }); p.hand = [...(s.hand || [])]; p.areaZone = s.area ? [s.area] : []; p.recycled = i === (o.starter ?? 0) ? 5 : 0; p.recycledCards = s.discard || []; return p; }) };
  room.skillTest.prep = prep; const ab = Rules.abilityStacks; Rules.abilityStacks = ps => { const i = prep.players.indexOf(ps); return [0, 1, 2].map(k => { const a = seats[i].heroes?.[k]?.abil; return [0, 1, 2].map(z => a && a[z] ? [].concat(a[z]) : []); }); };
  const g = { room, id, events: S.map(() => []), state: [] }; S.forEach((s, i) => sinks.set(s, (ev, d) => { if (ev === 'game_state') g.state[i] = d; else g.events[i].push([ev, d]); }));
  const p = battle.start(room, host, prep).catch(e => errs.push('START ' + e.stack)); await tick(); await tick();
  await (async () => { for (let k = 0; k < 400 && !room.engine; k++) await tick(); })();
  Object.assign(g, { gs: room.gameState, e: room.engine, ps: room.gameState.players, stt: room.gameState.skillTest }); const gs = g.gs; g.e._delay = tick;
  g.offen = () => gs.effectPrompt && g.e._pendingGenericPrompt ? { art: gs.effectPrompt.type, pi: gs.effectPrompt.ownerIdx, id: gs.effectPrompt.promptId, ep: gs.effectPrompt } : gs.potionTargeting ? { art: 'ziel', pi: gs.potionTargeting.ownerIdx, pt: gs.potionTargeting } : null;
  g.antwort = (ep, ja = true) => { const c0 = (ep.cards || []).find(c => c.selectable !== false && !c.disabled); const hd = gs.players[ep.ownerIdx].hand;
    switch (ep.type) { case 'confirm': return ja ? { confirmed: true } : { cancelled: true }; case 'optionPicker': { const q = (ep.options || []).find(q => !q.disabled); return q ? { optionId: q.id } : { cancelled: true }; }
      case 'cardGallery': return c0 ? { cardName: c0.name, source: c0.source } : { cancelled: true }; case 'cardGalleryMulti': return { selectedCards: (ep.cards || []).slice(0, ep.selectCount || ep.minSelect || 1).map(c => c.name) };
      case 'zonePick': { const z = (ep.zones || [])[0]; return z ? { heroIdx: z.heroIdx, slotIdx: z.slotIdx, owner: z.owner } : { cancelled: true }; }
      case 'forceDiscard': case 'forceDiscardCancellable': case 'pickHandCard': { let k = (ep.eligibleIndices || [])[0]; if (k == null) k = hd.findIndex((_, i) => !(ep.excludeIndices || []).includes(i)); return k < 0 ? { cancelled: true } : { handIndex: k, cardName: hd[k] }; }
      case 'handPick': return { selectedCards: (ep.eligibleIndices || []).slice(0, Math.max(ep.minSelect || 0, 1)).map(i => ({ handIndex: i, cardName: hd[i] })) };
      case 'blindHandPick': return { selectedIndices: Array.from({ length: ep.selectCount || ep.maxSelect || 1 }, (_, i) => i) }; case 'cardNamePicker': return { cardName: 'Quick Attack' };
      case 'statusSelect': return { selectedStatuses: (ep.statuses || []).slice(0, 1).map(s => s.key || s) }; case 'playerPicker': { const al = ep.allowedPlayers || gs.players.map((_, i) => i).filter(i => i !== ep.ownerIdx); return { playerIdx: g.wen != null && al.includes(g.wen) ? g.wen : al[al.length - 1] }; }
      case 'heroAction': case 'chainTargetPick': return { cancelled: true }; case 'deckSearchReveal': return { confirmed: true }; default: return ep.cancellable !== false ? { cancelled: true } : { confirmed: true }; } };
  g.zielwahl = (pt, wen) => { const ok = pt.validTargets.filter(t => !t.ineligible); const min = Math.max(1, pt.config?.minRequired || 0); const w = wen ?? g.wen; const opp = ok.filter(t => t.owner === w); const o2 = ok.filter(t => t.owner !== pt.ownerIdx); return (opp.length >= min ? opp : o2.length >= min ? o2 : ok).slice(0, min).map(t => t.id); };
  /** Aktion + alle Fragen; regel(f,g) → Antwort | undefined */
  g.run = async (p, regel, ms = 6000) => { const spur = []; let fin = false, val; const t0 = Date.now(); Promise.resolve(p).then(v => { val = v; fin = true; }, e => { errs.push('WARF ' + e.stack); fin = true; }); let ruhe = 0, bg = 0;
    while (true) { for (let k = 0; k < 4; k++) await tick(); const f = g.offen();
      if (f) { ruhe = 0; let x = regel && regel(f, g); spur.push([f.art, f.pi, f.ep?.title || f.pt?.config?.title || f.pt?.config?.description?.slice(0, 50) || f.pt?.potionName]);
        if (f.art === 'ziel') { if (x === null) { gs.potionTargeting = null; g.e.resolveEffectPrompt(null, { cancelled: true }); } else { let fertig = false, v; bg++; H.doConfirmPotion(room, f.pi, { selectedIds: x || g.zielwahl(f.pt) }).then(r => { v = r; fertig = true; bg--; }, e => { errs.push('BESTÄTIGEN WARF ' + e.stack); fertig = true; bg--; }); for (let k = 0; k < 8 && !fertig; k++) await tick(); if (fertig && v === false) { spur.push(['ABGEWIESEN']); if (gs.potionTargeting === f.pt) { gs.potionTargeting = null; g.e.resolveEffectPrompt(null, { cancelled: true }); } } } }
        else { let a = x || g.antwort(f.ep); if (a.cancelled && g.e._abbruchGesperrt?.(f.pi)) a = g.antwort(f.ep); g.e.resolveGenericPrompt(a, f.id); } continue; }
      if (fin && !bg && !gs.skillTest.busy) { if (++ruhe > 5) return { val, spur }; } else await sleep(0);
      if (Date.now() - t0 > ms) return { val, spur, haengt: true, warum: { fin, bg, busy: gs.skillTest.busy, offen: g.offen()?.art } }; } };
  g.startfragen = (await g.run(p, o.startregel && (f => o.startregel(f, g)))).spur;
  seats.forEach((s, i) => { gs.players[i].gold = s.gold ?? 40; [0, 1, 2].forEach(k => { const X = s.heroes?.[k]; if (X && X.hp) { const q = gs.players[i].heroes[k]; q.maxHp += X.hp - q.hp; q.hp = X.hp; } }); }); g.e.cardInstances.forEach(c => { c.turnPlayed = 0; });
  const akt = (pi, kind, a, fn, regel) => { const m = kind; rounds.setPhaseFor(room, pi, m, a); return g.run(rounds.act(room, pi, m, a, fn, host).then(async r => { await g.e._runPostChainActions?.(); return r; }), regel); };
  g.play = (pi, name, x = {}, regel) => { const cd = DB[name]; const a = { cardName: name, handIndex: gs.players[pi].hand.indexOf(name), heroIdx: 0, ...x }; const ty = cd.cardType; if (a.handIndex < 0) throw new Error(name + ' nicht auf Hand');
    if (cd.subtype === 'Surprise' && x.set) return akt(pi, 'play_surprise', a, () => H.doPlaySurprise(room, pi, a), regel); if (ty === 'Creature') { a.zoneSlot = x.zoneSlot ?? 2; return akt(pi, 'play_creature', a, () => H.doPlayCreature(room, pi, a), regel); } if (/Spell|Attack/.test(ty)) return akt(pi, 'play_spell', a, () => H.doPlaySpell(room, pi, a), regel);
    if (ty === 'Ability') return akt(pi, 'play_ability', a, () => H.doPlayAbility(room, pi, a), regel); if (ty === 'Potion') return akt(pi, 'use_potion', a, () => H.doUsePotion(room, pi, a), regel); if (/Equipment|Creature/.test(cd.subtype)) { a.zoneSlot = x.zoneSlot ?? 2; return akt(pi, 'play_artifact', a, () => H.doPlayArtifact(room, pi, a), regel); } return akt(pi, 'use_artifact_effect', a, () => H.doUseArtifactEffect(room, pi, a), regel); };
  g.creature = (pi, heroIdx, zoneSlot, x = {}, regel) => { const a = { heroIdx, zoneSlot, ...x }; return akt(pi, 'activate_creature_effect', a, () => H.doActivateCreatureEffect(room, pi, a), regel); };
  g.heroFx = (pi, heroIdx, x = {}, regel) => { const a = { heroIdx, ...x }; return akt(pi, 'activate_hero_effect', a, () => H.doActivateHeroEffect(room, pi, a), regel); };
  g.ability = (pi, heroIdx, zoneIdx, x = {}, regel) => { const a = { heroIdx, zoneIdx, ...x }; return akt(pi, 'activate_ability', a, () => H.doActivateAbility(room, pi, a), regel); };
  g.freeAbility = (pi, heroIdx, zoneIdx, x = {}, regel) => { const a = { heroIdx, zoneIdx, ...x }; return akt(pi, 'activate_free_ability', a, () => H.doActivateFreeAbility(room, pi, a), regel); };
  g.attack = (pi, heroIdx, regel) => g.run(rounds.playBaseAttack(room, pi, heroIdx, host), regel);
  g.pass = (pi = gs.activePlayer, regel) => g.run(rounds.passRound(room, pi, host), regel);
  g.runde = async (k = 1, regel) => { const z = g.stt.round + k; let r = {}; for (let q = 0; q < 40 && !gs.result && g.stt.round < z; q++) { r = await g.pass(gs.activePlayer, regel); if (r.haengt) break; } return r; };
  g.aufgeben = pi => g.run(battle.surrender(room, pi, host)); g.zu = () => { S.forEach(s => sinks.delete(s)); if (g.stt._watch) clearInterval(g.stt._watch); };
  g.inst = (pi, hi, si) => g.e.cardInstances.find(c => c.zone === 'support' && g.e.physicalSide(c) === pi && c.heroIdx === hi && c.zoneSlot === si); g.host = host; g.H = H;
  return g;
}
module.exports = { st, DB, x3, out, errs, sleep, R, FERTIG: () => process.exit(0) };
