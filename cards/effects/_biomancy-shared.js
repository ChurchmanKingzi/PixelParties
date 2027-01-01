// ═══════════════════════════════════════════
//  GETEILT: was ein „Biomancy Token" IST
//
//  Die EINZIGE Stelle, an der festgelegt ist, wie eine Potion zu
//  einem Biomancy-Token wird. Ausgelagert am 16.8., als „Kyli, the
//  Deceptive Sapling" dazukam — ihr Text sagt woertlich „as if they
//  were summoned by the effect of this Hero's Biomancy", die beiden
//  Karten muessen also GARANTIERT dasselbe Ding erzeugen. Eine
//  zweite Kopie des Override-Blocks waere genau die Art Duplikat,
//  die irgendwann auseinanderlaeuft.
//
//  Verbraucher:
//    · `biomancy.js`                      — der regulaere Weg
//      (Potion gespielt → statt Loeschung als Token aufs Brett)
//    · `kyli-the-deceptive-sapling.js`    — holt geloeschte Potions
//      zurueck und legt sie als Token
//    · der Puzzle-Loader in `server.js`   — Als Puzzle-Editor kann
//      Tokens vorab setzen (`_creatureStatuses[...].biomancyLevel`)
//
//  WAS EIN TOKEN AUSMACHT (alles in `inst.counters`):
//    `_cardDataOverride`  Potion-Datensatz mit cardType
//                         'Creature/Token', der Token-HP und einer
//                         numerischen Stufe. Das ist der Grund, warum
//                         die Engine den Token ueberhaupt als Kreatur
//                         behandelt — gelesen wird er ueber
//                         `engine.getEffectiveCardData(inst)`.
//    `_effectOverride`    'Biomancy Token' → der Loader zieht den
//                         Aktiveffekt aus `biomancy-token.js` statt
//                         aus dem Potion-Skript.
//    `currentHp`/`maxHp`  Token-HP.
//    `biomancyDamage`     Schaden des Aktiveffekts (= HP).
//    `biomancyLevel`      Stufe der erzeugenden Biomancy (1-3).
//
//  ACHTUNG BEIM ERWEITERN: eine Karte, die einen Token erzeugt, ruft
//  `placeBiomancyToken` — sie baut den Override NICHT selbst nach.
// ═══════════════════════════════════════════

'use strict';

/** HP = Schaden je Biomancy-Stufe. Kartentext: Lv1 40 / Lv2 60 / Lv3 80. */
const TOKEN_STATS = { 1: 40, 2: 60, 3: 80 };

/** Grundzahl der Support Zones je Held. Der Token ist eine Creature: Zusatzzonen (Gigalopolis, Flying Island) zählen mit (`slotZahl`). */
const SUPPORT_SLOTS = 3;
const slotZahl = (engine, seite, heroIdx) => Math.max(SUPPORT_SLOTS, engine?.gs?.players?.[seite]?.supportZones?.[heroIdx]?.length || 0);

/** Stufe auf 1-3 klemmen und die Kennzahlen dazu liefern. */
function tokenStatsForLevel(level) {
  const lvl = Math.max(1, Math.min(3, Number(level) || 0));
  const hp = TOKEN_STATS[lvl];
  // Die Token-STUFE ist um eins niedriger als die Biomancy-Stufe
  // (Kartentext: „Biomancy 1 → Token mit lv 0"). Sie muss numerisch im
  // Override stehen, sonst liest alles, was effektive Kartendaten
  // auswertet, die `null` der Potion — Dark Gears stufenabhaengiges
  // Kostengatter, das Stufen-Abzeichen auf dem Brett und der Tooltip.
  return { level: lvl, hp, damage: hp, tokenLevel: Math.max(0, lvl - 1) };
}

/**
 * Der Zaehler-Block, den eine Token-Instanz traegt. Bewusst als reines
 * Datenobjekt: der Puzzle-Loader in `server.js` setzt Tokens ohne
 * Platzierungsweg und braucht genau das hier, nicht die Platzierung.
 *
 * @param {object} potionData Datensatz der Potion aus cards.json
 * @param {number} level      Biomancy-Stufe 1-3
 */
function biomancyTokenCounters(potionData, level) {
  const { hp, damage, tokenLevel, level: lvl } = tokenStatsForLevel(level);
  return {
    _cardDataOverride: {
      ...(potionData || {}),
      cardType: 'Creature/Token',
      hp,
      level: tokenLevel,
      effect: `Once per turn: Deal ${damage} damage to any target on the board.`,
    },
    _effectOverride: 'Biomancy Token',
    currentHp: hp,
    maxHp: hp,
    biomancyDamage: damage,
    biomancyLevel: lvl,
  };
}

/** Biomancy-Stufe eines Helden (0 = keine Biomancy). */
function biomancyLevelOf(engine, pi, heroIdx) {
  try { return engine.heroSchoolLevel('Biomancy', pi, heroIdx) || 0; }   // W4a: harte Negierung -> Stufe 0
  catch { return 0; }
}

/** Indizes der freien Support Zones eines Helden (keine, wenn sie nichts aufnehmen dürfen: Tri Fecta). */
function freeSupportSlots(engine, pi, heroIdx) {
  if (engine?.isSupportZoneLocked?.(pi, heroIdx, { via: 'place' })) return [];
  const zones = engine?.gs?.players?.[pi]?.supportZones?.[heroIdx] || [[], [], []];
  const out = [];
  for (let z = 0; z < slotZahl(engine, pi, heroIdx); z++) {
    if (engine?.supportSlotBelegt ? !engine.supportSlotBelegt(pi, heroIdx, z) : (zones[z] || []).length === 0) out.push(z);
  }
  return out;
}

/**
 * ★ W64a (Al, 23.10.2026: „Ja, sollen sie!"): Creature-Tokens GLEICHEN Namens teilen bei aktiver Alice-Teilung eine Zone wie echte Kreaturen.
 * Indizes der BELEGTEN Basiszonen eines Helden (Brettseite `feld`), in die der Token `tokenName` des Beschwoerers `pi` dazustossen darf
 * (`canShareInto`: dort liegen nur gleichnamige Kreaturen/Creature-Tokens und `pi` teilt).
 */
function teilbareSlots(engine, pi, feld, heroIdx, tokenName) {
  if (!tokenName) return [];
  const { canShareInto } = require('./_alice-shared');
  const zones = engine?.gs?.players?.[feld]?.supportZones?.[heroIdx] || [];
  const out = [];
  for (let z = 0; z < slotZahl(engine, feld, heroIdx); z++) {
    if ((zones[z] || []).length > 0 && canShareInto(engine, pi, heroIdx, z, tokenName, feld)) out.push(z);
  }
  return out;
}

/** ★ W64a: hat der Held eine freie ODER (Alice-Teilung) eine geteilte Zone fuer diesen Token? */
function tokenZonePossible(engine, pi, feld, heroIdx, tokenName) {
  return freeSupportSlots(engine, feld, heroIdx).length > 0 || teilbareSlots(engine, pi, feld, heroIdx, tokenName).length > 0;
}

/**
 * Ist diese Karte eine Potion? Geprueft am ROHEN Datenbankeintrag, NICHT
 * an den effektiven Daten — genau darum geht es bei Kylis Klausel „a
 * Creature that is not a Potion": ein Biomancy-Token liegt als
 * Creature/Token auf dem Brett, IST aber eine Potion. Wer hier
 * `getEffectiveCardData` benutzt, haelt jeden Token faelschlich fuer
 * eine normale Kreatur und macht die Anti-Schleife wirkungslos.
 */
function isPotionCardName(engine, cardName) {
  const cd = engine?._getCardDB?.()[cardName];
  return !!cd && String(cd.cardType || '').split('/').includes('Potion');
}

/**
 * Eine Potion als Biomancy-Token in eine Support Zone legen.
 *
 * Fuehrt den kompletten Weg aus: Platzierung, Override-Zaehler,
 * Bluetenanimation, Log, `onCardEnterZone` (damit Pes'zet & Co.
 * ausloesen). Der Aufrufer kuemmert sich nur um Auswahl und Herkunft
 * der Potion.
 *
 * @returns {Promise<object|null>} { inst, slot } oder null, wenn keine
 *          Zone frei war
 */
/**
 * Platz, den `safePlaceInSupport` für einen Token ohne Wunschplatz wählen würde (gleiche Reihenfolge: Pflichtplatz → geteilte Zone → erste freie), damit der Flug schon VOR der Platzierung
 * sein Ziel kennt (Potion vom Gelöscht-Stapel → Zone). -1 = keine Zone.
 */
function vorschauSlot(engine, pi, feld, heroIdx, tokenName) {
  try { const pf = engine.equipPflichtPlatz ? engine.equipPflichtPlatz(feld, heroIdx, tokenName) : -1; if (pf >= 0) return pf; } catch { /* kein Pflichtplatz */ }
  const frei = (z) => !engine.supportSlotBelegt(feld, heroIdx, z);
  try {
    const { canShareInto } = require('./_alice-shared');
    for (let z = 0; z < slotZahl(engine, feld, heroIdx); z++) if (!frei(z) && canShareInto(engine, pi, heroIdx, z, tokenName, feld)) return z;
  } catch { /* keine Teilung */ }
  for (let z = 0; z < slotZahl(engine, feld, heroIdx); z++) if (frei(z)) return z;
  return -1;
}

async function placeBiomancyToken(engine, pi, heroIdx, potionName, level, opts = {}) {
  // Styx 28.9.: `opts.feld` = Brettseite des Helden (geliehener Held); der
  // Token gehoert dem Beschwoerer `pi` (seitenfremd).
  const feld = opts.feld ?? pi;
  if (opts.slot == null) {   // der Spieler wählt die Zone (geteilte zuerst); ohne freie entscheidet wie bisher `safePlaceInSupport`
    const zs = [...teilbareSlots(engine, pi, feld, heroIdx, potionName), ...freeSupportSlots(engine, feld, heroIdx)];
    if (zs.length > 1 && !(engine.equipPflichtPlatz?.(feld, heroIdx, potionName) >= 0)) opts = { ...opts, slot: await engine.platzAmHeldWaehlen(pi, feld, heroIdx, zs, potionName, opts.sourceName || 'Biomancy') };
  }
  // ★ 14.11. (Nutzer: „Wenn Biomancy sich aktiviert, wird die Potion VON DER DELETED-ZONE AUS beschworen und sichtbar von dort in die Support Zone bewegt"): `opts.vonStapel` = Besitzer des Gelöscht-
  // Stapels, in dem die Potion schon sichtbar liegt (Biomancy-Hook, `_potion-hand-flight`-Pfad in server.js `doConfirmPotion`). Ablauf: Potion vom Stapel nehmen (Stapel −1, die EINE Potion IST der Token;
  // `takeFromPileSync` wie bei Elixir of Quickness) → Kartenflug Stapel → Zone (`play_pile_transfer`, `flightStyle: 'biomancy'`, `biomancy_bloom` mit `quelle: 'stapel'` merkt die Zone für den Token-Look)
  // → ERST bei der Landung (`opts.flugMs`, Standard 700) wird der Token gesetzt und synchronisiert. Ohne `vonStapel` (Kyli, Puzzle-Lader, andere Aufrufer): der alte Weg mit Kraftstrom.
  if (opts.vonStapel != null) {
    const slot = opts.slot ?? vorschauSlot(engine, pi, feld, heroIdx, potionName);
    if (slot < 0) return null;
    const weg = engine.takeFromPileSync(opts.vonStapel, 'deleted', potionName, { last: true, _verwahrungFreigabe: true, source: opts.sourceName || 'Biomancy' });
    if (typeof opts.onStapelGenommen === 'function') opts.onStapelGenommen();
    engine._broadcastEvent('biomancy_bloom', { owner: feld, heroIdx, zoneSlot: slot, kraftstrom: true, quelle: 'stapel' });
    engine._broadcastEvent('play_pile_transfer', {
      fromOwner: opts.vonStapel, toOwner: feld, cardName: potionName, from: 'deleted', to: 'support', toHeroIdx: heroIdx, toSlotIdx: slot, flightStyle: 'biomancy',
    });
    engine.sync();   // Stapel −1; der Token steht noch NICHT in der Zone
    await engine._delay(opts.flugMs ?? 700);
    const platz = engine.safePlaceInSupport(potionName, feld, heroIdx, slot, { alsCreature: true, ...(feld !== pi ? { controller: pi } : {}) });
    if (!platz) {   // Zone unterwegs belegt: die Potion bleibt, wo sie war (im Stapel)
      if (weg) engine.returnToPile(opts.vonStapel, 'deleted', potionName);
      engine.sync();
      return null;
    }
    const { inst: tokenInst, actualSlot } = platz;
    Object.assign(tokenInst.counters, biomancyTokenCounters(engine._getCardDB()[potionName], level));   // engine-direkt-ok: Startwerte des eben gelegten eigenen Tokens
    engine.sync();   // der Token erscheint mit der Landung (Zone war bis dahin verborgen)
    const st = tokenStatsForLevel(level);
    engine.log('biomancy_token_created', {
      player: engine.gs.players[pi]?.username, hero: engine.gs.players[feld]?.heroes?.[heroIdx]?.name, potion: potionName,
      level: st.level, hp: st.hp, damage: st.damage, source: opts.sourceName || 'Biomancy',   // stufe-ok: Biomancy-Token-Stufe
    });
    engine.beschwoererSetzen(tokenInst, { seite: feld, heroIdx, place: true });   // „into a free Support Zone of this Hero" durch seine Ability (Entscheidung 150)
    await engine.runHooks('onCardEnterZone', { enteringCard: tokenInst, toZone: 'support', toHeroIdx: heroIdx });
    return { inst: tokenInst, slot: actualSlot };
  }
  const placeResult = engine.safePlaceInSupport(potionName, feld, heroIdx, opts.slot ?? -1,
    { alsCreature: true, ...(feld !== pi ? { controller: pi } : {}) });
  if (!placeResult) return null;
  const { inst, actualSlot } = placeResult;

  const potionData = engine._getCardDB()[potionName];
  Object.assign(inst.counters, biomancyTokenCounters(potionData, level));   // engine-direkt-ok: Startwerte des eben gelegten eigenen Tokens

  engine._broadcastEvent('play_zone_animation', {
    type: 'biomancy_bloom',
    owner: feld, heroIdx, zoneSlot: actualSlot,
    // Client (app-fx-69, Trailer-Look): Kraftstrom-Kugeln aus der Biomancy-Fähigkeitskarte (`quelle: 'ability'`) bzw. dem Helden (Kyli) in die Zone statt der Blumen; der Token landet nach `animationMs`.
    kraftstrom: true, quelle: (opts.sourceName || 'Biomancy') === 'Biomancy' ? 'ability' : 'hero',
  });
  if (opts.animate !== false) await engine._delay(opts.animationMs ?? 600);
  // ERST JETZT synchronisieren — der Token soll erscheinen, wenn SEINE
  // Bluetenanimation durch ist, nicht wenn die letzte durch ist.
  // Frueher stand hier kein sync: Kyli legt bis zu drei Tokens in einer
  // Schleife, die Animationen liefen also versetzt (richtig), die Tokens
  // ploppten aber alle gemeinsam beim Abschluss-sync der Karte auf
  // (Als Report 16.8.). Bei Biomancy selbst (immer nur EIN Token) war
  // das nie sichtbar.
  engine.sync();

  const stats = tokenStatsForLevel(level);
  engine.log('biomancy_token_created', {
    player: engine.gs.players[pi]?.username,
    hero: engine.gs.players[feld]?.heroes?.[heroIdx]?.name,
    potion: potionName,
    level: stats.level, hp: stats.hp, damage: stats.damage,   // stufe-ok: Biomancy-Token-Stufe
    source: opts.sourceName || 'Biomancy',
  });

  // Eintritts-Hooks nachziehen (Pes'zet und Verwandte). Ohne `_skipReactionCheck`:
  // die Platzierung des Tokens ist eine Beschwörung und öffnet das On-Summon-Fenster.
  engine.beschwoererSetzen(inst, { seite: feld, heroIdx, place: true });   // „into a free Support Zone of this Hero" durch seine Ability (Entscheidung 150)
  await engine.runHooks('onCardEnterZone', {
    enteringCard: inst, toZone: 'support', toHeroIdx: heroIdx,
  });

  return { inst, slot: actualSlot };
}

/**
 * „Place this Creature into the user's free Support Zone" bei einer erzwungenen Surprise (`canTelekinesisActivate`): hat der Nutzer Platz? `nutzer` = `{ seite, heroIdx, opfer }`; `opfer` ist eine
 * Creature, die vorher geopfert wird (ihr Platz zählt als frei). Ohne `nutzer` prüft der Aufrufer selbst.
 */
function platzFuerNutzer(engine, nutzer) {
  if (!nutzer) return true;
  const { seite, heroIdx, opfer } = nutzer;
  if (opfer && engine.physicalSide(opfer) === seite && opfer.heroIdx === heroIdx) return true;
  return freeSupportSlots(engine, seite, heroIdx).length > 0;
}

module.exports = {
  platzFuerNutzer,
  TOKEN_STATS,
  SUPPORT_SLOTS,
  tokenStatsForLevel,
  biomancyTokenCounters,
  biomancyLevelOf,
  freeSupportSlots,
  teilbareSlots,
  tokenZonePossible,
  isPotionCardName,
  vorschauSlot,
  placeBiomancyToken,
};
