// ═══════════════════════════════════════════
//  CARD EFFECT: "Lantern of The Hermit"
//  Artifact (Equipment) — „Talismans of Fate" (PP MBS1)
//
//  "While you have exactly 9 cards in your hand, you may once per turn delete up to 3 cards from your hand to
//  choose the same number of cards of the same type (Hero/Ascended Hero, Ability, Attack/Spell/Creature,
//  Artifact, Potion) from your discard pile and add them to your hand."
//
//  Spielgestalter 28.12.2026: der Typ wird je Karte gepaart (Spell + Artifact → eine Attack/Spell/Creature + ein Artifact), wie Shard of Chaos.
// ═══════════════════════════════════════════

const T = require('./_talisman-shared');
const { getCardDB } = require('./_card-db');

const CARD_NAME = 'Lantern of The Hermit';
const HOECHSTENS = 3;

const typ = (cd) => {
  if (!cd) return null;
  if (cd.cardType === 'Attack' || cd.cardType === 'Spell' || cd.cardType === 'Creature') return 'Action';
  if (cd.cardType === 'Hero' || cd.cardType === 'Ascended Hero') return 'Hero';
  return cd.cardType;
};
const ANZEIGE = { Action: 'Attack/Spell/Creature', Hero: 'Hero/Ascended Hero' };

/** Wie viele Karten je Typ die Ablage hergibt. */
function ablage(ps) {
  const db = getCardDB();
  const out = {};
  for (const n of ps?.discardPile || []) { const t = typ(db[n]); if (t) out[t] = (out[t] || 0) + 1; }
  return out;
}

/** Handplätze, die gelöscht werden dürfen (Typ kommt in der Ablage vor). */
function handZiele(engine, pi) {
  const db = getCardDB();
  const ps = engine.gs.players[pi];
  const da = ablage(ps);
  return engine._handIndizesOhneAufloesende(ps).filter(i => da[typ(db[ps.hand[i]])] > 0);
}

module.exports = {
  ...T.aktivierbar(9),

  canActivateEquipEffect(ctx) {
    const engine = ctx._engine, pi = ctx.cardOwner;
    if (!T.handBedingung(ctx, 9)) return false;
    if (engine.isDiscardOutHardLocked(pi) || !engine.pileOutAllowed(pi, 'discard', { sourceOwner: pi })) return false;
    if (engine._isSearchBlocked(pi, {}, 'discard') || engine.gs.players[pi]?.handLocked) return false;
    return handZiele(engine, pi).length > 0;
  },

  async onEquipEffect(ctx) {
    const engine = ctx._engine, pi = ctx.cardOwner, inst = ctx.card, gs = engine.gs, ps = gs.players[pi];
    const db = getCardDB();
    const waehlbar = handZiele(engine, pi);
    if (!waehlbar.length) return false;
    const cardTypes = Object.fromEntries(waehlbar.map(i => [i, typ(db[ps.hand[i]])]));
    const max = Math.min(HOECHSTENS, waehlbar.length);
    const res = await engine.promptGeneric(pi, {
      type: 'handPick', eligibleIndices: waehlbar, cardTypes, typeLimits: ablage(ps), minSelect: 1, maxSelect: max,
      title: CARD_NAME, description: `Delete up to ${max} cards, then take the same number of the same types from your discard pile.`,
      confirmLabel: '🏮 Delete', cancellable: true,
    });
    const da = ablage(ps);
    const gewaehlt = [];
    for (const s of res?.selectedCards || []) {
      const i = s?.handIndex;
      if (!waehlbar.includes(i) || gewaehlt.includes(i) || gewaehlt.length >= max) continue;
      const t = cardTypes[i];
      if (!(da[t] > 0)) continue;
      da[t]--;
      gewaehlt.push(i);
    }
    if (!gewaehlt.length) return false;
    if (!(await engine._discardOutAllowed(pi, { source: CARD_NAME }))) return false;
    await T.zeige(engine, 'lantern', { from: T.ort(engine, inst), n: gewaehlt.length, pl: pi }, 800);
    const bedarf = {};
    await engine.abwurfStapel(pi, gewaehlt.length, { source: CARD_NAME, deleteMode: true }, async () => {
      for (const i of [...gewaehlt].sort((a, b) => b - a)) {
        const n = ps.hand[i];
        const t = typ(db[n]);
        if (await engine.deleteFromPile(pi, 'hand', n, { handIdx: i, source: CARD_NAME })) bedarf[t] = (bedarf[t] || 0) + 1;
      }
    });
    engine.sync();
    const geholt = [];
    for (const [t, zahl] of Object.entries(bedarf)) {
      const namen = (ps.discardPile || []).filter(n => typ(db[n]) === t);
      const k = Math.min(zahl, namen.length);
      if (k <= 0) continue;
      const galerie = await engine.promptGeneric(pi, {
        type: k > 1 ? 'cardGalleryMulti' : 'cardGallery', searchToHand: true, searchPile: 'discard', title: CARD_NAME,
        cards: (k > 1 ? namen : [...new Set(namen)]).map(name => ({ name, source: 'discard' })),
        description: `Choose ${k} ${ANZEIGE[t] || t} card(s) from your discard pile.`, selectCount: k, ...(k > 1 ? { minSelect: k } : {}), cancellable: false,
      });
      const frei = [...namen];
      const nimm = (n) => { const j = frei.indexOf(n); if (j < 0) return false; frei.splice(j, 1); return true; };
      const wahl = [...(galerie?.selectedCards || []), ...(galerie?.cardName ? [galerie.cardName] : [])].filter(nimm).slice(0, k);
      while (wahl.length < k && frei.length) wahl.push(frei.shift());
      geholt.push(...wahl);
    }
    for (const n of geholt) await engine.addCardFromDiscardToHand(pi, n, pi, { source: CARD_NAME, reveal: true });
    engine.log('talisman', { player: ps.username, card: CARD_NAME, what: `swapped ${geholt.length} card${geholt.length === 1 ? '' : 's'}` });
    engine.sync();
    return true;
  },

  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU aktiviert die Karte NIE: welche Handkarten sie löscht und welche sie dafür aus der Ablage holt, braucht Deckwissen.',

  // CPU: Karten tauschen lohnt sich kaum ohne Kartenwissen.
  cpuCanActivateEquip() { return false; },
};
