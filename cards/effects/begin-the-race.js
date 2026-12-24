// ═══════════════════════════════════════════
//  CARD EFFECT: "Begin the Race!"
//  Spell (Summoning Magic Lv2, Normal) — Race Boats
//
//  „You can only play this card while all undefeated Heroes you control are equipped with different "Race Boat" Artifacts.
//   Choose up to 1 lv 0 Creature per Hero equipped from your deck and place them into the free Support Zones of those Heroes,
//   1 per Hero."
//
//  ── Auslegung ─────────────────────────────────────────────────
//  · „If this is the first Spell you played this game, this counts as an additional Action“ (`inherentAction` als Funktion, Zähler `spellsPlayedThisGame`: ganzes Spiel,
//    nicht nur der Zug; nur gespielte Spell-Karten).
//  · Spielbedingung (`spellPlayCondition`, graut die Karte auch aus): mindestens ein lebender Held (HP > 0) unter eigener Kontrolle,
//    und JEDER dieser Helden traegt ein Race Boat — keine zwei Helden dasselbe (`heldenMitVerschiedenenBooten`, _race-boat-shared.js).
//    Besiegte Helden zaehlen nicht („undefeated"). Geliehene Helden (Kontrolle statt Besitz) zaehlen wie eigene.
//  · „1 per Hero": je Held HOECHSTENS eine Kreatur aus dem Deck, in eine freie Support Zone DIESES Helden. „Up to": die Wahl darf je Held ausfallen.
//    Abbruch in der allerersten Wahl bricht den ganzen Zauber ab (Karte bleibt auf der Hand, wie Create Illusion); danach ueberspringt Abbruch nur diesen Helden.
//    Gibt es fuer keinen Helden eine legale Kreatur (Deck ohne Lv-0-Kreatur / keine freie Zone), wird der Zauber gar nicht erst verbraucht.
//  · „lv 0": effektive Stufe 0 (`effectiveCardLevel`); nur echte Kreaturen (keine Artifact Creatures, keine Tokens). Die Namen sind je Wahl entdoppelt;
//    dieselbe Kreatur darf bei mehreren Helden gewaehlt werden, solange das Deck noch Kopien hat.
//  · PLACE (kein Summon): Zustand des Helden, Stufen-/Schulpruefung und Beschwoerkosten entfallen; Sperren des Platzierens (Summon-Lock, „only 1",
//    Einmal-Limit) gelten und werden schon bei der Auswahl beruecksichtigt. Platziert wird ueber `summonFromDeck` (mode 'place': Entnahme, Mischen, Flug,
//    Hook-Kette), je Held nacheinander. Alice-Teilung: geteilte Zonen zaehlen wie freie.
// ═══════════════════════════════════════════

const { isSummonablePileCreature } = require('./_hooks');
const boot = require('./_race-boat-shared');

const CARD_NAME = 'Begin the Race!';
const MAX_LEVEL = 0;

/** Zonen, in die `cardName` bei diesem Helden gelegt werden kann (frei oder, Alice, geteilt). */
function zonenFuer(engine, pi, h, cardName) {
  return engine.beschwoerZonenFuer(pi, cardName, { seite: h.physOwner, heroIdx: h.heroIdx, platzAus: 'deck' });
}

/** Lv-0-Kreaturen im Deck, die bei diesem Helden platzierbar sind — entdoppelt, alphabetisch. */
function kandidaten(engine, pi, h) {
  const ps = engine.gs.players[pi];
  const db = engine._getCardDB();
  const gesehen = new Set();
  const out = [];
  for (const cn of (ps?.mainDeck || [])) {
    if (gesehen.has(cn)) continue;
    gesehen.add(cn);
    const cd = db[cn];
    if (!cd || !isSummonablePileCreature(cd)) continue;
    if (engine.kreaturStufeIn(pi, cn, 'deck') > MAX_LEVEL) continue;
    if (zonenFuer(engine, pi, h, cn).length === 0) continue;
    out.push({ name: cn, source: 'deck' });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/** Bedingung erfüllt UND für mindestens einen Hero liegt eine platzierbare Creature im Deck. */
function spielbar(engine, pi) {
  const helden = boot.heldenMitVerschiedenenBooten(engine, pi);
  return !!helden && helden.some(h => kandidaten(engine, pi, h).length > 0);
}

module.exports = {
  blockedByPileLock: true,   // Knight of Kings [B]: aus Deck/Ablage kommt nichts → unspielbar statt wirkungslos
  /**
   * „If this is the first Spell you played this game, this counts as an additional Action.“ — Zähler `ps.spellsPlayedThisGame` (Engine, `zaehleAlsArt`: nur Spell-KARTEN,
   * gezählt NACH der Auflösung). Die Entscheidung fällt beim Spielen; während der eigenen Auflösung steht der Zähler noch auf 0.
   */
  inherentAction(gs, pi) {
    return !((gs?.players?.[pi]?.spellsPlayedThisGame || 0) > 0);
  },

  /** Spielbedingung: alle lebenden eigenen Helden tragen verschiedene Race Boats. */
  spellPlayCondition(gs, pi, engine) {
    const eng = engine || gs?._engineRef;
    if (!eng) return false;
    return spielbar(eng, pi);
  },

  /** Ausgrauen in der Hand (`getHeroPlayableCards`) — dieselbe Bedingung für jeden Wirker-Helden; die verbindliche Sperre ist `spellPlayCondition`. */
  canPlayWithHero(gs, pi, _heroIdx, _cd, engine) {
    const eng = engine || gs?._engineRef;
    return !!eng && spielbar(eng, pi);
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;

      // Die Bedingung gilt auch beim Aufloesen (Boot oder Held kann zwischen Spielen und Wirken verschwunden sein, z. B. durch eine Reaktion).
      const helden = boot.heldenMitVerschiedenenBooten(engine, pi);
      if (!helden || helden.every(h => kandidaten(engine, pi, h).length === 0)) { gs._spellCancelled = true; return; }

      let gelegt = 0;
      for (const h of helden) {
        // Wer inzwischen besiegt ist (frueherer Platzier-Effekt), bekommt nichts mehr.
        if (!h.hero || h.hero.hp <= 0) continue;
        const galerie = kandidaten(engine, pi, h);
        if (galerie.length === 0) continue;

        const wahl = await engine.promptGeneric(pi, {
          type: 'cardGallery',
          cards: galerie,
          title: CARD_NAME,
          description: `Choose up to 1 level 0 Creature from your deck for ${h.hero.name} (${h.boot}).`,
          showCardLeft: h.hero.name,   // die Karte des Helden links neben dem Text
          confirmLabel: '✨ Begin the Race!',
          confirmClass: 'btn-success',
          cancelLabel: 'Skip this Hero',
          cancellable: true,
        });
        if (!wahl || wahl.cancelled || !wahl.cardName) continue;   // „up to": JEDER Held darf leer ausgehen, auch der erste (Spielgestalter 23.12.2026)
        gelegt++;
        const name = wahl.cardName;

        // Zone: genau eine → automatisch, sonst waehlt der Spieler.
        const zonen = zonenFuer(engine, pi, h, name);
        if (zonen.length === 0) continue;
        let ziel = zonen[0];
        if (zonen.length > 1) {
          const zonenWahl = await ctx.promptZonePick(
            zonen.map(z => ({ heroIdx: z.heroIdx, slotIdx: z.slotIdx, ownerIdx: h.physOwner, owner: h.physOwner, ...(z.shared ? { shared: true, stackDepth: z.stackDepth, label: z.label } : {}) })),
            { title: CARD_NAME, description: `Choose a free Support Zone of ${h.hero.name} for ${name}.`, cancellable: false, previewCardName: name, showCardLeft: h.hero.name },
          );
          const treffer = zonenWahl && typeof zonenWahl.heroIdx === 'number' && typeof zonenWahl.slotIdx === 'number'
            ? zonen.find(z => z.heroIdx === zonenWahl.heroIdx && z.slotIdx === zonenWahl.slotIdx) : null;
          if (treffer) ziel = treffer;
        }

        const res = await engine.summonFromDeck(pi, name, ziel.heroIdx, ziel.slotIdx, {
          mode: 'place', source: CARD_NAME,
          ...(h.physOwner !== pi ? { heldSeite: h.physOwner } : {}),
        });
        if (!res?.inst) continue;   // Platzierung gescheitert (Sperre/Reaktion): dieser Held bleibt leer; das Platzieren selbst steht im Log (`placement`)
      }
      if (gelegt === 0) { gs._spellCancelled = true; return; }   // für keinen Helden gewählt: nichts passiert, die Karte bleibt auf der Hand
      engine.sync();
    },
  },
};
