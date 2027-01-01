// ═══════════════════════════════════════════
//  GETEILT: wer darf beschwoeren?
//
//  ALS RULING (8.8.), spielweit: **„summon as an additional Action" ist
//  eine ganz normale Beschwoerung** — sie kostet nur keine Aktion und
//  laeuft reaktiv. Ein tauglicher Caster ist also weiterhin Pflicht.
//
//  Geprueft wird: lebendig, nicht Frozen / Stunned / Webbed / Bound, und
//  die Level- bzw. Schulanforderung der Karte. Welle 12 (Al): ein bloss
//  „Effekt negierter" Held beschwoert normal; sind seine Abilities
//  negiert (harte Form), bleiben nur Stufe-0-Kreaturen (Summoning Magic weg).
//  `heroMeetsLevelReq` deckt Abilities, Ascension-Bypaesse und Wisdom
//  bereits mit ab.
//
//  Eine Auslegung, EINE Stelle: benutzt von `_monkee-shared.js`
//  (Nimble / Resilient / Criminal Monkee), `green-dragoneer.js`,
//  `_double-shared.js` (Albrecht, Ellie), `_of-kings-shared.js` und
//  `golden-ladybug.js`.
//
//  ANMERKUNG: `the-cosmic-depths.js` haelt eine eigene lokale Kopie
//  dieser Pruefung (dort ohne `negated`/`webbed`). Zusammenlegen waere
//  sinnvoll, ist aber eine Aenderung an fremder Karte — Al gemeldet,
//  bislang nicht beauftragt.
// ═══════════════════════════════════════════

// ── SPERREN (v1344, Lueckenfix) ──────────────────────────────────
// Bis v1343 prueften weder `canHeroSummon` noch `eligibleSummonZones`
// die Beschwoerungssperre (`summonLocked`) oder eine Aktionssperre.
// Folge: Albrecht, Ellie, die Monkees und Green Dragoneer konnten
// „as an additional Action" beschwoeren, obwohl der Spieler oder der
// Held gerade keine Aktion ausfuehren durfte.
//
//  • `summonLocked` sperrt JEDE echte Beschwoerung — immer geprueft.
//  • Die Aktionssperren (Als Ruling 28.8.: gesperrt ist JEDER Effekt,
//    der eine Aktion kostet, auch Zusatzaktionen) nur mit
//    `{ alsAktion: true }`. Geprueft wird dasselbe wie in
//    `getHeroEligibleActionCards`, der Liste hinter jeder geschenkten
//    Aktion: Divine Gift of Skill (`isHeroSkillLocked`), Aktionslimit
//    je Held (Sol Rym), Rundenstempel (`_actionLockedTurn`) und die
//    spielerweite Sperre (`areActionsBlocked` — Kent, Chalice).
//    „Placed" ist keine Aktion und laeuft ohnehin nicht hierueber.

/** Ist eine Aktion dieses Helden gerade gesperrt? */
function heroActionLocked(engine, pi, heroIdx, physOwner = pi, { karte = null } = {}) {
  const hero = engine?.gs?.players?.[physOwner]?.heroes?.[heroIdx];
  if (!hero) return true;
  if (engine.isHeroSkillLocked?.(physOwner, heroIdx)) return true;
  if (engine.heroActionCapReached?.(physOwner, heroIdx)) return true;   // W8: ruht bei Frost/Betäubung/Negation
  if (hero._actionLockedTurn === engine.gs.turn) return true;
  if (engine.areActionsBlocked?.(pi)) return true;
  if (engine.canHeroPerformAction && !engine.canHeroPerformAction(physOwner, heroIdx, { ohneStatus: true })) return true;   // Plant Golem, Saint Nicolas ohne Potion (wie `heldAktionGesperrt`)
  // ★ Spielgestalter 14.12.2026 (Duigno: „gründlich global abgesichert, damit keine additionals durchs Netz kommen!"): eine Beschwörung „as an additional
  // Action" ist unter Duignos Sperre bzw. Mission of the Light Brigade ohne Ladung nicht möglich — dann wird sie gar nicht erst angeboten
  // (`summonCreatureWithHooks` mit `alsZusatzaktion` sichert dahinter ab).
  if (engine.zusatzaktionGesperrt?.(pi)) return true;
  // Santa Klaus: seine Karten für die Beschwörung müssen da sein. `karte` = die Creature, falls sie von der Hand kommen kann (dort zählt sie nicht als Reserve).
  if (engine.beschwoerpreisZahlbar && !engine.beschwoerpreisZahlbar(physOwner, heroIdx, karte)) return true;
  return false;
}

/**
 * Darf dieser Held die Kreatur regulaer beschwoeren?
 * @param {object} [opts]  `{ alsAktion }` — die Beschwoerung ist eine
 *   (Zusatz-)Aktion, also greifen auch die Aktionssperren.
 */
function canHeroSummon(engine, pi, heroIdx, cd, opts = {}) {
  // Kontrolle statt Seite (Styx 28.9.): `opts.physOwner` = Spalte des
  // Helden (Standard: die eigene). Beschwoeren darf `pi` nur mit einem
  // Helden, den er KONTROLLIERT — ein an den Gegner abgegebener eigener
  // Held faellt heraus, ein uebernommener der Gegenspalte zaehlt.
  const physOwner = opts.physOwner ?? pi;
  const ps = engine?.gs?.players?.[pi];
  const hero = engine?.gs?.players?.[physOwner]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  if (engine.heroSideOf && engine.heroSideOf(physOwner, hero) !== pi) return false;
  // Als Vorgabe 29.9.: die Uebernahme muss das Beschwoeren erlauben
  // (Charme sperrt „its Support Zones").
  if (engine.kontrollRechte && !engine.kontrollRechte(physOwner, heroIdx).beschwoeren) return false;
  if (ps?.summonLocked || (cd && engine.getSummonBlockedFor?.(pi, cd.name))) return false;   // auch Teil-Sperren (Greatmaw Remora, Grinning Cat auf der Hand)
  if (cd && engine.namenGesperrt?.(pi, cd.name)) return false;   // „you cannot play … cards with those names" (Tamed Hell Fox, Divine Gift of Creation …)
  const st = hero.statuses || {};
  // Welle 12 (Al, Rueckfrage 2): ein NEGIERTER Held kann „ganz normal Aktionen ausfuehren und also beschwoeren" — `negated` sperrt hier nicht mehr.
  // Sind seine ABILITIES negiert (harte Form), faellt die Summoning Magic weg: `heroMeetsLevelReq` laesst dann nur noch Stufe-0-Kreaturen zu.
  // ★ Spielgestalter 14.12.2026: ein „place" (`opts.platzieren`) ist keine Aktion und wird von keinem Hero ausgeführt — der Held ist nur die Adresse der Zone. Dann gelten
  // weder seine Handlungsunfähigkeit noch Berserk („cannot … summon Creatures"); Spiegel des Handwegs (`engine.spielIstPlatzieren` in `validateActionPlay`).
  if (!opts.platzieren && (st.frozen || st.stunned || st.webbed || st.bound)) return false;
  // W24a (N1-02): Berserk — "cannot … summon Creatures" gilt auch fuer Effekt-Beschwoerungen (`validateActionPlay` sperrt nur den Handweg).
  if (st.berserked && !opts.platzieren) return false;
  if (!cd) return false;
  const _ausHand = !opts.levelOpts?.pileSide && (!opts.quelle || opts.quelle === 'hand');
  if (opts.alsAktion && heroActionLocked(engine, pi, heroIdx, physOwner, { karte: _ausHand ? cd.name : null })) return false;
  if (!opts.platzieren && engine.beschwoerpreisZahlbar && !engine.beschwoerpreisZahlbar(physOwner, heroIdx, _ausHand ? cd.name : null)) return false;   // auch Reactions ohne „additional Action"
  // Spielgestalter-Entscheidung 17.11.2026: die Helden-Voraussetzung der Beschwörung („can only be summoned by a Hero equipped with …", Spirits) gilt auf jedem Weg.
  if (!engine.beschwoerHeldBedingungOk(cd.name, physOwner, heroIdx, pi)) return false;
  return engine.heroMeetsLevelReq(physOwner, heroIdx, cd, opts.levelOpts || {});   // `levelOpts`: z. B. `{ pileSide: 'discard' }` (Lethe-Stempel der Ablage)
}

/**
 * Alle Plaetze, auf die diese Kreatur regulaer beschworen werden
 * koennte — je EIN Eintrag pro freier Zone eines tauglichen Helden,
 * damit der Spieler waehlen kann wie bei einer normalen Beschwoerung.
 * Auch die Zusatzzonen von „Flying Island in the Sky" (Plätze ab 3, nur
 * fuer Creatures); `safePlaceInSupport` sucht fuer Creatures denselben Bereich ab.
 *
 * Standard ist `alsAktion: true` — jeder Aufrufer (Albrecht, Ellie,
 * Nimble/Resilient/Criminal Monkee, Golden Ladybug) beschwoert „as an
 * additional Action". Wer eine Beschwoerung OHNE Aktionskosten baut,
 * uebergibt `{ alsAktion: false }`; ein Effekt, der ausdruecklich „place"
 * sagt, `{ platzieren: true }` (Spielgestalter 14.12.2026: „place" ist keine
 * Aktion — keine Aktionssperre, kein Duigno/Mission).
 */
function eligibleSummonZones(engine, pi, cardName, opts = {}) {
  const ps = engine?.gs?.players?.[pi];
  const cd = engine?._getCardDB()?.[cardName];
  if (!ps || !cd) return [];
  const pruef = { alsAktion: opts.alsAktion !== false && !opts.platzieren, platzieren: !!opts.platzieren, quelle: opts.quelle, ...(opts.levelOpts ? { levelOpts: opts.levelOpts } : {}) };
  const out = [];
  // Kontrolle statt Seite (Styx 28.9.): mit `opts.nachKontrolle` zaehlen
  // alle Helden, die `pi` kontrolliert — die Eintraege tragen dann
  // `owner` (physische Seite), und der Aufrufer beschwoert mit
  // `heldSeite: z.owner`. Ohne die Option bleibt es bei der eigenen
  // Spalte (Aufrufer, die `owner` noch nicht weitergeben).
  const helden = opts.nachKontrolle && engine.heroesControlledBy
    ? engine.heroesControlledBy(pi)
    : (ps.heroes || []).map((hero, heroIdx) => ({ physOwner: pi, heroIdx, hero }));
  // ★ W62a (Al: „Pintas Effekt erkennt Zonen mit bereits liegenden gleichnamigen Creatures nicht"): mit „Alice, the Transfer Student"
  // (Alice-Teilung des Beschwoerers) ist auch eine BELEGTE Zone ein Landeplatz, in der schon nur Kreaturen GLEICHEN Namens liegen —
  // wie beim Hand-Weg (`validateActionPlay` + `canShareInto`). ★ W63a (Al, 22.10.2026: „erst die geteilte Zone, sofern Alices Effekt aktiv ist,
  // DANN die erste leere"): die geteilten Zonen (`shared: true`) stehen VORN, die freien dahinter (wer `[0]` nimmt, nimmt die geteilte);
  // `opts.geteilt === false` schaltet das ab (Aufrufer, die ausdruecklich einen LEEREN Platz brauchen).
  const { canShareInto } = require('./_alice-shared');
  const { leereZoneReicht } = require('./_multizone-shared');
  const geteilt = [];
  for (const { physOwner, heroIdx: hi, hero } of helden) {
    if (!canHeroSummon(engine, pi, hi, cd, { ...pruef, physOwner })) continue;
    if (engine.isSupportZoneLocked?.(physOwner, hi, { cardName, via: 'summon' })) continue;   // Tri Fecta, Bonded Companion …
    // Die Beschwörungs-Beschränkungen der KREATUR gelten auch hier („You can only summon 1 … per turn", „You can only control 1 …", Pflichtkosten, Sperren): dieselbe Frage wie beim Platzieren
    // (`engine.platzierbar`). Vorher legten First Contact, Slippery Polar, Pinaxolotl … daran vorbei weitere Exemplare. `opts.quelle`: 'hand' (Standard) | 'deck' | 'discard' …; `ohneBedingungen` schaltet es ab.
    if (!opts.ohneBedingungen && engine.platzierbar && !engine.platzierbar(cardName, pi, { seite: physOwner, heroIdx: hi, quelle: opts.quelle || (opts.levelOpts?.pileSide === 'discard' ? 'discard' : 'hand') })) continue;
    const zones = engine.gs.players[physOwner]?.supportZones?.[hi] || [];
    const reicht = leereZoneReicht(engine, physOwner, hi, cardName);   // Land Sharks, Turtle: ohne genug freie Zonen bleibt nur die geteilte
    for (let zi = 0; zi < zones.length; zi++) {
      // v1349: versiegelte Plaetze (Madame Guillotine) zaehlen als belegt.
      if (reicht && !engine.supportSlotBelegt(physOwner, hi, zi)) {
        out.push({
          heroIdx: hi, slotIdx: zi,
          label: `${hero.name} — Slot ${zi + 1}`,
          ...(opts.nachKontrolle ? { owner: physOwner } : {}),
        });
      } else if (opts.geteilt !== false && canShareInto(engine, pi, hi, zi, cardName, physOwner)) {
        const tiefe = (zones[zi] || []).length;
        geteilt.push({
          heroIdx: hi, slotIdx: zi,
          label: `${hero.name} — Slot ${zi + 1} (×${tiefe})`,
          shared: true, stackDepth: tiefe,
          ...(opts.nachKontrolle ? { owner: physOwner } : {}),
        });
      }
    }
  }
  return geteilt.length ? [...geteilt, ...out] : out;
}

/**
 * Als Ruling (Al 26.10.): „Rocky Slime reduziert nur das Level einer einzelnen Kopie!" — die Handkopie von `name`, die der Held der Zone `ziel` (`{ heroIdx, owner? }`) wirklich
 * spielen darf, und zwar die GÜNSTIGSTE (niedrigste Handstufe, bei Gleichstand die erste). Das Heldenstufen-Tor der Zonenliste (`canHeroSummon`) fragt namensweit („irgendeine
 * Kopie genügt"); wer danach eine Kopie aus der Hand nimmt, nimmt diese und nicht die erste nach Namen.
 * @returns {number} Handindex oder -1 (höchstens eine Kopie / keine besteht das Tor → der Aufrufer nimmt die erste Kopie wie bisher)
 */
function kopieFuerHeld(engine, pi, name, ziel) {
  const ps = engine?.gs?.players?.[pi];
  const cd = engine?._getCardDB?.()?.[name];
  if (!ps || !cd || !ziel) return -1;
  const idxs = [];
  (ps.hand || []).forEach((n, i) => { if (n === name) idxs.push(i); });
  if (idxs.length < 2) return -1;
  const feld = ziel.owner ?? pi;
  let beste = -1, besteStufe = Infinity;
  for (const i of idxs) {
    let ok = false;
    try { ok = !!engine.heroMeetsLevelReq(feld, ziel.heroIdx, cd, { handIdx: i, ...(feld !== pi ? { levelSourcePi: pi } : {}) }); } catch { ok = false; }
    if (!ok) continue;
    let stufe = 0;
    try { stufe = engine.effectiveCardLevel(cd, pi, { heroIdx: ziel.heroIdx, handIdx: i }); } catch { stufe = 0; }
    if (stufe < besteStufe) { beste = i; besteStufe = stufe; }
  }
  return beste;
}

/**
 * Reaction-Creature aus der Hand (Spielgestalter 1.1.2027): der Spieler wählt den BESCHWÖRER, wenn mehrere Heroes infrage kommen; die Zone ist immer dessen erste (mit Alice die geteilte vor der
 * ersten freien). Gefragt wird mit genau einer Zone je Hero.
 * @param {object[]} zonen  mögliche Plätze `{ owner?, heroIdx, slotIdx }`, geteilte vorn
 * @returns {Promise<object|null>} der Platz; `null` = abgebrochen
 */
async function beschwoererWaehlen(engine, pi, zonen, cardName, { abbrechbar = true } = {}) {
  const jeHero = [...zonen.reduce((m, z) => { const k = `${z.owner ?? pi}:${z.heroIdx}`; return m.has(k) ? m : m.set(k, z); }, new Map()).values()];
  if (jeHero.length < 2) return jeHero[0] || null;
  const wahl = await engine.promptGeneric(pi, {
    type: 'zonePick', title: cardName, description: `Which Hero summons ${cardName}?`, zones: jeHero, cancellable: abbrechbar, _cpuKreatur: cardName,
  });
  if (!wahl || wahl.cancelled) return abbrechbar ? null : jeHero[0];
  return jeHero.find(z => z.heroIdx === wahl.heroIdx && (z.owner ?? pi) === (wahl.owner ?? pi)) || jeHero.find(z => z.heroIdx === wahl.heroIdx) || (abbrechbar ? null : jeHero[0]);
}

/**
 * „…you may immediately summon this Creature from your hand as an
 * additional Action": eine GANZ NORMALE Beschwoerung (Als Ruling 8.8.),
 * also tauglicher Caster Pflicht, Zone waehlbar, Entnahme ueber die
 * Stapel-Schicht. (v1344 aus `_double-shared.js` hierher verlegt — der
 * Helfer ist nicht Double-spezifisch; `_double-shared` exportiert ihn
 * weiter.)
 *
 * @param {object} [opts]
 *   `source`       — Quellname fuer Log/Prompt
 *   `zonenFilter`  — (zone) → bool, schraenkt die Zonen weiter ein
 *   `reaktion`     — Reaction-Creature: Beschwörer wählen, Zone = seine erste (`beschwoererWaehlen`)
 *   `nachZonenwahl`— async () → void, laeuft NACH der bindenden Wahl und
 *                    VOR der Beschwoerung (Platz fuer den Auftritt). Liefert
 *                    es 'negiert' (die Beschwoerung wurde in einem Gegenreaktions-
 *                    Fenster negiert, Front Soldier), findet sie nicht statt.
 * @returns {Promise<boolean>} beschworen? Abbruch in der Zonenwahl → false.
 */
async function sofortAusHandBeschwoeren(engine, pi, name, opts = {}) {
  const { source, zonenFilter, nachZonenwahl } = opts;
  const ps = engine.gs.players[pi];
  const _q = ps ? engine._rxQuelleFuer(ps, name) : null;   // Hand ODER Crestinas Vorrat (11.11.: alle Hand-Reaktionen auch aus der Extra-Hand)
  if (!ps || !_q) return false;
  // Kontrolle statt Seite (Styx 28.9.): auch ueber uebernommene Helden.
  let zonen = eligibleSummonZones(engine, pi, name, { nachKontrolle: true });
  if (typeof zonenFilter === 'function') zonen = zonen.filter(zonenFilter);
  if (zonen.length === 0) return false;
  let ziel = zonen[0];
  if (opts.reaktion) {   // Reaction-Creature (Front Soldier, Wendy): nur der Beschwörer wird gewählt
    ziel = await beschwoererWaehlen(engine, pi, zonen, name);
    if (!ziel) return false;
  } else if (zonen.length > 1) {
    const wahl = await engine.promptGeneric(pi, {
      type: 'zonePick', title: source || name, _cpuKreatur: name,   // CPU-Platzierungsregel (`zonenNachPlatzRegel` in _cpu.js)
      description: `Summon ${name} into which Support Zone?`,
      zones: zonen, cancellable: true,
    });
    if (!wahl || wahl.cancelled) return false;
    ziel = zonen.find(z => z.heroIdx === wahl.heroIdx && z.slotIdx === wahl.slotIdx
      && (z.owner ?? pi) === (wahl.owner ?? pi)) || null;
    if (!ziel) return false;
  }
  if (typeof nachZonenwahl === 'function' && (await nachZonenwahl(ziel)) === 'negiert') return false;
  // Als Ruling (Al 26.10.): „Rocky Slime reduziert nur das Level einer einzelnen Kopie!" — `eligibleSummonZones` fragt namensweit („irgendeine Kopie genügt"), BESCHWOREN wird aber GENAU EINE Kopie:
  // die günstigste (niedrigste Handstufe), die der gewählte Held wirklich spielen darf — nicht die erste nach Namen (sonst käme eine ungesenkte Kopie durch das Tor der gesenkten).
  const _kopie = _q.ausVorrat ? -1 : kopieFuerHeld(engine, pi, name, ziel);
  const _beschwoerOpts = {
    source: source || name, hookExtras: { _isNormalSummon: false },
    ...(_kopie >= 0 ? { handIdx: _kopie } : {}),
    alsZusatzaktion: true,   // v1349: „as an additional Action" ist eine Aktion
    ...((ziel.owner ?? pi) !== pi ? { heldSeite: ziel.owner } : {}),
  };
  const inst = _q.ausVorrat
    ? await engine.summonFromCreation(pi, name, ziel.heroIdx, ziel.slotIdx, _beschwoerOpts)
    : await engine.summonFromPile(pi, 'hand', name, ziel.heroIdx, ziel.slotIdx, _beschwoerOpts);
  return !!inst;
}

/**
 * ★ W20c: ist `hero` (Objekt oder Adresse `(feld, heroIdx)`) ein von `pi` ABGEGEBENER eigener Held — er steht in der Spalte von `pi`, wird aber von einem anderen
 * kontrolliert (`heroSideOf`: Charme-Marke > dauerhafte Uebernahme > Brettseite)? Dann beschwoert `pi` mit ihm nichts. `controlledBy` (Controlled Attack)
 * zaehlt nicht: dort bleibt der Held beim Besitzer.
 * ★ W22a (Al, 20.10.2026: „Das Ruling vom 14. [gilt]“): die W21a-Verallgemeinerung auf JEDE Spalte ist ZURÜCKGENOMMEN — der Held der Zone einer gestohlenen Kreatur in der
 * Gegenspalte bleibt zulaessig (A09-15, seitenfremde Beschwoerung durch den Kontrolleur der gestorbenen Kreatur); nur ein abgegebener EIGENER Held sperrt.
 */
function heroAbgegeben(engine, pi, heroOrFeld, heroIdx) {
  if (!engine?.heroSideOf) return false;
  const hero = (typeof heroOrFeld === 'number') ? engine.gs?.players?.[heroOrFeld]?.heroes?.[heroIdx] : heroOrFeld;
  if (!hero?.name) return false;
  const feld = (typeof heroOrFeld === 'number') ? heroOrFeld : engine._findHeroOwner?.(hero);
  if (feld !== pi) return false;
  return engine.heroSideOf(feld, hero) !== pi;
}

/**
 * ★ Welle 11 (Al, R5): „… Reaction-Creatures können, sofern sie nichts anderes spezifizieren (der Term 'place' beinhaltet z.B., dass kein
 * aktionsfähiger Hero notwendig ist) NUR von Heroes beschworen werden, die aktionsfähig sind, dasselbe für Effekte, die spezifisch 'summon' sagen."
 * EINE Statusfrage für jedes „summon" eines Helden-Beschwörers: nicht Frozen / Stunned / Webbed / Bound / Berserked (seit Welle 12 ohne Negated) — gleiche Menge wie
 * `canHeroSummon`, für Skripte mit eigener Zonen-/Helden-Auswahl. Bei „place" (Monster Nest, Garius, Steam Dwarf Engineer …) NICHT benutzen.
 */
function heroAgiert(hero, engine = null, pi = null) {
  if (!hero?.name || hero.hp <= 0) return false;
  // ★ W20c (Al, 20.10.2026: „nur der aktuelle Kontrolleur darf mit einem Hero Creatures beschwören"): nennt der Aufrufer den beschwoerenden Spieler `pi`
  // (und die Engine), beschwoert ein an den Gegner ABGEGEBENER EIGENER Held (steht in der Spalte von `pi`, `heroSideOf` ≠ `pi`) fuer `pi` nichts.
  // Helden der Gegenspalte bleiben unberuehrt (uebernommene gelten ohnehin; der Held der Zone einer gestohlenen Kreatur — A09-15, Al 14.10.: seitenfremd
  // beschwoeren — ist weiter zulaessig). Ohne `engine`/`pi` (alte Aufrufer) bleibt die Pruefung rein statusbezogen.
  if (engine && Number.isInteger(pi) && heroAbgegeben(engine, pi, hero)) return false;
  const st = hero.statuses || {};
  // Welle 12 (Al, Rueckfrage 2): „Nein, ein effekt-negierter Held kann ganz normal Aktionen ausführen und also beschwören." — `negated` gehoert nicht
  // mehr zu den sperrenden Status (Frozen / Stunned / Webbed / Bound bleiben). Die harte Form („Abilities negiert") begrenzt nur die STUFE
  // (`beschwoerStufeOk` bzw. `heroMeetsLevelReq`).
  return !(st.frozen || st.stunned || st.webbed || st.bound || st.berserked);   // Berserk: „cannot … summon Creatures" (wie `canHeroSummon`)
}

/**
 * ★ Welle 12 (Al, Rueckfrage 2): „Anders sieht es aus, wenn seine *Abilities* negiert sind - dann kann er nur noch Lv-0-Creatures beschwören, weil ja
 * seine Summoning Magic weg ist." Fuer Skripte mit eigener Held-/Zonenwahl, die KEIN `heroMeetsLevelReq` rufen (Elven Rider, Bomblebee Cluster):
 * ist der Held in der harten Form negiert (`heroAbilityLevelsBlanked`: Standard-`negated`, Stowaway), geht nur Stufe 0.
 * @param {number} physOwner Brettseite des Helden · @param {object} cd Kartendaten der Kreatur
 */
function beschwoerStufeOk(engine, physOwner, heroIdx, cd) {
  if (!cd || (cd.level || 0) <= 0) return true;   // stufe-ok: Kreatur (Beschwörung)
  return !engine.heroAbilityLevelsBlanked(physOwner, heroIdx);
}

/**
 * ★ Welle 12 (Al, Rueckfrage 1 / Sandy Blob): „Nein, nur explizit On-Summon-Effekte triggern Blob." Hat der KARTENTEXT einer Kreatur einen
 * On-Summon-Effekt? Wortlaut: „When you summon/play this Creature …", „When this Creature is summoned/played …" (auch „… from your discard pile",
 * „… via an effect", „… with the effect of X"). Ein technischer `onPlay`-/`beforeSummon`-Haken im Skript ohne solchen Text (Kosten, Zusatzaktion,
 * Aktiv-Effekt, Surprise-Aktivierung) ist KEIN On-Summon-Effekt. Der Text ist die Quelle: `engine._getCardDB()[name].effect`.
 */
// ★ Welle 13 (Al, A1): Kreatur-Surprises („Activate this Surprise …") lösen den Blob nicht aus, AUSSER ihr Kartentext enthält
// ausdrücklich einen On-Summon-/On-Place-Satz („When this Creature is summoned/placed, …"). Darum zählt auch „place/placed".
const ON_SUMMON_TEXT = /\b(?:when|whenever)\b[^.:]*\b(?:you (?:summon|play|place) this (?:creature|card)|this (?:creature|card) (?:is|gets|was) (?:summoned|played|placed))/i;
function hatOnSummonText(cd) {
  return !!(cd && typeof cd.effect === 'string' && ON_SUMMON_TEXT.test(cd.effect.replace(/\s+/g, ' ')));
}

/**
 * ★ Welle 49 (Al, 22.10.2026, Surprise Party): Kreaturen, die laut ihrem Kartentext „NUR unter bestimmten Voraussetzungen" beschworen/gespielt
 * werden koennen (Foresta, Blue-Ice Dragon, Guardian Beasts, Spirits …), sind KEINE legalen Ziele eines Effekts, der „eine Creature findet und
 * platziert" (Surprise Party). Zentrales Praedikat, textgetrieben (Quelle: `cd.effect`), damit neue Karten ohne Nachpflege mitlaufen:
 *  - „(You) can only summon/play this Creature …", „… can only be summoned/played …" (Opfer, Held mit Ascension/Ausruestung, leere Ablage …)
 *  - „cannot be summoned …" / „cannot summon|play this Creature …" (Ifrit, Sparkfly Queen, Elven Rider, Rebelliokai Oblivious Oni)
 *  - Pflichtkosten ohne „may": „Sacrifice … to summon this Creature." (Egg of God), „… defeat it to play this card." (500 Piranhas),
 *    „You must … to summon this Creature." (Pollution Piranha)
 *  - reine Gegnerseiten-Karten: „Summon this card into a free Support Zone of a Hero your opponent controls." (Plant Golem, Elusive Hind)
 * KEIN Treffer: Limits („You can only summon 1 "X" per turn"), Alternativ-Wege mit „may" („You may sacrifice … to summon this Creature as an
 * additional Action"), Reaktions-Beschwoerungen („Immediately summon this Creature … when …"), Zusatzaktions-Klauseln — die Karte bleibt auch normal
 * beschwoerbar. Zusaetzlich zaehlen die Skript-Vertraege `summonOnlyFromHand`, `summonOnlyViaOwnEffect`, `placesOnOpponentBoard`; ein Skript kann
 * das Ergebnis mit `summonOnlyUnderCondition: true|false` ausdruecklich setzen.
 * @param {object} cd Kartendaten · @param {string} [cardName] fuer die Skript-Flags (Standard `cd.name`)
 */
const NUR_UNTER_BEDINGUNG_TEXT = [
  /\bcan only (?:summon|play|place) this (?:creature|card)\b/i,
  /\bcan only be (?:summoned|played|placed)\b/i,
  /\bcannot be (?:summoned|played|placed)\b/i,
  /\bcannot (?:summon|play) this (?:creature|card)\b/i,
  /(?:^|[.!?]\s+)(?:Sacrifice|Discard|Delete|Return|Send|Choose)\b[^.]*?\b(?:to|and) (?:summon|play) this (?:creature|card)\b/i,
  /\bYou must\b[^.]*?\bto (?:summon|play) this (?:creature|card)\b/i,
  /(?:^|[.!?]\s+)Summon this (?:card|creature) into (?:a|the|any) free Support Zone of (?:a|any) Hero your opponent controls/i,
];
function nurUnterBedingungBeschwoerbar(cd, cardName) {
  if (!cd) return false;
  let script = null;
  try { script = require('./_loader').loadCardEffect(cardName || cd.name); } catch { /* ohne Loader nur der Text */ }
  if (typeof script?.summonOnlyUnderCondition === 'boolean') return script.summonOnlyUnderCondition;
  if (script?.summonOnlyFromHand || script?.summonOnlyViaOwnEffect || script?.placesOnOpponentBoard) return true;
  const text = String(cd.effect || '').replace(/\s+/g, ' ');
  return NUR_UNTER_BEDINGUNG_TEXT.some(r => r.test(text));
}

/**
 * Darf `pi` die von Ushabti eingelagerte Kreatur beim Hero (Brettseite `seite`, `heroIdx`) JETZT beschwören? Eine Quelle für Anzeige und Handler: der „corresponding Hero"
 * muss von `pi` kontrolliert werden (auch auf der Gegenseite) und die Beschwörung („as an additional Action") ausführen dürfen (`canHeroSummon`: Status, Berserk, Aktionssperren,
 * Stufe, Helden-Bedingung der Karte). Liefert `{ inst, cardData, zone }` oder null.
 */
function ushabtiBeschwoerbar(engine, pi, seite, heroIdx) {
  const { loadCardEffect } = require('./_loader');
  const inst = engine.ushabtiEingelagert(seite, heroIdx);
  if (!inst || inst.ushabtiTurn >= (engine.gs.turn || 0)) return null;   // nicht im selben Zug
  const hero = engine.gs.players[seite]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0 || engine._isHeroPiggyfied(seite, heroIdx)) return null;
  // Spielgestalter 23.12.2026: „Heroes mit negierten *Abilities* dürfen nicht beschwören" — auch keine Stufe-0-Creature. Ein Hero, dessen Effekt allein negiert ist, darf.
  if (engine.heroAbilityLevelsBlanked(seite, heroIdx)) return null;
  const cardData = require('./_moana-shared').ushabtiKartendaten(engine, inst);
  if (!cardData) return null;
  if (!canHeroSummon(engine, pi, heroIdx, cardData, {
    physOwner: seite, alsAktion: true, levelOpts: { noPlacementBypass: true, ...(seite !== pi ? { levelSourcePi: pi } : {}) },
  })) return null;
  const zone = engine.beschwoerZonenFuer(pi, inst.name, { heroIdx, nurBasis: true, seite })[0];
  if (!zone) return null;
  const script = loadCardEffect(inst.counters?._effectOverride || inst.name);
  if (script?.canSummon && !script.canSummon({ _engine: engine, cardOwner: pi, cardHeroIdx: heroIdx, cardHeroOwner: seite, card: inst })) return null;
  return { inst, cardData, zone };
}

module.exports = { beschwoererWaehlen, ushabtiBeschwoerbar, nurUnterBedingungBeschwoerbar, hatOnSummonText, canHeroSummon, eligibleSummonZones, heroActionLocked, sofortAusHandBeschwoeren, kopieFuerHeld, heroAgiert, heroAbgegeben, beschwoerStufeOk };
