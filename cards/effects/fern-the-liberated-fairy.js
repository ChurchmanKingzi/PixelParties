// ═══════════════════════════════════════════
//  CARD EFFECT: „Fern, the Liberated Fairy"
//  Ascended Hero — 600 HP, 60→100 ATK, PP MBS1 — BANNED
//  Startfähigkeiten: Charme 3, Friendship 3
//
//  AUFSTIEG: „You must play this Hero from your hand on top of a 'Fern, the Ship Slave'
//   you control by sending 3 Artifacts equipped to your other Heroes to the discard pile."
//   Ablauf: alle 3 Ausrüstungen in EINER abbrechbaren Wahl (`chooseAscensionCost`, VOR Reaktionsfenster/Flug —
//   der Gegner sieht bis zur Bestätigung nichts, auch keine Markierungen: `geheimeWahl`), dann gehen sie
//   gleichzeitig in die Ablage (`payAscensionCost`).
//  Ascension Bonus: Charme ODER Friendship wählen, bis zu 3 Kopien aus den eigenen Karten anlegen
//   (`performAscensionBonus`, wie Arthor).
//
//  EFFEKT (frei, einmal pro Zug — gemeinsamer Schlüssel für Anlegen UND Lösen):
//   „You may once per turn equip this Hero to another Hero you control as an Artifact OR unequip
//    it and place it back into its original Hero Zone. While this Hero is equipped to another
//    Hero, that Hero is immune to negative status effects and takes half damage from Attacks and
//    Spells. When this equipped Artifact would be sent to the discard pile, place this Hero back
//    into its original Hero Zone."
//
//  BAUFORM — alles Mechanische steht in `_fern-liberated-shared.js` (Anlegen/Zurücklegen, verwaister
//  Heimatplatz). Hier:
//  • Heldeneffekt in der Heldenzone = ANLEGEN (Wirt wählen); als angelegte Karte = LÖSEN. Beide
//    Fälle über denselben Skript-Haken: `ctx.cardZone` sagt, wo Fern gerade liegt. Die Engine
//    zeigt den Effekt des angelegten Helden als Option am Wirt (Vorbild Initiation Ritual).
//  • „immune to negative status effects": Skript-Flag `immuneToNegativeStatuses` — die Engine
//    liest es NUR bei Support-Zonen-Instanzen, also genau solange Fern angelegt ist.
//  • „takes half damage from Attacks and Spells": `beforeDamage`, aufgerundet, nur wenn Fern
//    in einer Support Zone liegt und der Wirt das Ziel ist; Schadenstyp 'attack' bzw. '…spell'.
//  • „Abilities disabled, Equips disabled (fallen nicht ab), Attachments + Creatures laufen weiter":
//    leerer Heimatplatz — siehe `runHooks`-Tor in `_engine.js` und den Kopf des Shared-Moduls.
// ═══════════════════════════════════════════

const { targetsFor, permanentHeroes } = require('./_ability-cost-shared');
const shared = require('./_fern-liberated-shared');
const { siebeZiele, kartenZahl, waehleGenau } = require('./_equip-stack-shared');
const { schadenKommt } = require('./_hooks');

const CARD_NAME = shared.CARD_NAME;
const BASIS_NAME = 'Fern, the Ship Slave';
const ANZAHL = 3;

/** Die „anderen Helden", deren Ausrüstungen den Preis zahlen können: dauerhaft kontrolliert, ohne den Aufsteiger selbst. */
function andereHelden(engine, pi, heroIdx, hs) {
  return () => permanentHeroes(engine, pi)
    .filter(h => !(h.physOwner === hs && h.heroIdx === heroIdx))
    .map(h => ({ physOwner: h.physOwner, heroIdx: h.heroIdx }));
}

/** Zahlbare Ausrüstungen („Artifacts equipped to your other Heroes"). */
function zahlbar(engine, pi, heroIdx, hs) {
  return siebeZiele(engine, targetsFor(engine, pi, heroIdx, ['equip'], andereHelden(engine, pi, heroIdx, hs)), i => !i.counters?._fernAusgeruestet);
}

/** Trägt diese Karte in der Support Zone Ferns Effekt nur für ihren Hero (gewonnen)? Dann legt sich der HERO an, der ihn gewonnen hat. */
function nurGewonnen(inst) {
  return !shared.istAusgeruestet(inst) && !!(inst?.counters?._gainedEffectOnly || inst?.counters?._ritualErbe);
}

const { ZONEN_CONFIG, zonenZiele, zonenWahl } = require('./_zonen-ziele-shared');

module.exports = {
  // ── AUFSTIEG ────────────────────────────────────────────────────
  // „on top of a 'Fern, the Ship Slave' you control" steckt in der Formlinie (`getAscendedFormsFor`);
  // hier: mindestens 3 zahlbare Ausrüstungen an den anderen Helden. Geprüft VOR dem Hand-Splice —
  // ein abgelehnter Aufstieg frisst die Karte also nicht.
  // Die Bedingung hängt am Brett (Ausrüstungen anderer Helden), nicht an einem Zähler am Helden: die Engine meldet sie dem Client live (`getAscensionSkipTargets`).
  ascensionConditionLive: true,
  ascensionCondition(gs, pi, heroIdx, engine, hs) {
    const seite = hs ?? pi;
    if (gs.players[seite]?.heroes?.[heroIdx]?.name !== BASIS_NAME) return false;
    return kartenZahl(engine, zahlbar(engine, pi, heroIdx, seite)) >= ANZAHL;   // Karten, nicht Plätze: Darions Artifacts teilen sich einen
  },

  /**
   * Der Preis, Teil 1 — die Wahl: alle 3 Ausrüstungen auf EINMAL in einer Zielwahl, abbrechbar. Läuft vor allem, was der Gegner sehen kann
   * (`chooseAscensionCost` in `performAscension`); die Zielwahl ist für ihn eine leere Hülle, die markierten Ziele werden ihm nicht gezeigt (`geheimeWahl`).
   * Rückgabe: die gewählten Ausrüstungs-Instanzen — oder null (Abbruch: Karte bleibt auf der Hand, nichts ist geschehen).
   */
  async chooseAscensionCost(engine, pi, heroIdx, hs) {
    const seite = hs ?? pi;
    const ziele = zahlbar(engine, pi, heroIdx, seite);
    if (kartenZahl(engine, ziele) < ANZAHL) return [];   // Bedingung erlassen (Divine Awakening, the Throne Robber): nichts zu zahlen (wie Heinz)
    return waehleGenau(engine, pi, ziele, ANZAHL, {
      title: CARD_NAME,
      description: `Choose ${ANZAHL} Artifacts equipped to your other Heroes to send to the discard pile.`,
      confirmLabel: '📤 Send',
      confirmClass: 'btn-danger',
      cancellable: true,
      cancelLabel: '✕ Cancel',
      exclusiveTypes: false,
      redSelect: true,
      previewCardName: CARD_NAME,
      geheimeWahl: true,
      source: CARD_NAME,
      _fernKosten: true,
    });
  },

  /** Der Preis, Teil 2: die drei gewählten Ausrüstungen gehen GLEICHZEITIG in die Ablage. */
  async payAscensionCost(engine, pi, heroIdx, hs, gewaehlt) {
    const insts = (Array.isArray(gewaehlt) ? gewaehlt : []).filter(i => i && i.zone === 'support');   // eine Reaktion kann eine Ausrüstung inzwischen weggenommen haben
    await engine.gemeinsamerAbgang(insts, () => Promise.all(insts.map(inst => engine.sendBoardCardToDiscard(inst, { source: CARD_NAME, sourceOwner: pi }))));
    engine.sync();
    await engine._delay(350);
  },

  // Ascension Bonus: „Charme ODER Friendship, bis zu 3 Kopien aus den eigenen Karten anlegen".
  async onAscensionBonus(engine, pi, heroIdx, hs) {
    await engine.performAscensionBonus(pi, heroIdx, ['Charme', 'Friendship'], hs);
  },

  // ── LAUFENDER EFFEKT ────────────────────────────────────────────
  // `activeIn: ['hero']`: auch als angelegte Karte (`treatAsEquip`) laufen die Haken aus der Support Zone.
  activeIn: ['hero'],
  heroEffect: true,
  // Angelegt gehört der Effekt dem Kontrolleur der KARTE, nicht dem des Wirts (Spielgestalter 23.12.2026): nur er kann Fern von Hand lösen.
  equipEffektNachKartenkontrolle: true,

  // „While equipped … that Hero is immune to negative status effects" — gelesen von `heroHasStatusImmunityAttachment`.
  immuneToNegativeStatuses: true,

  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    // Angelegt: lösen — geht immer, solange der Heimatplatz leer wartet (sonst fällt `zurueck` auf die Ablage zurück).
    if (shared.istAusgeruestet(ctx.card)) return true;
    if (ctx.cardZone === 'support' && !nurGewonnen(ctx.card)) return false;
    // In der Heldenzone: anlegen — nur unter dauerhafter Kontrolle (eigener oder dauerhaft übernommener Fern), mit einem Wirt.
    const feld = ctx.cardHeroOwner ?? pi;
    const hero = ctx.attachedHero ?? engine.gs.players[feld]?.heroes?.[ctx.cardHeroIdx];
    if (!hero?.name || hero.hp <= 0 || (hero.permaControlBy ?? feld) !== pi) return false;
    return shared.moeglicheWirte(engine, pi, ctx.cardHeroIdx, feld).length > 0;
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;

    // ── Lösen: Fern liegt als Ausrüstung am Wirt ──
    if (ctx.cardZone === 'support' && !nurGewonnen(ctx.card)) {
      const inst = ctx.card;
      if (!inst) return false;
      return await shared.zurueck(engine, inst, { grund: 'unequipped' });
    }

    // ── Anlegen: Wirt wählen ──
    const heimIdx = ctx.cardHeroIdx;
    const feld = ctx.cardHeroOwner ?? pi;
    const hero = gs.players[feld]?.heroes?.[heimIdx];
    if (!hero?.name || hero.hp <= 0) return false;
    const wirte = shared.moeglicheWirte(engine, pi, heimIdx, feld);
    if (wirte.length === 0) return false;

    let wirt = wirte[0];
    if (wirte.length > 1) {
      // Held ODER freie Support Zone (Spielgestalter 18.12.2026, `_zonen-ziele-shared.js`); Darions Zwangsplatz steckt schon in `frei`.
      const ziele = wirte.flatMap(w => zonenZiele(w.seite, [{ heroIdx: w.heroIdx, heroName: w.heroName, frei: w.frei }]));
      const gewaehlt = await engine.promptEffectTarget(pi, ziele, {
        title: CARD_NAME,
        description: 'Choose another Hero you control (leftmost free Support Zone) or a free Support Zone to equip this Hero to.',
        confirmLabel: '🧚 Equip!',
        confirmClass: 'btn-info',
        cancellable: true,
        previewCardName: CARD_NAME,
        ...ZONEN_CONFIG,
      });
      const w = zonenWahl(ziele, gewaehlt);
      wirt = w ? wirte.find(x => x.seite === w.owner && x.heroIdx === w.heroIdx) : null;
      if (!wirt) return false;
      wirt = { ...wirt, slot: w.slotIdx };
    }

    // Resistance & Co. fangen das Anlegen auf den Wirt ab (wie Initiation Ritual); der Einsatz ist dann verbraucht.
    if (await engine.heroNonDamageEffectBlocked(wirt.seite, wirt.heroIdx, 'equip', { sourceOwner: pi, source: CARD_NAME })) {
      engine.sync();
      return true;
    }
    const inst = await shared.ausruesten(engine, pi, heimIdx, wirt.heroIdx, wirt.slot, wirt.seite, feld);
    return !!inst;
  },

  // ── Halber Schaden für den Wirt ──
  hooks: {
    beforeDamage: (ctx) => {
      if (ctx.cardZone !== 'support' || ctx.card.counters?._gainedEffectOnly) return;   // nur angelegt, nicht als bloß gewonnener Effekt
      const host = ctx.attachedHero;
      if (!host || ctx.target !== host) return;
      const typ = String(ctx.type || '');
      if (!(typ === 'attack' || typ.includes('spell'))) return;       // „Attacks and Spells"
      if (!schadenKommt(ctx)) return;
      ctx.multiplyAmount(0.5);   // Punkt vor Strich: feste Boni und Abzüge anderer Karten kommen nach der Halbierung
    },
  },

  // ── CPU ──
  // Aufstiegs-Preis: die CPU nimmt die ersten drei zahlbaren Ausrüstungen (die Wahl ist abbrechbar, würde sie sonst ablehnen).
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'effectTarget' || !promptData?.config?._fernKosten) return undefined;
    return (promptData.validTargets || []).filter(t => !t.ineligible).slice(0, ANZAHL).map(t => t.id);
  },
  // Die CPU legt Fern an, sobald er angeschlagen ist (unter 60 % der Leben) — der Wirt bekommt den halben Schaden.
  cpuShouldUseHeroEffect(engine, pi, hi) {
    const h = engine.gs.players[pi]?.heroes?.[hi];
    return !!h?.name && h.maxHp > 0 && h.hp / h.maxHp < 0.6;
  },
};
