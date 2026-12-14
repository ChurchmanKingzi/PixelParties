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
//  2. Schonen-Runden in Zugreihenfolge, Zugspieler zuerst (Laser-Volley-Muster):
//     jede Runde = EINE Handkarte abwerfen („Done" beendet), danach EIN Ziel aus
//     den noch nicht geschonten Kandidaten wählen (Pflichtwahl, die Karte ist
//     schon fort). Der Zweite sieht die Wahl des Ersten (kein doppeltes Schonen).
//     Boris (`borisStapel`) darf den Abwurf ignorieren → dann wird nichts geschont.
//  3. Sturm-Animation (`play_salt_dunes_storm` → `public/app-fx-99.jsx`), dann 40
//     Schaden an allen Kandidaten ohne die Geschonten (`aoeHit`, Typ „other",
//     `side: 'both'`: Schutz, Interference, Hand-Reaktionen wie bei jedem
//     Flächenschlag). Geschonte „take no damage from this effect this turn".
//  Der Schaden fällt, wenn der Salzsturm die Ziele erreicht (`TREFFER_NACH_MS`
//  = `TREFFER_MS` in app-fx-99).
//
//  CPU: wirft nie ab, außer ein eigenes Ziel würde sonst sterben (HP ≤ 40); dann
//  schont sie es (`cpuBedroht` an Prompt und Galerie-Einträgen).
// ═══════════════════════════════════════════

const { isAreaImmuneHero, isAreaImmuneInst } = require('./_diver-helmet-shared');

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

/** Eine Schonen-Runde eines Spielers: Abwurf → Zielwahl, bis er aufhört. */
async function schonenRunde(engine, pi, cand, geschont) {
  const ps = engine.gs.players[pi];
  if (!ps) return 0;
  const boris = engine.borisStapel(pi, { source: CARD_NAME, skipVoidsEffect: true });
  let bezahlt = 0;
  for (;;) {
    const frei = cand.filter(t => !geschont.has(t.id));
    if (frei.length === 0 || (ps.hand?.length || 0) === 0) break;
    const bedroht = frei.filter(t => t.controller === pi && t.hp <= ZUGENDE_SCHADEN).length;
    const dRes = await engine.promptGeneric(pi, {
      type: 'forceDiscardCancellable',
      title: CARD_NAME,
      description: `Discard a card to protect 1 target from ${ZUGENDE_SCHADEN} damage this turn. (${bezahlt} discarded so far) — "Done" to stop.`,
      instruction: 'Click a card in your hand to discard it.',
      eligibleIndices: (ps.hand || []).map((_, i) => i),
      cancellable: true,
      cancelLabel: 'Done',
      cpuBedroht: bedroht,
    });
    if (!dRes || dRes.cancelled || dRes.cardName == null) break;
    if (await boris(1)) break;     // Boris ignoriert den Abwurf → nichts wird geschont
    const ok = await engine.actionDiscardHandCard(pi, dRes.cardName, dRes.handIndex, { source: CARD_NAME });
    if (!ok) break;
    bezahlt++;

    const wahl = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      // Die Client-Antwort trägt nur { cardName, source }: `source` = Ziel-ID, `label` = Platz (gleichnamige Ziele bleiben unterscheidbar).
      cards: frei.map(t => {
        const host = engine.gs.players[t.owner]?.heroes?.[t.heroIdx]?.name || '';
        const kurz = host.split(',')[0].split(' ').slice(-1)[0] || `Hero ${t.heroIdx + 1}`;
        const seite = t.controller === pi ? 'yours' : 'opponent';
        return {
          name: t.cardName, source: t.id, label: t.kind === 'hero' ? `Hero · ${seite}` : `${kurz} · ${t.slotIdx + 1} · ${seite}`,
          heroIdx: t.heroIdx, cpuBedroht: t.controller === pi && t.hp <= ZUGENDE_SCHADEN,
        };
      }),
      title: CARD_NAME,
      description: `Choose a target that takes no damage from ${CARD_NAME} this turn.`,
      confirmLabel: 'Protect',
      confirmClass: 'btn-success',
      cancellable: false,
    });
    const t = wahl?.cardName ? (frei.find(x => x.id === wahl.source) || frei.find(x => x.cardName === wahl.cardName)) : null;
    if (t) geschont.add(t.id);
    else break;
  }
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

  // Zusätzliche Aktion nur, solange der Spieler keine Area kontrolliert.
  inherentAction: (gs, pi, heroIdx, engine) => (gs.areaZones?.[pi] || []).length === 0,

  cpuMeta: {
    // Auch als normale Aktion spielbar, wenn die Kosten abgelehnt werden (Curse-Vertrag, wie Temple of Sacrifice).
    optionalInherent: true,
    recurringSymmetricAreaDamage: ZUGENDE_SCHADEN,
  },

  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic' || payload?.title !== CARD_NAME) return undefined;
    if (payload.type === 'confirm') {
      // Kosten zahlen (50 an allen eigenen Zielen), solange kein eigener Held dadurch stirbt.
      const pi = engine._cpuPlayerIdx;
      const heroes = (engine.gs.players[pi]?.heroes || []).filter(h => h?.name && h.hp > 0);
      return heroes.every(h => h.hp > KOSTEN_SCHADEN + 10);
    }
    if (payload.type === 'forceDiscardCancellable') return payload.cpuBedroht > 0 ? undefined : null;   // nur abwerfen, wenn ein eigenes Ziel sonst stirbt
    if (payload.type === 'cardGallery') {
      const cards = payload.cards || [];
      const c = cards.find(x => x.cpuBedroht) || cards[0];
      return c ? { cardName: c.name, source: c.source } : null;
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

      // Keine Area in Kontrolle → die Karte wurde als zusätzliche Aktion klassifiziert; die Kosten anbieten.
      if (kontrolliertKeineArea(engine, pi)) {
        const ja = await engine.promptGeneric(pi, {
          type: 'confirm',
          title: CARD_NAME,
          showCard: CARD_NAME,
          message: `Deal ${KOSTEN_SCHADEN} damage to all targets you control to play ${CARD_NAME} as an additional Action?`,
          confirmLabel: `${KOSTEN_SCHADEN} Damage!`,
          cancelLabel: 'No',
          cancellable: true,
        });
        if (!ja) {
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
          await ctx.aoeHit({
            side: 'own', damage: KOSTEN_SCHADEN, damageType: 'other', sourceName: CARD_NAME,
            hitDelay: 0, animDelay: 0,
          });
          await engine._delay(Math.max(0, WARTE_MS - TREFFER_NACH_MS));
          engine.log('salt_dunes_cost', { player: ps.username, damage: KOSTEN_SCHADEN });
        }
      }

      // In die Area-Zone des Spielers legen (Platzierung + `onCardEnterZone`).
      await engine.placeArea(pi, ctx.card);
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
