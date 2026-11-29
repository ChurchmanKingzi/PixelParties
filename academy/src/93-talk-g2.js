<script>/* 93-talk-g2.js */
// GESPRÄCHSSTUFEN, Gruppe 2 (Rahmen: 06-talk.js, 99-talk-route.js): Nathan, Baylee, Ed, Tomi, Viktor, Sammy, Tobias, Dmitri, Freddie.
//   Szenen talk_<id>_<stufe> für post_placement, evening1, day2, classes, club_fair, bonfire, town, beach, week2 und tod (alle neun:
//   die Stufe tod gilt für jede Figur, sobald Rowan bei Fionas Truth or Dare war; ohne eigene Szene fiele sie auf week2 zurück).
//   Im Kreis von Truth or Dare saßen aus dieser Gruppe nur Sammy und Tobias (42-truth-or-dare.js); Baylee brachte Branden zum Tower.
//   Erneutes Ansprechen in derselben Stufe: Flag talk_<id>_<stufe>_seen, dann nur eine kurze andere Zeile.
// Placement-Ergebnisse (fest, passend zu 47-placement-afternoon.js und 14-14-day1-commons.js):
//   (Schweizer System über alle Wohnheime, vollständige Tabelle im Kopf von 47-placement-afternoon.js / PL_TABLE in 05-helpers.js)
//   Nathan 2–1 (Runde 3 gegen Bell verloren; gegen Rowan: 2–1 bzw. 3–0) · Baylee 2–1 (Runde 3 gegen „a girl with a book“: Helical,
//   oder Nordlicht, wenn Leona gegen Rowan spielt; gegen Rowan 2–1 bzw. 3–0) · Ed 1–2 · Tomi 0–3 (geliehenes Deck, spielt sonst nie) · Tobias 2–1 · Dmitri 1–2 (gegen Rowan in Runde 3: 1–2
//   bzw. 2–1) · Viktor zählt nicht mit · Sammy: Runde 1 gegen Fiona verloren (sonst nicht beziffert) · Freddie (Tower) 1–2.
// Plätze (SPOTS unten, über STORY.talkAt): Tag 1 nach den Placements und abends neue Plätze (Nathan und Baylee bleiben bis 18:00 in
//   Bungalow 7, dort stehen sie schon über 00-world.js); ab Tag 2 Lücken im Tagesplan von 91-ambient.js gefüllt und Ereignisse:
//   Club Fair (Tag 3, 14:30–17:00, Quad), Bonfire Mixer (Tag 5, 19:00–22:15, Bonfire Pit), Stadtsamstag (Tag 6, 10:00–18:00 Port
//   Mulligan, 18:30–21:30 Night Market), Beach Day (Tag 7, 14:00–17:00, Driftwood Cove). Je Figur gilt die erste passende Zeile.
//   Jeder Platz weicht, solange dieselbe Figur anderswo als Figur einer Geschichtsszene steht (Stränge 41–44, 90-people.js),
//   wenn sie Rowan folgt (follow_<id>) und am Truth-or-Dare-Abend ab 21:30.
// Neue Flags: talk_<id>_<stufe>_seen; talk_ed_buddy (Rowan geht mit Ed, „daylight only“), talk_ed_expedition_yes (kommt mit zur
//   Blowhole, Tag 10), talk_tomi_haggle (Tomi handelt künftig für Rowan), talk_dmitri_astronomy (Astronomie-Club unterschrieben),
//   talk_dmitri_playtest (nachts um drei Karten testen), talk_freddie_swim_deal (Insel-Umrundung, „two days and sandwiches“);
//   Viktors erfundene Fälle: viktor_case_ashbeck (Club Fair), viktor_case_glasshollow (Bonfire), viktor_case_quillan (Night Market),
//   viktor_case_marrow (Beach Day). Gesetzt wird außerdem tobias_said_saltgate (wie in 38-rows.js), wenn er Saltgate nennt.
(function(world,scene){
const W = STORY.world, L = W.locations, EPOCH = STORY.epoch, DAYS = STORY.days || { todTonight: () => false };

// ── Kurzformen ──
const SAY = (id, text, o) => Object.assign({ say: id, text }, o || {});
const ME = (t) => ({ say: "rowan", text: t });
const NAR = (t, o) => Object.assign({ text: t }, o || {});
// OPT(text, [steps]) oder OPT(text, { when, steps, … }); eine gesprochene Option (in Anführungszeichen) wiederholt Rowan
const OPT = (t, a, o) => { const x = (a && !Array.isArray(a)) ? a : Object.assign({}, o || {}, { steps: a });
  return Object.assign({}, x, { text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(x.steps || []) }); };
const F = (k) => (s) => !!s.flags[k], NF = (k) => (s) => !s.flags[k];
const UN = (id) => (s) => !s.flags["met_" + id];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const D = (...d) => (s) => d.indexOf(s.day) >= 0, FROM = (d) => (s) => s.day >= d;
const T = (a, b) => (s) => s.minutes >= a && s.minutes < b;          // Minuten seit Mitternacht
const EP = (...e) => (s) => e.indexOf(EPOCH(s)) >= 0;
const WON = (k) => (s) => (s.duels || {})[k] === "won";
const R2 = (id) => (s) => s.vars["placement_r2"] === id, R3 = (id) => (s) => s.vars["placement_r3"] === id;
const WINS = (s) => PLACEMENT(s).wins;
const SUPPED = F("supper_done");
const COINS_OK = (n) => (s) => (s.coins || 0) >= n;
// Bezeichnungen, solange Rowan den Namen nicht kennt (wie DATA.alias bzw. 47-placement-afternoon.js)
const AL = Object.assign({ nathan: "Spiky-haired boy", baylee: "Very tall boy in a straw hat", ed: "Boy in a battered hat", tomi: "Boy in a yellow bandana",
  freddie: "Girl with goggles on her head", viktor: "Man with a compass", sammy: "Boy in a long black coat", tobias: "Boy with a broken nose",
  dmitri: "Boy under a blanket" }, {});
for (const k of Object.keys(AL)) if (typeof DATA !== "undefined" && DATA.alias && DATA.alias[k]) AL[k] = DATA.alias[k];
const SAYA = (id, text) => ({ say: id, text, alias: AL[id], when: UN(id) });   // Vorstellung, nur solange unbekannt
// Phasen innerhalb einer Stufe
const FAIR_ON = AND(D(3), T(870, 1020));                     // Club Fair läuft (Tag 3, 14:30–17:00)
const BONF_ON = AND(D(5), T(1140, 1335));                    // Bonfire Mixer läuft (Tag 5, 19:00–22:15)
const MARKET_ON = AND(D(6), T(1110, 1290));                  // Night Market (Tag 6, 18:30–21:30)
const BEACH_ON = AND(D(7), T(840, 1020));                    // Beach Day (Tag 7, 14:00–17:00)
// Volleyball am Beach Day (entschieden in talk_inya_beach, 93-talk-g1.js): gewonnen nur mit beach_vb_won; vor 15:00 ohne Ergebnis läuft es noch
const VB_WON2 = (s) => !!s.flags.beach_vb_won, VB_PENDING = (s) => s.day === 7 && s.minutes < 900 && !s.flags.beach_vb_won && !s.flags.beach_vb_lost;
const EXPED_DONE = (s) => s.day > 10 || (s.day === 10 && s.minutes >= 1005);   // Eds Blowhole-Expedition (Tag 10, 15:00–16:45)

// Eine Gesprächsszene je Figur und Stufe: beim zweiten Mal nur die kurzen Zeilen aus again
function TALK(id, ep, main, again) {
  const seen = "talk_" + id + "_" + ep + "_seen";
  scene("talk_" + id + "_" + ep, { steps: [
    { when: F(seen), jump: "again" },
    ...main,
    { flag: seen }, { time: 4 }, { end: true },
    { label: "again" }, ...again, { time: 1 }
  ] });
}

// ══════════ Nathan (Bungalow 7) ══════════
// Bilanz: 2–1 (Runde 3 gegen Bell), gegen Rowan in Runde 3: 2–1 bzw. 3–0. Rang laut Kalender „about 120“.
const N_DERBY = R3("nathan"), N_LOST_ROWAN = AND(R3("nathan"), WON("placement_r3")), N_BEAT_ROWAN = AND(R3("nathan"), NOT(WON("placement_r3")));
const N_RANK = (s) => N_BEAT_ROWAN(s) ? 110 : (s.vars["ladder"] === 120 ? 121 : 120);

TALK("nathan", "post_placement", [
  NAR(`Nathan has taken the base apart and rebuilt it as a scoreboard: rows of socks across the floor of bungalow 7, one sock per name, in an order nobody else could follow.`),
  SAY("nathan", `"YOU BEAT ME! In the derby! I'm two and one and the one is YOU, so it doesn't count, it's a family loss!"`, { when: N_LOST_ROWAN }),
  Object.assign(LEARN("nathan_x_placement"), { when: N_LOST_ROWAN }),
  SAY("nathan", `"THREE AND OH! Me! I beat my own ROOMMATE! I've already written to my mom! I haven't, I can't find a stamp, but in my HEAD!"`, { when: N_BEAT_ROWAN }),
  Object.assign(LEARN("nathan_x_placement"), { when: N_BEAT_ROWAN }),
  SAY("nathan", `"Two and one! Bell got me in the last one. She played like she was mad at the cards personally. I've never been so scared of a bunny clip."`, { when: NOT(N_DERBY) }),
  Object.assign(LEARN("nathan_x_placement"), { when: NOT(N_DERBY) }),
  SAY("nathan", (s) => [
    `"And you went oh and three, but you got a RARE out of it! I got a pack. A pack's just paper till you open it. A rare's a rare!"`,
    `"And you got one! One's not none! My brother went none at his first tournament and he still tells people he 'competed'."`,
    `"And you're two and one too! We're the same! We're TWINS! Except you're good at it on purpose."`,
    `"And YOU went three and oh! My roommate! I'm going to be unbearable about it. More than usual. Baylee's already said 'yup' about it twice."`][WINS(s)]),
    TELL("nathan", "rowan_x_placement_record"),
  { choice: [
    OPT(`"Which sock is me?"`, [
      SAY("nathan", `"That one. The clean one. Baylee said that was 'about right'. I don't know what he meant. I think it was nice?"`) ]),
    OPT(`"Well played today, Nathan."`, [
      SAY("nathan", `"…Yeah?" For a second he is very quiet. Then, all at once: "Say it again at supper. Loudly. So the whole row hears."`),
      AFF("nathan", 1, "Said well played") ]),
    OPT(`"Supper's at six, right?"`, [
      SAY("nathan", `"Six! I've been ready since FOUR. Mama says there's plantain and I don't know what that is and I'm going to eat all of it."`), LEARN("nathan_like_2") ])
  ] }
], [
  SAY("nathan", `"Don't step on the ladder! That's Rana! …That's a sock. But it's Rana!"`)
]);

TALK("nathan", "evening1", [
  { when: SUPPED, jump: "after" },
  SAY("nathan", `"Rowan! Smell that? That's MAMA. That's supper. Come on, come on, before Ed eats the table!"`),
  { jump: "end" },
  { label: "after" },
  NAR(`Nathan is sitting on the top step of bungalow 7 with his knees under his chin, which for Nathan counts as being still.`),
  SAY("nathan", (s) => s.flags["row_knows_handle"]
    ? `"Best_Tarleinn. BEST_TARLEINN. I've been sleeping next to a FAMOUS for half a day and nobody told me. Well. You told me. At supper. In front of everyone."`
    : s.flags["told_row_laundromat"]
      ? `"'I fold sheets.' That was the best one! Mama nearly cried! I said I SNORE, Rowan. That's what I had. That was my one true thing."`
      : `"'Happy to be here.' That's a good one. I said I snore. That was my one TRUE thing, and Hedda wrote it down."`),
      Object.assign(TELL("nathan", "rowan_x_online_handle"), { when: (s) => !!s.flags["row_knows_handle"] }),
      Object.assign(TELL("nathan", "rowan_x_aunt_dee"), { when: (s) => !!s.flags["told_row_laundromat"] }),
      Object.assign(LEARN("nathan_2"), { when: (s) => !s.flags["row_knows_handle"] }),
  SAY("nathan", `"Tell the spoon. Who tells a SPOON? …I'm going to tell the spoon. I'm going to tell it everything."`),
  { choice: [
    OPT(`"What would you tell it?"`, [
      SAY("nathan", `"That my roommate's all right." He says it to the sea, at about half his usual volume. "Don't tell the spoon I told you first."`),
      AFF("nathan", 1, "Asked what he'd tell the spoon") ]),
    OPT(`"Viktor really did smell of mountain."`, [
      SAY("nathan", `"He SMELLED OF MOUNTAIN! Mama said it and she was RIGHT! Wet dog and pencils. That's a mountain. I know that now. Forever."`) ])
  ] },
  { label: "end" }
], [
  SAY("nathan", `"Bed soon! I'm not tired! I'm VERY tired!"`)
]);

TALK("nathan", "day2", [
  SAY("nathan", (s) => `"I'm on the BOARD! Number ${N_RANK(s)}! There are people BELOW me, Rowan! Real people, with real jackets!"`),
  SAY("nathan", (s) => { const v = s.vars["ladder"] || 0, n = N_RANK(s);
    if (!v) return `"Go and look at yours! No, don't, I'll look for you. I'll tell you with my face."`;
    return v < n ? `"And you're above me, at ${v}, which is GREAT, because now I know exactly who to beat."`
      : `"And you're down at ${v}, which makes me technically your senior. I won't make it weird. I'll make it a bit weird."`; }),
  SAY("nathan", `"And Lilia Mann's at number one with a GAP under her. Like nobody's allowed to stand next to her. Has anybody actually SEEN her?"`, { when: (s) => s.minutes < 600 }),
  Object.assign(TELL("nathan", "rowan_x_placement_record"), { when: (s) => !!s.vars["ladder"] }),
  SAY("nathan", `"And there's a CHAIR in the Lecture Hall with her name on it. Lilia Mann's chair. 'The captain apologizes. She is training.' A CHAIR, Rowan."`, { when: (s) => s.minutes >= 600 }),
  { choice: [
    OPT(`"She's real, Nathan."`, [
      SAY("nathan", `"That's what they WANT you to think." He writes it down anyway. "Evidence, page twelve. 'Rowan says real.' I'll allow it."`),
      LEARN("nathan_6"),
      NOTE("nathan", "Has started a page in his evidence notebook on whether Lilia Mann, the ladder's number one, actually exists.") ]),
    OPT(`"Maybe she's just very good at being somewhere else."`, [
      SAY("nathan", `"…That's a superpower. That's a REAL superpower. Write that down. No. I'll write it down."`) ])
  ] }
], [
  SAY("nathan", (s) => `"Number ${N_RANK(s)}! I keep going back to look! It's still there!"`)
]);

TALK("nathan", "classes", [
  SAY("nathan", `"Lore and History! Professor Ashdown said 'the island keeps its own counsel.' I wrote it down. I don't know what it means. I wrote it down twice."`, { when: D(3) }),
  SAY("nathan", `"Last class of the week! I've survived a WEEK, Rowan. Nearly. Practically. Friday counts as the weekend if you squint."`, { when: NOT(D(3)) }),
  SAY("nathan", `"And Coach Delgado made us line up by HEIGHT. Baylee was the end of the line. Baylee's the end of every line. He's the end of the HORIZON."`),
  { choice: [
    OPT(`"Want to go over the notes together?"`, [
      SAY("nathan", `"…Yeah?" Quick, and then louder, as if he had been caught at something: "I mean, YOUR notes. Mine are mostly a crab. It's a good crab."`),
      LEARN("nathan_x_crab_notes"),
      AFF("nathan", 2, "Offered to study together"),
      NOTE("nathan", "His class notes are mostly drawings. Lit up when you offered to go over the notes together.") ]),
    OPT(`"What did Ashdown mean, do you think?"`, [
      SAY("nathan", `"ALIENS. Obviously. Or bigfoot. She was looking right at the jungle when she said it."`), LEARN("nathan_6") ])
  ] }
], [
  SAY("nathan", `"If anyone asks, I was paying attention. I WAS. Mostly to the crab."`)
]);

TALK("nathan", "club_fair", [
  SAY("nathan", `"There's no TABLE for the Battle Team! I walked round the whole Quad TWICE! I asked the guy with the eyebrow scar and he said she's 'at work'! How do you join a thing with no table? You can't even sign it wrong!"`, { when: FAIR_ON }),
  SAY("nathan", `"So I signed astronomy. They've got a telescope. You know what you see through a telescope, Rowan? EVIDENCE."`, { when: FAIR_ON }),
  Object.assign(LEARN("nathan_x_clubs"), { when: FAIR_ON }),
  SAY("nathan", `"I joined the astronomy club! You know what you see through a telescope? EVIDENCE."`, { when: NOT(FAIR_ON) }),
  Object.assign(LEARN("nathan_x_clubs"), { when: NOT(FAIR_ON) }),
  SAY("nathan", `"The Battle Team hasn't got a sheet. Willas says the captain picks people herself. So I'm going to be very, VERY visible."`, { when: NOT(FAIR_ON) }),
  Object.assign(LEARN("lilia_x_no_tryouts"), { when: NOT(FAIR_ON) }),
  { choice: [
    OPT(`"What else did you sign?"`, [
      SAY("nathan", `"The swim squad, by accident. I was signing everything to practice my signature. The lifeguard says I'm 'in'. I can't swim. I'm in."`), LEARN("nathan_x_clubs") ]),
    OPT(`"Evidence of what?"`, [
      SAY("nathan", `"Of what's UP there, Rowan." He points straight up, at a perfectly ordinary gull. "That, for a start."`),
      LEARN("nathan_6"),
      NOTE("nathan", "Believes in aliens, and has joined the astronomy club to collect evidence.") ])
  ] }
], [
  SAY("nathan", `"Astronomy meets on clear Wednesdays! I'm going to pray for weather! Is that allowed?"`)
]);

TALK("nathan", "bonfire", [
  SAY("nathan", `"ROWAN! FIRE! Actual fire! I lost on the plank twice and I'm demanding a third rematch, which is a re-rematch-match!"`, { when: BONF_ON }),
  SAY("nathan", `"And Mama's got a shell, and whoever holds it tells a true story and NOBODY interrupts. Nobody. Not even me. I don't know if I'll survive it."`, { when: BONF_ON }),
  SAY("nathan", `"My voice is gone. I'm whispering. THIS is me whispering."`, { when: NOT(BONF_ON) }),
  NAR(`It is not.`, { when: NOT(BONF_ON) }),
  SAY("nathan", `"Did you hear my shell story? About my brothers and the canoe? It went on a bit. Mama had to take the shell off me."`, { when: NOT(BONF_ON) }),
  Object.assign(LEARN("nathan_x_shell_story", "nathan_3"), { when: NOT(BONF_ON) }),
  { choice: [
    OPT(`"Tell me the canoe story."`, [
      SAY("nathan", `"Okay, so there's four of us and one canoe and a lake, and — no. NO. It's a shell story. You need a shell. I'll find you a shell."`),
      LEARN("nathan_3"),
      AFF("nathan", 1, "Wanted the canoe story") ]),
    OPT(`"How much do you owe Tomi now?"`, [
      SAY("nathan", `"Owe is a strong word! Tomi says six. I say a rematch. We've agreed to disagree, loudly, which is how I agree with everybody."`),
      LEARN("nathan_4"),
      NOTE("nathan", "Owes Tomi's betting pool and keeps betting on himself.") ])
  ] }
], [
  SAY("nathan", `"Rematch! Tomorrow! Somebody bring the plank!"`)
]);

TALK("nathan", "town", [
  SAY("nathan", `"PORT MULLIGAN! A real town! With a rope shop, and a man who sold me a genuine alien tooth for three credits!"`, { when: D(6) }),
  Object.assign(LEARN("nathan_x_alien_tooth"), { when: D(6) }),
  SAY("nathan", `"I bought a genuine alien tooth in town yesterday. Three credits. Tomi says it's a shark's. Tomi's never even SEEN a shark."`, { when: NOT(D(6)) }),
  Object.assign(LEARN("nathan_x_alien_tooth"), { when: NOT(D(6)) }),
  NAR(`He holds up a small, gray, very obviously fish-related tooth.`),
  SAY("nathan", `"Look at it. LOOK at it. Does that look like it came from this planet? …Don't answer. Your face answered."`),
  { choice: [
    OPT(`"It's a shark's tooth, Nathan."`, [
      SAY("nathan", `"That's exactly what a shark would say."`) ]),
    OPT(`"Put it in the evidence notebook."`, [
      SAY("nathan", `"Page FOURTEEN!" He tapes it in and draws an arrow to it with a pencil the size of his thumb. "There. Science."`),
      AFF("nathan", 1, "Took the tooth seriously") ])
  ] }
], [
  SAY("nathan", `"Alien tooth! Still got it! It's in my sock drawer! I haven't GOT a sock drawer!"`)
]);

TALK("nathan", "beach", [
  SAY("nathan", `"Volleyball! I've done a cannonball between every point! I landed one on somebody's playmat! It was a Rare Hall playmat, so it's fine!"`, { when: BEACH_ON }),
  Object.assign(LEARN("nathan_x_cannonball"), { when: BEACH_ON }),
  SAY("nathan", `"And Baylee's going red. Like, minute by minute. You can WATCH it. I've been timing it."`, { when: BEACH_ON }),
  Object.assign(LEARN("baylee_x_sunburn"), { when: BEACH_ON }),
  SAY("nathan", `"Best day! Except Baylee. Baylee's the color of a fire truck. Don't say anything. I said something. He said 'yup'."`, { when: NOT(BEACH_ON) }),
  Object.assign(LEARN("baylee_x_sunburn"), { when: NOT(BEACH_ON) }),
  SAY("nathan", `"Mama's going to see him at supper and there's going to be a NOISE, Rowan. I want a front-row seat."`, { when: NOT(BEACH_ON) }),
  { choice: [
    OPT(`"Somebody should get him some sunscreen."`, [
      SAY("nathan", `"I TRIED! He said he 'doesn't burn, he goes pink and then he's done.' He's not DONE, Rowan. He's still going."`) ]),
    OPT(`"Did you win the volleyball?"`, [
      SAY("nathan", `"It's not OVER! Inya says it's not over until she says it's over! She hasn't said!"`, { when: VB_PENDING }),
      SAY("nathan", `"We WON! Inya plays like it's for money! It's not for money! I checked with Tomi. It's very much not for money, and he's furious about it."`, { when: AND(NOT(VB_PENDING), VB_WON2) }),
      SAY("nathan", `"We LOST! Inya plays like it's for money! It's not for money! I checked with Tomi. It's very much not for money, and he's furious about it."`, { when: AND(NOT(VB_PENDING), NOT(VB_WON2)) }),
      Object.assign(LEARN("inya_x_volleyball"), { when: NOT(VB_PENDING) }) ])
  ] }
], [
  SAY("nathan", `"I've got sand in places sand shouldn't even KNOW about!"`)
]);

TALK("nathan", "week2", [
  SAY("nathan", `"The SHEET! A real printed one! With my name on it, in INK! Somebody penciled an arrow next to me. It was me. But it's an arrow!"`),
  LEARN("nathan_x_week1"),
  SAY("nathan", `"Also: Baylee talks in his sleep. Did you know? Full sentences. To COWS. By name. I've started writing them down."`),
  LEARN("baylee_8"),
  { choice: [
    OPT(`"Which cow does he talk to most?"`, [
      SAY("nathan", `"There's a Marigold, and a Big Ruth, and one called Professor. Professor comes up a LOT. I think Professor's in trouble."`),
      NOTE("baylee", "Talks to cows in his sleep, in full sentences, according to Nathan.") ]),
    OPT(`"How's the ladder going, honestly?"`, [
      SAY("nathan", `"Honestly? I've won three and lost five. But the three were BIG. And the five were — also big. It's been a big week."`), LEARN("nathan_x_week1") ])
  ] }
], [
  SAY("nathan", `"The arrow's still there! Somebody rubbed it out and I put it back!"`)
]);

TALK("nathan", "tod", [
  SAY("nathan", `"SO? SO?! Truth or dare! What happened? Nobody tells me ANYTHING. Baylee walked a ten-year-old to the Tower and came back and went straight to SLEEP!"`),
  LEARN("baylee_x_walked_branden"),
  TELL("nathan", "rowan_x_at_truth_or_dare"),
  SAY("nathan", `"I wasn't invited. Fine. FINE. Fiona said 'not your kind of evening, Nathan.' She was right. I'd have told everybody everything by breakfast."`),
  LEARN("nathan_x_not_invited_tod"),
  { choice: [
    OPT(`"What happens at the fire stays at the fire."`, [
      SAY("nathan", `"That's so COOL. That's so cool and so annoying." He mimes zipping his mouth shut, then immediately unzips it. "Blink twice if there was kissing."`) ]),
    OPT(`"Sammy fell over a log."`, [
      SAY("nathan", `"HA! Was it on purpose? He'll say it was on purpose."`),
      TELL("nathan", "sammy_x_fell_over_log"),
      SAY("nathan", `"…Don't tell him I laughed. He's all right, Sammy. He holds the door for me and I'm not even near the door."`),
      LEARN("nathan_x_likes_sammy"),
      AFF("nathan", 1, "Gave me something to laugh at") ])
  ] }
], [
  SAY("nathan", `"That was ONE blink. One blink is suspicious, Rowan."`)
]);

// ══════════ Baylee (Bungalow 7) ══════════
// Bilanz: 2–1 (Runde 3 gegen Freya, „girl with a book“), gegen Rowan in Runde 3: 2–1 bzw. 3–0.
const B_DERBY = R3("baylee"), B_LOST_ROWAN = AND(R3("baylee"), WON("placement_r3")), B_BEAT_ROWAN = AND(R3("baylee"), NOT(WON("placement_r3")));

TALK("baylee", "post_placement", [
  NAR(`Baylee is sitting on the edge of the deep-blue bed, unlacing his boots with great care, as if they had done a hard day's work and deserved it.`),
  SAY("baylee", `"Good game." A long pause. "You saw the Trex coming. Most don't."`, { when: B_LOST_ROWAN }),
  SAY("baylee", `"Three and oh." He looks at his hands as if they had done it without him. "…Sorry. Good game."`, { when: B_BEAT_ROWAN }),
  Object.assign(LEARN("baylee_x_placement"), { when: B_BEAT_ROWAN }),
  SAY("baylee", `"Two and one." A pause. "Last one was a girl with a book. Never looked up from it. Beat me anyway."`, { when: NOT(B_DERBY) }),
  Object.assign(LEARN("baylee_x_placement"), { when: NOT(B_DERBY) }),
  { choice: [
    OPT(`"How did the dinosaurs do?"`, [
      SAY("baylee", `"King Trex came down on turn nine." He thinks about it. "Real ones were slower. Card's got the arms wrong, too."`),
      LEARN("baylee_4"),
      SAY("baylee", `"Little arms. Strong, though. People laugh. Shouldn't."`),
      NOTE("baylee", "Knows the real dinosaur behind every Gigantisaur card, and what the card gets wrong (the Trex's arms, for one).") ]),
    OPT(`"Tired?"`, [
      SAY("baylee", `"Been up since half past four." A pause. "Always am."`),
      LEARN("baylee_1"),
      NOTE("baylee", "Gets up at half past four every morning.") ]),
    OPT("Leave him to his boots.")
  ] }
], [
  SAY("baylee", `"Supper at six." He sets the boots side by side, toes level.`)
]);

TALK("baylee", "evening1", [
  { when: SUPPED, jump: "after" },
  SAY("baylee", `"Supper." He nods at the kitchen. "You go first. I duck."`),
  { jump: "end" },
  { label: "after" },
  NAR(`Baylee is leaning on the porch rail of bungalow 7, looking at the sea. He has been looking at it, as far as you can tell, for some time.`),
  SAY("baylee", `"Water's still there." A pause. "Thought it might go somewhere. Nathan says it does. Twice a day."`),
  { choice: [
    OPT(`"First time seeing the ocean?"`, [
      SAY("baylee", `"Yup. From the boat, this morning." A long pause. "Bigger than they say."`),
      LEARN("baylee_5"),
      NOTE("baylee", "Had never seen the ocean before the ferry."),
      AFF("baylee", 1, "Asked about the sea") ]),
    OPT(`"That's the tide."`, [
      SAY("baylee", `"Tide." He tries the word out. "Moon does it, Nathan says. Didn't believe him. Still don't, quite."`) ]),
    OPT("Lean on the rail beside him.", [
      NAR(`You lean on the rail. The surf comes in and goes out. Neither of you says a word, and after a while he nods, once, as if something had been agreed.`),
      LEARN("baylee_like_1"),
      AFF("baylee", 1, "Kept me company") ])
  ] },
  { label: "end" }
], [
  SAY("baylee", `"Night."`)
]);

TALK("baylee", "day2", [
  SAY("baylee", `"Up at half past four. Fixed the third step." A pause. "It wobbled."`),
  LEARN("baylee_1", "baylee_2"),
  SAY("baylee", `"Board's got me on a hundred and something." He shrugs, which on Baylee is a large event. "Fine. Room to climb."`),
  { choice: [
    OPT(`"Thanks for fixing the step."`, [
      SAY("baylee", `"Wasn't me." He looks at the step. He looks away. "Somebody, though."`),
      LEARN("baylee_2"),
      NOTE("baylee", "Fixes things around the Commons without being asked, and won't own up to it."),
      AFF("baylee", 1, "Noticed the step") ]),
    OPT(`"Did you sleep at all?"`, [
      SAY("baylee", `"Some. Nathan snores like a tractor in a barn." A pause. "Nice tractor."`), LEARN("nathan_2") ])
  ] }
], [
  SAY("baylee", `"Yup."`)
]);

TALK("baylee", "classes", [
  SAY("baylee", `"Coach put us in a line by height." A pause. "Short line, from my end."`, { when: D(3) }),
  SAY("baylee", `"Friday." He counts something on his fingers. "Thought school'd be more sitting down."`, { when: NOT(D(3)) }),
  SAY("baylee", `"Card text's small." He holds a card at arm's length, then close. "Read it twice. Every word. Slow. Coach says that's how you don't lose to it."`),
  { choice: [
    OPT(`"Want to read through the Practicum sheet together?"`, [
      NAR(`You go through it with him, line by line. He doesn't hurry, and he doesn't need help, exactly; he just likes having somebody else's finger under the words.`),
      LEARN("baylee_like_2"),
      SAY("baylee", `"…Thanks."`),
      AFF("baylee", 2, "Read it with me"),
      NOTE("baylee", "Reads card text slowly and carefully, every word. Slow, not dim.") ]),
    OPT(`"You're right to read it twice."`, [
      SAY("baylee", `"Dad says measure twice." A pause. "Cut once. Same thing."`) ])
  ] }
], [
  SAY("baylee", `"Second time through. Still says the same."`)
]);

TALK("baylee", "club_fair", [
  SAY("baylee", `"Greenhouse lady's got a stall." He nods at the seedling trays. "Signed. Thursdays."`, { when: FAIR_ON }),
  Object.assign(LEARN("baylee_x_clubs"), { when: FAIR_ON }),
  SAY("baylee", `"Signed the gardening. Thursdays."`, { when: NOT(FAIR_ON) }),
  Object.assign(LEARN("baylee_x_clubs"), { when: NOT(FAIR_ON) }),
  SAY("baylee", `"Lifeguard asked if I swim. Said no." A pause. "She wrote me down anyway."`),
  { choice: [
    OPT(`"You can't swim?"`, [
      SAY("baylee", `"Never needed to. Nearest water was a stock tank." He considers the sea, which is very large. "Might need to now."`),
      LEARN("baylee_5"),
      NOTE("baylee", "Can't swim; the lifeguard put him on the swim squad's list anyway.") ]),
    OPT(`"Sunny will teach you."`, [
      SAY("baylee", `"Said she would." A long pause. "Didn't laugh. That's something."`), LEARN("sunny_x_swim_lessons"), FEEL("baylee", "sunny", 1, "Offered to teach him to swim and didn't laugh") ])
  ] }
], [
  SAY("baylee", `"Thursdays. Greenhouse."`)
]);

TALK("baylee", "bonfire", [
  SAY("baylee", `"Carried wood." He nods at the fire, which is enormous. "Too much. Willas said more."`, { when: BONF_ON }),
  SAY("baylee", `"Mama's got a shell going round. You tell a true thing." A pause. "I told one. About a calf."`, { when: BONF_ON }),
  Object.assign(LEARN("baylee_x_shell_story"), { when: BONF_ON }),
  SAY("baylee", `"Fire's out. Raked the stones back into the ring."`, { when: NOT(BONF_ON) }),
  SAY("baylee", `"Told the shell about a calf." A pause. "Born backwards. Nathan cried."`, { when: NOT(BONF_ON) }),
  Object.assign(LEARN("baylee_x_shell_story"), { when: NOT(BONF_ON) }),
  { choice: [
    OPT(`"Tell me about the calf."`, [
      SAY("baylee", `"Came out backwards in a snowstorm. Dad and me turned her round." A very long pause. "She's fine. Big now."`),
      AFF("baylee", 2, "Asked for my story") ]),
    OPT(`"Nathan cried?"`, [
      SAY("baylee", `"Like a faucet." Something crosses his face that, on a smaller face, would be a grin. "Good heart. Leaks."`) ])
  ] }
], [
  SAY("baylee", `"Ash in my boots."`)
]);

TALK("baylee", "town", [
  SAY("baylee", `"Boats." He is watching the harbor with the face of a man watching a cow do sums. "They float. All of them."`, { when: D(6) }),
  SAY("baylee", `"Went to town." A pause. "Lot of boats. They float."`, { when: NOT(D(6)) }),
  NAR(`There is a row of figures in blue ballpoint on the palm of his left hand.`),
  { choice: [
    OPT(`"What's the number on your hand?"`, [
      SAY("baylee", `"So I don't spend it." He closes the hand. "Works."`),
      LEARN("baylee_6"),
      NOTE("baylee", "Writes the money from his job on the palm of his hand, so that he won't spend it.") ]),
    OPT(`"Did you buy anything?"`, [
      SAY("baylee", `"Rope. Four credits." He looks quietly pleased. "Store wants eleven. Tomi told me."`), LEARN("tomi_1") ])
  ] }
], [
  SAY("baylee", `"Boats."`)
]);

TALK("baylee", "beach", [
  NAR(`Baylee has taken his shirt off for the first time in living memory and is sitting on a towel well up the sand, turning slowly and evenly pink.`, { when: BEACH_ON }),
  SAY("baylee", `"Water to my knees." He nods at the sea. "That's my line."`, { when: BEACH_ON }),
  Object.assign(LEARN("baylee_5"), { when: BEACH_ON }),
  NAR(`From the neck up and the waist up, Baylee is the color of a boiled lobster, and he is standing very still, as if moving might make it worse.`, { when: NOT(BEACH_ON) }),
  Object.assign(LEARN("baylee_x_sunburn"), { when: NOT(BEACH_ON) }),
  SAY("baylee", `"Mama saw." A long pause. "Said a word I didn't know. Then she got the aloe."`, { when: NOT(BEACH_ON) }),
  { choice: [
    OPT(`"That's quite a sunburn, Baylee."`, [
      SAY("baylee", `"Don't burn. Go pink." A pause. "Then I'm done."`),
      LEARN("baylee_x_sunburn"),
      NAR(`He is very clearly not done.`) ]),
    OPT("Get him into the shade.", { when: BEACH_ON, steps: [
      { show: "freddie" },
      NAR(`You drag his towel into the shade of the leaning palm, and he lets you. For a while you both watch Freddie swim out to the rock and back, out and back, like a needle sewing.`),
      LEARN("freddie_x_swims_everywhere"),
      AFF("baylee", 1, "Got me into the shade") ] })
  ] }
], [
  SAY("baylee", `"Pink."`)
]);

TALK("baylee", "week2", [
  SAY("baylee", `"Sheet's up." A pause. "Moved four." He holds up four fingers, in case.`),
  LEARN("baylee_x_week1_rise"),
  SAY("baylee", `"Nathan says I talk in my sleep." A long pause. "To who?"`),
  { choice: [
    OPT(`"Cows, apparently."`, [
      SAY("baylee", `"…Huh." He thinks about that for a long time. "Which ones?"`),
      LEARN("baylee_8"),
      NOTE("baylee", "Talks to cows in his sleep, in full sentences, according to Nathan.") ]),
    OPT(`"Don't worry about it."`, [
      SAY("baylee", `"Not worried." A pause. "Nathan snores. Fair's fair."`), LEARN("nathan_2") ])
  ] }
], [
  SAY("baylee", `"Four up."`)
]);

TALK("baylee", "tod", [
  SAY("baylee", `"Walked the kid up to the Tower." A pause. "Played him cards till nine. He beat me twice."`),
  LEARN("baylee_x_walked_branden"),
  FEEL("baylee", "branden", 1, "Spent the evening playing cards with him"),
  SAY("baylee", `"Didn't let him." A longer pause. "He just did."`),
  SAY("baylee", `"Heard you lot laughing, from the path. Sounded like a good one."`),
  TELL("baylee", "rowan_x_at_truth_or_dare"),
  { choice: [
    OPT(`"Thanks for looking after Branden."`, [
      SAY("baylee", `"Somebody had to." A shrug. "Good kid. Loud. Like Nathan, only shorter."`),
      AFF("baylee", 1, "Thanked me") ]),
    OPT("Nod.", [ NAR(`He nods back. That, it seems, covers it.`) ])
  ] }
], [
  SAY("baylee", `"Kid's got a good deck."`)
]);

// ══════════ Ed (Bungalow 5) ══════════
// Bilanz: 1–2 (Runde 1 gegen Tobias verloren, „watching the bird“). Kennt die Gefahrenorte der Insel, fragt, ob etwas gefährlich ist.
TALK("ed", "post_placement", [
  NAR(`In a little cove beyond the headland, Ed is standing under a leaning palm, holding the end of a rope swing like a man holding a horse. Somebody has carved DON'T into the trunk, quite deep.`),
  SAYA("ed", `"Hey! You're the Wildcard! Ed. Ed Venture, bungalow five. C'mere. Look at this."`),
  MET("ed", "Ed Venture"),
  SAY("ed", `"Won one, lost two, and saw a bird in a dome! Best day ever. And then I found THIS." He gives the rope a tug. "Is it dangerous? Like, properly?"`),
  LEARN("ed_x_placement", "ed_habit"),
  { choice: [
    OPT(`"Don't."`, [
      SAY("ed", `"That's what the TREE says! Okay. Okay. Two votes against."`),
      NAR(`He swings anyway, out over the green water and back, and lands on both feet in the sand.`),
      LEARN("ed_4"),
      SAY("ed", `"Two against is still one for, technically. Mine."`) ]),
    OPT(`"Go on, then. I'll hold your hat."`, [
      SAY("ed", `"Nobody holds the hat." Quite serious, for about a second; then the grin is back. "But you can watch. Watching's nearly as good."`),
      LEARN("ed_1", "ed_dislike_5"),
      NAR(`He swings out over the water, lets go at the top, and comes up laughing, with the hat still on.`),
      AFF("ed", 1, "Egged me on"),
      NOTE("ed", "Never takes off his cowboy hat, and won't let anybody hold it.") ]),
    OPT("Test the rope first.", [
      NAR(`You give it three hard pulls. It holds. The branch above it creaks, thinks about it, and holds as well.`),
      SAY("ed", `"See? Now we KNOW. That's science. You're a scientist, Rowan."`),
      AFF("ed", 1, "Checked the rope for me") ])
  ] }
], [
  SAY("ed", `"You want a go? No? Okay. Next time. There's always a next time!"`)
]);

TALK("ed", "evening1", [
  { when: SUPPED, jump: "after" },
  SAY("ed", `"Supper's soon! Is the food here dangerous? Like, spicy-dangerous? I hope so."`, { alias: AL.ed }),
  { jump: "end" },
  { label: "after" },
  NAR(`Ed is sitting on the steps of bungalow 5 with his eyes shut, tying a bowline, untying it, and tying it again.`),
  LEARN("ed_like_4"),
  SAY("ed", `"Mama won't tell me which bits of the island are forbidden." He beams. "You know what that means? There's a LIST."`),
  LEARN("ed_x_forbidden_list"),
  { choice: [
    OPT(`"Or there's no list and she just doesn't want you dead."`, [
      SAY("ed", `"Same thing! A list of where she doesn't want me dead!" He pats his pocket. "I'm making my own. It's got eleven things on it already."`),
      NOTE("ed", "Asked Mama Odalys at supper which parts of the island are forbidden, and took her refusal as a list to work through.") ]),
    OPT(`"Teach me the knot."`, [
      SAY("ed", `"Bowline. Rabbit comes out of the hole, round the tree, back down the hole." He does it slowly for you, twice. "My dad ties it behind his back."`),
      AFF("ed", 1, "Wanted to learn the knot") ])
  ] },
  { label: "end" }
], [
  SAY("ed", `"Rabbit, tree, hole. Rabbit, tree, hole."`)
]);

TALK("ed", "day2", [
  SAY("ed", `"The board's up! I'm on it! Somewhere near the bottom, where the view's best."`, { when: (s) => s.minutes < 600 }),
  SAY("ed", `"And there's a whole speech at nine about the rules! I'm sitting right at the front. I'm writing down every place they say not to go."`, { when: (s) => s.minutes < 600 }),
  Object.assign(LEARN("ed_x_forbidden_list"), { when: (s) => s.minutes < 600 }),
  SAY("ed", `"'The wild island only in daylight, and never alone.'" He has it word for word. "Never ALONE, Rowan. So all I need is a buddy."`, { when: (s) => s.minutes >= 600 }),
  SAY("ed", `"And Umbra House is CLOSED. Keep off. That's the best sign I've ever heard of, and I haven't even seen it yet."`, { when: (s) => s.minutes >= 600 }),
  Object.assign(LEARN("ed_4"), { when: (s) => s.minutes >= 600 }),
  { choice: [
    OPT(`"Not Umbra House, Ed."`, [
      SAY("ed", `"Not YET Umbra House." He considers you. "Okay. Not Umbra House. For you." He makes a mark in his notebook. It looks a lot like a tick.`),
      NOTE("ed", "Can't hear a warning without wanting to go and look.") ]),
    OPT(`"I'll be your buddy. Daylight only."`, [
      SAY("ed", `"DEAL!" He shakes your hand like a pump handle. "Daylight only. Mostly daylight. Daylight-ish."`),
      AFF("ed", 2, "Said he'd be my buddy"),
      { flag: "talk_ed_buddy" } ])
  ] }
], [
  SAY("ed", `"Still a deal! Daylight-ish!"`)
]);

TALK("ed", "classes", [
  SAY("ed", `"First real class! Professor Ashdown said the ruins are 'outside the syllabus.' OUTSIDE! That's where all the good stuff is!"`, { when: D(3) }),
  Object.assign(LEARN("ed_want"), { when: D(3) }),
  SAY("ed", `"Coach made me run a lap of the dome for being late. I was late because I found a crab. Big one. I put him back."`, { when: NOT(D(3)) }),
  SAY("ed", `"Also there's homework. Probability. I read the first question nine times. Can I look at yours? Not copy. Look."`),
  { choice: [
    OPT(`"You can look. Not copy."`, [
      NAR(`He looks for a very long time, mouthing the numbers.`),
      SAY("ed", `"…Oh. OH. It's the same as dice! Why didn't they just SAY it was dice?"`),
      AFF("ed", 1, "Let me look") ]),
    OPT(`"Do your own homework, Ed."`, [
      SAY("ed", `"Fair!" Not a flicker of offense. "You're right. I'll do it on the roof. I think better higher up."`), LEARN("ed_x_roof_homework") ])
  ] }
], [
  SAY("ed", `"Dice! It was dice the whole time!"`)
]);

TALK("ed", "club_fair", [
  SAY("ed", `"I signed the outdoor club! The guy was still doing the safety talk. I signed DURING the safety talk. I think that's a record."`, { when: FAIR_ON }),
  Object.assign(LEARN("ed_x_clubs"), { when: FAIR_ON }),
  SAY("ed", `"Outdoor club! I'm in! I signed during the safety talk, so I didn't hear the safety talk. I'll get it off Viktor."`, { when: NOT(FAIR_ON) }),
  Object.assign(LEARN("ed_x_clubs"), { when: NOT(FAIR_ON) }),
  SAY("ed", `"Viktor signed too! He said it was only to look at their maps. That's basically joining. That's basically best friends."`),
  LEARN("viktor_x_outdoor_club"),
  { choice: [
    OPT(`"Did you hear any of the safety talk?"`, [
      SAY("ed", `"I heard 'don't'. There was a lot of 'don't'." He thinks. "Viktor listens to everything and says none of it. I'll get it off him."`) ]),
    OPT(`"Does Viktor mind you following him?"`, [
      SAY("ed", `"He told me to stop following him. So now I go ahead of him!" Proud. "He's started carrying two water bottles. I think one's for me."`),
      LEARN("ed_x_ahead_of_viktor", "viktor_dislike_5"),
      FEEL("viktor", "ed", 1, "Carries a second water bottle for him"),
      NOTE("ed", "Viktor told him to stop following him; now Ed goes ahead of him instead."),
      NOTE("viktor", "Has started carrying a second water bottle. Ed thinks it is for him.") ])
  ] }
], [
  SAY("ed", `"Outdoor club! I'm IN! Wherever in is!"`)
]);

TALK("ed", "bonfire", [
  SAY("ed", `"Fiona's doing a ghost story later! A real one, from where she's from! Hollowcliff! Is that a real place? Is it far? Is it dangerous?"`, { when: BONF_ON }),
  Object.assign(LEARN("fiona_x_ghost_story"), { when: BONF_ON }),
  SAY("ed", `"And I've eaten four hot dogs, and Rafa keeps giving me more. I think he thinks I'm the fire."`, { when: BONF_ON }),
  SAY("ed", `"Fiona's ghost story! Hollowcliff! With a PROPER ending! I slept great. In a scared way."`, { when: NOT(BONF_ON) }),
  Object.assign(LEARN("fiona_x_ghost_story"), { when: NOT(BONF_ON) }),
  SAY("ed", `"Then I fell asleep in the sand and woke up with a crab on my hat. Didn't take off the hat. Took off the crab. Priorities."`, { when: NOT(BONF_ON) }),
  Object.assign(LEARN("ed_1"), { when: NOT(BONF_ON) }),
  { choice: [
    OPT(`"Hollowcliff's a long way from here, Ed."`, [
      SAY("ed", `"So's everywhere! That's what's great about everywhere!"`) ]),
    OPT(`"Slow down on the hot dogs."`, { when: BONF_ON, steps: [
      SAY("ed", `"Can't. Rafa's watching. He looks so happy when I eat. It'd be cruel."`) ] }),
    OPT(`"Did the story scare you?"`, { when: NOT(BONF_ON), steps: [
      SAY("ed", `"Nah." A pause. "Bit. The bit with the door. I kept my boots on all night, in case I had to go and check."`),
      AFF("ed", 1, "Asked if I was scared") ] })
  ] }
], [
  SAY("ed", `"Hollowcliff! Somebody write it down!"`)
]);

TALK("ed", "town", [
  SAY("ed", `"ROPE! In town it's FOUR credits! Tomi said, and it IS! At the store it's eleven! I'd have paid eleven like an idiot!"`, { when: D(6) }),
  Object.assign(LEARN("tomi_1"), { when: D(6) }),
  SAY("ed", `"And the Night Market's tonight! There's a lady in a tent who reads your deck. She's going to read mine and say 'danger'. I can feel it."`, { when: AND(D(6), T(0, 1110)) }),
  SAY("ed", `"The lady in the tent read my deck! Three cards! She said, 'You'll go further than you should.'" He beams. "Best fortune EVER."`, { when: OR(NOT(D(6)), T(1110, 1440)) }),
  Object.assign(LEARN("ed_x_fortune"), { when: OR(NOT(D(6)), T(1110, 1440)) }),
  { choice: [
    OPT(`"What do you even need rope for?"`, [
      SAY("ed", `"Everything! You can't go up a thing without rope. Or down a thing. Down's the important one."`) ]),
    OPT(`"'Further than you should' isn't a good fortune, Ed."`, { when: OR(NOT(D(6)), T(1110, 1440)), steps: [
      SAY("ed", `"It's the BEST one! Everybody else got 'love' and 'money'. I got 'further'."`) ] }),
    OPT(`"Want company at the market?"`, { when: AND(D(6), T(0, 1110)), steps: [
      SAY("ed", `"YES! Bring coins! Bring snacks! Bring a sense of adventure!"`),
      AFF("ed", 1, "Offered to come along") ] })
  ] }
], [
  SAY("ed", `"Four credits! FOUR!"`)
]);

TALK("ed", "beach", [
  SAY("ed", `"The lifeguard's whistled me off the rocks twice! The second time she used my whole name! She doesn't KNOW my whole name! She made one up!"`, { when: BEACH_ON }),
  Object.assign(LEARN("ed_x_beach_day"), { when: BEACH_ON }),
  SAY("ed", `"Best Beach Day! I did the rope swing nineteen times! Sunny says it was six, and the other thirteen were 'falling'."`, { when: NOT(BEACH_ON) }),
  Object.assign(LEARN("ed_x_beach_day"), { when: NOT(BEACH_ON) }),
  SAY("ed", `"Is the bit past the rocks dangerous? Saoirse said 'currents' like it was a bad word."`),
  { choice: [
    OPT(`"Yes, Ed. That bit is actually dangerous."`, [
      SAY("ed", `"…Okay." For once he really seems to hear it. "Okay. Not past the rocks. You said 'actually'. You don't say 'actually'."`),
      LEARN("ed_x_hears_actually"),
      AFF("ed", 1, "Told me straight"),
      NOTE("ed", "Listens, for once, when somebody tells him plainly that something is actually dangerous.") ]),
    OPT(`"Only one way to find out."`, [
      SAY("ed", `"THAT'S what I said!"`),
      { show: "sunny" },
      NAR(`From her tall chair, Sunny points at him, then at you, then at the sand, and blows the whistle once. Ed sits.`) ])
  ] }
], [
  SAY("ed", `"Nineteen! Sunny can count what she likes!"`)
]);

TALK("ed", "week2", [
  SAY("ed", `"Expedition Number One! The blowhole, past the tide pools! Wednesday, three o'clock, low water! Bring nothing you mind losing!"`, { when: NOT(EXPED_DONE) }),
  Object.assign(LEARN("ed_x_blowhole_expedition"), { when: NOT(EXPED_DONE) }),
  SAY("ed", `"Viktor's coming. Tomi's coming to hold the receipts. Trixie's coming for the crabs. Are you coming?"`, { when: NOT(EXPED_DONE) }),
  SAY("ed", `"The blowhole went WHOOM and soaked Tomi's receipts! He's billing the sea!"`, { when: EXPED_DONE }),
  Object.assign(LEARN("ed_x_blowhole_expedition", "tomi_x_billed_the_sea"), { when: EXPED_DONE }),
  SAY("ed", `"Expedition Number Two's going to be bigger. I haven't decided what of yet. Bigger, though."`, { when: EXPED_DONE }),
  { choice: [
    OPT(`"I'll come."`, { when: NOT(EXPED_DONE), steps: [
      SAY("ed", `"YES! Rowan's in! Bring rope! No — I've got rope. Bring yourself!"`),
      AFF("ed", 2, "Signed up for the expedition"),
      { flag: "talk_ed_expedition_yes" } ] }),
    OPT(`"Is it dangerous?"`, { when: NOT(EXPED_DONE), steps: [
      SAY("ed", `"Properly?" He thinks about it honestly, which takes a while. "Yeah. Little bit. That's why it's Number One."`) ] }),
    OPT(`"Count me in for Number Two."`, { when: EXPED_DONE, steps: [
      SAY("ed", `"You're IN! You're on the list! The list's a napkin, but you're on it!"`),
      AFF("ed", 1, "Wants to come next time") ] }),
    OPT(`"Is Tomi really billing the sea?"`, { when: EXPED_DONE, steps: [
      SAY("ed", `"He wrote it an invoice! He threw it in at high tide! He says now it's on record."`) ] })
  ] }
], [
  SAY("ed", `"Bring nothing you mind losing! That's the whole rule!"`)
]);

TALK("ed", "tod", [
  SAY("ed", `"There was a FIRE and a GAME and nobody woke me up?" He isn't angry; he's never angry. He is wounded, in a sunny sort of way.`),
  LEARN("ed_x_slept_through_tod"),
  TELL("ed", "rowan_x_at_truth_or_dare"),
  SAY("ed", `"I was asleep at nine. NINE, Rowan. Like a baby. Like a baby with a hat."`),
  { choice: [
    OPT(`"You'd have dared somebody into the sea."`, [
      SAY("ed", `"I'd have dared MYSELF into the sea. That's allowed, right? Somebody said it's allowed."`) ]),
    OPT(`"Next time I'll knock."`, [
      SAY("ed", `"Knock LOUD. I sleep like a rock. A rock with a hat."`),
      AFF("ed", 1, "Promised to knock") ])
  ] }
], [
  SAY("ed", `"Asleep at nine! I'll never live it down!"`)
]);

// ══════════ Tomi (Bungalow 5) ══════════
// Bilanz: 0–3 auf einem geliehenen Deck (Placements sind Pflicht); spielt sonst nicht, hält Wetten und den Trade-Binder.
TALK("tomi", "post_placement", [
  NAR(`Tomi is sitting on the steps of bungalow 5 with three binders open around him like a small paper fort, paying out.`),
  LEARN("tomi_1", "tomi_2"),
  SAYA("tomi", `"Tomi. Tomás Reyes, bungalow five, the book, the binder, the whole operation."`),
  MET("tomi", "Tomás Reyes"),
  SAY("tomi", `"Book's closed, Wildcard. Everybody's paid. Biggest winner on the day: me, by a margin I'm not telling you."`),
  SAY("tomi", (s) => [
    `"You, oh and three. Same as me. Welcome to the floor, Wildcard. The floor's got very good company."`,
    `"You, one and two. One more than the book had you down for at lunch, so the book apologizes."`,
    `"You, two and one. Respectable. Nobody likes a respectable bet. Nobody loses on one, either."`,
    `"You, three and oh. I had you at nine to one this morning. I've had a very good lunch on that, in my head."`][WINS(s)]),
    TELL("tomi", "rowan_x_placement_record"),
  { choice: [
    OPT(`"How did yours go?"`, [
      SAY("tomi", `"Oh and three. Borrowed deck. Gave it back with a thank-you note and a fresh sleeve on every card."`),
      LEARN("tomi_x_placement", "tomi_deck"),
      SAY("tomi", `"Placements are compulsory. Playing isn't my line." A shrug. "I'm retired."`),
      NOTE("tomi", "Played the placements on a borrowed deck because they are compulsory; doesn't keep a deck of his own.") ]),
    OPT(`"Who lost the most?"`, [
      SAY("tomi", `"Nobody lost much. Commons kids bet small or I don't take it." He taps a binder. "The Tower lot lost plenty. That's different. That's tourism."`), LEARN("tomi_3") ]),
    OPT("Leave him to the payout.")
  ] }
], [
  SAY("tomi", `"Busy, Wildcard. Supper at six. Bring an appetite and a price."`)
]);

TALK("tomi", "evening1", [
  { when: SUPPED, jump: "after" },
  SAY("tomi", `"Supper's in five. I've already traded two plantains I haven't been served yet. That's futures, Wildcard."`, { alias: AL.tomi }),
  { jump: "end" },
  { label: "after" },
  NAR(`Tomi is on the kitchen porch with a binder on his knees and a pencil behind one ear, catching people on their way out like a man fishing off a pier.`),
  SAY("tomi", (s) => s.flags["row_knows_handle"]
    ? `"Best_Tarleinn. At my table. Eating my beans. Do you know what a sleeve you'd signed would go for? Don't answer. I'd only feel bad."`
    : `"Good supper. House rules: nobody eats alone, nobody skips breakfast, nobody cheats a Commons kid. That last one's mine. I added it."`),
    Object.assign(TELL("tomi", "rowan_x_online_handle"), { when: (s) => !!s.flags["row_knows_handle"] }),
    Object.assign(LEARN("tomi_3"), { when: (s) => !s.flags["row_knows_handle"] }),
  { choice: [
    OPT(`"What's in the binder?"`, [
      SAY("tomi", `"The Commons trade binder. Everybody's spares, everybody's wants. Fair prices." A beat. "And your first bad trade, you get back. Free. Once."`),
      LEARN("tomi_1", "tomi_3"),
      NOTE("tomi", "Runs the unofficial Commons trade binder. Never cheats a Commons kid, and gives first-timers one bad trade back for free."),
      AFF("tomi", 1, "Asked about the binder") ]),
    OPT(`"Do you ever stop working?"`, [
      SAY("tomi", `"This IS stopping. Working's louder."`) ])
  ] },
  { label: "end" }
], [
  SAY("tomi", `"Tomorrow, Wildcard. The board goes up at quarter to eight, and I've got a book on it."`)
]);

TALK("tomi", "day2", [
  SAY("tomi", `"First-years on the board, Wildcard. Which means I've got a book on the first week. Climbs, drops, and who cries."`),
  SAY("tomi", `"I've got Nathan to climb ten by Friday, at evens. Don't tell him. He'll bet on himself, and he already owes me six."`),
  LEARN("tomi_2", "nathan_4"),
  { choice: [
    OPT(`"What are my odds?"`, [
      SAY("tomi", (s) => (s.vars["ladder"] || 999) <= 116
        ? `"You? Top of the first-years by Friday, two to one." He holds the pencil like a cigar. "I'd take it, if I were allowed to bet on my own book. I'm not. I checked."`
        : `"You? Climb fifteen by Monday, three to one." He holds the pencil like a cigar. "I'd take it, if I were allowed to bet on my own book. I'm not. I checked."`) ]),
    OPT(`"Nathan owes you six?"`, [
      SAY("tomi", `"Six and climbing. He bets on himself, every time." A shrug, with something softer under it. "I let it ride. A guy believes in himself that hard, somebody should."`),
      LEARN("tomi_x_lets_nathan_ride"),
      NOTE("nathan", "Owes Tomi's betting pool and keeps betting on himself.") ])
  ] }
], [
  SAY("tomi", `"Book's open, Wildcard. Book's always open."`)
]);

TALK("tomi", "classes", [
  SAY("tomi", `"Morning class, then trestles. Pilar wants forty tables and sixty sleeves for the Club Fair at half two. I've got thirty tables and a guy."`, { when: D(3) }),
  SAY("tomi", `"Bonfire tonight, and I'm on ice. Who's got ice on an island? Me. By six."`, { when: NOT(D(3)) }),
  SAY("tomi", `"Ms. Laurent says event staff is 'the art of nobody noticing you.'" He grins. "I'm very good at nobody noticing me."`),
  LEARN("tomi_9"),
  { choice: [
    OPT(`"Where do you get forty tables by this afternoon?"`, { when: D(3), steps: [
      SAY("tomi", `"You ask the people who own forty tables. On this island that's three people, and one of them's the Founder." A wink. "I'm asking the other two."`) ] }),
    OPT(`"Where do you get ice on an island?"`, { when: NOT(D(3)), steps: [
      SAY("tomi", `"The fish market. They pack the catch in it." A beat. "Friend price. Which is the same as the price."`), LEARN("tomi_habit") ] }),
    OPT(`"Do you like the event work?"`, [
      SAY("tomi", `"I'm good at it. When something's missing, Pilar sends me, and then it stops being missing."`),
      NOTE("tomi", "Already the first-year Pilar sends when an event is short of something.") ])
  ] }
], [
  SAY("tomi", `"Talk while walking, Wildcard. Tables don't carry themselves."`)
]);

TALK("tomi", "club_fair", [
  SAY("tomi", `"Can't stop, Wildcard. Trestle nine's got a short leg and the theater kids are standing on it."`, { when: FAIR_ON }),
  SAY("tomi", `"Club Fair: forty tables, sixty sleeves, one megaphone taken off Hedda, twice. Pilar said 'good'. Pilar never says good."`, { when: NOT(FAIR_ON) }),
  Object.assign(LEARN("hedda_1"), { when: NOT(FAIR_ON) }),
  SAY("tomi", `"Signed nobody's sheet. I was holding the sheets. Best seat in the house: you know who joined what before they do."`),
  { choice: [
    OPT(`"So who joined what?"`, [
      SAY("tomi", `"Information's inventory, Wildcard." He taps his nose. "But for you: your roommate signed two clubs by accident, and Ed signed one during its safety talk."`), LEARN("tomi_like_2", "nathan_x_clubs", "ed_x_clubs") ]),
    OPT(`"Need a hand with the trestles?"`, { when: FAIR_ON, steps: [
      SAY("tomi", `"Do I need a — yes. Yes. Take that end."`),
      NAR(`You carry trestles round the fountain for a quarter of an hour. He doesn't pay you. He does, afterwards, write your name in a small book, on a page headed OWED.`),
      LEARN("tomi_5"),
      AFF("tomi", 2, "Carried the trestles"),
      { time: 15 } ] }),
    OPT(`"Pilar must like you."`, { when: NOT(FAIR_ON), steps: [
      SAY("tomi", `"Pilar likes things on time. I'm a thing on time."`) ] })
  ] }
], [
  SAY("tomi", `"Sheets are closed. Book's open."`)
]);

TALK("tomi", "bonfire", [
  SAY("tomi", `"Small bets on the plank, Wildcard. Nobody loses more than a skewer. Nathan's lost three skewers and a sock."`, { when: BONF_ON }),
  Object.assign(LEARN("tomi_2", "nathan_4"), { when: BONF_ON }),
  SAY("tomi", `"And the ice held. Ice, on an island. Put it on my headstone."`, { when: BONF_ON }),
  SAY("tomi", `"Carts to town at nine, Wildcard. Bring a list, and I'll tell you what not to buy."`, { when: NOT(BONF_ON) }),
  SAY("tomi", `"The book did fine last night. Nathan's sock is in escrow."`, { when: NOT(BONF_ON) }),
  { choice: [
    OPT(`"Put me down for a skewer on Inya."`, { when: BONF_ON, steps: [
      SAY("tomi", `"Inya's evens. Everybody's on Inya." He writes it down anyway. "Your skewer's safe with me."`) ] }),
    OPT(`"What shouldn't I buy in town?"`, [
      SAY("tomi", `"Sleeves at the campus store. Rope anywhere but the harbor. Anything a man calls 'rare' while he's looking at your shoes."`),
      LEARN("tomi_1"),
      AFF("tomi", 1, "Asked for advice"),
      NOTE("tomi", "Knows what everything costs, on campus and in town.") ])
  ] }
], [
  SAY("tomi", `"Escrow, Wildcard. It's a real word. Look it up."`)
]);

TALK("tomi", "town", [
  SAY("tomi", `"Port Mulligan, Wildcard! Real prices! Skewers are two credits. I got mine for one-fifty and a compliment."`, { when: D(6) }),
  SAY("tomi", `"Back from town with an empty binder and a full binder. Same binder. Different day."`, { when: NOT(D(6)) }),
  SAY("tomi", `"The Sleeve & Binder keeps its singles behind glass. Don't look at the glass. The glass is where money goes to be admired."`),
  { choice: [
    OPT(`"Will you haggle for me?"`, [
      SAY("tomi", `"Will I — Wildcard. It's what I'm FOR." He cracks his knuckles. "Next thing you want, you point, I talk, you look disappointed. That's the whole system."`),
      LEARN("tomi_like_1"),
      AFF("tomi", 1, "Asked me to haggle"),
      { flag: "talk_tomi_haggle" } ]),
    OPT(`"Where's the good stuff?"`, [
      SAY("tomi", `"Harbor market, on the thirteenth. Tables of second-hand cards. People selling things they don't know about." A grin. "I know about them."`), LEARN("tomi_x_harbor_market") ])
  ] }
], [
  SAY("tomi", `"You point, I talk, you look disappointed."`)
]);

TALK("tomi", "beach", [
  NAR(`Tomi has set up a cooler on the sand with a hand-lettered sign taped to the lid: ICED CORDIAL · 2 SC · CHEAPER THAN DROWNING.`, { when: BEACH_ON }),
  Object.assign(LEARN("tomi_x_beach_cooler"), { when: BEACH_ON }),
  SAY("tomi", `"Commons price for Commons kids, Wildcard. Everybody else pays full and thanks me."`, { when: BEACH_ON }),
  SAY("tomi", `"Sold out by four. Bought more ice, sold that out by five. Beach days are the best days. For the cooler."`, { when: NOT(BEACH_ON) }),
  Object.assign(LEARN("tomi_x_beach_cooler"), { when: NOT(BEACH_ON) }),
  SAY("tomi", `"Closed the book on Baylee burning. Too obvious. Nobody would take the other side."`),
  LEARN("baylee_x_sunburn"),
  { choice: [
    OPT("Buy a cordial.", { when: AND(BEACH_ON, COINS_OK(2)), steps: [
      { coins: -2, text: `You hand over two Smug Coins. The cordial is ice-cold and tastes faintly of lime.` },
      SAY("tomi", `"Pleasure doing business."`) ] }),
    OPT(`"Do you ever swim?"`, [
      SAY("tomi", `"I watch the bags. Somebody's got to." He nods at Tobias, a little way down the sand. "Him and me. The bag committee."`), LEARN("tobias_x_watches_bags") ])
  ] }
], [
  SAY("tomi", `"Cheaper than drowning, Wildcard!"`)
]);

TALK("tomi", "week2", [
  SAY("tomi", `"First printed sheet. I'm the floor. Somebody's got to be the floor, and I'm a very good floor."`),
  LEARN("tomi_x_week1_floor"),
  SAY("tomi", `"Ed's expedition's Wednesday. I'm going. Somebody's got to hold the rope and the receipts."`, { when: NOT(EXPED_DONE) }),
  Object.assign(LEARN("ed_x_blowhole_expedition"), { when: NOT(EXPED_DONE) }),
  SAY("tomi", `"Ed's blowhole soaked my receipts. I've billed the sea. The sea's not paying."`, { when: EXPED_DONE }),
  Object.assign(LEARN("tomi_x_billed_the_sea"), { when: EXPED_DONE }),
  { choice: [
    OPT(`"What's the book on this week?"`, [
      SAY("tomi", `"Who climbs most in week two. Georgie's odds-on. She says sorry after every game, Wildcard. The book can't price sorry."`), LEARN("georgie_habit") ]),
    OPT(`"Do you mind being the floor?"`, [
      SAY("tomi", `"Mind?" He thinks about it, honestly. "The floor holds everybody up and nobody looks at it. Suits me fine."`),
      AFF("tomi", 1, "Asked if I mind") ])
  ] }
], [
  SAY("tomi", `"Floor's open for business."`)
]);

TALK("tomi", "tod", [
  SAY("tomi", `"I hear things, Wildcard. I hear there was a bottle, and a fire, and Marit made an entrance."`),
  SAY("tomi", `"I don't make book on that kind of night." Flat and quick, no patter in it. "Bad business. What people say at a fire, they should get to keep."`),
  LEARN("tomi_x_no_book_on_secrets"),
  TELL("tomi", "rowan_x_at_truth_or_dare"),
  { choice: [
    OPT(`"Good."`, [
      SAY("tomi", `"Good." He nods once, as if a deal had closed. "You can tell me who fell over a log, though. That's public."`),
      AFF("tomi", 1, "Agreed with me") ]),
    OPT(`"Sammy fell over a log."`, [
      SAY("tomi", `"Public information. Thank you." He writes nothing down. "Kid's all right. Tell him I said so and I'll deny it."`), TELL("tomi", "sammy_x_fell_over_log") ])
  ] }
], [
  SAY("tomi", `"Nothing to tell, nothing to sell."`)
]);

// ══════════ Viktor (Bungalow 5) ══════════
// Höchstens ein erfundener Fall je Szene (Autorennotiz VIKTOR in 05-helpers.js); keine Höhlen, keine verschwundenen Väter.
TALK("viktor", "post_placement", [
  NAR(`Above the campus, where the stream comes down in white steps over black rock, Viktor is crouched on a ledge with his compass in one hand and a pencil in his teeth.`),
  SAYA("viktor", `"Viktor." He checks the compass, not you. "North is that way. In case."`),
  MET("viktor", "Viktor Hale"),
  SAY("viktor", `"The placements." A long pause, as if you had asked. "I lost to the girl with the book. After that I wasn't counting."`),
  LEARN("viktor_x_placement"),
  SAY("viktor", `"There's a path past the falls. It isn't on the school map." He taps the paper on his knee. "Somebody took it off. You can see where the ink is newer."`),
  LEARN("viktor_2"),
  { choice: [
    OPT(`"Where does it go?"`, [
      SAY("viktor", `"Up." He considers the slope. "Then I don't know. That's why I'm here."`),
      NOTE("viktor", "Is drawing his own map of the island, and it is better than the official one.") ]),
    OPT(`"Supper's at six."`, [
      SAY("viktor", `"Mm."`),
      NAR(`He does not look at his watch. He looks at the sun, then at the path, and you understand that he is going to be late.`), LEARN("viktor_habit") ])
  ] }
], [
  SAY("viktor", `"Still here." He doesn't look up. "The path's still there too."`)
]);

TALK("viktor", "evening1", [
  NAR(`The table has been cleared, and Viktor has spread a sheet of tracing paper over the end of it, weighed down with a salt cellar and a mug. It is a map of the island, half drawn, in pencil.`),
  LEARN("viktor_2"),
  SAY("viktor", `"The official one has the falls three hundred meters too far east." He taps the place. "And no path. There's a path."`),
  { choice: [
    OPT(`"Show me the path."`, [
      NAR(`He looks at you properly, which he does not often do. Then he takes the pencil and draws it for you: up past the falls, along the ridge, and stopping where the paper stops.`),
      SAY("viktor", `"That's as far as I've walked. The rest would be guessing. I don't draw guessing."`),
      LEARN("viktor_like_1"),
      AFF("viktor", 2, "Asked to be shown the route") ]),
    OPT(`"Leona seemed to know your case."`, { when: F("supper_leona_viktor"), steps: [
      SAY("viktor", `"She knew the rule it broke." He sharpens the pencil, slowly. "People usually only know the story."`), LEARN("viktor_like_11") ] }),
    OPT("Leave him to the map.")
  ] }
], [
  SAY("viktor", `"Mm."`)
]);

TALK("viktor", "day2", [
  SAY("viktor", `"Orientation." A pause. "Class. Yes. I was going to go to that."`),
  LEARN("viktor_x_skips_class"),
  SAY("viktor", `"From the point you can see the whole south coast at low water. The official map stops at the reef. The reef doesn't."`),
  { choice: [
    OPT(`"You'll get in trouble for skipping."`, [
      SAY("viktor", `"Ed went. He'll tell me all of it." The corner of his mouth moves, very slightly. "Twice. Once in order."`),
      LEARN("viktor_x_skips_class"),
      NOTE("viktor", "Skips most classes; counts on Ed to tell him what was said.") ]),
    OPT(`"They say the wild island's daylight only, and never alone."`, [
      SAY("viktor", `"Reasonable." He checks the compass. That is the whole of his answer, and he says it the way a man agrees with the weather.`) ])
  ] }
], [
  SAY("viktor", `"North is still that way."`)
]);

TALK("viktor", "classes", [
  SAY("viktor", `"Wednesday. I went to one of them." A pause. "I was going to go to the other."`, { when: D(3) }),
  Object.assign(LEARN("viktor_x_skips_class"), { when: D(3) }),
  SAY("viktor", `"On Fridays Chuck teaches card design. He told us a story about the falls." A pause. "He had the falls in the wrong place."`, { when: NOT(D(3)) }),
  SAY("viktor", `"The one I don't miss is the Visual Language studio. I sit at the back. They draw the model. I draw what she's standing on."`),
  LEARN("viktor_9"),
  { choice: [
    OPT(`"Can I see what you drew?"`, [
      NAR(`He turns the sketchbook round. A model's feet, barely sketched, and under them a floor drawn plank by plank, every knot and nail, with the light from a window falling across it at exactly eleven in the morning.`),
      SAY("viktor", `"The model was fine. The floor was more interesting."`),
      AFF("viktor", 1, "Wanted to see the drawing"),
      NOTE("viktor", "Studies to be an illustrator; never misses the Visual Language studio, where he draws the ground under things rather than the things.") ]),
    OPT(`"Do you go to any of the others?"`, [
      SAY("viktor", `"The ones that are outdoors." A long pause. "None of them are."`) ])
  ] }
], [
  SAY("viktor", `"The floor's still more interesting."`)
]);

TALK("viktor", "club_fair", [
  SAY("viktor", `"The outdoor club has a map." He has his finger on it already. "Their rope bridge is in the wrong place. By about forty meters."`, { when: FAIR_ON }),
  Object.assign(LEARN("viktor_x_outdoor_club"), { when: FAIR_ON }),
  SAY("viktor", `"I signed the outdoor club." A pause. "Only to see their map. Their rope bridge is forty meters out."`, { when: NOT(FAIR_ON) }),
  Object.assign(LEARN("viktor_x_outdoor_club"), { when: NOT(FAIR_ON) }),
  SAY("viktor", `"The Ashbeck footbridge, fifty-two. Four walkers went across. The mud on the far side had five sets of boots in it." Flat as a forecast. "Bridges should be where the map says."`),
  LEARN("viktor_12"),
  { flag: "viktor_case_ashbeck" },
  { choice: [
    OPT(`"Will you tell them their map's wrong?"`, [
      SAY("viktor", `"No." He folds the club's map along its old creases. "Then they'd fix it. I like knowing something they don't."`), LEARN("viktor_x_knows_better") ]),
    OPT(`"Ed says you're best friends now."`, [
      SAY("viktor", `"Ed says a lot." A long pause. "I told him to stop following me. Now he goes ahead of me. That's worse."`),
      LEARN("ed_x_ahead_of_viktor", "viktor_dislike_5"),
      NOTE("viktor", "Told Ed to stop following him; Ed now goes on ahead instead, which Viktor considers worse.") ])
  ] }
], [
  SAY("viktor", `"Forty meters."`)
]);

TALK("viktor", "bonfire", [
  NAR(`Viktor is standing at the very edge of the firelight, where the sand turns cold, as if he had come to look at the fire rather than to be at it.`, { when: BONF_ON }),
  SAY("viktor", `"Fires make people say things." A pause. "The Glasshollow beacon, eighty-two. Twelve round the fire at midnight. Eleven at the count at one. Nobody saw anyone leave the light."`, { when: BONF_ON }),
  Object.assign(LEARN("viktor_12"), { when: BONF_ON }),
  { when: BONF_ON, flag: "viktor_case_glasshollow" },
  NAR(`Viktor's boots are wet to the ankle and there is ash on his sleeve. He has, it seems, walked the whole tide line since the fire went down.`, { when: NOT(BONF_ON) }),
  SAY("viktor", `"The tide line runs differently at this end of the cove." A pause. "I wanted to see it in the dark."`, { when: NOT(BONF_ON) }),
  Object.assign(LEARN("viktor_x_walks_at_night"), { when: NOT(BONF_ON) }),
  { choice: [
    OPT(`"Why tell me that now?"`, { when: BONF_ON, steps: [
      SAY("viktor", `"So you count the people round you." He looks at the fire. "That's all. Count them. Then enjoy it."`) ] }),
    OPT(`"Sit down, Viktor. Just for one song."`, { when: BONF_ON, steps: [
      NAR(`He looks at the log, then at you, and sits on the very end of it. He says nothing else, but he stays for the whole of the next song, and the one after.`),
      AFF("viktor", 1, "Got me to sit down") ] }),
    OPT(`"What's different about it?"`, { when: NOT(BONF_ON), steps: [
      SAY("viktor", `"Sand's coarser past the pit. Something comes in there that doesn't come in anywhere else." A pause. "Shells, probably. I'll find out."`) ] }),
    OPT("Leave him to it.")
  ] }
], [
  SAY("viktor", `"Count them."`)
]);

TALK("viktor", "town", [
  SAY("viktor", `"The harbormaster sells old charts." He has one rolled under his arm. "The coastline's wrong on it in interesting places."`, { when: AND(D(6), T(0, 1110)) }),
  Object.assign(LEARN("viktor_like_5"), { when: AND(D(6), T(0, 1110)) }),
  SAY("viktor", `"The Quillan lantern market, ninety. A stallholder sat down under his own awning at nine and was found at midnight, still sitting. Every lantern on his stall was lit."`, { when: MARKET_ON }),
  Object.assign(LEARN("viktor_12"), { when: MARKET_ON }),
  SAY("viktor", `"Nobody had seen him light them." He looks along the lanterns overhead, one by one. "Stay where there's people."`, { when: MARKET_ON }),
  { when: MARKET_ON, flag: "viktor_case_quillan" },
  SAY("viktor", `"Bought an old chart in town." A pause. "The coastline's wrong on it in interesting places."`, { when: AND(NOT(MARKET_ON), OR(NOT(D(6)), T(1290, 1440))) }),
  Object.assign(LEARN("viktor_like_5"), { when: AND(NOT(MARKET_ON), OR(NOT(D(6)), T(1290, 1440))) }),
  { choice: [
    OPT(`"Show me where it's wrong."`, { when: NOT(MARKET_ON), steps: [
      NAR(`He unrolls the chart on the nearest flat surface and puts his finger on a bay that, on the old paper, is a headland. Then on a reef that isn't there at all.`),
      SAY("viktor", `"Either they were bad at it, or the coast moved." A pause. "Coasts don't move."`),
      AFF("viktor", 1, "Wanted to see the chart") ] }),
    OPT(`"Walk the market with me."`, { when: MARKET_ON, steps: [
      NAR(`He does, half a step behind and to the left, the way a man walks who is used to keeping an eye on a whole street. He buys nothing, and remembers every stall.`),
      AFF("viktor", 1, "Walked the market with me") ] }),
    OPT("Leave him to it.")
  ] }
], [
  SAY("viktor", `"Coasts don't move."`)
]);

TALK("viktor", "beach", [
  NAR(`Viktor is up on the black rocks of the headland, well above the swimmers, watching the tide come in as if it owed him money.`, { when: BEACH_ON }),
  NAR(`Viktor is coiling his rope on the dry sand above the tide line, very neatly, one loop at a time.`, { when: NOT(BEACH_ON) }),
  SAY("viktor", `"Tide comes in here faster than it looks. Forty minutes from the rope swing to that rock being an island."`),
  SAY("viktor", `"The Marrow Sound swimmers, seventy-four. Six swam out to a rock at noon, five swam back. The sixth was found on the rock at dusk. The rock had been under water since one."`, { when: BEACH_ON }),
  Object.assign(LEARN("viktor_12"), { when: BEACH_ON }),
  { when: BEACH_ON, flag: "viktor_case_marrow" },
  { choice: [
    OPT(`"Should we tell the lifeguard?"`, [
      SAY("viktor", `"She knows." He nods at the tall chair. "She looked at the rock before she looked at anyone. That's how you can tell."`) ]),
    OPT(`"Come and swim."`, [
      SAY("viktor", `"I've swum in colder." A pause. "There's an ice sheet up north I worked on for a winter. This is a bath."`),
      LEARN("viktor_4"),
      NOTE("viktor", "Has worked a winter on an ice sheet up north; can sleep, and swim, anywhere.") ])
  ] }
], [
  SAY("viktor", `"Forty minutes."`)
]);

TALK("viktor", "week2", [
  SAY("viktor", `"The Monday sheet." A long pause. "I went down. I didn't play. That's how it works."`),
  LEARN("viktor_x_week1_down"),
  SAY("viktor", `"Ed's taking people to the blowhole on Wednesday." A pause. "I'll be there. Somebody should know where the rocks are."`, { when: NOT(EXPED_DONE) }),
  Object.assign(LEARN("ed_x_blowhole_expedition"), { when: NOT(EXPED_DONE) }),
  SAY("viktor", `"The blowhole went off on time. Ed went closer than he said he would." A pause. "He always does."`, { when: EXPED_DONE }),
  { choice: [
    OPT(`"You're looking out for him."`, [
      SAY("viktor", `"I'm looking at the rocks." He checks the compass. "He happens to be on them."`),
      LEARN("viktor_x_looks_out_for_ed"),
      AFF("viktor", 1, "Noticed") ]),
    OPT(`"How's the map coming?"`, [
      SAY("viktor", `"Better than theirs." Not a boast; a measurement. "Not finished. Islands aren't."`), LEARN("viktor_2") ])
  ] }
], [
  SAY("viktor", `"Rocks."`)
]);

TALK("viktor", "tod", [
  SAY("viktor", `"There was a fire at the east end after midnight." He says it to the horizon. "I saw it from the headland."`),
  SAY("viktor", `"You were at it." It isn't a question. "Nobody went in the sea. Good."`),
  TELL("viktor", "rowan_x_at_truth_or_dare"),
  { choice: [
    OPT(`"What were you doing on the headland at midnight?"`, [
      SAY("viktor", `"Walking." A long pause. "Daylight only is a rule for people who can't see in the dark."`), LEARN("viktor_x_walks_at_night") ]),
    OPT(`"Fiona would have asked you along."`, [
      SAY("viktor", `"She did." He checks the compass. "I don't do questions in a circle."`),
      LEARN("viktor_x_skipped_tod"),
      NOTE("viktor", "Was asked to Fiona's Truth or Dare and stayed away: \"I don't do questions in a circle.\"") ])
  ] }
], [
  SAY("viktor", `"Nobody went in the sea."`)
]);

// ══════════ Sammy (Bungalow 6) ══════════
// Placements: Runde 1 gegen Fiona verloren („how fitting“); gegen Rowan ggf. in Runde 2 oder 3. Strang 43 (sf_stage) wird gelesen.
const S_ROWAN_WON = OR(AND(R2("sammy"), WON("placement_r2")), AND(R3("sammy"), WON("placement_r3")));
const S_ROWAN_LOST = OR(AND(R2("sammy"), NOT(WON("placement_r2"))), AND(R3("sammy"), NOT(WON("placement_r3"))));
const SFS = (s) => s.vars["sf_stage"] || 0;

TALK("sammy", "post_placement", [
  NAR(`Sammy is standing at the corner of bungalow 6 in his long black coat, in the only strip of shade on the row, practicing looking out to sea.`),
  LEARN("sammy_1"),
  SAYA("sammy", `"Sammy Counts." Low and slow. "Nobody knows my deck."`),
  MET("sammy", "Sammy Counts"),
  SAY("sammy", `"You beat me. Earlier." Low; then, in his ordinary voice: "No, it's fine. It was a good game. I've written it down."`, { when: S_ROWAN_WON }),
  Object.assign(LEARN("sammy_habit"), { when: S_ROWAN_WON }),
  SAY("sammy", `"I beat you." Still astonished, in his ordinary voice. "I keep saying it to myself. Is that allowed? It feels like it shouldn't be allowed."`, { when: S_ROWAN_LOST }),
  SAY("sammy", `"Fiona Blackwood beat me in round one. She said 'how fitting'." A pause. "I'm going to think about that for the rest of my life."`, { when: AND(NOT(S_ROWAN_WON), NOT(S_ROWAN_LOST)) }),
  Object.assign(LEARN("sammy_x_placement", "fiona_x_placement"), { when: AND(NOT(S_ROWAN_WON), NOT(S_ROWAN_LOST)) }),
  SAY("sammy", `"I had a line ready for the end. Number twelve. 'The domes remember.'" He looks hopeful and slightly ill. "I didn't get to use it."`),
  { choice: [
    OPT(`"Use it on me."`, [
      SAY("sammy", `"…The domes remember." Low, slow, with a long look at the horizon. Then, at once, in the other voice: "Was that — did that work? You can say."`),
      LEARN("sammy_4", "sammy_habit"),
      AFF("sammy", 2, "Let me use the line"),
      NOTE("sammy", "Keeps a small notebook of mysterious things to say, numbered.") ]),
    OPT(`"Number twelve?"`, [
      SAY("sammy", `"There's a — I keep a list." He pats the coat. "Not a list. A dossier. Of — things. Forget I said 'list'."`), LEARN("sammy_4") ])
  ] }
], [
  SAY("sammy", `"The domes remember." Low. Then, ordinary: "Sorry. Practicing."`)
]);

TALK("sammy", "evening1", [
  { when: SUPPED, jump: "after" },
  SAY("sammy", `"Supper." Low and ominous. "I'm going to go in last, so people look up." Ordinary: "Or first. Whichever's less awkward."`, { alias: AL.sammy }),
  { jump: "end" },
  { label: "after" },
  NAR(`Sammy is sitting very straight on the steps of bungalow 6. There is a damp patch of stew on his coat sleeve, and he has decided, visibly, not to mention it.`),
  SAY("sammy", (s) => s.flags["supper_quiet_end"]
    ? `"Thank you for sitting at our end. People don't, usually." A pause. "It's the coat. Or Tobias. Mostly the coat."`
    : `"'Did that sound deliberate?' I said that. Out loud. To nineteen people." He hides his face in his sleeve, then remembers the stew.`),
    Object.assign(LEARN("sammy_habit"), { when: (s) => !s.flags["supper_quiet_end"] }),
  { choice: [
    OPT(`"It sounded deliberate."`, [
      SAY("sammy", `"…Really?" The ordinary voice, quite high and quite pleased. Then, recovering, low: "Good. Good."`),
      AFF("sammy", 1, "Said it worked") ]),
    OPT(`"Your coat's got stew on it."`, [
      SAY("sammy", `"I know." Very quietly. "It's part of the look now."`) ])
  ] },
  { label: "end" }
], [
  SAY("sammy", `"Goodnight." Low and slow. A pause. "…Goodnight's too ordinary. I'll think of something."`)
]);

TALK("sammy", "day2", [
  SAY("sammy", `"I'm on the board. Near the bottom. In the dark part." A pause; then, ordinary: "It's not dark. It's just the bottom. But I've decided it's dark."`),
  SAY("sammy", `"Do people talk about me at breakfast? You don't have to say. A rough number would be fine."`),
  LEARN("sammy_8"),
  { choice: [
    OPT(`"Three, at least."`, [
      SAY("sammy", `"Three." He says it very quietly, as if it might break. "Three's a lot. Three's a coven."`),
      AFF("sammy", 1, "Gave me a number") ]),
    OPT(`"Honestly? Not yet."`, [
      SAY("sammy", `"Not yet." He nods slowly. "'Not yet' is ominous. I'll take 'not yet'."`) ]),
    OPT(`"You could just say hello to people."`, [
      SAY("sammy", `"Just — hello?" He looks honestly frightened. "Then they'd know me. That's the opposite of the plan."`) ])
  ] }
], [
  SAY("sammy", `"Three's a coven."`)
]);

TALK("sammy", "classes", [
  SAY("sammy", `"Ms. Laurent had us plan a room for an event. I gave it one door and a candle." A pause. "She wrote 'fire code' in the margin. Twice."`, { when: D(3) }),
  SAY("sammy", `"Crew work today. Chair plans. Cable runs." Ordinary voice, a little guilty: "I liked it. Don't tell anyone. It's not mysterious."`, { when: NOT(D(3)) }),
  Object.assign(LEARN("sammy_10"), { when: NOT(D(3)) }),
  { choice: [
    OPT(`"What's in the other notebook?"`, [
      SAY("sammy", `"The — which other —" He gives up at once. "Events. Ones I want to stage. A final at midnight under the observatory dome. A ladder night lit only by the holograms."`),
      SAY("sammy", `"Every one timed to the second. Nobody's going to forget them. That's the idea."`),
      LEARN("sammy_9"),
      AFF("sammy", 2, "Asked about the events"),
      NOTE("sammy", "Keeps a second notebook of events he wants to stage: a final at midnight under the observatory dome, a ladder night lit only by the holograms.") ]),
    OPT(`"Fire code is a fair point."`, { when: D(3), steps: [
      SAY("sammy", `"Fire code ruins everything." Low and grave. Then, ordinary: "No, it's — it's a fair point. I'll add a second door. A secret one."`) ] }),
    OPT(`"You're good at that, I bet."`, { when: NOT(D(3)), steps: [
      SAY("sammy", `"Don't." Very quietly. "It's true, but don't tell anyone."`),
      LEARN("sammy_10"),
      NOTE("sammy", "Is good at the unglamorous side of crew work, chair plans and cable runs, and hides it because it isn't mysterious.") ] })
  ] }
], [
  SAY("sammy", `"One door. One candle. Fire code."`)
]);

TALK("sammy", "club_fair", [
  SAY("sammy", `"I walked behind Fiona round the whole fair. Ten steps behind. Exactly ten." A pause. "I counted them so she wouldn't have to."`, { when: (s) => SFS(s) >= 1 }),
  Object.assign(LEARN("sammy_x_follows_fiona"), { when: (s) => SFS(s) >= 1 }),
  SAY("sammy", `"The theater girl said I have 'a villain's silhouette'." He says it the way other people read a good review. "Nobody's ever said I had a silhouette."`, { when: (s) => SFS(s) < 1 }),
  SAY("sammy", `"I signed the theater club. And the stage crew. One of those is mysterious, and one of them is where they need people."`),
  LEARN("sammy_x_clubs"),
  { choice: [
    OPT(`"You'd make a good villain."`, [
      SAY("sammy", `"Do you think?" The ordinary voice. Then, low, with a slow turn of the head: "…I would make a very good villain."`),
      SAY("sammy", `"That one landed. I felt it land."`),
      AFF("sammy", 1, "Called me a good villain") ]),
    OPT(`"You'd be good on the crew, too."`, [
      SAY("sammy", `"Don't —" Very quietly. "Don't tell anyone that. It's true, but don't."`),
      LEARN("sammy_10"),
      NOTE("sammy", "Is good at the unglamorous side of crew work, chair plans and cable runs, and hides it because it isn't mysterious.") ])
  ] }
], [
  SAY("sammy", `"A villain's silhouette." He tries it in the low voice. "I'm keeping that."`)
]);

TALK("sammy", "bonfire", [
  NAR(`Sammy is standing at the exact edge of the firelight, in the coat, being mysterious at nobody. He looks enormously relieved to see you.`, { when: BONF_ON }),
  SAY("sammy", `"I've been standing here for an hour. Nobody's asked who the figure at the edge of the light is." Ordinary: "Should I move closer? About a foot?"`, { when: BONF_ON }),
  NAR(`Sammy's coat smells of woodsmoke, and he seems, on the whole, pleased about it.`, { when: NOT(BONF_ON) }),
  SAY("sammy", `"Fiona's ghost story had a proper ending. Ghost stories never have proper endings." A pause. "I forgot to breathe. So did Tobias. I saw."`, { when: NOT(BONF_ON) }),
  Object.assign(LEARN("fiona_x_ghost_story"), { when: NOT(BONF_ON) }),
  { choice: [
    OPT(`"Come and sit by the fire."`, { when: BONF_ON, steps: [
      SAY("sammy", `"In the light?" As if you had suggested he walk into the sea. Then: "…Okay. Just for one song."`),
      NAR(`He sits. He stays for four songs, and sings, very quietly, on the last one.`),
      AFF("sammy", 2, "Brought me into the light") ] }),
    OPT(`"Who's the figure at the edge of the light?"`, { when: BONF_ON, steps: [
      SAY("sammy", `"Nobody knows." Low, slow and delighted. Then: "…Thank you for asking. That was the whole point."`),
      AFF("sammy", 1, "Asked") ] }),
    OPT(`"You'll tell a story like that one day."`, { when: NOT(BONF_ON), steps: [
      SAY("sammy", `"I've started one." He pats the coat. "It has a door in it. Doors are important."`) ] }),
    OPT(`"Tobias forgot to breathe?"`, { when: NOT(BONF_ON), steps: [
      SAY("sammy", `"Don't tell him I saw." Ordinary voice, very fast. "He's very nice to me. I'd like it to stay that way."`), LEARN("tobias_2") ] })
  ] }
], [
  SAY("sammy", (s) => BONF_ON(s) ? `"About a foot closer?"` : `"A proper ending."`)
]);

TALK("sammy", "town", [
  SAY("sammy", `"The Night Market's tonight. Lanterns. Smoke. Stalls that might be antiques." Low and slow, as if reading it off a poster. "It's the most me place I've ever heard of."`, { when: AND(D(6), T(0, 1110)) }),
  SAY("sammy", `"Paper lanterns. Smoke from a dozen grills. Cards in languages nobody can read." He breathes it in. "I could live here. In the dark bit by the tent."`, { when: MARKET_ON }),
  SAY("sammy", `"I bought a jar at the market. For a candle." A pause. "It's a coincidence."`, { when: AND(NOT(MARKET_ON), OR(NOT(D(6)), T(1290, 1440))) }),
  Object.assign(LEARN("sammy_x_fiona_jar"), { when: AND(NOT(MARKET_ON), OR(NOT(D(6)), T(1290, 1440))) }),
  { choice: [
    OPT(`"A coincidence with what?"`, { when: AND(NOT(MARKET_ON), OR(NOT(D(6)), T(1290, 1440))), steps: [
      SAY("sammy", `"With nothing." Much too fast. "They had a lot of jars."`) ] }),
    OPT(`"Want to walk the market together?"`, { when: OR(AND(D(6), T(0, 1110)), MARKET_ON), steps: [
      SAY("sammy", `"Together?" He seems honestly surprised to be asked. "Yes. Yes, please. I'll walk slightly behind you. For the look of it."`),
      AFF("sammy", 2, "Asked me along") ] }),
    OPT(`"Did you buy anything else?"`, { when: NOT(AND(D(6), T(0, 1110))), steps: [
      SAY("sammy", `"A candle. Black. For the jar." A pause. "And some ordinary socks. Don't tell anyone about the socks."`) ] })
  ] }
], [
  SAY("sammy", `"The dark bit. By the tent."`)
]);

TALK("sammy", "beach", [
  NAR(`Sammy is sitting in the shade of the leaning palm, in the coat, with his boots on, on a beach, at the height of the afternoon.`, { when: BEACH_ON }),
  NAR(`Sammy's coat is sandy to the knee, and for some reason he is carrying his boots.`, { when: NOT(BEACH_ON) }),
  SAY("sammy", `"I chose the coat before I knew about the weather here." A long pause. "I'm committed now."`),
  LEARN("sammy_1"),
  { choice: [
    OPT(`"It's a good coat, Sammy."`, [
      SAY("sammy", `"Is it?" The ordinary voice, quite high. "It's a great coat. I knew it was. Thank you."`),
      LEARN("sammy_like_4"),
      AFF("sammy", 1, "Liked the coat") ]),
    OPT(`"You could take it off for an hour."`, [
      SAY("sammy", `"Never." Low and grave. Then, rather faintly: "Maybe the boots."`),
      NAR(`He takes the boots off. It is clearly a very big step.`) ])
  ] }
], [
  SAY("sammy", `"Committed." A drop of sweat runs down his nose. "Totally committed."`)
]);

TALK("sammy", "week2", [
  SAY("sammy", `"Fiona gave me a lesson on her porch. 'Look glad,' she said, at the end." A pause. "I've been practicing looking glad. It's harder than ominous."`, { when: (s) => SFS(s) >= 2 }),
  SAY("sammy", `"The Monday sheet's out. I went down two places, quietly. Nobody noticed." Ordinary: "That's — I mean, that's good. That's what I wanted."`, { when: (s) => SFS(s) < 2 }),
  Object.assign(LEARN("sammy_x_week1_down"), { when: (s) => SFS(s) < 2 }),
  SAY("sammy", `"I've a new line. Number thirty-one. 'The second week is when they start to wonder.'" He looks at you, hopeful. "Are they wondering?"`),
  LEARN("sammy_4"),
  { choice: [
    OPT(`"They're wondering."`, [
      SAY("sammy", `"…Good." Low. Then, ordinary and very quiet: "Good. Thank you."`),
      AFF("sammy", 1, "Said they're wondering") ]),
    OPT(`"They'd like you without the act, too."`, [
      SAY("sammy", `"Without the —" He goes red to the ear cuff. "It's not an act. It's a — it's a work in progress."`) ])
  ] }
], [
  SAY("sammy", `"Number thirty-one." Low. "They're wondering."`)
]);

TALK("sammy", "tod", [
  SAY("sammy", `"About the log." Low and grave. "That was planned." Then, immediately, ordinary: "It wasn't planned. My ankle's purple."`),
  LEARN("sammy_x_fell_over_log"),
  { when: F("tod_pried_sammy"), jump: "cool" },
  SAY("sammy", `"You asked about the coat. And then you noticed. People don't usually get to the second part."`, { when: F("tod_asked_sammy") }),
  SAY("sammy", `"You dared me to be ordinary. In front of everyone." A pause. "I've never been so frightened. It was wonderful."`, { when: AND(F("tod_dared_sammy"), NOT(F("tod_asked_sammy"))) }),
  SAY("sammy", `"And you let me ask Fiona her question." Very quiet. "I've written it down. Not what she said. That I asked."`, { when: F("tod_sammy_asked_fiona") }),
  SAY("sammy", `"Fiona's secret. I'm not telling anyone. Ever. Not even the notebook."`, { when: AND(NOT(F("tod_sammy_asked_fiona")), NOT(F("tod_asked_sammy")), NOT(F("tod_dared_sammy"))) }),
  { choice: [
    OPT(`"You were good last night, Sammy."`, [
      SAY("sammy", `"…Was I?" The ordinary voice. Then, because he has decided to be brave: "Yes. I think I was. A bit."`),
      AFF("sammy", 1, "Said I was good") ]),
    OPT(`"How's the ankle?"`, [
      SAY("sammy", `"Purple." Low and grave. "Like a bruise from beyond." He checks your face. "Too much?"`) ])
  ] },
  { jump: "done" },
  { label: "cool" },
  SAY("sammy", `"I'd rather not talk about last night." Quiet and ordinary, and not looking at you. "If that's all right."`),
  { label: "done" }
], [
  SAY("sammy", `"The log was planned." A pause. "It wasn't."`)
]);

// ══════════ Tobias (Bungalow 6) ══════════
// Bilanz: 2–1 (Runde 1 gegen Ed gewonnen; Runde 2 gegen Rowan oder gegen Freya/Fiona; Runde 3 gewonnen bzw. nach 2–0 verloren).
const TB_R2_ROWAN = R2("tobias"), TB_BEAT_ROWAN = AND(R2("tobias"), NOT(WON("placement_r2")));
const TB_LOST_TO = (s) => (WON("placement_rana")(s) && s.vars["placement_r2"] === "freya") ? "the girl in lace" : "the girl with the book";

TALK("tobias", "post_placement", [
  NAR(`Down at the ferry dock, Tobias is sitting on a bollard with his hands in his pockets, watching two porters load the last of Rare Hall's trunks onto a cart.`),
  SAYA("tobias", `"Crowe. Tobias." A level look. "We've not met. That's all right."`),
  MET("tobias", "Tobias Crowe"),
  SAY("tobias", `"Two and one. One of the one was you." A nod. "Fair game. You stop shaking once you've drawn. Most don't."`, { when: AND(TB_R2_ROWAN, WON("placement_r2")) }),
  Object.assign(LEARN("tobias_x_placement"), { when: AND(TB_R2_ROWAN, WON("placement_r2")) }),
  Object.assign(TELL("tobias", "rowan_x_hands_shake"), { when: AND(TB_R2_ROWAN, WON("placement_r2")) }),
  SAY("tobias", `"Two and one. Beat the cowboy, beat you, lost the last." A shrug. "Should've quit while I was ahead. Never do."`, { when: TB_BEAT_ROWAN }),
  Object.assign(LEARN("tobias_x_placement"), { when: TB_BEAT_ROWAN }),
  SAY("tobias", (s) => `"Two and one. Beat the cowboy, lost to ${TB_LOST_TO(s)}, beat whoever was left." A shrug. "Middling. Suits me."`, { when: NOT(TB_R2_ROWAN) }),
  Object.assign(LEARN("tobias_x_placement"), { when: NOT(TB_R2_ROWAN) }),
  SAY("tobias", `"That trunk." He nods at one with brass corners. "Eight hundred, easy. The lock's worth twelve." A pause. "Not that I'm looking."`),
  LEARN("tobias_habit"),
  { choice: [
    OPT(`"You're definitely looking."`, [
      SAY("tobias", `"I'm always looking." Perfectly calm. "Doesn't mean I'm shopping."`), LEARN("tobias_1") ]),
    OPT(`"Where are you from, Tobias?"`, { when: NF("tobias_said_saltgate"), steps: [
      SAY("tobias", `"Saltgate." A pause, while he decides what that costs. "Docks like these. Grayer. And nobody leaves their trunks out."`),
      LEARN("tobias_x_saltgate"),
      { flag: "tobias_said_saltgate" } ] }),
    OPT(`"Like the docks at Saltgate?"`, { when: F("tobias_said_saltgate"), steps: [
      SAY("tobias", `"Grayer, Saltgate." A pause. "And nobody leaves their trunks out."`) ] })
  ] }
], [
  SAY("tobias", `"Still counting." He doesn't say what.`)
]);

TALK("tobias", "evening1", [
  { when: SUPPED, jump: "after" },
  SAY("tobias", `"Supper." He nods at the kitchen. "Smells right."`, { alias: AL.tobias }),
  { jump: "end" },
  { label: "after" },
  NAR(`Tobias is leaning on the post at the foot of bungalow 6's steps with a mug of tea in his fist, watching the row settle down for the night.`),
  SAY("tobias", `"Mama does tea right. Three sugars, no questions."`),
  LEARN("tobias_like_7"),
  SAY("tobias", `"The kid in the coat's all right." Quietly. "Nobody's to bother him. I've said."`),
  LEARN("tobias_x_protects_sammy", "tobias_2"),
  { choice: [
    OPT(`"Said to whom?"`, [
      SAY("tobias", `"Whoever needed telling." He drinks his tea. "Nobody yet. Early days."`),
      NOTE("tobias", "Looks out for Sammy, quietly.") ]),
    OPT(`"Three sugars?"`, [
      SAY("tobias", `"Three." A level look. "Four's greedy. Two's for people who've never been cold."`),
      NOTE("tobias", "Takes his tea with three sugars.") ])
  ] },
  { label: "end" }
], [
  SAY("tobias", `"Night, Vance."`)
]);

TALK("tobias", "day2", [
  SAY("tobias", `"Bottom block on the board." He doesn't seem to mind. "Nobody looks down. Handy."`),
  SAY("tobias", `"There's a speech at nine. Charter, they call it. Somebody always reads the small print." A pause. "Never me."`, { when: (s) => s.minutes < 600 }),
  SAY("tobias", `"Signed a paper this morning nobody read. Except the rulebook girl. She read the lot, and signed last."`, { when: (s) => s.minutes >= 600 }),
  { choice: [
    OPT(`"What do you make of the place so far?"`, [
      SAY("tobias", `"Club for fat cats." Mild, not angry. "Said so to a man in a turtleneck. He said 'noted'." A pause. "Liked him for it."`),
      LEARN("tobias_4"),
      NOTE("tobias", "Calls the Academy 'a club for fat cats', and says so to the staff.") ]),
    OPT(`"The bottom's not so bad."`, [
      SAY("tobias", `"Bottom's where you start." He looks up the hill, toward the white tower. "Up's where they keep things."`) ])
  ] }
], [
  SAY("tobias", `"Vance." A nod.`)
]);

TALK("tobias", "classes", [
  SAY("tobias", `"Coach had us stand in a line before we touched a card." A pause. "She knows how to stand. You can tell who's boxed."`, { when: D(3) }),
  SAY("tobias", `"Coach says I hold cards like I'm going to hit someone with them." He flexes his scarred knuckles. "Fair."`, { when: NOT(D(3)) }),
  SAY("tobias", `"Rest of it's talking. Lot of talking, in a nice room, by people who've always had a nice room."`),
  { choice: [
    OPT(`"You box?"`, [
      SAY("tobias", `"Did. Church club, back home." He touches the bent bridge of his nose, briefly. "This was a lad called Dougie. Good left. Better than mine."`),
      LEARN("tobias_x_boxing", "tobias_like_5"),
      AFF("tobias", 1, "Asked about the boxing"),
      NOTE("tobias", "Learned to box at a church club back home. The nose was a boy called Dougie, who had a good left.") ]),
    OPT(`"The talking's the point, though."`, [
      SAY("tobias", `"For them." Not unkindly. "For me the point's the table. The table doesn't care who you are."`) ])
  ] }
], [
  SAY("tobias", `"Table doesn't care."`)
]);

TALK("tobias", "club_fair", [
  SAY("tobias", `"Lot of wallets on trestles." He is standing with his hands in his pockets. "Somebody's got to keep an eye."`, { when: FAIR_ON }),
  SAY("tobias", `"No boxing club at the fair." A pause. "Watched the wallets instead. Rare lot leave them on the tables like nobody's ever been poor."`, { when: NOT(FAIR_ON) }),
  SAY("tobias", `"Signed nothing. Clubs are for people with spare evenings."`),
  LEARN("tobias_x_no_clubs"),
  { choice: [
    OPT(`"Keep an eye for whom?"`, [
      SAY("tobias", `"For them." Level as ever. "They won't."`) ]),
    OPT(`"You should start a boxing club."`, [
      SAY("tobias", `"Who'd come?" He thinks. "Ed. Ed'd come, and get hit, and say thank you." A rare, crooked half-smile. "Might be worth it."`),
      AFF("tobias", 1, "Suggested a boxing club") ])
  ] }
], [
  SAY("tobias", `"Wallets." He nods at the trestles. "Still there."`)
]);

TALK("tobias", "bonfire", [
  NAR(`Tobias is sitting on a rock just outside the ring of logs, back to the dune, where he can see the whole fire and both ways along the beach.`, { when: BONF_ON }),
  SAY("tobias", `"Fiona's doing a story later." He does not look at you. "Heard she's good."`, { when: BONF_ON }),
  NAR(`Tobias is raking ash over the last of the embers with the side of his boot, slowly and thoroughly, though nobody asked him to.`, { when: NOT(BONF_ON) }),
  SAY("tobias", `"Fiona's story." A long pause. "Proper ending. Don't often get one of them."`, { when: NOT(BONF_ON) }),
  Object.assign(LEARN("fiona_x_ghost_story"), { when: NOT(BONF_ON) }),
  { choice: [
    OPT(`"Come and sit by the fire."`, { when: BONF_ON, steps: [
      SAY("tobias", `"Here's fine." A pause. "I can see who's coming."`),
      LEARN("tobias_x_back_to_wall"),
      NOTE("tobias", "Sits with his back to a wall, and counts the ways out of a place.") ] }),
    OPT(`"Want a marshmallow?"`, { when: BONF_ON, steps: [
      SAY("tobias", `"Go on, then." He takes it and burns it, thoroughly and on purpose. "Ta."`),
      AFF("tobias", 1, "Brought me a marshmallow") ] }),
    OPT(`"You liked it."`, { when: NOT(BONF_ON), steps: [
      SAY("tobias", `"It had a proper ending."`),
      NAR(`He looks at the ash. That, it seems, is all that is going to be said on the subject.`) ] }),
    OPT(`"Thanks for clearing up."`, { when: NOT(BONF_ON), steps: [
      SAY("tobias", `"Fire left alone finds something to eat." A shrug. "Better it's sand."`) ] })
  ] }
], [
  SAY("tobias", (s) => BONF_ON(s) ? `"Here's fine."` : `"Ash is ash."`)
]);

TALK("tobias", "town", [
  NAR(`Tobias is standing in front of the pawnshop window with his hands in his pockets, reading the price tags like a menu.`, { when: AND(D(6), T(0, 1080)) }),
  SAY("tobias", `"Watch in the window. Forty. Worth ninety." A pause. "Somebody needed the forty."`, { when: AND(D(6), T(0, 1080)) }),
  Object.assign(LEARN("tobias_habit"), { when: AND(D(6), T(0, 1080)) }),
  SAY("tobias", `"Went into town." A pause. "Pawnshop's got a watch in the window. Forty. Worth ninety. Somebody needed the forty."`, { when: NOT(AND(D(6), T(0, 1080))) }),
  Object.assign(LEARN("tobias_habit"), { when: NOT(AND(D(6), T(0, 1080))) }),
  { choice: [
    OPT(`"Are you going to buy it?"`, [
      SAY("tobias", `"No." He looks at it a moment longer. "Nobody should buy it. Whoever pawned it should get it back."`),
      LEARN("tobias_2"),
      AFF("tobias", 1, "Asked about the watch") ]),
    OPT(`"How do you know what it's worth?"`, [
      SAY("tobias", `"Grew up near a lot of windows like that one." Perfectly level. "You learn prices. Or you learn going without."`) ])
  ] }
], [
  SAY("tobias", `"Forty."`)
]);

TALK("tobias", "beach", [
  NAR(`Tobias is sitting above the tide line in his hoodie, beside a heap of other people's bags and towels, watching the heap.`, { when: BEACH_ON }),
  SAY("tobias", `"Watching the bags." He doesn't look up. "Rare lot leave them anywhere. Same as at the domes."`, { when: BEACH_ON }),
  Object.assign(LEARN("tobias_x_watches_bags"), { when: BEACH_ON }),
  NAR(`Tobias is shaking the sand out of somebody else's towel, very thoroughly, and folding it into a square.`, { when: NOT(BEACH_ON) }),
  SAY("tobias", `"Every bag went home with the right person." A pause. "Nothing missing. I checked."`, { when: NOT(BEACH_ON) }),
  Object.assign(LEARN("tobias_x_watches_bags"), { when: NOT(BEACH_ON) }),
  { choice: [
    OPT("Sit down and watch the bags with him.", { when: BEACH_ON, steps: [
      NAR(`You sit. He shifts over an inch, which from Tobias is a speech. For half an hour you watch the bags together, and nobody touches them.`),
      AFF("tobias", 2, "Watched the bags with me"),
      { time: 25 } ] }),
    OPT(`"Don't you want to swim?"`, [
      SAY("tobias", `"Can't." A pause. "Can, actually. Don't. Somebody's got to sit with the bags."`) ])
  ] }
], [
  SAY("tobias", `"Bags."`)
]);

TALK("tobias", "week2", [
  SAY("tobias", `"Up six on the sheet." A pause. "Took it off a Spectral lad. He'll miss it." Something that is nearly a smile. "Good."`),
  LEARN("tobias_x_week1_rise"),
  SAY("tobias", `"Laundry's full of bungalow five's shirts again. Somebody keeps folding them."`),
  { choice: [
    OPT(`"It's you, isn't it? Folding them."`, [
      SAY("tobias", `"Couldn't say." Perfectly calm. "Don't tell them. They'll leave more."`),
      LEARN("tobias_x_folds_laundry"),
      NOTE("tobias", "Folds other people's forgotten laundry and won't admit to it.") ]),
    OPT(`"Six places is good going."`, [
      SAY("tobias", `"Six is a start." He looks up the hill. "I'm patient."`) ])
  ] }
], [
  SAY("tobias", `"Vance."`)
]);

TALK("tobias", "tod", [
  SAY("tobias", `"Whatever Freya says about last night." A pause. "I was working."`),
  LEARN("tobias_x_working", "freya_x_tobias_tally"),
  SAY("tobias", `"You asked one question too many, Vance." No heat in it. "I've forgotten it. Mostly."`, { when: F("tod_pried_tobias") }),
  SAY("tobias", `"You took my answer and left it where it was. Not many do that."`, { when: AND(F("tod_asked_tobias"), NF("tod_pried_tobias")) }),
  SAY("tobias", `"That dare." He shakes his head slowly. "Cost me more than a truth would've."`, { when: AND(F("tod_dared_tobias"), NF("tod_pried_tobias")) }),
  SAY("tobias", `"Good fire. Good story at the end. Nobody went too far."`, { when: AND(NF("tod_asked_tobias"), NF("tod_dared_tobias"), NF("tod_pried_tobias")) }),
  { choice: [
    OPT(`"Working at what, exactly?"`, [
      SAY("tobias", `"Sitting." Absolutely deadpan. "It's a full-time job, round Freya."`) ]),
    OPT(`"Your ears went red."`, [
      SAY("tobias", `"Didn't." A long pause. "Tell anyone and I'll deny it till I die."`),
      AFF("tobias", 1, "Teased me fair") ])
  ] }
], [
  SAY("tobias", `"Working."`)
]);

// ══════════ Dmitri (Bungalow 6) ══════════
// Bilanz: 1–2 (Runde 1 gegen Bell, Runde 2 gegen Reyes gewonnen, „yawned on lethal“); gegen Rowan in Runde 3: 1–2 bzw. 2–1.
// Tagsüber langsam und karg, ab etwa 20 Uhr wach, warm und trocken (NIGHT).
const NIGHT = (s) => s.minutes >= 1200 || s.minutes < 330;

TALK("dmitri", "post_placement", [
  NAR(`Down on the sand behind the row, somebody has slung a hammock between two palms, and Dmitri is in it under his blanket, though the afternoon is hot enough to cook on.`),
  SAYA("dmitri", `"Dmitri." He doesn't open his eyes. "One word. Paid for."`),
  MET("dmitri", "Dmitri Volkov"),
  SAY("dmitri", `"You beat me in the last one." A long pause. "Fairly. I was awake for most of it."`, { when: AND(R3("dmitri"), WON("placement_r3")) }),
  Object.assign(LEARN("dmitri_x_placement"), { when: AND(R3("dmitri"), WON("placement_r3")) }),
  SAY("dmitri", `"I beat you." A faint smile, without opening his eyes. "At ten past four. I have been up since three. It helps more than you would think."`, { when: AND(R3("dmitri"), NOT(WON("placement_r3"))) }),
  Object.assign(LEARN("dmitri_x_placement", "dmitri_habit"), { when: AND(R3("dmitri"), NOT(WON("placement_r3"))) }),
  SAY("dmitri", `"One and two." A long pause. "I yawned on lethal against Reyes. He apologized to his binder. It was very moving."`, { when: NOT(R3("dmitri")) }),
  Object.assign(LEARN("dmitri_x_placement"), { when: NOT(R3("dmitri")) }),
  SAY("dmitri", `"Before evening I am a rumor." A pause. "Come back after dark. I will be a person."`),
  LEARN("dmitri_x_night_person"),
  { choice: [
    OPT(`"Do you ever sleep?"`, [
      SAY("dmitri", `"Rumor." One eye opens, considers you, and closes again. "I have heard of it."`), LEARN("dmitri_8") ]),
    OPT("Let him rest.", [
      NAR(`As you go, without opening his eyes, he lifts one hand about an inch off the blanket, which you understand to be a wave.`) ])
  ] }
], [
  SAY("dmitri", `"Still a rumor."`)
]);

TALK("dmitri", "evening1", [
  { when: SUPPED, jump: "after" },
  SAY("dmitri", `"Ah." He sits up in the blanket, as if somebody had switched him on. "Evening. Better. Go and eat. I will be here after."`, { alias: AL.dmitri }),
  { jump: "end" },
  { label: "after" },
  NAR(`On the porch of bungalow 6, Dmitri is sitting in a sagging chair with the blanket round his shoulders and a dented steel thermos on the boards. In the dark he looks ten years more awake.`),
  SAY("dmitri", `"Tea?" He is already pouring. "It is strong enough to stand a spoon in. I have tested this. The spoon stood."`),
  LEARN("dmitri_5", "dmitri_1"),
  { choice: [
    OPT("Take the tea.", [
      NAR(`It is very hot, very black and very strong, and it tastes faintly of smoke. You feel it arrive in your fingertips.`),
      SAY("dmitri", `"Good. Now you can stay up as long as I do." A pause. "That is a joke. Nobody can."`),
      AFF("dmitri", 2, "Shared the tea"),
      NOTE("dmitri", "Sits up on the porch of bungalow 6 every night with a blanket and a thermos, and shares his tea with anyone awake.") ]),
    OPT(`"Don't you sleep?"`, [
      SAY("dmitri", `"Morning is a rumor." He hears himself. "I said that at supper. I will need new material."`) ])
  ] },
  { label: "end" }
], [
  SAY("dmitri", `"Still hot." He tips the thermos at you.`)
]);

TALK("dmitri", "day2", [
  SAY("dmitri", `"The board." A long pause. "I am on it. Somewhere. I will look after dark, when it is interesting."`, { when: (s) => s.minutes < 600 }),
  SAY("dmitri", `"Orientation." Every word paid for. "I attended. My body did. My eyes were open the whole time. That is a skill."`, { when: (s) => s.minutes >= 600 && !NIGHT(s) }),
  Object.assign(LEARN("dmitri_2"), { when: (s) => s.minutes >= 600 && !NIGHT(s) }),
  SAY("dmitri", `"Ah. Evening." He sits up. "At Orientation I slept with my eyes open for forty minutes. The man next to me said I looked very engaged."`, { when: NIGHT }),
  Object.assign(LEARN("dmitri_2"), { when: NIGHT }),
  SAY("dmitri", `"Sammy has covered our mirror with a black cloth. He lifts the corner to practice his face." A pause. "I pretend to be asleep. I am very good at it."`),
  LEARN("sammy_3"),
  { choice: [
    OPT(`"You sleep with your eyes open?"`, [
      SAY("dmitri", `"In lectures." Gravely. "It is a gift from the north. Where I am from, you learn to look awake in the dark."`),
      LEARN("dmitri_2", "dmitri_7"),
      NOTE("dmitri", "Sleeps through morning lectures with his eyes open.") ]),
    OPT(`"What's the row like at night?"`, [
      SAY("dmitri", `"Everyone comes home sometime." A long, slow look along the row. "I notice. I don't repeat."`),
      LEARN("dmitri_3"),
      AFF("dmitri", 1, "Asked about the nights") ])
  ] },
  NOTE("sammy", "Has covered the mirror in bungalow 6 with a black cloth, and lifts the corner to practice his expression.")
], [
  SAY("dmitri", `"Evidence of morning: still none."`)
]);

TALK("dmitri", "classes", [
  SAY("dmitri", `"First lecture at nine." A pause. "Nine. They do it on purpose."`, { when: D(3) }),
  SAY("dmitri", `"Card design on Fridays." Something wakes up in his face. "Chuck lost his notes and taught from a napkin. Best class of the week."`, { when: NOT(D(3)) }),
  SAY("dmitri", `"I sat next to Nathan. He drew a crab. I watched the crab. The crab was more awake than I was."`),
  LEARN("nathan_x_crab_notes"),
  { choice: [
    OPT(`"I'll nudge you if the professor looks over."`, [
      SAY("dmitri", `"…You would do that?" One eye opens. "Then I will make you tea at three in the morning for a week. That is the exchange rate."`),
      AFF("dmitri", 2, "Offered to cover for me") ]),
    OPT(`"Maybe try going to bed earlier?"`, [
      SAY("dmitri", `"Ah." A long, patient pause. "Everybody says this. Nobody has ever been right."`),
      LEARN("dmitri_dislike_6"),
      AFF("dmitri", -1, "Told me to go to bed earlier") ])
  ] }
], [
  SAY("dmitri", `"Nine. On purpose."`)
]);

TALK("dmitri", "club_fair", [
  SAY("dmitri", `"Astronomy club." He has his blanket over his head like a hood. "They meet on clear Wednesdays. At night. Finally, a club with civilized hours."`, { when: FAIR_ON }),
  Object.assign(LEARN("dmitri_x_clubs"), { when: FAIR_ON }),
  SAY("dmitri", `"Nathan joined too. He wants evidence. I want the dark. We will get along."`, { when: FAIR_ON }),
  Object.assign(LEARN("nathan_x_clubs"), { when: FAIR_ON }),
  SAY("dmitri", `"I joined astronomy. Clear Wednesdays, at night." A long pause. "Nathan joined too. For the aliens. It will be a lively club."`, { when: NOT(FAIR_ON) }),
  Object.assign(LEARN("dmitri_x_clubs", "nathan_x_clubs"), { when: NOT(FAIR_ON) }),
  SAY("dmitri", `"The observatory is padlocked, they say. So they meet on the roof of the lab. I have already looked at the roof."`, { when: NOT(FAIR_ON) }),
  { choice: [
    OPT(`"Will you be looking for anything in particular?"`, [
      SAY("dmitri", `"The moon." Simply. "My deck waits for it. So do I. I am good at waiting. It is the only thing insomnia teaches."`),
      LEARN("dmitri_4"),
      NOTE("dmitri", "His deck waits for its full moon and then does everything; he says waiting is the one thing insomnia teaches.") ]),
    OPT(`"Put my name down too."`, { when: NF("talk_dmitri_astronomy"), steps: [
      SAY("dmitri", `"Clear Wednesdays." He writes your name on the sheet himself, in very small, very neat capitals. "Bring a blanket. Mine is not for sharing. Mostly."`),
      TELL("dmitri", "rowan_x_astronomy_club"),
      AFF("dmitri", 1, "Joined the astronomy club"),
      { flag: "talk_dmitri_astronomy" } ] })
  ] }
], [
  SAY("dmitri", `"Clear Wednesdays."`)
]);

TALK("dmitri", "bonfire", [
  NAR(`Dmitri sits on a log at the back of the fire with his blanket and his thermos, wide awake: the only person on the beach who looks more alive as the sun goes down.`, { when: BONF_ON }),
  SAY("dmitri", `"I like a fire. It is a small, warm night inside the big one."`, { when: BONF_ON }),
  SAY("dmitri", `"Freya is conducting the singing with a bottle. She is very good." A sip of tea. "Somebody will see that she gets home."`, { when: BONF_ON }),
  Object.assign(LEARN("freya_x_bonfire_singing", "dmitri_6"), { when: BONF_ON }),
  SAY("dmitri", `"The fire went down at fourteen minutes past ten. The Tower people walked up the path at twenty past, in threes." A pause. "Nobody walked alone. Good."`, { when: NOT(BONF_ON) }),
  Object.assign(LEARN("dmitri_habit"), { when: NOT(BONF_ON) }),
  { choice: [
    OPT(`"Will you tell a story, when the shell comes round?"`, { when: BONF_ON, steps: [
      SAY("dmitri", `"No. I listen." A pause. "At night people tell the truth without a shell. I only have to be awake."`) ] }),
    OPT("Sit beside him a while.", { when: BONF_ON, steps: [
      NAR(`He shifts his thermos to make room. For a while the two of you just watch the fire, and he is, it turns out, very good company: he says one dry thing every four minutes, and every one of them lands.`),
      AFF("dmitri", 1, "Sat with me") ] }),
    OPT(`"Who walked whom home?"`, { when: NOT(BONF_ON), steps: [
      SAY("dmitri", `"Everybody got home." Mild, and final. "That is the only part that matters."`),
      LEARN("dmitri_3"),
      AFF("dmitri", 1, "Didn't push") ] }),
    OPT(`"You were up all night again."`, { when: NOT(BONF_ON), steps: [
      SAY("dmitri", `"Somebody has to be." He offers you the thermos. "It might as well be someone with tea."`) ] })
  ] }
], [
  SAY("dmitri", (s) => BONF_ON(s) ? `"Small warm night."` : `"Everybody got home."`)
]);

TALK("dmitri", "town", [
  SAY("dmitri", `"Town." A long pause. "In daylight. I will go when it is dark. The market opens at dusk; it is the only sensible kind of market."`, { when: AND(D(6), T(0, 1110)) }),
  SAY("dmitri", `"The Night Market." He looks around as if he had come home. "Lanterns, smoke, nobody in a hurry. This is my country."`, { when: MARKET_ON }),
  SAY("dmitri", `"The woman in the tent at the market told me I would sleep well one day." A pause. "I asked her which day. She charged me again."`, { when: AND(NOT(MARKET_ON), OR(NOT(D(6)), T(1290, 1440))) }),
  { choice: [
    OPT(`"What would you buy, if you came?"`, { when: AND(D(6), T(0, 1110)), steps: [
      SAY("dmitri", `"Tea. Black, from the stall by the boats. Nothing else." A pause. "I don't need much. I need it at night."`), LEARN("dmitri_like_2") ] }),
    OPT(`"Walk round with me?"`, { when: MARKET_ON, steps: [
      SAY("dmitri", `"Yes." No hesitation at all, which from Dmitri is a speech. "I will show you the stall with the foreign printings. Nobody can read them. That is why they are beautiful."`),
      AFF("dmitri", 1, "Walked the market with me") ] }),
    OPT(`"Did she say anything else?"`, { when: AND(NOT(MARKET_ON), OR(NOT(D(6)), T(1290, 1440))), steps: [
      SAY("dmitri", `"That I have a friend who talks in his sleep." A pause. "A lucky guess. Half the row does."`) ] })
  ] }
], [
  SAY("dmitri", `"The only sensible market."`)
]);

TALK("dmitri", "beach", [
  NAR(`Dmitri is asleep in the deepest shade on the beach, under his blanket, with his thermos stuck upright in the sand like a flag. A small crab is investigating his foot.`, { when: BEACH_ON }),
  Object.assign(LEARN("dmitri_x_slept_beach_day"), { when: BEACH_ON }),
  SAY("dmitri", `"…Wake me at sunset."`, { when: BEACH_ON }),
  SAY("dmitri", `"I slept through Beach Day." Deeply content. "It was the best Beach Day of my life."`, { when: NOT(BEACH_ON) }),
  Object.assign(LEARN("dmitri_x_slept_beach_day"), { when: NOT(BEACH_ON) }),
  { choice: [
    OPT("Move the crab.", { when: BEACH_ON, steps: [
      NAR(`You lift the crab off his foot and set it down by the water, where it goes about its business, offended.`),
      SAY("dmitri", `"Thank you." He has not opened his eyes. "He had been there since half past two. We had an understanding."`),
      LEARN("dmitri_habit"),
      AFF("dmitri", 1, "Moved the crab") ] }),
    OPT("Leave him be.", { when: BEACH_ON, steps: [
      { show: "nathan" },
      NAR(`You leave him to it. Somewhere behind you Nathan lands a cannonball, and the whole beach cheers. Dmitri does not stir.`) ] }),
    OPT(`"You missed the volleyball."`, { when: NOT(BEACH_ON), steps: [
      SAY("dmitri", `"I heard it." A pause. "Nathan won loudly. Inya won quietly. It sounded correct."`, { when: VB_WON2 }),
      SAY("dmitri", `"I heard it." A pause. "Nathan lost loudly. Inya lost very quietly. That one I worried about."`, { when: NOT(VB_WON2) }),
      LEARN("inya_x_volleyball") ] }),
    OPT("Leave him to the evening.", { when: NOT(BEACH_ON) })
  ] }
], [
  SAY("dmitri", `"Sunset."`)
]);

TALK("dmitri", "week2", [
  NAR(`Under the thermos there is a small stack of hand-cut index cards, each with a time penciled in one corner.`, { when: NIGHT }),
  Object.assign(LEARN("dmitri_10"), { when: NIGHT }),
  SAY("dmitri", `"Sit. Look. This one, three-twelve: bad. This one, three-forty: better." A pause. "I need someone to play against at three in the morning and tell me the truth."`, { when: NIGHT }),
  Object.assign(LEARN("dmitri_like_4"), { when: NIGHT }),
  SAY("dmitri", `"Daylight." He squints at it with distaste. "I designed three cards last night. In daylight they look like homework."`, { when: NOT(NIGHT) }),
  Object.assign(LEARN("dmitri_10"), { when: NOT(NIGHT) }),
  SAY("dmitri", `"Come back after ten. They look better by lamplight. Everything does."`, { when: NOT(NIGHT) }),
  { choice: [
    OPT(`"I could be awake at three."`, { when: NF("talk_dmitri_playtest"), steps: [
      SAY("dmitri", `"…Could you." He looks at you for a long moment, as if checking for a joke. "Then I will leave the porch light on."`),
      AFF("dmitri", 2, "Offered to playtest at night"),
      NOTE("dmitri", "Designs cards at night and numbers each hand-cut prototype with the minute he finished it."),
      { flag: "talk_dmitri_playtest" } ] }),
    OPT(`"Why the times in the corner?"`, [
      SAY("dmitri", `"So I know who I was when I made it." A pause. "Three-twelve is a tired person. Three-forty has had tea."`), LEARN("dmitri_10") ])
  ] }
], [
  SAY("dmitri", `"Three-forty is better."`)
]);

TALK("dmitri", "tod", [
  SAY("dmitri", `"The fire at the east end." He is looking along the row, not at you. "Lit at eight minutes to ten. The last of you came home at nineteen minutes to one."`),
  LEARN("dmitri_habit"),
  TELL("dmitri", "rowan_x_at_truth_or_dare"),
  SAY("dmitri", `"I saw nothing." A sip of tea. "That is what I will tell anyone who asks. It is what I always tell them."`),
  LEARN("dmitri_3"),
  { choice: [
    OPT(`"Thank you."`, [
      SAY("dmitri", `"For nothing." The faintest smile. "You are welcome. I am very good at nothing."`),
      AFF("dmitri", 1, "Thanked me for keeping quiet") ]),
    OPT(`"Did you want to come?"`, [
      SAY("dmitri", `"I was there." A pause. "From the porch. It is the best seat. Nobody asks me anything."`) ])
  ] }
], [
  SAY("dmitri", `"I saw nothing."`)
]);

// ══════════ Freddie (Spectral Tower, schwimmt hinter der Commons-Reihe) ══════════
// Nicht in der Bibel; Quelle sind die vorhandenen Szenen (Fähre, isle_freddie, welcome_supper, amb_freddie). Placements 1–2.
// Nennt Rowan „Jacketless“ bzw. „Jacket man“ (freddie_held_jacket). Der Strang Teobalt & Freddie (44) wird nicht berührt.
const FR_NAME = (s) => s.flags["freddie_held_jacket"] ? "Jacket man" : "Rowan";

TALK("freddie", "post_placement", [
  NAR(`Out on the lava shelf beyond the cove, among a hundred pools like spilled mirrors, Freddie is lying flat on her stomach with her goggles on and her nose an inch from the water.`),
  LEARN("freddie_x_tide_pools"),
  SAYA("freddie", `"You! Wildcard! Vance! I'm Freddie — Winifred Camara, but I answer to anything but Winifred. Spectral Tower, Game Design, and I've found a starfish."`),
  LEARN("freddie_x_winifred"),
  MET("freddie", "Winifred Camara"),
  SAY("freddie", `"Placements! One win, two losses. In the one I won, Mizune did everything and I just watched, like a proud aunt."`),
  LEARN("freddie_x_placement", "freddie_x_mizune"),
  SAY("freddie", `"The girl who beat me last, I've drawn as an eel. It's a compliment. Eels are tremendous."`),
  LEARN("freddie_x_draws_creatures"),
  { choice: [
    OPT(`"What's in the pool?"`, [
      SAY("freddie", `"A blue starfish. BLUE. Holding perfectly still so I'll think it's a rock." She doesn't look up. "I'm not falling for it. I've got five brothers."`),
      LEARN("freddie_x_five_brothers"),
      AFF("freddie", 1, "Looked in the pool") ]),
    OPT(`"Aren't you due at the Tower for dinner?"`, [
      SAY("freddie", `"There's a man up there who pours your water." A shudder. "I'm going to the Commons. Mama Odalys doesn't pour anything. She puts it down, very hard."`), LEARN("freddie_x_prefers_commons") ])
  ] }
], [
  SAY("freddie", `"Shh. It moved. It definitely moved. I'm calling it Gerald."`)
]);

TALK("freddie", "evening1", [
  { when: SUPPED, jump: "after" },
  SAY("freddie", (s) => `"${FR_NAME(s)}! Is this the way to the Commons supper? Don't answer, I can smell it. My nose has never let me down. Except once, with a whale."`, { alias: AL.freddie }),
  { jump: "end" },
  { label: "after" },
  NAR(`Freddie is sitting at the water's edge behind the row with her boots off and her hair still wet, in no hurry at all to go back up the hill to the Tower.`),
  SAY("freddie", `"Two helpings! And nobody poured anything. Mama just put it down and looked at me until I ate it."`),
  SAY("freddie", `"I explained the octopus to the bench. The bench didn't care." A pause. "The bench was wrong."`),
  LEARN("freddie_x_octopus"),
  { choice: [
    OPT(`"Tell me about the octopus, then."`, [
      SAY("freddie", `"Three hearts!" Instantly, delighted. "Blue blood! Brains in its arms! It tastes things with its ARMS!"`),
      SAY("freddie", `"I'm making it a card. It plays three things at once, and they all have opinions."`),
      LEARN("freddie_x_octopus"),
      AFF("freddie", 2, "Asked about the octopus") ]),
    OPT(`"Will you get back up to the Tower all right?"`, [
      SAY("freddie", `"I could swim it. I won't. There's a path and a lamp." She grins. "And a concierge who'll look at my feet. I'll wipe them. Probably."`), LEARN("freddie_x_swims_everywhere") ])
  ] },
  { label: "end" }
], [
  SAY("freddie", `"Three hearts. THREE."`)
]);

TALK("freddie", "day2", [
  SAY("freddie", `"The board's got me in the hundred-and-thirties! I've never been in the hundred-and-thirties of anything. It's like being a very old lady."`, { when: (s) => s.minutes < 700 }),
  SAY("freddie", `"Our tour had a boy in a waistcoat who said 'by invitation' nine times. I counted. So I'm inviting you to the tide pools instead. Standing invitation."`, { when: (s) => s.minutes >= 700 }),
  Object.assign(LEARN("freddie_x_tide_pools"), { when: (s) => s.minutes >= 700 }),
  { choice: [
    OPT(`"I accept the invitation."`, [
      SAY("freddie", `"Brilliant! Bring something to hold. There's always something to hold."`),
      AFF("freddie", 1, "Accepted the invitation") ]),
    OPT(`"What's the Tower actually like?"`, [
      SAY("freddie", `"Quiet. Carpet everywhere, even where carpet shouldn't be. A pool on the terrace with corners." A pause. "I come down here for the noise."`), LEARN("freddie_x_prefers_commons") ])
  ] }
], [
  SAY("freddie", `"Standing invitation!"`)
]);

TALK("freddie", "classes", [
  SAY("freddie", `"First design class! They gave us a blank frame and said 'a creature'. I drew a hermit crab. The girl with ink on her fingers said 'cost?' I said 'a shell'."`, { when: D(3) }),
  Object.assign(LEARN("freddie_x_crab_card"), { when: D(3) }),
  SAY("freddie", `"Card design with Chuck! He looked at my crab and said, 'Ah, a squatter.' That's EXACTLY it. Nobody else got that he's a squatter."`, { when: NOT(D(3)) }),
  Object.assign(LEARN("freddie_x_crab_card"), { when: NOT(D(3)) }),
  SAY("freddie", `"Cost is the hard part. Everything in the sea costs exactly what it costs. Nobody gets a discount."`),
  { choice: [
    OPT(`"What would the crab cost?"`, [
      SAY("freddie", `"One. Plus something you were going to throw away anyway." She nods slowly. "That's good. That might be a real card. Don't tell anyone, they'll steal it."`),
      AFF("freddie", 1, "Helped with the crab card") ]),
    OPT(`"Draw me something."`, [
      NAR(`She has the rubber notebook out before you've finished asking. Six lines, and there you are: as a crab, rather well-meaning, with one claw raised as if to ask a question.`),
      SAY("freddie", `"There. That's you. Don't argue, it's science."`),
      LEARN("freddie_x_draws_creatures"),
      AFF("freddie", 1, "Asked for a drawing") ])
  ] }
], [
  SAY("freddie", `"A squatter! Exactly!"`)
]);

TALK("freddie", "club_fair", [
  SAY("freddie", `"Swim squad! Sunny wrote my name down before I'd finished saying it. I think she's been waiting for me since the ferry."`, { when: FAIR_ON }),
  Object.assign(LEARN("freddie_x_clubs"), { when: FAIR_ON }),
  SAY("freddie", `"I'm on the swim squad! Sunny says I'm 'a liability with good lungs'. I'm having it embroidered. In my head."`, { when: NOT(FAIR_ON) }),
  Object.assign(LEARN("freddie_x_clubs"), { when: NOT(FAIR_ON) }),
  SAY("freddie", `"Also, I asked the outdoor club whether the sea counts as outdoors. They had a meeting about it. On the spot."`),
  { choice: [
    OPT(`"Does it count?"`, [
      SAY("freddie", `"They said 'technically'." She looks delighted. "I love 'technically'. 'Technically' is a door."`) ]),
    OPT(`"Sunny's been keeping an eye on you, hasn't she?"`, [
      SAY("freddie", `"Since the ferry! She counts how long I stay under. So I stay down a bit longer each time, to keep her interested."`),
      LEARN("freddie_x_stays_under"),
      NOTE("freddie", "Stays under a little longer each time the lifeguard counts, 'to keep her interested'.") ])
  ] }
], [
  SAY("freddie", `"Technically!"`)
]);

TALK("freddie", "bonfire", [
  SAY("freddie", `"I came down from the Tower by sea! It's quicker!" A pause, dripping. "It is not quicker."`, { when: BONF_ON }),
  Object.assign(LEARN("freddie_x_swims_everywhere"), { when: BONF_ON }),
  SAY("freddie", `"If I get the talking shell I'm telling them about the octopus again. They'll be nicer about it by firelight. Fire makes people kind."`, { when: BONF_ON }),
  SAY("freddie", `"Best bonfire! I swam home afterwards. Not all the way. Partway. Then the path."`, { when: NOT(BONF_ON) }),
  Object.assign(LEARN("freddie_x_swims_everywhere"), { when: NOT(BONF_ON) }),
  SAY("freddie", `"I got the talking shell and told them about the octopus again. They were much nicer about it. Fire makes people kind."`, { when: NOT(BONF_ON) }),
  Object.assign(LEARN("freddie_x_octopus"), { when: NOT(BONF_ON) }),
  { choice: [
    OPT(`"Want a towel?"`, { when: BONF_ON, steps: [
      SAY("freddie", `"Do I — yes. YES. You're a good man. Hold my goggles."`),
      NAR(`You hand her a towel off the nearest log. She wraps it round herself like a cape and sits down by the fire, steaming gently.`),
      AFF("freddie", 2, "Gave me a towel") ] }),
    OPT(`"Fire makes people kind?"`, [
      SAY("freddie", `"And sleepy. And honest. Three of the best things at once." A pause. "Like an octopus."`) ])
  ] }
], [
  SAY("freddie", `"Not quicker! Never quicker!"`)
]);

TALK("freddie", "town", [
  SAY("freddie", `"The fish market had an octopus the color of a bruise. I named him. Then they SOLD him." A pause. "I'm in mourning until lunch."`, { when: D(6) }),
  Object.assign(LEARN("freddie_x_octopus"), { when: D(6) }),
  SAY("freddie", `"Town was wonderful. They sold my octopus. I've forgiven them, but I'm drawing them all with very small eyes."`, { when: NOT(D(6)) }),
  SAY("freddie", `"And my sketchbooks came on the Saturday boat! Waterproof ones! Seven! I can draw UNDERWATER now."`),
  LEARN("freddie_x_waterproof_books"),
  { choice: [
    OPT(`"What will you draw first?"`, [
      SAY("freddie", `"The bottom of the cove. Nobody's ever drawn the bottom of the cove. It's been lying there for ages, being ignored."`),
      AFF("freddie", 1, "Asked what I'll draw"),
      NOTE("freddie", "Her waterproof sketchbooks came on the Saturday ferry; she means to draw underwater.") ]),
    OPT(`"Sorry about the octopus."`, [
      SAY("freddie", `"Thank you." Quite seriously. "He had a good face. I got him down before they wrapped him."`) ])
  ] }
], [
  SAY("freddie", `"Underwater!"`)
]);

TALK("freddie", "beach", [
  NAR(`Freddie is swimming out to the rock and back, out and back, like a needle sewing the cove together. She comes up beside you streaming, goggles pushed up.`, { when: BEACH_ON }),
  Object.assign(LEARN("freddie_x_swims_everywhere"), { when: BEACH_ON }),
  NAR(`Freddie is lying on the warm sand with her arms flung out, crusted with salt and perfectly happy.`, { when: NOT(BEACH_ON) }),
  SAY("freddie", `"Four times to the rock! Sunny whistled at me twice, and both times she was smiling, so it doesn't count."`),
  SAY("freddie", `"Swim round the island with me! Not today. Soon. Two days, and we take sandwiches."`),
  LEARN("freddie_x_swim_island"),
  { choice: [
    OPT(`"Two days and sandwiches. Deal."`, { when: NF("talk_freddie_swim_deal"), steps: [
      SAY("freddie", `"DEAL!" She shakes your hand with a wet one. "I'm holding you to it. I'll draw it up as a contract. With a crab on it."`),
      AFF("freddie", 2, "Agreed to the swim"),
      { flag: "talk_freddie_swim_deal" } ] }),
    OPT(`"I'm not that strong a swimmer."`, [
      SAY("freddie", `"Nobody is, to start with. You start with the rock. Then the next rock." She points. "An island's just a lot of rocks in a row."`) ])
  ] }
], [
  SAY("freddie", `"Two days! Sandwiches!"`)
]);

TALK("freddie", "week2", [
  SAY("freddie", `"First weekly sheet, and I've gone UP! I beat a second-year on the Terraces. Mizune did it again. I just held the cards."`),
  LEARN("freddie_x_week1_rise", "freddie_x_mizune"),
  SAY("freddie", `"And I've drawn eleven creatures from the cove now. All waterproof. Some are probably cards. Some are probably just friends."`),
  LEARN("freddie_x_waterproof_books"),
  { choice: [
    OPT(`"Show me the eleven."`, [
      NAR(`She flips through the rubbery pages: an eel with a grudge, a starfish pretending to be a rock, a hermit crab in a bottle cap worn at a rakish angle.`),
      SAY("freddie", `"That's the bottle-cap crab. He lives under bungalow four. He has an address."`),
      AFF("freddie", 1, "Looked at the drawings") ]),
    OPT(`"Which ones are cards?"`, [
      SAY("freddie", `"The ones that would cheat." Without hesitating. "Cards always cheat a little. That's what makes them cards."`) ])
  ] }
], [
  SAY("freddie", `"Twelve now! A new one this morning!"`)
]);

TALK("freddie", "tod", [
  SAY("freddie", `"I heard singing from the cove at midnight! Was that you lot? I was in the Tower bath. It's like a rowing boat. I could hear you through the window."`),
  SAY("freddie", `"Fiona didn't ask me. I'd have been dreadful at it. I tell everybody everything anyway, so there's nothing left to dare."`),
  LEARN("freddie_x_no_secrets"),
  { choice: [
    OPT(`"You'd have been good at the dares."`, [
      SAY("freddie", `"I'd have swum somewhere! At night! Sunny would have had a fit." She looks thoughtful. "Next time."`) ]),
    OPT(`"Nothing left at all?"`, [
      SAY("freddie", `"Five brothers. Nothing about me has been private since I was four." She grins. "It's very freeing."`),
      LEARN("freddie_x_five_brothers"),
      AFF("freddie", 1, "Asked") ])
  ] }
], [
  SAY("freddie", `"A rowing boat! With taps!"`)
]);

// ══════════ Plätze ══════════
// [Figur, Tag, Ort der Geschichte (lid), [Karte, x, y], Bedingung]. Je Figur gilt die ERSTE Zeile, deren Bedingung passt; darum
// stehen die Ereignisse (Club Fair, Bonfire, Stadt, Strand) vor den Tagesplätzen. Die Tagesplätze ab Tag 2 füllen die Lücken im
// Tagesplan von 91-ambient.js (dessen Zeilen weichen von selbst, sobald hier ein Platz derselben Figur gilt).
const POST = EP("post_placement");
const EVE = AND(EP("evening1"), T(1080, 1380));
const EVE_AFTER = AND(EVE, SUPPED);                                   // nach dem Welcome Supper (Viktor kommt erst dann zurück)
const FAIR = AND(D(3), T(870, 1020));                                 // Club Fair, Quad
const BONF = AND(D(5), T(1140, 1335));                                // Bonfire Mixer, Bonfire Pit
const TOWN = AND(D(6), T(600, 1080));                                 // Stadtsamstag, Port Mulligan
const MARKET = AND(D(6), T(1110, 1290));                              // Night Market, alter Zollhof am Hafen
const BEACH = AND(D(7), T(840, 1020));                                // Beach Day, Driftwood Cove
const DAY2 = (a, b) => AND(FROM(2), T(a, b));
const SPOTS = [
  // ── Nathan ── (bis 18:00 in Bungalow 7, 00-world.js; 07:00–07:40 und ab 21:00 im Zimmer, 91-ambient.js)
  ["nathan", "eve", "commons_beach", ["commons", 49, 23], EVE],
  ["nathan", "fair", "quad", ["campus_core", 32, 30], FAIR],
  ["nathan", "bonf", "bonfire_pit", ["commons", 48, 33], BONF],
  ["nathan", "town", "main_street", ["town_north", 34, 23], TOWN],
  ["nathan", "market", "night_market", ["harbour", 33, 17], MARKET],
  ["nathan", "beach", "beach_cove", ["tide", 46, 31], BEACH],
  ["nathan", "board", "quad", ["campus_core", 37, 31], DAY2(460, 500)],
  ["nathan", "terr", "duel_terraces", ["campus_west", 57, 48], DAY2(660, 840)],
  ["nathan", "row", "commons_beach", ["commons", 50, 24], DAY2(840, 1080)],
  ["nathan", "kitchen", "commons_kitchen", ["commons__0", 4, 6], DAY2(1080, 1170)],
  ["nathan", "pit", "bonfire_pit", ["commons", 48, 33], DAY2(1170, 1260)],
  // ── Baylee ── (bis 18:00 in Bungalow 7; 08:00–14:00 Gewächshaus, ab 21:30 im Zimmer)
  ["baylee", "eve", "commons_beach", ["commons", 50, 23], EVE],
  ["baylee", "fair", "quad", ["campus_core", 45, 23], FAIR],
  ["baylee", "bonf", "bonfire_pit", ["commons", 49, 35], BONF],
  ["baylee", "town", "harbor", ["harbour", 40, 37], AND(D(6), T(600, 840))],
  ["baylee", "beach", "beach_cove", ["tide", 42, 29], BEACH],
  ["baylee", "steps", "commons_beach", ["commons", 49, 25], DAY2(330, 480)],
  ["baylee", "shutters", "commons_beach", ["commons", 11, 22], DAY2(840, 1080)],
  ["baylee", "kitchen", "commons_kitchen", ["commons__0", 7, 4], DAY2(1080, 1170)],
  ["baylee", "porch", "commons_beach", ["commons", 50, 23], DAY2(1170, 1290)],
  // ── Ed ── (07–11 Reihe, 12–14 Arcade, ab 18:00 Main Street)
  ["ed", "post", "beach_cove", ["tide", 53, 26], POST],
  ["ed", "eve", "commons_beach", ["commons", 36, 22], EVE],
  ["ed", "fair", "quad", ["campus_core", 26, 31], FAIR],
  ["ed", "bonf", "bonfire_pit", ["commons", 46, 35], BONF],
  ["ed", "town", "main_street", ["town_north", 40, 24], TOWN],
  ["ed", "market", "night_market", ["harbour", 35, 16], MARKET],
  ["ed", "beach", "beach_cove", ["tide", 53, 26], BEACH],
  ["ed", "rocks", "beach_cove", ["tide", 53, 26], DAY2(840, 1080)],
  // ── Tomi ── (11–14 Lounge, 14–18 Pool, 18–22 Arcade)
  ["tomi", "post", "commons_beach", ["commons", 33, 22], POST],
  ["tomi", "eve", "commons_beach", ["commons", 11, 23], EVE],
  ["tomi", "fair", "quad", ["campus_core", 39, 36], FAIR],
  ["tomi", "bonf", "bonfire_pit", ["commons", 45, 32], BONF],
  ["tomi", "town", "main_street", ["town_north", 26, 31], TOWN],
  ["tomi", "market", "night_market", ["harbour", 31, 15], MARKET],
  ["tomi", "beach", "beach_cove", ["tide", 38, 27], BEACH],
  ["tomi", "steps", "commons_beach", ["commons", 33, 22], DAY2(420, 660)],
  // ── Viktor ── (07–14 Leuchtturm, ab 18:00 am Pool)
  ["viktor", "post", "waterfall", ["falls", 31, 25], POST],
  ["viktor", "eve", "commons_kitchen", ["commons__0", 3, 5], EVE_AFTER],
  ["viktor", "fair", "quad", ["campus_core", 25, 32], FAIR],
  ["viktor", "bonf", "bonfire_pit", ["commons", 53, 35], BONF],
  ["viktor", "town", "harbor", ["harbour", 19, 34], TOWN],
  ["viktor", "market", "night_market", ["harbour", 40, 15], MARKET],
  ["viktor", "beach", "beach_cove", ["tide", 58, 24], BEACH],
  ["viktor", "map", "commons_kitchen", ["commons__0", 3, 5], DAY2(840, 1020)],
  // ── Sammy ── (14–18 Lounge, 18–21 Theater; Strang 43 hat Vorrang)
  ["sammy", "post", "commons_beach", ["commons", 39, 23], POST],
  ["sammy", "eve", "commons_beach", ["commons", 39, 23], EVE],
  ["sammy", "fair", "quad", ["campus_core", 30, 27], FAIR],
  ["sammy", "bonf", "bonfire_pit", ["commons", 39, 32], BONF],
  ["sammy", "town", "main_street", ["town_north", 30, 22], TOWN],
  ["sammy", "market", "night_market", ["harbour", 29, 13], MARKET],
  ["sammy", "beach", "beach_cove", ["tide", 42, 25], BEACH],
  ["sammy", "quad", "quad", ["campus_core", 24, 35], DAY2(450, 540)],
  ["sammy", "porch", "commons_beach", ["commons", 40, 23], DAY2(1260, 1350)],
  // ── Tobias ── (07–11 Waschküche, 14–18 Bootshaus, ab 18:00 Hafen)
  ["tobias", "post", "ferry_dock", ["gate", 40, 30], POST],
  ["tobias", "eve", "commons_beach", ["commons", 41, 25], EVE],
  ["tobias", "fair", "quad", ["campus_core", 46, 31], FAIR],
  ["tobias", "bonf", "bonfire_pit", ["commons", 51, 33], BONF],
  ["tobias", "town", "main_street", ["town_north", 45, 30], TOWN],
  ["tobias", "beach", "beach_cove", ["tide", 45, 26], BEACH],
  ["tobias", "gym", "gym", ["campus_sw__3", 16, 9], DAY2(660, 840)],
  // ── Dmitri ── (11–15 Hängematte hinter der Reihe, ab 18:00 vor der Lounge; nachts auf der Veranda von Bungalow 6)
  ["dmitri", "post", "commons_shore", ["commons", 26, 38], POST],
  ["dmitri", "eve", "commons_beach", ["commons", 42, 23], EVE],
  ["dmitri", "fair", "quad", ["campus_core", 43, 24], FAIR],
  ["dmitri", "bonf", "bonfire_pit", ["commons", 43, 36], BONF],
  ["dmitri", "market", "night_market", ["harbour", 37, 13], MARKET],
  ["dmitri", "beach", "beach_cove", ["tide", 55, 30], BEACH],
  ["dmitri", "porch", "commons_beach", ["commons", 42, 23], DAY2(1320, 1440)],
  // ── Freddie ── (11–17 Gezeitentümpel, 17–20 Campus Store außer sonntags)
  ["freddie", "post", "tide_pools", ["tide", 21, 26], POST],
  ["freddie", "eve", "commons_shore", ["commons", 27, 39], EVE],
  ["freddie", "fair", "quad", ["campus_core", 41, 35], FAIR],
  ["freddie", "bonf", "bonfire_pit", ["commons", 46, 37], BONF],
  ["freddie", "town", "fish_market", ["harbour", 15, 24], AND(D(6), T(600, 780))],
  ["freddie", "beach", "beach_cove", ["tide", 50, 38], BEACH],
  ["freddie", "swim", "commons_shore", ["commons", 33, 42], DAY2(435, 540)],
  ["freddie", "terrace", "spectral_terrace", ["spectral", 31, 41], DAY2(1200, 1320)],
];

// Vorrang anderer Szenen derselben Figur (Stränge 41–44, Placement-Nachmittag, 90-people.js): nicht die Tagesplan-Zeilen
// (_amb, 91-ambient.js) und keine Gesprächsplätze (talk_…, 99-talk-route.js).
const OTHERS = {};
const othersOf = (id) => { if (!OTHERS[id]) { OTHERS[id] = [];
  for (const l of Object.values(L)) for (const o of l.objects || []) if (o.sprite === id && !o._amb && !/^talk_/.test(String(o.id || ""))) OTHERS[id].push(o); }
  return OTHERS[id]; };
const shown = (o, s) => { try { return typeof o.when === "function" ? !!o.when(s) : (typeof cmpCond === "function" ? cmpCond(s, o.when) : o.when == null); } catch (e) { return false; } };
const busy = (id, s) => othersOf(id).some(o => shown(o, s));
const todLate = (s) => !!DAYS.todTonight(s) && (s.minutes >= 1290 || s.minutes < 330);   // am Truth-or-Dare-Abend sitzen alle am Feuer
const BY = {};
for (const r of SPOTS) (BY[r[0]] = BY[r[0]] || []).push(r);
for (const r of SPOTS) {
  const [id, tag, lid, spot, cond] = r, before = BY[id].slice(0, BY[id].indexOf(r));
  STORY.talkAt.push({ id, lid, spot, tag: "g2_" + id + "_" + tag, when: (s) => {
    try { return !!s && !!cond(s) && !before.some(q => q[4](s)) && !todLate(s) && !(s.flags || {})["follow_" + id] && !busy(id, s); }
    catch (e) { return false; } } });
}
})(defineWorld,defineScene);</script>
