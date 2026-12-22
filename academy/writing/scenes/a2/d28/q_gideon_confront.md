---
id: q_gideon_confront
title: The File II – Die vierte Möglichkeit
day: 28-60
time: "18:00"
block: Abend / Spectral-Terrasse
strand: side
duty: skippable
thread: quest-gideon
covers: [q_gideon_confront, q_gideon_denied_mood]
status: neu
---

# The File II – Die vierte Möglichkeit

## Kurzfassung
Rowan setzt die Spuren zusammen und stellt Gideon abends auf der Spectral-Terrasse. Die Terrasse ist abends nie leer. Vor Zeugen leugnet Gideon makellos und lacht ihn freundlich aus. Bittet Rowan ihn um ein Wort unter vier Augen, gehen sie ans Ende der Balustrade hinter den Cabanas, und Gideon gibt zu, so viel er muss: Es gibt einen Mann, dem seine Familie viel Geld schuldet. Der will bis Sonntag ein Papier über Rowan. Gideon rechnet die vier Wege vor wie eine Partie und schlägt den vierten vor: eine Akte, die ganz wahr und ganz nutzlos ist. Zum Schluss trägt er Rowan ins Terrassenbuch ein, zum ersten Mal überhaupt jemanden.

## Festgelegt
- Spur Anni (Option „Has Gideon been anywhere he doesn't usually go?“, getroffen, nicht ausgehöhlt): „I am not noting it. I am telling you.“ Mr. Pryce war zweimal nach neun aus dem Tower (drei Tage und einen Tag vor dem Start, mit Uhrzeiten), Commons-Sand auf der Treppe; „out of pattern“, er geht dort nur für eine Ehrenschuld hin. „I keep his hours, Mr. Vance.“ Flag `q_gideon_anni`, Fakt `anni_x_q_gideon_hours`.
- Spur Tomi (Option „Has anybody been buying anything about me?“): „Glove-boy bought what you get in the post. I sold him the truth; it's policy.“ „Now I'm selling you that I sold it. Same price.“ Drei SC oder ein Gefallen (Flag `q_gideon_tomi_favor`, wird nie eingelöst; OPEN) oder „Never mind“ (Option bleibt). Inhalt: Briefe der Tante jedes zweite Boot, riechen nach Seife; Geld kam nie (mit `dee_sent_40`: einmal). Gratis: „you're not my only customer this week.“ Flag `q_gideon_tomi`, Fakt `tomi_x_q_sold_gideon`.
- Rowans Vorwurf nennt nur, was er wirklich weiß (Tomi nur mit `q_gideon_tomi`, Annis Buch nur mit `q_gideon_anni`).
- Stellen: zwei Spuren (Nathan zählt); fehlen Anni und Tomi beide, genügt Nathan ab dem Folgetag. Option „You've been asking about me.“ nur auf der Spectral-Terrasse 18:00–21:30 (er schickt Rowan später weg: Annis Runde um zehn); anderswo „We need to talk. About Nathan.“ → „The terrace, any evening. I'm always there.“
- Die Terrasse ist abends nie leer (Tagespläne: ab halb neun kommen die Bewohner herauf; die Einleitung richtet sich nach der Uhrzeit). „Say it here“: Leugnen (Mr. Whisper erzählt jedem alles, Mr. Reyes verkauft Gerüchte über Hüllenpreise), Flag `q_gideon_denied`, Var `q_gideon_deny`; an dem Abend keine Option mehr. Am Tag danach grüßt Gideon „a shade more courteous“ (`q_gideon_denied_mood`); beim nächsten Versuch: „Mr. Vance. Again.“ „A word, Gideon. Not here.“: Gideon nimmt Glas und Notizbuch und geht ans Ende der Balustrade hinter den Cabanas, wo die Lampen nicht hinreichen; dort das Geständnis (keine Wartezeit).
- Geständnis (allein): „There is a man I owe.“ Vor Tag 61 ruft er sonntags um sieben an; ab Tag 61 ist er auf der Insel und will das Papier sonntags um sieben in der Hand (maßgeblich ist der Fälligkeitssonntag: Geständnis an Tag 59/60 mit Sonntag 63 → „This Sunday he'll be here himself“). Nie ein Name. Rowan wurde „von Hand eingetragen“, seine Seite ist die einzige leere. Vier Wege: nichts (dann jemand weniger Sorgfältiges), Lügen (er prüft gegen eine zweite Quelle), Wahrheit (Rowan lebt damit), „A file that's entirely true and entirely useless.“ Zwei gleiche schwarze Notizbücher: linke Seiten gleich, rechte nicht (Fakt `gideon_x_q_two_notebooks`).
- Regeln wörtlich: sechs Überschriften (Family, Money, Habits, Game, Friends, Weakness); eine Karte je Überschrift; nichts, was er bezahlen, heilen oder über das er jemanden erreichen kann; alles wahr und dort aufgeschrieben, wo er schon liest (Aufnahmeakte, Annis Flurbuch, Ladder-Brett, Zeyneps Ledger, Catis Postheft, Terrassenbuch); höchstens eine Sache, die er schon hat („he counts padding“). Karteikarten (`STORY.gfile.start`: Rowans eigene Karten). Entwürfe abends ab sechs (O-233) im Lesesaal der Library, einer je Abend („any evening from six“).
- Fälligkeit (`q_gideon_due`): der erste Sonntag, der mindestens drei Tage nach dem Geständnis liegt (also mindestens zwei Entwurfsabende); sonst der Sonntag danach, und Gideon sagt: „Not this Sunday; it's too close. I've told him the one after. He allows that once.“ Sperrtage werden übersprungen, ebenso Sonntag 35 (Ashtons Party auf der Terrasse; Gideon: „This Sunday the terrace belongs to Mr. Beaumont-Lyle's birthday …“). Sonntag 63 (Empfang auf der Terrasse bis 21:15) geht, Gideon sagt es an. Stellen nur bis Tag 60 (letzter Fälligkeitssonntag 63, danach Ausgangssperre, O-231). Kalender: „Gideon: Sunday“, 19:20 (Tag 63: 21:20), Spectral-Terrasse.
- Terrassenbuch: „G. Pryce. Guest: <Initiale>. Vance.“ (nur am Pult zu lesen, die Szene nennt den Namen nicht), mit der Uhrzeit, zu der Rowan heraufkam (Var `q_gideon_cin`; Gideon sah nie auf eine Uhr), beim Gehen „out“ (`STORY.terracebook.sign/out`); „It turns out I had to look up which column. Don't make a habit of it.“ Fakten `gideon_x_q_man_owed`, `gideon_x_q_four_ways`, `gideon_x_q_first_signed`; Gideon weiß `rowan_x_q_asked_alone`. Zuneigung +2, Stufe 2.

## Ton
Gideon höflich, kühl, exakt; er spricht ins Dunkel hinter der Balustrade, nicht zu Rowan. Das Geständnis klingt wie eine Spielanalyse. Kein Selbstmitleid.

## Offene Fäden
- Material sammeln, Entwürfe (`q_gideon_draft`), Leona (`q_gideon_leona`), Sonntag (`q_gideon_end`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~1077 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_gideon_confront` — 71-q-gideon.js:203 · ~1055 Wörter
- `q_gideon_denied_mood` — 71-q-gideon.js:277 · ~22 Wörter

**Auslöser:**
- aufgerufen von `talkw_gideon_post_placement` in Freetime gideon
- aufgerufen von `talkw_gideon_evening1` in Freetime gideon
- aufgerufen von `talkw_gideon_day2` in Freetime gideon
- aufgerufen von `talkw_gideon_day2@duel_terraces` in Freetime gideon
- aufgerufen von `talkw_gideon_day2@card_shop` in Freetime gideon
- aufgerufen von `talkw_gideon_day2@spectral_terrace` in Freetime gideon
- aufgerufen von `talkw_gideon_classes` in Freetime gideon
- aufgerufen von `talkw_gideon_club_fair` in Freetime gideon
- aufgerufen von `talkw_gideon_bonfire` in Freetime gideon
- aufgerufen von `talkw_gideon_town` in Freetime gideon
- aufgerufen von `talkw_gideon_town@card_shop` in Freetime gideon
- aufgerufen von `talkw_gideon_beach` in Freetime gideon
- aufgerufen von `talkw_gideon_week2` in Freetime gideon
- aufgerufen von `talkw_gideon_tod` in Freetime gideon
- aufgerufen von `talkw_eve_gideon_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_gideon_evening1` in Freetime eve
- aufgerufen von `talkw_eve_gideon_day2` in Freetime eve
- aufgerufen von `talkw_eve_gideon_classes` in Freetime eve
- aufgerufen von `talkw_eve_gideon_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_gideon_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_gideon_town` in Freetime eve
- aufgerufen von `talkw_eve_gideon_beach` in Freetime eve
- aufgerufen von `talkw_eve_gideon_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_gideon_anni` ← (Motor/Hülle oder nie gesetzt)
- `q_gideon_tomi` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `q_gideon_confront` Auswahl
  - „Say it here, in front of the terrace.“ → +q_gideon_denied; set q_gideon_deny; Notiz gideon: „Denied everything on the terrace, in front of half the Tower, without a single wrong note.“
  - „"A word, Gideon. Not here."“
- `q_gideon_confront` Auswahl
  - „"Why tell me?"“
  - „"You could have just refused him."“
  - „"All right. Let's write it."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_gideon_cin (`q_gideon_confront`)
- gfile_start  (`q_gideon_confront`)
- +q_gideon_admit (`q_gideon_confront`)
- set q_gideon_admit_day (`q_gideon_confront`)
- set q_gideon_due (`q_gideon_confront`)
- tbook_sign gideon_rowan (`q_gideon_confront`)
- Affection gideon +2 (Asked me alone, and listened) (`q_gideon_confront`)
- Rowan erfährt gideon_x_q_man_owed („There is a man his family owes a great deal of money. Gideon sends him a paper on every f…“), gideon_x_q_four_ways („He thinks there are four ways to answer the man he owes: send nothing, send lies, send th…“), gideon_x_q_two_notebooks („He carries two identical black notebooks. The left-hand pages are the same in both; the r…“), gideon_x_q_first_signed („He had never signed anyone into the Spectral terrace book until he signed in Rowan, the n…“) (`q_gideon_confront`)
- gideon erfährt von Rowan rowan_x_q_asked_alone („He asked Gideon for a word away from the others, at the far end of the Spectral terrace b…“) (`q_gideon_confront`)
- Notiz gideon: „There is a man his family owes. He wants a paper on you by Sunday. Gideon would rather se…“ (`q_gideon_confront`)
- tbook_out gideon_rowan (`q_gideon_confront`)

**Figuren (Anzahl Redezeilen):** gideon (29)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_gideon_denied` → Logik in 71-q-gideon.js
- `q_gideon_admit` → Freetime magnus, Logik in 71-q-gideon.js
<!-- GEN:END -->
