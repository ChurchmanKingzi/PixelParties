'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Light Brigade Conference"
//  Spell (Area, Support Magic Lv1) — PP DRF
//
//  „Both players may once per turn redistribute the HP of all targets they control however they want. A target cannot have less than 1 or more than their max HP afterwards."
//
//  ── Aktivierung (Area-Effekt, wie Slippery Ice) ───────────────────────
//  `areaEffect: true`: im EIGENEN Zug (Main Phase) klickt der Spieler die Area an (`activateAreaEffect`); die Engine sperrt „einmal pro Zug und Spieler" (`area-effect:<Name>:<pi>`). Jeder der beiden Spieler
//  darf — die Area kann bei einem von beiden liegen. `onAreaEffect` liefert `false`, solange NICHTS umverteilt wurde: dann gibt die Engine die Sperre wieder frei (Abbrechen kostet nichts).
//
//  ── Modus (Mensch) ─────────────────────────────────────────────────────
//  Schleife aus Zielwahlen, so oft der Spieler will:
//   1. Zielwahl „Schaden abgeben": ein eigenes Ziel (Held ODER Creature, auch Creatures auf fremder Brettseite, die der Spieler kontrolliert) mit fehlenden HP. Vor der ersten Verschiebung abbrechbar
//      (nichts passiert, Sperre bleibt frei); danach beendet der Knopf „Done" die Aktivierung.
//   2. Zielwahl „Schaden aufnehmen": ein ANDERES eigenes Ziel mit mehr als 1 HP (Zurück = abbrechen → Schritt 1).
//   3. Regler (optionPicker `renderAs: 'slider'`, wie Inheritance Ceremony): wie viel Schaden von A auf B wandert — höchstens A's fehlende HP, und B behält mindestens 1 HP.
//  Der Held/die Creature A wird um den Betrag GEHEILT (HP +x, höchstens Max), B verliert x HP (mindestens 1 bleibt): das ist ein Umbuchen von HP, weder Schaden noch Heilung (keine Schadens-/Heil-Haken,
//  keine Reaktionen); die Summe der HP bleibt gleich. Beliebig viele Verschiebungen, auch derselbe Absender mehrfach an verschiedene Ziele. Gesperrte Ziele (Creature „unaffected", Held unter
//  Fremdkontrolle mit HP-Kosten-Schutz) sind keine Ziele. Alice-geteilte Zonen: JEDE Instanz ist ein eigenes Ziel mit eigenen HP (Schlüssel `<Platz>~<Instanz>`); wählt der Spieler einen
//  Platz mit mehreren zulässigen Kopien, fragt die Instanzwahl der Engine (`instancePick`) nur unter den zulässigen.
//
//  ── CPU ──────────────────────────────────────────────────────────────────
//  Keine Prompts, endlicher Plan (`cpuPlan`): höchstens `CPU_MAX_SCHRITTE` Verschiebungen, jede senkt eine konvexe Kostenfunktion (Held ×3, Creature ×1; Kosten = (fehlende HP / Max)²) um mindestens
//  `CPU_MIN_GEWINN` — es gibt also keine Kreise und keine Endlosschleife. `canActivateAreaEffect` ist für die CPU nur wahr, wenn der Plan etwas tut (derselbe Plan führt aus), und je Zug wird nur EIN Versuch
//  gezählt (`gs._lbcCpuVersuch`), selbst wenn die Ausführung scheitert.
//
//  ── Bild ───────────────────────────────────────────────────────────────
//  Je Verschiebung `play_lbc_transfer` `{ from, to, amount }` (Client `app-fx-123.jsx`): grüne Heil-Kugeln fliegen vom Ziel, das HP verliert (`from`), zum Ziel, das HP bekommt (`to`); über `from`
//  steht ein rotes „−X", über `to` ein grünes „+X". Die HP werden gebucht, wenn die Kugeln landen. Areahintergrund: `LightBrigadeConferenceOverlay` (app-areas.jsx).
// ═══════════════════════════════════════════

const { ownSupportCreatures } = require('./_deepsea-shared');
const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Light Brigade Conference';
const FLUG_MS = 600;        // spiegelt PP_FX123.LAND_MS: die Kugeln landen, dann werden die HP gebucht
const NACH_MS = 700;        // Rest der Animation (+X / −X steigen auf)
const MAX_SCHLEIFEN = 200;  // Notbremse der Mensch-Schleife (der Spieler beendet sie selbst)
const CPU_MAX_SCHRITTE = 6;
const CPU_MIN_GEWINN = 0.01;

/** Alle Ziele (Helden + Creatures), die `pi` kontrolliert und die HP haben. */
function sammleZiele(engine, pi) {
  const out = [];
  for (const h of engine.heroesControlledBy(pi)) {
    const hero = h.hero;
    if (!hero?.name || !(hero.hp > 0) || !(hero.maxHp > 0)) continue;
    out.push({ key: `hero-${h.physOwner}-${h.heroIdx}`, art: 'hero', seite: h.physOwner, heroIdx: h.heroIdx, slot: -1, obj: hero, name: hero.name, hp: hero.hp, max: hero.maxHp, gewicht: 3 });
  }
  const db = engine._getCardDB();
  for (const inst of ownSupportCreatures(engine, pi)) {
    if (inst.counters?._heldKreatur) continue;                         // der Held-als-Kreatur-Überzug zählt als Held (oben)
    const cd = engine.getEffectiveCardData(inst) || db[inst.name];
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    const max = inst.counters?.maxHp ?? cd.hp ?? 0;
    if (!(max > 0)) continue;
    if (engine.isOmniImmune(inst, { name: CARD_NAME, owner: pi }, { source: { name: CARD_NAME, owner: pi }, sourceOwner: pi })) continue;   // „unaffected by all effects"
    const hp = inst.counters?.currentHp ?? max;
    if (!(hp > 0)) continue;
    const seite = engine.physicalSide(inst);
    const platz = `equip-${seite}-${inst.heroIdx}-${inst.zoneSlot}`;
    out.push({ key: platz, slotKey: platz, art: 'creature', seite, heroIdx: inst.heroIdx, slot: inst.zoneSlot, obj: inst, name: inst.name, hp, max, gewicht: 1 });
  }
  // Alice (geteilte Zonen): mehrere Creatures teilen sich einen Platz und haben je EIGENE HP — jede Instanz ist ein eigenes Ziel (Schlüssel `<Platz>~<Instanz>`)
  const proPlatz = {};
  for (const t of out) if (t.art === 'creature') proPlatz[t.slotKey] = (proPlatz[t.slotKey] || 0) + 1;
  for (const t of out) if (t.art === 'creature' && proPlatz[t.slotKey] > 1) t.key = `${t.slotKey}~${t.obj.id}`;
  for (const t of out) if (t.art === 'hero') t.slotKey = t.key;
  return out;
}
/** Absender-Kandidaten: fehlende HP und ein anderes Ziel, das HP abgeben kann (mehr als 1). */
const absender = (ziele) => ziele.filter(a => a.hp < a.max && ziele.some(b => b !== a && b.hp > 1));
const empfaenger = (ziele, a) => ziele.filter(b => b !== a && b.hp > 1);
const maxBetrag = (a, b) => Math.max(0, Math.min(a.max - a.hp, b.hp - 1));
const gibtEsEinenZug = (ziele) => absender(ziele).some(a => empfaenger(ziele, a).some(b => maxBetrag(a, b) > 0));

/** CPU-Plan: Liste { a, b, x } (a bekommt x HP, b verliert x). Endlich: konvexe Kosten, je Schritt echter Gewinn, höchstens `CPU_MAX_SCHRITTE`. */
function cpuPlan(engine, pi) {
  const z = sammleZiele(engine, pi).map(t => ({ ...t }));          // Arbeitskopien: der Plan ändert nur sie
  const kosten = (t, hp) => t.gewicht * Math.pow((t.max - hp) / t.max, 2);
  const plan = [];
  for (let n = 0; n < CPU_MAX_SCHRITTE; n++) {
    let best = null;
    for (const a of z) {
      if (a.hp >= a.max) continue;
      for (const b of z) {
        if (a === b || b.hp <= 1) continue;
        const xmax = maxBetrag(a, b);
        if (xmax <= 0) continue;
        // Optimum von f(x) = ga·((ma − x)/Ma)² + gb·((mb + x)/Mb)² (ma/mb = fehlende HP), auf ganze Zahlen im Bereich gerundet
        const ma = a.max - a.hp, mb = b.max - b.hp, ka = a.gewicht / (a.max * a.max), kb = b.gewicht / (b.max * b.max);
        const xopt = (ka * ma - kb * mb) / (ka + kb);
        const x = Math.max(1, Math.min(xmax, Math.round(xopt)));
        if (!(xopt >= 0.5)) continue;
        const gewinn = kosten(a, a.hp) + kosten(b, b.hp) - kosten(a, a.hp + x) - kosten(b, b.hp - x);
        if (gewinn > CPU_MIN_GEWINN && (!best || gewinn > best.gewinn)) best = { a, b, x, gewinn };
      }
    }
    if (!best) break;
    best.a.hp += best.x; best.b.hp -= best.x;   // engine-direkt-ok: Arbeitskopien des Plans (`{ ...t }`), kein Spielzustand
    plan.push({ a: best.a.key, b: best.b.key, x: best.x });
  }
  return plan;
}

/** Bucht EINE Verschiebung: `a` bekommt x HP, `b` verliert x HP (mindestens 1 bleibt). true = gebucht. */
async function verschiebe(engine, pi, a, b, x) {
  const ziele = sammleZiele(engine, pi);
  const A = ziele.find(t => t.key === a.key), B = ziele.find(t => t.key === b.key);   // Zustand frisch lesen (zwischen Frage und Antwort kann sich etwas geändert haben)
  if (!A || !B || A === B) return false;
  x = Math.min(Math.floor(x), maxBetrag(A, B));
  if (!(x > 0)) return false;
  // Tore: Creature „unaffected"/Schutzfenster, Held unter Fremdkontrolle mit HP-Kosten-Schutz (verliert HP)
  for (const t of [A, B]) {
    if (t.art === 'creature' && await engine.kreaturWertGesperrt(t.obj, { name: CARD_NAME, owner: pi }, { sourceOwner: pi, ohneFenster: true })) return false;
  }
  if (B.art === 'hero' && engine.heldHpKostenGesperrt(B.obj, pi, CARD_NAME)) return false;
  engine._broadcastEvent('play_lbc_transfer', {
    from: { owner: B.seite, heroIdx: B.heroIdx, zoneSlot: B.slot }, to: { owner: A.seite, heroIdx: A.heroIdx, zoneSlot: A.slot }, amount: x,
  });
  await engine._delay(FLUG_MS);
  // erneut prüfen: während der Animation kann nichts passieren, aber die Hooks der Engine laufen im Takt
  const A2 = sammleZiele(engine, pi).find(t => t.key === A.key), B2 = sammleZiele(engine, pi).find(t => t.key === B.key);
  if (!A2 || !B2) return false;
  const x2 = Math.min(x, maxBetrag(A2, B2));
  if (!(x2 > 0)) return false;
  setzeHp(engine, pi, B2, B2.hp - x2);
  setzeHp(engine, pi, A2, A2.hp + x2);
  engine.log('light_brigade_conference', { player: engine.gs.players[pi]?.username, from: B2.name, to: A2.name, amount: x2 });
  engine.sync();
  await engine._delay(NACH_MS);
  return true;
}
function setzeHp(engine, pi, t, hp) {
  if (t.art === 'hero') engine.actionHeroHpKosten(t.obj, { hp }, { zahler: pi, quelle: CARD_NAME });
  else t.obj.counters.currentHp = hp;   // engine-direkt-ok: Umbuchen von HP ohne Schaden/Heilung; Tor war `kreaturWertGesperrt` in `verschiebe`
}

/** Zielwahl-Einträge: EIN Eintrag je Platz (der Client kennt nur Plätze); `_stapelFest` — die Kopie wählt `waehleKopie`, nicht die allgemeine Rückfrage der Engine (die auch unzulässige Kopien anböte). */
function zielEintraege(liste) {
  const gruppen = new Map();
  for (const t of liste) { if (!gruppen.has(t.slotKey)) gruppen.set(t.slotKey, []); gruppen.get(t.slotKey).push(t); }
  return [...gruppen.entries()].map(([id, g]) => {
    const t = g[0];
    return t.art === 'hero'
      ? { id, type: 'hero', owner: t.seite, heroIdx: t.heroIdx, cardName: t.name }
      : { id, type: 'equip', owner: t.seite, heroIdx: t.heroIdx, slotIdx: t.slot, cardName: t.name, cardInstance: t.obj, _cardInstance: t.obj, _stapelFest: true };
  });
}
/** Aus den zulässigen Zielen eines gewählten PLATZES das gemeinte: eine Kopie → sie; mehrere (Alice-geteilte Zone) → die Instanzwahl der Engine, beschränkt auf die zulässigen Kopien. */
async function waehleKopie(engine, pi, liste, platzId) {
  const g = liste.filter(t => t.slotKey === platzId);
  if (g.length <= 1) return g[0] || null;
  const alice = require('./_alice-shared');
  const antwort = await engine.promptGeneric(pi, {
    type: 'instancePick', title: g[0].name, description: 'This zone is shared — choose which copy you mean.',
    instances: g.map(t => alice.describeInstance(engine, t.obj)), cancellable: false,
  });
  return g.find(t => t.obj.id === antwort?.instId) || g[g.length - 1];
}

module.exports = {
  activeIn: ['hand', 'area'],
  areaEffect: true,
  // Der Aktivierungs-Check ist für die CPU nur wahr, wenn ihr Plan etwas bewegt: immer aktivieren ist dann strikt richtig.
  cpuMeta: { alwaysCommit: true },

  canActivateAreaEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx._activator ?? engine.gs.activePlayer;
    if (pi == null || pi < 0) return false;
    if (engine.isCpuPlayer(pi)) {
      if (engine.gs._lbcCpuVersuch === `${engine.gs.turn}:${pi}`) return false;   // je Zug nur EIN Versuch der CPU (kein Wiederholen, selbst wenn die Ausführung scheitert)
      return cpuPlan(engine, pi).length > 0;
    }
    return gibtEsEinenZug(sammleZiele(engine, pi));
  },

  async onAreaEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx._activator ?? gs.activePlayer;
    if (pi == null || pi < 0 || !gs.players[pi]) return false;
    let bewegt = 0;

    // ── CPU: fester, endlicher Plan ──
    if (engine.isCpuPlayer(pi)) {
      gs._lbcCpuVersuch = `${gs.turn}:${pi}`;
      for (const s of cpuPlan(engine, pi)) {
        const z = sammleZiele(engine, pi);
        const a = z.find(t => t.key === s.a), b = z.find(t => t.key === s.b);
        if (a && b && await verschiebe(engine, pi, a, b, s.x)) bewegt++;
      }
      return bewegt > 0;
    }

    // ── Mensch: Modus aus Zielwahlen ──
    for (let lauf = 0; lauf < MAX_SCHLEIFEN; lauf++) {
      const ziele = sammleZiele(engine, pi);
      const kandidaten = absender(ziele).filter(a => empfaenger(ziele, a).some(b => maxBetrag(a, b) > 0));
      if (!kandidaten.length) break;
      const ids = await engine.promptEffectTarget(pi, zielEintraege(kandidaten), {
        maxTotal: 1, title: CARD_NAME, greenSelect: true,
        ...(bewegt > 0 ? { minRequired: 0, alwaysConfirmable: true, cancellable: false, confirmLabel: '✅ Done' } : { minRequired: 1, cancellable: true, confirmLabel: '🕊️ Choose' }),
        description: bewegt > 0
          ? `Choose another Hero or Creature to take damage OFF (${bewegt} move${bewegt === 1 ? '' : 's'} so far) — or press Done.`
          : 'Choose a Hero or Creature you control to take damage OFF (heal it by moving its damage to another target).',
      });
      if (ids == null) break;                                       // Abbruch (nur vor der ersten Verschiebung möglich)
      const id = Array.isArray(ids) ? ids[0] : null;
      if (!id) break;                                               // „Done"
      const A = await waehleKopie(engine, pi, kandidaten, id);
      if (!A) continue;
      const mitDem = empfaenger(ziele, A).filter(b => maxBetrag(A, b) > 0);
      const ids2 = await engine.promptEffectTarget(pi, zielEintraege(mitDem), {
        maxTotal: 1, minRequired: 1, title: CARD_NAME, cancellable: true, greenSelect: true, confirmLabel: '🕊️ Move damage here',
        description: `Choose another target that takes over ${A.name}'s damage (${A.hp}/${A.max} HP). It keeps at least 1 HP.`,
      });
      const id2 = Array.isArray(ids2) ? ids2[0] : null;
      if (!id2) continue;                                           // Zurück: zur Absenderwahl
      const B = await waehleKopie(engine, pi, mitDem, id2);
      if (!B) continue;
      const mx = maxBetrag(A, B);
      if (!(mx > 0)) continue;
      const optionen = [];
      for (let n = 1; n <= Math.min(mx, 2000); n++) optionen.push({ id: String(n), label: `${n} HP` });
      const wahl = await engine.promptGeneric(pi, {
        type: 'optionPicker',
        title: CARD_NAME,
        _lbcPhase: 'amount',
        description: `Move damage from ${A.name} (${A.hp}/${A.max}) to ${B.name} (${B.hp}/${B.max}): ${A.name} gains HP, ${B.name} loses the same amount (max ${mx}).`,
        renderAs: 'slider', sliderMin: 1, sliderMax: mx, sliderDefault: mx, sliderUnit: 'HP',
        // Beide Ziele mit ihren HP vorher → nachher, live mit dem Regler (Client `SliderVergleich`): links bekommt HP, rechts verliert sie
        sliderVergleich: { links: { name: A.name, hp: A.hp, max: A.max, richtung: 1 }, rechts: { name: B.name, hp: B.hp, max: B.max, richtung: -1 } },
        confirmLabel: '🕊️ Move!', cancelLabel: 'Back', cancellable: true,
        options: optionen,
      });
      if (!wahl || wahl.cancelled || !wahl.optionId) continue;      // Zurück: zur Absenderwahl
      const betrag = Math.max(1, Math.min(mx, parseInt(wahl.optionId, 10) || 0));
      if (await verschiebe(engine, pi, A, B, betrag)) bewegt++;
    }
    return bewegt > 0;   // false = nichts umverteilt → die Sperre „einmal pro Zug" wird zurückgegeben
  },

  /** CPU-Antwort auf den Regler (nur falls der Plan je über Prompts liefe): so viel wie möglich. */
  cpuResponse(engine, kind, payload) {
    if (kind === 'generic' && payload?.title === CARD_NAME && payload._lbcPhase === 'amount') return { optionId: String(payload.sliderMax) };
    return undefined;
  },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      await ctx._engine.placeArea(ctx.cardOwner, ctx.card);
    },
  },

  // Für Tests und Werkzeuge
  _intern: { sammleZiele, cpuPlan, maxBetrag, absender, empfaenger, gibtEsEinenZug },
};
