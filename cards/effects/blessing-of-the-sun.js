// ═══════════════════════════════════════════
//  CARD EFFECT: "Blessing of the Sun"
//  Spell (Support Magic Lv0, Reaction)
//
//  "Play this card immediately when 1 or more of your Abilities would be affected by an
//   opponent's card or effect. Negate any effects that card or effect would have on your Abilities."
//
//  Implementation
//  --------------
//  • Hand-Reaktion im Engine-Fenster `engine.blessingAbilitySchutz` (Muster Cosmic Malfunction): kein Kettenglied,
//    sondern ein eigenes Fenster an JEDER Stelle, an der eine Karte/ein Effekt des GEGNERS eine Ability des Spielers
//    betrifft — der zentrale Entfernungs-Weg `abilityEntfernungVerhindert` (Zerstören, Abwerfen, auf die Hand/ins Deck/
//    Löschstapel schicken: The Yeeting, Fire Bomb, Noble Mummy Guards, Rain of Death, Tengu Windstorm …) und das Negieren
//    der Aktivierung durch Cybug LADYBUG.
//  • Wie Defending the Gate gilt der Schutz für den EINEN Effekt: `gs._blessingSchild[pi]` negiert alle weiteren
//    Wirkungen derselben Karte auf Abilities des Spielers bis zum Ende der äußersten Auflösung (ohne neue Frage); wer
//    ablehnt, wird in dieser Auflösung nicht erneut gefragt.
//  • Kosten: Level 0 — der Zusatz „discard 1 card to use regardless of level" entfällt (Spielgestalter 6.12.2026).
//  • Bezahlt wird ganz normal: Karte von der Hand (oder Crestinas Vorrat) in die Ablage, Wisdom-Kosten, Gegenreaktion.
// ═══════════════════════════════════════════

const CARD_NAME = 'Blessing of the Sun';

module.exports = {
  setztTor: true,   // ihr Schutz gilt der Karte, auf die sie antwortet (`_rxRahmenAuf`)

  isAbilityShieldReaction: true,   // Marke für `engine.blessingAbilitySchutz`

  /** Auflösung: nur Bilder — die Negation selbst setzt das Engine-Fenster (`gs._blessingSchild`). */
  async abilityShieldResolve(engine, pi, quelle, info = {}) {
    if (info.owner != null && info.heroIdx != null && info.zoneSlot != null) {
      engine._broadcastEvent('play_zone_animation', {
        type: 'blessing_sun', owner: info.owner, heroIdx: info.heroIdx, zoneSlot: info.zoneSlot,
        ...(info.zoneType ? { zoneType: info.zoneType } : {}), duration: 900,
      });
      await engine._delay(700);
    }
    engine.log('blessing_of_the_sun_resolve', {
      player: engine.gs.players[pi]?.username, ability: info.abilityName || null, negated: quelle?.name || null,
    });
    engine.sync();
  },
};
