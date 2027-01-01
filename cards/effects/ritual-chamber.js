'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Ritual Chamber"
//  Spell (Area, Decay Magic Lv1) — PP MBS1
//
//  „Whenever a target is defeated, place 1 Sacrifice Counter on this card. Either player may once per turn remove a number of Sacrifice Counters from this card to activate one of these effects:
//   1: Deal 50 damage to all targets you control.
//   3: Choose a Creature from your discard pile and add it to your hand.
//   5: Place a level 3 or lower Creature from your discard pile into the free Support Zone of any Hero you control."
//
//  ── Zählen ─────────────────────────────────────────────────────────────
//  `onTargetsDefeated` (Sammel-Hook: Kreaturen UND Helden) meldet die in EINEM Vorgang besiegten Ziele; JEDES besiegte Ziel (beide Seiten) legt 1 Opfermarker (`counters.sacrifice`). Ziele, deren Kontrolleur
//  von Areas ausgenommen ist (Shipwrecked / Diver Helmet, W82), zählen nicht. Mehrere Ritual Chambers zählen je für sich. Der Stand steht als Abzeichen am Area-Feld (`areaBadge`, beide Seiten sichtbar).
//
//  ── Aktivieren (Area-Effekt, wie Slippery Ice / Light Brigade Conference) ───────────
//  `areaEffect: true`: im EIGENEN Zug (Main Phase) klickt der Spieler die Area an; die Engine sperrt „einmal pro Zug, Spieler und Area-Karte" (`area-effect:<Name>:<pi>:<Instanz>`), auch wenn die Area bei dem anderen liegt.
//  Der Spieler wählt unter den JE GERADE möglichen Stufen (Marker reichen UND der Effekt hätte ein Ziel):
//   1 — „Blood Cuts": 50 Schaden (Typ `other`, Quelle = die Area, Kontrolle = der Aktivierende) an ALLEN Zielen, die er kontrolliert (Helden und Kreaturen, Flächenschlag über `dealDamageToTargets`:
//       Reaktionen, Brett-Wächter, Tode am Ende). Ziele, die von Areas ausgenommen sind, trifft es nicht. Bild: blutige Schnitte auf jedem getroffenen Ziel (`ritual_cuts`).
//   3 — Kreatur aus der EIGENEN Ablage auf die Hand (Galerie; Such-Sperre/Hand-Sperre: kein Angebot).
//   5 — Kreatur mit Level ≤ 3 aus der eigenen Ablage in eine freie Support Zone EINES Helden, den er kontrolliert (auch handlungsunfähig oder tot), PLATZIEREN (`actionPlaceCreature`, Quelle Ablage — kein Beschwören im Sinne von Kosten
//       und Heldenstufe, aber „place = Beschwörung" für Hooks, Spielgestalter 15.12.2026). Bild: Blutritual auf der Zone (`ritual_blood_summon`), dann steigt die Kreatur herauf.
//  Die Marker werden erst NACH der letzten abbrechbaren Wahl bezahlt (Abbrechen kostet nichts, die Sperre bleibt frei). Es werden genau 1/3/5 Marker entfernt, nicht „bis zu".
//
//  ── CPU ─────────────────────────────────────────────────────────────────
//  Die CPU nimmt 5 vor 3; Stufe 1 (Schaden an den EIGENEN Zielen) wählt sie nie. `canActivateAreaEffect` ist für die CPU nur wahr, wenn 3 oder 5 möglich ist (kein Leerlauf).
//
//  ── Bild ───────────────────────────────────────────────────────────────
//  Hintergrund der Area: `RitualChamberOverlay` (app-areas.jsx): Kellerraum, Fackeln, blutiges Pentagramm mit Kerzen. Zonen-Animationen `ritual_counter` (Blutstropfen + „+1" am Area-Feld), `ritual_cuts`,
//  `ritual_blood_summon` (public/app-fx-124.jsx).
// ═══════════════════════════════════════════

const { isPileCreature } = require('./_hooks');
const { ablageAusgangGesperrt } = require('./_pfad-shared');
const { skipIfSearchBlocked, searchBlocked } = require('./_search-shared');

const CARD_NAME = 'Ritual Chamber';
const KEY = 'sacrifice';
const SCHADEN = 50;
const STUFEN = { schnitt: 1, hand: 3, ritual: 5 };
const MAX_LEVEL = 3;
const CUTS_MS = 1300;      // spiegelt PP_FX124.CUTS_MS (app-fx-124.jsx): bis die Schnitte sitzen, dann der Schaden
const RITUAL_MS = 1500;    // spiegelt PP_FX124.RITUAL_MS: bis die Kreatur aus dem Ritual aufsteigt

const marker = (inst) => Math.max(0, Math.floor(Number(inst?.counters?.[KEY]) || 0));

// ── Ziele der Stufe 1 ─────────────────────────────────────────────────────

/** Alle Ziele (Helden + Kreaturen), die `pi` kontrolliert und die von Areas nicht ausgenommen sind. */
function eigeneZiele(engine, pi) {
  const ziele = [];
  for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(pi)) {
    if (!hero?.name || !(hero.hp > 0)) continue;
    if (engine.heldIstVonAreasAusgenommen(physOwner, heroIdx)) continue;
    ziele.push({ type: 'hero', owner: physOwner, heroIdx });
  }
  const db = engine._getCardDB();
  for (const k of (engine.cardInstances || [])) {
    if (k.zone !== 'support' || k.faceDown) continue;
    if ((k.controller ?? k.owner) !== pi) continue;
    if (k.counters?._heldKreatur) continue;   // der Held-als-Kreatur-Überzug zählt als Held (oben)
    const cd = engine.getEffectiveCardData(k) || db[k.name];
    if (!engine.isChoosableAsCreature(k, cd)) continue;   // Pollution Tokens sind keine Ziele
    if (engine.karteIstVonAreasAusgenommen(k)) continue;
    ziele.push({ type: 'creature', inst: k });
  }
  return ziele;
}

// ── Stufe 3 / 5: Kandidaten ──────────────────────────────────────────────

/** Creatures der Ablage (je Name einmal): ohne `maxLevel` zum Aufnehmen auf die Hand (jede, auch Ifrit, Brachion, Artifact Creatures), mit `maxLevel` zum Platzieren. */
function ablageKreaturen(engine, pi, maxLevel = null) {
  const ps = engine.gs.players[pi];
  const db = engine._getCardDB();
  const gesehen = new Set(), out = [];
  for (const name of (ps?.discardPile || [])) {
    if (gesehen.has(name)) continue;
    gesehen.add(name);
    const cd = db[name];
    if (!isPileCreature(cd)) continue;
    if (maxLevel != null && (cd.cardType !== 'Creature' || !engine.darfAusAblageAufsFeld(name))) continue;   // Gigantisaur, Ifrit … dürfen nur nicht aufs Feld
    if (maxLevel != null && engine.effectiveCardLevel(cd, pi, { pileSide: 'discard' }) > maxLevel) continue;   // wirksames Level (Whoolmoth, Lethe-Stempel der Ablage)
    out.push(name);
  }
  return out.sort((a, b) => a.localeCompare(b));
}

/** Freie Zonen (Held unter Kontrolle von `pi` — lebend, handlungsunfähig oder tot —, auch auf der Gegenseite; Alice-geteilte Zonen), in die `name` gelegt werden darf. */
function freieZonen(engine, pi, name) {
  return engine.beschwoerZonenFuer(pi, name, { nachKontrolle: true, auchGeloeschte: true })   // auch Zonen handlungsunfähiger und toter Helden (Spielgestalter 16.12.2026: „place“ braucht keinen lebenden Helden)
    .filter(z => engine.platzierbar(name, pi, { seite: z.owner ?? pi, heroIdx: z.heroIdx, quelle: 'discard' }));
}

const kannHand = (engine, pi) => {
  const ps = engine.gs.players[pi];
  return !!ps && !ablageAusgangGesperrt(engine, pi) && !engine.handZugangGesperrt(pi) && !searchBlocked(engine, pi, 'discard') && ablageKreaturen(engine, pi).length > 0;
};
const kannRitual = (engine, pi) => {
  const ps = engine.gs.players[pi];
  if (!ps || ps.summonLocked || ablageAusgangGesperrt(engine, pi)) return false;
  return ablageKreaturen(engine, pi, MAX_LEVEL).some(n => freieZonen(engine, pi, n).length > 0);
};
const kannSchnitt = (engine, pi) => eigeneZiele(engine, pi).length > 0;

/** Welche Stufen sind für `pi` JETZT wählbar? */
function moeglicheStufen(engine, pi, inst) {
  const n = marker(inst), out = [];
  if (n >= STUFEN.schnitt && kannSchnitt(engine, pi)) out.push(STUFEN.schnitt);
  if (n >= STUFEN.hand && kannHand(engine, pi)) out.push(STUFEN.hand);
  if (n >= STUFEN.ritual && kannRitual(engine, pi)) out.push(STUFEN.ritual);
  return out;
}

/** Marker bezahlen (erst nach der letzten abbrechbaren Wahl). */
function bezahle(inst, n) {
  inst.counters[KEY] = Math.max(0, marker(inst) - n);
}
const zeigeMarker = (engine, inst, anzahl, vorzeichen) => engine._broadcastEvent('play_zone_animation', {
  type: 'ritual_counter', owner: inst.owner, zoneType: 'area', heroIdx: -1, zoneSlot: -1, count: marker(inst), delta: vorzeichen * anzahl, duration: 1100,
});

// ── Stufe 1 ───────────────────────────────────────────────────────────────

async function stufeSchnitt(engine, pi, inst) {
  const ziele = eigeneZiele(engine, pi);
  if (ziele.length === 0) return false;
  bezahle(inst, STUFEN.schnitt);
  zeigeMarker(engine, inst, STUFEN.schnitt, -1);
  engine.sync();
  // Blutige Schnitte auf JEDEM getroffenen Ziel (eine Zonen-Animation je Ziel, leicht versetzt), danach der Schaden
  ziele.forEach((z, i) => {
    const seite = z.type === 'hero' ? z.owner : engine.physicalSide(z.inst);
    engine._broadcastEvent('play_zone_animation', {
      type: 'ritual_cuts', owner: seite, heroIdx: z.type === 'hero' ? z.heroIdx : z.inst.heroIdx, zoneSlot: z.type === 'hero' ? -1 : z.inst.zoneSlot, duration: CUTS_MS + 200, verzug: i * 90,
    });
  });
  await engine._delay(CUTS_MS * 0.55);
  const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx: -1 };
  await engine.dealDamageToTargets(quelle, eigeneZiele(engine, pi), { damage: SCHADEN, damageType: 'other', sourceName: CARD_NAME, animationType: 'none' });
  await engine.raeumeVerbrauchteSpellSchilde(CARD_NAME);   // Energy Aura: Ablage und Ziehen gleich, nicht erst am Zugende
  engine.log('ritual_chamber_cuts', { player: engine.gs.players[pi]?.username, targets: ziele.length, damage: SCHADEN });
  engine.sync();
  await engine._delay(CUTS_MS * 0.45);
  return true;
}

// ── Stufe 3 ───────────────────────────────────────────────────────────────

async function stufeHand(engine, pi, inst) {
  const liste = ablageKreaturen(engine, pi);
  if (liste.length === 0 || engine.handZugangGesperrt(pi)) return false;
  if (skipIfSearchBlocked(engine, pi, CARD_NAME, 'discard')) return false;   // Such-Sperre: Angebot entfällt
  const wahl = await engine.promptGeneric(pi, {
    type: 'cardGallery',
    searchToHand: true, searchPile: 'discard',   // Hand-Suche kennzeichnen (Such-Sperre / Hand-Sperre)
    cards: liste.map(name => ({ name, source: 'discard', count: engine.gs.players[pi].discardPile.filter(n => n === name).length })),
    title: CARD_NAME,
    description: 'Choose a Creature from your discard pile and add it to your hand.',
    confirmLabel: 'Add to Hand',
    cancellable: true,
  });
  if (!wahl || wahl.cancelled || !wahl.cardName || !engine.gs.players[pi].discardPile.includes(wahl.cardName)) return false;   // abgebrochen: nichts bezahlt
  bezahle(inst, STUFEN.hand);
  zeigeMarker(engine, inst, STUFEN.hand, -1);
  const ok = await engine.addFromPileToHand(pi, 'discard', wahl.cardName, { source: CARD_NAME });
  engine.log('ritual_chamber_hand', { player: engine.gs.players[pi]?.username, card: wahl.cardName, ok: !!ok });
  engine.sync();
  return true;
}

// ── Stufe 5 ───────────────────────────────────────────────────────────────

async function stufeRitual(engine, pi, inst) {
  const liste = ablageKreaturen(engine, pi, MAX_LEVEL).filter(n => freieZonen(engine, pi, n).length > 0);
  if (liste.length === 0) return false;
  const wahl = await engine.promptGeneric(pi, {
    type: 'cardGallery',
    cards: liste.map(name => ({ name, source: 'discard', count: engine.gs.players[pi].discardPile.filter(n => n === name).length })),
    title: CARD_NAME,
    description: `Choose a Creature (level ${MAX_LEVEL} or lower) from your discard pile to place into the free Support Zone of one of your Heroes.`,
    confirmLabel: 'Perform the Ritual',
    cancellable: true,
  });
  if (!wahl || wahl.cancelled || !wahl.cardName || !liste.includes(wahl.cardName)) return false;
  const name = wahl.cardName;
  // Zone — nach der Wahl neu bestimmen (das Brett kann sich bewegt haben)
  const zonen = freieZonen(engine, pi, name);
  if (zonen.length === 0) return false;
  let ziel = zonen[0];
  if (zonen.length > 1) {
    const z = await engine.promptGeneric(pi, {
      type: 'zonePick', title: CARD_NAME, description: `Place ${name} in which Support Zone?`, zones: zonen, cancellable: true,
    });
    if (!z || z.cancelled || z.heroIdx == null) return false;
    ziel = zonen.find(q => q.heroIdx === z.heroIdx && q.slotIdx === (z.slotIdx ?? z.zoneSlot) && (q.owner ?? pi) === (z.owner ?? q.owner ?? pi))
      || zonen.find(q => q.heroIdx === z.heroIdx && q.slotIdx === (z.slotIdx ?? z.zoneSlot));
    if (!ziel) return false;
  }
  const seite = ziel.owner ?? pi;   // Kontrolle statt Seite
  const hookExtras = await engine.platzKosten(name, seite, ziel.heroIdx, ziel.slotIdx, pi, CARD_NAME, { quelle: 'discard' });   // Pflicht-Kosten der Creature (Blue-Ice Dragon …) gelten normal
  if (!hookExtras) return false;
  bezahle(inst, STUFEN.ritual);
  zeigeMarker(engine, inst, STUFEN.ritual, -1);
  engine.sync();
  engine._broadcastEvent('play_zone_animation', { type: 'ritual_blood_summon', owner: seite, heroIdx: ziel.heroIdx, zoneSlot: ziel.slotIdx, duration: RITUAL_MS + 300 });
  await engine._delay(RITUAL_MS * 0.72);
  const res = await engine.actionPlaceCreature(name, pi, ziel.heroIdx, ziel.slotIdx, {
    source: 'discard', sourceName: CARD_NAME, hookExtras,
    ...(seite !== pi ? { heldSeite: seite } : {}),
  });
  engine.log('ritual_chamber_revive', { player: engine.gs.players[pi]?.username, card: name, heroIdx: ziel.heroIdx, slot: ziel.slotIdx, ok: !!res });
  engine.sync();
  await engine._delay(RITUAL_MS * 0.28);
  if (!res) {
    // Die Platzierung scheiterte (z. B. Sperre in letzter Sekunde): die Marker waren schon bezahlt — zurückgeben, nichts ist geschehen
    inst.counters[KEY] = marker(inst) + STUFEN.ritual;
    engine.sync();
    return false;
  }
  return true;
}

module.exports = {
  // 'hand' für das Selbstlegen; 'area' für Zähler und Aktivierung
  activeIn: ['hand', 'area'],
  areaEffect: true,
  hitsMultipleTargets: true,   // Stufe 1: „all targets you control" — Flächenschaden (Text-Wächter)
  cpuSkipProactive: true,       // beidseitig nutzbar, ohne Wertrechnung: die CPU spielt die Karte nicht von sich aus (nutzt aber eine liegende, Stufe 3/5)

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      await ctx._engine.placeArea(ctx.cardOwner, ctx.card);
    },

    /** „Whenever a target is defeated, place 1 Sacrifice Counter on this card": jedes besiegte Ziel, beide Seiten. */
    onTargetsDefeated: async (ctx) => {
      if (ctx.cardZone !== 'area') return;
      const engine = ctx._engine, gs = engine.gs;
      if (gs.result || gs._endGameLaeuft) return;
      let n = 0;
      for (const d of (ctx.defeated || [])) {
        const k = d.controller ?? d.owner;
        if (k != null && engine.spielerIstVonAreasAusgenommen(k)) continue;   // W82 (Shipwrecked)
        n++;
      }
      if (n <= 0) return;
      const inst = ctx.card;
      if (!inst.counters) inst.counters = {};
      inst.counters[KEY] = marker(inst) + n;
      engine.log('ritual_chamber_counter', { count: marker(inst), added: n });
      zeigeMarker(engine, inst, n, 1);
      engine.sync();
    },
  },

  /** Abzeichen am Area-Feld: der Stand der Opfermarker (für beide Seiten sichtbar). */
  areaBadge(engine, inst) {
    return `☠️${marker(inst)}`;
  },

  canActivateAreaEffect(ctx) {
    const engine = ctx._engine;
    const activator = ctx._activator ?? engine.gs.activePlayer;
    if (activator == null || activator < 0) return false;
    const stufen = moeglicheStufen(engine, activator, ctx.card);
    if (engine._cpuPlayerIdx === activator) return stufen.some(s => s !== STUFEN.schnitt);   // die CPU schadet sich nie selbst
    return stufen.length > 0;
  },

  async onAreaEffect(ctx) {
    const engine = ctx._engine;
    const activator = ctx._activator ?? engine.gs.activePlayer;
    if (activator == null || activator < 0) return false;
    const inst = ctx.card;
    if (!inst || inst.zone !== 'area') return false;
    const stufen = moeglicheStufen(engine, activator, inst);
    if (stufen.length === 0) return false;
    const beschr = {
      [STUFEN.schnitt]: `Deal ${SCHADEN} damage to all targets you control.`,
      [STUFEN.hand]: 'Choose a Creature from your discard pile and add it to your hand.',
      [STUFEN.ritual]: `Place a level ${MAX_LEVEL} or lower Creature from your discard pile into the free Support Zone of any Hero you control.`,
    };
    const wahl = await engine.promptGeneric(activator, {
      type: 'optionPicker',
      title: CARD_NAME,
      showCard: CARD_NAME,
      message: `${CARD_NAME} — ${marker(inst)} Sacrifice Counter${marker(inst) === 1 ? '' : 's'}. Remove how many?`,
      options: stufen.map(s => ({ id: String(s), label: `${s} — ${beschr[s]}` })),
      cancellable: true, gerrymanderEligible: true,
    });
    if (!wahl || wahl.cancelled || wahl.optionId == null) return false;
    const s = Number(wahl.optionId);
    if (!stufen.includes(s)) return false;
    if (s === STUFEN.schnitt) return stufeSchnitt(engine, activator, inst);
    if (s === STUFEN.hand) return stufeHand(engine, activator, inst);
    return stufeRitual(engine, activator, inst);
  },

  /** CPU: 5 vor 3; Stufe 1 (Schaden an den eigenen Zielen) nie. */
  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic' || payload?.type !== 'optionPicker' || payload?.title !== CARD_NAME) return undefined;
    const ids = (payload.options || []).map(o => o.id);
    if (ids.includes(String(STUFEN.ritual))) return { optionId: String(STUFEN.ritual) };
    if (ids.includes(String(STUFEN.hand))) return { optionId: String(STUFEN.hand) };
    return null;
  },

  _intern: { STUFEN, moeglicheStufen, eigeneZiele, ablageKreaturen, freieZonen },
};
