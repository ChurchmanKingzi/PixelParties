// ═══════════════════════════════════════════
//  CARD EFFECT: "Echo, Child of the Salt Dunes"
//  Hero · 350 HP · 40 ATK · Adventurousness / Summoning Magic · Archetyp "Salt" · PP MBS1
//
//  "Any damage this Hero takes is reduced by 40. Once per turn, during your turn, when a Creature
//   either player controls takes damage and is not defeated by it, you may immediately summon a copy
//   of that Creature from outside the game as an additional Action with this Hero, if possible, but
//   negate its effects for the rest of the turn."
//
//  ── Schadensminderung (passiv) ──
//  ALLER Schaden, den DIESER Held erleidet (jede Quelle, die durch `actionDealDamage` läuft — Attacks,
//  Spells, Burn, Poison, Flächenschaden …), sinkt um 40, auf mindestens 0: `beforeDamage` mit
//  `ctx.modifyAmount(-40)` (Muster Tempeste; „Punkt vor Strich" in der Projektion, eine
//  `cannotBeReduced`-Sperre — Ida, True Damage, Tempeste selbst — bleibt stärker). Das Ereignis
//  `play_echo_dampen` (public/app-fx-100.jsx) zeigt dabei einen kurzen, abklingenden Schallring am Helden.
//
//  ── Beschwören von außerhalb des Spiels ──
//  Auslöser: `afterCreatureDamageBatch` (global für Echo, wie bei Devlin/Salt Ray), nur wenn
//    · der Zug des KONTROLLEURS läuft (`gs.activePlayer === pi`),
//    · Echos Effekt noch nicht in diesem Zug genutzt wurde (`gs.hoptUsed`, je Spieler),
//    · die Creature (egal wessen Seite) im Batch Schaden bekam (> 0) und noch lebt.
//  Wie Salt Ray läuft die Wirkung AUFGESCHOBEN (`_deferredReactionSummons`), erst nach dem ganzen Treffer.
//  „may": abbrechbare Galerie (Namen der überlebenden Treffer-Creatures, nur beschwörbare); Abbruch = nicht
//  beschwören UND nicht verbraucht (die Rundengrenze zählt erst bei erfolgter Beschwörung). Gibt es keine
//  beschwörbare Creature („if possible": Echo lebt, kann beschwören — nicht Frozen/Stunned …, Levelvoraussetzung,
//  freie Zone IHRER Spalte, keine Beschwörungssperre, keine Artifact Creature / Token), passiert nichts, keine Abfrage.
//  Die Kopie ist eine ECHTE Beschwörung als Zusatzaktion durch Echo (`summonCreatureWithHooks`, `alsZusatzaktion`,
//  Kosten/Bedingungen über `_beschwoerungKostenVorAuftritt` wie jeder Pile-Weg, nur ohne Stapel: die Karte kommt von
//  „außerhalb des Spiels", Vorbild Omikron). Ihre Effekte sind VOR dem Einsatz-Effekt negiert (`_vorHooks`, Muster
//  Soul Shard Ka) bis zum Ende dieses Zuges (läuft zu Beginn des Zuges des Gegners ab).
//  Animation `play_echo_summon` (public/app-fx-100.jsx): ein Schallring geht von der getroffenen Creature aus, ein
//  Wellenzug wandert zur freien Zone, dort hallt es nach — bei `ECHO_NACH_MS` landet die Kopie.
//
//  ── CPU ──
//  Spielgestalter 18.12.2026: Echos Zonen sind die einzigen, in die Salty Wastes ihre Lv2/3-Creatures beschwören kann (nur Echo hat
//  Summoning Magic), und Kopien landen immer bei Echo. Darum die höchststufige Kopie (dann die HP-stärkste); eine Kopie UNTER Echos
//  Summoning-Magic-Level (z. B. Rap Harpyformer, den The Salt Dunes angeschlagen hat) nur, wenn danach noch genug Zonen frei bleiben:
//  zwei als Reserve für höherstufige Creatures und Kopien plus je eine für jede Hand-Creature, die nur Echo beschwören kann, und eine
//  weitere, solange noch so eine Creature im Deck liegt (`cpuKopieLohnt`) — praktisch also nur, wenn dem Deck die Salt-Creatures ausgehen.
//  Die Galerie trägt `_cpuKarteEntscheidet`: diese Antwort gilt auch gegen den MCTS-Plan (die Rollouts sehen die Zonen-Ökonomie nicht).
// ═══════════════════════════════════════════

const { eligibleSummonZones } = require('./_summon-eligibility');
const { loadCardEffect } = require('./_loader');
const { hasCardType, isArtifactCreature, isOwnSideSummonableCreature } = require('./_hooks');
const { heldenSperreFrei, heldenSperreSetzen } = require('./_hero-hopt-shared');   // „once per turn" gilt je Spieler, auch mit zwei Trägern des Effekts (Als Ruling 22.9.)

const { heldenEffektWirkt } = require('./_gained-effects-shared');
const CARD_NAME = 'Echo, Child of the Salt Dunes';
const REDUKTION = 40;
const ANIM_MS = 1300;          // = GESAMT_MS in public/app-fx-100.jsx
const ECHO_NACH_MS = 800;      // = ECHO_MS dort: der Schallzug erreicht die Zone, die Kopie landet


const seite = (engine, inst) => (typeof engine.physicalSide === 'function' ? engine.physicalSide(inst) : inst.owner);

/** Zonen, in die Echo (Spalte `heroIdx` auf Brettseite `feld`) die Kopie beschwören darf. */
function zonenFuer(engine, pi, feld, heroIdx, name) {
  return eligibleSummonZones(engine, pi, name, { nachKontrolle: true, alsAktion: true, quelle: 'kopie' })
    .filter(z => z.owner === feld && z.heroIdx === heroIdx);
}

/** Beschwörbare Kopien: eine Karte je Name, überlebende getroffene Creatures. */
function kopienAngebot(engine, pi, feld, heroIdx, treffer) {
  const db = engine._getCardDB();
  const seen = new Set();
  const out = [];
  for (const inst of treffer) {
    const name = inst.name;
    if (seen.has(name)) continue;
    const cd = db[name];
    if (!cd || !hasCardType(cd, 'Creature') || hasCardType(cd, 'Token') || cd.subtype === 'Token') continue;
    if (isArtifactCreature(cd) || !isOwnSideSummonableCreature(cd, name)) continue;
    if (loadCardEffect(name)?.summonOnlyViaOwnEffect || loadCardEffect(name)?.summonOnlyFromHand) continue;   // eine Kopie von außerhalb kann beides nicht
    if (!engine.isCreatureSummonable(name, feld, heroIdx, { beschwoerer: pi })) continue;
    if (zonenFuer(engine, pi, feld, heroIdx, name).length === 0) continue;
    seen.add(name);
    out.push({ name, inst });
  }
  return out;
}

/** Echte Beschwörung als Zusatzaktion ohne Stapel; Effekte der Kopie bis Zugende negiert (vor dem Einsatz-Effekt). */
async function beschwoereVonAussen(engine, pi, feld, heroIdx, slotIdx, name) {
  const gs = engine.gs;
  const kernOpts = {
    source: CARD_NAME,
    hookExtras: { _summonedFromPile: 'outside' },
    alsZusatzaktion: true,
    ...(feld !== pi ? { controller: pi } : {}),
    _vorHooks: (placed) => engine.actionNegateCreature(placed, CARD_NAME, {
      expiresAtTurn: gs.turn + 1,
      expiresForPlayer: engine.opponentOf(gs.activePlayer),
      buffKey: 'echo_negated',
      selfInflicted: true,
    }),
  };
  if (!(await engine._beschwoerungKostenVorAuftritt(name, feld, heroIdx, slotIdx, kernOpts))) {
    if (kernOpts._selbstGelegt) { engine._auftrittSchrittNachKosten('echoSummon'); engine.sync(); return kernOpts._selbstGelegt; }
    return null;
  }
  kernOpts._sperrenGeprueft = true; kernOpts._kostenGezahlt = true;
  engine._auftrittSchrittNachKosten('echoSummon');
  const summon = await engine.summonCreatureWithHooks(name, feld, heroIdx, slotIdx, kernOpts);
  return summon?.inst || null;
}

async function waehleZone(engine, pi, zones, name) {
  if (zones.length === 1) return zones[0];
  const pick = await engine.promptGeneric(pi, {
    type: 'zonePick', title: CARD_NAME, description: `Summon the copy of ${name} into which Support Zone?`, zones, cancellable: true,
  });
  if (!pick || pick.cancelled || pick.heroIdx == null || pick.slotIdx == null) return null;
  return zones.find(z => z.owner === (pick.owner ?? zones[0].owner) && z.heroIdx === pick.heroIdx && z.slotIdx === pick.slotIdx) || null;
}

async function loeseAus(ctx, treffer) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  const feld = ctx.cardHeroOwner ?? ctx.cardOriginalOwner ?? pi;
  const hero = ctx.attachedHero ?? gs.players[feld]?.heroes?.[heroIdx];
  const ps = gs.players[pi];
  if (!hero?.name || hero.hp <= 0 || !ps) return;
  if (!heldenEffektWirkt(engine, feld, heroIdx, CARD_NAME)) return;   // von einem anderen Auslöser desselben Schlags betäubt/eingefroren (Entscheidung 156)
  if (gs.activePlayer !== pi || !heldenSperreFrei(gs, CARD_NAME, pi)) return;
  const lebend = treffer.filter(i => i.zone === 'support' && engine.creatureCurrentHp(i) > 0);
  const angebot = kopienAngebot(engine, pi, feld, heroIdx, lebend);
  if (angebot.length === 0) return;

  const res = await engine.promptGeneric(pi, {
    type: 'cardGallery', title: CARD_NAME, showCard: CARD_NAME, _cpuEcho: { pi, feld, heroIdx }, _cpuKarteEntscheidet: true,
    cards: angebot.map(a => ({ name: a.name, source: 'echo' })),
    description: 'A Creature took damage and survived. You may summon a copy of it from outside the game as an additional Action — its effects are negated for the rest of the turn.',
    confirmLabel: 'Summon Echo!', cancelLabel: 'No summon', cancellable: true,
  });
  if (!res || res.cancelled || !res.cardName) return;
  const wahl = angebot.find(a => a.name === res.cardName);
  if (!wahl) return;
  const zone = await waehleZone(engine, pi, zonenFuer(engine, pi, feld, heroIdx, wahl.name), wahl.name);
  if (!zone) return;

  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
  engine._broadcastEvent('play_echo_summon', {
    from: { owner: seite(engine, wahl.inst), heroIdx: wahl.inst.heroIdx, zoneSlot: wahl.inst.zoneSlot },
    to: { owner: zone.owner, heroIdx: zone.heroIdx, zoneSlot: zone.slotIdx },
    ms: ANIM_MS,
  });
  await engine._delay(ECHO_NACH_MS);
  const neu = await beschwoereVonAussen(engine, pi, feld, zone.heroIdx, zone.slotIdx, wahl.name);
  if (!neu && engine.raeumtNegiert(wahl.name)) heldenSperreSetzen(gs, CARD_NAME, pi);   // negiert (Off Duty) = benutzt; die Marke gilt nur bis zum nächsten Takt
  await engine._delay(Math.max(0, ANIM_MS - ECHO_NACH_MS));
  if (!neu) return;
  heldenSperreSetzen(gs, CARD_NAME, pi);
  engine.log('echo_summon', { player: ps.username, creature: wahl.name });
  engine.sync();
}

/** CPU: Lohnt die Kopie `name` den Platz in Echos Spalte? Unter Echos Summoning-Magic-Level nur, wenn nach ihr noch zwei Zonen als Reserve
 *  plus je eine für jede Hand-Creature frei bleiben, die kein anderer eigener Held beschwören kann, und eine weitere, solange das Deck
 *  noch so eine Creature hält. */
function cpuKopieLohnt(engine, pi, feld, heroIdx, name) {
  const db = engine._getCardDB();
  const stufe = (n) => db[n]?.level || 0;   // stufe-ok: Creature-Stufe (Kopie von außerhalb bzw. Hand-Creature), kein Spell
  const smVon = (hi) => engine.heroSchoolLevel('Summoning Magic', feld, hi);
  if (stufe(name) >= smVon(heroIdx)) return true;
  const ps = engine.gs.players[feld];
  const frei = (ps?.supportZones?.[heroIdx] || []).filter(z => !z || z.length === 0).length;
  const andere = Math.max(0, ...(ps?.heroes || []).map((h, hi) => (hi !== heroIdx && h?.name && h.hp > 0) ? smVon(hi) : 0));
  const nurEcho = (n) => db[n]?.cardType === 'Creature' && stufe(n) > andere;
  const eigen = engine.gs.players[pi];
  const bedarf = (eigen?.hand || []).filter(nurEcho).length + ((eigen?.mainDeck || []).some(nurEcho) ? 1 : 0);
  return frei - 1 >= bedarf + 2;
}

module.exports = {
  activeIn: ['hero'],
  cpuKopieLohnt,

  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic' || payload?.title !== CARD_NAME) return undefined;
    if (payload.type === 'cardGallery') {
      // Die höchststufige Kopie, dann die HP-stärkste — und nur, wenn sie Echos Zone wert ist (s. Kopf, „CPU").
      const db = engine._getCardDB();
      const lv = (n) => db[n]?.level || 0;   // stufe-ok: Creature-Stufe der angebotenen Kopien, kein Spell
      const best = [...(payload.cards || [])].sort((a, b) => (lv(b.name) - lv(a.name)) || ((db[b.name]?.hp || 0) - (db[a.name]?.hp || 0)))[0];
      if (!best) return null;
      const ort = payload._cpuEcho;
      if (ort && !cpuKopieLohnt(engine, ort.pi, ort.feld, ort.heroIdx, best.name)) return { cancelled: true };
      return { cardName: best.name, source: best.source };
    }
    if (payload.type === 'zonePick') {
      const z = (payload.zones || [])[0];
      return z ? { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx } : null;
    }
    return undefined;
  },

  hooks: {
    /** Jeder Schaden an DIESEM Helden sinkt um 40 (Muster Tempeste). */
    beforeDamage: async (ctx) => {
      if (ctx.cancelled) return;
      const engine = ctx._engine;
      const ziel = ctx.target;
      if (!ziel || ziel.hp === undefined) return;                       // nur Helden
      const selbst = ctx.attachedHero
        || engine.gs.players[ctx.cardHeroOwner ?? ctx.cardOriginalOwner]?.heroes?.[ctx.cardHeroIdx];
      if (ziel !== selbst) return;
      if (ctx.cannotBeReduced) return;
      const vorher = ctx.amount;
      ctx.modifyAmount(-REDUKTION);
      if (vorher > 0) {
        engine.log('echo_reduction', { target: ziel.name, from: vorher, to: ctx.amount, source: ctx.source?.name });
        if (!engine._inMctsSim && !engine._fastMode) {
          const feld = engine._findHeroOwner(ziel);
          if (feld >= 0) engine._broadcastEvent('play_echo_dampen', { owner: feld, heroIdx: ctx.cardHeroIdx });
        }
      }
    },

    /** Eine Creature nahm Schaden und lebt noch: Kopie von außerhalb des Spiels (aufgeschoben, nach dem ganzen Treffer). */
    afterCreatureDamageBatch: (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      if (gs.activePlayer !== pi) return;
      const heroIdx = ctx.cardHeroIdx;
      const feld = ctx.cardHeroOwner ?? ctx.cardOriginalOwner ?? pi;
      if (!heldenSperreFrei(gs, CARD_NAME, pi)) return;
      const treffer = [];
      for (const e of (ctx.entries || [])) {
        const inst = e?.inst;
        if (!inst || e.cancelled || inst.zone !== 'support' || inst.faceDown) continue;
        if ((e.realDealt ?? e.amount ?? 0) <= 0) continue;
        if ((inst.counters?.currentHp || 0) <= 0) continue;
        if (!treffer.some(t => t.id === inst.id)) treffer.push(inst);
      }
      if (treffer.length === 0) return;
      engine._deferredReactionSummons.push(async () => {
        try { await loeseAus(ctx, treffer); }
        catch (err) { console.error('[Echo] effect threw:', err.message); }
      });
    },
  },
};
