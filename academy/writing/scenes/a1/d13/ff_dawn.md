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
Freya kommt klar und nüchtern aus dem Meer und fragt Rowan, was sie letzte Nacht gesagt hat. Er sagt die Wahrheit über den Vater und den Stuhl und bleibt, schont sie mit „Mostly the goat“ oder hält ihr einen Vortrag. Nach dem Fehlschlag an der Tür ist sie kühl: Er hätte beinahe ihre Regel gebrochen, und er soll eine Weile nicht auf ihren Pfad kommen. Ist sie nach gemeinsamen Nächten mitten im Satz auf der Schwelle eingeschlafen (`ff_door_hedda`), neckt sie ihn („I hear I tried to carry you off and lost to a torch.“), rätselt über das Ende ihres Satzes, zwinkert zu ihrer Regel und erzählt von Heddas neuer Regel am Wasserkessel; danach geht das Gespräch weiter wie sonst.

## Festgelegt
- Nur mit `ff_walked`, am Ufer hinter der Reihe (commons_shore), Tag 13, 06:30–08:30. Setzt `ff_dawn_done`.
- Freya ist am Morgen „like an ice sculpture at breakfast“: „Trixie says you walked me home. Hedda says nothing, which from Hedda is a medal.“ Mit `ff_kept_rule`: „at my door you said the word 'rule'. Thank you. … so you know it isn't the aquavit.“ Ihr Getränk heißt also Aquavit.
- Wahrheit („The chair. Four months, and the radio off.“) → „Where I come from, you either sit in the chair or you make it summer. I drink to make it summer. … It's not a diagnosis. Don't make it one.“ (`freya_x_make_it_summer`). Dann bleiben → sie sitzen und sehen die Sonne über der Cove aufgehen, „You're still here.“ (`freya_like_7`, `freya_want`, +2, Freya weiß `rowan_x_stayed_morning`, `ff_dawn_truth`) – oder „You should cut down“ → `ff_lecture`.
- Schonen („You sang. Mostly the goat.“) → „Liar. … A very good kind of liar.“ (`freya_like_6`, +1, `ff_dawn_spared`).
- Vortrag (ohne `ff_lectured`) → `ff_lecture`, `freya_no_invites`.
- Nach `ff_door_hedda` (Label „lover“; Anrede „Rowan“; leichtfüßig und flirty, Spielgestalter 9.12.2026): „I hear I tried to carry you off and lost to a torch.“ – „Hedda read me the minutes over the kettle. … 'Rowan and I are going to be extremely —' Extremely WHAT? I've been guessing for six lengths.“ Rowan rät „Extremely quiet?“ („Never once in my life. … Guess again some evening. I'll be sober for the whole sentence.“), „Extremely magnificent. You promised.“ („Then I was right, and asleep. Those are my two best states.“) oder grinst nur („the face of a man who knows the end of the sentence and is keeping it“). Augenzwinkern zur Regel: Sie gilt ersten Malen, „This was not one, so my rule kept quiet. Hedda's did not.“ (ohne `freya_x_the_rule` nennt sie die Regel dazu; Rowan weiß danach `freya_x_the_rule`). Heddas Regel am Kessel: „not after one o'clock, and not across her doorway. I signed it, apparently. … I sign all the fair ones.“ Freya +1, dann weiter mit „What did I say?“.
- Nach `ff_door_fail`: „Hedda told me. Trixie told me louder.“ Mit `freya_x_the_rule`: „You knew my rule, Vance. You asked me for it, sober. And then you very nearly broke it for me.“, sonst nennt sie die Regel und „Last night you very nearly broke it for me.“ (Rowan weiß jetzt `freya_x_the_rule`) – „I have kept it since I was fifteen. I was rather proud of the streak. … Don't come up my path for a while.“ Sie geht den Strand hinauf.

## Ton
Klar, kühl, leise; Freya nüchtern und sparsam, ein stiller Sonnenaufgang als Lohn für Ehrlichkeit. Die lover-Fassung ist amüsiert und flirty, kein Konsensdrama; der Fehlschlag kühl, nicht anklagend.

## Offene Fäden
- `ff_dawn_truth` öffnet die nächste Stufe des Freya-Strangs (q_freya_northern_lights).
- Nach `ff_door_fail` folgt `ff_porch_cold` beim nächsten Verandabesuch.
- Nach `ff_door_hedda` keine kalte Veranda; Heddas Rota am Kessel und der unvollendete Satz („extremely —“) dürfen als Insider wiederkehren. Freyas Freetime (Tag 13–16) greift die Tür einmal auf; sie liest `ff_dawn_done` und wiederholt die Torch-Zeile dann nicht.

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
