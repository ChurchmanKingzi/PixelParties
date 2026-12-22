---
id: q_freddie_start
title: Every Creature in the Sea I – Drei leere Seiten
day: 8-50
time: "13:00"
block: Nachmittag / Tide Pools
strand: side
duty: skippable
thread: quest-freddie
covers: [q_freddie_start]
status: neu
---

# Every Creature in the Sea I – Drei leere Seiten

## Kurzfassung
Bei den Tide Pools sitzt Freddie mit dem Skizzenbuch auf den Knien und zeichnet nicht. Hinten im Buch sind drei Seiten leer bis auf einen Titel und das, was man ihr erzählt hat: The Mermaid's Doily (Hob), A Ghost in a Red Scarf (Bess Kalloways Vater), Grass That Ducks (die Schwimmerin mit der Stoppuhr). Wüsste sie wo, wäre sie längst drin; sie kann schwimmen, nicht fragen. Sie leiht Rowan das Buch: Rowan fragt, sie taucht.

## Festgelegt
- Start der Quest „Every Creature in the Sea“ (70-quests.js): 50 Zuneigung, Tag 8–50 (die Sturmnacht soll vor der Ausgangssperre ab Tag 67 liegen), nie an Tag 12, 19, 20, 23, 26, 27, 47; Ereignis 13:00–16:30 an den Tide Pools, nur wenn Freddie laut Tagesplan dort ist und es nicht nass ist. In Sunny-Läufen sperrt der Rahmen den Start ab Tag 26 (Freddie ist Opfer). `QUEST.begin`, Stufe 1.
- Rowan bekommt den Gegenstand „Freddie's Sketchbook“ (Pockets › Sketchbook: Notizen je Seite mit Quelle, Widersprüche sichtbar; geschlossenes Modul `STORY.seabook`, 71-q-freddie-book.js).
- Im Buch stehen schon CRAB (SQUATTER) und GERALD (STARFISH, RUDE). Die drei Titel in Großbuchstaben; Freddie war nach dem Mittag an der Boje und sah „just sand“.
- Freddie: „Don't tell me how sure you are. I'll go anyway.“ Falsch geraten kostet nur einen Schwimmgang. Sie hat eine Ersatzmaske; Rowan soll oben treiben und zusehen.
- Fakt `freddie_x_q_blank_pages`; Notiz zu Freddie. „Lend me the book“ +2, „You tell me what you heard“ +1.
- Rückgriffe: eine Pool-Zeile über die leeren Seiten (93-talk-g2.js, bis die Quest fertig ist) und danach eine über das volle Buch; Hobs Smalltalk „Mermaids knit, you know.“ (94-town-c.js).

## Ton
Freddie laut und sprunghaft wie immer, mit einem kurzen ehrlichen Moment („I'm good at the swimming bit and rubbish at the asking bit“). Ein „FACT:“ (Papageifisch im Schleimkokon).

## Offene Fäden
- Spuren für Seite 1 bei Hob, Odhran, Senna, Halvard; Hespers Karte (q_freddie_chart).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~455 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_freddie_start` — 71-q-freddie.js:189 · ~455 Wörter

**Auslöser:**
- Ereignis `ev_q_freddie_start` → `q_freddie_start` 13:00–16:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"Lend me the book. I'll do the asking."“ → Affection freddie +2 (Offered to do the asking)
  - „"You tell me what you heard, I'll find out the rest."“ → Affection freddie +1 (Offered to help with the blank pages)
  - „"Why not just ask them properly yourself?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_freddie_d0
- Rowan erfährt freddie_x_q_blank_pages („Three pages at the back of her waterproof sketchbook were blank but for a title: the Merm…“)
- Notiz freddie: „Three pages at the back of her sketchbook are blank: the Mermaid's Doily (Hob), a Ghost i…“

**Figuren (Anzahl Redezeilen):** freddie (12)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
