// ═══════════════════════════════════════════
//  CARD EFFECT: "Elixir of Rage"
//  Potion (Reaction) — PP MSRU
//
//  „Play this card immediately when a Hero takes damage during your opponent's turn. That Hero's Attack stat is permanently increased by the damage
//   it took. Additionally, that Hero's HP cannot drop below 1 through that damage."
//
//  ★ Umbau 15.12.2026 (Spielgestalter): früher eine Normal-Potion („Zusatzaktion mit Spiegel-Effekten", nie als Skript umgesetzt); jetzt eine REAKTION.
//
//  Verdrahtung: das SPÄTE Vor-Schaden-Fenster der Engine (`isPreDamageReaction`, ohne `preDamageEarly`): es öffnet erst, wenn der Treffer fertig berechnet ist
//  (Multiplikatoren, Schilde, Deckel, Smug Coin …) und sieht den ENDGÜLTIGEN Betrag. Zwei Schritte:
//   1. `preDamageResolve` — der Treffer darf den Helden nicht unter 1 LP bringen: `amountOverride = min(Betrag, LP − 1)` („kann nicht unter 1 sinken" — die Engine lässt
//      den Treffer samt Folgen landen, nur der Betrag ist gedeckelt). Das gilt auch gegen Schaden, der „cannot be reduced or negated" ist (Spielgestalter 1.1.2027); nur
//      der auf Monia Bot umgeleitete Schaden (`trueDamage` in `actionDealDamage`) schlägt durch.
//   2. `nachTreffer` (Engine-Vertrag: `preDamageResolve` liefert `{ nachTreffer: { karte } }`, `_actionDealDamageImpl` ruft nach dem HP-Abzug, vor den Nach-Schaden-Hooks, `script.nachTreffer(engine, target, { realDealt, amount, source, type })`;
//      lokal an diesem Treffer — keine Marke am Helden, nichts bleibt hängen, wenn der Treffer später negiert wird) — wird der Treffer tatsächlich angewendet, steigt der ATK des Helden DAUERHAFT (`engine.actionPermAtk`, gebucht in `hero.permAtkDelta`) um den
//      WIRKLICH erlittenen (gedeckelten) Schaden `realDealt`; spätere Senkungen (Gegner-Reaktionen, Champion) zählen so mit. Ein Held auf 10 LP, der 100 Schaden bekommt, behält
//      1 LP und gewinnt 9 ATK. Fällt der Held trotzdem (unaufhaltsamer Schaden), bekommt er nichts. Schaden 0 gibt 0 ATK.
//  Die Karte hört nur auf Schaden im ZUG DES GEGNERS (`gs.activePlayer !== pi`), aber auf JEDEN Hero, auch einen des Gegners (Fenster der Gegenseite, Spielgestalter 23.12.2026).
//
//  Animation: Ereignis `play_elixir_rage` (`{ owner, heroIdx, gain }`) → `public/app-fx-112.jsx` (Idle-Sprite blinkt dunkelrot, Wut-Zeichen „#" auf dem Sprite, Dampfwolken darüber).
//  `RAGE_MS` spiegelt `PP_FX112.RAGE_MS` des Clients.
// ═══════════════════════════════════════════

const CARD_NAME = 'Elixir of Rage';
const EVENT = 'play_elixir_rage';
const RAGE_MS = 1300;

module.exports = {
  isPotion: true,
  canActivate: () => false,
  activeIn: ['hand'],

  isPreDamageReaction: true,
  uselessVsUnstoppableDamage: false,   // senkt nichts: „HP cannot drop below 1" gilt auch gegen „cannot be reduced or negated" (Spielgestalter 1.1.2027)

  // „a Hero" — auch ein gegnerischer (Spielgestalter 23.12.2026): trifft es einen Hero, den der Spieler am Zug führt, fragt das Fenster der Gegenseite.
  isOppPreDamageReaction: true,
  oppPreDamageCondition: (gs, pi, engine, target, heroIdx, source, amount) => amount > 0 && target?.hp > 0 && gs.activePlayer !== pi,
  oppPreDamageResolve: (...a) => module.exports.preDamageResolve(...a),

  /** CPU: nie einem gegnerischen Hero Attack schenken; am eigenen gilt der normale Weg. */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || promptData?.type !== 'confirm' || (promptData?._gerryOriginalTitle || promptData?.title) !== CARD_NAME) return undefined;
    const ziel = promptData._preDamageContext?.targetOwner;
    return Number.isInteger(ziel) && Number.isInteger(engine._cpuPlayerIdx) && ziel !== engine._cpuPlayerIdx ? { confirmed: false } : undefined;
  },

  preDamageCondition(gs, pi, engine, target, heroIdx, source, amount /*, type, flags */) {
    if (!(amount > 0)) return false;
    if (!target || target.hp === undefined || !(target.hp > 0)) return false;
    // „during your opponent's turn"
    if (gs.activePlayer === pi) return false;
    // Kontrolle statt Seite (Styx 28.9.): `pi` kontrolliert den Helden schon; zur Sicherheit wie Cloud in a Bottle prüfen
    if (engine && engine.heroSideOf && engine._findHeroOwner) {
      const phys = engine._findHeroOwner(target);
      if (phys >= 0 && engine.heroSideOf(phys, target) !== pi) return false;
    }
    return true;
  },

  async preDamageResolve(engine, pi, target, heroIdx, source, amount /*, type */) {
    if (!target || !(target.hp > 0)) return {};
    engine.log('elixir_of_rage', { player: engine.gs.players[pi]?.username, hero: target.name, damage: amount });
    // `nachTreffer`: die Engine ruft `script.nachTreffer` auf, sobald DIESER Treffer angewendet wurde (lokal am Treffer — keine Marke, die hängenbleiben könnte)
    // `mindestHp`: Untergrenze beim HP-Abzug, keine Senkung des Betrags (Spectral Armor danach halbiert den vollen Schaden)
    return { nachTreffer: { karte: CARD_NAME, mindestHp: 1 } };
  },

  /** Der Treffer ist gelandet: ATK + tatsächlich erlittener Schaden, dauerhaft. */
  async nachTreffer(engine, hero, info) {
    if (!hero) return;
    const gain = Math.max(0, Math.round(info && info.realDealt != null ? info.realDealt : (info && info.amount) || 0));
    if (!(hero.hp > 0)) { engine.log('elixir_of_rage_fell', { hero: hero.name }); return; }   // unaufhaltsamer Schaden hat ihn doch erwischt: nichts
    const owner = engine._findHeroOwner(hero);
    if (owner < 0) return;
    const heroIdx = (engine.gs.players[owner].heroes || []).indexOf(hero);
    if (gain <= 0 || heroIdx < 0) { engine.log('elixir_of_rage_nothing', { hero: hero.name }); return; }
    engine.sync();   // die HP-Zahl steht, bevor die Wut ausbricht
    engine._broadcastEvent(EVENT, { owner, heroIdx, gain });
    await engine._delay(RAGE_MS * 0.55);
    engine.actionPermAtk(hero, owner, heroIdx, gain, CARD_NAME);
    engine.log('elixir_of_rage_atk', { hero: hero.name, gain });
    engine.sync();
    await engine._delay(RAGE_MS * 0.45);
  },
};
