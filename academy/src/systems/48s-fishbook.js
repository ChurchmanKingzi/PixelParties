<script>/* 48s-fishbook.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Fischbuch per Geschichte (QUESTS.md › Freddie, „[NEU] Fischbuch“; wie Mauds Löffler im Vogelbuch).
// Das Fischbuch ist der Reiter „Fish“ in den Pockets (ui/trinkets-ui.js): alle Einträge mit kind "fish" aus PPSPR.items
// (sprites/sprites-trinkets.js). Bisher nur für Fänge an der Angel gedacht („Fish landed“; Angeln gibt es noch nicht, 96-food.js).
// Neu: Arten mit story: true kommen nie an die Angel, sondern werden in einer Szene GESEHEN (unter Wasser, von der Mole). Sie stehen im
// selben Buch, mit dem Vermerk „seen“ statt „first on Day N“ und mit Freddies Beschriftung (Feld freddie) unter dem Text.
// Entscheidung (OPEN O-211): EIN Buch für beides; Angelfänge kommen später über PPDex.mark("fish", id) dazu, gesehene Arten zählen mit.
//
// SCHNITTSTELLE (STORY.fishbook)
//   SPECIES               Kennungen der Arten, die nur über die Geschichte ins Buch kommen (Quest „Every Creature in the Sea“)
//   see(id)               Schritt: Art gesehen (PPDex.mark("fish", id, { s: 1 }); schon geangelt bleibt geangelt). Spielstand: S.dex.fish
//   seen(s, id)           steht die Art im Buch (gesehen oder gefangen)?
//   count(s)              wie viele der SPECIES im Buch stehen
// Story-Dateien rufen nur see() und lesen seen()/count(); was trinkets-ui.js anzeigt, regelt dort der Vermerk e.s (gesehen).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function () {
  const SPECIES = ["fish_whitespot_puffer", "fish_blanket_octopus", "fish_garden_eel"];
  const book = (s) => ((s && s.dex) || {}).fish || {};
  STORY.fishbook = {
    SPECIES,
    see: (id) => ({ run: (s) => {
      try { if (typeof window !== "undefined" && window.PPDex && window.PPDex.mark) { if (!window.PPDex.has("fish", id)) window.PPDex.mark("fish", id, { s: 1 }); return; } } catch (e) {}
      // ohne Oberfläche (Prüfläufe): direkt in den Spielstand
      s.dex = s.dex || {}; const m = (s.dex.fish = s.dex.fish || {}); if (!m[id]) m[id] = { d: s.day, n: 1, s: 1 };
    }, _h: ["fishbook", id] }),
    seen: (s, id) => !!book(s)[id],
    count: (s) => SPECIES.filter(id => !!book(s)[id]).length
  };
})();
</script>
