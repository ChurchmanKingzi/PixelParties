'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Super Fan"
//  Creature (Normal, Lv0, 50 HP, Summoning Magic)
//
//  „You may discard two Ability cards from your hand to summon this Creature as an additional Action. You may once per turn reveal the top
//   card of your deck. If it is an Ability, immediately attach it to a Hero you control as an additional attachment, if possible. Otherwise,
//   put it on top or bottom of your deck (your choice)."
//
//  ── ① BESCHWÖRUNG ALS ZUSATZAKTION (gemeinsame Bauform, `_extra-summon-shared.js`, `count: 2`) ───────────
//  Kosten: ZWEI Ability-Karten aus der HAND abwerfen — eine Auswahl mit Bestätigen (`handPick`, genau zwei; erst nach dem Bestätigen wird abgeworfen,
//  Abbruch lehnt die Beschwörung ab, nichts ist verbraucht). Die Regel (Als Vorgabe 10.10.): Hat man keine Aktion (Main Phase / Action Phase ohne freie Aktion),
//  MÜSSEN die Kosten gezahlt werden — die Zusatzaktion ist der einzige Weg. Hat man eine Aktion frei (Action Phase), darf man wählen: „Special" (zwei Abilities
//  abwerfen, Aktion bleibt) oder „Normal" (Aktion des Helden). Mit weniger als zwei Abilities auf der Hand gibt es nur den normalen Weg.
//  Effekt-Beschwörungen zahlen nichts.
//
//  ── ② EINMAL PRO ZUG: OBERSTE KARTE AUFDECKEN (`_deck-top-shared.js`) ───────────────────────────────────
//  `onCreatureEffect` (engine-HOPT je Instanz, bei nicht-`false`-Rückgabe; keine Aktion): die oberste Deckkarte fliegt in die Bildmitte, dreht sich um und BLEIBT
//  dort liegen, bis entschieden ist, wohin sie kommt (beide Spieler sehen sie). Ist sie eine ABILITY, wird sie SOFORT (kein „may") an einen Helden angelegt,
//  den du kontrollierst — „as an additional attachment", also ohne das Anlegen des Helden für diesen Zug zu verbrauchen (`skipAbilityGivenCheck`), „if possible":
//    • tauglicher Held: lebendig, von dir kontrolliert (`heroesControlledBy`: auch ein übernommener Gegner-Hero, kein verliehener eigener) und mit Platz für die Karte (`canAttachAbilityToHero` → `abilityZielZone`:
//      freie Zone oder gleichnamiger Stapel unter Stufe 3, verwahrte/versiegelte Zonen, `restrictedAttachment` wie Divinity bleibt draußen). Die Zonenregeln
//      sind EXAKT die des normalen Anlegens; nur das Zug-Kontingent entfällt.
//    • mehrere taugliche Helden: der Spieler wählt bei liegender Karte (Heldenwahl `abilityAttachTarget`, ohne Abbruch; ein Klick auf eine bestimmte
//      Ability Zone wählt auch den Platz; mit einem übernommenen Hero unter den Zielen: Klick auf den Hero); genau einer → direkt. Dann fliegt die Karte aus der Mitte auf den Platz (Flugziel `dest: 'ability'`) und wird mit
//      allen Anlege-Hooks angelegt (`attachAbilityFromHand` über den Durchgang `handZugangSync(… 'transit')`, kein Handflug). Kein Mischen: das Aufdecken ist
//      keine Suche.
//    • kein Held kann sie aufnehmen / keine Ability / Deck-Entnahme gesperrt („Otherwise") → der Spieler legt die Karte oben oder unten auf das Deck (sie liegt dabei
//      in der Mitte und fliegt danach rückwärts umgedreht zurück ins Deck).
//  Ohne Karte im Deck ist der Effekt nicht aktivierbar.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  `play_zone_animation` `fan_cheer` (Pixelart, Hülle `ppSalve`; Vorlage: das Kartenbild — der Fan mit dem Leuchtstab und die Herzen) läuft AUF DEM DECK
//  (Als Vorgabe 10.10.: „auf dem Deck angezeigt, nicht auf den Creatures selbst"; `originDeck` + Ziel `{ owner, deck: true }`): ein Leuchtstab schwingt über
//  dem Deck, rosa und grüne Herzen steigen auf. Klänge in ZONE_ANIM_SFX; Log `super_fan`.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { makeDiscardCostSummon } = require('./_extra-summon-shared');
const { oberste, haltenImZentrum, gibFrei, obenOderUnten, cpuBehaeltOben } = require('./_deck-top-shared');

const CARD_NAME = 'Super Fan';
const FAN_MS = 700;          // Länge des Schwenkens bis zum Aufdecken (deckt sich mit `fan_cheer` im Client; +100 ms Einbau-Versatz)
const KOSTEN_ANZAHL = 2;

const kosten = makeDiscardCostSummon({
  cardName: CARD_NAME,
  count: KOSTEN_ANZAHL,
  eligible: (engine, pi, name, handIdx, cd) => hasCardType(cd, 'Ability'),
  description: `Discard ${KOSTEN_ANZAHL} Ability cards from your hand to summon ${CARD_NAME} as an additional Action.`,
});

/** Kontrollierte Heroes (`{ phys: Brettseite, heroIdx }`), die `name` JETZT als zusätzliche Anlage aufnehmen könnten — leer = „if possible" scheitert. */
function moeglicheHelden(engine, pi, name) {
  const cd = engine._getCardDB()[name];
  if (!cd || !hasCardType(cd, 'Ability')) return [];
  if (!engine.pileOutAllowed(pi, 'deck', { source: CARD_NAME })) return [];      // Deck-Entnahme gesperrt → nichts anzulegen
  return engine.heroesControlledBy(pi)
    .filter(({ physOwner, heroIdx, hero }) => hero?.name && hero.hp > 0 && !engine.heldUnwaehlbar(physOwner, heroIdx)
      && engine.canAttachAbilityToHero(pi, name, heroIdx, physOwner !== pi ? { heroOwner: physOwner, byEffect: true } : undefined))
    .map(({ physOwner, heroIdx }) => ({ phys: physOwner, heroIdx }));
}

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,
  canSummon: kosten.canSummon,
  inherentAction: kosten.inherentAction,
  // ★ Spielgestalter 14.12.2026: die Special/Normal-Wahl bleibt auch als erste Aktion der Action Phase (`_extra-summon-shared`) — „Special" spart die Hauptaktion.
  freiwilligeZusatzaktion: true,
  kostenVorFenster: true,   // W4b: der Preis fällt vor dem Reaktionsfenster und bleibt bezahlt, wenn die Beschwörung negiert wird
  beforeSummon: kosten.beforeSummon,

  /** Aktivierbar, solange das Deck nicht leer ist (Aufdecken ist keine Suche). */
  canActivateCreatureEffect(ctx) {
    return !!oberste(ctx._engine, ctx.cardOwner);
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    const top = oberste(engine, pi);
    if (!ps || !top) return false;

    // Der Leuchtstab schwingt über dem DECK.
    engine._broadcastEvent('play_zone_animation', {
      type: 'fan_cheer', zoneType: 'board', owner: pi, heroIdx: -1, zoneSlot: -1, duration: FAN_MS + 400,
      targets: [{ owner: pi, deck: true }],
      originOwner: pi, originDeck: true,
    });
    await engine._delay(FAN_MS);

    // Aufdecken: die Karte liegt in der Bildmitte, bis entschieden ist, wohin sie kommt.
    const key = await haltenImZentrum(engine, pi, top, { source: CARD_NAME });
    let angelegtAn = null;
    let lage = null;
    let freigegeben = false;
    try {
      // „If it is an Ability, immediately attach it to a Hero you control as an additional attachment, if possible."
      const helden = moeglicheHelden(engine, pi, top);
      let ziel = null;
      if (helden.length > 0) {
        let wirt = helden[0];
        const nurEigene = helden.every(h => h.phys === pi);
        let wunsch = -1;
        let wunschSupport = -1;
        if (helden.length > 1 && nurEigene) {
          const wahl = await engine.promptGeneric(pi, {
            type: 'abilityAttachTarget', cardName: top, eligibleHeroIdxs: helden.map(h => h.heroIdx),
            skipAbilityGiven: true,                          // zusätzliche Anlage: der Client blendet die „einmal pro Zug"-Sperre aus
            title: CARD_NAME,
            description: `Attach "${top}" to one of your Heroes as an additional attachment.`,
            cancellable: false,
          });
          wirt = helden.find(h => h.heroIdx === wahl?.heroIdx) || wirt;
          if (wahl && typeof wahl.zoneSlot === 'number') wunsch = wahl.zoneSlot;
          if (wahl && typeof wahl.supportSlot === 'number') wunschSupport = wahl.supportSlot;
        } else if (helden.length > 1) {
          // Mit übernommenem Hero unter den Wirten: Klick auf den Hero (die Anlege-Maske kennt nur die eigene Reihe) — wie Pressed Skill.
          const ids = await engine.promptEffectTarget(pi, helden.map(h => ({
            id: `hero-${h.phys}-${h.heroIdx}`, type: 'hero', owner: h.phys, heroIdx: h.heroIdx, cardName: engine.gs.players[h.phys].heroes[h.heroIdx].name,
          })), {
            title: CARD_NAME, source: CARD_NAME, description: `Attach "${top}" to one of your Heroes as an additional attachment.`,
            confirmLabel: '💖 Attach', confirmClass: 'btn-info', maxTotal: 1, greenSelect: true, previewCardName: top,
            cancellable: false,   // pflichtwahl: „immediately attach it …, if possible"
          });
          wirt = helden.find(h => `hero-${h.phys}-${h.heroIdx}` === ids?.[0]) || null;   // leer = die Wahl wurde negiert (Party Crasher)
        }
        // 24.10.: echte Ability Zone ODER Support Zone (Xal, Xalibur); hoechstens EIN Stapel je Ability.
        const ort = wirt && await engine.abilityOrtWaehlen(pi, wirt.phys, wirt.heroIdx, top, { wunschZone: wunsch, wunschSupport, wunschArt: wunschSupport >= 0 ? 'support' : undefined });
        if (ort && oberste(engine, pi) === top) ziel = { ...wirt, ort };
        // ★ Welle 14 (Al, Q5): Resistance blockt das Anlegen per Effekt — vor jeder Kartenbewegung; die Karte geht dann den „Otherwise"-Weg (oben/unten).
        if (ziel && await engine.abilityAnlegenDurchResistanceBlockiert(pi, ziel.phys, ziel.heroIdx, CARD_NAME, { heldGewaehlt: nurEigene || helden.length === 1 })) ziel = null;
      }
      if (ziel) {
        // Die Karte fliegt aus der Mitte in ihre Ability Zone; gebucht wird mit der Landung.
        await gibFrei(engine, pi, key, top, { dest: ziel.ort.art === 'support' ? 'support' : 'ability', destHeroIdx: ziel.heroIdx, destSlotIdx: ziel.ort.slot, destSide: ziel.phys });
        freigegeben = true;
        const entnommen = await engine.takeFromPile(pi, 'deck', top, { source: CARD_NAME });
        if (entnommen) {
          engine.handZugangSync(pi, top, { von: 'transit', source: CARD_NAME });   // Durchgang zur Anlage, keine Suche
          const res = await engine.attachAbilityFromHand(pi, top, ziel.heroIdx, {
            skipAbilityGivenCheck: true, resistanzGeprueft: true, keinFlug: true,
            ...(ziel.phys !== pi ? { heroOwner: ziel.phys, byEffect: true } : {}),
            ...(ziel.ort.art === 'support' ? { targetSupportSlot: ziel.ort.slot, targetZoneArt: 'support' } : { targetZoneSlot: ziel.ort.slot }),
          });
          if (res?.success) angelegtAn = engine.gs.players[ziel.phys].heroes[ziel.heroIdx]?.name || true;
          else engine.log('super_fan_fizzle', { player: ps.username, card: top });
        }
      }
      // „Otherwise, put it on top or bottom of your deck (your choice)."
      if (!angelegtAn && oberste(engine, pi) === top) lage = await obenOderUnten(engine, pi, top, { source: CARD_NAME });
    } finally {
      // Liegt die Karte noch in der Mitte (nicht angelegt, auch wenn oben etwas schiefging), fliegt sie zurück ins Deck.
      if (!freigegeben) await gibFrei(engine, pi, key, top, { dest: 'deck' });
    }
    engine.log('super_fan', { player: ps.username, card: top, attachedTo: angelegtAn === true ? null : angelegtAn, placed: lage });
    engine.sync();
    return true;
  },

  /** CPU: Special statt Normal, eine gute Karte oben lassen, eine schwache nach unten. */
  cpuResponse(engine, kind, payload) {
    const r = kosten.cpuResponse(engine, kind, payload);
    if (r !== undefined) return r;
    if (kind !== 'generic' || !payload || payload.title !== CARD_NAME || payload.type !== 'confirm') return undefined;
    if (payload._topOrBottom) {
      const pi = engine._cpuPlayerIdx;
      return cpuBehaeltOben(engine, pi, payload.showCard) ? { confirmed: true } : null;
    }
    return undefined;
  },

  _test: { ...kosten._test, moeglicheHelden },
};
