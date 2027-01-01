'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Zombified Assault"  (v1292)
//  Spell (Reaction) — Decay Magic Lv2
//
//  "Immediately play this card when one or more of your Creatures are
//   defeated by your opponent's Attack or Spell. Choose one of those
//   Creatures and revive it with full HP. This still counts as the
//   Creature being defeated, but not as it being summoned again. After
//   that, deal damage equal to 50 times the revived Creature's level to
//   the attacking Hero."
//
//  Fenster: `isCreaturesDefeatedReaction` — das SAMMEL-Fenster (v1292).
//  Es liefert alle Opfer EINES Vorgangs (Flaechenschlag, Zerstoerung)
//  auf einmal, damit „choose one of those" moeglich ist. Caster, Kosten,
//  Flug in die Ablage und Auftritt macht die Engine.
//
//  Rulings (Al, 23.9.):
//   • Auch ein Besiegen OHNE Schaden zaehlt („defeat it", Goldify).
//   • Zone: die alte. Ist sie belegt → automatisch eine andere freie
//     Zone DESSELBEN Helden. Geht das nicht → der Spieler waehlt eine
//     andere eigene freie Zone. Geht auch das nicht → der Spell fizzelt.
//
//  „Attack or Spell": Schadenstyp `attack` / `*_spell`, oder die Quelle
//  ist eine Attack-/Spell-Karte (Zerstoerungen tragen keinen Typ).
//  Status-Ticks zaehlen nicht, auch wenn ein Spell den Status gesetzt hat.
//
//  Wiederbelebung: `engine.summonFromDiscard({ mode: 'revive' })` — keine
//  On-Summon-Hooks, kein „summoned"-Log, volle HP (frische Instanz).
//  Der Schaden ist Decay-Magic-Schaden des Wirkers; hat eine Creature
//  den Spell gewirkt (Demon's Gate), trifft er sie — dieselbe Routung
//  wie Spiky Armor / Fireshield.
// ═══════════════════════════════════════════
const { hasCardType, isCreatureSource, resolveSourceCreature } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Zombified Assault';
const SCHADEN_JE_LEVEL = 50;
const STATUS_TYPEN = new Set(['status', 'poison', 'burn', 'fire', 'recoil']);

function quellSeite(src) {
  const s = src?.controller ?? src?.owner;
  return typeof s === 'number' ? s : -1;
}

/** „by your opponent's Attack or Spell" */
function durchGegnerAttackOderSpell(engine, pi, d) {
  const seite = quellSeite(d.source);
  if (seite < 0 || seite === pi) return false;
  if (d.type && STATUS_TYPEN.has(d.type)) return false;
  if (d.type === 'attack' || (typeof d.type === 'string' && d.type.includes('spell'))) return true;
  const cd = d.source?.name ? engine._getCardDB()[d.source.name] : null;
  if (!!cd && (cd.cardType === 'Spell' || cd.cardType === 'Attack')) return true;
  // W32a (Al, 22.10.2026): auch ein Besiegen ohne Schaden durch einen Effekt, der als Attack/Spell ZÄHLT (Kohta, Gegenstandseffekte).
  return require('./_hooks').quelleIstAttackOderSpell(engine, d.source, d.type);
}

/** Kann diese Karte ueberhaupt als Creature zurueck aufs Brett? */
function belebbar(engine, name) {
  const cd = engine._getCardDB()[name];
  if (!cd || !hasCardType(cd, 'Creature')) return false;   // Artifact Creatures zählen mit („one or more of your Creatures“): auf dem Brett waren sie welche
  // v1389: zentrale Sperre (Ifrit, Gigantisaur „cannot be revived").
  if (!engine.darfAusAblageAufsFeld(name)) return false;
  return true;
}

/**
 * Die waehlbaren Opfer: eigene, durch ein gegnerisches Attack/Spell
 * besiegt, und ihre Karte liegt noch in der Ablage ihres Besitzers
 * (nicht beansprucht, nicht schon per Extra Life zurueck, kein Token).
 * Gleichnamige Opfer zaehlen nur so oft, wie Kopien in der Ablage liegen.
 */
function kandidaten(engine, pi, defeated) {
  const vorrat = new Map();
  const out = [];
  for (const d of defeated) {
    if ((d.controller ?? d.owner) !== pi || d._zombieBelebt) continue;   // von der ersten Kopie schon wiederbelebt
    if (!durchGegnerAttackOderSpell(engine, pi, d)) continue;
    if (!belebbar(engine, d.name)) continue;
    const pileOwner = d.originalOwner ?? d.owner;
    const key = pileOwner + '|' + d.name;
    if (!vorrat.has(key)) {
      const pile = engine.gs.players[pileOwner]?.discardPile || [];
      vorrat.set(key, pile.filter(n => n === d.name).length);
    }
    if (vorrat.get(key) <= 0) continue;
    vorrat.set(key, vorrat.get(key) - 1);
    out.push({ ...d, pileOwner, _eintrag: d });
  }
  return out;
}

function zoneFrei(engine, pi, heroIdx, slot, name = null, sharer = pi) {
  const z = engine.gs.players[pi]?.supportZones?.[heroIdx]?.[slot];
  if (!Array.isArray(z)) return false;
  if (engine.isSupportZoneLocked(pi, heroIdx, { source: CARD_NAME, via: 'pick' })) return false;
  if (z.length === 0) return true;
  // W62a: mit Alice-Teilung gilt auch die Zone einer GLEICHNAMIGEN Creature (die alte Zone eines Stapels) als Landeplatz.
  return !!name && require('./_alice-shared').canShareInto(engine, sharer, heroIdx, slot, name, pi);
}

/**
 * Zielzone nach Als Ruling: alte Zone → andere freie Zone desselben
 * Helden (bei mehreren wählt der Spieler) → Wahl unter allen eigenen freien Zonen → null.
 */
async function zielZone(engine, pi, d) {
  // Die alte Zone gilt nur, wenn die Creature auf der EIGENEN Seite
  // stand (eine voruebergehend gestohlene lag beim Besitzer).
  const eigeneSeite = (d.owner ?? d.controller) === pi;
  // Kontrolle statt Seite (Styx 28.9.): stand sie ueber einem uebernommenen
  // Helden der Gegenspalte, den `pi` noch kontrolliert, gilt dessen Zone.
  const seite = d.owner ?? d.controller;
  const fremdHeld = !eigeneSeite && typeof seite === 'number' && d.heroIdx != null
    ? engine.gs.players[seite]?.heroes?.[d.heroIdx] : null;
  const altSeite = eigeneSeite ? pi
    : (fremdHeld?.name && engine.heroSideOf(seite, fremdHeld) === pi ? seite : null);
  if (altSeite != null && d.heroIdx != null && d.zoneSlot != null) {
    if (zoneFrei(engine, altSeite, d.heroIdx, d.zoneSlot, d.name, pi)) return { owner: altSeite, heroIdx: d.heroIdx, slotIdx: d.zoneSlot };
    const gleicherHeld = engine.beschwoerZonenFuer(pi, d.name, { seite: altSeite, heroIdx: d.heroIdx, namedHeroesOnly: true, source: CARD_NAME });   // W62a: + geteilte Zone (Alice)
    if (gleicherHeld.length) {
      const slotIdx = await engine.platzAmHeldWaehlen(pi, altSeite, d.heroIdx, gleicherHeld.map(z => z.slotIdx), d.name, CARD_NAME);
      return { owner: altSeite, heroIdx: d.heroIdx, slotIdx };
    }
  }
  // Kontrolle statt Seite (Styx 28.9.): Ausweichzonen = alle Helden, die `pi` kontrolliert.
  const alle = engine.beschwoerZonenFuer(pi, d.name, { nachKontrolle: true, source: CARD_NAME });   // W62a: + geteilte Zonen (Alice)
  if (alle.length === 0) return null;
  if (alle.length === 1) return { owner: alle[0].owner, heroIdx: alle[0].heroIdx, slotIdx: alle[0].slotIdx };
  const wahl = await engine.promptGeneric(pi, {
    type: 'zonePick', zones: alle,
    title: CARD_NAME, source: CARD_NAME,
    description: `${d.name}'s Support Zone is taken. Choose another free Support Zone to revive it in.`,
    cancellable: false, heroShortcut: false, previewCardName: d.name,
  });
  const z = alle.find(x => x.owner === (wahl?.owner ?? pi) && x.heroIdx === wahl?.heroIdx && x.slotIdx === wahl?.slotIdx) || alle[0];
  return { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx };
}

/** Welche der Kandidaten soll zurueck? (1 → ohne Frage) */
async function waehleOpfer(engine, pi, liste) {
  if (liste.length === 1) return liste[0];
  const heroes = engine.gs.players[pi]?.heroes || [];
  const antwort = await engine.promptGeneric(pi, {
    type: 'cardGallery',
    title: CARD_NAME, source: CARD_NAME,
    description: 'Choose one of your defeated Creatures to revive with full HP.',
    cards: liste.map((d, i) => ({
      name: d.name, source: String(i),
      label: heroes[d.heroIdx]?.name ? String(heroes[d.heroIdx].name).split(',')[0] : undefined,
    })),
    cancellable: false,
  });
  const i = Number(antwort?.source);
  return (Number.isInteger(i) && liste[i]) || liste.find(d => d.name === antwort?.cardName) || liste[0];
}

/** 50 × Level an den Angreifer — Held, oder die wirkende Creature. */
async function schlageZurueck(engine, pi, casterIdx, casterSeite, d, level) {
  const betrag = SCHADEN_JE_LEVEL * Math.max(0, level || 0);
  const quelle = engine._rewriteSourceForCreatureCaster(d.source);
  const seite = quellSeite(quelle);
  const spellQuelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx: typeof casterIdx === 'number' ? casterIdx : -1, heroOwner: casterSeite ?? pi };   // Brettseite des Wirkers (übernommener Held)
  if (betrag <= 0 || seite < 0) return { betrag: 0, ziel: null };

  if (isCreatureSource(engine, quelle)) {
    const rc = resolveSourceCreature(engine, quelle);
    if (!rc) return { betrag: 0, ziel: null };
    engine._broadcastEvent('play_zone_animation', {
      type: 'claw_maul', owner: engine.physicalSide(rc), heroIdx: rc.heroIdx, zoneSlot: rc.zoneSlot,
    });
    await engine._delay(260);
    await engine.actionDealCreatureDamage(spellQuelle, rc, betrag, 'decay_spell', { sourceOwner: pi });
    return { betrag, ziel: rc.name };
  }
  const hi = quelle?.heroIdx ?? -1;
  // R02-20: `heroIdx` gilt fuer die Heldenreihe von `heroOwner` (geliehener Held:
  // Kontrolleur != Brettseite).
  const heldSeite = quelle?.heroOwner ?? seite;
  const held = engine.gs.players[heldSeite]?.heroes?.[hi];
  if (!held?.name || held.hp <= 0) return { betrag: 0, ziel: null };
  engine._broadcastEvent('play_zone_animation', { type: 'claw_maul', owner: heldSeite, heroIdx: hi, zoneSlot: -1 });
  await engine._delay(260);
  // Vergeltung: der Angreifer ist das einzige Ziel — Submerged/Stealth & Co. schuetzen nicht (Als Ruling 9.10.).
  await engine.actionDealDamage(spellQuelle, held, betrag, 'decay_spell', { festesZiel: true });
  return { betrag, ziel: held.name };
}

module.exports = {
  blockedByPileLock: true,   // Knight of Kings [B]: aus Deck/Ablage kommt nichts → unspielbar statt wirkungslos
  activeIn: ['hand'],
  // KEIN `isReaction` — das Flag ohne `reactionCondition` meldet die Karte
  // im generischen Kettenfenster bei jedem Kartenspiel (v830). Das
  // Sammel-Fenster braucht nur das Flag darunter.
  isCreaturesDefeatedReaction: true,

  creaturesDefeatedCondition(gs, pi, engine, defeated) {
    return kandidaten(engine, pi, defeated).length > 0;
  },

  async creaturesDefeatedResolve(engine, pi, defeated, { casterIdx, casterSeite } = {}) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    const liste = kandidaten(engine, pi, defeated);
    if (liste.length === 0) {
      engine.log('zombified_assault_fizzle', { player: ps?.username, reason: 'no_creature' });
      return;
    }
    const d = await waehleOpfer(engine, pi, liste);
    const zone = await zielZone(engine, pi, d);
    if (!zone) {
      engine.log('zombified_assault_fizzle', { player: ps?.username, reason: 'no_zone', card: d.name });
      engine.sync();
      return;
    }
    const inst = (await engine.summonFromDiscard(pi, d.pileOwner, d.name, zone.heroIdx, zone.slotIdx, {
      mode: 'revive', source: CARD_NAME, vorAnim: { type: 'undead_revival', ms: 760 }, last: true,
      heldSeite: zone.owner ?? pi,   // Kontrolle statt Seite (Styx 28.9.)
    }))?.inst || null;
    if (!inst) {
      engine.log('zombified_assault_fizzle', { player: ps?.username, reason: 'revive_failed', card: d.name });
      engine.sync();
      return;
    }
    if (d._eintrag) d._eintrag._zombieBelebt = true;
    if (d.turnPlayed != null) inst.turnPlayed = d.turnPlayed;   // „not as it being summoned again": sie gilt weiter als seit damals auf dem Brett (Wall Breaker General Ralzish …)
    await engine._delay(250);
    const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
    const level = cd?.level == null ? 0 : engine.kreaturLevelJetzt(inst); // stufe-ok: hat sie überhaupt eine Stufe?
    const treffer = await schlageZurueck(engine, pi, casterIdx, casterSeite, d, level);
    engine.log('zombified_assault', {
      player: ps?.username, card: inst.name, level,
      damage: treffer.betrag, target: treffer.ziel,
    });
    engine.sync();
  },

  // CPU: die Karte ist reiner Gewinn — immer spielen; bei der Wahl das
  // hoechste Level (mehr Schaden, meist auch die wertvollste Creature).
  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic') return undefined;
    if (payload?.type === 'confirm') return { confirmed: true };
    if (payload?.type === 'cardGallery' && payload?.title === CARD_NAME) {
      const db = engine._getCardDB();
      let best = null;
      for (const e of payload.cards || []) {
        const lv = db[e.name] ? engine.aktuelleStufe(db[e.name], engine._cpuPlayerIdx, { pileSide: 'discard' }) : 0;   // aktuelle Stufe in der Ablage (Lethe-Stempel …)
        if (!best || lv > best.lv) best = { lv, e };
      }
      return best ? { cardName: best.e.name, source: best.e.source } : undefined;
    }
    if (payload?.type === 'zonePick' && payload?.title === CARD_NAME) {
      const z = (payload.zones || [])[0];
      return z ? { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx } : undefined;   // Kontrolle statt Seite (Styx 28.9.)
    }
    return undefined;
  },

  // Testschnittstelle der Prueflaeufe (reine Helfer, kein Zustand).
  _test: { kandidaten, durchGegnerAttackOderSpell },
};
