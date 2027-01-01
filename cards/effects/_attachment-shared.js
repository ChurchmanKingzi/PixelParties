const { isSeat } = require('./_opp');   // N-Spieler: gültiger Sitzindex
const { loadCardEffect } = require('./_loader');
// ═══════════════════════════════════════════
//  GETEILT: Attachment-Spells anlegen — DIE eine Auslegung (v650)
//
//  Ein Spell mit Subtyp „Attachment" bleibt nach dem Guss in einer
//  Support Zone liegen. Bis v649 baute jede Karte den Vorgang selbst
//  nach (13 Kopien, zwei davon ohne Anti-Magic-Pruefung, nur eine mit
//  den Drop-Hinweisen des Servers). Jetzt gibt es drei Bausteine, aus
//  denen jedes Attachment seinen `onPlay` zusammensetzt:
//
//    pickAttachmentHost(ctx, CARD_NAME, opts) → { owner, heroIdx, slotIdx } | null
//      Wer TRAEGT die Karte? Baut die Zielliste (Seiten ueber
//      `opts.sides`, Helden ueber `opts.heroFilter(hero, hi, side)`),
//      liest die Drop-Hinweise des Servers (`gs._attachmentHeroIdx` /
//      `gs._attachmentZoneSlot` — beim Ziehen auf Held oder Zone),
//      entscheidet automatisch, wenn nur ein Platz in Frage kommt, und
//      fragt sonst per Prompt (Held = linkester freier Platz, oder eine
//      konkrete Zone). Setzt bei Abbruch `gs._spellCancelled` (die Karte
//      geht zurueck auf die Hand) und gibt null zurueck.
//
//    placeAttachment(ctx, CARD_NAME, host, opts) → inst | null
//      Legt die Karte in die Zone: Anti-Magic-Schutz des Wirts
//      (`_isHeroSpellProtected`, ueberspringbar mit
//      `opts.skipMagicImmune`), Zone-Push (bei belegtem Wunschplatz der
//      naechste freie), Hand-Instanz austragen, Instanz in der Support
//      Zone tracken (Besitzer = WIRT-Seite, `originalOwner` = Caster —
//      das ist das Modell, das die bestehenden Attachments nutzen),
//      `gs._spellPlacedOnBoard` (sonst schickt doPlaySpell den Spell in
//      den Discard), optionaler Auftritt, `onCardEnterZone`.
//
//    attachToHero(ctx, CARD_NAME, opts) → { host, inst } | null
//      Beides hintereinander — der Normalfall ohne Zwischenlogik.
//
//    attachmentHostsFor(gs, pi, engine, opts) → [{ heroIdx, slotIdx }]
//      Empfaenger-Zonen fuers Ziehen (Engine-Vertrag `attachmentHosts`);
//      dieselbe Zielliste wie der Picker, nur EIGENE Seite (der Client
//      hebt fremde Zonen ueber diesen Vertrag nicht hervor).
//
//  Vertrag fuer die Karte: `activeIn` muss 'hand' enthalten (sonst
//  feuert `onPlay` nicht), und ein `spellPlayCondition`, das
//  `attachmentHostsFor(...).length > 0` prueft, haelt die Karte grau,
//  wenn kein Platz frei ist.
// ═══════════════════════════════════════════

/** Platzhalter „irgendein Zauber mit Subtyp Attachment" fuer Wirtslisten ohne Kartennamen. */
const ANHAENGSEL_BELIEBIG = 'Light Ball';

// Mit `engine` + `seite` + `cardName`: Tempeste Moana öffnet Anhängseln auch die Zusatzzonen (Flying Island, `_moana-shared.js`).
function freeSlots(ps, heroIdx, engine = null, seite = null, cardName = null) {
  const slots = ps?.supportZones?.[heroIdx] || [];
  const out = [];
  const n = (engine && seite != null && cardName) ? require('./_moana-shared').anlegeZonenZahl(engine, seite, heroIdx, cardName) : require('./_hooks').grundZonen(ps, heroIdx);
  for (let si = 0; si < n; si++) if (!slots[si] || slots[si].length === 0) out.push(si);
  return out;
}

/**
 * Alle in Frage kommenden Plaetze: [{ side, heroIdx, slotIdx }].
 *
 * Als Vorgabe 29.9.: Ohne `opts.sides` („attach to a Hero you control")
 * kommen zu den eigenen Helden die UEBERNOMMENEN der Gegenseite hinzu,
 * deren Uebernahme `ausruesten` erlaubt (Styx, Golden Apple, FTCD …;
 * Charme und Love Shot nicht) — mit ihrer Brettseite als `side`.
 * `heroFilter` bekommt die Seite als drittes Argument und muss sie
 * pruefen, wenn er nur Indizes vergleicht. `opts.nurEigene` schaltet das ab.
 *
 * `opts.nutzer`: „Attach this card to THE USER" — der übernommene Hero, der die Karte gerade wirkt (`gs._wirkerSeite`), ist immer ein Wirt, auch wenn die Übernahme sonst kein Anlegen
 * erlaubt (Love Shot, Spielgestalter 24.12.2026); nur „unaffected by your cards" (Golden Apple …) und gesperrte Zonen (Charme Lv3) halten ihn heraus.
 *
 * `opts.anhaengsel` = Kartenname. Nur Karten OHNE Subtyp Attachment muessen ihn nennen (Alliance …): fuer sie oeffnet Tempeste Moana die
 * Zusatzzonen von Flying Island nicht (`_moana-shared.js`).
 */
function candidateHosts(gs, pi, engine, opts = {}) {
  const sides = opts.sides || [pi];
  const out = [];
  const nimm = (side, hi) => {
    const ps = gs.players[side];
    const h = ps?.heroes?.[hi];
    if (!h?.name || h.hp <= 0) return;
    // ATT-14: Charme Lv3 („It and its Support Zones are unaffected by other cards and effects"): der uebernommene Held ist kein Wirt — sonst liefen die Karten-eigenen Schritte
    // VOR dem Anlegen (Anti Magic loest die Spells des Wirts ab) trotz Sperre. `placeAttachment` hat denselben Riegel fuer Wege ohne Wirtswahl.
    if (engine?.heroZonenGeschuetzt?.(side, hi)) return;
    if (!opts.nutzer && engine?.heldUnwaehlbar?.(side, hi)) return;   // Jack nach einem Hero-Kill: nur „Attach this card to THE USER" geht noch (Entscheidung 170)
    // W25a (N1-11, Al 21.10.2026: „geht immer nach aktueller Kontrolle"): „Attach … to a Hero you control" — ein an den Gegner (dauerhaft oder
    // zeitweise) abgegebener eigener Held in der eigenen Spalte ist kein Wirt; uebernommene Gegnerhelden kommen ueber `fremdAusruestHelden` hinzu.
    if (!opts.sides && side === pi && typeof engine?.heroSideOf === 'function' && engine.heroSideOf(side, h) !== pi) return;
    // W31a (Al, 22.10.2026): Form „one of your Heroes" (nicht „a Hero you control"): ein uebernommener Held, der durch die Kontrolle ausdruecklich immun gegen eigene
    // Karten/Effekte ist (Charme Lv3, Golden Apple, Sixth Circle), ist kein Wirt — `opts.ausserImmun` (Siege).
    if (opts.ausserImmun && !opts.sides && typeof engine?.heroImmunGegenEigene === 'function' && engine.heroImmunGegenEigene(side, hi, pi)) return;
    if (opts.heroFilter && !opts.heroFilter(h, hi, side, engine)) return;
    // ★ 18.12.2026 (Tri Ad/Tri Fecta: „Cards cannot be placed into this Hero's Support Zones"): eine gesperrte Spalte ist kein Wirt — weder im Picker noch in der
    // Drop-Hervorhebung (`attachmentHostsFor`) noch in `spellPlayCondition` (Karte grau, wenn nur gesperrte Spalten bleiben, z. B. „attach to the user" bei Tri Ad).
    if (engine?.isSupportZoneLocked?.(side, hi, { cardName: opts.cardName, source: opts.cardName, via: 'attach' })) return;
    for (const si of freeSlots(ps, hi, engine, side, opts.anhaengsel || opts.cardName || ANHAENGSEL_BELIEBIG)) out.push({ side, heroIdx: hi, slotIdx: si });
  };
  for (const side of sides) {
    const ps = gs.players[side];
    for (let hi = 0; hi < (ps?.heroes || []).length; hi++) nimm(side, hi);
  }
  if (!opts.sides && !opts.nurEigene && typeof engine?.fremdAusruestHelden === 'function') {
    for (const { physOwner, heroIdx } of engine.fremdAusruestHelden(pi)) nimm(physOwner, heroIdx);
  }
  const w = opts.nutzer && !opts.sides && engine ? gs._wirkerSeite : null;
  if (w && w.pi === pi && isSeat(gs, w.heroOwner) && w.heroOwner !== pi && !out.some(h => h.side === w.heroOwner && h.heroIdx === w.heroIdx)
    && !engine.heroImmunGegenEigene(w.heroOwner, w.heroIdx, pi)) nimm(w.heroOwner, w.heroIdx);
  return out;
}

/**
 * Empfaenger-Zonen fuer den Engine-Vertrag `attachmentHosts` (Drop-
 * Hervorhebung). Standard: eigene Seite. Mit `opts.sides` (z.B.
 * `[oppIdx]` fuer Overheal Shock, `[pi, oppIdx]` fuer Berserk) tragen die
 * Eintraege `owner` — der Client bietet dann auch gegnerische Zonen und
 * Helden als Drop-Ziel an (v651).
 */
function attachmentHostsFor(gs, pi, engine, opts = {}) {
  // `sides` bleibt ungesetzt, wenn der Aufrufer keine nennt — sonst fielen
  // die uebernommenen Helden heraus (Als Vorgabe 29.9., `candidateHosts`).
  return candidateHosts(gs, pi, engine, opts).map(h => ({ owner: h.side, heroIdx: h.heroIdx, slotIdx: h.slotIdx }));
}

/**
 * „Attach this card to THE USER": hat DIESER Wirker einen Platz für `cardName` (Alliance, Prayer, Intrude, Gathering Storm)? Als `canPlayWithHero` der Karte — dieselbe Wirtsliste, aus der
 * `onPlay` anlegt; ohne sie leuchtete die Karte auch bei einem Hero mit vollen Support Zones und tat dort nichts.
 */
function nutzerHatPlatz(cardName) {
  return (gs, pi, heroIdx, cardData, engine) => {
    if (!engine) return true;
    const seite = require('./_hooks').heldSeite(gs, pi, heroIdx);   // geliehener Wirker: seine Brettseite
    return candidateHosts(gs, pi, engine, { anhaengsel: cardName, nutzer: true, heroFilter: (h, hi, side) => hi === heroIdx && side === seite }).length > 0;
  };
}

/**
 * Wirtswahl MIT Treffer-Fenstern: legt ein Anhaengsel-Spell sich an einen
 * GEGNERISCHEN Helden (Overheal Shock, Curse, Berserk, …), „trifft" der Spell
 * ihn — Surprises („chosen by a Spell": Booby Trap, Frost Rune …), Hand-
 * Reaktionen (Anti Magic Shield …) und Umlenker (Challenge, Martyry,
 * Anti-Magnet, Monia Bot …) duerfen darauf antworten. Alle Fenster stehen
 * HIER und nicht im Ziel-Prompt, damit sie auch bei Drop-Hinweis und
 * Automatik-Wahl (kein Prompt) oeffnen und nie doppelt fragen.
 *
 * Umlenkung: nur auf einen anderen HELDEN mit freiem Support-Slot —
 * Kreaturen sind keine legalen Ziele eines Anhaengsels (die Zielliste fuer
 * die Umlenker enthaelt nur solche Helden). Negiert eine Reaktion den Spell:
 * kein Wirt, `_spellNegatedByEffect` gesetzt.
 */
async function pickAttachmentHost(ctx, CARD_NAME, opts = {}) {
  opts = { ...opts, anhaengsel: CARD_NAME };
  const host = await _pickAttachmentHostMitFenstern(ctx, CARD_NAME, opts);
  if (host) wirtswahlProtokollieren(ctx, host);
  return host;
}

/**
 * Als Ruling (Al 26.10., Invisibility): die Wahl eines gegnerisch KONTROLLIERTEN Helden als Wirt eines Anhaengsel-Zaubers (Curse, Polymorph, Overheal Shock …) ist
 * eine Zielwahl „a target your opponent controls with a Spell" — sie kommt wie die Ziele von Icy Grave/Heal in das Zielprotokoll des Zaubers (`gs._spellDamageLog`,
 * Leser: `afterSpellResolved.damageTargets`, z. B. Invisibility des WIRKENDEN Helden). Eigene Wirte (auch mit Brettseite der Gegenseite, aber eigener Kontrolle) bleiben aussen vor.
 * Nur wenn die Aufloesung ein Protokoll fuehrt (Zauber-Weg des Servers / Sofort-Guss); Dubletten raeumt der Leser ueber die Id ab.
 */
function wirtswahlProtokollieren(ctx, host) {
  const engine = ctx._engine;
  const gs = engine.gs;
  if (!Array.isArray(gs._spellDamageLog)) return;
  const hero = gs.players[host.owner]?.heroes?.[host.heroIdx];
  if (!hero?.name) return;
  const pi = ctx.cardOwner;
  const kontrolle = typeof engine.heroSideOf === 'function' ? engine.heroSideOf(host.owner, hero) : host.owner;
  if (kontrolle === pi) return;
  const id = `hero-${host.owner}-${host.heroIdx}`;
  if (gs._spellDamageLog.some(t => t.id === id)) return;
  gs._spellDamageLog.push({ id, type: 'hero', owner: host.owner, heroIdx: host.heroIdx, cardName: hero.name });
}

async function _pickAttachmentHostMitFenstern(ctx, CARD_NAME, opts = {}) {
  let host = await _pickAttachmentHostRaw(ctx, CARD_NAME, opts);
  if (!host || opts.skipHitWindows) return host;
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const quelle = ctx.card;
  // Eigener Wirt: „your opponent chooses one of their own Heroes" (Party Crasher). Kein zweites Fenster, wenn der Held schon beim Spielen genannt war (Kettenfenster `chosenHero`).
  const eigener = (h) => h.owner === pi || engine.heroSideOf(h.owner, gs.players[h.owner]?.heroes?.[h.heroIdx]) === pi;   // auch der übernommene Hero, der sie wirkt (Love Shot)
  if (eigener(host)) {
    const beimSpielen = !opts.ignoreDropHints && Number.isInteger(gs._attachmentHeroIdx) && gs._attachmentHeroIdx >= 0;
    if (beimSpielen || engine._inPostTargetWindow) return host;
    const ziel = [{ type: 'hero', owner: host.owner, heroIdx: host.heroIdx, cardName: gs.players[host.owner]?.heroes?.[host.heroIdx]?.name }];
    let pt = null;
    engine._inPostTargetWindow = true;
    try { pt = await engine._checkPostTargetHandReactions(ziel, quelle, { dealsDamage: false, ausZielwahl: true }); }
    finally { engine._inPostTargetWindow = false; }
    if (!pt?.effectNegated) return host;
    await engine.negationsBilder(quelle, ziel, pt);
    gs._spellNegatedByEffect = true;
    engine.log('attachment_negated', { card: CARD_NAME, target: ziel[0].cardName });
    engine.sync();
    return null;
  }

  // Surprise + Hand-Reaktion auf EINEN getroffenen Helden. true = negiert.
  const trefferFenster = async (h) => {
    const hero = gs.players[h.owner]?.heroes?.[h.heroIdx];
    if (!hero?.name) return false;
    const ziel = [{ type: 'hero', owner: h.owner, heroIdx: h.heroIdx, cardName: hero.name }];
    let negiert = null;
    const sr = await engine._checkSurpriseWindow(ziel, quelle, {});
    if (sr?.effectNegated) negiert = sr;
    if (!negiert && !engine._inPostTargetWindow) {
      engine._inPostTargetWindow = true;
      try {
        // `newTargets` (Dream World Switcheroo & Co.) lenken auf KREATUREN um —
        // fuer ein Anhaengsel kein legales Ziel, also ignoriert.
        const pt = await engine._checkPostTargetHandReactions(ziel, quelle, { dealsDamage: false, ausZielwahl: true });
        if (pt?.effectNegated) negiert = pt;
      } finally { engine._inPostTargetWindow = false; }
    }
    if (!negiert) return false;
    await engine.negationsBilder(quelle, ziel, negiert);
    gs._spellNegatedByEffect = true;
    engine.log('attachment_negated', { card: CARD_NAME, target: hero.name });
    engine.sync();
    return true;
  };

  if (await trefferFenster(host)) return null;

  // Umlenkung: nur auf andere HELDEN, die den Spell wirklich tragen koennten.
  const gedimmt = (c) => !!opts.heroDim?.(gs.players[c.side]?.heroes?.[c.heroIdx], c.heroIdx, c.side, engine);
  const ziele = [];
  for (const c of candidateHosts(gs, pi, engine, opts)) {
    if (gedimmt(c) || ziele.some(z => z.owner === c.side && z.heroIdx === c.heroIdx)) continue;
    ziele.push({ id: `hero-${c.side}-${c.heroIdx}`, type: 'hero', owner: c.side, heroIdx: c.heroIdx,
      cardName: gs.players[c.side].heroes[c.heroIdx].name, _autoSlot: c.slotIdx });
  }
  const alt = `hero-${host.owner}-${host.heroIdx}`;
  if (ziele.some(z => z.id === alt) && ziele.length > 1) {
    const ids = await engine.applyRedirectWindows(
      [alt], ziele, { title: CARD_NAME }, engine._redirectSourceFor(pi, { sourceCard: quelle }));
    if (Array.isArray(ids) && ids.length === 0) {
      gs._spellNegatedByEffect = true;      // Umlenker hat den Spell negiert (z. B. Rolling Boulder)
      engine.sync();
      return null;
    }
    const neu = Array.isArray(ids) ? ziele.find(z => z.id === ids[0]) : null;
    if (neu && neu.id !== alt) {
      engine.log('attachment_redirected', { card: CARD_NAME, to: neu.cardName });
      host = { owner: neu.owner, heroIdx: neu.heroIdx, slotIdx: neu._autoSlot };
      // Der neue Held wird seinerseits „getroffen" (nur gegnerische Helden).
      if (!eigener(host) && await trefferFenster(host)) return null;
    }
  }
  return host;
}

/**
 * Wirte, deren Hero `pi` mit dieser Karte nicht WÄHLEN darf (Stealth, Dive Down, Perfect Disguise, Invisibility …) → Set `seite-heroIdx`. Gilt auch für seine freien Zonen, den Drop-Hinweis und
 * die Automatik, die den Ziel-Prompt umgehen.
 */
function gesperrteWirte(engine, pi, hosts, cardName, casterHeroIdx = -1, heroDim = null) {
  if (!engine?.gesperrteHeldenZiele || !cardName) return new Set();
  const ziele = [];
  for (const h of hosts) {
    const id = `hero-${h.side}-${h.heroIdx}`;
    if (!ziele.some(z => z.id === id)) {
      const hero = engine.gs.players[h.side]?.heroes?.[h.heroIdx];
      // Was die Karte selbst ausgraut, ist kein Ausweichziel: sind alle übrigen geschützt, bricht der Schutz zusammen (Curse of Aging gegen den einzigen noch ungetroffenen, unsichtbaren Hero).
      ziele.push({ id, type: 'hero', owner: h.side, heroIdx: h.heroIdx, cardName: hero?.name, ...(heroDim?.(hero, h.heroIdx, h.side, engine) ? { ineligible: true } : {}) });
    }
  }
  const g = engine.gesperrteHeldenZiele(pi, ziele, { srcData: engine._getCardDB()[cardName] || null, cardName, chooserHeroIdx: casterHeroIdx });
  return new Set(ziele.filter(z => g.has(z.id)).map(z => `${z.owner}-${z.heroIdx}`));
}

async function _pickAttachmentHostRaw(ctx, CARD_NAME, opts = {}) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const alle = candidateHosts(gs, pi, engine, opts);
  // ★★ v1143b (Al 17.9., „Forbidden Curse of Aging"): zwei weiche Stufen
  // NEBEN dem harten `heroFilter`:
  //   • `opts.heroDim(hero, hi, side)`    → Held bleibt SICHTBAR, aber
  //     ausgegraut und nicht waehlbar (`t.ineligible`);
  //   • `opts.heroAccent(hero, hi, side)` → Hervorhebungsfarbe des Ziels
  //     (`t.accent`, z.B. 'green': „dieses Ziel macht den Einsatz zur
  //     Zusatz-Aktion").
  // Blinded (Spielgestalter-Entscheidung 16.11.2026): der Wirt eines Anhaengsels ist ein gewaehltes Ziel — ein geblendeter Wirker darf nur Helden waehlen, die sein Kontrolleur
  // kontrolliert. Hier (vor Drop-Hinweis, Caster-Standard und Automatik, die den Picker umgehen) ausgegraut; der Picker markiert dasselbe noch einmal.
  const unwaehlbar = gesperrteWirte(engine, pi, alle, CARD_NAME, ctx.cardHeroIdx, opts.heroDim);
  if (opts.nutzer) unwaehlbar.delete(`${ctx.cardHeroOwner ?? pi}-${ctx.cardHeroIdx}`);   // „Attach this card to the user" wählt niemanden: „cannot be chosen by any cards" (Jack) hält sie nicht auf
  const gedimmt = (h) => !!opts.heroDim?.(gs.players[h.side]?.heroes?.[h.heroIdx], h.heroIdx, h.side, engine)
    || unwaehlbar.has(`${h.side}-${h.heroIdx}`)
    || !!engine.blindWirtGesperrt?.(ctx.card, h.side, h.heroIdx);
  const hosts = alle.filter(h => !gedimmt(h));
  if (hosts.length === 0) { gs._spellCancelled = true; return null; }

  // 1) Drop-Hinweis des Servers: auf Held (und ggf. Zone) gezogen —
  //    `gs._attachmentOwner` nennt die Seite (v651), Standard eigene Seite.
  // ★★ v1143b: `opts.ignoreDropHints` — der Drop bestimmt bei solchen
  // Karten den WIRKER, nicht den Wirt (Als Vorgabe 17.9.: „Drag/Drop NUR
  // auf moegliche Caster, DAS oeffnet dann die Zielauswahl").
  const hintHero = opts.ignoreDropHints ? null : gs._attachmentHeroIdx;
  const wanted = opts.ignoreDropHints ? null : gs._attachmentZoneSlot;
  const hintSide = (isSeat(gs, gs._attachmentOwner)) ? gs._attachmentOwner : pi;
  if (hintHero != null && hintHero >= 0) {
    const exact = hosts.find(h => h.side === hintSide && h.heroIdx === hintHero && wanted != null && wanted >= 0 && h.slotIdx === wanted);
    const any = hosts.find(h => h.side === hintSide && h.heroIdx === hintHero);
    const hit = exact || any;
    if (hit) return { owner: hit.side, heroIdx: hit.heroIdx, slotIdx: hit.slotIdx };
  }
  // Auf einen Hero gezogen, der sie gerade nicht tragen darf: nachfragen, nie still einen anderen nehmen (Quest of the Chosen One warf sonst die Abilities des Wirkers ab).
  const hinweisDaneben = hintHero != null && hintHero >= 0;
  // ★ SLOT-HINWEIS OHNE HELDEN-HINWEIS (v856, Als Befund zu Intrude) ──
  // Der Client schickt `attachHeroIdx` NUR fuer Karten, die den Vertrag
  // `attachmentHosts` deklarieren — `attachmentZoneSlot` dagegen immer.
  // Drei Anlege-Zauber haben den Vertrag nicht (Intrude, Anti Magic
  // Enchantment, Idej Projection); bei ihnen fiel die ganze Hinweis-
  // Stufe aus, weil sie am fehlenden Helden-Hinweis haengt, und Schritt
  // 2 legte auf den linkesten freien Platz — egal, wohin gezogen wurde.
  // Ein Slot-Hinweis allein ist eindeutig genug, sobald er mit dem
  // Caster-Helden zusammen einen gueltigen Platz ergibt.
  // Brettseite des Wirkers (Als Vorgabe 29.9.: ein uebernommener Held
  // wirkt von der Gegenseite — sonst traefe es den gleich indizierten eigenen).
  const casterSide = ctx.cardHeroOwner ?? pi;
  if ((hintHero == null || hintHero < 0) && wanted != null && wanted >= 0) {
    const beimCaster = hosts.find(h => h.side === casterSide && h.heroIdx === ctx.cardHeroIdx && h.slotIdx === wanted);
    if (beimCaster) return { owner: beimCaster.side, heroIdx: beimCaster.heroIdx, slotIdx: beimCaster.slotIdx };
  }
  // 2) Caster-Held als Standard, wenn gewuenscht und moeglich.
  // ★ v1364 (Als Befund Sticky Wand): NICHT im Sofort-Guss
  // (`_immediateActionContext` — Sticky Wand, Yukana, Coffee …). Dort gibt
  // es keinen Drop, der den Wirt ausdrueckt; der Caster als stiller
  // Standard nahm dem Spieler die Wahl. Dann fragt Schritt 4.
  if (opts.preferCaster && !gs._immediateActionContext && !hinweisDaneben) {
    const eigene = hosts.filter(h => h.side === casterSide && h.heroIdx === ctx.cardHeroIdx);
    if (eigene.length) return { owner: casterSide, heroIdx: ctx.cardHeroIdx, slotIdx: await engine.platzAmHeldWaehlen(pi, casterSide, ctx.cardHeroIdx, eigene.map(h => h.slotIdx), CARD_NAME) };
  }
  // 3) Genau ein Held mit genau einem Platz → automatisch
  const byHero = new Map();
  for (const h of hosts) { const k = `${h.side}-${h.heroIdx}`; if (!byHero.has(k)) byHero.set(k, []); byHero.get(k).push(h); }
  if (!hinweisDaneben && byHero.size === 1 && hosts.length === 1 && alle.length === hosts.length) return { owner: hosts[0].side, heroIdx: hosts[0].heroIdx, slotIdx: hosts[0].slotIdx };
  // Ausgegraute Helden kommen fuer die ANZEIGE dazu (hinter die waehlbaren).
  for (const h of alle) {
    if (!gedimmt(h)) continue;
    const k = `${h.side}-${h.heroIdx}`;
    if (!byHero.has(k)) byHero.set(k, []);
    byHero.get(k).push({ ...h, _gedimmt: true });
  }
  // 4) Prompt: Helden (linkester freier Platz) und konkrete Zonen
  const targets = [];
  for (const [, list] of byHero) {
    const { side, heroIdx } = list[0];
    const zusatz = {};
    if (list[0]._gedimmt) zusatz.ineligible = true;
    const akzent = opts.heroAccent?.(gs.players[side]?.heroes?.[heroIdx], heroIdx, side, engine);
    if (akzent && !zusatz.ineligible) zusatz.accent = akzent;
    for (const h of list) targets.push({ id: `equip-${side}-${heroIdx}-${h.slotIdx}`, type: 'equip', owner: side, heroIdx, slotIdx: h.slotIdx, cardName: '', ...zusatz });
    targets.push({ id: `hero-${side}-${heroIdx}`, type: 'hero', owner: side, heroIdx, cardName: gs.players[side].heroes[heroIdx].name, _autoSlot: list[0].slotIdx, ...zusatz });
  }
  // ★ W82 (Pflichtregel „Ziel-Picker graut alles Nicht-Wählbare aus"): `opts.dimRest` reicht alle übrigen Helden und Support-Zonen-Karten ausgegraut hinein (Shipwrecked).
  const alleZiele = opts.dimRest ? [...targets, ...require('./_target-dim-shared').ausgegrauteRestkarten(engine, targets)] : targets;
  const result = await engine.promptEffectTarget(pi, alleZiele, {
    title: CARD_NAME,
    description: opts.description || `Choose a Hero (leftmost free Support Zone) or a specific empty Support Zone to attach ${CARD_NAME} to.`,
    confirmLabel: opts.confirmLabel || '📎 Attach!', confirmClass: opts.confirmClass || 'btn-success',
    cancellable: opts.cancellable !== false, exclusiveTypes: true, maxPerType: { hero: 1, equip: 1 }, maxTotal: 1, greenSelect: true,
    // Treffer-Fenster liegen in `pickAttachmentHost` (s. dort) — hier nicht doppelt.
    _skipSurpriseCheck: true, _skipPostTargetReactions: true, _skipRedirectCheck: true,
    ...(opts.promptExtras || {}),
  });
  if (!result || result.length === 0) { gs._spellCancelled = true; return null; }
  const picked = targets.find(t => t.id === result[0]);
  if (!picked || picked.ineligible) { gs._spellCancelled = true; return null; }
  return { owner: picked.owner, heroIdx: picked.heroIdx, slotIdx: picked.type === 'hero' ? picked._autoSlot : picked.slotIdx };
}

async function placeAttachment(ctx, CARD_NAME, host, opts = {}) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const hps = gs.players[host.owner];
  const hero = hps?.heroes?.[host.heroIdx];
  if (!hero?.name || hero.hp <= 0) return null;
  // ATT-14: Charme Lv3 — „It and its Support Zones are unaffected by other cards and effects": an den uebernommenen Helden legt sich nichts an (wie bei Anti Magic: `null`, die Karte geht in die Ablage).
  if (engine.heroZonenGeschuetzt?.(host.owner, host.heroIdx)) {
    engine.log('attach_blocked', { card: CARD_NAME, target: hero.name, reason: 'charme' });
    return null;
  }
  // Ruling 1.12.2026: Golden Apple / Sixth Circle / Tree of Golden Apples — der übernommene Held ist „unaffected"; kein Anhängsel legt sich an ihn (auch nicht
  // auf Wegen, die Resistance überspringen).
  if (engine.eigeneWirkungPralltAb?.(hero, pi, CARD_NAME)) {
    engine.log('attach_blocked', { card: CARD_NAME, target: hero.name, reason: 'charmed' });
    return null;
  }
  if (!opts.skipMagicImmune && engine._isHeroSpellProtected(hero, CARD_NAME)) {
    engine.log('attach_blocked', { card: CARD_NAME, target: hero.name, reason: 'magic_immune' });
    engine._playAntiMagicBlockedAnim(hero);
    return null;
  }
  // ★ W16a (Al, 19.10.2026, Frage 2: „Attachments ja"): ein Spell-Anhang am Helden ist ein Nicht-Schaden-Effekt auf ihn — Resistance fängt das Anlegen ab (Curse & Co.; auch der eigene
  // Anhang am eigenen Helden, Regel W14a Q5). Nach dem Anti-Magic-Schutz und vor jeder Kartenbewegung gefragt: bei `true` liegt die Karte nicht am Helden (wie Anti Magic: Rückgabe `null`,
  // `_spellPlacedOnBoard` bleibt aus → der Zauber geht in die Ablage), kein Status, kein Hook.
  if (!opts.skipResistance && await engine.heroNonDamageEffectBlocked(host.owner, host.heroIdx, 'attach_spell', { sourceOwner: pi, source: CARD_NAME, ohneAntiMagic: !!opts.skipMagicImmune })) {
    engine.log('attach_blocked', { card: CARD_NAME, target: hero.name, reason: 'resistance' });
    return null;
  }
  // ★ W24a (N1-08): Effekt-Immunitaet fuer diese Aufloesung (Barrier of Faith: „negate any effects that card would have on the Hero"). Das Anlegen IST
  // ein Effekt auf den Helden; vorher wehrten nur die Statuswege (`addHeroStatus`) ab — Curse/Berserk blieben als tote Karte liegen, Decisive Defeat
  // schrieb seinen Status am Riegel vorbei. Wie bei Anti Magic/Resistance: `null` → keine Karte am Helden, der Zauber geht in die Ablage.
  if (!opts.skipEffectImmunity && engine.hasEffectImmunity(host.owner, host.heroIdx, CARD_NAME)) {
    engine.log('attach_blocked', { card: CARD_NAME, target: hero.name, reason: 'effect_immunity' });
    return null;
  }
  // 18.12.2026: Notriegel fuer Wege ohne Wirtswahl — gesperrte Support Zones (Tri Ad/Tri Fecta) nehmen kein Anhaengsel an.
  if (engine.isSupportZoneLocked?.(host.owner, host.heroIdx, { cardName: CARD_NAME, source: CARD_NAME, via: 'attach' })) {
    engine.log('attach_blocked', { card: CARD_NAME, target: hero.name, reason: 'support_zones_locked' });
    return null;
  }
  if (!hps.supportZones[host.heroIdx]) hps.supportZones[host.heroIdx] = [[], [], []];
  let slot = host.slotIdx;
  if ((hps.supportZones[host.heroIdx][slot] || []).length > 0
      || slot >= require('./_moana-shared').anlegeZonenZahl(engine, host.owner, host.heroIdx, CARD_NAME)) {   // Zusatzzone nur mit aktiver Tempeste Moana
    const free = freeSlots(hps, host.heroIdx, engine, host.owner, CARD_NAME);
    if (free.length === 0) return null;
    slot = free[0];
  }
  engine.zoneEinsetzen(hps, host.heroIdx, slot, CARD_NAME);
  const oldInst = engine.aufloesendeKarteVonDerHand(pi, CARD_NAME);
  // W63c: die Spell-Instanz einer GESTOHLENEN Karte (Herkunft fremd) darf nicht als Geister-Handkarte zurueckbleiben - eine spaetere eigene Kopie
  // gleichen Namens wuerde sonst ueber den Namens-Notnagel in die Ablage des fremden Besitzers laufen.
  if (ctx.card && ctx.card !== oldInst && ctx.card.zone === 'hand' && Number.isInteger(ctx.card.originalOwner) && ctx.card.originalOwner !== ctx.card.owner) engine._untrackCard(ctx.card.id);
  const inst = engine._trackCard(CARD_NAME, host.owner, 'support', host.heroIdx, slot);
  inst.originalOwner = (ctx.card && Number.isInteger(ctx.card.originalOwner)) ? ctx.card.originalOwner : pi;   // W63c: gestohlene Handkarte bleibt Eigentum ihres Besitzers
  if (inst.originalOwner !== pi) inst.counters._gewirktVon = pi;   // siehe `anhaengselWirker`
  inst.turnPlayed = gs.turn || 0;
  gs._spellPlacedOnBoard = true;
  // 18.11.2026 (Light Ball): die Karte liegt in der Zone, der Status-Abgleich (`engine.sync`) ist noch nicht gelaufen — `opts.nachPlatzierung(inst)` darf ihn anhalten (`abgleichHalten`),
  // damit eine Anlege-Heilung die in diesem Moment AKTIVEN Status-Anhängsel noch sieht, bevor die neue Immunität sie ruhen lässt.
  if (typeof opts.nachPlatzierung === 'function') opts.nachPlatzierung(inst);
  engine.sync();
  if (opts.animationType) {
    engine._broadcastEvent('play_zone_animation', { type: opts.animationType, owner: host.owner, heroIdx: host.heroIdx, zoneSlot: opts.animOnHero ? -1 : slot });
  }
  engine.log('attachment_placed', { card: CARD_NAME, player: gs.players[pi]?.username, hero: hero.name, side: host.owner, heroIdx: host.heroIdx, zoneSlot: slot });
  if (!opts.skipEnterHook) {
    await engine.runHooks('onCardEnterZone', { enteringCard: inst, toZone: 'support', toHeroIdx: host.heroIdx, _skipReactionCheck: true, _anhaengselAnleger: pi });
  }
  engine.sync();
  return inst;
}

/** Wer hat dieses Anhängsel GEWIRKT („you" / „an opponent's card")? Nicht der Deckbesitzer (`originalOwner`): eine erhaltene oder gestohlene Karte wirkt für den, der sie spielt. */
function anhaengselWirker(inst) {
  return inst.counters?._gewirktVon ?? (Number.isInteger(inst.originalOwner) ? inst.originalOwner : inst.owner);
}

async function attachToHero(ctx, CARD_NAME, opts = {}) {
  const host = await pickAttachmentHost(ctx, CARD_NAME, opts);
  if (!host) return null;
  // `opts.wirtIstWahl` (Divine Gift of Coolness): der Wirt ist die einzige Wahl dieser Attack — die Pfeile folgen wie bei jeder Attack nach ihr; ihr Fenster öffnet hier, weil der Wirt kein Attack-Ziel ist.
  if (opts.wirtIstWahl && ctx._engine.gs._pfeilFenster?.cardName === CARD_NAME) await ctx._engine._pfeilFensterNachZielwahl();
  const inst = await placeAttachment(ctx, CARD_NAME, host, opts);
  return inst ? { host, inst } : null;
}

// ═══════════════════════════════════════════
//  ★★ v1143 — ANHAENGSEL, DIE EINEN STATUS TRAGEN
//
//  „Forbidden Curse of Aging\" (`aged`) und „Decisive Defeat\"
//  (`negated`) legen einen ECHTEN Status an, der genau so lange lebt wie
//  die Karte. Beide bauten das Aufraeumen bisher selbst — und Decisive
//  Defeat pruefte dabei nicht, WELCHE Karte die Zone verlaesst:
//  `ctx.card` ist im Hook die LAUSCHENDE Karte, die gehende steht in
//  `ctx.leavingCard`. Verliess irgendeine andere Karte irgendeine Zone,
//  nahm Decisive Defeat seine Negierung zurueck.
//
//    setzeAnhaengselStatus(engine, owner, heroIdx, CARD_NAME, STATUS)
//      Legt den Status am Wirt an, markiert mit `_fromAttachment`.
//
//    anhaengselStatusHooks(CARD_NAME, STATUS, { heilenWirftAb })
//      → { onCardEnterZone, onCardLeaveZone, onStatusRemoved? }
//      • Eintritt in eine Support Zone: Status anlegen (auch nach einem
//        Umzug an einen anderen Helden).
//      • Austritt: Status nehmen, wenn keine zweite Kopie mehr am Wirt
//        haengt.
//      • `heilenWirftAb: true` — wird der Status entfernt (Cleanse,
//        Einzelentfernung), gehen alle Kopien am Wirt in die Ablage
//        ihres URSPRUENGLICHEN Besitzers. Bis dahin wirken sie schon
//        nicht mehr (`engine._attachmentStatusHaelt`).
// ═══════════════════════════════════════════

function setzeAnhaengselStatus(engine, owner, heroIdx, CARD_NAME, STATUS_NAME, extras, appliedBy) {
  const wirt = engine.gs.players[owner]?.heroes?.[heroIdx];
  if (!wirt?.name || wirt.hp <= 0) return false;
  // W12 (Al, Q114): Karian wird NIE durch Negation (oder Frost/Betaeubung) am Handeln gehindert — der Anhaengsel-Status wird bei ihr nicht angelegt.
  if (STATUS_NAME === 'negated' && engine.heroIgnoresHaltStatuses?.(owner, heroIdx)) return false;
  if (!wirt.statuses) wirt.statuses = {};
  const alt = wirt.statuses[STATUS_NAME], warStumm = !!engine._isHeroEffectSilenced?.(owner, heroIdx);
  // engine-direkt-ok: Status-Spiegel eines Anhängsels („counts as a negative status") — das Anlegen prüft `placeAttachment`/`canAttach…`, Immunität `statusFolgtImmunitaet`
  wirt.statuses[STATUS_NAME] = {
    permanent: true,
    appliedTurn: engine.gs.turn || 0,
    _fromAttachment: CARD_NAME,
    ...(extras || {}),   // S1: z. B. `abilitiesNegated` (Stowaway: harte Form „effect and Abilities")
  };
  if (STATUS_NAME === 'negated' && alt && !alt._fromAttachment) wirt.statuses[STATUS_NAME]._fremd = alt;   // W24a (N1-09): laufende fremde Negierung bleibt darunter erhalten
  engine._heldenStatusVerursacher(wirt.statuses[STATUS_NAME], { source: CARD_NAME, ...(Number.isInteger(appliedBy) ? { appliedBy } : {}) });   // v1399 (`appliedBy`: der Spieler, der die Karte gespielt hat — beim Nachholen nach einer Immunität)
  // „afflicted by a negative status effect" (Fiona …): die Meldung folgt mit dem nächsten Hook bzw. gleich über `statusMeldungenAbgeben`.
  if (alt?._fromAttachment !== CARD_NAME) engine.statusMelden?.(owner, heroIdx, STATUS_NAME, { source: CARD_NAME, appliedBy: wirt.statuses[STATUS_NAME].appliedBy, warStumm, warAktiv: !!alt });
  return true;
}

/**
 * ★ Spielgestalter-Entscheidung 17.11.2026 (Reflection × Anhängsel-Status): hat eine Reflection die Karte während des Statusfensters an einen anderen Helden umgelenkt (sie liegt nicht mehr am
 * gewählten Wirt)? Dann hat `attachmentMovedToHost` dort schon alles angelegt (Status, Wirkung, Eintritts-Ereignis) — der Rest des Anlegens (Bild, `onCardEnterZone`, Log) gehört nicht mehr an den alten Wirt.
 * @param {{owner:number, heroIdx:number}} host  der gewählte Wirt (Brettseite + Index)
 */
function anhaengselUmgelenkt(engine, inst, host) {
  return !inst || inst.zone !== 'support' || engine.physicalSide(inst) !== host.owner || inst.heroIdx !== host.heroIdx;
}

/**
 * Kommt der Status von einem Anhängsel-Spell (Curse, Berserk, Polymorph, Shrink, The Master's Orders: `attachmentStatus` = dieser Status), der gerade am Nutzer angelegt wird? Dann die Karteninstanz,
 * die als Quelle (`opts.source`) genannt ist und am Nutzer liegt (die zuletzt gelegte Kopie) — sonst null.
 */
function anhaengselQuelle(engine, statusInfo) {
  const src = statusInfo?.opts?.source;
  const name = typeof src === 'string' ? src : (src && typeof src === 'object' ? src.name : null);
  if (!name) return null;
  const sc = loadCardEffect(name);
  if (!sc || sc.attachmentStatus !== statusInfo.statusName) return null;
  const kopien = engine.cardInstances.filter(c =>
    c.zone === 'support' && c.name === name && !c.faceDown
    && engine.physicalSide(c) === statusInfo.targetOwner && c.heroIdx === statusInfo.targetHeroIdx);
  return kopien.length > 0 ? kopien[kopien.length - 1] : null;
}

/** Darf die Anhängsel-Karte an diesen Helden? (Karten-Vertrag `attachmentHostAllowed(engine, inst, hostOwner, hostHeroIdx)`; ohne Vertrag: jeder Held.) */
function wirtErlaubt(engine, anh, owner, heroIdx) {
  const sc = loadCardEffect(anh.name);
  if (typeof sc?.attachmentHostAllowed !== 'function') return true;
  try { return !!sc.attachmentHostAllowed(engine, anh, owner, heroIdx); } catch { return false; }
}

/**
 * Status-Umlenkung (Reflection, Cactus Creature) eines Anhängsels: die Karte `anh` zieht an den Helden `ziel` um, ihr Status gehört dort ihr.
 * @returns {boolean} false: kein Platz (mehr)
 */
async function anhaengselUmlenken(engine, anh, ziel, statusInfo, opts) {
  const statusName = statusInfo.statusName;
  if (!await engine.anhaengselUmziehen(anh, ziel.owner, ziel.heroIdx, opts)) return false;
  const neu = engine.gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
  if (neu?.statuses?.[statusName]) {
    if (!neu.statuses[statusName]._fromAttachment) neu.statuses[statusName]._fromAttachment = anh.name;   // der Status am neuen Ziel gehört dieser Karte (Heilen wirft sie ab)
  } else if (typeof loadCardEffect(anh.name)?.attachmentMovedToHost !== 'function') {
    await engine.addHeroStatus(ziel.owner, ziel.heroIdx, statusName, { ...(statusInfo.opts || {}), appliedBy: statusInfo.opts?.appliedBy ?? engine.kartenBesitzerVon(anh), _fromSurpriseRedirect: true, _fromAttachment: anh.name });
  }
  return true;
}

function kopienAmWirt(engine, CARD_NAME, owner, heroIdx, ausser) {
  return (engine.cardInstances || []).filter(c =>
    c !== ausser && c.name === CARD_NAME && c.zone === 'support'
    && engine.physicalSide(c) === owner && c.heroIdx === heroIdx && !c.faceDown);
}

function anhaengselStatusHooks(CARD_NAME, STATUS_NAME, optionen = {}) {
  const hooks = {
    onCardEnterZone: async (ctx) => {
      const inst = ctx.card;
      if (!inst || inst.name !== CARD_NAME) return;
      if (ctx.enteringCard?.id !== inst.id) return;
      if (ctx.toZone && ctx.toZone !== 'support') return;
      if (inst.zone !== 'support' || inst.faceDown) return;
      const engine = ctx._engine;
      const wirt = engine.gs.players[inst.owner]?.heroes?.[inst.heroIdx];
      if (!wirt?.name || (wirt.statuses?.[STATUS_NAME] && !(STATUS_NAME === 'negated' && !wirt.statuses[STATUS_NAME]._fromAttachment))) return;   // W24a (N1-09): eine fremde Negierung steht dem Anlegen nicht im Weg
      // Status-Fenster (Reflection, Cactus Creature): der Wirt würde jetzt betroffen. Zieht die Karte um, legt ihr Eintritt am neuen Wirt den Status an.
      if (optionen.statusFenster && !ctx._ohneStatusFenster && !wirtStatusImmun(engine, inst.owner, inst.heroIdx, STATUS_NAME, [inst])
          && !(STATUS_NAME === 'negated' && engine.heroIgnoresHaltStatuses?.(inst.owner, inst.heroIdx))
          && await engine.anhaengselStatusFenster?.(inst, STATUS_NAME)) { engine.sync(); return; }
      if (loadCardEffect(CARD_NAME)?.statusFolgtImmunitaet) setzeOderRuhe(engine, inst, STATUS_NAME, optionen.statusExtras, ctx._anhaengselAnleger ?? anhaengselWirker(inst));   // 17.11.2026: Status-Immunität des Wirts → Status ruht
      else setzeAnhaengselStatus(engine, inst.owner, inst.heroIdx, CARD_NAME, STATUS_NAME, optionen.statusExtras, ctx._anhaengselAnleger ?? anhaengselWirker(inst));
      await engine.statusMeldungenAbgeben?.();
      engine.sync();
    },

    onCardLeaveZone: async (ctx) => {
      const inst = ctx.card;
      if (!inst || inst.name !== CARD_NAME) return;
      // ★ Nur die EIGENE Karte — einige Austrittswege tragen nur `_onlyCard`.
      const gehend = ctx.leavingCard || ctx._onlyCard;
      if (gehend?.id !== inst.id) return;
      if (ctx.fromZone && ctx.fromZone !== 'support') return;
      const engine = ctx._engine;
      const owner = ctx.fromOwner ?? inst.owner;
      const heroIdx = ctx.fromHeroIdx ?? inst.heroIdx;
      const wirt = engine.gs.players[owner]?.heroes?.[heroIdx];
      if (!wirt?.statuses?.[STATUS_NAME]) return;
      if (wirt.statuses[STATUS_NAME]._fromAttachment !== CARD_NAME) return;
      if (kopienAmWirt(engine, CARD_NAME, owner, heroIdx, inst).length > 0) return;
      // Direkt statt `removeHeroStatus`: kein `onStatusRemoved`, sonst
      // liefe `heilenWirftAb` gegen die Karte, die ohnehin schon geht.
      // W24a (N1-09): eine darunter liegende fremde Negierung (`_fremd`) laeuft weiter statt mitzuverschwinden.
      const fremd = wirt.statuses[STATUS_NAME]._fremd;
      if (fremd) wirt.statuses[STATUS_NAME] = fremd; else delete wirt.statuses[STATUS_NAME];   // engine-direkt-ok: Aufräumen beim Abgang des Anhängsels
      engine.log('status_remove', { target: wirt.name, status: STATUS_NAME, by: CARD_NAME });
      engine.sync();
    },
  };

  if (optionen.heilenWirftAb) {
    hooks.onStatusRemoved = async (ctx) => {
      if (ctx.status !== STATUS_NAME) return;
      const inst = ctx.card;
      if (!inst || inst.name !== CARD_NAME || inst.zone !== 'support') return;
      const engine = ctx._engine;
      const wirt = engine.gs.players[inst.owner]?.heroes?.[inst.heroIdx];
      if (!wirt) return;
      // Nur der eigene Wirt — `actionRemoveStatus` liefert keine
      // Koordinaten, also ueber das Heldenobjekt selbst.
      const passt = ctx.target
        ? ctx.target === wirt
        : (ctx.heroOwner === inst.owner && ctx.heroIdx === inst.heroIdx);
      if (!passt || wirt.statuses?.[STATUS_NAME]) return;
      // ★★ v1168: Wird der Status UEBERTRAGEN (Tea), zieht die Karte mit
      // um statt abzufallen. Der uebertragende Effekt setzt die Marke vor
      // dem Heilen und raeumt sie danach wieder ab.
      if (inst.counters?._anhaengselZiehtUm) return;
      // Alle Kopien hoeren denselben Hook; die erste raeumt ab, die
      // uebrigen finden nichts mehr (sie selbst stehen nicht mehr im
      // Support).
      for (const kopie of [inst, ...kopienAmWirt(engine, CARD_NAME, inst.owner, inst.heroIdx, inst)]) {
        if (kopie.zone !== 'support') continue;
        engine.log('status_remove', { target: kopie.name, status: 'attachment', by: STATUS_NAME });
        // ★★ v1143b: sichtbar — der EINE Brett→Ablage-Weg mit Flug.
        await engine.anhaengselAbraeumen(kopie, { name: STATUS_NAME });
      }
      engine.sync();
    };
  }
  return hooks;
}

// ═══════════════════════════════════════════
//  ★★ STATUS-ANHAENGSEL FOLGEN DER STATUS-IMMUNITAET DES WIRTS
//
//  Spielgestalter-Entscheidung 17.11.2026 (JOH-01 Stowaway × Status-Immunität, ATT-15 Curse/Berserk/Polymorph/Shrink):
//  „Die Negation [bzw. der Status] applied immer nur exakt dann, wenn der Held nicht status-immune ist. Er ist gerade immun dank Johanna, Stowaway
//  wird beschworen, Alex wird nicht negiert. Johanna stirbt jetzt, während der Stowaway schon da ist → er wird negiert." — „Die Karte soll wirkungslos
//  in der Zone verbleiben. ABER sobald die Statusimmunität aufgehoben wird, greift sie und hindert den Hero!"
//
//  Der Status eines solchen Anhängsels ist ein DAUERZUSTAND, der fortlaufend ausgewertet wird: der Wirt trägt ihn genau dann, wenn die Karte am Wirt liegt
//  UND der Wirt im Moment nicht status-immun ist (`engine.heroBlocksStatusNow`: Johanna, Light Ball, Immunitäts-Anhängsel, Buff `negative_status_immune`,
//  Erstzug-Schutz, Einzel-Immunität; ohne Charme-Schutz und ohne die kurzlebige Nach-CC-Immunität `immune` — beide gehören nicht zur Status-Immunität).
//    • Beim Anlegen unter Immunität: der Status wird nicht gesetzt, die Karte liegt wirkungslos in der Zone (`counters._statusRuht`).
//    • `statusAnhaengselAbgleichen` (läuft in jedem `engine.sync()` und vor den Meldungen, bei denen sich eine Immunität ändern kann — `STATUS_ABGLEICH_HOOKS` in `_engine.js`) holt ihn nach, sobald die Immunität endet (Johanna stirbt, Light Ball weg, Buff läuft ab …),
//      und nimmt ihn wieder weg, wenn sie später dazukommt (Marke wieder gesetzt). Gegen Immunitäten, die einander bedingen (Johanna selbst negiert), läuft der
//      Abgleich bis zu 3 Durchgänge.
//    • Geheilt (Cleanse) und Abgang der Karte laufen wie bisher über die Karten-Haken: ein geheilter Status wirft die Karte ab (Marke bleibt aus); ruhende Karten
//      mit `countsAsNegativeStatus` (Stowaway, Decisive Defeat) stehen in den Heil-Listen als eigener `attach:`-Eintrag.
//
//  Vertrag am Kartenskript (nur Karten, die ihn setzen, sind betroffen):
//    statusFolgtImmunitaet: {
//      status: 'negated',                       // = `attachmentStatus`
//      extras: { ... },                         // optional: Zusatzfelder des Statuseintrags (Stowaway: `abilitiesNegated`)
//      einsetzen(engine, inst, hero, seite, heroIdx) {},   // optional, synchron: Nebenwirkungen NACH dem Setzen (Polymorph: ATK-Bonus, Fluch: ATK-Sperre)
//      ruhen(engine, inst, hero, seite, heroIdx) {},       // optional, synchron: Nebenwirkungen NACH dem Wegnehmen (muss idempotent sein)
//      kontrolleAls(engine, inst, seite, heroIdx) {},      // optional: Kontrolleur, als dessen Held der Wirt für die Immunitäts-Prüfung gilt (null = wie er jetzt steht; Mind Control, s. u.)
//    }
//  Die Karten melden das Ergebnis ihres Anlegens mit `statusErgebnisBuchen` (oder `setzeOderRuhe`), damit eine Karte, deren Status wegen Immunität ausblieb, markiert ist.
// ═══════════════════════════════════════════

const RUHT = '_statusRuht';

/**
 * Würde der Wirt diesen Anhängsel-Status wegen einer ZUSTANDS-Immunität gerade abweisen? (Brettseite `owner`.)
 * `insts`: die Karten, die den Status tragen/anlegen wollen — eine mit `statusFolgtImmunitaet.kontrolleAls` (Mind Control, 18.11.2026) bestimmt, als wessen Held der Wirt beurteilt wird: die Kontrolle, die
 * die Karte selbst ausübt, darf die Immunität nicht ändern (sonst schützte die Johanna/der Light Ball des Übernehmers den übernommenen Helden vor der Übernahme selbst, und sie flackerte an und aus).
 */
function wirtStatusImmun(engine, owner, heroIdx, statusName, insts) {
  if (typeof engine?.heroBlocksStatusNow !== 'function') return false;
  const opts = { festesZiel: true, bypassImmune: true, ohneCharme: true };
  for (const i of insts || []) {
    const k = loadCardEffect(i.name)?.statusFolgtImmunitaet?.kontrolleAls?.(engine, i, owner, heroIdx);
    if (k != null) { opts.kontrolleAls = k; break; }
  }
  return !!engine.heroBlocksStatusNow(owner, heroIdx, statusName, opts);
}

/**
 * Anlegen eines Status-Anhängsels melden: `gesetzt` = der Wirt trägt den Status jetzt. Fehlt er wegen Status-Immunität des Wirts, wird die Karte als ruhend
 * markiert (der Abgleich holt den Status nach, sobald die Immunität endet); fehlt er aus anderem Grund (Resistance, Effekt-Immunität …), bleibt es bei der toten Karte wie bisher.
 */
function statusErgebnisBuchen(engine, inst, gesetzt, owner, heroIdx, statusName) {
  if (!inst) return;
  if (!inst.counters) inst.counters = {};
  if (!gesetzt && wirtStatusImmun(engine, owner, heroIdx, statusName, [inst])) inst.counters[RUHT] = true;
  else delete inst.counters[RUHT];
}

/**
 * Status am Wirt anlegen — oder ruhen lassen, wenn der Wirt gerade status-immun ist.
 * @returns {'gesetzt'|'ruht'|false}  false = kein negierbarer Wirt (tot, Karian)
 */
function setzeOderRuhe(engine, inst, statusName, extras, appliedBy = anhaengselWirker(inst)) {
  const owner = inst.owner, heroIdx = inst.heroIdx;
  const wirt = engine.gs.players[owner]?.heroes?.[heroIdx];
  if (!wirt?.name || wirt.hp <= 0) return false;
  if (statusName === 'negated' && engine.heroIgnoresHaltStatuses?.(owner, heroIdx)) return false;   // W12: Karian wird nie durch Negation gehindert
  if (wirtStatusImmun(engine, owner, heroIdx, statusName, [inst])) {
    statusErgebnisBuchen(engine, inst, false, owner, heroIdx, statusName);
    engine.log('status_blocked', { target: wirt.name, status: statusName, reason: 'status immunity — takes effect when it ends' });
    return 'ruht';
  }
  const ok = setzeAnhaengselStatus(engine, owner, heroIdx, inst.name, statusName, extras, appliedBy);
  statusErgebnisBuchen(engine, inst, ok, owner, heroIdx, statusName);
  return ok ? 'gesetzt' : false;
}

/** Ein Durchgang über eine Gruppe (Wirt + Status). Gibt `true` zurück, wenn sich etwas geändert hat. */
function _abgleichGruppe(engine, g) {
  const { owner, heroIdx, status, insts } = g;
  const hero = engine.gs.players[owner]?.heroes?.[heroIdx];
  const ruhende = insts.filter(i => i.counters?.[RUHT]);
  if (!hero?.name || !(hero.hp > 0)) {            // besiegter Wirt: nichts mehr nachzuholen (die Status sind mit dem Tod gefallen)
    for (const i of ruhende) delete i.counters[RUHT];
    return false;
  }
  const namen = new Set(insts.map(i => i.name));
  const st = hero.statuses?.[status];
  const traegt = !!st && namen.has(st._fromAttachment);
  const blockiert = wirtStatusImmun(engine, owner, heroIdx, status, insts);

  if (ruhende.length > 0) {
    // Trägt der Wirt den Status schon (Übertragung, zweite Kopie) oder liegt ein fremder Status gleichen Namens — außer der überlagerbaren Negierung —, ist nichts nachzuholen.
    if (traegt || (st && status !== 'negated')) { for (const i of ruhende) delete i.counters[RUHT]; return true; }
    if (blockiert) return false;
    // Karten mit Zusatzfeldern (Stowaway: harte Negierung) bestimmen den Eintrag.
    const erste = ruhende.find(i => loadCardEffect(i.name).statusFolgtImmunitaet.extras) || ruhende[0];
    const extras = Object.assign({}, ...ruhende.map(i => loadCardEffect(i.name).statusFolgtImmunitaet.extras || {}));
    if (!setzeAnhaengselStatus(engine, owner, heroIdx, erste.name, status, extras, anhaengselWirker(erste))) return false;   // z. B. Karian: bleibt ruhend
    for (const i of ruhende) delete i.counters[RUHT];
    engine.log('status_add', { target: hero.name, status, owner, source: erste.name });   // Immunität beendet: der Status greift jetzt
    for (const i of insts) loadCardEffect(i.name).statusFolgtImmunitaet.einsetzen?.(engine, i, hero, owner, heroIdx);
    return true;
  }

  if (traegt && blockiert) {
    const fremd = st._fremd;                       // darunter liegende fremde Negierung läuft weiter (Austritts-Hook-Form)
    if (fremd) hero.statuses[status] = fremd; else delete hero.statuses[status];   // engine-direkt-ok: Abgleich — Immunität begonnen, der Anhängsel-Status ruht
    for (const i of insts) { if (!i.counters) i.counters = {}; i.counters[RUHT] = true; }
    engine.log('status_remove', { target: hero.name, status, owner });   // Immunität begonnen: der Status ruht, die Karte bleibt liegen
    for (const i of insts) loadCardEffect(i.name).statusFolgtImmunitaet.ruhen?.(engine, i, hero, owner, heroIdx);
    return true;
  }
  return false;
}

/**
 * Abgleich aller Status-Anhängsel mit der Status-Immunität ihres Wirts (siehe Kopf). Läuft in jedem `engine.sync()` — auch in Simulationen — und ist ohne
 * solche Karten auf dem Brett ein Durchlauf der Kartenliste und der Heroes. Sperre gegen Selbstaufruf (die Nebenwirkungen rufen `sync`).
 */
function statusAnhaengselAbgleichen(engine) {
  if (engine._anhStatusLaeuft || engine._anhAbgleichHalt > 0) return;
  let gruppen = null;
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    const cfg = loadCardEffect(inst.name)?.statusFolgtImmunitaet;
    if (!cfg || !cfg.status || !(inst.heroIdx >= 0)) continue;
    if (!gruppen) gruppen = new Map();
    const key = `${inst.owner}:${inst.heroIdx}:${cfg.status}`;
    let g = gruppen.get(key);
    if (!g) gruppen.set(key, g = { owner: inst.owner, heroIdx: inst.heroIdx, status: cfg.status, insts: [] });
    g.insts.push(inst);
  }
  gruppen = gruppen || new Map();
  const { heldenAbgleichen } = require('./_status-ruhe-shared');   // Entscheidung 263: auch jeder andere liegende negative Status ruht unter einem späteren Schutz
  engine._anhStatusLaeuft = true;
  try {
    for (let durchgang = 0; durchgang < 3; durchgang++) {
      let geaendert = false;
      for (const g of gruppen.values()) geaendert = _abgleichGruppe(engine, g) || geaendert;
      geaendert = heldenAbgleichen(engine) || geaendert;
      if (!geaendert) break;
    }
  } catch (err) {
    console.error('[statusAnhaengselAbgleichen]', err && err.message);
  } finally {
    engine._anhStatusLaeuft = false;
  }
}

/**
 * Spielgestalter-Entscheidung 18.11.2026 (Light Ball: „Heal all other targets you control …" räumt auch Curse, Berserk, Polymorph, Shrink … ab, die im Moment des Anlegens AKTIV sind):
 * hält den Status-Abgleich an, bis die zurückgegebene Freigabe aufgerufen wird (Zähler; immer in `try/finally` freigeben). Solange er ruht, bleibt ein Status, den die neue Immunität
 * gleich ruhen ließe, aktiv — die Heilung sieht ihn und kann die Karte abräumen; die Freigabe lässt den Abgleich nachlaufen (danach ruht, was die Heilung stehen ließ, z. B. durch die Sperre von Aged).
 */
function abgleichHalten(engine) {
  engine._anhAbgleichHalt = (engine._anhAbgleichHalt || 0) + 1;
  let frei = false;
  return () => {
    if (frei) return;
    frei = true;
    engine._anhAbgleichHalt = Math.max(0, (engine._anhAbgleichHalt || 0) - 1);
  };
}

/**
 * Helden, die für `pi` als SEINE Ziele gelten, obwohl eine Status-Karte sie gerade führt: ein Held unter Mind Control gilt für die Status-Immunität als Held seines Kontrolleurs VOR der
 * Übernahme (`statusFolgtImmunitaet.kontrolleAls`) — Light Ball (`pi`) schützt und heilt ihn also, obwohl `engine.heroesControlledBy(pi)` ihn nicht mehr führt. Gibt [{ physOwner, heroIdx, hero }].
 */
function heldenFuerImmunitaet(engine, pi) {
  const out = [];
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown || !(inst.heroIdx >= 0)) continue;
    const kontrolleAls = loadCardEffect(inst.name)?.statusFolgtImmunitaet?.kontrolleAls;
    if (typeof kontrolleAls !== 'function') continue;
    const hero = engine.gs.players[inst.owner]?.heroes?.[inst.heroIdx];
    if (!hero?.name || !(hero.hp > 0) || out.some(o => o.hero === hero)) continue;
    if (kontrolleAls(engine, inst, inst.owner, inst.heroIdx) !== pi) continue;
    out.push({ physOwner: inst.owner, heroIdx: inst.heroIdx, hero });
  }
  return out;
}

module.exports = {
  freeSlots, candidateHosts, attachmentHostsFor, nutzerHatPlatz, pickAttachmentHost, placeAttachment, attachToHero, anhaengselWirker,
  setzeAnhaengselStatus, anhaengselStatusHooks, anhaengselUmgelenkt, anhaengselQuelle, wirtErlaubt, anhaengselUmlenken,
  setzeOderRuhe, statusErgebnisBuchen, statusAnhaengselAbgleichen, wirtStatusImmun,
  abgleichHalten, heldenFuerImmunitaet,
};
