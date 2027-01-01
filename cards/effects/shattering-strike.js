// ═══════════════════════════════════════════
//  CARD EFFECT: "Shattering Strike"
//  Attack (Normal, Lv2, Fighting)
//
//  „Choose a Creature your opponent controls and deal damage equal to
//   the attacker's Attack stat to it. If that damage defeats the
//   Creature, choose another Creature your opponent controls and deal
//   the same damage to it, if possible. If that damage defeats that
//   target, this effect occurs again."
//
//  • Betrag = ATK-Stat des Nutzers (`hero.atk`, inkl. Fighting-Boni —
//    „Attack stat", nicht „base ATK" wie bei Strong Ox Headbutt).
//  • Erster Treffer: normales Angriffs-Targeting (`ctx.promptDamageTarget`,
//    Seite 'enemy', nur Kreaturen) und `_fireAttackDeclare` — Glass
//    Sword & Co. duerfen den Betrag aendern. DIESER Betrag ist „the
//    same damage" fuer alle Folgetreffer.
//  • Kette: wird die Kreatur besiegt (Instanz nicht mehr in der Support
//    Zone), naechste gegnerische Kreatur waehlen und denselben Betrag
//    zufuegen — solange sie besiegt wird und es noch eine gibt. Die
//    Folgetreffer sind kein neuer Angriff (kein Declare, kein Surprise-
//    Fenster mehr), nur Schaden ueber `actionDealCreatureDamage`.
//  • Animation `shattering_strike`: kleinerer Hammer als Magic Hammer,
//    mit aufwirbelnder Erde (braune Brocken + Staubring), eigener Klang.
// ═══════════════════════════════════════════

const CARD_NAME = 'Shattering Strike';

function oppCreatureTargets(engine, pi) {
  const oppIdx = engine.opponentOf(pi);
  return engine.getCreatureTargets(oppIdx).filter(t => t.cardInstance && t.cardInstance.zone === 'support');
}

async function smash(engine, attackSource, target, amount) {
  const inst = target.cardInstance || engine.zielKreatur(target);
  if (!inst) return false;
  engine._broadcastEvent('play_zone_animation', {
    type: 'shattering_strike', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: target.slotIdx,
  });
  await engine._delay(520);
  if (inst.zone !== 'support') return false;   // schon vorher gefallen (Bomb Arrow im Pfeilfenster): nicht durch DIESEN Schaden besiegt
  const koStand = engine.koStand(inst);
  await engine.actionDealCreatureDamage(attackSource, inst, amount, 'attack', { sourceOwner: attackSource.owner, canBeNegated: true });
  await engine._delay(300);
  return engine.besiegtSeit(inst, koStand);   // nur wirklich BESIEGT — auf die Hand gerettet (Chasing the Legend) zählt nicht
}

module.exports = {
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Am besten gleich die Karten ganz sperren statt den Schaden fizzeln zu lassen"): die Karte richtet NUR Schaden an Zielen des Gegners an —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'shattering_strike' }, impactMs: 260 },

  // v856 (Als Befund): ohne eine gegnerische Creature ist die Karte
  // wirkungslos — der Kartentext verlangt sie als Ziel. Der Vertrag
  // wird zentral ausgewertet (`hasRequiredTargetKind` in _engine.js):
  // Handkarte grau UND Server-Riegel.
  /** Niehts Bonus-Attack gegen „the same target": nur eine Creature des Gegners. */
  gegenZielMoeglich: (engine, { pi, ziel }) => ziel.type !== 'hero' && engine.zielSeite(ziel) !== pi,

  requiresTargetKind: 'oppCreature',

  requiresTarget: true,

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      const hero = ctx.attachedHero || ps?.heroes?.[heroIdx];   // v1364: geliehener Held (Love Shot, Charme) — physische Seite
      if (!hero?.name || hero.hp <= 0) return;
      if (!engine.gegnerMit(pi, () => oppCreatureTargets(engine, pi).length > 0)) { gs._spellCancelled = true; return; }
      const atk = hero.atk || 0;

      const target = await ctx.promptDamageTarget({
        side: 'enemy',
        types: ['creature'],
        damageType: 'attack',
        baseDamage: atk,
        title: CARD_NAME,
        description: `Choose an opponent's Creature — deal ${atk} damage (your Attack stat). If that defeats it, strike another one with the same damage.`,
        confirmLabel: `🔨 Shatter! (${atk})`,
        confirmClass: 'btn-danger',
        cancellable: true,
      });
      if (!target) return;
      const attackSource = { name: CARD_NAME, owner: pi, heroIdx, controller: pi, heroOwner: ctx.cardHeroOwner ?? pi };   // Als Befund 29.9.: Brettseite des Angreifers
      const amount = await engine._fireAttackDeclare(attackSource, target, () => hero.atk || 0);

      let hits = 0, defeats = 0;
      let defeated = await smash(engine, attackSource, target, amount);
      hits++;
      const struck = new Set([(target.cardInstance || engine.zielKreatur(target))?.id]);   // Instanzen, nicht Zonen: wer neu in die Zone der Besiegten kommt, ist eine ANDERE Creature
      const nurEinZiel = !!engine.heroFlagsLive(ctx.cardHeroOwner ?? pi, heroIdx)?.singleTargetAttack;   // Toras: „can never hit more than 1 target with an Attack" (wie Ricochet)
      while (defeated && !nurEinZiel) {
        defeats++;
        let rest = oppCreatureTargets(engine, pi).filter(t => !struck.has(t.cardInstance.id));
        engine.markiereEinzelzielSperre(rest, pi);   // Rook of Kings [B]: nach dem ersten Treffer kein weiteres Ziel
        rest = rest.filter(t => !t.ineligible);
        const anzeige = engine.estimateDamage(pi, heroIdx, amount, 'attack', { isSingleTarget: true, heroOwner: ctx.cardHeroOwner ?? pi });   // mit Boni wie Warhorse, wie im ersten Fenster
        if (rest.length === 0) break;                          // „if possible"
        let next = rest[0];
        if (rest.length > 1) {
          const wahl = await engine.promptEffectTarget(pi, rest, {
            title: CARD_NAME,
            description: `The Creature was defeated! Choose another opponent's Creature to deal ${anzeige} damage to.`,
            confirmLabel: `🔨 Shatter again! (${anzeige})`,
            confirmClass: 'btn-danger',
            cancellable: false,   // pflichtwahl: der erste Schlag ist schon gefallen
            maxTotal: 1,
          });
          const id = Array.isArray(wahl) ? wahl[0] : wahl;
          next = rest.find(t => t.id === id) || next;
        }
        struck.add(next.cardInstance.id);
        engine.log('shattering_strike_chain', { player: ps.username, hero: hero.name, target: next.cardName, damage: amount });
        defeated = await smash(engine, attackSource, next, amount);
        hits++;
      }
      engine.log('shattering_strike_done', { player: ps.username, hero: hero.name, hits, defeats: defeated ? defeats + 1 : defeats, damage: amount });
      engine.sync();
    },
  },
};
