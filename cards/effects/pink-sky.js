// ═══════════════════════════════════════════
//  CARD EFFECT: „Pink Sky"
//  Artifact · Cute · PP MOE · Kosten 4
//
//  „Negate the effects of all Creatures both players currently control
//   until the end of your opponent's next turn, except 'Cute'
//   Creatures. This counts as a negative status effect."
//
//  ── SCHABLONE: „Anti Magic Zone" ──────────────────────────────────
//  Dieselbe Bauform, dieselbe Dauer, dieselbe Ausnahmelogik-Stelle:
//    · `actionNegateCreature` je Kreatur statt eines eigenen Status —
//      die Engine erledigt damit Cardinal-Beasts-Immunitaet, die
//      Ablauf-Sweeps und den `clearCountersOnExpire`-Vertrag.
//    · „until the end of your opponent's next turn" =
//      `expiresAtTurn = gs.turn + 2`, `expiresForPlayer = Wirker`.
//      Aufgeraeumt wird zu Beginn des UEBERNAECHSTEN eigenen Zuges,
//      und das IST das Ende des gegnerischen naechsten Zuges.
//    · `selfInflicted: true` nur, damit nach dem Ablauf keine Immunität
//      entsteht. „Defending the Gate" und „Cool Birthday Girl Monia"
//      gelten trotzdem („would be affected by an opponent's card"):
//      `fensterTrotzdem`, wie Null Zone.
//
//  ── „EXCEPT 'CUTE' CREATURES" ─────────────────────────────────────
//  Geprueft ueber `isCuteCreatureInst` (_cute-shared), NICHT ueber den
//  gedruckten Archetyp allein: eine Kreatur im Support einer Heldin mit
//  „Cute Wings" ZAEHLT als Cute und muss deshalb ebenfalls verschont
//  bleiben. Der Kartentext setzt Cute in Anfuehrungszeichen — genau die
//  Schreibweise, die im Spiel „zaehlt als" bedeutet.
//
//  ── „THIS COUNTS AS A NEGATIVE STATUS EFFECT" ─────────────────────
//  Kommt aus `actionNegateCreature`: `negated` steht in STATUS_EFFECTS
//  als negativ, damit greifen Immunitaeten (`negative_status_immune`,
//  Karian, Johanna) und die Gegenmittel von selbst. Hier ist nichts
//  eigenes zu tun — die Zeile im Kartentext beschreibt, was der
//  Standardweg ohnehin tut.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { isCuteCreatureInst } = require('./_cute-shared');

const CARD_NAME = 'Pink Sky';

/** Alle offen liegenden Kreaturen beider Seiten, in Brettreihenfolge. */
function alleKreaturen(engine) {
  const raus = [];
  for (const inst of engine.instanzenNachSeiten()) {
    if (inst.zone !== 'support') continue;
    if (inst.faceDown) continue;
    const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];   // wirksame Daten: Tokens/Artifact Creatures auf dem Brett (Als Sweep 9.10.)
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    raus.push(inst);
  }
  return raus;
}

module.exports = {
  // ── ARTEFAKT-VERTRAG, nicht `hooks.onPlay` ────────────────────────
  // ★★ v1224 (Als Befund 18.9.: „Ich kann Pink Sky nicht aktivieren —
  // in der Hand nicht ausgegraut, aber auf Klick und Drag passiert
  // nichts"). Ursache war der falsche Vertrag: ein ARTEFAKT wird ueber
  // `canActivate` / `resolve` gespielt (Muster „Blueprints"), nicht
  // ueber den `onPlay`-Haken der Zauber. Der Haken wurde schlicht nie
  // gerufen — deshalb blieb die Karte spielbar und tat nichts.
  isTargetingArtifact: false,

  // ★★ Wie „Anti Magic Zone": die Autoerkennung des Loaders haengt an
  // der Schadensklammer, diese Karte teilt aber keinen Schaden aus.
  // Ohne die Handdeklaration waere sie fuer Engine und CPU-Pilot keine
  // Flaechenkarte (Waechter `check-aoe-text`).
  hitsMultipleTargets: true,

  // ★★ v1182 — ENTKOPPELTE BILDER: wird die Karte NEGIERT, laeuft ihr
  // Rumpf nie; dann spielt die Engine diese Bilder.
  spellVisual: {
    impact: { type: 'pink_sky_puff' }, impactMs: 260,
  },

  /**
   * Spielbar, sobald mindestens EINE Kreatur da ist, die die Karte
   * ueberhaupt treffen kann. Stehen nur „Cute"-Kreaturen (oder gar
   * keine) auf dem Brett, waeren die 4 Gold verloren.
   */
  canActivate(gs, pi, engine) {
    if (!engine) return true;
    return alleKreaturen(engine).some(inst => !isCuteCreatureInst(engine, inst) && engine.wirktAufKreatur(inst, pi, CARD_NAME));
  },

  async resolve(engine, pi /*, selectedIds, validTargets */) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return { cancelled: true };

    // „until the end of your opponent's next turn"
    const expiresAtTurn = (gs.turn || 0) + (gs.activePlayer === pi ? 2 : 3);   // im Zug des Gegners gespielt: sein NÄCHSTER Zug ist erst der übernächste
    const expiresForPlayer = pi;

    // ★ W16a (Al, Welle 16 Frage 1: „Ja"): Hand-Reaktionen (Post-Target) über alle Kreaturen, die der Himmel negieren würde (ohne „Cute"):
    // Divine Gift of Rain negiert die Karte, Golden Wings schützt eine gewählte Kreatur (`_cardinalImmune` → `actionNegateCreature` prallt ab).
    // Spell-/Heldenreaktionen (Storm Ring, MOE Shield, Anti Magic Shield, Barrier of Faith …) bleiben zu: ein Artefakt, das keinen Helden trifft.
    // Quelle = schlichtes Objekt (Muster Bottled Lightning); die Negation spielt ihre Bilder über `spellVisual`.
    {
      const ziele = alleKreaturen(engine).filter(inst => !isCuteCreatureInst(engine, inst))
        .map(inst => ({ type: 'creature', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name }));
      const sr = ziele.length
        ? await engine.statusHitSurpriseWindow({ name: CARD_NAME, owner: pi, heroIdx: -1 }, [], 'other', { ziele })
        : null;
      if (sr?.effectNegated) { engine.sync(); return { ok: true }; }
    }

    // ── DER HIMMEL ────────────────────────────────────────────────
    // Brettweit, auf der Hintergrund-Ebene und UEBER den
    // Area-Hintergruenden (Als Vorgabe) — siehe `layer: 'overAreas'`
    // in CARD_API. Er geht VOR den Negierungen raus, damit das Bild
    // die ganze Abfolge traegt statt hinterherzulaufen.
    engine._broadcastEvent('play_zone_animation', {
      type: 'pink_sky', zoneType: 'board', layer: 'overAreas',
      duration: 2000, owner: pi, heroIdx: -1, zoneSlot: -1,
    });
    await engine._delay(260);

    let getroffen = 0;
    let verschont = 0;
    const alle = alleKreaturen(engine);
    await engine.mitSchutzVorab(alle, CARD_NAME, async () => {   // Queen of Kings [B], Board of Kings: alle zugleich — es gilt der Schutz vor dem Schlag
    for (const inst of alle) {
      if (inst.zone !== 'support') continue;
      if (isCuteCreatureInst(engine, inst)) {
        verschont++;
        // Die verschonten Kreaturen bekommen ein eigenes kleines Bild —
        // sonst sieht es aus, als haette die Karte sie uebersehen statt
        // sie auszunehmen.
        engine._broadcastEvent('play_zone_animation', {
          type: 'pink_sky_puff', owner: inst.owner,
          heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
        });
        continue;
      }
      await engine.actionNegateCreature(inst, CARD_NAME, {
        selfInflicted: true,
        fensterTrotzdem: true,   // W71b: globaler Effekt auf bestehende Kreaturen — Monia & Co. dürfen negieren
        sourceOwner: pi,
        gwSourceOwner: pi,   // W17b: Golden Wings – nur der Gegner ist ausgenommen
        expiresAtTurn,
        expiresForPlayer,
        buffKey: '_pink_sky_negated',
        cleansable: true,   // „This counts as a negative status effect."
      });
      getroffen++;
    }
    });

    engine.log('pink_sky', {
      player: ps.username, negated: getroffen, spared: verschont,
    });
    engine.sync();
    return { ok: true };
  },
};
