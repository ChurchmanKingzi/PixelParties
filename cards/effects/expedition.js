'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Expedition"
//  Attack (Normal, Lv1, Fighting)
//
//  „Choose any number of Creatures you control and shuffle them back into your deck. At the end of your next turn, choose a target and deal damage equal to
//   50 times the number of Creatures you returned to it, then draw as many cards as you returned Creatures. This Attack can never hit more than 1 target."
//
//  ── AUSLEGUNG ───────────────────────────────────────────────────────────
//  • Teil 1 (beim Spielen): der Spieler wählt beliebig viele offene Creatures, die er KONTROLLIERT (mindestens 1 — wie Guard Change „min. 1": wer nichts wählt, spielt die
//    Karte nicht, sie bleibt auf der Hand). Sie verlassen das Brett (Baustein `bounceToDeck` aus Tengu Windstorm, kein Tod, `onCardLeaveZone` feuert) und gehen ins Deck ihres
//    BESITZERS; danach wird jedes betroffene Deck gemischt. Tokens verschwinden (zählen aber als zurückgegeben). Gezählt wird, was das Brett WIRKLICH verlassen hat
//    (Schutz wie Leafagami/Ankhota-Sonderwege bleibt außen vor: die Zahl ist die der tatsächlich entfernten Creatures).
//  • Teil 2 (am Ende des nächsten GESPIELTEN Zuges des Wirkers, `gs.turn > armedOnTurn`; ein übersprungener Zug zählt nicht): der Wirker wählt ein Ziel (Pflicht, nicht
//    abbrechbar), die Attack macht 50 × n Schaden (Typ `attack`, `_fireAttackDeclare`, genau EIN Ziel → `neverMultiTarget`), DANACH zieht er n Karten.
//    Der Auftrag ist ein reiner Datensatz in `gs._expeditionen` (überlebt Snapshot/Restore, hängt an keiner Karteninstanz) und wird von der Engine am Zugende
//    in `faelligAbarbeiten` abgearbeitet (eigenes Fangnetz, wie Hand of Death / Zwei).
//  • Entscheidung 139 (Spielgestalter 26.12.2026): der verzögerte Schlag ist die Attack des Nutzers und löst ALLE seine Treffer-Effekte aus („hits …": Nieht, The Hands of Big Gwen, Heart of Ice am
//    Ziel, Onima, Earth-Shattering Hammer …; `engine.meldeNurTreffer`), aber kein zweites Mal „performs an Attack" (Güldefaber, Attack-Zähler …).
//  • Entscheidung 216 (Spielgestalter 26.12.2026): Pfeile und Magic Topaz („when a Hero performs an Attack") werden beim SPIELEN angekettet, nach der Wahl der Creatures; ihr Bonus liegt am Auftrag und
//    wirkt auf den verzögerten Schlag. Golden Arrow und Hydra Blood Arrow („when a Hero hits …") fragen erst, wenn der Schlag trifft (`verzoegerterSchaden`, `_arrows-shared`).
//  • BILD (Ansturm): am Ende rast jede zurückgeschickte Creature als Karte aus dem DECK ihres Besitzers (der Auftrag merkt Name + Deck, die Karte liegt dort längst nicht mehr oben) in schneller Folge
//    (250 ms Takt, Salve) ins Ziel, jede mit eigenem Pixelart-Aufprall (`udp_impact`); dann erst erscheint der Schaden. Client: `play_ram_animation` mit `sourceDeck`, Klasse `.ram-deck` (style.css).
//  • ★ Spielgestalter-Entscheidung: Ist die Expedition einmal ausgelöst und sind die Creatures im Deck, ist der Zustand des Wirkers EGAL — besiegt, Frozen/Stunned/Webbed, ersetzt: die Attacke läuft trotzdem
//    (konzeptionell sind es die CREATURES, die vorbeikommen und den Schaden machen). Auch Blinded sperrt die Zielwahl nicht (`canPlayDespiteStatuses`, nur während der Auslösung). Verhindert wird sie nur durch Negation im Zielfenster (Schutz/Reaktion) oder ein beendetes Spiel.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { bounceToDeck } = require('./tengu-windstorm');
const { clearArmedArrows } = require('./_arrows-shared');

const CARD_NAME = 'Expedition';
const KEY = '_expeditionen';
const PRO_KREATUR = 50;

/** Offene Creatures im Brett, die `pi` kontrolliert. */
function kreaturenVon(engine, pi) {
  const db = engine._getCardDB();
  const eigenesGesperrt = engine.shuffleBackIntoOwnDeckBlocked(pi);   // Hatusbal beim Gegner: nichts ins eigene Deck
  return engine.cardInstances.filter(inst => {
    if (inst.zone !== 'support' || inst.faceDown) return false;
    if ((inst.controller ?? inst.owner) !== pi) return false;
    if (inst.counters?.immovable || engine.isOmniImmune?.(inst, pi)) return false;   // Cardinal Beasts: „unaffected by all cards and effects"
    if (eigenesGesperrt && engine.kartenBesitzerVon(inst) === pi) return false;
    const cd = engine.getEffectiveCardData(inst) || db[inst.name];
    return !!cd && hasCardType(cd, 'Creature');
  });
}

/** Die offenen Aufträge (Daten, kein Closure). */
function liste(gs) { return Array.isArray(gs[KEY]) ? gs[KEY] : []; }

/** Am Zugende aufrufen (`_switchTurnInner`, nur bei einem echten Zug). */
async function faelligAbarbeiten(engine) {
  const gs = engine.gs;
  if (gs.result) return;
  const alle = liste(gs);
  const dran = alle.filter(e => e.pi === gs.activePlayer && gs.turn > e.armedOnTurn);
  if (!dran.length) return;
  gs[KEY] = alle.filter(e => !dran.includes(e));   // verbrauchen, bevor etwas passiert
  for (const e of dran) {
    if (gs.result) return;
    try { await ausloesen(engine, e); }
    catch (err) {
      console.error('[Expedition] Auslösen:', err.message);
      engine.log('expedition_error', { reason: String(err.message || '').slice(0, 200) });
    }
  }
}

/**
 * ANSTURM: jede zurückgeschickte Creature rast — als Karte aus dem DECK ihres Besitzers (auch wenn sie dort längst nicht mehr oben liegt) — in kurzer Folge (110 ms Abstand) ins Ziel;
 * jede mit eigenem Pixelart-Aufprall (`udp_impact`). Der Client kennt `play_ram_animation` mit `sourceDeck`; der Sprite kommt nach ≈ 330 ms an (Karten-Rückfall: 25 % von RAMM_MS), der Impact wird passend versetzt geschickt
 * (Brett-Animationen stehen ~100 ms nach dem Ereignis).
 */
const RAMM_MS = 1000;           // nur für den Karten-Rückfall (`.ram-deck`, Aufprall bei 25 %); der Sprite hat seine eigene Zeitlinie (app-fx-27.jsx, Ankunft ≈ 330 ms)
const TAKT_MS = 250;            // Abstand zwischen den Creatures
const IMPACT_VERSATZ_MS = 230;  // Impact nach dem Start der Figur: Ankunft 330 ms − ~100 ms Mount-Vorlauf der Brett-Animation
async function ansturm(engine, e, target) {
  const karten = Array.isArray(e.karten) && e.karten.length ? e.karten : Array.from({ length: e.n }, () => ({ name: 'Creature', deck: e.pi }));
  const zoneSlot = target.type === 'hero' ? -1 : target.slotIdx;
  const geloeschtNoch = new Map();   // Stapel-Besitzer → Namen im Gelöscht-Stapel, die noch nicht für eine Figur „verbraucht" sind
  for (const k of karten) {
    // Gelöscht statt gemischt (Ankhota, Bottomless Sand Hole): kommt die Figur aus dem Gelöscht-Stapel — aber nur, wenn die Karte dort noch liegt; sonst (Ghazma holte sie zurück …) wie gehabt aus dem Deck.
    let ausGeloescht = false;
    if (k.geloescht) {
      if (!geloeschtNoch.has(k.deck)) geloeschtNoch.set(k.deck, [...(engine.gs.players[k.deck]?.deletedPile || [])]);
      const rest = geloeschtNoch.get(k.deck), ix = rest.indexOf(k.name);
      if (ix >= 0) { rest.splice(ix, 1); ausGeloescht = true; }
    }
    engine._broadcastEvent('play_ram_animation', {
      sourceOwner: e.pi, sourceHeroIdx: -1, sourceDeck: k.deck, ...(ausGeloescht ? { sourcePile: 'deleted' } : {}), targetOwner: target.owner, targetHeroIdx: target.heroIdx,
      ...(zoneSlot >= 0 ? { targetZoneSlot: zoneSlot } : {}), cardName: k.name, duration: RAMM_MS,
    });
    await engine._delay(IMPACT_VERSATZ_MS);   // der Sprite braucht ~330 ms bis ins Ziel, Brett-Animationen stehen ~100 ms nach dem Ereignis
    engine._broadcastEvent('play_zone_animation', { type: 'udp_impact', owner: target.owner, heroIdx: target.heroIdx, zoneSlot, duration: 900 });   // kräftiger Pixelart-Einschlag (Blitz, Stern, Ringe, Risse, Splitter) je Creature
    engine._broadcastEvent('play_screen_shake', { intensity: 'medium' });
    await engine._delay(TAKT_MS - IMPACT_VERSATZ_MS);
  }
  await engine._delay(300);   // die letzte Figur kommt an und löst sich auf, bevor der Schaden erscheint
}

async function ausloesen(engine, e) {
  const gs = engine.gs;
  const pi = e.pi;
  const ps = gs.players[pi];
  const seite = e.heroOwner ?? pi;
  const heroIdx = e.heroIdx;
  const hero = gs.players[seite]?.heroes?.[heroIdx];
  if (!ps) return;   // Spieler ist weg; der Zustand des Wirker-HELDEN spielt keine Rolle (siehe Kopfkommentar)

  const tmp = engine._trackCard(CARD_NAME, pi, 'discard');
  tmp.heroIdx = heroIdx;
  if (seite !== pi) tmp.heroOwner = seite;
  const protokollZurueck = engine.eigenesZielprotokoll(CARD_NAME);   // der verzögerte Schlag ist eine eigene Attack: „hits exactly 1 target" (Warhorse …) liest das Zielprotokoll
  const pfeile = hero?.name && e.pfeile ? e.pfeile : null;
  const pfeilBonus = (pfeile?.mods || []).reduce((n, a) => n + (a.flatDamage || 0), 0);
  gs._expeditionAusloesung = true;   // nur WÄHREND der Auslösung: `canPlayDespiteStatuses` (unten) hebt dann Blinded & Co. auf
  try {
    const ctx = engine._createContext(tmp, { turn: gs.turn, activePlayer: gs.activePlayer });
    const damage = PRO_KREATUR * e.n;
    // `heldenEffektZielwahl`: unterscheidet „im Zielfenster NEGIERT" (Invisibility Cloak, MOE Shield, Magic Mirror, Surprises …: `null` MIT Negations-Flag) von „keine Wahl möglich"
    // und räumt die Negations-Flags danach auf (kein Rest für den nächsten Effekt).
    const { target, negiert } = await engine.heldenEffektZielwahl(ctx, {
      side: 'any',
      types: ['hero', 'creature'],
      damageType: 'attack',
      baseDamage: damage + pfeilBonus,
      title: CARD_NAME,
      description: `Deal ${PRO_KREATUR} × ${e.n}${pfeilBonus ? ` + ${pfeilBonus}` : ''} = ${damage + pfeilBonus} damage to a target, then draw ${e.n} card${e.n === 1 ? '' : 's'}.`,
      confirmLabel: `🧭 Expedition! (${damage + pfeilBonus})`,
      confirmClass: 'btn-danger',
      cancellable: false,
      condition: (t) => !(t.type === 'hero' && t.owner === seite && t.heroIdx === heroIdx),
    });
    // Negiert = der ganze Effekt ist verhindert: kein Schaden, kein Ziehen (der Auftrag ist verbraucht).
    if (!target) { engine.log('expedition_fizzle', { player: ps.username, reason: negiert ? 'negated' : 'no_target' }); return; }

    await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });   // der verzögerte Effekt feuert ohne Karte auf dem Brett
    const attackSource = { name: CARD_NAME, owner: pi, heroIdx, controller: pi, heroOwner: seite };
    if (pfeile) { hero._armedArrows = pfeile.mods.map(a => ({ ...a })); hero._arrowsChainedCount = pfeile.zahl; }   // beim Spielen angekettet (Entscheidung 216)
    if (hero?.name && hero.hp > 0 && !engine._inMctsSim) {   // „when a Hero hits …": Golden Arrow, Hydra Blood Arrow
      await engine.executeCardWithChain({ cardName: CARD_NAME, owner: pi, cardType: 'Attack', goldCost: 0, heroIdx, casterOwner: seite, casterCheck: false, resolve: null, fromBoard: true, nurPfeile: true });
    }
    const finalDmg = await engine._fireAttackDeclare(attackSource, target, damage);

    await ansturm(engine, e, target);
    if (target.type === 'hero') {
      const th = gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (th && th.hp > 0) await engine.actionDealDamage(attackSource, th, finalDmg, 'attack');
    } else {
      const inst = target.cardInstance || engine.kreaturAnBrett(target.owner, target.heroIdx, target.slotIdx);
      if (inst && inst.zone === 'support') await engine.actionDealCreatureDamage(attackSource, inst, finalDmg, 'attack', { sourceOwner: pi, canBeNegated: true });
    }

    // „then draw as many cards as you returned Creatures"
    if (!gs.result && e.n > 0) await engine.actionDrawCards(pi, e.n);
    engine.log('expedition_resolved', { player: ps.username, hero: hero?.name, returned: e.n, target: target.cardName, damage: finalDmg });
    engine.sync();
    await clearArmedArrows(engine, pi);   // Golden Arrow zahlt
    if (!gs.result) await engine.meldeNurTreffer({ name: CARD_NAME, pi, heroIdx, heroOwner: seite, ziele: gs._spellDamageLog });
  } finally {
    delete gs._expeditionAusloesung;
    if (hero?._armedArrows || hero?._arrowsChainedCount != null) await clearArmedArrows(engine, pi);
    protokollZurueck();
    engine._untrackCard(tmp.id);
  }
}

module.exports = {
  shufflesFromBoardIntoDeck: true,   // No Retreat!
  faelligAbarbeiten,
  // Der Schaden kommt erst am Ende des nächsten Zuges: Pfeile und Topaz kommen beim Spielen nach der Wahl der Creatures und wirken dort (Entscheidung 216, Spielgestalter 26.12.2026).
  verzoegerterSchaden: true,
  pfeileNachWahl: true,
  neverMultiTarget: true,   // „can never hit more than 1 target" (Text-Wächter `scripts/checks/check-never-multi-target.js`)
  // Blinded (und jeder andere Status) ist beim verzögerten Schaden EGAL — die Creatures treffen, nicht der Held (Spielgestalter-Entscheidung). Gilt NUR während der Auslösung,
  // nicht für das Spielen der Karte von der Hand (dort sperren Frozen/Stunned/Blinded wie bei jeder Attack).
  canPlayDespiteStatuses: (gs) => !!gs?._expeditionAusloesung,
  cpuSkipProactive: true,   // die CPU spielt die Karte nicht von sich aus (sie würde ihr Brett ohne Plan leerräumen)

  spellPlayCondition: (gs, pi, engine) => {
    if (!engine) return true;
    return kreaturenVon(engine, pi).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      const eigene = kreaturenVon(engine, pi);
      if (eigene.length === 0) { gs._spellCancelled = true; return; }
      const kandidaten = eigene.map(inst => {
        const s = engine.physicalSide(inst);
        return { id: `equip-${s}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip', owner: s, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst };
      });
      const gewaehlt = await engine.promptEffectTarget(pi, kandidaten, {
        title: CARD_NAME, source: CARD_NAME,
        description: `Choose any number of your Creatures (min. 1) to shuffle back into your deck. At the end of your next turn: ${PRO_KREATUR} damage per Creature to a target, then draw that many cards.`,
        confirmLabel: '🧭 Shuffle into deck', confirmClass: 'btn-primary',
        cancellable: true, minRequired: 1, maxTotal: kandidaten.length,
      });
      const ids = Array.isArray(gewaehlt) ? gewaehlt : [];
      const insts = ids.map(id => kandidaten.find(t => t.id === id)?.cardInstance).filter(Boolean);
      if (insts.length === 0) { gs._spellCancelled = true; return; }

      let n = 0;
      const karten = [];
      const decks = new Set();
      for (const inst of insts) {
        if (inst.zone !== 'support') continue;
        const besitzer = inst.originalOwner != null ? inst.originalOwner : inst.owner;
        // „Would be affected by a card or effect" (Cool Rescuer Monia & Co.): eine geschützte Creature bleibt stehen und zählt nicht.
        if (!(await engine.kreaturBetroffen(inst, 'move', { name: CARD_NAME, owner: pi }, { sourceOwner: pi, detail: 'to_deck' }))) continue;
        if (inst.zone !== 'support') continue;
        const ok = await bounceToDeck(engine, inst, 'top', CARD_NAME, { flightStyle: null, delayMs: 350, flightSfx: 'draw', landSfx: 'placement', sourceOwner: pi });
        // Ankhota / Bottomless Sand Hole: die Creature kam in den GELÖSCHT-Stapel statt ins Deck — sie zählt trotzdem (sie hat das Brett verlassen), der Ansturm kommt dann aus dem Gelöscht-Stapel.
        if (ok && !engine.cardInstances.includes(inst)) { n++; decks.add(besitzer); karten.push({ name: inst.name, deck: besitzer, ...(inst._ankhotaGeloescht ? { geloescht: true } : {}) }); }   // wirklich vom Brett (Instanz ausgetragen)
      }
      for (const d of decks) engine.shuffleDeck(d);

      if (n > 0) {
        if (!Array.isArray(gs[KEY])) gs[KEY] = [];
        const held = gs.players[ctx.cardHeroOwner ?? pi]?.heroes?.[ctx.cardHeroIdx];
        const pfeile = held?._armedArrows?.length || held?._arrowsChainedCount ? { mods: (held._armedArrows || []).map(a => ({ ...a })), zahl: held._arrowsChainedCount || 0 } : null;
        gs[KEY].push({ pi, armedOnTurn: gs.turn, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner ?? pi, n, karten, ...(pfeile ? { pfeile } : {}) });
      }
      engine.log('expedition_armed', { player: ps.username, returned: n, armedOnTurn: gs.turn });
      engine.sync();
      await engine.noteShuffledBack(pi, karten.filter(k => k.deck === pi && !k.geloescht).length, CARD_NAME);   // Hatusbals Bonus
    },
  },
};
