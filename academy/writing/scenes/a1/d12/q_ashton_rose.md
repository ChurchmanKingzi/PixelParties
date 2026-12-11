---
id: q_ashton_rose
title: A Yellow Rose V – Ohne Publikum
day: 12-70
time: "15:00"
block: Nachmittag
strand: side
duty: skippable
thread: quest-ashton
covers: [q_ashton_rose]
status: neu
---

# A Yellow Rose V – Ohne Publikum

## Kurzfassung
Im leeren Little Theater (sind Leute im Haus, auf den Hinterstufen der Bühnentür) gibt Rowan Ashton die gelbe Rose. Ohne Duell-Niederlage ist es eine Überraschung („…Me?“), sonst hat Ashton seine Rede verloren. Er sucht aus Gewohnheit nach Dornen, findet keine und gibt Rowan sein kleines Silbermesser.

## Festgelegt
- Auslöser: Rowan kommt mit der Rose ins Theater, während Ashton dort ist (15–21 Uhr laut Tagesplan, an Tag 23 bis halb sieben), oder Gesprächsoption „I've got something for you.“; anderswo schickt Ashton ihn ins Theater („after three“).
- Ohne Duell-Niederlage eine Überraschung, der Anfang je nach Duell: ohne Duell „Who's the lucky—“; nach Rowans Sieg „I've been enormously dignified about it for days“; nach zweimal „Not today.“ „I've been dying of curiosity in public for days, and nobody came.“ Nach der Niederlage (`q_ashton_told`) leiser: keine Vorstellung, „I had a whole speech for this … I've lost all of it.“
- „There's nothing to take off.“ – „I throw one every night, you know. On the last line. Whoever it lands by keeps it forever. Nobody's ever thrown one back.“ – „In my family one sends flowers. One doesn't get them.“
- Andenken: das Silbermesser, fingerlang, Silber weich poliert, sehr scharf („Use it on somebody else's roses.“). Skill „Read the Replays“ über `QUEST.finish` (Form: Ashton's silver knife). Ashton +3, die Rose ins Knopfloch, „Vance. … Thank you.“ ohne Flourish.
- Fakten `ashton_x_yellow_rose`, Ashton weiß `rowan_x_gave_ashton_rose`. Ein paar Tage danach: „Still wearing it?“ (Rose im Knopfloch, Clemmie, ein aufbewahrtes Blütenblatt).

## Ton
Leise; Ashton ohne Rolle, ein einziger klarer Dank. Keine Entschuldigung (sein Bogen in Akt 2).

## Offene Fäden
- Der Topf bleibt auf der Mauer des Pfarrgartens.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~463 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_ashton_rose` — 71-q-ashton.js:383 · ~463 Wörter

**Auslöser:**
- Ereignis `ev_q_ashton_rose` → `q_ashton_rose` 15:00–20:45, wiederholbar
- aufgerufen von `talkw_ashton_evening1` in Freetime ashton
- aufgerufen von `talkw_ashton_day2` in Freetime ashton
- aufgerufen von `talkw_ashton_day2@theatre` in Freetime ashton
- aufgerufen von `talkw_ashton_classes` in Freetime ashton
- aufgerufen von `talkw_ashton_club_fair` in Freetime ashton
- aufgerufen von `talkw_ashton_bonfire` in Freetime ashton
- aufgerufen von `talkw_ashton_town` in Freetime ashton
- aufgerufen von `talkw_ashton_beach` in Freetime ashton
- aufgerufen von `talkw_ashton_week2` in Freetime ashton
- aufgerufen von `talkw_ashton_tod` in Freetime ashton
- aufgerufen von `talkw_eve_ashton_evening1` in Freetime eve
- aufgerufen von `talkw_eve_ashton_day2` in Freetime eve
- aufgerufen von `talkw_eve_ashton_classes` in Freetime eve
- aufgerufen von `talkw_eve_ashton_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_ashton_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_ashton_town` in Freetime eve
- aufgerufen von `talkw_eve_ashton_beach` in Freetime eve
- aufgerufen von `talkw_eve_ashton_week2` in Freetime eve
- aufgerufen von `talkw_eve_ashton_tod` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_ashton_dare_off` ← `q_ashton_dare` (Tag 9–66, „A Yellow Rose – „Who is it for?“ (Duell)“) [Option „"Not today."“ › wenn (V(s, "q_ashton_dare_no") || 0) >= 1]
- `q_ashton_dare_won` ← `q_ashton_dare` (Tag 9–66, „A Yellow Rose – „Who is it for?“ (Duell)“) [Sieg]

**Entscheidungen des Spielers:**
- Auswahl
  - „"It came like that. From the vicar's garden."“
  - „"Somebody ought to give you one."“
  - „Say nothing.“
- Auswahl
  - „Take the knife.“
  - „"I can't take that."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_ashton_alone
- Rowan erfährt ashton_x_yellow_rose („Rowan gave him a yellow rose from the vicarage garden, the first rose anybody ever gave h…“)
- ashton erfährt von Rowan rowan_x_gave_ashton_rose („He gave Ashton a yellow rose from the vicarage garden, without an audience, and has Ashto…“)
- Affection ashton +3 (Gave me a yellow rose)
- Notiz ashton: „Nobody had ever given him a rose. You gave him a yellow one from the vicarage garden; it …“

**Figuren (Anzahl Redezeilen):** ashton (18)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
