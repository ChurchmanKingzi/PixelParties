---
id: pippa_lenscap
title: Pippa bekommt ihren Objektivdeckel zurück
day: 1
time: 
block: Fähre
strand: character
duty: skippable
thread: ferry-finds
covers: [pippa_lenscap]
status: ok
---

# Pippa bekommt ihren Objektivdeckel zurück

## Kurzfassung
Hat Rowan am Heck den Objektivdeckel „LUND P.“ gefunden, kann er ihn Pippa zurückgeben; sie ist überglücklich, weil sie seit dem Verlust Georgies Socke als Kappe benutzt hat, und verspricht ihm ein gutes Foto.

## Festgelegt
- Nur mit `found_lenscap` und solange nicht zurückgegeben; Aufruf aus `ferry_pippa` und `ferry_pippa_georgie`. Rowan kann ihn auch „a little longer“ behalten (dann erneut angeboten).
- Rückgabe: Pippa: „I have been using Georgie's *sock*!“ Die graue Socke geht an Georgie zurück, die sie ganz klein faltet und einsteckt. Pippa will nicht wissen, wo er lag („I'll want it to be a mystery“).
- Folgen: Gegenstand „Pippa's lens cap“ entfernt, `lenscap_returned`, `pippa_photo_promised` (ein gutes Foto „by the end of the week“), +5 Smug Coins (im Text nicht erwähnt), Pippa +4.

## Ton
Kurzer Freudenmoment, überschwänglich und komisch.

## Offene Fäden
- Pippas versprochenes Foto für Rowan bis Ende der Woche (`pippa_photo_promised`).
- Code-Detail: Die 5 Smug Coins erscheinen ohne erzählerische Begründung.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~96 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pippa_lenscap` — 33a-pippa-georgie.js:261 · ~96 Wörter

**Auslöser:**
- aufgerufen von `ferry_pippa` in `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“)
- aufgerufen von `ferry_pippa_georgie` in `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `found_lenscap` ← `stern_wake` (Tag 1, „Am Kielwasser – Pippas Objektivdeckel“)

**Entscheidungen des Spielers:**
- Auswahl
  - „Give Pippa the lens cap you found.“ → +lenscap_returned; +pippa_photo_promised; Affection pippa +4 (Returned her lens cap)
  - „Keep it a little longer.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** pippa (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `lenscap_returned` → `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“), `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“)
- `pippa_photo_promised` → `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
<!-- GEN:END -->
