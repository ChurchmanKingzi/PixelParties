'use strict';
// Hilfsmodul für `*.test.js`-Hilfsprozesse (kein eigener Test): eine echte PARTIE im Kleinen — echte Handler aus server.js, echte Phasen, zwei „Menschen" mit falschen Sockets;
// Fragen werden wie vom Client beantwortet (Regeln über `g.on(titel, antwort)`, sonst eine Standardantwort). Animationspausen laufen sofort.
//   const g = await game({ hand, deck, heroes: [{ name, hp, abil: [[…],[…],[…]], sup: [slot0, slot1, slot2], sur }], … }, { … }, { phase: 2|3|4, active: 0|1 });
//   „Welche Support Zone dieses Heroes?" (nur freie Zonen EINES Heroes) beantwortet die Partie still mit der linkesten (`g.zonenfragen`), außer eine Regel nennt `kind: 'zonePick'`.
//   await g.play(0, 'Fireball', { hero: 0 });  g.inst(1, 0, 0);  g.hp(1, 0);  g.prompts;  g.inv (verletzte Invarianten: Zonen ↔ Instanzen, Kartenzahl)
process.env.PP_ST_SIM = '1'; if (!process.env.NODE_ENV) process.env.NODE_ENV = 'production';
const R = require('path').join(__dirname, '..') + '/';
const { Server } = require(R + 'node_modules/socket.io');
const sinks = new Map(); const errs = [];
Server.prototype.to = function (id) { const o = { emit(ev, d) { const f = sinks.get(id); if (f) f(ev, d); return true; }, to() { return o; }, except() { return o; } }; return o; };
Server.prototype.emit = function () { return true; };
const out = console.log.bind(console);
if (!process.env.V) { console.log = () => {}; console.warn = () => {}; }
console.error = (...a) => { const s = a.map(x => x && x.stack || String(x)).join(' '); errs.push(s); if (process.env.V) out('ERR', s); };
process.on('unhandledRejection', e => { errs.push('UNHANDLED ' + (e && e.stack)); });
const H = require(R + 'server.js').skillTestHandlers;
const { GameEngine } = require(R + 'cards/effects/_engine.js');
const DB = Object.fromEntries(require(R + 'data/cards.json').map(c => [c.name, c]));
const RT = global.setTimeout;
// Animationspausen (≤ 4,5 s) laufen sofort; längere Zeiten sind Wächter und bleiben.
global.setTimeout = (f, ms, ...a) => RT(f, ms > 4500 ? ms : 0, ...a);
let n = 0;
const FILL = 'Quick Attack';
const Z3 = (a) => [0, 1, 2].map(i => a && a[i] ? (Array.isArray(a[i]) ? [...a[i]] : [a[i]]) : []);
const need = (c) => { if (c && !DB[c]) throw new Error('UNBEKANNTE KARTE ' + c); return c; };

/** Szene: seats [{heroes:[{name,hp,maxHp,abil:[[],[],[]],sup:[..],sur,st,atk}], hand, deck, discard, deleted, gold, potions, area}] */
async function game(p0 = {}, p1 = {}, o = {}) {
  const id = 'partie-' + (++n), S = [id + '-s0', id + '-s1'], T = [p0, p1];
  const HD = ['Gon, the Frostbringer', 'Zamorin, the Spice Rajah', 'Lord Mithuru, the Rotten Mastermind'];
  const spec = T.map(t => [0, 1, 2].map(i => { const h = (t.heroes || [])[i]; return h === null ? { name: null } : typeof h === 'string' ? { name: h } : (h || {}); }));
  const std = ['Kiyone', 'x'];
  const room = { id, host: 'x', type: 'unranked', format: 1, winsNeeded: 1, setScore: [0, 0], spectators: [], status: 'waiting', chatHistory: [], privateChatHistory: {}, gameState: null, created: Date.now(),
    players: [0, 1].map(i => ({ username: i ? 'B' : 'A', userId: `cpu-train-${i}-${id}`, socketId: S[i], deckId: 'd' + i })),
    _currentDecks: T.map((t, i) => ({ mainDeck: (t.deck || []).map(need), potionDeck: t.potions || [], sideDeck: [], skins: {},
      heroes: spec[i].map((h, k) => ({ hero: h.name === null ? null : need(h.name || (module.exports.FILLH[i][k])), ability1: null, ability2: null })) })), _deckNames: ['a', 'b'] };
  await H.setupGameState(room);
  const gs = room.gameState;
  gs.awaitingFirstChoice = false; gs.turn = o.turn ?? 5; gs.activePlayer = o.active ?? 0;
  [0, 1].forEach(pi => {
    const t = T[pi], ps = gs.players[pi];
    ps.mainDeck = t.rawDeck ? t.rawDeck.map(need) : t.deck ? [...(pi === gs.activePlayer && o.start !== false ? [FILL] : []), ...t.deck.map(need), ...Array(15).fill(FILL)] : Array(20).fill(FILL); ps.hand = (t.hand || []).map(need); ps.discardPile = (t.discard || []).map(need); ps.deletedPile = (t.deleted || []).map(need);
    ps.gold = t.gold ?? 20;
    if (t.area) gs.areaZones[pi] = [t.area];
    spec[pi].forEach((h, k) => {
      const H0 = ps.heroes[k]; if (!H0 || !H0.name) return;
      if (h.maxHp) H0.maxHp = h.maxHp; if (h.hp != null) H0.hp = h.hp; if (h.atk != null) H0.atk = H0.baseAtk = h.atk;
      const st = DB[H0.name];
      ps.abilityZones[k] = h.abil ? Z3(h.abil) : [[], [], []];
      ps.abilityZones[k].flat().map(need);
      ps.supportZones[k] = Z3(h.sup); while ((h.sup || []).length > ps.supportZones[k].length) { const e = h.sup[ps.supportZones[k].length]; ps.supportZones[k].push(e ? (Array.isArray(e) ? e : [e]) : []); }
      ps.supportZones[k].flat().map(need);
      if (h.sur) ps.surpriseZones[k] = [need(h.sur)];
      if (h.st) H0.statuses = JSON.parse(JSON.stringify(h.st));
    });
  });
  const g = { room, gs, ps: gs.players, prompts: [], events: [[], []], state: [null, null], rules: [], unhandled: [], errs, warn: [], def: o.def || 'yes', id };
  S.forEach((s, i) => sinks.set(s, (ev, d) => { if (ev === 'game_state') { g.state[i] = JSON.parse(JSON.stringify(d)); } else g.events[i].push([ev, d]); }));
  const e = new GameEngine(room, { to: Server.prototype.to, emit() {}, sockets: { sockets: new Map() } }, H.sendGameState, (rm, w, r) => { gs.result = gs.result || { winnerIdx: w, reason: r }; g.over = { w, r }; }, () => {});
  room.engine = g.e = e;
  e._delay = () => new Promise(r => setImmediate(r));
  e._tick = 0;
  e._cpuPlayerIdx = -1; e.gs = gs;
  e.init();
  // Support-Instanzen liegen seit einem früheren Zug
  for (const i of e.cardInstances) { i.turnPlayed = 1; if (i.zone === 'surprise') { i.faceDown = true; } }
  if (o.mut) o.mut(g);
  g.live = 0;
  // ── Pumpe ──
  const cfgOf = () => gs.effectPrompt;
  function auto(ep) {   // Standardantwort je Fragentyp
    const yes = g.def === 'yes';
    const c0 = (ep.cards || []).find(c => c.selectable !== false && !c.disabled);
    switch (ep.type) {
      case 'confirm': return yes ? { confirmed: true } : { cancelled: true };
      case 'optionPicker': { const x = (ep.options || []).find(q => !q.disabled); return x ? { optionId: x.id } : { cancelled: true }; }
      case 'cardGallery': return c0 ? { cardName: c0.name, source: c0.source } : { cancelled: true };
      case 'cardGalleryMulti': return { selectedCards: (ep.cards || []).slice(0, ep.selectCount || ep.minSelect || 1).map(c => c.name) };
      case 'zonePick': { const z = (ep.zones || [])[0]; return z ? { heroIdx: z.heroIdx, slotIdx: z.slotIdx, owner: z.owner } : { cancelled: true }; }
      case 'forceDiscard': case 'forceDiscardCancellable': case 'pickHandCard': { const h = gs.players[ep.ownerIdx].hand; let k = (ep.eligibleIndices || [])[0]; if (k == null) k = h.findIndex((_, i) => !(ep.excludeIndices || []).includes(i)); return k < 0 ? { cancelled: true } : { handIndex: k, cardName: h[k] }; }
      case 'handPick': { const el = ep.eligibleIndices || []; const m = Math.max(ep.minSelect || 0, 1); return { selectedCards: el.slice(0, m).map(i => ({ handIndex: i, cardName: gs.players[ep.ownerIdx].hand[i] })) }; }
      case 'blindHandPick': return { selectedIndices: Array.from({ length: ep.selectCount || ep.maxSelect || 1 }, (_, i) => i) };
      case 'cardNamePicker': return { cardName: FILL };
      case 'statusSelect': return { selectedStatuses: (ep.statuses || []).slice(0, 1).map(s => s.key || s) };
      case 'heroAction': case 'chainTargetPick': return { cancelled: true };
      case 'playerPicker': return { playerIdx: (ep.options || [{}])[0].playerIdx ?? 0 };
      case 'deckSearchReveal': return { confirmed: true };
      default: return ep.cancellable !== false ? { cancelled: true } : { confirmed: true };
    }
  }
  function autoT(pt) { const ok = pt.validTargets.filter(t => !t.ineligible); const min = Math.max(1, pt.config?.minRequired || 0); const opp = ok.filter(t => t.owner !== pt.ownerIdx); return (opp.length >= min ? opp : ok).slice(0, min).map(t => t.id); }
  let same = 0; g.bg = 0; g.zonenfragen = [];
  // Zielsitzungen (Artefakte/Tränke) lösen erst nach weiteren Fragen auf: nicht darauf warten, nur eine sofortige Abweisung erkennen
  async function kurz(p) { let v, fin = false; g.bg++; p.then(x => { v = x; fin = true; g.bg--; }, x => { errs.push('BESTÄTIGEN WARF ' + (x && x.stack)); fin = true; g.bg--; }); for (let k = 0; k < 6 && !fin; k++) await new Promise(r => setImmediate(r)); return fin ? v : undefined; }
  async function pumpOnce() {
    const ep = gs.effectPrompt, pt = gs.potionTargeting;
    if (ep && e._pendingGenericPrompt) {
      const pi = ep.ownerIdx;
      if (ep.type === 'zonePick' && !ep.surpriseZone && ep.zones?.length > 1 && !g.rules.some(r => r.kind === 'zonePick' && passt(r, { kind: 'zonePick', pi, title: ep.title, msg: ep.message || ep.description }))) {
        const z0 = ep.zones[0], frei = z => !z.shared && !e.supportSlotBelegt(z.owner ?? pi, z.heroIdx, z.slotIdx);
        if (ep.zones.every(z => z.heroIdx === z0.heroIdx && (z.owner ?? pi) === (z0.owner ?? pi) && frei(z))) {
          const z = ep.zones.reduce((a, b) => (b.slotIdx < a.slotIdx ? b : a)); g.zonenfragen.push({ pi, title: ep.title, zones: ep.zones });
          e.resolveGenericPrompt({ heroIdx: z.heroIdx, slotIdx: z.slotIdx, owner: z.owner }, ep.promptId); return true;
        }
      }
      const rec = { kind: ep.type, pi, title: ep.title, msg: ep.message || ep.description, cancellable: ep.cancellable, ep, reaction: !!ep._handReactionWindow };
      const r = take(rec);
      let a = r === undefined ? auto(ep) : (typeof r === 'function' ? await r(ep, g) : r);
      if (a === 'yes') a = { confirmed: true }; if (a === 'no' || a === null || a === 'cancel') a = { cancelled: true };
      if (typeof a === 'string') {
        if (ep.type === 'cardGallery') { const c = (ep.cards || []).find(c => c.name === a); if (!c) g.warn.push(`Galerie „${ep.title}" bietet ${a} nicht`); a = { cardName: a, source: c?.source }; }
        else if (ep.type === 'cardNamePicker') a = { cardName: a };
        else if (ep.type === 'optionPicker') a = { optionId: a };
        else if (['forceDiscard', 'forceDiscardCancellable', 'pickHandCard'].includes(ep.type)) { const k = gs.players[pi].hand.indexOf(a); a = { handIndex: k, cardName: a }; }
        else if (ep.type === 'cardGalleryMulti') a = { selectedCards: [a] };
      }
      if (Array.isArray(a) && ep.type === 'cardGalleryMulti') a = { selectedCards: a };
      if (Array.isArray(a) && ep.type === 'handPick') { const used = []; a = { selectedCards: a.map(nm => { const k = gs.players[pi].hand.findIndex((x, i) => x === nm && !used.includes(i)); used.push(k); return { handIndex: k, cardName: nm }; }) }; }
      rec.ans = a;
      const S0 = g.state[pi]?.effectPrompt; if (!S0 || S0.promptId !== ep.promptId) rec.notSent = true;   // Client hat die Frage gar nicht bekommen
      g.prompts.push(rec);
      if (a?.cancelled && e._abbruchGesperrt?.(pi)) { a = auto(ep); rec.ans = a; rec.forced = true; }
      e.resolveGenericPrompt(a, ep.promptId);
      return true;
    }
    if (pt) {
      const pi = pt.ownerIdx;
      const rec = { kind: 'target', pi, title: pt.config?.title || pt.potionName, msg: pt.config?.description, cancellable: pt.config?.cancellable, pt, ids: pt.validTargets.filter(t => !t.ineligible).map(t => t.id), names: pt.validTargets.filter(t => !t.ineligible).map(t => t.cardName || t.name), blocked: pt.validTargets.filter(t => t.ineligible).map(t => t.id) };
      const r = take(rec);
      let a = r === undefined ? (g.def === 'no' && pt.config?.cancellable ? null : autoT(pt)) : (typeof r === 'function' ? await r(pt, g) : r);
      if (a === 'no' || a === 'cancel') a = null; if (a === 'yes') a = autoT(pt);
      if (typeof a === 'string') a = [a];
      if (Array.isArray(a)) a = a.map(x => pt.validTargets.some(t => t.id === x) ? x : (pt.validTargets.find(t => !t.ineligible && (t.cardName || t.name) === x)?.id || x));
      rec.ans = a; g.prompts.push(rec);
      if (a === null) {
        if (e._abbruchGesperrt?.(pi)) { rec.forced = true; a = autoT(pt); }
        else { const sess = !pt.isEffectPrompt; gs.potionTargeting = null; e.resolveEffectPrompt(null, { cancelled: true }); if (sess) rec.session = true; return true; }
      }
      const ok = await kurz(H.doConfirmPotion(room, pi, { selectedIds: a }));
      if (ok === false) { rec.rejected = true; if (++same > 3) { g.warn.push('ZIELWAHL ABGEWIESEN ' + rec.title + ' ' + JSON.stringify(a)); if (gs.potionTargeting === pt) { const b = autoT(pt); const ok2 = await kurz(H.doConfirmPotion(room, pi, { selectedIds: b })); if (ok2 === false) { gs.potionTargeting = null; e.resolveEffectPrompt(null, { cancelled: true }); } } same = 0; } } else same = 0;
      return true;
    }
    return false;
  }
  function passt(r, rec) {
    if (r.used && !r.always) return false;
    if (r.p != null && r.p !== rec.pi) return false;
    if (r.kind && r.kind !== rec.kind) return false;
    return !r.t || (r.t instanceof RegExp ? r.t.test((rec.title || '') + ' | ' + (rec.msg || '')) : (rec.title || '').includes(r.t));
  }
  function take(rec) {
    for (const r of g.rules) {
      if (!passt(r, rec)) continue;
      r.used = true; return r.a;
    }
    return undefined;
  }
  /** führt eine Aktion aus und beantwortet alle Fragen, bis Ruhe ist */
  g.run = async (p, ms = 8000) => {
    let fin = false, val, err; const t0 = Date.now();
    Promise.resolve(p).then(v => { val = v; fin = true; }, x => { err = x; fin = true; });
    let idle = 0;
    while (true) {
      for (let k = 0; k < 4; k++) await new Promise(r => setImmediate(r));
      const did = await pumpOnce();
      if (did) { idle = 0; continue; }
      if (fin && !g.bg && ++idle > 6) break;
      if (!fin || g.bg) await new Promise(r => RT(r, 0));
      if (Date.now() - t0 > ms) { g.warn.push('HÄNGT nach ' + ms + 'ms'); g.hang = true; break; }
    }
    if (err) { errs.push('AKTION WARF ' + err.stack); g.warn.push('WARF ' + err.message); }
    return val;
  };
  g.settle = async () => { await g.run(e._runPostChainActions()); H.sendGameState(room, 0); H.sendGameState(room, 1); };
  const act = async (p) => { const v = await g.run(p); await g.settle(); g.check(); return v; };
  /** Karte spielen, wie es der Client täte */
  g.play = async (pi, name, x = {}) => {
    const ps = gs.players[pi]; const hi = x.handIndex ?? ps.hand.indexOf(name); const cd = DB[name]; const a = { cardName: name, handIndex: hi, heroIdx: x.hero ?? 0, ...x };
    if (hi < 0) throw new Error(name + ' nicht auf der Hand');
    const ty = cd.cardType;
    if (/Ascended|Descended/.test(ty)) return act((async () => { const r = await e.performAscension(pi, a.heroIdx, name, hi, { heroOwner: x.heroOwner ?? pi }); if (r.success) { try { await e._runPostChainActions(); } catch (q) { errs.push(q.stack); } if (r.skipEndPhase) await e.advanceToPhase(pi, 5, { baseMechanic: true }); } return r; })());
    if (cd.subtype === 'Surprise' && x.set) return act(H.doPlaySurprise(room, pi, a));   // verdeckt setzen, auch Surprise-Creatures
    if (ty === 'Creature') return act(H.doPlayCreature(room, pi, { zoneSlot: x.slot ?? 0, ...a }));
    if (ty === 'Spell' && cd.subtype === 'Surprise' || cd.subtype === 'Surprise' && x.set) return act(H.doPlaySurprise(room, pi, a));
    if (ty === 'Spell' || ty === 'Attack') return act(H.doPlaySpell(room, pi, { attachmentZoneSlot: x.slot, ...a }));
    if (ty === 'Ability') return act(H.doPlayAbility(room, pi, { zoneSlot: x.slot, ...a }));
    if (ty === 'Potion') return act(H.doUsePotion(room, pi, a));
    if (ty === 'Artifact') return act(/Equipment|Creature/.test(cd.subtype) ? H.doPlayArtifact(room, pi, { zoneSlot: x.slot ?? 0, ...a }) : H.doUseArtifactEffect(room, pi, a));
    throw new Error('Typ ' + ty);
  };
  g.creature = (pi, hero, slot, x = {}) => act(H.doActivateCreatureEffect(room, pi, { heroIdx: hero, zoneSlot: slot, ...x }));
  g.heroFx = (pi, hero, x = {}) => act(H.doActivateHeroEffect(room, pi, { heroIdx: hero, ...x }));
  g.ability = (pi, hero, zone, x = {}) => act(H.doActivateAbility(room, pi, { heroIdx: hero, zoneIdx: zone, ...x }));
  g.freeAbility = (pi, hero, zone, x = {}) => act(H.doActivateFreeAbility(room, pi, { heroIdx: hero, zoneIdx: zone, ...x }));
  g.equip = (pi, hero, slot, x = {}) => act(H.doActivateEquipEffect(room, pi, { heroIdx: hero, zoneSlot: slot, ...x }));
  g.permanent = (pi, x) => act(H.doActivatePermanent(room, pi, x));
  g.discardFx = (pi, x) => act(H.doActivateDiscardEffect(room, pi, x));
  /** Area-Effekt aktivieren (pi = wer aktiviert, owner = auf wessen Seite die Area liegt), wie activate_area_effect */
  g.area = (pi, owner, name) => act(pi !== gs.activePlayer || gs.potionTargeting ? Promise.resolve(false) : e.activateAreaEffect(pi, owner, name));
  /** Effekt einer Handkarte aktivieren, wie activate_hand_card */
  g.handFx = (pi, name, x = {}) => act(e.doHandActivate(pi, name, x.handIndex ?? gs.players[pi].hand.indexOf(name), !!x.fromCreation));
  g.phase = (to, pi = gs.activePlayer) => act(e.advanceToPhase(pi, to, { manual: true }));   // 2 Main1, 3 Action, 4 Main2, 5 End
  g.end = () => g.phase(5);
  g.on = (t, a, x = {}) => { g.rules.push({ t, a, ...x }); return g; };
  // ── Abfragen ──
  g.inst = (pi, hero, slot) => e.cardInstances.find(c => c.zone === 'support' && (e.physicalSide ? e.physicalSide(c) : c.owner) === pi && c.heroIdx === hero && c.zoneSlot === slot);
  g.hp = (pi, hero, slot) => { if (slot == null) return gs.players[pi].heroes[hero].hp; const i = g.inst(pi, hero, slot); return i ? (i.counters.currentHp ?? DB[i.name]?.hp) : null; };
  g.sup = (pi) => gs.players[pi].supportZones.map(h => h.map(z => z.join('+')));
  g.find = (re) => g.prompts.filter(p => re.test((p.title || '') + ' | ' + (p.msg || '')));
  g.log = (re) => (e.actionLog || []).filter(l => !re || re.test(JSON.stringify(l)));
  /** Invarianten: Zonen ↔ Instanzen, Kartenzahl */
  const count = () => { let c = 0; gs.players.forEach((ps) => { c += ps.hand.length + ps.mainDeck.length + ps.discardPile.length + ps.deletedPile.length + ps.abilityZones.flat(2).length + ps.supportZones.flat(2).length + ps.surpriseZones.flat().length + (ps.permanents || []).length + (ps.potionDeck || []).length + (ps.creationZone || []).length + (ps.coolnessStack || []).length + ps.heroes.filter(h => h?.name).length + ps.heroes.reduce((s, h) => s + (h?._ascensionStack?.length || h?.ascensionStack?.length || 0), 0); }); return c + gs.areaZones.flat().length; };
  g.count = count; g.c0 = count();
  g.inv = [];
  g.check = () => {
    gs.players.forEach((ps, pi) => ps.supportZones.forEach((h, hi) => h.forEach((z, si) => { const k = e.cardInstances.filter(c => c.zone === 'support' && e.physicalSide(c) === pi && c.heroIdx === hi && c.zoneSlot === si); if (k.length !== z.length) g.inv.push(`Zone P${pi}/${hi}/${si} [${z}] hat ${k.length} Instanzen (${k.map(x => x.name)}) Zug ${gs.turn}`); })));
    gs.players.forEach((ps, pi) => ps.heroes.forEach((h, hi) => { if (h?.name && (h.hp > h.maxHp && !h._overheal || Number.isNaN(h.hp) || h.hp < 0)) g.inv.push(`Held P${pi}/${hi} HP ${h.hp}/${h.maxHp}`); }));
    const c = count(); if (c !== g.c0) { g.inv.push(`Kartenzahl ${g.c0} → ${c} (Zug ${gs.turn})`); g.c0 = c; }
  };
  /** Karte nachträglich auf die Hand / aufs Brett legen (ohne Auslöser) */
  g.give = (pi, name) => { gs.players[pi].hand.push(need(name)); g.c0++; return e._trackCard(name, pi, 'hand', -1, -1); };
  g.put = (pi, hero, slot, name) => { gs.players[pi].supportZones[hero][slot] = [need(name)]; g.c0++; const i = e._trackCard(name, pi, 'support', hero, slot); i.turnPlayed = gs.turn - 1; return i; };
  if (o.first) {   // echter Spielbeginn: Zug 1, Gegner von Spieler `active` mit Erste-Runden-Schutz
    gs.turn = 1; for (const i of [...e.cardInstances]) if (i.zone === 'hand') e._untrackCard(i.id);
    await g.run(e.startGame()); if (o.phase === 3) await g.phase(3); g.prompts.length = 0; g.inv.length = 0; g.c0 = count();
  } else if (o.start !== false) {
    await g.run(e.startTurn());
    if (o.phase === 3) await g.phase(3); if (o.phase === 4) { await g.phase(3); await g.phase(4); }
    g.prompts.length = 0; g.inv.length = 0; g.c0 = count();
    if (o.after) o.after(g);
  }
  return g;
}
module.exports = { game, out, DB, H, errs, FILL, FILLH: [['Gon, the Frostbringer', 'Zamorin, the Spice Rajah', 'Lord Mithuru, the Rotten Mastermind'], ['Gon, the Frostbringer', 'Zamorin, the Spice Rajah', 'Lord Mithuru, the Rotten Mastermind']] };
