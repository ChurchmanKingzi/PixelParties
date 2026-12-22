---
id: q_victoria_clip
title: The Whole Truth – Wer den Clip hochlud
day: 10-90
time: "14:00"
block: Nachmittag und Abend / Quad, Broadcast Studio, Mess, Krankenstation
strand: side
duty: skippable
thread: quest-victoria
covers: [q_victoria_phone, q_victoria_bex_cut, q_victoria_pippa, q_victoria_trixie, q_victoria_camille, q_victoria_name, q_victoria_ask_interview]
status: neu
---

# The Whole Truth – Wer den Clip hochlud

## Kurzfassung
Victoria kennt keine Gesichter, aber das Telefon: goldene Hülle, Kratzer, Bulldogge mit Goldkette, Ringe an drei Fingern (liegt Brant schon auf der Station: keine Ringe, die Hand klopft trotzdem auf die Hülle), lachte zuerst. Bex erkennt ihren eigenen Schnitt vom letzten Frühling. Pippa kennt den Aufkleber, Trixie den, der vor dem Witz lacht. Nennt Rowan Bex den richtigen Namen (Brant), bietet sie einen Handel an: Klage abschwächen oder ihre Frage streichen, Preis ein ungeschnittenes Interview mit Victoria.

## Festgelegt
- Name bei Bex nur mit `q_victoria_c_cut` und `q_victoria_c_phone`; Brant als Wahl nur, wenn Rowan ihn kennt oder Trixies Hinweis hat; falscher Name (Cas, Ravi) kostet eine halbe Stunde.
- Ist Brant gefallen (`brant_hollowed`, Kanon Tag 40), zeigt Camille die Hülle nur mit Grund (`q_victoria_c_infirmary`; Option nur, wenn Rowan Brant kennt oder Trixies Hinweis hat); ohne das glaubt Bex nicht. Dann lag sein Telefon bis zum Morgen nach der Löschnacht in seinem Zimmer im dritten Stock, jemand von seinem Flur benutzte es und lacht „wie er“ (Trixie: „Like they're keeping his chair warm.“); Camille: „It came down from his room … this morning“ (Annahme O-325).
- Bex: Clip war ihr Schnitt, nach neun Stunden heruntergenommen, in DEAD AIR. Sie hat ihn nicht wieder hochgeladen; Ophelia glaubte es.
- Handel `q_victoria_deal` = soften (nur wirksam, wenn Helical mehr als die Hälfte zurückholt) oder strike (B_BEFORE fällt weg).
- Interview: Rowan fragt Victoria (sie sagt ja) oder sagt für sie zu (`deal_promised`, −2 beim Erfahren). Termin I am nächsten freien Abend vor der Anhörung außer Di/Fr (Sendeabende), Night-Market-Samstagen, Story-Nächten und Tag 39 (Bex' Geburtstagssendung), 19:00 im Studio; gibt es keinen mehr, sagt Victoria: „after the hearing, not before“ (O-324).
- Brants Upload: Konto ging um 20:41 im dritten Stock der Rare Hall online (Wissen `brant_x_q_upload`).

## Ton
Knobeln ohne Pfeil; Bex laut, schnell, verletzt. Pippa und Trixie je ein Satz Hinweis.

## Offene Fäden
- Telefon-Details und Liste als Annahmen (OPEN O-319).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (7, zusammen ~1329 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_victoria_phone` — 71-q-victoria.js:406 · ~145 Wörter
- `q_victoria_bex_cut` — 71-q-victoria.js:705 · ~118 Wörter
- `q_victoria_pippa` — 71-q-victoria.js:640 · ~76 Wörter
- `q_victoria_trixie` — 71-q-victoria.js:649 · ~103 Wörter
- `q_victoria_camille` — 71-q-victoria.js:672 · ~167 Wörter
- `q_victoria_name` — 71-q-victoria.js:721 · ~492 Wörter
- `q_victoria_ask_interview` — 71-q-victoria.js:420 · ~228 Wörter

**Auslöser:**
- aufgerufen von `q_victoria_menu` in `q_victoria_start` (Tag 10–84, „The Whole Truth – Die Vorladung“)
- aufgerufen von `talkw_bex_post_placement` in Freetime bex
- aufgerufen von `talkw_bex_evening1` in Freetime bex
- aufgerufen von `talkw_bex_day2` in Freetime bex
- aufgerufen von `talkw_bex_classes` in Freetime bex
- aufgerufen von `talkw_bex_club_fair` in Freetime bex
- aufgerufen von `talkw_bex_bonfire` in Freetime bex
- aufgerufen von `talkw_bex_town` in Freetime bex
- aufgerufen von `talkw_bex_beach` in Freetime bex
- aufgerufen von `talkw_bex_week2` in Freetime bex
- aufgerufen von `talkw_bex_tod` in Freetime bex
- aufgerufen von `talkw_eve_bex_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_bex_evening1` in Freetime eve
- aufgerufen von `talkw_eve_bex_day2` in Freetime eve
- aufgerufen von `talkw_eve_bex_classes` in Freetime eve
- aufgerufen von `talkw_eve_bex_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_bex_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_bex_town` in Freetime eve
- aufgerufen von `talkw_eve_bex_beach` in Freetime eve
- aufgerufen von `talkw_eve_bex_week2` in Freetime eve
- aufgerufen von `talkw_pippa_post_placement` in Freetime pippa
- aufgerufen von `talkw_pippa_evening1` in Freetime pippa
- aufgerufen von `talkw_pippa_day2` in Freetime pippa
- aufgerufen von `talkw_pippa_day2@main_street` in Freetime pippa
- aufgerufen von `talkw_pippa_day2@rare_lobby` in Freetime pippa
- … und 51 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_victoria_named` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `q_victoria_camille` Auswahl
  - „"A clip was put up from it that's about to get a girl sent home. I need to see the case. Not the inside."“ → +q_victoria_c_infirmary; Affection camille +1 (Gave a real reason)
  - „"I just want a look."“
- `q_victoria_name` Auswahl
  - „"Brant Kessler. Gold case, a bulldog sticker in a chain, rings on three fingers. He laughed before it got to the funny …“ (nur wenn Fq("c_phone")(s) && (MET_("brant")(s) || Fq("c_laugh")(s)))
  - „"Cas Abernathy."“ (nur wenn !!(s.flags || {})["met_" + id]) → Affection bex -1 (Threw a wrong name)
  - „"Ravi Menon."“ (nur wenn !!(s.flags || {})["met_" + id]) → Affection bex -1 (Threw a wrong name)
  - „"I'm not sure yet."“
- `q_victoria_name` Auswahl [wenn nicht !(s.flags || {})[k]]
  - „"Go easy on Ophelia. Ask for less."“ → set q_victoria_deal
  - „"Take your question off the list. 'Has she done this before.'"“ → set q_victoria_deal
- `q_victoria_name` Auswahl [wenn nicht !(s.flags || {})[k]]
  - „"I'll ask her. It's her decision."“ → Affection bex +1 (Said he'd ask her)
  - „"She'll do it."“ → +q_victoria_deal_promised
- `q_victoria_ask_interview` Auswahl [wenn !(s.flags || {})[k]]
  - „"I'll make sure she does."“
  - „"I don't know. Ask her."“ → Affection victoria +1 (Did not promise for her)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_victoria_c_phone (`q_victoria_phone`)
- Rowan erfährt victoria_x_q_phone („She does not keep faces, but she remembers everything else: the telephone the clip was pl…“) (`q_victoria_phone`)
- lernt bex kennen (Bex Calloway) (`q_victoria_bex_cut`)
- +q_victoria_c_cut (`q_victoria_bex_cut`)
- Rowan erfährt bex_x_q_cut („The clip of Victoria was her own cut from last spring's open day. She took it down after …“) (`q_victoria_bex_cut`)
- +q_victoria_c_sticker (`q_victoria_pippa`)
- +q_victoria_c_laugh (`q_victoria_trixie`)
- Rowan erfährt bex_x_q_deal („She never put the clip back up. She took it down for Ophelia last spring, and Ophelia tho…“) — wenn nicht !(s.flags || {})[k] (`q_victoria_name`)
- Affection victoria -2 (Promised for me) — wenn !!(s.flags || {})[k] (`q_victoria_ask_interview`)
- Affection victoria +1 (Asked me first) — wenn !(s.flags || {})[k] (`q_victoria_ask_interview`)
- +q_victoria_deal_on (`q_victoria_ask_interview`)
- Rowan erfährt bex_x_q_interview_asked („Her price for helping Ophelia was an uncut interview with Victoria on The Top Deck.“) (`q_victoria_ask_interview`)

**Figuren (Anzahl Redezeilen):** bex (19), victoria (13), camille (3), pippa (2), trixie (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_victoria_deal_on` → Logik in 71-q-victoria.js
<!-- GEN:END -->
