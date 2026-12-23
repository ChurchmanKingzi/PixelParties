---
id: inya_finds_rowan
title: Inya holt sich ihren Gegner
day: 1
time: "09:30"
block: Fähre (Lounge)
strand: spine
duty: skippable
thread: ferry-table
covers: [inya_finds_rowan]
status: ok
---

# Inya holt sich ihren Gegner

## Kurzfassung
Um halb zehn hat Inya alle anderen gefragt und von allen „after docking“ gehört; sie marschiert zu Rowan, wo immer er an Bord ist, und verlangt, dass er sich setzt. Rowan kann sofort zusagen, auf einem echten Spiel bestehen, erst mit Gideon reden wollen oder gestehen, dass er noch nie an einem echten Tisch gespielt hat.

## Festgelegt
- Ereignis 09:30, nur wenn der Tisch noch offen ist und Rowan weder schon mit Inya verabredet (`inya_engaged`) noch von ihr abgewiesen ist (`inya_shut_out`); läuft also nicht, wenn Rowan sich vorher in das Tischgeschehen eingelassen hat.
- Inya klemmt ihre Deckbox mit beiden Händen an die Brust (Rowan lernt das Zeichen ihrer Anspannung). Kennt er sie noch nicht, stellt sie sich vor: „Inya Bell.“ (`met_inya`).
- Hat Rowan die Lounge noch nicht gesehen (`lounge_seen` fehlt), erzählt Inya ihm alles: der einzige echte Tisch, Gideon Pryce in weißen Handschuhen, „winner stays, loser carries the winner's luggage up the hill“, Gideon spielt sie erst, wenn sie jemanden geschlagen hat, von dem er gehört hat – und er hat den Namen in Tinte am Ende der Liste ausgesucht, den ohne Jacke. Inya weiß damit, dass Rowan der Wildcard ist und ohne Jacke kam.
- Folgen der Wahl:
  - „All right. Where would you like to play?“: Inya dankt; `inya_accepted_rowan` → `table_rowan_vs_inya` in der Lounge.
  - „only if you want a real game, not just a test“: Inya +4, `rowan_offered_real_game`, `inya_accepted_rowan` → `table_rowan_vs_inya`.
  - „Can I try talking to him first?“: Inya +1 („He won't listen. But — okay. Try.“) → `table_vouch`.
  - Nervosität gestehen: Inya erfährt, dass Rowan noch nie an einem echten Tisch vor Leuten gespielt hat; sie wird weich („That's — honest“), will „for something“ warten; Inya +2, `told_inya_nerves`, `inya_waits_nerves`. Kein Spiel; der Tisch endet dann um 10:05 mit `table_default`, und `lounge_first` zeigt die stille Fassung.
- Auf jedem Pfad: `inya_engaged` (das Ereignis kommt nicht wieder), `ferry_talked` +1.
- Mit `ferry_nathan_boast` hält Inya Rowan vor, dass „a boy“ überall erzählt, er nehme Herausforderungen an.

## Ton
Kurz und drängend: Inya als kleine, wütende Naturgewalt, der die Ideen ausgegangen sind; beim Nervositäts-Geständnis kippt es für einen Moment ins Junge, Weiche.

## Offene Fäden
- Rowans Geständnis (`told_inya_nerves`) ist ein Vertrauensband; Inya behandelt es als Geheimnis (Nicken in `lounge_first`).
- Weiter im Faden `ferry-table`: Duell, Fürsprache oder Schließung des Tischs um 10:05.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~392 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `inya_finds_rowan` — 33-lounge-a.js:2597 · ~392 Wörter

**Auslöser:**
- Ereignis `inya_finds_rowan` → `inya_finds_rowan`, Tag 1 09:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ferry_nathan_boast` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Sieg › Option „"Tell them I'm taking challenges."“]
- `lounge_seen` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn table_resolved]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn inya_waits_nerves]
- `met_inya` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › Option „"Then I'll play her, the way you said."“ ›…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved › …]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn table_resolved]; +14

**Entscheidungen des Spielers:**
- Auswahl
  - „"All right. Where would you like to play?"“
  - „"I will, but only if you want a real game, not just a test. Do you?"“
  - „"I'm sorry, but I don't want to be used as a stepping stone. Can I try talking to him first?"“
  - „"I can't. I haven't played anyone on a real table yet, and I'm not ready to start with an audience."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt inya_x_grips_deckbox („When she is tense she clamps her deck box to her chest in both hands.“)
- +met_inya — wenn nicht !(!met_inya)
- Rowan erfährt gideon_x_table_rule („At a table he holds, he only plays people who have beaten somebody worth beating, and he …“) — wenn !lounge_seen
- inya erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“), rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn !lounge_seen
- $ferry_talked += 1
- +inya_engaged

**Figuren (Anzahl Redezeilen):** inya (14)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `met_inya` → `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), +10
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `inya_engaged` → Logik in 00-world.js
- `inya_accepted_rowan` → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- `inya_waits_nerves` → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“)
<!-- GEN:END -->
