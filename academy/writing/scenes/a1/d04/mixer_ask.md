---
id: mixer_ask
title: Einladung zum Bonfire Mixer
day: 4-5
time: "12:00"
block: Tagsüber
strand: side
duty: branch
thread: romance
covers: [mixer_ask, mixer_ask_fiona, mixer_ask_pippa, mixer_ask_marit, mixer_ask_inya]
status: ok
---

# Einladung zum Bonfire Mixer

## Kurzfassung
Die Kandidatin aus Truth or Dare sucht Rowan selbst auf und fragt ihn, ob er mit ihr zum Bonfire Mixer am Freitag geht. Sagt er ja, ist die Route für Akt 1 fest; sagt er nein, gibt es in Akt 1 keine Romance.

## Festgelegt
- Nur mit Kandidatin (`vars.tod_route`), ohne `mixer_asked`/`romance_committed`/`romance_none`. Ereignis `pp_mixer_ask` Tag 4, 12:00–22:00, sonst `pp_mixer_ask5` Tag 5, 07:00–17:30, wo Rowan gerade ist. Einmalig.
- Ja → `STORY.romance.commit`: `vars.romance_route`, `vars.mixer_date`, `mixer_asked`, `romance_committed`, `romance_<id>`, `mixer_date_<id>`; +2 Zuneigung. Nein → `decline`: `mixer_asked`, `romance_none`, `romance_declined_<id>` (diese Kandidatin ist auch beim Tanz am Feuer ausgeschlossen).
- Jede Fassung greift auf, ob Rowan sie in ToD genannt (`tod_named_<id>`) oder geküsst (`tod_kissed_<id>`) hat.
- Fiona: kommt „in broad daylight, which is not her hour“ (ab 19:00 „at dusk, which is her hour“); hat „a night and a morning“ (Tag 4 bis 18:00), „a night and a day“ (Tag 4 abends) bzw. „a day and a half“ (Tag 5) über ToD nachgedacht; nennt den Mixer „a wake for the first week“; „Not with everybody. With somebody.“ Bei Ja rutscht ihr für eine Silbe die echte Stimme heraus; sie holt Rowan „at dusk“ ab („Wear something that will survive smoke“). Bei Nein: „An honest no, said to my face. You do keep doing that.“ und „Good morning/afternoon/evening“ nach der Uhrzeit. Bei Ja außerdem Maisie (engste Person): „I shall tell Maisie. She said I should ask you to your face instead of writing you a letter about it.“ – „She is unbearable when she is right.“
- Pippa: Kamera hoch, runter; „As in *with* me.“ Bei Ja drückt sie aus Reflex ab („That one's for me“). Bei Nein geht sie „very normally“ eine Möwe fotografieren, ohne abzudrücken.
- Marit: „Act Two! Scene One!“, verliert dann das Wort und spricht in ihrer gewöhnlichen Stimme („Not as a bit … There isn't a second page“). Bei Ja: Probe am Nachmittag, sie holt Rowan ab, „Probably“ pünktlich. Bei Nein macht sie für den Weg eine Nummer daraus und meint den leisen Teil.
- Inya: „That's a date … Don't make it weird. Answer.“; mit `tod_inya_tomorrow` an Tag 4 „It's tomorrow. This counts.“, an Tag 5 „That was yesterday. I'm counting it anyway.“, mit `inya_cocoa_owed` soll Rowan den Kakao dort kaufen. Bei Nein will sie ihn auf der Planke schlagen.
- Wochentag: Der Mixer ist Freitag, Tag 5.

## Ton
Vier kleine Mutproben in der jeweiligen Stimme der Figur; jede legt ihre Rolle für einen Moment ab. Kurz, verletzlich, nie kitschig.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (5, zusammen ~1041 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mixer_ask` — 42b-romance-route.js:58 · ~0 Wörter
- `mixer_ask_fiona` — 42b-romance-route.js:62 · ~310 Wörter
- `mixer_ask_pippa` — 42b-romance-route.js:87 · ~239 Wörter
- `mixer_ask_marit` — 42b-romance-route.js:111 · ~266 Wörter
- `mixer_ask_inya` — 42b-romance-route.js:134 · ~226 Wörter

**Auslöser:**
- Ereignis `pp_mixer_ask` → `mixer_ask`, Tag 4 14:00–22:00
- Ereignis `pp_mixer_ask5` → `mixer_ask`, Tag 5 14:00–17:30
- aufgerufen von `lt4_love_fiona` in `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“)
- aufgerufen von `lt4_love_inya` in `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“)
- aufgerufen von `lt4_love_marit` in `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“)
- aufgerufen von `lt4_love_pippa` in `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“)
- aufgerufen von `lt5_love_ask` in `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `inya_cocoa_owed` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"Go and put your hand in the sea. Out past…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"Pass. You win. I'll buy the cocoa."“]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_nam…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && !tod_kissed_inya && !tod_na…]
- `tod_inya_tomorrow` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_nam…]

**Entscheidungen des Spielers:**
- `mixer_ask_fiona` Auswahl [über mixer_ask › wenn R.candidate(s) === id]
  - „"I'd like that. Very much."“ → Notiz fiona: „Asked Rowan to the Commons bonfire mixer, 'with somebody, not with everybody'. He said ye…“; Affection fiona +2 (Said yes to Friday)
  - „"I don't think so, Fiona. I'm sorry."“ → Notiz fiona: „Asked Rowan to the mixer. He said no, honestly, to her face.“
- `mixer_ask_pippa` Auswahl [über mixer_ask › wenn R.candidate(s) === id]
  - „"Yes. As in with you."“ → Notiz pippa: „Asked Rowan to the mixer, 'as in with me', before she could talk herself out of it. He sa…“; Affection pippa +2 (Said yes, as in with me)
  - „"Pippa — I don't think so. I'm sorry."“ → Notiz pippa: „Asked Rowan to the mixer. He said no; she went to photograph a gull, 'very normally'.“
- `mixer_ask_marit` Auswahl [über mixer_ask › wenn R.candidate(s) === id]
  - „"Not as a bit. Yes."“ → Notiz marit: „Asked Rowan to the mixer 'not as a bit', in her ordinary voice. He said yes.“; Affection marit +2 (Said yes to the real line)
  - „"Marit, I can't. I'm sorry."“ → Notiz marit: „Asked Rowan to the mixer. He said no; she made it a bit for the path, and meant the quiet…“
- `mixer_ask_inya` Auswahl [über mixer_ask › wenn R.candidate(s) === id]
  - „"It's a date. And I'm not letting you win."“ → Notiz inya: „Asked Rowan to the mixer: a game on the plank, and then sitting together after. 'That's a…“; Affection inya +2 (Said yes, no easy wins)
  - „"I'll play you, Inya. But not a date. I'm sorry."“ → Notiz inya: „Asked Rowan to the mixer as a date. He said no; she said she would beat him on the plank …“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** fiona (14), inya (9), marit (8), pippa (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
