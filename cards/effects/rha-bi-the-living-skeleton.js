// ═══════════════════════════════════════════
//  HERO EFFECT: "Rha'Bi, the Living Skeleton"
//
//  Beliebig oft im eigenen Zug: aktuelle UND maximale HP um 100 senken,
//  dafuer die oberste Karte des eigenen Decks VERDECKT in eine freie
//  Support Zone eines gegnerischen Helden legen — aber nur bei einem
//  Helden, der in DIESEM ZUG noch nicht gewaehlt wurde (v1011, neuer
//  Wortlaut: „that has not been chosen by this effect yet this turn"). Zu Beginn des naechsten eigenen Zuges kommen alle
//  noch liegenden Karten auf die Hand zurueck, die jeweiligen
//  Traegerhelden nehmen 100 Schaden, und Rha'Bi bekommt je Karte 100
//  aktuelle und maximale HP.
//
//  ── ZWEI VERTRAEGE, DIE MAN LEICHT FALSCH BAUT ────────────────────
//
//  1. BELIEBIG OFT (nicht einmal pro Zug). Die Engine stempelt nach
//     jedem wahrheitsgemaessen `onHeroEffect` ihren Einmal-pro-Zug-
//     Schluessel. Deshalb `ctx._skipHeroEffectHopt = true` — dasselbe
//     Muster wie Kassaran. Der frueher genutzte Weg „immer false
//     zurueckgeben" hiesse fuer die Engine „abgebrochen" und die CPU
//     koennte gefeuert nicht von abgebrochen unterscheiden.
//
//  2. DAS EINSAMMELN LAEUFT AUCH BEI GELAEHMTEM RHA'BI (Als Ruling
//     12.9.: „NUR sein Tod verhindert es"). Der Hook-Filter der Engine
//     schaltet Helden-Hooks stumm, sobald der Held Frozen, Stunned,
//     Negated oder Mummy ist (`_isHeroEffectSilenced`). Genau dafuer
//     gibt es `bypassStatusFilter: true` — ohne das Flag waere der
//     Rueckhol-Zug eines gefrorenen Rha'Bi stillschweigend ausgefallen.
//     Der Tod dagegen wird weiter vom Filter erfasst (`hero.hp <= 0`),
//     und zusaetzlich pruefen wir ihn selbst.
//
//  ── ZUSTAND ───────────────────────────────────────────────────────
//  Jede gelegte Karte traegt `inst.counters._rhabiPlaced = { by, turn, held }`.
//  Die Marke liegt auf der KARTE, nicht auf Rha'Bi: sie verschwindet
//  mit ihr, ueberlebt jeden Zonenwechsel und nennt den LEGER (`by`) und den
//  einzelnen Rha'Bi (`held` = `hero._rhabiId`, am Helden, damit er auch nach
//  einem Platztausch passt). Zwei Rha'Bi (auch auf derselben Seite) sammeln
//  nur ihre eigenen Karten ein; faellt einer, gehen nur seine verloren.
//
//  ★ KONTROLLWECHSEL (22.12.2026): massgeblich ist der LEGER, nicht wer Rha'Bi
//  gerade kontrolliert. Zu Beginn des naechsten Zuges des Legers kommen die
//  Karten auf SEINE Hand („your next turn … your hand"), solange Rha'Bi lebt —
//  auch wenn ihn dann der andere Spieler kontrolliert. Stirbt Rha'Bi unter
//  fremder Kontrolle, werden seine Karten genauso geloescht.
//
//  ★ KEINE IDENTITAET (22.12.2026): solange die Karte verdeckt liegt, hat sie
//  fuer KEINEN Effekt Name, Kartentyp oder Subtyp — `engine.platzVerdeckt`,
//  `engine.offeneSupportNamen`, bei Instanzen `inst.faceDown`. Auch der Inhaber
//  der Zone sieht nur die Rueckseite.
//
//  ★ Ruling 2.12.2026 (Spielgestalter: „Nein, das ist nicht richtig"): eine so
//  gelegte Karte ist KEINE Surprise — auch nicht in der Support Zone eines
//  Bakhm und auch nicht, wenn sie eine Surprise-Creature ist. Sie ist eine
//  bloße verdeckte Karte: belegt den Platz, hat keinen Effekt, ist nicht
//  aktivierbar, zählt nirgends als Surprise (Detection, Breakthrough, Skeleton
//  Archer, Trap Sabotage, Mizune, Kosten-Spinnen, Water Golem …). Die Engine
//  erkennt das an der Marke (`engine.istBakhmSlotSurprise` → false bei
//  `_rhabiPlaced`); deshalb wird die Marke erst NACH dem Verlassen der
//  Support Zone entfernt. Rha'Bi legt nur in Zonen von Gegnerhelden; die
//  Regel gilt aber unabhaengig von der Seite.
//
//  Die Instanz gehoert der GEGNERSEITE (`owner`, sonst landet sie im
//  falschen Zonenspiegel), bleibt aber dem Leger als `originalOwner`
//  zugeordnet — so gehen Ablage und Loeschung auf SEINE Stapel, und die
//  Karte kommt auf SEINE Hand zurueck.
// ═══════════════════════════════════════════

const { flugVerdeckt } = require('./_secret-room-shared');
const { opponentOfGs } = require('./_opp');
const { hatEffekt } = require('./_gained-effects-shared');
const CARD_NAME = "Rha'Bi, the Living Skeleton";
const KOSTEN    = 100;
const SCHADEN   = 100;   // v1029 (Als Anpassung 12.9.; 200 → 150 → 100)
const ZUWACHS   = 100;
const MARKE     = '_rhabiPlaced';
// Abstand zwischen zwei zurueckfliegenden Karten. Kurz genug, dass ein
// voller Rueckhol-Zug nicht zaeh wird, lang genug, dass man sie einzeln
// ankommen sieht.
const FLUG_MS   = 420;

/** Alle noch liegenden Karten, die DIESER Rha'Bi gelegt hat (`by`: nur die dieses Legers). */
function platzierte(engine, held, by = null) {
  if (!held?._rhabiId) return [];
  return (engine?.cardInstances || []).filter(c =>
    c && c.zone === 'support' && c.counters?.[MARKE]?.held === held._rhabiId && (by == null || c.counters[MARKE].by === by));
}

/**
 * ★ WURDE DIESER HELD IN DIESEM ZUG SCHON GEWAEHLT? (v1011, neuer
 * Wortlaut 12.9.: „a Hero … that has not been chosen by this effect yet
 * THIS TURN".)
 *
 * Frueher war die Sperre an die liegende KARTE gebunden („hat schon
 * eine Karte aus dem Effekt"). Jetzt haengt sie am ZUG: ein Held, dem
 * die Karte zwischendurch abhanden kommt, ist trotzdem fuer den Rest
 * des Zuges tabu — und im naechsten Zug ist jeder wieder frei, auch
 * wenn dort noch etwas liegt.
 *
 * Gefuehrt wird die Liste am SPIELER (nicht an der Karte), weil genau
 * das die Sperre beschreibt: seine Wahl in diesem Zug.
 */
function schonGewaehlt(engine, pi, owner, heroIdx) {
  const ps = engine?.gs?.players?.[pi];
  if (!ps || ps._rhabiChosenTurn !== engine.gs.turn) return false;
  return (ps._rhabiChosenHeroes || []).includes(`${owner}:${heroIdx}`);
}

/** Wahl vermerken (s.o.). */
function merkeWahl(engine, pi, owner, heroIdx) {   // Brettseite + Held: ein gestohlener Held kann denselben Index haben wie einer der Gegnerspalte
  const ps = engine?.gs?.players?.[pi];
  if (!ps) return;
  if (ps._rhabiChosenTurn !== engine.gs.turn) {
    ps._rhabiChosenTurn = engine.gs.turn;
    ps._rhabiChosenHeroes = [];
  }
  const key = `${owner}:${heroIdx}`;
  if (!ps._rhabiChosenHeroes.includes(key)) ps._rhabiChosenHeroes.push(key);
}

/** Erster freier Slot in den Support Zones eines Helden, sonst -1 (auch, wenn seine Zonen nichts aufnehmen dürfen: Tri Fecta). */
function freierSlot(engine, owner, heroIdx) {
  if (engine?.isSupportZoneLocked?.(owner, heroIdx, { source: CARD_NAME, via: 'place' })) return -1;
  const zonen = engine?.gs?.players?.[owner]?.supportZones?.[heroIdx] || [];
  for (let s = 0; s < zonen.length; s++) {
    const stapel = zonen[s];
    if (!stapel || stapel.length === 0) return s;
  }
  return -1;
}

/**
 * Gegnerische Helden, die den Effekt aufnehmen koennen: lebend, mit
 * freier Support Zone und ohne bereits liegende Karte aus dem Effekt.
 */
function moeglicheZiele(engine, pi) {
  const gegner = opponentOfGs(engine?.gs, pi);
  // ★ RUNDE 1 (Als Befund 12.9.): der Gegner ist komplett immun gegen
  //   alles, was der Zugspieler tut. Der Effekt lief deshalb schon
  //   vorher ins Leere — aber der Knopf SAH aktivierbar aus. Eine leere
  //   Zielliste macht `canActivateHeroEffect` falsch und damit den
  //   Knopf grau, statt den Spieler in eine tote Aktion zu locken.
  // (Spielgestalter-Entscheidung 16.11.2026: ÜBERHOLT — auch der Erste-Runden-Geschuetzte ist waehlbar, die Wahl verpufft.)
  if (engine?.cpuMeidetErsteRunde?.(pi)) return [];   // CPU (Spielgestalter-Entscheidung 16.11.2026): der Mensch darf die nutzlose Aktivierung gegen den Erste-Runden-Geschuetzten wählen, die CPU nicht
  const out = [];
  // „a Hero your opponent controls": Kontrolle statt Spalte (auch der eigene Held, den er gestohlen hat); `owner` = Brettseite.
  const helden = (engine?.heroesControlledBy(gegner) || []).sort((a, b) => (a.physOwner === gegner ? 0 : 1) - (b.physOwner === gegner ? 0 : 1));
  for (const { physOwner, heroIdx: hi, hero: h } of helden) {
    if (!h?.name) continue;   // auch gefallene Helden (Spielgestalter 22.12.2026: „place“ braucht keinen lebenden Helden); den Schaden beim Einsammeln bekommen nur lebende
    if (schonGewaehlt(engine, pi, physOwner, hi)) continue;          // ★ je ZUG, s.o.
    if (freierSlot(engine, physOwner, hi) < 0) continue;
    out.push({ id: `hero-${physOwner}-${hi}`, type: 'hero', owner: physOwner, heroIdx: hi, cardName: h.name });
  }
  return out;
}

/** Rha'Bi selbst — ueber seinen Platz, nicht ueber eine Instanz. */
function rhabi(engine, pi, heroIdx) {
  return engine?.gs?.players?.[pi]?.heroes?.[heroIdx] || null;
}

/**
 * Styx 28.9.: Rha'Bi aus dem Hook-Kontext — sein Platz liegt auf der
 * Brettseite (`cardHeroOwner`), nicht beim Kontrolleur.
 */
function rhabiVon(ctx) {
  return ctx.attachedHero ?? rhabi(ctx._engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx);
}

/** Kann die Senkung ueberhaupt voll bezahlt werden? */
function bezahlbar(hero) {
  if (!hero?.name || hero.hp <= 0) return false;
  return (hero.hp || 0) > KOSTEN && (hero.maxHp || 0) > KOSTEN;
}

const { ZONEN_CONFIG, zonenZiele, zonenWahl } = require('./_zonen-ziele-shared');

/** Der Leger ist gefallen: alle noch liegenden Karten dieses Effekts löschen. */
async function loescheGelegte(engine, gefallen) {
  const liegend = platzierte(engine, gefallen);   // nur SEINE Karten, egal wer ihn gerade kontrolliert
  if (liegend.length === 0) return;
  const leger = liegend[0].counters[MARKE].by;

  for (const inst of liegend) {
    // Loeschung geht auf den Stapel des LEGERS (`originalOwner`),
    // das macht `_addCardToState` von selbst.
    await engine.actionMoveCard(inst, 'deleted', -1, -1, {
      source: CARD_NAME, sourceOwner: inst.counters[MARKE]?.by ?? leger,
    });
    delete inst.counters[MARKE];   // erst nach dem Verlassen der Zone (Ruling 2.12.2026, s. Kopf)
  }
  engine.log('rhabi_wither', {
    player: engine.gs.players[leger]?.username, cards: liegend.length,
  });
  engine.sync();
}

module.exports = {
  effektBrauchtStapel: 'deck',   // Knight of Kings [B]: nichts verlässt das Deck → ausgegraut
  // Spielgestalter-Entscheidung 16.11.2026: trifft nur die Gegnerseite. Der Erste-Runden-Schutz des Gegners sperrt die Karte NICHT mehr (aktivierbar, die Wirkung verpufft) — die Markierung dient nur noch der CPU (`engine.nutzlosErsteRunde`: sie aktiviert sie nicht gegen den Geschuetzten).
  blockedByFirstTurnProtection: true,
  activeIn: ['hero'],
  heroEffect: true,

  // Der Text nennt keine Aktion — also aktionsfrei (★-Regel 7.9.).

  // ★ Siehe Kopfkommentar, Punkt 2: das Einsammeln muss auch laufen,
  //   wenn Rha'Bi Frozen / Stunned / Negated ist.
  bypassStatusFilter: true,

  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const held = rhabiVon(ctx);
    if (!bezahlbar(held)) return false;
    if ((engine.gs.players[pi]?.mainDeck || []).length === 0) return false;
    return moeglicheZiele(engine, pi).length > 0;
  },

  cpuShouldUseHeroEffect(engine, pi) {
    const ps = engine?.gs?.players?.[pi];
    if (!ps) return false;
    if (!engine.gs.skillTest && (ps.mainDeck || []).length <= 3) return false;   // nicht ins Deckout legen (Skill Test: keine Decks)
    const hi = (ps.heroes || []).findIndex(h => hatEffekt(h, CARD_NAME));
    if (hi < 0 || !bezahlbar(ps.heroes[hi])) return false;
    return moeglicheZiele(engine, pi).length > 0;
  },

  cpuMeta: {
    // Der Effekt zieht sich die Karte im naechsten Zug zurueck auf die
    // Hand — die Zieh-/Deckout-Kanaele sollen das sehen.
    activationDraws: 1,
  },

  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget') return undefined;
    const quelle = payload?.config?.source || payload?.config?.title;
    if (quelle !== CARD_NAME) return undefined;
    const ziele = (payload?.validTargets || []).filter(t => t.type === 'hero');
    if (ziele.length === 0) return undefined;
    // Der Held, den die 100 spaeter am haertesten treffen: der mit den
    // wenigsten HP, den der Schaden also am ehesten umlegt.
    let bestes = ziele[0];
    let wenigste = Infinity;
    for (const t of ziele) {
      const h = engine?.gs?.players?.[t.owner]?.heroes?.[t.heroIdx];
      if (h && h.hp <= 0) continue;   // gefallene Helden nur, wenn sonst keiner bleibt (kein Schaden mehr moeglich)
      const hp = h?.hp ?? Infinity;
      if (hp < wenigste) { wenigste = hp; bestes = t; }
    }
    return [bestes.id];
  },

  /**
   * ★ Spielgestalter-Entscheidung 16.11.2026: eine NEGIERTE Aktivierung verbraucht, was sie verbraucht hätte. Der Effekt hat KEIN Limit pro Aktivierung („as many times as you want") — nur jeder
   * gegnerische Held darf je Zug einmal gewählt werden (`merkeWahl`). Wird die Aktivierung in der Kette negiert, ist noch kein Held gewählt: nichts zu buchen. Wird sie NACH der Zielwahl negiert
   * (`ziele` = die negierten Ziele), ist dieser Held „chosen by this effect" und für den Rest des Zuges gesperrt; die Kosten (HP, Deckkarte) werden erst NACH der Zielwahl gezahlt und
   * sind damit nicht angefallen. Rückgabe `false`: die Engine stempelt keine Rundensperre (der Effekt ist beliebig oft nutzbar).
   */
  stempelNegierteAktivierung(engine, rhabiHeld, { pi, ziele } = {}) {
    for (const z of (ziele || [])) {
      if (z && (z.type === 'hero' || z.type === 'equip') && Number.isInteger(z.heroIdx) && engine.kontrolleurVonHeld(z.owner, z.heroIdx) !== pi) merkeWahl(engine, pi, z.owner, z.heroIdx);
    }
    return false;
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const held = rhabiVon(ctx);
    if (!bezahlbar(held)) return false;

    const ziele = moeglicheZiele(engine, pi);
    if (ziele.length === 0) return false;
    if ((gs.players[pi]?.mainDeck || []).length === 0) return false;

    // Held ODER freie Support Zone (Spielgestalter 18.12.2026, `_zonen-ziele-shared.js`): Heldenklick = linkeste freie Zone, Zonenklick = genau diese.
    const zonenListe = ziele.flatMap(z => zonenZiele(z.owner, [{
      heroIdx: z.heroIdx, heroName: z.cardName,
      frei: (gs.players[z.owner]?.supportZones?.[z.heroIdx] || []).map((st, si) => (!st || st.length === 0) ? si : -1).filter(si => si >= 0),
    }]));
    const wahl = await engine.promptEffectTarget(pi, zonenListe, {
      title: CARD_NAME,
      source: CARD_NAME,
      description: `Reduce this Hero's current and max HP by ${KOSTEN} to place the top card of your deck face-down into a free Support Zone of that Hero.`,
      confirmLabel: '💀 Plant!',
      confirmClass: 'btn-danger',
      cancellable: true,
      maxTotal: 1,
      minRequired: 1,
      ignoreBlinded: true,   // Blinded (Spielgestalter-Entscheidung 16.11.2026): einen Helden/eine Zone zum PLATZIEREN zu waehlen ist kein „Auswaehlen" eines Ziels
      ...ZONEN_CONFIG,
    });
    const gewaehlt = zonenWahl(zonenListe, wahl);
    if (!gewaehlt) return false;
    const ziel = ziele.find(z => z.owner === gewaehlt.owner && z.heroIdx === gewaehlt.heroIdx);
    if (!ziel) return false;

    // Nach der Abfrage neu pruefen — zwischen Anzeige und Antwort kann
    // sich alles geaendert haben (Reaktion, Abwurf, Tod).
    const gewuenscht = (gs.players[ziel.owner]?.supportZones?.[ziel.heroIdx] || [])[gewaehlt.slotIdx];
    const slot = (gewuenscht && gewuenscht.length > 0) ? freierSlot(engine, ziel.owner, ziel.heroIdx) : gewaehlt.slotIdx;   // gewählte Zone, sonst (inzwischen belegt) die linkeste freie
    if (slot < 0) return false;
    if (schonGewaehlt(engine, pi, ziel.owner, ziel.heroIdx)) return false;   // ★ je ZUG
    if (!bezahlbar(rhabiVon(ctx))) return false;

    // Oberste Deckkarte ueber die Stapel-Schicht entnehmen (★-Regel:
    // kein direktes Splicen an Deck und Ablage).
    const genommen = await engine.deckEntnahme(pi,  0, {
      source: CARD_NAME, sourceOwner: pi, geheim: true,   // verdeckt gelegt: niemand erfährt den Namen
    });
    if (!genommen?.name) return false;

    // Kosten erst zahlen, wenn die Karte wirklich da ist.
    const lebend = rhabiVon(ctx);
    // ★ v1260 (Als Befund 20.9.): „sein Effekt hat nicht immer 100
    // Schaden an ihm selbst verursacht — immer der erste Einsatz jede
    // Runde war frei". Genau Als Vermutung: `decreaseMaxHp` senkt nur
    // das MAXIMUM und stutzt die aktuellen HP bloss darauf — wer schon
    // 100 unter dem Maximum lag, zahlte nichts. Der Kartentext verlangt
    // BEIDES („current and max HP by 100"): also die aktuellen HP
    // vorher festhalten und nach der Senkung auf hp−100 setzen, nie
    // unter 1 (bezahlbar() verlangt ohnehin > 100). Kein Doppelabzug:
    // wer voll war, landet bei (max−100)/(max−100). Die Schadenszahl am
    // Helden kommt vom HP-Delta-Waechter des Clients von selbst.
    const hpZiel = Math.max(1, (lebend.hp || 0) - KOSTEN);
    engine.decreaseMaxHp(lebend, KOSTEN);
    engine.actionHeroHpKosten(lebend, { hp: Math.max(1, Math.min(lebend.hp, hpZiel)) }, { zahler: pi, quelle: CARD_NAME });   // eigener Heldeneffekt: das Tor lässt ihn durch
    engine.log('rhabi_cost', { hero: CARD_NAME, hp: lebend.hp, maxHp: lebend.maxHp });

    // Die Instanz: Zonenspiegel gehoert der GEGNERSEITE, Stapel-Routing
    // dem Leger. Bewusst OHNE Beschwoerungs-Hooks — eine verdeckte
    // Karte ist keine beschworene Kreatur; `onCreatureSummoned` und
    // Konsorten haetten hier nichts zu suchen.
    // `_trackCard(name, owner, zone, heroIdx, slot)` BAUT die Instanz
    // und haengt sie in die Verfolgung — nicht mit einer fertigen
    // Instanz aufrufen (der erste Anlauf tat das und legte eine zweite,
    // kaputte Instanz an, deren `name` ein Objekt war; der Hook-Filter
    // stolperte dann ueber `cardName.toLowerCase`).
    const inst = engine._trackCard(genommen.name, ziel.owner, 'support', ziel.heroIdx, slot);
    inst.originalOwner = pi;
    inst.controller = ziel.owner;
    inst.faceDown = true;
    if (!lebend._rhabiId) lebend._rhabiId = inst.id;
    inst.counters[MARKE] = { by: pi, turn: gs.turn, held: lebend._rhabiId };
    merkeWahl(engine, pi, ziel.owner, ziel.heroIdx);                  // ★ je ZUG gesperrt
    engine._addCardToState(inst);

    engine._broadcastEvent('play_zone_animation', {
      type: 'placement', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: slot,
    });
    engine.log('rhabi_plant', {
      player: gs.players[pi]?.username,
      target: ziel.cardName,
      heroIdx: ziel.heroIdx,
      slot,
    });

    // ★ Beliebig oft — den Engine-Stempel ausdruecklich aussetzen.
    ctx._skipHeroEffectHopt = true;
    engine.sync();
    return true;
  },

  // Zusage einer abgelegten Gestalt (???, the Shapeshifter; `_nachlauf-shared.js`)
  nachlaufOffen: (engine, hero) => platzierte(engine, hero).length > 0,
  nachlaufGefallen: (engine, hero) => loescheGelegte(engine, hero),

  hooks: {
    /**
     * „At the start of your next turn …" — laeuft auch, wenn Rha'Bi
     * gelaehmt ist (`bypassStatusFilter` oben). Nur sein Tod verhindert
     * es; der wird vom Hook-Filter der Engine ohnehin abgefangen und
     * hier noch einmal ausdruecklich geprueft.
     */
    onTurnStart: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      // ★ Das Feld heisst `activePlayer` — `gs.currentPlayer` gibt es im
      //   ganzen Spiel NICHT (Als Befund 12.9.: der Hook lief nie, die
      //   Karten blieben liegen). Der Hook-Ctx traegt den Wert
      //   ohnehin mit; die Engine-Lesung ist der Rueckfall.
      // „your next turn / your hand" = der LEGER, auch wenn Rha'Bi inzwischen
      // unter anderer Kontrolle steht (s. Kopf, KONTROLLWECHSEL).
      const pi = ctx.activePlayer ?? gs.activePlayer;

      const held = rhabiVon(ctx);
      if (!held?.name || held.hp <= 0) return;             // tot: nichts kommt zurueck

      const liegend = platzierte(engine, held, pi);
      if (liegend.length === 0) return;

      await engine.showTriggeredEffect(CARD_NAME);

      // ★ JEDE KARTE IST EIN EIGENER TRIGGER (Als Ruling 12.9.) ─────
      // Nicht erst alle einsammeln, dann alle Schaeden, dann heilen.
      // Karte fliegt zurueck → dieses Ziel nimmt SOFORT seine 100 →
      // Rha'Bi bekommt SOFORT seine 100 → erst dann die naechste.
      // Dadurch oeffnet jede Karte ihre eigenen On-Hit-Fenster beim
      // jeweiligen Ziel, statt dass drei Treffer als Block ankommen.
      const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx: ctx.cardHeroIdx,
        ...((ctx.cardHeroOwner ?? ctx.cardOwner) !== pi ? { heroOwner: ctx.cardHeroOwner ?? ctx.cardOwner } : {}) };   // Styx 28.9.
      let zurueck = 0;

      for (const inst of liegend) {
        // Abbruch mitten in der Kette: faellt Rha'Bi durch eine Reaktion
        // auf den vorigen Treffer, kommt nichts mehr zurueck.
        const lebt = rhabiVon(ctx);
        if (!lebt?.name || lebt.hp <= 0) break;
        if (inst.zone !== 'support') continue;   // durch eine Reaktion auf den vorigen Treffer weg

        const zielOwner = inst.owner;
        const zielHeroIdx = inst.heroIdx;

        // Vampire on Fire („would add … to their hand. Delete those cards instead"): das Tor VOR dem Flug fragen. Der Schaden bleibt, der Zuwachs („for each card ADDED to your hand") entfällt.
        const platz = { seite: engine.physicalSide(inst), heroIdx: zielHeroIdx, slot: inst.zoneSlot, art: 'support' };
        const geloescht = await engine.zugangVorab(pi, inst.name, { source: CARD_NAME, platz });
        if (geloescht) {
          await engine.actionMoveCard(inst, 'deleted', -1, -1, { source: 'Vampire on Fire', sourceOwner: engine.opponentOf(pi) });
          delete inst.counters[MARKE];
          engine.sync();
        } else {
        // ── ① Flug ───────────────────────────────────────────────────
        flugVerdeckt(engine, pi, {
          fromOwner: zielOwner, toOwner: pi,
          cardName: inst.name,
          from: 'support', to: 'hand',
          fromHeroIdx: zielHeroIdx, fromSlotIdx: inst.zoneSlot,
          toHandIdx: (gs.players[pi]?.hand || []).length,
          finalHandSize: (gs.players[pi]?.hand || []).length + 1,
        });
        engine.sync();
        await engine._delay(FLUG_MS);

        // ── ② Auf die Hand ───────────────────────────────────────────
        // Reihenfolge: erst mit dem ALTEN Besitz ausraeumen (beide
        // Seiten lesen `inst.owner`), dann umhaengen, dann einlegen.
        engine._removeCardFromState(inst);
        inst.owner = pi;
        inst.controller = pi;
        inst.zone = 'hand';
        inst.heroIdx = -1;
        inst.zoneSlot = -1;
        inst.faceDown = false;
        engine._addCardToState(inst);
        delete inst.counters[MARKE];   // erst jetzt (Ruling 2.12.2026): solange sie in der Support Zone lag, war sie keine Surprise
        engine.meldeZugangPerEffekt(pi, inst.name, { quelle: CARD_NAME });   // „add all cards placed by this effect to your hand": Albrecht, Gatherer, Analyzer …
        engine.sync();
        }

        // ── ③ Der zugehoerige Held nimmt seine 100 ───────────────────
        const opfer = gs.players[zielOwner]?.heroes?.[zielHeroIdx];
        if (opfer?.name && opfer.hp > 0) {
          engine._broadcastEvent('play_zone_animation', {
            type: 'bloody_cut', owner: zielOwner, heroIdx: zielHeroIdx, zoneSlot: -1,
          });
          // „the corresponding Heroes": die Zone der Karte legt das Ziel fest (Als Ruling 9.10.).
          await engine.actionDealDamage(quelle, opfer, SCHADEN, 'hero', { festesZiel: true });
        }

        // ── ④ Rha'Bi bekommt SOFORT seine 100 ────────────────────────
        const jetzt = rhabiVon(ctx);
        // ★ Welle 14 (Al, Q7 aus W13b): „Ja, die prallen auch ab." — der Zuwachs des eigenen Helden ist ein Nicht-Schaden-Effekt: Resistance blockt ihn.
        if (!geloescht && jetzt?.name && jetzt.hp > 0
            && !(await engine.heroNonDamageEffectBlocked(ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, 'max_hp', { sourceOwner: pi, source: CARD_NAME, amount: ZUWACHS }))) {
          engine.increaseMaxHp(jetzt, ZUWACHS);
        }

        zurueck++;
        engine.log('rhabi_return', {
          player: gs.players[pi]?.username,
          card: inst.name,
          target: opfer?.name || null,
          damage: SCHADEN, _geheim: ['card'],
        });
        engine.sync();
      }

      engine.log('rhabi_harvest', {
        player: gs.players[pi]?.username,
        cards: zurueck,
        damage: SCHADEN,
      });
      engine.sync();
    },

    /**
     * „If this Hero is defeated, delete all cards placed by this effect
     * still in Support Zones." Gilt fuer JEDEN Weg in den Tod.
     */
    onHeroKO: async (ctx) => {
      const engine = ctx._engine;
      const gefallen = ctx.hero;
      // W16f (H03-02): auch der Träger des GEWONNENEN Effekts (Pseudonia); es fällt genau der Träger dieser Instanz.
      if (!gefallen?.name || !hatEffekt(gefallen, CARD_NAME)) return;
      if (ctx.attachedHero && ctx.attachedHero !== gefallen) return;

      await loescheGelegte(engine, gefallen);
    },
  },
};
