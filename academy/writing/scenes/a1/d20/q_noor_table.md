---
id: q_noor_table
title: The Ruling III – Der Zug am Tisch
day: 20-49
time: "19:00"
block: Abend / Ash and Ante
strand: side
duty: skippable
thread: quest-noor
covers: [q_noor_table]
status: neu
---

# The Ruling III – Der Zug am Tisch

## Kurzfassung
An einem Wochenendabend sitzt Noor mit zwei Decks und ihrer Kanne am Fenster der Ash and Ante; Vigo isst am Stammtisch und schaut nicht herüber. Rowan liest die Akte vor, dann spielt Rowan Vigos letzten Zug selbst nach (eigene Pixel-Nachstellung `STORY.ruling.table`): zwei Züge (Toras: Thieving Strike, Arthor: Controlled Attack) in Reihenfolge legen und abspielen; Merricks Handzähler zeigt, wie viele Karten er hält, als der King wirkt. Falsche Reihenfolge: zwei Karten, Abwurf geschuldet, das Ankh geht verloren. Noor fragt, welcher Aussage Rowan damit glaubt, und lässt es noch einmal spielen; beim zweiten Fehler stellt sie es selbst richtig. Richtig: eine Karte, nichts geschuldet. „Everyone in that photograph was a little right. Only one of them lost anything.“

## Festgelegt
- Kartentexte geprüft (data/cards.json, cards/effects): Arthor fragt beim Auflösen jedes Spells, ob der Gegner mehr als eine Karte hält, ohne Ausnahme für zusätzliche Actions. Thieving Strike nimmt bei Schaden eine zufällige Karte; in der Nachstellung die rote (das Foto).
- Stufe 2 → 3: `q_noor_table_done`, `q_noor_ready` = nächster Tag, ohne Foto oder nach falscher erster Reihenfolge einen Tag später; `STORY.ruling.sure` bestimmt den Wortlaut („on the balance of what could be found“).
- „Not now“ im Overlay (auch beim zweiten Versuch nach einem Fehler, Var `q_noor_tries0`): nichts passiert, Noor sitzt bis 21:30.
- Nie an Tag 27 (der Morgen nach der Nacht an der Tür). Stellt Noor es selbst richtig, nennt sie nur die Zeugen, die in der Akte stehen (Maeve, Courier, Foto; ohne Foto die Zählung: zwei zu Beginn, nur der Strike nimmt Karten).
- Fakten: `noor_x_q_ruling`. Flags: `q_noor_wrong`, `q_noor_self`.

## Ton
Noor genau, ohne Triumph; der Satz über das Wiederverlieren am Ende.

## Offene Fäden
- Wem sie das Urteil zuerst vorliest (`q_noor_choice`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~652 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_noor_table` — 71-q-noor.js:382 · ~652 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht RU.tries(s) === (V(s, "q_noor_tries0") || 0) › wenn nicht RU.right(s) › wenn n…]
  - „"Vigo's. He had two cards. He counted."“
  - „"Maeve's. The big one swung first."“ (nur wenn RU.has(s, "maeve"))
  - „"The photograph. There's a red card in Vigo's hand."“ (nur wenn RU.has(s, "photo"))
  - „"The Courier's. Somebody swung first."“ (nur wenn RU.has(s, "courier"))
  - „"None of them. I guessed."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_noor_tries0
- ruling_record 
- +q_noor_wrong — wenn nicht RU.tries(s) === (V(s, "q_noor_tries0") || 0) › wenn nicht RU.right(s) › wenn nicht RU.tries(s) >= 2
- +q_noor_self — wenn nicht RU.tries(s) === (V(s, "q_noor_tries0") || 0) › wenn nicht RU.right(s) › wenn RU.tries(s) >= 2
- +q_noor_table_done — wenn nicht RU.tries(s) === (V(s, "q_noor_tries0") || 0)
- set q_noor_ready — wenn nicht RU.tries(s) === (V(s, "q_noor_tries0") || 0)
- set q_noor_sit — wenn nicht RU.tries(s) === (V(s, "q_noor_tries0") || 0)
- Rowan erfährt noor_x_q_ruling („Her ruling on the island final: Ansel's decision was correct and his reason was not; Vigo…“) — wenn nicht RU.tries(s) === (V(s, "q_noor_tries0") || 0)
- Affection noor +2 (Played it through instead of taking my word) — wenn nicht RU.tries(s) === (V(s, "q_noor_tries0") || 0)
- Notiz noor: „Played Vigo's last turn of the island final through with you at the corner table: one car…“ — wenn nicht RU.tries(s) === (V(s, "q_noor_tries0") || 0)

**Figuren (Anzahl Redezeilen):** noor (25)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_noor_self` → Logik in 71-q-noor.js
- `q_noor_table_done` → Logik in 71-q-noor.js
<!-- GEN:END -->
