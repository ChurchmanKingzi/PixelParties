---
id: mn_marit
title: Neben Marit im Kino
day: 11
time: "19:30"
block: Movie Night
strand: character
duty: branch
thread: movie-night
covers: [mn_p_marit, mn_dark_marit, mn_walk_marit]
status: ok
---

# Neben Marit im Kino

## Kurzfassung
Marit hat vorn unter der Leinwand zwei Kissen ausgelegt und hält eines leer. Sitzt Rowan neben ihr, erträgt sie nach dem Kissentreffer die Stille kaum: Er flüstert mit, teilt still die Ruhe oder nennt sie „a lot“. Bei Nähe lehnt sie an der traurigen Stelle den Kopf an seine Schulter; auf dem Heimweg bis Rare Hall dankt sie ihm fürs Sitzen.

## Festgelegt
- Auf jedem Pfad (Gespräch `mn_p_marit` ab 19:30): Marit „dismissed rehearsal at seven. Pirates are research.“ Unbekannt stellt sie sich als „Theater kid extraordinaire“ vor (`met_marit`, `marit_x_theater_kid`). Auf der Marit-Route ohne Sitzwahl: „I saved you the floor. It's the better seat. Ask anyone who came down a dune with me.“ Das zweite Kissen ist „Saved. A *theater* tradition.“ (Frage → `mn_marit_cushion_asked`, `marit_x_saved_cushion`, Notiz).
- Im Dunkeln (`mn_dark_marit`): nach dem Kissen hält sie vier Minuten durch, Lippen bewegen sich mit (`marit_x_cant_stand_quiet`). Mitflüstern → Marit +1, `marit_x_real_voice`, `mn_marit_quiet`. Still dabeibleiben → „Quiet's easier with people in it. … Don't tell anyone. I've a reputation.“ Marit +2, `marit_x_shared_quiet`, `mn_marit_quiet`. Kennt Rowan das schon, Aff ≥ 4 oder Marit-Route, geschieht das ohne Wahl („You remembered“; auf der Route ohne Vorwissen „Like the mixer … It's easier with you in it. I'm keeping that.“). Rowans Flüstern steht als Erzählzeile plus Rede. „You're a lot, you know that?“ → Marit −2, `marit_dislike_1`, Marit weiß `rowan_x_marit_too_much`, `mn_marit_toomuch`.
- Frage nach dem Kissen im Dunkeln (nicht nach „too much“): bei Aff ≥ 6 „For somebody who used to clap at everything I did. In the living room. Every play. … Not here. That's all.“ (+1, Notiz); sonst „Not for anybody here.“
- Schulter (nicht nach „too much“; Aff ≥ 6, Kuss/Nennung bei Truth or Dare `tod_kissed_marit`/`tod_named_marit` oder Marit-Route): sie lehnt den Kopf an. Lassen → +1, `mn_marit_shoulder`; wegrücken → sie richtet sich sofort auf („Sorry. Long day. Good film.“).
- Heimweg bis Rare Hall (danach Rowan am Haupttor): mit `mn_marit_quiet` „Thank you for sitting with me. People don't always.“ und „*Good night*, Vance!“ bzw. „BROODING STRANGER“ (mit `marit_cast_rowan`); sonst „I'll save you a cushion. A different cushion.“; nach „too much“ geht sie zu laut voraus.

## Ton
Die laute Marit wird im Dunkeln leise; zärtlich, zurückhaltend, mit kurzen Momenten ihrer „ordinary“ Stimme. Marit trägt die Szene, Rowan gibt nur Raum.

## Offene Fäden
- Das leere Kissen „for somebody who used to clap“ — Marits Familie/Verlust ist angestoßen, nicht erklärt.
- „Quiet's easier with people in it“ als wiederkehrendes Motiv.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~850 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mn_p_marit` — 54-movie-night.js:206 · ~225 Wörter
- `mn_dark_marit` — 54-movie-night.js:597 · ~470 Wörter
- `mn_walk_marit` — 54-movie-night.js:971 · ~155 Wörter

**Auslöser:**
- Platz `student_lounge` (marit) → `mn_p_marit`
- aufgerufen von `mn_film` in `mn_film` (Tag 11, „Der Piratenfilm“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `tod_kissed_marit` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Ask Marit, across the fire, if she'll let …]
- `tod_named_marit` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Marit."“ › wenn TOD_AFF(s, id) >= 20]
- weiß `marit_x_shared_quiet` („She can bear quiet if somebody shares it without filling it: "Quiet's…“) ← Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]
- `marit_cast_rowan` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_ma…]

**Entscheidungen des Spielers:**
- `mn_p_marit` Auswahl [wenn nicht SEAT(s) === "marit" › Option „Sit at the front with Marit.“ › wenn !SEAT(s)]
  - „Settle in and wait for the lights.“
  - „Stretch your legs till the lights go down.“
- `mn_p_marit` Auswahl [wenn nicht SEAT(s) === "marit"]
  - „Sit at the front with Marit.“ (nur wenn !SEAT(s)) → $mn_seat = "marit"
  - „"Whose is the other cushion?"“ (nur wenn !mn_marit_cushion_asked) → +mn_marit_cushion_asked; Rowan erfährt marit_x_saved_cushion („At movie night she keeps the cushion beside her empty, 'saved', and will not say for whom.“); Notiz marit: „Keeps the cushion beside her at movie night empty: 'Saved.' She won't say for whom.“
  - „Settle in and wait for the lights.“ (nur wenn !!SEAT(s))
  - „"See you after."“ (nur wenn !!SEAT(s))
  - „Look around a bit first.“ (nur wenn !SEAT(s))
- `mn_p_marit` Auswahl [wenn SEAT(s) === "marit"]
  - „Settle in and wait for the lights.“ (nur wenn !!SEAT(s))
  - „Stretch your legs a minute.“
- `mn_dark_marit` Auswahl [wenn nicht KNOWS(s, "marit_x_shared_quiet") || AF(s, "marit") >= 4 || ROUTE("marit")(s)]
  - „Whisper commentary with her, very low.“ → Affection marit +1 (Whispered along with her in the dark); Rowan erfährt marit_x_real_voice („Under the big stage voice she has a quick, wry ordinary one, which she rarely lets out.“); +mn_marit_quiet
  - „Sit still beside her. Don't fill it.“ → Rowan erfährt marit_x_shared_quiet („She can bear quiet if somebody shares it without filling it: "Quiet's easier with people …“), marit_x_real_voice („Under the big stage voice she has a quick, wry ordinary one, which she rarely lets out.“); Affection marit …
  - „"You're a lot, you know that?"“ → Affection marit -2 (Told her she was too much); Rowan erfährt marit_dislike_1 („'Calm down' and 'you're too much'“); marit erfährt von Rowan rowan_x_marit_too_much („He told Marit in the dark at movie night that she was a lot.“); +mn_marit_toomuch
- `mn_dark_marit` Auswahl [wenn nicht !!mn_marit_toomuch]
  - „"Who's the cushion for?"“ (nur wenn !mn_marit_cushion_asked) → +mn_marit_cushion_asked
  - „Leave the cushion alone.“
- `mn_dark_marit` Auswahl [wenn !mn_marit_toomuch && (AF(s, "marit") >= 6 || !!tod_kissed_marit || !!tod_named_marit…]
  - „Let her.“ → Affection marit +1 (Let her lean on him in the dark); +mn_marit_shoulder
  - „Shift a little, gently.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +mn_marit_seen — wenn nicht !!mn_marit_seen (`mn_p_marit`)
- lernt marit kennen (Marit Solberg) — wenn nicht !!mn_marit_seen (`mn_p_marit`)
- Rowan erfährt marit_x_theater_kid („She is on the commentary track and calls herself a 'theater kid extraordinaire'.“) — wenn nicht !!mn_marit_seen (`mn_p_marit`)
- Rowan erfährt marit_x_cant_stand_quiet („She narrates everything because she cannot stand the quiet.“) (`mn_dark_marit`)
- Rowan erfährt marit_x_shared_quiet („She can bear quiet if somebody shares it without filling it: "Quiet's easier with people …“), marit_x_real_voice („Under the big stage voice she has a quick, wry ordinary one, which she rarely lets out.“) — wenn KNOWS(s, "marit_x_shared_quiet") || AF(s, "marit") >= 4 || ROUTE("marit")(s) (`mn_dark_marit`)
- Affection marit +2 (Shared the quiet with her) — wenn KNOWS(s, "marit_x_shared_quiet") || AF(s, "marit") >= 4 || ROUTE("marit")(s) (`mn_dark_marit`)
- +mn_marit_quiet — wenn KNOWS(s, "marit_x_shared_quiet") || AF(s, "marit") >= 4 || ROUTE("marit")(s) (`mn_dark_marit`)

**Figuren (Anzahl Redezeilen):** marit (20)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `mn_marit_quiet` → Logik in 93-talk-g3.js
<!-- GEN:END -->
