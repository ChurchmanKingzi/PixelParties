---
id: pick_5
title: Abholen am Date-Tag (Tag 5)
day: 5
time: "08:55"
block: Vormittag
strand: frame
duty: mandatory
thread: Werktag
covers: [pick_5]
status: ok
---

# Abholen am Date-Tag (Tag 5)

## Kurzfassung
Fünf vor neun: Wer eine Mixer-Partnerin hat (Inya, Fiona, Marit, Pippa), wird von ihr abgeholt (jede mit eigener Stimme, kurzer Hinweis auf heute Abend); sonst holt Nathan ab. Keine Wahl. Ziel: das Design Lab.

## Festgelegt
- Partnerin = `STORY.romance.route(s)`; bei Sunny oder ohne Route holt Nathan ab.
- Endet im Design Lab; Uhr ≥ 08:58.
- Zeiten der Dates: Inya nach dem Unterricht, Marit 14:30, Pippa 16:15, Fiona 19:00 (Ereignisse in 52b-mixer-dance.js).

## Ton
Pro Partnerin ihre eigene Stimme; Nathan wie immer.

## Offene Fäden
- Die Dates selbst: Stubs in 52b.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~418 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pick_5` — 46f-classes.js:83 · ~418 Wörter

**Auslöser:**
- aufgerufen von `wd_a_5` in `weekday_frame` (täglich, „Rahmen des Werktags (Verteiler)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“); `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn $placement_r3 === id]; `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +wd5_picked

**Figuren (Anzahl Redezeilen):** fiona (2), inya (2), marit (2), pippa (2), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
