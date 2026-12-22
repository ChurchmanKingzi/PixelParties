---
id: q_teobalt_pipe
title: The Thing That Can't Be Scheduled VIII – Das Rohr
day: 32-46
time: "ab 07:45"
block: Donnerstag / Commons, Bungalow 2 und Mamas Treppe
strand: side
duty: skippable
thread: quest-teobalt
covers: [q_teobalt_pipe, q_teobalt_h_baylee, q_teobalt_h_tobias, q_teobalt_h_maisie, q_teobalt_h_silas]
status: neu
---

# The Thing That Can't Be Scheduled VIII – Das Rohr

## Kurzfassung
Donnerstag früh fällt die Nadel am Boiler, oder Hedda (sonst Trixie) kommt barfuß gerannt: Bungalow 2 ist ein See. Zuerst der Haupthahn: wer den Umschlag des Boilerbuchs oder die Schlüsselseite gelesen hat, weiß „under Mama's kitchen steps, red wheel“; sonst raten (Waschbeckenhahn, Boilerschrank; je fünf Minuten) oder Mama fragen (zehn Minuten). Dann bis zu zwei Helfer holen: Baylee (ab 20), Tobias (ab 35, sonst „Ain't my pipe, Vance.“), Maisie (getroffen, ab 25), Silas (Zettel auf einer Seite aus dem Boilerbuch; Mama legt ihn unter die Zuckerdose, „He comes for his bread at ten“; erst ab zehn). Auf den Stufen von Bungalow 2 plant Rowan den Tag um (Pixel-Tafel `STORY.rota.replan`): je Zeile eine Person oder LEAVE, Überschneidungen blinken rot. „Leave the list as it is“ schließt die Tafel ohne Änderung.

## Festgelegt
- Ereignis `ev_q_teobalt_pipe` (Donnerstag ab 07:45, nur auf dem Campus; 07:30–07:45 bleibt dem Boiler mit der fallenden Nadel) oder aus der Boilerszene; `STORY.rota.burst`. Bricht es nach 08:55, liegen Reparatur und Wischen nach dem Unterricht (14:15).
- Regeln der Tafel: das Rohr nur Silas, Baylee, Maisie (Silas erst 10:00–11:00); den Rat nur Rowan; die Leiter nicht Silas; 09:00–14:00 Unterricht. Hedda (Njord) steht im Wasser: ihre Zeilen sind offen. „Pin it up“ erst ohne Überschneidung; LEAVE ist immer erlaubt.
- Steht Rowan selbst beim Wischen (keine Klickstelle), wischt er gleich nach dem Umplanen (30 Minuten, `q_teobalt_mop`). Ohne angeheftete Tafel repariert ein geholter Helfer (nicht Tobias) das Rohr trotzdem.
- Nach dem Anheften: Helferzeilen erledigt, LEAVE hinten in den Ordner; ohne Reparatur bleibt Bungalow 2 trocken und ohne Wasser (Notiz). Var `q_teobalt_fix`, Zähler `q_teobalt_stop` (Fehlversuche, Notiz hinten).
- Tobias: jeder Satz mit Saltgate-Merkmal; Maisie warm-ländlich.

## Ton
Laut und nass, dann still auf der Treppe mit Bleistift. „Nobody's list has this on it.“

## Offene Fäden
- Die Ratssitzung am Nachmittag (`q_teobalt_council`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (5, zusammen ~602 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_teobalt_pipe` — 71-q-teobalt.js:774 · ~364 Wörter
- `q_teobalt_h_baylee` — 71-q-teobalt.js · ~38 Wörter
- `q_teobalt_h_tobias` — 71-q-teobalt.js · ~59 Wörter
- `q_teobalt_h_maisie` — 71-q-teobalt.js · ~55 Wörter
- `q_teobalt_h_silas` — 71-q-teobalt.js · ~86 Wörter

**Auslöser:**
- Ereignis `ev_q_teobalt_pipe` → `q_teobalt_pipe` 07:45–20:00
- aufgerufen von `q_teobalt_j_d2_boiler` in `q_teobalt_days` (Tag 31–47, „The Thing That Can't Be Scheduled VII – Die Liste“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_maisie` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen]; +6
- `q_teobalt_budget` ← `q_teobalt_folder` (Tag 23–42, „The Thing That Can't Be Scheduled V – Der Ordner“) [Option „Look at the budget section.“ › wenn !(s.flags || {})[k]]

**Entscheidungen des Spielers:**
- `q_teobalt_pipe` Auswahl
  - „Under Mama's kitchen steps. The red wheel.“ (nur wenn !!(s.flags || {}).q_teobalt_cover_read || !!(s.flags || {}).q_teobalt_budget || RO.figures(s))
  - „Run and ask Mama.“ → set q_teobalt_stop
  - „The tap under the sink in Bungalow 2.“ (nur wenn !(s.flags || {})[k]) → +q_teobalt_w0; set q_teobalt_stop
  - „The boiler cupboard at Mama's.“ (nur wenn !(s.flags || {})[k]) → +q_teobalt_w1; set q_teobalt_stop
  - „Look in the folder.“ (nur wenn !(s.flags || {})[k]) → +q_teobalt_w2; +q_teobalt_cover_read
- `q_teobalt_pipe` Auswahl [wenn nicht RO.helpers(s).length >= 2]
  - „Fetch Baylee.“ (nur wenn RO.helpers(s).indexOf("baylee") < 0 && !(s.flags || {}).q_teobalt_h_baylee)
  - „Fetch Tobias.“ (nur wenn RO.helpers(s).indexOf("tobias") < 0 && !(s.flags || {}).q_teobalt_h_tobias)
  - „Fetch Maisie.“ (nur wenn RO.helpers(s).indexOf("maisie") < 0 && !(s.flags || {}).q_teobalt_h_maisie && !!(s.flags || {}).met_maisie)
  - „Leave a note for Mr. Grieve.“ (nur wenn RO.helpers(s).indexOf("silas") < 0 && !(s.flags || {}).q_teobalt_h_silas)
  - „That'll have to do.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- rota_burst  (`q_teobalt_pipe`)
- +q_teobalt_burst (`q_teobalt_pipe`)
- rota_pin  (`q_teobalt_pipe`)
- q_teobalt_settle  (`q_teobalt_pipe`)

**Figuren (Anzahl Redezeilen):** tobias (2), hedda (1), baylee (1), maisie (1), odalys (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
