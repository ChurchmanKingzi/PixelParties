---
id: sunny_stand
title: Where do I stand
day: 20
time: "17:45"
block: 
strand: side
duty: skippable
thread: romance
covers: [sunny_stand]
status: neu
---

# Where do I stand

## Kurzfassung
Nach dem Freshman Cup fragt Sunny Rowan geradeheraus, wo sie bei ihm steht – und sagt zuerst selbst, dass sie ihn mag und warum. Rowan antwortet: dieselbe Art, vergeben, Freya, Freund oder ein Herumdrucksen.

## Festgelegt
- Ereignis Tag 20 ab 17:45 oder Tag 21 07:30–20:30, wo Rowan ist; ab Bindung 2 (Bibel `sunny_e3`). Flag `sunny_stand_asked`.
- Romance-Antwort nur bei `STORY.romance.lateOpen(s)`: keine Route UND keine aktuelle Freya-Beziehung (letzte gemeinsame Nacht ≥ 7 Tage her, `freya_night_day`). Ein „keine Romance“ aus Akt 1 öffnet hier wieder.
- Ja → `R.commitLate(s, "sunny")` (Route ohne Mixer), Nachtschwimmen am selben bzw. nächsten Abend (`sunny_swim_day`).
- Vergeben/Freya/Freund → sie nimmt es sportlich, +1/+2; „if it ever changes, tell me straight“. Herumdrucksen → −1.
- Hat Rowan es mit Freya ausdrücklich beendet (`freya_ended`, 41-freya-evenings.js) und ist die Romanze offen, sagt Sunny es mit einem Satz („I waited, so it wouldn't look like pouncing. It's still a bit pouncing.“).

## Ton
Direkt und warm; Sunny ohne Grinsen, einmal. Kein Drama, keine Kränkung bei Nein.

## Offene Fäden
- Rowan kann die Freya-Sache jetzt ausdrücklich beenden (`freya_end` in 41-freya-evenings.js, Flag `freya_ended`); `R.freyaNow` liest das, also öffnet ein Ende vor Tag 20 die Route ohne die sieben Tage.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~733 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sunny_stand` — 42c-sunny-route.js:166 · ~733 Wörter

**Auslöser:**
- Ereignis `pp_sunny_stand` → `sunny_stand`, Tag 20 17:45–22:00
- Ereignis `pp_sunny_stand21` → `sunny_stand`, Tag 21 07:30–20:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `freya_ended` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]
- `freya_open_secret` ← `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“)
- `sunny_advice_taken` ← `talk_sunny_advice` (Tag 9, „Sunny gibt Rat“) [Option „"Then I'll play it your way."“]
- `sunny_asked_want` ← `talk_sunny_brochure` (Tag 12, „Das Gesicht für die Broschüre“) [Option „"And what did you want?"“]
- `sunny_said_likes` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht met_sunny]

**Entscheidungen des Spielers:**
- Auswahl
  - „"The same kind. I like you too."“ (nur wenn R.lateOpen(s)) → Notiz sunny: „Asked Rowan straight out where she stood, and told him first: she likes him, 'the other k…“; Affection sunny +2 (Said it straight back)
  - „"I'm with Inya. I should have said."“ (nur wenn R.route(s) === id) → Notiz sunny: „Asked Rowan straight out where she stood. He told her he was already seeing somebody; she…“; Affection sunny +1 (Told me straight)
  - „"I'm with Pippa. I should have said."“ (nur wenn R.route(s) === id) → Notiz sunny: „Asked Rowan straight out where she stood. He told her he was already seeing somebody; she…“; Affection sunny +1 (Told me straight)
  - „"I'm with Marit. I should have said."“ (nur wenn R.route(s) === id) → Notiz sunny: „Asked Rowan straight out where she stood. He told her he was already seeing somebody; she…“; Affection sunny +1 (Told me straight)
  - „"I'm with Fiona. I should have said."“ (nur wenn R.route(s) === id) → Notiz sunny: „Asked Rowan straight out where she stood. He told her he was already seeing somebody; she…“; Affection sunny +1 (Told me straight)
  - „"There's Freya. It's not a love story, but it's not nothing."“ (nur wenn !R.route(s) && R.freyaNow(s)) → sunny erfährt von Rowan rowan_x_slept_with_freya („He sometimes spends the night with Freya in Bungalow 2; both say it is casual.“); Notiz sunny: „Asked Rowan straight out where she stood. He told her about Freya; she said honest was so…“; Affection sunny +1 …
  - „"Friend. A real one."“ → Notiz sunny: „Asked Rowan straight out where she stood. He said friend, a real one; she called it a rea…“; Affection sunny +2 (Gave me a straight answer)
  - „"I don't know. Maybe? I haven't really thought about it."“ → Rowan erfährt sunny_dislike_2 („Dithering and mixed signals“); Affection sunny -1 (Mumbled)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +sunny_stand_asked
- Rowan erfährt sunny_x_likes_rowan („She told Rowan straight out that she likes him, 'the other kind', because he gets in and …“)

**Figuren (Anzahl Redezeilen):** sunny (32)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `sunny_stand_asked` → Logik in 42c-sunny-route.js
<!-- GEN:END -->
