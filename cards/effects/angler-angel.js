// ═══════════════════════════════════════════
//  CARD EFFECT: "Angler Angel"
//  Creature (Summoning Magic Lv0, Normal) — 50 HP, kein ATK.
//
//  EFFECT (per cards.json):
//   "All damage your other Creatures inflict with their effects is
//    increased by 50."
//
//  ── ALS RULING 20.8. — NUR DIE ERSTE SCHADENSINSTANZ ──────────────
//  „Angler erhoeht nur die erste Schadens-Instanz jeder Creature.
//   Das heisst, dass z.B. ein Elven Leader oder 3-Headed Giant nur
//   mit dem ersten Schlag extra Schaden zufuegt. Gangsters Schaden
//   wird aber alles auf einmal zugefuegt, waere also komplett
//   erhoeht."
//
//  Daraus folgen zwei Aussagen, die zusammen die ganze Karte sind:
//
//   ① EIN Bonus je Kreatur JE ZUG. 3-Headed Giant darf dreimal pro
//     Zug feuern — nur der erste Schuss traegt die +50. Der Merker
//     ist die normale Rundensperre der Engine
//     (`claimHOPT('angler-boost:<instId>', pi)`), die sich mit dem
//     Zugwechsel von selbst wieder oeffnet.
//
//   ② Was GLEICHZEITIG faellt, ist EINE Instanz — und damit
//     vollstaendig erhoeht. Woran erkennt man „gleichzeitig"?
//     An der QUELLE:
//
//       · Ein Flaechenschlag baut EIN Quellobjekt und reicht es an
//         jeden Treffer weiter (`const source = {...}` und dann die
//         Schleife) — so machen es Exploding Skull, Carpet Bomblebee,
//         The Spawn Mother und auch Gangster Angel. Alle Treffer
//         teilen also dieselbe Objekt-IDENTITAET.
//       · Sequenzielle Treffer bauen je Schlag ein FRISCHES Objekt
//         (Elven Leader, 3-Headed Giant) oder schicken die
//         CardInstance selbst (`ctx.dealDamage` reicht `cardInstance`
//         durch) — dann greift die Gruppierung bewusst NICHT.
//
//     Dieselbe Annahme benutzt die Engine bereits selbst: die
//     `onAttackDeclare`-Nachzuendung im Stapelpfad gruppiert Eintraege
//     ueber `e.source !== src`, also ueber genau diese Identitaet.
//
//     Der Stapelpfad (`beforeCreatureDamageBatch`) braucht die
//     Kennzeichnung gar nicht: ein Stapel IST per Definition
//     gleichzeitig. Dort werden Eintraege mit derselben Quelle
//     zusammengefasst, egal welcher Art das Quellobjekt ist.
//
//  ── WELLE 11 (Q71/Q81, Al) — JEDER Treffer eines Mehrfachziel-Effekts ─
//  „Angler Angel verstaerkt explizit alle Treffer eines Effekts, der mehrere Ziele *gleichzeitig* trifft, inklusive beider
//   Salven von Assault Eagle, da diese technisch gesehen alle gleichzeitig durch denselben Effekt ausloesen."
//  Die Quellen-Identitaet reicht dafuer nicht (Helden werden mit der CardInstance getroffen, Kreaturen mit je einem neuen
//  Literal): die Treffer einer Mehrfachtreffer-Klammer (`engine._multiHitScope`) bzw. einer Effekt-Gruppe (`engine._anglerGruppe`,
//  Assault Eagle: beide Salven) teilen sich die Entscheidung. Sequenzielle Einzeltreffer (Elven Leader, 3-Headed Giant) bleiben
//  beim Ruling 20.8.: nur der erste Schlag.
//
//  ── Zwei Hooks, weil es zwei Schadenswege gibt ────────────────────
//  Helden laufen ueber `beforeDamage`, Kreaturen ueber
//  `beforeCreatureDamageBatch` — dasselbe Paar wie bei Minocrete War
//  Counselor, an dem sich dieses Modul orientiert.
//
//  ── Stapeln zweier Angler ─────────────────────────────────────────
//  Die Karte ist kein Singleton, zwei Exemplare geben also +100. Damit
//  das mit der Rundensperre zusammengeht, wird die ENTSCHEIDUNG
//  („darf diese Instanz erhoeht werden?") einmal getroffen und am
//  Hook-Kontext bzw. am Stapel-Eintrag vermerkt; jeder Angler liest
//  sie und legt seine eigenen +50 drauf. Ohne das haette der zweite
//  Angler die bereits verbrauchte Sperre gesehen und nichts getan.
//
//  ── Was NICHT erhoeht wird ────────────────────────────────────────
//  · Schaden des Anglers selbst („other Creatures").
//  · Schaden gegnerischer Kreaturen.
//  · Statusschaden (Brand-/Gift-Ticks) — das ist kein Schaden, den die
//    Kreatur „mit ihrem Effekt zufuegt", sondern ein wiederkehrender
//    Tick. Die Engine schreibt solche Ticks ohnehin `Burn`/`Poison` als
//    Quelle zu; der Ausschluss ist der Guertel dazu.
//  · Schaden, der AUSDRUECKLICH als Angriff eines Helden faellt
//    (`type: 'attack'`, Infected Greatmaw) — dort ist der Held die
//    Quelle, nicht die Kreatur.
//  · Ein Treffer mit 0 Schaden verbraucht die Rundensperre nicht.
//
//  ── KORREKTUR v519 (Als Befund: Aggressive Town Guard) ────────────
//  Bis v518 filterte dieses Modul auf `type === 'creature'`. Das ist
//  zwar die haeufigste Kennung (44 Kreaturmodule), aber eben NICHT die
//  einzige: 12 Module schicken `other`, 4 schicken `normal` (darunter
//  Aggressive Town Guard) und 2 `destruction_spell`. Die Aura griff
//  also bei einem Fuenftel der Kreaturen nicht.
//
//  Der Schadenstyp ist damit als Erkennungsmerkmal untauglich. Die
//  tragende Pruefung ist ohnehin die QUELLE: steht im Kartenkatalog
//  eine Creature unter meiner Kontrolle? Statt einer Positivliste
//  steht jetzt eine kurze AUSSCHLUSSLISTE dagegen — so faellt eine
//  kuenftige Kreatur mit einem neuen Typ nicht wieder durchs Raster.
// ═══════════════════════════════════════════

const { hasCardType, quellStempel, schadenKommt } = require('./_hooks');

const CARD_NAME = 'Angler Angel';
const BONUS = 50;
/**
 * Schadensarten, die NICHT „mit ihrem Effekt zugefuegt" sind.
 * Bewusst eine Ausschluss- statt einer Positivliste — siehe Kopf.
 */
// 'hero' (v905): Schaden aus einem HELDEN-Effekt. Die tragende Pruefung
// ist ohnehin die Quelle (steht dort eine Creature unter meiner
// Kontrolle?) — der Eintrag ist der Guertel dazu, genau wie 'attack'.
const KEIN_EFFEKTSCHADEN = new Set(['attack', 'hero', 'poison', 'fire', 'burn', 'status']);

/**
 * Ist das Quellobjekt eine langlebige CardInstance (so reicht
 * `ctx.dealDamage` die Karte selbst durch) statt eines pro Schlag
 * gebauten Literals? Nur Literale duerfen als „gleichzeitig"
 * gruppiert werden — eine CardInstance lebt das ganze Spiel und
 * wuerde jeden spaeteren Schlag derselben Kreatur mitziehen.
 */
function istInstanzObjekt(quelle) {
  return !!(quelle && typeof quelle.id === 'string' && typeof quelle.zone === 'string');
}

/** Die Kreatur hinter einer Schadensquelle finden (fuer den Zaehlschluessel). */
function quellKreatur(engine, quelle) {
  if (!quelle) return null;
  if (istInstanzObjekt(quelle)) return quelle;
  if (quelle.cardInstance?.id) return quelle.cardInstance;
  const stempel = quellStempel(engine, quelle);   // Literal: die Kopie, deren Effekt gerade trifft (auch aus dem Jenseits)
  if (stempel) return stempel.inst || { id: stempel.id };
  const besitzer = quelle.controller ?? quelle.owner;
  if (!Number.isInteger(besitzer)) return null;
  return (engine.cardInstances || []).find(c =>
    c.zone === 'support' && !c.faceDown && c.name === quelle.name
    && (c.controller ?? c.owner) === besitzer
    && (quelle.heroIdx == null || quelle.heroIdx < 0 || c.heroIdx === quelle.heroIdx)
    && (quelle.heroOwner == null || engine.physicalSide(c) === quelle.heroOwner)
  ) || null;
}

/**
 * Schluessel der Rundensperre. Bevorzugt die Instanz-Id, damit zwei
 * Exemplare derselben Kreatur getrennte Budgets haben; ist die Kreatur
 * nicht mehr auffindbar (Todes-Trigger wie Exploding Skull, der seinen
 * Schaden aus dem Jenseits austeilt), traegt der Name den Schluessel.
 */
function budgetSchluessel(engine, quelle) {
  const inst = quellKreatur(engine, quelle);
  if (inst?.id) return `angler-boost:${inst.id}`;
  const besitzer = quelle?.controller ?? quelle?.owner ?? -1;
  return `angler-boost:${besitzer}:${quelle?.heroIdx ?? -1}:${quelle?.name || '?'}`;
}

/** Stammt der Schaden von einer ANDEREN Kreatur unter meiner Kontrolle? */
function vonAndererEigenerKreatur(engine, quelle, pi, selbstId) {
  if (!quelle?.name) return false;
  // Wer die Kreatur FÜHRT, nicht die Brettseite und nicht, wer sie gelegt hat: 500 Piranhas, Powder Keg und Man-Eater Birds nennen in `owner` ihren ursprünglichen Besitzer.
  const karte = quelle.cardInstance;
  const besitzer = karte && (karte.zone === 'support' || quelle.controller == null) ? (karte.controller ?? karte.owner) : (quelle.controller ?? quelle.owner ?? -1);
  if (besitzer !== pi) return false;
  const cd = engine._getCardDB()[quelle.name];
  if (!cd || !hasCardType(cd, 'Creature')) return false;
  const inst = quellKreatur(engine, quelle);
  if (inst?.id && selbstId && inst.id === selbstId) return false;   // „other"
  // Kein Instanzfund (Todes-Trigger): der Name genuegt, um sich
  // selbst auszuschliessen.
  if (!inst && quelle.name === CARD_NAME) return false;
  return true;
}

/**
 * Die eigentliche Regel. Wird pro Schadensvorgang GENAU EINMAL
 * entschieden und am Traeger (Hook-Kontext bzw. Stapel-Eintrag)
 * vermerkt, damit ein zweiter Angler dieselbe Entscheidung liest,
 * statt die Rundensperre erneut zu befragen.
 *
 * @param traeger  Hook-Kontext (Held) oder Stapel-Eintrag (Kreatur)
 */
function darfErhoehen(engine, traeger, quelle, pi) {
  if (traeger._anglerEntscheidung !== undefined) return traeger._anglerEntscheidung;

  const turn = engine.gs.turn;
  let erlaubt;
  // ★ Welle 11 (Q71/Q81, Al: „Angler Angel verstärkt explizit alle Treffer eines Effekts, der mehrere Ziele *gleichzeitig* trifft,
  // inklusive beider Salven von Assault Eagle"): gleichzeitig = innerhalb derselben Mehrfachtreffer-Klammer (`beginAoeStrike` /
  // `beginMultiHit`: aoeHit, dealDamageToTargets, Jiggles, Land Sharks, Eagle …) oder derselben Effekt-Gruppe (`engine._anglerGruppe`,
  // Eagle: beide Salven). Der erste Treffer bucht die Rundensperre und merkt den Schluessel an der Klammer; jeder weitere Treffer
  // derselben Kreatur in dieser Klammer — auch mit CardInstance als Quelle (`ctx.dealDamage`) — ist ebenfalls erhoeht.
  const schluessel = budgetSchluessel(engine, quelle);
  const klammern = [engine._multiHitScope, engine._anglerGruppe].filter(Boolean);
  if (!istInstanzObjekt(quelle) && quelle._anglerInstanz === turn) {
    // Weiterer Treffer DERSELBEN gleichzeitigen Instanz.
    erlaubt = true;
  } else if (klammern.some(k => k._anglerGebucht?.has(schluessel))) {
    erlaubt = true;
  } else if (engine.claimHOPT(schluessel, pi)) {
    erlaubt = true;
    // Nur Literale markieren — siehe `istInstanzObjekt`.
    if (!istInstanzObjekt(quelle)) quelle._anglerInstanz = turn;
    for (const k of klammern) (k._anglerGebucht || (k._anglerGebucht = new Set())).add(schluessel);
  } else {
    erlaubt = false;
  }

  traeger._anglerEntscheidung = erlaubt;
  return erlaubt;
}

/** Ein Treffer auf einen Helden (normal wie True Damage). */
function heldenTreffer(ctx) {
  const inst = ctx.card;
  if (!inst || inst.zone !== 'support') return;
  if (KEIN_EFFEKTSCHADEN.has(ctx.type)) return;
  if (!schadenKommt(ctx)) return;                // 0 verbraucht nichts
  if (ctx.spiegelschaden) return;                // Spielgestalter 23.12.2026: Deepsea Sirens Spiegelschaden wird nicht erhöht
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  if (!vonAndererEigenerKreatur(engine, ctx.source, pi, inst.id)) return;
  const neuEntschieden = ctx._anglerEntscheidung === undefined;
  const erlaubt = darfErhoehen(engine, ctx, ctx.source, pi);
  if (neuEntschieden) ctx.setFlag('_anglerEntscheidung', erlaubt);   // jeder Zuhörer bekommt einen eigenen Kontext: nur so liest der zweite Angler die Entscheidung
  if (!erlaubt) return;

  // flat Bonus (Punkt vor Strich: wird NACH Multiplikatoren addiert)
  ctx.modifyAmount(BONUS);
  const neu = ctx.amount;
  engine.log('angler_boost', {
    player: engine.gs.players[pi]?.username,
    source: ctx.source?.name, target: ctx.target?.name,
    bonus: BONUS, newAmount: neu,
  });
}

module.exports = {
  activeIn: ['support'],

  /** Vorschau in Zielwahlen (`engine.estimateDamage`): +50, solange die erste Schadensinstanz dieser Creature in diesem Zug noch aussteht (liest die Rundensperre nur). */
  schadensBonusFlach: true,
  estimateCreatureDamageBonus(engine, inst, quelle, damage) {
    const pi = inst.controller ?? inst.owner;
    if (!(damage > 0) || !vonAndererEigenerKreatur(engine, quelle, pi, inst.id)) return damage;
    const schluessel = budgetSchluessel(engine, quelle);
    const frei = engine.gs.hoptUsed?.[`${schluessel}:${pi}`] !== engine.gs.turn || [engine._multiHitScope, engine._anglerGruppe].some(k => k?._anglerGebucht?.has(schluessel));
    return frei ? damage + BONUS : damage;
  },

  hooks: {
    /** Heldenschaden anderer eigener Kreaturen erhoehen. */
    beforeDamage: heldenTreffer,

    /** True Damage (Glasowt): „cannot be reduced or negated" schützt nur vor Senkungen, erhöhen geht. */
    beforeTrueDamage: heldenTreffer,

    /**
     * Kreaturenschaden (Stapelpfad). Ein Stapel ist per Definition
     * gleichzeitig: Eintraege mit derselben Quelle teilen sich hier
     * eine Entscheidung, unabhaengig von der Art des Quellobjekts.
     */
    beforeCreatureDamageBatch: (ctx) => {
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const proQuelle = new Map();

      for (const e of (ctx.entries || [])) {
        if (e.cancelled) continue;
        if (e.isStatusDamage) continue;                // Brand-/Gift-Tick
        if (KEIN_EFFEKTSCHADEN.has(e.type)) continue;
        if (!schadenKommt(e)) continue;
        if (!vonAndererEigenerKreatur(engine, e.source, pi, inst.id)) continue;

        // Erster Eintrag dieser Quelle entscheidet fuer den ganzen Stapel.
        let erlaubt = proQuelle.get(e.source);
        if (erlaubt === undefined) {
          erlaubt = darfErhoehen(engine, e, e.source, pi);
          proQuelle.set(e.source, erlaubt);
        } else if (e._anglerEntscheidung === undefined) {
          e._anglerEntscheidung = erlaubt;
        }
        if (!erlaubt) continue;

        if (typeof e.modifyAmount === 'function') e.modifyAmount(BONUS); else e.amount += BONUS;   // als Zuschlag, nicht absolut (sonst verfielen gesammelte Senkungen)
        engine.log('angler_boost', {
          player: engine.gs.players[pi]?.username,
          source: e.source?.name, target: e.inst?.name,
          bonus: BONUS, newAmount: e.amount,
        });
      }
    },
  },
};
