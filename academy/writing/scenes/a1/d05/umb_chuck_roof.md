---
id: umb_chuck_roof
title: Good house. Bad roof.
day: 5-22
time: "10:30"
block: Bewegung I „Closed“
strand: main
duty: optional
thread: umbra
covers: [umb_chuck_roof]
status: ok
---

# Good house. Bad roof.

## Kurzfassung
Rowan fragt Chuck nach Umbra House (nach Card Design an Tag 5 oder nach einer Story Hour ab Tag 15). Für einen Moment fällt Chucks Stimme auf die Hälfte: „Good house. Bad roof. We're seeing to it.“ Dann ist er wieder ganz der Alte und will die Karte mit dem Tippfehler zeigen; Rowan bohrt nach, fragt, für wen das Haus ist, oder lässt sich den Fehldruck zeigen.

## Festgelegt
- Chuck auf die Frage: "Good house." (lange Pause) "Bad roof. … We're seeing to it." → `chuck_x_umbra_roof`, `umb_chuck_asked`. Danach klatscht er und ist wieder laut und warm.
- „The roof looks fine from the ridge.“ → "Then the men are doing a good job." Lachen, das die Augen nicht erreicht; chuck −1, `umb_chuck_pressed`.
- „Who's it for, when it's done?“ → Chuck sieht Rowan einmal richtig an ("The look a man gives a card he hasn't decided about"): "For whoever's ready. … Not you. Not yet. You can't even spell 'opponent'. Nobody can." → `umb_chuck_forwhom` (fehlt in der Flagliste im Kopf der Datei).
- „Show me the typo.“ → die Karte mit "each opponet", vierzigtausend Stück gedruckt: "I keep it to stay humble. It hasn't worked." chuck +1, `umb_chuck_typo`.
- Nach der Story Hour (`umb_chuck_roof_sh`, Werkstatt) geht Chuck nicht weg: Er dreht sich zur Schiffsuhr und zieht sie auf, bis Rowan geht. Im Design Lab nimmt er die Kiste und geht, die Tür beißt ihn.
- Chuck gibt zu, dass er die Arbeiten bezahlt ("as if he'd remembered he was paying for it"). Wer eingeladen wird, bleibt offen; Rowan ist „not yet“ ready (kein Versprechen).

## Ton
Ein Riss im Komödianten, eine Sekunde lang; dann sofort wieder Chucks warme Lautstärke. Keine Drohung, nur Ausweichen.

## Offene Fäden
- „For whoever's ready“: Chucks Anwerbung fürs neue Umbra House (Bibel: OPEN, nicht in Akt 1 auflösen).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~449 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_chuck_roof` — 56-arc1-closed.js:562 · ~449 Wörter

**Auslöser:**
- aufgerufen von `umb_design_class` in `umb_design_class` (Tag 5, „Card Design mit Mr. Kaboom“)
- aufgerufen von `umb_chuck_roof_sh` in `umb_chuck_roof_sh` (Tag 15–22, „Nach der Story Hour bei Chuck“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_design_attended` ← `umb_design_class` (Tag 5, „Card Design mit Mr. Kaboom“)

**Entscheidungen des Spielers:**
- Auswahl
  - „"The roof looks fine from the ridge."“ → Affection chuck -1 (Pushed about Umbra House); +umb_chuck_pressed
  - „"Who's it for, when it's done?"“ → +umb_chuck_forwhom
  - „"Show me the typo."“ → Affection chuck +1 (Asked to see the typo card); +umb_chuck_typo

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_chuck_asked
- Rowan erfährt chuck_x_umbra_roof („Asked about Umbra House: "Good house. Bad roof. We're seeing to it." Who it is being done…“)

**Figuren (Anzahl Redezeilen):** chuck (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_chuck_asked` → `umb_design_class` (Tag 5, „Card Design mit Mr. Kaboom“), Logik in 56-arc1-closed.js
<!-- GEN:END -->
