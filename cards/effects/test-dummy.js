// ═══════════════════════════════════════════
//  CARD EFFECT: "Test Dummy"
//  Creature (Normal, Lv 0, 1 HP, Summoning Magic) — PP DRF
//
//  „Once per turn, when the corresponding Hero would be chosen by an Attack, Spell or Creature effect, you may redirect that Attack/Spell/effect to this Creature instead.
//   Damage this Creature takes cannot be reduced or negated. If this Creature is defeated by redirected damage, draw as many cards as there are Artifacts equipped to all your Heroes."
//  (18.12.2026: Level 1 → 0, „Creature effect" ergänzt, „defeated by redirected damage" statt „redirected Attack or Spell".)
//
//  ── ① UMLEITUNG (Brett-Wächter `isBoardRedirect`, Muster Empty Armor / Winged Haressassin) ──
//  • „the corresponding Hero": der Held, in dessen Support Zone die Kreatur steht (Brettseite + Spalte).
//  • „chosen by an Attack, Spell or Creature effect": Quelle ist ein Attack, Spell oder Creature-Effekt (`engine.sourceEffectKind`) — KEINE Einschränkung auf den Gegner (der Text sagt nicht „opponent's"):
//    auch ein eigener Spell/Angriff auf den eigenen Helden darf umgeleitet werden. Heldeneffekte, Artefakte, Potions, Abilities: kein Angebot. Flächeneffekte wählen niemanden.
//  • „you may": Rückfrage (Ja/Nein, Engine-Standard des Brett-Wächters; CPU über `cpuResponse`: nur bei Quellen des Gegners). Keine Kosten.
//  • „redirect … to this Creature": die Kreatur muss in der Zielliste des Effekts stehen und wählbar sein (nicht `ineligible`: Zielschutz, Typ-/Level-Filter, schon als Ziel gewählt). Sonst kein Angebot.
//    Wählt ein Effekt mehrere Ziele, darf der Held trotzdem umgeleitet werden, solange die Kreatur noch nicht gewählt ist.
//  • „Once per turn": je Exemplar (`_charges`, Schlüssel `testDummyRedirect`), verbraucht mit der Aktivierung (VOR dem Kettenfenster, Spielgestalter-Entscheidung 16.11.2026: auch wenn die
//    Auslösung danach negiert wird). „Nein" verbraucht nichts.
//
//  ── ② SCHADEN UNREDUZIERBAR ──
//  JEDER Schaden an dieser Kreatur (nicht nur der umgeleitete) kann weder verringert noch negiert werden (`beforeCreatureDamageBatch`: `cannotBeReduced`, `canBeNegated = false`).
//
//  ── ③ TOD DURCH UMGELEITETEN SCHADEN ──
//  Wie Winged Haressassin: beim Umleiten merkt sich die Karte die Quelle (Name + Kontrolleur [+ Instanz]) in `gs._testDummyRedirects` (nur im Zug der Umleitung). Der ERSTE Treffer im Kreaturenschaden-
//  Durchgang, dessen Quelle zu einem offenen Eintrag passt, bindet sich an die Kreatur (Marke `_testDummyHit`). Fällt sie in diesem Durchgang, zieht der Kontrolleur so viele Karten, wie Artefakte an
//  ALLEN seinen Helden ausgerüstet sind (Kontrolle statt Brettseite; echte Artifact-Creatures zählen nicht, ein Tempeste-Artefakt schon). Gezählt wird zum Zeitpunkt des Todes. Tod durch
//  etwas anderes (direkt gewählt, anderer Effekt, Zerstören, Status-Tick, Opfer): nichts. 0 Artefakte: keine Anzeige, kein Zug.
//
//  ── Bild und Klang ──
//  `test_dummy_lure` (app-board.jsx, Pixelart): eine rot-weiße Zielscheibe schnürt sich auf die Kreatur zusammen, Blitz, Druckring; Klang `ping`, dumpfer Treffer. Der Effekt löst nach `LOCK_MS` auf der Kreatur auf.
// ═══════════════════════════════════════════

const { usesLeft, spendUse } = require('./_charges');
const { hasCardType } = require('./_hooks');
const { Merker } = require('./_gedaechtnis');

const CARD_NAME = 'Test Dummy';
const ZAEHLER = { key: 'testDummyRedirect', max: 1 };
const REGISTER = '_testDummyRedirects';
const ANIM = 'test_dummy_lure';
const ANIM_MS = 900;
const LOCK_MS = 520;    // die Zielscheibe sitzt — dann darf der Effekt auf der Kreatur auflösen

/** Quelle der letzten Anfrage je Instanz (nur für die CPU-Antwort auf die Rückfrage direkt danach). */
const LETZTE_QUELLE = new Merker();

// ─── HELFER ──────────────────────────────────

/** Die Kreatur selbst als Eintrag in der Zielliste des Effekts (wählbar) — oder null. */
function eigenerEintrag(inst, validTargets) {
  return (validTargets || []).find(t => t && t.type === 'equip' && !t.ineligible && (
    (t.cardInstance && t.cardInstance.id === inst.id)
    || (t._cardInstance && t._cardInstance.id === inst.id)
    || (t.owner === inst.owner && t.heroIdx === inst.heroIdx && t.slotIdx === inst.zoneSlot && !t.cardInstance && !t._cardInstance)
  )) || null;
}

function quellName(src) {
  if (!src) return null;
  if (typeof src === 'string') return src;
  return src.cardName || src.name || null;
}
function quellSeite(src) {
  if (!src || typeof src !== 'object') return null;
  const s = src.controller ?? src.owner ?? src.sourceOwner;
  return (typeof s === 'number' && s >= 0) ? s : null;
}
function quellInstanz(src) {
  if (!src || typeof src !== 'object') return null;
  const id = src.id ?? src.instId ?? src.cardInstance?.id;
  return id != null ? id : null;
}

// ─── DAS MERKBUCH „UMGELEITET" ───────────────

function buch(gs) {
  if (!Array.isArray(gs[REGISTER])) gs[REGISTER] = [];
  if (gs[REGISTER].some(e => e.turn !== gs.turn)) gs[REGISTER] = gs[REGISTER].filter(e => e.turn === gs.turn);   // gilt nur im Zug der Umleitung
  return gs[REGISTER];
}
function verbrauche(gs, eintrag) {
  const b = buch(gs), i = b.indexOf(eintrag);
  if (i >= 0) b.splice(i, 1);
}
function merkeUmleitung(gs, inst, sourceCard) {
  const name = quellName(sourceCard);
  if (!name) return;
  const eintraege = buch(gs);
  const eintrag = { instId: inst.id, srcName: name, srcOwner: quellSeite(sourceCard), srcInstId: quellInstanz(sourceCard), turn: gs.turn };
  const gleich = eintraege.findIndex(e => e.instId === eintrag.instId && e.srcName === eintrag.srcName && e.srcOwner === eintrag.srcOwner && e.srcInstId === eintrag.srcInstId);
  if (gleich >= 0) eintraege[gleich] = eintrag; else eintraege.push(eintrag);
}
/** Passt die Schadensquelle zu einem offenen Eintrag dieser Kreatur? Gleicher Name und Kontrolleur; liegt beidseitig eine Instanz-ID vor, muss auch sie gleich sein. */
function findeUmleitung(gs, instId, src) {
  const name = quellName(src);
  if (!name) return null;
  const owner = quellSeite(src);
  const sid = quellInstanz(src);
  for (const e of buch(gs)) {
    if (e.instId !== instId || e.srcName !== name) continue;
    if (owner != null && e.srcOwner != null && owner !== e.srcOwner) continue;
    if (sid != null && e.srcInstId != null && sid !== e.srcInstId) continue;
    return e;
  }
  return null;
}
function vergiss(gs, instId) {
  if (Array.isArray(gs[REGISTER])) gs[REGISTER] = gs[REGISTER].filter(e => e.instId !== instId);
}

/** „Artifacts equipped to all your Heroes": Artefakte (keine echten Artifact-Creatures) in den Support Zones aller Helden, die `pi` kontrolliert. */
function ausgeruesteteArtefakte(engine, pi) {
  const db = engine._getCardDB();
  const helden = new Set();
  for (const { physOwner, heroIdx } of engine.heroesControlledBy(pi)) helden.add(`${physOwner}:${heroIdx}`);
  let n = 0;
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if (!helden.has(`${engine.physicalSide(inst)}:${inst.heroIdx}`)) continue;
    const cd = db[inst.name];
    if (engine.countsAsAbilityInZone(inst.name, inst)) continue;   // Cloak of Edge: auf dem Brett nur Ability, kein Artifact
    if ((cd && hasCardType(cd, 'Artifact') && !hasCardType(cd, 'Creature')) || engine.istEquipArtifact(inst)) n++;   // auch ein als Artifact angelegter Hero
  }
  return n;
}

module.exports = {
  schadenUnverringerbar: true,   // „damage this Creature takes cannot be reduced or negated": auch nicht durch Surprises im Vor-Schaden-Fenster
  /** Vorab-Auskunft fürs Fenster von Deepsea Idol (Vertrag `schadenUnnegierbar`). */
  schadenUnnegierbar: (engine, inst, e) => e.inst.id === inst.id,
  // ★★ v1182 — ENTKOPPELTE BILDER: wird die Karte NEGIERT, läuft ihr Effekt-Rumpf nie.
  spellVisual: { impact: { type: ANIM }, impactMs: 400 },

  activeIn: ['support'],
  hookPriority: { beforeCreatureDamageBatch: 1 },   // „cannot be reduced or negated" steht fest, bevor Schutzkarten fragen — nicht je nach Platz

  // ── CPU ────────────────────────────────────
  // Rückfrage der Umleitung: nur, wenn die Quelle dem GEGNER gehört (eigene Effekte auf den eigenen Helden lässt sie laufen).
  cpuResponse(engine, kind, promptData) {
    if (kind === 'generic' && promptData?.type === 'confirm' && promptData?.showCardLeft === CARD_NAME) {
      const instId = promptData?.promptConfig?.extra?._boardInstId;
      const inst = instId != null ? engine.cardInstances.find(c => c.id === instId) : null;
      const pi = inst ? (inst.controller ?? inst.owner) : engine._cpuPlayerIdx;
      const q = inst ? LETZTE_QUELLE.get(inst) : null;
      return { confirmed: q != null && q !== pi };
    }
    return undefined;
  },

  // ── ① Umleitung ────────────────────────────
  isBoardRedirect: true,

  canBoardRedirect(gs, ownerIdx, inst, selected, validTargets, config, sourceCard, engine) {
    if (!inst || inst.zone !== 'support' || inst.faceDown) return false;
    if (!engine.isCardEffectActive(inst)) return false;                       // gefroren / betäubt / negiert … ruht
    if (!((inst.counters?.currentHp ?? 1) > 0)) return false;
    // „the corresponding Hero": der Held dieser Spalte.
    if (!selected || selected.type !== 'hero') return false;
    if (selected.owner !== engine.physicalSide(inst) || selected.heroIdx !== inst.heroIdx) return false;
    // „an Attack, Spell or Creature effect" (jeder Kontrolleur).
    const art = engine.sourceEffectKind(sourceCard);
    if (art !== 'attack' && art !== 'spell' && art !== 'creature') return false;
    if (usesLeft(inst, gs, ZAEHLER) <= 0) return false;
    // „redirect … to this Creature": muss ein wählbares Ziel DIESES Effekts sein.
    if (!eigenerEintrag(inst, validTargets)) return false;
    LETZTE_QUELLE.set(inst, quellSeite(sourceCard));
    return true;
  },

  boardRedirectPrompt(attackerName, selected) {
    return `${selected.cardName} was chosen by ${attackerName}! Redirect it to ${CARD_NAME}?`;
  },

  // Keine Kosten; „once per turn" wird bei der Aktivierung gestempelt (vor dem Kettenfenster, bleibt bei Negation verbraucht).
  async payBoardRedirectCost(engine, ownerIdx, inst) {
    return spendUse(inst, engine.gs, ZAEHLER) ? { begrenzt: true } : false;
  },

  async onBoardRedirect(engine, ownerIdx, inst, selected, validTargets, config, sourceCard) {
    const gs = engine.gs;
    const ziel = eigenerEintrag(inst, validTargets);
    if (!ziel) return null;
    if (inst.zone !== 'support' || !(((inst.counters?.currentHp) ?? 1) > 0)) return null;

    merkeUmleitung(gs, inst, sourceCard);
    await engine.showTriggeredEffect(CARD_NAME, { playerIdx: inst.controller ?? inst.owner });

    engine._broadcastEvent('play_zone_animation', {
      type: ANIM, zoneType: 'board', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot, duration: ANIM_MS,
    });
    await engine._delay(LOCK_MS);

    engine.log('test_dummy_redirect', {
      player: gs.players[ownerIdx]?.username, from: selected.cardName, source: sourceCard?.name || null,
    });
    engine.sync();
    return { redirectTo: ziel };
  },

  // ── ② Unreduzierbarer Schaden, ③ Tod durch umgeleiteten Schaden ──
  hooks: {
    beforeCreatureDamageBatch: (ctx) => {
      const inst = ctx.card;
      if (!inst || ctx.cardZone !== 'support') return;
      const gs = ctx._engine.gs;
      for (const e of (ctx.entries || [])) {
        if (!e || !e.inst || e.inst.id !== inst.id) continue;
        e.cannotBeReduced = true; e.lockReduction?.({ ganz: true });   // „cannot be reduced or negated" — jeder Schaden an der Kreatur
        e.canBeNegated = false;
        e.cannotBeNegated = true;
        if (e.cancelled) continue;
        const eintrag = findeUmleitung(gs, inst.id, e.source);
        if (!eintrag) continue;
        verbrauche(gs, eintrag);           // der erste passende Treffer ist DER umgeleitete
        (inst.counters || (inst.counters = {}))._testDummyHit = true;
      }
    },
    // Überlebt die Kreatur den Treffer, ist er erledigt (die Marke gilt nur für den Durchgang, in dem sie fällt).
    afterCreatureDamageBatch: (ctx) => {
      const inst = ctx.card;
      if (!inst?.counters?._testDummyHit) return;
      if (inst._deathResolved || !((inst.counters.currentHp ?? 1) > 0)) return;
      delete inst.counters._testDummyHit;
    },

    onCreatureDeath: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const inst = ctx.card;
      const tot = ctx.creature;
      if (!engine || !inst || !tot) return;
      if ((tot.instId ?? tot.id) !== inst.id) return;                       // nur der eigene Tod
      const ausgeloest = !!inst.counters?._testDummyHit;
      if (inst.counters) delete inst.counters._testDummyHit;
      vergiss(gs, inst.id);
      if (!ausgeloest) return;                                              // nicht durch umgeleiteten Schaden besiegt

      const pi = tot.controller ?? tot.owner;
      const n = ausgeruesteteArtefakte(engine, pi);
      if (n <= 0) return;
      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
      await engine.actionDrawCards(pi, n);
      engine.log('test_dummy_draw', { player: gs.players[pi]?.username, cards: n });
      engine.sync();
    },
  },

  _test: { CARD_NAME, ausgeruesteteArtefakte },
};
