// ════════════════════════════════════════════════════════════════
//  PIXEL PARTIES — DECKBAU-REGELN (Client UND Server)
//
//  Die EINE Stelle fuer alles, was ein Deck darf: Groesse, Heroes im Team, Kopien,
//  Zhigao/Sacred Mirror/Jewel/Blade/Cecilia/Nicolas/Gewuerze … (Potion-Deck-Klauseln
//  von Heroes: die Tabelle daneben, `potion-deck-clauses.js`).
//    Server   require('./public/deck-rules.js').create(() => getCardDB())
//    Browser  <script src="/deck-rules.js">  → window.DeckRules; `app-shared.jsx` legt die
//             Instanz an und gibt die Funktionen unter ihren alten Namen weiter.
//  Der Server prueft damit jedes gespeicherte Deck beim Start einer Partie und jeden
//  Seitendeck-Tausch beim Bestaetigen; der Client zeigt dieselben Gruende an.
//  Texte der Gruende sind fuer Spieler (Englisch).
// ════════════════════════════════════════════════════════════════
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./potion-deck-clauses.js'));
  else root.DeckRules = factory(root.PotionDeckClauses);
}(typeof self !== 'undefined' ? self : this, function (PDC) {
  'use strict';

  /** @param {Function} kartenVon  () => { Name: Kartendaten } (im Browser window.CARDS_BY_NAME, darf anfangs leer sein) */
  function create(kartenVon) {
    const karten = () => kartenVon() || {};
    const istPotion = (n) => !!karten()[n] && karten()[n].cardType === 'Potion';
    const teamVon = (deck) => (deck && deck.heroes) || [];
    const heldNamen = (deck) => teamVon(deck).map(h => h && h.hero).filter(Boolean);
    const SIDE_MAX = 15;

    const CUBE_SIZE = 512;
    function isCubeDeck(deck) { return !!deck && deck.mode === 'cube'; }

    // ── „Zhigao, the Heavenly Emperor" (v991, Als Vorgabe 12.9.) ────────
    // „If this is one of your starting Heroes, you may only bring 1 other
    // starting Hero to the game." — mit Zhigao besteht die Aufstellung aus
    // GENAU ZWEI Helden statt drei. Die Grenze steht hier bei den uebrigen
    // Aufstellungsregeln, nicht im Kartenskript.
    const ZHIGAO = 'Zhigao, the Heavenly Emperor';
    function hasZhigaoHero(deck) {
      return heldNamen(deck).some(n => sameCopyFamily(n, ZHIGAO));
    }
    /** Wie viele Starthelden verlangt diese Aufstellung? */
    function requiredHeroCount(deck) {
      return hasZhigaoHero(deck) ? 2 : 3;
    }

    // ── Potion-Deck-Klauseln der Helden (Chaos-Diamond, Pinta, …) ───────
    // „When this is one of your starting Heroes, your Potion Deck must
    // consist of exactly 15 <Kartenart> with different names whose total
    // levels do not exceed 15." — mit so einem Helden im Team liegen im
    // Potion Deck andere Karten als Potions. Die Tabelle steht in
    // `public/potion-deck-clauses.js` (auch der Server liest sie); hier
    // stehen nur die Anschluesse an `deck.heroes` = Starthelden. KEIN
    // Heldenname in dieser Datei: ein neuer Held ist eine Zeile dort.
    /** Die Klauseln, die fuer die Starthelden dieses Decks gelten (leer = normale Potions). */
    function potionClauses(deck) {
      return PDC.activeClauses(teamVon(deck), sameCopyFamily);
    }
    /**
     * Die Erlaubnisse, die fuer die Starthelden dieses Decks gelten (Kerthwack: „your Potion Deck may contain any card, but only up to
     * 2 copies of each card …"). Sie verbieten nichts, sie erweitern nur — mit einer STRENGEN Klausel im Team gilt allein deren Auswahl.
     * Die Tabelle steht in `public/potion-deck-clauses.js` (PERMISSIONS).
     */
    function potionPermissions(deck) {
      return PDC.activePermissions(teamVon(deck), sameCopyFamily);
    }
    /** Darf diese Karte ins Potion Deck dieses Decks? (Mit Klausel: Klauselkarten, sonst Potions plus, was eine Erlaubnis freigibt.) */
    function potionDeckAccepts(deck, card) {
      return PDC.accepts(potionClauses(deck), card, potionPermissions(deck));
    }
    function potionClauseLevel(name) {
      return PDC.levelOf(karten()[name]);
    }
    /** Verbietet die Potion-Deck-Klausel dieses Helden das Team? (Er schliesst einen Klausel-Helden im Team aus.) */
    function potionClauseTeamConflict(deck, heroName) {
      const mit = PDC.activeClauses([...teamVon(deck), { hero: heroName }], sameCopyFamily);
      return PDC.conflictProblem(mit, karten());
    }

    /**
     * Alle Verstoesse eines Decks, getrennt nach „unfertig" (es fehlt noch etwas: Kartenzahl, Heroes, Pflichtheld) und „verboten" (so laesst sich
     * das Deck nicht bauen). `opts.heroCount`: verlangte Starthelden-Zahl statt 3 (bzw. 2 mit Zhigao) — Draft-Deckbau, wenn der gedraftete Pool
     * weniger Starthelden hergibt; die Kopien begrenzt dort allein der Pool (ebenso `mode: 'drafted'`).
     */
    function deckProblems(deck, opts) {
      const unfertig = [], verboten = [], alle = [];
      const fehlt = (t) => { unfertig.push(t); alle.push(t); }, falsch = (t) => { verboten.push(t); alle.push(t); };
      const fertig = () => ({ incomplete: unfertig, forbidden: verboten, all: alle });
      if (!deck) { fehlt('No deck'); return fertig(); }
      const db = karten(), istDa = Object.keys(db).length > 0;      // Kartendaten noch nicht geladen: unbekannte Namen nicht melden
      const pd = deck.potionDeck || [], main = deck.mainDeck || [], side = deck.sideDeck || [];
      const filledHeroes = teamVon(deck).filter(h => h && h.hero);
      if (isCubeDeck(deck)) {
        if (main.length !== CUBE_SIZE) (main.length < CUBE_SIZE ? fehlt : falsch)('Cube needs exactly ' + CUBE_SIZE + ' cards (' + main.length + '/' + CUBE_SIZE + ')');
        return fertig();
      }
      {
        const mainMax = mainDeckMax(deck), mainN = main.length;
        if (mainN < 60 || mainN > mainMax) {
          (mainN < 60 ? fehlt : falsch)(mainMax === 60 ? 'Main deck needs exactly 60 cards (' + mainN + '/60)'
            : 'Main deck needs 60 to ' + mainMax + ' cards (' + mainN + ')');
        }
      }
      const fest = opts && opts.heroCount != null;
      const heroSoll = fest ? opts.heroCount : requiredHeroCount(deck);
      if (filledHeroes.length !== heroSoll) {
        (filledHeroes.length < heroSoll ? fehlt : falsch)(fest ? 'Need ' + heroSoll + ' Hero' + (heroSoll === 1 ? '' : 'es') + ' (' + filledHeroes.length + '/' + heroSoll + ')'
          : heroSoll === 2
          ? 'With ' + ZHIGAO + ' you may only bring 1 other Hero (' + filledHeroes.length + '/2)'
          : 'Need exactly 3 Heroes (' + filledHeroes.length + '/3)');
      }
      heroTeamProblems(filledHeroes).forEach(falsch);
      // Unbekannte Karten und Tokens: in keinem Deck.
      if (istDa) {
        for (const n of new Set([...main, ...pd, ...side])) {
          if (!db[n]) falsch('Unknown card "' + n + '"');
          else if (db[n].cardType === 'Token') falsch('"' + n + '" is a Token and cannot be in a deck');
        }
      }
      const pc = pd.length;
      const klauseln = potionClauses(deck);
      if (klauseln.length > 0) {
        // Potion-Deck-Klausel eines Starthelden (Chaos-Diamond, Pinta, …): genaue
        // Kartenzahl, nur passende Karten, verschiedene Namen, Gesamtlevel-Grenze.
        // Schliessen die Klausel-Helden einander aus (Chaos-Diamond + Pinta), ist das EINE klare Meldung wert.
        const konflikt = PDC.conflictProblem(klauseln, db);
        const passt = !konflikt && pc <= PDC.requiredSize(klauseln) && PDC.poolOk(klauseln, pd, n => db[n], copyFamilyKey);   // nur noch nicht voll
        if (konflikt) falsch(konflikt);
        else PDC.problems(klauseln, pd, n => db[n], copyFamilyKey).forEach(passt ? fehlt : falsch);
      } else {
        if (pc !== 0 && (pc < 5 || pc > 15)) (pc < 5 ? fehlt : falsch)('Potion Deck must have 0 or 5-15 cards (' + pc + ')');
        // Ohne strenge Klausel: Potions — und, was eine Erlaubnis (Kerthwack) freigibt, je Name hoechstens so oft, wie sie sagt.
        const erlaubnisse = potionPermissions(deck);
        if (pd.some(n => !PDC.accepts([], db[n], erlaubnisse))) falsch('Potion Deck may only contain Potions');
        PDC.permissionProblems([], erlaubnisse, pd, n => db[n], copyFamilyKey).forEach(falsch);
      }
      if (side.length > SIDE_MAX) falsch('Side Deck may have at most ' + SIDE_MAX + ' cards (' + side.length + '/' + SIDE_MAX + ')');
      // Pflicht-Startheld (Balta braucht Asar).
      for (const h of filledHeroes) {
        const pflicht = pflichtStartheld(h.hero);
        if (pflicht && !filledHeroes.some(x => x.hero === pflicht)) fehlt('"' + h.hero + '" needs "' + pflicht + '" as one of your Starting Heroes');
      }
      // Helden mit Team-Bedingung fuers Main Deck (Gabby, the Pirate Zombie).
      for (const n of new Set(main)) {
        if (!mainDeckHeroRequirementMet(deck, n)) {
          falsch('"' + n + '" may only be in the Main Deck if "' + mainDeckHeroRequirement(n) + '" is one of your Starting Heroes');
        }
      }
      // Potions im Main Deck brauchen Nicolas ODER einen Gewuerz-Platz
      // („Secret Spice"-Artefakte, siehe spiceMainDeckAllowance).
      const mainPotions = main.filter(istPotion);
      const ungedeckt = hasNicolasHero(deck) ? 0 : Math.max(0, mainPotions.length - spiceExemptMainPotions(deck));
      if (ungedeckt > 0) falsch('Main deck contains ' + ungedeckt + ' Potion' + (ungedeckt === 1 ? '' : 's')
        + ' without Nicolas, the Hidden Alchemist or a matching "Secret Spice" Artifact');
      // Gemeinsame Grenze Main + Potion Deck: hoechstens 15 — Gewuerz-
      // Plaetze im Main Deck ausgenommen (Als Vorgabe 12.9.).
      const gezaehltePotions = countedPotions(deck);
      if (gezaehltePotions > 15) falsch('Combined Potions in Main + Potion Deck cannot exceed 15 (' + gezaehltePotions + '/15)');
      // Kopiengrenzen (4 je Karte; Sacred Blade/Jewel, Cecilia … heben sie) — ein Deck, dem eine solche Karte abhandenkam, ist nicht mehr legal.
      // Gedraftete Decks (`opts.heroCount`, `mode: 'drafted'`) begrenzt allein ihr Pool.
      if (!fest && deck.mode !== 'drafted') {
        const geprueft = new Set();
        for (const n of [...main, ...pd, ...side]) {
          if (geprueft.has(copyFamilyKey(n))) continue;
          geprueft.add(copyFamilyKey(n));
          if (!db[n]) continue;
          const max = getCardMax(deck, n), k = countInDeck(deck, n);
          if (k > max) falsch('At most ' + max + ' copies of "' + n + '" (' + k + '/' + max + ')');
          // Heroes ausserhalb des Teams: je 4 im Main und im Side Deck (wie `canAddCard`).
          if (db[n].cardType === 'Hero') {
            for (const [wo, liste] of [['Main', main], ['Side', side]]) {
              const h = liste.filter(x => sameCopyFamily(x, n)).length;
              if (h > 4) falsch('At most 4 copies of "' + n + '" in the ' + wo + ' Deck (' + h + '/4)');
            }
          }
        }
      }
      return fertig();
    }

    /** Verstoesse der Starthelden untereinander: nur Heroes, keine Ascended Heroes, kein „cannot be one of your Starting Heroes", jeder Name und jeder Vorname einmal. */
    function heroTeamProblems(team) {
      const out = [], db = karten(), da = Object.keys(db).length > 0, namen = team.map(h => h.hero);
      namen.forEach((n, i) => {
        const c = db[n];
        if (!c) { if (da) out.push('Unknown card "' + n + '"'); return; }
        if (namen.indexOf(n) === i) {
          if (c.cardType === 'Ascended Hero') out.push('"' + n + '" is an Ascended Hero and cannot be one of your Starting Heroes');
          else if (c.cardType !== 'Hero') out.push('"' + n + '" is not a Hero');
          else if (isNonStartingHero(n)) out.push('"' + n + '" cannot be one of your Starting Heroes');
          const k = namen.filter(x => sameCopyFamily(x, n)).length;
          if (k > 1 && !MULTI_TEAM_HEROES.has(n) && namen.findIndex(x => sameCopyFamily(x, n)) === i) out.push('"' + n + '" can only be one of your Starting Heroes once');
        }
        const j = namen.findIndex((x, k) => k < i && !sameCopyFamily(x, n) && heroFirstName(x) === heroFirstName(n));
        if (j >= 0) out.push('"' + namen[j] + '" and "' + n + '" cannot be in the same team');
      });
      return out;
    }

    // ── Draft: welches Startteam gibt der gedraftete Pool her? ─────────
    /** Das Potion Deck, das die Starthelden `namen` verlangen (Chaos-Diamond, Pinta), aus dem Pool: die Karten mit den niedrigsten Leveln; [] ohne Klausel, null, wenn der Pool nicht reicht. */
    function draftPotionDeck(namen, pool) {
      const klauseln = potionClauses({ heroes: namen.map(hero => ({ hero })) }), db = karten();
      if (klauseln.length === 0) return [];
      const soll = PDC.requiredSize(klauseln), je = new Map();
      for (const n of pool) if (db[n] && PDC.accepts(klauseln, db[n]) && !je.has(copyFamilyKey(n))) je.set(copyFamilyKey(n), n);
      const wahl = [...je.values()].sort((a, b) => potionClauseLevel(a) - potionClauseLevel(b)).slice(0, Math.max(0, soll));
      return PDC.problems(klauseln, wahl, n => db[n], copyFamilyKey).length === 0 ? wahl : null;
    }
    /** Kann dieses Team aus dem Pool antreten: Namen, Pflicht-Startheld (Balta braucht Asar), Zhigaos Zweierteam, ein Potion Deck fuer Chaos-Diamond/Pinta? */
    function draftTeamOk(namen, pool) {
      const team = namen.map(hero => ({ hero }));
      return namen.length <= requiredHeroCount({ heroes: team }) && heroTeamProblems(team).length === 0
        && namen.every(n => !pflichtStartheld(n) || namen.includes(pflichtStartheld(n))) && draftPotionDeck(namen, pool) !== null;
    }
    /** Das groesste erlaubte Startteam aus dem Pool (3, sonst weniger; [] ohne brauchbaren Hero). `mischen` ordnet die Kandidaten: gleich grosse Teams kommen in dieser Reihenfolge dran. */
    function draftTeam(pool, mischen) {
      let k = pool.filter((n, i) => (karten()[n] || {}).cardType === 'Hero' && !isNonStartingHero(n) && (MULTI_TEAM_HEROES.has(n) || pool.indexOf(n) === i));
      if (mischen) k = mischen(k);
      for (let a = 0; a < k.length; a++) for (let b = a + 1; b < k.length; b++) for (let c = b + 1; c < k.length; c++) if (draftTeamOk([k[a], k[b], k[c]], pool)) return [k[a], k[b], k[c]];
      for (let a = 0; a < k.length; a++) for (let b = a + 1; b < k.length; b++) if (draftTeamOk([k[a], k[b]], pool)) return [k[a], k[b]];
      const einer = k.find(n => draftTeamOk([n], pool));
      return einer ? [einer] : [];
    }
    /** Wie viele Starthelden braucht dieses gedraftete Deck? 3 (mit Zhigao 2), aber nie mehr, als ein erlaubtes Team aus dem Pool fasst (`hoechstens` = `draftTeam(pool).length`). */
    function draftHeroCount(deck, hoechstens) {
      const soll = requiredHeroCount(deck);
      return heldNamen(deck).length === soll ? soll : Math.min(soll, hoechstens);
    }

    /** Darf man mit diesem Deck spielen? `opts` wie bei `deckProblems`. */
    function isDeckLegal(deck, opts) {
      const reasons = deckProblems(deck, opts).all;
      return { legal: reasons.length === 0, reasons };
    }

    /**
     * Import einer Deckdatei: unfertige Decks sind erlaubt, Verbotenes nicht. Ein Cube nimmt nur Karten fuers Main Deck
     * (keine Tokens, von den Abilities nur Performance). Liefert die Gruende (leer = einlesbar).
     */
    function importProblems(deck) {
      if (!isCubeDeck(deck)) return deckProblems(deck).forbidden;
      const out = deckProblems(deck).forbidden, db = karten();
      if (heldNamen(deck).length || (deck.potionDeck || []).length || (deck.sideDeck || []).length) out.push('A Cube has no Heroes, Potion Deck or Side Deck of its own');
      for (const n of new Set(deck.mainDeck || [])) {
        if (!db[n] || db[n].cardType === 'Token' || (db[n].cardType === 'Ability' && n !== 'Performance')) out.push('"' + n + '" cannot be in a Cube');
      }
      return out;
    }

    /**
     * Seitendeck-Tausch: was am Deck nach dem Tausch NEU nicht stimmt, gemessen am Ausgangsdeck des Satzes (leer = so darf gespielt werden).
     * Gezaehlt wird nur das gespielte Deck, nicht das Seitendeck: wer The Sacred Blade herausnimmt, nimmt die fuenfte Kopie mit heraus.
     * `drafted`: gedrafteter Pool (Cube-Turnier) — Heldenzahl wie zu Beginn, keine Kopiengrenzen.
     */
    function sideDeckProblems(deck, original, drafted) {
      const opts = drafted ? { heroCount: heldNamen(original).length } : undefined;
      const gruende = (d) => deckProblems({ ...d, sideDeck: [] }, opts).all;
      const vorher = gruende(original);
      return gruende(deck).filter(r => vorher.indexOf(r) < 0);
    }

    // ── Kopienfamilie (v818, Al 6.9.) ──────────────────────────────────
    // „Queen of Kings [B]" und „Queen of Kings [W]" sind DIESELBE Karte mit
    // verschiedenen Effekten — `[B]`/`[W]` ist nur ein Datenbank-Hinweis.
    // Fuer alle Kopienlimits zaehlt der Namensstamm: max. 1 Kasperov im
    // Team (egal welche Farbe), 4 Queens beliebig gemischt, 8 Pawns ueber
    // beide Farben ZUSAMMEN. Hier steht die eine Auslegung, die
    // `countInDeck` und die Abschnittszaehler in `canAddCard` nutzen.
    const COPY_FAMILY_RE = /\s*\[(B|W)\]$/;
    function copyFamilyKey(cardName) {
      return String(cardName || '').replace(COPY_FAMILY_RE, '');
    }
    function sameCopyFamily(a, b) {
      return a === b || copyFamilyKey(a) === copyFamilyKey(b);
    }

    function countInDeck(deck, cardName, excludeSection) {
      let count = 0;
      if (excludeSection !== 'main') count += (deck.mainDeck || []).filter(n => sameCopyFamily(n, cardName)).length;
      if (excludeSection !== 'potion') {
        // Kerthwack: „Copies of cards played in your Potion Deck, except Potions, do not count towards the number of copies of those
        // cards in your deck." — Kopien dort zaehlen (ausser Potions) nicht zu den Kopien im Deck, auch nicht fuer Sacred Jewel & Co.
        // Mit Nicolas im Team zaehlen die Potions weiter ueber beide Decks (2 Kopien, 15 Stueck) — sie sind ja ausgenommen von der Ausnahme.
        const erlaubnisse = potionPermissions(deck);
        count += (deck.potionDeck || []).filter(n => sameCopyFamily(n, cardName) && PDC.potionCopyCounts(erlaubnisse, karten()[n])).length;
      }
      if (excludeSection !== 'side') count += (deck.sideDeck || []).filter(n => sameCopyFamily(n, cardName)).length;
      if (excludeSection !== 'heroes') {
        (deck.heroes || []).forEach(h => { if (h && sameCopyFamily(h.hero, cardName)) count++; });
      }
      return count;
    }

    function hasNicolasHero(deck) {
      return heldNamen(deck).includes('Nicolas, the Hidden Alchemist');
    }

    // "The Sacred Jewel" deck-building clause: "If you have 4 copies of this
    // card in your deck, your deck may contain 5 copies of every Artifact."
    // Returns true when the deck currently has ≥ 4 copies of The Sacred Jewel
    // (main + potion + heroes; the Side Deck does not count, Spielgestalter
    // 23.12.2026). When active, every Artifact's per-card cap is
    // raised by one (4 → 5), including The Sacred Jewel itself.
    const SACRED_JEWEL = 'The Sacred Jewel';
    function hasSacredJewelArtifactBonus(deck) {
      return countInDeck(deck, SACRED_JEWEL, 'side') >= 4;   // „in your deck": ohne Side Deck (Spielgestalter 23.12.2026)
    }

    // „The Sacred Blade": „If you have 4 copies of this card in your deck, your
    // deck may contain 5 copies of every Attack, Spell and Creature." — Gegenstueck
    // zum Sacred Jewel (Artifacts) und Cecilia (Attacks, Spells, Artifacts).
    const SACRED_BLADE = 'The Sacred Blade';
    const SACRED_BLADE_TYPES = new Set(['Attack', 'Spell', 'Creature']);
    function hasSacredBladeBonus(deck) {
      return countInDeck(deck, SACRED_BLADE, 'side') >= 4;
    }

    // „The Sacred Mirror": „If you have 4 copies of this card in your deck, your
    // deck may contain up to 80 cards." — das Main Deck darf dann 60 bis 80 Karten
    // haben (sonst genau 60). Cube-Decks haben ihre eigene Groesse.
    const SACRED_MIRROR = 'The Sacred Mirror';
    function hasSacredMirrorBonus(deck) {
      return countInDeck(deck, SACRED_MIRROR, 'side') >= 4;
    }
    function mainDeckMax(deck) {
      if (isCubeDeck(deck)) return CUBE_SIZE;
      return hasSacredMirrorBonus(deck) ? 80 : 60;
    }

    // "Cecilia, the Harrowing Crusader": *"When you play this Hero, you may
    // play up to 5 copies of any Attacks, Spells and Artifacts in your
    // deck."* Bei einem HELDEN heisst "when you play this Hero" — wie bei
    // Nicolas — dass er im Team steht; die Klausel ist eine Deckbauregel.
    // Hebt die Kopiengrenze dieser drei Typen von 4 auf 5.
    //
    // Trifft sie mit der Sacred-Jewel-Klausel zusammen, gilt der HOEHERE
    // Wert: beides sind Erlaubnisse, keine Beschraenkungen. Bei Artifacts
    // sagen beide 5, das faellt also zusammen; Cecilias eigener Beitrag
    // sind Attacks und Spells.
    const CECILIA_CRUSADER = 'Cecilia, the Harrowing Crusader';
    const CECILIA_TYPES = new Set(['Attack', 'Spell', 'Artifact']);
    function hasCeciliaCopyBonus(deck) {
      return heldNamen(deck).includes(CECILIA_CRUSADER);
    }

    // ── „SECRET SPICE"-KLAUSEL (v948, Lesart nach Als Vorgabe 12.9.) ──
    // „For every 2 copies of this card in your deck, your deck may contain
    //  a copy of \"X\" or \"Y\"."
    //
    // Fuenf Artefakte der Reihe „Spices" sagen das, jedes mit eigener
    // Liste. Sie sind reine DECKBAU-Karten — im Spiel tun sie nichts und
    // brauchen deshalb auch kein Effektskript; die ganze Karte lebt hier.
    //
    // ★ WAS SIE OEFFNEN, IST DAS MAIN DECK. Ins Potion Deck duerfen 2
    // Kopien jeder Potion ohnehin — das waere kein Effekt. Die Gewuerze
    // wirken wie ein auf einzelne Namen beschraenkter Nicolas: je 2 Kopien
    // des Gewuerzes darf EINE Kopie einer der genannten Potions ins MAIN
    // Deck (und ist damit ziehbar). Der Platz ist geteilt — „a copy of X
    // or Y" ist ein Platz mit freier Wahl, und jede Kopie einer anderen
    // Potion derselben Liste im Main Deck verbraucht ihn.
    //
    // Die Obergrenze von 2 Kopien je Potion ueber Main- und Potion-Deck
    // ZUSAMMEN bleibt unangetastet (wie bei Nicolas) — mehr Gewuerze
    // heben sie nicht auf, sie verteilen nur mehr Plaetze.
    //
    // Die Tabelle wird aus dem KARTENTEXT gelesen, nicht abgeschrieben:
    // jedes Artefakt mit Archetyp „Spices" und diesem Satz traegt seine
    // Namen in Anfuehrungszeichen. Ein sechstes Gewuerz wirkt damit von
    // selbst, ohne Code-Aenderung.
    // Die Rechnung steht in public/potion-deck-clauses.js (Deckbau und Seitenwechsel, Server wie Client).

    /** Kopien dieses Namens im MAIN Deck (die Gewuerz-Plaetze gelten nur dort). */
    function countInMainDeck(deck, cardName) {
      return ((deck && deck.mainDeck) || []).filter(n => sameCopyFamily(n, cardName)).length;
    }

    /**
     * Wie viele Kopien dieser Potion die Gewuerze im MAIN DECK erlauben.
     * 0 = die Potion steht auf keiner Liste oder es liegt kein (ausreichendes)
     * Gewuerz im Deck. Gedeckelt durch die normale 2-Kopien-Grenze.
     */
    function spiceMainDeckAllowance(deck, potionName) {
      return PDC.spiceAllowance(deck, potionName, karten());
    }

    /** Darf diese Potion (noch) ins MAIN Deck? Nicolas oeffnet es fuer alle. */
    function potionAllowedInMainDeck(deck, potionName) {
      if (hasNicolasHero(deck)) return true;
      return countInMainDeck(deck, potionName) < spiceMainDeckAllowance(deck, potionName);
    }

    /**
     * ★ Gewuerz-Plaetze zaehlen NICHT gegen die 15-Potion-Grenze (Als
     * Vorgabe 12.9.). Mit Zamorin und 16 Gewuerz-Artefakten duerfen also 16
     * Potions im Main Deck liegen UND weiterhin 5-15 im Potion Deck.
     *
     * Befreit sind je Gewuerz hoechstens so viele passende Main-Deck-
     * Potions, wie es Plaetze gibt — der Rest (also alles, was nur ueber
     * Nicolas dort liegt) zaehlt normal mit.
     */
    function spiceExemptMainPotions(deck) {
      return PDC.spiceExempt(deck, karten());
    }

    /** Potions, die gegen die 15er-Grenze zaehlen (Gewuerz-Plaetze ausgenommen). */
    function countedPotions(deck) {
      const imMain = ((deck && deck.mainDeck) || []).filter(istPotion).length;
      // Nur echte Potions: bei Chaos-Diamond liegen Spells im Potion Deck.
      const imPotionDeck = ((deck && deck.potionDeck) || []).filter(istPotion).length;
      return imPotionDeck + Math.max(0, imMain - spiceExemptMainPotions(deck));
    }

    // Heroes whose card text explicitly allows multiple copies in the team
    // slot ("You may play any number of copies of this Hero as part of your
    // Starting Heroes"). They also get an unlimited global cap, with the
    // per-section caps in canAddCard (team: 3 slots, main: 4, side: 4) doing
    // the actual limiting.
    const MULTI_TEAM_HEROES = new Set(['Peter Röll, the Protagonist']);

    // Karten, deren Text die Kopienzahl im Deck ausdruecklich freigibt
    // („Your deck may contain any number of …"). Gleiche Bauart wie
    // MULTI_TEAM_HEROES: die Obergrenze faellt hier, die tatsaechliche
    // Schranke bleibt die Deckgroesse (60 Hauptdeck / 15 Nebendeck).
    // Bewusst NICHT ueber `maxCopies` in cards.json geloest — JSON kennt
    // kein Infinity, eine grosse Zahl waere geraten und die Anzeige zeigte
    // „n/999" statt „n/∞".
    const UNLIMITED_COPY_CARDS = new Set(['Infinitely Reproducing Slime', 'Ritual Animal']);

    // ── Helden mit gleichem Vornamen schliessen einander im Team aus ──
    // Als Regel (18.8.): „Heroes mit denselben Namen (Alice) aber
    // verschiedenen Titeln sollten mutually exclusive im Hero-Lineup
    // sein." Vorname = alles vor dem ERSTEN Komma.
    //
    // Betrifft heute nur zwei echte Paare, weil die Team-Sektion ohnehin
    // nur `cardType === 'Hero'` annimmt: alle Basis/Ascended-Paare
    // (Beato, Taio, Layn, Champion …) sind damit automatisch aussen vor —
    // Ascended Heroes liegen im Hauptdeck.
    //   • Alice, the Puppeteer Girl / Alice, the Transfer Student → gilt
    //   • Gabby, the Boarding Broad / Gabby, the Pirate Zombie → gilt,
    //     wirkt aber nicht: der Pirate Zombie sagt selbst „This cannot be
    //     one of your starting Heroes"
    //   • Kasperov, the King of Kings [B] / [W] → gilt ebenfalls
    //
    // Bei IDENTISCHEM Namensteil gilt die Regel ohne Ausnahme — auch
    // Kasperov, the King of Kings [B] und [W] schliessen einander aus
    // (Als Ruling 18.8.: „bei identischen Namen sollte das klar sein").
    // ★ v704 (Als Auftrag 3.9.): „This cannot be one of your Starting
    // Heroes." wird jetzt ERZWUNGEN — bisher stand der Satz nur im
    // Kartentext (Gabby, the Pirate Zombie, Tri Ad, the Puppet Mistress,
    // …). Ausgelegt aus dem Kartentext, damit kuenftige Karten mit dem
    // Satz automatisch mitgehen; der Server nutzt dieselbe Regel fuer
    // den Daily-Hero-Pool (`isNonStartingHero` in server.js).
    const NON_STARTING_HERO_RE = /cannot be one of your starting heroes/i;
    function isNonStartingHero(cardName) {
      const card = karten()[cardName];
      return !!card && card.cardType === 'Hero' && NON_STARTING_HERO_RE.test(String(card.effectEn || card.effect || ''));
    }

    // „If this is one of your Starting Heroes, you must also play "X" as one of your Starting Heroes."
    // (Balta, the Ancestral Student). Aus dem Kartentext; Server-Spiegel `pflichtStartheldProblem`.
    const PFLICHT_HELD_RE = /you must also play "([^"]+)" as one of your starting heroes/i;
    function pflichtStartheld(cardName) {
      const card = karten()[cardName];
      const m = card && PFLICHT_HELD_RE.exec(String(card.effectEn || card.effect || ''));
      return m ? m[1] : null;
    }

    // „You may play this card in your main deck if "X" is one of your
    // starting Heroes." (Gabby, the Pirate Zombie): ein Held im Main Deck nur
    // mit X im Team. Aus dem Kartentext gelesen, wie NON_STARTING_HERO_RE.
    const MAIN_DECK_HERO_REQ_RE = /you may play this card in your main deck if "([^"]+)" is one of your starting heroes/i;
    function mainDeckHeroRequirement(cardName) {
      const card = karten()[cardName];
      if (!card || card.cardType !== 'Hero') return null;
      const m = MAIN_DECK_HERO_REQ_RE.exec(String(card.effectEn || card.effect || ''));
      return m ? m[1] : null;
    }
    function mainDeckHeroRequirementMet(deck, cardName) {
      const req = mainDeckHeroRequirement(cardName);
      return !req || heldNamen(deck).includes(req);
    }

    function heroFirstName(cardName) {
      return String(cardName || '').split(',')[0].trim();
    }

    /**
     * Steht im Team schon ein Held mit demselben Vornamen, aber anderem
     * vollen Namen? `ignoreIdx` laesst einen Platz aus (fuer Pruefungen
     * beim Austauschen eines Slots).
     */
    function teamHasNameClash(deck, cardName, ignoreIdx) {
      const first = heroFirstName(cardName);
      if (!first) return false;
      return teamVon(deck).some((h, i) => {
        if (i === ignoreIdx) return false;
        const other = h && h.hero;
        if (!other || other === cardName) return false;
        return heroFirstName(other) === first;
      });
    }

    // Effective per-card max across sections. Centralizes the default-4
    // logic and the Sacred Jewel exception so callers (canAddCard, auto-trim
    // on Sacred Jewel removal, etc.) all agree.
    function getCardMax(deck, cardName) {
      const card = karten()[cardName];
      if (!card) return 0;
      // Kartentext schlaegt jede Typregel: „Your deck may contain any
      // number of …". Steht VOR `maxCopies`, damit ein spaeter gesetztes
      // Feld die Freigabe nicht versehentlich wieder deckelt.
      if (UNLIMITED_COPY_CARDS.has(cardName)) return Infinity;
      if (card.maxCopies != null) return card.maxCopies;
      const ct = card.cardType;
      // Heroes: 1 copy in the team slot + up to 4 copies in main / side
      // deck (for Goff-style attach mechanics where a Creature pulls a
      // Hero from main deck or hand). Per-section caps are enforced
      // separately in canAddCard so the team slot stays at 1 even
      // though the global cap is 5. Multi-team heroes (Peter Röll) get
      // Infinity here — the per-section caps cover their actual limits.
      if (ct === 'Hero') return MULTI_TEAM_HEROES.has(cardName) ? Infinity : 5;
      // Potions: 2 Kopien über Main- und Potion-Deck zusammen. Die
      // Gewürz-Klausel ändert daran NICHTS — sie entscheidet nur, ob eine
      // Potion überhaupt ins MAIN Deck darf (siehe canAddCard).
      if (ct === 'Potion') return PDC.POTION_BASE_MAX;
      if (ct === 'Ability') return Infinity;
      // Erst die Sonderklauseln sammeln, dann die grosszuegigste nehmen —
      // so schliessen zwei Erlaubnisse einander nicht aus.
      let max = 4;
      if (ct === 'Artifact' && hasSacredJewelArtifactBonus(deck)) max = Math.max(max, 5);
      if (CECILIA_TYPES.has(ct) && hasCeciliaCopyBonus(deck)) max = Math.max(max, 5);
      if (SACRED_BLADE_TYPES.has(ct) && hasSacredBladeBonus(deck)) max = Math.max(max, 5);
      return max;
    }

    /** `opts.ignoreCopyLimit`: ohne die Kopiengrenzen (4 je Karte, 2 je Potion, 4 Helden im Main Deck …) — Draft-Deckbau:
     *  dort begrenzt der gedraftete Pool die Kopien; alle anderen Deckbauregeln (Nicolas, Gewuerze, Potion-Deck-Klauseln,
     *  Zhigao, Sacred Mirror, Heldenteam …) gelten unveraendert. */
    function canAddCard(deck, cardName, section, opts) {
      const noCopyLimit = !!(opts && opts.ignoreCopyLimit);
      const card = karten()[cardName];
      if (!card) return false;
      const ct = card.cardType;
      // Token cards cannot be added to any deck
      if (ct === 'Token') return false;
      // Cube Draft: single 480-card list, no per-name cap, no hero / potion /
      // side sections. Only the 'main' section is addressable; everything
      // else is rejected. Abilities other than 'Performance' are not legal
      // cube cards (filter mirrored in the deck-builder gallery).
      if (isCubeDeck(deck)) {
        if (section !== 'main') return false;
        if (ct === 'Ability' && cardName !== 'Performance') return false;
        if ((deck.mainDeck || []).length >= CUBE_SIZE) return false;
        return true;
      }
      const effMax = noCopyLimit ? Infinity : getCardMax(deck, cardName);
      if (section === 'main') {
        // Heroes are now legal in main deck up to 4 copies (Goff-style
        // attach mechanic — main-deck Heroes are drawable and can be
        // pulled by Creatures that declare attachableHeroes). The team
        // slot still caps at 1 of each Hero (handled in the 'hero'
        // branch below), so global cap stays at 5 (1 team + 4 main).
        if (ct === 'Hero') {
          if (!mainDeckHeroRequirementMet(deck, cardName)) return false;   // Gabby, the Pirate Zombie
          if ((deck.mainDeck || []).length >= mainDeckMax(deck)) return false;
          const inMain = (deck.mainDeck || []).filter(n => sameCopyFamily(n, cardName)).length;
          if (!noCopyLimit && inMain >= 4) return false;
          if (countInDeck(deck, cardName) >= effMax) return false;
          return true;
        }
        // Potions im MAIN Deck: Nicolas öffnet es für alle, die
        // „Secret Spice"-Artefakte für die von ihnen genannten Namen
        // (je 2 Kopien des Gewürzes ein Platz, geteilt über seine Liste).
        if (ct === 'Potion') {
          // Ueber einen Gewuerz-Platz? Dann zaehlt die Karte NICHT gegen die
          // 15er-Grenze (Als Vorgabe 12.9.) — nur was allein ueber Nicolas
          // im Main Deck liegt, tut das.
          const ueberGewuerz = countInMainDeck(deck, cardName) < spiceMainDeckAllowance(deck, cardName);
          if (!ueberGewuerz && !hasNicolasHero(deck)) return false;
          if ((deck.mainDeck || []).length >= mainDeckMax(deck)) return false;
          if (!ueberGewuerz && countedPotions(deck) >= 15) return false;
          if (countInDeck(deck, cardName) >= effMax) return false;
          return true;
        }
        if ((deck.mainDeck || []).length >= mainDeckMax(deck)) return false;
        if (effMax === Infinity) return true;
        if (countInDeck(deck, cardName) >= effMax) return false;
        return true;
      }
      if (section === 'potion') {
        // Potion-Deck-Klausel eines Starthelden (Chaos-Diamond, Pinta, …): nur
        // Klauselkarten, je Name eine Kopie, genaue Kartenzahl, Gesamtlevel-Grenze.
        const klauseln = potionClauses(deck);
        const erlaubnisse = potionPermissions(deck);
        // Kerthwack: eine Nicht-Potion im Potion Deck zaehlt nicht zu den Kopien im Deck (`countInDeck`) — ihre eigene Grenze
        // ist die je-Name-Grenze der Erlaubnis (oder, mit strenger Klausel, deren „je Name 1x").
        const ausgenommen = !PDC.potionCopyCounts(erlaubnisse, card);
        if (klauseln.length > 0) {
          if (!PDC.accepts(klauseln, card)) return false;
          const pd = deck.potionDeck || [];
          const soll = PDC.requiredSize(klauseln);
          if (soll === -1 || pd.length >= soll) return false;
          if (PDC.needsDistinct(klauseln) && pd.some(n => sameCopyFamily(n, cardName))) return false;
          if (pd.reduce((n, name) => n + potionClauseLevel(name), 0) + potionClauseLevel(cardName) > PDC.maxLevel(klauseln)) return false;
          if (!ausgenommen && countInDeck(deck, cardName) >= effMax) return false;
          return true;
        }
        if (!PDC.accepts([], card, erlaubnisse)) return false;
        if ((deck.potionDeck || []).length >= 15) return false;
        if (ct !== 'Potion') {
          // Nur dank der Erlaubnis im Potion Deck: je Name hoechstens `maxCopies` (Kerthwack: 2), sonst keine Grenze.
          if ((deck.potionDeck || []).filter(n => sameCopyFamily(n, cardName)).length >= PDC.copyCap(erlaubnisse)) return false;
          return true;
        }
        // Gemeinsame Grenze ueber Main- und Potion-Deck: hoechstens 15
        // Potions. Was ueber einen Gewuerz-Platz im Main Deck liegt, zaehlt
        // dabei NICHT mit (Als Vorgabe 12.9.) — das Potion Deck bleibt also
        // auch dann voll bespielbar, wenn das Main Deck voller
        // Gewuerz-Potions steckt.
        if (countedPotions(deck) >= 15) return false;
        if (countInDeck(deck, cardName) >= effMax) return false;
        return true;
      }
      if (section === 'hero') {
        if (ct !== 'Hero') return false;
        if (isNonStartingHero(cardName)) return false; // v704: „cannot be one of your Starting Heroes"
        if (!(deck.heroes || []).some(h => !h || !h.hero)) return false;
        // Potion-Deck-Klauseln: Chaos-Diamond und Pinta schliessen einander aus (das Potion Deck passt nur zu einem).
        if (potionClauseTeamConflict(deck, cardName)) return false;
        // ★ Zhigao-Grenze (v991): mit ihm im Team sind es ZWEI Helden. Ist
        // die Zahl erreicht, geht kein weiterer mehr hinein — und Zhigao
        // selbst passt nicht mehr dazu, wenn schon zwei andere stehen.
        {
          const belegt = (deck.heroes || []).filter(h => h && h.hero).length;
          const mitZhigao = hasZhigaoHero(deck) || sameCopyFamily(cardName, ZHIGAO);
          if (mitZhigao && belegt >= 2) return false;
        }
        // Team slot: only ONE copy of each Hero may be in the team — except
        // for Heroes whose text allows multiple copies (Peter Röll). Those
        // are still gated by the 3 available team slots (the .some check
        // above) but skip the per-name uniqueness check.
        if (!MULTI_TEAM_HEROES.has(cardName)) {
          const inTeam = heldNamen(deck).filter(n => sameCopyFamily(n, cardName)).length;
          if (inTeam >= 1) return false;
        }
        // Gleicher Vorname, anderer Titel → schliesst einander aus
        // (Als Regel 18.8., siehe teamHasNameClash).
        if (teamHasNameClash(deck, cardName)) return false;
        if (countInDeck(deck, cardName) >= effMax) return false;
        return true;
      }
      if (section === 'side') {
        if ((deck.sideDeck || []).length >= SIDE_MAX) return false;
        if (effMax === Infinity) return true;
        if (ct === 'Hero') {
          const inSide = (deck.sideDeck || []).filter(n => sameCopyFamily(n, cardName)).length;
          if (inSide >= 4) return false;
        }
        if (countInDeck(deck, cardName) >= effMax) return false;
        return true;
      }
      return false;
    }

    // Trim any card in the deck whose count exceeds its effective max.
    // Used after removing a Sacred Jewel copy that drops the count below 4
    // (revoking the 5-copy-Artifact bonus) — any Artifact currently at 5
    // copies has its extras removed. Returns a new deck object; mutates no
    // inputs. Trim order: side deck first (least impactful), then potion
    // deck, then main deck (so the player's core strategy is preserved as
    // much as possible).
    function trimOverLimitCopies(deck) {
      const out = {
        ...deck,
        mainDeck: [...(deck.mainDeck || [])],
        potionDeck: [...(deck.potionDeck || [])],
        sideDeck: [...(deck.sideDeck || [])],
        heroes: [...(deck.heroes || [])],
      };
      // Walk every distinct card name in the deck.
      const distinct = new Set([
        ...out.mainDeck, ...out.potionDeck, ...out.sideDeck,
        ...heldNamen(out),
      ]);
      for (const cardName of distinct) {
        const max = getCardMax(out, cardName);
        if (!Number.isFinite(max)) continue;
        let count = countInDeck(out, cardName);
        if (count <= max) continue;
        // Remove excess from side → potion → main (heroes stay put; hero
        // max is 1 so excess here shouldn't occur in practice).
        const sections = ['sideDeck', 'potionDeck', 'mainDeck'];
        // Kerthwack: Kopien im Potion Deck, die nicht mitzaehlen (`countInDeck`), tragen auch nicht zum Ueberschuss bei —
        // sie bleiben stehen, sonst wuerde ein Aufraeumen das Potion Deck leerraeumen, ohne die Grenze zu senken.
        const erlaubnisse = potionPermissions(out);
        const zaehlt = (sk, n) => sk !== 'potionDeck' || PDC.potionCopyCounts(erlaubnisse, karten()[n]);
        for (const sk of sections) {
          for (let i = out[sk].length - 1; i >= 0 && count > max; i--) {
            if (out[sk][i] === cardName && zaehlt(sk, cardName)) {
              out[sk].splice(i, 1);
              count--;
            }
          }
          if (count <= max) break;
        }
      }
      // ── Groesse des Main Decks (Sacred Mirror) ─────────────────────
      // Faellt der Spiegel unter 4 Kopien, sind nur noch 60 Karten erlaubt: der Ueberhang wird von hinten gekappt.
      if (!isCubeDeck(out)) {
        const grenze = mainDeckMax(out);
        if (out.mainDeck.length > grenze) out.mainDeck.length = grenze;
      }
      // ── Gewuerz-Plaetze im MAIN Deck (v948) ─────────────────────────
      // Faellt ein „Secret Spice" (oder Zamorin) aus dem Deck, verlieren
      // die freigeschalteten Potions ihren Platz im Main Deck. Sie wandern
      // dann ins Potion Deck, solange dort Platz ist — dieselbe Behandlung,
      // die der Deck-Builder beim Entfernen von Nicolas von Hand macht —
      // und fallen sonst heraus. Mit Nicolas im Team passiert hier nichts:
      // er oeffnet das Main Deck fuer jede Potion.
      if (!hasNicolasHero(out)) {
        for (let i = out.mainDeck.length - 1; i >= 0; i--) {
          const name = out.mainDeck[i];
          if (!istPotion(name)) continue;
          // Zaehlt ohne DIESE Kopie: passt sie noch in die Freigabe?
          const ohneDiese = { ...out, mainDeck: out.mainDeck.filter((_, j) => j !== i) };
          if (countInMainDeck(ohneDiese, name) < spiceMainDeckAllowance(ohneDiese, name)) continue;
          out.mainDeck.splice(i, 1);
          // Mit Pinta oder Chaos-Diamond ist das Potion Deck anderen Karten vorbehalten: die Potion fällt dann heraus.
          if (out.potionDeck.length < 15 && potionDeckAccepts(out, karten()[name])) out.potionDeck.push(name);
        }
      }
      return out;
    }

    /**
     * Passt die KARTENART in diese Zone (Seitendeck-Tausch)? Ohne Kopien-, Groessen- und Team-Regeln: die prueft `deckProblems` am Deck nach dem
     * Tausch. Heroes duerfen wie im Deckbau ins Main Deck (Tri Ad, Quetzahuitl, angehaengte Heroes).
     */
    function canCardTypeEnterSection(deck, cardName, section) {
      const card = karten()[cardName];
      if (!card) return false;
      const ct = card.cardType;
      if (ct === 'Token') return false;
      if (section === 'main') {
        if (ct === 'Potion') return hasNicolasHero(deck) || PDC.spiceOpens(deck, cardName, karten());   // Nicolas oder ein Gewürz; ob ein Platz frei ist, entscheidet das Deck nach dem Tausch
        return true;
      }
      if (section === 'potion') {
        // Starthelden mit Potion-Deck-Klausel (Chaos-Diamond, Pinta, …): deren Karten statt Potions.
        return potionDeckAccepts(deck, card);
      }
      if (section === 'hero') {
        return ct === 'Hero' && !isNonStartingHero(cardName); // v704
      }
      if (section === 'side') {
        return true; // Any non-token card can be in side deck
      }
      return false;
    }

    return {
      CUBE_SIZE, isCubeDeck, requiredHeroCount, potionClauses, potionPermissions,
      potionDeckAccepts, potionClauseTeamConflict, deckProblems, heroTeamProblems, isDeckLegal,
      draftPotionDeck, draftTeam, draftHeroCount, importProblems, sideDeckProblems, copyFamilyKey, sameCopyFamily, countInDeck,
      hasNicolasHero, hasSacredJewelArtifactBonus, mainDeckMax, spiceMainDeckAllowance, potionAllowedInMainDeck,
      MULTI_TEAM_HEROES, UNLIMITED_COPY_CARDS, isNonStartingHero, pflichtStartheld, mainDeckHeroRequirement,
      getCardMax, canAddCard, trimOverLimitCopies, canCardTypeEnterSection,
    };
  }

  return { create };
}));
