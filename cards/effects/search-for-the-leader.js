// ═══════════════════════════════════════════
//  CARD EFFECT: "Search for the Leader"
//  Spell (Magic Arts Lv1, Normal) — PP MSRU
//
//  „Attach up to 3 copies of Leadership from your hand to a Hero that is not the user as additional attachments. This counts as an additional Action.
//   If the target is Frozen, you may attach copies of Leadership from your deck as well."
//
//  Ablauf (`onPlay`):
//   1. Ziel: JEDER lebende Held, nur nicht der Anwender — eigene UND gegnerische (Spielgestalter 15.12.2026: „Das darf theoretisch auch ein gegnerischer sein!"). Wählbar ist ein Held,
//      an den mindestens eine Kopie passt (`canAttachAbilityToHero` mit `beliebigerHeld: true` — neuer Schalter: keine Kontrollprüfung, der Rest bleibt: Stapel < 3, Zonen frei,
//      Charme-Schutz) und für den es Kopien gibt (Hand; bei einem GEFRORENEN Ziel auch Deck). Ein Ziel → automatisch, sonst Brett-Klick (`promptEffectTarget`, grün: Wohltat).
//   2. Resistance des Ziels (Anlegen per Effekt, `abilityAnlegenDurchResistanceBlockiert`) fängt den Effekt ab: Karte verbraucht, Animation läuft trotzdem.
//   3. Kopien: Galerie `cardGalleryMulti` der einzelnen Kopien (bis 3 aus der Hand, bei Frozen bis 3 aus dem Deck; Summe ≤ min(3, Platz am Ziel)), per Klick zusammengestellt; bei nur einer möglichen Kopie kein Dialog. Alle Kopien an DENSELBEN Helden.
//   4. Animation (`play_search_leader`, `public/app-fx-113.jsx`): Clausss und Vullary fliegen kreuz und quer („suchen") und landen beim Ziel; erst danach werden die Kopien angelegt.
//   5. Anlegen: erst die Handkopien, dann je Deck-Kopie (Deck → Hand im Durchgang, danach anlegen; Deck gemischt, Gegner sieht die Deck-Suche). „As additional attachments": `skipAbilityGivenCheck: true`,
//      das Ability-Anlegen des Helden bleibt frei. An einen gegnerischen Helden geht die Karte mit `heroOwner` (Instanz gehört der Seite des Helden, `originalOwner` = Kartenbesitzer).
//  Zusatzaktion: `inherentAction: true`. Blinded: wählt Ziele (`requiresTarget`), unter Blinded nur eigene — `blindedEigeneZiele` (anderer eigener Held vorhanden).
//  CARD_API: Abschnitt „Search for the Leader".
// ═══════════════════════════════════════════

const { getrageneStatus } = require('./_hooks');   // auch der stillgelegte Frost/Stun von Grand Inquisitor Karian
const { deckAusgangGesperrt } = require('./_pfad-shared');
const { kreaturAlsAnwender } = require('./_kreatur-wirker-shared');

const CARD_NAME = 'Search for the Leader';
const ABILITY = 'Leadership';
const EVENT = 'play_search_leader';
const MAX_COPIES = 3;
const DECK_FLUG_MS = 600, DECK_LANDUNG_MS = 480, DECK_NACH_MS = DECK_FLUG_MS - DECK_LANDUNG_MS;   // Flugdauer der Deck-Kopie (Client `onDeckToAbility`: Ziel bei 80 %)
const ANIM_MS = 3000;   // spiegelt PP_FX113.TOTAL_MS (app-fx-113.jsx)

function handKopien(engine, pi) { return engine.handUndVorratListe(pi).filter(n => n === ABILITY).length; }
function deckKopien(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps || deckAusgangGesperrt(engine, pi)) return 0;
  return (ps.mainDeck || []).filter(n => n === ABILITY).length;
}

/** Wie viele Kopien noch an diesen Helden passen (0 = gar keine): 3 minus Stufe des vorhandenen Stapels, wenn überhaupt anlegbar. */
function platzAm(engine, pi, seite, heroIdx) {
  if (!engine.canAttachAbilityToHero(pi, ABILITY, heroIdx, { heroOwner: seite, byEffect: true, beliebigerHeld: true })) return 0;
  const stapel = engine.abilityStapelOrtVon(seite, heroIdx, ABILITY);
  return Math.max(0, MAX_COPIES - (stapel ? stapel.level : 0)); // stufe-ok: Ability-Stapel, kein Spell
}

/** Wählbare Ziele: [{ seite, heroIdx, hero, platz, frozen, hand, deck, max }] — alle lebenden Helden außer dem Anwender, mit Platz und Kopien. */
function ziele(engine, pi, casterSeite, casterIdx) {
  const out = [];
  const hand = handKopien(engine, pi), deck = deckKopien(engine, pi);
  engine.gs.players.forEach((ps, seite) => {
    (ps.heroes || []).forEach((hero, heroIdx) => {
      if (!hero?.name || !(hero.hp > 0)) return;
      if (seite === casterSeite && heroIdx === casterIdx && !kreaturAlsAnwender(engine)) return;   // „that is not the user" (Skeleton Wizard wirkt: er selbst, nicht sein Wirts-Hero)
      const platz = platzAm(engine, pi, seite, heroIdx);
      if (platz <= 0) return;
      const frozen = !!getrageneStatus(hero).frozen;
      const quellen = hand + (frozen ? deck : 0);
      if (quellen <= 0) return;
      out.push({ seite, heroIdx, hero, platz, frozen, hand, deck: frozen ? deck : 0, max: Math.min(MAX_COPIES, platz, quellen) });
    });
  });
  return out;
}

/**
 * Galerie der einzelnen Kopien: bis zu 3 aus der Hand (Quelle HAND) und – nur bei einem Frozen-Ziel – bis zu 3 aus dem Deck (Quelle DECK),
 * zusammen nie mehr als `z.max` wählbar. Gleichnamige Einträge werden über ihren Galerie-Index unterschieden.
 */
function galerieKarten(z) {
  const out = [];
  for (let i = 0; i < Math.min(MAX_COPIES, z.hand, z.max); i++) out.push({ name: ABILITY, source: 'hand' });
  for (let i = 0; i < Math.min(MAX_COPIES, z.deck, z.max); i++) out.push({ name: ABILITY, source: 'deck' });
  return out;
}

/** Antwort der Galerie prüfen → { h, d } oder null (Abbruch/ungültig). Indizes zählen, sonst Namen der Reihe nach. */
function auswerten(res, karten, max) {
  if (!res || res.cancelled) return null;
  let idx = Array.isArray(res.selectedIndices) ? res.selectedIndices.map(Number) : null;
  if (!idx || !idx.length) {
    const n = Array.isArray(res.selectedCards) ? res.selectedCards.length : 0;
    idx = []; for (let i = 0; i < karten.length && idx.length < n; i++) idx.push(i);
  }
  const gesehen = new Set();
  let h = 0, d = 0;
  for (const i of idx) {
    if (!Number.isInteger(i) || i < 0 || i >= karten.length || gesehen.has(i)) return null;
    gesehen.add(i);
    if (karten[i].source === 'deck') d++; else h++;
  }
  if (h + d < 1 || h + d > max) return null;
  return { h, d };
}

module.exports = {
  requiresTarget: true,
  inherentAction: true,
  // Blinded: nur eigene Ziele wählbar → spielbar, wenn es einen anderen eigenen lebenden Helden gibt
  blindedEigeneZiele: ({ engine, gs, pi, seite, heroIdx }) => {
    const ps = (gs || engine?.gs)?.players?.[seite ?? pi];
    return !!(ps && (ps.heroes || []).some((h, i) => i !== heroIdx && h?.name && h.hp > 0));
  },

  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true;
    const hand = handKopien(engine, pi), deck = deckKopien(engine, pi);
    if (hand + deck <= 0) return false;
    // mindestens ein Held, an den eine Kopie passt, und ein zweiter lebender Held (der Anwender wird erst in `onPlay` ausgenommen)
    let kandidaten = 0, lebend = 0;
    gs.players.forEach((ps, seite) => (ps.heroes || []).forEach((h, i) => {
      if (!h?.name || !(h.hp > 0)) return;
      lebend++;
      if (platzAm(engine, pi, seite, i) > 0 && (hand > 0 || getrageneStatus(h).frozen)) kandidaten++;
    }));
    return kandidaten >= 1 && lebend >= 2;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }
      const casterIdx = ctx.cardHeroIdx;
      const casterSeite = ctx.cardHeroOwner ?? pi;

      const kandidaten = ziele(engine, pi, casterSeite, casterIdx);
      if (kandidaten.length === 0) {
        engine.log('search_for_the_leader_no_target', { player: ps.username });
        gs._spellCancelled = true;
        return;
      }

      // ① Ziel
      let ziel;
      if (kandidaten.length === 1) ziel = kandidaten[0];
      else {
        const ids = await engine.promptEffectTarget(pi, kandidaten.map(k => ({
          id: `hero-${k.seite}-${k.heroIdx}`, type: 'hero', owner: k.seite, heroIdx: k.heroIdx, cardName: k.hero.name,
        })), {
          title: CARD_NAME, source: CARD_NAME,
          description: `Choose a Hero that is not the user. Up to ${MAX_COPIES} copies of ${ABILITY} are attached to it as additional attachments.`,
          confirmLabel: 'Attach!', confirmClass: 'btn-info',
          maxTotal: 1, cancellable: true, greenSelect: true,
          previewCardName: ABILITY,
        });
        if (!Array.isArray(ids) || ids.length === 0) { gs._spellCancelled = true; return; }
        ziel = kandidaten.find(k => `hero-${k.seite}-${k.heroIdx}` === ids[0]);
        if (!ziel) { gs._spellCancelled = true; return; }
      }

      // ② Kopien wählen: Galerie der einzelnen Kopien (Hand/Deck), per Klick zusammenstellen (nur eine mögliche Kopie → kein Dialog)
      const karten = galerieKarten(ziel);
      let wahl = { h: karten.filter(k => k.source === 'hand').length, d: karten.filter(k => k.source === 'deck').length };
      if (karten.length > 1) {
        const res = await engine.promptGeneric(pi, {
          type: 'cardGalleryMulti',
          cards: karten,
          title: CARD_NAME,
          description: `Choose up to ${ziel.max} cop${ziel.max === 1 ? 'y' : 'ies'} of ${ABILITY} to attach to ${ziel.hero.name}.${ziel.frozen ? ' (Frozen: copies from your deck are allowed as well.)' : ''}`,
          selectCount: ziel.max,
          maxSelect: ziel.max,
          minSelect: 1,
          sourceMax: { hand: Math.min(MAX_COPIES, ziel.hand), deck: Math.min(MAX_COPIES, ziel.deck) },
          cpuMaximum: true,
          confirmLabel: 'Attach!',
          confirmClass: 'btn-info',
          cancellable: true,
        });
        const w = auswerten(res, karten, ziel.max);
        if (!w) { gs._spellCancelled = true; return; }
        wahl = w;
      }

      // ③ Resistance fängt das Anlegen per Effekt ab (Karte verbraucht, Animation läuft trotzdem)
      const blockiert = await engine.abilityAnlegenDurchResistanceBlockiert(pi, ziel.seite, ziel.heroIdx, CARD_NAME);
      engine._broadcastEvent(EVENT, { owner: casterSeite, heroIdx: casterIdx, target: { owner: ziel.seite, heroIdx: ziel.heroIdx } });
      await engine._delay(ANIM_MS);
      if (blockiert) {
        engine.log('search_for_the_leader_blocked', { player: ps.username, hero: ziel.hero.name });
        engine.sync();
        return;
      }

      // ④ Anlegen: erst Hand-, dann Deck-Kopien — alle an denselben Helden
      let angelegt = 0, ausDeck = 0;
      const anlegen = async (opts = {}) => {
        const res = await engine.attachAbilityFromHand(pi, ABILITY, ziel.heroIdx, {
          skipAbilityGivenCheck: true,   // „as additional attachments"
          resistanzGeprueft: true,
          source: CARD_NAME,
          ...(ziel.seite !== pi ? { heroOwner: ziel.seite } : {}),
          ...opts,
        });
        if (res?.success) {
          angelegt++;
          engine._broadcastEvent('ability_activated', { owner: ziel.seite, heroIdx: ziel.heroIdx, zoneIdx: res.zoneSlot, zoneKind: res.zoneKind, abilityName: ABILITY });
          await engine._delay(opts.keinFlug ? DECK_NACH_MS : 280);
        }
        return !!res?.success;
      };
      for (let i = 0; i < wahl.h; i++) { if (!(await anlegen())) break; }
      for (let i = 0; i < wahl.d; i++) {
        // Deck-Kopie: fliegt vom DECK direkt in die Ability Zone des Ziels (`deck_to_ability_animation`, wie der Aufstiegsbonus) — nicht über die Hand.
        // Gebucht wird erst bei der Landung, damit sie genau dort erscheint, wo der Flug endet.
        const ort = engine.abilityZielOrt(ziel.seite, ziel.heroIdx, ABILITY);
        if (!ort) break;
        engine._broadcastEvent('deck_to_ability_animation', {
          owner: pi, heroIdx: ziel.heroIdx, slotIdx: ort.slot, cardName: ABILITY, count: 1, source: 'deck',
          ...(ort.art === 'support' ? { zoneKind: 'support' } : {}),
          ...(ziel.seite !== pi ? { destOwner: ziel.seite } : {}),
        });
        await engine._delay(DECK_LANDUNG_MS);
        const gezogen = await engine.takeFromPile(ps, 'deck', ABILITY, { source: CARD_NAME });
        if (!gezogen) break;
        engine.handZugangSync(ps, ABILITY, { von: 'transit', source: CARD_NAME });   // Durchgang zur Anlage, keine Suche
        ausDeck++;
        if (!(await anlegen({
          keinFlug: true,
          ...(ort.art === 'support' ? { targetSupportSlot: ort.slot, targetZoneArt: 'support' } : { targetZoneSlot: ort.slot }),
        }))) break;
      }
      if (ausDeck > 0) {
        engine.shuffleDeck(pi, 'main');
        await engine.promptGeneric(engine.opponentOf(pi), {
          type: 'deckSearchReveal', cardName: ABILITY, searcherName: ps.username, title: CARD_NAME, cancellable: false,
        });
      }
      engine.log('search_for_the_leader', { player: ps.username, hero: ziel.hero.name, copies: angelegt, fromDeck: ausDeck });
      engine.sync();
    },
  },
};
