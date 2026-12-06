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
//  ── ABLAUF ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
//  1. HP des Anwenders merken („before you sacrificed it").
//  2. Anwender opfern (`actionDefeatHero`, `isSacrifice`; ersetzt/negiert eine Reaktion die Niederlage → das Opfer ist nicht bezahlt, Rest entfällt).
//  3. Alle Creatures in seinen Support Zones opfern (`opfereKreatur`).
//  4. Kreaturenwahl aus Hand und Deck NACH dem Opfern (die Beschwörbarkeit hängt am Brett, z. B. die Opferkosten einiger Creatures):
//     Level × 100 ≤ HP von vorher, echte Creature (kein Artifact), Beschwörungs-Voraussetzungen der Karte selbst (`isCreatureSummonable`: Helden-
//     voraussetzung, `canSummon` …), keine Sperre („cannot be summoned except …", Beschwörungssperre, „only 1", Eintrittslimit).
//  5. Freie Zone des Anwenders wählen, dann die Beschwörungs-KOSTEN der Creature bezahlen (`zahleEffektBeschwoerKosten`: Opfer/Tribute wie bei Necromancy
//     und Monster in a Bottle) — abbrechbar (zurück zur Wahl) —, dann PLATZIEREN (kein Level-/Aktionsnachweis, keine Beschwörung durch den Helden).
//  6. Die platzierte Instanz trägt `counters._serketSperre = { side, heroIdx }`: solange sie auf dem Brett steht, ist der Anwender für jede
//     Wiederbelebung gesperrt (`engine.heldWiederbelebungGesperrt` ← `canReviveHero`: Golden Ankh, Hymn of Rebirth, Extra Life, Cybug Scarab …).
//
//  Gibt es keine taugliche Creature, bleibt es beim Opfer (die Karte hat ihre Wirkung). Kein `inherentAction`: die Karte kostet die Aktion des
//  Anwenders wie jeder normale Zauber.
// ═══════════════════════════════════════════

const { hasCardType, heldSeite, isSummonablePileCreature } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Metamorphosis of Serket';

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

/** Creatures, die JETZT aus Hand/Deck in eine Zone von `heroIdx` gelegt werden dürfen (Level ≤ 1 % der HP von vorher). */
function taugliche(engine, gs, pi, heroIdx, hpVorher) {
  const ps = gs.players[pi];
  if (!ps || ps.summonLocked) return [];
  const db = engine._getCardDB();
  const out = [];
  const pruefe = (liste, source) => {
    liste.forEach((name, handIdx) => {
      if (out.some(e => e.name === name && e.source === source)) return;
      const cd = db[name];
      if (!cd || !hasCardType(cd, 'Creature') || !isSummonablePileCreature(cd, name)) return;
      // Level ≤ 1 % der HP (ganzzahlig gerechnet); die Handkopie trägt ihre wirksame Handstufe (Rocky Slime & Co.)
      if (engine.effectiveCardLevel(cd, pi, source === 'hand' ? { handIdx } : {}) * 100 > hpVorher) return;
      const sc = loadCardEffect(name);
      if (sc?.summonOnlyViaOwnEffect) return;                                         // „You cannot summon this Creature, except with its own effect"
      if (source === 'deck' && sc?.summonOnlyFromHand) return;                        // Ifrit: „cannot be summoned from anywhere, except your hand"
      if ((gs.summonBlocked || []).includes(name)) return;
      if (engine._eintrittsLimitErreicht?.(name, pi)) return;                         // „You can only play 1 X per turn"
      if (engine.nurEinerSchonKontrolliert?.(pi, name)) return;                       // „You can only control 1 X"
      if (!engine.isCreatureSummonable(name, pi, heroIdx, { _bypassBeforeSummon: true })) return;   // Helden-Voraussetzung, `canSummon` (inkl. zahlbarer Opfer)
      if (engine.beschwoerZonenFuer(pi, name, { heroIdx }).length === 0) return;      // es braucht eine freie (oder geteilte) Zone
      out.push({ name, source });
    });
  };
  pruefe(ps.hand || [], 'hand');
  if (!engine._isSearchBlocked(pi, { source: CARD_NAME }, 'deck')) pruefe(ps.mainDeck || [], 'deck');
  return out.sort((a, b) => a.name.localeCompare(b.name) || a.source.localeCompare(b.source));
}

module.exports = {
  _test: { istAnwender, taugliche },

  // Entkoppeltes Bild für den negierten Zauber (CARD_API „spellVisual"): der Kern der Karte ist das Opfer.
  spellVisual: { impact: { type: 'snake_devour' }, impactMs: 260 },

  // Die CPU spielt diese Karte nicht von sich aus (Opfer des eigenen Helden ohne Bewertung); als Zufallsziel von Call for Help etc. beantwortet sie die Wahlen mit den Standard-Antworten.
  cpuSkipProactive: true,

  /** Pro-Held-Tor: nur ein eigener, aktuell UND dauerhaft kontrollierter Held (nie ein geliehener der Gegenspalte). */
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return true;
    if (heldSeite(gs, pi, heroIdx) !== pi) return false;
    return istAnwender(engine, gs, pi, heroIdx);
  },

  /** Spielerweites Tor (Grauton der Karte): mindestens ein tauglicher Anwender. */
  spellPlayCondition(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps || !engine) return false;
    return (ps.heroes || []).some((h, hi) => istAnwender(engine, gs, pi, hi));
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

      // ── ① Der Anwender wird geopfert ──
      engine._broadcastEvent('play_zone_animation', { type: 'snake_devour', owner: pi, heroIdx, zoneSlot: -1 });
      await engine._delay(700);
      const opfer = await engine.actionDefeatHero(quelle, hero, { reason: CARD_NAME, respectFirstTurnProtection: false, isSacrifice: true });
      if (!opfer?.defeated) {
        // Eine Reaktion hat die Niederlage ersetzt/negiert (oder verhindert): das Opfer ist nicht bezahlt, die Karte ist gespielt, der Rest entfällt.
        // (Ein Extra-Leben-Held gilt weiter als besiegt: `defeated: true`, die Wirkung läuft.)
        engine.log('serket_fizzle', { player: ps.username, reason: 'sacrifice_replaced' });
        engine.sync();
        return;
      }
      if (gs.result) return;

      // ── ② Alle Creatures in seinen Support Zones werden geopfert ──
      const insassen = engine.cardInstances.filter(c => c.zone === 'support' && c.heroIdx === heroIdx && engine.physicalSide(c) === pi && !engine.kreaturImAbgang(c));
      for (const c of insassen) {
        if (gs.result) return;
        if (!engine.cardInstances.includes(c) || c.zone !== 'support') continue;
        await engine.opfereKreatur(c, quelle, {});
      }
      if (gs.result) return;
      engine.sync();

      // ── ③ Creature aus Hand/Deck wählen und in eine freie Zone des Anwenders PLATZIEREN (mit allen Beschwörungs-Kosten) ──
      for (let versuch = 0; versuch < 20; versuch++) {
        const angebot = taugliche(engine, gs, pi, heroIdx, hpVorher);
        if (angebot.length === 0) { engine.log('serket_no_creature', { player: ps.username, hp: hpVorher }); return; }
        const wahl = await engine.promptGeneric(pi, {
          type: 'cardGallery', cards: angebot, title: CARD_NAME,
          description: `Choose a Creature (level ${Math.floor(hpVorher / 100)} or lower) from your hand or deck to place into a free Support Zone of ${hero.name}.`,
          confirmLabel: '🦂 Metamorphosis!', confirmClass: 'btn-success', cancellable: true,
        });
        if (!wahl || !wahl.cardName) return;
        const name = wahl.cardName;
        const source = angebot.some(e => e.name === name && e.source === wahl.source) ? wahl.source : angebot.find(e => e.name === name).source;

        const zonen = engine.beschwoerZonenFuer(pi, name, { heroIdx });
        if (zonen.length === 0) continue;
        let zone = zonen[0];
        if (zonen.length > 1) {
          const gepickt = await engine.promptGeneric(pi, {
            type: 'zonePick', zones: zonen, title: CARD_NAME,
            description: `Place ${name} into a Support Zone of ${hero.name}.`, cancellable: true,
          });
          if (!gepickt) continue;                                      // zurück zur Creature-Wahl
          zone = zonen.find(z => z.heroIdx === gepickt.heroIdx && z.slotIdx === gepickt.slotIdx) || zonen[0];
        }

        // Beschwörungs-Voraussetzungen: Pflicht-Kosten der Creature („Sacrifice … to summon this Creature") werden bezahlt, abbrechbar.
        const kosten = await engine.zahleEffektBeschwoerKosten(name, pi, zone.heroIdx, zone.slotIdx, {
          source: CARD_NAME,
          hookExtras: source === 'deck' ? engine.deckHookExtras() : { _summonedFromPile: 'hand' },
        });
        if (kosten.selbstGelegt) {
          // 500 Piranhas legt sich in `beforeSummon` selbst auf das Brett des Gegners: nur die Quelle abrechnen.
          if (source === 'hand') { const i = ps.hand.indexOf(name); if (i >= 0) engine.takeFromPileSync(ps, 'hand', i); }
          else await engine.deckEntnahme(pi, name, { source: CARD_NAME, shuffle: true });
          engine.sync();
          return;
        }
        if (!kosten.ok) continue;                                      // Kosten abgebrochen/nicht zahlbar → zurück zur Wahl

        let res;
        if (source === 'deck') {
          res = await engine.summonFromDeck(pi, name, zone.heroIdx, zone.slotIdx, {
            mode: 'place', source: CARD_NAME, hookExtras: kosten.extras, placeOpts: { sourceName: CARD_NAME },
          });
        } else {
          res = await engine.placeFromPile(pi, 'hand', name, zone.heroIdx, zone.slotIdx, {
            source: CARD_NAME, placeOpts: { sourceName: CARD_NAME, hookExtras: kosten.extras },
          });
        }
        const inst = res?.inst || null;
        if (!inst) { engine.log('serket_place_failed', { player: ps.username, creature: name }); engine.sync(); return; }

        // Die Sperre hängt an der Instanz: sie endet von selbst, sobald die Creature das Brett verlässt.
        inst.counters = inst.counters || {};
        inst.counters._serketSperre = { side: pi, heroIdx };
        engine.log('serket_metamorphosis', { player: ps.username, hero: hero.name, creature: name, from: source, hp: hpVorher });
        engine.sync();
        return;
      }
    },
  },
};
