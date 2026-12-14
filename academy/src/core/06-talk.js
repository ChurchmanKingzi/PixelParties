<script>/* 06-talk.js */
// GESPRÄCHSSTUFEN (Autor: „Charaktere sollen sich über die Karten bewegen und nach jedem großen Ereignis Neues zu sagen haben“).
// STORY.epoch(s) liefert die aktuelle Stufe; nach ihr richtet sich, was eine Figur auf der Karte sagt und wo sie steht.
//   arrival         Tag 1 bis zum Ende der eigenen Placements (die bisherigen isle_*/row_*-Szenen gelten)
//   post_placement  Tag 1 nach den Placements bis 18:00
//   evening1        Tag 1 ab 18:00 (Abendessen, erste Nacht)
//   day2            Tag 2: die Erstsemester stehen auf dem Board, Orientation
//   classes         Tag 3 vormittags und Tag 5 tagsüber: die ersten Kurse
//   club_fair       Tag 3 ab 14:30 und Tag 4: nach der Club Fair
//   bonfire         Tag 5 ab 19:00 und Tag 6 früh: Commons Bonfire Mixer
//   town            Tag 6 ab 10:00 und Tag 7 vormittags: erster Stadtsamstag, Night Market
//   beach           Tag 7 ab 13:00: Beach Day an der Driftwood Cove
//   week2           ab Tag 8: das erste Wochenblatt der Ladder und danach
//   tod             am Abend nach 22:00 und am Tag nach Fionas Truth or Dare, wenn Rowan dabei war (hat Vorrang)
// Szenen: scene("talk_<figurId>_<stufe>", { steps }) – existiert sie, spielt eine Figur auf der Karte sie statt ihrer
// Orts-/Inselszene (isle_*, amb_*, row_b*, chat_row*); Geschichtsszenen (Stränge 41–44, Placement-Nachmittag) bleiben unberührt.
// Fehlt die Szene einer Stufe, gilt die jüngste frühere vorhandene Stufe derselben Figur (außer vor den Placements).
// Plätze: STORY.talkAt.push({ id, lid, spot: [kartenId, x, y], when: (s) => …, tag }) – die Figur steht dort, solange when gilt
// (lid = Ort der Geschichte, an dem das Gespräch spielt; when sollte die Stufe und ein Zeitfenster prüfen). 99-talk-route.js setzt das um.
// Bühnenplatz einer Szene (Quest-Termin, 71-q-baylee.js): derselbe Eintrag mit own: true und scene in STORY.stageAt (99-talk-route.js
// hängt ihn mit stage: true an STORY.talkAt an). Vor ihm weichen die übrigen Plätze der Figur (Tagesplan, Gesprächsplätze, Wohnsitz,
// Abendregel), er selbst endet nur mit seinem when.
// Abends gilt darüber die Abendregel (91-ambient.js, STORY.evening): ab der Aufbruchszeit der Figur (20:00–22:00, je Figur fest)
// weichen ihre Plätze außerhalb des eigenen Wohnbereichs (außer bei Abendereignissen und an Abendorten), sie steht dann an ihrem
// Wohnort (Veranda/Bungalow, Rare-Hall-Lobby, Tower-Terrasse) und spricht dort ihre Stufen-Szene ab dem Wiedersehens-Teil
// (eve_<id>_<stufe>); ab 23:00 schlafen alle. Wer einen Platz nach 20:00 außerhalb des Wohnbereichs braucht: EVX in 91-ambient.js.
(function () {
  const EPOCHS = ['arrival', 'post_placement', 'evening1', 'day2', 'classes', 'club_fair', 'bonfire', 'town', 'beach', 'week2', 'tod'];
  function epoch(s) {
    const d = s.day, m = s.minutes, f = s.flags || {}, v = s.vars || {};
    if (f.tod_attended && v.tod_day && ((d === v.tod_day && m >= 1320) || d === v.tod_day + 1)) return 'tod';
    return baseEpoch(s);
  }
  // die Stufe ohne Truth-or-Dare-Vorrang (Rückfall für Figuren ohne eigene tod-Szene)
  function baseEpoch(s) {
    const d = s.day, m = s.minutes, v = s.vars || {};
    if (d === 1) { if (v.pl_phase !== 'done') return 'arrival'; return m < 1080 ? 'post_placement' : 'evening1'; }
    if (d === 2) return 'day2';
    if (d === 3) return m < 870 ? 'classes' : 'club_fair';
    if (d === 4) return 'club_fair';
    if (d === 5) return m < 1140 ? 'classes' : 'bonfire';
    if (d === 6) return m < 600 ? 'bonfire' : 'town';
    if (d === 7) return m < 780 ? 'town' : 'beach';
    return 'week2';
  }
  const hours = (a, b) => (s) => s.minutes >= a * 60 && s.minutes < b * 60;
  // at(…): gilt in diesen Stufen – am Truth-or-Dare-Tag auch, wenn die Stufe des Tages passt (Plätze verschwinden dann nicht)
  const at = (...eps) => (s) => eps.indexOf(epoch(s)) >= 0 || eps.indexOf(baseEpoch(s)) >= 0;
  STORY.epochs = EPOCHS; STORY.epoch = epoch; STORY.baseEpoch = baseEpoch; STORY.talkAt = STORY.talkAt || [];
  // Heimatorte der Grundfassungen: STORY.talkHome["<id>_<stufe>"] = ["lid", …] — dort spielt talk_<id>_<stufe>; an jedem anderen Ort
  // braucht die Figur eine Ortsfassung talk_<id>_<stufe>@<lid> (99-talk-route.js). Ohne Eintrag gilt der erste Ort der Stufe
  // (frühester Platz am ersten Tag der Stufe). Prüfen: node tools/talkplaces.js
  STORY.talkHome = STORY.talkHome || {};
  // place(id, s): Ort der Geschichte, an dem die Figur gerade auf der Karte steht (wie mapPeople in _tail.html, samt Abendregel
  // und Heimplätzen der Abendregel), sonst null. Für Zeilen, die nur an einem Ort stimmen: STORY.talkHelp.at_(id, "quad", …)(s).
  const shownObj = (o, s) => { try { return typeof o.when === 'function' ? !!o.when(s) : (typeof cmpCond === 'function' ? !!cmpCond(s, o.when) : o.when == null); } catch (e) { return false; } };
  function place(id, s) {
    const L = STORY.world && STORY.world.locations; if (!L || !s) return null;
    if ((s.flags || {})['follow_' + id]) return null;
    for (const [lid, loc] of Object.entries(L)) for (const o of loc.objects || []) if (o.sprite === id && shownObj(o, s)) return lid;
    return null;
  }
  const at_ = (id, ...lids) => (s) => lids.indexOf(place(id, s)) >= 0;
  STORY.talkHelp = { hours, at, both: (a, b) => (s) => a(s) && b(s), place, at_ };
})();
</script>
