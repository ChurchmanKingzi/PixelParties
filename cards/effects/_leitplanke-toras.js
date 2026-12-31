// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Toras, Master of all Weapons (Structure Deck „Great Weapon Master": Arthor, Toras, Fiona; gilt für jedes Deck mit Toras, genug Equipments und Attacks)
//
//  Mit dem Spielgestalter abgestimmt, 31.12.2026:
//   · Toras ist der einzige Angreifer. Fighting geht nur an ihn; was übrig ist, wirft Metal Harpyformer ab (50 Schaden). Harpyien kommen nie zu Toras.
//   · Angriffswaffen gehören nur Toras und werden früh alle angelegt; was keinen Platz hat, bleibt für die Rückkehr auf der Hand.
//     Sacred Hammer of the Volcano nur, wenn The Sun Sword liegt oder ein Gegner schon brennt. Schutz-Equipments dürfen auch an andere Heroes.
//   · Golden Ankh holt Toras nur, wenn er danach angreifen kann (am besten mit Waffen oder für einen Kill) — oder einen toten Hero als Opfer für Divine Gift of Sacrifice.
//   · Divine Gift of Sacrifice: Toras bekommt immer die HP; geopfert wird, wer ohnehin stirbt (Golden Ankh) oder fast tot ist — und solange noch alle drei stehen, gleich Fiona:
//     ihr Gold braucht das Deck kaum, 800 HP auf Toras dagegen sehr (gemessen: erst damit bringt die Leitplanke Siege).
//   · Controlled Attack sofort, am liebsten auf einen Hero, dessen Effekt oder Abilities wir jetzt benutzen können.
//   · Quick Attack zuerst (kostenlos), dann die Attack, die besiegt; sonst Thieving Strike, Hammer Throw gegen Artifact-Decks. Blade of the Frostbringer friert den gefährlichsten Hero ein.
//   · Sickly Cheese vergiftet immer Fiona (20 Gold).
// ═══════════════════════════════════════════

'use strict';

const { hasCardType } = require('./_hooks');
const Treffer = require('./_treffer-plan');

const TORAS = 'Toras, Master of all Weapons', FIONA = 'Fiona, the Princess of Blackport';
const CRIT = 'Critical Strike', QUICK = 'Quick Attack', HAMMER = 'Hammer Throw', THIEF = 'Thieving Strike';
const MASTER = "The Master's Sword", SUN = 'The Sun Sword', VULKAN = 'Sacred Hammer of the Volcano', FROST = 'Blade of the Frostbringer', ERDE = 'Earth-Shattering Hammer, Relic of Deri', SUMPF = 'Blade of the Swamp Witch', VAMPIR = 'Vampiric Sword';
const TOD = 'Shield of Death', LEBEN = 'Shield of Life', MUENZE = 'Smug Coin';
const ANKH = 'Golden Ankh', GIFT = 'Divine Gift of Sacrifice', CONTROL = 'Controlled Attack', LOOT = 'Loot the Leftovers';
const SICKLY = 'Sickly Cheese', COOL = 'Cool Cheese', GLOVE = 'Magnetic Glove', WHEELS = 'Wheels', HARPY = 'Metal Harpyformer', FIGHTING = 'Fighting';
const MAIN1 = 2, ACTION = 3, MAIN2 = 4;
const RANG = { [MASTER]: 9, [SUN]: 8, [VAMPIR]: 7, [VULKAN]: 6, [FROST]: 5, [ERDE]: 4, [SUMPF]: 3 };

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi)?.hand || [];
const deck = (engine, pi) => spieler(engine, pi)?.mainDeck || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const db = (engine, n) => engine._getCardDB()[n];
const text = (engine, n) => String(db(engine, n)?.effect || '');
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !['frozen', 'stunned', 'webbed', 'bound'].some(s => h.statuses?.[s]);
const heldIdx = (engine, pi, n) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === n);
const lebende = (engine, pi) => (spieler(engine, pi).heroes || []).map((_, i) => i).filter(i => lebt(spieler(engine, pi).heroes[i]));
const stufe = (engine, pi, hi, n) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;
const frei = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || []).slice(0, 3).filter(z => !(z || []).length).length;
const einmaligWeg = (engine, pi, key) => !!spieler(engine, pi)._oncePerGameUsed?.has?.(key);
const istAttack = (engine, n) => hasCardType(db(engine, n) || {}, 'Attack');
const istEquip = (engine, n) => { const cd = db(engine, n); return cd?.cardType === 'Artifact' && String(cd.subtype || '').toLowerCase() === 'equipment'; };
/** Fester ATK-Bonus eines Equipments (0 = keine Angriffswaffe). */
const atkBonus = (engine, n) => (istEquip(engine, n) ? Number(/Attack stat is increased by (\d+)/i.exec(text(engine, n))?.[1]) || 0 : 0);
const istWaffe = (engine, n) => atkBonus(engine, n) > 0;

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps || !(ps.heroes || []).some(h => h?.name === TORAS)) return false;
  const l = [...(ps.mainDeck || []), ...(ps.hand || [])];
  return l.filter(n => istEquip(engine, n)).length >= 6 && l.filter(n => istAttack(engine, n)).length >= 8;
}

// ── Lage ─────────────────────────────────────────────────────────────────────

const torasIdx = (engine, pi) => heldIdx(engine, pi, TORAS);
const torasVon = (engine, pi) => spieler(engine, pi).heroes[torasIdx(engine, pi)];
const angelegt = (engine, pi, hi) => (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown && c.owner === pi && c.heroIdx === hi).map(c => c.name);
/** Kann Toras noch einmal zurückkommen? */
const ankhDa = (engine, pi) => hand(engine, pi).includes(ANKH) || deck(engine, pi).includes(ANKH);
const verloren = (engine, pi) => !lebt(torasVon(engine, pi)) && !ankhDa(engine, pi);
/** Brennt schon ein Gegner? */
function gegnerBrennt(engine, pi) {
  const oi = engine.opponentOf(pi);
  return (spieler(engine, oi).heroes || []).some(h => lebt(h) && h.statuses?.burned) || (engine.cardInstances || []).some(c => c && c.zone === 'support' && (c.controller ?? c.owner) === oi && c.counters?.burned);
}
const fightingFehlt = (engine, pi) => (verloren(engine, pi) ? 0 : Math.max(0, 3 - stufe(engine, pi, torasIdx(engine, pi), FIGHTING)));
const legtNochAn = (engine, pi) => { const t = torasIdx(engine, pi); try { return lebt(torasVon(engine, pi)) && !spieler(engine, pi).abilityGivenThisTurn?.[t] && !!engine.canAttachAbilityToHero(pi, FIGHTING, t); } catch { return false; } };
/** Darf diese Waffe jetzt zu Toras? `liegt`: was dort (dann) liegt. */
function waffePasst(engine, pi, n, liegt = angelegt(engine, pi, torasIdx(engine, pi))) {
  if (liegt.includes(n)) return false;                                                                                              // zweite Kopie: kein neuer Name, kostet nur einen Platz
  return n !== VULKAN || liegt.includes(SUN) || gegnerBrennt(engine, pi);
}

// ── Angriff ──────────────────────────────────────────────────────────────────

/** Was Toras gerade in die Attack mitbringt; `extra` = Waffen, die gleich noch dazukommen. */
function kampf(engine, pi, extra = []) {
  const h = torasVon(engine, pi), liegt = [...angelegt(engine, pi, torasIdx(engine, pi)), ...extra];
  return { atk: (h.atk || 0) + extra.reduce((s, n) => s + 40 + atkBonus(engine, n), 0), basis: h.baseAtk ?? 120, voll: h.hp >= (h.maxHp || h.hp), liegt };
}
/** Schaden dieser Attack auf dieses Ziel. */
function schaden(engine, pi, n, z, k) {
  const t = text(engine, n), a = /twice the attacker/i.test(t) ? 2 * k.atk : /Base Attack stat/i.test(t) ? k.basis : k.atk;
  const s = a + (k.voll && k.liegt.includes(MASTER) ? k.atk : 0) + (z.brennt && k.liegt.includes(VULKAN) ? k.atk : 0);
  return Math.max(0, s - (z.art === 'hero' ? Treffer.verringerung(engine, spieler(engine, z.owner), z.heroIdx) : 0));
}
function ziele(engine, pi) {
  if (engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi)) return [];
  return Treffer.stand(engine, pi).map(z => {
    const h = z.art === 'hero' ? spieler(engine, z.owner).heroes[z.heroIdx] : null, c = h ? null : (engine.cardInstances || []).find(x => x.id === z.id);
    const st = h ? h.statuses || {} : c?.counters || {}, letzter = h ? h._frostbringerTurn : c?.counters?._frostbringerTurn;
    return { ...z, brennt: !!st.burned, kalt: !!(st.frozen || st.freeze_immune || st.immune) || (letzter != null && engine.gs.turn - letzter <= 2), giftig: !!st.poisoned };
  });
}
/** Anteil der Artifacts, die der Gegner noch spielen kann (Hammer Throw). */
function artifactDichte(engine, pi) {
  const ps = spieler(engine, engine.opponentOf(pi)), l = [...(ps.hand || []), ...(ps.mainDeck || [])];
  return l.length ? l.filter(n => db(engine, n)?.cardType === 'Artifact').length / l.length : 0;
}
/** Eine Attack auf Ziel `i`: Wert, Kill und neuer Stand. */
function schlag(engine, pi, n, l, i, k) {
  const z = l[i], s = schaden(engine, pi, n, z, k), tot = s >= z.hp, held = z.art === 'hero', gegner = spieler(engine, engine.opponentOf(pi));
  let w = s > 0 ? Treffer.wert(z, s, held && l.filter(x => x.art === 'hero' && x.hp > 0).length === 1) : 0;
  if (s > 0 && !tot) {
    if (k.liegt.includes(FROST) && !z.kalt) w += held ? 35 + 60 * z.g : Math.min(30, z.e);
    if (k.liegt.includes(SUN) && !z.brennt) w += held ? 14 : 4;
    if (k.liegt.includes(SUMPF)) w += held ? 9 : 3;
  }
  if (n === THIEF && s > 0 && (gegner.hand || []).length) w += 26;
  if (n === HAMMER && s > 0) w += 55 * artifactDichte(engine, pi) * Math.min(1, (gegner.hand || []).length / 3);
  if (n === CRIT) w -= 16;                                                                                                          // die stärkste Karte nicht für etwas, das eine andere auch schafft
  return { w, tot: tot && held, s, n, i, ziele: l.map((x, j) => (j === i ? { ...x, hp: Math.max(0, x.hp - s), brennt: x.brennt || k.liegt.includes(SUN), kalt: x.kalt || k.liegt.includes(FROST) } : x)) };
}
function bester(engine, pi, karten, l, k) {
  let b = null;
  for (const n of new Set(karten)) l.forEach((z, i) => { if (z.hp > 0) { const r = schlag(engine, pi, n, l, i, k); if (!b || r.w > b.w) b = r; } });
  return b;
}
const kannAttack = (engine, pi, n) => {
  const t = torasIdx(engine, pi), ps = spieler(engine, pi);
  if (!istAttack(engine, n) || ps._creationLockedNames?.has?.(n)) return false;
  try { return !!engine.heroMeetsLevelReq(pi, t, db(engine, n)); } catch { return false; }
};
const quickFrei = (engine, pi) => (spieler(engine, pi).attacksPlayedThisTurn || 0) === 0;
/** Attacks der Hand, die Toras in diesem Zug noch wirken könnte (ohne Rücksicht darauf, ob er gerade steht). */
const attacksDerHand = (engine, pi) => [...new Set(hand(engine, pi))].filter(n => kannAttack(engine, pi, n));
/** Der beste Angriffszug: erst Quick Attack (kostenlos), dann eine Attack als Action. */
function angriff(engine, pi, { k = kampf(engine, pi), mitQuick = quickFrei(engine, pi), haupt = engine.gs.currentPhase <= ACTION } = {}) {
  const l = ziele(engine, pi), H = attacksDerHand(engine, pi), mains = haupt ? H.filter(n => n !== QUICK || anzahl(hand(engine, pi), QUICK) > 1 || !mitQuick) : [];
  if (!l.length) return null;
  if (!mitQuick || !H.includes(QUICK)) { const b = bester(engine, pi, mains, l, k); return b && { quick: null, haupt: b, w: b.w, kills: b.tot ? 1 : 0, summe: b.s }; }
  let top = null;
  l.forEach((z, i) => {
    const q = schlag(engine, pi, QUICK, l, i, k), m = bester(engine, pi, mains, q.ziele, k), w = q.w + Math.max(0, m?.w || 0);
    if (!top || w > top.w) top = { quick: q, haupt: m, w, kills: (q.tot ? 1 : 0) + (m?.tot ? 1 : 0), summe: q.s + (m?.s || 0) };
  });
  return top;
}

// ── Waffen ───────────────────────────────────────────────────────────────────

const kosten = (engine, n) => db(engine, n)?.cost || 0;
/** Equipments der Hand, die jetzt zu Toras gehören, in der Reihenfolge des Anlegens (`gold`, `platz`). */
function ausstattung(engine, pi, { gold = spieler(engine, pi).gold || 0, platz = frei(engine, pi, torasIdx(engine, pi)), liegt = angelegt(engine, pi, torasIdx(engine, pi)), dauer = bleibt(engine, torasVon(engine, pi)) } = {}) {
  const l = [], da = [...liegt];                                                        // Schutz nimmt den Waffen nie den letzten Platz weg (außer im einen Zug nach Golden Ankh)
  for (;;) {
    if (l.length >= platz) return l;
    const n = [...new Set(hand(engine, pi))].filter(x => istEquip(engine, x) && (istWaffe(engine, x) || !dauer || platz - l.length > 1) && !da.includes(x) && kosten(engine, x) <= gold && (istWaffe(engine, x) ? waffePasst(engine, pi, x, da) : !(x === MUENZE && einmaligWeg(engine, pi, MUENZE))))
      .sort((a, b) => equipRang(engine, b) - equipRang(engine, a))[0];
    if (!n) return l;
    l.push(n); da.push(n); gold -= kosten(engine, n);
  }
}
const equipRang = (engine, n) => (istWaffe(engine, n) ? 10 + (RANG[n] || atkBonus(engine, n) / 10) : 0);

// ── Golden Ankh und Divine Gift of Sacrifice ─────────────────────────────────

const ankhHier = (engine, pi, hi) => hi >= 0 && !lebt(spieler(engine, pi).heroes[hi]) && engine.canReviveHero(spieler(engine, pi).heroes[hi]);
/** Wer wirkt Divine Gift of Sacrifice (Decay Magic)? */
const kannGift = (engine, pi, hi) => { try { return !!engine.heroMeetsLevelReq(pi, hi, db(engine, GIFT)); } catch { return false; } };
const giftOffen = (engine, pi) => hand(engine, pi).includes(GIFT) && !einmaligWeg(engine, pi, 'divineGift');
const bleibt = (engine, h) => lebt(h) && h._forceKillAtTurnEnd !== engine.gs.turn;
/** Opfer für Divine Gift of Sacrifice (-1 = keins): wer am Zugende ohnehin stirbt, ein fast toter Hero oder, solange noch alle drei stehen, Fiona. Toras bekommt die HP. */
function opfer(engine, pi) {
  const ps = spieler(engine, pi), t = torasIdx(engine, pi);
  if (!bleibt(engine, ps.heroes[t])) return -1;
  return lebende(engine, pi).filter(i => i !== t && ((ps.heroes[i].name === FIONA && lebende(engine, pi).length === 3) || ps.heroes[i]._forceKillAtTurnEnd === engine.gs.turn || ps.heroes[i].hp <= 0.35 * (ps.heroes[i].maxHp || 400)))
    .sort((a, b) => (bleibt(engine, ps.heroes[a]) ? 1 : 0) - (bleibt(engine, ps.heroes[b]) ? 1 : 0) || (ps.heroes[b].maxHp || 0) - (ps.heroes[a].maxHp || 0))[0] ?? -1;
}
/** Was könnte Toras nach Golden Ankh noch in diesem Zug? */
function rueckkehr(engine, pi) {
  const t = torasIdx(engine, pi), h = spieler(engine, pi).heroes[t];
  if (engine.gs.currentPhase !== MAIN1 || !ankhHier(engine, pi, t)) return null;
  const alt = h.hp;
  h.hp = Math.min(100, h.maxHp || 100);   // engine-direkt-ok: CPU-Probe am Zustand, im finally zurückgesetzt
  try {
    const waffen = ausstattung(engine, pi, { gold: (spieler(engine, pi).gold || 0) - kosten(engine, ANKH), dauer: false }), a = angriff(engine, pi, { k: kampf(engine, pi, waffen) });
    return a && (a.quick || a.haupt) ? { ...a, waffen } : null;
  } finally { h.hp = alt; }   // engine-direkt-ok: Rücksetzen der Probe
}
/** Wen holt Golden Ankh jetzt zurück? (-1 = warten) */
function ankhHeld(engine, pi) {
  const ps = spieler(engine, pi), t = torasIdx(engine, pi);
  if (engine.gs.currentPhase === MAIN1) {
    const r = rueckkehr(engine, pi);
    return r && (r.kills > 0 || r.waffen.length || r.summe >= 160 || anzahl(hand(engine, pi), ANKH) > 1 || hand(engine, pi).length >= 7) ? t : -1;
  }
  if (engine.gs.currentPhase !== MAIN2 || !giftOffen(engine, pi) || !bleibt(engine, ps.heroes[t]) || opfer(engine, pi) >= 0) return -1;
  const wirker = lebende(engine, pi).some(i => kannGift(engine, pi, i));                                                             // sonst wirkt der Zurückgeholte selbst und opfert sich
  return (ps.heroes || []).map((_, i) => i).filter(i => i !== t && ankhHier(engine, pi, i) && (wirker || stufe(engine, pi, i, 'Decay Magic') > 0)).sort((a, b) => (ps.heroes[b].maxHp || 0) - (ps.heroes[a].maxHp || 0))[0] ?? -1;
}

// ── Controlled Attack ────────────────────────────────────────────────────────

/** Was könnten wir mit diesem gegnerischen Hero jetzt tun? (Probe: Kontrolle kurz setzen, die Engine nennt die nutzbaren Effekte) */
function beute(engine, pi, seite, hi) {
  const h = spieler(engine, seite).heroes?.[hi];
  if (!lebt(h) || h.controlledBy != null) return 0;
  const hier = (e) => e && e.charmedOwner === seite && e.heroIdx === hi, liste = (f) => { try { return (engine[f]?.(pi) || []).filter(hier); } catch { return []; } };
  h.controlledBy = pi;
  try {
    const effekte = liste('getActiveHeroEffects').filter(e => !e.actionCost).length, frei = liste('getFreeActivatableAbilities').filter(e => e.canActivate), action = liste('getActivatableAbilities').length;
    return 60 * Math.min(1, effekte) + frei.reduce((s, e) => s + 20 + 10 * (e.level || 1), 0) + (action && !attacksDerHand(engine, pi).length ? 15 : 0);   // stufe-ok: Ability-Stapelhöhe (kein Spell)
  } finally { delete h.controlledBy; }
}
const beuteBeste = (engine, pi) => { const oi = engine.opponentOf(pi); return Math.max(0, ...(spieler(engine, oi).heroes || []).map((_, i) => beute(engine, pi, oi, i))); };
const gegnerHand = (engine, pi) => (spieler(engine, engine.opponentOf(pi)).hand || []).length;

// ── Hand und Suche ───────────────────────────────────────────────────────────

const stehtDauerhaft = (engine, pi) => bleibt(engine, torasVon(engine, pi));
const andereAttacks = (engine, pi) => attacksDerHand(engine, pi).filter(n => n !== QUICK);
/** Welche Attack passt am besten zur Lage? (Cool Cheese, Magnetic Glove) */
function attackWert(engine, pi, n) {
  const l = ziele(engine, pi), k = kampf(engine, pi);
  if (!kannAttack(engine, pi, n)) return n === CRIT && fightingFehlt(engine, pi) === 1 ? 30 : 10;
  const b = l.length ? bester(engine, pi, [n], l, k) : null, da = anzahl(hand(engine, pi), n);
  if (n === QUICK) return (da ? 20 : andereAttacks(engine, pi).length ? 92 : 70);
  return (andereAttacks(engine, pi).length ? 45 : 84) + (b ? Math.min(16, b.w / 14) : n === THIEF ? 8 : 4) + (b?.tot ? 6 : 0) - 14 * da;
}
function suchWert(engine, pi, n) {
  const H = hand(engine, pi), t = torasIdx(engine, pi), lebtT = stehtDauerhaft(engine, pi), da = anzahl(H, n), fehlt = fightingFehlt(engine, pi);
  if (istAttack(engine, n)) return attackWert(engine, pi, n);
  if (n === ANKH) return lebtT ? (da ? 6 : 34) : da ? 25 : andereAttacks(engine, pi).length ? 100 : 82;
  const klemmt = fehlt === 1 && !andereAttacks(engine, pi).length && H.some(x => istAttack(engine, x)) ? 14 : 0;                        // Critical Strike liegt bereit, nur die dritte Stufe fehlt
  if (n === FIGHTING) return fehlt && !da && legtNochAn(engine, pi) ? 86 + klemmt : 12;
  if (n === HARPY) return klemmt + (fehlt && !H.includes(FIGHTING) && deck(engine, pi).includes(FIGHTING) && !(spieler(engine, pi)._creaturesSummonedThisTurn > 0) && !da ? 88 : 22);
  if (istEquip(engine, n)) {
    const plan = ausstattung(engine, pi, { gold: 99, platz: 3 }), offen = (lebtT ? frei(engine, pi, t) : 3) - plan.length;
    if (da || offen <= 0) return 15;
    if (!istWaffe(engine, n)) return 40;
    const liegt = [...(lebtT ? angelegt(engine, pi, t) : []), ...plan];
    return waffePasst(engine, pi, n, liegt) && kosten(engine, n) <= (spieler(engine, pi).gold || 0) ? (lebtT ? 78 : 60) + (n === MASTER ? (!lebtT || !kampf(engine, pi).voll ? 0 : 9) : RANG[n] || 1) : 14;
  }
  if (n === GIFT) return da || einmaligWeg(engine, pi, 'divineGift') || !lebtT || lebende(engine, pi).length < 3 ? 5 : 83;
  if (n === WHEELS) return H.length <= 3 && (spieler(engine, pi).gold || 0) >= 20 ? 64 : 24;
  return 18;
}
/** Behalte-Wert einer Handkarte; `schon` = weitere Kopien davor. */
function handWert(engine, pi, n, schon = 0) {
  const t = torasIdx(engine, pi), lebtT = stehtDauerhaft(engine, pi), fehlt = fightingFehlt(engine, pi);
  if (verloren(engine, pi) && (istAttack(engine, n) || istWaffe(engine, n))) return 12;
  if (istAttack(engine, n)) return (n === QUICK ? 80 : n === CRIT ? 84 : 74) - 16 * schon;
  if (n === FIGHTING) return schon < fehlt ? 88 - 8 * schon : 34;
  if (n === VAMPIR) return (spieler(engine, pi).gold || 0) >= 40 ? 66 : 32;
  if (istWaffe(engine, n)) return (angelegt(engine, pi, t).includes(n) ? 38 : lebtT && frei(engine, pi, t) ? 72 : lebtT ? 46 : 64) + (RANG[n] || 0) - 24 * schon - (n === VULKAN && !waffePasst(engine, pi, n) ? 14 : 0);
  if (istEquip(engine, n)) return n === MUENZE && einmaligWeg(engine, pi, MUENZE) ? 0 : 50;
  switch (n) {
    case ANKH: return (lebtT ? 46 : 92) - 22 * schon;
    case GIFT: return einmaligWeg(engine, pi, 'divineGift') ? 0 : 86 - 60 * schon;
    case LOOT: return 46 - 14 * schon; case CONTROL: return 50;
    case GLOVE: return 74 - 12 * schon; case WHEELS: return 70 - 12 * schon; case COOL: return 70 - 10 * schon; case SICKLY: return 52 - 12 * schon;
    case HARPY: return (fehlt ? 72 : 48) - 10 * schon;
    default: return 40;
  }
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

const giftZaehler = (h) => h?.statuses?.poisoned?.stacks || (h?.statuses?.poisoned ? 1 : 0);
/** Lohnt sich Sickly Cheese? Nur auf Fiona, höchstens zwei Stapel. */
function sicklyGut(engine, pi) {
  const f = heldIdx(engine, pi, FIONA), h = spieler(engine, pi).heroes[f];
  if (f < 0) return !!deck(engine, pi).length;                                                                                       // Deck ohne Fiona: keine Meinung
  return lebt(h) && giftZaehler(h) < 2 && h.hp > 60 * (giftZaehler(h) + 1);
}

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi), t = torasIdx(engine, pi);
  if (!ps || !n || t < 0) return false;
  switch (a.art) {
    case 'karte': {
      if (istAttack(engine, n)) return a.heroIdx !== t && (handelt(ps.heroes[t]) || hand(engine, pi).includes(ANKH));                // die Attack gehört Toras, auch für seine Rückkehr
      if (n === HARPY) return a.heroIdx === t;
      if (n === GIFT) return opfer(engine, pi) < 0;
      if (n === CONTROL) return gegnerHand(engine, pi) <= 1 && beuteBeste(engine, pi) <= 0;
      return false;
    }
    case 'faehigkeitAnlegen': return n === FIGHTING && a.heroIdx !== t && !verloren(engine, pi) && (fightingFehlt(engine, pi) > 0 || [...deck(engine, pi), ...hand(engine, pi)].includes(HARPY) || angelegtIrgendwo(engine, pi, HARPY));
    case 'kreaturEffekt': return n === HARPY && anzahl(hand(engine, pi), FIGHTING) <= fightingFehlt(engine, pi);
    case 'ausruesten': {
      if (!istEquip(engine, n)) return false;
      if (istWaffe(engine, n)) return a.heroIdx !== t || !waffePasst(engine, pi, n);
      const plan = lebt(ps.heroes[t]) ? ausstattung(engine, pi) : [];                                                                // Schutz: zu Toras, wenn dort nach den Waffen noch Platz ist
      return plan.includes(n) ? a.heroIdx !== t : a.heroIdx === t;
    }
    case 'artefakt':
      if (n === ANKH) return ankhHeld(engine, pi) < 0;
      if (n === SICKLY) return !sicklyGut(engine, pi);
      if (n === WHEELS) return deck(engine, pi).length < 8;
      return false;
    default: return false;
  }
}
const angelegtIrgendwo = (engine, pi, n) => (engine.cardInstances || []).some(c => c && c.zone === 'support' && c.name === n && (c.controller ?? c.owner) === pi);

function vorrang(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi), t = torasIdx(engine, pi);
  if (t < 0) return 0;
  switch (a?.art) {
    case 'karte': {
      if (istAttack(engine, n)) {
        if (a.heroIdx !== t) return 0;
        if (n === QUICK && quickFrei(engine, pi) && engine.gs.currentPhase !== ACTION) return ziele(engine, pi).length ? 8 : 0;
        const l = ziele(engine, pi), b = l.length ? bester(engine, pi, [n], l, kampf(engine, pi)) : null;
        return b && b.s > 0 ? 3 + Math.max(0, b.w) / 60 : 0;
      }
      return n === HARPY ? 5 : n === CONTROL || n === GIFT ? 6 : 0;
    }
    case 'artefakt': {
      const gold = ps.gold || 0, waffen = lebt(ps.heroes[t]) ? ausstattung(engine, pi) : [], reserve = waffen.reduce((s, x) => s + kosten(engine, x), 0);
      if (n === SICKLY) return 50;
      if (n === ANKH) return ankhHeld(engine, pi) < 0 ? 0 : gold >= 45 ? 33 : 48;
      if (n === COOL) return andereAttacks(engine, pi).length ? (gold >= reserve + 8 ? 32 : 9) : 44;
      if (n === GLOVE) return !attacksDerHand(engine, pi).length ? 45 : gold >= reserve + kosten(engine, GLOVE) ? 42 : 11;
      if (n === WHEELS) return gold >= reserve + kosten(engine, WHEELS) ? 40 : 10;
      return istEquip(engine, n) ? 15 + equipRang(engine, n) / 2 : 0;
    }
    case 'kreaturEffekt': return n === HARPY ? 4 : 0;
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  if (torasIdx(engine, pi) < 0) return undefined;                                                                                   // Toras hat seinen Namen verloren (Aufstieg, Verwandlung)
  const typ = pd?.type, titel = pd?.title || '', namen = [...new Set((pd?.cards || []).map(c => c?.name).filter(Boolean))], H = hand(engine, pi);
  const nimm = (name) => { const c = pd.cards.find(x => x.name === name); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; };
  const beste = (w) => namen.slice().sort((a, b) => w(b) - w(a))[0];
  if (typ === 'cardGallery' && namen.length) {
    if (titel === GLOVE) return nimm(beste(n => suchWert(engine, pi, n)));
    if (titel === COOL) return nimm(beste(n => attackWert(engine, pi, n)));
    if (titel === SICKLY) return nimm(beste(n => (n === CONTROL ? 60 : n === GIFT ? (giftOffen(engine, pi) || einmaligWeg(engine, pi, 'divineGift') ? 5 : 80) : n === LOOT ? 55 : 20) - 25 * anzahl(H, n)));
  }
  if (typ === 'confirm' && titel === COOL) {                                                                                        // doppelt zahlen nur, wenn Toras gleich damit zuschlägt
    const n = /locking "(.+?)" for/.exec(pd.message || '')?.[1];
    return handelt(torasVon(engine, pi)) && engine.gs.currentPhase === MAIN1 && (!n || kannAttack(engine, pi, n)) ? { confirmed: true } : { cancelled: true, confirmed: false };
  }
  if (typ === 'forceDiscardCancellable' && titel === HARPY) {
    const i = H.indexOf(FIGHTING);
    return i >= 0 && anzahl(H, FIGHTING) > fightingFehlt(engine, pi) ? { cardName: FIGHTING, handIndex: i } : undefined;
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  if (torasIdx(engine, pi) < 0) return undefined;
  const titel = config?.title || config?.source || '', l = (validTargets || []).filter(x => x && !x.ineligible && !x.wirkungslos), t = torasIdx(engine, pi);
  const eigener = (hi) => { const x = l.find(y => y.type === 'hero' && y.owner === pi && y.heroIdx === hi); return x ? [x.id] : undefined; };
  const finde = (z) => { const x = z && l.find(y => Treffer.passt(y, z)); return x ? [x.id] : undefined; };
  const wahl = (liste) => liste.filter(z => l.some(x => Treffer.passt(x, z)));
  if (istAttack(engine, titel) && config?.baseDamage != null && lebt(spieler(engine, pi).heroes[t])) {
    const liste = wahl(ziele(engine, pi)), k = kampf(engine, pi);
    if (titel === QUICK && engine.gs.currentPhase === MAIN1) {                                                                       // was danach als Action kommt, zählt mit
      const mains = attacksDerHand(engine, pi).filter(n => n !== QUICK || anzahl(hand(engine, pi), QUICK) > 1);
      const b = liste.map((z, i) => { const q = schlag(engine, pi, QUICK, liste, i, k); return { z, w: q.w + Math.max(0, bester(engine, pi, mains, q.ziele, k)?.w || 0) }; }).sort((x, y) => y.w - x.w)[0];
      return finde(b?.z);
    }
    return finde(liste[bester(engine, pi, [titel], liste, k)?.i]);
  }
  if (titel === HARPY || titel === TOD) {
    const s = titel === HARPY ? 50 : 100, liste = wahl(Treffer.stand(engine, pi)), heroes = liste.filter(z => z.art === 'hero').length;
    return finde(liste.slice().sort((x, y) => Treffer.wert(y, s, heroes === 1) - Treffer.wert(x, s, heroes === 1))[0]);
  }
  if (titel === SICKLY) return eigener(heldIdx(engine, pi, FIONA));
  if (titel === ANKH) return eigener(ankhHeld(engine, pi));
  if (titel === GIFT) return /receive/i.test(config?.description || '') ? eigener(t) : eigener(opfer(engine, pi));
  if (titel === LEBEN) { const h = torasVon(engine, pi); return lebt(h) && h.hp < (h.maxHp || h.hp) ? eigener(t) : undefined; }
  if (titel === CONTROL) {
    const b = l.filter(x => x.type === 'hero').map(x => ({ x, w: beute(engine, pi, x.owner, x.heroIdx) })).sort((p, q) => q.w - p.w)[0];
    return b && b.w > 0 ? [b.x.id] : undefined;
  }
  return undefined;
}

const abwurfWert = (engine, pi, n) => (torasIdx(engine, pi) < 0 ? 0 : Math.round(handWert(engine, pi, n, anzahl(hand(engine, pi), n) - 1) - 52));

module.exports = {
  name: 'toras',
  gilt, veto, vorrang, antwort, ziel, abwurfWert,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  angriff, ausstattung, ankhHeld, opfer, rueckkehr, suchWert, attackWert, handWert, beute, istWaffe,
};
