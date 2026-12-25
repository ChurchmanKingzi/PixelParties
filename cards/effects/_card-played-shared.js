// ═══════════════════════════════════════════
//  GETEILT: „Whenever your opponent plays a card …" — der Beobachter
//
//  Luck („Whenever your opponent plays a card of that name …") und
//  Liquid Luck lauschen auf dasselbe Ereignis: eine gegnerische Karte
//  wird GESPIELT. Die Engine hat dafür keinen einzelnen Hook; je
//  Kartenart meldet sich ein anderer (Stand 23.10.):
//
//    Spell / Attack      `afterSpellResolved`   (Name `ctx.spellName`, Spieler `ctx.casterIdx`)
//    Creature, Ability,  `onCardEnterZone`      (Name `ctx.enteringCard.name`, Spieler = `engine.kartenSpieler(ctx)`)
//      Equipment, Surprise, Area, Attachment
//    Potion              `afterPotionUsed`      (`ctx.potionName`, `ctx.potionOwner`)
//    Normal-Artifact     `afterArtifactUsed`    (`ctx.artifactName`, `ctx.playerIdx`)
//    Ascended Hero       `onAscension`          (`ctx.newHeroName`, `ctx.playerIdx`; nur aus der Hand gespielt, `ctx.ausgespielt`)
//
//  Die Entdoppelungen stammen aus Lucks Fehlerhistorie und gelten hier
//  unverändert (M02-13, 23.10.):
//   · Area-/Attachment-Zauber und -Angriffe erzeugen Eintritt UND
//     `afterSpellResolved` — gezählt wird einmal (über den Spell).
//   · Ein Effekt, der nur als Attack/Spell ZÄHLT (`_alsEffekt`, Sword in a
//     Bottle, Heldeneffekte), ist kein gespieltes Exemplar — die Karte
//     meldet sich selbst.
//   · Eine Potion, die sich selbst aufs Brett legt (Boulder in a Bottle), zählt einmal.
//   · Die Rückkehr einer verwahrten Ability (Madame Guillotine) ist kein
//     Ausspielen (`_verwahrungRueckkehr`).
//   · Eine NEGIERTE Karte (jeder Art) zählt als gespielt (Spielgestalter 23.12.2026) — sie meldet sich über `onPlayedCardNegated`
//     (`engine._meldeNegiertGespielt`), genau dort, wo keiner der Hooks oben feuert.
//   · Surprises zählen bei der AKTIVIERUNG, nicht beim verdeckten Setzen (Al 23.10.); Reactions zählen beim Ausspielen
//     (Spell-Reactions über `afterSpellResolved`).
//   · Wiederbelebte Creatures aus der Ablage zählen (Zonen-Eintritt), wiederbelebte Helden nicht (Al 23.10.).
//
//  Verbraucher: Luck (`luck.js`) und Liquid Luck (`liquid-luck.js`) — beide Karten ändern sich hier gemeinsam.
// ═══════════════════════════════════════════

/**
 * Die sechs Beobachter-Hooks. `trigger(ctx, gespielterName, spieler)` wird je
 * gespielter Karte höchstens einmal je Zuhörer aufgerufen; die Prüfung
 * „war das der Gegner / der deklarierte Name?" gehört dem Aufrufer.
 */
function kartenSpielBeobachter(trigger) {
  // Reactions: je nach Fenster meldet sich `onHandPlaySignal` (Reaktionsfenster, selbstspielende Karten), `afterSpellResolved`/`afterArtifactUsed` (Kette, proaktiv)
  // oder beides. Der Zuhörer merkt sich, was er über `onHandPlaySignal` schon gezählt hat, und überspringt die Nachmeldung derselben Karte einmal.
  const istReaction = (engine, name) => String(engine._getCardDB()[name]?.subtype || '').toLowerCase() === 'reaction';
  const schonGezaehlt = (ctx, name, spieler) => {
    const c = ctx.card?.counters;
    if (!c || c._rxGezaehlt !== `${name}|${spieler}`) return false;
    delete c._rxGezaehlt;
    return true;
  };
  return {
    // Reactions und selbstspielende Hand-Karten (Engine: Hook `onHandPlaySignal`, gespeist vom `asPlay`-Marker der Karten-Flüge).
    onHandPlaySignal: async (ctx) => {
      const name = ctx.playedCardName;
      if (name == null || ctx.playedByOwner == null) return;
      if (ctx.card?.counters) ctx.card.counters._rxGezaehlt = `${name}|${ctx.playedByOwner}`;
      await trigger(ctx, name, ctx.playedByOwner);
    },

    // Negiert oder verpufft: trotzdem gespielt. `vielleichtGezaehlt`: das Hand-Fenster hat den Handflug dieser Karte evtl. schon gemeldet.
    onPlayedCardNegated: async (ctx) => {
      if (ctx.vielleichtGezaehlt && schonGezaehlt(ctx, ctx.playedCardName, ctx.playedByOwner)) return;
      await trigger(ctx, ctx.playedCardName, ctx.playedByOwner);
    },

    afterSpellResolved: async (ctx) => {
      if (ctx._engine.gs._spellNegatedByEffect) return;   // meldet sich über `onPlayedCardNegated`
      if (ctx._alsEffekt) return;
      if (istReaction(ctx._engine, ctx.spellName) && schonGezaehlt(ctx, ctx.spellName, ctx.casterIdx)) return;
      await trigger(ctx, ctx.spellName, ctx.casterIdx);
    },

    onCardEnterZone: async (ctx) => {
      const entering = ctx.enteringCard;
      if (!entering) return;
      if (ctx._verwahrungRueckkehr) return;
      if (ctx._isMove) return;   // verschoben oder übernommen, nicht gespielt
      const spieler = ctx._engine.kartenSpieler(ctx);   // wer sie gespielt hat — nicht der Kontrolleur (Plant Golem, Powder Keg … landen beim Gegner)
      if (entering.name === ctx._engine._currentResolvingPlayName()) return;
      // Al 23.10.: bei Surprises zählt die AKTIVIERUNG, nicht das verdeckte Setzen (`onSurpriseActivated` unten bzw. `afterSpellResolved`).
      if (ctx.toZone === 'surprise') return;
      if (ctx._vonSurpriseAktivierung) return;   // die Landung einer aktivierten Kreatur-Surprise: gezählt wurde die Aktivierung
      // Eine Potion, die sich beim Auflösen selbst aufs Brett legt (Boulder in a Bottle), ist EINE gespielte Karte: aus der Hand meldet sie sich danach über `afterPotionUsed`.
      if (ctx._engine._getCardDB()[entering.name]?.cardType === 'Potion' && ctx._engine.gs.players[spieler]?._resolvingCard?.name === entering.name) return;
      // Artifact-Area (Smuggler's Pier): das Ausspielen meldet sich danach noch über `afterArtifactUsed` — dort einmal überspringen.
      if (ctx.toZone === 'area' && ctx.card?.counters && ctx._engine._getCardDB()[entering.name]?.cardType === 'Artifact') ctx.card.counters._areaGezaehlt = `${entering.name}|${spieler}`;
      await trigger(ctx, entering.name, spieler);
    },

    // Surprise aktiviert: Spell-/Attack-Surprises melden sich zusätzlich über `afterSpellResolved` (einmal, dort gezählt); alle übrigen
    // (Kreatur-/Artefakt-Surprises) nur hier.
    onSurpriseActivated: async (ctx) => {
      const name = ctx.surpriseCardName;
      if (name == null) return;
      const cd = ctx._engine._getCardDB()[name];
      if (cd && (cd.cardType === 'Spell' || cd.cardType === 'Attack')) return;
      await trigger(ctx, name, ctx.surpriseController);
    },

    onAscension: async (ctx) => { if (ctx.ausgespielt) await trigger(ctx, ctx.newHeroName, ctx.playerIdx); },

    afterPotionUsed: async (ctx) => {
      if (ctx.potionName == null) return;
      if (ctx._reaktion && schonGezaehlt(ctx, ctx.potionName, ctx.potionOwner)) return;   // Reaktions-Potion: beim Auftritt gezählt
      await trigger(ctx, ctx.potionName, ctx.potionOwner);
    },

    afterArtifactUsed: async (ctx) => {
      if (ctx.artifactName == null) return;
      if (ctx.card?.counters?._areaGezaehlt === `${ctx.artifactName}|${ctx.playerIdx}`) { delete ctx.card.counters._areaGezaehlt; return; }   // beim Zonen-Eintritt gezählt
      if (istReaction(ctx._engine, ctx.artifactName) && schonGezaehlt(ctx, ctx.artifactName, ctx.playerIdx)) return;
      await trigger(ctx, ctx.artifactName, ctx.playerIdx);
    },
  };
}

module.exports = { kartenSpielBeobachter };
