'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Androphobia"
//  Spell (Decay Magic Lv4, Reaction — liegt auf dem Brett als Attachment)
//
//  „This card's level in your hand is reduced by the number of defeated Heroes (yours and your opponent's). Play this card immediately when a Hero takes damage from an Attack, Spell,
//   or the effect of a Hero or Ability. Attach this card to the damaged Hero as an Attachment. While this card is attached to a Hero, that Hero cannot target other Heroes with Attacks,
//   Spells, effects or Abilities. This counts as a negative status effect."
//
//  ── KERN (wie Curse / Shrink) ───────────────────────────────────────────
//  Ein Anhängsel, das einen ECHTEN, heilbaren Status trägt (`_hooks.js` → `STATUS_EFFECTS.androphobia`, angelegt über `addHeroStatus`: Immunität gegen negative Status, Resistance und Charme-
//  Schutz gelten; Status-Immunität lässt die Karte ruhen, bis sie endet — `statusFolgtImmunitaet`). Der Status trägt die Karte (`anhaengselStatusHooks`, `heilenWirftAb`): wird er GEHEILT
//  (Juice, Beer, Cure, Exorcism …), fällt die Karte in die Ablage ihres ursprünglichen Besitzers; verlässt sie den Helden aus anderem Grund, endet der Status mit ihr.
//  UNTERSCHIED zu Curse: die Karte ist NATIV eine Reaction und wird nur AUF DEM BRETT wie ein Anhängsel behandelt.
//
//  ── REAKTION (Engine: `_checkAfterDamageHandReactions`) ─────────────────
//  `isAfterDamageReaction` + drei Engine-Verträge:
//    • `firesForOpponentHeroDamage` — „when a Hero takes damage": auch der GEGNER des getroffenen Helden darf reagieren (Normalfall dieser Karte: der Treffer eines eigenen Angriffs auf einen
//      gegnerischen Helden). Die Karte wird nur für Helden angeboten, die der Reagierende NICHT kontrolliert (`afterDamageCondition`) — an den eigenen Helden gelegt wäre sie nur ein Nachteil;
//      so fragt das Fenster auch nie bei Treffern auf die eigenen Helden.
//    • `cpuOpponentPass` — die CPU bekommt den Gegnerdurchgang für diese Karte (sonst nie); die Bedingung entscheidet allein.
//    • `attachesToTarget` — die Engine schiebt die Karte NICHT in die Ablage: `afterDamageResolve` legt sie als Anhängsel an den getroffenen Helden und meldet `true`. Scheitert das
//      Anlegen (Anti Magic, Resistance, Effekt-Immunität, Charme-Schutz), geht die Karte wie jede Reaktion in die Ablage.
//  Trifft der Schaden den Helden tödlich (`defeated`), bleibt die Karte auf der Hand (kein `firesOnLethalDamage`): ein besiegter Held trägt nichts mehr.
//  Als Auslöser zählen Attacks, Spells und Effekte von Helden oder Abilities; NICHT Kreaturen, Artefakte, Tränke und Statusschaden (Burn/Poison). Bedingung: der Held trägt Androphobia noch nicht
//  und hat eine freie Support Zone.
//
//  ── STUFE ───────────────────────────────────────────────────────────────
//  `reduceCardLevel`: −1 je besiegtem Helden BEIDER Seiten (Held mit Namen, HP ≤ 0), nur für die Handkopie (Brett-/Stapelkopien melden 0; bei mehreren Handkopien zählt nur eine, der
//  Abzug gilt namensweit).
//
//  ── ZIELSPERRE („cannot target other Heroes") ───────────────────────────
//  Engine-Picker-Filter `markiereAndroGesperrte` (am selben Flaschenhals wie Blinded, `promptEffectTarget` und die CPU-Hülle): für jede Zielwahl, deren Wirker der Wirt ist, sind ALLE ANDEREN
//  Helden (beider Seiten) `ineligible`; der Wirt selbst, Kreaturen, Ausrüstung, Zonen und Karten bleiben wählbar. Gilt für Attacks, Spells, Effekte und Abilities des Helden. Kreaturen-Effekte des
//  Wirts sind Effekte der Kreatur und fallen nicht darunter. Karten, die „jedes Ziel wählen dürfen" (`_blindAusgenommen`: Piercer of Heavens & Co.), bleiben davon ausgenommen. Grenze: ob ein
//  Angriff/Spell überhaupt noch spielbar ist (z. B. ein Attack, der NUR Helden zielen kann), prüft die Hand nicht vorab — er scheitert erst an der Zielwahl ohne gültiges Ziel (Karte kehrt zurück).
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  Ereignis `play_androphobia_dread` `{ owner, heroIdx }` (app-fx-103): zwei Gedankenblasen steigen über dem Helden auf, darin dunkle Heldensilhouetten mit rotem „verboten"-Zeichen, der Held
//  zittert (Pixel-Raster); Klänge `jumpscare`, `elem_dark`, `debuff`.
// ═══════════════════════════════════════════

const { anhaengselStatusHooks, placeAttachment, statusErgebnisBuchen } = require('./_attachment-shared');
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

/** Hat der Held eine freie Support Zone? */
function hatFreieZone(ps, heroIdx) {
  const zonen = ps?.supportZones?.[heroIdx] || [[], [], []];
  for (let i = 0; i < 3; i++) if ((zonen[i] || []).length === 0) return true;
  return false;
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
  const cd = source.name ? engine._getCardDB()[source.name] : null;
  const typ = String(cd?.cardType || '');
  if (/Creature|Artifact|Potion|Token/.test(typ)) return false;
  if (/Attack|Spell|Hero|Ability/.test(typ)) return true;
  if (quelleIstAttackOderSpell(engine, source, type)) return true;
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

  /** Nur für einen Helden, den der Reagierende nicht kontrolliert, der noch lebt, die Karte noch nicht trägt und eine freie Support Zone hat — und nur nach Attack, Spell oder Heldeneffekt/Ability. */
  afterDamageCondition(gs, pi, engine, target, targetHeroIdx, source, amount, type) {
    if (!target?.name || target.hp <= 0) return false;
    const zielPhys = gs.players.findIndex(ps => (ps.heroes || []).includes(target));
    if (zielPhys < 0) return false;
    if (engine.heroSideOf(zielPhys, target) === pi) return false;           // eigene Helden: nie (nur ein Nachteil)
    if (target.statuses?.[STATUS_NAME]) return false;                        // trägt Androphobia schon
    if (!hatFreieZone(gs.players[zielPhys], targetHeroIdx)) return false;    // kein Platz zum Anlegen
    return quelleZaehlt(engine, source, type);
  },

  /** Anlegen an den getroffenen Helden. `true` = liegt am Helden (die Engine legt sie dann NICHT ab); `false` → Ablage. */
  async afterDamageResolve(engine, pi, target, targetHeroIdx) {
    const gs = engine.gs;
    const seite = gs.players.findIndex(ps => (ps.heroes || []).includes(target));
    if (seite < 0) return false;
    if (!target?.name || target.hp <= 0) return false;

    engine._broadcastEvent('play_androphobia_dread', { owner: seite, heroIdx: targetHeroIdx });
    await engine._delay(ANIM_VOR_MS);

    const ctx = { _engine: engine, cardOwner: pi, card: null };
    const inst = await placeAttachment(ctx, CARD_NAME, { owner: seite, heroIdx: targetHeroIdx, slotIdx: 0 }, { skipEnterHook: true });
    if (!inst) {
      engine.log('androphobia_blocked', { player: gs.players[pi]?.username, hero: target.name });
      await engine._delay(ANIM_MS - ANIM_VOR_MS);
      return false;
    }
    const gesetzt = await androAnlegen(engine, pi, seite, targetHeroIdx);
    statusErgebnisBuchen(engine, inst, gesetzt, seite, targetHeroIdx, STATUS_NAME);   // Status-Immunität → Karte ruht, bis die Immunität endet
    engine.sync();
    await engine._delay(ANIM_MS - ANIM_VOR_MS);

    await engine.runHooks('onCardEnterZone', {
      enteringCard: inst, toZone: 'support', toHeroIdx: targetHeroIdx,
      _skipReactionCheck: true, _anhaengselAnleger: pi,
    });
    engine.log('androphobia_attached', { player: gs.players[pi]?.username, hero: target.name, applied: gesetzt });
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
};
