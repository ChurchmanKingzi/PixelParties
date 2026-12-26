// COST-DISCARD-CHANNEL: n/a — der GEGNER wirft ab, nicht der Entscheider (v1041)
// ═══════════════════════════════════════════
//  CARD EFFECT: "Future Tech Control Device"
//  Artifact (Equipment, Cost 4)
//
//  "Equip this card to a Hero your opponent controls. Your opponent may
//   once per turn, during their turn, take control of this Hero for the
//   rest of the turn. At the end of each of your opponent's turns, they
//   must delete a \"Future Tech Control Device\" from their discard pile,
//   or this equipped card is sent to their discard pile."
//
//  ── Der Text liest sich AUS DER SICHT DER KARTE ──
//  [Als Klarstellung 21.8.] Die Karte LIEGT auf der Gegnerseite. Ab dem
//  Anlegen ist „your opponent" deshalb der URSPRÜNGLICHE BESITZER — also
//  der Spieler, der sie gespielt hat. Er ist es, der Kontrolle nimmt,
//  und er ist es, der den Unterhalt zahlt.
//
//  ── Cross-Side-Ausrüstung ──
//  `placesOnOpponentBoard` (Vorbild Powder Keg) legt sie in die
//  gegnerische Support Zone. Der Aktivierungs-Sammler lief bis v565 NUR
//  über die eigenen Zonen — eine Karte auf der Gegnerseite wurde nie
//  angeboten. Dafür gibt es jetzt `getActivatableEquipsCrossSide`.
//
//  ── Die Übernahme ──
//  ★ Als Vorgabe 29.9.: eine ECHTE Übernahme („take control of this Hero
//  for the rest of the turn") — `charmedBy` + Charme-Status OHNE Schutz
//  (`ohneSchutz`; der Kartentext nennt keinen), wie bei Styx. Vorher
//  `controlledBy` (Marke von Controlled Attack, „as if you controlled
//  it"): der Held galt dann für Ausrüstung, Effekte und Beschwörung
//  nicht als übernommen. Rechte: beschwören + ausrüsten, keine
//  Abilities. `onTakeControl`-Fenster (Very Special Prisoner) und
//  Kontroll-Animation wie bisher; das Aufräumen am Zugbeginn besorgt
//  die Charme-Rückgabe der Engine.
//
//  ── Der Unterhalt ──
//  Am Ende JEDES Zuges des Besitzers: eine Kopie aus SEINER Ablage
//  löschen. Geht das nicht — oder will er nicht —, wandert die
//  ausgerüstete Karte in SEINE Ablage. Der Unterhalt läuft auch, wenn
//  die Kontrolle in diesem Zug gar nicht genommen wurde: der Kartentext
//  knüpft ihn nicht daran.
// ═══════════════════════════════════════════

const { zaehleInAblage, ablagePlatz } = require('./_future-tech-shared');

const CARD_NAME = 'Future Tech Control Device';
/** Zahl und Takt der Blitze bei der Uebernahme. */
const BLITZE = 4;
const BLITZ_ABSTAND_MS = 110;

/**
 * ★ WER IST DER BESITZER? (Als Befund 21.8.: „passiert nichts")
 *
 * Bei Cross-Side-Karten ist **`inst.owner` die GASTGEBERSEITE** — also
 * der Gegner —, damit diese Seite die Hooks der Karte ausloest
 * (Powder-Keg-Modell, server.js ~6310). Der Spieler, der sie gespielt
 * hat, steht in **`inst.originalOwner`**.
 *
 * Meine erste Fassung las ueberall `inst.owner` und suchte den
 * Wirtsheld auf der FALSCHEN Seite: die Aktivierung fand ihren Helden
 * nicht, der Unterhalt feuerte am falschen Zugende. Beides blieb still.
 */
function besitzer(engine, inst) {
  // Die Karte liegt IMMER auf der Gegenseite ihres Besitzers — die
  // Gastgeberseite (`inst.owner`) bestimmt ihn also eindeutig.
  // `originalOwner` waere die direkte Auskunft, FEHLT aber bei Karten,
  // die ein Puzzle vorbelegt hat (Als Befund 21.8.).
  // AUSNAHME (23.12.2026): liegt sie an einem eigenen Helden, den der Gegner übernommen hat, ist die Gastgeberseite die eigene — `counters.anleger`
  // (server.js, beim Anlegen gestempelt) nennt den, der sie gespielt hat.
  return Number.isInteger(inst.counters?.anleger) ? inst.counters.anleger : engine.opponentOf(inst.owner);
}

/** Der Held, an dem diese Instanz haengt — auf der GASTGEBERSEITE. */
function wirtsheld(engine, inst) {
  return engine.gs.players[inst.owner]?.heroes?.[inst.heroIdx] || null;
}

module.exports = {
  // ★ Welle 11 (Q66, Al): trifft den Gegner nur mit Nicht-Schadens-Effekten (Ausrüsten an seinen Helden) — gegen den durch die Erste-Runden-Immunität
  // geschützten Spieler unspielbar (`engine.ersterZugGeschuetzt`, Sperr-Stutzen `_cardBlockedBySearchLock`).
  blockedByFirstTurnProtection: true,
  activeIn: ['support'],
  placesOnOpponentBoard: true,
  equipEffect: true,

  canActivateEquipEffect(ctx) {
    const inst = ctx.card;
    if (!inst || inst.zone !== 'support') return false;
    const engine = ctx._engine;
    // Nur der BESITZER aktiviert — er sitzt auf der anderen Seite.
    const pi = besitzer(engine, inst);
    if (engine.gs.activePlayer !== pi) return false;
    // Boris sperrt nur die Übernahme, nicht das Anlegen — darum hier statt als Skript-Flagge `takesControlOfTargets`.
    if (engine.isBorisBlocked({ takesControlOfTargets: true }, pi)) return false;
    const held = wirtsheld(engine, inst);
    if (!held?.name || held.hp <= 0) return false;
    return engine.heroSideOf(inst.owner, held) !== pi;   // schon uebernommen?
  },

  async onEquipEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const inst = ctx.card;
    if (!inst || inst.zone !== 'support') return false;
    const pi = besitzer(engine, inst);
    const oi = inst.owner;                        // Gastgeberseite
    const held = wirtsheld(engine, inst);
    if (!held?.name || held.hp <= 0) return false;

    // Engine-direkt (1.12.2026): „take control of this Hero" ist eine Wirkung der Karte auf den Helden (kein laufender „while equipped"-Zustand) — dasselbe
    // Tor wie jede Übernahme (`actionTakeHeroPermanently`, Charme: Resistance, Effekt-Immunität/Affected-Fenster, Spell-Immunität, Kontroll-Schutz; die
    // Ausnahme „Karte in der Spalte des Helden" gilt über `source: inst`). Prallt sie ab, ist die Aktivierung verbraucht, der Held bleibt, wo er ist.
    // „would be affected by a card or effect" (Castling, Barrier of Faith, Divine Gift of Rain): die Übernahme hat keine Zielwahl, darum hier das Fenster — wie bei Charme 3.
    await engine.effektFensterAmHeld(oi, inst.heroIdx, { name: CARD_NAME, owner: pi, controller: pi, heroIdx: -1, zone: 'support' });
    if (held.hp <= 0 || inst.zone !== 'support') { engine.sync(); return true; }
    if (await engine.heroNonDamageEffectBlocked(oi, inst.heroIdx, 'control', { sourceOwner: pi, source: inst })) {
      engine.log('ft_control_device_blocked', { player: gs.players[pi]?.username, hero: held.name });
      engine.sync();
      return true;
    }
    if (!held?.name || held.hp <= 0 || engine.heroSideOf(oi, held) === pi) return true;   // im Fenster gefallen / schon übernommen

    held.charmedBy = pi;
    held.charmedFromOwner = oi;
    held.charmedHeroIdx = inst.heroIdx;
    if (!held.statuses) held.statuses = {};
    held.statuses.charmed = { controller: pi, appliedTurn: gs.turn, ohneSchutz: true, quelle: CARD_NAME };   // engine-direkt-ok: Kontroll-Zustand selbst (Kontrollmechanik, kein Katalogstatus)
    engine._heldenStatusVerursacher?.(held.statuses.charmed, { appliedBy: pi });
    // Als Vorgabe 29.9.: keine Support-Zonen-Sperre im Kartentext → der
    // Kontrolleur darf beschwoeren und ausruesten (keine Abilities).
    held._kontrollRechte = { beschwoeren: true, ausruesten: true, abilities: false };

    await engine.runHooks('onTakeControl', {
      controllerPi: pi, originalOwnerPi: oi,
      targetType: 'hero', targetName: held.name, targetHero: held,
      heroIdx: inst.heroIdx, kind: 'controlled', sourceName: CARD_NAME,
    });

    // ── Übernahme: dunkle Kontrolle PLUS Blitze (Als Vorgabe 21.8.:
    //    „etwas flashiger, mit kleinen Blitzen") ──
    // ★ BEWUSST über ZONEN-Koordinaten, nicht über Selektoren: die
    //   Anker `me`/`opp` sind BETRACHTERABHÄNGIG (`owner === myIdx ?
    //   'me' : 'opp'`) — ein serverseitig gebauter Selektor-String
    //   träfe bei einem der beiden Spieler die falsche Seite. Die
    //   Zonen-Felder löst jeder Client für sich auf.
    engine._broadcastEvent('dark_control', { owner: oi, heroIdx: inst.heroIdx });
    for (let i = 0; i < BLITZE; i++) {
      engine._broadcastEvent('play_zone_animation', {
        type: 'electric_strike',
        owner: oi, heroIdx: inst.heroIdx, zoneSlot: -1,
      });
      await engine._delay(BLITZ_ABSTAND_MS);
    }
    await engine._delay(500);

    engine.log('ft_control_device', {
      player: gs.players[pi]?.username, hero: held.name,
      opponent: gs.players[oi]?.username,
    });
    engine.sync();
    return true;
  },

  hooks: {
    // Unterhalt am Ende JEDES Zuges des Besitzers.
    onTurnEnd: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      const pi = besitzer(engine, inst);
      if (gs.activePlayer !== pi) return;          // nur SEINE Zugenden

      const ps = gs.players[pi];
      if (!ps) return;

      if (zaehleInAblage(gs, pi, CARD_NAME) > 0) {
        // Eine Kopie aus der eigenen Ablage loeschen — der Preis. Eine umbenannte Prototypes heisst gerade auch so (`ablagePlatz`) und wird unter ihrem gedruckten Namen geloescht.
        const _taken_idx = await engine.takeFromPile(ps, 'discard', ablagePlatz(gs, pi, CARD_NAME), { source: CARD_NAME });   // v820: Stapel-Schicht
        if (_taken_idx) {
          engine._broadcastEvent('play_pile_transfer', {
            owner: pi, cardName: _taken_idx.name, from: 'discard', to: 'deleted',
          });
          await engine._delay(420);
          engine.legeInStapel(ps, 'deleted', _taken_idx.name);
          // ★ Klang zum Loeschen (Als Hinweis 21.8.): der Flug allein
          //   war stumm. Der Loeschklang haengt am LOG-Eintrag
          //   `card_deleted`, nicht an einem `sfx`-Feld des Fluges —
          //   der Client schaltet in seiner Log-Auswertung darauf
          //   (app-shared.jsx ~426). Vorbild `_guardian-beasts-shared`.
          engine.log('card_deleted', {
            player: ps.username, card: _taken_idx.name, by: CARD_NAME,
          });
          engine.log('ft_control_device_upkeep', {
            player: ps.username, paid: true,
          });
          engine.sync();
          return;
        }
      }

      // Kein Unterhalt → die ausgeruestete Karte geht in SEINE Ablage.
      const held = wirtsheld(engine, inst);
      engine.log('ft_control_device_upkeep', { player: ps.username, paid: false });
      if (held && held.charmedBy === pi && engine.istTemporaerGesteuert(held)) {
        engine.zeitweiseKontrolleBeenden(held);   // Kontrolle endet (Aufräumen)
      }
      await engine.actionDestroyCard(
        { name: CARD_NAME, owner: pi, heroIdx: inst.heroIdx }, inst,
        { toOwnerDiscard: true },
      );
      engine.sync();
    },
  },
};
