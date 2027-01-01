// ═══════════════════════════════════════════
//  CARD EFFECT: "Reverse Prism"
//  Spell (Reaction, Lv1, Support Magic) — PP MSEG
//
//  „Play this card immediately when multiple targets you control would be hit by a single Attack, Spell or Creature effect.
//   Your opponent chooses one of those targets. Other targets you control are unaffected by that Attack, Spell or effect."
//
//  ── BAUFORM ─────────────────────────────────────────────────────────
//  Post-Target-Fenster (`isPostTargetReaction`, Schwester von Barrier of Faith / Unreasonable Anger): feuert EINMAL je Quelle, nachdem die Ziele feststehen und bevor aufgelöst
//  wird — mit der ECHTEN Zielliste, Helden UND Kreaturen (`postTargetKreaturWahl`). Das gilt für Einzelzielwahl (Picker), Mehrfachwahl (Chain Lightning …) und Flächenschläge
//  (Armageddon, Cataclysm …, `dealDamageToTargets`) gleichermaßen.
//  • Bedingung: die Quelle zählt als „Attack, Spell or Creature effect" (Attack-/Spell-/Creature-Karte, Creature-Effekt, als Attack/Spell geltender Heldeneffekt) —
//    EIGENE Quellen ausdrücklich eingeschlossen (Armageddon des Besitzers) — und mindestens ZWEI verschiedene Ziele, die der Reagierende KONTROLLIERT (Helden nach Kontrolle,
//    Kreaturen nach Kontrolleur; Gefallene zählen nicht), stehen in der Liste. Gegnerische Ziele der Liste spielen keine Rolle und werden normal getroffen.
//  • Wirkung: der GEGNER des Reagierenden wählt (`promptEffectTarget`, nicht abbrechbar) EINES dieser eigenen Ziele; alle anderen eigenen Ziele bekommen die Effekt-Immunität
//    dieser Auflösung (`grantEffectImmunity` / `grantCreatureEffectImmunity`, `ueberFenster`: gilt für die ganze Auflösung der Quelle — Schaden, Status, alles). Das gewählte Ziel
//    wird normal getroffen. Die Quelle selbst läuft weiter (keine Negation).
//  • Wirker: ein beliebiger eigener Held, der den Zauber wirken kann (Engine-Standard `_rxErsterWirker`); er muss nicht getroffen sein.
//  • Bild und Klang: `play_reverse_prism` (public/app-fx-93.jsx) — Prismen über allen eigenen Zielen, die Strahlen der verschonten Ziele laufen im Regenbogen zum gewählten Ziel zusammen.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Reverse Prism';
const ANIM_MS = 1050;   // Spiegel von `GESAMT_MS` in public/app-fx-93.jsx

/** Zählt die Quelle als „Attack, Spell or Creature effect"? (Kartentyp, Creature-Effekt oder als Attack/Spell geltender Heldeneffekt; eigene Quellen eingeschlossen.) */
function quelleZaehlt(engine, sourceCard, damageType) {
  if (!sourceCard) return false;
  if (damageType === 'creature') return true;
  if (engine._stempelStufe?.(sourceCard, damageType) != null) return true;   // „zählt als Attack/Spell" (Alice, Clash of Champions …)
  const name = typeof sourceCard === 'string' ? sourceCard : sourceCard.name;
  const cd = name ? engine._getCardDB()[name] : null;
  if (cd && (hasCardType(cd, 'Attack') || hasCardType(cd, 'Spell') || hasCardType(cd, 'Creature'))) return true;
  return engine._heldenEffektStufe?.(name, damageType, typeof sourceCard === 'object' ? sourceCard : null) != null;
}

/** Eigene (kontrollierte), lebende Ziele der Liste — Helden und Kreaturen, ohne Doppelte. Eintrag: { id, type, owner, heroIdx, slotIdx?, cardName, cardInstance? }. */
function eigeneZiele(engine, pi, targets, quelle = null) {
  const out = [];
  const gesehen = new Set();
  for (const t of (targets || [])) {
    if (!t) continue;
    if (t.type === 'hero') {
      const hero = engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
      if (!hero?.name || !(hero.hp > 0)) continue;
      if (engine.zielSeite(t) !== pi) continue;
      if (engine.hasEffectImmunity(t.owner, t.heroIdx, quelle)) continue;   // „would be hit": schon geschützt (erste Kopie, Test Flight …)
      const id = `hero-${t.owner}-${t.heroIdx}`;
      if (gesehen.has(id)) continue;
      gesehen.add(id);
      out.push({ id, type: 'hero', owner: t.owner, heroIdx: t.heroIdx, cardName: hero.name });
    } else {
      const inst = t.cardInstance || t._cardInstance || engine.kreaturImPlatz?.(t.owner, t.heroIdx, t.slotIdx)?.inst || null;
      if (!inst || inst.zone !== 'support') continue;
      const cd = engine.getEffectiveCardData?.(inst) || engine._getCardDB()[inst.name];
      if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;   // Puppets: „can still be chosen like" eine Creature
      if (engine.kontrolleurVon(inst) !== pi || engine.creatureHasEffectImmunity(inst, false, quelle)) continue;
      const seite = engine.physicalSide(inst);
      const id = `equip-${seite}-${inst.heroIdx}-${inst.zoneSlot}`;
      if (gesehen.has(id)) continue;
      gesehen.add(id);
      out.push({ id, type: 'equip', owner: seite, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst });
    }
  }
  return out;
}

const alsQuelle = (sourceCard) => (sourceCard && typeof sourceCard === 'object') ? sourceCard : { name: typeof sourceCard === 'string' ? sourceCard : 'effect' };

module.exports = {
  canActivate: () => false,
  neverPlayable: true,
  activeIn: ['hand'],
  isPostTargetReaction: true,
  // Das Fenster liefert auch die gewählten KREATUREN aus der allgemeinen Zielwahl (sonst sähe die Karte dort nur Helden).
  postTargetKreaturWahl: true,
  fragtJeKarteEinmal: true,   // das Kreaturen-Nachfenster (Schaden) fragt nach einem Nein nicht noch einmal

  eigeneZiele,
  quelleZaehlt,

  postTargetCondition(gs, pi, engine, targets, sourceCard, opts) {
    if (!quelleZaehlt(engine, sourceCard, opts?.damageType)) return false;
    return eigeneZiele(engine, pi, targets, sourceCard).length >= 2;
  },

  async postTargetResolve(engine, pi, targets, sourceCard /*, opts */) {
    const gs = engine.gs;
    const eigene = eigeneZiele(engine, pi, targets, sourceCard);
    if (eigene.length < 2) return {};
    const gegner = engine.opponentOf(pi);

    // „Your opponent chooses one of those targets": der Gegner wählt unter MEINEN getroffenen Zielen — jedes ist wählbar (kein Zielschutz-Filter: die Wahl ist Teil der Karte).
    let gewaehlt = eigene[0];
    const antwort = await engine.promptEffectTarget(gegner, eigene, {
      title: CARD_NAME,
      description: `${gs.players[pi]?.username || 'Your opponent'} played ${CARD_NAME}: choose which of their targets is still hit by ${sourceCard?.name || 'the effect'}. All their other targets are unaffected.`,
      confirmLabel: '🔺 This one!',
      confirmClass: 'btn-danger',
      maxTotal: 1,
      cancellable: false,   // pflichtwahl: der GEGNER wählt, die Reaktion ist gespielt
      ignoreUntargetable: true,
      source: CARD_NAME,
      sourceCardName: CARD_NAME,
      // Verschont wird, nicht angegriffen: kein Fenster, das die Karte darunter negieren könnte (Glass Wall, Flooding).
      // Umlenken darf man die Wahl (Regelentscheidung 1.1.2027): Anti-Magnet, Challenge, Martyry nach ihren eigenen Bedingungen.
      _skipSurpriseCheck: true, _skipPostTargetReactions: true,
    });
    const id = Array.isArray(antwort) ? antwort[0] : antwort;
    gewaehlt = eigene.find(t => t.id === id) || eigene[0];

    const verschont = eigene.filter(t => t !== gewaehlt);
    const quelle = alsQuelle(sourceCard);
    for (const t of verschont) {
      if (t.type === 'hero') engine.grantEffectImmunity(t.owner, t.heroIdx, quelle, { ueberFenster: true });
      else if (t.cardInstance) engine.grantCreatureEffectImmunity(t.cardInstance, quelle, { ueberFenster: true, unberuehrt: true });
    }

    const slot = (t) => (t.type === 'hero' ? -1 : t.slotIdx);
    engine._broadcastEvent('play_reverse_prism', {
      all: eigene.map(t => ({ owner: t.owner, heroIdx: t.heroIdx, zoneSlot: slot(t) })),
      chosen: { owner: gewaehlt.owner, heroIdx: gewaehlt.heroIdx, zoneSlot: slot(gewaehlt) },
      ms: ANIM_MS,
    });
    await engine._delay(ANIM_MS * 0.8);
    engine.log('reverse_prism', {
      player: gs.players[pi]?.username, chosen: gewaehlt.cardName, spared: verschont.map(t => t.cardName), source: sourceCard?.name || 'an effect',
    });
    engine.sync();
    return {};
  },

  /** CPU (Reagierende): immer anbieten, wenn die Bedingung steht — der Schutz kostet nichts außer der Karte. */
  cpuMeta: {
    reactionHeuristic() { return true; },
  },
};
