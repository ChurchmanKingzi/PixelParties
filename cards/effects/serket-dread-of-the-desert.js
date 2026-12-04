'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Serket, Dread of the Desert"
//  Hero — 450 HP / 100 ATK (Cannibalism + Terror)
//
//  „Whenever you sacrifice 1 or more targets you control, put that many Prey Counters onto this Hero. If you sacrifice a Hero, place 2 additional Prey Counters
//   onto this Hero. You may once per turn choose a target and deal damage equal to 20 times the number of Prey Counters on this Hero to it."
//
//  ── PASSIV: BEUTEMARKER ─────────────────────────────────────────────────
//  Zähler roh auf dem Helden (`hero._preyCounters`, Muster Waflav/Logan; die Client-Anzeige und der Zähler-Klang lesen das Feld `…Counters`).
//  • Kreaturen-Opfer (`onCreatureSacrificed`, JEDES Opfer einzeln — auch die einer gebündelten Kostenzahlung, denn „that many" = je Ziel ein Marker):
//    +1. Nur Ziele, die der Spieler kontrolliert UND selbst opfert (ein fremdes Opfer, `auchGegner`, zählt nicht). Eine Kreatur, die als Held zählt
//    (White Sacrificial Bull, `zaehltAlsHeld`), ist zugleich ein Helden-Opfer: +1 +2.
//  • Helden-Opfer (`onHeroSacrificed`, Divine Gift of Sacrifice, Teocuilatl, Pharaoh …): +1 +2 = 3. Ein Tod durch HP-Kosten ist kein Opfer (feuert nicht).
//  • Mehrere Serkets: jede legt die Marker auf sich selbst. Ein gefrorener/betäubter/negierter Serket ruht (kein Marker). Opfert sich Serket selbst, ist er
//    tot und sammelt nichts mehr.
//  • Die Marker bleiben liegen (der Text nennt kein Entfernen) — der Schaden wiederholt sich jeden Zug und wächst mit jedem Opfer.
//
//  ── AKTIV: STICH ────────────────────────────────────────────────────────
//  Heldeneffekt, einmal pro Zug (Engine-HOPT, `false` bei Abbruch → kein Verbrauch): Held ODER Kreatur, jede Seite („a target"), 20 × Marker Schaden, Schadensart
//  „hero" (Heldeneffekt, Ruling Al: öffnet Reaktions-/Zielschutz-Fenster wie jeder Heldeneffekt). Ohne Marker nicht aktivierbar. Bild: der Schwanz peitscht von Serket
//  zum Ziel (`serket_stich`, app-fx-78).
// ═══════════════════════════════════════════

const CARD_NAME = 'Serket, Dread of the Desert';
const FELD = '_preyCounters';
const SCHADEN_JE_MARKER = 20;
const EXTRA_FUER_HELD = 2;
const STICH_MS = 900;
const TREFFER_MS = 440;   // der Stachel schlägt ein (deckt sich mit `serket_stich`)

function marker(hero) { return (hero && typeof hero[FELD] === 'number') ? hero[FELD] : 0; }
function setzeMarker(hero, n) {
  const k = Math.max(0, Math.floor(n || 0));
  if (k === 0) delete hero[FELD]; else hero[FELD] = k;
}

/** Der Serket, dem dieser Hook gehört (lebend, nicht ruhend) — sonst `null`. */
function eigenerSerket(ctx) {
  const engine = ctx._engine, gs = engine?.gs;
  const pi = ctx.cardController ?? ctx.cardOwner;
  const feld = ctx.cardHeroOwner ?? ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  const hero = ctx.attachedHero ?? gs?.players?.[feld]?.heroes?.[heroIdx];
  if (!hero?.name || hero.name !== CARD_NAME || hero.hp <= 0) return null;
  if (engine.isHeroPassiveDormant?.(feld, heroIdx)) return null;
  return { engine, pi, feld, heroIdx, hero };
}

function gutschreiben(s, n, ursache) {
  if (n <= 0) return;
  setzeMarker(s.hero, marker(s.hero) + n);
  s.engine.log('serket_prey', { player: s.engine.gs.players[s.pi]?.username, hero: CARD_NAME, heroIdx: s.heroIdx, added: n, counters: marker(s.hero), cause: ursache });
  s.engine.sync();
}

module.exports = {
  activeIn: ['hero'],
  heroEffect: true,

  hooks: {
    onCreatureSacrificed: async (ctx) => {
      const s = eigenerSerket(ctx);
      if (!s) return;
      const c = ctx.creature;
      if (!c) return;
      if ((c.controller ?? c.owner) !== s.pi) return;                 // „targets YOU control"
      const opferer = ctx.source?.owner ?? ctx.source?.controller;
      if (opferer != null && opferer !== s.pi) return;                // „whenever YOU sacrifice"
      const alsHeld = !!s.engine.zaehltAlsHeld?.(c);
      gutschreiben(s, 1 + (alsHeld ? EXTRA_FUER_HELD : 0), alsHeld ? 'creature_as_hero' : 'creature');
    },

    onHeroSacrificed: async (ctx) => {
      const s = eigenerSerket(ctx);
      if (!s) return;                                                 // war Serket selbst das Opfer, ist er tot
      const opferer = ctx.source?.owner ?? ctx.source?.controller;
      if (opferer != null && opferer !== s.pi) return;
      const kontrolle = ctx.hero ? s.engine.heroSideOf?.(ctx.heroOwner, ctx.hero) : null;
      if (kontrolle != null && kontrolle !== s.pi) return;            // „a Hero you control"
      if (opferer == null && kontrolle == null) return;
      gutschreiben(s, 1 + EXTRA_FUER_HELD, 'hero');
    },
  },

  canActivateHeroEffect(ctx) {
    const hero = ctx.attachedHero ?? ctx._engine.gs.players[ctx.cardHeroOwner ?? ctx.cardOwner]?.heroes?.[ctx.cardHeroIdx];
    return !!hero?.name && hero.hp > 0 && marker(hero) > 0;
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine, gs = engine.gs;
    const pi = ctx.cardOwner;
    const feld = ctx.cardHeroOwner ?? pi;
    const heroIdx = ctx.cardHeroIdx;
    const hero = ctx.attachedHero ?? gs.players[feld]?.heroes?.[heroIdx];
    if (!hero?.name || hero.hp <= 0 || marker(hero) <= 0) return false;

    const schaden = marker(hero) * SCHADEN_JE_MARKER;
    const ziel = await ctx.promptDamageTarget({
      side: 'any',
      types: ['hero', 'creature'],
      damageType: 'hero',
      baseDamage: schaden,
      title: CARD_NAME,
      source: CARD_NAME,
      description: `Choose a target and deal ${schaden} damage to it (${marker(hero)} Prey Counter${marker(hero) === 1 ? '' : 's'} × ${SCHADEN_JE_MARKER}).`,
      confirmLabel: `🦂 Sting! (${schaden})`,
      confirmClass: 'btn-danger',
      cancellable: true,
      maxTotal: 1,
    });
    if (!ziel) return false;                                          // Abbruch: das Einmal-pro-Zug bleibt unverbraucht

    // Die Zahl kann sich zwischen Anzeige und Wahl nicht ändern (keine Zwischenfenster), wird aber nach der Wahl frisch gelesen.
    const dmg = marker(hero) * SCHADEN_JE_MARKER;
    const zoneSlot = ziel.type === 'hero' ? -1 : (ziel.slotIdx ?? -1);
    engine._broadcastEvent('play_zone_animation', {
      type: 'serket_stich', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot, duration: STICH_MS,
      von: { owner: feld, heroIdx, zoneSlot: -1, zoneType: 'hero' },
    });
    await engine._delay(TREFFER_MS);

    const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx, heroOwner: feld, cardType: 'Hero' };
    if (ziel.type === 'hero') {
      const th = gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
      if (th?.name && th.hp > 0) await ctx.dealDamage(th, dmg, 'hero');
    } else {
      const inst = ziel.cardInstance
        || engine.findCards({ controller: ziel.owner, zone: 'support', heroIdx: ziel.heroIdx }).find(c => c.zoneSlot === ziel.slotIdx);
      if (inst) await engine.actionDealCreatureDamage(quelle, inst, dmg, 'hero', { sourceOwner: pi, canBeNegated: true });
    }
    engine.log('serket_sting', { player: gs.players[pi]?.username, target: ziel.cardName, damage: dmg, counters: marker(hero) });
    engine.sync();
    await engine._delay(Math.max(0, STICH_MS - TREFFER_MS));
    return true;
  },

  // CPU: der Stich ist reiner Schaden — die Zielwahl macht die allgemeine CPU-Logik (sie nimmt bei abbrechbaren Schadenswahlen das beste Feindziel).
  cpuMeta: {
    // Gesammelte Marker sind gespeicherter Schaden (20 je Marker, jeden Zug); der Bewerter kennt das Feld nicht von allein.
    cpuInstBonus(engine, inst, ownerIdx) {
      const hero = engine?.gs?.players?.[ownerIdx]?.heroes?.[inst?.heroIdx];
      if (!hero || hero.name !== CARD_NAME) return 0;
      return Math.min(20, marker(hero) * 2);
    },
  },
};
