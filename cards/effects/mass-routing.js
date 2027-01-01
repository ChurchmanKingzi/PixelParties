// ═══════════════════════════════════════════
//  CARD EFFECT: „Mass Routing"
//  Spell (Decay Magic Lv 1, PP SOD) — steht auf der Bannliste
//
//  „Shuffle all Creatures on the board up to level 1/2/3 back into
//   their original owners' decks. Then, both players draw 1 card for
//   each of their Creatures shuffled back by this effect."
//
//  (Zug je Kreatur von 2 auf 1 gesenkt — Als Vorgabe 12.9.)
//
//  BAUART
//  ──────
//  • ★ „1/2/3" IST DAS DECAY-MAGIC-LEVEL DES NUTZERS — dieselbe Lesart
//    wie bei Create Illusion und Iceage. Gelesen mit
//    `effectiveSchoolLevelForCaster`, das Ability-Stapel in Support
//    Zones mitzaehlt, und auf 1..3 begrenzt.
//
//  • ★ GEPRUEFT WIRD DAS WIRKSAME LEVEL (`getEffectiveCardData`), nicht
//    der Datenbankwert — sonst greift jede Stufensetzung ins Leere
//    (Lawn Gnome, Shapeshift). Der Waechter `check-level-source` sieht
//    genau darauf.
//
//  • ★ ZIEL IST DAS DECK DES URSPRUENGLICHEN BESITZERS
//    (`originalOwner`), nicht des Kontrolleurs: eine uebernommene
//    Kreatur geht nach Hause (gemischt wird dort).
//
//  • ★ ZIEHEN TUT DER KONTROLLEUR (Al, QA-Welle 1 Nr. 22: „Kontrolleur"):
//    „each of THEIR Creatures" = die Kreaturen, die der Spieler gerade
//    kontrolliert. Fuer eine gestohlene/uebernommene Kreatur zieht also
//    der, der sie zuletzt kontrollierte (CARD_API: Zaehler beziehen sich
//    auf den Kontrolleur) — nicht ihr Besitzer, dessen Deck sie nur
//    zurueckerhaelt.
//
//  • Gemischt wird EINMAL je betroffenem Deck, nachdem alle Karten
//    drin sind — nicht nach jeder einzelnen.
//
//  • Omni-immune Kreaturen (Cardinal Beasts, Golden Wings, geliehene
//    unter „Cute Conversion") bleiben stehen; sie zaehlen dann auch
//    nicht fuer das Ziehen.
// ═══════════════════════════════════════════

const { cardinalNameImmun } = require('./_cardinal-shared');
const { hasCardType, hasNumericCreatureLevel } = require('./_hooks');

const CARD_NAME = 'Mass Routing';
const SCHULE = 'Decay Magic';

/** Wirksames Level einer Brettkreatur. */
function level(engine, inst) {
  const cd = engine.getEffectiveCardData(inst);
  return cd ? engine.kreaturLevelJetzt(inst) : null;
}

/** Alle Kreaturen auf dem Brett bis einschliesslich `maxLevel`. */
function betroffene(engine, maxLevel) {
  const out = [];
  for (const inst of engine.instanzenNachSeiten()) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if (engine.isEquipInZone(inst.name, inst) && !inst.counters?._moanaCreature) continue;   // Tempeste Moana: das Equipment IST eine Creature
    const cd = engine.getEffectiveCardData(inst);
    if (!cd || !hasCardType(cd, 'Creature')) continue;   // 'Creature/Token' zaehlt (Als Sweep 9.10.)
    if (!hasNumericCreatureLevel(cd)) continue;          // Artifact Creatures haben kein Level
    if (engine.kreaturLevelJetzt(inst) > maxLevel) continue;
    out.push(inst);
  }
  return out;
}

/** „1/2/3" = Decay-Magic-Stufe des Nutzers. */
function maxLevelVon(engine, pi, heroIdx) {
  let lvl = 0;
  try { lvl = engine.effectiveSchoolLevelForCaster(SCHULE, pi, heroIdx) || 0; } catch { lvl = 0; }
  return Math.max(1, Math.min(3, lvl));
}

/** Hatusbal beim Gegner: `pi` (der Mischende) darf nichts ins EIGENE Deck zurückmischen — diese Kreaturen bleiben stehen; fremde Decks sind frei. */
function rueckmischbar(engine, pi, maxLevel) {
  const eigenesGesperrt = engine.shuffleBackIntoOwnDeckBlocked(pi);
  return betroffene(engine, maxLevel).filter(inst => !(eigenesGesperrt && (inst.originalOwner ?? inst.owner) === pi));
}

/**
 * Eine Brettkreatur ins Deck ihres urspruenglichen Besitzers legen.
 * Bauform `returnSupportCreatureToHand` (_deepsea-shared), nur mit dem
 * Deck als Ziel. Gemischt wird NICHT hier — s. Kopf.
 * Rueckgabe: `{ heim, ktrl }` (Deck-Besitzer / Kontrolleur = Zieher) oder `null` (blieb stehen bzw. wurde von Ankhota GELOESCHT statt zurueckgemischt).
 * `ankhotaVorab` = Ankhotas Loeschung, schon VOR der ersten Bewegung des Zaubers ausgewertet (alle Kreaturen gehen zugleich — reihenfolgeunabhaengig).
 */
async function insDeck(engine, inst, maxLevel, pi, ankhotaVorab = null, unberuehrt = false) {
  if (!inst || inst.zone !== 'support') return null;
  const gs = engine.gs;
  const kontrolleur = engine.physicalSide(inst);       // Brettseite (nicht der Kontrolleur): eine gestohlene Kreatur liegt weiter beim Besitzer (S03-04)
  const ktrl = engine.kontrolleurVon(inst);            // ★ der KONTROLLEUR — er zieht (QA-Welle 1 Nr. 22)
  const heim = inst.originalOwner ?? inst.owner;      // ★ „original owners"
  const hps = gs.players[heim];
  const kps = gs.players[kontrolleur];
  if (!hps || !kps) return null;
  const heroIdx = inst.heroIdx;
  const slotIdx = inst.zoneSlot;
  const cardName = inst.name;

  // Der Versuch ist sichtbar, auch wenn er gleich abprallt.
  engine._broadcastEvent('play_zone_animation', {
    type: 'deep_sea_bubbles', owner: kontrolleur, heroIdx, zoneSlot: slotIdx,
  });

  if (inst.counters?._cardinalImmune || engine.kreaturGegnerEffektImmun(inst, pi) || cardinalNameImmun(engine, inst) || unberuehrt) {   // W17b: Golden Wings nur gegen den Gegner
    engine.log('cardinal_immune_block', { card: cardName, by: CARD_NAME, action: 'shuffle_into_deck' });
    return null;
  }

  // Defending the Gate: ein Effekt des Gegners auf Karten in seiner Support Zone — das Tor wird hier gefragt (wie `actionMoveCard`/`actionTransferCreature`; `_triggerGateCheck` lässt eigene
  // Effekte durch, ein Angebot je Zauber). Geschützte Kreaturen bleiben stehen und zählen nicht fürs Ziehen.
  {
    const tor = engine.torSeite(inst, ktrl);   // das Tor gehört dem Kontrolleur des Heroes, in dessen Support Zone die Creature steht
    await engine._triggerGateCheck(tor, CARD_NAME, pi, cardName);
    if (engine._isGateShielded(tor, pi)) {
      engine.log('creature_effect_negated', { creature: cardName, effect: 'move', by: CARD_NAME, reason: 'defending_the_gate' });
      return null;
    }
  }

  // Cosmic Malfunction: „would be moved from your side of the board to anywhere else by an opponent's card" (Playtest 22.12.2026).
  if (await engine._checkCdMovementHandReactions(inst, { name: CARD_NAME, owner: pi }, 'move')) return null;

  // W71b (Al, 25.10.2026): das Zurückmischen ist ein Effekt auf die Kreatur — Schutzfenster (Cool Rescuer Monia & Co.) NACH der Immunität, VOR der ersten Änderung. Ein Angebot je Zauber
  // (Monias Buchführung `gs._moniaAngebote`): angenommen schützt es (W77a) ALLE weiteren Kreaturen dieses Zaubers beider Seiten, abgelehnt fragt nicht noch einmal.
  if (!(await engine.kreaturBetroffen(inst, 'move', { name: CARD_NAME, owner: pi }, { sourceOwner: pi, detail: 'to_deck' }))) return null;

  // Homecoming: heimgeholt statt zurückgemischt (zählt nicht als „shuffled back").
  if (await engine.sonderwegHeimgeholt(inst, { toZone: 'deck', source: { name: CARD_NAME, owner: pi }, sourceOwner: pi })) return null;

  if (!engine.isTokenCard(inst)) engine._broadcastEvent('play_pile_transfer', {   // ein Token zerfällt an seinem Platz (`tokenAbgang`)
    fromOwner: kontrolleur, toOwner: heim,
    cardName, from: 'support', to: 'deck',
    fromHeroIdx: heroIdx, fromSlotIdx: slotIdx,
  });

  engine.zoneEntnehmen(kps, heroIdx, slotIdx, cardName);
  // Ankhota: „Delete all Creatures that are moved from the board to anywhere else" — dieser Sonderweg umgeht den zentralen Move: die Kreatur kommt in den Gelöscht-Stapel ihres Besitzers
  // statt ins Deck. Annahme: eine so gelöschte Kreatur gilt NICHT als „shuffled back" (kein Nachziehen dafür, kein Mischen).
  // Token (Boulder in a Bottle, Biomancy …): keine Karte fürs Main Deck, nur eine echte Karte darunter wird gelöscht.
  const geloescht = engine.tokenAbgang(inst) || engine.ankhotaLoeschtSonderweg(inst, heim, { source: CARD_NAME, vorab: ankhotaVorab });
  if (!geloescht) {
    engine.insDeckZurueck(hps, cardName, { still: true });   // gemischt wird am Ende je Deck
  }

  await engine.runHooks('onCardLeaveZone', {
    card: inst, leavingCard: inst, fromZone: 'support',   // leavingCard: Vertrag fuer Selbst-Aufraeumer (A07-05, Dream Lander)
    fromOwner: kontrolleur, fromHeroIdx: heroIdx, fromZoneSlot: slotIdx,
    toZone: 'deck', toOwner: heim,
    source: { name: CARD_NAME, owner: pi }, sourceOwner: pi,   // Verursacher (`entferntVon`: Shroomasaur, Bluff)
    _skipReactionCheck: true,
  });
  engine._untrackCard(inst.id);
  engine.sync();
  await engine._delay(180);
  return geloescht ? null : { heim, ktrl };
}

module.exports = {
  // ★★ v1186 (Als Regel 18.9.): AoE OHNE SCHADEN. Die
  // Autoerkennung des Loaders haengt an der Schadensklammer —
  // diese Karte teilt keinen Schaden aus (mischt ALLE passenden Kreaturen zurueck), waere
  // also fuer Engine und CPU-Pilot keine AoE-Karte gewesen.
  // Deshalb von Hand deklariert (Waechter `check-aoe-text`).
  hitsMultipleTargets: true,

  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'deep_sea_bubbles' }, impactMs: 260 },

  requiresTarget: false,

  // W5b-Z1 (Al, Welle 5): No Retreat! erkennt Mass Routing nur, wenn ≥ 1 Kreatur der Brettseite des Aktivierenden
  // betroffen wäre (Zielprüfung zum Zeitpunkt des Fensters; Level wie in `onPlay`). Distracting Crystal betrifft
  // nur Hand/Ablage und bleibt unberührt.
  shufflesIntoDeckIf(gs, pi, engine, link) {
    const hi = Number.isInteger(link?.heroIdx) ? link.heroIdx : -1;
    const dm = hi >= 0 ? engine.effectiveSchoolLevelForCaster(SCHULE, pi, hi) : 3;
    const maxLevel = Math.max(1, Math.min(3, dm));
    return betroffene(engine, maxLevel).some(i => engine.physicalSide(i) === pi && !i.counters?._cardinalImmune && !engine.kreaturGegnerEffektImmun(i, pi) && !cardinalNameImmun(engine, i));
  },

  /** Ohne passende Creature täte die Karte nichts: nicht spielbar. */
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return true;
    return rueckmischbar(engine, pi, maxLevelVon(engine, pi, heroIdx))
      .some(i => !i.counters?._cardinalImmune && !engine.kreaturGegnerEffektImmun(i, pi) && !cardinalNameImmun(engine, i));
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      const maxLevel = maxLevelVon(engine, pi, heroIdx);
      const ziele = rueckmischbar(engine, pi, maxLevel);
      if (ziele.length === 0) { gs._spellCancelled = true; return; }

      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });

      // ★ W16a (Al, Welle 16 Frage 1: „Ja"): Hand-Reaktionen (Post-Target) über alle betroffenen Kreaturen beider Seiten — Divine Gift of Rain,
      // MOE Shield, Storm Ring (ab 2 Zielen) negieren den Zauber, Golden Wings schützt eine gewählte Kreatur (`_cardinalImmune` bleibt stehen).
      {
        const sr = await engine.statusHitSurpriseWindow(ctx.card, [], 'decay_spell', {
          ziele: ziele.map(inst => ({ type: 'creature', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name })),
        });
        if (sr?.effectNegated) return;
      }

      // ── ① Alles ins Deck ────────────────────────────────────────
      // proDeck[p] = Karten, die in das Deck von p zurueckgingen (mischen); proZieher[p] = Kreaturen, die p KONTROLLIERTE (ziehen).
      const proDeck = {}, proZieher = {};
      const ankhotaVorab = new Map(ziele.map(inst => [inst.id, engine.ankhotaLoeschtVomBrett(inst)]));   // Ankhota: einmal VOR der ersten Bewegung (auch sie selbst geht mit)
      // Board/Rook of Kings & Co.: einmal VOR der ersten Bewegung gefragt — alle Kreaturen gehen zugleich, die Deckung hängt also nicht an der Reihenfolge.
      const unberuehrt = new Set(ziele.filter(inst => engine.kreaturUnberuehrtVon(inst, pi, CARD_NAME) || engine.ersterZugGeschuetzt(inst.controller ?? inst.owner, pi)).map(inst => inst.id));
      for (const inst of ziele) {
        const r = await insDeck(engine, inst, maxLevel, pi, ankhotaVorab.get(inst.id), unberuehrt.has(inst.id));
        if (r != null) {
          proDeck[r.heim] = (proDeck[r.heim] || 0) + 1;
          proZieher[r.ktrl] = (proZieher[r.ktrl] || 0) + 1;
        }
      }

      // ── ② Einmal je betroffenem Deck mischen (s. Kopf) ──────────
      for (let p = 0; p < engine.playerCount(); p++) {
        if (proDeck[p] > 0) engine.shuffleDeck(p);
      }
      engine.log('mass_routing', {
        player: ps.username, maxLevel,
        shuffled: Object.values(proDeck).reduce((a, b) => a + b, 0),
        mine: proZieher[pi] || 0, theirs: proZieher[engine.opponentOf(pi)] || 0,
      });
      engine.sync();

      // ── ③ Je zurueckgemischter Kreatur, die man KONTROLLIERTE, eine Karte ──
      // Reihenfolge: erst der Spieler dieser Karte, dann der Gegner.
      const reihenfolge = [pi, engine.opponentOf(pi)];
      await engine.gemeinsamZiehen(pi, async () => {
        for (const p of reihenfolge) if (proZieher[p] > 0) await engine.actionDrawCards(p, proZieher[p]);
      });
      await engine.noteShuffledBack(pi, proDeck[pi] || 0, CARD_NAME);   // Hatusbal: gemischt hat der Spieler dieser Karte
      engine.sync();
    },
  },
};
