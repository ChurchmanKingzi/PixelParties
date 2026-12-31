// ═══════════════════════════════════════════
//  CARD EFFECT: "Quetzahuitl, Receiver of Sacrifices"
//  Hero — printed 200 HP / 200 ATK. Despite its `cardType: 'Hero'`,
//  this card sits in the player's MAIN DECK and gets drawn into hand
//  like any other card. It enters play through a reactive "divine
//  descent" trigger, not through the normal Hero-setup path.
//
//  Trigger:
//    When the LAST living Hero you control is defeated during your
//    opponent's turn while Quetzahuitl is in your hand:
//      1. Delete all your Heroes.
//      2. Delete every card in all your Heroes' Support and Ability
//         Zones (route to the Deleted pile, NOT the Discard pile).
//      3. Place Quetzahuitl from hand into the dying Hero's slot.
//      4. Attach up to 3 copies of "Divinity" pulled from your deck,
//         hand, or discard pile (priority order) — stacked into a
//         single ability slot, matching Sacrifice-to-Divinity's
//         placement convention.
//      5. When Quetzahuitl is later defeated, the controller loses
//         the game immediately.
//
//  Engine integration notes:
//    • Trigger lives in the hand-zone listener under `onHeroKO`
//      (`activeIn: ['hand']`). The engine walks all hand-zone
//      CardInstances with a matching hook during the KO cascade, so
//      Quetzahuitl reliably sees the death event before
//      `checkAllHeroesDead` runs — which is critical, because after
//      our placement Quetzahuitl is alive and the "all heroes dead
//      → game over" check correctly returns false.
//
//    • Replacement strategy: install Quetzahuitl in the slot of the
//      Hero that just died. Card text says the player chooses one
//      of their Hero Zones; defaulting to the dying slot keeps the
//      flow non-prompted mid-KO-cascade, which would otherwise be
//      jarring. Can be replaced with an explicit zone prompt later
//      if the user wants the literal "choose a slot" experience.
//
//    • Loss-on-defeat enforcement: a second `onHeroKO` listener
//      (`activeIn: ['hero']`) fires `engine.onGameOver` if this
//      card's own hero object is the one being KO'd. Without this,
//      a future effect that puts an extra Hero on the board next to
//      Quetzahuitl would silently let the game continue past
//      Quetzahuitl's defeat — `checkAllHeroesDead` only triggers
//      loss when EVERY Hero is dead.
//
//    • Divinity attachment: routed through `canAttachAbilityToHero`
//      with `allowRestricted: true` — same gate Sacrifice to
//      Divinity / Very Special Prisoner use to bypass Divinity's
//      `restrictedAttachment` block. The freshly-tracked
//      Quetzahuitl slot has empty ability zones, so the first
//      Divinity lands in slot 0 and copies 2 and 3 stack on top of
//      it (Divinity stacks up to 3 deep on a single slot).
// ═══════════════════════════════════════════

const CARD_NAME = 'Quetzahuitl, Receiver of Sacrifices';
const DIVINITY  = 'Divinity';
const ELIXIR    = 'Elixir of Immortality';
const { loadCardEffect } = require('./_loader');
const { hasCardType } = require('./_hooks');
const { hatEffekt, istHeldenTraeger } = require('./_gained-effects-shared');

module.exports = {
  // Hooks need to fire from the hand (trigger) AND from the hero
  // zone (loss-on-defeat).
  activeIn: ['hand', 'hero'],
  reactFromCreation: true,   // 11.11.: Hook-Trigger aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)

  // Never proactively playable. The card enters play only through
  // its reactive descent trigger; until then it sits dimmed in
  // hand. `canActivate: () => false` keeps the standard play paths
  // greyed out, `neverPlayable: true` keeps it out of chain windows
  // and CPU consideration.
  canActivate: () => false,

  // Eine Karte, die den fallenden letzten Helden gleich wiederbeleben will (Elixir of Immortality), fragt vorher hier an (Spielgestalter 23.12.2026, s. `vorWiederbelebung`).
  vorWiederbelebung,

  neverPlayable: true,

  hooks: {
    onHeroKO: async (ctx) => {
      // Branch by zone — hand triggers the descent, hero triggers
      // the loss enforcement.
      if (istHeldenTraeger(ctx.card)) {   // auch als gewonnener Effekt (Dangerous Knowledge, Pseudonia …)
        return handleLossOnDefeat(ctx);
      }
      if (ctx.cardZone === 'hand' || ctx.cardZone === 'creationZone') {   // Hand oder Crestinas Vorrat
        return handleHandTrigger(ctx);
      }
    },

    /** White Sacrificial Bull „is also treated as a Hero": fällt er als letzter Hero, steigt Quetzahuitl ebenfalls herab. */
    onCreatureDeath: async (ctx) => {
      if (ctx.cardZone !== 'hand' && ctx.cardZone !== 'creationZone') return;
      const engine = ctx._engine, gs = engine.gs, pi = ctx.cardOwner;
      if (ctx.isMyTurn || gs._quetzahuitlAscending) return;
      const tot = ctx.creature;
      if (!tot || (tot.controller ?? tot.owner) !== pi || !loadCardEffect(tot.name)?.alsoTreatedAsHero) return;
      if (engine.heroesControlledBy(pi).some(({ hero }) => hero?.name && hero.hp > 0)) return;
      if (engine.cardInstances.some(c => c.id !== tot.instId && engine.zaehltAlsHeld(c) && engine.dauerKontrolleurVon(c) === pi)) return;
      if (require('./_fern-liberated-shared').haeltAmLeben(engine, pi)) return;
      const platz = (gs.players[pi]?.heroes || []).find(h => h?.name && engine.heroSideOf(pi, h) === pi) || gs.players[pi]?.heroes?.[0];
      if (!platz) return;
      gs._quetzahuitlAscending = true;
      try { await performDescent(engine, pi, platz, ctx.card); } finally { delete gs._quetzahuitlAscending; }
    },
  },
};

// ═══════════════════════════════════════════
//  HAND TRIGGER — divine descent
// ═══════════════════════════════════════════

async function handleHandTrigger(ctx) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const ps = gs.players[pi];
  if (!ps) return;

  // Card text restricts the trigger to "during your opponent's
  // turn" — `ctx.isMyTurn` is true when this card's controller is
  // the active player, so abort whenever it's our own turn.
  if (ctx.isMyTurn) return;

  const dyingHero = ctx.hero;
  if (!dyingHero?.name) return;
  // ★ W31a (Al, 22.10.2026: „one of your Heroes" / „your Heroes" gilt nach aktueller KONTROLLE; Text: „When the LAST Hero YOU CONTROL is defeated …"): massgeblich ist,
  // wer die Helden GERADE KONTROLLIERT — nicht, in wessen Spalte sie stehen. Ein an den Gegner abgegebener eigener Held zaehlt nicht, ein uebernommener Gegnerheld
  // schon (dauerhaft; auf dem Gegnerzug gibt es keine temporaere Kontrolle des Spielers mehr).
  if (!isLastLivingHero(engine, pi, dyingHero)) return;
  if (dyingHero.hp > 0) return;                    // schon gerettet
  if (hatEffekt(dyingHero, CARD_NAME)) return;        // „When this Hero is defeated, you immediately lose": eine zweite Kopie rettet nicht (Spielgestalter 23.12.2026)
  if (dyingHero._quetzGefragt === engine.koStand(dyingHero)) return;   // für diesen Tod schon abgelehnt (zweite Kopie, zweiter Weg)

  // Reentrancy guard — protects against a second hand-resident
  // Quetzahuitl firing in the same KO cascade.
  if (gs._quetzahuitlAscending) return;
  gs._quetzahuitlAscending = true;
  try {
    // (Gabby, the Pirate Zombie „would be defeated … instead" war als `todErsatz` schon dran.)
    // ★ Spielgestalter 23.12.2026: würde der letzte Held ohnehin wiederbelebt, darf Quetzahuitl trotzdem kommen — dann aber auf Anfrage, mit der Quelle im Text.
    const quellen = wiederbelebungsQuellen(engine, pi, dyingHero, ctx.source);
    if (quellen.length > 0) {
      const antwort = await engine.promptGeneric(pi, {
        type: 'confirm', title: CARD_NAME, showCard: CARD_NAME,
        message: `${dyingHero.name} would otherwise be revived by ${quellen.join(' or ')}. Play ${CARD_NAME} instead?`,
        confirmLabel: '☀️ Descend!', cancelLabel: 'No',
        cancellable: true,
      });
      if (!antwort || antwort.cancelled || antwort.confirmed === false) { dyingHero._quetzGefragt = engine.koStand(dyingHero); return; }
      if (dyingHero.hp > 0) return;
    }
    await performDescent(engine, pi, dyingHero, ctx.card);
  } finally {
    delete gs._quetzahuitlAscending;
  }
}

/** Namen der Karten, die `held` nach diesem Tod wiederbeleben würden: Extra Life (Damsel Cecilia, Trial of Coolness …), Elixir of Immortality, Hand-Reaktionen mit `belebtHeldWieder`. */
function wiederbelebungsQuellen(engine, pi, held, quelle) {
  const ps = engine.gs.players[pi];
  const phys = (engine.gs.players || []).findIndex(p => (p?.heroes || []).includes(held));
  const heroIdx = phys >= 0 ? engine.gs.players[phys].heroes.indexOf(held) : -1;
  if (heroIdx < 0 || !engine.canReviveHero(held, { heilt: true })) return [];
  const namen = [];
  if (held._extraLife && !(held._extraLife.passiv && engine._isHeroEffectSilenced(phys, heroIdx))) namen.push(held._extraLife.by || 'Extra Life');
  if ((ps.permanents || []).some(p => p.name === ELIXIR && !p._triggered)) namen.push(ELIXIR);
  const roh = quelle?.controller ?? quelle?.owner;
  const info = { hero: held, heroIdx, ownerIdx: phys, kontrolleur: pi, source: quelle || null, sourceOwner: Number.isInteger(roh) && roh >= 0 ? roh : null, letzterHeld: true };
  if (phys === pi) for (const n of new Set(engine._rxNamen(ps))) {
    const sc = loadCardEffect(n);
    if (!sc?.belebtHeldWieder || engine._handPlayLockedFor(ps, n)) continue;
    if (sc.heroDefeatedCondition && !sc.heroDefeatedCondition(engine.gs, pi, engine, info)) continue;
    const kosten = engine._getCardDB()[n]?.cost || 0;
    if (kosten > 0 && !engine._rxCanAfford(ps, kosten, n)) continue;
    namen.push(n);
  }
  return [...new Set(namen)];
}

/**
 * Anfrage VOR einer Wiederbelebung noch im selben KO-Hook (Elixir of Immortality löst bei Einzelschlägen sofort auf): hält der Kontrolleur eine Quetzahuitl-Kopie, wird er jetzt gefragt.
 * `true` = Quetzahuitl ist gekommen, der Held ist gelöscht — die Wiederbelebung entfällt.
 */
async function vorWiederbelebung(engine, pi, held, quelle) {
  const inst = engine.cardInstances.find(c => c.name === CARD_NAME && c.owner === pi && (c.zone === 'hand' || c.zone === 'creationZone'));
  if (!inst || !held?.name) return false;
  await handleHandTrigger({ _engine: engine, cardOwner: pi, isMyTurn: engine.gs.activePlayer === pi, hero: held, source: quelle, card: inst });
  return !held.name;
}

function isLastLivingHero(engine, pi, dyingHero) {
  // W31a: Kontrolle statt Spalte (`heroesControlledBy`: eigene Spalte ohne die abgegebenen Helden, plus uebernommene Gegnerhelden).
  const mine = engine.heroesControlledBy(pi);
  if (!mine.some(e => e.hero === dyingHero)) return false;
  for (const { hero: h } of mine) {
    if (h === dyingHero) continue;
    if (h?.name && h.hp > 0) return false;
  }
  if (engine.heldKreaturenAmLeben(pi)) return false;                                 // White Sacrificial Bull zählt als Hero, solange er lebt
  if (require('./_fern-liberated-shared').haeltAmLeben(engine, pi)) return false;   // angelegte Fern bleibt sein Hero und kehrt zurück (Entscheidung 120)
  return true;
}

/**
 * W31a: Hero Zone in der EIGENEN Spalte, in die Quetzahuitl einzieht. Stand der fallende Held in der eigenen Spalte, ist es sein Platz (wie bisher). War es ein
 * uebernommener Gegnerheld, nimmt Quetzahuitl den ersten Platz der eigenen Spalte, den `pi` kontrolliert (eigener Held, besiegt oder lebend) oder der leer ist —
 * ein an den Gegner abgegebener eigener Held wird nie ueberschrieben. -1 = kein Platz.
 */
function findeHeroZone(engine, pi, dyingHero) {
  const ps = engine.gs.players[pi];
  const imi = (ps.heroes || []).findIndex(h => h === dyingHero);
  if (imi >= 0) return imi;
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const h = ps.heroes[hi];
    if (!h?.name || engine.heroSideOf(pi, h) === pi) return hi;
  }
  return -1;
}

/**
 * W31a: „delete all your Heroes and all cards in their Support and Ability Zones" fuer einen UEBERNOMMENEN Gegnerhelden (Spalte `phys` ≠ `pi`): seine Zonen werden
 * geleert (jede Karte in den Geloescht-Stapel IHRES Besitzers), die Heldenkarte kommt in den Geloescht-Stapel seines Besitzers (Spalteninhaber, Konvention
 * `engine.deleteHero`), der Platz bleibt als leere Huelle ohne Kontrollmarken. Die eigene Spalte laeuft unveraendert im Hauptzweig von `performDescent`.
 */
async function loescheUebernommenenHelden(engine, phys, hi) {
  const gs = engine.gs;
  const hps = gs.players[phys];
  const hero = hps?.heroes?.[hi];
  if (!hero?.name) return;
  const insts = engine.cardInstances.filter(c => engine.physicalSide(c) === phys && c.heroIdx === hi && (c.zone === 'ability' || c.zone === 'support'));
  for (const inst of insts) {
    await engine.runHooks('onCardLeaveZone', {
      _onlyCard: inst, card: inst, fromZone: inst.zone, fromOwner: inst.owner, fromHeroIdx: inst.heroIdx, fromZoneSlot: inst.zoneSlot, _skipReactionCheck: true,
    });
  }
  const loesche = (zoneKey, zi, name) => {
    const inst = insts.find(c => c.zone === zoneKey && c.zoneSlot === zi && c.name === name);
    const besitzer = gs.players[inst ? engine.kartenBesitzerVon(inst) : phys] || hps;
    engine.legeInStapel(besitzer, 'deleted', name);
  };
  const abZones = hps.abilityZones?.[hi];
  if (Array.isArray(abZones)) for (let zi = 0; zi < abZones.length; zi++) { for (const name of (abZones[zi] || [])) loesche('ability', zi, name); engine.zoneLeeren(hps, hi, zi, { art: 'ability' }); }
  const supZones = hps.supportZones?.[hi];
  if (Array.isArray(supZones)) for (let zi = 0; zi < supZones.length; zi++) { for (const name of (supZones[zi] || [])) loesche('support', zi, name); engine.zoneLeeren(hps, hi, zi); }
  engine.cardInstances = engine.cardInstances.filter(c => !(engine.physicalSide(c) === phys && c.heroIdx === hi && (c.zone === 'ability' || c.zone === 'support' || c.zone === 'hero')));
  engine.legeInStapel(hps, 'deleted', hero.name);
  delete hero._extraLife; delete hero._extraLifeStack;
  delete gs.heroFlags?.[`${phys}-${hi}`];
  hero.name = null; hero.hp = 0; hero.maxHp = 0; hero.atk = 0; hero.baseAtk = 0; hero.ability1 = null; hero.ability2 = null; hero.statuses = {};   // engine-direkt-ok: Heldenplatz leeren („delete all your Heroes")
  for (const k of ['permaControlBy', 'permaControlFrom', 'permaControlHeroIdx', 'charmedBy', 'charmedFromOwner', 'charmedHeroIdx', 'controlledBy', '_kontrolleBisZumTod', '_kontrollRechte']) delete hero[k];
  if (Array.isArray(gs._charmedSupportLocked)) gs._charmedSupportLocked = gs._charmedSupportLocked.filter(e => !(e.owner === phys && e.heroIdx === hi));
}

async function performDescent(engine, pi, dyingHero, handInst) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps) return;

  const targetHeroIdx = findeHeroZone(engine, pi, dyingHero);   // W31a: Hero Zone der eigenen Spalte (bei uebernommenem fallenden Held: ein von `pi` kontrollierter/leerer Platz)
  if (targetHeroIdx < 0) return;
  // Alle Helden, die `pi` GERADE KONTROLLIERT (vor der Loeschung festgehalten) — in der eigenen Spalte und uebernommene der anderen Spalten.
  const kontrolliert = engine.heroesControlledBy(pi);
  const kontrolliertDerHeroen = new Set(kontrolliert.filter(e => e.physOwner === pi).map(e => e.heroIdx));
  const fremdUebernommen = kontrolliert.filter(e => e.physOwner !== pi);

  // ── 1. Pull Quetzahuitl out of hand. ──
  const q = engine._rxQuelleFuer(ps, CARD_NAME);   // Hand oder Crestinas Vorrat
  if (!q) return;
  const handIdx = q.idx;
  // Einsatz-Beleg für den Trainings-Recorder. Als Verdachtsfall
  // "Quetzahuitl 0% — lehnt die CPU ab?": nein, hier gibt es gar keinen
  // Prompt, der Abstieg läuft vollautomatisch und funktioniert (gegen
  // die echte Engine verifiziert). Er war nur unsichtbar: die Karte
  // wandert Hand → Hero-Zone, ohne je die Play-Pfade zu berühren, und
  // die drei quetzahuitl_*-Logs stehen nicht in ACT_EVENTS. Ergebnis:
  // plays 0 trotz realer Abstiege. `asPlay: 'sole'` ist das etablierte
  // Signal dafür (kein afterSpellResolved, keine Doppelzählung möglich).
  // Der Client kennt `to: 'hero'` nicht und bricht sauber ab
  // (`if (!srcEl || !tgtEl) return;`) — die Optik liefert ohnehin die
  // eigene play_zone_animation des Abstiegs.
  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName: CARD_NAME,
    from: q.ausVorrat ? 'creation' : 'hand', to: 'hero',
    fromHandIdx: handIdx, toHeroIdx: targetHeroIdx,
    asPlay: 'sole',
  });
  engine.rxNimm(ps, q);
  // ★★ v1222: Abgleich SOFORT nach dem Hand-Abgang. Der Client verdeckt den
  // Startplatz der abfliegenden Karte nur, solange die Hand noch so
  // gross ist wie beim Abflug — bleibt der `sync` aus, taucht sie
  // nach dem Flug wieder auf (Als Befund 18.9. zu „Dive Down").
  engine.sync();
  if (handInst) {
    engine.cardInstances = engine.cardInstances.filter(c => c.id !== handInst.id);
  }

  // ★ 12.11. (Al: „Quetza soll auch Divinity aus der Extra-Hand holen können“): Crestina wird gleich mit allen Helden gelöscht — danach ist ihr Vorrat nicht mehr nutzbar. Die
  // Divinity-Kopien, die bis zu den drei Anlagen aus dem Vorrat kommen (Hand zuerst, dann Vorrat), werden darum JETZT zurückgelegt und unten wie Handkarten angelegt.
  const vorratReserve = [];
  if (engine.isCreationZoneUsable(pi)) {
    let noetig = Math.max(0, 3 - (ps.hand || []).filter(n => n === DIVINITY).length);
    while (noetig-- > 0) {
      const vi = (ps.creationZone || []).indexOf(DIVINITY);
      if (vi < 0) break;
      engine._rxAbgang(ps, { liste: ps.creationZone, ausVorrat: true, idx: vi });
      vorratReserve.push(DIVINITY);
    }
  }

  engine.log('quetzahuitl_descent_begin', {
    player: ps.username,
    dyingHero: dyingHero.name,
    slot: targetHeroIdx,
  });

  // ── 2. Delete every Hero, plus every card in their Support and
  //       Ability Zones, sending the cards to the Deleted pile.
  //       Following Rain of Death's convention: fire
  //       `onCardLeaveZone` BEFORE mutating state so abilities
  //       like Toughness / Fighting can undo their granted bonuses
  //       before their inst is untracked. `_onlyCard: inst` keeps
  //       same-named siblings on unrelated heroes from misfiring.
  //       Creatures melden ihren Abgang vorweg an ALLE Zuhörer („leaves the board": Non-Fungible Monkee), solange noch alles liegt.
  const kreaturen = engine.cardInstances.filter(c => c.zone === 'support' && c.owner === pi && (!ps.heroes[c.heroIdx]?.name || kontrolliertDerHeroen.has(c.heroIdx))
    && hasCardType(engine.getEffectiveCardData(c) || engine._getCardDB()[c.name] || {}, 'Creature'));
  for (const inst of kreaturen) {
    await engine.runHooks('onCardLeaveZone', {
      card: inst, leavingCard: inst, fromZone: 'support', toZone: 'deleted', fromOwner: pi, fromHeroIdx: inst.heroIdx, fromZoneSlot: inst.zoneSlot, _skipReactionCheck: true,
    });
  }
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    // W31a: ein an den Gegner abgegebener eigener Held ist nicht „your Hero" - er und seine Zonen bleiben unberuehrt.
    if (ps.heroes[hi]?.name && !kontrolliertDerHeroen.has(hi)) continue;
    const abZones = ps.abilityZones?.[hi];
    const supZones = ps.supportZones?.[hi];

    const heroInsts = engine.cardInstances.filter(c =>
      c.owner === pi && c.heroIdx === hi &&
      (c.zone === 'ability' || c.zone === 'support')
    );

    for (const inst of heroInsts) {
      if (kreaturen.includes(inst)) continue;   // schon gemeldet
      await engine.runHooks('onCardLeaveZone', {
        _onlyCard: inst,
        card: inst,
        fromZone: inst.zone,
        fromOwner: inst.owner,
        fromHeroIdx: inst.heroIdx,
        fromZoneSlot: inst.zoneSlot,
        _skipReactionCheck: true,
      });
    }

    // Now mutate. Zone arrays preserve their slot structure
    // (3 ability slots; support zone count varies with islands but
    // we just clear each existing slot's contents).
    if (Array.isArray(abZones)) {
      for (let zi = 0; zi < abZones.length; zi++) {
        const slot = abZones[zi] || [];
        for (const name of slot) {
          // W64c: Loeschstapel des permanenten BESITZERS der Karte (eine uebernommene Kreatur / fremde Ausruestung in der Zone gehoert nicht dem Nutzer)
          const _inst = heroInsts.find(c => c.zone === 'ability' && c.zoneSlot === zi && c.name === name);
          const _echt = engine.echteKarte(_inst);   // Sparrows Trank, Zweis geborgte Ability
          const _loeschPs = (_inst ? engine.gs.players[_echt?.besitzer ?? engine.kartenBesitzerVon(_inst)] : null) || ps;
          engine.legeInStapel(_loeschPs, 'deleted', _echt?.name || name);
        }
        engine.zoneLeeren(ps, hi, zi, { art: 'ability' });
      }
    }
    if (Array.isArray(supZones)) {
      for (let zi = 0; zi < supZones.length; zi++) {
        const slot = supZones[zi] || [];
        for (const name of slot) {
          // W64c: Loeschstapel des permanenten BESITZERS der Karte (eine uebernommene Kreatur / fremde Ausruestung in der Zone gehoert nicht dem Nutzer)
          const _inst = heroInsts.find(c => c.zone === 'support' && c.zoneSlot === zi && c.name === name);
          const _echt = engine.echteKarte(_inst);   // Sparrows Trank, Zweis geborgte Ability
          const _loeschPs = (_inst ? engine.gs.players[_echt?.besitzer ?? engine.kartenBesitzerVon(_inst)] : null) || ps;
          engine.legeInStapel(_loeschPs, 'deleted', _echt?.name || name);
        }
        engine.zoneLeeren(ps, hi, zi);
      }
    }

    // Untrack every CardInstance attached to this hero — abilities,
    // supports, and the hero's own hero-zone inst all go. The hero
    // object itself is replaced (target slot) or blanked (other
    // slots) further down.
    engine.cardInstances = engine.cardInstances.filter(c => {
      if (c.owner !== pi) return true;
      if (c.heroIdx !== hi) return true;
      return c.zone !== 'ability' && c.zone !== 'support' && c.zone !== 'hero';
    });
  }

  // Blank out every hero slot. For the target slot we'll install
  // Quetzahuitl right after; the others become empty placeholders
  // (name=null, hp=0) so `checkAllHeroesDead` correctly sees them
  // as gone but Quetzahuitl alive.
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const hero = ps.heroes[hi];
    if (!hero) continue;
    if (hero.name && !kontrolliertDerHeroen.has(hi)) continue;   // W31a: abgegebener eigener Held bleibt
    // W16f (H03-06): „delete all your Heroes" — die Heldenkarte selbst landet im Gelöscht-Stapel (Konvention `engine.deleteHero`), nicht im Nichts.
    if (hero.name) {
      engine.legeInStapel(ps, 'deleted', hero.name);
    }
    hero.name = null;
    delete gs.heroFlags?.[`${pi}-${hi}`];   // Dauer-Eigenschaften des gelöschten Heroes (Nao, Toras, Ida) gehen mit ihm
    delete hero._extraLife; delete hero._extraLifeStack;   // ein Extra Life des gelöschten Helden wird mit aufgehoben
    hero.hp = 0;   // engine-direkt-ok: Heldenplatz leeren („delete all your Heroes")
    hero.maxHp = 0;   // engine-direkt-ok: wie oben
    hero.atk = 0;   // engine-direkt-ok: wie oben
    hero.baseAtk = 0;   // engine-direkt-ok: wie oben
    hero.ability1 = null;
    hero.ability2 = null;
    hero.statuses = {}; delete hero._ruhendeStatus;
  }

  // W31a: uebernommene Gegnerhelden gehoeren zu „all your Heroes" und werden mit ihren Zonen geloescht.
  for (const e of fremdUebernommen) await loescheUebernommenenHelden(engine, e.physOwner, e.heroIdx);

  // ── 3. Install Quetzahuitl in the dying Hero's slot. ──
  const cardDB = engine._getCardDB();
  const cd = cardDB[CARD_NAME] || {};
  const baseHp  = cd.hp  || 200;
  const baseAtk = cd.atk || 200;

  ps.heroes[targetHeroIdx] = {
    name: CARD_NAME,
    hp: baseHp,
    maxHp: baseHp,
    atk: baseAtk,
    baseAtk: baseAtk,
    ability1: null,
    ability2: null,
    statuses: {},
  };
  if (!ps.abilityZones[targetHeroIdx]) ps.abilityZones[targetHeroIdx] = [[], [], []];
  if (!ps.supportZones[targetHeroIdx]) ps.supportZones[targetHeroIdx] = [[], [], []];

  engine._trackCard(CARD_NAME, pi, 'hero', targetHeroIdx);
  await engine.amzFensterAufHeldAnwenden(pi, targetHeroIdx);   // W18b: neu ins Spiel kommender Held (Anti Magic Zone)

  engine._broadcastEvent('play_zone_animation', {
    type: 'holy_revival', owner: pi, heroIdx: targetHeroIdx, zoneSlot: -1,
  });
  engine.log('quetzahuitl_arrival', {
    player: ps.username, slot: targetHeroIdx, hp: baseHp, atk: baseAtk,
  });
  engine.sync();
  await engine._delay(800);

  // Offenes Elixir: es löst für diesen Untergang gar nicht aus und bleibt liegen (Spielgestalter 23.12.2026) — auch schon Vorgemerktes desselben Schlags (Flächentod) entfällt.
  for (const perm of ps.permanents || []) if (perm.name === ELIXIR && !perm._triggered) loadCardEffect(ELIXIR).vormerkungLeeren(perm);

  // ── 4. Attach up to 3 Divinity copies from deck / hand / discard. ──
  let attached = 0;
  // ★ W15a (Al, R3: „Ja" — die Divinity-Anleger prallen an Resistance ab): das Anlegen der bis zu drei Kopien ist EIN Effekt auf den Helden — einmal gefragt, vor jeder
  // Kartenbewegung. (Quetzahuitl steht frisch mit leeren Ability Zones da; ein Resistance-Schutz kann hier nur über fremde Wege liegen — die Prüfung ist die Regel, nicht der Normalfall.)
  const blockiert = await engine.abilityAnlegenDurchResistanceBlockiert(pi, pi, targetHeroIdx, CARD_NAME);
  for (let n = 0; n < (blockiert ? 0 : 3); n++) {
    if (!engine.canAttachAbilityToHero(pi, DIVINITY, targetHeroIdx, { allowRestricted: true })) break;
    // Flug Deck/Ablage → Ability Zone (gebucht mit der Landung) — nur wenn die Kopie nicht von der Hand/dem Vorrat kommt (dieselbe Reihenfolge wie `pullDivinityFromAnySource`)
    if (ps.hand.indexOf(DIVINITY) < 0 && vorratReserve.length === 0) {
      const _quelle = ps.mainDeck.includes(DIVINITY) ? 'deck' : (ps.discardPile.includes(DIVINITY) ? 'discard' : null);
      if (_quelle) await engine.abilityFlugVonStapel(pi, _quelle, DIVINITY, pi, targetHeroIdx, engine.abilityZielOrt(pi, targetHeroIdx, DIVINITY));
    }
    const pulledFrom = pullDivinityFromAnySource(ps, engine, vorratReserve);
    if (!pulledFrom) break;

    // v1349: Zonenwahl an EINER Stelle (verwahrte Abilities, Madame Guillotine); 24.10.: auch Support Zonen (Xal).
    const ort = engine.abilityZielOrt(pi, targetHeroIdx, DIVINITY);
    if (!ort) {
      // Out of room — refund the pulled copy back to where it came from.
      refundDivinity(engine, pi, pulledFrom);
      break;
    }

    const divInst = engine.abilityOrtBelegen(pi, targetHeroIdx, DIVINITY, ort);

    if (pulledFrom === 'deck') {
      engine._broadcastEvent('deck_search_add', { cardName: DIVINITY, playerIdx: pi });
      engine.shuffleDeck(pi, 'main');
    }

    await engine.abilityOrtHooks(divInst, ort, { _skipReactionCheck: true });
    engine._broadcastEvent('ability_activated', {
      owner: pi, heroIdx: targetHeroIdx, zoneIdx: ort.slot, zoneKind: ort.art, abilityName: DIVINITY,
    });
    attached++;
  }

  // Nicht verbrauchte Reserve (Anlage kam nicht zustande) zurück in den Vorrat — er liegt ohne Crestina brach, aber die Karten verschwinden nicht.
  for (const _ of vorratReserve.splice(0)) { ps.creationZone.push(DIVINITY); engine._trackCard(DIVINITY, pi, 'creationZone'); }

  engine.log('quetzahuitl_divinity_attached', {
    player: ps.username, count: attached,
  });
  engine.sync();
}

function pullDivinityFromAnySource(ps, engine, vorratReserve = []) {
  // Order matches the card text "from your deck, hand or discard
  // pile" — but deck-first would force a shuffle reveal even when
  // a free hand copy is available, so prefer hand → deck → discard
  // to minimize information leakage. Switch to deck-first if the
  // user wants strict left-to-right text ordering.
  const fromHand = ps.hand.indexOf(DIVINITY);
  if (fromHand >= 0) { engine.takeFromPileSync(ps, 'hand', fromHand); return 'hand'; }
  // ★ 12.11. (Al: „Quetza soll auch Divinity aus der Extra-Hand holen können“): „from your … hand“ gilt auch für Crestinas Vorrat (Extra-Hand) — die Kopien liegen als
  // `vorratReserve` bereit (siehe `performDescent`: Crestina und damit der Vorrat sind zu diesem Zeitpunkt schon gelöscht).
  if (vorratReserve.length > 0) { vorratReserve.pop(); return 'creation-reserve'; }
  const _taken_fromDeck = engine.takeFromPileSync(ps, 'deck', DIVINITY, { source: CARD_NAME });   // v820: Stapel-Schicht
  if (_taken_fromDeck) {
    return 'deck';
  }
  const _taken_fromDisc = engine.takeFromPileSync(ps, 'discard', DIVINITY, { source: CARD_NAME });   // v820: Stapel-Schicht
  if (_taken_fromDisc) {
    return 'discard';
  }
  return null;
}

function refundDivinity(engine, pi, source) {
  const ps = engine.gs.players[pi];
  if (!ps) return;
  if (source === 'hand') engine.handZugangSync(ps, DIVINITY, { von: 'rueckgabe', source: CARD_NAME, ohneInstanz: true });
  else if (source === 'creation-reserve') { ps.creationZone.push(DIVINITY); engine._trackCard(DIVINITY, pi, 'creationZone'); }
  else if (source === 'deck') engine.legeInStapel(ps, 'deck', DIVINITY, { mischen: true });
  else if (source === 'discard') engine.legeInStapel(ps, 'discard', DIVINITY);
}


// ═══════════════════════════════════════════
//  HERO-ZONE LISTENER — loss on defeat
// ═══════════════════════════════════════════

async function handleLossOnDefeat(ctx) {
  // Only fire when THIS card's own hero is the one dying. With
  // `activeIn: ['hero']`, `ctx.attachedHero` is the hero in our
  // slot — if that's the hero in the KO event, Quetzahuitl just
  // died and the controller loses.
  if (ctx.hero !== ctx.attachedHero) return;

  const engine = ctx._engine;
  const gs = engine.gs;
  if (gs.result) return;

  const pi = ctx.cardOwner;
  // Skill Test (2–8 Spieler): Es endet nicht das Spiel, sondern der Kontrolleur scheidet aus — jeder noch lebende
  // Hero von ihm fällt mit, dann zieht die Eliminierungsprüfung des Modus (checkAllHeroesDead) die Folgen.
  if (gs.skillTest) {
    // Der Kontrolleur scheidet zuerst aus, auch wenn im selben Augenblick andere ausscheiden (checkAllHeroesDead wertet `_quetzaLosers` aus).
    (gs._quetzaLosers || (gs._quetzaLosers = [])).push(pi);
    for (const h of gs.players[pi]?.heroes || []) if (h && h.name && h.hp > 0) h.hp = 0;   // engine-direkt-ok: Skilltest: der Kontrolleur scheidet aus („you immediately lose the game")
    engine.log('quetzahuitl_defeated', { loser: gs.players[pi]?.username });
    await engine.checkAllHeroesDead();
    return;
  }
  const winnerIdx = engine.opponentOf(pi);
  engine.log('quetzahuitl_defeated', {
    loser: gs.players[pi]?.username,
    winner: gs.players[winnerIdx]?.username,
  });
  if (engine.onGameOver) {
    engine.onGameOver(engine.room, winnerIdx, 'quetzahuitl_defeated');
  }
}
