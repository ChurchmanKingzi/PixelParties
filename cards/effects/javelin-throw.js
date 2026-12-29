// ═══════════════════════════════════════════
//  CARD EFFECT: "Javelin Throw"
//  Artifact (Normal, Cost 4)
//
//  „Choose a Hero you control that can use an Action this turn. Choose
//   an Artifact equipped to that Hero and send it to the discard pile.
//   Then, choose a target your opponent controls and inflict damage
//   equal to your chosen Hero's Base Attack to it. This is treated as
//   an Attack. You can only play 1 "Javelin Throw" per turn."
//
//  ── Als Ruling (29.8.) ────────────────────────────────────────
//  „that can use an Action this turn": besiegte, eingefrorene,
//  gestunnte oder sonst an Aktionen gehinderte Helden sind KEINE
//  legalen Ziele — Engine-Gate `isHeroIncapacitated` (tot, Frozen,
//  Stunned, Bound, hart negiert; Weakening-Crystal-Negation zaehlt
//  nicht, die laesst Aktionen zu). Ebenso Helden ohne ausgeruestetes
//  Artefakt. Ein Held, der seine Aktion diese Runde schon VERBRAUCHT
//  hat, ist nicht „gehindert" und bleibt waehlbar (Annahme, an Al
//  gemeldet).
//
//  ── Ablauf ────────────────────────────────────────────────────
//  1. Ziel-Artefakt-Fluss: `getValidTargets` bietet die eigenen Helden
//     an, die beides erfuellen. Der Spieler waehlt EINEN Helden.
//  2. `resolve`: Artefakt-Wahl unter den Equips dieses Helden
//     (`promptEffectTarget`, eigene Seite, Typ equip; bei genau einem
//     Equip automatisch). Das Equip geht ueber `actionMoveCard` in den
//     Discard — Abraeumen der Ausruestung (Flying-Island-Zonen etc.)
//     kommt von dort.
//  3. Schaden: `promptDamageTarget` (Gegnerseite, Held oder Kreatur,
//     damageType 'attack') aus dem Kontext der Handkarte — Untargetable,
//     Reaktionsfenster fuer Angriffe, Spectral Armor & Co. greifen
//     generisch. Hoehe = `hero.baseAtk` (GEDRUCKTER Angriff, keine
//     Buffs). Quelle traegt `heroIdx` des gewaehlten Helden, damit
//     `_fireAttackDeclare` „when this Hero attacks"-Lauscher zieht —
//     „treated as an Attack". Kein `usesHeroAtk` (Quick-Attack-Muster:
//     Formel ist baseAtk, nicht atk).
//  4. OPT: `canActivate` sperrt ab der ersten Kopie je Runde
//     (`claimHOPT` beim Auflösen, NACH der Zielwahl — Abbruch kostet
//     nichts; `{ aborted: true }` gibt die Karte zurueck).
//
//  Auftritt: Speerwurf als Projektil vom Helden zum Ziel (SVG-Speer,
//  Spitze in Flugrichtung, Klang `elem_wind`), Einschlag `explosion`.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const { istAngelegtesArtefakt } = require('./_equip-shared');
const CARD_NAME = 'Javelin Throw';
const HOPT_KEY = 'javelin-throw';

function hoptUsed(engine, pi) {
  return engine.gs.hoptUsed?.[`${HOPT_KEY}:${pi}`] === engine.gs.turn;
}

/** Ausgeruestete Artefakte (keine Artifact Creatures) unter einem Helden. */
function equippedArtifacts(engine, pi, heroIdx) {
  const db = engine._getCardDB();
  return engine.cardInstances.filter(inst => {
    if (inst.zone !== 'support' || inst.faceDown) return false;
    if ((inst.controller ?? inst.owner) !== pi || inst.heroIdx !== heroIdx) return false;
    if (inst.counters?.treatAsEquip) return istAngelegtesArtefakt(engine, inst);   // als Artifact angelegter Hero (???, the Shapeshifter, Initiation Ritual)
    const cd = engine.getEffectiveCardData?.(inst) || db[inst.name];
    return !!cd && hasCardType(cd, 'Artifact') && (!hasCardType(cd, 'Creature') || !!inst.counters?._moanaCreature);   // von Tempeste Moana erweckte Artifacts bleiben ausgerüstet
  });
}

/** Helden, die „can use an Action this turn" UND ein Equip tragen.
 *  Kontrolle statt Seite (Styx 28.9.): „a Hero you control" — liefert
 *  `{ physOwner, heroIdx }`; Zonen/Equips liegen bei `physOwner`. */
function eligibleHeroes(engine, pi) {
  const out = [];
  for (const { physOwner, heroIdx: hi } of engine.heroesControlledBy(pi)) {
    if (engine.isHeroIncapacitated(physOwner, hi)) continue;
    // „a Hero you control that can use an Action this turn": dieselben Aktionssperren wie beim Spielen einer Handkarte (Treasure Hunter's Backpack, Difficulty Lever, Overflowing Chalice, Bound …)
    if (engine.heldAktionGesperrt(pi, physOwner, hi) || !engine.canHeroPerformAction(physOwner, hi)) continue;
    // W32a (Al, 22.10.2026): der Wurf ist ein Attack DES HELDEN — Frozen/Stunned/Webbed/Negated/Attack-Sperren blocken (`heroKannAngreifen`, wie `validateActionPlay`).
    if (!engine.heroKannAngreifen(physOwner, hi, pi, { blindedName: CARD_NAME })) continue;   // Blinded (Spielgestalter-Entscheidung 16.11.2026): ein geblendeter Werfer scheidet aus (nur Gegnerziele)
    if (equippedArtifacts(engine, physOwner, hi).length === 0) continue;
    out.push({ physOwner, heroIdx: hi });
  }
  return out;
}

function heroTargets(engine, pi) {
  return eligibleHeroes(engine, pi).map(({ physOwner, heroIdx: hi }) => ({
    id: `hero-${physOwner}-${hi}`, type: 'hero', owner: physOwner, heroIdx: hi,
    cardName: engine.gs.players[physOwner].heroes[hi].name,
  }));
}

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: wird die gespielte Karte in der Kette NEGIERT, läuft ihr `resolve` nie — das „1 pro Zug"-Limit ist trotzdem verbraucht (Engine: `_noteFizzledPlay`).
  onFizzledPlay: ({ engine, pi }) => { engine.claimHOPT(HOPT_KEY, pi); },

  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Am besten gleich die Karten ganz sperren statt den Schaden fizzeln zu lassen"): die Karte richtet NUR Schaden an Zielen des Gegners an —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  // W27a (Al, 21.10.2026): „treated as an Attack" — Leser der Quellstufe (Glass Wall, Test Flight, Escape Device, Stealth, Jetpack) fragen `_heldenEffektStufe`.
  // W32a (Al, 22.10.2026): „Sie nehmen trotzdem das Fighting-Level": die Quellstufe ist das FIGHTING-LEVEL des gewählten Helden (nicht mehr fix 0).
  treatedAsAttack: { ability: 'Fighting' },
  isTargetingArtifact: true,
  requiresTarget: true,
  animationType: 'none',

  canActivate(gs, pi, engine) {
    const eng = engine || gs._engineRef;
    if (!eng) return false;
    if (hoptUsed(eng, pi)) return false;
    return eligibleHeroes(eng, pi).length > 0;
  },
  getValidTargets(gs, pi, engine) {
    const eng = engine || gs._engineRef;
    if (!eng || hoptUsed(eng, pi)) return [];
    return heroTargets(eng, pi);
  },
  targetingConfig: {
    description: 'Choose a Hero you control that can use an Action this turn and has an Artifact equipped. It throws one of its Artifacts: discard it and deal damage equal to the Hero\'s Base Attack to a target your opponent controls.',
    confirmLabel: '↑ Throw!',
    confirmClass: 'btn-danger',
    cancellable: true,
    exclusiveTypes: true,
    maxPerType: { hero: 1 },
  },
  validateSelection: (selectedIds) => !!selectedIds && selectedIds.length === 1,

  // W40a (Al, 22.10.2026, Punkt 3): `wdh` = Wiederholung durch Idej Sword - Kunagi („perform that Attack again"): derselbe Held wirft erneut — „ein weiteres Equip müsste entfernt werden"
  // (Kosten fallen erneut an: ein weiteres ausgerüstetes Artefakt geht in die Ablage; hat der Held keins mehr, findet die Wiederholung nicht statt). Die Einmal-pro-Zug-Sperre
  // (`hoptUsed`/`claimHOPT`) wird weder geprüft noch erneut gesetzt; das Ziel wird neu gewählt (nur Gegnerziele, `gs._kunagiWdh`).
  async resolve(engine, pi, selectedIds, validTargets, wdh) {
    if (!selectedIds || selectedIds.length === 0) return { aborted: true };
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps || (!wdh && hoptUsed(engine, pi))) return { aborted: true };
    const sel = validTargets.find(t => t.id === selectedIds[0]);
    if (!sel || sel.type !== 'hero') return { aborted: true };
    const hi = sel.heroIdx;
    const heroOwner = sel.owner ?? pi;   // physische Seite des Helden
    const hero = gs.players[heroOwner]?.heroes?.[hi];
    if (!hero?.name || engine.isHeroIncapacitated(heroOwner, hi) || !engine.heroKannAngreifen(heroOwner, hi, pi, { blindedName: CARD_NAME })) return { aborted: true };   // W32a: nicht angriffsfähig → blockiert
    if (engine.heroSideOf(heroOwner, hero) !== pi) return { aborted: true };

    // ── Artefakt waehlen ──────────────────────────────────────────
    const equips = equippedArtifacts(engine, heroOwner, hi);
    if (equips.length === 0) return { aborted: true };
    let thrown = equips[0];
    if (equips.length > 1) {
      const equipTargets = require('./_equip-stack-shared').gruppiereZiele(equips.map(inst => ({
        id: `equip-${heroOwner}-${hi}-${inst.zoneSlot}`, type: 'equip',
        owner: heroOwner, heroIdx: hi, slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst,
      })));
      const picked = await engine.promptEffectTarget(pi, equipTargets, {
        maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
        title: CARD_NAME,
        description: `Choose an Artifact equipped to ${hero.name} to throw (it goes to the discard pile).`,
        confirmLabel: '↑ Throw this!',
        confirmClass: 'btn-danger',
        cancellable: true,
        previewCardName: CARD_NAME,
      });
      if (!picked || picked.length === 0) return { aborted: true };
      const hit = equipTargets.find(t => t.id === picked[0]);
      if (!hit) return { aborted: true };
      thrown = hit.cardInstance;
    }

    // ── Wurfziel waehlen (VOR dem Abwerfen: Abbruch kostet nichts) ──
    const damage = Math.max(0, hero.baseAtk || 0);
    const handVorhanden = engine.cardInstances.find(c => c.zone === 'hand' && c.owner === pi && c.name === CARD_NAME);
    const handInst = handVorhanden || engine._trackCard(CARD_NAME, pi, 'hand');
    const ctx = engine._createContext(handInst, {});
    // „This is treated as an Attack": die Reaktionen (Invisibility Cloak,
    // Spectral Armor, …) sehen als Quelle den WERFENDEN HELDEN, nicht die
    // Handkarte (die hat keinen heroIdx — der Cloak brach daran ab, v620).
    const attackSource = { name: CARD_NAME, owner: pi, heroIdx: hi, controller: pi };
    // Uebernommener Held: physische Seite wie beim Charme-Angriff.
    if (heroOwner !== pi) attackSource.heroOwner = heroOwner;
    delete gs._spellNegatedByEffect; delete gs._zielNegiertDurchSchutz;   // W36a: auch die Negation durch Schutz-/Redirect-Fenster zaehlt als Negierung
    let target;
    try {
      target = await ctx.promptDamageTarget({
        side: 'enemy',
        types: ['hero', 'creature'],
        damageType: 'attack',
        baseDamage: damage,
        attackerSourceOverride: attackSource,
        vorschauOhne: thrown.id,   // liegt beim Treffer schon in der Ablage
        title: CARD_NAME,
        description: `${hero.name} hurls ${thrown.name}! Choose a target your opponent controls — ${damage} damage (${hero.name}'s Base Attack). This is treated as an Attack.`,
        confirmLabel: `↑ ${damage} Damage!`,
        confirmClass: 'btn-danger',
        cancellable: true,
      });
    } finally { if (wdh && !handVorhanden) engine._untrackCard(handInst.id); }   // W40a: Hilfsinstanz der Wiederholung (die Karte liegt längst in der Ablage) — kein Geisterzustand

    // Negiert (Invisibility Cloak): die Karte IST gespielt — Wurf-Artefakt
    // weg (Textreihenfolge: erst abwerfen, dann Ziel), OPT verbraucht,
    // kein Schaden. Nur ein echter Abbruch gibt die Karte zurueck.
    const negated = !target && (!!gs._spellNegatedByEffect || !!gs._zielNegiertDurchSchutz);
    delete gs._spellNegatedByEffect; delete gs._zielNegiertDurchSchutz;
    if (!target && !negated) return { aborted: true };

    // ── Ab hier ist die Karte gespielt ─────────────────────────────
    if (!wdh && !engine.claimHOPT(HOPT_KEY, pi)) return { aborted: true };

    // Artefakt in den Discard (Ausruestungs-Abbau ueber den Engine-Weg).
    const thrownName = thrown.name;
    await engine.actionMoveCard(thrown, 'discard', -1, -1, { source: CARD_NAME });
    if (negated) {
      engine.log('javelin_throw', {
        player: ps.username, hero: hero.name, artifact: thrownName, negated: true,
      });
      // R-12 (Al 26.10.): ein im Zielfenster negierter Wurf zählt als gespielte Attack des Helden (W36a, wie Broghan & Co.) — auch bei der Kunagi-Wiederholung.
      await engine.zaehleAlsArt('attack', { pi, heroIdx: hi, heroOwner, name: CARD_NAME });
      engine.sync();
      return true;
    }
    engine.log('javelin_throw', {
      player: ps.username, hero: hero.name, artifact: thrownName,
      target: target.cardName, damage,
    });

    // Speerwurf vom Helden zum Ziel.
    const tgtSlot = target.type === 'hero' ? undefined : target.slotIdx;
    engine._broadcastEvent('play_projectile_animation', {
      sourceOwner: heroOwner, sourceHeroIdx: hi,
      targetOwner: target.owner, targetHeroIdx: target.heroIdx,
      targetZoneSlot: tgtSlot,
      // v614: eigene SVG-Form `javelin` (langer, duenner Schaft mit
      // schmaler Blattspitze; zeigt nativ nach Osten, deshalb KEIN
      // baseAngle). Klang: Wind statt Standard-`projectile`.
      projectileShape: 'javelin', duration: 380, noTrail: true, sfx: 'elem_wind',
    });
    await engine._delay(330); // v615: schnellerer Wurf (550 → 380 ms Flug)
    engine._broadcastEvent('play_zone_animation', {
      type: 'explosion', owner: target.owner,
      heroIdx: target.heroIdx, zoneSlot: target.type === 'hero' ? -1 : target.slotIdx,
    });
    await engine._delay(120);

    // Typ 'attack', Quelle mit heroIdx → Attack-Declare-Lauscher,
    // Angriffsmodifikatoren.
    // W32a (Al, 22.10.2026): der Wurf zählt als Attack des Helden — Attack-Reaktionen (Magic Topaz, Arrows …) über die virtuelle Attack-Kette.
    await engine.alsAttackKette({ name: CARD_NAME, pi, heroIdx: hi, heroOwner, ziele: [target], wiederhole: () => module.exports.resolve(engine, pi, selectedIds, validTargets, true), resolve: async () => {
    if (target.type === 'hero') {
      const tgtHero = gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (tgtHero && tgtHero.hp > 0) await engine.actionDealDamage(attackSource, tgtHero, damage, 'attack');
    } else if (target.cardInstance) {
      await engine.actionDealCreatureDamage(attackSource, target.cardInstance, damage, 'attack',
        { sourceOwner: pi, canBeNegated: true });
    }
    return true;
    } });
    engine.sync();
    return true;
  },
};
