---
id: q_baylee_start
title: Before the Storm I – Mares' tails
day: 8-60
time: "06:30"
block: Morgen
strand: side
duty: skippable
thread: quest-baylee
covers: [q_baylee_start]
status: neu
---

# Before the Storm I – Mares' tails

## Kurzfassung
Morgens auf der Veranda von Bungalow 7 liest Baylee den Himmel: Federwolken, ein Ring um die Sonne. „Storm.“ – der Wochentag. Hattie Tuttles (oder, wenn Rowan sie nicht kennt: „Hattie's“) Heu liegt gemäht auf der Wiese; drei Morgen braucht es, halb fünf. Er fragt nicht, er sieht Rowan an, und Rowan sagt zu.

## Festgelegt
- Start der Quest „Before the Storm“ (70-quests.js): 50 Zuneigung, Tag 8–60, nie an Tag 12, 19, 20, 26, 27, 47 und nicht am Morgen von `baylee_dawn` (OPEN O-166); Ereignis 06:30–08:00 im Zimmer oder auf der Veranda der Commons, nur bei klarem oder bewölktem Himmel (Federwolken lesen geht nur dann; `STORY.weather.is`). `QUEST.begin`, Stufe 1.
- Der Sturmtag T wird hier festgelegt und über `STORY.weather.book` in den Wetterplan geschrieben (OPEN O-167); ab jetzt zeigt auch die Vorhersage ihn an. Baylee nennt nur den Wochentag; liegt T eine Woche oder mehr voraus (Start an Tag 21–23 → T 30), setzt er „Not this one.“ dazu, und Hattie sagt dann „waiting for Baylee's storm“ statt des Wochentags.
- Hatties Heu liegt ab heute in Schwaden auf der Wiese östlich des Grabens (`STORY.herd.HAY(1)`).
- Fakt `baylee_x_storm_nose`; Notiz zu Baylee (liest den Himmel, drei Morgen um halb fünf).
- „Stand at the rail with him and look.“ +1, „I'll be up.“ +1.

## Ton
Still, früh, fast ohne Worte. Baylee sagt in der ganzen Szene höchstens dreizehn Wörter (Gegenlesen, Profil: neun Wörter am Tag); der Rest steht in Pausen und Blicken. Rowans „Half past FOUR?“ ist die einzige Pointe.

## Offene Fäden
- Die drei Schichten (q_baylee_dawn, q_baylee_shift), die Sturmnacht (q_baylee_storm).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~253 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_baylee_start` — 71-q-baylee.js:156 · ~253 Wörter

**Auslöser:**
- Ereignis `ev_q_baylee_start` → `q_baylee_start` 06:30–08:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_hattie` ← `q_baylee_dawn` (Tag 9–69, „Before the Storm II – Drei Morgen im Heu“) [wenn nicht KOF(s) !== 1]; `q_baylee_dawn` (Tag 9–69, „Before the Storm II – Drei Morgen im Heu“) [wenn KOF(s) !== 1 › wenn nicht KOF(s) !== 2]; `q_baylee_dawn` (Tag 9–69, „Before the Storm II – Drei Morgen im Heu“) [wenn KOF(s) !== 1 › wenn KOF(s) !== 2]; `q_baylee_storm` (Tag 11–69, „Before the Storm III – Fünf Aufgaben, drei Paar Hände“) [wenn nicht s.minutes >= MIN(20, 20)]; +3

**Entscheidungen des Spielers:**
- Auswahl
  - „"How can you tell?"“ → Rowan erfährt baylee_x_storm_nose („He reads the weather off the sky like a newspaper (mares' tails, a ring round the sun) an…“)
  - „"It's perfect out. Not a rain cloud anywhere."“ → Rowan erfährt baylee_x_storm_nose („He reads the weather off the sky like a newspaper (mares' tails, a ring round the sun) an…“)
  - „Stand at the rail with him and look.“ → Rowan erfährt baylee_x_storm_nose („He reads the weather off the sky like a newspaper (mares' tails, a ring round the sun) an…“); Affection baylee +1 (Looked at the sky with me)
- Auswahl
  - „"I'll be up."“ → Affection baylee +1 (Said yes to the hay without asking why)
  - „"Half past FOUR?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_baylee_d0
- set q_baylee_sh
- set q_baylee_no
- set q_baylee_T
- herd hay 1
- Notiz baylee: „Reads the sky like a newspaper. Asked you up to Hattie Tuttle's farm for three mornings a…“

**Figuren (Anzahl Redezeilen):** baylee (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
