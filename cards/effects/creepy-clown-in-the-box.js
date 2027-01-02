'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Creepy Clown in the Box"
//  Spell (Surprise, Summoning Magic Lv0)
//
//  „Activate this Surprise when the user is chosen by an Attack, Spell or Creature effect. Negate that Attack, Spell or effect and place a Creature with the same level as it
//   from your hand into the Support Zone of any Hero your opponent controls. If you have no Creature of the same level in your hand, you cannot activate this Surprise."
//
//  ── Auslöser (`surpriseTrigger`) ──
//  Bauform Frost Rune / Glass Wall: der Träger wird von einem Attack-, Spell- oder Creature-Effekt GEWÄHLT (`isAttackSpellOrCreatureSource`; Helden-/Artefakt-/Trank-Effekte lösen nicht
//  aus). Das benötigte Level ist das der QUELLE (`_quell-stufe.js`, geteilt mit Glass Wall): Attack/Spell → die Karte (Spell im Flug: die wirksame Stufe zum Zeitpunkt der Aktivierung —
//  Castle −1, Ethan −1, Mana Absorbing Crystal +1 …), Creature-Effekt → die AKTUELLE Stufe der Kreatur, die den Effekt nutzt (Stufen-Regel 16.12.2026). Quellen ohne Stufe (Heldeneffekte
//  ohne Karte) lösen nicht aus. Aktivierbar nur, wenn die Hand des Auslösers eine LEGALE Kreatur dieser aktuellen Stufe hält und sie irgendwo hin darf (s. u.).
//
//  ── Legale Kreatur (`kandidaten`) ──
//  Karte vom Typ Creature in der Hand oder in Crestinas Vorrat (eine Artifact Creature ist dort ein Artifact), AKTUELLE Stufe der Handkopie (Handrabatte, Castle … zählen) = Quellstufe, und ihre EIGENEN Bedingungen
//  sind erfüllt: `engine.platzierbar` (Skript-`canSummon`: Opfer müssen zahlbar sein, Limits wie „You can only control 1", Zusatznamen), „You can only control 1" / Spiel-Limit
//  des Platzierers UND des Zonenbesitzers (`nurEinerSchonKontrolliert`), Beschwörungssperre. Da es ein PLACE-Effekt ist (kein Summon, keine Aktion), zählen NICHT:
//  Ability-Stufen/Schulen des Helden und seine Aktionsfähigkeit. Die Helden-Ausrüstung der Spirits zählt (Platzier-Regel, Spielgestalter 22.12.2026: `engine.platzierbar`). Pflichtkosten der Karte („Sacrifice … to summon this Creature") werden
//  vor dem Auftritt bezahlt (`engine.zahleEffektBeschwoerKosten`, wie Monster in a Bottle / Necromancy); sie sind abbrechbar — dann fällt die Kreatur aus der Wahl und es wird neu gewählt.
//
//  ── Auflösung (`onSurpriseActivate`) ──
//  Die Wahl (Kreatur, freie Zone) wird bei der AUFLÖSUNG getroffen — bleibt dann keine legale Kreatur oder keine freie Zone (zwischen Aktivierung und Auflösung aus der Hand entfernt, Zone belegt),
//  FIZZELT die Surprise: sie geht in die Ablage und der ursprüngliche Attack/Spell/Effekt läuft normal durch (`onSurpriseActivate` liefert `null`, nichts negiert). Sonst: Animation, dann
//  wird die Kreatur über `engine.actionPlaceCreature` aus der Hand in die gewählte freie Support Zone eines Helden platziert, den der Gegner kontrolliert (`heldSeite`), und der Effekt negiert
//  (`effectNegated`, `negatesWholeCard`). Die Bilder des negierten Zaubers/Effekts werden NICHT gespielt (`ohneZauberBilder`, Spielgestalter 16.12.2026: der Angreifer ist so erschrocken, dass er gar nicht agieren kann) — nur der Clown ist zu sehen. „place" = Beschwörung für andere Effekte (CLAUDE.md): `onCardEnterZone`/On-Summon-Fenster, Zähler „Kreaturen beschworen" (Platzierer), Bounce Trap & Co.
//
//  Kontrolle (Powder-Keg-/Hot-Skull-Potato-Konvention): die Kreatur liegt in der Zone des GEGNERS und gehört zu seinem Brett — ER führt sie (`wirtFuehrt`), ihre Hooks laufen für ihn; in die
//  Ablage/den Löschstapel geht sie weiter beim permanenten Besitzer (dem Platzierer, `originalOwner`).
//
//  ── Bild und Klang ──
//  `play_creepy_clown` `{ owner, heroIdx, to: { owner, heroIdx, zoneSlot } }` (Client `app-fx-117.jsx`, Pixelart): die Surprise-Zone des Trägers ruckelt, der Sprite des „The Creepy Clown of Heaven"
//  schießt an einer Sprungfeder aus der Kiste und kracht in den Angreifer (Held bei Attack/Spell, Kreatur bei Creature-Effekt) — Aufprall mit Blitz, Druckwellen, Splittern und Konfetti. Logs
//  `creepy_clown`, `creepy_clown_fizzle`.
// ═══════════════════════════════════════════

const { canShareInto, geteiltZuerst } = require('./_alice-shared');
const { isAttackSpellOrCreatureSource, isCreatureSource, resolveSourceCreature, kreaturZonenZahl } = require('./_hooks');
const { quellStufe } = require('./_quell-stufe');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Creepy Clown in the Box';
const AUFPRALL_MS = 760;    // Zeitpunkt des Einschlags in der Animation (spiegelt PP_FX117.T_AUFPRALL in app-fx-117.jsx)
const NACH_AUFPRALL_MS = 240;   // der Clown prallt ab und fällt, dann steht die Kreatur auf der Zone (der Rest der Animation klingt währenddessen aus)

/** Hat der Kartentext eine Pflichtbedingung („nur unter Voraussetzung beschwörbar", z. B. Opfer)? */
function mitPflichtkosten(name, cd) {
  const { nurUnterBedingungBeschwoerbar } = require('./_summon-eligibility');
  return typeof loadCardEffect(name)?.beforeSummon === 'function' && nurUnterBedingungBeschwoerbar(cd, name);
}

/**
 * Freie Support Zonen von Helden, die ein Gegner von `pi` kontrolliert, in die `name` gelegt werden darf — [{ heroIdx, slotIdx, owner (Zonenseite), ownerIdx, gegner (Kontrolleur) }].
 * „Any Hero your opponent controls" zählt nach KONTROLLE (`heroesControlledBy`); auch mein ihm dauerhaft überlassener Hero (die Regel „nie in die Zonen eines abgegebenen Heroes" gilt nur für „deine Heroes");
 * lebende und gefallene Helden sind Gastgeber (Platzieren, keine Beschwörung).
 */
function freieZonen(engine, pi, name, angreifer) {
  const gs = engine.gs, out = [];
  for (const gegner of engine.ausloeserGegner(pi, angreifer)) {   // der Angreifer
    if (engine.nurEinerSchonKontrolliert(gegner, name)) continue;   // „You can only control 1": der Zonenbesitzer führt die Kreatur
    for (const { physOwner, heroIdx } of engine.heroesControlledBy(gegner, { auchGeloeschte: true })) {   // „place“: auch die Spalte eines gelöschten Heroes (Nr. 117)
      if (engine.isSupportZoneLocked(physOwner, heroIdx, { source: CARD_NAME, cardName: name, via: 'place' })) continue;
      if (!engine.platzierbar(name, pi, { seite: physOwner, heroIdx })) continue;   // Platzier-Regel (`engine.platzierbar`): Beschränkungen und Pflichtkosten der Creature gelten
      const zonen = gs.players[physOwner]?.supportZones?.[heroIdx] || [];
      for (let si = 0; si < kreaturZonenZahl(zonen); si++) {
        if ((zonen[si] || []).length === 0) out.push({ heroIdx, slotIdx: si, owner: physOwner, ownerIdx: physOwner, gegner });
        // ★ Al 18.12.2026 (Alice-Teilung): teilt der GEGNER (Alice, the Transfer Student) seine Zonen, ist die Zone einer gleichnamigen Creature bei ihm
        // ebenfalls ein Landeplatz — er führt die Kreatur (`wirtFuehrt`), also gilt seine Teilung. Geteilte Zonen vorn (W63a).
        else if (canShareInto(engine, gegner, heroIdx, si, name, physOwner)) out.push({ heroIdx, slotIdx: si, owner: physOwner, ownerIdx: physOwner, gegner, shared: true });
      }
    }
  }
  return geteiltZuerst(out);
}

/** Plätze (Hand und Crestinas Vorrat: `{ name, idx, ausVorrat, ort }`) mit einer legalen Kreatur der aktuellen Stufe `stufe` (siehe Kopfkommentar). `ausser`: Namen, die diese Auflösung schon verworfen hat (Kosten abgebrochen). */
function kandidaten(engine, pi, stufe, angreifer, ausser = null) {
  const ps = engine.gs.players[pi];
  if (!ps || ps.summonLocked || stufe == null) return [];
  const db = engine._getCardDB();
  const out = [];
  engine.handUndVorratPlaetze(pi).forEach((k) => {   // ohne Karten unter der Hand-Spielsperre (Knight of Kings [W], You are the Chosen One!!!)
    const { name, ort } = k;
    const cd = db[name];
    if (!cd || cd.cardType !== 'Creature') return;                    // eine Artifact Creature ist in der Hand ein Artifact
    if (ausser && ausser.has(name)) return;
    if (engine.aktuelleStufe(cd, pi, ort) !== stufe) return;
    if (freieZonen(engine, pi, name, angreifer).length === 0) return;            // Zone frei UND alle eigenen Bedingungen der Kreatur dort erfüllt (`platzierbar`: Opfer zahlbar, Limits, Helden-Ausrüstung der Spirits)
    out.push(k);
  });
  return out;
}

/** Position des Angreifers für die Animation: Held (Attack/Spell) oder Kreatur (Creature-Effekt); null, wenn nichts mehr steht. */
function angreiferOrt(engine, info) {
  if (isCreatureSource(engine, info)) {
    const inst = resolveSourceCreature(engine, info);
    if (inst) return { owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot };
  }
  if (info?.owner >= 0 && info?.heroIdx >= 0 && engine.gs.players[info.owner]?.heroes?.[info.heroIdx]?.name) {
    return { owner: info.owner, heroIdx: info.heroIdx, zoneSlot: -1 };
  }
  return null;
}

module.exports = {
  // „Negate that Attack/Spell/effect" = die gewirkte Karte löst NIE auf (`negatesWholeCard`, Engine: `_merkeGanzeNegation`).
  negatesWholeCard: true,

  isSurprise: true,

  // Ohne auslösenden Effekt gibt es nichts zu negieren und keine Stufe zu spiegeln (wie Frost Rune / Glass Wall).
  canTelekinesisActivate: false,

  /** Der Träger wurde von einem Attack-, Spell- oder Creature-Effekt gewählt, und die Hand hält eine legale Kreatur der Stufe der Quelle. */
  surpriseTrigger: (gs, ownerIdx, heroIdx, sourceInfo, engine) => {
    if (!sourceInfo || sourceInfo.owner == null || sourceInfo.owner < 0) return false;
    if (!isAttackSpellOrCreatureSource(engine, sourceInfo)) return false;
    const stufe = quellStufe(engine, sourceInfo);
    return stufe != null && kandidaten(engine, ownerIdx, stufe, sourceInfo.controller ?? sourceInfo.owner).length > 0;
  },

  onSurpriseActivate: async (ctx, sourceInfo) => {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;                          // wer die Surprise auslöst (Hand, Prompts)
    const kiste = { owner: ctx.cardHeroOwner ?? pi, heroIdx: ctx.cardHeroIdx };
    const ps = gs.players[pi];
    const stufe = quellStufe(engine, sourceInfo);
    const verworfen = new Set();
    const angreifer = sourceInfo?.controller ?? sourceInfo?.owner;

    // ── Wahl: Kreatur und freie Zone — bei der Auflösung, nicht bei der Aktivierung ──
    let wahl = null;
    while (!wahl) {
      const plaetze = kandidaten(engine, pi, stufe, angreifer, verworfen);
      if (plaetze.length === 0) {
        engine.log('creepy_clown_fizzle', { player: ps?.username, source: sourceInfo?.cardName || null, level: stufe });
        return null;   // Fizzle: nichts negiert, der ursprüngliche Effekt läuft normal durch
      }
      let kopie = plaetze[0];
      if (plaetze.length > 1) {
        const angebot = (vorrat) => plaetze.filter(k => k.ausVorrat === vorrat).map(k => k.idx);
        const r = await engine.promptGeneric(pi, {
          type: 'handPick', title: CARD_NAME,
          description: `Choose a Level ${stufe} Creature from your hand to place into the Support Zone of a Hero your opponent controls.`,
          eligibleIndices: angebot(false), creationEligibleIndices: angebot(true), minSelect: 1, maxSelect: 1, cancellable: false, confirmLabel: '🤡 Place!',
        });
        const pick = r?.selectedCards?.[0];
        kopie = (pick && plaetze.find(k => k.idx === pick.handIndex && k.ausVorrat === !!pick.fromCreation && k.name === pick.cardName)) || plaetze[0];
      }
      const name = kopie.name;
      const zonen = freieZonen(engine, pi, name, angreifer);
      if (zonen.length === 0) { verworfen.add(name); continue; }
      let zone = zonen[0];
      if (zonen.length > 1) {
        const z = await engine.promptGeneric(pi, {
          type: 'zonePick', zones: zonen, title: CARD_NAME, cancellable: false, previewCardName: name,
          description: `Choose a free Support Zone of a Hero your opponent controls for ${name}.`,
        });
        zone = (z && zonen.find(q => q.heroIdx === z.heroIdx && q.slotIdx === z.slotIdx && (z.owner ?? z.ownerIdx ?? q.owner) === q.owner)) || zonen[0];
      }
      // Pflichtkosten der Kreatur („Sacrifice … to summon this Creature") — vor dem Auftritt, abbrechbar
      const cd = engine._getCardDB()[name];
      let kosten = { ok: true, extras: {}, selbstGelegt: null };
      if (mitPflichtkosten(name, cd)) {
        kosten = await engine.zahleEffektBeschwoerKosten(name, zone.owner, zone.heroIdx, zone.slotIdx, { source: CARD_NAME, controller: pi, hookExtras: { _summonedFromPile: 'hand' } });
        if (!kosten.ok && !kosten.selbstGelegt) { verworfen.add(name); continue; }   // abgebrochen / nicht zahlbar: andere Kreatur wählen
      }
      wahl = { name, zone, kosten, ausVorrat: kopie.ausVorrat };
    }

    // ── Bild: die Kiste ruckelt, der Clown schießt in den Angreifer ──
    const ziel = angreiferOrt(engine, sourceInfo);
    engine.log('creepy_clown', { player: ps?.username, negated: sourceInfo?.cardName || null, level: stufe, placed: wahl.name });
    engine._broadcastEvent('play_creepy_clown', { owner: kiste.owner, heroIdx: kiste.heroIdx, ...(ziel ? { to: ziel } : {}) });
    await engine._delay(AUFPRALL_MS + NACH_AUFPRALL_MS);

    // ── Platzieren: aus der Hand in die Zone des Gegners; ER führt die Kreatur ──
    if (wahl.kosten.selbstGelegt) {
      // 500 Piranhas legt sich in `beforeSummon` selbst: nur die Handkarte abrechnen
      const k = engine.handUndVorratPlaetze(pi).find(p => p.name === wahl.name && p.ausVorrat === wahl.ausVorrat);
      if (k) engine.rxNimm(ps, { liste: k.ausVorrat ? ps.creationZone : ps.hand, ausVorrat: k.ausVorrat, idx: k.idx });
      engine.sync();
      return { effectNegated: true, ohneZauberBilder: true };
    }
    // Handplatz nach den Kosten neu bestimmen (Abwurf-Kosten verschieben die Hand): gleiche Karte, gleiche aktuelle Stufe
    const cdW = engine._getCardDB()[wahl.name];
    const jetzt = engine.handUndVorratPlaetze(pi).find(k => k.name === wahl.name && k.ausVorrat === wahl.ausVorrat && engine.aktuelleStufe(cdW, pi, k.ort) === stufe);
    if (!jetzt) return { effectNegated: true, ohneZauberBilder: true };   // die Karte ist weg (Kosten): der Effekt ist trotzdem negiert
    const platz = jetzt.ausVorrat ? { ausVorrat: true } : { sourceIdx: jetzt.idx };
    await engine.actionPlaceCreature(wahl.name, pi, wahl.zone.heroIdx, wahl.zone.slotIdx, {
      source: 'hand', ...platz, sourceName: CARD_NAME, heldSeite: wahl.zone.owner, wirtFuehrt: true,
      hookExtras: wahl.kosten.extras || {},
    });
    engine.sync();
    return { effectNegated: true, ohneZauberBilder: true };
  },

  /** CPU: die billigste legale Kreatur verschenken (niedrigste HP), die Zone des ersten gegnerischen Helden. */
  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic' || payload?.title !== CARD_NAME) return undefined;
    if (payload.type === 'handPick') {
      const pi = engine._cpuPlayerIdx;
      const hand = engine.gs.players[pi]?.hand || [];
      const db = engine._getCardDB();
      const idx = [...(payload.eligibleIndices || [])].sort((a, b) => (db[hand[a]]?.hp ?? 0) - (db[hand[b]]?.hp ?? 0))[0];
      return idx == null ? undefined : { selectedCards: [{ handIndex: idx, cardName: hand[idx] }] };
    }
    if (payload.type === 'zonePick') {
      const z = (payload.zones || [])[0];
      return z ? { heroIdx: z.heroIdx, slotIdx: z.slotIdx, owner: z.owner } : undefined;
    }
    return undefined;
  },
};
