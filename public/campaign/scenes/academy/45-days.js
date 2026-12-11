// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// AB TAG 2: freies Spiel (Testfassung). Nach Tag 1 gibt es noch keinen Hauptplot, keinen Unterricht, keine Kurse; geschrieben
// sind nur die Nebenstränge 41–44. Diese Datei hängt sie in den Tageslauf ein.
//
// Tageslauf:
//   · Tag 1 endet nicht mehr mit gameOver: first_night setzt day1_complete, danach spielt sofort das Ereignis pp_day1_bed die
//     Szene sleep (die alte Fassung in 14-14-day1-commons.js mit gameOver ist entfernt). Rowan wacht an Tag 2 um 07:00 in Bungalow 7 auf und
//     liest den Hinweis auf die Testfassung (day2_morning, zwei Textboxen).
//   · Jede Nacht: um 23:30 greift W.dayEnd (sleep, Aufwachen 07:00, Bungalow 7). Wer über Mitternacht wach bleibt (+1 h,
//     Truth or Dare bis ca. 00:30), schläft über das Ereignis pp_late_sleep (00:00–05:30), ohne einen Tag zu verlieren:
//     sleep zählt den Tag nur weiter, wenn es vor Mitternacht eingeschlafen wird (s.minutes ≥ 12:00).
//   · In Bungalow 7 gibt es ab 21:00 bis 05:30 die Stelle „Go to bed“ (Rowans Bett; über window.ppSpotProviders, weil
//     SPOT_POS in _tail.html steht).
//   · Frühes Wecken (06:30 statt 07:00), wenn an diesem Morgen tf_beach, tf_coda oder tf_race fällig ist (STORY.days.tfMorning).
//     Noch früher über STORY.earlyWake (Sunny-Route, 42c-sunny-route.js: 05:45); dann ohne allgemeinen Morgensatz.
//   · Morgen-Hinweise: Tag 3 Nathan zum Unterrichtsbeginn (Glocke 08:40, Stundenpläne auf dem Quad) und Flugblatt zur Club
//     Fair, dazu Baylee: er repariert vor der Veranda den Stuhl (gleich danach Fionas Truth-or-Dare-Einladung), Tag 5 Nathan
//     zum Bonfire (18:00 Holz, 18:45 Feuer), Tag 6 Nathan zum Stadtsamstag (Karren ab Haupttor 9–12 Uhr, letzter zurück 21:30, Night Market 18:00),
//     Tag 7 Baylee zum Beach Day (14:00), Tag 12 Nathan über das Ladder Board auf dem Quad (Morgenlauf 07:45; sf_defend).
//     Am ersten Morgen (Tag 2, day2_morning) erinnert Nathan an das Board (07:45) und an Orientation (09:00, Lecture Hall).
//     Ansagen am Vorabend: Tag 1 Mama Odalys beim welcome_supper (Tag 2) und Nathan in first_night; commons_supper an Tag 2
//     (Unterricht, Club Fair), Tag 4 (Bonfire) und Tag 6 (Beach Day). Zeiten: Bibel-Kalender und Agenda.
//   · Abendessen: Mama Odalys steht ab Tag 2 von 18:00 bis 19:30 in der Küche (90-people.js) → commons_supper (einmal pro
//     Abend; ruft freya_open bzw. freya_public, sonst eine kurze allgemeine Zeile).
// Wo welche Figur wann steht: 90-people.js, Abschnitt „Ab Tag 2“. Gemeinsame Bedingungen: STORY.days (unten).
const W = STORY.world;
const COMMONS = ["commons_beach", "commons_room", "commons_kitchen", "commons_laundry", "commons_shore", "bonfire_pit"];
const TFS = (s)=>s.vars["tf_stage"]||0, TFD = (s)=>s.vars["tf_day"]||0;
// Welche Morgenszene von Teobalt & Freddie ist heute fällig? (Bedingungen aus dem Kopf von 44-teobalt-freddie.js)
const tfMorning = (s)=>{
  if (TFS(s) === 2 && s.day >= 5 && s.day <= 7 && s.day > TFD(s)) return "tf_beach";
  if (!s.flags["tf_coda_done"] && s.day >= 2 && ((TFS(s) === 4 && s.day > TFD(s) + 2) || s.day >= 12)) return "tf_coda";
  if (s.flags["tf_coda_done"] && !s.flags["tf_race_done"] && s.day > TFD(s) + 1) return "tf_race";   // Teobalt verliert ein Rennen (44-teobalt-freddie.js)
  return null;
};
// Fionas Truth or Dare hat einen festen Abend: Tag 3 (Mittwoch), 21:45 bis etwa 00:30 an der Bonfire Pit (Spielgestalter
// 6.12.2026: ein Tag, an dem sonst noch nichts geplant ist, und VOR dem Bonfire Mixer an Tag 5, damit Rowan die möglichen
// Love Interests vorher kennenlernen und eine davon zum Mixer einladen kann). Eingeladen wird am selben Tag: morgens
// 07:00–08:25 vor Bungalow 7 (Ereignis pp_tod_invite unten und Figuren in 90-people.js), sonst nachmittags 16:45–18:00
// (nur Figuren; vorher stehen Fiona und Sammy bis 16:30 auf dem Quad, sf_shadow). vars.tod_day bleibt für die Leser
// (06-talk.js, 93-talk-g7.js, calendar-ui.js) und wird von tod_invite_hook gesetzt.
const TOD_DAY = 3;
const todTonight = (s)=>!!s.flags["tod_invited"] && s.day === TOD_DAY;
// Morgen mit eigenem Tageshinweis (sleep): dann kein allgemeiner Morgensatz
const DAYNOTE = (s)=>[3, 5, 6, 7, 12].indexOf(s.day) >= 0;
// Frühes Wecken aus anderen Dateien (STORY.earlyWake: Funktionen s → Minute oder null, die erste gewinnt; 42c-sunny-route.js:
//   Sunny klopft am Morgen nach dem Nachtschwimmen um Viertel vor sechs). Vor 06:30 entfallen die allgemeinen Morgensätze.
STORY.earlyWake = STORY.earlyWake || [];
const earlyWake = (s)=>{ for (const f of STORY.earlyWake) { try { const m = f(s); if (m != null) return m; } catch (e) {} } return null; };
STORY.days = { COMMONS, tfMorning, todTonight, TOD_DAY };

W.events.push(
  // Tag 1, nach dem Abendessen: freier Abend; die erste Nacht beginnt in Bungalow 7 oder spätestens um 23:00
  { id: "pp_first_night", scene: "first_night", day: 1, at: "commons_room", when: (s)=>!!s.flags["supper_done"] && !s.flags["day1_complete"] },
  { id: "pp_first_night_late", scene: "first_night", day: 1, from: "23:00", when: (s)=>!!s.flags["supper_done"] && !s.flags["day1_complete"] },
  // Tag 1 → Tag 2: gleich nach first_night schlafen (statt bis 23:30 herumzulaufen)
  { id: "pp_day1_bed", scene: "sleep", day: 1, when: (s)=>!!s.flags["day1_complete"] },
  // nach Mitternacht noch wach: schlafen bis 07:00 (derselbe Kalendertag)
  { id: "pp_late_sleep", scene: "sleep", once: false, when: (s)=>s.day >= 2 && s.minutes < 330 },
  // Truth-or-Dare-Einladung: Tag 3 morgens, sobald Rowan vor Bungalow 7 auf die Reihe tritt (Baylee hat es beim Aufwachen angekündigt)
  { id: "pp_tod_invite", scene: "tod_invite_hook", day: TOD_DAY, from: "07:00", to: "08:25",
    when: (s)=>s.location === "commons_beach" && !s.flags["tod_invited"] },
  // Truth or Dare: am festen Abend (Tag 3), 21:45–22:45, wenn Rowan in den Commons ist (sonst steht Fiona an der Bonfire Pit)
  // Pflicht: wer bis 18:00 nicht an Bungalow 7 eingeladen wurde, den findet Fiona, wo er gerade ist
  { id: "pp_tod_invite_late", scene: "tod_invite_found", day: TOD_DAY, from: "18:00", to: "21:44",
    when: (s)=>!s.flags["tod_invited"] },
  // Pflicht: ab 21:45 von überall (außerhalb der Commons geht Rowan zuerst zurück, siehe tod_night_hook)
  { id: "pp_tod_night", scene: "tod_night_hook", from: "21:45", to: "23:59",
    when: (s)=>s.day === TOD_DAY && !s.flags["tod_attended"] && !s.flags["tod_skipped"] },
  // Club-Fair-Ersatz: Tag 3 auf dem Quad (Sammy und Fiona stehen dort außerdem als Figuren)
  { id: "pp_sf_shadow", scene: "sf_shadow", day: 3, from: "14:30", to: "16:30",
    when: (s)=>s.location === "quad" && !!s.flags["met_sammy"] && !!s.flags["met_fiona"] && !(s.vars["sf_stage"]||0) }
);

// „Go to bed“ in Bungalow 7 an Rowans Bett (ROWAN_BED in 05-helpers.js: Fensterbett oder Wandbett), abends und nachts ab Tag 2
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const st = (typeof S !== "undefined") ? S : null;
    if (!st || st.day < 2 || !(st.minutes >= 1260 || st.minutes < 330)) return [];
    const p = ROWAN_BED_SPOT(st);
    return [{ id: "commons_room:bed", label: "Go to bed", map: "commons__6", tx: p[0], ty: p[1], lid: "commons_room", action: { id: "bed", scene: "go_to_bed" } }];
  });
}

// Schlafen: Tageswechsel (die alte Fassung in 14-14-day1-commons.js, die Tag 1 mit gameOver beendete, ist entfernt).
scene("sleep", {
  background: "commons_room",   // Bungalow 7 (dayEnd schickt von überall hierher)
  steps: [
    // Truth or Dare ist Pflicht: an Tag 3 vor 21:45 schläft Rowan nicht ein, sondern döst bis zum Abend; dann die Nacht
    // (tod_night_hook ruft am Ende selbst sleep, deshalb danach end).
    { when: (s)=>s.day === TOD_DAY && !s.flags["tod_attended"] && s.minutes >= 330 && s.minutes < 1305, jump: "tod_guard" },
    { jump: "night" },
    { label: "tod_guard" },
    { when: (s)=>!s.flags["tod_invited"], scene: "tod_invite_found" },
    { text: "You lie down, but sleep will not come. Fiona's black-edged card sits on the windowsill and watches you. In the end you doze, on top of the blanket, until the light outside has gone." },
    { run: (s)=>{ s.minutes = 1305; } },
    { scene: "tod_night_hook" },
    { end: true },
    { label: "night" },
    // Aufwach-Tag festhalten (vars.sleep_wake): vor Mitternacht eingeschlafen → nächster Tag, nach Mitternacht → derselbe Kalendertag.
    // So zählt nichts doppelt, wenn bedtime (45b) noch Minuten über Mitternacht schiebt oder die Spuknacht (60) die Uhr auf 02:50 stellt.
    { run: (s)=>{ s.vars["sleep_wake"] = s.minutes >= 720 ? s.day + 1 : s.day; } },
    // Heimweg, Nathan/Baylee, Rückblick, Licht aus (geschlossenes Modul 45b-bedtime.js); nicht in der ersten Nacht (first_night)
    { when: (s)=>!!s.flags["pp_day2_note"], scene: "bedtime" },
    { fx: "fadeout", ms: 700 },
    // erste Nacht (auch wenn first_night über Mitternacht läuft und s.day schon 2 ist): pp_day2_note fehlt noch
    { when: (s)=>!s.flags["pp_day2_note"], text: "You sleep. Somewhere on the island a bell rings. Somewhere on the row, a chainsaw, friendly, goes on." },
    { when: (s)=>!!s.flags["pp_day2_note"] && s.day >= 2 && s.day % 3 === 0, show: "nathan" },
    { when: (s)=>!!s.flags["pp_day2_note"] && s.day >= 2 && s.day % 3 === 0, text: "You sleep. Across the room Nathan snores, a friendly chainsaw at a great distance." },
    Object.assign(LEARN("nathan_2"), { when: (s)=>!!s.flags["pp_day2_note"] && s.day >= 2 && s.day % 3 === 0 }),
    { when: (s)=>!!s.flags["pp_day2_note"] && s.day >= 2 && s.day % 3 === 1, text: "You sleep. All night long the surf breathes under the stilts." },
    { when: (s)=>!!s.flags["pp_day2_note"] && s.day >= 2 && s.day % 3 === 2, text: "You sleep. Once, somewhere on the row, a door bangs; then there is nothing but the sea." },
    // Die erste Spuknacht (Hook-Up Haunting, Nacht von Tag 2 auf 3): geschlossenes Modul 60-hookup-haunting.js
    { when: (s)=>!!(STORY.haunting && STORY.haunting.due(s)), scene: "haunt_light" },
    // Morgen: der festgehaltene Aufwach-Tag. Früh wach, wenn ein Modul es verlangt (STORY.earlyWake, z. B. Sunny-Route) oder Teobalt am Strand ist.
    { run: (s)=>{ if (s.vars["sleep_wake"]) s.day = s.vars["sleep_wake"]; delete s.vars["sleep_wake"]; const e = earlyWake(s); s.minutes = e != null ? e : tfMorning(s) ? 390 : 420; if (STORY.bedtime) STORY.bedtime.wake(s); } },
    { goto: "commons_room", travel: 0 },
    // Tageswechsel als eigene Überblendung (_tail.html daybreak): Titelkarte „DAY N · Wochentag“, Nacht → Dämmerung → Morgen im Raster
    { fx: "daybreak" },
    { when: (s)=>!s.flags["pp_day2_note"], jump: "first" },
    { when: (s)=>s.minutes < 390, jump: "dawn" },
    { when: (s)=>!!tfMorning(s), text: "Awake before seven, for no reason you can name. Through the shutters the cove is gray and glassy, and very nearly empty." },
    { when: (s)=>s.day === 3, say: "nathan", text: "\"Rowan! CLASSES! First bell's at twenty to nine, they hand the timetables out on the Quad! I've been up since six! I've been dressed since five past six!\"" },
    { when: (s)=>s.day === 3, text: "Somebody has pushed a flyer under the door in the night: CLUB FAIR — THE QUAD — THIS AFTERNOON, HALF PAST TWO TILL HALF PAST FOUR · DEMONSTRATIONS ON THE FOUNTAIN STEPS AT HALF PAST THREE. Nathan has circled it twice." },
    { when: (s)=>s.day === TOD_DAY && !s.flags["tod_invited"], say: "baylee", text: "\"Porch chair's broke.\" From the doorway, already dressed. \"Fixing it. Out front.\"" },
    Object.assign(LEARN("baylee_2"), { when: (s)=>s.day === TOD_DAY && !s.flags["tod_invited"] }),
    { when: (s)=>s.day === 5, say: "nathan", text: "\"BONFIRE TONIGHT! Down at the cove, our cove! Wood at six, they light it at quarter to seven, and every dorm comes down! Every dorm, Rowan!\"" },
    { when: (s)=>s.day === 6, say: "nathan", text: "\"Town day! The carts go from the main gate on the hour, nine till twelve, and you sign out at the lodge. Last one back from Main Street is half past nine. Night Market at six! Lanterns!\"" },
    { when: (s)=>s.day === 7, say: "baylee", text: "\"Beach. Two o'clock.\" From the doorway, a towel already over one shoulder. A pause. \"Volleyball.\"" },
    { when: (s)=>s.day === 12, say: "nathan", text: "\"Rowan! The board! It does its big clatter at quarter to eight, and I beat a second-year yesterday, a real one! Go and watch me move, I can't look!\"" },
    Object.assign(LEARN("nathan_x_cant_look"), { when: (s)=>s.day === 12 }),
    { when: (s)=>!tfMorning(s) && !DAYNOTE(s) && s.day % 3 === 0, text: "Morning. The fan ticks on every fourth turn. Nathan is already up and singing somewhere outside; Baylee's bed is made, as if nobody had slept in it." },
    Object.assign(LEARN("baylee_1"), { when: (s)=>!tfMorning(s) && !DAYNOTE(s) && s.day % 3 === 0 }),
    { when: (s)=>!tfMorning(s) && !DAYNOTE(s) && s.day % 3 === 1, text: "You wake to surf and gulls. Baylee has left a mug of coffee on your trunk. With Baylee, that is never an accident." },
    Object.assign(LEARN("baylee_x_leaves_coffee"), { when: (s)=>!tfMorning(s) && !DAYNOTE(s) && s.day % 3 === 1 }),
    { when: (s)=>!tfMorning(s) && !DAYNOTE(s) && s.day % 3 === 2, show: "nathan" },
    { when: (s)=>!tfMorning(s) && !DAYNOTE(s) && s.day % 3 === 2, text: "Gray light through the teal shutters, then gold. Nathan sleeps flat on his back with both arms out, like a starfish that has won something." },
    { label: "dawn" },
    { when: (s)=>!!(STORY.haunting && STORY.haunting.morning(s)), scene: "haunt_morning" },
    // Post von zu Hause (96-mail.js): Pakete würfeln, Dees Briefe einplanen; Zettel unter der Tür, wenn Post bei Cati wartet
    { run: (s)=>{ if (STORY.post && STORY.post.roll) STORY.post.roll(s); } },
    { when: (s)=>!!(s.post && s.post.note), text: (s)=>s.post.note },
    // Wetter (weather.js): ein Satz, wenn der Morgen anders ist als der gewohnte Sonnenschein
    { when: (s)=>typeof STORY.weather === 'object' && !!STORY.weather.wake(s), text: (s)=>STORY.weather.wake(s) },
    { end: true },
    { label: "first" },
    { scene: "day2_morning" }
  ]
});

// Der erste Morgen (day2_morning) mit Pflicht-Frühstück und gemeinsamem Gang zum Quad: 46-day2-breakfast.js

scene("go_to_bed", {
  steps: [
    // „Schuhe aus, hinlegen“ sagt jetzt bedtime (45b-bedtime.js) am Ende
    { scene: "sleep" }
  ]
});

// Abendessen der Commons (Bungalow 1), ab Tag 2: Rahmen für freya_open / freya_public aus 41-freya-evenings.js
scene("commons_supper", {
  background: "commons_kitchen",
  steps: [
    { when: (s)=>(s.vars["supper_day"]||0) === s.day, jump: "again" },
    { run: (s)=>{ s.vars["supper_day"] = s.day; s.vars["supper_mark"] = (s.flags["freya_open_secret"] ? 1 : 0) + (s.flags["freya_public_done"] ? 2 : 0); } },
    // Mama sagt den nächsten Tag an (Zeiten aus dem Bibel-Kalender: classes_begin, club_fair, bonfire_mixer, beach_day_1)
    { when: (s)=>s.day === 2, say: "odalys", text: "\"Tomorrow, classes! The bell goes at twenty to nine, and your timetables are on the Quad. In the afternoon the club fair, round the fountain from half past two, and every one of you joins one thing. One. I don't care what.\"" },
    { when: (s)=>s.day === 4, say: "odalys", text: "\"Tomorrow is Friday, so tomorrow is the bonfire, down at our cove. Wood at six, the fire at quarter to seven, and the other dorms come to us. Our cove, our fire. Everybody carries one log.\"" },
    { when: (s)=>s.day === 6, say: "odalys", text: "\"Tomorrow, the beach, at two. The swimmers and the Commons ask the whole school, and the lifeguard is there till five. Hats! I am not nursing eighteen lobsters.\"" },
    { when: (s)=>s.day >= 4, scene: "freya_open" },
    { when: (s)=>s.day >= 3 && !(s.flags["freya_open_secret"] && !(s.vars["supper_mark"] & 1)), scene: "freya_public" },
    { when: (s)=>((s.flags["freya_open_secret"] ? 1 : 0) + (s.flags["freya_public_done"] ? 2 : 0)) === s.vars["supper_mark"], jump: "plain" },
    { time: 45 },
    { end: true },
    { label: "plain" },
    { when: (s)=>s.day % 3 === 0, show: ["baylee", "nathan"] },
    { when: (s)=>s.day % 3 === 0, text: "Supper at Mama's long table: one pot, a great many elbows, boleros through the static. Nathan tells the whole bench about his day at once. Baylee has seconds, and then thirds." },
    Object.assign(LEARN("nathan_1"), { when: (s)=>s.day % 3 === 0 }),
    { when: (s)=>s.day % 3 === 1, show: "hedda" },
    { when: (s)=>s.day % 3 === 1, text: "Supper in bungalow 1. Mama Odalys ladles without looking and never misses a bowl. Hedda demands to know what is in the stew. Nobody finds out; it is very good anyway." },
    Object.assign(LEARN("hedda_2"), { when: (s)=>s.day % 3 === 1 }),
    { when: (s)=>s.day % 3 === 2, text: "Supper: rice, beans, fried plantain and the radio. Somebody knocks a jug of water down the bench, and Mama Odalys mops it up without once breaking off her humming." },
    Object.assign(LEARN("odalys_4"), { when: (s)=>s.day % 3 === 2 }),
    { time: 45 },
    { end: true },
    { label: "again" },
    { say: "odalys", text: "\"You have eaten, mijo. I counted.\" She points the spoon at the door. \"Go and sit on a step somewhere. It is a good evening for it.\"" },
    LEARN("odalys_habit", "odalys_2", "odalys_3"),
  ]
});

// Einstiege mit Vorlauf
scene("tod_invite_hook", {
  steps: [
    { run: (s)=>{ s.vars["tod_day"] = TOD_DAY; } },
    { scene: "tod_invite" }
  ]
});
// Truth or Dare endet „Bungalow 7 is dark“: danach gleich schlafen (wer absagt, schläft schon in tod_night)
scene("tod_night_hook", {
  steps: [
    { when: (s)=>!s.flags["tod_invited"], scene: "tod_invite_found" },
    { when: (s)=>COMMONS.indexOf(s.location) < 0, text: "A quarter to ten. Fiona's black-edged card is still in your pocket, and it has begun to feel heavier. You head back down to the Commons." },
    { scene: "tod_night" },
    { when: (s)=>!!s.flags["tod_attended"], scene: "sleep" }
  ]
});
scene("sf_defend_hook", {
  steps: [
    // Das Ladder Board hat „vor fünf Minuten“ seinen Morgenlauf (07:45) beendet: frühestens 07:45
    { run: (s)=>{ if (s.minutes < 465) s.minutes = 465; } },
    { scene: "sf_defend" }
  ]
});
