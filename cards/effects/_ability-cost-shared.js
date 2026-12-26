// ═══════════════════════════════════════════
//  SHARED: Karten, die mit ABILITIES / EQUIPS bezahlen (v804)
//
//  „Send any number of Artifacts equipped and Abilities attached to
//   the user" (Weapon Storm), „Send 3/2/1 Abilities from that Hero"
//   (Barrier of Faith) — die Brett-Schleife aus Weapon Absorption als
//  Modul: ein Klick schickt EINE Karte (bei Ability-Stapeln die
//  oberste Kopie), dann neu fragen; „✓ Done" erst, wenn das Minimum
//  erreicht ist. Jeder Prompt traegt den `_abilityCost`-Vertrag, damit
//  der Ability-Kosten-Lernkanal (v801) mitentscheidet und mitlernt.
//
//  Senden laeuft ueber `discardAbilityTopCopy` / `sendBoardCardToDiscard`
//  (v800) — Leave-Hooks, Untracking, `onBoardSentToDiscard` inklusive.
// ═══════════════════════════════════════════

const { ZONES } = require('./_hooks');

/**
 * Was der Held schicken darf.
 *   abilities: Eintraege aus `getAbilityTargets` (je Slot einer,
 *              `level` = Stapelhoehe; Cloak-of-Edge-Karten zaehlen als Ability)
 *   equips:    Artefakte mit Subtype Equipment in seinen Support Zones,
 *              die nicht schon als Ability zaehlen
 */
function sendables(engine, pi, heroIdx) {
  const db = engine._getCardDB();
  const abilities = engine.getAbilityTargets(pi, { heroIdx });
  const abilityInstIds = new Set(abilities.map(a => a.cardInstance?.id).filter(Boolean));
  const equips = engine.getArtifactTargets(pi, { heroIdx }).filter(t => {
    if (!t.cardInstance || t.cardInstance.zone !== ZONES.SUPPORT) return false;
    if (abilityInstIds.has(t.cardInstance.id)) return false;
    if (t.cardInstance.counters?.immovable || t.cardInstance.counters?._cardinalImmune) return false;
    const cd = engine.getEffectiveCardData(t.cardInstance) || db[t.cardName];
    return String(cd?.subtype || '').toLowerCase() === 'equipment' || engine.istEquipArtifact(t.cardInstance);   // auch ein als Artifact angelegter Hero
  });
  return { abilities, equips };
}

/** Zahl der einzelnen Ability-KARTEN (Stapel zaehlen mit ihrer Hoehe). */
function abilityCardCount(abilities) {
  // `level` = Stapelhoehe — in Ability-Zonen UND bei echten Ability-
  // Stapeln in Support Zones (Xal, Xalibur); Cloak-of-Edge-Karten 1.
  return abilities.reduce((n, a) => n + (a.level || 1), 0);   // stufe-ok: Ability-Stapelstufe, kein Spell
}

/** W73d (Leafagami Snake): wie viele Kopien dieses Ability-Eintrags wurden in dieser Schleife schon (geschützt) „abgeworfen"? */
function geschuetzteKopien(engine, a) {
  const set = engine._laubGeschuetzt;
  if (!set || !set.size) return 0;
  let n = 0;
  for (const c of engine.cardInstances || []) {
    if (set.has(c.id) && c.owner === a.owner && c.heroIdx === a.heroIdx && c.zoneSlot === a.slotIdx && c.zone === ZONES.ABILITY) n++;
  }
  return n;
}

/**
 * Helden, die `pi` DAUERHAFT kontrolliert (Patty): eigene Spalte ohne die abgegebenen, plus die aus der Gegenspalte uebernommenen (`permaControlBy`,
 * Paraseed Control). Temporaer gesteuerte Helden (Charme, Love Shot, Styx …) zaehlen nicht — ihre Abilities sind ohnehin geschuetzt
 * (`abilityZoneGeschuetzt`). Gefallene Helden zaehlen mit (ihre Karte liegt weiter auf dem Brett). Die Abilities liegen in der Spalte des Vorbesitzers (`physOwner`).
 * @returns {Array<{physOwner:number, heroIdx:number, hero:object}>}
 */
function permanentHeroes(engine, pi) {
  return engine.heroesControlledBy(pi, { permanentOnly: true })
    .filter(h => h.hero?.name && !engine.istTemporaerGesteuert(h.hero));
}

function targetsFor(engine, pi, heroIdx, kinds, heroes) {
  // Mehrere Helden (Patty): die Ziele aller Helden zusammen; `heroes` = [{ physOwner, heroIdx }] oder eine Funktion, die sie liefert (je Durchlauf neu gefragt).
  const liste = typeof heroes === 'function' ? heroes() : heroes;
  if (Array.isArray(liste)) return liste.flatMap(h => targetsFor(engine, h.physOwner, h.heroIdx, kinds));
  const { abilities, equips } = sendables(engine, pi, heroIdx);
  const out = [];
  if (kinds.includes('ability')) {
    for (const a of abilities) {
      if (a.zoneKind !== 'support' && geschuetzteKopien(engine, a) >= (a.level || 1)) continue;   // alle Kopien dieses Platzes schon „abgeworfen" (geschützt)   // stufe-ok: Ability-Stapelstufe, kein Spell
      // Support-STAPEL (Xal, Xalibur): je Karte eine Instanz, im Eintrag nur durch EINE vertreten — erst ausblenden, wenn ALLE Kopien des Stapels geschützt sind
      // (sonst bezahlt ein Stapel der Höhe 2 nur einmal, und die Kosten bleiben unvollständig). Eine einzelne Karte (Cloak of Edge) ist der Sonderfall Höhe 1.
      if (a.zoneKind === 'support' && a.cardInstance && engine._laubGeschuetzt && engine._laubGeschuetzt.size) {
        const v = a.cardInstance;
        const kopien = (engine.cardInstances || []).filter(c => c.zone === ZONES.SUPPORT && engine.physicalSide(c) === engine.physicalSide(v) && c.heroIdx === v.heroIdx && c.zoneSlot === v.zoneSlot && c.name === v.name);
        if (kopien.length > 0 && kopien.every(c => engine._laubGeschuetzt.has(c.id))) continue;
      }
      out.push({
        id: a.id, type: a.type, owner: a.owner, heroIdx: a.heroIdx, slotIdx: a.slotIdx,
        cardName: a.cardName, cardInstance: a.cardInstance || undefined,
        _send: { kind: 'ability', entry: a },
      });
    }
  }
  if (kinds.includes('equip')) {
    for (const e of equips) {
      out.push({
        id: e.id, type: 'equip', owner: e.owner, heroIdx: e.heroIdx, slotIdx: e.slotIdx,
        cardName: e.cardName, cardInstance: e.cardInstance,
        ...(e._erlaubteInstanzen ? { _erlaubteInstanzen: e._erlaubteInstanzen } : {}),   // Darions Stapel: nur die Artifacts darin (Cloak of Edge zählt als Ability)
        _send: { kind: 'equip', inst: e.cardInstance },
      });
    }
  }
  return out;
}

/**
 * Die Schleife.
 * @param opts.cardName     Titel / Kanal-Schluessel
 * @param opts.kinds        ['ability'] | ['ability','equip']
 * @param opts.min          Mindestzahl zu schickender Karten (Abilities
 *                          zaehlen immer, Equips nur wenn erlaubt)
 * @param opts.max          Hoechstzahl (Infinity = „any number")
 * @param opts.amount       anstehender Schaden fuer den Lernkanal (0 = keiner)
 * @param opts.confirmLabel Button-Text
 * @param opts.describe     (sent, abilitiesSent, remaining) → Beschreibung
 * @param opts.sourceOwner  Verursacher, falls nicht der Waehlende (v1335)
 * @param opts.heroOwner    Brettseite des Helden, falls nicht `pi` (Als Befund 29.9.: geliehener Held)
 * @param opts.heroes       statt EINES Helden mehrere: `[{ physOwner, heroIdx }]` oder eine Funktion, die sie je Durchlauf liefert (Patty: alle dauerhaft kontrollierten Helden, `permanentHeroes`)
 * @param opts.onSent       `(ziel) => void`, nach jeder tatsaechlich bezahlten Karte (Patty merkt sich den Helden der ersten Ability; `opts.heroes` liefert danach nur noch ihn)
 * @returns {{sent, abilitiesSent, equipsSent, aborted}}
 */
async function sendCardsLoop(engine, pi, heroIdx, opts) {
  // W73d: Schutz-Menge für die Dauer der Schleife (Leafagami Snake lässt Abilities liegen — dieselbe Karte darf nicht mehrfach „bezahlen")
  return mitLaubSchutz(engine, () => engine.gemeinsamerAbgang(null, () => sendCardsLoopKern(engine, pi, heroIdx, opts)));   // Trident-Spirit: eine Frage für die ganze Schleife
}

/** Eigene Abwurf-Schleifen über Abilities (Weapon Absorption, Quest of the Chosen One): dieselbe Schutz-Menge — sonst wirft man eine von Leafagami Snake geschützte Karte endlos ab. */
async function mitLaubSchutz(engine, fn) {
  const laubVorher = engine._laubGeschuetzt;
  engine._laubGeschuetzt = new Set();
  try { return await fn(); }
  finally { engine._laubGeschuetzt = laubVorher; }
}

async function sendCardsLoopKern(engine, pi, heroIdx, opts) {
  const kinds = opts.kinds || ['ability', 'equip'];
  const min = Math.max(0, opts.min || 0);
  const max = opts.max == null ? Infinity : opts.max;
  let sent = 0, abilitiesSent = 0, equipsSent = 0, schleifen = 0, aborted = false;
  while (schleifen++ < 40 && sent < max) {
    const ziele = targetsFor(engine, opts.heroOwner ?? pi, heroIdx, kinds, opts.heroes);   // Als Befund 29.9.: Brettseite des Helden; `opts.heroes`: mehrere Helden (Patty)
    if (ziele.length === 0) break;
    const remaining = Math.max(0, min - sent);
    const fertigErlaubt = remaining === 0 && sent > 0;
    // ★ ABBRUCH VOR DER ERSTEN KARTE (v1009, Als Vorgabe 12.9.).
    // `opts.cancelAtZero` macht den ERSTEN Waehler abbrechbar: wer es
    // sich anders ueberlegt, bevor irgendetwas abgelegt ist, kommt ohne
    // Verlust heraus — der Aufrufer bekommt `{ aborted: true, sent: 0 }`
    // und laesst seine Karte nicht aufloesen. Danach ist Schluss damit:
    // ab der ersten abgelegten Karte heisst der Knopf wieder „Done" und
    // beendet nur das Sammeln (Lehre 6.9. bei Weapon Storm).
    const abbruchErlaubt = sent === 0 && !!opts.cancelAtZero;
    const gewaehlt = await engine.promptEffectTarget(pi, ziele, {
      title: opts.cardName,
      description: opts.describe ? opts.describe(sent, abilitiesSent, remaining) : '',
      confirmLabel: opts.confirmLabel || '📤 Send',
      confirmClass: opts.confirmClass || 'btn-info',
      cancelLabel: abbruchErlaubt ? (opts.cancelAtZeroLabel || '✕ CANCEL') : '✓ Done',
      cancellable: fertigErlaubt || abbruchErlaubt,
      previewCardName: opts.cardName,
      autoConfirm: true,
      maxTotal: 1,
      minRequired: 1,
      _abilityCost: {
        cardName: opts.cardName, heroIdx, sent, abilitiesSent, amount: opts.amount || 0,
        needMore: remaining > 0, wisdomPending: false,
        max: Number.isFinite(max) ? max : undefined,
      },
    });
    // „✓ Done" kommt vom Client als null (Cancel-Pfad des Pickers) —
    // das ist ein regulaeres Aufhoeren, KEIN Abbruch (Als Befund 6.9.:
    // Weapon Storm brach nach „Done" den ganzen Angriff ab). Abbruch
    // ist nur die stillgelegte Engine.
    if (gewaehlt == null) {
      if (engine._aborted) { aborted = true; break; }
      if (abbruchErlaubt) { aborted = true; break; }     // ★ echter Abbruch
      if (fertigErlaubt) break;
      continue;
    }
    if (gewaehlt.length === 0) {
      if (abbruchErlaubt) { aborted = true; break; }     // ★ echter Abbruch
      if (fertigErlaubt) break;
      continue;
    }
    const ziel = ziele.find(z => z.id === gewaehlt[0]);
    if (!ziel?._send) continue;
    let weg = false;
    const negiertVor = engine.zerstoerungenNegiert;
    if (ziel._send.kind === 'ability') {
      // v1335: `opts.sourceOwner` — wenn ein FREMDER Effekt den Spieler zum
      // Ablegen zwingt (Memory Wipe), ist der Verursacher dessen Besitzer.
      weg = await engine.discardAbilityTopCopy(ziel._send.entry, { source: opts.cardName, sourceOwner: opts.sourceOwner ?? pi });
      if (weg) abilitiesSent++;
    } else {
      // Darion: die Wahl im Stapel (`_disambiguateStackedTargets`) steht am gewaehlten Ziel; `_send.inst` ist nur die Instanz beim Aufzaehlen (die oberste).
      weg = await engine.sendBoardCardToDiscard(ziel.cardInstance || ziel._send.inst, { source: opts.cardName, sourceOwner: opts.sourceOwner ?? pi });
      if (weg) equipsSent++;
    }
    // Blessing of the Sun hat den Effekt des Gegners negiert (die Karte liegt noch da, auch wenn `weg` für „bezahlt" steht): jede weitere Abfrage wäre wirkungslos.
    if (opts.sourceOwner != null && opts.sourceOwner !== pi && engine.gs._blessingSchild?.[pi]) {
      if (weg && ziel._send.kind === 'ability') abilitiesSent--; else if (weg) equipsSent--;
      break;
    }
    if (engine.zerstoerungenNegiert > negiertVor) break;   // Enhanced Guard Dog hat den Effekt negiert: nicht noch einmal fragen
    if (!weg) continue;
    sent++;
    if (typeof opts.onSent === 'function') opts.onSent(ziel);
    engine.sync();
    await engine._delay(350);
  }
  return { sent, abilitiesSent, equipsSent, aborted };
}

/**
 * CPU-Rueckfall fuer `cpuResponse('effectTarget')` einer zahlenden
 * Karte, wenn der Lernkanal keine Meinung hat: Pflichtsendungen
 * zuerst (Ability, wenn eine gefordert ist), Equips vor Abilities,
 * Abilities der eigenen Kartenschule zuletzt; aufhoeren, sobald
 * `wantMore(state)` false sagt und Aufhoeren erlaubt ist.
 * Im Puzzle: undefined (Engine-Standard, alles schicken).
 */
function cpuSendFallback(engine, promptData, { school, wantMore } = {}) {
  const { validTargets, config } = promptData || {};
  const st = config?._abilityCost;
  if (!st || !Array.isArray(validTargets) || validTargets.length === 0) return undefined;
  if (engine.isPuzzle) return undefined;
  const more = st.needMore || st.sent === 0 || (typeof wantMore === 'function' ? wantMore(st) : false);
  if (!more && config.cancellable) return [];
  const rank = (t) => t.type === 'equip' ? 0 : (school && t.cardName === school ? 2 : 1);
  const sorted = validTargets.slice().sort((a, b) => rank(a) - rank(b));
  const pick = st.needMore ? (sorted.find(t => t.type !== 'equip') || sorted[0]) : sorted[0];
  return pick ? [pick.id] : [];
}

module.exports = { mitLaubSchutz, sendables, abilityCardCount, targetsFor, sendCardsLoop, cpuSendFallback, permanentHeroes };
