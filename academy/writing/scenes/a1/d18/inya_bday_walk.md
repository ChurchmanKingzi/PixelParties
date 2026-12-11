---
id: inya_bday_walk
title: Der letzte Abend als Inya Bell
day: 18
time: "20:15"
block: 
strand: side
duty: optional
thread: romance
covers: [inya_bday_walk]
status: neu
---

# Der letzte Abend als Inya Bell

## Kurzfassung
Inya läuft nach dem Kuchen den Boardwalk ab und mischt, ohne auszuteilen; morgen steht ihr Klarname auf der Cup-Liste. Rowan kann sie zu einem Duell auf den Planken herausfordern, schweigend mitgehen oder sie ins Bett schicken. Vertraut sie ihm, sagt sie es selbst: „Bell is my mom's name … Mine's Kaboom.“

## Festgelegt
- Tag 18, 20:15–21:30 in den Commons; aus der Küche oder als Ereignis; Route oder Bindung ≥ 2. Wer eingeladen war und nicht kam: −1 („I said I'd know.“). Flag `inya_bday_walk_done`.
- Wahl: echtes Duell mit Tischpreis (Duell-Id `bday_inya`, `vars.inya_bday_duel`), mitgehen, oder „ins Bett“ (−1, „Don't manage me.“).
- Vertrauen (Route und Bindung ≥ 2, sonst Bindung ≥ 3, nicht nach „ins Bett“): `inya_told_rowan`, LEARN `inya_secret`. Antwort nach `inya_e2`: „Okay.“ oder Cup-Necken (+2), nach ihm fragen oder Ehrfurcht (−2; `vars.inya_bday_t`).
- `inya_name_out` setzt erst die Cup-Liste am Morgen von Tag 19. Ausnahme zur Profilzeile „Rowan weiß es in Akt 1 nicht“: so von der Bibel (AGENDA bi_walk) vorgesehen.

## Ton
Nachts, unruhig, leise; Inya trägt, Rowan hört zu.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~759 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `inya_bday_walk` — 55i-inya-pippa.js:208 · ~759 Wörter

**Auslöser:**
- Ereignis `pp_inya_bday_walk` → `inya_bday_walk`, Tag 18 20:15–21:30
- aufgerufen von `inya_bday_cake` in `inya_bday_cake` (Tag 18, „Inyas Geburtstagskuchen“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- Affection inya Stufe ← (Motor/Hülle oder nie gesetzt)
- `inya_bday_cake` ← `inya_bday_cake` (Tag 18, „Inyas Geburtstagskuchen“)

**Entscheidungen des Spielers:**
- Auswahl
  - „"Play me. Right here, on the boards."“
  - „Walk with her, and say nothing.“ → Affection inya +1 (Walked and didn't talk)
  - „"You should get some sleep. Big day tomorrow."“ → Affection inya -1 (Told me to go to bed)
- Auswahl [wenn V(s).inya_bday_w !== "bed" && ((ROUTE("inya")(s) && BOND(s, "inya") >= 2) || BOND(s,…]
  - „"Okay."“ → Affection inya +2 (Said okay. Just okay)
  - „"You're still not beating me at the Cup."“ → Affection inya +2 (Talked about the Cup, not about him)
  - „"What's he like?"“ → Affection inya -2 (Asked about him first thing); Haltung inya→rowan -1 (Asked about him the minute I told him)
  - „"Inya. That's — wow."“ → Affection inya -2 (Used the voice)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Affection inya -1 (Didn't come to the cake) — wenn f.every(g => g(s))
- Rowan erfährt inya_x_birthday („Her birthday is on day 18, the third Thursday; she cannot stand having it said at her, an…“)
- Affection inya +1 (Played me properly on my birthday) — wenn nicht V(s).dp_back === 1
- Notiz inya: „Played Rowan on the boardwalk planks on the night of her birthday, kneeling under the por…“ — wenn nicht V(s).dp_back === 1
- Notiz inya: „Walked the boardwalk on the night of her birthday, shuffling, talking about the Cup, and …“
- +inya_bday_walk_done
- Rowan erfährt inya_secret („Inya is Chuck's only grandchild. Her mother, Margit Bell-Kowalczyk, is Chuck's estranged …“) — wenn V(s).inya_bday_w !== "bed" && ((ROUTE("inya")(s) && BOND(s, "inya") >= 2) || BOND(s, "inya") >= 3)
- +inya_told_rowan — wenn V(s).inya_bday_w !== "bed" && ((ROUTE("inya")(s) && BOND(s, "inya") >= 2) || BOND(s, "inya") >= 3)
- Notiz inya: „On the night of her birthday, before the Cup list went up, told Rowan herself that her na…“ — wenn V(s).inya_bday_w !== "bed" && ((ROUTE("inya")(s) && BOND(s, "inya") >= 2) || BOND(s, "inya") >= 3)
- +inya_bday_walk_done — wenn V(s).inya_bday_w !== "bed" && ((ROUTE("inya")(s) && BOND(s, "inya") >= 2) || BOND(s, "inya") >= 3)

**Figuren (Anzahl Redezeilen):** inya (22)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `inya_bday_walk_done` → Logik in 55i-inya-pippa.js
- `inya_told_rowan` → Logik in 55g-victims-weave2.js, Logik in 55h-freshman-cup.js, Logik in 55j-cup-week.js
<!-- GEN:END -->
