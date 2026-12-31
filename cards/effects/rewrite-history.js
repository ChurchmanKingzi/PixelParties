// ═══════════════════════════════════════════
//  CARD EFFECT: "Rewrite History"
//  Spell (Magic Arts Lv1, Normal) — zusaetzliche Aktion
//
//  „Choose a level 1/2/3 or lower Creature from your discard pile that was
//   defeated by an opponent's card or effect since the end of your last
//   turn and place it into the same Support Zone it was in when it was
//   defeated. This does not trigger that Creature's on-summon effects.
//   This counts as an additional Action."
//
//  ── AUSLEGUNG ─────────────────────────────────────────────────────
//  • Stufengrenze = Magic-Arts-Stufe des Wirkers (1–3), wie bei Create
//    Illusion; verglichen wird das WIRKSAME Level (`effectiveCardLevel`).
//  • „Defeated by an opponent's card or effect": der Engine-Hub fuer
//    `onCreatureDeath` fuehrt `ps._rewriteLog` (Name, Zug, physische
//    Brettseite, Held, Zone) fuer jede Kreatur, deren Verursacher dem
//    Besitzer der Kreatur gegenueber gegnerisch ist. Statustode (Gift,
//    Feuer, Bleed; Spielgestalter 31.12.2026: bei keiner Karte), Selbsttode,
//    Todesfaelle ohne bekannten Verursacher und GELOESCHTE Kreaturen
//    nicht (letztere liegen nicht in der Ablage).
//  • „Since the end of your last turn": Tode in Zuegen NACH meinem
//    vorigen eigenen Zug (`ps._rhVorigerZug`, in `startTurn` gestempelt),
//    also der Gegnerzug und der laufende eigene.
//  • Die Karte muss noch in MEINER Ablage liegen; ihre Zone muss FREI sein
//    (oder, Alice-Teilung, nur noch gleichnamige Kopien halten).
//    Wer stirbt und dessen Zone besetzt ist, steht nicht zur Wahl.
//  • „Place … does not trigger on-summon effects": Wiederbelebung im Modus
//    `revive` der Ablage-Stelle (kein onPlay/onCardEnterZone, nur `onRevive`).
// ═══════════════════════════════════════════

const { isSummonablePileCreature, hasCardType, heldSeite } = require('./_hooks');
const { canShareInto } = require('./_alice-shared');

const CARD_NAME = 'Rewrite History';

// ★ Al 18.12.2026 (Alice-Teilung bei Effekt-Beschwörungen): starb eine Kopie aus einem Alice-Stapel, liegen in ihrer Zone noch die
// GLEICHNAMIGEN Kopien — diese Zone ist trotzdem ein gültiger Landeplatz (W63a). Mit `engine`/`pi`/`name` zählt sie als frei, wenn
// `pi` dorthin teilt (`canShareInto`); die Ablage-Stelle (`summonFromDiscard` → `safePlaceInSupport`) stapelt dann dazu.
function zoneFrei(gs, side, heroIdx, slot, engine = null, pi = null, name = null) {
  const hero = gs.players[side]?.heroes?.[heroIdx];
  if (!hero?.name) return false;
  const zone = gs.players[side]?.supportZones?.[heroIdx]?.[slot];
  if (!Array.isArray(zone)) return false;   // die Zone gibt es nicht mehr (Zusatzzone einer inzwischen entfernten Flying Island in the Sky)
  if (zone.length === 0) return true;
  return !!(engine && name && canShareInto(engine, pi, heroIdx, slot, name, side));
}

/** Gueltige Protokolleintraege: [{ eintrag, level }] */
function kandidaten(engine, pi, maxLevel) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps || maxLevel <= 0) return [];
  const db = engine._getCardDB();
  const seit = ps._rhVorigerZug ?? 0;
  const out = [];
  for (const e of (ps._rewriteLog || [])) {
    if (e.turn <= seit) continue;
    if (!(ps.discardPile || []).includes(e.name)) continue;
    if (!engine.darfAusAblageAufsFeld(e.name)) continue;
    const cd = db[e.name];
    if (!cd || !isSummonablePileCreature(cd, e.name)) continue;
    if (hasCardType(cd, 'Token') || cd.subtype === 'Token') continue;
    const level = engine.effectiveCardLevel(cd, pi, { pileSide: 'discard' });
    if (level > maxLevel) continue;
    if (!zoneFrei(gs, e.side, e.heroIdx, e.zoneSlot, engine, pi, e.name)) continue;
    if (!engine.platzierbar(e.name, pi, { seite: e.side, heroIdx: e.heroIdx, quelle: 'discard' })) continue;   // Platzier-Regel (`engine.platzierbar`): Beschränkungen und Pflichtkosten der Creature gelten
    out.push({ eintrag: e, level });
  }
  return out;
}

function maxLevelFuer(engine, ctxOrPi, heroIdx, feld) {
  const gs = engine.gs;
  const ps = gs.players[feld];
  const stufe = engine.heroSchoolLevel('Magic Arts', feld, heroIdx);   // W4a: harte Negierung -> Stufe 0
  return Math.max(1, Math.min(stufe, 3));
}

module.exports = {
  blockedByPileLock: true,   // Knight of Kings [B]: aus Deck/Ablage kommt nichts → unspielbar statt wirkungslos
  inherentAction: true,
  cpuMeta: { scalesWithSchool: 'Magic Arts' },

  /** Grau, solange nirgends ein Kandidat steht (hoechste moegliche Stufe 3). */
  spellPlayCondition(gs, pi, engine) {
    if (!engine) return false;
    return kandidaten(engine, pi, 3).length > 0;
  },

  /** Je Wirker: seine Magic-Arts-Stufe muss fuer mindestens einen Kandidaten reichen. */
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return false;
    return kandidaten(engine, pi, maxLevelFuer(engine, pi, heroIdx, heldSeite(gs, pi, heroIdx))).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      const feld = ctx.cardHeroOwner ?? pi;
      const heroIdx = ctx.cardHeroIdx;
      if (!ps) return;

      const maxLevel = maxLevelFuer(engine, ctx, heroIdx, feld);
      const alle = kandidaten(engine, pi, maxLevel);
      if (alle.length === 0) { gs._spellCancelled = true; return; }

      // Galerie: je Name einmal.
      const namen = [...new Set(alle.map(k => k.eintrag.name))]
        .sort((a, b) => a.localeCompare(b))
        .map(name => ({ name, source: 'discard' }));
      const pick = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: namen,
        title: CARD_NAME,
        description: `Choose a Lv${maxLevel} or lower Creature that was defeated by an opponent's card or effect since the end of your last turn.`,
        confirmLabel: '⏪ Rewrite History!',
        confirmClass: 'btn-info',
        cancellable: true,
      });
      if (!pick || pick.cancelled || !pick.cardName) { gs._spellCancelled = true; return; }
      const name = pick.cardName;

      // Mehrere Todesplaetze desselben Namens: Spieler waehlt.
      let treffer = alle.filter(k => k.eintrag.name === name);
      if (treffer.length === 0) { gs._spellCancelled = true; return; }
      let wahl = treffer[0];
      if (treffer.length > 1) {
        const opt = await engine.promptGeneric(pi, {
          type: 'optionPicker',
          title: CARD_NAME,
          description: `${name} was defeated in several Support Zones. Where should it return?`,
          options: treffer.map((k, i) => {
            const h = gs.players[k.eintrag.side]?.heroes?.[k.eintrag.heroIdx];
            return { id: String(i), label: `${h?.name || 'Hero'} — Zone ${k.eintrag.zoneSlot + 1}` };
          }),
          cancellable: true,
        });
        if (!opt || opt.cancelled) { gs._spellCancelled = true; return; }
        wahl = treffer[parseInt(opt.optionId, 10)] || treffer[0];
      }

      const e = wahl.eintrag;
      // `mode: 'revive'` löst keine Beschwörungs-Effekte aus und bezahlt darum selbst nichts — die Pflichtkosten der Creature gelten trotzdem (Platzier-Regel).
      if (!(await engine.platzKosten(name, e.side, e.heroIdx, e.zoneSlot, pi, CARD_NAME, { quelle: 'discard' }))) { gs._spellCancelled = true; return; }
      const idx = (ps.discardPile || []).indexOf(name);
      if (idx < 0 || !zoneFrei(gs, e.side, e.heroIdx, e.zoneSlot, engine, pi, name)) { gs._spellCancelled = true; return; }

      engine._broadcastEvent('play_zone_animation', {
        type: 'time_rewind', owner: e.side, heroIdx: e.heroIdx, zoneSlot: e.zoneSlot,
      });
      await engine._delay(500);

      const res = await engine.summonFromDiscard(pi, pi, idx, e.heroIdx, e.zoneSlot, {
        mode: 'revive', source: CARD_NAME, heldSeite: e.side, flug: false, festeZone: true,
      });
      if (!res?.inst) { if (!engine.raeumtNegiert(name)) gs._spellCancelled = true; engine.sync(); return; }   // negiert (Off Duty …) ist gespielt, kein Abbruch

      // Eintrag verbrauchen.
      const li = (ps._rewriteLog || []).indexOf(e);
      if (li >= 0) ps._rewriteLog.splice(li, 1);

      engine.log('rewrite_history', { player: ps.username, creature: name, hero: e.heroIdx, zone: e.zoneSlot });
      engine.sync();
    },
  },
};
