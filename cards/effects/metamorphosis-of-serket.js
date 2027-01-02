// ═══════════════════════════════════════════
//  CARD EFFECT: "Metamorphosis of Serket"
//  Spell (Normal, Summoning Magic Lv0)
//
//  „This Spell can only be used by a Hero originally controlled by you. Sacrifice the user and all Creatures in its Support Zones.
//   Then, choose any Creature from your hand or deck whose level is lower than or equal to 1% of the user's current HP before you
//   sacrificed it and place it into one of the user's free Support Zones. While the Creature remains on the board, the user cannot
//   be revived by any effects."
//
//  ── WER DARF WIRKEN (Spielgestalter 6.12.2026) ──────────────────────────────────────────────────────────────────────────
//  Der Anwender muss aktuell UND dauerhaft vom Spieler der Karte kontrolliert werden: Held der eigenen Spalte (ursprünglich eigen),
//  weder von einer temporären Kontrolle (Charme/Mind Control) noch einer dauerhaften Übernahme (Paraseed Control …) beim Gegner.
//  Ein geliehener Held (Gegenspalte) ist nie erlaubt. „Cannot be defeated" (Lyta/Succubus) macht das Opfer unbezahlbar → kein Anwender.
//
//  ── AKTIVIERUNG (Spielgestalter 6.12.2026) ──────────────────────────────────────────────────────────────────────────────
//  Die Karte ist nur spielbar, wenn es mindestens eine Creature gibt, die der Anwender NACH seinem Opfer beschwören könnte (Probe `imOpferZustand`:
//  der Anwender und seine Creatures sind „schon weg", Zonen frei). Wird sie zwischen Spielen und Auflösen unbrauchbar (Kette), verpufft sie ohne Opfer.
//
//  ── ABLAUF ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
//  1. HP des Anwenders merken („before you sacrificed it").
//  2. VOR der Animation: Creature aus Hand/Deck wählen (Level × 100 ≤ HP, echte Creature, `isCreatureSummonable`, keine Sperre — gerechnet im Opfer-Zustand),
//     freie Zone des Anwenders wählen, die Beschwörungs-KOSTEN der Creature bezahlen (`zahleEffektBeschwoerKosten`; die Creatures des Anwenders zählen dabei nicht
//     als Tribut, sie werden ohnehin geopfert). Jeder Abbruch bis hierher macht den Zauber ungespielt (nichts ist bezahlt).
//  3. Animation (Client app-fx-91, `play_serket_morph`): der Held verwandelt sich in die Creature (`start`) und bleibt so über seinem Platz stehen, während er geopfert wird
//     (`actionDefeatHero`, `isSacrifice`; ersetzt/negiert eine Reaktion die Niederlage → `abort`, der Held kehrt zurück) und alle Creatures in seinen Support Zones abbrennen
//     (`opfereKreatur`, Einäscherung ~2,6 s je Creature). ERST DANACH `jump` + `land` im selben Augenblick: die Figur fliegt zur Zone, die Karte fliegt gleichzeitig ein (normaler Flug,
//     kein Level-/Aktionsnachweis, keine Beschwörung durch den Helden) — so gibt es keine Wartezeit zwischen Ankunft der Figur und Karte. Die Figur schwebt über der Zone, bis die echte
//     Figur steht, und geht dann nahtlos in sie über.
//  5. Die platzierte Instanz trägt `counters._serketSperre = { side, heroIdx }`: solange sie auf dem Brett steht, ist der Anwender für jede
//     Wiederbelebung gesperrt (`engine.heldWiederbelebungGesperrt` ← `canReviveHero`: Golden Ankh, Hymn of Rebirth, Extra Life, Cybug Scarab …).
//  Kein `inherentAction`: die Karte kostet die Aktion des Anwenders wie jeder normale Zauber.
//
//  ── CPU ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────
//  Lernkanal „Form 10" (`_serket-learn-shared.js`, `_deck-profile.js` `serketDecision/Outcome`, `scripts/training/decision-channels.js`): wann lohnt sich das Opfer (Creature wird dringend
//  gebraucht, Held hat seinen Zweck erfüllt, Held vom Gegner ausgeschaltet …). Ohne Profil keine eigene Entscheidung (`cpuSkipProactive` greift nur ohne gelernte Regel).
// ═══════════════════════════════════════════

const { hasCardType, heldSeite, isSummonablePileCreature } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Metamorphosis of Serket';
const MORPH_WARTE_MS = 960;       // Verwandlung des Helden in die Creature (Client: 900 ms) + Atempause
const FLUG_MS = 720;              // Landung = normaler Karten-Flug in die Zone (`actionPlaceCreature`)
const GOTT = 'Dark Deepsea God';  // bestimmt seine Zone SELBST (eine der zurückgegebenen Tribut-Zonen) — braucht keine freie Zone des Anwenders

/**
 * Creatures, deren Pflicht-Kosten den Landeplatz bestimmen (DDG: Tribut zurück auf die Hand, Landung in der Zone eines Tributs). Für Metamorphosis muss der Landeplatz eine Zone des Anwenders sein:
 * mindestens eine Creature seiner Zonen wird als Tribut gezahlt (nicht mehr geopfert — sie geht auf die Hand zurück), der Gott landet in deren Zone. Die Probe läuft im ECHTEN Zustand.
 */
const eigenerPlatz = (name) => name === GOTT;

/** Darf `heroIdx` (eigene Spalte von `pi`) diese Karte wirken? */
function istAnwender(engine, gs, pi, heroIdx) {
  const hero = gs.players[pi]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  if (hero._originalOwner !== undefined && hero._originalOwner !== pi) return false;   // „originally controlled by you"
  if (engine.heroSideOf(pi, hero) !== pi) return false;                                // aktuell von mir kontrolliert (Charme / Übernahme)
  if (hero.permaControlBy != null && hero.permaControlBy !== pi) return false;         // dauerhaft von mir kontrolliert
  if (hero.charmedBy != null && hero.charmedBy !== pi) return false;
  if (engine.heldNichtBesiegbar?.(hero)) return false;                                  // das Opfer wäre nicht zahlbar
  return true;
}

/** Die Creatures in den Support Zones des Anwenders (sie werden mit ihm geopfert). */
function insassenVon(engine, pi, heroIdx) {
  return engine.cardInstances.filter(c => c.zone === 'support' && c.heroIdx === heroIdx && engine.physicalSide(c) === pi && !engine.kreaturImAbgang(c));
}

/**
 * Probe „nach dem Opfer": der Anwender hat seine Creatures schon geopfert (nicht mehr auf dem Brett, Zonen frei, nie Tribut). SYNCHRON, stellt alles wieder her.
 * Der Anwender selbst bleibt lebend (die Probe läuft vor dem Opfer; seine Helden-Voraussetzungen gelten also unverändert wie bei der echten Wahl).
 */
function imOpferZustand(engine, gs, pi, heroIdx, fn) {
  const ps = gs.players[pi];
  const gottOk = (engine.handUndVorratPlaetze(pi).some(k => k.name === GOTT) || (ps.mainDeck || []).includes(GOTT)) ? gottMoeglich(engine, gs, pi, heroIdx) : false;   // vor dem Tausch: seine Tribute sind die Creatures des Anwenders
  const meine = insassenVon(engine, pi, heroIdx);
  const ids = new Set(meine.map(c => c.id));
  const altInst = engine.cardInstances, altZonen = ps.supportZones[heroIdx], altIds = engine._opferInZahlungIds;
  try {
    engine.cardInstances = altInst.filter(c => !ids.has(c.id));
    ps.supportZones[heroIdx] = (altZonen || [[], [], []]).map(() => []);   // engine-direkt-ok: synchrone Probe, im finally wiederhergestellt
    engine._opferInZahlungIds = new Set([...(altIds || []), ...ids]);
    engine._serketGottOk = gottOk;
    return engine._withFreshEvalScope ? engine._withFreshEvalScope(fn) : fn();
  } finally {
    delete engine._serketGottOk;
    engine.cardInstances = altInst;
    ps.supportZones[heroIdx] = altZonen;   // engine-direkt-ok: Wiederherstellung der Probe
    engine._opferInZahlungIds = altIds;
  }
}

/** Zonen des Anwenders: nur dort darf der Gott landen (`engine._landeplatzNur`, dark-deepsea-god.js `_landingAllowed`). */
const nurZonenVon = (pi, heroIdx) => (inst) => inst.owner === pi && inst.heroIdx === heroIdx;

/** Dark Deepsea God im ECHTEN Zustand: Tribut zahlbar und mindestens ein Tribut in einer Zone des Anwenders (dort landet er). */
function gottMoeglich(engine, gs, pi, heroIdx) {
  const sc = loadCardEffect(GOTT), cd = engine._getCardDB()[GOTT];
  if (!sc || !cd) return false;
  const alt = engine._landeplatzNur;
  engine._landeplatzNur = nurZonenVon(pi, heroIdx);
  try {
    return !!engine.isCreatureSummonable(GOTT, pi, heroIdx, { _bypassBeforeSummon: true }) && !!sc.canBypassFreeZoneRequirement?.(gs, pi, heroIdx, cd, engine);
  } catch { return false; } finally { if (alt) engine._landeplatzNur = alt; else delete engine._landeplatzNur; }
}

/** Creatures, die NACH dem Opfer aus Hand/Deck in eine Zone von `heroIdx` gelegt werden dürfen (Level ≤ 1 % der HP von vorher). Muss im Opfer-Zustand laufen. */
function taugliche(engine, gs, pi, heroIdx, hpVorher, opts = {}) {
  const ps = gs.players[pi];
  if (!ps || ps.summonLocked) return [];
  const db = engine._getCardDB();
  const out = [];
  const pruefe = (liste, source) => {
    for (const { name, ort } of liste) {
      if (opts.erste && out.length) return;
      if (out.some(e => e.name === name && e.source === source)) continue;
      const cd = db[name];
      if (!cd || !hasCardType(cd, 'Creature') || !isSummonablePileCreature(cd, name)) continue;
      // Level ≤ 1 % der HP (ganzzahlig gerechnet); die Handkopie trägt ihre wirksame Handstufe (Rocky Slime & Co.)
      if (engine.kreaturStufeIn(pi, name, source, ort?.handIdx) * 100 > hpVorher) continue;   // je Fundort: eine im Deck liegende, dauerhaft gesenkte Creature zählt gesenkt
      const sc = loadCardEffect(name);
      if (sc?.summonOnlyViaOwnEffect) continue;                                       // „You cannot summon this Creature, except with its own effect"
      if (source === 'deck' && sc?.summonOnlyFromHand) continue;                      // Ifrit: „cannot be summoned from anywhere, except your hand"
      if ((gs.summonBlocked || []).includes(name)) continue;
      if (engine._eintrittsLimitErreicht?.(name, pi)) continue;                       // „You can only play 1 X per turn"
      if (engine.nurEinerSchonKontrolliert?.(pi, name) || engine.getSummonBlockedFor(pi, name)) continue;                     // „You can only control 1 X"
      if (!eigenerPlatz(name) && !engine.isCreatureSummonable(name, pi, heroIdx, { _bypassBeforeSummon: true })) continue;   // DDG: Tribut zahlbar wird im echten Zustand geprüft (`gottMoeglich`)   // Helden-Voraussetzung, `canSummon` (inkl. zahlbarer Opfer)
      if (eigenerPlatz(name)) {
        // DDG: Landeplatz = Zone eines Tributs in den Zonen des Anwenders (im echten Zustand vorab gerechnet, s. `imOpferZustand`).
        if (!engine._serketGottOk) continue;
      } else if (engine.beschwoerZonenFuer(pi, name, { heroIdx }).length === 0) continue;   // es braucht eine freie (oder geteilte) Zone
      out.push({ name, source });
    }
  };
  pruefe(engine.handUndVorratPlaetze(pi), 'hand');   // auch Crestinas Vorrat; ohne Karten unter der Hand-Spielsperre
  if (!(opts.erste && out.length) && !engine._isSearchBlocked(pi, { source: CARD_NAME }, 'deck') && !require('./_pfad-shared').deckAusgangGesperrt(engine, pi)) pruefe((ps.mainDeck || []).map(name => ({ name })), 'deck');
  return out.sort((a, b) => a.name.localeCompare(b.name) || a.source.localeCompare(b.source));
}

/** Hat `heroIdx` NACH seinem Opfer mindestens eine Creature zum Platzieren? (Tor der Karte, Gespräch der CPU) */
function hatTaugliche(engine, gs, pi, heroIdx) {
  const hero = gs.players[pi]?.heroes?.[heroIdx];
  if (!hero) return false;
  const hp = hero.hp;
  return imOpferZustand(engine, gs, pi, heroIdx, () => taugliche(engine, gs, pi, heroIdx, hp, { erste: true }).length > 0);
}

module.exports = {
  _test: { istAnwender, taugliche, hatTaugliche, imOpferZustand, insassenVon },

  // Entkoppeltes Bild für den negierten Zauber (CARD_API „spellVisual"): der Kern der Karte ist das Opfer.
  spellVisual: { impact: { type: 'snake_devour' }, impactMs: 260 },

  // ── CPU (Lernkanal Form 10: `_serket-learn-shared.js`, `_deck-profile.js` `serketDecision`, Trainer `scripts/training/decision-channels.js`) ──
  // Je Held, Zug und Phase EINE Entscheidung: Opfer + welche Creature — oder nicht. Ohne gelernte Regel gilt nur der Startwert (ausgeschalteter Held, vom Gate geprüft).
  // Der LETZTE lebende Held wird nie geopfert (hart, nicht lernbar).
  cpuMeta: {
    serket: {
      pool(engine, pi, heroIdx) {
        const gs = engine.gs, ps = gs.players[pi], hero = ps?.heroes?.[heroIdx];
        if (!hero?.name || hero.hp <= 0 || !istAnwender(engine, gs, pi, heroIdx)) return [];
        const hp = hero.hp, db = engine._getCardDB();
        return imOpferZustand(engine, gs, pi, heroIdx, () => taugliche(engine, gs, pi, heroIdx, hp)).map(e => ({
          name: e.name, pile: e.source, level: engine.aktuelleStufe(db[e.name], pi, e.source === 'hand' ? { handIdx: ps.hand.indexOf(e.name) } : { pileSide: 'deck' }), handIdx: e.source === 'hand' ? ps.hand.indexOf(e.name) : undefined,   // aktuelle Stufe der Kopie (wie das Tor „Level ≤ 1 % der HP“ in `taugliche`)
        }));
      },
      /** Steht die Entscheidung fest (gelernte Regel / Exploration), spielt die CPU ohne Wert-Gate (`cpuForcePlay`). */
      forcePlay(engine, pi, heroIdx) {
        const dec = require('./_deck-profile').serketDecision(engine, pi, heroIdx);
        return dec && !dec.none && dec.mode === 'force' ? 1 : 0;
      },
    },
  },

  /** CPU: nur mit einer Entscheidung des Lernkanals für diesen Helden — sonst Veto (kein Opfer ohne Grund). */
  cpuPlayVeto(engine, pi, heroIdx) {
    const dec = require('./_deck-profile').serketDecision(engine, pi, heroIdx);
    if (!dec || dec.none) return true;
    engine._serketPick = { pi, heroIdx, name: dec.name, pile: dec.pile, turn: engine.gs?.turn };
    return false;
  },

  /** CPU: die Galerie wird mit der VORGEMERKTEN Wahl des Lernkanals beantwortet; sonst gelten die Standard-Antworten. */
  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic' || !payload || payload.title !== CARD_NAME || payload.type !== 'cardGallery') return undefined;
    const pick = engine._serketPick;
    if (pick && pick.turn === engine.gs?.turn && Array.isArray(payload.cards) && payload.cards.some(c => c && c.name === pick.name && c.source === pick.pile)) {
      return { cardName: pick.name, source: pick.pile };
    }
    return undefined;
  },

  /** Pro-Held-Tor: nur ein eigener, aktuell UND dauerhaft kontrollierter Held (nie ein geliehener der Gegenspalte) — und es gibt eine Creature, die er platzieren könnte. */
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return true;
    if (heldSeite(gs, pi, heroIdx) !== pi) return false;
    if (!istAnwender(engine, gs, pi, heroIdx)) return false;
    return hatTaugliche(engine, gs, pi, heroIdx);
  },

  /** Spielerweites Tor (Grauton der Karte): mindestens ein tauglicher Anwender mit einer platzierbaren Creature. */
  spellPlayCondition(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps || !engine) return false;
    return (ps.heroes || []).some((h, hi) => istAnwender(engine, gs, pi, hi) && hatTaugliche(engine, gs, pi, hi));
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      const heroIdx = ctx.cardHeroIdx;
      if (!ps) { gs._spellCancelled = true; return; }
      if ((ctx.cardHeroOwner ?? pi) !== pi || !istAnwender(engine, gs, pi, heroIdx)) {   // Zustand zwischen Spielen und Auflösen verändert (Kette)
        gs._spellCancelled = true;
        engine.log('serket_fizzle', { player: ps.username, reason: 'no_valid_user' });
        return;
      }
      const hero = ps.heroes[heroIdx];
      const hpVorher = hero.hp;                                       // „the user's current HP before you sacrificed it"
      const quelle = { name: CARD_NAME, owner: pi, heroIdx, heroOwner: pi };

      // ── ① VOR der Animation: Creature wählen, Zone wählen, Beschwörungs-Kosten bezahlen (jeder Abbruch = Zauber ungespielt) ──
      const plan = await waehle(engine, gs, pi, heroIdx, hero, hpVorher);
      if (!plan) { gs._spellCancelled = true; engine.log('serket_fizzle', { player: ps.username, reason: 'no_creature' }); return; }

      // ── ② Der Held verwandelt sich in die Creature und springt los; im Sprung wird er geopfert ──
      const mitFigur = !plan.selbstGelegt;
      const bc = (phase, extra) => engine._broadcastEvent('play_serket_morph', { phase, owner: pi, heroIdx, creature: plan.name, zone: { owner: plan.zone.owner ?? pi, heroIdx: plan.zone.heroIdx, zoneSlot: plan.zone.slotIdx }, ...(extra || {}) });
      if (mitFigur) {
        bc('start');
        await engine._delay(MORPH_WARTE_MS);
      } else {
        engine._broadcastEvent('play_zone_animation', { type: 'snake_devour', owner: pi, heroIdx, zoneSlot: -1 });
        await engine._delay(700);
      }
      // Der Held wird geopfert (seine Figur steht verwandelt über seinem Platz — sein eigenes Sterben bleibt unsichtbar), danach brennen die Creatures seiner Zonen ab (Einäscherung
      // je Creature ~2,6 s). ERST DANACH springt die Figur: die Karte fliegt im selben Augenblick ein, es gibt keine Wartezeit zwischen Landung der Figur und Karte.
      let opfer = null;
      await engine.opferEreignis(pi, async (ereignis) => {   // Held und Creatures sind EIN Opfer (Temple of Sacrifice fragt einmal je Art)
      opfer = await engine.actionDefeatHero(quelle, hero, { reason: CARD_NAME, respectFirstTurnProtection: false, isSacrifice: true });
      if (!(opfer?.defeated || opfer?.wiederbelebt) || gs.result) return;   // `wiederbelebt`: Guardian Angel holte den Helden sofort zurück — geopfert WURDE er
      ereignis.held();
      // ── ③ Alle Creatures in seinen Support Zones werden geopfert ──
      for (const c of insassenVon(engine, pi, heroIdx)) {
        if (gs.result) return;
        if (!engine.cardInstances.includes(c) || c.zone !== 'support') continue;
        await engine.opfereKreatur(c, quelle, {});
      }
      });
      if (!opfer?.defeated && !opfer?.wiederbelebt) {
        // Eine Reaktion hat die Niederlage ersetzt/negiert (oder verhindert): das Opfer ist nicht bezahlt, die Karte ist gespielt, der Rest entfällt.
        // (Ein Extra-Leben-Held gilt weiter als besiegt: `defeated: true`, die Wirkung läuft.)
        if (mitFigur) bc('abort');
        engine.log('serket_fizzle', { player: ps.username, reason: 'sacrifice_replaced' });
        engine.sync();
        return;
      }
      if (gs.result) return;
      engine.sync();

      if (plan.selbstGelegt) return;                                   // 500 Piranhas liegt schon auf dem Brett des Gegners; hier gibt es nichts zu platzieren

      // ── ④ Sprung + Landung: die Figur fliegt los, im selben Augenblick fliegt die Karte ein; die Figur setzt ab, sobald die echte Figur der Zone steht ──
      // Sprung + Flug beginnen erst, wenn die Platzierung feststeht (`beimFlug`, Engine: nach dem Platzierungs-Fenster des Gegners) — sonst landete die Karte bei einer Reaktionskarte
      // (Off Duty …) sichtbar auf einer leeren Zone, und die Creature erschien erst nach dem Fenster.
      const beimFlug = mitFigur ? () => { bc('jump'); bc('land', { ms: FLUG_MS }); } : undefined;
      let zone = plan.zone;
      if (!plan.eigenerPlatz && !engine.beschwoerZonenFuer(pi, plan.name, { heroIdx }).some(z => z.heroIdx === zone.heroIdx && z.slotIdx === zone.slotIdx)) {
        zone = engine.beschwoerZonenFuer(pi, plan.name, { heroIdx })[0] || zone;   // die gewählte Zone ist (durch eine Reaktion) nicht mehr frei
      }
      let res;
      const seite = zone.owner ?? pi;                                  // DDG kann in der Zone eines übernommenen Helden der Gegenspalte landen
      if (plan.eigenerPlatz) engine._broadcastEvent('hero_announcement', { text: `${plan.name} awakens!` });
      if (plan.source === 'deck') {
        res = await engine.summonFromDeck(pi, plan.name, zone.heroIdx, zone.slotIdx, {
          mode: 'place', source: CARD_NAME, hookExtras: plan.extras, placeOpts: { sourceName: CARD_NAME, beimFlug },
          ...(seite !== pi ? { heldSeite: seite } : {}),
        });
      } else {
        const vorrat = ps.hand.includes(plan.name) ? null : engine.vorratStillInDieHand(pi, plan.name);   // Crestinas Vorrat
        res = await engine.placeFromPile(pi, 'hand', plan.name, zone.heroIdx, zone.slotIdx, {
          source: CARD_NAME, placeOpts: { sourceName: CARD_NAME, hookExtras: plan.extras, beimFlug },
          ...(seite !== pi ? { heldSeite: seite } : {}),
        });
        vorrat?.zurueck();   // nicht gelegt: wieder in den Vorrat
      }
      const inst = res?.inst || null;
      if (inst && plan.eigenerPlatz) {
        // „On summon"-Effekt des Gottes (sonst in `beforeSummon`): Platzieren durch einen Effekt zählt als Effekt-Beschwörung (wie Creepy Villager)
        try { await require('./dark-deepsea-god').fireDdgAoE(engine, pi, inst, false); } catch (err) { console.error('[serket] DDG-AoE:', err.message); }
      }
      if (!inst) { if (mitFigur) bc('abort'); engine.log('serket_place_failed', { player: ps.username, creature: plan.name }); engine.sync(); return; }

      // Die Sperre hängt an der Instanz: sie endet von selbst, sobald die Creature das Brett verlässt.
      inst.counters = inst.counters || {};
      inst.counters._serketSperre = { side: pi, heroIdx };
      try { require('./_deck-profile').serketPlayed(engine, pi, heroIdx, plan.name, plan.source); } catch { /* Lernkanal-Beiwerk */ }
      engine.log('serket_metamorphosis', { player: ps.username, hero: hero.name, creature: plan.name, from: plan.source, hp: hpVorher });
      engine.sync();
    },
  },
};

/**
 * Creature + Zone wählen und die Beschwörungs-Kosten zahlen. `null`, wenn nichts zu wählen ist oder der Spieler abbricht (nichts bezahlt).
 * Die Angebote werden im Opfer-Zustand gerechnet, die Kosten gezahlt, während die Creatures des Anwenders nicht als Tribut zählen.
 */
async function waehle(engine, gs, pi, heroIdx, hero, hpVorher) {
  const ps = gs.players[pi];
  const meineIds = insassenVon(engine, pi, heroIdx).map(c => c.id);
  for (let versuch = 0; versuch < 20; versuch++) {
    const angebot = imOpferZustand(engine, gs, pi, heroIdx, () => taugliche(engine, gs, pi, heroIdx, hpVorher));
    if (angebot.length === 0) return null;
    const wahl = await engine.promptGeneric(pi, {
      type: 'cardGallery', cards: angebot, title: CARD_NAME,
      description: `Choose a Creature (level ${Math.floor(hpVorher / 100)} or lower) from your hand or deck to place into a free Support Zone of ${hero.name}. ${hero.name} and the Creatures in its Support Zones are sacrificed.`,
      confirmLabel: '🦂 Metamorphosis!', confirmClass: 'btn-success', cancellable: true,
    });
    if (!wahl || !wahl.cardName) return null;
    const name = wahl.cardName;
    const source = angebot.some(e => e.name === name && e.source === wahl.source) ? wahl.source : angebot.find(e => e.name === name).source;

    if (eigenerPlatz(name)) {
      // Dark Deepsea God: Tribut + Landeplatz-Wahl (`paySummonCost`) JETZT, vor jeder Animation (abbrechbar). Echter Zustand: die Creatures des Anwenders sind Tribut-Kandidaten; der Gott landet
      // in der Zone eines davon (`_landeplatzNur`). Gelegt wird er erst bei der Landung der Figur. Die übrigen Creatures des Anwenders werden danach wie immer geopfert.
      const altPlatz = engine._landeplatzNur;
      engine._landeplatzNur = nurZonenVon(pi, heroIdx);
      let bezahlt;
      try {
        bezahlt = await engine._payCreatureSummonCost(name, pi, heroIdx, source === 'deck' ? engine.deckHookExtras() : { _summonedFromPile: 'hand' });
      } finally { if (altPlatz) engine._landeplatzNur = altPlatz; else delete engine._landeplatzNur; }
      if (!bezahlt) continue;                                            // abgebrochen → zurück zur Wahl
      const k = engine._summonKostenBezahlt;
      const extras = engine.takeTributeSummonExtras(name, pi);
      engine._verwerfeSummonKosten();                                    // wir legen ihn selbst (kein `beforeSummon`-Lauf mit eigener Manifest-Animation)
      if (!k || k.cardName !== name || k.data?.heroIdx == null) continue;
      return { name, source, extras: { ...extras, _kostenGezahlt: true }, selbstGelegt: false, eigenerPlatz: true,
        zone: { heroIdx: k.data.heroIdx, slotIdx: k.data.slotIdx } };
    }

    const zonen = imOpferZustand(engine, gs, pi, heroIdx, () => engine.beschwoerZonenFuer(pi, name, { heroIdx }));
    if (zonen.length === 0) continue;
    let zone = zonen[0];
    if (zonen.length > 1) {
      const gepickt = await engine.promptGeneric(pi, {
        type: 'zonePick', zones: zonen, title: CARD_NAME,
        description: `Place ${name} into a Support Zone of ${hero.name}.`, cancellable: true,
      });
      if (!gepickt) continue;                                          // zurück zur Creature-Wahl
      zone = zonen.find(z => z.heroIdx === gepickt.heroIdx && z.slotIdx === gepickt.slotIdx) || zonen[0];
    }

    // Beschwörungs-Voraussetzungen: Pflicht-Kosten der Creature („Sacrifice … to summon this Creature") werden bezahlt, abbrechbar. Die Creatures des Anwenders sind
    // schon „im Abgang" (sie werden mit ihm geopfert) und zählen nicht als Tribut.
    const altIds = engine._opferInZahlungIds;
    engine._opferInZahlungIds = new Set([...(altIds || []), ...meineIds]);
    let kosten;
    try {
      kosten = await engine.zahleEffektBeschwoerKosten(name, pi, zone.heroIdx, zone.slotIdx, {
        source: CARD_NAME,
        hookExtras: source === 'deck' ? engine.deckHookExtras() : { _summonedFromPile: 'hand' },
      });
    } finally { engine._opferInZahlungIds = altIds; }
    if (kosten.selbstGelegt) {
      // 500 Piranhas legt sich in `beforeSummon` selbst auf das Brett des Gegners: nur die Quelle abrechnen; es gibt keine Figur zu zeigen.
      if (source === 'hand') engine.handkarteNehmen(pi, name);
      else await engine.deckEntnahme(pi, name, { source: CARD_NAME, shuffle: true });
      engine.sync();
      return { name, source, zone, extras: kosten.extras, selbstGelegt: true, nurOpfer: true };
    }
    if (!kosten.ok) continue;                                          // Kosten abgebrochen/nicht zahlbar → zurück zur Wahl
    return { name, source, zone, extras: kosten.extras, selbstGelegt: false };
  }
  return null;
}
