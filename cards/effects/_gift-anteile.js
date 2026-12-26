// ═══════════════════════════════════════════
//  SHARED: die zwei Anteile des Gifts an einem Hero (Entscheidung 184, Spielgestalter 26.12.2026)
//
//  „Geht der Paraseed, verschwindet NUR sein eigenes Gift, nicht alle Stacks … separat speichern."
//
//  `hero.statuses.poisoned` bleibt EIN Eintrag (jeder Leser „ist er Poisoned?", „wie viele Stapel?" stimmt weiter):
//    stacks            alle Stapel zusammen: danach tickt das Gift (EIN Treffer je Zug)
//    paraseedStacks    davon von Paraseeds (fehlt = keine); geht ausschließlich mit der jeweiligen Paraseed
//    unhealable        solange Paraseed-Stapel liegen, ist das ganze Gift unheilbar („That Hero's Poison cannot be healed")
//    _sonstigHeilbar   das sonstige Gift ist für sich genommen heilbar und wird es wieder, wenn die letzte Paraseed geht
//    _paraseedSperre   eine wirksame Paraseed liegt am Hero, ihr eigenes Gift prallt aber ab (Stoneskin …): auch dann ist sonstiges Gift unheilbar (Entscheidung 245)
//    _paraseedQuelle   Verursacher des Paraseed-Anteils (kommt zum Zug, wenn das sonstige Gift abgefangen wird)
//  Verursacher, `appliedTurn` und Marken (`deadly`, `_torchure`, `_wizardAnteil` …) gehören sonst dem sonstigen Gift.
//  Geschrieben wird nur von der Engine (`addHeroStatus`, `removeHeroStatus`, `paraseedGiftSetzen`).
// ═══════════════════════════════════════════

const QUELLE = ['appliedBy', 'appliedByHero', 'appliedByInst', 'appliedByCard', 'appliedTurn', 'seitZug', 'source'];

/** Die Herkunftsfelder aus `von` nach `nach` übertragen; was dort fehlt, fällt weg. */
function uebernimmQuelle(nach, von) {
  for (const k of QUELLE) { if (von[k] === undefined) delete nach[k]; else nach[k] = von[k]; }
}

/** Stapel des sonstigen Gifts (ohne Paraseeds). */
function sonstigeStapel(gift) { return gift ? (gift.stacks || 1) - (gift.paraseedStacks || 0) : 0; }

/** `opts.paraseedStacks` weitere Paraseed-Stapel kommen zu liegendem Gift (`stacks` zählt der Aufrufer). */
function paraseedDazu(gift, opts) {
  if (!gift.paraseedStacks) {
    gift._sonstigHeilbar = !gift.unhealable;
    gift._paraseedQuelle = {};
    uebernimmQuelle(gift._paraseedQuelle, opts);
  }
  gift.paraseedStacks = (gift.paraseedStacks || 0) + opts.paraseedStacks;
  gift.unhealable = true;
}

/** Sonstiges Gift kommt zu liegendem Paraseed-Gift (`stacks` zählt der Aufrufer, NACH diesem Aufruf). */
function sonstigesDazu(gift, neu) {
  if (sonstigeStapel(gift) > 0) { if (neu.unhealable) gift._sonstigHeilbar = false; return; }
  gift._paraseedQuelle = {};
  uebernimmQuelle(gift._paraseedQuelle, gift);
  uebernimmQuelle(gift, neu);
  gift._sonstigHeilbar = !neu.unhealable;
  delete gift.noAbsorb;   // Resistance darf das sonstige Gift abfangen
}

/** Das sonstige Gift geht (abgefangen), der Paraseed-Anteil bleibt. `false`, wenn es keines gab. */
function sonstigesWeg(gift) {
  if (sonstigeStapel(gift) <= 0) return false;
  gift.stacks = gift.paraseedStacks;
  uebernimmQuelle(gift, gift._paraseedQuelle || {});
  for (const k of ['_sonstigHeilbar', '_paraseedQuelle', '_torchure', '_chillyWizardId', '_wizardAnteil']) delete gift[k];
  gift.noAbsorb = true;
  return true;
}

/** Den Paraseed-Anteil auf `soll` senken. `true`: danach ist kein Gift mehr da, der Status selbst muss weg. */
function paraseedSenken(gift, soll) {
  gift.stacks = (gift.stacks || 1) - (gift.paraseedStacks || 0) + soll;
  gift.paraseedStacks = soll;
  if (soll > 0) return false;
  delete gift.paraseedStacks;
  if (gift._sonstigHeilbar) delete gift.unhealable;
  delete gift._sonstigHeilbar; delete gift._paraseedQuelle;
  return gift.stacks <= 0;
}

/** Entscheidung 245 (Spielgestalter 26.12.2026): solange eine wirksame Paraseed am Hero liegt, ist KEIN Gift heilbar — auch wenn sie selbst keinen Stapel hält. */
function sperren(gift) {
  if (!gift || gift.paraseedStacks || gift._paraseedSperre) return;
  gift._sonstigHeilbar = !gift.unhealable;
  gift.unhealable = gift._paraseedSperre = true;
}
function entsperren(gift) {
  if (!gift?._paraseedSperre) return;
  if (gift._sonstigHeilbar) delete gift.unhealable;
  delete gift._sonstigHeilbar; delete gift._paraseedSperre;
}

module.exports = { sperren, entsperren, sonstigeStapel, paraseedDazu, sonstigesDazu, sonstigesWeg, paraseedSenken };
