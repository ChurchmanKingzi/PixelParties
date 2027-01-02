'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Night, the Herald of Chess"
//  Hero (150 HP, 60 ATK — Toughness + Wisdom), PP MBS1
//
//  „At the beginning of your first turn, you may delete your other 2 Heroes and all cards in their Ability Zones. If you do, this Hero gains the effects of both deleted Heroes and its
//   current and max HP are increased by their combined max HP. You may then change this Hero's name to that of one of the deleted Heroes. When this Hero Ascends, it keeps all effects
//   gained this way and its current and max HP do not change."
//
//  ── ABLAUF ──────────────────────────────────────────────────────────────
//  ① `onTurnStart` im ersten ECHTEN eigenen Zug des Besitzers (`engine.echterEigenerZugIndex`, wie Willy; der Startzug der Partie wird in `onGameStart` gemerkt): Night lebt und ist nicht
//     stummgeschaltet, es gibt mindestens einen anderen Helden im eigenen Feld → Frage „delete …?" (`promptConfirmEffect`). Verneint = Chance vertan (genau EIN Versuch je Held).
//  ② Löschen: `engine.deleteHero` je anderem Helden (Ability-Karten → Deleted Pile; Nicht-Kreaturen der Support Zones → Ablage, Kreaturen bleiben stehen — Standardregel eines gelöschten Helden
//     wie bei Soul Absorption). Vorher: violetter Strahl von jedem gelöschten Helden zu Night (`play_beam_animation` + `dark_ritual`, Muster Pseudonia). „their combined max HP" = die max HP der
//     Helden VOR dem Löschen (aktueller Stand mit allen Boni), tote Helden zählen mit.
//  ③ „gains the effects": die GEDRUCKTEN Heldeneffekte der gelöschten Helden (Name über `engine.heroEffectIdentity`, wie Pseudonia — ein Shapeshifter gibt seinen eigenen Effekt) als gewonnene
//     Heldeneffekte (`engine.grantHeroEffect`, `_gained-effects-shared`). Die Namen stehen dauerhaft in `hero._nightGewonnen`. HP: `engine.increaseMaxHp(hero, Summe)` hebt max UND aktuelle HP.
//  ④ „You may then change this Hero's name": Wahl unter den gelöschten Namen (Galerie, abbrechbar = Night bleibt Night). Umbenennen wie beim Shapeshifter (Heldenobjekt + Heldeninstanz,
//     Skript-Cache zurücksetzen, `shapeshift_into`-Bild, Anfangsroutine des neuen Skripts). Der gewählte Name liefert seinen Effekt über die EIGENE Karte; für ihn gibt es darum keinen Träger
//     (sonst liefen die Hooks doppelt) — bei den übrigen gelöschten Namen steht der unsichtbare Träger. Wichtig: der Name entscheidet, welchen Ascended Hero man spielen kann.
//  ⑤ AUFSTIEG (`engine.performAscension`): die Heldenmarke `_hpBleibtBeiAufstieg` lässt aktuelle UND max HP unverändert (kein Zuschlag der Ascended-Karte); `_nightGewonnen` wird nach dem
//     Formwechsel als gewonnene Effekte neu vergeben — der zuletzt geltende Name (Umbenennung) wird dabei vom eigenen Effekt zum gewonnenen, nichts geht verloren.
//
//  ⑥ PUPPET-HELDEN (Tri Fecta, Tri Ad): ihre Puppet-Tokens verlassen mit dem gelöschten Helden das Brett (`entfernePuppets`, nach `deleteHero`); der gewonnene/übernommene Tri-Fecta-Effekt legt
//     dann (Name Tri Fecta) EINEN neuen Startsatz in Nights Spalte — nie zwei Sätze.
//
//  CPU: nimmt an (Gewinn an Effekten und LP); die Umbenennung bleibt aus (Galerie abbrechbar → Night).
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { isPuppetHero, isPuppetToken, purgePuppetCountersIfOrphaned } = require('./_puppets-shared');

const CARD_NAME = 'Night, the Herald of Chess';

/** Night (Heldenobjekt) und Platz aus dem Kontext. */
function nightVon(ctx) {
  const seite = ctx.cardHeroOwner ?? ctx.cardOwner;
  return ctx.attachedHero ?? ctx._engine.gs.players[seite]?.heroes?.[ctx.cardHeroIdx];
}

/** Die anderen Helden dieser Spalte (Name vorhanden), samt Wirkname und max HP — VOR dem Löschen gelesen. */
function andereHelden(engine, seite, heroIdx) {
  const ps = engine.gs.players[seite];
  const raus = [];
  (ps?.heroes || []).forEach((h, i) => {
    if (i === heroIdx || !h?.name) return;
    raus.push({ idx: i, name: h.name, effekt: engine.heroEffectIdentity(seite, i) || h.name, maxHp: h.maxHp || h.hp || 0 });
  });
  return raus;
}

/** Alle Puppet-Tokens der Spalte des gelöschten Helden vom Brett nehmen (Tokens verschwinden). */
async function entfernePuppets(engine, seite, heroIdx) {
  const tokens = engine.cardInstances.filter(c => c.zone === 'support' && c.heroIdx === heroIdx && isPuppetToken(c.name) && engine.physicalSide(c) === seite);
  for (const t of tokens) {
    engine._broadcastEvent('play_zone_animation', { type: 'shield_bubble', owner: seite, heroIdx, zoneSlot: t.zoneSlot });
  }
  if (tokens.length) await engine._delay(350);
  for (const t of tokens) await engine.actionMoveCard(t, 'deleted', -1, -1, { source: CARD_NAME, _skipReactionCheck: true });
  if (tokens.length) engine.log('night_puppets_removed', { hero: heroIdx, count: tokens.length });
  return tokens.length;
}

/** Umbenennen (Heldenobjekt + Heldeninstanz), Skript-Cache zurück, Anfangsroutine des neuen Skripts nachholen. */
async function benennenUm(engine, seite, heroIdx, neu) {
  const hero = engine.gs.players[seite]?.heroes?.[heroIdx];
  if (!hero?.name || hero.name === neu) return false;
  const _alt = hero.name;
  hero.name = neu;
  hero._umbenannt = { name: neu, karte: CARD_NAME };   // engine-direkt-ok: Night ändert nur den Namen — steigt sie später wieder auf diese Form ab, gilt IHR gedruckter Attack-Wert (`performDescend`)
  require('./_pythia-shared').heldUmbenannt(engine, hero, _alt);
  engine._clearHeroScriptCache(hero);
  const inst = engine.cardInstances.find(c => c.zone === 'hero' && c.owner === seite && c.heroIdx === heroIdx);
  if (inst) {
    inst.name = neu;
    inst.script = null;   // Cache-Reset (siehe performAscension)
    await engine.initGainedHeroEffect(inst, 'night');
  }
  return true;
}

module.exports = {
  activeIn: ['hero'],

  // CPU: die Frage nach dem Löschen immer bejahen.
  cpuResponse(engine, kind, promptData) {
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },

  /** Der Effekt geht (Gestalt des Shapeshifters, Initiation Ritual): „its current and max HP do not change" gilt nur, solange der Hero Night ist. */
  stempelAbraeumen(hero) {
    delete hero._hpBleibtBeiAufstieg;   // engine-direkt-ok: eigene Marke der Karte
    delete hero._nightFirstTurn;
  },

  hooks: {
    /** Der Startzug des Besitzers (wie Willy): „your first turn". */
    onGameStart: (ctx) => {
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const hero = nightVon(ctx);
      if (!hero) return;
      hero._nightFirstTurn = require('./_zug-fristen').ersteZugNr(ctx._engine, pi);
      hero._hpBleibtBeiAufstieg = true;   // engine-direkt-ok: „When this Hero Ascends, … its current and max HP do not change" — gilt für Nights Aufstieg immer
    },

    onTurnStart: async (ctx) => {
      if (!ctx.isMyTurn) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const seite = ctx.cardHeroOwner ?? pi;
      const heroIdx = ctx.cardHeroIdx;
      const night = nightVon(ctx);
      if (night?.name) night._hpBleibtBeiAufstieg = true;   // engine-direkt-ok: auch ohne Spielstart-Haken (Puzzle)
      if (!night?.name || night.hp <= 0 || night._nightGeprueft) return;
      // Nur der erste echte eigene Zug (ohne Startzug-Marke, z. B. Puzzle: die ersten Züge der Partie).
      const erster = night._nightFirstTurn;
      if (erster != null ? engine.echterEigenerZugIndex(pi, gs.turn || 1, erster) !== 1 : (gs.turn || 1) > engine.playerCount()) return;
      if (engine._isHeroEffectSilenced(seite, heroIdx)) return;   // Frozen/Stunned/Negated: kein Effekt (der Versuch bleibt offen — der Zug ist noch der erste)
      night._nightGeprueft = true;                                // genau EIN Versuch

      const andere = andereHelden(engine, seite, heroIdx);
      if (andere.length === 0) return;
      const ja = await ctx.promptConfirmEffect({
        title: CARD_NAME,
        message: `Delete your other ${andere.length === 1 ? 'Hero' : `${andere.length} Heroes`} (${andere.map(a => a.name).join(', ')}) and all cards in their Ability Zones? ${CARD_NAME} gains their effects and their combined max HP.`,
      });
      if (!ja) return;

      // Violette Strahlen von den Gelöschten zu Night, dunkles Ritual am Ziel.
      for (const a of andere) {
        engine._broadcastEvent('play_beam_animation', {
          sourceOwner: seite, sourceHeroIdx: a.idx, sourceZoneSlot: -1,
          targetOwner: seite, targetHeroIdx: heroIdx, targetZoneSlot: -1,
          color: '#d9a6ff', glow: '#8a2be2', thickness: 1.1, duration: 700,
          impactAnim: 'dark_ritual', impactOpacity: 0.9,
        });
      }
      await engine._delay(780);

      let summeMaxHp = 0;
      const effekte = [];
      for (const a of andere) {
        const h = gs.players[seite]?.heroes?.[a.idx];
        if (!h?.name) continue;
        // Hel: ihr eigenes Artifact wandert mit. Dessen max-HP-Bonus hängt danach an Night, darum zählt für die Summe Hels Wert OHNE es.
        if (await loadCardEffect(a.effekt)?.vorLoeschenMitnehmen?.(engine, { seite, von: a.idx, nach: heroIdx, durch: CARD_NAME })) a.maxHp = h.maxHp;   // engine-direkt-ok: Merkzettel der Auswahl, kein Hero
        const alt = { ...h }, altInst = engine.cardInstances.find(c => c.zone === 'hero' && c.owner === seite && c.heroIdx === a.idx);
        a.erstzugOffen = !!altInst && !!loadCardEffect(a.effekt)?.hooks?.onTurnStart && altInst._zugbeginnLief !== `${gs.turn}:${pi}`;   // engine-direkt-ok: Merkzettel der Auswahl, kein Hero
        const ok = await engine.deleteHero(seite, a.idx, CARD_NAME, { skipAllDeadCheck: true });
        if (!ok) continue;
        // Puppet-Helden (Tri Fecta, Tri Ad): ihre Puppets gehören zum gelöschten Helden und verlassen das Brett (sonst stünden sie verwaist da, und der gewonnene Effekt legte einen ZWEITEN Satz an,
        // sobald Night ihren Namen trägt). Erst NACH dem Löschen: ohne den Helden löst der letzte Token-Abgang keine „no Tokens → defeated"-Niederlage mehr aus.
        if (isPuppetHero(a.name)) await entfernePuppets(engine, seite, a.idx);
        summeMaxHp += a.maxHp;
        effekte.push(a);
        // „At the start of the game" ist für die Gelöschten schon gelaufen: nicht noch einmal, Night erbt, was er am Hero hinterließ (Kassarans Namen, Hels Artifact, Sids Karten).
        // Tri Fectas Puppets sind mit ihm gegangen, sein Startsatz kommt darum neu (⑥).
        if (!isPuppetHero(a.effekt)) (night._startTeil ||= []).push(a.effekt);   // engine-direkt-ok: Merkliste am eigenen Heldenobjekt
        loadCardEffect(a.effekt)?.startTeilErben?.(engine, { seite, von: a.idx, nach: heroIdx, alt, neu: night });
      }
      if (effekte.length === 0) return;
      const names = effekte.map(a => a.effekt);
      night._nightGewonnen = [...new Set([...(night._nightGewonnen || []), ...names])];   // engine-direkt-ok: Merkliste der Karte am eigenen Heldenobjekt (Aufstieg liest sie)

      // „current and max HP are increased by their combined max HP"
      engine.increaseMaxHp(night, summeMaxHp, { source: CARD_NAME, sourceOwner: pi });
      engine.sync();

      // „You may then change this Hero's name": Galerie der gelöschten Namen, abbrechbar.
      let neuerName = null;
      const wahl = await ctx.promptCardGallery(effekte.map(a => ({ name: a.name })), {
        title: CARD_NAME,
        description: `Change ${CARD_NAME}'s name to that of one of the deleted Heroes? (Cancel to keep the name.)`,
        cancellable: true,
      });
      const gewaehlt = wahl?.cardName ?? wahl?.name ?? null;
      const eintrag = gewaehlt ? effekte.find(a => a.name === gewaehlt) : null;
      if (eintrag) neuerName = eintrag.name;

      // Effekte der gelöschten Helden gewinnen — außer dem des neuen Namens (den liefert die eigene Karte).
      for (const n of names) {
        if (neuerName && n === neuerName) continue;
        engine.grantHeroEffect(seite, heroIdx, n);
      }
      if (neuerName) {
        engine._broadcastEvent('play_zone_animation', { type: 'shapeshift_into', owner: seite, heroIdx });
        await engine._delay(500);
        await benennenUm(engine, seite, heroIdx, neuerName);
      }
      await engine.finishGainedHeroEffects(seite, heroIdx);
      // Spielgestalter 1./2.1.2027: Night links von Barker, Locke, Little Lyta … löscht sie, bevor ihr Zugbeginn-Effekt dran war — sie holt ihn noch im selben Zugbeginn nach.
      for (const a of effekte.filter(x => x.erstzugOffen)) {
        const traeger = engine.cardInstances.find(c => c.owner === seite && c.heroIdx === heroIdx && c.name === a.effekt && (c.zone === 'hero' || c.counters?._gainedEffectOnly));
        if (traeger) await engine.runHooks('onTurnStart', { _onlyCard: traeger, activePlayer: pi, _skipReactionCheck: true });
      }
      purgePuppetCountersIfOrphaned(engine, pi);   // ohne Tri Fecta/Tri Ad verschwinden Luck/Preserve Counter (Puppet-Regel)
      engine.log('night_merge', { player: gs.players[pi]?.username, deleted: effekte.map(a => a.name), gainedHp: summeMaxHp, renamed: neuerName });
      engine.sync();
    },
  },

  _test: { andereHelden, benennenUm, entfernePuppets },
};
