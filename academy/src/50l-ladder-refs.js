<script>/* 50l-ladder-refs.js */
// Teil des Ladder-Moduls (50l-ladder.js): die SCHIEDSRICHTER am Stempeltisch der Terraces und ihre Zeilen. Story-Autoren brauchen
// diese Datei nicht. Dienstplan (Rotation) und Logik stehen in 50l-ladder.js; hier nur, wer es sein kann und wie er/sie klingt.
//   alias  Sprechername, solange Rowan die Figur nicht kennt
//   w      Gewicht bei der Auslosung der Vertretung (Zeynep hat die meisten Abende fest, Kirishima nur auf Bitte: w 0)
//   table  Ankunft auf den Terraces (Erzähltext)      open(A, B, LA, LB)  Eröffnung am Tisch (A/B Tafelnamen, LA/LB Zeilen)
//   known  Regeln schon bekannt                         stamp  Satzanfang beim Stempeln („… stamps it.“)
//   blot   nach einer Niederlage Rowans                 back   Rückzug vor dem Spiel      duty  Ansprache am Tisch (im Dienst)
//   meet   erstes Kennenlernen am Tisch (wenn Rowan die Figur noch nicht kennt)
// Namen in Erzähltexten als [[id|Alias]]: unbekannte Figuren erscheinen mit ihrem Alias.
STORY.ladderRefs = {
  zeynep: { w: 0, alias: "Girl with a stamp",
    table: `The Duel Terraces step down the hillside under the striped awnings. At the top of the steps [[zeynep|the girl with the stamp]] has her card table, the ledger and a thermos.`,
    open: (A, B, LA, LB) => `"Ranked. ${A} against ${B}." She writes both lines before either of you sits down. "Lines ${LA} and ${LB}. Winner signs first."`,
    rules: [`"Three things the Professor didn't say on the steps, because they're mine. One stamped game a day per player. The same two names once a week, no more. And a line you take is yours to defend at once, but not to climb from till Monday's sheet prints it."`,
      `"And the top of the board may turn down anybody without a page in my ledger: three stamped wins for the top twenty, five for the top eight. They're entitled. They earned the lines."`],
    known: `"One a day, once a week per pair, one climb a sheet. You know the notes."`,
    stamp: `[[zeynep|The girl with the stamp]] stamps it.`,
    blot: `[[zeynep|The girl with the stamp]] blots the ink before she reaches for the stamp.`,
    back: `[[zeynep|The girl with the stamp]] draws one neat line through both names. "Withdrawn. That's a thing that happens too."`,
    duty: `"Result, or challenge? Results here. Challenges, say them aloud to the person, then come back here with them."`,
    meet: `"Vance. Rank on a card in a box. Zeynep Arslan. I stamp things."` },

  lucas: { w: 3, alias: "Very tall boy in a cardigan",
    table: `The Duel Terraces step down the hillside under the striped awnings. The registrar's table is out at the top of the steps, and behind it sits [[lucas|a very tall boy in a cardigan]], whistle on its cord, the black ledger open in front of him like a library book he means to bring back on time.`,
    open: (A, B, LA, LB) => `"Ranked, then. ${A} against ${B}, lines ${LA} and ${LB}." He folds himself down until he's at table height with both of you. "Nobody's in trouble. Shuffle up."`,
    known: `"Usual notes. One a day, once a week a pair, one climb a sheet. I'll only say it the once, and you knew it anyway."`,
    stamp: `[[lucas|The tall boy]] stamps it, gently, as if the paper might mind.`,
    blot: `[[lucas|The tall boy]] waits until you've both put your pens down, and then a moment longer, before he reaches for the stamp.`,
    back: `[[lucas|The tall boy]] draws a line through both names and smiles at you both, equally. "Withdrawn. Happens all the time. Go and get a drink of water."`,
    duty: `"I'm on the stamp till Zeynep's back. Results, rulings, a bandage if you need one." He holds up a hand: three bandages on it already. "I can't play you while I'm holding it, sorry."`,
    meet: `"Lucas Brennan. I run the practice tables for the first-years, and when Zeynep's busy I hold her stamp." He crouches, which brings him nearly level with you. "Nice to meet you properly."` },

  tavita: { w: 2, alias: "Huge boy with a lantern badge",
    table: `The Duel Terraces step down the hillside under the striped awnings. At the top of the steps the registrar's table creaks under the elbows of [[tavita|a huge boy with a lantern badge]], who has the ledger open and a pad of proctor's slips beside it, just in case.`,
    open: (A, B, LA, LB) => `"${A}. ${B}." Very quietly, which for him is still quite loud. "Lines ${LA} and ${LB}. Ranked. One warning each, if you need it. Nobody ever needs the second."`,
    known: `"You know the notes. I've seen you read them twice."`,
    stamp: `[[tavita|The huge boy]] stamps it and initials the stamp, small, in the corner.`,
    blot: `[[tavita|The huge boy]] checks both signatures against the names at the top before the stamp comes down.`,
    back: `[[tavita|The huge boy]] draws a line through both names. "Withdrawn. No slip for that. Off you go."`,
    duty: `"On the stamp this shift. Results to me. Noise to me as well, but tonight it's mostly results."`,
    meet: `"Tavita Leota. Head proctor. Today I'm the stamp." A large, mild nod. "Everybody gets one warning. Nobody's had theirs yet tonight."` },

  sebastian: { w: 1.5, alias: "Boy with a council sash",
    table: `The Duel Terraces step down the hillside under the striped awnings. At the top of the steps [[sebastian|a boy with a council sash]] has moved the registrar's thermos to one side to make room for a brass stamp of his own.`,
    open: (A, B, LA, LB) => `"${A}, line ${LA}. ${B}, line ${LB}." He uncaps a fountain pen. "Ranked, stamped, under the registrar's notes and my desk's. Do sit."`,
    known: `"You're acquainted with the notes, I take it. Good. It saves us both a paragraph."`,
    stamp: `[[sebastian|The boy with the sash]] stamps it, with his own brass stamp, not the registrar's.`,
    blot: `[[sebastian|The boy with the sash]] reads both signatures twice, as if one of them might be a forgery, and then stamps.`,
    back: `[[sebastian|The boy with the sash]] strikes both names through. "Withdrawn. Not this game, then. There's always another term."`,
    duty: `"I'm holding the desk this shift. Challenges and results. Penalties too, though one hopes not." He taps the brass stamp in his breast pocket. "Not that one. That one's mine."`,
    meet: `"Sebastian Thorne. Vice-president, permits and sanctions." He doesn't offer a hand; he offers the pen. "Tonight, also the ladder. Do try to keep it interesting."` },

  imara: { w: 1.5, alias: "Girl with a ledger",
    table: `The Duel Terraces step down the hillside under the striped awnings. At the top of the steps [[imara|the girl with the ledger]] has two ledgers open on the registrar's table, the black one and her own, and a cash-box key on a cord round her neck.`,
    open: (A, B, LA, LB) => `"${A} and ${B}. Lines ${LA} and ${LB}." She turns the black ledger round to face you. "You'll sign twice. Everybody signs twice. Then you can play."`,
    known: `"You know the notes. Sign. Sign again. Thank you."`,
    stamp: `[[imara|The girl with the ledger]] has you both sign a second time, then stamps it.`,
    blot: `[[imara|The girl with the ledger]] checks both sets of signatures against each other before she stamps.`,
    back: `[[imara|The girl with the ledger]] voids the line with two neat strokes. "Withdrawn. That costs nothing, which is the only thing here that doesn't."`,
    duty: `"Stamp this shift. Results, both signatures, twice." She doesn't look up from the second ledger. "And no, I can't play you while I'm holding it."`,
    meet: `"Imara Adeyemi. Treasurer." She sizes you up the way she'd count change. "And this shift, the stamp. Sign twice. Everybody signs twice."` },

  thandi: { w: 1.5, alias: "Tall girl with a sign-out book",
    table: `The Duel Terraces step down the hillside under the striped awnings. At the top of the steps [[thandi|a tall girl with a sign-out book]] sits at the registrar's table with a brass pocket watch open beside the ledger.`,
    open: (A, B, LA, LB) => `"${A} against ${B}. Lines ${LA} and ${LB}." She glances at the watch and writes the minute down. "Started at that. I'll write when it finishes, too. Early or late."`,
    known: `"Notes as posted. I'm only here for the minutes and the stamp."`,
    stamp: `[[thandi|The tall girl]] checks her watch, writes down the minute, and stamps it.`,
    blot: `[[thandi|The tall girl]] writes the finishing minute before she reaches for the stamp. She writes it to the second.`,
    back: `[[thandi|The tall girl]] notes the minute, then draws a line through both names. "Withdrawn. That's a time as well."`,
    duty: `"On the stamp this shift." She shows you the pocket watch as if it were a badge. "Results with the minute, please. I'll know if you round."`,
    meet: `"Thandi Mokoena. Spectral Tower, junior warden, and the stamp this shift." The watch clicks shut. "I write down every minute. It's not personal."` },

  dom: { w: 1, alias: "Tall third-year in glasses",
    table: `The Duel Terraces step down the hillside under the striped awnings. At the top of the steps [[dom|a tall third-year in rimless glasses]] sits at the registrar's table, the black ledger open on one side and a notebook of his own on the other.`,
    open: (A, B, LA, LB) => `"${A}, ${LA}. ${B}, ${LB}." He doesn't need to look them up. "Ranked. I hold the stamp; I have no opinion about the outcome. I have a forecast, which I'll keep to myself."`,
    known: `"You know the notes. Objectively, you've read them more than most."`,
    stamp: `[[dom|The third-year in glasses]] stamps it, and then writes something in his own notebook as well.`,
    blot: `[[dom|The third-year in glasses]] notes the result in two places before the stamp comes down.`,
    back: `[[dom|The third-year in glasses]] strikes both names. "Withdrawn. It happens in nine percent of challenges. You're within the distribution."`,
    duty: `"I'm holding the stamp this shift, so I'm not playing. I'd say it's a pity, but statistically it isn't."`,
    meet: `"Dom. Line three." He pushes his glasses up. "I keep statistics on every ranked player here, yours included. Tonight I also keep the stamp."` },

  tariq: { w: 1.5, alias: "Boy with archive gloves",
    table: `The Duel Terraces step down the hillside under the striped awnings. At the top of the steps [[tariq|a boy with archive gloves]] is turning the pages of the black ledger in cotton gloves, and there is a second pair on the table, waiting.`,
    open: (A, B, LA, LB) => `"${A}. ${B}. Lines ${LA} and ${LB}." He pushes the spare gloves across. "Not for you, for the ledger. You may play bare-handed. I'm not a monster."`,
    known: `"You know the notes. Of course you do. You'd have to have tried very hard not to."`,
    stamp: `[[tariq|The boy with the gloves]] stamps it in cotton gloves, and blows on the ink.`,
    blot: `[[tariq|The boy with the gloves]] blots the page with a sheet of archive tissue before the stamp comes down.`,
    back: `[[tariq|The boy with the gloves]] lines through both names, neatly. "Withdrawn. Somebody will ask me why, one day, and I'll have to say I don't know. Thanks for that."`,
    duty: `"Stamp this shift. If you want a ruling, ask nicely. If you want to touch the ledger, gloves."`,
    meet: `"Tariq Aziz. Archive, normally. This shift, the stamp." He holds up a gloved hand. "Don't touch the ledger. I'll know."` },

  baraka: { w: 1, alias: "Tall boy with a first-aid bag",
    table: `The Duel Terraces step down the hillside under the striped awnings. At the top of the steps [[baraka|a tall boy with a first-aid bag]] sits behind the registrar's table, the bag on the bench beside him and the ledger squared in front of him.`,
    open: (A, B, LA, LB) => `"${A} and ${B}. Lines ${LA} and ${LB}." He doesn't raise his voice. The terrace around you quiets anyway. "Ranked. Take your time."`,
    known: `"You know the notes. Sit."`,
    stamp: `[[baraka|The tall boy]] stamps it, once, without hurrying.`,
    blot: `[[baraka|The tall boy]] lets the ink dry on its own before the stamp comes down.`,
    back: `[[baraka|The tall boy]] lines through both names. "Withdrawn. That's fine. Breathe."`,
    duty: `"I've got the stamp this shift. And the bag." He nods at it. "Mostly people need the stamp."`,
    meet: `"Baraka. First aid, mostly. This shift, the stamp." A slow, level nod. "Nobody runs on the steps. You'll notice that."` },

  pilar: { w: 1.5, alias: "Girl with a red-ribboned ponytail",
    table: `The Duel Terraces step down the hillside under the striped awnings. At the top of the steps [[pilar|a girl with a red-ribboned ponytail]] has the registrar's table, the ledger, and a clipboard so covered in stickers that the clip barely shows.`,
    open: (A, B, LA, LB) => `"Ranked! ${A} versus ${B}, lines ${LA} and ${LB}!" She says it like a billing. "I'm on the stamp. If this goes without a disaster, I get a sticker. So, you know. No pressure."`,
    known: `"You know the notes! Great. Love that. Sit, sit."`,
    stamp: `[[pilar|The girl with the ponytail]] stamps it, and adds a small gold star to her clipboard.`,
    blot: `[[pilar|The girl with the ponytail]] gives you a sympathetic face and a sticker you didn't ask for, then stamps it.`,
    back: `[[pilar|The girl with the ponytail]] lines through both names. "Withdrawn! Totally fine. Nobody got hurt. Still counts as no disaster."`,
    duty: `"Stamp this shift!" She waves the clipboard. "If you're challenging somebody, say it to their face and bring them here. If you're challenging me, I'm working. Sorry!"`,
    meet: `"Pilar Estévez, events and press! And this shift, the stamp." She offers you a sticker. "For coming up the steps. It's a whole thing."` },

  hana: { w: 0, alias: "Woman with a wrist brace",
    table: `The Duel Terraces step down the hillside under the striped awnings. At the top of the steps [[hana|the woman with the wrist brace]] has the registrar's table cleared to the wood: the ledger, the stamp, a rulebook, and nothing else.`,
    open: (A, B, LA, LB) => `"${A}. ${B}. Lines ${LA} and ${LB}." She reads the numbers back from the ledger, not from memory. "Decklists face down on the table. I'll check them at the end, not before. Begin when you're both ready, and not before that either."`,
    known: `"The registrar's notes apply. So do mine: no talking across the table, hands visible, and you announce every trigger."`,
    stamp: `[[hana|The woman with the wrist brace]] checks both decklists against the board one last time, then stamps it.`,
    blot: `[[hana|The woman with the wrist brace]] has you both confirm the final board state aloud before she stamps.`,
    back: `[[hana|The woman with the wrist brace]] closes the ledger. "Withdrawn. Recorded as such. Do not ask me to referee a game that isn't going to happen again."`,
    duty: `"I said one game. I'm here for it, not for conversation."`,
    meet: `"Kirishima. You know who I am."` }
};
// Ms. Kirishima auf Bitte (Gesprächsoption bei ihr): selten ja, höchstens einmal in sieben Tagen
STORY.ladderKiri = {
  ask: `"Ms. Kirishima. There's no referee on the Terraces. Would you hold the stamp for one ranked game?"`,
  yes: [`She closes the rulebook on her finger. "Procedure exists so that nobody has to be trusted." A pause, as if she were checking that sentence for errors. "One game. I'll be at the registrar's table for an hour. Bring your opponent, and both decklists."`,
    `"You asked properly, and you asked a teacher instead of a friend." She looks at the clock. "One game. The registrar's table, within the hour. If you are late, I am gone."`],
  no: [`"No." She doesn't look up. "The rota exists. Use it."`,
    `"I referee world qualifiers, Mr. Vance. I do not referee because a table is empty." A page turns. "Wait for the rota."`,
    `"Not today. The registrar will be back. Learn to wait for a stamp; most of the game is waiting."`,
    `"If I say yes once, I say yes every time somebody can't be bothered to wait." She closes the book. "No."`]
};
</script>
