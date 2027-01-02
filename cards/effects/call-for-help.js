// ═══════════════════════════════════════════
//  CARD EFFECT: "Call for Help"
//  Spell (Support Magic Lv0, Normal)
//
//  „You can only play this card if a Creature you control was defeated
//   since the start of your turn. Choose a level 2 or lower Spell from
//   your deck or hand and play it immediately as an additional Action,
//   regardless of its level. You can only play any given Spell once per
//   turn with this effect."   (neuer Text, Al 29.8. — cards.json v645)
//
//  ── Umsetzung ─────────────────────────────────────────────────
//  · Spielbedingung `spellPlayCondition`: der Engine-Stempel
//    `ps._lastCreatureDefeatedTurn === gs.turn` (v645, gesetzt an der
//    einen Kreaturentod-Stelle in runHooks) — „seit Beginn deines Zuges"
//    = in diesem Spielerzug (gs.turn zaehlt Spielerzuege).
//  · Auswahl: Galerie ueber alle Normal-, Area- und Attachment-Spells mit Level <= 2 aus Hand
//    UND Deck — je (Name, Quelle) ein Eintrag (Barker-Muster); ohne
//    Call for Help selbst und ohne Namen, die dieser Effekt in diesem
//    Zug schon gespielt hat (`hoptUsed['call-for-help:<pi>:<name>']`).
//  · Aus dem Deck wird DIREKT gegossen (v646, Al) — kein Umweg ueber die
//    Hand; die Karte verlaesst das Deck beim Guss und landet danach im
//    Discard (`_castSpellImmediately`, fromZone 'deck').
//  · „regardless of its level": der Sofort-Guss `_castSpellImmediately`
//    prueft keine Level-/Schulanforderung — die Wahl in der Galerie IST
//    die Freigabe; kein Override noetig.
//  · „play it immediately as an additional Action": der kanonische
//    Sofort-Guss `engine._castSpellImmediately` (v646, aus der
//    Zusatzaktion herausgezogen) — kein Aktionsverbrauch, Caster ist
//    der Held, der Call for Help gespielt hat. Sperren, die auch die
//    normale Aktion traefen (Friendship-Support-Lock, Aktionsblock,
//    spellPlayCondition des Spells), gelten weiter.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Call for Help';
const MAX_LEVEL = 2;
const SPIELBARE_SUBTYPEN = new Set(['normal', 'area', 'attachment']);

function usedKey(pi, name) { return `call-for-help:${pi}:${name}`; }

/**
 * Was der Hero (`feld`/`heroIdx`) mit diesem Effekt JETZT spielen kann: `{ cards, platzVon, eligible }`. Eine Stelle für Spielbarkeit (`canPlayWithHero`: ohne einen wählbaren Spell wäre die
 * Karte wirkungslos) und Auswahl.
 */
function waehlbare(engine, pi, heroIdx, feld) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const db = engine._getCardDB();
  const kannWirken = engine.canHeroPerformAction(feld, heroIdx) && !engine.areActionsBlocked(pi);
  // 16.12.: „level 2 or lower" = AKTUELLE Stufe der Karte (Stufen-Regel). Handkopie (`source 'hand'`, `ort` aus `handUndVorratPlaetze`): mit Handrabatten/-zuschlägen (Ethan −1, Mana Absorbing Crystal +1,
  // Rocky Slime …); Deckkopie: Stapel-Stufe (Castle of the Light Brigade & Co., aber kein Handeffekt).
  const eligible = (name, source = 'deck', ort = null) => {
    const cd = db[name];
    if (!cd || !hasCardType(cd, 'Spell') || name === CARD_NAME) return false;
    // ★ Spielgestalter 22.12.2026 (Areas und Attachments „sollten wählbar sein"): alles, was man als Aktion SPIELT. Reaction- und Surprise-Spells bleiben draußen (sie werden nicht als Aktion gewirkt).
    if (!SPIELBARE_SUBTYPEN.has((cd.subtype || 'Normal').toLowerCase())) return false;
    const stufe = source === 'hand' ? engine.effectiveCardLevel(cd, pi, { ...ort, heroIdx }) : engine.spellStufeUeberall(cd, pi, 'deck');
    if (stufe > MAX_LEVEL) return false;
    // „Only 1 per game" (Divine Gift …): der Sofort-Guss prueft das nicht selbst (S01-11)
    const sc = loadCardEffect(name);
    if ((sc?.oncePerGame || sc?.oncePerGameKey) && ps._oncePerGameUsed?.has(sc.oncePerGameKey || name)) return false;
    // W16g (S01-12): nur anbieten, was nach der Wahl auch wirklich gewirkt werden kann — dieselben Sperren, die sonst erst NACH
    // der Wahl still zum Abbruch fuehrten (Call for Help verpuffte, Zauber blieb im Deck): Wirker/Aktionssperre, Friendship-
    // Support-Lock, `spellPlayCondition`/`canPlayWithHero` des Zaubers (Level/Schule bleiben „regardless of its level“ frei).
    if (!kannWirken) return false;
    // ★ 14.12.2026 („Prüf einmal alle separaten Spellcasting-Wege!"): alle Tore eines Effekt-Gusses (`kannSofortWirken`, ohne Hand/Stufe/Wisdom) statt der Auswahl oben —
    // zusätzlich Divine Gift of Creation, Silence/Eraser Beam, Thalia, Nulled/Silenced, Nasty Prank, Heldenbeschränkungen, Duigno/Mission („as an additional Action") …
    if (!engine.kannSofortWirken(pi, heroIdx, name, feld, { alsZusatzaktion: true })) return false;
    return gs.hoptUsed?.[usedKey(pi, name)] !== gs.turn;
  };
  const cards = [];
  const platzVon = new Map();   // Name → Platz der (ersten) wählbaren Kopie auf der Hand oder in Crestinas Vorrat: gleichnamige Kopien können verschiedene aktuelle Stufen haben
  for (const k of engine.handUndVorratPlaetze(pi)) if (!platzVon.has(k.name) && eligible(k.name, 'hand', k.ort)) { cards.push({ name: k.name, source: 'hand' }); platzVon.set(k.name, k); }
  for (const n of (ps.mainDeck || [])) if (eligible(n, 'deck') && !cards.some(c => c.name === n && c.source === 'deck')) cards.push({ name: n, source: 'deck' });
  cards.sort((a, b) => a.name.localeCompare(b.name) || a.source.localeCompare(b.source));
  return { cards, platzVon, eligible };
}

module.exports = {
  spellPlayCondition(gs, pi) {
    return gs.players[pi]?._lastCreatureDefeatedTurn === gs.turn;
  },

  /** „regardless of its level": der Wirker muss nur einen passenden Spell in Hand oder Deck spielen können. */
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine || gs.players[pi]?._lastCreatureDefeatedTurn !== gs.turn) return true;   // das Tor darüber entscheidet
    if (engine._callForHelpPrueft) return true;   // ein geprüfter Spell fragt selbst die Hand ab
    engine._callForHelpPrueft = true;
    try { return waehlbare(engine, pi, heroIdx, engine.heldSeiteFuer(pi, heroIdx)).cards.length > 0; }
    finally { engine._callForHelpPrueft = false; }
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      const hero = ctx.attachedHero || ps?.heroes?.[heroIdx];   // v1364: geliehener Held (Love Shot, Charme) — physische Seite
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;
      const feld = ctx.cardHeroOwner ?? pi;   // Brettseite des Wirkers (geliehener Held)
      const gescheitert = new Map();   // zu oft abgebrochene Wahlen fallen heraus (ein Automat wählte sonst endlos dieselbe)
      const grenze = engine.isCpuPlayer(pi) || engine._inMctsSim || engine._fastMode ? 2 : 50;
      // Bricht der Spieler die Zielwahl des gewählten Spells ab, wählt er neu (Spielgestalter 25.12.2026) — Karte und Action gehen dabei nicht verloren.
      while (!gs.result) {
        const { cards: alle, platzVon, eligible } = waehlbare(engine, pi, heroIdx, feld);
        const cards = alle.filter(c => (gescheitert.get(`${c.source}:${c.name}`) || 0) < grenze);
        if (cards.length === 0) {
          if (gescheitert.size > 0) { gs._spellCancelled = true; return; }
          engine.log('call_for_help_none', { player: ps.username });
          return;
        }

        const picked = await engine.promptSpellAuswahl(pi, {   // W48a: Zeitfenster der Spell-Auswahl (keine Surprise aktivierbar)
          type: 'cardGallery', cards, title: CARD_NAME,
          description: `Choose a level ${MAX_LEVEL} or lower Spell from your hand or deck and play it immediately as an additional Action, regardless of its level.`,
          confirmLabel: '📣 Call it!', confirmClass: 'btn-success', cancellable: true,   // noch ist nichts gespielt: Abbruch bringt Call for Help zurück
        });
        if (!picked || picked.cancelled || !picked.cardName) { gs._spellCancelled = true; return; }
        const name = picked.cardName;
        const source = picked.source === 'deck' ? 'deck' : (picked.source === 'hand' || platzVon.has(name) ? 'hand' : 'deck');
        const platz = source === 'hand' ? platzVon.get(name) : null;
        const pool = source === 'deck' ? ps.mainDeck : platz?.ausVorrat ? ps.creationZone : ps.hand;
        let poolIndex = platz && pool[platz.idx] === name ? platz.idx : pool.indexOf(name);
        if (poolIndex < 0) { gescheitert.set(`${source}:${name}`, grenze); continue; }
        // Der Zusatz-Guss braucht einen handlungsfaehigen Helden und darf
        // keine Sperre umgehen, die auch die normale Aktion traefe (Friendship-
        // Support-Lock, Aktionsblock). Level/Schule sind per Text egal.
        if (!eligible(name, source, platz?.ausVorrat ? {} : { handIdx: poolIndex })) { gescheitert.set(`${source}:${name}`, grenze); continue; }   // ★ 14.12.2026: dieselben Tore wie die Auswahl (kann sich durch die Abfrage nicht geändert haben, aber sicher ist sicher)

        // v646 (Al): direkt aus Hand ODER Deck giessen, „als waere sie Teil
        // der Hand" — kein Umweg ueber die Hand. Der Guss laeuft ueber den
        // kanonischen Sofort-Guss `_castSpellImmediately` (
        // Aufloesungstiefe, afterSpellResolved, Discard-Routing); Level und
        // Schule prueft er nicht — „regardless of its level".
        // Im Deck gesucht: gemischt wird VOR dem Guss (Q176; der Spell selbst kann ziehen) — ein Abbruch stellt die alte Reihenfolge wieder her.
        const ruecknahme = source === 'deck' ? engine.deckMischenMitRuecknahme(pi) : null;
        if (ruecknahme) poolIndex = pool.indexOf(name);
        const result = await engine._castSpellImmediately(pi, heroIdx, name, {
          fromZone: source, pool, poolIndex, by: CARD_NAME,
          ohneWisdom: true,   // „regardless of its level": keine Wisdom-Abwürfe
          alsZusatzaktion: true,   // v1352 — meldet die Zusatzaktion selbst (`meldeGussAlsAktion`)
          ...(feld !== pi ? { heroOwner: feld } : {}),
        });
        if (result.cancelled) { ruecknahme?.(); gescheitert.set(`${source}:${name}`, (gescheitert.get(`${source}:${name}`) || 0) + 1); continue; }
        if (!gs.hoptUsed) gs.hoptUsed = {};
        gs.hoptUsed[usedKey(pi, name)] = gs.turn;
        // ★ 14.12.2026: hier lief bisher ein ZWEITES `onAnyActionResolved` — `alsZusatzaktion` meldet die Aktion schon (Madame Guillotine, Bleeding zählten sie doppelt).
        engine.log('call_for_help', { player: ps.username, spell: name, from: source, played: true });
        engine.sync();
        return;
      }
    },
  },
};
