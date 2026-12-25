// ═══════════════════════════════════════════
//  CARD EFFECT: "Thebinxan War Counselor"
//  Creature (Summoning Magic Lv2, Normal) — 110 HP
//
//  EFFECT:
//   "You can only control 1 \"Thebinxan War
//    Counselor\".
//    You may once per turn make your opponent declare
//    a card type (Attack/Spell/Creature, Artifact,
//    Ability, Potion, Hero/Ascended Hero). Reveal the
//    top card of
//    your deck and add it to your hand. If it is not
//    a card of the declared type, deal 50 damage to
//    all targets your opponent controls."
//
//  ── Das Ratespiel ──
//  Der GEGNER waehlt, nicht ich — deshalb geht die
//  Abfrage an `oppIdx` und ist NICHT abbrechbar: er
//  muss sich festlegen. Danach kommt die oberste
//  Deckkarte offen auf meine Hand; passt sie nicht zur
//  Ansage, nehmen ALLE Ziele des Gegners 50 Schaden.
//
//  ── Die fuenf Ansagen sind genau die des Textes ──
//  Drei davon buendeln mehrere Typen unter EINER
//  Ansage: "Attack/Spell/Creature" und "Hero/Ascended
//  Hero". Damit ist jeder Kartentyp des Spiels
//  abgedeckt — der Gegner hat immer eine ehrliche
//  Chance zu raten.
//
//  (Aeltere Fassung des Textes listete nur
//  "Attack/Spell" und "Ascended Hero"; damit waren
//  Kreaturen und normale Heroes ueberhaupt nicht
//  ansagbar und der Schaden bei einer enthuellten
//  Kreatur unausweichlich. Al hat den Text am 8.8.
//  entsprechend nachgezogen.)
//
//  ── Leeres Deck ──
//  Ohne Karte zum Enthuellen gibt es nichts zu
//  vergleichen, also wird der Effekt gar nicht
//  angeboten (`canActivateCreatureEffect`) — sonst
//  haette der Gegner umsonst angesagt und die
//  Rundennutzung waere verbrannt.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { searchBlocked } = require('./_search-shared');
const { deckAusgangGesperrt } = require('./_pfad-shared');
const { makeSingletonCanSummon, zahleGatheringGebuehr } = require('./_war-counselor-shared');

const CARD_NAME = 'Thebinxan War Counselor';
const DAMAGE = 50;

/** Die fuenf ansagbaren Typen, genau wie auf der Karte. */
const DECLARATIONS = [
  { id: 'attackspellcreature', label: '⚔️ Attack / Spell / Creature',
    types: ['Attack', 'Spell', 'Creature'], color: '#ff4444' },
  { id: 'artifact', label: '🏺 Artifact', types: ['Artifact'], color: '#ffd700' },
  { id: 'ability', label: '📘 Ability', types: ['Ability'], color: '#44aaff' },
  { id: 'potion', label: '🧪 Potion', types: ['Potion'], color: '#a0703c' },
  { id: 'heroascended', label: '👑 Hero / Ascended Hero',
    types: ['Hero', 'Ascended Hero'], color: '#aa44ff' },
];

/** Passt die enthuellte Karte zur Ansage? */
function matchesDeclaration(engine, cardName, declId) {
  const decl = DECLARATIONS.find((d) => d.id === declId);
  if (!decl) return false;
  const cd = engine._getCardDB()[cardName];
  if (!cd) return false;
  return decl.types.some((t) => hasCardType(cd, t));
}

/** Wo steht Thebinxan? Braucht die CPU-Antwort, um den Ansager zu finden. */
function findThebinxan(engine) {
  return (engine.cardInstances || []).find(
    (i) => i && i.zone === 'support' && !i.faceDown && i.name === CARD_NAME,
  ) || null;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'electric_strike' }, impactMs: 260,
  },

  /**
   * ── CPU-Ansage ──
   * Gefragt wird der GEGNER des Thebinxan-Spielers; `cpuResponse` bekommt
   * aber keinen Spielerindex mit, also leite ich ihn ueber die Karte auf
   * dem Feld ab.
   *
   * Geraten wird aus dem Kartengedaechtnis der Engine (`knownOpponentCards`)
   * — also NUR aus dem, was die CPU oeffentlich gesehen hat, nie aus dem
   * Serverwissen. Gewaehlt wird die Ansage, unter der die meisten bekannten
   * Karten fallen; bei Gleichstand eine davon.
   *
   * Weiss sie nichts, raet sie zufaellig — aber NIE "Hero/Ascended Hero",
   * solange sie nicht gesehen hat, dass so etwas ueberhaupt im Deck des
   * Gegners steckt (Als Vorgabe). Enthuellte Deckkarten landen genau dafuer
   * im `deck`-Fach des Gedaechtnisses; Thebinxans eigener Effekt fuettert
   * es also mit jeder Aktivierung.
   *
   * ANMERKUNG: Enthuellt wird die oberste Karte des DECKS, das Gedaechtnis
   * zaehlt aber vor allem bekannte HANDkarten. Das ist ein indirektes
   * Signal (beides stammt aus demselben Deck) — so von Al vorgegeben.
   */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || promptData?.type !== 'optionPicker') return undefined;
    const ids = new Set((promptData.options || []).map((o) => o.id));
    if (!ids.has('artifact')) return undefined;          // nicht unsere Abfrage

    const card = findThebinxan(engine);
    if (!card) return undefined;
    const owner = card.controller ?? card.owner;
    const declarer = engine.opponentOf(owner);                // die CPU wird gefragt

    let known = { hand: {}, deck: {} };
    try { known = engine.knownOpponentCards(declarer) || known; } catch { /* Beiwerk */ }

    // Beste Ansage nach bekannten Handkarten.
    let best = null;
    let bestScore = 0;
    for (const decl of DECLARATIONS) {
      if (!ids.has(decl.id)) continue;
      let score = 0;
      for (const [name, count] of Object.entries(known.hand || {})) {
        if (matchesDeclaration(engine, name, decl.id)) score += count;
      }
      if (score > bestScore) { bestScore = score; best = decl.id; }
    }
    if (best) return { optionId: best };

    // Nichts bekannt -> zufaellig, Helden nur bei belegtem Deckwissen.
    const heroSeenInDeck = Object.keys(known.deck || {}).some((name) => {
      const cd = engine._getCardDB()[name];
      return !!cd && (hasCardType(cd, 'Hero') || hasCardType(cd, 'Ascended Hero'));
    });
    const pool = DECLARATIONS
      .filter((d) => ids.has(d.id))
      .filter((d) => d.id !== 'heroascended' || heroSeenInDeck);
    const choices = pool.length > 0 ? pool : DECLARATIONS.filter((d) => ids.has(d.id));
    const pick = choices[Math.floor(Math.random() * choices.length)];
    return { optionId: pick.id };
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['support'],
  creatureEffect: true,

  canSummon: makeSingletonCanSummon(CARD_NAME),

  canActivateCreatureEffect(ctx) {
    const ps = ctx._engine.gs.players[ctx.cardOwner];
    // W5b-Z5 (Al, Welle 5): „Thebinxan unter Handsperre ist gesperrt!" – die aufgedeckte Karte käme nicht auf die Hand;
    // nicht aktivierbar, nichts verbraucht (Vorbild Camouflaged Kappa / Timid Tanuki).
    if (ps?.handLocked) return false;
    if (searchBlocked(ctx._engine, ctx.cardOwner) || deckAusgangGesperrt(ctx._engine, ctx.cardOwner)) return false;   // ebenso unter Siege („cannot add cards from their deck … to their hand") und Knight of Kings [B]
    return (ps?.mainDeck || []).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const oppIdx = engine.opponentOf(pi);
    const inst = ctx.card;
    const ps = gs.players[pi];
    const opp = gs.players[oppIdx];
    if (!ps || !opp) return false;

    const topCard = (ps.mainDeck || [])[0];
    if (!topCard) return false;
    // Welle 11 (Al, R3): keine Zielwahl — die 8 Gold des War Council Gathering Place werden direkt vor der Auflösung abgezogen.
    if (!(await zahleGatheringGebuehr(engine, inst))) return false;

    // ── Der Gegner sagt an (keine Abbruchmoeglichkeit) ──
    const declared = await engine.promptGeneric(oppIdx, {
      type: 'optionPicker',
      title: CARD_NAME,
      description: `${ps.username} reveals the top card of their deck. Declare a card type — if you are wrong, all your targets take ${ctx.estimateDamage(DAMAGE, 'creature')} damage.`,   // samt Minocrete
      showCard: CARD_NAME,
      options: DECLARATIONS.map((d) => ({ id: d.id, label: d.label, color: d.color })),
      cancellable: false,
    });
    const declId = declared?.optionId || DECLARATIONS[0].id;   // Ausweichwert
    const decl = DECLARATIONS.find((d) => d.id === declId) || DECLARATIONS[0];

    // Die Ansage MUSS beim Spieler ankommen — er sieht die Abfrage des
    // Gegners ja nicht. Grosses Schild in der Bildmitte, in der Farbe des
    // angesagten Kartentyps, plus ein Eintrag im Ereignisprotokoll.
    engine._broadcastEvent('play_type_declaration', {
      label: decl.label.replace(/^\S+\s/, ''),   // Emoji weg, nur der Text
      color: decl.color,
      declaredBy: opp.username,
    });
    engine.log('thebinxan_declared', {
      player: opp.username, declaration: decl.label.replace(/^\S+\s/, ''),
    });
    await engine._delay(900);                     // Schild lesen lassen

    // ── Enthuellen und auf die Hand ──
    const added = await engine.actionAddCardFromDeckToHand(pi, topCard, {
      source: CARD_NAME, reveal: true, _noKrates: true,   // oberste Karte aufgedeckt, keine Suche
    });
    if (!added) {
      // Handsperre o.ae. — die Ansage ist gefallen, es gibt aber keine
      // enthuellte Karte, also auch keinen Vergleich.
      engine.log('thebinxan_fizzle', { player: ps.username, reason: 'reveal_failed' });
      return true;
    }

    const hit = matchesDeclaration(engine, topCard, declId);
    engine.log('thebinxan_reveal', {
      player: ps.username, card: topCard, correct: hit,
    });

    if (hit) {
      engine.sync();
      return true;                                   // richtig geraten, kein Schaden
    }

    // ── Falsch geraten: 50 Schaden auf ALLE Ziele des Gegners ──
    // Kontrolle statt Seite (Styx 28.9.): „all targets your opponent
    // CONTROLS" — Helden beider Spalten nach Kontrolleur, physisch adressiert.
    const _oppHelden = () => engine.heroesControlledBy(oppIdx)
      .filter(({ hero }) => hero?.name && hero.hp > 0);
    for (const { physOwner, heroIdx: hi } of _oppHelden()) {
      engine._broadcastEvent('play_zone_animation', {
        type: 'electric_strike', owner: physOwner, heroIdx: hi, zoneSlot: -1,
      });
    }
    await engine._delay(420);

    // ★ v1043 („Interference"): ein Schlag auf die ganze Gegnerseite —
    // Helden UND Kreaturen. Gezaehlt wird, was WIRKLICH getroffen wird.
    const _lebendeHelden = _oppHelden().length;
    // Befund 14.12.2026: „all targets" sind Helden und KREATUREN — nicht jede Karte in einer Support Zone. Die alte Liste nahm alles, was der
    // Gegner dort kontrolliert (Equips, Attachments, verdeckte Bakhm-Surprises …); ein Equip ohne HP ging am Schaden sofort in die Ablage, als
    // zählte es per Tempeste Moana als Creature. Zentraler Sammler der Flächenschläge (`collectAoeCreatureTargets`): Kontrolle, offen, wirksame
    // Kartendaten (ein Moana-Equip IST dann Creature), Tokens/Puppets wie bei „any target".
    const _kreaturenDesGegners = () => engine.collectAoeCreatureTargets([oppIdx], {}, ['hero', 'creature']).map(({ inst: k }) => k);
    const _oppKreaturen = _kreaturenDesGegners();
    // Redirecting Aura: eigene Trefferschleife, also hier fragen; das neue Ziel steht danach zweimal in der Liste.
    const treffer = [..._oppHelden().map(({ physOwner, heroIdx, hero }) => ({ type: 'hero', owner: physOwner, heroIdx, hero })), ..._oppKreaturen.map(k => ({ type: 'creature', inst: k }))];
    await engine.flaecheUmleiten({ name: CARD_NAME, owner: pi, heroIdx: inst.heroIdx, zone: 'support' }, treffer, 'creature');
    // ★★ v1185: Klammer meldet zusaetzlich die Kreaturen an das
    // Anti-AoE-Fenster (Deepsea Idol).
    await engine.beginAoeStrike(_lebendeHelden + _oppKreaturen.length, {
      creatures: _oppKreaturen,
      heroes: _oppHelden().map(({ hero }) => hero),   // W78 (Pythia): Helden, die dieser Schlag faellt, sind todgeweiht
      source: { name: CARD_NAME, owner: pi, heroIdx: inst.heroIdx },
      amount: DAMAGE, type: 'creature', sourceOwner: pi,
    });
    try {
    for (const { hero } of treffer) {
      if (!hero?.name || !(hero.hp > 0)) continue;
      await ctx.dealDamage(hero, DAMAGE, 'creature');
    }
    for (const { inst: victim } of treffer) {
      if (victim?.zone !== 'support') continue;        // zwischenzeitlich weg
      await engine.actionDealCreatureDamage(
        { name: CARD_NAME, owner: pi, heroIdx: inst.heroIdx },
        victim, DAMAGE, 'creature',
        { sourceOwner: pi, canBeNegated: true },
      );
    }
    } finally {
      await engine.endMultiHit();
    }

    engine.log('thebinxan_punish', {
      player: ps.username, damage: DAMAGE,
      heroes: _oppHelden().length,
      creatures: _kreaturenDesGegners().length,
    });
    engine.sync();
    return true;
  },
};
