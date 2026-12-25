'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Balloons"
//  Artifact (Reaction, Cost 2) — PP MBS1
//
//  „Play this card immediately when 1 or more targets you control or yourself would be affected by an opponent's Surprise or Ability.
//   Choose a target or yourself. That target is unaffected by that Surprise or Ability."
//
//  ── Auslegung (Spielgestalter 17.12.2026) ───────────────────────────────
//  • Quelle: eine SURPRISE (Unterart „Surprise", jeder Kartentyp) oder eine ABILITY des GEGNERS (`engine._saQuelle`: laufende Surprise-Auflösung bzw. Ability-Aktivierung).
//  • „targets you control": Helden (nach Kontrolle) und Kreaturen des Reagierenden, die die Quelle treffen würde. „or yourself": der SPIELER selbst (Gold-Diebstahl, Hand-Zugriff, Deck-Zugriff, Spieler-Debuffs …).
//  • KEINE Wahl zwischen Ziel und Spieler: würde der Effekt den Spieler selbst treffen, schützt Balloons IMMER den Spieler — es gibt dafür keine Auswahl. Nur wenn der Effekt allein Ziele
//    (Helden/Kreaturen) träfe und es mehrere eigene getroffene gibt, wählt der Reagierende genau EINES davon; bei einem getroffenen Ziel wird es nicht gefragt.
//  • Wirkung: „unaffected by that Surprise or Ability" = Effekt-Immunität gegen diese Auflösung (`grantEffectImmunity` / `grantCreatureEffectImmunity`, `ueberFenster`; für den Spieler
//    `engine.spielerBetroffenFenster` → `gs._spielerImmun`). Die Quelle selbst läuft weiter (keine Negation); andere Ziele werden normal getroffen.
//
//  ── Technik ─────────────────────────────────────────────────────────────
//  ① Ziele: Post-Target-Fenster (`isPostTargetReaction`, wie Reverse Prism / Barrier of Faith) — für Schaden auf Surprise-/Ability-Quellen sowie die „Affected"-Fenster (`affectFenster`) der Helden
//     (`heroAffectWindow`) und der Kreaturen (`kreaturSAFenster`, aus `kreaturBetroffen`). Die „Affected"-Fenster einer Surprise/Ability-Quelle (`scope.sa`) bieten NUR Karten mit
//     `surpriseAbilityReaktion` an — kein anderes „would be affected"-Fenster (Castling, Escape Device …) öffnet sich dadurch neu.
//  ② Spieler: Hook `onSpielerBetroffenSA` (`engine.spielerBetroffenFenster(pi)`), gerufen von den Spieler-Primitiven: `actionStealGold` (Thieving …) und dem Hand-Interaktions-Fenster
//     (`checkHandInteractionReaction`: Charme, Infiltration …). Neue Spieler-Effekte rufen es vor der Wirkung: `if (await engine.spielerBetroffenFenster(opfer)) return;`.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  `play_zone_animation` `balloons_lift` (Client `app-fx-128.jsx`, Pixelart; Vorlage: das Kartenbild — rote Ballons, die ihre Last in die Höhe heben): drei rote Ballons tragen das Ziel ein Stück empor,
//  es schwebt über der Wirkung; dann platzen sie in Scherben. Bei ~550 ms greift die Immunität.
// ═══════════════════════════════════════════

const { eigeneZiele } = require('./reverse-prism');

const CARD_NAME = 'Balloons';
const ANIM_MS = 1300;   // Länge von `balloons_lift` im Client
const WIRKT_MS = 550;   // bis die Immunität „greift" (Ballons tragen das Ziel); spiegelt PP_FX128.T_WIRKT

/** Ist die Quelle eine Surprise oder Ability des Gegners von `pi`? */
function quelleIstGegnerSA(engine, pi, sourceCard) {
  const name = typeof sourceCard === 'string' ? sourceCard : (sourceCard?.name || sourceCard?.cardName);
  const cd = name ? engine._getCardDB()[name] : null;
  if (!cd) return false;
  const istSA = cd.cardType === 'Ability' || String(cd.subtype || '').toLowerCase() === 'surprise';
  if (!istSA) return false;
  const owner = typeof sourceCard === 'object' ? (sourceCard.controller ?? sourceCard.owner) : null;
  return Number.isInteger(owner) && owner !== pi && engine.opponentsOf(pi).includes(owner);
}

const alsQuelle = (sourceCard) => (sourceCard && typeof sourceCard === 'object') ? sourceCard : { name: typeof sourceCard === 'string' ? sourceCard : 'effect' };
const slot = (t) => (t.type === 'hero' ? -1 : t.slotIdx);

module.exports = {
  canActivate: () => false,
  neverPlayable: true,
  activeIn: ['hand'],

  // ── ① Ziele ──
  isPostTargetReaction: true,
  affectFenster: true,
  surpriseAbilityReaktion: true,
  postTargetKreaturWahl: true,

  postTargetCondition(gs, pi, engine, targets, sourceCard /*, opts */) {
    if (!quelleIstGegnerSA(engine, pi, sourceCard)) return false;
    return eigeneZiele(engine, pi, targets).length >= 1;
  },

  async postTargetResolve(engine, pi, targets, sourceCard /*, opts */) {
    const gs = engine.gs;
    const eigene = eigeneZiele(engine, pi, targets);
    if (!eigene.length) return {};
    let gewaehlt = eigene[0];
    if (eigene.length > 1) {
      const antwort = await engine.promptEffectTarget(pi, eigene, {
        title: CARD_NAME,
        description: `Choose which of your targets is unaffected by ${sourceCard?.name || 'that Surprise or Ability'}.`,
        confirmLabel: '✔ This one!',
        confirmClass: 'btn-success',
        greenSelect: true,
        maxTotal: 1,
        cancellable: false,
        ignoreUntargetable: true,
        source: CARD_NAME,
        sourceCardName: CARD_NAME,
      });
      const id = Array.isArray(antwort) ? antwort[0] : antwort;
      gewaehlt = eigene.find(t => t.id === id) || eigene[0];
    }
    const quelle = alsQuelle(sourceCard);
    if (gewaehlt.type === 'hero') engine.grantEffectImmunity(gewaehlt.owner, gewaehlt.heroIdx, quelle, { ueberFenster: true });
    else if (gewaehlt.cardInstance) engine.grantCreatureEffectImmunity(gewaehlt.cardInstance, quelle, { ueberFenster: true, unberuehrt: true });
    engine._broadcastEvent('play_zone_animation', { type: 'balloons_lift', owner: gewaehlt.owner, heroIdx: gewaehlt.heroIdx, zoneSlot: slot(gewaehlt), duration: ANIM_MS });
    await engine._delay(WIRKT_MS);
    engine.log('balloons', { player: gs.players[pi]?.username, target: gewaehlt.cardName, source: sourceCard?.name || 'an effect' });
    engine.sync();
    return {};
  },

  // ── ② Spieler selbst ──
  // Reine Hook-Reaktion: NUR im Fenster `onSpielerBetroffenSA` (sonst nie angeboten).
  isReaction: true,
  reactionCondition: (gs, pi, engine, chainCtx) => {
    if (chainCtx?.hookName !== 'onSpielerBetroffenSA') return false;
    const hc = chainCtx.hookCtx || {};
    if (hc.immun || hc.playerIdx !== pi) return false;
    const q = hc.source;
    return !!q && q.owner !== pi && engine.opponentsOf(pi).includes(q.owner);
  },

  resolve: async (engine, pi) => {
    const gs = engine.gs;
    const hc = engine.reactionWindowEvent?.()?.hookCtx || engine._pendingSpielerBetroffen;
    if (!hc || hc.playerIdx !== pi) return;
    // Der SPIELER selbst wird geschützt — keine Wahl. Das Bild steht über dem ersten lebenden eigenen Helden.
    const heroIdx = Math.max(0, (gs.players[pi]?.heroes || []).findIndex(h => h?.name && h.hp > 0));
    engine._broadcastEvent('play_zone_animation', { type: 'balloons_lift', owner: pi, heroIdx, zoneSlot: -1, duration: ANIM_MS });
    await engine._delay(WIRKT_MS);
    hc.immun = true;
    engine.log('balloons', { player: gs.players[pi]?.username, target: 'yourself', source: hc.source?.name || 'an effect' });
    engine.sync();
  },

  cpuMeta: { reactionHeuristic: () => true },
  // CPU (18.12.2026): die CPU hat ein EIGENES Fenster — sie spielt Balloons, sobald die Engine es ihr anbietet (Ziele: Post-Target-/„Affected"-Fenster, Spieler: `onSpielerBetroffenSA`).
  // Angeboten wird es nur, wenn eine gegnerische Surprise/Ability sie oder ein eigenes Ziel träfe und die Kosten bezahlbar sind; die Zielwahl (mehrere Ziele) trifft das CPU-Gehirn.
  cpuResponse(engine, kind, p) {
    if (kind === 'generic' && p?.type === 'confirm' && p?.title === CARD_NAME) return true;
    return undefined;
  },

  _test: { quelleIstGegnerSA },
};
