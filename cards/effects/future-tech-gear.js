// ═══════════════════════════════════════════
//  CARD EFFECT: "Future Tech Gear"
//  Artifact (Equipment, Cost 4)
//
//  "Equip this card to a Hero you control. The first time every turn
//   when your opponent adds a card from their deck to their hand, they
//   must send cards equal to twice the number of \"Future Tech Gear\" in
//   your discard pile from the top of their deck to the discard pile.
//   You can only have 1 \"Future Tech Gear\" equipped to your Heroes at
//   any time."
//
//  ── Die Störkarte des Archetyps ──
//  Die einzige Future-Tech-Karte, die die Ablage des GEGNERS füllt
//  statt der eigenen. Zwei Karten je eigener Kopie, also derselbe
//  Aufbauvertrag — nur nach außen gerichtet.
//
//  ── BEIDE Wege (Textänderung Als 21.8.) ──
//  „…when your opponent draws OR adds a card from their deck to their
//  hand via an effect…" — das Spiel trennt beides sauber: `ON_DRAW`
//  feuert beim Ziehen vom Stapel, `ON_CARD_ADDED_TO_HAND` bei Tutoren.
//  Die Karte hängt jetzt an BEIDEN Hooks; die gemeinsame Rundensperre
//  sorgt dafür, dass trotzdem nur der erste Vorgang je Zug zählt —
//  egal welcher der beiden es war.
//
//  ── „The first time every turn" ──
//  Harte Sperre je Zug, aber auf den GEGNER bezogen (er ist der, dessen
//  Hand wächst): `ft-gear-fired:<turn>` auf dem eigenen Spieler.
//
//  ── „only 1 equipped at any time" ──
//  Über `canEquipToHero` — den Vertrag, den die ganze
//  Ausrüstungsfamilie benutzt (Wanted Poster, Vampiric Sword, Slippery
//  Skates). ACHTUNG, Unterschied zu jenen: die verbieten nur eine
//  ZWEITE Kopie am SELBEN Helden, dieser Text verbietet eine zweite
//  Kopie an ALLEN eigenen Helden — deshalb prüft die Funktion hier über
//  alle Heldenzonen, nicht nur über die angefragte.
//  Zusätzlich prüft der Hook, ob DIESE Instanz die vorderste ist, damit
//  zwei versehentlich liegende Kopien nicht doppelt mahlen.
// ═══════════════════════════════════════════

const { zaehleInAblage } = require('./_future-tech-shared');

const { zweiterAutoLauf, hoptStempel } = require('./_zweitlauf-shared');   // Mecha Pilot Heinz: „once per turn"-Effekt ein zweites Mal
const CARD_NAME = 'Future Tech Gear';
const JE_KOPIE = 2;
/** Wie lange der Auftritt steht, bevor gemahlen wird. */
const AUFTRITT_MS = 900;

/**
 * Ist diese Instanz — nach ihrer WIRKSAMEN Identität — eine Gear?
 *
 * ★ Eine Karte mit geliehener Identität (Future Tech Copy Device als
 * Gear) heisst weiter Copy Device. Wer nur `c.name` prüft, übersieht
 * sie: die Kopie könnte dann NEBEN einer echten Gear liegen, obwohl der
 * Kartentext genau eine erlaubt, und beide würden mahlen.
 */
function istGear(inst) {
  if (!inst) return false;
  return (inst.counters?._effectOverride || inst.name) === CARD_NAME;
}

/** Alle wirksamen Gears einer Seite, die im Feld liegen. */
function gearsImFeld(engine, owner) {
  return (engine.cardInstances || []).filter(c =>
    c && c.zone === 'support' && istGear(c)
    && (c.controller ?? c.owner) === owner);
}

/** Liegt DIESE Instanz als erste ihres Namens im Feld? */
function istDieVorderste(engine, inst, owner) {
  const alle = gearsImFeld(engine, owner);
  return alle.length === 0 || alle[0] === inst;
}

module.exports = {
  // Ausdrückliche Seitenbindung des Kartentexts („… a Hero you control“): CARD_API `equipOwnSideOnly`. `canEquipToHero` allein bindet nicht mehr an die eigene Seite.
  equipOwnSideOnly: true,
  activeIn: ['support'],

  /**
   * Höchstens EINE Gear über alle eigenen Helden hinweg.
   *
   * ★ Über die INSTANZEN geprüft, nicht über die Namen in den Zonen:
   * eine Copy Device, die gerade eine Gear IST, muss mitzählen (v575).
   * Ohne Engine-Referenz — die gibt es in diesem Vertrag nicht immer —
   * bleibt der alte Namensscan als Rückfall.
   */
  canEquipToHero(gs, playerIdx, heroIdx, engine, opts = {}) {
    // Als Vorgabe 29.9.: gezaehlt ueber alle Helden, die der Ausruester
    // kontrolliert (geliehene eingeschlossen; `playerIdx` = Spalte des
    // Zielhelden). Nur Anlege-Sperre — Leihen erzwingt keinen Abwurf.
    if (engine?.kopienAnKontrolliertenHelden) {
      const ich = heroIdx != null ? engine.kontrolleurVonHeld(playerIdx, heroIdx) : playerIdx;
      return engine.kopienAnKontrolliertenHelden(ich, c => c !== opts.ausser && istGear(c)) === 0;
    }
    if (engine) return gearsImFeld(engine, playerIdx).length === 0;
    const zonen = gs.players[playerIdx]?.supportZones || [];
    for (const heldZonen of zonen) {
      for (const slot of (heldZonen || [])) {
        if ((slot || []).includes(CARD_NAME)) return false;
      }
    }
    return true;
  },

  hooks: {
    onCardAddedToHand: (ctx) => ausloesen(ctx),
    onHandZugangPerEffekt: (ctx) => { if (ctx.vonStapel === 'deck') return ausloesen(ctx); },   // Birthday Present, Magic Lamp: aus dem eigenen Deck, aber ohne Such-Hook
    onDraw: (ctx) => { if (!ctx._ausFremdemDeck && !ctx._isPotionDraw) return ausloesen(ctx); },   // „from THEIR deck": Cell Escape, Love Shot, Finders Keepers ziehen aus dem Deck des anderen
  },
};

/** Gemeinsamer Auslöser aller Wege. */
async function ausloesen(ctx) {
      const engine = ctx._engine;
      const gs = engine.gs;
      const owner = ctx.cardOwner;
      const oi = engine.opponentOf(owner);

      // Nur wenn der GEGNER etwas auf die Hand bekommen hat.
      if (ctx.playerIdx !== oi) return;
      // ★ W16b (A03-futuretech-08, Text „… via an effect"): das Pflicht-Ziehen der Ressourcen-Phase (`_isResourceDraw`) ist kein Effekt-Ziehen —
      // es mahlt nichts und verbraucht die Rundensperre nicht (Konvention wie Cute Meanie Melissa / Dirty Smuggler).
      if (ctx._isResourceDraw) return;
      // „from their deck": eine Karte, die nachweislich woanders herkommt (Gelöscht-Stapel, Brett, Hand, Deck eines anderen), zählt nicht (`vonStapel`, CARD_API); auch nicht das Potion Deck (Entscheidung 182, Spielgestalter 26.12.2026).
      if (ctx.vonStapel && ctx.vonStapel !== 'deck') return;
      if (!istDieVorderste(engine, ctx.card, owner)) return;

      // „The first time every turn" — EINE Sperre fuer beide Wege.
      if (!engine.claimHOPT('ft-gear-fired', owner)) return;

      // Gemahlen wird erst, wenn der auslösende Effekt ganz fertig ist: Lamp, Database oder „draw 3 cards" bringen ihre Karten in EINEM Vorgang auf die Hand — sonst fielen die
      // übrigen (schon gewählten) Karten in die Ablage oder das Deck wäre mitten im Ziehen leer.
      const inst = ctx.card;
      engine.queuePostChainAction(() => engine.alsEinEffekt(() => mahlen(engine, inst, owner)), { gleichDanach: true });
}

/** Die Wirkung: `2 × Gears in der eigenen Ablage` Karten vom Deck des Gegners. */
async function mahlen(engine, inst, owner) {
      const gs = engine.gs;
      const oi = engine.opponentOf(owner);

      const menge = JE_KOPIE * zaehleInAblage(gs, owner, CARD_NAME);
      if (menge <= 0) {
        // Kein Auftritt, wenn nichts passiert — die Anzeige soll etwas
        // ANKUENDIGEN, nicht Leerlauf melden.
        engine.log('ft_gear', { player: gs.players[owner]?.username, milled: 0 });
        return;
      }

      // ★ AUFTRITT LINKS NEBEN DEM FELD (Als Vorgabe 21.8.: „soll bei
      //   beiden Spielern links neben dem Board angezeigt werden, genau
      //   wie ein aktiver Effekt").
      //
      //   Aktivierungen bekommen das ueber `armEffectAnnounce` /
      //   `announceActiveEffect` geschenkt — Gear ist aber ein PASSIVER
      //   Hook und laeuft an diesen Wegen vorbei. `announceActiveEffect`
      //   allein reichte hier auch nicht: es schickt den Reveal
      //   ABSICHTLICH nur an den Aktivierenden, weil der Gegner ihn auf
      //   normalen Wegen schon aus `_firePendingCardReveal` hat. Ein
      //   passiver Ausloeser erzeugt den aber nie. Deshalb derselbe
      //   Reveal, nur an den ganzen Raum.
      // v611: ueber den Standard-Helfer fuer passive Ausloeser (v554),
      // laengere Vorlaufzeit — Al hat den Auftritt im Livespiel neben
      // dem Salute-Mill nicht wahrgenommen; jetzt steht die Karte fast
      // eine Sekunde, BEVOR die ersten Blaetter das Deck verlassen.
      await engine.announceHookActivation(CARD_NAME, owner, { holdMs: AUFTRITT_MS });

      const ops = gs.players[oi];
      const vorher = (ops?.discardPile || []).length;
      // Von OBEN — der Text sagt „from the top of their deck". Der
      // Helfer animiert den Flug und feuert `onMill` (Als Regel 21.8.:
      // jede Bewegung zwischen Stapeln wird animiert).
      await engine.actionMillCards(oi, menge, { source: CARD_NAME, sourceOwner: owner });

      engine.log('ft_gear', {
        player: gs.players[owner]?.username, target: ops?.username,
        milled: (ops?.discardPile || []).length - vorher, requested: menge,
      });
      engine.sync();
      await zweiterAutoLauf(engine, inst, hoptStempel(gs, 'ft-gear-fired', owner), () => mahlen(engine, inst, owner));
}
