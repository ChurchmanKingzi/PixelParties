// ═══════════════════════════════════════════
//  CARD EFFECT: "Tri Fecta, the Puppet Master"
//  Hero (400 HP / 60 ATK) — Puppets, PP MSIN
//  Starting Abilities: Creativity + Inventing
//
//  "No cards can be placed into this Hero's
//  Support Zones, except by its own effect or
//  the effects of "Puppet" Tokens. At the start
//  of the game, before drawing your starting
//  hand, place 1 "Destructive Puppet Shishi",
//  "Creative Puppet Brammi" and "Preserving
//  Puppet Vinny" Token into this Hero's Support
//  Zones. This Hero and Tokens in its Support
//  Zones share 1 HP pool. When this Hero has no
//  Tokens in its Support Zones, it is
//  immediately defeated. These effects cannot
//  be negated."
//
//  Umsetzung (v704)
//  ────────────────
//  • Startsatz ueber `onBeforeHandDraw` (Bill-
//    Muster) — idempotent, fuellt nur LEERE
//    Slots 0..2; `onGameStart` als Rueckfall
//    fuer Pfade ohne Hand-Draw-Hook (Puzzle).
//    Vorplatzierte Tokens im Puzzle-Editor
//    bleiben unangetastet.
//  • Zonensperre ueber den Engine-Vertrag
//    `supportZonesLocked` (Gate in doPlayCreature,
//    summonCreatureWithHooks, actionPlaceCreature,
//    actionMoveCard, getFreeSupportZones).
//  • HP-Pool: die TOKENS tragen `sharesHpWithHero`
//    — Schaden/Heilung an ein Token landet auf
//    diesem Helden (Engine, processCreatureDamage-
//    Batch / actionHealCreature).
//  • „no Tokens → defeated" im `onCardLeaveZone`
//    (feuert VOR dem Splice → abgehende Instanz
//    wird ausgeschlossen); Rueckfall zusaetzlich
//    im eigenen `onTurnStart`, falls ein Token
//    ohne Zonen-Hook verschwindet.
//  • „cannot be negated": `bypassStatusFilter`
//    (Hooks laufen auch Negated/Stunned/Frozen)
//    + `cannotBeNegated`.
//  • Hat nur 3 Support Zones — Inselzonen
//    (Flying Island) waeren per Sperre ohnehin
//    unerreichbar.
// ═══════════════════════════════════════════

const {
  TRI_FECTA, TRI_AD, FECTA_SET, isPuppetToken, triAdHoptFree,
  puppetTokensInColumn, checkPuppetHeroDefeat, puppetSupportZonesLocked,
  placePuppetToken, raeumePuppets,
  PUPPET_HERO_GUARDS, purgeAlleVerwaisten,
} = require('./_puppets-shared');

async function placeStartingSet(ctx, via) {
  const engine = ctx._engine;
  const pi = ctx.cardHeroOwner ?? ctx.cardOwner;   // Spalte = Brettseite
  const hi = ctx.cardHeroIdx;
  const ps = engine.gs.players[pi];
  const hero = ps?.heroes?.[hi];
  // Eigener Name ODER gewonnener Effekt (Night, the Herald of Chess nimmt Tri Fecta auf, ohne den Namen anzunehmen).
  if (!hero?.name || hero.hp <= 0 || !(hero.name === TRI_FECTA || (hero.gainedEffectNames || []).includes(TRI_FECTA))) return;
  if (!ps.supportZones[hi]) ps.supportZones[hi] = [[], [], []];
  // Idempotent: bereits liegende Puppets (zweiter Hook-Pfad, Puzzle-
  // Vorplatzierung) werden nicht ueberschrieben.
  if (hero._puppetSatz || puppetTokensInColumn(engine, pi, hi).length > 0) return;   // ein Satz je Hero: verlorene Puppets kommen nicht wieder
  hero._puppetSatz = true;
  let placed = 0;
  for (let slot = 0; slot < FECTA_SET.length; slot++) {
    const zone = ps.supportZones[hi][slot] || [];
    if (zone.length > 0) continue;
    const res = await placePuppetToken(engine, pi, hi, FECTA_SET[slot], slot, { source: TRI_FECTA });
    if (res?.inst) placed++;
    else if (res) placed++;
  }
  engine.log('tri_fecta_starting_set', { player: ps.username, placed, via });
  engine.sync();
}

module.exports = {
  activeIn: ['hero'],
  // „These effects cannot be negated."
  cannotBeNegated: true,
  bypassStatusFilter: true,
  // v708: Luck-Umleitung und Preserve-Negation haengen am HELDEN — die
  // Counter sind jederzeit einloesbar, auch ohne Laki/Vinny (Al 3.9.).
  boardGuards: PUPPET_HERO_GUARDS,
  waechterAmZaehler: true,   // gefragt wird je Spieler über die Counter (`engine._zaehlerWaechter`)

  /** Engine-Vertrag v704: Zonensperre dieser Spalte. */
  supportZonesLocked(engine, pi, heroIdx, opts) {
    return puppetSupportZonesLocked(engine, pi, heroIdx, opts);
  },

  /**
   * Bereitschaft fuer Tri Ad (Dajan-Muster, bei jedem sync): Tri Ad wird
   * ueber die Ascension-Bedienung aufgelegt — der Client zeigt den Drop
   * nur, wenn `ascensionReady`/`ascensionTargets` gesetzt sind. Frei,
   * solange das gemeinsame HOPT (Auflegen/Zuruecknehmen) unverbraucht ist.
   */
  // Als Vorgabe 29.9.: `pi` = Spalte, HOPT beim `kontrolleur` („You may once per turn").
  refreshAscensionReadiness(engine, pi, heroIdx, kontrolleur) {
    const gs = engine.gs;
    const hero = gs.players[pi]?.heroes?.[heroIdx];
    if (!hero || hero.name !== TRI_FECTA) return;
    if (hero.hp > 0 && triAdHoptFree(gs, kontrolleur ?? pi)) {
      hero.ascensionReady   = true;
      hero.ascensionTarget  = TRI_AD;
      hero.ascensionTargets = [TRI_AD];
    } else {
      delete hero.ascensionReady;
      delete hero.ascensionTarget;
      delete hero.ascensionTargets;
    }
  },

  /** True Form legt Tri Fecta auf einen anderen Hero: den Startsatz holt `startTeilNachholen` in die freien Zonen; ist keine frei, ist er ohne Tokens sofort besiegt. */
  onPlainFormPlaced: async (engine, pi, heroIdx, hs) => {
    await checkPuppetHeroDefeat(engine, hs ?? pi, heroIdx, { name: TRI_FECTA, owner: pi, heroIdx, heroOwner: hs ?? pi });
  },

  hooks: {
    /** Wiederbelebt ohne Tokens (Golden Ankh …): sofort wieder besiegt. */
    onHeroRevive: async (ctx) => {
      if (ctx.hero !== ctx.attachedHero) return;
      await checkPuppetHeroDefeat(ctx._engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx,
        { name: TRI_FECTA, owner: ctx.cardOwner, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner ?? ctx.cardOwner });
    },
    onBeforeHandDraw: async (ctx) => { await placeStartingSet(ctx, 'beforeHandDraw'); },
    onGameStart:      async (ctx) => { await placeStartingSet(ctx, 'gameStart'); },

    /** Die Gestalt „Tri Fecta" endet (True Form entfernt, ??? verwandelt sich zurück): die Puppets sind an sie gebunden und verlassen das Brett. Unter einer Form ÜBER ihm bleiben sie liegen. */
    onIdentityLost: async (ctx) => {
      if (ctx.grund === 'formAufgelegt') return;
      await raeumePuppets(ctx._engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx);
    },

    /** Token verlaesst die Spalte → ohne verbleibende Tokens besiegt. */
    onCardLeaveZone: async (ctx) => {
      const engine = ctx._engine;
      // `ctx.card` ist hier der HELD (Listener) — die abgehende Karte
      // steht in `ctx.leavingCard` (actionMoveCard-Form).
      const card = ctx.leavingCard;
      if (!card || ctx.fromZone !== 'support') return;
      // Styx 28.9.: Spalte = Brettseite des Helden, nicht Kontrolleur.
      const feld = ctx.cardHeroOwner ?? ctx.cardOwner;
      if (ctx.fromOwner !== feld || ctx.fromHeroIdx !== ctx.cardHeroIdx) return;
      if (!isPuppetToken(card.name)) return;
      await checkPuppetHeroDefeat(engine, feld, ctx.cardHeroIdx,
        { name: TRI_FECTA, owner: ctx.cardOwner, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner ?? ctx.cardOwner }, card.id);   // Als Befund 29.9.: Brettseite des Helden
    },

    /** Rueckfall: Zustand ohne Tokens, den kein Zonen-Hook gemeldet hat. */
    /** Ohne Tri Fecta/Tri Ad verschwinden alle Luck/Preserve Counter (Al 3.9.). */
    onHeroKO: async (ctx) => {
      const dead = ctx.hero;
      // Styx 28.9.: der Held selbst (Objektvergleich statt Kontrolleur-Spalte).
      if (!dead || dead !== (ctx.attachedHero ?? ctx._engine.gs.players[ctx.cardHeroOwner ?? ctx.cardOwner]?.heroes?.[ctx.cardHeroIdx])) return;
      purgeAlleVerwaisten(ctx._engine);
    },
    onTurnStart: async (ctx) => {
      await checkPuppetHeroDefeat(ctx._engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx,   // Styx 28.9.: Brettseite
        { name: TRI_FECTA, owner: ctx.cardOwner, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner ?? ctx.cardOwner });   // Als Befund 29.9.: Brettseite des Helden
    },
  },
};
