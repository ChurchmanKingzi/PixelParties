// ═══════════════════════════════════════════
//  CARD EFFECT: "Elixir of Immortality"
//  Potion — When played, placed face-up on the
//  board as a permanent. While active, when any
//  target the owner controls dies, Elixir revives
//  it (hero to 50% max HP, creature re-summoned
//  fresh). Then Elixir is deleted.
//
//  If multiple targets die at once, player picks
//  which to revive via gallery prompt.
//
//  ★ Spielgestalter-Entscheidung 16.11.2026 („nur der aktuelle Kontrolleur eines Ziels kann dieses per Immortality
//  wiederbeleben"): das Elixir loest nur fuer ein Ziel aus, das sein Spieler im Moment des Falls KONTROLLIERT
//  (Helden: `engine.heroSideOf` = Charme/Love Shot/dauerhafte Uebernahme vor der Spalte; Kreaturen: `controller`).
//  Das Elixir des Besitzers bleibt liegen, wenn ein anderer den Helden kontrolliert; hat der Kontrolleur selbst ein
//  Elixir offen, loest DAS aus und belebt den Helden in seiner Spalte (`pending.seite`). Gilt fuer Besitzer wie Dieb.
//
//  ★ Spielgestalter-Entscheidung 16.11.2026 („destroyed zählt als defeated"): auch ein Tod durch eine ZERSTÖRUNG löst das Elixir aus
//  (Plant Golems Aufräum-Effekt, Zerstör-/Defeat-Effekte, `actionDestroyCard`) — nicht nur der Schadenstod. Helden fielen schon immer über
//  `onHeroKO` (jeder Heldentod, auch `actionDefeatHero`); Kreaturen kommen ZUSÄTZLICH über `onCreatureDeath` (nur Nicht-Schadens-Tode:
//  der Schadenstod bleibt bei `afterCreatureDamageBatch`).
//  Eine NICHT LEBENSFÄHIGE Kreatur löst das Elixir nie aus und verbraucht es nicht (`kreaturLebensfaehig`, EINE Prüfung für beide Wege): ohne
//  Landeplatz (kein lebender Wirtshelden / keine freie oder erlaubte Zone — EOI-03), wenn die Karte nicht mehr in ihrem Stapel liegt (schon
//  anders zurückgeholt) und für eine an ihren Helden gebundene Kreatur (`sharesHpWithHero`: Bonded Companion) bei totem Helden.
//
//  ★ Spielgestalter-Entscheidung 16.11.2026 („Opfer löst das Elixir aus"): wird eine Kreatur, die der Spieler kontrolliert, GEOPFERT (als Kosten oder als
//  Effekt: `resolveSacrificeCost`, `opfereKreatur`, die Tausch-Wege Suspicious Monster / Guardian of Teocuilatl, Selbstopfer wie Loyal Rottweiler,
//  Occultism, Brackle …), gilt sie als besiegt — das Elixir belebt sie wie bei jedem anderen Tod (halbe Max-HP, aufgerundet). Der Tod wird nur
//  VORGEMERKT (`onCreatureDeath`); aufgelöst wird erst am nächsten Haltepunkt (`onAnyActionResolved`, `afterSpellResolved`, `afterCreatureEffect` …),
//  also NACHDEM die Kosten bezahlt sind und der Effekt der Karte gelaufen ist. Mehrere zugleich Geopferte: EINE Kreatur kehrt zurück (Galerie-Wahl).
//  Ein von Barrier of Undying gerettetes Opfer stirbt nie (kein Todes-Hook) und löst nichts aus; die Lebensfähigkeitsprüfung unten gilt unverändert
//  (Bonded Companion bei totem Helden, fehlender Landeplatz, Karte nicht mehr im Stapel: kein Auslösen, Elixir bleibt liegen). Der frühere
//  Ausschluss („ein Opfer ist kein defeated", Auslegung nach Extra Life, W16d) gilt nirgends mehr: auch Extra Life, Loyal Bone Dog, Great Immortal Hydra, Infallible Oracle Pythia und
//  Corpse Explosion zählen ein Opfer als „defeated" (Spielgestalter-Entscheidung 16.11.2026, „Opfern gilt als defeat"). Trägt das Opfer ein Extra Life, kehrt es über
//  `_loeseOpferWiederbelebungen` (Engine) an demselben Haltepunkt zurück — VOR den Zuhörern, also vor diesem Elixir, das dann liegen bleibt (die Karte liegt nicht mehr im Stapel).
//
//  ★ Spielgestalter-Entscheidung 16.11.2026 („Insel-Zonenentfernung"): stirbt eine Kreatur, WEIL IHRE ZONE ENTFERNT WIRD (Flying Island in the Sky
//  verlässt das Brett → `removeIslandZones`; `engine._inselEntfernung` markiert die Entfernung, solange die Todes-Hooks laufen), greift das Elixir NUR,
//  wenn derselbe Held (der, in dessen Zone sie stand) noch mindestens EINE andere freie Zone für sie hat; belebt wird in einer freien Zone DIESES Helden
//  (nie bei einem anderen). Gibt es keine, löst das Elixir nicht aus und wird nicht verbraucht (`findeLandeplatz`, Eintrag `zoneEntfernt`). Mehrzonen-
//  Kreaturen sterben dabei nicht (`_multizone-shared`), alle anderen Todesarten (auch ein Tod IN einer Inselzone, die bleibt) laufen wie sonst.
//
//  Death collection: onHeroKO collects dead heroes
//  without immediately reviving. The actual revive
//  prompt happens at the NEXT batch checkpoint
//  (afterCreatureDamageBatch, afterAllStatusDamage,
//  or afterSpellResolved), giving all simultaneous
//  deaths a chance to be collected first.
// ═══════════════════════════════════════════

const fs = require('fs');
const path = require('path');
const { getResolvingHandIndex } = require('./_hand-resolve');
const { loadCardEffect } = require('./_loader');

/**
 * „The NEXT time a target you control is defeated": gesammelt wird nur, was EIN Spell/Attack/Effekt auf einmal besiegt. Stirbt mitten darin durch einen weiteren Spell (Folgezauber von Victory Phoenix
 * Cannon, eine Reaction) noch ein Ziel, trägt es eine andere Marke und steht nicht zur Wahl.
 */
let _gussSeq = 0;
const _gussIds = new WeakMap();
function gussMarke(engine) {
  const log = engine.gs._spellDamageLog;
  if (log && !_gussIds.has(log)) _gussIds.set(log, ++_gussSeq);
  return `${log ? _gussIds.get(log) : 0}:${engine._rxLauf?.length ? engine._rxLauf[engine._rxLauf.length - 1].nr : 0}`;
}
const todesMarke = (engine, perm) => ({ guss: gussMarke(engine), nr: (perm._todNr = (perm._todNr || 0) + 1) });

/**
 * ★ v1282 — EIN Helfer fuer alle Ausloesepunkte.
 *
 * Gesammelte Tode (`_pendingHeroes` / `_pendingCreatures`) werden an
 * mehreren Stellen eingeloest. Bis v1281 waren das drei: nach dem
 * Status-Schaden, nach einem Zauber und am Phasenende. Als Befund 22.9.:
 * toetete ein KREATUR-EFFEKT (gestohlener „Bear Rider") eine eigene
 * Creature, geschah erst einmal gar nichts — die Wiederbelebung kam
 * verspaetet, sobald der naechste Angriff traf und `afterSpellResolved`
 * lief. Dazu kommen deshalb `afterCreatureEffect` (nach JEDEM
 * abgeschlossenen aktiven Kreatureffekt, auch einem geliehenen) und
 * `onAnyActionResolved` (Sammelpunkt aller uebrigen Aktionswege).
 */
async function loeseAusstehende(ctx) {
  if (ctx.card?.zone !== 'permanent') return;
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const ps = engine.gs.players[pi];
  const permId = ctx.card.counters?.permId;
  const perm = (ps.permanents || []).find(p => p.id === permId || (!permId && p.name === 'Elixir of Immortality'));
  if (!perm || perm._triggered) return;
  pileAufloesen(engine, ps, perm);
  if (!(perm._pendingHeroes?.length > 0 || perm._pendingCreatures?.some(c => c.pile))) return;
  await resolveElixirPending(engine, pi, perm);
}

module.exports = {
  isPotion: true,
  // „1 per game": auch eine negierte Kopie verbraucht das Limit (`engine._noteFizzledPlay` stempelt denselben Schlüssel).
  oncePerGame: true,
  oncePerGameKey: 'elixirOfImmortality',
  // W64b: kein `deferBroadcast` mehr — der Auftritt kommt zentral (`commitAppearance()` im resolve).
  activeIn: ['permanent'],
  /** Vorgemerkte Tote JETZT einlösen (Duel, Clash of Champions: nach jeder Runde — „instead" gilt, bevor jemand als gefallen zählt). */
  vorgemerkteEinloesen: (engine, inst) => loeseAusstehende({ card: inst, _engine: engine, cardOwner: inst.owner }),
  /** Vorgemerkte Tote dieses Schlags verwerfen (Quetzahuitl ist gekommen): das Elixir löst nicht aus und bleibt liegen. */
  vormerkungLeeren(perm) { delete perm._pendingHeroes; delete perm._pendingCreatures; },
  // Engine-level opt-in honoured by `checkAllHeroesDead()`. While this
  // permanent is on the owner's side, an all-heroes-dead state does
  // NOT end the game on that side — the permanent's own death-collect
  // path is responsible for handling the revive.
  // Nur solange das Elixir fuer mindestens einen toten Helden auch wirklich
  // ausloesen kann (`onHeroKO` verwirft nicht wiederbelebbare Helden, z. B.
  // unter Metamorphosis of Serket) — sonst bliebe die Partie ohne lebenden Helden ewig offen.
  // Massgeblich ist, was das Elixir fuer DIESEN Tod vorgemerkt hat
  // (`perm._pendingHeroes`), nicht jeder tote Held: ein Held, der schon VOR
  // dem Ablegen des Elixirs gefallen war, ist fuer es nie vorgemerkt worden
  // und wird nie belebt. Waehrend die Wiederbelebung laeuft (`_triggered`)
  // bleibt die Niederlage ebenfalls ausgesetzt.
  preventsAllHeroesDeadLoss: (engine, pi, perm) => {
    if (!perm) return false;
    if (perm._triggered) return true;
    return (perm._pendingHeroes || []).some(ph => {
      const hero = engine.gs.players[ph.seite ?? pi]?.heroes?.[ph.heroIdx];
      return hero?.name && hero.hp <= 0 && engine.canReviveHero(hero, { heilt: true });
    });
  },
  // Spielgestalter-Entscheidung 16.11.2026: das Elixir des KONTROLLEURS belebt einen uebernommenen Helden in der Spalte des Gegners. Faellt dessen
  // letzter Held, haelt dieses Elixir die Niederlage der Seite `seite` (= Spalte des Helden) ebenfalls auf (`checkAllHeroesDead`, nur fremde Seiten).
  preventsAllHeroesDeadLossForSide: (engine, pi, perm, seite) => {
    if (!perm) return false;
    if (perm._triggered) return (perm._triggeredSeiten || []).includes(seite);
    return (perm._pendingHeroes || []).some(ph => {
      if ((ph.seite ?? pi) !== seite) return false;
      const hero = engine.gs.players[seite]?.heroes?.[ph.heroIdx];
      return hero?.name && hero.hp <= 0 && engine.canReviveHero(hero, { heilt: true });
    });
  },

  // CPU evaluation hint — Elixir's value is a multi-turn safety net
  // (waits for a future death to revive). The immediate post-play
  // state shows only "−1 hand card" (hand value drops by ~25) and
  // "+1 permanent" (which evaluateState doesn't weight directly), so
  // the gate sees a net negative delta and correctly-but-uselessly
  // refuses to play it. Cards with future-trigger value that the
  // turn-bounded evaluator can't see opt into alwaysCommit so the
  // CPU plays them as soon as they're available.
  cpuMeta: { alwaysCommit: true },

  canActivate(gs, pi) {
    const ps = gs.players[pi];
    if (ps?._oncePerGameUsed?.has('elixirOfImmortality')) return false;
    return true;
  },

  resolve: async (engine, pi) => {
    const ps = engine.gs.players[pi];
    if (!ps) return { cancelled: true };

    // Mark as used (once per game)
    if (!ps._oncePerGameUsed) ps._oncePerGameUsed = new Set();
    ps._oncePerGameUsed.add('elixirOfImmortality');

    engine.commitAppearance();   // W64b: zentral (Gegner + Zuschauer)
    await engine._delay(100);

    // ★ Besitzer-Regel (CARD_API, Al 14.10.): die Karte kommt aus der Hand des Spielers, kann aber GESTOHLEN sein (Thieving Strike, Gather Intel,
    // Love-Shot-Zug aus dem Gegnerdeck …) — dann gehoert sie weiter ihrem Besitzer und geht beim Verbrauch in DESSEN Loeschstapel. Zum Zeitpunkt
    // von `resolve` liegt die Karte noch auf ihrem Handplatz (aufgeschobene Entnahme), dessen Herkunft jetzt gelesen wird; der Server verbraucht die
    // Herkunftsmarke danach, das Permanent muss sie sich also selbst merken. Aus Deck/Trankdeck (Colored Snow, Potion Launcher, Tuscan Mystic)
    // oder Crestinas Vorrat gibt es keine Fremdherkunft.
    let besitzer = pi;
    const rc = ps._resolvingCard;
    if (rc && rc.name === 'Elixir of Immortality' && !rc.fromCreation) {
      const handIdx = getResolvingHandIndex(ps);
      if (handIdx >= 0) {
        const o = engine._handCardPileOwner(pi, 'Elixir of Immortality', handIdx);
        if (Number.isInteger(o)) besitzer = o;
      }
    }

    if (!ps.permanents) ps.permanents = [];
    const permId = 'perm-' + Date.now() + '-' + Math.random();
    ps.permanents.push({ name: 'Elixir of Immortality', id: permId, besitzer });

    const inst = engine._trackCard('Elixir of Immortality', pi, 'permanent', -1, -1);
    inst.originalOwner = besitzer;   // `kartenBesitzerVon(inst)`: jeder spaetere Weg ins Loeschen/Ablegen (auch ein Fremd-Zugriff) landet im Stapel des Besitzers
    // Play-Beleg für Recorder/Einsatz-Report: "Place openly"-Potions
    // erzeugen keinen Discard-ZoneEnter — ohne dieses Event war der
    // Play unsichtbar (0/836 im Report trotz regelmäßiger Nutzung).
    // Muster analog 'gem_kept_in_hand'; künftige place-open-Potions
    // feuern dasselbe Event.
    engine.log('potion_placed_open', { player: ps.username, card: 'Elixir of Immortality' });
    inst.counters.permId = permId;

    engine.log('permanent_placed', { card: 'Elixir of Immortality', player: ps.username });
    engine.sync();

    // ★ v1279 (Als Befund 22.9.: „Immortality spielt on-activation noch
    // immer keinen Sound ab"). Das Bild beim AUSLOESEN (Wiederbelebung)
    // hat seinen Klang seit v1263 — beim Ablegen sendete die Karte aber
    // gar nichts, also blieb es dort still, egal ueber welchen Weg sie
    // kam (Hand, Colored Snow, Potion Launcher, Tuscan Mystic). Erst
    // nach `sync`, damit der Client das Permanent schon gerendert hat;
    // der Klang laeuft ohnehin unabhaengig vom Element.
    await engine._delay(60);
    engine._broadcastEvent('play_permanent_animation', {
      owner: pi, permId, type: 'holy_revival',
    });
    await engine._delay(240);

    return { placed: true };
  },

  hooks: {
    /**
     * Hero KO: collect the dead hero. Single-shot sources (creature effects,
     * abilities, hero effects, poison) resolve in `onHeroDefeatAbgeschlossen`
     * below — Spells / Attacks / Surprises (anything inside
     * _spellResolutionDepth) may kill multiple heroes at once and the player
     * should see a single batched revive prompt at afterSpellResolved.
     */
    onHeroKO: async (ctx) => {
      // Defensive: skip if this instance has already been deleted from the
      // permanent zone. Without this, a dying hero can fire onHeroKO on
      // dozens of already-removed Elixir instances during a KO cascade.
      if (ctx.card?.zone !== 'permanent') return;

      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = engine.gs.players[pi];
      const hero = ctx.hero;
      if (!hero || !hero.name) return;

      // Spielgestalter-Entscheidung 16.11.2026: nur der AKTUELLE Kontrolleur des Helden (`heroSideOf`: Charme, Love Shot, dauerhafte Uebernahme
      // schlagen die Spalte; Styx' „bis zum Tod"-Kontrolle ist hier schon zurueckgegeben) loest sein Elixir aus — der Held steht dabei in der
      // Spalte `seite`, die nicht die des Elixirs sein muss.
      let seite = -1, heroIdx = -1;
      for (let p = 0; p < (engine.gs.players || []).length && heroIdx < 0; p++) {
        const i = (engine.gs.players[p]?.heroes || []).indexOf(hero);
        if (i >= 0) { seite = p; heroIdx = i; }
      }
      if (heroIdx < 0) return;
      if (engine.heroSideOf(seite, hero) !== pi) return;
      // ★ v1466: „heal that target's HP for half their maximum" — bei 0
      // max HP gaebe es nichts zu heilen. Der Held wird nicht vorgemerkt,
      // das Elixir loest fuer ihn nicht aus und bleibt liegen
      // (s. _revive-shared).
      if (!engine.canReviveHero(hero, { heilt: true })) return;

      // Match THIS card instance's perm (by permId) rather than by name —
      // with `cardOriginalOwner`/duplicate protection this keeps each
      // Elixir bookkeeping isolated if two ever co-exist.
      const permId = ctx.card.counters?.permId;
      const perm = (ps.permanents || []).find(p => p.id === permId || (!permId && p.name === 'Elixir of Immortality'));
      if (!perm || perm._triggered) return;

      // Spielgestalter 23.12.2026: Quetzahuitl auf der Hand darf vor der Wiederbelebung des letzten Helden kommen — dann löst das Elixir nicht aus und bleibt liegen.
      if (await loadCardEffect('Quetzahuitl, Receiver of Sacrifices')?.vorWiederbelebung?.(engine, pi, hero, ctx.source)) return;
      if (hero.hp > 0) return;                     // bei der Anfrage anders gerettet (Gabby, the Pirate Zombie)

      if (!perm._pendingHeroes) perm._pendingHeroes = [];
      if (!perm._pendingHeroes.some(ph => ph.heroIdx === heroIdx && (ph.seite ?? pi) === seite)) {
        perm._pendingHeroes.push({ name: hero.name, heroIdx, seite, maxHp: hero.maxHp || 400, ...todesMarke(engine, perm) });
      }
    },

    /**
     * „Revive" heißt, er WAR besiegt: der Tod wird erst vollständig abgewickelt (Ausrüstung und Anhängsel weg, Reaktionsfenster, Doom Clock & Co. zählen, Soul Transmigration
     * löscht), dann belebt das Elixir — auf jedem Todesweg gleich.
     */
    onHeroDefeatAbgeschlossen: async (ctx) => {
      if (ctx.card?.zone !== 'permanent') return;
      const engine = ctx._engine;
      // Single-shot deaths: resolve right here. Spells / Attacks / Surprises
      // increment _spellResolutionDepth (server.js:doPlaySpell) so AOE-from-
      // hand stays batched and falls through to afterSpellResolved. For
      // every other damage source (Creature onPlay damage like Soul Shard
      // Sekhem; ability activations; hero effects; etc.) the depth is 0
      // and there's no batching to wait for — without this immediate path
      // the death would only get revived at onPhaseEnd (turn-end), which
      // breaks the card's "immediate revive" promise.
      // ★ v1288: auch waehrend einer FLAECHENKLAMMER sammeln
      // (`engine._multiHitScope`, z.B. Book of Doom — ein Artefakt, das
      // keine Zaubertiefe zaehlt). Sonst loeste das Elixir schon beim
      // ersten Toten eines Schlags aus, und wer mehrere Ziele zugleich
      // verlor, konnte nicht waehlen, welches zurueckkommt. Eingeloest
      // wird am Nachlauf-Punkt (`onAnyActionResolved` gibt es seit
      // v1284/v1285 in allen Aktionswegen).
      if ((engine.gs._spellResolutionDepth || 0) === 0 && !engine._multiHitScope) await loeseAusstehende(ctx);
    },

    /**
     * After creature damage batch: collect dead creatures into pending list.
     * Do NOT resolve here — individual batches may fire multiple times per
     * damage source (e.g. Pyroblast). Resolution happens at later checkpoints.
     */
    afterCreatureDamageBatch: async (ctx) => {
      if (ctx.card?.zone !== 'permanent') return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = engine.gs.players[pi];
      const permId = ctx.card.counters?.permId;

      const perm = (ps.permanents || []).find(p => p.id === permId || (!permId && p.name === 'Elixir of Immortality'));
      if (!perm || perm._triggered) return;

      const entries = ctx.entries || [];
      for (const e of entries) {
        // Controller-aware: "your Creatures" filters by current
        // controller, not original owner, so cross-side-placed
        // Creatures dying on opp's side don't feed your Elixir.
        if ((e.inst.controller ?? e.inst.owner) !== pi) continue;
        if (e.inst.counters.currentHp !== undefined && e.inst.counters.currentHp <= 0) sammleKreatur(engine, pi, perm, e.inst);
      }
      // Collection only — resolve happens at afterAllStatusDamage / afterSpellResolved / onPhaseEnd
    },

    /**
     * ★ Spielgestalter-Entscheidung 16.11.2026: ein Tod OHNE Schaden („destroyed" = „defeated" — Plant Golems Aufräum-Effekt, Zerstör-Effekte,
     * `actionDestroyCard`) wird wie der Schadenstod vorgemerkt und an den Haltepunkten unten aufgelöst. Schadens-Tode (`ctx.type` gesetzt) sammelt
     * `afterCreatureDamageBatch`; ein doppelter Eintrag wäre ohnehin ausgeschlossen (gleicher Name/Held/Zone).
     */
    onCreatureDeath: async (ctx) => {
      if (ctx.card?.zone !== 'permanent') return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = engine.gs.players[pi];
      const permId = ctx.card.counters?.permId;
      const perm = (ps.permanents || []).find(p => p.id === permId || (!permId && p.name === 'Elixir of Immortality'));
      if (!perm || perm._triggered) return;
      if (ctx.type !== undefined) {   // Schadenstod: vorgemerkt wird in `afterCreatureDamageBatch`; hier steht fest, in welchen Stapel sie ging (nicht nach dem Namen: eine ältere Kopie ist nicht gemeint)
        const pc = perm._pendingCreatures?.find(p => p.instId === ctx.creature?.instId);
        if (pc && ['discard', 'deleted'].includes(ctx.creature.ziel)) pc.pile = ctx.creature.ziel;
        return;
      }
      // Die sterbende Instanz steht während des Hooks noch auf dem Brett (`actionMoveCard`: Hooks zwischen Splice und Zonenwechsel).
      const inst = engine.cardInstances.find(c => c.id === ctx.creature?.instId);
      if (!inst) return;
      let ansicht = inst;
      if (inst.zone !== 'support') {
        // Spielgestalter-Entscheidung 16.11.2026 (Opfer löst das Elixir aus): die handgebauten Tausch-Wege (Suspicious Monster, Guardian of Teocuilatl) schieben
        // den Geopferten VOR dem Todes-Hook in die Ablage (`zone` 'discard', Platz nur noch in `ctx.creature`) — Opfer-Stempel (`onCreatureSacrificed`) vorausgesetzt.
        if (!(inst.zone === 'discard' && inst.counters?._sacrificedTurn === engine.gs.turn && ctx.creature?.heroIdx >= 0)) return;
        ansicht = Object.assign(Object.create(inst), { heroIdx: ctx.creature.heroIdx, zoneSlot: ctx.creature.zoneSlot });
      }
      if ((inst.controller ?? inst.owner) !== pi) return;                      // nur der aktuelle Kontrolleur
      sammleKreatur(engine, pi, perm, ansicht);
    },

    /** After all status damage: resolve pending hero deaths from burn/poison. */
    afterAllStatusDamage: async (ctx) => {
      await loeseAusstehende(ctx);
    },

    /** After a spell resolves: resolve pending hero deaths from AoE. */
    afterSpellResolved: async (ctx) => {
      await loeseAusstehende(ctx);
    },

    /**
     * ★ v1282: nach einem aktiven KREATUR-Effekt (auch einem geliehenen) —
     * der Weg, auf dem der Befund vom 22.9. lag.
     */
    afterCreatureEffect: async (ctx) => {
      await loeseAusstehende(ctx);
    },

    /**
     * ★ v1282: Sammelpunkt aller uebrigen Aktionswege (Helden-Effekte,
     * Beschwoerungen, Ability- und Artefakt-Aktivierungen, Traenke).
     */
    onAnyActionResolved: async (ctx) => {
      await loeseAusstehende(ctx);
    },

    /**
     * Spielgestalter-Entscheidung 16.11.2026 (Opfer löst das Elixir aus): eine FREIE Ability-Aktivierung (Occultism: Kreatur opfern → Schaden) kennt kein
     * `onAnyActionResolved`; `onActiveEffectUsed` meldet sie NACH ihrem Effekt — so kehrt das Opfer gleich danach zurück statt erst beim nächsten Haltepunkt.
     */
    onActiveEffectUsed: async (ctx) => {
      // Nur auf oberster Ebene: mitten in einem Zauber / Flächentreffer löst dessen Nachlauf-Punkt auf (gleichzeitige Tode bleiben gebündelt).
      if ((ctx._engine.gs._spellResolutionDepth || 0) > 0 || ctx._engine._multiHitScope) return;
      await loeseAusstehende(ctx);
    },

    /** Phase end: catch-all for deaths from combat, attacks, or other sources. */
    onPhaseEnd: async (ctx) => {
      await loeseAusstehende(ctx);
    },
  },
};

// ═══════════════════════════════════════════
//  SHARED RESOLVE LOGIC
// ═══════════════════════════════════════════

// ── Token-Identitaet (v847) ─────────────────────────────────────────
// Ein Token ist kein Kartenname, sondern ein Satz Zaehler auf der
// Instanz (siehe `_biomancy-shared.js`, "WAS EIN TOKEN AUSMACHT"):
// `_cardDataOverride` macht die Potion zur Kreatur, `_effectOverride`
// bestimmt das Skript, der Rest sind seine Werte. Die Schluessel stehen
// in der Engine (`TOKEN_ZUSTAND`, `engine.tokenZustand`), gemeinsam mit
// der Wiederbelebung nach dem Tod (Trial of Coolness).

// ── Tempeste Moanas Equipment-/Attachment-Creatures (Spielgestalter 22.12.2026) ──
// Ein Artefakt/Zauber, das nur durch Moanas Effekt als Creature zaehlt (`_moanaCreature`), ist ohne diesen Effekt keine Creature mehr — die Wiederbelebung
// bietet es darum nur an, solange beim Aufloesen noch ein Moana-Effekt wirkt (`moanaAktiv`: eigener oder von Night/Pseudonia gewonnener Effekt, beide Seiten,
// Traeger lebt und ist nicht stumm). Pseudonias Aufnahme laeuft an denselben Einloesepunkten zuerst
// (`hookPriority`, `beforeHeroRevive`), ein im selben Schlag aufgenommener Moana-Effekt zaehlt also schon.
const { moanaAktiv: moanaEffektImSpiel } = require('./_moana-shared');

// ── Eine gefallene Kreatur fuer das Elixir vormerken (Schadens- UND Zerstoerungstod) ──────────────────────────────────────────────────────────
// `inst` = die sterbende Instanz (Kontrolle ist beim Aufrufer geprueft). Ohne Stapel-Eintrag (Token ohne Stapel, beanspruchter Kadaver) wird nichts vorgemerkt.
function sammleKreatur(engine, pi, perm, inst) {
  const ps = engine.gs.players[pi];
  // Spielgestalter-Entscheidung 16.11.2026: nur der aktuelle KONTROLLEUR (vom Aufrufer geprueft) — auch fuer eine Kreatur, die ihm nicht gehoert (Plant Golem, gestohlene
  // Kreatur): die Karte liegt nach dem Tod im Stapel ihres BESITZERS (Besitzer-Stapel-Regel), nicht in dem des Kontrolleurs; `seite` = Brettseite, auf der sie stand.
  const besitzer = engine.kartenBesitzerVon(inst);
  const seite = engine.physicalSide(inst);
  const bps = engine.gs.players[besitzer] || ps;
  // An ihren Helden gebundene Kreatur (`sharesHpWithHero`: Bonded Companion, geteilter HP-Pool): stirbt sie bei totem Wirtshelden (sie folgt ihm in den Tod), ist sie nicht lebensfaehig.
  const gebunden = !!loadCardEffect(inst.counters?._effectOverride || inst.name)?.sharesHpWithHero;
  // Spielgestalter-Entscheidung 16.11.2026 (Insel-Zonenentfernung): stirbt die Kreatur, WEIL ihre Zone entfernt wird (`removeIslandZones` setzt `engine._inselEntfernung`
  // um die Todes-Hooks), gibt es ihre Zone beim Auflösen nicht mehr — dann zählt nur noch eine andere freie Zone DESSELBEN Helden (`findeLandeplatz`).
  const ins = engine._inselEntfernung;
  const zoneEntfernt = !!(ins && ins.seite === seite && ins.heroIdx === inst.heroIdx && inst.zoneSlot >= ins.ab);
  if (gebunden) {
    const wirt = engine.gs.players[seite]?.heroes?.[inst.heroIdx];
    if (!(wirt?.name && wirt.hp > 0)) return;
  }
  // v847 (Als Befund): TOKENS landen im GELOESCHT-Stapel, nicht in
  // der Ablage (`processCreatureDamageBatch`: Token → deletedPile).
  // Die alte Pruefung sah nur `discardPile` — ein sterbender
  // Biomancy-Token wurde deshalb nie eingesammelt und das Elixir
  // loeste gar nicht aus. Der Stapel wird jetzt mitgefuehrt, damit
  // die Wiederbelebung ihn aus dem richtigen holt.
  const ziel = { discard: 'discardPile', deleted: 'deletedPile' }[inst._todesZiel];
  let pile = ziel ? (bps[ziel].includes(inst.name) ? inst._todesZiel : null)   // dorthin ging GENAU diese Karte
           : bps.discardPile.includes(inst.name) ? 'discard'
           : bps.deletedPile.includes(inst.name) ? 'deleted'
           : null;
  // M01-18: In einer Flächenklammer (Fireball & Co.) wird der Tod erst beim
  // Schließen der Klammer abgewickelt (Vorgabe 26.9., `_kreaturTodMelden`) — dieser
  // Hook läuft davor, die Kreatur liegt noch auf dem Brett. Dann ohne Stapel
  // vormerken; `pileAufloesen` ergänzt ihn, sobald die Karte wirklich liegt.
  const aufgeschoben = !pile && !!engine._todesAufschub && inst.zone === 'support';
  if (aufgeschoben) pile = 'offen';
  // v1389: „cannot be revived by any effects" (Gigantisaur) —
  // dann löst das Elixir gar nicht erst aus und bleibt liegen.
  if (pile && engine.darfAusAblageAufsFeld(inst.name)) {
    if (!perm._pendingCreatures) perm._pendingCreatures = [];
    if (!perm._pendingCreatures.some(pc => pc.name === inst.name && pc.heroIdx === inst.heroIdx && pc.zoneSlot === inst.zoneSlot)) {
      perm._pendingCreatures.push({
        name: inst.name,
        instId: inst.id,
        heroIdx: inst.heroIdx,
        zoneSlot: inst.zoneSlot,
        pile: pile === 'offen' ? null : pile,
        ...todesMarke(engine, perm),
        ...(gebunden ? { gebunden: true } : {}),
        ...(zoneEntfernt ? { zoneEntfernt: true } : {}),
        ...(inst.counters?._moanaCreature ? { moana: true } : {}),   // nur dank Moanas Effekt eine Creature (`moanaEffektImSpiel`)
        // Nur bei fremdem Besitzer/fremder Brettseite gefuellt (sonst bleibt der Eintrag wie bisher): Stapel-Besitzer, Brettseite und die Kontroll-Identitaet der Instanz
        // (`owner`/`originalOwner`/`controller`/`stolenBy`), die `reviveCreature` an der neuen Instanz wiederherstellt.
        ...((besitzer !== pi || seite !== pi) ? {
          besitzer, seite,
          ident: { owner: inst.owner, originalOwner: inst.originalOwner, controller: inst.controller, stolenBy: inst.stolenBy, stolenFromOwner: inst.stolenFromOwner, quer: inst.counters?.crossSideControlled },
        } : {}),
        // Token-Identitaet mitnehmen (siehe `engine.tokenZustand`):
        // ohne sie kaeme die Potion als sie selbst zurueck, ohne
        // Kreatur-Kartendaten, ohne Aktiveffekt und mit den
        // 100 HP des Rueckfallwerts.
        tokenState: engine.tokenZustand(inst),
      });
    }
  }
}

// ★ Spielgestalter-Entscheidung 16.11.2026: EINE Lebensfaehigkeitspruefung fuer jede vorgemerkte Kreatur (Schadens- und Zerstoerungstod) — beim Aufloesen. Nicht lebensfaehig
// = das Elixir loest dafuer nie aus und wird dafuer nicht verbraucht: (a) kein Landeplatz (kein lebender Wirtshelden, keine freie/erlaubte Zone — EOI-03), (b) eine an ihren
// Helden gebundene Kreatur (`gebunden`, Bonded Companion) ohne lebenden Helden, (c) die Karte liegt nicht mehr in ihrem Stapel (Extra Life, Bone Dog & Co. haben sie schon zurueckgeholt),
// (d) eine Moana-Creature (`moana`) ohne Moana-Effekt im Spiel (Spielgestalter 22.12.2026).
function kreaturLebensfaehig(engine, pi, c) {
  // (e) Spielgestalter 22.12.2026: die Creature ist schon auf eigene Weise zurückgekehrt (Cute Phoenix hat ihre 2 Karten bezahlt, Bone Dog, Extra Life) — das Elixir wird dafür nicht
  // verbraucht, auch wenn eine ANDERE Kopie desselben Namens in der Ablage liegt. Lehnt der Spieler ab (oder fehlen die Handkarten), löst es ganz normal aus.
  if (c.instId && engine.nachTodZurueckgekehrt(c.instId)) return false;
  const seite = c.seite ?? pi;
  if (c.moana && !moanaEffektImSpiel(engine)) return false;
  if (c.pile) {
    const bps = engine.gs.players[c.besitzer ?? pi];
    const stapel = c.pile === 'deleted' ? bps?.deletedPile : bps?.discardPile;
    if (!(stapel || []).includes(c.name)) return false;
  }
  if (c.gebunden) {
    const wirt = engine.gs.players[seite]?.heroes?.[c.heroIdx];
    if (!(wirt?.name && wirt.hp > 0)) return false;
  }
  return !!findeLandeplatz(engine, seite, c);
}

// M01-18: Stapel für Kreaturen nachtragen, die beim Einsammeln noch nicht lagen
// (Tod in einer Flächenklammer). Landet die Karte nicht (Tod verhindert) und die
// Klammer ist zu, fällt der Eintrag weg.
function pileAufloesen(engine, ps, perm) {
  if (!perm._pendingCreatures?.length) return;
  const aufschub = !!engine._todesAufschub;
  perm._pendingCreatures = perm._pendingCreatures.filter(pc => {
    if (pc.pile) return true;
    const bps = engine.gs.players[pc.besitzer ?? engine.gs.players.indexOf(ps)] || ps;   // Stapel des BESITZERS (fremde Kreatur: nicht der des Kontrolleurs)
    pc.pile = bps.discardPile.includes(pc.name) ? 'discard'
            : bps.deletedPile.includes(pc.name) ? 'deleted'
            : null;
    return !!pc.pile || aufschub;
  });
}

/** Wo ein gefallenes Ziel stand — zur Unterscheidung gleichnamiger Ziele. */
function platzText(engine, pi, d) {
  const seite = d.seite ?? pi;
  const links = `Hero ${d.heroIdx + 1}`;
  if (d.deathType === 'hero') return seite === pi ? links : `${links} (opponent's side)`;
  const wirt = engine.gs.players[seite]?.heroes?.[d.heroIdx]?.name;
  return `${links}${wirt ? ` (${wirt})` : ''}, Support Zone ${d.zoneSlot + 1}`;
}

async function resolveElixirPending(engine, pi, perm) {
  const ps = engine.gs.players[pi];
  pileAufloesen(engine, ps, perm);
  // ★ Nur, was JETZT noch wiederbelebt werden kann — das Elixir wird sonst ohne Wirkung verbraucht:
  //   • Held: nicht mehr gefallen (Cheat Chair, Guardian Angel & Co. haben ihn schon gerettet) → das Elixir bleibt liegen;
  //   • Kreatur: nicht lebensfaehig (`kreaturLebensfaehig`: ohne lebenden Wirtshelden gibt es keinen Landeplatz — letzter Held + seine Kreatur fallen zugleich —,
  //     Bonded Companion bei totem Helden, Karte nicht mehr im Stapel) — sie steht dann gar nicht erst in der Galerie, sonst waere das Elixir weg, ohne dass etwas zurueckkehrt.
  // Verworfene Eintraege fliegen aus der Vormerkung (sonst loeste jeder spaetere Haltepunkt erneut aus); Kreaturen ohne Stapel (Tod noch in
  // der Flaechenklammer) bleiben, bis `pileAufloesen` sie einordnet.
  perm._pendingHeroes = (perm._pendingHeroes || []).filter(h => {
    const hero = engine.gs.players[h.seite ?? pi]?.heroes?.[h.heroIdx];
    return hero?.name && hero.hp <= 0 && engine.canReviveHero(hero, { heilt: true });
  });
  if (perm._pendingCreatures) perm._pendingCreatures = perm._pendingCreatures.filter(c => !c.pile || kreaturLebensfaehig(engine, pi, c));
  const pendingHeroes = perm._pendingHeroes;
  const pendingCreatures = (perm._pendingCreatures || []).filter(c => c.pile);
  const alle = [
    ...pendingHeroes.map(h => ({ ...h, deathType: 'hero' })),
    ...pendingCreatures.map(c => ({ ...c, deathType: 'creature' })),
  ];
  const erster = alle.reduce((a, b) => (!a || (b.nr || 0) < (a.nr || 0) ? b : a), null);
  const allDead = alle.filter(d => d.guss === erster.guss);   // was der erste Schlag besiegt hat

  if (allDead.length === 0) return;

  perm._triggered = true;
  perm._triggeredSeiten = allDead.filter(d => d.deathType === 'hero').map(d => d.seite ?? pi);   // `preventsAllHeroesDeadLossForSide`: Spalten, deren Niederlage die laufende Wiederbelebung aufhaelt
  perm._pendingHeroes = [];
  perm._pendingCreatures = [];

  let chosen;
  if (allDead.length === 1) {
    chosen = allDead[0];
  } else {
    const galleryCards = allDead.map(d => ({ name: d.name, source: d.deathType === 'hero' ? 'hero' : 'discard' }));
    const result = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      cards: galleryCards,
      title: 'Elixir of Immortality',
      description: 'Multiple targets fell! Choose one to revive.',
      cancellable: false,
    });
    // Die Galerie nennt nur Name und Quelle; Gleichnamige unterscheidet der Platz — sie kehren an verschiedene Orte zurück.
    const quelle = (d) => (d.deathType === 'hero' ? 'hero' : 'discard');
    const passend = allDead.filter(d => d.name === result?.cardName && (!result.source || quelle(d) === result.source));
    chosen = passend[0] || allDead.find(d => d.name === result?.cardName) || allDead[0];
    if (passend.length > 1) {
      const wahl = await engine.promptGeneric(pi, {
        type: 'optionPicker',
        title: 'Elixir of Immortality',
        description: `Which ${chosen.name} do you want to revive?`,
        options: passend.map((d, i) => ({ id: String(i), label: platzText(engine, pi, d) })),
        cancellable: false,
      });
      chosen = passend[Number(wahl?.optionId)] || chosen;
    }
  }

  engine.sync();
  await engine._delay(600);

  engine._broadcastEvent('play_permanent_animation', { owner: pi, permId: perm.id, type: 'holy_revival' });
  await engine._delay(1000);

  if (chosen.deathType === 'hero') {
    // „half their maximum": das Maximum NACH dem Verlust der Ausrüstung (Spielgestalter 24.12.2026: Heinz mit 900 inkl. 300 aus Ausrüstung → 300), nicht das im Moment des Todes
    const maxJetzt = engine.gs.players[chosen.seite ?? pi]?.heroes?.[chosen.heroIdx]?.maxHp || chosen.maxHp;
    await engine.actionReviveHero(chosen.seite ?? pi, chosen.heroIdx, Math.ceil(maxJetzt / 2), {
      source: 'Elixir of Immortality',
      heilt: true, sourceOwner: pi,   // v1467
      animDelay: 800,
    });
  } else {
    await reviveCreature(engine, pi, chosen);
  }

  await removeElixir(engine, pi, perm);
  // Kam nichts zurueck (Wiederbelebung gescheitert) und lebt kein Held mehr, haelt das Elixir die Niederlage nicht laenger auf — sie wird jetzt
  // entschieden, nicht erst beim naechsten Tod (sonst blieb die Partie ohne lebenden Helden stehen).
  await engine.checkAllHeroesDead();
}

/**
 * Wo kaeme die Kreatur zurueck? `{ targetHi, targetSi }` oder `null` (kein Landeplatz). Reine Abfrage ohne Nebenwirkung —
 * die Galerie bietet nur Kreaturen an, die auch landen koennen, und `reviveCreature` platziert dort.
 */
function findeLandeplatz(engine, pi, chosen) {
  const ps = engine.gs.players[pi];
  let targetHi = -1, targetSi = -1, ausweich = false;

  // Per-Hero `canSummon` filter (`_bypassBeforeSummon: true`) — this
  // revival places without running `beforeSummon`, so cards like King
  // Trex re-apply their strict per-Hero archetype rule (no Gigantisaur-
  // occupied Hero when the auto-sacrifice can't run).
  const canPlaceOn = (hi) =>
    engine.isCreatureSummonable(chosen.name, pi, hi, { _bypassBeforeSummon: true, wiederbelebung: true });

  // ★ Spielgestalter-Entscheidung 16.11.2026 (Insel-Zonenentfernung): ein Tod durch die Entfernung der eigenen Zone belebt NUR bei einer anderen freien Zone DESSELBEN Helden und NUR dort —
  // nie der (nicht mehr vorhandene) alte Platz, nie ein anderer Held. Ohne solche Zone: kein Landeplatz, das Elixir löst nicht aus und bleibt liegen.
  if (chosen.zoneEntfernt) {
    if (!(ps.heroes[chosen.heroIdx]?.hp > 0) || !canPlaceOn(chosen.heroIdx)) return null;
    const z = engine.beschwoerZonenFuer(pi, chosen.name, { heroIdx: chosen.heroIdx, livingHeroesOnly: true })[0];
    return z ? { targetHi: chosen.heroIdx, targetSi: z.slotIdx, ausweich: true } : null;
  }

  // ★ W62a: mit Alice-Teilung gilt auch die Zone einer GLEICHNAMIGEN Creature als Landeplatz (W63a: der alte Platz, sonst geteilt vor frei) — `engine.zoneEintragen` legt dazu.
  const { canShareInto } = require('./_alice-shared');
  const teilbar = (hi, z) => canShareInto(engine, pi, hi, z, chosen.name);
  const origSlot = (ps.supportZones[chosen.heroIdx] || [])[chosen.zoneSlot];   // `undefined` = die Zone gibt es nicht mehr (Inselzone abgebaut) — nicht „frei"
  if (origSlot && (origSlot.length === 0 || teilbar(chosen.heroIdx, chosen.zoneSlot)) && ps.heroes[chosen.heroIdx]?.hp > 0 && canPlaceOn(chosen.heroIdx)) {
    targetHi = chosen.heroIdx;
    targetSi = chosen.zoneSlot;
  }

  // ★ W63a (Al, 22.10.2026: „erst die geteilte Zone, sofern Alices Effekt aktiv ist, DANN die erste leere"): faellt der alte Platz weg, gilt zuerst derselbe Held
  // (die Zone waehlt der Spieler) — vorn eine geteilte Zone (gleichnamige Creature, Alice), sonst die erste freie; zuerst am Helden des Gefallenen, dann an den anderen.
  if (targetHi < 0 && ps.heroes[chosen.heroIdx]?.hp > 0 && canPlaceOn(chosen.heroIdx)) {
    const z0 = engine.beschwoerZonenFuer(pi, chosen.name, { heroIdx: chosen.heroIdx, livingHeroesOnly: true })[0];
    if (z0) { targetHi = chosen.heroIdx; targetSi = z0.slotIdx; ausweich = true; }
  }

  if (targetHi < 0) {
    const kand = engine.beschwoerZonenFuer(pi, chosen.name, { livingHeroesOnly: true })
      .filter(z => z.heroIdx !== chosen.heroIdx && canPlaceOn(z.heroIdx));
    if (kand.length) { targetHi = kand[0].heroIdx; targetSi = kand[0].slotIdx; ausweich = kand; }
  }

  return targetHi < 0 ? null : { targetHi, targetSi, ausweich };   // `ausweich`: nicht der alte Platz — die Zone wählt der Spieler (`reviveCreature`)
}

async function reviveCreature(engine, pi, chosen) {
  const ps = engine.gs.players[pi];
  // Spielgestalter-Entscheidung 16.11.2026: das Elixir des KONTROLLEURS belebt auch eine Kreatur, die ihm nicht gehoert (Plant Golem, gestohlene Kreatur): die Karte
  // liegt im Stapel ihres BESITZERS (`chosen.besitzer`) und kehrt auf die Brettseite zurueck, auf der sie stand (`chosen.seite`) — unter derselben Kontrolle.
  const besitzer = chosen.besitzer ?? pi;
  const seite = chosen.seite ?? pi;
  const bps = engine.gs.players[besitzer] || ps;

  // v847: Tokens liegen im Geloescht-Stapel (siehe Sammelstelle oben).
  const pile = chosen.pile === 'deleted' ? 'deleted' : 'discard';
  const pileArr = pile === 'deleted' ? bps.deletedPile : bps.discardPile;
  const discIdx = pileArr.indexOf(chosen.name);
  if (discIdx < 0) return;

  const platz = findeLandeplatz(engine, seite, chosen);
  if (!platz) {
    engine.log('elixir_fizzle', { reason: 'no_free_zone', creature: chosen.name });
    return;
  }
  let { targetHi, targetSi } = platz;
  if (platz.ausweich) {
    const zonen = Array.isArray(platz.ausweich) ? platz.ausweich : engine.beschwoerZonenFuer(seite, chosen.name, { heroIdx: targetHi, livingHeroesOnly: true });
    const z = await engine.zoneWaehlen(pi, zonen.map(q => ({ owner: seite, ...q })), chosen.name, 'Elixir of Immortality');
    if (z) { targetHi = z.heroIdx; targetSi = z.slotIdx; }
  }

  // v1389: aus der ABLAGE über die EINE Stelle (Sperre „cannot be
  // revived", Lethe, Signal, SC); der Deleted Pile bleibt direkt.
  let ab = null;
  if (pile === 'discard') {
    ab = await engine.ablageEntnahme(pi, besitzer, discIdx, { source: 'Elixir of Immortality' });
    if (!ab) {
      engine.log('elixir_fizzle', { reason: 'discard_locked_or_unrevivable', creature: chosen.name });
      return;
    }
  } else if (!(await engine.takeFromPile(bps, pile, discIdx, { source: 'Elixir of Immortality' }))) {   // v820: Stapel-Schicht
    engine.log('elixir_fizzle', { reason: 'discard_locked', creature: chosen.name });
    return;
  }

  engine.zoneEintragen(seite, targetHi, targetSi, chosen.name, seite);   // W62a: gleichnamige Kreatur (Alice) → dazustapeln statt ueberschreiben

  // v324: NICHT je Wiederbelebung die 0,83-MB-Kartendatei lesen und parsen,
  // nur um EINEN hp-Wert nachzuschlagen — dieselbe Klasse wie v323.
  const cd = require('./_card-db').getCardDB(engine)[chosen.name];
  // v847: Bei einem Token gelten SEINE Werte, nicht die der Karte darunter.
  // Eine Potion hat `hp: null` — ohne diesen Zweig kam ein 40-HP-Token mit
  // 50 HP zurueck (Rueckfallwert 100, halbiert).
  const tokenState = chosen.tokenState;
  const maxHp = tokenState?.maxHp ?? tokenState?._cardDataOverride?.hp ?? cd?.hp ?? 100;
  const reviveHp = Math.ceil(maxHp / 2);

  const newInst = engine._trackCard(chosen.name, chosen.ident ? chosen.ident.owner : pi, 'support', targetHi, targetSi);
  if (chosen.ident) {
    // Kontroll-Identitaet der gefallenen Instanz wiederherstellen (Plant Golem: Besitzer ≠ Kontrolleur = Brettseite; gestohlene Kreatur: Dieb bis Zugbeginn).
    const id = chosen.ident;
    if (id.originalOwner !== undefined) newInst.originalOwner = id.originalOwner;
    if (id.controller !== undefined) newInst.controller = id.controller;
    if (id.stolenBy != null) { newInst.stolenBy = id.stolenBy; newInst.stolenFromOwner = id.stolenFromOwner; }
    if (id.quer != null) newInst.counters.crossSideControlled = id.quer;   // über einen übernommenen Hero beschworen: ohne die Marke läge die Instanz auf der falschen Brettseite
  }
  // Token-Zaehler VOR den Eintritts-Hooks setzen: der Loader entscheidet
  // ueber `_effectOverride`, welches Skript die Karte ueberhaupt hat.
  if (tokenState) {
    Object.assign(newInst.counters, {   // engine-direkt-ok: Token-Zustand der neu angelegten (wiederbelebten) Instanz
      ...tokenState,
      _cardDataOverride: tokenState._cardDataOverride
        ? { ...tokenState._cardDataOverride } : undefined,
    });
    newInst.counters.maxHp = maxHp;   // engine-direkt-ok: Startwerte der neu angelegten (wiederbelebten) Instanz
  }
  newInst.counters.currentHp = reviveHp;   // engine-direkt-ok: Startwerte der neu angelegten Instanz
  newInst.counters.isPlacement = 1;
  const ablageExtras = ab ? engine.ablageLandung(newInst, ab, 'place') : {};

  engine.log('creature_revived', { card: chosen.name, player: ps.username, hp: reviveHp, heroIdx: targetHi, zoneSlot: targetSi, by: 'Elixir of Immortality' });

  engine._broadcastEvent('summon_effect', { owner: seite, heroIdx: targetHi, zoneSlot: targetSi, cardName: chosen.name });
  engine._broadcastEvent('play_zone_animation', { type: 'holy_revival', owner: seite, heroIdx: targetHi, zoneSlot: targetSi });
  engine.sync();
  await engine._delay(800);

  await engine.runHooks('onPlay', { _onlyCard: newInst, playedCard: newInst, cardName: chosen.name, zone: 'support', heroIdx: targetHi, zoneSlot: targetSi, ...ablageExtras });
  await engine.runHooks('onCardEnterZone', { enteringCard: newInst, toZone: 'support', toHeroIdx: targetHi, ...ablageExtras });
}

async function removeElixir(engine, pi, perm) {
  const ps = engine.gs.players[pi];
  const idx = (ps.permanents || []).findIndex(p => p.id === perm.id);
  const inst = engine.cardInstances.find(c => c.owner === pi && c.zone === 'permanent' && c.counters.permId === perm.id);
  // ★ 28.8., Als Befund: ohne diesen Vorab-Flug verschwindet das
  // Permanent einfach, statt sichtbar in den Deleted Pile zu fliegen.
  // Feldform wie im Permanent-Zweig von `actionDestroyCard`:
  // `fromPermId` ist die Id des Permanent-EINTRAGS (`perm.id`) — live geprueft 22.12.2026: mit der Instanz-Id fand der Client das Element nicht und der Flug entfiel.
  // Besitzer-Regel (CARD_API): eine gestohlene Karte geht in den Loeschstapel ihres BESITZERS (`resolve` hat ihn am Permanent vermerkt).
  const besitzerIdx = Number.isInteger(perm.besitzer) ? perm.besitzer : (inst ? engine.kartenBesitzerVon(inst) : pi);
  const pilePs = engine.gs.players[besitzerIdx] || ps;
  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName: 'Elixir of Immortality',
    from: 'permanent', to: 'deleted',
    fromPermId: perm.id,   // das Brett (`data-perm-id`) kennt das Permanent unter der Id seines Eintrags, NICHT unter der Instanz-Id (sonst fliegt gar nichts los)
    ...(pilePs !== ps ? { toOwner: besitzerIdx } : {}),
  });
  if (idx >= 0) ps.permanents.splice(idx, 1);
  engine.legeInStapel(pilePs, 'deleted', 'Elixir of Immortality');
  if (inst) engine.cardInstances = engine.cardInstances.filter(c => c.id !== inst.id);
  engine.log('permanent_removed', { card: 'Elixir of Immortality', player: ps.username });
  engine.sync();
}
