'use strict';
// Hilfsprozess zu `light-brigade-conference.test.js` (kein eigener Test): aktiviert die Area über den ECHTEN Aktivierungsweg der Engine (`getActivatableAreas` / `activateAreaEffect`, Einmal-pro-Zug-Sperre) und
// beantwortet die Zielwahlen und den Regler mit Stubs. Gibt eine Zeile `ERGEBNIS {…}` aus. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { neu, log } = require('./spell-level-spielweg.spielweg.js');
const AREA = 'Light Brigade Conference';
const LBC = require('../cards/effects/light-brigade-conference.js');

/**
 * `hp`: HP der Helden von Spieler 0 (max 400); `kreaturen`: [[pi, name, hi, slot, currentHp|null]]; `skript`: Antworten in Reihenfolge — { ziel: [id|null] } für Zielwahlen
 * (null = abbrechen, [] = Done), { regler: n|null } für den Regler.
 */
function szene({ hp = [300, 400, 200], kreaturen = [], skript = [], cpu = false, areaBei = 0, handA = [], abilA = {} } = {}) {
  const t = neu({ phase: 2, handA, abilA });
  for (const n of handA) t.e._trackCard(n, 0, 'hand', -1, -1);
  t.haken = [];
  { const alt = t.e.runHooks.bind(t.e); t.e.runHooks = async (name, ctx, ...r) => { if (/damage|heal/i.test(name)) t.haken.push(name); return alt(name, ctx, ...r); }; }
  t.events = []; t.prompts = [];
  t.e._broadcastEvent = (n, d) => t.events.push({ n, ...d });
  t.gs.currentPhase = 2; t.gs.activePlayer = 0;
  hp.forEach((h, i) => { t.gs.players[0].heroes[i].hp = h; t.gs.players[0].heroes[i].maxHp = 400; });
  t.insts = {};
  for (const [pi, name, hi, si, cur] of kreaturen) {
    t.gs.players[pi].supportZones[hi][si].push(name);   // mehrere gleichnamige Creatures im selben Platz = Alice-geteilte Zone
    const i = t.e._trackCard(name, pi, 'support', hi, si); i.zone = 'support'; i.turnPlayed = 0; if (cur != null) i.counters.currentHp = cur;
    let k = pi + name + hi + si; for (let n = 1; t.insts[k]; n++) k = pi + name + hi + si + '#' + n;
    t.insts[k] = i;
  }
  t.gs.areaZones[areaBei].push(AREA); const a = t.e._trackCard(AREA, areaBei, 'area', -1, -1); a.zone = 'area';
  const queue = [...skript];
  t.e._promptEffectTargetKern = async (pi, valid, cfg) => {
    t.prompts.push({ art: 'ziel', pi, ids: (valid || []).map(v => v.id), cancellable: !!cfg?.cancellable, alwaysConfirmable: !!cfg?.alwaysConfirmable, titel: cfg?.title });
    const s = queue.shift(); if (!s || !('ziel' in s)) throw new Error('unerwartete Zielwahl: ' + JSON.stringify(t.prompts[t.prompts.length - 1]));
    return s.ziel === null ? null : s.ziel;
  };
  t.e.promptGeneric = async (pi, cfg) => {
    if (cfg?.type === 'instancePick') {
      t.prompts.push({ art: 'kopie', pi, kopien: (cfg.instances || []).map(x => x.instId) });
      const q = queue.shift(); if (!q || !('kopie' in q)) throw new Error('unerwartete Kopienwahl');
      return { instId: cfg.instances[q.kopie].instId };
    }
    t.prompts.push({ art: 'generic', pi, typ: cfg?.type, sliderMin: cfg?.sliderMin, sliderMax: cfg?.sliderMax, optionen: (cfg?.options || []).length });
    const s = queue.shift(); if (!s || !('regler' in s)) throw new Error('unerwarteter Regler: ' + JSON.stringify(t.prompts[t.prompts.length - 1]));
    return s.regler === null ? { cancelled: true } : { optionId: String(s.regler) };
  };
  if (cpu) t.e._cpuPlayerIdx = 0;
  t.rest = () => queue.length;
  return t;
}
const hps = (t) => t.gs.players[0].heroes.map(h => h.hp);
const zustand = (t, extra = {}) => ({
  hp: hps(t), kreaturHp: Object.fromEntries(Object.entries(t.insts).map(([k, i]) => [k, i.counters.currentHp ?? null])), prompts: t.prompts, rest: t.rest(),
  transfers: t.events.filter(e => e.n === 'play_lbc_transfer').map(e => ({ von: e.from, nach: e.to, x: e.amount })), hopt: t.gs.hoptUsed?.[`area-effect:${AREA}:0`] ?? null, ...extra,
});
const aktiviere = (t, pi = 0) => t.e.activateAreaEffect(pi, 0, AREA);

const SZENEN = {
  // Held 0 (300/400) gibt Schaden ab an Held 1 (400/400): Regler 60 → Held 0 hat 360, Held 1 340; danach „Done" (Ziele leer)
  basis: async () => {
    const t = szene({ skript: [{ ziel: ['hero-0-0'] }, { ziel: ['hero-0-1'] }, { regler: 60 }, { ziel: [] }] });
    const g = t.e.getActivatableAreas(0); const r = await aktiviere(t);
    return zustand(t, { aktivierbar: g.map(x => ({ n: x.areaName, c: x.canActivate })), r });
  },
  // Abbrechen bei der ersten Zielwahl: nichts passiert, die Sperre bleibt frei
  abbrechen: async () => { const t = szene({ skript: [{ ziel: null }] }); await aktiviere(t); return zustand(t, { danach: t.e.getActivatableAreas(0).map(x => x.canActivate) }); },
  // Zurück aus der Empfängerwahl und aus dem Regler: nichts gebucht, dann abbrechen
  zurueck: async () => {
    const t = szene({ skript: [{ ziel: ['hero-0-0'] }, { ziel: null }, { ziel: ['hero-0-0'] }, { ziel: ['hero-0-1'] }, { regler: null }, { ziel: null }] });
    await aktiviere(t); return zustand(t, { danach: t.e.getActivatableAreas(0).map(x => x.canActivate) });
  },
  // Mehrere Verschiebungen: derselbe Absender (Held 0, 300/400) an zwei Ziele (Held 1 und Held 2 200/400)
  mehrfach: async () => {
    const t = szene({ skript: [{ ziel: ['hero-0-0'] }, { ziel: ['hero-0-1'] }, { regler: 40 }, { ziel: ['hero-0-0'] }, { ziel: ['hero-0-2'] }, { regler: 60 }, { ziel: [] }] });
    await aktiviere(t); return zustand(t);
  },
  // Creatures machen mit: Held 0 (300/400) gibt 80 an Bird (120/120, volle HP; es behält ≥ 1): Regler max = min(100, 119) = 100; wir nehmen 100 → Bird 20
  creatureTraegt: async () => {
    const t = szene({ kreaturen: [[0, 'Bird', 0, 0, null]], skript: [{ ziel: ['hero-0-0'] }, { ziel: ['equip-0-0-0'] }, { regler: 100 }, { ziel: [] }] });
    await aktiviere(t); return zustand(t);
  },
  // Creature als Absender (Bird 20/120 gibt Schaden an Held 1): +60 für Bird, −60 für Held 1
  creatureGibtAb: async () => {
    const t = szene({ hp: [400, 400, 400], kreaturen: [[0, 'Bird', 0, 0, 20]], skript: [{ ziel: ['equip-0-0-0'] }, { ziel: ['hero-0-1'] }, { regler: 60 }, { ziel: [] }] });
    await aktiviere(t); return zustand(t);
  },
  // Empfänger-Kandidaten: nicht der Absender, nicht Ziele mit 1 HP; nur EIGENE Ziele (die Creature des Gegners fehlt)
  kandidaten: async () => {
    const t = szene({ hp: [300, 1, 400], kreaturen: [[0, 'Bird', 0, 0, 100], [1, 'Sky Shaman', 0, 0, 10]], skript: [{ ziel: ['hero-0-0'] }, { ziel: null }, { ziel: null }] });
    await aktiviere(t); return zustand(t);
  },
  // Alice (geteilte Zone): zwei Bird im selben Platz mit EIGENEN HP (100/120 und 30/120) — beide sind Ziele; als Absender fragt die Instanzwahl, wir nehmen die zweite (30/120)
  aliceAbsender: async () => {
    const t = szene({ hp: [400, 400, 400], kreaturen: [[0, 'Bird', 0, 0, 100], [0, 'Bird', 0, 0, 30]], skript: [{ ziel: ['equip-0-0-0'] }, { kopie: 1 }, { ziel: ['hero-0-0'] }, { regler: 50 }, { ziel: [] }] });
    await aktiviere(t); return zustand(t, { ids: Object.values(t.insts).map(i => i.id) });
  },
  // Alice als Empfänger: Held 0 (300/400) gibt Schaden an EINE der zwei Kopien (100/120 und 50/120): wir nehmen die erste; die zweite bleibt unberührt
  aliceEmpfaenger: async () => {
    const t = szene({ hp: [300, 400, 400], kreaturen: [[0, 'Bird', 0, 0, 100], [0, 'Bird', 0, 0, 50]], skript: [{ ziel: ['hero-0-0'] }, { ziel: ['equip-0-0-0'] }, { kopie: 0 }, { regler: 40 }, { ziel: [] }] });
    await aktiviere(t); return zustand(t);
  },
  // Alice: beide Kopien als Ziele im CPU-Plan (eindeutige Schlüssel, Summe bleibt, kein Fehler)
  aliceCpu: async () => {
    const t = szene({ hp: [100, 400, 400], kreaturen: [[0, 'Bird', 0, 0, 120], [0, 'Bird', 0, 0, 120]], cpu: true });
    const z = LBC._intern.sammleZiele(t.e, 0); const keys = z.map(q => q.key);
    const r = await aktiviere(t);
    return zustand(t, { keys, eindeutig: new Set(keys).size === keys.length, r, summe: hps(t).reduce((a, b) => a + b, 0) + Object.values(t.insts).reduce((a, i) => a + (i.counters.currentHp ?? 120), 0) });
  },
  // WICHTIG: das Umverteilen ist KEIN Schaden (und keine Heilung): Inverted Levitation (Reaktion auf Schaden) in der Hand wird nicht angeboten, keine Schadens-/Heil-Haken laufen,
  // HP-Veränderungen kommen genau wie berechnet an (nicht als Heilung umgekehrt)
  keinSchaden2: async () => {
    const t = szene({ hp: [300, 400, 400], handA: ['Inverted Levitation'], abilA: { 0: ['Magic Arts', 'Magic Arts'] }, skript: [{ ziel: ['hero-0-0'] }, { ziel: ['hero-0-1'] }, { regler: 80 }, { ziel: [] }] });
    t.gs.players[1].heroes[0].hp = 400;
    await aktiviere(t); return zustand(t, { haken: t.haken, handA: [...t.ps.hand], ablageA: [...t.ps.discardPile] });
  },
  // Auch keine HEILUNG: Anti Grav Trap des Gegners (Surprise auf „HP would be healed") wird nicht ausgelöst, es entsteht keine Zugmarke „Heilung wird zu Schaden"
  keineHeilung: async () => {
    const t = szene({ hp: [300, 400, 400], kreaturen: [[0, 'Bird', 0, 0, 60]], skript: [{ ziel: ['hero-0-0'] }, { ziel: ['hero-0-1'] }, { regler: 70 }, { ziel: ['equip-0-0-0'] }, { ziel: ['hero-0-2'] }, { regler: 20 }, { ziel: [] }] });
    t.surprise('Anti Grav Trap', 0);
    const aktiviert = [];
    const alt = t.e._checkSurpriseOnHeal.bind(t.e); t.e._checkSurpriseOnHeal = async (...a) => { aktiviert.push('fenster'); return alt(...a); };
    await aktiviere(t);
    return zustand(t, { heilFenster: aktiviert, marken: t.gs.players[0].heroes.map(h => t.e.healAsDamageActive(h)).concat([t.e.healAsDamageActive(t.insts['0Bird00'])]), surprise: [...t.gs.players[1].surpriseZones[0]] });
  },
  // Niemand hat Schaden: nicht aktivierbar
  keinSchaden: async () => { const t = szene({ hp: [400, 400, 400] }); return zustand(t, { aktivierbar: t.e.getActivatableAreas(0).map(x => x.canActivate), r: await aktiviere(t) }); },
  // Einmal pro Zug UND Spieler: nach einer Verschiebung gesperrt; der Gegner (Spieler 1, anderer Zug) hat seine eigene Sperre
  einmalProZug: async () => {
    const t = szene({ skript: [{ ziel: ['hero-0-0'] }, { ziel: ['hero-0-1'] }, { regler: 10 }, { ziel: [] }] });
    await aktiviere(t);
    const nach = t.e.getActivatableAreas(0).map(x => ({ c: x.canActivate, ex: x.exhausted }));
    const nochmal = await aktiviere(t);
    return zustand(t, { nach, nochmal });
  },
  // Die Area liegt bei Spieler 1: Spieler 0 darf trotzdem (beide Spieler)
  areaBeimGegner: async () => {
    const t = szene({ areaBei: 1, skript: [{ ziel: ['hero-0-0'] }, { ziel: ['hero-0-1'] }, { regler: 25 }, { ziel: [] }] });
    const r = await t.e.activateAreaEffect(0, 1, AREA); return zustand(t, { r });
  },
  // CPU: kein Prompt, endlicher Plan; danach je Zug kein zweiter Versuch
  cpu: async () => {
    const t = szene({ hp: [100, 400, 400], kreaturen: [[0, 'Bird', 0, 0, null]], cpu: true });
    const plan = LBC._intern.cpuPlan(t.e, 0);
    const vorher = hps(t).concat([t.insts['0Bird00'].counters.currentHp ?? 120]);
    const r = await aktiviere(t);
    const nach = t.e.getActivatableAreas(0).map(x => ({ c: x.canActivate, ex: x.exhausted }));
    const wieder = await aktiviere(t);
    return zustand(t, { plan, planLaenge: plan.length, vorher, summeVorher: vorher.reduce((a, b) => a + b, 0), r, nach, wieder });
  },
  // CPU ohne etwas zu tun (alle voll): nicht aktivierbar, kein Versuch
  cpuNichts: async () => { const t = szene({ hp: [400, 400, 400], cpu: true }); return zustand(t, { aktivierbar: t.e.getActivatableAreas(0).map(x => x.canActivate), plan: LBC._intern.cpuPlan(t.e, 0) }); },
  // CPU-Plan terminiert in allen Lagen (Zufallsstände), Summe der HP bleibt, kein HP-Wert unter 1 oder über Max
  cpuZufall: async () => {
    let maxSchritte = 0, schlecht = 0, n = 0;
    let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let k = 0; k < 150; k++) {
      const t = szene({ hp: [1 + Math.floor(rnd() * 400), 1 + Math.floor(rnd() * 400), 1 + Math.floor(rnd() * 400)], kreaturen: [[0, 'Bird', 0, 0, 1 + Math.floor(rnd() * 120)], [0, 'Royal Corgi', 1, 0, 1 + Math.floor(rnd() * 50)]], cpu: true });
      const z = LBC._intern.sammleZiele(t.e, 0).map(q => ({ ...q })); const summe = z.reduce((s, q) => s + q.hp, 0);
      const plan = LBC._intern.cpuPlan(t.e, 0); maxSchritte = Math.max(maxSchritte, plan.length);
      const m = Object.fromEntries(z.map(q => [q.key, q]));
      for (const s of plan) { m[s.a].hp += s.x; m[s.b].hp -= s.x; if (s.x < 1) schlecht++; }
      if (z.reduce((s, q) => s + q.hp, 0) !== summe || z.some(q => q.hp < 1 || q.hp > q.max)) schlecht++;
      n++;
    }
    return { maxSchritte, schlecht, n };
  },
};
(async () => {
  const out = {};
  for (const [k, f] of Object.entries(SZENEN)) { try { out[k] = await f(); } catch (e) { out[k] = { fehler: String(e && e.stack || e) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
