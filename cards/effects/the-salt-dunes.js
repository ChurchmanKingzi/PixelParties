// ═══════════════════════════════════════════
//  CARD EFFECT: "The Salt Dunes"
//  Spell — Area (Decay Magic Lv0)
//
//  "While you control no Area, you may deal 50 damage to all targets you
//   control to use this Spell as an additional Action. At the end of each
//   turn, deal 40 damage to all targets on the board, except Creatures
//   summoned this turn. Both players may discard any number of cards from
//   their hands, and if they do, choose that many targets. The chosen
//   targets take no damage from this effect this turn. The turn player
//   discards and chooses targets first."
//
//  ── Ausspielen (Temple-of-Sacrifice-Muster) ──
//  `inherentAction` ist wahr, solange der Spieler KEINE Area kontrolliert
//  (`gs.areaZones[pi]` leer). Dann wird die Karte als zusätzliche Aktion
//  gespielt; die Kosten (50 Schaden an ALLEN Zielen, die der Spieler
//  kontrolliert — Helden und Kreaturen, auch frisch beschworene) werden in
//  `onPlay` bezahlt. „may": Verzicht (Abbruch der Bestätigung) → ist noch eine
//  reguläre Aktion frei, wird sie verbraucht (`_spellForcesActionConsume`),
//  sonst wird das Spielen abgebrochen (`_spellCancelled`, Karte bleibt auf der Hand).
//  Mit einer Area in Kontrolle gilt die Karte als normaler Zauber (eine Aktion).
//
//  ── Zugende (`onTurnEnd`, beide Spieler, jede Kopie für sich) ──
//  1. Kandidaten = alle Ziele, die den Schaden nähmen: lebende Helden (nicht
//     „von Areas ausgenommen": Diver Helmet / Shipwrecked) und offene Kreaturen,
//     NICHT die in diesem Zug beschworenen (`turnPlayed === gs.turn`).
//  2. Schonen-Runden in Zugreihenfolge, Zugspieler zuerst: EIN `handPick` („beliebig viele" Handkarten
//     auf einmal abwerfen, höchstens so viele wie wählbare Ziele, 0 = „None"), danach EIN Ziel-Picker
//     (`promptEffectTarget`, derselbe Klick-Picker wie Book of Doom — keine Galerie) für genauso viele
//     Ziele auf einmal (Pflichtwahl, die Karten sind schon fort). Der Zweite sieht die Wahl des Ersten
//     nicht mehr als wählbar (kein doppeltes Schonen). Boris (`borisVerzicht`) darf den Abwurf
//     ignorieren → dann wird nichts geschont.
//  3. Sturm-Animation (`play_salt_dunes_storm` → `public/app-fx-99.jsx`), dann 40
//     Schaden an allen Kandidaten ohne die Geschonten (`aoeHit`, Typ „other",
//     `side: 'both'`: Schutz, Interference, Hand-Reaktionen wie bei jedem
//     Flächenschlag). Geschonte „take no damage from this effect this turn".
//  Der Schaden fällt, wenn der Salzsturm die Ziele erreicht (`TREFFER_NACH_MS`
//  = `TREFFER_MS` in app-fx-99).
//
//  Ausspielen mit bezahlten Kosten: die Karte kommt in die Area-Zone, sobald der Salzsturm die Ziele
//  erreicht hat — VOR dem Schaden (und dessen Animationen/Reaktionen).
//
//  CPU: wirft nie ab, außer ein eigenes Ziel würde sonst sterben (HP ≤ 40); dann genau so viele Karten,
//  wie Ziele bedroht sind, und schont zuerst diese (`cpuBedroht` am Prompt, `_cpuBedroht`/`_eigen` an den Picker-Zielen).
// ═══════════════════════════════════════════

const { isAreaImmuneHero, isAreaImmuneInst } = require('./_diver-helmet-shared');
const ZusatzaktionKosten = require('./_zusatzaktion-kosten-shared');   // Angebot in der Action Phase + CPU-Lernkanal

const CARD_NAME = 'The Salt Dunes';
const KOSTEN_SCHADEN = 50;
const ZUGENDE_SCHADEN = 40;
const ANIM_MS = 1500;          // = GESAMT_MS in public/app-fx-99.jsx (der Server wartet nur bis zum Ende der Hauptwelle, s. `WARTE_MS`)
const WARTE_MS = 1500;
const TREFFER_NACH_MS = 820;   // = TREFFER_MS dort: der Sturm erreicht die Ziele, der Schaden fällt

const heldId = (owner, hi) => `hero-${owner}-${hi}`;
const kreaturId = (inst) => `creature-${inst.id}`;

function kontrolliertKeineArea(engine, pi) {
  return (engine.gs.areaZones?.[pi] || []).length === 0;
}

/** Zielbeschreibung für die Animation: { owner, heroIdx, zoneSlot (−1 = Held) }. */
const animZiel = (z) => ({ owner: z.owner, heroIdx: z.heroIdx, zoneSlot: z.slotIdx });

/** Alle Ziele, die den Zugende-Schaden nähmen. */
function kandidaten(engine) {
  const gs = engine.gs;
  const alle = gs.players.map((_, i) => i);
  const out = [];
  for (const e of engine.collectAoeHeroTargets(alle, { heroFilter: (hero, hi, tpi) => !isAreaImmuneHero(engine, tpi, hi) })) {
    out.push({ kind: 'hero', id: heldId(e.owner, e.heroIdx), owner: e.owner, heroIdx: e.heroIdx, slotIdx: -1, cardName: e.hero.name, hp: e.hero.hp, controller: engine.heroSideOf(e.owner, e.hero) });
  }
  for (const { inst } of engine.collectAoeCreatureTargets(alle, {
    creatureFilter: (c) => c.turnPlayed !== gs.turn && !isAreaImmuneInst(engine, c),
  }, ['hero', 'creature'])) {
    out.push({
      kind: 'creature', id: kreaturId(inst), owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
      cardName: inst.name, instId: inst.id, hp: engine.creatureCurrentHp(inst), controller: engine.kontrolleurVon(inst),
    });
  }
  return out;
}

/** Picker-Eintrag eines Kandidaten (Book-of-Doom-Picker: Held `hero`, Creature `equip`); `_cpuBedroht`/`_eigen` nur für `cpuResponse`. */
function pickerZiel(engine, t, pi) {
  const base = t.kind === 'hero'
    ? { id: `hero-${t.owner}-${t.heroIdx}`, type: 'hero', owner: t.owner, heroIdx: t.heroIdx, cardName: t.cardName }
    : {
      id: `equip-${t.owner}-${t.heroIdx}-${t.slotIdx}`, type: 'equip', owner: t.owner, heroIdx: t.heroIdx, slotIdx: t.slotIdx, cardName: t.cardName,
      cardInstance: engine.cardInstances?.find(c => c.id === t.instId) || undefined,
    };
  return { ...base, _kandId: t.id, _eigen: t.controller === pi, _cpuBedroht: t.controller === pi && t.hp <= ZUGENDE_SCHADEN };
}

/** Zielpicker (wie Book of Doom: direkt auf die Ziele klicken). `probe` → nur die wählbaren Kandidaten-IDs, ohne zu fragen. */
async function zieleWaehlen(engine, pi, frei, anzahl, nurProbe) {
  const ziele = frei.map(t => pickerZiel(engine, t, pi)).filter(z => z.type === 'hero' || z.cardInstance);
  if (nurProbe) {
    const probe = { ids: null };
    await engine.promptEffectTarget(pi, ziele, { maxTotal: 1, title: CARD_NAME, _waehlbarProbe: probe, ignoreFirstTurnProtection: true, ignoreBlinded: true });
    const ok = new Set(probe.ids || []);
    return ziele.filter(z => ok.has(z.id)).map(z => z._kandId);
  }
  const ids = await engine.promptEffectTarget(pi, ziele, {
    title: CARD_NAME,
    previewCardName: CARD_NAME,
    description: `Choose ${anzahl} target${anzahl !== 1 ? 's' : ''} that take${anzahl === 1 ? 's' : ''} no damage from ${CARD_NAME} this turn.`,
    confirmLabel: 'Protect',
    confirmClass: 'btn-success',
    cancellable: false,   // pflichtwahl: die Karten sind schon abgeworfen
    maxTotal: anzahl,
    minRequired: anzahl,
    ignoreFirstTurnProtection: true,
    ignoreBlinded: true,
    isBuff: true,
  });
  return (ids || []).map(id => ziele.find(z => z.id === id)?._kandId).filter(Boolean);
}

/** Schonen-Runde eines Spielers: ALLE Karten auf einmal abwerfen, danach genauso viele Ziele auf einmal wählen. */
async function schonenRunde(engine, pi, cand, geschont) {
  const ps = engine.gs.players[pi];
  if (!ps) return 0;
  const frei = cand.filter(t => !geschont.has(t.id));
  if (frei.length === 0 || (ps.hand?.length || 0) === 0) return 0;
  // Höchstens so viele Karten, wie es wählbare Ziele gibt (ein Ziel pro Karte).
  const waehlbar = await zieleWaehlen(engine, pi, frei, 1, true);
  const maxKarten = Math.min(waehlbar.length, ps.hand.length);
  if (maxKarten === 0) return 0;
  const bedroht = frei.filter(t => t.controller === pi && t.hp <= ZUGENDE_SCHADEN && waehlbar.includes(t.id)).length;

  const dRes = await engine.promptGeneric(pi, {
    type: 'handPick',
    title: CARD_NAME,
    description: `Discard any number of cards (up to ${maxKarten}), then choose that many targets that take no damage from ${CARD_NAME} this turn.`,
    eligibleIndices: (ps.hand || []).map((_, i) => i),
    minSelect: 0,
    maxSelect: maxKarten,
    confirmLabel: 'Discard!',
    cancellable: true,
    cancelLabel: 'None',
    cpuBedroht: bedroht,
  });
  const gewaehlt = (!dRes || dRes.cancelled || !Array.isArray(dRes.selectedCards)) ? [] : dRes.selectedCards.slice(0, maxKarten);
  if (gewaehlt.length === 0) return 0;
  if (await engine.borisVerzicht(pi, gewaehlt.length, { source: CARD_NAME, skipVoidsEffect: true })) return 0;   // Boris ignoriert den Abwurf → nichts wird geschont

  // Absteigend nach Handplatz, damit sich die Plätze nicht verschieben.
  let bezahlt = 0;
  await engine.withDiscardBatch(pi, { source: CARD_NAME }, async () => {
    for (const { cardName, handIndex } of [...gewaehlt].sort((a, b) => b.handIndex - a.handIndex)) {
      let idx = handIndex;
      if (idx == null || idx < 0 || idx >= ps.hand.length || ps.hand[idx] !== cardName) idx = ps.hand.indexOf(cardName);
      if (idx < 0) continue;
      if (await engine.actionDiscardHandCard(pi, cardName, idx, { source: CARD_NAME })) bezahlt++;
    }
  });
  if (bezahlt === 0) return 0;

  const anzahl = Math.min(bezahlt, waehlbar.length);
  const ids = await zieleWaehlen(engine, pi, frei, anzahl, false);
  for (const id of ids.slice(0, anzahl)) geschont.add(id);
  return bezahlt;
}

/** Sturm-Animation abspielen und bis zum Treffer warten. */
async function sturm(engine, modus, treffer, geschont) {
  engine._broadcastEvent('play_salt_dunes_storm', {
    mode: modus,
    hit: treffer.map(animZiel),
    spared: geschont.map(animZiel),
    ms: ANIM_MS,
  });
  await engine._delay(TREFFER_NACH_MS);
}

module.exports = {
  // 'hand' für das Ausspielen; 'area' für den Zugende-Schaden.
  activeIn: ['hand', 'area'],
  // ★ Spielgestalter 14.12.2026: das 50-Schaden-Angebot bleibt auch als erste Aktion der Action Phase (`onPlay`).
  freiwilligeZusatzaktion: true,

  // Ob sie als Zusatzaktion zählt, entscheidet erst eine Wahl beim Auflösen: vorher negiert kostet sie die Action (Engine: `zusatzaktionBeiNegationVerloren`, Spielgestalter 22.12.2026).
  zusatzaktionNachWahl: true,
  // Zusätzliche Aktion nur, solange der Spieler keine Area kontrolliert.
  inherentAction: (gs, pi, heroIdx, engine) => (gs.areaZones?.[pi] || []).length === 0,

  cpuMeta: {
    // Auch als normale Aktion spielbar, wenn die Kosten abgelehnt werden (Curse-Vertrag, wie Temple of Sacrifice).
    optionalInherent: true,
    recurringSymmetricAreaDamage: ZUGENDE_SCHADEN,
  },

  cpuResponse(engine, kind, payload) {
    if (kind === 'effectTarget' && payload?.config?.title === CARD_NAME) {
      // Zielwahl der Schutz-Runde: zuerst eigene Ziele, die den Schaden nicht überleben, dann übrige eigene, dann der Rest.
      const ziele = (payload.validTargets || []).filter(t => !t.ineligible);
      const rang = (t) => (t._cpuBedroht ? 0 : t._eigen ? 1 : 2);
      const n = Math.min(payload.config.maxTotal ?? ziele.length, ziele.length);
      return [...ziele].sort((a, b) => rang(a) - rang(b)).slice(0, n).map(t => t.id);
    }
    if (kind !== 'generic' || payload?.title !== CARD_NAME) return undefined;
    if (payload.type === 'confirm') {
      // Kosten zahlen (50 an allen eigenen Zielen), solange kein eigener Held dadurch stirbt.
      const pi = engine._cpuPlayerIdx;
      const heroes = (engine.gs.players[pi]?.heroes || []).filter(h => h?.name && h.hp > 0);
      return heroes.every(h => h.hp > KOSTEN_SCHADEN + 10);
    }
    if (payload.type === 'handPick') {
      // Nur so viele Karten abwerfen, wie eigene Ziele sonst sterben würden (HP ≤ 40); die jeweils zuletzt gezogenen.
      const pi = engine._cpuPlayerIdx;
      const hand = engine.gs.players[pi]?.hand || [];
      const n = Math.min(payload.cpuBedroht || 0, (payload.eligibleIndices || []).length);
      if (n <= 0) return { cancelled: true };
      const idx = [...payload.eligibleIndices].sort((a, b) => b - a).slice(0, n);
      return { selectedCards: idx.map(i => ({ handIndex: i, cardName: hand[i] })) };
    }
    return undefined;
  },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];

      let placiert = false;
      // ★ Spielgestalter 14.12.2026 („das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind"): als erste Aktion
      // der Action Phase nimmt das Spiel die Hauptaktion („Hauptaktion zuerst", `_spellWasInherent` falsch) — früher kostete „Ja" dann 50 Schaden
      // für nichts. Jetzt: „Ja" = 50 Schaden, die Hauptaktion bleibt frei (`_spellFreeAction`, `freiwilligeZusatzaktion`); „Nein" = Hauptaktion,
      // kein Schaden. Bezahlt in der Action Phase eine Gewährung/Bonusaktion oder sperrt Duigno Zusatzaktionen: keine Frage, kein Schaden.
      const wasInherent = gs._spellWasInherent === true;
      const hauptFall = !wasInherent && ZusatzaktionKosten.hauptaktionsFall(engine, pi, ctx.cardHeroIdx, CARD_NAME);
      // Keine Area in Kontrolle → die Karte wurde als zusätzliche Aktion klassifiziert; die Kosten anbieten.
      if (kontrolliertKeineArea(engine, pi) && (engine.zahltEigeneZusatzaktion(pi, CARD_NAME) || hauptFall)) {   // zahlt eine Gewährung oder ein anderer Effekt (Coffee …), gibt es nichts zu bezahlen
        const ja = engine._confirmSaidYes(await engine.promptGeneric(pi, {
          type: 'confirm',
          title: CARD_NAME,
          showCard: CARD_NAME,
          message: hauptFall
            ? `Deal ${KOSTEN_SCHADEN} damage to all targets you control to play ${CARD_NAME} as an additional Action? Otherwise it uses this Hero's Action.`
            : `Deal ${KOSTEN_SCHADEN} damage to all targets you control to play ${CARD_NAME} as an additional Action?`,
          confirmLabel: `${KOSTEN_SCHADEN} Damage!`,
          cancelLabel: hauptFall ? '⚔️ Normal Action' : 'No',
          gerrymanderEligible: false,   // Aktionsart bzw. Rückfrage vor dem eigenen Spiel, kein „may"-Effekt (Als Vorgabe 5.10.)
          cancellable: true,
          // CPU-Lernkanal (nur an der echten Wahl): 50 an allen eigenen Zielen.
          ...(hauptFall ? ZusatzaktionKosten.promptFelder(engine, pi, { karte: CARD_NAME, art: 'schaden-alle', betrag: KOSTEN_SCHADEN, damageType: 'other' }) : {}),
        }));
        if (!ja && hauptFall) {
          // Hauptaktions-Fall: „Nein" = normal spielen (die Hauptaktion zahlt ohnehin).
        } else if (!ja) {
          // Verzicht: ist noch eine reguläre Aktion frei, zahlt sie (Curse-/Temple-Muster); sonst abbrechen, die Karte bleibt auf der Hand.
          const heroIdx = ctx.cardHeroIdx;
          const casterActed = (ps.heroesActedThisTurn || []).includes(heroIdx);
          if (gs.currentPhase === 3 && !casterActed) gs._spellForcesActionConsume = true;
          else { gs._spellCancelled = true; return; }
        } else {
          const own = [];
          const alle = [pi];
          for (const e of engine.collectAoeHeroTargets(alle, {})) own.push({ owner: e.owner, heroIdx: e.heroIdx, slotIdx: -1 });
          for (const { inst } of engine.collectAoeCreatureTargets(alle, {}, ['hero', 'creature'])) own.push({ owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot });
          await sturm(engine, 'cost', own, []);
          // Die Karte erscheint in der Area-Zone, sobald der Salzsturm die Ziele erreicht hat — VOR dem Schaden.
          await engine.placeArea(pi, ctx.card);
          placiert = true;
          await ctx.aoeHit({
            side: 'own', damage: KOSTEN_SCHADEN, damageType: 'other', sourceName: CARD_NAME,
            hitDelay: 0, animDelay: 0,
          });
          await engine._delay(Math.max(0, WARTE_MS - TREFFER_NACH_MS));
          engine.log('salt_dunes_cost', { player: ps.username, damage: KOSTEN_SCHADEN });
          if (hauptFall) gs._spellFreeAction = true;   // server.js: Zusatzaktion, die Hauptaktion bleibt frei
        }
      }

      // In die Area-Zone des Spielers legen (Platzierung + `onCardEnterZone`) — bei bezahlten Kosten schon oben, vor dem Schaden.
      if (!placiert) await engine.placeArea(pi, ctx.card);
    },

    /** Ende JEDES Zuges: 40 Schaden an allen Zielen (ohne in diesem Zug beschworene Kreaturen), vorher die Schonen-Runden. */
    onTurnEnd: async (ctx) => {
      if (ctx.cardZone !== 'area') return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const zugspieler = ctx.activePlayer;
      if (zugspieler == null || zugspieler < 0) return;

      const cand = kandidaten(engine);
      if (cand.length === 0) return;

      // Zugspieler zuerst, danach in Sitzreihenfolge.
      const n = engine.playerCount();
      const geschont = new Set();
      let bezahltGesamt = 0;
      for (let k = 0; k < n; k++) {
        const pi = (zugspieler + k) % n;
        bezahltGesamt += await schonenRunde(engine, pi, cand, geschont);
      }

      const treffer = cand.filter(t => !geschont.has(t.id));
      const geschonte = cand.filter(t => geschont.has(t.id));
      await sturm(engine, 'end', treffer, geschonte);
      if (treffer.length > 0) {
        await ctx.aoeHit({
          side: 'both', damage: ZUGENDE_SCHADEN, damageType: 'other', sourceName: CARD_NAME,
          hitDelay: 0, animDelay: 0,
          heroFilter: (hero, hi, tpi) => !isAreaImmuneHero(engine, tpi, hi) && !geschont.has(heldId(tpi, hi)),
          creatureFilter: (inst) => inst.turnPlayed !== gs.turn && !isAreaImmuneInst(engine, inst) && !geschont.has(kreaturId(inst)),
        });
      }
      await engine._delay(Math.max(0, WARTE_MS - TREFFER_NACH_MS));
      engine.log('salt_dunes_tick', { turnPlayer: gs.players[zugspieler]?.username, damage: ZUGENDE_SCHADEN, protectedTargets: geschonte.length, discarded: bezahltGesamt });
      engine.sync();
    },
  },
};
