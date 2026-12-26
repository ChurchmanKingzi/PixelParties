'use strict';
// Hilfsprozess zu `ritual-chamber.test.js` (kein eigener Test): Ritual Chamber über die ECHTEN Engine-Wege (Besiegen → Opfermarker, `activateAreaEffect`, Stufen 1/3/5). Gibt `ERGEBNIS {…}` aus.
const { neu, log } = require('./spell-level-spielweg.spielweg.js');
const AREA = 'Ritual Chamber', LOW = 'Bird', LOW2 = 'Aggressive Town Guard', HIGH = 'Cute Hydra';

function szene({ discardA = [], discardB = [], eigene = [], fremde = [], marker = 0, bg = false } = {}) {
  const t = neu({ handA: [], discardB, phase: 2 });
  t.gs.currentPhase = 2; t.gs.activePlayer = 0;
  t.gs.players[0].discardPile.push(...discardA);
  t.gs.areaZones = [[AREA], []];
  const a = t.e._trackCard(AREA, 0, 'area', -1, -1); a.zone = 'area'; a.counters = { sacrifice: marker };
  t.area = a; t.inst = [];
  for (const [pi, hi, si, name] of [...eigene.map(x => [0, ...x]), ...fremde.map(x => [1, ...x])]) {
    t.gs.players[pi].supportZones[hi][si] = [name]; const i = t.e._trackCard(name, pi, 'support', hi, si); i.zone = 'support'; i.turnPlayed = 0; t.inst.push(i);
  }
  t.events = []; t.e._broadcastEvent = (n, d) => t.events.push({ n, ...d });
  return t;
}
const stand = (t, extra = {}) => ({
  marker: t.area.counters.sacrifice, hand: [...t.gs.players[0].hand], ablage: [...t.gs.players[0].discardPile],
  hpA: t.gs.players[0].heroes.map(h => h.hp), hpB: t.gs.players[1].heroes.map(h => h.hp),
  brettA: t.gs.players[0].supportZones.map(h => h.map(z => z.slice())), ...extra,
});
const typen = (t) => t.events.filter(e => e.n === 'play_zone_animation').map(e => e.type);

const SZENEN = {
  // Zählen: jedes besiegte Ziel (beide Seiten) +1; zwei gleichzeitig → +2
  zaehlen: async () => {
    const t = szene({ eigene: [[0, 0, LOW], [0, 1, LOW2]], fremde: [[0, 0, LOW]] });
    await t.e.actionDealCreatureDamage({ name: 'Fireball', owner: 1 }, t.inst[0], 9999, 'other', { sourceOwner: 1 }); await t.e._runPostChainActions?.();
    const nachEins = t.area.counters.sacrifice;
    await t.e.actionDealCreatureDamage({ name: 'Fireball', owner: 0 }, t.inst[2], 9999, 'other', { sourceOwner: 0 }); await t.e._runPostChainActions?.();
    const nachGegner = t.area.counters.sacrifice;
    return { nachEins, nachGegner, badge: require('../cards/effects/ritual-chamber.js').areaBadge(t.e, t.area), anim: typen(t) };
  },
  // Stufe 1: 50 Schaden an allen eigenen Zielen (Helden + Kreaturen), nicht an den Zielen des Gegners; 1 Marker weg
  stufe1: async () => {
    const t = szene({ marker: 2, eigene: [[0, 0, LOW2]], fremde: [[0, 0, LOW]] });
    const hpKreatur = () => t.inst[0].counters?.currentHp;
    const vor = hpKreatur();
    t.e.promptGeneric = async (pi, cfg) => (cfg.type === 'optionPicker' ? { optionId: '1' } : null);
    const ok = await t.e.activateAreaEffect(0, 0, AREA);
    return stand(t, { ok, kreatur: [vor, hpKreatur()], gegnerKreatur: t.inst[1].counters?.currentHp, anim: typen(t), hopt: Object.entries(t.gs.hoptUsed || {}).find(([k]) => k.startsWith(`area-effect:${AREA}:0:`))?.[1] });
  },
  // Stufe 3: Kreatur aus der Ablage auf die Hand (Galerie), 3 Marker weg; Marker 2 → Stufe 3 nicht angeboten
  stufe3: async () => {
    const t = szene({ marker: 3, discardA: [LOW, LOW2, 'Quick Attack'], eigene: [[0, 0, LOW]] });
    let optionen = null, galerie = null;
    t.e.promptGeneric = async (pi, cfg) => {
      if (cfg.type === 'optionPicker') { optionen = cfg.options.map(o => o.id); return { optionId: '3' }; }
      if (cfg.type === 'cardGallery') { galerie = cfg.cards.map(c => c.name); return { cardName: LOW2 }; }
      return null;
    };
    const ok = await t.e.activateAreaEffect(0, 0, AREA);
    return stand(t, { ok, optionen, galerie });
  },
  zuWenigMarker: async () => {
    const t = szene({ marker: 2, discardA: [LOW2], eigene: [] });
    t.gs.players[0].heroes.forEach(h => { h.hp = 0; });   // keine Ziele → auch Stufe 1 nicht
    let optionen = null; t.e.promptGeneric = async (pi, cfg) => { optionen = cfg.options?.map(o => o.id); return null; };
    const ok = await t.e.activateAreaEffect(0, 0, AREA);
    return { ok, optionen };
  },
  // Stufe 5: Lv ≤ 3 aus der Ablage in eine freie Zone EINES eigenen Helden (Level-4+ Kreatur nicht angeboten), 5 Marker weg
  stufe5: async () => {
    const t = szene({ marker: 5, discardA: [LOW, HIGH] });
    let optionen = null, galerie = null, zonen = null;
    t.e.promptGeneric = async (pi, cfg) => {
      if (cfg.type === 'optionPicker') { optionen = cfg.options.map(o => o.id); return { optionId: '5' }; }
      if (cfg.type === 'cardGallery') { galerie = cfg.cards.map(c => c.name); return { cardName: LOW }; }
      if (cfg.type === 'zonePick') { zonen = cfg.zones.length; return { heroIdx: 1, slotIdx: 2 }; }
      return null;
    };
    const ok = await t.e.activateAreaEffect(0, 0, AREA);
    const k = t.e.cardInstances.find(c => c.name === LOW && c.zone === 'support');
    return stand(t, { ok, optionen, galerie, zonen, kreatur: k ? { heroIdx: k.heroIdx, slot: k.zoneSlot, controller: k.controller ?? k.owner } : null, anim: typen(t) });
  },
  // Stufe 5 darf auch in Zonen eines TOTEN und eines handlungsunfähigen (betäubten) Helden platzieren
  stufe5Tot: async () => {
    const t = szene({ marker: 5, discardA: [LOW] });
    t.gs.players[0].heroes[0].hp = 0;                                        // Held 0 tot
    t.gs.players[0].heroes[1].statuses = { stunned: { turns: 1 } };           // Held 1 handlungsunfähig
    t.gs.players[0].heroes[2].hp = 0;                                        // Held 2 tot — alle drei Zonenreihen ohne lebenden, handlungsfähigen Helden
    let zonen = null;
    t.e.promptGeneric = async (pi, cfg) => {
      if (cfg.type === 'optionPicker') return { optionId: '5' };
      if (cfg.type === 'cardGallery') return { cardName: LOW };
      if (cfg.type === 'zonePick') { zonen = cfg.zones.map(z => `${z.heroIdx}:${z.slotIdx}`); return { heroIdx: 0, slotIdx: 1 }; }
      return null;
    };
    const ok = await t.e.activateAreaEffect(0, 0, AREA);
    return stand(t, { ok, zonen: zonen && zonen.length, hatToten: !!(zonen && zonen.includes('0:1')), hatBetaeubten: !!(zonen && zonen.includes('1:0')) });
  },
  // Abbrechen (Option, Galerie) kostet nichts: Marker bleiben, die Sperre bleibt frei
  abbrechen: async () => {
    const t = szene({ marker: 5, discardA: [LOW] });
    t.e.promptGeneric = async (pi, cfg) => (cfg.type === 'optionPicker' ? { optionId: '5' } : { cancelled: true });
    const ok = await t.e.activateAreaEffect(0, 0, AREA);
    return stand(t, { ok, hopt: Object.entries(t.gs.hoptUsed || {}).find(([k]) => k.startsWith(`area-effect:${AREA}:0:`))?.[1] ?? null });
  },
  // Beide Spieler: die Area liegt bei Spieler 0, Spieler 1 aktiviert in SEINEM Zug (eigene Ablage, eigene Ziele)
  gegnerAktiviert: async () => {
    const t = szene({ marker: 3 });
    t.gs.activePlayer = 1; t.gs.players[1].discardPile.push(LOW2);
    t.e.promptGeneric = async (pi, cfg) => {
      if (cfg.type === 'optionPicker') return { optionId: '3' };
      if (cfg.type === 'cardGallery') return { cardName: LOW2 };
      return null;
    };
    const ok = await t.e.activateAreaEffect(1, 0, AREA);
    return { ok, marker: t.area.counters.sacrifice, handB: [...t.gs.players[1].hand], ablageB: [...t.gs.players[1].discardPile], hopt1: Object.entries(t.gs.hoptUsed || {}).find(([k]) => k.startsWith(`area-effect:${AREA}:1:`))?.[1] ?? null, hopt0: Object.entries(t.gs.hoptUsed || {}).find(([k]) => k.startsWith(`area-effect:${AREA}:0:`))?.[1] ?? null };
  },
  // CPU: nie Stufe 1 (nur 3/5)
  cpu: async () => {
    const t = szene({ marker: 2, eigene: [[0, 0, LOW]] });
    t.e._cpuPlayerIdx = 0;
    const sk = require('../cards/effects/ritual-chamber.js');
    const nurEins = sk.canActivateAreaEffect(t.e._createContext(t.area, { _activator: 0 }));
    t.area.counters.sacrifice = 5; t.gs.players[0].discardPile.push(LOW2);
    const mitFuenf = sk.canActivateAreaEffect(t.e._createContext(t.area, { _activator: 0 }));
    return { nurEins, mitFuenf, wahl: sk.cpuResponse(t.e, 'generic', { type: 'optionPicker', title: AREA, options: [{ id: '1' }, { id: '3' }, { id: '5' }] }), wahl1: sk.cpuResponse(t.e, 'generic', { type: 'optionPicker', title: AREA, options: [{ id: '1' }] }) };
  },
};
(async () => {
  const out = {};
  for (const [k, f] of Object.entries(SZENEN)) { try { out[k] = await f(); } catch (e) { out[k] = { fehler: String(e && e.stack || e) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
