---
id: q_ashton_dare
title: A Yellow Rose – „Who is it for?“ (Duell)
day: 9-66
time: 
block: Gespräch
strand: side
duty: optional
thread: quest-ashton
covers: [q_ashton_dare]
status: neu
---

# A Yellow Rose – „Who is it for?“ (Duell)

## Kurzfassung
Ashton hat gehört, dass Rowan eine gelbe Rose für jemanden besorgt, und will wissen, für wen. Er fordert ein Duell: Gewinnt er, muss Rowan den Namen sagen; gewinnt Rowan, fragt Ashton nie wieder. Verliert Rowan, sagt er es („It's for you, you idiot.“); Ashton ist sprachlos und wird rosa.

## Festgelegt
- Auslöser: am Tag nach dem Gerücht (Maison: Tinka; sonst Nell nach dem Eintopfen, für ein Zitronenbonbon), Stufe 1–3, vormittags auf der Café-Terrasse oder nachmittags im Little Theater (bis 18 Uhr, vor Sammys Abendprobe). Hat Rowan die Rose schon in der Hand, gibt es kein Duell.
- Charme als Währung (QUESTS.md): „Charm is the only currency I've ever had, Vance, and on this island I print it in roses. If somebody else has started minting their own, I'd like to see whose face is on the coin.“ Nells Nachricht ohne Tageszeit („sold me a piece of news, for a lemon sherbet“), weil das Duell auch Tage später kommen kann.
- Daseinsberechtigung: der Name. Echtes Duell (`q_ashton_name`, Ashtons Deck), kein Muss-Sieg; danach 30 Minuten, Ashton +1 (Played me for it).
- Ashton hat Rowans Replays gesehen („You hold your hand a turn too long.“, `ashton_4`). „Not today.“ einmal: „Coward. Delightful.“; beim zweiten Mal lässt er es („I shall die of curiosity in public“, `q_ashton_dare_off`).
- Rowan gewinnt (`q_ashton_dare_won`): „I shan't ask. I shall be enormously dignified about it.“; danach Rategespräche („Still curious?“).
- Ashton gewinnt (`q_ashton_told`): „It's for you, you idiot.“ oder „…It's for you.“; Ashton weiß es (`rowan_x_rose_for_ashton`), wird rosa („It's the sun.“ / „It's the lights.“), zupft an den Manschetten (`ashton_x_cuffs_nervous`). Danach: „About the rose…“ – „I haven't decided what my face does yet.“

## Ton
Ashton im Plauderton bis zum Einsatz; nach der Niederlage Rowans kippt die Komik in Sprachlosigkeit.

## Offene Fäden
- Die Übergabe ist danach leiser bzw. bleibt eine Überraschung.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~398 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_ashton_dare` — 71-q-ashton.js:324 · ~398 Wörter

**Auslöser:**
- Ereignis `ev_q_ashton_dare_cafe` → `q_ashton_dare` 08:30–13:30, wiederholbar
- Ereignis `ev_q_ashton_dare_theatre` → `q_ashton_dare` 15:00–18:00, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht (V(s, "q_ashton_dare_no") || 0) > 0]
  - „"None of your business."“
  - „"Guess."“
  - „Say nothing.“
- Auswahl
  - „"Deal."“
  - „"Not today."“ → set q_ashton_dare_no
- Auswahl [Niederlage]
  - „"It's for you, you idiot."“
  - „"…It's for you."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt tinka_x_ashton_account („She keeps Ashton's rose account at the Maison and tells him everything that's said about …“) — wenn nicht (V(s, "q_ashton_dare_no") || 0) > 0 › wenn V(s, "q_ashton_src") === "boutique"
- Rowan erfährt ashton_4 („He has watched replays of almost everyone in the year and remembers their openers.“) — wenn !(V(s, "q_ashton_dare_no") || 0)
- set q_ashton_dare_day
- +q_ashton_dare_won — Sieg
- Rowan erfährt ashton_x_cuffs_nervous („He straightens his cuffs when he is nervous.“) — Niederlage
- ashton erfährt von Rowan rowan_x_rose_for_ashton („He lost a game to Ashton and had to tell him who the yellow rose was for: Ashton himself.“) — Niederlage
- +q_ashton_told — Niederlage
- set q_ashton_duel_day
- Affection ashton +1 (Played me for it)

**Figuren (Anzahl Redezeilen):** ashton (19)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_ashton_dare_off` → `q_ashton_rose` (Tag 12–70, „A Yellow Rose V – Ohne Publikum“), Logik in 71-q-ashton.js
- `q_ashton_dare_won` → `q_ashton_rose` (Tag 12–70, „A Yellow Rose V – Ohne Publikum“), Logik in 71-q-ashton.js
- `q_ashton_told` → Logik in 71-q-ashton.js
<!-- GEN:END -->
