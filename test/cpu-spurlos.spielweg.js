'use strict';
// Hilfsprozess für cpu-spurlos.test.js: Zufallsbretter aus dem ganzen Kartenpool, darauf denkt die CPU voraus (Schnappschuss → mehrere ganze Züge beider Seiten →
// zurück). Danach muss ALLES wie vorher sein: Inhalt von `gs`, Kartenkopien und Engine-Feldern, Identität jedes Objekts, unsichtbare Überlagerungen der Stapel.
// Aufruf: node cpu-spurlos.spielweg.js <Startzahl> <Sekunden>; Ausgabe = eine JSON-Zeile.
let S = 1;
const wuerfel = () => { S = S + 0x6D2B79F5 | 0; let t = Math.imul(S ^ S >>> 15, 1 | S); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
Math.random = wuerfel;
const P = require('./partie.spielweg.js'); const { game, out, DB, H, errs } = P;
const cpu = require('../cards/effects/_cpu.js');
const { CardInstance, gehoertZumSpielstand } = require('../cards/effects/_engine.js');

// ── Karten verteilen: jede kommt reihum an die Reihe ──
const alle = Object.values(DB).filter(c => c.name !== '???' && !/^Campaign/.test(c.cardType));
const art = (f) => { const l = alle.filter(f).map(c => c.name); let i = 0; const m = l.slice(); for (let k = m.length - 1; k > 0; k--) { const j = Math.floor(wuerfel() * (k + 1)); [m[k], m[j]] = [m[j], m[k]]; } return () => m[i++ % m.length]; };
const unter = (c, r) => r.test(c.subtype || '');
function stapelweise(start) {
  S = start;
  return { held: art(c => c.cardType === 'Hero'), asc: art(c => c.cardType === 'Ascended Hero'),
    brett: art(c => c.cardType === 'Creature' || (c.cardType === 'Artifact' && unter(c, /Equipment/)) || (c.cardType === 'Spell' && unter(c, /Attachment/))),
    hand: art(c => !/Hero|Token|Ability/.test(c.cardType)), ab: art(c => c.cardType === 'Ability'), sur: art(c => unter(c, /Surprise/)), area: art(c => unter(c, /Area/)) };
}
const SCHULEN = ['Destruction Magic', 'Decay Magic', 'Magic Arts', 'Support Magic', 'Summoning Magic', 'Fighting'];
function sitz(z) {
  const heroes = [0, 1, 2].map(i => ({ name: wuerfel() < .15 ? z.asc() : z.held(), hp: [400, 400, 90][i], maxHp: 400,
    abil: [Array(3).fill(SCHULEN[Math.floor(wuerfel() * 6)]), [z.ab()]], sup: [z.brett(), wuerfel() < .5 ? z.brett() : ''], sur: wuerfel() < .3 ? z.sur() : undefined }));
  return { heroes, hand: Array.from({ length: 5 }, z.hand), rawDeck: Array.from({ length: 14 }, z.hand), discard: Array.from({ length: 3 }, z.hand), deleted: [z.hand()], gold: 30, area: wuerfel() < .25 ? z.area() : undefined };
}

// ── Stand aufnehmen ──
const Schlicht = (v) => { const p = Object.getPrototypeOf(v); return p === Object.prototype || p === null || Array.isArray(v) || v instanceof Set || v instanceof Map || v instanceof CardInstance; };
/** Ein Engine-Feld ohne Aussage (ein Lauf-Merker steht danach auf `false`/`null` statt zu fehlen). */
const leer = (v) => !v || (typeof v === 'object' && Schlicht(v) && (Array.isArray(v) ? !v.length : v instanceof Set || v instanceof Map ? !v.size : !Object.keys(v).length));
function aufnehmen(e) {
  const nr = new Map(), inhalt = [];
  const wert = (v, pfad) => {
    if (v === null || typeof v !== 'object') return typeof v === 'function' ? 'F' : Object.is(v, -0) ? 0 : v;
    if (v === e || v === e.room || !Schlicht(v)) return '#';
    if (nr.has(v)) return '@' + nr.get(v);
    const i = nr.size; nr.set(v, i); const z = { o: v, pfad, w: null }; inhalt.push(z);
    if (v instanceof Set) z.w = [...v].map((x, k) => wert(x, `${pfad}{${k}}`));
    else if (v instanceof Map) z.w = [...v].flatMap(([k, x], n) => [wert(k, `${pfad}<${n}>`), wert(x, `${pfad}<${n}>`)]);
    else z.w = Object.keys(v).filter(k => !(k === 'script' && v instanceof CardInstance)).map(k => [k, wert(v[k], `${pfad}.${k}`)]);
    if (Array.isArray(v)) z.w.push(Object.getOwnPropertyNames(v).slice(v.length).filter(k => !/^\d+$/.test(k)).join());
    return '@' + i;
  };
  wert(e.gs, 'gs'); wert(e.cardInstances, 'Kopien');
  for (const k of Object.keys(e).sort()) if (gehoertZumSpielstand(k) && !leer(e[k])) inhalt.push({ o: k, pfad: 'engine.' + k, w: wert(e[k], 'engine.' + k) });
  return inhalt;
}
function unterschiede(a, b) {
  const r = [];
  for (let i = 0; i < Math.max(a.length, b.length) && r.length < 3; i++) {
    const x = a[i], y = b[i];
    if (!x || !y || x.pfad !== y.pfad) { r.push(`${x?.pfad} ≠ ${y?.pfad}`); break; }
    if (x.o !== y.o) r.push(`${x.pfad}: anderes Objekt`);
    else if (JSON.stringify(x.w) !== JSON.stringify(y.w)) r.push(`${x.pfad}: ${JSON.stringify(x.w)?.slice(0, 150)} → ${JSON.stringify(y.w)?.slice(0, 150)}`);
  }
  return r;
}

(async () => {
  const start = +process.argv[2] || 1, ende = Date.now() + (+process.argv[3] || 12) * 1000;
  const z = stapelweise(start), funde = [], karten = new Set(); const ohneAntwort = {}; let bretter = 0, zuege = 0;
  for (; Date.now() < ende; bretter++) {
    S = start * 100003 + bretter;
    const seats = [sitz(z), sitz(z)]; let g;
    try { g = await game(seats[0], seats[1], { phase: 2, active: bretter % 2, start: false }); } catch (x) { funde.push({ brett: bretter, aufbau: x.message }); continue; }
    const e = g.e; e._delay = () => Promise.resolve(); e._isSelfPlay = true; cpu.installCpuBrain(e);
    const ap = e.gs.activePlayer; e._cpuPlayerIdx = ap; e.gs.currentPhase = 2;
    const helpers = { room: g.room, ...H };
    for (const s of seats) { for (const h of s.heroes) [h.name, h.sur, ...h.sup, ...h.abil.flat()].forEach(n => n && karten.add(n)); s.hand.forEach(n => karten.add(n)); if (s.area) karten.add(s.area); }
    e._cpuHelpers = helpers;
    const vorher = aufnehmen(e), snap = e.snapshot();
    e._inMctsSim = true; e.enterFastMode();
    for (let t = 0; t < 3 && !e.gs.result; t++) {
      e._cpuPlayerIdx = e.gs.activePlayer;
      try { await cpu.runCpuTurn(e, helpers); zuege++; } catch { /* auch ein abgebrochener Zug muss spurlos bleiben */ }
    }
    e.exitFastMode(); e.restore(snap); e._inMctsSim = false; e._cpuPlayerIdx = ap;
    const u = unterschiede(vorher, aufnehmen(e));
    if (u.length) funde.push({ brett: bretter, helden: seats.map(s => s.heroes.map(h => h.name)), u });
    // Antworten im echten Spiel (Abwurf, Zurückmischen, Zielwahl für Schaden, Gold oder Ziehen): bewerten, ohne die echten Stapel, Hände oder Creatures zu verändern
    e.sweepRevealedHands(); e._inMctsSim = false;
    const ps = e.gs.players[ap], og = 1 - ap, hand = ps.hand.map((_, i) => i);
    const ziele = [0, 1].flatMap(o => e.gs.players[o].heroes.flatMap((h, i) => [{ id: `hero-${o}-${i}`, type: 'hero', owner: o, heroIdx: i }, ...e.cardInstances.filter(c => c.zone === 'support' && c.owner === o && c.heroIdx === i && e._getCardDB()[c.name]?.cardType === 'Creature')
      .map(c => ({ id: `equip-${o}-${i}-${c.zoneSlot}`, type: 'equip', owner: o, heroIdx: i, slotIdx: c.zoneSlot, cardInstance: c }))]));
    for (const [was, f] of Object.entries({
      abwurf: () => e._getCpuGenericResponse({ type: 'forceDiscard', title: 'Probe', eligibleIndices: hand, cancellable: false }, ap),
      zurueckmischen: () => e._getCpuGenericResponse({ type: 'handPick', title: 'Probe', eligibleIndices: hand, minSelect: 1, maxSelect: 2 }, ap),
      ziel: () => e._getCpuTargetResponse(ziele, { title: 'Armageddon', baseDamage: 100, damageType: 'destruction_spell', maxTotal: 1, cancellable: false }, ap),
      goldOderZiehen: () => cpu.mctsValueGoldVsDraw(e, ap, {}), abwurfFremd: () => e._getCpuGenericResponse({ type: 'forceDiscard', title: 'Probe', cancellable: false }, og),
    })) {
      const a = aufnehmen(e); let r;
      try { r = await f(); } catch (x) { funde.push({ brett: bretter, frage: was, wurf: x.message }); }
      if (r === undefined) ohneAntwort[was] = (ohneAntwort[was] || 0) + 1;
      const v = unterschiede(a, aufnehmen(e));
      if (v.length) funde.push({ brett: bretter, frage: was, u: v });
    }
    g.room.engine = null;
  }
  out(JSON.stringify({ bretter, zuege, karten: karten.size, ohneAntwort, pool: alle.length, funde: funde.slice(0, 12), n: funde.length, fehler: errs.length }));
  process.exit(0);
})();
