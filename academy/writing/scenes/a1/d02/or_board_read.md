---
id: or_board_read
title: Die Ladder-Tafel in Ruhe lesen
day: 2
time: "07:45"
block: Ladder-Tafel
strand: spine
duty: optional
thread: ladder
covers: [or_board_read]
status: ok
---

# Die Ladder-Tafel in Ruhe lesen

## Kurzfassung
Ab 07:45 kann Rowan an Tag 2 jederzeit vor die Tafel treten und den unteren Block (107–144) Zeile für Zeile lesen, samt seiner eigenen Reichweite. Wer die Rede verpasst hat, findet die Regeln auf einer getippten Notiz hinter Glas. Danach öffnet sich die Herausforderungs-Auswahl (`lad_range`).

## Festgelegt
- Die Stelle „The ladder board“ am Fuß des Uhrturms gibt es nur an Tag 2; an späteren Tagen ändert sich die Tafel ohne Szene.
- Die Tafel hat 144 Zeilen schwarzer Klappen in weißem Rahmen. Unter MANN, L. liegt die Lücke, „that the flaps never fill“.
- Die getippte Notiz „LADDER, SEASON ONE“ erscheint nur ohne `or_season_seen` und ohne das Wissen `santangel_x_season_rules`. Ihr Inhalt:
  - eine Liste für alle Jahrgänge und Majors, 144 Zeilen;
  - Herausforderung an jeden innerhalb von 20 Zeilen, namentlich und laut; was in Reichweite ausgesprochen wurde, bleibt in Reichweite;
  - gespielt wird in einem gebuchten Trial Dome oder an einem Tisch auf den Terraces;
  - gewinnt die niedrigere Zeile, wird getauscht, sonst bewegt sich nichts;
  - beide bringen das Ergebnis zur Registrarin: „stamped, it happened; unstamped, it did not“;
  - jeden Morgen um 07:45 läuft die ganze Liste durch, montags gibt es ein gedrucktes Blatt;
  - an Stichtagen qualifizieren sich die Top 8, der erste Stichtag ist Tag 31.
  Wer sie liest, erfährt `santangel_x_season_rules`.
- Der Besuch kostet 2 Minuten, danach folgt `lad_range` (Ladder-Modul).

## Ton
Nüchterne Info-Szene im Listenrhythmus.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~188 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_board_read` — 50-orientation.js:360 · ~188 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `santangel_x_season_rules` („He opened Season 1 from the clock-tower steps: ranked challenges with…“) ← `or_season` (Tag 2, „Santángel eröffnet Season 1“); `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) [wenn nicht or_season_seen]; `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“); `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) [wenn s.minutes > T_START › wenn nicht s.minutes < T_SIGN › wenn nicht…]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt santangel_x_season_rules („He opened Season 1 from the clock-tower steps: ranked challenges within twenty places, th…“) — wenn !or_season_seen

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
