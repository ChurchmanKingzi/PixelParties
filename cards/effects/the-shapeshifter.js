// ═══════════════════════════════════════════
//  CARD EFFECT: "???, the Shapeshifter"
//  Hero — 450 HP / 40 ATK, Infiltration ×2
//
//  "You may once per turn equip a Hero with a different name from all
//   Heroes you control from your hand, deck or discard pile to this
//   Hero. This Hero gains the effects and name of the Hero equipped to
//   it this way. At the end of your opponent's turn, send all Heroes
//   equipped this way to the discard pile. Heroes equipped this way
//   count as Equipment Artifacts. This Hero can only be equipped with
//   each Hero once per game."
//
//  ── ALS RULINGS (28.8.), BINDEND ───────────────────────────────────
//  ① NUR Name und Effekt werden ersetzt. HP, ATK und die beiden
//     Infiltration-Abilities bleiben die des Shapeshifters — er hat
//     dauerhaft Infiltration 2, in welcher Gestalt auch immer.
//  ② Sein EIGENER Effekt (anlegen und imitieren) ist waehrend der
//     Verwandlung WEG. Nur die Einschraenkung „am Ende der
//     Gegnerrunde faellt es ab" bleibt bestehen — sie ist „lingering".
//  ③ Nur BASIS-Helden (`cardType === 'Hero'`), keine Ascended Heroes.
//     Und „different name from all Heroes you control" vergleicht den
//     AKTUELLEN Namen: zwei Shapeshifter koennen nicht gleichzeitig
//     dieselbe Gestalt tragen.
//  ④ Der angelegte Held belegt eine Support Zone des Shapeshifters.
//     Sind alle drei voll, ist der Effekt nicht aktivierbar.
//  ⑤ „Once per game with each Hero" gilt pro NAME.
//
//  ── WARUM UMBENENNEN STATT OVERLAY ────────────────────────────────
//  Copy Device (v573) legt eine geliehene Identitaet als
//  `_effectOverride` auf die Traegerkarte, weil ein Umbenennen dort
//  verlangt haette, am Zugende die richtige Kopie im Namens-Stapel
//  wiederzufinden. Bei einem HELDEN gibt es dieses Problem nicht: der
//  Slot ist der Anker. Und `performAscension` benennt einen Helden
//  laengst im laufenden Spiel um (`hero.name` + `inst.name` +
//  `inst.script = null`) — das ist das Hausmuster fuer „ein Held wird
//  zu einer anderen Karte".
//
//  Der Gewinn ist gross: `loadCardEffect(hero.name)` loest von selbst
//  den fremden Effekt auf. Damit fallen Ruling ② und ③ ohne eine
//  einzige Sonderabfrage richtig aus — der eigene Effekt ist weg, weil
//  das Skript ein anderes ist, und „aktueller Name" ist schlicht
//  `hero.name`. Bei Copy Device musste JEDE namensbasierte Aufloesung
//  einzeln nachgezogen werden; hier ist es keine.
//
//  ── UND WARUM DIE RUECKNAHME TROTZDEM DRAUSSEN LIEGT ──────────────
//  Genau deshalb aber kann die Rueckverwandlung NICHT in einem eigenen
//  `onTurnEnd` dieser Karte stehen: nach dem Umbenennen laeuft das
//  Skript der FREMDEN Karte, und ein eigener Hook waere nie erreicht —
//  die Gestalt bliebe fuer immer haengen. Dieselbe Falle wie bei Copy
//  Device, nur aus anderer Richtung. Deshalb der Engine-Sweep
//  `_expireBorrowedIdentities` und der Vertrag `onIdentityExpire`.
//
//  Weil der Sweep die Rueckgabe ueber `loadCardEffect(inst.name)`
//  sucht — und der Name gerade der fremde ist —, traegt die
//  Heldeninstanz zusaetzlich `_identityCleanupCard`, das auf DIESE
//  Karte zeigt.
// ═══════════════════════════════════════════

const { hasCardType, baseCardName } = require('./_hooks');
const { ablageAusgangGesperrt, deckAusgangGesperrt } = require('./_pfad-shared');

const { loadCardEffect } = require('./_loader');

const CARD_NAME = '???, the Shapeshifter';
const ASCENDED_FORM = '???, the Throne Robber';

/**
 * Zugnummer, an deren Ende die Gestalt abfaellt.
 *
 * Kartentext: „At the end of your opponent's turn". `gs.turn` zaehlt
 * JE SPIELERZUG hoch — die naechste Nummer ist also der gegnerische.
 *
 * (Hier stand vom 28.8. bis zum Abschluss der Puzzle-Tests ein
 * Schalter `TEST_ABLAUF_AM_EIGENEN_ZUGENDE`, weil im Puzzle Mode kein
 * gegnerischer Zug zustande kommt. Al hat ihn freigegeben; er ist
 * entfernt.)
 */
function ablaufZug(gs) {
  return gs.turn + 1;
}

// ─── HELPERS ─────────────────────────────

/**
 * Namen aller Helden, die der Spieler gerade kontrolliert — in ihrer
 * AKTUELLEN Gestalt (Ruling ③). Tote Helden zaehlen mit: ihr Slot ist
 * belegt und ihr Name damit vergeben.
 */
function aktuelleHeldennamen(engine, pi) {
  // Kontrolle statt Seite (Styx 28.9.): beide Spalten, nur kontrollierte.
  const namen = new Set();
  for (const { hero: h } of engine.heroesControlledBy(pi)) {
    if (h?.name) namen.add(baseCardName(h.name));   // Kasperov [B]/[W]: der Zusatz gehört nicht zum Namen
  }
  return namen;
}

/** Freie Basis-Support-Zonen dieses Helden (keine Island-Zonen). */
function freieZonen(ps, heroIdx) {
  const zonen = [];
  const sup = ps.supportZones[heroIdx] || [];
  for (let s = 0; s < require('./_hooks').grundZonen(ps, heroIdx); s++) {
    if ((sup[s] || []).length === 0) {
      zonen.push({ heroIdx, slotIdx: s, label: `Support ${s + 1}` });
    }
  }
  return zonen;
}

/**
 * Schon benutzte Gestalten dieses Shapeshifters (Ruling ⑤, pro Name).
 * Liegt auf dem HELDENOBJEKT, nicht auf der Instanz: das Objekt
 * ueberlebt Tod und Wiederbelebung, und der Slot ist der Anker.
 *
 * Zugleich der Zaehler, den „???, the Throne Robber" spaeter braucht
 * („transformed into 3 or more different Heroes this game") — die
 * Liste ist entdoppelt, ihre Laenge IST die Zahl.
 */
function benutzteGestalten(hero) {
  if (!Array.isArray(hero._shapeshiftUsed)) hero._shapeshiftUsed = [];
  return hero._shapeshiftUsed;
}

/** Der aufgedruckte Name — waehrend der Verwandlung steht er hier. */
function grundname(hero) {
  return hero._shapeshiftBase || hero.name;
}

/**
 * Alle waehlbaren Gestalten aus Hand, Deck und Ablage.
 * Boomerang („cannot … equip any Artifacts") sperrt sie: „Heroes equipped this way count as Equipment Artifacts" (Entscheidung 242, Spielgestalter 26.12.2026).
 * Rueckgabe im Galerie-Format `{ name, source }` — die Quellen-Badges
 * HAND / DECK / DISCARD kann der Client bereits darstellen.
 * Styx 28.9.: `pi` = Kontrolleur (Quellen, „Heroes you control"),
 * `hero` = der Shapeshifter selbst als Objekt (liegt ggf. beim Gegner).
 */
function waehlbareGestalten(engine, pi, hero) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps) return [];
  if (!hero) return [];
  if (engine.artifactAnlegenGesperrt(pi)) return [];   // „Heroes equipped this way count as Equipment Artifacts": nicht nach Boomerang (Entscheidungen 169, 242)
  const cardDB = engine._getCardDB();
  const vergeben = aktuelleHeldennamen(engine, pi);
  const schonBenutzt = new Set(benutzteGestalten(hero).map(baseCardName));

  const zulaessig = (name) => {
    const cd = cardDB[name];
    if (!cd) return false;
    // Ruling ③: NUR Basis-Helden. `hasCardType` wuerde bei
    // „Ascended Hero" ebenfalls auf „Hero" anschlagen, deshalb der
    // strikte Vergleich statt des Helfers.
    if (cd.cardType !== 'Hero' || engine.namenGesperrt(pi, name)) return false;
    if (vergeben.has(baseCardName(name))) return false;
    if (schonBenutzt.has(baseCardName(name))) return false;
    return true;
  };

  const raus = [];
  const gesehen = new Set();
  const sammle = (liste, quelle) => {
    for (const name of (liste || [])) {
      const schluessel = `${name}|${quelle}`;
      if (gesehen.has(schluessel)) continue;
      if (!zulaessig(name)) continue;
      gesehen.add(schluessel);
      raus.push({ name, source: quelle });
    }
  };
  sammle((ps.hand || []).filter(n => !engine.handEinsatzGesperrt(pi, n)), 'hand');
  // Spielgestalter-Entscheidung 18.11.2026 (ein gesperrter Weg ist nicht wählbar, `_pfad-shared.js`): „from your hand, deck or discard pile" — Deck unter Knight of Kings [B], Ablage unter der
  // Stab-Sperre (Staff of the Teleporter) / Knight of Kings [B] sind als Quelle zu (früher angeboten, die Entnahme scheiterte danach und die Verwandlung blieb aus).
  if (!deckAusgangGesperrt(engine, pi)) sammle(ps.mainDeck, 'deck');
  if (!ablageAusgangGesperrt(engine, pi)) sammle(ps.discardPile, 'discard');
  return raus;
}

/**
 * Die Heldeninstanz dieses Slots (Traeger der Identitaet). `pi` = Brettseite.
 * Waehrend der Aktivierung eines UEBERNOMMENEN Helden traegt die Instanz den
 * Kontrolleur als `owner` und die Brettseite als `heroOwner`
 * (`resolveHeroEffectActivation`) — sonst fand die Suche sie nicht, der
 * Ablaufstempel (H01-heroes-12) blieb aus.
 */
function heldeninstanz(engine, pi, heroIdx) {
  const slot = engine.cardInstances.filter(c => c.zone === 'hero' && c.heroIdx === heroIdx);
  return slot.find(c => c.heroOwner === pi)
    || slot.find(c => c.owner === pi && c.heroOwner == null) || null;
}

/**
 * Zurueck in die eigene Gestalt. Nimmt NUR den Namen zurueck; das
 * Ablegen der angelegten Helden macht der Aufrufer, weil es je nach
 * Anlass anders aussieht.
 *
 * Bewusst tolerant: laeuft auch, wenn der Held inzwischen tot ist oder
 * der Slot geleert wurde. Ein Slot mit fremdem Namen waere der
 * schlimmere Zustand — dieselbe Haltung wie im Engine-Sweep, der seine
 * Zaehler in JEDEM Fall abraeumt.
 */
function rueckverwandeln(engine, pi, heroIdx) {
  const hero = engine.gs.players[pi]?.heroes?.[heroIdx];
  const inst = heldeninstanz(engine, pi, heroIdx);
  const basis = hero ? grundname(hero) : CARD_NAME;
  if (hero && hero._shapeshiftBase) {
    const _alt = hero.name;
    hero.name = basis;
    require('./_pythia-shared').heldUmbenannt(engine, hero, _alt);
    delete hero._shapeshiftBase;
  }
  if (inst) {
    inst.name = basis;
    // Der Cache MUSS mit — `performAscension` kommentiert genau das:
    // ohne `script = null` feuern die Hooks der alten Aufloesung
    // weiter, obwohl der Name schon ein anderer ist.
    inst.script = null;
    if (inst.counters) {
      delete inst.counters._identityExpiresTurn;
      delete inst.counters._identityCleanupCard;
      delete inst.counters._identityAnchorInst;
    }
  }
  return basis;
}

/**
 * ★ AUFSTIEGSBEREITSCHAFT MELDEN (Als Befund 28.8.: „ich kann nicht
 * ascenden").
 *
 * Der CLIENT bietet einen Aufstieg ausschliesslich dann an, wenn der
 * Held `ascensionReady` traegt UND die Handkarte in `ascensionTarget`
 * bzw. `ascensionTargets` steht. Die Engine haette den Aufstieg laengst
 * durchgelassen — `ascensionCondition` von „???, the Throne Robber" war
 * richtig —, aber es gab keinen Weg, ihn AUSZULOESEN. Fuenftes Glied
 * einer Kette, von der ich vier gebaut hatte.
 *
 * Waflav ist genau darueber schon einmal gestolpert; der Kommentar zu
 * `gameStartHook` in `_waflav-shared.js` beschreibt sogar den Puzzle-
 * Fall: ein aufgestellter Held BEWEGT beim Start nichts, also wurde die
 * Bereitschaft nie berechnet.
 *
 * Die Bedingung wird NICHT nachgebaut, sondern beim Throne Robber
 * erfragt — dort steht sie gedruckt, dort steht auch der Testwert. Zwei
 * Wahrheiten waeren genau der Fehler, den diese Sitzung schon mehrfach
 * gekostet hat.
 */
function aufstiegsbereitschaftPruefen(engine, pi, heroIdx) {
  const hero = engine.gs.players[pi]?.heroes?.[heroIdx];
  if (!hero?.name) return;
  const robber = loadCardEffect(ASCENDED_FORM);
  // Als Vorgabe 29.9.: `pi` ist hier die Brettseite — als `heroOwner`
  // mitgeben, Kontrolleur ueber `heroSideOf` (geliehen: der Gegner).
  const bereit = typeof robber?.ascensionCondition === 'function'
    && robber.ascensionCondition(engine.gs, engine.heroSideOf?.(pi, hero) ?? pi, heroIdx, engine, pi);
  if (bereit) {
    hero.ascensionReady = true;
    hero.ascensionTarget = ASCENDED_FORM;
    hero.ascensionTargets = [ASCENDED_FORM];
  } else {
    // Verwandelt ist er kein gueltiges Ziel (Ruling ②) — dann muss die
    // Markierung auch wieder weg, sonst bliebe die Karte auf der Hand
    // hervorgehoben und der Klick liefe in eine Server-Ablehnung.
    delete hero.ascensionReady;
    delete hero.ascensionTarget;
    delete hero.ascensionTargets;
    // Trägt die neue Gestalt schon, was ihr eigener Aufstieg verlangt (Earth-Shattering Hammer an „Layn, Defender of Deri"), meldet sie es selbst (`refreshAscensionReadiness`).
  }
}

/**
 * Der verwandelte Shapeshifter ist aufgestiegen (`performAscension`, jede Form): er ist jetzt der Ascended Hero, die geliehene Gestalt endet nicht mehr.
 * Die angelegten Karten gehen trotzdem am Ende der Gegnerrunde in die Ablage — die Frist wandert dafür vom Helden auf sie (`onIdentityExpire`, Zweig `support`).
 */
function aufstiegGefestigt(engine, pi, heroIdx) {
  const hero = engine.gs.players[pi]?.heroes?.[heroIdx];
  if (!hero?._shapeshiftBase) return;
  delete hero._shapeshiftBase;
  const inst = heldeninstanz(engine, pi, heroIdx);
  const ablauf = inst?.counters?._identityExpiresTurn;
  if (inst?.counters) {
    delete inst.counters._identityExpiresTurn;
    delete inst.counters._identityCleanupCard;
    delete inst.counters._identityAnchorInst;
  }
  if (!Number.isInteger(ablauf)) return;
  for (const c of angelegteGestalten(engine, pi, heroIdx)) {
    c.counters._identityExpiresTurn = ablauf;
    c.counters._identityCleanupCard = CARD_NAME;
  }
}

/** Die unter True Form liegende Gestalt `name`, wenn ihre Karte noch an ihm liegt und ihre Frist trägt. */
function gestaltDarunter(engine, pi, heroIdx, name) {
  return angelegteGestalten(engine, pi, heroIdx).find(c => c.name === name && Number.isInteger(c.counters._identityExpiresTurn)) || null;
}

/** Gegenstück zu `aufstiegGefestigt`, wenn True Form entfernt wird: die Frist wandert von der angelegten Karte zurück zum Helden, er ist wieder verwandelt. */
function gestaltZurueck(hero, inst, karte, basis) {
  hero._shapeshiftBase = basis;
  if (!inst) return;
  Object.assign(inst.counters || (inst.counters = {}), { _identityExpiresTurn: karte.counters._identityExpiresTurn, _identityCleanupCard: CARD_NAME, _identityAnchorInst: karte.id });
  delete karte.counters._identityExpiresTurn;
  delete karte.counters._identityCleanupCard;
}

/** Eine angelegte Gestalt in die Ablage legen. Marken ZUERST loesen: sonst liefe der Abgang noch ueber die Hooks der angelegten Karte (Copy-Device-Lehre). */
async function gestaltAblegen(engine, eq) {
  delete eq.counters.treatAsEquip;
  delete eq.counters._shapeshiftEquip;
  delete eq.counters._suppressEquipHooks;
  await engine.actionDestroyCard({ name: eq.name, owner: eq.owner, heroIdx: eq.heroIdx }, eq, { toOwnerDiscard: true });
}

/** Alle als Gestalt angelegten Helden dieses Slots. */
function angelegteGestalten(engine, pi, heroIdx) {
  // Verschiebt „Slippery Fridge" & Co. die angelegte Karte zu einem anderen Helden, verwandelt sich der
  // Shapeshifter sofort zurueck (`_checkIdentityAnchors`); die Karte bekommt dort ihre eigene Frist
  // (`onIdentityExpire`) und geht am Ende der Gegnerrunde in die Ablage.
  return engine.cardInstances.filter(c =>
    c.owner === pi && c.zone === 'support' && c.heroIdx === heroIdx && c.counters?._shapeshiftEquip);
}

// ─── MODULE EXPORTS ──────────────────────

module.exports = {
  aufstiegGefestigt, gestaltDarunter, gestaltZurueck,
  activeIn: ['hero'],
  heroEffect: true,

  // Auch dann rechnen, wenn der Held eingefroren, betaeubt oder negiert
  // startet — die Bereitschaft ist eine Anzeige, kein Effekt. Gleiche
  // Begruendung wie bei Beatos `bypassStatusFilter`.
  bypassStatusFilter: true,

  hooks: {
    // Puzzle-Fall: ein aufgestellter Shapeshifter bewegt beim Start
    // nichts, also muss die Bereitschaft hier einmal berechnet werden.
    onGameStart(ctx) {
      aufstiegsbereitschaftPruefen(ctx._engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx);
    },
  },
  // KEIN `heroEffectActionCost`: der Kartentext sagt „once per turn",
  // nicht „spend your Action" wie bei Champion, the Stormbringer.
  // Damit ist es ein freier Main-Phase-Effekt.

  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    // Styx 28.9.: Held und Zonen auf der Brettseite, Quellen beim Kontrolleur.
    const hostPs = engine.gs.players[ctx.cardHeroOwner ?? pi];
    if (!hostPs) return false;
    const hero = ctx.attachedHero ?? hostPs.heroes?.[heroIdx];
    if (!hero?.name || hero.hp <= 0) return false;
    // Ruling ④: ohne freie Support Zone geht es nicht.
    if (freieZonen(hostPs, heroIdx).length === 0) return false;
    return waehlbareGestalten(engine, pi, hero).length > 0;
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps = gs.players[pi];
    if (!ps) return false;
    // Styx 28.9.: „this Hero" liegt auf der Brettseite `hs` — Held, Zonen,
    // Instanz, Animation dort; Hand/Deck/Ablage bleiben beim Kontrolleur.
    const hs = ctx.cardHeroOwner ?? pi;
    const hostPs = gs.players[hs];
    if (!hostPs) return false;
    const hero = ctx.attachedHero ?? hostPs.heroes?.[heroIdx];
    if (!hero?.name || hero.hp <= 0) return false;

    const kandidaten = waehlbareGestalten(engine, pi, hero);
    if (kandidaten.length === 0) return false;
    if (freieZonen(hostPs, heroIdx).length === 0) return false;

    // ── AUSWAHL ────────────────────────────────────────────────────
    // ★ Als Vorgabe 28.8.: KEINE Zonenwahl. Der angelegte Held geht in
    // die erste freie Support Zone — welche es ist, aendert nichts am
    // Spiel, und ein zweiter Dialog fuer eine folgenlose Entscheidung
    // ist nur ein Klick mehr.
    //
    // Damit entfaellt auch die Automaten-Sicherung, die diese Karte im
    // ersten Entwurf von Barker geerbt hatte: die brauchte es nur fuer
    // die Rueckwaertsnavigation ZWISCHEN zwei Abfragen. Bei einer
    // einzigen Abfrage bedeutet Abbrechen schlicht Abbrechen — fuer
    // Mensch und Automat dasselbe, keine Schleife, kein Sonderfall.
    const auswahl = await ctx.promptCardGallery(kandidaten, {
      title: CARD_NAME,
      description: 'Choose a Hero to equip and transform into.',
      cancellable: true,
    });
    if (!auswahl) return false;

    const frei = freieZonen(hostPs, heroIdx);
    if (frei.length === 0) return false;
    const gewaehlt = auswahl;
    const zielZone = await engine.zoneWaehlen(pi, frei.map(z => ({ owner: hs, ...z })), gewaehlt.cardName, CARD_NAME);

    const gestaltName = gewaehlt.cardName;
    const quelle = gewaehlt.source;

    // ★ W15a (Al, R3 und Regel W14a Q5): das Anlegen des Helden ist ein Effekt auf den Träger — Resistance fängt es ab (vor jeder Kartenbewegung; die Karte bleibt in
    // Hand/Deck/Ablage, kein Mischen). Der Einsatz zählt als genutzt.
    if (await engine.heroNonDamageEffectBlocked(hs, heroIdx, 'equip', { sourceOwner: pi, source: CARD_NAME })) {
      engine.log('shapeshifter_blocked', { player: ps.username, equip: gestaltName });
      engine.sync();
      return true;
    }

    // ── Karte aus ihrer Quelle nehmen ─────────────────────────────
    // Der Index wird HIER frisch gesucht, nicht oben gemerkt: zwischen
    // Galerie und Zonenwahl liegen zwei Abfragen, und die koennen die
    // Hand veraendert haben.
    let entnommen = false;
    if (quelle === 'hand') {
      const i = ps.hand.indexOf(gestaltName);
      if (i >= 0) { engine.takeFromPileSync(ps, 'hand', i); entnommen = true; }
    } else if (quelle === 'deck') {
      const _taken_i = await engine.takeFromPile(ps, 'deck', gestaltName, { source: CARD_NAME });   // v820: Stapel-Schicht
      if (_taken_i) {
        const i = _taken_i.idx;
        entnommen = true;
      }
    } else if (quelle === 'discard') {
      const _taken_i = await engine.takeFromPile(ps, 'discard', gestaltName, { source: CARD_NAME });   // v820: Stapel-Schicht
      if (_taken_i) {
        entnommen = true;
      }
    }
    if (!entnommen) return false;
    if (quelle === 'deck' && typeof engine.shuffleDeck === 'function') {
      engine.shuffleDeck(pi);
    }

    // ── Anlegen ───────────────────────────────────────────────────
    const slot = zielZone.slotIdx;
    engine.zoneEinsetzen(hostPs, heroIdx, slot, gestaltName, { ersetzen: true });
    const eqInst = engine._trackCard(gestaltName, hs, 'support', heroIdx, slot);
    if (eqInst) {
      // Styx 28.9.: gehoert dem Kontrolleur — Ablage beim Abfallen dorthin.
      if (hs !== pi) eqInst.originalOwner = pi;
      eqInst.counters = eqInst.counters || {};
      // `treatAsEquip` macht die Karte fuer die ganze Engine zur
      // Ausruestung — Kartentext: „count as Equipment Artifacts".
      // Seit dem 28.8. laesst `isActiveIn` damit auch die PASSIVEN
      // Hooks eines angelegten Helden feuern; hier ist das allerdings
      // unerwuenscht, weil die Effekte ueber die Umbenennung kommen
      // und sonst DOPPELT liefen. Deshalb die eigene Marke unten und
      // `_suppressEquipHooks`.
      eqInst.counters.treatAsEquip = true;
      eqInst.counters._shapeshiftEquip = true;
      // ★ Die Effekte gewinnt der Shapeshifter ueber seinen NAMEN,
      // nicht ueber diese Instanz. Ohne diese Marke waere die angelegte
      // Karte eine ZWEITE Quelle desselben Effekts: passive Hooks
      // liefen doppelt, und im Aktivierungsmenue stand der kopierte
      // Held zweimal — einmal als umbenannter Held, einmal als Equip
      // (Als Befund 28.8.). Die Marke sagt darum allgemein: diese
      // Ausruestung ist KEINE eigenstaendige Effektquelle.
      eqInst.counters._suppressEquipHooks = true;
    }
    // ★★ v1190: Zielfelder korrigiert. Der Flug-Handler liest
    // `toHeroIdx`/`toSlotIdx`; mit `heroIdx`/`zoneSlot` fand er das
    // Zielelement nicht und brach still ab — die angelegte Gestalt
    // erschien ohne Bewegung. Dieselbe Falle wie bei Tempeluna
    // (Als Befund 18.9.), hier gleich mitgezogen.
    engine._broadcastEvent('play_pile_transfer', {
      owner: pi, cardName: gestaltName, from: quelle, to: 'support',
      toHeroIdx: heroIdx, toSlotIdx: slot,
      ...(hs !== pi ? { toOwner: hs } : {}),   // Styx 28.9.: Zielzone auf der Brettseite
      // KEIN `fromHandIdx`: die Karte ist hier bereits aus ihrer Quelle
      // entnommen, der alte Handplatz existiert nicht mehr. Ohne Index
      // nimmt der Handler den Handbereich als Ganzes — richtig fuer
      // alle drei Quellen (Hand, Deck, Ablage).
      sfx: 'placement',
    });

    // ── Verwandeln (Ascension-Muster) ─────────────────────────────
    const vorher = hero.name;
    if (!hero._shapeshiftBase) hero._shapeshiftBase = vorher;
    hero.name = gestaltName;
    require('./_pythia-shared').heldUmbenannt(engine, hero, vorher);
    // HP, maxHp, atk und die Ability-Zonen bleiben unberuehrt —
    // Ruling ①. `performAscension` rechnet an dieser Stelle einen
    // HP-Delta ein; das ist hier ausdruecklich NICHT gewollt.
    const heldInst = heldeninstanz(engine, hs, heroIdx);
    if (heldInst) {
      heldInst.name = gestaltName;
      heldInst.script = null;   // Cache-Reset, siehe performAscension
      // ★ v1166: die Anfangsroutine des neuen Skripts (Willys Startmerker,
      // Sol Ryms Freigaben, Johannas Reinigung, „At the start of the game"
      // von Hel & Co.) läuft unten, wenn alles steht — sie kann fragen.
      heldInst.counters = heldInst.counters || {};
      // Ruling ②: die Rueckverwandlung am Ende der GEGNERRUNDE — oder,
      // solange der Testschalter oben steht, am eigenen Zugende.
      // Der Sweep greift am Stempel allein.
      heldInst.counters._identityExpiresTurn = ablaufZug(gs);
      // Der Sweep sucht die Rueckgabe ueber `loadCardEffect(inst.name)`
      // — und der Name ist jetzt der fremde. Dieser Zeiger sagt ihm,
      // wessen `onIdentityExpire` laufen soll.
      heldInst.counters._identityCleanupCard = CARD_NAME;
      // ★ Als Vorgabe 28.8.: die Gestalt haengt am TRAEGER. Faellt die
      // angelegte Karte vom Brett (Fire Bomb, Bounce …), verwandelt
      // sich der Held sofort zurueck — nicht erst am Zugende. Die
      // Engine prueft den Anker in `_checkIdentityAnchors`.
      heldInst.counters._identityAnchorInst = eqInst ? eqInst.id : null;
    }

    // Ruling ⑤: Name verbraucht, fuer den Rest des Spiels.
    const benutzt = benutzteGestalten(hero);
    if (!benutzt.map(baseCardName).includes(baseCardName(gestaltName))) benutzt.push(gestaltName);

    // ── Gestaltwandel sichtbar machen (Als Vorgabe 28.8.) ─────────
    // Weisses Leuchten mit Partikeln, die nach INNEN laufen — das
    // Licht verdichtet sich zur neuen Gestalt. Gegenstueck ist
    // `shapeshift_back` in der Ruecknahme.
    // `dark_control` (aus dem ersten Entwurf uebernommen) passte
    // nicht: das ist die Uebernahme-Animation von Controlled Attack
    // und Control Device, hier uebernimmt niemand etwas.
    engine._broadcastEvent('play_zone_animation', {
      // KEIN `zoneType`: der Verteiler kennt den Wert 'hero' gar nicht.
      // Ohne `zoneSlot` faellt er von selbst auf den Helden-Anker
      // `[data-hero-zone]` — das ist die etablierte Form (dark_control,
      // petrify …). Ein erfundenes Feld haette Unterstuetzung
      // vorgetaeuscht, die es nicht gibt.
      type: 'shapeshift_into', owner: hs, heroIdx,
    });
    // Verwandelt = kein Aufstiegsziel mehr; und die Gestaltenzahl ist
    // gerade gewachsen, also in beiden Richtungen neu bewerten.
    aufstiegsbereitschaftPruefen(engine, hs, heroIdx);
    if (heldInst) { engine.sync(); await engine.initGainedHeroEffect(heldInst, 'shapeshift'); }
    engine.log('shapeshift', {
      player: ps.username, from: vorher, into: gestaltName,
      source: quelle, distinct: benutzt.length,
    });
    engine.sync();
    return true;
  },

  /**
   * Rueckverwandlung am Ende der Gegnerrunde.
   *
   * Gerufen vom Engine-Sweep `_expireBorrowedIdentities`, NICHT als
   * eigener `onTurnEnd` — die Begruendung steht im Kopf dieser Datei.
   *
   * Laeuft auch, wenn der Shapeshifter inzwischen TOT ist oder den
   * Slot verlassen hat (Als Vorgabe, Copy-Device-Muster: „am Zugende
   * faellt die Identitaet ab, egal wo sie liegt"). Ein Slot mit
   * fremdem Namen waere der schlimmere Zustand.
   */
  async onIdentityExpire(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const inst = ctx.card;
    if (!inst) return;
    // Gestohlene Gestalt (Treasure Theft …): sie fällt zur selben Zeit in die Ablage ihres Besitzers, der Shapeshifter hat sich beim Diebstahl schon zurückverwandelt.
    if (inst.zone === 'support') {
      if (inst.counters?._shapeshiftEquip) await gestaltAblegen(engine, inst);
      return;
    }
    const pi = inst.owner;
    const heroIdx = inst.heroIdx;
    const ablauf = inst.counters?._identityExpiresTurn;

    const gestalt = inst.name;
    // Die Animation VOR dem Umbenennen: sie soll auf der Karte
    // liegen, die gerade noch die fremde Gestalt zeigt.
    engine._broadcastEvent('play_zone_animation', {
      type: 'shapeshift_back', owner: pi, heroIdx,
    });
    const basis = rueckverwandeln(engine, pi, heroIdx);

    // „send ALL Heroes equipped this way to the discard pile" —
    // Mehrzahl, deshalb ueber die Marke gesammelt statt ueber die
    // eine Zone, die gerade gemerkt ist.
    const angelegt = angelegteGestalten(engine, pi, heroIdx);
    // ★ v1057 („Enhanced Guard Dog"): Zerstoerungs-Klammer — „send ALL
    // Heroes equipped this way" ist Mehrzahl.
    engine.beginDestroyScope(angelegt.length);
    try {
    for (const eq of angelegt) {
      await gestaltAblegen(engine, eq);
    }
    } finally { engine.endDestroyScope(); }
    // Eine gestohlene oder zu einem anderen eigenen Hero verschobene Gestalt bleibt bis zur selben Frist dort liegen.
    const verirrt = [];
    const verankert = new Set(engine.cardInstances.map(c => c.counters?._identityAnchorInst).filter(id => id != null));
    for (const c of engine.cardInstances) {
      if (c.zone !== 'support' || !c.counters?._shapeshiftEquip || !Number.isInteger(ablauf)) continue;
      if (c.owner === pi ? c.heroIdx === heroIdx || verankert.has(c.id) : c.originalOwner !== pi) continue;
      c.counters._identityExpiresTurn = ablauf;
      c.counters._identityCleanupCard = CARD_NAME;
      if (ablauf <= gs.turn) verirrt.push(c);
    }
    // Läuft die Frist gerade ab (Teleport: die Karte blieb am alten Platz liegen), hat der Sweep seine Liste schon gebildet — sie muss jetzt gehen.
    for (const c of verirrt) if (c.zone === 'support') await gestaltAblegen(engine, c);

    // Zurueck in der eigenen Gestalt: jetzt kann die Bereitschaft
    // wieder greifen — mit der inzwischen groesseren Gestaltenzahl.
    aufstiegsbereitschaftPruefen(engine, pi, heroIdx);
    engine.log('shapeshift_expire', {
      player: gs.players[pi]?.username, from: gestalt, back: basis,
      released: angelegt.length,
    });
    engine.sync();
  },
};
