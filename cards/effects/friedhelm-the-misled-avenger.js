// ═══════════════════════════════════════════
//  HERO EFFECT: "Friedhelm, the Misled Avenger"
//
//  „You may spend your Action to use an Attack or Spell from your deck
//   with this Hero as if you played it from your hand. This Hero can
//   never perform more than 1 Action per turn."
//   (Kartentext gegenueber der Vorlage geaendert: der Einzelziel-Zusatz
//   „but if you do, that Attack or Spell cannot affect more than 1 target"
//   entfaellt; `data/cards.json` traegt den neuen Text.)
//
//  ZWEI TEILE (der fruehere dritte, „EIN ZIEL", ist weggefallen)
//
//   • AUS DEM DECK SPIELEN. Es gibt im Bestand keine zweite Karte, die
//     das tut — der Weg ist deshalb aus vorhandenen Stuecken gebaut:
//       1. Galerie ueber die Attacks und Spells im eigenen Deck, die
//          dieser Held ueberhaupt spielen koennte (Schul- und
//          Stufenpruefung wie beim Handspiel — sonst bietet die Karte
//          Zuege an, die der Server danach ablehnt).
//       2. `_castSpellImmediately(..., { fromZone: 'deck', pool,
//          poolIndex })` — dieselbe Bruecke, die die Sofortaktion
//          benutzt, nur direkt. Sie kann das Deck als Quelle von Haus
//          aus; die Karte wandert also NICHT erst auf die Hand.
//     Damit landet der Spieler sofort in der Zielwahl der Karte, statt
//     in einem zweiten Dialog, in dem er sie noch einmal ausspielen
//     muesste (Als Vorgabe 12.9.). Die Zielwahl ist NICHT abbrechbar —
//     `zwangBeginnen` (v741).
//
//   • EINE AKTION JE ZUG — ZUSATZAKTIONEN ZAEHLEN MIT. `hero._maxActionsPerTurn = 1`
//     beim Spielbeginn — vorhandener Engine-Vertrag (wie Sol Rym, the Thunder
//     Djinn), den die Engine an mehreren Stellen liest (Aktivierungslisten,
//     Spielbarkeit, Sofortaktionen). „1 Action per turn" schliesst ausdruecklich
//     ZUSATZAKTIONEN ein (Quick Attack, Aggressive Town Guard, Coffee, …): jede
//     Aktion dieses Helden — regulaer, zusaetzlich oder inhaerent, von der Hand,
//     per Zusatzaktions-Abfrage oder ueber seinen eigenen Effekt — verbraucht die
//     eine Aktion. Dafuer lauscht er auf `onAnyActionResolved` (feuert JEDER
//     Aktionsweg; Waechter `check-action-hook`) und setzt `_actionsThisTurn` auf
//     mindestens 1; danach sperrt der Vertrag ihn fuer alles Weitere (Spielen,
//     Zusatzaktionen, Heldeneffekt).
//
//  AKTIONSKOSTEN: `heroEffectActionCost: true` — „spend your Action"
//  steht ausdruecklich da (★-Regel 7.9.). Die anschliessende
//  Sofortaktion ist die Karte, die damit bezahlt wurde, kein Zusatz.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { deckAusgangGesperrt } = require('./_pfad-shared');

const CARD_NAME = 'Friedhelm, the Misled Avenger';
const { hatEffekt } = require('./_gained-effects-shared');   // eigener Name ODER gewonnener Effekt (Night, Pseudonia …)

/** Attacks und Spells im Deck, die DIESER Held spielen koennte. */
function spielbareDeckkarten(engine, pi, heroIdx, feld = pi) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (deckAusgangGesperrt(engine, pi)) return [];   // Knight of Kings [B]
  const db = engine._getCardDB();
  const gesehen = new Set();
  const out = [];
  // Dieselben inhaerenten Sperren wie beim Handspiel (spellPlayCondition, Einmal-pro-Spiel, Attack/Spell-Sperren,
  // Pflichtziel): „as if you played it from your hand" heisst auch, dass unspielbare Karten unspielbar BLEIBEN
  // (End of the Future: nur die selbst aufgedeckte Kopie auf der Hand).
  const gesperrt = new Set(engine.getBlockedSpells(pi, ps?.mainDeck || []));
  for (const name of (ps?.mainDeck || [])) {
    if (gesehen.has(name)) continue;
    gesehen.add(name);
    const cd = db[name];
    if (!cd) continue;
    if (cd.cardType !== 'Attack' && cd.cardType !== 'Spell') continue;
    if (gesperrt.has(name)) continue;
    // Als Fix (Al 27.10.): „as if you played it from your hand" gilt auch fuers Area-Limit — ohne Platz in der Area Zone (Limit 1, Spatial Crevice 3 VERSCHIEDENE) bzw. als Dublette ist eine Area
    // aus dem Deck nicht waehlbar (der Sofort-Guss raeumt nichts ab).
    if (engine.areaKarteGesperrt(cd, pi, { kapazitaet: true })) continue;
    const skript = loadCardEffect(name);
    // Karten mit Pro-Kopie-Gate (canPlayFromHandIdx) sind nur von der Hand spielbar.
    if (typeof skript?.canPlayFromHandIdx === 'function') continue;
    // Karten, die aus der Hand nichts bewirken (`neverPlayable`: Reaction-/Coolness-Karten, Startblatt-Zauber wie
    // Grasp the Future) lassen sich auch aus dem Deck nicht „spielen".
    if (skript?.neverPlayable) continue;
    // Z6 (H02-14): "as if you played it from your hand" in der Action Phase - Surprises (nur Main Phase) und Reaction-Spells ohne
    // `proactivePlay` sind aus der Hand dort nicht spielbar, und das Helden-Tor der Karte (`canPlayWithHero`, z. B. Waffe noetig) gilt auch.
    const unterarten = (cd.subtype || '').toLowerCase().split('/').map(t => t.trim());
    if (unterarten.includes('surprise')) continue;
    if (unterarten.includes('reaction') && !skript?.proactivePlay) continue;
    if (typeof skript?.canPlayWithHero === 'function') {
      try { if (!skript.canPlayWithHero(gs, pi, heroIdx, cd, engine)) continue; } catch { /* kaputtes Tor sperrt nicht */ }
    }
    // Schul- und Stufenpruefung wie beim Handspiel. Ohne sie bietet die
    // Karte Zuege an, die `validateActionPlay` danach ablehnt — und die
    // Karte waere aus dem Deck heraus und die Aktion weg.
    // `heroMeetsLevelReq` ist die Stelle, die auch
    // `getHeroPlayableCards` benutzt (mit levelOverrideCards,
    // bypassLevelReq, Performance und Wisdom). NICHT selbst nachbauen.
    // Als Vorgabe 29.9.: geliehener Friedhelm — Stufe am Helden (`feld`),
    // Ermaessigungen beim Kontrolleur (wie der Charme-Zweig).
    if (!engine.heroMeetsLevelReq(feld, heroIdx, cd, { ohneHandkopie: true, ...(feld !== pi ? { levelSourcePi: pi } : {}) })) continue;
    // ★ 14.12.2026 („Prüf einmal alle separaten Spellcasting-Wege!"): „as if you played it from your hand" — auch die Sperren, die `getBlockedSpells` nicht kennt: Rioting Village
    // („no more than 1 Attack per turn"), Knife Throw, Divine Gift of Creation, Silence/Eraser Beam, Thalia, Nasty Prank, Nulled/Silenced, `canPlayCard` (Kogarasu, Mirjam) …
    // Ohne Aktions-Tore: die Aktion ist mit der Aktivierung schon bezahlt.
    if (!engine.effektGussErlaubt(pi, heroIdx, name, { heroOwner: feld })) continue;
    // ★ GALERIE-EINTRAEGE SIND OBJEKTE (Als Befund 12.9.) ────────────
    // `promptCardGallery` erwartet `[{ name, source?, … }]`, keine
    // nackten Strings. Mit Strings oeffnet sich die Galerie und bleibt
    // LEER — die Karte sah aus, als faende sie nichts im Deck, obwohl
    // die Kandidatenliste voll war. Rueckgabe ist `{ cardName }`.
    out.push({ name, source: 'deck' });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));   // nie in Deckreihenfolge zeigen (nach einem Abbruch wird nicht gemischt)
}

/**
 * Der Aktivierungsweg hat die Action beim Aufruf von `onHeroEffect` schon verbucht — genau die, mit der die Deckkarte bezahlt wird. Karten, die nach einer offenen Action oder der ersten
 * Action des Zuges fragen (Pillar of Light, At the Source of the Light, Mission of the Light Brigade), sehen darum den Stand DAVOR — denselben, den `canActivateHeroEffect` gefragt hat.
 */
function vorDerAktion(ctx, fn) {
  const ps = ctx._engine.gs.players[ctx.cardOwner];
  if (!ctx._aktionGebucht || !ps) return fn();
  const phase = ps._actionsPlayedThisPhase, helden = ps.heroesActedThisTurn;
  ps._actionsPlayedThisPhase = Math.max(0, (phase || 0) - 1);
  ps.heroesActedThisTurn = (helden || []).filter(h => h !== ctx.cardHeroIdx);
  try { return fn(); }
  finally { ps._actionsPlayedThisPhase = phase; ps.heroesActedThisTurn = helden; }
}

module.exports = {
  activeIn: ['hero'],
  heroEffect: true,

  // „spend your Action" — ausdruecklich im Text.
  heroEffectActionCost: true,
  aktionIstDieKarte: true,   // die Aktion IST die gewirkte Deckkarte, kein Rahmen darum (`engine.laeuftAktion`): The Final Trial aus dem Deck bleibt die erste Aktion

  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    // Als Vorgabe 29.9.: ein uebernommener Friedhelm wirkt auf seiner
    // Brettseite (`_castSpellImmediately` mit `heroOwner`), Deck = Kontrolleur.
    const feld = ctx.cardHeroOwner ?? pi;
    const hero = ctx.attachedHero ?? engine?.gs?.players?.[feld]?.heroes?.[ctx.cardHeroIdx];
    if (!hero?.name || hero.hp <= 0) return false;
    // Die Aktionsgrenze der Karte selbst: hat er schon gehandelt, ist
    // Schluss. Die Engine prueft das auch, aber ein toter Knopf ist
    // besser als eine abgelehnte Aktivierung.
    if (hero._maxActionsPerTurn && (hero._actionsThisTurn || 0) >= hero._maxActionsPerTurn) return false;
    return spielbareDeckkarten(engine, pi, ctx.cardHeroIdx, feld).length > 0;
  },

  cpuShouldUseHeroEffect(engine, pi) {
    const hi = (engine?.gs?.players?.[pi]?.heroes || []).findIndex(h => hatEffekt(h, CARD_NAME));
    if (hi < 0) return false;
    const hero = engine.gs.players[pi].heroes[hi];
    if (hero.hp <= 0) return false;
    if (hero._maxActionsPerTurn && (hero._actionsThisTurn || 0) >= hero._maxActionsPerTurn) return false;
    return spielbareDeckkarten(engine, pi, hi).length > 0;
  },

  cpuMeta: {
    // Verbraucht die Aktion des Zuges und spielt dafuer eine Karte aus
    // dem Deck — fuer die Aktionsplanung ein Aktionszug.
    usesAction: true,
    // Fester CPU-Bonus fuer Effekte, die Aktionen herausschummeln (Als Auftrag 5.10., `_cpu.js`).
    cheatsActions: true,
  },

  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic') return undefined;
    const quelle = payload?.source || payload?.title;
    if (quelle !== CARD_NAME) return undefined;
    if (payload?.type !== 'cardGallery') return undefined;
    // Erste spielbare Karte — die Reihenfolge kommt aus dem Deck, eine
    // Bewertung einzelner Attacks/Spells gehoert in die Deckprofile,
    // nicht hierher.
    const karten = payload.cards || [];
    if (karten.length === 0) return undefined;
    // Eintraege sind Objekte `{ name, … }` — nicht der Eintrag selbst.
    return { cardName: karten[0]?.name ?? karten[0] };
  },

  hooks: {
    // „1 Action per turn" schliesst ZUSATZAKTIONEN ein: jede aufgeloeste Aktion DIESES Helden verbraucht die eine
    // Aktion — auch eine zusaetzliche/inhaerente von der Hand oder ueber seinen Effekt. Danach sperrt der
    // `_maxActionsPerTurn`-Vertrag ihn fuer alles Weitere.
    onAnyActionResolved: (ctx) => {
      const engine = ctx._engine;
      const feld = ctx.cardHeroOwner ?? ctx.cardOwner;
      const hero = engine?.gs?.players?.[feld]?.heroes?.[ctx.cardHeroIdx];
      if (!hero?.name) return;
      // „This Hero": Brettseite + Platz — übernommen ist der eigene Hero des Kontrolleurs auf demselben Platz nicht er.
      if (ctx.heroIdx !== ctx.cardHeroIdx || (ctx.heroOwner ?? ctx.playerIdx) !== feld) return;
      if (!hero._maxActionsPerTurn) hero._maxActionsPerTurn = 1;
      hero._actionsThisTurn = Math.max(hero._actionsThisTurn || 0, 1);
    },
    // Auch eine Reaction ist seine eine Action (Spielgestalter 31.12.2026), auch negiert.
    onReactionResolved: (ctx) => module.exports.hooks.onAnyActionResolved(ctx),
    onActionPrevented: (ctx) => { if (ctx.isReaction) module.exports.hooks.onAnyActionResolved(ctx); },
    // Beschwörungen „as an additional Action", die nur diesen Haken melden (Necromancy), zählen genauso.
    onAdditionalActionUsed: (ctx) => module.exports.hooks.onAnyActionResolved(ctx),

    // „can never perform more than 1 Action per turn" — vorhandener
    // Engine-Vertrag, gesetzt wie bei Sol Rym.
    onGameStart: (ctx) => {
      const hero = ctx._engine?.gs?.players?.[ctx.cardOriginalOwner]?.heroes?.[ctx.cardHeroIdx];
      if (hero) hero._maxActionsPerTurn = 1;
    },
    // Geliehen (??? the Shapeshifter): die Aktionsgrenze geht mit der Gestalt
    // (H02-heroes-19).
    onIdentityLost: (ctx) => {
      const hero = ctx._engine?.gs?.players?.[ctx.cardOriginalOwner]?.heroes?.[ctx.cardHeroIdx];
      if (hero?._maxActionsPerTurn === 1) delete hero._maxActionsPerTurn;
    },
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps = gs.players[pi];
    if (!ps) return false;
    const feld = ctx.cardHeroOwner ?? pi;   // Als Vorgabe 29.9.: Brettseite des Helden

    const kandidaten = vorDerAktion(ctx, () => spielbareDeckkarten(engine, pi, heroIdx, feld));
    if (kandidaten.length === 0) return false;

    // Die Galerie haengt am ctx (`_createContext`), nicht an der Engine.
    const wahl = await engine._mitSpellAuswahl(() => ctx.promptCardGallery(kandidaten, {   // W48a: Zeitfenster der Spell-Auswahl (keine Surprise aktivierbar)
      title: CARD_NAME,
      source: CARD_NAME,
      description: 'Choose an Attack or Spell from your deck to use with this Hero.',
      confirmLabel: '⚔️ Use it!',
      cancellable: true,
    }));
    const name = wahl?.cardName || (typeof wahl === 'string' ? wahl : null);
    if (!name || !kandidaten.some(k => k.name === name)) return false;

    // ── DIREKT AUFLOESEN, KEIN UMWEG UEBER DIE HAND ──────────────────
    // `_castSpellImmediately` ist die Bruecke, die auch die Sofortaktion
    // benutzt — und sie kann `fromZone: 'deck'` von Haus aus. Die Karte
    // wandert also gar nicht erst auf die Hand, und der Spieler landet
    // sofort in der Zielwahl der Karte statt in einem zweiten Dialog,
    // in dem er sie noch einmal ausspielen muesste (Als Vorgabe 12.9.).
    if (!(ps.mainDeck || []).includes(name)) return false;
    engine.shuffleDeck(pi, 'main');   // nach dem Durchsuchen mischen (vor dem Guss: der Spell selbst kann ziehen)
    const poolIndex = ps.mainDeck.indexOf(name);

    // ★ AUFTRITT DER GESPIELTEN KARTE (Als Vorgabe 12.9.) ────────────
    // Beide Spieler sollen sehen, WAS aus dem Deck kommt — der
    // Standard-Auftritt links vom Battlefield. `deck_search_add` weiter
    // unten in der Bruecke ist etwas anderes: eine Suchanzeige, kein
    // Auftritt.
    // Der Zeitpunkt ist hier zulaessig, obwohl die Regel „erst nach dem
    // Commit" lautet: die Galerie-Wahl IST der Commit — die folgende
    // Zielwahl ist nicht abbrechbar (`zwangBeginnen` unten).
    await engine.showTriggeredEffect(name, { playerIdx: pi });

    // Die Zielwahl ist NICHT abbrechbar: die Aktion ist bezahlt und die Karte verlaesst das Deck.
    engine.zwangBeginnen(pi);
    const _bezahltVorher = engine._aktionBezahlt;
    engine._aktionBezahlt = ctx._aktionGebucht ? { pi, heroIdx } : null;
    try {
      const r = await engine._castSpellImmediately(pi, heroIdx, name, {
        fromZone: 'deck',
        pool: ps.mainDeck,
        poolIndex,
        by: CARD_NAME, wieAusHand: true,   // „as if you played it from your hand": The Master's Plan, Lunar Eclipse … dürfen antworten (Spielgestalter 23.12.2026)
        ...(feld !== pi ? { heroOwner: feld } : {}),   // Als Vorgabe 29.9.
      });
      if (r?.cancelled) return false;
    } finally {
      engine._aktionBezahlt = _bezahltVorher;
      engine.zwangBeenden();
    }

    engine.log('friedhelm_deck_play', { player: ps.username, card: name });
    engine.sync();
    return true;
  },
};
