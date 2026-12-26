// ═══════════════════════════════════════════
//  CARD EFFECT: "Howling in the Night"
//  Spell (Decay Magic Lv1, Normal)
//
//  „Heroes your opponent controls cannot use Spells until the beginning
//   of your next turn. This counts as a negative status effect."
//
//  ── DER STATUS ────────────────────────────────────────────────────
//  Neu: `frightened` (Als Benennung 11.9.). Registriert in
//  `_hooks.STATUS_EFFECTS` als NEGATIV und HEILBAR — der Kartentext
//  sagt ausdruecklich „counts as a negative status effect", also
//  greifen Juice, Beer, Cure und jede Immunitaet gegen negative
//  Zustaende genauso wie bei Stunned.
//
//  Funktional dieselbe Schranke wie `magic_silenced` (Held darf keine
//  Spells einsetzen; Attacks, Creatures, Abilities, Heldeneffekte und
//  Artefakte bleiben frei) — aber BEWUSST ein eigener Status: andere
//  Quelle, andere Dauer, eigenes Abzeichen, im Puzzle-Editor getrennt
//  setzbar. Die drei Spell-Schranken der Engine lesen beide Namen.
//
//  ── DAUER ─────────────────────────────────────────────────────────
//  „until the beginning of YOUR next turn" = der Status faellt, wenn
//  der Wirker wieder am Zug ist. Die Engine raeumt ueber
//  `expiresAtTurn` + `expiresForPlayer` beim Zugbeginn auf — dieselbe
//  Bauart wie Anti Magic Zone. Der Zug laeuft weiter, deshalb
//  `gs.turn + 2` (der Gegner ist erst noch dran) mit dem Wirker als
//  Bezugsspieler.
//
//  ── WER GETROFFEN WIRD ────────────────────────────────────────────
//  „Heroes your opponent controls" — nach KONTROLLE, nicht Besitz, und
//  nur lebende Helden (ein bis dahin Wiederbelebter bekommt den Status bei seiner Rückkehr, `gs._amzFenster`). In der ersten Runde ist der Gegner geschuetzt,
//  dann faellt der Effekt aus (die Engine haelt den Riegel in
//  `addHeroStatus` nicht selbst, deshalb hier).
// ═══════════════════════════════════════════

const { opponentOfGs } = require('./_opp');
const CARD_NAME = 'Howling in the Night';
const STATUS = 'frightened';

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: trifft nur die Gegnerseite. Der Erste-Runden-Schutz des Gegners sperrt die Karte NICHT mehr (aktivierbar, die Wirkung verpufft) — die Markierung dient nur noch der CPU (`engine.nutzlosErsteRunde`: sie aktiviert sie nicht gegen den Geschuetzten).
  blockedByFirstTurnProtection: true,
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'night_howl' }, impactMs: 260,
  },

  activeIn: ['hand'],

  // AoE-Regel (CARD_API ⑦, Als Regel 18.9.): der Zauber legt auf ALLE gegnerischen Helden einen Status, teilt aber keinen Schaden aus — die
  // Autoerkennung des Loaders (Schadensklammer) sieht ihn nicht, also von Hand deklarieren (wie Poisoned Well, Iceage, Medusa's Curse).
  hitsMultipleTargets: true,

  /** Ohne einen erreichbaren gegnerischen Helden bewirkt die Karte nichts. */
  spellPlayCondition(gs, playerIdx, engine) {
    const oi = opponentOfGs(gs, playerIdx);
    // (Erste-Runden-Schutz: Spielgestalter-Entscheidung 16.11.2026 — spielbar, verpufft in `onPlay`.)
    // W16g (S02-02): „Heroes your opponent CONTROLS“ — Kontrolle statt Spalte (`heroesControlledBy`).
    const eng = engine || gs._engineRef;
    if (eng?.heroesControlledBy) return eng.heroesControlledBy(oi).some(({ hero }) => hero?.name && hero.hp > 0);
    return (gs.players[oi]?.heroes || []).some(h => h?.name && h.hp > 0);
  },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand' || ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      if (gs.firstTurnProtectedPlayer === oi) return;

      // Bis zum Beginn des naechsten eigenen Zuges (siehe Kopf).
      const expiresAtTurn = (gs.turn || 0) + (gs.activePlayer === pi ? 2 : 1);   // im Zug des Gegners gewirkt (Magic Mirror): die Zugnummer verschiebt sich um eins

      // ★ W14b (Q156, Al: „Jeder Treffer zählt, auch reines Status-Zufügen") + W15a (R01-10): reine Status-Flächenzauber auf gegnerische Helden öffnen VOR dem Status
      // die „hit by"-Surprises (Booby Trap, Toxic Trap …) und die Hand-Reaktionen (Post-Target: MOE Shield, Barrier of Faith, Storm Ring …) — wie Poisoned Well und Iceage.
      let verschont = new Set();
      const ziele = engine.heroesControlledBy(oi)
        .filter(({ hero }) => hero?.name && hero.hp > 0)
        .map(({ physOwner, heroIdx: hi, hero }) => ({ type: 'hero', owner: physOwner, heroIdx: hi, cardName: hero.name }));
      if (ziele.length > 0) {
        const sr = await engine.statusHitSurpriseWindow(ctx.card, ziele, 'decay_spell', { ziele });
        if (sr?.effectNegated) return;
        if (sr?.verschont) verschont = sr.verschont;   // Redirecting Aura
      }

      // Bildschirmweite Blende (v880, Als Vorgabe): kurz abdunkeln und
      // verzerren, bevor der Status landet. `heroIdx: -1` routet die
      // Animation ans Fenster statt an eine Zone (Cataclysm-Bauart);
      // der zweite, bildlose Eintrag ist nur der Nachhall im Klang.
      // `zoneType: 'board'` ist der Kanal fuer Effekte, die NICHT an
      // einer Zone haengen (v881, Als Befund: mit `heroIdx: -1` allein
      // lief der Verteiler in den Zonen-Zweig, fand kein Element und
      // zeichnete gar nichts). `duration` muss die Laufzeit der
      // Animation abdecken, sonst raeumt der Zeichner sie zu frueh ab.
      engine._broadcastEvent('play_zone_animation', {
        type: 'night_howl', owner: oi, zoneType: 'board',
        heroIdx: -1, zoneSlot: -1, duration: 1600,
      });
      engine._broadcastEvent('play_zone_animation', {
        type: 'night_howl_echo', owner: oi, zoneType: 'board',
        heroIdx: -1, zoneSlot: -1, duration: 200,
      });
      await engine._delay(700);

      // Ein Hero, der bis dahin (wieder) ins Spiel kommt, ist genauso betroffen (Spielgestalter 23.12.2026) — `engine.amzFensterAufHeldAnwenden`
      (gs._amzFenster = gs._amzFenster || []).push({ expiresAtTurn, expiresForPlayer: pi, sourceOwner: pi, status: STATUS, seite: oi, fristBeginn: true });

      const getroffen = [];
      const ops = gs.players[oi];
      // W16g (S02-02): Kontrolle statt Spalte — ein Held, den der Gegner kontrolliert (auch aus MEINER Spalte), wird getroffen;
      // ein Gegnerheld unter meiner Kontrolle nicht (`heroesControlledBy` schliesst ihn aus).
      for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(oi)) {
        if (!hero?.name || hero.hp <= 0 || verschont.has(`${physOwner}:${hi}`)) continue;
        await engine.addHeroStatus(physOwner, hi, STATUS, {
          expiresAtTurn,
          expiresForPlayer: pi,
          fristBeginn: true,   // W68a: „until the beginning of your next turn"
          appliedBy: pi,
          source: CARD_NAME,
          animationType: 'dark_swarm',
        });
        if (hero.statuses?.[STATUS]) getroffen.push(hero.name);
      }

      engine.log('howling_in_the_night', {
        player: gs.players[pi]?.username,
        opponent: ops?.username,
        heroes: getroffen, count: getroffen.length,
      });
      engine.sync();
    },
  },
};
