'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Light Brigade Conference"
//  Spell (Area, Support Magic Lv1) — PP DRF
//
//  „Both players may once per turn redistribute the HP of all targets they control however they want. A target cannot have less than 1 or more than their max HP afterwards."
//
//  ── Aktivierung (Area-Effekt, wie Slippery Ice) ───────────────────────
//  `areaEffect: true`: im EIGENEN Zug (Main Phase) klickt der Spieler die Area an (`activateAreaEffect`); die Engine sperrt „einmal pro Zug, Spieler und Area-Karte" (`area-effect:<Name>:<pi>:<Instanz>`). Jeder der beiden Spieler
//  darf — die Area kann bei einem von beiden liegen. `onAreaEffect` liefert `false`, solange NICHTS umverteilt wurde: dann gibt die Engine die Sperre wieder frei (Abbrechen kostet nichts).
//
//  ── Modus (Mensch) ─────────────────────────────────────────────────────
//  Bewegt werden die verbleibenden HP (nicht „Schaden"): Schleife aus Zielwahlen, so oft der Spieler will:
//   1. Zielwahl „HP abgeben" (Geber): ein eigenes Ziel (Held ODER Creature, auch Creatures auf fremder Brettseite, die der Spieler kontrolliert) mit mehr als 1 HP, solange ein anderes Ziel HP aufnehmen
//      kann. Knopf „This one" bestätigt; „Cancel" (vor der ersten Verschiebung: nichts passiert, die Sperre bleibt frei) bzw. „Done" (danach: beendet die Aktivierung, die Sperre bleibt belegt).
//   2. Zielwahl „HP aufnehmen" (Nehmer): ein ANDERES eigenes Ziel mit fehlenden HP („← Back" = zurück zu Schritt 1).
//   3. Regler (optionPicker `renderAs: 'slider'`, wie Inheritance Ceremony), links der Geber, rechts der Nehmer mit HP vorher → nachher (live): wie viele HP wandern — höchstens so viele, dass der Geber
//      mindestens 1 HP behält und der Nehmer sein Maximum nicht überschreitet.
//  Das ist ein Umbuchen von HP, weder Schaden noch Heilung (keine Schadens-/Heil-Haken, keine Reaktionen); die Summe der HP bleibt gleich. Beliebig viele Verschiebungen, auch derselbe Geber mehrfach
//  an verschiedene Nehmer. Gesperrte Ziele (Creature „unaffected", Held unter Fremdkontrolle mit HP-Kosten-Schutz, Held mit Anti Magic/Resistance) sind keine Ziele. Alice-geteilte Zonen: JEDE Instanz ist ein eigenes Ziel mit
//  eigenen HP (Schlüssel `<Platz>~<Instanz>`); wählt der Spieler einen Platz mit mehreren zulässigen Kopien, fragt die Instanzwahl der Engine (`instancePick`) nur unter den zulässigen.
//
//  ── CPU ──────────────────────────────────────────────────────────────────
//  Keine Prompts, endlicher Plan (`cpuPlan`): höchstens `CPU_MAX_SCHRITTE` Verschiebungen, jede senkt eine konvexe Kostenfunktion (Held ×3, Creature ×1; Kosten = (fehlende HP / Max)²) um mindestens
//  `CPU_MIN_GEWINN` — es gibt also keine Kreise und keine Endlosschleife. `canActivateAreaEffect` ist für die CPU nur wahr, wenn der Plan etwas tut (derselbe Plan führt aus), und je Zug wird nur EIN Versuch
//  gezählt (`gs._lbcCpuVersuch`), selbst wenn die Ausführung scheitert.
//
//  ── Bild ───────────────────────────────────────────────────────────────
//  Je Verschiebung `play_lbc_transfer` `{ from, to, amount }` (Client `app-fx-123.jsx`): grüne Heil-Kugeln fliegen vom Geber (`from`, HP −X) zum Nehmer (`to`, HP +X); über `from`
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
    if (engine.heldIstVonAreasAusgenommen(h.physOwner, h.heroIdx)) continue;   // Diver Helmet: „unaffected by Areas" — weder Geber noch Nehmer
    if (engine.heldHpKostenGesperrt(hero, pi, CARD_NAME)) continue;                             // Golden Apple: „unaffected by your other cards" — weder Geber noch Nehmer
    // „immune to Spells" (Anti Magic, Black-Thorn Dragon) und Resistance gelten auch für die eigene Area (Entscheidung 53): was sie an diesem Hero bewirken würde, verpufft
    if (engine._isHeroSpellProtected(hero, CARD_NAME) || engine.heldWirkungWuerdeAbprallen(h.physOwner, h.heroIdx, { sourceOwner: pi, source: CARD_NAME })) continue;
    out.push({ key: `hero-${h.physOwner}-${h.heroIdx}`, art: 'hero', seite: h.physOwner, heroIdx: h.heroIdx, slot: -1, obj: hero, name: hero.name, hp: hero.hp, max: hero.maxHp, gewicht: 3 });
  }
  const db = engine._getCardDB();
  for (const inst of ownSupportCreatures(engine, pi)) {
    if (engine.karteIstVonAreasAusgenommen(inst)) continue;            // Diver Helmet: auch die Karten in seinen Support Zones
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
/** Geber-Kandidaten: Ziele mit mehr als 1 HP, solange ein anderes Ziel HP aufnehmen kann (fehlende HP). */
const geber = (ziele) => ziele.filter(g => g.hp > 1 && ziele.some(n => n !== g && n.hp < n.max));
/** Nehmer-Kandidaten für einen Geber: andere Ziele mit fehlenden HP. */
const nehmer = (ziele, g) => ziele.filter(n => n !== g && n.hp < n.max);
/** Wie viele HP wandern dürfen: der Geber behält mindestens 1, der Nehmer kommt höchstens auf sein Maximum. */
const maxBetrag = (g, n) => Math.max(0, Math.min(g.hp - 1, n.max - n.hp));
const gibtEsEinenZug = (ziele) => geber(ziele).some(g => nehmer(ziele, g).some(n => maxBetrag(g, n) > 0));

/** CPU-Plan: Liste { geber, nehmer, x } (der Geber verliert x HP, der Nehmer bekommt x). Endlich: konvexe Kosten, je Schritt echter Gewinn, höchstens `CPU_MAX_SCHRITTE`. */
function cpuPlan(engine, pi) {
  const z = sammleZiele(engine, pi).map(t => ({ ...t }));          // Arbeitskopien: der Plan ändert nur sie
  const kosten = (t, hp) => t.gewicht * Math.pow((t.max - hp) / t.max, 2);
  const plan = [];
  for (let n = 0; n < CPU_MAX_SCHRITTE; n++) {
    let best = null;
    for (const a of z) {                                            // a = Nehmer (bekommt HP)
      if (a.hp >= a.max) continue;
      for (const b of z) {                                          // b = Geber (verliert HP)
        if (a === b || b.hp <= 1) continue;
        const xmax = maxBetrag(b, a);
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
    plan.push({ geber: best.b.key, nehmer: best.a.key, x: best.x });
  }
  return plan;
}

/** Bucht EINE Verschiebung: `g` (Geber) verliert x HP (mindestens 1 bleibt), `n` (Nehmer) bekommt x (höchstens Max). true = gebucht. */
async function verschiebe(engine, pi, g, n, x) {
  const ziele = sammleZiele(engine, pi);
  const G = ziele.find(t => t.key === g.key), N = ziele.find(t => t.key === n.key);   // Zustand frisch lesen (zwischen Frage und Antwort kann sich etwas geändert haben)
  if (!G || !N || G === N) return false;
  x = Math.min(Math.floor(x), maxBetrag(G, N));
  if (!(x > 0)) return false;
  // Tore: Creature „unaffected"/Schutzfenster, Held unter Fremdkontrolle mit HP-Kosten-Schutz (der Geber verliert HP)
  for (const t of [G, N]) {
    if (t.art === 'creature' && await engine.kreaturWertGesperrt(t.obj, { name: CARD_NAME, owner: pi }, { sourceOwner: pi, ohneFenster: true })) return false;
  }
  if (G.art === 'hero' && engine.heldHpKostenGesperrt(G.obj, pi, CARD_NAME)) return false;
  // Energy Aura („Negate the next time the Hero … would be affected by a Spell"): sie fängt die Verschiebung ab und ist verbraucht (gezählt wie eine Verschiebung: die Area ist benutzt)
  for (const t of [G, N]) if (t.art === 'hero' && await engine.spellSchildFaengtAb(t.obj, CARD_NAME)) return true;
  engine._broadcastEvent('play_lbc_transfer', {
    from: { owner: G.seite, heroIdx: G.heroIdx, zoneSlot: G.slot }, to: { owner: N.seite, heroIdx: N.heroIdx, zoneSlot: N.slot }, amount: x,
  });
  await engine._delay(FLUG_MS);
  // erneut prüfen: die Hooks der Engine laufen im Takt
  const z2 = sammleZiele(engine, pi), G2 = z2.find(t => t.key === G.key), N2 = z2.find(t => t.key === N.key);
  if (!G2 || !N2) return false;
  const x2 = Math.min(x, maxBetrag(G2, N2));
  if (!(x2 > 0)) return false;
  setzeHp(engine, pi, G2, G2.hp - x2);
  setzeHp(engine, pi, N2, N2.hp + x2);
  engine.log('light_brigade_conference', { player: engine.gs.players[pi]?.username, from: G2.name, to: N2.name, amount: x2 });
  engine.sync();
  await engine._delay(NACH_MS);
  return true;
}
function setzeHp(engine, pi, t, hp) {
  if (t.art === 'hero') engine.actionHeroHpKosten(t.obj, { hp }, { zahler: pi, quelle: CARD_NAME });
  else {
    const max = t.obj.counters.maxHp ?? engine._getCardDB()[t.obj.name]?.hp ?? 0, vor = t.obj.counters.currentHp ?? max;
    t.obj.counters.currentHp = hp;   // engine-direkt-ok: Umbuchen von HP ohne Schaden/Heilung; Tor war `kreaturWertGesperrt` in `verschiebe`
    engine._kreaturHpZuwachs(t.obj, vor, max);   // „healed or increased" (Mut-Ant King's Egg)
  }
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

    // ── CPU: fester, endlicher Plan (auch für den Rest, wenn ein Mensch mittendrin geht) ──
    const cpuSpielt = async () => {
      gs._lbcCpuVersuch = `${gs.turn}:${pi}`;
      for (const st of cpuPlan(engine, pi)) {
        const z = sammleZiele(engine, pi);
        const g = z.find(t => t.key === st.geber), n = z.find(t => t.key === st.nehmer);
        if (g && n && await verschiebe(engine, pi, g, n, st.x)) bewegt++;
      }
      return bewegt > 0;
    };
    if (engine.isCpuPlayer(pi)) return cpuSpielt();

    // ── Mensch: Modus aus Zielwahlen ──
    for (let lauf = 0; lauf < MAX_SCHLEIFEN; lauf++) {
      const ziele = sammleZiele(engine, pi);
      const kandidaten = geber(ziele).filter(g => nehmer(ziele, g).some(n => maxBetrag(g, n) > 0));
      if (!kandidaten.length) break;
      // 1. Geber: „This one" wählt das Ziel; der Knopf „Cancel" (vor der ersten Verschiebung: nichts passiert, Sperre bleibt frei) bzw. „Done" (danach: beendet die Aktivierung) schließt die Schleife.
      const ids = await engine.promptEffectTarget(pi, zielEintraege(kandidaten), {
        maxTotal: 1, minRequired: 1, title: CARD_NAME, greenSelect: true, confirmLabel: 'This one', cancellable: true, cancelLabel: bewegt > 0 ? '✅ Done' : 'Cancel',
        description: bewegt > 0
          ? `Choose the next Hero or Creature to take HP FROM (${bewegt} move${bewegt === 1 ? '' : 's'} so far) — or press Done to finish.`
          : 'Choose a Hero or Creature you control to take HP FROM. (It keeps at least 1 HP.)',
      });
      if (engine.isCpuPlayer(pi)) return cpuSpielt();               // der Spieler ist gegangen: seine Frage hat die CPU blind beantwortet, sie gilt nicht
      if (ids == null) break;                                       // Cancel (nichts bewegt) oder Done
      const id = Array.isArray(ids) ? ids[0] : null;
      if (!id) break;
      const G = await waehleKopie(engine, pi, kandidaten, id);
      if (!G) continue;
      const mitDem = nehmer(ziele, G).filter(n => maxBetrag(G, n) > 0);
      // 2. Nehmer: ein anderes Ziel mit fehlenden HP (Zurück = zur Geberwahl)
      const ids2 = await engine.promptEffectTarget(pi, zielEintraege(mitDem), {
        maxTotal: 1, minRequired: 1, title: CARD_NAME, cancellable: true, cancelLabel: '← Back', greenSelect: true, confirmLabel: 'This one',
        description: `Choose the target that receives HP from ${G.name} (${G.hp}/${G.max} HP). It cannot go above its max HP.`,
      });
      if (engine.isCpuPlayer(pi)) return cpuSpielt();
      const id2 = Array.isArray(ids2) ? ids2[0] : null;
      if (!id2) continue;                                           // Zurück: zur Geberwahl
      const N = await waehleKopie(engine, pi, mitDem, id2);
      if (!N) continue;
      const mx = maxBetrag(G, N);
      if (!(mx > 0)) continue;
      const optionen = [];
      for (let k = 1; k <= Math.min(mx, 2000); k++) optionen.push({ id: String(k), label: `${k} HP` });
      const wahl = await engine.promptGeneric(pi, {
        type: 'optionPicker',
        title: CARD_NAME,
        _lbcPhase: 'amount',
        description: `Move HP from ${G.name} (${G.hp}/${G.max}) to ${N.name} (${N.hp}/${N.max}): ${G.name} loses, ${N.name} gains the same amount (max ${mx}).`,
        renderAs: 'slider', sliderMin: 1, sliderMax: mx, sliderDefault: mx, sliderUnit: 'HP',
        // Beide Ziele mit ihren HP vorher → nachher, live mit dem Regler (Client `SliderVergleich`): links (Geber) verliert HP, rechts (Nehmer) bekommt sie
        sliderVergleich: { links: { name: G.name, hp: G.hp, max: G.max, richtung: -1 }, rechts: { name: N.name, hp: N.hp, max: N.max, richtung: 1 } },
        confirmLabel: '🕊️ Move!', cancelLabel: 'Back', cancellable: true,
        options: optionen,
      });
      if (engine.isCpuPlayer(pi)) return cpuSpielt();
      if (!wahl || wahl.cancelled || !wahl.optionId) continue;      // Zurück: zur Geberwahl
      const betrag = Math.max(1, Math.min(mx, parseInt(wahl.optionId, 10) || 0));
      if (await verschiebe(engine, pi, G, N, betrag)) bewegt++;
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
  _intern: { sammleZiele, cpuPlan, maxBetrag, geber, nehmer, gibtEsEinenZug },
};
