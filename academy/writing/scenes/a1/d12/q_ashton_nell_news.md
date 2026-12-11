---
id: q_ashton_nell_news
title: "A Yellow Rose – Nell: „Your rose is out.“"
day: 12-66
time: 
block: Stadt
strand: side
duty: optional
thread: quest-ashton
covers: [q_ashton_nell_news]
status: neu
---

# A Yellow Rose – Nell: „Your rose is out.“

## Kurzfassung
Sobald die Knospe offen ist, zupft Nell Rowan in der Stadt am Ärmel (tagsüber am Hafen, abends auf der Main Street): Die gelbe Rose im Topf auf der Mauer ist offen. Sie hat sie nicht angefasst, nur sehr genau angesehen.

## Festgelegt
- Einmal (`q_ashton_nell_news`), nur in Stufe 3 und wenn Nell laut Tagesplan dort ist. Nell geht wieder in den Pfarrgarten, obwohl sie nicht darf.
- „Thanks is free. A sweet's a sweet.“ / „Prove it.“

## Ton
Nell als Botin mit eigenem Vorteil; schnell, barfuß, weg.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~73 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_ashton_nell_news` — 71-q-ashton.js:308 · ~73 Wörter

**Auslöser:**
- Ereignis `ev_q_ashton_nell_harbor` → `q_ashton_nell_news` 08:00–17:45
- Ereignis `ev_q_ashton_nell_street` → `q_ashton_nell_news` 18:00–20:15

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"Thanks, Nell."“
  - „"You were in the vicar's garden again."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_ashton_nell_news

**Figuren (Anzahl Redezeilen):** nell (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_ashton_nell_news` → Logik in 71-q-ashton.js
<!-- GEN:END -->
