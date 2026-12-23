// ═══════════════════════════════════════════
//  CARD EFFECT: "Logan, the Investment Monkee"  (Hero, 350 HP / 30 ATK)
//
//  Kartentext:
//    "You may once per turn pay any amount of Gold to place that many
//     Invest Counters on this Hero. If you ever have 0 Gold, remove all
//     Invest Counters from this Hero. At the end of your turn, you may
//     activate one of these effects:
//       - Gain Gold equal to the number of Invest Counters on this Hero.
//       - Deal damage equal to five times the number of Invest Counters
//         on this Hero to any target on the board."
//
//  SPRACHE: alle SICHTBAREN Texte (Prompt-Titel, Beschreibungen,
//  Button-Beschriftungen) sind ENGLISCH — das Spiel ist durchgehend
//  englisch. Nur die Kommentare hier sind deutsch.
//
//  ── AUFBAU ────────────────────────────────────────────────────────
//  Drei Teile, drei Mechaniken:
//
//   1. EINZAHLEN — `heroEffect` + `onHeroEffect`. Das Einmal-pro-Zug
//      erzwingt der Server ueber `hero-effect:<Name>:<pi>:<heroIdx>`;
//      diese Datei muss dafuer nichts tun.
//      Einen Zahleneingabe-Prompt gibt es in der Engine nicht, deshalb
//      ein `optionPicker` mit `renderAs: 'dropdown'` — dasselbe Muster
//      wie Siphems "spend N counters"-Liste, damit auch 40 Gold keine
//      Knopfwand erzeugen.
//
//   2. PLEITE RAEUMT AUF — der Zustandsvertrag `goldStateRule`.
//      "If you EVER have 0 Gold" ist ein Dauerzustand, kein Zeitpunkt.
//      Geprueft wird auf EXAKT 0 — negatives Gold (Debt-O-Tron)
//      raeumt NICHT ab, das ist ausdruecklich gewollt.
//      Die Engine ruft den Vertrag nach JEDER Goldaenderung dieses
//      Spielers: Gewinn, Zahlung, Wipe (Market Crash) UND das rohe
//      Abziehen von Kartenkosten. Ein Traeger statt drei Hooks — die
//      drei liessen die Kostenzahlung durchrutschen (Als Report 16.8.).
//
//   3. AUSZAHLEN — `onTurnEnd` mit einer Wahl aus zwei Effekten.
//      "You may" heisst: Ablehnen muss moeglich sein, also ist der
//      Prompt abbrechbar. Ohne Zaehler wird gar nicht erst gefragt.
//
//  ── ENTSCHEIDUNGEN, die der Text offenlaesst ──────────────────────
//   · Die Zaehler bleiben nach dem Auszahlen LIEGEN. Der Text sagt
//     nichts von "remove"; entfernt werden sie ausschliesslich durch
//     die 0-Gold-Regel. Das macht die Karte stark, ist aber die
//     woertliche Lesart — Al kann es jederzeit umdrehen.
//   · "Any target on the board" = Helden UND Kreaturen BEIDER Seiten.
//   · Einzahlen kostet keine Aktion (kein `heroEffectActionCost`),
//     wie bei den meisten Helden-Effekten.
// ═══════════════════════════════════════════

// Als Ruling 17.8. ("Tuscan Aristocrat"): eine Gold-OPTION faellt weg,
// solange der Gewinn gesperrt ist — statt eine Wahl anzubieten, die
// nichts bringt. Auslegung in `_gold-block-shared.js`.
const { goldGainWouldBeBlocked } = require('./_gold-block-shared');

'use strict';

const CARD_NAME = 'Logan, the Investment Monkee';
const { hatEffekt } = require('./_gained-effects-shared');   // eigener Name ODER gewonnener Effekt (Night, Pseudonia …)
const COUNTER_FIELD = '_investCounters';
const DAMAGE_PER_COUNTER = 5;

// ── Zaehler-Zugriff ────────────────────────────────────────────────
// Gleiche Form wie Waflavs Evolution Counters (`hero._evolutionCounters`):
// roh auf dem Helden-Objekt, 0 wird geloescht statt gespeichert, damit
// der Zustand klein bleibt und die Client-Anzeige (`> 0`) sauber greift.
function getInvest(hero) {
  return (hero && typeof hero[COUNTER_FIELD] === 'number') ? hero[COUNTER_FIELD] : 0;
}

function setInvest(hero, n) {
  if (!hero) return;
  const safe = Math.max(0, Math.floor(n || 0));
  if (safe === 0) delete hero[COUNTER_FIELD];
  else hero[COUNTER_FIELD] = safe;
}

/**
 * Alle Logans, die der Spieler kontrolliert (mehrere Kopien sind moeglich).
 * Kontrolle statt Seite (Styx 28.9.): `physOwner` fuer die Animation.
 */
function ownLogans(engine, pi) {
  const out = [];
  for (const { physOwner, heroIdx: hi, hero } of (engine?.heroesControlledBy?.(pi) || [])) {
    if (hatEffekt(hero, CARD_NAME)) out.push({ hero, heroIdx: hi, physOwner });
  }
  return out;
}

/**
 * Die 0-Gold-Regel. Betrifft ALLE Logans dieses Spielers, nicht nur den
 * ausloesenden — der Text sagt "if you ever have 0 Gold", das ist eine
 * Eigenschaft des SPIELERS.
 */
function pruefePleite(engine, pi) {
  const ps = engine?.gs?.players?.[pi];
  if (!ps) return;
  // WAEHREND der eigenen Einzahlung stillhalten (Als Report 16.8.).
  // Der Ablauf war „bezahlen → Regel greift → Counter setzen → Regel
  // greift nochmal": bei 10 vorhandenen Countern und 50 eingezahltem
  // Gold gab das ZWEI Verfalls-Meldungen (10, dann 50). Die Zahlung und
  // das Setzen der Counter sind aber EIN Vorgang; geprueft wird erst,
  // wenn er fertig ist. Ergebnis unveraendert (wer alles investiert,
  // steht auf 0 Gold und verliert alles) — aber als EIN Ereignis ueber
  // den vollen Bestand.
  if (engine._loganInvestInFlight > 0) return;
  // EXAKT 0, nicht „<= 0" (Als Ruling 16.8. zum Debt-O-Tron-Archetyp:
  // „Logans Counter verfallen explizit nur bei exakt 0"). Vor v407 gab
  // es kein negatives Gold, `> 0` und `!== 0` waren also dasselbe —
  // seit Kent nicht mehr: bei −5 haette die alte Pruefung die Counter
  // abgeraeumt und ein Debt-O-Tron-Logan-Deck unmoeglich gemacht.
  if ((ps.gold || 0) !== 0) return;
  let etwasVerfallen = false;
  for (const { hero, heroIdx, physOwner } of ownLogans(engine, pi)) {
    if (engine.isHeroPassiveDormant?.(physOwner, heroIdx)) continue;   // W8: ein gefrorener/betäubter/negierter Logan verliert seine Counter nicht
    const hatte = getInvest(hero);
    if (hatte <= 0) continue;
    setInvest(hero, 0);
    etwasVerfallen = true;
    engine.log('logan_invest_wiped', {
      player: ps.username, hero: CARD_NAME, heroIdx, lost: hatte,
    });
    // Muenzen fallen vom Zaehler-Abzeichen weg und entfaerben sich
    // (16.8., Als Vorgabe). Gegenstueck zum goldenen Bananenregen der
    // Auszahlung: dort faellt Gold AUF ein Ziel, hier faellt es weg.
    // `count` skaliert die Muenzzahl mit dem Verlust; die Animation
    // deckelt selbst. Je Logan eine eigene — mehrere Kopien verlieren
    // ihre Counter gleichzeitig, also sollen auch beide bluten.
    engine._broadcastEvent('play_zone_animation', {
      type: 'invest_counters_lost',
      owner: physOwner, heroIdx, zoneSlot: -1,
      count: hatte,
    });
  }
  // OHNE dieses sync blieb das Abzeichen stehen, bis irgendwer sonst
  // synchronisiert hat: alle drei Traeger-Hooks laufen NACH dem sync
  // ihrer Gold-Primitive (actionGainGold/actionSpendGold/actionSetGold
  // synchronisieren VOR dem Nach-Buchungs-Hook). Der Zustand war also
  // richtig, nur unsichtbar — dieselbe Klasse wie die v401-Faelle.
  if (etwasVerfallen) engine.sync();
}

/** Alle Ziele auf dem Brett — Helden und Kreaturen, beide Seiten. */
function alleZiele(engine) {
  const ziele = [];
  const gs = engine.gs;
  for (let pi = 0; pi < engine.playerCount(); pi++) {
    const ps = gs.players[pi];
    for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
      const hero = ps.heroes[hi];
      if (!hero?.name || hero.hp <= 0) continue;
      ziele.push({
        id: `hero-${pi}-${hi}`, type: 'hero', owner: pi, heroIdx: hi,
        cardName: hero.name,
      });
    }
  }
  const cardDB = engine._getCardDB ? engine._getCardDB() : {};
  const { hasCardType } = require('./_hooks');
  for (const inst of (engine.cardInstances || [])) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    { const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name]; if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue; }   // wirksame Daten: Tokens/Artifact Creatures auf dem Brett (Als Sweep 9.10.)
    ziele.push({
      id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`,
      type: 'equip', owner: inst.owner, heroIdx: inst.heroIdx,
      slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst,
    });
  }
  return ziele;
}

module.exports = {
  activeIn: ['hero'],

  // ── 1) EINZAHLEN ────────────────────────────────────────────────
  heroEffect: true,

  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    return !!engine && engine.goldBudget(pi) > 0;   // samt Kredit (Kent) und Goldsperre
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    const heroIdx = ctx.card?.heroIdx;
    // Styx 28.9.: Logan selbst (Brettseite), Gold beim Kontrolleur.
    const hero = ctx.attachedHero ?? engine.gs.players[ctx.cardHeroOwner ?? pi]?.heroes?.[heroIdx];
    // `false` statt blossem `return` an JEDEM Abbruchpfad: sonst
    // stempelt die Engine das Einmal-pro-Zug, obwohl nichts geschah
    // (Als Befund 17.8. an Cecilia — gleiche Bauart hier).
    if (!hatEffekt(hero, CARD_NAME)) return false;

    const gold = Number.isFinite(engine.goldBudget(pi)) ? engine.goldBudget(pi) : (ps.gold || 0);
    if (gold <= 0) return false;

    // Betrag frei waehlbar von 1 bis Gold. `renderAs: 'slider'` gibt dem
    // Client einen Schieberegler mit Zahlenfeld (Als Vorgabe) — die
    // Optionsliste bleibt trotzdem gefuellt, damit jeder Renderer, der
    // den Slider nicht kennt, auf die Knopfliste zurueckfaellt statt
    // eine leere Auswahl zu zeigen.
    const options = [];
    for (let n = 1; n <= gold; n++) {
      options.push({ id: String(n), label: `Invest ${n} Gold`, description: `→ ${n} Invest Counter${n === 1 ? '' : 's'}` });
    }

    const wahl = await engine.promptGeneric(pi, {
      type: 'optionPicker',
      title: CARD_NAME,
      description: `How much Gold do you want to invest? (available: ${gold})`,
      renderAs: 'slider',
      sliderMin: 1,
      sliderMax: gold,
      sliderDefault: gold,
      sliderUnit: 'Gold',
      confirmLabel: '🪙 Invest!',
      cancellable: true,
      options,
    });
    if (!wahl?.optionId) return false;   // Abbruch — Zug bleibt unverbraucht

    const betrag = Math.min(gold, Math.max(1, parseInt(wahl.optionId, 10) || 0));

    // Zahlung UND Zaehlersetzung sind ein Vorgang: waehrenddessen ruht
    // die Pleite-Regel (siehe pruefePleite). Zaehler statt Flag, damit
    // verschachtelte Faelle sauber bleiben; Freigabe im finally.
    engine._loganInvestInFlight = (engine._loganInvestInFlight || 0) + 1;
    let bezahlt = false;
    try {
      bezahlt = await engine.actionSpendGold(pi, betrag);
      if (bezahlt) {
        setInvest(hero, getInvest(hero) + betrag);
        engine.log('logan_invest', {
          player: ps.username, hero: CARD_NAME, heroIdx,
          paid: betrag, counters: getInvest(hero),
        });
      }
    } finally {
      engine._loganInvestInFlight = Math.max(0, (engine._loganInvestInFlight || 1) - 1);
    }
    if (!bezahlt) return false;

    // JETZT einmal pruefen. Hat die Zahlung das Gold auf 0 gebracht,
    // verfaellt der GESAMTE Bestand in einem Ereignis — die woertliche
    // Lesart des Kartentexts, aber ohne die doppelte Meldung.
    pruefePleite(engine, pi);
    engine.sync();
    return true;
  },

  // ── 2) PLEITE RAEUMT AUF — EIN Vertrag statt drei Hooks ─────────
  //
  //  "If you EVER have 0 Gold" ist ein DAUERZUSTAND, kein Ereignis.
  //  Bis v403 hing die Regel an drei Bewegungs-Hooks
  //  (`afterResourceGain` / `afterResourceSpend` / `afterGoldSet`) —
  //  und lief damit an allem vorbei, was Gold roh abzieht. Genau das
  //  hat Al am 16.8. gemeldet: sein letztes Gold fuer Wheels
  //  ausgegeben, sichtbar auf 0, Counter blieben liegen. Kartenkosten
  //  laufen naemlich ueber rund zwanzig eigene Abzugsstellen.
  //
  //  Statt eines VIERTEN Hooks jetzt der Zustandsvertrag
  //  `goldStateRule`: die Engine ruft ihn nach JEDER Goldaenderung des
  //  Spielers, egal ueber welchen Weg (siehe `_checkGoldStateRules`
  //  und `_payCardCost` in _engine.js). Ein Traeger, keine Luecke.
  //
  //  SYNCHRON — der Vertrag darf nichts awaiten. `pruefePleite`
  //  braucht das auch nicht: setzen, loggen, broadcasten, syncen.
  goldStateRule(engine, playerIdx) {
    pruefePleite(engine, playerIdx);
  },

  hooks: {
    /** Ein stillgelegter Logan behält seine Counter (W8) — wirkt sein Effekt wieder, gilt „if you ever have 0 Gold" sofort. */
    onStatusRemoved: (ctx) => {
      if (ctx.target && ctx.target === (ctx.attachedHero ?? ctx._engine.gs.players[ctx.cardHeroOwner ?? ctx.cardOwner]?.heroes?.[ctx.cardHeroIdx])) pruefePleite(ctx._engine, ctx.cardOwner);
    },
    // ── 3) AUSZAHLEN ──────────────────────────────────────────────
    onTurnEnd: async (ctx) => {
      if (!ctx.isMyTurn) return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.card?.heroIdx;
      const ps = engine.gs.players[pi];
      const hero = ctx.attachedHero ?? engine.gs.players[ctx.cardHeroOwner ?? pi]?.heroes?.[heroIdx];   // Styx 28.9.
      if (!hatEffekt(hero, CARD_NAME) || hero.hp <= 0) return;

      const zaehler = getInvest(hero);
      if (zaehler <= 0) return;                     // nichts investiert, nichts zu fragen

      const schaden = zaehler * DAMAGE_PER_COUNTER;
      const wahl = await engine.promptGeneric(pi, {
        type: 'optionPicker',
        title: CARD_NAME,
        description: `${zaehler} Invest Counter${zaehler === 1 ? '' : 's'} — choose an effect to activate.`,
        cancellable: true,
        gerrymanderEligible: true,
        options: [
          // Gold-Option nur, wenn der Gewinn nicht gesperrt ist.
          ...(goldGainWouldBeBlocked(engine, pi)
            ? [] : [{ id: 'gold', label: `💰 Gain ${zaehler} Gold` }]),
          { id: 'damage', label: `💥 Deal ${schaden} damage`, description: 'to any target on the board' },
        ],
      });
      if (!wahl?.optionId) return;                  // "You may" — Ablehnen ist erlaubt

      if (wahl.optionId === 'gold') {
        await engine.actionGainGold(pi, zaehler);
        engine.log('logan_payout_gold', {
          player: ps.username, hero: CARD_NAME, heroIdx, counters: zaehler, gold: zaehler,
        });
        engine.sync();
        return;
      }

      const ziele = alleZiele(engine);
      if (ziele.length === 0) return;
      const gewaehlt = await engine.promptEffectTarget(pi, ziele, {
        title: CARD_NAME,
        description: `Choose a target for ${schaden} damage.`,
        confirmLabel: `💥 ${schaden} Damage!`,
        // Als Ruling (Al 26.10.): Logan ist ein HELD — seine Schadens-Wege (Zielwahl, Helden- UND Kreaturenzweig) laufen als 'hero' mit Vorschau 5 × Invest Counter.
        damageType: 'hero',
        baseDamage: schaden,
        cancellable: true,
        // v338 (Als Befund): der Client liest `selectCount`, NICHT
        // `maxSelect`. Mit dem falschen Feld fiel er auf seinen Standard
        // von DREI zurueck — man konnte drei Ziele anwaehlen und sie
        // blieben alle markiert. `minSelect` dazu, damit der
        // Bestaetigen-Knopf erst bei genau einem Ziel freigibt.
        selectCount: 1,
        minSelect: 1,
      });
      const id = Array.isArray(gewaehlt) ? gewaehlt[0] : gewaehlt;
      if (!id) return;
      const ziel = ziele.find(t => t.id === id);
      if (!ziel) return;

      // v349: Auftritt erst jetzt — Ziel bestaetigt (Muster Book of Doom).
      engine.announceActiveEffect();
      const quelle = { name: CARD_NAME, owner: pi, heroIdx,
        ...((ctx.cardHeroOwner ?? pi) !== pi ? { heroOwner: ctx.cardHeroOwner } : {}) };   // Styx 28.9.
      // Goldener Bananenregen auf das Ziel (Als Vorgabe). Vor dem
      // Schaden, damit die Bananen fallen und DANN die Zahl erscheint;
      // `_delay` ist im Rollout ein No-op, die Simulation kostet es also
      // nichts.
      engine._broadcastEvent('play_zone_animation', {
        type: 'golden_banana_rain',
        owner: ziel.owner,
        heroIdx: ziel.heroIdx,
        zoneSlot: ziel.type === 'hero' ? -1 : ziel.slotIdx,
      });
      await engine._delay(450);
      if (ziel.type === 'hero') {
        const zielHeld = engine.gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
        if (zielHeld && zielHeld.hp > 0) {
          await engine.actionDealDamage(quelle, zielHeld, schaden, 'hero');
        }
      } else if (ziel.cardInstance) {
        await engine.actionDealCreatureDamage(
          quelle, ziel.cardInstance, schaden, 'hero',   // Als Ruling (Al 26.10.): Heldeneffekt → 'hero' auch am Kreaturenziel
          { sourceOwner: pi, canBeNegated: true },
        );
      }
      engine.log('logan_payout_damage', {
        player: ps.username, hero: CARD_NAME, heroIdx,
        counters: zaehler, damage: schaden, target: ziel.cardName,
      });
      engine.sync();
    },
  },

  // ── CPU-Antworten auf Logans Abfragen ─────────────────────────────
  // Ohne diese Antworten lehnt die CPU jede abbrechbare Abfrage ab: sie hat nie investiert und nie ausgezahlt (Logan war fuer CPU-Sitze
  // ein Held ohne Effekt, Skill-Test-Nutzer 8.10.). Einzahlen: etwa die Haelfte des Golds, mindestens 1 Gold bleibt uebrig (bei 0 Gold
  // verfielen alle Zaehler). Auszahlen: Schaden (die Zaehler bleiben liegen, der Schaden wiederholt sich jede Round); ohne Ziele Gold.
  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic' || !payload || payload.type !== 'optionPicker') return undefined;
    const ids = (payload.options || []).map(o => o.id);
    if (ids.includes('damage') || ids.includes('gold')) return { optionId: ids.includes('damage') ? 'damage' : 'gold' };
    const gold = Number.isFinite(payload.sliderMax) ? payload.sliderMax : ids.length;
    const betrag = Math.min(gold - 1, Math.ceil(gold / 2));
    return betrag >= 1 ? { optionId: String(betrag) } : null;        // 1 Gold: nicht investieren (sonst verfielen alle Zaehler)
  },

  // ── CPU-Bewertungshinweis ─────────────────────────────────────────
  // Investierte Zaehler sind gebundenes Gold mit Auszahlung am Zugende.
  // Der Bewerter kennt das Feld nicht von allein; ohne diesen Hinweis
  // waere Logan fuer die CPU ein Held ohne Effekt.
  cpuMeta: {
    cpuInstBonus(engine, inst, ownerIdx) {
      const hero = engine?.gs?.players?.[ownerIdx]?.heroes?.[inst?.heroIdx];
      if (!hatEffekt(hero, CARD_NAME)) return 0;
      // Ein Zaehler ist mindestens sein Gold wert (Auszahlung "Gold")
      // und hoechstens 5 Schaden (Auszahlung "Schaden"). Konservativ
      // mit dem Goldwert angesetzt, gedeckelt, damit endloses Horten
      // die Bewertung nicht dominiert.
      return Math.min(20, getInvest(hero));
    },
  },
};
