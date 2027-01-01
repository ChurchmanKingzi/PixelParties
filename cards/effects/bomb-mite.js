// ═══════════════════════════════════════════
//  CARD EFFECT: „Bomb Mite"
//  Creature (Summoning Magic Lv 0, 1 HP, PP CROSS, Diamond Rare)
//
//  „When you control this Creature at the end of your next turn after
//   summoning it, send it to the discard pile and deal 100 damage to
//   all Heroes your opponent controls. If this Creature is defeated by
//   an opponent's card or effect, deal 100 damage to all Heroes you
//   control."
//
//  (Zuendschaden von 150 auf 100 gesenkt — Als Vorgabe 12.9.)
//
//  BAUART
//  ──────
//  • ★ „AT THE END OF YOUR NEXT TURN AFTER SUMMONING IT" — das ist das
//    ZWEITE Zugende des Legers, nicht das erste. Beschworen in Zug T
//    (`inst.turnPlayed`), zuendet sie am Ende von Zug T+2, denn
//    dazwischen liegt der gegnerische Zug. Geprueft wird deshalb
//    `ctx.isMyTurn && gs.turn > inst.turnPlayed` — am eigenen Zugende
//    ist das erst beim NAECHSTEN eigenen Zug wahr.
//
//  • „when you CONTROL this Creature": der Kontrolleur muss der Leger
//    sein. Wurde sie zwischendurch uebernommen (Dark Gear, Diplomacy),
//    zuendet sie NICHT beim urspruenglichen Besitzer — sondern am
//    Zugende dessen, der sie jetzt hat, gegen DESSEN Gegner. Genau das
//    macht `ctx.cardOwner`/`ctx.isMyTurn` von selbst richtig, weil die
//    Engine die Hooks am Kontrolleur ausrichtet.
//
//  • ★ DER RUECKSCHLAG BRAUCHT EINEN FREMDEN TAETER: `ctx.source` des
//    Todes-Hooks traegt die toetende Karte. Ohne Quelle (Zustands-Tod,
//    Selbstopfer) und bei eigener Quelle passiert NICHTS — „by an
//    OPPONENT's card or effect". Wer das weglaesst, sprengt sich beim
//    eigenen Opferritual selbst die Helden weg.
//
//  • Beide Zweige treffen nur HELDEN, nicht Kreaturen.
// ═══════════════════════════════════════════

const CARD_NAME = 'Bomb Mite';
const SCHADEN_GEGNER = 100;   // v1014: war 150
const SCHADEN_EIGEN  = 100;

/** Alle lebenden Helden, die `seite` KONTROLLIERT (Kontrolle statt Seite, Styx 28.9.). */
function helden(engine, seite) {
  const out = [];
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(seite)) {
    if (h?.name && h.hp > 0) out.push({ physOwner, heroIdx: hi, hero: h });
  }
  return out;
}

/** Explosion auf einer Seite: Animation, dann Schaden Held fuer Held. */
async function explodiere(engine, quelle, seite, betrag) {
  const ziele = helden(engine, seite);
  const bullen = engine.heldKreaturenZiele(seite);   // White Sacrificial Bull zählt als Hero
  if (ziele.length === 0 && bullen.length === 0) return 0;
  for (const z of ziele) {
    engine._broadcastEvent('play_zone_animation', {
      type: 'explosion', owner: z.physOwner, heroIdx: z.heroIdx, zoneSlot: -1,
    });
  }
  for (const b of bullen) {
    engine._broadcastEvent('play_zone_animation', { type: 'explosion', owner: engine.physicalSide(b), heroIdx: b.heroIdx, zoneSlot: b.zoneSlot });
  }
  await engine._delay(420);
  // ★ v1043 („Interference"): EIN Schlag auf mehrere Ziele —
  // gezaehlt wird, was WIRKLICH getroffen wird.
  let getroffen = 0;
  // ★ v1392: über die EINE Stelle für Mehrfachtreffer.
  const lebend = ziele.filter(z => { const h = engine.gs.players[z.physOwner]?.heroes?.[z.heroIdx]; return h?.name && h.hp > 0; });
  const treffer = lebend.map(z => ({ type: 'hero', owner: z.physOwner, heroIdx: z.heroIdx, cardName: z.hero.name }));
  for (const b of bullen) if (b.zone === 'support') treffer.push({ type: 'creature', inst: b, cardInstance: b, owner: engine.physicalSide(b), heroIdx: b.heroIdx, slotIdx: b.zoneSlot, cardName: b.name });
  await engine._checkPostTargetBoardReactions(treffer, quelle, { dealsDamage: true, damageType: 'creature' });   // Rook of Kings [B]: „would affect more than 1 target"
  await engine.dealDamageToTargets(quelle, treffer, {
    damage: betrag, damageType: 'creature', hitDelay: 0, surpriseCheck: false, postTargetCheck: false,
    istFlaeche: true,   // alle Helden einer Seite = echter Flächenschlag: Redirecting Aura (Umleitung) wird gefragt
  });
  getroffen = treffer.length;
  engine.sync();
  return getroffen;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'explosion' }, impactMs: 260,
  },

  // Gefroren/betäubt/negiert am Zündtag: die Explosion fällt AUS und wird nicht nachgeholt (Spielgestalter 23.12.2026) — der Haken läuft dafür auch dann.
  bypassStatusFilterHooks: ['onTurnEnd'],

  hooks: {
    /**
     * ★ Der Zuender. Siehe Kopf: erst am ZWEITEN eigenen Zugende.
     */
    onTurnEnd: async (ctx) => {
      if (!ctx.isMyTurn) return;
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support' || inst.faceDown) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;                       // = Kontrolleur
      if ((inst.controller ?? inst.owner) !== pi) return;
      if ((gs.turn || 0) <= (inst.turnPlayed || 0)) return;   // ★ nicht im Legezug
      if (inst.counters?._bombMiteFired) return;
      inst.counters = inst.counters || {};
      inst.counters._bombMiteFired = true;
      if (engine.isCardPassiveDormant(inst)) {
        engine.log('bomb_mite_dud', { player: gs.players[pi]?.username });
        return;
      }

      await engine.mitGewaehltemGegner(pi, CARD_NAME, `Deal ${SCHADEN_GEGNER} damage to all Heroes of which opponent?`, null, async () => {
        const oi = engine.opponentOf(pi);
        await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });

        // ── Erst in die Ablage, dann zuenden ────────────────────────
        // Reihenfolge nach dem Text: „send it to the discard pile AND
        // deal …". So kann die Zuendung die Mite nicht noch einmal
        // ueber ihren eigenen Todeszweig erwischen.
        inst.counters._bombMiteSelfSend = true;         // kein Rueckschlag
        await engine.actionMoveCard(inst, 'discard', { source: CARD_NAME, sourceOwner: pi });

        const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx: inst.heroIdx };
        const getroffen = await explodiere(engine, quelle, oi, SCHADEN_GEGNER);
        engine.log('bomb_mite_detonate', {
          player: gs.players[pi]?.username, targets: getroffen, damage: SCHADEN_GEGNER,
        });
      });
    },

    /**
     * ★ Der Rueckschlag — nur bei einem FREMDEN Taeter (s. Kopf).
     */
    onCreatureDeath: async (ctx) => {
      const tod = ctx.creature;
      if (!tod || tod.instId !== ctx.card?.id) return;         // nur diese Mite
      const inst = ctx.card;
      if (inst.counters?._bombMiteSelfSend) return;            // eigene Zuendung
      if (inst.counters?._bombMiteBackfired) return;
      const engine = ctx._engine;
      const pi = inst.controller ?? inst.owner;

      // „by an OPPONENT's card or effect": ohne Quelle oder mit eigener
      // Quelle passiert nichts.
      const q = ctx.source;
      const taeter = q ? (q.owner ?? q.controller) : null;
      if (taeter == null || !engine.opponentsOf(pi).includes(taeter)) return;

      inst.counters = inst.counters || {};
      inst.counters._bombMiteBackfired = true;

      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
      const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx: inst.heroIdx };
      const getroffen = await explodiere(engine, quelle, pi, SCHADEN_EIGEN);
      engine.log('bomb_mite_backfire', {
        player: engine.gs.players[pi]?.username, targets: getroffen, damage: SCHADEN_EIGEN,
      });
    },
  },
};
