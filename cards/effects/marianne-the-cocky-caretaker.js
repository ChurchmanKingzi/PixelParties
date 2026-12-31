'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Marianne, the Cocky Caretaker"
//  Hero (350 HP, 40 ATK — Decay Magic + Training)
//
//  „You may once per turn choose up to 3 Poisoned Creatures your opponent controls and take permanent control of them. Place them into this Hero's free Support Zones.
//   While your opponent controls no Creatures, this Hero may once per turn summon a Creature as an additional Action, but inflict 1 Stack of Poison to it and negate its
//   effects until the end of the turn."
//  (Der frühere erste Satz — „place a level 3 or lower Creature from your hand into the free Support Zone of a Hero your opponent controls" — ist mit dem neuen Text entfallen.)
//
//  ── ① HELDEN-EFFEKT (Übernahme) ─────────────────────────────────────────
//  Aktivierung über den Helden-Effekt-Weg der Engine (`heroEffect`, 1×/Zug, Kosten: keine Aktion). Gewählt werden bis zu 3 VERGIFTETE Kreaturen, die der Gegner kontrolliert (Zähler `poisoned`),
//  höchstens so viele, wie Marianne freie Support Zones hat. Je Kreatur gelten dieselben Schranken wie bei Cute Angel Molinda (Kontroll-Immunität, gesperrte Kontrolle, Gegner-Effekt-Immunität
//  Golden Wings, „You can only control 1 …", Seitenschutz Great Wall, Cardinal Beasts …); Defending the Gate fragt `actionTransferCreature` selbst. Die Übernahme ist DAUERHAFT
//  (`actionTransferCreature`, keine Rückgabe am Zugende) und legt jede Kreatur in eine freie Zone UNTER MARIANNE: ohne Zonenwahl (zentrale Regel) in der Reihenfolge der Wahl von links nach
//  rechts in ihre freien Zonen; nur ein bestehender Alice-Stack macht die Wahl nötig (Stack + alle freien Zonen). Die Gift-
//  Stapel bleiben an der Kreatur. Eine geliehene Marianne (Styx) holt die Kreatur in ihre Zonen auf der Brettseite des Helden, Kontrolleur wird der Spieler (`opts.controller`).
//  Bild: `poison_hearts` (Pixelart, giftige Herzen + Gift-Blasen) an Marianne, an der Quelle und am Ziel.
//
//  ── ② ZUSATZ-BESCHWÖRUNG (kein manuelles Auslösen) ──────────────────────
//  Wie Cute Crown ein stehender ZUSATZAKTIONS-ANBIETER: Typ `marianne_summon_<Spieler>_<Held>` (Kategorie `creature`, `heroRestricted` = nur Marianne selbst, `expiresAtTurnEnd`,
//  `freeInActionPhase` = in der Action Phase verbraucht sie die Aktion nicht — „as an additional Action"). Die Ladung wird zu Beginn JEDES eigenen Zuges gewährt („once per turn", genau eine:
//  vorher abgelaufen); der Filter gilt zur SPIELZEIT: Gift-Beschwörung geht nur, SOLANGE der Gegner keine Kreatur kontrolliert (alle Gegner-Sitze, verdeckte Surprises zählen nicht).
//  Eine Beschwörung aus der Hand bekommt — vor ihrem eigenen „On Summon" — 1 Gift-Stapel und eine unverhinderbare Negation BIS ZUM ENDE DES ZUGES (`actionNegateCreature` mit `unpreventable`;
//  sie fällt zu Beginn des nächsten Zuges des Gegners — dieselbe Frist wie Reunion, `expiresAtTurn: turn + 1`, `expiresForPlayer: Gegner`; kein Status: Beer/Juice und Negations-Wächter ändern daran nichts). Erkennung über den Zusatzaktions-Vertrag der Engine: `onPlaced(engine, pi, inst, anbieter)` — der Server ruft ihn
//  nach der Landung der Kreatur und VOR `onPlay` (`engine.zusatzPlatziert`), damit die negierte Kreatur ihren eigenen Beschwörungs-Effekt gar nicht erst auslöst. Eine abgebrochene Beschwörung
//  gibt die Ladung zurück (Server-Rollback) und verändert nichts.
//  WAHL (Entscheidung 159, Spielgestalter 26.12.2026): steht für die Creature auch eine andere Action bereit — die Hauptaktion, eine andere Gewährung, eine von sich aus freie Beschwörung,
//  in jeder Phase —, fragt der Server, womit sie beschworen wird (`mitNachteil`, `engine.gewaehrungsWahl`; Abbruch = Karte bleibt auf der Hand). Die CPU nimmt weiter Mariannes Gewährung zuerst.
//  Reihenfolge: Gift (Marianne ist die Quelle, Kreatur noch wirksam), dann Negation.
//
//  CPU: Übernahme wird angeboten, sobald es Ziele gibt (alle wählbaren, bis zum Limit); die Zusatz-Beschwörung nutzt der gewöhnliche Beschwörungsweg.
// ═══════════════════════════════════════════

const { hasCardType, kreaturZonenZahl } = require('./_hooks');
const { hatEffekt } = require('./_gained-effects-shared');
const { uebernahmeZonenAmHeld } = require('./_zonen-ziele-shared');
const { sharingActive } = require('./_alice-shared');

const CARD_NAME = 'Marianne, the Cocky Caretaker';
const MAX_ZIELE = 3;
const HERZEN_MS = 1400;     // `poison_hearts` (public/app-board.jsx)
const HERZEN_VOR_MS = 600;  // so lange laufen die Herzen, bevor die Karte weitermacht

function typeIdFuer(pi, heroIdx) { return `marianne_summon_${pi}_${heroIdx}`; }

/** Marianne (Heldenobjekt) aus dem Kontext. */
function marianneVon(ctx) {
  const seite = ctx.cardHeroOwner ?? ctx.cardOwner;
  return ctx.attachedHero ?? ctx._engine.gs.players[seite]?.heroes?.[ctx.cardHeroIdx];
}

/** Freie Support Zones unter Marianne (mit `inst`: die Zonen für DIESE Kreatur, `uebernahmeZonenAmHeld` — auch die einer gleichnamigen, Alice-Teilung; sonst nur leere). */
function freieZonen(engine, ctx, inst = null) {
  const seite = ctx.cardHeroOwner ?? ctx.cardOwner;
  const ps = engine.gs.players[seite];
  const heroIdx = ctx.cardHeroIdx;
  const hero = ctx.attachedHero ?? ps?.heroes?.[heroIdx];
  if (!ps || !hero?.name || hero.hp <= 0) return [];
  if (seite !== ctx.cardOwner && !engine.kontrollRechte(seite, heroIdx).beschwoeren) return [];   // Charme: „its Support Zones are unaffected"
  if (inst) return uebernahmeZonenAmHeld(engine, ctx.cardOwner, inst, seite, heroIdx);
  const out = [];
  for (let z = 0; z < kreaturZonenZahl(ps.supportZones?.[heroIdx]); z++) {
    if (!engine.supportSlotBelegt(seite, heroIdx, z)) out.push({ heroIdx, slotIdx: z, label: `${hero.name} — Slot ${z + 1}` });
  }
  return out;
}

/** Ist `inst` eine Kreatur auf dem Brett (kein Held-als-Kreatur-Eintrag, nicht verdeckt)? */
function istKreatur(engine, inst) {
  if (!inst || inst.zone !== 'support' || inst.faceDown) return false;
  const cd = engine.getEffectiveCardData(inst);
  return !!cd && hasCardType(cd, 'Creature');
}

/** Darf Marianne diese Kreatur übernehmen? (Schranken wie Cute Angel Molinda.) */
function uebernehmbar(engine, ctx, inst) {
  if (!istKreatur(engine, inst)) return false;
  if ((inst.counters?.currentHp ?? 1) <= 0) return false;
  const pi = ctx.cardOwner;
  const ktrl = engine.kontrolleurVon(inst);
  if (ktrl === pi) return false;
  if (engine.nurEinerSchonKontrolliert?.(pi, inst.name)) return false;
  if (engine._isSideNondamageShielded?.(ktrl)) return false;
  if (engine.isCreatureImmune?.(inst, 'control_immune')) return false;
  if (engine.controlIsLocked(inst)) return false;
  const c = inst.counters || {};
  if (c._cardinalImmune || c._baihuPetrify || c._petrified || c._stealImmortal || c._heldKreatur) return false;
  if (engine.kreaturGegnerEffektImmun(inst, pi)) return false;
  if (engine._guardianSchutzFuer(inst)) return false;
  return true;
}

/** Vergiftete Kreaturen, die Marianne jetzt übernehmen dürfte und für die sie Platz hat. */
function ziele(engine, ctx) {
  const pi = ctx.cardOwner;
  return engine.cardInstances.filter(c => c.counters?.poisoned && engine.kontrolleurVon(c) !== pi && uebernehmbar(engine, ctx, c) && freieZonen(engine, ctx, c).length > 0);
}

/** Wie viele der `moegliche` passen höchstens unter Marianne? Je Kreatur eine leere Zone; mit Alice-Teilung belegen gleichnamige zusammen nur eine (oder gar keine, wenn schon eine dort liegt). */
function platzFuer(engine, ctx, moegliche) {
  const leer = freieZonen(engine, ctx).length;
  if (!sharingActive(engine.gs, ctx.cardOwner)) return Math.min(leer, moegliche.length);
  const geteilt = moegliche.filter(c => freieZonen(engine, ctx, c).some(z => z.shared));
  const neu = {};
  for (const c of moegliche) if (!geteilt.includes(c)) neu[c.name] = (neu[c.name] || 0) + 1;
  return geteilt.length + Object.values(neu).sort((a, b) => b - a).slice(0, leer).reduce((s, n) => s + n, 0);
}

/** Kontrolliert ein Gegner (irgendein gegnerischer Sitz) eine Kreatur? Verdeckte Karten zählen nicht. */
function gegnerHatKreaturen(engine, pi) {
  const gegner = new Set(engine.opponentsOf(pi));
  return engine.creaturesMitHeld().some(c => istKreatur(engine, c) && gegner.has(engine.kontrolleurVon(c)));
}

/** Zusatzaktions-Typ dieser Marianne anmelden (Schließungen auf Spieler/Held, jeden Zug neu). */
function typAnmelden(engine, pi, heroIdx) {
  const typeId = typeIdFuer(pi, heroIdx);
  engine.registerAdditionalActionType(typeId, {
    label: CARD_NAME,
    allowedCategories: ['creature'],
    heroRestricted: true,
    expiresAtTurnEnd: true,
    freeInActionPhase: true,
    mitNachteil: '1 Stack of Poison, effects negated until the end of the turn',   // „may": steht für die Creature auch eine andere Action bereit, wählt der Spieler (`engine.gewaehrungsWahl`)
    // „While your opponent controls no Creatures": zur Spielzeit gefragt, nicht beim Gewähren.
    filter: (cardData) => !!cardData && hasCardType(cardData, 'Creature') && !gegnerHatKreaturen(engine, pi),
    // Nach der Landung, VOR dem eigenen „On Summon" der Kreatur (server.js, `zusatzPlatziert`).
    onPlaced: async (eng, spieler, inst) => {
      eng._broadcastEvent('play_zone_animation', {
        type: 'poison_hearts', owner: eng.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot, duration: HERZEN_MS,
      });
      await eng.actionApplyCreaturePoison({ name: CARD_NAME, owner: spieler, heroIdx }, inst, 1);
      // „until the end of the turn": die Negation fällt zu Beginn des nächsten Zuges des Gegners (wie Reunion).
      await eng.actionNegateCreature(inst, CARD_NAME, {
        unpreventable: true, selfInflicted: true,
        expiresAtTurn: eng.gs.turn + 1, expiresForPlayer: eng.opponentOf(eng.gs.activePlayer),
      });
      eng.log('marianne_poisoned_summon', { player: eng.gs.players[spieler]?.username, creature: inst.name });
      await eng._delay(HERZEN_VOR_MS);
    },
  });
  return typeId;
}

/** Genau eine Ladung je eigenem Zug auf die Heldeninstanz: zu Zugbeginn, sonst sobald Marianne mitten im Zug unter die Kontrolle von `pi` kommt (`nachgewaehren`). */
function gewaehren(engine, pi, seite, heroIdx) {
  if (engine.gs.activePlayer !== pi) return;
  if (!engine.gs.players[seite]?.heroes?.[heroIdx]?.name) return;   // auch gefroren oder besiegt: die Erlaubnis besteht laufend und greift, sobald sie wieder handeln kann
  const inst = engine.cardInstances.find(c => c.zone === 'hero' && c.owner === seite && c.heroIdx === heroIdx);
  if (!inst) return;
  const typeId = typAnmelden(engine, pi, heroIdx);
  inst.counters._marianneZug = engine.gs.turn;
  engine.expireAdditionalActionType?.(inst, typeId);
  engine.grantAdditionalAction(inst, typeId);
}

module.exports = {
  activeIn: ['hero'],
  bypassStatusFilterHooks: ['onTurnStart'],
  bypassDeadHeroFilterHooks: ['onTurnStart'],
  heroEffect: true,
  // „take permanent control" — Boris-Sperre (Kontroll-Übernahme) gilt wie bei Molinda.
  takesControlOfTargets: true,

  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const marianne = marianneVon(ctx);
    if (!marianne?.name || marianne.hp <= 0) return false;
    return ziele(engine, ctx).length > 0;
  },

  onHeroEffect: async (ctx) => {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const marianne = marianneVon(ctx);
    if (!marianne?.name || marianne.hp <= 0) return false;
    const feld = ctx.cardHeroOwner ?? pi;
    const fremd = feld !== pi;
    if (fremd && !engine.kontrollRechte(feld, ctx.cardHeroIdx).beschwoeren) return false;

    const moegliche = ziele(engine, ctx);
    const limit = Math.min(MAX_ZIELE, platzFuer(engine, ctx, moegliche));
    if (moegliche.length === 0 || limit === 0) return false;

    const gewaehlt = await engine.promptEffectTarget(pi, moegliche.map(i => engine.kreaturZiel(i)), {
      title: CARD_NAME, source: CARD_NAME,
      description: `Choose up to ${limit} Poisoned Creature${limit > 1 ? 's' : ''} your opponent controls. You take permanent control of them and place them into ${marianne.name}'s free Support Zones.`,
      confirmLabel: 'Take control!', confirmClass: 'btn-danger',
      cancellable: true, minRequired: 1, maxTotal: limit,
    });
    if (!Array.isArray(gewaehlt) || gewaehlt.length === 0) return false;
    const insts = gewaehlt.map(id => moegliche.find(i => engine.kreaturZiel(i).id === id)).filter(Boolean);
    if (insts.length === 0) return false;

    // Giftige Herzen an Marianne (der Auftakt), dann Kreatur für Kreatur.
    engine._broadcastEvent('play_zone_animation', { type: 'poison_hearts', owner: feld, heroIdx: ctx.cardHeroIdx, zoneSlot: -1, duration: HERZEN_MS });
    await engine._delay(250);

    let geholt = 0;
    for (const inst of insts) {
      // Neu prüfen: ein früherer Schritt (Reaktion, Tor) kann die Lage geändert haben.
      if (!uebernehmbar(engine, ctx, inst)) continue;
      const zonen = freieZonen(engine, ctx, inst);
      if (zonen.length === 0) continue;
      let gew;
      // Keine Wahl der Zone eines Helden (zentrale Regel in `engine.promptGeneric`): die linkeste freie gilt, also bei mehreren Kreaturen in Wahlreihenfolge von links nach rechts. Nur ein bestehender
      // Alice-Stack (`shared`) macht die Wahl nötig — dann stehen Stack und alle freien Zonen zur Auswahl.
      if (zonen.length === 1) gew = zonen[0];
      else {
        const pick = await engine.promptGeneric(pi, {
          type: 'zonePick',
          zones: zonen,
          title: CARD_NAME,
          description: `Choose a Support Zone under ${marianne.name} for "${inst.name}".`,
          cancellable: false,
        });
        gew = (pick && zonen.find(z => z.heroIdx === pick.heroIdx && z.slotIdx === pick.slotIdx)) || zonen[0];
      }
      const quelleSeite = engine.physicalSide(inst);
      engine._broadcastEvent('play_zone_animation', { type: 'poison_hearts', owner: quelleSeite, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot, duration: HERZEN_MS });
      engine._broadcastEvent('play_zone_animation', { type: 'poison_hearts', owner: feld, heroIdx: gew.heroIdx, zoneSlot: gew.slotIdx, duration: HERZEN_MS });
      await engine._delay(400);

      const erg = await engine.actionTransferCreature(inst, feld, gew.heroIdx, gew.slotIdx, fremd ? { controller: pi } : {});
      if (!erg?.success) continue;
      geholt++;
      engine.log('marianne_steal', { player: gs.players[pi]?.username, creature: inst.name, toHero: marianne.name });
      await engine._delay(300);
    }
    engine.sync();
    return true;   // gewählt und versucht: der Einsatz zählt (auch wenn Tor/Reaktion alles abgefangen hat)
  },

  // CPU: Ziele wählen, so viele erlaubt sind.
  cpuResponse(engine, kind, payload) {
    if (kind === 'effectTarget') {
      const max = payload?.config?.maxTotal ?? MAX_ZIELE;
      const ids = (payload?.validTargets || []).filter(x => !x.ineligible).slice(0, max).map(x => x.id);
      return ids.length ? ids : undefined;
    }
    return undefined;
  },

  /** Erst mitten im Zug nutzbar (True Form, Golden Apple, dauerhafte Übernahme): die Ladung dieses Zuges nachreichen (`_zusatzaktionenNachgewaehren`). */
  nachgewaehren(engine) {
    const { gs } = engine, pi = gs.activePlayer;
    for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(pi)) {
      if (!hatEffekt(hero, CARD_NAME)) continue;
      const inst = engine.cardInstances.find(c => c.zone === 'hero' && c.owner === physOwner && c.heroIdx === heroIdx);
      if (inst && inst.counters?._marianneZug !== gs.turn) gewaehren(engine, pi, physOwner, heroIdx);
    }
  },

  hooks: {
    onTurnStart: (ctx) => {
      if (!ctx.isMyTurn) return;
      gewaehren(ctx._engine, ctx.cardOwner, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx);
    },
    onGameStart: (ctx) => {
      // Schon beim Start liegende Marianne (Puzzle): die Ladung für den ersten Zug.
      gewaehren(ctx._engine, ctx.cardOwner, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx);
    },
  },

  _test: { ziele, gegnerHatKreaturen, typeIdFuer },
};
