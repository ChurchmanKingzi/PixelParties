// ═══════════════════════════════════════════
//  CARD EFFECT: "Doomed Town Guard"
//  Creature (Summoning Magic Lv0, 20 HP, subtype Reaction)
//
//  „Immediately summon this Creature when one or more targets you
//   control are defeated by an opponent's card or effect. Your opponent
//   can't choose other Creatures you control. At the end of your turn,
//   this Creature is defeated."
//
//  DREI TEILE
//
//   • AUSLOESER (Hand): jedes ZIEL zaehlt — Held ODER Creature. Deshalb
//     haengt die Karte an BEIDEN Tod-Fenstern: `onCreatureDeath` und
//     `onHeroKO`. Bedingung ist in beiden Faellen dieselbe: das Opfer
//     gehoert MIR, die Quelle dem Gegner. Eigene Opferungen, Recoil und
//     Statusschaden ohne Verursacher loesen also nicht aus.
//     Gebaut wie „Chaorc Rider Warg" (das einzige andere Reaction-
//     Creature-Muster im Bestand): Bestaetigung, dann Zonenwahl, dann
//     `summonCreatureWithHooks`. BEWUSST KEIN `isReaction: true` — das
//     meldet eine Karte im generischen Kettenfenster bei JEDEM
//     Kartenspiel als spielbar (Lehre aus Pawn Chain, v830); der
//     Auslaeser hier ist der eigene Hook.
//     „one or more" heisst: auch bei einem Mehrfachtod feuert die Karte
//     EINMAL. Der Riegel `_dtgSummonedForDeath` klammert das ganze
//     Sterbe-Ereignis.
//
//   • SCHUTZSCHIRM (Support): setzt den generischen Taunt der Engine mit
//     dem v849-Zusatz `forcesTargeting_creaturesOnly` — der Gegner kann
//     meine ANDEREN Creatures nicht mehr waehlen, meine Helden dagegen
//     sehr wohl. Kein eigenes Filterwerk: die eine Auslegungsstelle ist
//     `_applyForcesTargetingFilter` in `_engine.js`.
//     `forcesTargeting_pi` bleibt bewusst LEER — der Schirm gilt gegen
//     jeden Gegner, nicht nur gegen den, der gerade getoetet hat; und
//     `_untilTurn` bleibt leer, weil die Karte ohnehin am Zugende stirbt.
//
//   • ABLAUF (Support): `onTurnEnd` auf der EIGENEN Seite — die Karte
//     wird regulaer besiegt (`actionDestroyCard`), nicht still entfernt.
//     Damit fliegt sie sichtbar in die Ablage und alle Tod-Effekte
//     (eigene wie fremde) feuern wie bei jedem anderen Tod.
// ═══════════════════════════════════════════

const CARD_NAME = 'Doomed Town Guard';

/**
 * Support-Zonen, in die dieser Spieler den Wachposten JETZT beschwoeren
 * duerfte. Wie bei Chaorc Rider Warg ist das eine echte Beschwoerung aus
 * der Hand, also gilt das volle Gatter aus `_canHeroActivateSurprise`:
 * lebender, nicht eingefrorener/betaeubter/negierter Held, der die Karte
 * ueberhaupt einsetzen darf (Level 0 → jeder Held), plus freie Zone.
 */
function summonableZones(engine, pi) {
  return engine.beschwoerZonenFuer(pi, CARD_NAME, { nachKontrolle: true })   // W62a: + Zone einer gleichnamigen Creature (Alice-Teilung)
    .filter(z => darfUeberHeld(engine, pi, z.owner, z.heroIdx));
}

// Kontrolle statt Seite (Styx 28.9.) — beschworen wird mit „a Hero you
// control": auch ein uebernommener Held der Gegenspalte (Zone traegt
// `owner` = physische Seite), ein abgegebener eigener dagegen nicht.
// `_canHeroActivateSurprise` kennt nur die eigene Spalte — fuer den
// uebernommenen Helden dieselben Kernpruefungen an der physischen Adresse.
function darfUeberHeld(engine, pi, feld, hi) {
  // W13 (Al, A2): dieselbe Prüfung wie jede Beschwörung (`canHeroSummon`): Frozen/Stunned/Webbed/Bound sperren, `negated` nicht.
  if (feld === pi) return engine._canHeroActivateSurprise(pi, hi, CARD_NAME) && !engine.gs.players[pi]?.heroes?.[hi]?.statuses?.bound;
  if (engine._reaktionGesperrt(pi, CARD_NAME) || engine.reactionAktionGesperrt(pi, feld, hi)) return false;   // eine Reaction ist eine Action
  const hero = engine.gs.players[feld]?.heroes?.[hi];
  if (!hero?.name || hero.hp <= 0) return false;
  const st = hero.statuses || {};
  if (st.frozen || st.stunned || st.webbed || st.bound || st.berserked) return false;   // W13 (Al, A2): `negated` sperrt nicht mehr (harte Form: Stufe über `heroMeetsLevelReq`)
  return engine.heroMeetsLevelReq(feld, hi, engine._getCardDB()[CARD_NAME], { levelSourcePi: pi });
}

/**
 * W16d (C02-03): „one or more targets are defeated" - die Klammer gilt fuer das Sterbe-Ereignis, NICHT fuer den ganzen Zug:
 * ein zweiter, getrennter Tod im selben Zug ist ein neuer Ausloeser (zweite Kopie). Ausserhalb jedes Sammlers (Kennung null)
 * ist jeder Tod sein eigenes Ereignis.
 */
function dieserTodGeklammert(engine, ps) {
  const gs = engine.gs;
  if (ps._dtgSummonedForDeath !== gs.turn) return false;
  const key = engine.todesEreignisSchluessel();
  return key != null && ps._dtgSummonedEreignis === key;
}

/**
 * Gemeinsamer Weg fuer beide Tod-Fenster: fragen, Zone waehlen,
 * beschwoeren. `opferName` dient nur der Prompt-Zeile.
 */
async function reagiereAufTod(ctx, opferName) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardController ?? ctx.cardOwner;
  const ps = gs.players[pi];
  if (!ps || !engine._rxQuelleFuer(ps, CARD_NAME)) return;   // Hand oder Crestinas Vorrat

  // „one or more targets": ein Mehrfachtod (Flaechenschaden) darf die
  // Karte nur EINMAL bringen. Die Klammer haengt am Spielerzustand und
  // wird beim naechsten Zugbeginn geloest.
  if (dieserTodGeklammert(engine, ps)) return;

  let zones = summonableZones(engine, pi);
  if (zones.length === 0) return;

  const confirmed = await engine.promptGeneric(pi, {
    type: 'confirm',
    title: CARD_NAME,
    message: `${opferName} was defeated! Summon ${CARD_NAME} from your hand? Your opponent can't choose your other Creatures while it stands.`,
    showCard: CARD_NAME,
    gerrymanderEligible: false,   // OB er die Handkarte spielt, entscheidet nur ihr Besitzer (Entscheidung 171)
    confirmLabel: '🛡️ Summon!',
    cancelLabel: 'No',
    cancellable: true,
  });
  if (!confirmed) return;

  // Nach dem Prompt neu pruefen — waehrend der Spieler ueberlegt, kann
  // sich das Brett geaendert haben (Kettenreaktionen).
  if (!engine._rxQuelleFuer(ps, CARD_NAME)) return;
  if (dieserTodGeklammert(engine, ps)) return;
  zones = summonableZones(engine, pi);
  if (zones.length === 0) return;

  let dest = zones[0];
  if (zones.length > 1) {
    const pick = await engine.promptGeneric(pi, {
      type: 'zonePick',
      title: CARD_NAME,
      description: `Summon ${CARD_NAME} into which Support Zone?`,
      zones,
      cancellable: true,
    });
    if (!pick || pick.cancelled) return;
    dest = zones.find(z => z.owner === (pick.owner ?? pi) && z.heroIdx === pick.heroIdx && z.slotIdx === pick.slotIdx)
      || zones.find(z => z.heroIdx === pick.heroIdx && z.slotIdx === pick.slotIdx);
    if (!dest) return;
  }
  const feld = dest.owner ?? pi;   // Kontrolle statt Seite (Styx 28.9.)

  // ★ Grundregel (CARD_API): ein Effekt, der sich aus einem Hook heraus
  // aktiviert, streamt seine Karte an BEIDE Spieler — erst NACH dem Ja,
  // damit ein abgelehnter Trigger nichts zeigt.
  await engine.showTriggeredEffect(CARD_NAME, {
    playerIdx: pi,
    source: `dtg:${gs.turn}:${opferName}`,
  });

  const q = engine._rxQuelleFuer(ps, CARD_NAME);
  if (!q) return;
  const handIdx = q.idx;
  engine.rxNimm(ps, q);
  const res = await engine.summonCreatureWithHooks(
    CARD_NAME, feld, dest.heroIdx, dest.slotIdx, // `fromHandIdx`: Flug von der Hand in die Zone (v933)
        { source: CARD_NAME, alsReaction: true, ...(q.ausVorrat ? { fromHand: true } : { fromHandIdx: handIdx }), summonWindow: true, ...(feld !== pi ? { controller: pi } : {}) },
  );
  if (res?.negated) return;   // Off Duty & co.: Karte ist schon geroutet
  if (!res?.inst) { engine.handZugangSync(ps, CARD_NAME, { von: 'rueckgabe', ohneInstanz: true }); return; }   // v1395

  ps._dtgSummonedForDeath = gs.turn;
  ps._dtgSummonedEreignis = engine.todesEreignisSchluessel();   // W16d (C02-03): die Klammer gilt fuer DIESES Sterbe-Ereignis
  setzeSchutzschirm(engine, res.inst);
  engine.log('doomed_town_guard_summon', { player: ps.username, defeated: opferName });
  engine.sync();
}

/**
 * Der Schutzschirm. `counters.forcesTargeting` ist der funktionale
 * Schalter, den `_applyForcesTargetingFilter` liest; die Spiegelung nach
 * `counters.buffs` ist reine Anzeige (BuffColumn zeichnet das Abzeichen).
 */
function setzeSchutzschirm(engine, inst) {
  if (!inst) return;
  const c = inst.counters || (inst.counters = {});
  // engine-direkt-ok: Selbstwirkung — der Schirm der eigenen Kreatur
  c.forcesTargeting = true;
  c.forcesTargeting_creaturesOnly = true;
  c.buffs = c.buffs || {};
  c.buffs.forcesTargeting_creaturesOnly = true;   // engine-direkt-ok: Anzeige-Spiegel an der eigenen Kreatur
}

module.exports = {
  activeIn: ['hand', 'support'],
  bypassStatusFilterOnPlay: true,   // Dauerstempel, siehe `onPlay`
  reactFromCreation: true,   // 11.11.: Hook-Reaktion aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)

  // ★ v1292: Wiederbelebung OHNE Hooks (Zombified Assault, Extra Life,
  // Loyal Bone Dog) — `onCardEnterZone` laeuft dort nicht, die frische
  // Instanz haette keinen Schirm. Die Engine ruft `onRevive` nur fuer die
  // wiederbelebte Karte selbst auf.
  onRevive(ctx) {
    setzeSchutzschirm(ctx._engine, ctx.card);
  },

  // CPU: beide Prompts sind fuer sie immer gut — der Wachposten kostet
  // keine Aktion, schirmt ihre Creatures ab und ist ohnehin nur diesen
  // einen Zug da. Ohne diesen Eintrag lehnt der generische Responder
  // abbrechbare Prompts pauschal ab (Barker-Bugklasse).
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'confirm') return { confirmed: true };
    if (promptData?.type === 'zonePick') {
      const z = (promptData.zones || [])[0];
      return z ? { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx } : undefined;
    }
    return undefined;
  },

  hooks: {
    // ── Ausloeser A: eigene Creature stirbt durch den Gegner ─────────
    onCreatureDeath: async (ctx) => {
      if (ctx.cardZone !== 'hand' && ctx.cardZone !== 'creationZone') return;   // Hand oder Crestinas Vorrat (11.11.)
      const pi = ctx.cardController ?? ctx.cardOwner;
      const death = ctx.creature;
      if (!death) return;
      if ((death.controller ?? death.owner) !== pi) return;
      const srcOwner = ctx.source?.controller ?? ctx.source?.owner;
      if (srcOwner == null || srcOwner === pi) return;
      await reagiereAufTod(ctx, death.name);
    },

    // ── Ausloeser B: eigener Held stirbt durch den Gegner ────────────
    // „targets you control" schliesst Helden ein — deshalb dasselbe
    // Fenster ein zweites Mal, nur mit der Heldenpruefung davor.
    onHeroKO: async (ctx) => {
      if (ctx.cardZone !== 'hand' && ctx.cardZone !== 'creationZone') return;   // Hand oder Crestinas Vorrat (11.11.)
      const engine = ctx._engine;
      const pi = ctx.cardController ?? ctx.cardOwner;
      const hero = ctx.hero;
      if (!hero?.name) return;
      // Kontrolle statt Seite (Styx 28.9.) — „targets you control":
      // Spalte suchen, dann den Kontrolleur fragen.
      let seite = -1;
      for (let p = 0; p < (engine.gs.players || []).length && seite < 0; p++) {
        if ((engine.gs.players[p]?.heroes || []).indexOf(hero) >= 0) seite = engine.heroSideOf(p, hero);
      }
      if (seite !== pi) return;                      // nur eigene Helden
      const srcOwner = ctx.source?.controller ?? ctx.source?.owner;
      if (srcOwner == null || srcOwner === pi) return;
      await reagiereAufTod(ctx, hero.name);
    },

    // ── Schutzschirm nach Wiederbelebung / Umzug neu setzen ──────────
    // Kommt der Wachposten ueber einen fremden Effekt aufs Brett
    // (Beschwoerung mit Hooks), traegt die frische
    // Instanz die Zaehler nicht. Der Schirm gehoert zur Karte, nicht zur
    // Beschwoerungsart — also hier nachziehen.
    onCardEnterZone: async (ctx) => {
      if (ctx.enteringCard?.id !== ctx.card.id) return;
      if (ctx.toZone !== 'support') return;
      setzeSchutzschirm(ctx._engine, ctx.card);
    },
    // Negiert gelegt (Omikron, Necromancy) fällt `onCardEnterZone` aus: der Dauerstempel kommt hier, der Leser (`isCardPassiveDormant`) lässt ihn bis zum Ende der Negation ruhen.
    onPlay: (ctx) => {
      if (ctx.playedCard?.id === ctx.card.id && ctx.card.zone === 'support') setzeSchutzschirm(ctx._engine, ctx.card);
    },

    // ── Ablauf: am Ende des EIGENEN Zuges besiegt ────────────────────
    onTurnEnd: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      const owner = inst.controller ?? inst.owner;
      if (engine.gs.activePlayer !== owner) return;
      engine.log('doomed_town_guard_expires', {
        player: engine.gs.players[owner]?.username,
      });
      await engine.actionDestroyCard({ name: CARD_NAME, owner, controller: owner }, inst, { einaescherung: true });   // verbrennt (Client: app-fx-66)
      engine.sync();
    },

    // Klammer je Sterbe-Ereignis loesen (siehe reagiereAufTod).
    onTurnStart: async (ctx) => {
      const ps = ctx._engine.gs.players[ctx.cardController ?? ctx.cardOwner];
      if (ps) { delete ps._dtgSummonedForDeath; delete ps._dtgSummonedEreignis; }
    },
  },

  cpuMeta: {
    // Schirm fuer die eigenen Creatures — die CPU soll ihn nicht als
    // wertlosen 20-HP-Koerper abtun.
    protectsCreatures: true,
  },
};
