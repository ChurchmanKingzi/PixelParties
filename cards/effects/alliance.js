// ═══════════════════════════════════════════
//  CARD EFFECT: "Alliance"
//  Attack (Fighting Lv0, Subtyp Attachment)
//
//  „Attach this card to the user and choose a Hero your opponent
//   controls. That Hero and the user cannot choose each other as
//   targets of Attacks and Spells, except Support Magic Spells, while
//   there are other possible targets on the board. If all other Heroes
//   you control cannot be chosen or damaged by an Attack or Spell,
//   ignore this effect. At the end of your turn, you may send this card
//   attached to a Hero you control to the discard pile."
//
//  ── VERWANDT MIT STEALTH ──────────────────────────────────────────
//  Beide sind Zielverbote mit Anti-Sperr-Klausel. Stealth haengt am
//  ZIEL (die Ability liegt beim geschuetzten Helden) und kommt deshalb
//  mit dem Vertrag `blocksTargeting` aus. Alliance regelt eine
//  BEZIEHUNG zwischen zwei Helden und verbietet die Wahl in BEIDE
//  Richtungen — auch die des eigenen Nutzers auf den Verbuendeten, wo
//  die Karte gar nicht liegt. Dafuer gibt es seit v870 den zweiten
//  Vertrag `blocksTargetingAnywhere`: die Engine fragt ihn auf jeder
//  getrackten Karte, die ihn fuehrt, unabhaengig davon, wo sie liegt.
//
//  ── DIE DREI SCHRANKEN ────────────────────────────────────────────
//  1) Nur Attacks und Spells. Kreaturen-, Artefakt- und Heldeneffekte
//     bleiben frei, und Support-Magic-Spells sind ausdruecklich
//     ausgenommen (auch halbe: `hasSpellSchool` liest beide Felder).
//  2) „while there are other possible targets on the board" — gibt es
//     kein anderes waehlbares Ziel, faellt das Verbot weg. Gezaehlt
//     werden HELDEN UND CREATURES beider Seiten, denn der Text sagt
//     „targets", nicht „Heroes".
//  3) „If all other Heroes you control cannot be chosen or damaged"
//     — die Anti-Sperr-Klausel des NUTZERS: hat er keinen weiteren
//     Helden, der von dieser Quelle gewaehlt werden koennte, gilt das
//     Verbot gar nicht. Sonst koennte man sich hinter der Allianz
//     verstecken.
//
//  ── ANZEIGE (Als Vorgabe) ─────────────────────────────────────────
//  Der Server veroeffentlicht die Verbindung als `allianceLinks`; der
//  Client haengt daran zwei Dinge: das Abzeichen „Allied with <Held>"
//  am verbuendeten GEGNER-Helden und die Hervorhebung BEIDER Helden,
//  solange der Zeiger auf der Alliance-Karte steht — auch wenn einer
//  der beiden inzwischen besiegt ist.
//
//  ── BILD & KLANG (Als Fix Al 28.10.) ──────────────────────────────
//  Nach der Wahl des Verbündeten läuft `alliance_pact` (Client `ANIM_REGISTRY`, Pixelart, Klang in `ZONE_ANIM_SFX`): ein verdrilltes blau-rotes Seil verbindet
//  Nutzer und Verbündeten, in der Mitte rollt sich ein Pergament aus, ein Band zieht sich zu, ein goldenes Siegel stempelt auf (~760 ms) — beide Heldenkarten blinken
//  golden. Vorher gab es nur ein stummes `gold_sparkle`.
//
//  ── ABWURF ────────────────────────────────────────────────────────
//  „At the end of your turn, you may send this card … to the discard
//   pile." — Rueckfrage am eigenen Zugende, freiwillig.
// ═══════════════════════════════════════════

const { hasCardType, hasSpellSchool } = require('./_hooks');
const { attachmentHostsFor, attachToHero, nutzerHatPlatz } = require('./_attachment-shared');
const { opponentOfGs } = require('./_opp');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Alliance';
const INNEN = '_allianceInnen';   // Rückfrage nach den ÜBRIGEN Helden des Nutzers (nie die Anti-Sperr-Klausel in der Anti-Sperr-Klausel)
const PACT_MS = 1700;          // Länge des Bildes `alliance_pact` (Client: ENDE)
const PACT_STEMPEL_MS = 860;   // bis zum Siegel-Stempel (Client: STEMPEL 760 ms + 100 ms Einbau-Versatz)

/** Die Verbindung dieser Instanz: { owner, heroIdx } des Verbuendeten. */
function verbuendeter(inst) {
  const c = inst?.counters || {};
  if (c.allyOwner == null || c.allyHeroIdx == null) return null;
  return { owner: c.allyOwner, heroIdx: c.allyHeroIdx };
}

/** Deckt das Verbot diese Quelle ab? Attacks/Spells, aber kein Support. */
function quelleBetroffen(info) {
  const cd = info.sourceData;
  if (cd && (hasCardType(cd, 'Attack') || hasCardType(cd, 'Spell'))) {
    if (hasSpellSchool(cd, 'Support Magic')) return false;   // ausdruecklich ausgenommen
    return true;
  }
  // W29a (Al, 21.10.2026: „Alliance und Dive Down schützen ausdrücklich auch vor Effekten, die als Attacks/Spells *zählen*"): Heldeneffekte und Gegenstandseffekte,
  // die als Attack/Spell gelten (Broghan & Co., Alice, Crusader's, Bamboo Staff, Javelin Throw, Sword in a Bottle, Sacrificial Dagger, der Treffer von Infected Greatmaw),
  // tragen keine Attack-/Spell-Karte als Quelle; `info.treatedAsLevel` (Engine: `heroBlocksTargeting`/`_heldenEffektStufe`) ist ihr Kennzeichen, wie bei Flooding.
  if (info.treatedAsLevel != null) {
    const ts = /_spell$|^spell$/.test(String(info.damageType || '')) ? loadCardEffect(info.cardName)?.treatedAsSpell : null;
    if (ts && /Support Magic/.test(String(ts.school || ''))) return false;   // als Support-Magic-Spell geltend: ausgenommen
    return true;
  }
  return false;
}

/**
 * „while there are other possible targets on the board" — gemeint sind
 * die LEGALEN Ziele DIESER Quelle (Als Klarstellung 11.9.): trifft die
 * Attack oder der Spell nur Helden, sind Creatures keine Alternative,
 * und der letzte verbleibende Held muss waehlbar bleiben, egal wie
 * viele Creatures herumstehen.
 *
 * Die Liste kommt seit v871 als `info.allTargets` aus dem Zielfilter —
 * also genau das, was die Engine fuer diese Karte zusammengestellt hat.
 * Der Brett-Scan darunter ist nur der Rueckfall fuer Aufrufer, die die
 * Liste (noch) nicht mitgeben; er zaehlt dann Helden UND Creatures, wie
 * es der Kartentext im allgemeinen Fall meint.
 */
function andereZieleVorhanden(engine, a, b, info) {
  const istEinerDerBeiden = (owner, hi) =>
    (owner === a.owner && hi === a.heroIdx) || (owner === b.owner && hi === b.heroIdx);

  if (Array.isArray(info?.allTargets)) {
    for (const t of info.allTargets) {
      if (t?.ineligible) continue;                       // schon anderweitig gesperrt
      if (t?.type === 'hero') {
        if (istEinerDerBeiden(t.owner, t.heroIdx)) continue;
        return true;
      }
      return true;   // Creature, Slot, Handkarte — irgendein anderes Ziel
    }
    return false;
  }

  const gs = engine.gs;
  for (let pi = 0; pi < engine.playerCount(); pi++) {
    const ps = gs.players[pi];
    for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
      const h = ps.heroes[hi];
      if (!h?.name || h.hp <= 0) continue;
      if (istEinerDerBeiden(pi, hi)) continue;
      return true;
    }
  }
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if (engine.istTarget(inst)) return true;
  }
  return false;
}

/**
 * Anti-Sperr-Klausel: hat der NUTZER noch einen anderen Helden, den
 * diese Quelle waehlen koennte? Wenn nicht, gilt das Verbot nicht.
 */
function nutzerHatAndereWaehlbare(engine, nutzer, info) {
  // Kontrolle statt Seite (Styx 28.9.): „other Heroes you control"
  const nutzerHeld = engine.gs.players[nutzer.owner]?.heroes?.[nutzer.heroIdx];
  const kontrolleur = engine.heroSideOf(nutzer.owner, nutzerHeld);
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(kontrolleur)) {
    if (physOwner === nutzer.owner && hi === nutzer.heroIdx) continue;
    if (!h?.name || h.hp <= 0) continue;
    if (h.statuses?.untargetable || h.statuses?.invisible) continue;
    if (h.buffs?.damage_immune) continue;
    // Auch ein Held, den eine andere Karte gegen DIESE Quelle sperrt (Stealth, Jetpack, Stealthy Pursuit, eine zweite Alliance …), „cannot be chosen“.
    if (engine.heroBlocksTargeting(physOwner, hi, { ...info, [INNEN]: true, _weich: true })) continue;
    return true;
  }
  return false;
}

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: trifft nur die Gegnerseite. Der Erste-Runden-Schutz des Gegners sperrt die Karte NICHT mehr (aktivierbar, die Wirkung verpufft) — die Markierung dient nur noch der CPU (`engine.nutzlosErsteRunde`: sie aktiviert sie nicht gegen den Geschuetzten).
  blockedByFirstTurnProtection: true,
  // Blinded (Spielgestalter-Entscheidung 16.11.2026): Zielwahl-Karte — ein geblendeter Held darf nur EIGENE Ziele waehlen (Picker-Filter der Engine); spielbar, wenn es einen legalen eigenen Kandidaten gibt. Hier: „choose a Hero your opponent controls".
  requiresTarget: true,
  // Die Wahl eines Gegnerhelden ist Pflicht → unter Blinded nie spielbar (Vertrag `blindedEigeneZiele`, `engine.blindedAttackSpellGesperrt`).
  blindedEigeneZiele: false,

  // Als Ruling (Al 28.10.): diese Attack richtet nie Schaden an — Schadens-Pfeile und Magic Topaz sind an ihr nicht ankettbar (`_arrows-shared`: `arrowTriggerCondition`).
  dealsNoAttackDamage: true,

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'gold_sparkle' }, impactMs: 260,
  },

  // ★ v1112: dieselbe Luecke wie bei den status-setzenden Anhaengseln
  // (Als Vorgabe 15.9.) — im Puzzle laeuft kein `onPlay`, der Buff
  // wuerde fehlen. `attachmentBuff` sagt dem Puzzle-Aufbau, was
  // dazugehoert.
  attachmentBuff: 'alliance',

  /** Nieht, the Blitz Blade („against the same target"): Verbündeter kann nur ein gegnerischer Hero werden. */
  gegenZielMoeglich: (engine, { pi, ziel }) => ziel.type === 'hero' && engine.heroSideOf(ziel.owner, engine.gs.players[ziel.owner]?.heroes?.[ziel.heroIdx]) === engine.opponentOf(pi),

  activeIn: ['hand', 'support'],

  /** Zonen fuer das Ziehen (siehe CARD_API, „Gezogene Zone gewinnt"). */
  attachmentHosts(gs, pi, engine) { return attachmentHostsFor(gs, pi, engine, { anhaengsel: CARD_NAME, nutzer: true }); },

  /** „the user": nur ein Hero, der selbst eine freie Support Zone hat. */
  canPlayWithHero: nutzerHatPlatz(CARD_NAME),

  spellPlayCondition(gs, playerIdx, engine) {
    if (!engine) return true;
    if (attachmentHostsFor(gs, playerIdx, engine, { anhaengsel: CARD_NAME, nutzer: true }).length === 0) return false;
    // Es muss einen waehlbaren gegnerischen Helden geben.
    const oi = opponentOfGs(gs, playerIdx);
    // (Erste-Runden-Schutz: Spielgestalter-Entscheidung 16.11.2026 — waehlbar, die Wahl verpufft.)
    // Kontrolle statt Seite (Styx 28.9.)
    return engine.heroesControlledBy(oi).some(({ hero: h }) => h?.name && h.hp > 0);
  },

  /**
   * ★ Der zweite Zielvertrag (v870). Gefragt wird diese Instanz fuer
   * JEDES Ziel — sie entscheidet selbst, ob die Beziehung passt.
   */
  blocksTargetingAnywhere(gs, engine, info, inst) {
    if (info._truthSeeingEye || info.ignoreUntargetable) return false;
    if (inst.zone !== 'support') return false;
    const ally = verbuendeter(inst);
    if (!ally) return false;
    // Styx 28.9.: Nutzer und Verbuendeter sind SPALTEN (Brettseite +
    // Index). Die Karte an einem uebernommenen Helden liegt auf dessen
    // Brettseite; `controller` waere dort der Uebernehmer.
    const nutzer = { owner: engine.physicalSide(inst), heroIdx: inst.heroIdx };
    if (!quelleBetroffen(info)) return false;

    // Brettseite des waehlenden Helden: `chooserIdx` ist der Spieler; wirkt
    // er ueber einen geliehenen Helden, nennt `gs._wirkerSeite` die Spalte.
    const w = gs._wirkerSeite;
    const waehlerSeite = info.chooserHeroOwner != null ? info.chooserHeroOwner   // W29a: Held der Quelle (übernommen: physische Seite)
      : (w && w.pi === info.chooserIdx && w.heroIdx === info.chooserHeroIdx)
      ? w.heroOwner : info.chooserIdx;

    // Betrifft die Wahl genau dieses Paar — in einer der beiden
    // Richtungen?
    const zielIstNutzer = info.heroOwner === nutzer.owner && info.heroIdx === nutzer.heroIdx;
    const zielIstAlly   = info.heroOwner === ally.owner   && info.heroIdx === ally.heroIdx;
    const waehlerIstNutzer = waehlerSeite === nutzer.owner && info.chooserHeroIdx === nutzer.heroIdx;
    const waehlerIstAlly   = waehlerSeite === ally.owner   && info.chooserHeroIdx === ally.heroIdx;
    const paar = (zielIstNutzer && waehlerIstAlly) || (zielIstAlly && waehlerIstNutzer);
    if (!paar) return false;
    if (info[INNEN]) return true;   // Frage einer anderen Alliance: zwei Verbote sehen einander als gesperrt → keines sperrt (wie zwei Stealth-Helden)

    if (!andereZieleVorhanden(engine, nutzer, ally, info)) return false;   // Schranke 2
    if (!nutzerHatAndereWaehlbare(engine, nutzer, info)) return false;     // Schranke 3
    return true;
  },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand' || ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;

      // „Attach this card to the user" — nur der Wirker-Held.
      const res = await attachToHero(ctx, CARD_NAME, {
        preferCaster: true, nutzer: true, heroFilter: (h, hi, side) => hi === ctx.cardHeroIdx && side === (ctx.cardHeroOwner ?? ctx.cardOwner),   // Als Vorgabe 29.9.: Seite des Nutzers
        description: 'Attach Alliance to the Hero that used it.',
        confirmLabel: '🤝 Attach!',   // Als Fix (Al 28.10.): kein `gold_sparkle` mehr beim Anhängen — das Bündnis-Bild (`alliance_pact`) läuft nach der Wahl des Verbündeten
      });
      if (!res) return;
      const { inst } = res;
      if (inst.zone !== 'support') return;   // beim Anlegen schon wieder entfernt (Cybug RHINOCEROS …)
      // Spielgestalter 24.12.2026: hat Cybug LOCUST das Anlegen auf seinen Hero umgeleitet, wählt dessen Kontrolleur den Partner neu — unter den Heroes SEINES Gegners.
      const host = { owner: engine.physicalSide(inst), heroIdx: inst.heroIdx };
      const waehler = engine.kontrolleurVonHeld(host.owner, host.heroIdx);

      // „choose a Hero your opponent controls"
      // Kontrolle statt Seite (Styx 28.9.) — IDs bleiben physisch.
      const kandidaten = [];
      for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(engine.opponentOf(waehler))) {
        if (!h?.name || h.hp <= 0) continue;
        kandidaten.push({ id: `hero-${physOwner}-${hi}`, type: 'hero', owner: physOwner, heroIdx: hi, cardName: h.name });
      }
      if (kandidaten.length === 0) return;

      let wahl = null;
      const fest = waehler === pi && gs._forcedDamageTarget?.type === 'hero' ? kandidaten.find(k => k.owner === gs._forcedDamageTarget.owner && k.heroIdx === gs._forcedDamageTarget.heroIdx) : null;
      if (fest) { wahl = fest; delete gs._forcedDamageTarget; }   // Niehts Bonus-Attack: dasselbe Ziel
      else {   // auch bei nur einem Kandidaten eine Wahl: „chosen/targeted by an Attack" (Frost Rune, Cool Tech Jetpack …) darf antworten
        const ids = await engine.promptEffectTarget(waehler, kandidaten, {
          maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
          title: CARD_NAME,
          description: "Choose the opponent's Hero to ally with. You two cannot choose each other with Attacks or non-Support Spells.",
          confirmLabel: '🤝 Ally',
          cancellable: false,   // pflichtwahl: „choose a Hero your opponent controls" — die Karte liegt schon an ihrem Wirt
          trefferWahl: true,   // der gewählte Hero ist das Ziel dieser Attack (Entscheidung 140)
          sourceCard: ctx.card,
        });
        if (gs._spellNegatedByEffect) {   // die Attack wurde in der Zielwahl negiert: kein Bündnis, die Karte geht in die Ablage
          if (inst.zone === 'support') await engine.actionDestroyCard({ name: CARD_NAME, owner: pi, controller: pi }, inst);
          engine.sync();
          return;
        }
        if (inst.zone !== 'support') return;
        wahl = kandidaten.find(k => k.id === ids?.[0]) || kandidaten[0];
      }

      inst.counters.allyOwner = wahl.owner;
      inst.counters.allyHeroIdx = wahl.heroIdx;
      // Anzeige-Spiegel (Abzeichen + Hover-Hervorhebung, siehe Kopf).
      inst.counters.buffs = inst.counters.buffs || {};
      inst.counters.buffs.alliance = { with: wahl.cardName };   // engine-direkt-ok: Anzeige-Spiegel an der eigenen Karte

      engine.log('alliance_formed', {
        player: gs.players[waehler]?.username,
        user: gs.players[host.owner]?.heroes?.[host.heroIdx]?.name,
        ally: wahl.cardName, allyOwner: gs.players[wahl.owner]?.username,
      });
      // ★ Als Fix (Al 28.10.: „sehr unscheinbare Animation und noch keinen Sound"): Bündnisvertrag (`alliance_pact`, Pixelart + Klang `ZONE_ANIM_SFX`) vom Nutzer zum Verbündeten —
      // blau-rotes Seil, Pergament mit Band, Siegel-Stempel bei ~760 ms (Client). Das Abzeichen „Allied with …" erscheint erst, wenn das Siegel aufschlägt.
      engine._broadcastEvent('play_zone_animation', {
        type: 'alliance_pact', zoneType: 'board', owner: host.owner, heroIdx: -1, zoneSlot: -1, duration: PACT_MS,
        targets: [{ owner: wahl.owner, heroIdx: wahl.heroIdx, zoneSlot: -1, cardName: wahl.cardName }],
        originOwner: host.owner, originHeroIdx: host.heroIdx, originZoneSlot: -1,
      });
      await engine._delay(PACT_STEMPEL_MS);
      engine.sync();
      await engine._meldeGegnerWirkung(gs.players[wahl.owner]?.heroes?.[wahl.heroIdx], waehler, CARD_NAME);   // an den Nutzer gebunden = „affected" (Entscheidungen 222, 227)
    },

    // „At the end of your turn, you may send this card … to the discard
    //  pile." Freiwillig, nur am eigenen Zugende, nur fuer den
    //  Kontrolleur der Karte.
    onTurnEnd: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      // Styx 28.9.: Kontrolleur, auch an einem uebernommenen Helden.
      const owner = engine.effektiveSeiten(inst).controller ?? inst.owner;
      if (engine.gs.activePlayer !== owner) return;
      const ja = await engine.promptGeneric(owner, {
        type: 'confirm',
        title: CARD_NAME,
        showCard: CARD_NAME,
        message: 'Send Alliance to the discard pile?',
        confirmLabel: '🗑️ Discard', cancelLabel: 'Keep',
        cancellable: true,
      });
      if (!ja) return;
      await engine.actionDestroyCard({ name: CARD_NAME, owner, controller: owner }, inst);
      engine.log('alliance_ended', { player: engine.gs.players[owner]?.username });
      engine.sync();
    },
  },

  // Die CPU behaelt die Karte (das Verbot schuetzt sie ja) und waehlt
  // beim Verbuendeten den ersten Kandidaten.
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'confirm') return { confirmed: false };
    return undefined;
  },
};
