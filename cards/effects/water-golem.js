// ═══════════════════════════════════════════
//  CARD EFFECT: "Water Golem"
//  Creature (Surprise, Lv1, 100 HP, Summoning Magic)
//
//  „Activate this Surprise when a Surprise on your side of the board is
//   sent to the discard pile by an effect. Summon this Creature into a
//   free Support Zone of the user and choose a target your opponent
//   controls. While this Creature remains on the board, that target's
//   effects are negated.\"
//
//  Ausloeser
//  ─────────
//  Neues Engine-Fenster `surpriseSurpriseDiscardedTrigger` (v730). Es
//  haengt an `_fireBoardSentToDiscard` — also genau dort, wo die Engine
//  ohnehin weiss, dass eine BRETTKARTE durch einen EFFEKT abgelegt
//  wurde. Damit sind automatisch ausgeschlossen: Schadenstode,
//  Handabwuerfe und die Selbst-Ablage einer Surprise am Ende ihrer
//  eigenen Aufloesung (Als Vorgabe: „nur die Zerstoerung ANDERER
//  Surprises\"). Dieselbe Quelle, aus der die Aquatic-Serie ihren
//  `onBoardSentToDiscard`-Reiter bezieht — nur eben als Fenster fuer
//  ZUSCHAUER statt fuer die abgelegte Karte selbst.
//
//  Die abgelegte Karte hat ihre Zone in dem Moment schon verlassen und
//  kann sich deshalb gar nicht selbst anbieten; der Filter unten
//  schliesst den Fall zusaetzlich aus.
//
//  Negation
//  ────────
//  „While this Creature remains on the board\" ist ein ZUSTAND, kein
//  Ausloeser. Der Golem stempelt sein Ziel auf die eigene Instanz und
//  gleicht ab: zu Zug- und Phasenbeginn wird die Negation aufgefrischt
//  (Helden-Negation verfaellt sonst zum Zugende), beim Abgang faellt
//  sie. Bauform wie beim Paraseed-Gift.
//
//  ★ W7a (C05-11, Al 14.10.2026: „Freeze, Stun und Negated unterbrechen alle laufenden
//  passiven Effekte"): „While this Creature remains on the board, that target's effects are
//  negated" ist ein laufender Passiv. Ist der Golem gefroren, betäubt oder negiert (oder unter
//  der Clown-Aura), ruht die Negierung seines Ziels (`negationRuhen`) und kommt zurück, sobald
//  er wieder wirksam ist. Das Ziel bleibt gemerkt (`_golemTarget`). Damit die Karte jeden
//  Zustandswechsel mitbekommt, trägt sie `bypassStatusFilter` und fragt die Stilllegung selbst.
// ═══════════════════════════════════════════


const { getrageneStatus } = require('./_hooks');
const CARD_NAME = 'Water Golem';

/** Das gestempelte Ziel eines Golems als lebendes Objekt. */
function zielVon(engine, inst) {
  const z = inst?.counters?._golemTarget;
  if (!z) return null;
  if (z.type === 'hero') {
    const hero = engine.gs.players[z.owner]?.heroes?.[z.heroIdx];
    return hero?.name ? { type: 'hero', hero, owner: z.owner, heroIdx: z.heroIdx } : null;
  }
  const t = engine.cardInstances.find(c => c.id === z.instId && c.zone === 'support');
  return t ? { type: 'creature', inst: t } : null;
}

/** W7a: ruht der Golem gerade (gefroren/betäubt/negiert/genullt/Aura)? Wie der Hook-Verteiler (Lunatic-Immunität zählt nicht). */
function golemRuht(engine, golem) {
  return engine.isCreatureEffectSuppressed(golem, { honorNegStatusImmune: false });
}

/** W7a: Negierung des Ziels ruhen lassen (Golem stillgelegt) — nur DIE EIGENE Negierung, `_golemTarget` bleibt stehen. */
async function negationRuhen(engine, golem) {
  const ziel = zielVon(engine, golem);
  if (!ziel) return;
  if (ziel.type === 'hero') {
    const ng = getrageneStatus(ziel.hero).negated;   // auch, wenn sie unter einem späteren Schutz ruht
    if (ng && ng.sourceBound && ng.source === CARD_NAME) {
      // Engine-direkt (1.12.2026): Quelle angeben, als ENDE der eigenen Wirkung (`natuerlichesEnde`, ungesperrt — ruhender oder gegangener
      // Golem; ein inzwischen geschützter Held behielte sonst eine Negierung ohne Quelle).
      await engine.removeHeroStatus(ziel.owner, ziel.heroIdx, 'negated', { bypassUnhealable: true, natuerlichesEnde: true, sourceOwner: golem.controller ?? golem.owner, source: CARD_NAME, _wInst: golem.id });
    }
  } else if (ziel.inst.counters?.negated && ziel.inst.counters.negatedSourceBound === CARD_NAME) {
    await kreaturNegationEnde(engine, golem, ziel.inst);
  }
  engine.sync();
}

/**
 * Engine-direkt (1.12.2026): die EIGENE Negierung einer Kreatur endet (Golem ruht oder geht) — über die Engine als natürliches Ende (ungesperrt,
 * samt Begleitzählern und `onStatusRemoved`), dazu der Anzeige-Buff der Negierung: er führte `negated` in `clearCountersOnExpire` und hielt als
 * „anderer Halter" sonst eine spätere Negierung (Diplomacy …) über deren Ablauf hinaus fest.
 */
async function kreaturNegationEnde(engine, golem, inst) {
  // Hält daneben eine fremde Karte die Negierung (Null, Skeleton Death Knight …), endet nur der eigene Anteil.
  const buffs = inst.counters?.buffs || {};
  if (Object.entries(buffs).some(([n, b]) => n !== 'water_golem_negated' && b?.clearCountersOnExpire?.includes('negated'))) {
    delete inst.counters.negatedSourceBound;   // engine-direkt-ok: eigene Begleitmarke
    await engine.actionRemoveCreatureBuff(inst, 'water_golem_negated', { ablauf: true, forceClear: true });
    return;
  }
  await engine.actionRemoveCreatureStatus(inst, 'negated', {
    natuerlichesEnde: true, sourceOwner: golem.controller ?? golem.owner, source: CARD_NAME, _wInst: golem.id,
  });
  if (inst.counters?.buffs?.water_golem_negated) {
    await engine.actionRemoveCreatureBuff(inst, 'water_golem_negated', { ablauf: true, forceClear: true });
  }
}

/** Negation auflegen bzw. auffrischen. */
async function negationAuffrischen(engine, golem) {
  if (golemRuht(engine, golem)) { await negationRuhen(engine, golem); return; }   // W7a
  const ziel = zielVon(engine, golem);
  if (!ziel) return;
  if (ziel.type === 'hero') {
    if (ziel.hero.hp <= 0) return;
    if (ziel.hero.statuses?.negated) return;
    await engine.addHeroStatus(ziel.owner, ziel.heroIdx, 'negated', {
      source: CARD_NAME, _skipReactionCheck: true,
      appliedBy: golem.controller ?? golem.owner,   // v1067: Quelle ist Pflicht
      // Zustandsgebunden: der Golem haelt sie aufrecht, ein Abfaenger
      // haette nichts davon (v718-Vertrag).
      noAbsorb: true,
      // v731: `sourceBound` nimmt die Negation aus dem Zugende-Ablauf
      // heraus — sie endet mit dem Golem, nicht mit der Runde. Der
      // Badge liest dieselbe Marke fuer seinen Tooltip.
      sourceBound: true,
      effectOnly: true,   // W4a (Al): Text sagt nur "effects are negated" -> leichte Form, Abilities laufen weiter
    });
  } else {
    const c = ziel.inst.counters || {};
    if (c.negated && c.buffs?.water_golem_negated) return;   // der eigene Anteil liegt schon
    if (!c.negated && c.cc_immune) return;   // eben erst frei geworden: noch immun, wie ein Hero (Entscheidung 163); der nächste Abgleich holt es nach
    // Schon von einer anderen Karte negiert: der eigene Anteil kommt als zweiter Halter dazu, sonst wäre die Creature nach deren Frist kurz frei.
    const heilbar = !!c.negated && !!c.negatedCleansable;
    // Engine-direkt (1.12.2026): Seite der Quelle mitgeben — sonst sahen Sparkfly Attendant („unaffected by your opponent's cards"), Board of Kings und
    // die Negations-Wächter eine Negierung ohne Besitzer.
    await engine.actionNegateCreature(ziel.inst, CARD_NAME, { selfInflicted: false, sourceOwner: golem.controller ?? golem.owner });
    // Gegenstueck zu `sourceBound` beim Helden: der Badge soll auch
    // hier „solange der Golem steht" sagen statt „bis Zugende".
    if (heilbar && ziel.inst.counters.negated) ziel.inst.counters.negatedCleansable = 1;   // engine-direkt-ok: Heilbarkeit der fremden Negierung bleibt
    if (ziel.inst.counters?.buffs?.water_golem_negated) ziel.inst.counters.negatedSourceBound = CARD_NAME;   // engine-direkt-ok: Begleitmarke NACH dem Engine-Tor (`actionNegateCreature`), fällt mit dem Status
  }
}

/** Negation zuruecknehmen — der Golem ist weg. */
async function negationLoesen(engine, golem) {
  const ziel = zielVon(engine, golem);
  delete golem.counters._golemTarget;
  if (!ziel) return;
  // W16e (C05-05): nur DIE EIGENE Negierung zuruecknehmen (wie `negationRuhen`); eine fremde (Stowaway, Decisive Defeat, Null …) bleibt.
  if (ziel.type === 'hero') {
    const ng = getrageneStatus(ziel.hero).negated;   // auch, wenn sie unter einem späteren Schutz ruht
    if (ng && ng.sourceBound && ng.source === CARD_NAME) {
      // Engine-direkt (1.12.2026): Quelle angeben, als ENDE der eigenen Wirkung (`natuerlichesEnde`, ungesperrt — ruhender oder gegangener
      // Golem; ein inzwischen geschützter Held behielte sonst eine Negierung ohne Quelle).
      await engine.removeHeroStatus(ziel.owner, ziel.heroIdx, 'negated', { bypassUnhealable: true, natuerlichesEnde: true, sourceOwner: golem.controller ?? golem.owner, source: CARD_NAME, _wInst: golem.id });
    }
  } else if (ziel.inst.counters?.negated && ziel.inst.counters.negatedSourceBound === CARD_NAME) {
    await kreaturNegationEnde(engine, golem, ziel.inst);
  }
  engine.sync();
}

/** Alle Golems dieses Bretts abgleichen. */
async function alleGolemsAbgleichen(engine) {
  for (const inst of (engine.cardInstances || [])) {
    if (inst.name !== CARD_NAME) continue;
    if (inst.zone !== 'support') continue;
    if (!inst.counters?._golemTarget) continue;
    await negationAuffrischen(engine, inst);
  }
}

module.exports = {
  /**
   * Von Telekinesis/Sabrina erzwungen: der Nutzer braucht eine freie Support Zone („into a free Support Zone of the user") — sonst käme die Creature nicht aufs Feld.
   * Cute Spider (`ausAblage`) löscht sie danach, sie kommt nie aufs Feld und negiert nichts: nicht angeboten (Entscheidung 236, Spielgestalter 26.12.2026).
   */
  canTelekinesisActivate: (engine, pi, nutzer, opts = {}) => !opts.ausAblage && require('./_biomancy-shared').platzFuerNutzer(engine, nutzer),

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'water_wave' }, impactMs: 260,
  },

  isSurprise: true,
  activeIn: ['surprise', 'support'],
  // W7a: die Zustands-Hooks (Statuswechsel des Golems, Abgang, Zugbeginn) müssen auch im stillgelegten Zustand laufen.
  bypassStatusFilter: true,

  cpuMeta: {
    // Der Wert liegt in der Negation, nicht im Koerper.
    appliesStatus: true,
  },

  /**
   * Ausloeser: eine ANDERE Surprise meiner Seite ging per Effekt ab.
   *
   * `heroIdx` ist der Traeger dieses Golems, `info.fromHeroIdx` die
   * Zone, aus der die Karte verschwand. Faellt beides zusammen UND
   * traegt die abgelegte Karte denselben Namen, waere es dieser Golem
   * selbst — dann nicht.
   */
  surpriseSurpriseDiscardedTrigger: (gs, ownerIdx, heroIdx, info, engine, seite = ownerIdx) => {
    if (!info?.cardName) return false;
    // Als Vorgabe 29.9.: „meine Seite" = Zonen der Helden, die ich kontrolliere.
    if ((info.zoneController ?? info.zoneOwner) !== ownerIdx) return false;
    // Nur aus der Surprise Zone kann es dieser Golem selbst sein; ein offener Golem aus der Support Zone ist eine ANDERE Surprise.
    if (info.cardName === CARD_NAME && info.fromHeroIdx === heroIdx && info.zoneOwner === seite && info.fromZone !== 'support') return false;
    return true;
  },

  /**
   * Der Koerper wird von der Engine gesetzt (Creature-Surprise landet
   * automatisch in einer freien Support Zone des Aktivierers); hier
   * passiert bewusst nichts — die Zielwahl braucht die fertige
   * Instanz und laeuft deshalb in `onSurpriseCreaturePlaced`.
   */
  async onSurpriseActivate(/* ctx, sourceInfo */) {
    return null;
  },

  hooks: {
    // ── Zielwahl, sobald der Golem steht ─────────────────────────
    onSurpriseCreaturePlaced: async (ctx) => {
      const engine = ctx._engine;
      if (ctx.surpriseCardName !== CARD_NAME) return;
      const golem = ctx.cardInstance;
      if (!golem || golem.id !== ctx.card.id) return;      // nur ich selbst

      // Als Vorgabe 29.9.: „your opponent" relativ zum Ausloeser (Kontrolleur).
      const pi = ctx.surpriseController ?? ctx.surpriseOwner;
      const oppIdx = engine.opponentOf(pi);
      const gs = engine.gs;
      const cardDB = engine._getCardDB();

      // „a target your opponent controls\" — Helden und Kreaturen der
      // Gegenseite, nach KONTROLLE (v718) statt nach Spalte.
      const ziele = [];
      for (let p = 0; p < (gs.players || []).length; p++) {
        const ps = gs.players[p];
        for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
          const hero = ps.heroes[hi];
          if (!hero?.name || hero.hp <= 0) continue;
          if (engine.heroSideOf(p, hero) !== oppIdx) continue;
          ziele.push({
            id: `hero-${p}-${hi}`, type: 'hero', owner: p, heroIdx: hi, cardName: hero.name,
          });
        }
      }
      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'support' || inst.faceDown) continue;
        if ((inst.controller ?? inst.owner) !== oppIdx) continue;
        const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
        if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;   // Puppets: „can still be chosen like" eine Creature
        ziele.push({
          id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip',
          owner: inst.owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
          cardName: inst.name, cardInstance: inst,
        });
      }
      if (ziele.length === 0) return;

      const wahl = await engine.promptEffectTarget(pi, ziele, {
        title: CARD_NAME,
        description: "Choose a target your opponent controls. Its effects are negated while the Water Golem remains on the board.",
        confirmLabel: '🌊 Smother',
        confirmClass: 'btn-info',
        cancellable: false,   // pflichtwahl: die Surprise liegt schon auf dem Brett
        previewCardName: CARD_NAME,
        maxTotal: 1, minRequired: 1,
        appliesStatus: true,
      });
      const gewaehlt = ziele.find(t => t.id === (Array.isArray(wahl) ? wahl[0] : wahl));
      if (!gewaehlt) return;

      golem.counters = golem.counters || {};
      golem.counters._golemTarget = gewaehlt.type === 'hero'
        ? { type: 'hero', owner: gewaehlt.owner, heroIdx: gewaehlt.heroIdx }
        : { type: 'creature', instId: gewaehlt.cardInstance?.id };

      engine._broadcastEvent('play_zone_animation', {
        type: 'water_wave',
        owner: gewaehlt.owner,
        heroIdx: gewaehlt.heroIdx,
        zoneSlot: gewaehlt.type === 'hero' ? -1 : gewaehlt.slotIdx,
      });
      await engine._delay(400);
      await negationAuffrischen(engine, golem);
      engine.sync();
    },

    // ── Zustand halten: Helden-Negation verfaellt sonst zum Zugende ─
    onTurnStart: async (ctx) => { await alleGolemsAbgleichen(ctx._engine); },
    onPhaseStart: async (ctx) => { await alleGolemsAbgleichen(ctx._engine); },
    // W7a: Frost/Betäubung/Negation des Golems kommen und gehen -> Negierung des Ziels ruhen lassen bzw. zurückholen
    onStatusApplied: async (ctx) => { if (ctx.card?.zone === 'support') await alleGolemsAbgleichen(ctx._engine); },
    onStatusRemoved: async (ctx) => { if (ctx.card?.zone === 'support') await alleGolemsAbgleichen(ctx._engine); },
    onCardEnterZone: async (ctx) => { if (ctx.card?.zone === 'support') await alleGolemsAbgleichen(ctx._engine); },

    // ── Abgang: die Negation faellt mit dem Golem ─────────────────
    onCardLeaveZone: async (ctx) => {
      const engine = ctx._engine;
      if (ctx.fromZone !== 'support') return;
      const weg = ctx.leavingCard || ctx._onlyCard;
      if (!weg || weg.id !== ctx.card.id) return;
      // Kontrollwechsel/Umzug auf dem Brett (Dark Gear, Diplomacy …): der Golem bleibt auf dem Brett, das Ziel gemerkt. Ist er danach stillgelegt, ruht die Negierung nur (`alleGolemsAbgleichen`).
      if (ctx.isTransfer || ctx._isMove || ctx.toZone === 'support') return;
      if (!weg.counters?._golemTarget) return;
      await negationLoesen(engine, weg);
    },

    // Todesfall im Schadens-Batch: dort laeuft `onCardLeaveZone` mit
    // `_onlyCard`, der Zweig oben greift also — dieser hier ist die
    // Sicherung fuer Wege, die nur den Tod melden.
    onCreatureDeath: async (ctx) => {
      const engine = ctx._engine;
      if (ctx.creature?.instId !== ctx.card.id) return;
      if (!ctx.card.counters?._golemTarget) return;
      await negationLoesen(engine, ctx.card);
    },
  },
};
