// ═══════════════════════════════════════════
//  CARD EFFECT: "Curse"
//  Spell (Decay Magic Lv0, Attachment)
//
//  Attach to ANY Hero (either side). While
//  attached, the host Hero's Attack stat is
//  forced to 0 — the engine's `actionGrantAtk` /
//  `actionRevokeAtk` / `grantTempHeroAtk` and the
//  temp-atk-expiry sweep all detect `cursed` and
//  route ATK mutations into a hidden
//  `hero._cursedAtkSuppressed` accumulator
//  instead of `hero.atk`. The displayed stat
//  stays pinned at 0 for the duration; on
//  cleanse, the accumulator restores the full
//  pre-curse + during-curse total.
//
//  Inherent additional Action: while 1+ Heroes
//  on the board fulfil the condition (carry a
//  cleansable status AND have no Spell already
//  attached to them), Curse is playable as a
//  free additional Action.
//
//  Two play modes — distinguished by Action-Phase
//  state at the moment of cast:
//
//    A) "Normal Action mode" — Action Phase,
//       caster Hero has NOT yet acted this turn.
//       Target list shows EVERY alive Hero with
//       a free Support Zone. If the picked Hero
//       happens to qualify (status + no spell),
//       the engine's inherent grant covers it
//       and Action Phase continues. If the picked
//       Hero does NOT qualify, this play converts
//       to a normal Action — `gs._spellForcesActionConsume`
//       is stamped, server.js's post-onPlay flip
//       rebinds `isInherentAction = false`, and
//       the standard auto-advance to Main Phase 2
//       fires.
//
//    B) "Inherent additional mode" — Main Phase 1
//       / Main Phase 2 / Action Phase post-acted.
//       Target list restricted to QUALIFYING
//       Heroes only (status + no spell).
//
//  Status-Immunität (Spielgestalter-Entscheidung 17.11.2026, ATT-15): Ist der Wirt beim Anlegen gegen negative Status immun (Light Ball, Johanna,
//  `negative_status_immune` …), bleibt die Karte wirkungslos in der Support Zone liegen (kein Status, ATK unberührt) — ABER sobald die Immunität
//  endet, greift der Fluch (ATK auf 0, Status `cursed`); kommt sie später dazu, ruht er wieder (ATK kommt zurück). Vertrag `statusFolgtImmunitaet`
//  (`_attachment-shared.js`, Abgleich in `engine.sync`).
//
//  ── HEIL-LISTEN (Spielgestalter-Entscheidung 18.11.2026) ──────────
//  „Cursed" steht in den Heil-Listen (Cure, Beer, Juice, Tea, Coffee …), AUCH WENN die Karte gerade ruht: `countsAsNegativeStatus` führt sie dann als eigenen
//  `attach:<instId>`-Eintrag („Cursed (Curse)"), wie Stowaway und Decisive Defeat. Wählt man ihn, geht genau diese Karte in die Ablage ihres ursprünglichen Besitzers
//  (die ATK bleibt unberührt — ein ruhender Fluch hat sie nie gesperrt); Cure zählt ihn als einen entfernten Effekt (+100 HP). Aktiv steht nur der Status `cursed` in
//  der Liste (kein Doppeleintrag; der `attach:`-Eintrag entfällt, solange der Wirt `cursed` trägt).
//
//  Boolean status — multiple Curse copies on the
//  same Hero all bind the same single `cursed`
//  status (no extra suppression from a second
//  copy). The card still occupies a Support slot
//  per Attachment rules; cleanse routes every
//  attached copy to its caster's discard.
//
//  Cleansable — Juice / Beer / Cure / anything
//  with the `_viaCleanse` flag triggers the
//  `onStatusRemoved` cascade that restores the
//  host's ATK and discards every Curse copy.
// ═══════════════════════════════════════════

const { getNegativeStatuses } = require('./_hooks');
const { candidateHosts, pickAttachmentHost, placeAttachment, anhaengselUmgelenkt, statusErgebnisBuchen } = require('./_attachment-shared');
const { opponentOfGs } = require('./_opp');

const CARD_NAME = 'Curse';
const STATUS_NAME = 'cursed';

/** True iff the hero qualifies for Curse's inherent grant: carries
 *  at least one cleansable status, has no Spell currently attached,
 *  AND has at least one free Support Zone slot to host Curse.
 *
 *  The free-slot check is load-bearing for the inherent-action gate
 *  (`_anyHeroQualifies` below): without it, a hero whose Support Zone
 *  is completely full of non-Spell cards (3 Equipment artifacts, say)
 *  would still "qualify", `inherentAction` would return true, Curse
 *  would appear playable in Main Phase / post-acted Action Phase, the
 *  player would click it… and the cast would silently fizzle inside
 *  `onPlay` (the `if (targetSlot === undefined) return;` branch). The
 *  card text — and the inherent grant — only makes sense for a Hero
 *  that can physically receive the Attachment, so the free-slot
 *  requirement belongs in the qualification predicate.
 */
function _heroQualifiesForCurse(engine, hero, ownerIdx, heroIdx) {
  if (!hero?.name || hero.hp <= 0) return false;
  // W24a (N1-10): „afflicted by at least 1 status effect" = JEDER negative Status — auch die nicht heilbaren (`nulled`: Null Zone „counts as a
  // status effect"; `soul_transmitted`). Vorher nur die heilbaren (`getCleansableStatuses`).
  const negativ = getNegativeStatuses();
  const hasStatus = negativ.some(k => hero.statuses?.[k]);
  if (!hasStatus) return false;
  // Walk the Support Zones once: a) require at least one empty slot,
  // b) reject if any slot's top card is a Spell (Curse can't stack
  // onto a Hero already carrying a Spell attachment).
  const cardDB = engine._getCardDB();
  const zones = engine.gs.players[ownerIdx]?.supportZones?.[heroIdx] || [];
  let hasFreeSlot = false;
  for (let si = 0; si < zones.length; si++) {
    const slot = zones[si] || [];
    if (slot.length === 0) { hasFreeSlot = true; continue; }
    if (engine.platzVerdeckt(ownerIdx, heroIdx, si)) continue;   // verdeckt: keine Identität
    const top = slot[slot.length - 1];
    const cd = cardDB[top];
    if (cd?.cardType === 'Spell') return false;
  }
  if (!hasFreeSlot) return false;
  return true;
}

/** Walks both sides for any Hero meeting the Curse condition. Used
 *  by `inherentAction` (engine-level "any qualifying target?") and
 *  by the post-target reclassification in onPlay. */
function _anyHeroQualifies(engine) {
  const gs = engine.gs;
  for (let p = 0; p < engine.playerCount(); p++) {
    const ps = gs.players[p];
    for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
      if (_heroQualifiesForCurse(engine, ps.heroes[hi], p, hi)) return true;
    }
  }
  return false;
}

/** Count live Curse Attachments on a (owner, heroIdx) slot. */
function _countCursesOnHero(engine, ownerIdx, heroIdx, excludeInstId = null) {
  let n = 0;
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    if (inst.name !== CARD_NAME) continue;
    if (inst.owner !== ownerIdx) continue;
    if (inst.heroIdx !== heroIdx) continue;
    if (excludeInstId != null && inst.id === excludeInstId) continue;
    n++;
  }
  return n;
}

/**
 * Den Fluch an einem Helden anlegen: ATK sichern und auf 0 setzen, Status `cursed`. EINE Stelle fuer das Spielen der Karte (`onPlay`) UND das Umhaengen an einen anderen Wirt
 * (`attachmentMovedToHost`, Inheritance Ceremony 12.10.).
 */
async function fluchAnlegen(engine, appliedBy, owner, heroIdx) {
  const targetHero = engine.gs.players[owner]?.heroes?.[heroIdx];
  if (!targetHero?.name || targetHero.hp <= 0) return false;
  // Tea (Status übertragen) hat `cursed` am neuen Wirt schon per `addHeroStatus` angelegt, aber ohne ATK-Sperre (die macht nur diese Funktion): Status da, Zwischenspeicher leer
  // → die Sperre jetzt nachholen. Mit Zwischenspeicher (zweite Kopie, Doomed Pirate) ist der Wirt schon gesperrt: nichts zu tun.
  const statusSchonDa = !!targetHero.statuses?.cursed;
  if (statusSchonDa && targetHero._cursedAtkSuppressed !== undefined) return false;
  // Wehrt der Wirt den Status ab (Light Ball, Immunität …), bleibt seine ATK unberührt — wie bei Polymorph/Shrink. Sonst stünde er ohne Status (nichts zum Heilen) auf ATK 0.
  if (!statusSchonDa && engine.heroBlocksStatusNow?.(owner, heroIdx, STATUS_NAME, { appliedBy, festesZiel: true })) return false;
  // Snapshot the live ATK so the cleanse path can restore it.
  // Subsequent grant/revoke/temp-atk while cursed will accumulate
  // into this same slot (see _isHeroAtkSuppressed in _engine.js).
  // (Hält Doomed Pirate den Helden schon fest, steht der Gesamtwert bereits im Zwischenspeicher und die sichtbare ATK ist 0: nichts überschreiben.)
  const schonGesperrt = targetHero._cursedAtkSuppressed !== undefined;
  if (!schonGesperrt) targetHero._cursedAtkSuppressed = targetHero.atk || 0;
  const dropAmount = schonGesperrt ? 0 : (targetHero.atk || 0);
  // ★ v1087: das ABSENKEN laeuft bewusst weiter direkt — zu
  // diesem Zeitpunkt ist `cursed` noch NICHT gesetzt, der Trichter
  // wuerde den Abzug also sichtbar buchen statt in den
  // Zwischenspeicher. Der Broadcast bleibt deshalb hier; die
  // ATK-Auren erfahren es ueber den Hook unten am Trichter, wenn
  // der Fluch faellt.
  targetHero.atk = 0;   // engine-direkt-ok: Fluch-Buchhaltung (ATK in den Zwischenspeicher), das Tor ist `addHeroStatus` unten — abgewehrt, kommt die ATK zurück
  if (dropAmount > 0) {
    engine._broadcastEvent('fighting_atk_change', { owner, heroIdx, amount: -dropAmount });
  }
  // `festesZiel`: „the Hero this Spell is attached to" — der Wirt wurde schon gewählt (Als Ruling 9.10., wie Polymorph/Shrink/Berserk). Ohne die Option
  // schluckt Submerged („Jump in the River") den Status, obwohl die ATK schon auf 0 steht.
  if (!statusSchonDa) await engine.addHeroStatus(owner, heroIdx, STATUS_NAME, { appliedBy, source: CARD_NAME, animationType: 'dark_swarm', festesZiel: true });
  if (!targetHero.statuses?.[STATUS_NAME] && !schonGesperrt && targetHero._cursedAtkSuppressed !== undefined) {
    // Der Status wurde doch abgewehrt (z. B. Effekt-Immunität): die gesicherte ATK zurückgeben (ohne `cursed` bucht der Trichter sichtbar).
    const zurueck = targetHero._cursedAtkSuppressed;
    delete targetHero._cursedAtkSuppressed;
    engine._applyHeroAtkDelta(targetHero, owner, heroIdx, zurueck);   // engine-direkt-ok: Rückgabe der gesicherten ATK (Status abgewehrt)
    return false;
  }
  // Marke „dieser Status gehoert dieser Karte" (wie Polymorph/Shrink): ohne sie findet `engine.anhaengselFuerStatus` die Karte nicht (Tea: Status übertragen).
  const st = targetHero.statuses?.[STATUS_NAME];
  if (st && !st._fromAttachment) st._fromAttachment = CARD_NAME;
  return true;
}

/**
 * Zustands-Abgleich (`statusFolgtImmunitaet`): die ATK-Sperre des Fluchs wie in `fluchAnlegen` — der Abgleich setzt den Status `cursed` selbst (vor `einsetzen`), diese Funktion sichert die ATK
 * in den Zwischenspeicher und setzt sie auf 0. Idempotent (zweite Kopie, Doomed Pirate halten den Zwischenspeicher schon).
 */
function atkSperreEinsetzen(engine, targetHero, owner, heroIdx) {   // `targetHero` wie in `fluchAnlegen`: dieselbe begründete Ausnahme des ATK-Trichter-Wächters (Absenken direkt, Wert im Zwischenspeicher)
  if (targetHero._cursedAtkSuppressed !== undefined) return;
  const alt = targetHero.atk || 0;
  targetHero._cursedAtkSuppressed = alt;
  targetHero.atk = 0;   // engine-direkt-ok: Fluch-Buchhaltung (Abgleich setzt den Status selbst)
  if (alt > 0) engine._broadcastEvent('fighting_atk_change', { owner, heroIdx, amount: -alt });
}

/** Gegenstück: der Abgleich hat `cursed` schon genommen — die gesicherte ATK kommt zurück (wie beim Abgang der letzten Kopie; Doomed Pirate hält sie weiter fest). Idempotent. */
function atkSperreLoesen(engine, hero, owner, heroIdx) {
  if (hero._cursedAtkSuppressed === undefined || engine._isHeroAtkSuppressed(hero)) return;
  const restored = hero._cursedAtkSuppressed || 0;
  delete hero._cursedAtkSuppressed;
  if (restored > 0) engine._applyHeroAtkDelta(hero, owner, heroIdx, restored);   // engine-direkt-ok: Rückgabe der gesicherten ATK (Fluch weg)
}

module.exports = {
  /** Umhaengen (Inheritance Ceremony): der Fluch liegt jetzt an einem anderen Helden — dort anlegen (am alten hat ihn `onCardLeaveZone` genommen). */
  async attachmentMovedToHost(engine, inst, { toOwner, toHeroIdx }) {
    const ok = await fluchAnlegen(engine, inst.originalOwner ?? toOwner, toOwner, toHeroIdx);
    statusErgebnisBuchen(engine, inst, ok || !!engine.gs.players[toOwner]?.heroes?.[toHeroIdx]?.statuses?.cursed, toOwner, toHeroIdx, STATUS_NAME);   // 17.11.2026: Status-Immunität des neuen Wirts → Karte ruht
    engine.sync();
  },

  // Spielgestalter-Entscheidung 17.11.2026 (ATT-15): der Status (und mit ihm die ATK-Sperre) folgt der Status-Immunität des Wirts.
  statusFolgtImmunitaet: {
    status: STATUS_NAME,
    einsetzen(engine, inst, hero, owner, heroIdx) { atkSperreEinsetzen(engine, hero, owner, heroIdx); },
    ruhen(engine, inst, hero, owner, heroIdx) { atkSperreLoesen(engine, hero, owner, heroIdx); },
  },

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'dark_swarm' }, impactMs: 260,
  },

  // ★ v1112 (Als Vorgabe 15.9.): „Wird im Puzzle Mode einem Hero
  // [ein Anhaengsel] in die Support Zone getan, soll er automatisch
  // das Puzzle [mit dem Effekt] beginnen. Dasselbe gilt fuer ALLE
  // Attachments, die Statuseffekte applyen."
  //
  // Im Puzzle laeuft kein `onPlay` — die Karte wird direkt in die Zone
  // gesetzt. `attachmentStatus` sagt dem Puzzle-Aufbau, welcher Status
  // dazugehoert; er legt ihn beim Start an.
  attachmentStatus: 'cursed',

  /**
   * CPU: der Gegner-Hero mit dem höchsten Attack-Wert, der noch nicht verflucht ist. NIE ein eigener Hero, solange ein Gegner wählbar ist — auch nicht, wenn alle Gegner geschützt sind (dann verpufft
   * der Fluch; Spielgestalter 28.12.2026: „das fizzelt besser, als ein eigenes Ziel zu schwächen"). Bleiben nur eigene Plätze und ist die Wahl Pflicht (Chaos-Diamond): der schwächste Angreifer.
   */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'effectTarget') return undefined;
    const pi = promptData?.playerIdx ?? engine._cpuPlayerIdx, l = (promptData?.validTargets || []).filter(t => t && !t.ineligible && t.heroIdx != null);
    const held = (t) => engine.gs.players[t.owner]?.heroes?.[t.heroIdx], eigen = (t) => engine.heroSideOf(t.owner, held(t)) === pi, atk = (t) => (held(t)?.statuses?.cursed ? 0 : held(t)?.atk || 0);
    const feind = l.filter(t => held(t)?.name && !eigen(t)).sort((a, b) => atk(b) - atk(a))[0];
    const schutzlos = (t) => engine.gs.firstTurnProtectedPlayer !== t.owner && !held(t)?.statuses?.shielded;
    if (feind && promptData?.config?.cancellable && !l.some(t => !eigen(t) && schutzlos(t))) return [];                       // abbrechbar und alle geschützt: Karte behalten
    if (feind) return [feind.id];
    if (promptData?.config?.cancellable && !engine._abbruchGesperrt(pi)) return [];
    const eigenes = l.filter(t => held(t)?.name).sort((a, b) => atk(a) - atk(b))[0];
    return eigenes ? [eigenes.id] : undefined;
  },
  // Spielgestalter-Entscheidung 18.11.2026: auch die RUHENDE Karte steht in den Heil-Listen (`attach:`-Eintrag, s. Kopf).
  countsAsNegativeStatus: true,
  negativeStatusLabel: 'Cursed (Curse)',
  negativeStatusIcon: '🧿',

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).

  // CPU: auch als NORMALE Aktion in der Action Phase spielbar (Als Auftrag 5.10.) —
  // `_cpu.js` lässt inhärente Karten dort sonst aus (Vertrag `optionalInherent`).
  cpuMeta: { optionalInherent: true },

  // Ob sie als Zusatzaktion zählt, entscheidet erst eine Wahl beim Auflösen: vorher negiert kostet sie die Action (Engine: `zusatzaktionBeiNegationVerloren`, Spielgestalter 22.12.2026).
  zusatzaktionNachWahl: true,
  zielZaehltAlsZusatzaktion: (engine, { ziel }) => _heroQualifiesForCurse(engine, engine.gs.players[ziel.owner]?.heroes?.[ziel.heroIdx], ziel.owner, ziel.heroIdx),
  // ── Inherent grant ──
  // True iff ANY alive Hero on the board (own or opp) qualifies for
  // Curse's condition. Mirrors the engine's pattern of script-driven
  // inherentAction — `getValidationContext` sees the grant and lets
  // the play through in Main Phase / Action-Phase-post-acted without
  // consuming the main slot. The Action-Phase-pre-acted "normal
  // Action mode" flips this back via `gs._spellForcesActionConsume`
  // when the picked target doesn't qualify (see onPlay).
  inherentAction: (gs, pi, hi, engine) => _anyHeroQualifies(engine),

  // Need at least one Hero (any side) with a free Support slot to
  // physically attach to.
  spellPlayCondition(gs, pi, engine) {
    return candidateHosts(gs, pi, engine, { sides: [pi, opponentOfGs(gs, pi)] }).length > 0;
  },
  // ★★ v1145 (Al 17.9.): KEIN `attachmentHosts` mehr — gezogen wird wie
  // bei jedem Spell auf den WIRKER, die Zielwahl oeffnet `onPlay`
  // (`ignoreDropHints`). Mit dem Vertrag wurde der Held, auf den man zog,
  // sofort zum Ziel, und einen Wirker liess der Ziehweg nicht waehlen.

  hooks: {
    onPlay: async (ctx) => {
      // Self-cast gate: only fire when this card's own onPlay
      // invocation is for THIS instance in hand.
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;

      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const casterHeroIdx = ctx.cardHeroIdx;

      // ── Weite oder enge Zielwahl ──
      // Weit: der Einsatz ist bezahlt — oder er ist die Zusatzaktion, ließe sich aber noch bezahlen (die Aktion geht dann erst bei einem nicht grünen Ziel weg).
      // Eng (nur grüne Helden): die Zusatzaktion ist der einzige Weg.
      // 24.12.2026: ob der Guss die Zusatzaktion IST, weiß die Engine (`_spellWasInherent`) — ein bezahlter Einsatz (zweite Aktion mit Duigno, Wolflesia …) trifft jeden Helden;
      // ist er es, bleibt die weite Wahl offen, solange noch eine Aktion bezahlbar ist (wie Forbidden Curse of Aging).
      const inhaerent = engine.zahltEigeneZusatzaktion(pi, CARD_NAME);
      const isNormalActionMode = !inhaerent || !!engine.hasPayableActionFor?.(pi, CARD_NAME, casterHeroIdx);
      // Sofort gewirkt (Chaos-Diamond, Friedhelm …): der Guss IST schon die
      // Zusatzaktion — jeder Held mit freiem Support-Slot ist Ziel, und es
      // wird KEINE weitere Aktion verbraucht (kein `_spellForcesActionConsume`).
      const sofort = !!gs._immediateActionContext;
      const weiteZiele = isNormalActionMode || sofort;

      // ── Build target list ──
      // Heroes with a free Support slot are eligible to host the
      // attachment in the first place; mode A widens to all such
      // Heroes, mode B narrows to those that also qualify for the
      // inherent grant.
      // v650: Wirt ueber den geteilten Anlege-Vorgang — beide Seiten;
      // ausserhalb des normalen Aktionsmodus nur Helden, die fuer den
      // inhaerenten Zusatz-Einsatz qualifizieren. Keine Kandidaten bei
      // der Aufloesung → Curse verpufft (Discard, kein Refund) — die
      // Nutzerspezifikation von einst; `_spellCancelled` bleibt also aus.
      const sides = [pi, engine.opponentOf(pi)];
      const heroFilter = (hero, hi, side) => weiteZiele || _heroQualifiesForCurse(engine, hero, side, hi);
      if (candidateHosts(gs, pi, engine, { sides, heroFilter }).length === 0) {
        engine.log('curse_fizzle', { player: gs.players[pi]?.username, reason: weiteZiele ? 'no_free_support_slots' : 'no_qualifying_targets_at_resolve' });
        return;
      }
      // ★★ v1145: dieselbe Zielwahl-Sprache wie „Forbidden Curse of
      // Aging" — GRUEN: qualifizierende Helden (Zusatz-Aktion); im
      // Zusatz-Modus sind die uebrigen AUSGEGRAUT statt verschwiegen.
      const qualifiziert = (hero, hi, side) => _heroQualifiesForCurse(engine, hero, side, hi);
      const host = await pickAttachmentHost(ctx, CARD_NAME, {
        sides,
        heroAccent: (hero, hi, side) => (qualifiziert(hero, hi, side) ? 'green' : null),
        heroDim: weiteZiele ? null : (hero, hi, side) => !qualifiziert(hero, hi, side),
        ignoreDropHints: true,
        description: sofort
          ? 'Attach Curse to any Hero.'
          : isNormalActionMode
          ? 'Attach Curse to any Hero. Green Heroes carry a cleansable status and no Spell — against them this becomes an additional Action.'
          : 'Attach Curse to a green Hero (a cleansable status and no Spell attached). This is an additional Action.',
        confirmLabel: '🧿 Curse!', confirmClass: 'btn-danger',
        promptExtras: { greenSelect: false, appliesStatus: STATUS_NAME },   // `appliesStatus`: rein negativ → die CPU legt Curse nie an eigene Helden (`negativOhneEigeneZiele`)
      });
      if (!host) return;
      const targetOwner = host.owner, targetHeroIdx = host.heroIdx, targetSlot = host.slotIdx;
      const tps = gs.players[targetOwner];
      const targetHero = tps.heroes[targetHeroIdx];
      if (!targetHero?.name || targetHero.hp <= 0) return;
      // ── Anti Magic gate ──
      // Curse is a Lv 0 Spell — any Anti Magic Lv 1+ attached to
      // the chosen Hero covers it. Bail BEFORE the support-zone
      // push + `_spellPlacedOnBoard` so the server's standard
      // post-resolve path routes the card to the caster's discard.
      if (inhaerent && !sofort && isNormalActionMode
          && !_heroQualifiesForCurse(engine, targetHero, targetOwner, targetHeroIdx)) {
        gs._spellForcesActionConsume = true;
      }
      // v650: Platzierung ueber den geteilten Vorgang (Anti-Magic-Schutz,
      // Slot, Instanz, `_spellPlacedOnBoard`).
      const inst = await placeAttachment(ctx, CARD_NAME, { owner: targetOwner, heroIdx: targetHeroIdx, slotIdx: targetSlot }, { skipEnterHook: true });
      if (!inst) { engine.sync(); return; }
      if (!targetHero.statuses?.cursed) {
        const ok = await fluchAnlegen(engine, pi, targetOwner, targetHeroIdx);
        if (!anhaengselUmgelenkt(engine, inst, { owner: targetOwner, heroIdx: targetHeroIdx })) statusErgebnisBuchen(engine, inst, ok || !!targetHero.statuses?.cursed, targetOwner, targetHeroIdx, STATUS_NAME);   // 17.11.2026: Status-Immunität → Karte ruht, bis die Immunität endet
      } else {
        engine.log('curse_extra_copy_noop', {
          player: gs.players[pi]?.username,
          target: targetHero.name,
        });
      }
      // ★ Spielgestalter-Entscheidung 17.11.2026: hat eine Reflection den Fluch samt Karte an einen anderen Helden umgelenkt, ist dort alles angelegt — hier bleibt nichts mehr zu tun.
      if (anhaengselUmgelenkt(engine, inst, { owner: targetOwner, heroIdx: targetHeroIdx })) { engine.log('curse_reflected', { player: gs.players[pi]?.username }); engine.sync(); return; }

      // ── Attach burst animation ──
      engine._broadcastEvent('play_zone_animation', {
        type: 'dark_swarm', owner: targetOwner,
        heroIdx: targetHeroIdx, zoneSlot: -1,
      });
      await engine._delay(400);

      // Fire enter-zone hook so listeners observe the new support card.
      await engine.runHooks('onCardEnterZone', {
        enteringCard: inst, toZone: 'support', toHeroIdx: targetHeroIdx,
        _skipReactionCheck: true, _anhaengselAnleger: pi,
      });

      engine.log('curse_attached', {
        player: gs.players[pi]?.username,
        target: targetHero.name,
        mode: isNormalActionMode ? 'normal_action' : 'inherent_additional',
      });
      engine.sync();
    },

    /**
     * Cleanse routing — Juice / Beer / Cure / anything that fires
     * onStatusRemoved with `_viaCleanse: true` destroys every Curse
     * Attachment bound to the Hero. Each goes to its `originalOwner`'s
     * discard pile per the override set in onPlay.
     *
     * The host's ATK restore is now handled by the engine's
     * `cleanseHeroStatuses` chokepoint directly (single source of
     * truth) — without that, this hook would only restore ATK when a
     * Curse card INSTANCE existed on the board (the hook iterates
     * cardInstances), so puzzle-authored Cursed Heroes with no Curse
     * card would stay pinned at 0 ATK after cleanse. Additionally, the
     * old per-instance restore would zero `host.atk` on the 2nd / 3rd
     * / … fire (after the first call already deleted the accumulator),
     * silently reverting the restore the first call did.
     *
     * Same idempotency + recursion guard as Berserk: the
     * `_curseCleanseInProgress` flag suppresses the
     * onCardLeaveZone "last copy gone" path during the destroy
     * cascade so we don't re-enter status removal mid-loop.
     */
    onStatusRemoved: async (ctx) => {
      if (ctx.status !== STATUS_NAME) return;
      if (!ctx._viaCleanse) return;

      const engine = ctx._engine;
      const ownerIdx = ctx.heroOwner;
      const heroIdx = ctx.heroIdx;
      if (typeof ownerIdx !== 'number' || typeof heroIdx !== 'number') return;

      const host = engine.gs.players[ownerIdx]?.heroes?.[heroIdx];

      const copies = engine.cardInstances.filter(c =>
        c.zone === 'support' && !c.faceDown
        && c.name === CARD_NAME
        && c.owner === ownerIdx
        && c.heroIdx === heroIdx
      );
      // Tea uebertraegt den Status: die Karte, die mitzieht (`_anhaengselZiehtUm`), faellt nicht ab.
      const targets = copies.filter(c => !c.counters?._anhaengselZiehtUm);
      if (targets.length > 0) {
        engine.gs._curseCleanseInProgress = true;
        try {
          // ★ v1057 („Enhanced Guard Dog"): Zerstoerungs-Klammer. Der Dog
          // darf nur bei EINZELNEN Zerstoerungen feuern; ohne diese Klammer
          // saehe er beim ersten Opfer eine Einzelzerstoerung.
          engine.beginDestroyScope(targets.length);
          try {
            for (const inst of targets) {
              await engine.actionDestroyCard(
                { name: CARD_NAME, owner: ctx.cardOwner ?? ownerIdx, heroIdx: ctx.cardHeroIdx ?? heroIdx },
                inst,
              );
            }
          } finally { engine.endDestroyScope(); }
        } finally {
          delete engine.gs._curseCleanseInProgress;
        }
        engine.log('curse_cleansed', {
          target: host?.name,
          copies: targets.length,
        });
      }
      engine.sync();
    },

    /**
     * Last-copy safety — if a Curse attachment leaves its slot for
     * any non-cleanse reason (Spell removal, bounce, etc.) and no
     * other Curse copies remain on the same Hero, clear the
     * `cursed` status and restore ATK. Suppressed during the
     * cleanse cascade above (the status is already gone, the ATK
     * already restored).
     */
    onCardLeaveZone: async (ctx) => {
      const card = ctx.card;
      if (!card || card.name !== CARD_NAME) return;
      if (ctx.leavingCard?.id !== card.id) return;
      if (ctx.fromZone !== 'support') return;

      const engine = ctx._engine;
      const gs = engine.gs;
      if (gs._curseCleanseInProgress) return;

      const hostOwner = card.owner;
      const hostHeroIdx = ctx.fromHeroIdx ?? card.heroIdx;
      const hostPs = gs.players[hostOwner];
      const hero = hostPs?.heroes?.[hostHeroIdx];
      if (!hero?.name) return;

      // Other Curse copies still attached?
      if (_countCursesOnHero(engine, hostOwner, hostHeroIdx, card.id) > 0) return;

      // Restore ATK + clear status. Both must fire even if the
      // status was already missing (defensive sync); the
      // accumulator key only exists while cursed.
      // ★ W24a (N1-01): beim Heldentod leert `handleHeroDeathCleanup` ZUERST `hero.statuses` und feuert danach erst diesen Austritt — der
      // Status ist dann schon weg, der Zwischenspeicher (`_cursedAtkSuppressed`) aber noch da. Auch dann die ATK zurueckgeben.
      const statusNochDa = !!hero.statuses?.cursed;
      if (statusNochDa || hero._cursedAtkSuppressed !== undefined) {
        if (statusNochDa) delete hero.statuses.cursed;   // engine-direkt-ok: Aufräumen — der Anhängsel-Status fällt mit der letzten Karte
        // Doomed Pirate hält die ATK weiter fest: Zwischenspeicher bleibt, die Rückgabe übernimmt die Kreatur beim Abgang.
        const restored = engine._isHeroAtkSuppressed(hero) ? 0 : (hero._cursedAtkSuppressed || 0);
        if (!engine._isHeroAtkSuppressed(hero)) delete hero._cursedAtkSuppressed;
        if (restored > 0) {
          // ★ v1087: ueber den kanonischen Trichter, damit ATK-Auren
          // („Rioting Village") die Rueckgabe sehen. `cursed` ist eine
          // Zeile darueber geloescht, also bucht der Trichter sichtbar
          // — gleiches Ergebnis wie das fruehere `hero.atk = restored`.
          engine._applyHeroAtkDelta(hero, hostOwner, hostHeroIdx, restored);   // engine-direkt-ok: Rückgabe der gesicherten ATK (Fluch weg)
        }
        if (statusNochDa) {
          await engine.runHooks('onStatusRemoved', {
            target: hero, status: STATUS_NAME,
            heroOwner: hostOwner, heroIdx: hostHeroIdx,
            _viaCleanse: false, _skipReactionCheck: true,
          });
        }
        engine.sync();
      }
    },
  },
};
