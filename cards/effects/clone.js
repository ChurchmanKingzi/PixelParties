// ═══════════════════════════════════════════
//  CARD EFFECT: "Clone"
//  Creature (Normal, Lv 2, Summoning Magic, HP 0 — geteilter Pool)
//
//  „Once per turn, when the corresponding Hero uses a Normal Attack or Spell, this Creature may perform an exact copy of it against the same target(s), using the same Attack stat
//   and Ability level. This Creature and the corresponding Hero share 1 HP pool. You can only control 1 "Clone" at a time."
//
//  ── GETEILTER HP-POOL ───────────────────────────────────────────────────
//  `sharesHpWithHero: true` (Puppets-/Bonded-Companion-Vertrag v704): Schaden und Heilung an der Kreatur werden auf den Helden derselben Spalte umgebucht, deshalb 0 HP in der Datenbank.
//  Fällt der Held auf anderem Weg (Insta-Kill, Opferung), geht der Klon mit (`companionHeldGefallen`, wie die Bonded Companions). Der Klon darf umgezogen werden (der Text sagt nichts anderes);
//  „corresponding Hero" ist der Held der Spalte, in der er gerade steht.
//
//  ── „YOU CAN ONLY CONTROL 1" ────────────────────────────────────────────
//  `beforeSummon` (jede Beschwörung dieser Karte, auch nicht aus der Hand) + `canSummon` (Spielbarkeit, Muster Cute Phoenix/Crum): solange der Spieler einen aufgedeckten Clone kontrolliert, ist
//  keine zweite Beschwörung möglich. Der Zähler ist KONTROLLE, nicht Brettseite (`controller ?? owner`).
//
//  ── „WHEN THE CORRESPONDING HERO USES A NORMAL ATTACK OR SPELL" ─────────
//  `afterSpellResolved` des Klons: Der Held der Spalte hat eine Karte vom Typ Attack ODER Spell mit Untertyp NORMAL (nicht Reaction/Attachment/Area/Surprise) über den normalen Spielweg
//  gewirkt (`doPlaySpell`), sie wurde nicht ganz negiert (das Ereignis kommt dann gar nicht) und der Wirker ist der Kontrolleur des Klons. Der Held muss noch leben, der Klon steht noch (er konnte
//  im Schlag gefallen sein), ist nicht stummgeschaltet (Hook-Filter) und das Limit „1 pro Zug" (`claimHOPT('clone-copy')`) ist frei — es wird erst NACH dem Ja des Spielers gestempelt.
//
//  ── „EXACT COPY … AGAINST THE SAME TARGET(S)" ───────────────────────────
//  Der Server zeichnet die Zielwahlen des Wurfs auf (`gs._klonAufnahme`, Engine `_zielwahlAbschliessen`: je Wahl Titel + gewählte IDs). Die Kopie läuft über denselben Weg wie der Zauber
//  (`onPlay` einer synthetischen Instanz der Karte, Wirker = der Held der Spalte, `gs._wirkerSeite` gestempelt → Ability-Stufe und Attack-Stat sind die des Helden), nur beantwortet die Engine
//  jede Zielwahl des Wirkers aus der Aufzeichnung (`gs._klonWiedergabe`, Engine `promptEffectTarget`): derselbe Titel, in Aufnahme-Reihenfolge, nur noch wählbare Ziele. Schutz-/Umlenk-/
//  Surprise-Fenster laufen für die Kopie wie für jeden Wurf (ein Surprise des Gegners kann die Kopie negieren). Auch Ziele, die der GEGNER für die Karte wählt (Ricochet, Duel, Chain Lightning), wiederholen
//  sich (`von` je Eintrag). Alle anderen Entscheidungen der Karte (Optionen, Karten wählen, Weapon Storms abzulegende Karten: `engine._klonWahlNeu`) trifft der Spieler neu. Eine Kopie wird nur angeboten, wenn mindestens ein aufgezeichnetes Ziel noch steht (lebender Held / Kreatur an seinem Platz) und die Karte jetzt noch spielbar ist
//  (`spellPlayCondition`); eine „once per game"-Karte hat kein zweites Wirken. Kosten der Karte („to use this Spell", `payActivationCost`) zahlt die Kopie wie bei Magic Mirror.
//  ★ Der KLON führt die Kopie aus (Al, 24.10.): Schadensquelle ist der Klon, nicht der Held (`gs._klonKopie` → Engine `istKlonQuelle`/`_klonSicht`: Shrink, Waffen-Boni, Pfeile und Angriffs-Fenster des Helden
//  gelten für die Kopie nicht; Schutz des Ziels schon). Dashes und Projektile starten an seinem Platz (`_spellCasterOverride`), Surprises/Rückstoß sehen ihn als Angreifer (`_spellCasterCreature`);
//  ATK und Fähigkeitsstufen sind die des Helden. Test: `docs/niche-tests/repro/W72/c-05`.
//  Die Kopie ist KEIN Gebrauch einer Karte durch den Helden: keine Zähler (gespielte Attacks/Spells), kein `afterSpellResolved`, keine Aktion, keine Ablage — die Instanz verschwindet danach.
//
//  ── AKTIONSSPERRE (Spielgestalter-Entscheidung 18.11.2026) ───────────────
//  Prinzip: Eine zweite INSTANZ eines Spells/Angriffs zu wirken ist eine neue Aktion und wird von der Aktionssperre (`engine.areActionsBlocked(pi)`: Overflowing Chalice, Kents Schulden,
//  `_playerActionLockedTurn`, `ps.actionLocked`) blockiert. Die Kopie des Clone („may perform an exact copy of it") ist so eine zweite Instanz: ist der Kontrolleur des Klons
//  aktionsgesperrt, entfällt die Kopie KOMPLETT — kein Angebot, keine Kosten, kein Einmal-Stempel „once per turn", kein Kettenfenster; das Original läuft normal weiter (wie Magic Mirror).
//  Ohne Sperre unverändert.
//  ★ Spielgestalter 14.12.2026 („Ja"): ebenso entfällt die Kopie unter der Attack-/Spell-Sperre von Trial of Coolness & Co. und unter Rioting Village
//  („no more than 1 Attack per turn"; die noch ungezählte Attack des Helden zählt dafür mit). Die Kopie bleibt dabei nicht klonbar und ungezählt.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  Keine eigene Zonen-Animation (das Echo-Abbild am Helden ist entfallen, Al 24.10.): nur der Auftritt der Karte (`showTriggeredEffect`) und das Glühen am Klon beim Auslösen — danach die Kopie selbst.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { kontrolliert } = require('./_double-shared');
const { companionHeldGefallen, companionGlow } = require('./_bonded-companions-shared');

const CARD_NAME = 'Clone';
const HOPT_KEY = 'clone-copy';
const ANIM_MS = 250;
// gs-Marken, die eine Kopie verändern darf und die der äußere Wurf danach unverändert wiederfinden muss
const dbg = (m) => { if (process.env.CLONE_DEBUG) process.stderr.write('[clone] ' + m + '\n'); };
// „Performs a copy of the Spell" schließt Kosten UND Einschränkungen ein (Al, 24.10.): jede Karte mit einem Limit je Zug/Partie oder einer „must be the only/first …"-Bedingung ist nicht klonbar.
const NICHT_KLONBAR = [
  /can only (?:play|use|activate) (?:1|one)\b[^.]*\bper (?:turn|game)/i,   // „You can only play 1 "X" per turn" / „Each Hero can only use 1 "X" per turn"
  /\bonce per (?:turn|game)\b/i,
  /\bper game\b/i,
  /must be the (?:only|first)\b/i,                                         // „This must be the only Attack you play this turn" (Knife Throw, Eraser Beam, Off with His Head! …)
];
const GS_MARKEN = ['_spellCancelled', '_spellNegatedByEffect', '_negationWhole', '_spellPlacedOnBoard', '_spellReturnToHand', '_spellFreeAction', '_spellForcesActionConsume',
  '_spellKeepInstance', '_spellWasInherent', '_spellDamageLog', '_spellExcludeTargets', '_immediateActionContext', '_surpriseCheckedHeroes', '_deferredRecoil'];

/** Steht dieses aufgezeichnete Ziel noch? (Held lebt / Kreatur an ihrem Platz; andere Zieltypen gelten als vorhanden) */
function zielSteht(engine, id, instId = null) {
  const m = /^hero-(\d+)-(\d+)$/.exec(id);
  if (m) { const h = engine.gs.players[+m[1]]?.heroes?.[+m[2]]; return !!(h?.name && h.hp > 0); }
  const e = /^equip-(\d+)-(\d+)-(\d+)$/.exec(id);
  if (e) {
    const inst = engine.kreaturAnBrett(+e[1], +e[2], +e[3]);
    if (!inst || inst.zone !== 'support' || !((inst.counters?.currentHp ?? 1) > 0)) return false;
    // Dieselbe Karte, nicht nur derselbe Platz: nach dem Tod von Undurdle, Cute Bird … kann sofort eine andere Creature dort liegen.
    return instId == null || engine.cardInstances.some(c => c.id === instId && c.zone === 'support' && !c._deathResolved
      && engine.physicalSide(c) === +e[1] && c.heroIdx === +e[2] && c.zoneSlot === +e[3]);
  }
  return true;
}

module.exports = {
  activeIn: ['support'],
  sharesHpWithHero: true,              // „share 1 HP pool" — Puppets-Vertrag

  /** „You can only control 1": jede Beschwörung prüft es. */
  async beforeSummon(ctx) { return !kontrolliert(ctx._engine, ctx.cardOwner, CARD_NAME); },
  canSummon(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    return !engine.cardInstances.some(c => c.zone === 'support' && c.name === CARD_NAME && !c.faceDown && (c.controller ?? c.owner) === pi && c.id !== ctx.card?.id);
  },

  /** CPU: die Kopie immer annehmen (die Standard-Ablehnung abbrechbarer Bestätigungen würde den Klon nie auslösen). */
  cpuResponse(engine, kind, promptData) {
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },

  hooks: {
    onHeroKO: companionHeldGefallen,    // der Held fällt → der Klon geht mit (kein eigener HP-Vorrat)

    // ★ Darion (geteilte Equip-Zone): „same target(s)" ist die konkrete KARTE. Die Aufzeichnung kennt nur die Platz-ID (`equip-<Seite>-<Held>-<Platz>`); bei einem Stapel bleibt der Platz
    // stehen, auch wenn die gewählte Karte weg ist — die Kopie würde dann eine ANDERE Karte des Stapels treffen (bei getrennten Zonen ist der Platz leer und das Ziel erloschen).
    // Darum merkt sich der Klon, aus welchen Plätzen während des Original-Wurfs eine Ausrüstung abgegangen ist; solche Ziele gelten bei der Kopie als erloschen.
    onCardLeaveZone: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const rec = gs._klonAufnahme;
      if (!rec || gs._klonWiedergabe || gs._klonKopie) return;
      const weg = ctx.leavingCard;
      if (!weg || ctx.fromZone !== 'support' || !engine.istEquipArtifact(weg)) return;
      (rec.wegAusPlatz = rec.wegAusPlatz || []).push(`equip-${engine.physicalSide(weg)}-${weg.heroIdx}-${weg.zoneSlot}`);
    },

    // „performs" gilt auch negiert (`_action-shared.js`): nach der Zielwahl negiert → „the same target(s)" sind bekannt, die Kopie ist möglich; in der Kette negiert → es gab keine Ziele, keine Kopie.
    afterSpellPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),
    afterAttackPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),
    afterSpellResolved: async (ctx) => {
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support' || inst.faceDown) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      dbg('afterSpellResolved ' + ctx.spellName);
      if (gs._klonKopie) return;                                       // eine Kopie löst keine Kopie aus
      const rec = gs._klonAufnahme;
      if (!rec || rec.name !== ctx.spellName) { dbg('keine Aufzeichnung ' + ctx.spellName); return; }                  // nur Würfe über den normalen Spielweg tragen eine Aufzeichnung

      if ((ctx.wurdeNegiert || ctx._wurdeZu?.negiert) && !rec.eintraege.some(e => e.ids.length > 0)) { dbg('negiert, Ziele unbekannt'); return; }

      // ── der „corresponding Hero" hat gewirkt ──
      const feld = engine.physicalSide(inst);                           // Brettseite des Klons = Reihe seines Helden
      // Spielgestalter-Entscheidung 17.11.2026: „corresponding Hero" gilt zum Zeitpunkt des WIRKENS, also VOR einem Tausch (Teleport): `heroIdxWirkzeit` ist der Platz des Wirkers vor der Auflösung,
      // `ctx.heroIdx` bei Teleport schon der Platz danach. Wirkt Sid (Clone-Spalte) das Teleport, bietet der Clone die Kopie an; wirkt der Held der Nachbarspalte es, nicht.
      const wirkSpalte = ctx.heroIdxWirkzeit ?? ctx.heroIdx;
      if (ctx.heroOwner !== feld || wirkSpalte !== inst.heroIdx) { dbg('anderer Held'); return; }
      const pi = engine.kontrolleurVon(inst);
      if (ctx.casterIdx !== pi) { dbg('anderer Wirker'); return; }                                 // der Kontrolleur des Klons spielt die Karte
      const hero = gs.players[feld]?.heroes?.[inst.heroIdx];
      if (!hero?.name || hero.hp <= 0) return;

      // ── Normal Attack oder Spell ──
      const cd = ctx._wurdeZu ? engine._getCardDB()[ctx._wurdeZu.name] : ctx.spellCardData;   // Chaos Magic WURDE dieser Spell: kopiert wird er, gegen seine Ziele
      if (!cd || cd.subtype !== 'Normal' || !(hasCardType(cd, 'Attack') || hasCardType(cd, 'Spell'))) return;
      if (hasCardType(cd, 'Creature') || hasCardType(cd, 'Artifact') || hasCardType(cd, 'Potion')) return;

      if (gs.hoptUsed?.[`${HOPT_KEY}:${pi}`] === gs.turn) return;

      // ── ist die Karte kopierbar? ──
      const name = ctx._wurdeZu?.name ?? ctx.spellName;
      const script = loadCardEffect(name);
      if (!script?.hooks?.onPlay) { dbg('kein onPlay'); return; }
      if (script.oncePerGame || script.oncePerGameKey || NICHT_KLONBAR.some(r => r.test(cd.effect || ''))) { dbg('Limit/Einschränkung der Karte'); return; }   // ein zweites Wirken gibt das Limit nicht her
      const wegAusPlatz = new Set(rec.wegAusPlatz || []);   // Darion: Plätze, aus denen das Original eine Ausrüstung abgezogen hat (das gewählte Ziel ist dort weg)
      let eintraege = rec.eintraege.map(e => ({ title: e.title, von: e.von, kette: e.kette, ids: e.ids.filter(id => zielSteht(engine, id, e.insts?.[id]) && !wegAusPlatz.has(id)) }));
      if (script.klonBrauchtAlleZiele && eintraege.some(e => e.ids.length === 0)) { dbg('ein Beteiligter fehlt'); return; }   // Duel, Clash of Champions: gegen einen anderen Hero wäre es keine „exact copy … against the same target(s)"
      // Mehrere Wahlen unter demselben Titel (Ricochet): ein gefallenes Ziel fällt aus der Reihe, die übrigen rücken nach
      eintraege = eintraege.filter(e => e.ids.length > 0 || !eintraege.some(x => x !== e && x.title === e.title && x.von === e.von && x.ids.length > 0));
      if (rec.eintraege.length > 0 && !eintraege.some(e => e.ids.length > 0)) { dbg('Ziele weg'); return; }   // keines der Ziele steht noch → „same target(s)" gibt es nicht mehr
      // Einschränkungen der Karte gelten für die Kopie (Al, 24.10.): die Voraussetzungen des SPIELENS (`spellPlayCondition`) müssen jetzt noch erfüllt sein.
      try { if (script.spellPlayCondition && !script.spellPlayCondition(gs, pi, engine)) { dbg('spellPlayCondition false'); return; } }
      catch (err) { console.error('[Clone] spellPlayCondition', name, err.message); return; }
      // … und „the user" muss sie noch benutzen können (Weapon Storm: nichts mehr abzulegen → die Kopie wäre wirkungslos)
      try { if (script.canPlayWithHero && !engine._mitWirker(pi, inst.heroIdx, feld !== pi ? feld : null, () => script.canPlayWithHero(gs, pi, inst.heroIdx, cd, engine))) { dbg('canPlayWithHero false'); return; } } catch { /* kaputtes Tor sperrt nicht */ }
      // ★ Spielgestalter 14.12.2026 („Ja"): Rundensperren für Attacks/Spells gelten auch für die Kopie — Trial of Coolness & Co. („You cannot play other Attacks or Spells the turn
      // you play this card", `_attackSpellLockedTurn`) und Rioting Village („no player can use more than 1 Attack per turn", `blocksCardPlay`). Die Kopie zählt selbst weiterhin
      // NICHT (siehe Kopf); für Rioting Village zählt aber die Attack des Helden schon mit, die der Server erst nach diesem Hook zählt (außer Nieht/Kunagi haben sie vorgezählt).
      if (gs.players[pi]?._attackSpellLockedTurn === gs.turn) { dbg('Trial-Sperre'); return; }
      const _vz = gs._attackVorgezaehlt;
      const _originalUngezaehlt = cd.cardType === 'Attack' && !(_vz && _vz.pi === pi && _vz.heroIdx === wirkSpalte && _vz.name === name) ? 1 : 0;
      if (engine.brettSperrtKarte(pi, cd, { weitereAttacks: _originalUngezaehlt })) { dbg('brettweite Sperre (Rioting Village)'); return; }

      // ── Aktionssperre (Spielgestalter-Entscheidung 18.11.2026): die Kopie ist eine zweite Instanz = neue Aktion → entfällt komplett (siehe Kopf) ──
      if (engine.areActionsBlocked(pi)) {
        engine.log('clone_copy_blocked', { player: gs.players[pi]?.username, card: name, reason: 'actions_blocked' });
        dbg('Aktionssperre');
        return;
      }

      // ── „may": der Spieler entscheidet ──
      const ja = await ctx.promptConfirmEffect({
        title: CARD_NAME,
        message: `Perform an exact copy of ${name} against the same target(s)?`,
      });
      if (!ja) return;
      // ── Kosten der Karte (wie Magic Mirror: nur die Zauber-Form `payActivationCost(ctx)`) — abbrechbar, darum VOR dem Stempel des Limits ──
      const synth = engine._trackCard(name, pi, 'hand', inst.heroIdx, -1);
      if (feld !== pi) synth.heroOwner = feld;
      if (typeof script.payActivationCost === 'function' && script.payActivationCost.length <= 1) {
        let bezahlt;
        try { bezahlt = await script.payActivationCost(engine._createContext(synth, {})); }
        catch (err) { console.error('[Clone] payActivationCost', name, err.message); bezahlt = false; }
        if (bezahlt === false) { engine._untrackCard(synth.id); engine.sync(); dbg('Kosten nicht zahlbar'); return; }   // nichts passiert, das Limit bleibt frei
      }
      // COMMIT: ab hier gibt es keinen Abbruch mehr
      if (!engine.claimHOPT(HOPT_KEY, pi)) { engine._untrackCard(synth.id); return; }
      engine.log('clone_copy', { player: gs.players[pi]?.username, card: name, hero: hero.name });
      await engine.showTriggeredEffect(CARD_NAME, { source: inst });
      companionGlow(engine, inst);
      await engine._delay(ANIM_MS);

      // ── die Kopie: Zustand des äußeren Wurfs sichern, wirken, zurückstellen ──
      const gesichert = {};
      for (const k of GS_MARKEN) gesichert[k] = Object.prototype.hasOwnProperty.call(gs, k) ? gs[k] : undefined;
      for (const k of GS_MARKEN) delete gs[k];
      gs._spellDamageLog = engine.neuesZielprotokoll(name);
      gs._spellExcludeTargets = [];
      const wirkerAlt = gs._wirkerSeite;
      gs._wirkerSeite = { pi, heroIdx: inst.heroIdx, heroOwner: feld };
      const aufnahmeAlt = gs._klonAufnahme;
      delete gs._klonAufnahme;
      gs._klonKopie = { heroIdx: inst.heroIdx, feld, spellName: name, cloneId: inst.id };   // Quelle der Kopie ist der Klon (Engine `istKlonQuelle`)
      // „Der Clone SELBST führt die Kopie aus": Animationen (Dash, Projektil, Aufschlag) starten an seinem Platz, Surprise-/Rückstoß-Fenster sehen ihn als Angreifer
      // (Demon's-Gate-Muster: `_spellCasterOverride` + `_spellCasterCreature`); Fähigkeitsstufe und ATK bleiben die des Helden (`_wirkerSeite`, Hero-Kontext der Karte).
      const casterOvrAlt = gs._spellCasterOverride;
      const casterKreaturAlt = gs._spellCasterCreature;
      gs._spellCasterOverride = { owner: pi, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot };
      gs._spellCasterCreature = inst;
      gs._klonWiedergabe = { pi, queue: eintraege.map(e => ({ ...e, ids: e.ids.slice() })) };
      const geloeschtVor = (gs.players[pi].deletedPile || []).filter(n => n === name).length;
      const fireBoltsAlt = engine._fireBoltsEntscheid;   // W75a: Entscheidung 200/50 des äußeren Fire Bolts (Zweitwurf) — die Kopie entscheidet für sich
      try {
        // ★ Spielgestalter-Entscheidung 18.11.2026 („Kopien/Wiederholungen eines gespielten Zaubers öffnen Kettenfenster"): die Kopie ist wie jedes „performs" ein Spielen (`engine.performKettenfenster`):
        // Silence, Anti-Magic-Reaktionen, Hand-Reaktionen auf Attacks (Pfeile) usw. kommen zum Zug; Master's Plan/Lunar Eclipse nicht (Herkunft nicht Hand). Wirker ist die KREATUR (`trotzStatus`: kein
        // Helden-Wirker, wie Demon's Gate). Nichts wird erneut bezahlt; das Limit „1 pro Zug" ist ab dem Ja verbraucht. Wird die Kopie in der Kette negiert, löst ihr Rumpf nie auf.
        const _pfeileVorher = (hero._armedArrows || []).length;
        const _pk = await engine.performKettenfenster({ cardName: name, pi, heroIdx: inst.heroIdx, heroOwner: feld, ausHand: false, trotzStatus: true, kreaturWirkt: true });
        if (!_pk.negated) await engine.runHooks('onPlay', {
          _onlyCard: synth, playedCard: synth, cardName: name, zone: 'hand', heroIdx: inst.heroIdx, _skipReactionCheck: true,
        });
        if (cd.cardType === 'Attack' && _pfeileVorher === 0 && ((hero._armedArrows || []).length > 0 || hero._arrowsChainedCount != null)) await require('./_arrows-shared').clearArmedArrows(engine, pi);   // Pfeile, die erst in DIESEM Fenster scharf wurden, gelten nur für die Kopie
      } catch (err) {
        console.error(`[Clone] copy of "${name}" failed:`, err.message);
      } finally {
        delete gs._klonKopie;
        if (casterOvrAlt === undefined) delete gs._spellCasterOverride; else gs._spellCasterOverride = casterOvrAlt;
        if (casterKreaturAlt === undefined) delete gs._spellCasterCreature; else gs._spellCasterCreature = casterKreaturAlt;
        delete gs._klonWiedergabe;
        // „Delete this card" einer kopierten Karte (Meditation …): die Kopie ist keine Karte — das Duplikat im Löschstapel wieder nehmen
        if (script.deleteOnUse) {
          const pile = engine.handKartenBesitzerPs(gs.players[pi], name).deletedPile;
          const jetzt = pile.filter(n => n === name).length;
          for (let k = 0; k < jetzt - geloeschtVor; k++) { const i = pile.lastIndexOf(name); if (i >= 0) pile.splice(i, 1); }
        }
        if (!gs._spellPlacedOnBoard) engine.zauberInstanzNachBrettzug(synth);   // Wirkungsträger (`_spellKeepInstance`) lebt weiter
        for (const k of GS_MARKEN) { if (gesichert[k] === undefined) delete gs[k]; else gs[k] = gesichert[k]; }
        if (fireBoltsAlt === undefined) delete engine._fireBoltsEntscheid; else engine._fireBoltsEntscheid = fireBoltsAlt;
        if (wirkerAlt === undefined) delete gs._wirkerSeite; else gs._wirkerSeite = wirkerAlt;
        if (aufnahmeAlt) gs._klonAufnahme = aufnahmeAlt;
        engine.sync();
      }
    },
  },
};
