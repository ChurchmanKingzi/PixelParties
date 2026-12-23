// ═══════════════════════════════════════════
//  CARD EFFECT: "Weapon Unleashing"
//  Spell (Normal, Lv0, Magic Arts) — INHERENTE Zusatzaktion
//
//  „This Spell can only be used by a Hero with an Ability at level 3.
//   Send all copies of a level 3 Ability from the user to the discard
//   pile to use this Spell. You may perform a second Action with the
//   user during your Action Phase this turn. This counts as an
//   additional Action."
//
//  Als Ruling (6.9.): NUR in Main Phase 1 oder Action Phase spielbar —
//  nicht mehr, nachdem die Action Phase geschlossen ist.
//
//  Bauform
//  ───────
//  • `canActivate`: Phase MAIN1 (2) oder ACTION (3); irgendein eigener
//    Held traegt einen Stapel der Hoehe 3. `canPlayWithHero`: genau
//    dieser Held.
//  • Kosten: Stapel waehlen (Brett-Picker, nur Slots mit 3 Kopien),
//    alle drei Kopien ueber `discardAbilityTopCopy` schicken.
//  • Effekt: helden-gebundener Second-Action-Grant nach dem Muster
//    Giga Steroids / `_second-action-shared` — die Karten-INSTANZ
//    traegt den Grant und bleibt in der Ablage aktiv
//    (`activeIn: ['hand','discard']`); `inst.heroIdx` wird auf den
//    Nutzer gepinnt, damit `heroRestricted` greift. „counts as an
//    additional Action" ist genau die Grant-Semantik.
//
//  ★ W4b (Al, Welle 4): DER ABWURF IST EIN KOSTENPUNKT („… to use this
//  Spell"). Stapelwahl und Ablegen der 3 Kopien laufen in
//  `payActivationCost` VOR dem Reaktionsfenster; wird die Karte komplett
//  negiert (Silence, The Master's Plan …), bleiben die Abilities in der
//  Ablage und der Grant entsteht nicht. `onPlay` setzt nur noch den
//  Second-Action-Grant. Abbruch der Stapelwahl (`false`) nimmt den Zug
//  zurück. Fallback ohne `payActivationCost` (anderer Spielweg): `onPlay`
//  zahlt wie früher selbst.
// ═══════════════════════════════════════════

const { secondActionHooks, isSecondActionGrant } = require('./_second-action-shared');
const { heldSeite } = require('./_hooks');

const CARD_NAME = 'Weapon Unleashing';
const TYPE_ID_PREFIX = 'second_action:weapon-unleashing:';
const PHASE_MAIN1 = 2, PHASE_ACTION = 3;
const STACK = 3;

function stacksOf(engine, pi, heroIdx) {
  // Als Befund 29.9.: Ability Zones eines TEMPORAER gesteuerten Helden sind
  // unberuehrbar (v1375) — die Kosten waeren nicht bezahlbar, also kein Stapel.
  const _held = engine.gs.players[pi]?.heroes?.[heroIdx];
  if (engine.istTemporaerGesteuert?.(_held)) return [];
  if (engine.heroAbilityLevelsBlanked(pi, heroIdx)) return [];   // W4a (Al, Welle 4): unter Ability-Negation kein Zugriff auf einen Level-3-Stapel
  // Ability-Zonen UND echte Stapel in Support Zones (Xal, Xalibur, v805);
  // Karten, die nur als Ability GELTEN (Cloak of Edge), haben keinen Stapel.
  return engine.getAbilityTargets(pi, { heroIdx })
    .filter(a => (a.level || 0) >= STACK && (a.zoneKind === 'ability' || a.istEchteAbility)); // stufe-ok: Ability-Stapel, kein Spell
}

/**
 * KOSTEN: Stapel (3 Kopien) wählen und alle drei ablegen. Rückgabe: Name der Ability = bezahlt, `null` = nicht bezahlt
 * (Abbruch / nichts abgelegt). Eine Stelle für `payActivationCost` und den Fallback in `onPlay`.
 */
async function zahleKosten(ctx) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  const ps = gs.players[pi];
  const hero = ctx.attachedHero || ps?.heroes?.[heroIdx];   // v1364: geliehener Held (Love Shot, Charme) — physische Seite
  if (!hero?.name || hero.hp <= 0) return null;
  const stacks = stacksOf(engine, ctx.cardHeroOwner ?? pi, heroIdx);   // Als Befund 29.9.: Abilities des Nutzers auf seiner Brettseite
  if (stacks.length === 0) return null;
  // Kartenbild ZURUECKHALTEN, bis die Ability gewaehlt ist (Als Vorgabe
  // 6.9.) — vorher kann der Spieler noch abbrechen. Danach an BEIDE
  // Spieler streamen (der Reveal geht sonst nur an den Gegner).
  gs._holdCardReveal = true;

  // Kosten: welcher Level-3-Stapel? IMMER fragen — auch bei nur
  // einem Stapel —, denn bis zur Wahl darf der Spieler abbrechen
  // (Als Vorgabe 6.9.); danach ist die Karte gespielt.
  const ziele = stacks.map(a => ({ id: a.id, type: a.type, owner: a.owner, heroIdx: a.heroIdx, slotIdx: a.slotIdx, cardName: a.cardName, cardInstance: a.cardInstance || undefined }));
  const wahl = await engine.promptEffectTarget(pi, ziele, {
    title: CARD_NAME,
    description: `Choose a level 3 Ability of ${hero.name} — all 3 copies go to the discard pile. ${hero.name} may then perform a second Action this turn.`,
    confirmLabel: '💥 Unleash',
    confirmClass: 'btn-danger',
    cancelLabel: 'Cancel',
    cancellable: true, maxTotal: 1, minRequired: 1,
    _abilityCost: { cardName: CARD_NAME, heroIdx, sent: 0, abilitiesSent: 0, amount: 0, needMore: true, wisdomPending: false },
  });
  delete gs._holdCardReveal;
  if (!wahl || wahl.length === 0) return null;
  const gewaehlt = stacks.find(a => a.id === wahl[0]);
  if (!gewaehlt) return null;
  engine._firePendingCardReveal();
  try {
    const ownSid = ps.socketId;
    if (ownSid && engine.io) engine.io.to(ownSid).emit('card_reveal', { cardName: CARD_NAME });
  } catch { /* Anzeige ist Beiwerk */ }
  const abilityName = gewaehlt.cardName;
  let abgelegt = 0;
  for (let k = 0; k < STACK; k++) {
    const entry = engine.getAbilityTargets(ctx.cardHeroOwner ?? pi, { heroIdx, cardName: abilityName })   // Als Befund 29.9.: Brettseite des Wirkers
      .find(a => a.zoneKind === gewaehlt.zoneKind && a.slotIdx === gewaehlt.slotIdx);
    if (!entry || !(await engine.discardAbilityTopCopy(entry, { source: CARD_NAME, sourceOwner: pi }))) break;
    abgelegt++;
    engine.sync();
    await engine._delay(250);
  }
  // Als Befund 29.9.: ohne vollstaendig bezahlte Kosten keine Wirkung.
  if (abgelegt === 0) return null;
  return abilityName;
}

module.exports = {
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'weapon_unleashing' }, impactMs: 260 },

  activeIn: ['hand', 'discard'],
  // Als Korrektur 6.9.: KEINE Reaction (cards.json: Subtype Normal),
  // sondern eine ganz normale INHERENTE Zusatzaktion — das Spielen
  // selbst kostet keine Aktion (Archer-Muster `inherentAction`).
  inherentAction: true,

  canActivate(gs, pi, engine) {
    if (!gs || (gs.currentPhase !== PHASE_MAIN1 && gs.currentPhase !== PHASE_ACTION)) return false;
    if (!engine) return true;
    // Als Befund 29.9.: auch geliehene Helden (ihre Abilities liegen auf der Brettseite).
    return engine.heroesControlledBy(pi).some(({ physOwner, heroIdx: hi, hero: h }) =>
      h?.name && h.hp > 0 && stacksOf(engine, physOwner, hi).length > 0);
  },

  /** Nur Main Phase 1 oder Action Phase: danach gibt es in diesem Zug keine zweite Aktion mehr (der Zauberweg fragt `canActivate` nicht). */
  spellPlayCondition: (gs) => !gs || gs.currentPhase === PHASE_MAIN1 || gs.currentPhase === PHASE_ACTION,

  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return true;
    try { return stacksOf(engine, heldSeite(gs, pi, heroIdx), heroIdx).length > 0; } catch { return true; }   // Als Befund 29.9.: Brettseite
  },

  /** ★ W4b: Kosten („to use this Spell") vor dem Reaktionsfenster; `false` = Stapelwahl abgebrochen → Zug zurück. */
  async payActivationCost(ctx) {
    const abilityName = await zahleKosten(ctx);
    if (!abilityName) return false;
    if (ctx.card) ctx.card._kostenAbility = abilityName;
  },

  hooks: {
    ...secondActionHooks,

    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      const hero = ctx.attachedHero || ps?.heroes?.[heroIdx];   // v1364: geliehener Held (Love Shot, Charme) — physische Seite
      const inst = ctx.card;
      // W4b: Normalweg — die Kosten hat `payActivationCost` vor der Kette bezahlt (Marke an der Instanz).
      let abilityName = inst?._kostenAbility || null;
      if (inst) delete inst._kostenAbility;
      const vorab = !!abilityName;
      if (!hero?.name || hero.hp <= 0 || !inst) { if (!vorab) gs._spellCancelled = true; return; }   // Kosten bezahlt: Karte verbraucht
      if (!vorab) {
        abilityName = await zahleKosten(ctx);
        if (!abilityName) { gs._spellCancelled = true; return; }
      }

      // Effekt: Second-Action-Grant, an den Nutzer gebunden.
      inst.heroIdx = heroIdx;
      inst.counters = inst.counters || {};
      inst.counters._unleashHero = heroIdx;
      // Als Befund 29.9.: die Zusage gilt dem Nutzer auf SEINER Brettseite —
      // die Instanz liegt danach in der Ablage des Kontrolleurs.
      inst.counters._grantSeite = ctx.cardHeroOwner ?? pi;
      const typeId = `${TYPE_ID_PREFIX}${inst.id}`;
      engine.registerAdditionalActionType(typeId, {
        label: hero.name,
        allowedCategories: ['creature', 'spell', 'attack', 'ability_activation', 'hero_effect_activation'],
        heroRestricted: true,
        isSecondActionGrant: true,
        sourceLabel: CARD_NAME,
        expiresAtTurnEnd: true,
      });
      engine.grantAdditionalAction(inst, typeId);
      // Die Instanz traegt den Grant — der Server darf sie nach dem
      // Resolve nicht entsorgen, sondern zont sie in die Ablage um
      // (`_spellKeepInstance`, v808).
      gs._spellKeepInstance = true;
      hero.buffs = hero.buffs || {};
      hero.buffs.second_action_grant = { appliedTurn: gs.turn };   // Badge-Schluessel aus _second-action-shared — engine-direkt-ok: Abzeichen (Anzeige), der Grant läuft über `registerAdditionalActionType`
      // KEIN `_preventPhaseAdvance` hier (S03-25): als ERSTE Karte der Action Phase ist das Spielen gratis — der Server
      // nimmt den Zaehler nur OHNE dieses Flag zurueck (sonst verbraeuchte die Karte die regulaere Aktion).
      engine._broadcastEvent('play_zone_animation', {
        type: 'weapon_unleashing', owner: ctx.cardHeroOwner ?? pi, heroIdx, zoneSlot: -1,   // Als Befund 29.9.: Brettseite des Wirkers
      });
      engine.log('weapon_unleashing', { player: ps.username, hero: hero.name, ability: abilityName });
      engine.sync();
    },

    // Der Zug Hand → Ablage nach dem Resolve ist KEIN Verlust des Grants:
    // die geteilten Hooks raeumen in `onCardLeaveZone` (self) den Helden-
    // Badge weg, sobald die tragende Instanz ihre Zone verlaesst — bei
    // einer Karte auf dem Brett richtig, hier falsch (Als Befund 6.9.:
    // Badge fehlte). Nur das Verlassen der ABLAGE (Loeschen, Rueckkehr
    // auf die Hand) zaehlt.
    onCardLeaveZone: async (ctx) => {
      if (ctx.leavingCard?.id !== ctx.card?.id) return;
      if (ctx.fromZone === 'hand') return;
      return secondActionHooks.onCardLeaveZone(ctx);
    },

    // Die Karten-Instanz wandert nach dem Resolve in die Ablage; die
    // Engine setzt dabei ihren heroIdx zurueck. Der Grant ist aber
    // helden-gebunden — den Pin nach dem Zonenwechsel wiederherstellen
    // (und den Badge, falls ein anderer Weg ihn geraeumt hat).
    onCardEnterZone: async (ctx) => {
      const inst = ctx.card;
      const engine = ctx._engine;
      if (!inst || !isSecondActionGrant(engine, inst)) return;
      const pinned = inst.counters?._unleashHero;
      if (Number.isInteger(pinned) && inst.heroIdx !== pinned) inst.heroIdx = pinned;
      if (Number.isInteger(pinned) && inst.counters?.additionalActionAvail > 0) {
        const hero = engine.gs.players[inst.counters?._grantSeite ?? inst.owner]?.heroes?.[pinned];
        if (hero?.name) { hero.buffs = hero.buffs || {}; hero.buffs.second_action_grant = hero.buffs.second_action_grant || { appliedTurn: engine.gs.turn }; }   // engine-direkt-ok: Abzeichen (Anzeige) nachziehen
      }
    },
  },

  cpuMeta: {
    cpuInstBonus(engine, inst) {
      return inst.counters?.additionalActionAvail ? 60 : 0;
    },
  },
};
