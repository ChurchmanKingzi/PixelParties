// ═══════════════════════════════════════════
//  CARD EFFECT: "Destructive Puppet Shishi"
//  Token (Normal) — Puppets, PP MSIN
//
//  "This does not count as a Creature, but can
//  still be chosen like one. Cannot be moved to
//  a different Support Zone. You may once per
//  turn discard 1 card to choose any 3 non-Hero
//  cards on the board with different names.
//  Your opponent chooses one of them and sends
//  it to the discard pile. A Creature sent by
//  this effect is treated as being defeated. No
//  other Token in the corresponding Hero's
//  Support Zones can use its active effect for
//  the rest of the turn afterwards. If the
//  corresponding Hero's name is "Tri Ad, the
//  Puppet Mistress", immediately replace this
//  Token with a "Loving Puppet Pavi" Token."
//
//  Umsetzung (v704)
//  ────────────────
//  • Gemeinsame Flags aus `_puppets-shared`
//    (PUPPET_TOKEN_BASE); Aktivierung ueber den
//    creatureEffect-Pfad (HOPT je Instanz durch
//    den Server) + Puppet-Aktivsperre.
//  • Brettkarten inkl. VERDECKTER Surprises (Als
//    Ruling 5, wie The Yeeting) aus
//    `collectNonHeroBoardTargets`; drei Ziele
//    mit verschiedenen Namen (`uniqueBy`, Client und
//    Server sperren gleiche Namen), dann waehlt der GEGNER
//    eines davon (nicht abbrechbar).
//  • Ablage ueber `actionDestroyCard` — Creature
//    stirbt dort regulaer (Todespfad), Tokens
//    gehen ins Deleted (Engine-Regel).
//  • Der Tausch (Tri Ad) liegt im Shared-Modul,
//    nicht im Token.
// ═══════════════════════════════════════════

const {
  PUPPET_TOKEN_BASE, PUPPET_TOKEN_HOOKS, puppetGlow, SHISHI, canUsePuppetActive, lockPuppetActives,
} = require('./_puppets-shared');
const { collectNonHeroBoardTargets } = require('./_targeting-shared');

// v876: Namensvergleiche ueber den BASISNAMEN (siehe CARD_API).
const { baseCardName } = require('./_hooks');
const ES = require('./_equip-stack-shared');
const CARD_NAME = SHISHI;

/** Verschiedene Namen unter den Karten, die `pi` gerade wählen darf. */
function waehlbareNamen(engine, pi) {
  return new Set(engine.waehlbareZiele(pi, collectNonHeroBoardTargets(engine.gs, engine), { title: CARD_NAME, source: CARD_NAME })
    .flatMap(t => (t._erlaubteInstanzen ? ES.zielInstanzen(engine, t).map(i => i.name) : [t.cardName])).map(baseCardName));
}

module.exports = {
  ...PUPPET_TOKEN_BASE,
  hooks: { ...PUPPET_TOKEN_HOOKS },
  requiresTarget: true,

  cpuResponse(engine, kind, promptData) {
    if (kind === 'effectTarget' && (promptData?.config?.source || promptData?.config?.title) === CARD_NAME) {   // die Nutzlast trägt die Quelle in `config` — vorher lief dieser Zweig nie
      const Buch = require('./_ertragsbuch');
      const targets = (promptData.validTargets || []).filter(t => !t.ineligible), pi = promptData.playerIdx, wert = (t) => { const x = Buch.zielInst(engine, t); return x ? Buch.verlust(engine, x) : 0; };
      const meins = (t) => { const x = Buch.zielInst(engine, t); return (x ? x.controller ?? x.owner : t.owner) === pi; };
      // Opferwahl des Gegners (1 Ziel): lieber eine Karte des Anbieters, sonst die eigene, von der er am wenigsten hat (Ertragsbuch).
      if (promptData.config.maxTotal === 1) {
        const fremd = targets.filter(t => !meins(t)).sort((a, b) => wert(b) - wert(a)), eigen = targets.filter(meins).sort((a, b) => wert(a) - wert(b));
        const t = fremd[0] || eigen[0];
        return t ? [t.id] : undefined;
      }
      // Dreierwahl: die drei wertvollsten gegnerischen Karten mit verschiedenen Namen (notfalls die billigsten eigenen dazu) — der Gegner gibt die billigste her.
      const seen = new Set(), out = [];
      for (const t of [...targets.filter(t => !meins(t)).sort((a, b) => wert(b) - wert(a)), ...targets.filter(meins).sort((a, b) => wert(a) - wert(b))]) {
        if (seen.has(baseCardName(t.cardName))) continue;
        seen.add(baseCardName(t.cardName)); out.push(t.id);
        if (out.length === 3) break;
      }
      return out.length === 3 ? out : undefined;
    }
    if (kind === 'generic' && promptData?.type === 'forceDiscard') {
      const idx = promptData.eligibleIndices?.[0];
      return idx != null ? { handIndex: idx } : null;
    }
    return undefined;
  },

  canActivateCreatureEffect(ctx) {
    if (!canUsePuppetActive(ctx)) return false;
    const engine = ctx._engine;
    const ps = engine.gs.players[ctx.cardOwner];
    if (!ps || !engine.abwurfKostenTragbar(ctx.cardOwner)) return false;
    return waehlbareNamen(engine, ctx.cardOwner).size >= 3;
  },

  onCreatureEffect: async (ctx) => {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const opp = engine.opponentOf(pi);
    const ps = gs.players[pi];
    const inst = ctx.card, heldIdx = inst.heroIdx;   // Platz merken: Shishi kann selbst das gewählte Opfer sein, dann zeigt `inst` nicht mehr auf ihn
    // Glanz VOR dem Prompt, ohne Wartezeit (v705/v707).
    puppetGlow(engine, pi, inst);   // v707: ohne Wartezeit

    // ── Kosten: 1 Handkarte abwerfen ──
    const leer = (ps.hand || []).length === 0;   // nichts zum Abwerfen: nur Boris macht den Weg frei
    const pick = leer ? { handIndex: -1 } : await engine.promptGeneric(pi, {
      type: 'forceDiscard',
      costFor: CARD_NAME,          // ★ v1041: Kosten-Abwurf-Lernkanal
      costKind: 'disrupt',
      title: CARD_NAME,
      description: 'Discard 1 card to activate Shishi.',
      instruction: 'Click a card in your hand to discard it.',
      eligibleIndices: (ps.hand || []).map((_, i) => i),
      cancellable: true,
    });
    if (!pick || pick.handIndex == null) return false;
    const discName = pick.cardName || ps.hand[pick.handIndex];
    const ok = /* v1324: Boris darf auch Abwurf-KOSTEN ignorieren — der Effekt laeuft dann ohne Abwurf */ (await engine.borisVerzicht(pi, 1, { source: CARD_NAME })) || !leer && await engine.actionDiscardHandCard(pi, discName, pick.handIndex, { source: CARD_NAME, _noGlow: true });
    if (!ok) return false;

    // ── 3 Nicht-Helden-Karten mit verschiedenen Namen ──
    // Darions Artifacts teilen sich einen Platz, sind aber einzelne Karten: dann Runde für Runde wählen, bis drei verschiedene Namen beisammen sind (`three`: je Karte ein Eintrag).
    const alle = collectNonHeroBoardTargets(gs, engine), stapel = alle.some(t => t._erlaubteInstanzen?.length > 1);
    const three = [];
    do {
      const namen = new Set(three.map(t => t.grundname));
      const targets = alle.flatMap(t => (t._erlaubteInstanzen ? ES.siebeZiele(engine, [t], i => !namen.has(baseCardName(i.name))) : namen.has(baseCardName(t.cardName)) ? [] : [t]))
        .map(t => ({ ...t, grundname: baseCardName(t.cardName) }));
      const rest = 3 - three.length;
      const sel = await engine.promptEffectTarget(pi, targets, {
        title: CARD_NAME, source: CARD_NAME,
        description: stapel ? `Choose 3 non-Hero cards on the board with DIFFERENT names (${three.length}/3).` : 'Choose 3 non-Hero cards on the board with DIFFERENT names.',
        confirmLabel: '💥 Choose!', confirmClass: 'btn-danger',
        cancellable: false, maxTotal: rest, ...(stapel ? { minRequired: 1 } : { minRequired: 3, genauNoetig: true, uniqueBy: 'grundname' }),
      });
      const neu = (sel || []).map(id => targets.find(t => t.id === id)).filter(Boolean)
        .flatMap(t => (t._erlaubteInstanzen ? engine.gewaehlteInstanzen(t).map(i => ({ ...t, cardInstance: i, _cardInstance: i, cardName: i.name, grundname: baseCardName(i.name), _erlaubteInstanzen: [i.id], _zusatzInstanzen: undefined })) : [t]))
        .filter((t, k, l) => l.findIndex(x => x.grundname === t.grundname) === k);
      if (!neu.length || (!stapel && neu.length !== 3)) { lockPuppetActives(engine, ctx.cardHeroOwner ?? pi, heldIdx, inst.id); engine.sync(); return true; }   // Kosten bezahlt, Wahl negiert
      three.push(...neu.slice(0, rest));
    } while (three.length < 3);
    engine.log('shishi_offer', { player: ps.username, cards: three.map(t => t.cardName) });
    const angebot = ES.gruppiereZiele(three.map(t => ({ ...t, cardInstance: t._cardInstance })));   // zwei Karten desselben Stapels: ein Platz, der Gegner wählt unter genau diesen
    const oppPick = await engine.promptEffectTarget(opp, angebot, {
      title: CARD_NAME, source: CARD_NAME,
      description: `${ps.username} offers 3 cards — choose one to send to the discard pile.`,
      confirmLabel: '🗑️ Send!', confirmClass: 'btn-danger',
      cancellable: false, maxTotal: 1, minRequired: 1,
      _skipRedirectCheck: true, _skipPostTargetReactions: true,   // der Gegner wählt selbst unter den schon gewählten Karten
    });
    const chosen = angebot.find(t => t.id === oppPick?.[0]) || angebot[0];
    const victim = chosen?.cardInstance;
    if (victim) {
      await engine.actionDestroyCard({ name: CARD_NAME, owner: pi, heroIdx: inst.heroIdx, cardInstance: inst }, victim);
      engine.log('shishi_destroy', { player: ps.username, card: chosen.cardName, zone: victim.zone });
    }
    lockPuppetActives(engine, ctx.cardHeroOwner ?? pi, heldIdx, inst.id);
    engine.sync();
    return true;
  },
};
