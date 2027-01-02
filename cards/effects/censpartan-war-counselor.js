// ═══════════════════════════════════════════
//  CARD EFFECT: "Censpartan War Counselor"
//  Creature (Summoning Magic Lv2, Normal) — 100 HP
//
//  EFFECT:
//   "You can only control 1 \"Censpartan War
//    Counselor\".
//    Other \"War Counselor\" Creatures you control
//    cannot be chosen by your opponent's cards and
//    effects. While you control fewer Creatures than
//    your opponent, you may once per turn choose
//    Creatures your opponent controls and defeat them
//    until your opponent controls the same number of
//    Creatures as you."
//
//  ── ① Der Schutzschirm ──
//  Gilt fuer die ANDEREN Ratgeber, nicht fuer
//  Censpartan selbst — er steht ungeschuetzt vorn.
//  Umgesetzt ueber die vorhandene Engine-Mechanik
//  `counters.untargetable_by_opponent` (+ `_pi`, wen
//  es aussperrt), die alle drei Zielwaehler bereits
//  auswerten; dasselbe Paar benutzt Golden Wings.
//
//  Der Schirm ist ein DAUERZUSTAND, die Counter sind
//  aber Momentaufnahmen — deshalb wird er nach jedem
//  Ereignis neu gesetzt, das das Feld veraendern kann
//  (Beschwoerung, Tod, Zonenwechsel, Zugbeginn).
//
//  Fremde Schirme werden nicht angetastet: gesetzt
//  wird nur, was noch keinen Schutz hat, und geloescht
//  nur, was Censpartan selbst gesetzt hat (Merker
//  `_censpartanShield`). Sonst koennte das Aufraeumen
//  hier einen Golden-Wings-Schirm mitreissen.
//
//  ── ② Der Ausgleich ──
//  Bedingung: ich kontrolliere WENIGER Kreaturen als
//  der Gegner — gezaehlt werden ALLE Kreaturen, nicht
//  nur Ratgeber. Dann werden genau so viele
//  gegnerische Kreaturen besiegt, dass beide Seiten
//  gleich viele haben. Die Auswahl trifft der Spieler,
//  die Anzahl ist vorgegeben (min = max = Differenz).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const {
  WC,
  controlledWarCounselors,
  istEigenerAbgang,
  makeSingletonCanSummon,
  waehlbareKreaturen,
  zahleGatheringGebuehr,
} = require('./_war-counselor-shared');

const CARD_NAME = 'Censpartan War Counselor';

/** Alle Kreaturen, die `pi` offen im Support kontrolliert. */
function controlledCreatures(engine, pi) {
  return engine.creaturesMitHeld().filter((inst) => {
    if (!inst || inst.zone !== 'support' || inst.faceDown) return false;
    if ((inst.controller ?? inst.owner) !== pi) return false;
    const cd = engine.getEffectiveCardData?.(inst) || engine._getCardDB()[inst.name];
    return !!cd && hasCardType(cd, 'Creature');
  });
}

/**
 * Schirm neu ausrichten: alle ANDEREN Ratgeber unter meiner Kontrolle
 * bekommen ihn, alles andere verliert ihn wieder — aber nur, wenn er von
 * hier kam.
 */
function resyncShield(engine, abgangId = null) {
  // Alle Censpartans BEIDER Seiten in einem Durchgang: jeder schirmt nur die anderen Ratgeber seines eigenen Kontrolleurs (früher räumte der Abgleich des einen den Schirm des anderen weg).
  // Geht ein Censpartan selbst ab (A06-19), schirmt er niemanden mehr: er steht im
  // Leave-Hook noch im Support, die anderen Ratgeber bleiben aber auf dem Feld.
  // ★ W7a (A06-12, Al): der Schirm ist ein laufender Passiv Censpartans — ruht, solange er gefroren/betäubt/negiert ist.
  const soll = new Map();   // Instanz-ID -> Kontrolleur: seine Gegner dürfen sie nicht wählen
  for (const quelle of (engine.cardInstances || [])) {
    if (quelle?.name !== CARD_NAME || quelle.zone !== 'support' || quelle.faceDown || quelle.id === abgangId) continue;
    if (engine.isCreatureEffectSuppressed(quelle, { honorNegStatusImmune: false })) continue;
    const pi = quelle.controller ?? quelle.owner;
    for (const w of controlledWarCounselors(engine, pi)) if (w.id !== quelle.id) soll.set(w.id, pi);
  }

  for (const inst of (engine.cardInstances || [])) {
    if (!inst?.counters) {
      if (!soll.has(inst?.id)) continue;
      inst.counters = {};
    }
    const schuetzer = soll.get(inst.id);
    const ours = !!inst.counters._censpartanShield;

    // engine-direkt-ok: laufende Aura („Other War Counselor Creatures you control cannot be chosen …") an eigenen Kreaturen — Abgleich setzen/fallen lassen
    if (schuetzer !== undefined) {
      // Fremden Schirm nicht ueberschreiben — dann ist ohnehin geschuetzt.
      if (!ours && inst.counters.untargetable_by_opponent) continue;
      inst.counters.untargetable_by_opponent = 1;   // engine-direkt-ok: (Aura, s. oben)
      inst.counters.untargetable_by_opponent_pi = engine.opponentOf(schuetzer);   // engine-direkt-ok: (Aura, s. oben)
      if (engine.gs.skillTest) inst.counters.untargetable_by_opponent_ausser = schuetzer;   // engine-direkt-ok: gegen jeden Gegner (`schirmGegen`)
      inst.counters._censpartanShield = 1;
    } else if (ours) {
      delete inst.counters.untargetable_by_opponent;   // engine-direkt-ok: Aura-Abgleich — nur der eigene Schirm fällt
      delete inst.counters.untargetable_by_opponent_ausser;
      delete inst.counters.untargetable_by_opponent_pi;
      delete inst.counters._censpartanShield;
    }
  }
}

/** Nur dann aufrufen, wenn diese Kopie offen im Support steht. */
function resyncFromCtx(ctx) {
  const inst = ctx.card;
  if (!inst || inst.zone !== 'support' || inst.faceDown) return;
  resyncShield(ctx._engine);
}

module.exports = {
  // Jungle Moat (`_jungle-shared.js`): das `onPlay` dieser Creature stempelt nur eine DAUERWIRKUNG und ist kein Einsatz-Effekt — Moat verschiebt es nicht auf den Tod.
  moatIgnoriert: true,
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'critical_slash' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['support'],
  creatureEffect: true,
  // W7a: der Schirm-Abgleich muss Zustandswechsel auch im stillgelegten Zustand mitbekommen (Hooks laufen immer, fragen selbst).
  bypassStatusFilter: true,

  canSummon: makeSingletonCanSummon(CARD_NAME),

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const oppIdx = engine.opponentOf(pi);
    const mine = controlledCreatures(engine, pi).length;
    const theirs = controlledCreatures(engine, oppIdx).length;
    return theirs > mine;
  },

  // Welle 10 (Al, Q46): Angebote ausserhalb der normalen Aktivierung (War Council Gathering Place) nur mit mindestens einer wählbaren gegnerischen Kreatur.
  hasLegalTargetForOffer(ctx) {
    const engine = ctx._engine;
    return waehlbareKreaturen(engine, ctx.cardOwner, engine.opponentOf(ctx.cardOwner)).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const oppIdx = engine.opponentOf(pi);
    const inst = ctx.card;

    const mine = controlledCreatures(engine, pi).length;
    const theirs = controlledCreatures(engine, oppIdx).length;
    const toDefeat = theirs - mine;
    if (toDefeat <= 0) return false;

    const picked = await ctx.promptMultiTarget({
      side: 'enemy',
      condition: (t) => !gs.skillTest || (t.cardInstance?.controller ?? t.cardInstance?.owner ?? t.owner) === oppIdx,   // Skill Test: nur Creatures des angesagten Gegners (`FRAGT`), nach ihm richtet sich die Anzahl
      types: ['creature'],
      damageType: 'creature',
      dealsDamage: false,
      // ACHTUNG: promptMultiTarget liest `min`/`max`, nicht
      // minRequired/maxTotal (die heissen erst im Prompt-Payload so).
      min: toDefeat,
      max: toDefeat,
      title: CARD_NAME,
      description: `You control ${mine} Creature${mine !== 1 ? 's' : ''}, your opponent ${theirs}. Choose ${toDefeat} of their Creatures to defeat.`,
      confirmLabel: `⚔️ Defeat ${toDefeat}!`,
      confirmClass: 'btn-danger',
      cancellable: true,
    });
    if (!picked || picked.length === 0) return false;
    // Welle 11 (Al, R3): War Council Gathering Place — die 8 Gold werden erst jetzt (Ziel bestätigt, vor der Auflösung) abgezogen.
    if (!(await zahleGatheringGebuehr(engine, inst))) return false;

    let defeated = 0;
    // ★ v1057 („Enhanced Guard Dog"): Zerstoerungs-Klammer. Zaehlt die
    // GEWAEHLTEN Ziele — bei genau einem darf der Dog feuern.
    engine.beginDestroyScope(picked.length, picked.map(t => t.cardInstance));   // W78: die gewaehlten Opfer sind todgeweiht (Infallible Oracle Pythia darf keines opfern)
    try {
    for (const t of picked) {
      const victim = t.cardInstance;
      if (!victim || (victim.zone !== 'support' && !victim.counters?._heldKreatur)) continue;   // Hulijing in Creature-Gestalt: ihr Hero wird besiegt
      engine._broadcastEvent('play_zone_animation', {
        type: 'critical_slash', noLabel: true,
        owner: t.owner, heroIdx: t.heroIdx, zoneSlot: t.slotIdx ?? -1,
      });
      await engine._delay(220);
      await engine.actionDestroyCard(
        { name: CARD_NAME, owner: pi, heroIdx: inst.heroIdx }, victim,
      );
      defeated++;
    }
    } finally { engine.endDestroyScope(); }

    engine.log('censpartan_equalize', {
      player: gs.players[pi]?.username, mine, theirs, defeated,
    });
    engine.sync();
    return true;
  },

  // W16c (A06-32): Wiederbelebung OHNE Hooks (Rewrite History, ...): der Schirm gleicht sich sofort ab, nicht erst am Zugende.
  onRevive: (ctx) => resyncFromCtx(ctx),

  hooks: {
    onNameChanged: (ctx) => resyncFromCtx(ctx),   // W73c: Shroomasaur bekommt/verliert einen Zusatznamen - der Bestand der Ratgeber ändert sich
    // Der Schirm haengt am Feldzustand — nach jedem Ereignis, das ihn
    // aendern kann, neu ausrichten. Alle Hooks laufen ueber ALLE
    // Zuhoerer, ein Filter auf die gespielte Karte waere hier also
    // falsch: gerade FREMDE Beschwoerungen muessen den Schirm auslösen.
    onPlay: (ctx) => resyncFromCtx(ctx),
    onCardEnterZone: (ctx) => resyncFromCtx(ctx),
    onCardLeaveZone: (ctx) => {
      if (istEigenerAbgang(ctx)) { resyncShield(ctx._engine, ctx.card.id); return; }
      resyncFromCtx(ctx);
    },
    // Der eigene Tod ist schon im Leave-Hook abgeglichen; hier steht die Instanz
    // noch im Support und wuerde sich sonst wieder mitzaehlen (A06-18/19).
    onCreatureDeath: (ctx) => {
      if (ctx.creature?.instId === ctx.card?.id) return;
      resyncFromCtx(ctx);
    },
    onTurnStart: (ctx) => resyncFromCtx(ctx),
    // W7a: Frost/Betäubung/Negation kommen und gehen
    onPhaseStart: (ctx) => resyncFromCtx(ctx),
    onTakeControl: (ctx) => resyncFromCtx(ctx),   // „War Counselor" übernommen/zurückgegeben: „Creatures YOU control"
    onControlReturned: (ctx) => resyncFromCtx(ctx),
    onStatusApplied: (ctx) => resyncFromCtx(ctx),
    onStatusRemoved: (ctx) => resyncFromCtx(ctx),
  },
};
