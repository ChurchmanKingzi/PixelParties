// COST-DISCARD-CHANNEL: n/a — Abwurf der Karte selbst, keine Wahl aus der Hand (v1041)
// ═══════════════════════════════════════════
//  CARD EFFECT: "Cool Tech Jetpack"
//  Artifact (Equipment, Cost 4) — Secret Rare
//
//  "When you play this card, except with the effect of 'Cool Repair',
//   immediately send it to the discard pile. The first time every turn
//   when the equipped Hero is chosen by a card or effect, you may
//   discard 1 card to negate that card or effect."
//
//  ① Sofort-Abwurf: `onPlay` ohne die Herkunftsmarke `_viaCoolRepair`
//     (setzt Cool Repair beim Anlegen, v668) → `actionMoveCard` in die
//     Ablage. Aus der Hand gespielt kostet es also 4 Gold und liegt
//     danach in der Ablage — genau dort, wo Cool Repair es holt.
//     Effekt-Anleger (Lolek, Mender & Co.) sind KEIN Cool Repair.
//  ② Negation bei Zielwahl: `isEquippedPostTargetReaction` (Weathercock-
//     Bauform, v549): der Traeger ist unter den Zielen, die Quelle
//     gehoert dem Gegner (Ruling — der Text sagt „a card or effect",
//     eigene Effekte auf sich selbst negieren waere Unsinn), eine
//     Handkarte ist da, HOPT je Instanz. Preis: 1 Karte abwerfen
//     (`actionPromptForceDiscard`, selbst zugefuegt), Ergebnis
//     `{ effectNegated: true }`.
//
//  Aufstiegsbaustein von Monia — die Bereitschaft pflegt der Basisheld
//  (`_monia-shared`, sync-getrieben), hier ist nichts zu tun.
// ═══════════════════════════════════════════

const CARD_NAME = 'Cool Tech Jetpack';

const { verdoppelt } = require('./_zweitlauf-shared');

/** Einmal-Stempel je Jetpack und Zug; an Future Tech Mecha Pilot Heinz (Spielgestalter 24.12.2026) nach dem ersten ein zweiter. */
function freierStempel(engine, inst, pi, heroIdx) {
  const key = `cool-tech-jetpack:${inst?.id || `${pi}-${heroIdx}`}${require('./_opp').zugFeld(engine.gs)}`;
  return engine.gs.hoptUsed?.[key] === engine.gs.turn && verdoppelt(engine, inst) ? `${key}:heinz` : key;
}

module.exports = {
  // „Negate that Spell/Attack/effect" = die gewirkte Karte löst NIE auf (`negatesWholeCard`, Engine: `_merkeGanzeNegation`; nur Hammer Throws Item Lock liest es noch —
  // Einmal-Stempel bleiben verbraucht, Spielgestalter-Entscheidung 16.11.2026). Teil-Negierungen („… on that Hero", Schaden) tragen das Flag nicht.
  negatesWholeCard: true,

  activeIn: ['support'],

  isEquippedPostTargetReaction: true,

  postTargetCondition(gs, pi, engine, targetedHeroes, sourceCard, opts) {
    const inst = opts?.inst;
    const heroIdx = opts?.heroIdx ?? inst?.heroIdx;
    if (heroIdx == null || heroIdx < 0) return false;
    if (gs.hoptUsed?.[freierStempel(engine, inst, pi, heroIdx)] === gs.turn) return false;
    // W16e (F01-26): „is CHOSEN by a card or effect" — ein Flaechenschlag waehlt niemanden (CARD_API „Ein Flaechenschlag WAEHLT niemanden";
    // die Engine stempelt `_isAoeCheck` auf die Quelle): kein Angebot, nichts wird negiert.
    if (sourceCard?._isAoeCheck) return false;
    const sourceOwner = sourceCard?.controller ?? sourceCard?.owner ?? -1;
    if (sourceOwner === pi) return false;
    // Styx 28.9.: `pi` = Kontrolleur, der Traeger steht auf `opts.heroOwner`.
    const seite = opts?.heroOwner ?? pi;
    if (!(targetedHeroes || []).some(t => t.owner === seite && t.type === 'hero' && t.heroIdx === heroIdx)) return false;
    // „The FIRST time": auch ohne Handkarte zum Abwerfen ist das „erste Mal" damit vorbei (die Engine fragt nur im echten Fenster).
    if (!gs.players[pi]?.hand?.length) { this.consumeOnDecline(gs, pi, engine, opts); return false; }
    return true;
  },

  // ★ Al 14.10.2026 (F01-12): „The FIRST time every turn …, you may …" — schon das Angebot ist das
  // „erste Mal"; auch ein abgelehntes Angebot verbraucht es (Engine ruft das bei „Nein").
  consumeOnDecline(gs, pi, engine, opts) {
    const inst = opts?.inst;
    const heroIdx = opts?.heroIdx ?? inst?.heroIdx;
    if (!gs.hoptUsed) gs.hoptUsed = {};
    gs.hoptUsed[freierStempel(engine, inst, pi, heroIdx)] = gs.turn;
  },

  async postTargetResolve(engine, pi, targetedHeroes, sourceCard, opts) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    const inst = opts?.inst;
    const heroIdx = opts?.heroIdx ?? inst?.heroIdx;
    const seite = opts?.heroOwner ?? pi;   // Brettseite des Traegers (Styx 28.9.)
    if (!ps || (ps.hand || []).length < 1) return {};
    if (!gs.hoptUsed) gs.hoptUsed = {};
    gs.hoptUsed[freierStempel(engine, inst, pi, heroIdx)] = gs.turn;   // Angebot angenommen = „erstes Mal" verbraucht
    // ★ W74c: von Boris erlassene Kosten gelten als bezahlt — die Negation gilt trotzdem.
    const kosten = await engine.zahleAbwurfKosten(pi, 1, {
      title: CARD_NAME, source: CARD_NAME,
    });
    if (!kosten.bezahlt) return {};                   // nichts abgeworfen → keine Negation
    // Freiwillige Aktivierung wie Future Tech Weathercock: der Gegner darf antworten (Spielgestalter 22.12.2026); der Abwurf bleibt bezahlt.
    if (await engine._passivAusloesungNegiert(CARD_NAME, pi, heroIdx)) { engine.sync(); return {}; }
    engine._broadcastEvent('play_zone_animation', {
      type: 'equip_flash', owner: seite, heroIdx, zoneSlot: inst?.zoneSlot ?? -1,
    });
    engine.log('jetpack_negate', {
      player: ps.username, hero: gs.players[seite]?.heroes?.[heroIdx]?.name, negated: sourceCard?.name || null,
    });
    return { effectNegated: true };
  },

  hooks: {
    onPlay: async (ctx) => {
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      if (ctx._isMove) return;                        // umgehängt (Loot the Princess, Treasure Theft …), nicht gespielt → bleibt
      if (inst.counters?._viaCoolRepair) return;      // ueber Cool Repair angelegt → bleibt
      const engine = ctx._engine;
      // Erst sichtbar in der Zone liegen (Sync + Landung des Flugs
      // abwarten), DANN von dort in die Ablage wandern (Al 30.8.).
      engine.sync();
      await engine._delay(450);
      // Sprengt sich selbst: Explosion auf dem Slot, dann der Pile-Flug.
      engine._broadcastEvent('play_zone_animation', {
        type: 'explosion', owner: ctx.cardHeroOwner ?? ctx.cardOwner, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
      });
      await engine._delay(300);
      engine.log('jetpack_discarded', { player: engine.gs.players[ctx.cardOwner]?.username, card: CARD_NAME });
      await engine.actionMoveCard(inst, 'discard', -1, -1, { source: CARD_NAME });
      engine.sync();
    },
  },
};
