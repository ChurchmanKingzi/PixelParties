// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Structure Deck „Depths of the Cosmos" (Blackstache, Argos, Cooldin) und jedes andere Argos-Deck ohne Alice mit Analyzer im Deck
//
//  Spielgestalter 26.12.2026: „Die Regeln, die für das andere Cosmic-Deck schon gelten, sollten, sofern applicable, auch für das Structure Deck gelten!" — darum entscheidet überall
//  `_leitplanke-cosmic-observer.js` (Rangliste, Counter-Reserve, Umschichten, Tokens legen, Gerrymander, Token-Schaden, Mulligan, Idol-Gold, Life-Searcher nie aus der Hand).
//  Hier steht nur, was für dieses Deck anders vorgegeben ist oder beim Boss fehlt (alle Vorgaben 26.12.2026):
//   · Siegplan: so früh wie möglich so viele Invader Tokens wie möglich.
//   · Tokens zuerst in die Zonen des GEGNERS (er kann dann nichts mehr beschwören) — außer gegen Alice oder Decks, die eigene Creatures opfern können: dann Boss-Regel 7 (eigene zuerst).
//   · Summoning Magic wie beim Boss nie auf Stufe 3; Reihenfolge: erst Argos auf 2, dann Blackstache.
//   · Cooldin legt The Cosmic Depths immer, auch wenn der Gegner sie mitbenutzt; ihr Effekt läuft jede Runde (Futter: Invader und überzählige Handkarten).
//  Aus der Beobachtung: kein Zug ohne Beschwörung, solange eine Creature auf der Hand liegt; Argos' letzte freie Zone freihalten; Deepsea Idol und Cosmic Malfunction wirklich spielen;
//  einen gestohlenen Analyzer/Gatherer zurückholen (mit eigenen Countern ist der Gegner gegen Tokens immun).
// ═══════════════════════════════════════════

'use strict';

const Observer = require('./_leitplanke-cosmic-observer');
const Treffer = require('./_treffer-plan');
const V = new Set((process.env.PP_COSM || '').split(','));   // MESSUNG

const MAIN1 = 2;
const ARGOS = 'Argos, the Eye of the Cosmos', ALICE = 'Alice, the Puppeteer Girl', COOLDIN = 'Cooldin, King of Coolness';
const ANALYZER = 'Analyzer from the Cosmic Depths', GATHERER = 'Gatherer from the Cosmic Depths', LIFE = 'Life-Searcher from the Cosmic Depths', INVADER = 'Invader from the Cosmic Depths';
const GERRY = 'Gerrymander', TOKEN = 'Invader Token', AREA = 'The Cosmic Depths', MALF = 'Cosmic Malfunction', DIVINE = 'Divine Gift of the Guardian', IDOL = 'Deepsea Idol';
const SM = 'Summoning Magic', ALCHEMY = 'Alchemy', GLOVE = 'Magnetic Glove', MAGPOTION = 'Magnetic Potion', GEAR = 'Dark Gear', COFFEE = 'Coffee', RESUS = 'Resuscitation Potion';
const ANGLER = 'Angler Angel', ELEPHANT = 'Taunting Elephant', DEMON = 'Skeleton Demon', SMUGGLER = 'Dirty Smuggler', JEWEL = 'The Sacred Jewel', CHEESE = 'Cute Cheese', PRESENT = 'Birthday Present', LAMP = 'Magic Lamp', TEARS = 'Tears of Creation', GRAVEYARD = 'Graveyard of Limited Power', WELL = 'Crystal Well';
const INFIL = 'Infiltration', TERROR = 'Terror', BLACKSTACHE = 'Blackstache, Scourge of the Pixel Seas';
const SLIME = 'Hardy Slime', SEAGULLS = 'Crying Seagulls', DUMMY = 'Test Dummy', MANIPULATION = 'Cosmic Manipulation';
const FROLAKE = 'Frolake', WACHE = 'Aggressive Town Guard', DRILL = 'Drill Sergeant', MIMIC = 'Mimic', BALANCE = 'Divine Gift of Balance', NIESEN = 'Rocket Sneeze', RITTER = 'Lamenting Knight', TODESRITTER = 'Skeleton Death Knight', HEILER = 'Skeleton Healer', ZAEH = 'Toughness', NECRO = 'Necromancy', BOTTLE = 'Monster in a Bottle';
const VERSTAERKER = [ANGLER, ELEPHANT, DEMON, SMUGGLER, SLIME, SEAGULLS, DUMMY, FROLAKE, WACHE, DRILL, MIMIC, RITTER, TODESRITTER, HEILER], STUFE0 = [ANGLER, SLIME, SEAGULLS, DUMMY, WACHE, MIMIC];
const LEGBAR = [ANALYZER, GATHERER, GERRY, ...VERSTAERKER];   // aus der Hand beschwören wir nur diese (Life-Searcher nie, Boss-Regel 4; Invader nur über Argos und Life-Searcher)

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi).hand || [];
const anzahl = (l, n) => (l || []).reduce((s, c) => s + (c === n ? 1 : 0), 0);
const lebt = (h) => !!h?.name && h.hp > 0;
const heldIdx = (engine, pi, name) => (spieler(engine, pi).heroes || []).findIndex(h => (h?.baseName || h?.name) === name);
const abilityStufe = (engine, pi, hi, name) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === name)?.length || 0;
const eigene = (engine, pi, name) => engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && c.name === name && (c.controller ?? c.owner) === pi).length;
const tokens = (engine) => engine.cardInstances.filter(c => c.zone === 'support' && c.name === TOKEN).length;
const areaLiegt = (engine, pi) => (engine.gs.areaZones?.[pi] || []).includes(AREA);
const freieZonen = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || [[], [], []]).slice(0, 3).filter(z => (z || []).length === 0).length;

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi], namen = (ps?.heroes || []).map(h => h?.baseName || h?.name);
  return namen.includes(ARGOS) && !namen.includes(ALICE) && [...(ps.mainDeck || []), ...(ps.hand || [])].includes(ANALYZER);
}

/** Ein Hero hat drei Ability-Plätze: der letzte freie gehört Summoning Magic, solange er noch keins hat (sonst liegen seine Support Zones die ganze Partie brach und nach Argos' Tod beschwört niemand mehr). */
const platzFuerSm = (engine, pi, hi) => abilityStufe(engine, pi, hi, SM) > 0 || (spieler(engine, pi).abilityZones?.[hi] || []).filter(z => !(z || []).length).length > 1;
/** Kann der Held `hi` die Creature normal beschwören (Stufe, Sperren, freie Zone)? */
function kannBeschwoeren(engine, pi, hi, name) {
  const cd = engine._getCardDB()[name];
  try { return !!cd && freieZonen(engine, pi, hi) > 0 && !!require('./_summon-eligibility').canHeroSummon(engine, pi, hi, cd, { physOwner: pi, quelle: 'deck' }); } catch { return false; }
}
const wirte = (engine, pi, name) => (spieler(engine, pi).heroes || []).map((_, i) => i).filter(i => kannBeschwoeren(engine, pi, i, name));

/** Wie gut ist diese Creature jetzt? Cosmic-Depths-Karten nach der Rangliste des Bosses; Angler Angel (+50 je Token) und Taunting Elephant (40 je Creature ohne aktiven Effekt) wachsen mit den Tokens. */
function rang(engine, pi, n) {
  const T = tokens(engine), da = eigene(engine, pi, n), motor = eigene(engine, pi, ANALYZER) + eigene(engine, pi, GATHERER);
  if (n === ANALYZER) return [150, 108, 86, 60][Math.min(3, da)];                                     // jeder Motor mehr bringt jede Runde Tokens: zuerst und mehrfach
  if (n === GATHERER) return [motor ? 100 : 84, 70, 45, 30][Math.min(3, da)];
  if (n === GERRY) return (T >= 2 ? 78 : 42) - 60 * da;
  if (n === ANGLER) return 40 + 28 * Math.min(6, T) - 25 * da;
  if (n === ELEPHANT) return Math.min(150, 26 * (T + eigene(engine, pi, GERRY) + eigene(engine, pi, ANGLER))) - 30 * da;
  if (n === DEMON) return motor ? 78 - 25 * da : 50;
  if (n === SMUGGLER) return motor && (spieler(engine, pi).gold || 0) < 12 ? 76 - 60 * da : 20;
  if (n === SLIME) return motor >= 2 || T >= 2 ? 70 : 45;
  if (n === SEAGULLS || n === DUMMY) return motor >= 1 ? 66 - 20 * da : 40;
  if (n === FROLAKE) return 94 - 60 * da;                                                             // zieht zwei Karten und füllt die Hand jede Runde auf vier auf: die Hand ist sonst fast immer leer
  if (n === WACHE) return 74 + 22 * eigene(engine, pi, ANGLER) - 8 * da + ((spieler(engine, pi)._creaturesSummonedThisTurn || 0) === 0 ? 80 : 0);   // als erste Creature des Zuges gratis, darum vor allen anderen
  if (n === DRILL) return hand(engine, pi).filter(c => LEGBAR.includes(c) && c !== GATHERER && c !== ELEPHANT && c !== DRILL).length ? 90 - 60 * da : 52 - 40 * da;
  if (n === MIMIC) return 72 - 30 * da;
  if (n === RITTER) return (fehltHp(engine, pi) >= 100 ? 112 : 80) - 34 * da;                         // heilt jede Runde den halben Maximalwert eines Heroes: so lange leben, bis die Tokens gewinnen
  if (n === HEILER) return (fehltHp(engine, pi) >= 100 ? 88 : 56) - 30 * da;
  if (n === TODESRITTER) return 92 - 30 * da;
  return Observer.rangVon(engine, pi, n);
}
/**
 * Karten des Gegners, die Change Counter tragen oder sammeln (meist ein per Dark Gear gestohlener Analyzer): Solange eine davon liegt, treffen ihn unsere Tokens NIE — jede unserer Ziehkarten gibt ihr einen neuen Counter.
 * Beobachtet 2.1.2027: Fast die Hälfte aller Gegnerzüge mit Tokens blieb deshalb ohne Wirkung. Zurückholen oder zerstören geht darum allem anderen vor.
 */
function stoerer(engine, pi) {
  const cc = require('./_cosmic-shared').getChangeCounters;
  return engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === engine.opponentOf(pi) && ([ANALYZER, GATHERER].includes(c.name) || cc(c) > 0));
}
/**
 * Reihenfolge im Zug (Beobachtung 2.1.2027: Crystal Well lief vor der neuen Creature, das Jewel nach den Tokens — beide Counter verfielen). Jeder Zieher des Gegners gibt JEDEM Analyzer und Gatherer einen Counter,
 * darum: Argos und die Creature der Action Phase → Crystal Well → Jewel (danach ziehen wir nicht mehr) → Tokens. Alles ab Crystal Well gehört in die Main Phase 2.
 */
const motoren = (engine, pi) => eigene(engine, pi, ANALYZER) + eigene(engine, pi, GATHERER);
function motorKommt(engine, pi) {
  return engine.gs.currentPhase === MAIN1 && [ANALYZER, GATHERER].some(n => hand(engine, pi).includes(n) && wirte(engine, pi, n).length);
}
function wellOffen(engine, pi) {
  try { return (engine.getActivatableAreas(pi) || []).some(a => a.areaName === WELL && a.canActivate) && !!wellGabe(engine, pi); } catch { return false; }
}
function infilOffen(engine, pi) {
  const ps = spieler(engine, pi);
  return engine.gs.hoptUsed?.[`free-ability:${INFIL}:${pi}`] !== engine.gs.turn && !ps.handLocked && (spieler(engine, engine.opponentOf(pi)).mainDeck || []).length > 1
    && (ps.heroes || []).some((h, i) => lebt(h) && abilityStufe(engine, pi, i, INFIL) > 0 && !h.statuses?.frozen && !h.statuses?.stunned && !h.statuses?.negated);
}
function jewelOffen(engine, pi) {
  const ps = spieler(engine, pi);
  if (!hand(engine, pi).includes(JEWEL) || ps.drawLocked || ps.handLocked || engine.gs.currentPhase === MAIN1 || motoren(engine, pi) < (tokens(engine) ? 1 : 2)) return false;
  try { return !(engine.getUnactivatableArtifacts(pi) || []).includes(JEWEL); } catch { return false; }
}
/** Darf das Jewel jetzt? In Main Phase 2, sobald kein eigener Ziehen-Effekt mehr offen ist. */
function jewelDarf(engine, pi) {
  const gift = (spieler(engine, pi).permanents || []).some(x => x.name === BALANCE) && hand(engine, pi).length < hand(engine, engine.opponentOf(pi)).length;
  return jewelOffen(engine, pi) && !wellOffen(engine, pi) && !gift;
}
/** Größter HP-Verlust eines eigenen lebenden Heroes */
const fehltHp = (engine, pi) => Math.max(0, ...(spieler(engine, pi).heroes || []).filter(lebt).map(h => (h.maxHp || h.hp) - h.hp));
/** Lohnt Graveyard of Limited Power mehr als The Cosmic Depths? Jeder Token trifft dann für 50 mehr, solange der Gegner die größere Ablage hat; außerdem verliert er The Cosmic Depths. */
function friedhofLohnt(engine, pi) {
  return tokens(engine) >= 2 && (spieler(engine, engine.opponentOf(pi)).discardPile || []).length > (spieler(engine, pi).discardPile || []).length + 1;
}
/** Haben alle Creatures des Gegners (Hand und Deck) dieselbe Stufe, und er kontrolliert noch keine davon? Dann schenkt ihm The Cosmic Depths eine Creature — warten, bis eine liegt (Spielgestalter 2.1.2027). */
function areaZuFrueh(engine, pi) {
  const oi = engine.opponentOf(pi), ps = spieler(engine, oi), D = engine._getCardDB();
  const st = new Set([...(ps.mainDeck || []), ...(ps.hand || [])].map(n => D[n]).filter(c => c?.cardType === 'Creature').map(c => c.level || 0));
  return st.size === 1 && !engine.cardInstances.some(c => c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === oi && D[c.name]?.cardType === 'Creature' && st.has(D[c.name].level || 0));
}
/** Welche Area soll Cooldin jetzt legen? null = keine. Crystal Well: wir schenken jede Runde eine Lastkarte und ziehen dafür — das gibt jedem Analyzer und Gatherer einen Counter, und noch einen, wenn der Gegner ihn selbst benutzt. */
function wunschArea(engine, pi) {
  const vorrat = new Set([...hand(engine, pi), ...(spieler(engine, pi).mainDeck || []), ...(engine.gs.areaZones?.[pi] || [])]);
  if (vorrat.has(GRAVEYARD) && friedhofLohnt(engine, pi)) return GRAVEYARD;
  if (vorrat.has(WELL) && (V.has('wellimmer') || eigene(engine, pi, ANALYZER) + eigene(engine, pi, GATHERER) > 0)) return WELL;
  return vorrat.has(AREA) && !areaZuFrueh(engine, pi) && !V.has('noarea') ? AREA : null;
}
/** Creatures ohne eigene Zahl der Beschwörungsstufe (Level 0) stören Argos nicht: zum Hero mit den meisten HP, der nicht Argos ist (bei einem besiegten Hero wirken sie nicht). */
function nebenWirt(engine, pi, n) {
  const A = heldIdx(engine, pi, ARGOS), H = spieler(engine, pi).heroes;
  return wirte(engine, pi, n).sort((a, b) => (a === A) - (b === A) || H[b].hp - H[a].hp)[0] ?? -1;
}

/**
 * Main Phase 1: Die Aktion gehört einer Creature aus der Hand. Liegt für sie insgesamt nur noch EINE Zone frei, darf sie vorher niemand zustellen (Token, The Cosmic Depths).
 * Liefert die Heroes, deren letzte Zone freigehalten wird ([] = nichts freizuhalten).
 */
function aktionsZone(engine, pi) {
  if (engine.gs.currentPhase !== MAIN1 || engine.gs.activePlayer !== pi) return [];
  const db = engine._getCardDB(), heroes = new Set();
  for (const n of new Set(hand(engine, pi))) if (LEGBAR.includes(n) && !STUFE0.includes(n) && db[n]) for (const i of wirte(engine, pi, n)) heroes.add(i);
  return [...heroes].reduce((s, i) => s + freieZonen(engine, pi, i), 0) === 1 ? [...heroes] : [];
}
const freiGesamt = (engine) => engine.gs.players.reduce((s, ps, p) => s + (ps.heroes || []).reduce((x, h, i) => x + (h?.name ? freieZonen(engine, p, i) : 0), 0), 0);

/** Kann der Gegner beliebige eigene Creatures opfern? Nur offen Sichtbares: Heroes, Abilities, Brett, Ablage- und Löschstapel. */
const OPFERT = /sacrific\w*\s+(?:(?:a|an|another|one or more|\d+(?: or more)?|up to \d+)\s+)?(?:other\s+)?(?:Creatures?|targets?)\b/i;
function gegnerOpfert(engine, pi) {
  const oi = engine.opponentOf(pi), ps = spieler(engine, oi), D = engine._getCardDB();
  const offen = [...(ps.heroes || []).map(h => h?.name), ...(ps.abilityZones || []).flat(2), ...(ps.discardPile || []), ...(ps.deletedPile || []),
    ...engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && c.originalOwner === oi).map(c => c.name)];
  return [...new Set(offen)].some(n => n && OPFERT.test(D[n]?.effect || ''));
}
/** Tokens zuerst zum Gegner? Nicht gegen eine lebende Alice (gleichnamige Creatures teilen sich dort eine Zone) und nicht, wenn er die Tokens opfern könnte. */
const tokensZumGegner = (engine, pi) => !(spieler(engine, engine.opponentOf(pi)).heroes || []).some(h => (h?.baseName || h?.name) === ALICE && h.hp > 0) && !gegnerOpfert(engine, pi);

// ── Handkarten ───────────────────────────────────────────────────────────────

/** Behalte-Wert einer Handkarte; unter 40 ist sie Futter für The Cosmic Depths, Leadership und Life-Searcher. */
function behalten(engine, pi, n) {
  const ps = spieler(engine, pi), da = anzahl(hand(engine, pi), n), A = heldIdx(engine, pi, ARGOS), C = heldIdx(engine, pi, COOLDIN);
  switch (n) {
    case INVADER: return (ps.mainDeck || []).includes(INVADER) ? 4 : 45;                          // Argos und Life-Searcher holen ihn aus dem Deck
    case LIFE: return 8;
    case AREA: return areaLiegt(engine, pi) || (C >= 0 && lebt(ps.heroes[C])) ? 3 : 60;           // Cooldin holt sie selbst
    case ANALYZER: return 95 - 8 * (da - 1);
    case GATHERER: return 85 - 12 * (da - 1);
    case ANGLER: return 88 - 10 * (da - 1); case ELEPHANT: return 76 - 20 * (da - 1); case DEMON: case SMUGGLER: return 70 - 20 * (da - 1); case SLIME: case SEAGULLS: case DUMMY: return 52 - 16 * (da - 1); case MANIPULATION: return 66 - 30 * (da - 1);
    case JEWEL: return 80; case CHEESE: case PRESENT: return 74; case LAMP: case TEARS: return 82; case INFIL: return abilityHeld(engine, pi, INFIL) >= 0 ? 84 : 12; case TERROR: return abilityHeld(engine, pi, TERROR) >= 0 ? 60 : 8; case GRAVEYARD: case WELL: return 4;
    case FROLAKE: return (eigene(engine, pi, FROLAKE) ? 54 : 92) - 24 * (da - 1); case WACHE: return 72 - 10 * (da - 1); case DRILL: return (eigene(engine, pi, DRILL) ? 44 : 78) - 24 * (da - 1); case MIMIC: return 68 - 20 * (da - 1);
    case NECRO: return abilityHeld(engine, pi, NECRO) >= 0 ? 80 - 20 * (da - 1) : 34 - 14 * (da - 1); case BOTTLE: return 84;
    case RITTER: case TODESRITTER: return 90 - 18 * (da - 1); case HEILER: return 70 - 20 * (da - 1); case ZAEH: return 62 - 8 * (da - 1);
    case BALANCE: return (ps.permanents || []).some(x => x.name === BALANCE) ? 3 : 96 - 90 * (da - 1); case NIESEN: return tokens(engine) ? 66 - 22 * (da - 1) : 42 - 10 * (da - 1);
    case GERRY: return (eigene(engine, pi, GERRY) ? 20 : 90) - 60 * (da - 1);
    case SM: return smNutzen(engine, pi) - 15 * (da - 1);
    case ALCHEMY: return (C >= 0 && lebt(ps.heroes[C]) && abilityStufe(engine, pi, C, ALCHEMY) < 3 ? 55 : 10) - 12 * (da - 1);
    case MALF: case DIVINE: case IDOL: return (LEGBAR.concat(TOKEN, INVADER).some(c => eigene(engine, pi, c)) ? 72 : 46) - 34 * (da - 1);   // Schutzkarten zuletzt (Boss-Regel 8), Doppelte sind Futter
    case COFFEE: return (ps.heroes || []).some(h => lebt(h) && (h.statuses?.frozen || h.statuses?.stunned || h.statuses?.negated)) ? 60 : 12;
    case GLOVE: return (ps.gold || 0) >= 6 ? 70 : 38;
    case GEAR: return stoerer(engine, pi).length ? 130 : 76 - 30 * (da - 1);   // eine auf der Hand behalten: für den Fall, dass er unseren Analyzer stiehlt
    case RESUS: return (ps.heroes || []).some(h => h?.name && h.hp <= 0) ? 80 : 32;
    default: return 45;
  }
}
function smNutzen(engine, pi) {
  const A = heldIdx(engine, pi, ARGOS), ps = spieler(engine, pi);
  if (A >= 0 && lebt(ps.heroes[A]) && abilityStufe(engine, pi, A, SM) < 2) return 88;
  // Der zweite Beschwörer: dringend, sobald Argos' Zonen knapp werden — sonst bleiben Creatures auf der Hand liegen.
  if ((ps.heroes || []).some((h, i) => lebt(h) && i !== A && h.name !== COOLDIN && abilityStufe(engine, pi, i, SM) < 1)) return A >= 0 && lebt(ps.heroes[A]) && freieZonen(engine, pi, A) > 1 ? 65 : 96;
  const C = heldIdx(engine, pi, COOLDIN);
  if (!V.has('ocsm') && C >= 0 && lebt(ps.heroes[C]) && abilityStufe(engine, pi, C, SM) < 1 && engine.canAttachAbilityToHero(pi, SM, C)) return 74;   // dritter Beschwörer: sonst liegen seine drei Zonen brach
  return 30;
}
/** Wohin gehören Infiltration (eine Stufe genügt) und Terror (Blackstache auf 3)? -1 = nirgends */
function abilityHeld(engine, pi, n) {
  const ps = spieler(engine, pi), geht = (i) => { try { return lebt(ps.heroes[i]) && !ps.abilityGivenThisTurn?.[i] && !!engine.canAttachAbilityToHero(pi, n, i); } catch { return false; } };
  if (n === TERROR) { const b = heldIdx(engine, pi, BLACKSTACHE); return b >= 0 && abilityStufe(engine, pi, b, TERROR) < 3 && geht(b) ? b : -1; }
  if (n === NECRO) {   // ein Hero mit Summoning Magic und freien Zonen; Stufe 2 genügt (Gatherer)
    const da = ps.heroes.findIndex((h, i) => lebt(h) && abilityStufe(engine, pi, i, NECRO) > 0);
    if (da >= 0) return abilityStufe(engine, pi, da, NECRO) < 2 && geht(da) ? da : -1;
    return ps.heroes.map((_, i) => i).filter(i => geht(i) && abilityStufe(engine, pi, i, SM) > 0).sort((a, b) => freieZonen(engine, pi, b) - freieZonen(engine, pi, a) || ps.heroes[b].hp - ps.heroes[a].hp)[0] ?? -1;
  }
  if (ps.heroes.some((h, i) => lebt(h) && abilityStufe(engine, pi, i, INFIL))) return -1;
  return ps.heroes.map((_, i) => i).filter(i => geht(i) && (i === heldIdx(engine, pi, COOLDIN) || V.has('altplatz') || platzFuerSm(engine, pi, i))).sort((a, b) => ps.heroes[b].hp - ps.heroes[a].hp)[0] ?? -1;
}
const nachWert = (engine, pi, idx) => (idx || hand(engine, pi).map((_, i) => i)).map(i => ({ i, n: hand(engine, pi)[i] })).filter(x => x.n != null).map(x => ({ ...x, w: behalten(engine, pi, x.n) })).sort((a, b) => a.w - b.w);

/** Crystal Well: die wertloseste Karte verschenken, mit eigenem Motor auf dem Brett auch eine bessere (es kommt ja eine neue); nie Analyzer oder Gatherer (mit eigenen Countern wäre der Gegner gegen Tokens immun). */
const wellGabe = (engine, pi, idx) => nachWert(engine, pi, idx).find(x => x.n !== ANALYZER && x.n !== GATHERER && (x.w < 45 || eigene(engine, pi, ANALYZER) + eigene(engine, pi, GATHERER) > 0)) || null;

/** Wie dringend auf die Hand (Magnetic Glove, Magnetic Potion, Life-Searcher)? Nur, was von dort gespielt werden kann. */
function bedarf(engine, pi, n) {
  const H = hand(engine, pi), db = engine._getCardDB();
  if (LEGBAR.includes(n)) return H.includes(n) ? 20 : rang(engine, pi, n) * (wirte(engine, pi, n).length || (n === GATHERER && H.includes(SM)) ? 1 : 0.3);
  if (n === GEAR && stoerer(engine, pi).length) return H.includes(GEAR) ? 10 : 160;
  if (n === BALANCE) return H.includes(n) || (spieler(engine, pi).permanents || []).some(x => x.name === BALANCE) ? 0 : 112;
  if (n === JEWEL || n === PRESENT) return H.includes(n) ? 20 : 44;
  if (n === NECRO) return H.includes(n) || abilityHeld(engine, pi, n) < 0 ? 4 : 78;
  if (n === INFIL) return H.includes(n) || abilityHeld(engine, pi, n) < 0 ? 4 : 86;
  if (n === SM) return H.includes(SM) ? 10 : smNutzen(engine, pi) - (H.some(c => c === ANALYZER || c === GERRY) ? 5 : 35);
  if (n === MALF) return eigene(engine, pi, INVADER) && !H.includes(MALF) ? 45 : 15;
  if (n === LIFE || n === INVADER || n === AREA) return 1;
  if (n === IDOL) return !H.includes(IDOL) && tokens(engine) >= 2 ? 50 : 12;
  return db[n] ? 14 : 0;
}

/** Welche Stufe legt Argos? 0 = keine. Der Invader bringt gleich zwei Tokens mit. */
function argosWahl(engine, pi, stufen) {
  const vorrat = [...hand(engine, pi), ...(spieler(engine, pi).mainDeck || [])], T = tokens(engine), D = { 1: ANALYZER, 2: GATHERER, 3: LIFE, 4: INVADER };
  const gesamt = Observer.eigeneCounter(engine, pi);
  let best = null;
  for (const l of stufen) {
    const n = D[l];
    if (!n || !vorrat.includes(n) || (n === INVADER && eigene(engine, pi, INVADER))) continue;
    const abschuss = n === INVADER && !hand(engine, pi).includes(GEAR) && stoerer(engine, pi).length && hand(engine, pi).some(c => engine._getCardDB()[c]?.cardType === 'Spell' && (engine._getCardDB()[c].level || 0) >= 1);   // der Invader kann den gestohlenen Analyzer sofort abschießen
    const w = (abschuss ? 220 : n === INVADER ? 104 : n === LIFE ? 10 : rang(engine, pi, n)) - (gesamt - l < 1 ? 14 * (T + (n === INVADER ? 2 : 0)) : 0);
    if (w > 0 && (!best || w > best.w)) best = { l, w };
  }
  return best?.l || 0;
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi);
  if (!ps) return false;
  if (a.art === 'karte') {
    if (n === AREA || n === WELL || n === GRAVEYARD) return heldIdx(engine, pi, COOLDIN) >= 0 && lebt(ps.heroes[heldIdx(engine, pi, COOLDIN)]);   // keine Aktion dafür: Cooldin legt sie gratis
    if (STUFE0.includes(n)) { const w = nebenWirt(engine, pi, n); return w >= 0 && a.heroIdx !== w; }
    // Argos' letzte freie Zone gehört seiner eigenen Platzierung, solange ein anderer Hero beschwören kann.
    if (LEGBAR.includes(n) && a.heroIdx === heldIdx(engine, pi, ARGOS) && freieZonen(engine, pi, a.heroIdx) <= 1) return wirte(engine, pi, n).some(i => i !== a.heroIdx);
    return Observer.veto(engine, pi, a);
  }
  if (a.art === 'heldEffekt' && n === COOLDIN && engine.gs.areaZones) {   // liegt schon die passende Area, bleibt sie liegen
    const w = wunschArea(engine, pi);
    if (!w || (engine.gs.areaZones?.[pi] || []).includes(w)) return true;
  }
  if (a.art === 'faehigkeitAnlegen' && n === SM) {
    const A = heldIdx(engine, pi, ARGOS), argosBraucht = A >= 0 && lebt(ps.heroes[A]) && abilityStufe(engine, pi, A, SM) < 2 && !ps.abilityGivenThisTurn?.[A];
    if (V.has('smb')) {
      const B = heldIdx(engine, pi, BLACKSTACHE), bBraucht = B >= 0 && lebt(ps.heroes[B]) && abilityStufe(engine, pi, B, SM) < 1 && !ps.abilityGivenThisTurn?.[B] && !!engine.canAttachAbilityToHero(pi, SM, B) && !hand(engine, pi).includes(GATHERER);
      if (bBraucht && anzahl(hand(engine, pi), SM) < 2) return a.heroIdx !== B;
    }
    if (a.heroIdx !== A && argosBraucht && anzahl(hand(engine, pi), SM) < 2) return true;
    if (a.heroIdx === heldIdx(engine, pi, COOLDIN)) return smNutzen(engine, pi) > 74;
    return Observer.veto(engine, pi, a);                                                          // nie Stufe 3 (Boss-Regel 4)
  }
  if (a.art === 'faehigkeitAnlegen' && n === ALCHEMY) return a.heroIdx !== heldIdx(engine, pi, COOLDIN);   // die Plätze der anderen gehören Summoning Magic und Toughness
  if (a.art === 'faehigkeitAnlegen' && n === ZAEH) {                                                       // Toughness verbraucht das Anlegen dieses Zuges: erst Summoning Magic, das die Main Phase 1 vielleicht noch zieht
    const A = heldIdx(engine, pi, ARGOS), C = heldIdx(engine, pi, COOLDIN), st = abilityStufe(engine, pi, a.heroIdx, SM), soll = a.heroIdx === A ? 2 : a.heroIdx === C ? (!V.has('ocsm') ? 1 : 0) : 1;
    if (a.heroIdx !== C && !V.has('altplatz') && !platzFuerSm(engine, pi, a.heroIdx)) return true;
    return st < soll && (hand(engine, pi).includes(SM) || (a.heroIdx === C && !V.has('ocsm')) || engine.gs.currentPhase === MAIN1);
  }
  const dieb = (a.art === 'artefakt' && n !== GEAR && n !== GLOVE) || (a.art === 'faehigkeit' && n === ALCHEMY) ? stoerer(engine, pi)[0] : null;
  if (dieb) {   // das Gold gehört jetzt Dark Gear (5 je Stufe)
    const preis = 5 * (engine._getCardDB()[dieb.name]?.level || 0), kostet = n === ALCHEMY ? [8, 8, 4, 0][abilityStufe(engine, pi, a.heroIdx, ALCHEMY)] : engine._getCardDB()[n]?.cost || 0;
    if (kostet > 0 && (ps.gold || 0) - kostet < preis) return true;
  }
  if (a.art === 'artefakt' && n === GEAR && !stoerer(engine, pi).length && anzahl(hand(engine, pi), GEAR) < 2) {   // die letzte aufheben, solange er selbst noch eine hat: sie holt unseren Analyzer zurück
    const o = spieler(engine, engine.opponentOf(pi));
    return [...(o.hand || []), ...(o.mainDeck || [])].includes(GEAR);
  }
  if (!V.has('altfolge')) {
    if (a.art === 'kreaturEffekt' && (n === ANALYZER || n === GATHERER) && (engine.gs.currentPhase === MAIN1 || wellOffen(engine, pi) || jewelDarf(engine, pi))) return true;
    if (a.art === 'areaEffekt' && n === WELL) return !wellGabe(engine, pi) || motorKommt(engine, pi);
    if (((a.art === 'faehigkeit' && n === INFIL) || (a.art === 'trank' && n === LAMP)) && motorKommt(engine, pi)) return true;
    if (a.art === 'kreaturEffekt' && (n === ANALYZER || n === GATHERER) && infilOffen(engine, pi)) return true;
    if (a.art === 'artefakt' && n === JEWEL && jewelDarf(engine, pi)) return false;
  }
  if (a.art === 'kreaturEffekt' && n === ANALYZER && aktionsZone(engine, pi).length && freiGesamt(engine) <= 1) return true;   // erst die Creature aus der Hand, der Token kommt in Main Phase 2
  if (a.art === 'faehigkeitAnlegen' && n === NECRO) return abilityHeld(engine, pi, n) !== a.heroIdx;
  if (a.art === 'faehigkeitAnlegen' && (n === INFIL || n === TERROR)) { const h = abilityHeld(engine, pi, n); return n === INFIL && V.has('altplatz') ? h >= 0 && a.heroIdx !== h : h !== a.heroIdx; }
  if (a.art === 'faehigkeit' && n === 'Leadership') return !hand(engine, pi).some(c => behalten(engine, pi, c) < 40);
  return Observer.veto(engine, pi, a);
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  if (a?.art === 'karte') return LEGBAR.includes(n) ? 1 + Math.max(0, rang(engine, pi, n)) / 50 : 0;   // Reihenfolge wie beim Boss, aber nie ein Zug ohne Beschwörung
  if (a?.art === 'areaEffekt') return n === AREA || (n === WELL && wellGabe(engine, pi)) ? 1 : 0;
  if (a?.art === 'artefakt' && n === JEWEL && !V.has('altfolge') && jewelDarf(engine, pi)) return 5;
  if (a?.art === 'artefakt') return n === GEAR && stoerer(engine, pi).length ? 6 : n === CHEESE ? 3 : n === PRESENT ? 2 : n === GLOVE ? 1 : Observer.vorrang(engine, pi, a);
  if (a?.art === 'trank' && n === BOTTLE) return 2;
  if (a?.art === 'faehigkeit') return n === INFIL ? 4 : n === NECRO ? 3 : n === 'Leadership' ? 1 : 0;                                 // das Veto oben hat schon „lohnt nicht" gesagt
  return Observer.vorrang(engine, pi, a);
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '';
  if (t === 'confirm' && (titel === IDOL || titel === MALF || titel === DIVINE || titel === LIFE || titel === MANIPULATION)) {
    if (titel === LIFE && !hand(engine, pi).some(c => behalten(engine, pi, c) < 40)) return { confirmed: false };
    return { confirmed: true };
  }
  if (t === 'handPick' && titel === MANIPULATION) { const l = nachWert(engine, pi, pd.eligibleIndices).slice(0, pd.maxSelect || pd.minSelect || 1); return l.length ? { selectedCards: l.map(x => ({ cardName: x.n, handIndex: x.i })) } : undefined; }
  if (t === 'handPick' && (titel === AREA || /^Leadership Lv/.test(titel))) {
    const l = nachWert(engine, pi, pd.eligibleIndices), weg = titel === AREA ? l.slice(0, 1) : l.filter(x => x.w < 40).slice(0, pd.maxSelect || 1);
    return weg.length ? { selectedCards: weg.map(x => ({ cardName: x.n, handIndex: x.i })) } : null;
  }
  if (t === 'forceDiscard') {
    const x = nachWert(engine, pi, pd.eligibleIndices)[0];
    return x ? { handIndex: x.i, cardName: x.n } : undefined;
  }
  if (t === 'pickHandCard' && titel === INVADER) {   // Abwurf-Schaden 80 je Stufe: der stärkste entbehrliche Spell
    const D = engine._getCardDB(), l = nachWert(engine, pi, pd.eligibleIndices);
    const st = (x) => engine.spellStufeUeberall(D[x.n], pi, 'hand') || 0;
    const schiessen = stoerer(engine, pi).length > 0;
    const x = l.filter(y => st(y) > 0 && (y.w < 72 || schiessen || engine.gs.players[engine.opponentOf(pi)].heroes.some(h => lebt(h) && h.hp <= 80 * st(y))))   // die letzte Schutzkarte nur für einen Kill
      .sort((a, b) => st(b) - st(a) || a.w - b.w)[0];
    return x ? { cardName: x.n, handIndex: x.i } : null;
  }
  if (t === 'cardGallery' && (titel === NECRO || titel === BOTTLE)) {                                   // die wertvollste Creature; aus der Ablage lieber als von der Hand (die kommt mit der Aktion)
    const k = [...(pd.cards || [])].filter(c => LEGBAR.includes(c.name)).sort((a, b) => rang(engine, pi, b.name) - rang(engine, pi, a.name) || (a.source === 'hand') - (b.source === 'hand'))[0];
    return k ? { cardName: k.name, ...(k.source ? { source: k.source } : {}) } : { cancelled: true };
  }
  if (t === 'cardGallery' && titel === DRILL) return galerie(engine, pi, pd, n => rang(engine, pi, n) ?? 10);
  if (t === 'forceDiscardCancellable' && titel === FROLAKE) {                                        // danach wird auf vier aufgefüllt: Entbehrliches abwerfen, aber nie den letzten Invader
    const x = nachWert(engine, pi, pd.eligibleIndices).find(y => y.w < 34 && !(y.n === INVADER && !(spieler(engine, pi).mainDeck || []).includes(INVADER)));
    return x ? { handIndex: x.i, cardName: x.n } : { cancelled: true };
  }
  if (t === 'cardGallery' && titel === CHEESE) return galerie(engine, pi, pd, n => bedarf(engine, pi, n));
  if (t === 'cardGalleryMulti' && titel === LAMP) {                                                  // der Gegner behält eine davon: drei etwa gleich gute
    const l = [...new Set((pd.cards || []).map(c => c.name))].filter(c => c !== ANALYZER && c !== GATHERER).sort((a, b) => bedarf(engine, pi, b) - bedarf(engine, pi, a)).slice(0, 3);
    return l.length === 3 ? { selectedCards: l } : undefined;
  }
  if (t === 'optionPicker' && titel === ARGOS) {
    const w = argosWahl(engine, pi, (pd.options || []).map(o => Number(o.id)).filter(Number.isInteger));
    return w ? { optionId: String(w) } : { cancelled: true };
  }
  if (t === 'cardGallery' && titel === COOLDIN) { const w = wunschArea(engine, pi); return galerie(engine, pi, pd, n => (n === w ? 100 : n === AREA ? 50 : 10)); }
  if (t === 'pickHandCard' && titel === WELL) { const x = wellGabe(engine, pi, pd.eligibleIndices); return x ? { cardName: x.n, handIndex: x.i } : { cancelled: true }; }
  if (t === 'cardGallery' && titel === AREA) return galerie(engine, pi, pd, n => rang(engine, pi, n) ?? 10);
  if (t === 'cardGallery' && (titel === GLOVE || titel === MAGPOTION || (titel === LIFE && pd.searchToHand))) return galerie(engine, pi, pd, n => bedarf(engine, pi, n));
  if (t === 'zonePick' && (titel === AREA || titel === BOTTLE)) {
    const A = heldIdx(engine, pi, ARGOS);
    const C = heldIdx(engine, pi, COOLDIN), zu = aktionsZone(engine, pi);
    const z = [...(pd.zones || [])].sort((x, y) => zu.includes(x.heroIdx) - zu.includes(y.heroIdx) || (y.heroIdx === C) - (x.heroIdx === C) || (x.heroIdx === A) - (y.heroIdx === A) || freieZonen(engine, pi, y.heroIdx) - freieZonen(engine, pi, x.heroIdx))[0];
    return z ? { heroIdx: z.heroIdx, slotIdx: z.slotIdx, ...(z.owner != null ? { owner: z.owner } : {}) } : undefined;
  }
  if (t === 'optionPicker' && titel === ANALYZER && aktionsZone(engine, pi).length) {                  // nur so viele Tokens, dass die Zone für die Aktion frei bleibt
    const w = Observer.antwort(engine, pi, pd), max = freiGesamt(engine) - 1;
    return w?.optionId && Number(w.optionId) > max && /Invader Token/i.test(JSON.stringify(pd.options || [])) && max >= 1 ? { optionId: String(max) } : w;
  }
  if (t === 'zonePick' && (titel === ANALYZER || titel === INVADER)) {
    const zu = aktionsZone(engine, pi), offen = (pd.zones || []).filter(z => (z.owner ?? pi) !== pi || !zu.includes(z.heroIdx));
    if (zu.length && offen.length) pd = { ...pd, zones: offen };
    if (tokensZumGegner(engine, pi)) {   // erst die Heroes, die beschwören können, und dort, wo am wenigsten frei ist: so ist die Seite am schnellsten dicht
      const oi = engine.opponentOf(pi), sm = (z) => abilityStufe(engine, oi, z.heroIdx, SM);
      const w = (pd.zones || []).filter(z => (z.owner ?? pi) === oi && lebt(spieler(engine, oi).heroes[z.heroIdx])).sort((a, b) => sm(b) - sm(a) || freieZonen(engine, oi, a.heroIdx) - freieZonen(engine, oi, b.heroIdx))[0];
      if (w) return { heroIdx: w.heroIdx, slotIdx: w.slotIdx, owner: oi };
      const A = heldIdx(engine, pi, ARGOS), ohne = (pd.zones || []).filter(z => z.heroIdx !== A || (z.owner ?? pi) !== pi || !lebt(spieler(engine, pi).heroes[A]) || freieZonen(engine, pi, A) > 1);
      if (ohne.length) return Observer.antwort(engine, pi, { ...pd, zones: ohne });
    }
  }
  return Observer.antwort(engine, pi, pd);
}
function galerie(engine, pi, pd, wert) {
  const k = [...(pd.cards || [])].sort((a, b) => wert(b.name) - wert(a.name))[0];
  return k ? { cardName: k.name, ...(k.source ? { source: k.source } : {}) } : undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  if (config?.title === ELEPHANT || config?.title === DEMON || config?.title === WACHE) {
    const l = Treffer.stand(engine, pi).filter(z => (validTargets || []).some(t => Treffer.passt(t, z))), b = Treffer.einzel(l, (config.baseDamage || 50) + 50 * eigene(engine, pi, ANGLER)), t = b && validTargets.find(x => Treffer.passt(x, l[b.i]));
    return t ? [t.id] : undefined;
  }
  // Ein Gegner mit eigenen Change Countern (gestohlener Analyzer/Gatherer) ist gegen unsere Tokens immun: erst diese Karte zurückholen oder zerstören.
  if (config?.title === INVADER || /opponent's Creature to take control/.test(config?.description || '')) {
    const dmg = config.title === INVADER ? +(/Deal (\d+)/.exec(config.description || '')?.[1] || 0) : Infinity;
    const stoerer = (validTargets || []).filter(t => t.cardInstance && (t.cardInstance.controller ?? t.cardInstance.owner) !== pi
      && ([ANALYZER, GATHERER].includes(t.cardInstance.name) || require('./_cosmic-shared').getChangeCounters(t.cardInstance) > 0)
      && (t.cardInstance.counters?.currentHp ?? engine._getCardDB()[t.cardInstance.name]?.hp ?? 0) <= dmg)[0];
    if (stoerer) return [stoerer.id];
    if (config.title !== INVADER) return undefined;
  }
  if (config?.title === INVADER) {   // Abwurf-Schaden: ein Hero, erst der Kill (mit den meisten HP), sonst der mit den wenigsten HP
    const dmg = +(/Deal (\d+)/.exec(config.description || '')?.[1] || 0);
    const l = (validTargets || []).filter(t => t.type === 'hero' && t.owner !== pi).map(t => ({ t, hp: engine.gs.players[t.owner].heroes[t.heroIdx].hp }));
    const x = l.filter(y => y.hp <= dmg).sort((a, b) => b.hp - a.hp)[0] || l.sort((a, b) => a.hp - b.hp)[0];
    return x ? [x.t.id] : undefined;
  }
  return Observer.ziel(engine, pi, { validTargets, config });
}

module.exports = {
  name: 'cosmic-depths',
  gilt, veto, vorrang, antwort, ziel,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  mulligan: Observer.mulligan, gerryAntwort: Observer.gerryAntwort, abwurfWert: Observer.abwurfWert,
  // Bausteine (Tests)
  stoerer, aktionsZone, friedhofLohnt, areaZuFrueh, wunschArea, wellGabe, rang, behalten, bedarf, smNutzen, wirte, gegnerOpfert, tokensZumGegner,
};
