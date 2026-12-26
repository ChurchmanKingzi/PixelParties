// ═══════════════════════════════════════════
//  CARD EFFECT: "Cybug SCARAB"
//  Creature (Summoning Magic Lv1, Surprise) — 10 HP
//  `banned: true` in cards.json — im Deckbuilder gesperrt, aber
//  ueber Puzzles und Effekte weiterhin erreichbar, also voll gebaut.
//
//  "Activate this Surprise when a Hero you control, except the user,
//   is defeated by deleting 1 "Golden Ankh" from your hand or deck.
//   Immediately revive that Hero with 100 HP and place this Creature
//   into one of the user's free Support Zones. When this Creature is
//   defeated, add a "Golden Ankh" from your discard pile to your hand."
//
//  Mechanics
//  ─────────
//   • Auslöser: `surpriseHeroDefeatTrigger`, das NEUE Fenster
//     `_checkSurpriseOnHeroDefeat`. Es haengt in
//     `_runHeroDefeatSequence` — der gemeinsamen Sammelstelle ALLER
//     vier Todeswege (normaler Schaden, echter Schaden,
//     `actionDefeatHero`, erzwungener Tod). Damit greift „is defeated"
//     unabhaengig davon, WIE der Held gefallen ist.
//   • „except the user": der Traeger darf nicht der Gefallene sein.
//     Praktisch kann er es gar nicht — `_canHeroActivateSurprise`
//     verlangt einen lebenden Traeger —, der Vergleich steht hier
//     trotzdem, weil der Text ihn nennt.
//   • Der Text sagt nicht „a Hero your opponent defeats". Ein Held,
//     der durch EIGENE Karten fällt (Opferkosten, Initiation Ritual),
//     ist genauso „a Hero you control ... is defeated" — es gibt hier
//     also KEIN Gate auf die Quelle. Anders als bei Cybug ANTS, wo
//     „your opponent deals damage" ausdruecklich im Text steht.
//   • Wiederbelebung ueber `engine.actionReviveHero(pi, heroIdx, 100)`.
//     Der Betrag wird dort auf `maxHp` gedeckelt, Statuseffekte werden
//     geleert und `_koProcessed` freigegeben. KEIN `forceKillAtTurnEnd`
//     und KEIN `maxHpCap`: Als neuer Text nennt weder ein Zeitlimit
//     noch eine Obergrenze — anders als die Treibstoffkarte Golden Ankh
//     selbst, deren Wiederbelebung am Zugende zurueckgenommen wird.
//   • Der Held kommt BLANK zurueck: das Aufraeumen („when dying",
//     Ausruestungen in die Ablage) ist zum Zeitpunkt des Fensters schon
//     gelaufen. Das ist die Reihenfolge des Todesablaufs, keine
//     Entscheidung dieser Karte.
//   • Placement: Standard-Creature-Surprise — `_activateSurprise` setzt
//     die Kreatur nach `onSurpriseActivate` in die erste freie Support
//     Zone des Traegers.
//   • On-Death: 1 Golden Ankh aus dem Ablagestapel zurueck auf die
//     Hand, ueber `instId` auf GENAU DIESE Kopie gefiltert.
// ═══════════════════════════════════════════

const { cybugKosten, recoverCybugFuel, hasCybugFuel } = require('./_cybug-shared');
const { canReviveHero } = require('./_revive-shared');

const CARD_NAME = 'Cybug SCARAB';
const FUEL_CARD = 'Golden Ankh';
const REVIVE_HP = 100;

/** Eigene besiegte Heroes außer dem Nutzer, die sich wiederbeleben lassen (Wahl ohne echten Auslöser, Entscheidung 136). `nutzer` = { seite, heroIdx } oder null (noch offen). */
function gefallene(engine, pi, nutzer) {
  const out = [];
  engine.gs.players.forEach((ps, seite) => (ps?.heroes || []).forEach((h, heroIdx) => {
    if (!h?.name || h.hp > 0 || engine.heroSideOf(seite, h) !== pi || !engine.canReviveHero(h)) return;
    if (nutzer && nutzer.seite === seite && nutzer.heroIdx === heroIdx) return;   // „except the user"
    out.push({ id: `hero-${seite}-${heroIdx}`, type: 'hero', owner: seite, heroIdx, cardName: h.name });
  }));
  return out;
}

/** Greift der Effekt in dieser Lage noch? Vor dem Bezahlen und noch einmal beim Auflösen gefragt. */
function wirkbar(ctx, sourceInfo) {
  const pi = ctx.cardOwner;
  if (sourceInfo?.telekinesis && sourceInfo.defeatedHeroIdx == null) return gefallene(ctx._engine, pi, { seite: ctx.cardHeroOwner ?? pi, heroIdx: ctx.cardHeroIdx }).length > 0;
  const zielIdx = sourceInfo?.defeatedHeroIdx;
  if (zielIdx == null || zielIdx < 0) return false;
  if ((sourceInfo.defeatedController ?? sourceInfo.defeatedOwner) !== pi) return false;
  const zielSeite = sourceInfo.defeatedOwner ?? pi;   // 29.9.: Brettseite
  const gefallen = ctx._engine.gs.players[zielSeite]?.heroes?.[zielIdx];
  if (!gefallen?.name || gefallen.hp > 0) return false;
  // Sicherheitsnetz gegen den Fall, dass der Traeger doch der
  // Gefallene waere — dann gaebe es niemanden, der die Kreatur
  // aufnimmt.
  return !(ctx.cardHeroIdx === zielIdx && (ctx.cardHeroOwner ?? pi) === zielSeite);
}

module.exports = {
  // Aktivierungskosten: vor dem Reaktionsfenster bezahlt, bei Negation nicht erstattet (Spielgestalter 22.12.2026).
  paySurpriseCost: cybugKosten(FUEL_CARD, wirkbar),

  isSurprise: true,
  activeIn: ['surprise', 'support'],

  // Entscheidung 136 (Spielgestalter 25.12.2026): ohne Auslöser (Telekinesis, Sabrina, Baby/Cute Spider) nur, wenn ein eigener Hero besiegt ist; den wählt der Spieler. Die Löschkosten
  // sind immer zu bezahlen.
  canTelekinesisActivate: (engine, pi, nutzer) => hasCybugFuel(engine, pi, FUEL_CARD) && gefallene(engine, pi, nutzer).length > 0,

  /**
   * Trigger: ein EIGENER Held ist gefallen, und zwar nicht der Traeger.
   */
  surpriseHeroDefeatTrigger(gs, ownerIdx, heroIdx, info, engine, seite = ownerIdx) {
    if (!info) return false;
    // „a Hero you control" — nach Kontrolle (Als Vorgabe 29.9.)
    if ((info.defeatedController ?? info.defeatedOwner) !== ownerIdx) return false;
    if (info.defeatedHeroIdx == null || info.defeatedHeroIdx < 0) return false;
    if (heroIdx === info.defeatedHeroIdx && seite === info.defeatedOwner) return false;     // „except the user"
    // Der Gefallene muss auch wirklich liegen — ein Hook (Guardian
    // Angel) kann ihn zwischenzeitlich gerettet haben.
    const gefallen = gs.players[info.defeatedOwner]?.heroes?.[info.defeatedHeroIdx];
    if (!gefallen?.name || gefallen.hp > 0) return false;
    // ★ v1466: „mit 100 HP" wird auf die max HP gedeckelt — bei 0 max HP
    // loest die Falle gar nicht erst aus (s. _revive-shared).
    if (engine ? !engine.canReviveHero(gefallen) : !canReviveHero(gefallen)) return false;   // Engine: auch Metamorphosis of Serket (Sperre)
    return hasCybugFuel(engine, ownerIdx, FUEL_CARD);
  },

  /**
   * Kosten sind bezahlt (`paySurpriseCost`): den gefallenen Helden mit 100 HP zurueckholen.
   */
  async onSurpriseActivate(ctx, sourceInfo) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return null;

    if (!wirkbar(ctx, sourceInfo)) return null;
    if (sourceInfo.telekinesis && sourceInfo.defeatedHeroIdx == null) {
      const ziele = gefallene(engine, pi, { seite: ctx.cardHeroOwner ?? pi, heroIdx: ctx.cardHeroIdx });
      const ids = await engine.promptEffectTarget(pi, engine.belebungsHinweise(ziele, { heilt: false }), {
        title: CARD_NAME, source: CARD_NAME, description: `Choose a defeated Hero you control and revive it with ${REVIVE_HP} HP.`,
        confirmLabel: '🪲 Revive!', confirmClass: 'btn-success', greenSelect: true, dealsDamage: false,
        minRequired: 1, maxTotal: 1, alwaysConfirmable: false, cancellable: false,   // pflichtwahl: die Surprise ist schon aufgedeckt und bezahlt
      });
      const ziel = ziele.find(z => z.id === (Array.isArray(ids) ? ids[0] : ids));
      if (!ziel) return null;
      sourceInfo = { ...sourceInfo, defeatedHeroIdx: ziel.heroIdx, defeatedOwner: ziel.owner, defeatedController: pi };
    }
    const zielIdx = sourceInfo.defeatedHeroIdx;
    const zielSeite = sourceInfo.defeatedOwner ?? pi;   // 29.9.: Brettseite
    const gefallen = gs.players[zielSeite].heroes[zielIdx];

    const zurueck = await engine.actionReviveHero(zielSeite, zielIdx, REVIVE_HP, {
      source: CARD_NAME,
    });
    if (!zurueck) { engine.sync(); return null; }

    engine.log('cybug_scarab_revive', {
      player: ps.username,
      hero: gefallen.name,
      hp: gefallen.hp,
      killedBy: sourceInfo?.cardName,
    });
    engine.sync();
    return { heroRevived: true, revivedHeroIdx: zielIdx };
  },

  hooks: {
    onCreatureDeath: async (ctx) => {
      const death = ctx.creature;
      if (!death || !ctx.card) return;
      if (death.instId !== ctx.card.id) return;
      // Kontrolle statt Seite (Styx 28.9.): „your discard pile" = Kontrolleur beim Tod.
      await recoverCybugFuel(ctx._engine, death.controller ?? death.owner, FUEL_CARD, CARD_NAME);
    },
  },
};
