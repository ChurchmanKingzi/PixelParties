// ═══════════════════════════════════════════
//  CARD EFFECT: "Charme"
//  Ability — Free activation (Main Phase)
//
//  Lv1: Copy-activate an opponent's ability
//       using this Hero's stats.
//  Lv2: Opponent gives you 1 card from hand.
//       Fizzles during turn-1 protection.
//  Lv3: Take control of opponent's hero for
//       the turn (charmed + immune).
//       Fizzles on turn-1-protected heroes.
//
//  Standard free-ability HOPT covers shared
//  lock (all Charme copies share one name).
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
// ★ v1196: das Uebernahme-Verfahren liegt im gemeinsamen Modul —
// „Charme" Lv3, „Love Shot" und „Golden Apple" lesen dieselben Schritte.
const { temporaereKontrolle, uebernehmbareHelden } = require('./_charm-shared');
const { opponentOfGs } = require('./_opp');

const { gegnerHandGesperrt } = require('./_gegnerhand-sperre');   // Slow, Spreading Rumor, At the Source of the Light
const luck = require('./luck');

module.exports = {
  // CPU: was ein übernommener Hero (Stufe 3) bringt, zeigt erst der Rest des Zuges.
  cpuMeta: { freeAbilityThroughTurnEnd: (stufe) => stufe >= 3 },
  // Spielgestalter-Entscheidung 16.11.2026: trifft nur die Gegnerseite. Der Erste-Runden-Schutz des Gegners sperrt die Karte NICHT mehr (aktivierbar, die Wirkung verpufft) — die Markierung dient nur noch der CPU (`engine.nutzlosErsteRunde`: sie aktiviert sie nicht gegen den Geschuetzten).
  blockedByFirstTurnProtection: true,
  // BORIS-SPERRE (Klausel 1): holt Karten des Gegners auf die eigene Seite
  // Solange der Gegner einen wirksamen Boris hat, ist diese Karte
  // gar nicht erst aktivierbar. Siehe engine.borisBlockIdx.
  stealsOpponentCards: true,
  borisAusnahme: (engine, pi, stufe) => stufe === 1,   // Stufe 1 benutzt nur eine gegnerische Ability: nichts kommt auf die Hand, nichts wechselt die Kontrolle

  // Blinded (Spielgestalter-Entscheidung 16.11.2026): Zielwahl-Ability — Lv1 („Ability attached to an opponent's Hero") und Lv3 („a Hero your opponent controls") brauchen ein gegnerisches Ziel,
  // Lv2 („make your opponent add a card from their hand to yours") waehlt nichts und ignoriert Blinded (`blindedEigeneZiele`, `level` = Stapelhoehe).
  requiresTarget: true,
  blindedEigeneZiele: ({ level }) => (level || 0) === 2,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['ability'],
  freeActivation: true,
  bypassStatusFilterHooks: luck.bypassStatusFilterHooks,
  bypassDeadHeroFilterHooks: luck.bypassDeadHeroFilterHooks,
  // Mit Lv1 benutztes Luck: die Ansage liegt auf dieser Karte (`_activateLv1`), Lucks Hooks hoeren hier fuer sie zu.
  hooks: Object.fromEntries(Object.entries(luck.hooks).filter(([name]) => !name.startsWith('_'))
    .map(([name, fn]) => [name, (ctx) => (ctx.card?.counters?.luckTarget ? fn(ctx) : undefined)])),
  actionPhaseEligible: true, // Lv1 can also activate during Action Phase to copy action-cost abilities

  /**
   * CPU brain hook for Charme Lv1's ability picker.
   *
   * Bug we're fixing: the CPU would happily borrow an opponent's
   * lower- or equal-level copy of an Ability the CPU itself already
   * controls at >= that level. Because every Ability has a hard
   * once-per-turn slot keyed on `(name, player)` and Charme stamps
   * the BORROWER's slot on commit, this trade is strictly negative —
   * the CPU spends its Charme + locks out its own (better-or-equal)
   * copy + gains a strictly worse effect. Filter those targets out
   * before the default brain ranks the rest. If nothing legal
   * remains, decline the activation (Charme rolls back, HOPT is
   * refunded by the standard cancel path in `_activateLv1`).
   *
   * Lv2 doesn't use a target picker, and Lv3's picker shows opp
   * heroes (no `cardName`-keyed dedup needed) — both fall through
   * to the default brain via the early-return on the title check.
   */
  cpuResponse(engine, kind, payload) {
    // BEIDE Dispatcher bedienen: der Pfad über `promptEffectTarget`
    // meldet sich mit 'effectTarget', der ältere Ziel-Pfad mit 'target'.
    // Die Prüfung stand vorher nur auf 'target' — zusammen mit dem
    // fehlenden `source` war die Antwort damit doppelt unerreichbar.
    if (kind !== 'target' && kind !== 'effectTarget') return undefined;
    const { validTargets, config } = payload || {};
    if (!Array.isArray(validTargets) || validTargets.length === 0) return undefined;
    // Only intervene for the Lv1 ability picker.
    if (!String(config?.title || '').includes('Charme Lv1')) return undefined;
    // Inside an outer rollout — defer (no nested brain).
    if (engine._inMctsSim || engine._mctsKilledThisTurn) return undefined;
    const cpuIdx = engine._cpuPlayerIdx;
    if (cpuIdx < 0) return undefined;

    // Map: ability name → highest level the CPU currently controls
    // across all its Heroes' ability zones.
    const cpuPs = engine.gs.players[cpuIdx];
    const ownLevels = new Map();
    for (let hi = 0; hi < (cpuPs.heroes || []).length; hi++) {
      const h = cpuPs.heroes[hi];
      if (!h?.name || h.hp <= 0) continue;
      // 24.10.: auch die Stapel in Support Zonen (Xal, Xalibur).
      for (const e of engine.abilityStapelListe(cpuIdx, hi)) {
        const slot = e.namen;
        if (!slot?.length) continue;
        const abName = slot[0];
        const prev = ownLevels.get(abName) || 0;
        if (slot.length > prev) ownLevels.set(abName, slot.length);
      }
    }

    const viable = validTargets.filter(t => {
      const cardName = t.cardName;
      if (!cardName) return true;
      // Borrow level == opp slot length. The target id encodes
      // `ability-{owner}-{heroIdx}-{slotIdx}` — re-read the slot
      // off the live state instead of trusting a stale level.
      const m = (t.id || '').match(/^(ability|equip)-(\d+)-(\d+)-(\d+)$/);
      if (!m) return true;
      const oi = +m[2], hi = +m[3], zi = +m[4];
      const opSlot = (m[1] === 'equip'
        ? engine.gs.players[oi]?.supportZones?.[hi]?.[zi]   // 24.10.: Ability in der Support Zone des Gegners (Xal)
        : engine.gs.players[oi]?.abilityZones?.[hi]?.[zi]) || [];
      const borrowLv = opSlot.length;
      const ownLv = ownLevels.get(cardName) || 0;
      // Borrow only when it strictly upgrades the CPU's access to
      // this ability. ownLv === 0 (don't have it) → always viable.
      // ownLv >= borrowLv → strict-loss trade, skip.
      return ownLv < borrowLv;
    });

    if (viable.length === 0) return null; // Decline — don't waste Charme.
    if (viable.length === validTargets.length) return undefined; // Nothing filtered — defer.
    // Some targets filtered. Defer to the default brain on the
    // narrowed slate. The brain reads `validTargets` from the prompt
    // payload, so a mid-stream replacement isn't ideal — easiest
    // reliable narrow is to commit a single best pick here. Pick
    // the candidate with the largest `borrowLv - ownLv` swing
    // (biggest net level upgrade); ties broken arbitrarily by
    // first-found.
    let best = null, bestSwing = -Infinity;
    for (const t of viable) {
      const m = (t.id || '').match(/^(ability|equip)-(\d+)-(\d+)-(\d+)$/);
      if (!m) continue;
      const oi = +m[2], hi = +m[3], zi = +m[4];
      const opSlot = (m[1] === 'equip'
        ? engine.gs.players[oi]?.supportZones?.[hi]?.[zi]
        : engine.gs.players[oi]?.abilityZones?.[hi]?.[zi]) || [];
      const borrowLv = opSlot.length;
      const ownLv = ownLevels.get(t.cardName) || 0;
      const swing = borrowLv - ownLv;
      if (swing > bestSwing) { bestSwing = swing; best = t; }
    }
    if (best) return [best.id];
    return undefined;
  },

  canFreeActivate(ctx, level) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const feld = ctx.cardHeroOwner ?? pi;   // Styx 28.9.: Brettseite des Helden
    const hero = gs.players[feld]?.heroes?.[heroIdx];
    if (!hero?.name || hero.hp <= 0) return false;

    const oi = engine.opponentOf(pi);
    const ops = gs.players[oi];
    const isActionPhase = gs.currentPhase === 3;
    const isMainPhase = gs.currentPhase === 2 || gs.currentPhase === 4;

    // Erst-Runden-Immunität (Als Regel): in Runde 1 sind ALLE Karten des
    // Nicht-Zugspielers immun gegen alles, was der Zugspieler tun kann.
    // Jede Charme-Stufe greift auf gegnerische Karten zu — Lv1 borgt eine
    // gegnerische Ability, Lv2 nimmt eine Handkarte, Lv3 übernimmt einen
    // Helden —, also ist die Fähigkeit dann komplett gesperrt. Vorher
    // fizzelten Lv2/Lv3 erst MITTEN in der Resolution, wodurch der HOPT
    // schon verbraucht war und die Aktivierung überhaupt angeboten wurde;
    // Lv1 kannte die Regel gar nicht. Die Fizzles bleiben als zweite
    // Absicherung stehen, falls eine Stufe über einen anderen Weg
    // erreicht wird.
    // ★ Spielgestalter-Entscheidung 16.11.2026: ÜBERHOLT — die Fähigkeit ist auch gegen den Erste-Runden-Geschützten aktivierbar; die Fizzles unten (`charme_fizzle`) verbrauchen den Einsatz.
    if (engine.cpuMeidetErsteRunde(pi)) return false;   // CPU (Spielgestalter-Entscheidung 16.11.2026): der Mensch darf die nutzlose Aktivierung gegen den Erste-Runden-Geschuetzten waehlen, die CPU nicht

    if (level >= 3) {
      // Lv3: need opponent hero alive (Main Phase only)
      if (!isMainPhase) return false;
      return uebernehmbareHelden(gs, oi).length > 0;
    } else if (level >= 2) {
      // Lv2: opponent must have 1+ cards in hand (Main Phase only)
      if (!isMainPhase) return false;
      // Spielgestalter-Entscheidung 17.11.2026 (ANG-13): der ganze Nutzen ist ein Hand-Zugang — unter der Hand-Sperre (`handLocked`) nicht aktivierbar (wie Secret Entrance & Kidnapping).
      if (engine.handZugangGesperrt(pi) || gegnerHandGesperrt(gs, pi)) return false;
      return (ops.hand || []).length > 0;
    } else {
      // Lv1: opponent must have activatable abilities
      // During Main Phase: free-activation abilities
      // During Action Phase: action-cost abilities
      const abilities = _getOpponentActivatableAbilities(gs, pi, engine, { heroIdx, heroOwner: feld });
      if (isMainPhase) return abilities.some(a => a.isFree);
      if (isActionPhase) return abilities.some(a => !a.isFree);
      return false;
    }
  },

  onFreeActivate: async (ctx, level) => {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const feld = ctx.cardHeroOwner ?? pi;   // Styx 28.9.: Brettseite des Helden
    const hero = gs.players[feld]?.heroes?.[heroIdx];
    if (!hero?.name) return false;

    const oi = engine.opponentOf(pi);
    const ops = gs.players[oi];

    if (level >= 3) {
      return await _activateLv3(engine, gs, pi, heroIdx, hero, oi, ops);
    } else if (level >= 2) {
      return await _activateLv2(engine, gs, pi, heroIdx, hero, oi, ops);
    } else {
      return await _activateLv1(engine, gs, pi, heroIdx, hero, oi, ops, feld, ctx.card);
    }
  },
};

// ═══════════════════════════════════════════
//  LEVEL 1: Copy-activate opponent's ability
// ═══════════════════════════════════════════

// Geliehene Abilities unterliegen den Aktivierungssperren des AUSLEIHERS (er aktiviert sie): Distracting Crystal in seiner Hand bzw.
// Hatusbal ohne zuruecklegbare Karte — dieselbe Pruefung wie an den Toren der eigenen Abilities.
function zurueckmischGesperrt(engine, pi, script) {
  return !!(script?.shufflesFromHandOrDiscardIntoDeck && engine?._handShuffleBackFullyBlocked?.(pi));
}

function _getOpponentActivatableAbilities(gs, pi, engine, host = null) {
  const oi = opponentOfGs(gs, pi);
  const results = [];
  // „an Ability attached to an opponent's Hero": die Helden, die der Gegner KONTROLLIERT — auch der eigene, den er gestohlen hat (Spielgestalter 23.12.2026).
  const helden = (engine?.heroesControlledBy(oi) || []).filter(h => h.hero.hp > 0).sort((a, b) => (a.physOwner === oi ? 0 : 1) - (b.physOwner === oi ? 0 : 1));
  const heldVon = (seite, hi) => helden.find(h => h.physOwner === seite && h.heroIdx === hi)?.hero;
  // ★ Al 18.12.2026: „In Runde 1 kann ich Charme einsetzen, um in der Action-Phase eine gegnerische Adventurousness zu aktivieren (oder generell, um aktive
  // Effekte zu aktivieren) — das schlägt dann aber stumm fehl. Es sollte gar nicht erst angeboten werden." Die gegnerischen Abilities sind in Runde 1 durch die
  // Erste-Runden-Immunität geschützt; die Engine zog die Wahl nach dem Klick wieder ab (`_ersterZugZielAbziehen`) und Charme verpuffte ohne Wirkung. Darum gibt es
  // dann nichts auszuleihen: Lv1 ist nicht aktivierbar (Lv2/Lv3 bleiben nach der Entscheidung vom 16.11.2026 aktivierbar und verpuffen sichtbar).
  if (engine?.ersterZugGeschuetzt?.(oi, pi)) return results;

  // Karten, die in einer SUPPORT-Zone liegen, dort aber als Ability
  // zaehlen (Cloak of Edge) — zentral ueber den Sammler. Als Ruling
  // 5.8.: Cloak SOLL ausleihbar sein und erhoeht dann den Angriffswert
  // des CHARME-Helden. Sie liefert ihren Effekt ueber `onEquipEffect`
  // statt `onFreeActivate`, deshalb die eigene Schleife.
  for (const st of (engine?.collectSupportZoneAbilities?.(null) || [])) {
    if (!heldVon(st.owner, st.heroIdx)) continue;
    const script = loadCardEffect(st.cardName);
    if (!script?.onEquipEffect) continue;
    if (zurueckmischGesperrt(engine, pi, script)) continue;
    // HARTE Sperre pro NAME UND SPIELER (Als Reminder 5.8.): eine
    // Nutzung graut ALLE Kopien aus. Beide Seiten pruefen, wie bei den
    // uebrigen geborgten Abilities.
    if (gs.hoptUsed?.[`free-ability:${st.cardName}:${oi}`] === gs.turn) continue;
    if (gs.hoptUsed?.[`free-ability:${st.cardName}:${pi}`] === gs.turn) continue;
    results.push({
      abName: st.cardName, script, isFree: true, isAction: false,
      seite: st.owner, ownerHeroIdx: st.heroIdx, zoneIdx: st.slotIdx, level: 1,
      fromSupport: true, sourceInst: st.inst,
    });
  }

  for (const { physOwner: seite, heroIdx: hi, hero: h } of helden) {
    // 24.10.: auch die Stapel in den Support Zonen des Gegners (Xal, Xalibur) — „as if they were Ability Zones".
    for (const _e of engine._aktivierungsStapel(seite, hi)) {
      const zi = _e.zi;
      const slot = _e.slot || [];
      const inSupport = _e.zoneKind === 'support';
      if (slot.length === 0) continue;
      const abName = slot[0];
      const script = loadCardEffect(abName);
      const isFree = !!script?.freeActivation;
      const isAction = !!script?.actionCost;
      // Must have either onActivate (action) or onFreeActivate (free)
      if (!script?.onActivate && !script?.onFreeActivate) continue;
      // Uncool Malfunction / Ragnarock: der AUSLEIHER darf Abilities dieses Namens nicht aktivieren; am Helden negierte Abilities lassen sich nicht leihen.
      if (engine._abilityNegatedOnHero(seite, hi, abName, pi)) continue;
      // Cannot copy another Charme
      if (abName === 'Charme') continue;
      // CPU: „jetzt noch nicht" der geliehenen Ability gilt auch hier (`cpuMeta.shouldActivateNow`) — Premonition beendet den Zug; die CPU verschenkte so in Main Phase 1 ihre ganze Action Phase (28.12.2026).
      if (engine?.isCpuPlayer?.(pi) && typeof script.cpuMeta?.shouldActivateNow === 'function' && !script.cpuMeta.shouldActivateNow(engine, pi)) continue;
      if (engine.isBorisBlocked(script, pi, slot.length)) continue;   // Boris beim Gegner (Infiltration): auch geliehen gesperrt
      // Distracting Crystal / Hatusbal-Vollsperre beim AUSLEIHER: dieselbe Sperre wie fuer die eigene Ability (`getActivatableAbilities`,
      // `getFreeActivatableAbilities`) — sonst lief eine geliehene Leadership trotz Kristall und mischte ihn sogar mit ins Deck.
      if (zurueckmischGesperrt(engine, pi, script)) continue;
      // HOPT gate — applies to BOTH the original owner AND the borrower.
      // The engine's per-(name, player) keys are normally one-shot per
      // turn. Charme's borrow has to honour the lock from BOTH sides:
      //   • Owner already used theirs → can't copy a spent slot.
      //   • Borrower already used their OWN copy of the same ability →
      //     can't double-dip via Charme. Charme's commit further down
      //     stamps the borrower's key so a subsequent self-activation
      //     of the same ability is also blocked.
      const ownerKey    = isFree ? `free-ability:${abName}:${oi}` : `ability-action:${abName}:${oi}`;
      const borrowerKey = isFree ? `free-ability:${abName}:${pi}` : `ability-action:${abName}:${pi}`;
      if (gs.hoptUsed?.[ownerKey] === gs.turn) continue;
      if (gs.hoptUsed?.[borrowerKey] === gs.turn) continue;
      // ── BEZAHLBARKEIT AUS SICHT DES AUSLEIHERS (1.8., Als Report) ──
      // Die geborgte Ability wird vom AUSLEIHER bezahlt, nicht vom
      // Besitzer. Ihre eigene Vorprüfung kennt die Kosten (Alchemy Lv1
      // verlangt 8 Gold), wurde hier aber nie befragt — deshalb bot der
      // Picker Alchemy auch bei leerer Kasse an und der Klick verpuffte.
      //
      // Der Kontext setzt bewusst `cardOwner: pi` (den Ausleiher), damit
      // die Prüfung dessen Gold und Vorräte liest. Nur ein explizites
      // `false` schließt aus — wirft die Karte oder braucht sie mehr
      // Kontext, bleibt sie wie bisher wählbar.
      const gate = isFree ? script.canFreeActivate : script.canActivate;
      if (typeof gate === 'function') {
        let erlaubt = true;
        try {
          const ctx = {
            _engine: engine, players: gs.players, gs,
            cardOwner: pi, cardController: pi,
            // `cardHeroIdx` bleibt bewusst offen: der Held des
            // AUSLEIHERS ist hier nicht bekannt, und die Kostenprüfungen
            // lesen ohnehin nur `cardOwner`. Ein Verweis auf eine nicht
            // vorhandene Variable wäre im try gelandet und hätte die
            // Prüfung still abgeschaltet — genau die Falle, die in
            // dieser Sitzung mehrfach zugeschlagen hat.
            cardName: abName,
            // W16f (M01-15): Gate-Kontext des Ausleihers - die geliehene Ability gilt als an DIESEM Helden liegend; Gates, die den
            // Helden lesen (Infiltration, Necromancy, ...), fanden sonst keinen und verneinten immer.
            ...(host ? { cardHeroIdx: host.heroIdx, cardHeroOwner: host.heroOwner } : {}),
          };
          erlaubt = gate.call(script, ctx, slot.length) !== false;
        } catch { erlaubt = true; }
        if (!erlaubt) continue;
      }
      results.push({ abName, abLevel: slot.length, seite, ownerHeroIdx: hi, zoneIdx: zi, heroName: h.name, script, isFree, ...(inSupport ? { inSupportZone: true } : {}) });
    }
  }
  return results;
}

async function _activateLv1(engine, gs, pi, heroIdx, hero, oi, ops, feld = pi, traeger = null) {
  const allAbilities = _getOpponentActivatableAbilities(gs, pi, engine, { heroIdx, heroOwner: feld });
  const isActionPhase = gs.currentPhase === 3;
  // During Action Phase: only action-cost abilities; during Main Phase: only free abilities
  const abilities = isActionPhase
    ? allAbilities.filter(a => !a.isFree)
    : allAbilities.filter(a => a.isFree);
  if (abilities.length === 0) return false;

  // ── Direct click: highlight eligible opponent Ability slots, click
  // one to commit. `promptEffectTarget` with `autoConfirm: true`
  // skips the Confirm-button step — the first click that fills the
  // single-target slot dispatches the response automatically.
  //
  // The pending card-reveal + play-log slots are STASHED across the
  // click-pick so its auto-confirm doesn't burn them on the way in.
  // (`_firePendingCardReveal` runs from `resolveGenericPrompt` /
  // `resolveEffectPrompt` on every confirmed response — without the
  // stash, the player picking an ability would already reveal Charme
  // to the opponent before the borrowed ability gets a chance to
  // cancel.) After the pick, we put them back so the borrowed
  // ability's first confirmed prompt OR the server's end-of-resolve
  // path can fire them — both of which only run when the borrow
  // actually resolves. On full cancellation the server sees
  // `resolved === false` and clears them as part of its standard
  // free-activate rollback (HOPT released, no animation, no opponent
  // reveal).
  // 24.10.: Abilities in Support Zonen (Xal, Xalibur) tragen wie Cloak of Edge die Zonenart `equip` — der Client hebt sie dann in der Support Zone hervor.
  const imSupport = (ab) => !!(ab.fromSupport || ab.inSupportZone);
  const targetId = (ab) => imSupport(ab)
    ? `equip-${ab.seite}-${ab.ownerHeroIdx}-${ab.zoneIdx}`
    : `ability-${ab.seite}-${ab.ownerHeroIdx}-${ab.zoneIdx}`;
  const targets = abilities.map(ab => ({
    id: targetId(ab),
    // `type` MUSS der ZONE folgen, nicht dem Regeltyp — der Client
    // hebt Ability-Slots und Support-Slots ueber verschiedene Wege
    // hervor. Mit `type: 'ability'` fand der Picker die Cloak in der
    // Support-Zone nicht (Als Befund 5.8.).
    type: imSupport(ab) ? 'equip' : 'ability',
    owner: ab.seite,
    heroIdx: ab.ownerHeroIdx,
    slotIdx: ab.zoneIdx,
    cardName: ab.abName,
  }));

  const stashedReveal = gs._pendingCardReveal;
  const stashedLog    = gs._pendingPlayLog;
  gs._pendingCardReveal = null;
  gs._pendingPlayLog    = null;

  let selectedIds;
  try {
    selectedIds = await engine.promptEffectTarget(pi, targets, {
      title: `${hero.name} — Charme Lv1`,
      // Der CPU-Dispatcher löst das Kartenskript über den Prompt-Titel
      // auf (`loadCardEffect(config.source || config.title)`). Unser
      // Titel trägt den Heldennamen, ist also KEIN Kartenname — ohne
      // dieses Feld lief `loadCardEffect("… — Charme Lv1")` ins Leere
      // und die cpuResponse weiter unten war toter Code. Genau deshalb
      // kopierte die CPU im Mitschnitt vom 1.8. ein Leadership Lv1,
      // obwohl sie selbst Leadership 3 besaß.
      source: 'Charme',
      description: "Click an opponent's Ability to use it as your own.",
      confirmLabel: 'Confirm',
      cancellable: true,
      maxPerType: { ability: 1 },
      maxTotal: 1,
      minRequired: 1,
      autoConfirm: true,
    });
  } finally {
    gs._pendingCardReveal = stashedReveal;
    gs._pendingPlayLog    = stashedLog;
  }

  if (!selectedIds || selectedIds.length === 0) return false;
  const selectedAb = abilities.find(ab => targetId(ab) === selectedIds[0]);
  if (!selectedAb) return false;

  const script = selectedAb.script;
  const activateFn = selectedAb.fromSupport
    ? script.onEquipEffect
    : (script.onFreeActivate || script.onActivate);
  if (!activateFn) return false;

  // ★ W82 (Sinister Idol, Al): die geliehene Ability wird AKTIVIERT — dabei geht ein Kettenfenster auf (Idol und andere Reaktionen auf Ability-Aktivierungen, dann das Surprise-Fenster
  // `_checkSurpriseOnAbilityActivation`), wie bei `doActivateFreeAbility`/`doActivateAbility`. Identität: die geliehene Ability mit der Stufe IHRES Stapels (`abLevel`, „use it as if it was
  // attached to this Hero" ändert die Stufe nicht); der Stapel (Brettseite `oi`, Held, Zone) steht in `abilityZone`, „the user" einer Idol-Wirkung ist der Held, auf dem die Kopie liegt.
  // Die Kette trägt als `heroIdx` den Charme-Held (Aktivierer). Wird die Aktivierung negiert, hat Charme trotzdem gewirkt (Sperre bleibt), die geliehene Ability nicht (kein Stempel).
  const stapelArt = (selectedAb.fromSupport || selectedAb.inSupportZone) ? 'support' : 'ability';
  const kette = await engine.executeCardWithChain({
    cardName: selectedAb.abName, owner: pi, heroIdx, cardType: 'Ability', goldCost: 0, resolve: null, fromBoard: true,
    abilityZone: { heroOwner: selectedAb.seite, heroIdx: selectedAb.ownerHeroIdx, zoneIdx: selectedAb.zoneIdx, zoneKind: stapelArt, level: selectedAb.abLevel },
    beschwoerer: { seite: feld, heroIdx },   // Entscheidung 235: fällt der Charme-Hero vor der Auflösung aus, fizzelt die geliehene Ability
  });
  const surpriseNeg = kette.negated ? null
    : await engine.fensterDesAktivierers(selectedAb.abName, pi, { seite: feld, heroIdx }, () => engine._checkSurpriseOnAbilityActivation(pi, selectedAb.ownerHeroIdx, selectedAb.zoneIdx, selectedAb.abName, selectedAb.seite, stapelArt));
  if (kette.negated || surpriseNeg?.negateEffect) {
    engine.log('charme_copy_negated', { player: gs.players[pi].username, ability: selectedAb.abName });
    engine.sync();
    return true;
  }
  // Stufe NACH der Kette (Idol nimmt die oberste Kopie weg): die Wirkung folgt der gesenkten Stufe, die Kosten bleiben die der Stufe beim Aktivieren (`ctx.kostenStufe`).
  let abLevel = selectedAb.abLevel;
  if (!selectedAb.fromSupport) {
    const st = engine.abilityStapelAn(selectedAb.seite, selectedAb.ownerHeroIdx, stapelArt, selectedAb.zoneIdx);
    if (st && st.length > 0 && st[0] === selectedAb.abName) abLevel = st.length;
  }
  const idolPflicht = abLevel < selectedAb.abLevel;   // gesenkte Auflösung = Pflicht, kein Abbrechen (Al)

  // Create a fake context as if the ability were on this Hero
  const fakeInst = {
    id: 'charme-copy-' + Date.now(),
    name: selectedAb.abName,
    owner: pi,
    controller: pi,
    heroOwner: feld,   // Styx 28.9.: Held liegt auf der Brettseite
    zone: 'ability',
    heroIdx: heroIdx,
    zoneSlot: -1,
    // Was sich die geliehene Ability ueber die Aktivierung hinaus merkt (Luck: die Ansage), traegt die echte Charme-Karte — diese Instanz hier ist gleich wieder weg.
    counters: traeger ? (traeger.counters || (traeger.counters = {})) : {},
    faceDown: false,
    getHook: () => null,
    isActiveIn: () => true,
  };

  const fakeCtx = engine._createContext(fakeInst, {});
  fakeCtx.kostenStufe = selectedAb.abLevel;   // W82: Kosten bleiben die der Stufe beim Aktivieren

  engine.log('charme_copy', {
    player: gs.players[pi].username, hero: hero.name,
    ability: selectedAb.abName, level: selectedAb.abLevel,
    from: selectedAb.heroName,
  });

  // Propagate the borrowed ability's cancel return: when an ability
  // returns `false` from its onFreeActivate/onActivate (player backed
  // out of an internal prompt), Charme's outer wrapper must also
  // return `false` so the server's free-activate handler rolls back —
  // HOPT released, pending card-reveal cleared (opponent doesn't see
  // Charme), no `ability_activated` flash on Charme's slot. Anything
  // truthy / undefined / void counts as "Charme committed" — matches
  // the server's `resolved !== false` convention.
  let result = await engine.mitPflichtAufloesung(pi, idolPflicht, () => engine.aktiverLauf(selectedAb.abName, { seite: feld, heroIdx }, () => activateFn(fakeCtx, abLevel)));
  // W82: bei einer durch Idol gesenkten Pflicht-Auflösung bleibt die Aktivierung verbraucht, auch wenn die Ability nichts tut („no" / keine Wahl möglich).
  if (result === false && idolPflicht) { result = true; engine.log('sinister_idol_declined', { player: gs.players[pi].username, ability: selectedAb.abName }); }

  // On commit, stamp the BORROWER's HOPT key for this ability name.
  // Charme's borrow runs the script function directly — it never goes
  // through doActivateFreeAbility / doActivateActionCost, which is
  // where the engine normally stamps the per-(name, player) lock. So
  // without this manual stamp, the borrower could go on to play their
  // OWN copy of the same ability the same turn (Adventurousness etc.).
  // Skipped on cancel (the borrow didn't actually commit).
  if (result !== false) {
    // ★ AUFTRITT ERST NACH DEM COMMIT (Als Regel 12.9.) ──────────────
    // Stand hier frueher VOR `activateFn`. Die geliehene Ability oeffnet
    // aber ihrerseits eine abbrechbare Abfrage (Leadership: waehle, was
    // zurueckgelegt wird) — brach der Spieler dort ab, hatte der Gegner
    // laengst ein „Leadership" gesehen, das nie passiert ist. Der
    // Auftritt gehoert an den Punkt, ab dem nichts mehr zurueckgenommen
    // werden kann.
    // Als Kosmetik-Ruling: die kopierte Ability erscheint zentral auf
    // dem Screen (CardRevealOverlay, fadet nach 3.5 s aus). Gilt fuer
    // CPU UND Mensch; in Sims ist `_broadcastEvent` ohnehin stumm.
    engine._broadcastEvent('card_reveal', { cardName: selectedAb.abName, playerIdx: pi });

    if (!gs.hoptUsed) gs.hoptUsed = {};
    // Einheitlich der namensbasierte Schluessel — auch fuer Karten aus
    // der Support-Zone (Cloak of Edge). Sie sind hart einmal pro Runde
    // pro Spieler, nicht pro Instanz. Zusaetzlich die Besitzerseite
    // stempeln, damit der Gegner seine Cloak danach nicht mehr nutzen
    // kann (Als Reminder 5.8.).
    const stampKey = selectedAb.isFree
      ? `free-ability:${selectedAb.abName}:${pi}`
      : `ability-action:${selectedAb.abName}:${pi}`;
    gs.hoptUsed[stampKey] = gs.turn;
    if (selectedAb.fromSupport) {
      gs.hoptUsed[`free-ability:${selectedAb.abName}:${oi}`] = gs.turn;
    }
  }
  engine.sync();
  return result !== false;
}

// ═══════════════════════════════════════════
//  LEVEL 2: Steal card from opponent's hand
// ═══════════════════════════════════════════

async function _activateLv2(engine, gs, pi, heroIdx, hero, oi, ops) {
  if ((ops.hand || []).length === 0) return false;

  // Turn-1 protection: opponent is protected from hand theft
  if (gs.firstTurnProtectedPlayer === oi) {
    engine.log('charme_fizzle', { player: gs.players[pi].username, reason: 'turn-1 protection' });
    engine.sync();
    return true; // Effect was attempted (HOPT consumed) but fizzled
  }

  // Spielgestalter-Entscheidung 17.11.2026 (ANG-13): „make your opponent add a card … to yours" ist ein Hand-Zugang — unter der Hand-Sperre ("cannot draw or add cards to your hand",
  // `handLocked`) entfällt der Klau (Aktivierung verbraucht, nichts geschieht; Warnungsprinzip). Die reine Zieh-Sperre (`drawLocked`) sperrt ihn nicht.
  if (engine.handZugangGesperrt(pi)) {
    engine.log('charme_fizzle', { player: gs.players[pi].username, reason: 'hand lock' });
    engine.sync();
    return true;
  }

  engine.log('charme_steal_start', { player: gs.players[pi].username, hero: hero.name });

  // Prompt the OPPONENT to choose a card to give away
  const result = await engine.promptGeneric(oi, {
    type: 'forceDiscard',
    title: `${hero.name} used Charme!`,
    description: 'Choose 1 card to give to your opponent.',
    instruction: 'Click a card in your hand to give it away.',
    opponentTitle: '💕 Opponent is choosing a card to give you...',
    opponentSubtitle: 'Waiting for opponent to select a card...',
    cancellable: false,   // „make your opponent add …": Pflicht, kein Abbruch (Esc verschenkte sonst ungefragt die letzte Handkarte)
  });

  let cardName;
  let stealHandIdx = -1;
  if (result?.cardName) {
    cardName = result.cardName;
    stealHandIdx = result.handIndex != null ? result.handIndex : ops.hand.indexOf(cardName);
    if (stealHandIdx < 0) stealHandIdx = ops.hand.indexOf(cardName);
  } else if (ops.hand.length > 0) {
    // Fallback: take the last card
    cardName = ops.hand[ops.hand.length - 1];
    stealHandIdx = ops.hand.length - 1;
  }

  if (cardName && stealHandIdx >= 0) {
    // Reaktionsfenster (Ambush the Scout), Kategorie 'steal' — VOR der
    // Flug-Animation, sonst sieht der Gegner die Karte schon fliegen
    // und sie kommt danach wieder zurueck. Charme baut den Griff in
    // die fremde Hand selbst statt ueber actionStealFromHand, deshalb
    // steht der Aufruf hier von Hand.
    const platzJetzt = engine.handPlaetzeHalten(oi, [stealHandIdx]);
    if (await engine.checkHandInteractionReaction(oi, 'steal',
          { byPi: pi, count: 1, sourceName: 'Charme' })) {
      engine.log('charme_steal_negated', { player: gs.players[pi]?.username, from: ops.username });
      engine.sync();
      return;
    }
    [stealHandIdx] = platzJetzt();   // im Fenster gespielte Karten (Ambush the Scout, selbst negiert) haben die Hand verschoben
    if (stealHandIdx < 0) { engine.sync(); return; }
    // Broadcast the hand-rip flight FIRST so the client highlights
    // the source slot, hides it, and animates a face-up clone from
    // opp's hand into ours BEFORE the state sync arrives. Without
    // this, the diff-based hand-grew detector lumps the stolen card
    // together with any chained draws (e.g. Lilly, the Charming
    // Infiltrator's draw-on-steal trigger) and animates ALL of them
    // from our own deck pile — the steal visually came from the
    // wrong place. Pre-registering with `play_hand_steal` flips
    // `stealInProgressRef` and `stealSkipDrawRef` on the client so
    // the auto draw-anim skips the stolen card and Lilly's draw
    // still gets its proper deck-flight.
    const flightMs = 800;
    const highlightMs = 250;
    engine._broadcastEvent('play_hand_steal', {
      fromPlayer: oi, toPlayer: pi,
      indices: [stealHandIdx], cardNames: [cardName], count: 1,
      duration: flightMs, highlightMs,
    }, { nurFuer: [pi, oi] });
    // Wait long enough for the client's phase-3 cleanup to run
    // (`highlightMs + flightMs + 200` = 1250 ms) so `stealSkipDrawRef`
    // is set and `stealInProgressRef` is cleared by the time the
    // post-mutation sync arrives. A short +120 ms here would race
    // ahead of phase 3 and Lilly's chained draw would skip the
    // deck-flight animation. See `actionStealFromHand` for the
    // canonical buffer in the shared helper.
    await engine._delay(highlightMs + flightMs + 250);

    // Now apply the state mutation — clone has landed; the sync
    // that follows just swaps the clone for the real card.
    // W63c: der BESITZER der Karte, nicht automatisch der Gegner — war sie selbst gestohlen (Charme in die Gegenrichtung, Diebstahl,
    // Geschenk), bleibt ihr Besitzer derselbe; kommt sie zu ihm zurueck, ist sie wieder eine ganz normale Handkarte.
    const _besitzer = engine._handCardPileOwner(oi, cardName, stealHandIdx);
    const _instVor = engine._findHandInstanceAt(oi, stealHandIdx);
    engine.takeFromPileSync(ops, 'hand', stealHandIdx);
    await engine.handZugangFenster(gs.players[pi], cardName, { von: 'gegnerHand', ohneInstanz: true });
    // Instanz mitziehen (siehe _moveHandInstanceOwner): `owner` folgt
    // dem physischen Besitz, `originalOwner` bleibt — damit geht die
    // Karte beim Abwerfen/Löschen zurück in die richtige Ablage.
    const _gestInst = engine._moveHandInstanceOwner(oi, pi, cardName, _instVor);
    // Herkunft markieren (Regel v692/v693, wie Infiltration): beim Abwerfen/Spielen/Rückmischen
    // kehrt die Karte zum Besitzer zurück. `originalOwner` kurz auf den Halter, damit
    // `_tagHandCardOrigin` DIESE Instanz markiert statt eine zweite anzulegen.
    const _neuerPlatz = (gs.players[pi].hand.length || 1) - 1;
    if (_gestInst) _gestInst.originalOwner = pi;
    if (_besitzer !== pi) engine._tagHandCardOrigin(pi, cardName, _besitzer, _neuerPlatz);
    const charmerSid = gs.players[pi]?.socketId;
    if (charmerSid && engine.io) {
      engine.io.to(charmerSid).emit('card_reveal', { cardName });
    }
    engine.log('charme_steal', { player: gs.players[pi].username, card: cardName, from: ops.username, _nurFuer: [pi, oi] });
    // Fire the universal "card taken from opponent" hook so passive
    // listeners (Lilly, the Charming Infiltrator, future similar
    // heroes) can react. One emit per stolen card — Charme Lv2
    // takes exactly one, but a future N-card steal would loop and
    // fire N times.
    await engine.runHooks('onCardTakenFromOpponent', {
      takerPi: pi, fromZone: 'hand', cardName,
    });
    // „make your opponent ADD a card from their hand to yours": für ihn eine Gabe (Mary Crestmas, Letter of Misinformations)
    await engine.runHooks('onCardTransferredToOppHand', {
      fromPi: oi, toPi: pi, cardName, transferredCardName: cardName, originalOwner: _besitzer,
      fromHandIdx: stealHandIdx, toHandIdx: _neuerPlatz, transferredInstId: _gestInst?.id, source: 'Charme', _skipReactionCheck: true,
    });
    await engine.meldeGabe(oi, pi, cardName);
  }

  engine.sync();
  return true;
}

// ═══════════════════════════════════════════
//  LEVEL 3: Take control of opponent's hero
// ═══════════════════════════════════════════

async function _activateLv3(engine, gs, pi, heroIdx, hero, oi, ops) {
  // „an opponent's Hero": was er KONTROLLIERT — auch der eigene Held, den er dauerhaft gestohlen hat (Spielgestalter 23.12.2026).
  const heroTargets = uebernehmbareHelden(gs, oi).map(h => ({
    id: `hero-${h.owner}-${h.heroIdx}`, type: 'hero', owner: h.owner, heroIdx: h.heroIdx, cardName: h.heroName,
  }));

  if (heroTargets.length === 0) return false;

  const picked = await engine.promptEffectTarget(pi, heroTargets, {
    maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
    title: `${hero.name} — Charme Lv3`,
    source: 'Charme',   // Wirker = dieser Hero (Androphobia, Blinded)
    description: 'Choose an opponent\'s Hero to take control of!',
    confirmLabel: '💕 Charm!',
    confirmClass: 'btn-success',
    cancellable: true,
    exclusiveTypes: true,
    maxPerType: { hero: 1 },
    greenSelect: true,
  });

  if (!picked || picked.length === 0) return false;

  const sel = heroTargets.find(t => t.id === picked[0]);
  if (!sel) return false;

  const targetHero = gs.players[sel.owner]?.heroes?.[sel.heroIdx];
  if (!targetHero?.name) return false;

  // Turn-1 protection: hero is protected — fizzle
  if (gs.firstTurnProtectedPlayer === oi) {
    engine.log('charme_fizzle', { player: gs.players[pi].username, target: targetHero.name, reason: 'turn-1 protection' });
    engine.sync();
    return true; // HOPT consumed but fizzled
  }

  // ── Resistance gate ──
  // Resistance listens on `beforeHeroEffect` and cancels the FIRST
  // non-damage effect each turn. Without this gate, the `charmedBy`
  // mutation would land directly and bypass Resistance entirely (the
  // `charmed` status set below would be cleaned up by Resistance's
  // onStatusApplied listener, but the `charmedBy` flag itself would
  // stick — leaving the hero half-charmed).
  const effectCtx = {
    playerIdx: sel.owner, heroIdx: sel.heroIdx, hero: targetHero,
    effectType: 'charm', cancelled: false, _skipReactionCheck: true,
  };
  await engine.runHooks('beforeHeroEffect', effectCtx);
  if (effectCtx.cancelled) {
    engine.log('charme_blocked', {
      player: gs.players[pi].username, target: targetHero.name,
    });
    engine.sync();
    return true; // HOPT consumed but blocked
  }

  // ★ Effekt-Immunitaet respektieren (Als Vorgabe 21.8.: ALLE Effekte
  // sollen an einem geschuetzten Helden abprallen — Escape Device,
  // Invisibility Cloak). `charmed` laeuft bewusst NICHT ueber
  // `addHeroStatus` (kein Katalogstatus), also steht der Riegel hier
  // von Hand. `oi`/`sel.heroIdx` ist der betroffene Held.
  if (engine.hasEffectImmunity?.(sel.owner, sel.heroIdx, null)) {
    engine.log('effect_immunity', { hero: targetHero.name, status: 'charmed' });
    engine.sync();
    return true;
  }

  // ── Take control ──
  // ★★ v1196: der Ablauf liegt jetzt in `_charm-shared.js` — dieselben
  // Schritte, die auch „Golden Apple" braucht. Die Riegel oben
  // (Erst-Zug, Resistance, Effekt-Immunitaet) hat das Modul ebenfalls;
  // sie stehen hier bewusst weiterhin davor, weil Charme seinen HOPT
  // schon vorher verbucht und die Meldungen kartenspezifisch sind.
  // Charme schuetzt gegen ALLES und sperrt AUCH die Support Zones
  // („It and its Support Zones are unaffected") — beides der
  // Grundfall, also keine Marke und `supportZonesLocked: true`.
  await temporaereKontrolle(engine, {
    controllerPi: pi, ownerPi: sel.owner, heroIdx: sel.heroIdx,
    sourceName: 'Charme', supportZonesLocked: true,
  });

  engine.log('charme_control', {
    player: gs.players[pi].username, hero: hero.name,
    target: targetHero.name, targetOwner: ops.username,
  });

  engine._broadcastEvent('play_zone_animation', {
    type: 'heal_sparkle', owner: sel.owner, heroIdx: sel.heroIdx, zoneSlot: -1,
  });

  engine.sync();
  return true;
}
