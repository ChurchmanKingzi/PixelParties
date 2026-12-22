---
id: freya_step_back
title: Freya tritt zurück
day: 4-26
time: "22:00"
block: Abend
strand: side
duty: optional
thread: freya-nights
covers: [freya_step_back]
status: ok
---

# Freya tritt zurück

## Kurzfassung
Hat Rowan einer Partnerin für den Mixer zugesagt, empfängt Freya ihn beim nächsten Abendbesuch auf der Stufe und sagt ihm einmal, nüchtern, wie es jetzt ist: Sie flirtet weiter, weil das ihre Art ist, guten Abend zu sagen, aber "No hands, no kisses, no doors", solange ein anderes Mädchen im Spiel ist.

## Festgelegt
- Auslöser: `freya_evening` mit committed Route (`romance_committed`, frühestens Tag 4 abends) und erledigtem Besuch 1; einmalig, `freya_stepped_back`.
- Freya nennt die Partnerin beim Namen ("So. Pippa, for the mixer."); "The row talks. Hedda talks loudest, and she has never once been the news."
- "I do not borrow other people's people." Mit `freya_slept`: "My door is shut for you while she is in the picture, Rowan. Kindly." "The step is still yours. Friends sit on steps."
- Haben Freya und Rowan sich an der Tür oder am Feuer geküsst, zählt sie es trocken mit („Two kisses“).
- Wahl: Dank → Freya +1 ("you have lovely ears. That was the flirting. You see? Harmless."); "You're not angry?" → "I like a happy ending, as long as it is somebody else's."
- Danach in `freya_again` nur noch die FBACK-Zeilen (leiser Flirt mit Blick aufs Date), Stufe 1, keine Angebote.

## Ton
Ruhig, warm, kurz; Freya nüchtern und freundlich, ohne Kränkung, mit einer letzten kleinen Flirtpointe.

## Offene Fäden
- Was gilt, wenn die Route später endet (Freyas Tür wieder offen?), ist nirgends geregelt.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~245 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `freya_step_back` — 42b-romance-route.js:159 · ~245 Wörter

**Auslöser:**
- aufgerufen von `freya_evening` in `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `freya_slept` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [Option „"Yes."“]

**Entscheidungen des Spielers:**
- Auswahl
  - „"Thank you. For being decent about it."“ → Affection freya +1 (Thanked me for being decent)
  - „"You're not angry?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +freya_stepped_back
- Notiz freya: „Once Rowan had a date for the mixer, she told him straight: she will go on flirting, beca…“ — wenn !!s.vars.mixer_date && s.day <= 5
- Notiz freya: „Once Rowan was seeing somebody, she told him straight: she will go on flirting, because t…“ — wenn !s.vars.mixer_date || s.day > 5

**Figuren (Anzahl Redezeilen):** freya (10)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `freya_stepped_back` → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
<!-- GEN:END -->
