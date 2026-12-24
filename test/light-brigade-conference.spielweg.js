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
function szene({ hp = [300, 400, 200], kreaturen = [], skript = [], cpu = false, areaBei = 0, handA = [], abilA = {}, abilB = {} } = {}) {
  const t = neu({ phase: 2, handA, abilA, abilB });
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
    t.prompts.push({ art: 'ziel', pi, ids: (valid || []).map(v => v.id), cancellable: !!cfg?.cancellable, cancelLabel: cfg?.cancelLabel || null, confirmLabel: cfg?.confirmLabel || null, minRequired: cfg?.minRequired ?? null, titel: cfg?.title });
    const s = queue.shift(); if (!s || !('ziel' in s)) throw new Error('unerwartete Zielwahl: ' + JSON.stringify(t.prompts[t.prompts.length - 1]));
    return s.ziel === null ? null : s.ziel;
  };
  t.e.promptGeneric = async (pi, cfg) => {
    if (cfg?.type === 'instancePick') {
      t.prompts.push({ art: 'kopie', pi, kopien: (cfg.instances || []).map(x => x.instId) });
      const q = queue.shift(); if (!q || !('kopie' in q)) throw new Error('unerwartete Kopienwahl');
      return { instId: cfg.instances[q.kopie].instId };
    }
    t.prompts.push({ art: 'generic', pi, typ: cfg?.type, sliderMin: cfg?.sliderMin, sliderMax: cfg?.sliderMax, optionen: (cfg?.options || []).length, vergleich: cfg?.sliderVergleich || null });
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
  transfers: t.events.filter(e => e.n === 'play_lbc_transfer').map(e => ({ von: e.from, nach: e.to, x: e.amount })), hopt: Object.entries(t.gs.hoptUsed || {}).find(([k]) => k.startsWith(`area-effect:${AREA}:0:`))?.[1] ?? null, ...extra,
});
const aktiviere = (t, pi = 0) => t.e.activateAreaEffect(pi, 0, AREA);

const SZENEN = {
  // Geber Held 1 (400/400) gibt 60 HP an Held 0 (300/400): Held 1 340, Held 0 360; danach „Done" (Abbruch-Knopf der zweiten Geberwahl)
  basis: async () => {
    const t = szene({ skript: [{ ziel: ['hero-0-1'] }, { ziel: ['hero-0-0'] }, { regler: 60 }, { ziel: null }] });
    const g = t.e.getActivatableAreas(0); const r = await aktiviere(t);
    return zustand(t, { aktivierbar: g.map(x => ({ n: x.areaName, c: x.canActivate })), r });
  },
  // Abbrechen bei der ersten Zielwahl: nichts passiert, die Sperre bleibt frei
  abbrechen: async () => { const t = szene({ skript: [{ ziel: null }] }); await aktiviere(t); return zustand(t, { danach: t.e.getActivatableAreas(0).map(x => x.canActivate) }); },
  // Zurück aus der Nehmerwahl und aus dem Regler: nichts gebucht, dann abbrechen
  zurueck: async () => {
    const t = szene({ skript: [{ ziel: ['hero-0-1'] }, { ziel: null }, { ziel: ['hero-0-1'] }, { ziel: ['hero-0-0'] }, { regler: null }, { ziel: null }] });
    await aktiviere(t); return zustand(t, { danach: t.e.getActivatableAreas(0).map(x => x.canActivate) });
  },
  // Mehrere Verschiebungen: derselbe Geber (Held 1) an zwei Nehmer (Held 0 300/400 und Held 2 200/400)
  mehrfach: async () => {
    const t = szene({ skript: [{ ziel: ['hero-0-1'] }, { ziel: ['hero-0-0'] }, { regler: 40 }, { ziel: ['hero-0-1'] }, { ziel: ['hero-0-2'] }, { regler: 60 }, { ziel: null }] });
    await aktiviere(t); return zustand(t);
  },
  // Creature als Nehmer: Bird 20/120 nimmt 100 HP von Held 0 (400/400; Regler max = min(399, 100) = 100)
  creatureNimmt: async () => {
    const t = szene({ hp: [400, 400, 400], kreaturen: [[0, 'Bird', 0, 0, 20]], skript: [{ ziel: ['hero-0-0'] }, { ziel: ['equip-0-0-0'] }, { regler: 100 }, { ziel: null }] });
    await aktiviere(t); return zustand(t);
  },
  // Creature als Geber: Bird 100/120 gibt 60 HP an Held 1 (300/400); Regler max = min(99, 100) = 99
  creatureGibt: async () => {
    const t = szene({ hp: [400, 300, 400], kreaturen: [[0, 'Bird', 0, 0, 100]], skript: [{ ziel: ['equip-0-0-0'] }, { ziel: ['hero-0-1'] }, { regler: 60 }, { ziel: null }] });
    await aktiviere(t); return zustand(t);
  },
  // Kandidaten: Geber brauchen > 1 HP; Nehmer nur Ziele mit fehlenden HP; nur EIGENE Ziele (die Creature des Gegners fehlt)
  kandidaten: async () => {
    const t = szene({ hp: [300, 1, 400], kreaturen: [[0, 'Bird', 0, 0, 100], [1, 'Sky Shaman', 0, 0, 10]], skript: [{ ziel: ['hero-0-2'] }, { ziel: null }, { ziel: null }] });
    await aktiviere(t); return zustand(t);
  },
  // Alice (geteilte Zone): zwei Bird im selben Platz mit EIGENEN HP (100/120 und 30/120) — beide sind Ziele; als Geber fragt die Instanzwahl, wir nehmen die erste (100/120)
  aliceGeber: async () => {
    const t = szene({ hp: [300, 400, 400], kreaturen: [[0, 'Bird', 0, 0, 100], [0, 'Bird', 0, 0, 30]], skript: [{ ziel: ['equip-0-0-0'] }, { kopie: 0 }, { ziel: ['hero-0-0'] }, { regler: 50 }, { ziel: null }] });
    await aktiviere(t); return zustand(t, { ids: Object.values(t.insts).map(i => i.id) });
  },
  // Alice als Nehmer: Held 1 (400/400) gibt HP an EINE der zwei Kopien (50/120 und 100/120): wir nehmen die zweite (100/120, fehlen 20); die erste bleibt unberührt
  aliceNehmer: async () => {
    const t = szene({ hp: [400, 400, 400], kreaturen: [[0, 'Bird', 0, 0, 50], [0, 'Bird', 0, 0, 100]], skript: [{ ziel: ['hero-0-1'] }, { ziel: ['equip-0-0-0'] }, { kopie: 1 }, { regler: 20 }, { ziel: null }] });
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
    const t = szene({ hp: [300, 400, 400], handA: ['Inverted Levitation'], abilA: { 0: ['Magic Arts', 'Magic Arts'] }, skript: [{ ziel: ['hero-0-1'] }, { ziel: ['hero-0-0'] }, { regler: 80 }, { ziel: null }] });
    t.gs.players[1].heroes[0].hp = 400;
    await aktiviere(t); return zustand(t, { haken: t.haken, handA: [...t.ps.hand], ablageA: [...t.ps.discardPile] });
  },
  // Auch keine HEILUNG: Anti Grav Trap des Gegners (Surprise auf „HP would be healed") wird nicht ausgelöst, es entsteht keine Zugmarke „Heilung wird zu Schaden"
  keineHeilung: async () => {
    const t = szene({ hp: [300, 400, 400], kreaturen: [[0, 'Bird', 0, 0, 60]], skript: [{ ziel: ['hero-0-1'] }, { ziel: ['hero-0-0'] }, { regler: 70 }, { ziel: ['hero-0-2'] }, { ziel: ['equip-0-0-0'] }, { regler: 20 }, { ziel: null }] });
    t.surprise('Anti Grav Trap', 0);
    const aktiviert = [];
    const alt = t.e._checkSurpriseOnHeal.bind(t.e); t.e._checkSurpriseOnHeal = async (...a) => { aktiviert.push('fenster'); return alt(...a); };
    await aktiviere(t);
    return zustand(t, { heilFenster: aktiviert, marken: t.gs.players[0].heroes.map(h => t.e.healAsDamageActive(h)).concat([t.e.healAsDamageActive(t.insts['0Bird00'])]), surprise: [...t.gs.players[1].surpriseZones[0]] });
  },
  // Ziel-Fenster der Surprises (`_checkSurpriseWindow`, „wenn ein Held gewählt wird"): Anti Grav Trap (Surprise auf Heilung) darf darauf NIE antworten — weder auf die Zielwahl der Conference
  // noch auf irgendeine andere Zielwahl. Der Besitzer der Surprise ist hier der Gewählte selbst (eigene Surprise) bzw. der Gegner.
  zielFensterSurprise: async () => {
    const ergebnisse = {};
    for (const seite of [0, 1]) {
      const t = szene({ hp: [300, 400, 400], abilA: { 0: ['Magic Arts', 'Support Magic'] }, abilB: { 0: ['Magic Arts', 'Support Magic'] } });
      const asked = [];
      t.e.promptGeneric = async (pi, cfg) => { asked.push(cfg?.title || cfg?.type); return { confirmed: true }; };
      t.gs.players[seite].surpriseZones[0] = ['Anti Grav Trap']; const i = t.e._trackCard('Anti Grav Trap', seite, 'surprise', 0, -1); i.faceDown = true;
      const r = await t.e._checkSurpriseWindow([{ type: 'hero', owner: 0, heroIdx: 0 }], { name: AREA, owner: 0, heroIdx: -1, cardType: 'Spell' });
      ergebnisse['seite' + seite] = { asked, r: r ? Object.keys(r) : null, surprise: [...t.gs.players[seite].surpriseZones[0]], marke: t.e.healAsDamageActive(t.gs.players[0].heroes[0]) };
    }
    return ergebnisse;
  },
  // Niemand hat fehlende HP: nicht aktivierbar
  keinSchaden: async () => { const t = szene({ hp: [400, 400, 400] }); return zustand(t, { aktivierbar: t.e.getActivatableAreas(0).map(x => x.canActivate), r: await aktiviere(t) }); },
  // Einmal pro Zug UND Spieler: nach einer Verschiebung gesperrt
  einmalProZug: async () => {
    const t = szene({ skript: [{ ziel: ['hero-0-1'] }, { ziel: ['hero-0-0'] }, { regler: 10 }, { ziel: null }] });
    await aktiviere(t);
    const nach = t.e.getActivatableAreas(0).map(x => ({ c: x.canActivate, ex: x.exhausted }));
    const nochmal = await aktiviere(t);
    return zustand(t, { nach, nochmal });
  },
  // Die Area liegt bei Spieler 1: Spieler 0 darf trotzdem (beide Spieler)
  areaBeimGegner: async () => {
    const t = szene({ areaBei: 1, skript: [{ ziel: ['hero-0-1'] }, { ziel: ['hero-0-0'] }, { regler: 25 }, { ziel: null }] });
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
      for (const st of plan) { m[st.nehmer].hp += st.x; m[st.geber].hp -= st.x; if (st.x < 1) schlecht++; }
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
