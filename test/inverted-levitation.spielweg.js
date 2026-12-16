'use strict';
// Hilfsprozess zu `inverted-levitation.test.js` (kein eigener Test): lässt Schaden über die ECHTE Schadens-Pipeline (`actionDealDamage` mit dem Vor-Schaden-Reaktionsfenster) auf einen Helden
// treffen, dessen Besitzer Inverted Levitation auf der Hand hat. Gibt eine Zeile `ERGEBNIS {…}` aus. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { neu, log } = require('./spell-level-spielweg.spielweg.js');
const CARD = 'Inverted Levitation';
const QUELLE = { name: 'Fireball', owner: 1, heroIdx: 0 };

function szene({ hp = 300, max = 400, stufe = 2, hand = [CARD], status = null, antwort = null } = {}) {
  const t = neu({ handA: hand, abilA: { 0: Array(stufe).fill('Magic Arts') }, phase: 3 });
  t.events = [];
  t.e._broadcastEvent = (n, d) => t.events.push({ n, ...d });
  const h = t.gs.players[0].heroes[0]; h.hp = hp; h.maxHp = max; if (status) h.statuses = { ...h.statuses, ...status };
  for (const n of hand) t.e._trackCard(n, 0, 'hand', -1, -1);
  t.treffer = 0;
  const alt = t.e.runHooks.bind(t.e);
  t.e.runHooks = async (name, ctx, ...r) => { if (name === 'afterDamage' && ctx && ctx.target === h) t.treffer++; return alt(name, ctx, ...r); };
  if (antwort) { const a0 = t.antwort; t.antwort = (pi, cfg) => antwort(t, pi, cfg, a0); }
  t.held = h;
  return t;
}
const zustand = (t, extra = {}) => ({
  hp: t.held.hp, handA: [...t.ps.hand], ablageA: [...t.ps.discardPile], fragen: t.fragen.map(f => f.pi + ':' + f.titel + '/' + f.typ + (f.fenster ? '/fenster' : '')),
  anim: t.events.filter(e => e.n === 'play_inverted_levitation').map(e => ({ o: e.owner, h: e.heroIdx })), nachTreffer: t.treffer,
  ...extra,
});

const SZENEN = {
  // 300/400, 50 Schaden: wird zu +50 Heilung (350), kein Treffer
  umgekehrt: async () => { const t = szene(); const r = await t.e.actionDealDamage(QUELLE, t.held, 50, 'attack'); return zustand(t, { ergebnis: { dealt: r?.dealt, cancelled: !!r?.cancelled, healed: !!r?.healedInstead } }); },
  // 380/400, 50 Schaden: Heilung wird am Maximum gedeckelt
  gedeckelt: async () => { const t = szene({ hp: 380 }); await t.e.actionDealDamage(QUELLE, t.held, 50, 'attack'); return zustand(t); },
  // volle HP: nicht angeboten, Schaden geht durch
  vollHp: async () => { const t = szene({ hp: 400 }); await t.e.actionDealDamage(QUELLE, t.held, 50, 'attack'); return zustand(t); },
  // tödlicher Schaden (≥ HP): nicht angeboten
  toedlich: async () => { const t = szene({ hp: 40 }); await t.e.actionDealDamage(QUELLE, t.held, 40, 'attack'); return zustand(t); },
  // knapp nicht tödlich (HP − 1): wird angeboten
  knappUeberlebt: async () => { const t = szene({ hp: 40 }); await t.e.actionDealDamage(QUELLE, t.held, 39, 'attack'); return zustand(t); },
  // nur Magic Arts Lv1: der Held kann die Karte nicht wirken
  zuWenigStufe: async () => { const t = szene({ stufe: 1 }); await t.e.actionDealDamage(QUELLE, t.held, 50, 'attack'); return zustand(t); },
  // betäubter Held kann nicht wirken
  betaeubt: async () => { const t = szene({ status: { stunned: { turns: 1 } } }); await t.e.actionDealDamage(QUELLE, t.held, 50, 'attack'); return zustand(t); },
  // Ablehnen: der Schaden läuft normal
  abgelehnt: async () => { const t = szene({ antwort: (t, pi, cfg) => (cfg?.type === 'confirm' ? { confirmed: false } : null) }); await t.e.actionDealDamage(QUELLE, t.held, 50, 'attack'); return zustand(t); },
  // „cannot be negated" (Ida & Co.): die Umkehr greift nicht, der Treffer geht durch (Karte ist verbraucht)
  nichtNegierbar: async () => {
    const t = szene();
    const alt = t.e.runHooks.bind(t.e);
    t.e.runHooks = async (name, ctx, ...r) => { if (/beforeDamage/i.test(name) && ctx) ctx.cannotBeNegated = true; return alt(name, ctx, ...r); };
    await t.e.actionDealDamage(QUELLE, t.held, 50, 'attack');
    return zustand(t);
  },
  // True Damage: Karte wird angeboten (Hinweis), der Treffer geht durch
  trueDamage: async () => { const t = szene(); await t.e.actionDealTrueDamage(QUELLE, t.held, 50, {}); return zustand(t); },
  // Eigener Schaden (Selbsttreffer) gilt genauso
  selbstschaden: async () => { const t = szene(); await t.e.actionDealDamage({ name: 'Fireball', owner: 0, heroIdx: 0 }, t.held, 50, 'spell'); return zustand(t); },
  // ohne Karte in der Hand: normaler Schaden, keine Frage
  ohneKarte: async () => { const t = szene({ hand: [] }); await t.e.actionDealDamage(QUELLE, t.held, 50, 'attack'); return zustand(t); },
};
(async () => {
  const out = {};
  for (const [k, f] of Object.entries(SZENEN)) { try { out[k] = await f(); } catch (e) { out[k] = { fehler: String(e && e.stack || e) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
