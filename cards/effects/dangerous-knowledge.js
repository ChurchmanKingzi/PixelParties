// ═══════════════════════════════════════════
//  CARD EFFECT: „Dangerous Knowledge"
//  Spell / NORMAL (Decay Magic + Support Magic, Lv 1, PP ART, Banned)
//
//  „Choose an undefeated Hero your opponent controls with a different name from all
//   Heroes you control (including defeated ones). The user gains that
//   Hero's effects in addition to its own for the rest of the game. A
//   Hero's effects can only be gained once per game with this effect.
//   This counts as an additional Action."
//
//  BAUART
//  ──────
//  • ★ KEINE REACTION MEHR (Als Vorgabe 12.9., UX): staendige
//    Reaktionsfenster nerven. Die Karte ist jetzt ein NORMALER Zauber
//    mit `inherentAction: true` — „This counts as an additional
//    Action" — und laeuft ueber `onPlay` statt ueber das Kettenfenster.
//    Der Subtyp in cards.json wechselte dafuer von Reaction auf Normal.
//
//  • „The user" ist der wirkende Held: bei einem normal gespielten
//    Zauber schlicht `ctx.cardHeroIdx`.
//
//  • ★ „gains that Hero's unique effect IN ADDITION to its own":
//    dieselbe Zusage wie bei Initiation Ritual, und deshalb derselbe
//    Weg — eine Instanz der fremden Heldenkarte mit
//    `counters.treatAsEquip = true` und `isActiveIn = () => true`:
//      – aktivierbare Heldeneffekte holt `getActiveHeroEffects` ueber
//        den Equip-Zweig ab,
//      – passive Hooks feuern, weil die Instanz in jeder Zone aktiv ist
//        (ohne den Override fiele ein Heldenskript mit
//        `activeIn: ['hero']` aus der Support Zone heraus — der Befund
//        vom 28.8. zu Initiation Ritual).
//    UNTERSCHIED: die Instanz bekommt KEINEN Zonenplatz
//    (`zoneSlot: -1`, und `supportZones` wird nicht angefasst). Sie
//    belegt also nichts, ist nicht anklickbar, taucht in keiner
//    Zielliste auf (jeder Sammler filtert auf Kreaturen oder laeuft
//    ueber die Zonen-Arrays) — und kann damit auch nicht zerstoert
//    werden. „For the rest of the game" heisst genau das.
//
//  • „with a different name from all Heroes you control (including
//    defeated ones)": verglichen wird ueber `baseCardName` (v876), also
//    ohne Farbvarianten-Anhaengsel. Besiegte eigene Helden zaehlen mit,
//    der Text sagt es ausdruecklich.
//
//  • „only once per game with this effect": Register am Spielerzustand
//    (`ps._dangerousKnowledgeGained`). Je Spieler eigenes Register —
//    „this effect" ist der Effekt DIESES Spielers.
//
//  • Ein Held ohne Effekttext hat nichts zu verschenken und wird
//    gar nicht erst angeboten.
// ═══════════════════════════════════════════

const { baseCardName } = require('./_hooks');

const CARD_NAME = 'Dangerous Knowledge';
const { bestesWissen } = require('./_helden-wissen');

/** Namen aller eigenen Helden — besiegte eingeschlossen. */
function eigeneHeldennamen(engine, pi) {
  // Kontrolle statt Seite (Styx 28.9.) — „all Heroes you control"
  const raus = new Set();
  for (const { hero: h } of engine.heroesControlledBy(pi)) {
    if (h?.name) raus.add(baseCardName(h.name));
  }
  return raus;
}

/** Hat dieser Held ueberhaupt einen Effekt zu verschenken? */
function hatEffekt(engine, name) {
  // Der Kartentext entscheidet: viele Heldeneffekte sind reine Engine-Verträge (Mithuru, Luna, Fern …) oder werden bei der Karte abgefragt, die sie betrifft (Asriel, Megu).
  return !!engine._getCardDB()[name]?.effect?.trim();
}

/** Waehlbare Gegnerhelden. */
function kandidaten(engine, pi) {
  const oi = engine.opponentOf(pi);
  const eigene = eigeneHeldennamen(engine, pi);
  const schon = engine.gs.players[pi]?._dangerousKnowledgeGained;
  const out = [];
  // Kontrolle statt Seite (Styx 28.9.) — „a Hero your opponent controls"
  for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(oi)) {
    if (!hero?.name || hero.hp <= 0) continue;             // „an undefeated Hero your opponent controls" (Spielgestalter 23.12.2026)
    const basis = baseCardName(hero.name);
    if (eigene.has(basis)) continue;                       // „different name"
    if (schon?.has(basis)) continue;                       // einmal je Partie
    if (!hatEffekt(engine, hero.name)) continue;
    // W16g (S01-17): Erste-Runden-Immunitaet — „Choose a Hero your opponent controls“ waehlt aus; geschuetzte Helden sind kein Ziel
    // (wie Compulsory Body Swap). Ohne waehlbaren Held ist die Karte nicht spielbar.
    // (Erste-Runden-Immunitaet: Spielgestalter-Entscheidung 16.11.2026 — waehlbar, die Wahl verpufft.)
    out.push({ id: `hero-${physOwner}-${hi}`, type: 'hero', owner: physOwner, heroIdx: hi, cardName: hero.name });
  }
  return out;
}

/** CPU: ab hier lohnt sich der Effekt (die Karte selbst, meist noch eine für Wisdom). */
const WISSEN_AB = 34;
/** CPU: welcher eigene Hero kann sie wirken und hat am meisten davon? */
function nutzer(engine, pi) {
  const cd = engine._getCardDB()[CARD_NAME];
  const l = (engine.gs.players[pi]?.heroes || []).map((h, i) => ({ i, h })).filter(({ h, i }) => { try { return h?.name && h.hp > 0 && engine.heroMeetsLevelReq(pi, i, cd); } catch { return false; } });
  return l.map(({ i }) => ({ i, w: bestesWissen(engine, pi, i)?.w ?? -1 })).sort((a, b) => b.w - a.w)[0]?.i ?? -1;
}
function wissenLohnt(engine, pi, heroIdx) {
  return (bestesWissen(engine, pi, heroIdx)?.w ?? 0) >= WISSEN_AB && nutzer(engine, pi) === heroIdx;
}

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: trifft nur die Gegnerseite. Der Erste-Runden-Schutz des Gegners sperrt die Karte NICHT mehr (aktivierbar, die Wirkung verpufft) — die Markierung dient nur noch der CPU (`engine.nutzlosErsteRunde`: sie aktiviert sie nicht gegen den Geschuetzten).
  blockedByFirstTurnProtection: true,
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'gold_sparkle' }, impactMs: 260,
  },

  // Blinded (Spielgestalter-Entscheidung 16.11.2026): Zielwahl-Karte, aber die Wahl eines GEGNERISCHEN Ziels ist Pflicht („Choose a Hero your opponent controls …") — ein geblendeter Held darf nur eigene Ziele waehlen,
  // also ist sie unter Blinded nicht spielbar (Vertrag `blindedEigeneZiele`, `engine.blindedAttackSpellGesperrt`).
  requiresTarget: true,
  blindedEigeneZiele: false,

  // Ohne waehlbaren Gegnerhelden ist die Karte gar nicht erst spielbar
  // (der Client graut sie aus) — besser als ein Zauber, der ins Leere
  // laeuft und sich selbst abbrechen muss.
  spellPlayCondition: (gs, pi, engine) => (engine ? kandidaten(engine, pi).length > 0 : true),
  // ^ Tor fuer Blinded — siehe `_hooks.js`.

  /** „The user gains …": wirkt eine Creature (Wolflesia …), ist es der Hero ihrer Spalte — besiegt gewinnt er nichts. */
  canPlayWithHero: (gs, pi, heroIdx, cardData, engine) => (gs.players[engine ? engine.heldSeiteFuer(pi, heroIdx) : pi]?.heroes?.[heroIdx]?.hp || 0) > 0,

  // „This counts as an additional Action." — die Karte verbraucht die
  // Zug-Aktion nicht (Vorbild: Aligning Goals).
  inherentAction: true,

  // CPU (Spielgestalter 28.12.2026: „lohnt sich für viele gegnerische Heroes … SEHR case-by-case"): `_helden-wissen.js` bewertet jeden gegnerischen Hero für den Nutzer.
  // Lohnt keiner die Karte (und den Wisdom-Abwurf), bleibt sie auf der Hand; ein anderer eigener Hero, der mehr davon hätte und sie wirken kann, geht vor.
  cpuMeta: {
    forcePlay(engine, pi, heroIdx) { return wissenLohnt(engine, pi, heroIdx) ? 12 : 0; },
  },
  cpuPlayVeto(engine, pi, heroIdx) { return !wissenLohnt(engine, pi, heroIdx); },
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'effectTarget' || promptData?.config?.title !== CARD_NAME) return undefined;
    const pi = promptData.playerIdx ?? engine._cpuPlayerIdx, ziele = promptData.validTargets || [];
    const best = bestesWissen(engine, pi, nutzer(engine, pi), ziele.filter(t => !engine.heldWirkungWuerdeAbprallen(t.owner, t.heroIdx, { sourceOwner: pi, source: CARD_NAME })));
    return best ? [best.t.id] : (ziele[0] ? [ziele[0].id] : undefined);
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return false;

      // „The user" — der wirkende Held.
      const heroIdx = ctx.cardHeroIdx;
      const user = heroIdx >= 0 ? (ctx.attachedHero || gs.players[ctx.cardHeroOwner ?? pi]?.heroes?.[heroIdx]) : null;   // Als Befund 29.9.: Brettseite des Wirkers
      if (!user?.name || user.hp <= 0) { gs._spellCancelled = true; return false; }

      const ziele = kandidaten(engine, pi);
      if (ziele.length === 0) { gs._spellCancelled = true; return false; }

      // W16g (S01-17): auch EIN Kandidat geht durch `promptEffectTarget` — die Abkuerzung „einziger Kandidat wird automatisch
      // gewaehlt“ umging die zentralen Zielschutz-Pruefungen (Erstrunden-Gate, Wahlschutz, „is chosen“-Fenster).
      let ziel = ziele[0];
      if (ziele.length >= 1) {
        const pick = await engine.promptEffectTarget(pi, ziele, {
          title: CARD_NAME,
          description: `${user.name} permanently gains the chosen Hero's effects in addition to its own.`,
          confirmLabel: '📖 Learn it!',
          confirmClass: 'btn-info',
          cancellable: true,
          exclusiveTypes: true,
          maxPerType: { hero: 1 },
          maxTotal: 1,
          trefferWahl: true, zweitListe: () => kandidaten(engine, pi),
        });
        // ★ ABBRUCH EINES ZAUBERS: `gs._spellCancelled` SETZEN (v981,
        // Als Befund 12.9. — dieselbe Fehlerklasse wie beim Difficulty
        // Lever). Nur dieses Flag laesst den Spielweg die Karte auf die
        // Hand zuruecklegen; ohne es gilt der Zauber als aufgeloest und
        // wandert in die Ablage. Die ctx-Helfer (`promptDamageTarget`,
        // `promptMultiTarget`) setzen es selbst — wer den ROHEN
        // `promptEffectTarget` oder `promptGeneric` benutzt, muss es
        // von Hand tun.
        if (!pick || pick.length === 0) { gs._spellCancelled = true; return false; }
        ziel = ziele.find(t => t.id === pick[0]);
        if (!ziel) { gs._spellCancelled = true; return false; }
      }

      // Der gewählte Hero ist „affected" (Entscheidungen 143, 240, 253): Energy Aura, Anti Magic, Resistance … an ihm negieren die Wahl, der Nutzer lernt nichts
      if (await engine.heroNonDamageEffectBlocked(ziel.owner, ziel.heroIdx, 'chosen', { sourceOwner: pi, source: CARD_NAME })) {
        engine.log('dangerous_knowledge_blocked', { player: ps.username, hero: ziel.cardName });
        engine.sync();
        return true;
      }
      await engine._meldeGegnerWirkung(gs.players[ziel.owner]?.heroes?.[ziel.heroIdx], pi, CARD_NAME);

      // Anti Magic, Energy Aura, Resistance … schützen den Hero auch vor eigenen Spells (Spielgestalter 24.12.2026): der Nutzer lernt nichts, „once per game" bleibt für diesen Hero frei
      if (await engine.heroNonDamageEffectBlocked(ctx.cardHeroOwner ?? pi, heroIdx, 'gain_effect', { sourceOwner: pi, source: CARD_NAME })) {
        engine.log('dangerous_knowledge_blocked', { player: ps.username, hero: user.name });
        engine.sync();
        return true;
      }

      // ── Das Wissen anhaengen ────────────────────────────────────────
      // Instanz OHNE Zonenplatz: sie belegt nichts, ist unsichtbar und
      // unzerstoerbar — aber `getActiveHeroEffects` (Equip-Zweig) und der
      // Hook-Verteiler finden sie.
      // ★★ v1186: zentraler Weg statt Handarbeit. `grantHeroEffect`
      // baut genau diese Traegerinstanz (Support, zoneSlot -1,
      // `treatAsEquip` + `_gainedEffectOnly`, `isActiveIn`) UND traegt
      // den Namen in `hero.gainedEffectNames` ein. Das ist derselbe
      // Eintrag, den der Tooltip schon liest — nur ist er jetzt auch
      // die Quelle fuer `heroScriptOf`. Dadurch wirken ab v1186 auch
      // die VERTRAEGE des kopierten Helden (Flags wie Lunas
      // `firewallModifiers`), nicht mehr nur seine Hooks.
      const wissen = engine.grantHeroEffect(ctx.cardHeroOwner ?? pi, heroIdx, ziel.cardName,   // Als Befund 29.9.: Brettseite des Wirkers
        { grund: 'dangerousKnowledge' });
      if (!wissen) return false;          // schon gelernt oder eigener Name
      await engine.finishGainedHeroEffects(ctx.cardHeroOwner ?? pi, heroIdx);   // Als Befund 29.9.: Brettseite des Wirkers

      if (!ps._dangerousKnowledgeGained) ps._dangerousKnowledgeGained = new Set();
      ps._dangerousKnowledgeGained.add(baseCardName(ziel.cardName));

      // ★ SICHTBAR MACHEN (v981, Als Vorgabe 12.9.): die Wissens-Instanz
      // liegt ohne Zonenplatz und ist auf dem Brett unsichtbar — der
      // Tooltip des Helden muss deshalb sagen, wessen Effekte er
      // mittraegt. Die Liste haengt am HELDEN und wird mitsynchronisiert;
      // der Client zeigt die Namen ganz oben und die vollen Texte im
      // vorhandenen „Inherited Effects"-Block.
      engine._broadcastEvent('play_zone_animation', {
        type: 'gold_sparkle', owner: ctx.cardHeroOwner ?? pi, heroIdx, zoneSlot: -1,   // Als Befund 29.9.: Brettseite des Wirkers
      });
      engine.log('dangerous_knowledge', {
        player: ps.username, hero: user.name, learned: ziel.cardName,
      });
      await engine.runHooks('onCardEnterZone', {
        enteringCard: wissen, toZone: 'support', toHeroIdx: heroIdx,
        _skipReactionCheck: true,
      });
      engine.sync();
      return true;
    },
  },
};
