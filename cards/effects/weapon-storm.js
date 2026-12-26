// ═══════════════════════════════════════════
//  CARD EFFECT: "Weapon Storm"
//  Attack (Normal, Lv2, Fighting)
//
//  „Choose any number of Artifacts equipped and Abilities attached to
//   the user and send them to the discard pile. Then, choose a target
//   and deal damage equal to 40/50/60 times the number of cards chosen
//   to it."
//
//  Als Ruling (6.9.): das Fighting-Level des Nutzers NACH dem Senden
//  bestimmt den Schaden je Karte — Lv1 40, Lv2 50, Lv3+ 60. Wer sein
//  gesamtes Fighting mitschickt, steht auf Lv0: dafuer gilt hier die
//  unterste Stufe (40), damit die Karte nicht ins Leere laeuft.
//  (Annahme, Al zur Bestaetigung vorgelegt.)
//
//  Bauform: Attack-Muster (`hooks.onPlay`, `ctx.cardHeroIdx` = user),
//  Brett-Schleife aus `_ability-cost-shared` (min 1, „any number"),
//  danach `ctx.promptDamageTarget` mit dem ausgerechneten Betrag.
//  Ohne sendbare Karte ist der Angriff nicht spielbar (`canPlayWithHero`).
// ═══════════════════════════════════════════

const { sendables, abilityCardCount, sendCardsLoop, cpuSendFallback } = require('./_ability-cost-shared');
const { hauptwurfMerken, folgetreffer } = require('./_second-target-shared');

const CARD_NAME = 'Weapon Storm';
const RATE = [40, 40, 50, 60];   // Index = Fighting-Level nach dem Senden (0..3+)

function fightingLevel(engine, pi, heroIdx) {
  // v805: inkl. Ability-Stapeln in Support Zones (Xal, Xalibur).
  return engine.effectiveSchoolLevelForCaster('Fighting', pi, heroIdx);
}
function rateFor(engine, pi, heroIdx) {
  return RATE[Math.max(0, Math.min(3, fightingLevel(engine, pi, heroIdx)))];
}

/** `seite` = Brettseite des Helden (übernommener Held: die Gegenseite). */
function hasSendable(engine, seite, heroIdx) {
  const { abilities, equips } = sendables(engine, seite, heroIdx);
  return abilityCardCount(abilities) + equips.length > 0;
}

module.exports = {
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Wenn du andere Schadenskarten unspielbar machst, müssen das Vial und Rockfall auch sein!"): die Karte richtet NUR Schaden an Zielen an (das Ablegen ist nur Kostenpunkt) —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'weapon_storm' }, impactMs: 260 },

  requiresTarget: true,

  // „the user" muss etwas zu schicken haben.
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return true;
    try { return hasSendable(engine, engine.heldSeiteFuer(pi, heroIdx), heroIdx); } catch { return true; }
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      const hero = ctx.attachedHero || ps?.heroes?.[heroIdx];   // v1364: geliehener Held (Love Shot, Charme) — physische Seite
      if (!hero?.name || hero.hp <= 0) return;
      const folge = folgetreffer(ctx);   // weiteres Ziel derselben Attack (Andras, Definitely not Andras): nichts wird erneut abgelegt
      if (!folge && !hasSendable(engine, ctx.cardHeroOwner ?? pi, heroIdx)) { gs._spellCancelled = true; return; }   // Als Befund 29.9.: Brettseite des Wirkers

      // 1) Senden — mindestens eine Karte, beliebig viele.
      const res = folge ? { sent: folge.sent || 0 } : await sendCardsLoop(engine, pi, heroIdx, {
        cardName: CARD_NAME, kinds: ['ability', 'equip'], min: 1, amount: 0, heroOwner: ctx.cardHeroOwner ?? pi,   // Als Befund 29.9.: Brettseite des Wirkers
        // Welle 13 (Q143, Al: „Ja, sollte abbrechbar sein"): wie Breaking Strike abbrechbar,
        // SOLANGE nichts abgelegt ist — die Karte loest dann nicht auf und bleibt auf der Hand.
        cancelAtZero: true,
        confirmLabel: '🌪️ Send',
        describe: (sent) => sent === 0
          ? `Click an Artifact equipped or an Ability attached to ${hero.name} to send it to the discard pile — each card adds ${rateFor(engine, pi, heroIdx)} damage.`
          : `Sent ${sent} — currently ${sent * rateFor(engine, pi, heroIdx)} damage (${rateFor(engine, pi, heroIdx)} per card at Fighting ${fightingLevel(engine, pi, heroIdx)}). Click the next card, or stop here.`,
      });
      if (res.aborted || res.sent === 0) { gs._spellCancelled = true; return; }   // Q143: Abbruch = nichts verbraucht
      if (!folge) hauptwurfMerken(gs, { sent: res.sent });

      // 2) Schaden nach dem Level NACH dem Senden.
      const rate = rateFor(engine, pi, heroIdx);
      const dmg = rate * res.sent;
      engine.log('weapon_storm', { player: ps.username, hero: hero.name, sent: res.sent, rate, damage: dmg });

      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'attack',
        baseDamage: dmg,
        title: CARD_NAME,
        description: `Deal ${dmg} damage (${res.sent} × ${rate}).`,
        confirmLabel: `🌪️ Storm! (${dmg})`,
        confirmClass: 'btn-danger',
        cancellable: false,   // pflichtwahl: die Karten sind schon abgeworfen
        condition: (t) => !(t.type === 'hero' && t.owner === (ctx.cardHeroOwner ?? pi) && t.heroIdx === heroIdx),   // Als Befund 29.9.: Brettseite des Angreifers
      });
      if (!target) return;
      const attackSource = { name: CARD_NAME, owner: pi, heroIdx, controller: pi, heroOwner: ctx.cardHeroOwner ?? pi };   // Als Befund 29.9.: Brettseite des Angreifers
      const finalDmg = await engine._fireAttackDeclare(attackSource, target, dmg);
      const impactSlot = target.type === 'hero' ? -1 : target.slotIdx;
      engine._broadcastEvent('play_zone_animation', {
        type: 'weapon_storm', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: impactSlot,
      });
      // Waffen-Barrage vom Nutzer zum Ziel (v805, Als Vorgabe: 10-20
      // Schwerter/Speere/Aexte als Strahl).
      engine._broadcastEvent('play_weapon_barrage', {
        sourceOwner: ctx.cardHeroOwner ?? pi, sourceHeroIdx: heroIdx,   // Brettseite: übernommener Hero wirft selbst
        targetOwner: target.owner, targetHeroIdx: target.heroIdx, targetZoneSlot: impactSlot,
        count: Math.min(20, Math.max(10, 8 + res.sent * 3)),
      });
      await engine._delay(1100);
      if (target.type === 'hero') {
        const th = gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (th && th.hp > 0) await engine.actionDealDamage(attackSource, th, finalDmg, 'attack');
      } else {
        const inst = target.cardInstance || engine.zielKreatur(target);
        if (inst) await engine.actionDealCreatureDamage(attackSource, inst, finalDmg, 'attack', { sourceOwner: pi, canBeNegated: true });
      }
      engine.sync();
    },
  },

  /**
   * CPU: Lernkanal zuerst (`_abilityCost` am Prompt); Rueckfall —
   * alle Equips und jede Fremdschul-Ability schicken, Fighting
   * behalten (jede gesendete Fighting kostet 10 je Karte am Satz).
   */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'effectTarget') return undefined;
    return cpuSendFallback(engine, promptData, {
      school: 'Fighting',
      wantMore: () => (promptData?.validTargets || []).some(t => t.type === 'equip' || t.cardName !== 'Fighting'),
    });
  },
};
