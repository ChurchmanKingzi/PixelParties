---
id: sunny_reef
title: Die Riffkante
day: 23-25
time: "07:00"
block: 
strand: side
duty: optional
thread: romance
covers: [sunny_reef]
status: neu
---

# Die Riffkante

## Kurzfassung
Ein einziges Klopfen um sieben (die neuen Regeln halten). Dritte Tauchstunde an der Riffkante auf sieben Meter; Sunny lässt Rowan die Kante allein sehen. Ein Wadenkrampf, harmlos.

## Festgelegt
- Schritt 5, 07:00–09:30; Regeln „daylight, flat sea, the float, and me“; „Not today“ verschiebt.
- Fortschritt im Tauchen spürbar (34 → 58 Sekunden → fünf → sieben Meter).
- Freddie (engste Person) ist schon im Wasser („float's float“); Sunnys Regeln werden „Four things and a Freddie“. Sie zeichnet die Fächerkoralle, kommt als Letzte hoch, Sunny zählt sie („fan coral's got a COST now. One breath.“). Beim Krampf: „Don't help, Rowan. Let her tow you. Helping's how people drown.“ Danach Abgang zu den Gezeitentümpeln. Setzt `rel_sunny_freddie`.
- Nur bei Route Sunny (`STORY.romance.route(s) === "sunny"`), höchstens ein Schritt pro Tag, spätestens Tag 25.

## Ton
Ruhig, staunend; Vertrauen statt Kontrolle.

## Offene Fäden
- Läuft das Nachtschwimmen spät (Tag 23–25), bleiben spätere Schritte für Akt 2 übrig.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~585 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sunny_reef` — 42c-sunny-route.js:489 · ~585 Wörter

**Auslöser:**
- Ereignis `pp_sunny_reef` → `sunny_reef` 07:00–09:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"Lead the way."“
  - „"Am I ready?"“
  - „"Not today, Sunny."“
- Auswahl
  - „"Daylight, flat sea, the float, and you."“ → Affection sunny +1 (Said the rules back)
  - „"I know, I know."“
- Auswahl
  - „"I saw. Thank you."“ → Affection sunny +1 (Noticed)
  - „"Next time, come closer. I like you there too."“ → $sunny_cling += 1; Affection sunny +1 (Wanted me closer)
  - „Splash her.“ → Affection sunny +1 (Started a war)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- $sunny_step = 4
- Notiz sunny: „Took Rowan down the reef edge off Driftwood Cove to seven meters, and made herself hang b…“

**Figuren (Anzahl Redezeilen):** sunny (18)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
