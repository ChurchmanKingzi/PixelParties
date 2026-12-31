// ═══════════════════════════════════════════
//  CARD EFFECT: "Rick, the Trigger Happy Undertaker"
//  Hero (400 HP / 80 ATK, Necromancy + Occultism)
//
//  „You may once per turn choose another Hero you control and sacrifice it. If you do, revive that Hero with the same amount of HP at the beginning of your next turn.
//   If this Hero is defeated by then, the Hero is not revived."                                                   (Spielgestalter 20.12.2026)
//
//  Ablauf (Heldeneffekt ohne Aktionskosten, Einmal-pro-Zug = Engine-HOPT)
//  ① Gate: ein ANDERER lebender Held, den ich kontrolliere (nicht durch die Kontrolle gegen eigene Effekte immun, nicht „cannot be defeated").
//  ② Wahl (abbrechbar) → Opfer über `actionDefeatHero { isSacrifice: true, respectFirstTurnProtection: false }` — dieselbe Niederlage-Abwicklung wie Divine Gift of Sacrifice
//     (Serket, Sacrificial Dagger, Temple of Sacrifice … sehen ein Helden-Opfer; Rettungen wie Guardian Angel greifen: lebt der Held danach, wird nichts vorgemerkt).
//     „Eingebuddelt" (Spielgestalter 20.12.2026): Erde fällt auf den Helden (`rick_buried`), er sinkt ein, und solange er wegen Rick tot ist, zeigt der Client an seiner Stelle ein LOCH
//     (`hero._rickGrab`, Baustein `_rick-grab-shared.js`, `PpRickLoch` in app-fx-37.jsx); bei der Wiederkehr bricht die Erde auf (`rick_dug_out`).
//  ③ Vormerken am Heldenobjekt von Rick (`hero._rickRevive` = [{ seite, idx, hp, turn, name }]; `hp` = die HP, die der Geopferte BEIM OPFERN hatte).
//  ④ `onTurnStart` an Ricks nächstem EIGENEN Zug (Spieler am Zug = Rick-Kontrolleur, `gs.turn` größer als der Vormerk-Zug — ein übersprungener Gegnerzug ändert nichts):
//     der Held wird mit der gemerkten HP wiederbelebt (`actionReviveHero`, Animation `rick_dug_out`: das Loch bricht auf, der Held wird ausgebuddelt) — NUR wenn er dann noch tot ist (wurde er
//     inzwischen anders wiederbelebt, passiert nichts) und noch dasselbe Heldenkarte steht.
//  ⑤ „If this Hero is defeated by then": `onHeroDefeatFinal` an Rick selbst räumt alle Vormerkungen ab (auch wenn er später wiederbelebt wird) — Schadens-, Zerstör- und
//     Opfer-Tod, jeder endgültige Tod. Ein toter Rick feuert `onTurnStart` ohnehin nicht (`bypassDeadHeroFilter` nur für den Tod-Haken).
//
//  CPU (`cpuShouldUseHeroEffect`): nutzt den Effekt nie — ein Opfer ohne Heilung bringt ihr nichts und der Held fehlt bis zum nächsten Zug.
// ═══════════════════════════════════════════

const CARD_NAME = 'Rick, the Trigger Happy Undertaker';
const BURY_MS = 1300;               // `rick_buried` (public/app-board.jsx): Erde fällt auf den Helden, er sinkt ein
const BURY_VOR_MS = 450;            // so lange läuft die Erde, bevor die Niederlage den Helden einsinken lässt (Tod-Effekt „Einsinken" des Clients)
const DIG_MS = 1700;                // `rick_dug_out`: Erde bricht aus dem Loch
const DIG_UP_MS = 800;              // ab hier lebt der Held (die Erde reißt auf)

/** Rick selbst (Heldenobjekt) aus dem Kontext. */
function rickVon(ctx) {
  const engine = ctx._engine;
  const seite = ctx.cardHeroOwner ?? ctx.cardOwner;
  return ctx.attachedHero ?? engine.gs.players[seite]?.heroes?.[ctx.cardHeroIdx];
}

/** Mögliche Opfer: andere lebende Helden, die der Spieler kontrolliert. */
function opfer(engine, pi, rickSeite, rickIdx) {
  // White Sacrificial Bull („also treated as a Hero") ist ein zulässiges Opfer.
  const bullen = (engine.heldKreaturenZiele?.(pi) || []).map(b => ({
    id: `equip-${engine.physicalSide(b)}-${b.heroIdx}-${b.zoneSlot}`, type: 'equip', owner: engine.physicalSide(b), heroIdx: b.heroIdx, slotIdx: b.zoneSlot,
    cardName: b.name, cardInstance: b,
  }));
  return engine.getControlledHeroTargets(pi, { ausserImmun: true })
    .filter(t => !(t.owner === rickSeite && t.heroIdx === rickIdx))
    .filter(t => {
      const h = engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
      return h?.name && h.hp > 0 && !engine.heldNichtBesiegbar?.(h);
    }).concat(bullen);
}

/** Der Bull als Opfer: er fällt wie jede geopferte Creature und kommt zu Beginn des nächsten eigenen Zuges mit denselben HP aus der Ablage zurück. */
async function opfereBull(engine, ctx, pi, rick, ziel) {
  const bull = ziel.cardInstance;
  if (bull.zone !== 'support') return false;
  const hp0 = bull.counters?.currentHp ?? engine.getEffectiveCardData(bull)?.hp ?? 1;
  const besitzer = engine.kartenBesitzerVon(bull);
  const geopfert = await engine.opfereKreatur(bull, { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx });
  if (geopfert) {
    if (!Array.isArray(rick._rickRevive)) rick._rickRevive = [];   // engine-direkt-ok: Vormerkung der Karte am eigenen Heldenobjekt
    rick._rickRevive.push({ bull: true, seite: ziel.owner, idx: ziel.heroIdx, slot: ziel.slotIdx, besitzer, hp: hp0, turn: engine.gs.turn, by: pi, name: bull.name });   // engine-direkt-ok: wie oben
    engine.log('rick_sacrifice', { player: engine.gs.players[pi]?.username, hero: bull.name, hp: hp0, pending: true });
  }
  engine.sync();
  return geopfert;
}

/** Rückkehr des Bulls aus der Ablage seines Besitzers: in seine alte Zone, sonst in die nächste freie eines kontrollierten Heroes. */
async function bullZurueck(engine, pi, e) {
  if (e.besitzer !== pi || !(engine.gs.players[pi]?.discardPile || []).includes(e.name)) return;
  const plaetze = [{ s: e.seite, h: e.idx, z: e.slot }];
  for (const { physOwner, heroIdx } of engine.heroesControlledBy(pi)) {
    (engine.gs.players[physOwner].supportZones?.[heroIdx] || []).forEach((_, z) => plaetze.push({ s: physOwner, h: heroIdx, z }));
  }
  const platz = plaetze.find(p => !engine.supportSlotBelegt(p.s, p.h, p.z) && engine.zonenRechtAmHeld(pi, p.s, p.h));
  if (!platz) return;
  await engine.showTriggeredEffect?.(CARD_NAME, { playerIdx: pi });
  const res = await engine.actionPlaceCreature(e.name, pi, platz.h, platz.z, { source: 'discard', sourceName: CARD_NAME, heldSeite: platz.s });
  if (res?.inst?.counters) res.inst.counters.currentHp = e.hp;   // engine-direkt-ok: „with the same amount of HP" (Startwert der zurückgekehrten Kreatur)
  if (res?.inst) engine.log('rick_revive', { hero: e.name, hp: e.hp });
}

module.exports = {
  activeIn: ['hero'],
  heroEffect: true,
  // Der Tod-Haken muss auch laufen, wenn Rick selbst gerade fällt.
  bypassDeadHeroFilter: true,

  canActivateHeroEffect(ctx) {
    const rick = rickVon(ctx);
    if (!rick?.name || rick.hp <= 0) return false;
    const seite = ctx.cardHeroOwner ?? ctx.cardOwner;
    return opfer(ctx._engine, ctx.cardOwner, seite, ctx.cardHeroIdx).length > 0;
  },

  onHeroEffect: async (ctx) => {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const rick = rickVon(ctx);
    const rickSeite = ctx.cardHeroOwner ?? pi;
    if (!rick?.name || rick.hp <= 0) return false;

    const ziele = opfer(engine, pi, rickSeite, ctx.cardHeroIdx);
    if (ziele.length === 0) return false;
    const gewaehlt = await engine.promptEffectTarget(pi, ziele, {
      title: CARD_NAME, source: CARD_NAME,
      description: 'Choose another Hero you control to sacrifice. It is revived with the same HP at the beginning of your next turn, unless this Hero is defeated by then.',
      confirmLabel: 'Sacrifice!', confirmClass: 'btn-danger',
      cancellable: true, maxTotal: 1, minRequired: 1, exclusiveTypes: true, maxPerType: { hero: 1, equip: 1 },
    });
    if (!Array.isArray(gewaehlt) || gewaehlt.length === 0) return false;
    const ziel = ziele.find(t => t.id === gewaehlt[0]);
    if (ziel?.cardInstance) return opfereBull(engine, ctx, pi, rick, ziel);
    const opferHeld = ziel && gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
    if (!opferHeld?.name || opferHeld.hp <= 0) return false;
    const hp0 = opferHeld.hp;               // „the same amount of HP": die HP BEIM OPFERN
    const name0 = opferHeld.name;

    // „Eingebuddelt": Erde fällt auf den Helden, danach sinkt er ein (Tod-Effekt des Clients) und an seiner Stelle bleibt ein LOCH (`hero._rickGrab`, `_rick-grab-shared.js`).
    // Marke UND Vormerkung stehen schon VOR dem Opfer (der Client zeigt gleich das Loch statt der Funken, `abgleichen` räumt die Marke sonst im Sync der Niederlage ab); scheitert das Opfer, wird beides zurückgenommen.
    opferHeld._rickGrab = true;   // engine-direkt-ok: reine Anzeige-Marke
    if (!Array.isArray(rick._rickRevive)) rick._rickRevive = [];   // engine-direkt-ok: Vormerkung der Karte am eigenen Heldenobjekt
    const eintrag = { seite: ziel.owner, idx: ziel.heroIdx, hp: hp0, turn: gs.turn, by: pi, name: name0 };   // `by`: „YOUR next turn" — der Zug dessen, der geopfert hat, auch wenn Rick inzwischen (wieder) einem anderen gehorcht
    rick._rickRevive.push(eintrag);
    const zurueck = () => { rick._rickRevive = rick._rickRevive.filter(x => x !== eintrag); delete opferHeld._rickGrab; };   // engine-direkt-ok: Vormerkung/Marke zurück
    engine._broadcastEvent('play_zone_animation', { type: 'rick_buried', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: -1, duration: BURY_MS });
    await engine._delay(BURY_VOR_MS);
    const erg = await engine.actionDefeatHero(
      { name: CARD_NAME, owner: pi, controller: pi, heroIdx: ctx.cardHeroIdx },
      opferHeld, { reason: CARD_NAME, respectFirstTurnProtection: false, isSacrifice: true });
    if (erg?.blocked || erg?.defeated === false) { zurueck(); engine.sync(); return false; }   // das Opfer ist nicht erbracht
    if (erg?.opferErsetzt) { zurueck(); engine.sync(); return true; }                          // ersetzt/negiert: aktiviert, aber nichts vorzumerken

    if (opferHeld.hp > 0) zurueck();   // gerettet (Extra-Leben …): lebt, nichts vorzumerken, kein Loch
    engine.log('rick_sacrifice', { player: gs.players[pi]?.username, hero: name0, hp: hp0, pending: opferHeld.hp <= 0 });
    engine.sync();
    return true;
  },

  // CPU: nie (kein Gewinn aus dem Opfer, der Held fehlt bis zum nächsten Zug).
  cpuShouldUseHeroEffect() { return false; },

  cpuResponse(engine, kind, payload) {
    if (kind === 'effectTarget') {
      const t = (payload?.validTargets || []).find(x => !x.ineligible);
      return t ? [t.id] : undefined;
    }
    return undefined;
  },

  // Die Rückkehr ist mit dem Opfer schon ausgelöst; einzige gedruckte Ausnahme ist Ricks Niederlage. Frost/Betäubung/Negation zu Zugbeginn halten sie nicht auf.
  bypassStatusFilterHooks: ['onTurnStart'],

  // Zusage einer abgelegten Gestalt (???, the Shapeshifter; `_nachlauf-shared.js`)
  nachlaufOffen: (engine, hero) => Array.isArray(hero._rickRevive) && hero._rickRevive.length > 0,
  nachlaufGefallen: (engine, hero) => { hero._rickRevive = []; },   // engine-direkt-ok: Vormerkung der Karte am eigenen Heldenobjekt

  hooks: {
    /** ④ Beginn des nächsten eigenen Zuges dessen, der geopfert hat: Wiederbelebung der Geopferten, die dann noch tot sind. */
    onTurnStart: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const rick = rickVon(ctx);
      if (!rick?.name || rick.hp <= 0 || !Array.isArray(rick._rickRevive) || rick._rickRevive.length === 0) return;
      const kontrolleur = gs.activePlayer;
      const faellig = rick._rickRevive.filter(e => gs.turn > e.turn && (e.by ?? ctx.cardOwner) === kontrolleur);   // nur zu Beginn des eigenen Zuges dessen, der geopfert hat
      if (faellig.length === 0) return;
      for (const e of faellig) {
        if (e.bull) {
          rick._rickRevive = rick._rickRevive.filter(x => x !== e);              // engine-direkt-ok: Vormerkung abgearbeitet
          await bullZurueck(engine, kontrolleur, e);
          continue;
        }
        const held = gs.players[e.seite]?.heroes?.[e.idx];
        if (!held?.name || held.name !== e.name || held.hp > 0) {                // nur, wenn dann noch tot (und noch dieselbe Heldenkarte)
          rick._rickRevive = rick._rickRevive.filter(x => x !== e);              // engine-direkt-ok: Vormerkung abgearbeitet
          continue;
        }
        await engine.showTriggeredEffect?.(CARD_NAME, { playerIdx: kontrolleur });
        await engine.actionReviveHero(e.seite, e.idx, e.hp, {
          source: CARD_NAME, ueberMaxHp: true, animationType: 'rick_dug_out', animDuration: DIG_MS, lebenNachMs: DIG_UP_MS, animDelay: DIG_MS,
        });
        delete held._rickGrab;   // engine-direkt-ok: reine Anzeige-Marke (das Loch ist zu)
        rick._rickRevive = rick._rickRevive.filter(x => x !== e);                // engine-direkt-ok: Vormerkung abgearbeitet — erst NACH der Wiederkehr (bis dahin gilt das Loch)
        engine.log('rick_revive', { hero: e.name, hp: e.hp });
      }
      engine.sync();
    },

    /** ⑤ „If this Hero is defeated by then, the Hero is not revived": Ricks endgültiger Tod räumt alles ab. */
    onHeroDefeatFinal: (ctx) => {
      const rick = rickVon(ctx);
      if (!rick || ctx.hero !== rick) return;
      if (Array.isArray(rick._rickRevive) && rick._rickRevive.length) {
        ctx._engine.log('rick_revive_cancelled', { count: rick._rickRevive.length });
        rick._rickRevive = [];   // engine-direkt-ok: Vormerkung der Karte am eigenen Heldenobjekt
      }
    },
  },
};
