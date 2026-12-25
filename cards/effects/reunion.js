// ═══════════════════════════════════════════
//  CARD EFFECT: "Reunion"
//  Spell (Support Magic Lv1, Normal) — PP MSJP
//
//  „You can only play this card while you control no Creatures. Choose up to 4 Creatures with different names from your discard or Deleted pile whose
//   combined levels do not exceed 1/2/3 and place them into the Support Zones of any Heroes you control, but negate their effects until the end of the turn."
//
//  ── Regeln (Spielgestalter 15.12.2026) ──────────────────────────────
//  · Spielbar nur, solange der Spieler KEINE Creature kontrolliert (`spellPlayCondition`; verdeckte Karten in Support Zones sind keine Creatures; Tokens zählen,
//    wenn sie Creatures sind). Die Bedingung wird in `onPlay` noch einmal geprüft (Kettenfenster zwischen Spielen und Auflösen).
//  · „1/2/3" = Support-Magic-Stufe des ANWENDERS, mindestens 1 (auch bei Stufe 0 gilt 1), höchstens 3 (`schoolLevelMitSupport`: Xals Support-Stapel zählen mit,
//    harte Negierung → 0 → 1).
//  · Kandidaten: Creatures (strikt „Creature"; Artifact-Creatures nicht, `isSummonablePileCreature`; Gigantisaur/Ifrit & Co. sperrt `darfAusAblageAufsFeld`) aus der EIGENEN Ablage
//    UND dem EIGENEN Deleted Pile, je NAME einmal („different names": liegt ein Name in beiden Stapeln, zählt die Kopie mit der niedrigeren wirksamen Stufe, Ablage zuerst).
//    Die Stufe ist die wirksame (`effectiveCardLevel` mit `pileSide`: Lethe-Stempel, Reduzierer), nicht die gedruckte. Mehrfach-Wahl mit Stufen-Budget:
//    `cardGalleryMulti` + `maxBudget` (Herkunftsabzeichen DISCARD / DELETED), bis zu 4 Karten, so viele wie freie Zonen. Stufe-0-Creatures kosten nichts: auch die schwächste
//    Nutzung (Budget 1) erlaubt 4 verschiedene Lv-0-Creatures.
//  · Platziert wird in die freien Support Zones BELIEBIGER eigener Helden (`beschwoerZonenFuer … nachKontrolle`): auch KO-/handlungsunfähige Helden und Zonen ohne Zauberstufe —
//    „place" (Held und Schule egal, keine Beschwörungskosten). Der Spieler bestimmt die Zone je Creature (bei genau einer freien Zone automatisch); „Zurück" bricht den ganzen
//    Zauber ab (Karte zurück auf die Hand, nichts verbraucht), solange noch nichts liegt.
//  · „place" ist für andere Effekte eine Beschwörung (CLAUDE.md, 15.12.2026): Platzieren über die EINE Stelle (`summonFromDiscard … mode:'place'` bzw. `placeFromPile` aus dem
//    Deleted Pile) → On-Summon-Fenster/-Hooks, `onCardEnterZone`, Zähler „Creatures beschworen", Signal „aus der Ablage beschworen" (Aeterna). Die EIGENEN Effekte der Creatures
//    (`onPlay`) laufen nicht: `negateEffects` (Zähler `negated` + `negated_placement`), bis zum Ende des Zuges (Buff `reunion_negated`, fällt zu Beginn des nächsten Zuges des
//    Gegners — dieselbe Frist wie Hockey Genie / The Master's Key; `check-zugfristen.js` kennt `reunion`).
//  · Abbruch/Fehlschlag: Auswahl abgebrochen oder keine Kandidaten/freie Zone → `gs._spellCancelled` (Karte bleibt unverbraucht auf der Hand).
//
//  Animation (warm und fröhlich — ein Wiedersehen der Creature-Familie), app-fx-110.jsx:
//    `reunion_arrival`  jede Creature kommt mit eigenem Goldschein, aufsteigenden Herzen und Konfetti auf ihrer Zone an (nacheinander, 380-ms-Takt)
//    `reunion_family`   nach der letzten Landung antworten ALLE gelegten Zonen gleichzeitig: ein großes gemeinsames Herz pro Zone, Ring, Funken — die Familie ist wieder beisammen
// ═══════════════════════════════════════════

const { isSummonablePileCreature, hasCardType, baseCardName } = require('./_hooks');
const { schoolLevelMitSupport } = require('./_cute-shared');
const { ablageAusgangGesperrt } = require('./_pfad-shared');

const CARD_NAME = 'Reunion';
const MAX_PICKS = 4;
const ANIM_ARRIVE = 'reunion_arrival';
const ANIM_FAMILY = 'reunion_family';
const NEG_BUFF = 'reunion_negated';
const STAGGER_MS = 380;   // Takt zwischen den Ankünften
const FAMILY_MS = 900;    // Dauer der gemeinsamen Schlussszene (Lebensdauer der Animation ~1000 ms)

/** `true`, wenn `pi` keine Creature kontrolliert (Support-Zonen-Karten, aufgedeckt; auch Tokens, die Creatures sind). */
function controlsNoCreatures(engine, pi) {
  const cardDB = engine._getCardDB();
  for (const c of (engine.cardInstances || [])) {
    if (!c || c.zone !== 'support' || c.faceDown) continue;
    if (engine.kontrolleurVon(c) !== pi) continue;
    const cd = engine.getEffectiveCardData?.(c) || cardDB[c.name];
    if (cd && hasCardType(cd, 'Creature')) return false;   // auch gemischte Typen („Artifact/Creature", Creature/Token)
  }
  return true;
}

/** Stufen-Budget: Support-Magic-Stufe des Anwenders, auf [1, 3] begrenzt (Stufe 0 gilt als 1). */
function levelBudget(engine, seite, heroIdx) {
  const sm = heroIdx != null && heroIdx >= 0 ? schoolLevelMitSupport(engine, 'Support Magic', seite, heroIdx) : 0;
  return Math.max(1, Math.min(3, sm));
}

/** Galerie-Einträge [{ name, level, source: 'discard' | 'deleted' }], je Name einmal; die Stufe ist die wirksame. */
function kandidaten(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const cardDB = engine._getCardDB();
  const proName = new Map();
  const nimm = (name, source) => {
    const cd = cardDB[name];
    if (!cd || cd.cardType !== 'Creature' || !isSummonablePileCreature(cd, name)) return;
    if (!engine.darfAusAblageAufsFeld(name)) return;
    if (!engine.platzierbar(name, pi, { quelle: source })) return;   // PLATZIER-REGEL (engine.platzierbar): Pflichtkosten und Beschränkungen der Creature gelten
    const level = engine.effectiveCardLevel(cd, pi, { pileSide: source });
    const alt = proName.get(name);
    if (!alt || level < alt.level) proName.set(name, { name, level, source });   // gleiche Stufe: die zuerst gesehene (Ablage) bleibt // stufe-ok: Kreatur, kein Spell (Galerie trägt die wirksame Stufe der Kreatur)
  };
  if (!ablageAusgangGesperrt(engine, pi)) for (const n of (ps.discardPile || [])) nimm(n, 'discard');
  for (const n of (ps.deletedPile || [])) nimm(n, 'deleted');
  return [...proName.values()].sort((a, b) => a.level - b.level || a.name.localeCompare(b.name)); // stufe-ok: Kreatur, kein Spell (Galerie trägt die wirksame Stufe der Kreatur)
}

/** Freie Zonen auf allen Helden, die `pi` kontrolliert (auch KO), ohne die bereits eingeplanten. */
function freieZonen(engine, pi, name, geplant) {
  return engine.beschwoerZonenFuer(pi, name, { nachKontrolle: true, auchGeloeschte: true, source: CARD_NAME, platzAus: 'discard' })
    .filter(z => !geplant.some(g => (g.zone.owner ?? pi) === (z.owner ?? pi) && g.zone.heroIdx === z.heroIdx && g.zone.slotIdx === z.slotIdx));
}

/** Liegt eine Creature bis Stufe `cap` bereit, die irgendwo Platz hat? */
function platzierbareMitStufe(engine, pi, cap) {
  return kandidaten(engine, pi).some(k => k.level <= cap && freieZonen(engine, pi, k.name, []).length > 0);   // stufe-ok: Kreatur
}

module.exports = {
  // ★ ENTKOPPELTES ZAUBERBILD (v1181): wird der Zauber negiert, läuft der Rumpf nie — die Engine spielt dann dieses Bild.
  spellVisual: { impact: { type: ANIM_ARRIVE }, impactMs: 500 },

  // „You can only play this card while you control no Creatures."
  // Ohne Creature mit freier Zone (oder unter einer Beschwörungssperre) wäre sie wirkungslos → gesperrt.
  spellPlayCondition: (gs, pi, engine) => (engine
    ? controlsNoCreatures(engine, pi) && !gs.players[pi]?.summonLocked && platzierbareMitStufe(engine, pi, 3)
    : true),
  // Je Wirker: seine Support-Magic-Stufe muss für mindestens eine Creature reichen.
  canPlayWithHero: (gs, pi, heroIdx, cd, engine) => !engine || platzierbareMitStufe(engine, pi, levelBudget(engine, engine.heldSeiteFuer(pi, heroIdx), heroIdx)),

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }
      const heroIdx = ctx.cardHeroIdx;
      const seite = ctx.cardHeroOwner ?? pi;   // Brettseite des Anwenders (geliehener Held)

      if (!controlsNoCreatures(engine, pi)) {   // zwischen Spielen und Auflösen kam eine Creature aufs Feld
        engine.log('reunion_fizzle', { player: ps.username, reason: 'controls_creature' });
        gs._spellCancelled = true;
        return;
      }

      const cap = levelBudget(engine, seite, heroIdx);
      const galerie = kandidaten(engine, pi).filter(k => k.level <= cap); // stufe-ok: Kreatur, kein Spell (Galerie trägt die wirksame Stufe der Kreatur)
      const freiGesamt = engine.beschwoerZonenFuer(pi, CARD_NAME, { nachKontrolle: true, auchGeloeschte: true, source: CARD_NAME }).length;
      if (galerie.length === 0 || freiGesamt === 0) {
        engine.log('reunion_fizzle', { player: ps.username, reason: galerie.length === 0 ? 'no_creatures' : 'no_free_zones' });
        gs._spellCancelled = true;
        return;
      }

      // ① Wahl: bis zu 4 verschiedene Creatures, Stufen-Summe ≤ cap (Budget-Galerie, Stufe-0 kostet nichts)
      const wahl = await engine.promptGeneric(pi, {
        type: 'cardGalleryMulti',
        cards: galerie,
        selectCount: Math.min(MAX_PICKS, freiGesamt),
        minSelect: 1, distinctNames: true,
        maxBudget: cap,
        costKey: 'level',
        budgetLabel: 'Levels',
        title: CARD_NAME,
        description: `Choose up to ${MAX_PICKS} Creatures with different names from your discard or Deleted pile whose combined levels do not exceed ${cap}. They are placed into the Support Zones of your Heroes with their effects negated until the end of the turn.`,
        confirmLabel: 'Reunite!',
        confirmClass: 'btn-success',
        cancellable: true,
        showCardLeft: CARD_NAME,
      });
      if (!wahl || wahl.cancelled || !Array.isArray(wahl.selectedCards) || wahl.selectedCards.length === 0) {
        gs._spellCancelled = true;
        return;
      }

      // Antwort prüfen (Namen eindeutig, aus der Galerie, Stufen-Summe, Anzahl)
      const idxs = Array.isArray(wahl.selectedIndices) ? wahl.selectedIndices : null;
      const gewaehlt = [];
      const gesehen = new Set();
      wahl.selectedCards.forEach((n, i) => {
        const eintrag = (idxs && galerie[idxs[i]] && galerie[idxs[i]].name === n) ? galerie[idxs[i]] : galerie.find(k => k.name === n);
        if (!eintrag || gesehen.has(baseCardName(eintrag.name))) return;
        gesehen.add(baseCardName(eintrag.name));
        gewaehlt.push(eintrag);
      });
      const summe = gewaehlt.reduce((s, k) => s + k.level, 0); // stufe-ok: Kreatur, kein Spell (Galerie trägt die wirksame Stufe der Kreatur)
      if (gewaehlt.length === 0 || gewaehlt.length > MAX_PICKS || summe > cap || gewaehlt.length > freiGesamt) {
        engine.log('reunion_invalid_pick', { player: ps.username, sent: wahl.selectedCards, accepted: gewaehlt.map(k => k.name), levels: summe, cap, freeZones: freiGesamt });
        gs._spellCancelled = true;
        return;
      }

      // ② Zonen: je Creature eine freie Zone eines beliebigen eigenen Helden (genau eine → automatisch). „Zurück" bricht den Zauber ab, solange nichts liegt.
      const plan = [];
      for (let i = 0; i < gewaehlt.length; i++) {
        const k = gewaehlt[i];
        const zonen = freieZonen(engine, pi, k.name, plan);
        if (zonen.length === 0) continue;   // keine Zone mehr (Race) — diese Creature bleibt, wo sie ist
        let zone;
        if (zonen.length === 1) zone = zonen[0];
        else {
          const pick = await ctx.promptZonePick(zonen, {
            title: CARD_NAME,
            description: `Place ${k.name} (${i + 1}/${gewaehlt.length}) into a free Support Zone of one of your Heroes.`,
            cancellable: true,
            cancelLabel: '← Cancel',
            showCardLeft: k.name,
          });
          if (!pick || pick.cancelled) { gs._spellCancelled = true; return; }
          zone = zonen.find(z => (z.owner ?? pi) === (pick.owner ?? pi) && z.heroIdx === pick.heroIdx && z.slotIdx === pick.slotIdx) || zonen[0];
        }
        plan.push({ k, zone });
      }
      if (plan.length === 0) { gs._spellCancelled = true; return; }

      // ③ Platzieren, eine nach der anderen: Familie kommt zusammen
      const naechster = engine.opponentOf(gs.activePlayer);
      const gelegt = [];
      for (let i = 0; i < plan.length; i++) {
        const { k, zone } = plan[i];
        const feld = zone.owner ?? pi;
        const placeOpts = { negateEffects: true, countAsSummon: true, animationType: ANIM_ARRIVE };
        let res = null;
        if (k.source === 'discard') {
          const pile = ps.discardPile || [];
          let idx = engine._letheLowestStampIdx ? engine._letheLowestStampIdx(ps, 'discard', k.name) : pile.indexOf(k.name);
          if (idx < 0) idx = pile.indexOf(k.name);
          if (idx >= 0) {
            res = await engine.summonFromDiscard(pi, pi, idx, zone.heroIdx, zone.slotIdx, {
              mode: 'place', source: CARD_NAME, ...(feld !== pi ? { heldSeite: feld } : {}), placeOpts,
            });
          }
        } else if ((ps.deletedPile || []).includes(k.name)) {
          res = await engine.placeFromPile(pi, 'deleted', k.name, zone.heroIdx, zone.slotIdx, {
            source: CARD_NAME, ...(feld !== pi ? { heldSeite: feld } : {}), placeOpts,
          });
        }
        const inst = (res && res.inst) ? res.inst : (res && res.name ? res : null);   // actionPlaceCreature liefert die Instanz
        if (inst) {
          // „negate their effects until the end of the turn": die Negation fällt zu Beginn des nächsten Zuges des Gegners
          await engine.actionAddCreatureBuff(inst, NEG_BUFF, {
            expiresAtTurn: gs.turn + 1, expiresForPlayer: naechster,
            clearCountersOnExpire: ['negated', 'negated_placement'],
            source: CARD_NAME, ignoreGateShield: true,
          });
          gelegt.push({ inst, feld, zone });
        }
        engine.sync();
        if (i < plan.length - 1) await engine._delay(STAGGER_MS);
      }

      if (gelegt.length === 0) { gs._spellCancelled = true; return; }

      // ④ Schlussszene: alle wiedervereinten Zonen antworten gemeinsam (nur ab 2 Creatures — eine allein hat ihr eigenes Willkommen)
      if (gelegt.length >= 2) {
        for (const g of gelegt) {
          engine._broadcastEvent('play_zone_animation', { type: ANIM_FAMILY, owner: g.feld, heroIdx: g.zone.heroIdx, zoneSlot: g.zone.slotIdx });
        }
        await engine._delay(FAMILY_MS);
      }

      engine.log('reunion', {
        player: ps.username, placed: gelegt.map(g => g.inst.name), levels: summe, cap, heroIdx,
      });
      engine.sync();
    },
  },
};
