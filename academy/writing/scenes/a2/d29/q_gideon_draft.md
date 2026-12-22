---
id: q_gideon_draft
title: The File III – Der Lesesaal
day: 29-62
time: "18:00"
block: Abend / Library, Lesesaal
strand: side
duty: skippable
thread: quest-gideon
covers: [q_gideon_draft, q_gideon_book, q_gideon_cold_mood]
status: neu
---

# The File III – Der Lesesaal

## Kurzfassung
Rowan fragt Leute, was sie einem Fremden über ihn erzählen würden; jede Antwort wird eine Karteikarte. Abends sitzt Gideon im Lesesaal der Library unter der grünen Lampe. Rowan legt die Karten unter die sechs Überschriften (Pixel-Oberfläche, Maus; die Textzeile unter der Leinwand hat feste Höhe, damit das Fenster beim Anheben einer Karte nicht springt), Gideon liest und nennt genau einen Einwand. Ist der Entwurf sauber, schreibt er die sechs Zeilen in beide Notizbücher: „True. Every line. And nothing in it.“

## Festgelegt
- Material (Option „What would you tell a stranger about me?“, einmal je Figur): Nathan (ab Friendly) schnarcht wie ein Kessel und isst zwei Frühstücke, „best friend: me“; Baylee (ab Friendly) „Gets up before six. Looks at the sea.“; Anni (ab Friendly) zeigt ihr Buch: immer vor ihrer Runde um zehn von Spectral Point weg; Georgie (ab Friendly) „Your turn three is usually wrong“ aus den öffentlichen Replays, und nur wenn Rowan nie gegen sie gewonnen hat: „you've never beaten me“; Pippa (ab Friendly, ab Tag 12) ein Abzug von Rowan mit der Figur, der er am nächsten ist (Freya am Steg, Tobias auf der Spectral-Treppe, Inya vor der Arcade, Fiona an der Feuerstelle, Maisie am Commons-Generator, sonst Nathan auf den Bungalowstufen); trägt der Visitor Pippa (O-233, Spielgestalter „wie empfohlen“), bleibt die Frage möglich, ohne Schwelle, in seiner Fassung: „I'm busy just now. But for you, never.“, der Witz pünktlich, die Kamera mit Deckel, derselbe Abzug mit einem Wochen alten Datum auf der Rückseite, dazu „And then I'd tell them you're mine. That part's not on the print.“; Magnus seine schlechteste Ladder-Quote (langsame Kontrolldecks, 44,1 %, 15 von 34); Cati die Gramm aus ihrem Postheft (26 mit Geldanweisung, 18 ohne, oder keine Briefe; das Zitat für später heißt dann „you send nothing home but postcards“); Zeynep der Placement-Preis aus dem Ledger. Unter Friendly: „I don't know you that well yet“ in der Stimme der Figur, die Frage an dem Tag nicht noch einmal.
- Das Terrassenbuch gibt nach dem Geständnis die Karte „Mr. Pryce“ (Friends; `q_gideon_book`, einmal, Gedanke „That's me. As his guest.“).
- Rowans eigene Karten: Aunt Dee (Aufnahmeakte, hat er schon), Sunday call (Hebel), Laundromat (Hebel), Old phone (Hebel), Money order (nur wenn Rowan Geld nach Hause geschickt hat; Hebel), Post day (nur wenn Rowan je etwas geschickt hat; Catis Heft), Top ten (Hebel: Stolz), One deck (hat er schon), Terraces (Ledger), Shaky hands (Hebel: Lampenfieber).
- Einwand, immer genau einer, in fester Reihenfolge: leere Überschrift, Karte unter falscher Überschrift, benutzbar (Hebel oder Name), unwahr, nirgends aufgeschrieben, mehr als eine Karte, die er schon hat. Fehlt die Lösung noch im Kasten, folgt ein Hinweis (Friends: erst „Unless it's somebody he already has.“, dann „Read the book by the terrace door.“). Ist für eine Überschrift gar nichts Gültiges mehr zu bekommen (Geber fehlt, ausgehöhlt, Wirt, zu wenig Zuneigung), schreibt Gideon selbst Aushilfskarten für alle solchen Überschriften auf einmal (Preis aus dem Ledger, „signed in, out before ten“, „on the draw“). Damit ist jede Akte nach höchstens einem Zusatzabend lösbar (geprüft über alle Kombinationen).
- „Mr. Pryce“ unter Friends, beim ersten Mal: „You'd put me in it.“ — „You're the one person he can't get any more out of.“ (+1, Fakt `gideon_x_q_put_me_in`) oder „You signed it yourself.“ — „How resourceful.“
- Abende: 18:00–21:45 (O-233; vorher ab 19:00) an den Abenden nach dem Geständnis bis zum Samstag vor dem Sonntag; Gideon steht dann im Lesesaal statt auf der Terrasse. Ein Entwurf kostet den Abend (bis mindestens 21:30). „Not tonight“ kostet nichts.
- Sauber: Flag `q_gideon_clean`, +2, Fakt `gideon_x_q_clean`, keine Abende mehr.
- Hat Rowan Leona Gideons Namen gesagt, merkt Gideon es beim nächsten Treffen („You've told someone something about me. I can see it on them.“), nimmt die Akte und geht: „I'll send what we have.“ (am Sonntag geht der beste bisherige Entwurf hinaus; sitzt Leona nicht mehr im Lesesaal, sieht er auf ihren leeren Stuhl; Flags `q_gideon_noticed`, `q_gideon_cold`, −3). Sieben Tage grüßt er nur „Mr. Vance.“ (`q_gideon_cold_mood`).

## Ton
Gideon liest langsam, wie eine Partie im Nachhinein. Jeder Einwand ist ein Satz über den Mann, nie über Rowan.

## Offene Fäden
- Sonntag (`q_gideon_end`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~523 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_gideon_draft` — 71-q-gideon.js:311 · ~449 Wörter
- `q_gideon_book` — 71-q-gideon.js:296 · ~51 Wörter
- `q_gideon_cold_mood` — 71-q-gideon.js:282 · ~23 Wörter

**Auslöser:**
- aufgerufen von `terracebook_read` in System 71-q-gideon-book.js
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
- nichts

**Entscheidungen des Spielers:**
- `q_gideon_draft` Auswahl [wenn nicht F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) › wenn nicht V(s, "q_g…]
  - „"You're the one person he can't get any more out of."“ → Affection gideon +1 (Put me in my own file)
  - „"It's true. It's written down. You signed it yourself."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- gfile_record  — wenn nicht F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) › wenn nicht V(s, "q_gideon_dday") === s.d… (`q_gideon_draft`)
- set q_gideon_dday — wenn nicht F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) › wenn nicht V(s, "q_gideon_dday") === s.d… (`q_gideon_draft`)
- at_least 1290 — wenn nicht F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) › wenn nicht V(s, "q_gideon_dday") === s.d… (`q_gideon_draft`)
- +q_gideon_pryce_said — wenn nicht F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) › wenn nicht V(s, "q_gideon_dday") === s.d… (`q_gideon_draft`)
- Rowan erfährt gideon_x_q_put_me_in („Rowan put Gideon himself under Friends in the file: true, written down in the terrace boo…“) — wenn nicht F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) › wenn nicht V(s, "q_gideon_dday") === s.d… (`q_gideon_draft`)
- +q_gideon_clean — wenn nicht F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) › wenn nicht V(s, "q_gideon_dday") === s.d… (`q_gideon_draft`)
- Affection gideon +2 (Built a useless file with me) — wenn nicht F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) › wenn nicht V(s, "q_gideon_dday") === s.d… (`q_gideon_draft`)
- Rowan erfährt gideon_x_q_clean („He and Rowan built a file about Rowan in the Library reading room that was entirely true …“) — wenn nicht F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) › wenn nicht V(s, "q_gideon_dday") === s.d… (`q_gideon_draft`)
- Notiz gideon: „Finished the file with him in the Library reading room: six lines, every one true, nothin…“ — wenn nicht F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) › wenn nicht V(s, "q_gideon_dday") === s.d… (`q_gideon_draft`)
- +q_gideon_noticed — wenn F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) (`q_gideon_draft`)
- +q_gideon_cold — wenn F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) (`q_gideon_draft`)
- set q_gideon_cold_day — wenn F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) (`q_gideon_draft`)
- Affection gideon -3 (Told someone about me) — wenn F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) (`q_gideon_draft`)
- Rowan erfährt gideon_x_q_noticed („He saw on Leona that Rowan had told her something about him, took the file back and sent …“) — wenn F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) (`q_gideon_draft`)
- Notiz gideon: „Saw on Leona that you had told her about him. Took the file back; on Sunday he'll send th…“ — wenn F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) (`q_gideon_draft`)
- +q_gideon_book_seen (`q_gideon_book`)
- gfile_give pryce (`q_gideon_book`)

**Figuren (Anzahl Redezeilen):** gideon (12)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_gideon_noticed` → Logik in 71-q-gideon.js
- `q_gideon_cold` → Logik in 71-q-gideon.js
<!-- GEN:END -->
