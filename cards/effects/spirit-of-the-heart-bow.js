// ═══════════════════════════════════════════
//  CARD EFFECT: "Spirit of the Heart Bow"
//  Creature (Normal, Lv0, 100 HP, Summoning Magic)
//
//  „This Creature can only be summoned by a Hero equipped with
//   \"Heart-Shaped Bow, the Final Proof of Cuteness\". You may once per
//   turn choose a Creature your opponent controls and take permanent
//   control of it, placing it into a free Support Zone of the
//   corresponding Hero.\"
//
//  Zwei Teile
//  ──────────
//  ① BESCHWOERUNGSSPERRE ueber `canPlayWithHero` — wie bei den anderen
//    Spirits, hier mit dem Bogen.
//  ② AKTIVEFFEKT, einmal pro Zug: eine gegnerische Creature dauerhaft
//    uebernehmen. „the corresponding Hero\" ist der Held, in dessen
//    Zonen DIESER Spirit liegt (Spielvokabular 8.8.) — die Beute landet
//    also bei ihm, nicht in irgendeiner freien Zone.
//
//  Umgesetzt mit `actionTransferCreature`, dem einzigen Weg fuer
//  dauerhafte Kontrolle bei Creatures (Vorbild Dark Gear): er bringt
//  Flug, Zonenbuchhaltung, Kontroll- und Eigentumswechsel und die
//  Pruefung auf „Defending the Gate\" mit. `originalOwner` bleibt beim
//  Gegner — der Kadaver kehrt spaeter in SEINE Ablage zurueck, und
//  Liberation kann ihn zurueckholen.
//
//  Zweistufig (v749): die Zielwahl steckt in `prepareCreatureEffect`,
//  damit der Spirit of the Forbidden Grimoire diesen Effekt echt
//  gleichzeitig mit einem zweiten aufloesen kann.
// ═══════════════════════════════════════════

const { hasCardType, heldSeite } = require('./_hooks');

const CARD_NAME = 'Spirit of the Heart Bow';
const BOW = 'Heart-Shaped Bow, the Final Proof of Cuteness';

/** Traegt dieser Held den Bogen? (Nach EFFEKTIVER Identitaet.) */
function hatBogen(engine, pi, heroIdx) {
  return (engine.cardInstances || []).some(c =>
    c.zone === 'support' && engine.physicalSide(c) === pi && c.heroIdx === heroIdx
    && !c.faceDown && (c.counters?._effectOverride || c.name) === BOW);
}

/**
 * Support Zone des Wirtshelden dieses Spirits für `ziel` (-1 = kein Platz). Styx 28.9.:
 * der Wirt steht auf der BRETTSEITE (seitenfremd beschworen: B).
 */
function freieZoneAmWirt(engine, inst, ziel) {
  const seite = engine.physicalSide(inst);
  const ktrl = inst.controller ?? inst.owner;
  // Dieselben Tore wie `actionTransferCreature`: Mehrzonen-Kreatur (Land Sharks) braucht ALLE ihre Zonen, „you can only control 1", Gigantisaur je Hero —
  // sonst wäre die Beute wählbar und es geschähe nichts.
  if (engine.mehrzonenPlatzFehlt(ziel, ktrl, seite, inst.heroIdx) || engine.uebernahmeUnzulaessig(ziel, ktrl, seite, inst.heroIdx)) return -1;
  // ★ W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Platzierungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): auch die Zone einer
  // GLEICHNAMIGEN Creature zaehlt (Alice-Teilung des Kontrolleurs), und sie kommt zuerst — `engine.ersteBeschwoerZone`.
  const z = engine.ersteBeschwoerZone(ktrl, ziel.name, { seite, heroIdx: inst.heroIdx, namedHeroesOnly: true });
  return z ? z.slotIdx : -1;
}

/** Alle Creatures, die der Gegner kontrolliert und die man holen kann. */
/**
 * ★ INFIGHTING (`geist` = dieser Spirit, nur unter Infighting): kein Kontrollwechsel — der Effekt bewegt nur eine ANDERE Creature des eigenen Kontrolleurs in eine freie Support Zone des Wirtshelden
 * (Spielgestalter-Entscheidung 4.12.2026). Creatures, die schon in den Zonen dieses Helden stehen, sind kein legales Ziel; ohne Ziel oder freie Zone ist der Spirit kein legales Ziel.
 */
function imWirtsheld(engine, geist, inst) {
  return inst.heroIdx === geist.heroIdx && engine.physicalSide(inst) === engine.physicalSide(geist);
}

function beute(engine, pi, geist = null) {
  const oppIdx = geist ? pi : engine.opponentOf(pi);
  const out = [];
  for (const inst of (engine.cardInstances || [])) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if ((inst.controller ?? inst.owner) !== oppIdx) continue;
    if (geist && (inst.id === geist.id || imWirtsheld(engine, geist, inst))) continue;
    const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    if (engine.isOmniImmune(inst, pi)) continue;      // Kardinalbestien (Golden Wings: nur gegen den Gegner, W17b)
    if (!geist && engine.controlIsLocked(inst)) continue;       // Als Ruling (Al 26.10.): „Control of this Creature cannot change" (Creepy Villager) — nicht waehlbar (Infighting: kein Kontrollwechsel)
    out.push(inst);
  }
  return out;
}

/** Infighting (`infighting.js`): darf `k` (andere Creature des Kontrolleurs) gewaehlt werden — nicht schon im Wirtshelden, und eine freie Zone fuer sie ist da. */
function infightingZiel(engine, geist, k) {
  return !imWirtsheld(engine, geist, k) && freieZoneAmWirt(engine, geist, k) >= 0;
}

module.exports = {
  infightingZiel,
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    projectile: { emoji: '💘', duration: 520 },
    stagger: 110, flightMs: 330,
    impact: { type: 'love_burst' }, impactMs: 260,
  },

  activeIn: ['support'],
  creatureEffect: true,
  requiresTarget: true,   // Zielwahl-Effekt („choose a Creature your opponent controls"): Blinded sperrt ihn (siehe _hooks.js / getActivatableCreatures)
  // Holt Ziele auf die eigene Seite — dieselbe Marke, die Boris & Co.
  // lesen.
  takesControlOfTargets: true,

  cpuMeta: { dealsDamage: false },

  /** ① „can only be summoned by a Hero equipped with …\" */
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return true;
    return hatBogen(engine, heldSeite(gs, pi, heroIdx), heroIdx);   // N3-03 (W24): Brettseite des uebernommenen Helden
  },

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    return beute(engine, ctx.cardOwner, ctx._infighting ? ctx.card : null).some(t => freieZoneAmWirt(engine, ctx.card, t) >= 0);   // kein Platz → nicht aktivierbar (W63a: frei oder — Alice — geteilt, je Beute)
  },

  /** ② Stufe 1: nur waehlen. */
  async prepareCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const kandidaten = beute(engine, pi, ctx._infighting ? ctx.card : null).filter(t => freieZoneAmWirt(engine, ctx.card, t) >= 0);   // W63a: nur Beute mit Platz (frei oder geteilt)
    if (kandidaten.length === 0) return null;

    const ziele = kandidaten.map(inst => ({
      id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`,
      type: 'equip', owner: inst.owner, heroIdx: inst.heroIdx,
      slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst,
    }));
    const wahl = await engine.promptEffectTarget(pi, ziele, {
      title: CARD_NAME,
      description: "Choose a Creature your opponent controls. It joins this Hero's Support Zones for good.",
      confirmLabel: '💘 Charm it',
      confirmClass: 'btn-info',
      cancellable: true,
      previewCardName: CARD_NAME,
      // KEIN `autoConfirm` (Als Befund 5.9.): erst anklicken, dann
      // bestaetigen — wie bei Cosmic Skeleton und Coreling. Ein
      // Fehlklick soll sich zuruecknehmen lassen.
      maxTotal: 1, minRequired: 1,
    });
    if (!wahl || wahl.length === 0) return null;
    const gewaehlt = ziele.find(z => z.id === wahl[0])?.cardInstance;
    return gewaehlt ? { instId: gewaehlt.id } : null;
  },

  /** ② Stufe 2: wirken. */
  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    // Plan aus Stufe 1 oder — wenn ohne Vorlauf gerufen — jetzt fragen.
    let ziel = null;
    if (ctx.plan?.instId) {
      ziel = engine.cardInstances.find(c => c.id === ctx.plan.instId);
    } else {
      const plan = await module.exports.prepareCreatureEffect(ctx);
      if (!plan) return false;
      ziel = engine.cardInstances.find(c => c.id === plan.instId);
    }
    // Besiegt, aber nicht negiert (Queen of Kings [B] gegen Rolling Boulder): der Effekt wirkt am Wirt von eben, die tote Instanz kennt ihren Platz nicht mehr.
    const spirit = ctx.card.zone === 'support' ? ctx.card : Object.assign(Object.create(ctx.card), { zone: 'support', heroIdx: ctx.cardHeroIdx, zoneSlot: -1 });
    if (!ziel || ziel.zone !== 'support') return false;
    if (!ctx._infighting && (ziel.controller ?? ziel.owner) === pi) return false;   // schon meins (Infighting: gerade die eigene Creature wird bewegt)

    if (freieZoneAmWirt(engine, spirit, ziel) < 0) return false;
    const slot = await engine.beschwoerPlatzWaehlen(spirit.controller ?? spirit.owner, ziel.name, { seite: engine.physicalSide(spirit), heroIdx: spirit.heroIdx, namedHeroesOnly: true }, CARD_NAME);
    if (slot < 0) return false;

    // Herzpfeil vom Spirit zum Ziel. Das Emoji 💘 zeigt von Haus aus
    // nach oben rechts, liest sich also bei kleiner Groesse wie eine
    // Kugel — deshalb GROSS, mit rosa Schein und `baseAngle: -45`,
    // damit die Pfeilspitze in die Flugrichtung zeigt (Als Befund
    // 5.9., dieselbe Rechnung wie bei den Messern in v729).
    engine._broadcastEvent('play_projectile_animation', {
      sourceOwner: spirit.owner, sourceHeroIdx: spirit.heroIdx, sourceZoneSlot: spirit.zoneSlot,
      targetOwner: ziel.owner, targetHeroIdx: ziel.heroIdx, targetZoneSlot: ziel.zoneSlot,
      emoji: '💘',
      emojiStyle: { fontSize: 44, filter: 'drop-shadow(0 0 8px #ff6ec7) drop-shadow(0 0 3px #fff)' },
      baseAngle: -45,
      duration: 520,
    });
    await engine._delay(480);

    // Einschlag: Herzchen um das Ziel — derselbe Auftritt wie bei
    // Love Shot.
    engine._broadcastEvent('play_zone_animation', {
      type: 'love_burst', owner: ziel.owner,
      heroIdx: ziel.heroIdx, zoneSlot: ziel.zoneSlot,
    });
    await engine._delay(360);

    // Styx 28.9.: in die Zone des Wirts auf der Brettseite; liegt die auf
    // der Gegenseite, kontrolliert `pi` die Beute seitenfremd.
    const seite = engine.physicalSide(spirit);
    const res = await engine.actionTransferCreature(ziel, seite, spirit.heroIdx, slot, {
      sourceName: CARD_NAME,
      ...(seite !== pi ? { controller: pi } : {}),
    });
    if (res?.success === false) return false;

    engine.sync();
    return true;
  },
};
