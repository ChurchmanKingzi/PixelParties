// ═══════════════════════════════════════════
//  CARD EFFECT: "Arms Trade"
//  Spell (Support Magic Lv0, Normal) — PP DRF
//
//  „Choose an Artifact equipped to another Hero you control and equip it to the user. You gain Gold equal to the Artifact's base Cost.
//   If the user has at least Support Magic 2, this counts as an additional Action. You can only play 1 "Arms Trade" per turn."
//  Spielgestalter 15.12.2026: Hat ein Artifact keinen festen Cost-Wert, zählt er als 0. Verringerte Kosten (z. B. Future Tech Laser Cannon) zählen NICHT:
//  es gilt der volle Base-Wert aus `data/cards.json` — nie `getEffectiveCardData`. Kartentext von „Cost" auf „base Cost" geschärft.
//
//  Ablauf (`onPlay`):
//   1. Kandidaten: jedes umhängbare Equip (`istUmhaengbaresEquip`: kein Token, nicht `immovable`, Skript-Grenzen via `darfAn`) an einem ANDEREN lebenden Helden,
//      den `pi` gerade kontrolliert, wenn der Anwender es aufnehmen kann (lebend, nicht Frozen, Übernahme erlaubt Ausrüsten = `heroCanBeEquipped`, freie Basis-Zone
//      bzw. Equip-Stapel bei Darion). Spielgestalter 22.12.2026: Karten in den Zonen ÜBERNOMMENER Heroes sind Quelle und Ziel wie die der eigenen — außer die
//      Kontrollkarte macht die Zonen „unaffected" (Charme Lv3, `heroZonenGeschuetzt`). Ein abgetretener eigener Hero zählt nicht.
//   2. Wahl des Equips (`promptEffectTarget`, grün; bei genau einem Kandidaten automatisch), dann — nur bei mehr als einer freien Zone des Anwenders — die Zone.
//      Abbruch nur VOR der ersten Wahl (Karte bleibt auf der Hand). Schutz des Quellhelden (Resistance …) hält das Abnehmen nicht auf: betroffen ist nur die Ausrüstung (Nr. 132).
//   3. „Only 1 per turn": HOPT (`arms-trade`) ab der Bestätigung der Wahl, auch bei Fizzle/Negation (`onFizzledPlay`); `spellPlayCondition` graut die Karte danach aus.
//   4. Umhängen über den gemeinsamen Baustein (`fuehreUmhaengenAus` in `_equip-shared.js`: Leave-/Enter-/On-Play-Haken, `_isMove`, Equip-Fenster mit dem Wirker als
//      Ausrüstendem) bzw. zwischen den Brettseiten über `engine.actionTransferAttachment` (der Kartenbesitzer bleibt), Flug der Ausrüstung vom alten zum neuen Träger (`play_card_transfer`).
//   5. Gold: `actionGainGold(pi, Base-Cost)` NACH dem Umhängen (nur, wenn es wirklich bewegt wurde); Kosten 0 → keine Meldung.
//  Zusatzaktion: `inherentAction` als FUNKTION je Held: Support Magic ≥ 2 (`heroSchoolLevel`, Blanking zählt). Die Karte bleibt ohne sie spielbar (kostet dann die Aktion).
//  Bild und Klang: `play_arms_trade { owner, heroIdx, toHeroIdx, amount }` (`public/app-fx-115.jsx`): grüne Pixel-„$" steigen über dem ALTEN Träger auf; `gold_gain`.
//  CPU: `cpuSkipProactive` (ohne Wertrechnung kein Zufallsgriff); beantwortet sie die Zielwahl, nimmt sie das teuerste Equip.
//  CARD_API: Abschnitt „Arms Trade".
// ═══════════════════════════════════════════

const { heroCanBeEquipped, heldSeite } = require('./_hooks');
const { istUmhaengbaresEquip, istAngelegtesArtefakt, darfAn, umhaengFreieZonen, fuehreUmhaengenAus } = require('./_equip-shared');

const CARD_NAME = 'Arms Trade';
const HOPT_KEY = 'arms-trade';
const EVENT = 'play_arms_trade';
const ANIM_MS = 1900;         // spiegelt PP_FX115.TOTAL_MS (app-fx-115.jsx)

/** Voller Base-Cost aus der Kartendatenbank; ohne festen Zahlenwert 0. Verringerungen (Future Tech Laser Cannon …) bleiben außen vor. Eine Future Tech Copy Device hat die Kosten des kopierten Artifacts. */
function baseCost(engine, inst) {
  const cd = engine._getCardDB()[inst.counters?._effectOverride || inst.name];
  const c = cd ? cd.cost : null;
  return typeof c === 'number' && Number.isFinite(c) && c > 0 ? c : 0;
}

/** Brettseite und Held des Anwenders. */
function nutzerVon(ctx, engine, pi) {
  const seite = ctx.cardHeroOwner ?? pi;
  const heroIdx = ctx.cardHeroIdx;
  const hero = ctx.attachedHero || engine.gs.players[seite]?.heroes?.[heroIdx];
  return { seite, heroIdx, hero };
}

/** Freie Zonen des Anwenders für dieses Equip (leer = kann es nicht aufnehmen). */
function freieZonen(engine, nutzer, inst) {
  return umhaengFreieZonen(engine, nutzer.seite, nutzer.heroIdx, { cardName: inst.name, instId: inst.id });
}

/** Alle Equips, die der Anwender übernehmen könnte: [{ inst, freie, kosten }]. */
function kandidaten(engine, pi, nutzer) {
  const out = [];
  const hero = nutzer.hero;
  if (!hero?.name || !(hero.hp > 0) || !heroCanBeEquipped(hero)) return out;
  const kontrolle = engine.kontrolleurVonHeld(nutzer.seite, nutzer.heroIdx);
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || !istUmhaengbaresEquip(engine, inst) || !istAngelegtesArtefakt(engine, inst)) continue;
    const quellSeite = engine.physicalSide(inst);
    if (quellSeite === nutzer.seite && inst.heroIdx === nutzer.heroIdx) continue;   // „another Hero"
    const quelle = engine.gs.players[quellSeite]?.heroes?.[inst.heroIdx];
    if (!quelle?.name || !(quelle.hp > 0)) continue;
    if (engine.kontrolleurVonHeld(quellSeite, inst.heroIdx) !== pi || kontrolle !== pi) continue;   // „a Hero you control"
    if (engine.heroZonenGeschuetzt(quellSeite, inst.heroIdx)) continue;   // Charme Lv3: „It and its Support Zones are unaffected"
    if (!darfAn(engine, inst, nutzer.seite, nutzer.heroIdx, pi)) continue;
    const freie = freieZonen(engine, nutzer, inst);
    if (freie.length === 0) continue;
    out.push({ inst, freie, kosten: baseCost(engine, inst) });
  }
  return out;
}

const zielId = (engine, inst) => `equip-${engine.physicalSide(inst)}-${inst.heroIdx}-${inst.zoneSlot}`;

module.exports = {
  // Blinded: ein geblendeter Held darf nur EIGENE Ziele wählen — hier sind alle Ziele eigene Equips; spielbar, wenn es einen legalen Kandidaten gibt.
  requiresTarget: true,

  // „This counts as an additional Action" — nur mit Support Magic ≥ 2 des Anwenders (Ökonomie, kein Spielbarkeits-Gate).
  inherentAction(gs, pi, heroIdx, engine) {
    if (!engine) return false;
    return engine.heroSchoolLevel('Support Magic', heldSeite(gs, pi, heroIdx), heroIdx) >= 2;
  },

  // „You can only play 1 per turn" + es muss irgendein Paar (Quell-Equip, Anwender) geben.
  spellPlayCondition(gs, pi, engine) {
    if (gs.hoptUsed?.[`${HOPT_KEY}:${pi}`] === gs.turn) return false;
    if (!engine) return true;
    return engine.heroesControlledBy(pi).some(({ physOwner, heroIdx, hero }) =>
      hero?.name && hero.hp > 0 && kandidaten(engine, pi, { seite: physOwner, heroIdx, hero }).length > 0);
  },

  // Nutzer-Tor pro Held: nur ein Held, der ein Equip eines ANDEREN eigenen Helden übernehmen kann, darf die Karte spielen — ist er der einzige eigene Held mit
  // Ausrüstung (oder ist keine Zone frei, oder die Ausrüstung ist nicht umhängbar), bleibt die Karte bei ihm ausgegraut.
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return true;
    const seite = heldSeite(gs, pi, heroIdx);
    const hero = gs.players[seite]?.heroes?.[heroIdx];
    return kandidaten(engine, pi, { seite, heroIdx, hero }).length > 0;
  },

  // Gespielt = Limit verbraucht, auch wenn die Karte fizzelt oder negiert wird (Engine: `_noteFizzledPlay`).
  onFizzledPlay: ({ engine, pi }) => { engine.claimHOPT(HOPT_KEY, pi); },

  // Ohne Wertrechnung wäre ein Einsatz der CPU ein Zufallsgriff — sie spielt die Karte nicht von sich aus.
  cpuSkipProactive: true,

  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget' || payload?.config?.title !== CARD_NAME) return undefined;
    const ziele = (payload.validTargets || []).filter(t => !t.ineligible);
    if (!ziele.length) return undefined;
    const wert = (t) => (t.cardInstance ? baseCost(engine, t.cardInstance) : 0);
    return [ziele.slice().sort((a, b) => wert(b) - wert(a))[0].id];
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      const nutzer = nutzerVon(ctx, engine, pi);
      if (!ps || !nutzer.hero?.name || nutzer.hero.hp <= 0) { gs._spellCancelled = true; return; }
      if (gs.hoptUsed?.[`${HOPT_KEY}:${pi}`] === gs.turn) { gs._spellCancelled = true; return; }

      // ── 1. Equip wählen ──
      const liste = kandidaten(engine, pi, nutzer);
      if (liste.length === 0) {
        engine.log('arms_trade_no_target', { player: ps.username });
        gs._spellCancelled = true;
        return;
      }
      let wahl = liste[0];
      const ziele = [];
      const gesehen = new Set();
      for (const k of liste) {
        const id = zielId(engine, k.inst);
        if (gesehen.has(id)) continue;   // Darion: ein Stapel = ein Klick (die Auswahl im Stapel fragt die Engine)
        gesehen.add(id);
        ziele.push({ id, type: 'equip', owner: engine.physicalSide(k.inst), heroIdx: k.inst.heroIdx, slotIdx: k.inst.zoneSlot, cardName: k.inst.name, cardInstance: k.inst });
      }
      if (ziele.length > 1) {
        const ids = await engine.promptEffectTarget(pi, ziele, {
          maxTotal: 1, maxPerType: { equip: 1 }, title: CARD_NAME, greenSelect: true, cancellable: true,
          confirmLabel: '💰 Trade!',
          description: `Choose an Artifact equipped to another Hero you control. ${nutzer.hero.name} equips it and you gain Gold equal to its base Cost.`,
        });
        const id = Array.isArray(ids) ? ids[0] : null;
        if (!id) { gs._spellCancelled = true; return; }   // Abbruch: noch nichts geschehen
        const z = ziele.find(t => t.id === id);
        const inst = z ? (engine.gewaehlteInstanzen(z)[0] || z.cardInstance) : null;
        wahl = liste.find(k => k.inst === inst) || null;
        if (!wahl) { gs._spellCancelled = true; return; }
      }

      // ── 2. Zone beim Anwender (nur bei mehr als einer freien) ──
      let platz = wahl.freie[0];
      if (wahl.freie.length > 1) {
        const destZiele = wahl.freie.map(si => ({
          id: `equip-${nutzer.seite}-${nutzer.heroIdx}-${si}`, type: 'equip', owner: nutzer.seite, heroIdx: nutzer.heroIdx, slotIdx: si, cardName: '', _eigeneStapelWahl: true,
        }));
        destZiele.push({ id: `hero-${nutzer.seite}-${nutzer.heroIdx}`, type: 'hero', owner: nutzer.seite, heroIdx: nutzer.heroIdx, cardName: nutzer.hero.name });
        const ids = await engine.promptEffectTarget(pi, destZiele, {
          maxTotal: 1, maxPerType: { hero: 1, equip: 1 }, exclusiveTypes: false, cancellable: true, greenSelect: true,
          title: `${CARD_NAME} — Place ${wahl.inst.name}`, confirmLabel: '💰 Equip!',
          description: `Select a Support Zone of ${nutzer.hero.name} for ${wahl.inst.name}.`,
        });
        const d = destZiele.find(t => t.id === (Array.isArray(ids) ? ids[0] : null));
        if (!d) { gs._spellCancelled = true; return; }   // Abbruch: noch nichts geschehen
        if ( d.type === 'equip' && wahl.freie.includes(d.slotIdx)) platz = d.slotIdx;
      }

      // Ab hier ist die Karte gespielt: „only 1 per turn".
      engine.claimHOPT(HOPT_KEY, pi);

      const inst = wahl.inst;
      const quellSeite = engine.physicalSide(inst);
      const srcHeroIdx = inst.heroIdx, srcSlot = inst.zoneSlot;
      const cost = baseCost(engine, inst);   // vor dem Umhängen: voller Base-Wert, nie ein verringerter

      // Nur die Ausrüstung ist betroffen, nicht ihr bisheriger Träger: Resistance, Golden Apple & Co. halten das Abnehmen nicht auf (Nr. 132).
      // Der Nutzer, der sie bekommt, ist es (Entscheidung 240, wie Treasure Theft): fangen Energy Aura, Resistance … das ab, bleibt sie liegen; das Gold geht an den Spieler.
      const blockiert = await engine.heroNonDamageEffectBlocked(nutzer.seite, nutzer.heroIdx, 'equip', { sourceOwner: pi, source: CARD_NAME });

      // ── 3. Animation: $ über dem alten Träger + Flug der Ausrüstung (gleichzeitig) ──
      engine._broadcastEvent(EVENT, { owner: quellSeite, heroIdx: srcHeroIdx, toHeroIdx: nutzer.heroIdx, amount: cost, duration: ANIM_MS });
      if (blockiert) {
        // liegt weiter beim alten Träger
      } else if (quellSeite === nutzer.seite) {
        await fuehreUmhaengenAus(engine, [{ inst, owner: quellSeite, srcHeroIdx, srcSlot, destHeroIdx: nutzer.heroIdx, destSlot: platz }],
          { anleger: pi, quelle: CARD_NAME, logType: 'arms_trade_move' });
      } else {   // zwischen den Brettseiten (übernommener Hero ↔ eigener Hero)
        await engine.actionTransferAttachment(inst, nutzer.seite, nutzer.heroIdx, platz, { sourceName: CARD_NAME, quiet: true, anleger: pi, sourceOwner: pi, animDuration: 600 });
      }
      // Der Rest der Animation (die $ steigen noch) läuft ohne Wartezeit weiter; das Gold fällt, wenn die Ausrüstung angekommen ist.

      // ── 4. Gold = voller Base-Cost ──
      if (cost > 0) {
        await engine.actionGainGold(pi, cost);   // (die Engine schreibt das `gold_gain`-Log selbst)
      }
    },
  },
};
