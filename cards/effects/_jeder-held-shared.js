// ═══════════════════════════════════════════
//  „Summon this Creature into the free Support Zone of ANY Hero" (Mischief Militia - Chilly Wizard, Stowaway)
//
//  Der Hero der Zielzone ist nur eine Adresse (auch besiegt, Frozen, gegnerisch). BESCHWÖREN muss trotzdem ein Hero, den der Spieler kontrolliert und der gerade handeln
//  kann (nicht Frozen, Stunned, Webbed, Bound, hart negiert) — der Hero der Zone selbst oder irgendein anderer, der die Stufe erreicht.
//
//  Beschwört ein EFFEKT sie (Slave Trader, Pinta, Soul Shard Khet, eine geschenkte Action …), gilt derselbe Satz: `ortNachfragen` fragt im `onPlay` nach der Zone, wenn der Spieler noch
//  keine genannt hat (`gs._chillyWizardHint`). „Place" nennt den Ort selbst, Necromancy („with this Hero", Effekte negiert) bleibt beim beschwörenden Hero.
// ═══════════════════════════════════════════

const { kreaturZonenZahl } = require('./_hooks');

/** Freie Support Zones aller lebenden Heroes beider Seiten (`[{ ownerIdx, heroIdx, slotIdx }]`), die `cardName` aufnehmen. */
function freieZonenAller(engine, cardName) {
  const out = [];
  for (let pi = 0; pi < engine.playerCount(); pi++) {
    const ps = engine.gs.players[pi];
    (ps?.heroes || []).forEach((h, hi) => {
      if (!h?.name || h.hp <= 0 || engine.isSupportZoneLocked(pi, hi, { cardName, via: 'place' })) return;   // Tri Fecta & Co. nehmen nichts auf
      for (let si = 0; si < kreaturZonenZahl(ps.supportZones?.[hi]); si++) if (!engine.supportSlotBelegt(pi, hi, si)) out.push({ ownerIdx: pi, heroIdx: hi, slotIdx: si });
    });
  }
  return out;
}

/** Im `onPlay`, vor der Auswertung des Hinweises: Beschwörung durch einen Effekt ohne genannte Zone → der Spieler wählt sie jetzt (Ergebnis = Hinweis wie beim Ziehen aufs Brett). */
async function ortNachfragen(ctx, cardName) {
  const engine = ctx._engine, inst = ctx.card, pi = ctx.cardOwner;
  if (ctx._isPlacement !== false || ctx._festeZone || engine.gs._chillyWizardHint?.[pi]) return;   // `_isPlacement: false` = `summonCreatureWithHooks` (das Handspiel nennt die Zone selbst)
  if (engine.isCreatureEffectSuppressed(inst, { honorNegStatusImmune: false, ignoriereAura: true })) return;
  const hier = { ownerIdx: engine.physicalSide(inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot };
  const zonen = [hier, ...freieZonenAller(engine, cardName)];
  if (zonen.length === 1) return;
  const wahl = await engine.promptGeneric(pi, {
    type: 'zonePick', zones: zonen.map(z => ({ ...z, owner: z.ownerIdx })), title: cardName, previewCardName: cardName, heroShortcut: false,
    description: `Choose a free Support Zone of any Hero for ${cardName}.`,
    cancellable: false,   // pflichtwahl: die Karte ist beschworen, sie braucht einen Platz
  });
  const ziel = wahl && zonen.find(z => z.ownerIdx === (wahl.owner ?? wahl.ownerIdx) && z.heroIdx === wahl.heroIdx && z.slotIdx === wahl.slotIdx);
  if (ziel && ziel !== hier) (engine.gs._chillyWizardHint || (engine.gs._chillyWizardHint = {}))[pi] = ziel;
}

/** Kann der Hero (Brettseite `seite`) gerade beschwören? */
function kannHandeln(engine, seite, heroIdx) {
  const hero = engine.gs.players[seite]?.heroes?.[heroIdx];
  return !engine.isHeroIncapacitated(seite, heroIdx) && !hero.statuses?.webbed && engine.canHeroPerformAction(seite, heroIdx);
}

/**
 * Skript-Felder `canBypassLevelReq` / `canBypassFreeZoneRequirement`. `taugt(engine, seite, heroIdx)` = dieser Hero erreicht die Stufe der Karte.
 * `pi` ist bei der Stufenfrage die Brettseite des gefragten Heroes; Beschwörer sind alle Heroes, die der Spieler KONTROLLIERT (übernommene zählen, abgegebene nicht).
 */
function jederHeldAlsAdresse(taugt) {
  const andererBeschwoerer = (engine, spieler, seite, heroIdx) => engine.heroesControlledBy(spieler)
    .some(({ physOwner, heroIdx: hi }) => !(physOwner === seite && hi === heroIdx) && kannHandeln(engine, physOwner, hi) && taugt(engine, physOwner, hi));
  return {
    canBypassLevelReq(gs, pi, heroIdx, cardData, engine, evalOpts) {
      return !!engine && andererBeschwoerer(engine, evalOpts?.levelSourcePi ?? pi, pi, heroIdx);
    },
    canBypassFreeZoneRequirement(gs, pi, heroIdx, cardData, engine) {
      if (!engine) return false;
      const seite = engine.heldSeiteFuer(pi, heroIdx);
      const selbst = engine.kontrolleurVonHeld(seite, heroIdx) === pi && kannHandeln(engine, seite, heroIdx);   // die Stufe prüft die Engine
      return selbst || andererBeschwoerer(engine, pi, seite, heroIdx);
    },
  };
}

module.exports = { jederHeldAlsAdresse, freieZonenAller, ortNachfragen };
