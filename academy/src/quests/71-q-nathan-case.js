<script>/* 71-q-nathan-case.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Nathans Beweisheft (Fall „CARDS“ der Quest „The Evidence“, 71-q-nathan.js)
// Spielgestalter 10.12.2026, QUESTS.md › Nathan: „Beweise sammeln, Heft ordnen“. Story-Dateien müssen diese Datei NICHT lesen;
// sie benutzen nur die Schnittstelle unten. Kein Rätsel mit Schrift, keine Anzeige: Das Heft gibt es nur als Text (Kanon: Nathans
// dickes Notizbuch mit Gummiband und EVIDENCE auf dem Deckel, 31-deck-a.js; Geschenk-Sprite g1_evidence_notebook). Rowan sieht nie eine Liste im Menü; was im Heft steht, erzählen die Szenen.
//
// ZEILEN DES HEFTS (fest, Kanon der Quest):
//   rares   Nathan: zwei Rares, Terraces, Woche zwei, mittags. SCHWACH: Er hat die Wette selbst angenommen („DEAL“, w2_brant).
//   moth    Trixie: ihr Foil „Motharch Squire“ („Sir Dusty“), Terraces, mittags, „a loan“.
//   ed      Ed: seine beste Karte gegen eine Goldkette „getauscht“ (die Kette färbte den Hals grün); die Karte lag Tage später
//           wieder auf seinem Kissen (Kanon tobias_6; wer sie zurückbrachte, bleibt offen). Zählt mit, Vermerk „CAME BACK ???“.
//   sammy   Sammy: „taken by the dark“. In Wahrheit hat Brant ihn in Woche zwei auf den Terraces um seine Rare „getauscht“ (drei Commons,
//           Hand auf der Schulter; Bibel AGENDA Tag 8/12, EVENTS 91 „people he robbed“). SCHWACH, solange nur „the dark“ dasteht (kein
//           Tag, kein Ort); fix: Sammy sagt es selbst, oder Tomi hat es gesehen. Berichtigt eine Karten-Zeile wie die anderen.
//   tomi    Tomi: jeden Freitag eine Binderseite (je Woche eine; Zahl über pages(s)).
//   hedda   Heddas Petition gegen die „Terraces tax“: Daten, zwei Unterschriften (ihre und eine Biene). Bestätigung, keine Karte.
//   dex     Dex: Jemand mit Goldkette wollte ihm einen Foil Motharch Squire mit TRIXIE auf der Hülle verkaufen; er kaufte nicht.
//   gideon  Gideon hält zwei Schuldscheine von Brant. Keine Karte; ob es ins Heft kommt, entscheidet Rowan (cross/keep).
//
// SCHNITTSTELLE (STORY.casebook)
//   add(key)              Schritt: Zeile ins Heft (einmal; merkt den Tag)
//   fix(key)              Schritt: Zeile berichtigt (nur sammy: Tag und Ort statt „the dark“)
//   cross(key)            Schritt: Zeile durchgestrichen          keep(key)   Schritt: Zeile bleibt ausdrücklich stehen
//   order()               Schritt: Heft neu geordnet (eine Zeile je Karte, Blockbuchstaben, Farben statt Wörter)
//   returned()            Schritt: Brant hat die Karten zurückgegeben (für Akt 2: Brants Tisch, Bibel c_m3_brant_table)
//   has(s, key)  crossed(s, key)  kept(s, key)  fixed(s, key)  ordered(s)  isReturned(s)
//   count(s)              Zahl der Zeilen im Heft (ohne Durchgestrichenes)
//   cards(s)              Zahl der Karten-Zeilen, die zum Muster passen und stehen (rares, moth, ed, tomi; sammy nur berichtigt)
//   weak(s)               Liste der schwachen Zeilen, die noch stehen (["sammy", "rares"]): was Tavita, Bex oder Brant aufspießen
//   strength(s)           cards + Bestätigungen (hedda, dex) − schwache Zeilen; 0 bis 7
//   pages(s)              Zahl der Freitage seit Schulbeginn bis heute (Tomis fehlende Seiten), mindestens 1
//   LINE                  die Zeilen als Blockbuchstaben-Text (für Szenen, die eine Zeile vorlesen): LINE[key]; berichtigt: LINE.sammyFixed
// SPIELSTAND (nur hier geschrieben): s.vars.casebook = { got: {key: Tag}, cross: {key: true}, keep: {key: true}, fix: {key: true},
//   ordered: Tag, returned: Tag }
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function () {
  const KEYS = ["rares", "moth", "ed", "sammy", "tomi", "hedda", "dex", "gideon"];
  const CARDS = ["rares", "moth", "ed", "tomi"];
  const st = (s) => { s.vars = s.vars || {}; const c = s.vars.casebook || (s.vars.casebook = {});
    c.got = c.got || {}; c.cross = c.cross || {}; c.keep = c.keep || {}; c.fix = c.fix || {}; return c; };
  const pk = (s) => ((s && s.vars) || {}).casebook || {};
  const has = (s, k) => !!(pk(s).got || {})[k];
  const crossed = (s, k) => !!(pk(s).cross || {})[k];
  const stands = (s, k) => has(s, k) && !crossed(s, k);
  // Freitage seit Tag 1 (Tag 1 = Montag; Freitag = Tag 5, 12, 19 …), die bis heute Mittag vorbei sind
  const pages = (s) => { const d = (s && s.day) || 1; let n = 0; for (let f = 5; f <= d; f += 7) if (f < d || (s.minutes || 0) >= 840) n++; return Math.max(1, n); };
  const weak = (s) => {
    const out = [];
    if (stands(s, "sammy") && !(pk(s).fix || {}).sammy) out.push("sammy");
    if (stands(s, "rares")) out.push("rares");
    return out;
  };
  const cards = (s) => CARDS.filter(k => stands(s, k)).length + (stands(s, "sammy") && (pk(s).fix || {}).sammy ? 1 : 0);
  const strength = (s) => Math.max(0, Math.min(7, cards(s) + (stands(s, "hedda") ? 1 : 0) + (stands(s, "dex") ? 1 : 0) - weak(s).length));
  const LINE = {
    rares: "NATHAN — 2 RARES — TERRACES (red) — WEEK 2 — LUNCH",
    moth: "TRIXIE — MOTHARCH SQUIRE, FOIL (\"SIR DUSTY\") — TERRACES (red) — LUNCH — \"A LOAN\"",
    ed: "ED — BEST CARD — FOR A CHAIN (green neck) — CAME BACK ON HIS PILLOW ???",
    sammy: "SAMMY — BEST CARD — \"THE DARK\"",
    sammyFixed: "SAMMY — 1 RARE FOR 3 COMMONS — HAND ON THE SHOULDER — TERRACES (red) — WEEK 2",
    tomi: "TOMI — 1 BINDER PAGE — EVERY FRIDAY (blue)",
    hedda: "HEDDA — PETITION — DATES — 2 SIGNATURES (1 IS A BEE)",
    dex: "DEX — SOMEBODY TRIED TO SELL SIR DUSTY — GOLD CHAIN — DEX SAID NO",
    gideon: "GIDEON PRYCE — HOLDS 2 IOUs — WHY ???"
  };
  const mark = (k, f) => ({ run: (s) => { if (KEYS.indexOf(k) >= 0) f(st(s), s); }, _h: ["casebook", k] });
  STORY.casebook = {
    KEYS, LINE,
    add: (k) => mark(k, (c, s) => { if (!c.got[k]) c.got[k] = s.day; }),
    fix: (k) => mark(k, (c) => { c.fix[k] = true; }),
    cross: (k) => mark(k, (c) => { c.cross[k] = true; delete c.keep[k]; }),
    keep: (k) => mark(k, (c) => { c.keep[k] = true; delete c.cross[k]; }),
    order: () => ({ run: (s) => { const c = st(s); if (!c.ordered) c.ordered = s.day; }, _h: ["casebook", "order"] }),
    returned: () => ({ run: (s) => { const c = st(s); if (!c.returned) c.returned = s.day; }, _h: ["casebook", "returned"] }),
    has, crossed,
    kept: (s, k) => !!(pk(s).keep || {})[k],
    fixed: (s, k) => !!(pk(s).fix || {})[k],
    ordered: (s) => !!pk(s).ordered,
    isReturned: (s) => !!pk(s).returned,
    count: (s) => KEYS.filter(k => stands(s, k)).length,
    cards, weak, strength, pages
  };
})();
</script>
