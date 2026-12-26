// ═══════════════════════════════════════════
//  CARD EFFECT: "Formikael, the Mut-Ant King"
//  Hero — keine gedruckten Abilities, HP oder ATK · PP MBS1, Mut-Ants
//
//  „This cannot be one of your starting Heroes. You may sacrifice a "Mut-Ant King's Egg" you control with one or more
//   Incubation Counters on it to place this card on top of an undefeated Hero you control, replacing it with this one.
//   If you do, move all Incubation Counters from the sacrificed Creature onto this Hero. Then, for every 4 Incubation
//   Counters placed this way, you may immediately place a "Mut-Ant" Creature from your deck into one of this Hero's free
//   Support Zones. This Hero's current and max HP are increased by 50 times the number of Incubation Counters placed
//   onto it. Any damage your "Mut-Ant" Creatures deal is increased by 10 times the number of Incubation Counters on this Hero."
//
//  ── RULINGS (Spielgestalter 24.12.2026) ──────────────────────
//  • Formikael wird als FORM gelegt (wie Gabby Zombie / Tri Ad): kein Aufstieg, kein Zugende, keine Aktion. Der Wirt
//    bleibt darunter liegen; Formikael wird nie wieder heruntergenommen (`permanentHeroForm`).
//  • Er erbt Abilities, HP und ATK (sein Blatt hat keine) und überschreibt sonst ALLES: was nur der Wirt halten konnte,
//    wird gelöscht (Puppet-Tokens ganz aus dem Spiel; verdeckte Surprises eines Bakhm; Abilities in Support Zones ohne
//    Xalibur; „You can only equip this to X"-Karten; Tushus Scroll Tokens; an ??? / Tempeluna angelegte Heroes; bei
//    Darion alle Artifacts eines Stapels außer dem untersten) und heldeneigene Counter und gewonnene Effekte.
//    Normale Equips, Attachments, Support-Creatures, die Surprise in der Surprise Zone und Status bleiben.
//  • HP-Bonus einmalig beim Legen; der Schadensbonus folgt den Countern (ruht bei Frost/Betäubung/Negation und Tod).
//  • Royal Guard kann nicht offen platziert werden (Surprise-Creature, wie Pure Advantage Camel).
// ═══════════════════════════════════════════

'use strict';

const { schadenKommt } = require('./_hooks');
const shared = require('./_mut-ant-shared');

const CARD_NAME = shared.KING;
const JE_BRUT_HP = 50;
const JE_BRUT_SCHADEN = 10;
const JE_PLATZ = 4;
const KUGEL_MS = 700;
const GEBURT_MS = 1750;
const HELDEN_ZAEHLER = ['_evolutionCounters', '_changeCounters', '_luckCounter', '_timeCounters', '_preyCounters', '_investCounters',
  '_divinityCounters', 'deepseaCounters', '_moniaLadungen', '_pseudoniaAbsorbiert', '_nightGewonnen'];

const schluessel = (hs, heroIdx) => `${hs}-${heroIdx}`;

/** Ein unbesiegter Hero unter der Kontrolle von `pi`, der noch nicht Formikael ist. */
function wirtTauglich(engine, pi, hs, heroIdx) {
  const hero = engine.gs.players[hs]?.heroes?.[heroIdx];
  return !!hero?.name && hero.hp > 0 && hero.name !== CARD_NAME && engine.heroSideOf(hs, hero) === pi;
}

const tauglicheEier = (engine, pi) => shared.eier(engine, pi).filter(e => shared.brut(e) >= 1);

/** Braucht die Karte ausdrücklich einen bestimmten Hero (Crusader → Cecilia, „Idej" Hero)? Formikael erfüllt das nicht. */
function nurDemWirt(cd) {
  const m = String(cd?.effect || '').match(/(?:can only (?:be (?:attached|equipped)|equip this (?:card|artifact))) to (?:an? )?"([^"]+)"/i);
  return !!m && !CARD_NAME.includes(m[1]);
}

async function loeschen(engine, inst, pi) {
  const seite = engine.physicalSide(inst);
  const besitzer = inst.originalOwner ?? inst.owner;
  engine._broadcastEvent('play_pile_transfer', {
    owner: seite, cardName: inst.name, from: 'support', to: 'deleted', fromHeroIdx: inst.heroIdx, fromSlotIdx: inst.zoneSlot,
    ...(besitzer !== seite ? { fromOwner: seite, toOwner: besitzer } : {}),
  });
  await engine.actionMoveCard(inst, 'deleted', -1, -1, {
    ignoreGateShield: true, _ignoreCharmSchutz: true, ohneNiederlage: true,
    source: CARD_NAME, sourceName: CARD_NAME, sourceOwner: pi,
  });
  engine.sync();
  await engine._delay(180);
}

/** Alles entfernen, was nur der Wirt halten konnte (s. Kopf). */
async function bereinigeWirt(engine, pi, hs, heroIdx) {
  const gs = engine.gs;
  const hero = gs.players[hs]?.heroes?.[heroIdx];
  if (!hero) return 0;

  // Gewonnene Effekte, die aus dem Wirt selbst stammen (Pseudonia, Night): samt Träger-Instanzen entfernen.
  const eigene = [...(hero._pseudoniaAbsorbiert || []), ...(hero._nightGewonnen || [])];
  if (eigene.length) {
    hero.gainedEffectNames = (hero.gainedEffectNames || []).filter(n => !eigene.includes(n));
    for (const c of engine.cardInstances.filter(c => c.counters?._gainedEffectOnly && c.counters._gainedEffectFor === heroIdx
      && engine.physicalSide(c) === hs && eigene.includes(c.name))) engine._untrackCard(c.id);
    engine._clearHeroScriptCache(hero);
  }
  for (const feld of HELDEN_ZAEHLER) delete hero[feld];

  const { isPuppetToken, purgePuppetCountersIfOrphaned } = require('./_puppets-shared');
  const cardDB = engine._getCardDB();
  const liste = () => engine.cardInstances.filter(c => c.zone === 'support' && c.zoneSlot >= 0 && c.heroIdx === heroIdx
    && engine.physicalSide(c) === hs);
  let weg = 0;
  for (const inst of liste()) {
    if (inst.counters?.immovable) continue;
    const cd = cardDB[inst.name];
    if (isPuppetToken(inst.name)) {   // „komplett aus dem Spiel"
      engine._removeCardFromState(inst);
      engine._untrackCard(inst.id);
      weg++;
      continue;
    }
    const abilityOhneErlaubnis = engine.istAbilityImSupport(inst) && !engine.heroAcceptsAbilitiesInSupport(hs, heroIdx);
    if (inst.faceDown || inst.counters?._scrollToken || String(cd?.cardType || '').split('/').includes('Hero')
        || abilityOhneErlaubnis || nurDemWirt(cd)) {
      await loeschen(engine, inst, pi);
      weg++;
    }
  }
  // Darion: ohne ihn hält jeder Platz nur noch EIN Artifact (das unterste bleibt).
  const jePlatz = new Map();
  for (const inst of liste()) {
    const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
    if (!String(cd?.cardType || '').split('/').includes('Artifact')) continue;
    if (!jePlatz.has(inst.zoneSlot)) jePlatz.set(inst.zoneSlot, []);
    jePlatz.get(inst.zoneSlot).push(inst);
  }
  for (const [slot, insts] of jePlatz) {
    if (insts.length < 2) continue;
    const namen = gs.players[hs].supportZones[heroIdx][slot] || [];
    const unterste = insts.find(i => i.name === namen[0]) || insts[0];
    for (const inst of insts) {
      if (inst === unterste) continue;
      await loeschen(engine, inst, pi);
      weg++;
    }
  }
  purgePuppetCountersIfOrphaned(engine, pi);
  engine.sync();
  return weg;
}

/** „Mut-Ant" Creatures im Deck, die in eine freie Zone dieses Helden platziert werden dürfen. */
function platzierbar(engine, pi, hs, heroIdx) {
  const ps = engine.gs.players[pi];
  const zonen = (name) => engine.beschwoerZonenFuer(pi, name, { heroIdx, platzAus: 'deck', ...(hs !== pi ? { seite: hs } : {}) });
  return [...new Set(ps?.mainDeck || [])].sort((a, b) => a.localeCompare(b))   // nie in Deckreihenfolge zeigen (nach einem Abbruch wird nicht gemischt)
    .filter(n => shared.istMutAntKreatur(engine, n))
    .map(name => ({ name, zonen: zonen(name), count: ps.mainDeck.filter(x => x === name).length }))
    .filter(e => e.zonen.length);
}

async function platziere(engine, pi, hs, heroIdx, anzahl) {
  const { pickZone } = require('./_of-kings-shared');
  for (let k = 0; k < anzahl; k++) {
    const wahl = platzierbar(engine, pi, hs, heroIdx);
    if (!wahl.length) return;
    const picked = await engine.promptGeneric(pi, {
      type: 'cardGallery', title: CARD_NAME,
      description: `Place a "Mut-Ant" Creature from your deck (${k + 1} of ${anzahl}).`,
      cards: wahl.map(e => ({ name: e.name, source: 'deck', count: e.count })),
      confirmLabel: '🐜 Place!', cancellable: true,
    });
    const gewaehlt = wahl.find(e => e.name === picked?.cardName);
    if (!gewaehlt) return;
    const zone = await pickZone(engine, pi, gewaehlt.zonen.map(z => (hs !== pi ? { ...z, owner: hs } : z)),
      CARD_NAME, `Place ${gewaehlt.name} into which Support Zone?`);
    if (!zone) return;
    await engine.heldPlatziert(hs, zone.heroIdx, () => engine.summonFromDeck(pi, gewaehlt.name, zone.heroIdx, zone.slotIdx, {
      mode: 'place', source: CARD_NAME, ...(hs !== pi ? { heldSeite: hs } : {}),
    }));
    engine.sync();
    await engine._delay(400);
  }
}

/** Ist `quelle` eine „Mut-Ant" Creature von `pi`? */
function eigeneMutAntQuelle(engine, quelle, pi) {
  return !!quelle && (quelle.controller ?? quelle.owner) === pi && shared.istMutAntKreatur(engine, quelle.name);
}

function schadensBonus(ctx) {
  const hero = ctx._engine.gs.players[ctx.cardHeroOwner ?? ctx.cardOwner]?.heroes?.[ctx.cardHeroIdx];
  return JE_BRUT_SCHADEN * shared.brut(hero);
}

module.exports = {
  activeIn: ['hero'],

  // Form auf jeden eigenen Hero (kein Basis-Hero im Text).
  plainHeroForm: true,
  formeAufJedenHelden: true,
  permanentHeroForm: true,
  ascensionConditionLive: true,

  /** Vorschau in Zielwahlen (`engine.estimateDamage`). */
  estimateCreatureDamageFlach(engine, inst, quelle) {
    const seite = engine.physicalSide(inst), hero = engine.gs.players[seite]?.heroes?.[inst.heroIdx];
    return hero?.name && eigeneMutAntQuelle(engine, quelle, engine.kontrolleurVonHeld(seite, inst.heroIdx)) ? JE_BRUT_SCHADEN * shared.brut(hero) : 0;
  },
  ascensionConditionUnskippable: true,
  cpuSpieltForm: true,

  puzzleCounters: [{ key: '_incubationCounters', label: 'Incubation Counters', icon: '🥚', max: 20 }],

  ascensionCondition(gs, pi, heroIdx, engine, heroOwner) {
    const hs = heroOwner ?? pi;
    return wirtTauglich(engine, pi, hs, heroIdx) && tauglicheEier(engine, pi).length > 0;
  },

  /** Opfert das Ei (vor dem Austausch: scheitert es, passiert nichts). */
  async chooseAscensionCost(engine, pi, heroIdx, hs = pi) {
    const eier = tauglicheEier(engine, pi);
    if (!eier.length || !wirtTauglich(engine, pi, hs, heroIdx)) return null;
    let ei = eier[0];
    if (eier.length > 1) {
      const { pickZone } = require('./_of-kings-shared');
      const zone = await pickZone(engine, pi, eier.map(e => ({ heroIdx: e.heroIdx, slotIdx: e.zoneSlot, owner: engine.physicalSide(e), id: e.id })),
        CARD_NAME, `Sacrifice which ${shared.EGG}?`);
      if (!zone) return null;
      ei = eier.find(e => e.heroIdx === zone.heroIdx && e.zoneSlot === zone.slotIdx && engine.physicalSide(e) === (zone.owner ?? pi)) || ei;
    }
    const wahl = { n: shared.brut(ei), platz: shared.kartenPlatz(engine, ei) };
    ei._opferErlaubt = true;
    const geopfert = await engine.opfereKreatur(ei, { name: CARD_NAME, owner: pi, heroIdx }, { animation: false });
    delete ei._opferErlaubt;
    if (!geopfert) return null;
    (engine.gs._mutAntGeburt || (engine.gs._mutAntGeburt = {}))[schluessel(hs, heroIdx)] = wahl;
    return wahl;
  },

  /** Statt des Aufstiegs-Lichts: der Wirt platzt, der König steigt heraus (app-fx-145.jsx). */
  async formWechselBild(engine, { owner, heroIdx, oldHero }) {
    const g = engine.gs._mutAntGeburt?.[schluessel(owner, heroIdx)];
    // Erst wandern die Brutmarker aus dem Ei in den Wirt, dann platzt er (Zonen-Effekt am Helden; `oldHero`/`newHero` für die Figuren).
    if (g?.platz) {
      shared.bild(engine, 'mut_kugeln', g.platz, [{ owner, heroIdx, zoneSlot: -1 }]);
      await engine._delay(KUGEL_MS);
    }
    engine._broadcastEvent('play_zone_animation', { type: 'mut_geburt', owner, heroIdx, zoneSlot: -1, oldHero, newHero: CARD_NAME, duration: 2000 });
    await engine._delay(GEBURT_MS);
  },

  async onPlainFormPlaced(engine, pi, heroIdx, hs = pi) {
    const g = engine.gs._mutAntGeburt?.[schluessel(hs, heroIdx)];
    if (engine.gs._mutAntGeburt) delete engine.gs._mutAntGeburt[schluessel(hs, heroIdx)];
    const hero = engine.gs.players[hs]?.heroes?.[heroIdx];
    if (!hero || hero.name !== CARD_NAME) return;
    await bereinigeWirt(engine, pi, hs, heroIdx);
    const n = g?.n || 0;
    hero._incubationCounters = n;
    engine.log('mut_ant_king', { player: engine.gs.players[pi]?.username, counters: n });
    // HP ZUERST: die Platzier-Abfragen warten auf den Spieler, der König soll dabei schon seine vollen HP zeigen (und haben).
    if (n > 0 && hero.hp > 0) engine.increaseMaxHp(hero, JE_BRUT_HP * n, { sourceOwner: pi });
    engine.sync();
    await platziere(engine, pi, hs, heroIdx, Math.floor(n / JE_PLATZ));
    engine.sync();
    await engine._delay(300);
  },

  hooks: {
    beforeDamage: (ctx) => {
      const bonus = schadensBonus(ctx);
      if (!bonus || ctx.cannotBeIncreased || !schadenKommt(ctx)) return;
      if (eigeneMutAntQuelle(ctx._engine, ctx.source, ctx.cardOwner)) ctx.modifyAmount(bonus);
    },
    beforeCreatureDamageBatch: (ctx) => {
      const bonus = schadensBonus(ctx);
      if (!bonus) return;
      for (const e of ctx.entries || []) {
        if (e.cancelled || e.cannotBeIncreased || e.kettenFolge || !schadenKommt(e)) continue;
        if (eigeneMutAntQuelle(ctx._engine, e.source, ctx.cardOwner)) e.modifyAmount(bonus);
      }
    },
  },

  /** CPU-Wirtwahl: viel Platz für die Mitbringsel, dann viele HP. */
  cpuWirtWert(engine, pi, heroIdx) {
    const frei = (engine.gs.players[pi]?.supportZones?.[heroIdx] || []).filter(z => !(z || []).length).length;
    return frei * 10000 + (engine.gs.players[pi]?.heroes?.[heroIdx]?.hp || 0);
  },

  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic' || !payload) return undefined;
    if (payload.title !== CARD_NAME) return undefined;
    return require('./_of-kings-shared').ofKingsCpuAnswer(engine, kind, payload);
  },

  _test: { bereinigeWirt, nurDemWirt, platzierbar, JE_BRUT_HP, JE_BRUT_SCHADEN },
};
