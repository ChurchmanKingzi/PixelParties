'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Off with His Head!"
//  Attack (Fighting Lv2, Normal), PP MSGB
//
//  „This must be the only Action you perform this turn. You can only play this card while your opponent controls more undefeated Heroes than you.
//   Choose a Hero your opponent controls and defeat it. This Attack can never hit more than 1 target. Immediately end your turn afterwards.
//   You can only play 1 "Off with His Head!" per game."
//
//  ── AUSLEGUNG ───────────────────────────────────────────────────────────
//  • „Only Action you perform this turn": VORHER darf in diesem Zug keine andere Aktion gespielt worden sein (`heroesActedThisTurn` leer, kein Zusatz-/Bonus-
//    Aktionszähler der Action Phase) — das prüft `spellPlayCondition` (Tor jedes Spielwegs, auch die Ausgrauung im Client). NACHHER gibt es keine Aktion mehr, weil der Zug
//    sofort endet (`gs._spellEndsTurn`, derselbe Weg wie Great Offensive/Premonition). Wird die Zielwahl abgebrochen, ist die Karte nicht gespielt (zurück auf die Hand,
//    kein Zugende).
//  • „More undefeated Heroes than you": gezählt werden lebende Helden nach KONTROLLE (`kontrolleurVonHeld` — ein geklauter/gecharmter Held zählt für seinen Kontrolleur),
//    verglichen mit EINEM Gegner. Skill Test (Spielgestalter 2.1.2027): wählbar sind nur Heroes von Gegnern, die selbst mehr haben.
//  • „Choose a Hero your opponent controls": nur ein lebender, vom Gegner KONTROLLIERTER Held (auch ein eigener, den er übernommen hat), kein Creature-Ziel. Die normalen Zielregeln
//    der Attack gelten (Untargetable, Taunt …); `neverMultiTarget` — nie mehr als ein Ziel.
//  • „Defeat it" = Insta-Kill ohne Schaden: `engine.actionDefeat` mit `wirkungsSchutz` (wie Decapitating Strike) — Schadensschutz greift nicht, Effektschutz (Resistance,
//    Anti Magic, Erstrunden-Schonung, „would be defeated"-Reaktionen) schon. Kein Schaden ⇒ `dealsNoAttackDamage`, keine Schadensreaktionen beim Zielen (`dealsDamage: false`).
//  • „Immediately end your turn afterwards": gilt unabhängig davon, ob das Ziel wirklich fiel (Extra Life, Schutz …).
//  • „Only 1 per game": `oncePerGame` (Engine-Stempel je Spieler).
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  Der Angreifer prescht auf das Ziel (`play_ram_animation`), dann `decapitation` (gross und blutig, mit Klang, wie Decapitating Strike); die Niederlage folgt nach Schnitt und
//  erstem Stoss der Fontäne.
//
//  ── CPU ─────────────────────────────────────────────────────────────────
//  Spielt die Karte nur, wenn sie legal ist (Zugende!), und wählt den Helden mit den meisten HP.
// ═══════════════════════════════════════════

const CARD_NAME = 'Off with His Head!';
const SCHNITT_MS = 700;   // bis der Schnitt der `decapitation`-Animation sitzt (wie Decapitating Strike)

/** Lebende Helden (mit Namen und HP > 0), die `pi` kontrolliert — über alle Brettseiten. */
function lebendeHelden(engine, pi) {
  let n = 0;
  for (let seite = 0; seite < engine.playerCount(); seite++) {
    (engine.gs.players[seite]?.heroes || []).forEach((h, hi) => {
      if (h?.name && h.hp > 0 && engine.kontrolleurVonHeld(seite, hi) === pi) n++;
    });
  }
  return n;
}

/** Die Gegner mit mehr unbesiegten Helden als ich. */
function gegnerMitMehr(engine, pi) {
  const meine = lebendeHelden(engine, pi);
  return engine.opponentsOf(pi).filter(o => lebendeHelden(engine, o) > meine);
}
const gegnerHatMehr = (engine, pi) => gegnerMitMehr(engine, pi).length > 0;

module.exports = {
  /** Negiert ist auch gespielt: sie bleibt die einzige Action des Zuges (wie Knife Throw, Eraser Beam, die Trials). */
  onFizzledPlay: ({ gs, pi }) => { const ps = gs.players[pi]; if (ps) ps._einzigeActionTurn = gs.turn; },

  oncePerGame: true,                 // „You can only play 1 per game"
  neverMultiTarget: true,            // „This Attack can never hit more than 1 target"
  dealsNoAttackDamage: true,         // besiegt statt Schaden (Schadens-Pfeile/Topaz nicht ankettbar)
  requiresTarget: true,              // Blinded-Sperre (s. _hooks.js)
  spellVisual: { impact: { type: 'decapitation' }, impactMs: 260 },   // wird die Attack negiert, spielt die Engine dieses Bild

  spellPlayCondition(gs, pi, engine) {
    const eng = engine || gs._engineRef;
    if (!eng) return true;
    if (eng.zugHatAktion(pi)) return false;             // „the only Action you perform this turn" — jede Aktion zählt, auch freie/zusätzliche (Spielgestalter 14.12.2026)
    return gegnerHatMehr(eng, pi);                      // „while your opponent controls more undefeated Heroes than you"
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const hs = ctx.cardHeroOwner ?? pi;                       // Brettseite des Angreifers (übernommener Held: beim Gegner)
      const ps = gs.players[pi];

      const mehr = gs.skillTest ? gegnerMitMehr(engine, pi) : [], erlaubt = mehr.length ? mehr : engine.opponentsOf(pi);   // fiel in der Kette jemand und keiner hat mehr: wie im Duell

      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero'], heldKreaturen: true,   // White Sacrificial Bull (Entscheidung 152)
        damageType: 'attack',
        dealsDamage: false,                                      // Insta-Kill: keine Schadensminderungs-Reaktionen wecken
        title: CARD_NAME,
        description: 'Choose a Hero your opponent controls and defeat it.',
        confirmLabel: '🪓 Off with his head!',
        confirmClass: 'btn-danger',
        cancellable: true,
        condition: (t) => t.cardInstance ? erlaubt.includes(engine.kontrolleurVon(t.cardInstance)) : t.type === 'hero' && erlaubt.includes(engine.kontrolleurVonHeld(t.owner, t.heroIdx)),
      });
      if (!target) {
        // An der Erste-Runden-Immunität verpufft: die Karte IST gespielt — „Immediately end your turn afterwards" gilt trotzdem. Sonst (Abbruch) bleibt sie auf der Hand, kein Zugende.
        if (engine.letzteWahlVerpuffte(CARD_NAME)) { gs._spellEndsTurn = true; if (ps) ps._playerActionLockedTurn = gs.turn; }
        return;
      }

      const bull = target.cardInstance || null;
      const held = bull || gs.players[target.owner]?.heroes?.[target.heroIdx];
      const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx, heroOwner: hs, cardType: 'Attack' };

      if (!await require('./_heinz-laser-shared').statt(engine, quelle, target)) {   // Mecha Pilot Heinz: sein Laser statt Ansturm und Schnitt
      engine._broadcastEvent('play_ram_animation', {
        sourceOwner: hs, sourceHeroIdx: heroIdx,
        targetOwner: target.owner, targetHeroIdx: target.heroIdx, ...(bull ? { targetZoneSlot: target.slotIdx } : {}),
        cardName: ctx.attachedHero?.name || gs.players[hs]?.heroes?.[heroIdx]?.name, duration: 600,
      });
      await engine._delay(180);
      engine._broadcastEvent('play_zone_animation', {
        type: 'decapitation', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: bull ? target.slotIdx : -1, duration: 1700,
      });
      await engine._delay(SCHNITT_MS);
      }

      let besiegt = false;
      if (held && (bull || held.hp > 0)) {
        const r = await engine.actionDefeat(quelle, held, { sourceOwner: pi, reason: CARD_NAME, damageType: 'attack', wirkungsSchutz: true, type: 'attack', heldQuelle: quelle });
        besiegt = !!r?.defeated;
      }
      engine.log('off_with_his_head', { player: ps?.username, target: held?.name || target.cardName, defeated: besiegt });

      // „Immediately end your turn afterwards" — gilt auch, wenn der Held geschützt war.
      gs._spellEndsTurn = true;
      if (ps) ps._playerActionLockedTurn = gs.turn;   // „the only Action you perform this turn", auch wenn der Zug nicht endet (Tuscan Prisoner)
      engine.sync();
    },
  },

  /** CPU: der Held mit den meisten HP. */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'effectTarget' && kind !== 'damageTarget') return undefined;
    const { validTargets, config } = promptData || {};
    if (config?.title !== CARD_NAME || !Array.isArray(validTargets)) return undefined;
    const frei = validTargets.filter(t => !t.ineligible && t.type === 'hero');
    if (frei.length === 0) return [];
    const hp = (t) => engine.gs.players[t.owner]?.heroes?.[t.heroIdx]?.hp || 0;
    frei.sort((a, b) => hp(b) - hp(a));
    return [frei[0].id];
  },
};
