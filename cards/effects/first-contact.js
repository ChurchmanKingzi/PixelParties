// ═══════════════════════════════════════════
//  CARD EFFECT: "First Contact"
//  Spell (Magic Arts Lv1, Subtyp Reaction)
//
//  „Play this card immediately when you summon a Creature which you have not summoned any copies of yet this game. Summon up to 3/2/1 copies of that Creature from your hand as
//   additional Actions, depending on the Creature's level. Then, your opponent may immediately perform an additional Action with any of their Heroes. Your turn immediately ends
//   afterwards. You cannot play this card during your first turn."
//
//  ── FENSTER ─────────────────────────────────────────────────────────────
//  Das Beschwörungsfenster (`onCreatureSummoned`, Bauform Old Couple): es öffnet für JEDE Kreatur, die aufs Feld kommt (Hand, Effekt, Platzieren). „You summon" = der Beschwörer ist der
//  Spieler der Karte. „Not summoned any copies yet this game": die Engine zählt je Spieler und Basisname (ohne [B]/[W]) mit, wie oft er die Kreatur im Spiel schon beschworen hat
//  (`ps._beschworenNamen`, gestempelt in `runHooks('onCardEnterZone')`); das Fenster reicht den Stand VOR dieser Beschwörung als `vorherKopien` durch. Jeder Weg zählt (auch „place"-Effekte,
//  Regel 15.12.2026); Umsetzen und verdeckt Gesetztes nicht. Die Kopien, die First Contact selbst beschwört, zählen danach mit — sie können die Karte also nicht noch einmal auslösen.
//
//  ── AUSLEGUNG (nicht im Text) ───────────────────────────────────────────
//  · Spielbar nur im EIGENEN Zug (Main/Action Phase): „Your turn immediately ends afterwards" und „during your first turn" meinen den eigenen Zug. Bei der Beschwörung im Gegnerzug
//    (Fun-Fun Circus Clown …) ist die Karte nicht ankettbar.
//  · „Your first turn" = der erste ECHTE eigene Zug (`echterEigenerZugIndex`, ein übersprungener Zug zählt nicht). IM PUZZLE (`engine.isPuzzle`) gilt die Sperre nicht (Spielgestalter 15.12.2026).
//  · „3/2/1 depending on the Creature's level": Level 0–1 → 3, Level 2 → 2, Level 3 und höher → 1 (wirksames Level der beschworenen Kreatur beim Beschwören).
//  · Die Karte ist nur ankettbar, wenn mindestens EINE Kopie in der Hand liegt und regulär beschworen werden kann (Zone frei, tauglicher Beschwörer); sonst bliebe nur der Nachteil
//    (Gegner-Aktion, Zugende) übrig. „Up to": vor jeder Kopie wird gefragt, jederzeit abbrechbar — auch vor der ersten.
//  · Jede Kopie ist eine GANZ NORMALE Beschwörung als Zusatzaktion (`sofortAusHandBeschwoeren`: tauglicher Held, Zone wählbar, eigene On-Summon-Effekte und -Fenster).
//
//  ── BILD (app-fx-106) ───────────────────────────────────────────────────
//  Dasselbe Höllenportal wie bei Demonic Invasion (app-fx-104): `play_first_contact` `{ phase: 'open', zone }` öffnet den Riss NEBEN der ursprünglich beschworenen Kreatur (nach der ersten Zusage, 520 ms);
//  je Kopie `{ phase: 'copy', zone, cardName }` — nach der Zonenwahl (`nachZonenwahl`): die Kopie tritt aus dem Riss, strömt in einem Bogen in ihre Support Zone und landet (`LANDUNG_MS`), erst DANN wird sie beschworen;
//  zuletzt `{ phase: 'close' }` (Riss schnurrt zusammen). Zeiten decken sich mit `app-fx-106` / `app-fx-104`.
//
//  ── DANACH (nach der Kette: `queuePostChainAction`) ─────────────────────
//  Das Kartenspiel ist in der Auflösung der Kette gesperrt; darum laufen beide Folgeschritte, sobald das Brett ruht:
//   1. Der Gegner darf SOFORT eine zusätzliche Aktion mit einem beliebigen seiner Helden ausführen (`performImmediateActionAnyHero`, abbrechbar). Bei mehreren Gegnern reihum.
//   2. Dann endet der Zug (`advanceToPhase(pi, 5)` mit `turnEndSource` — ein Karteneffekt, gegen den Zug-Ende-Immunität schützt). Gilt nur dem Zug, in dem die Karte gespielt wurde.
//  Der Nachteil greift immer — auch wenn keine Kopie beschworen wurde.
// ═══════════════════════════════════════════

const { baseCardName } = require('./_hooks');
const { eligibleSummonZones, sofortAusHandBeschwoeren } = require('./_summon-eligibility');

const CARD_NAME = 'First Contact';

// Zeiten der Animation (deckt sich mit `app-fx-106`/`app-fx-104`): Riss öffnet 520 ms, Kopie 160 ms Austritt + 360 ms Flug, Riss schließt 320 ms; +100 ms Einbau-Versatz des Clients.
const RISS_MS = 520, LANDUNG_MS = 160 + 360, ZU_MS = 320, VERSATZ_MS = 100;

/** „3/2/1 depending on the Creature's level". */
function kopienFuerLevel(level) {
  const l = Number.isFinite(level) ? level : 0;
  if (l <= 1) return 3;
  if (l === 2) return 2;
  return 1;
}

/** Das offene Fenster: beim Prüfen im Hook-Kontext der Kette, beim Auflösen im Engine-Zustand. */
function fensterVon(engine, chainCtx) {
  const ausKette = chainCtx?.hookName === 'onCreatureSummoned' ? (chainCtx.hookCtx || null) : null;
  return ausKette || engine?._summonWindow || null;
}

/** Liegt eine Kopie in der Hand, die jetzt regulär beschworen werden könnte? */
function kopieBeschwoerbar(engine, pi, name) {
  const ps = engine.gs.players[pi];
  if (!ps || !engine._rxQuelleFuer(ps, name)) return false;
  return eligibleSummonZones(engine, pi, name, { nachKontrolle: true }).length > 0;
}

module.exports = {
  isReaction: true,
  activeIn: ['hand'],

  /** Nur als Reaktion, nie proaktiv. */
  spellPlayCondition() { return false; },

  reactionCondition(gs, pi, engine, chainCtx) {
    if (chainCtx?.hookName !== 'onCreatureSummoned') return false;
    const h = chainCtx.hookCtx || null;
    if (!h || h.summonerIdx !== pi) return false;                       // „when YOU summon"
    if ((h.vorherKopien || 0) > 0) return false;                        // „not summoned any copies of yet this game"
    if (gs.activePlayer !== pi || ![2, 3, 4].includes(gs.currentPhase)) return false;   // eigener Zug (das Zugende gilt ihm)
    // „cannot play this card during your first turn" — im Puzzle (Spielgestalter 15.12.2026) aufgehoben: dort läuft nur ein Zug, die Sperre machte die Karte unspielbar.
    if (!engine.isPuzzle) {
      const nr = engine.echterEigenerZugIndex(pi, gs.turn);
      if (nr == null || nr < 2) return false;
    }
    const name = h.cardName || h.creature?.name;
    if (!name) return false;
    return kopieBeschwoerbar(engine, pi, name);
  },

  async resolve(engine, pi, _sel, _val, chain, myIndex) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    const fenster = fensterVon(engine, null);
    if (!ps || !fenster) return false;
    const name = fenster.cardName;
    const max = kopienFuerLevel(fenster.level);   // stufe-ok: wirksame Stufe der beschworenen KREATUR aus dem Beschwörungsfenster
    const zugDerKarte = gs.turn;
    const base = baseCardName(name);

    // Ort des Portals: neben der ursprünglich beschworenen Kreatur (steht sie nicht mehr, entfällt nur das Bild)
    const ursprung = fenster.creature;
    const ursprungsZone = ursprung && ursprung.zone === 'support' && Number.isInteger(ursprung.zoneSlot) && ursprung.zoneSlot >= 0
      ? { owner: engine.physicalSide ? engine.physicalSide(ursprung) : (ursprung.controller ?? ursprung.owner), heroIdx: ursprung.heroIdx, zoneSlot: ursprung.zoneSlot } : null;
    let portalOffen = false;

    // ── Bis zu `max` Kopien aus der Hand, je eine Zusatzaktion ──
    let beschworen = 0;
    try {
    for (let i = 0; i < max; i++) {
      if (gs.result || !kopieBeschwoerbar(engine, pi, name)) break;
      const ja = await engine.promptGeneric(pi, {
        type: 'confirm', title: CARD_NAME, showCard: name,
        message: `Summon a copy of ${base} from your hand as an additional Action? (${i + 1}/${max})`,
        confirmLabel: '🤝 Summon', cancelLabel: i === 0 ? 'None' : 'Stop here', cancellable: true,
      });
      if (!engine._confirmSaidYes(ja)) break;
      if (!portalOffen && ursprungsZone) {
        portalOffen = true;
        engine._broadcastEvent('play_first_contact', { phase: 'open', zone: ursprungsZone });
        await engine._delay(RISS_MS + VERSATZ_MS);
      }
      const ok = await sofortAusHandBeschwoeren(engine, pi, name, {
        source: CARD_NAME,
        // Nach der Zonenwahl strömt die Kopie aus dem Portal in ihre Zone; erst nach der Landung wird sie beschworen.
        nachZonenwahl: async (ziel) => {
          if (portalOffen) {
            engine._broadcastEvent('play_first_contact', { phase: 'copy', cardName: name, zone: { owner: ziel.owner ?? pi, heroIdx: ziel.heroIdx, zoneSlot: ziel.slotIdx } });
            await engine._delay(LANDUNG_MS + VERSATZ_MS);
          }
        },
      });
      if (!ok) break;
      beschworen++;
      await engine._delay(250);
    }
    } finally {
      if (portalOffen) {
        engine._broadcastEvent('play_first_contact', { phase: 'close' });
        await engine._delay(ZU_MS + VERSATZ_MS);
      }
    }
    engine.log('first_contact', { player: ps.username, creature: name, copies: beschworen, max });
    engine.sync();

    // ── Danach (Brett ruht): Gegner-Aktion, dann Zugende ──
    const gegner = engine.opponentsOf(pi);
    engine.queuePostChainAction(async () => {
      for (const o of gegner) {
        if (gs.result) return;
        await engine.performImmediateActionAnyHero(o, {
          title: CARD_NAME,
          mitUebernommenenAktionen: true,
          description: `${ps.username} made First Contact. You may immediately perform an additional Action with any of your Heroes — or skip.`,
          cancellable: true,
        });
      }
      engine.sync();
    });
    engine.queuePostChainAction(async () => {
      if (gs.result) return;
      if (gs.turn !== zugDerKarte || gs.activePlayer !== pi) return;   // veraltet: gilt nur dem Zug, in dem die Karte gespielt wurde
      const cur = gs.currentPhase;
      if (cur >= 2 && cur <= 4) {
        engine.log('first_contact_end_turn', { player: ps.username });
        await engine.advanceToPhase(pi, 5, { turnEndSource: { name: CARD_NAME, owner: pi } });
      }
    });
    return true;
  },

  _test: { kopienFuerLevel, RISS_MS, LANDUNG_MS, ZU_MS },
};
