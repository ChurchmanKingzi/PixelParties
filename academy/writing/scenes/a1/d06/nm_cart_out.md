---
id: nm_cart_out
title: Der Karren nach Port Mulligan
day: 6
time: "09:00"
block: Night Market
strand: spine
duty: optional
thread: night-market
covers: [nm_cart_out]
status: ok
---

# Der Karren nach Port Mulligan

## Kurzfassung
Am Haupttor nimmt Rowan einen der Pendelkarren hinunter nach Port Mulligan: vormittags (09:00–12:00 zur vollen Stunde) mit Teobalt, der ihm die Rückfahrzeit auf die Hand schreibt, oder abends mit dem Sechs-Uhr-Marktkarren, an dem der Pförtner die Zeiten ausruft. Zwanzig Minuten Fahrt, Ankunft in der Main Street.

## Festgelegt
- Auf jedem Pfad: Der Karren ist ein Flachwagen mit zwei Bänken und Segeltuchdach, gezogen von einem Traktor „that has seen things“; ein Pförtner mit schlechtem Knie führt das Ausgangsbuch. Wer nicht zur vollen Stunde kommt, wartet am Tor bis zur nächsten. Fahrt 20 Minuten, Ziel `main_street`; setzt `nm_town_day6`.
- Fahrpläne (Tag 6): hin stündlich 09:00–12:00 und der Marktkarren um 18:00; zurück ab Main Street zur halben Stunde, der letzte um 21:30; das Tor schließt um 22:00. Zu Fuß ist es eine halbe Stunde.
- Nur vormittags (vor 12:01): Teobalt hält das Buch mit dem Pförtner, schreibt „LAST CART 9:30“ auf Rowans Handrücken („Eleven hands so far. You're the twelfth.“) → Rowan weiß `teobalt_x_sign_out_book`. Rowan ist also die zwölfte beschriftete Hand.
- Nur abends (18:00): kein Teobalt; der Pförtner liest „LAST CART NINE-THIRTY“ allen laut vor.

## Ton
Kurz, bildhaft, ein wenig komisch (der Traktor, der Hafen „like a dropped plate“); Teobalt trägt die Vormittagsfassung mit seiner pedantischen Freundlichkeit.

## Offene Fäden
- Teobalt steht abends um 21:40 wieder mit dem Buch am Tor (`nm_figures`, `nm_last_cart`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~162 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `nm_cart_out` — 53-night-market.js:48 · ~162 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt teobalt_x_sign_out_book („On town Saturdays he keeps the sign-out book at the gate with the porter and writes the l…“) — wenn s.minutes < HM(12, 1)
- +nm_town_day6

**Figuren (Anzahl Redezeilen):** teobalt (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `nm_town_day6` → `nm_figures` (Tag 6, „Teobalt und Tavita am Tor“)
<!-- GEN:END -->
