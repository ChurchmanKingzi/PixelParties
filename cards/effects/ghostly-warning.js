'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Ghostly Warning"
//  Spell (Reaction) — Magic Arts Lv2
//
//  „Play this card immediately when an opponent's Hero uses a Normal Spell. Negate that Spell and delete it. At the end of your next turn, if that Hero
//   is not defeated and that Spell is still deleted, that Hero immediately performs that Spell as an additional Action, regardless of its level,
//   in spite of any negative status effects and even if you could not perform any Actions that turn."
//
//  ── Auslegung ─────────────────────────────────────────────────────
//  • Ghostly Warning VERZOEGERT einen Zauber: Negation + Loeschen jetzt, das Wirken am Ende MEINES naechsten Zuges (`_verzoegert-zauber-shared.js`,
//    gemeinsamer Baustein mit Atta). „Next turn": der Zug, in dem die Karte gespielt wird, zaehlt nicht — kam sie im Zug des Gegners, ist es mein
//    naechster Zug; spiele ich sie in meinem eigenen Zug (Reaktion auf einen Zauber, den der Gegner in meinem Zug wirkt), der uebernaechste.
//  • Die Bedingungen werden erst AM ZUGENDE geprueft: der Held (derselbe, im selben Slot) lebt, und der Zauber LIEGT DANN im Geloescht-Stapel —
//    gleich, ob er dazwischen den Stapel verlassen hat und wieder dort liegt (Name zaehlt, Kopien sind austauschbar).
//  • Das Wirken ist PFLICHT (nicht abbrechbar, auch alle Zielwahlen nicht), ohne Stufen-, Status- und Phasenpruefung und ohne Wisdom-Abwuerfe. Der Held des
//    GEGNERS fuehrt den Zauber aus (er entscheidet Ziele); die Aktion ist eine Zusatzaktion.
//  • ★ Spielgestalter-Entscheidung 18.11.2026 (Aktionssperre): „… even if you could not perform any Actions that turn." Die RUECKKEHR des Zaubers wird von keiner
//    Aktionssperre blockiert (Overflowing Chalice, Kents Negativ-Gold-Sperre, `_playerActionLockedTurn`, `ps.actionLocked` — alles, was `engine.areActionsBlocked(pi)`
//    liefert): `_verzoegert-zauber-shared.js` prueft sie nicht, `_castSpellImmediately` ohne `pruefen` und `performKettenfenster` lesen sie nicht. Ein vorgemerkter Zauber
//    bleibt auch dann vorgemerkt, wenn der Spieler erst NACH dem Vormerken gesperrt wird.
//    Umgekehrt (dieselbe Entscheidung): das NEGIEREN + LOESCHEN selbst geschieht nur, solange der Spieler NICHT aktionsgesperrt ist — sonst waere die Karte ein Weg, unter der
//    Sperre einen kuenftigen Zauber vorzumerken. Reaktions-Zauber sind sonst unter der Sperre spielbar (Reaktionen sind keine Aktionen); hier sperrt `reactionCondition`
//    die Karte deshalb ausdruecklich (nicht angeboten, in der Hand ausgegraut).
//  • Die Hauptaktion des Zaubers ist verbraucht (wie bei jeder Negation); eine Ersatzaktion gibt es nicht.
//  • „a Normal Spell" (Al, Welle 75): nur Zauber mit Untertyp Normal. Reaktions-Zauber (Untertyp Reaction) sind kein Ziel — dasselbe Wort wie bei Atta,
//    der ebenfalls nur Normal Spells loescht.
//  • „an opponent's Hero uses a Normal Spell": ein Zauber, den eine KREATUR wirkt (`kreaturWirkt`), oder ein Effekt, der nur als Spell zaehlt (Alice),
//    ist nichts Loeschbares — keine Reaktion (wie bei Shamanic Curse).
// ═══════════════════════════════════════════

const { vormerken } = require('./_verzoegert-zauber-shared');

const CARD_NAME = 'Ghostly Warning';

/** „Normal Spell": Untertyp Normal (nicht Reaction & Co.) — wie bei Atta. */
function istNormalSpell(engine, name) {
  const cd = engine._getCardDB()[name];
  return !!cd && (cd.subtype || '').toLowerCase() === 'normal';
}

module.exports = {
  // Entkoppelte Zauberbilder: wird die Karte NEGIERT, laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  spellVisual: { impact: { type: 'ghostly_warning' }, impactMs: 600 },

  isReaction: true,
  canActivate: () => false,

  reactionCondition: (gs, pi, engine, chainCtx) => {
    // ★ Spielgestalter-Entscheidung 18.11.2026: Negieren + Loeschen nur ohne Aktionssperre (siehe Kopf) — ein bereits vorgemerkter Zauber bleibt davon unberuehrt.
    if (engine?.areActionsBlocked?.(pi)) return false;
    const chain = chainCtx?.chain || [];
    const last = chain[chain.length - 1];
    if (!last || last.negated || last.chainClosed) return false;
    if (last.cardType !== 'Spell') return false;
    if (!istNormalSpell(engine, last.cardName)) return false;
    if (!engine.opponentsOf(pi).includes(last.owner)) return false;
    if (last.zaehltAlsArt) return false;
    if (last.kreaturWirkt) return false;   // „an opponent's HERO uses …": eine Creature wirkt selbst. Der zurückkehrende Spell eines ersten Ghostly Warning / Attas (`casterCheck: false`) gehört wieder seinem Hero
    const hi = last.isInitialCard ? last.heroIdx : (last.casterHeroIdx ?? last.heroIdx);
    return hi != null && hi >= 0;
  },

  resolve: async (engine, pi, _selectedIds, _validTargets, chain, myIndex) => {
    if (!chain || myIndex === undefined) return;
    const gs = engine.gs;
    const targetIndex = myIndex - 1;
    const link = chain[targetIndex];
    if (!link || link.negated || link.cardType !== 'Spell' || !istNormalSpell(engine, link.cardName)) return;

    const heroSeite = link.casterOwner ?? link.owner;
    const heroIdx = link.isInitialCard ? link.heroIdx : (link.casterHeroIdx ?? link.heroIdx);
    const heroSnapshot = gs.players[heroSeite]?.heroes?.[heroIdx];
    if (!heroSnapshot?.name) return;
    // Besitzer des Geloescht-Stapels = urspruenglicher Besitzer der Karte (eine gestohlene Karte wird in SEINEN Stapel gelegt) — jetzt, solange sie noch in der Hand liegt.
    let pileOwnerPi = link.owner;
    try {
      const besitzerPs = engine.handKartenBesitzerPs(gs.players[link.owner], link.cardName);
      const idx = gs.players.indexOf(besitzerPs);
      if (idx >= 0) pileOwnerPi = idx;
    } catch { /* Standard: der Wirkende */ }

    engine._broadcastEvent('play_zone_animation', {
      type: 'ghostly_warning', owner: heroSeite, heroIdx, zoneSlot: -1,
    });
    await engine._delay(600);

    // „Negate that Spell and delete it."
    engine.negateChainLink(chain, targetIndex, { deleteCard: true, limitBleibt: true });   // der Spell ist nur verzögert: sein „1 per game" bleibt für die Rückkehr offen
    // „At the end of your next turn …"
    vormerken(engine, {
      kind: 'ghostly', quelle: CARD_NAME, zugspieler: pi,
      spellName: link.cardName, pileOwnerPi, castPi: link.owner, wirkerSeite: heroSeite, heroIdx,
      gegner: engine.angesagterGegner(link.owner, link.cardName),
    });
    engine.log('ghostly_warning_negate', { player: gs.players[pi]?.username, spell: link.cardName, hero: heroSnapshot.name });
    engine.sync();
  },
};
