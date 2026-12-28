// ═══════════════════════════════════════════
//  CARD EFFECT: "The Yeeting"
//  Artifact (Normal, Cost 6) — HOPT
//
//  Uses targeting flow: hero selection is the
//  targeting step. Card gallery for the board
//  card happens inside resolve. Cancel on card
//  gallery returns { aborted: true } to re-enter
//  hero selection. Cancel on hero selection
//  (cancel_potion) keeps card in hand.
// ═══════════════════════════════════════════

const Buch = require('./_ertragsbuch');
const LOHNT_AB = 55;   // CPU: so viel muss die Karte wert sein (eine kleine Creature ~40) — der eigene Hero nimmt dafür 150 Schaden

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: wird die gespielte Karte in der Kette NEGIERT, läuft ihr `resolve` nie — das „1 pro Zug"-Limit ist trotzdem verbraucht (Engine: `_noteFizzledPlay`).
  onFizzledPlay: ({ engine, pi }) => { engine.claimHOPT('the-yeeting', pi); },

  isTargetingArtifact: true,
  // W64b: kein `deferBroadcast` mehr — der Auftritt kommt zentral (Auftritts-Puffer) VOR dem ersten Effektschritt, nach der letzten abbrechbaren Wahl.

  // ── CPU prompt routing (fast heuristic, NO nested MCTS) ───────────
  // Previous implementation routed both prompts through nested MCTS
  // (`mctsPickFromOptions`), which spun several full rest-of-turn
  // rollouts per option per prompt — long enough to time out the live
  // CPU turn (15+ min freezes observed). Replaced with a fast scoring
  // heuristic:
  //
  //   • Yeeter pick: highest current HP own Hero that survives the
  //     150 self-damage (HP ≥ 151). If none would survive, pick the
  //     highest HP anyway (rare; better than abstaining).
  //
  //   • Destroy pick: `_ertragsbuch.js` (was hat der Gegner von der Karte?), dieselbe Rechnung in `cpuShouldPlay`.
  cpuResponse(engine, kind, payload) {
    // Die Engine sendet für Ziel-Prompts ausschließlich 'effectTarget'
    // (_engine.js `_getCpuTargetResponse`, _cpu.js Zeile ~5349) — 'target'
    // wird NIRGENDS gesendet. Der frühere Guard `if (kind !== 'target')`
    // hat die ganze Heuristik unten deshalb nie erreicht.
    if (kind !== 'effectTarget' && kind !== 'target') return undefined;
    const { validTargets } = payload || {};
    if (!Array.isArray(validTargets) || validTargets.length === 0) return undefined;

    const cpuIdx = engine._cpuPlayerIdx;
    if (cpuIdx < 0) return undefined;

    const hasNonHero = validTargets.some(t => t.type && t.type !== 'hero' && !engine.zaehltAlsHeld?.(t.cardInstance));   // W79: ein Bull (zählt als Hero) gehört zur ersten Wahl

    // ── Prompt 1: yeeter pick (own Hero takes 150 self-damage) ───────
    if (!hasNonHero) {
      const heroOpts = validTargets.filter(t =>
        t.type === 'hero' && t.owner === cpuIdx,
      );
      if (heroOpts.length === 0) return undefined;
      if (heroOpts.length === 1) return [heroOpts[0].id];

      const ps = engine.gs.players[cpuIdx];
      const survivors = heroOpts.filter(t => (ps.heroes?.[t.heroIdx]?.hp || 0) > 150);
      const pool = survivors.length > 0 ? survivors : heroOpts;
      let bestHp = -1, picked = null;
      for (const t of pool) {
        const hp = ps.heroes?.[t.heroIdx]?.hp || 0;
        if (hp > bestHp) { bestHp = hp; picked = t; }
      }
      return picked ? [picked.id] : undefined;
    }

    // ── Prompt 2: destroy pick (most valuable enemy card) ────────────
    const viable = validTargets.filter(t => {
      if (t.owner === cpuIdx) return false;
      if (t._cardInstance?.counters?.immovable) return false;
      return true;
    });
    if (viable.length === 0) return undefined;

    // Ertragsbuch (Spielgestalter 28.12.2026): die Karte, von der der Gegner am meisten hat. Lohnt keine die 150 Eigenschaden, wird die abbrechbare Wahl abgelehnt.
    const best = Buch.bestesZiel(engine, cpuIdx, viable);
    return best && best.w >= LOHNT_AB ? [best.t.id] : [];
  },

  // ── CPU-Gate ──────────────────────────────────────────────────────
  // `canActivate` darf NICHT enger werden: der Kartentext erlaubt auch
  // das eigene Brett als Ziel, und Menschen nutzen das (eigenen
  // Pollution-Permanent wegräumen o.Ä.). Die CPU dagegen zerstört
  // ausschließlich GEGNERISCHE Karten — ohne solche würde sie die Karte
  // anspielen, im Ziel-Prompt ablehnen und der Zug bräche mit
  // `{ aborted: true }` ab (in Runde 1 unter Erst-Runden-Schutz war das
  // garantiert der Fall). Das Gate stellt deshalb exakt dieselbe Frage,
  // die `cpuResponse` gleich beantworten wird — dieselbe Bewertungs-
  // funktion, damit Gate und Entscheidung nicht auseinanderlaufen
  // können.
  cpuShouldPlay(engine, pi) {
    return (Buch.bestesZiel(engine, pi, _collectBoardTargets(engine.gs, engine))?.w || 0) >= LOHNT_AB;
  },

  canActivate(gs, pi) {
    const hoptKey = `the-yeeting:${pi}`;
    if (gs.hoptUsed?.[hoptKey] === gs.turn) return false;
    return _hasNonHeroCards(gs);
  },

  // W28a (Al, 21.10.2026: „'you control' = aktuelle Kontrolle, nicht Besitzer"): „a Hero you control" = `getControlledHeroTargets` (abgegebener eigener Held nein,
  // uebernommener Gegnerheld ja; ID/`owner` = Brettseite des Helden).
  getValidTargets(gs, pi, engine) {
    // W31a (Al, 22.10.2026: „temporäre Heroes sind mögliche Ziele, auch wenn der Schaden verpufft"): auch ein temporär übernommener (Charme-)Gegnerheld ist Ziel/Kostenträger;
    // der Schaden verpufft dort (Charme Lv3), die Kosten sind bezahlt.
    if (engine) {
      // W79 (White Sacrificial Bull): eine Kreatur, die auch als Hero zählt, ist ein „Hero you control" (150 Schaden).
      const bullen = (engine.heldKreaturen?.(pi) || []).map(b => {
        const seite = engine.physicalSide(b);
        return { id: `equip-${seite}-${b.heroIdx}-${b.zoneSlot}`, type: 'equip', owner: seite, heroIdx: b.heroIdx, slotIdx: b.zoneSlot, cardName: b.name, cardInstance: b };
      });
      return [...engine.getControlledHeroTargets(pi), ...bullen];
    }
    const ps = gs.players[pi];
    const targets = [];
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      const h = ps.heroes[hi];
      if (!h?.name || h.hp <= 0) continue;
      targets.push({ id: `hero-${pi}-${hi}`, type: 'hero', owner: pi, heroIdx: hi, cardName: h.name });
    }
    return targets;
  },

  targetingConfig: {
    description: 'Choose which Hero to Yeet! (Takes 150 damage)',
    confirmLabel: '💪 This one!',
    confirmClass: 'btn-warning',
    cancellable: true,
    maxTotal: 1,
  },

  validateSelection(selectedIds) {
    return selectedIds?.length === 1;
  },

  animationType: 'none',

  resolve: async (engine, pi, selectedIds) => {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return { cancelled: true };

    // HOPT: hier nur PRUEFEN. Beansprucht wird erst, wenn das Ziel
    // feststeht (s.u.) — sonst blieb die Sperre nach einem Abbruch der
    // Zielwahl stehen und die Karte war in der Hand unspielbar (Als
    // Befund 26.9.).
    if (engine.gs.hoptUsed?.[`the-yeeting:${pi}`] === engine.gs.turn) return { cancelled: true };

    // Parse selected hero
    const match = (selectedIds[0] || '').match(/^hero-(\d+)-(\d+)$/);
    // W79 (White Sacrificial Bull): die „Hero you control" darf auch eine Kreatur sein, die als Hero zählt (`equip-<Seite>-<Held>-<Platz>`).
    const bullMatch = !match ? (selectedIds[0] || '').match(/^equip-(\d+)-(\d+)-(\d+)$/) : null;
    let bullInst = null;
    if (bullMatch) {
      bullInst = engine.heldKreaturen(pi).find(b => engine.physicalSide(b) === parseInt(bullMatch[1]) && b.heroIdx === parseInt(bullMatch[2]) && b.zoneSlot === parseInt(bullMatch[3])) || null;
      if (!bullInst) return { cancelled: true };
    } else if (!match) return { cancelled: true };
    const heroIdx = bullInst ? bullInst.heroIdx : parseInt(match[2]);
    const heroSeite = bullInst ? engine.physicalSide(bullInst) : parseInt(match[1]);   // W28a: Brettseite des gewaehlten (kontrollierten) Helden
    const hero = bullInst ? { name: bullInst.name, hp: 1 } : gs.players[heroSeite]?.heroes?.[heroIdx];
    if (!hero?.name || hero.hp <= 0) return { cancelled: true };
    if (!bullInst && engine.heroSideOf(heroSeite, hero) !== pi) return { cancelled: true };   // „a Hero you control": nur der aktuelle Kontrolleur

    // ── Select non-Hero card from board (click-to-target) ──
    const boardTargets = _collectBoardTargets(gs, engine);
    if (boardTargets.length === 0) return { cancelled: true };

    const negationen = engine.negationsStand();
    const cardPick = await engine.promptEffectTarget(pi, boardTargets, {
      maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
      title: 'The Yeeting — Choose Target',
      // Der CPU-Dispatch in `_getCpuTargetResponse` schlägt `config.source
      // || config.title` als Kartenname nach. Ohne `source` landete hier
      // `loadCardEffect('The Yeeting — Choose Target')` → null, die
      // `cpuResponse` unten war toter Code und die CPU fiel auf
      // "cancellable → ablehnen" zurück. Dieselbe Falle wie in charme.js.
      source: 'The Yeeting',
      description: `${hero.name} will yeet into it! Choose a card to destroy.`,
      confirmLabel: '💥 YEET!',
      confirmClass: 'btn-danger',
      cancellable: true,
      ersterZugSelbst: true,
      exclusiveTypes: true,
      maxPerType: { hero: 1, equip: 1, ability: 1, perm: 1, area: 1, surprise: 1, coolnessStackTop: 1 },
    });

    if (!cardPick || cardPick.length === 0) {
      // In der Zielwahl negiert (Surprise, Schutz des Ziels): die Karte ist gespielt und ganz negiert, kein Abbruch.
      if (engine.negiertSeit(negationen)) {
        if (!engine.claimHOPT('the-yeeting', pi)) return { cancelled: true };
        engine.sync();
        return true;
      }
      // Cancelled — go back to hero selection
      return { aborted: true };
    }

    // Find the card instance
    const sel = boardTargets.find(t => t.id === cardPick[0]);
    if (!sel) return { aborted: true };

    const targetInst = sel._cardInstance;
    if (!targetInst) return { aborted: true };

    if (targetInst.counters?.immovable) {
      engine.log('yeet_blocked', { card: sel.cardName, reason: 'immovable' });
      return { aborted: true };
    }

    // Ab hier ist die Karte gespielt: jetzt erst „1 pro Zug" beanspruchen.
    if (!engine.claimHOPT('the-yeeting', pi)) return { cancelled: true };

    // ── Ram animation ──
    // Die Seite, auf der die Karte LIEGT (Crimson Web haengt beim Gegner
    // des Besitzers) — dorthin laeuft der Dash, dort explodiert es.
    const tgtOwner = typeof engine.physicalSide === 'function' ? engine.physicalSide(targetInst) : targetInst.owner;
    const tgtHeroIdx = targetInst.heroIdx;
    const tgtZoneSlot = targetInst.zoneSlot;
    const tgtZoneType = targetInst.zone; // 'support', 'ability', 'permanent', etc.

    const ramEvent = {
      sourceOwner: heroSeite, sourceHeroIdx: heroIdx,
      targetOwner: tgtOwner, targetHeroIdx: tgtHeroIdx >= 0 ? tgtHeroIdx : 0,
      cardName: hero.name, duration: 1200,
    };
    if (tgtZoneType === 'ability') {
      ramEvent.targetZoneType = 'ability';
      ramEvent.targetZoneSlot = tgtZoneSlot;
    } else if (tgtZoneType === 'permanent') {
      ramEvent.targetZoneType = 'permanent';
      ramEvent.targetPermId = targetInst.counters?.permId || targetInst.id;
    } else if (tgtZoneType === 'area') {
      // Area zones are owner-scoped only (no heroIdx / zoneSlot), so the
      // frontend selector keys on `[data-area-zone][data-area-owner]` —
      // see play_ram_animation handler.
      ramEvent.targetZoneType = 'area';
    } else if (tgtZoneType === 'surprise') {
      // v1365 (Als Befund): Surprise Zone als eigenes Ziel — der Dash lief
      // sonst (zoneSlot -1) zum Helden.
      ramEvent.targetZoneType = 'surprise';
    } else if (tgtZoneSlot >= 0) {
      ramEvent.targetZoneSlot = tgtZoneSlot;
    }
    engine._broadcastEvent('play_ram_animation', ramEvent);
    await engine._delay(300);

    // 💥 Explosion on impact
    const explEvent = { type: 'explosion', owner: tgtOwner };
    if (tgtZoneType === 'ability') {
      explEvent.heroIdx = tgtHeroIdx;
      explEvent.zoneSlot = tgtZoneSlot;
      explEvent.zoneType = 'ability';
    } else if (tgtZoneType === 'permanent') {
      explEvent.heroIdx = 0;
      explEvent.zoneSlot = -1;
      explEvent.zoneType = 'permanent';
      explEvent.permId = targetInst.counters?.permId || targetInst.id;
    } else if (tgtZoneType === 'area') {
      explEvent.heroIdx = -1;
      explEvent.zoneSlot = -1;
      explEvent.zoneType = 'area';
    } else if (tgtZoneType === 'surprise') {   // v1365
      explEvent.heroIdx = tgtHeroIdx;
      explEvent.zoneSlot = -1;
      explEvent.zoneType = 'surprise';
    } else if (tgtHeroIdx >= 0) {
      explEvent.heroIdx = tgtHeroIdx;
      explEvent.zoneSlot = tgtZoneSlot >= 0 ? tgtZoneSlot : -1;
    }
    engine._broadcastEvent('play_zone_animation', explEvent);
    await engine._delay(200);

    const dmgSource = { name: 'The Yeeting', owner: pi, heroIdx: -1 };   // Artifact-Schaden „im luftleeren Raum" (Spielgestalter 25.12.2026, Nr. 112)

    // ── Zerstoerungs-Reaktion ZUERST (v1057, Als Regel 14.9.) ────────
    // „Negate that card or effect — die ganze Karte, ausser was schon
    // resolved ist", und gemeint ist LOGISCHE Abhaengigkeit, nicht
    // Code-Reihenfolge: bei „Deal 150 damage. If this kills, remove 1
    // card" MUSS der Schaden vorher fallen. Hier nicht — der Recoil ist
    // keine Voraussetzung fuer die Zerstoerung, er stand nur zufaellig
    // zuerst im Code. Al 14.9.: „Aus Benutzer-Sicht passieren bei
    // Yeeting der Recoil und das Removal gleichzeitig", und bei einer
    // Negation faellt BEIDES weg.
    //
    // Das Fenster deshalb VOR den Recoil gezogen. Es negiert nur, wenn
    // der Verteidiger wirklich reagiert; sonst laeuft alles wie bisher.
    const geschuetzt = engine._ersterZugZiel({ ...sel, cardInstance: targetInst }, pi);
    if (!geschuetzt) {
      const _opferSeite = targetInst.controller ?? targetInst.owner;
      const negiert = await engine._checkDestroyReactions(_opferSeite, targetInst.name, dmgSource, {
        sourceOwner: pi, sourceName: 'The Yeeting',
        victimZone: targetInst.zone, victimInst: targetInst,
      });
      if (negiert) {
        engine.log('yeet_negated', { card: sel.cardName });
        engine.sync();
        return true;
      }
    }

    // ── Deal 150 artifact damage to the Hero ──
    if (bullInst) await engine.actionDealCreatureDamage(dmgSource, bullInst, 150, 'artifact', { sourceOwner: pi, festesZiel: true });   // W79: der Bull zahlt die 150 Schaden
    else await engine.actionDealDamage(dmgSource, hero, 150, 'artifact', { festesZiel: true });   // Selbstkosten des gewaehlten eigenen Helden (Als Ruling 9.10.)
    engine.sync();
    await engine._delay(400);

    // Erste-Runden-Immunität: an der geschützten Karte verpufft The Yeeting, der Rückstoß trifft den eigenen Hero trotzdem (Spielgestalter 23.12.2026).
    if (geschuetzt) {
      engine.log('target_fizzled', { reason: 'first-turn protection', chosen: 1, kept: 0, by: 'The Yeeting' });
      engine.sync();
      return true;
    }

    // ── Destroy the selected card ──
    if (sel.type === 'coolnessStackTop') {
      await engine.actionPopCoolnessStackTo(targetInst.owner, 'discard', { source: 'The Yeeting' });
    } else {
      // Area protection window — Wowhalla and any future Area card
      // with `onAreaTargetedByOpponent` gets a chance to negate.
      if (sel.type === 'area') {
        const negated = await engine.tryAreaProtection(targetInst, dmgSource, pi);
        if (negated) {
          engine.log('yeet_negated_by_area', { card: sel.cardName });
          engine.sync();
          return true;
        }
      }
      // Zone-anchored board→discard flight. Without this the client's
      // diff-based fly-out resolves the source by CARD NAME and always
      // animates from the LEFT-MOST same-named card (wrong slot when
      // duplicates exist). Fired BEFORE the destroy (source slot still
      // rendered); the frontend's pending-bucket suppresses the
      // duplicate name-keyed diff animation. Area has its own engine
      // area→discard broadcast; Coolness-Stack tops fly via
      // actionPopCoolnessStackTo; Permanents aren't name-captured — so
      // scope to support / ability / surprise only. See
      // cards/effects/CARD_API.md "Removing a board card to a pile".
      // KEIN eigener play_pile_transfer: `actionDestroyCard` sendet den
      // zonenverankerten Flug selbst — und zwar NACH allen Abbruchpfaden
      // (Immunität, Gate, Monias Schutz). Ein zusätzlicher Broadcast hier
      // ergäbe einen Doppelflug; stand er wie früher VOR dem Aufruf, flog
      // die Karte sogar bei einer abgewehrten Zerstörung. Wer eine EIGENE
      // Leichen-Animation besitzt, übergibt `{ skipPileTransfer: true }`.
      // Starb der Held am Rückstoß, hat das Aufräumen sein Equip/Attachment schon abgelegt — nicht ein zweites Mal.
      if (engine.cardInstances.includes(targetInst) && targetInst.zone === tgtZoneType) await engine.actionDestroyCard(dmgSource, targetInst);
    }

    engine.log('the_yeeting', {
      player: ps.username, hero: hero.name,
      destroyed: sel.cardName, zone: targetInst.zone,
    });
    engine.sync();
    return true;
  },
};

// ── HELPERS ──

function _hasNonHeroCards(gs) {
  for (let p = 0; p < gs.players.length; p++) {
    const ps = gs.players[p];
    for (let hi = 0; hi < 3; hi++) {
      for (let si = 0; si < (ps.supportZones?.[hi] || []).length; si++) {
        if (((ps.supportZones[hi] || [])[si] || []).length > 0) return true;
      }
    }
    for (let hi = 0; hi < 3; hi++) {
      for (let si = 0; si < (ps.abilityZones?.[hi] || []).length; si++) {
        if (((ps.abilityZones[hi] || [])[si] || []).length > 0) return true;
      }
    }
    if ((ps.permanents || []).length > 0) return true;
    for (let hi = 0; hi < 3; hi++) {
      if ((ps.surpriseZones?.[hi] || []).length > 0) return true;
    }
    if ((ps.coolnessStack || []).length > 0) return true;   // W19a: die Stack-Spitze ist ein gültiges Ziel (_targeting-shared.coolnessSpitzeZiel)
  }
  if (gs.areaZones) {
    for (let p = 0; p < gs.players.length; p++) {
      if ((gs.areaZones[p] || []).length > 0) return true;
    }
  }
  return false;
}

// v704: Sammler der Nicht-Helden-Brettkarten (inkl. verdeckter
// Surprises) nach `_targeting-shared.collectNonHeroBoardTargets`
// verschoben — zweiter Nutzer ist Destructive Puppet Shishi.
const { collectNonHeroBoardTargets: _collectBoardTargets } = require('./_targeting-shared');
