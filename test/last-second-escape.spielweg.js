'use strict';
// Hilfsprozess zu `last-second-escape.test.js` (kein eigener Test): lässt tödlichen Schaden über die ECHTE Schadens-Pipeline (`actionDealDamage`, `actionDefeatHero`) mit dem Vor-Schaden-Reaktionsfenster auf einen
// Helden treffen, dessen Besitzer Last Second Escape auf der Hand hat; echte Brett-Abgänge (`bounceToDeck`, `onCardLeaveZone`, Homecoming-Fenster). Gibt eine Zeile `ERGEBNIS {…}` aus.
const { neu, log } = require('./spell-level-spielweg.spielweg.js');
const CARD = 'Last Second Escape';
const QUELLE = { name: 'Fireball', owner: 1, heroIdx: 0 };

function szene({ hp = 100, stufe = 3, hand = [CARD], status = null, board = null, antwort = null } = {}) {
  const t = neu({ handA: hand, abilA: { 0: Array(stufe).fill('Magic Arts') }, deckA: ['Quick Attack', 'Quick Attack'], phase: 3 });
  t.events = [];
  t.e._broadcastEvent = (n, d) => t.events.push({ n, ...d });
  const h = t.gs.players[0].heroes[0]; h.hp = hp; h.maxHp = 400; if (status) h.statuses = { ...h.statuses, ...status };
  for (const n of hand) t.e._trackCard(n, 0, 'hand', -1, -1);
  t.insts = {};
  for (const [pi, name, hi, si, extra] of (board || [[0, 'Bird', 0, 0], [0, 'Royal Corgi', 0, 1], [0, 'Wooden Sword', 0, 2]])) {
    t.gs.players[pi].supportZones[hi][si] = [name];
    const i = t.e._trackCard(name, pi, 'support', hi, si); i.zone = 'support'; i.turnPlayed = 0; if (extra) Object.assign(i, extra);
    t.insts[pi + name + hi + si] = i;
  }
  t.mischungen = [];
  const sh = t.e.shuffleDeck.bind(t.e); t.e.shuffleDeck = (pi, art) => { t.mischungen.push(pi); return sh(pi, art); };
  if (antwort) { const a0 = t.antwort; t.antwort = (pi, cfg) => antwort(t, pi, cfg, a0); }
  t.held = h;
  return t;
}
const brett = (t, pi, hi) => { const o = []; t.gs.players[pi].supportZones[hi].forEach((z, si) => { if (z.length) o.push(z[0] + '@' + hi + si); }); return o; };
const zustand = (t, extra = {}) => ({
  hp: t.held.hp, handA: [...t.ps.hand], ablageA: [...t.ps.discardPile], deckA: [...t.ps.mainDeck].sort(), deckB: [...t.pb.mainDeck].sort(), geloeschtA: [...t.ps.deletedPile],
  brettH0: brett(t, 0, 0), brettH1: brett(t, 0, 1), brettB: [0, 1, 2].flatMap(h => brett(t, 1, h)),
  fragen: t.fragen.map(f => f.pi + ':' + f.titel + '/' + f.typ + (f.fenster ? '/fenster' : '')),
  anim: t.events.filter(e => e.n === 'play_last_second_escape').map(e => ({ o: e.owner, h: e.heroIdx, s: e.slots })),
  deckFluege: t.events.filter(e => e.n === 'play_pile_transfer' && (e.to === 'deck' || e.to === 'deleted') && e.from === 'support').map(e => e.cardName + '>' + e.to),
  mischungen: t.mischungen, ...extra,
});

const SZENEN = {
  // Tödlicher Spell: Held bleibt (HP 100), Support Zones (Creature, Creature, Equip) gehen ins Deck, Deck wird gemischt
  basis: async () => { const t = szene(); const r = await t.e.actionDealDamage(QUELLE, t.held, 100, 'spell'); return zustand(t, { ergebnis: { cancelled: !!r?.cancelled, dealt: r?.dealt } }); },
  // Token verschwindet (kommt nie ins Deck); eine gestohlene Creature (Besitzer Spieler 1) geht ins Deck von Spieler 1
  tokenUndFremde: async () => {
    const t = szene({ board: [[0, 'Bird', 0, 0], [0, 'Invader Token', 0, 1], [0, 'Royal Corgi', 0, 2, { originalOwner: 1 }]] });
    await t.e.actionDealDamage(QUELLE, t.held, 150, 'spell'); return zustand(t);
  },
  // andere Helden und die andere Seite bleiben unberührt
  nurDieserHeld: async () => {
    const t = szene({ board: [[0, 'Bird', 0, 0], [0, 'Royal Corgi', 1, 0], [1, 'Sky Shaman', 0, 0]] });
    await t.e.actionDealDamage(QUELLE, t.held, 100, 'spell'); return zustand(t);
  },
  // nicht bewegliche Karten bleiben liegen
  unbeweglich: async () => {
    const t = szene({ board: [[0, 'Bird', 0, 0], [0, 'Royal Corgi', 0, 1, { counters: { immovable: true } }]] });
    await t.e.actionDealDamage(QUELLE, t.held, 100, 'spell'); return zustand(t);
  },
  // leere Support Zones: Negation funktioniert trotzdem
  leer: async () => { const t = szene({ board: [] }); await t.e.actionDealDamage(QUELLE, t.held, 100, 'spell'); return zustand(t); },
  // Insta-Kill (Niederlage ohne Schaden) durch einen Spell: wird angeboten und verhindert
  instaKill: async () => { const t = szene(); const r = await t.e.actionDefeatHero(QUELLE, t.held, { reason: 'Fireball' }); return zustand(t, { ergebnis: r || null }); },
  // nicht tödlich: nicht angeboten
  nichtTodlich: async () => { const t = szene(); await t.e.actionDealDamage(QUELLE, t.held, 60, 'spell'); return zustand(t); },
  // nur Magic Arts Lv2: der Held kann die Karte nicht wirken
  zuWenigStufe: async () => { const t = szene({ stufe: 2 }); await t.e.actionDealDamage(QUELLE, t.held, 100, 'spell'); return zustand(t); },
  // Quelle ist kein Attack/Spell (Gift): nicht angeboten
  keinSpell: async () => { const t = szene(); await t.e.actionDealDamage({ name: 'Poison', owner: 1 }, t.held, 100, 'other'); return zustand(t); },
  // Ablehnen: der Held fällt, die Support-Karten bleiben
  abgelehnt: async () => { const t = szene({ antwort: (t, pi, cfg) => (cfg?.type === 'confirm' ? { confirmed: false } : null) }); await t.e.actionDealDamage(QUELLE, t.held, 100, 'spell'); return zustand(t); },
  // Homecoming in der Hand: die Creature verlässt das Brett → Homecoming holt sie auf die Hand statt ins Deck
  mitHomecoming: async () => {
    const t = szene({ hand: [CARD, 'Homecoming'], board: [[0, 'Bird', 0, 0]] });
    await t.e.actionDealDamage(QUELLE, t.held, 100, 'spell'); return zustand(t);
  },
};
(async () => {
  const out = {};
  for (const [k, f] of Object.entries(SZENEN)) { try { out[k] = await f(); } catch (e) { out[k] = { fehler: String(e && e.stack || e) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
