'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Party Crasher"
//  Attack (Fighting Lv3, Reaction), PP MSGB
//
//  „Play this card immediately when your opponent chooses one of their own Heroes with a card or effect. Negate that card or effect and deal damage equal to the attacker's
//   Attack stat to your opponent's chosen Hero instead. If the negated card was your opponent's Action, they may immediately perform an additional Action."
//
//  ── BAUFORM: ZWEI FENSTER (wie Flesh-Eating Swarm Trap), weil Karten ihren Helden an zwei Stellen wählen ──────────────────────
//  ① WAHL BEIM SPIELEN (Kettenfenster, `isReaction` + `reactionCondition`): Tränke, Artefakte (Coffee …), Ausrüstung, Attachments und Ability-Anlegen wählen ihren Helden mit dem Ausspielen. Der
//     Server trägt ihn als `chosenHero` (genau einer) bzw. `chosenHeroes` (alle gewählten) am Anfangsglied der Kette ein; Party Crasher negiert dieses Glied (`negateChainLink`, die Karte geht auf die
//     Ablage, eine Potion in den Gelöscht-Stapel) und schlägt zu. Nur Karten AUS DER HAND (keine Brett-Aktivierung, keine Platzierung).
//  ② WAHL IM EFFEKT (Post-Target-Fenster, `isPostTargetReaction`, Schwester von Invisibility Cloak / Accidental Dodge): das zentrale Zielfenster der Engine (`_checkPostTargetHandReactions`) öffnet nach
//     JEDER Heldenwahl einer Karte oder eines Effekts, die erst beim Auflösen wählt (Attacks, Spells, Kreaturen-, Helden-, Ability-Effekte — z. B. Alex' „hänge eine Ability an einen anderen Helden").
//     Der Kartentext sagt „chooses" → die Engine bietet sie nur bei einer echten WAHL an, nie bei einem Treffer ohne Wahl (`_waehltZielKarte`). Wurde die Karte schon in ① abgefangen
//     (`_currentEffectSource.chosenHeroHandled`), fragt ② nicht noch einmal.
//  • Bedingung: die Quelle gehört einem GEGNER, und sie wählt einen Helden, den DIESER Gegner kontrolliert (Kontrolle statt Brettseite: ein von mir geklauter Held zählt für mich nicht).
//    Auch ein BESIEGTER eigener Held zählt (Wiederbelebung), dann ohne Schaden; Heldenwahl als Kosten (`heroChoiceIsCost`) nicht (Spielgestalter 23.12.2026).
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

/** Gewählte Helden, die ihr Wähler (die Quelle) selbst kontrolliert — auch besiegte (Golden Ankh, Reincarnation …: negiert wird die Karte, der Schaden entfällt; Spielgestalter 23.12.2026). */
function eigeneHeldenDesWaehlers(engine, targetedHeroes, waehler) {
  return (targetedHeroes || []).filter(t => t?.type === 'hero'
    && !!engine.gs.players[t.owner]?.heroes?.[t.heroIdx]?.name
    && engine.kontrolleurVonHeld(t.owner, t.heroIdx) === waehler);
}

/** Alle Helden, die das Anfangsglied einer Kette beim Spielen gewählt hat (`chosenHeroes`, sonst der Einzelfall `chosenHero`), als Ziel-Objekte. */
function gewaehlteHelden(gs, link) {
  const liste = Array.isArray(link?.chosenHeroes) && link.chosenHeroes.length ? link.chosenHeroes : (link?.chosenHero ? [link.chosenHero] : []);
  return liste.filter(h => h && Number.isInteger(h.heroIdx)).map(h => ({ type: 'hero', owner: h.owner, heroIdx: h.heroIdx, cardName: gs.players[h.owner]?.heroes?.[h.heroIdx]?.name }));
}

/** War die negierte Quelle eine AKTION des Gegners (Karte aus der Hand, die eine Aktion kostet)? `ausHand`: das Kettenglied war schon das gespielte Anfangsglied (keine Prüfung der Auflösung nötig). */
function warAktion(engine, src, waehler, ausHand = false) {
  const name = src?.name;
  if (!name) return false;
  const gs = engine.gs;
  const ps = gs.players[waehler];
  const data = engine._getCardDB()[name];
  if (!data || data.subtype === 'Reaction' || data.subtype === 'Surprise') return false;
  if (!(hasCardType(data, 'Attack') || hasCardType(data, 'Spell') || hasCardType(data, 'Creature'))) return false;
  const imSpiel = ausHand || ps?._resolvingCard?.name === name || gs._immediateActionContext === true;   // gerade aus der Hand gespielt (normale Aktion bzw. Sofort-/Zusatzaktion)
  if (!imSpiel) return false;                                                                    // Effekt einer liegenden Kreatur / Held / Artefakt: keine Aktion
  const script = loadCardEffect(name);
  const inherent = script ? (typeof script.inherentAction === 'function' ? script.inherentAction(gs, waehler, src?.heroIdx ?? -1, engine) : script.inherentAction === true) : false;
  return !inherent;
}

/** Gemeinsamer Kern beider Fenster: Bild, Schaden = ATK des Wirkers an den (gewählten) Helden, Zusatzaktion für den Gegner. */
async function crash(engine, pi, kandidaten, { casterSeite, casterIdx, quelleName, waehler, aktion }) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const seite = casterSeite ?? pi;
  const wirker = Number.isInteger(casterIdx) ? gs.players[seite]?.heroes?.[casterIdx] : null;

  // „Your opponent's chosen Hero": bei mehreren gewählten eigenen Helden des Gegners wählt der Reagierende einen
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

  // Bild: der Wirker prescht auf den Helden, Schnitt
  const laser = await require('./_heinz-laser-shared').statt(engine, { owner: pi, heroIdx: casterIdx, heroOwner: seite }, { type: 'hero', owner: ziel.owner, heroIdx: ziel.heroIdx });   // Mecha Pilot Heinz: sein Laser statt Ansturm und Schnitt
  if (!laser && wirker?.name && Number.isInteger(casterIdx)) {
    engine._broadcastEvent('play_ram_animation', {
      sourceOwner: seite, sourceHeroIdx: casterIdx, targetOwner: ziel.owner, targetHeroIdx: ziel.heroIdx,
      cardName: wirker.name, duration: 600,
    });
    await engine._delay(80);
  }
  if (!laser) {
    engine._broadcastEvent('play_zone_animation', { type: 'quick_slash', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: -1 });
    await engine._delay(180);
  }

  // Schaden = ATK des Wirkers
  const atk = Math.max(0, wirker?.atk || 0);
  if (zielHeld && zielHeld.hp > 0 && atk > 0) {
    const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx: casterIdx, heroOwner: seite, cardType: 'Attack', usesHeroAtk: true };
    await require('./_arrows-shared').reaktionsAttackSchlag(engine, { name: CARD_NAME, pi, heroIdx: casterIdx, heroOwner: seite }, () => engine.actionDealDamage(quelle, zielHeld, atk, 'attack'));
  }
  engine.log('party_crasher', { player: ps?.username, hero: wirker?.name || null, negated: quelleName || 'an effect', target: zielHeld?.name || ziel.cardName, damage: atk });

  // Zusätzliche Aktion für den Gegner, wenn die negierte Karte seine Aktion war (nach der Auflösung der Kette)
  if (aktion) {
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
}

module.exports = {
  // Reaction-Karte: nie aktiv aus der Hand spielbar.
  canActivate: () => false,
  neverPlayable: true,
  activeIn: ['hand'],

  negatesWholeCard: true,            // „Negate that card or effect" (Engine: `_merkeGanzeNegation`)
  isPostTargetReaction: true,
  // Spielgestalter 16.12.2026: Auslöser ist das WÄHLEN eines Ziels („is chosen by …“) — Schläge ohne Zielwahl (Duel) bieten diese Reaktion nicht an.
  reagiertAufWahl: true,
  spellVisual: { impact: { type: 'quick_slash' }, impactMs: 260 },   // wird die Reaktion selbst negiert, spielt die Engine dieses Bild

  postTargetBesiegte: true,          // auch die Wahl eines besiegten eigenen Helden

  postTargetCondition(gs, pi, engine, targetedHeroes, sourceCard, info) {
    if (info?.heroChoiceIsCost) return false;                                                        // Kosten sind keine Wahl des Effekts (wie Angry Cheese im Kettenfenster)
    const waehler = quellBesitzer(sourceCard);
    if (engine._currentEffectSource?.chosenHeroHandled) return false;                                // schon im Kettenfenster ① abgefangen
    if (waehler < 0 || waehler === pi || !engine.opponentsOf(pi).includes(waehler)) return false;   // „your opponent"
    return eigeneHeldenDesWaehlers(engine, targetedHeroes, waehler).length > 0;                     // „one of their own Heroes"
  },

  async postTargetResolve(engine, pi, targetedHeroes, sourceCard, opts) {
    const waehler = quellBesitzer(sourceCard);
    const kandidaten = eigeneHeldenDesWaehlers(engine, targetedHeroes, waehler);
    if (kandidaten.length === 0) return { effectNegated: true };
    if (engine._currentEffectSource) engine._currentEffectSource.chosenHeroHandled = true;
    await crash(engine, pi, kandidaten, {
      casterSeite: opts?.casterSeite ?? pi, casterIdx: opts?.casterIdx, quelleName: sourceCard?.name || null, waehler,
      aktion: warAktion(engine, sourceCard, waehler),
    });
    return { effectNegated: true };
  },

  // ── ① Wahl beim Spielen (Kettenfenster) ─────────────────────────
  isReaction: true,

  reactionCondition(gs, pi, engine, chainCtx) {
    const chain = chainCtx?.chain;
    if (!chain || chain.length < 1) return false;
    const link = chain[chain.length - 1];
    if (!link || !link.isInitialCard || link.fromBoard || link.isPlacement) return false;       // nur eine Karte, die der Gegner AUS DER HAND spielt
    if (link.owner === pi || !engine.opponentsOf(pi).includes(link.owner)) return false;          // „your opponent"
    return eigeneHeldenDesWaehlers(engine, gewaehlteHelden(gs, link), link.owner).length > 0;      // „one of their own Heroes"
  },

  async resolve(engine, pi, selectedIds, validTargets, chain, myIndex) {
    if (!chain || myIndex === undefined || myIndex < 1) return;
    const link = chain[myIndex - 1];
    const eigen = chain[myIndex];
    const kandidaten = eigeneHeldenDesWaehlers(engine, gewaehlteHelden(engine.gs, link), link?.owner);
    if (kandidaten.length === 0) return;
    if (engine._currentEffectSource) engine._currentEffectSource.chosenHeroHandled = true;       // das Zielfenster ② darf dieselbe Karte nicht noch einmal abfangen
    // Die Karte wird negiert (geht auf die Ablage); die Zusatzaktion entscheidet sich an der negierten Karte (als Aktion gespielt: Attack/Spell/Creature, nicht Trank/Artefakt/Ability).
    engine.negateChainLink(chain, myIndex - 1);
    await crash(engine, pi, kandidaten, {
      casterSeite: eigen?.casterOwner ?? eigen?.heroOwner ?? pi, casterIdx: eigen?.casterHeroIdx ?? eigen?.heroIdx, quelleName: link.cardName, waehler: link.owner,
      aktion: warAktion(engine, { name: link.cardName, heroIdx: link.heroIdx }, link.owner, true),
    });
  },

  /** CPU: immer — die Karte negiert UND schlägt zu; die Bedingung stellt schon sicher, dass der Gegner einen eigenen Helden wählt. */
  cpuMeta: {
    reactionHeuristic() { return true; },
  },
};
