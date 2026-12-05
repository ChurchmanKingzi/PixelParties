'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Party Crasher"
//  Attack (Fighting Lv3, Reaction), PP MSGB
//
//  „Play this card immediately when your opponent chooses one of their own Heroes with a card or effect. Negate that card or effect and deal damage equal to the attacker's
//   Attack stat to your opponent's chosen Hero instead. If the negated card was your opponent's Action, they may immediately perform an additional Action."
//
//  ── BAUFORM ─────────────────────────────────────────────────────────────
//  Post-Target-Reaktion (`isPostTargetReaction`, Schwester von Invisibility Cloak / Accidental Dodge): das zentrale Zielfenster der Engine (`_checkPostTargetHandReactions`) öffnet nach
//  JEDER Heldenwahl einer Karte oder eines Effekts (Attacks, Spells, Kreaturen-, Helden-, Ability-, Artefakt-Effekte — z. B. Alex' „hänge eine Ability an einen anderen Helden"). Der Kartentext
//  sagt „chooses" → die Engine bietet sie nur bei einer echten WAHL an, nie bei einem Treffer ohne Wahl (`_waehltZielKarte`).
//  • Bedingung: die Quelle gehört einem GEGNER, und sie wählt einen Helden, den DIESER Gegner kontrolliert (Kontrolle statt Brettseite: ein von mir geklauter Held zählt für mich nicht).
//    Wählt der Gegner mit Heilung/Buff einen EIGENEN Helden → Party Crasher; wählt er einen von mir kontrollierten Helden → nicht (Challenge/Dodge/Cloak sind dafür da).
//  • Wirker = ein Held, der die Attack nutzen kann (Fighting 3 — Engine-Prüfung der Hand-Reaktion, der Hub fragt bei mehreren). „The attacker" = dieser Held: sein ATK-Wert zum Zeitpunkt der Reaktion.
//  • Wirkung: die Karte/der Effekt wird GANZ negiert (`negatesWholeCard`, Rückgabe `effectNegated: true` — wie Invisibility Cloak); statt dessen bekommt der gewählte Held (bei mehreren gewählten eigenen
//    Helden der Gegners: einer davon, ich wähle) ATK-Schaden vom Wirker (`actionDealDamage`, Typ 'attack'). Die Karte ist selbst eine Attack, ihr Schaden läuft also durch die normalen Schadensfenster.
//  • „If the negated card was your opponent's Action": war die negierte Karte als AKTION gespielt (Attack/Spell/Creature aus der Hand per Aktion, auch Sofort-/Zusatzaktion — nicht Reaction, nicht
//    inhärente Aktion, nicht der Effekt einer schon liegenden Kreatur/eines Helden/Artefakts), darf der Gegner danach sofort eine ZUSÄTZLICHE Aktion mit einem beliebigen Helden ausführen
//    (`performImmediateActionAnyHero`, optional/abbrechbar, NACH der Auflösung der Kette: `queuePostChainAction`, wie The Master's Plan / Invisibility Cloak).
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  Der Wirker prescht auf den gewählten Helden (`play_ram_animation`, Dash-Ton), Schnitt `quick_slash` am Ziel, dann die gewohnte Negationsanzeige der Engine (`negationsBilder`).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Party Crasher';

/** Besitzer/Kontrolleur der Quelle (Spielerindex) oder -1. */
const quellBesitzer = (src) => src?.controller ?? src?.owner ?? -1;

/** Gewählte Helden, die ihr Wähler (die Quelle) selbst kontrolliert und die noch leben. */
function eigeneHeldenDesWaehlers(engine, targetedHeroes, waehler) {
  return (targetedHeroes || []).filter(t => t?.type === 'hero'
    && (engine.gs.players[t.owner]?.heroes?.[t.heroIdx]?.hp || 0) > 0
    && engine.kontrolleurVonHeld(t.owner, t.heroIdx) === waehler);
}

/** War die negierte Quelle eine AKTION des Gegners (Karte aus der Hand, die eine Aktion kostet)? */
function warAktion(engine, src, waehler) {
  const name = src?.name;
  if (!name) return false;
  const gs = engine.gs;
  const ps = gs.players[waehler];
  const data = engine._getCardDB()[name];
  if (!data || data.subtype === 'Reaction' || data.subtype === 'Surprise') return false;
  if (!(hasCardType(data, 'Attack') || hasCardType(data, 'Spell') || hasCardType(data, 'Creature'))) return false;
  const imSpiel = ps?._resolvingCard?.name === name || gs._immediateActionContext === true;   // gerade aus der Hand gespielt (normale Aktion bzw. Sofort-/Zusatzaktion)
  if (!imSpiel) return false;                                                                    // Effekt einer liegenden Kreatur / Held / Artefakt: keine Aktion
  const script = loadCardEffect(name);
  const inherent = script ? (typeof script.inherentAction === 'function' ? script.inherentAction(gs, waehler, src?.heroIdx ?? -1, engine) : script.inherentAction === true) : false;
  return !inherent;
}

module.exports = {
  // Reaction-Karte: nie aktiv aus der Hand spielbar.
  canActivate: () => false,
  neverPlayable: true,
  activeIn: ['hand'],

  negatesWholeCard: true,            // „Negate that card or effect" (Engine: `_merkeGanzeNegation`)
  isPostTargetReaction: true,
  spellVisual: { impact: { type: 'quick_slash' }, impactMs: 260 },   // wird die Reaktion selbst negiert, spielt die Engine dieses Bild

  postTargetCondition(gs, pi, engine, targetedHeroes, sourceCard) {
    const waehler = quellBesitzer(sourceCard);
    if (waehler < 0 || waehler === pi || !engine.opponentsOf(pi).includes(waehler)) return false;   // „your opponent"
    return eigeneHeldenDesWaehlers(engine, targetedHeroes, waehler).length > 0;                     // „one of their own Heroes"
  },

  async postTargetResolve(engine, pi, targetedHeroes, sourceCard, opts) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    const waehler = quellBesitzer(sourceCard);
    const kandidaten = eigeneHeldenDesWaehlers(engine, targetedHeroes, waehler);
    if (kandidaten.length === 0) return { effectNegated: true };

    const seite = opts?.casterSeite ?? pi;
    const wirkerIdx = opts?.casterIdx;
    const wirker = Number.isInteger(wirkerIdx) ? gs.players[seite]?.heroes?.[wirkerIdx] : null;

    // ── Wer wird getroffen? „Your opponent's chosen Hero": bei mehreren gewählten eigenen Helden des Gegners wählt der Reagierende einen ──
    let ziel = kandidaten[0];
    if (kandidaten.length > 1) {
      const liste = kandidaten.map(t => ({ id: `hero-${t.owner}-${t.heroIdx}`, type: 'hero', owner: t.owner, heroIdx: t.heroIdx, cardName: t.cardName || gs.players[t.owner].heroes[t.heroIdx].name }));
      const id = await engine.promptEffectTarget(pi, liste, {
        maxTotal: 1, title: CARD_NAME, description: 'Choose which of your opponent\'s chosen Heroes takes the hit.',
        confirmLabel: '🎉 Crash it!', confirmClass: 'btn-danger', cancellable: false, exclusiveTypes: true, maxPerType: { hero: 1 }, greenSelect: true,
        source: CARD_NAME,
      });
      const z = Array.isArray(id) ? id[0] : id;
      ziel = kandidaten.find(t => `hero-${t.owner}-${t.heroIdx}` === z) || kandidaten[0];
    }
    const zielHeld = gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];

    // ── Bild: der Wirker prescht auf den Helden, Schnitt ──
    if (wirker?.name && Number.isInteger(wirkerIdx)) {
      engine._broadcastEvent('play_ram_animation', {
        sourceOwner: seite, sourceHeroIdx: wirkerIdx, targetOwner: ziel.owner, targetHeroIdx: ziel.heroIdx,
        cardName: wirker.name, duration: 600,
      });
      await engine._delay(80);
    }
    engine._broadcastEvent('play_zone_animation', { type: 'quick_slash', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: -1 });
    await engine._delay(180);

    // ── Schaden = ATK des Wirkers ──
    const atk = Math.max(0, wirker?.atk || 0);
    if (zielHeld && zielHeld.hp > 0 && atk > 0) {
      const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx: wirkerIdx, heroOwner: seite, cardType: 'Attack', usesHeroAtk: true };
      await engine.actionDealDamage(quelle, zielHeld, atk, 'attack');
    }
    engine.log('party_crasher', {
      player: ps?.username, hero: wirker?.name || null, negated: sourceCard?.name || 'an effect', target: zielHeld?.name || ziel.cardName, damage: atk,
    });

    // ── Zusätzliche Aktion für den Gegner, wenn die negierte Karte seine Aktion war ──
    if (warAktion(engine, sourceCard, waehler)) {
      engine.queuePostChainAction(async () => {
        await engine.performImmediateActionAnyHero(waehler, {
          title: CARD_NAME,
          mitUebernommenenAktionen: true,
          description: 'Your card was negated. You may immediately perform an additional Action with any Hero — or skip.',
          cancellable: true,
        });
        engine.sync();
      });
    }
    engine.sync();
    return { effectNegated: true };
  },

  /** CPU: immer — die Karte negiert UND schlägt zu; die Bedingung stellt schon sicher, dass der Gegner einen eigenen Helden wählt. */
  cpuMeta: {
    reactionHeuristic() { return true; },
  },
};
