// ═══════════════════════════════════════════
//  CARD EFFECT: "Future Tech Gunslinger Riffel"
//  Hero — 400 HP / 40 ATK, Adventurousness + Inventing
//
//  "You may once per turn choose an equippable Artifact in your discard
//   pile that this Hero has no copies of equipped to it yet. Search your
//   deck for a copy of that Artifact and equip it to this Hero without
//   paying its Cost."
//
//  ── Der Held des Archetyps ──
//  Er bezahlt nichts und macht die Ablage zum Katalog: was einmal
//  gestorben ist, kann er sich als frische Kopie aus dem Deck holen.
//  Mit Future Tech Laser Cannon (60 Gold) ist das der Unterschied
//  zwischen „unbezahlbar" und „liegt auf dem Tisch".
//
//  ── Zwei Stapel, zwei Rollen (leicht zu verwechseln) ──
//   • Die ABLAGE ist nur der KATALOG — dort wird gewählt, dort bleibt
//     die Karte liegen.
//   • Die Kopie, die angelegt wird, kommt aus dem DECK.
//  Liegt ein Artefakt in der Ablage, aber keine Kopie mehr im Deck,
//  steht es gar nicht erst zur Wahl.
//
//  ── „no copies of it equipped to it yet" ──
//  Bezieht sich auf DIESEN Helden, nicht auf das ganze Feld: dieselbe
//  Karte darf an einem anderen Helden hängen.
//
//  ── Aufstieg (v661) ──
//  Zu „Riffel, Master of the Ultimate Gun" mit Energy Core + Future
//  Tech Gun. Die Bedingung steht in `_riffel-shared.js`; hier wird nur
//  die Bereitschaft ueber die eigenen Support-Zone-Hooks nachgefuehrt
//  (Fiona-Muster — die Equip-Skripte bleiben unberuehrt).
//
//  ── Rückgabevertrag ──
//  [CARD_API, Als Befund 17.8.] Jeder Pfad, der nichts bewirkt, gibt
//  `false` zurück — sonst stempelt die Engine das Einmal-pro-Zug
//  trotzdem ab. Betrifft hier: keine Kandidaten, abgebrochene Auswahl,
//  kein freier Slot.
// ═══════════════════════════════════════════

const { hasCardType, equipZustandHooks } = require('./_hooks');
const { waehleAusNamen } = require('./_future-tech-shared');
const { ASCENSION_ITEMS, hasEquipped, checkRiffelAscension } = require('./_riffel-shared');
const { istAusruestTraeger, freieBasisZonen, ruesteAusStapelAus } = require('./_equip-shared');

const CARD_NAME = 'Future Tech Gunslinger Riffel';

/** Freie Support-Plätze dieses Helden. */
function freieSlots(ps, heroIdx) {
  const zonen = ps.supportZones?.[heroIdx] || [];
  const out = [];
  for (let i = 0; i < 3; i++) {
    const slot = zonen[i];
    if (!slot || (Array.isArray(slot) && slot.length === 0)) out.push(i);
  }
  return out;
}

/** Trägt dieser Held den Namen schon? */
function schonAngelegt(engine, ps, heroIdx, name) {
  return engine.offeneSupportNamen(engine.gs.players.indexOf(ps), heroIdx).includes(name);   // verdeckte Karten haben keinen Namen
}

/**
 * Wählbare Namen: Ausrüstung, liegt in der ABLAGE, eine Kopie im DECK,
 * und an DIESEM Helden noch nicht angelegt.
 */
function kandidaten(gs, pi, heroIdx, engine, seite = pi) {
  const ps = gs.players[pi];
  if (!ps) return [];
  const db = engine._getCardDB();
  const imDeck = new Set(ps.mainDeck || []);
  const out = new Set();
  for (const name of (ps.discardPile || [])) {
    const cd = db[name];
    if (!cd || !hasCardType(cd, 'Artifact')) continue;
    if ((cd.subtype || '') !== 'Equipment') continue;   // „equippable"
    if (!imDeck.has(name)) continue;                    // Kopie im Deck noetig
    if (schonAngelegt(engine, gs.players[seite], heroIdx, name)) continue;
    // ★ W16b (A03-futuretech-12): eine Karte mit geliehener Identität (Copy Device als Gun) liegt unter IHREM Namen in der Zone — „no copies
    // equipped" zählt die wirksame Identität (`_effectOverride`), wie der Aufstiegs-Check (`hasEquipped`).
    if (hasEquipped(engine, seite, heroIdx, name)) continue;
    // v1268: kartenseitige Ausruest-Beschraenkung (Crusader's & Co.) —
    // ohne diese Pruefung waere die Wahl erlaubt, das Anlegen danach aber
    // nicht (`_equip-shared`).
    if (!istAusruestTraeger(engine, pi, heroIdx, name, seite)) continue;
    out.add(name);
  }
  return [...out];
}

module.exports = {
  effektBrauchtStapel: 'deck',   // Knight of Kings [B]: nichts verlässt das Deck → ausgegraut
  activeIn: ['hero'],
  heroEffect: true,

  // Beide Teile gehoeren zur Aufstiegsbedingung — die CPU bewegt sie
  // nie vom nicht-aufgestiegenen Traeger weg (Arthor-Vertrag).
  ascensionItems: ASCENSION_ITEMS,
  cheatAscensionBlocked: true,
  ascensionNeedsCard(cardName, _cardData, engine, pi, hi) {
    const hero = engine.gs.players[pi]?.heroes?.[hi];
    if (!hero || hero.name !== CARD_NAME || hero.ascensionReady) return false;
    if (!ASCENSION_ITEMS.includes(cardName)) return false;
    return !hasEquipped(engine, pi, hi, cardName);
  },
  ascensionProgress(engine, pi, hi) {
    let n = 0;
    for (const name of ASCENSION_ITEMS) if (hasEquipped(engine, pi, hi, name)) n++;
    return n / ASCENSION_ITEMS.length;
  },

  hooks: equipZustandHooks({
    // W51b: `equipZustandHooks` — Umhaengen (Slippery Fridge / Inheritance Ceremony) sendet Enter/Leave nur an die bewegte Karte; dieser Zustandslauscher bekommt es ueber
    // `onEquipLost` / `onEquipGained` (isMove) mit denselben Handlern (siehe _hooks.js).
    // Styx 28.9.: Pruefung auf der Brettseite des Helden (`cardHeroOwner`).
    onGameStart: (ctx) => {
      checkRiffelAscension(ctx._engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, null);
    },
    onTurnStart: (ctx) => {
      checkRiffelAscension(ctx._engine, ctx.cardOriginalOwner, ctx.cardHeroIdx, null);
    },
    onCardEnterZone: (ctx) => {
      if (ctx.toZone !== 'support' || ctx.toHeroIdx !== ctx.cardHeroIdx) return;
      checkRiffelAscension(ctx._engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, null);
    },
    onCardLeaveZone: (ctx) => {
      if (ctx.fromZone !== 'support') return;
      if (ctx.fromHeroIdx !== undefined && ctx.fromHeroIdx !== ctx.cardHeroIdx) return;
      // `ctx.card` ist der Lauscher, die gehende Karte `ctx.leavingCard`.
      checkRiffelAscension(ctx._engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, ctx.leavingCard?.id);
    },
  }),

  /**
   * ★ 20.12.2026: der Effekt steht NUR im Aktivierungsmenü, wenn er etwas bewirken kann (sonst bot das Menü ihn neben einem anderen Effekt des Helden — Night, Pseudonia — als wählbar an,
   * obwohl er nichts tat): Platz für die Ausrüstung UND mindestens ein Kandidat (Ablage + Kopie im Deck). Dieselben Prüfungen wie `onHeroEffect` unten.
   */
  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    if (!gs.players[pi] || heroIdx == null || heroIdx < 0) return false;
    const seite = ctx.cardHeroOwner ?? pi;
    const zps = gs.players[seite];
    if (!zps) return false;
    if (seite !== pi && !engine.darfFremdAusruesten(pi, seite, heroIdx)) return false;
    if (freieSlots(zps, heroIdx).length === 0 && !require('./_equip-stack-shared').hatStapelPlatz(engine, seite, heroIdx)) return false;
    return kandidaten(gs, pi, heroIdx, engine, seite).length > 0;
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    // ★ `ctx.cardHeroIdx`, NICHT `ctx.heroIdx` (Als Befund 21.8.: „Riffel
    //   reagiert nicht, obwohl sie als nutzbar gehighlightet wird").
    //   Den zweiten Namen gibt es im Heldenkontext nicht — er war
    //   `undefined`, die Wache unten brach sofort ab, und weil ein
    //   `false` als „nichts passiert" gilt, blieb es voellig still.
    const heroIdx = ctx.cardHeroIdx;
    const ps = gs.players[pi];
    if (!ps || heroIdx == null || heroIdx < 0) return false;
    // Als Vorgabe 29.9.: ein uebernommener Riffel ruestet SICH aus (Brettseite
    // `seite`), sofern die Uebernahme `ausruesten` erlaubt (Styx, Golden
    // Apple …; Charme nicht). Deck und Ablage bleiben die des Kontrolleurs.
    const seite = ctx.cardHeroOwner ?? pi;
    const zps = gs.players[seite];
    if (seite !== pi && !engine.darfFremdAusruesten(pi, seite, heroIdx)) return false;

    if (freieSlots(zps, heroIdx).length === 0 && !require('./_equip-stack-shared').hatStapelPlatz(engine, seite, heroIdx)) return false;   // Darion: der Equip-Stapel zaehlt als Platz

    const wahl = kandidaten(gs, pi, heroIdx, engine, seite);
    if (wahl.length === 0) return false;

    const name = await waehleAusNamen(engine, pi, wahl, {
      source: 'discard',
      stapelFrei: true,   // die gewählte Karte bleibt in der Ablage (die Kopie kommt aus dem Deck): Ablage-Sperren gelten nicht
      title: CARD_NAME,
      description: 'Pick an Equipment from your discard pile — a copy comes out of your deck and equips here for free.',
      cancellable: true,
    });
    if (!name) return false;                       // Abbruch kostet nichts

    // Die Kopie kommt aus dem DECK, nicht aus der Ablage.
    if (!(ps.mainDeck || []).includes(name)) return false;   // zwischenzeitlich weg
    const slot = freieBasisZonen(zps, heroIdx, engine, seite, name)[0];
    if (slot == null) return false;

    // ★ v1268: ueber den gemeinsamen Ausruestweg (`_equip-shared`). Neu
    // dadurch: das `onPlay` der Ausruestung feuert (ihre Dauerwirkung —
    // Blade of the Frostbringers ATK-Bonus steht NUR dort und fehlte bei
    // Riffel bisher), und das Surprise-Fenster beim Ausruesten oeffnet
    // wie beim Handweg (vorher `_skipReactionCheck`). Flug Deck → Zone
    // wie bisher.
    const eqOpts = { source: CARD_NAME, seite };
    const inst = await ruesteAusStapelAus(engine, pi, 'deck', name, heroIdx, slot, eqOpts);
    // ★ W16a (Al, Frage 3: „Ja!"): von Resistance abgefangen → der Einmal-Einsatz ist verbraucht (true), die Kopie bleibt im Deck (kein Mischen).
    if (!inst) return !!eqOpts.blockiert;

    engine.shuffleDeck(pi, 'main');                // „Search your deck"

    engine.log('ft_gunslinger_riffel', {
      player: ps.username, card: name, heroIdx, slot,
    });
    engine.sync();
    return true;
  },
};
