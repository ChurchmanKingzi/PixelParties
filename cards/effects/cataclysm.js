// ═══════════════════════════════════════════
//  CARD EFFECT: "Cataclysm"
//  Spell (Destruction Magic Lv3, Normal)
//
//  While ANY Area is in play (own OR opponent's),
//  this Spell's effective level becomes 0.
//
//  On cast: deal 100 destruction-spell damage to
//  EVERY target on the board (heroes + creatures,
//  both sides — including the caster's own side
//  per card text). Then send all Areas on the
//  board to their respective owners' discard
//  piles.
//
//  Animation: a giant orange-red burning meteor
//  crashes from the top-right of the screen into
//  the centre of the battlefield, then radiating
//  flame impacts on every target.
// ═══════════════════════════════════════════

const CARD_NAME = 'Cataclysm';
const DAMAGE    = 100;

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  // Negiert, bevor der Effekt lief: EIN Komet (nicht einer je Ziel — `impact` feuert je Ziel).
  async spellVisual(engine, info) {
    if (info.schonGezeigt?.zone?.has('cataclysm')) return;   // der Effekt hat sein Bild schon gespielt
    engine._broadcastEvent('play_zone_animation', {
      type: 'cataclysm', owner: info.heroOwner ?? info.owner ?? 0,
      heroIdx: Math.max(0, info.heroIdx ?? 0), zoneSlot: -1, duration: 3000,
    });
    await engine._delay(1560);
  },

  activeIn: ['hand'],

  /**
   * „While there is an Area in play, this Spell's level becomes 0": eine Eigenschaft der KARTE, nicht einer Handkopie — sie gilt in Hand, Deck und Ablage gleich
   * (Skeleton Priest, Friedhelm …). Vertrag `eigeneStufenSenkung` (CARD_API).
   */
  eigeneStufenSenkung(engine) {
    return (engine?.gs?.areaZones || []).some(z => (z || []).length > 0) ? 3 : 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs     = engine.gs;
      const pi     = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const cardDB = engine._getCardDB();

      // ── Collect every target on the board (both sides, all heroes + creatures) ──
      const heroTargets = [];
      const creatureTargets = [];
      for (let tpi = 0; tpi < engine.playerCount(); tpi++) {
        const tps = gs.players[tpi];
        if (!tps) continue;
        for (let hi = 0; hi < (tps.heroes || []).length; hi++) {
          const h = tps.heroes[hi];
          if (!h?.name || h.hp <= 0) continue;
          heroTargets.push({ owner: tpi, heroIdx: hi, hero: h });
        }
      }
      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'support') continue;
        if (inst.faceDown) continue;
        const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
        if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;   // „all targets": auch Puppets
        creatureTargets.push(inst);
      }

      // Animation (Komet) läuft VOR dem Reaktionsfenster (Als Befund 3.10.) und genau einmal:
      // wird der Zauber danach negiert, spielt die Engine ihn nicht noch einmal (`bilderGespielt`).
      const kometAnimation = async () => {
        engine._broadcastEvent('play_zone_animation', {
          type: 'cataclysm', owner: pi,
          heroIdx: Math.max(0, heroIdx), zoneSlot: -1,
          duration: 3000,   // KRITISCH: sonst hängt die Komponente nach 1000 ms ab (Einschlag bei 1300 ms)
        });
        // Der Komet braucht ~1,3 s bis zur Mitte, dann blüht die Explosion über das ganze Brett;
        // erst danach der Schaden, damit die Explosion ihn „austeilt".
        await engine._delay(1300);
        await engine._delay(260);
      };

      // ── Resolve damage — EIN Flaechenschlag (Prinzip: markieren → reagieren → wirken → Tode) ──
      // `dealDamageToTargets` markiert die Ziele (Immunitaeten inklusive), laesst die getroffenen
      // Ziele reagieren (Helden-Surprises und Hand-Reaktionen, VOR dem ersten Schaden; „is chosen by"-
      // Surprises wie Frost Rune bleiben zu — ein Flaechenschlag waehlt niemanden), trifft dann ALLE Ziele und wertet
      // erst danach die Tode aus (Helden-KOs aufgeschoben, Kreaturen in EINEM Stapel). Negiert eine
      // Reaktion den Zauber, faellt der Schaden an ALLEN Zielen weg — und die Areas bleiben liegen.
      let ziele = [
        ...heroTargets.map(ht => ({ type: 'hero', owner: ht.owner, heroIdx: ht.heroIdx })),
        ...creatureTargets.map(inst => ({ type: 'creature', inst })),
      ];
      // Ida („never hit more than 1 target with a Destruction Spell"): aus dem Flaechenschlag
      // wird ein Einzelschlag auf EIN gewaehltes Ziel (H02-heroes-05). Die Wahl oeffnet die
      // Reaktionsfenster selbst (wie `actionAoeHit` im Einzelmodus).
      const idaEinzel = !!ctx._engine.heroFlagsLive(ctx.cardHeroOwner ?? pi, heroIdx)?.forcesSingleTarget;
      if (idaEinzel) {
        const t = await ctx.promptDamageTarget({
          side: 'any', types: ['hero', 'creature'], damageType: 'destruction_spell', baseDamage: DAMAGE,
          title: CARD_NAME, description: `Deal ${DAMAGE} damage to a single target.`,
          confirmLabel: `💥 ${DAMAGE} Damage!`, confirmClass: 'btn-danger', cancellable: false,   // pflichtwahl: Idas Einzelziel-Wahl ist Pflicht, wie in `actionAoeHit`
        });
        if (!t) return;
        ziele = [t.type === 'hero' ? { type: 'hero', owner: t.owner, heroIdx: t.heroIdx } : { type: 'creature', inst: t.cardInstance }];
      }
      await kometAnimation();   // Komet VOR dem Reaktionsfenster
      let geschuetzt = null;   // Areas, die ein Guardian of Teocuilatl VOR dem Schaden rettet (danach waere er oft schon besiegt)
      const res = await engine.dealDamageToTargets(ctx.card, ziele, {
        vorTreffern: async () => {
          geschuetzt = await engine.areaSchutzVorab(ctx.card);
          return !(await engine.areasAbraeumenNegiert(CARD_NAME, pi, { vorab: geschuetzt }));   // Enhanced Guard Dog negiert die ganze Karte, auch den Schaden
        },
        damage: DAMAGE, damageType: 'destruction_spell', sourceName: CARD_NAME,
        istFlaeche: !idaEinzel, hitDelay: 0,
        ...(idaEinzel ? { surpriseCheck: false, postTargetCheck: false } : {}),
        bilderGespielt: true,   // der Komet ist schon gefallen — bei Negation kein zweiter
      });
      if (res?.cancelled) return;
      engine.sync();
      await engine._delay(300);

      // ── Wipe every Area on the board ──
      const removed = await engine.removeAllAreas(-2, CARD_NAME, { vorab: geschuetzt || new Set(), sourceOwner: pi, gefragt: !!geschuetzt });

      engine.log('cataclysm_resolved', {
        player: gs.players[pi]?.username,
        heroes: heroTargets.length,
        creatures: creatureTargets.length,
        areasRemoved: removed,
      });
      engine.sync();
    },
  },
};
