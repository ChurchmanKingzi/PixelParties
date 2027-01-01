'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Androphobia"
//  Spell (Decay Magic Lv4, Reaction — liegt auf dem Brett als Attachment)
//
//  „This card's level in your hand is reduced by the number of defeated Heroes (yours and your opponent's). Play this card immediately when a Hero takes damage from an Attack, Spell,
//   or the effect of a Hero or Ability. Attach this card to any Hero as an Attachment. While this card is attached to a Hero, that Hero cannot target other Heroes with Attacks,
//   Spells, effects or Abilities. This counts as a negative status effect."
//
//  ── KERN (wie Curse / Shrink) ───────────────────────────────────────────
//  Ein Anhängsel, das einen ECHTEN, heilbaren Status trägt (`_hooks.js` → `STATUS_EFFECTS.androphobia`, angelegt über `addHeroStatus`: Immunität gegen negative Status, Resistance und Charme-
//  Schutz gelten; Status-Immunität lässt die Karte ruhen, bis sie endet — `statusFolgtImmunitaet`). Der Status trägt die Karte (`anhaengselStatusHooks`, `heilenWirftAb`): wird er GEHEILT
//  (Juice, Beer, Cure, Exorcism …), fällt die Karte in die Ablage ihres ursprünglichen Besitzers; verlässt sie den Helden aus anderem Grund, endet der Status mit ihr.
//  UNTERSCHIED zu Curse: die Karte ist NATIV eine Reaction und wird nur AUF DEM BRETT wie ein Anhängsel behandelt.
//
//  ── REAKTION (Engine: `_checkAfterDamageHandReactions`) ─────────────────
//  „Play this card immediately when a Hero takes damage … Attach this card to ANY Hero as an Attachment": der Spieler wählt den Wirt FREI (jeder lebende Held beider Seiten mit freier
//  Support Zone, der Androphobia noch nicht trägt) — nicht nur den getroffenen. `isAfterDamageReaction` + vier Engine-Verträge:
//    • `firesForOpponentHeroDamage` — „when a Hero takes damage": beide Spieler werden bei jedem Treffer auf einen Helden gefragt (Besitzer des Getroffenen und sein Gegner).
//    • `firesOnLethalDamage` — auch ein TÖDLICHER Treffer löst aus: der Wirt ist ja frei wählbar (ein anderer Held), der besiegte Held muss nichts tragen.
//    • `cpuOpponentPass` — die CPU bekommt den Gegnerdurchgang für diese Karte (sonst nie); die Bedingung entscheidet allein (CPU: nur wenn ein GEGNERISCHER Held als Wirt in Frage kommt, nie eigene).
//    • `afterDamageChoose` — die Wirtswahl vor Entnahme und Zahlung (Abbruch = keine Reaktion, die Karte bleibt auf der Hand). Die Wahl nutzt `pickAttachmentHost` (Held oder konkrete Zone,
//      Blinded-Sperre, Drop-Hinweise aus); die Treffer-Fenster gegen die Wirtswahl (Surprises, Umlenker) entfallen — die Karte IST selbst die Antwort auf einen Treffer. Anti Magic, Resistance,
//      Effekt-Immunität und Charme-Schutz des Wirts greifen weiter (`placeAttachment`).
//    • `attachesToTarget` — die Engine schiebt die Karte NICHT in die Ablage: `afterDamageResolve` legt sie als Anhängsel an den gewählten Helden und meldet `true`. Scheitert das Anlegen
//      (Anti Magic, Resistance, Effekt-Immunität, Charme-Schutz), geht die Karte wie jede Reaktion in die Ablage.
//  Als Auslöser zählen Attacks, Spells und Effekte von Helden oder Abilities; NICHT Kreaturen, Artefakte, Tränke und Statusschaden (Burn/Poison).
//
//  ── STUFE ───────────────────────────────────────────────────────────────
//  `reduceCardLevel`: −1 je besiegtem Helden BEIDER Seiten (Held mit Namen, HP ≤ 0), nur für die Handkopie (Brett-/Stapelkopien melden 0; bei mehreren Handkopien zählt nur eine, der
//  Abzug gilt namensweit).
//
//  ── ZIELSPERRE („cannot target other Heroes") ───────────────────────────
//  Engine-Picker-Filter `markiereAndroGesperrte` (am selben Flaschenhals wie Blinded, `promptEffectTarget` und die CPU-Hülle): für jede Zielwahl, deren Wirker der Wirt ist, sind ALLE ANDEREN
//  Helden (beider Seiten) `ineligible`; der Wirt selbst, Kreaturen, Ausrüstung, Zonen und Karten bleiben wählbar. Gilt für Attacks, Spells, Effekte und Abilities des Helden. Kreaturen-Effekte des
//  Wirts sind Effekte der Kreatur und fallen nicht darunter. Karten, die „jedes Ziel wählen dürfen" (`_blindAusgenommen`: Piercer of Heavens & Co.), bleiben davon ausgenommen. Karten und
//  Effekte, für deren Pflichtwahl nichts bleibt, sind gesperrt wie unter Blinded (`engine._androEffektGesperrt` in `blindedEffektGesperrt`).
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  Ereignis `play_androphobia_dread` `{ owner, heroIdx }` (app-fx-103): zwei Gedankenblasen steigen über dem Helden auf, darin dunkle Heldensilhouetten mit rotem „verboten"-Zeichen, der Held
//  zittert (Pixel-Raster); Klänge `jumpscare`, `elem_dark`, `debuff`.
// ═══════════════════════════════════════════

const { anhaengselStatusHooks, placeAttachment, statusErgebnisBuchen, pickAttachmentHost, candidateHosts } = require('./_attachment-shared');
const { selbstsenkungZaehlt } = require('./_hooks');

const CARD_NAME = 'Androphobia';
const STATUS_NAME = 'androphobia';
const ANIM_MS = 1000;          // Länge der Animation (deckt sich mit `app-fx-103`)
const ANIM_VOR_MS = 620;       // bis die Gedanken stehen (dann liegt der Status)

// Aufräumen beim Heilen/Abgang kommt aus dem geteilten Baustein; das ANLEGEN macht die Karte selbst (`addHeroStatus`, Immunitäten gelten).
const statusHooks = anhaengselStatusHooks(CARD_NAME, STATUS_NAME, { heilenWirftAb: true });

/** Besiegte Helden BEIDER Seiten (benannt, HP ≤ 0). */
function besiegteHeldenGesamt(engine) {
  let n = 0;
  for (const ps of engine.gs.players || []) for (const h of ps?.heroes || []) if (h?.name && h.hp <= 0) n++;
  return n;
}

function sitze(engine) {
  return Array.from({ length: engine.playerCount() }, (_, i) => i);
}

/** Alle Wirte: lebende Helden beider Seiten mit freier Support Zone, die Androphobia noch nicht tragen (`candidateHosts` liefert einen Eintrag je freier Zone). */
function moeglicheWirte(engine, pi) {
  return candidateHosts(engine.gs, pi, engine, { anhaengsel: CARD_NAME, sides: sitze(engine), heroFilter: (h) => !h.statuses?.[STATUS_NAME] });
}

/** Grober Wert eines Wirts für die CPU (hoch = lohnt sich mehr): wer viel Schaden macht, leidet am meisten. */
function wirtWert(engine, side, hi) {
  const h = engine.gs.players[side]?.heroes?.[hi];
  return (h?.atk || 0) * 2 + (h?.hp || 0) / 10;
}

/**
 * Zählt die Schadensquelle? „Attack, Spell, or the effect of a Hero or Ability": Attack-/Spell-Karten und Effekte, die als Attack/Spell zählen, sowie Heldeneffekte (Schadenstyp 'hero' oder
 * Heldenkarte als Quelle) und Ability-Effekte. Kreaturen, Artefakte, Tränke, Ausrüstung ohne Zählung und Statusschaden zählen nicht.
 */
function quelleZaehlt(engine, source, type) {
  if (!source) return false;
  if (source.name === 'Burn' || source.name === 'Poison') return false;
  if (['status', 'poison', 'burn', 'creature', 'artifact'].includes(String(type || ''))) return false;
  const { isCreatureSource, quelleIstAttackOderSpell } = require('./_hooks');
  if (isCreatureSource(engine, source)) return false;
  if (quelleIstAttackOderSpell(engine, source, type)) return true;   // auch ein Artifact-/Potion-Effekt „treated as an Attack" (Crusader's Arm-Cannon, Sword in a Bottle …)
  const cd = source.name ? engine._getCardDB()[source.name] : null;
  const typ = String(cd?.cardType || '');
  if (/Creature|Artifact|Potion|Token/.test(typ)) return false;
  if (/Attack|Spell|Hero|Ability/.test(typ)) return true;
  return type === 'attack' || type === 'hero' || /_spell$/.test(String(type || ''));
}

/** Status am Wirt anlegen (immunitätsbewusst). Gibt `true` zurück, wenn der Wirt den Status jetzt trägt. Auch fürs Umhängen. */
async function androAnlegen(engine, appliedBy, owner, heroIdx) {
  const hero = engine.gs.players[owner]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  if (!hero.statuses?.[STATUS_NAME]) {
    await engine.addHeroStatus(owner, heroIdx, STATUS_NAME, {
      appliedBy,
      source: CARD_NAME,
      permanent: true,
      _fromAttachment: CARD_NAME,   // der geteilte Abgangs-Haken räumt nur Status mit dieser Marke
      festesZiel: true,             // der Wirt (der getroffene Held) steht fest
    });
  }
  if (!hero.statuses?.[STATUS_NAME]) return false;
  if (hero.statuses[STATUS_NAME]._fromAttachment !== CARD_NAME) hero.statuses[STATUS_NAME]._fromAttachment = CARD_NAME;
  return true;
}

module.exports = {
  activeIn: ['hand', 'support'],
  attachmentStatus: STATUS_NAME,            // Puzzle-Aufbau legt den Status an (kein `onPlay` im Puzzle)
  // Wie Shrink: auch die RUHENDE Karte steht in den Heil-Listen (`attach:`-Eintrag).
  countsAsNegativeStatus: true,
  negativeStatusLabel: 'Androphobia',
  negativeStatusIcon: '🚫',
  statusFolgtImmunitaet: { status: STATUS_NAME },
  // Die Karte liegt am Helden und nirgends sonst: kein Ablage-Zug nach der Auflösung, keine Ablage-Ersetzung (Inyas Buddy).
  skipPostResolveDiscard: true,

  // ── Reaktion ─────────────────────────────────────────────────────────
  isAfterDamageReaction: true,
  firesForOpponentHeroDamage: true,
  firesOnLethalDamage: true,
  cpuOpponentPass: true,
  attachesToTarget: true,

  /** „This card's level in your hand is reduced by the number of defeated Heroes (yours and your opponent's)." */
  reduceCardLevel(cardData, engine, ownerIdx, inst, heroIdx, evalOpts) {
    if (!cardData || cardData.name !== CARD_NAME) return 0;
    if (evalOpts?.pileSide) return 0;                                       // nur „in your hand"
    if (!inst || !['hand', 'creationZone'].includes(inst.zone)) return 0;   // Handkopie (oder Crestinas Vorrat), nie die Brettkopie
    if (!selbstsenkungZaehlt(engine, inst, CARD_NAME, ownerIdx, { zone: 'hand' })) return 0;
    return besiegteHeldenGesamt(engine);
  },

  /**
   * Nach Attack, Spell oder Heldeneffekt/Ability auf einen Helden — und nur, wenn es einen Wirt gibt (irgendein lebender Held mit freier Support Zone ohne Androphobia). Die CPU legt sie nur an
   * GEGNERISCHE Helden und nur, wenn einer in Frage kommt.
   */
  afterDamageCondition(gs, pi, engine, target, targetHeroIdx, source, amount, type) {
    if (!quelleZaehlt(engine, source, type)) return false;
    const wirte = moeglicheWirte(engine, pi);
    if (wirte.length === 0) return false;
    if (engine.isCpuPlayer?.(pi)) return wirte.some(w => engine.heroSideOf(w.side, gs.players[w.side].heroes[w.heroIdx]) !== pi);
    return true;
  },

  /** Wirtswahl VOR Entnahme/Zahlung: der Mensch wählt frei, die CPU nimmt den gegnerischen Helden mit dem größten Schaden (`cpuResponse`). `null` = abgebrochen. */
  async afterDamageChoose(engine, pi, target, targetHeroIdx, source, amount, type, opts = {}) {
    const rx = opts._rxCast || {};
    const ctx = { _engine: engine, cardOwner: pi, card: opts._handInst || null, cardHeroOwner: rx.casterSeite ?? pi, cardHeroIdx: typeof rx.casterIdx === 'number' ? rx.casterIdx : -1 };
    const gs = engine.gs;
    const hadCancel = gs._spellCancelled;
    const host = await pickAttachmentHost(ctx, CARD_NAME, {
      sides: sitze(engine), heroFilter: (h) => !h.statuses?.[STATUS_NAME],
      ignoreDropHints: true, skipHitWindows: true,
      description: 'Attach Androphobia to any Hero. That Hero cannot target other Heroes with Attacks, Spells, effects or Abilities.',
      confirmLabel: '🚫 Androphobia!', confirmClass: 'btn-danger',
    });
    gs._spellCancelled = hadCancel;   // die Wahl liegt in einem Reaktionsfenster, kein Spell-Abbruch
    return host || null;
  },

  /** Magic Mirror: die Kopie wählt ihren Wirt selbst und liegt als Kopie (Token) an ihm. */
  async spiegelKopie(engine, pi, { heroIdx, heroOwner }) {
    const opts = { _rxCast: { casterIdx: heroIdx, casterSeite: heroOwner } };
    const wahl = moeglicheWirte(engine, pi).length ? await this.afterDamageChoose(engine, pi, null, -1, null, 0, null, opts) : null;
    if (wahl) await this.afterDamageResolve(engine, pi, null, -1, null, 0, null, { ...opts, _wahl: wahl });
  },

  /** Anlegen an den gewählten Helden. `true` = liegt am Helden (die Engine legt sie dann NICHT ab); `false` → Ablage. */
  async afterDamageResolve(engine, pi, target, targetHeroIdx, source, amount, type, opts = {}) {
    const gs = engine.gs;
    const wahl = opts._wahl;
    if (!wahl) return false;
    const seite = wahl.owner, hi = wahl.heroIdx;
    const wirt = gs.players[seite]?.heroes?.[hi];
    if (!wirt?.name || wirt.hp <= 0) return false;

    engine._broadcastEvent('play_androphobia_dread', { owner: seite, heroIdx: hi });
    await engine._delay(ANIM_VOR_MS);

    const ctx = { _engine: engine, cardOwner: pi, card: null };
    const inst = await placeAttachment(ctx, CARD_NAME, { owner: seite, heroIdx: hi, slotIdx: wahl.slotIdx ?? 0 }, { skipEnterHook: true });
    if (!inst) {
      engine.log('androphobia_blocked', { player: gs.players[pi]?.username, hero: wirt.name });
      await engine._delay(ANIM_MS - ANIM_VOR_MS);
      return false;
    }
    const gesetzt = await androAnlegen(engine, pi, seite, hi);
    statusErgebnisBuchen(engine, inst, gesetzt, seite, hi, STATUS_NAME);   // Status-Immunität → Karte ruht, bis die Immunität endet
    engine.sync();
    await engine._delay(ANIM_MS - ANIM_VOR_MS);

    await engine.runHooks('onCardEnterZone', {
      enteringCard: inst, toZone: 'support', toHeroIdx: hi,
      _skipReactionCheck: true, _anhaengselAnleger: pi,
    });
    engine.log('androphobia_attached', { player: gs.players[pi]?.username, hero: wirt.name, applied: gesetzt });
    engine.sync();
    return true;
  },

  /** Umhängen (Inheritance Ceremony, Secret Spell Book): den Status am neuen Wirt wieder anlegen (der alte Wirt hat ihn beim Abgang verloren). */
  async attachmentMovedToHost(engine, inst, { toOwner, toHeroIdx }) {
    const gesetzt = await androAnlegen(engine, inst.originalOwner ?? toOwner, toOwner, toHeroIdx);
    statusErgebnisBuchen(engine, inst, gesetzt, toOwner, toHeroIdx, STATUS_NAME);
    engine.sync();
  },

  hooks: {
    // Aufräumen (Heilen wirft die Karte ab; Abgang nimmt den Status): geteilter Baustein. Das Anlegen übernimmt die Karte selbst (s. `androAnlegen`).
    onStatusRemoved: statusHooks.onStatusRemoved,
    onCardLeaveZone: statusHooks.onCardLeaveZone,
  },

  /** CPU: den gegnerischen Helden mit dem größten Schaden (ATK, HP) belegen; eigene Helden nie. */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'effectTarget') return undefined;
    const { validTargets, config, playerIdx } = promptData || {};
    if (config?.title !== CARD_NAME || !Array.isArray(validTargets)) return undefined;
    const helden = validTargets.filter(t => !t.ineligible && t.type === 'hero');
    const fremd = helden.filter(t => (engine.zielSeite ? engine.zielSeite(t) : t.owner) !== playerIdx);
    if (fremd.length === 0) return [];
    let best = fremd[0], bestV = -Infinity;
    for (const t of fremd) { const v = wirtWert(engine, t.owner, t.heroIdx); if (v > bestV) { bestV = v; best = t; } }
    return [best.id];
  },
};
