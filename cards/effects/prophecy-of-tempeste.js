// ═══════════════════════════════════════════
//  CARD EFFECT: "Prophecy of Tempeste"
//  Spell (Magic Arts Lv3, Attachment)
//
//  Attach to a Hero you control. Once per turn,
//  when another target you control would take
//  damage, you may redirect that damage to this
//  Hero. Damage this Hero would take cannot
//  exceed 100. Damage this Hero takes cannot be
//  reduced or negated by other cards or effects.
//
//  Implementation
//  ──────────────
//  • Attachment: drops into a free Support Zone
//    on the caster's chosen Hero. Falls back to
//    the casting Hero, then any other own Hero
//    with a free slot, then fizzles.
//  • Hero damage redirect: `beforeDamage` hook.
//    Cancels the original damage and immediately
//    re-fires actionDealDamage on the host with
//    a 100-cap and `cannotBeNegated: true`.
//  • Creature damage redirect: handled in the
//    `beforeCreatureDamageBatch` hook by
//    cancelling individual entries and firing
//    a follow-up actionDealDamage on the host.
//  • ★ Spielgestalter-Entscheidung 17.11.2026 (unreduzierbarer Schaden): Gegen
//    „cannot be reduced or negated"-Schaden (True Damage: Rockfall, Pressure
//    Projectile, Surefire Shot …; auch `cannotBeReduced`-Treffer wie Idas Zauber)
//    wird die Umleitung nach dem Warnungsprinzip ANGEBOTEN (Hook `beforeTrueDamage`
//    fuer Helden, der Kreaturen-Stapel ohnehin) und FINDET STATT — Umleiten ist
//    weder Senken noch Negieren (wie Gigantisaur Brachion / Mean Cute Cat). Der
//    Deckel „cannot exceed 100" ist aber eine REDUKTION und greift gegen
//    unreduzierbaren Schaden NICHT: der Traeger nimmt den vollen Betrag; die Frage
//    traegt dann den Hinweis „… cannot be reduced, so … cap will not apply. Activate
//    … anyway?" (nur wenn der Deckel greifen wuerde, d. h. Betrag > 100; fuer die
//    CPU `_nutzlos`). Direkt auf den Traeger gerichteter True Damage wird ebenfalls
//    nicht gedeckelt (unreduzierbarer Schaden toppt den Deckel, wie jeden Schild).
//    Normaler Schaden: unveraendert (Umleitung mit Deckel 100).
//    Quellen mit `cannotBeRedirected` (Acid Vial, Glasowt) werden nie umgeleitet.
//  • ★ Spielgestalter-Entscheidung 17.11.2026: Gegen Quellen, auf die der Gegner nicht
//    reagieren darf („cannot be reacted to": Surefire Shot, Midnight Assault —
//    `engine._reaktionGesperrt`), wird die Umleitung GAR NICHT angeboten (anders als bei
//    „cannot be reduced": dort Warnungsprinzip). Der Dauer-Deckel am Traeger bleibt.
//  • Once per turn: HOPT key scoped per
//    Tempeste instance (`tempeste_redirect:
//    <instId>`). Each Tempeste fires once per
//    turn independently.
//  • Damage cap (100): gilt seit v1280 fuer JEDEN
//    Treffer gegen den Traeger (`beforeDamage`,
//    `setAmount`), nicht nur fuer den umgeleiteten
//    — der wird wie bisher schon vor dem
//    Nachschlag gedeckelt. Intern — die „cannot be
//    reduced"-Regel gilt nicht fuer Tempestes
//    eigene Deckel.
//  • "Cannot be reduced or negated": passes
//    `cannotBeNegated: true` to the redirect's
//    actionDealDamage, which the engine reads to
//    skip Cloudy / buff multipliers. Smug Coin /
//    pre-damage hand reactions still fire by
//    design — the rule keeps board effects from
//    cancelling the redirect, not hand-card
//    reactions which are emergency saves.
//  • Re-entry guard: a `_tempesteRedirected`
//    flag stamped on the synthetic source +
//    cleared after the redirect resolves
//    prevents the same Tempeste from
//    catching its own redirected hit and
//    re-routing again.
//  • Permanent rain: client-side overlay,
//    started on attach (`tempeste_rain_start`)
//    and stopped on leave-zone
//    (`tempeste_rain_stop`).
// ═══════════════════════════════════════════

const { hasCardType, offeneSupportNamen } = require('./_hooks');

const { attachmentHostsFor, attachToHero } = require('./_attachment-shared');
const CARD_NAME    = 'Prophecy of Tempeste';
const DAMAGE_CAP   = 100;
const ANIM_FLY_MS  = 700;

/** Frage der Umleitung; `unreduzierbar` (Betrag ueber dem Deckel): Hinweis „cap will not apply" (Warnungsprinzip, CPU lehnt ab). */
function umleitFrage(wer, betrag, quelle, hostName, unreduzierbar) {
  const hinweis = unreduzierbar && betrag > DAMAGE_CAP;
  const vorne = `${wer} is about to take ${betrag} damage from ${quelle}.`;
  if (hinweis) return { hinweis, message: `${vorne} This damage cannot be reduced, so ${CARD_NAME}'s ${DAMAGE_CAP} cap will not apply. Activate ${CARD_NAME} anyway?` };
  return { hinweis, message: unreduzierbar ? `${vorne} Redirect to ${hostName}?` : `${vorne} Redirect to ${hostName}? (Capped at ${DAMAGE_CAP})` };
}

function findFreeSlot(ps, heroIdx) {
  const sz = ps.supportZones?.[heroIdx] || [[], [], []];
  for (let si = 0; si < require('./_hooks').grundZonen(ps, heroIdx); si++) {
    if (((sz[si] || []).length) === 0) return si;
  }
  return -1;
}

/** True if there's at least one own hero with a free Support Zone. */
function ownerHasAttachableHero(ps) {
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const h = ps.heroes[hi];
    if (!h?.name || h.hp <= 0) continue;
    if (findFreeSlot(ps, hi) >= 0) return true;
  }
  return false;
}

/** Liegt schon eine Kopie an einem eigenen Helden? (v1166) */
function bereitsImSpiel(gs, pi, engine) {
  if (engine?.kopienAnKontrolliertenHelden) return engine.kopienAnKontrolliertenHelden(pi, c => c.name === CARD_NAME) > 0;   // nach Kontrolle
  return (gs.players[pi]?.supportZones || []).some((_, hi) => offeneSupportNamen(gs, pi, hi).includes(CARD_NAME));   // verdeckte zählen nicht
}

module.exports = {
  // Blinded (Spielgestalter-Entscheidung 16.11.2026): Zielwahl-Karte — ein geblendeter Held darf nur EIGENE Ziele waehlen (Picker-Filter der Engine); spielbar, wenn es einen legalen eigenen Kandidaten gibt. Hier: „Attach this card to a Hero you control".
  requiresTarget: true,

  // W16g (R02-04): Engine-Marke — Schaden an den Traeger kann nicht verringert/negiert werden (`_isHeroDamageUnstoppable`).
  attachmentDamageCannotBeReducedOrNegated: true,
  activeIn: ['hand', 'support'],

  /**
   * ★★ v1166 (Balancing, Al 17.9.): „You can only have 1 „Prophecy of
   * Tempeste" in play at a time." — liegt schon eine an einem eigenen
   * Helden, ist jede weitere Kopie grau und auch ueber fremde Effekte
   * (aus Deck/Ablage spielen, Kopien) nicht aktivierbar: die Sperre
   * haengt an `spellPlayCondition`, dem Tor fuer JEDEN Spielweg.
   */
  spellPlayCondition(gs, playerIdx, engine) {
    const ps = gs.players[playerIdx];
    if (!ps) return false;
    // Als Vorgabe 29.9.: gezaehlt ueber alle Helden, die der Spieler
    // kontrolliert (geliehene eingeschlossen).
    if (bereitsImSpiel(gs, playerIdx, engine)) return false;
    return ownerHasAttachableHero(ps) || (!!engine && attachmentHostsFor(gs, playerIdx, engine).length > 0);   // mit Tempeste Moana auch Zusatzzonen
  },

  // ── CPU: Confirm-Prompts pauschal bejahen (Barker-Bugklasse) ──────
  // beforeDamage-Redirect-Confirm (Gegner-Angriff plan-los); Attachment ist bewusste Spieler-Entscheidung, Redirect ist der Kartenzweck (Muster Idej Projection/Gigantisaur Brachion).
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'confirm') {
      // Protection-Lernkanal: gelernte Regel > Explorations-Arm (Training)
      // > Accept-Default. Features kommen als protMeta aus dem Hook.
      const { protectionDecision } = require('./_deck-profile');
        if (typeof protectionDecision !== 'function') return { confirmed: true }; // Teildeployment-Schutz
      const meta = promptData.protMeta || { d: 0, hp: 1 };
      const pi = typeof meta.pi === 'number' ? meta.pi : engine._cpuPlayerIdx;
      return { confirmed: protectionDecision(engine, pi, promptData.title, meta) };
    }
    return undefined;
  },

  attachmentHosts(gs, pi, engine) {
    if (bereitsImSpiel(gs, pi, engine)) return [];   // v1166
    return attachmentHostsFor(gs, pi, engine);
  },

  /**
   * Umhaengen (Inheritance Ceremony, 12.10.): der Regen faellt jetzt ueber einem anderen Helden — die Ueberlagerung dort neu starten (am alten Wirt hat sie
   * `onCardLeaveZone` beendet). Der Umleitungs-Effekt selbst haengt an der Zone der Karte und zieht von allein mit.
   */
  async attachmentMovedToHost(engine, inst, { toOwner, toHeroIdx }) {
    engine._broadcastEvent('tempeste_rain_start', { instId: inst.id, owner: toOwner, heroIdx: toHeroIdx, zoneSlot: inst.zoneSlot });
  },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;

      const engine  = ctx._engine;
      const gs      = engine.gs;
      const pi      = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps      = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      // ── Pick destination Hero + slot ──
      // v650: Anlegen ueber den geteilten Vorgang — Caster-Held bevorzugt,
      // sonst ein anderer eigener Held (wie bisher: kein Prompt noetig,
      // der Baustein fragt nur, wenn mehrere Plaetze in Frage kommen).
      const res = await attachToHero(ctx, CARD_NAME, {
        preferCaster: true,
        description: 'Choose a Hero you control to attach Prophecy of Tempeste to.',
        confirmLabel: '🔮 Attach!', skipEnterHook: true,
      });
      if (!res) return;
      const destHero = res.host.heroIdx, destSlot = res.host.slotIdx, inst = res.inst;
      const destSeite = res.host.owner;   // Brettseite (Als Vorgabe 29.9.: auch ein uebernommener Held)
      const destHeroObj = gs.players[destSeite]?.heroes?.[destHero];

      // Permanent rain overlay — client owns the lifetime by listening
      // to start + stop pairs keyed on (owner, heroIdx, zoneSlot).
      engine._broadcastEvent('tempeste_rain_start', {
        instId: inst.id,
        owner: destSeite, heroIdx: destHero, zoneSlot: destSlot,
      });

      engine.log('prophecy_of_tempeste_attached', {
        player: ps.username, hero: destHeroObj?.name,
      });

      await engine.runHooks('onCardEnterZone', {
        enteringCard: inst, toZone: 'support', toHeroIdx: destHero,
        _skipReactionCheck: true, _anhaengselAnleger: pi,
      });
      engine.sync();
    },

    /**
     * Stop the rain overlay when this card leaves its support zone
     * (destroyed, swapped, etc.).
     */
    onCardLeaveZone: async (ctx) => {
      if (ctx.leavingCard?.id !== ctx.card.id) return;
      if (ctx.fromZone !== 'support') return;
      ctx._engine._broadcastEvent('tempeste_rain_stop', {
        instId: ctx.card.id,
      });
    },

    /**
     * Hero damage redirect. Fires on every hero damage instance — we
     * filter here for "another target on the controller's side, not the
     * host" and prompt the controller for an opt-in redirect.
     */
    beforeDamage: async (ctx) => {
      if (ctx.cardZone !== 'support') return;
      if (ctx.cancelled) return;
      // Re-entry guard: skip the redirected hit so we don't loop.
      if (ctx.source?._tempesteRedirected) return;

      const engine = ctx._engine;
      const gs     = engine.gs;
      const ownerIdx = ctx.cardOwner;
      const ps     = gs.players[ownerIdx];
      if (!ps) return;

      // Host must still be alive + functional.
      const host = ctx.attachedHero;
      if (!host?.name || host.hp <= 0) return;
      // ★ W7a (R02-23, Al): „Damage this Hero would take cannot exceed 100" ist ein Dauerdeckel des ANHANGS — Anhänge sind
      // eigene Karten und ruhen nicht, nur weil der Träger gefroren/betäubt/negiert ist. W27a: das gilt jetzt auch für die Umleitung.

      // ★ v1280 (Als Befund 22.9.: „Prophecy of Tempeste cappt eingehenden
      // Schaden gegen den Hero noch nicht bei 100 — sollte ALLER Schaden an
      // jenem Hero sein"). „Damage this Hero would take cannot exceed 100"
      // galt bisher nur fuer den UMGELEITETEN Treffer (Deckel vor dem
      // Nachschlag weiter unten). Jetzt deckelt die Karte JEDEN Treffer
      // gegen ihren Traeger — auch Schaden, der nie umgeleitet wurde.
      // `setAmount` ist der absolute Weg (Deckel statt Abzug) und beachtet
      // eine gesetzte `cannotBeReduced`-Klammer; echter Durchschlag-Schaden
      // (Ida, Monia-Bot) bleibt damit wie ueberall unbeschnitten.
      // ★ Spielgestalter-Entscheidung 17.11.2026: der Deckel ist eine Reduktion — unreduzierbarer Schaden der QUELLE (True Damage-Stempel, `_tempesteUnreduzierbar` an der
      // eigenen unreduzierbaren Umleitung) wird nicht gedeckelt.
      if (ctx.target === host && (ctx.amount || 0) > DAMAGE_CAP && !ctx.trueDamage && !ctx.source?._tempesteUnreduzierbar) {
        engine.log('prophecy_of_tempeste_cap', {
          player: ps.username, hero: host.name,
          original: ctx.amount, capped: DAMAGE_CAP,
          source: ctx.source?.name || undefined,
        });
        // W16g (R02-04): der Deckel ist Tempestes EIGENE Regel und von „cannot be reduced" ausgenommen — die Engine klammert
        // Schaden an den Traeger (`_isHeroDamageUnstoppable`), `setAmount` wuerde den Deckel sonst abweisen.
        ctx.setFlag('cannotBeReduced', false);
        ctx.setAmount(DAMAGE_CAP);
        ctx.setFlag('cannotBeReduced', true);
      }
      // ★ W27a (Al, 21.10.2026): „Attachments liegen bei Frozen/Stunned nicht still" — das Welle-8-Ruling (Umleitung ruht bei
      // Frost/Betäubung/Negation des Wirts) ist ZURÜCKGENOMMEN. Die Umleitung läuft wie der Deckel unabhängig vom Zustand des Wirts.

      // Target must be a hero on the SAME side, NOT the host itself.
      const target = ctx.target;
      if (!target || target.hp === undefined || target.hp <= 0) return;
      if (target === host) return;
      if (!((ctx.amount || 0) > 0)) return;   // „would take damage": schon auf 0 gesenkt → kein Angebot
      // ★ Spielgestalter-Entscheidung 17.11.2026: kein Doppeltreffer — trifft derselbe Mehrziel-Schlag (Fireball auf den Traeger UND einen anderen Helden, Flaechenschlag) den Traeger ohnehin selbst, wird nichts auf ihn umgeleitet.
      if (engine.schlagTrifftZiel(host)) return;
      const targetOwnerIdx = engine._findHeroOwner(target);
      // Kontrolle statt Seite (Styx 28.9.): „another target you control".
      if (targetOwnerIdx < 0 || engine.heroSideOf(targetOwnerIdx, target) !== ownerIdx) return;

      // Once per turn (per Tempeste instance).
      const hoptKey = `tempeste_redirect:${ctx.card.id}`;
      if (gs.hoptUsed?.[hoptKey] === gs.turn) return;

      // ★ Spielgestalter-Entscheidung 17.11.2026: „cannot be reacted to" (Surefire Shot, Midnight Assault: `engine._reaktionGesperrt`) — keine Umleitung angeboten (der Deckel am
      // Traeger oben bleibt: Passiv, keine Reaktion).
      if (engine._reaktionGesperrt(ownerIdx)) return;
      // Quellen, die nicht umgeleitet werden duerfen (Acid Vial, Glasowt): keine Umleitung.
      if (engine.schadenNichtUmleitbar(ctx.source, ctx.cannotBeRedirected)) return;

      // Prompt the controller (the player holding Tempeste).
      const heroName = target.name || 'Hero';
      const srcName  = ctx.source?.name || 'An effect';
      const incoming = ctx.amount || 0;
      // ★ Spielgestalter-Entscheidung 17.11.2026: unreduzierbarer Schaden (True Damage / `cannotBeReduced`) wird umgeleitet, aber NICHT gedeckelt (Warnungsprinzip, s. Kopf).
      const unreduzierbar = !!(ctx.trueDamage || ctx.cannotBeReduced);
      const frage = umleitFrage(heroName, incoming, srcName, host.name, unreduzierbar);
      const confirmed = await engine.promptGeneric(ownerIdx, {
        type: 'confirm',
        protMeta: { d: incoming, hp: target.hp, pi: ctx.cardOwner },
        title: CARD_NAME,
        message: frage.message,
        showCard: CARD_NAME,
        ...(frage.hinweis ? { _nutzlos: true } : {}),
        confirmLabel: '🌧️ Redirect!',
        cancelLabel: 'No',
        cancellable: true,
      });
      if (!engine._confirmSaidYes(confirmed)) return;

      // Claim HOPT NOW so the same instance can't be re-prompted by a
      // mid-redirect cascade (extremely unlikely but defensive).
      if (!gs.hoptUsed) gs.hoptUsed = {};
      gs.hoptUsed[hoptKey] = gs.turn;
      if (await engine._passivAusloesungNegiert(CARD_NAME, ownerIdx, ctx.cardHeroIdx, { quelle: ctx.source, negiert: 'schaden' })) { engine.sync(); return; }   // „you may redirect": freiwillig, also kettbar (Stubborn Getaway, Unguarded Gate; Spielgestalter 24.12.2026)

      // Cap before the redirect — Tempeste's own cap is exempt from
      // "cannot be reduced". Unreduzierbarer Schaden: kein Deckel (17.11.2026).
      const cappedAmount = unreduzierbar ? incoming : Math.min(DAMAGE_CAP, incoming);

      // Cancel the original hit. `_umgeleitet`: die Engine wertet das Abbrechen als UMLEITUNG und nimmt es bei „cannot be negated"-Schaden (Ida, True Damage) nicht zurueck
      // (sonst nähmen Ziel UND Träger den Treffer; wie Mean Cute Cat / Gigantisaur Brachion).
      ctx.cancelled = true;
      if (typeof ctx.setFlag === 'function') ctx.setFlag('_umgeleitet', true);

      // Visual: brief lightning thread from the original target to host.
      engine._broadcastEvent('tempeste_redirect_strike', {
        srcOwner: ownerIdx, srcHeroIdx: targetOwnerIdx === ownerIdx ? ctx.cardHeroIdx : -1,
        fromOwner: targetOwnerIdx,
        fromHeroIdx: (gs.players[targetOwnerIdx]?.heroes || []).indexOf(target),
        toOwner: ctx.cardHeroOwner ?? ownerIdx, toHeroIdx: ctx.cardHeroIdx,   // Styx 28.9.: Brettseite
      });
      await engine._delay(ANIM_FLY_MS);

      // Re-fire the damage on the host. The synthetic source carries the
      // redirect flag so this hook doesn't catch its own re-entry, and
      // `cannotBeNegated: true` skips Cloudy / buff multipliers in the
      // engine's damage path.
      const syntheticSource = {
        ...(ctx.source || {}),
        _tempesteRedirected: true,
        ...(unreduzierbar ? { _tempesteUnreduzierbar: true } : {}),
      };
      // True Damage bleibt True Damage (Rockfall & Co. laufen am Traeger weiter ueber den Weg ohne Reduktion/Negation).
      if (ctx.trueDamage) {
        await engine.actionDealTrueDamage(syntheticSource, host, cappedAmount, { type: ctx.type || 'other' });
      } else {
        await engine.actionDealDamage(syntheticSource, host, cappedAmount, ctx.type, {
          cannotBeNegated: true,
        });
      }

      engine.log('prophecy_of_tempeste_redirect', {
        player: ps.username,
        from: target.name,
        to: host.name,
        original: incoming,
        applied: cappedAmount,
      });
      engine.sync();
    },

    /**
     * ★ Spielgestalter-Entscheidung 17.11.2026: True Damage („cannot be reduced or negated": Rockfall, Pressure Projectile, Surefire Shot, Acid Vial …) auf einen Helden laeuft nur ueber
     * `beforeTrueDamage`. Die Umleitung wird dort nach dem Warnungsprinzip angeboten und findet statt; der 100-Deckel (eine Reduktion) greift nicht, der Traeger nimmt den vollen Betrag.
     * Gleiche Logik wie `beforeDamage` (`ctx.trueDamage`: die Umleitung bleibt True Damage).
     */
    beforeTrueDamage: async (ctx) => module.exports.hooks.beforeDamage(ctx),

    /**
     * Creature damage redirect. The engine batches creature damage —
     * this hook receives the full entries[] and we cancel any entry
     * whose target is on the controller's side (a redirect candidate),
     * then fire actionDealDamage on the host for the capped amount.
     *
     * Limitation: the engine doesn't fan-out per-entry prompts before
     * batch resolution, so we prompt per entry inline. The HOPT lock
     * applies to the Tempeste instance, so at most one creature
     * redirect happens per turn even if a multi-target damage spell
     * dumps on multiple of our creatures simultaneously.
     */
    beforeCreatureDamageBatch: async (ctx) => {
      if (ctx.cardZone !== 'support') return;

      const engine = ctx._engine;
      const gs     = engine.gs;
      const ownerIdx = ctx.cardOwner;
      const ps     = gs.players[ownerIdx];
      if (!ps) return;

      const host = ctx.attachedHero;
      if (!host?.name || host.hp <= 0) return;
      // W27a: kein Ruhe-Prüfer mehr — Anhänge liegen bei Frost/Betäubung/Negation des Wirts nicht still (s. beforeDamage).
      if (engine._reaktionGesperrt(ownerIdx)) return;   // „cannot be reacted to" (Surefire Shot, Midnight Assault): keine Umleitung angeboten (Spielgestalter-Entscheidung 17.11.2026)

      const hoptKey = `tempeste_redirect:${ctx.card.id}`;
      if (gs.hoptUsed?.[hoptKey] === gs.turn) return;
      if (engine.schlagTrifftZiel(host)) return;   // Spielgestalter-Entscheidung 17.11.2026: kein Doppeltreffer (derselbe Mehrziel-Schlag trifft den Traeger ohnehin selbst)

      const entries = ctx.entries || [];
      // First eligible entry whose target belongs to the controller.
      let candidate = null;
      for (const e of entries) {
        if (e.cancelled || e._immuneCreature) continue;   // nimmt ohnehin keinen Schaden (Wowkyrie, The Egg of God, Cardinal Beasts …)
        if (!e.inst) continue;
        // Controller-aware "Creatures you control" — the OR form
        // wrongly included cross-side-placed Creatures still owned by
        // us but currently controlled by opp.
        if ((e.inst.controller ?? e.inst.owner) !== ownerIdx) continue;
        // Skip entries whose source is our own redirect re-fire.
        if (e.source?._tempesteRedirected) continue;
        if (e.amount <= 0) continue;
        // Quellen, die nicht umgeleitet werden duerfen (Acid Vial, Glasowt): keine Umleitung.
        if (engine.schadenNichtUmleitbar(e.source, e.cannotBeRedirected)) continue;
        candidate = e;
        break;
      }
      if (!candidate) return;

      const incoming = candidate.amount || 0;
      const srcName  = candidate.source?.name || 'An effect';
      // ★ Spielgestalter-Entscheidung 17.11.2026: unreduzierbarer Schaden (True Damage / `cannotBeReduced`) wird umgeleitet, aber NICHT gedeckelt (Warnungsprinzip, s. Kopf).
      const unreduzierbar = !!(candidate.trueDamage || candidate.cannotBeReduced);
      const frage = umleitFrage(candidate.inst.name, incoming, srcName, host.name, unreduzierbar);
      const confirmed = await engine.promptGeneric(ownerIdx, {
        type: 'confirm',
        title: CARD_NAME,
        message: frage.message,
        showCard: CARD_NAME,
        ...(frage.hinweis ? { _nutzlos: true } : {}),
        confirmLabel: '🌧️ Redirect!',
        cancelLabel: 'No',
        cancellable: true,
      });
      if (!engine._confirmSaidYes(confirmed)) return;

      if (!gs.hoptUsed) gs.hoptUsed = {};
      gs.hoptUsed[hoptKey] = gs.turn;
      if (await engine._passivAusloesungNegiert(CARD_NAME, ownerIdx, ctx.cardHeroIdx, { quelle: candidate.source, negiert: 'schaden' })) { engine.sync(); return; }

      const cappedAmount = unreduzierbar ? incoming : Math.min(DAMAGE_CAP, incoming);
      candidate.cancelled = true;
      candidate._umgeleitet = true;

      engine._broadcastEvent('tempeste_redirect_strike', {
        // Animation source = PHYSICAL side (where the creature renders).
        fromOwner: candidate.inst.stolenBy != null
          ? candidate.inst.owner
          : (candidate.inst.controller ?? candidate.inst.owner),
        fromHeroIdx: candidate.inst.heroIdx,
        fromZoneSlot: candidate.inst.zoneSlot,
        toOwner: ctx.cardHeroOwner ?? ownerIdx, toHeroIdx: ctx.cardHeroIdx,   // Styx 28.9.: Brettseite
      });
      await engine._delay(ANIM_FLY_MS);

      const syntheticSource = {
        ...(candidate.source || {}),
        _tempesteRedirected: true,
        ...(unreduzierbar ? { _tempesteUnreduzierbar: true } : {}),
      };
      if (candidate.trueDamage) {
        await engine.actionDealTrueDamage(syntheticSource, host, cappedAmount, { type: candidate.type || 'other' });   // True Damage bleibt True Damage
      } else {
        await engine.actionDealDamage(syntheticSource, host, cappedAmount, candidate.type || 'normal', {
          cannotBeNegated: true,
        });
      }

      engine.log('prophecy_of_tempeste_redirect', {
        player: ps.username,
        from: candidate.inst.name,
        to: host.name,
        original: incoming,
        applied: cappedAmount,
      });
      engine.sync();
    },
  },
};
