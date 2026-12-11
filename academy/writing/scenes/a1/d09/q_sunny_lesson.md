---
id: q_sunny_lesson
title: Forty Seconds 0 – Baylees Schwimmstunde
day: 9-66
time: "16:00"
block: Nachmittag
strand: side
duty: skippable
thread: quest-sunny
covers: [q_sunny_lesson]
status: neu
---

# Forty Seconds 0 – Baylees Schwimmstunde

## Kurzfassung
Dienstags oder donnerstags um vier im flachen Becken: Rowan hilft bei Baylees Schwimmstunde, wie Sunny es will („Stand in the shallow end and be boring“). Mit dem Brett, Sunnys Hand darunter; auf halber Strecke lässt sie los, ohne es ihm zu sagen. Baylee schafft seine erste Breite allein. Sunny weint fast („Nobody tell him I'm crying.“).

## Festgelegt
- Voraussetzung für Sunnys Quest (Bibel sunny_e2, Teil 2): Flag `q_sunny_lesson_done`. Auf der Sunny-Route zählt stattdessen `sunny_cove` (`vars.sunny_step` ≥ 2), dann fällt diese Szene weg.
- Gesprächsoption bei Sunny ab Tag 9 (Bond ≥ 1) „Can I help with Baylee's lesson?“ → „Tuesdays and Thursdays at four, shallow end. Bring nothing, say nothing, cheer at the end. That's the whole method.“ (Freetime-Plan Woche 2), Flag `q_sunny_lesson_asked`, Kalendereintrag.
- Ereignis am Becken 15:55–16:20 (Di/Do; der Text sagt „Four o'clock“), wenn Sunny laut Plan dort ist. Wahl: an der fernen Wand stehen oder rückwärts vor ihm her gehen (Baylee +1); „Just let go…“ → Sunny „Nobody says 'just' in my water.“ (−1). Danach Sunny +2, `sunny_like_7`, Baylee mag Rowan (+1).
- Baylee: „Width.“ / „Did a width.“

## Ton
Leise Ernsthaftigkeit im Lärm des Beckens. Baylee trägt die Szene mit drei Wörtern, Sunny bricht am Ende fast.

## Offene Fäden
- Führt zur Quest (q_sunny_start), sobald Sunny 50 Zuneigung hat und ihr Rat angenommen wurde.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~308 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_sunny_lesson` — 71-q-sunny.js:185 · ~308 Wörter

**Auslöser:**
- Ereignis `ev_q_sunny_lesson` → `q_sunny_lesson` 15:55–16:20, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `sunny_advice_taken` ← `talk_sunny_advice` (Tag 9, „Sunny gibt Rat“) [Option „"Then I'll play it your way."“]

**Entscheidungen des Spielers:**
- Auswahl
  - „Stand at the far wall where he can see you, and say nothing.“ → Affection baylee +1 (Stood where I could see him)
  - „Walk backward in front of him, a step ahead the whole way.“ → Affection baylee +1 (Walked the width in front of me)
  - „"Just let go of the wall. It's only a meter deep."“ → Affection sunny -1 (Rushed my swimmer)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt sunny_like_7 („Kindness to Baylee“)
- Haltung baylee→rowan +1 (Stood in the water at my lesson)
- Affection sunny +2 (Helped with Baylee)
- +q_sunny_lesson_done
- Notiz sunny: „Teaches Baylee to swim at the pool, Tuesdays and Thursdays at four. You helped: he did hi…“

**Figuren (Anzahl Redezeilen):** sunny (4), baylee (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_sunny_lesson_done` → Logik in 71-q-sunny.js
<!-- GEN:END -->
