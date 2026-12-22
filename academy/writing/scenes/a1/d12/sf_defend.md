---
id: sf_defend
title: Sammy verteidigt Fiona am Ladder Board
day: 12
time: "07:45"
block: Morgen
strand: side
duty: optional
thread: sammy-fiona
covers: [sf_defend]
status: ok
---

# Sammy verteidigt Fiona am Ladder Board

## Kurzfassung
Vor dem Ladder Board auf dem Quad spottet Gideon Pryce über „the cove's witch“ und ihren „apprentice“. Je nachdem, ob Rowan einschreitet, Sammy Raum lässt oder ihn bremst, verteidigt Sammy Fiona in seiner gewöhnlichen Stimme – oder schweigt. Fiona verteidigt jedenfalls den Mantel.

## Festgelegt
- Tag 12, morgens auf dem Quad (Figuren 07:00–08:30, `sf_defend_hook` setzt die Uhr auf frühestens 07:45, weil das Board um 07:45 seinen Morgenlauf hat; Nathan weist beim Aufwachen darauf hin). Bedingung `sf_stage` 2.
- Sammy steht jetzt *neben* Fiona („Beside“), nicht dahinter; er sucht auf dem Board erst alle Bekannten, sich selbst zuletzt.
- Gideon (ohne `met_gideon` „Boy in white gloves“; weiße Handschuhe, gestärkter weiß-goldener Kragen, steht so, dass er alle Hände sieht) spricht Fiona nie direkt an: „I'd heard the cove kept a witch. I hadn't heard she'd taken an apprentice.“ / „Does she let you carry the broom?“
- `sf_defend_rowan` („Nobody asked you, Pryce“; ggf. stellt Gideon sich vor) oder `sf_defend_room` (Rowan tritt einen Schritt zurück): Sammy tritt vor und verteidigt Fiona leise, nördlich, zitternd („She's not a costume. She's the best person on the row.“; mit Raum zusätzlich Shortbread und die Kerzenabende), dann rutscht ihm „…Or else.“ heraus – „I haven't got that far.“ → `sf_sammy_spoke`. Fiona: Niemand habe sie je vor jemand anderem verteidigt, „I find I have no lesson for it.“
- `sf_defend_hushed` („Leave it, Sammy“): Sammy schweigt; er hatte Satz Nummer 31 bereit. Fiona: „You stood next to me … that is the part that counts.“
- Auf jedem Pfad: Gideon nennt den Mantel „a penance“; Fiona schließt den Schirm: „the bravest garment on this Quad … And we are all going to the same place in the end, Mr Pryce. Some of us are simply dressed for it.“ Gideon: „How resourceful.“ Dann hält sie den Schirm über beide.
- Marit auf einer Bank: mit `sf_sammy_spoke` will sie Sammy als „DARK STRANGER“ für eine Inszenierung; sonst feiert sie den Raben.
- Fiona-Route: Am Ende passt unter den Schirm auch Rowan.
- Setzt REL sammy–fiona (Freunde), `sf_stage` = 3.

## Ton
Kurze, spitze Konfrontation unter vielen Zuschauern, dann ein stiller, warmer Nachklang unter dem Schirm. Sammys Mut ist klein und echt; Fiona hat die letzte Zeile.

## Offene Fäden
- Marits Dark-Stranger-Angebot an Sammy.
- Der Kopfkommentar im Code nennt Gideon „nie in der Bucht gewesen“, am Bonfire Mixer (Tag 5) ist er aber in den Commons.
- Marits Alias „Girl with orange bows“ gegen „little enamel flames“ im selben Text.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~971 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sf_defend` — 43-sammy-fiona.js:378 · ~971 Wörter

**Auslöser:**
- aufgerufen von `sf_defend_hook` in `sf_defend_hook` (Tag 12, „Fiona verteidigen (Auslöser)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_gideon` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_talked › wenn nicht met_gideon]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved)]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved)]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"Hold on. I'm not anybody's hu…]; +21
- `met_marit` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht isle_marit_done › wenn !met_marit]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +6
- $sf_stage ← `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“); `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“); `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)

**Entscheidungen des Spielers:**
- Auswahl
  - „"Nobody asked you, Pryce."“ (nur wenn met_gideon) → +sf_defend_rowan
  - „"Nobody asked you."“ (nur wenn !met_gideon) → lernt gideon kennen (Gideon Pryce); +sf_defend_rowan
  - „Say nothing. Look at Sammy, and give him the room.“ → +sf_defend_room
  - „"Leave it, Sammy. He wants a reaction."“ → +sf_defend_hushed
- Auswahl [wenn sf_defend_hushed]
  - „"That's on me, Sammy. I told you to leave it."“ → Affection sammy +1 (Owned it)
  - „"He wasn't worth number thirty-one."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Notiz sammy: „Looks for everyone he knows on the ladder board before he looks for himself.“
- Rowan erfährt sammy_x_looks_for_others („On the ladder board he looks for everyone he knows before he looks for himself.“)
- Rowan erfährt gideon_1 („He wears white gloves at all times except when shuffling.“)
- Notiz gideon: „Called Fiona 'the cove's witch' and Sammy her apprentice, without once looking at her.“
- rowan, fiona, sammy, marit bezeugen gideon_x_mocks_fiona („He sneers at Fiona as 'the cove's witch' and at Sammy as her apprenti…“)
- Haltung sammy→gideon -2 (Mocked Fiona as the cove witch)
- Haltung fiona→gideon -1 (Called her a witch and Sammy her apprentice)
- rowan, gideon, marit bezeugen fiona_x_shortbread („She brought shortbread, earplugs and a spare candle to share with roo…“) — wenn nicht sf_defend_hushed › wenn sf_defend_room
- +sf_sammy_spoke — wenn nicht sf_defend_hushed
- rowan, fiona, gideon, marit bezeugen sammy_x_admires_fiona („He admires Fiona's whole way of being and wants to know how she does …“) — wenn nicht sf_defend_hushed
- Haltung sammy→fiona +1 (Defended his coat before the whole Quad)
- rowan, sammy, gideon, marit bezeugen fiona_habit („a calm remark about mortality offered as small talk“)
- Rowan erfährt gideon_habit („a silken 'How resourceful.'“)
- Rowan erfährt marit_4 („She wears the enamel flame clips in her hair every day and has seven identical sets.“)
- Notiz marit: „Wants Sammy, coat and all, as the Dark Stranger in one of her productions.“ — wenn sf_sammy_spoke
- rowan, sammy, fiona bezeugen marit_2 („She has already founded a drama society and cast people who did not a…“) — wenn sf_sammy_spoke
- Haltung sammy→marit +1 (Wanted him as her Dark Stranger) — wenn sf_sammy_spoke
- Notiz fiona: „Says people defend her from herself, but nobody had ever defended her from somebody else …“ — wenn nicht sf_defend_hushed › wenn !sf_defend_rowan
- Notiz fiona: „Says people defend her from herself, but nobody had ever defended her from somebody else …“ — wenn nicht sf_defend_hushed › wenn sf_defend_rowan
- rowan, sammy bezeugen fiona_x_never_defended („People defend her from herself, but nobody had ever defended her from…“) — wenn nicht sf_defend_hushed
- Haltung fiona→sammy +2 (Defended her to Gideon in his own voice) — wenn nicht sf_defend_hushed
- Affection sammy +2 (Gave me the room) — wenn nicht sf_defend_hushed › wenn sf_defend_room
- Affection sammy +1 (Went first for me) — wenn nicht sf_defend_hushed › wenn sf_defend_rowan
- Affection fiona +1 (Spoke up) — wenn nicht sf_defend_hushed › wenn sf_defend_rowan
- Notiz sammy: „Stood up to Gideon Pryce for Fiona's sake at the ladder board, in his ordinary voice.“ — wenn nicht sf_defend_hushed
- Notiz sammy: „Had line thirty-one from his notebook ready for Gideon, and did not say it.“ — wenn sf_defend_hushed
- Rowan erfährt sammy_4 („He keeps a small notebook of mysterious things to say, numbered.“) — wenn sf_defend_hushed
- Haltung fiona→sammy +1 (Stood beside her when Gideon started) — wenn sf_defend_hushed
- Notiz fiona: „Told Gideon Pryce that Sammy's coat is the bravest garment on the Quad: 'Some of us are s…“
- weiß von Beziehung sammy–fiona
- +rel_sammy_fiona
- $sf_stage = 3

**Figuren (Anzahl Redezeilen):** sammy (14), fiona (8), gideon (7), marit (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `sf_defend_hushed` → `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
- `sf_sammy_spoke` → `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
- weiß `sammy_4` („He keeps a small notebook of mysterious things to say, numbered.“) → Freetime sammy
- $sf_stage → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“), `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“), `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
<!-- GEN:END -->
