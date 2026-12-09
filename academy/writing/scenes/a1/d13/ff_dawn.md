---
id: ff_dawn
title: Freya im Morgenwasser
day: 13
time: "06:30"
block: First Friday
strand: side
duty: optional
thread: first-friday
covers: [ff_dawn]
status: ok
---

# Freya im Morgenwasser

## Kurzfassung
Freya kommt klar und nüchtern aus dem Meer und fragt Rowan, was sie letzte Nacht gesagt hat. Er sagt die Wahrheit über den Vater und den Stuhl und bleibt, schont sie mit „Mostly the goat“ oder hält ihr einen Vortrag; nach dem Fehlschlag an der Tür erklärt sie ihm kalt ihre Regel und will ihn eine Weile nicht auf ihrem Pfad sehen. Hat Hedda ihn an der Tür aufgehalten, obwohl er schon mit Freya geschlafen hatte (`ff_door_hedda`), erklärt Freya ihm die lange Fassung der Regel: Wer sich an kein Ja erinnert, hat keins gesagt; hat er Hedda recht gegeben, dankt sie ihm und das Gespräch geht weiter wie sonst, hat er widersprochen, bleibt sie kühler.

## Festgelegt
- Nur mit `ff_walked`, am Ufer hinter der Reihe (commons_shore), Tag 13, 06:30–08:30. Setzt `ff_dawn_done`.
- Freya ist am Morgen „like an ice sculpture at breakfast“: „Trixie says you walked me home. Hedda says nothing, which from Hedda is a medal.“ Mit `ff_kept_rule`: „at my door you said the word 'rule'. Thank you. … so you know it isn't the aquavit.“ Ihr Getränk heißt also Aquavit.
- Wahrheit („The chair. Four months, and the radio off.“) → „Where I come from, you either sit in the chair or you make it summer. I drink to make it summer. … It's not a diagnosis. Don't make it one.“ (`freya_x_make_it_summer`). Dann bleiben → sie sitzen und sehen die Sonne über der Cove aufgehen, „You're still here.“ (`freya_like_7`, `freya_want`, +2, Freya weiß `rowan_x_stayed_morning`, `ff_dawn_truth`) – oder „You should cut down“ → `ff_lecture`.
- Schonen („You sang. Mostly the goat.“) → „Liar. … A very good kind of liar.“ (`freya_like_6`, +1, `ff_dawn_spared`).
- Vortrag (ohne `ff_lectured`) → `ff_lecture`, `freya_no_invites`.
- Nach `ff_door_hedda` (Label „lover“; Anrede „Rowan“): „Hedda told me. The door, the torch, and what you said to her. Hedda does not leave things out. … I remember the headland. After that I remember the sea, ten minutes ago.“ Rowan: „I'm sorry.“ („I have had it ready since the second length.“), „It wouldn't have been the first time.“ oder Schweigen. Dann: „It was not the first time. I know that. It does not matter. … If I cannot remember saying yes, I did not say it.“ und „the short version … This is the long one. I keep both.“ (ohne `freya_x_the_rule` nennt sie die kurze Fassung dazu) → Rowan weiß `freya_x_the_rule`, `freya_x_remember_yes`.
  - Ohne `ff_door_argued`: „Hedda says you turned round when she told you. No speech. … Most people give Hedda a speech. … So: thank you. Sober, so that it counts. … The bunk is still a standing offer. For a Rowan and a Freya who will both remember it in the morning.“ +1, dann weiter mit „What did I say?“ (Stuhl-Gespräch wie oben).
  - Mit `ff_door_argued`: „Last night's Freya does not get a vote, Rowan. This one does. She would have minded.“ (`freya_dislike_4`) – „The step is still yours. The rest waits until you have heard that properly.“ Sie geht; `freya_cap` = 1 (Freyas Abende auf Stufe 1 gedeckelt, in `freya_evening` aufhebbar). Kein Stuhl-Gespräch.
- Nach `ff_door_fail`: „Hedda told me. I don't remember it. That's the point of the rule, Vance. Never with anyone who's had a drink, and never the first time when I have.“ (Rowan weiß jetzt `freya_x_the_rule`) – „Don't come up my path for a while.“

## Ton
Klar, kühl, leise; Freya nüchtern und sparsam, ein stiller Sonnenaufgang als Lohn für Ehrlichkeit.

## Offene Fäden
- `ff_dawn_truth` öffnet die nächste Stufe des Freya-Strangs (q_freya_northern_lights).
- Nach `ff_door_fail` folgt `ff_porch_cold` beim nächsten Verandabesuch.
- Nach `ff_door_hedda` keine kalte Veranda; `freya_x_remember_yes` darf später als Insider wiederkehren (nie als Belehrung).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~740 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_dawn` — 55-first-friday.js:1016 · ~740 Wörter

**Auslöser:**
- Platz `commons_shore` (freya) → `ff_dawn`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ff_door_argued` ← `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `ff_door_fail` ← `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `ff_door_hedda` ← `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `ff_kept_rule` ← `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › we…]
- `ff_lectured` ← `ff_lecture` (Tag 12, „Freya eine Predigt halten“)
- `ff_walked` ← `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“]
- weiß `freya_x_the_rule` („Her one rule, never broken: never the first time when she is drunk, a…“) ← `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“) [Option „"You said to ask about your rule. Before a party."“ › wenn KN…]; `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“) [wenn nicht s.minutes >= 1335 › wenn nicht s.minutes >= 1275 && s.minu…]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht s.minutes >= 1320 › Option „"You said to ask about your ru…]

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht !!ff_door_fail › wenn nicht !!ff_door_hedda › Option „Tell her. "You talked ab…]
  - „Don't make it one. Just stay.“ → Rowan erfährt freya_like_7 („Being told the truth about her drinking by someone who then stays“), freya_want („A full room, a full glass, and — unadmitted — somebody still there in the gray morning.“); Affection freya +2 (Told her the truth and stayed); freya…
  - „"You should cut down, Freya."“ (nur wenn !ff_lectured)
- Auswahl [wenn nicht !!ff_door_fail › wenn nicht !!ff_door_hedda]
  - „Tell her. "You talked about your father. The chair."“ → Rowan erfährt freya_x_make_it_summer („Where she comes from there are four months of dark; she says she drinks 'to make it summe…“)
  - „"You sang. Mostly the goat."“ → Rowan erfährt freya_like_6 („Company in the morning with no talk about last night“); Affection freya +1 (Spared her, and didn't talk about last night); +ff_dawn_spared
  - „"Freya, you can't keep drinking like that."“ (nur wenn !ff_lectured)
- Auswahl [wenn nicht !!ff_door_fail › wenn !!ff_door_hedda]
  - „"I'm sorry."“
  - „"It wouldn't have been the first time."“
  - „Say nothing. Let her say it.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ff_dawn_done
- Rowan erfährt freya_x_the_rule („Her one rule, never broken: never the first time when she is drunk, and never with anyone…“) — wenn !!ff_door_fail
- Rowan erfährt freya_x_the_rule („Her one rule, never broken: never the first time when she is drunk, and never with anyone…“), freya_x_remember_yes („The long version of her rule: if she cannot remember saying yes, she did not say it, even…“) — wenn nicht !!ff_door_fail › wenn !!ff_door_hedda
- Affection freya +1 (Turned round at her door when she couldn't say yes) — wenn nicht !!ff_door_fail › wenn !!ff_door_hedda › wenn nicht !!ff_door_argued
- Rowan erfährt freya_dislike_4 („Men who try it when she is drunk“) — wenn nicht !!ff_door_fail › wenn !!ff_door_hedda › wenn !!ff_door_argued

**Figuren (Anzahl Redezeilen):** freya (19)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ff_dawn_done` → `ff_lecture` (Tag 12, „Freya eine Predigt halten“)
- weiß `freya_x_the_rule` („Her one rule, never broken: never the first time when she is drunk, a…“) → `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
<!-- GEN:END -->
