// ═══════════════════════════════════════════
//  CARD EFFECT: "Demonic Invasion"
//  Spell (Reaction, Destruction Magic Lv1)
//
//  „Play this card immediately when either player summons a Creature. Choose a target and deal damage to it equal to 50 times the number of
//   Creatures summoned before it this turn, to a maximum of 150. You can only play 1 "Demonic Invasion" per turn."
//
//  ── FENSTER ─────────────────────────────────────────────────────────────
//  Das Reaktionsfenster der Beschwörung (`onCreatureSummoned`, Bauform Old Couple / Spy in the Enemy's Camp): es öffnet für JEDE Kreatur, die aufs Feld kommt (Hand, Effekt,
//  Platzierung), und fragt beide Spieler — „either player summons". Ob der Spieler die Kreatur selbst beschworen hat oder der Gegner, ist egal.
//
//  ── „THE NUMBER OF CREATURES SUMMONED BEFORE IT THIS TURN" ───────────────
//  Ein Zähler über BEIDE Spieler und alle Wege (Engine: `runHooks`, `gs._beschworenDiesenZug = { turn, n }`; die Zugnummer zählt je Halbrunde neu). Das Fenster trägt ihn als
//  `vorher` (`hookCtx.vorher`, `engine._summonWindow.vorher`): wie viele Kreaturen in diesem Zug VOR der auslösenden aufs Feld kamen. Die auslösende selbst zählt nicht, Umsetzen
//  (`_isMove`) auch nicht. Schaden = 50 × min(vorher, 3) — Höchstgrenze 150.
//  Bei `vorher === 0` wäre der Schaden 0: die Karte ist dann gar nicht ankettbar (Welle 12, B-06: eine Karte, deren Effekt nutzlos wäre, ist nicht spielbar).
//
//  ── „YOU CAN ONLY PLAY 1 PER TURN" ──────────────────────────────────────
//  Je Spieler und Zug (Stempel `gs.hoptUsed['demonic-invasion:<spieler>'] === gs.turn`), gesetzt schon mit dem Ausspielen (`stempelBeiAktivierung`, Spielgestalter 16.11.2026: auch
//  eine negierte Karte verbraucht die Grenze).
//
//  ── ZIEL UND SCHADEN ────────────────────────────────────────────────────
//  „Choose a target": ein Held oder eine Kreatur, eigene wie gegnerische (die Kreatur, die das Fenster geöffnet hat, ist erlaubt). Die Zielwahl läuft beim AUFLÖSEN über den
//  kanonischen Zauber-Weg (`ctx.promptDamageTarget`, `damageType: 'destruction_spell'`: Schutz, Umleitung, Surprises, Truth-Seeing Eye) mit dem wirkenden Helden als Quelle; nicht
//  abbrechbar (die Karte ist schon bezahlt). EIN Treffer über die ganze Summe, Art `destruction_spell`.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  `play_demonic_invasion` `{ owner, heroIdx, zoneSlot, anzahl }` (app-fx-104): ein Riss in die Höllendimension öffnet sich nahe am Ziel, daraus kommen `anzahl` (= Schaden / 50)
//  „Horned Demon"-Figuren, krachen eine nach der anderen ins Ziel; der Schaden fällt nach dem letzten Aufprall (`TREFFER_MS`, deckt sich mit `app-fx-104`).
// ═══════════════════════════════════════════

const CARD_NAME = 'Demonic Invasion';
const HOPT_KEY = 'demonic-invasion';
const DMG_PRO_KREATUR = 50;
const MAX_KREATUREN = 3;               // Höchstschaden 150

// Zeiten der Animation (deckt sich mit `app-fx-104`): Riss öffnet bis 520 ms, danach kommt je ein Dämon alle STAFFEL_MS, Flug FLUG_MS.
const RISS_MS = 520, STAFFEL_MS = 240, FLUG_MS = 320, NACH_MS = 520;
/** Zeitpunkt des letzten Aufpralls ab Start der Animation (ms). */
const trefferMs = (n) => RISS_MS + (Math.max(1, n) - 1) * STAFFEL_MS + FLUG_MS;

function gestempelt(gs, pi) { return gs.hoptUsed?.[`${HOPT_KEY}:${pi}`] === gs.turn; }
function stempeln(gs, pi) { if (!gs.hoptUsed) gs.hoptUsed = {}; gs.hoptUsed[`${HOPT_KEY}:${pi}`] = gs.turn; }

/** Das offene Beschwörungsfenster (Prüfung: Hook-Kontext der Kette; Auflösung: Engine-Zustand). */
function fensterVon(engine, chainCtx) {
  const ausKette = chainCtx?.hookName === 'onCreatureSummoned' ? (chainCtx.hookCtx || null) : null;
  return ausKette || engine?._summonWindow || null;
}

module.exports = {
  // Wird die Karte NEGIERT, läuft `resolve` nie — die Engine spielt dann dieses Bild.
  spellVisual: { impact: { type: 'flame_strike' }, impactMs: 260 },

  isReaction: true,
  activeIn: ['hand'],
  requiresTarget: true,        // Blinded-Gating (Zielwahl)

  /** Nur als Reaktion, nie proaktiv. */
  spellPlayCondition() { return false; },

  /** „You can only play 1 per turn": schon mit dem Ausspielen verbraucht. */
  stempelBeiAktivierung(engine, pi) { stempeln(engine.gs, pi); },

  /** Nur im Beschwörungsfenster, wenn vor dieser Kreatur schon eine beschworen wurde (sonst 0 Schaden), und einmal je Spieler und Zug. */
  reactionCondition(gs, pi, engine, chainCtx) {
    if (chainCtx?.hookName !== 'onCreatureSummoned') return false;
    const h = chainCtx.hookCtx || null;
    if (!h || !((h.vorher || 0) >= 1)) return false;
    return !gestempelt(gs, pi);
  },

  async resolve(engine, pi, _sel, _val, chain, myIndex) {
    const gs = engine.gs;
    const fenster = fensterVon(engine, null);
    const vorher = fenster?.vorher || 0;
    const anzahl = Math.min(MAX_KREATUREN, vorher);
    if (anzahl < 1) { engine.log('reaction_fizzle', { card: CARD_NAME, reason: 'no creature summoned before' }); return false; }
    const link = chain?.[myIndex];
    stempeln(gs, pi);
    return module.exports._angriff(engine, pi, anzahl, link?.casterOwner ?? pi, Number.isInteger(link?.casterHeroIdx) ? link.casterHeroIdx : (link?.heroIdx ?? -1));
  },

  /** Magic Mirror: dieselbe Zahl Dämonen, das Ziel wählt der Nutzer. */
  spiegelKopie(engine, pi, { heroIdx, heroOwner, kontext }) {
    if (!(kontext?.anzahl > 0)) return null;
    stempeln(engine.gs, pi);
    return this._angriff(engine, pi, kontext.anzahl, heroOwner, heroIdx);
  },
  spiegelKopieGesperrt: (engine, pi) => gestempelt(engine.gs, pi),

  async _angriff(engine, pi, anzahl, casterOwner, casterHeroIdx) {
    const gs = engine.gs, damage = anzahl * DMG_PRO_KREATUR;
    engine.rxKontext(CARD_NAME, pi, { anzahl });

    // Wirker-Instanz für die Zielwahl und die Schadensquelle (Bauform Corpse Explosion): die Karte steht nicht auf dem Brett.
    const inst = engine._trackCard(CARD_NAME, pi, 'hand', casterHeroIdx, -1);
    if (casterOwner !== pi) inst.heroOwner = casterOwner;
    try {
      const ctx = engine._createContext(inst, {});
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'destruction_spell',
        baseDamage: damage,
        title: CARD_NAME,
        description: `${anzahl} demon${anzahl === 1 ? ' pours' : 's pour'} out of the rift! Choose a target and deal ${damage} damage to it.`,
        confirmLabel: `😈 ${damage} Damage!`,
        confirmClass: 'btn-danger',
        cancellable: false,   // pflichtwahl: Kettenglied — die Karte ist schon gespielt
      });
      if (!target) { engine.sync(); return false; }

      const zoneSlot = target.type === 'hero' ? -1 : target.slotIdx;
      engine._broadcastEvent('play_demonic_invasion', { owner: target.owner, heroIdx: target.heroIdx, zoneSlot, anzahl });
      await engine._delay(trefferMs(anzahl) + 100);   // 100 ms Einbau-Versatz des Clients
      engine._broadcastEvent('play_screen_shake', { intensity: anzahl >= 3 ? 'heavy' : 'medium' });

      if (target.type === 'hero') {
        const tgtHero = gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (tgtHero && tgtHero.hp > 0) await ctx.dealDamage(tgtHero, damage, 'destruction_spell');
      } else if (target.cardInstance) {
        await engine.actionDealCreatureDamage(
          { name: CARD_NAME, owner: pi, heroIdx: casterHeroIdx, heroOwner: casterOwner },
          target.cardInstance, damage, 'destruction_spell',
          { sourceOwner: pi, canBeNegated: true },
        );
      }
      engine.log('demonic_invasion', { player: gs.players[pi]?.username, demons: anzahl, damage, target: target.cardName || null });
      await engine._delay(NACH_MS);
      engine.sync();
      return true;
    } finally {
      engine._untrackCard(inst.id);
    }
  },

  _test: { trefferMs, DMG_PRO_KREATUR, MAX_KREATUREN },
};
