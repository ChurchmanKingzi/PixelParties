---
id: q_georgie_out
title: Ember's Wing III – Grün
day: 10-89
time: "14:00"
block: Nachmittag / Turm-Lobby, Maison Topdeck
strand: side
duty: skippable
thread: quest-georgie
covers: [q_georgie_out, q_georgie_rebook]
status: neu
---

# Ember's Wing III – Grün

## Kurzfassung
Rowan trägt Georgie bei Thandi im grünen Buch aus; Ember unterschreibt mit „E.“. In der Maison Topdeck hält Rowan Garnrollen aus Tinkas grüner Reihe an Embers Flügel, Tinka zeigt die Stichbahn einmal an einem Stoffrest, und dann zeichnet Rowan mit Kreide, Georgie näht nach. Zurück im Turm schreibt Thandi die Minute auf. Georgie lädt Rowan zum Donnerstag ans Postfenster ein.

## Festgelegt
- Ereignis beim Betreten der Spectral Lobby 13:45–14:45 am Termintag (oder Klick auf Georgie/Thandi dort). Thandi fragt zuerst „Back by when?“: vier, halb fünf oder fünf; „Before supper“ ist keine Zeit („Supper isn't a time.“) und wird fünf. Eintrag (Thandis Füller): G. SANTA. Maison Topdeck, Port Mulligan. With R. VANCE (Initiale). Out, Back by. Rowan unterschreibt, Ember auch („Then she signs too.“). Fakten `thandi_1`, `thandi_2`, `thandi_x_q_signout`.
- Weg je 30 Minuten; Georgie zählt Schritte und hört bei vierhundert und etwas auf.
- Tinka (ggf. Kennenlernen; Aurèle im Hintergrund, „He says no to them first.“; sonst „small person“, Georgie: „I'm fourteen.“ – „Then hello, medium person.“): „Doors are the worst.“ Ihre Garnwand hängt seit jeher an der Rückwand der Maison (Sprite, Klickstelle „Tinka's yarn wall“, Szene `stitch_wall`). Vierzehn Grüne; Rowan wählt aus sechs (Oberfläche `STORY.stitch.yarn`): Embers Grün gibt es nicht genau (eine Fabrik, die zugemacht hat); am nächsten ist Bottle (+1, „Nearly is all right. She's been nearly for a long time.“, Tinka: „That's the closest on the island.“), Mint („her when she was new“), Forest/Pine/Ivy („her in the dark“), Olive (Tinka: „khaki pretending“). Nur die Reaktion ändert sich. Fakt `tinka_x_q_yarn_wall`.
- Stichbahn (`STORY.stitch.sew`): Tinkas Vorführung einmal, dann drei Abschnitte (Spitze, Mitte, Ansatz). Ergebnis clean (+2, „You didn't make it lumpy.“), good (+2, „Papa says a seam you've redone is a seam you've checked.“), rough/Tinka hilft (+1). Zeit am Tisch 30–60 Minuten nach Neuanfängen. Faden gratis („Thread for dragons is free.“). Kein Geld zwischen Rowan und Georgie. Fakten `tinka_x_q_stitch`, `georgie_x_q_green`.
- Zurück: Thandi schreibt die Minute. Zu spät: sie nennt die Minuten höflich; Rowan nimmt es auf sich (+1 Georgie, „Noted. Against you. Not against her.“) oder entschuldigt sich (Thandi −1).
- Georgie: Donnerstag um Viertel vor fünf will sie das Telegramm ihres Vaters selbst am Fenster beantworten (Fakt `georgie_6`); Rowan darf kommen (Kalender, Stufe 3).
- Verpasst (`q_georgie_rebook`): Georgie wartete bis Viertel vor drei, Thandi schrieb „not used“ (−1); EIN neuer Termin. Beim zweiten Verpassen hat Thandi gefragt, ob sie Ember mit Schwarz nähen darf; Georgie sagte ja; `QUEST.fail`, `q_georgie_lapsed` (O-220).

## Ton
Ein kleiner Ausflug mit großer Sorgfalt. Thandi trocken und genau, Tinka schnell und laut, bis sie Ember sieht. Georgie am Arbeitstisch im Tisch-Register.

## Offene Fäden
- Donnerstag am Postfenster (`q_georgie_wire`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~1585 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_georgie_out` — 71-q-georgie.js:313 · ~1470 Wörter
- `q_georgie_rebook` — 71-q-georgie.js:486 · ~115 Wörter

**Auslöser:**
- Ereignis `ev_q_georgie_out` → `q_georgie_out` 13:45–14:45
- aufgerufen von `talkw_georgie_evening1` in Freetime georgie
- aufgerufen von `talkw_georgie_day2` in Freetime georgie
- aufgerufen von `talkw_georgie_day2@spectral_lobby` in Freetime georgie
- aufgerufen von `talkw_georgie_day2@library` in Freetime georgie
- aufgerufen von `talkw_georgie_day2@spectral_terrace` in Freetime georgie
- aufgerufen von `talkw_georgie_classes` in Freetime georgie
- aufgerufen von `talkw_georgie_club_fair` in Freetime georgie
- aufgerufen von `talkw_georgie_bonfire` in Freetime georgie
- aufgerufen von `talkw_georgie_town` in Freetime georgie
- aufgerufen von `talkw_georgie_beach` in Freetime georgie
- aufgerufen von `talkw_georgie_week2` in Freetime georgie
- aufgerufen von `talkw_georgie_tod` in Freetime georgie
- aufgerufen von `talkw_eve_georgie_evening1` in Freetime eve
- aufgerufen von `talkw_eve_georgie_day2` in Freetime eve
- aufgerufen von `talkw_eve_georgie_classes` in Freetime eve
- aufgerufen von `talkw_eve_georgie_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_georgie_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_georgie_town` in Freetime eve
- aufgerufen von `talkw_eve_georgie_beach` in Freetime eve
- aufgerufen von `talkw_eve_georgie_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_thandi` ← System 50l-ladder.js [wenn !(s.flags || {})["met_" + r]]; Freetime thandi [wenn !s.flags["met_" + id]]
- `met_tinka` ← System 94-town-a.js [wenn nicht !!(s.flags || {})[k]]
- weiß `georgie_6` („Her father is a long-haul ferry engineer on the northern routes; she …“) ← Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.…]

**Entscheidungen des Spielers:**
- `q_georgie_out` Auswahl
  - „"Four o'clock."“ → set q_georgie_back
  - „"Half past four."“ → set q_georgie_back
  - „"Five."“ → set q_georgie_back
  - „"Before supper."“ → set q_georgie_back
- `q_georgie_out` Auswahl [wenn LATE_BY(s) > 0]
  - „"That's my fault. I said the time. Put my name next to it."“ → Affection georgie +1 (Took the late minutes on himself)
  - „"Sorry. The sewing took longer."“ → Affection thandi -1 (Brought Georgie back late)
- `q_georgie_out` Auswahl
  - „"I'll be there. A quarter to five."“
  - „"I'll try."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_georgie_went (`q_georgie_out`)
- lernt thandi kennen (Thandi Mokoena) — wenn !(s.flags || {})[k] (`q_georgie_out`)
- Rowan erfährt thandi_1 („She is the junior warden of Spectral Tower: anyone taking Georgie Santa (fourteen) or Bra…“) — wenn !(s.flags || {})[k] (`q_georgie_out`)
- Rowan erfährt thandi_2 („She times every return with a brass pocket watch and writes the minute down, early or lat…“), thandi_x_q_signout („She signed Georgie out to Maison Topdeck with Rowan in the green book, asked 'Back by whe…“) (`q_georgie_out`)
- lernt tinka kennen (Tinka Horvath) — wenn !(s.flags || {})[k] (`q_georgie_out`)
- Rowan erfährt tinka_x_q_yarn_wall („Left of the middle rack at Maison Topdeck hangs her pegboard of thread, a row to a color;…“) (`q_georgie_out`)
- stitch_clear yarn (`q_georgie_out`)
- Affection georgie +1 (Found the nearest green for Ember) — wenn YARN(s) === "bottle" (`q_georgie_out`)
- Rowan erfährt tinka_x_q_stitch („She showed Rowan and Georgie how to mend a seam on a scrap, once: one thread, every hole …“) (`q_georgie_out`)
- stitch_clear sew (`q_georgie_out`)
- Affection georgie +1 (Mended Ember's wing with me) — wenn nicht !ST.last(s, "sew") › wenn nicht GR(s) === "clean" › wenn nicht GR(s) === "good" › wenn nicht !V(s,… (`q_georgie_out`)
- Affection georgie +1 (Mended Ember's wing with me) — wenn nicht !ST.last(s, "sew") › wenn nicht GR(s) === "clean" › wenn nicht GR(s) === "good" › wenn !V(s, "q_ge… (`q_georgie_out`)
- Affection georgie +1 (Mended Ember's wing with me) — wenn !ST.last(s, "sew") (`q_georgie_out`)
- Affection georgie +2 (Mended Ember's wing with me) — wenn nicht !ST.last(s, "sew") › wenn nicht GR(s) === "clean" › wenn GR(s) === "good" (`q_georgie_out`)
- Affection georgie +2 (Mended Ember's wing with me, cleanly) — wenn nicht !ST.last(s, "sew") › wenn GR(s) === "clean" (`q_georgie_out`)
- Rowan erfährt georgie_x_q_green („Ember's wing was mended at Maison Topdeck with green thread from Tinka's wall: Rowan chal…“) (`q_georgie_out`)
- +q_georgie_late_back — wenn LATE_BY(s) > 0 (`q_georgie_out`)
- set q_georgie_late — wenn LATE_BY(s) > 0 (`q_georgie_out`)
- Rowan erfährt georgie_6 („Her father is a long-haul ferry engineer on the northern routes; she counts the days betw…“) (`q_georgie_out`)
- set q_georgie_thu (`q_georgie_out`)
- Notiz georgie: „Mended Ember's wing at Maison Topdeck: you chalked the stitch path, she sewed it, in gree…“ (`q_georgie_out`)
- Notiz thandi: „Signed Georgie out to Maison Topdeck with you, Ember included (she signed E.), and wrote …“ (`q_georgie_out`)
- Notiz tinka: „Showed you and Georgie how to sew Ember's torn wing: every hole once, knot to knot. Gave …“ (`q_georgie_out`)
- Affection georgie -1 (Didn't come to the lobby) — wenn nicht !!(s.flags || {})[k] (`q_georgie_rebook`)
- +q_georgie_tsorry — wenn nicht !!(s.flags || {})[k] (`q_georgie_rebook`)
- set q_georgie_tday — wenn nicht !!(s.flags || {})[k] (`q_georgie_rebook`)
- +q_georgie_lapsed — wenn !!(s.flags || {})[k] (`q_georgie_rebook`)
- set q_georgie_tday — wenn !!(s.flags || {})[k] (`q_georgie_rebook`)
- set q_georgie_fday — wenn !!(s.flags || {})[k] (`q_georgie_rebook`)
- Notiz georgie: „You missed the trip to Maison Topdeck twice. Thandi is sewing Ember's wing with black thr…“ — wenn !!(s.flags || {})[k] (`q_georgie_rebook`)

**Figuren (Anzahl Redezeilen):** georgie (23), tinka (16), thandi (14)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_georgie_went` → Logik in 71-q-georgie.js
- weiß `georgie_6` („Her father is a long-haul ferry engineer on the northern routes; she …“) → `pippa_darkroom` (Tag 18, „Die Dunkelkammer“)
- `q_georgie_tsorry` → Logik in 71-q-georgie.js
- `q_georgie_lapsed` → Logik in 71-q-georgie.js
<!-- GEN:END -->
