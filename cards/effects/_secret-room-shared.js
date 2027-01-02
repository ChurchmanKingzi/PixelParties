'use strict';
// ═══════════════════════════════════════════
//  GETEILT: DER „GEHEIMRAUM" (Create Secret Room, Als Vorgabe 11.10.)
//
//  „Choose a card from your deck and place it into the user's Surprise Zone face-down. Whenever the user is chosen by an opponent's card or effect, you may add
//   the card you placed to your hand. If the card is a Surprise and the user can use it, you may flip it face-up and activate it instead as if its activation
//   condition was fulfilled."
//
//  Die Engine kennt dafür EINE Marke: `inst.counters.secretRoom = { placer, dauerhaft, turn, by }` auf der Instanz in der Surprise Zone. Alles andere (Zone, Verdecktheit,
//  Anzeige, Zerstörung durch Breakthrough & Co.) ist die gewöhnliche Surprise Zone — nur dass die Karte JEDE Art Karte sein darf (auch eine, die nie eine
//  Surprise war) und eine eigene Auslösung hat.
//
//  ★ Ruling 2.12.2026 (Spielgestalter, ERSETZT Q163): „Eine per Create Secret Room gesetzte Karte wird, solange sie face-down ist, behandelt wie eine Surprise, darf also
//  von allem entfernt/affected werden, was Surprises entfernt/affected." — `engine.zaehltAlsSurprise(inst)` / `engine.istGeheimraumVerdeckt(inst)` (Marke + verdeckt):
//  Trap Sabotage, Detection, Skeleton Archer, Breakthrough, Mizune, Kosten-Spinnen, Alleria, Box Spider, See through the Ruse … zählen, wählen, entfernen, opfern sie.
//  Sie hat aber KEINEN Surprise-Effekt: als Surprise aktiviert (auch erzwungen: Telekinesis, Baby Spider, Brain Spider, Sabrina) wird nur eine Karte mit eigenem Untertyp
//  „Surprise" (`engine.alsSurpriseAktivierbar`). Die Marke fällt beim Verlassen der Surprise Zone (`actionMoveCard`, `aufDieHand`) und bei „Activate now".
//  Die Bausteine:
//
//    place(engine, o)       → legt die gewählte Deckkarte verdeckt in die Surprise Zone des Helden (Karte aus dem Deck des Einsetzenden, Zone auf der
//                             Brettseite des Helden — auch ein geliehener Held), stempelt sie, fliegt Deck → Zone. Gibt die Instanz zurück (oder null).
//    onHeroChosen(engine, …) → das Fenster „Held wurde von einer gegnerischen Karte/einem Effekt GEWÄHLT": `engine._checkSurpriseWindow` ruft es vor den
//                             gewöhnlichen Surprise-Auslösern; ein Treffer nimmt die Karte aus dem normalen Ablauf (kein zweites Angebot).
//
//  Wer den Helden DAUERHAFT übernimmt, tritt an die Stelle des Einsetzenden (`halter`, Spielgestalter 23.12.2026).
//
//  ── KEIN REVEAL, NIRGENDS (Als Vorgabe 11.10.: „der Gegner soll die Karte NICHT sehen, sie wird an keiner Stelle revealed!") ─────────────────
//  Weder beim Einlegen noch beim Zurücknehmen erfährt irgendjemand ausser dem Einsetzenden, welche Karte es ist (die EINZIGE Ausnahme ist das Aktivieren einer Surprise:
//  ihr Aufdecken ist ein gewöhnliches Aktivieren). Das heisst im Einzelnen:
//    • keine `card_reveal`, kein `deckSearchReveal`-Angebot an den Gegner, KEIN `knownToOpponent` an der Karte (der Zustandsversand maskiert sie ihm als „?");
//    • `takeFromPile` und `handZugangSync` laufen mit `geheim: true`: ihre Logzeilen (`pile_take`, `card_added_to_hand`) tragen dann KEINEN Kartennamen (sie gehen an BEIDE
//      Spieler); `actionSetSurpriseFromDeck` läuft über `place`; die eigenen Logzeilen (`secret_room_set`, `secret_room_hand`) tragen keinen
//      Kartennamen;
//    • die Flüge (`play_pile_transfer`) gehen an den Einsetzenden mit der echten Karte, an alle anderen (Gegner, Zuschauer) verdeckt und OHNE Namen (`flugVerdeckt`);
//    • die privaten Abfragen (Kartenwahl, Auslöse-Angebot) tragen `_privat: true`: der Zustandsversand schickt ihren Inhalt (Galerie, Karte, Optionen) nur an den
//      Besitzer (`effectPromptFuer` in server.js).
//
//  ── AUSLÖSER (Als Vorgabe 11.10.) ───────────────────────────────────────
//  „Die Aktivierung regardless of condition erfolgt, wenn der Hero anvisiert wird, genau wie das Auf-die-Hand-Nehmen; dafür dann bei Surprises zwei Optionen,
//  add to hand oder activate now." Das Fenster ist dasselbe wie für jede Surprise („is targeting …", `_checkSurpriseWindow`): jede Wahl des Helden durch eine
//  Karte/einen Effekt des GEGNERS. Nicht ausgelöst wird bei: Flächenschlägen (wählen niemanden), gewählter Kreatur des Helden (nur der Held selbst), eigenen
//  Effekten, einem Helden, den der Einsetzende gerade nicht kontrolliert, und einem Helden, der keine Surprise auslösen darf (tot, Frozen, Stunned, Webbed, Negated).
//
//  ── DIE ZWEI (DREI) OPTIONEN ────────────────────────────────────────────
//    • „Add to hand": die Karte geht auf die Hand des Einsetzenden (Flug Surprise Zone → Hand, für alle anderen verdeckt). Immer möglich.
//    • „Activate now" (nur bei einer SURPRISE, die der Held auch nutzen kann — `_canHeroActivateSurprise`: Stufe, Schule, Zustand, freier Platz bei Creatures):
//      die Karte dreht sich um und wird über den NORMALEN Aktivierungsweg (`_activateSurprise`) ausgelöst, als wäre ihr Auslöser erfüllt: ohne
//      `surpriseTrigger`-Prüfung, aber mit der echten Quelle (`sourceInfo`) des wählenden Effekts — oder, wenn sie auf etwas anderes wartet, wie bei Telekinesis (`ausloeserFuer`). Danach gilt das Übliche (Ablage bzw. Creature ins Feld).
//    • „No": die Karte bleibt liegen und kann beim nächsten Anvisieren erneut genutzt werden.
//  Die Karte kann dabei NICHT zusätzlich nach ihrem eigenen Auslöser angeboten werden: das Fenster hat sie schon behandelt.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { ZONES, isCreatureSource } = require('./_hooks');

const CARD_NAME = 'Create Secret Room';
const MARKE = 'secretRoom';
const FLUG_MS = 700;
const OEFFNEN_MS = 520;        // bis die Tür offen steht (`secret_room_open`)

/** Hat diese Instanz die Geheimraum-Marke? */
function istGeheimraumKarte(inst) {
  return !!inst && inst.zone === ZONES.SURPRISE && !!inst.counters?.[MARKE];
}

/** Wem gehorcht der Held DAUERHAFT (ohne zeitweise Übernahmen)? */
function dauerKontrolleur(engine, seite, heroIdx) {
  return engine.gs.players[seite]?.heroes?.[heroIdx]?.permaControlBy ?? seite;
}

/**
 * „You" der Geheimraum-Karte: der Einsetzende — bis der Held dauerhaft den Kontrolleur wechselt. ★ Spielgestalter 23.12.2026: „bei dauerhafter Übernahme bekommt er auch die Karte in
 * der Surprise Zone ‚gratis dazu'": der neue Kontrolleur sieht sie, nimmt sie auf die Hand oder aktiviert sie. Eine zeitweise Übernahme (Charme, Golden Apple …) gibt ihm nichts davon.
 */
function halter(engine, inst) {
  const m = inst.counters[MARKE];
  const jetzt = dauerKontrolleur(engine, inst.owner, inst.heroIdx);
  return jetzt === (m.dauerhaft ?? inst.owner) ? m.placer : jetzt;
}

/** Die Instanz in der Surprise Zone des Helden (Brettseite `seite`), falls dort eine liegt. */
function zonenInstanz(engine, seite, heroIdx) {
  const name = (engine.gs.players[seite]?.surpriseZones?.[heroIdx] || [])[0];
  if (!name) return null;
  return engine.cardInstances.find(c => c.owner === seite && c.zone === ZONES.SURPRISE && c.heroIdx === heroIdx && c.name === name) || null;
}

/** Ist die Karte eine Surprise (Untertyp), die sich überhaupt aktivieren lässt? */
function istAktivierbareSurprise(engine, name) {
  if (typeof engine.alsSurpriseAktivierbar === 'function') return engine.alsSurpriseAktivierbar(name);
  const cd = engine._getCardDB()[name];
  if (!cd || String(cd.subtype || '').toLowerCase() !== 'surprise') return false;
  const s = loadCardEffect(name);
  return !!(s && s.isSurprise && typeof s.onSurpriseActivate === 'function');
}

/**
 * Ein Kartenflug, den NUR der Einsetzende erkennen darf: er bekommt das Ereignis mit der echten Karte, alle anderen (Gegner, Zuschauer) eine verdeckte Karte
 * ohne Namen (`cardName: '?'`, `faceDown: true` — der Client zeichnet dann den Kartenrücken und liest den Namen nicht).
 */
function flugVerdeckt(engine, placer, daten) {
  const andere = [];
  for (let i = 0; i < engine.playerCount(); i++) if (i !== placer) andere.push(i);
  engine._broadcastEvent('play_pile_transfer', daten, { toPlayers: [placer], toSpectators: false });
  engine._broadcastEvent('play_pile_transfer', { ...daten, cardName: '?', faceDown: true }, { toPlayers: andere });
}

/**
 * Legt `cardName` aus dem Deck des Spielers `pi` verdeckt in die (freie) Surprise Zone des Helden `heroIdx` auf der Brettseite `seite`.
 * Der Aufrufer hat Wahl und Mischen übernommen. Gibt die Instanz zurück oder null (Zone belegt, Karte nicht im Deck, Stapelsperre).
 */
async function place(engine, o) {
  // `o.ohneMarke` (Masterpiece, 12.10.): eine ganz GEWÖHNLICHE verdeckte Surprise aus dem Deck — ohne Geheimraum-Marke (kein „add to hand / activate now"-Angebot beim Anvisieren) —,
  // die der Gegner trotzdem nicht sieht (verdeckte Flüge, Logzeile ohne Kartennamen). `o.logTyp`: eigene Logzeile (ohne Kartennamen).
  // `o.flugMs`: Wartezeit nach dem Flug (Troop Annihilation legt mehrere im eigenen Takt).
  const { pi, seite, heroIdx, cardName, source = CARD_NAME, ohneMarke = false, logTyp = 'secret_room_set', flugMs = FLUG_MS } = o;
  const gs = engine.gs;
  const deckPs = gs.players[pi];
  const zonePs = gs.players[seite];
  const hero = zonePs?.heroes?.[heroIdx];
  if (!deckPs || !zonePs || !hero?.name || hero.hp <= 0) return null;
  if (engine.namenGesperrt(pi, cardName)) return null;                        // Namenssperre, You are the Chosen One!!!
  if (engine.surprisesLockedFor(pi)) return null;                             // Arcane Eyes (Welle 72): der Gegner kontrolliert wirksame Augen — keine Surprise setzen
  if (!zonePs.surpriseZones) zonePs.surpriseZones = [[], [], []];
  if ((zonePs.surpriseZones[heroIdx] || []).length > 0) return null;          // die Zone muss FREI sein (auch bei Bakhm: nicht seine Support Zonen)
  if (!(deckPs.mainDeck || []).includes(cardName)) return null;
  // Stapel-Schicht (Stapelsperren wie Knight [B], Tracking) — mit `geheim`: die Logzeile `pile_take` trägt keinen Kartennamen.
  if (!(await engine.takeFromPile(pi, 'deck', cardName, { source, geheim: true }))) return null;

  engine.zoneEinsetzen(zonePs, heroIdx, null, cardName, { art: 'surprise', ersetzen: true });
  const inst = engine._trackCard(cardName, seite, ZONES.SURPRISE, heroIdx, 0);
  inst.faceDown = true;
  delete inst.knownToOpponent;            // niemand ausser dem Einsetzenden kennt die Karte
  if (seite !== pi) inst.originalOwner = pi;          // geliehener Held: die Karte bleibt die des Einsetzenden (Ablage, Hand)
  inst.counters = inst.counters || {};
  if (!ohneMarke) inst.counters[MARKE] = { placer: pi, dauerhaft: dauerKontrolleur(engine, seite, heroIdx), turn: gs.turn || 0, by: source };

  flugVerdeckt(engine, pi, {
    owner: seite, cardName, from: 'deck', to: 'surprise', toHeroIdx: heroIdx, toSlotIdx: 0,
    ...(seite !== pi ? { fromOwner: pi, toOwner: seite } : {}),
  });
  engine.log(logTyp, { player: deckPs.username, hero: hero.name, by: source });      // KEIN Kartenname
  engine.sync();
  if (flugMs > 0) await engine._delay(flugMs);

  await engine.runHooks('onCardEnterZone', {
    enteringCard: inst, toZone: 'surprise', toHeroIdx: heroIdx, _skipReactionCheck: true,
  });
  return inst;
}

/** Darf der Held jetzt „reagieren" wie bei einer Surprise? (lebend, nicht Frozen/Stunned/Webbed — Welle 13: Negated sperrt nicht mehr —, keine Reaktionssperre) */
function heldDarfReagieren(engine, seite, heroIdx, reaktor) {
  if (engine._reaktionGesperrt && engine._reaktionGesperrt(reaktor)) return false;
  const hero = engine.gs.players[seite]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  if (hero.statuses?.frozen || hero.statuses?.stunned || hero.statuses?.webbed) return false;   // W13 (Al, A2): `negated` sperrt die Reaktion nicht mehr
  return true;
}

/** Die Karte aus der Surprise Zone auf die Hand des Einsetzenden — ohne Reveal (kein Kartenname im Flug an Dritte, keine Logzeile mit Namen). */
async function aufDieHand(engine, inst, placer) {
  const gs = engine.gs;
  const seite = inst.owner, heroIdx = inst.heroIdx, name = inst.name;
  const zonePs = gs.players[seite];
  const handPs = gs.players[placer];
  const handIdx = (handPs.hand || []).length;
  flugVerdeckt(engine, placer, {
    owner: placer, cardName: name, from: 'surprise', to: 'hand', fromHeroIdx: heroIdx, toHandIdx: handIdx,
    ...(seite !== placer ? { fromOwner: seite, toOwner: placer } : {}),
  });
  await engine._delay(FLUG_MS * 0.6);
  const z = zonePs.surpriseZones?.[heroIdx];
  if (Array.isArray(z)) engine.zoneEntnehmen(zonePs, heroIdx, null, name, { art: 'surprise' });
  const herkunft = inst.originalOwner ?? seite;
  delete inst.counters[MARKE];
  engine._untrackCard(inst.id);
  // Über die Stapel-Schicht auf die Hand; `geheim`: die Logzeile `card_added_to_hand` trägt keinen Kartennamen.
  await engine.handZugangFenster(placer, name, { von: 'surprise', source: CARD_NAME, geheim: true, ...(herkunft != null && herkunft !== placer ? { originalOwner: herkunft } : {}) });
  engine.sync();
}

/**
 * „… as if its activation condition was fulfilled": mit welchem Auslöser löst `name` auf, wenn sie jetzt aktiviert wird? `null` = sie könnte nichts bewirken, „Activate now" wird nicht angeboten.
 *  • Die Wahl des Nutzers IST ihre Bedingung, oder sie antwortet überhaupt auf „chosen/hit by": die echte Quelle (Angreifer, zu negierender Effekt).
 *  • Sie wartet auf etwas ganz anderes (Heilung, Status, Suche, Ability …): wie bei Telekinesis frei gewähltes Ziel, Kosten bezahlt, nichts zu negieren (Spielgestalter 25.12.2026, Nr. 119 und 136).
 */
function ausloeserFuer(engine, name, { seite, heroIdx, reaktor, sourceInfo }) {
  const script = loadCardEffect(name);
  const eigener = typeof script.surpriseTrigger === 'function';
  if (eigener && script.surpriseTrigger(engine.gs, reaktor, heroIdx, sourceInfo, engine, seite)) return sourceInfo;
  const andererAnlass = !eigener || script.nurKettenfenster || Object.keys(script).some(k => k !== 'surpriseTrigger' && /^surprise[A-Z]\w*Trigger$/.test(k));
  if ((script.isSurpriseRedirect || script.isSurpriseNegation) && isCreatureSource(engine, sourceInfo.cardInstance)) return sourceInfo;   // Rolling Boulder, Shield of Wisdom: auf Creature-Effekte
  const frei = script.canTelekinesisActivate;
  if (frei === false) return null;
  if (!andererAnlass) return sourceInfo;
  if (typeof frei === 'function' && !frei(engine, reaktor, { seite, heroIdx })) return null;
  return { telekinesis: true, activatorIdx: engine.opponentOf(reaktor) };
}

/**
 * Das Fenster „der Held wurde gewählt". Wird von `_checkSurpriseWindow` je Kandidat der Surprise Zone gerufen.
 * @returns {Promise<{handled:boolean, effectNegated?:boolean, liegtNoch?:boolean}>} `handled` = die Karte war eine Geheimraum-Karte UND das Angebot wurde gemacht
 *          (egal wie entschieden) — der Aufrufer bietet sie dann nicht noch einmal gewöhnlich an.
 */
async function onHeroChosen(engine, o) {
  const { tOwner, tHeroIdx, hostHeroIdx, sourceInfo, sourceCard, viaCreature } = o;
  // ★ Ruling 2.12.2026 (Spielgestalter: „Brain Spider soll NICHT erlauben, dass andere Heroes den Secret Room auslösen"): „Whenever the USER is chosen" — nur der Held, in dessen
  // Surprise Zone die Karte liegt. Brain Spider leiht Geschwisterhelden nur gewöhnliche Surprises (nach ihrem eigenen Auslöser), nicht dieses Fenster.
  if (hostHeroIdx !== tHeroIdx) return { handled: false };
  const inst = zonenInstanz(engine, tOwner, hostHeroIdx);
  if (!istGeheimraumKarte(inst)) return { handled: false };
  if (viaCreature) return { handled: false };                 // nur der HELD selbst
  if (sourceCard?._isAoeCheck) return { handled: false };     // ein Flächenschlag wählt niemanden
  const placer = halter(engine, inst);
  // „by an opponent's card or effect": der Handelnde ist ein Gegner des Einsetzenden.
  const quelle = sourceInfo?.controller;
  if (!Number.isInteger(quelle) || quelle < 0 || quelle === placer || !engine.opponentsOf(placer).includes(quelle)) return { handled: false };
  // Der Held muss dem Einsetzenden gehorchen und reagieren dürfen.
  const reaktor = engine.surpriseKontrolleur(tOwner, tHeroIdx);
  if (reaktor !== placer) return { handled: false };
  if (!heldDarfReagieren(engine, tOwner, tHeroIdx, reaktor)) return { handled: false };

  const name = inst.name;
  const heroName = engine.gs.players[tOwner].heroes[tHeroIdx].name;
  const ausloeser = istAktivierbareSurprise(engine, name) && engine._canHeroActivateSurprise(tOwner, tHeroIdx, name, { reaktor })
    ? ausloeserFuer(engine, name, { seite: tOwner, heroIdx: tHeroIdx, reaktor, sourceInfo }) : null;
  const kannAktivieren = !!ausloeser;
  const kannNehmen = !engine.handZugangGesperrt(placer);   // Kazena, Navigation …: „cannot … add cards to your hand"
  if (!kannNehmen && !kannAktivieren) return { handled: false };
  // Entscheidet Gerrymander für den Besitzer, darf er den Namen der verdeckten Karte nicht sehen.
  const fremdWahl = engine._gerryGegner(reaktor) != null, gezeigt = fremdWahl ? 'the hidden card' : name;
  const options = !kannNehmen ? [] : [
    { id: 'hand', label: '✋ Add to hand', description: `Take ${gezeigt} into your hand.`, color: '#44aaff' },
  ];
  if (kannAktivieren) options.push({ id: 'activate', label: '💥 Activate now', description: `Flip ${gezeigt} face-up and activate it as if its activation condition was fulfilled.`, color: '#ff6644' });
  options.push({ id: 'no', label: '🚪 Leave it', description: 'The card stays in the Surprise Zone.', color: '#888888' });
  const srcName = sourceInfo?.cardName || 'An effect';
  const wahl = await engine.promptGeneric(reaktor, {
    type: 'optionPicker', title: CARD_NAME, showCard: fremdWahl ? CARD_NAME : name, gerrymanderEligible: true, _privat: true,        // `_privat`: Inhalt nur für den Besitzer (effectPromptFuer)
    description: `${srcName} is choosing ${heroName}! ${!kannNehmen ? 'Activate the hidden card now?' : kannAktivieren ? 'Add the hidden card to your hand or activate it now?' : 'Add the hidden card to your hand?'}`,
    options, cancellable: true, _hostSeite: tOwner,
  });
  const id = wahl && !wahl.cancelled ? (wahl.optionId || wahl.id || wahl.selected || wahl.option) : 'no';

  if (id === 'hand' || id === 'activate') {
    // Die Tür geht auf (gleiche Animation wie beim Einlegen), während die Karte herauskommt.
    engine._broadcastEvent('play_zone_animation', {
      type: 'secret_room_open', zoneType: 'board', owner: tOwner, heroIdx: -1, zoneSlot: -1, duration: 1000,
      targets: [{ owner: tOwner, heroIdx: hostHeroIdx, zoneType: 'surprise' }],
      originOwner: tOwner, originHeroIdx: hostHeroIdx, originZoneSlot: -1,
    });
    await engine._delay(OEFFNEN_MS);
  }

  if (id === 'hand' && kannNehmen) {
    await aufDieHand(engine, inst, placer);
    engine.log('secret_room_hand', { player: engine.gs.players[placer]?.username, hero: heroName, by: srcName });      // KEIN Kartenname
    return { handled: true };
  }
  if (id === 'activate' && kannAktivieren) {
    delete inst.counters[MARKE];      // die Karte ist ab jetzt eine gewöhnliche Surprise im Ablauf
    // Aktivieren deckt die Surprise auf (gewöhnliches `_activateSurprise`) — erst DANN darf der Name ins Log.
    engine.log('secret_room_activate', { player: engine.gs.players[placer]?.username, hero: heroName, card: name, by: srcName });
    const script = loadCardEffect(name);
    const res = await engine._activateSurprise(
      tOwner, tHeroIdx, name, ausloeser, script,
      hostHeroIdx !== tHeroIdx ? { hostHeroIdx } : {},
    );
    return { handled: true, effectNegated: !!res?.effectNegated };
  }
  return { handled: true, liegtNoch: true };
}

module.exports = { CARD_NAME, MARKE, halter, istGeheimraumKarte, zonenInstanz, istAktivierbareSurprise, place, heldDarfReagieren, aufDieHand, onHeroChosen, flugVerdeckt };
