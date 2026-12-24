'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Unwarranted Burst of Courage"
//  Spell (Normal, Lv1, Summoning Magic, inherent additional Action)
//
//  „Choose a Creature you control and increase its level by up to 1/2/3 until the end of the turn. This counts as an additional Action."
//
//  ── AUSLEGUNG ───────────────────────────────────────────────────────────
//  • Subtyp seit 4.12.2026 NORMAL (vorher Reaction): „This counts as an additional Action" = `inherentAction: true` — die Karte kostet keine Aktion (Main Phase: spielbar, Action Phase:
//    verbraucht die Aktion nicht), Vorbild Deadly Poison.
//  • „1/2/3" = das Summoning-Magic-Level des Nutzers (`effectiveSchoolLevelForCaster`, zählt auch Ability-Stapel in Support Zones): Lv 1 → bis 1, Lv 2 → bis 2, Lv 3 und höher → bis 3.
//    „up to": der Spieler wählt 1..N (weniger geht, keine Erhöhung nicht — wer nicht erhöhen will, bricht ab; die Karte bleibt dann auf der Hand).
//  • „a Creature you control": jede offen liegende eigene Kreatur MIT Level (Artifact Creatures haben keins — Als Ruling 9.10. —, `hasNumericCreatureLevel`); Kontrolle zählt, nicht die Seite.
//  • „increase its level … until the end of the turn": Engine `levelBisZugende` — `counters.level` steigt (Zahl-Popup + `level_change`-Hooks wie bei jeder Stufenänderung), der angewandte Betrag
//    steht an der Instanz und fällt in `switchTurn` (`_zugendeLevelZurueck`) wieder ab. Mehrere Erhöhungen im selben Zug summieren sich.
//  • ★ SYNERGIE MIT GARIUS & Co.: `effectiveCardLevel` liest für Brett-Instanzen jetzt `counters.level` mit — Garius' „same or a lower level", Betrayal, Capture, Diplomacy, Explosion Toss
//    und `kreaturLevelJetzt` (Todes-Info, Core Explosion …) sehen die erhöhte Stufe. Garius opfert die Kreatur also als Lv N+1 und holt entsprechend höher.
//  • CPU: spielt die Karte nicht von selbst (`cpuSkipProactive` — ohne Kombo wäre es verschenkt); in Abfragen nimmt sie die höchste Erhöhung.
//
//  ── Bild und Klang ─────────────────────────────────────────────────────
//  `play_zone_animation` `courage_burst` (Client: ANIM_REGISTRY, app-fx-80, Pixelart): Stoßring am Fuß, Pfeile (je Stufe einer) steigen auf, Funken. Klang in ZONE_ANIM_SFX.
// ═══════════════════════════════════════════

const { hasCardType, hasNumericCreatureLevel } = require('./_hooks');

const CARD_NAME = 'Unwarranted Burst of Courage';
const SCHULE = 'Summoning Magic';
const ANIM_MS = 900;
const ANIM_ANWENDEN_MS = 480;   // ab hier steigt das Level (Pfeile haben die Kreatur erreicht)

/** Die eigenen Kreaturen, deren Level steigen darf (offen, Creature, mit Level). */
function eigeneKreaturen(engine, pi) {
  const cardDB = engine._getCardDB();
  const out = [];
  for (const inst of engine.cardInstances) {
    if ((inst.controller ?? inst.owner) !== pi) continue;
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if (inst.counters?.untargetable_all) continue;   // Thicket: „cannot be chosen by cards and effects"
    if (engine.kreaturImAbgang?.(inst)) continue;   // schon geopfert/besiegt, nur noch nicht abgewickelt
    const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
    if (!cd || !hasCardType(cd, 'Creature') || !hasNumericCreatureLevel(cd)) continue;
    out.push(inst);
  }
  return out;
}

function zielliste(engine, pi) {
  return eigeneKreaturen(engine, pi).map(inst => ({
    id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`,
    type: 'equip', owner: inst.owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
    cardName: inst.name, cardInstance: inst,
  }));
}

/** „1/2/3": Summoning-Magic-Level des Nutzers, 1..3. */
function hoechstBetrag(engine, pi, heroIdx) {
  let lvl = 0;
  try { lvl = engine.effectiveSchoolLevelForCaster(SCHULE, pi, heroIdx) || 0; } catch { lvl = 0; }
  return Math.max(1, Math.min(3, lvl));
}

module.exports = {
  inherentAction: true,      // „This counts as an additional Action."
  requiresTarget: true,      // wählt beim Wirken eine eigene Kreatur (Blinded-Prüfung: eigener Kandidat genügt)
  cpuSkipProactive: true,

  /** Spielbar nur mit einer eigenen Kreatur, deren Level sich erhöhen lässt. */
  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true;
    return eigeneKreaturen(engine, pi).length > 0;
  },

  cpuResponse(engine, kind, payload) {
    if (kind === 'effectTarget' && (payload?.config?.title === CARD_NAME || payload?.config?.source === CARD_NAME)) {
      const ziele = (payload.validTargets || []).filter(t => !t.ineligible);
      return ziele.length ? [ziele[0].id] : undefined;
    }
    if (kind === 'generic' && payload?.type === 'optionPicker' && payload.title === CARD_NAME) {
      const opts = payload.options || [];
      return opts.length ? { optionId: opts[opts.length - 1].id } : undefined;
    }
    return undefined;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      if (!gs.players[pi]) { gs._spellCancelled = true; return; }

      const ziele = zielliste(engine, pi);
      if (ziele.length === 0) { gs._spellCancelled = true; return; }

      // 1) Die Kreatur
      const ids = await engine.promptEffectTarget(pi, ziele, {
        title: CARD_NAME, source: CARD_NAME,
        description: 'Choose a Creature you control. Its level is increased until the end of the turn.',
        confirmLabel: '💪 Be brave!', confirmClass: 'btn-success',
        cancellable: true, maxTotal: 1, minRequired: 1,
      });
      const id = Array.isArray(ids) ? ids[0] : ids;
      const wahl = ziele.find(t => t.id === id) || null;
      if (!wahl) { gs._spellCancelled = true; return; }
      const inst = wahl.cardInstance;

      // 2) Wie viel („up to 1/2/3")
      const maximal = hoechstBetrag(engine, pi, heroIdx);
      let betrag = maximal;
      if (maximal > 1) {
        const antwort = await engine.promptGeneric(pi, {
          type: 'optionPicker',
          title: CARD_NAME,
          message: `Increase ${inst.name}'s level by how much? (up to ${maximal})`,
          options: Array.from({ length: maximal }, (_, i) => ({ id: String(i + 1), label: `+${i + 1}`, description: `Level +${i + 1} until the end of the turn`, color: '#e8b820' })),
          cancellable: true,
        });
        const n = Number(antwort?.optionId);
        if (!antwort || antwort.cancelled || !Number.isInteger(n) || n < 1 || n > maximal) { gs._spellCancelled = true; return; }
        betrag = n;
      }

      // Zwischenzeitlich verändert (Kette)?
      if (inst.zone !== 'support' || inst.faceDown || (inst.controller ?? inst.owner) !== pi) return;

      // 3) Bild, dann die Erhöhung
      engine._broadcastEvent('play_zone_animation', { type: 'courage_burst', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot, stufen: betrag, duration: ANIM_MS });
      await engine._delay(ANIM_ANWENDEN_MS);
      if (inst.zone !== 'support') return;
      const gewonnen = await engine.levelBisZugende(inst, betrag, { source: CARD_NAME, sourceOwner: pi });
      engine.log('unwarranted_burst_of_courage', { player: gs.players[pi]?.username, creature: inst.name, amount: gewonnen, level: engine.kreaturLevelJetzt(inst) });
      await engine._delay(ANIM_MS - ANIM_ANWENDEN_MS);
      engine.sync();
    },
  },
};
